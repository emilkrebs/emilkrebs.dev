import '@fontsource/averia-serif-libre/400.css';
import '@fontsource/averia-serif-libre/700.css';
import '@fontsource-variable/handjet/elgr.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import './style.css';

import * as monaco from 'monaco-editor';
import EditorWorker from './editor-worker.js?worker';
import { CompletionItemKind, InsertTextFormat, type CompletionItem, type Diagnostic } from 'vscode-languageserver';
import type { LangiumDocument } from 'langium';






import { createLanguageServer, type LanguageServer } from './dsl';
import { registerBiohackingTokens } from './tokenizer';
import { SAMPLES, type Sample } from './samples';

self.MonacoEnvironment = {
  getWorker: () => new EditorWorker(),
};

const LANGUAGE_ID = 'biohacking';
const EDITOR_URI = monaco.Uri.parse('file:///protocol.bio');

interface EditorPalette {
  ground: string;
  ink: string;
  soft: string;
  keyword: string;
  value: string;
  text: string;
  line: string;
  selection: string;
  guide: string;
  error: string;
}

/** The site's two schemes (src/app/globals.css), spelled out for Monaco. */
const EDITOR_PALETTES: Record<'day' | 'night', EditorPalette> = {
  day: {
    ground: '#DFEAE4', ink: '#0B2B32', soft: '#36575A', keyword: '#0A5C61', value: '#B3241D',
    text: '#5E4A1E', line: '#D5E3DC', selection: '#B4CBC1', guide: '#B9CDC4', error: '#B3241D',
  },
  night: {
    ground: '#08252C', ink: '#DCEBE2', soft: '#93B4B0', keyword: '#6FF0E0', value: '#F2BB8C',
    text: '#A9CFA2', line: '#0D2F37', selection: '#17646A', guide: '#17424A', error: '#FF6B5E',
  },
};

for (const [name, c] of Object.entries(EDITOR_PALETTES)) {
  const bare = (hex: string) => hex.slice(1);
  monaco.editor.defineTheme(`fjord-${name}`, {
    base: name === 'night' ? 'vs-dark' : 'vs',
    inherit: false,
    rules: [
      { token: '', foreground: bare(c.ink), background: bare(c.ground) },
      { token: 'comment', foreground: bare(c.soft), fontStyle: 'italic' },
      { token: 'keyword', foreground: bare(c.keyword) },
      { token: 'constant', foreground: bare(c.value) },
      { token: 'number', foreground: bare(c.value) },
      { token: 'unit', foreground: bare(c.ink), fontStyle: 'bold' },
      { token: 'string', foreground: bare(c.text) },
      { token: 'type', foreground: bare(c.ink), fontStyle: 'bold' },
      { token: 'property', foreground: bare(c.ink) },
      { token: 'delimiter', foreground: bare(c.soft) },
    ],
    colors: {
      'editor.background': c.ground,
      'editor.foreground': c.ink,
      'editorLineNumber.foreground': c.soft,
      'editorLineNumber.activeForeground': c.ink,
      'editorCursor.foreground': c.keyword,
      'editor.selectionBackground': c.selection,
      'editor.lineHighlightBackground': c.line,
      'editorGutter.background': c.ground,
      'editorIndentGuide.background1': c.guide,
      'editorIndentGuide.activeBackground1': c.soft,
      'editorWidget.background': c.ground,
      'editorWidget.border': c.soft,
      'editorSuggestWidget.background': c.ground,
      'editorSuggestWidget.foreground': c.ink,
      'editorSuggestWidget.selectedBackground': c.selection,
      'editorSuggestWidget.selectedForeground': c.ink,
      'editorSuggestWidget.highlightForeground': c.keyword,
      'editorHoverWidget.background': c.ground,
      'editorHoverWidget.foreground': c.ink,
      'editorHoverWidget.border': c.soft,
      'editorError.foreground': c.error,
      'editorWarning.foreground': c.value,
      'editorInfo.foreground': c.soft,
    },
  });
}

const nightQuery = window.matchMedia('(prefers-color-scheme: dark)');
const editorTheme = () => (nightQuery.matches ? 'fjord-night' : 'fjord-day');
nightQuery.addEventListener('change', () => monaco.editor.setTheme(editorTheme()));

function el(html: string): HTMLElement {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild as HTMLElement;
}

function resolveInitialSample(): { sample: Sample; index: number } {
  const requested = new URLSearchParams(window.location.search).get('sample');
  if (requested) {
    const index = SAMPLES.findIndex(
      (s) => s.file === requested || s.file.replace(/\.bio$/, '') === requested,
    );
    if (index >= 0) {
      return { sample: SAMPLES[index], index };
    }
  }
  return { sample: SAMPLES[0], index: 0 };
}

function buildShell(activeIndex: number, fileName: string): void {
  const app = document.getElementById('app')!;
  if (window.self !== window.top) {
    document.body.classList.add('embed');
  }
  app.innerHTML = `
    <div class="topbar">
      <a href="/">Back to home</a>
      <span>Healthstack, the .bio protocol language</span>
    </div>
    <header class="masthead">
      <h1>The .bio language, live</h1>
      <p>
        This page runs the real Healthstack language server in your browser.
        Parsing, validation, completions and hover documentation all execute
        locally. Your data never leaves your machine. A curated, supplements-only
        reference library ships with the page; the full clinical catalog does not.
        <a href="/healthstack/">What is Healthstack?</a>
      </p>
    </header>
    <div id="switch-confirm" class="confirm-bar" hidden>
      <span class="token"></span><span class="confirm-msg"></span>
      <button type="button" id="confirm-keep">Keep editing</button>
      <button type="button" id="confirm-discard">Discard and switch</button>
    </div>
    <nav class="samples" aria-label="Sample protocols">
      ${SAMPLES.map(
        (s, i) => `<button type="button" data-sample="${i}" class="${i === activeIndex ? 'active' : ''}" aria-pressed="${i === activeIndex}">${s.label}</button>`,
      ).join('')}
    </nav>
    <section class="plate">
      <div class="caption">
        <span><span class="token"></span><span id="editor-caption">Editor: ${fileName}</span></span>
      </div>
      <div id="editor-host"></div>
    </section>
    <section class="plate">
      <div class="caption">
        <span><span class="token"></span>Diagnostics</span>
        <span id="diag-counts" aria-live="polite"></span>
      </div>
      <div id="diag-list"></div>
    </section>
    <p class="statusline" aria-live="polite">
      <span class="dot"></span><span id="status">Language server starting…</span>
    </p>
    <section class="plate reference">
      <div class="caption">
        <span><span class="token"></span>Syntax at a glance</span>
      </div>
      <div class="ref-row">
        <code>type nootropic extends substance { … }</code>
        <span class="gloss">Declare a type; subtypes inherit their members</span>
      </div>
      <div class="ref-row">
        <code>nootropic "Alpha-GPC" { max_dose: 600 mg }</code>
        <span class="gloss">Declare with a custom type; units are typed</span>
      </div>
      <div class="ref-row">
        <code>stack "Focus Stack" { use intervention "…" }</code>
        <span class="gloss">Group interventions into a stack</span>
      </div>
      <div class="ref-row">
        <code>protocol "Focus &amp; Mobility Week" { … }</code>
        <span class="gloss">Compose a protocol from phases</span>
      </div>
      <div class="ref-row">
        <code>import "@std/supplements"</code>
        <span class="gloss">Import the curated library; the checker flags conflicts</span>
      </div>
    </section>
    <footer>Protocols as code, biology as data</footer>
  `;
}

function severityClass(severity: number): string {
  if (severity <= 1) return 'error';
  if (severity === 2) return 'warning';
  return 'info';
}

function renderDiagnostics(diags: Diagnostic[], missingImports: string[]): void {
  const counts = document.getElementById('diag-counts')!;
  const list = document.getElementById('diag-list')!;

  const errors = diags.filter((d) => d.severity === 1).length;
  const warnings = diags.filter((d) => d.severity === 2).length;
  const rest = diags.length - errors - warnings;
  const countsText = `${errors} errors, ${warnings} warnings, ${rest} notes`;
  if (counts.textContent !== countsText) counts.textContent = countsText;

  const rows: string[] = [];
  for (const d of diags) {
    const sev = severityClass(d.severity ?? 3);
    const label = sev === 'error' ? 'Error.' : sev === 'warning' ? 'Warning.' : 'Note.';
    rows.push(`
      <div class="diag-row">
        <span class="sev ${sev}"><span class="sr-only">${label}</span></span>
        <span class="where mono">${d.range.start.line + 1}:${d.range.start.character + 1}</span>
        <span class="msg">${escapeHtml(String(d.message))}</span>
      </div>
    `);
  }
  for (const imp of missingImports) {
    rows.push(`
      <div class="diag-row">
        <span class="sev warning"><span class="sr-only">Warning.</span></span>
        <span class="where mono">import</span>
        <span class="msg">Unresolved import: ${escapeHtml(imp)} (relative imports resolve against the browser bundle; use @std/…)</span>
      </div>
    `);
  }
  if (rows.length === 0) {
    list.innerHTML = `<div class="empty">No diagnostics. All checks passed.</div>`;
  } else {
    list.innerHTML = rows.join('');
  }
}

function renderCrash(message: string): void {
  const list = document.getElementById('diag-list')!;
  list.innerHTML = `
    <div class="diag-row">
      <span class="sev error"><span class="sr-only">Error.</span></span>
      <span class="where mono">server</span>
      <span class="msg">Analysis failed: ${escapeHtml(message)}</span>
    </div>`;
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function toMonacoSeverity(severity: number): monaco.MarkerSeverity {
  if (severity <= 1) return monaco.MarkerSeverity.Error;
  if (severity === 2) return monaco.MarkerSeverity.Warning;
  if (severity === 3) return monaco.MarkerSeverity.Info;
  return monaco.MarkerSeverity.Hint;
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
    range: edit
      ? {
          startLineNumber: edit.range.start.line + 1,
          startColumn: edit.range.start.character + 1,
          endLineNumber: edit.range.end.line + 1,
          endColumn: edit.range.end.character + 1,
        }
      : cursor,
  };
}

async function main(): Promise<void> {
  const initial = resolveInitialSample();
  buildShell(initial.index, initial.sample.file);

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
  try {
    await registerBiohackingTokens();
  } catch (err) {
    console.error('tokenizer failed:', err);
    const msg = err instanceof Error ? err.message : 'unknown error';
    document.getElementById('status')!.textContent = 'Language engine failed to load';
    renderCrash(`could not start the language engine: ${msg}`);
    const host = document.getElementById('editor-host')!;
    host.innerHTML = `<div class="empty">Editor unavailable. Reload the page to retry.</div>`;
    return;
  }

  const model = monaco.editor.createModel(initial.sample.content, LANGUAGE_ID, EDITOR_URI);
  const editor = monaco.editor.create(document.getElementById('editor-host')!, {
    model,
    theme: editorTheme(),
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: 13,
    lineHeight: 20,
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    automaticLayout: true,
    tabSize: 4,
    renderLineHighlight: 'all',
    overviewRulerBorder: false,
    hideCursorInOverviewRuler: true,
    padding: { top: 14, bottom: 14 },
  });

  const lang: LanguageServer = createLanguageServer();
  let latest: LangiumDocument | null = null;
  let seq = 0;
  const status = document.getElementById('status')!;

  async function analyze(): Promise<void> {
    const mySeq = ++seq;
    const text = model.getValue();
    status.textContent = 'Analyzing…';
    try {
      const result = await lang.parse(text);
      if (mySeq !== seq) return;
      latest = result.entryDocument;
      const diags = result.entryDocument.diagnostics ?? [];
      monaco.editor.setModelMarkers(
        model,
        LANGUAGE_ID,
        diags.map((d) => ({
          severity: toMonacoSeverity(d.severity ?? 3),
          message: String(d.message),
          startLineNumber: d.range.start.line + 1,
          startColumn: d.range.start.character + 1,
          endLineNumber: d.range.end.line + 1,
          endColumn: d.range.end.character + 1,
        })),
      );
      renderDiagnostics(diags, result.missingImports);
      status.textContent = result.missingImports.length > 0
        ? `Analyzed, ${result.missingImports.length} unresolved import${result.missingImports.length === 1 ? '' : 's'}`
        : 'Language server live, everything runs in this tab';
    } catch (err) {
      if (mySeq !== seq) return;
      console.error('analyze failed:', err);
      const msg = err instanceof Error ? err.message : String(err);
      monaco.editor.setModelMarkers(model, LANGUAGE_ID, []);
      renderCrash(msg);
      status.textContent = 'Analysis failed';
    }
  }

  let timer: number | undefined;
  model.onDidChangeContent(() => {
    window.clearTimeout(timer);
    timer = window.setTimeout(analyze, 350);
  });

  monaco.languages.registerCompletionItemProvider(LANGUAGE_ID, {
    triggerCharacters: ['.', '"'],
    provideCompletionItems: async (m, position, _context, token) => {
      if (m.uri.toString() !== EDITOR_URI.toString()) return { suggestions: [] };
      const list = await lang.completion(m.getValue(), position.lineNumber - 1, position.column - 1);
      if (token.isCancellationRequested) return { suggestions: [] };
      const cursor = monaco.Range.fromPositions(position);
      return {
        suggestions: (list?.items ?? []).map((item) => toMonacoCompletion(item, cursor)),
        incomplete: list?.isIncomplete,
      };
    },
  });

  monaco.languages.registerHoverProvider(LANGUAGE_ID, {
    provideHover: async (m, position) => {
      if (!latest) return null;
      const hover = await lang.hover(latest, position.lineNumber - 1, position.column - 1);
      if (!hover) return null;
      const contents = (hover as { contents: unknown }).contents;
      const list = Array.isArray(contents) ? contents : [contents];
      const mapped = list.map((c) => {
        if (typeof c === 'string') return { value: c };
        const v = (c as { value?: string }).value;
        return { value: v ?? '' };
      });
      return {
        contents: mapped.map((c) => ({ value: String(c.value) })),
        range: new monaco.Range(position.lineNumber, position.column, position.lineNumber, position.column),
      };
    },
  });

  monaco.languages.registerDefinitionProvider(LANGUAGE_ID, {
    provideDefinition: async (m, position) => {
      const isEntry = m.uri.toString() === EDITOR_URI.toString();
      const doc = isEntry ? latest : lang.document(m.uri.toString());
      if (!doc) return [];
      const links = await lang.definition(doc, position.lineNumber - 1, position.column - 1);
      if (!links || links.length === 0) return [];
      const locations: monaco.languages.LocationLink[] = [];
      for (const link of links) {
        const uri = monaco.Uri.parse(link.targetUri);
        if (uri.toString() !== EDITOR_URI.toString() && !monaco.editor.getModel(uri)) {
          const source = lang.source(link.targetUri);
          if (source === undefined) continue;
          monaco.editor.createModel(source, LANGUAGE_ID, uri);
        }
        locations.push({
          uri,
          range: new monaco.Range(
            link.targetRange.start.line + 1,
            link.targetRange.start.character + 1,
            link.targetRange.end.line + 1,
            link.targetRange.end.character + 1,
          ),
          originSelectionRange: new monaco.Range(
            position.lineNumber,
            position.column,
            position.lineNumber,
            position.column,
          ),
        });
      }
      return locations;
    },
  });

  monaco.languages.registerLinkProvider(LANGUAGE_ID, {
    provideLinks: async (m, token) => {
      if (m.uri.toString() !== EDITOR_URI.toString() || !latest) return { links: [] };
      const links = await lang.links(latest);
      if (token.isCancellationRequested) return { links: [] };
      return {
        links: links.map((l) => ({
          range: new monaco.Range(
            l.sourceRange.start.line + 1,
            l.sourceRange.start.character + 1,
            l.sourceRange.end.line + 1,
            l.sourceRange.end.character + 1,
          ),
          url: l.crossFile
            ? 'command:editor.action.peekDefinition'
            : 'command:editor.action.revealDefinition',
          tooltip: l.crossFile
            ? 'cmd/ctrl+click to peek the definition'
            : 'cmd/ctrl+click to go to the definition',
        })),
      };
    },
  });

  const sampleButtons = document.querySelectorAll<HTMLButtonElement>('[data-sample]');
  let pristine = initial.sample.content;
  let activeSample = initial.index;
  let pendingIdx: number | null = null;

  const confirmBar = document.getElementById('switch-confirm')!;
  const confirmMsg = confirmBar.querySelector<HTMLElement>('.confirm-msg')!;
  const confirmKeep = document.getElementById('confirm-keep')!;
  const confirmDiscard = document.getElementById('confirm-discard')!;

  function syncSampleState(idx: number): void {
    activeSample = idx;
    pristine = SAMPLES[idx].content;
    document.getElementById('editor-caption')!.textContent = `Editor: ${SAMPLES[idx].file}`;
    sampleButtons.forEach((b, i) => {
      const on = i === idx;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    history.replaceState(null, '', `?sample=${SAMPLES[idx].file}`);
  }

  function hideConfirm(): void {
    pendingIdx = null;
    confirmBar.hidden = true;
  }

  function showConfirm(idx: number): void {
    pendingIdx = idx;
    confirmMsg.textContent = `Unsaved edits: switching to ${SAMPLES[idx].label} discards them`;
    confirmBar.hidden = false;
  }

  function switchSample(idx: number): void {
    if (idx === activeSample) return;
    editor.executeEdits('sample-switch', [
      {
        range: model.getFullModelRange(),
        text: SAMPLES[idx].content,
        forceMoveMarkers: true,
      },
    ]);
    editor.setPosition({ lineNumber: 1, column: 1 });
    syncSampleState(idx);
    hideConfirm();
  }

  sampleButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.sample);
      if (idx === activeSample) return;
      if (model.getValue() !== pristine) {
        showConfirm(idx);
      } else {
        switchSample(idx);
      }
    });
  });
  confirmKeep.addEventListener('click', hideConfirm);
  confirmDiscard.addEventListener('click', () => {
    if (pendingIdx !== null) switchSample(pendingIdx);
  });

  void analyze();
}

void main();
