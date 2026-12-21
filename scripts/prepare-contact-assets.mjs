import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const source = process.argv[2];
if (!source) throw new Error('Pass the directory containing the selected generated telephone PNGs.');
const output = path.resolve('public/images/contact');
await mkdir(output, { recursive: true });
for (const [name, file, width] of [
  ['telephone-base', 'exec-5b9c4c90-1346-448f-9216-f95bfe46c54b.png', 1100],
  ['telephone-receiver', 'exec-d4b628c8-96fa-45a3-9517-6775d0652ebc.png', 900],
]) {
  const result = await sharp(path.join(source, file)).resize({ width, withoutEnlargement: true }).webp({ quality: 88, alphaQuality: 100 }).toFile(path.join(output, `${name}.webp`));
  console.log(`${name}: ${result.size} bytes`);
}
