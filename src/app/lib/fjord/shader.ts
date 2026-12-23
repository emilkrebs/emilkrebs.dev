export const SKY_STEPS = 10;
export const SEA_STEPS = 8;
export const GLOW_STEPS = 4;

export const VERTEX = `#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

/**
 * One fragment is one scene pixel. All coordinates are pixels with y pointing
 * down, matching the 2D canvases the textures come from.
 */
export const FRAGMENT = `#version 300 es
precision highp float;

uniform sampler2D uShore;
uniform sampler2D uMirror;
uniform sampler2D uKorb;
uniform sampler2D uReeds;
uniform sampler2D uWater;
uniform vec2 uSize;
uniform float uHorizon;
uniform vec4 uKorbBox;
uniform float uKorbLine;
uniform float uReedHeight;
uniform float uTime;
uniform vec3 uSky[${SKY_STEPS}];
uniform vec3 uSea[${SEA_STEPS}];
uniform vec3 uGlow[${GLOW_STEPS}];
uniform vec3 uGround;
out vec4 color;

float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }

float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
}
float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * 0.6 + noise(p * 2.1 + 7.0) * 0.28 + noise(p * 4.3 + 3.0) * 0.12; }

/** Where the sun went down: right of centre, behind the harbour. */
float azimuth(float x) { return 1.0 - smoothstep(0.0, 0.75, abs(x / uSize.x - 0.72)); }

vec3 sky(vec2 p, float threshold) {
    float t = clamp(p.y / uHorizon, 0.0, 1.0);
    float level = pow(t, 3.2) * (5.6 + 4.2 * azimuth(p.x));
    level += (fbm(vec2(p.x * 0.011 + uTime * 0.006, p.y * 0.075)) - 0.5) * 3.4 * smoothstep(0.1, 0.8, t);
    return uSky[int(clamp(floor(level + threshold), 0.0, ${SKY_STEPS - 1}.0))];
}

vec4 texel(sampler2D image, vec2 p) {
    ivec2 size = textureSize(image, 0);
    ivec2 q = ivec2(floor(p));
    if (q.x < 0 || q.y < 0 || q.x >= size.x || q.y >= size.y) return vec4(0.0);
    return texelFetch(image, q, 0);
}

void main() {
    vec2 p = vec2(floor(gl_FragCoord.x), uSize.y - 1.0 - floor(gl_FragCoord.y));
    float threshold = bayer8(p);
    vec3 c;

    if (p.y < uHorizon) {
        c = sky(p, threshold);
        vec4 shore = texel(uShore, p);
        if (shore.a > threshold) c = shore.rgb;
    } else {
        float depth = (p.y - uHorizon + 0.5) / (uSize.y - uHorizon);
        // Project the row onto a flat sea, so waves shrink towards the horizon.
        float z = 1.0 / (depth + 0.06);
        vec2 sea = vec2((p.x - uSize.x * 0.5) * z * 0.02, z * 3.0);
        float swell = noise(sea + vec2(uTime * 0.10, uTime * 0.55)) * 2.0 - 1.0;
        float chop = noise(sea * vec2(2.7, 2.2) + vec2(-uTime * 0.22, uTime * 0.8)) * 2.0 - 1.0;

        vec2 water = texture(uWater, vec2((p.x + 0.5) / uSize.x, depth)).rg;
        float push = (water.r - 0.5) * 2.0;

        float dx = (swell * 1.4 + chop * 0.8) * (0.6 + depth * 7.0) + push * 7.0;
        float dy = chop * (1.0 + depth * 9.0) + push * 3.5;

        float level = pow(depth, 0.48) * ${SEA_STEPS - 1}.5 + (1.0 - azimuth(p.x)) * 1.9 * (1.0 - depth);
        level -= (swell * 0.75 + chop * 0.55) * (1.15 - depth * 0.6);
        c = uSea[int(clamp(floor(level + threshold), 0.0, ${SEA_STEPS - 1}.0))];

        // Whatever stands on the horizon, upside down and slightly foreshortened.
        vec4 mirror = texel(uMirror, vec2(p.x + dx, uHorizon - 1.0 - (p.y - uHorizon) * 1.25 + dy));
        float hold = 0.82 * (1.0 - smoothstep(0.12, 0.62, depth));
        if (mirror.a * hold > threshold) c = mix(mirror.rgb, c, 0.18);

        // The Strandkorb is close, so it mirrors at its own waterline.
        float below = p.y - (uKorbBox.y + uKorbLine);
        if (below >= 0.0) {
            vec4 k = texel(uKorb, vec2(p.x + dx * 0.6 - uKorbBox.x, uKorbLine - 1.0 - below * 1.15 + dy * 0.4));
            if (k.a * 0.72 * (1.0 - smoothstep(4.0, 46.0, below)) > threshold) c = mix(k.rgb, c, 0.3);
        }

        // Sea sparkle: plankton that lights up where the water is disturbed.
        // Each scene pixel is its own cell and flickers on its own.
        float cell = hash(p + floor(uTime * 7.0) * 0.37);
        float spark = water.g * ${GLOW_STEPS}.4 * (0.3 + cell * cell * 1.1);
        int g = int(floor(spark + threshold)) - 1;
        if (g >= 0) c = uGlow[min(g, ${GLOW_STEPS - 1})];
    }

    vec2 k = p - uKorbBox.xy;
    if (k.y < uKorbLine) {
        vec4 korb = texel(uKorb, k);
        if (korb.a > 0.5) c = korb.rgb;
    }

    float up = uSize.y - p.y;
    if (up <= uReedHeight) {
        float bend = up / uReedHeight;
        float sway = (sin(uTime * 0.9 + p.x * 0.021) + sin(uTime * 0.53 + p.x * 0.05) * 0.6) * bend * bend * 5.0;
        if (texel(uReeds, vec2(p.x + sway, uReedHeight - up)).a > 0.5) c = uGround;
    }

    color = vec4(c, 1.0);
}`;
