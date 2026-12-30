const invoke = window.__TAURI__.core.invoke;
const button = document.querySelector('button');
button.onclick = async () => {
  button.disabled = true;
  const value = await invoke('capture');
  document.querySelector('[role=status]').textContent = value;
  await invoke('observed', {value});
};
invoke('ready').then(mode => {
  if (mode === 'hidden' || mode === 'check') {
    const css = getComputedStyle(button);
    button.focus();
    const valid = document.activeElement === button &&
      button.textContent === 'Capture' && css.backgroundColor === 'rgb(39, 106, 85)' &&
      css.fontSize === '14px' && css.borderRadius === '9px' &&
      button.getBoundingClientRect().height >= 40 &&
      document.documentElement.scrollWidth <= innerWidth;
    if (!valid) return invoke('observed', {value:'LayoutFailed'});
    button.click();
  }
});
