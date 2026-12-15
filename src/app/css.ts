import type { CSSProperties } from 'react';

// The design writes styles as CSS text; this turns them into React style objects, once per distinct string.
const cache = new Map<string, CSSProperties>();
const camel = (p: string) => (p.startsWith('--') ? p : p.replace(/^-(webkit|moz|ms)-/, (_, v) => `${v === 'ms' ? 'ms' : v[0].toUpperCase() + v.slice(1)}-`).replace(/-([a-z])/g, (_, c) => c.toUpperCase()));

export function css(text: string): CSSProperties {
  let out = cache.get(text);
  if (out) return out;
  out = {};
  // Split on semicolons outside brackets, so url(...) and gradients stay whole.
  let depth = 0, start = 0;
  const parts: string[] = [];
  for (let i = 0; i <= text.length; i++) {
    const c = text[i];
    if (c === '(') depth++;
    else if (c === ')') depth--;
    else if ((c === ';' && depth === 0) || i === text.length) { parts.push(text.slice(start, i)); start = i + 1; }
  }
  for (const p of parts) {
    const k = p.indexOf(':');
    if (k < 0) continue;
    const name = p.slice(0, k).trim();
    if (name) (out as Record<string, string>)[camel(name)] = p.slice(k + 1).trim();
  }
  if (cache.size > 5000) cache.clear();
  cache.set(text, out);
  return out;
}
