import sharp from 'sharp';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(ROOT, 'public/santosh-original.jpg');
const meta = await sharp(src).metadata();
console.log(meta.width, meta.height);
// Portrait crop (4:5) that excludes the camera date stamp at the bottom of the original.
const crop = { left: 0, top: 340, width: meta.width, height: Math.round(meta.width * 1.25) };
await sharp(src).extract(crop).jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(ROOT, 'public/santosh.jpg'));
const face = await sharp(src).extract(crop).resize({ width: 520 }).jpeg({ quality: 90 }).toBuffer();
const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b1226"/><stop offset="1" stop-color="#060914"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/><circle cx="260" cy="120" r="260" fill="#3b82f6" opacity="0.18"/><circle cx="1000" cy="560" r="240" fill="#8b5cf6" opacity="0.18"/><text x="70" y="290" font-family="Arial" font-weight="700" font-size="104" fill="#f4f6fc">SANTOSH</text><text x="74" y="350" font-family="Arial" font-size="22" fill="#22d3ee" letter-spacing="3">STUDENT | DEVELOPER | INNOVATOR</text><text x="74" y="430" font-family="Arial" font-size="28" fill="#949eb4">Build something meaningful,</text><text x="74" y="468" font-family="Arial" font-size="28" fill="#949eb4">not just something impressive.</text></svg>`);
await sharp(svg).composite([{ input: await sharp(face).resize({ width: 420, height: 525, fit: 'cover' }).toBuffer(), left: 720, top: 52 }]).jpeg({ quality: 86 }).toFile(path.join(ROOT, 'public/og-image.jpg'));
console.log('ok');
