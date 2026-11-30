const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');
const URL=process.env.GAME_URL||'http://127.0.0.1:49158/sudoku/';
const OUT=process.env.ARTIFACT_DIR||process.env.TMPDIR;
const levels=[['intro','1 入門 · 唯一候選'],['easy','2 初級 · 唯一位置'],['medium','3 中級 · 區塊排除'],['advanced','4 進階 · 數對'],['hard','5 困難 · 三數組'],['expert','6 專家 · X-Wing']];
(async()=>{const browser=await chromium.launch();const results=[];try{
 for(const [width,height] of [[390,844],[360,640]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  // Control only generation seed. All boards are produced by the normal rated generator.
  await page.route('**/generator-worker.mjs',r=>r.fulfill({contentType:'text/javascript',body:"import {generateRated} from './rated-generator.mjs';self.onmessage=({data})=>{try{self.postMessage({puzzle:generateRated(data.tier,{seed:42,maxAttempts:100,maxSteps:200})});}catch(e){self.postMessage({error:e.code||'generation'});}};"}));
  await page.goto(URL);await page.waitForFunction(()=>document.querySelectorAll('.cell[data-given]').length===81);
  const board=()=>page.locator('.cell').evaluateAll(a=>a.map(e=>Number(e.dataset.value)));
  assert.deepEqual(await page.locator('#difficulty option').evaluateAll(a=>a.map(e=>[e.value,e.textContent])),levels);
  assert.ok((await page.locator('#grid').boundingBox()).y<=210,'compact mobile chrome keeps board near top');
  assert.ok(await page.locator('#difficulty-description').evaluate(e=>parseFloat(getComputedStyle(e).fontSize)<=12),'short description is secondary typography');
  for(const [id,label] of levels){
   const old=await board(),oldLabel=await page.locator('#tier-label').innerText();
   await page.locator('#difficulty').tap();await page.keyboard.press('Home');for(let n=0;n<levels.findIndex(l=>l[0]===id);n++)await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');assert.equal(await page.locator('#difficulty').inputValue(),id);
   assert.equal(await page.locator('#tier-label').innerText(),oldLabel);assert.deepEqual(await board(),old);assert.ok((await page.locator('#difficulty-description').innerText()).length>12);
   await page.locator('#new').tap();await page.locator('#confirm-ok').tap();await page.waitForFunction(id=>document.querySelector('#tier-label').dataset.rating===id,id);
   assert.match(await page.locator('#tier-label').innerText(),new RegExp(label.split(' · ')[0]));
   assert.ok(await page.locator('#current-difficulty-description').innerText());
   if(id==='hard'||id==='expert'){
    const wanted=id==='hard'?'裸三數組':'X-Wing';let found=false;
    for(let n=0;n<150;n++){
     const before=await board();await page.locator('#hint').tap();assert.equal(await page.locator('#hint-apply').isDisabled(),true);assert.deepEqual(await board(),before);
     const summary=await page.locator('#hint-summary').innerText();await page.locator('#hint-evidence').tap();assert.ok(await page.locator('.hint-candidate').count());
     if(summary.includes(wanted)){
      found=true;const details=await page.locator('#hint-details').innerText();assert.match(details,id==='hard'?/三格.*三個/:/兩.*兩/);assert.ok(await page.locator('.hint-candidate.eliminated').count());
      if(OUT)await page.screenshot({path:path.join(OUT,`sudoku-${width}-${id}-evidence.png`),fullPage:true});
      await page.locator('#hint-apply').tap();assert.deepEqual(await board(),before);await page.locator('#undo').tap();assert.deepEqual(await board(),before);
      await page.locator('#hint').tap();assert.match(await page.locator('#hint-summary').innerText(),new RegExp(wanted));await page.locator('#hint-evidence').tap();await page.locator('#hint-apply').tap();
      await page.reload();await page.waitForFunction(()=>document.querySelectorAll('.cell[data-given]').length===81);assert.deepEqual(await board(),before);assert.equal(await page.locator('#difficulty').inputValue(),id);break;
     }
     await page.locator('#hint-apply').tap();
    }
    assert.ok(found,`${width} ${wanted} seen via normal hints`);
   }
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  }
  await page.locator('#difficulty').tap();await page.keyboard.press('Home');await page.keyboard.press('Enter');
  await page.locator('#reset').tap();await page.locator('#confirm-ok').tap();assert.equal(await page.locator('#difficulty').inputValue(),'expert','reset selects actual current rating, not pending tier');assert.equal(await page.locator('#tier-label').getAttribute('data-rating'),'expert');
  await page.locator('#help').tap();assert.match(await page.locator('#help-dialog').innerText(),/自製.*題庫.*變體/);assert.match(await page.locator('#help-dialog').innerText(),/不是無限/);await page.locator('#help-close').tap();
  if(OUT)await page.screenshot({path:path.join(OUT,`sudoku-${width}-progression.png`),fullPage:true});
  assert.deepEqual(errors,[]);results.push({viewport:`${width}x${height}`,levels:6,nativeTouch:true,nativeSelect:'touch-open/keyboard-choice',tripleAndXWing:'preview/evidence/apply/undo/reload',seedControl:42,stateInjection:false});await context.close();
 }
 console.log(JSON.stringify({ok:true,results},null,2));if(OUT)fs.writeFileSync(path.join(OUT,'sudoku-progression-browser-results.json'),JSON.stringify({ok:true,results},null,2));
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
