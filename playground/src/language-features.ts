import * as monaco from 'monaco-editor';
import type { LangiumDocument } from 'langium';
import {
  CompletionItemKind, DiagnosticSeverity, InsertTextFormat,
  type CompletionItem, type Diagnostic, type Range,
} from 'vscode-languageserver';
import { ENTRY_URI, LANGUAGE_ID, type LanguageServer } from './dsl';

export const EDITOR_URI = monaco.Uri.parse(ENTRY_URI);

const isEntry = (model: monaco.editor.ITextModel) => model.uri.toString() === EDITOR_URI.toString();

/** The protocol counts lines and columns from zero, Monaco from one. */
function toMonacoRange({ start, end }: Range): monaco.Range {
  return new monaco.Range(start.line + 1, start.character + 1, end.line + 1, end.character + 1);
}

const MARKER_SEVERITY: Record<DiagnosticSeverity, monaco.MarkerSeverity> = {
  [DiagnosticSeverity.Error]: monaco.MarkerSeverity.Error,
  [DiagnosticSeverity.Warning]: monaco.MarkerSeverity.Warning,
  [DiagnosticSeverity.Information]: monaco.MarkerSeverity.Info,
  [DiagnosticSeverity.Hint]: monaco.MarkerSeverity.Hint,
};

export function toMarker(diagnostic: Diagnostic): monaco.editor.IMarkerData {
  const { startLineNumber, startColumn, endLineNumber, endColumn } = toMonacoRange(diagnostic.range);
  return {
    severity: MARKER_SEVERITY[diagnostic.severity ?? DiagnosticSeverity.Information],
    message: String(diagnostic.message),
    startLineNumber,
    startColumn,
    endLineNumber,
    endColumn,
  };
}

const Kind = monaco.languages.CompletionItemKind;

/** The protocol and Monaco number the same kinds differently. */
const COMPLETION_KIND: Record<CompletionItemKind, monaco.languages.CompletionItemKind> = {
  [CompletionItemKind.Text]: Kind.Text,
  [CompletionItemKind.Method]: Kind.Method,
  [CompletionItemKind.Function]: Kind.Function,
  [CompletionItemKind.Constructor]: Kind.Constructor,
  [CompletionItemKind.Field]: Kind.Field,
  [CompletionItemKind.Variable]: Kind.Variable,
  [CompletionItemKind.Class]: Kind.Class,
  [CompletionItemKind.Interface]: Kind.Interface,
  [CompletionItemKind.Module]: Kind.Module,
  [CompletionItemKind.Property]: Kind.Property,
  [CompletionItemKind.Unit]: Kind.Unit,
  [CompletionItemKind.Value]: Kind.Value,
  [CompletionItemKind.Enum]: Kind.Enum,
  [CompletionItemKind.Keyword]: Kind.Keyword,
  [CompletionItemKind.Snippet]: Kind.Snippet,
  [CompletionItemKind.Color]: Kind.Color,
  [CompletionItemKind.File]: Kind.File,
  [CompletionItemKind.Reference]: Kind.Reference,
  [CompletionItemKind.Folder]: Kind.Folder,
  [CompletionItemKind.EnumMember]: Kind.EnumMember,
  [CompletionItemKind.Constant]: Kind.Constant,
  [CompletionItemKind.Struct]: Kind.Struct,
  [CompletionItemKind.Event]: Kind.Event,
  [CompletionItemKind.Operator]: Kind.Operator,
  [CompletionItemKind.TypeParameter]: Kind.TypeParameter,
};

function toMonacoCompletion(item: CompletionItem, cursor: monaco.IRange): monaco.languages.CompletionItem {
  const edit = item.textEdit && 'range' in item.textEdit ? item.textEdit : undefined;
  const doc = item.documentation;
  return {
    label: item.label,
    kind: COMPLETION_KIND[item.kind ?? CompletionItemKind.Text],
    detail: item.detail,
    documentation: typeof doc === 'object' ? { value: doc.value } : doc,
    sortText: item.sortText,
    filterText: item.filterText,
    insertText: edit?.newText ?? item.insertText ?? item.label,
    insertTextRules: item.insertTextFormat === InsertTextFormat.Snippet
      ? monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet
      : undefined,
    range: edit ? toMonacoRange(edit.range) : cursor,
  };
}

export function registerLanguage(): void {
  monaco.languages.register({ id: LANGUAGE_ID, extensions: ['.bio'] });
  monaco.languages.setLanguageConfiguration(LANGUAGE_ID, {
    comments: { lineComment: '//', blockComment: ['/*', '*/'] },
    brackets: [
      ['{', '}'],
      ['[', ']'],
      ['(', ')'],
    ],
    autoClosingPairs: [
      { open: '"', close: '"' },
      { open: "'", close: "'" },
      { open: '{', close: '}' },
      { open: '[', close: ']' },
      { open: '(', close: ')' },
    ],
  });
}

/** Connects Monaco to the language server. `entry` is the editor's document as it was last analyzed. */
export function registerLanguageFeatures(lang: LanguageServer, entry: () => LangiumDocument | undefined): void {
  const documentOf = (model: monaco.editor.ITextModel) => (isEntry(model) ? entry() : lang.document(model.uri.toString()));

  monaco.languages.registerCompletionItemProvider(LANGUAGE_ID, {
    triggerCharacters: ['.', '"'],
    provideCompletionItems: async (model, position, _context, token) => {
      if (!isEntry(model)) return { suggestions: [] };
      const list = await lang.completion(model.getValue(), position.lineNumber - 1, position.column - 1);
      if (token.isCancellationRequested) return { suggestions: [] };
      const cursor = monaco.Range.fromPositions(position);
      return {
        suggestions: (list?.items ?? []).map((item) => toMonacoCompletion(item, cursor)),
        incomplete: list?.isIncomplete,
      };
    },
  });

  monaco.languages.registerHoverProvider(LANGUAGE_ID, {
    provideHover: async (model, position) => {
      const doc = documentOf(model);
      const hover = doc && (await lang.hover(doc, position.lineNumber - 1, position.column - 1));
      if (!hover) return null;
      return {
        contents: [hover.contents].flat().map((c) => ({ value: typeof c === 'string' ? c : c.value })),
        range: monaco.Range.fromPositions(position),
      };
    },
  });

  monaco.languages.registerDefinitionProvider(LANGUAGE_ID, {
    provideDefinition: async (model, position) => {
      const doc = documentOf(model);
      const links = doc && (await lang.definition(doc, position.lineNumber - 1, position.column - 1));
      const locations: monaco.languages.LocationLink[] = [];
      for (const link of links ?? []) {
        const uri = monaco.Uri.parse(link.targetUri);
        if (!monaco.editor.getModel(uri)) {
          const source = lang.source(link.targetUri);
          if (source === undefined) continue;
          monaco.editor.createModel(source, LANGUAGE_ID, uri);
        }
        locations.push({
          uri,
          range: toMonacoRange(link.targetRange),
          originSelectionRange: monaco.Range.fromPositions(position),
        });
      }
      return locations;
    },
  });

  monaco.languages.registerLinkProvider(LANGUAGE_ID, {
    provideLinks: async (model, token) => {
      const doc = isEntry(model) ? entry() : undefined;
      const links = doc ? await lang.links(doc) : [];
      if (token.isCancellationRequested) return { links: [] };
      return {
        links: links.map((link) => ({
          range: toMonacoRange(link.sourceRange),
          url: link.crossFile
            ? 'command:editor.action.peekDefinition'
            : 'command:editor.action.revealDefinition',
          tooltip: link.crossFile
            ? 'cmd/ctrl+click to peek the definition'
            : 'cmd/ctrl+click to go to the definition',
        })),
      };
    },
  });
}
