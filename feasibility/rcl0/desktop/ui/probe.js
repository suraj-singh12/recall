const invoke = window.__TAURI__.core.invoke;
const button = document.querySelector('button');
button.onclick = async () => {
  button.disabled = true;
  const value = await invoke('capture');
  document.querySelector('[role=status]').textContent = value;
  await invoke('observed', {value});
};
invoke('ready').then(mode => {
  if (mode === 'hidden' || mode === 'check') button.click();
});
