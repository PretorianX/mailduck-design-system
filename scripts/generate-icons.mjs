#!/usr/bin/env node
/**
 * Generates PNG app icons from the master SVG.
 * Requires: npm install --save-dev sharp
 * Usage:    node scripts/generate-icons.mjs
 */
import { readFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const publicDir = join(root, 'public');
const svgPath = join(publicDir, 'logo-512.png');
const svg = readFileSync(svgPath);

const sizes = [
  { name: 'favicon.png', size: 32 },
  { name: 'favicon-16x16.png', size: 16 },
  { name: 'favicon-32x32.png', size: 32 },
  { name: 'apple-touch-icon.png', size: 180 },
  { name: 'icon-192.png', size: 192 },
  { name: 'icon-512.png', size: 512 },
  { name: 'master.png', size: 512 },
];

mkdirSync(publicDir, { recursive: true });

for (const { name, size } of sizes) {
  await sharp(svg).resize(size, size).png().toFile(join(publicDir, name));
  console.log(`✓ ${name} (${size}×${size})`);
}

console.log('\nAll icons generated in public/');
