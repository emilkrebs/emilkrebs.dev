/**
 * The eyes that lie on VailNote's plate, on the English landing page only
 * (src/app/components/watched.tsx). All of them are the same one, looking
 * through a picture frame in a photograph from the 1860s. The photograph is in
 * art/source/eyes, its rights in art/README.md.
 */
import { crop } from "./crop.mjs";

/** What collage.mjs prints into src/app/city/eyes. */
export const PRINTS = {
    "pierson.avif": { photo: "pierson", ...crop(1, 1330, 1500, 2470, 2310), lo: 0.13, hi: 0.63, clahe: 4, grain: 4, width: 1100 },
};

/** The plate they lie on, in the screenshot's own pixels. */
export const BOX = [1600, 1000];

const EYE = { print: "pierson.avif", border: 2.2 };

/** Every eye looks to the left of the photograph. watched.css mirrors the ones on the left, so all of them look at the note. */
export const PIECES = {
    // The whole frame, cut around its rim.
    "eye-1": { ...EYE, k: 0.42, x: -538, y: -591, cut: [[1366, 1930], [1384, 1790], [1470, 1668], [1610, 1580], [1790, 1532], [1972, 1526], [2150, 1556], [2310, 1636], [2412, 1752], [2446, 1890], [2424, 2030], [2330, 2150], [2190, 2236], [2020, 2282], [1836, 2288], [1660, 2250], [1510, 2172], [1410, 2062]] },
    // The eye and its brow.
    "eye-2": { ...EYE, k: 0.86, x: -1370, y: -820, cut: [[1786, 1706], [2184, 1668], [2272, 1752], [2292, 2036], [1994, 2084], [1802, 2048]] },
    // The eye alone.
    "eye-3": { ...EYE, k: 0.8, x: -290, y: -880, cut: [[1872, 1906], [1936, 1822], [2052, 1772], [2176, 1788], [2266, 1874], [2292, 1948], [2184, 2044], [2058, 2060], [1944, 2012]] },
    // Two slips.
    "eye-4": { ...EYE, k: 0.48, x: 468, y: -722, cut: [[1858, 1800], [2288, 1774], [2302, 2022], [1870, 2048]] },
    "eye-5": { ...EYE, k: 0.44, x: -104, y: 72, cut: [[1890, 1782], [2246, 1764], [2274, 2052], [1912, 2074]] },
};
