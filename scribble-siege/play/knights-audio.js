// All cues use the game's existing buffer cache, mute switch and ambient session.
// Match the herald's call, the bell and the final cadence in D.
export const knightLengths={
 gallop:.57,banner:.67,wizard:1.04,bell:1.6,dragon:1.53,fire:1.12,drawbridge:1.09,brambles:.68,triumph:1.78
}
export function knightCue(cue,{out,rate,tone,wind,echoes,random}){
 const tau=Math.PI*2
 function horn(t,f,sec,amp){
  tone(t,sec,f*.979,f*1.007,amp,.84,1,.019,1.07)
  tone(t+.006,sec,f*1.99,f*2.004,amp*.42,.48,1,.029,1.4)
  tone(t+.018,sec*.83,f*3,f*2.99,amp*.17,.22,2,.026,1.36)
  wind(t,.084,1300,2400,amp*.31,.0025)
 }
 function stone(t,power){
  tone(t,.31,134,42,.31*power,.72,2.26,.002)
  tone(t,.18,238,64,.105*power,.48,1.7,.002)
  wind(t,.2,190,2520,.61*power,.004)
 }
 function chain(t,pitch,force){
  for(const ratio of [1,1.59,2.11])tone(t,.129,pitch*ratio,pitch*ratio*.98,force*.056/ratio,.36,2.23,.001)
  wind(t,.051,1410,5030,force*.28,.001)
 }
 switch(cue){
  case 'gallop':{
   // Asymmetric grouped hoofbeats, with a hollow body and a bright horseshoe strike.
   for(const [i,t] of [0,.079,.124,.239,.312,.36].entries()){
    const scale=[.95,.75,.57,1,.84,.61][i]
    const note=[205,246,315][i%3]
    tone(t,.147,note,note*.33,.31*scale,.49,.68,.0014,2.45)
    tone(t,.064,note*2.67,note*1.61,.117*scale,.56,1.7,.001)
    wind(t,.082,590,2950,.45*scale,.0015)
    if(i%3===0)chain(t+.035,1270,.22)
   }
   break
  }
  case 'banner':
   wind(0,.17,720,4450,.29,.021)
   wind(.092,.18,1040,2740,.16,.011)
   horn(.018,439.99,.23,.119);horn(.138,587.33,.33,.129)
   echoes(.073,.17);break
  case 'wizard':
   // A pencil scratching across the page gives way to a little twinkling spell.
   for(let i=0;i<4;i++)wind(.024*i,.052,1110,3100,.19,.008)
   tone(.02,.45,288,1210,.103,.83,1.5,.067,1.4)
   for(const [i,f] of [587.33,740,880,1108.7,1479.98,1760].entries()){
    const t=.046+i*.058
    tone(t,.39,f*1.016,f,.098,.18,3,.005)
    tone(t,.3,f*2.01,f*2,.029,.14,2,.004)
   }
   echoes(.139,.29);break
  case 'bell':{
   stone(0,.295);chain(0,965,.51)
   // A church bell's hum, prime, minor third, fifth, nominal and beating doublet.
   for(const [ratio,amp,life] of [[.5,.104,1.54],[1,.13,1.52],[1.195,.061,1.17],[1.5,.063,1.22],[2,.068,1.06],[2.513,.032,.68],[3.027,.025,.53],[4.18,.018,.45]]){
    const f=587.33*ratio
    tone(.006,life,f,f,amp,.12,1.7,.002,1.78)
    tone(.009,life*.94,f+2.51,f+2.54,amp*.49,0,1,.003,1.45)
   }
   echoes(.147,.125);break
  }
  case 'dragon':{
   // Irregular vocal folds drive three moving formants, with a breath under them.
   let phase=0,rumble=0,breath=0
   const resonators=[{y:0,z:0,d:.986},{y:0,z:0,d:.977},{y:0,z:0,d:.968}]
   for(let i=0;i<out.length;i++){
    const t=i/rate,u=i/out.length
    const jaw=Math.max(0,Math.sin(Math.PI*u**.7))
    const level=Math.min(1,t/.157)*(1-u**1.85)**1.65
    rumble+=.0065*(random()-rumble)
    breath+=.31*(random()-breath)
    phase+=tau*(61+jaw*63+Math.sin(t*28)*4.8+rumble*93)/rate
    const voice=Math.sin(phase+.67*Math.sin(phase*.51))+.35*Math.sin(phase*.498)
    const pulse=Math.max(0,Math.sin(phase+Math.sin(phase*.498)*.33))**7
    const drive=pulse*(.76+.16*Math.sin(t*121))+.52*breath
    let growl=.10*voice+.14*breath
    for(let j=0;j<3;j++){
     const f=j===0?266+133*jaw:j===1?599+259*jaw:1242+585*jaw
     const r=resonators[j]
     const val=drive*(1-r.d)+2*r.d*Math.cos(tau*f/rate)*r.y-r.d*r.d*r.z
     r.z=r.y;r.y=val
     growl+=val*(j===0?.137:j===1?.119:.092)
    }
    out[i]+=Math.tanh(growl*2.15)*.56*level
   }
   wind(.15,1.33,90,970,.63,.25)
   echoes(.139,.22);break
  }
  case 'fire':
   wind(0,.88,230,2890,.83,.09)
   wind(.088,.83,1610,420,.71,.175)
   tone(.01,.756,116,34,.206,1.25,.501,.044,1.09)
   for(let i=0;i<13;i++){
    const t=.063+i*.053+random()*.016
    wind(t,.11,280,2810+random()*973,.31,.002)
    tone(t,.105,327+random()*120,51,.067,.56,.8,.002)
   }
   echoes(.179,.16);break
  case 'drawbridge':
   for(let i=0;i<7;i++)chain(i*.071-i*i*.002,854+random()*221,.97)
   tone(.04,.46,300,101,.108,1.93,.44,.06,1.01)
   wind(.035,.48,3500,321,.62,.203)
   stone(.362,1.2);stone(.455,.5)
   wind(.39,.53,115,720,.65,.003)
   echoes(.108,.22);break
  case 'brambles':
   for(let i=0;i<9;i++){
    const t=i*.041+random()*.012+.015
    wind(t,.146,821,3400,.285,.005)
    tone(t,.11,172+i*48,234+i*63,.099,.73,2.08,.003)
   }
   break
  case 'triumph':
   for(const [i,f] of [293.66,369.99,440,587.33,440,587.33].entries()){
    const t=[0,.119,.221,.322,.579,.741][i]
    horn(t,f,i===5?.77:i===3?.37:.21,.134)
    if(i===3||i===5)stone(t,.48)
   }
   for(const f of [146.83,220,293.66,369.99])horn(.745,f,.775,.072)
   for(const [i,f] of [880,1174.66,1479.98,1760].entries())tone(.78+i*.07,.49,f,f,.045,.24,2,.003)
   echoes(.147,.222);break
 }
}
