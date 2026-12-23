/**
 * Qingdao, the city of the Chinese pages. The photographs are in
 * art/source/qingdao, their list in art/README.md.
 */
import { crop } from "../crop.mjs";

// A bright day prints as it is: white buildings, black shade.
const CITY = { photo: "city", ...crop(2, 1080, 1600, 3060, 3120), lo: 0.42, hi: 0.85, clahe: 4, grain: 6 };
const SHORE = { photo: "shore", lo: 0.3, hi: 0.8, grain: 6 };
const METRO = { photo: "metro", lo: 0.2, hi: 0.75, clahe: 5, grain: 6 };
// The metro stairs, cropped so that the lines meet in the middle.
const STAIRS = { ...METRO, ...crop(1, 604, 534, 2554, 2996) };
const SKYLINE = { photo: "skyline", lo: 0.25, hi: 0.72, clahe: 5, grain: 4 };

/** What collage.mjs prints into src/app/city/qingdao. */
export const PRINTS = {
    "city.avif": { ...CITY, width: 1700 },
    "city-small.avif": { ...CITY, width: 1100 },
    "towers.avif": { photo: "towers", ...crop(3, 765, 1545, 1740, 2370), lo: 0.3, hi: 0.52, clahe: 4, grain: 4, width: 975 },
    "walkway.avif": { ...SHORE, ...crop(2, 260, 1200, 2460, 2500), width: 1100 },
    "shore.avif": { ...SHORE, ...crop(2, 0, 780, 2840, 3000), width: 2000 },
    "shore-small.avif": { ...SHORE, ...crop(2, 0, 780, 2000, 3000), width: 1100 },
    "skyline.avif": { ...SKYLINE, ...crop(4.25, 0, 128, 8160, 4123), width: 2000 },
    "clock-tower.avif": { ...SKYLINE, ...crop(4.25, 4378, 1870, 6843, 3528), width: 1500 },
    "metro.avif": { ...STAIRS, width: 1800 },
    "metro-small.avif": { ...STAIRS, width: 1000 },
    "ceiling.avif": { ...METRO, ...crop(2554 / 1100, 0, 0, 2554, 1720), width: 1200 },
    "pier.webp": { photo: "pier", colour: true, ...crop(8 / 3, 1696, 680, 3936, 1432), width: 1600 },
};

/** The city's channel on the television, in colour: the towers at dusk. */
export const CHANNEL = { photo: "towers", ...crop(1, 690, 1500, 1860, 2415), width: 1170 };

export const BOXES = {
    "city": [1440, 720],
    "water": [1400, 440],
    "town": [1920, 966],
    "story": [1440, 1102],
    "story-small": [390, 500],
    "tower": [800, 560],
    "lines": [700, 566],
};

const PIER = { print: "pier.webp", box: "water", k: 5 / 3, x: -1060, y: -442 };

export const PIECES = {
    // The city under the Laoshan mountains, cut along the dark ridge: the page is its sky.
    "city-back": { print: "city.avif", small: "city-small.avif", box: "city", k: 1, x: -600, y: -805, bleed: 3, cut: [[540, 1070], [700, 1040], [800, 1000], [900, 975], [1000, 925], [1060, 900], [1110, 888], [1160, 860], [1240, 818], [1310, 806], [1370, 826], [1410, 846], [1470, 910], [1530, 1010], [1530, 1560], [540, 1560]] },
    // The walkway on the shore, cut out along its white rail.
    "city-road": { print: "walkway.avif", box: "city", k: 0.56, x: 540, y: 110, cut: [[190, 650], [300, 624], [860, 620], [1205, 622], [1206, 668], [1190, 900], [1120, 1240], [930, 1240], [560, 1210], [360, 1010], [146, 760], [150, 690]] },
    // Three towers at dusk with the lights on, cut round their roofs, larger again.
    "city-towers": { print: "towers.avif", box: "city", k: 1.8, x: 440, y: -665, cut: [[272, 697], [296, 696], [310, 712], [310, 682], [350, 678], [352, 722], [376, 716], [398, 702], [397, 598], [428, 586], [434, 640], [460, 638], [460, 527], [510, 523], [515, 640], [523, 660], [524, 696], [568, 684], [570, 772], [272, 774]] },
    // The pier at night, one photograph in four, cut in the dark between the lamps so every reflection stays whole.
    "water-1": { ...PIER, cut: [[638, 316], [668, 307], [722, 311], [778, 304], [823, 309], [824, 526], [639, 528]] },
    "water-2": { ...PIER, cut: [[830, 303], [835, 292], [856, 291], [863, 299], [978, 298], [986, 309], [1008, 304], [1050, 309], [1049, 526], [832, 527]] },
    "water-3": { ...PIER, cut: [[1057, 309], [1098, 305], [1124, 297], [1150, 306], [1204, 311], [1256, 305], [1257, 528], [1056, 526]] },
    "water-4": { ...PIER, cut: [[1263, 307], [1312, 305], [1344, 299], [1366, 279], [1384, 268], [1404, 278], [1428, 292], [1474, 300], [1473, 528], [1265, 525]] },
    // The skyline from the water, cut tight along its roofs: it lies on white paper, so the page is its sky and it needs no border.
    "town": { print: "skyline.avif", box: "town", k: 1.05, x: 0, y: -42, border: 0, cut: [[0, 735], [60, 735], [112, 740], [126, 550], [165, 540], [180, 505], [210, 505], [225, 540], [252, 560], [246, 712], [290, 705], [324, 690], [364, 672], [380, 690], [450, 700], [462, 690], [490, 680], [492, 505], [570, 498], [574, 120], [584, 118], [582, 45], [764, 66], [764, 140], [770, 145], [768, 730], [818, 730], [818, 570], [832, 545], [838, 515], [870, 460], [882, 460], [912, 515], [918, 545], [932, 570], [932, 725], [975, 735], [980, 740], [990, 770], [1050, 775], [1048, 620], [1062, 565], [1076, 548], [1106, 548], [1124, 568], [1138, 620], [1140, 655], [1162, 650], [1190, 600], [1224, 582], [1228, 532], [1236, 532], [1240, 582], [1266, 600], [1282, 632], [1284, 738], [1300, 740], [1336, 760], [1328, 565], [1350, 540], [1382, 446], [1392, 446], [1428, 530], [1444, 560], [1458, 570], [1466, 770], [1540, 780], [1546, 755], [1554, 755], [1560, 775], [1650, 780], [1662, 760], [1700, 750], [1720, 745], [1745, 760], [1810, 748], [1900, 770], [1920, 780], [1920, 970], [0, 970]] },
    // The story's head: the shore, with the brick path hanging down the page to the paper the years are written on.
    "story-road": { print: "shore.avif", box: "story", k: 1, x: -20, y: -330, cut: [[-10, 402], [74, 405], [84, 470], [92, 402], [214, 405], [222, 470], [246, 476], [250, 516], [276, 480], [342, 480], [344, 426], [466, 430], [470, 536], [560, 552], [700, 560], [860, 568], [1000, 568], [1130, 566], [1144, 528], [1182, 512], [1222, 528], [1238, 566], [1400, 574], [1412, 600], [1398, 950], [1050, 958], [700, 976], [480, 986], [404, 1050], [340, 1160], [300, 1280], [279, 1430], [-10, 1430]] },
    // The same view for phones: the towers and the curve of the rail, the path leaving at the left edge.
    "story-road-small": { print: "shore-small.avif", box: "story-small", k: 0.45, x: 0, y: -100, cut: [[-10, 402], [74, 405], [84, 470], [92, 402], [214, 405], [222, 470], [246, 476], [250, 516], [276, 480], [342, 480], [344, 426], [466, 430], [470, 536], [560, 552], [700, 560], [880, 568], [880, 985], [640, 1016], [440, 1034], [362, 1060], [326, 1150], [300, 1230], [282, 1324], [-10, 1331]] },
    // Healthstack: the clock tower and the roofs around it.
    "tower": { print: "clock-tower.avif", box: "tower", k: 1.5, x: -1580, y: -676, cut: [[1046, 625], [1062, 565], [1076, 549], [1106, 549], [1124, 568], [1138, 625], [1142, 655], [1162, 650], [1192, 600], [1222, 580], [1227, 532], [1237, 532], [1242, 580], [1268, 600], [1284, 632], [1288, 736], [1334, 752], [1326, 568], [1348, 540], [1380, 456], [1393, 456], [1430, 530], [1446, 560], [1460, 570], [1468, 760], [1530, 772], [1600, 770], [1600, 818], [1320, 824], [1044, 816]] },
    // med-research-mcp: many lines become one.
    "lines": { print: "ceiling.avif", box: "lines", k: 0.6, x: 22, y: 30, cut: [[2, 6], [560, 0], [1092, 8], [930, 340], [752, 700], [660, 714], [560, 694], [300, 372]] },
};
