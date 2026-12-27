import { preview } from 'vite';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const require=createRequire(import.meta.url);
let playwright;
for(const p of ['playwright','playwright-core','/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core','/workspace/jester-rush-work/node_modules/playwright-core']){
  try{playwright=require(p);break;}catch{}
}
if(!playwright)throw new Error('Playwright is required for browser verification.');
const server=await preview({preview:{host:'127.0.0.1',port:4539,strictPort:true}});
const browser=await playwright.chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const errors=[];
const external=[];
fs.mkdirSync('/tmp/cinnamon-check',{recursive:true});
try{
  for(const [name,viewport] of Object.entries({
    mobile:{width:390,height:844},
    desktop:{width:1280,height:800},
    small:{width:320,height:568}
  })){
    const context=await browser.newContext({viewport,deviceScaleFactor:name==='mobile'?2:1,isMobile:name!=='desktop',hasTouch:name!=='desktop'});
    const page=await context.newPage();
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4539')&&!r.url().startsWith('data:'))external.push(r.url());});
    await page.goto('http://127.0.0.1:4539/');
    await page.waitForTimeout(400);
    const check=async(label)=>{
      const overflow=await page.evaluate(()=>({
        doc:document.documentElement.scrollWidth>innerWidth,
        app:document.querySelector('#app').scrollWidth>document.querySelector('#app').clientWidth,
        elements:[...document.querySelectorAll('button,canvas,a')].filter(el=>{
          const r=el.getBoundingClientRect();return r.width>0&&(r.left< -1||r.right>innerWidth+1);
        }).map(el=>el.outerHTML.slice(0,100))
      }));
      assert.equal(overflow.doc,false,name+' '+label);
      assert.equal(overflow.app,false,name+' '+label);
      assert.deepEqual(overflow.elements,[],name+' '+label);
    };
    await check('home');
    await page.screenshot({path:`/tmp/cinnamon-check/${name}-home.png`});
    if(name==='mobile'){
      // Show Cinnamon wearing unlocked clothes in the promotional gameplay capture.
      await page.evaluate(()=>{
        const key='level29.cinnamons-snack-dash.save.v1';
        localStorage.setItem(key,JSON.stringify({version:1,stars:0,totalStars:30,unlocked:['yarn','kitchen','chef','bowtie'],hat:'chef',outfit:'bowtie',toys:['yarn'],theme:'kitchen',sound:true}));
      });
      await page.reload();
    }
    await page.locator('[data-action="dash"]').click();
    await page.waitForTimeout(900);
    await page.locator('[data-action="jump"]').click();
    await page.waitForTimeout(300);
    await check('game');
    await page.screenshot({path:name==='mobile'?'preview-dash.png':`/tmp/cinnamon-check/${name}-dash.png`});
    await page.locator('[data-action="pause"]').click();
    await page.locator('#game-modal [data-action="room"]').click();
    await check('room');
    await page.screenshot({path:`/tmp/cinnamon-check/${name}-room.png`});
    await page.locator('[data-action="parents"]').click();
    await check('gate');
    await page.screenshot({path:`/tmp/cinnamon-check/${name}-gate.png`});
    const q=await page.locator('#gate-question').textContent();
    const nums=q.match(/\d+/g).map(Number);
    for(const d of String(nums[0]*nums[1]))await page.locator(`[data-parent="digit-${d}"]`).click();
    await page.locator('[data-parent="submit"]').click();
    assert.equal(await page.locator('#parent-title').textContent(),'Parent Zone');
    await check('parents');
    await page.screenshot({path:`/tmp/cinnamon-check/${name}-parents.png`});
    await page.locator('.dialog-close').click();

    // Seed a fully unlocked save to visually inspect every cosmetic and toy.
    await page.evaluate(()=>{
      const key='level29.cinnamons-snack-dash.save.v1';
      const d=JSON.parse(localStorage.getItem(key));
      d.stars=1000;
      localStorage.setItem(key,JSON.stringify(d));
    });
    await page.reload();
    await page.locator('.closet-button').click();
    for(const [cat,ids] of Object.entries({
      hat:['chef','party','pirate','crown','bunny','space'],
      outfit:['bowtie','cape','scarf','bandana','sweater','collar'],
      toy:['feather','box','mouse','tree'],
      theme:['rainbow','fort','garden','kitchen']
    })){
      await page.locator('#tab-'+cat).click();
      for(const id of ids)await page.locator('[data-item="'+id+'"]').click();
      await check(cat);
      await page.screenshot({path:`/tmp/cinnamon-check/${name}-${cat}.png`});
    }
    await context.close();
    console.log(name+': browser checks passed');
  }
  assert.deepEqual(errors,[]);
  assert.deepEqual(external,[]);
  console.log('No browser errors or external requests.');
}finally{
  await browser.close();
  await new Promise(resolve=>server.httpServer.close(resolve));
}
