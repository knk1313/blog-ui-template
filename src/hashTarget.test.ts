import { describe, expect, it } from "vitest";
import articlePage from "./ArticlePage.tsx?raw";
import { hashTargetId } from "./hashTarget";

describe("hashTargetId", () => {
  it("names the heading in the URL when the page is opened from a link, because the browser looks for it before React has rendered it", () => {
    expect(hashTargetId("#record", "navigate")).toBe("record");
  });

  it("treats an unknown kind of navigation as opening a link", () => {
    expect(hashTargetId("#record", undefined)).toBe("record");
  });

  it("decodes headings with Japanese ids, and keeps a malformed one as written instead of failing", () => {
    expect(hashTargetId("#%E8%A8%98%E9%8C%B2", "navigate")).toBe("記録");
    expect(hashTargetId("#%E8", "navigate")).toBe("%E8");
  });

  it("names nothing without a heading in the URL", () => {
    for (const hash of ["", "#"]) expect(hashTargetId(hash, "navigate"), hash).toBeNull();
  });

  it("names nothing on back, forward or reload, where the browser puts the reader back at the place they had scrolled to", () => {
    for (const kind of ["back_forward", "reload"]) expect(hashTargetId("#record", kind), kind).toBeNull();
  });

  it("is used by the article page, the page with a table of contents", () => {
    expect(articlePage).toContain("useHashTarget();");
  });
});
