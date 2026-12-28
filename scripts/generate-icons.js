#!/usr/bin/env node
/*
 * Generates the binary site icons (favicon.ico, logo192.png, logo512.png,
 * apple-touch-icon.png) into the build output.
 *
 * Why at build time: the repository's binary icons were still the default
 * Create React App / React logo, and binary files cannot be pushed through
 * the connector used to update this repo. The source of truth is
 * public/favicon.svg (blue gradient rounded square, white "S", matching the
 * nav brand mark); this script rasterises the same design with only Node's
 * built-in zlib, and runs as `postbuild` so the deployed site always ships
 * the new icons. Usage: node scripts/generate-icons.js [output-dir]
 */
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const outDir = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(__dirname, "..", "build");

// --- tiny PNG encoder -------------------------------------------------------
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

function encodePng(size, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // colour type RGBA
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y += 1) {
    raw[y * (size * 4 + 1)] = 0; // filter: none
    rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

// --- icon drawing -----------------------------------------------------------
// Spine of the letter "S" in unit coordinates, smoothed with Catmull-Rom.
const S_POINTS = [
  [0.665, 0.315],
  [0.575, 0.245],
  [0.455, 0.235],
  [0.355, 0.3],
  [0.355, 0.415],
  [0.465, 0.49],
  [0.59, 0.545],
  [0.65, 0.625],
  [0.615, 0.725],
  [0.5, 0.775],
  [0.39, 0.755],
  [0.33, 0.685],
];

function sampleSpine() {
  const pts = [];
  const p = [S_POINTS[0], ...S_POINTS, S_POINTS[S_POINTS.length - 1]];
  for (let i = 1; i < p.length - 2; i += 1) {
    for (let t = 0; t < 1; t += 0.08) {
      const t2 = t * t;
      const t3 = t2 * t;
      const catmull = (a, b, c, d) =>
        0.5 *
        (2 * b +
          (-a + c) * t +
          (2 * a - 5 * b + 4 * c - d) * t2 +
          (-a + 3 * b - 3 * c + d) * t3);
      pts.push([
        catmull(p[i - 1][0], p[i][0], p[i + 1][0], p[i + 2][0]),
        catmull(p[i - 1][1], p[i][1], p[i + 1][1], p[i + 2][1]),
      ]);
    }
  }
  pts.push(S_POINTS[S_POINTS.length - 1]);
  return pts;
}
const SPINE = sampleSpine();
const STROKE_HALF = 0.068; // half of the S stroke width, unit coordinates

const GRADIENT_FROM = [0x25, 0x63, 0xeb]; // #2563eb
const GRADIENT_TO = [0x06, 0xb6, 0xd4]; // #06b6d4

function distanceToSpine(x, y) {
  let best = Infinity;
  for (let i = 0; i < SPINE.length - 1; i += 1) {
    const [ax, ay] = SPINE[i];
    const [bx, by] = SPINE[i + 1];
    const dx = bx - ax;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy || 1e-9;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len2));
    const px = ax + t * dx - x;
    const py = ay + t * dy - y;
    const d = px * px + py * py;
    if (d < best) best = d;
  }
  return Math.sqrt(best);
}

// Signed distance to a rounded square filling the unit box (radius r).
function roundedSquareDistance(x, y, r) {
  const qx = Math.abs(x - 0.5) - (0.5 - r);
  const qy = Math.abs(y - 0.5) - (0.5 - r);
  const ax = Math.max(qx, 0);
  const ay = Math.max(qy, 0);
  return Math.hypot(ax, ay) + Math.min(Math.max(qx, qy), 0) - r;
}

function renderIcon(size, { fullBleed = false } = {}) {
  const rgba = Buffer.alloc(size * size * 4);
  const radius = fullBleed ? 0 : 0.234; // matches favicon.svg rx=15/64
  const aa = 1.2 / size; // anti-aliasing band in unit coordinates
  for (let py = 0; py < size; py += 1) {
    for (let px = 0; px < size; px += 1) {
      const x = (px + 0.5) / size;
      const y = (py + 0.5) / size;
      const shapeAlpha = fullBleed
        ? 1
        : Math.max(0, Math.min(1, 0.5 - roundedSquareDistance(x, y, radius) / aa));
      if (shapeAlpha === 0) continue;
      const t = (x + y) / 2;
      let r = GRADIENT_FROM[0] + (GRADIENT_TO[0] - GRADIENT_FROM[0]) * t;
      let g = GRADIENT_FROM[1] + (GRADIENT_TO[1] - GRADIENT_FROM[1]) * t;
      let b = GRADIENT_FROM[2] + (GRADIENT_TO[2] - GRADIENT_FROM[2]) * t;
      const letterAlpha = Math.max(
        0,
        Math.min(1, 0.5 + (STROKE_HALF - distanceToSpine(x, y)) / aa),
      );
      r += (255 - r) * letterAlpha;
      g += (255 - g) * letterAlpha;
      b += (255 - b) * letterAlpha;
      const i = (py * size + px) * 4;
      rgba[i] = Math.round(r);
      rgba[i + 1] = Math.round(g);
      rgba[i + 2] = Math.round(b);
      rgba[i + 3] = Math.round(255 * shapeAlpha);
    }
  }
  return encodePng(size, rgba);
}

function encodeIco(pngs) {
  // pngs: [{ size, data }] — PNG-compressed ICO entries (supported by all
  // modern browsers).
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(pngs.length, 4);
  let offset = 6 + pngs.length * 16;
  const entries = pngs.map(({ size, data }) => {
    const entry = Buffer.alloc(16);
    entry[0] = size >= 256 ? 0 : size;
    entry[1] = size >= 256 ? 0 : size;
    entry[2] = 0; // palette colours
    entry[3] = 0; // reserved
    entry.writeUInt16LE(1, 4); // colour planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    return entry;
  });
  return Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]);
}

fs.mkdirSync(outDir, { recursive: true });
const files = {
  "favicon.ico": encodeIco(
    [16, 32, 48].map((size) => ({ size, data: renderIcon(size) })),
  ),
  "logo192.png": renderIcon(192),
  "logo512.png": renderIcon(512),
  // iOS masks the corners itself and renders transparency as black, so the
  // apple touch icon is full-bleed.
  "apple-touch-icon.png": renderIcon(180, { fullBleed: true }),
};
for (const [name, data] of Object.entries(files)) {
  fs.writeFileSync(path.join(outDir, name), data);
  console.log(`generate-icons: wrote ${name} (${data.length} bytes)`);
}
