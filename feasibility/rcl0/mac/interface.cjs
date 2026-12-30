const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({headless:true});
  try {
    for (const width of [320,440,1440]) {
      const page = await browser.newPage({offline:true,viewport:{width,height:640}});
      // Exercise the real shell controls. Only the IPC response is simulated.
      await page.addInitScript(() => {
        window.__TAURI__ = {core:{invoke:async name => name==='capture'?'Saved':''}};
      });
      await page.goto(pathToFileURL(path.resolve(__dirname,'../desktop/ui/index.html')).href);
      const button=page.getByRole('button',{name:'Capture',exact:true});
      await page.keyboard.press('Tab');
      assert(await button.evaluate(b=>document.activeElement===b &&
        getComputedStyle(b).outlineStyle==='solid' &&
        document.documentElement.scrollWidth<=innerWidth &&
        b.getBoundingClientRect().height>=(innerWidth<=580?42:40)));
      await page.keyboard.press('Enter');
      assert.equal(await page.getByRole('status').innerText(),'Saved');
      assert(await button.isDisabled());
      console.log('PASS',width,'focus, Enter, feedback, disabled state, size and overflow');
      if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'shell-'+width+'.png')});
      await page.close();
    }
  } finally { await browser.close(); }
})();
