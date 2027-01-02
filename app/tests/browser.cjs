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
  if (req.url === "/seed")
    return res
      .writeHead(200, { "Content-Type": "text/html" })
      .end("<title>Cache fixture</title>");
  const file = req.url === "/" ? "index.html" : req.url.slice(1);
  const type = {
    html: "text/html",
    css: "text/css",
    js: "text/javascript",
    mjs: "text/javascript",
  }[file.split(".").at(-1)];
  if (
    !/^(?:[a-z.]+|assets\/[A-Za-z0-9._-]+)$/.test(file) ||
    !type ||
    !fs.existsSync(path.join(__dirname, "..", "dist", file))
  )
    return res.writeHead(404).end();
  res.setHeader("Content-Type", type);
  res.end(fs.readFileSync(path.join(__dirname, "..", "dist", file)));
});
let ctx, page, base;
const errors = [];
const click = (name) => page.getByRole("button", { name, exact: true }).click();
const see = (s) =>
  page.getByText(s, { exact: true }).first().waitFor({ timeout: 10000 });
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
  ctx.setDefaultTimeout(12000);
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
async function abortNextWrite() {
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      IDBObjectStore.prototype.put = put;
      const req = put.apply(this, args);
      this.transaction.abort();
      return req;
    };
  });
}
async function test() {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  base = "http://127.0.0.1:" + server.address().port + "/";
  await start("source");
  await page.goto(base + "seed");
  await page.evaluate(async () => {
    const cache = await caches.open("recall-shell-01");
    await cache.put("/", new Response("old"));
    await caches.open("other-app");
  });
  await page.goto(base);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.waitForFunction(
    async () =>
      !(await caches.has("recall-shell-01")) && (await caches.has("other-app")),
  );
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
  await other.locator("[name=target]").last().check();
  await other.locator("[type=file]").setInputFiles(picture);
  await click("Capture");
  await page.locator("textarea").fill("https://example.org/");
  await page.locator("input[type=radio]").last().check();
  await click("Save");
  await see("1 memory · 3 captures");
  // A committed append must invalidate an open draft in the other tab.
  await other.getByText(/another tab/).waitFor();
  await other.getByText(/review your draft/).waitFor();
  assert.equal(await other.getByText("sun.png", { exact: true }).count(), 0);
  await other.locator("[type=password]").fill("wrong");
  await other.getByText("Unlock", { exact: true }).click();
  await other.getByText(/Wrong passphrase/).waitFor();
  assert.equal(await other.locator(".card, dialog, textarea").count(), 0);
  await other.locator("[type=password]").fill(pass);
  await other.getByText("Unlock", { exact: true }).click();
  await other.getByText(/Draft recovered/).waitFor();
  assert.equal(await other.locator("textarea").inputValue(), "stale");
  assert.equal(await other.locator("[name=target]:checked").count(), 0);
  await other.getByText("sun.png", { exact: true }).first().waitFor();
  await other.getByText("Save", { exact: true }).click();
  await other.getByText("Choose a destination to save your draft.").waitFor();
  await other.close();
  await page.bringToFront();
  await click("Capture");
  await click("Record voice");
  await page.waitForTimeout(500);
  await click("Stop recording");
  await see("Record again");
  await click("Save");
  await see("2 memories · 4 captures");
  const theme = (value) =>
    page.waitForFunction(
      (v) => document.documentElement.dataset.theme === v,
      value,
    );
  await page.emulateMedia({ colorScheme: "dark" });
  await theme("dark");
  await click("Settings");
  const selected = async (name) =>
    assert.equal(
      await page
        .getByRole("button", { name, exact: true })
        .getAttribute("aria-pressed"),
      "true",
    );
  await selected("System");
  await click("Light");
  await theme("light");
  await selected("Light");
  await page.emulateMedia({ colorScheme: "light" });
  await page.getByRole("button", { name: "Dark", exact: true }).press("Enter");
  await theme("dark");
  await selected("Dark");
  await page.setViewportSize({ width: 320, height: 700 });
  assert(
    await page
      .locator("dialog")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  );
  await snap("appearance-320");
  await click("Close");
  await snap("dark-320");
  await page.setViewportSize({ width: 1200, height: 800 });
  await snap("dark-1200");
  await click("Settings");
  await click("System");
  await theme("light");
  await click("Close");
  assert(await page.getByRole("button", { name: "Next day" }).isDisabled());
  await click("Previous day");
  await see("No captures on this day.");
  await click("Next day");
  await see("2 memories · 4 captures");
  await page.getByLabel("Pick date").fill("2020-02-29");
  await see("2020-02-29");
  await click("Today");
  await see("2 memories · 4 captures");
  for (const width of [375, 414, 1200]) {
    await page.setViewportSize({ width, height: 800 });
    await snap("glance-" + width);
  }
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
  await page.locator(".items button").first().click();
  await click("Next");
  await snap("detail");
  await click("Previous");
  await click("Memory");
  assert(await page.locator(".items button").first().evaluate(e => e === document.activeElement));
  await click("Back");
  assert(
    await page
      .locator(".card")
      .first()
      .evaluate((e) => document.activeElement === e),
  );
  await click("Settings");
  await click("Dark");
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
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto(base);
  await theme("dark");
  console.log("PASS system changes, keyboard choice, dark offline restart");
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
    await page.locator("dialog input[type=file]").setInputFiles({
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
  // Append in a restored profile. A device filter must also constrain details.
  await click("Capture");
  await page.locator("textarea").fill("Second profile");
  await page.locator("input[type=radio]").nth(1).check();
  await click("Save");
  await see("2 memories · 5 captures");
  assert.equal(await page.locator("#device option").count(), 3);
  await page.locator("#device").selectOption({ index: 2 });
  await see("1 memory · 1 capture");
  await page.locator(".card").press("Enter");
  await see("Note · 1 of 1");
  await click("Delete memory");
  assert.equal(await page.locator(":focus").innerText(), "Cancel");
  await page.getByText(/all [2-4] captures/).waitFor();
  await click("Cancel");
  assert.equal(await page.locator(":focus").innerText(), "Delete memory");
  await page.keyboard.press("Escape");
  await page.locator("#device").selectOption({ index: 0 });
  await click("Capture");
  await page.evaluate(() => {
    const dt = new DataTransfer();
    dt.items.add(new File(["東京"], "pasted.txt", { type: "text/plain" }));
    document
      .querySelector("textarea")
      .dispatchEvent(
        new ClipboardEvent("paste", { bubbles: true, clipboardData: dt }),
      );
  });
  await see("pasted.txt");
  await page.locator("input[type=file]").setInputFiles({
    name: "empty.bin",
    mimeType: "application/octet-stream",
    buffer: Buffer.alloc(0),
  });
  await click("Save");
  await see("Choose nonempty files up to 8 MiB each.");
  await page.locator("input[type=file]").setInputFiles({
    name: "binary.bin",
    mimeType: "application/octet-stream",
    buffer: Buffer.from([0, 255, 0]),
  });
  await click("Save");
  await see("3 memories · 7 captures");
  await page.locator(".card").last().click();
  await page.getByText(/Preview unavailable/).waitFor();
  await click("Next");
  assert.equal(await page.locator(".file-text").textContent(), "東京");
  await click("Previous");
  const bin = page.waitForEvent("download");
  await page.getByText("Download original").click();
  assert.deepEqual(
    fs.readFileSync(await (await bin).path()),
    Buffer.from([0, 255, 0]),
  );
  await click("Back");
  await click("Capture");
  await page.evaluate(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      throw new DOMException("Denied", "NotAllowedError");
    };
  });
  await click("Record voice");
  await see("Microphone unavailable. Check permission or attach a recording.");
  await page.locator("textarea").fill("Retry after quota");
  await abortNextWrite();
  await click("Save");
  await see("Storage unavailable or full. Nothing saved.");
  await see("3 memories · 7 captures");
  await click("Save");
  await see("4 memories · 8 captures");
  await page.reload();
  await page.locator("[type=password]").fill(pass);
  await click("Unlock");
  await see("4 memories · 8 captures");
  console.log(
    "PASS dates, focus, device isolation, binary, synthetic paste, denied mic, aborted write and retry",
  );
  async function missedNotification(action) {
    const tab = await ctx.newPage();
    await tab.addInitScript(() => {
      window.BroadcastChannel = undefined;
      for (const type of ["focus", "visibilitychange", "pageshow"])
        window.addEventListener(type, e => e.stopImmediatePropagation(), true);
    });
    await tab.goto(base);
    await tab.locator("[type=password]").fill(pass);
    await tab.getByText("Unlock", { exact: true }).click();
    await tab.locator(".card").last().waitFor();
    if (action === "backup") await tab.getByText("Settings", { exact: true }).click();
    else if (action === "append") {
      await tab.getByText("Capture", { exact: true }).click();
      await tab.locator("textarea").fill("stale append");
      await tab.locator("[name=target]").last().check();
    } else await tab.locator(".card").last().click();
    return tab;
  }
  const backupTab = await missedNotification("backup");
  const originalTab = await missedNotification("original");
  const appendTab = await missedNotification("append");
  const stale = await ctx.newPage();
  await stale.goto(base);
  await stale.locator("[type=password]").fill(pass);
  await stale.getByText("Unlock", { exact: true }).click();
  await stale.locator(".card").last().click();
  await stale.getByText("Delete memory", { exact: true }).click();
  await page.bringToFront();
  await page.locator(".card").last().click();
  await click("Delete memory");
  assert.equal(await page.locator(":focus").innerText(), "Cancel");
  for (const width of [320, 375, 414, 1200]) {
    await page.setViewportSize({ width, height: 700 });
    await snap("delete-" + width);
    await page.emulateMedia({ colorScheme: "dark" });
    await snap("delete-dark-" + width);
    await page.emulateMedia({ colorScheme: "light" });
    assert(await page.locator("dialog").evaluate(d => d.scrollWidth <= d.clientWidth));
  }
  await abortNextWrite();
  await click("Delete permanently");
  await see("Storage unavailable or full. Nothing saved.");
  await see("4 memories · 8 captures");
  assert(await stale.getByText("Delete permanently").isVisible());
  await click("Delete permanently");
  await see("3 memories · 7 captures");
  for (const [tab, action] of [[backupTab, "Export encrypted backup"], [originalTab, "Download original"]]) {
    let downloaded = false;
    tab.on("download", () => { downloaded = true; });
    await tab.getByText(action, { exact: true }).click();
    await tab.getByText(/another tab/).waitFor();
    assert.equal(await tab.locator(".card, dialog").count(), 0);
    assert.equal(downloaded, false);
    await tab.close();
  }
  await appendTab.getByText("Save", { exact: true }).click();
  await appendTab.getByText(/another tab/).waitFor();
  assert.equal(await appendTab.locator(".card, dialog").count(), 0);
  await appendTab.close();
  await stale.getByText(/another tab/).waitFor();
  assert.equal(await stale.locator(".card, dialog").count(), 0);
  await stale.close();
  for (const signal of ["focus", "visibilitychange"]) {
    const tab = await ctx.newPage();
    await tab.goto(base);
    await tab.locator("[type=password]").fill(pass);
    await tab.getByText("Unlock", { exact: true }).click();
    await tab.locator(".card").first().waitFor();
    await tab.evaluate((signal) => {
      IDBObjectStore.prototype.get = () => { throw Error("Synthetic read failure"); };
      (signal === "focus" ? window : document).dispatchEvent(new Event(signal));
    }, signal);
    await tab.getByText(/Cannot verify local storage/).waitFor();
    assert.equal(await tab.locator(".card, dialog").count(), 0);
    await tab.close();
  }
  await ctx.setOffline(true);
  await page.reload();
  await page.locator("[type=password]").fill(pass);
  await click("Unlock");
  await see("3 memories · 7 captures");
  console.log("PASS delete scope, cancellation, abort, retry, stale tab and offline reload");
  const drop = (selector, name) => page.locator(selector).evaluate((element, name) => {
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(new File([Uint8Array.of(0, 255, 7)], name));
    const drop = new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer });
    element.dispatchEvent(drop);
    return drop.defaultPrevented;
  }, name);
  await page.locator("main").evaluate(element => {
    const dataTransfer = new DataTransfer();
    dataTransfer.setData("text/uri-list", "# link\r\nhttps://example.org/path?q=2");
    element.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer }));
  });
  assert.equal(await page.locator("textarea").inputValue(), "https://example.org/path?q=2");
  await click("Close");
  await see("3 memories · 7 captures");
  assert(await drop("main", "incoming.bin"));
  await see("incoming.bin");
  assert(await page.getByLabel("New memory").isChecked());
  assert(await drop("textarea", "unwanted.bin"));
  await click("Remove unwanted.bin");
  await click("Save");
  await see("4 memories · 8 captures");
  await page.locator(".card").filter({ hasText: "incoming.bin" }).click();
  await page.getByText(/File drop · /).waitFor();
  const original = page.waitForEvent("download");
  await page.getByText("Download original").click();
  assert.deepEqual(fs.readFileSync(await (await original).path()), Buffer.from([0, 255, 7]));
  await click("Add to memory");
  assert(await page.getByRole("radio", { name: /incoming.bin/ }).isChecked());
  assert(await page.locator("textarea").evaluate(el => el === document.activeElement));
  await page.locator("textarea").fill("Append offline");
  await click("Save");
  await see("4 memories · 9 captures");
  await page.reload();
  await page.locator("[type=password]").fill(pass);
  await click("Unlock");
  await see("4 memories · 9 captures");
  console.log("PASS offline drop, remove, original bytes, direct append and reload");
  for (let index = 1; index <= 5; index++) {
    await click("Capture");
    await page.locator("textarea").fill("Destination " + index);
    await click("Save");
    await see((4 + index) + " memories · " + (9 + index) + " captures");
  }
  await page.setViewportSize({ width: 320, height: 700 });
  await click("Capture");
  const find = page.getByLabel("Find today’s memory");
  await find.fill("Destination 3");
  assert.equal(await page.getByRole("radio").count(), 2);
  await page.getByRole("radio", { name: /Destination 3/ }).check();
  await find.fill("Missing");
  await find.press("Enter");
  await see("No matching memories. New memory is still available.");
  assert.equal(await page.locator("[name=target]:checked").count(), 0);
  await snap("destinations-empty");
  await find.fill("Destination");
  await snap("destinations");
  assert(await page.locator("#save .primary").evaluate(button => button.getBoundingClientRect().bottom <= button.closest("dialog").getBoundingClientRect().bottom));
  await page.getByRole("radio", { name: /Destination 3/ }).check();
  await page.locator("textarea").fill("Search-selected append");
  await click("Save");
  await see("9 memories · 15 captures");
  console.log("PASS bounded Today destination search, empty and explicit reselection");
  await click("Capture");
  const bytes = await page.evaluate(async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 48;
    const stream = canvas.captureStream(10);
    const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
    const recorded = new Promise(resolve => recorder.ondataavailable = event => resolve(event.data));
    recorder.start();
    canvas.getContext("2d").fillRect(0, 0, 64, 48);
    await new Promise(resolve => setTimeout(resolve, 300));
    recorder.stop();
    const blob = await recorded;
    stream.getTracks().forEach(track => track.stop());
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  });
  await page.locator("input[type=file]").setInputFiles([
    { name: "clip.webm", mimeType: "video/webm", buffer: Buffer.from(bytes) },
    { name: "inert.html", mimeType: "text/html", buffer: Buffer.from("<b>Untrusted</b>") },
    { name: "large.txt", mimeType: "text/plain", buffer: Buffer.from("A".repeat(65535) + "東京") },
    { name: "bad.txt", mimeType: "text/plain", buffer: Buffer.from([0xff, 0xfe]) },
  ]);
  await click("Save");
  await page.locator(".card").filter({ hasText: "clip.webm" }).click();
  await page.locator(".items button").first().click();
  await page.waitForFunction(() => document.querySelector("video")?.videoWidth === 64);
  await click("Next");
  await page.getByText(/Preview unavailable/).waitFor();
  assert.equal(await page.locator("article b, article iframe, article video").count(), 0);
  await click("Next");
  await page.getByText(/Showing the first 64 KiB/).waitFor();
  assert.equal(await page.locator(".file-text").textContent(), "A".repeat(65535));
  assert(await page.locator("dialog").evaluate(el => el.scrollWidth <= el.clientWidth));
  await click("Next");
  await page.getByText(/Preview unavailable/).waitFor();
  assert.equal(await page.locator(".file-text").count(), 0);
  console.log("PASS offline video metadata, inactive HTML, bounded UTF-8 preview and binary fallback");
  await click("Memory");
  await click("Back");
  await page.getByLabel("Find anything").fill("clip.webm");
  await see("1 memory · 1 capture");
  await page.locator(".card").press("Enter");
  await page.waitForFunction(() => document.querySelector("video")?.videoWidth === 64);
  const clip = page.waitForEvent("download");
  await click("Download original");
  assert.deepEqual(fs.readFileSync(await (await clip).path()), Buffer.from(bytes));
  await page.keyboard.press("Escape");
  assert(await page.locator(".card").evaluate(el => el === document.activeElement));
  console.log("PASS offline upload, filename search, mobile original bytes and focus");
  assert.deepEqual(errors, []);
  console.log("PASS wrong password, tamper refusal, restored reopen");
}
// Real encoder, synthetic audio. A second tab invalidates the recorded draft.
async function testRecorder() {
  const webkit = process.env.WEBKIT === "1";
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  base = "http://127.0.0.1:" + server.address().port + "/";
  ctx = await (webkit ? require("playwright").webkit : chromium).launchPersistentContext(
    path.join(temp, "recorder"), {
      executablePath: webkit ? undefined : process.env.CHROME, acceptDownloads: true,
    });
  ctx.setDefaultTimeout(12000);
  page = await ctx.newPage();
  await page.goto(base);
  for (const input of await page.locator("[type=password]").all()) await input.fill(pass);
  await click("Create library");
  await click("Capture");
  await page.evaluate(mimeType => {
    navigator.mediaDevices.getUserMedia = async () => {
      const audio = new AudioContext();
      const tone = audio.createOscillator();
      const dest = audio.createMediaStreamDestination();
      tone.connect(dest);
      tone.start();
      await audio.resume();
      return dest.stream;
    };
    window.parts = [];
    window.MediaRecorder = class extends MediaRecorder {
      constructor(stream) {
        super(stream, mimeType ? { mimeType } : {});
        this.addEventListener("dataavailable", event => {
          if (event.data.size) window.parts.push(event.data);
        });
        this.addEventListener("stop", () => { window.mime = this.mimeType || window.parts[0].type; });
      }
    };
  }, process.env.RECORDER_TYPE || "");
  await click("Record voice");
  await see("Stop recording");
  await page.waitForTimeout(700);
  await click("Stop recording");
  await see("Record again");
  const mime = await page.evaluate(() => window.mime);
  const expected = webkit || process.env.RECORDER_TYPE?.startsWith("audio/mp4") ? "mp4" : "webm";
  assert.equal(mime.split(";")[0].toLowerCase(), "audio/" + expected);
  const name = expected === "mp4" ? "voice.m4a" : "voice.webm";
  const bytes = await page.evaluate(async () => Array.from(new Uint8Array(await new Blob(window.parts).arrayBuffer())));
  assert(bytes.length > 20);
  const other = await ctx.newPage();
  await other.goto(base);
  await other.locator("[type=password]").fill(pass);
  for (const action of ["Unlock", "Capture"]) await other.getByRole("button", {name: action, exact:true}).click();
  await other.locator("textarea").fill("second tab");
  await other.getByRole("button", {name:"Save", exact:true}).click();
  await page.getByText(/review your draft/).waitFor();
  await other.close();
  await page.locator("[type=password]").fill(pass);
  await click("Unlock");
  await see("Record again");
  await page.getByLabel("New memory").check();
  await click("Save");
  await see("2 memories · 2 captures");
  await page.reload();
  await page.locator("[type=password]").fill(pass);
  await click("Unlock");
  await page.getByLabel("Find anything").fill(name);
  await page.locator(".card").click();
  await page.locator("article").getByText(name, { exact: true }).waitFor();
  const download = page.waitForEvent("download");
  await click("Download original");
  const file = await download;
  assert.equal(file.suggestedFilename(), name);
  assert.deepEqual(fs.readFileSync(await file.path()), Buffer.from(bytes));
  console.log("PASS", webkit ? "WebKit" : "Chromium", mime, name, "stale draft, reload and byte-exact download");
}
(process.env.RECORDER_ONLY ? testRecorder() : test())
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
