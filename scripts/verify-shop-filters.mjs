import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const output='artifacts/shop-filters';await mkdir(output,{recursive:true});const browser=await chromium.launch({headless:true});const results=[];
try{
 for(const width of [1440,900,390,320]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});await page.goto('http://localhost:3000/shop');await page.locator('.sc-card').first().waitFor();await page.evaluate(()=>document.fonts.ready);await page.addStyleTag({content:'nextjs-portal{display:none!important}'});
  const filter=page.getByRole('button',{name:/^Filter/});const panel=page.getByRole('dialog',{name:'Filters',exact:true});const sort=page.getByRole('combobox',{name:'Sort products',exact:true});
  const originalCount=await page.locator('.sc-card').count();const originalGrid=await page.locator('.sc-grid').boundingBox();
  const heights=await page.locator('.sc-search-pill,.sc-ctrl-pill,.se-sort').evaluateAll(elements=>elements.map(e=>e.getBoundingClientRect().height));assert.ok(heights.every(h=>h===44),String(heights));
  await filter.click();await panel.waitFor();const bounds=await panel.boundingBox();assert.ok(bounds.x>=0&&bounds.x+bounds.width<=width+.5);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(await page.locator('.sc-grid').boundingBox(),originalGrid,'Opening filters moved the grid');
  if(width>700){assert.ok(bounds.width>=340&&bounds.width<=380);const button=await filter.boundingBox();assert.ok(Math.abs(bounds.y-button.y-button.height-10)<2,'Popover not below Filter');}
  else{assert.ok(Math.abs(bounds.y+bounds.height-900)<2,'Sheet not anchored to bottom');assert.equal(await page.evaluate(()=>document.body.style.overflow),'hidden');}
  await page.screenshot({path:`${output}/open-${width}.png`,fullPage:false});
  await page.keyboard.press('Escape');await panel.waitFor({state:'hidden'});assert.equal(await filter.evaluate(e=>document.activeElement===e),true);assert.notEqual(await page.evaluate(()=>document.body.style.overflow),'hidden');
  await filter.click();await page.mouse.click(width>700?20:width/2,100);await panel.waitFor({state:'hidden'});
  await filter.click();await panel.getByLabel('Minimum price',{exact:true}).fill('1500');await panel.getByLabel('Maximum price',{exact:true}).fill('2500');await panel.getByLabel('In stock only',{exact:true}).check();await panel.getByRole('button',{name:/Apply filters/}).click();await panel.waitFor({state:'hidden'});
  const prices=()=>page.locator('.sc-card-price').allTextContents().then(values=>values.map(value=>Number(value.match(/Rs\.\s*([\d,]+)/)?.[1].replaceAll(',',''))));
  let values=await prices();assert.ok(values.length>0&&values.length<originalCount);assert.ok(values.every(p=>p>=1500&&p<=2500));
  await sort.click();await page.getByRole('option',{name:'Price: High to Low',exact:true}).click();values=await prices();assert.deepEqual(values,[...values].sort((a,b)=>b-a));
  await sort.focus();const focus=await sort.evaluate(e=>({width:getComputedStyle(e).outlineWidth,offset:getComputedStyle(e).outlineOffset,shadow:getComputedStyle(e).boxShadow}));assert.equal(focus.width,'2px');assert.equal(focus.offset,'0px');assert.equal(focus.shadow,'none');
  await filter.click();assert.equal(await panel.getByLabel('Minimum price',{exact:true}).inputValue(),'1500');assert.equal(await panel.getByLabel('In stock only',{exact:true}).isChecked(),true);await panel.getByRole('button',{name:'Clear all',exact:true}).click();await panel.waitFor({state:'hidden'});assert.equal(await page.locator('.sc-card').count(),originalCount);assert.match(await sort.innerText(),/Newest arrivals/);
  await filter.click();await panel.getByLabel('Minimum price',{exact:true}).fill('99999');await page.keyboard.press('Escape');await filter.click();assert.equal(await panel.getByLabel('Minimum price',{exact:true}).inputValue(),'');await page.keyboard.press('Escape');
  results.push({width,passed:true,popover:bounds,controlHeights:heights});console.log(`PASS ${width}: placement, heights, dismissals, focus, price/stock/apply/clear and sorting`);await page.close();
 }await writeFile(`${output}/verification.json`,JSON.stringify({passed:true,results},null,2));
}finally{await browser.close();}
