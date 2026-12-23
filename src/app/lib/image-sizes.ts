/**
 * next/image `sizes` for the landing page's project plates, which run from
 * edge to edge: eight of twelve columns for a flagship, then pairs of seven
 * and five. With a bare `NNvw` term next/image drops every srcset width below
 * 640 × NN%.
 */
export const FLAGSHIP_SIZES = "(min-width: 768px) 66vw, 100vw";
export const PROJECT_WIDE_SIZES = "(min-width: 768px) 57vw, 100vw";
export const PROJECT_SIZES = "(min-width: 768px) 41vw, 100vw";

// The subpages.
export const FULL_WIDTH_SIZES = "(min-width: 1216px) 1152px, 100vw";
export const STORY_CARD_SIZES = "(min-width: 768px) 376px, calc(100vw - 5rem)";
export const STORY_COMPACT_CARD_SIZES = "(min-width: 768px) 248px, calc(100vw - 5rem)";
