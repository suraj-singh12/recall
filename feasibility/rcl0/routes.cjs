// Node 24+ synthetic model. In-memory server stub. No browser permissions or accounts.
const assert = require('node:assert/strict');
const {DatabaseSync} = require('node:sqlite');
const {randomBytes, createCipheriv, webcrypto} = require('node:crypto');
const {spawnSync} = require('node:child_process');
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const event = {version:1,id:'event-01',account:'synthetic-a',destination:'native'};
const identity = e=>JSON.stringify([e.version,e.id,e.account,e.destination]);
const sample = Buffer.from('synthetic media fixture');
const key = randomBytes(32);
function seal(e) {
  const iv=randomBytes(12);
  const cipher=createCipheriv('aes-256-gcm',key,iv);
  cipher.setAAD(Buffer.from(identity(e)));
  return Buffer.concat([iv,cipher.update(sample),cipher.final(),cipher.getAuthTag()]);
}
function open(e,box,k) {
  return webcrypto.subtle.decrypt({name:'AES-GCM',iv:box.slice(0,12),
    additionalData:Buffer.from(identity(e))},k,box.slice(12));
}
function dbAt(file){
  const db=new DatabaseSync(file);
  db.exec('CREATE TABLE IF NOT EXISTS events (id TEXT PRIMARY KEY, route TEXT, box BLOB, pending INTEGER)');
  return db;
}
if(process.argv[2]==='crash'){
  const db=dbAt(process.argv[3]);
  db.exec('BEGIN IMMEDIATE');
  db.prepare('INSERT INTO events VALUES(?,?,?,1)').run('partial','partial',seal(event));
  process.kill(process.pid,'SIGKILL');
}
function frame(sender,bytes) {
  if(sender!=='fixture-extension'||bytes.length<4||bytes.readUInt32LE()!==bytes.length-4||
     bytes.length>65540) throw Error('reject');
  return bytes.subarray(4);
}
async function probe(file){
  let db=dbAt(file);
  const begin=e=>{
    const row=db.prepare('SELECT * FROM events WHERE id=?').get(e.id);
    if(!row)db.prepare('INSERT INTO events VALUES(?,?,?,1)').run(e.id,identity(e),seal(e));
    else assert.equal(row.route,identity(e));
  };
  const native=new Map(),web=new Map();
  const send=(e,available,ack,cap)=>{
    const r=db.prepare('SELECT * FROM events WHERE id=?').get(e.id);
    if(!r||!r.pending||r.route!==identity(e))throw Error('wrong route or replay');
    if(!available||r.box.length>cap)return 'pending';
    const dest=e.destination==='native'?native:web;
    dest.set(identity(e),r.box);
    if(!ack)return 'pending';
    db.prepare('UPDATE events SET pending=0 WHERE id=?').run(e.id);
    return 'committed';
  };
  begin(event);
  assert.equal(send(event,false,false,100),'pending');
  assert.equal(web.size,0);
  assert.equal(send(event,true,false,100),'pending');
  db.close();
  const child=spawnSync(process.execPath,[__filename,'crash',file]);
  assert.equal(child.signal,'SIGKILL');
  db=dbAt(file);
  assert.equal(db.prepare('SELECT count(*) n FROM events').get().n,1);
  begin(event);
  assert.equal(send(event,true,true,100),'committed');
  assert.equal(native.size,1);
  assert.throws(()=>send(event,true,true,100));
  const e={...event,id:'event-02',destination:'web-only'};
  begin(e);assert.equal(send(e,false,false,100),'pending');
  db.close();db=dbAt(file);
  for(const swap of [{account:'other'},{destination:'native'},{account:''}])
    assert.throws(()=>send({...e,...swap},true,true,100));
  assert.equal(send(e,true,true,1),'pending');assert.equal(web.size,0);
  assert.equal(send(e,true,true,100),'committed');
  assert.equal(web.size,1);
  const box=web.get(identity(e));
  const k=await webcrypto.subtle.importKey('raw',key,'AES-GCM',false,['decrypt']);
  assert.deepEqual(Buffer.from(await open(e,box,k)),sample);
  await assert.rejects(open({...e,account:'other'},box,k));
  const corrupt=Buffer.from(box);corrupt[13]^=1;
  await assert.rejects(open(e,corrupt,k));
  assert(!fs.readFileSync(file).includes(sample));
  const packet=Buffer.alloc(4+box.length);packet.writeUInt32LE(box.length);packet.set(box,4);
  assert.deepEqual(frame('fixture-extension',packet),Buffer.from(box));
  assert.throws(()=>frame('untrusted',packet));
  assert.throws(()=>frame('fixture-extension',packet.slice(0,-1)));
  const huge=Buffer.alloc(65541);huge.writeUInt32LE(65537);
  assert.throws(()=>frame('fixture-extension',huge));
  db.exec("CREATE VIRTUAL TABLE temp.search USING fts5(note)");
  const insert=db.prepare('INSERT INTO temp.search VALUES(?)');
  for(let i=0;i<10000;i++)insert.run(i%100?'ordinary':'needle');
  const start=performance.now();
  assert.equal(db.prepare("SELECT count(*) n FROM temp.search WHERE search MATCH 'needle'").get().n,100);
  console.log('FTS5 10k query ms',performance.now()-start);
  console.log('cipher_version',db.prepare('PRAGMA cipher_version').get()??'unavailable');
  db.close();
  console.log('PASS crash rollback, route identity, lost ACK, pending quota, replay, framing and authenticated media');
  console.log('synthetic bytes',sample.length,'encrypted',box.length,'storage',fs.statSync(file).size);
}
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'recall-route-'));
probe(path.join(tmp,'test.db')).finally(()=>fs.rmSync(tmp,{recursive:true,force:true}));
