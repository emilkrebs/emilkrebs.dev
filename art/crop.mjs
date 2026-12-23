/**
 * Where a sheet is cropped from its photograph: collage.mjs prints the crop,
 * cuts.mjs lays its corner points on it.
 *
 * The four edges are in the photograph's own pixels. `unit` is how many of
 * them make one of the units cuts.mjs counts in, so a corner keeps its place
 * on the photograph when the crop around it changes.
 */
export const crop = (unit, left, top, right, bottom) => ({ unit, area: { left, top, width: right - left, height: bottom - top } });
