import { describe, expect, it } from "vitest";
import app from "./App.tsx?raw";
import eventPage from "./EventPage.tsx?raw";
import eventsPage from "./EventsPage.tsx?raw";
import sampleEvents from "./sampleEvents.ts?raw";
import siteHeader from "./SiteHeader.tsx?raw";

const pages: Record<string, string> = {
  "App.tsx": app,
  "EventPage.tsx": eventPage,
  "EventsPage.tsx": eventsPage,
  "sampleEvents.ts": sampleEvents,
  "SiteHeader.tsx": siteHeader,
};

describe("pages served below a base path", () => {
  it("never write a root-relative /events path by hand, so links keep working under /<repo>/ on GitHub Pages", () => {
    for (const [file, source] of Object.entries(pages)) {
      const bare = [...source.matchAll(/(.{0,9})["'`]\/events/g)].filter((m) => !m[1].endsWith("withBase("));
      expect(bare.map((m) => m[0]), file).toEqual([]);
    }
  });
});
