import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const dir = path.join(root, 'public/images/about');
await mkdir(path.join(dir, 'source'), { recursive: true });
const generatedArg = process.argv.indexOf('--generated-dir');
const generated = generatedArg >= 0 ? process.argv[generatedArg + 1] : process.env.ABOUT_GENERATED_ASSETS;
if (!generated) throw new Error('Supply --generated-dir <directory containing the selected generated PNGs> or ABOUT_GENERATED_ASSETS. Runtime assets are already saved under public/images/about.');
for (const [name, file, width] of [
  ['boutique', 'exec-6d8443d3-2b1c-421a-b215-876f8f303b09.png', 1800],
  ['drawer', 'exec-28264887-ed2d-4ef2-9827-da0b57913d0a.png', 1100],
  ['packaging', 'exec-8e5d5632-3b20-4438-b45a-e2a259c8b0d2.png', 1400],
  ['entrance', 'exec-dd4c779f-e692-446e-84fa-9044af236d3f.png', 1800],
  ['vanity', 'exec-71a62ddd-c5e8-4870-8db6-10894b0a7330.png', 1600],
  ['packaging-closed', 'exec-63347656-ecab-4d6b-95fb-866470e65f04.png', 1400],
  ['cabinet-shell', 'exec-325913dd-dc35-44b2-8c61-516f610f9f2d.png', 1400],
]) {
  await sharp(path.join(generated, file)).resize({ width, withoutEnlargement: true }).webp({ quality: 86 }).toFile(path.join(dir, `${name}.webp`));
  console.log(`Optimized: ${name}`);
}
const drawerPath = path.join(dir, 'drawer.webp');
const metadata = await sharp(drawerPath).metadata();
// Split the photographed front from the tray for independent compositor transforms.
await sharp(drawerPath).extract({ left: Math.round(metadata.width * .025), top: Math.round(metadata.height * .64), width: Math.round(metadata.width * .95), height: Math.round(metadata.height * .27) }).webp({ quality: 90 }).toFile(path.join(dir, 'drawer-front.webp'));
await sharp(path.join(generated, 'exec-f9586a55-3f2f-4661-921b-266f0a7688c5.png')).trim().resize({ width: 900, withoutEnlargement: true }).webp({ quality: 90 }).toFile(path.join(dir, 'drawer-front.webp'));
const doorPair = await sharp(path.join(generated, 'exec-525a3d51-dca5-4110-8534-77d7532fdd3c.png')).trim().resize({ width: 1400 }).toBuffer();
const doorInfo = await sharp(doorPair).metadata();
for (const [name, left] of [['left', 0], ['right', 700]]) {
  await sharp(doorPair).extract({ left, top: 0, width: 700, height: doorInfo.height }).webp({ quality: 90 }).toFile(path.join(dir, `door-${name}.webp`));
}
await mkdir(path.join(dir, 'products'), { recursive: true });
for (const [name, file] of Object.entries({
  rings: 'exec-a425910f-d126-4958-ad5e-b4d11f54f679.png',
  'couple-rings': 'exec-764af16a-02a5-41ec-9831-aee46daa4636.png',
  nails: 'exec-e3400d9c-8662-46e6-b975-53fef3d29abe.png',
  'locket-sets': 'exec-c7c6bddc-19c3-4be7-a813-b7badb8e0b2c.png',
  'waist-chains': 'exec-98259cca-8728-4359-af64-10bd86cd4266.png',
  bracelets: 'exec-3a383bc8-e21e-49c7-be8e-1c25052538e4.png',
  pendants: 'exec-0de80555-ed28-4ab3-934b-8c29cb083c4a.png',
  'hand-cuffs': 'exec-dab4fba4-11af-4faf-acaf-3f897eb40d42.png',
})) {
  await sharp(path.join(generated, file)).trim().resize({ width: 650, height: 340, fit: 'inside', withoutEnlargement: true }).webp({ quality: 92, alphaQuality: 100 }).toFile(path.join(dir, 'products', `${name}.webp`));
  console.log(`Prepared product: ${name}`);
}
