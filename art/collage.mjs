#!/usr/bin/env node
/**
 * The photocopier. Turns the photographs in art/source into the site's
 * collage: the city plates (src/app/city, CSS backgrounds) and the scissored
 * cut-outs (public/pictures/collage). Where every photograph comes from, and
 * under which licence, is in art/README.md.
 *
 * Run it from the repository root: node art/collage.mjs [name...]
 */
import { stat } from "node:fs/promises";
import sharp from "sharp";
import { CROPS } from "./photographs.mjs";

const SOURCE = "art/source";
const PAPER = "#f1f1ee";

/**
 * Toner on paper: greyscale, optionally as a negative, local contrast pulled
 * up, then a hard curve between `lo` and `hi` and a little grain. A daylight
 * photograph printed as a negative turns into a night: the sky goes black,
 * trees and streets light up.
 */
async function photocopy(file, { negative = false, width, area, lo, hi, clahe = 6, grain = 10 }) {
    let image = sharp(file).autoOrient(); // phone photographs lie on their side
    const { hasAlpha } = await image.metadata();
    if (area) image = image.extract(area);
    image = image.resize({ width });
    const alpha = hasAlpha ? await image.clone().extractChannel(3).raw().toBuffer() : null;
    if (hasAlpha) image = image.flatten({ background: "#777" });
    image = image.greyscale();
    if (negative) image = image.negate();
    const flat = await image.toBuffer({ resolveWithObject: true });
    const { width: w, height: h } = flat.info;
    const data = await sharp(flat.data)
        .clahe({ width: w >> 3, height: h >> 3, maxSlope: clahe })
        .sharpen({ sigma: 1.2 })
        .greyscale()
        .raw()
        .toBuffer();
    // A fixed seed: the same photograph always prints the same sheet.
    let seed = 9301;
    const random = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    for (let i = 0; i < data.length; i++) {
        const v = Math.min(1, Math.max(0, (data[i] / 255 - lo) / (hi - lo)));
        const ink = v * v * (3 - 2 * v) * 255 + (random() + random() - 1) * grain;
        data[i] = Math.min(255, Math.max(0, ink));
    }
    return { data, alpha, w, h };
}

/** The outline of a mask, clockwise, pixel by pixel. */
function outline(mask, w, h) {
    const steps = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
    const inside = (x, y) => x >= 0 && y >= 0 && x < w && y < h && mask[y * w + x];
    const start = mask.indexOf(1);
    let x = start % w;
    let y = Math.floor(start / w);
    const [startX, startY] = [x, y];
    let heading = 0;
    const points = [];
    do {
        points.push([x, y]);
        const turn = steps.findIndex((_, k) => {
            const [dx, dy] = steps[(heading + 6 + k) % 8];
            return inside(x + dx, y + dy);
        });
        if (turn < 0) break;
        heading = (heading + 6 + turn) % 8;
        x += steps[heading][0];
        y += steps[heading][1];
    } while ((x !== startX || y !== startY) && points.length < w * h);
    return points;
}

/** Douglas-Peucker: an outline reduced to the straight cuts scissors make. */
function facets(points, tolerance) {
    if (points.length < 3) return points;
    const [ax, ay] = points[0];
    const [bx, by] = points.at(-1);
    const length = Math.hypot(bx - ax, by - ay) || 1;
    let far = 0;
    let index = 0;
    for (let i = 1; i < points.length - 1; i++) {
        const [px, py] = points[i];
        const distance = Math.abs((by - ay) * px - (bx - ax) * py + bx * ay - by * ax) / length;
        if (distance > far) [far, index] = [distance, i];
    }
    if (far <= tolerance) return [points[0], points.at(-1)];
    return [...facets(points.slice(0, index + 1), tolerance).slice(0, -1), ...facets(points.slice(index), tolerance)];
}

/** A photograph as it is, for the one cut-out that keeps its colours. */
async function original(file, { width }) {
    const image = sharp(file).autoOrient().resize({ width });
    const { data, info } = await image.clone().removeAlpha().raw().toBuffer({ resolveWithObject: true });
    return { data, alpha: await image.extractChannel(3).raw().toBuffer(), w: info.width, h: info.height };
}

/** A subject lifted off its background (art/cutout.swift), photocopied, then cut out of white paper. */
async function scissor(file, { edge = 10, tolerance = 5, hole, print: develop = photocopy, ...toner }) {
    const pad = edge * 3;
    const copy = await develop(file, toner);
    const w = copy.w + pad * 2;
    const h = copy.h + pad * 2;
    const grown = await sharp(copy.alpha, { raw: { width: copy.w, height: copy.h, channels: 1 } })
        .extend({ top: pad, bottom: pad, left: pad, right: pad, background: "#000" })
        .blur(edge)
        .greyscale()
        .raw()
        .toBuffer();
    const points = outline(Uint8Array.from(grown, (value) => (value > 22 ? 1 : 0)), w, h);
    const half = points.length >> 1;
    const cuts = [...facets(points.slice(0, half), tolerance), ...facets(points.slice(half), tolerance)];
    const svg = (body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`);
    const print = Buffer.alloc(copy.w * copy.h * 4);
    const inks = copy.data.length / copy.alpha.length; // one, or three in colour
    for (let i = 0; i < copy.alpha.length; i++) {
        for (let c = 0; c < 3; c++) print[i * 4 + c] = copy.data[i * inks + (c % inks)];
        print[i * 4 + 3] = copy.alpha[i];
    }
    const layers = [{ input: print, raw: { width: copy.w, height: copy.h, channels: 4 }, left: pad, top: pad }];
    if (hole) layers.push({ input: svg(`<path d="${hole(copy.w, copy.h, pad)}"/>`), blend: "dest-out" });
    return sharp(await sharp(svg(`<polygon points="${cuts.join(" ")}" fill="${PAPER}"/>`)).composite(layers).png().toBuffer());
}

/** The television's screen, cut away so the page can show something in it. */
function screen(w, h, pad) {
    const [x, y, sw, sh, r] = [pad + w * 0.085, pad + h * 0.115, w * 0.62, h * 0.7, w * 0.045];
    const [right, bottom] = [x + sw, y + sh];
    return `M${x + r} ${y}Q${x + sw / 2} ${y - 8} ${right - r} ${y}Q${right} ${y} ${right} ${y + r}`
        + `Q${right + 8} ${y + sh / 2} ${right} ${bottom - r}Q${right} ${bottom} ${right - r} ${bottom}`
        + `Q${x + sw / 2} ${bottom + 8} ${x + r} ${bottom}Q${x} ${bottom} ${x} ${bottom - r}`
        + `Q${x - 8} ${y + sh / 2} ${x} ${y + r}Q${x} ${y} ${x + r} ${y}Z`;
}

/** AVIF: half the weight of WebP on this much hard detail. */
const plate = (options, quality = 40) => async (name, out) => {
    const { data, w, h } = await photocopy(`${SOURCE}/${name}.jpg`, options);
    return sharp(data, { raw: { width: w, height: h, channels: 1 } }).avif({ quality, effort: 6, chromaSubsampling: "4:2:0" }).toFile(out);
};
const cut = (options) => async (name, out) =>
    (await scissor(`${SOURCE}/${name}.png`, options)).webp({ quality: 76, alphaQuality: 90 }).toFile(out);

/** A photograph that keeps its colours. sharp drops the camera's data, so no place or phone is published. */
const photo = (area, width) => async (name, out) =>
    sharp(`${SOURCE}/${name}.jpg`).autoOrient().extract(area).resize({ width }).linear(1.2).webp({ quality: 76 }).toFile(out);

// The metro stairs, cropped so that the lines meet in the middle, and the dusk on the television: neither is cut by art/cuts.mjs.
const STAIRS = { left: 604, top: 534, width: 1950, height: 2462 };
const DUSK = { left: 690, top: 1500, width: 1170, height: 915 };

// A bright day prints as it is: white buildings, black shade.
const CITY = { ...CROPS.city, lo: 0.42, hi: 0.85, clahe: 4, grain: 6 };
const SHORE = { lo: 0.3, hi: 0.8, grain: 6 };
const METRO = { lo: 0.2, hi: 0.75, clahe: 5, grain: 6 };
const SKYLINE = { lo: 0.25, hi: 0.72, clahe: 5, grain: 4 };
const JOBS = [
    ["city", "src/app/city/city.avif", plate({ ...CITY, width: 1700 })],
    ["city", "src/app/city/city-small.avif", plate({ ...CITY, width: 1100 })],
    ["towers", "src/app/city/towers.avif", plate({ ...CROPS.towers, lo: 0.3, hi: 0.52, clahe: 4, grain: 4, width: 975 })],
    ["shore", "src/app/city/walkway.avif", plate({ ...SHORE, ...CROPS.walkway, width: 1100 })],
    ["shore", "src/app/city/shore.avif", plate({ ...SHORE, ...CROPS.shore, width: 2000 })],
    ["shore", "src/app/city/shore-small.avif", plate({ ...SHORE, ...CROPS.shoreSmall, width: 1100 })],
    ["skyline", "src/app/city/skyline.avif", plate({ ...SKYLINE, ...CROPS.skyline, width: 2000 })],
    ["skyline", "src/app/city/clock-tower.avif", plate({ ...SKYLINE, ...CROPS.clockTower, width: 1500 })],
    ["metro", "src/app/city/metro.avif", plate({ ...METRO, area: STAIRS, width: 1800 })],
    ["metro", "src/app/city/metro-small.avif", plate({ ...METRO, area: STAIRS, width: 1000 })],
    ["metro", "src/app/city/ceiling.avif", plate({ ...METRO, ...CROPS.ceiling, width: 1200 })],
    ["pier", "src/app/city/pier.webp", photo(CROPS.pier.area, 1600)],
    ["towers", "public/pictures/collage/qingdao-dusk.webp", photo(DUSK, 1170)],
    ["portrait", "public/pictures/portrait.webp", cut({ print: original, width: 1000, edge: 13, tolerance: 4 })],
    ["hand", "public/pictures/collage/hand.webp", cut({ width: 1300, lo: 0.2, hi: 0.78, clahe: 4, grain: 30 })],
    ["tv", "public/pictures/collage/television.webp", cut({ width: 1200, tolerance: 4, lo: 0.1, hi: 0.8, clahe: 4, grain: 26, hole: screen })],
];

const only = process.argv.slice(2);
const unknown = only.filter((name) => !JOBS.some(([job]) => job === name));
if (unknown.length) throw new Error(`No photograph called ${unknown.join(", ")}: see JOBS`);
await Promise.all(JOBS.filter(([name]) => !only.length || only.includes(name)).map(async ([name, out, make]) => {
    const { width, height } = await make(name, out);
    console.log(`${out} ${width}x${height} ${Math.round((await stat(out)).size / 1024)} KB`);
}));
