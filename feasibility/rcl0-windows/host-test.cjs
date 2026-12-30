// Reject bad origin, truncated/oversized frames, route substitution and extra fields.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const exe=process.argv[2],root=path.join(path.dirname(exe),'fixture')
const origin=fs.readFileSync(path.join(root,'origin'),'utf8')
const event={id:'synthetic-01',account:'fixture',destination:'native'}
function reject(change={},sender=origin,length){
 const data=Buffer.from(JSON.stringify({...event,...change}))
 const input=Buffer.alloc(data.length+4)
 input.writeUInt32LE(length??data.length)
 input.set(data,4)
 const child=require('node:child_process').spawnSync(exe,[sender],{input})
 assert.ifError(child.error)
 assert.equal(child.status,1)
 assert.equal(child.stdout.length,0)
}
reject({},'chrome-extension://'+'a'.repeat(32)+'/')
reject({},origin,65537)
reject({},origin,512)
for(const change of [{id:'other'},{account:'other'},{destination:'web-only'},{extra:'page'}])reject(change)
console.log('PASS seven negative frames')
