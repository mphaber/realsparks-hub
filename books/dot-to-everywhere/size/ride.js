/* A logarithmic zoom camera travels between the actual measurements.
   Each stop is independently seekable, including fractional camera positions. */
(()=>{
'use strict';
const routes=[
 [
   ['earth',3.48,'Keep your eye on Earth. How long can you still see it?'],
   ['jupiter',4.85,'About <strong>11 Earths</strong> fit across Jupiter.','earth',11],
   ['sun',6.32,'It takes <strong>109 Earths</strong> to span the Sun.','earth',109],
   ['betelgeuse',7.13,'This red supergiant is about <strong>760 Suns</strong> wide.','sun',760],
   ['system',7.01,'Neptune’s orbit spans about <strong>9 billion km</strong>.','betelgeuse',8],
   ['lightyear',7.06,'Light can cross Neptune’s orbit <strong>over 1,000 times</strong> in a year.'],
   ['milkyway',6.22,'Even light needs <strong>100,000 years</strong> to cross our galaxy.'],
   ['universe',7.8,'About <strong>930,000 Milky Ways</strong> could line up across it.']
 ],
 [
   ['kid',5.26,'There’s a tiny <strong>ladybug</strong> on the explorer’s glove.'],
   ['ladybug',6.03,'How many spots can you count?'],
   ['hair',5.74,'About <strong>88 hairs</strong> could line up along that ladybug.'],
   ['cell',5.62,'<strong>10 red blood cells</strong> fit across a hair.'],
   ['water',7.35,'Nearly <strong>30,000 water molecules</strong> span a red blood cell.'],
   ['atom',5.6,'The blue cloud shows where we might find one electron.'],
   ['proton',7.59,'If the atom filled a soccer field, this would be <strong>pinhead-sized</strong>.']
 ]
].map(r=>r.map(([id,seconds,caption,ref,copies])=>({id,seconds,caption,ref,copies,p:byID[id]})));
const dlg=$('ride'),art=$('flightArt'),ctx=art.getContext('2d'),seek=$('scrub'),play=$('ridePlay'),talk=$('rideVoice'),track=$('scrubline'),stops=$('stops');
const limit=v=>Math.max(0,Math.min(1,v)),smooth=v=>{v=limit(v);return v*v*(3-2*v)};
const mix=(a,b,t)=>a+(b-a)*t, tau=2*Math.PI;
let route=routes[0],near=false,pos=0,at=0,phase='stop',clock=0,moving=false;
let lastTick=0,lastPaint=0,lastText='',time=0,raf=0,scrubbing=false,drag=null;
let W=0,H=0,density=1,stageY=0,stageH=0,cx=0,cy=0,span=0;
let spoken=true,clip=null,seq=0;
try{spoken=localStorage.getItem('wonderzoom.ride.voice')!=='off'}catch{}
const reader=new Audio();reader.preload='auto';
function refreshVoice(){
 talk.title=spoken?'Turn off narration':'Turn on narration';
 talk.setAttribute('aria-pressed',String(spoken));
 talk.firstElementChild.innerHTML=svg(spoken?'sound':'silent');
}
function hush(){
 seq++;reader.pause();clip=null;Sound.duck(false)
}
function speak(id,sec=0){
  if(!spoken||!moving)return;
  let key=++seq;clip=id;reader.src=Sound.asset('ride/'+id+'.mp3');
  reader.onended=()=>{if(key===seq){clip=null;Sound.duck(false)}};
  if(sec>.05)try{reader.currentTime=sec}catch{}
  Sound.ambient();Sound.duck(true);
  reader.play().catch(e=>{
    if(seq!==key||e.name==='AbortError')return;
    Sound.duck(false);clip=null;
    $('rideHint').textContent='Tap the speaker to hear the story';
  })
}
talk.onclick=()=>{
 spoken=!spoken;refreshVoice();
 try{localStorage.setItem('wonderzoom.ride.voice',spoken?'on':'off')}catch{}
 if(!spoken)hush();
 else if(phase==='stop'){clock=0;if(moving)speak(route[at].id)}
};
let seed=79872;
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const motes=Array.from({length:1220},(_,i)=>{
 const a=rand()*tau,r=.012+rand()*.825;
 return {x:r*Math.cos(a),y:r*Math.sin(a),depth:rand(),heat:rand(),tint:i%11===0?'#ffde91':i%5===0?'#7cdcff':'#efefff'}
});
function backdrop(t,progress,speed,p){
 const step=reduced.matches?0:(near?1:-1)*progress*1.73,sz=Math.max(W,H);
 ctx.save();ctx.translate(cx,cy);
 let haze=ctx.createRadialGradient(0,0,1,0,0,span*1.2);
 haze.addColorStop(0,['#456aff','#51acff','#3d8dff','#fa7623','#9368ff'][p.chapter]+'5c');
 haze.addColorStop(.42,['#1961fd','#009df5','#1f70eb','#d9470a','#6160fa'][p.chapter]+'28');
 haze.addColorStop(1,'#07102400');
 ctx.fillStyle=haze;ctx.fillRect(-cx,-cy,W,H);
 for(let i=0;i<(W<=640?625:1220);i++){
   let a=motes[i],z=(a.depth+step+20+(reduced.matches?0:t*.008))%1,factor=.22+1.55*z*z;
   let x=a.x*sz*factor,y=a.y*sz*factor;
   if(Math.abs(x)>cx+2||Math.abs(y)>H*.64)continue;
   let pulse=.83+.17*Math.sin(a.depth*14+t*1.3),alpha=.95*Math.sin(Math.PI*z)*pulse;
   let r=(.36+1.45*a.heat**6)*(.52+z);
   ctx.globalAlpha=alpha;
   if(speed>.03&&!reduced.matches){
     let dx=x*speed*.092*(near?1:-1),dy=y*speed*.092*(near?1:-1);
     ctx.strokeStyle=a.tint;ctx.lineWidth=r*.82;
     ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx,y+dy);ctx.stroke()
   }else{
     ctx.fillStyle=a.tint;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()
   }
 }
 ctx.restore();
}
function bounds(){
 W=art.clientWidth;H=art.clientHeight;density=Math.min(2,window.devicePixelRatio||1,2100/Math.max(W,H));
 art.width=Math.round(W*density);art.height=Math.round(H*density);
 ctx.setTransform(density,0,0,density,0,0);
 const r=$('flightStage').getBoundingClientRect();
 stageY=r.top;stageH=r.height;cx=W/2;cy=stageY+stageH*.485;
 span=Math.min(W*.70,stageH*.80);
}
const stills=new Map();
function stamp(p,n=748){
 let fixed=stills.get(p.id);
 if(!fixed||(!fixed.ready&&Worlds.ready(p.id))){
   const image=canvas(n);
   draw(image.getContext('2d'),p,n/2,n/2,n*.8,0,.8,n*.8);
   fixed={image,ready:Worlds.ready(p.id)};
   if(stills.size>5)stills.delete(stills.keys().next().value);
   stills.set(p.id,fixed)
 }
 return fixed.image
}
function body(p,x,y,d,t,rotate=false,alpha=1){
 if(alpha<=0||d<.36||d>span*33||x+d*.64<0||x-d*.64>W)return;
 ctx.save();ctx.globalAlpha=limit(alpha);
 if(rotate&&d<=span*1.08){
    let a=p.id==='kid'?0:Math.sin(t*.09)*.19;
    draw(ctx,p,x,y,d,a,t,Math.min(840,Math.round(span*density)));
 }else{
    let img=stamp(p);
    ctx.drawImage(img,x-.625*d,y-.625*d,d*1.25,d*1.25)
 }
 ctx.restore()
}
function marker(x,y,r,text,side=1,alpha=1){
 if(alpha<=0)return;
 let mobile=W<580,sz=mobile?19:Math.min(29,W*.021),r0=Math.max(mobile?10:13,r);
 let tx=clamp(x+side*(mobile?28:57),34,W-34),ty=Math.max(stageY+18,y-r0-(mobile?38:58));
 ctx.save();ctx.globalAlpha=limit(alpha);
 ctx.strokeStyle='#fff2b8';ctx.lineWidth=1.3;
 ctx.beginPath();ctx.arc(x,y,r0,0,tau);ctx.stroke();
 ctx.setLineDash([3.5,4]);ctx.beginPath();ctx.moveTo(x,y-r0);ctx.quadraticCurveTo(x,ty+8,tx,ty+6);ctx.stroke();
 ctx.font='700 '+sz+'px Caveat, cursive';ctx.fillStyle='#fff5c0';ctx.textAlign='center';
 let hw=ctx.measureText(text).width/2+9;ctx.fillText(text,clamp(tx,hw,W-hw),ty);
 ctx.restore()
}
function ruler(s,age){
 const isCell=s.id==='cell',ref=isCell?byID.cell:byID[s.ref];
 if(!ref||s.id==='betelgeuse'||s.id==='system')return;
 let number=isCell?10:s.copies,actual=isCell?10:s.p.size/ref.size;
 let length=span,d=length/actual,y=cy+span*.5+Math.max(5,stageH*.032),left=cx-length/2;
 let f=reduced.matches?1:smooth((age-.48)/Math.max(1.35,s.seconds*.58));
 if(f<=0)return;
 ctx.save();ctx.globalAlpha=limit(f*5);
 ctx.lineWidth=1;ctx.strokeStyle='#e3ecfc82';ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(left+length,y);ctx.stroke();
 ctx.strokeStyle='#fee5a1';ctx.beginPath();
 for(let x of [left,left+length]){ctx.moveTo(x,y-5);ctx.lineTo(x,y+5)}ctx.stroke();
 if(isCell){
   ctx.strokeStyle='#d9a771';ctx.lineWidth=d*1.1;
   ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(left+length,y);ctx.stroke()
 }
 if(number<=140&&d>=1.7){
   let img=stamp(ref);
   for(let j=0;j<number*f;j++){
     let x=left+d*(j+.5),k=limit(number*f-j),diam=d*k;
     if(d<8){ctx.fillStyle=j%10===9?'#ffd05b':'#6edcff';ctx.beginPath();ctx.arc(x,y,.43*diam,0,tau);ctx.fill()}
     else ctx.drawImage(img,x-.625*diam,y-.625*diam,diam*1.25,diam*1.25)
   }
 }else{
   let w=length*number*f/actual;
   ctx.strokeStyle='#ffbc57';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(left+w,y);ctx.stroke()
 }
 ctx.restore()
}
function stopScene(s,age,t){
 const id=s.id;
 let factor=['milkyway','system','lightyear'].includes(id)?1.16:id==='kid'?1.04:1;
 const rr=span*factor;
 let fade=limit(age*2.2);
 if(id==='earth'){
   let r=span*.1362,dx=Math.min(W*.5-r-6,span*.665),dy=-span*.38;
   ctx.save();ctx.translate(cx,cy);ctx.rotate(-.41);ctx.setLineDash([4,6]);ctx.strokeStyle='#adceff60';ctx.lineWidth=1.3;
   ctx.beginPath();ctx.ellipse(0,0,Math.hypot(dx,dy),span*.29,0,0,tau);ctx.stroke();ctx.restore();
   body(byID.moon,cx+dx,cy+dy,r*2,t)
 }
 body(s.p,cx,cy,rr,t,true);
 if(id==='earth'){
   marker(cx-span*.4,cy-span*.24,8,'Home',-1,fade)
 }else if(id==='kid'){
   let x=cx+rr*.285,y=cy-rr*.14;
   body(byID.ladybug,x,y,rr*.007/1.2,t);
   marker(x,y,11,'Ladybug',1,fade)
 }else if(id==='jupiter'||id==='sun'||id==='betelgeuse'){
   const ref=byID[s.ref],d=span*ref.size/s.p.size;
   let x=cx-span*.603-d/2,y=cy-span*.09;
   body(ref,x,y,d,t);
   marker(x,y,d*.5+5,ref.name,-1,fade)
 }
 ruler(s,age)
}
// The same slider drives the zoom, the side-by-side pause and the final
// move to the new page in either direction. Fractions are seekable.
const zoomEnd=.45,holdEnd=.88;
function compareFlight(a,b,u,t){
 const pair=Scale.makePair(a.p,b.p),{sm,lg,r}=pair;
 const f=near?1-u:u;
 const width=Math.min(W*.974,stageH*1.86);
 const g=Scale.geometry(width,stageH,r),offset=(W-width)/2;
 const smallX=g.x1+offset,bigX=g.x2+offset,centerY=stageY+g.sy;
 if(reduced.matches||(f>=zoomEnd&&f<=holdEnd)){
   const dt=near?(holdEnd-f):(f-zoomEnd);
   // Draw in the space between the journey selector and the caption.
   ctx.save();ctx.translate(offset,stageY);
   Scale.diagram(ctx,pair,g,reduced.matches?10:.84+dt*10.4,{t});
   ctx.restore();
 }else if(f>holdEnd){
   const v=smooth((f-holdEnd)/(1-holdEnd));
   const diameter=span*(['milkyway','system','lightyear'].includes(lg.id)?1.16:lg.id==='kid'?1.04:1);
   const dx=lg.id==='kid'?cx+diameter*.285:smallX-g.d*.14;
   body(lg,mix(bigX,cx,v),mix(centerY,cy,v),mix(g.d,diameter,v),t);
   body(sm,mix(smallX,dx,v),mix(centerY,cy-(lg.id==='kid'?diameter*.14:0),v),g.unit,t,false,1-v);
 }else{
   const progress=smooth(f/zoomEnd);
   traverse(sm,lg,progress,t,g,smallX,bigX,centerY);
   const k=Scale.number(r**(near?1-progress:progress));
   setCopy(k+'× '+(near?'closer':'farther out'),a.p.name+' &nbsp;·&nbsp; '+b.p.name,'fly'+k+a.id);
   return
 }
 setCopy(Scale.number(r)+'×',pair.caption,'pair'+a.id+b.id)
}
function traverse(s,l,f,t,g,smallX,bigX,centerY){
 const ratio=l.size/s.size;
 const startSpan=span*(['milkyway','system','lightyear'].includes(s.id)?1.16:1);
 const ds=startSpan*Math.pow(g.unit/startSpan,f),dl=ds*ratio;
 const sx=mix(cx,smallX,f),sy=mix(cy,centerY,f);
 const lx=sx+(ds+dl)*.5+mix(span*.10,bigX-smallX-(g.d+g.unit)*.5,f),ly=sy;
 const opacity=limit((32-dl/span)/16);
 ctx.save();
 // On the longest crossings a ripple passes the tracking light for each power of ten.
 if(ratio>500){
   const decades=Math.log10(ratio),travel=decades*f;
   const glow=limit((dl/span-1)/4)*limit((.18-ds/span)*9);
   ctx.save();ctx.translate(sx,sy);
   for(let i=Math.floor(travel)-1;i<=Math.ceil(travel)+1;i++){
     const r=span*.35*10**(i-travel);
     if(r<12||r>span*1.7)continue;
     ctx.globalAlpha=glow*.52*limit((r-12)/20)*limit((1.7-r/span)*.9);
     ctx.strokeStyle=near?'#89ffef':'#8ecbff';ctx.lineWidth=1.4;
     ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.stroke();
     ctx.globalAlpha*=.63;
     ctx.beginPath();
     for(let j=0;j<36;j++){
       let angle=tau*j/36,len=j%9===0?11:4;
       ctx.moveTo(r*Math.cos(angle),r*Math.sin(angle));ctx.lineTo((r+len)*Math.cos(angle),(r+len)*Math.sin(angle))
     }
     ctx.stroke()
   }
   ctx.globalAlpha=glow;
   const halo=ctx.createRadialGradient(0,0,0,0,0,36);
   halo.addColorStop(0,'#fffbd0');halo.addColorStop(.08,'#acdfffcc');halo.addColorStop(1,'#448eff00');
   ctx.fillStyle=halo;ctx.fillRect(-36,-36,72,72);
   ctx.restore()
 }
 body(l,lx,ly,dl,t,false,opacity);
 body(s,sx,sy,ds,t);
 if(ds<18&&f>.01)marker(sx,sy,12,s.short,near?1:-1,limit((18-ds)/8)*limit((1-f)*18));
 // Ease the planetary limb into the sky behind the title and controls.
 const mask=ctx.createLinearGradient(0,stageY-8,0,stageY+stageH+8);
 mask.addColorStop(0,'#000');mask.addColorStop(.10,'#0000');
 mask.addColorStop(.88,'#0000');mask.addColorStop(1,'#000');
 ctx.globalCompositeOperation='destination-out';
 ctx.fillStyle=mask;ctx.fillRect(0,0,W,H);
 ctx.restore()
}
function setCopy(title,subtitle,key){
 if(lastText===key)return;
 lastText=key;$('flyCopy').setAttribute('aria-live',key.startsWith('fly')?'off':'polite');
 $('flyName').textContent=title;$('flyCaption').innerHTML=subtitle;
 art.setAttribute('aria-label',title+'. '+$('flyCaption').textContent);
}
function repaint(){
 if(!W||!H)return;
 let i=Math.floor(pos),s=route[i],u=pos-i,target=route[i+1],inFlight=u>.00001&&!!target;
 const animTime=reduced.matches?1:time;
 ctx.clearRect(0,0,W,H);
 const zoomFraction=near?1-u:u;
 const speed=inFlight&&zoomFraction<zoomEnd?Math.sin(Math.PI*zoomFraction/zoomEnd):0;
 backdrop(animTime,pos,speed,s.p);
 if(inFlight){
   compareFlight(s,target,u,animTime)
 }else{
   stopScene(s,clock,animTime);
   setCopy(s.p.name,s.caption,s.id)
 }
 let val=pos/(route.length-1);
 track.style.setProperty('--progress',100*val+'%');saveRide(false);
 if(!scrubbing)seek.value=pos;
 seek.setAttribute('aria-valuetext',inFlight?s.p.name+' to '+target.p.name:s.p.name);
 for(let n=0;n<stops.children.length;n++)stops.children[n].classList.toggle('past',pos>=n)
}
function updateControls(){
 const ended=phase==='end';
 const label=ended?'Replay ride from the beginning':moving?'Pause ride':'Continue ride';
 play.setAttribute('aria-label',label);
 play.title=label;play.firstElementChild.innerHTML=svg(ended?'repeat':moving?'pause':'play');
 $('rideHint').textContent=ended?(near?'Try Into space to go the other way':'Try Go tiny to go the other way'):moving?'Drag the gold light to control the zoom':'Drag to explore, or press play to continue'
}
function enter(i){
  at=i;pos=i;phase='stop';clock=0;
  const s=route[i];
  refreshTint();
  Sound.stop();hush();if(moving)Sound.arrive(s.p,true);
  speak(s.id);
  for(const page of [s,route[i+1]]){
   if(!page)continue;
   Worlds.init(page.id).then(()=>{if(dlg.open&&!moving)repaint()})
  }
}
function refreshTint(){
  $('flightsky').style.filter=near?'hue-rotate(-46deg)':at>4?'hue-rotate(21deg)':at===2||at===3?'hue-rotate(46deg)':'none'
}
function flyTime(i){
 if(i>=route.length-1)return 1;
 const jump=Math.abs(Math.log10(route[i+1].p.size/route[i].p.size));
 return reduced.matches?2.9:Math.min(7.6,5.56+.35*jump)
}
let sweep=false;
function flySound(){
 if(sweep)return;
 if(!reduced.matches&&near&&clock<flyTime(at)*(1-zoomEnd))return;
 sweep=true;
 Sound.cue(near?'small':'big',{volume:.54,rate:Math.max(.73,2.6/(flyTime(at)*(reduced.matches?1:zoomEnd)))})
}
function fly(){
 phase='fly';clock=0;hush();Sound.stop();
 sweep=false;flySound();
}
function still(){
 moving=false;reader.pause();Sound.stop();Sound.duck(false);updateControls()
}
function tickRide(ts){
 if(!dlg.open)return;
 let dt=lastTick?Math.min(.5,(ts-lastTick)/1000):0;
 lastTick=ts;
 if(moving){
   time+=dt;
   clock+=dt;
   if(phase==='stop'){
     const s=route[at];
     if(clock>s.seconds+1.45&&(!clip||clock>s.seconds+4.2)){
       if(at===route.length-1){phase='end';still();repaint()}
       else fly()
     }
   }else if(phase==='fly'){
     let f=limit(clock/flyTime(at));
     pos=at+f;flySound();
     if(f>=1)enter(at+1)
   }
   if(ts-lastPaint>=(phase==='fly'?18:40)){
     lastPaint=ts;repaint()
   }
 }
 raf=requestAnimationFrame(tickRide)
}
function start(isTiny,resume=false){
 if(!dlg.open)return;
 near=isTiny;route=routes[+near];
 $('nearRoute').setAttribute('aria-pressed',String(near));$('farRoute').setAttribute('aria-pressed',String(!near));
 seek.max=route.length-1;
 stops.replaceChildren(...route.map(()=>document.createElement('b')));
 moving=!resume;phase='stop';lastTick=0;time=0;lastText='';
 setCopy(route[0].p.name,route[0].caption,route[0].id);
 updateControls();bounds();enter(0);repaint();
 if(!raf)raf=requestAnimationFrame(tickRide)
}
function setPosition(value,quiet=false){
 if(moving)still();
 hush();
 let x=clamp(value,0,route.length-1);
 if(Math.abs(x-Math.round(x))<.052)x=Math.round(x);
 if(!quiet&&Math.round(x)!==Math.round(pos))Sound.cue('pop',{volume:.36,rate:.88+Math.round(x)*.09});
 pos=x;at=Math.floor(x);
 phase=(x===at)?'stop':'fly';
 if(phase==='stop')clock=route[at].seconds+1;
 else{
   clock=flyTime(at)*(x-at);sweep=false;
 }
 for(let i of [at,at+1])if(route[i]&&Worlds.has(route[i].id)&&!Worlds.ready(route[i].id))Worlds.init(route[i].id).then(()=>{if(dlg.open&&!moving)repaint()});
 refreshTint();updateControls();repaint();saveRide(true);
}
function togglePlay(){
 if(phase==='end'){start(near);return}
 if(moving){still();return}
 moving=true;lastTick=0;
 if(phase==='stop'){
   if(clip&&spoken){
      Sound.ambient();Sound.duck(true);
      reader.play().catch(()=>{clip=null;Sound.duck(false)})
   }else if(clock>=route[at].seconds+.9||clock===0){
      clock=0;Sound.arrive(route[at].p,true);speak(route[at].id)
   }
 }else{
    const f=clock/flyTime(at);
    sweep=!near&&f>=zoomEnd;flySound()
 }
 updateControls()
}
seek.oninput=()=>setPosition(Number(seek.value));
seek.onpointerdown=()=>{scrubbing=true;if(moving)still()};
seek.onpointerup=seek.onpointercancel=seek.onlostpointercapture=()=>{scrubbing=false;seek.value=pos};
art.onpointerdown=e=>{
 if(e.button!==0)return;
 art.setPointerCapture(e.pointerId);drag={x:e.clientX,value:pos,did:false}
};
art.onpointermove=e=>{
 if(!drag)return;
 const dx=e.clientX-drag.x;
 if(Math.abs(dx)>5||drag.did){drag.did=true;setPosition(drag.value+dx/Math.max(130,W*.32))}
};
art.onpointerup=e=>{if(drag&&!drag.did)togglePlay();drag=null};
art.onpointercancel=()=>drag=null;
dlg.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return;
 if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)){
    e.preventDefault();const next=['ArrowRight','ArrowDown'].includes(e.key);
    setPosition(next?Math.floor(pos)+1:Math.ceil(pos)-1);
 }else if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();togglePlay()}
});
play.onclick=togglePlay;
$('replay').onclick=()=>start(near);
$('nearRoute').onclick=()=>start(true);
$('farRoute').onclick=()=>start(false);
$('launch').onclick=()=>{
 show('ride');refreshVoice();start(current.i<14);
 play.focus({preventScroll:true});
};
dlg.addEventListener('close',()=>{
 cancelAnimationFrame(raf);raf=0;moving=false;hush();Sound.stop();
 drag=null;scrubbing=false;stills.clear();Bookmark.save();art.width=art.height=1;
 dirty=true
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&moving)still()});
window.addEventListener('resize',()=>{if(dlg.open){bounds();repaint()}});
if(window.ResizeObserver){
 new ResizeObserver(()=>{if(dlg.open&&Math.abs($('flightStage').getBoundingClientRect().height-stageH)>.9){bounds();repaint()}}).observe($('flightStage'))
}

let lastSaveTime=-2000;
function saveRide(force){
 if(!dlg.open)return;
 let now=performance.now();
 if(!force&&moving&&now-lastSaveTime<650)return;
 lastSaveTime=now;
 Bookmark.save(phase==='end'?null:{tiny:near,pos:Math.round(pos*1000)/1000})
}
window.resumeZoomRide=(tiny,value)=>{
 show('ride');refreshVoice();start(tiny,true);setPosition(value,true);play.focus({preventScroll:true})
};
window.addEventListener('pagehide',()=>saveRide(true));
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveRide(true)});
})();
