// Intentional synthetic capture across local midnight and transaction retry.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'recall-midnight-'));
const server = http.createServer((req, res) => {
  const file = req.url === '/' ? 'index.html' : req.url.slice(1);
  const type = {html:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript'}[file.split('.').at(-1)];
  const source = path.join(__dirname,'..','dist',file);
  if (!type || !/^(?:[a-z.]+|assets\/[A-Za-z0-9._-]+)$/.test(file) || !fs.existsSync(source)) return res.writeHead(404).end();
  res.setHeader('Content-Type',type); res.end(fs.readFileSync(source));
});
let context, page, base;
const pass = 'synthetic-midnight-only';
const click = name => page.getByRole('button',{name,exact:true}).click();
const see = text => page.getByText(text,{exact:true}).first().waitFor();
const file = (name,buffer) => ({name,mimeType:'application/octet-stream',buffer:Buffer.from(buffer)});
const fixed = stamp => page.clock.setFixedTime(new Date(stamp));
async function unlock() {
  await page.locator('[type=password]').fill(pass); await click('Unlock'); await page.getByRole('button',{name:'Capture',exact:true}).waitFor();
}
async function exported() {
  await click('Settings'); const out = page.waitForEvent('download'); await click('Export encrypted backup');
  const box = JSON.parse(fs.readFileSync(await (await out).path(),'utf8')); await click('Close');
  const {open}=await import('../library.mjs'); return (await open(box,pass)).lib;
}
async function test() {
  const {open,decode,derive,seal}=await import('../library.mjs');
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve)); base='http://127.0.0.1:'+server.address().port+'/';
  context=await chromium.launchPersistentContext(path.join(temp,'profile'),{executablePath:process.env.CHROME,headless:true,acceptDownloads:true,timezoneId:'UTC'});
  page=await context.newPage(); const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await fixed('2027-01-01T23:59:50Z'); await page.goto(base);
  for (const i of [0, 1]) await page.locator('[type=password]').nth(i).fill(pass);
  await click('Create library'); await click('Capture'); await page.locator('textarea').fill('yesterday root'); await click('Save'); await see('Saved on this device');
  const before=await exported(); assert.equal(before.events.length,1);
  await click('Capture'); await page.locator('textarea').fill('midnight retained draft');
  await page.locator('input[type=file]').setInputFiles(file('retained.bin',[0,255,9]));
  await page.locator('input[name=target]').last().check();
  await fixed('2027-01-02T00:00:01Z'); await click('Save'); await page.locator('#feedback').waitFor();
  await page.waitForFunction(()=>document.querySelector('#feedback')?.textContent);
  console.log('Stale destination:',await page.locator('#feedback').innerText(),'draft disabled:',await page.locator('textarea').isDisabled());
  assert.match(await page.locator('#feedback').innerText(),/previous day|choose a destination/i);
  assert(await page.locator('textarea').isEnabled()); assert.equal(await page.locator('textarea').inputValue(),'midnight retained draft');
  assert.deepEqual(await page.locator('input[type=file]').evaluate(el=>Array.from(el.files,f=>f.name)),['retained.bin']);
  assert.equal(await page.locator('input[name=target]:checked').count(),0); assert.equal(await page.locator('input[name=target]').count(),1);
  await click('Save'); await see('Choose a destination to save your draft.');
  assert(await page.locator('textarea').isEnabled());
  await page.getByLabel('New memory').check(); await click('Save'); await see('Saved on this device');
  const recovered=await exported(); assert.equal(recovered.events.length,3); assert.deepEqual(recovered.events[0],before.events[0]);
  assert.equal(recovered.events[1].day,'2027-01-02'); assert.equal(recovered.events[1].target,null);
  assert.equal(recovered.events[2].target,recovered.events[1].id); assert.deepEqual(decode(recovered.events[2].data),Uint8Array.of(0,255,9));
  // Delay one real file read across midnight, then abort the transaction once.
  await fixed('2027-01-02T23:59:59Z'); await click('Capture'); await page.locator('textarea').fill('prepared batch');
  await page.locator('input[type=file]').setInputFiles([file('first.bin',[2,3]),file('second.bin',[4,5])]);
  await page.locator('input[name=target]').last().check();
  await page.evaluate(()=>{
    const read=File.prototype.arrayBuffer;window.readStarted=false;
    File.prototype.arrayBuffer=async function(...args){File.prototype.arrayBuffer=read;window.readStarted=true;await new Promise(r=>window.resumeRead=r);return read.apply(this,args);};
    const put=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...args){IDBObjectStore.prototype.put=put;window.refusedBox=args[0];const req=put.apply(this,args);this.transaction.abort();return req;};
  });
  await click('Save'); await page.waitForFunction(()=>window.readStarted); await fixed('2027-01-03T00:00:01Z'); await page.evaluate(()=>window.resumeRead());
  await see('Storage unavailable or full. Nothing saved.');
  assert(await page.locator('textarea').isDisabled());
  const refused=(await open(await page.evaluate(()=>window.refusedBox),pass)).lib;
  assert.equal(refused.events.length,6);
  const batch=refused.events.slice(3);assert.equal(batch.length,3);
  for(const e of batch){assert.equal(e.day,'2027-01-02');assert.equal(e.at,'2027-01-02T23:59:59.000Z');assert.equal(e.target,recovered.events[1].id);}
  await click('Save'); await see('Saved on this device');
  assert.deepEqual(await exported(),refused); await page.reload();await unlock();
  assert.deepEqual(await exported(),refused);assert.deepEqual(errors,[]);
  console.log('PASS stale target refusal preserved editable draft and original, explicit new target; batch across midnight retained exact instant/target/IDs after abort and retry; one commit survived restart');
  // A restored historical device is opaque: never infer a browser platform.
  await context.close();context=undefined;
  context=await chromium.launchPersistentContext(path.join(temp,'restored'),{executablePath:process.env.CHROME,headless:true,acceptDownloads:true,timezoneId:'UTC'});
  page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  await fixed('2027-01-03T12:00:00Z');await page.goto(base);await click('Restore encrypted backup');
  const backup=await seal(refused,await derive(pass));
  await page.locator('dialog input[type=file]').setInputFiles({name:'fixture.recall',mimeType:'application/octet-stream',buffer:Buffer.from(JSON.stringify(backup))});
  await page.getByLabel('Backup passphrase').fill(pass);await click('Restore');await see('Restored on this device');
  const imported=await exported(); assert.notEqual(imported.device,refused.device);assert.deepEqual(imported.events,refused.events);
  await click('Capture');await page.locator('textarea').fill('local browser capture');await click('Save');await see('Saved on this device');
  assert.deepEqual(await page.locator('#device option').allTextContents(),['All devices','Device · '+refused.device.slice(0,6),'This browser · '+imported.device.slice(0,6)]);
  await page.getByLabel('Find anything').fill('prepared batch');await page.locator('#device').selectOption(refused.device);
  await see('1 memory · 1 capture');await page.locator('.card').click();
  await page.getByText(new RegExp('Browser input · Device · '+refused.device.slice(0,6))).waitFor();
  await page.keyboard.press('Escape');await page.locator('#device').selectOption(imported.device);await see('No matches on this device. Try all devices or a different keyword.');
  await page.getByLabel('Find anything').fill('local browser capture');await see('1 memory · 1 capture');await page.locator('.card').click();
  await page.getByText(new RegExp('Browser input · This browser · '+imported.device.slice(0,6))).waitFor();assert.deepEqual(errors,[]);
  console.log('PASS imported-device label neutral and local device explicit; source provenance, filter, search and detail retained');
}
async function testCap() {
  const {empty,capture,append,derive,seal,decode,limit}=await import('../library.mjs');
  const {createHash}=require('node:crypto');
  const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
  const library=empty(), MiB=1024*1024;
  for (const [index,size] of [8,8,7].entries()) {
    append(library,await capture(library,null,new Uint8Array(size*MiB).fill(index+1),`prior-${index}.bin`,'application/octet-stream','Synthetic','File'));
  }
  assert(Buffer.byteLength(JSON.stringify(library))<limit);
  const box=await seal(library,await derive(pass));
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));base='http://127.0.0.1:'+server.address().port+'/';
  context=await chromium.launchPersistentContext(path.join(temp,'cap'),{executablePath:process.env.CHROME,headless:true,acceptDownloads:true,timezoneId:'UTC'});
  page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(60000);
  await page.goto(base);await click('Restore encrypted backup');
  await page.locator('dialog input[type=file]').setInputFiles({name:'near-cap.recall',mimeType:'application/octet-stream',buffer:Buffer.from(JSON.stringify(box))});
  await page.getByLabel('Backup passphrase').fill(pass);await click('Restore');await see('Restored on this device');
  const before=await exported();assert.equal(before.events.length,3);assert.equal(hash(before.events),hash(library.events));
  await click('Capture');await page.locator('textarea').fill('near-cap retained draft');
  await page.locator('input[type=file]').setInputFiles(file('too-large.bin',Buffer.alloc(2*MiB,42)));
  await page.evaluate(()=>{const put=IDBObjectStore.prototype.put;window.writeCount=0;IDBObjectStore.prototype.put=function(...args){window.writeCount++;return put.apply(this,args);};});
  await click('Save');await see('Local library limit reached. Export a backup. Nothing saved.');
  console.log('Aggregate cap:',await page.locator('#feedback').innerText(),'draft disabled:',await page.locator('textarea').isDisabled());
  assert(await page.locator('textarea').isEnabled());assert.equal(await page.locator('textarea').inputValue(),'near-cap retained draft');
  assert.deepEqual(await page.locator('input[type=file]').evaluate(el=>Array.from(el.files,f=>f.name)),['too-large.bin']);
  assert.equal(await page.evaluate(()=>window.writeCount),0);
  await page.locator('input[type=file]').setInputFiles(file('smaller.bin',[1,128,255]));await click('Save');await see('Saved on this device');
  assert.equal(await page.evaluate(()=>window.writeCount),1);
  const after=await exported();assert.equal(after.events.length,5);assert.equal(hash(after.events.slice(0,3)),hash(before.events));
  assert.equal(after.events[3].target,null);assert.equal(after.events[4].target,after.events[3].id);
  assert.deepEqual(decode(after.events[4].data),Uint8Array.of(1,128,255));assert.deepEqual(errors,[]);
  console.log('PASS serialized cap refused before DB put, draft/file editable, smaller re-selection saved exactly once, all prior originals preserved');
}
// Quota override is confined to a fresh temporary Chromium profile and origin.
// Never crash a shared browser. Only the disposable test page is targeted.
async function testPressure() {
  const { decode } = await import('../library.mjs');
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  base = 'http://127.0.0.1:' + server.address().port + '/';
  const origin = new URL(base).origin;
  context = await chromium.launchPersistentContext(path.join(temp, 'pressure'), {
    executablePath: process.env.CHROME, headless: true, acceptDownloads: true,
  });
  context.setDefaultTimeout(15000);
  page = await context.newPage();
  await page.goto(base);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  const session = await context.newCDPSession(page);
  const MiB = 1024 * 1024;
  const quota = quotaSize => session.send('Storage.overrideQuotaForOrigin', { origin, quotaSize });
  await quota(MiB);
  assert.equal((await session.send('Storage.getUsageAndQuota', { origin })).quota, MiB);
  for (const field of await page.locator('[type=password]').all()) await field.fill(pass);
  await click('Create library');
  await click('Capture');
  await page.locator('textarea').fill('before pressure');
  await click('Save');
  await see('1 memory · 1 capture');
  const before = await exported();
  console.log("Initial encrypted backup verified");
  const stored = () => page.evaluate(() => new Promise((resolve, reject) => {
    const request = indexedDB.open('recall-local');
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const get = db.transaction('vault').objectStore('vault').get(1);
      get.onsuccess = () => resolve(get.result);
      get.onerror = () => reject(get.error);
      db.close();
    };
  }));
  const box = await stored();
  await click('Capture');
  await page.locator('[name=target]').last().check();
  const bytes = Buffer.alloc(2 * MiB, 17);
  await page.locator('input[type=file]').setInputFiles(file('append.bin', bytes));
  await click('Save');
  await page.waitForFunction(() => document.querySelector("#feedback")?.textContent || !document.querySelector("dialog"));
  assert(await page.locator("#save").count(), "quota not enforced on append");
  await see('Storage unavailable or full. Nothing saved.');
  assert.deepEqual(await stored(), box);
  console.log("Quota refusal preserved ciphertext");
  assert(await page.locator('input[type=file]').isDisabled());
  assert.equal(await page.locator('[name=target]:checked').inputValue(), before.events[0].id);
  await quota(32 * MiB);
  await click('Save');
  await see('1 memory · 2 captures');
  // Wait for the new count, since a prior toast might still be on screen.
  console.log("Retry committed");
  const crashed = page.waitForEvent('crash');
  void session.send('Page.crash').catch(() => {});
  await crashed;
  console.log("Observed renderer crash");
  await context.close();
  context = await chromium.launchPersistentContext(path.join(temp, "pressure"), {
    executablePath: process.env.CHROME, headless: true, acceptDownloads: true,
  });
  context.setDefaultTimeout(15000);
  await context.setOffline(true);
  page = await context.newPage();
  await page.goto(base);
  await unlock();
  console.log("Reopened offline");
  await see('1 memory · 2 captures');
  const after = await exported();
  assert.equal(after.events.length, 2);
  assert.deepEqual(after.events[0], before.events[0]);
  assert.equal(after.events[1].target, before.events[0].id);
  assert.equal(after.events[1].name, 'append.bin');
  assert.deepEqual(Buffer.from(decode(after.events[1].data)), bytes);
  console.log('PASS origin quota refusal, unchanged encrypted snapshot, single retry, renderer crash, offline recovery and exact append');
}
(process.env.PRESSURE_ONLY ? testPressure() : process.env.CAP_ONLY ? testCap() : test()).catch(err=>{console.error(err);process.exitCode=1;}).finally(async()=>{await context?.close();server.close();fs.rmSync(temp,{recursive:true,force:true});});
