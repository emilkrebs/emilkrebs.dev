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

const EDITOR_THEME = 'print';
const EDITOR_FONT = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

/**
 * The site is a black and white print, so the code is where the other three
 * process inks go: cyan for what the language says, magenta for values, yellow
 * for text. Names stay paper white. The numbers are contrast on the black ground.
 */
const INK = {
  ground: '#000000',
  panel: '#181817',
  paper: '#f1f1ee', // 18.6
  soft: '#aeaea8', // 9.4
  comment: '#9c9c96', // 7.6
  cyan: '#36d1ff', // 11.7
  magenta: '#ff7ac8', // 8.9
  yellow: '#ffe45c', // 16.5
  signal: '#ff4530', // 6.1
  amber: '#ff9f1c', // 10.2
  line: '#121211',
  selection: '#333331',
  guide: '#2b2b29',
  none: '#00000000',
};

monaco.editor.defineTheme(EDITOR_THEME, {
  base: 'vs-dark',
  inherit: false,
  rules: [
    { token: '', foreground: INK.paper, background: INK.ground },
    { token: 'comment', foreground: INK.comment },
    { token: 'keyword', foreground: INK.cyan },
    { token: 'constant', foreground: INK.magenta },
    { token: 'number', foreground: INK.magenta },
    { token: 'unit', foreground: INK.magenta },
    { token: 'string', foreground: INK.yellow },
    { token: 'type', foreground: INK.paper, fontStyle: 'bold' },
    { token: 'name', foreground: INK.paper, fontStyle: 'bold' },
    { token: 'property', foreground: INK.paper },
    { token: 'delimiter', foreground: INK.soft },
  ],
  colors: {
    foreground: INK.paper,
    descriptionForeground: INK.soft,
    errorForeground: INK.signal,
    'icon.foreground': INK.paper,
    focusBorder: INK.signal,
    'widget.shadow': INK.none,
    'scrollbar.shadow': INK.none,
    'scrollbarSlider.background': '#f1f1ee42',
    'scrollbarSlider.hoverBackground': '#f1f1ee80',
    'scrollbarSlider.activeBackground': INK.paper,

    'editor.background': INK.ground,
    'editor.foreground': INK.paper,
    'editorGutter.background': INK.ground,
    'editorLineNumber.foreground': '#7d7d78',
    'editorLineNumber.activeForeground': INK.paper,
    'editorCursor.foreground': INK.signal,
    'editor.lineHighlightBackground': INK.line,
    'editor.lineHighlightBorder': INK.none,
    'editor.selectionBackground': INK.selection,
    'editor.inactiveSelectionBackground': INK.guide,
    'editor.selectionHighlightBackground': INK.guide,
    'editor.wordHighlightBackground': INK.guide,
    'editor.wordHighlightStrongBackground': INK.guide,
    'editor.wordHighlightTextBackground': INK.guide,
    'editor.hoverHighlightBackground': INK.guide,
    'editor.findMatchBackground': '#5c5c57',
    'editor.findMatchHighlightBackground': INK.selection,
    'editorIndentGuide.background1': INK.guide,
    'editorIndentGuide.activeBackground1': '#7d7d78',
    'editorBracketMatch.background': INK.selection,
    'editorBracketMatch.border': INK.soft,
    'editorBracketHighlight.foreground1': INK.soft,
    'editorBracketHighlight.foreground2': INK.soft,
    'editorBracketHighlight.foreground3': INK.soft,
    'editorBracketHighlight.foreground4': INK.soft,
    'editorBracketHighlight.foreground5': INK.soft,
    'editorBracketHighlight.foreground6': INK.soft,
    'editorBracketHighlight.unexpectedBracket.foreground': INK.signal,
    'editorLink.activeForeground': INK.cyan,
    'editorUnicodeHighlight.border': '#7d7d78',
    'editorUnicodeHighlight.background': INK.none,
    'editorStickyScroll.background': INK.ground,
    'editorStickyScroll.shadow': INK.none,
    'editorStickyScroll.border': INK.guide,
    'editorStickyScrollHover.background': INK.line,
    'editorOverviewRuler.errorForeground': INK.signal,
    'editorOverviewRuler.warningForeground': INK.amber,
    'editorOverviewRuler.infoForeground': INK.soft,
    'editorError.foreground': INK.signal,
    'editorWarning.foreground': INK.amber,
    'editorInfo.foreground': INK.soft,

    'editorWidget.background': INK.panel,
    'editorWidget.foreground': INK.paper,
    'editorWidget.border': INK.soft,
    'editorHoverWidget.background': INK.panel,
    'editorHoverWidget.foreground': INK.paper,
    'editorHoverWidget.border': INK.soft,
    'editorHoverWidget.statusBarBackground': INK.panel,
    'editorSuggestWidget.background': INK.panel,
    'editorSuggestWidget.border': INK.soft,
    'editorSuggestWidget.foreground': INK.paper,
    'editorSuggestWidget.selectedBackground': INK.paper,
    'editorSuggestWidget.selectedForeground': INK.ground,
    'editorSuggestWidget.selectedIconForeground': INK.ground,
    'editorSuggestWidget.highlightForeground': INK.cyan,
    'editorSuggestWidget.focusHighlightForeground': '#005a78',
    'textLink.foreground': INK.cyan,
    'textLink.activeForeground': INK.cyan,
    'textCodeBlock.background': INK.ground,
    'list.hoverBackground': INK.guide,
    'list.focusBackground': INK.paper,
    'list.focusForeground': INK.ground,
    'list.activeSelectionBackground': INK.paper,
    'list.activeSelectionForeground': INK.ground,
    'list.inactiveSelectionBackground': INK.guide,
    'list.highlightForeground': INK.cyan,
    'list.focusHighlightForeground': '#005a78',
    'menu.background': INK.panel,
    'menu.foreground': INK.paper,
    'menu.border': INK.soft,
    'menu.selectionBackground': INK.paper,
    'menu.selectionForeground': INK.ground,
    'menu.separatorBackground': INK.selection,
    'input.background': INK.ground,
    'input.foreground': INK.paper,
    'input.border': INK.soft,
    'quickInput.background': INK.panel,
    'quickInput.foreground': INK.paper,
    'quickInputList.focusBackground': INK.paper,
    'quickInputList.focusForeground': INK.ground,
    'peekView.border': INK.paper,
    'peekViewTitle.background': INK.panel,
    'peekViewTitleLabel.foreground': INK.paper,
    'peekViewTitleDescription.foreground': INK.soft,
    'peekViewEditor.background': INK.ground,
    'peekViewEditorGutter.background': INK.ground,
    'peekViewEditor.matchHighlightBackground': INK.selection,
    'peekViewResult.background': INK.panel,
    'peekViewResult.fileForeground': INK.paper,
    'peekViewResult.lineForeground': INK.soft,
    'peekViewResult.matchHighlightBackground': INK.selection,
    'peekViewResult.selectionBackground': INK.selection,
    'peekViewResult.selectionForeground': INK.paper,
    'editorMarkerNavigation.background': INK.panel,
    'editorMarkerNavigationError.background': INK.signal,
    'editorMarkerNavigationError.headerBackground': INK.ground,
    'editorMarkerNavigationWarning.background': INK.amber,
    'editorMarkerNavigationWarning.headerBackground': INK.ground,
    'editorMarkerNavigationInfo.background': INK.soft,
    'editorMarkerNavigationInfo.headerBackground': INK.ground,
  },
});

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
    <main class="tool">
      <nav class="samples" aria-label="Sample protocols">
        ${SAMPLES.map(
          (s, i) => `<button type="button" data-sample="${i}" class="${i === activeIndex ? 'active' : ''}" aria-pressed="${i === activeIndex}">${s.label}</button>`,
        ).join('')}
      </nav>
      <div id="switch-confirm" class="confirm-bar" hidden>
        <span class="confirm-msg"></span>
        <button type="button" id="confirm-keep">Keep editing</button>
        <button type="button" id="confirm-discard">Discard and switch</button>
      </div>
      <section class="editor">
        <div class="file-bar">
          <span id="editor-caption">Editor: ${fileName}</span>
          <span id="status" aria-live="polite">Language server starting…</span>
        </div>
        <div id="editor-host"></div>
      </section>
      <section class="problems">
        <div class="caption">
          <h2>Diagnostics</h2>
          <span id="diag-counts" aria-live="polite"></span>
        </div>
        <div id="diag-list"></div>
      </section>
    </main>
    <section class="reference">
      <h2>Syntax at a glance</h2>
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

/** Prints the reference's code in the editor's own inks, with the editor's own grammar. */
async function colorReference(): Promise<void> {
  for (const code of document.querySelectorAll<HTMLElement>('.reference code')) {
    const html = await monaco.editor.colorize(code.textContent ?? '', LANGUAGE_ID, {});
    // Monaco sets hard spaces and a closing break; the page wraps its own lines.
    code.innerHTML = html.replace(/&#160;|&nbsp;|\u00a0/g, ' ').replace(/<br\s*\/?>$/, '');
  }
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
  const count = (n: number, noun: string) => `${n} ${noun}${n === 1 ? '' : 's'}`;
  const countsText = `${count(errors, 'error')}, ${count(warnings, 'warning')}, ${count(rest, 'note')}`;
  if (counts.textContent !== countsText) counts.textContent = countsText;

  const rows: string[] = [];
  for (const d of diags) {
    const sev = severityClass(d.severity ?? 3);
    const label = sev === 'error' ? 'Error' : sev === 'warning' ? 'Warning' : 'Note';
    rows.push(`
      <div class="diag-row">
        <span class="sev ${sev}">${label}</span>
        <span class="where">${d.range.start.line + 1}:${d.range.start.character + 1}</span>
        <span class="msg">${escapeHtml(String(d.message))}</span>
      </div>
    `);
  }
  for (const imp of missingImports) {
    rows.push(`
      <div class="diag-row">
        <span class="sev warning">Warning</span>
        <span class="where">import</span>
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
      <span class="sev error">Error</span>
      <span class="where">server</span>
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
    theme: EDITOR_THEME,
    fontFamily: EDITOR_FONT,
    fontSize: 14,
    lineHeight: 22,
    cursorWidth: 2,
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    automaticLayout: true,
    tabSize: 4,
    renderLineHighlight: 'all',
    overviewRulerBorder: false,
    hideCursorInOverviewRuler: true,
    padding: { top: 14, bottom: 14 },
  });

  void colorReference();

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
