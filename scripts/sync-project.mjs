#!/usr/bin/env node
/**
 * Fetches the documents of github.com/emilkrebs/med-research-mcp for the
 * project page at /med-research-mcp/. Resolves main to one commit SHA, then
 * fetches every source by that SHA, never by a floating ref:
 *
 * - the two READMEs and the three SKILL.md files into src/app/content, each
 *   prefixed with a provenance comment the renderer strips;
 * - the same three SKILL.md files, unmodified and without the provenance
 *   comment, into public/downloads as plain markdown: a visitor takes a skill
 *   without unpacking anything;
 * - meta.json with { version, license, sha }.
 *
 * None of these are committed. npm run build fetches them every time, the dev
 * server only when one is missing, so an existing copy is enough to work
 * offline. Everything is fetched before anything is written: when GitHub
 * cannot be reached the script fails, the build with it, and the files stay
 * as they were.
 *
 * The two demo recordings are committed, in public/media/med-research-mcp:
 * re-encoding them as animated WebP takes longer than the rest of the build.
 * Only --media fetches them.
 *
 * Usage:
 *   node scripts/sync-project.mjs               # fetch the documents
 *   node scripts/sync-project.mjs --if-missing  # only when one is missing
 *   node scripts/sync-project.mjs --media       # the recordings as well, to
 *                                               # commit when they changed
 */
import { access, mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import sharp from "sharp";

const REPO = "emilkrebs/med-research-mcp";
const CONTENT_DIR = "src/app/content/med-research-mcp";
const MEDIA_DIR = "public/media/med-research-mcp";
const DOWNLOAD_DIR = "public/downloads";
const META = join(CONTENT_DIR, "meta.json");
const TIMEOUT_MS = 60_000;

const SKILLS = ["med-research", "med-research-ebm", "med-research-setup"];

const MARKDOWN_SOURCES = [
    { path: "README.md", out: join(CONTENT_DIR, "readme.en.md") },
    { path: "README.zh-CN.md", out: join(CONTENT_DIR, "readme.zh.md") },
    ...SKILLS.map((slug) => ({
        path: `skills/${slug}/SKILL.md`,
        out: join(CONTENT_DIR, `skill-${slug}.md`),
        // The same bytes, minus our provenance line, as a plain download.
        download: join(DOWNLOAD_DIR, `${slug}.md`),
    })),
];
const GIF_SOURCES = [
    { path: "docs/media/med-research-mcp-demo.gif", out: join(MEDIA_DIR, "med-research-mcp-demo.webp") },
    { path: "docs/media/med-research-mcp-demo-zh.gif", out: join(MEDIA_DIR, "med-research-mcp-demo-zh.webp") },
];
// Animated WebP is what ships: same frames, roughly a third of the bytes of
// the upstream GIF, and every current browser plays it. 1120px matches the
// page's widest content column, so the plate never upscales.
const DEMO_WIDTH = 1120;
const DEMO_QUALITY = 55;

/** Upstream GIF frames re-encoded as one animated WebP. */
async function toAnimatedWebp(gif) {
    return sharp(gif, { animated: true })
        .resize({ width: DEMO_WIDTH })
        .webp({ quality: DEMO_QUALITY, effort: 6 })
        .toBuffer();
}

async function get(url, headers) {
    try {
        const response = await fetch(url, {
            headers: { "User-Agent": "emilkrebs.dev-sync-project", ...headers },
            signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        if (response.headers.get("x-ratelimit-remaining") === "0" && !response.ok) {
            throw new Error(`HTTP ${response.status}, API rate limit reached: set GITHUB_TOKEN or try again later`);
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = Buffer.from(await response.arrayBuffer());
        if (data.length === 0) throw new Error("empty response");
        return data;
    } catch (error) {
        // fetch hides the reason (ENOTFOUND, ECONNREFUSED) in the cause.
        throw new Error(`GET ${url}: ${error.cause?.code ?? error.message}`, { cause: error });
    }
}

/** Resolve main once; everything below is fetched by this SHA. */
async function resolveSha() {
    // Authenticate when a token is present (CI passes GITHUB_TOKEN). The
    // unauthenticated api.github.com limit is 60/hr per IP, which shared
    // Actions runners exhaust -> 403 rate limit exceeded. A token raises it
    // to 5000/hr. raw.githubusercontent.com below stays unauthenticated.
    const headers = { Accept: "application/vnd.github+json" };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    const { sha } = JSON.parse(await get(`https://api.github.com/repos/${REPO}/commits/main`, headers));
    if (!/^[0-9a-f]{40}$/.test(sha)) throw new Error(`Unexpected SHA: ${sha}`);
    return sha;
}

function provenanceComment(sha, path) {
    return `<!-- fetched from ${REPO}@${sha} ${path} by scripts/sync-project.mjs, do not edit -->\n`;
}

/** Fetches every source and returns every file to write, as { out, data }. */
async function fetchOutputs({ media }) {
    const sha = await resolveSha();
    const getSource = (path) => get(`https://raw.githubusercontent.com/${REPO}/${sha}/${path}`);

    const documents = MARKDOWN_SOURCES.map(async ({ path, out, download }) => {
        const data = await getSource(path);
        const files = [{ out, data: Buffer.concat([Buffer.from(provenanceComment(sha, path)), data]) }];
        if (download) files.push({ out: download, data });
        return files;
    });
    const recordings = (media ? GIF_SOURCES : []).map(async ({ path, out }) => ({
        out,
        data: await toAnimatedWebp(await getSource(path)),
    }));
    const meta = getSource("package.json").then((data) => {
        const { version, license } = JSON.parse(data);
        if (!version || !license) throw new Error("package.json names no version or no license");
        console.log(`${REPO}@${sha} (${version}, ${license})`);
        return { out: META, data: `${JSON.stringify({ version, license, sha }, null, 4)}\n` };
    });
    return (await Promise.all([...documents, ...recordings, meta])).flat();
}

async function exists(path) {
    try {
        await access(path);
        return true;
    } catch {
        return false;
    }
}

// ---------------------------------------------------------------------------

if (process.argv.includes("--if-missing")) {
    const files = [...MARKDOWN_SOURCES.flatMap(({ out, download }) => (download ? [out, download] : [out])), META];
    if ((await Promise.all(files.map(exists))).every(Boolean)) {
        console.log(`Using the existing copy of the ${REPO} documents.`);
        process.exit();
    }
}

let outputs;
try {
    outputs = await fetchOutputs({ media: process.argv.includes("--media") });
} catch (error) {
    console.error(`Could not fetch the ${REPO} documents, nothing was written.\n${error.message}`);
    process.exit(1);
}
for (const { out, data } of outputs) {
    await mkdir(dirname(out), { recursive: true });
    await writeFile(out, data);
}
console.log(`Wrote ${outputs.length} files.`);
