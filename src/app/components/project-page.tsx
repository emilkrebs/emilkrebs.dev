import { ProjectDemo } from "./project-demo";
import { DocHeading, HeadLink, HeadMeta, JumpRow, PageSection, PROSE, PROSE_MEASURE, ProjectHero, ProjectShell, type HeadExit } from "./project-layout";
import { parseSkill, parseContents, Readme, SkillBody } from "./readme";
import { copy, type Locale, type ProjectPageCopy } from "../lib/i18n";
import { getMeta, getReadme, getSkill, SKILL_SLUGS, type SkillSlug } from "../lib/med-research-docs";
import { SHARE_SIZE, type OgImage } from "../lib/metadata";

/**
 * The record page for med-research-mcp, shared by both locales. Everything
 * documentary is fetched at one commit during the build, by
 * lib/med-research-docs.ts; this shell only renders it. No third-party
 * assets: not even the site analytics script runs here (see
 * components/analytics.tsx).
 *
 * One document, one heading system: the README's own h2s are the page's
 * sections, so the page carries no "DEMO"/"README" wrapper labels on top
 * of them. The skills section is the only section this shell introduces, and
 * it is set in the same heading grammar.
 *
 * The head answers the first three questions in order: what is this (the
 * lead), how do I run it (the install button), where is everything (the
 * README's own contents line, lifted here with its localized labels). The
 * version-and-license line and the outbound exits close the head quietly.
 */

const REPO = "emilkrebs/med-research-mcp";
const REPO_URL = `https://github.com/${REPO}`;
const PROJECT_NAME = "med-research-mcp";

const OUTBOUND_LINKS: HeadExit[] = [
    { label: "npm", href: "https://www.npmjs.com/package/med-research-mcp", external: true },
    { label: "GitHub", href: REPO_URL, external: true },
    { label: "ModelScope", href: "https://www.modelscope.cn/mcp/servers/emilkrebs/med-research-mcp", external: true },
];

/** The README's own "Agent skills" heading slug, per locale. */
const SKILLS_ANCHOR: Record<Locale, string> = {
    en: "agent-skills",
    zh: "智能体技能",
};

/** The README's install heading slug, per locale; the head's strip links to it. */
const INSTALL_ANCHOR: Record<Locale, string> = {
    en: "install",
    zh: "安装",
};

/** The one-sentence lead, shared with the landing card so they cannot drift. */
export function projectLead(locale: Locale): string {
    const project = copy[locale].projects.find((candidate) => candidate.id === PROJECT_NAME);
    if (!project) throw new Error(`Missing landing copy for project "${PROJECT_NAME}"`);
    return project.description;
}

/** The head of the page in each language, without its buttons. */
const OG_IMAGE: Record<Locale, string> = {
    en: "/og/med-research-mcp.jpg",
    zh: "/og/med-research-mcp-zh.jpg",
};

export function projectOgImage(locale: Locale): OgImage {
    return { url: OG_IMAGE[locale], ...SHARE_SIZE, alt: projectLead(locale) };
}

function skillKilobytes(content: string): string {
    return (Buffer.byteLength(content) / 1000).toFixed(1);
}

interface SkillCardProps {
    slug: SkillSlug;
    /** The commit the skill was fetched at. */
    sha: string;
    description: string;
    t: ProjectPageCopy;
    locale: Locale;
}

async function SkillCard({ slug, sha, description, t, locale }: SkillCardProps) {
    const content = await getSkill(slug);
    const frontmatter = parseSkill(content);
    return (
        <article className="sheet skill on-paper min-w-0 md:[&:has(details[open])]:col-span-3">
            <details className="group flex flex-1 flex-col">
                <summary className="flex flex-1 cursor-pointer list-none flex-col p-6 [&::-webkit-details-marker]:hidden">
                    <span className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element -- the skill mark keeps its own colour; an inline SVG would inherit the ink */}
                        <img
                            src="/pictures/med-research-skills.svg"
                            alt=""
                            aria-hidden="true"
                            width={24}
                            height={24}
                            className="size-6 shrink-0"
                        />
                        <span className="text-xl font-bold">{slug}</span>
                    </span>
                    <span className="mt-3 block flex-1 text-base">{description}</span>
                    <span className="mt-4 block text-base text-ink-soft">
                        <span className="group-open:hidden">{t.skillRead} <span aria-hidden="true">+</span></span>
                        <span className="hidden group-open:inline">{t.skillClose} <span aria-hidden="true">-</span></span>
                    </span>
                </summary>
                <div className="px-6 pt-2 pb-8" lang={locale === "zh" ? "en" : undefined}>
                    {frontmatter.description && (
                        <p className={`mb-6 text-base ${PROSE_MEASURE}`}>
                            {frontmatter.description}
                        </p>
                    )}
                    <SkillBody content={content} sha={sha} slug={slug} />
                </div>
            </details>
            <div className="mt-auto flex items-baseline justify-between gap-x-4 px-6 pb-7">
                <span className="text-base text-ink-soft">
                    {skillKilobytes(content)} KB
                </span>
                <a
                    href={`/downloads/${slug}.md`}
                    download
                    className="link text-base font-bold"
                >
                    {t.skillDownload}
                </a>
            </div>
        </article>
    );
}

export async function ProjectPage({ locale }: { locale: Locale }) {
    const t = copy[locale].projectPage;
    const lead = projectLead(locale);
    const [meta, readme] = await Promise.all([getMeta(), getReadme(locale)]);
    const contents = parseContents(readme);
    return (
        <ProjectShell
            route="project_med_research"
            locale={locale}
            name={PROJECT_NAME}
            description={lead}
            image={OG_IMAGE[locale]}
            analytics={false}
        >
            <ProjectHero title={PROJECT_NAME} mark="med-research" lead={lead}>
                <HeadLink href={`#${INSTALL_ANCHOR[locale]}`}>{t.installGuide}</HeadLink>
                {contents.length > 0 && <JumpRow label={t.contentsAria} items={contents} />}
                <HeadMeta meta={`v${meta.version}, ${meta.license} license`} exits={OUTBOUND_LINKS} />
            </ProjectHero>

            <PageSection>
                <ProjectDemo locale={locale} alt={t.demoAlt} note={t.demoNote} />
            </PageSection>

            <PageSection className="pt-14 md:pt-20">
                <Readme content={readme} sha={meta.sha} liftContents={contents.length > 0} />
            </PageSection>

            <PageSection className="pb-28 md:pb-40">
                <DocHeading id={SKILLS_ANCHOR[locale]}>{t.skillsHeading}</DocHeading>
                <p className={PROSE}>{t.skillsLead}</p>
                <div className="mt-10 grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-2">
                    {SKILL_SLUGS.map((slug) => (
                        <SkillCard
                            key={slug}
                            slug={slug}
                            sha={meta.sha}
                            description={t.skills.find((skill) => skill.id === slug)?.description ?? ""}
                            t={t}
                            locale={locale}
                        />
                    ))}
                </div>
            </PageSection>
        </ProjectShell>
    );
}