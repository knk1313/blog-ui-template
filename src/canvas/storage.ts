/** Camera persistence. Only the camera is stored; nothing else. */
import { isValidCamera, type Camera } from "./camera";

export const STORAGE_KEY = "blog-ui-template:component-canvas:camera";
export const STORAGE_VERSION = 1;
/** Stored values larger than this are treated as corrupt. */
export const MAX_STORED_LENGTH = 1024;

interface StoredCameraV1 {
  v: 1;
  camera: Camera;
}

export type ParseResult =
  | { kind: "ok"; camera: Camera }
  | { kind: "empty" }
  /** Malformed, oversized or unknown: discard and use defaults. */
  | { kind: "discard" };

/**
 * Parses a stored value. Version 1 is the first and only format, so there is
 * no older format to migrate; anything else is discarded.
 */
export function parseStoredCamera(raw: string | null): ParseResult {
  if (raw === null || raw === "") return { kind: "empty" };
  if (raw.length > MAX_STORED_LENGTH) return { kind: "discard" };
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { kind: "discard" };
  }
  if (typeof data !== "object" || data === null) return { kind: "discard" };
  const record = data as Partial<StoredCameraV1>;
  if (record.v === STORAGE_VERSION && isValidCamera(record.camera)) {
    const { x, y, z } = record.camera;
    return { kind: "ok", camera: { x, y, z } };
  }
  return { kind: "discard" };
}

export function serializeCamera(camera: Camera): string {
  const value: StoredCameraV1 = {
    v: STORAGE_VERSION,
    camera: { x: round(camera.x), y: round(camera.y), z: round(camera.z, 4) },
  };
  return JSON.stringify(value);
}

function round(n: number, digits = 1): number {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

/** Storage access throws in some privacy modes; treat that as unavailable. */
function getStorage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function loadCamera(storage: Storage | null = getStorage()): Camera | null {
  if (!storage) return null;
  let raw: string | null;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
  const result = parseStoredCamera(raw);
  if (result.kind === "ok") return result.camera;
  if (result.kind === "discard") {
    try {
      storage.removeItem(STORAGE_KEY);
    } catch {
      // Nothing more to do: defaults apply either way.
    }
  }
  return null;
}

/** Returns false when storage is unavailable or full. */
export function saveCamera(camera: Camera, storage: Storage | null = getStorage()): boolean {
  if (!storage || !isValidCamera(camera)) return false;
  try {
    storage.setItem(STORAGE_KEY, serializeCamera(camera));
    return true;
  } catch {
    return false;
  }
}
