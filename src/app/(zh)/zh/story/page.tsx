import StoryContent from "../../../content/story.zh.mdx";
import type { Metadata } from "next";
import { Analytics } from "../../../components/analytics";
import BackHeader from "../../../components/back-header";
import { JsonLd } from "../../../components/json-ld";
import { StoryFrame, storyComponents } from "../../../components/story";
import { pageMetadata } from "../../../lib/metadata";
import { aboutPageSchema } from "../../../lib/structured-data";

const title = "我的故事";
const description = "Emil Krebs 的个人经历、成长背景与软件工程理念。";

export const metadata: Metadata = pageMetadata({ route: "story", locale: "zh", title, description });

export default function ZhStoryPage() {
    return (
        <main id="main" className="w-full flex-1">
            <Analytics />
            <JsonLd data={aboutPageSchema({ route: "story", locale: "zh", name: title, description })} />
            <BackHeader route="story" locale="zh" />
            <StoryFrame>
                <StoryContent components={storyComponents.zh} />
            </StoryFrame>
        </main>
    );
}
