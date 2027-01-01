/**
 * Email template rendering. Pure functions so they are easy to test and safe to reuse in the
 * mail sender and in the admin preview.
 *
 *   {{name}}    HTML-escaped value (use this for anything a user typed)
 *   {{{link}}}  raw value (use only for trusted markup, e.g. a button the code built)
 */
const TRIPLE = /\{\{\{\s*([A-Za-z_][\w.]*)\s*\}\}\}/g;
const DOUBLE = /\{\{\s*([A-Za-z_][\w.]*)\s*\}\}/g;

export const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Every placeholder name used in the source, in first-seen order. */
export function extractVariables(...sources: string[]): string[] {
  const found = new Set<string>();
  for (const src of sources) {
    for (const re of [TRIPLE, DOUBLE]) {
      for (const m of src.matchAll(re)) found.add(m[1]!);
    }
  }
  return [...found];
}

export function renderTemplate(source: string, vars: Record<string, string>): { output: string; missing: string[] } {
  const missing = new Set<string>();
  const value = (key: string) => {
    if (key in vars) return vars[key]!;
    missing.add(key);
    return "";
  };
  // Triple braces first, otherwise {{{x}}} would be half-matched by the double-brace pattern.
  const output = source
    .replace(TRIPLE, (_, key: string) => value(key))
    .replace(DOUBLE, (_, key: string) => escapeHtml(value(key)));
  return { output, missing: [...missing] };
}

export const hasScript = (html: string) => /<script[\s>]|\son[a-z]+\s*=|javascript:/i.test(html);

/**
 * Removes what mail clients ignore or block anyway: <script> blocks, inline event handlers and
 * javascript: links. Applied on every real send, so stored JS can never reach a recipient.
 */
export function stripScripts(html: string): string {
  return html
    .replace(/<script\b[\s\S]*?<\/script\s*>/gi, "")
    .replace(/<script\b[^>]*>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|src)\s*=\s*("|')\s*javascript:[^"']*\2/gi, '$1=$2#$2');
}

/** Example values for the preview and the test send. */
export const SAMPLE_VARS: Record<string, string> = {
  first_name: "Alex", verification_link: "https://example.com/verify", reset_link: "https://example.com/reset", app_url: "https://example.com",
  name: "Ada Lovelace",
  email: "ada@example.com",
  link: "https://app.linguisticpro.example/reset-password?token=sample",
  appName: "linguisticPro",
  code: "482913",
  examName: "IELTS Academic",
  band: "7.0",
  year: String(new Date().getFullYear()),
};