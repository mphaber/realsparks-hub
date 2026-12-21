(()=>{
'use strict';
const $=s=>document.getElementById(s);
const icons={
 jet:'M21 3c1 1-.5 4-2 5.5l-3 3 2 8-2 2-4-6-4.5 3.4.3 2.5-1.6 1-1.5-3.2L1.6 18l1-1.7 2.5.3L8.5 12l-6-4 2-2 8 2 3-3C17 3.5 20 2 21 3Z',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5Q17 3 12 6v15M5 9q2-.6 4 .3m6 0q2-.9 4-.3',
 arrow:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',
 chevron:'m9 5 7 7-7 7',down:'M12 3v18m-7-7 7 7 7-7',up:'M12 21V3m-7 7 7-7 7 7',
 grid:'M5 3h4q1.5 0 1.5 1.5v4q0 1.5-1.5 1.5H5q-2 0-2-1.5v-4Q3 3 5 3Zm10 0h4q2 0 2 1.5v4q0 1.5-2 1.5h-4q-1.5 0-1.5-1.5v-4Q13.5 3 15 3ZM5 14h4q1.5 0 1.5 1.5v4Q10.5 21 9 21H5q-2 0-2-1.5v-4Q3 14 5 14Zm10 0h4q2 0 2 1.5v4q0 1.5-2 1.5h-4q-1.5 0-1.5-1.5v-4q0-1.5 1.5-1.5Z',
 full:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9.2 9c0-4.1 6.2-4.2 6.2 0 0 2.8-3.4 2.5-3.4 5m0 3v.35',
 speaker:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q6 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3Zm13 1 5 5m0-5-5 5',
 sound:'M8 18V6l12-3v13M8 10l12-3M8 18c0 4-6 4-6 1s6-4 6-1Zm12-2c0 4-6 4-6 1s6-4 6-1Z',
 off:'M8 18v-6m3-7 9-2v11M13 9l7-2M8 18c0 4-6 4-6 1s6-4 6-1ZM15 16q-2 4 3 3M3 3l18 18',
 pause:'M8 5v14M16 5v14',play:'M6 4v16l14-8z',rewind:'M11 5v14l-9-7zM21 5v14l-9-7z',replay:'M4 4v6h6M4 10a8.5 8.5 0 1 1 1 7',
 home:'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
 rocket:'M8 12C11 5 16 2 22 2c0 6-3 11-10 14ZM8 12l-5-1q2-5 8-4m1 9 1 5q5-2 4-8M6 15q-3 1-3 6 5 0 6-3m7-10a1.3 1.3 0 1 1-.1 0',
 ruler:'M2 16 16 2l6 6L8 22Zm3-3 2 2m1-5 3 3m0-6 2 2m1-5 3 3',
 wave:'M1 7q3 3 6 0t6 0q3 3 6 0t4-1M1 12q3 3 6 0t6 0q3 3 6 0t4-1M1 17q3 3 6 0t6 0q3 3 6 0t4-1',
 rock:'M2 19 9 5l4 7 3-4 6 11ZM7 10l2 2 2-2',
 compare:'M10.6 15.5a7.5 7.5 0 1 0-2-2M10 17.5a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
 close:'M6 6l12 12M18 6 6 18',stack:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
 zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6M7 10h6m-3-3v6'
};
const icon=window.icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true" class="ic"><path d="'+icons[name]+'"/></svg>';
document.querySelectorAll('[data-i]').forEach(i=>i.replaceWith(document.createRange().createContextualFragment(icon(i.dataset.i))));

const items=order.map(id=>pages[id]),get=n=>pages[n],two=n=>String(n).padStart(2,'0'),pos=id=>order.indexOf(+id);
const metKey='greeting2',greeted=read(metKey,'')==='1';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const dot=makeDot($('friend')),book=$('book'),panel=$('drawer'),inside=$('inside'),guide=$('dot'),dock=$('wayfinder'),ports=$('ports');
let pending=0,page=0,last=0,swipe=null,suppress=false;
let welcomeTimer=0,holding=false,flight;
function settleDot(glide=false){
 clearTimeout(welcomeTimer);
 if(guide.parentNode===dock){if(!glide)flight?.cancel();return}
 const focused=document.activeElement===guide;
 const before=guide.getBoundingClientRect();
 $('tap').hidden=true;
 $('sectionIcon').hidden=true;
 dock.append(guide);
 if(focused)guide.focus({preventScroll:true});
 if(!glide||reduced.matches||focused||panel.open||!guide.offsetWidth)return;
 const after=guide.getBoundingClientRect();
 const dx=before.left+before.width/2-after.left-after.width/2;
 const dy=before.top+before.height/2-after.top-after.height/2;
 const k=before.width/after.width;
 flight=$('friend').animate([
   {transform:'translate('+dx+'px,'+dy+'px) scale('+k+')'},
   {transform:'translate('+dx*.5+'px,'+(dy*.5-20)+'px) scale('+Math.sqrt(k)+')',offset:.47},
   {transform:'none'}
 ],{duration:620,easing:'cubic-bezier(.27,.65,.25,1)'});
}
function welcomeDot(){
 save(metKey,'1');
 if(greeted||reduced.matches||$('picture').offsetHeight<165){settleDot();return}
 const leave=()=>{
   if(holding||document.activeElement===guide){welcomeTimer=setTimeout(leave,400);return}
   settleDot(true);
 };
 welcomeTimer=setTimeout(leave,3200);
}
guide.addEventListener('pointerdown',()=>{holding=true});
for(const type of ['pointerup','pointercancel'])window.addEventListener(type,()=>{holding=false},{passive:true});
const modal=window.modal=(content,cls)=>{
 settleDot();stopVoice();panel.className=cls;inside.innerHTML=content;panel.setAttribute('aria-label',inside.querySelector('h2')?.textContent||'Go');
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;
 return inside;
};
const hidePanel=window.hidePanel=()=>{if(panel.open){stopVoice();panel.close();inside.replaceChildren()}};
$('close').onclick=hidePanel;
panel.addEventListener('cancel',e=>{e.preventDefault();hidePanel()});
panel.addEventListener('click',e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hidePanel()}});
function fit(){
 if(!page)return;
 
 const caption=$('caption'),heading=$('title');
 caption.style.fontSize='';heading.style.fontSize='';
 const touch=getComputedStyle($('leaf')).flexDirection==='column-reverse';
 let size=parseFloat(getComputedStyle(heading).fontSize);
 const height=$('leaf').clientHeight;
 for(let k=0;k<12;k++){
  const exceeds=heading.scrollWidth>caption.clientWidth+2||(!touch&&caption.scrollHeight>height-3);
  if(!exceeds)break;
  size*=.95;heading.style.fontSize=size+'px';
  if(k>4)caption.style.fontSize=(.975*parseFloat(getComputedStyle(caption).fontSize))+'px'
 }
 let r=$('picture').getBoundingClientRect(),outer=book.getBoundingClientRect();
 const bottom=r.bottom-outer.top;
 book.style.setProperty('--picTop',Math.round(r.top-outer.top)+'px');
 book.style.setProperty('--picHeight',Math.round(r.height)+'px');
 book.style.setProperty('--picMid',Math.round(r.top-outer.top+r.height*.47)+'px');
 book.style.setProperty('--ph',Math.round(bottom+innerHeight*.095)+'px');
 book.style.setProperty('--fade',Math.round(outer.height-bottom-innerHeight*.045)+'px');
}

const activity=$('panel');
let refocus=null;
window.vehicle=(id,detail=false)=>id===25?fighter(detail):id<=10||id===12?road(id,detail):sky(id,detail);
window.openPanel=html=>{
 settleDot(); hidePanel(); stopVoice();
 if(activity.hidden)refocus=document.activeElement;
 activity.hidden=false;book.inert=true;activity.innerHTML=html;
 activity.querySelector('button:not([disabled])')?.focus({preventScroll:true})
};
window.closePanel=()=>{
 if(activity.hidden)return;
 stopVoice();book.inert=false;activity.hidden=true;activity.replaceChildren();
 if(refocus?.isConnected)refocus.focus({preventScroll:true});
 refocus=null
};
window.updateRead=()=>{
 const reader=(id,stem,label)=>{
  const b=$(id);if(!b)return;
  const on=speaking===stem+page;
  b.innerHTML=icon(on?'pause':'speaker')+(on?'Stop':label);
  b.setAttribute('aria-pressed',String(on))
 };
 reader('read','s','Read to me');reader('readMore','d','Read to me');reader('hear','q','Hear it')
};
const toggleSpeech=key=>speaking===key?stopVoice():say(key);
ports.innerHTML=items.map((s,i)=>'<button data-id="'+s.id+'" aria-label="'+(i+1)+' of 25, '+s.name+'" title="'+s.name+'" style="background-image:url(thumbs/'+s.id+'.webp)"></button>').join('');
function selectPort(){
 for(const b of ports.children){
  const n=+b.dataset.id;
  b.toggleAttribute('data-past',pos(n)<pos(page)); b.tabIndex=n===page?0:-1;
  if(n===page)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')
 }
 if(ports.contains(document.activeElement))ports.querySelector('[aria-current]').focus({preventScroll:true})
}
function paint(id,prev,ride){
 const token=++pending,bg=$('paint'),im=new Image(),path='art/'+id+'.webp';
 book.style.setProperty('--hue',([19,20,24].includes(id)?'#021d31':'#032c3b'));
 const show=()=>{
  if(token!==pending||page!==id||im.isConnected)return;
  im.onload=null;
  const layer=document.createElement('div');
  layer.className='landscape';layer.dataset.paint=id;
  layer.style.setProperty('--paper','url("'+path+'")');
  const frame=document.createElement('div');frame.className='frame';frame.append(im);layer.append(frame);
  while(bg.children.length>1)bg.firstChild.remove();
  const old=bg.lastElementChild;
  bg.append(layer);
  if(reduced.matches||!old){old?.remove();return}
  const d=pos(id)>pos(prev)?1:-1,ms=ride?900:570;
  const shrink=prev?Math.max(.58,Math.min(1.3,get(prev).meters/get(id).meters)):.85;
  old.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX('+(-d*7)+'%) scale('+shrink+')'}],{duration:ms,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>old.remove();
  layer.animate([{opacity:0,transform:'translateX('+(d*6)+'%) scale('+(d>0?1.13:.92)+')'},{opacity:1,transform:'none'}],{duration:ms,easing:'cubic-bezier(.21,.52,.2,1)'})
 };
 im.alt='';im.onload=show;im.src=path;if(im.complete&&im.naturalWidth)show();
 for(const near of [order[pos(id)+1],order[pos(id)-1]])if(near){const pre=new Image();pre.src='art/'+near+'.webp'}
}
window.rideFrame=(id,t,u,changed)=>{
 if(reduced.matches)return;
 const layer=$('paint').lastElementChild;
 if(!layer||+layer.dataset.paint!==id)return;
 const pic=layer.querySelector('img'),z=Math.min(1,Math.max(0,t));
 const m=[3,6,11,12,17,25].includes(id)?.028:.065;
 pic.style.transform='scale('+(1+m*(1-z))+')';
 pic.style.transformOrigin=id===24?'25% 80%':id===25?'78% 42%':'48% 53%';
};
function pair(id){
 return ({1:[1,7],3:[3,9],7:[1,7],9:[3,9],11:[11,12],12:[11,12],13:[13,17],17:[9,17],19:[19,21],20:[20,22],21:[19,21],22:[20,22],24:[17,24],25:[25,17]})[id]||[id<=9?3:9,id]
}
function move(id,ride=false){
 id=Number(id);if(!get(id))return;
 stopVoice();
 const st=get(id),prev=page,i=pos(id);
 if(prev||ride||id!==3)settleDot();
 if(prev!==id)last=prev||order[Math.max(0,i-1)];
 if(last===id)last=order[i+1]||order[i-1];
 page=id;save('place',id);
 if(id!==prev||!$('paint').lastChild)paint(id,prev,ride);
 if(ride){$('announce').textContent='';return}
 const img=$('paint').lastElementChild?.querySelector('img');
 if(img)img.style.transform='';
 const txt=(key,v)=>$(key).textContent=v;
 $('sectionIcon').innerHTML=icon('ruler');
 txt('where',two(i+1)+'  ·  '+st.spot);txt('title',st.name);
 $('title').classList.toggle('narrow',st.name.split(' ').some(w=>w.length>10)||st.name.length>14);
 txt('height',st.measurement);txt('dimension',id===19?'':'long');txt('story',st.story);
 txt('announce',st.name+', '+st.measurement+'. '+st.story);
 $('peek').setAttribute('aria-label',st.name+'. Look closer.');
 $('prev').disabled=i===0;
 $('next').innerHTML=i===24?'<span>Start over</span>'+icon('replay'):'<span>Longer</span>'+icon('arrow');
 $('next').setAttribute('aria-label',i===24?'Start over':'Longer');
 guide.setAttribute('aria-label','Ask Dot about '+st.name);
 const plane=[11,17,25].includes(id);
 $('jets').innerHTML=icon('jet')+'<span>'+(plane?'Take off':'Jets')+'</span>';
 $('jets').title=plane?'Play at the airport':'See the military jet';
 $('jets').setAttribute('aria-label',plane?'Take off at the airport':'Jets, visit the military jet');
 const label=id===24?'Roll train':id===11?'Race':id===3||id===9?'Count trikes':id===1||id===7?'Count cars':id===25?'Count jets':id===17?'Count buses':'Line up';
 $('stack').innerHTML=icon('stack')+'<span>'+label+'</span>';
 $('gauge').setAttribute('aria-label','Compare '+get(last).name+' and '+st.name);
 $('gauge').title='Compare with '+get(last).name;
 dot.classList.toggle('wondering',[11,19,20,24,25].includes(id));
 const ratio=get(last).meters/st.meters;
 $('then').style.height=(100*Math.min(1,ratio))+'%';
 $('then').style.display=ratio<1?'block':'none';
 $('now').getAnimations().forEach(a=>a.cancel());
 if(!reduced.matches){
  $('now').animate([{transform:'scaleY('+Math.min(1,prev?ratio:0)+')'},{transform:'scaleY(1)'}],{duration:1050,easing:'cubic-bezier(.15,.65,.3,1)'});
  if(prev&&id!==prev)$('caption').animate([{opacity:.24,transform:'translateX(-6px)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'});
 }
 selectPort();updateRead();fit();
}
window.rideScene=id=>move(id,true);
const go=window.go=id=>{hidePanel();closePanel();move(id)};
function onward(){if(page===9&&!read('ruler','')){save('ruler',1);go(10);say('switch');return}go(order[pos(page)+1]||1)}
function back(){if(page!==1)go(order[pos(page)-1])}
$('prev').onclick=back;$('next').onclick=onward;
ports.onclick=e=>{const id=+e.target.dataset.id;if(id===page)closer();else if(id)go(id)};
$('cover').onclick=()=>go(3);
$('read').onclick=()=>toggleSpeech('s'+page);
$('compare').onclick=()=>{fx('tick');window.compare(...pair(page))};
$('jets').onclick=()=>{if([11,17,25].includes(page))runway(page);else{go(25);say('s25')}};
$('stack').onclick=()=>{fx('tick');if(page===24)rollTrain();else if(page===11)window.race();else window.guess(...pair(page))};
$('gauge').onclick=()=>{fx('tick');window.compare(last,page)};
$('dot').onclick=()=>{
 fx('bell');
 modal('<div id="popDot"></div><p class="preface">Dot wonders</p><h2 class="head">'+get(page).q+'</h2><div class="row"><button id="hear">'+icon('speaker')+'Hear it</button><button id="follow" class="gold">Follow Dot '+icon('arrow')+'</button></div>','ask');
 makeDot($('popDot')).classList.add('wondering');
 $('hear').onclick=()=>toggleSpeech('q'+page);
 $('follow').onclick=()=>{
  const orig=page,goal=get(page).to;
  const pairs={1:[1,7],3:[3,9],7:[1,7],17:[11,17],19:[19,21],20:[20,22],25:[25,17]};
  go(goal);
  if(orig===11)window.race();
  else if(pairs[orig])window.guess(...pairs[orig]);
  else say('s'+page)
 }
};


const tip=document.createElement('div');
tip.id='portTip';tip.setAttribute('aria-hidden','true');ports.after(tip);$('turn').style.position='relative';
let scrub=null,swallowed=0;
function tipAt(e){
 if(!scrub)return;
 if(Math.hypot(e.clientX-scrub.x,e.clientY-scrub.y)<4&&!scrub.moved)return;
 scrub.moved=true;
 let best=Infinity,hit;
 for(const b of ports.children){
  const r=b.getBoundingClientRect(),d=Math.hypot(e.clientX-(r.x+r.width/2),e.clientY-(r.y+r.height/2));
  if(d<best){best=d;hit=b}
 }
 if(hit===scrub.hit)return;
 scrub.hit?.removeAttribute('data-seek');scrub.hit=hit;hit.setAttribute('data-seek','');
 const id=+hit.dataset.id;
 tip.textContent=two(pos(id)+1)+' · '+get(id).name;
 const nav=$('turn').getBoundingClientRect(),x=e.clientX-nav.x;
 tip.style.left=Math.min(nav.width-tip.offsetWidth,Math.max(0,x-tip.offsetWidth/2))+'px'
}
function dropPort(e,accept){
 if(!scrub||scrub.id!==e.pointerId)return;
 const {hit,moved}=scrub;scrub=null;
 hit?.removeAttribute('data-seek');tip.textContent='';
 if(accept&&moved&&hit){swallowed=performance.now()+400;go(+hit.dataset.id)}
}
ports.onpointerdown=e=>{if(e.isPrimary&&e.button===0){scrub={id:e.pointerId,x:e.clientX,y:e.clientY};e.target.setPointerCapture(e.pointerId)}};
ports.onpointermove=tipAt;ports.onpointerup=e=>dropPort(e,true);ports.onpointercancel=e=>dropPort(e,false);
ports.addEventListener('click',e=>{if(performance.now()<swallowed&&e.detail)e.stopImmediatePropagation()},true);

function closer(){
 const s=get(page);fx('tick');
 modal('<div id="zoompic"><img src="art/'+page+'.webp" alt="'+s.name+'" draggable="false"><div class="row"><button id="minus" aria-label="Zoom out">−</button><button id="plus" aria-label="Zoom in">+</button></div></div><div id="detail"><div><h2>'+s.name+'</h2><p>'+s.detail+'</p><a href="sources.html#stop-'+page+'">'+s.measurement+' · Field notes '+iconLink()+'</a></div><button class="gold" id="readMore">'+icon('speaker')+'Read to me</button></div>','see');
 $('readMore').onclick=e=>toggleSpeech('d'+page);
 const zone=$('zoompic'),img=zone.querySelector('img');
 let z=1,x=0,y=0,pointers=new Map(),pinch=0,moved=0;
 function change(scale){
  if(!zone.isConnected)return;
  z=Math.min(4,Math.max(1,scale));
  const ratio=Math.min(zone.clientWidth/img.naturalWidth,zone.clientHeight/img.naturalHeight);
  const dx=Math.max(0,(img.naturalWidth*ratio*z-zone.clientWidth)/2)||0,dy=Math.max(0,(img.naturalHeight*ratio*z-zone.clientHeight)/2)||0;
  x=Math.min(dx,Math.max(-dx,x));y=Math.min(dy,Math.max(-dy,y));
  img.style.transform='translate('+x+'px,'+y+'px) scale('+z+')';
  zone.style.cursor=z>1?'grab':'zoom-in';$('minus').disabled=z<=1;$('plus').disabled=z>=4;
 }
 const dist=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
 zone.onpointerdown=e=>{if(e.target!==zone)return;zone.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2)pinch=dist();else moved=0};
 zone.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return;
  const a=pointers.get(e.pointerId),dx=e.clientX-a.x,dy=e.clientY-a.y;
  moved+=Math.abs(dx)+Math.abs(dy);a.x=e.clientX;a.y=e.clientY;
  if(pointers.size===2){let d=dist();change(z*d/Math.max(1,pinch));pinch=d;moved=50}
  else{x+=dx;y+=dy;change(z)}
 };
 zone.onpointerup=e=>{if(!pointers.delete(e.pointerId))return;if(moved<5&&!pointers.size)change(z===1?2:1)};
 zone.onpointercancel=e=>pointers.delete(e.pointerId);
 $('plus').onclick=()=>change(z+.6);$('minus').onclick=()=>change(z-.6);change(1); if(!img.naturalWidth)img.onload=()=>change(1);
}
function iconLink(){return '↗'}
$('closer').onclick=closer;
$('peek').onclick=()=>{if(!suppress)closer()};
$('peek').onpointerdown=e=>{swipe={x:e.clientX,y:e.clientY};suppress=false};
$('peek').onpointerup=e=>{
 if(!swipe)return;
 const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null;
 if(Math.hypot(dx,dy)<41)return;
 suppress=true;
 if((Math.abs(dx)>Math.abs(dy)?dx:dy)<0)onward();else back();
 setTimeout(()=>suppress=false,400)
};
$('peek').onpointercancel=()=>swipe=null;
$('map').onclick=()=>{
 fx('tick');
 modal('<p class="preface">All 25 stops</p><h2 class="head">Where to?</h2><div class="places">'+items.map(s=>'<button data-stop="'+s.id+'" '+(page===s.id?'aria-current="page"':'')+'><img src="thumbs/'+s.id+'.webp" alt=""><strong>'+two(pos(s.id)+1)+'</strong><span>'+s.name+'</span></button>').join('')+'</div>','atlas');
 inside.querySelectorAll('[data-stop]').forEach(btn=>btn.onclick=()=>go(btn.dataset.stop));
 if(page>9)inside.querySelector('[aria-current]').scrollIntoView({block:'center'})
};
$('full').hidden=!document.fullscreenEnabled&&!document.webkitFullscreenEnabled;
$('full').onclick=async()=>{
 try{
  const d=document,el=d.documentElement;
  if(d.fullscreenElement||d.webkitFullscreenElement)await(d.exitFullscreen||d.webkitExitFullscreen).call(d);else await(el.requestFullscreen||el.webkitRequestFullscreen).call(el);
 }catch{$('full').hidden=true}
};

$('tour').onclick=()=>{
 fx('tick');
 modal('<p class="preface">Zoom rides</p><h2 class="head">Take a ride with Dot</h2><div class="rides"><button id="whole"><img src="art/3.webp" alt=""><div><strong>The whole story</strong><span>All 25 stops · About 2½ min</span><b>'+icon('play')+'Play the book</b></div></button><button id="town"><img src="art/9.webp" alt=""><strong>Around Town</strong><span>'+icon('play')+'Car to military jet</span></button><button id="machines"><img src="art/20.webp" alt=""><strong>Big Machines</strong><span>'+icon('play')+'Ferry to freight train</span></button></div><p class="ridehint">Pause anywhere. Drag Dot to travel at your own speed.</p>','ridepick');
 $('whole').onclick=()=>rideStart(0);$('town').onclick=()=>rideStart(1);$('machines').onclick=()=>rideStart(2)
};
function soundButton(){
 $('fx').innerHTML=icon(effects?'sound':'off');
 const label=(effects?'Turn off':'Turn on')+' sound effects';
 $('fx').setAttribute('aria-pressed',String(effects));$('fx').title=label;$('fx').setAttribute('aria-label',label)
}
$('fx').onclick=()=>{effects=!effects;save('fx',+effects);soundButton();if(effects)fx('bell')};
$('help').onclick=()=>{
 fx('tick');
 modal('<p class="preface">Reading together</p><h2 class="head">How many tricycles fit along a bus?</h2><div class="notes"><p>Start at the yellow door. Try <strong>Shorter</strong> or <strong>Longer</strong>, swipe a picture or pick any stop below. The pictures tell the story. Compare puts both lengths on the same ruler.</p><p>Try <strong>Zoom rides</strong> and choose <strong>The whole story</strong> to hear the book from the beginning. The rides have their own voice switch. The music note controls sound effects.</p><p>Tap <strong>Dot</strong> beside the place name for a question. Tap the painting to look closer and hear one more story. Tap <strong>Jets</strong> for the air show. Choose <strong>Take off</strong> to fly any of the three jets.</p><p>We save your place on this device.</p></div><div class="row"><button id="startAt">'+icon('home')+'Tricycle</button><button id="extras">'+icon('ruler')+'Measure our town</button></div><div class="inlinks"><a href="about/">About this book</a><a href="sources.html#stop-'+page+'">Sources</a><a href="https://games.realsparks.net/books/dot-to-everywhere/" target="_blank" rel="noopener">Bookshelf</a><a href="https://realsparks.net/books.html" target="_blank" rel="noopener">All Books</a><a href="https://realsparks.net/" target="_blank" rel="noopener">Real Sparks</a></div><div class="inlinks"><a href="../size/">Size</a><a href="../tech/">Tech</a><a href="../life/">Life</a><a href="../deep/">Deep</a><a href="../fast/">Fast</a></div>','helpbox');
 if(location.protocol==='file:')inside.querySelector('a[href="about/"]').setAttribute('href','about/index.html');
 $('startAt').onclick=()=>go(3);$('extras').onclick=()=>window.guess(26,24)
};
window.addEventListener('keydown',e=>{
 if(e.defaultPrevented||panel.open||document.body.classList.contains('riding')||e.metaKey||e.altKey||e.ctrlKey)return;
 if(!activity.hidden){
  if(e.key==='Escape')closePanel();
  if(e.key==='Tab'){
   const focusable=[...activity.querySelectorAll('button:enabled,a[href],input:enabled,[tabindex="0"]')].filter(b=>b.getClientRects().length);
   const a=focusable.at(0),b=focusable.at(-1);
   if((e.shiftKey&&document.activeElement===a)||(!e.shiftKey&&document.activeElement===b)){
    e.preventDefault();(e.shiftKey?b:a)?.focus()
   }
  }return
 }
 if(['ArrowRight','ArrowDown'].includes(e.key)){e.preventDefault();onward()}
 else if(['ArrowLeft','ArrowUp'].includes(e.key)){e.preventDefault();back()}
 else if(e.key==='Home')go(1);else if(e.key==='End')go(24);
 else if(e.key==='Escape')stopVoice();
});
window.addEventListener('resize',fit);
window.addEventListener('pagehide',stopVoice);
soundButton();
const deeplink=()=>{const slug=location.hash.slice(1);return (slug==='jet'||slug==='jets')?25:order[Number(slug.replace('stop-',''))-1]};
const start=deeplink()||+read('place','3');
go(get(start)?start:3);welcomeDot();
document.fonts.ready.then(fit);
if(location.hash==='#story')rideStart(0,0,false);else if(!deeplink())rideResume();
window.addEventListener('hashchange',()=>{if(document.body.classList.contains('riding'))rideExit();if(location.hash==='#story')rideStart(0,0,false);else if(deeplink())go(deeplink())});
})();
