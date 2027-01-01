// Synthetic shell 03 -> 04 upgrade against the actual browser, same origin/profile.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const old = process.env.BASELINE_APP;
const targetVersion = process.env.TARGET_SHELL_VERSION || '08';
const baselineVersion = process.env.BASELINE_SHELL_VERSION || '07';
assert(['08'].includes(targetVersion));assert(/^(0[3-7]|08-[a-f0-9]{12})$/.test(baselineVersion));
assert(old, 'Set BASELINE_APP to app/ at b36c741');
const corrected = path.join(__dirname, '..', 'dist');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'recall-upgrade-'));
let served = old;
const server = http.createServer((req, res) => {
  const file = req.url === '/' ? 'index.html' : req.url.slice(1);
  if (!/^(?:[a-z.]+|assets\/[A-Za-z0-9._-]+)$/.test(file)) return res.writeHead(404).end();
  const type = { html:'text/html', css:'text/css', js:'text/javascript', mjs:'text/javascript' }[file.split('.').at(-1)];
  const source = path.join(served, file);
  if (!type || !fs.existsSync(source)) return res.writeHead(404).end();
  res.setHeader('Content-Type', type);
  res.setHeader('Cache-Control', 'no-store');
  res.end(fs.readFileSync(source));
});
let context, page;
const errors = [];
const password = 'synthetic-upgrade-only';
const click = name => page.getByRole('button',{name,exact:true}).click();
async function start() {
  context = await chromium.launchPersistentContext(path.join(temp,'profile'), {
    executablePath: process.env.CHROME, headless: true, acceptDownloads: true,
    viewport: {width: 1200,height:800},
  });
  page = context.pages()[0] || await context.newPage();
  page.on('pageerror', e => errors.push(e.message));
}
async function exportBox() {
  await click('Settings');
  const out = page.waitForEvent('download');
  await click('Export encrypted backup');
  const contents = fs.readFileSync(await (await out).path());
  await click('Close');
  return contents;
}
async function unlock() {
  await page.locator('[type=password]').fill(password);
  await click('Unlock');
  await page.getByRole('button',{name:'Capture',exact:true}).waitFor();
}
async function test() {
  const {empty,capture,append,derive,seal,open,decode} = await import('../library.mjs');
  const lib = empty(), original = Uint8Array.of(0,255,0,4,128);
  for (const [index, date] of ['2020-02-28','2020-02-29'].entries()) {
    const event = await capture(lib,null,new TextEncoder().encode(index ? 'upgrade newer' : 'upgrade older'),
      'note.txt','text/plain','Synthetic','Note');
    event.at = date + 'T10:00:00.000Z'; event.day = date; event.time = '10:00';
    append(lib,event);
  }
  const attachment = await capture(lib,lib.events[1].id,original,'original.bin','application/octet-stream','Synthetic','File');
  attachment.at = '2020-02-29T10:01:00.000Z'; attachment.day = '2020-02-29'; attachment.time = '10:01';
  append(lib,attachment);
  const fixture = await seal(lib,await derive(password));
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const prefix = 'recall-shell-' + base + '-';
  await start();
  await page.goto(base);
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  await page.reload();
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await page.waitForFunction(async name=>await caches.has(name),prefix+baselineVersion);
  await click('Restore encrypted backup');
  await page.locator('dialog input[type=file]').setInputFiles({name:'fixture.recall',mimeType:'application/octet-stream',buffer:Buffer.from(JSON.stringify(fixture))});
  await page.getByLabel('Backup passphrase').fill(password);
  await click('Restore');
  await page.getByRole('button',{name:'Capture',exact:true}).waitFor();
  const before = await exportBox();
  const saved = (await open(JSON.parse(before),password)).lib;
  assert.equal(saved.account,lib.account);
  assert.deepEqual(saved.events,lib.events);
  await page.getByLabel('Find anything').fill('upgrade');
  await click('Timeline');
  assert.deepEqual(await page.locator('.entry time').allTextContents(),baselineVersion==='03'?['10:00','10:00']:['2020-02-29 10:00','2020-02-28 10:00']);
  served = corrected;
  await page.evaluate(async()=>{const registration=await navigator.serviceWorker.ready; await registration.update();});
  await page.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting);
  assert.equal(await page.evaluate(async name=>await caches.has(name),prefix+baselineVersion),true);
  assert.equal(await page.evaluate(async names=>(await caches.keys()).some(key=>key!==names.old && key.startsWith(names.next+'-')),{old:prefix+baselineVersion,next:prefix+targetVersion}),true);
  // The old client remains intact until it closes; no forced activation.
  assert.deepEqual(await page.locator('.entry time').allTextContents(),baselineVersion==='03'?['10:00','10:00']:['2020-02-29 10:00','2020-02-28 10:00']);
  // Keep the browser running long enough for normal activation after the final
  // controlled client closes. A process shutdown immediately after close can
  // suspend activation; opening a new controlled tab too soon can delay it again.
  const keeper = await context.newPage();
  const session = await context.newCDPSession(keeper);
  let waitingVersion;
  let resolveActivated;
  const activated = new Promise(resolve => { resolveActivated = resolve; });
  session.on('ServiceWorker.workerVersionUpdated', ({versions}) => {
    for (const version of versions) {
      if (version.scriptURL !== base + 'sw.js') continue;
      if (version.status === 'installed') waitingVersion = version.versionId;
      if (waitingVersion && version.versionId === waitingVersion && version.status === 'activated') resolveActivated();
    }
  });
  await session.send('ServiceWorker.enable');
  await page.close();
  let deadline;
  try {
    await Promise.race([activated,new Promise((_,reject)=>{deadline=setTimeout(()=>reject(Error('New shell did not activate after last old client closed')),15000);})]);
  } finally { clearTimeout(deadline); }
  page = keeper;
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(base);
  await page.waitForFunction(async names=>!(await caches.has(names.old)) && (await caches.keys()).some(key=>key.startsWith(names.next+'-')),{old:prefix+baselineVersion,next:prefix+targetVersion});
  await page.reload();
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await unlock();
  await page.getByLabel('Find anything').fill('upgrade');
  await click('Timeline');
  assert.deepEqual(await page.locator('.entry time').allTextContents(),['2020-02-29 10:00','2020-02-28 10:00']);
  assert.deepEqual(await page.locator('.entry span').allTextContents(),['upgrade newer','upgrade older']);
  const after = await exportBox();
  assert.deepEqual(after,before,'Upgrade must not rewrite the encrypted library');
  const state = (await open(JSON.parse(after),password)).lib;
  assert.deepEqual(state,saved,'Every identity, event and original must survive');
  assert.deepEqual(decode(state.events[2].data),original);
  await context.close(); context = undefined;
  await new Promise(resolve=>server.close(resolve));
  await start();
  await context.setOffline(true);
  await page.goto(base);
  await unlock();
  await page.getByLabel('Find anything').fill('upgrade');
  await click('Timeline');
  assert.deepEqual(await page.locator('.entry time').allTextContents(),['2020-02-29 10:00','2020-02-28 10:00']);
  assert.deepEqual(await exportBox(),before);
  assert.deepEqual(errors,[]);
  console.log(`PASS shell ${baselineVersion} -> ${targetVersion} waited for old client close, retired old shell, preserved complete encrypted backup and identities/bytes, changed search order/labels, reopened offline`);
}
test().catch(err=>{console.error(err);process.exitCode=1;}).finally(async()=>{
  await context?.close(); server.close(); fs.rmSync(temp,{recursive:true,force:true});
});
