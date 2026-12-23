import { Averia_Serif_Libre, Handjet } from "next/font/google";

/** The machine: letters built from a grid of elements. ELGR picks how fine that grid is. */
const handjet = Handjet({
    subsets: ["latin"],
    axes: ["ELGR"],
    variable: "--font-handjet",
    display: "swap",
});

/** The dream: a typeface made by averaging every font on its author's computer. */
const averia = Averia_Serif_Libre({
    subsets: ["latin"],
    weight: ["400", "700"],
    variable: "--font-averia",
    display: "swap",
});

/** Only running prose (the story, the project documents) has italics, so it is not preloaded. */
const averiaItalic = Averia_Serif_Libre({
    subsets: ["latin"],
    weight: "400",
    style: "italic",
    variable: "--font-averia-italic",
    display: "swap",
    preload: false,
});

/** The CSS variable classes for `<html>`; globals.css maps them to font families. */
export const fontVariables = `${handjet.variable} ${averia.variable} ${averiaItalic.variable}`;
