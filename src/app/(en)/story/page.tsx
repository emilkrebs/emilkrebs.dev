import StoryContent from "../../content/story.mdx";
import type { Metadata } from "next";
import { Analytics } from "../../components/analytics";
import BackHeader from "../../components/back-header";
import { JsonLd } from "../../components/json-ld";
import { pageMetadata } from "../../lib/metadata";
import { aboutPageSchema } from "../../lib/structured-data";

const title = "My Story";
const description = "The personal journey, background, and software engineering philosophy of Emil Krebs.";

export const metadata: Metadata = pageMetadata({ route: "story", locale: "en", title, description });

export default function StoryPage() {
    return (
        <main id="main" className="flex min-h-screen w-full flex-col items-center justify-start">
            <Analytics />
            <JsonLd data={aboutPageSchema({ route: "story", locale: "en", name: title, description })} />
            <BackHeader route="story" maxWidth="4xl" />
            <section className="w-full max-w-4xl px-5 pt-10 pb-40 md:px-8 md:pt-16 md:pb-56">
                <StoryContent />
            </section>
        </main>
    );
}
