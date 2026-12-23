import type { Metadata } from "next";
import { StoryPage } from "../../../components/story-page";
import { storyCopy } from "../../../lib/i18n";
import { pageMetadata } from "../../../lib/metadata";

export const metadata: Metadata = pageMetadata({
    route: "story",
    locale: "zh",
    title: storyCopy.zh.title,
    description: storyCopy.zh.description,
});

export default function ZhStory() {
    return <StoryPage locale="zh" />;
}
