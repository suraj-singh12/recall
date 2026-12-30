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
