// Synthetic Glance layout and device/keyboard checks; optional private screenshots.
const {chromium}=require('playwright');const assert=require('node:assert/strict');
const http=require('node:http');const fs=require('node:fs');const path=require('node:path');const os=require('node:os');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'recall-glance-'));
const server=http.createServer((req,res)=>{
  const prototype=req.url.startsWith('/prototype/');
  const name=prototype?req.url.slice('/prototype/'.length):req.url.slice(1);
  const file=name||'index.html';const dir=prototype?path.join(__dirname,'../../prototype/dist'):path.join(__dirname,'..','dist');
  if(!/^[a-zA-Z0-9._/-]+$/.test(file)||file.includes('..'))return res.writeHead(404).end();
  const type={html:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript',png:'image/png',mp3:'audio/mpeg'}[file.split('.').at(-1)];
  const source=path.join(dir,file);if(!type||!fs.existsSync(source))return res.writeHead(404).end();res.setHeader('Content-Type',type);res.end(fs.readFileSync(source));
});
let context;
async function test(){
 const {empty,capture,append,derive,seal,open}=await import('../library.mjs');const lib=empty(),password='synthetic-glance-only';
 const text=new TextEncoder();const root=await capture(lib,null,text.encode('A concise synthetic field note for the daily view'),'note.txt','text/plain','Synthetic','Note');append(lib,root);
 for(const value of ['Second note','Third note'])append(lib,await capture(lib,root.id,text.encode(value),'note.txt','text/plain','Synthetic','Note'));
 const secondDevice=crypto.randomUUID();const fromSecond={...lib,device:secondDevice};
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAIAAADYYG7QAAABE0lEQVR4nO2YzRHCIBCFCWMBnmzH7mzDDuzBOjx41lNK8MBMhtmwf7ILOPJuwIb9eEsgk+XxeoaRFHsDQE0gThOI06FNmtN6z5vv4xmLbOEQoCn2bHIHwnJj/b5AhBPY6HCbegJx+jMg4rzBRr8Butyu8mCMCetXAyWaSibCuUZXB127XDqHcmNUJsmlANoTeDBJgbDc5ky/eQ7RNtiaxANJ8hky9SxZcRkMkHzpWpOweArIKofqEeOSCZmIMBTI6SDezwyaZaAamsozogBU703N5mv62ktAIZDV1tHexNtoLPaaM8ln9i2ZaoUpOIK2h1QzL+kfox+NVjGMRBNG/EAbyp4wokO9AaAmEKcJxGkCcfoALdBvzOo1ao0AAAAASUVORK5CYII=','base64');
 append(lib,await capture(fromSecond,root.id,new Uint8Array(png),'sample.png','image/png','Synthetic','Photo'));
 // Synthetic silence as a valid 8-bit mono WAV original (no real recording).
 const wav=Buffer.alloc(52,128);wav.write('RIFF',0);wav.writeUInt32LE(44,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(8000,24);wav.writeUInt32LE(8000,28);wav.writeUInt16LE(1,32);wav.writeUInt16LE(8,34);wav.write('data',36);wav.writeUInt32LE(8,40);
 append(lib,await capture(fromSecond,root.id,new Uint8Array(wav),'voice.wav','audio/wav','Synthetic','Voice'));
 const box=await seal(lib,await derive(password));assert.deepEqual((await open(box,password)).lib,lib);await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';
 context=await chromium.launchPersistentContext(path.join(temp,'profile'),{executablePath:process.env.CHROME,headless:true,hasTouch:true,acceptDownloads:true,timezoneId:'UTC',viewport:{width:1200,height:800}});
 const page=await context.newPage();const click=name=>page.getByRole('button',{name,exact:true}).click();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const shots=process.env.SHOTS;const baseline=!!process.env.GLANCE_BASELINE;const snap=async(name)=>{if(shots)await page.screenshot({path:path.join(shots,name+'.png')});};
 if(baseline&&shots){await page.goto(base+'prototype/');await page.locator('.memory-glance-card').first().waitFor();await snap('prototype-1200');await page.setViewportSize({width:320,height:800});await page.locator('#picker select').selectOption('Android');await snap('prototype-320');}
 await page.setViewportSize({width:1200,height:800});await page.clock.setFixedTime(new Date(root.day+'T12:00:00Z'));await page.goto(base);
 if(process.env.GATE_ONLY){
  await page.evaluate(()=>{const derive=crypto.subtle.deriveKey.bind(crypto.subtle);crypto.subtle.deriveKey=async(...args)=>{window.gateBusy=true;await new Promise(r=>window.finishGate=r);return derive(...args)};const put=IDBObjectStore.prototype.put;window.gateWrites=0;IDBObjectStore.prototype.put=function(...args){window.gateWrites++;return put.apply(this,args)}});
  for (const i of [0, 1]) await page.locator('[type=password]').nth(i).fill(password);
  await click('Create library');await page.waitForFunction(()=>window.gateBusy);
  const restore=page.getByRole('button',{name:'Restore encrypted backup',exact:true});console.log('Restore during create disabled:',await restore.isDisabled());assert(await restore.isDisabled());
  await restore.evaluate(button=>button.click());assert.equal(await page.locator('dialog[open]').count(),0);assert.equal(await page.evaluate(()=>window.gateWrites),0);
  await page.evaluate(()=>window.finishGate());await page.getByText('0 memories · 0 captures',{exact:true}).waitFor();assert.equal(await page.evaluate(()=>window.gateWrites),1);assert.equal(await page.locator('dialog[open]').count(),0);assert.deepEqual(errors,[]);console.log('PASS blocked Restore during active PBKDF create; no competing modal/write, one empty library committed');return;
 }

 if(process.env.EMPTY_STATE_ONLY){
  for (const i of [0, 1]) await page.locator('[type=password]').nth(i).fill(password);await click('Create library');await click('Search');await page.getByText('No captures in this library yet.',{exact:true}).waitFor();await click('Today');await click('Settings');
 }
 await click('Restore encrypted backup');
 await page.locator('dialog input[type=file]').setInputFiles({name:'fixture.recall',mimeType:'application/octet-stream',buffer:Buffer.from(JSON.stringify(box))});await page.getByLabel('Backup passphrase').fill(password);await click('Restore');await page.getByText('1 memory · 5 captures',{exact:true}).waitFor({timeout:5000}).catch(async error=>{console.log(await page.locator('body').innerText(),errors);throw error;});
 if(process.env.EMPTY_STATE_ONLY){
  await click('Search');await page.getByLabel('Find anything').fill('Second note');await page.getByText('1 memory · 1 capture',{exact:true}).waitFor();await page.locator('#device').selectOption(secondDevice);await page.locator('.empty').waitFor();console.log('Selected-device empty copy:',await page.locator('.empty').innerText());assert.equal(await page.locator('.empty').innerText(),'No matches on this device. Try all devices or a different keyword.');await page.locator('#device').selectOption('');await page.getByText('1 memory · 1 capture',{exact:true}).waitFor();assert.deepEqual(errors,[]);console.log('PASS true empty library distinct from selected-device query no-match; All devices restores match');return;
 }
 for(const width of [1200,414,375,320]){await page.setViewportSize({width,height:800});const m=await page.locator('.card').boundingBox();console.log(`${baseline?'before':'after'} ${width}: card ${m.width}x${m.height}`);assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));if(!baseline){assert(await page.locator('.feed-heading').evaluate(el=>{const a=el.querySelector('.feed-title').getBoundingClientRect(),b=el.querySelector('.date-controls').getBoundingClientRect();return a.right<=b.left+1;}));assert(await page.locator('.feed-controls').evaluate(el=>{const a=el.querySelector('select').getBoundingClientRect(),b=el.querySelector('.view-controls').getBoundingClientRect();return a.right<=b.left+1;}));}await snap((baseline?'before-':'after-')+width);if(!baseline){assert(m.width<=420);assert(m.height<=200);assert.equal(await page.locator('.card .previews img').count(),1);await page.waitForFunction(()=>document.querySelector('.card .previews img')?.naturalWidth===48);assert.equal(await page.locator('.card .voice-preview').count(),1);assert.match(await page.locator('.card').innerText(),new RegExp('Device · '+lib.device.slice(0,6)));assert.match(await page.locator('.card').innerText(),new RegExp('Device · '+secondDevice.slice(0,6)));}}
 if(baseline)return;
 // Real current navigation, search, timeline, compact controls and focused dialogs.
 for(const width of [320,375,414,1200]){
  await page.setViewportSize({width,height:800});
  const rail = page.getByRole('button', {name:/^Jump to /});
  await rail.press('Enter');
  assert(await page.locator('.card').evaluate(card=>card===document.activeElement));
  if (width < 740) {
    await page.locator('.card').tap();
    assert.equal(await page.locator('.items button').count(), 5);
    assert.equal(await page.locator('article').count(), 0);
    await page.locator('.items button').nth(2).tap();
    await page.getByText('Note · 3 of 5',{exact:true}).waitFor();
    await page.getByRole('button',{name:'Memory',exact:true}).tap();
    assert(await page.locator('.items button').nth(2).evaluate(button=>button===document.activeElement));
    await page.getByRole('button',{name:'Back',exact:true}).tap();
    assert(await page.locator('.card').evaluate(card=>card===document.activeElement));
  }
  const search=await page.locator('.search').boundingBox();
  assert(search.width<=580);
  assert.equal((await page.locator('.previews img').boundingBox()).height,76);
  const photos=page.getByRole('button',{name:'Find photos',exact:true});
  const voice=page.getByRole('button',{name:'Find voice recordings',exact:true});
  await photos.press('Enter');
  assert.equal(await photos.getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('.card strong').innerText(),'sample.png');
  const status=page.locator('.feed-title [role=status]');
  const checkScope=async (kind)=>{
    assert.equal(await status.getAttribute('aria-atomic'),'true');
    assert.equal(await status.textContent(),kind+'. 1 memory · 1 capture');
    assert.equal(await status.evaluate(el=>el.childNodes.length),1);
    assert.equal(await photos.getAttribute('aria-pressed'),String(kind==='Photos'));
    assert.equal(await voice.getAttribute('aria-pressed'),String(kind==='Voice recordings'));
  };
  await checkScope('Photos');
  await voice.press('Space');await checkScope('Voice recordings');
  await photos.press('Enter');await checkScope('Photos');
  await page.getByLabel('Find anything').fill('voice.wav');
  assert.equal(await page.locator('.card').count(),0);
  await voice.press('Space');
  assert.equal(await photos.getAttribute('aria-pressed'),'false');
  assert.equal(await page.locator('.card strong').innerText(),'voice.wav');
  await page.locator('.card').press('Enter');
  await page.getByText('Voice · 5 of 5',{exact:true}).waitFor({timeout:3000});
  await page.keyboard.press('Escape');
  await page.locator('#device').selectOption(lib.device);
  assert.equal(await page.locator('.card').count(),0);
  await click('Clear');
  assert.equal(await voice.getAttribute('aria-pressed'),'false');
  assert.equal(await page.locator('#device').inputValue(),'');
  await click('Search');
  assert.equal(await page.locator('aside [data-action=search]').getAttribute('aria-current'),'page');assert.equal(await page.locator('h1').innerText(),'Search');
  await page.getByLabel('Find anything').fill('Second note');await page.getByText('1 memory · 1 capture',{exact:true}).waitFor();await click('Timeline');
  assert.match(await page.locator('.entry small').innerText(),/Note · Device/);assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));await snap('timeline-'+width);
  await page.locator('.entry').press('Enter');assert(await page.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth));await snap('detail-'+width);await page.keyboard.press('Escape');assert(await page.locator('.entry').evaluate(el=>document.activeElement===el));
  await click('Clear');await click('Glance');assert.equal(await page.locator('aside [data-action=today]').getAttribute('aria-current'),'page');
  await click('Capture');assert.equal(await page.locator('input[name=target]').count(),2);assert(await page.getByLabel('New memory').isChecked());assert(await page.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth));await snap('capture-'+width);await page.keyboard.press('Escape');
  await click('Settings');assert(await page.getByRole('heading',{name:'Data & privacy'}).isVisible());assert(await page.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth));await snap('settings-'+width);
  await click('Dark');assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');await snap('settings-dark-'+width);await click('Close');await snap('today-dark-'+width);
  await voice.press('Space');await checkScope('Voice recordings');
  await photos.press('Enter');await checkScope('Photos');await click('Clear');
  assert.equal(await status.textContent(),'1 memory · 5 captures');
  await click('Settings');await click('Light');await click('Close');
 }
 await page.setViewportSize({width:320,height:800});
 await page.locator('#device').selectOption(secondDevice);await page.getByText('1 memory · 2 captures',{exact:true}).waitFor();assert.equal(await page.locator('.card .previews img').count(),1);await page.waitForFunction(()=>document.querySelector('.card .previews img')?.naturalWidth===48);assert.equal(await page.locator('.card .voice-preview').count(),1);assert(!((await page.locator('.card').innerText()).includes(lib.device.slice(0,6))));
 await page.locator('.card').press('Enter');
 assert.equal(await page.locator('.items button').count(),2);
 assert.equal(await page.locator('article').count(),0);
 await snap('overview-320');
 await page.locator('.items button').first().press('Enter');await page.getByText('Photo · 1 of 2',{exact:true}).waitFor();await click("Actual size");
 assert(await page.locator(".actual-size img").isVisible());
 await click("Fit image");
 let original=page.waitForEvent('download');await page.getByText('Download original',{exact:true}).click();assert.deepEqual(fs.readFileSync(await (await original).path()),png);await click('Next');await page.getByText('Voice · 2 of 2',{exact:true}).waitFor();await page.waitForFunction(() => document.querySelector("audio")?.readyState >= 1);
 assert.equal(await page.locator('audio').count(),1);original=page.waitForEvent('download');await page.getByText('Download original',{exact:true}).click();assert.deepEqual(fs.readFileSync(await (await original).path()),wav);await page.keyboard.press('Escape');assert(await page.locator('.card').evaluate(e=>document.activeElement===e));
 await page.locator('#device').selectOption('');await click('Capture');await page.locator('textarea').fill('Local browser note');await page.getByRole('button',{name:'Save',exact:true}).press('Enter');await page.getByText('2 memories · 6 captures',{exact:true}).waitFor();const local=page.locator('.card').filter({hasText:'Local browser note'});assert.match(await local.innerText(),/This browser/);assert.equal(await local.locator('.previews').count(),0);assert.deepEqual(errors,[]);
 await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));await page.reload();await context.setOffline(true);await page.reload();await page.locator('[type=password]').fill(password);await click('Unlock');await page.getByText('2 memories · 6 captures',{exact:true}).waitFor();assert.match(await page.locator('.card').filter({hasText:'Local browser note'}).innerText(),/This browser/);assert(await page.evaluate(async()=> (await caches.keys()).some(k=>k.startsWith('recall-shell-')&&k.includes('-08-'))));
 console.log('PASS WEB-01 Today/Search navigation, Glance/Timeline, device context, direct capture choices, focused detail/keyboard, grouped settings light/dark at 320/375/414/1200, hashed shell08 offline reload');
}
test().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{await context?.close();server.close();fs.rmSync(temp,{recursive:true,force:true});});
