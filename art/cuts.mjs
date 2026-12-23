#!/usr/bin/env node
/**
 * The scissors. Writes src/app/city/cuts.css: every piece of paper the
 * collage is laid from, as clip-path polygons.
 *
 * The pieces of a city are in art/cities, the eyes on VailNote's plate in
 * art/eyes.mjs. A piece is a sheet collage.mjs has
 * printed, its corners in that photograph's own units, and where the
 * photograph lies in the box all pieces of a picture share (scale k, offset
 * x y, in box units). A box has its own size in every city, and the CSS reads
 * its shape as `--box-<name>`. Out come the white sheet (--sheet-cut), the
 * print on it (--print-cut, inset by an uneven few units so the border looks
 * cut by hand), the background placement and the piece's own centre.
 *
 * The closing room is folded from a whole print and has no corners: room.css
 * reads the file as `--room-print` and its height by width as `--room-ratio`.
 *
 * `small` is the same print for phones. `border` scales the white border and 0
 * leaves it out. With `bleed` there is none either, and the print runs on that
 * far past the sheet, so no line of white paper shows against the black page.
 *
 * Run it from the repository root: node art/cuts.mjs
 */
import { writeFile } from "node:fs/promises";
import * as CITIES from "./cities/index.mjs";
import * as EYES from "./eyes.mjs";

/** The two products' marks, cut out of black paper. The mark itself is an image on top, in its own colours. */
const MARK_BOX = [560, 540];
const MARK = { k: 1, x: 30, y: 30 };
const MARKS = {
    "mark-healthstack": { ...MARK, cut: [[-20, 34], [168, 22], [214, 62], [250, 32], [286, 62], [330, 22], [520, 34], [500, 124], [398, 172], [442, 254], [502, 278], [502, 330], [424, 334], [400, 382], [368, 380], [340, 334], [314, 348], [316, 418], [264, 482], [236, 482], [186, 418], [184, 348], [150, 334], [132, 380], [100, 384], [74, 332], [-2, 330], [-4, 278], [58, 272], [80, 198], [142, 184], [96, 160], [16, 112]] },
    "mark-med-research": { ...MARK, cut: [[4, 286], [44, 248], [70, 204], [126, 186], [250, 58], [318, 14], [386, 44], [414, 100], [464, 122], [504, 182], [490, 250], [402, 346], [330, 390], [366, 440], [336, 472], [266, 414], [270, 378], [214, 366], [160, 322], [146, 268], [118, 304], [84, 316], [54, 352], [18, 336]] },
};

/** Border widths, in box units: the hand is steady but not a machine. */
const BORDERS = [4, 2.6, 5.4, 3, 6, 3.4, 2.4, 4.6];

/** Moves every edge of a polygon inwards by its own width and finds the new corners. */
function inset(points, widths) {
    const next = (i) => points[(i + 1) % points.length];
    const area = points.reduce((sum, [x, y], i) => sum + x * next(i)[1] - next(i)[0] * y, 0);
    const side = area > 0 ? 1 : -1;
    const edges = points.map(([x, y], i) => {
        const [dx, dy] = [next(i)[0] - x, next(i)[1] - y];
        const length = Math.hypot(dx, dy);
        const [ux, uy] = [dx / length, dy / length];
        return { x: x - side * uy * widths[i], y: y + side * ux * widths[i], ux, uy };
    });
    return edges.map((b, i) => {
        const a = edges.at(i - 1);
        const cross = a.ux * b.uy - a.uy * b.ux;
        if (Math.abs(cross) < 0.3) return [b.x, b.y];
        const t = ((b.x - a.x) * b.uy - (b.y - a.y) * b.ux) / cross;
        return [a.x + a.ux * t, a.y + a.uy * t];
    });
}

const round = (value) => Number(value.toFixed(2));

const share = (value, whole) => round((value / whole) * 100);

/** A box as custom properties: its shape, for `aspect-ratio`. */
const boxes = (entries) => entries.map(([name, [width, height]]) => `    --box-${name}: ${width} / ${height};\n`).join("");

/** The photograph under a piece: the file, and the crop's width and corner as shares of the box. */
function photograph({ print, k, x, y }, { area, unit }, folder, width) {
    return `
    --print: url("./${folder}/${print}");
    --print-size: ${share((area.width / unit) * k, width)}% auto;
    --print-at: ${share(x + (area.left / unit) * k, width)}cqw ${share(y + (area.top / unit) * k, width)}cqw;`;
}

/** Both outlines of a piece and its centre. */
function outlines(name, { k, x, y, cut, border = 1, bleed = 0 }, [width, height]) {
    const sheet = cut.map(([px, py]) => [px * k + x, py * k + y]);
    // The last letter decides where the widths begin, so neighbours differ. Renaming a piece recuts its border.
    const seed = name.charCodeAt(name.length - 1);
    const widths = sheet.map((_, i) => (bleed ? -bleed : border * BORDERS[(i * 3 + seed) % BORDERS.length]));
    const polygon = (points) => points.map(([px, py]) => `${share(px, width)}% ${share(py, height)}%`).join(", ");
    const middle = (axis) => (Math.max(...sheet.map((p) => p[axis])) + Math.min(...sheet.map((p) => p[axis]))) / 2;
    return `
    --sheet-cut: ${polygon(sheet)};
    --print-cut: ${polygon(inset(sheet, widths))};

    transform-origin: ${share(middle(0), width)}% ${share(middle(1), height)}%;`;
}

/** The print the room is folded from, and its shape. */
function room({ print }, { area }, city) {
    return `    --room-print: url("./${city}/${print}");\n    --room-ratio: ${Number((area.height / area.width).toFixed(3))};\n`;
}

/** The same print in its smaller size, on phones. */
const onPhones = (selector, property, city, file) => `@media (width < 48rem) {
    ${selector} {
        ${property}: url("./${city}/${file}");
    }
}
`;

function cityRules(city, { PRINTS, BOXES, PIECES, ROOM }) {
    const scope = `[data-city="${city}"]`;
    const pieces = Object.entries(PIECES);
    const small = pieces.filter(([, piece]) => piece.small);
    return [
        `${scope} {\n${boxes(Object.entries(BOXES))}${room(ROOM, PRINTS[ROOM.print], city)}}\n`,
        ...pieces.map(([name, piece]) => {
            const box = BOXES[piece.box];
            return `${scope} .${name} {${photograph(piece, PRINTS[piece.print], city, box[0])}${outlines(name, piece, box)}\n}\n`;
        }),
        ...small.map(([name, piece]) => onPhones(`${scope} .${name}`, "--print", city, piece.small)),
        onPhones(scope, "--room-print", city, ROOM.small),
    ];
}

const rules = [
    `:root {\n${boxes([["mark", MARK_BOX]])}}\n`,
    ...Object.entries(MARKS).map(([name, piece]) => `.${name} {${outlines(name, piece, MARK_BOX)}\n}\n`),
    ...Object.entries(EYES.PIECES).map(([name, piece]) =>
        `.${name} {${photograph(piece, EYES.PRINTS[piece.print], "eyes", EYES.BOX[0])}${outlines(name, piece, EYES.BOX)}\n}\n`),
    ...Object.entries(CITIES).flatMap(([name, city]) => cityRules(name, city)),
];
await writeFile("src/app/city/cuts.css", `/* Written by art/cuts.mjs: change the corner points in art/cities or art/eyes.mjs, not here. */\n\n${rules.join("\n")}`);
console.log(`cuts.css: ${Object.entries(CITIES).map(([name, { PIECES }]) => `${Object.keys(PIECES).length} pieces of ${name}`).join(", ")}`);
