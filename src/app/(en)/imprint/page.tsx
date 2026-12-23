import { readFileSync } from "fs";
import type { Metadata } from "next";
import { join } from "path";
import { LegalPage } from "../../components/legal-page";
import { EMAIL_ADDRESS, PHONE_NUMBER } from "../../lib/constants";
import { pageMetadata } from "../../lib/metadata";

export const metadata: Metadata = pageMetadata({
    route: "imprint",
    title: "Imprint",
    description: "Legal notice (Impressum) for emilkrebs.dev in accordance with § 5 DDG.",
});

const markdown = readFileSync(join(process.cwd(), "src/app/content/imprint.md"), "utf-8")
    .replaceAll("{{EMAIL_ADDRESS}}", EMAIL_ADDRESS)
    .replaceAll("{{PHONE_NUMBER}}", PHONE_NUMBER);

export default function Imprint() {
    return <LegalPage route="imprint" content={markdown} />;
}
