#!/usr/bin/env node
'use strict';

/**
 * Generates the branded sample news cover (seed/sample-news-cover.png) with no
 * external dependencies. Run: node scripts/generate-sample-cover.js
 */
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const W = 1200;
const H = 750;
const pixels = new Float32Array(W * H * 3);

function clamp(value, min = 0, max = 1) {
    return Math.max(min, Math.min(max, value));
}

function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0));
    return t * t * (3 - 2 * t);
}

function mix(a, b, t) {
    return a + (b - a) * t;
}

function blendPixel(index, r, g, b, alpha) {
    if (alpha <= 0) return;
    const a = clamp(alpha);
    pixels[index] = mix(pixels[index], r, a);
    pixels[index + 1] = mix(pixels[index + 1], g, a);
    pixels[index + 2] = mix(pixels[index + 2], b, a);
}

function paint(fn) {
    for (let y = 0; y < H; y += 1) {
        for (let x = 0; x < W; x += 1) {
            const result = fn(x + 0.5, y + 0.5);
            if (!result) continue;
            blendPixel((y * W + x) * 3, result[0], result[1], result[2], result[3]);
        }
    }
}

function rotatePoint(x, y, cx, cy, angle) {
    const dx = x - cx;
    const dy = y - cy;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return [dx * cos + dy * sin, -dx * sin + dy * cos];
}

function sdRoundedRect(x, y, halfW, halfH, radius) {
    const qx = Math.abs(x) - (halfW - radius);
    const qy = Math.abs(y) - (halfH - radius);
    const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
    const inside = Math.min(Math.max(qx, qy), 0);
    return outside + inside - radius;
}

function sdCircle(x, y, r) {
    return Math.hypot(x, y) - r;
}

function sdEllipseStroke(x, y, rx, ry, thickness) {
    // Approximate stroke width around an ellipse by scaling the implicit form.
    const value = Math.hypot(x / rx, y / ry);
    if (value === 0) return -Math.min(rx, ry);
    const gradient = Math.hypot(x / (rx * rx), y / (ry * ry)) / value;
    const distance = (value - 1) / (gradient || 1e-6);
    return Math.abs(distance) - thickness * 0.5;
}

function lineAlpha(distance, feather = 1.1) {
    return 1 - smoothstep(-feather, feather, distance);
}

/* ------------------------------ Background ------------------------------ */

paint((x, y) => {
    const t = clamp((x / W) * 0.55 + (y / H) * 0.45);
    let r = mix(214, 136, t);
    let g = mix(22, 0, t);
    let b = mix(25, 0, t);

    // Soft light glow top-right
    const glow = Math.hypot(x - 1010, y - 90);
    const glowAlpha = clamp(1 - glow / 560) ** 2 * 0.22;
    r = mix(r, 255, glowAlpha);
    g = mix(g, 170, glowAlpha);
    b = mix(b, 150, glowAlpha);

    // Vignette bottom-left
    const vignette = clamp((Math.hypot(x - 150, y - 680) - 380) / 520);
    r = mix(r, 80, vignette * 0.32);
    g = mix(g, 0, vignette * 0.32);
    b = mix(b, 0, vignette * 0.32);

    return [r, g, b, 1];
});

// Subtle concentric rings, top-left
for (const radius of [150, 230, 310, 390, 470]) {
    paint((x, y) => {
        const d = Math.abs(Math.hypot(x - 70, y - 30) - radius) - 1.4;
        const a = lineAlpha(d, 1.2) * 0.085;
        return a > 0.002 ? [255, 255, 255, a] : null;
    });
}

// Large decorative circle outline bottom-right
for (const radius of [170, 260, 350]) {
    paint((x, y) => {
        const d = Math.abs(Math.hypot(x - 1110, y - 720) - radius) - 1.6;
        const a = lineAlpha(d, 1.2) * 0.11;
        return a > 0.002 ? [255, 255, 255, a] : null;
    });
}

// Dotted texture accents
const dotRows = 7;
for (let row = 0; row < dotRows; row += 1) {
    for (let col = 0; col < 13; col += 1) {
        const cx = 62 + col * 27;
        const cy = 560 + row * 21;
        if (Math.hypot(cx - 300, cy - 640) < 170) continue;
        if (cx > 360) continue;
        paint((x, y) => {
            const d = sdCircle(x - cx, y - cy, 2.1);
            const a = lineAlpha(d, 0.8) * 0.22;
            return a > 0.002 ? [255, 225, 220, a] : null;
        });
    }
}

/* ------------------------------ Flight path ------------------------------ */

const start = { x: 95, y: 545 };
const control = { x: 470, y: 680 };
const end = { x: 1085, y: 185 };

function bezier(t) {
    const mt = 1 - t;
    return {
        x: mt * mt * start.x + 2 * mt * t * control.x + t * t * end.x,
        y: mt * mt * start.y + 2 * mt * t * control.y + t * t * end.y,
    };
}

function paintDot(cx, cy, r, color, opacity) {
    paint((x, y) => {
        const d = sdCircle(x - cx, y - cy, r);
        const a = lineAlpha(d, 0.9) * opacity;
        return a > 0.002 ? [color[0], color[1], color[2], a] : null;
    });
}

for (let i = 0; i < 54; i += 1) {
    if (i % 2 === 1) continue;
    const t = 0.045 + (i / 54) * 0.88;
    const p = bezier(t);
    const fade = Math.sin(clamp((t - 0.03) / 0.94) * Math.PI * 0.85 + 0.25);
    paintDot(p.x, p.y, 3.2, [255, 255, 255], 0.42 * clamp(fade));
}

// Ending marker ring
{
    const p = bezier(0.955);
    paint((x, y) => {
        const d = Math.abs(sdCircle(x - p.x, y - p.y, 10)) - 2;
        const a = lineAlpha(d, 1) * 0.62;
        return a > 0.002 ? [255, 255, 255, a] : null;
    });
}

/* ------------------------------ Boarding pass ------------------------------ */

const pass = { cx: 415, cy: 300, angle: (9 * Math.PI) / 180, halfW: 155, halfH: 92, radius: 22 };
paint((x, y) => {
    const [lx, ly] = rotatePoint(x, y, pass.cx, pass.cy, pass.angle);
    const d = sdRoundedRect(lx, ly - 6, pass.halfW, pass.halfH, pass.radius);
    const a = lineAlpha(d, 1.2) * 0.16;
    return a > 0.002 ? [255, 255, 255, a] : null;
});
paint((x, y) => {
    const [lx, ly] = rotatePoint(x, y, pass.cx, pass.cy, pass.angle);
    // card outline
    const d = Math.abs(sdRoundedRect(lx, ly - 6, pass.halfW, pass.halfH, pass.radius)) - 1.2;
    const outline = lineAlpha(d, 1) * 0.34;
    if (outline > 0.002) return [255, 255, 255, outline];
    // route line + dots
    const lineDist = Math.abs(ly - 22) - 1.2;
    if (Math.abs(lx) < 95) {
        const line = lineAlpha(lineDist, 0.9) * 0.55;
        if (line > 0.002) return [255, 255, 255, line];
    }
    for (const dotX of [-104, 104]) {
        const dd = sdCircle(lx - dotX, ly - 22, 6) - 1;
        if (dd < 1) {
            const a = lineAlpha(dd, 0.9) * 0.8;
            if (a > 0.002) return [255, 255, 255, a];
        }
    }
    for (const [bx, bw] of [[-66, 58], [-66, 38], [4, 62]]) {
        if (ly > -44 && ly < -34) {
            const barD = sdRoundedRect(lx - bx, ly + 39, bw, 4.5, 4.5);
            const a = lineAlpha(barD, 0.9) * 0.38;
            if (a > 0.002) return [255, 255, 255, a];
        }
    }
    return null;
});

/* ------------------------------ Passports stack ------------------------------ */

const passport = { cx: 790, cy: 392, angle: (-9 * Math.PI) / 180 };
const halfW = 168;
const halfH = 228;

// Shadow under passport
paint((x, y) => {
    const [lx, ly] = rotatePoint(x, y, 805, 418, passport.angle);
    const d = sdRoundedRect(lx, ly, halfW + 8, halfH + 8, 38);
    const a = (1 - smoothstep(-40, 38, d)) * 0.38;
    return a > 0.002 ? [40, 0, 0, a] : null;
});

// Second booklet behind, offset left/down
paint((x, y) => {
    const [lx, ly] = rotatePoint(x, y, passport.cx - 28, passport.cy + 22, passport.angle + 0.04);
    const d = sdRoundedRect(lx, ly, halfW - 6, halfH - 4, 30);
    const a = lineAlpha(d, 1.1) * 0.9;
    if (a <= 0.002) return null;
    const stripe = 0.9 + 0.1 * Math.sin((ly + 220) / 26);
    return [124 + 10 * stripe, 4, 8, a];
});
paint((x, y) => {
    const [lx, ly] = rotatePoint(x, y, passport.cx - 28, passport.cy + 22, passport.angle + 0.04);
    const d = Math.abs(sdRoundedRect(lx, ly, halfW - 6, halfH - 4, 30)) - 1.3;
    const a = lineAlpha(d, 1) * 0.35;
    return a > 0.002 ? [255, 210, 200, a] : null;
});

// Main passport booklet
paint((x, y) => {
    const [lx, ly] = rotatePoint(x, y, passport.cx, passport.cy, passport.angle);
    const d = sdRoundedRect(lx, ly, halfW, halfH, 32);
    const a = lineAlpha(d, 1.1);
    if (a <= 0.002) return null;
    const shade = clamp((ly + halfH) / (halfH * 2));
    const r = mix(255, 246, shade);
    const g = mix(252, 236, shade);
    const b = mix(249, 230, shade);
    return [r, g, b, a];
});

// Spine shading on the left edge
paint((x, y) => {
    const [lx, ly] = rotatePoint(x, y, passport.cx, passport.cy, passport.angle);
    const d = sdRoundedRect(lx, ly, halfW, halfH, 32);
    if (d > 0) return null;
    const edge = 1 - smoothstep(-44, 0, lx + halfW);
    const a = edge * 0.16;
    return a > 0.002 ? [150, 30, 30, a] : null;
});

// Inner border
paint((x, y) => {
    const [lx, ly] = rotatePoint(x, y, passport.cx, passport.cy, passport.angle);
    const d = Math.abs(sdRoundedRect(lx, ly, halfW - 17, halfH - 17, 21)) - 1.6;
    const a = lineAlpha(d, 1) * 0.42;
    return a > 0.002 ? [195, 0, 0, a] : null;
});

// Emblem: globe ring + meridians + parallels
const emblemY = -72;
paint((x, y) => {
    const [lx, ly] = rotatePoint(x, y, passport.cx, passport.cy, passport.angle);
    const gy = ly - emblemY;
    const ring = Math.abs(sdCircle(lx, gy, 62)) - 2.6;
    const lat1 = Math.cos((22 * Math.PI) / 180);
    const lat2 = Math.cos((45 * Math.PI) / 180);
    const parallels = Math.min(
        sdEllipseStroke(lx, gy + 22, 58, 10, 2.4),
        sdEllipseStroke(lx, gy - 22, 58, 10, 2.4),
        sdEllipseStroke(lx, gy + 42, 45, 7, 2.2),
        sdEllipseStroke(lx, gy - 42, 45, 7, 2.2),
    );
    const meridian1 = sdEllipseStroke(lx, gy, 58 * lat1, 62, 2.4);
    const meridian2 = sdEllipseStroke(lx, gy, 58 * lat2, 62, 2.2);
    const d = Math.min(ring, parallels, meridian1, meridian2);
    const a = lineAlpha(d, 1) * 0.9;
    if (a > 0.002) return [195, 0, 0, a];
    // small dots on equator
    const dots = Math.min(
        sdCircle(lx, gy, 3.2),
        sdCircle(lx - 30, gy, 2.2),
        sdCircle(lx + 30, gy, 2.2),
    );
    const da = lineAlpha(dots, 0.9) * 0.8;
    return da > 0.002 ? [195, 0, 0, da] : null;
});

// Passport title bars (abstract typography)
for (const [barY, barW, opacity] of [[48, 96, 0.72], [70, 70, 0.5]]) {
    paint((x, y) => {
        const [lx, ly] = rotatePoint(x, y, passport.cx, passport.cy, passport.angle);
        const barD = sdRoundedRect(lx, ly - barY, barW, 5, 5);
        const a = lineAlpha(barD, 1) * opacity;
        return a > 0.002 ? [195, 0, 0, a] : null;
    });
}

// Machine-readable zone blocks
for (let row = 0; row < 2; row += 1) {
    const baseY = 134 + row * 20;
    for (let col = 0; col < 17; col += 1) {
        const blockOn = row === 0 ? col < 13 : col % 4 !== 3;
        if (!blockOn) continue;
        const bx = -114 + col * 14;
        const bw = col === 0 || col === 5 ? 11 : 8;
        paint((x, y) => {
            const [lx, ly] = rotatePoint(x, y, passport.cx, passport.cy, passport.angle);
            const d = sdRoundedRect(lx - bx, ly - baseY, bw / 2, 4, 2);
            const a = lineAlpha(d, 0.9) * 0.3;
            return a > 0.002 ? [60, 16, 16, a] : null;
        });
    }
}

/* ------------------------------ Airplane ------------------------------ */

const planePos = { x: 1030, y: 235 };
const planeAngle = (-0.62 * Math.PI) / 180 + Math.atan2(
    end.y - control.y,
    end.x - control.x,
);
const planePoints = [
    [58, 0], [22, -9], [6, -40], [-4, -40], [0, -9], [-30, -8], [-42, -24], [-50, -24],
    [-43, 0], [-50, 24], [-42, 24], [-30, 8], [0, 9], [-4, 40], [6, 40], [22, 9],
];

function pointInPolygon(points, x, y) {
    let inside = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
        const xi = points[i][0];
        const yi = points[i][1];
        const xj = points[j][0];
        const yj = points[j][1];
        const intersects = ((yi > y) !== (yj > y))
            && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-9) + xi);
        if (intersects) inside = !inside;
    }
    return inside;
}

paint((x, y) => {
    const [lx, ly] = rotatePoint(x, y, planePos.x, planePos.y, planeAngle);
    const scale = 1.02;
    const px = lx / scale;
    const py = ly / scale;
    if (Math.abs(px) > 68 || Math.abs(py) > 50) return null;
    let hits = 0;
    for (let sy = 0; sy < 2; sy += 1) {
        for (let sx = 0; sx < 2; sx += 1) {
            const sampleX = px + (sx - 0.5) * 0.8;
            const sampleY = py + (sy - 0.5) * 0.8;
            if (pointInPolygon(planePoints, sampleX, sampleY)) hits += 1;
        }
    }
    if (!hits) return null;
    return [255, 255, 255, (hits / 4) * 0.92];
});

// Small sparkle dots around airplane / top right
for (const [sx, sy, radius, opacity] of [
    [1110, 150, 3, 0.55], [1140, 190, 2, 0.35], [995, 140, 2.4, 0.45],
    [880, 105, 2, 0.35], [1075, 95, 3.4, 0.4],
]) {
    paintDot(sx, sy, radius, [255, 255, 255], opacity);
}

/* ------------------------------ Encode PNG ------------------------------ */

function crc32(buffer) {
    let crc = 0xffffffff;
    for (let i = 0; i < buffer.length; i += 1) {
        crc ^= buffer[i];
        for (let k = 0; k < 8; k += 1) {
            crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
        }
    }
    return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
    const typeBuffer = Buffer.from(type, 'ascii');
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length, 0);
    const crcBuffer = Buffer.alloc(4);
    crcBuffer.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0);
    return Buffer.concat([length, typeBuffer, data, crcBuffer]);
}

const raw = Buffer.alloc((W * 3 + 1) * H);
for (let y = 0; y < H; y += 1) {
    const rowStart = y * (W * 3 + 1);
    raw[rowStart] = 0;
    for (let x = 0; x < W; x += 1) {
        const index = (y * W + x) * 3;
        const out = rowStart + 1 + x * 3;
        raw[out] = Math.round(clamp(pixels[index], 0, 255));
        raw[out + 1] = Math.round(clamp(pixels[index + 1], 0, 255));
        raw[out + 2] = Math.round(clamp(pixels[index + 2], 0, 255));
    }
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 2; // RGB
ihdr[10] = 0;
ihdr[11] = 0;
ihdr[12] = 0;

const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
]);

const target = path.join(__dirname, '..', 'seed', 'sample-news-cover.png');
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, png);
console.log(`Generated ${target} (${png.length} bytes, ${W}x${H})`);
