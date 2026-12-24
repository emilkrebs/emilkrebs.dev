import type { Locale } from "./i18n";

/**
 * The documents of github.com/emilkrebs/med-research-mcp, for the project page
 * at /med-research-mcp/ and the downloads it links to. next build fetches them
 * while it prerenders, so nothing is committed here and the export holds the
 * result. When GitHub cannot be reached the build fails, and the live site
 * keeps its last version.
 *
 * main is resolved to a commit first, and every document is read at that
 * commit, never at a floating ref.
 */

const REPO = "emilkrebs/med-research-mcp";

export const SKILL_SLUGS = ["med-research", "med-research-ebm", "med-research-setup"] as const;
export type SkillSlug = (typeof SKILL_SLUGS)[number];

const README_PATH: Record<Locale, string> = {
    en: "README.md",
    zh: "README.zh-CN.md",
};

async function get(url: string, init: RequestInit): Promise<string> {
    const response = await fetch(url, init);
    if (!response.ok) throw new Error(`GET ${url}: HTTP ${response.status}`);
    return response.text();
}

/**
 * Cached for a minute: the routes of one build share the answer, a later build
 * asks again, and the dev server can fall back on the last one when offline.
 * Without a revalidate time Next.js would keep it across local builds for good.
 */
async function resolveSha(): Promise<string> {
    // Unauthenticated, the API allows 60 requests an hour per IP, which shared
    // Actions runners exhaust. CI passes a token.
    const token = process.env.GITHUB_TOKEN;
    const commit = await get(`https://api.github.com/repos/${REPO}/commits/main`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        next: { revalidate: 60 },
    });
    return JSON.parse(commit).sha;
}

/** A file at a commit never changes, so it is cached for good. */
async function getSource(path: string): Promise<string> {
    const sha = await resolveSha();
    return get(`https://raw.githubusercontent.com/${REPO}/${sha}/${path}`, { cache: "force-cache" });
}

export function getReadme(locale: Locale): Promise<string> {
    return getSource(README_PATH[locale]);
}

export function getSkill(slug: SkillSlug): Promise<string> {
    return getSource(`skills/${slug}/SKILL.md`);
}

export async function getMeta(): Promise<{ version: string; license: string; sha: string }> {
    const [sha, manifest] = await Promise.all([resolveSha(), getSource("package.json")]);
    const { version, license } = JSON.parse(manifest);
    if (!version || !license) throw new Error(`${REPO}: package.json names no version or no license`);
    return { version, license, sha };
}
