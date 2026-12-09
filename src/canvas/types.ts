import type { ReactNode } from "react";

/** One example in a comparison row. */
export interface CanvasSlot {
  /** Shown above the example; for prop comparisons, the prop value. */
  label: string;
  render: () => ReactNode;
}

/** A row that changes one prop or feature while holding the rest constant. */
export interface CanvasComparison {
  id: string;
  title: string;
  /** The prop being compared, when the row is a prop comparison. */
  prop?: string;
  /** Narrowest slot width in px before the row wraps. */
  minSlotWidth?: number;
  slots: CanvasSlot[];
}

export interface CanvasGroup {
  id: string;
  title: string;
  comparisons: CanvasComparison[];
}
