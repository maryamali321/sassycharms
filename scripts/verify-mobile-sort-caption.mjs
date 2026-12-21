import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true});const output='artifacts/mobile-sort-caption';await mkdir(output,{recursive:true});const results=[];
try{
 for(const width of [1440,900,390,320]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce',hasTouch:width<700,isMobile:width<700});const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://localhost:3000/shop');const sort=page.getByRole('combobox',{name:'Sort products',exact:true});await sort.waitFor();assert.equal(await page.locator('select.se-sort').count(),0);await sort.click();const list=page.getByRole('listbox',{name:'Sort order'});await list.waitFor();let bounds=await list.boundingBox();assert.ok(bounds.x>=0&&bounds.x+bounds.width<=width);assert.equal(await list.getByRole('option').count(),4);
  await page.addStyleTag({content:'nextjs-portal{display:none!important}'});await page.screenshot({path:`${output}/sort-${width}.png`});
  await page.getByRole('option',{name:'Price: High to Low',exact:true}).click();assert.match(await sort.innerText(),/Price: High to Low/);await list.waitFor({state:'hidden'});await sort.focus();await page.keyboard.press('ArrowDown');await page.keyboard.press('End');await page.keyboard.press('Enter');assert.match(await sort.innerText(),/Name:/);await sort.click();await page.keyboard.press('Escape');await list.waitFor({state:'hidden'});assert.equal(await sort.evaluate(e=>document.activeElement===e),true);
  await sort.click();await page.getByRole('heading',{name:'Shop all',exact:true}).click();await list.waitFor({state:'hidden'});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.goto('http://localhost:3000/track');await page.locator('.track-art img').evaluate(image=>image.decode());await page.evaluate(()=>document.fonts.ready);const image=await page.locator('.track-art img').boundingBox(),caption=await page.locator('.track-art-note').boundingBox();assert.ok(caption.y>=image.y+image.height+10,'Caption overlaps bag');await page.addStyleTag({content:'nextjs-portal{display:none!important}'});await page.screenshot({path:`${output}/tracking-${width}.png`,fullPage:true});assert.deepEqual(errors,[]);results.push({width,captionGap:caption.y-image.y-image.height,passed:true});console.log(`PASS ${width}: themed sort, touch/click/keyboard/dismissal and bag-caption spacing`);await page.close();
 }await writeFile(`${output}/verification.json`,JSON.stringify({passed:true,results},null,2));
}finally{await browser.close();}
