import './style.css';

import * as monaco from 'monaco-editor';
import EditorWorker from './editor-worker.js?worker';
import type { LangiumDocument } from 'langium';
import { createLanguageServer, LANGUAGE_ID } from './dsl';
import { EDITOR_URI, registerLanguage, registerLanguageFeatures, toMarker } from './language-features';
import { SAMPLES, type Sample } from './samples';
import { EDITOR_FONT, EDITOR_THEME } from './theme';
import { registerBiohackingTokens } from './tokenizer';
import { buildShell, colorReference, renderCrash, renderDiagnostics, setStatus } from './view';

self.MonacoEnvironment = {
  getWorker: () => new EditorWorker(),
};

const messageOf = (err: unknown) => (err instanceof Error ? err.message : String(err));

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

/** Analyzes the text now and after every pause in typing, and connects the editor to what was understood. */
function connectLanguageServer(model: monaco.editor.ITextModel): void {
  const lang = createLanguageServer();
  let latest: LangiumDocument | undefined;
  let seq = 0;

  async function analyze(): Promise<void> {
    const mySeq = ++seq;
    setStatus('Analyzing…');
    try {
      const { entryDocument, missingImports } = await lang.parse(model.getValue());
      if (mySeq !== seq) return;
      latest = entryDocument;
      const diagnostics = entryDocument.diagnostics ?? [];
      monaco.editor.setModelMarkers(model, LANGUAGE_ID, diagnostics.map(toMarker));
      renderDiagnostics(diagnostics, missingImports);
      setStatus(missingImports.length > 0
        ? `Analyzed, ${missingImports.length} unresolved import${missingImports.length === 1 ? '' : 's'}`
        : 'Language server live, everything runs in this tab');
    } catch (err) {
      if (mySeq !== seq) return;
      console.error('analyze failed:', err);
      monaco.editor.setModelMarkers(model, LANGUAGE_ID, []);
      renderCrash(messageOf(err));
      setStatus('Analysis failed');
    }
  }

  let timer: number | undefined;
  model.onDidChangeContent(() => {
    window.clearTimeout(timer);
    timer = window.setTimeout(analyze, 350);
  });

  registerLanguageFeatures(lang, () => latest);
  void analyze();
}

/** The row of samples: switching asks first when there are edits to lose. */
function connectSamples(editor: monaco.editor.ICodeEditor, model: monaco.editor.ITextModel, initialIndex: number): void {
  const sampleButtons = document.querySelectorAll<HTMLButtonElement>('[data-sample]');
  let pristine = SAMPLES[initialIndex].content;
  let activeSample = initialIndex;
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
}

async function main(): Promise<void> {
  const initial = resolveInitialSample();
  buildShell(initial.index, initial.sample.file);

  registerLanguage();
  try {
    await registerBiohackingTokens();
  } catch (err) {
    console.error('tokenizer failed:', err);
    setStatus('Language engine failed to load');
    renderCrash(`could not start the language engine: ${messageOf(err)}`);
    document.getElementById('editor-host')!.innerHTML =
      '<div class="empty">Editor unavailable. Reload the page to retry.</div>';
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
  connectLanguageServer(model);
  connectSamples(editor, model, initial.index);
}

void main();
