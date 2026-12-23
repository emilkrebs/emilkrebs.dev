#!/usr/bin/env node
/**
 * Cuts the site's icons: the television from the first screen as one piece of
 * white paper, with the poster face's capital E on its screen and the dial in
 * the site's signal red. Writes public/favicon.svg, public/apple-touch-icon.png
 * and src/app/favicon.ico.
 * Run it from the repository root: node art/favicon.mjs
 *
 * Four units are one pixel of a 16px tab icon. The screen, the letter and the
 * slots sit on that grid and stay sharp; only the scissored outline and the
 * corners run off it.
 */
import { writeFile } from "node:fs/promises";
import sharp from "sharp";

const SIZE = 64;
const GROUND = "#000";
const PAPER = "#f1f1ee";
const SIGNAL = "#ff4530";

// The set, cut out by hand: no edge is quite straight, and it stands on its plinth.
const SET = [[2, 5], [31, 4], [62, 5], [61, 30], [62, 53], [54, 53.5], [52, 60], [12, 59.5], [10, 54], [2, 53]];
const SCREEN = [[11, 8], [45, 8], [48, 11], [48, 45], [45, 48], [11, 48], [8, 45], [8, 11]];
// Type is never crooked on this site, so the letter is exact.
const LETTER = [[16, 12], [40, 12], [40, 20], [24, 20], [24, 24], [36, 24], [36, 32], [24, 32], [24, 36], [40, 36], [40, 44], [16, 44]];
const DIAL = [[54, 11.5], [58, 11.5], [60.5, 14], [60.5, 18], [58, 20.5], [54, 20.5], [51.5, 18], [51.5, 14]];
const SLOTS = [28, 36, 44].map((y) => [[52, y], [60, y], [60, y + 4], [52, y + 4]]);

const polygon = (points, fill) => `<path fill="${fill}" d="M${points.map((point) => point.join(" ")).join("L")}z"/>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}">
  <path fill="${GROUND}" d="M0 0h${SIZE}v${SIZE}H0z"/>
  ${polygon(SET, PAPER)}
  ${[SCREEN, ...SLOTS].map((points) => polygon(points, GROUND)).join("\n  ")}
  ${polygon(LETTER, PAPER)}
  ${polygon(DIAL, SIGNAL)}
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
