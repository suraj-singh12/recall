// Real production entry point, two tabs sharing IndexedDB. Synthetic data only.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const baseline = process.env.FIRST_RUN_BASELINE === "1";
const server = http.createServer((req, res) => {
  const file = req.url === "/" ? "index.html" : req.url.slice(1);
  const type = { html: "text/html", css: "text/css", js: "text/javascript" }[file.split(".").at(-1)];
  const source = path.join(__dirname, "..", "dist", file);
  if (!type || !/^(?:[a-z.]+|assets\/[A-Za-z0-9._-]+)$/.test(file) || !fs.existsSync(source))
    return res.writeHead(404).end();
  res.setHeader("Content-Type", type);
  res.end(fs.readFileSync(source));
});
const pass = "synthetic-winning-pass";
const stalePass = "synthetic-stale-pass";
const note = "First library must survive";
const click = (page, name) => page.getByRole("button", { name, exact: true }).click();
const see = (page, text) => page.getByText(text, { exact: true }).first().waitFor();
async function create(page, password = pass) {
  for (const input of await page.locator("[type=password]").all()) await input.fill(password);
  await click(page, "Create library");
}
async function box(page) {
  return page.evaluate(() => new Promise((resolve, reject) => {
    const request = indexedDB.open("recall-local", 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result, tx = db.transaction("vault"), read = tx.objectStore("vault").get(1);
      tx.oncomplete = () => { db.close(); resolve(read.result); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  }));
}
async function prepareRestore(page, backup) {
  await click(page, "Restore encrypted backup");
  await page.locator("#import [type=file]").setInputFiles({
    name: "synthetic.recall", mimeType: "application/octet-stream",
    buffer: Buffer.from(JSON.stringify(backup)),
  });
  await page.locator("#import [type=password]").fill(pass);
}
async function abortNextWrite(page) {
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      IDBObjectStore.prototype.put = put;
      const request = put.apply(this, args);
      this.transaction.abort();
      return request;
    };
  });
}
async function test() {
  const { derive, seal, open } = await import("../library.mjs");
  const { saved } = await import("./authority-fixtures.mjs");
  const backup = await seal(saved.library, await derive(pass));
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch({ executablePath: process.env.CHROME });
  console.log(`Chromium ${browser.version()}; baseline=${baseline}`);
  try {
    for (const operation of ["create", "restore"]) {
      const context = await browser.newContext({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 2 });
      try {
        const errors = [], first = await context.newPage(), stale = await context.newPage();
        for (const page of [first, stale]) {
          page.setDefaultTimeout(6000);
          page.on("pageerror", error => errors.push(error.message));
          await page.goto(base);
          await see(page, "Create a local library");
        }
        if (operation === "restore") await prepareRestore(stale, backup);
        await create(first);
        await click(first, "Capture");
        await first.locator("textarea").fill(note);
        await click(first, "Save");
        await see(first, "Saved on this device");
        const original = await box(first);
        assert.equal((await open(original, pass)).lib.events.length, 1);
        if (operation === "create") await create(stale, stalePass);
        else await click(stale, "Restore");
        if (baseline) {
          await see(stale, "Storage unavailable or full. Nothing saved.");
          assert.equal(await stale.getByRole("button", { name: "Unlock", exact: true }).count(), 0);
        } else {
          await see(stale, "Unlock your library");
          await see(stale, "A library was created in another tab. Unlock it to continue. Nothing was replaced.");
          assert.equal(await stale.locator("dialog").count(), 0);
          assert.equal(await stale.getByRole("button", { name: "Create library", exact: true }).count(), 0);
          assert.equal(await stale.locator("[type=password]").inputValue(), "");
        }
        assert.deepEqual(await box(stale), original);
        if (process.env.SHOTS && operation === "create") {
          await stale.screenshot({ path: path.join(process.env.SHOTS, baseline ? "before.png" : "after.png") });
          await stale.setViewportSize({ width: 375, height: 812 });
          assert(await stale.evaluate(() => document.body.scrollWidth <= innerWidth));
          await stale.screenshot({ path: path.join(process.env.SHOTS, baseline ? "before-mobile.png" : "after-mobile.png") });
        }
        if (baseline) await stale.reload();
        await stale.locator("[type=password]").fill(stalePass);
        await click(stale, "Unlock");
        await see(stale, "Wrong passphrase or damaged backup. Nothing changed.");
        assert.deepEqual(await box(stale), original);
        await stale.locator("[type=password]").fill(pass);
        await click(stale, "Unlock");
        await see(stale, note);
        assert.deepEqual(await box(stale), original);
        await stale.reload();
        await stale.locator("[type=password]").fill(pass);
        await click(stale, "Unlock");
        await see(stale, note);
        assert.deepEqual(errors, []);
        console.log(`${baseline ? "REPRO" : "PASS"} two-tab ${operation}: original ciphertext unchanged, correct unlock and reopen`);
      } finally { await context.close(); }
    }
    for (const operation of ["create", "restore"]) {
      const context = await browser.newContext();
      try {
        const page = await context.newPage();
        page.setDefaultTimeout(6000);
        await page.goto(base);
        await see(page, "Create a local library");
        if (operation === "restore") await prepareRestore(page, backup);
        await abortNextWrite(page);
        if (operation === "create") await create(page);
        else await click(page, "Restore");
        await see(page, "Storage unavailable or full. Nothing saved.");
        assert.equal(await box(page), undefined);
        if (operation === "create") await click(page, "Create library");
        else {
          assert.equal(await page.locator("#import [type=file]").evaluate(el => el.files.length), 1);
          await click(page, "Restore");
        }
        await click(page, "Settings");
        const result = (await open(await box(page), pass)).lib;
        if (operation === "restore") assert.deepEqual(result.events, saved.library.events);
        else assert.equal(result.events.length, 0);
        console.log(`PASS genuine ${operation} transaction abort: storage error, inputs retained, retry succeeds`);
      } finally { await context.close(); }
    }
  } finally { await browser.close(); }
}
test().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => server.close());
