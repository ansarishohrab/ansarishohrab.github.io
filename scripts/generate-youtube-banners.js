#!/usr/bin/env node
/*
 * Writes build/images/youtube/*.jpg (960x540 channel banners) at build time.
 * The JPEGs are embedded as base64 text in scripts/youtube-banner-assets.js
 * because binary files cannot be pushed through the connector used to
 * update this repo — same pattern as scripts/generate-og-image.js.
 * Usage: node scripts/generate-youtube-banners.js [out-dir]
 */
const fs = require("fs");
const path = require("path");
const banners = require("./youtube-banner-assets");

const outDir = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(__dirname, "..", "build", "images", "youtube");

fs.mkdirSync(outDir, { recursive: true });
for (const [name, base64] of Object.entries(banners)) {
  const file = path.join(outDir, name);
  fs.writeFileSync(file, Buffer.from(base64, "base64"));
  console.log(`generate-youtube-banners: wrote ${name}`);
}
