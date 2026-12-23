/**
 * The water surface: a small height field that carries ripples, plus the light
 * they leave behind. Real sea sparkle flashes where the water shears, so the
 * glow is driven by how fast the surface moves, not by where the cursor is.
 */
export class Water {
    readonly width: number;
    readonly height: number;
    /** RG bytes for the shader: ripple height around 128, glow from 0. */
    readonly pixels: Uint8Array;
    private now: Float32Array;
    private before: Float32Array;
    private light: Float32Array;

    constructor(width: number, height: number) {
        this.width = Math.max(4, Math.ceil(width));
        this.height = Math.max(4, Math.ceil(height));
        const cells = this.width * this.height;
        this.now = new Float32Array(cells);
        this.before = new Float32Array(cells);
        this.light = new Float32Array(cells);
        this.pixels = new Uint8Array(cells * 2);
        this.write();
    }

    /** Push the surface down around a point; x and y are fractions of the water. */
    disturb(x: number, y: number, force: number) {
        if (y < 0 || y > 1) return;
        const cx = x * this.width;
        const cy = y * this.height;
        // Things look smaller out towards the horizon.
        const radius = 1 + y * 2.6;
        const reach = Math.ceil(radius);
        for (let j = -reach; j <= reach; j++) {
            for (let i = -reach * 2; i <= reach * 2; i++) {
                const px = Math.round(cx) + i;
                const py = Math.round(cy) + j;
                if (px < 1 || py < 1 || px >= this.width - 1 || py >= this.height - 1) continue;
                const d = Math.hypot(i / 2, j) / radius;
                if (d >= 1) continue;
                const k = py * this.width + px;
                const amount = force * (1 - d * d);
                this.now[k] -= amount;
                this.light[k] = Math.min(1, this.light[k] + amount * 0.4);
            }
        }
    }

    step() {
        const { width: w, height: h, now, before, light } = this;
        for (let y = 1; y < h - 1; y++) {
            for (let x = 1; x < w - 1; x++) {
                const k = y * w + x;
                const here = now[k];
                // Seen at a low angle, rings travel faster sideways than towards the viewer.
                const pull =
                    0.4 * (now[k - 1] + now[k + 1] - 2 * here) +
                    0.11 * (now[k - w] + now[k + w] - 2 * here);
                const next = (here + (here - before[k]) + pull) * 0.972;
                const shear = Math.abs(next - here);
                before[k] = next;
                light[k] = Math.min(1, Math.max(light[k] * 0.93 - 0.004, (shear - 0.018) * 3.4));
            }
        }
        this.now = before;
        this.before = now;
        this.write();
    }

    private write() {
        const { now, light, pixels } = this;
        for (let k = 0; k < now.length; k++) {
            pixels[k * 2] = Math.max(0, Math.min(255, 128 + now[k] * 110));
            pixels[k * 2 + 1] = Math.max(0, Math.min(255, light[k] * 255));
        }
    }
}
