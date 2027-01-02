// Renderer boundary test only. No native runtime or filesystem qualification.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");

async function test() {
  const { createServer } = await import("vite");
  const vite = await createServer({
    root: path.resolve(__dirname, ".."),
    configFile: false,
    plugins: [{
      name: "fixture",
      resolveId(id) { if (id === "/fixture-runtime.js") return id; },
      load(id) {
        if (id === "/fixture-runtime.js")
          return 'export { createElement } from "react"; export { createRoot } from "react-dom/client";';
      },
    }],
    server: { host: "127.0.0.1", port: 0, hmr: false },
  });
  let browser;
  try {
    await vite.listen();
    browser = await chromium.launch({ executablePath: process.env.CHROME });
    const page = await browser.newPage();
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route("**/fixture", route => route.fulfill({
      contentType: "text/html",
      body: '<div id="app"></div>',
    }));
    await page.goto(vite.resolvedUrls.local[0] + "fixture");
    await page.evaluate(async () => {
      window.calls = [];
      indexedDB.open = () => { window.calls.push("IDB"); throw Error(); };
      navigator.serviceWorker.register = () => { window.calls.push("SW"); throw Error(); };
      const { App } = await import("/src/app.tsx");
      const { createElement, createRoot } = await import("/fixture-runtime.js");
      const { saved } = await import("/tests/authority-fixtures.mjs");
      let active = saved;
      let signal;
      window.race = false;
      window.commits = 0;
      const authority = {
        subscribe(callback) {
          signal = callback;
          return () => { signal = undefined; };
        },
        async commit(revision, events) {
          if (revision !== active.revision) throw Error("Unexpected revision");
          window.commits++;
          window.lastBatch = events.map(event => event.name);
          if (window.scenario === "partial") events = events.slice(0, 2);
          if (window.scenario === "none") events = [];
          if (window.scenario === "mismatch") {
            const different = saved.library.events[0];
            events = [events[0], { ...events[1], data: different.data, hash: different.hash }];
          }
          active = {
            library: { ...active.library, events: [...active.library.events, ...events] },
            revision: "next" + window.commits,
          };
          signal?.();
          window.dispatchEvent(new Event("focus"));
          await new Promise(resolve => setTimeout(resolve, 60));
          if (window.race) throw Object.assign(Error("Lost receipt"), { code: window.race });
          return active;
        },
        exists: async () => true,
        unlock: async () => active,
        current: async revision => revision === active.revision,
        exportBackup: async revision => {
          window.calls.push(["export", revision]);
          if (window.calls.length > 1)
            throw Object.assign(Error("private details"), { code: "busy" });
          return "cancelled";
        },
        lock: async () => { if (!window.race) throw Error("Synthetic failure"); },
      };
      createRoot(document.querySelector("#app")).render(createElement(App, { authority }));
    });
    const click = name => page.getByRole("button", { name, exact: true }).click();
    await page.locator("[type=password]").fill("synthetic-only");
    await click("Unlock");
    await click("Settings");
    await click("Export encrypted backup");
    await page.getByText("Export cancelled").waitFor();
    await click("Export encrypted backup");
    await page.getByText("Library busy. Try again shortly.").waitFor();
    assert.equal(await page.getByText("private details").count(), 0);
    await click("Close");
    await click("Capture");
    await page.locator("textarea").fill("Focus before receipt");
    await click("Save");
    await page.getByText("Saved on this device").waitFor();
    await page.getByText("Focus before receipt", { exact: true }).first().waitFor();
    for (const reason of ["stale", "conflict"]) {
      await page.evaluate(reason => { window.race = reason; }, reason);
      await click("Capture");
      await page.locator("textarea").fill("Recovered " + reason);
      await click("Save");
      await page.getByText(/review your draft/).waitFor();
      await page.locator("[type=password]").fill("synthetic-only");
      await click("Unlock");
      await page.getByText("Already saved on this device").waitFor();
      assert.equal(await page.locator("dialog").count(), 0);
      assert.equal(await page.getByText("Recovered " + reason, { exact: true }).count(), 1);
    }
    assert.equal(await page.evaluate(() => window.commits), 3);
    // Native IPC is the only native drop path. A DOM drop must not open a draft.
    const nativeDrop = selector => page.locator(selector).evaluate(element => {
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(new File(["ignored"], "native-only.bin"));
      element.dispatchEvent(new DragEvent("drop", { bubbles: true, dataTransfer }));
    });
    await nativeDrop("main");
    assert.equal(await page.locator("dialog").count(), 0);
    for (const scenario of ["partial", "mismatch", "none"]) {
      await page.evaluate(value => {
        window.scenario = value;
        window.race = value === "mismatch" ? "conflict" : "stale";
      }, scenario);
      await click("Capture");
      await nativeDrop("#save");
      assert.equal(await page.getByText("native-only.bin").count(), 0);
      await page.locator("textarea").fill("Draft " + scenario);
      await page.locator("#save input[type=file]").setInputFiles(["first", "last"].map(name => ({
        name: name + ".txt", mimeType: "text/plain", buffer: Buffer.from(name + scenario),
      })));
      await click("Save");
      await page.getByText(/review your draft/).waitFor();
      const count = await page.evaluate(() => window.commits);
      await page.locator("[type=password]").fill("synthetic-only");
      await click("Unlock");
      await page.locator("#save").waitFor();
      assert.equal(await page.locator("[name=target]:checked").count(), 0);
      assert.equal(await page.locator("textarea").inputValue(), scenario === "none" ? "Draft none" : "");
      assert.equal(await page.locator("#paste").getByText("first.txt").count(), scenario === "partial" ? 0 : 1);
      await page.getByLabel("New memory").check();
      if (scenario !== "none") {
        assert.equal(await page.getByText("Already saved and excluded").count(), scenario === "partial" ? 2 : 1);
        assert.equal(await page.getByText(/Different content saved/).count(), scenario === "mismatch" ? 1 : 0);
        assert(await page.getByRole("button", { name: "Save", exact: true }).isDisabled());
        await page.getByRole("checkbox").check();
      }
      assert.equal(await page.evaluate(() => window.commits), count);
      await page.evaluate(() => { window.race = false; window.scenario = null; });
      await click("Save");
      await page.getByText("Saved on this device").waitFor();
      assert.deepEqual(await page.evaluate(() => window.lastBatch),
        scenario === "none" ? ["capture.txt", "first.txt", "last.txt"] :
          scenario === "partial" ? ["last.txt"] : ["first.txt", "last.txt"]);
      assert.equal(await page.evaluate(() => window.commits), count + 1);
    }
    console.log("PASS all/partial/mismatch/none, exact matched exclusion, explicit new save and native drop isolation");
    await click("Settings");
    await click("Lock library");
    await page.getByText(/Could not confirm lock/).waitFor();
    assert.equal(await page.locator("dialog, .workspace").count(), 0);
    assert.deepEqual(await page.evaluate(() => window.calls), [["export", "r2"], ["export", "r2"]]);
    assert.deepEqual(errors, []);
    console.log("PASS injected renderer, explicit cancel, failed lock cleared view, no browser vault or SW");
  } finally {
    await browser?.close();
    await vite.close();
  }
}
test().catch(error => { console.error(error); process.exitCode = 1; });
