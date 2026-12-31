import { describe, expect, it } from "vitest";

const pages = import.meta.glob<string>("./*.css", { query: "?raw", import: "default", eager: true });

describe("the style sheets of the sample pages, which the sites do not copy", () => {
  it("measures every height with dvh, never vh, as the shared parts do, since vh on a phone counts the area behind the address bar", () => {
    expect(Object.keys(pages).length).toBeGreaterThan(1);
    for (const [file, css] of Object.entries(pages)) expect(css, file).not.toMatch(/\d(vh|svh|lvh)\b/);
  });

  it("moves nothing outside prefers-reduced-motion for longer than 0.05s", () => {
    for (const [file, css] of Object.entries(pages)) {
      const always = css.replace(/@media \(prefers-reduced-motion: no-preference\) \{[\s\S]*?\n\}/g, "");
      for (const [, duration, unit] of always.matchAll(/\b(?:transform|all) (\d*\.?\d+)(ms|s)\b/g)) {
        expect(Number(duration) / (unit === "ms" ? 1000 : 1), file).toBeLessThanOrEqual(0.05);
      }
    }
  });
});
