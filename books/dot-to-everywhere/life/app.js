/* Dot to Everywhere · Life | Real Sparks */
(()=>{
'use strict';
const $=id=>document.getElementById(id), A=window.LifeArt,T=window.LIFE_TEXT;
const icons={
ride:'<path d="M10 15c-2-2-3-2-6-2 2-3 3-4 6-4 3-5 7-6 11-6 0 5-2 9-6 11 0 3-1 5-4 6 0-3 0-4-1-5Z"/><circle cx="15.7" cy="8" r="1.5"/><path d="m7 16-4 4m5-1-2 3"/>',
grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
music:'<path d="M8 17V6l12-3v12M8 10l12-3"/><ellipse cx="5" cy="17.5" rx="3" ry="2.7"/><ellipse cx="17" cy="15.5" rx="3" ry="2.7"/>',
expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
help:'<path d="M8 8a4 4 0 1 1 6 3c-2 1-2 1-2 3m0 4v.3"/><circle cx="12" cy="12" r="10"/>',
play:'<path d="M7 4v16l13-8Z" fill="currentColor"/>',pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',stop:'<rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor"/>',
ruler:'<path d="M2 16 16 2l6 6L8 22 2 16Zm4-4 3 3m1-7 2 2m2-6 3 3"/>',
sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8c2.5 2 2.5 6 0 8m3-11a10 10 0 0 1 0 14"/>',
compare:'<circle cx="14" cy="10" r="7"/><circle cx="6" cy="16" r="4" fill="#123835"/>',
paw:'<g fill="currentColor" stroke="none"><ellipse cx="4" cy="10" rx="2.5" ry="3.3"/><ellipse cx="20" cy="10" rx="2.5" ry="3.3"/><ellipse cx="9" cy="5.4" rx="2.4" ry="3.3"/><ellipse cx="15" cy="5.4" rx="2.4" ry="3.3"/><path d="M5 16q7-12 14 0c2 5-2 6-4 5q-3-1-6 0c-3 1-6-1-4-5"/></g>',
lens:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M10 7v6M7 10h6"/>',
replay:'<path d="M4 9a8.5 8.5 0 1 1 0 7M4 3v6h6"/>',left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',close:'<path d="m6 6 12 12m0-12L6 18"/>',minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14M12 5v14"/>'};
function icon(el,key){el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round">'+icons[key]+'</svg>'}
document.querySelectorAll('[data-i]').forEach(el=>icon(el,el.dataset.i));
const pages=window.SPECIMENS,home=14, path=n=>'/wonderzoom-life/play/art/'+n+'.webp',p=n=>pages[n-1], clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const key='wonderzoom.life.place.v1',voiceKey='wonderzoom.life.ride.voice';
const load=k=>{try{return localStorage.getItem(k)}catch{}},store=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const isStop=n=>Number.isInteger(n)&&n>=1&&n<=35;
function recall(){
 try{let q=JSON.parse(load(key));if(!q||!isStop(q.n))return null;
 if(!isStop(q.old)||q.old===q.n)q.old=null;
 if(!Number.isFinite(q.turn))q.turn=1;
 if(!q.ride||!['tiny','wild'].includes(q.ride.route)||!Number.isFinite(q.ride.position))q.ride=null;
 return (q.n!==14||q.old||q.ride)?q:null
 }catch{return null}
}
const chapter=['Too small to see','Little neighbors','The museum at dusk','Giants on the move','The great hall','Living forests'];
let n=home,old=null,pending=recall(),turn=1,started=null,manual=false,dirty=true,boxes=[],sampleSites=[],points=0,saved='',ride=null,mapMode=false;
// Ordinary turns to the smallest animal end in a close view. A comparison
// the reader chose, replayed or scrubbed stays on the common scale.
let waterPartner=2,focusAt=null,approach=null;
const state=()=>({n,old,holdPair:n===1&&!!old&&focusAt===null,turn:manual?turn:1,ride:ride?{route:ride.route,position:ride.position}:null});
function save(){
 if(pending){pending=null;$('resume').hidden=true;$('chapter').hidden=false;fitTitle()}
 const s=JSON.stringify(state());if(s!==saved){store(key,s);saved=s}
}
let voice=new Audio(),playing='',serial=0;
function labelSound(){
 const speaking=playing==='fact';
 $('listen').lastElementChild.textContent=speaking?'Stop':'Read to me';
 icon($('listen').firstElementChild,speaking?'stop':'sound');
 icon($('extraListen').firstElementChild,playing==='extra'?'stop':'sound');
 $('extraListen').setAttribute('aria-label',playing==='extra'?'Stop reading':'Read second story');
 $('effects').setAttribute('aria-pressed',String(Sound.enabled));$('effects').title=Sound.enabled?'Turn effects off':'Turn effects on'
}
function silence(){
 serial++;voice.pause();voice.onended=null;voice.onerror=null;playing='';Sound.duck(false);labelSound()
}
function speak(kind,file,offset=0){
 const was=playing;silence();if(was===kind&&kind!=='ride')return;
 const ticket=serial;playing=kind;labelSound();Sound.duck(true);
 Sound.ambient();voice.src=Sound.asset(file+'.mp3');if(offset>0)try{voice.currentTime=offset}catch{}
 voice.onended=voice.onerror=()=>{if(serial===ticket)silence()};
 Sound.ambient();voice.play().catch(()=>{if(serial===ticket)silence()})
}
$('listen').onclick=()=>speak('fact','audio/'+n);
$('extraListen').onclick=()=>speak('extra','audio/'+n+'-extra');
$('effects').onclick=()=>{Sound.toggle();labelSound()};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}};
if(!document.fullscreenEnabled)$('full').hidden=true;
const useFile=location.protocol==='file:';
if(useFile)document.querySelectorAll('a[href$="/"]').forEach(el=>{if(el.protocol==='file:')el.href+='index.html'});
function progress(id,v){
 const r=$(id);r.value=v;
 r.style.setProperty('--p',100*(r.value-r.min)/(r.max-r.min)+'%')
}
function fitTitle(){
 const title=$('name'),story=$('story');title.style.removeProperty('--fs');
 let s=parseFloat(getComputedStyle(title).fontSize);
 const isColumn=getComputedStyle($('scene')).gridRowStart==='1',space=$('story').parentElement.clientHeight;
 const limit=isColumn?space*.49:space*.95;
 while(s>19&&(title.scrollWidth>title.clientWidth+1||story.offsetHeight>limit||title.offsetHeight>s*(isColumn?1.28:2.55))){
  s-=1;title.style.setProperty('--fs',s+'px')
 }
}
function rail(){
 const el=$('rail'),w=el.clientWidth;
 let gap=innerWidth<500?6:clamp(w*.014,7,15),diam=clamp(Math.min(innerHeight*.078,innerWidth*.073),40,86);
 let count=clamp(Math.floor((w-5+gap)/(diam+gap)),3,11);
 if(count%2===0)count--;
 if(count===3&&w>=208)count=5;
 diam=Math.min(diam,(w-6+gap)/count-gap);
 const a=clamp(n-Math.floor(count/2),1,36-count);
 el.style.setProperty('--space',gap+'px');el.style.setProperty('--thumb',diam+'px');
 el.replaceChildren();
 for(let i=a;i<a+count;i++){
  let b=card(i,false);b.onclick=()=>i===n?openDetail():go(i,n);el.appendChild(b)
 }
}
function card(i,withLabel=true){
 const v=p(i),e=document.createElement('button'),img=document.createElement('img');
 img.alt='';img.dataset.stop=i;img.src=v.thumb||path(i);img.draggable=false;e.appendChild(img);
 if(withLabel)e.appendChild(document.createTextNode(v.short));
 e.title=v.full;e.setAttribute('aria-label',v.full);e.classList.toggle('chosen',i===n);
 if(!withLabel&&i===n)e.setAttribute('aria-current','page');return e
}
function sceneControls(v){
 $('sceneTools').hidden=!!old;$('pairTools').hidden=!old;
 $('predict').hidden=!(n===1||n===14||n===28||n>=34);
 $('predict').lastElementChild.textContent=n===1?'See both':n<34?'How many cats?':mapMode?'See picture':'Explore map';
 icon($('predict').firstElementChild,n===1?'compare':n>=34?'grid':'paw');
 $('look').setAttribute('aria-label','Look closer at '+v.full);
 $('art').setAttribute('aria-label',(old?'Compare '+p(old).short+' with ':mapMode?'Explore the map for ':'Look closer at ')+v.full);
 $('solo').lastElementChild.textContent=n>=34?'Explore map':'Just one';
 if(old){$('ratio').textContent=A.caption(p(old),v);$('replay').hidden=reduced.matches;progress('turn',turn*1000)}
}
function display(){
 window.DotReader?.change();
 const v=p(n),cover=n===14&&!old;
 $('book').classList.toggle('cover',cover);
 $('room').style.backgroundImage='url(/wonderzoom-life/play/art/'+v.bg+'.webp)';
 $('chapter').textContent=(n===14?'':String(n).padStart(2,'0')+' · ')+chapter[v.chapter];
 $('name').textContent=v.title;$('measure').title=v.full;
 $('amount').textContent=v.size;$('kind').textContent=v.dim;
 $('fact').textContent=v.fact;$('prev').disabled=n===1;$('next').disabled=n===35;
 sceneControls(v);
 $('resume').hidden=!pending;$('chapter').hidden=!!pending;
 if(pending)$('resume').lastElementChild.textContent='Continue · '+(pending.ride?'Zoom ride':p(pending.n).short);
 rail();fitTitle();dirty=true;draw(performance.now())
}
function go(next,prior=n,at=null,quiet=false,holdPair=false){
 if(!isStop(next))return;
 const from=n;silence();Sound.stop();
 old=isStop(prior)&&prior!==next?prior:null;n=next;points=0;mapMode=n>=34&&!old;
 focusAt=null;approach=null;
 if(n===1){
   waterPartner=old||(from===1?waterPartner:2);
   if(old&&!holdPair){
     if(reduced.matches||at===1)old=null;
     else if(at===null)focusAt=performance.now()+2450
   }
 }
 turn=old?(at===null?(reduced.matches?1:0):clamp(at,0,1)):1;
 manual=at!==null;started=!manual&&turn<1?performance.now():null;
 pending=null;display();save();if(!quiet)Sound.page(p(n),n>=from?1:-1)
}
$('resume').onclick=()=>{
 if(!pending)return;
 const s=pending;
 go(s.n,s.old,s.turn,true,s.holdPair);
 if(s.ride)startRide(s.ride.route,s.ride.position,false)
};
$('home').onclick=()=>go(14,null);
$('prev').onclick=()=>go(n-1);$('next').onclick=()=>go(n+1);
$('solo').onclick=()=>go(n,null,1,true);
$('replay').onclick=()=>{focusAt=null;manual=false;started=performance.now();turn=0;Sound.page(p(n),n>old?1:-1);dirty=true;save()};
function setTurn(){
 if(!old)return;
 focusAt=null;started=null;manual=true;turn=+$('turn').value/1000;progress('turn',turn*1000);dirty=true;save();draw(performance.now())
}
$('turn').onpointerdown=()=>{focusAt=null;started=null;manual=true};
$('turn').oninput=$('turn').onchange=$('turn').onpointerup=setTurn;
$('predict').onclick=()=>{
 if(n===1){go(1,waterPartner,null,false,true);return}
 if(n>=34){mapMode=!mapMode;points=0;display();Sound.cue('map');return}
 silence();Sound.stop();window.predictOpen('life',()=>go(28,14))
};
let tapStart=null;
function artAction(x,y){
 if(old){
   let hit=boxes.find(b=>Math.abs(x-b.x)<b.w/2&&Math.abs(y-b.y)<b.h/2);
   if(hit&&hit.p.n!==n){go(hit.p.n,n);return}
   if(n>=34){go(n,null);return}
 }else if(n===35&&mapMode&&sampleSites.length){
   let i=sampleSites.findIndex(q=>Math.hypot(x-q[0],y-q[1])<47);
   if(i>=0){points|=1<<i;Sound.cue(points===3?'map':'pop');dirty=true;return}
 }
 openDetail()
}
$('art').onpointerdown=e=>{tapStart=[e.clientX,e.clientY];$('art').setPointerCapture(e.pointerId)};
$('art').onpointercancel=()=>tapStart=null;
$('art').onpointerup=e=>{
 if(!tapStart)return;
 let dx=e.clientX-tapStart[0],dy=e.clientY-tapStart[1];tapStart=null;
 if(Math.abs(dx)>46&&Math.abs(dy)<Math.abs(dx)*.75){go(n+(dx<0?1:-1));return}
 const r=$('art').getBoundingClientRect();artAction(e.clientX-r.x,e.clientY-r.y)
};
$('art').onkeydown=e=>{
 if(n===35&&mapMode&&['a','b'].includes(e.key.toLowerCase())){points|=e.key.toLowerCase()==='a'?1:2;dirty=true;Sound.cue(points===3?'map':'pop')}
 if(e.key==='Enter'||e.key===' '){e.preventDefault();openDetail()}
};
function open(id){
 silence();Sound.stop();Sound.cue('pop',{volume:.33});$(id).showModal()
}
for(const dialog of document.querySelectorAll('dialog')){
 dialog.querySelector('.close').onclick=()=>leave(dialog);
 dialog.oncancel=e=>{e.preventDefault();leave(dialog)}
}
function leave(dialog){
 if(dialog===$('ride')&&ride)endRide();
 silence();Sound.stop();dialog.close();dirty=true
}
let zoom=1,panX=0,panY=0,pts=new Map(),drag=null;
function closeup(){
 const s=A.sizeCanvas($('detailCanvas'));if(!s)return;
 const v=p(n),[a,b]=A.dimensions(v),L=A.fit(v,s.w*.92-(v.vertical?17:0),s.h*.88-(v.vertical||n>=34?0:15))*zoom;
 let maxX=Math.max(0,(a*L-s.w*.94)/2),maxY=Math.max(0,(b*L-s.h*.9)/2);
 panX=clamp(panX,-maxX,maxX);panY=clamp(panY,-maxY,maxY);
 A.single(s,v,{z:zoom,x:panX,y:panY,detail:true});progress('zoom',zoom*100);
 $('minus').disabled=zoom<=1;$('plus').disabled=zoom>=5
}
function zoomTo(z){zoom=clamp(z,1,5);closeup()}
function openDetail(){
 open('detail');$('extraTitle').textContent=p(n).full;$('extra').textContent=p(n).extra;
 pts.clear();drag=null;panX=panY=0;zoomTo(1)
}
$('look').onclick=openDetail;
$('zoom').oninput=()=>zoomTo(+$('zoom').value/100);
$('plus').onclick=()=>zoomTo(zoom+.65);$('minus').onclick=()=>zoomTo(zoom-.65);
const lens=$('detailCanvas');
function gap(){let [a,b]=pts.values();return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
lens.onpointerdown=e=>{
 pts.set(e.pointerId,{x:e.clientX,y:e.clientY});lens.setPointerCapture(e.pointerId);
 drag={x:e.clientX,y:e.clientY,left:panX,top:panY,moved:pts.size>1,gap:pts.size>1?gap():0,z:zoom}
};
lens.onpointermove=e=>{
 if(!pts.has(e.pointerId)||!drag)return;
 pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pts.size===2){zoomTo(drag.z*gap()/drag.gap);return}
 let x=e.clientX-drag.x,y=e.clientY-drag.y;if(Math.hypot(x,y)>4)drag.moved=true;
 panX=drag.left+x;panY=drag.top+y;closeup()
};
lens.onpointerup=e=>{if(drag&&!drag.moved)zoomTo(zoom>1?1:2.2);pts.delete(e.pointerId);drag=null};
lens.onpointercancel=e=>{drag=null;pts.delete(e.pointerId)};
lens.onwheel=e=>{e.preventDefault();zoomTo(zoom-e.deltaY*.005)};
lens.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();zoomTo(zoom>1?1:2)}};
let gridPage=0,choice=null,activeEnd=1,pageSize=12;
function renderGallery(){
 const panel=$('grid'),isPair=!!choice;
 if(isPair){
  $('pickA').textContent=p(choice[0]).short;$('pickB').textContent=p(choice[1]).short;
  $('pickA').setAttribute('aria-pressed',activeEnd===0);$('pickB').setAttribute('aria-pressed',activeEnd===1)
 }
 const compact=innerWidth<=540,land=innerHeight<510&&innerWidth>innerHeight;
 const cols=innerWidth<370?2:compact?3:innerWidth>700?5:4,rows=land?2:3;
 pageSize=cols*rows;gridPage=clamp(gridPage,0,Math.ceil(35/pageSize)-1);
 panel.style.setProperty('--cols',cols);panel.style.setProperty('--rows',rows);
 $('gridNum').textContent=(gridPage+1)+' / '+Math.ceil(35/pageSize);
 $('backGrid').disabled=gridPage===0;$('nextGrid').disabled=(gridPage+1)*pageSize>=35;
 panel.replaceChildren();
 for(let i=gridPage*pageSize+1;i<=Math.min(35,(gridPage+1)*pageSize);i++){
   let el=card(i);
   if(isPair){el.classList.toggle('chosen',choice.includes(i));el.disabled=choice[1-activeEnd]===i}
   el.onclick=()=>{
     if(isPair){choice[activeEnd]=i;activeEnd=1-activeEnd;renderGallery();Sound.cue('pop');return}
     leave($('gallery'));go(i,n)
   };
   panel.append(el)
 }
}
function gallery(pair=false){
 choice=pair?[n,old||(n===1?waterPartner:n===14?28:14)]:null;activeEnd=1;
 $('galleryTitle').textContent=choice?'Pick two':'All 35 stops';
 $('picks').hidden=$('showPair').hidden=!choice;
 gridPage=0;open('gallery');renderGallery();gridPage=Math.floor((n-1)/pageSize);renderGallery()
}
$('pickA').onclick=()=>{activeEnd=0;renderGallery()};$('pickB').onclick=()=>{activeEnd=1;renderGallery()};
$('all').onclick=()=>gallery(false);$('compare').onclick=()=>gallery(true);
$('nextGrid').onclick=()=>{gridPage++;renderGallery()};$('backGrid').onclick=()=>{gridPage--;renderGallery()};
$('showPair').onclick=()=>{leave($('gallery'));go(choice[1],choice[0],null,false,true)};
const tips=[
 ['Meet Dot','Tap Dot for a question. Choose Hear it to listen. Follow Dot takes you to another stop. Tap Dot again to go back to the story. The open book icon takes you to the shelf.'],
 ['Start with the cat','Move with the arrows, swipe, or choose a picture below. Tap the big picture to see a second story. Pinch to zoom. Tap Life to return to the cat.'],
 ['Compare two stops','Select a name, then choose its replacement. Read the line for each picture. Slide Dot to rewind a comparison. Tap Just one to explore the new stop.'],
 ['Which way?','Go tinier to visit a water bear. Go wilder to find a hidden giant. Drag the ride slider to pause anywhere. Visit takes you to that page.'],
 ['Sound and memory','Use Read to me for the voice, and the music note for sound effects. Your last page or ride stays in this browser if storage is available. Look for Continue when you return.'],
 ['For grown-ups','These illustrations show specific examples. The marked distances set the scale. A ring locates tiny subjects. A striped gap marks a partial unit in the guessing game. Forest maps show the idea of a span, not exact boundaries.']
];
let tip=0;
function showTip(){
 $('guide').innerHTML='<strong>'+tips[tip][0]+'</strong>'+tips[tip][1];
 $('gPrev').disabled=tip===0;$('gNext').disabled=tip===tips.length-1;$('gNum').textContent=tip+1+' / '+tips.length
}
$('help').onclick=()=>{tip=0;showTip();open('info')};
$('gNext').onclick=()=>{tip++;showTip()};$('gPrev').onclick=()=>{tip--;showTip()};
$('guideHome').onclick=()=>{leave($('info'));go(14,null)};
/* A continuous clock for each ride. Clips are local and voice is optional. */
let rideTalk=load(voiceKey)!=='off',lastPersist=0;
const travelLength=2.7;
function startRide(route='wild',position=0,live=true){
 if(!$('ride').open)open('ride');
 silence();Sound.stop();let elapsed=0;
 const steps=T[route].map((v,i)=>{
  const segment={...v,begin:elapsed,stop:elapsed+v.duration+.4};
  elapsed=segment.stop+(i===T[route].length-1?0:travelLength);
  return segment
 });
 ride={route,steps,length:elapsed,position:clamp(position,0,1),playing:live,stamp:performance.now(),voiceId:-1,scene:-1,cur:steps[0].n};
 $('tiny').setAttribute('aria-pressed',route==='tiny');$('wild').setAttribute('aria-pressed',route==='wild');
 rideControls();rideFrame(ride.stamp);save()
}
function rideControls(){
 $('play').setAttribute('aria-label',ride.playing?'Pause ride':ride.position>=1?'Replay ride':'Play ride');
 icon($('play').firstElementChild,ride.playing?'pause':ride.position>=1?'replay':'play');
 $('talk').setAttribute('aria-pressed',String(rideTalk))
}
function endRide(){
 const v=ride.position;ride=null;
 if(v>=1)save()
}
function pauseRide(){
 if(!ride)return;
 ride.playing=false;ride.voiceId=-1;silence();Sound.stop();rideControls();save()
}
function rideFrame(ts){
 const r=ride;if(!r)return;
 if(r.playing){r.position=clamp(r.position+(ts-r.stamp)/1000/r.length,0,1);r.stamp=ts}
 let time=r.position*r.length;
 let idx=0;while(idx<r.steps.length-1&&time>=r.steps[idx+1].begin)idx++;
 const s=r.steps[idx],a=p(s.n),next=r.steps[idx+1],b=next&&p(next.n);
 const moving=b&&time>=s.stop,progression=moving?(time-s.stop)/travelLength:0;
 const mode=idx*2+(moving?1:0);
 if(r.scene!==mode){
   r.scene=mode;r.voiceId=-1;silence();
   $('stopName').textContent=moving?a.short+'  /  '+b.short:a.title;
   $('narration').textContent=moving?A.caption(a,b):s.text;
   $('ride').style.setProperty('--back','url(/wonderzoom-life/play/art/'+a.bg+'.webp)');
   if(r.playing){if(moving)Sound.cue(a.mm>b.mm?'small':'big',{volume:.46});else Sound.arrive(a,true)}
 }
 if(!moving&&r.playing&&rideTalk&&r.voiceId!==idx&&time-s.begin<s.duration-.12){
   r.voiceId=idx;speak('ride','ride/'+r.route+'-'+a.n,Math.max(0,time-s.begin))
 }
 r.cur=moving&&progression>.5?b.n:a.n;
 const z=A.sizeCanvas($('travel'));
 if(z){
   if(moving)A.pair(z,a,b,reduced.matches?1:Math.min(progression*1.45,1),ts/1000);
   else A.single(z,a,{t:ts/1000,map:a.n>=34,points:3})
 }
 progress('scrub',Math.round(r.position*10000));
 if(r.position>=1&&r.playing)pauseRide();
 if(r.playing&&ts-lastPersist>700){save();lastPersist=ts}
}
$('rides').onclick=()=>startRide(n<14?'tiny':'wild');
$('tiny').onclick=()=>startRide('tiny');$('wild').onclick=()=>startRide('wild');
$('talk').onclick=()=>{rideTalk=!rideTalk;store(voiceKey,rideTalk?'on':'off');silence();ride.voiceId=-1;rideControls();rideFrame(performance.now())};
$('play').onclick=()=>{
 if(ride.playing){pauseRide();return}
 if(ride.position>=1){startRide(ride.route);return}
 ride.playing=true;ride.stamp=performance.now();rideControls();rideFrame(ride.stamp)
};
$('scrub').onpointerdown=pauseRide;
$('scrub').oninput=$('scrub').onchange=()=>{
 pauseRide();ride.position=+$('scrub').value/10000;rideFrame(performance.now());save()
};
$('visit').onclick=()=>{let number=ride.cur;leave($('ride'));go(number,null)};
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.target.matches('input,select,textarea'))return;
 if(document.querySelector('dialog[open]'))return;
 if(e.key==='ArrowLeft')go(n-1);
 if(e.key==='ArrowRight')go(n+1);
 if(e.key==='Home')go(14,null)
});
function focusWaterBear(ts){
 const art=$('art');
 const g=A.geometry(art.clientWidth,art.clientHeight,p(old),p(1),1);
 approach=reduced.matches?null:{x:g.S,y:g.y,L:g.small,start:ts};
 // Keep the voice playing and Dot's question open through the camera move.
 old=null;focusAt=null;sceneControls(p(1));dirty=true;save()
}
function draw(t){
 const screen=A.sizeCanvas($('art'));if(!screen)return;boxes=[];sampleSites=[];
 if(old)boxes=A.pair(screen,p(old),p(n),turn,t/1000);
 else if(n!==14)sampleSites=A.single(screen,p(n),{t:t/1000,points,map:mapMode,approach});
 if(approach&&t-approach.start>=650)approach=null;
 dirty=!!approach
}
function motes(t){
 const s=A.sizeCanvas($('dust'));if(!s)return;
 const {c,w,h}=s;
 for(let i=0;i<Math.min(74,w*.067);i++){
  const x=w*(.5+.48*Math.sin(i*16.244)+.02*Math.sin(t*.00016+i));
  const y=h*(.5+.44*Math.cos(i*34.27)+.047*Math.cos(t*.00023+i));
  const radius=.55+(i%5)*.32;
  c.globalAlpha=(.27+.24*Math.sin(i*1.6+t*.001))*Math.min(1,x/w*1.7);
  c.fillStyle=i%4===0?'#b0f5ff':'#ffdb85';c.beginPath();c.arc(x,y,radius,0,Math.PI*2);c.fill()
 }
 c.globalAlpha=1
}
let last=0,prevDust=0;
function tick(ts){
 if(!document.hidden&&ts-last>16){
  if(ride){
   if(ride.playing||dirty){rideFrame(ts);dirty=false}
  }else{
   if(started!==null){
     turn=clamp((ts-started)/(focusAt===null?2300:1550),0,1);if(turn>=1)started=null;
     progress('turn',turn*1000);dirty=true
   }
   if(focusAt!==null&&ts>=focusAt&&turn===1){
     if($('pairTools').contains(document.activeElement))focusAt=null;
     else focusWaterBear(ts)
   }
   if(dirty||(!reduced.matches&&mapMode&&ts-last>25))draw(ts);
   if(!reduced.matches&&ts-prevDust>48){motes(ts);prevDust=ts}
  }
  last=ts
 }
 requestAnimationFrame(tick)
}
function layout(){
 fitTitle();rail();dirty=true;
 if($('gallery').open)renderGallery();
 if($('detail').open)closeup();
 if(ride)rideFrame(performance.now());else draw(performance.now());
 motes(performance.now())
}
function suspend(){silence();if(ride)pauseRide();else if(!pending)save()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else layout()});
window.addEventListener('pagehide',suspend);
window.addEventListener('resize',layout);
window.addEventListener('pageshow',layout);
for(let v of pages){
 Object.assign(v,T.pages[v.n-1]);
 v.img=new Image();v.img.onload=()=>{
   if(v.n>=31&&v.n<=34){
     try{
       v.layer=A.treeLayer(v);
       const thumb=document.createElement('canvas'),scale=180/Math.max(v.layer.width,v.layer.height);
       thumb.width=Math.round(v.layer.width*scale);thumb.height=Math.round(v.layer.height*scale);
       thumb.getContext('2d').drawImage(v.layer,0,0,thumb.width,thumb.height);
       v.thumb=thumb.toDataURL();
       document.querySelectorAll('img[data-stop="'+v.n+'"]').forEach(el=>el.src=v.thumb)
     }catch(e){if(e.name!=='SecurityError')throw e} // Local file previews can prohibit canvas readback.
   }
   dirty=true;if($('detail').open&&n===v.n)closeup()
 };v.img.src=path(v.n)
}
window.Life={state,goto:go,layout,silence};
display();labelSound();requestAnimationFrame(tick);
document.fonts.ready.then(layout);
if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{dirty=true}).observe($('view'));
})();
