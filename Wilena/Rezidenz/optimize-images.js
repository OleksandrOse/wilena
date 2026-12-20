'use strict';
// Запуск з кореня фронтенду (~/projects/wilena):
//   node optimize-images.js                      # лише показує, що змінить
//   node optimize-images.js --write              # стискає в WebP на місці
//   node optimize-images.js --write --delete-originals   # + видаляє старі jpg/jpeg/png
// Перед записом зупиніть npm start і закрийте перегляд фото.
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = 'public/Wilena';
const MAX_WIDTH = 1920;
const QUALITY = 75;
const OK_SIZE = 700 * 1024; // webp до 700 КБ і шириною <= 1920 уже вважаємо готовим

const write = process.argv.includes('--write');
const del = process.argv.includes('--delete-originals');

let before = 0;
let after = 0;
const failed = [];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function safeWrite(out, buf) {
  const tmp = out + '.tmp';
  let lastErr;
  for (let i = 0; i < 5; i++) {
    try {
      fs.writeFileSync(tmp, buf);
      try { fs.unlinkSync(out); } catch (e) { if (e.code !== 'ENOENT') throw e; }
      fs.renameSync(tmp, out);
      return;
    } catch (e) {
      lastErr = e;
      await sleep(400 * (i + 1));
    }
  }
  try { fs.unlinkSync(tmp); } catch (e) { /* ignore */ }
  throw lastErr;
}

async function handle(file) {
  const ext = path.extname(file).toLowerCase();
  if (!['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) return;
  const size = fs.statSync(file).size;

  if (ext === '.webp') {
    const meta = await sharp(file).metadata();
    if (size <= OK_SIZE && (meta.width || 0) <= MAX_WIDTH) { before += size; after += size; return; }
  }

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

  try {
    await safeWrite(out, buf);
    if (del && ext !== '.webp') fs.unlinkSync(file);
  } catch (e) {
    failed.push(file);
    console.error(`  ПРОПУЩЕНО (файл заблокований): ${file} — ${e.code || e.message}`);
  }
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
  if (failed.length) {
    console.log(`\nНе вдалося записати ${failed.length} файлів. Зупиніть npm start, закрийте перегляд фото й запустіть скрипт ще раз.`);
  }
});
