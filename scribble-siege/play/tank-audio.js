// A toy tank band. Short pitched impacts share the same buffer cache, ambient
// audio session and mute switch as the rest of the notebook.
export const tankLengths={
 treads:.59,cannon:.72,rolling:.69,plate:.66,burst:1.01,scoop:1.35,
 magnet:.83,drain:.61,grit:.59,citadel:1.02,turret:2.15,parade:1.87
}
export function tankCue(cue,{tone,wind,echoes,random}){
 function metal(t,hz,power=1,d=.195){
  wind(t,.049,1090,6380,.3*power,.001)
  for(const [f,a] of [[1,.092],[1.53,.049],[2.61,.031],[3.87,.021]]){
   tone(t,d,hz*f,hz*f*.976,power*a,.19,1.94,.0014,1.89)
  }
 }
 function thud(t,v=1){
  tone(t,.22,218,54,.32*v,.73,1.47,.002)
  tone(t,.102,469,94,.191*v,.53,2.16,.001)
  wind(t,.13,183,2860,.58*v,.001)
 }
 function blast(t,v=1,d=.78){
  thud(t,.86*v)
  tone(t+.006,d*.59,151,31,.325*v,1.23,.7,.002,1.59)
  tone(t+.035,d*.89,84,35,.195*v,.43,1.34,.009,1.3)
  wind(t+.009,d,126,2010,.84*v,.008)
  wind(t+.021,d*.43,332,4280,.39*v,.007)
  for(let i=0;i<7;i++){
   const a=t+d*(.142+i*.076+random()*.021)
   const p=v*(1-i*.1)
   wind(a,.13,136,1860+random()*1230,.306*p,.002)
   tone(a,.158,231+random()*94,56,.135*p,.45,2.3,.001)
  }
 }
 switch(cue){
  case 'treads':
   // The two tracks make a slightly uneven series of clicks over the motor.
   tone(.01,.48,76,125,.118,1.98,2,.042,.88)
   tone(.04,.444,143,175,.055,.69,.76,.077,.87)
   wind(.025,.49,152,656,.464,.024)
   for(let i=0;i<8;i++){
    const t=i*.052+(i%2)*.008
    tone(t,.09,196+random()*48,76,.106,.54,1.76,.001)
    metal(t+.005,643+random()*95,i%2?.34:.47,.063)
   }
   thud(.416,.37);break
  case 'cannon':
   // A springy report followed by a little metallic breech closing.
   blast(0,.81,.42)
   tone(.056,.345,975,267,.061,.32,2.4,.042,1.32)
   metal(.196,827,.69,.21)
   metal(.31,636,.42,.19)
   echoes(.105,.119);break
  case 'rolling':
   thud(0,.57);metal(.007,746,.65)
   tone(.02,.534,94,188,.108,.54,1.47,.06,1.08)
   wind(.022,.555,145,998,.37,.113)
   for(let i=0;i<10;i++){
    const t=.02+.038*i+.0014*i*i
    tone(t,.067,165+random()*38,96,.092,.64,1.2,.002)
    wind(t,.066,480,1830,.209,.002)
   }
   break
  case 'plate':
   // Strike on a steel corner, followed by the short rising bank whistle.
   metal(0,685,1.48,.58);metal(.007,691,.76,.4)
   tone(.013,.24,578,1430,.107,.29,2,.018,1.21)
   wind(.012,.129,600,3600,.23,.001)
   echoes(.085,.157);break
  case 'burst':
   blast(0,1.04,.78)
   metal(.176,1260,.52)
   metal(.233,880,.49)
   metal(.312,586,.38)
   echoes(.111,.153);break
  case 'scoop':
   // Jaw snaps shut, the bomb disappears with a gulp, then the armor blows.
   metal(0,407,1.05,.23);thud(.005,.61)
   tone(.06,.21,726,109,.164,1.52,1.84,.044,1.08)
   tone(.12,.16,158,468,.097,.87,1.47,.011,1.39)
   blast(.223,1.05,.881)
   for(let i=0;i<4;i++)metal(.445+.083*i,981-130*i,.76-i*.12,.31)
   echoes(.117,.147);break
  case 'magnet':
   for(const h of [186,192,372])tone(.003,.61,h,h*2.45,.072,.57,.51,.13,1.38)
   tone(.16,.414,618,1331,.065,.75,1.9,.054,1.7)
   echoes(.113,.21);break
  case 'drain':
   tone(0,.237,552,123,.153,.8,.76,.012,1.44)
   wind(.01,.34,224,2850,.33,.012)
   for(let i=0;i<5;i++){
    const f=252+random()*108+i*68
    tone(.117+i*.047,.154,f*.75,f*1.63,.102,.139,2,.01,1.23)
   }
   echoes(.072,.171);break
  case 'grit':
   wind(.001,.478,735,4100,.29,.127)
   for(let i=0;i<29;i++){
    wind(.013+i*.012+random()*.009,.067,1183,3800+random()*1750,.139,.002)
   }
   tone(.037,.309,143,54,.091,.76,1.13,.057)
   break
  case 'citadel':
   // Slow mechanical strain accelerates into a warning toot before the pop.
   tone(.001,.81,72,297,.148,1.87,1.52,.078,.67)
   wind(.01,.83,1615,172,.39,.14)
   for(let i=0;i<12;i++)metal(.01+.096*i-.00316*i*i,311+i*62,.56,.121)
   for(const t of [.136,.469]){
    tone(t,.268,326,444,.086,1.41,1,.021,1.03)
    tone(t,.268,429,586,.078,1.25,1,.021,1.03)
   }
   echoes(.115,.18);break
  case 'turret':
   // Pop the turret into the air. The loosened track rattles onto the desk.
   blast(0,1.15,1.52)
   metal(.067,427,.81,.372)
   tone(.097,.493,333,1572,.111,.379,2.04,.056,.79)
   tone(.607,.614,1550,287,.072,.36,1.65,.045,.87)
   for(let i=0;i<16;i++){
    const t=.21+.045*i+.00173*i*i
    metal(t,773+random()*247,.69-i*.026,.126)
   }
   thud(1.161,.72);metal(1.163,405,.9,.36)
   thud(1.39,.381);metal(1.39,484,.43)
   echoes(.137,.163);break
  case 'parade':
   for(const [i,hz] of [261.63,329.63,392,523.25,659.26,587.33,783.99].entries()){
    const tick=[.003,.119,.203,.312,.587,.711,.866][i]
    const span=i===6?.688:i===3?.38:.187
    tone(tick,span,hz*.982,hz,.142,.85,1,.013,1.05)
    tone(tick+.011,span,hz*.49,hz*.501,.084,.46,2,.019,1.37)
    if(i===0||i===3||i===6)thud(tick,.39)
   }
   for(const f of [130.81,261.63,329.63,523.25])tone(.876,.72,f*.99,f,.061,.28,1.51,.016,1.36)
   for(const t of [.242,.387,.492,.649,.769])wind(t,.087,693,3614,.183,.001)
   echoes(.123,.217);break
 }
}
