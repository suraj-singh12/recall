// Disposable MV3 worker. Refuse all web connections. No user profile.
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const assert=require('node:assert/strict'),cp=require('node:child_process')
const source=require('./reference.cjs')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'edge-proof-'))
const ext=path.join(dir,'extension')
const name='local.recall.r'+require('node:crypto').randomBytes(12).toString('hex')
const registry='HKCU\\Software\\Microsoft\\Edge\\NativeMessagingHosts\\'+name
const exe=process.argv[2]
let origin
async function launch(fn){
 const ctx=await chromium.launchPersistentContext(path.join(dir,'profile'),{
   executablePath:process.env.EDGE,headless:true,chromiumSandbox:true,offline:true,
   ignoreDefaultArgs:['--disable-extensions'],
   args:['--disable-extensions-except='+ext,'--load-extension='+ext]})
 try{
  const worker=ctx.serviceWorkers().find(w=>w.url().endsWith('/worker.js'))||
    await ctx.waitForEvent('serviceworker',{predicate:w=>w.url().endsWith('/worker.js'),timeout:12000})
  const id=await worker.evaluate(()=>chrome.runtime.id)
  assert.match(id,/^[a-p]{32}$/)
  const current='chrome-extension://'+id+'/'
  origin??=current
  assert.equal(current,origin)
  await fn(worker)
 }finally{await ctx.close()}
}
async function pending(stage){
 const db=await new Promise((ok,no)=>{
   const r=indexedDB.open('pending',1)
   r.onupgradeneeded=()=>r.result.createObjectStore('q')
   r.onsuccess=()=>ok(r.result)
   r.onerror=()=>no(r.error)
 })
 const tx=(op)=>{
  return new Promise((ok,no)=>{
   const t=db.transaction('q','readwrite'),r=op(t.objectStore('q'))
   t.oncomplete=()=>ok(r.result)
   t.onabort=()=>no(t.error)
  })
 }
 const enc=new TextEncoder(),route=['web-01','fixture','web-only'],aad=enc.encode(JSON.stringify(route))
 if(stage===0){
   const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt'])
   const iv=crypto.getRandomValues(new Uint8Array(12))
   const box=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad},key,enc.encode('offline note'))
   await tx(q=>q.add({key,iv,box,route},route[0]))
 }
 const r=await tx(q=>q.get(route[0]))
 if(stage===3)return r===undefined?'empty':'unexpected'
 const same=target=>JSON.stringify(r.route)===JSON.stringify(target)
 if(!same(route)||r.key.extractable)throw Error('identity')
 const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:r.iv,additionalData:aad},r.key,r.box)
 if(new TextDecoder().decode(data)!=='offline note')throw Error('content')
 async function deliver(target,cap){
   if(!same(target))return 'refused'
   if(r.box.byteLength>cap)return 'quota'
   // Local synthetic receiver echoes a durable ID. No service or network.
   await tx(q=>q.put(r.box,'ack:'+r.route[0]))
   if(await tx(q=>q.get('ack:'+r.route[0])))await tx(q=>q.delete(r.route[0]))
   return 'ack'
 }
 if(!stage)return 'offline'
 for(const target of [['web-01','','web-only'],['web-01','other','web-only'],['web-01','fixture','native']])
   if(await deliver(target,256)!=='refused')throw Error('rerouted')
 return deliver(route,stage===1?1:256)
}
async function test(){
 fs.mkdirSync(ext)
 fs.writeFileSync(path.join(ext,'manifest.json'),source('extension/manifest.json'))
 fs.writeFileSync(path.join(ext,'worker.js'),source('extension/worker.js').replace('local.recall.fixture',name))
 const send=w=>w.evaluate(()=>globalThis.tryCapture())
 for(const [i,expected] of ['offline','quota','ack','empty'].entries()){
   await launch(async w=>{
    assert.equal(await w.evaluate(pending,i),expected)
    console.log('PASS',expected)
    if(!i){assert.equal(await send(w),'unavailable'); console.log('PASS missing host')}
   })
 }
 if(!exe)return
 const root=path.join(path.dirname(exe),'fixture')
 const manifest=path.join(dir,'host.json')
 fs.writeFileSync(path.join(root,'origin'),origin,{flag:'wx'})
 fs.writeFileSync(manifest,JSON.stringify({name,description:'Recall RCL0',type:'stdio',path:exe,allowed_origins:[origin]}))
 const reg=(...args)=>cp.execFileSync('reg.exe',args,{stdio:'pipe'})
 assert.notEqual(cp.spawnSync('reg.exe',['query',registry]).status,0)
 reg('add',registry,'/ve','/t','REG_SZ','/d',manifest)
 try{
  for(const expected of ['unavailable','committed']){
   await launch(async w=>assert.equal(await send(w),expected))
   const verified=cp.execFileSync(exe,['--verify'],{encoding:'utf8'})
   assert.equal(verified.match(/^edge /gm)?.length,1)
   console.log('PASS',expected,'one encrypted native item')
  }
 }finally{
  reg('delete',registry,'/f')
  assert.notEqual(cp.spawnSync('reg.exe',['query',registry]).status,0)
  console.log('removed temporary registration')
 }
}
test().finally(()=>fs.rmSync(dir,{force:true,recursive:true}))
