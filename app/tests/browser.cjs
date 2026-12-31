// Run with an existing Playwright installation and an explicit Chrome executable.
const { chromium } = require("playwright");
const fs = require("node:fs"),
  path = require("node:path"),
  http = require("node:http"),
  assert = require("node:assert/strict");
const temp = fs.mkdtempSync(
  path.join(require("node:os").tmpdir(), "recall-test-"),
);
const server = http.createServer((req, res) => {
  const file = req.url === "/" ? "index.html" : req.url.slice(1);
  const type = {
    html: "text/html",
    css: "text/css",
    js: "text/javascript",
    mjs: "text/javascript",
  }[file.split(".").at(-1)];
  if (
    !/^[a-z.]+$/.test(file) ||
    !type ||
    !fs.existsSync(path.join(__dirname, "..", file))
  )
    return res.writeHead(404).end();
  res.setHeader("Content-Type", type);
  res.end(fs.readFileSync(path.join(__dirname, "..", file)));
});
let ctx, page, base;
const errors = [];
const click = (name) => page.getByRole("button", { name, exact: true }).click();
const see = (s) =>
  page.getByText(s, { exact: true }).first().waitFor({ timeout: 3000 });
const pass = "synthetic-only-recall";
const note = "Café 東京 meeting";
const picture = {
  name: "sun.png",
  mimeType: "image/png",
  buffer: Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
    "base64",
  ),
};
async function start(name) {
  ctx = await chromium.launchPersistentContext(path.join(temp, name), {
    executablePath: process.env.CHROME,
    headless: true,
    acceptDownloads: true,
    viewport: { width: 1200, height: 800 },
    deviceScaleFactor: 0.65,
    args: [
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
    ],
  });
  console.log(ctx.browser().version());
  ctx.setDefaultTimeout(4000);
  ctx.on("page", (p) => p.on("pageerror", (err) => errors.push(err.message)));
  page = await ctx.newPage();
}
async function snap(name) {
  assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
  if (process.env.SHOTS)
    await page.screenshot({
      path: path.join(process.env.SHOTS, name + ".png"),
    });
}
async function test() {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  base = "http://127.0.0.1:" + server.address().port + "/";
  await start("source");
  await page.goto(base);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  for (const input of await page.locator("[type=password]").all())
    await input.fill(pass);
  await click("Create library");
  await click("Capture");
  await page.locator("textarea").fill(note);
  await page.locator("[type=file]").setInputFiles(picture);
  await click("Save");
  await see("Saved on this device");
  const other = await ctx.newPage();
  await other.goto(base);
  await other.locator("[type=password]").fill(pass);
  await other.getByText("Unlock", { exact: true }).click();
  await other.getByText("Capture", { exact: true }).click();
  await other.locator("textarea").fill("stale");
  await click("Capture");
  await page.locator("textarea").fill("https://example.org/");
  await page.locator("input[type=radio]").last().check();
  await click("Save");
  await see("1 memory · 3 captures");
  await other.getByText("Save", { exact: true }).click();
  await other.getByText(/another tab/).waitFor();
  await other.close();
  await click("Capture");
  await click("Record voice");
  await page.waitForTimeout(500);
  await click("Stop recording");
  await see("Record again");
  await click("Save");
  await see("2 memories · 4 captures");
  await click("Settings");
  await click("Close");
  await snap("wide");
  await page.locator(".card").first().click();
  await click("Next");
  const download = page.waitForEvent("download");
  await page.getByText("Download original").click();
  assert.deepEqual(
    fs.readFileSync(await (await download).path()),
    picture.buffer,
  );
  await click("Back");
  await click("Timeline");
  await page.getByLabel("Find anything").fill("東京");
  await see("1 memory · 1 capture");
  await click("Clear");
  await click("Glance");
  await page.setViewportSize({ width: 320, height: 700 });
  await snap("narrow");
  await page.locator(".card").first().click();
  await click("Next");
  await snap("detail");
  await click("Previous");
  await click("Back");
  await click("Settings");
  const out = page.waitForEvent("download");
  await click("Export encrypted backup");
  const data = fs.readFileSync(await (await out).path(), "utf8");
  assert(!data.includes("東京") && !data.includes("sun.png"));
  await click("Lock library");
  await see("Unlock your library");
  await ctx.close();
  await new Promise((r) => server.close(r));
  await start("source");
  await ctx.setOffline(true);
  await page.goto(base);
  await page.locator("[type=password]").fill(pass);
  await click("Unlock");
  await see("2 memories · 4 captures");
  console.log(
    "PASS capture, append, original bytes, tab conflict, synthetic mic, search, layouts, offline restart",
  );
  await ctx.close();
  await new Promise((r) =>
    server.listen(Number(new URL(base).port), "127.0.0.1", r),
  );
  await start("restore");
  await page.goto(base);
  await click("Restore encrypted backup");
  const set = async (text, pw) => {
    await page
      .locator("dialog input[type=file]")
      .setInputFiles({
        name: "test.recall",
        mimeType: "application/octet-stream",
        buffer: Buffer.from(text),
      });
    await page.locator("dialog [type=password]").fill(pw);
    await click("Restore");
    await page.waitForFunction(
      () =>
        document.querySelector("#feedback")?.textContent ||
        !document.querySelector("dialog[open]"),
    );
  };
  await set(data, "wrong");
  await see("Wrong passphrase or damaged backup. Nothing changed.");
  await page.evaluate(
    () => (document.querySelector("#feedback").textContent = ""),
  );
  const box = JSON.parse(data);
  box.cipher = (box.cipher.startsWith("A") ? "B" : "A") + box.cipher.slice(1);
  await set(JSON.stringify(box), pass);
  await see("Wrong passphrase or damaged backup. Nothing changed.");
  await set(data, pass);
  await see("2 memories · 4 captures");
  await page.reload();
  await page.locator("[type=password]").fill(pass);
  await click("Unlock");
  await see("2 memories · 4 captures");
  assert.deepEqual(errors, []);
  console.log("PASS wrong password, tamper refusal, restored reopen");
}
test()
  .catch(async (err) => {
    console.error(
      err,
      errors,
      await page
        ?.locator("body")
        .innerText()
        .catch(() => ""),
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    await ctx?.close();
    server.close();
    fs.rmSync(temp, { recursive: true, force: true });
  });
