import sqlite3, tempfile, json, subprocess, os, time
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from secrets import token_bytes
root=Path.cwd()
checks=[]
def ok(name, condition):
    assert condition, name
    checks.append(name); print("PASS",name)
with tempfile.TemporaryDirectory(dir=root) as d:
    p=Path(d); db=p/'memory.db'
    c=sqlite3.connect(db)
    c.executescript("""PRAGMA journal_mode=WAL;
    CREATE TABLE capture(id TEXT PRIMARY KEY, account TEXT NOT NULL, body TEXT NOT NULL, deleted INTEGER NOT NULL DEFAULT 0);
    CREATE VIRTUAL TABLE content_fts USING fts5(id UNINDEXED, body, tokenize='unicode61');
    CREATE TABLE outbox(id TEXT PRIMARY KEY);
    """)
    def save(id,account,body):
        with c:
            cur=c.execute("INSERT OR IGNORE INTO capture(id,account,body) VALUES(?,?,?)",(id,account,body))
            if cur.rowcount:
                c.execute("INSERT INTO content_fts VALUES(?,?)",(id,body))
                c.execute("INSERT INTO outbox VALUES(?)",(id,))
    save("e1","A","golden ratio and interface design")
    save("e1","A","golden ratio and interface design")
    ok("Retry leaves one capture, index entry and pending event",tuple(c.execute("SELECT (SELECT count(*) FROM capture),(SELECT count(*) FROM content_fts),(SELECT count(*) FROM outbox)").fetchone())==(1,1,1))
    try:
        with c:
            c.execute("INSERT INTO capture VALUES('e2','A','uncommitted',0)")
            raise RuntimeError("simulated interruption")
    except RuntimeError: pass
    c.close(); c=sqlite3.connect(db)
    ok("Reopening preserves committed item; failed transaction absent",c.execute("SELECT id FROM capture ORDER BY id").fetchall()==[("e1",)])
    save("e3","B","golden ratio and private note")
    results=c.execute("SELECT c.id FROM content_fts f JOIN capture c USING(id) WHERE content_fts MATCH ? AND c.account=? AND c.deleted=0",("golden ratio","A")).fetchall()
    ok("FTS exact query with account scoping returns only intended synthetic record",results==[("e1",)])
    with c:
        c.execute("UPDATE capture SET deleted=1 WHERE id='e1'")
        c.execute("DELETE FROM content_fts WHERE id='e1'")
    save("e1","A","stale event")
    ok("Retry does not resurrect tombstoned event",c.execute("SELECT deleted FROM capture WHERE id='e1'").fetchone()==(1,) and not c.execute("SELECT id FROM content_fts WHERE id='e1'").fetchall())
    t0=time.perf_counter()
    with c:
        c.executemany("INSERT INTO capture VALUES(?,?,?,0)",[(f"b{i}","A",f"sample {i} notebook"+(" quartz reference" if i%100==0 else "")) for i in range(10000)])
        c.execute("INSERT INTO content_fts SELECT id,body FROM capture WHERE id LIKE 'b%'")
    t1=time.perf_counter()
    matches=c.execute("SELECT id FROM content_fts WHERE content_fts MATCH 'quartz'").fetchall()
    print("HOST ONLY: 10k synthetic text inserts+index ms",round((t1-t0)*1000,1),"lookup ms",round((time.perf_counter()-t1)*1000,2))
    ok("10k-record exact test returns expected 100 matches",len(matches)==100)
    im=Image.new('RGB',(1200,250),'white')
    font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',52)
    ImageDraw.Draw(im).text((35,65),'Recall architecture: golden ratio',fill='black',font=font)
    im.save(p/'synthetic.png')
    ocr=subprocess.check_output(['tesseract',str(p/'synthetic.png'),'stdout','--psm','7'],stderr=subprocess.DEVNULL,text=True)
    ok("Tesseract synthetic English screenshot extraction", "golden ratio" in ocr.lower())
    key=token_bytes(32); nonce=token_bytes(12); aad=b'account-A|event-e1|v1'; plaintext=b'Recall synthetic private note'
    enc=AESGCM(key).encrypt(nonce,plaintext,aad)
    payload={k:v.hex() for k,v in dict(key=key,nonce=nonce,aad=aad,enc=enc).items()}
    js="""const {webcrypto}=require('node:crypto');const x=JSON.parse(require('node:fs').readFileSync(0,'utf8'));const b=k=>Buffer.from(x[k],'hex');(async()=>{let k=await webcrypto.subtle.importKey('raw',b('key'),'AES-GCM',false,['decrypt']);let plain=await webcrypto.subtle.decrypt({name:'AES-GCM',iv:b('nonce'),additionalData:b('aad')},k,b('enc'));let reject=false;try{await webcrypto.subtle.decrypt({name:'AES-GCM',iv:b('nonce'),additionalData:Buffer.from('account-B|event-e1|v1')},k,b('enc'))}catch{reject=true}console.log(JSON.stringify({plain:Buffer.from(plain).toString(),reject}))})().catch(e=>{console.error(e);process.exit(1)})"""
    out=json.loads(subprocess.check_output(['node','-e',js],input=json.dumps(payload),text=True))
    ok("Python AES-GCM and Node WebCrypto interoperate with bound synthetic metadata",out['plain']==plaintext.decode())
    ok("Different authenticated account label fails decryption",out['reject'])
print('TOTAL',len(checks),'PASS; synthetic Linux-host primitives only')
