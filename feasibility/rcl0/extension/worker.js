// No page listeners or web permissions. Only the test invokes this fixed route.
globalThis.tryCapture = async () => {
  const event = {id:'synthetic-01',account:'fixture',destination:'native'};
  try {
    const ack = await chrome.runtime.sendNativeMessage('local.recall.fixture',event);
    return ack?.committed === true && Object.entries(event).every(([k,v])=>ack[k]===v)
      ? 'committed' : 'pending';
  } catch {
    return 'unavailable';
  }
};

// Separate web-only test. No listener, remote endpoint or automatic fallback.
globalThis.webQueue = async (mode, account, destination) => {
  const id = 'web-01';
  const db = await new Promise((resolve,reject) => {
    const r = indexedDB.open('synthetic-queue',1);
    r.onupgradeneeded = () => r.result.createObjectStore('events');
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
  function transaction(action) {
    return new Promise((resolve,reject) => {
      const t = db.transaction('events','readwrite');
      const result = action(t.objectStore('events'));
      t.oncomplete = () => resolve(result.result);
      t.onabort = () => reject(t.error);
    });
  }
  try {
    const encoder = new TextEncoder();
    const additionalData = encoder.encode(JSON.stringify([id,account,destination]));
    if (mode === 'offline') {
      if (account !== 'fixture' || destination !== 'web-only') return 'refused';
      const key = await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const sealed = await crypto.subtle.encrypt({name:'AES-GCM',additionalData,iv},key,
        encoder.encode('synthetic'));
      await transaction(s => s.add({id,account,destination,key,iv,sealed},id));
      return 'pending';
    }
    const row = await transaction(s => s.get(id));
    if (!row) return 'empty';
    if (row.account !== account || row.destination !== destination || row.key.extractable)
      return 'refused';
    const data = await crypto.subtle.decrypt({name:'AES-GCM',additionalData,iv:row.iv},
      row.key,row.sealed);
    if (new TextDecoder().decode(data) !== 'synthetic') return 'refused';
    if (mode === 'ack') {
      await transaction(s => s.delete(id));
      return 'cleared';
    }
    return [row.id,row.account,row.destination];
  } finally { db.close(); }
};
