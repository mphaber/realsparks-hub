const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const read=(k,d)=>{try{return localStorage.getItem('dot.fast.'+k+'.v1')??d}catch{return d}},
save=(k,v)=>{try{localStorage.setItem('dot.fast.'+k+'.v1',String(v))}catch{}};
function ambient(){try{if(navigator.audioSession && 'type' in navigator.audioSession)navigator.audioSession.type='ambient'}catch{}}
ambient();
let audioCtx=null, effects=read('fx','1')==='1',voiced=read('rideVoice','1')==='1',unlocked=false;
function unlock(){
 ambient();if(!effects)return;
 try{const AudioCtor=window.AudioContext||window.webkitAudioContext;if(!AudioCtor)return;
 if(!audioCtx||audioCtx.state==='closed'){audioCtx=new AudioCtor();unlocked=false}
 const c=audioCtx;
 if((c.state==='suspended'||c.state==='interrupted'))c.resume().catch(()=>{unlocked=false});
 if(!unlocked||c.state!=='running'){let blank=c.createBuffer(1,1,c.sampleRate),p=c.createBufferSource();p.buffer=blank;p.connect(c.destination);p.start(0);unlocked=true}
 }catch{unlocked=false}
}
for(const ev of ['pointerdown','touchend','keydown','click'])document.addEventListener(ev,unlock,{capture:true,passive:true});
function fx(what='ding'){
 if(!effects)return;ambient();unlock();const c=audioCtx;if(!c)return;
 let tones=what==='fly'?[196,262,392,523]:what==='bell'?[988,1318]:what==='tick'?[620]:[659,988];
 tones.forEach((hz,i)=>{try{const o=c.createOscillator(),g=c.createGain(),a=c.currentTime+.09*i;o.type='sine';o.frequency.value=hz;
 g.gain.setValueAtTime(.00001,a);g.gain.exponentialRampToValueAtTime(what==='tick'?.023:.055,a+.016);g.gain.exponentialRampToValueAtTime(.00001,a+.55);o.connect(g);g.connect(c.destination);o.start(a);o.stop(a+.56)}catch{}})
}
const voice=new Audio();voice.preload='auto';voice.setAttribute('playsinline','');let speaking='',voiceToken=0;
function stopVoice(){++voiceToken;speaking='';voice.onended=null;voice.pause();updateRead()}
function say(key,callback){
 stopVoice();let t=voiceToken;ambient();speaking=key;voice.src=(window.sounds&&sounds[key])||'audio/'+key+'.mp3';updateRead();
 const end=()=>{if(voiceToken!==t)return;speaking='';updateRead();if(typeof callback==='function')callback()};
 voice.onended=end;voice.play().catch(()=>{if(t!==voiceToken)return;speaking='';updateRead();let b=$('#read');if(b)b.textContent='Tap to retry'});return voice
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopVoice();if(window.stopRide)stopRide()}});
