import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Guards the AA targets in the spec: text 4.5:1, UI edges and indicators 3:1, in light and dark.

const css = readFileSync(new URL("../styles/tokens.css", import.meta.url), "utf8");

function parseTokens(block: string) {
  const tokens: Record<string, string> = {};
  for (const [, name, value] of block.matchAll(/--color-([\w-]+):\s*(#[0-9a-f]{6})/gi)) tokens[name] = value;
  return tokens;
}

const darkStart = css.indexOf("@media (prefers-color-scheme: dark)");
const light = parseTokens(css.slice(0, darkStart));
const dark = { ...light, ...parseTokens(css.slice(darkStart)) };

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const pairs: Array<[fg: string, bg: string, min: number]> = [
  ["ink", "canvas", 4.5],
  ["ink", "surface", 4.5],
  ["ink-muted", "canvas", 4.5],
  ["ink-muted", "surface", 4.5],
  ["primary", "canvas", 4.5], // links
  ["primary", "surface", 4.5],
  ["on-primary", "primary", 4.5], // primary button label
  ["border", "canvas", 3],
  ["border", "surface", 3],
  ["success", "surface", 3],
  ["warn", "surface", 3],
];

describe.each([
  ["light", light],
  ["dark", dark],
])("%s tokens", (_mode, tokens) => {
  it("defines every token", () => {
    for (const name of ["canvas", "surface", "ink", "ink-muted", "border", "primary", "on-primary", "success", "warn"]) {
      expect(tokens[name], name).toMatch(/^#/);
    }
  });

  it.each(pairs)("%s on %s meets %s:1", (fg, bg, min) => {
    expect(contrast(tokens[fg], tokens[bg])).toBeGreaterThanOrEqual(min);
  });
});
