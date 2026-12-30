const invoke = window.__TAURI__.core.invoke
const capture = document.querySelector('#capture')
const cancel = document.querySelector('#cancel')
const statusLine = document.querySelector('[role=status]')
let busy = false

function feedback(value) {
  statusLine.textContent = value
  invoke('observed', {value})
}
function setBusy(value) {
  busy = value
  capture.disabled = cancel.disabled = value
}
capture.onclick = async event => {
  // Secondary click of a Windows double-click is part of the same activation.
  if (busy || event.detail > 1) return
  setBusy(true)
  try {
    await invoke('capture')
    feedback('Saved on this device')
  } catch (error) {
    feedback(String(error))
  } finally {
    setBusy(false)
    capture.focus()
  }
}
cancel.onclick = async () => {
  if (busy) return
  setBusy(true)
  try { await invoke('cancel') }
  catch (error) { setBusy(false); feedback(String(error)) }
}
document.addEventListener('keydown', event => {
  if (event.repeat && ['Enter',' ','Escape'].includes(event.key)) event.preventDefault()
  if (event.key === 'Escape' && !event.repeat) cancel.click()
})
invoke('ready').then(n => {
  feedback(n + ' saved on this device')
  if (!busy) capture.disabled = false
  layout()
}).catch(error => feedback(String(error)))

function layout() {
  invoke('observed', {value:JSON.stringify({
    width:innerWidth, height:innerHeight, scale:devicePixelRatio,
    overflow:document.documentElement.scrollWidth-innerWidth,
    statusBottom:statusLine.getBoundingClientRect().bottom
  })})
}
window.addEventListener('resize', layout)
layout()
