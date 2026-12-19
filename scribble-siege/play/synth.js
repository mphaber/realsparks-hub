// Short original synth patches. All times are in seconds, pitches in Hz.
// Render once per cue so pitch slides and echoes stay together on slower phones.
import {knightCue,knightLengths} from './knights-audio.js'
import {tankCue,tankLengths} from './tank-audio.js'
const TAU = Math.PI*2
const lengths={
 ...knightLengths,...tankLengths,
 splash:.83,seed:.74,grow:.9,rockfall:1.18,sling:.83,sink:1,hooves:.53,horn:.85,clang:.52,engine:.59,shell:.73,
 redJet:.61,blueJet:.55,redLaser:.53,blueLaser:.54,coast:.35,drill:.35,bank:.28,
 star:.78,shield:.88,hit:.62,breach:.9,anomaly:1.03,gravity:2.18,warp:.58,build:.71,
 overload:1.05,charge:.53,crack:.65,boom:1.45,nova:2.35,trail:1.16,clear:1.22,fanfare:1.63
}
export const rate=32000
export function synth(cue){
 const out=new Float32Array(Math.ceil(rate*lengths[cue]))
 let seed=90721
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)/2147483648)
 // An exponential frequency sweep with a decaying FM overtone and a soft edge.
 function tone(at,sec,from,to,amp,mod=0,ratio=2,attack=.006,curve=2){
  const start=Math.round(at*rate),length=Math.round(sec*rate),slope=Math.pow(to/from,1/length)
  let phase=0,step=TAU*from/rate
  for(let i=0;i<length&&i+start<out.length;i++){
   const u=i/length,tail=1-u
   const envelope=Math.min(i/(attack*rate),1)*tail**curve
   phase+=step;step*=slope
   out[i+start]+=amp*envelope*Math.sin(phase+mod*tail*tail*Math.sin(phase*ratio))
  }
 }
 // Sweeping band of noise for thrusters, plasma and the low rumble of a detonation.
 function wind(at,sec,lo,hi,amp,attack=.012){
  const start=Math.round(at*rate),n=Math.round(sec*rate)
  let slow=0,fast=0
  for(let i=0;i<n&&i+start<out.length;i++){
   const tail=1-i/n,r=random()
   const cutoff=TAU*(lo+(hi-lo)*tail*tail)/rate
   slow+=Math.min(.92,cutoff*.24)*(r-slow)
   fast+=Math.min(.95,cutoff)*(r-fast)
   out[start+i]+=(fast-slow)*amp*Math.min(i/(attack*rate),1)*tail**1.7
  }
 }
 function echoes(delay,level){
  const jump=Math.round(delay*rate)
  for(let i=jump;i<out.length;i++)out[i]+=out[i-jump]*level
 }
 function impact(power){
  tone(0,.42,210,29,.34*power,1.1,.5,.003)
  tone(.012,.28,340,56,.135*power,.6,3.1,.003)
  wind(0,.48,120,3140,.65*power,.002)
 }
 if(Object.hasOwn(knightLengths,cue))knightCue(cue,{out,rate,tone,wind,echoes,random})
 else if(Object.hasOwn(tankLengths,cue))tankCue(cue,{tone,wind,echoes,random})
 else switch(cue){
  case 'splash':
   wind(.02,.51,1100,5200,.41,.05)
   for(const [i,hz] of [335,495,260,490,681].entries())tone(i*.096,.22,hz*.52,hz*1.23,.135,.21,2,.014,1.5)
   break
  case 'seed':case 'grow':{
   const j=cue==='seed'?1:1.5
   tone(0,.54,110*j,212*j,.16,1.05,2,.12,1.2)
   tone(.06,.5,165*j,318*j,.09,.61,1.5,.13)
   echoes(.124,.31);break
  }
  case 'rockfall':
   wind(0,.61,4120,115,.65,.3);tone(.02,.49,1275,147,.14,1.4,.71,.19,.56)
   tone(.391,.54,209,35,.54,.97,1,.002)
   wind(.403,.56,103,2400,.88,.002);break
  case 'sling':
   tone(0,.64,166,1340,.18,1.5,.5,.21,1.12)
   tone(.08,.53,261,2030,.093,.37,2,.13)
   wind(0,.58,4700,260,.61,.22);echoes(.104,.36);break
  case 'sink':
   tone(0,.78,723,24,.27,2.2,.5,.03,1.05)
   tone(.012,.74,605,22,.16,1.8,.53,.042)
   wind(0,.61,55,3956,.54);tone(.46,.49,132,31,.27)
   echoes(.078,.36);break
  case 'hooves':
   for(const t of [0,.078,.23,.308,.435]){
    tone(t,.101,211,62,.27,1.3,.76,.001)
    wind(t,.082,430,2800,.47,.001)
   }break
  case 'horn':
   for(const [i,hz] of [294,392,523].entries())tone(.145*i,.43,hz*.981,hz,.13,1.39,1,.022,.94)
   echoes(.109,.28);break
  case 'clang':
   impact(.52)
   for(const hz of [631,1019,1883,2901])tone(.01,.47,hz,hz*.97,.054,.26,1.36,.001)
   break
  case 'engine':
   for(let i=0;i<3;i++)tone(0,.55,61+i*27,101+i*39,.09,3.16,1,.045,.66)
   for(let i=0;i<10;i++)wind(.048*i,.06,180,1400,.25,.001)
   break
  case 'shell':
   impact(1.1);wind(.03,.68,151,850,.65);tone(.02,.5,570,180,.085,.21,1.5,.02)
   echoes(.12,.31);break
  case 'redJet':case 'blueJet':{
   const k=cue==='redJet'?1:.73
   tone(0,.43,92*k,532*k,.126,.6,2,.069,1.24)
   tone(.012,.4,184*k,1070*k,.061,.9,.5,.071,1.5)
   wind(0,.49,380,1750,.22,.08)
   echoes(.081,.19);break
  }
  case 'redLaser':case 'blueLaser':{
   const blue=cue==='blueLaser',k=blue?.74:1
   tone(0,.243,1670*k,94*k,.22,blue?1.1:.48,1.5,.002,1.38)
   tone(.012,.19,904*k,133*k,.125,.61,.5,.003)
   tone(.003,.065,2570*k,620*k,.067,.2)
   wind(0,.082,820,3800,.109,.002)
   echoes(.092,.27);break
  }
  case 'coast':tone(0,.21,203,98,.057,.38,1.48);break
  case 'bank':tone(0,.14,670,1660,.097,.47);echoes(.059,.23);break
  case 'drill':
   wind(0,.235,430,2780,.27,.002)
   for(let i=0;i<4;i++)tone(.034*i,.123,340+i*103,74,.075,2.1,1.72,.002)
   break
  case 'star':
   for(const [i,f] of [740,1109,1480,2217].entries())tone(i*.073,.36,f*.96,f,.098,.19,3)
   echoes(.119,.29);break
  case 'shield':
   // Metallic bell and two slightly detuned carriers form a beating energy field.
   for(const f of [355,361,713])tone(.01,.658,f*1.22,f*.75,.111,.67,2.69,.012,1.56)
   tone(0,.24,103,940,.156,.93,2.5)
   wind(0,.34,610,3220,.151);echoes(.123,.26);break
  case 'hit':impact(.8);tone(.035,.334,770,47,.082,1.3,2.27);break
  case 'breach':impact(1)
   for(let i=0;i<3;i++)tone(.02+i*.109,.46,880-i*85,178,.084,.56,3.5)
   echoes(.144,.19);break
  case 'warp':
   tone(0,.227,880,97,.119,.58,2.1)
   tone(.086,.32,123,1700,.119,.3,1.5,.051,1.1)
   echoes(.071,.24);break
  case 'gravity':
   for(const f of [178,183,271]){
    tone(0,1.85,f,39,.112,2.17,.52,.22,1.1)
    tone(.32,1.37,f*3.2,f*.44,.046,1.32,1.51,.18,1.54)
   }
   wind(.18,1.68,30,870,.34,.32);echoes(.175,.26);break
  case 'anomaly':
   for(const f of [198,297,399])tone(0,.84,f*.55,f*2,.093,1.6,1.5,.117,1.46)
   for(let i=0;i<3;i++)tone(.087+i*.137,.14,1059,822,.072,.35)
   echoes(.101,.25);break
  case 'build':
   for(const [i,f] of [294,440,587].entries())tone(i*.083,.32,f*.67,f,.102,.48,2,.015,1.3)
   echoes(.122,.25);break
  case 'overload':case 'charge':{
   const long=cue==='overload',d=long?.83:.36
   impact(.67)
   for(const f of [105,159,210])tone(.02,d, f,long?f*7:f*4,.098,1.15,2,.13,.69)
   for(let i=0;i<(long?6:3);i++)tone(.038+i*.099,.115,545+115*i,815+122*i,.051,.45)
   break
  }
  case 'crack':impact(.72);tone(0,.235,1772,183,.125,1.5,3.3,.001);break
  case 'boom':case 'nova':{
   const giant=cue==='nova',d=giant?1.95:1.12
   tone(0,.51,202,35,.48,.66,.5,.003,1.53)
   tone(.016,d,92,32,.3,1.38,.83,.015,1.73)
   tone(.038,d*.87,152,43,.175,1.94,1.72,.01,1.69)
   wind(0,d,69,1340,.95,.005);wind(.001,.269,700,4210,.53,.002)
   for(let n=0;n<(giant?9:4);n++){
    const t=.094+.092*n+random()*.04
    tone(t,.28,207+random()*81,47,.139,.9,1.72,.003)
    wind(t,.26,97,720+random()*504,.39,.002)
   }
   echoes(.174,.155);break
  }
  case 'trail':
   for(let n=0;n<12;n++){
    const f=840+random()*515
    tone(n*.057,.21+random()*.089,f*1.94,f*.34,.071,.49,2.61)
   }
   echoes(.126,.23);break
  case 'clear':case 'fanfare':{
   const final=cue==='fanfare'
   const notes=final?[392,494,587,784,988,1175,1568]:[392,494,587,784]
   for(const [i,f] of notes.entries()){
    tone(i*.082,.48,f*.985,f,.104,.23,2)
    tone(i*.082,.52,f*.493,f*.5,.078,.38,3)
   }
   for(const f of [196,293.66,392])tone((notes.length-1)*.082,.68,f,f,.067,.41,2.01,.034,1.36)
   echoes(.139,.21);break
  }
 }
 // Saturate peaks gently, then taper the end of the echo buffer.
 for(let i=0;i<out.length;i++)out[i]=.67*Math.tanh(out[i]*1.19)*Math.min(1,(out.length-i)/950)
 return out
}
