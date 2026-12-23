#!/usr/bin/env node
/**
 * The scissors. Writes src/app/city/cuts.css: every piece of paper the
 * collage is laid from, as clip-path polygons.
 *
 * A piece is a photograph, its corners in that photograph's own pixels, and
 * where the photograph lies in the box all pieces of a picture share (scale k,
 * offset x y, in box units). Out come the white sheet (--sheet-cut), the print
 * on it (--print-cut, inset by an uneven few units so the border looks cut by
 * hand), the background placement and the piece's own centre.
 *
 * Run it from the repository root: node art/cuts.mjs
 */
import { writeFile } from "node:fs/promises";

// The photographs' widths the corner points were taken at. The files may be any size: placement is relative.
const VIADUCT = { print: "var(--viaduct)", photo: 1920, box: [1440, 620] };
const NEON = { print: "var(--neon)", photo: 1400, box: [1400, 566], k: 1, x: 0, y: -185 };
const MARK = { print: "none", photo: 500, box: [560, 540], k: 1, x: 30, y: 30 };

// `flush` lists the edges that leave the box and need no border. With `bleed` the print runs on past them,
// so no line of white paper shows where such an edge crosses the black page.
const PIECES = {
    // The whole city: the photograph's black sky is the page itself.
    "city-back": { ...VIADUCT, k: 0.75, x: 0, y: -112, flush: [0, 1, 7], cut: [[-40, 0], [1960, 0], [1960, 664], [1400, 642], [1010, 612], [738, 588], [640, 952], [-40, 950]] },
    // The road, cut off along the interchange and laid down a little too large.
    "city-road": { ...VIADUCT, k: 0.84, x: -60, y: -190, cut: [[738, 634], [973, 658], [1217, 672], [1192, 800], [1186, 937], [960, 921], [738, 932]] },
    // The two dark towers, cut round their roofs, larger again.
    "city-towers": { ...VIADUCT, k: 0.87, x: -206, y: -172, flush: [7], cut: [[1392, 436], [1470, 416], [1574, 418], [1658, 424], [1794, 422], [1880, 440], [1884, 520], [1950, 530], [1950, 868], [1640, 886], [1352, 874], [1356, 788], [1376, 770]] },
    // Fushan Bay at night, one photograph in four.
    "bay-1": { ...NEON, cut: [[1, 560], [34, 518], [112, 520], [168, 532], [232, 462], [292, 482], [372, 500], [432, 440], [494, 470], [486, 640], [490, 744], [2, 749]] },
    "bay-2": { ...NEON, cut: [[496, 342], [552, 342], [598, 398], [606, 496], [652, 498], [664, 292], [772, 294], [762, 470], [754, 748], [500, 745]] },
    "bay-3": { ...NEON, cut: [[766, 500], [786, 452], [814, 480], [820, 276], [924, 268], [928, 240], [1022, 244], [1030, 508], [1098, 556], [1100, 746], [762, 748]] },
    "bay-4": { ...NEON, cut: [[1062, 196], [1176, 186], [1184, 318], [1236, 320], [1284, 190], [1396, 190], [1394, 749], [1108, 745], [1106, 548], [1052, 480]] },
    // The old town, cut tight along its skyline: it lies on white paper, so the page is its sky and it needs no border.
    "town": { print: "var(--oldtown)", photo: 1920, box: [1920, 760], k: 1, x: 0, y: -440, border: 0, cut: [[0, 690], [50, 690], [52, 678], [90, 680], [128, 692], [129, 670], [143, 668], [153, 704], [154, 626], [173, 624], [179, 682], [198, 683], [214, 692], [233, 693], [235, 719], [400, 736], [497, 739], [498, 708], [518, 708], [542, 734], [560, 721], [700, 746], [840, 741], [844, 700], [852, 698], [862, 741], [968, 739], [970, 598], [987, 596], [988, 568], [996, 566], [996, 527], [1030, 494], [1034, 458], [1038, 494], [1074, 528], [1075, 568], [1083, 570], [1084, 598], [1097, 600], [1098, 756], [1200, 775], [1209, 744], [1228, 702], [1255, 696], [1263, 656], [1271, 692], [1286, 682], [1289, 665], [1310, 664], [1325, 685], [1333, 712], [1357, 664], [1364, 641], [1373, 664], [1395, 702], [1401, 824], [1460, 828], [1600, 850], [1672, 852], [1676, 826], [1700, 812], [1757, 814], [1758, 726], [1830, 714], [1868, 722], [1870, 850], [1920, 856], [1920, 1200], [0, 1200]] },
    // The story's head: the city, with the road into it hanging down the page to the paper the years are written on.
    "story-road": { print: "var(--viaduct)", photo: 1920, box: [1440, 1102], k: 0.9, x: -362, y: -190, bleed: 3, flush: [0, 1, 22, 29], cut: [[380, 0], [1100, 0], [1378, 388], [1388, 436], [1470, 414], [1574, 416], [1658, 422], [1794, 420], [1882, 438], [1890, 868], [1640, 888], [1352, 876], [1352, 800], [1200, 752], [1078, 700], [1044, 742], [985, 842], [908, 975], [856, 1095], [797, 1205], [735, 1318], [690, 1436], [380, 1436], [380, 1262], [480, 1152], [600, 1006], [705, 910], [822, 810], [640, 816], [380, 802]] },
    // The same view for phones: one white tower, the interchange, the road leaving at the left edge.
    "story-road-small": { print: "var(--viaduct)", photo: 1920, box: [390, 500], k: 0.4, x: -236, y: -22, bleed: 2, flush: [0, 1, 14], cut: [[560, 0], [1600, 0], [1600, 884], [1352, 874], [1350, 800], [1200, 752], [1078, 700], [1044, 742], [985, 842], [908, 975], [856, 1095], [797, 1205], [742, 1292], [560, 1306], [560, 900]] },
    // Healthstack: the clock tower and the roofs around it.
    "clock-tower": { print: "var(--oldtown)", photo: 1920, box: [800, 560], k: 0.9, x: -576, y: -428, bleed: 3, flush: [21], cut: [[660, 770], [700, 752], [838, 750], [848, 704], [864, 748], [962, 744], [962, 592], [982, 560], [988, 522], [1034, 478], [1080, 522], [1086, 560], [1106, 592], [1108, 768], [1194, 772], [1206, 736], [1230, 690], [1262, 646], [1290, 656], [1332, 700], [1364, 630], [1580, 700], [1580, 1060], [1330, 1082], [1010, 1056], [652, 1078]] },
    // med-research-mcp: many tracks become one line.
    "depot-tracks": { print: "var(--depot)", photo: 980, box: [700, 566], k: 0.72, x: -1, y: -4.4, cut: [[24, 58], [312, 46], [404, 18], [416, 72], [366, 144], [402, 212], [596, 310], [706, 410], [824, 500], [904, 620], [954, 780], [608, 786], [614, 724], [598, 582], [548, 462], [458, 364], [372, 280], [308, 204], [176, 166], [22, 144]] },
    // The two products' marks, cut out of black paper. The mark itself is an image on top, in its own colours.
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

function rule(name, { print, photo, box: [width, height], k, x, y, cut, border = 1, flush = [], bleed = 0 }) {
    const sheet = cut.map(([px, py]) => [px * k + x, py * k + y]);
    const seed = name.charCodeAt(name.length - 1);
    const widths = sheet.map((_, i) => (flush.includes(i) ? -bleed : border * BORDERS[(i * 3 + seed) % BORDERS.length]));
    const polygon = (points) => points.map(([px, py]) => `${round((px / width) * 100)}% ${round((py / height) * 100)}%`).join(", ");
    const middle = (axis) => (Math.max(...sheet.map((p) => p[axis])) + Math.min(...sheet.map((p) => p[axis]))) / 2;
    return `.${name} {
    --print: ${print};
    --print-size: ${round((photo * k / width) * 100)}% auto;
    --print-at: ${round((x / width) * 100)}cqw ${round((y / width) * 100)}cqw;
    --sheet-cut: ${polygon(sheet)};
    --print-cut: ${polygon(inset(sheet, widths))};

    transform-origin: ${round((middle(0) / width) * 100)}% ${round((middle(1) / height) * 100)}%;
}
`;
}

const rules = Object.entries(PIECES).map(([name, piece]) => rule(name, piece));
await writeFile("src/app/city/cuts.css", `/* Written by art/cuts.mjs: change the corner points there, not here. */\n\n${rules.join("\n")}`);
console.log(`cuts.css: ${rules.length} pieces`);
