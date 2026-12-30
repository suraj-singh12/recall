// Execute from repository root with Playwright available via NODE_PATH.
if (process.argv[2] !== 'chromium') throw Error('Use chromium for Chrome, Brave or Edge');
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const http = require('node:http');
const server = http.createServer((req,res)=>{
  const p = new URL(req.url,'http://localhost').pathname;
  if (p === '/restart') return res.end('<!doctype html><title>Restart</title>');
  const file = p === '/probe' ? 'feasibility/browser-probe/index.html' :
    /^\/[a-z0-9.-]+$/.test(p) ? 'prototype/dist'+p : '';
  if (!file || !fs.statSync(file,{throwIfNoEntry:false})?.isFile()) {
    res.writeHead(404); return res.end();
  }
  res.setHeader('Content-Type',({js:'text/javascript',css:'text/css'})[file.split('.').pop()] || 'text/html');
  res.end(fs.readFileSync(file));
});
async function storage(write) {
  const db = await new Promise((resolve,reject)=>{
    const r=indexedDB.open('restart',1);
    r.onupgradeneeded=()=>r.result.createObjectStore('events');
    r.onsuccess=()=>resolve(r.result); r.onerror=()=>reject(r.error);
  });
  const enc=new TextEncoder(), id='fixed-01',account='synthetic-a',destination='web-only';
  const aad=enc.encode(JSON.stringify([id,account,destination]));
  const value='synthetic memory';
  if (write) {
    const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad},key,enc.encode(value));
    await new Promise((resolve,reject)=>{
      const t=db.transaction('events','readwrite');
      for(let i=0;i<2;i++)t.objectStore('events').put({id,account,destination,key,iv,bytes},id);
      t.oncomplete=resolve;t.onabort=()=>reject(t.error);
    });
    db.close();return 'committed';
  }
  const rows=await new Promise((resolve,reject)=>{
    const r=db.transaction('events').objectStore('events').getAll();
    r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);
  });
  db.close();
  if(rows.length!==1)throw Error('row count');
  const r=rows[0];
  if(r.id!==id||r.account!==account||r.destination!==destination||r.key.extractable)throw Error('identity drift');
  const decrypt=(bytes,additionalData)=>crypto.subtle.decrypt({name:'AES-GCM',iv:r.iv,additionalData},r.key,bytes);
  if(new TextDecoder().decode(await decrypt(r.bytes,aad))!==value)throw Error('bad restore');
  const corrupt=new Uint8Array(r.bytes.slice(0));corrupt[0]^=1;
  for(const [bytes,meta] of [[corrupt,aad],[r.bytes,enc.encode('wrong account')]]){
    try{await decrypt(bytes,meta)}catch(e){if(e.name==='OperationError')continue;throw e}
    throw Error('accepted tamper');
  }
  return 'one restored, identity matched, tampering refused';
}
async function prove(browser, executablePath) {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'recall-fake-'));
  const url='http://127.0.0.1:'+server.address().port;
  try{
    for (const first of [true,false]) {
      const ctx=await browser.launchPersistentContext(dir,{headless:true,executablePath,timeout:25000});
      try{
        const page=ctx.pages()[0]||await ctx.newPage();
        if(first){
          console.log(browser.name(),ctx.browser()?.version(),executablePath?.split('/')[2]||'bundled');
          await page.goto(url+'/probe');
          await page.waitForFunction(()=>!document.querySelector('#report').textContent.startsWith('Running'));
          const report=await page.locator('#report').innerText();
          assert.equal(report.match(/^PASS/gm)?.length,4,report);console.log(report);
        }
        await page.goto(url+'/restart');
        console.log(await page.evaluate(storage,first));
        if(!first){
          const errors=[];page.on('pageerror',e=>errors.push(e.message));
          for(const width of [375,1440]){
            await page.setViewportSize({width,height:900});await page.goto(url+'/index.html');
            const platform=width===375?'Android':'Mac';
            await page.locator('#previewPlatform').selectOption(platform,{timeout:5000});
            assert.equal(await page.locator('#previewPlatform').inputValue(),platform);
            await page.keyboard.press('Tab');
            const state=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,
              focus:document.activeElement.tagName,controls:document.querySelectorAll('button').length}));
            console.log(width,platform,state);
            assert(state.controls>5 && state.overflow<=0 && state.focus!=='BODY');
            if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,width+'.png')});
          }
          assert.deepEqual(errors,[]);
        }
      }finally{await ctx.close()}
    }
  }finally{fs.rmSync(dir,{recursive:true,force:true})}
}
server.listen(0,'127.0.0.1',async()=>{
  try{await prove(chromium,process.argv[3])}
  catch(e){console.error(e);process.exitCode=1}finally{server.close()}
});
