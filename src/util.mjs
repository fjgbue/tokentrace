import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';

export function nowIso() {
  return new Date().toISOString();
}

export function makeRunId(date = new Date()) {
  const stamp = date.toISOString().replace(/[:.]/g, '').replace('T', 'T').replace('Z', 'Z');
  const suffix = randomBytes(3).toString('hex');
  return `${stamp}-${suffix}`;
}

export async function ensureDir(path) {
  await mkdir(path, { recursive: true });
}

export async function readJson(path) {
  return JSON.parse(await readFile(path, 'utf8'));
}

export async function writeJson(path, value) {
  await writeFile(path, `${JSON.stringify(value, null, 2)}\n`);
}

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

// One pass, so a large input is copied once instead of once per character class.
export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);
}

// Keep the last `max` characters of a long text for display, with a note saying how much was left out.
export function clipTail(text, max, fullName) {
  const value = String(text ?? '');
  if (value.length <= max) {
    return value;
  }
  const omitted = value.length - max;
  return `[${omitted.toLocaleString('en-US')} earlier characters not shown here; full text in ${fullName}]\n${value.slice(-max)}`;
}

export function detectAgent(command, requested = 'auto') {
  if (requested && requested !== 'auto') {
    return requested;
  }
  const executable = command[0]?.toLowerCase() || 'shell';
  if (executable.includes('codex')) {
    return 'codex';
  }
  if (executable.includes('claude')) {
    return 'claude';
  }
  return 'shell';
}
