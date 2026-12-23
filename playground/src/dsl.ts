import type { LangiumDocument } from 'langium';
import { EmptyFileSystem, isMultiReference } from 'langium';
import { URI } from 'vscode-uri';
import type { CompletionItem, CompletionList, Hover, LocationLink, Range } from 'vscode-languageserver';
import { createBiohackingServices } from './lang/index.js';
import { parseBioWithImports, type BioImportParseResult } from './lang/index.js';
import { SAMPLES } from './samples';

export const LANGUAGE_ID = 'biohacking';
/** The document in the editor. */
export const ENTRY_URI = 'file:///protocol.bio';

const SAMPLE_BY_FILE = new Map(SAMPLES.map((s) => [s.file, s.content]));

async function readSampleFile(uri: URI): Promise<string | undefined> {
  return SAMPLE_BY_FILE.get(uri.path.split('/').pop() ?? '');
}

/** A resolvable cross-reference in a document, for link decoration and ctrl+click. */
export interface LinkInfo {
  /** Range of the reference token (LSP, zero-based). */
  sourceRange: Range;
  /** Whether the definition lives in a different document (e.g. the builtin library). */
  crossFile: boolean;
}

export interface LanguageServer {
  parse(text: string): Promise<BioImportParseResult>;
  /** Reads the text itself: completions are asked for while the last parsed document is already out of date. */
  completion(text: string, line: number, character: number): Promise<CompletionList | undefined>;
  hover(doc: LangiumDocument, line: number, character: number): Promise<Hover | undefined>;
  definition(doc: LangiumDocument, line: number, character: number): Promise<LocationLink[] | undefined>;
  links(doc: LangiumDocument): Promise<LinkInfo[]>;
  document(uri: string): LangiumDocument | undefined;
  source(uri: string): string | undefined;
}

/** `use intervention "Vit`: a reference by name, begun with or without its quote. */
const BEGUN_NAME = /\buse\s+\w+\s+("[^"]*|[^\s"{}]+)$/;

/**
 * Names are strings in the language, but the server proposes them bare, and
 * only as long as none has been begun. So it is asked at the place where the
 * name starts, and the edit puts in the quotes and takes over what was typed.
 */
function nameEdit(item: CompletionItem, begun: string, closed: boolean): CompletionItem {
  if (item.detail !== 'EntityDecl' || !item.textEdit || !('range' in item.textEdit)) return item;
  const { start, end } = item.textEdit.range;
  const newText = JSON.stringify(item.textEdit.newText);
  return {
    ...item,
    filterText: begun.startsWith('"') ? newText : item.label,
    textEdit: {
      newText,
      range: { start, end: { line: end.line, character: end.character + begun.length + (closed ? 1 : 0) } },
    },
  };
}

export function createLanguageServer(): LanguageServer {
  const { Biohacking: biohacking } = createBiohackingServices({
    fileExtensions: ['.bio'],
    ...EmptyFileSystem,
  });

  const documents = new Map<string, LangiumDocument>();

  // One build at a time: Langium keeps the build options per URI, so a completion
  // overlapping a parse would switch off its validation.
  let queue: Promise<unknown> = Promise.resolve();
  function read(text: string, validation: boolean): Promise<BioImportParseResult> {
    const result = queue.then(() =>
      parseBioWithImports(biohacking, text, URI.parse(ENTRY_URI), readSampleFile, { validation }));
    queue = result.catch(() => undefined);
    return result;
  }

  return {
    async parse(text: string): Promise<BioImportParseResult> {
      const result = await read(text, true);
      documents.clear();
      documents.set(result.entryDocument.uri.toString(), result.entryDocument);
      for (const model of result.imported) {
        if (model.$document) {
          documents.set(model.$document.uri.toString(), model.$document);
        }
      }
      return result;
    },

    async completion(text: string, line: number, character: number) {
      const lines = text.split(/\r?\n/);
      const before = lines[line].slice(0, character);
      const after = lines[line].slice(character);
      const begun = BEGUN_NAME.exec(before)?.[1] ?? '';
      const closed = begun.startsWith('"') && after.startsWith('"');
      if (begun) {
        lines[line] = before.slice(0, -begun.length) + after.slice(closed ? 1 : 0);
      }
      const { entryDocument } = await read(lines.join('\n'), false);
      const list = await biohacking.lsp.CompletionProvider.getCompletion(entryDocument, {
        textDocument: { uri: ENTRY_URI },
        position: { line, character: character - begun.length },
      });
      return list && { ...list, items: list.items.map((item) => nameEdit(item, begun, closed)) };
    },

    async hover(doc: LangiumDocument, line: number, character: number) {
      return biohacking.lsp.HoverProvider.getHoverContent(doc, {
        textDocument: { uri: doc.uri.toString() },
        position: { line, character },
      });
    },

    async definition(doc: LangiumDocument, line: number, character: number) {
      const provider = biohacking.lsp.DefinitionProvider;
      if (!provider) return undefined;
      return provider.getDefinition(doc, {
        textDocument: { uri: doc.uri.toString() },
        position: { line, character },
      });
    },

    async links(doc: LangiumDocument): Promise<LinkInfo[]> {
      const result: LinkInfo[] = [];
      for (const ref of doc.references) {
        if (isMultiReference(ref)) {
          if (ref.items.length === 0 || !ref.$refNode) continue;
          result.push({
            sourceRange: ref.$refNode.range,
            crossFile: ref.items.some((item) => item.ref.$document !== doc),
          });
          continue;
        }
        if (!ref.ref || !ref.$refNode) continue;
        result.push({
          sourceRange: ref.$refNode.range,
          crossFile: ref.ref.$document !== doc,
        });
      }
      return result;
    },

    document(uri: string) {
      return documents.get(URI.parse(uri).toString());
    },

    source(uri: string) {
      return documents.get(URI.parse(uri).toString())?.textDocument.getText();
    },
  };
}
