const invoke=window.__TAURI__.core.invoke
const button=document.querySelector('button')
function feedback(value){
  document.querySelector('[role=status]').textContent=value
  invoke('observed',{value})
}
button.onclick=async()=>{
  button.disabled=true
  try{feedback(await invoke('capture'))}
  catch(e){feedback(String(e))}
  finally{button.disabled=false;button.focus()}
}
invoke('ready').then(n=>{
  feedback(n+' saved on this device')
  button.disabled=false
}).catch(e=>feedback(String(e)))
function layout(){
  invoke('observed',{value:JSON.stringify({width:innerWidth,height:innerHeight,scale:devicePixelRatio,
    overflow:document.documentElement.scrollWidth-innerWidth,buttonBottom:button.getBoundingClientRect().bottom})})
}
window.addEventListener('resize',layout)
layout()
