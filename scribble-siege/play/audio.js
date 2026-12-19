// Treat game effects as ambient on every supported device. No audio work while muted.
const muteKey='realsparks.siege.space.v1-audio'
export let sound=true
try{sound=localStorage.getItem(muteKey)!=='off'}catch{}
let audio,master,unlocked=false
function ambient(){
 try{
  if(navigator.audioSession)navigator.audioSession.type='ambient'
 }catch{}
}
ambient()
function discard(ctx){
 if(ctx===audio){audio=null;master=null;unlocked=false}
 try{ctx.close()?.catch(()=>{})}catch{}
}
function resume(ctx){
 if(ctx.state==='running')return
 try{
  ambient()
  Promise.resolve(ctx.resume()).catch(()=>discard(ctx))
 }catch{discard(ctx)}
}
export function enableAudio(){
 ambient()
 if(!sound)return
 try{
   if(!audio||audio.state==='closed'){
    const Audio=window.AudioContext||window.webkitAudioContext
    if(!Audio)return
    audio=new Audio()
    master=audio.createGain();master.connect(audio.destination)
    unlocked=false
   }
   const ctx=audio
   master.gain.value=1
   const restart=ctx.state==='suspended'||ctx.state==='interrupted'
   if(restart)resume(ctx)
   if(audio!==ctx)return
   if(!unlocked||restart){
     const tap=ctx.createBufferSource()
     tap.buffer=ctx.createBuffer(1,1,ctx.sampleRate)
     tap.connect(master);ambient();tap.start(0)
     unlocked=ctx.state==='running'
   }
 }catch{if(audio)discard(audio)}
}
for(const ev of ['pointerdown','touchend','click','keydown']){
 document.addEventListener(ev,enableAudio,{passive:true,capture:true})
}
function recover(){
 if(!document.hidden&&audio&&sound){ambient();resume(audio)}
}
document.addEventListener('visibilitychange',recover)
window.addEventListener('pageshow',recover)
export function toggleAudio(){
 sound=!sound
 try{localStorage.setItem(muteKey,sound?'on':'off')}catch{}
 if(sound){enableAudio();ding(530,820)}
 else{if(master)master.gain.value=0;stopEffects()}
}
function ready(){
 if(!audio||!sound||!master)return false
 ambient()
 if(audio.state!=='running'){resume(audio);return false}
 return true
}
export function ding(start,end,sec=.13,wave='sine',level=.055,lag=0){
 if(!ready())return
 try{
  const time=audio.currentTime+lag
  const o=audio.createOscillator(),g=audio.createGain()
  o.type=wave;o.frequency.setValueAtTime(start,time);o.frequency.exponentialRampToValueAtTime(end,time+sec)
  g.gain.setValueAtTime(.001,time);g.gain.exponentialRampToValueAtTime(level,time+.01);g.gain.exponentialRampToValueAtTime(.001,time+sec)
  o.connect(g);g.connect(master);ambient();o.start(time);o.stop(time+sec+.015)
 }catch{if(audio)discard(audio)}
}
export function scratch(sec=.19,freq=1510,vol=.05,lag=0){
 if(!ready())return
 try{
  const buf=audio.createBuffer(1,Math.floor(audio.sampleRate*sec),audio.sampleRate),a=buf.getChannelData(0)
  for(let i=0;i<a.length;i++)a[i]=(Math.random()-.5)*(1-i/a.length)*(.78+.22*Math.sin(i*.009))
  const src=audio.createBufferSource(),g=audio.createGain(),f=audio.createBiquadFilter()
  f.type='bandpass';f.frequency.value=freq;f.Q.value=.83
  src.buffer=buf;g.gain.value=vol;src.connect(f);f.connect(g);g.connect(master);ambient();src.start(audio.currentTime+lag)
 }catch{if(audio)discard(audio)}
}

import {synth,rate} from './synth.js'
const buffers=new Map(),voices=new Set()
export function stopEffects(){
 for(const player of voices){
  try{player.stop()}catch{}
 }
 voices.clear()
}
export function effect(cue){
 if(!ready())return
 try{
   if(!buffers.has(cue)){
     const samples=synth(cue)
     const buf=audio.createBuffer(1,samples.length,rate)
     buf.getChannelData(0).set(samples)
     buffers.set(cue,buf)
   }
   const player=audio.createBufferSource()
   player.buffer=buffers.get(cue)
   player.connect(master)
   player.onended=()=>voices.delete(player)
   ambient();player.start(0)
   voices.add(player)
 }catch{if(audio)discard(audio)}
}
