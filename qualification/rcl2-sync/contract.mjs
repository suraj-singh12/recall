// Synthetic RCL2 preflight only: no production endpoint or frozen wire specification.
import { readFile, open as fsOpen, rename, unlink, stat } from 'node:fs/promises';
import { dirname } from 'node:path';
import { randomUUID } from 'node:crypto';
import { append, derive, seal, open, capture, encode, decode, digest } from '../../app/library.mjs';
const utf = new TextEncoder();
const TAG = 'recall.sync.fixture.v1';
const fields = ['version','account','device','id','iv','cipher'];
const MAX_ENVELOPE = 64 * 1024;
const MAX_LOG = 256 * 1024;
const check = (yes, reason) => { if (!yes) throw Error(reason); };
const validID = value => typeof value === 'string' && /^[a-zA-Z0-9-]{1,80}$/.test(value);
const read = async file => JSON.parse(await readFile(file,'utf8'));
async function fresh(file) {
  try { await stat(file); throw Error('Use a fresh fixture path'); }
  catch (error) { if(error.code!=='ENOENT')throw error; }
}
async function syncParent(file,beforeSync) {
  if(beforeSync)await beforeSync();
  const dir=await fsOpen(dirname(file),'r');
  try { await dir.sync(); } finally { await dir.close(); }
}
async function confirmVisible(file,beforeSync) {
  const fd=await fsOpen(file,'r');
  try { await fd.sync(); } finally { await fd.close(); }
  await syncParent(file,beforeSync);
}
async function atomic(file,value,beforeParentSync) {
  const temp = file + '.' + randomUUID() + '.tmp';
  try {
    const fd = await fsOpen(temp,'wx',0o600);
    try { await fd.writeFile(JSON.stringify(value)); await fd.sync(); } finally { await fd.close(); }
    await rename(temp,file);
    await syncParent(file,beforeParentSync);
  } finally { await unlink(temp).catch(e=>{if(e.code!=='ENOENT')throw e;}); }
}
function conform(e) {
  check(e && Object.keys(e).length===fields.length && fields.every(k=>Object.hasOwn(e,k)) &&
    e.version===TAG && [e.account,e.device,e.id].every(validID) &&
    typeof e.iv==='string' && typeof e.cipher==='string' &&
    Buffer.byteLength(JSON.stringify(e))<=MAX_ENVELOPE,'Unsupported envelope');
  check(decode(e.iv).length===12 && decode(e.cipher).length>16 &&
    encode(decode(e.iv))===e.iv && encode(decode(e.cipher))===e.cipher,'Malformed envelope');
}
const context = e => utf.encode(JSON.stringify([TAG,e.account,e.device,e.id]));
const token = async e => digest(utf.encode(JSON.stringify(fields.map(k=>e[k]))));
export const fixtureKey = () => crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
export async function wrapEvent(event,key) {
  const e={version:TAG,account:event.account,device:event.device,id:event.id,iv:encode(crypto.getRandomValues(new Uint8Array(12))),cipher:''};
  e.cipher=encode(new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:decode(e.iv),additionalData:context(e)},key,utf.encode(JSON.stringify(event)))));
  conform(e);return e;
}
async function unwrapEvent(e,key) {
  conform(e);
  const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(e.iv),additionalData:context(e)},key,decode(e.cipher));
  const event=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw));
  check(event.id===e.id && event.account===e.account && event.device===e.device,'Event routing mismatch');
  return event;
}
// Principal is a synthetic already-authorized claim, not an authentication mechanism.
export class OpaqueLog {
  // Optional fault seam belongs only to synthetic tests: after rename/file sync and
  // before directory sync. On reconstruction, visible does not yet mean confirmed.
  constructor(file,allowed,beforeParentSync) {this.file=file;this.allowed=allowed;this.tail=Promise.resolve();this.beforeParentSync=beforeParentSync;this.confirmed=false;}
  async init(){await fresh(this.file);await atomic(this.file,{entries:[]});this.confirmed=true;}
  async confirm(){if(!this.confirmed){await confirmVisible(this.file,this.beforeParentSync);this.confirmed=true;}}
  run(fn){const result=this.tail.then(fn);this.tail=result.catch(()=>{});return result;}
  auth(p){check(p && validID(p.account)&&validID(p.device)&&this.allowed.has(p.account+'/'+p.device),'Unauthorized fixture principal');}
  push(p,e){return this.run(async()=>{
    this.auth(p);conform(e);check(e.account===p.account&&e.device===p.device,'Account or device mismatch');
    const state=await read(this.file);
    const rows=state.entries.filter(r=>r.envelope.account===p.account);
    const prior=rows.find(r=>r.envelope.id===e.id);
    const digest=await token(e);
    if(prior){check(await token(prior.envelope)===digest,'Conflicting replay');await this.confirm();
      return {account:p.account,device:p.device,id:e.id,seq:prior.seq,digest};}
    const seq=rows.length+1;
    state.entries.push({seq,envelope:e});
    check(Buffer.byteLength(JSON.stringify(state))<=MAX_LOG,'Fixture log capacity');
    this.confirmed=false;
    await atomic(this.file,state,this.beforeParentSync);
    this.confirmed=true;
    return {account:p.account,device:p.device,id:e.id,seq,digest};
  });}
  pull(p,after){return this.run(async()=>{
    this.auth(p);
    const rows=(await read(this.file)).entries.filter(r=>r.envelope.account===p.account);
    check(Number.isSafeInteger(after)&&after>=0&&after<=rows.length,'Invalid account cursor');
    await this.confirm();
    return {account:p.account,after,rows:rows.filter(r=>r.seq>after),cursor:rows.length};
  });}
}
// Fixture client state uses the existing encrypted v1 library, not a second native database.
export class FixtureClient {
  constructor(file,principal,accountKey,password){this.file=file;this.p=principal;this.key=accountKey;this.password=password;}
  async init(){await fresh(this.file);const lib={account:this.p.account,device:this.p.device,events:[]};const keys=await derive(this.password);await this.save({account:this.p.account,device:this.p.device,cursor:0,outbox:[],lib,keys});}
  async state(){const state=await read(this.file);check(state.account===this.p.account&&state.device===this.p.device,'Pinned client mismatch');
    const {lib,keys}=await open(state.box,this.password);check(lib.account===state.account&&lib.device===state.device,'Vault routing mismatch');
    return {...state,lib,keys};}
  async save(state){const {lib,keys,account,device,cursor,outbox}=state;const box=await seal(lib,keys);
    // Reuse the integrated validator before replacing client state, including original hashes/references.
    await open(box,this.password);
    await atomic(this.file,{account,device,cursor,outbox,box});}
  async queue(text,target=null){const s=await this.state();const event=await capture(s.lib,target,utf.encode(text),'capture.txt','text/plain','Synthetic','Note');
    append(s.lib,event);s.outbox.push(await wrapEvent(event,this.key));await this.save(s);return event;}
  async acknowledge(ack){const s=await this.state();const e=s.outbox[0];
    check(e&&ack.account===s.account&&ack.device===s.device&&ack.id===e.id&&Number.isSafeInteger(ack.seq)&&ack.seq>0&&ack.digest===await token(e),'ACK does not match pinned queued event');
    s.outbox.shift();await this.save(s);}
  async syncPush(log){const s=await this.state();if(!s.outbox.length)return null;const ack=await log.push(this.p,s.outbox[0]);await this.acknowledge(ack);return ack;}
  async apply(page){const s=await this.state();
    check(page.account===s.account&&page.after===s.cursor&&page.cursor===page.after+page.rows.length,'Invalid pull page');
    for(const [i,row] of page.rows.entries()){check(row.seq===page.after+i+1&&row.envelope.account===s.account,'Invalid pull routing or sequence');
      append(s.lib,await unwrapEvent(row.envelope,this.key));}
    s.cursor=page.cursor;await this.save(s);}
  async syncPull(log){const s=await this.state();await this.apply(await log.pull(this.p,s.cursor));}
}
