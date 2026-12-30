(() => {
Object.assign(paths,{grid:'<rect x="3" y="4" width="8" height="7" rx="1.5"/><rect x="13" y="4" width="8" height="7" rx="1.5"/><rect x="3" y="13" width="8" height="7" rx="1.5"/><rect x="13" y="13" width="8" height="7" rx="1.5"/>',list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-2 7-2 9h16c0-2-2-2-2-9M10 21h4"/>',sync:'<path d="M20 7a9 9 0 0 0-15-2L3 8m0 0V3m0 5h5M4 17a9 9 0 0 0 15 2l2-3m0 0v5m0-5h-5"/>',share:'<path d="M12 14V3m-4 4 4-4 4 4M5 10v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-9"/>',video:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7h.01"/>',download:'<path d="M12 3v12m-4-4 4 4 4-4M4 17v3h16v-3"/>',lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>'});
platforms.push(['iPhone','phone','iPhone web']);
let platform=innerWidth<600?'Android':'Mac', device='All', view='today', day=0, layout='glance', query='', activeRail=8, typeFilter='all', timeframe='all', sort='recent', settingsTab='sync', theme='light', signin=false, guide='day';
let offlineDevices=new Set(), unlinked=new Set(), reminders=[], deleted=[], uid=20, modalType='note', detailId=0, calMonth=new Date(2026,11,1), shareStage='source', shareKind='image', rememberId=0, activeModal='', restorePending=false;
const titleMap={image:'Screenshot',photo:'Photo',link:'Link',note:'Thought',voice:'Voice',file:'Document',video:'Video link',text:'Text'};
const iconMap={image:'photo',photo:'photo',link:'link',note:'note',voice:'voice',file:'file',video:'video',text:'note'};
const esc=(x='')=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const groups=['Morning','Afternoon','Evening'];
const timeRange={Morning:'06:00–12:00',Afternoon:'12:00–18:00',Evening:'18:00–24:00'};
data.find(x=>x.id===3).ocr+=' · golden ratio';
data.find(x=>x.id===3).topics=['Photography','Design'];
data.find(x=>x.id===7).topics=['Photography']; data.find(x=>x.id===9).topics=['Photography'];
data.find(x=>x.id===1).topics=['Design']; data.find(x=>x.id===5).topics=['Design','Recall'];
data.find(x=>x.id===4).topics=['Recall','Design'];
data.find(x=>x.id===6).topics=['Recall','Software'];
data.push({id:11,day:0,time:'12:18',group:'Afternoon',device:'Android',type:'photo',title:'A walk by the reservoir',text:'Saved from Photos. Location not supplied.',source:'Photos · demo',art:'mountain',topics:['Photography']},{id:12,day:0,time:'15:30',group:'Afternoon',device:'Mac',type:'video',title:'Designing calm interfaces',text:'Video reference saved for later. The original video is not downloaded.',url:'https://example.com/video-reference',source:'Browser · demo',topics:['Design']},{id:13,day:0,time:'17:12',group:'Afternoon',device:'iPhone',type:'text',title:'A useful thought from an article',text:'Make the everyday action effortless; let the complexity live underneath.',source:'iPhone Shortcut · concept',topics:['Design','Recall']},{id:14,day:0,time:'20:06',group:'Evening',device:'Windows',type:'link',title:'A better way to save references',text:'Saved again after reading it on a second device.',source:'Browser · demo',url:'https://example.com/references',topics:['Recall','Design']});
data.push({id:15,day:0,time:'17:44',group:'Afternoon',device:'Windows',type:'file',title:'Local-first software — revised reading list',text:'Revised list: local storage, reliable sync, user ownership, recovery verification.',source:'PDF · demo',topics:['Recall','Software'],versionText:'Local storage\nReliable sync\nUser ownership\nRecovery verification'});
data.find(x=>x.id===6).versionText='Local storage\nReliable sync\nUser ownership';
data.find(x=>x.id===11).location='Lakeside Park (fictional sample)';data.find(x=>x.id===11).originalAt='30 December 2026, 12:16';data.find(x=>x.id===11).text='Photograph from a walk. Optional sample location recorded.';
data.find(x=>x.id===12).timestamp='04:32';data.find(x=>x.id===12).progress=35;
data.find(x=>x.id===4).progress=30;
const seedGroups={1:[1,'Calm interface ideas'],5:[1,'Calm interface ideas'],12:[1,'Calm interface ideas'],13:[1,'Calm interface ideas'],3:[3,'Photography inspiration'],11:[3,'Photography inspiration'],7:[3,'Photography inspiration'],4:[4,'Personal reference library'],14:[4,'Personal reference library'],6:[6,'Local-first research'],15:[6,'Local-first research']};
for(const item of data){const g=seedGroups[item.id]||[item.id,item.title];item.gid=g[0];item.memoryTitle=g[1]}
data.find(x=>x.id===3).visualTags=['landscape','mountain','green'];data.find(x=>x.id===11).visualTags=['landscape','mountain','green'];data.find(x=>x.id===9).visualTags=['landscape','lake','green'];data.find(x=>x.id===1).visualTags=['interface','design','green'];
let seed=JSON.parse(JSON.stringify(data));
const deviceNames={Mac:'MacBook',Windows:'Windows PC',Android:'Android phone',Web:'Web browser',iPhone:'iPhone web + Shortcut'};
const logoSmall=logo.split('Recall')[0];
function thumb(x){return '<div class="thumb '+(x.art?'photo':x.type)+'">'+(x.art?art[x.art]:ic(iconMap[x.type]||'note'))+'</div>'}
function dateText(d){return new Date(2026,11,30+d).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})}
function dateISO(d){let q=new Date(2026,11,30+d);return [q.getFullYear(),String(q.getMonth()+1).padStart(2,'0'),String(q.getDate()).padStart(2,'0')].join('-')}
function dayOffset(date){const q=new Date(date.getFullYear(),date.getMonth(),date.getDate());return Math.round((Date.UTC(q.getFullYear(),q.getMonth(),q.getDate())-Date.UTC(2026,11,30))/86400000)}
function dayName(d){return d===0?'Today':d===-1?'Yesterday':dateText(d)}
function visibleItem(x){return !x.deleted&&(!x.pending||x.device===platform)&&(!x.seenBy||x.seenBy.includes(platform))}
function filteredBase(){return data.filter(x=>visibleItem(x)&&(device==='All'||x.device===device))}
function searchTerms(){return query.trim().toLowerCase().split(/\s+/).filter(Boolean)}
function matches(x){const t=searchTerms();const hay=[x.title,x.text,x.ocr,x.url,x.source,x.device,titleMap[x.type], ...(x.topics||[])].filter(Boolean).join(' ').toLowerCase();return t.every(v=>hay.includes(v))}
function resultItems(){let list=filteredBase();if(view==='today')return list.filter(x=>x.day===day);return list.filter(x=>(typeFilter==='all'||x.type===typeFilter||(typeFilter==='photos'&&['photo','image'].includes(x.type)))&&(timeframe==='all'||(timeframe==='today'&&x.day===0)||(timeframe==='yesterday'&&x.day===-1)||(timeframe==='week'&&x.day>=-6&&x.day<=0))&&matches(x))}
function sourceMatch(x){if(view!=='search'||!query.trim())return '';let q=searchTerms();let f=[['Text in screenshot',x.ocr&&['image','photo'].includes(x.type)?x.ocr:''],['Voice transcript',x.type==='voice'?x.ocr:''],['Note or content',x.text],['Title',x.title],['Source',x.source],['Original link',x.url],['Related topic',(x.topics||[]).join(', ')]];let m=f.find(([,s])=>s&&q.some(t=>String(s).toLowerCase().includes(t)));if(!m)return 'Matched saved metadata';const str=String(m[1]),term=q.find(t=>str.toLowerCase().includes(t)),idx=term?str.toLowerCase().indexOf(term):-1;let snippet=idx>=0?esc(str.slice(0,idx))+'<mark>'+esc(str.slice(idx,idx+term.length))+'</mark>'+esc(str.slice(idx+term.length)):esc(str);return esc(m[0])+': '+snippet}
function platformRender(){
 const p=document.getElementById('picker');p.innerHTML=platforms.map(([n,i,label])=>'<button data-platform="'+n+'" class="'+(n===platform?'active':'')+'" aria-pressed="'+(n===platform)+'">'+ic(i)+label+'</button>').join('');
 const mobile=['Android','iPhone'].includes(platform);document.getElementById('shell').className='shell'+(mobile?' mobile':'');
 const c=document.getElementById('chrome');c.innerHTML=platform==='Mac'?'<div class="dots"><i></i><i></i><i></i></div><div class="chrome-title">Recall</div><span></span>':platform==='Windows'?'<span>Recall</span><span class="wincontrols">− □ ×</span>':'<div class="dots"><i></i><i></i><i></i></div><div class="browser-url">🔒 recall.example</div><span>⋯</span>';
 const labels={Mac:'menu bar · keyboard shortcut · offline library',Windows:'tray · keyboard shortcut · offline library',Android:'native share sheet · offline capture',Web:'private web hub · same memories from any browser',iPhone:'Home Screen website + Shortcut · no native app required'};
 document.getElementById('caption').innerHTML='<strong>'+esc(deviceNames[platform])+':</strong> '+esc(labels[platform]);
 document.getElementById('guided').innerHTML='<span class="guide-label">Try a flow</span>'+[['quick','capture','Quick access'],['share','share','Save from another app'],['day','today','Explore your day'],['find','search','Find something'],['offline','sync','Offline & sync'],['remind','bell','Reminders'],['login','lock','Web access']].map(([x,i,l])=>'<button data-guide="'+x+'" class="'+(guide===x?'active':'')+'">'+ic(i)+l+'</button>').join('');
}
function navButtons(){return '<button data-nav="today" class="'+(view==='today'?'active':'')+'">'+ic('today')+'Today</button><button data-nav="search" class="'+(view==='search'?'active':'')+'">'+ic('search')+'Search</button>'}
function navRender(){
 let off=offlineDevices.has(platform),pending=data.filter(x=>x.pending&&!x.deleted&&x.device===platform).length;
 const sidebar=document.getElementById('sidebar');sidebar.innerHTML='<div class="brand">'+logo+'</div><div class="nav">'+navButtons()+'</div><div class="side-bottom"><button data-act="sync" class="sync '+(off?'off':'')+'"><i class="statusdot"></i>'+ (off?(pending?pending+' waiting':'Offline'):pending?'Sync pending':'All up to date')+'</button><button class="secondary" data-act="settings">'+ic('settings')+' Settings</button><div class="caption">Demo account<br>Private library</div></div>';
 document.getElementById('bottomnav').innerHTML=navButtons()+'<button data-act="settings">'+ic('settings')+'Settings</button>';
}
function render(){
 platformRender();navRender();const main=document.getElementById('main');
 if(signin&&['Web','iPhone'].includes(platform)){main.innerHTML='<div class="signin"><div class="signin-card"><div class="brand">'+logo+'</div><h2>Welcome to your memory.</h2><p>Sign in once to see the same private library as your other devices.</p><button class="primary" data-act="demologin">'+ic('user')+' Continue as demo user</button><button class="secondary" data-act="demologin">Use another sign-in method (preview)</button><div class="notice">This is an account screen prototype. No credentials are collected.</div></div></div>';return}
 const off=offlineDevices.has(platform);const pending=data.filter(x=>x.pending&&!x.deleted&&x.device===platform).length;
 main.innerHTML='<div class="toolbar"><div class="searchbox">'+ic('search')+'<input id="searchInput" type="search" placeholder="Find anything…" aria-label="Find a memory" value="'+esc(query)+'"><button class="search-tool" data-v3="voiceSearch" aria-label="Search by voice" title="Search by voice">'+ic('voice')+'</button><button class="search-tool" data-v3="exampleSearch" aria-label="Search by image" title="Search by image">'+ic('photo')+'</button></div><div class="toolbar-right"><button class="sync-icon '+(off?'offline':'')+'" data-act="sync" aria-label="Sync status">'+ic('sync')+'<span>'+(off?'Offline':pending?'Waiting':'Synced')+'</span></button><button class="primary" data-act="capture" aria-label="Capture">'+ic('plus')+'<span>Capture</span></button></div></div><section id="resultArea"></section>';
 document.getElementById('searchInput').addEventListener('input',e=>{visualExample=null;query=e.target.value;view='search';guide='find';navRender();renderResults()});renderResults()
}
function chips(){return '<div class="filters" aria-label="Filter by source device"><button data-device="'+platform+'" aria-pressed="'+(device===platform)+'" class="'+(device===platform?'active':'')+'">'+ic(deviceIcon[platform])+' This device</button>'+['All','Mac','Windows','Android','Web','iPhone'].filter(d=>d!==platform).map(d=>'<button class="'+(device===d?'active':'')+'" aria-pressed="'+(device===d)+'" data-device="'+d+'">'+ic(d==='All'?'all':deviceIcon[d])+(d==='All'?'All devices':d)+'</button>').join('')+'</div>'}
function rail(items){return '<aside class="rail" aria-label="Jump to a time"><span class="railtitle">TIMELINE</span>'+[6,8,10,12,14,16,18,20,22].map(h=>'<button data-hour="'+h+'" aria-label="Jump to '+String(h).padStart(2,'0')+':00" class="'+(items.some(x=>Math.floor(+x.time.slice(0,2)/2)*2===h)?'has ':'')+(h===activeRail?'selected':'')+'">'+String(h).padStart(2,'0')+':00</button>').join('')+'</aside>'}
function daySummary(items){if(!items.length)return '';const c={};items.forEach(x=>(x.topics||[]).forEach(t=>c[t]=(c[t]||0)+1));let themes=Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,2).map(v=>v[0].toLowerCase());let count=new Set(items.map(x=>x.type)).size;return '<div class="summary"><div class="summary-text"><strong>'+ 'Day at a glance'+'</strong><p>'+memoryCount(items)+' memories · '+items.length+' captures across '+count+' '+(count===1?'format':'formats')+(themes.length?' · '+themes.join(' & '):'')+'</p></div><div class="pulse" aria-hidden="true">'+[6,8,10,12,14,16,18,20,22].map(hour=>'<i style="height:'+(4+Math.min(28,items.filter(x=>Math.floor(+x.time.slice(0,2)/2)*2===hour).length*11))+'px"></i>').join('')+'</div></div>'}
function renderResults(){
 const el=document.getElementById('resultArea');if(!el)return;const items=resultItems(),allDay=data.filter(x=>visibleItem(x)&&x.day===day), countDevices=new Set(allDay.map(x=>x.device)).size;
 let header=view==='today'?'<div class="day-title"><div><div class="eyebrow">'+dateText(day)+'</div><h2>'+dayName(day)+'</h2><p>'+(device==='All'?memoryCount(allDay)+' '+(memoryCount(allDay)===1?'memory':'memories')+' · '+allDay.length+' '+(allDay.length===1?'capture':'captures')+' · '+countDevices+' '+(countDevices===1?'device':'devices'):memoryCount(items)+' '+(memoryCount(items)===1?'memory':'memories')+' · '+items.length+' '+(items.length===1?'capture':'captures')+' · '+device)+'</p></div><div class="date-controls"><button data-act="prev" aria-label="Previous day">'+ic('left')+'</button><button class="today-btn" data-act="calendar" aria-label="Choose date">'+ic('today')+' <span>Pick date</span></button><button data-act="next" aria-label="Next day">'+ic('right')+'</button><button class="small-calendar" data-act="calendar" aria-label="Choose date">'+ic('today')+'</button></div></div>':'<div class="day-title"><div><div class="eyebrow">Your whole library</div><h2>Search</h2><p>'+(query.trim()?memoryCount(items)+' matching '+(memoryCount(items)===1?'memory':'memories')+' · '+items.length+' '+(items.length===1?'capture':'captures')+'':'Find by words, source, device or date')+'</p></div></div>';
 let body='';
 if(view==='today'){
  let remind=reminders.filter(r=>!r.done&&r.day===day);let remindLine=remind.length?'<button class="inline-reminder" data-act="reminders">'+ic('bell')+'<div><strong>'+remind.length+' '+(remind.length===1?'reminder':'reminders')+' today</strong><small>'+esc(remind[0].time)+' · '+esc(data.find(x=>x.id===remind[0].item)?.title||'Saved memory')+'</small></div><span class="chev">'+ic('chev')+'</span></button>':'';
  let controls='<div class="mode-row"><div class="modes" aria-label="Day layout"><button data-layout="glance" class="'+(layout==='glance'?'active':'')+'">'+ic('grid')+' Glance</button><button data-layout="timeline" class="'+(layout==='timeline'?'active':'')+'">'+ic('list')+' Timeline</button></div><button class="text-button" data-act="reminders">'+ic('bell')+' Reminders</button></div>';
  if(layout==='glance'){
   body='<div class="glance" id="stream">'+groups.map(g=>{const list=items.filter(x=>x.group===g).sort((a,b)=>a.time.localeCompare(b.time));if(!list.length)return '';const picks=[...list.filter(x=>x.art),...list.filter(x=>!x.art)].slice(0,3);const names=[...new Set(list.flatMap(x=>x.topics||[]))].slice(0,3).join(' · ');return '<button class="moment" data-moment="'+g+'"><div class="moment-title"><strong>'+g+'</strong><span>'+timeRange[g]+'</span></div><div class="moment-previews">'+picks.map(x=>'<div class="moment-preview">'+thumb(x)+'<span class="mini">'+esc(x.title)+'</span></div>').join('')+'</div><p class="moment-desc">'+esc(names||list[0].title)+'</p><div class="moment-count">'+memoryCount(list)+' '+(memoryCount(list)===1?'memory':'memories')+' · '+list.length+' captures '+ic('chev')+'</div></button>'}).join('')+'</div>';
  }else{
   body='<div class="stream" id="stream">'+groups.map(g=>{let list=items.filter(x=>x.group===g).sort((a,b)=>a.time.localeCompare(b.time));return list.length?'<section class="group" id="group-'+g+'"><div class="group-header">'+g+'</div>'+list.map(card).join('')+'</section>':''}).join('')+'</div>';
  }
  if(!items.length)body='<div class="empty">'+ic('today')+'<p>No memories in this view.</p><button class="secondary" data-act="resetfilter">Show all devices</button></div>';
  el.innerHTML=header+chips()+controls+remindLine+(layout==='glance'?daySummary(items):'')+'<div class="content">'+body+rail(items)+'</div>';
 }else{
  let filters='<div class="typefilters" aria-label="Filter by content type">'+[['all','Everything'],['photos','Images'],['note','Thoughts'],['link','Links'],['text','Text'],['voice','Voice note'],['video','Videos'],['file','Documents']].map(([t,l])=>'<button data-filtertype="'+t+'" class="'+(typeFilter===t?'active':'')+'">'+l+'</button>').join('')+'</div>';
  let controls='<div class="search-options"><select aria-label="Date range" id="timeframe"><option value="all">Any time</option><option value="today">Today</option><option value="yesterday">Yesterday</option><option value="week">Last 7 days</option></select><select aria-label="Sort results" id="sort"><option value="recent">Newest first</option><option value="oldest">Oldest first</option></select><button data-act="searchhelp" class="text-button">'+ic('info')+' Search tips</button><button data-act="askMemory" class="text-button">'+ic('search')+' Ask Recall</button><button data-act="v3SearchTools" class="text-button">'+ic('grid')+' Search tools</button></div>';
  let days=[...new Set(items.map(x=>x.day))].sort((a,b)=>sort==='recent'?b-a:a-b);days.forEach(d=>{body+='<section class="group"><div class="group-header">'+dateText(d)+'</div>'+items.filter(x=>x.day===d).sort((a,b)=>sort==='recent'?b.time.localeCompare(a.time):a.time.localeCompare(b.time)).map(card).join('')+'</section>'});
  if(!body)body='<div class="empty">'+ic('search')+'<p>No memories match these filters.</p><button class="secondary" data-act="resetsearch">Clear filters</button></div>';
  el.innerHTML=header+chips()+filters+controls+(query.trim()?'':'<div class="search-info">Try <button class="text-button" data-query="drone">drone</button>, <button class="text-button" data-query="golden ratio">golden ratio</button> (image text), or <button class="text-button" data-query="quiet">quiet</button> (voice transcript).</div>')+'<div class="content" style="grid-template-columns:1fr"><div class="stream" id="stream">'+body+'</div></div>';
  document.getElementById('timeframe').value=timeframe;document.getElementById('sort').value=sort;
  document.getElementById('timeframe').onchange=e=>{timeframe=e.target.value;renderResults()};document.getElementById('sort').onchange=e=>{sort=e.target.value;renderResults()};
 }
}
function card(x){let m=sourceMatch(x),rem=reminders.some(r=>r.item===x.id&&!r.done);return '<article class="entry" data-entrytime="'+esc(x.time)+'"><div class="entry-time">'+esc(x.time)+(rem?'<small>'+ic('bell')+'</small>':'')+'</div><button class="memory" data-item="'+x.id+'" aria-label="Open '+esc(x.title)+'">'+thumb(x)+'<div class="metadata '+(m?'search-hit':'')+'"><h3>'+esc(x.title)+'</h3><p>'+esc(x.text)+'</p><div class="meta">'+ic(deviceIcon[x.device]||'web')+esc(v64ShortDevice(x.device))+'<i class="sep"></i>'+esc(titleMap[x.type]||x.type)+(groupItems(x.gid).length>1?'<span class="memory-link">'+ic('link')+' '+esc(x.memoryTitle)+'</span>':'')+(x.pending?'<span class="pill pending">Pending sync</span>':'')+(rem?'<span class="material">'+ic('bell')+' Reminder</span>':'')+'</div>'+(m?'<div class="match">'+m+'</div>':'')+'</div><span class="chev">'+ic('chev')+'</span></button></article>'}
function jumpHour(h){activeRail=h;if(layout!=='timeline'){layout='timeline';renderResults()}const entries=[...document.querySelectorAll('.entry')];const closest=entries.find(x=>+x.dataset.entrytime.slice(0,2)>=h)||entries.at(-1);document.querySelectorAll('.rail button').forEach(x=>x.classList.toggle('selected',+x.dataset.hour===h));if(closest){let stream=document.getElementById('stream');stream.scrollTo({top:stream.scrollTop+closest.getBoundingClientRect().top-stream.getBoundingClientRect().top-6,behavior:'smooth'});}}
const overlay=document.getElementById('overlay');let modal=document.getElementById('modal');let previousFocus=null;
function showModal(html,kind='',wide=false){if(overlay.hidden)previousFocus=document.activeElement;activeModal=kind;modal.className='modal'+(wide?' wide':'');modal.innerHTML=html;overlay.hidden=false;setTimeout(()=>modal.querySelector('button,textarea,input')?.focus(),0)}
function closeModal(){overlay.hidden=true;activeModal='';previousFocus?.focus()}
function modalHeading(t){return '<div class="modal-top"><h2>'+esc(t)+'</h2><button class="close" aria-label="Close" data-act="close">'+ic('close')+'</button></div>'}
function notice(t){return '<div class="notice">'+t+'</div>'}
function footerButtons(action,label){return '<div class="modal-actions"><button class="secondary" data-act="close">Cancel</button><button class="primary" data-act="'+action+'">'+ic('check')+' '+label+'</button></div>'}
function capture(){modalType='note';captureRender()}
function captureRender(){
 let choices=[['note','note','Thought'],['text','note','Selected text'],['link','link','Link'],['image','photo','Screenshot'],['photo','photo','Photo'],['voice','voice','Voice note'],['video','video','Video link'],['file','file','Document']];
 let isText=['note','text','link','video'].includes(modalType);let sample=demoCapture(modalType);
 let field=isText?'<textarea id="captureText" aria-label="Memory" placeholder="'+(['link','video'].includes(modalType)?'Paste a reference link…':'What do you want to remember?')+'"></textarea>': '<div class="capture-preview">'+thumb(sample)+'<div><b>'+esc(sample.title)+'</b><p>'+esc(sample.text)+'</p></div></div>';
 showModal(modalHeading('Capture a memory')+'<div class="capture-options">'+choices.map(([t,i,l])=>'<button data-type="'+t+'" class="'+(modalType===t?'active':'')+'">'+ic(i)+l+'</button>').join('')+'</div>'+field+'<p class="hint">'+(offlineDevices.has(platform)?'Offline. This demo item will wait on '+deviceNames[platform]+' until reconnection.':'Your memory goes straight into Today. No folder, title or tag required.')+' '+(isText?'':'Sample file or recording; no actual access.')+'</p>'+footerButtons('save','Save memory'),'capture');
}
function demoCapture(t){const x={image:{title:'Saved screenshot',text:'A reference screenshot, ready for local text extraction.',art:'guide',ocr:'Drone photography: landscape framing and golden ratio'},photo:{title:'Saved photograph',text:'A photo from the reservoir. Location not provided.',art:'mountain'},voice:{title:'A spoken thought',text:'The best ideas arrive when we stop trying to organize them.',ocr:'The best ideas arrive when we stop trying to organize them.'},video:{title:'Saved video reference',text:'Original linked video, not downloaded.',url:'https://example.com/video'},file:{title:'Saved reading document',text:'A sample file with source and capture time.',ocr:'Local-first architecture and personal memory'},link:{title:'A useful reference',text:'A link saved from the browser.',url:'https://example.com/design'},text:{title:'Selected text',text:'Good design is as little design as possible.'},note:{title:'Quick thought',text:'Remember this idea without losing focus.'}};return {...x[t],type:t,source:'Simulated '+(t==='voice'?'voice capture':'share sheet'),topics:t==='image'||t==='photo'?['Photography']:['Recall']}}
function saveNew(x){
 if(unlinked.has(platform)){toast('This demo device is not linked. Link it in Settings.');return false}
 let num=uid++;let pending=offlineDevices.has(platform);
 const seenBy=pending?[platform]:platforms.map(p=>p[0]).filter(p=>!offlineDevices.has(p)&&!unlinked.has(p));
 data.push({...x,id:num,day:0,time:'21:'+String((num-20)%60).padStart(2,'0'),group:'Evening',device:platform,pending,seenBy,deleted:false});
 closeModal();view='today';layout='timeline';day=0;device='All';query='';guide='day';activeRail=20;render();jumpHour(20);
 toast(pending?'Saved on this demo device · awaiting sync':'Saved in the demo library');return true;
}
function captureCommit(){let val=document.getElementById('captureText')?.value.trim();let textMode=['note','text','link','video'].includes(modalType);if(textMode&&!val){toast('Enter something to save');return}let x=demoCapture(modalType);if(textMode){x.text=val;x.title=val.length>58?val.slice(0,57)+'…':val;x.source='Demo quick capture';if(['video','link'].includes(modalType))x.url=val;}return saveNew(x)}
function share(kind='image',phase='source'){shareKind=kind;shareStage=phase;let x=demoCapture(kind);guide='share';platformRender();let source=platform==='iPhone'?'Photos / Shortcuts':platform==='Android'?'Photos':platform==='Mac'?'Browser / Finder':platform==='Windows'?'Browser / File Explorer':'Current browser';let heading=phase==='sheet'?'Share to Recall':'Save without opening Recall';let typeMenu='<div class="typefilters" aria-label="Choose sample to share">'+[['image','Screenshot'],['photo','Photo'],['link','Link'],['text','Text'],['note','Thought'],['voice','Voice note'],['video','Video links'],['file','Document']].map(([t,l])=>'<button data-sharetype="'+t+'" class="'+(kind===t?'active':'')+'">'+l+'</button>').join('')+'</div>';
 let sheet='<div class="sheet"><div class="dragbar"></div><h3>'+(platform==='Mac'?'Share menu':platform==='Windows'?'Share panel':'Share sheet')+'</h3><p>Choose Recall. No title, tags or separate filing step.</p><div class="sheet-icons"><button class="sharetarget main-target" data-act="shareSave">'+logoSmall+'<span>'+(platform==='iPhone'?'Save to Recall Shortcut':'Recall')+'</span></button><span class="sharetarget placeholder"><span class="iconbox">'+ic('link')+'</span>Copy</span><span class="sharetarget placeholder"><span class="iconbox">'+ic('note')+'</span>Notes</span><span class="sharetarget placeholder"><span class="iconbox">'+ic('more')+'</span>More</span></div></div>';
 let expl=platform==='iPhone'?'iPhone concept: a user-installed Shortcut receives the shared content and passes it to the web library. Actual offline capture still needs feasibility testing.':'This is a simulated operating-system capture flow. In the real app, Share → Recall saves the original locally, acknowledges it and returns you to what you were doing.';
 showModal(modalHeading(heading)+typeMenu+'<div class="share-wrap"><div class="source-head"><span>'+esc(source)+' · sample</span><span>'+ic('more')+'</span></div><div class="source-content">'+thumb(x)+'<h3>'+esc(x.title)+'</h3><p>'+esc(x.text)+'</p></div>'+(phase==='source'?'<div class="share-actions"><button class="primary" data-act="shareOpen">'+ic('share')+' Share</button></div>':sheet)+'</div><p class="hint">'+expl+'</p>','share');
}
function detail(id){let x=data.find(a=>a.id===id&&!a.deleted);if(!x)return;detailId=id;
 let related=data.filter(y=>y.id!==x.id&&visibleItem(y)&&((x.url&&y.url===x.url)||(x.topics||[]).some(t=>(y.topics||[]).includes(t)))).sort((a,b)=>{const score=y=>(x.url&&y.url===x.url?10:0)+(x.topics||[]).filter(t=>(y.topics||[]).includes(t)).length+(x.topics?.[0]&&y.topics?.[0]===x.topics[0]?2:0);return score(b)-score(a)}).slice(0,3);let r=reminders.find(r=>r.item===id&&!r.done);
 let details='<div class="details"><div><span>Captured</span><b>'+dateText(x.day)+' · '+esc(x.time)+'</b></div><div><span>Device</span><b>'+esc(deviceNames[x.device]||x.device)+'</b></div><div><span>Source</span><b>'+esc(x.source||'Not provided')+'</b></div><div><span>Original time / location</span><b>Not supplied</b></div><div><span>Availability</span><b>'+(x.pending?'Saved locally · waiting to sync':'Sample in library')+'</b></div></div>';
 let relatedPart=related.length?'<div class="mini-section"><h3>Related memories</h3><p>Connections based on sample topics and repeated links.</p>'+related.map(y=>'<button class="related" data-item="'+y.id+'">'+thumb(y)+'<div><b>'+esc(y.title)+'</b><small>'+dateText(y.day)+' · '+y.time+' · '+y.device+'</small></div><span class="chev">'+ic('chev')+'</span></button>').join('')+'</div>':'';
 showModal(modalHeading('Memory')+'<div class="detail-art">'+thumb(x)+'</div><h3 class="detail-title">'+esc(x.title)+'</h3><div class="detail-text">'+esc(x.text)+'</div>'+(x.ocr?notice('<b>'+(x.type==='voice'?'Voice transcript':'Searchable extracted text')+'</b><br>'+esc(x.ocr)):'')+(x.url?'<div class="mini-section"><h3>Original reference</h3><span class="source-link">'+esc(x.url)+'</span><p>Saved reference only; this prototype does not fetch the page.</p></div>':'')+details+'<div class="mini-section"><div class="mini-actions"><button class="secondary" data-act="reminderForm" data-id="'+id+'">'+ic('bell')+(r?'Edit reminder':'Remind me')+'</button><button class="secondary" data-act="copyMemory">'+ic('note')+' Copy content</button><button class="secondary" data-act="deleteAsk">'+ic('more')+' Remove</button></div>'+(r?'<p class="hint">Reminder: '+dateText(r.day)+' · '+r.time+' (demo only)</p>':'')+'</div>'+relatedPart+'<div class="modal-actions"><button class="secondary" data-act="close">Done</button></div>','detail',true)
}
function reminderForm(id){rememberId=id;let x=data.find(a=>a.id===id);if(!x){toast('Open a memory to set a reminder');return}let r=reminders.find(r=>r.item===id&&!r.done);showModal(modalHeading('Remind me')+'<p class="detail-text">'+esc(x.title)+'</p><div class="reminder-fields"><div><label for="remDate">Date</label><input id="remDate" type="date" value="'+dateISO(r?r.day:1)+'"></div><div><label for="remTime">Time</label><input id="remTime" type="time" value="'+(r?r.time:'09:00')+'"></div></div><p class="hint">Choose when you want this memory to return. Prototype reminders stay in this browser session; no notification is sent.</p>'+footerButtons('saveReminder','Set reminder'),'reminder')}
function reminderList(){guide='remind';platformRender();let rows=reminders.filter(x=>!x.done).sort((a,b)=>a.day-b.day||a.time.localeCompare(b.time));showModal(modalHeading('Reminders')+(rows.length?rows.map(r=>'<div class="reminder-item"><div><b>'+esc(data.find(x=>x.id===r.item)?.title||'Memory')+'</b><small>'+dateText(r.day)+' · '+r.time+'</small></div><button data-reminddone="'+r.item+'" aria-label="Mark reminder complete">'+ic('check')+'</button></div>').join(''):'<div class="empty">'+ic('bell')+'<p>No reminders yet.</p><button class="secondary" data-act="suggestReminder">Try a reminder on a saved memory</button></div>')+'<p class="hint">Memories only return when you ask. No noisy suggestions or automatic reminders.</p>','reminders')}
function createReminder(){let date=document.getElementById('remDate').value,time=document.getElementById('remTime').value;if(!date||!time){toast('Choose a date and time');return}const parts=date.split('-').map(Number);const offset=dayOffset(new Date(parts[0],parts[1]-1,parts[2]));let r=reminders.find(x=>x.item===rememberId&&!x.done);if(r){r.day=offset;r.time=time}else reminders.push({item:rememberId,day:offset,time,done:false});closeModal();render();toast('Reminder added to the demo')}
function calendar(){calMonth=new Date(2026,11,30+day);calMonth.setDate(1);calendarRender()}
function calendarRender(){let m=calMonth.getMonth(),y=calMonth.getFullYear(),last=new Date(y,m+1,0).getDate(),start=(calMonth.getDay()+6)%7;
 let grid=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(v=>'<span>'+v+'</span>').join('')+'<span></span>'.repeat(start);
 for(let d=1;d<=last;d++){let delta=dayOffset(new Date(y,m,d));let has=data.some(x=>visibleItem(x)&&x.day===delta);grid+='<button data-caldelta="'+delta+'" class="'+(delta===day?'active ':'')+(has?'has':'')+'" aria-label="'+dateText(delta)+'">'+d+'</button>'}
 showModal(modalHeading('Choose a day')+'<div class="cal-title"><button data-act="prevMonth" aria-label="Previous month">'+ic('left')+'</button><h3>'+calMonth.toLocaleDateString('en-GB',{month:'long',year:'numeric'})+'</h3><button data-act="nextMonth" aria-label="Next month">'+ic('right')+'</button></div><div class="calendar-grid">'+grid+'</div><div class="modal-actions"><button class="secondary" data-act="calToday">Go to today</button></div><p class="hint">A dot indicates captured memories. Jump straight to any day.</p>','calendar')
}
function settings(tab='overview'){settingsTab=tab;guide=tab==='sync'?'offline':guide;platformRender();settingsRender()}
function settingsRender(){
 let off=offlineDevices.has(platform),pending=data.filter(x=>x.pending&&!x.deleted);
 const sections=[['sync','Sync','sync',off?'Offline · queued captures':'Connection and pending transfers'],['devices','Devices','all','Manage your linked devices'],['account','Account','user','Your private library and sign-in'],['appearance','Appearance','grid','Theme and default day view'],['privacy','Data & privacy','lock','Sources, offline packs, export and recovery']];
 if(settingsTab==='overview'){
   const items=sections.map(([key,label,icon,subtitle])=>'<button class="settings-category" data-settingstab="'+key+'"><span class="settings-category-icon">'+ic(icon)+'</span><span class="settings-category-name"><b>'+esc(label)+'</b><small>'+esc(subtitle)+'</small></span><span class="settings-category-chevron">'+ic('chev')+'</span></button>').join('');
   showModal(modalHeading('Settings')+'<div class="settings-profile"><span class="settings-profile-icon">'+ic('user')+'</span><div><b>Demo account</b><small>Personal library</small></div><span class="pill">'+ic('lock')+' Private</span></div><div class="settings-category-list">'+items+'</div><p class="settings-footnote">Prototype settings only. No real account or device is connected.</p>','settings',false);
   return;
 }
 const sectionLabel=sections.find(z=>z[0]===settingsTab)?.[1]||'Settings';
 let body='<button class="settings-back" data-settingstab="overview">'+ic('left')+' Settings</button>';
 if(settingsTab==='sync'){
  body+='<div class="sync-status '+(off?'offline':'')+'"><h3>'+ic('sync')+(off?'This device is offline':'All available memories synced')+'</h3><p>'+(off?'New items remain on '+esc(deviceNames[platform])+' until it reconnects.':'Other registered demo devices can see its synced memories.')+'</p></div><div class="settingsline"><div><label>Connection simulator</label><p>Try airplane-mode capture, then reconnect.</p></div><button data-act="toggleOffline">'+(off?'Reconnect':'Go offline')+'</button></div><div class="mini-section"><h3>Pending transfers</h3>'+(pending.length?pending.map(x=>'<div class="queued"><b>'+esc(x.title)+'</b><span>'+esc(x.device)+' · waiting</span></div>').join(''):'<p>No unsynced memories.</p>')+'</div><p class="hint">Simulation only. The proposed real implementation requires durable encrypted local storage and automatic retry.</p>';
 } else if(settingsTab==='devices'){
  body+='<p class="hint">One library, the same account. Each registered device has its own local state.</p>'+platforms.map(([p,i,l])=>'<div class="device-row"><span class="device-icon">'+ic(i)+'</span><div class="device-info"><b>'+esc(deviceNames[p])+(p===platform?' · This device':'')+'</b><small>'+(unlinked.has(p)?'Not linked':offlineDevices.has(p)?'Offline · queued saves retained':p==='Web'||p==='iPhone'?'Browser access':'Linked · local library')+'</small></div><button class="secondary" data-linkdevice="'+p+'">'+(unlinked.has(p)?'Link':'Manage')+'</button></div>').join('')+'<p class="hint">Revoking a device stops future sync; it cannot erase an already-downloaded offline copy.</p>';
 }else if(settingsTab==='account'){
  body+='<div class="device-row"><span class="device-icon">'+ic('user')+'</span><div class="device-info"><b>Demo account</b><small>Personal library · signed-in concept</small></div><span class="pill">'+ic('lock')+' Private</span></div><div class="settingsline"><div><label>Browser sign-in preview</label><p>See the central web hub entry screen.</p></div><button data-act="webLogin">View sign-in</button></div><div class="settingsline"><div><label>Account switching</label><p>Separate libraries; no shared memories by default.</p></div><button data-act="accountInfo">How it works</button></div><p class="hint">Authentication is not connected in this prototype.</p>';
 }else if(settingsTab==='appearance'){
  body+='<div class="settingsline"><div><label>Appearance</label><p>Choose what feels best on this screen.</p></div><div class="choices">'+['light','dark','system'].map(t=>'<button data-theme="'+t+'" class="'+(theme===t?'active':'')+'">'+t[0].toUpperCase()+t.slice(1)+'</button>').join('')+'</div></div><div class="settingsline"><div><label>Default day view</label><p>Glance or chronological timeline.</p></div><div class="choices"><button data-preflayout="glance" class="'+(layout==='glance'?'active':'')+'">Glance</button><button data-preflayout="timeline" class="'+(layout==='timeline'?'active':'')+'">Timeline</button></div></div><p class="hint">Shared design language, native platform chrome. No design customization is required.</p>';
 }else{
  body+='<div class="settingsline"><div><label>Authorised sources</label><p>Explicitly choose permitted content.</p></div><button data-act="v3Sources">Manage</button></div><div class="settingsline"><div><label>Offline reference packs</label><p>Keep selected memories available away from a network.</p></div><button data-act="v3Packs">Manage</button></div><div class="settingsline"><div><label>Personal dictionary</label><p>Teach local search your own abbreviations.</p></div><button data-act="v3Dictionary">Edit</button></div><div class="settingsline"><div><label>Local intelligence</label><p>OCR, transcripts and keyword search, no cloud model dependency.</p></div><span class="pill">Proposed</span></div><div class="settingsline"><div><label>Originals and storage</label><p>Keep references for videos; preserve original captured files.</p></div><button data-act="storageInfo">View</button></div><div class="settingsline"><div><label>Export your memories</label><p>Download the current sample library as JSON.</p></div><button data-act="export">'+ic('download')+' Export</button></div><div class="settingsline"><div><label>Restore sample library</label><p>Reset this browser session to the starting dataset.</p></div><button data-act="restoreAsk">Preview</button></div><div class="settingsline"><div><label>Recently removed</label><p>Restore an item removed in this demo.</p></div><button data-act="trash">View '+deleted.length+'</button></div><p class="hint">Real account isolation, encrypted synchronization, recovery and deletion must be verified before release.</p>';
 }
 showModal(modalHeading(sectionLabel)+body+'<div class="modal-actions"><button class="secondary" data-act="close">Done</button></div>','settings',false);
}
function changeOffline(){let off=offlineDevices.has(platform);if(off){offlineDevices.delete(platform);if(!unlinked.has(platform)){data.forEach(x=>{if(x.device===platform&&x.pending){x.pending=false;x.seenBy=platforms.map(p=>p[0]).filter(p=>!offlineDevices.has(p)&&!unlinked.has(p))}if(!x.pending&&x.seenBy&&!x.seenBy.includes(platform))x.seenBy.push(platform)});toast('Reconnected · demo queue synced')}else toast('Connection restored · device is not linked')}else{offlineDevices.add(platform);toast('Offline mode simulated')}render();settings('sync')}
function manageDevice(p){if(unlinked.has(p)){unlinked.delete(p);if(!offlineDevices.has(p)){data.forEach(x=>{if(x.device===p&&x.pending){x.pending=false;x.seenBy=platforms.map(z=>z[0]).filter(z=>!offlineDevices.has(z)&&!unlinked.has(z))}if(!x.pending&&x.seenBy&&!x.seenBy.includes(p))x.seenBy.push(p)});render()}toast('Demo device linked');settings('devices');return;}showModal(modalHeading(esc(deviceNames[p]))+notice('This is a demonstration of device management. Unlinking in the prototype does not alter real devices or data.')+'<p class="detail-text">Future transfers to this device stop. Offline copies cannot be recalled remotely. Pending local captures remain on the device until the account is linked again.</p><div class="modal-actions"><button class="secondary" data-act="backDevices">Cancel</button><button class="primary" data-unlink="'+p+'">Unlink demo device</button></div>','device')}
function applyTheme(){document.body.dataset.theme=theme==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):theme}
function exportData(){let blob=new Blob([JSON.stringify({preview:true,memories:data.filter(x=>!x.deleted),reminders},null,2)],{type:'application/json'});let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='recall-demo-export.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);toast('Sample export prepared')}
function searchHelp(){showModal(modalHeading('Find what you remember')+'<div class="mini-section"><h3>Content and context</h3><p>Search a word from text, a screenshot, voice transcript, or source. Narrow by content type, date and device. Results are sorted by capture time.</p><div class="mini-actions"><button class="secondary" data-query="drone">drone</button><button class="secondary" data-query="golden ratio">golden ratio</button><button class="secondary" data-query="quiet">quiet</button></div></div><div class="mini-section"><h3>Natural-language recall — later</h3><p>We can retrieve matching memories and their original metadata. An optional on-device model may phrase an answer; it must cite originals and never guess a location or source. This prototype uses only local sample matching.</p></div>','searchhelp')}

function askMemory(which=''){
 const qs=[['drone','Where did I save that drone photography reference?'],['voice','What did I say about making Recall simpler?'],['photo','Where did I take that lake photo?']];
 const target={drone:3,voice:5,photo:9}[which],x=data.find(z=>z.id===target&&visibleItem(z));let answer='';
 if(which){if(!x)answer=notice('This memory is not available on the selected device.');else{let text=which==='drone'?'You saved the screenshot from your Android phone at '+x.time+' on '+dateText(x.day)+'. The original webpage is not known.':which==='voice'?'Your voice note says: “'+x.text+'” Captured on Android at '+x.time+'.': 'You saved “'+x.title+'” on '+dateText(x.day)+' at '+x.time+'. The photograph’s location was not supplied, so Recall cannot tell you where it was taken.';answer=notice('<b>Answer from saved evidence</b><br>'+esc(text))+'<button class="related" data-item="'+x.id+'">'+thumb(x)+'<div><b>'+esc(x.title)+'</b><small>'+dateText(x.day)+' · '+x.time+' · '+x.device+'</small></div><span class="chev">'+ic('chev')+'</span></button>';}}
 showModal(modalHeading('Ask Recall')+'<p class="hint">Optional future local assistant. These are scripted examples using the sample library; no language model or external AI is running.</p>'+qs.map(([k,q])=>'<button class="related" data-ask="'+k+'"><span class="device-icon">'+ic('search')+'</span><div><b>'+esc(q)+'</b></div><span class="chev">'+ic('chev')+'</span></button>').join('')+(answer?'<div class="mini-section">'+answer+'</div>':'')+'<div class="modal-actions"><button class="secondary" data-act="close">Done</button></div>','ask');
}

let tid;function toast(t){const el=document.getElementById('toast');el.textContent=t;el.hidden=false;clearTimeout(tid);tid=setTimeout(()=>el.hidden=true,3400)}
function resetSearch(){device='All';typeFilter='all';timeframe='all';query='';sort='recent';render()}
function openGuide(g){guide=g;if(g==='share'){targetGid=0;share();return;}if(g==='day'){signin=false;view='today';layout='glance';day=0;query='';device='All';render();return;}if(g==='find'){signin=false;view='search';query='drone';device='All';typeFilter='all';timeframe='all';render();return;}if(g==='offline'){settings('sync');return;}if(g==='remind'){reminderList();return;}if(g==='login'){platform=platform==='iPhone'?'iPhone':'Web';signin=true;render()}}
/* Unified day → memory → capture model. All processing remains synthetic and browser-session local. */
let captureDraft='',targetGid=0,visualExample=null,fuzzy=false,voiceRecording=false,activeAccount='personal',accountStores={},sourcePrefs={},dictionary={'ux':'design'},packs=[],memoryNotes={},decisionLog={1:[{status:'Proposed',text:'Prefer one quiet Today view with fast search.',evidence:1,when:'09:12'},{status:'Approved',text:'Keep Today and Search as the main destinations.',evidence:5,when:'14:20'}]},temporary={},sessionPlans={},syncLog=[],v3ReminderItem=0,searchRecording=false,compareIds=[6,15];
let secondSeed=[{id:101,gid:101,memoryTitle:'Weekend reading',title:'Weekend reading',type:'note',text:'A separate sample library for a different account.',source:'Sample note',day:0,time:'09:00',group:'Morning',device:'Web',topics:['Reading']},{id:102,gid:102,memoryTitle:'Museum visit',title:'Museum visit',type:'photo',art:'mountain',text:'An unrelated sample photo. No access to the personal library.',source:'Sample photo',day:0,time:'16:00',group:'Afternoon',device:'Android',topics:['Travel']}];
const deepCopy=x=>JSON.parse(JSON.stringify(x));
function groupItems(g){return data.filter(x=>x.gid===g&&visibleItem(x)).sort((a,b)=>a.day-b.day||a.time.localeCompare(b.time))}
function memoryCount(xs){return new Set(xs.map(x=>x.gid||x.id)).size}
function memChoices(dayValue=0){let m=new Map();data.filter(x=>x.day===dayValue&&visibleItem(x)).sort((a,b)=>b.time.localeCompare(a.time)).forEach(x=>{if(!m.has(x.gid))m.set(x.gid,x)});return [...m.values()]}
function memoryPicker(){const list=memChoices();return '<div class="memory-destination"><span class="field-label">Save to</span><div class="destination-options"><button data-v3="destNew" class="'+(!targetGid?'active':'')+'">'+ic('plus')+' New memory</button><button data-v3="destExisting" class="'+(targetGid?'active':'')+'">'+ic('link')+' Add to a memory</button></div>'+(targetGid?'<label class="field-label" for="memoryTarget">Today’s memories</label><select id="memoryTarget" aria-label="Choose existing memory">'+list.map(x=>'<option value="'+x.gid+'" '+(x.gid===targetGid?'selected':'')+'>'+esc(x.memoryTitle)+' · '+groupItems(x.gid).length+' '+(groupItems(x.gid).length===1?'capture':'captures')+'</option>').join('')+'</select>':'')+'</div>'}
function bindMemoryPicker(){let sel=document.getElementById('memoryTarget');if(sel)sel.onchange=e=>{targetGid=+e.target.value}}
function chooseExisting(mode='capture'){let list=memChoices();if(!list.length){toast('No memories yet today. Create a new memory first.');return}targetGid=list[0].gid;if(mode==='share')share(shareKind,'sheet');else captureRender()}
function v3PullOnOpen(){if(!offlineDevices.has(platform)&&!unlinked.has(platform)){data.forEach(x=>{if(!x.pending&&x.seenBy&&!x.seenBy.includes(platform))x.seenBy.push(platform)});syncLog.unshift({time:'Opened now',device:platform,text:'Checked for library changes (demo)'})}}
const oldCapture=capture;
capture=function(){captureDraft='';targetGid=0;voiceRecording=false;oldCapture()};
captureRender=function(){
 if(activeModal==='capture'&&document.getElementById('captureText'))captureDraft=document.getElementById('captureText').value;
 const types=[['note','note','Thought'],['text','note','Text'],['link','link','Link'],['image','photo','Screenshot'],['photo','photo','Photo'],['voice','voice','Voice note'],['video','video','Video link'],['file','file','Document']];
 let textMode=['note','text','link','video'].includes(modalType),sample=demoCapture(modalType);
 let field=textMode?'<textarea id="captureText" aria-label="Memory content" placeholder="'+(['link','video'].includes(modalType)?'Paste a reference link…':'What do you want to remember?')+'">'+esc(captureDraft)+'</textarea>':modalType==='voice'?'<div class="voice-preview"><div class="voice-wave">'+[8,18,30,14,34,22,10,24,16].map(h=>'<i style="height:'+h+'px"></i>').join('')+'</div><b>'+(voiceRecording?'Sample thought in progress':'Capture a spoken thought')+'</b><span>'+(voiceRecording?'00:24 · simulated recording':'No microphone access in this preview')+'</span><button class="primary" data-v3="'+(voiceRecording?'voiceStop':'voiceStart')+'">'+ic(voiceRecording?'check':'voice')+' '+(voiceRecording?'Stop & save':'Start sample recording')+'</button></div>':'<div class="capture-preview">'+thumb(sample)+'<div><b>'+esc(sample.title)+'</b><p>'+esc(sample.text)+'</p></div></div>';
 showModal(modalHeading(targetGid?'Add a capture':'Capture a memory')+'<div class="capture-options">'+types.map(([t,i,l])=>'<button data-type="'+t+'" class="'+(modalType===t?'active':'')+'">'+ic(i)+l+'</button>').join('')+'</div>'+field+memoryPicker()+'<p class="hint">'+(offlineDevices.has(platform)?'Offline: saves on this demo device until reconnection.':'No title, folder or tag required.')+' '+(textMode?'':'Sample content only.')+'</p>'+(modalType==='voice'?'<div class="modal-actions"><button class="secondary" data-act="close">Cancel</button></div>':footerButtons('save',targetGid?'Add to memory':'Save memory')),'capture');bindMemoryPicker()
};
const oldShare=share;
share=function(kind='image',phase='source'){oldShare(kind,phase)};
const oldSaveNew=saveNew;
saveNew=function(x){
 if(unlinked.has(platform)){toast('Link this demo device before saving.');return false}
 let chosen=targetGid?groupItems(targetGid).find(y=>y.day===0):null;
 let num=uid++,pending=offlineDevices.has(platform),seenBy=pending?[platform]:platforms.map(p=>p[0]).filter(p=>!offlineDevices.has(p)&&!unlinked.has(p));
 let actualGid=chosen?chosen.gid:num,memoryTitle=chosen?chosen.memoryTitle:x.title;
 // A distinct capture event is saved even when attaching to an existing memory.
 data.push({...x,id:num,gid:actualGid,memoryTitle,day:0,time:'21:'+String((num-20)%60).padStart(2,'0'),group:'Evening',device:platform,pending,seenBy,deleted:false});
 closeModal();captureDraft='';targetGid=0;voiceRecording=false;view='today';layout='timeline';day=0;device='All';query='';visualExample=null;guide='day';activeRail=21;render();jumpHour(21);
 toast(pending?'Saved on device · waiting to sync':chosen?'Added to '+memoryTitle:'New memory saved');return true;
};
const oldCaptureCommit=captureCommit;
captureCommit=function(){if(modalType==='voice'){saveNew(demoCapture('voice'));return;}oldCaptureCommit()};
const oldMatches=matches;
function lev(a,b){let prev=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let cur=[i];for(let j=1;j<=b.length;j++)cur[j]=Math.min(cur[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=cur;}return prev[b.length]}
function swapped(a,b){if(a.length!==b.length)return false;for(let i=0;i<a.length-1;i++){if(a[i]!==b[i])return a.slice(0,i)+a[i+1]+a[i]+a.slice(i+2)===b}return a===b}
function v3Hay(x){return [x.title,x.memoryTitle,x.text,x.ocr,x.url,x.source,x.location,x.device,titleMap[x.type],...(x.topics||[]),...(x.visualTags||[]),memoryNotes[x.id]||''].filter(Boolean).join(' ').toLowerCase()}
function recallQuery(){
 const raw=query.trim().toLowerCase();
 const question=/^(where|when|what|which|who|how|did|show me|find me)\b/i.test(raw)||raw.endsWith('?');
 const words=raw.match(/[a-z0-9]+/g)||[];
 if(!question)return {question:false,terms:searchTerms().flatMap(t=>(dictionary[t]||t).toLowerCase().split(/\s+/)),type:null,device:null,date:null,location:false};
 const stops=new Set('where when what which who how did i my me it that this the a an was were is are can could you find show save saved capture captured take took about making make say said remember reference thing something please on from at in of to and for question tell yesterday today photo photos picture pictures screenshot screenshots recording voice note notes link video document mac macbook windows android iphone web phone device'.split(' '));
 let type=/\b(photo|photos|picture|pictures)\b/.test(raw)?'photo':/\b(screenshot|screenshots)\b/.test(raw)?'image':/\b(voice|recording|say|said)\b/.test(raw)?'voice':/\bvideo\b/.test(raw)?'video':/\bdocument\b/.test(raw)?'file':null;
 let device=/\b(android)\b/.test(raw)?'Android':/\b(macbook|mac)\b/.test(raw)?'Mac':/\bwindows\b/.test(raw)?'Windows':/\biphone\b/.test(raw)?'iPhone':/\bweb\b/.test(raw)?'Web':null;
 let date=/\byesterday\b/.test(raw)?-1:/\btoday\b/.test(raw)?0:null;
 return {question:true,terms:words.filter(w=>!stops.has(w)).flatMap(t=>(dictionary[t]||t).toLowerCase().split(/\s+/)),type,device,date,location:/^where\b/.test(raw)&&/\b(take|took|photo|picture)\b/.test(raw)&&!/(save|saved|capture|captured)/.test(raw)};
}
function recallTerm(hay,t){let words=hay.match(/[a-z0-9]+/g)||[];if(words.includes(t))return 3;if(/[^a-z0-9]/.test(t)&&hay.includes(t))return 3;if(t.length>=3&&words.some(w=>w.startsWith(t)))return 2;if(t.length<4)return 0;return words.some(w=>Math.abs(w.length-t.length)<=1&&(lev(w,t)<=1||swapped(w,t)))?1:0}
function recallMatch(x){
 const q=recallQuery(),hay=v3Hay(x);
 if((q.type&&x.type!==q.type)||(q.device&&x.device!==q.device)||(q.date!==null&&x.day!==q.date))return false;
 if(!q.terms.length)return !q.question||!!(q.type||q.device||q.date!==null);
 const hits=q.terms.map(t=>recallTerm(hay,t));
 return q.question?hits.filter(Boolean).length>=Math.max(1,Math.ceil(q.terms.length/2)):hits.every(Boolean)
}
matches=function(x){if(visualExample)return (x.visualTags||[]).filter(t=>visualExample.tags.includes(t)).length>=Math.min(2,visualExample.tags.length);return recallMatch(x)};
const baseSourceMatch=sourceMatch;
sourceMatch=function(x){if(visualExample){let tags=(x.visualTags||[]).filter(t=>visualExample.tags.includes(t));return 'Similar visual cues: '+esc(tags.join(' · '))}let q=recallQuery();if(q.question)return '';let o=baseSourceMatch(x);if(q.terms.some(t=>recallTerm(v3Hay(x),t)===1))return 'Similar spelling';return o};
const baseResults=renderResults;
renderResults=function(){baseResults();let e=document.getElementById('resultArea');if(!e)return;
 if(view==='today'&&layout==='glance'){
  const list=resultItems().sort((a,b)=>a.time.localeCompare(b.time)), byMemory=new Map();
  for(const cap of list){if(!byMemory.has(cap.gid))byMemory.set(cap.gid,[]);byMemory.get(cap.gid).push(cap)}
  let stream=e.querySelector('#stream.glance');if(stream&&byMemory.size){
    stream.innerHTML=[...byMemory.values()].map(ys=>{const first=ys[0],last=ys.at(-1),picks=[...ys.filter(x=>x.art),...ys.filter(x=>!x.art)].slice(0,3);return '<button class="moment memory-moment" data-item="'+first.id+'"><div class="moment-title"><strong>'+esc(first.memoryTitle)+'</strong><span>'+esc(first.time)+(last.id!==first.id?'–'+esc(last.time):'')+'</span></div><div class="moment-previews">'+picks.map(y=>'<div class="moment-preview">'+thumb(y)+'<span class="mini">'+esc(y.title)+'</span></div>').join('')+'</div><div class="moment-desc">'+esc([...new Set(ys.map(y=>y.device))].join(' · '))+'</div><div class="moment-count">'+ys.length+' '+(ys.length===1?'capture':'captures')+' '+ic('chev')+'</div></button>'}).join('');
  }
}
if(view==='search'&&visualExample){let hdr=e.querySelector('.day-title p'),hits=resultItems(),n=memoryCount(hits);if(hdr)hdr.textContent=n+' matching '+(n===1?'memory':'memories')+' · '+hits.length+' '+(hits.length===1?'capture':'captures');}

 let range=document.getElementById('timeScrub');if(range){range.oninput=ev=>{let h=+ev.target.value;let out=document.getElementById('scrubTime');if(out)out.textContent=String(h).padStart(2,'0')+':00';jumpHour(h)}}
};
function scrubControl(){return '<div class="v3-scrub"><label for="timeScrub">Scrub day</label><input type="range" id="timeScrub" aria-label="Scrub through hours of the day" min="0" max="23" step="1" value="'+activeRail+'"><output id="scrubTime">'+String(activeRail).padStart(2,'0')+':00</output></div>'}
function v3ResetSearch(){visualExample=null;fuzzy=false;resetSearch()}
function searchTools(){showModal(modalHeading('Search tools')+'<div class="settings-category-list"><button class="settings-category" data-v3="voiceSearch"><span class="settings-category-icon">'+ic('voice')+'</span><span class="settings-category-name"><b>Voice search</b><small>Speak a question or some remembered words</small></span>'+ic('chev')+'</button><button class="settings-category" data-v3="exampleSearch"><span class="settings-category-icon">'+ic('photo')+'</span><span class="settings-category-name"><b>Find by example</b><small>Find visually related screenshots and photos</small></span>'+ic('chev')+'</button><button class="settings-category" data-v3="fuzzyToggle"><span class="settings-category-icon">'+ic('search')+'</span><span class="settings-category-name"><b>Typo-tolerant search</b><small>'+(fuzzy?'On':'Off')+' · try “dorne” to find drone</small></span>'+ic('chev')+'</button></div><p class="hint">All examples use local scripted or deterministic sample data; no microphone or AI service is accessed.</p>','v3search')}
function v3VoiceSearch(){searchRecording=false;showModal(modalHeading('Voice search')+'<div class="voice-preview"><div class="voice-wave">'+[9,18,30,12,26,20,11].map(h=>'<i style="height:'+h+'px"></i>').join('')+'</div><b>Say what you remember</b><span>Sample transcript: “drone photography”</span><button class="primary" data-v3="voiceSearchCommit">'+ic('voice')+' Use sample voice query</button></div><p class="hint">No microphone is activated. Actual on-device voice recognition will be a separate feasibility proof.</p>','v3voicesearch')}
function exampleSearch(){const images=data.filter(x=>visibleItem(x)&&x.visualTags).slice(0,6);showModal(modalHeading('Search by example')+'<p class="hint">Choose a sample image to find similar visual cues in your own library. Actual embedding/image comparison is not part of this prototype.</p><div class="example-grid">'+images.map(x=>'<button data-v3="examplePick" data-id="'+x.id+'">'+thumb(x)+'<b>'+esc(x.title)+'</b><small>'+esc(x.visualTags.join(' · '))+'</small></button>').join('')+'</div>','v3example')}
function quickAccess(){let labels={Mac:['Menu bar','Global shortcut','Finder / Share menu'],Windows:['System tray','Global shortcut','Explorer context menu'],Android:['Quick Settings tile','Home widget','Share sheet'],Web:['Browser extension','Selected text','Keyboard shortcut'],iPhone:['Home Screen','Shortcuts / share sheet','Action Button (when available)']};showModal(modalHeading('Always one step away')+'<div class="quick-shell"><div class="quick-top"><span>'+ic(deviceIcon[platform])+' '+esc(deviceNames[platform])+'</span><span class="pill">Concept</span></div><div class="brand">'+logo+'</div><div class="quick-actions"><button data-v3="quickVoice">'+ic('voice')+' Speak</button><button data-v3="quickPhoto">'+ic('photo')+' Save image</button><button data-v3="quickThought">'+ic('note')+' Write</button><button data-v3="quickLink">'+ic('link')+' Save link</button></div><button class="quick-find" data-v3="quickFind">'+ic('search')+' Find a memory…</button></div><div class="mini-section"><h3>Access from</h3><div class="meta">'+labels[platform].map(x=>'<span class="pill">'+esc(x)+'</span>').join('')+'</div></div><p class="hint">Native placement is visual only. No global monitoring or additional OS permissions are enabled.</p>','v3quick')}
function quickFind(){view='search';query='';fuzzy=false;visualExample=null;guide='find';closeModal();render();document.getElementById('searchInput')?.focus()}
function memoryHeader(x,ys){return '<div class="memory-header"><div><div class="eyebrow">DAY / '+dateText(x.day)+'</div><h3>'+esc(x.memoryTitle||x.title)+'</h3><p>'+ys.length+' '+(ys.length===1?'capture':'captures')+' · '+[...new Set(ys.map(z=>z.device))].join(' · ')+'</p></div><span class="pill">'+ic('link')+' Memory</span></div>'}
function memoryCaptureList(ys,x){return '<div class="capture-chain" aria-label="Chronological captures">'+ys.map(y=>'<button class="chain-row '+(y.id===x.id?'active':'')+'" data-item="'+y.id+'"><span class="chain-time">'+esc(y.time)+'</span>'+thumb(y)+'<span class="chain-copy"><b>'+esc(y.title)+'</b><small>'+esc(v64ShortDevice(y.device))+' · '+esc(titleMap[y.type])+(y.pending?' · Pending sync':'')+'</small></span>'+ic('chev')+'</button>').join('')+'</div>'}
const baseDetail=detail;
detail=function(id){
 let x=data.find(z=>z.id===id&&visibleItem(z));if(!x)return;detailId=id;let ys=groupItems(x.gid);let first=ys[0],isArchived=!!x.archived,r=reminders.find(r=>r.item===id&&!r.done),isTemp=temporary[x.gid];
 let meta='<div class="details"><div><span>Captured</span><b>'+dateText(x.day)+' · '+esc(x.time)+'</b></div><div><span>Device</span><b>'+esc(deviceNames[x.device]||x.device)+'</b></div><div><span>Source</span><b>'+esc(x.source||'Not supplied')+'</b></div><div><span>Original date/time</span><b>'+esc(x.originalAt||'Not supplied')+'</b></div><div><span>Location</span><b>'+esc(x.location||'Not supplied')+'</b></div><div><span>Availability</span><b>'+(x.pending?'Saved locally · waiting to sync':isArchived?'Sample archived copy':'Sample library')+'</b></div></div>';
 let related=data.filter(y=>visibleItem(y)&&y.gid!==x.gid&&(x.topics||[]).some(t=>(y.topics||[]).includes(t))).filter((y,i,arr)=>arr.findIndex(z=>z.gid===y.gid)===i).slice(0,3);
 let source=x.url?'<div class="mini-section"><h3>Original reference</h3><span class="source-link">'+esc(x.url)+(x.timestamp?' · '+esc(x.timestamp):'')+'</span><p>'+ (x.archived?'Sample archived copy available offline.':'Reference only; original content is not downloaded.')+'</p></div>':'';
 let read=['link','file','video'].includes(x.type)?'<div class="reading-mini"><span><b>Reading progress</b> · '+(x.progress||0)+'%'+(x.readPlace?' · '+esc(x.readPlace):'')+'</span><progress max="100" value="'+(x.progress||0)+'"></progress><button class="text-button" data-v3="reading">Update</button></div>':'';
 showModal(modalHeading('Memory')+memoryHeader(x,ys)+'<div class="memory-main-actions"><button class="primary" data-v3="appendDetail">'+ic('plus')+' Add capture</button><button class="secondary" data-act="reminderForm" data-id="'+x.id+'">'+ic('bell')+' Remind me</button><button class="secondary" data-v3="memoryMore">'+ic('more')+' More</button></div>'+(isTemp?'<div class="notice">Temporary memory · review '+esc(isTemp.date)+'. Nothing is silently erased.</div>':'')+(r?'<div class="notice">Reminder set · '+esc(triggerLabel(r))+'</div>':'')+'<section class="mini-section"><h3>Captures · '+ys.length+'</h3>'+memoryCaptureList(ys,x)+'</section><section class="mini-section"><div class="eyebrow">Selected capture</div><div class="detail-art">'+thumb(x)+'</div><h3 class="detail-title">'+esc(x.title)+'</h3><div class="detail-text">'+esc(x.text)+'</div>'+(x.ocr?notice('<b>'+(x.type==='voice'?'Voice transcript':'Searchable extracted text')+'</b><br>'+esc(x.ocr)):'')+(memoryNotes[x.id]?'<div class="annotation"><b>Your annotation</b><p>'+esc(memoryNotes[x.id])+'</p></div>':'')+read+source+meta+'</section>'+(related.length?'<section class="mini-section"><h3>Related memories</h3>'+related.map(y=>'<button class="related" data-item="'+y.id+'">'+thumb(y)+'<span><b>'+esc(y.memoryTitle)+'</b><small>'+dateText(y.day)+' · '+esc(y.time)+'</small></span><span class="chev">'+ic('chev')+'</span></button>').join('')+'</section>':'')+'<div class="modal-actions"><button class="secondary" data-act="close">Done</button></div>','detail',true)
};
function memoryMore(){let x=data.find(z=>z.id===detailId);if(!x)return;let ys=groupItems(x.gid);let options=[['annotation','note','Annotate capture','Keep your notes separate from the original'],['history','today','Memory chain & decisions','Trace related captures and confirmed decisions'],['continue','capture','Continue working','Reopen explicitly saved references'],['compare','list','Compare versions','Compare two captured text or document versions'],['temporary','clock','Temporary memory','Choose when to revisit or discard'],['pack','download','Keep offline','Add this memory to an offline reference pack']];if(ys.length>1)options=options.filter(z=>!['history','continue'].includes(z[0]));if(ys.filter(y=>['note','text','file'].includes(y.type)).length<2)options=options.filter(z=>z[0]!=='compare');if(x.type==='video')options.push(['timestamp','clock','Video timestamp','Open at the saved moment where supported']);if(x.type==='link')options.push(['archive','download','Archive permitted copy','Keep an authorised copy for offline use']);options.push(['copy','note','Copy capture content','Copy selected text or reference'],['remove','more','Remove this capture','Keep other captures in the memory']);
 showModal(modalHeading('Memory actions')+'<div class="settings-category-list">'+options.map(([act,i,t,d])=>'<button class="settings-category" data-v3="'+act+'"><span class="settings-category-icon">'+ic(i)+'</span><span class="settings-category-name"><b>'+esc(t)+'</b><small>'+esc(d)+'</small></span>'+ic('chev')+'</button>').join('')+'</div><div class="modal-actions"><button class="secondary" data-v3="backMemory">'+ic('left')+' Back to memory</button></div>','v3more')}
function activeCapture(){return data.find(x=>x.id===detailId)}
function appendDetail(){let x=activeCapture();if(!x||x.day!==0){toast('Append from today’s memories; create a new memory today instead.');return;}captureDraft='';targetGid=x.gid;modalType='note';voiceRecording=false;captureRender()}
function annotate(){let x=activeCapture();showModal(modalHeading('Annotate capture')+'<p class="hint">'+esc(x.title)+' · your original stays intact.</p><textarea id="v3Annotation" aria-label="Annotation" placeholder="Add your own note…">'+esc(memoryNotes[x.id]||'')+'</textarea><div class="modal-actions"><button class="secondary" data-v3="backMemory">Cancel</button><button class="primary" data-v3="saveAnnotation">Save annotation</button></div>','v3annotation')}
function history(){let x=activeCapture(),ys=groupItems(x.gid),log=decisionLog[x.gid]||[];showModal(modalHeading('Memory chain')+memoryHeader(x,ys)+'<div class="mini-section"><h3>How it developed</h3>'+memoryCaptureList(ys,x)+'</div><div class="mini-section"><h3>Decision history</h3><p>Only decisions you confirm are recorded as approved. Prior entries remain visible.</p>'+(log.length?log.map(z=>'<div class="decision-row"><span class="pill">'+esc(z.status)+'</span><b>'+esc(z.text)+'</b><small>'+esc(z.when)+' · <button class="text-button" data-item="'+z.evidence+'">Open evidence</button></small></div>').join(''):'<p>No decisions recorded for this memory.</p>')+'<button class="secondary" data-v3="decisionAdd">'+ic('plus')+' Record decision</button></div><div class="modal-actions"><button class="secondary" data-v3="backMemory">Back</button></div>','v3history',true)}
function decisionForm(){let x=activeCapture(),ys=groupItems(x.gid);showModal(modalHeading('Record a decision')+'<label class="field-label" for="decisionStatus">Status</label><select id="decisionStatus"><option>Proposed</option><option>Approved</option><option>Implemented</option><option>Verified</option><option>Superseded</option><option>Rejected</option></select><label class="field-label" for="decisionText">What was decided and why?</label><textarea id="decisionText" aria-label="Decision reasoning"></textarea><label class="field-label" for="decisionEvidence">Supporting capture</label><select id="decisionEvidence">'+ys.map(y=>'<option value="'+y.id+'">'+esc(y.title)+'</option>').join('')+'</select><p class="hint">A new entry preserves the old one. Nothing is marked approved automatically.</p><div class="modal-actions"><button class="secondary" data-v3="history">Cancel</button><button class="primary" data-v3="decisionCommit">Record decision</button></div>','v3decide')}
function continueMemory(){let x=activeCapture(),ys=groupItems(x.gid);let saved=sessionPlans[x.gid]||ys.map(y=>y.id);showModal(modalHeading('Continue where you left off')+'<p class="detail-text">'+esc(x.memoryTitle)+'</p><div class="checklist">'+ys.map(y=>'<label><input type="checkbox" name="sessionItem" value="'+y.id+'" '+(saved.includes(y.id)?'checked':'')+'><span>'+esc(y.title)+'<small>'+esc(titleMap[y.type])+' · '+esc(y.device)+'</small></span></label>').join('')+'</div><p class="hint">Save the selected references as your working context. Resume only what you approved; never execute commands or reopen unrelated apps.</p><div class="modal-actions"><button class="secondary" data-v3="sessionSave">Keep selection</button><button class="primary" data-v3="sessionResume">Resume selected (demo)</button></div>','v3continue')}
function compare(){let x=activeCapture(),ys=groupItems(x.gid).filter(y=>['note','text','file'].includes(y.type));let a=ys[0],b=ys[1];if(!a||!b){showModal(modalHeading('Compare versions')+notice('Capture a second text or document version in this memory to compare versions.')+'<div class="modal-actions"><button class="secondary" data-v3="backMemory">Back</button></div>','v3compare');return;}compareIds=[a.id,b.id];compareRender(ys)}
function compareRender(xs){let a=xs.find(x=>x.id===compareIds[0])||xs[0],b=xs.find(x=>x.id===compareIds[1])||xs[1];let al=(a.versionText||a.text||'').split('\n'),bl=(b.versionText||b.text||'').split('\n');let choices=(id)=>xs.map(y=>'<option value="'+y.id+'" '+(y.id===id?'selected':'')+'>'+esc(y.title)+'</option>').join('');showModal(modalHeading('Compare captures')+'<div class="compare-grid"><div><label class="field-label">Earlier</label><select id="compareA">'+choices(a.id)+'</select><div class="diff">'+al.map(l=>'<p class="'+(bl.includes(l)?'':'diff-remove')+'">'+esc(l)+'</p>').join('')+'</div></div><div><label class="field-label">Later</label><select id="compareB">'+choices(b.id)+'</select><div class="diff">'+bl.map(l=>'<p class="'+(al.includes(l)?'':'diff-add')+'">'+esc(l)+'</p>').join('')+'</div></div></div><p class="hint">Sample line-by-line comparison, preserving both original captures. No generative rewriting.</p><div class="modal-actions"><button class="secondary" data-v3="backMemory">Back</button></div>','v3compare',true);document.getElementById('compareA').onchange=e=>{compareIds[0]=+e.target.value;compareRender(xs)};document.getElementById('compareB').onchange=e=>{compareIds[1]=+e.target.value;compareRender(xs)}}
function reading(){let x=activeCapture();showModal(modalHeading('Reading progress')+'<b>'+esc(x.title)+'</b><div class="v3-scrub"><label for="readProgress">Progress</label><input id="readProgress" aria-label="Reading progress" type="range" min="0" max="100" step="5" value="'+(x.progress||0)+'"><output id="readPercent">'+(x.progress||0)+'%</output></div><label class="field-label" for="readPlace">Page or section (optional)</label><input type="text" id="readPlace" value="'+esc(x.readPlace||'')+'" placeholder="e.g. Page 12"><p class="hint">Recall remembers where you stopped. Original file is unchanged.</p><div class="modal-actions"><button class="primary" data-v3="readingSave">Save progress</button></div>','v3read');document.getElementById('readProgress').oninput=e=>document.getElementById('readPercent').textContent=e.target.value+'%'}
function timestampForm(){let x=activeCapture();showModal(modalHeading('Video timestamp')+'<p class="hint">Save the point you want to revisit. Video remains a reference, not downloaded.</p><label class="field-label">Time (mm:ss or hh:mm:ss)</label><input id="videoTimestamp" type="text" value="'+esc(x.timestamp||'04:32')+'"><div class="modal-actions"><button class="primary" data-v3="timeSave">Save timestamp</button></div>','v3timestamp')}
function archiveForm(){let x=activeCapture();showModal(modalHeading('Archive permitted webpage')+notice('Only save a copy of a page that you have permission to retain. This preview uses synthetic article content; it never fetches or bypasses a website.')+'<div class="share-wrap"><div class="source-content"><h3>'+esc(x.title)+'</h3><p>'+esc(x.text)+'</p><p>Sample saved article excerpt.</p></div></div><label class="checkline"><input id="archivePermit" type="checkbox"> I have permission to retain the sample copy.</label><div class="modal-actions"><button class="primary" data-v3="archiveSave">Keep sample copy</button></div>','v3archive')}
function tempForm(){let x=activeCapture();showModal(modalHeading('Temporary memory')+'<p class="detail-text">'+esc(x.memoryTitle)+'</p><label class="field-label" for="expiryDate">Review or discard after</label><input id="expiryDate" type="date" value="'+esc(temporary[x.gid]?.date||dateISO(1))+'"><p class="hint">Recall will surface a review reminder. You decide whether to keep or remove the memory. No silent deletion.</p><div class="modal-actions"><button class="secondary" data-v3="tempClear">Keep indefinitely</button><button class="primary" data-v3="tempSave">Set review date</button></div>','v3temporary')}
function packForm(){let x=activeCapture(),ys=groupItems(x.gid);showModal(modalHeading('Keep offline')+'<p class="detail-text">'+esc(x.memoryTitle)+'</p><div class="checklist">'+ys.map(y=>'<label><input type="checkbox" checked name="packItem" value="'+y.id+'"><span>'+esc(y.title)+'<small>'+esc(titleMap[y.type])+(y.type==='link'&&!y.archived?' · reference only':'')+'</small></span></label>').join('')+'</div><p class="hint">An offline pack contains available originals and explicitly archived copies. A link alone does not magically become an offline article.</p><label class="field-label">Pack name</label><input type="text" id="packName" value="'+esc(x.memoryTitle)+'"><div class="modal-actions"><button class="primary" data-v3="packSave">Keep selected offline</button></div>','v3pack')}
function packsScreen(){showModal(modalHeading('Offline reference packs')+(packs.length?packs.map(p=>'<div class="reminder-item"><span><b>'+esc(p.name)+'</b><small>'+p.items.length+' selected captures · demo offline pack</small></span><button data-v3="packOpen" data-id="'+p.id+'">Open</button></div>').join(''):'<div class="empty"><p>No offline packs yet.</p><button class="secondary" data-v3="packExample">Create from a sample memory</button></div>')+'<p class="hint">Choose content before going offline. No paid storage or real downloads are used here.</p><button class="settings-back" data-v3="privacyBack">'+ic('left')+' Data & privacy</button>','v3packs')}
function sourcesScreen(){let entries=[['folders','Selected folder','Only files in the folder you explicitly select.'],['bookmarks','Selected bookmarks','Only chosen bookmarks.'],['calendar','Calendar event context','Only deliberately selected event context for a reminder.'],['photos','Selected photos','Only images you intentionally provide.']];showModal(modalHeading('Authorised sources')+notice('All sources are off initially. Turning on a demo switch grants no actual OS permission or account access.')+entries.map(([k,t,sub])=>'<div class="settingsline"><div><label>'+esc(t)+'</label><p>'+esc(sub)+'</p></div><button data-v3="sourceToggle" data-key="'+k+'">'+(sourcePrefs[k]?'On · demo':'Off')+'</button></div>').join('')+'<p class="hint">No passive screen, microphone, clipboard, keyboard or background surveillance. No external AI-agent access.</p><button class="settings-back" data-v3="privacyBack">'+ic('left')+' Data & privacy</button>','v3sources')}
function dictionaryScreen(){showModal(modalHeading('Personal dictionary')+'<p class="hint">Local aliases help find material using your own abbreviations. Entries stay in this demo library.</p>'+Object.entries(dictionary).map(([a,b])=>'<div class="settingsline"><div><label>'+esc(a)+'</label><p>'+esc(b)+'</p></div><button data-v3="dictRemove" data-key="'+esc(a)+'">Remove</button></div>').join('')+'<div class="form-grid"><label class="field-label">Your shorthand<input type="text" id="dictAlias" placeholder="e.g. ui"></label><label class="field-label">Means<input type="text" id="dictMeaning" placeholder="e.g. design"></label></div><div class="modal-actions"><button class="secondary" data-v3="privacyBack">Back</button><button class="primary" data-v3="dictSave">Add alias</button></div>','v3dict')}
function triggerLabel(r){return r.trigger==='time'||!r.trigger?dateText(r.day)+' · '+r.time:r.trigger[0].toUpperCase()+r.trigger.slice(1)+' · '+r.context}
reminderForm=function(id){v3ReminderItem=id;rememberId=id;let x=data.find(z=>z.id===id);if(!x)return;let r=reminders.find(z=>z.item===id&&!z.done);reminderRender(r?.trigger||'time',r)};
function reminderRender(trigger,r){let x=data.find(z=>z.id===v3ReminderItem),opts=[['time','Date and time'],['location','When I reach a place'],['device','When I open a device'],['event','Before a chosen event'],['activity','When I resume a chosen activity'],['person','Before a chosen meeting/person']],label={location:'Place you choose',device:'Device',event:'Event name',activity:'Activity or memory context',person:'Person or meeting'};
 let field=trigger==='time'?'<div class="reminder-fields"><div><label for="remDate">Date</label><input id="remDate" type="date" value="'+dateISO(r?.day??1)+'"></div><div><label for="remTime">Time</label><input id="remTime" type="time" value="'+esc(r?.time||'09:00')+'"></div></div>':trigger==='device'?'<label class="field-label" for="remContext">Device</label><select id="remContext">'+platforms.map(p=>'<option '+(r?.context===p[0]?'selected':'')+'>'+esc(p[0])+'</option>').join('')+'</select>':'<label class="field-label" for="remContext">'+label[trigger]+'</label><input id="remContext" type="text" value="'+esc(r?.context||'')+'" placeholder="'+({location:'e.g. Lakeside Park',event:'e.g. Saturday museum visit',activity:'e.g. Continue the design reference',person:'e.g. Planning meeting'}[trigger]||'Specify context')+'">';
 showModal(modalHeading('Remind me')+'<p class="detail-text">'+esc(x.memoryTitle)+'</p><label class="field-label" for="triggerKind">When should this memory return?</label><select id="triggerKind">'+opts.map(([v,l])=>'<option value="'+v+'" '+(v===trigger?'selected':'')+'>'+l+'</option>').join('')+'</select><div class="trigger-fields">'+field+'</div>'+(trigger!=='time'?'<label class="checkline"><input id="triggerConsent" type="checkbox"> I choose this trigger. No blanket permissions.</label>':'')+'<p class="hint">'+(trigger==='location'?'A real location trigger should be explicit and device-local when feasible; this preview never accesses location.':trigger==='person'?'Use a label or a deliberately chosen event. No contact monitoring.':trigger==='activity'?'Explicit activity context only, no screen or application monitoring.':trigger==='event'?'Use a chosen event only; no calendar scan in this demo.':'This is a local prototype reminder, not a real notification.')+'</p><div class="modal-actions"><button class="secondary" data-act="close">Cancel</button><button class="primary" data-v3="reminderSave">Set reminder</button></div>','v3reminder');document.getElementById('triggerKind').onchange=e=>reminderRender(e.target.value,null)}
function saveV3Reminder(){let trigger=document.getElementById('triggerKind').value,record={item:v3ReminderItem,trigger,done:false};if(trigger==='time'){let d=document.getElementById('remDate').value;let t=document.getElementById('remTime').value;if(!d||!t){toast('Choose a date and time');return;}let v=d.split('-').map(Number);record.day=dayOffset(new Date(v[0],v[1]-1,v[2]));record.time=t;}else{let c=document.getElementById('remContext').value.trim();if(!c||!document.getElementById('triggerConsent').checked){toast('Choose the trigger and opt in first');return;}record.context=c;record.day=999;record.time='';}let i=reminders.findIndex(r=>r.item===v3ReminderItem&&!r.done);if(i>=0)reminders[i]=record;else reminders.push(record);closeModal();render();toast('Demo reminder set')}
reminderList=function(){guide='remind';platformRender();let rows=reminders.filter(r=>!r.done);showModal(modalHeading('Reminders')+(rows.length?rows.map(r=>'<div class="reminder-item"><span><b>'+esc(data.find(x=>x.id===r.item)?.memoryTitle||'Memory')+'</b><small>'+esc(triggerLabel(r))+'</small></span><div><button data-v3="simulateTrigger" data-id="'+r.item+'">Preview</button> <button data-reminddone="'+r.item+'" aria-label="Mark complete">'+ic('check')+'</button></div></div>').join(''):'<div class="empty"><p>No reminders yet.</p><button class="secondary" data-act="suggestReminder">Try a reminder</button></div>')+(Object.entries(temporary).length?'<div class="mini-section"><h3>Temporary memories to review</h3>'+Object.entries(temporary).map(([gid,t])=>{let x=groupItems(+gid)[0];return x?'<div class="reminder-item"><span><b>'+esc(x.memoryTitle)+'</b><small>Review '+esc(t.date)+'</small></span><button data-item="'+x.id+'">Open</button></div>':''}).join('')+'</div>':'')+'<p class="hint">No real location, calendar, people, microphone or OS notification access. The Preview button demonstrates what happens when a chosen trigger fires.</p>','reminders')};
function simulateTrigger(id){let r=reminders.find(t=>t.item===id&&!t.done),x=data.find(z=>z.id===id);if(!r||!x)return;showModal(modalHeading('A memory for now')+notice('Preview trigger: '+esc(triggerLabel(r)))+memoryHeader(x,groupItems(x.gid))+'<button class="related" data-item="'+id+'">'+thumb(x)+'<span><b>'+esc(x.title)+'</b><small>Open the original captured memory</small></span>'+ic('chev')+'</button><div class="modal-actions"><button class="secondary" data-act="close">Later</button><button class="primary" data-reminddone="'+id+'">Done</button></div>','v3trigger')}
function switchAccount(which){if(which===activeAccount){closeModal();signin=false;render();return}accountStores[activeAccount]=deepCopy({data,reminders,deleted,packs,memoryNotes,decisionLog,temporary,sessionPlans,dictionary,sourcePrefs,offline:[...offlineDevices],unlinked:[...unlinked]});let next=accountStores[which]||{data:which==='personal'?deepCopy(seed):deepCopy(secondSeed),reminders:[],deleted:[],packs:[],memoryNotes:{},decisionLog:which==='personal'?decisionLog:{},temporary:{},sessionPlans:{},dictionary:which==='personal'?{'ux':'design'}:{},sourcePrefs:{},offline:[],unlinked:[]};data.length=0;data.push(...deepCopy(next.data));reminders=deepCopy(next.reminders);deleted=deepCopy(next.deleted);packs=deepCopy(next.packs);memoryNotes=deepCopy(next.memoryNotes);decisionLog=deepCopy(next.decisionLog);temporary=deepCopy(next.temporary);sessionPlans=deepCopy(next.sessionPlans);dictionary=deepCopy(next.dictionary);sourcePrefs=deepCopy(next.sourcePrefs);offlineDevices=new Set(next.offline);unlinked=new Set(next.unlinked);activeAccount=which;syncLog=[];captureDraft='';targetGid=0;query='';visualExample=null;fuzzy=false;device='All';view='today';layout='glance';day=0;signin=false;closeModal();render();toast('Opened '+(which==='personal'?'personal':'second')+' demo library')}
function accountSwitch(){showModal(modalHeading('Switch account')+'<div class="settings-category-list">'+[['personal','Personal demo','Your sample memories'],['second','Second demo','A completely separate sample library']].map(([k,t,d])=>'<button class="settings-category" data-v3="accountSwitch" data-key="'+k+'"><span class="settings-category-icon">'+ic('user')+'</span><span class="settings-category-name"><b>'+t+(k===activeAccount?' · current':'')+'</b><small>'+d+'</small></span>'+ic('chev')+'</button>').join('')+'</div><p class="hint">Simulated account isolation. No credentials, backend or real account data.</p>','v3account')}
const v3BaseSettings=settingsRender;
settingsRender=function(){v3BaseSettings();if(settingsTab==='account'){let accountLabel=modal.querySelector('.device-info b');if(accountLabel)accountLabel.textContent=activeAccount==='personal'?'Personal demo':'Second demo';modal.querySelector('[data-act="accountInfo"]')?.setAttribute('data-v3','switchAccount');let btn=modal.querySelector('[data-v3="switchAccount"]');if(btn){btn.removeAttribute('data-act');btn.textContent='Switch demo account'}}if(settingsTab==='overview'){let b=modal.querySelector('.settings-profile b');if(b)b.textContent=activeAccount==='personal'?'Personal demo':'Second demo'}if(settingsTab==='privacy'){let line=[...modal.querySelectorAll('.settingsline')].find(l=>l.textContent.includes('Export your memories'));line?.insertAdjacentHTML('afterend','<div class="settingsline"><div><label>Restore last demo backup</label><p>Recover the entire exported sample library for this account.</p></div><button data-v3="restoreCopy">Restore</button></div>')}if(settingsTab==='sync'){const s=modal.querySelector('.sync-items')||modal.querySelector('.mini-section');if(s&&syncLog.length)s.insertAdjacentHTML('beforeend','<p class="hint">'+esc(syncLog[0].text)+' · '+esc(syncLog[0].device)+'</p>')}}
const v3BaseRender=render;
render=function(){v3BaseRender();let accountCaption=document.querySelector('.side-bottom .caption');if(accountCaption)accountCaption.innerHTML=(activeAccount==='personal'?'Personal demo':'Second demo')+'<br>Private library';if(signin&&['Web','iPhone'].includes(platform)){let c=document.querySelector('.signin-card');if(c){let buttons=c.querySelectorAll('button');buttons[0].setAttribute('data-v3','accountSwitch');buttons[0].setAttribute('data-key','personal');buttons[0].removeAttribute('data-act');buttons[0].textContent='Continue as personal demo';buttons[1].setAttribute('data-v3','accountSwitch');buttons[1].setAttribute('data-key','second');buttons[1].removeAttribute('data-act');buttons[1].textContent='Continue as second demo';}}}
let recoveryCopy=null;
exportData=function(){let copy={preview:true,account:activeAccount,memories:deepCopy(data.filter(x=>!x.deleted)),reminders:deepCopy(reminders),annotations:deepCopy(memoryNotes),decisions:deepCopy(decisionLog),packs:deepCopy(packs),temporary:deepCopy(temporary),sessions:deepCopy(sessionPlans),dictionary:deepCopy(dictionary)};recoveryCopy=copy;let blob=new Blob([JSON.stringify(copy,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='recall-demo-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);toast('Sample backup exported · not encrypted')};
function restoreCopy(){if(!recoveryCopy||recoveryCopy.account!==activeAccount){toast('Export a demo backup for this account first');return;}showModal(modalHeading('Restore demo backup')+notice('This will restore the sample captures, memory groups, annotations and reminders from the last exported copy for this demo account. Real files are unaffected. The sample JSON is not encrypted.')+'<div class="modal-actions"><button class="secondary" data-v3="privacyBack">Cancel</button><button class="primary" data-v3="restoreCopyConfirm">Restore sample backup</button></div>','v3restore')}
function restoreCopyCommit(){if(!recoveryCopy||recoveryCopy.account!==activeAccount)return;data.length=0;data.push(...deepCopy(recoveryCopy.memories));reminders=deepCopy(recoveryCopy.reminders);memoryNotes=deepCopy(recoveryCopy.annotations);decisionLog=deepCopy(recoveryCopy.decisions);packs=deepCopy(recoveryCopy.packs);temporary=deepCopy(recoveryCopy.temporary);sessionPlans=deepCopy(recoveryCopy.sessions);dictionary=deepCopy(recoveryCopy.dictionary);deleted=[];view='today';device='All';query='';layout='glance';day=0;closeModal();render();toast('Sample backup restored')}
function v3Click(b){let a=b.dataset.v3;if(!a)return false;let id=+b.dataset.id,k=b.dataset.key,x=activeCapture();switch(a){
case'destNew':targetGid=0;captureRender();break;case'destExisting':chooseExisting();break;case'shareAppend':chooseExisting('share');break;case'shareAppendCommit':saveNew(demoCapture(shareKind));break;case'voiceStart':voiceRecording=true;captureRender();break;case'voiceStop':saveNew(demoCapture('voice'));break;
case'quickVoice':captureDraft='';targetGid=0;modalType='voice';voiceRecording=false;captureRender();break;case'quickPhoto':captureDraft='';targetGid=0;modalType='image';captureRender();break;case'quickThought':captureDraft='';targetGid=0;modalType='note';captureRender();break;case'quickLink':captureDraft='';targetGid=0;modalType='link';captureRender();break;case'quickFind':quickFind();break;
case'voiceSearch':v3VoiceSearch();break;case'voiceSearchCommit':visualExample=null;query='drone photography';view='search';closeModal();render();toast('Sample voice query searched');break;case'exampleSearch':exampleSearch();break;case'examplePick':{let v=data.find(z=>z.id===id);visualExample={name:v.title,tags:v.visualTags};query='';view='search';closeModal();render();break}case'clearVisual':visualExample=null;renderResults();break;case'fuzzyToggle':fuzzy=!fuzzy;visualExample=null;query=fuzzy?'dorne':query;view='search';typeFilter='all';device='All';closeModal();render();break;case'fuzzyOff':fuzzy=false;renderResults();break;
case'appendDetail':appendDetail();break;case'memoryMore':memoryMore();break;case'backMemory':detail(detailId);break;case'annotation':annotate();break;case'saveAnnotation':memoryNotes[detailId]=document.getElementById('v3Annotation').value.trim();detail(detailId);toast('Annotation retained separately');break;case'history':history();break;case'decisionAdd':decisionForm();break;case'decisionCommit':{let t=document.getElementById('decisionText').value.trim();if(!t){toast('Enter the decision and reasoning');break}let log=decisionLog[x.gid]||(decisionLog[x.gid]=[]);log.push({status:document.getElementById('decisionStatus').value,text:t,evidence:+document.getElementById('decisionEvidence').value,when:'Today · demo'});history();toast('Decision history updated');break}case'continue':continueMemory();break;case'sessionSave':case'sessionResume':sessionPlans[x.gid]=[...document.querySelectorAll('[name=sessionItem]:checked')].map(z=>+z.value);if(!sessionPlans[x.gid].length){toast('Choose at least one reference');break}if(a==='sessionResume'){showModal(modalHeading('Resume selected context')+notice('Preview only: these '+sessionPlans[x.gid].length+' approved captures would reopen. No actual apps, commands or websites are launched.')+sessionPlans[x.gid].map(j=>'<button class="related" data-item="'+j+'">'+thumb(data.find(z=>z.id===j))+'<span><b>'+esc(data.find(z=>z.id===j).title)+'</b></span></button>').join(''),'v3resume')}else{detail(detailId);toast('Working context saved')}break;
case'compare':compare();break;case'reading':reading();break;case'readingSave':x.progress=+document.getElementById('readProgress').value;x.readPlace=document.getElementById('readPlace').value.trim();detail(detailId);toast('Reading position retained');break;case'timestamp':timestampForm();break;case'timeSave':{let t=document.getElementById('videoTimestamp').value.trim();if(!/^(\d{1,2}:)?\d{1,2}:\d{2}$/.test(t)){toast('Use mm:ss or hh:mm:ss');break}x.timestamp=t;detail(detailId);toast('Timestamp saved');break}case'archive':archiveForm();break;case'archiveSave':if(!document.getElementById('archivePermit').checked){toast('Confirm permission before archiving');break}x.archived=true;detail(detailId);toast('Sample copy archived');break;case'temporary':tempForm();break;case'tempSave':{let v=document.getElementById('expiryDate').value;if(!v){toast('Choose a review date');break}temporary[x.gid]={date:v};detail(detailId);toast('Review date saved');break}case'tempClear':delete temporary[x.gid];detail(detailId);toast('Kept indefinitely');break;
case'pack':packForm();break;case'packSave':{let sel=[...document.querySelectorAll('[name=packItem]:checked')].map(z=>+z.value),name=document.getElementById('packName').value.trim();if(!sel.length||!name){toast('Name the pack and select captures');break}packs.push({id:uid++,name,items:sel});detail(detailId);toast('Offline pack saved in demo');break}case'v3Packs':packsScreen();break;case'packExample':{let p=data.find(z=>visibleItem(z));if(p){detailId=p.id;packForm()}break}case'packOpen':{let p=packs.find(z=>z.id===id);showModal(modalHeading(p.name)+p.items.map(j=>{let y=data.find(z=>z.id===j);return y?'<button class="related" data-item="'+j+'">'+thumb(y)+'<span><b>'+esc(y.title)+'</b><small>'+esc(titleMap[y.type])+'</small></span></button>':''}).join('')+notice('Sample pack only. Actual pinned originals and offline availability require implementation.'),'v3packopen');break}
case'restoreCopy':restoreCopy();break;case'restoreCopyConfirm':restoreCopyCommit();break;case'v3Sources':sourcesScreen();break;case'sourceToggle':sourcePrefs[k]=!sourcePrefs[k];sourcesScreen();break;case'privacyBack':settings('privacy');break;case'v3Dictionary':dictionaryScreen();break;case'dictSave':{let a=document.getElementById('dictAlias').value.trim().toLowerCase(),m=document.getElementById('dictMeaning').value.trim();if(!a||!m){toast('Enter both alias and meaning');break}dictionary[a]=m;dictionaryScreen();toast('Local alias added');break}case'dictRemove':delete dictionary[k];dictionaryScreen();break;
case'reminderSave':saveV3Reminder();break;case'simulateTrigger':simulateTrigger(id);break;case'switchAccount':accountSwitch();break;case'accountSwitch':switchAccount(k);break;case'copy':modal.querySelector('[data-act=copyMemory]')?.click();if(!modal.querySelector('[data-act=copyMemory]')){navigator.clipboard?.writeText(x.url||x.text).then(()=>toast('Copied content')).catch(()=>toast('Clipboard unavailable'));}break;case'remove':showModal(modalHeading('Remove this capture?')+'<p class="hint">Other captures in this memory will remain. Restore this capture from Recently removed.</p>'+footerButtons('deleteConfirm','Remove capture'),'delete');break;
default:return false}return true}

/* v4: one calm product surface; secondary actions disclosed only in context. */
const overlayPanel=document.getElementById('modal');
let inlinePage=null,inlineTrail=[],inlineKind='',sheetOverPage=null;
const sheetKinds=new Set(['capture','share','v3quick','v3voicesearch','delete','restore','v3restore','device']);
function clearInline(){
 const host=document.getElementById('main');if(host)host.classList.remove('has-inline');
 inlinePage?.remove();inlinePage=null;inlineTrail=[];inlineKind='';
}
const v4BaseShow=showModal;
const v4BaseClose=closeModal;
function inlineRecord(){return {node:inlinePage,kind:inlineKind,detail:detailId,tab:settingsTab}}
function polishInline(node,kind){
 const top=node.querySelector('.modal-top'),x=top?.querySelector('.close');
 if(top){top.classList.add('inflow-header');if(x){x.remove();const back=document.createElement('button');back.className='inline-back';back.dataset.v4='back';back.setAttribute('aria-label','Back');back.innerHTML=ic('left')+'<span>'+(kind==='detail'?(view==='search'?'Search':'Today'):'Back')+'</span>';top.prepend(back);}if(kind==='detail'){top.classList.add('memory-page-header');top.querySelector('h2')?.remove()}}
 if(kind==='settings'){node.querySelector('.settings-back')?.remove();if(settingsTab==='overview')node.querySelector('.inline-back')?.remove();}else node.querySelectorAll('.settings-back').forEach(x=>x.remove());
 for(const foot of [...node.querySelectorAll('.modal-actions')]){
   for(const b of [...foot.querySelectorAll('button')]){
     if((b.dataset.act==='close'&&(/done|cancel/i.test(b.textContent)))||['backMemory','privacyBack'].includes(b.dataset.v3)||b.dataset.act==='backDevices')b.remove()
   }
   if(!foot.querySelector('button'))foot.remove();
 }
 if(kind==='detail'){
   let header=node.querySelector('.memory-header'),actions=node.querySelector('.memory-main-actions'),selected=[...node.querySelectorAll('.mini-section')].find(e=>e.querySelector('.detail-art'));
   // The memory is the main screen. Capture detail and metadata are secondary.
   if(header){header.querySelector('.eyebrow')?.remove();header.querySelector('.pill')?.remove();header.querySelector('p')?.insertAdjacentHTML('beforeend',' · '+dateText(activeCapture()?.day??day))}
   if(actions){
    let add=actions.querySelector('[data-v3=appendDetail]');if(add){add.textContent='';add.innerHTML=ic('plus')+' Add';add.classList.add('memory-add');header?.append(add)}
    actions.className='memory-secondary-actions';if(selected)selected.after(actions);
    let remind=actions.querySelector('[data-act=reminderForm]');if(remind)remind.classList.add('text-button');
    let more=actions.querySelector('[data-v3=memoryMore]');if(more)more.classList.add('text-button');
   }
   if(selected){
    selected.querySelector('.eyebrow')?.remove();let details=selected.querySelector('.details');if(details){let disclosure=document.createElement('details');disclosure.className='quiet-details';disclosure.innerHTML='<summary>Source & details <span>'+ic('chev')+'</span></summary>';details.before(disclosure);disclosure.append(details)}
    // Original reference and annotations remain readable; extracted text is a disclosure.
    const extracted=selected.querySelector('.notice');if(extracted&&extracted.textContent.toLowerCase().includes('searchable')){let dl=document.createElement('details');dl.className='quiet-details';dl.innerHTML='<summary>Extracted text <span>'+ic('chev')+'</span></summary>';extracted.before(dl);dl.append(extracted)}
   }
   let ys=groupItems(activeCapture()?.gid),related=[...node.querySelectorAll('.mini-section')].find(e=>e.querySelector('h3')?.textContent==='Related memories');
   if(ys.length>1){let chain=node.querySelector('.capture-chain');chain?.insertAdjacentHTML('afterend','<div class="memory-context"><button class="text-button" data-v3="history">'+ic('today')+' History</button><button class="text-button" data-v3="continue">'+ic('capture')+' Continue working</button></div>');}
   if(selected){let title=selected.querySelector('.detail-title'),desc=selected.querySelector('.detail-text');if(title?.textContent===desc?.textContent)desc.remove();}
   if(related){if(!related.querySelector('[data-item]'))related.remove();else related.classList.add('related-context')}
 }
}
showModal=function(html,kind='',wide=false){
  if(sheetKinds.has(kind)){
   if(overlay.hidden)sheetOverPage=inlinePage;modal=overlayPanel;v4BaseShow(html,kind,wide);document.getElementById('shell').inert=true;overlay.dataset.kind=kind;return;
  }
  // Content navigation is part of the app, not a succession of blocking dialogs.
  if(!overlay.hidden){overlay.hidden=true;document.getElementById('shell').inert=false;sheetOverPage=null;}
  const host=document.getElementById('main');if(!host)return;
  if(inlinePage&&!inlinePage.isConnected){inlinePage=null;inlineTrail=[];inlineKind=''}
  if(inlinePage){
   if(inlineKind!==kind){
     const older=inlineTrail.map(t=>t.kind).lastIndexOf(kind);
     if(older>=0)inlineTrail=inlineTrail.slice(0,older);
     else inlineTrail.push(inlineRecord());
   }
   inlinePage.remove();
  }
  const page=document.createElement('section');page.className='v4-inflow';page.dataset.kind=kind;page.innerHTML=html;
  inlinePage=page;inlineKind=kind;modal=page;activeModal=kind;host.classList.add('has-inline');host.append(page);polishInline(page,kind);if(['settings','v3sources','v3packs','v3packopen','v3dict','v3account','v3restore','device','info','trash'].includes(kind)){document.querySelectorAll('.nav button.active,.bottomnav button.active').forEach(b=>b.classList.remove('active'));document.querySelectorAll('#sidebar [data-act=settings],#bottomnav [data-act=settings]').forEach(b=>b.classList.add('active'));}
  page.scrollIntoView({block:'nearest',behavior:'instant'});page.querySelector('.inline-back')?.focus({preventScroll:true});
};
closeModal=function(){
 if(!overlay.hidden){overlay.hidden=true;document.getElementById('shell').inert=false;overlay.dataset.kind='';if(sheetOverPage?.isConnected){inlinePage=sheetOverPage;modal=inlinePage;activeModal=inlineKind;sheetOverPage=null}else{modal=overlayPanel;activeModal='';sheetOverPage=null}previousFocus?.focus();return}
 clearInline();modal=overlayPanel;activeModal='';navRender();previousFocus?.focus();
};
function v4Back(){
 if(inlineKind==='settings'&&settingsTab!=='overview'){settings('overview');return}
 if(inlineTrail.length){let prior=inlineTrail.pop();inlinePage?.remove();inlinePage=prior.node;inlineKind=prior.kind;detailId=prior.detail;settingsTab=prior.tab;modal=inlinePage;activeModal=inlineKind;document.getElementById('main').append(inlinePage);inlinePage.querySelector('.inline-back')?.focus();return}
 closeModal();
}
const v4BaseRender=render;
render=function(){clearInline();if(overlay.hidden){modal=overlayPanel;activeModal=''}v4BaseRender();};
const v4BasePlatform=platformRender;
platformRender=function(){
 v4BasePlatform();
 let p=document.getElementById('picker'),g=document.getElementById('guided');
 p.innerHTML='<label class="screen-reader" for="previewPlatform">Preview device</label><select id="previewPlatform" aria-label="Preview device">'+platforms.map(([v,i,l])=>'<option value="'+v+'" '+(v===platform?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select>';
 p.querySelector('select').onchange=e=>{platform=e.target.value;device='All';signin=false;v3PullOnOpen();closeModal();render()};
 const opts=[['quick','Quick access'],['share','Share from another app'],['day','Explore your day'],['find','Find something'],['offline','Offline & sync'],['remind','Reminders'],['login','Web sign-in']];
 g.innerHTML='<label class="screen-reader" for="previewFlow">Preview flow</label><select id="previewFlow" aria-label="Preview flow"><option value="">Try a flow</option>'+opts.map(([v,l])=>'<option value="'+v+'">'+esc(l)+'</option>').join('')+'</select>';
 g.querySelector('select').onchange=e=>{const v=e.target.value;if(!v)return;closeModal();if(v==='quick'){quickAccess();return}visualExample=null;fuzzy=false;openGuide(v)}
};
function countLabel(type,n){let labels={image:['screenshot','screenshots'],photo:['photo','photos'],voice:['voice note','voice notes'],note:['thought','thoughts'],text:['text','texts'],link:['link','links'],video:['video link','video links'],file:['document','documents']};return n+' '+(labels[type]||[type,type])[n===1?0:1]}
memoryPicker=function(){
 let list=memChoices();return '<div class="quiet-save-destination"><label for="memoryTarget">Save to</label><select id="memoryTarget" aria-label="Save to memory"><option value="0" '+(!targetGid?'selected':'')+'>New memory</option><optgroup label="Today’s memories">'+list.map(x=>'<option value="'+x.gid+'" '+(x.gid===targetGid?'selected':'')+'>'+esc(x.memoryTitle)+'</option>').join('')+'</optgroup></select></div>'
};
bindMemoryPicker=function(){let sel=document.getElementById('memoryTarget');if(sel)sel.onchange=e=>{targetGid=+e.target.value;if(activeModal==='capture')captureRender()}};
daySummary=function(items){
 if(!items.length)return '';
 return '<section class="quiet-summary" aria-label="Day summary">'+groups.map(g=>{let ys=items.filter(y=>y.group===g).sort((a,b)=>a.time.localeCompare(b.time));if(!ys.length)return '';let c={};ys.forEach(y=>c[y.type]=(c[y.type]||0)+1);return '<button type="button" class="summary-row" data-hour="'+Number(ys[0].time.slice(0,2))+'" aria-label="Jump to '+esc(g)+' captures"><span class="summary-time">'+ys[0].time+(ys.length>1?'–'+ys.at(-1).time:'')+'</span><span class="summary-formats">'+Object.entries(c).map(([k,n])=>countLabel(k,n)).join(' · ')+'</span></button>'}).join('')+'</section>'
};
chips=function(){return '<label class="quiet-device"><span class="screen-reader">Filter by device</span><select id="v4Device" aria-label="Filter by device"><option value="All" '+(device==='All'?'selected':'')+'>All devices</option><option value="'+platform+'" '+(device===platform?'selected':'')+'>This device</option>'+platforms.filter(p=>p[0]!==platform).map(p=>'<option value="'+p[0]+'" '+(device===p[0]?'selected':'')+'>'+esc(p[2])+'</option>').join('')+'</select></label>'};
rail=function(items){
 if(layout!=='timeline')return '';
 let counts=Array.from({length:24},(_,i)=>items.some(x=>+x.time.slice(0,2)===i));
 return '<aside class="rail v4-rail" aria-label="Timeline scrubber"><div class="rail-display" id="scrubTime">'+String(activeRail).padStart(2,'0')+':00</div><div class="rail-controls"><input class="rail-range" type="range" id="timeScrub" aria-label="Scrub through hours of day" min="0" max="23" step="1" value="'+activeRail+'"><div class="rail-ticks">'+[0,6,12,18,23].map(h=>'<button data-hour="'+h+'" aria-label="Jump to '+String(h).padStart(2,'0')+':00">'+String(h).padStart(2,'0')+':00</button>').join('')+'</div></div></aside>'
};
const v4BaseJump=jumpHour;
jumpHour=function(h){v4BaseJump(h);let r=document.getElementById('timeScrub'),o=document.getElementById('scrubTime');if(r)r.value=h;if(o)o.textContent=String(h).padStart(2,'0')+':00'};
const v4BaseResults=renderResults;
renderResults=function(){
 v4BaseResults();const el=document.getElementById('resultArea');if(!el)return;
 let dev=el.querySelector('#v4Device');if(dev)dev.onchange=e=>{device=e.target.value;activeRail=8;renderResults()};
 if(view==='today'){
   let dayTitle=el.querySelector('.day-title'),modes=el.querySelector('.mode-row'),summary=el.querySelector('.quiet-summary'),deviceControl=el.querySelector('.quiet-device');
   if(!summary&&resultItems().length){dayTitle?.insertAdjacentHTML('afterend',daySummary(resultItems()));summary=el.querySelector('.quiet-summary')}
   else if(summary){dayTitle?.after(summary)}
   if(deviceControl&&modes){modes.prepend(deviceControl);const oldRem=modes.querySelector('[data-act=reminders]');if(oldRem)oldRem.remove();}
   let content=el.querySelector('.content');if(content&&layout==='glance'){
 content.classList.add('glance-only');const st=content.querySelector('#stream.glance');
 if(st){let map=new Map();resultItems().sort((a,b)=>a.time.localeCompare(b.time)).forEach(y=>{if(!map.has(y.gid))map.set(y.gid,[]);map.get(y.gid).push(y)});
 if(map.size)st.innerHTML=[...map.values()].map(ys=>{
 let first=ys[0],last=ys.at(-1),visuals=ys.filter(y=>y.art),cover=visuals[0]||first;let counts={};ys.forEach(y=>counts[y.type]=(counts[y.type]||0)+1);
 let media=visuals.length?'<div class="glance-contact '+(visuals.length>1?'pair':'')+'">'+visuals.slice(0,2).map(y=>thumb(y)).join('')+'</div>': '<div class="glance-icon">'+ic(iconMap[first.type]||'note')+'</div>';
 let description=first.text===first.memoryTitle?'':first.text;
 let meta=Object.entries(counts).map(([k,n])=>countLabel(k,n)).join(' · ');
 return '<button class="memory-glance-card rich-glance '+(visuals.length?'visual-memory':'')+'" data-item="'+first.id+'"><div class="rich-title"><h3>'+esc(first.memoryTitle)+'</h3><span>'+esc(first.time)+(last.id!==first.id?'–'+esc(last.time):'')+'</span></div><div class="rich-body">'+media+'<div class="glance-copy">'+(description?'<p>'+esc(description)+'</p>':'')+'<div class="rich-formats">'+esc(meta)+'</div></div></div><div class="rich-footer"><span>'+esc([...new Set(ys.map(y=>({Mac:'MacBook',Windows:'Windows',Android:'Android',Web:'Web',iPhone:'iPhone'}[y.device]||y.device)))].join(' · '))+'</span><span>'+ic('chev')+'</span></div></button>'
 }).join('')}
}
   let reminderLink=document.createElement('button');reminderLink.className='quiet-footer-link';reminderLink.dataset.act='reminders';reminderLink.innerHTML=ic('bell')+' Reminders '+ic('chev');content?.after(reminderLink)
   // On desktop the rail is adjacent to the chronological stream; no chart or second scrubber.
   let range=el.querySelector('#timeScrub');if(range)range.oninput=e=>jumpHour(+e.target.value);
 }else{
   el.querySelector('.quiet-device')?.remove();el.querySelector('.typefilters')?.remove();el.querySelector('.search-options')?.remove();el.querySelector('.search-info')?.remove();
   let header=el.querySelector('.day-title');header?.querySelector('.eyebrow')?.remove();let applied=[device!=='All'?device:'',typeFilter!=='all'?typeFilter:'',timeframe!=='all'?timeframe:'',sort!=='recent'?'Oldest first':''].filter(Boolean);let summary=applied.length?applied.join(' · '):'All memories';
 for(const meta of el.querySelectorAll('.metadata.search-hit')){
  const match=meta.querySelector('.match'),title=meta.querySelector('h3'),desc=meta.querySelector('p');if(!match)continue;
  let label=match.textContent.split(':')[0];let html=match.innerHTML;
  if(label==='Title'){if(title)title.innerHTML=html.replace(/^Title:\s*/,'');match.remove()}
  else if(label==='Note or content'){if(desc)desc.innerHTML=html.replace(/^Note or content:\s*/,'');match.remove()}
  else if(label==='Text in screenshot'||label==='Voice transcript'){match.innerHTML=html.replace(/^Text in screenshot:\s*/,'In screenshot · ').replace(/^Voice transcript:\s*/,'In recording · ');desc?.remove()}
 }
   let visibleFilters=applied.length?applied.map(t=>({photos:'Images',note:'Thoughts',text:'Text',link:'Links',voice:'Voice',video:'Video',file:'Documents',today:'Today',yesterday:'Yesterday',week:'Last 7 days'}[t]||t)).join(' · '):'';
 header?.insertAdjacentHTML('afterend','<div class="quiet-search-controls"><span>'+esc(visibleFilters)+'</span><button class="quiet-action" data-v4="refine">'+ic('settings')+' Filters'+(applied.length?' ('+applied.length+')':'')+'</button></div>');
 let bar=el.querySelector('.quiet-search-controls');
 if(visualExample&&bar){bar.insertAdjacentHTML('afterend','<div class="search-example-token">'+ic('photo')+'<span>Similar to '+esc(visualExample.name)+'</span><button class="search-tool" data-v3="clearVisual" aria-label="Clear image example">'+ic('close')+'</button></div>');}
 let q=recallQuery(),hits=resultItems();
 if(q.question&&hits.length&&bar){
  let preview=hits.slice().sort((a,b)=>{let score=x=>q.terms.reduce((n,t)=>n+recallTerm(v3Hay(x),t)+recallTerm(x.title.toLowerCase(),t),0);return score(b)-score(a)||b.day-a.day||b.time.localeCompare(a.time)}).slice(0,2);
  let summary='<section class="recall-evidence"><h3>From your saved memories</h3>'+preview.map(x=>{let fact=q.location?(x.location?'Location: '+x.location:'Location was not saved.'):x.type==='voice'?'“'+x.text+'”':'Saved '+dateText(x.day)+' at '+x.time+' on '+deviceNames[x.device]+'.';return '<button data-item="'+x.id+'"><b>'+esc(x.title)+'</b><span>'+esc(fact)+'</span><small>'+esc(dateText(x.day)+' · '+x.time+' · '+deviceNames[x.device])+'</small></button>'}).join('')+'</section>';
  bar.insertAdjacentHTML('afterend',summary);
  const stream=el.querySelector('#stream');if(stream){const ids=new Set(preview.map(x=>String(x.id)));for(const card of stream.querySelectorAll('.entry'))if(ids.has(card.querySelector('[data-item]')?.dataset.item))card.remove();for(const group of stream.querySelectorAll('.group'))if(!group.querySelector('.entry'))group.remove();if(!stream.querySelector('.entry'))el.querySelector('.content')?.remove();}
 }
 if(!query.trim()&&!visualExample){let content=el.querySelector('.content');content?.insertAdjacentHTML('beforebegin','<p class="quiet-search-hint">Try <button class="text-button" data-query="drone">drone</button> or <button class="text-button" data-query="Where did I take that lake photo?">where did I take that lake photo?</button></p>')}

 }
};
function refineSearch(){
 let field=(label,id,options,value)=>'<label class="refine-field"><span>'+label+'</span><select id="'+id+'">'+options.map(([k,l])=>'<option value="'+esc(k)+'" '+(k===value?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label>';
 let filters='<div class="quiet-form">'+field('Device','v4RefDevice',[['All','All devices'],[platform,'This device'],...platforms.filter(p=>p[0]!==platform).map(p=>[p[0],p[2]])],device)+field('Content','v4RefType',[['all','Everything'],['photos','Images'],['note','Thoughts'],['text','Text'],['link','Links'],['voice','Voice note'],['video','Video links'],['file','Documents']],typeFilter)+field('Date','v4RefDate',[['all','Any time'],['today','Today'],['yesterday','Yesterday'],['week','Last 7 days']],timeframe)+field('Order','v4RefSort',[['recent','Newest first'],['oldest','Oldest first']],sort)+'</div>';
 showModal(modalHeading('Filters')+filters+'<div class="modal-actions"><button class="primary" data-v4="applyRefine">Apply filters</button></div>','v4refine');
}
const v4SaveNew=saveNew;
saveNew=function(x){const keepContext=inlineKind==='detail'&&!!targetGid,prior=detailId;const before=data.length;const result=v4SaveNew(x);if(result&&keepContext&&data.length>before){detail(data.at(-1).id);}return result};
const v4CaptureRender=captureRender;
captureRender=function(){
 v4CaptureRender();const opts=modal.querySelector('.capture-options');if(opts){let typeList=[['note','Thought'],['voice','Voice note'],['photo','Photo'],['image','Screenshot'],['link','Link'],['text','Selected text'],['file','Document'],['video','Video link']];opts.outerHTML='<div class="capture-type-row"><label for="v4CaptureType">Capture type</label><select id="v4CaptureType">'+typeList.map(([k,l])=>'<option value="'+k+'" '+(modalType===k?'selected':'')+'>'+l+'</option>').join('')+'</select></div>';modal.querySelector('#v4CaptureType').onchange=e=>{modalType=e.target.value;voiceRecording=false;captureRender()}}let cancel=modal.querySelector('.modal-actions [data-act=close]');if(cancel)cancel.remove();
};
const v4Share=share;
share=function(kind='image',phase='source'){
 v4Share(kind,phase);
 if(phase==='sheet'){
  modal.querySelector('.typefilters')?.remove();let sh=modal.querySelector('.sheet'),x=demoCapture(kind);
  if(sh){
   sh.innerHTML='<div class="share-memory-choices"><button class="share-memory-new" data-v4="shareDestination" data-gid="0">'+ic('plus')+'<b>New memory</b>'+ic('chev')+'</button>'+(memChoices().length?'<div class="share-list-label">Today’s memories</div>'+memChoices().map(m=>'<button class="share-memory-row" data-v4="shareDestination" data-gid="'+m.gid+'"><span class="share-memory-icon">'+thumb(m)+'</span><span><b>'+esc(m.memoryTitle)+'</b><small>'+esc(m.time)+' · '+groupItems(m.gid).length+' '+(groupItems(m.gid).length===1?'capture':'captures')+'</small></span>'+ic('chev')+'</button>').join(''):'')+'</div>';
   modal.querySelector('.source-content')?.classList.add('share-compact-source');modal.querySelector('.source-head')?.remove();let hint=modal.querySelector('.hint');if(hint)hint.textContent='Sample share sheet. No real files are uploaded.';
   modal.querySelector('.modal-top h2').textContent='Share to Recall';
  }return;
 }
 let opts=modal.querySelector('.typefilters');if(opts){let choices=[['image','Screenshot'],['photo','Photo'],['link','Link'],['text','Text'],['note','Thought'],['voice','Voice note'],['video','Video links'],['file','Document']];opts.outerHTML='<div class="capture-type-row"><label for="v4ShareType">Sample content</label><select id="v4ShareType">'+choices.map(([k,l])=>'<option value="'+k+'" '+(kind===k?'selected':'')+'>'+l+'</option>').join('')+'</select></div>';modal.querySelector('#v4ShareType').onchange=e=>share(e.target.value,shareStage)}
};
function v4Click(b){let a=b.dataset.v4;if(!a)return false;switch(a){case'back':v4Back();break;case'shareDestination':targetGid=Number(b.dataset.gid);saveNew(demoCapture(shareKind));break;case'refine':refineSearch();break;case'applyRefine':device=document.getElementById('v4RefDevice').value;typeFilter=document.getElementById('v4RefType').value;timeframe=document.getElementById('v4RefDate').value;sort=document.getElementById('v4RefSort').value;closeModal();view='search';render();break;case'ask':askMemory();break;case'tips':searchHelp();break;}return true}

/* v6 — complete the agreed experience and exceptional states without adding navigation. */
let v6Scenario='',v6Resolution='',v6ShareMode='',v6PreviewObject=null,v6ImageGeneration=0,v6ShareSnapshot=null;
function v6ClearImage(){if(v6PreviewObject){URL.revokeObjectURL(v6PreviewObject);v6PreviewObject=null}}
const v6BaseMatches=matches,v6BaseSource=sourceMatch;
matches=function(x){return visualExample?.ids?visualExample.ids.includes(x.id):v6BaseMatches(x)};
sourceMatch=function(x){return visualExample?.ids?'Local colour similarity · preview':v6BaseSource(x)};
function v6Signature(image){
 let canvas=document.createElement('canvas');canvas.width=32;canvas.height=32;let ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#fff';ctx.fillRect(0,0,32,32);ctx.drawImage(image,0,0,32,32);
 const pixels=ctx.getImageData(0,0,32,32).data, bins=new Array(27).fill(0), avg=[0,0,0];
 for(let i=0;i<pixels.length;i+=4){const [r,g,b]=[pixels[i],pixels[i+1],pixels[i+2]];bins[Math.min(2,Math.floor(r/86))*9+Math.min(2,Math.floor(g/86))*3+Math.min(2,Math.floor(b/86))]++;avg[0]+=r;avg[1]+=g;avg[2]+=b}
 return [...bins.map(n=>n/1024),...avg.map(n=>n/1024/255)]
}
function v6LoadImage(url){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=url})}
async function v6LocalImage(file,stage){
 const generation=++v6ImageGeneration;
 if(!file||!file.type.startsWith('image/')){stage.textContent='Choose an image file.';return}
 if(file.size>20*1024*1024){stage.textContent='This preview accepts images up to 20 MB. Choose a smaller image.';return}
 v6ClearImage();const url=URL.createObjectURL(file);v6PreviewObject=url;
 stage.innerHTML='<img class="chosen-image" alt="Selected image preview"><div><b>'+esc(file.name)+'</b><small>Finding similar colours on this device…</small></div>';stage.querySelector('img').src=url;
 try{
  const img=await v6LoadImage(url), sig=v6Signature(img), candidates=data.filter(x=>visibleItem(x)&&x.art&&art[x.art]);
  let scores=await Promise.all(candidates.map(async x=>{let sample=await v6LoadImage('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art[x.art]));let a=v6Signature(sample);return {id:x.id,d:a.reduce((n,y,i)=>n+Math.abs(y-sig[i]),0)}}));
  if(generation!==v6ImageGeneration||!stage.isConnected)return;
  let ids=scores.sort((a,b)=>a.d-b.d).filter(x=>x.d<2.1).slice(0,5).map(x=>x.id);
  visualExample={name:file.name,tags:[],ids};query='';view='search';closeModal();render();toast(ids.length?'Local colour matches · demo':'No sufficiently similar sample images');
 }catch{if(stage.isConnected)stage.textContent='This image could not be read in the preview. Choose another image.'}
 finally{if(generation===v6ImageGeneration)v6ClearImage()}
}
exampleSearch=function(){
 const images=data.filter(x=>visibleItem(x)&&x.visualTags).slice(0,6);
 showModal(modalHeading('Search by image')+'<label class="v6-file-picker">'+ic('photo')+'<span><b>Choose an image</b><small>From this device. Never uploaded.</small></span><input id="v6ImageInput" type="file" accept="image/*" aria-label="Choose image from this device"></label><div id="v6ImageStage" class="v6-image-stage" aria-live="polite"></div><div class="mini-section"><h3>Or choose a memory</h3><div class="example-grid">'+images.map(x=>'<button data-v3="examplePick" data-id="'+x.id+'">'+thumb(x)+'<b>'+esc(x.title)+'</b></button>').join('')+'</div></div><p class="hint">Sample memories use saved visual cues. A new image uses a basic local colour comparison, not semantic AI. No image upload or retention.</p>','v3example');
 const input=document.getElementById('v6ImageInput');if(input)input.onchange=()=>v6LocalImage(input.files?.[0],document.getElementById('v6ImageStage'));
};
const v6BaseDetail=detail;
detail=function(id){
 v6BaseDetail(id);const x=data.find(z=>z.id===id&&visibleItem(z));if(!x||inlineKind!=='detail')return;
 const selected=modal.querySelector('.detail-art');if(!selected)return;
 if(['image','photo','file','voice','video'].includes(x.type)){
  const label=x.type==='file'?'Open document':x.type==='voice'?'Listen to voice note':x.type==='video'?(x.timestamp?'Open at '+x.timestamp:'Open video reference'):'View full image';
  if(x.type==='voice'){
   selected.innerHTML='<div class="v6-audio-inline"><span class="voice-inline-icon">'+ic('voice')+'</span><div><audio controls preload="metadata" aria-label="Play sample voice note" src="'+(x.id===5?'media/thought-on-walk.mp3':'media/spoken-thought.mp3')+'"></audio><small>Bundled sample narration</small></div></div>';
  }else if(x.type==='video'&&v6VideoDestination(x)&&!v6VideoDestination(x).sample){
   const d=v6VideoDestination(x);selected.innerHTML='<a class="media-preview-action" href="'+esc(d.url)+'" target="_blank" rel="noopener noreferrer">'+thumb(x)+'<span>'+esc(d.supported?label:'Open original video')+'</span></a>';
  }else selected.innerHTML='<button class="media-preview-action" data-v6="media" aria-label="'+esc(label)+'">'+thumb(x)+'<span>'+esc(label)+'</span></button>';
 }
 if(x.type==='video'){const original=[...modal.querySelectorAll('.mini-section')].find(e=>e.querySelector('h3')?.textContent==='Original reference');if(original)original.classList.add('v6-reference-context')}
};
function v6TimestampSeconds(t){let p=String(t||'0').split(':').map(Number);return p.every(v=>Number.isFinite(v)&&v>=0)?p.reduce((a,b)=>a*60+b,0):0}
function v6VideoDestination(x){
 try{const u=new URL(x.url);if(!['https:','http:'].includes(u.protocol))return null;let n=v6TimestampSeconds(x.timestamp),supported=false;
 if(['youtube.com','www.youtube.com','m.youtube.com','youtu.be'].includes(u.hostname)){if(n){u.searchParams.set('t',String(n)+'s');supported=true}}
 else if(['vimeo.com','www.vimeo.com','player.vimeo.com'].includes(u.hostname)){if(n){u.hash='t='+n+'s';supported=true}}
 else if(/\.(mp4|webm|mov)$/i.test(u.pathname)&&n){u.hash='t='+n;supported=true}
 return {url:u.href,supported,sample:u.hostname==='example.com'};
 }catch{return null}
}
function v6Media(){
 let x=activeCapture();if(!x)return;
 let content='';
 if(['image','photo'].includes(x.type)){
  content='<div class="v6-viewer"><div class="v6-image-full">'+thumb(x)+'</div></div><div class="viewer-tools"><span>'+esc(titleMap[x.type])+' · '+esc(x.time)+'</span><button class="quiet-action" data-v6="zoom">'+ic('photo')+' Zoom</button></div><p class="hint">Illustrative sample image. Original resolution and actual file access are native implementation work.</p>';
 }else if(x.type==='file'){
  let lines=(x.versionText||x.ocr||x.text||'').split('\n');
  content='<article class="v6-paper"><div class="paper-label">DOCUMENT · SAMPLE</div><h2>'+esc(x.title)+'</h2>'+lines.map(l=>'<p>'+esc(l)+'</p>').join('')+'<footer>1 / 1</footer></article><p class="hint">Sample document preview. Real PDFs and other file formats remain subject to native rendering and permissions.</p>';
 }else if(x.type==='voice'){
  let audioSrc=x.id===5?'media/thought-on-walk.mp3':'media/spoken-thought.mp3';
  content='<div class="v6-audio"><div class="voice-wave" aria-hidden="true">'+[8,22,15,28,35,16,39,23,9,24,32,17,25,10,17,28,11,20].map(h=>'<i style="height:'+h+'px"></i>').join('')+'</div><audio controls preload="metadata" aria-label="Play sample voice note" src="'+audioSrc+'"></audio><small>Locally bundled synthetic narration · not your recording</small></div><section class="mini-section"><h3>Transcript</h3><p>'+esc(x.text)+'</p></section>';
 }else if(x.type==='video'){
  const dest=v6VideoDestination(x),stamp=x.timestamp||'00:00';
  content='<div class="v6-video-ref">'+ic('video')+'<div><b>'+esc(x.title)+'</b><small>Reference only · saved position '+esc(stamp)+'</small></div></div><div class="v6-video-time"><b>'+esc(stamp)+'</b><span>Saved position</span><button class="quiet-action" data-v3="timestamp">Edit time</button></div>';
  if(dest&&!dest.sample){content+='<a class="primary v6-open-reference" href="'+esc(dest.url)+'" target="_blank" rel="noopener noreferrer">'+(dest.supported?'Open at '+esc(stamp):'Open original reference')+'</a><p class="hint">'+(dest.supported?'Opens the original site at the saved time when supported.':'The original site may not accept timestamp links. Your saved position remains visible here.')+'</p>'}
  else content+='<div class="v6-state"><b>Original not available in this sample</b><p>The real app opens the source at '+esc(stamp)+' when the provider supports it. No video is downloaded.</p><button class="quiet-action" data-v6="copyRef">Copy sample reference</button></div>';
 }
 showModal(modalHeading(x.title)+content,'v6media');
}
function v6EdgeRow(icon,title,desc,action,label,secondary=''){
 return '<section class="v6-state"><div class="v6-state-head"><span class="v6-state-icon">'+ic(icon)+'</span><div><h3>'+title+'</h3><p>'+desc+'</p></div></div>'+(action?'<div class="v6-state-actions"><button class="primary" data-v6="'+action+'">'+label+'</button>'+secondary+'</div>':'')+'</section>';
}
const v6BaseSettings=settingsRender;
settingsRender=function(){
 v6BaseSettings();
 if(settingsTab!=='sync'||!v6Scenario.startsWith('sync_'))return;
 let status=modal.querySelector('.sync-status');if(!status)return;let sections='';
 if(v6Resolution){
  sections=v6EdgeRow('check',v6Resolution,'Sample state resolved. No real files or account data changed.','','')+(v6Scenario==='sync_interrupted'?'<div class="v6-transfer"><b>Transfer complete</b><small>Original retained; retry did not create a duplicate.</small></div>':v6Scenario==='sync_conflict'?'<div class="v6-transfer"><b>Two versions available</b><small>Original capture remains unchanged.</small></div>':v6Scenario==='sync_storage'?'<div class="v6-transfer"><b>Ready to retry</b><small>No new capture was saved yet.</small><button class="quiet-action" data-v6="retryCapture">Retry sample capture</button></div>':'<div class="v6-transfer"><b>Current library unchanged</b><small>Recovered sample was reviewed separately.</small></div>');
 }else if(v6Scenario==='sync_interrupted'){
  sections=v6EdgeRow('sync','Transfer paused','Connection dropped. The original remains on this device. Transfer resumes from the last verified point.','retrySync','Retry now')+'<div class="v6-transfer"><div><b>Design reference.pdf</b><small>8.4 MB of 12 MB sent</small></div><progress value="70" max="100"></progress><span>Waiting for connection</span></div>';
 }else if(v6Scenario==='sync_conflict'){
  sections=v6EdgeRow('info','Two edits need review','Different devices changed the same annotation while offline. Both versions are preserved.','reviewConflict','Review both versions');
 }else if(v6Scenario==='sync_storage'){
  sections=v6EdgeRow('info','Device storage is full','The existing originals are safe. A new capture could not be committed. Nothing is silently deleted.','storageOptions','Review storage')+'<div class="v6-transfer"><b>Unsaved capture</b><small>Keep the source open until you make space; a failed save is not shown as saved.</small></div>';
 }else if(v6Scenario==='sync_recovery'){
  sections=v6EdgeRow('lock','Recover your local library','Check the available backup before restoring. Current memories and unsynced originals remain separate.','reviewRecovery','Check backup');
 }
 for(const e of [...modal.children])if(!e.classList.contains('modal-top'))e.remove();
 modal.insertAdjacentHTML('beforeend',sections+'<p class="hint">Simulated recovery state · sample data only.</p><button class="quiet-footer-link" data-v6="normalSync">Return to normal sync</button>');
};
function v6Conflict(){
 showModal(modalHeading('Review conflicting edits')+'<p class="hint">The original capture remains unchanged. Preserve both annotations instead of silently overwriting either.</p><div class="v6-conflict"><article><b>MacBook · 10:24</b><p>Keep navigation compact. Review the reference tomorrow.</p></article><article><b>Android · 10:27</b><p>Keep navigation compact. Revisit the reference this weekend.</p></article></div><div class="modal-actions"><button class="primary" data-v6="keepBoth">Keep both versions</button></div>','v6conflict');
}
function v6Storage(){
 showModal(modalHeading('Storage options')+'<div class="v6-storage-bar"><span></span></div><p class="hint">Not enough space for the new capture. Review storage without deleting your originals.</p><div class="settings-category-list"><button class="settings-category" data-v6="freeCache"><span class="settings-category-icon">'+ic('file')+'</span><span class="settings-category-name"><b>Clear temporary cache</b><small>Sample: recover 220 MB. Original captures stay untouched.</small></span>'+ic('chev')+'</button><button class="settings-category" data-v6="normalSync"><span class="settings-category-icon">'+ic('left')+'</span><span class="settings-category-name"><b>Keep source open</b><small>Return after making space yourself.</small></span>'+ic('chev')+'</button></div>','v6storage');
}
function v6Recovery(){
 showModal(modalHeading('Check recovery copy')+'<div class="v6-state"><h3>Last verified demo backup</h3><p>30 December · 09:00 · 12 captures</p><div class="v6-checkline">'+ic('check')+' Backup integrity (sample) verified</div><div class="v6-checkline">'+ic('check')+' Current unsynced originals retained separately</div></div><p class="hint">Preview recovery as a separate library. Do not replace or erase the current library until you verify it.</p><div class="modal-actions"><button class="primary" data-v6="recoverCopy">Preview restored library</button></div>','v6recovery');
}
const v6BaseReminderList=reminderList;
reminderList=function(){
 v6BaseReminderList();if(!v6Scenario.startsWith('rem_'))return;let section='';
 if(v6Resolution){section=v6EdgeRow('check',v6Resolution,'Sample reminder status updated; no real notification was issued.','','')}
 else if(v6Scenario==='rem_permission'){section=v6EdgeRow('bell','Notifications aren’t enabled','Your reminder is saved. It will still appear in Recall; this device cannot send notifications until you allow them.','inAppReminder','Keep in-app reminder','<button class="text-button" data-v6="notificationSettings">Review settings</button>')}
 else if(v6Scenario==='rem_unsupported'){section=v6EdgeRow('info','Location reminder unavailable','This device does not support the selected local trigger. Nothing will monitor your location or silently send it elsewhere.','changeReminder','Choose time instead')}
 else if(v6Scenario==='rem_missed'){section=v6EdgeRow('clock','Missed reminder · Today 09:00','Review the drone photography reference. Your memory is still available.','openMissed','Open memory','<button class="text-button" data-v6="snoozeMissed">Snooze 1 hour</button><button class="text-button" data-v6="completeMissed">Mark done</button>')}
 modal.querySelector('.empty')?.remove();let hint=modal.querySelector('.hint');if(hint)hint.textContent='Simulated reminder state. No device permissions or notifications are changed.';let top=modal.querySelector('.modal-top');top?.insertAdjacentHTML('afterend',section);modal.insertAdjacentHTML('beforeend','<button class="quiet-footer-link" data-v6="normalReminder">Return to reminders</button>');
};
function v6StartShareCase(mode){
 v6ShareSnapshot={data:deepCopy(data),reminders:deepCopy(reminders),deleted:[...deleted],memoryNotes:deepCopy(memoryNotes),decisionLog:deepCopy(decisionLog),temporary:deepCopy(temporary),sessionPlans:deepCopy(sessionPlans),packs:deepCopy(packs),uid};
 v6ShareMode=mode;
 if(mode==='empty'){data.length=0;reminders=[];deleted=[];memoryNotes={};decisionLog={};temporary={};sessionPlans={};packs=[];}
 else v6BusyDay();
 day=0;device='All';query='';visualExample=null;view='today';layout='glance';render();
}
function v6EndShareCase(){
 if(!v6ShareSnapshot)return;let q=v6ShareSnapshot;data.length=0;data.push(...q.data);reminders=q.reminders;deleted=q.deleted;memoryNotes=q.memoryNotes;decisionLog=q.decisionLog;temporary=q.temporary;sessionPlans=q.sessionPlans;packs=q.packs;uid=q.uid;v6ShareSnapshot=null;v6ShareMode='';day=0;device='All';query='';view='today';layout='glance';visualExample=null;
}
function v6BusyDay(){
 if(data.some(x=>x.busyDemo))return;
 const names=['Project notes — website','Project notes — web app','Project notes — launch','UI research — mobile','UI research — desktop','Meeting notes — morning','Meeting notes — afternoon','Reading list','Travel reference','Weekly reflection','Idea for the next release','A longer reference title that should wrap naturally'];
 names.forEach((title,i)=>{const id=uid++;data.push({id,gid:id,memoryTitle:title,title,text:'Synthetic busy-day memory. No actual user content.',day:0,time:String(8+Math.floor(i/2)).padStart(2,'0')+':'+(i%2?'45':'15'),group:i<8?'Morning':'Afternoon',device:platform,type:'note',source:'Sample busy day',busyDemo:true,pending:false,seenBy:platforms.map(p=>p[0]),topics:['Sample']})});
}
const v6BaseShare=share;
share=function(kind='image',phase='source'){
 v6BaseShare(kind,phase);if(phase!=='sheet')return;
 const element=modal.querySelector('.share-memory-choices');if(!element)return;
 const rows=[...element.querySelectorAll('.share-memory-row')];
 if(v6ShareMode==='empty'&&!rows.length){
  element.querySelector('.share-list-label')?.remove();rows.forEach(b=>b.remove());element.insertAdjacentHTML('beforeend','<p class="v6-choice-empty">No memories yet today. Save your first one.</p>');
 }else if(rows.length>8){
  const label=element.querySelector('.share-list-label');label?.insertAdjacentHTML('afterend','<label class="v6-share-search">'+ic('search')+'<input type="search" id="v6ShareSearch" placeholder="Find today’s memory…" aria-label="Find today’s memory"></label>');
  let container=document.createElement('div');container.className='v6-share-scroll';rows[0].before(container);rows.forEach(b=>container.append(b));container.insertAdjacentHTML('beforeend','<p class="v6-choice-empty" id="v6NoChoice" hidden>No matching memories. New memory is still available.</p>');
  const input=document.getElementById('v6ShareSearch');if(input)input.oninput=()=>{let q=input.value.trim().toLowerCase(),n=0;rows.forEach(b=>{b.hidden=!b.textContent.toLowerCase().includes(q);if(!b.hidden)n++});document.getElementById('v6NoChoice').hidden=n>0};
 }
};
const v6BasePlatform=platformRender;
platformRender=function(){
 v6BasePlatform();const select=document.getElementById('previewFlow');if(!select)return;if(v6ShareSnapshot){const cap=document.getElementById('caption');if(cap)cap.insertAdjacentHTML('beforeend',' <span class="v6-demo-case">· '+(v6ShareMode==='empty'?'Empty-day':'Busy-day')+' sample <button data-v6="exitShareCase" class="text-button">Return to normal library</button></span>');}
 select.insertAdjacentHTML('beforeend','<optgroup label="Review design states"><option value="mediaPhoto">Photo viewer</option><option value="mediaDoc">Document viewer</option><option value="mediaVoice">Voice playback</option><option value="mediaVideo">Video timestamp</option><option value="imageNew">Search by new image</option><option value="shareBusy">Share on a busy day</option><option value="shareEmpty">Share on an empty day</option><option value="sync_interrupted">Interrupted sync</option><option value="sync_conflict">Sync conflict</option><option value="sync_storage">Storage full</option><option value="sync_recovery">Library recovery</option><option value="rem_permission">Reminder permission denied</option><option value="rem_unsupported">Unsupported reminder</option><option value="rem_missed">Missed reminder</option></optgroup>');
 const old=select.onchange;select.onchange=e=>{
  const val=e.target.value;if(!val)return;closeModal();if(v6ShareSnapshot){v6EndShareCase();render()}v6Scenario='';v6Resolution='';v6ShareMode='';
  if(['mediaPhoto','mediaDoc','mediaVoice','mediaVideo'].includes(val)){const id={mediaPhoto:11,mediaDoc:6,mediaVoice:5,mediaVideo:12}[val];const x=data.find(z=>z.id===id&&visibleItem(z))||data.find(z=>visibleItem(z)&&z.type==={mediaPhoto:'photo',mediaDoc:'file',mediaVoice:'voice',mediaVideo:'video'}[val]);if(x){detail(x.id);v6Media()}else toast('No matching sample in this library');return}
  if(val==='imageNew'){exampleSearch();return}
  if(val==='shareBusy'||val==='shareEmpty'){v6StartShareCase(val==='shareBusy'?'busy':'empty');share('image','sheet');return}
  if(val.startsWith('sync_')){v6Scenario=val;settings('sync');return}
  if(val.startsWith('rem_')){v6Scenario=val;reminderList();return}
  old(e);
 };
};
function v6Click(b){const action=b.dataset.v6;if(!action)return false;switch(action){
 case'media':v6Media();break;
 case'zoom':{let viewer=modal.querySelector('.v6-viewer');const enlarged=viewer?.classList.toggle('zoomed');b.innerHTML=ic('photo')+(enlarged?' Fit image':' Zoom');break}
 case'copyRef':{let x=activeCapture();navigator.clipboard?.writeText((x.url||'')+(x.timestamp?' · '+x.timestamp:'')).then(()=>toast('Sample reference copied')).catch(()=>toast('Clipboard unavailable'));break}
 case'retrySync':v6Resolution='Transfer resumed and verified';settings('sync');break;
 case'reviewConflict':v6Conflict();break;
 case'keepBoth':v6Resolution='Both annotation versions preserved';settings('sync');break;
 case'storageOptions':v6Storage();break;
 case'freeCache':v6Resolution='Space available · retry capture from source';settings('sync');break;
 case'reviewRecovery':v6Recovery();break;
 case'recoverCopy':{let samples=seed.filter(x=>x.day===0);showModal(modalHeading('Recovered library preview')+'<div class="v6-state"><h3>'+memoryCount(samples)+' memories · '+samples.length+' captures</h3><p>Sample backup opened separately. Your current local library is not replaced.</p></div>'+samples.slice(0,4).map(x=>'<div class="recovered-row">'+thumb(x)+'<span><b>'+esc(x.title)+'</b><small>'+esc(x.time)+' · '+esc(x.device)+'</small></span></div>').join('')+'<p class="hint">Preview only. Restore/import is not performed.</p><div class="modal-actions"><button class="primary" data-v6="finishRecovery">Finish review</button></div>','v6recpreview');break}
 case'finishRecovery':v6Resolution='Separate recovery copy reviewed';settings('sync');break;
 case'normalSync':v6Scenario='';v6Resolution='';settings('sync');break;case'retryCapture':v6Scenario='';v6Resolution='';closeModal();capture();break;case'exitShareCase':closeModal();v6EndShareCase();render();break;
 case'inAppReminder':v6Resolution='In-app reminder retained';reminderList();break;
 case'notificationSettings':showModal(modalHeading('Notification permission')+v6EdgeRow('bell','Permission not granted','In a real app, this opens system notification settings. This preview never requests permission.','inAppReminder','Keep in-app reminder'),'v6rempermission');break;
 case'changeReminder':v6Scenario='';v6Resolution='';reminderForm(data.find(x=>visibleItem(x))?.id);break;
 case'openMissed':{let x=data.find(x=>x.id===3&&visibleItem(x))||data.find(x=>visibleItem(x));if(x)detail(x.id);break}
 case'snoozeMissed':v6Resolution='Reminder moved one hour later';reminderList();break;
 case'completeMissed':v6Resolution='Reminder marked complete';reminderList();break;
 case'normalReminder':v6Scenario='';v6Resolution='';reminderList();break;
 }return true}

/* v6.2 detail navigation: mobile list and capture are separate pages; desktop is a bounded split. */
let v62DetailContext={gid:null,mode:'capture',back:'root'},v62OverviewPosition={},v62OverviewBack={},v62RootPosition=null;
function v62Compact(){return ['Android','iPhone'].includes(platform)||innerWidth<=760}
const v62BaseDetail=detail;
detail=function(id,opts={}){
 const x=data.find(z=>z.id===id&&visibleItem(z));if(!x)return;
 let same=v62DetailContext.gid===x.gid,ys=groupItems(x.gid),idx=ys.findIndex(z=>z.id===x.id);
 let mode=opts.mode||(same?v62DetailContext.mode:'capture'),back=opts.back||(same?v62DetailContext.back:'root');
 if(mode==='overview')v62OverviewBack[x.gid]=back==='inline'?'inline':'root';v62DetailContext={gid:x.gid,mode,back};
 v62BaseDetail(id);if(inlineKind!=='detail'||!modal?.isConnected)return;
 const page=modal, chain=page.querySelector('.capture-chain'),list=chain?.closest('.mini-section'),selected=page.querySelector('.detail-art')?.closest('.mini-section'),header=page.querySelector('.memory-header'),top=page.querySelector('.memory-page-header'),actions=page.querySelector('.memory-secondary-actions'),related=page.querySelector('.related-context');
 if(!chain||!list||!selected||!header||!top)return;
 page.classList.add('v62-detail-page');page.dataset.v62mode=mode;page.dataset.v62back=back;list.classList.add('v62-capture-list');selected.classList.add('v62-capture-content');
 // The sample recording already has its full transcript in the main text. Don't repeat a shorter excerpt.
 if(x.type==='voice'&&x.ocr&&String(x.text||'').toLowerCase().includes(String(x.ocr).toLowerCase())){
   [...selected.querySelectorAll('.notice')].find(e=>e.textContent.toLowerCase().includes('voice transcript'))?.remove();
   selected.querySelector('.detail-text')?.insertAdjacentHTML('beforebegin','<h4 class="v62-transcript-label">Transcript</h4>');
 }

 let groupHeader=header.querySelector('p');if(groupHeader)groupHeader.textContent=ys.length+' '+(ys.length===1?'capture':'captures')+' · '+[...new Set(ys.map(z=>({Mac:'MacBook',Windows:'Windows',Android:'Android',iPhone:'iPhone',Web:'Web'}[z.device]||z.device)))].join(' · ')+' · '+dateText(x.day);
 let listHeading=list.querySelector('h3');if(listHeading)listHeading.textContent='Captures ('+ys.length+')';
 // Use one actual row per capture and preserve a full-sized tap target.
 chain.classList.toggle('v62-long-chain',ys.length>5);
 if(v62Compact()){
   if(mode==='overview'){
    page.classList.add('v62-overview');
    const backButton=top.querySelector('.inline-back');if(backButton){delete backButton.dataset.v4;backButton.dataset.v62=back==='inline'?'inline':'root';backButton.setAttribute('aria-label',back==='inline'?'Back to previous view':view==='search'?'Back to search':'Back to day');if(back==='inline')backButton.innerHTML=ic('left')+'<span>Back</span>';}
    selected.remove();actions?.remove();chain.querySelectorAll('.active').forEach(e=>e.classList.remove('active'));
    list.querySelector('.memory-context')?.classList.add('v62-memory-actions');
    const body=document.createElement('div');body.className='v62-overview-scroll';list.before(body);body.append(list);if(related)body.append(related);
    // Keep the list bounded only for unusually long memories; don't truncate any entry text.
    if(ys.length>5){chain.setAttribute('tabindex','0');chain.setAttribute('aria-label','Scrollable captures list')}
    const saved=v62OverviewPosition[x.gid];if(saved){body.scrollTop=saved.body;chain.scrollTop=saved.chain;}
   }else{
    page.classList.add('v62-focused');
    list.remove();
    let h3=header.querySelector('h3');if(h3)h3.textContent=x.title;
    header.querySelector('.memory-add')?.remove();
    if(groupHeader)groupHeader.textContent=x.time+' · '+(deviceNames[x.device]||x.device)+' · '+(titleMap[x.type]||x.type);
    let backButton=top.querySelector('.inline-back');
    if(back==='memory'){
      if(backButton){delete backButton.dataset.v4;backButton.dataset.v62='overview';backButton.setAttribute('aria-label','Back to memory');backButton.innerHTML=ic('left')+'<span>Memory</span>'}
    }else if(backButton){delete backButton.dataset.v4;backButton.dataset.v62=back==='inline'?'inline':'root';backButton.setAttribute('aria-label',back==='inline'?'Back to previous view':view==='search'?'Back to search':'Back to day');backButton.innerHTML=ic('left')+'<span>'+(back==='inline'?'Back':view==='search'?'Search':'Today')+'</span>'}
    if(ys.length>1){
      top.insertAdjacentHTML('beforeend','<div class="v62-pager" aria-label="Navigate captures"><button data-v62="prev" aria-label="Previous capture" '+(idx===0?'disabled':'')+'>'+ic('left')+'</button><span>'+String(idx+1)+' / '+ys.length+'</span><button data-v62="next" aria-label="Next capture" '+(idx===ys.length-1?'disabled':'')+'>'+ic('right')+'</button></div>');
      if(back!=='memory'){let p=document.createElement('button');p.className='v62-parent-link';p.dataset.v62='overview';p.innerHTML=ic('link')+'<span>'+esc(x.memoryTitle)+'</span>'+ic('chev');header.after(p)}
      else {let p=document.createElement('p');p.className='v62-parent-caption';p.textContent=x.memoryTitle;header.after(p)}
    }
    selected.querySelector('.detail-title')?.remove();
    const body=document.createElement('div');body.className='v62-focused-scroll';selected.before(body);body.append(selected);
    if(actions)body.append(actions);if(related)body.append(related);
   }
 }else{
   page.classList.add('v62-desktop');
   const split=document.createElement('div');split.className='v62-split';list.before(split);
   let left=document.createElement('section'),right=document.createElement('section');left.className='v62-split-list';right.className='v62-split-content';left.setAttribute('aria-label','Captures in this memory');right.setAttribute('aria-label','Selected capture');split.append(left,right);left.append(list);right.append(selected);if(actions)right.append(actions);if(related)right.append(related);
   let title=selected.querySelector('.detail-title'),artEl=selected.querySelector('.detail-art');if(title&&artEl){artEl.before(title);title.insertAdjacentHTML('afterend','<p class="v62-capture-meta">'+esc(x.time+' · '+(deviceNames[x.device]||x.device)+' · '+(titleMap[x.type]||x.type))+'</p>')}
   let active=chain.querySelector('.active');if(active){left.scrollTop=Math.max(0,active.offsetTop-chain.offsetTop-50)}
 }
 // Move only the app section into view. Never push the selected preview after the list.
 if(v62Compact())page.scrollIntoView({block:'start',behavior:'instant'});
};
function v62Click(b){
 let a=b.dataset.v62;if(!a)return false;let x=activeCapture();if(!x)return true;let ys=groupItems(x.gid),idx=ys.findIndex(z=>z.id===x.id);
 switch(a){
 case'overview':detail(x.id,{mode:'overview',back:v62DetailContext.back==='inline'?'inline':v62OverviewBack[x.gid]||'root'});break;case'inline':v4Back();break;
 case'root':v62ReturnRoot();break;
 case'prev':if(idx>0)detail(ys[idx-1].id,{mode:'capture',back:v62DetailContext.back});break;
 case'next':if(idx<ys.length-1)detail(ys[idx+1].id,{mode:'capture',back:v62DetailContext.back});break;
 }return true
}
function v62ReturnRoot(){
 const prior=v62RootPosition;closeModal();
 if(prior){requestAnimationFrame(()=>{const stream=document.getElementById('stream');if(stream)stream.scrollTop=prior.stream;window.scrollTo({top:prior.window,behavior:'instant'});});}
 v62RootPosition=null;
}
function v62OpenItem(b,id){
 const x=data.find(z=>z.id===id&&visibleItem(z));if(!x)return;
 if(!inlinePage){v62RootPosition={window:window.scrollY,stream:document.getElementById('stream')?.scrollTop||0};delete v62OverviewPosition[x.gid];}
 if(b.classList.contains('chain-row')&&inlinePage?.classList.contains('v62-overview')){
   v62OverviewPosition[x.gid]={body:inlinePage.querySelector('.v62-overview-scroll')?.scrollTop||0,chain:inlinePage.querySelector('.capture-chain')?.scrollTop||0};
 }
 if(b.classList.contains('memory-glance-card')||b.closest('.related-context'))detail(id,{mode:'overview',back:'root'});
 else if(b.classList.contains('chain-row'))detail(id,{mode:'capture',back:v62Compact()?'memory':'root'});
 else detail(id,{mode:'capture',back:inlinePage&&inlineKind!=='detail'?'inline':'root'});
}

/* Plain-language privacy settings and complete offline-pack creation/editing. */
paths.down='<path d="m6 9 6 6 6-6"/>';
let v63PackId=null,v63PackSelected=new Set(),v63PackName='',v63PackExpanded=new Set();
function v63SettingRow(icon,title,description,attr,action){
 return '<button class="settings-category v63-setting-row" '+attr+'="'+action+'"><span class="settings-category-icon">'+ic(icon)+'</span><span class="settings-category-name"><b>'+esc(title)+'</b><small>'+esc(description)+'</small></span><span class="settings-category-chevron">'+ic('chev')+'</span></button>'
}
const v63BaseSettings=settingsRender;
settingsRender=function(){
 v63BaseSettings();if(settingsTab!=='privacy'||inlineKind!=='settings')return;
 let page=modal;for(const child of [...page.children])if(!child.classList.contains('modal-top'))child.remove();
 const section=(title,rows)=>'<section class="v63-settings-group"><h3>'+esc(title)+'</h3><div class="settings-category-list">'+rows+'</div></section>';
 page.insertAdjacentHTML('beforeend',section('Access & privacy',
 v63SettingRow('lock','Allowed sources','Choose what Recall can access.','data-act','v3Sources')+
 v63SettingRow('search','On-device search','How text, images and recordings stay private.','data-v63','localSearch'))+
 section('Offline & search',
 v63SettingRow('download','Offline packs','Keep memories ready without internet.','data-act','v3Packs')+
 v63SettingRow('note','Personal dictionary','Teach Recall the words and abbreviations you use.','data-act','v3Dictionary'))+
 section('Your data',
 v63SettingRow('file','Originals & storage','See how your saved files are kept.','data-act','storageInfo')+
 v63SettingRow('download','Export a backup','Save a copy of your library.','data-act','export')+
 v63SettingRow('sync','Restore a backup',recoveryCopy?.account===activeAccount?'Recover from your last exported copy.':'Export a backup before restoring.','data-v3','restoreCopy')+
 v63SettingRow('clock','Recently removed',deleted.length?deleted.length+' removed '+(deleted.length===1?'capture':'captures'):'Recover removed captures.','data-act','trash'))+
 '<section class="v63-demo-tools"><h3>Prototype only</h3><button class="quiet-action" data-act="restoreAsk">Reset sample library</button><p class="hint">These settings use sample data. No device access or real files are changed.</p></section>');
};
function v63SetTopAction(label,action,icon='plus'){
 const top=modal.querySelector('.modal-top');if(!top)return;
 top.classList.add('v63-top-with-action');
 let b=document.createElement('button');b.className='primary v63-top-action';b.dataset.v63=action;b.innerHTML=ic(icon)+'<span>'+esc(label)+'</span>';b.setAttribute('aria-label',label==='New'?'New offline pack':label);top.append(b);
}
packsScreen=function(){
 const rows=packs.map(p=>'<button class="v63-pack-row" data-v63="packOpen" data-id="'+p.id+'"><span class="settings-category-icon">'+ic('download')+'</span><span><b>'+esc(p.name)+'</b><small>'+p.items.length+' '+(p.items.length===1?'capture':'captures')+'</small></span>'+ic('chev')+'</button>').join('');
 showModal(modalHeading('Offline packs')+(rows?'<div class="v63-pack-list">'+rows+'</div>':'<div class="v63-pack-empty">'+ic('download')+'<b>No offline packs yet</b><p>Choose memories to keep available without internet.</p></div>')+'<p class="hint">Sample packs only. Links remain references unless you have saved an authorised copy.</p>','v3packs');
 v63SetTopAction('New','packNew');
};
function v63PackGroups(){
 const m=new Map();for(const x of data.filter(visibleItem).sort((a,b)=>b.day-a.day||b.time.localeCompare(a.time))){if(!m.has(x.gid))m.set(x.gid,[]);m.get(x.gid).push(x)}return [...m.entries()];
}
function v63PackForm(id=null){
 v63PackId=id;let p=packs.find(z=>z.id===id);v63PackName=p?.name||'';v63PackSelected=new Set(p?.items||[]);v63PackExpanded=new Set();v63PackRender();
}
function v63PackRender(){
 const savedScroll=inlineKind==='v63packform'?(modal.querySelector('.v63-pack-picker')?.scrollTop||0):0;
 const groups=v63PackGroups();
 let rows=groups.map(([gid,ys])=>{
  const selected=ys.filter(x=>v63PackSelected.has(x.id)).length,expanded=v63PackExpanded.has(gid);
  let group='<div class="v63-picker-group"><div class="v63-picker-row"><label><input type="checkbox" data-v63-group="'+gid+'" '+(selected===ys.length?'checked':'')+' aria-label="Select '+esc(ys[0].memoryTitle)+'"><span><b>'+esc(ys[0].memoryTitle)+'</b><small>'+selected+' of '+ys.length+' '+(ys.length===1?'capture':'captures')+' · '+esc(dayName(ys[0].day))+'</small></span></label><button class="v63-expand" data-v63="packExpand" data-gid="'+gid+'" aria-expanded="'+expanded+'" aria-label="'+(expanded?'Hide':'Show')+' individual captures for '+esc(ys[0].memoryTitle)+'">'+ic(expanded?'down':'chev')+'</button></div>';
  if(expanded)group+='<div class="v63-picker-children">'+ys.map(y=>'<label><input type="checkbox" name="v63PackItem" value="'+y.id+'" '+(v63PackSelected.has(y.id)?'checked':'')+'><span>'+esc(y.title)+'<small>'+esc(y.time+' · '+titleMap[y.type]+((y.type==='link'||y.type==='video')&&!y.archived?' · reference only':''))+'</small></span></label>').join('')+'</div>';
  return group+'</div>'}).join('');
 showModal(modalHeading(v63PackId?'Edit offline pack':'New offline pack')+'<div class="v63-pack-form"><label class="field-label" for="v63PackName">Name <span>(optional)</span></label><input type="text" id="v63PackName" value="'+esc(v63PackName)+'" placeholder="Automatically named"><div class="v63-pack-selection-head"><b>Choose memories</b><span>'+v63PackSelected.size+' selected</span></div><div class="v63-pack-picker">'+(rows||'<p class="hint">No memories to choose yet.</p>')+'</div><div class="modal-actions"><button class="primary" data-v63="packSave" '+(!v63PackSelected.size?'disabled':'')+'>'+(v63PackId?'Save changes':'Create pack')+'</button></div><p class="hint">Choose entire memories or expand one to select individual captures. Saved originals stay available; links may still need internet.</p></div>','v63packform');
 const input=document.getElementById('v63PackName');if(input)input.oninput=()=>v63PackName=input.value;const picker=modal.querySelector('.v63-pack-picker');if(picker)picker.scrollTop=savedScroll;
 modal.querySelectorAll('[data-v63-group]').forEach(e=>{const gid=+e.dataset.v63Group;const ys=groupItems(gid),n=ys.filter(x=>v63PackSelected.has(x.id)).length;e.indeterminate=n>0&&n<ys.length;e.onchange=()=>{ys.forEach(x=>e.checked?v63PackSelected.add(x.id):v63PackSelected.delete(x.id));v63PackRender()}});
 modal.querySelectorAll('[name="v63PackItem"]').forEach(e=>e.onchange=()=>{e.checked?v63PackSelected.add(+e.value):v63PackSelected.delete(+e.value);v63PackRender()});
}
function v63PackOpen(id){
 let p=packs.find(z=>z.id===id);if(!p)return;v63PackId=id;
 let rows=p.items.map(j=>{let y=data.find(z=>z.id===j&&visibleItem(z));return y?'<button class="v63-pack-capture" data-item="'+y.id+'">'+thumb(y)+'<span><b>'+esc(y.title)+'</b><small>'+esc(titleMap[y.type])+(y.type==='link'||y.type==='video'?y.archived?' · saved copy':' · reference only':'')+'</small></span>'+ic('chev')+'</button>':'<div class="v63-pack-unavailable">Capture unavailable on this device</div>'}).join('');
 showModal(modalHeading(p.name)+'<div class="v63-pack-count">'+p.items.length+' '+(p.items.length===1?'capture':'captures')+'</div><div class="v63-pack-list">'+rows+'</div><p class="hint">This is a sample offline pack, not downloaded files.</p>','v3packopen');
 v63SetTopAction('Edit','packEdit','note');
}
function v63PackSave(){
 if(!v63PackSelected.size){toast('Choose at least one capture');return}
 const ids=[...v63PackSelected],groups=new Set(ids.map(id=>data.find(x=>x.id===id)?.gid).filter(Boolean));
 let name=v63PackName.trim();if(!name){name=groups.size===1?(data.find(x=>x.gid===[...groups][0])?.memoryTitle||'Offline pack'):'Offline pack '+(packs.length+1);let i=2,base=name;while(packs.some(z=>z.name===name&&z.id!==v63PackId))name=base+' '+i++;}
 let edit=packs.find(z=>z.id===v63PackId);if(edit){edit.name=name;edit.items=ids;v63PackOpen(edit.id);toast('Offline pack updated')}else{let p={id:uid++,name,items:ids};packs.push(p);packsScreen();toast('Offline pack created')}
}
const v63BaseSources=sourcesScreen;
sourcesScreen=function(){
 v63BaseSources();if(inlineKind!=='v3sources')return;
 const title=modal.querySelector('.modal-top h2');if(title)title.textContent='Allowed sources';
 const intro=modal.querySelector('.notice');if(intro){intro.textContent='Nothing is connected by default. Choose only the sources you want to use.'}
 modal.querySelectorAll('[data-v3="sourceToggle"]').forEach(b=>{let on=!!sourcePrefs[b.dataset.key];b.textContent=on?'Allowed':'Off';b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',(on?'Turn off ':'Allow ')+(b.parentElement.querySelector('label')?.textContent||'source'));});
 const hint=modal.querySelector('.hint');if(hint)hint.textContent='No background monitoring. These are demo settings; no access has been granted.';
};
function v63Click(b){
 const action=b.dataset.v63;if(!action)return false;
 switch(action){
 case'packNew':v63PackForm();break;case'packOpen':v63PackOpen(+b.dataset.id);break;case'packEdit':v63PackForm(v63PackId);break;case'packSave':v63PackSave();break;
 case'packExpand':{let gid=+b.dataset.gid;if(v63PackExpanded.has(gid))v63PackExpanded.delete(gid);else v63PackExpanded.add(gid);v63PackRender();break}
 case'localSearch':showModal(modalHeading('On-device search')+'<div class="v6-state"><h3>Your memories stay yours</h3><p>Recall is designed to search words inside your screenshots, notes and recordings locally. If a recognition engine is unavailable, your original remains saved and typed search still works.</p></div><p class="hint">Recognition in this prototype is demonstrated with sample data. No cloud model is connected.</p>','v63local');break;
 }return true
}

/* One semantic control system. Roles follow purpose, not screen-specific visual treatments. */
function v64ControlRole(b){
 const c=b.classList,d=b.dataset,p=b.parentElement;
 if(c.contains('close')||c.contains('search-tool')||c.contains('v63-expand')||p?.classList.contains('v62-pager')||c.contains('small-calendar')||((d.act==='prev'||d.act==='next'||d.act==='prevMonth'||d.act==='nextMonth')&&b.querySelector('svg'))||d.reminddone!==undefined&&b.querySelector('svg'))return 'icon';
 if(d.act==='deleteConfirm'||d.act==='restoreConfirm'||d.unlink||d.v3==='restoreCopyConfirm')return 'danger';
 if(c.contains('primary')||c.contains('v6-open-reference'))return 'primary';
 if(c.contains('inline-back')||c.contains('settings-back'))return 'back';
 if(c.contains('text-button')||c.contains('quiet-action')||c.contains('quiet-footer-link')||c.contains('v62-parent-link'))return 'text';
 if(d.v3==='sourceToggle')return 'toggle';
 if(b.closest('.modes,.choices,.typefilters,.destination-options'))return 'segment';
 if(c.contains('secondary')||b.closest('.settingsline,.device-row,.reminder-item')||d.restoreid)return 'secondary';
 if(c.contains('pattern-row')||c.contains('pattern-node')||c.contains('pattern-evidence-row')||c.contains('settings-category')||c.contains('related')||c.contains('chain-row')||c.contains('v63-pack-row')||c.contains('v63-pack-capture')||c.contains('share-memory-row')||c.contains('share-memory-new'))return 'row';
 if(c.contains('today-btn')||c.contains('quick-find'))return 'secondary';
 if(b.closest('.calendar-grid,.rail,.quick-actions,.example-grid,.bottomnav,.nav,.date-controls'))return 'navigation';
 return null;
}
const v64BaseSettings=settingsRender;
settingsRender=function(){v64BaseSettings();if(settingsTab==='devices'&&inlineKind==='settings'){let rows=[...modal.querySelectorAll('.device-row')];if(rows.length>1){let group=document.createElement('div');group.className='rc-device-list';rows[0].before(group);rows.forEach(row=>group.append(row));}}};
function v64Normalize(){
 const nodes=document.querySelectorAll('#shell button,#shell a.primary,#overlay button,#overlay a.primary');
 for(const b of nodes){const role=v64ControlRole(b);if(role){b.dataset.ui=role;if(role==='primary'&&b.getAttribute('aria-label')==='Capture')b.dataset.uiSize='capture';else if(role==='icon'&&b.closest('.toolbar .searchbox'))b.dataset.uiSize='inline';else if(['secondary','toggle'].includes(role)&&b.closest('.settingsline,.device-row,.reminder-item'))b.dataset.uiSize='compact';else if(role==='primary'&&b.classList.contains('v63-top-action'))b.dataset.uiSize='compact';else delete b.dataset.uiSize;}else{delete b.dataset.ui;delete b.dataset.uiSize}}
}
function v64ShortDevice(d){return ({Mac:'MacBook',Windows:'Windows',Android:'Android',Web:'Web',iPhone:'iPhone'})[d]||d}
titleMap.voice='Voice note';
const v64UIObserver=new MutationObserver(()=>v64Normalize());
v64UIObserver.observe(document.getElementById('shell'),{childList:true,subtree:true});
v64UIObserver.observe(overlay,{childList:true,subtree:true});

/* Patterns: entirely client-side evidence grouping over the synthetic reference library. */
paths.patterns='<circle cx="5.5" cy="12" r="2.8"/><circle cx="18.5" cy="5.5" r="2.8"/><circle cx="18.5" cy="18.5" r="2.8"/><path d="m8 10.6 8-4m-8 6.8 8 4"/>';
const v65History=[
 [-13,'09:15','Mac','image','Navigation lessons','Notes on uncomplicated interfaces and the first action.',['Design','Recall'],'design'],
 [-12,'18:20','Android','photo','Morning light reference','A saved composition and light reference.',['Photography'],'mountain'],
 [-11,'16:02','Web','link','Local-first design reading','Reading about ownership and keeping information available.',['Software','Recall']],
 [-10,'19:05','Mac','note','Keep navigation calm','Useful actions should be visible without opening a settings page.',['Design','Recall']],
 [-9,'08:52','Web','text','Frictionless capture','Save first, organise later. An excerpt from a sample article.',['Design','Recall']],
 [-8,'18:42','Android','image','Landscape composition notes','Saved visual inspiration about framing a scene.',['Photography'],'mountain'],
 [-7,'13:10','Web','link','Local data ownership','References on keeping data in the user’s control.',['Software','Recall']],
 [-6,'18:24','Android','photo','Hill silhouettes','Saved image with a layered landscape.',['Photography'],'mountain'],
 [-5,'17:42','Windows','file','Reliable sync research','Notes on retry, validation and device ownership.',['Software','Recall']],
 [-4,'20:15','Mac','text','Keep decisions visible','A note about presenting a clear path through complex software.',['Design','Recall']],
 [-3,'18:10','Web','link','Design without interruptions','Reading about clear actions and predictable navigation.',['Design','Recall']],
 [-3,'19:05','Android','photo','Quiet lake reference','Saved photograph for a composition idea.',['Photography'],'mountain'],
 [-2,'12:40','Web','link','A dependable offline library','Reference about offline availability and recovery.',['Software','Recall']],
 [-1,'20:12','Mac','note','Reducing visual clutter','Notes on visual hierarchy and useful controls.',['Design','Recall']]
].map(([day,time,device,type,title,text,topics,artKey],i)=>({id:1001+i,gid:1001+i,memoryTitle:title,title,text,day,time,device,type,source:'Illustrative history · sample',topics,art:artKey,group:+time.slice(0,2)<12?'Morning':+time.slice(0,2)<18?'Afternoon':'Evening',...(type==='link'?{url:'https://example.com/reference-'+i}:{})}));
data.push(...deepCopy(v65History));seed.push(...deepCopy(v65History));
let v65Period=14;
function v65Facts(items){
 const days=[...new Set(items.map(x=>x.day))].sort((a,b)=>a-b),memories=new Map();
 for(const x of items.slice().sort((a,b)=>b.day-a.day||b.time.localeCompare(a.time)))if(!memories.has(x.gid))memories.set(x.gid,x);
 const evidence=[...memories.values()];
 return {days,amount:memories.size,span:days.length?days.at(-1)-days[0]+1:0,evidence};
}
function v65Qualifies(f){return f.amount>=4&&f.days.length>=3&&f.span>=5}
function v65TagsFor(x){
 if(x.source!=='Demo quick capture')return x.topics||[];
 const t=String(x.text||'').toLowerCase(),tags=[];
 for(const [tag,re] of [['Design',/\b(design|interface|typography|navigation|ui|ux)\b/],['Recall',/\b(recall|memory|memories|note-taking|personal library)\b/],['Photography',/\b(photo(?:graphy|graph)?|camera|landscape|composition)\b/],['Software',/\b(software|sync|encryption|offline|database|architecture|source code)\b/]])if(re.test(t))tags.push(tag);
 return tags;
}
const v65TopicName=t=>({Recall:'Personal memory',Design:'Interface design',Photography:'Photography',Software:'Local-first software'}[t]||t);
function v65Formats(xs){const format={image:'screenshots',photo:'photos',link:'links',note:'thoughts',voice:'voice notes',file:'documents',video:'video links',text:'highlights'},count={};for(const x of xs)count[x.type]=(count[x.type]||0)+1;return Object.entries(count).sort((a,b)=>b[1]-a[1]).slice(0,2).map(([k])=>format[k]||k).join(' and ')}

function v65Patterns(){
 const items=data.filter(x=>visibleItem(x)&&x.day<=0&&x.day>=1-v65Period),patterns=[];
 const add=(key,kind,title,description,predicate)=>{
  const f=v65Facts(items.filter(predicate));if(!v65Qualifies(f))return;
  patterns.push({key,kind,title,description:kind==='Theme'?'Recurring in '+v65Formats(f.evidence)+'.':description,...f});
 };
 let allTopics=[...new Set(items.flatMap(v65TagsFor))].sort();
 allTopics.forEach(t=>add('topic:'+t,'Theme',v65TopicName(t),'',x=>v65TagsFor(x).includes(t)));
 for(let i=0;i<allTopics.length;i++)for(let j=i+1;j<allTopics.length;j++){const a=allTopics[i],b=allTopics[j];add('pair:'+a+'|'+b,'Connection',v65TopicName(a)+' & '+v65TopicName(b),'These ideas repeatedly appear together.',x=>v65TagsFor(x).includes(a)&&v65TagsFor(x).includes(b))}
 add('habit:visual','Saving habit','Visual references recur','You returned to saving photos or screenshots across different days.',x=>['photo','image'].includes(x.type));
 add('habit:references','Saving habit','Saving links and highlights','Links and selected text keep appearing in your saved memories.',x=>['link','text'].includes(x.type));
 add('habit:evening','Saving habit','Evening saves recur','You saved memories after 18:00 across several different days.',x=>+x.time.slice(0,2)>=18);
 const ranked=(kind,n)=>patterns.filter(p=>p.kind===kind).sort((a,b)=>b.amount-a.amount||b.days.length-a.days.length||a.title.localeCompare(b.title)).slice(0,n);
 return {items,patterns:[...ranked('Theme',Infinity),...ranked('Connection',Infinity),...ranked('Saving habit',Infinity)]};
}
function v65PatternCount(p){return p.amount+' '+(p.amount===1?'memory':'memories')+' · '+p.days.length+' '+(p.days.length===1?'day':'days')}
function v65PatternIcon(p){return p.kind==='Connection'?'patterns':p.kind==='Saving habit'?(p.key==='habit:visual'?'photo':p.key==='habit:evening'?'clock':'link'):'note'}
function v65PatternRow(p){return '<button class="pattern-row" data-v65="patternOpen" data-key="'+esc(p.key)+'"><span class="pattern-icon">'+ic(v65PatternIcon(p))+'</span><span class="pattern-copy"><b>'+esc(p.title)+'</b><small>'+esc(p.description)+'</small><span class="pattern-metric">'+esc(v65PatternCount(p))+'</span></span>'+ic('chev')+'</button>'}
function v65PatternRender(){
 const el=document.getElementById('resultArea');if(!el)return;const {patterns,items}=v65Patterns(),facts=v65Facts(items);
 let headline='<div class="day-title pattern-title"><div><div class="eyebrow">YOUR SAVED MEMORIES</div><h2>Patterns</h2><p>Connections that emerge over time.</p></div><label class="pattern-period"><span class="screen-reader">Pattern history</span><select id="v65Period" aria-label="Pattern history">'+[7,14,30,90].map(n=>'<option value="'+n+'" '+(n===v65Period?'selected':'')+'>'+n+' days</option>').join('')+'</select></label></div>';
 let status='<div class="pattern-summary"><div><b>'+patterns.length+' '+(patterns.length===1?'pattern':'patterns')+'</b><small>'+facts.amount+' '+(facts.amount===1?'memory':'memories')+' across '+facts.days.length+' '+(facts.days.length===1?'day':'days')+'</small></div><span class="pattern-local">'+ic('lock')+' On device</span></div>';
 let sections=['Theme','Connection','Saving habit'].map(kind=>{let list=patterns.filter(p=>p.kind===kind);if(!list.length)return '';return '<section class="pattern-section"><h3>'+({Theme:'Recurring themes',Connection:'Connected ideas','Saving habit':'Saving habits'}[kind])+'</h3><div class="pattern-list">'+list.map(v65PatternRow).join('')+'</div></section>'}).join('');
 if(!sections)sections='<section class="pattern-empty">'+ic('patterns')+'<h3>Not enough history yet</h3><p>Keep saving naturally. Patterns appear only when several distinct memories across different days support them.</p></section>';
 el.innerHTML=headline+status+'<div class="pattern-sections">'+sections+'</div><p class="pattern-footnote">Sample history · no cloud inference. Observations need at least 4 distinct memories on 3 days spanning 5 or more calendar days.</p>';
 document.getElementById('v65Period').onchange=e=>{v65Period=+e.target.value;v65PatternRender();document.getElementById('v65Period')?.focus({preventScroll:true})};
}
function v65EvidenceSample(p){
 let picked=[],days=new Set();for(const x of p.evidence)if(!days.has(x.day)&&picked.length<4){picked.push(x);days.add(x.day)}
 for(const x of p.evidence)if(picked.length<4&&!picked.some(y=>y.gid===x.gid))picked.push(x);return picked;
}
function v65PatternGraph(p){
 const cards=v65EvidenceSample(p);let root='<div class="pattern-node-center"><span>'+ic(v65PatternIcon(p))+'</span><b>'+esc(p.title)+'</b></div>';
 const lines='<svg class="pattern-edges" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 15 V30 M50 30 H25 V44 M50 30 H75 V44 M50 30 V68 M50 68 H25 V80 M50 68 H75 V80" fill="none" stroke="currentColor" stroke-width="1.4" vector-effect="non-scaling-stroke"/><circle cx="50" cy="30" r="1.1" fill="currentColor"/></svg>';
 return '<div class="pattern-graph" aria-label="Relationship graph. '+esc(p.title)+' connected to '+cards.length+' supporting memories">'+lines+root+cards.map((x,i)=>'<button class="pattern-node pattern-node-'+i+'" data-item="'+x.id+'" aria-label="Open supporting memory '+esc(x.memoryTitle)+', '+esc(dateText(x.day))+'">'+thumb(x)+'<span><b>'+esc(x.memoryTitle)+'</b><small>'+esc(new Date(2026,11,30+x.day).toLocaleDateString('en-GB',{day:'numeric',month:'short'}))+'</small></span></button>').join('')+'</div>';
}
function v65PatternOpen(key){
 const p=v65Patterns().patterns.find(z=>z.key===key);if(!p){toast('Not enough evidence for this pattern now.');v65PatternRender();return;}
 const shortDate=d=>new Date(2026,11,30+d).toLocaleDateString('en-GB',{day:'numeric',month:'short'});const summary='<div class="pattern-detail-summary"><div><b>'+esc(v65PatternCount(p))+'</b><small>'+esc(shortDate(p.days[0])+' – '+shortDate(p.days.at(-1)))+'</small></div><span class="pattern-local">'+ic('lock')+' On device</span></div>';
 const rows=p.evidence.map(x=>'<button class="pattern-evidence-row" data-item="'+x.id+'">'+thumb(x)+'<span><b>'+esc(x.memoryTitle)+'</b><small>'+esc(dateText(x.day)+' · '+v64ShortDevice(x.device))+'</small></span>'+ic('chev')+'</button>').join('');
 showModal(modalHeading(p.title)+'<div class="pattern-detail-scroll"><p class="pattern-explanation">'+esc(p.description)+'</p>'+summary+'<section class="pattern-graph-section"><h3>Connections</h3><p>Tap a memory to open it. Four of '+p.amount+' shown.</p>'+v65PatternGraph(p)+'</section><section class="pattern-section"><h3>All supporting memories ('+p.amount+')</h3><div class="pattern-evidence-list">'+rows+'</div></section><p class="pattern-footnote">This describes what was saved, not your personality or activity outside Recall. Based on synthetic sample records.</p></div>','v65pattern');
 const back=modal.querySelector('.inline-back');if(back){back.innerHTML=ic('left')+'<span>Patterns</span>';back.setAttribute('aria-label','Back to patterns')}if(v62Compact())modal.scrollIntoView({block:'start',behavior:'instant'});
}
const v65BaseResults=renderResults;
renderResults=function(){if(view==='patterns'){v65PatternRender();return}v65BaseResults()};
navButtons=function(){return '<button data-nav="today" class="'+(view==='today'?'active':'')+'">'+ic('today')+'Today</button><button data-nav="search" class="'+(view==='search'?'active':'')+'">'+ic('search')+'Search</button><button data-nav="patterns" class="'+(view==='patterns'?'active':'')+'">'+ic('patterns')+'Patterns</button>'};
function v65Click(b){if(b.dataset.v65==='patternOpen'){v65PatternOpen(b.dataset.key);return true}return false}

document.addEventListener('click',async e=>{
 let b=e.target.closest('button');if(!b)return;let D=b.dataset,a=D.act;if(v65Click(b))return;if(v63Click(b))return;if(v62Click(b))return;if(v6Click(b))return;if(v4Click(b))return;if(v3Click(b))return;
 if(D.ask){askMemory(D.ask);return;}if(D.guide){if(D.guide==='quick'){quickAccess();return;}visualExample=null;fuzzy=false;openGuide(D.guide);return;}if(D.platform){platform=D.platform;device='All';signin=false;v3PullOnOpen();render();return;}
 if(D.nav){view=D.nav;guide=view==='today'?'day':view==='patterns'?'patterns':'find';if(view!=='search'){query='';visualExample=null;}render();if(view==='search')document.getElementById('searchInput')?.focus();return;}
 if(D.layout){layout=D.layout;activeRail=8;renderResults();return;}if(D.device){device=D.device;activeRail=8;renderResults();return;}if(D.item){v62OpenItem(b,+D.item);return;}
 if(D.hour){jumpHour(+D.hour);return;}if(D.moment){layout='timeline';renderResults();jumpHour(D.moment==='Morning'?6:D.moment==='Afternoon'?12:18);return;}
 if(D.filtertype){typeFilter=D.filtertype;renderResults();return;}if(D.type){modalType=D.type;voiceRecording=false;captureRender();return;}if(D.sharetype){share(D.sharetype,shareStage);return;}
 if(D.settingstab){settingsTab=D.settingstab;settingsRender();return;}if(D.linkdevice){manageDevice(D.linkdevice);return;}if(D.unlink){unlinked.add(D.unlink);toast('Demo device unlinked');settings('devices');return;}if(D.theme){theme=D.theme;applyTheme();settings('appearance');return;}if(D.preflayout){layout=D.preflayout;render();settings('appearance');return;}
 if(D.query){closeModal();signin=false;view='search';query=D.query;device='All';typeFilter='all';timeframe='all';guide='find';render();return;}
 if(D.caldelta!==undefined){day=+D.caldelta;activeRail=8;closeModal();renderResults();return;}
 if(D.reminddone){let r=reminders.find(x=>x.item===+D.reminddone&&!x.done);if(r)r.done=true;render();reminderList();return;}
 if(D.restoreid){let x=data.find(x=>x.id===+D.restoreid);if(x)x.deleted=false;deleted=deleted.filter(id=>id!==+D.restoreid);render();settings('privacy');toast('Demo memory restored');return;}
 switch(a){
 case'capture':capture();break;case'close':closeModal();break;case'settings':settings('overview');break;case'sync':settings('sync');break;case'shareOpen':share(shareKind,'sheet');break;case'shareSave':targetGid=0;saveNew(demoCapture(shareKind));break;case'save':captureCommit();break;case'prev':day--;activeRail=8;renderResults();break;case'next':day++;activeRail=8;renderResults();break;case'today':day=0;renderResults();break;case'calendar':calendar();break;case'prevMonth':calMonth.setMonth(calMonth.getMonth()-1);calendarRender();break;case'nextMonth':calMonth.setMonth(calMonth.getMonth()+1);calendarRender();break;case'calToday':day=0;closeModal();renderResults();break;case'resetfilter':device='All';renderResults();break;case'resetsearch':v3ResetSearch();break;case'searchhelp':searchHelp();break;case'v3SearchTools':searchTools();break;case'v3Packs':packsScreen();break;case'v3Sources':sourcesScreen();break;case'v3Dictionary':dictionaryScreen();break;case'askMemory':askMemory();break;case'reminderForm':reminderForm(+D.id);break;case'saveReminder':createReminder();break;case'reminders':reminderList();break;case'suggestReminder':reminderForm(3);break;case'toggleOffline':changeOffline();break;case'backDevices':settings('devices');break;case'webLogin':closeModal();openGuide('login');break;case'demologin':signin=false;view='today';layout='glance';day=0;device='All';query='';guide='day';render();toast('Signed into demo library');break;
 case'copyMemory':{let x=data.find(z=>z.id===detailId);try{await navigator.clipboard.writeText(x?.url||x?.text||'');toast('Copied sample content')}catch{toast('Clipboard unavailable in this preview')}break}
 case'deleteAsk':showModal(modalHeading('Remove this memory?')+'<p class="detail-text">Remove this capture from the demo timeline. You can restore it from Recently removed in Settings.</p>'+footerButtons('deleteConfirm','Remove'),'delete');break;
 case'deleteConfirm':{let x=data.find(z=>z.id===detailId);if(x){x.deleted=true;deleted.push(x.id);reminders.filter(r=>r.item===x.id).forEach(r=>r.done=true);}closeModal();render();toast('Memory removed from demo');break}
 case'trash':showModal(modalHeading('Recently removed')+(deleted.length?deleted.map(id=>{let x=data.find(z=>z.id===id);return '<div class="reminder-item"><div><b>'+esc(x.title)+'</b><small>Demo item</small></div><button data-restoreid="'+id+'">Restore</button></div>'}).join(''):'<div class="empty">No removed memories.</div>')+'<div class="modal-actions"><button class="secondary" data-act="close">Done</button></div>','trash');break;
 case'export':exportData();break;
 case'restoreAsk':showModal(modalHeading('Restore sample library')+'<p class="detail-text">Reset this prototype to the initial shared dataset. Demo-only additions and reminders in this browser session will be cleared. No actual files or accounts are affected.</p>'+footerButtons('restoreConfirm','Reset demo'),'restore');break;
 case'restoreConfirm':packs=[];memoryNotes={};temporary={};sessionPlans={};decisionLog={};sourcePrefs={};dictionary={ux:'design'};visualExample=null;fuzzy=false;data.length=0;data.push(...JSON.parse(JSON.stringify(activeAccount==='personal'?seed:secondSeed)));reminders=[];deleted=[];offlineDevices.clear();unlinked.clear();view='today';layout='glance';day=0;query='';device='All';closeModal();render();toast('Sample library restored');break;
 case'accountInfo':showModal(modalHeading('One account, one library')+notice('Each person has an independent memory library. Signing into another account does not expose this account’s memories. Secure device authorization and recovery are engineering gates.')+'<div class="modal-actions"><button class="secondary" data-act="close">Done</button></div>','info');break;
 case'storageInfo':showModal(modalHeading('Your originals')+notice('Photos, screenshots and other explicitly captured files are kept as originals. Video and web links are references unless the user deliberately chooses to archive a copy.')+'<p class="hint">A storage limit, if needed, must never silently delete an unsynced original.</p><div class="modal-actions"><button class="secondary" data-act="close">Done</button></div>','info');break;
 }
});
overlay.addEventListener('click',e=>{if(e.target===overlay)closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!overlay.hidden){closeModal();return;}if(inlinePage){if(inlinePage.classList.contains('v62-focused')&&inlinePage.dataset.v62back==='memory'){detail(detailId,{mode:'overview',back:'root'});return}if(inlinePage.classList.contains('v62-overview')||inlinePage.classList.contains('v62-focused')){if(inlinePage.dataset.v62back==='inline')v4Back();else v62ReturnRoot();return}v4Back();return;}}if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();document.getElementById('searchInput')?.focus()}if(e.key==='Tab'&&!overlay.hidden){const ctr=[...modal.querySelectorAll('button,textarea,input,select')];if(e.shiftKey&&document.activeElement===ctr[0]){e.preventDefault();ctr.at(-1)?.focus()}else if(!e.shiftKey&&document.activeElement===ctr.at(-1)){e.preventDefault();ctr[0]?.focus()}}});
applyTheme();render();v64Normalize();
})();
