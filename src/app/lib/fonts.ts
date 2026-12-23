import { Special_Gothic, Special_Gothic_Expanded_One } from "next/font/google";

/**
 * One family in two widths. Special Gothic comes from the wood and metal
 * gothics of jobbing printers: the wide cut is poster type, made to hold a
 * wall, and the text cut is what the same printer set underneath it.
 */
const display = Special_Gothic_Expanded_One({
    subsets: ["latin"],
    weight: "400",
    variable: "--font-poster",
    display: "swap",
    adjustFontFallback: false, // Next has no metrics for this family yet
});

const text = Special_Gothic({
    subsets: ["latin"],
    variable: "--font-text",
    display: "swap",
    adjustFontFallback: false, // Next has no metrics for this family yet
});

/** The CSS variable classes for `<html>`; globals.css maps them to font families. */
export const fontVariables = `${display.variable} ${text.variable}`;
