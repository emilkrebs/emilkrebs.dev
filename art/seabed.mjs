#!/usr/bin/env node
/**
 * Draws the footer's seabed, one PNG per colour scheme: eelgrass, mussels and
 * stones on a transparent ground, 640x64, shown at 3x as a seamless strip
 * (`.seabed` in src/app/globals.css). Run it from the repository root after
 * changing anything here: node art/seabed.mjs
 */
import sharp from "sharp";

const WIDTH = 640;
const HEIGHT = 64;
const GROUND = 3; // rows of sand under the plants; the footer's own sand starts below

// Keep `sand` equal to --color-sand in globals.css.
const SCHEMES = {
    day: { sand: "#cbbb95", grain: "#b5a47c", grass: ["#7da48d", "#5d8b75", "#3f7060"], shell: "#33505a", shine: "#8aa7ab", stone: "#9d9a86" },
    night: { sand: "#1a3431", grain: "#274743", grass: ["#0c2f32", "#114640", "#1b6a5b"], shell: "#0a1f26", shine: "#2f6f74", stone: "#22403e" },
};

function random(seed) {
    let state = seed;
    return () => {
        state = (state * 1664525 + 1013904223) >>> 0;
        return state / 2 ** 32;
    };
}

function draw(colors) {
    const pixels = Buffer.alloc(WIDTH * HEIGHT * 4);
    const dot = (x, y, hex) => {
        const px = ((Math.round(x) % WIDTH) + WIDTH) % WIDTH; // wraps, so the strip repeats
        const py = Math.round(y);
        if (py < 0 || py >= HEIGHT) return;
        const value = parseInt(hex.slice(1), 16);
        pixels.set([value >> 16, (value >> 8) & 255, value & 255, 255], (py * WIDTH + px) * 4);
    };
    const next = random(7);
    const floor = HEIGHT - GROUND;

    // Three meadows with open sand between them, back row first.
    const meadows = [[70, 46, 1], [300, 70, 0.8], [545, 60, 1]];
    for (const [row, tone] of colors.grass.entries()) {
        for (const [center, spread, density] of meadows) {
            for (let i = 0; i < 34 * density; i++) {
                const offset = (next() + next() + next()) / 1.5 - 1;
                const reach = (0.35 + next() * 0.65) * (1 - Math.abs(offset) * 0.6) * (54 - row * 11);
                const lean = 4 + next() * 9; // one current, one direction
                const curl = next() * 2.4;
                for (let y = 0; y < reach; y++) {
                    const t = y / reach;
                    const x = center + offset * spread + lean * t * t + Math.sin(t * 5 + curl) * 1.4;
                    dot(x, floor - y, tone);
                    if (t < 0.7) dot(x + 1, floor - y, tone);
                }
            }
        }
    }

    for (let i = 0; i < 16; i++) {
        const x = next() * WIDTH;
        const size = 2 + Math.floor(next() * 3);
        for (let y = 0; y < size; y++) for (let w = -size + y; w <= size - y; w++) dot(x + w, floor - y, colors.stone);
    }
    // Blue mussels, in twos and threes.
    for (const at of [182, 188, 193, 418, 424, 470]) {
        for (const [dx, dy] of [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [1, 2], [2, 2], [3, 2]]) dot(at + dx, floor - 2 + dy, colors.shell);
        dot(at + 1, floor - 2, colors.shine);
    }

    for (let x = 0; x < WIDTH; x++) {
        for (let y = floor; y < HEIGHT; y++) dot(x, y, colors.sand);
        if (next() > 0.72) dot(x, floor + 1, colors.grain);
        if (next() > 0.8) dot(x, floor + 2, colors.grain);
    }
    return pixels;
}

for (const [name, colors] of Object.entries(SCHEMES)) {
    const file = `src/app/seabed/${name}.png`;
    const { size } = await sharp(draw(colors), { raw: { width: WIDTH, height: HEIGHT, channels: 4 } })
        .png({ palette: true, compressionLevel: 9 })
        .toFile(file);
    console.log(`${file}: ${size} bytes`);
}
