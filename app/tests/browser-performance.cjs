// Representative input-to-render comparison, not a hardware/production SLA.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const baseline = process.env.BASELINE_APP;
assert(baseline, 'Set BASELINE_APP to the reviewed WEB-01 app directory');
const corrected = path.join(__dirname, '..', 'dist');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'recall-perf-'));
let served = baseline;
const server = http.createServer((req, res) => {
  const file = req.url === '/' ? 'index.html' : req.url.slice(1);
  if (!/^(?:[a-z.]+|assets\/[A-Za-z0-9._-]+)$/.test(file)) return res.writeHead(404).end();
  const type = {html:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript'}[file.split('.').at(-1)];
  const source = path.join(served,file);
  if(!type||!fs.existsSync(source)) return res.writeHead(404).end();
  res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type',type);res.end(fs.readFileSync(source));
});
let context;
async function main(){
  const {empty,capture,append,derive,seal,day}=await import('../library.mjs');
  const lib=empty(),password='synthetic-perf-only',date=new Date();
  for(let i=0;i<300;i++) append(lib,await capture(lib,null,new TextEncoder().encode(`topic-${i%5} synthetic note ${i}`),'note.txt','text/plain','Synthetic','Note',date));
  const fixture=Buffer.from(JSON.stringify(await seal(lib,await derive(password))));
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const url='http://127.0.0.1:'+server.address().port+'/';
  for(const [name,root] of [['WEB-01',baseline],['WEB-02',corrected]]){
    served=root;context=await chromium.launchPersistentContext(path.join(temp,name),{executablePath:process.env.CHROME,headless:true,timezoneId:'UTC',viewport:{width:1200,height:800}});
    const page=context.pages()[0];await page.clock.setFixedTime(new Date(day(date)+'T12:00:00Z'));await page.goto(url);
    await page.getByRole('button',{name:'Restore encrypted backup',exact:true}).click();await page.locator('dialog input[type=file]').setInputFiles({name:'fixture.recall',mimeType:'application/octet-stream',buffer:fixture});await page.getByLabel('Backup passphrase').fill(password);await page.getByRole('button',{name:'Restore',exact:true}).click();await page.getByText('300 memories · 300 captures',{exact:true}).waitFor();
    // Wall-clock from Playwright input dispatch until expected result DOM settles.
    // Includes automation overhead; same method and fixture for both builds.
    const samples=[];for(const i of [0,1,2,3,4,0]){const q=`topic-${i}`;const start=performance.now();await page.getByLabel('Find anything').fill(q);await page.waitForFunction(query=>document.querySelectorAll('.card').length===60&&document.querySelector('.card strong')?.textContent?.includes(query),q);samples.push(performance.now()-start);}
    const sorted=[...samples.slice(1)].sort((a,b)=>a-b);console.log(JSON.stringify({name,fixtureNotes:300,matches:60,warmSamplesMs:samples.slice(1).map(n=>Math.round(n*10)/10),medianMs:Math.round(sorted[2]*10)/10,firstMs:Math.round(samples[0]*10)/10}));await context.close();context=undefined;
  }
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await context?.close();server.close();fs.rmSync(temp,{recursive:true,force:true});});
