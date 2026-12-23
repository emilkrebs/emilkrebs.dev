#!/usr/bin/env node
/**
 * Cuts the site's icons: the poster face's capital E as one piece of white
 * paper, trimmed with straight scissor cuts and creased once, so the foot turns
 * up in the site's signal red. Writes public/favicon.svg,
 * public/apple-touch-icon.png and src/app/favicon.ico.
 * Run it from the repository root: node art/favicon.mjs
 *
 * Four units are one pixel of a 16px tab icon. The stem, the inside of the arms
 * and the crease's inner corner sit on that grid and stay sharp; only the
 * outer cuts run off it.
 */
import { writeFile } from "node:fs/promises";
import sharp from "sharp";

const SIZE = 64;
const GROUND = "#000";
const PAPER = "#f1f1ee";
const SIGNAL = "#ff4530";

const SHEET = [[4, 5], [60, 4], [57, 16], [24, 16], [24, 24], [53, 23.5], [56, 36], [24, 36], [24, 48], [4, 60]];
// Runs on under the sheet, so no ground shows through the crease.
const FOOT = [[4, 60], [14, 48.2], [60, 47.3], [58, 60]];

const polygon = (points, fill) => `<path fill="${fill}" d="M${points.map((point) => point.join(" ")).join("L")}z"/>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}">
  <path fill="${GROUND}" d="M0 0h${SIZE}v${SIZE}H0z"/>
  ${polygon(FOOT, SIGNAL)}
  ${polygon(SHEET, PAPER)}
</svg>
`;
await writeFile("public/favicon.svg", svg);

/** The icon as a PNG of the given width, drawn at that size rather than scaled to it. */
const png = (width) => sharp(Buffer.from(svg), { density: (72 * width) / SIZE }).resize(width, width).png().toBuffer();

// Home screens round the corners off: 18px of ground on every side keeps the cuts clear of them.
await sharp(await png(144)).extend({ top: 18, bottom: 18, left: 18, right: 18, background: GROUND }).png().toFile("public/apple-touch-icon.png");

// An .ico may simply wrap PNGs: a 6-byte header, one 16-byte entry per size, the files.
const sizes = [32, 16];
const files = await Promise.all(sizes.map(png));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
for (const [i, file] of files.entries()) {
    const entry = 6 + 16 * i;
    header.writeUInt8(sizes[i], entry);
    header.writeUInt8(sizes[i], entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(file.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += file.length;
}
await writeFile("src/app/favicon.ico", Buffer.concat([header, ...files]));
console.log(`favicon.svg ${svg.length} bytes, favicon.ico ${offset} bytes`);
