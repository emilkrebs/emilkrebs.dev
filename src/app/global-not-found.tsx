import "./globals.css";
import Link from "next/link";
import type { Metadata } from "next";
import { Fjord } from "./components/fjord";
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
                <main id="main">
                    <Fjord className="flex min-h-svh flex-col">
                        <div className="fjord-sky" data-fjord-horizon>
                            <div className="mx-auto flex h-full max-w-[76rem] items-end px-5 md:px-8">
                                <p data-fjord-text aria-hidden="true" className="display-name text-[8.5rem] lg:text-[15.9375rem]">
                                    404
                                </p>
                            </div>
                        </div>
                        <div className="mx-auto flex w-full max-w-[76rem] flex-1 flex-col justify-end px-5 pt-40 pb-28 md:px-8">
                            <div data-fjord-calm className="w-fit">
                                <h1 className="text-2xl leading-snug">This page does not exist. There is only water here.</h1>
                                <p className="mt-4 font-bold">
                                    <Link href="/" className="squiggle">Back to home</Link>
                                </p>
                            </div>
                        </div>
                    </Fjord>
                </main>
            </body>
        </html>
    );
}
