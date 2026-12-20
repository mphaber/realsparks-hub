/* Dot to Everywhere · Deep. Each chapter plays on the same artwork as the book. */
(()=>{
'use strict';
const posKey='dot.deep.ride.v1',voiceKey='dot.deep.ride.voice';
const get=k=>{try{return localStorage.getItem(k)}catch{return null}};
const put=(k,val)=>{try{if(val===null)localStorage.removeItem(k);else localStorage.setItem(k,val)}catch{}};
const $=id=>document.getElementById(id),ico=n=>window.icon(n);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const titles=['The Dive','To the Center'];
const speaker=new Audio();
speaker.preload='auto';
const countFormat=new Intl.NumberFormat('en-US',{maximumFractionDigits:1});
let ride=null,voice=get(voiceKey)!=='off',token=0,waiting=0,anim=0;
let focusBefore,previousInert=false;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function save(){
  if(!ride)return;
  put(posKey,JSON.stringify({index:ride.index,time:ride.time}));
  ride.saved=performance.now();
}
function hush(){
  ++token;waiting=0;
  speaker.onloadedmetadata=speaker.onplaying=speaker.onerror=speaker.onended=speaker.onwaiting=null;
  speaker.pause();
  DeepSound.duck(false);
}
function narrate(){
  hush();
  if(!ride||!voice||!ride.playing)return;
  const frame=ride.route[ride.step],offset=Math.max(0,ride.time-frame.start);
  if(offset>frame.speech-.08)return;
  const id=token;
  function done(){if(token===id){waiting=0;DeepSound.duck(false)}}
  function failed(){
    if(id!==token||!ride)return;
    done();hush();ride.unavailable=true;buttons()
  }
  speaker.onerror=failed;
  speaker.onended=()=>{
    done();
    // Repeat the arrival knocks in the quiet after Dot asks us to listen.
    if(id===token&&frame.page.id===20)DeepSound.cue('knock')
  };
  speaker.onwaiting=()=>{if(token===id&&!waiting)waiting=performance.now()};
  speaker.onplaying=()=>{if(token===id){waiting=0;DeepSound.duck(true)}};
  DeepSound.ambient();speaker.src='voices/'+frame.page.id+'-ride.mp3';
  if(offset>.05){
    const seek=()=>{if(id===token)try{speaker.currentTime=offset}catch{}};
    if(speaker.readyState>=1)seek();else speaker.onloadedmetadata=seek
  }
  waiting=performance.now();
  try{
    Promise.resolve(speaker.play()).catch(failed)
  }catch{failed()}
}
function control(el,icon,label,show=''){
  el.innerHTML=ico(icon)+(show?'<span>'+show+'</span>':'');
  el.title=label;el.setAttribute('aria-label',label)
}
function buttons(){
  const r=ride;if(!r)return;
  const on=voice&&!r.unavailable;
  control($('rdVoice'),on?'speaker':'mute',r.unavailable?'Retry narration':on?'Turn narration off':'Turn narration on',r.unavailable?'Retry voice':on?'Voice on':'Voice off');
  $('rdVoice').setAttribute('aria-pressed',String(on));
  control($('rdPlay'),r.ended?'replay':r.playing?'pause':'play',r.ended?'Replay ride':r.playing?'Pause ride':'Play ride');
  $('ride').classList.toggle('rdPaused',!r.playing);
  $('ride').classList.toggle('rdFinished',r.ended);
  const action=$('rdVisit');
  if(!r.ended)control(action,'book','Visit this stop','Visit');
  else if(r.index===0)control(action,'down','Guess which goes deeper','Guess');
  else control(action,'up','Back to the puddle','Puddle');
  action.classList.toggle('gold',r.ended);
  $('rdClose').title='Exit to '+r.route[r.step].page.name;
  $('rdClose').setAttribute('aria-label',$('rdClose').title);
}
function reframe(){
  const r=ride,frame=r.route[r.step],page=frame.page;
  $('rdStop').textContent=page.name;
  $('rdStep').textContent=(r.step+1)+' / '+r.route.length;
  $('rdText').textContent=r.ended?page.question:page.ride;
  $('rdDepth').textContent=page.size+' deep';
  $('rdTrack').setAttribute('aria-valuetext',page.name+', '+(r.step+1)+' of '+r.route.length);
  buttons()
}
function paint(force=false){
  const r=ride;
  let i=r.route.length-1;
  while(i>0&&r.route[i].start>r.time)i--;
  const frame=r.route[i],page=frame.page;
  const ended=r.time>=r.total,changed=i!==r.step;
  if(changed){
    hush();r.step=i;r.unavailable=false;
    window.rideScene(page.id);
  }
  if(ended&&r.playing){r.playing=false;hush();save()}
  if(changed||ended!==r.ended||force){
    r.ended=ended;
    reframe();
    if(changed&&r.playing)narrate()
  }
  const f=clamp((r.time-frame.start)/.86,0,1);
  // Interpolate between measured depths only during the cut, then hold the reading.
  const u=!i||!r.playing||reduced.matches?1:f*f*(3-2*f);
  const start=u===1?page.meters:r.route[i-1].page.meters;
  const pools=(start+(page.meters-start)*u)/3;
  const num=pools<100?Math.round(pools*10)/10:Math.round(pools);
  const reading=(page.id===4?'':'≈ ')+countFormat.format(num)+(num===1?' pool':' pools');
  if($('rdPools').textContent!==reading)$('rdPools').textContent=reading;
  const tick=Math.round(r.time*100);
  if(+$('rdTrack').value!==tick)$('rdTrack').value=tick;
  $('rdRail').style.setProperty('--fill',(100*r.time/r.total).toFixed(3)+'%');
}
function step(t){
  const r=ride;
  if(!r||!r.playing)return;
  const dt=clamp((t-r.last)/1000,0,.20);r.last=t;
  if(waiting&&performance.now()-waiting>4000){hush();r.unavailable=true;buttons()}
  if(!waiting){
    const frame=r.route[r.step];
    // Allow a streamed voice clip to finish even if playback buffered on this device.
    const limit=!speaker.paused&&!speaker.ended?frame.start+Math.min(frame.duration-.05,speaker.currentTime+.20):r.total;
    r.time=Math.min(r.total,Math.max(r.time,Math.min(limit,r.time+dt)));
    paint()
  }
  if(t-r.saved>650)save();
  if(r.playing)anim=requestAnimationFrame(step)
}
function pause(){
  if(!ride)return;
  cancelAnimationFrame(anim);ride.playing=false;hush();paint(true);save()
}
function play(){
  const r=ride;if(!r||r.playing)return;
  if(r.ended){r.time=0;paint(true)}
  r.last=performance.now();r.playing=true;r.unavailable=false;
  DeepSound.ambient();buttons();narrate();save();anim=requestAnimationFrame(step)
}
function jump(time,keepPlaying){
  if(!ride)return;
  pause();ride.time=clamp(time,0,ride.total);paint(true);save();
  if(keepPlaying&&!ride.ended)play()
}
function skip(by){
  const r=ride;if(!r)return;
  const i=clamp(r.step+by,0,r.route.length-1);
  jump(r.route[i].start,r.playing)
}
function exit(advance=false){
  const r=ride;if(!r)return;
  const goal=advance&&r.ended,game=goal&&r.index===0;
  const id=goal&&r.index===1?1:r.route[r.step].page.id;
  pause();ride=null;put(posKey,null);
  $('ride').hidden=true;$('ride').replaceChildren();$('ride').classList.remove('rdFinished','rdPaused');
  document.body.classList.remove('riding');$('book').inert=previousInert;
  window.goDeep(id);
  if(focusBefore?.isConnected&&focusBefore.getClientRects().length)focusBefore.focus({preventScroll:true});
  if(game)window.deepGame('guess',20)
}
function start(index,at=0,autoplay=true){
  if(index!==0&&index!==1)return;
  if(ride){pause();ride=null}
  else{focusBefore=document.activeElement;previousInert=$('book').inert}
  window.hidePanel();
  const first=index===0?4:20,last=index===0?20:30;
  const route=[];let total=0;
  for(let id=first;id<=last;id++){
    const speech=+window.times?.[id+'-ride']||4.8;
    const duration=Math.max(4.85,speech+(id===20||id===30?2.35:1.65));
    route.push({page:window.stops[id-1],speech,duration,start:total});total+=duration
  }
  total=Math.round(total*100)/100;
  ride={index,total,time:clamp(at,0,total),playing:false,step:-1,ended:false,unavailable:false,route,last:0,saved:0};
  const el=$('ride');
  el.innerHTML=`
    <div class="rdTop">
      <div class="rdLabel"><i aria-hidden="true">${ico('rocket')}</i><strong id="rdTitle">${titles[index]}</strong><span id="rdStep"></span></div>
      <button type="button" id="rdVoice"></button>
      <button type="button" id="rdClose" aria-label="Exit ride">${ico('close')}</button>
    </div>
    <div class="rdBottom">
      <div class="rdCaption" aria-live="polite" aria-atomic="true">
        <div class="rdMeasure"><span id="rdDepth"></span><span id="rdPools" aria-live="off"></span></div>
        <h2 id="rdStop"></h2><p id="rdText"></p>
      </div>
      <div class="rdControls">
        <button type="button" class="gold" id="rdPlay"></button>
        <button type="button" id="rdRewind" title="Previous stop" aria-label="Previous stop">${ico('rewind')}</button>
        <div id="rdRail">
          <div class="rdLine" aria-hidden="true">${route.slice(1).map(f=>'<i style="left:'+100*f.start/total+'%"></i>').join('')}</div>
          <input id="rdTrack" aria-label="Move along the ride" type="range" min="0" max="${Math.round(total*100)}" value="0" step="1">
        </div>
        <button type="button" class="pill" id="rdVisit"></button>
      </div>
    </div>`;
  const pod=document.createElement('span');pod.id='riderDot';pod.setAttribute('aria-hidden','true');makeDot(pod);el.querySelector('.rdLine').appendChild(pod);
  el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','rdTitle');
  el.hidden=false;document.body.classList.add('riding');$('book').inert=true;
  $('rdClose').onclick=()=>exit();
  $('rdVisit').onclick=()=>exit(true);
  $('rdRewind').onclick=()=>skip(-1);
  $('rdPlay').onclick=()=>ride.playing?pause():play();
  $('rdVoice').onclick=()=>{
    voice=ride.unavailable||!voice;ride.unavailable=false;
    put(voiceKey,voice?'on':'off');
    if(voice&&ride.playing)jump(ride.route[ride.step].start,true);
    else{hush();buttons()}
  };
  const slider=$('rdTrack');
  slider.onpointerdown=pause;
  slider.oninput=slider.onchange=()=>jump(+slider.value/100,false);
  paint(true);save();if(autoplay)play();
  $('rdPlay').focus({preventScroll:true})
}
window.rideStart=index=>start(index);
window.rideResume=()=>{
  if(ride)return true;
  let val;try{val=JSON.parse(get(posKey))}catch{}
  if(!val||![0,1].includes(val.index)||!Number.isFinite(val.time))return false;
  start(val.index,val.time,false);return true
};
window.rideExit=()=>exit();
window.addEventListener('pagehide',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('keydown',e=>{
  if(!ride)return;
  let handled=true;
  if(e.key==='Escape')exit();
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight')skip(e.key==='ArrowLeft'?-1:1);
  else if(e.key==='Home')jump(0,false);
  else if(e.key==='End')jump(ride.total,false);
  else if(e.key===' '&&e.target.tagName!=='BUTTON')ride.playing?pause():play();
  else if(e.key==='Tab'){
    const first=$('rdVoice'),last=$('rdVisit');
    if(e.shiftKey&&e.target===first)last.focus();
    else if(!e.shiftKey&&e.target===last)first.focus();
    else handled=false;
  }else handled=false;
  if(handled)e.preventDefault();
  e.stopPropagation()
},true)
})();
