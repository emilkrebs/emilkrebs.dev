import { getSkill, SKILL_SLUGS } from "../../lib/med-research-docs";

export const dynamic = "force-static";
export const dynamicParams = false;

/** The agent skills as plain markdown: a visitor takes one without unpacking anything. */
export function generateStaticParams() {
    return SKILL_SLUGS.map((slug) => ({ file: `${slug}.md` }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
    const { file } = await params;
    const slug = SKILL_SLUGS.find((candidate) => file === `${candidate}.md`);
    if (!slug) return new Response(null, { status: 404 });
    return new Response(await getSkill(slug), {
        headers: { "Content-Type": "text/markdown; charset=utf-8" },
    });
}
