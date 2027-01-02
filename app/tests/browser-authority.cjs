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
      const authority = {
        exists: async () => true,
        unlock: async () => saved,
        current: async revision => revision === saved.revision,
        exportBackup: async revision => {
          window.calls.push(["export", revision]);
          if (window.calls.length > 1)
            throw Object.assign(Error("private details"), { code: "busy" });
          return "cancelled";
        },
        lock: async () => { throw Error("Synthetic failure"); },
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
