#!/usr/bin/env node
/*
 * Generates build/og-image.png (1200x630 social share banner) at build time.
 *
 * Why at build time: binary files cannot be pushed through the connector
 * used to update this repo, so — like scripts/generate-icons.js — the
 * banner is rasterised in `postbuild` with only Node built-ins. Font glyph
 * outlines and the profile photo are embedded as text in
 * scripts/og-assets.js. Usage: node scripts/generate-og-image.js [out-dir]
 */
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const assets = require("./og-assets");

const outDir = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(__dirname, "..", "build");

const W = 1200;
const H = 630;
const SS = 2; // supersampling for anti-aliasing
const CW = W * SS;
const CH = H * SS;
const pixels = new Uint8ClampedArray(CW * CH * 4);

function blend(x, y, r, g, b, a) {
  if (x < 0 || y < 0 || x >= CW || y >= CH || a <= 0) return;
  const i = (y * CW + x) * 4;
  const inv = 1 - a;
  pixels[i] = r * a + pixels[i] * inv;
  pixels[i + 1] = g * a + pixels[i + 1] * inv;
  pixels[i + 2] = b * a + pixels[i + 2] * inv;
  pixels[i + 3] = 255;
}

// --- background: navy -> blue diagonal gradient + soft circles -------------
const BG_FROM = [11, 18, 32]; // #0b1220
const BG_TO = [30, 58, 138]; // #1e3a8a
for (let y = 0; y < CH; y += 1) {
  for (let x = 0; x < CW; x += 1) {
    const t = (x / CW) * 0.65 + (y / CH) * 0.35;
    const i = (y * CW + x) * 4;
    pixels[i] = BG_FROM[0] + (BG_TO[0] - BG_FROM[0]) * t;
    pixels[i + 1] = BG_FROM[1] + (BG_TO[1] - BG_FROM[1]) * t;
    pixels[i + 2] = BG_FROM[2] + (BG_TO[2] - BG_FROM[2]) * t;
    pixels[i + 3] = 255;
  }
}
function circle(cx, cy, radius, rgb, alpha) {
  const x0 = Math.max(0, Math.floor((cx - radius) * SS));
  const x1 = Math.min(CW, Math.ceil((cx + radius) * SS));
  const y0 = Math.max(0, Math.floor((cy - radius) * SS));
  const y1 = Math.min(CH, Math.ceil((cy + radius) * SS));
  for (let y = y0; y < y1; y += 1) {
    for (let x = x0; x < x1; x += 1) {
      const dx = x / SS - cx;
      const dy = y / SS - cy;
      const d = Math.hypot(dx, dy);
      if (d < radius) {
        const fall = 1 - d / radius;
        blend(x, y, rgb[0], rgb[1], rgb[2], alpha * fall * fall);
      }
    }
  }
}
circle(1120, 40, 340, [6, 182, 212], 0.35);
circle(60, 640, 300, [37, 99, 235], 0.4);

// --- shapes ------------------------------------------------------------------
function roundedRect(x, y, w, h, r, rgb, alpha = 1) {
  const x0 = Math.floor(x * SS);
  const x1 = Math.ceil((x + w) * SS);
  const y0 = Math.floor(y * SS);
  const y1 = Math.ceil((y + h) * SS);
  for (let py = y0; py < y1; py += 1) {
    for (let px = x0; px < x1; px += 1) {
      const ux = px / SS;
      const uy = py / SS;
      const qx = Math.abs(ux - (x + w / 2)) - (w / 2 - r);
      const qy = Math.abs(uy - (y + h / 2)) - (h / 2 - r);
      const d =
        Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) +
        Math.min(Math.max(qx, qy), 0) -
        r;
      if (d <= 0) blend(px, py, rgb[0], rgb[1], rgb[2], alpha);
    }
  }
}
function dot(cx, cy, r, rgb) {
  circle(cx, cy, r, rgb, 1);
  // solid core (circle() fades at the edge)
  const x0 = Math.floor((cx - r) * SS);
  const x1 = Math.ceil((cx + r) * SS);
  const y0 = Math.floor((cy - r) * SS);
  const y1 = Math.ceil((cy + r) * SS);
  for (let y = y0; y < y1; y += 1) {
    for (let x = x0; x < x1; x += 1) {
      if (Math.hypot(x / SS - cx, y / SS - cy) <= r) {
        blend(x, y, rgb[0], rgb[1], rgb[2], 1);
      }
    }
  }
}

// --- text (embedded glyph outlines, even-odd scanline fill) ------------------
function textWidth(text, weight, size) {
  const font = assets.fonts[weight];
  let w = 0;
  for (const ch of text) {
    const glyph = font.glyphs[ch];
    if (!glyph) throw new Error(`og-image: no glyph for ${JSON.stringify(ch)}`);
    w += glyph.a;
  }
  return (w / font.upm) * size;
}
function drawGlyph(ch, weight, size, originX, baselineY, rgb) {
  const font = assets.fonts[weight];
  const glyph = font.glyphs[ch];
  const scale = size / font.upm;
  const contours = glyph.c.map((contour) =>
    contour.map(([gx, gy]) => [originX + gx * scale, baselineY - gy * scale]),
  );
  let minY = Infinity;
  let maxY = -Infinity;
  for (const contour of contours) {
    for (const [, y] of contour) {
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
  }
  if (!Number.isFinite(minY)) return;
  const y0 = Math.max(0, Math.floor(minY * SS));
  const y1 = Math.min(CH, Math.ceil(maxY * SS));
  for (let py = y0; py < y1; py += 1) {
    const uy = (py + 0.5) / SS;
    const crossings = [];
    for (const contour of contours) {
      for (let i = 0; i < contour.length; i += 1) {
        const [ax, ay] = contour[i];
        const [bx, by] = contour[(i + 1) % contour.length];
        if (ay === by) continue;
        if ((uy >= ay && uy < by) || (uy >= by && uy < ay)) {
          crossings.push(ax + ((uy - ay) / (by - ay)) * (bx - ax));
        }
      }
    }
    crossings.sort((a, b) => a - b);
    for (let i = 0; i + 1 < crossings.length; i += 2) {
      const x0 = Math.max(0, Math.floor(crossings[i] * SS));
      const x1 = Math.min(CW, Math.ceil(crossings[i + 1] * SS));
      for (let px = x0; px < x1; px += 1) {
        blend(px, py, rgb[0], rgb[1], rgb[2], 1);
      }
    }
  }
}
function drawText(text, weight, size, x, baselineY, rgb) {
  const font = assets.fonts[weight];
  let cursor = x;
  for (const ch of text) {
    drawGlyph(ch, weight, size, cursor, baselineY, rgb);
    cursor += (font.glyphs[ch].a / font.upm) * size;
  }
  return cursor - x;
}

// --- photo (360x360 palette image, rounded corners, gradient frame) ---------
function drawPhoto(x, y, size, radius) {
  const raw = zlib.inflateSync(Buffer.from(assets.photo.data, "base64"));
  const palette = raw.subarray(0, 256 * 3);
  const indices = raw.subarray(256 * 3);
  const src = assets.photo.size;
  // gradient frame behind, offset down-right
  roundedRect(x + 10, y + 12, size, size, radius, [37, 99, 235], 0.85);
  roundedRect(x - 4, y - 4, size + 8, size + 8, radius + 4, [56, 189, 248], 1);
  const x0 = Math.floor(x * SS);
  const x1 = Math.ceil((x + size) * SS);
  const y0 = Math.floor(y * SS);
  const y1 = Math.ceil((y + size) * SS);
  for (let py = y0; py < y1; py += 1) {
    for (let px = x0; px < x1; px += 1) {
      const ux = px / SS;
      const uy = py / SS;
      const qx = Math.abs(ux - (x + size / 2)) - (size / 2 - radius);
      const qy = Math.abs(uy - (y + size / 2)) - (size / 2 - radius);
      const d =
        Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) +
        Math.min(Math.max(qx, qy), 0) -
        radius;
      if (d > 0) continue;
      const sx = Math.min(src - 1, Math.floor(((ux - x) / size) * src));
      const sy = Math.min(src - 1, Math.floor(((uy - y) / size) * src));
      const idx = indices[sy * src + sx] * 3;
      blend(px, py, palette[idx], palette[idx + 1], palette[idx + 2], 1);
    }
  }
}

// --- layout --------------------------------------------------------------------
const WHITE = [255, 255, 255];
const CYAN = [56, 189, 248];
const SLATE = [203, 213, 225];
const MUTED = [148, 163, 184];
const LEFT = 72;

// availability badge
const badgeText = "Open to new opportunities";
const badgeW = textWidth(badgeText, "regular", 21) + 58;
roundedRect(LEFT, 76, badgeW, 42, 21, [15, 23, 42], 0.65);
dot(LEFT + 26, 97, 7, [34, 197, 94]);
drawText(badgeText, "regular", 21, LEFT + 44, 104, SLATE);

// name (auto-fit to the left column)
let nameSize = 64;
while (textWidth("Sohrab Alam Ansari", "bold", nameSize) > 690) nameSize -= 2;
drawText("Sohrab Alam Ansari", "bold", nameSize, LEFT, 208, WHITE);

// role
drawText("Technical Lead &", "bold", 40, LEFT, 272, CYAN);
drawText("Full Stack Developer", "bold", 40, LEFT, 324, CYAN);

// tech line with dot separators
const techs = ["React", "Angular", "Node.js", "PostgreSQL", "TypeScript"];
let techX = LEFT;
for (let i = 0; i < techs.length; i += 1) {
  techX += drawText(techs[i], "regular", 25, techX, 386, SLATE);
  if (i < techs.length - 1) {
    dot(techX + 13, 377, 3.5, CYAN);
    techX += 27;
  }
}

// location
drawText("Ahmedabad, Gujarat, India", "regular", 24, LEFT, 436, MUTED);

// url pill
const urlText = "ansarishohrab.github.io";
const urlW = textWidth(urlText, "regular", 24) + 48;
roundedRect(LEFT, 478, urlW, 48, 24, [37, 99, 235], 1);
drawText(urlText, "regular", 24, LEFT + 24, 510, WHITE);

// photo on the right
drawPhoto(800, 135, 340, 30);

// --- downscale + PNG encode ----------------------------------------------------
const out = Buffer.alloc(W * H * 4);
for (let y = 0; y < H; y += 1) {
  for (let x = 0; x < W; x += 1) {
    let r = 0;
    let g = 0;
    let b = 0;
    for (let dy = 0; dy < SS; dy += 1) {
      for (let dx = 0; dx < SS; dx += 1) {
        const i = ((y * SS + dy) * CW + (x * SS + dx)) * 4;
        r += pixels[i];
        g += pixels[i + 1];
        b += pixels[i + 2];
      }
    }
    const o = (y * W + x) * 4;
    out[o] = r / (SS * SS);
    out[o + 1] = g / (SS * SS);
    out[o + 2] = b / (SS * SS);
    out[o + 3] = 255;
  }
}

const crcTable = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();
function crc32(buffer) {
  let c = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) {
    c = crcTable[(c ^ buffer[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}
function pngChunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8;
ihdr[9] = 6;
const raw = Buffer.alloc(H * (W * 4 + 1));
for (let y = 0; y < H; y += 1) {
  raw[y * (W * 4 + 1)] = 0;
  out.copy(raw, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4);
}
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  pngChunk("IHDR", ihdr),
  pngChunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
  pngChunk("IEND", Buffer.alloc(0)),
]);

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "og-image.png"), png);
console.log(`generate-og-image: wrote og-image.png (${png.length} bytes)`);
