/**
 * Header/footer lockup from the black-canvas JPEG.
 * Keep the original jade illustration: champagne fill + dark carved ink.
 * Knock out only the outer canvas and the bi-disc hole.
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
const CX = 511.5;
const CY = 189.5;
const HOLE_R = 84;
const OUTER_R = 203;
const FILL = [205, 178, 142];
const LINE_INK = [42, 32, 26];
const CHINESE_GOLD = [205, 178, 142];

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
  if (y < WORDMARK_Y && Math.hypot(x - CX, y - CY) <= HOLE_R + 8) return;
  const idx = y * width + x;
  if (seen[idx]) return;
  if (isGold(idx * 4)) return;
  if (dist2(idx * 4) > 36) return;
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
    const holeDist = Math.hypot(x - CX, y - CY);

    if (y < WORDMARK_Y && holeDist < HOLE_R) {
      const t = Math.min(1, (HOLE_R - holeDist) / 2.5);
      pixels[i + 3] = Math.round(pixels[i + 3] * (1 - t));
      continue;
    }

    if (y < WORDMARK_Y) {
      if (holeDist > OUTER_R + 1.6) {
        pixels[i + 3] = 0;
        continue;
      }
      if (holeDist > OUTER_R) {
        pixels[i + 3] = Math.round(pixels[i + 3] * ((OUTER_R + 1.6 - holeDist) / 1.6));
      }
    }

    if (pixels[i + 3] < 8) continue;

    if (y < WORDMARK_Y) {
      if (isGold(i)) {
        pixels[i] = FILL[0];
        pixels[i + 1] = FILL[1];
        pixels[i + 2] = FILL[2];
        continue;
      }
      if (luma(i) < 50) {
        pixels[i] = LINE_INK[0];
        pixels[i + 1] = LINE_INK[1];
        pixels[i + 2] = LINE_INK[2];
      }
      continue;
    }

    const yLuma = luma(i);
    if (yLuma < 3) {
      pixels[i + 3] = 0;
      continue;
    }
    if (yLuma >= 16) {
      pixels[i] = CHINESE_GOLD[0];
      pixels[i + 1] = CHINESE_GOLD[1];
      pixels[i + 2] = CHINESE_GOLD[2];
      continue;
    }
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
