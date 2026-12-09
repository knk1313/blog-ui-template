/**
 * Group placement. Groups flow top to bottom inside fixed-width columns, so a
 * group that grows pushes the ones below it down instead of overlapping them.
 */
export const GROUP_WIDTH = 960;

export const COLUMNS: readonly (readonly string[])[] = [
  ["button", "icon-button", "tag", "avatar", "like-button", "author-byline"],
  ["article-card", "tabs", "search-field", "menu", "dialog"],
];

/** Link targets inside previews use this prefix to point at a group. */
export const GROUP_HASH_PREFIX = "#group-";

export function groupElementId(groupId: string): string {
  return `group-${groupId}`;
}
