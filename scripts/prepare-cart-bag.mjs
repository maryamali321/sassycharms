import sharp from 'sharp';
import path from 'node:path';
if (!process.argv[2]) throw new Error('Pass the selected generated shopping-bag PNG.');
const result=await sharp(process.argv[2]).trim().resize({width:600,height:750,fit:'inside',withoutEnlargement:true}).webp({quality:88,alphaQuality:100}).toFile(path.resolve('public/images/cart/shopping-bag.webp'));
console.log(`Saved shopping bag: ${result.size} bytes`);
