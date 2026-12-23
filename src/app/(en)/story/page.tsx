import type { Metadata } from "next";
import { StoryPage } from "../../components/story-page";
import { storyCopy } from "../../lib/i18n";
import { pageMetadata } from "../../lib/metadata";

export const metadata: Metadata = pageMetadata({
    route: "story",
    locale: "en",
    title: storyCopy.en.title,
    description: storyCopy.en.description,
});

export default function Story() {
    return <StoryPage locale="en" />;
}
