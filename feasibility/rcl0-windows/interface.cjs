// Exercise the real HTML in isolated Edge. IPC is a counter stub, not a native receipt.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const path = require('node:path')
const {pathToFileURL} = require('node:url')

async function test() {
  const browser = await chromium.launch({executablePath:process.env.EDGE, chromiumSandbox:true})
  try {
    const page = await browser.newPage({offline:true})
    await page.addInitScript(() => {
      window.calls = {capture:0,cancel:0}
      window.__TAURI__ = {core:{invoke:async name => {
        if (name in calls) calls[name]++
        return 0
      }}}
    })
    await page.goto(pathToFileURL(path.join(__dirname,'desktop/ui/index.html')).href)
    const capture = page.getByRole('button',{name:'Capture',exact:true})
    const cancel = page.getByRole('button',{name:'Cancel',exact:true})
    await capture.waitFor()
    console.log(await page.locator('main').ariaSnapshot())
    for (const width of [293,320,375,414,1440]) {
      await page.setViewportSize({width,height:width===293?240:640})
      const result=await page.evaluate(()=>{
        const luminance = color => color.match(/\d+/g).slice(0,3).map(v=>v/255)
          .map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4)
          .reduce((sum,v,i)=>sum+v*[0.2126,0.7152,0.0722][i],0)
        const contrast = element => {
          const style=getComputedStyle(element)
          const a=luminance(style.color), b=luminance(style.backgroundColor)
          return (Math.max(a,b)+0.05)/(Math.min(a,b)+0.05)
        }
        return {overflow:document.documentElement.scrollWidth-innerWidth,
          bottom:document.querySelector('[role=status]').getBoundingClientRect().bottom,
          ratios:[document.body,...document.querySelectorAll('button')].map(contrast)}
      })
      console.log(width,result)
      assert.equal(result.overflow,0)
      assert(result.bottom <= page.viewportSize().height)
      assert(result.ratios.every(v=>v>=4.5))
    }
    await page.keyboard.press('Tab')
    assert(await capture.evaluate(el=>el.matches(':focus-visible')))
    await page.keyboard.press('Tab')
    assert(await cancel.evaluate(el=>el.matches(':focus-visible')))
    await page.keyboard.press('Escape')
    assert.deepEqual(await page.evaluate(()=>calls),{capture:0,cancel:1})
    await page.reload()
    await capture.dblclick()
    assert.deepEqual(await page.evaluate(()=>calls),{capture:1,cancel:0})
    assert.equal(await page.getByRole('status').innerText(),'Saved on this device')
    await page.keyboard.down('Enter')
    await page.keyboard.down('Enter')
    await page.keyboard.up('Enter')
    assert.equal(await page.evaluate(()=>calls.capture),2)
    console.log('PASS focus, cancel, feedback, double-click and key repeat')
  } finally {await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
