/**
 * Kiel, the city of the English pages, where Emil lives. The photographs are
 * in art/source/kiel, their list in art/README.md.
 */
import { crop } from "../crop.mjs";

const TOWER_BLOCK = { photo: "university", ...crop(2, 0, 860, 2000, 2340), lo: 0.55, hi: 0.95, clahe: 5, grain: 4 };
const RAILING = { photo: "railing", lo: 0.16, hi: 0.56, clahe: 5, grain: 4 };
// The promenade, cropped so that its lines meet in the middle, printed light enough to keep the clouds.
const PROMENADE = { photo: "promenade", ...crop(1, 220, 480, 3000, 3540), lo: 0.11, hi: 0.36, clahe: 6, grain: 4 };

/** What collage.mjs prints into src/app/city/kiel. */
export const PRINTS = {
    "tower-block.avif": { ...TOWER_BLOCK, width: 1700 },
    "tower-block-small.avif": { ...TOWER_BLOCK, width: 1100 },
    "cobbles.avif": { photo: "railing", ...crop(2, 0, 1100, 2700, 2600), lo: 0.15, hi: 0.5, clahe: 5, grain: 4, width: 1350 },
    // A negative: the walls go dark and the windows light up.
    "campus.avif": { photo: "campus", negative: true, ...crop(2, 2180, 120, 4000, 1700), lo: 0.42, hi: 0.98, clahe: 5, grain: 4, width: 1400 },
    // The phone lifted the night: a darker print makes the water black again.
    "harbour.webp": { photo: "harbour", colour: true, ...crop(1, 700, 840, 6120, 2560), gain: 1.4, offset: -46, width: 1700 },
    "office.avif": { photo: "tower", ...crop(1, 600, 1540, 3524, 3020), lo: 0.16, hi: 0.56, clahe: 4, grain: 4, width: 2000 },
    "railing.avif": { ...RAILING, ...crop(2, 0, 980, 2400, 3000), width: 2000 },
    "railing-small.avif": { ...RAILING, ...crop(2, 0, 980, 1800, 3000), width: 1100 },
    "university.avif": { photo: "university", ...crop(2, 0, 840, 1720, 2300), lo: 0.3, hi: 0.8, clahe: 5, grain: 4, width: 1500 },
    "quay.avif": { photo: "quay", ...crop(2, 0, 2080, 2520, 4000), lo: 0.08, hi: 0.36, clahe: 5, grain: 4, width: 1200 },
    "promenade.avif": { ...PROMENADE, width: 1800 },
    "promenade-small.avif": { ...PROMENADE, width: 1000 },
};

/** The city's channel on the television, in colour: the harbour and the bridge, seen from the TypeFox office. */
export const CHANNEL = { photo: "wheel", ...crop(1, 0, 1330, 2020, 2910), width: 1170 };

/** The print the closing room is folded from: night on the ceiling, lamps and water on the walls, slabs on the floor. */
export const ROOM = { print: "promenade.avif", small: "promenade-small.avif" };

// Two of them have cuts the page's own layout counts on. story-road leaves its box at the foot, 18% in, where the
// strip takes over (story.css), and the four water pieces begin at 0, 23, 50 and 74.6%, over their words (landing.css).
export const BOXES = {
    "city": [1440, 720],
    "water": [1400, 440],
    "town": [1920, 949],
    "story": [1440, 1102],
    "story-small": [390, 500],
    "tower": [800, 560],
    "lines": [700, 566],
};

const WATERFRONT = { print: "harbour.webp", box: "water", k: 7 / 27, x: -185.5, y: -217.8 };

export const PIECES = {
    // The tower block of the university and the brick house in front of it, cut along the roofs: the page is their sky.
    "city-back": { print: "tower-block.avif", small: "tower-block-small.avif", box: "city", k: 0.85, x: -100, y: -181, bleed: 3, cut: [[-10, 690], [44, 688], [184, 750], [186, 556], [262, 540], [254, 522], [672, 438], [684, 456], [700, 458], [784, 575], [792, 880], [880, 1010], [1000, 1002], [1000, 1170], [-10, 1170]] },
    // The railing on the quay, running away over the cobbles to the lights across the water.
    "city-road": { print: "cobbles.avif", box: "city", k: 0.62, x: 578, y: -50, cut: [[-5, 838], [80, 828], [112, 792], [246, 790], [250, 724], [656, 722], [840, 742], [1010, 700], [1120, 706], [1250, 720], [1250, 1290], [-5, 1290]] },
    // The brick grid of the science park with every light on, cut along the roof and the railing on it.
    "city-towers": { print: "campus.avif", box: "city", k: 0.6, x: 281, y: 267, cut: [[1108, 830], [1110, 640], [1118, 202], [1378, 192], [1420, 92], [1630, 86], [1766, 83], [1862, 80], [1952, 79], [1960, 184], [2010, 182], [2010, 830]] },
    // The harbour at night, one photograph in four, cut between the lights and round the roofs: the ferry, the tower on the water, the houses, the offices.
    "water-1": { ...WATERFRONT, cut: [[728, 1316], [786, 1300], [800, 1252], [856, 1250], [884, 1308], [976, 1318], [990, 1424], [1250, 1408], [1296, 1326], [1336, 1332], [1384, 1388], [1550, 1424], [1640, 1390], [1830, 1408], [1858, 1540], [1922, 1532], [1926, 2530], [734, 2536]] },
    "water-2": { ...WATERFRONT, cut: [[1963, 1548], [1996, 1508], [2050, 1522], [2086, 1586], [2286, 1572], [2322, 1530], [2382, 1574], [2636, 1580], [2720, 1520], [2878, 1540], [2880, 1262], [2974, 1186], [2986, 1130], [3070, 1112], [3200, 1112], [3294, 1152], [3330, 1246], [3334, 1384], [3372, 1386], [3366, 2534], [1972, 2528]] },
    "water-3": { ...WATERFRONT, cut: [[3422, 1380], [3546, 1384], [3636, 1400], [3642, 1326], [3738, 1312], [3748, 1264], [3924, 1262], [3958, 1202], [4040, 1200], [4078, 1240], [4222, 1244], [4236, 1214], [4504, 1220], [4520, 1184], [4704, 1172], [4710, 2526], [3418, 2536]] },
    "water-4": { ...WATERFRONT, cut: [[4746, 1176], [5064, 1158], [5078, 1124], [5214, 1120], [5222, 912], [5330, 892], [5464, 862], [5650, 858], [5802, 878], [5816, 1064], [6098, 1078], [6102, 2532], [4752, 2524]] },
    // The house on the harbour where TypeFox has its office, cut tight along the roofs: it lies on white paper, so the page is its sky and it needs no border.
    // The ferry terminal left of it ends at the lamp mast, so its lettering stays out.
    // The Chinese page shows it too: it is where TypeFox is, not just a picture of the city.
    "town": { print: "office.avif", box: "town", k: 0.6657, x: -426, y: -1048, border: 0, cut: [[600, 2528], [746, 2522], [850, 2520], [1142, 2506], [1146, 2376], [1112, 2370], [1112, 2306], [1100, 2290], [1100, 2266], [1160, 2262], [1162, 2158], [1112, 2154], [1108, 2118], [1132, 2108], [1206, 2124], [1206, 2160], [1184, 2164], [1184, 2262], [1206, 2264], [1192, 2312], [1312, 2342], [1314, 2366], [1380, 2386], [1374, 1980], [1377, 1864], [1398, 1802], [1434, 1790], [1432, 1754], [1442, 1728], [1537, 1713], [1539, 1684], [1633, 1661], [1635, 1629], [1674, 1615], [1682, 1589], [1800, 1581], [1918, 1599], [1924, 1615], [1961, 1625], [1963, 1657], [2055, 1673], [2059, 1713], [2180, 1740], [2206, 1786], [2226, 1808], [2226, 2110], [2256, 2136], [2262, 2168], [2310, 2162], [2556, 2178], [2564, 2154], [2622, 2160], [2624, 2184], [2700, 2190], [2704, 2162], [2756, 2172], [2760, 2196], [2868, 2205], [2880, 2184], [2940, 2183], [2944, 2211], [3158, 2223], [3165, 2253], [3200, 2255], [3206, 2358], [3290, 2349], [3478, 2361], [3482, 2412], [3524, 2404], [3524, 3020], [600, 3020]] },
    // The story's head: the harbour by night, with the cobbles beside the railing hanging down the page to the paper the years are written on.
    "story-road": { print: "railing.avif", box: "story", k: 1.1, x: -10, y: -552, cut: [[-10, 780], [90, 778], [100, 762], [150, 758], [188, 700], [212, 700], [226, 756], [366, 754], [368, 540], [392, 504], [420, 506], [424, 722], [594, 722], [598, 704], [636, 704], [640, 722], [664, 726], [672, 768], [800, 768], [850, 740], [930, 736], [1010, 718], [1100, 724], [1180, 716], [1184, 900], [1176, 1064], [1000, 1074], [700, 1084], [500, 1088], [432, 1102], [376, 1152], [326, 1226], [284, 1318], [258, 1410], [245, 1502], [-10, 1502]] },
    // The same view for phones: the flagpoles and the lights behind them, the cobbles leaving at the left edge.
    "story-road-small": { print: "railing-small.avif", box: "story-small", k: 0.449, x: 0, y: -177, cut: [[-10, 780], [90, 778], [100, 762], [150, 758], [188, 700], [212, 700], [226, 756], [362, 754], [366, 592], [424, 584], [430, 722], [594, 722], [598, 704], [636, 704], [640, 722], [664, 726], [672, 768], [800, 768], [880, 734], [880, 1140], [640, 1150], [480, 1160], [394, 1196], [338, 1290], [300, 1400], [283, 1498], [-10, 1502]] },
    // Healthstack: the tower block of the university, and the brick house in front of it.
    "tower": { print: "university.avif", box: "tower", k: 0.75, x: 184, y: -311, cut: [[4, 716], [90, 697], [178, 742], [178, 556], [250, 552], [248, 516], [684, 424], [700, 440], [794, 570], [798, 880], [838, 930], [852, 1010], [856, 1140], [500, 1144], [300, 1136], [4, 1140]] },
    // med-research-mcp: many lines become one.
    "lines": { print: "quay.avif", box: "lines", k: 0.55, x: 6, y: -566, cut: [[2, 1436], [518, 1266], [740, 1192], [980, 1122], [1180, 1062], [1234, 1052], [1242, 1080], [1200, 1170], [1090, 1350], [900, 1620], [640, 1990], [320, 1996], [2, 1990]] },
};
