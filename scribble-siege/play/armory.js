import {sprite} from './atlas.js'
// The playground is always 1200 by 580. Illustrations face the reader on
// both orientations, while marks affecting play live in board coordinates.
const ink='#172342',paper='#fffdf2',gold='#ffcf33',aqua='#118b86',plum='#7533b1'
const colors=['#cf2935','#215dc4']
const tau=Math.PI*2,pi=Math.PI
const clip=x=>Math.max(0,Math.min(1,x))
const randFrom=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
function at(c,x,y,r,k,draw){
 c.save();c.translate(x,y)
 if(r)c.rotate(r)
 if(k!==1)c.scale(k,k)
 draw();c.restore()
}
function stroke(c,a,col=ink,w=2,fill=null){
 c.beginPath()
 for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1])
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 if(w&&col){c.lineWidth=w;c.strokeStyle=col;c.stroke()}
}
function oval(c,x,y,w,h,fill=null,line=ink,weight=2,angle=0){
 c.beginPath();c.ellipse(x,y,w,h,angle,0,tau)
 if(fill){c.fillStyle=fill;c.fill()}
 if(line&&weight){c.strokeStyle=line;c.lineWidth=weight;c.stroke()}
}
function curve(c,d,col,w,fill){
 const p=new Path2D(d)
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(col&&w){c.lineWidth=w;c.strokeStyle=col;c.stroke(p)}
}
function hand(c,x,y,t,v,col=ink,turn=0){
 at(c,x,y,turn,1,()=>{
  c.textAlign='center';c.textBaseline='middle';c.font='700 '+v+'px Caveat, cursive'
  if(col!==paper){c.strokeStyle='#fffdf4ee';c.lineWidth=5;c.strokeText(t,0,0)}
  c.fillStyle=col;c.fillText(t,0,0)
 })
}
function dash(c,r,col,w=2,phase=0){
 c.save();c.setLineDash([8,6]);c.lineDashOffset=phase
 oval(c,0,0,r,r,null,col,w);c.restore()
}
function sparkle(c,x,y,r,fill=paper,col=ink,a=0,n=4){
 const p=[]
 for(let i=0;i<2*n;i++){
  const theta=i*pi/n+a-pi*.5,rad=i%2?r*(n===4?.3:.49):r
  p.push(x+Math.cos(theta)*rad,y+Math.sin(theta)*rad)
 }
 stroke(c,p,col,Math.min(3,Math.max(.8,r*.13)),fill)
}
function plume(c,x,y,r,col){
 const grad=c.createRadialGradient(x,y,r*.03,x,y,r)
 grad.addColorStop(0,col);grad.addColorStop(1,col.slice(0,7)+'00')
 c.fillStyle=grad;c.fillRect(x-r,y-r,r*2,r*2)
}
function shadow(c,w,h,y){
 oval(c,0,y,w,h,'#4d3a2830',null)
 for(let i=-3;i<=3;i++){
  const x=i*w*.22
  stroke(c,[x,y-h*.62,x-h*1.2,y+h*.82],'#44291d53',1.2)
 }
}
function make(w,h,k,paint){
 const cel=document.createElement('canvas')
 cel.width=w*k;cel.height=h*k
 const c=cel.getContext('2d')
 c.scale(k,k);c.imageSmoothingQuality='medium';c.lineCap=c.lineJoin='round';paint(c)
 return cel
}
const steel='#596787',silver='#bccbe2',ochre='#b9721b',red='#ce361a'
const dist=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y)
const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)
function stripe(c,a,b,w,turn=1){
 const len=b-a
 c.save();c.beginPath();c.rect(a,-w/2,len,w);c.fillStyle=gold;c.fill();c.clip()
 for(let i=a-w;i<b+w;i+=w*1.45)stroke(c,[i,-turn*w,i+w*.84,turn*w],ink,w*.57)
 c.restore();stroke(c,[a,-w/2,b,-w/2,b,w/2,a,w/2,a,-w/2],ink,1.8)
}
function rivet(c,x,y,r=3){
 oval(c,x,y,r,r,'#8594ab',ink,1.45)
 stroke(c,[x-r*.58,y,x,y-r*.6],paper,1.35)
}
function cog(c,x,y,r,turn){
 at(c,x,y,turn,r/29,()=>{
  const pts=[]
  for(let i=0;i<40;i++){
   const a=i*tau/40,d=i%4<2?28:23
   pts.push(Math.cos(a)*d,Math.sin(a)*d)
  }
  stroke(c,pts,ink,2,silver)
  oval(c,0,0,17,17,steel,ink,2)
  oval(c,0,0,9,9,silver,ink,2)
  rivet(c,0,0)
  for(let i=0;i<4;i++)rivet(c,Math.cos(i*pi/2)*13,Math.sin(i*pi/2)*13,2)
 })
}
let backing
export function field(c,s,up){
 c.imageSmoothingQuality='medium'
 const id=up+'-'+(s.node||'classic')
 if(backing?.id!==id){
  const w=up?580:1200,h=up?1200:580
  backing={id,im:make(1200,580,1.5,g=>{
   if(up){g.translate(1200,0);g.rotate(up)}
   const random=randFrom(123)
   const blue='#34527d',rust='#966543'
   for(let i=0;i<115;i++){
    const x=w*random(),y=h*random()
    if(i%4)oval(g,x,y,1+random(),1,rust+'68',null)
    else at(g,x,y,random()*.4-.2,.65+random()*.42,()=>{
     stroke(g,[-8,0,-5,-5,2,-6,9,0],blue+'65',1.4,rust+'15')
     stroke(g,[-12,3,6,2,13,2],rust+'72',1.1)
     stroke(g,[1,-4,-1,-1,5,-3,3,0],blue+'5f',1.2)
    })
   }
   for(const k of [0,1]){
    // Factory stacks and pen hatching in the page margin.
    at(g,k?w:0,0,0,up?.59:.82,()=>{
     g.scale(k?-1:1,1);g.globalAlpha=.58
     const a=blue+'de'
     for(let i=0;i<3;i++){
      const x=17+i*31,y=12+i*8
      stroke(g,[x-7,49,x-4,y,x+8,y,x+9,47],a,2,'#5293ad48')
      stroke(g,[x-5,y+4,x+8,y+4,x+8,y+8,x-6,y+8],rust,1.2,'#ed855272')
      for(let j=0;j<3;j++)stroke(g,[x+6,y+10+j*4,x+1,y+15+j*4],blue,1)
      at(g,x+5,y-3,-.1,i?.69:.58,()=>{
       curve(g,'M0 0Q-7 -18 10 -16 C16 -35 34 -20 38 -21 Q49 -34 60 -20 Q80 -26 96 -10 Q55 -15 25 -8 Q14 -8 0 0',a,2,'#717ca947')
       for(let l=0;l<8;l++)stroke(g,[10+6*l,-12,18+6*l,-20],blue,1)
      })
     }
     stroke(g,[0,57,0,41,22,32,21,41,46,34,46,42,71,37,71,46,91,43,95,56],a,1.8,'#acbcd8')
     for(let j=0;j<7;j++)stroke(g,[7+j*12,48,12+j*12,48,11+j*12,52,6+j*12,52],a,1,a)
     stroke(g,[3,60,98,57,124,59],a,2)
     stroke(g,[89,40,144,17,164,23,145,22,143,51,150,52,149,29,127,53,120,54,140,24,94,44],a,2)
     stroke(g,[117,31,116,45,119,45,119,42],a,2)
    })
    at(g,k?w:0,h,0,1,()=>{
     g.scale(k?-1:1,1);g.globalAlpha=.46
     cog(g,9,-17,31,.13);cog(g,54,-7,18,.4);cog(g,1,-60,14,0)
     for(let i=0;i<2;i++){
      at(g,76,-10-i*11,0,1,()=>{
       for(let j=0;j<9;j++){
        stroke(g,[j*10,-3,j*10+6,-4,j*10+8,3,j*10+2,3],blue,1.5,'#57667930')
       }
      })
     }
    })
   }
   if(!up)for(const x of [355,811])at(g,x,18,.03,.75,()=>{
    curve(g,'M-54 7Q-58 -1 -38 -2Q-32 -20 -12 -12Q6 -27 24 -12Q37 -13 38 1Q56 1 58 7Q20 12 9 8Q-17 15 -54 7Z',blue+'88',1.8,'#8fafd926')
    for(let i=-40;i<34;i+=5)stroke(g,[i,4,i+8,-4],blue+'65',1.35)
   })
  })}
 }
 c.drawImage(backing.im,0,0,1200,580)
}
function smoke(c,x,y,t,n,scale=1){
 for(let i=0;i<n;i++){
  const u=(t*.0009+i/n)%1
  at(c,x+Math.sin(u*8+i)*u*12,y-u*73*scale,u,(.4+u)*scale,()=>{
   c.globalAlpha*=(1-u)*.78
   oval(c,0,0,14,12,'#aeacc0',ink,1.7)
   curve(c,'M-10 1Q-11 -10 2 -9',paper,2.2)
   stroke(c,[0,9,6,4,3,10,10,5],steel,1.2)
  })
 }
}
function debris(c,x,y,t,scale=1){
 for(let i=0;i<4;i++){
  const u=(t*.002+i*.25)%1
  at(c,x+(i%2?1:-1)*u*34,y-16*Math.sin(u*pi),.16*i,(.6+u)*scale,()=>{
   c.globalAlpha*=1-u
   oval(c,0,0,8,7,'#f5e1be','#836147',1.5)
   curve(c,'M-6 -1Q-4 -7 1 -5',paper,2)
  })
 }
}
const trophies={}
// Keep the original pencil and rivet detail beneath the golden track paint.
function trophy(c,name,k,h,heavy){
 if(!trophies[name]){
  let ok=false
  const im=make(120,100,3,g=>{
   g.translate(60,50)
   ok=sprite(g,name,0,-6,k,h)
   g.globalCompositeOperation='color'
   const fill=g.createLinearGradient(-5,0,2,40)
   fill.addColorStop(0,'#f6a512')
   fill.addColorStop(.46,'#ffc92b')
   fill.addColorStop(1,'#eba306')
   const mask=heavy?[-53,-1,7,13,24,7,25,21,38,20,41,5,57,2,57,42,-57,42]:[-44,0,-6,10,11,11,12,15,23,15,35,10,38,39,-44,39]
   stroke(g,mask,null,0,fill)
   g.globalCompositeOperation='destination-in'
   sprite(g,name,0,-6,k,h)
  })
  if(!ok)return false
  trophies[name]=im
 }
 c.drawImage(trophies[name],-60,-50,120,100)
 return true
}
export function vehicle(c,p,dir,up,t,f,ui){
 const heavy=p.kind==='heavy',moving=f&&!f.sim.shooting
 const team=p.team,face=Math.cos(dir-up),left=Math.abs(face)<.15?!!team:face<0
 const name=(team?'blue':'red')+(heavy?'Heavy':'Scout')
 const fired=f?.sim.shooting&&!ui.reduced?Math.max(0,1-f.at/50):0
 const kick=(heavy?11:5)*Math.sin(fired*pi)
 const k=heavy?110:88,h=heavy?88:76
 const reward=!team&&ui.goldTreads
 let ok=false
 at(c,-kick*Math.cos(dir),-kick*Math.sin(dir),up,1,()=>{
  shadow(c,heavy?42:32,6,heavy?28:21)
  if(moving&&t)debris(c,left?28:-28,22,t,1)
  at(c,0,moving?Math.sin(t/26)*1.4:0,(moving?Math.sin(t/45)*.035:0)+Math.sin(t/630+p.i)*.008,1,()=>{
   if(left!==!!team)c.scale(-1,1)
   ok=reward?trophy(c,name,k,h,heavy):sprite(c,name,0,-6,k,h)
  })
  if(!ok)return
  if(moving){
   for(let j=0;j<8;j++){
    const u=(j/8+t*.002)%1
    const x=(left?-1:1)*(heavy?-44+50*u:-32+36*u),y=heavy?21+10*u:20+9*u
    stroke(c,[x-3,y-2,x,y+1],ink,2.7)
    stroke(c,[x,y-2,x+1.5,y],reward?gold:silver,1.35)
   }
  }
  if(reward)sparkle(c,(left?1:-1)*(heavy?32:24),23,6+Math.sin(t*.008+p.i)*2,paper,ochre,.1)
  if(heavy){
   for(const x of [-7,7]){
    oval(c,x,40,5.5,5.5,x<0||p.hp>1?gold:paper,ink,2)
    if(x<0||p.hp>1)stroke(c,[x-3,39,x-1,37],paper,1.6)
   }
   if(p.hp===1)smoke(c,left?17:-17,-19,t,3,.64)
  }
 })
 if(fired>0)at(c,0,0,dir,1,()=>{
  const u=Math.sin(pi*fired)
  sparkle(c,k*.46,0,19*u+.1,gold,red,t*.007,7)
  if(u>.5)sparkle(c,k*.46,0,10*u,paper,null)
 })
 return ok
}
export function tracks(c,trace,s,review,live=false,golden=false){
 const path=trace.path
 const heavy=s.ships.find(p=>p.i===trace.id)?.kind==='heavy'
 const w=heavy?19:13
 c.save()
 c.globalAlpha=live?.48:review?trace.turn===review?.82:.09:.34/(1+Math.max(0,s.turn-trace.turn)*.39)
 for(const k of [-1,1]){
  c.beginPath()
  let d=0
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],len=dist(a,b)
   if(b.jump||!len)continue
   const u=(b.x-a.x)/len,v=(b.y-a.y)/len
   while(d<len){
    const x=a.x+u*d-k*v*w,y=a.y+v*d+k*u*w
    c.moveTo(x-v*w*.24,y+u*w*.24);c.lineTo(x+v*w*.24,y-u*w*.24)
    d+=heavy?9:7
   }
   d-=len
  }
  c.lineWidth=heavy?5.5:3.3;c.strokeStyle=golden&&!trace.team?'#d48c14':colors[trace.team];c.stroke()
 }
 c.restore()
}
export function wall(c,r,up){
 if(r.erased)return true
 let ok=false
 at(c,r.x,r.y,up,r.r/46,()=>{
  shadow(c,46,7,27)
  ok=sprite(c,'sandbags',0,0,106,96)
  if(!ok)return
  if(r.hp>1){
   at(c,0,19,.028,1,()=>{stripe(c,-42,42,14);for(const x of [-37,37])rivet(c,x,0)})
  }
 })
 return ok
}
function beam(c,p,selected=false){
 at(c,p.x,p.y,p.angle||0,(p.half||78)/78,()=>{
  if(p.uses===0){
   stroke(c,[-48,5,49,6],silver,6);stroke(c,[-40,6,38,7],ink,1.3)
   return
  }
  if(selected)plume(c,0,0,103,'#f6b52274')
  if(p.tape&&sprite(c,'steel',0,0,168,75)){
   if(p.uses===2)for(const x of [-6,6])oval(c,x,0,4,4,gold,ink,1.7)
   return
  }
  stroke(c,[-77,11,78,11,85,17,73,19,-80,18],null,0,'#37293538')
  stroke(c,[-78,-11,76,-11,78,10,72,16,-71,16,-78,10],ink,2.7,steel)
  stroke(c,[-77,-12,76,-12,76,8,-77,8],ink,2.2,'#a5c3db')
  stroke(c,[-73,-9,74,-9],paper,2)
  stripe(c,-48,48,14)
  for(const x of [-59,59]){
   rivet(c,x,-1,4.8)
   stroke(c,[x-4,10,x+3,10],paper,1.5)
  }
  if(p.tape)for(const k of [-1,1]){
   at(c,k*68,-1,k*.3,1,()=>{
    stroke(c,[-9,-25,-5,-23,0,-26,9,-23,10,25,4,23,0,26,-9,23],ochre,1.1,'#ffe18ac9')
    for(let j=0;j<6;j++)stroke(c,[-6,19-j*6,6,14-j*6],'#9f602c8a',1)
   })
  }
  if(p.uses===2)for(const x of [-5,5])rivet(c,x,13)
 })
}
export function scrapIcon(c){
 c.imageSmoothingQuality='medium'
 if(!sprite(c,'steel',0,0,154,144))beam(c,{x:0,y:0,tape:true,angle:-.16})
}
function arrow(c,a,b,col,w=3){
 const l=dist(a,b)
 at(c,a.x,a.y,angle(a,b),1,()=>{
  c.setLineDash([8,8]);stroke(c,[0,0,l,0],paper,w+3)
  stroke(c,[0,0,l,0],col,w);c.setLineDash([])
  stroke(c,[l-16,-8,l,0,l-16,8],col,w+1)
 })
}
function channel(c,s,t){
 if(s.dust)at(c,s.dust.x,s.dust.y,0,1,()=>{
  const {rx,ry}=s.dust
  oval(c,0,0,rx,ry,'#edb44668',ochre,2.1)
  c.clip()
  const rnd=randFrom(77)
  for(let i=0;i<95;i++){
   const x=(rnd()*2-1)*rx,y=(rnd()*2-1)*ry
   if(i%6)oval(c,x,y,1.4,.88,ochre,null)
   else at(c,x+Math.sin(t*.002+i)*5,y,-.12,.64+rnd()*.61,()=>{
    curve(c,'M-31 0 Q-14 -11 0 -3 Q20 1 37 -8',ochre,2)
    curve(c,'M-27 1 Q-14 -8 0 -1 Q19 3 31 -4',paper,1.8)
   })
  }
 })
 if(s.magnet)at(c,s.magnet.x,s.magnet.y,0,1,()=>{
  const dir=s.magnet.y<290?1:-1
  for(let i=0;i<4;i++){
   const u=(t*.00075+i*.25)%1
   c.save();c.globalAlpha*=u
   const r=197-u*144
   c.beginPath();c.ellipse(0,0,r,r*.9,0,dir>0?.44:pi+.44,dir>0?pi-.44:tau-.44)
   c.setLineDash([10,5]);c.strokeStyle=plum;c.lineWidth=2.7;c.stroke();c.restore()
  }
  plume(c,0,0,76,'#b55cf78f')
  at(c,0,0,dir===1?pi:0,1,()=>sprite(c,'magnet',0,0,112,109))
  for(const k of [-1,1])at(c,k*52,dir*(27+Math.sin(t*.007)*3),k*.22,dir,()=>{
   stroke(c,[-4,0,4,0,1,9,9,8,-3,28,-1,15,-8,17],ink,1.6,gold)
  })
 })
 for(const [i,p] of (s.pipes||[]).entries())at(c,p.x,p.y,0,1,()=>{
  const col=i?'#164dc0':'#038775'
  plume(c,0,0,72,col+'a5')
  dash(c,49,col,3,t*.03)
  sprite(c,'drain',0,0,94,94)
  for(let j=0;j<3;j++){
   const a=t*.003*(i?1:-1)+j*tau/3
   c.beginPath();c.arc(0,0,34,a,a+1.27);c.lineWidth=3;c.strokeStyle='#cefffa';c.stroke()
  }
 })
 if(s.wrap)for(const y of [9,571])at(c,0,y,0,1,()=>{
  stripe(c,0,1200,17)
  for(let i=0;i<10;i++)at(c,59+i*120,y===9?21:-21,0,1,()=>{
   const dy=(y===9?-1:1)*(7+2*Math.cos(t*.005))
   stroke(c,[-11,0,0,dy,11,0],ink,5)
   stroke(c,[-11,0,0,dy,11,0],gold,2)
  })
 })
}
function scoop(c,p,t){
 at(c,p.x,p.y,0,p.r/68,()=>{
  plume(c,0,0,79,'#ff942753')
  for(const y of [-35,35]){
   at(c,32,y,0,1,()=>{
    oval(c,0,0,19,22,ink,ink)
    cog(c,0,0,16,t*.0012)
   })
  }
  stroke(c,[-38,-62,30,-61,46,-48,46,48,30,61,-38,62,8,27,8,-27],ink,3,steel)
  stroke(c,[-43,-66,6,-62,30,-51,31,51,7,63,-43,66,-10,36,0,14,0,-14,-10,-36],ink,3,silver)
  for(const k of [-1,1])at(c,0,0,0,1,()=>{
   c.scale(1,k)
   stroke(c,[-44,-64,5,-60,29,-48,7,-34,-11,-38],ink,2,'#658fc2')
   stroke(c,[-37,-61,4,-56,26,-46],paper,3)
   rivet(c,-19,-52,4);rivet(c,8,-46,4)
  })
  at(c,18,0,pi*.5,1,()=>stripe(c,-29,29,16))
  const delta=Math.sin(t*.006)*4
  for(const x of [-47,-29])stroke(c,[x+delta,-12,x+14+delta,0,x+delta,12],red,5.4)
 })
}
function prediction(c,b,t,x){
 if(!b.nextY||b.nextY===b.y)return
 const k=Math.sign(b.nextY-b.y)
 if(Math.abs(b.nextY-b.y)>60)arrow(c,{x,y:b.y+58*k},{x,y:b.nextY-k*19},steel,2.6)
 at(c,x,b.nextY,0,1,()=>{
  dash(c,21,steel,2.2,t*.014)
  oval(c,0,0,10,10,'#fff4dc',ink,1.8)
  stroke(c,[-5,0,5,0],red,2.2);stroke(c,[0,-5,0,5],red,2.2)
 })
}
export function obstacles(c,s,t,up,ui){
 channel(c,s,t)
 if(s.citadel)prediction(c,s.citadel,t,s.citadel.x+62)
 if(s.scoop){prediction(c,s.scoop,t,s.scoop.x-3);scoop(c,s.scoop,t)}
 for(const p of s.rails||[])beam(c,p)
 if(s.plate)beam(c,s.plate)
 if(!s.bomb&&s.nextBomb)at(c,s.nextBomb.x,s.nextBomb.y,up,1,()=>{
  dash(c,41,ochre,2.5,-t*.017)
  c.globalAlpha*=.38;sprite(c,'bomb',0,-6,73,78)
 })
}
function tankBase(c,i,fort){
 const size=fort?194:163
 return sprite(c,fort?'citadel':i?'blueBunker':'redBunker',0,-4,size,size)
}
export function bunker(c,s,i,t,ready){
 const fort=!!s.citadel&&i===1
 if(ready){
  plume(c,0,0,98,'#ffe33893');dash(c,81,ochre,2.8,-t*.015)
 }
 shadow(c,fort?83:69,10,fort?71:55)
 if(!tankBase(c,i,fort))return false
 const dmg=s.hits[1-i]
 if((fort||i===1)&&s.scoop){
  curve(c,'M-9 0L-9 -12A9 9 0 1 1 9 -12V0',ink,7)
  curve(c,'M-9 0L-9 -12A9 9 0 1 1 9 -12V0',silver,3)
  stroke(c,[-15,-5,15,-5,15,16,-15,16],ink,2.5,gold)
  oval(c,0,2,3.6,3.6,ink,null);stroke(c,[0,4,0,10],ink,4)
 }
 if(fort&&!s.scoop)dash(c,87,red,3.2,t*.028)
 for(let j=0;j<dmg;j++){
  const x=j?28:-32,y=j?-1:13
  at(c,x,y,.5*j,1,()=>{
   sparkle(c,0,0,15,'#583227',ink,.3,7)
   stroke(c,[-8,7,-5,-3,1,1,3,-9,12,-16],gold,2.4)
   smoke(c,0,-4,t+j*300,3,.88)
  })
 }
 if(ready){
  oval(c,0,53,17,17,gold,ink,3);stroke(c,[-8,53,8,53],ink,3);stroke(c,[0,45,0,61],ink,3)
 }
 return true
}
const cache={}
export function shell(i,fort,split){
 const key=fort?(split?'split':'fort'):i
 if(cache[key])return cache[key]
 let ready=false
 const im=make(214,214,2,g=>{
  g.translate(107,107)
  if(fort&&split){g.beginPath();g.rect(-106,19,212,90);g.clip()}
  ready=tankBase(g,i,fort)
 })
 if(ready)return cache[key]=im
}
function projectile(c,t,rotation=0){
 shadow(c,29,5,31)
 at(c,0,0,rotation,1,()=>{
  sprite(c,'bomb',-5,-18,103,104)
  const pulse=Math.sin(t*.024)
  plume(c,-19,-50,21+pulse*4,'#ffa125c9')
  sparkle(c,-19,-50,6+pulse*3,paper,'#ff8316',t*.004,6)
 })
}
function trajectory(c,path,col,width,phase=0){
 if(!path?.length)return
 c.save();c.setLineDash([10,8]);c.lineDashOffset=phase
 c.beginPath()
 for(let i=0;i<path.length;i++){
  const p=path[i]
  if(!i||p.jump)c.moveTo(p.x,p.y)
  else c.lineTo(p.x,p.y)
 }
 c.strokeStyle=paper;c.lineWidth=width+3.5;c.stroke()
 c.strokeStyle=col;c.lineWidth=width;c.stroke()
 c.restore()
}
export function payload(c,s,ui,t,up){
 const f=ui.fly,roll=f?.sim.roll
 if(f?.rollAt!=null&&roll){
   const index=Math.min(f.rollAt,roll.path.length-1)
   trajectory(c,roll.path.slice(0,index+1),ochre,4)
   const p=roll.path[index]
   at(c,p.x,p.y,up,1,()=>projectile(c,t,t?index*.071:0))
   for(const i of roll.bounce||[])if(index>=i&&index-i<38){
    const p=roll.path[i]
    sparkle(c,p.x,p.y,23*(1-(index-i)/38),gold,ink,t*.007,7)
   }
 }else if(s.bomb)at(c,s.bomb.x,s.bomb.y,up,1,()=>{
  plume(c,0,0,60,'#ffbe1685')
  projectile(c,t)
 })
}
export function preview(c,roll,t,up,s){
 const {path,end,radius:r}=roll
 at(c,end.x,end.y,0,1,()=>{
  const risk=roll.tanks?.some(p=>p.team===s.team)
  const color=risk?red:roll.base||roll.armor?aqua:ochre
  oval(c,0,0,r,r,color+'18',paper,4.8)
  dash(c,r,color,2.8,-t*.024)
  oval(c,0,0,28,28,color+'27',color,2)
  sparkle(c,0,0,22,gold,ink,.09,8)
 })
 for(const b of roll.tanks||[])at(c,b.x,b.y,0,1,()=>dash(c,48,b.team===s.team?red:aqua,3,t*.015))
 for(const i of roll.walls||[]){
  const r=s.rocks[i]
  if(r)at(c,r.x,r.y,0,1,()=>dash(c,r.r+3,ochre,2.6,t*.015))
 }
 trajectory(c,path,'#df6b09',4.6,-t*.04)
 for(const i of roll.bounce||[]){
  const p=path[i]
  sparkle(c,p.x,p.y,15,gold,ink,.16,6)
 }
}
export function editing(c,s,e,up,preview){
 if(e.mode==='cut'){
  at(c,600,290,up,1,()=>{
   oval(c,0,0,146,90,'#fffbeeef',ink,2)
   c.setLineDash([8,6]);oval(c,0,0,138,82,null,ochre,2);c.setLineDash([])
   at(c,0,0,-.06,1.25,()=>beam(c,{x:0,y:0,tape:true}))
   hand(c,0,-53,'Salvage',31,ink,-.05)
  })
  return
 }
 const p=e.p
 if(!p)return
 const col=e.ok?aqua:red
 at(c,p.x,p.y,p.angle,1,()=>{
  c.setLineDash([7,5]);oval(c,0,0,94,34,col+'29',col,3)
 })
 beam(c,{...p,tape:true},true)
 if(e.ok){
  const path=preview(s,p)
  const bounce=path.findIndex(q=>q.bank)
  if(bounce>=0){
   trajectory(c,path.slice(0,bounce+1),ochre,3)
   trajectory(c,path.slice(bounce),aqua,4)
   sparkle(c,path[bounce].x,path[bounce].y,13,gold,ink,.14,6)
  }else trajectory(c,path,aqua,4)
  if(path.length>4){
   const end=path.at(-1)
   at(c,end.x,end.y,angle(path.at(-4),end),1,()=>{
    stroke(c,[-16,-8,0,0,-16,8],paper,7)
    stroke(c,[-16,-8,0,0,-16,8],aqua,4)
   })
  }
 }
 else at(c,p.x,p.y,up,1,()=>{
  stroke(c,[-17,-17,17,17],red,6);stroke(c,[-17,17,17,-17],red,6)
 })
}
// Simulation owns all target coordinates. Interpolate only the displayed
// position when the moving targets step to a new row between turns.
const moving=new WeakMap()
export function framing(s,t,quiet){
 if(!s.scoop&&!s.citadel)return s
 let board=s
 for(const key of ['scoop','citadel']){
  const p=s[key]
  if(!p)continue
  let f=moving.get(p)
  if(!f||f.to!==p.y){
   f={from:f?.to??p.y,to:p.y,since:t}
   moving.set(p,f)
  }
  if(quiet||f.from===f.to)continue
  const u=clip((t-f.since)/435)
  if(u>=1)continue
  const y=f.from+(f.to-f.from)*(3-2*u)*u*u
  board={...board,[key]:{...p,y,rolling:true}}
 }
 return board
}
export function tankEffects(sim,time,team,s){
 const r=sim.roll
 if(!r)return []
 const fx=[]
 if(r.folded)fx.push({...r.folded,type:'folding',time,team})
 if(r.scoop)fx.push({...r.scoop,type:'ripArmor',time,team})
 fx.push({type:'detonate',time,team,...r.end,radius:r.radius,armor:r.armor})
 for(const i of new Set([...(sim.damaged||[]),...r.walls]))if(s?.rocks?.[i])fx.push({...s.rocks[i],type:'stone',time,team})
 for(const p of r.tanks)fx.push({...p,type:'hit',time})
 return fx
}
function ripped(c,u){
 for(let k=-1;k<=1;k+=2){
  at(c,57*k*u,87*u*u-70*u,k*u*3,1-.55*u,()=>{
   const pts=[-29,9,-21,-9,-12,-16,3,-18,16,-15,25,-11,22,-4,27,1,18,5,22,9,3,12]
   stroke(c,pts,ink,2,'#edb658')
   stroke(c,[-24,4,-17,-7,-7,-11,9,-12],paper,2)
   stroke(c,[-16,7,3,9,16,4],ochre,2)
   for(let j=0;j<5;j++)stroke(c,[-10+5*j,4,-8+j*5,10],ink,1)
  })
 }
 for(let i=0;i<19;i++){
  const a=tau*i/19,r=(12+u*79)*(.7+Math.sin(i*9)*.27)
  oval(c,r*Math.cos(a),r*Math.sin(a)+42*u*u,2.5,2,'#ffc850',ochre,1)
 }
}
function detonate(c,u,r,armor){
 const rnd=randFrom(77),a=1-(1-u)**3
 const radius=r*(.1+.9*a)
 plume(c,0,0,radius*1.64,'#ff731aaa')
 oval(c,0,0,radius,radius,null,paper,7*(1-u))
 oval(c,0,0,radius+3,radius+3,null,ink,2)
 for(let i=0;i<18;i++){
  const turn=tau*i/18,rad=radius*(.46+rnd()*.43)
  at(c,Math.cos(turn)*rad,Math.sin(turn)*rad-16*u,turn,.52+rnd()*.56,()=>{
   oval(c,0,0,23,21,'#ff7a22',ink,2)
   oval(c,-5,0,20,19,'#ffcf42',null)
   curve(c,'M3 -15Q20 -8 16 0',paper,3)
   stroke(c,[10,8,13,3,14,8,18,4],red,1.25)
  })
 }
 if(u<.72)at(c,0,0,.16*u,Math.min(1,(.72-u)*3.9),()=>{
  sparkle(c,0,0,radius*1.25,'#ff6c16',ink,.16,14)
  sparkle(c,0,0,radius*1.12,'#ffe42e',null,.26,13)
  sparkle(c,0,0,radius*.8,paper,null,.11,10)
 })
 for(let i=0;i<24;i++){
  const a=i*tau/24,d=radius*(.93+rnd()*.95)
  at(c,d*Math.cos(a),d*Math.sin(a)+64*u*u,u*6+i,.55+rnd()*.6,()=>{
   if(armor&&i%3===0)cog(c,0,0,15,.8)
   else if(i%2)sparkle(c,0,0,9,gold,ink,.16,5)
   else stroke(c,[-4,9,-3,-8,6,-4],ink,1.8,i%4?silver:red)
  })
 }
}
export function effect(c,f,t,up){
 if(!['stone','detonate','ripArmor','folding'].includes(f.type))return false
 const u=clip((t-f.time)/715)
 if(f.type==='folding'||f.type==='ripArmor'){
  if(u>=1)return true
  at(c,f.x,f.y,f.angle||0,1,()=>{
   c.globalAlpha*=1-u*u
   for(const k of [-1,1]){
    if(f.type==='folding'){
     at(c,0,0,-k*u*1.42,1-u*.64,()=>{
      c.beginPath();c.rect(k<0?-88:0,-48,88,96);c.clip()
      beam(c,{x:0,y:0,tape:true})
     })
    }else at(c,u*82,k*u*165,k*u*4,1-u*.46,()=>{
     c.beginPath();c.rect(-74,k<0?-78:0,148,78);c.clip()
     scoop(c,{x:0,y:0,r:68},t)
    })
   }
  })
  return true
 }
 if(u>0&&u<1)at(c,f.x,f.y,up,1,()=>{
  c.globalAlpha*=Math.min(1,(1-u)*1.85)
  if(f.type==='stone')ripped(c,u)
  else detonate(c,u,f.radius,f.armor)
 })
 return true
}
// The cannon deck tears off the tread assembly. Use the real painted
// deck and give it a ballistic arc while the links unravel individually.
export function unspool(c,scene,up){
 if(!scene.boss||scene.reduced)return
 const u=clip((scene.elapsed-scene.boom)/1850)
 if(u<=0||u>=1)return
 at(c,0,0,0,1,()=>{
  c.globalAlpha*=Math.min(1,(1-u)*4)
  for(const k of [-1,1])for(let i=0;i<15;i++){
   const t=clip(1.4*u-i*.011)
   const v=clip(u*6)
   const x=k*(25+i*(2+18*v)+(up?26:132)*t),y=73+50*Math.sin(t*6+i*.39)*v+125*t*t
   at(c,x,y,k*(.9*Math.cos(t*6+i*.39)+t*t*5.2),1,()=>{
    stroke(c,[-11,-7,8,-7,11,-2,8,7,-10,8],ink,2,silver)
    stroke(c,[-8,-3,5,-4],paper,2)
    rivet(c,1,2)
   })
  }
  const x=up?-142*Math.sin(u*pi):-545*u,y=up?697*u*u-216*u:812*u*u-730*u
  at(c,x,y,-u*8.5,1.04,()=>{
   c.beginPath();c.rect(-103,-103,206,122);c.clip()
   tankBase(c,1,true)
   stroke(c,[-71,18,65,18],ink,5)
  })
  for(let j=0;j<8;j++){
   const p=j*pi/4+.13*Math.sin(j*11),k=1-(1-u)**3
   cog(c,Math.cos(p)*472*k,Math.sin(p)*272*k+205*u*u,10+1.6*j,u*13)
  }
 })
}
export function review(c,r){
 if(!r?.length)return
 trajectory(c,r,'#d96511',4)
 for(const p of r)if(p.bank)sparkle(c,p.x,p.y,12,gold,ink,.1,6)
 const p=r.at(-1)
 at(c,p.x,p.y,0,1,()=>{
  dash(c,128,ochre,2.8)
  sparkle(c,0,0,18,gold,ink,.2,8)
 })
}
export function lesson(c,s,up,t){
 if(!up){
  if(!s.kit?.includes('carbon'))hand(c,97,161,'Your bunker',29,colors[0],-.07)
  hand(c,1103,161,'Hit 3×!',30,colors[1],.06)
  hand(c,426,232,'Drive, then fire!',30,colors[0],-.045)
  arrow(c,{x:333,y:290},{x:473,y:290},colors[0])
  hand(c,s.bomb.x,s.bomb.y+64,'Hit me!',29,ink,.07)
 }else at(c,328,166,up,1,()=>{
  hand(c,0,0,'Drive!',34,colors[0],-.06)
  curve(c,'M37 5Q65 -5 76 -43 M57 -37L76 -43L86 -28',colors[0],3.5)
 })
}
