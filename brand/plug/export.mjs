// node brand/plug/export.mjs RENDER_DIR   Turns the Blender frames into the web files the landing page uses.
import sharp from 'sharp'; import fs from 'node:fs';
const D = process.argv[2]; const F = (i) => `${D}/${String(i).padStart(3, '0')}.png`;
for (const d of ['wide', 'tall']) fs.mkdirSync(`public/film/${d}`, { recursive: true });
fs.copyFileSync(`${D}/track.json`, 'lib/plug-track.json');
const n = Array.from({ length: 110 }, (_, i) => i);
await Promise.all(Array.from({ length: 4 }, async () => { for (let i; (i = n.shift()) !== undefined;) {
  const o = `${String(i).padStart(3, '0')}.webp`, q = { quality: 76, alphaQuality: 85, effort: 4 };
  await sharp(F(i)).webp(q).toFile(`public/film/wide/${o}`);
  await sharp(F(i)).rotate(270).resize(810, 1440).webp({ ...q, quality: 70 }).toFile(`public/film/tall/${o}`);
} }));
await sharp(`${D}/side.png`).webp({ quality: 85 }).toFile('public/film/plug-side.webp');
await sharp(`${D}/side.png`).extract({ left: 2380, top: 0, width: 8, height: 300 }).webp({ quality: 90 }).toFile('public/film/cable-slice.webp');
await sharp(F(84)).flatten({ background: '#d3101a' }).resize(1600, 1200, { fit: 'cover' }).jpeg({ quality: 85, mozjpeg: true }).toFile('public/images/plug-solder-joints.jpg');
const mark = await sharp('brand/logo/fqfx-primary-white.svg', { density: 160 }).resize({ width: 430 }).toBuffer();
const plug = await sharp(F(0)).resize(1200, 675).extract({ left: 0, top: 22, width: 1200, height: 630 }).toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#000' } }).composite([{ input: plug, left: 0, top: 0 }, { input: mark, left: 60, top: 70 }]).jpeg({ quality: 88 }).toFile('public/og.jpg');
