import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const source = process.argv[2];
if (!source) throw new Error('Pass the directory containing the selected generated gift-box PNG.');
const output = path.resolve('public/images/cart');
await mkdir(output, { recursive: true });
await sharp(path.join(source, 'exec-702ea08f-be83-4a8a-a1ad-0b014f7021e9.png')).trim().resize({ width: 650 }).webp({ quality: 88, alphaQuality: 100 }).toFile(path.join(output, 'gift-box.webp'));
// Reuse photographed velvet already available in the boutique drawer asset.
const tray = path.resolve('public/images/about/drawer.webp');
const info = await sharp(tray).metadata();
await sharp(tray).extract({ left: Math.round(info.width * .11), top: Math.round(info.height * .35), width: Math.round(info.width * .16), height: Math.round(info.height * .18) }).resize({ width: 300 }).webp({ quality: 85 }).toFile(path.join(output, 'velvet-texture.webp'));
console.log('Prepared gift box and reused photographic velvet texture.');
const renderedTray = sharp(path.join(source, 'exec-f17b7d28-8adb-4118-9165-47d445f5e67e.png'));
const traySize = await renderedTray.metadata();
await renderedTray.extract({ left: Math.round(traySize.width * .022), top: Math.round(traySize.height * .18), width: Math.round(traySize.width * .955), height: Math.round(traySize.height * .71) }).resize({ width: 1400 }).webp({ quality: 88, alphaQuality: 100 }).toFile(path.join(output, 'velvet-tray.webp'));
