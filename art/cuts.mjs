#!/usr/bin/env node
/**
 * The scissors. Writes src/app/city/cuts.css: every piece of paper the
 * collage is laid from, as clip-path polygons.
 *
 * A piece is a photograph, its corners in that photograph's own units, and
 * where the photograph lies in the box all pieces of a picture share (scale k,
 * offset x y, in box units). Out come the white sheet (--sheet-cut), the print
 * on it (--print-cut, inset by an uneven few units so the border looks cut by
 * hand), the background placement and the piece's own centre.
 *
 * Run it from the repository root: node art/cuts.mjs
 */
import { writeFile } from "node:fs/promises";

// Every photograph has its own units: `photo` is the width of the printed crop in them, `from` the crop's corner.
// The files may be any size, placement is relative.
const CITY = { print: "var(--city-print)", photo: 990, from: [540, 800], box: [1440, 720] };
const TOWERS = { print: "var(--towers)", photo: 325, from: [255, 515], box: [1440, 720] };
const WALKWAY = { print: "var(--walkway)", photo: 1100, from: [130, 600], box: [1440, 720] };
const PIER = { print: "var(--pier)", photo: 840, from: [636, 255], box: [1400, 440], k: 5 / 3, x: -1060, y: -442 };
const MARK = { print: "none", photo: 500, box: [560, 540], k: 1, x: 30, y: 30 };

// `flush` lists the edges that leave the box and need no border. With `bleed` the print runs on past them,
// so no line of white paper shows where such an edge crosses the black page.
const PIECES = {
    // The city under the Laoshan mountains, cut along the dark ridge: the page is its sky.
    "city-back": { ...CITY, k: 1, x: -600, y: -805, bleed: 3, flush: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], cut: [[540, 1070], [700, 1040], [800, 1000], [900, 975], [1000, 925], [1060, 900], [1110, 888], [1160, 860], [1240, 818], [1310, 806], [1370, 826], [1410, 846], [1470, 910], [1530, 1010], [1530, 1560], [540, 1560]] },
    // The walkway on the shore, cut out along its white rail.
    "city-road": { ...WALKWAY, k: 0.56, x: 540, y: 110, cut: [[190, 650], [300, 624], [860, 620], [1205, 622], [1206, 668], [1190, 900], [1120, 1240], [930, 1240], [560, 1210], [360, 1010], [146, 760], [150, 690]] },
    // Three towers at dusk with the lights on, cut round their roofs, larger again.
    "city-towers": { ...TOWERS, k: 1.8, x: 440, y: -665, cut: [[272, 697], [296, 696], [310, 712], [310, 682], [350, 678], [352, 722], [376, 716], [398, 702], [397, 598], [428, 586], [434, 640], [460, 638], [460, 527], [510, 523], [515, 640], [523, 660], [524, 696], [568, 684], [570, 772], [272, 774]] },
    // The pier at night, one photograph in four, cut in the dark between the lamps so every reflection stays whole.
    "bay-1": { ...PIER, cut: [[638, 316], [668, 307], [722, 311], [778, 304], [823, 309], [824, 526], [639, 528]] },
    "bay-2": { ...PIER, cut: [[830, 303], [835, 292], [856, 291], [863, 299], [978, 298], [986, 309], [1008, 304], [1050, 309], [1049, 526], [832, 527]] },
    "bay-3": { ...PIER, cut: [[1057, 309], [1098, 305], [1124, 297], [1150, 306], [1204, 311], [1256, 305], [1257, 528], [1056, 526]] },
    "bay-4": { ...PIER, cut: [[1263, 307], [1312, 305], [1344, 299], [1366, 279], [1384, 268], [1404, 278], [1428, 292], [1474, 300], [1473, 528], [1265, 525]] },
    // The skyline from the water, cut tight along its roofs: it lies on white paper, so the page is its sky and it needs no border.
    "town": { print: "var(--skyline)", photo: 1920, from: [0, 30], box: [1920, 966], k: 1.05, x: 0, y: -42, border: 0, cut: [[0, 735], [60, 735], [112, 740], [126, 550], [165, 540], [180, 505], [210, 505], [225, 540], [252, 560], [246, 712], [290, 705], [324, 690], [364, 672], [380, 690], [450, 700], [462, 690], [490, 680], [492, 505], [570, 498], [574, 120], [584, 118], [582, 45], [764, 66], [764, 140], [770, 145], [768, 730], [818, 730], [818, 570], [832, 545], [838, 515], [870, 460], [882, 460], [912, 515], [918, 545], [932, 570], [932, 725], [975, 735], [980, 740], [990, 770], [1050, 775], [1048, 620], [1062, 565], [1076, 548], [1106, 548], [1124, 568], [1138, 620], [1140, 655], [1162, 650], [1190, 600], [1224, 582], [1228, 532], [1236, 532], [1240, 582], [1266, 600], [1282, 632], [1284, 738], [1300, 740], [1336, 760], [1328, 565], [1350, 540], [1382, 446], [1392, 446], [1428, 530], [1444, 560], [1458, 570], [1466, 770], [1540, 780], [1546, 755], [1554, 755], [1560, 775], [1650, 780], [1662, 760], [1700, 750], [1720, 745], [1745, 760], [1810, 748], [1900, 770], [1920, 780], [1920, 970], [0, 970]] },
    // The story's head: the shore, with the brick path hanging down the page to the paper the years are written on.
    "story-road": { print: "var(--shore)", photo: 1420, from: [0, 390], box: [1440, 1102], k: 1, x: -20, y: -330, bleed: 3, flush: [], cut: [[-10, 402], [74, 405], [84, 470], [92, 402], [214, 405], [222, 470], [246, 476], [250, 516], [276, 480], [342, 480], [344, 426], [466, 430], [470, 536], [560, 552], [700, 560], [860, 568], [1000, 568], [1130, 566], [1144, 528], [1182, 512], [1222, 528], [1238, 566], [1400, 574], [1412, 600], [1398, 950], [1050, 958], [700, 976], [480, 986], [404, 1050], [340, 1160], [300, 1280], [279, 1430], [-10, 1430]] },
    // The same view for phones: the towers and the curve of the rail, the path leaving at the left edge.
    "story-road-small": { print: "var(--shore)", photo: 1000, from: [0, 390], box: [390, 500], k: 0.45, x: 0, y: -100, bleed: 2, flush: [], cut: [[-10, 402], [74, 405], [84, 470], [92, 402], [214, 405], [222, 470], [246, 476], [250, 516], [276, 480], [342, 480], [344, 426], [466, 430], [470, 536], [560, 552], [700, 560], [880, 568], [880, 985], [640, 1016], [440, 1034], [362, 1060], [326, 1150], [300, 1230], [282, 1324], [-10, 1331]] },
    // Healthstack: the clock tower and the roofs around it.
    "clock-tower": { print: "var(--clock-tower)", photo: 580, from: [1030, 440], box: [800, 560], k: 1.5, x: -1580, y: -676, bleed: 3, flush: [], cut: [[1046, 625], [1062, 565], [1076, 549], [1106, 549], [1124, 568], [1138, 625], [1142, 655], [1162, 650], [1192, 600], [1222, 580], [1227, 532], [1237, 532], [1242, 580], [1268, 600], [1284, 632], [1288, 736], [1334, 752], [1326, 568], [1348, 540], [1380, 456], [1393, 456], [1430, 530], [1446, 560], [1460, 570], [1468, 760], [1530, 772], [1600, 770], [1600, 818], [1320, 824], [1044, 816]] },
    // med-research-mcp: many lines become one.
    "ceiling-lines": { print: "var(--ceiling)", photo: 1100, from: [0, 0], box: [700, 566], k: 0.6, x: 22, y: 30, cut: [[2, 6], [560, 0], [1092, 8], [930, 340], [752, 700], [660, 714], [560, 694], [300, 372]] },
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

function rule(name, { print, photo, from: [left, top] = [0, 0], box: [width, height], k, x, y, cut, border = 1, flush = [], bleed = 0 }) {
    const sheet = cut.map(([px, py]) => [px * k + x, py * k + y]);
    const seed = name.charCodeAt(name.length - 1);
    const widths = sheet.map((_, i) => (flush.includes(i) ? -bleed : border * BORDERS[(i * 3 + seed) % BORDERS.length]));
    const polygon = (points) => points.map(([px, py]) => `${round((px / width) * 100)}% ${round((py / height) * 100)}%`).join(", ");
    const middle = (axis) => (Math.max(...sheet.map((p) => p[axis])) + Math.min(...sheet.map((p) => p[axis]))) / 2;
    return `.${name} {
    --print: ${print};
    --print-size: ${round((photo * k / width) * 100)}% auto;
    --print-at: ${round(((x + left * k) / width) * 100)}cqw ${round(((y + top * k) / width) * 100)}cqw;
    --sheet-cut: ${polygon(sheet)};
    --print-cut: ${polygon(inset(sheet, widths))};

    transform-origin: ${round((middle(0) / width) * 100)}% ${round((middle(1) / height) * 100)}%;
}
`;
}

const rules = Object.entries(PIECES).map(([name, piece]) => rule(name, piece));
await writeFile("src/app/city/cuts.css", `/* Written by art/cuts.mjs: change the corner points there, not here. */\n\n${rules.join("\n")}`);
console.log(`cuts.css: ${rules.length} pieces`);
