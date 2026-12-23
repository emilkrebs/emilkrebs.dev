#!/usr/bin/env node
/**
 * Cuts the site's icons out of the crab sprite (Krebs is German for crab):
 * its first frame, centred on a 32x32 square of night water. Writes
 * public/favicon.svg, public/apple-touch-icon.png and src/app/favicon.ico.
 * Run it from the repository root: node art/favicon.mjs
 */
import { writeFile } from "node:fs/promises";
import sharp from "sharp";

const SPRITE = "public/pictures/easter-egg/crab-sprite.png";
const WATER = "#0a2a31";
const SIZE = 32;

const { data } = await sharp(SPRITE)
    .extract({ left: 0, top: 0, width: SIZE, height: 40 })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

const cells = [];
for (let y = 0; y < 40; y++) {
    for (let x = 0; x < SIZE; x++) {
        const i = (y * SIZE + x) * 4;
        if (data[i + 3] > 127) cells.push({ x, y, fill: `#${data.subarray(i, i + 3).toString("hex")}` });
    }
}
const rows = cells.map((cell) => cell.y);
const lift = Math.round((SIZE - (Math.max(...rows) - Math.min(...rows) + 1)) / 2) - Math.min(...rows);

// One path per colour, one run per row.
const paths = new Map();
for (const { x, y, fill } of cells) {
    const runs = paths.get(fill) ?? [];
    const last = runs.at(-1);
    if (last && last.y === y && last.x + last.w === x) last.w++;
    else runs.push({ x, y, w: 1 });
    paths.set(fill, runs);
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" shape-rendering="crispEdges">
  <rect width="${SIZE}" height="${SIZE}" fill="${WATER}"/>
${[...paths].map(([fill, runs]) => `  <path fill="${fill}" d="${runs.map((r) => `M${r.x} ${r.y + lift}h${r.w}v1h-${r.w}z`).join("")}"/>`).join("\n")}
</svg>
`;
await writeFile("public/favicon.svg", svg);

const small = await sharp(Buffer.from(svg)).resize(SIZE, SIZE, { kernel: "nearest" }).png().toBuffer();
await sharp(small).resize(160, 160, { kernel: "nearest" }).extend({ top: 10, bottom: 10, left: 10, right: 10, background: WATER }).png().toFile("public/apple-touch-icon.png");

// An .ico may simply wrap a PNG: a 6-byte header, one 16-byte entry, the file.
const header = Buffer.alloc(22);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
header.writeUInt8(SIZE, 6);
header.writeUInt8(SIZE, 7);
header.writeUInt16LE(1, 10);
header.writeUInt16LE(32, 12);
header.writeUInt32LE(small.length, 14);
header.writeUInt32LE(header.length, 18);
await writeFile("src/app/favicon.ico", Buffer.concat([header, small]));
console.log(`favicon.svg ${svg.length} bytes, favicon.ico ${header.length + small.length} bytes`);
