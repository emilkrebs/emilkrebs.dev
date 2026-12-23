import StoryEn from "../content/story.mdx";
import StoryZh from "../content/story.zh.mdx";
import { Analytics } from "./analytics";
import BackHeader from "./back-header";
import { JsonLd } from "./json-ld";
import { storyComponents } from "./story";
import { storyCopy, type Locale } from "../lib/i18n";
import { aboutPageSchema } from "../lib/structured-data";

const CONTENT = { en: StoryEn, zh: StoryZh };

/**
 * The story page, shared by both locales: the collage of its head, then the
 * document. The road in the picture runs down into the strip of paper that
 * carries the periods (city/story.css).
 */
export function StoryPage({ locale }: { locale: Locale }) {
    const { title, description } = storyCopy[locale];
    const Content = CONTENT[locale];
    return (
        <main id="main" className="w-full flex-1">
            <Analytics />
            <JsonLd data={aboutPageSchema({ route: "story", locale, name: title, description })} />
            <BackHeader route="story" locale={locale} />
            <section className="story">
                <div className="story-art" aria-hidden="true">
                    <div className="story-city paper-box">
                        <div className="paper story-road" />
                        <div className="paper story-road-small" />
                    </div>
                </div>
                <Content components={storyComponents[locale]} />
            </section>
        </main>
    );
}
