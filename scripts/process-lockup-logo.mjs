/**
 * Build the header/footer lockup from the black-canvas JPEG:
 * gold jade disc (stencil — carved black is the canvas, so it becomes
 * transparent), dark English, gold Chinese.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const input = resolve(root, "scripts/sources/tcf-logo-lockup.jpg");
const pngOut = resolve(root, "public/assets/tcf-logo.png");
const previewOut = resolve(root, "tmp-preview/tcf-logo-on-ivory.png");

const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({
  resolveWithObject: true
});
const { width, height } = info;
const pixels = new Uint8ClampedArray(data);

const WORDMARK_Y = 400;
const DISC_GOLD = [161, 135, 108];
const CHINESE_GOLD = [161, 135, 108];
const HOLE_SEEDS = [
  [511, 185],
  [511, 165],
  [511, 205],
  [491, 185],
  [531, 185]
];

function dist2(i) {
  const r = pixels[i];
  const g = pixels[i + 1];
  const b = pixels[i + 2];
  return r * r + g * g + b * b;
}

function luma(i) {
  return 0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2];
}

function isGold(i) {
  const r = pixels[i];
  const g = pixels[i + 1];
  const b = pixels[i + 2];
  return r > 80 && g > 55 && b > 35 && r >= g - 4 && r + g + b > 180;
}

const qx = new Int32Array(width * height);
const qy = new Int32Array(width * height);
const seen = new Uint8Array(width * height);
let head = 0;
let tail = 0;

function enqueue(x, y) {
  if (x < 0 || y < 0 || x >= width || y >= height) return;
  const idx = y * width + x;
  if (seen[idx]) return;
  if (!isFloodable(idx * 4)) return;
  seen[idx] = 1;
  qx[tail] = x;
  qy[tail] = y;
  tail++;
}

function isFloodable(i) {
  return dist2(i) <= 40;
}

for (let x = 0; x < width; x++) {
  enqueue(x, 0);
  enqueue(x, height - 1);
}
for (let y = 0; y < height; y++) {
  enqueue(0, y);
  enqueue(width - 1, y);
}
for (const [x, y] of HOLE_SEEDS) enqueue(x, y);

while (head < tail) {
  const x = qx[head];
  const y = qy[head];
  head++;
  pixels[(y * width + x) * 4 + 3] = 0;
  enqueue(x + 1, y);
  enqueue(x - 1, y);
  enqueue(x, y + 1);
  enqueue(x, y - 1);
}

for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 4;
    if (pixels[i + 3] < 8) continue;

    if (y < WORDMARK_Y) {
      if (isGold(i)) continue;
      // Carved lines were the black canvas showing through the gold.
      pixels[i + 3] = 0;
      continue;
    }

    const yLuma = luma(i);
    // Letter counters / leftover canvas. English ink sits around luma 6.
    if (yLuma < 3) {
      pixels[i + 3] = 0;
      continue;
    }

    // Chinese is a bit lighter than English and should match the jade gold.
    if (yLuma >= 16) {
      pixels[i] = CHINESE_GOLD[0];
      pixels[i + 1] = CHINESE_GOLD[1];
      pixels[i + 2] = CHINESE_GOLD[2];
      continue;
    }

    // English: keep burgundy, lift crushed JPEG values so it reads on ivory.
    const lift = 3.4;
    pixels[i] = Math.min(255, Math.round(pixels[i] * lift));
    pixels[i + 1] = Math.min(255, Math.round(pixels[i + 1] * lift));
    pixels[i + 2] = Math.min(255, Math.round(pixels[i + 2] * lift));
  }
}

let minX = width;
let minY = height;
let maxX = 0;
let maxY = 0;
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    if (pixels[(y * width + x) * 4 + 3] < 12) continue;
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
}

const pad = 12;
minX = Math.max(0, minX - pad);
minY = Math.max(0, minY - pad);
maxX = Math.min(width - 1, maxX + pad);
maxY = Math.min(height - 1, maxY + pad);
const cropW = maxX - minX + 1;
const cropH = maxY - minY + 1;

const cropped = Buffer.alloc(cropW * cropH * 4);
for (let y = 0; y < cropH; y++) {
  const srcStart = ((minY + y) * width + minX) * 4;
  cropped.set(pixels.subarray(srcStart, srcStart + cropW * 4), y * cropW * 4);
}

mkdirSync(dirname(pngOut), { recursive: true });
mkdirSync(dirname(previewOut), { recursive: true });

const png = await sharp(cropped, {
  raw: { width: cropW, height: cropH, channels: 4 }
})
  .png({ compressionLevel: 9 })
  .toBuffer();

writeFileSync(pngOut, png);

await sharp({
  create: {
    width: cropW,
    height: cropH,
    channels: 3,
    background: { r: 251, g: 250, b: 245 }
  }
})
  .composite([{ input: png, blend: "over" }])
  .png()
  .toFile(previewOut);

console.log("source bbox", { minX, minY, maxX, maxY, cropW, cropH });
console.log("wrote", pngOut, `(${png.length} bytes)`);
console.log("preview", previewOut);
