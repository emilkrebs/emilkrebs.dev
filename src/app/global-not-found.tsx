import "./globals.css";
import Link from "next/link";
import type { Metadata } from "next";
import { Television } from "./components/television";
import { fontVariables } from "./lib/fonts";

/**
 * The 404 document. The app has two root layouts (en, zh) and therefore no
 * shared one to wrap a not-found page in, so this file renders the whole
 * document itself (experimental.globalNotFound in next.config.mjs). Next.js
 * adds the noindex robots tag to it on its own.
 */
export const metadata: Metadata = {
    title: "Not Found | Emil Krebs",
};

export default function GlobalNotFound() {
    return (
        <html lang="en" className={fontVariables} data-scroll-behavior="smooth">
            <body>
                <main id="main" className="grid min-h-svh content-center justify-items-center gap-10 px-(--gutter) py-10">
                    <div className="w-[min(100%,88svh)]">
                        <Television sizes="(min-width: 48rem) 60vw, 100vw">
                            <p className="display grid size-full place-items-center text-[clamp(3.5rem,min(16vw,16svh),12rem)]" aria-hidden="true">
                                404
                            </p>
                        </Television>
                    </div>
                    <div className="text-center">
                        <h1 className="text-2xl leading-snug">Nothing is on here. This page does not exist.</h1>
                        <p className="mt-6">
                            <Link href="/" className="button">Back to home</Link>
                        </p>
                    </div>
                </main>
            </body>
        </html>
    );
}
