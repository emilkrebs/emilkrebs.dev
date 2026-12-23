import { readFileSync } from "fs";
import type { Metadata } from "next";
import { join } from "path";
import { LegalPage } from "../../components/legal-page";
import { pageMetadata } from "../../lib/metadata";

export const metadata: Metadata = pageMetadata({
    route: "privacy",
    title: "Privacy Policy",
    description: "Privacy policy for emilkrebs.dev: cookie-free analytics with Simple Analytics, no personal data collected.",
});

const markdown = readFileSync(join(process.cwd(), "src/app/content/privacy.md"), "utf-8");

export default function PrivacyPolicy() {
    return <LegalPage route="privacy" content={markdown} />;
}
