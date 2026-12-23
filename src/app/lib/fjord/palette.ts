import type { ArtColors } from "./art";

/**
 * Every colour the scene may use, per scheme. The shader never blends freely:
 * it dithers between neighbouring entries of these ramps, so the picture stays
 * inside the palette the way pixel art does.
 */
export interface Palette {
    /** Zenith to horizon. The first entry is --color-sky, so the sky starts where the nav ends. */
    sky: string[];
    /** Horizon to the near shore. */
    sea: string[];
    /** Disturbed water, faint to bright. */
    glow: string[];
    /** The reeds: --color-water, the ground of the page under the hero. */
    ground: string;
    art: ArtColors;
}

export const NIGHT: Palette = {
    sky: ["#0a2a31", "#0b2e36", "#0d343c", "#104047", "#175053", "#2b665f", "#54816c", "#8f9c78", "#cfae83", "#f2bb8c"],
    sea: ["#a99b78", "#567d6b", "#2a625d", "#1a5258", "#15454d", "#113b44", "#0f363e", "#0d333b"],
    glow: ["#17646a", "#27a3a0", "#6ff0e0", "#e4fff6"],
    ground: "#08252c",
    art: {
        shore: "#06191e",
        shoreFar: "#123c42",
        beacon: "#ff5a4d",
        star: "#a9c9c2",
        wicker: "#6f8f88",
        wickerShade: "#486a68",
        stripe: "#8fd8cc",
        stripeAlt: "#2c7478",
        interior: "#0c2d33",
        screen: "#e4fff6",
        keyboard: "#0a2a31",
    },
};

export const DAY: Palette = {
    sky: ["#dfe9e3", "#e1eae3", "#e4ebe2", "#e8ebdf", "#ece9da", "#f0e5d2", "#f3dfc8", "#f5d8be", "#f7d1b4", "#f9caab"],
    sea: ["#f0d3bb", "#dcd9c8", "#c9dacf", "#bbd5cb", "#b1cfc6", "#aac9c1", "#a5c5bd", "#a2c2ba"],
    glow: ["#bfdcd3", "#d5eae1", "#eef7f0", "#ffffff"],
    ground: "#cfdfd7",
    art: {
        shore: "#7fa39c",
        shoreFar: "#b9cdc4",
        beacon: "#d8402f",
        star: null,
        wicker: "#f6f1e2",
        wickerShade: "#d3cdb8",
        stripe: "#f7f5ec",
        stripeAlt: "#2f7f86",
        interior: "#4d7a7b",
        screen: "#eafff8",
        keyboard: "#123c42",
    },
};
