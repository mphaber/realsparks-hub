/* The book's effects bus is independent of the read-aloud voice. */
(() => {
  'use strict';
  const key='wonderzoom.fx.v1';
  let enabled=true, context=null, output=null, epoch=0, ducked=false;
  const loaded=new Map(), active=new Set(), timers=new Set();
  try {enabled=localStorage.getItem(key)!=='off'} catch {}
  function ambient(){
    try {if(navigator.audioSession) navigator.audioSession.type='ambient'} catch {}
  }
  ambient();
  function unlock(){
    ambient();
    if(!enabled)return;
    try {
      if(!context||context.state==='closed'){
        const Audio=window.AudioContext||window.webkitAudioContext;
        if(!Audio)return;
        const ac=new Audio();
        const gain=ac.createGain();
        gain.gain.value=ducked?.36:1;
        gain.connect(ac.destination);
        context=ac;output=gain;
      }
      const ac=context;
      if(ac.state!=='running'){
        ambient();
        Promise.resolve(ac.resume()).catch(()=>{});
        if(ac.createBuffer){
          const primer=ac.createBufferSource();
          primer.buffer=ac.createBuffer(1,1,ac.sampleRate);
          primer.connect(output);
          ambient();
          primer.start();
        }
      }
      return ac;
    } catch {}
  }
  for(const type of ['pointerdown','touchend','keydown']){
    window.addEventListener(type,unlock,{capture:true,passive:true});
  }
  function getAudioFile(path){
    return typeof bundled==='undefined'?path:bundled[path]
  }
  async function decode(name,ac){
    if(!loaded.has(name)){
      const request=fetch(getAudioFile('fx/'+name+'.mp3')).then(r=>{
        if(r.ok===false)throw new Error('effect unavailable');
        return r.arrayBuffer()
      }).then(bytes=>ac.decodeAudioData(bytes)).catch(()=>{loaded.delete(name);return null});
      loaded.set(name,request)
    }
    return loaded.get(name)
  }
  function after(ms,fn){
    const timer=setTimeout(()=>{timers.delete(timer);fn()},ms);
    timers.add(timer)
  }
  function stop(hard=false){
    epoch++;
    timers.forEach(clearTimeout);timers.clear();
    for(const node of active){
      try{
        const t=context.currentTime;
        if(!hard)node.level.gain.setTargetAtTime(0,t,.045);
        node.src.stop(t+(hard?0:.2))
      }catch{}
    }
    active.clear()
  }
  function duck(yes){
    ducked=!!yes;
    if(output){
      try {
        const now=context.currentTime;
        output.gain.cancelScheduledValues(now);
        output.gain.setTargetAtTime(ducked?.36:1,now,ducked?.04:.28);
      }catch{}
    }
  }
  async function cue(name,options={}){
    if(!enabled||document.hidden)return;
    const ac=unlock(),token=epoch;
    if(!ac)return;
    try{
      const buffer=await decode(name,ac);
      if(!buffer||!enabled||token!==epoch||document.hidden||ac!==context||ac.state!=='running')return;
      if(active.size>=6)return;
      let src=ac.createBufferSource(),level=ac.createGain();
      src.buffer=buffer;
      if(src.playbackRate)src.playbackRate.value=options.rate??1;
      level.gain.value=options.volume??.50;
      src.connect(level);level.connect(output);
      const node={src,level};active.add(node);
      src.onended=()=>{active.delete(node);try{src.disconnect();level.disconnect()}catch{}};
      ambient();
      src.start(0)
    }catch{}
  }
  const chapter=['tiny','world','planets','stars','space'];
  const characteristic={
    whale:'whale',earth:'earth',water:'water',cell:'heart',sun:'sun',betelgeuse:'sun',arcturus:'sun',sirius:'sun',
    neptune:'wind',uranus:'wind',jupiter:'wind',mars:'wind',mountain:'wind',island:'earth',
    basketball:'bounce',tennis:'bounce',ladybug:'wings'
  };
  function arrive(p,cinema=false){
    if(!enabled)return;
    let signature=characteristic[p.id];
    let note=chapter[p.chapter],pitch=[1,1.123,1.26,1.498,1.335][p.i%5];
    if(cinema||!signature)cue(note,{volume:cinema?.53:.42,rate:cinema?1:pitch});
    if(signature)cue(signature,{volume:cinema?.41:.55,rate:p.id==='tennis'?1.55:p.id==='arcturus'?.82:1});
  }
  function page(p,dir){
    stop();if(!enabled)return;
    cue(dir>0?'big':'small',{volume:.32,rate:1.21});
    after(580,()=>arrive(p));
  }
  function toggle(){
    enabled=!enabled;
    try{localStorage.setItem(key,enabled?'on':'off')}catch{}
    if(enabled){unlock();cue('pop',{volume:.46})}
    else stop(true);
    if(typeof window.dispatchEvent==='function'&&typeof Event==='function')window.dispatchEvent(new Event('wonderaudio'));
    return enabled
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)stop(true);
    else{ambient();if(context&&enabled)unlock()}
  });
  window.addEventListener('pagehide',()=>stop(true));
  window.Sound={get enabled(){return enabled},cue,arrive,page,unlock,ambient,stop,toggle,duck,asset:getAudioFile};
})();
