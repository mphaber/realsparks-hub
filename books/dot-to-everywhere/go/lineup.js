// Go, the parked line. The metrology is independent of the illustration layer.
// Round each documented input once to a whole micrometer before division.
;(()=>{
'use strict';
const $=s=>document.querySelector('#go-lineup '+s), E=k=>$('[data-gl="'+k+'"]');
const dec=n=>n.toLocaleString('en-US',{maximumFractionDigits:6});
const shortNames=['','Toy car','Ride-on','Tricycle','Skateboard','Stroller','Bicycle','Family car','Minivan','School bus','Fire truck','Little jet','Semi truck','Train car','Tug','Subway','Ferry','Big jet','Airship','Station','Rocket','Cruise ship','Cargo ship','Passenger train','Freight train','Military jet','Our town'];
const TOWN=26;
const town={name:'Our town',unit:'town',plural:'towns',meters:1000};
const P=i=>i===TOWN?town:window.pages[i], name=i=>shortNames[i], unit=(i,n)=>n===1?P(i).unit:P(i).plural;
const speak=k=>window.say(k), chime=()=>window.fx('ding');
const icons={
 close:'<path d="M6 6l12 12M18 6 6 18"/>',
 sound:'<path d="M4 9h3l5-4v14l-5-4H4Zm12-1q4 4 0 8m3-11q6 7 0 14"/>',
 redo:'<path d="M4 5v6h6M4 11a8 8 0 1 1 2 7"/>',
 next:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
 back:'<path d="M21 12H4m7-7-7 7 7 7"/>',
 add:'<path d="M12 4v16M4 12h16"/>',
 choose:'<g><rect width="7" height="7" x="3" y="3" rx="2"/><rect width="7" height="7" x="14" y="3" rx="2"/><rect width="7" height="7" x="3" y="14" rx="2"/><rect width="7" height="7" x="14" y="14" rx="2"/></g>',
 eye:'<path d="M1.5 12q10.5-16.5 21 0-10.5 16.5-21 0Z"/><circle cx="12" cy="12" r="3"/>',
 tap:'<path d="M9 13V6a1.7 1.7 0 0 1 3.4 0v4l5 1c1.6.4 2.2 1.4 2 3l-1.1 7H9L4 14q0-3 2-2l3 2M5 8a5.7 5.7 0 1 1 11-1"/>',
 zoom:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6M10 7v6"/>',
 down:'<path d="m5 9 7 7 7-7"/>'
};
const ico=k=>k?'<svg class="gl-ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>':'';
const btn=(k,label,icon='',c='',alt='')=>'<button type="button" data-gl="'+k+'" class="'+c+'"'+(alt?' aria-label="'+alt+'"':'')+'>'+ico(icon)+label+'</button>';
const townArt='<svg viewBox="0 0 420 92" fill="#fff7de" stroke="#183651" stroke-width="4" stroke-linejoin="round" aria-hidden="true"><path d="M1 87h418" stroke-width="8"/><path d="M8 84V40h10v44M55 84V40h10v44M8 43V32q28-17 57 0v11Z" fill="#ffbc32"/><path d="M72 82V69q46-60 94-30 39-39 90-7 36-4 57 26 36-24 75 18v6Z" fill="#65ba84"/><path d="M80 80V52h67v28Zm126 0V44h86v36Z"/><path fill="#f55041" d="m76 54 21-21h33l20 21Zm124-8 25-20h51l21 20Z"/><path d="M88 80V62h15v18m143 0V56h16v24M368 81l7-50h24l9 50Z" fill="#ffbc32"/><path d="m372 47 30 1 1 10-32-1Zm-4 36 2-11h35l3 11Zm5-53V14h28v16Z" fill="#fff"/><path d="M370 13 387 3l17 10Zm2 20h30v9h-30Zm-1 25h33v12h-34Z" fill="#f55041"/><path d="M382 15h10v13h-10Z" fill="#ffbc32"/><path d="M120 64h16m78-4h15m43 0h12M150 78h55m95-3h65" stroke-width="7" stroke="#087c83"/></svg>';
const pic=i=>i===TOWN?townArt:window.vehicle(i);
const iconPic=i=>'<span class="gl-thumb" aria-hidden="true">'+pic(i)+'</span>';
const artAspect=svg=>{const m=/viewBox\s*=\s*["']\s*0[ ,]+0[ ,]+([\d.]+)[ ,]+([\d.]+)/i.exec(svg); return m?+m[2]/+m[1]:.5};
const limit=(v,a,b)=>Math.max(a,Math.min(b,v));
const distance=m=>{
 if(m===0)return '0 m';
 for (const [s,u] of [[1,'m'],[100,'cm'],[1000,'mm']]) {
  if(m*s<1&&s<1000)continue;
  const t=Math.round(m*s*100)/100;
  return (Math.abs(t-m*s)>1e-7?'About ':'')+dec(t)+' '+u;
 }
};
function model(a,b){
 const [short,long]=P(a).meters<=P(b).meters?[a,b]:[b,a];
 const s=Math.round(P(short).meters*1e6),l=Math.round(P(long).meters*1e6);
 const ratio=l/s,count=Math.floor(ratio),rest=(l%s)/1e6;
 let group=1;
 for(let i=0; count>32 && count/group>16; i++) group*=[2,2.5,2][i%3];
 const target=short===3&&long===9 || short===1&&long===7 ? 4 : count>=45?10:count>=10?4:count>=5?3:1;
 return {short,long,count,rest,ratio,group,target};
}
window.lineupMath=model;
function frame(title,mode,voice,inner,byline=''){
 const shell='<section id="go-lineup" class="gl-'+mode+'" aria-label="Line up and compare"><div class="gl-inside"><div class="gl-top">'+
 btn('speak','','sound','gl-disc','Hear it')+'<div class="gl-heading"><h2>'+title+'</h2>'+(byline?'<div>'+byline+'</div>':'')+'</div>'+
 btn('quit','','close','gl-disc','Back to the book')+'</div>'+inner+'</div></section>';
 window.openPanel(shell);
 E('quit').onclick=()=>{window.stopVoice();window.closePanel()};
 E('speak').onclick=()=>speak(typeof voice==='function'?voice():voice);
}
function bind(k,fn){const b=E(k);if(b)b.onclick=fn}
function choose(a=3,b=9){
 a=Number(a);b=Number(b);
 if(!P(a))a=3;
 if(!P(b)||a===b)b=a===9?17:9;
 const favorites=[[3,9,'Trikes'],[9,17,'Buses'],[11,17,'Jets'],[TOWN,24,'Town']];
 const card=(i,j)=>btn(j,iconPic(i)+'<span class="gl-label">'+name(i)+ico('down')+'</span>','','gl-card','Change '+P(i).name);
 frame('Pick two pictures','pick','gChoose',
  '<div class="gl-cards">'+card(a,'left')+card(b,'right')+'</div>'+
  '<div class="gl-fast" aria-label="Favorite pairs">'+
  favorites.map(([i,j,t])=>btn('f'+i,iconPic(i)+t,'','gl-mini'+([a,b].includes(i)&&[a,b].includes(j)?' gl-on':''),'Compare '+P(i).name+' and '+P(j).name)).join('')+'</div>'+
  '<div class="gl-actions">'+btn('race','Jet or truck?','','')+btn('start','Line up','next','gl-gold')+'</div>');
 for(const [i,j] of favorites)bind('f'+i,()=>guess(i,j));
 bind('race',race);bind('start',()=>guess(a,b));
 // IDs stay stable for saved progress. Place the new jet and the town by length.
 const ids=Array.from({length:TOWN},(_,i)=>i+1).sort((i,j)=>P(i).meters-P(j).meters);
 const sheets=[ids.slice(0,6),ids.slice(6,12),ids.slice(12,18),ids.slice(18,22),ids.slice(22)];
 const grid=(side,index=sheets.findIndex(ids=>ids.includes(side?a:b)))=>{
  const k=side?a:b;
  let choices='';
  const sheet=sheets[index];
  for(const i of sheet)choices+=btn('p'+i,iconPic(i)+'<span>'+name(i)+'</span>','','gl-card'+(k===i?' gl-on':''),P(i).name);
  frame('Choose a picture','grid','gChoose',
   '<div class="gl-picks'+(sheet.length===4?' gl-four':'')+'">'+choices+'</div>'+
   '<div class="gl-actions">'+btn('prev','','back','gl-disc','Previous pictures')+
   btn('cancel','Back')+'<span class="gl-pager" aria-live="polite">'+(index+1)+' / '+sheets.length+'</span>'+
   btn('next','','next','gl-disc gl-gold','Next pictures')+'</div>');
  const pageNum=step=>grid(side,(index+step+sheets.length)%sheets.length);
  bind('prev',()=>pageNum(-1));bind('next',()=>pageNum(1));bind('cancel',()=>choose(a,b));
  for(const i of sheet)bind('p'+i,()=>{
   if(i===(side?b:a))choose(b,a);
   else choose(side?i:a,side?b:i);
  });
 };
 bind('left',()=>grid(1));bind('right',()=>grid(0));
}
function gamePair(a,b){const key=a+'-'+b;return ({
 '3-9':['16 tricycles fit!','20.58 in left. Let’s measure with a bus now.','gTrikes'],
 '9-17':['6 buses fit!','About 1.61 m left. Could a bike fit?','gBuses'],
 '11-17':['5 little jets fit!','7.803 m left. Try one more.','gPlanes'],
 '1-7':['32 toy cars fit!','Right up to the bumper.','gCars'],
 '26-24':['7 trips across town!','353 m left. Our pretend town is 1 km long.','gTown'],
 '17-24':['101 big jets fit!','Ten tens and one more. Still 10.3 m left.','gBig']
 })[key]}
function guess(a=3,b=9){
 a=Number(a);b=Number(b);
 if(!P(a)||!P(b)||a===b)return choose(a,b);
 const {short:s,long:l,count,ratio,group,target,rest}=model(a,b);
 const small=pic(s),large=pic(l),act=gamePair(s,l),unitWidth=100/ratio;
 let mark=null,n=0,done=false,zoom=false;
 const word=['','one','two','three','four'][target]||'ten';
 const question='How far will '+word+' '+unit(s,target)+' go?';
 const hint=target===1?'gTap':'g'+target;
 const resultVoice=act?act[2]:rest?group>1?'gRow':'gGap':'gExact';
 const voice=()=>zoom?s===9&&l===17?'gBike':'gTry':done?resultVoice:mark===null?hint:n===0?'gPlace':n<=32?'n'+n:'gRow';
 const flip=l===17;
 const initial=l===19?'Across the station':l===20?'Base to tip':[11,25,17].includes(l)?'Nose to tail':l===TOWN?'Our town · 1 km':name(l);
 frame(question,'game',voice,
 '<div class="gl-field" role="slider" aria-label="Mark your guess" tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" aria-valuetext="Tap or use the arrow keys">'+
 '<div class="gl-stage"><div class="gl-subject">'+initial+'</div><div class="gl-ruler">'+
 '<div class="gl-long" aria-hidden="true">'+large+'</div><div class="gl-road"></div>'+
 '<div class="gl-park" aria-hidden="true"></div><div class="gl-drawn"></div>'+
 '<div class="gl-pin" hidden></div><div class="gl-actual" hidden></div></div>'+
 '<div class="gl-stripe" aria-hidden="true"></div></div></div>'+
 '<div class="gl-note" aria-live="polite"></div><div class="gl-actions"></div>');
 const field=$('.gl-field'), ruler=$('.gl-ruler'), top=$('.gl-long'), row=$('.gl-park'), pin=$('.gl-pin'), end=$('.gl-actual');
 const heading=$('h2'), note=$('.gl-note'), acts=$('.gl-actions'), seq=$('.gl-drawn');
 const road=$('.gl-road'), subject=$('.gl-subject');
 const bh=artAspect(large),sh=artAspect(small);
 // The same pixels per meter apply to both rows, including tall vehicles.
 top.classList.toggle('gl-face',flip);
 function layout(){
  if(!field.isConnected)return;
  const w=ruler.clientWidth,h=ruler.clientHeight;
  const topWeight=limit(bh/(bh+sh/ratio),.34,.69),cut=Math.floor((h-16)*topWeight);
  ruler.style.setProperty('--top',cut+'px');
  const avail=Math.min((cut-1)/bh,(h-cut-16)/(sh/ratio));
  const size=Math.max(0,Math.min(w,avail));
  ruler.style.setProperty('--scale',size+'px');
  ruler.style.setProperty('--start',((w-size)/2)+'px');
  ruler.classList.toggle('gl-minuscule',(size/ratio)<12);
  ruler.classList.toggle('gl-band-numbers',group===10 && size*group/ratio>26);
  ruler.classList.toggle('gl-numbered',(size/ratio)>29&&h-cut-16>size*sh/ratio+36);
 }
 if(window.ResizeObserver){
  const observer=new ResizeObserver(()=>{if(field.isConnected)layout();else observer.disconnect()});
  observer.observe(field);
 }
 layout();
 function text(title,body,vehicle){
  heading.textContent=title;
  note.classList.toggle('gl-loop',group>1);
  note.innerHTML=(vehicle?iconPic(vehicle):'')+'<span>'+body+'</span>';
 }
 function foot(markup){acts.innerHTML=markup}
 const resetBtn=()=>btn('again','','redo','gl-disc','Replay');
 const chooseBtn=()=>btn('pair','Compare','choose');
 function wire(){
  bind('again',()=>guess(a,b));bind('pair',()=>choose(a,b));
 }
 function place(){
  foot(chooseBtn()+btn('place','Mark it','tap','gl-gold'));
  wire();bind('place',()=>{setMark(.5);field.focus({preventScroll:true})});
 }
 function actions(){
  const can=n<count;
  const step=group>1?group:((s===1&&l===7)||n>=4?4:0);
  const more=can&&step>1&&count-n>=step;
  foot(resetBtn()+(can?btn('add',n?'1':'Add one','add','gl-gold','Add one '+P(s).unit):'')+
   (more?btn('more',dec(step),'add','','Add '+dec(step)+' '+P(s).plural):'')+
   (n?btn('all','Show all','eye',can?'':'gl-gold'):''));
  wire();bind('add',()=>park(1));bind('more',()=>park(step));bind('all',finish);
 }
 function moveMark(x){
  mark=limit(x,0,1);
  pin.hidden=false;pin.style.left='calc(var(--start) + var(--scale) * '+mark+')';
  field.setAttribute('aria-valuenow',Math.round(mark*100));
  field.setAttribute('aria-valuetext',Math.round(mark*100)+'% along the line');
 }
 function setMark(x){
  if(n||done)return;
  const first=mark===null;
  moveMark(x);
  if(first){
   text(question,'Move your mark or start the line.',s);
   actions();speak('gPlace');
  }
 }
 function slide(e){
  const r=road.getBoundingClientRect();
  setMark((e.clientX-r.left)/r.width);
 }
 field.onpointerdown=e=>{
  if(zoom)return;
  if(n||done){
   const r=row.getBoundingClientRect(), p=(e.clientX-r.left)/r.width*ratio, k=Math.floor(p)+1;
   if(e.clientY>=r.top && group===1&&k>0&&k<=n){
    speak('n'+k);
    const child=row.children[k-1];
    if(child){child.classList.remove('gl-hop');void child.offsetHeight;child.classList.add('gl-hop')}
   }
   return;
  }
  e.preventDefault();field.setPointerCapture(e.pointerId);slide(e);
 };
 field.onpointermove=e=>{if(field.hasPointerCapture(e.pointerId))slide(e)};
 field.onkeydown=e=>{
  if(n||done)return;
  const moves={ArrowLeft:-.05, ArrowRight:.05, ArrowDown:-.05,ArrowUp:.05,Home:-1,End:1,Enter:0,' ':0};
  if(Object.hasOwn(moves,e.key)){
   e.preventDefault();setMark((mark??.5)+moves[e.key]);
  }
 };
 function paint(){
  if(!field.isConnected)return;
  const bars=group>1;
  let html='';
  for(let i=0;i<n;i+=group){
   const span=Math.min(group,n-i);
   const part=span<group;
   const pct=span*unitWidth;
   const on=bars;
   html+='<span class="gl-mark'+(on?' gl-block':'')+(part?' gl-bit':'')+'" style="left:'+i*unitWidth+'%;width:'+pct+'%">'+
      (on?'<b>'+dec(span)+'</b>':'<i'+(flip?' class="gl-face"':'')+'>'+small+'</i><b>'+(i+1)+'</b>')+'</span>';
  }
  row.innerHTML=html;
  row.classList.toggle('gl-tiny',group>1);
  row.style.setProperty('--part',100*n/ratio+'%');
  if(n>=target){
   end.hidden=false;
   end.style.left='calc(var(--start) + var(--scale) * '+(target/ratio)+')';
  }
  if(done&&rest)seq.innerHTML='<span class="gl-leftover" style="left:'+(n/ratio*100)+'%"></span>';
 }
 function freeze(){
  field.removeAttribute('role');field.removeAttribute('tabindex');
  for(const a of ['aria-valuenow','aria-valuemin','aria-valuemax','aria-valuetext'])field.removeAttribute(a);
  field.setAttribute('aria-label','Vehicle line');field.setAttribute('role','img');
  field.classList.add('gl-fixed');
 }
 function park(step){
  if(done||mark===null)return;
  if(!n)freeze();
  n=Math.min(n+step,count);
  paint();
  const caption=n===target?'The green arrow shows where they reach.':
   n<target?'Keep going to '+dec(target)+'.':n===count?'See the whole line.':group>1?'One full band holds '+dec(group)+'.':'Add another or show them all.';
  text(dec(n)+' '+unit(s,n),caption,s);
  actions();
  if(n<=32)speak('n'+n);else chime();
 }
 function finish(){
  if(mark===null||!n)return;
  done=true;n=count;if(s===3&&l===9)save('ruler',1);
  paint();
  const plural=count===1?' fits!':' fit!';
  const msg=act?act[0]:dec(count)+' '+unit(s,count)+plural;
  const body=act?act[1]:(rest?distance(rest)+' left.':'Right to the end.')+(group>1?' Each full band holds '+dec(group)+'.':'');
  text(msg,body,s);
  const bike=s===9&&l===17;
  foot(resetBtn()+(rest?btn('try',bike?'Try a bike':'Try one more','','gl-gold'):'')+
    (s===13&&l===17?btn('train','Train','next'):chooseBtn()));
  wire();
  bind('try',()=>extra(bike));
  bind('train',()=>guess(17,24));
  speak(resultVoice);
 }
 function extra(bike){
  zoom=true;
  const next=bike?6:s,span=P(next).meters;
  const fraction=rest/span;
  const pov=limit(fraction,.001,1)*100;
  const diff=(Math.round(span*1e6)-Math.round(rest*1e6))/1e6;
  const body=bike?'One tire peeks past the line.':s===3&&l===9?'7.29 in stick out.':s===11&&l===17?'About 5.18 m stick out.':distance(diff)+' past the end.';
  text(bike?'Try a bike!':'One more?',body);
  field.classList.add('gl-detail');
  field.innerHTML='<div class="gl-inset"><div class="gl-hole"><div class="gl-close-pic" style="--gap:'+pov+'%">'+
    '<span class="gl-clipline" style="left:'+pov+'%"></span>'+
    '<div class="gl-extra-art'+(flip?' gl-face':'')+'">'+pic(next)+'</div></div></div></div>';
  const line=field.querySelector('.gl-close-pic'), nextAspect=artAspect(pic(next));
  const resize=()=>{
   const box=line.parentElement;
   line.style.width=Math.min(box.clientWidth,(box.clientHeight-8)/nextAspect)+'px';
  };
  resize();
  if(window.ResizeObserver){
   const obs=new ResizeObserver(()=>{if(line.isConnected)resize();else obs.disconnect()});obs.observe(line.parentElement);
  }
  foot(resetBtn()+chooseBtn()+btn('return','See all','eye','gl-gold'));
  wire();bind('return',()=>{
   const old=mark;
   guess(a,b);
   const fresh=$('.gl-field');
   fresh.dispatchEvent(new CustomEvent('gl-return',{detail:old}));
  });
  speak(bike?'gBike':'gTry');
 }
 field.addEventListener('gl-return',e=>{moveMark(e.detail);freeze();n=count;finish()},{once:true});
 text(question,'Tap the line to mark your guess.',s);
 place();
 speak(hint);
}
function race(){
 let picked=0;
 frame('Which is longer?','race',()=>picked?'gRaceEnd':'gRace',
 '<div class="gl-cards">'+[11,12].map(i=>btn('race'+i,iconPic(i)+'<span>'+name(i)+'</span>','','gl-card')).join('')+'</div>'+
 '<div class="gl-note" aria-live="polite">Tap the jet or the truck.</div><div class="gl-actions">'+btn('other','Compare','choose')+'</div>');
 const pick=i=>{
  picked=i;
  const cards=$('.gl-cards');
  cards.className='gl-races';
  const rows=[9,10,11,12];
  cards.innerHTML=rows.map(id=>{
    const v=pic(id);
    return '<div class="gl-lane'+(id===i?' gl-chosen':'')+'"><span>'+name(id)+'</span><div class="gl-tarmac"><div class="gl-unit" style="width:'+(100*P(id).meters/P(12).meters)+'%">'+v+'</div></div></div>';
   }).join('');
  const ratio=Math.max(...rows.map(j=>P(j).meters/P(12).meters*artAspect(pic(j))));
  function align(){
   if(!cards.isConnected)return;
   const first=$('.gl-tarmac');
   const free=first.parentElement.clientWidth-first.previousElementSibling.offsetWidth-6;
   cards.style.setProperty('--lane',Math.min(free,(first.clientHeight-2)/ratio)+'px');
  }
  align();
  if(window.ResizeObserver){
   const obs=new ResizeObserver(()=>{if(cards.isConnected)align();else obs.disconnect()});obs.observe(cards);
  }
  $('h2').textContent='The truck is longer!';
  $('.gl-note').textContent='Noses together. See how far the trailer goes?';
  $('.gl-actions').innerHTML=btn('replay','Again','redo')+btn('jets','Two jets','next','gl-gold');
  bind('replay',race);bind('jets',()=>guess(11,17));
  speak('gRaceEnd');
 };
 bind('race11',()=>pick(11));bind('race12',()=>pick(12));bind('other',()=>choose(11,12));
 speak('gRace');
}
window.compare=(a,b)=>{choose(a,b);speak('gChoose')};
window.race=race;window.guess=guess;
})();
