#!/usr/bin/env node
/**
 * Renews the two demo recordings on /med-research-mcp/ from
 * github.com/emilkrebs/med-research-mcp: fetches the GIFs and re-encodes each
 * as one animated WebP in public/media/med-research-mcp. Run it by hand when a
 * recording changed there, and commit the result. It is not part of the build,
 * because the encoding takes longer than everything else in it.
 *
 * The documents on that page need no script: next build fetches them, see
 * src/app/lib/med-research-docs.ts.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const SOURCE = "https://raw.githubusercontent.com/emilkrebs/med-research-mcp/main/docs/media";
const OUT_DIR = "public/media/med-research-mcp";
const RECORDINGS = ["med-research-mcp-demo", "med-research-mcp-demo-zh"];
// Animated WebP is what ships: same frames, roughly a third of the bytes of
// the upstream GIF, and every current browser plays it. 1120px matches the
// page's widest content column, so the plate never upscales.
const WIDTH = 1120;
const QUALITY = 55;

// Both are encoded before either is written, so a failure leaves the files as they were.
const encoded = await Promise.all(RECORDINGS.map(async (name) => {
    const url = `${SOURCE}/${name}.gif`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`GET ${url}: HTTP ${response.status}`);
    return sharp(await response.arrayBuffer(), { animated: true })
        .resize({ width: WIDTH })
        .webp({ quality: QUALITY, effort: 6 })
        .toBuffer();
}));

await mkdir(OUT_DIR, { recursive: true });
await Promise.all(RECORDINGS.map((name, i) => writeFile(join(OUT_DIR, `${name}.webp`), encoded[i])));
console.log(`update-demo: ${RECORDINGS.length} recordings written to ${OUT_DIR}`);
