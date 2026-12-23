/**
 * next/image `sizes` for every image slot, next to the layout widths they
 * derive from. When `sizes` contains a bare `NNvw` term, next/image drops
 * every srcset width below 640 × NN%; the story cards spell their mobile
 * width as calc() so their 256 and 512 variants stay in srcset.
 */

// The 76rem container leaves 1152px of content: seven of twelve columns for a
// flagship plate, five for the others.
export const FULL_WIDTH_SIZES = "(min-width: 1216px) 1152px, 100vw";
export const FLAGSHIP_SIZES = "(min-width: 1216px) 655px, (min-width: 768px) 58vw, 100vw";
export const PROJECT_SIZES = "(min-width: 1216px) 456px, (min-width: 768px) 42vw, 100vw";

// The story column: max-w-4xl minus its padding and the era gutter leaves
// about 780px, three compact or two regular cards per row. Below md one card
// fills the viewport minus the padding and the era gutter (5rem).
export const STORY_CARD_SIZES = "(min-width: 768px) 376px, calc(100vw - 5rem)";
export const STORY_COMPACT_CARD_SIZES = "(min-width: 768px) 248px, calc(100vw - 5rem)";
