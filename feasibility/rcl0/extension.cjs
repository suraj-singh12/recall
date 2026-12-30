const {chromium}=require('playwright');
const fs=require('node:fs'), path=require('node:path'), os=require('node:os');
const assert=require('node:assert/strict');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'recall-extension-'));
const ext=path.resolve(__dirname,'extension');
const host=path.join(dir,'fixture.py');
const hosts=path.join(dir,'NativeMessagingHosts');
async function launch(fn) {
  const ctx=await chromium.launchPersistentContext(dir,{channel:'chromium',headless:true,
    args:['--disable-extensions-except='+ext,'--load-extension='+ext]});
  try{
    const worker=ctx.serviceWorkers()[0]||await ctx.waitForEvent('serviceworker',{timeout:10000});
    const id=await worker.evaluate(()=>chrome.runtime.id);
    assert.match(id,/^[a-p]{32}$/);
    await fn(worker,'chrome-extension://'+id+'/');
  }finally{await ctx.close()}
}
async function test(){
  const send=w=>w.evaluate(()=>globalThis.tryCapture());
  const queue=(w,mode,account='fixture',destination='web-only')=>
    w.evaluate(args=>globalThis.webQueue(...args),[mode,account,destination]);
  const commits=new Set();
  const identity=['web-01','fixture','web-only'];
  let expected;
  await launch(async(w,origin)=>{
    expected=origin;
    assert.equal(await send(w),'unavailable');
    assert.equal(await queue(w,'read'),'empty');
    assert.equal(await queue(w,'offline'),'pending');
    console.log('PASS missing bridge refused');
  });
  fs.writeFileSync(host,'#!/usr/bin/env python3\n'+fs.readFileSync(path.join(__dirname,'host.py'),'utf8'),{mode:0o700});
  fs.writeFileSync(path.join(dir,'expected-origin'),expected);
  fs.mkdirSync(hosts,{recursive:true});
  fs.writeFileSync(path.join(hosts,'local.recall.fixture.json'),JSON.stringify({
    name:'local.recall.fixture',description:'Synthetic test',path:host,type:'stdio',allowed_origins:[expected]
  }));
  await launch(async(w,origin)=>{
    assert.equal(origin,expected);
    assert.equal(await send(w),'unavailable');
    for(const [account,destination] of [['other','web-only'],[null,'web-only'],['fixture','native']])
      assert.equal(await queue(w,'read',account,destination),'refused');
    const delivery=await queue(w,'read');
    assert.deepEqual(delivery,identity);
    commits.add(JSON.stringify(delivery)); // Synthetic receiver loses first acknowledgement.
    assert(fs.existsSync(path.join(dir,'synthetic-01')),'Host did not commit');
    console.log('PASS committed before lost reply');
  });
  await launch(async(w,origin)=>{
    assert.equal(origin,expected);assert.equal(await send(w),'committed');
    assert.equal(fs.readdirSync(dir).filter(f=>f.startsWith('synthetic-')).length,1);
    const retry=await queue(w,'read');
    assert.deepEqual(retry,identity);
    commits.add(JSON.stringify(retry));
    assert.equal(commits.size,1);
    assert.equal(await queue(w,'ack'),'cleared');
    console.log('PASS full relaunch and single native record');
  });
  await launch(async w=>{
    assert.equal(await queue(w,'read'),'empty');
    console.log('PASS encrypted offline worker restart, route refusal, lost ACK and durable clearance');
  });
}
test().finally(()=>fs.rmSync(dir,{recursive:true,force:true}));
