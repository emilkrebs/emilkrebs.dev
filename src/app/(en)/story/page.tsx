import StoryContent from "../../content/story.mdx";
import type { Metadata } from "next";
import { Analytics } from "../../components/analytics";
import BackHeader from "../../components/back-header";
import { JsonLd } from "../../components/json-ld";
import { StoryFrame } from "../../components/story";
import { pageMetadata } from "../../lib/metadata";
import { aboutPageSchema } from "../../lib/structured-data";

const title = "My Story";
const description = "The personal journey, background, and software engineering philosophy of Emil Krebs.";

export const metadata: Metadata = pageMetadata({ route: "story", locale: "en", title, description });

export default function StoryPage() {
    return (
        <main id="main" className="w-full flex-1">
            <Analytics />
            <JsonLd data={aboutPageSchema({ route: "story", locale: "en", name: title, description })} />
            <BackHeader route="story" />
            <StoryFrame>
                <StoryContent />
            </StoryFrame>
        </main>
    );
}
