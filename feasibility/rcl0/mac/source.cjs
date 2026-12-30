// Give Launch Services an actual browser download, without external traffic.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({headless:true});
  try {
    const ctx = await browser.newContext({offline:true});
    const page = await ctx.newPage();
    await page.setContent('<a download="source.txt">Download synthetic file</a>');
    await page.evaluate(() => {
      document.querySelector('a').href = URL.createObjectURL(
        new Blob(['synthetic café 🔎\n'], {type:'text/plain'}));
    });
    const [file] = await Promise.all([page.waitForEvent('download'), page.locator('a').click()]);
    assert.equal(file.suggestedFilename(), 'source.txt');
    await file.saveAs(process.argv[2]);
    console.log('Offline Chromium download',browser.version());
  } finally { await browser.close(); }
})();
