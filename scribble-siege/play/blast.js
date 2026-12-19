// A victory is committed before the animation starts. All motion, including a
// replay, is derived from elapsed time and these authored cues, never game state.
const tau=Math.PI*2, ink='#182747', white='#fffdf6', gold='#ffc429', red='#eb4135'
const unit=x=>Math.max(0,Math.min(1,x))
const between=(t,a,b)=>unit((t-a)/(b-a))
const ease=u=>u*u*(3-2*u)
const ramp=(t,a,b)=>ease(between(t,a,b))
const out=x=>1-(1-unit(x))**3
const rng=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const colors={
 launch:'#2fc6c1',storm:'#ff8139',orbit:'#ac77ff',twins:'#ffbe24',
 spill:'#bf8056',fold:'#4cc8f1',belt:'#8fcc62',queen:'#b076fa',classic:'#54bcff',
 fort:'#ffc638',front:'#ff7544',dunes:'#ecb43b',canal:'#0ec2cc',foundry:'#fc7327'
}
export function blastScene(s,reduced=false){
 const boss=!!(s.guns||s.stronghold), node=s.node||'classic',team=1-s.winner
 const boom=reduced?180:boss?835:355
 const length=reduced?1460:boss?3630:2280
 const cues=[[0,boss&&!reduced?'overload':'charge']]
 if(boss&&!reduced)cues.push([305,'crack'],[550,'crack'])
 cues.push([boom,boss?'nova':'boom'],[boom+321,'trail'],[length-(reduced?545:boss?1070:740),boss?'fanfare':'clear'])
 return {boss,team,node,boom,length,cues,reduced,elapsed:0,next:0,color:colors[node]||colors.classic}
}
export function focusBlast(c,f,base){
 if(f.reduced)return
 const {elapsed:t,boom,length,boss,team}=f, dt=t-boom
 const focus=ramp(t,0,boom)*(1-ramp(t,length-(boss?1240:825),length-225))
 const scale=1+(boss?.245:.29)*focus
 const shake=dt<0?focus*2.7:(boss?10:6)*(1-ramp(dt,0,360))
 const dx=(Math.sin(t*.091)+.32*Math.cos(t*.032))*shake
 const dy=(Math.sin(t*.073)+.3*Math.cos(t*.034))*shake
 const target=boss?600:team?789:411
 c.translate(base.x+(target-base.x)*focus+dx,base.y+(290-base.y)*focus+dy)
 c.scale(scale,scale)
 c.translate(-base.x,-base.y)
}
function group(c,x,y,angle,scale,draw){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);draw();c.restore()
}
function path(c,xy,fill,stroke=ink,width=2){
 c.beginPath()
 for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1])
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function circle(c,x,y,r,fill,stroke=null,w=2){
 c.beginPath();c.arc(x,y,r,0,tau)
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
}
function points(n,outer,inner,seed=11,jitter=.27){
 const rand=rng(seed),v=[]
 for(let i=0;i<2*n;i++){
  const a=i*tau/(2*n),r=(i%2?inner:outer)*(1-jitter*rand())
  v.push(Math.cos(a)*r,Math.sin(a)*r)
 }
 return v
}
function star(c,x,y,scale,spin,fill){
 group(c,x,y,spin,scale,()=>{
  path(c,points(5,13,6.4,23,.04),fill,ink,2.1)
  path(c,[-5,-3,0,-5,2,-8],null,white,1.5)
 })
}
// A punch through the notebook with dog-eared edges and scraps of the hull.
export function wreck(c,base,rot,boss,team){
 const rand=rng(192),hull=boss?'#8b51be':team?'#3887e5':'#ff5550'
 group(c,base.x,base.y,rot,boss?1:.78,()=>{
  const ring=points(19,85,61,240,.26)
  c.save();c.translate(1,5);path(c,ring,'#62403142',null);c.restore()
  path(c,ring,'#fffaea','#6d5042',2)
  path(c,points(21,65,54,70,.21),'#ae7455','#764d38',2.4)
  path(c,points(16,56,45,271,.19),'#293753',ink,3)
  path(c,points(13,46,34,83,.22),'#121f3c',null)
  for(let i=0;i<16;i++){
   const a=tau*i/16+.08, r=61+rand()*11
   group(c,Math.cos(a)*r,Math.sin(a)*r,a,.69+rand()*.5,()=>{
    if(i%3===1)path(c,[-12,-8,9,-1,13,6,-6,5],'#fff8de','#966b44',1.7)
    else path(c,[0,-6,-10,0,5,6],null,'#81553c',1.55)
    path(c,[6,3,15+rand()*7,2],null,'#9d7659',1.4)
   })
  }
  for(let i=0;i<20;i++){
   const a=rand()*tau,r=rand()*29
   circle(c,Math.cos(a)*r,Math.sin(a)*r,1.1+rand(),i%2?gold:white)
  }
  for(const [x,y,w,a] of [[-55,44,.82,-.64],[51,-52,1,.3],[35,53,.62,1.1],[-52,-45,.54,2]]){
   group(c,x,y,a,w,()=>{
    path(c,[-22,-4,3,-10,17,2,8,11,-15,9],hull,ink,3.4)
    path(c,[-14,-3,1,-6,10,0],null,white,2)
    circle(c,-6,3,3,ink)
   })
  }
  star(c,-20,6,.68,.3,gold);star(c,14,-13,.42,-.3,white)
 })
}
// A little hand-lettered comic alphabet, in 56 x 84 point cells.
const letters={
 K:[63,'M2 0L24 2L23 31L42 -3L64 0L38 39L62 83L37 86L22 52L21 84L-1 82Z'],
 A:[66,'M-1 84L19 1L49 -1L66 83L42 85L40 69L22 69L20 83ZM27 50L36 50L32 21Z'],
 '-':[38,'M2 32L36 29L36 49L2 53Z'],
 B:[64,'M2 0L39 -1L56 9L59 29L49 39L62 47L61 70L49 82L0 85ZM23 16L23 32L34 31L38 26L36 18ZM22 49L22 67L35 65L40 59L36 50Z'],
 O:[65,'M0 17L16 1L45 -2L62 13L65 64L53 81L16 85L1 70ZM23 24L22 59L29 65L40 60L41 23L34 18Z'],
 M:[81,'M-1 83L4 2L29 -1L41 33L54 0L77 2L81 84L58 84L57 41L43 73L36 73L23 43L23 84Z'],
 '!':[31,'M2 -4L32 -5L24 55L6 58ZM5 65L26 63L27 84L4 84Z']
}
function lettering(c,boss){
 const word=boss?'KA-BOOM!':'BOOM!', glyphs=[]
 let x=0
 for(const ch of word){
  const [width,code]=letters[ch]
  glyphs.push({x,width,outline:new Path2D(code)});x+=width+6
 }
 const grad=c.createLinearGradient(0,0,0,84)
 grad.addColorStop(0,'#fffcea');grad.addColorStop(.43,'#fff5a8')
 grad.addColorStop(.44,'#ffd336');grad.addColorStop(1,'#ff9727')
 // Stroke all shadows before painting the faces, so adjoining letters share an outline.
 for(let layer=0;layer<4;layer++){
  for(const [i,g] of glyphs.entries()){
   const u=(g.x+g.width/2)/x-.5
   group(c,g.x-x/2,26*u*u+(i%2?1:-3)-42,u*.22+(i%2?.042:-.04),1,()=>{
    if(layer<2)c.translate(4,10)
    const p=g.outline
    c.fillStyle=[white,red,ink,grad][layer]
    c.strokeStyle=[white,ink,ink,ink][layer];c.lineWidth=[19,10,9,3][layer]
    c.stroke(p);c.fill(p,'evenodd')
    if(layer===3){
     c.clip(p,'evenodd')
     path(c,[1,8,55,4],null,white,3)
     for(let k=3;k<84;k+=6)path(c,[k,70,k-10,87],null,'#c2512859',1.25)
    }
   })
  }
 }
}
const wordStamps=new Map()
function stampWord(c,boss){
 if(!wordStamps.has(boss)){
  const el=document.createElement('canvas')
  el.width=1160;el.height=360
  const ctx=el.getContext('2d')
  ctx.scale(2,2);ctx.translate(290,90);ctx.lineJoin=ctx.lineCap='round'
  lettering(ctx,boss);wordStamps.set(boss,el)
 }
 c.drawImage(wordStamps.get(boss),-290,-90,580,180)
}
function flash(c,radius,seed,count=14){
 const rays=points(count,radius,radius*.53,seed,.39)
 path(c,rays,'#fa5029',ink,Math.max(2,radius*.022))
 group(c,0,0,.078,.84,()=>path(c,rays,'#ffb61c','#a74e2c',2.5))
 group(c,0,0,-.065,.68,()=>path(c,rays,'#fff269',null))
 group(c,0,0,.05,.48,()=>path(c,rays,white,null))
}
// Rays follow the blast, with a drawn penumbra instead of a full-screen white flash.
function radiate(c,f){
 const {elapsed:t,boom,length,boss,color}=f,dt=t-boom
 const k=ramp(t,0,boom*.94)*(1-ramp(t,length-(boss?1360:994),length-400))
 if(k<=0)return
 c.save()
 c.globalAlpha=k
 const g=c.createRadialGradient(0,0,42,0,0,boss?555:480)
 g.addColorStop(0,'#ffdb75a6');g.addColorStop(.43,boss?'#5c3779ca':'#37537693')
 g.addColorStop(1,'#142441dd')
 c.fillStyle=g;c.fillRect(-1600,-1200,3200,2400)
 const rand=rng(393)
 for(let i=0;i<82;i++){
  const a=tau*(i+rand()*.7)/82,r=127+rand()*260+Math.sin(t*.011+i)*16+out(dt/500)*86
  const x=Math.cos(a),y=Math.sin(a),w=rand()*7+1.6
  c.globalAlpha=k*(rand()*.58+.16)
  path(c,[r*x,r*y,810*x-w*y,810*y+w*x,810*x+w*y,810*y-w*x],i%7===1?color:i%3?white:ink,null)
 }
 c.restore()
}
function ripples(c,dt,boss,color){
 for(let i=0;i<3;i++){
  const age=(dt-i*125)/(boss?730:552)
  if(age<0||age>=1)continue
  const r=74+out(age)*(i===1?509:640)
  c.save();c.globalAlpha*=1-ease(age)
  circle(c,0,0,r,null,i===1?color:white,2+(1-age)*(i===0?16:7))
  circle(c,0,0,r+11,null,ink,1.8)
  c.restore()
 }
}
function stampShell(c,ship){c.drawImage(ship,-ship.width/4,-ship.height/4,ship.width/2,ship.height/2)}
// The intact sprite is sliced using identical seams on neighboring panels.
// Each panel tumbles around its own center of mass after the initial impulse.
function hull(c,f,ship){
 const delta=f.elapsed-f.boom, big=f.boss, r=big?211:80
 const drift=delta/1000
 if(drift>1.57)return
 const rand=rng(184), count=big?13:8
 const seams=Array.from({length:count},(_,i)=>{
  const a=tau*(i+rand()*.45)/count
  const arm=(len,angle)=>[Math.cos(angle)*len*r,Math.sin(angle)*len*r]
  return [arm(.13,a+.09),arm(.23,a-.083),arm(.36,a+.05),arm(1.25,a)]
 })
 if(delta<=0){
  const charge=ramp(f.elapsed,0,f.boom)
  stampShell(c,ship)
  for(const [i,seam] of seams.entries()){
   const n=between(charge,i*.045,.72+i*.019)
   if(!n)continue
   const crack=[0,0,...seam[0],...seam[1],...seam[2]]
   if(!big)crack.push(seam[3][0]*.54,seam[3][1]*.54)
   group(c,0,0,0,n,()=>{
    path(c,crack,null,'#de4c28',3+charge*4)
    path(c,crack,null,'#fff891',1.6+charge*2)
   })
  }
  circle(c,0,0,charge**3*(big?20:12),white)
  return
 }
 const flight=(1-Math.exp(-2.3*drift))
 for(let i=0;i<count;i++){
  const a=seams[i], b=seams[(i+1)%count]
  const dir=tau*(i+.68)/count
  const distance=(big?372:275)*(rand()*.8+.72)
  const dx=Math.cos(dir),dy=Math.sin(dir),pivot=big?52:31
  const px=dx*pivot,py=dy*pivot
  const tx=dx*distance*flight,ty=dy*distance*flight
  const spin=(rand()-.5)*10*drift
  group(c,tx+px,ty+py,spin,1,()=>{
   c.globalAlpha*=1-ramp(drift,big?.59:.42,big?1.54:1.06)
   c.translate(-px,-py)
   path(c,[0,0,...a.flat(),...b.slice().reverse().flat()],null,null)
   c.clip();stampShell(c,ship)
  })
 }
}
// The doodles in the margins of each page become part of its explosion.
function scrap(c,f,i){
 const theme=f.node==='belt'?['storm','orbit','twins'][i%3]:f.node
 if(theme==='storm'){
  path(c,[-18,-4,-46,-6,-37,0,-58,3,-17,7],gold,red,2)
  path(c,[-13,-10,1,-14,12,-8,14,5,5,12,-12,9,-16,0],'#b0c0ce',ink,2.4)
  circle(c,-5,-4,4,'#667c97',ink,1.5);circle(c,5,4,2.7,'#465677')
 }else if(theme==='fold'){
  path(c,[-18,-15,25,-4,-15,14,-9,0],white,ink,2.4)
  path(c,[-9,0,25,-4,-6,6,-13,15],'#8fd6ed',ink,1.7)
 }else if(theme==='spill'){
  circle(c,0,0,12,'#bd784b',ink,2.5);circle(c,-19,2,3.5,'#793f23')
  path(c,[-5,-5,-2,-8,3,-8],null,white,2.4)
 }else if(theme==='orbit'){
  circle(c,0,0,10,'#472871',ink,2)
  c.beginPath();c.ellipse(0,1,18,6,-.5,0,tau)
  c.strokeStyle='#e4caff';c.lineWidth=3;c.stroke()
 }else if(theme==='twins'){
  path(c,points(9,18,9,i,.08),i%2?gold:'#ff8539',ink,2)
  circle(c,-3,-1,1.4,ink);circle(c,4,-1,1.4,ink)
  path(c,[-1,3,1,4,3,3],null,ink,1.4)
 }else star(c,0,0,1,0,i%4?gold:white)
}
function debris(c,f,dt){
 const rand=rng(215),boss=f.boss
 const n=boss?116:62,life=boss?1740:1130
 for(let i=0;i<n;i++){
  const delay=rand()*(i%3===0?205:85),angle=tau*(i+rand())/n
  const speed=rand(),size=rand(),spin=(rand()-.5)*11,offset=rand()
  const t=(dt-delay)/life
  if(t<0||t>1)continue
  const type=i%5
  const ang=angle+(f.node==='orbit'?2.1*Math.pow(1-t,2):0)
  const r=22+(boss?612:402)*(.39+speed*.88)*(1-Math.exp(-4*t))
  const x=Math.cos(ang)*r,y=Math.sin(ang)*r+t*t*176
  group(c,x,y,ang,.56+size*.85,()=>{
   c.globalAlpha*=1-ramp(t,.57,1)
   if(t<.43)path(c,[0,0,-(61+55*offset)*(1-t/.43),0],null,i%3?white:gold,1.6+size)
   c.rotate(spin*t)
   if(!type)scrap(c,f,i)
   else if(type===1){
    path(c,[-9,-5,5,-7,10,2,-3,5],i%2?f.color:gold,ink,2)
    path(c,[-4,-3,4,-5],null,white,1.6)
   }else if(type===2)path(c,[-12,-3,8,-8,0,7],boss?'#be85f3':'#9fd6fc',ink,2.4)
   else if(type===3)circle(c,0,0,2+size*3,gold,ink,1.8)
   else path(c,[0,-9,2,-2,7,0,2,2,0,10,-2,2,-8,0,-2,-2],white,null)
  })
 }
}
function cloud(c,dt,boss){
 const life=boss?1760:1040
 const u=unit(dt/life)
 if(u>=1||u<=0)return
 const rand=rng(801)
 const radius=(boss?166:123)*out(u*3)
 c.save();c.globalAlpha*=1-ramp(u,.53,1)
 for(let i=0;i<18;i++){
  const a=tau*(i+.4*rand())/18,r=radius*(.66+rand()*.49)
  const puff=radius*(.18+.19*rand())*(1+.26*u)
  const x=r*Math.cos(a)*1.39,y=r*Math.sin(a)*.87-u*u*47
  group(c,x,y,a,puff/32,()=>{
   circle(c,2,0,32,u<.5?'#ffb44d':'#e4c6a3',ink,3)
   circle(c,-8,-2,29,'#fff4ce')
   path(c,[9,-20,18,-13,21,-2],null,'#c46b43',2.3)
   for(let j=0;j<3;j++)path(c,[20-j*3,8+j*5,14-j*3,14+j*5],null,ink,1.36)
  })
 }
 c.restore()
}
function embers(c,dt,boss){
 const rand=rng(151)
 for(let i=0;i<(boss?47:28);i++){
  const p=dt/1000-.64*rand(),x=(rand()-.5)*273,v=rand()
  if(p<=0||p>1.68)continue
  const y=-p*99*(.6+.78*v)
  c.save();c.globalAlpha*=Math.sin(Math.PI*p/1.68)
  if(i%5===0){
   const r=(7+26*p)*v+4
   circle(c,x*.48,y,r,'#8488a744','#47557496',1.75)
   path(c,[x*.48-r*.63,y,x*.48-r*.5,y-r*.43,x*.48-r*.15,y-r*.64],null,white,2)
  }else{
   const xx=x*p+Math.sin(p*15+i)*3
   path(c,[xx,y,xx-2,y+9],null,i%2?'#ed5a34':gold,1.9+v*2)
  }
  c.restore()
 }
}
function pointBlast(c,x,y,age,r,seed){
 if(age<0||age>455)return
 const scale=out(age/141)*(1-ramp(age,178,455))
 if(scale<.01)return
 group(c,x,y,age*.001,scale,()=>flash(c,r,seed,10))
}
export function drawBlast(c,f,base,up,ship,extra){
 const {elapsed:t,boom,length,boss,reduced}=f,dt=t-boom
 group(c,base.x,base.y,up,1,()=>{
  if(reduced){
   // No camera movement, flying fragments or flashing on reduced motion.
   const mix=ramp(t,0,240)*(1-ramp(t,length-370,length-50))
   if(t<260){c.save();c.globalAlpha=1-mix;stampShell(c,ship);c.restore()}
   c.globalAlpha=mix
   flash(c,boss?145:104,121,13)
   const sign=f.team?1:-1
   group(c,up?0:-sign*(boss?311:241),up?sign*178:-9,-.12,boss?.76:.86,()=>stampWord(c,boss))
   return
  }
  radiate(c,f)
  const pan=up?.71:1
  if(dt>=0)ripples(c,dt,boss,f.color)
  // A halo and two small precursor blasts at the Dreadnought's cannon mounts.
  if(dt<0){
   const u=t/boom,r=(boss?173:93)*(1-u*.49)
   c.save();c.globalAlpha*=Math.sin(u*Math.PI)
   c.setLineDash([17,7,4,9]);circle(c,0,0,r,null,f.color,4)
   circle(c,0,0,r+7,null,white,2)
   c.restore()
  }
  if(dt>=0)cloud(c,dt,boss)
  hull(c,f,ship)
  if(boss){
   group(c,0,0,-up,1,()=>{
    pointBlast(c,-64,-140,t-305,88,755)
    pointBlast(c,-64,140,t-550,97,351)
   })
  }
  if(dt<0)return
  debris(c,f,dt)
  const end=boss?1520:984, pop=out(dt/(boss?201:143))
  const scale=pop*(1-ramp(dt,end*.7,end))
  if(scale>.02){
   const wide=up?.83:1.41
   group(c,0,0,-.083,scale,()=>{
    c.scale(wide,1)
    flash(c,(boss?251:177)*(1.06-.09*unit(dt/end)),312,18)
   })
  }
  if(boss||f.node==='twins'||f.node==='belt'){
   pointBlast(c,-175*pan,-64,dt-153,87,80)
   pointBlast(c,188*pan,58,dt-223,89,67)
  }
  if(dt>420)embers(c,dt-420,boss)
  if(extra)extra(c,f,up)
  const inTime=between(dt,boss?237:124,boss?488:306)
  const fadeOut=ramp(dt,end*.73,end*.96)
  if(inTime>0&&fadeOut<1){
   const spring=1-Math.pow(1-inTime,2)*(1-3.5*inTime)
   const size=(boss?1.03:.96)*(up?(boss?.645:.88):1)
   c.globalAlpha=1-fadeOut
   group(c,0,-6-19*fadeOut,-.129+.05*(spring-1),size*spring*(1-fadeOut*.15),()=>stampWord(c,boss))
  }
 })
}
