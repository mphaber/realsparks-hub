/* Compare two steady speeds at a shared instant. Distances are always in meters. */
(()=>{
'use strict';
const $=id=>document.getElementById(id), rm=matchMedia('(prefers-reduced-motion: reduce)');
const actor=id=>'actors/'+id+(id===20?'.svg':'.webp');
const moon=384400000;
const num=n=>n.toLocaleString('en-US',{maximumFractionDigits:2});
const unit=(n,one,many=one+'s')=>num(n)+' '+(Math.abs(n-1)<1e-6?one:many);
function brief(n){
 if(n>=1e15)return num(n/1e15)+' quadrillion';
 if(n>=1e12)return num(n/1e12)+' trillion';
 if(n>=1e9)return num(n/1e9)+' billion';
 if(n>=1e6)return num(n/1e6)+' million';
 return num(n)
}
function fine(n){
 if(n>0&&n<.01)return n.toExponential(1).replace('e-',' × 10⁻').replace(/(⁻)(\d+)/,(m,s,k)=>s+k.split('').map(x=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[x]).join(''));
 return num(n);
}
function time(t){
 if(t===0)return '0 s';
 if(t<.000001)return fine(t*1e9)+' ns';
 if(t<.001)return fine(t*1e6)+' µs';
 if(t<.1)return fine(t*1000)+' ms';
 if(t<60)return num(t)+' s';
 if(t<3600)return num(t/60)+' min';
 if(t<86400)return num(t/3600)+' hr';
 if(t<31557600)return unit(t/86400,'day');
 return brief(t/31557600)+' yr'
}
function dist(d){
 if(!d)return '0 m';
 if(d<1e-9)return 'under 1 nm';
 if(d<1e-6)return fine(d*1e9)+' nm';
 if(d<.0001)return fine(d*1e6)+' µm';
 if(d<.01)return fine(d*1e3)+' mm';
 if(d<1)return fine(d*100)+' cm';
 if(d<1000)return num(d)+' m';
 return num(d/1000)+' km'
}
function results(a,b,length){
 const v=[pages[a].speed,pages[b].speed],w=Number(v[1]>v[0]),times=v.map(s=>length/s);
 return {v,w,times,duration:times[w],fractions:v.map(s=>s/v[w]),ratio:v[w]/v[1-w]}
}
window.speedRace=results;
let state=null,raf=0;
function halt(){cancelAnimationFrame(raf);raf=0;if(state)state.running=false}
window.finishGame=()=>{halt();if(state?.sound)try{state.sound.stop()}catch{} state=null};
const leave=()=>closePanel();
const close='<button class="circle" id="rBack" title="Back to the book" aria-label="Back to the book"><i></i></button>';
const gameHead=(name,cls='')=>'<header class="rHeader '+cls+'"><h2>'+icon('race')+name+'</h2>'+close.replace('<i></i>',icon('close'))+'</header>';
function mount(html,title){
 window.finishGame();window.openPanel(html);$('panel').scrollTop=0;$('panel').setAttribute('aria-label',title);$('rBack').onclick=leave;
}
window.compare=(a=8,b=14,length=10)=>{
 const row=i=>'<div class="pickLane"><label for="pick'+i+'">Lane '+(i+1)+'</label><img alt="" id="face'+i+'"><div class="rSelect"><select id="pick'+i+'">'+pages.slice(1).map(p=>'<option value="'+p.id+'">'+p.name+'</option>').join('')+'</select></div></div>';
 mount('<section class="chooser">'+gameHead('Choose two racers')+'<div class="rPair">'+row(0)+'<strong>vs</strong>'+row(1)+'</div><div class="chooserButtons"><button class="gold" id="lineup">'+icon('race')+'To the track</button><button id="surprise">Surprise me</button></div><h3>Try a race</h3><div class="suggestions"></div></section>','Choose two racers');
 const ids=[a,b];
 function refresh(){
  ids.forEach((id,i)=>{
   const sel=$('pick'+i);sel.value=id;$('face'+i).src=actor(id);
   for(const opt of sel.options)opt.disabled=+opt.value===ids[1-i];
   sel.onchange=()=>{ids[i]=+sel.value;refresh();fx('tick')}
  });
 }
 refresh();
 $('lineup').onclick=()=>race(...ids,length);
 $('surprise').onclick=()=>{
  const first=Math.floor(Math.random()*26)+1;
  ids[0]=first;ids[1]=(first+Math.floor(Math.random()*25))%26+1;
  refresh();fx('fly')
 };
 [[8,14,'Catch the cheetah'],[17,18,'A close call'],[3,26,'Snail vs. light'],[23,26,'To the Moon',moon]].forEach(([p,q,title,len])=>{
  const el=document.createElement('button');
  el.innerHTML='<span><img src="thumbs/'+p+'.webp" alt=""><img src="thumbs/'+q+'.webp" alt=""></span>'+title;
  el.onclick=()=>race(p,q,len);document.querySelector('.suggestions').append(el)
 });
 $('pick0').focus({preventScroll:true})
};
const short=id=>id===8?'Runner':pages[id].name;
function lane(id,i){
 return '<div class="rLane lane'+i+'"><div class="rLine"><div class="rWalk" id="walk'+i+'"></div><div class="rMarker" id="mark'+i+'" hidden><span>Your mark</span></div><div class="rRacer" id="runner'+i+'"><img draggable="false" src="'+actor(id)+'" alt="'+pages[id].name+'"><b></b></div></div></div>'
}
const choice=(i,id)=>'<button class="rChoice" id="win'+i+'" aria-pressed="false"><img src="'+actor(id)+'" alt="">'+short(id)+'</button>';
window.race=function race(a=8,b=14,length=10){
 const ids=[a,b];
 mount(`<section class="stadium ${length===moon?'lunar':''}">
  <header class="rHeader"><h2>${icon('race')}<span>Race day</span></h2>
   <button id="change">${icon('compare')}<span>Racers</span></button>
   <div class="rSelect"><select id="course" aria-label="Track length"><option value="10">10 meters</option><option value="100">100 meters</option><option value="${moon}">To the Moon</option></select></div>
   <button class="circle" title="How to race" id="explain" aria-label="How to race">${icon('help')}</button>
   ${close.replace('<i></i>',icon('close'))}</header>
  <div class="rSay">
   <h2 id="rTitle" aria-live="polite">Who gets to the ribbon first?</h2>
   <div id="pred">${choice(0,a)}${choice(1,b)}<button id="listen" class="circle" aria-label="Hear how to play">${icon('speaker')}</button></div>
   <p id="verdict" hidden></p>
  </div>
  <div class="raceField" id="field">
    <div class="ground"></div><div class="tapes"><i></i></div>
    <div class="raceLanes">${lane(a,0)}${lane(b,1)}</div>
    
    <button id="setMark" hidden aria-label="Place your guess on the track" tabindex="-1"></button>
  </div>
  <div class="rDash">
   <div class="rValues" id="values" hidden><div id="score0"></div><strong id="elapsed"></strong><div id="score1"></div></div>
   <div class="scrubRow"><span id="rStart">Start</span><input type="range" min="0" max="1000" step="1" value="0" id="moveClock" aria-label="Guess the other racer’s position"><span id="rEnd"></span></div>
   <div class="rButtons"><button id="rethink">New guess</button><button id="slow" aria-pressed="false">Slow motion</button><button id="run" class="gold">${icon('play')}Race!</button><button id="step" aria-label="Advance one step" title="Advance one step">${icon('play')}Step</button><button id="clocks" hidden>Times</button><button id="again" hidden>${icon('replay')}Replay</button></div>
   <p class="rNote" id="timing"></p>
  </div>
 </section>`,'Race day');
 // All six painted poses are preloaded. Position comes only from the shared clock.
 const frames=ids.map(id=>[8,14].includes(id)&&!rm.matches?Array.from({length:6},(_,j)=>{let im=new Image();im.src='actors/'+id+'-'+j+'.webp';return im}):[]);
 const runners=ids.map((_,i)=>$('runner'+i).querySelector('img'));
 const math=results(a,b,length),{v,w,times,duration,fractions,ratio}=math;
 const slider=$('moveClock'),run=$('run'),title=$('rTitle');
 const r=state={ids,length,playing:false,running:false,progress:0,win:null,guess:null,slow:false};
 $('course').value=length;
 $('course').onchange=e=>race(a,b,+e.target.value);
 $('change').onclick=()=>compare(a,b,length);
 $('listen').onclick=()=>speaking==='pick'?stopVoice():say('pick');
 $('rEnd').textContent=dist(length);
 $('slow').hidden=rm.matches;
 $('rethink').hidden=true;
 $('step').hidden=true;
 function scale(){
  const seconds=r.slow?12:4;
  const scaled=duration>seconds?'Sped up '+brief(duration/seconds)+'×':'Slowed '+brief(seconds/duration)+'×';
  return rm.matches?'Each step is one tenth of the race.':scaled+' · '+seconds+' seconds on screen';
 }
 function predict(i){
  r.win=i;r.guess=r.guess??.5;slider.disabled=false;
  $('win0').setAttribute('aria-pressed',String(i===0));$('win1').setAttribute('aria-pressed',String(i===1));
  $('rethink').hidden=false;$('setMark').hidden=false;
  $('mark'+i).hidden=true;$('mark'+(1-i)).hidden=false;
  const other=ids[1-i];
  title.textContent=other===8?'Where will you be?':([1,6,20,21,24,26].includes(other)?'Mark the other lane.':'Where will the '+short(other).toLowerCase()+' be?');
  $('timing').textContent='Tap the track or slide your mark. Then start the race.';
  $('rStart').textContent='My guess';
  slider.value=Math.round(r.guess*1000);
  mark();fx('tick');
 }
 function mark(){
  r.guess=+slider.value/1000;
  $('mark'+(1-r.win)).style.left=r.guess*100+'%';
  const label=dist(length*r.guess);
  $('mark'+(1-r.win)).firstChild.style.transform='translate('+(r.guess<.15?'-22%':r.guess>.85?'-78%':'-50%')+',-10%)';
  $('mark'+(1-r.win)).firstChild.textContent=label;
  slider.setAttribute('aria-valuetext',label)
 }
 for(const i of [0,1])$('win'+i).onclick=()=>predict(i);
 const tap=$('setMark');
 function spot(e){
  const box=tap.getBoundingClientRect();
  slider.value=Math.round((e.clientX-box.left)*1000/box.width);mark()
 }
 tap.onpointerdown=e=>{tap.setPointerCapture(e.pointerId);spot(e)};
 tap.onpointermove=e=>{if(tap.hasPointerCapture(e.pointerId))spot(e)};
 tap.onclick=e=>{if(!e.detail)slider.focus()};
 $('rethink').onclick=()=>race(a,b,length);
 $('slow').onclick=()=>{r.slow=!r.slow;$('slow').setAttribute('aria-pressed',String(r.slow));if(r.playing)note();fx('tick')};
 slider.disabled=true;
 $('timing').textContent='Pick a winner and mark the other lane. Or just tap Race!';

 function reveal(){
  if(r.playing)return;
  r.playing=true;stopVoice();
  $('setMark').hidden=true;$('pred').hidden=true;$('values').hidden=false;
  $('verdict').hidden=false;
  $('step').hidden=false;$('rethink').hidden=false;
  slider.disabled=false;slider.setAttribute('aria-label','Race replay');slider.value=0;
  $('rStart').textContent='Time';
  $('rEnd').textContent=time(duration);
 }
 function note(){
  $('timing').textContent=scale()+(length===10?' · Steady speeds':' · Imagine holding these speeds all the way.');
 }
 function buttons(){
  const done=r.progress>=1;
  $('again').hidden=!done;run.hidden=done;$('step').hidden=done;$('clocks').hidden=!done;$('slow').hidden=rm.matches||done;
  $('again').innerHTML=icon('replay')+'Replay';
  run.innerHTML=rm.matches?icon('race')+'Finish':r.running?icon('pause')+'Freeze':icon('play')+'Go';
  if(!done){
   title.textContent=r.running?'Off they go!':'Freeze!';
   $('verdict').textContent='Drag the clock to move both racers together.';
  }
  note()
 }
 function draw(t){
  const wasDone=r.progress===1;
  r.progress=Math.max(0,Math.min(t,1));
  const p=r.progress,elapsed=p*duration;
  slider.value=Math.round(p*1000);slider.setAttribute('aria-valuetext',time(elapsed));
  $('elapsed').textContent=time(elapsed);
  ids.forEach((id,i)=>{
   const x=fractions[i]*p;
   if(frames[i].length){
    const cycles=(id===8?5:6)*(length===10?1:1.5)*Math.min(1,fractions[i]*5.6);
    const frame=frames[i][p===1?0:Math.floor(p*6*cycles)%6];
    if(frame.naturalWidth&&runners[i].src!==frame.src)runners[i].src=frame.src
   }
   
   $('walk'+i).style.width=100*x+'%';$('runner'+i).style.left=100*x+'%';
   $('runner'+i).classList.toggle('tiny',x<.018&&p>0);
   $('score'+i).innerHTML='<b>'+short(id)+'</b> '+dist(length*x);
  });
  if(p===1){
   halt();
   const tiny=fractions[1-w]<.018;
   title.textContent=(r.win===w?'You called it! ':'')+(ids[w]===8?'You win!':ids[w]===1?'Moving plates win!':short(ids[w])+' wins!');
   const left=dist(length*fractions[1-w]),lower=short(ids[1-w]);
   const text=(tiny&&left==='under 1 nm')?lower+' moved less than a billionth of a meter.':(ids[1-w]===8?'You went ':lower+' went ')+left+'.';
   const guess=r.win!==null?' You marked '+dist(length*r.guess)+'.':'';
   $('verdict').textContent=text+guess;
   buttons();if(!wasDone)fx('bell')
  }else if(wasDone)buttons()
 }
 function hold(){halt();buttons()}
 function frame(now){
  if(state!==r||!r.running)return;
  const dt=Math.max(0,Math.min(.15,(now-r.start)/1000));r.start=now;
  draw(r.progress+dt/(r.slow?12:4));
  if(r.running)raf=requestAnimationFrame(frame)
 }
 function play(){
  if(r.running){hold();return}
  const first=!r.playing;
  reveal();
  if(r.progress>=1)draw(0);
  if(rm.matches){draw(first||r.progress===0?.1:1);if(r.progress<1)buttons();return}
  fx('tick');r.start=performance.now();r.running=true;buttons();raf=requestAnimationFrame(frame)
 }
 run.onclick=play;$('again').onclick=play;
 $('step').onclick=()=>{halt();reveal();draw(Math.min(1,(Math.floor(r.progress*10+.00001)+1)/10));buttons()};
 slider.oninput=()=>{
  if(!r.playing){mark();return}
  halt();draw(+slider.value/1000);buttons()
 };
 slider.onpointerdown=()=>{if(r.playing)hold()};
 $('explain').onclick=()=>{
  if(r.running)hold();
  
  const answers=r.playing?'<h3>Across '+dist(length)+'</h3>'+ids.map((id,i)=>'<p><b>'+short(id)+'</b> · '+pages[id].measurement+' · '+time(times[i])+'</p>').join('')+'<p>'+short(ids[w])+' moves about '+brief(ratio)+' times as fast.</p>':'';
  const el=document.createElement('dialog');el.className='rExplain';
  el.innerHTML='<h2>One clock, two lanes</h2>'+answers+(r.playing?'':'<p>Guess who will touch the red ribbon first. Put a mark where you think the other racer will be.</p>')+'<p>Both start together at their example speeds. The dots under them show their distances. A dotted ring marks a move too small to see.</p>' +'<p>Imagine both could keep going at the same speed, even on the way to the Moon. A real cheetah can only sprint for a little while!</p><button class="gold">Back to the race</button>';
  $('panel').append(el);el.onclose=()=>el.remove();el.querySelector('button').onclick=()=>el.close();
  el.onkeydown=e=>e.stopPropagation();el.showModal()
 };
 $('clocks').onclick=$('explain').onclick;
};
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&state?.running){if($('run'))$('run').click();else closePanel()}
});
function rumble(){
 if(!effects)return;
 ambient();unlock();const c=audioCtx;if(!c)return;
 try{
  let src=c.createBufferSource(),buf=c.createBuffer(1,Math.floor(c.sampleRate*2.2),c.sampleRate),data=buf.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  src.buffer=buf;const low=c.createBiquadFilter(),g=c.createGain();low.type='lowpass';low.frequency.value=270;
  const t=c.currentTime;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.78,t+.085);g.gain.exponentialRampToValueAtTime(.12,t+.5);g.gain.linearRampToValueAtTime(.36,t+.81);g.gain.exponentialRampToValueAtTime(.0001,t+2.1);
  src.connect(low);low.connect(g);g.connect(c.destination);src.start();state.sound=src
 }catch{}
}
window.thunder=()=>{
 mount(`<section class="boom">${gameHead('Count to thunder')}<div class="rain">
 <h2 id="count">Watch the sky</h2><p id="thText">Count the seconds from the flash to the rumble.</p></div>
 <div class="rButtons"><button id="near" class="gold">Close storm</button><button id="far">Far storm</button><button id="thVoice" class="circle" aria-label="Listen">${icon('speaker')}</button></div><p class="rNote">A pretend storm, watched from indoors. ${effects?'Sound effects on':'Sound effects off'}</p></section>`,'Count to thunder');
 $('thVoice').onclick=()=>say('thunder');
 const storm=n=>{
  window.finishGame();stopVoice();
  const r=state={running:true,start:performance.now()};
  const sky=document.querySelector('.rain');
  sky.classList.add('lit');
  $('thText').textContent='Flash! Count with Dot…';
  let last=-1;
  function tick(now){
   if(state!==r)return;
   const sec=Math.max(0,Math.floor((now-r.start)/1000));
   if(last!==sec){
    if(sec>0)sky.classList.remove('lit');
    last=sec;$('count').textContent=sec||'Flash!';
    if(sec<n)fx('tick');
   }
   if(sec<n)raf=requestAnimationFrame(tick);
   else{
    r.running=false;rumble();$('count').textContent='Rumble!';
    $('thText').textContent=n+' seconds. The sound traveled about '+(n*343).toLocaleString('en-US')+' meters.'
   }
  }
  raf=requestAnimationFrame(tick)
 };
 $('near').onclick=()=>storm(3);$('far').onclick=()=>storm(6)
};
})();
