'use strict';
// Запуск з кореня фронтенду (~/projects/wilena):
//   npm i -D sharp
//   node optimize-images.js                      # показує, що змінить (нічого не пише)
//   node optimize-images.js --write              # стискає в WebP на місці
//   node optimize-images.js --write --delete-originals   # + видаляє старі jpg/jpeg/png
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = 'public/Wilena';
const MAX_WIDTH = 1920;
const QUALITY = 75;
const SKIP_BELOW = 400 * 1024; // webp менше 400 КБ вважаємо вже нормальним

const write = process.argv.includes('--write');
const del = process.argv.includes('--delete-originals');

let before = 0;
let after = 0;

async function handle(file) {
  const ext = path.extname(file).toLowerCase();
  if (!['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) return;
  const size = fs.statSync(file).size;
  if (ext === '.webp' && size <= SKIP_BELOW) { before += size; after += size; return; }

  const out = file.slice(0, -ext.length) + '.webp';
  const buf = await sharp(file)
    .rotate()
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: QUALITY })
    .toBuffer();

  before += size;
  const useNew = ext !== '.webp' || buf.length < size;
  after += useNew ? buf.length : size;

  console.log(`${file}  ${(size / 1024).toFixed(0)} КБ -> ${(buf.length / 1024).toFixed(0)} КБ`);
  if (!write || !useNew) return;
  fs.writeFileSync(out, buf);
  if (del && ext !== '.webp') fs.unlinkSync(file);
}

async function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) await walk(p);
    else await handle(p);
  }
}

walk(ROOT).then(() => {
  console.log(`\nБуло: ${(before / 1048576).toFixed(0)} МБ -> стане: ${(after / 1048576).toFixed(0)} МБ`);
  if (!write) console.log('Це лише перегляд. Для запису додайте --write');
});
