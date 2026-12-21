import sharp from 'sharp';
import {mkdir} from 'node:fs/promises';
await mkdir('public/images/gifting',{recursive:true});
await sharp('artifacts/gifting/source/open-box.png').resize({width:1100}).webp({quality:87,alphaQuality:100}).toFile('public/images/gifting/open-box.webp');
console.log('Prepared optimized transparent Gifting Studio artwork.');
