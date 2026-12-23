import RenderMarkdown from "../../components/markdown";
import { Metadata } from "next";
import { readFileSync } from "fs";
import { join } from "path";
import { EMAIL_ADDRESS, PHONE_NUMBER } from "../../lib/constants";
import { pageMetadata } from "../../lib/metadata";
import { Analytics } from "../../components/analytics";
import BackHeader from "../../components/back-header";

export const metadata: Metadata = pageMetadata({
    route: "imprint",
    title: "Imprint",
    description: "Legal notice (Impressum) for emilkrebs.dev in accordance with § 5 DDG.",
});

const markdown = readFileSync(join(process.cwd(), "src/app/content/imprint.md"), "utf-8")
    .replaceAll("{{EMAIL_ADDRESS}}", EMAIL_ADDRESS)
    .replaceAll("{{PHONE_NUMBER}}", PHONE_NUMBER);

export default function Imprint() {
    return (
        <main id="main" className="flex min-h-screen w-full flex-col items-center justify-start">
            <Analytics />
            <BackHeader route="imprint" maxWidth="3xl" />
            <section className="w-full max-w-3xl px-5 pt-10 pb-40 md:px-8 md:pt-16 md:pb-56">
                <RenderMarkdown content={markdown} />
            </section>
        </main>
    );
}
