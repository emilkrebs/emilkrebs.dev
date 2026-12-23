import { CRANE_WIDTH, drawKorb, drawReeds, drawShore, KORB, layer } from "./art";
import { DAY, NIGHT, type Palette } from "./palette";
import { FRAGMENT, VERTEX } from "./shader";
import { Water } from "./water";

const FRAME_MS = 1000 / 30;
/** The water is simulated at half the scene's resolution. */
const WATER_SCALE = 2;
const TEXTURES = ["uShore", "uMirror", "uKorb", "uReeds", "uWater"] as const;
type TextureName = (typeof TEXTURES)[number];

function rgb(hex: string): [number, number, number] {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function compile(gl: WebGL2RenderingContext): WebGLProgram | null {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
    console.warn("fjord:", gl.getProgramInfoLog(program));
    return null;
}

/** The right edge of the glyphs, not of the block they sit in. */
function textRight(element: Element): number {
    const range = document.createRange();
    range.selectNodeContents(element);
    return range.getBoundingClientRect().right;
}

/**
 * Starts the scene on `canvas`, sized to `stage`. The page's own elements take
 * part through data attributes inside the stage:
 *
 * - `data-fjord-horizon`: its bottom edge is the horizon.
 * - `data-fjord-text`: text standing on the horizon; mirrored in the water.
 * - `data-fjord-image`: an <img> standing on the horizon; mirrored too.
 * - `data-fjord-calm`: copy set on the water, where ripples stay faint.
 *
 * Returns the teardown, or null where WebGL 2 is missing; the CSS backdrop
 * under the canvas then stays as the picture.
 */
export function mountFjord(canvas: HTMLCanvasElement, stage: HTMLElement): (() => void) | null {
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" });
    const program = gl && compile(gl);
    if (!gl || !program) return null;

    const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const stillQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "a");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);

    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const uTime = uniform("uTime");
    TEXTURES.forEach((name, unit) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        const filter = name === "uWater" ? gl.LINEAR : gl.NEAREST;
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.uniform1i(uniform(name), unit);
    });
    const select = (name: TextureName) => gl.activeTexture(gl.TEXTURE0 + TEXTURES.indexOf(name));
    const upload = (name: TextureName, source: CanvasRenderingContext2D) => {
        select(name);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source.canvas);
    };

    let water = new Water(4, 4);
    /** The water's top edge and height in CSS pixels, relative to the stage. */
    let surface = { top: 0, height: 1, width: 1 };
    let calm: DOMRect | null = null;
    let time = 12;
    let frame = 0;
    let lastFrame = 0;
    let visible = true;
    let wake: number | null = null;
    let nextFish = 0;
    let lastPoint: { x: number; y: number } | null = null;

    const draw = () => {
        gl.uniform1f(uTime, time);
        select("uWater");
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, water.width, water.height, gl.RG, gl.UNSIGNED_BYTE, water.pixels);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    /** Measure the page, redraw the art, upload it. Everything that changes with size or scheme. */
    const build = () => {
        const palette: Palette = darkQuery.matches ? NIGHT : DAY;
        const box = stage.getBoundingClientRect();
        if (box.width === 0 || box.height === 0) return;
        const pixel = box.width < 640 ? 2 : box.width > 2200 ? 4 : 3;
        const width = Math.ceil(box.width / pixel);
        const height = Math.ceil(box.height / pixel);
        const horizonEdge = stage.querySelector("[data-fjord-horizon]")?.getBoundingClientRect().bottom;
        const horizon = Math.round((horizonEdge === undefined ? box.height / 2 : horizonEdge - box.top) / pixel);

        canvas.width = width;
        canvas.height = height;
        canvas.style.width = `${width * pixel}px`;
        canvas.style.height = `${height * pixel}px`;
        gl.viewport(0, 0, width, height);

        // The crane stands in the gap between the name and the portrait, if there is one.
        const name = stage.querySelector("[data-fjord-text]");
        const portrait = stage.querySelector("[data-fjord-image]");
        const gapStart = name ? textRight(name) - box.left : box.width * 0.6;
        const gapEnd = portrait ? portrait.getBoundingClientRect().left - box.left : box.width * 0.9;
        const gap = (gapEnd - gapStart) / pixel;
        const craneX = gap > CRANE_WIDTH ? Math.round(gapStart / pixel + (gap - CRANE_WIDTH) / 2) : null;

        const shore = layer(width, horizon);
        drawShore(shore, width, horizon, craneX, palette.art);
        upload("uShore", shore);

        // The mirror image also holds the page elements that stand on the horizon.
        const mirror = layer(width, horizon);
        mirror.drawImage(shore.canvas, 0, 0);
        for (const element of stage.querySelectorAll<HTMLElement>("[data-fjord-text]")) {
            const style = getComputedStyle(element);
            mirror.font = `${style.fontWeight} ${parseFloat(style.fontSize) / pixel}px ${style.fontFamily}`;
            mirror.fillStyle = style.color;
            mirror.fillText(element.textContent ?? "", (element.getBoundingClientRect().left - box.left) / pixel, horizon);
        }
        for (const image of stage.querySelectorAll<HTMLImageElement>("img[data-fjord-image]")) {
            const r = image.getBoundingClientRect();
            if (!image.complete || image.naturalWidth === 0) {
                image.addEventListener("load", refresh, { once: true });
                continue;
            }
            mirror.drawImage(image, (r.left - box.left) / pixel, (r.top - box.top) / pixel, r.width / pixel, r.height / pixel);
            // The plate is tinted in CSS until it is hovered; so is its reflection.
            mirror.fillStyle = `${palette.sea[3]}66`;
            mirror.fillRect((r.left - box.left) / pixel, (r.top - box.top) / pixel, r.width / pixel, r.height / pixel);
        }
        upload("uMirror", mirror);

        const korb = layer(KORB.width, KORB.height);
        drawKorb(korb, palette.art);
        upload("uKorb", korb);
        const small = width < 260;
        const korbX = Math.round(width * (small ? 0.66 : 0.655));
        const korbY = horizon + Math.round(small ? 6 : (height - horizon) * 0.16);

        const reedHeight = Math.round(Math.min(small ? 46 : 78, (height - horizon) * 0.5));
        const reeds = layer(width, reedHeight);
        drawReeds(reeds, width, reedHeight);
        upload("uReeds", reeds);

        water = new Water(width / WATER_SCALE, (height - horizon) / WATER_SCALE);
        select("uWater");
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, water.width, water.height, 0, gl.RG, gl.UNSIGNED_BYTE, water.pixels);
        surface = { top: horizon * pixel, height: (height - horizon) * pixel, width: width * pixel };
        calm = stage.querySelector("[data-fjord-calm]")?.getBoundingClientRect() ?? null;
        if (calm) calm = new DOMRect(calm.x - box.x - 24, calm.y - box.y - 24, calm.width + 48, calm.height + 48);

        gl.uniform2f(uniform("uSize"), width, height);
        gl.uniform1f(uniform("uHorizon"), horizon);
        gl.uniform4f(uniform("uKorbBox"), korbX, korbY, KORB.width, KORB.height);
        gl.uniform1f(uniform("uKorbLine"), KORB.waterline);
        gl.uniform1f(uniform("uReedHeight"), reedHeight);
        gl.uniform3fv(uniform("uSky"), palette.sky.flatMap(rgb));
        gl.uniform3fv(uniform("uSea"), palette.sea.flatMap(rgb));
        gl.uniform3fv(uniform("uGlow"), palette.glow.flatMap(rgb));
        gl.uniform3fv(uniform("uGround"), rgb(palette.ground));
        draw();
    };

    /** Disturb the water along a line; coordinates are CSS pixels in the stage. */
    const stroke = (x0: number, y0: number, x1: number, y1: number, force: number) => {
        const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 9));
        for (let i = 1; i <= steps; i++) {
            const x = x0 + ((x1 - x0) * i) / steps;
            const y = y0 + ((y1 - y0) * i) / steps;
            const quiet = calm && x > calm.left && x < calm.right && y > calm.top && y < calm.bottom ? 0.3 : 1;
            water.disturb(x / surface.width, (y - surface.top) / surface.height, force * quiet);
        }
    };

    /** The one thing that happens on its own: something swims past the name, once. */
    const swim = () => {
        if (wake === null) return;
        const before = wake;
        wake += 1 / 62;
        const at = (t: number): [number, number] => [
            surface.width * (-0.03 + t * 0.66),
            surface.top + surface.height * (0.13 + 0.05 * Math.sin(t * 7) + t * t * 0.1),
        ];
        stroke(...at(before), ...at(wake), 0.34);
        if (wake >= 1) wake = null;
    };

    const tick = (now: number) => {
        frame = requestAnimationFrame(tick);
        if (now - lastFrame < FRAME_MS - 2) return;
        lastFrame = now;
        time += FRAME_MS / 1000;
        swim();
        if (now > nextFish) {
            // A fish turns over now and then.
            if (nextFish > 0) water.disturb(0.08 + Math.random() * 0.84, 0.1 + Math.random() * 0.5, 0.7);
            nextFish = now + 5000 + Math.random() * 5000;
        }
        water.step();
        draw();
    };

    const run = () => {
        cancelAnimationFrame(frame);
        frame = 0;
        if (visible && !document.hidden && !stillQuery.matches) frame = requestAnimationFrame(tick);
    };

    let queued = 0;
    function refresh() {
        cancelAnimationFrame(queued);
        queued = requestAnimationFrame(build);
    }

    const onPointer = (event: PointerEvent) => {
        if (!frame) return;
        const box = stage.getBoundingClientRect();
        const point = { x: event.clientX - box.left, y: event.clientY - box.top };
        const from = event.type === "pointermove" && lastPoint ? lastPoint : point;
        const speed = Math.hypot(point.x - from.x, point.y - from.y);
        const force = event.type === "pointerdown" ? 1 : Math.min(0.5, 0.12 + speed / 130);
        stroke(from.x, from.y, point.x, point.y, force);
        lastPoint = point;
    };
    const onLeave = () => {
        lastPoint = null;
    };
    const onScheme = () => build();
    const onLost = (event: Event) => {
        event.preventDefault();
        cancelAnimationFrame(frame);
        canvas.style.visibility = "hidden"; // the CSS backdrop takes over
    };

    const watcher = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        run();
    });
    const sizer = new ResizeObserver(refresh);

    build();
    watcher.observe(stage);
    sizer.observe(stage);
    stage.addEventListener("pointermove", onPointer, { passive: true });
    stage.addEventListener("pointerdown", onPointer, { passive: true });
    stage.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", run);
    darkQuery.addEventListener("change", onScheme);
    stillQuery.addEventListener("change", run);
    canvas.addEventListener("webglcontextlost", onLost);

    // The reflection needs the real typeface, and the first swim needs the reflection.
    let gone = false;
    void document.fonts.ready.then(() => {
        if (gone) return;
        build();
        wake = 0;
    });

    return () => {
        gone = true;
        cancelAnimationFrame(frame);
        cancelAnimationFrame(queued);
        watcher.disconnect();
        sizer.disconnect();
        stage.removeEventListener("pointermove", onPointer);
        stage.removeEventListener("pointerdown", onPointer);
        stage.removeEventListener("pointerleave", onLeave);
        document.removeEventListener("visibilitychange", run);
        darkQuery.removeEventListener("change", onScheme);
        stillQuery.removeEventListener("change", run);
        canvas.removeEventListener("webglcontextlost", onLost);
    };
}
