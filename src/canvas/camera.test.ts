import { describe, expect, it } from "vitest";
import {
  DEFAULT_CAMERA,
  MAX_ZOOM,
  MIN_ZOOM,
  clampCamera,
  fitBounds,
  isValidCamera,
  revealRect,
  zoomAt,
} from "./camera";
import { MAX_STORED_LENGTH, STORAGE_KEY, loadCamera, parseStoredCamera, saveCamera, serializeCamera } from "./storage";

const viewport = { w: 1000, h: 800 };
const world = { w: 2000, h: 3000 };

describe("camera", () => {
  it("clamps zoom and non-finite values", () => {
    expect(clampCamera({ x: NaN, y: Infinity, z: 99 }, { w: 0, h: 0 }, { w: 0, h: 0 })).toEqual({
      x: DEFAULT_CAMERA.x,
      y: DEFAULT_CAMERA.y,
      z: MAX_ZOOM,
    });
    expect(clampCamera({ x: 0, y: 0, z: 0 }, viewport, world).z).toBe(MIN_ZOOM);
  });

  it("keeps part of the world on screen", () => {
    const far = clampCamera({ x: -99999, y: 99999, z: 1 }, viewport, world);
    expect(far.x + world.w).toBeGreaterThan(0);
    expect(far.y).toBeLessThan(viewport.h);
  });

  it("zooms around the given point", () => {
    const next = zoomAt({ x: 0, y: 0, z: 1 }, 2, 100, 100);
    expect(next).toEqual({ x: -100, y: -100, z: 2 });
  });

  it("fits bounds without zooming past 100%", () => {
    const fit = fitBounds({ x: 0, y: 0, ...world }, viewport);
    expect(fit.z).toBeCloseTo((800 - 96) / 3000);
    expect(fitBounds({ x: 0, y: 0, w: 10, h: 10 }, viewport).z).toBe(1);
  });

  it("reveals an off-screen rect by the least movement", () => {
    const cam = { x: 0, y: 0, z: 1 };
    expect(revealRect(cam, { x: 100, y: 100, w: 50, h: 20 }, viewport)).toBe(cam);
    expect(revealRect(cam, { x: 100, y: 900, w: 50, h: 20 }, viewport)).toEqual({ x: 0, y: -152, z: 1 });
  });
});

describe("camera storage", () => {
  it("round-trips the current format", () => {
    const result = parseStoredCamera(serializeCamera({ x: 10.04, y: -5, z: 0.5 }));
    expect(result).toEqual({ kind: "ok", camera: { x: 10, y: -5, z: 0.5 } });
  });

  it("discards malformed, oversized and unknown data", () => {
    expect(parseStoredCamera("{not json").kind).toBe("discard");
    expect(parseStoredCamera("x".repeat(MAX_STORED_LENGTH + 1)).kind).toBe("discard");
    expect(parseStoredCamera(JSON.stringify({ v: 99, camera: { x: 0, y: 0, z: 1 } })).kind).toBe("discard");
    expect(parseStoredCamera(JSON.stringify({ v: 1, camera: { x: 0, y: 0, z: 50 } })).kind).toBe("discard");
    expect(parseStoredCamera(JSON.stringify({ groups: [], history: [] })).kind).toBe("discard");
    expect(parseStoredCamera(null).kind).toBe("empty");
  });

  it("removes discarded data and survives storage errors", () => {
    const data = new Map<string, string>([[STORAGE_KEY, "{bad"]]);
    const storage = {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: () => {
        throw new DOMException("full", "QuotaExceededError");
      },
      removeItem: (k: string) => void data.delete(k),
    } as unknown as Storage;
    expect(loadCamera(storage)).toBeNull();
    expect(data.has(STORAGE_KEY)).toBe(false);
    expect(saveCamera({ x: 0, y: 0, z: 1 }, storage)).toBe(false);
    expect(loadCamera(null)).toBeNull();
    expect(isValidCamera({ x: 1, y: 2, z: 1 })).toBe(true);
  });
});
