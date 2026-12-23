/**
 * Where every sheet of the collage is cropped from its photograph. Both tools
 * read it: collage.mjs prints the crop, cuts.mjs lays its corner points on it.
 *
 * `area` is in the photograph's own pixels. `unit` is how many of them make one
 * of the units cuts.mjs counts in, so a corner keeps its place on the
 * photograph when the crop around it changes.
 */
const crop = (unit, left, top, right, bottom) => ({ unit, area: { left, top, width: right - left, height: bottom - top } });

export const CROPS = {
    city: crop(2, 1080, 1600, 3060, 3120),
    towers: crop(3, 765, 1545, 1740, 2370),
    walkway: crop(2, 260, 1200, 2460, 2500),
    shore: crop(2, 0, 780, 2840, 3000),
    shoreSmall: crop(2, 0, 780, 2000, 3000),
    skyline: crop(4.25, 0, 128, 8160, 4123),
    clockTower: crop(4.25, 4378, 1870, 6843, 3528),
    ceiling: crop(2554 / 1100, 0, 0, 2554, 1720),
    pier: crop(8 / 3, 1696, 680, 3936, 1432),
};
