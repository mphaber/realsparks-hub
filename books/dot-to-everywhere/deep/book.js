(()=>{
'use strict';
const $=s=>document.getElementById(s), sound=window.DeepSound;
const icons={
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
const items=window.stops, get=i=>items[i-1], two=i=>('0'+i).slice(-2);
const artDesc=['A gold leaf floats in a puddle reflecting a patch of blue sky.','A little brown bird scatters drops over a stone birdbath.','A toy duck bobs among little fountains.','A swimmer in an orange cap glides over the blue tiles of a pool.','A splash sends bubbles below the surface beside diving platforms.','Orange fish swim in golden light between ribbons of green kelp.','A yellow laboratory on stilts sits among corals.','Red chimney-shaped sponges grow on a sunlit ledge.','Broad sheets of golden coral overlap like plates.','A tiny boat floats beside a dark circle in a reef.','A shoal glimmers as the last light fades.','A ring of mussels surrounds a bright blue brine pool.','A luminous jellyfish trails bright threads in the darkness.','A submersible shines a light over a craggy underwater ridge.','Dark plumes curl from warm chimneys among white crabs.','A soft pool of light catches the railing on the bow of Titanic.','A string of ocean instruments rises from the flat seafloor.','The white submersible Alvin shines a beam into deep blue water.','The steep walls of a trench frame a tiny light below.','A pale shrimp-like animal rests on the soft ocean floor.','A tall drill rig rises above the land at sunset.','Layers of stone grow warmer with depth.','Tiny seams of molten orange fill the spaces between rocks.','A rough diamond catches the light deep inside a rock.','Translucent yellow and green minerals crowd together.','A wave spreads through layers of warm red rock.','A ribbon of darker rock bends downward.','Streams of liquid metal swirl like ribbons of gold.','Golden facets catch the light inside a ball of solid metal.','A point of light glows in rings of gold at the center of Earth.'];
const readKey='dot.deep.place.v1',save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}},load=k=>{try{return localStorage.getItem(k)}catch{}};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const dot=makeDot($('friend')),book=$('book'),panel=$('panel'),inside=$('inside');
let pending=0,page=0,last=0,activeVoice=null,stamp=0,swipe=null,suppress=false;
// Deep has its own first-visit marker. Respect places saved before the greeting changed.
const metKey='dot.met.deep',guide=$('dot'),dock=$('wayfinder');
const greeted=!!(load(metKey)||load('dot.deep.tap.v1')||load(readKey)||load('dot.deep.ride.v1'));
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
const voiced=new Audio();
function hush(){
 ++stamp;voiced.pause();voiced.onended=voiced.onerror=null;sound.duck(false);
 if(activeVoice){activeVoice.innerHTML=activeVoice.dataset.was;activeVoice.removeAttribute('aria-pressed');activeVoice=null}
}
function speak(kind,b){
 const again=activeVoice===b;hush();if(again)return;
 const key=stamp;
 b.dataset.was=b.innerHTML;activeVoice=b;b.innerHTML=icon('pause')+'Stop';b.setAttribute('aria-pressed','true');
 sound.ambient();sound.duck(true);
 voiced.src='voices/'+page+'-'+kind+'.mp3';
 voiced.onended=()=>{if(stamp===key)hush()};
 const fail=()=>{if(stamp!==key)return;hush();b.innerHTML=icon('replay')+'Try again';$('announce').textContent='Could not play this story. Tap to try again.'};
 voiced.onerror=fail;voiced.play().catch(fail);
}
const modal=window.modal=(content,cls)=>{
 settleDot();hush();panel.className=cls;inside.innerHTML=content;panel.setAttribute('aria-label',inside.querySelector('h2')?.textContent||'Depth games');
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;
 return inside;
};
const hidePanel=window.hidePanel=()=>{if(panel.open){hush();panel.close();inside.replaceChildren()}};
$('close').onclick=hidePanel;
panel.addEventListener('cancel',e=>{e.preventDefault();hidePanel()});
panel.addEventListener('click',e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hidePanel()}});
const ports=$('ports');
function makePorts(){
 const space=$('turn').clientWidth-$('prev').offsetWidth-$('next').offsetWidth-4*innerWidth/100;
 const unit=parseFloat(getComputedStyle(ports).gap)||7;
 if(!ports.firstChild)ports.innerHTML='<button></button>';
 ports.style.removeProperty('--ring');
 const w=ports.firstChild.offsetWidth;
 let n=Math.max(1,Math.min(7,Math.floor((space+unit)/(unit+w))));
 if(n%2===0)n--;
 if(n<3 && (space-2*unit)>=93){n=3;ports.style.setProperty('--ring',Math.floor((space-2*unit)/3)+'px')}
 const start=Math.max(1,Math.min(31-n,page-Math.floor(n/2)));
 if(ports.dataset.stamp===[start,n,page].join('_'))return;
 ports.dataset.stamp=[start,n,page].join('_');
 const focused=ports.contains(document.activeElement);
 ports.innerHTML=items.slice(start-1,start+n-1).map(s=>'<button data-id="'+s.id+'" style="background-image:url(thumbs/'+s.id+'.webp)" aria-label="'+s.name+'" title="'+s.name+'" '+(s.id===page?'aria-current="page"':'')+'></button>').join('');
 if(focused)ports.querySelector('[aria-current]').focus({preventScroll:true});
}
function fit(){
 if(!page)return;
 makePorts();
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
 book.style.setProperty('--ph',Math.round(bottom+innerHeight*.095)+'px');
 book.style.setProperty('--fade',Math.round(outer.height-bottom-innerHeight*.045)+'px');
}
function floaters(id){
 let type=id>=21?'ember':id>=11?'spark':'bubble',a='';
 if(!reduced.matches&&![1,2,10,21].includes(id)){
  for(let i=0;i<(type==='bubble'?23:40);i++){
   const rnd=Math.random,d=type==='bubble'?3+rnd()*10:1+rnd()*3;
   a+='<b class="'+type+'" style="left:'+(21+rnd()*78)+'%;width:'+d+'px;height:'+d+'px;--o:'+(rnd()*.6+.2)+';--dur:'+(9+rnd()*18)+'s;--delay:-'+rnd()*24+'s"></b>';
  }
 }
 $('floaters').innerHTML=a;
}
function paint(id,prev=0){
 const token=++pending,bg=$('paint'),im=new Image(),path='art/'+id+'.webp';
 const hue=id<=10?'#032e3b':id<=20?'#021e36':id<=24?'#221e27':'#2b1720';
 book.style.setProperty('--hue',hue);
 $('lamp').classList.toggle('on',id>=12&&id<=20);
 floaters(id);im.alt='';
 if(id===4)im.classList.add('anchor');
 im.style.setProperty('--focus',({1:58,3:68,4:76,6:65,10:65,14:70,16:66,20:61,21:44,24:61}[id]||55)+'%');
 const show=()=>{
  if(token!==pending||page!==id||im.isConnected)return;im.onload=null;
  while(bg.children.length>1)bg.firstChild.remove();
  const old=bg.lastElementChild;
  bg.append(im);
  if(reduced.matches||!old){old?.remove();return}
  const v=Math.sign(id-prev),time=720;
  old.animate([{opacity:1},{opacity:0,transform:'translateY('+(-v*8)+'%) scale(1.12)'}],{duration:time,easing:'ease',fill:'forwards'}).onfinish=()=>old.remove();
  im.animate([{opacity:.07,transform:'translateY('+v*7+'%) scale(1.1)'},{opacity:1,transform:'none'}],{duration:time,easing:'cubic-bezier(.2,.66,.3,1)'})
 };
 im.onload=show;im.src=path;if(im.complete&&im.naturalWidth)show();
 for(let next of [id-1,id+1])if(get(next)){const pre=new Image();pre.src='art/'+next+'.webp'}
}
function move(id,ride=false){
 id=Number(id);if(!get(id))return;
 hush();
 const st=get(id),prev=page;
 if(prev||ride||id!==4)settleDot();
 last=prev&&prev!==id?prev:id===1?2:id-1;
 page=id;save(readKey,id);
 if(id!==prev||!$('paint').lastChild)paint(id,prev);
 sound.setPage(id,prev?Math.sign(id-prev):0);
 if(ride){$('announce').textContent='';return}
 $('picture').classList.toggle('hasWave',id>=22);$('waveButton').hidden=id<22;
 const txt=(key,v)=>$(key).textContent=v;
 $('sectionIcon').innerHTML=icon(id<21?'wave':'rock');
 txt('where',two(id)+'  ·  '+st.place);txt('title',st.name);
 $('title').classList.toggle('narrow',st.name.split(' ').some(w=>w.length>10)||st.name.length>14);
 txt('height',st.size);txt('story',st.story);
 txt('announce',st.name+', '+st.size+' deep. '+st.story);
 $('peek').setAttribute('aria-label',artDesc[id-1]+' Look closer.');
 $('prev').disabled=id===1;
 $('next').innerHTML=id===30?'<span>To the top</span>'+icon('up'):'<span>Deeper</span>'+icon('down');
 guide.setAttribute('aria-label','Ask Dot about '+st.name);
 $('gauge').setAttribute('aria-label','Compare '+get(last).name+' and '+st.name);
 $('gauge').title='Compare with '+get(last).name;
 dot.classList.toggle('quiet',id===16);
 dot.classList.toggle('wondering',[10,13,20,28,30].includes(id));
 const proportion=get(last).meters/st.meters;
 $('then').style.height=(100*Math.min(1,proportion))+'%';
 $('then').style.display=proportion<1&&prev?'block':'none';
 $('now').getAnimations().forEach(a=>a.cancel());
 if(!reduced.matches){
  $('now').animate([{transform:'scaleY('+Math.min(1,prev?proportion:0)+')'},{transform:'scaleY(1)'}],{duration:1050,easing:'cubic-bezier(.15,.65,.3,1)'});
  if(prev&&id!==prev){
   $('caption').animate([{opacity:.23,transform:'translateX(-6px)'},{opacity:1,transform:'none'}],{duration:440,easing:'ease-out'});
  }
 }
 fit();
}
window.rideScene=id=>move(id,true);
const go=window.goDeep=id=>{hidePanel();move(id)};
function onward(){if(page===20){hidePanel();deepGame('guess',20)}else go(page===30?1:page+1)}
$('prev').onclick=()=>go(page-1);$('next').onclick=onward;
ports.onclick=e=>{const id=+e.target.dataset.id;if(id===page)closer();else if(id)go(id)};
$('cover').onclick=()=>go(4);
$('read').onclick=e=>speak('story',e.currentTarget);
$('compare').onclick=()=>{sound.cue('open');deepGame(page===20?'guess':'pair',page)};
$('waveButton').onclick=()=>traceWaves(page);
$('stack').onclick=()=>{sound.cue('open');deepGame('stack',page)};
$('gauge').onclick=()=>{sound.cue('open');deepGame('pair',last,page)};
$('dot').onclick=()=>{
 sound.cue(page===20?'knock':'dot');
 settleDot();
 modal('<div id="popDot"></div><p class="preface">Dot wonders</p><h2 class="head">'+get(page).question+'</h2><div class="row"><button id="hear">'+icon('speaker')+'Hear it</button><button id="follow" class="gold">Follow Dot '+icon('arrow')+'</button></div>','ask');
 makeDot($('popDot')).classList.add('wondering');
 $('hear').onclick=e=>speak('question',e.currentTarget);$('follow').onclick=onward;
};
function closer(){
 const s=get(page);sound.cue('open');
 modal('<div id="zoompic"><img src="art/'+page+'.webp" alt="'+artDesc[page-1]+'" draggable="false"><div class="row"><button id="minus" aria-label="Zoom out">−</button><button id="plus" aria-label="Zoom in">+</button></div></div><div id="detail"><div><h2>'+s.name+'</h2><p>'+s.extra+'</p><a href="sources.html#stop-'+page+'">'+s.metric+' · Field notes '+iconLink()+'</a></div><button class="gold" id="readMore">'+icon('speaker')+'Read to me</button></div>','see');
 $('readMore').onclick=e=>speak('extra',e.currentTarget);
 const zone=$('zoompic'),img=zone.querySelector('img');
 let z=1,x=0,y=0,pointers=new Map(),pinch=0,moved=0;
 function change(scale){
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
 $('plus').onclick=()=>change(z+.6);$('minus').onclick=()=>change(z-.6);change(1);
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
 if((Math.abs(dx)>Math.abs(dy)?dx:dy)<0)onward();else if(page>1)go(page-1);
 setTimeout(()=>suppress=false,400)
};
$('peek').onpointercancel=()=>swipe=null;
$('picture').onpointermove=e=>{if(page<12||page>20||reduced.matches)return;
 $('lamp').style.setProperty('--x',e.clientX+'px');$('lamp').style.setProperty('--y',e.clientY+'px');
};
$('map').onclick=()=>{
 sound.cue('open');
 modal('<p class="preface">All 30 stops</p><h2 class="head">Where to?</h2><div class="places">'+items.map(s=>'<button data-stop="'+s.id+'" '+(page===s.id?'aria-current="page"':'')+'><img src="thumbs/'+s.id+'.webp" alt=""><strong>'+two(s.id)+'</strong><span>'+s.name+'</span></button>').join('')+'</div>','atlas');
 inside.querySelectorAll('[data-stop]').forEach(btn=>btn.onclick=()=>go(btn.dataset.stop));
 if(page>9)inside.querySelector('[aria-current]').scrollIntoView({block:'center'})
};
$('tour').onclick=()=>{
 sound.cue('open');
 modal('<p class="preface">Zoom rides</p><h2 class="head">Take a ride with Dot</h2><div class="rides"><button id="dive"><img src="art/6.webp" alt=""><strong>The Dive</strong><span>'+icon('play')+'Pool to seafloor</span></button><button id="core"><img src="art/30.webp" alt=""><strong>To the Center</strong><span>'+icon('play')+'Trench to Earth’s heart</span></button></div><p style="margin-top:1em">Pause anywhere. Drag the little dot to travel at your own speed.</p>','ridepick');
 $('dive').onclick=()=>rideStart(0);$('core').onclick=()=>rideStart(1);
};
function fx(){
 $('fx').innerHTML=icon(sound.enabled?'sound':'off');
 $('fx').setAttribute('aria-pressed',sound.enabled);$('fx').title=(sound.enabled?'Turn off':'Turn on')+' music and effects';
}
$('fx').onclick=()=>{sound.toggle();fx()};
$('full').hidden=!document.fullscreenEnabled&&!document.webkitFullscreenEnabled;
$('full').onclick=async()=>{
 try{
  const d=document,el=d.documentElement;
  if(d.fullscreenElement||d.webkitFullscreenElement)await(d.exitFullscreen||d.webkitExitFullscreen).call(d);else await(el.requestFullscreen||el.webkitRequestFullscreen).call(el);
 }catch{$('full').hidden=true}
};
$('help').onclick=()=>{
 sound.cue('open');
 modal('<p class="preface">Reading together</p><h2 class="head">How far is down?</h2><div class="notes"><p>Measure straight down from the water or ground at each place. We hop between places. Only the rulers share a scale.</p><p><strong>Tap Dot</strong> beside the place name for a question. Tap the painting to zoom in and hear a second story. In the deep sea, move your finger to aim the light. Inside Earth, tap the wave to see what scientists learned from earthquakes. Swipe up or use the right arrow to go deeper.</p><p><strong>Stack pools</strong> to guess a depth, or compare any two places. The mint dot on the gold ruler shows where a shallower stop ended.</p><p><strong>Zoom rides</strong> take you through the ocean and the inside of Earth. Colors help us see the layers. The music note controls sound effects separately from the voice.</p><p>We save your place on this device.</p></div><div class="row"><button id="pool">'+icon('wave')+'Swimming pool</button><button id="extras">'+icon('compare')+'Extra puzzles</button></div><div class="inlinks"><a href="about/">About this book</a><a href="sources.html#stop-'+page+'">Sources</a><a href="../">Bookshelf</a><a href="../go/">Go</a><a href="../fast/">Fast</a><a href="https://realsparks.net/books.html" target="_blank" rel="noopener">All Books</a><a href="https://realsparks.net/" target="_blank" rel="noopener">Real Sparks</a></div>','helpbox');
 $('pool').onclick=()=>go(4);$('extras').onclick=()=>deepGame('surprises',page);
};
window.addEventListener('keydown',e=>{
 if(panel.open||document.body.classList.contains('riding')||e.metaKey||e.altKey||e.ctrlKey)return;
 if(['ArrowRight','ArrowDown'].includes(e.key)){e.preventDefault();onward()}
 else if(['ArrowLeft','ArrowUp'].includes(e.key)){e.preventDefault();if(page>1)go(page-1)}
 else if(e.key==='Escape')hush();
});
window.addEventListener('resize',fit);
window.addEventListener('pagehide',hush);
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
fx();go(get(+load(readKey))?+load(readKey):4);
welcomeDot();
document.fonts.ready.then(fit);
if(window.rideResume)rideResume();
})();
