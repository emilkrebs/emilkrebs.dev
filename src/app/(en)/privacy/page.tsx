import RenderMarkdown from "../../components/markdown";
import { Metadata } from "next";
import { readFileSync } from "fs";
import { join } from "path";
import { pageMetadata } from "../../lib/metadata";
import { Analytics } from "../../components/analytics";
import BackHeader from "../../components/back-header";

export const metadata: Metadata = pageMetadata({
    route: "privacy",
    title: "Privacy Policy",
    description: "Privacy policy for emilkrebs.dev: cookie-free analytics with Simple Analytics, no personal data collected.",
});

const markdown = readFileSync(join(process.cwd(), "src/app/content/privacy.md"), "utf-8");

export default function PrivacyPolicy() {
    return (
        <main id="main" className="w-full flex-1">
            <Analytics />
            <BackHeader route="privacy" />
            <RenderMarkdown content={markdown} />
        </main>
    );
}
