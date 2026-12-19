"use strict";
const $=id=>document.getElementById(id);
const icons={
 chip:'<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M8 2v3m4-3v3m4-3v3M8 19v3m4-3v3m4-3v3M2 8h3m-3 4h3m-3 4h3m14-8h3m-3 4h3m-3 4h3"/>',
 phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 5h2m-2 14h2"/>',
 server:'<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M6 6.5h.5m0 11H6m6-11h6m-6 11h6"/>',
 rocket:'<path d="M8 10C10 6 15 2 22 2c0 7-4 12-8 14l-6-6zm0 0-5 .8 4-5 5-.7M14 16l-.8 5 5-4 .7-5"/><circle cx="16" cy="8" r="1.8"/><path d="M8 16l-4 4m-.2-4.2-1 1m5.5 3.3-1 1"/>',
 music:'<path d="M9 17V5l11-2v12M9 9l11-2"/><ellipse cx="6" cy="17.5" rx="3" ry="2.6"/><ellipse cx="17" cy="15.5" rx="3" ry="2.6"/>',
 quiet:'<path d="M9 17v-5m0-6V5l11-2v11M13 8l7-1M3 3l18 18"/><ellipse cx="6" cy="17.5" rx="3" ry="2.6"/>',
 silent:'<path d="M3 9h3l5-4.4Q12 4 12 5v14q0 1-1 .4L6 15H3q-1 0-1-1v-4q0-1 1-1zM16 10l5 5M21 10l-5 5"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
 repeat:'<path d="M4 9a8.5 8.5 0 1 1 .2 7M4 4v5h5"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 close:'<path d="M5 5l14 14M5 19L19 5"/>',
 play:'<path d="M6.2 4.6c0-1.5 1.3-2.2 2.6-1.5l12 7.4q1.9 1.5 0 3l-12 7.4c-1.3.7-2.6 0-2.6-1.5z" fill="currentColor" stroke="none"/>',
 stop:'<rect x="4" y="4" width="16" height="16" rx="3" fill="currentColor" stroke="none"/>',
 expand:'<path d="M4 9V5q0-1 1-1h4m6 0h4q1 0 1 1v4M4 15v4q0 1 1 1h4m6 0h4q1 0 1-1v-4"/>',
 collapse:'<path d="M9 4v5H4m11-5v5h5M9 20v-5H4m11 5v-5h5"/>',
 help:'<path d="M7.9 7.3C7.9 2 16.7 2 16.7 7.3c0 3.6-4.7 3.7-4.7 7" stroke-width="2.6"/><circle cx="12" cy="19.7" r="1.5" stroke="none" fill="currentColor"/>',
 sound:'<path d="M3 9h3l5-4.4Q12 4 12 5v14q0 1-1 .4L6 15H3q-1 0-1-1v-4q0-1 1-1z"/><path d="M16 8q4 4 0 8m3-11q6.8 7 0 14"/>',
 minus:'<path d="M4 12h16" stroke-width="2.6"/>',plus:'<path d="M4 12h16M12 4v16" stroke-width="2.6"/>',
 spin:'<g stroke-width="1.6"><path d="M4 8c-7 3-1 8 8 8s15-5 8-8M6.3 12.8l2.2 3.1-3.1 2.2"/><path d="M6 9C8 1 17 1 18 10M8 19q4 4 8 0"/></g>',
 zoom:'<circle cx="10" cy="10" r="7"/><path d="M15.3 15.4L21 21m-14-11h6m-3-3v6"/>',
 compare:'<circle cx="8.6" cy="12" r="7.2"/><circle cx="17.3" cy="13.8" r="5.4"/>',
 ruler:'<g transform="rotate(-42 12 12)"><rect x="1" y="7.5" width="22" height="9" rx="1.8"/><path d="M6 8v3.7M10 8v2M14 8v3.7M18 8v2"/></g>',
 planet:'<g transform="rotate(-30 12 12)" stroke-width="1.65"><circle cx="12" cy="12" r="7.7"/><path d="M4.7 9.7C-5 12 3 15 12 15s17-3 7.2-5.3"/></g>',
 atom:'<g stroke-width="1.6"><ellipse cx="12" cy="12" rx="4" ry="11" transform="rotate(45 12 12)"/><ellipse cx="12" cy="12" rx="4" ry="11" transform="rotate(-45 12 12)"/><circle cx="12" cy="12" r="1" fill="currentColor"/></g>',
 world:'<circle cx="12" cy="12" r="9.6"/><ellipse cx="12" cy="12" rx="4" ry="9.6"/><path d="M3 12h18"/>',
 star:'<path d="M12 2l3.25 6.65L22.5 10l-5.25 5 1.25 7-6.5-3.4L5.5 22l1.25-7-5.25-5 7.25-1.35z"/>',
 galaxy:'<path d="M3 17C-1 5 14 1 18 9s-6 12-9 7M21 7c4 12-11 16-15 8S12 3 15 8"/><circle cx="12" cy="12" r="1"/>',
 edit:'<path d="M4 15L16 3q1-1 2 0l3 3q1 1 0 2L9 20l-6 1zM14 5l5 5"/>'
};
const svg=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>';
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=svg(i.dataset.icon));
const byID=Object.fromEntries(pages.map(p=>[p.id,p]));
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
let current=byID.phone, angle=0, velocity=0, lastDrag=0, count=9, start=20, origin=performance.now(), dpr=1, D=0, dirty=true, closeZoom=1, prevTime=0;
const isOpen=()=>document.querySelector('dialog[open]'),clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const canvas=(w,h=w)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c};
const measure=p=>p.measure.replace('kilometers','km').replace('millimeters','mm').replace('centimeters','cm');
const mood=['#327bda','#00aabf','#2f98fa','#8763ec','#3b6cc7'];
let opened=false,opening=0,panX=0,panY=0;
function paintSky(){
 const c=$('stars'),w=innerWidth,h=innerHeight;c.width=w*dpr;c.height=h*dpr;
 const ctx=c.getContext('2d');ctx.scale(dpr,dpr);
 circuitSky(ctx,w,h,getComputedStyle($('scene')).position==='relative')
}
function draw(ctx,page,cx,cy,diam,rot,t,n){
 ctx.save();ctx.translate(cx,cy);ctx.scale(diam/400,diam/400);
 let id=page.id;
 if(id==='phone'){
    const hero=ctx.canvas===topModel||ctx.canvas===$('closeup');
    drawPhone(ctx,rot,t,hero?opening:0);
 }else if(page.i<8)drawTiny(ctx,id,rot,t);
 else if(page.chapter===1)drawChips(ctx,id,rot,t);
 else if(page.chapter===4)drawOrbit(ctx,id,rot,t);
 else drawMachine(ctx,id,rot,t);
 ctx.restore()
}
const miniature=new Map(),queue=[];
let waiting=false;
function fillThumb(p){
 const pic=canvas(174),c=pic.getContext('2d');
 draw(c,p,87,87,139,0,1.8,140);miniature.set(p.id,pic);
 document.querySelectorAll('canvas[data-art="'+p.id+'"]').forEach(t=>t.getContext('2d').drawImage(pic,0,0));
}
function processQueue(){
 if(waiting||!queue.length)return;
 waiting=true;
 requestAnimationFrame(()=>{
   const p=queue.shift();waiting=false;
   if(!miniature.has(p.id))Worlds.init(p.id).then(()=>fillThumb(p));
   processQueue();
 })
}
function thumb(p){
 let c=canvas(174);c.dataset.art=p.id;
 if(miniature.has(p.id))c.getContext('2d').drawImage(miniature.get(p.id),0,0);
 else if(!queue.includes(p)){queue.push(p);processQueue()}
 return c
}
function layout(){
 const w=innerWidth,h=innerHeight,box=$('scene').getBoundingClientRect(),stacked=box.width>0&&getComputedStyle($('scene')).position==='relative';
 dpr=Math.min(window.devicePixelRatio||1,2);
 let before=D;
 D=Math.floor(Math.max(82,Math.min(stacked?w*.78:w*.42,box.height-(stacked?61:h<540?49:99),box.height*(stacked?.84:.84))));
 if(!stacked&&w<1100)D=Math.min(D,Math.floor(.395*w));
 if(stacked)D=Math.min(Math.floor(w*.83),Math.max(85,box.height-62));
 $('space').style.setProperty('--diameter',D+'px');
 let px=Math.round(Math.min(D*dpr*1.25,1010));
 if($('model').width!==px){$('model').width=$('model').height=px;dirty=true}
 let track=$('track').clientWidth;
 let num=track>=790?9:track>=580?7:track>=382?5:3;
 if(count!==num||!$('rail').childElementCount){count=num;rail(false)}
 if(before!==D)dirty=true;
}
function resize(){
 dirty=true;
 titleSize();layout();paintSky();
 if($('comparison').open)compareDraw();
 if($('detail').open)dirty=true;
}
function titleSize(){
 let el=$('name');el.style.removeProperty('--size');
 let width=el.parentElement.clientWidth;
 let probe=canvas(2).getContext('2d'),max=parseFloat(getComputedStyle(el).fontSize),words=current.name.split(' ');
 probe.font='600 '+max+'px Fredoka';
 let widest=Math.max(...words.map(w=>probe.measureText(w).width));
 if(getComputedStyle($('scene')).position==='relative'||innerHeight<=540)widest=probe.measureText(current.name).width;
 let size=Math.floor(max*Math.min(1,width/Math.max(1,widest)));
 el.style.setProperty('--size',size+'px');
 if(getComputedStyle($('scene')).position==='absolute'){
   const budget=$('scene').clientHeight-8;
   for(let i=0;i<3;i++){
     const over=$('story').getBoundingClientRect().height-budget;
     if(over<=0||size<=19)break;
     const rows=Math.max(1,Math.round(el.offsetHeight/size));
     size=Math.max(19,Math.floor(size-over/rows)-1);
     el.style.setProperty('--size',size+'px')
   }
 }
}
function rail(animate=true){
 const bar=$('rail'),previous=start;
 start=clamp(current.i-Math.floor(count/2),0,pages.length-count);
 bar.style.setProperty('--count',count);bar.replaceChildren();
 for(const p of pages.slice(start,start+count)){
   let b=document.createElement('button');b.className='tile';b.setAttribute('aria-label',p.name);
   if(p===current)b.setAttribute('aria-current','page');
   b.innerHTML='<span class="object"></span><span>'+p.short+'</span>';
   b.firstChild.append(thumb(p));
   b.onclick=()=>{if(performance.now()>blockTap)go(p.i)};
   bar.append(b)
 }
 if(animate&&!reduced.matches&&start!==previous)bar.animate([{transform:'translateX('+Math.sign(start-previous)*100/count+'%)',opacity:.68},{transform:'none',opacity:1}],{duration:390,easing:'cubic-bezier(.18,.64,.22,1)'})
}
const topModel=$('model');
function render(t){
 let d=Math.min(75,t-prevTime),big=$('detail').open;
 if(d<(velocity||touches.size?15:42)){requestAnimationFrame(render);return}
 prevTime=t;
 const elapsed=reduced.matches?1.2:(t-origin)/1000;
 opening=reduced.matches?+opened:opening+(+opened-opening)*(1-Math.exp(-.0058*d));
 if(Math.abs(+opened-opening)<.001)opening=+opened;
 if((!isOpen()||big)&&(!reduced.matches||dirty||touches.size)){
   if(!touches.size&&!reduced.matches){
     if(Math.abs(velocity)>.00005){angle+=velocity*d;velocity*=Math.pow(.92,d/16)}
     else if(t-lastDrag>2000&&!big&&current.id!=='phone')angle+=d*.000044;
   }
   if(Scale.active&&!big){
     Scale.render(t,elapsed);dirty=false;requestAnimationFrame(render);return
   }
   let c=big?$('closeup'):topModel;
   if(big){let w=Math.round(c.clientWidth*dpr),h=Math.round(c.clientHeight*dpr);if(c.width!==w||c.height!==h){c.width=w;c.height=h}}
   if(c.width&&c.height){
    let diameter=big?Math.min(c.width,c.height)*.89*closeZoom:c.width*.8;
    let ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);
    draw(ctx,current,c.width*.5+(big?panX*dpr:0),c.height*.5+(big?panY*dpr:0),diameter,angle,elapsed,big?Math.min(920,diameter):diameter);
    dirty=false
   }
 }
 requestAnimationFrame(render)
}
function update(anim=false,dir=1){
 window.DotReader?.change();
 const p=current;
 $('name').textContent=p.name;$('fact').textContent=p.fact;$('measure').textContent=measure(p);
 $('chapter').lastElementChild.textContent=chapters[p.chapter];
 $('chapter').firstElementChild.innerHTML=svg(['atom','chip','phone','server','world'][p.chapter]);
 $('compare').hidden=!p.size;
 $('smaller').disabled=p.i===0;$('bigger').disabled=p.i===pages.length-1;
 $('space').classList.toggle('home',p.id==='phone');
 $('peek').hidden=p.id!=='phone';setPeek(false,true);
 $('model').setAttribute('aria-label','Look closer at '+p.name);
 $('haze').style.background='radial-gradient(closest-side,'+mood[p.chapter]+'48 26%,transparent 84%)';
 $('sky').style.filter=['hue-rotate(15deg)','hue-rotate(-15deg)','none','hue-rotate(20deg)','hue-rotate(9deg)'][p.chapter];
 $('gesture').querySelector('span').textContent='Drag to turn';
 titleSize();layout();rail(anim);
 if(anim&&!reduced.matches){
  $('copy').animate([{opacity:.24,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:300});
  if(Math.abs(dir)!==1||!current.size)topModel.animate([{transform:'scale('+(dir>0?1.36:.56)+')',opacity:.14},{transform:'scale(1)',opacity:1}],{duration:590,easing:'cubic-bezier(.16,.66,.21,1)'});
  $('stars').animate([{transform:'scale('+(dir>0?1.14:1)+')'},{transform:'scale('+(dir>0?1:1.14)+')'}],{duration:600,easing:'ease-out'});
 }
 Worlds.init(p.id).then(()=>dirty=true);dirty=true
}
function go(i,auto=false){
 if(!auto)stopSound();
 if(!pages[i]||pages[i]===current)return;
 const old=current,oldAngle=angle,dir=i-old.i,from=Scale.capture();
 current=pages[i];Sound.page(current,dir);velocity=angle=0;lastDrag=performance.now()-1700;
 update(true,dir);
 Scale.start(old,current,from,oldAngle);Bookmark.save()
}
let toastTimer;
function toast(s){
 $('status').textContent=s;$('status').classList.add('visible');clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>$('status').classList.remove('visible'),3200)
}
const voice=new Audio();
let playing=false,touring=false,remaining=0,pauseTimer;
function soundLabels(){
 let talking=playing||touring;
 $('listen').firstElementChild.innerHTML=svg(talking?'stop':'sound');
 $('listen').lastElementChild.textContent=talking?'Stop':'Read to me';
 $('detailListen').firstElementChild.innerHTML=svg(playing?'stop':'sound');
 $('detailListen').setAttribute('aria-label',playing?'Stop reading':'Read the fact to me');
 $('tour').classList.toggle('playing',touring);
 $('tour').firstElementChild.innerHTML=svg(touring?'stop':'play');
 let label=touring?'Stop tour':'Play tour';
 $('tour').lastElementChild.textContent=label;$('tour').setAttribute('aria-label',label);$('tour').title=label
}
function stopSound(){
 clearTimeout(pauseTimer);touring=playing=false;voice.onended=null;voice.pause();Sound.duck(false);soundLabels()
}
function narrate(extra=false){
 playing=true;Sound.duck(true);soundLabels();
 voice.src=Sound.asset('audio/'+current.id+(extra?'-extra':'')+'.mp3');
 voice.onended=()=>{
  playing=false;Sound.duck(false);
  if(touring&&--remaining>0){
    pauseTimer=setTimeout(()=>{go((current.i+1)%pages.length,true);narrate()},1750)
  }else{stopSound()}
 };
 Sound.ambient();voice.play().catch(e=>{if(e.name!=='AbortError'){stopSound();toast('Tap the speaker to try the sound again.')}})
}
$('listen').onclick=()=>(playing||touring)?stopSound():narrate();
$('detailListen').onclick=()=>playing?stopSound():narrate(true);
$('tour').onclick=()=>{if(touring){stopSound();return}stopSound();touring=true;remaining=pages.length;narrate()};
const touches=new Map();
let grabX=0,grabY=0,grabT=0,travel=0,pinchDistance=0,pinchBase=1,blockTap=0;
function gap(){
 const [a,b]=Array.from(touches.values());return Math.hypot(a.x-b.x,a.y-b.y)
}
let tickAt=-900;
function tick(pitch){
 if(performance.now()-tickAt<195)return;
 tickAt=performance.now();Sound.cue('tick',{volume:.44,rate:pitch})
}
function setPan(x,y){
 const c=$('closeup'),d=Math.min(c.clientWidth,c.clientHeight)*closeZoom*.4;
 panX=clamp(x,-Math.max(0,d-c.clientWidth*.24),Math.max(0,d-c.clientWidth*.24));
 panY=clamp(y,-Math.max(0,d-c.clientHeight*.24),Math.max(0,d-c.clientHeight*.24));
 if(closeZoom<1.05)panX=panY=0;
 dirty=true;
}
function setZoom(value){
 if($('detail').open&&Math.floor(value*2)!==Math.floor(closeZoom*2))tick(.74+value*.22);
 closeZoom=clamp(value,1,4);setPan(panX,panY);$('zoom').value=closeZoom;$('more').disabled=closeZoom>=4;$('less').disabled=closeZoom<=1;dirty=true
}
function dragOn(c,detail){
 c.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;
   c.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
   grabX=e.clientX;grabY=e.clientY;grabT=performance.now();velocity=0;
   if(touches.size===1)travel=0;
   if(touches.size===2){pinchDistance=gap();pinchBase=detail?closeZoom:1;travel=200}
 });
 c.addEventListener('pointermove',e=>{
   if(!touches.has(e.pointerId))return;
   let x=e.clientX,y=e.clientY;
   touches.set(e.pointerId,{x,y});
   if(touches.size>1){
     let factor=gap()/Math.max(1,pinchDistance);
     if(detail)setZoom(pinchBase*factor);
     else if(factor>1.13){openDetail();setZoom(factor)}
     return
   }
   let dx=x-grabX,dy=y-grabY,dt=Math.max(8,performance.now()-grabT);
   travel+=Math.hypot(dx,dy);
   if(detail&&closeZoom>=1.05){setPan(panX+dx,panY+dy);grabX=x;grabY=y;grabT=lastDrag=performance.now();return}
   let spin=dx*4.1/(detail?c.clientHeight*closeZoom:D);
   if(Math.floor(angle*1.8)!==Math.floor((angle-spin)*1.8))tick(1.03+Math.abs(Math.sin(angle))*.5);
   angle-=spin;velocity=reduced.matches?0:clamp(-spin/dt,-.011,.011);dirty=true;
   grabX=x;grabY=y;grabT=lastDrag=performance.now();
 });
 function up(e){
   if(!touches.has(e.pointerId))return;
   touches.delete(e.pointerId);
   if(touches.size===1){
     let v=[...touches.values()][0];grabX=v.x;grabY=v.y;grabT=performance.now()
   }
   if(performance.now()-grabT>70)velocity=0;
   if(!touches.size&&travel<7&&!detail&&e.type==='pointerup'){
     if(current.id==='phone'&&opened){
       const rect=c.getBoundingClientRect(),nx=(e.clientX-rect.left)/rect.width,ny=(e.clientY-rect.top)/rect.height;
       if(nx>.60&&ny<.55){go(byID.processor.i);return}
     }
     openDetail()
   }
 }
 c.onpointerup=c.onpointercancel=c.onlostpointercapture=up;
}
dragOn(topModel,false);dragOn($('closeup'),true);
topModel.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();openDetail()}};
let wheelTime=-1000,wheelDelta=0;
$('scene').addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey||e.target.id==='turnSeek')return;
 e.preventDefault();
 if(performance.now()-wheelTime<530)return;
 wheelDelta+=e.deltaY||e.deltaX;
 if(Math.abs(wheelDelta)<16&&e.deltaMode===0)return;
 if(wheelDelta)go(current.i+Math.sign(wheelDelta));
 wheelDelta=0;wheelTime=performance.now()
},{passive:false});
$('closeup').addEventListener('wheel',e=>{e.preventDefault();setZoom(closeZoom*Math.exp(-e.deltaY*.0019))},{passive:false});
let swipe;
$('track').onpointerdown=e=>{swipe={x:e.clientX,y:e.clientY,t:performance.now()}};
window.addEventListener('pointerup',e=>{
 if(!swipe)return;
 let dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
 if(Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy)){
   blockTap=performance.now()+300;
   let amount=clamp(Math.round(Math.abs(dx)/($('track').clientWidth/count)),1,count);
   go(clamp(current.i-Math.sign(dx)*amount,0,pages.length-1))
 }
 swipe=null
});
window.addEventListener('pointercancel',()=>swipe=null);
function show(which){
 Sound.stop();
 stopSound();velocity=0;touches.clear();
 $(which).showModal();
}
function openDetail(){
 $('zoomName').textContent=current.name;$('detailFact').textContent=current.extra;
 setZoom(1);show('detail');Sound.stop();Sound.arrive(current);dirty=true
}
$('gesture').onclick=openDetail;
$('zoom').oninput=e=>setZoom(Number(e.target.value));
$('more').onclick=()=>setZoom(closeZoom+.5);$('less').onclick=()=>setZoom(closeZoom-.5);
$('smaller').onclick=()=>go(current.i-1);$('bigger').onclick=()=>go(current.i+1);
function setPeek(yes,reset=false){
 opened=yes;if(reset)opening=0;
 $('peek').setAttribute('aria-pressed',String(yes));$('peek').lastElementChild.textContent=yes?'Close phone':'Peek inside';
 $('visit').hidden=!yes;
 $('space').classList.toggle('openPhone',yes);dirty=true
}
$('home').onclick=()=>{go(byID.phone.i);Scale.clear();Bookmark.save();angle=0;setPeek(false,true)};
$('peek').onclick=()=>{
 angle=velocity=0;lastDrag=performance.now();setPeek(!opened);Sound.stop();
 Sound.cue(opened?'scan':'down',{volume:.82});if(opened)Sound.arrive(current);
};
$('visit').onclick=()=>go(byID.processor.i);
$('help').onclick=()=>show('guide');
$('browse').setAttribute('aria-label','Explore all');
$('browse').onclick=()=>explore();
$('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{toast('Full screen is unavailable in this window.')}
};
if(!document.fullscreenEnabled)$('full').hidden=true;
document.addEventListener('fullscreenchange',()=>{
 let yes=!!document.fullscreenElement;
 $('full').firstChild.innerHTML=svg(yes?'collapse':'expand');$('full').title=yes?'Exit full screen':'Full screen';
 $('full').setAttribute('aria-label',$('full').title)
});
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.target.id==='turnSeek')return;
 if(isOpen()){
  if($('detail').open&&['+','=','-'].includes(e.key))setZoom(closeZoom+(e.key==='-'?-.5:.5));
  return
 }
 if(['ArrowLeft','ArrowRight','+','=','-','Home','End'].includes(e.key)){
   e.preventDefault();go(e.key==='Home'?0:e.key==='End'?pages.length-1:current.i+(['ArrowLeft','-'].includes(e.key)?-1:1))
 }else if(e.key==='Escape')stopSound()
});
document.querySelectorAll('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close();
 d.addEventListener('click',e=>{if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});
 d.onclose=()=>{if(d.id==='detail'){stopSound();Sound.stop()}touches.clear();dirty=true}
});
let pair=[];
function explore(side=null){
 let choose=side!==null;
 $('exploreTitle').textContent=choose?'Choose a size':'Explore all';
 const filters=$('filters'),list=$('collection');
 function filter(k){
  filters.querySelectorAll('button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===k+1)));
  list.replaceChildren();
  chapters.forEach((name,i)=>{
    if(k!==-1&&i!==k)return;
    let head=document.createElement('h3');head.textContent=name;list.append(head);
    let grid=document.createElement('div');grid.className='pageGrid';list.append(grid);
    pages.filter(p=>p.chapter===i).forEach(p=>{
      const b=document.createElement('button');b.append(thumb(p),p.name);
      if(p===(choose?pair[side]:current))b.setAttribute('aria-current','true');
      if(choose&&(!p.size||p===pair[1-side])){b.disabled=true;b.title=p.size?'Already selected':'No measured width'}
      b.onclick=()=>{
        $('explore').close();
        if(!choose)go(p.i);
        else{pair[side]=p;Sound.page(p,p.i-pair[1-side].i);compareDraw()}
      };
      grid.append(b)
    })
  });
  list.scrollTop=0
 }
 filters.replaceChildren();
 ['All',...chapters].forEach((n,i)=>{
   const b=document.createElement('button');b.textContent=n;b.onclick=()=>filter(i-1);filters.append(b)
 });
 show('explore');filter(-1)
}
$('pickA').onclick=()=>explore(0);$('pickB').onclick=()=>explore(1);
$('compare').onclick=()=>{
 let ref={silicon:'lattice',phone:'processor',laptop:'phone',processor:'phone',center:'rack',wafer:'die',cube:'phone',die:'processor',campus:'center',lunar:'cable',voyager:'lunar'};
 pair=[current,Scale.previous||byID[ref[current.id]]||pages[current.i-1]];
 show('comparison');Sound.cue('pop');compareDraw()
};
const names=['','thousand','million','billion','trillion','quadrillion','quintillion','sextillion','septillion','octillion','nonillion','decillion','undecillion','duodecillion','tredecillion'];
function formatRatio(r){
 let j=Math.floor(Math.log10(r)/3),v=r/1000**j;
 if(r<1.1)return Number(r.toFixed(2)).toString();
 if(v>=999.5){j++;v/=1000}
 return Number(v.toPrecision(3)).toLocaleString('en-US')+(j?' '+names[j]:'')
}
let compVersion=0;
function compareDraw(){
 pair.sort((a,b)=>a.size-b.size);
 let version=++compVersion;
 const c=$('both');
 pair.forEach((p,i)=>{
   const b=$(i?'pickB':'pickA');
   b.innerHTML='<span>'+p.name+'<small>'+measure(p)+'</small></span><i>'+svg('edit')+'</i>';b.prepend(thumb(p));
 });
 const {sm,lg,r,caption}=Scale.makePair(pair[0],pair[1]);
 $('ratio').innerHTML=caption;
 $('both').setAttribute('aria-label',$('ratio').textContent);
 let hint=r>135?'Each mark counts a group. ':r<1.9999?'The gold outline shows the smaller size. ':'The row measures the larger one. ';
 hint+='Circles show lengths. ';
 $('scaleNote').textContent=hint+'Tap a name to change it.';
 Promise.all(pair.map(p=>Worlds.init(p.id))).then(()=>{
   if(compVersion===version&&$('comparison').open)Scale.drawStatic(c,sm,lg)
 })
}
for(let [title,url] of [
 [
  "Princeton • Silicon",
  "https://www.princeton.edu/~maelabs/mae324/glos324/silicon.htm"
 ],
 [
  "Intel • Fin width",
  "https://www.intel.com/content/dam/www/public/us/en/documents/technology-briefs/bohr-14nm-idf-2014-brief.pdf#page=11"
 ],
 [
  "ASML • Making chips",
  "https://www.asml.com/en/technology/lithography-principles"
 ],
 [
  "TSMC • Wafers",
  "https://pr.tsmc.com/english/news/2291"
 ],
 [
  "Samsung • Sensor pixels",
  "https://semiconductor.samsung.com/image-sensor/mobile-image-sensor/isocell-gn1/"
 ],
 [
  "Google • Data centers",
  "https://datacenters.google/discovering-data-centers/how-does-google-design-its-data-centers/"
 ],
 [
  "NASA • CubeSats",
  "https://www.nasa.gov/kennedy/partnerships/cubesats/"
 ],
 [
  "ESA • Galileo",
  "https://www.esa.int/articles/about-us/directorates/resilience-navigation-and-connectivity/navigation/galileo/galileo-satellites"
 ],
 [
  "NASA • Webb",
  "https://science.nasa.gov/blogs/webb/2021/12/30/webb-ready-for-sunshield-deployment-and-cooldown/"
 ],
 [
  "NASA • Deep space dishes",
  "https://science.nasa.gov/3d-resources/70-meter-dish/"
 ],
 [
  "NASA • Space station",
  "https://www.nasa.gov/reference/international-space-station/"
 ],
 [
  "CAS • FAST",
  "https://english.cas.cn/research/platforms/large-research-infrastructures/space-and-astronomy/fast/"
 ],
 [
  "NRAO • Very Large Array",
  "https://science.nrao.edu/science/meetings/2018/toronto18/VLASS_overview.pdf"
 ],
 [
  "Google • FASTER",
  "https://cloud.google.com/blog/products/gcp/google-cloud-customers-run-at-the-speed-of-light-with-new-faster-undersea-pipe/"
 ],
 [
  "NASA • Laser link",
  "https://www.nasa.gov/mission/lunar-laser-communications-demonstration-llcd/"
 ],
 [
  "NASA • Voyager 1",
  "https://science.nasa.gov/mission/voyager/voyager-1/voyager-1-what-is-a-light-day/"
 ]
]){
 const a=document.createElement('a');a.textContent=title;a.href=url;a.target='_blank';a.rel='noopener noreferrer';$('sources').append(a)
}
window.addEventListener('resize',resize);
document.fonts.ready.then(resize);
function updateFX(){
 for(const button of document.querySelectorAll('.fxToggle')){
   button.querySelector('i').innerHTML=svg(Sound.enabled?'music':'quiet');
   button.title=Sound.enabled?'Turn off sound effects':'Turn on sound effects';
   button.setAttribute('aria-pressed',String(Sound.enabled));
   button.onclick=Sound.toggle;
 }
}
window.addEventListener('wonderaudio',updateFX);updateFX();
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSound()});
Scale.init();soundLabels();resize();update();requestAnimationFrame(render);
