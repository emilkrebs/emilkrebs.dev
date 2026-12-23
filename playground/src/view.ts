import * as monaco from 'monaco-editor';
import { DiagnosticSeverity, type Diagnostic } from 'vscode-languageserver';
import { LANGUAGE_ID } from './dsl';
import { SAMPLES } from './samples';

export function buildShell(activeIndex: number, fileName: string): void {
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
export async function colorReference(): Promise<void> {
  for (const code of document.querySelectorAll<HTMLElement>('.reference code')) {
    const html = await monaco.editor.colorize(code.textContent ?? '', LANGUAGE_ID, {});
    // Monaco sets hard spaces and a closing break; the page wraps its own lines.
    code.innerHTML = html.replace(/&#160;|&nbsp;|\u00a0/g, ' ').replace(/<br\s*\/?>$/, '');
  }
}

type Severity = 'error' | 'warning' | 'note';

function severityOf({ severity }: Diagnostic): Severity {
  if (severity === DiagnosticSeverity.Error) return 'error';
  if (severity === DiagnosticSeverity.Warning) return 'warning';
  return 'note';
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

interface Problem {
  severity: Severity;
  where: string;
  message: string;
}

const LABEL: Record<Severity, string> = { error: 'Error', warning: 'Warning', note: 'Note' };

function problemRow({ severity, where, message }: Problem): string {
  return `
    <div class="diag-row">
      <span class="sev ${severity}">${LABEL[severity]}</span>
      <span class="where">${where}</span>
      <span class="msg">${escapeHtml(message)}</span>
    </div>`;
}

export function renderDiagnostics(diagnostics: Diagnostic[], missingImports: string[]): void {
  const problems: Problem[] = [
    ...diagnostics.map((d) => ({
      severity: severityOf(d),
      where: `${d.range.start.line + 1}:${d.range.start.character + 1}`,
      message: String(d.message),
    })),
    ...missingImports.map((path) => ({
      severity: 'warning' as const,
      where: 'import',
      message: `Unresolved import: ${path} (relative imports resolve against the browser bundle; use @std/…)`,
    })),
  ];

  const count = (severity: Severity) => {
    const n = problems.filter((p) => p.severity === severity).length;
    return `${n} ${severity}${n === 1 ? '' : 's'}`;
  };
  const counts = document.getElementById('diag-counts')!;
  const countsText = `${count('error')}, ${count('warning')}, ${count('note')}`;
  // A live region: only a change is worth reading out.
  if (counts.textContent !== countsText) counts.textContent = countsText;

  document.getElementById('diag-list')!.innerHTML = problems.length
    ? problems.map(problemRow).join('')
    : '<div class="empty">No diagnostics. All checks passed.</div>';
}

export function renderCrash(message: string): void {
  document.getElementById('diag-list')!.innerHTML = problemRow({
    severity: 'error',
    where: 'server',
    message: `Analysis failed: ${message}`,
  });
}

export function setStatus(text: string): void {
  document.getElementById('status')!.textContent = text;
}
