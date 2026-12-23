/**
 * The pixel art of the fjord scene, drawn into small 2D canvases once per
 * resize and handed to the shader as textures. One canvas pixel is one scene
 * pixel; nothing here animates. See DESIGN.md > The fjord.
 */

export interface ArtColors {
    /** Far shore: the treeline and the harbour behind it. */
    shore: string;
    shoreFar: string;
    beacon: string;
    star: string | null;
    wicker: string;
    wickerShade: string;
    stripe: string;
    stripeAlt: string;
    interior: string;
    screen: string;
    keyboard: string;
}

export function layer(width: number, height: number): CanvasRenderingContext2D {
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width));
    canvas.height = Math.max(1, Math.round(height));
    const ctx = canvas.getContext("2d", { willReadFrequently: false });
    if (!ctx) throw new Error("2D canvas is unavailable");
    return ctx;
}

/** Deterministic, so the shore does not reshuffle between resizes. */
function hash(n: number): number {
    const s = Math.sin(n * 127.1) * 43758.5453;
    return s - Math.floor(s);
}

function smoothNoise(x: number): number {
    const i = Math.floor(x);
    const f = x - i;
    const u = f * f * (3 - 2 * f);
    return hash(i) * (1 - u) + hash(i + 1) * u;
}

function line(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
        const t = steps === 0 ? 0 : i / steps;
        ctx.fillRect(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), 1, 1);
    }
}

export const CRANE_WIDTH = 32;

/** The shipyard's portal crane, the one silhouette everyone in Kiel knows. */
function portalCrane(ctx: CanvasRenderingContext2D, x: number, base: number, colors: ArtColors) {
    ctx.fillStyle = colors.shoreFar;
    ctx.fillRect(x, base - 27, CRANE_WIDTH, 3);
    ctx.fillRect(x + 3, base - 24, 2, 24);
    ctx.fillRect(x + 26, base - 24, 1, 24);
    line(ctx, x + 28, base - 24, x + 26, base);
    ctx.fillRect(x + 12, base - 29, 5, 2);
    ctx.fillRect(x + 14, base - 24, 1, 7);
    ctx.fillStyle = colors.beacon;
    ctx.fillRect(x + 1, base - 28, 1, 1);
    ctx.fillRect(x + CRANE_WIDTH - 2, base - 28, 1, 1);
}

function turbine(ctx: CanvasRenderingContext2D, x: number, base: number, height: number, angle: number, colors: ArtColors) {
    ctx.fillStyle = colors.shoreFar;
    ctx.fillRect(x, base - height, 1, height);
    const blade = height * 0.46;
    for (let i = 0; i < 3; i++) {
        const a = angle + (i * Math.PI * 2) / 3;
        line(ctx, x, base - height, x + Math.cos(a) * blade, base - height + Math.sin(a) * blade);
    }
    ctx.fillStyle = colors.beacon;
    ctx.fillRect(x, base - height, 1, 1);
}

/** Stars, the harbour and the treeline: everything that stands behind the name. */
export function drawShore(ctx: CanvasRenderingContext2D, width: number, horizon: number, craneX: number | null, colors: ArtColors) {
    if (colors.star) {
        ctx.fillStyle = colors.star;
        const count = Math.round((width * horizon) / 1100);
        for (let i = 0; i < count; i++) {
            const y = Math.floor(Math.pow(hash(i + 0.7), 1.5) * horizon * 0.72);
            ctx.globalAlpha = 0.25 + hash(i * 3.1) * 0.75;
            ctx.fillRect(Math.floor(hash(i * 1.7 + 9) * width), y, 1, 1);
        }
        ctx.globalAlpha = 1;
    }

    const small = width < 220;
    if (craneX !== null) portalCrane(ctx, craneX, horizon - 2, colors);
    turbine(ctx, Math.round(width * 0.93), horizon - 2, small ? 30 : 44, 0.5, colors);
    turbine(ctx, Math.round(width * 0.965), horizon - 2, small ? 24 : 34, 1.3, colors);
    if (!small) turbine(ctx, Math.round(width * 0.03), horizon - 2, 36, 0.1, colors);

    for (let x = 0; x < width; x++) {
        // Forest on the left shore, thinning out towards the harbour.
        const forest = 1 - Math.min(1, Math.max(0, (x / width - 0.35) / 0.3));
        const canopy = smoothNoise(x * 0.09) * 6 + smoothNoise(x * 0.45) * 3;
        const height = Math.round(2 + forest * canopy + smoothNoise(x * 0.05 + 40) * 2);
        ctx.fillStyle = colors.shore;
        ctx.fillRect(x, horizon - height, 1, height);
    }
}

export const KORB = { width: 48, height: 58, waterline: 50 } as const;

/**
 * A Strandkorb, the hooded wicker chair of the German coast, with a laptop
 * left open on the seat. It has no business standing in the sea.
 */
export function drawKorb(ctx: CanvasRenderingContext2D, c: ArtColors) {
    const rect = (color: string, x: number, y: number, w: number, h: number) => {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, w, h);
    };

    // Shell: a wicker hood, round at the top, on a wider base.
    const shoulders = [14, 11, 9, 7, 6, 5, 4, 4, 3, 3];
    shoulders.forEach((inset, y) => rect(c.wicker, inset, y, KORB.width - inset * 2, 1));
    rect(c.wicker, 2, shoulders.length, 44, 24);
    rect(c.wicker, 0, 34, 48, KORB.height - 34);
    // The weave.
    for (let y = 1; y < KORB.height; y += 2) {
        for (let x = ((y - 1) / 2) % 2 ? 2 : 0; x < KORB.width; x += 4) {
            const inset = y < shoulders.length ? shoulders[y] : y < 34 ? 2 : 0;
            if (x >= inset && x + 2 <= KORB.width - inset) rect(c.wickerShade, x, y, 2, 1);
        }
    }

    // The inside: a deep niche, its back lined in striped canvas.
    shoulders.slice(2).forEach((inset, y) => rect(c.interior, inset + 3, y + 3, KORB.width - (inset + 3) * 2, 1));
    rect(c.interior, 6, 11, 36, 27);
    const stripes = (y: number, h: number, light: string, dark: string) => {
        for (let i = 0; i < 6; i++) {
            rect(light, 9 + i * 5, y, 3, h);
            rect(dark, 12 + i * 5, y, 2, h);
        }
    };
    stripes(14, 19, c.stripeAlt, c.interior);
    // Where the screen's light reaches the lining.
    for (let y = 15; y < 33; y++) {
        for (let x = 9; x < 39; x++) {
            const lit = 1 - Math.hypot((x - 23.5) / 15, (y - 28) / 13);
            if ((x - 9) % 5 < 3 && lit * 2.2 > ((x * 7 + y * 3) % 5) / 5) rect(c.stripe, x, y, 1, 1);
        }
    }

    // The awning hangs over the opening in scallops.
    for (let i = 0; i < 6; i++) {
        const color = i % 2 ? c.stripeAlt : c.stripe;
        rect(color, 6 + i * 6, 6, 6, 5);
        rect(color, 7 + i * 6, 11, 4, 1);
    }
    rect(c.interior, 6, 6, 2, 2);
    rect(c.interior, 40, 6, 2, 2);
    rect(c.wicker, 6, 6, 1, 1);
    rect(c.wicker, 41, 6, 1, 1);

    // The bench: a cushion that catches the light, between two arm rests.
    rect(c.stripe, 8, 34, 32, 1);
    for (let i = 0; i < 6; i++) {
        rect(c.stripe, 9 + i * 5, 35, 3, 5);
        rect(c.stripeAlt, 12 + i * 5, 35, 2, 5);
    }
    rect(c.stripeAlt, 8, 40, 32, 1);
    rect(c.wicker, 3, 30, 6, 2);
    rect(c.wicker, 39, 30, 6, 2);
    rect(c.wickerShade, 3, 32, 6, 1);
    rect(c.wickerShade, 39, 32, 6, 1);

    // Two foot rests, pushed in.
    for (const x of [6, 26]) {
        rect(c.wickerShade, x, 43, 16, 1);
        rect(c.wickerShade, x, 43, 1, 15);
        rect(c.wickerShade, x + 15, 43, 1, 15);
        rect(c.interior, x + 6, 46, 4, 1);
    }

    // The laptop, left open.
    rect(c.keyboard, 16, 23, 16, 11);
    rect(c.screen, 17, 24, 14, 9);
    rect(c.keyboard, 14, 34, 20, 1);
    rect(c.stripeAlt, 19, 26, 5, 1);
    rect(c.stripeAlt, 21, 28, 7, 1);
    rect(c.stripeAlt, 21, 30, 4, 1);
}

/** Reeds along the bottom edge, in the colour of the page that starts below them. */
export function drawReeds(ctx: CanvasRenderingContext2D, width: number, height: number) {
    ctx.fillStyle = "#fff";
    const blades = Math.round(width * 0.62);
    for (let i = 0; i < blades; i++) {
        const x = hash(i * 2.3 + 5) * width;
        const u = x / width;
        // Tall in the right corner, low under the text on the left.
        const stand = Math.pow(u, 3.2) * 0.78 + Math.pow(1 - u, 14) * 0.4 + 0.1;
        const reach = height * stand * (0.35 + hash(i * 5.9) * 0.65);
        const lean = (hash(i * 7.7) - 0.45) * reach * 0.5;
        for (let y = 0; y < reach; y++) {
            const t = y / reach;
            const thickness = t < 0.45 && reach > 14 ? 2 : 1;
            ctx.fillRect(Math.round(x + lean * t * t), height - 1 - y, thickness, 1);
        }
        // A seed head on the tallest stems.
        if (reach > height * 0.55 && hash(i * 11.3) > 0.55) {
            ctx.fillRect(Math.round(x + lean) - 1, height - Math.round(reach) - 2, 3, 7);
        }
    }
    for (let x = 0; x < width; x++) {
        const bank = Math.round(2 + smoothNoise(x * 0.12) * 4);
        ctx.fillRect(x, height - bank, 1, bank);
    }
}
