import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {FixtureClient,OpaqueLog,fixtureKey,wrapEvent} from './contract.mjs';
import {encode,decode,capture} from '../../app/library.mjs';
const p=(account,device)=>({account,device});
const A=p('account-a','device-1'), B=p('account-a','device-2'), C=p('account-b','device-1');
const marker='SYNTHETIC_PRIVATE_NOTE_東京';
test('opaque durable log, pinned ACK, cursor atomicity, account/device binding',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'recall-rcl2-fixture-'));
  try {
    const path=name=>join(dir,name+'.json');
    const allow=new Set(['account-a/device-1','account-a/device-2','account-b/device-1']);
    const keyA=await fixtureKey(),keyC=await fixtureKey();
    let log=new OpaqueLog(path('log'),allow);
    await log.init();
    let a=new FixtureClient(path('a'),A,keyA,'synthetic local a only');
    const b=new FixtureClient(path('b'),B,keyA,'synthetic local b only');
    const c=new FixtureClient(path('c'),C,keyC,'synthetic local c only');
    await a.init();await b.init();await c.init();
    await assert.rejects(()=>a.init(),/fresh/);
    const root=await a.queue(marker);
    const queued=(await a.state()).outbox[0];
    // ACK lost after durable server commit. Reconstruct both objects from disk, not a fresh store.
    const originalAck=await log.push(A,queued);
    log=new OpaqueLog(path('log'),allow);
    a=new FixtureClient(path('a'),A,keyA,'synthetic local a only');
    await assert.rejects(()=>a.acknowledge({...originalAck,device:B.device}),/ACK/);
    assert.equal((await a.state()).outbox.length,1);
    assert.deepEqual(await a.syncPush(log),originalAck);
    assert.equal((await a.state()).outbox.length,0);
    assert.equal((await log.pull(B,0)).rows.length,1);
    assert.equal((await log.pull(C,0)).rows.length,0);
    await assert.rejects(()=>log.push(C,queued),/mismatch/);
    await assert.rejects(()=>log.push(B,queued),/mismatch/);
    await assert.rejects(()=>log.pull(p('account-a','unknown'),0),/Unauthorized/);
    const changed=structuredClone(queued);
    const bytes=decode(changed.cipher);bytes[0]^=1;changed.cipher=encode(bytes);
    await assert.rejects(()=>log.push(A,changed),/Conflicting replay/);
    const page=await log.pull(B,0);
    await assert.rejects(()=>b.apply({...page,account:C.account}),/Invalid pull/);
    const tamper=structuredClone(page);tamper.rows[0].envelope=changed;
    const stateBefore=await readFile(path('b'));
    await assert.rejects(()=>b.apply(tamper));
    assert.deepEqual(await readFile(path('b')),stateBefore);
    assert.equal((await b.state()).cursor,0);
    await b.apply(page);
    assert.equal((await b.state()).cursor,1);
    assert.deepEqual((await b.state()).lib.events,[root]);
    await assert.rejects(()=>b.apply(page),/Invalid pull/);
    const child=await b.queue('synthetic continuation',root.id);
    const envelope=(await b.state()).outbox[0];
    const retries=await Promise.all([log.push(B,envelope),log.push(B,envelope)]);
    assert.deepEqual(retries[0],retries[1]);assert.equal(retries[0].seq,2);
    await b.acknowledge(retries[0]);
    await a.syncPull(log);
    const final=await a.state();assert.equal(final.cursor,2);assert.deepEqual(final.lib.events,[root,child]);
    const a2=new FixtureClient(path('a'),A,keyA,'synthetic local a only');
    assert.deepEqual((await a2.state()).lib.events,[root,child]);
    assert.equal((await a2.state()).cursor,2);
    assert.equal((await c.state()).cursor,0);
    const other=await c.queue('synthetic account b');await c.syncPush(log);await c.syncPull(log);
    assert.deepEqual((await c.state()).lib.events,[other]);
    assert.equal((await log.pull(A,2)).rows.length,0);
    assert.equal((await log.pull(C,0)).rows[0].seq,1);
    allow.delete('account-a/device-2');
    await assert.rejects(()=>b.syncPull(log),/Unauthorized/);
    assert.deepEqual((await b.state()).lib.events,[root,child]); // no remote erasure claim
    for(const name of ['log','a','b','c']){
      const raw=await readFile(path(name),'utf8');
      assert(!raw.includes(marker)&&!raw.includes('synthetic continuation')&&!raw.includes(root.data));
    }
  }finally{await rm(dir,{recursive:true,force:true});}
});

test('fixture quota refusal keeps durable client queue and encrypted snapshot',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'recall-rcl2-quota-'));
  try {
    const logFile=join(dir,'log.json'),clientFile=join(dir,'client.json');
    const key=await fixtureKey();
    const log=new OpaqueLog(logFile,new Set(['account-a/device-1']));
    await log.init();
    const lib={account:A.account,device:A.device,events:[]};
    const text='q'.repeat(20000),utf=new TextEncoder();
    for(let i=0;i<7;i++){
      const event=await capture(lib,null,utf.encode(text),'capture.txt','text/plain','Synthetic','Note');
      await log.push(A,await wrapEvent(event,key));
    }
    const client=new FixtureClient(clientFile,A,key,'synthetic quota only');
    await client.init();
    const saved=await client.queue(text);
    const serverBefore=await readFile(logFile),clientBefore=await readFile(clientFile);
    await assert.rejects(()=>client.syncPush(log),/capacity/);
    assert.deepEqual(await readFile(logFile),serverBefore);
    assert.deepEqual(await readFile(clientFile),clientBefore);
    const reopened=new FixtureClient(clientFile,A,key,'synthetic quota only');
    const state=await reopened.state();
    assert.equal(state.outbox.length,1);assert.equal(state.outbox[0].id,saved.id);
    assert.deepEqual(state.lib.events,[saved]);assert.equal(state.cursor,0);
    await assert.rejects(()=>new FixtureClient(clientFile,C,key,'synthetic quota only').state(),/Pinned/);
  }finally{await rm(dir,{recursive:true,force:true});}
});

test('ambiguous post-rename failure requires durability confirmation before replay ACK or pull',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'recall-rcl2-rename-'));
  try {
    const logFile=join(dir,'opaque.json'),clientFile=join(dir,'client.json');
    const allow=new Set(['account-a/device-1']);
    const key=await fixtureKey();
    const log=new OpaqueLog(logFile,allow);
    await log.init();
    const client=new FixtureClient(clientFile,A,key,'synthetic rename only');
    await client.init();
    const event=await client.queue('synthetic interrupted publication');
    const queued=(await client.state()).outbox[0];
    const clientBefore=await readFile(clientFile);
    let failed=0;
    const fault=()=>{failed++;throw Error('Synthetic directory sync failure');};
    const interrupted=new OpaqueLog(logFile,allow,fault);
    await assert.rejects(()=>client.syncPush(interrupted),/Synthetic directory sync failure/);
    assert.equal(failed,1);
    // Rename happened; the entry is visible but no acknowledgement was delivered.
    const visible=JSON.parse(await readFile(logFile,'utf8'));
    assert.equal(visible.entries.length,1);assert.equal(visible.entries[0].envelope.id,event.id);
    assert.deepEqual(await readFile(clientFile),clientBefore);
    const recoveryBlocked=new OpaqueLog(logFile,allow,fault);
    await assert.rejects(()=>recoveryBlocked.push(A,queued),/Synthetic directory sync failure/);
    await assert.rejects(()=>recoveryBlocked.pull(A,0),/Synthetic directory sync failure/);
    assert.equal(failed,3);
    assert.deepEqual(await readFile(clientFile),clientBefore);
    let confirmed=0;
    const recovered=new OpaqueLog(logFile,allow,()=>{confirmed++;});
    const ack=await client.syncPush(recovered);
    assert.equal(ack.id,event.id);assert.equal(ack.seq,1);assert.equal(confirmed,1);
    assert.equal((await client.state()).outbox.length,0);
    assert.deepEqual(await recovered.push(A,queued),ack);
    assert.equal((await recovered.pull(A,0)).rows.length,1);
    assert.equal(confirmed,1,'Known confirmed state need not sync again for identical replay/pull');
    const reopened=new OpaqueLog(logFile,allow,()=>{confirmed++;});
    assert.equal((await reopened.pull(A,0)).rows.length,1);
    assert.equal(confirmed,2,'Reconstructed visible state reconfirms before pull');
    assert.equal(JSON.parse(await readFile(logFile,'utf8')).entries.length,1);
  }finally{await rm(dir,{recursive:true,force:true});}
});
