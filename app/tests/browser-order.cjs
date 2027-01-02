// Synthetic multi-day regression via the actual browser UI and exported v1 format.
const { chromium, webkit } = require('playwright');
const useWebKit = process.env.WEBKIT === '1';
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'recall-order-'));
const server = http.createServer((req, res) => {
  const file = req.url === '/' ? 'index.html' : req.url.slice(1);
  if (!/^(?:[a-z.]+|assets\/[A-Za-z0-9._-]+)$/.test(file)) return res.writeHead(404).end();
  const type = { html:'text/html', css:'text/css', js:'text/javascript', mjs:'text/javascript' }[file.split('.').at(-1)];
  const source = path.join(__dirname, '..', 'dist', file);
  if (!type || !fs.existsSync(source)) return res.writeHead(404).end();
  res.setHeader('Content-Type', type);
  res.end(fs.readFileSync(source));
});
let context;
async function test() {
  const { empty, capture, append, derive, seal, day } = await import('../library.mjs');
  const lib = empty(), pass = 'synthetic-order-only';
  const dates = [new Date(2020, 1, 28, 10), new Date(2020, 1, 29, 10), new Date(2020, 1, 29, 11)];
  for (const [index, stamp] of dates.entries()) {
    const event = await capture(lib, index === 2 ? lib.events[1].id : null,
      new TextEncoder().encode(['order older', 'order new root', 'order newest append'][index]),
      'note.txt', 'text/plain', 'Synthetic', 'Note');
    event.at = stamp.toISOString(); event.day = day(stamp); event.time = stamp.toTimeString().slice(0,5);
    append(lib, event);
  }
  const secondary = { ...lib, device: crypto.randomUUID() };
  for (let hour = 0; hour < 24; hour++) {
    const saved = await capture(hour % 2 ? secondary : lib, null,
      new TextEncoder().encode("hour " + hour), "hour.txt", "text/plain", "Synthetic",
      "Note", new Date(2020, 1, 27, hour, 30));
    append(lib, saved);
  }
  const late = lib.events.at(-1);
  append(lib, await capture(secondary, late.id, new TextEncoder().encode("late addition"),
    "late.txt", "text/plain", "Synthetic", "Note", new Date(2020, 1, 27, 23, 45)));
  const box = await seal(lib, await derive(pass));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  context = await (useWebKit ? webkit : chromium).launchPersistentContext(path.join(temp,'profile'), {
    executablePath: useWebKit ? undefined : process.env.CHROME, headless: true, viewport: {width: 1200,height:800},
    acceptDownloads: true,
  });
  const page = await context.newPage();
  const click = name => page.getByRole('button',{name,exact:true}).click();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(base);
  await click('Restore encrypted backup');
  await page.locator('dialog input[type=file]').setInputFiles({name:'fixture.recall',mimeType:'application/octet-stream',buffer:Buffer.from(JSON.stringify(box))});
  await page.getByLabel('Backup passphrase').fill(pass);
  await click('Restore');
  await page.getByLabel('Find anything').fill('order');
  await page.getByText('2 memories · 3 captures',{exact:true}).waitFor();
  const search = page.getByLabel("Find anything");
  await search.fill("Synthetic 2020-02-29 11:00 order");
  await page.getByText("1 memory · 1 capture", { exact: true }).waitFor();
  await page.locator(".card").click();
  assert.equal(await page.locator("article p").first().textContent(), "order newest append");
  await page.keyboard.press("Escape");
  await search.fill("Device 2020-02-27 hour 23:30");
  await page.getByText("1 memory · 1 capture", {exact:true}).waitFor();
  for (const width of [320,375,414,1200]) {
    await page.setViewportSize({width,height:700});
    assert.match(await page.locator(".card").innerText(), /hour 23/);
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
    if (process.env.SHOTS) await page.screenshot({path:path.join(process.env.SHOTS, "query-" + width + ".png")});
  }
  await page.locator("#device").selectOption(lib.device);
  await page.locator(".empty").waitFor();
  await page.locator("#device").selectOption("");
  await search.fill("root append");
  await page.locator(".empty").waitFor();
  await search.fill("order");
  await page.getByText("2 memories · 3 captures", { exact: true }).waitFor();
  // Both modes should start with the most recent matching capture; date labels distinguish identical times.
  const actual = {cards: await page.locator('.card strong').allTextContents(), label: await page.locator('.card').first().innerText()};
  assert.deepEqual(await page.locator(".result-day").allTextContents(), ["2020-02-29", "2020-02-28"]);
  assert.match(actual.label, /11:00/);
  assert.match(actual.label, /Synthetic/);
  await click('Timeline');
  assert.equal(await page.getByRole("slider").count(), 0);
  actual.timeline = await page.locator('.entry span').allTextContents();
  actual.times = await page.locator('.entry time').allTextContents();
  console.log(JSON.stringify(actual));
  assert.deepEqual(actual.cards, ['order newest append','order older']);
  assert.deepEqual(await page.locator(".result-day").allTextContents(), []);
  assert.deepEqual(actual.timeline, ['order newest append','order new root','order older']);
  assert.deepEqual(actual.times, ['2020-02-29 11:00','2020-02-29 10:00','2020-02-28 10:00']);
  for (const width of [320,375,414,1200]) {
    await page.setViewportSize({width,height:700});
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
  }
  await page.locator('.entry').first().press('Enter');
  await page.getByText('order newest append',{exact:true}).last().waitFor();
  await page.keyboard.press('Escape');
  await click('Clear');
  await page.getByLabel('Pick date').fill('2020-02-29');
  assert.deepEqual(await page.locator('.entry span').allTextContents(), ['order new root','order newest append']);
  assert.deepEqual(await page.locator('.entry time').allTextContents(), ['10:00','11:00']);
  const slider = page.getByRole("slider", { name: "Scrub through hours of day" });
  for (const width of [320, 375, 414, 1200]) {
    await page.setViewportSize({ width, height: 700 });
    await slider.press("Home");
    assert.equal(await slider.getAttribute("aria-valuetext"), "00:00");
    await slider.press("Enter");
    assert.equal(await page.evaluate(() => document.activeElement.querySelector("time")?.textContent), "10:00");
    await slider.press("End");
    await slider.press("Enter");
    assert.equal(await page.evaluate(() => document.activeElement.querySelector("time")?.textContent), "11:00");
    await click("Jump to 06:00");
    assert.equal(await page.evaluate(() => document.activeElement.querySelector("time")?.textContent), "10:00");
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
    if (process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, "rail-" + width + ".png") });
  }
  await click("Previous day");
  assert.equal(await slider.getAttribute("aria-valuetext"), "10:00");
  await click("Previous day");
  assert.deepEqual(await page.locator(".time-period").allTextContents(), ["Morning", "Afternoon", "Evening"]);
  await page.getByRole("button", { name: /Jump to Afternoon captures/ }).click();
  assert.equal(await page.evaluate(() => document.activeElement.querySelector("time")?.textContent), "12:30");
  assert.equal(await slider.getAttribute("aria-valuetext"), "12:00");
  await slider.press("End");
  const stream = page.locator(".day-stream .Timeline");
  assert(await stream.evaluate(el => el.scrollTop > 0));
  const row = stream.locator(".entry").filter({ hasText: "hour 23" });
  for (const width of [1200, 375]) {
    await page.setViewportSize({ width, height: 700 });
    for (const action of ["Back", "Close"]) {
      await row.evaluate(el => el.scrollIntoView({block: "center"}));
      const position = () => stream.evaluate(el => [el.scrollTop, window.scrollY]);
      const before = await position();
      assert(before[0] > 0);
      // Also exercise browsers that do not focus clicked buttons by default.
      if (!useWebKit && action === "Close") {
        await page.locator("#device").evaluate(el => el.focus({preventScroll:true}));
        await row.evaluate(el => el.addEventListener("mousedown", e => e.preventDefault(), {once:true}));
      }
      await row.click();
      await click("Next");
      await page.locator("article").getByText("late addition", {exact:true}).waitFor();
      await click(action);
      await page.locator("dialog").waitFor({state:"detached"});
      assert(await row.evaluate(el => el === document.activeElement), `return to clicked entry at ${width} via ${action}`);
      assert.deepEqual(await position(), before);
    }
  }
  console.log("PASS direct late entry, switch capture, Back/Close focus and scroll");
  await slider.press("Home");
  assert.equal(await stream.evaluate(el => el.scrollTop), 0);
  await page.locator("#device").selectOption(secondary.device);
  assert.equal(await slider.getAttribute("aria-valuetext"), "01:00");
  await click("Jump to 12:00");
  assert.equal(await page.evaluate(() => document.activeElement.querySelector("time")?.textContent), "13:30");
  const scrollTop = await stream.evaluate(el => el.scrollTop);
  await page.keyboard.press("Enter");
  await page.locator("article").waitFor();
  await page.keyboard.press("Escape");
  assert.equal(await stream.evaluate(el => el.scrollTop), scrollTop);
  await page.locator("#device").selectOption("");
  await click("Next day");
  await click("Next day");
  // Cancelling a new draft must neither save it nor affect the existing library.
  await click('Capture');
  await page.locator('textarea').fill('order cancelled draft');
  await page.keyboard.press('Escape');
  await page.getByLabel('Find anything').fill('order');
  await page.getByText('2 memories · 3 captures',{exact:true}).waitFor();
  assert.equal(await page.getByText('order cancelled draft',{exact:true}).count(),0);
  // Offline restart must serve the new shell and preserve the encrypted library.
  await page.evaluate(() => navigator.serviceWorker.ready.then(()=>true));
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  await page.locator('[type=password]').fill(pass);
  await click('Unlock');
  await page.getByLabel('Find anything').fill('order');
  await page.getByText('2 memories · 3 captures',{exact:true}).waitFor();
  assert.deepEqual(await page.locator('.card strong').allTextContents(), ['order newest append','order older']);
  await search.fill("NOTE.txt  NEWEST  2020-02-29");
  await page.getByText("1 memory · 1 capture", {exact:true}).waitFor();
  await page.locator(".card").press("Enter");
  assert.equal(await page.locator("article p").first().textContent(), "order newest append");
  assert.deepEqual(errors, []);
  console.log('PASS cross-day search Glance/Timeline, date labels, Today ascending, responsive widths, detail keyboard, encrypted restore, offline reopen');
}
test().catch(err=>{console.error(err);process.exitCode=1;}).finally(async()=>{
  await context?.close(); server.close(); fs.rmSync(temp,{recursive:true,force:true});
});
