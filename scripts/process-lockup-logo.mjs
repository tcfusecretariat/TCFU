/**
 * Knock out the black canvas on the TCF lockup JPEG and write a transparent PNG
 * for the header / footer. Source is a dark-on-black export: jade disc, dark
 * English wordmark, bronze Chinese wordmark.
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

function isFloodable(i) {
  return dist2(i) <= 40;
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
    const d2 = dist2(i);

    if (y >= WORDMARK_Y) {
      if (d2 <= 28) {
        pixels[i + 3] = 0;
        continue;
      }
      if (d2 <= 90) {
        const t = (Math.sqrt(d2) - Math.sqrt(28)) / (Math.sqrt(90) - Math.sqrt(28));
        pixels[i + 3] = Math.min(pixels[i + 3], Math.round(255 * t));
      }
    }
  }
}

function luma(i) {
  return 0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2];
}

function touchesTransparent(x, y) {
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) return true;
      if (pixels[(ny * width + nx) * 4 + 3] < 16) return true;
    }
  }
  return false;
}

// Drop remaining canvas black on the disc rim / hole, then recolor carved
// ink so the jade bi is bronze-on-ivory instead of black-on-ivory.
const BRONZE_LINE = [122, 98, 72];
const WORD_INK = [74, 55, 44];
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 4;
    if (pixels[i + 3] < 16) continue;
    const yLuma = luma(i);
    if (y < WORDMARK_Y && yLuma < 28 && touchesTransparent(x, y)) {
      pixels[i + 3] = 0;
      continue;
    }
    if (yLuma >= 48) continue;
    const target = y < WORDMARK_Y ? BRONZE_LINE : WORD_INK;
    const t = Math.min(1, (48 - yLuma) / 48);
    pixels[i] = Math.round(pixels[i] * (1 - t) + target[0] * t);
    pixels[i + 1] = Math.round(pixels[i + 1] * (1 - t) + target[1] * t);
    pixels[i + 2] = Math.round(pixels[i + 2] * (1 - t) + target[2] * t);
  }
}

for (let pass = 0; pass < 3; pass++) {
  const doomed = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (pixels[i + 3] < 16 || luma(i) > 32) continue;
      let open = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) {
            open++;
            continue;
          }
          if (pixels[(ny * width + nx) * 4 + 3] < 16) open++;
        }
      }
      if (open >= 3) doomed.push(i);
    }
  }
  for (const i of doomed) pixels[i + 3] = 0;
}

const visited = new Uint8Array(width * height);
head = 0;
tail = 0;

for (let y = WORDMARK_Y; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const idx = y * width + x;
    if (visited[idx] || pixels[idx * 4 + 3] < 16) continue;

    head = 0;
    tail = 0;
    qx[tail] = x;
    qy[tail] = y;
    tail++;
    visited[idx] = 1;
    const blob = [];

    while (head < tail) {
      const cx = qx[head];
      const cy = qy[head];
      head++;
      blob.push(cy * width + cx);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || ny < 0 || nx >= width || ny >= height || ny < WORDMARK_Y) continue;
          const nidx = ny * width + nx;
          if (visited[nidx] || pixels[nidx * 4 + 3] < 16) continue;
          visited[nidx] = 1;
          qx[tail] = nx;
          qy[tail] = ny;
          tail++;
        }
      }
    }

    if (blob.length < 18) {
      for (const p of blob) pixels[p * 4 + 3] = 0;
    }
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

const ivory = { r: 251, g: 250, b: 245 };
await sharp({
  create: { width: cropW, height: cropH, channels: 3, background: ivory }
})
  .composite([{ input: png, blend: "over" }])
  .png()
  .toFile(previewOut);

console.log("source bbox", { minX, minY, maxX, maxY, cropW, cropH });
console.log("wrote", pngOut, `(${png.length} bytes)`);
console.log("preview", previewOut);
