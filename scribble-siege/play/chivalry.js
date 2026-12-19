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
 stroke(c,p,col,Math.max(.8,r*.13),fill)
}
function plume(c,x,y,r,col){
 const grad=c.createRadialGradient(x,y,r*.03,x,y,r)
 grad.addColorStop(0,col);grad.addColorStop(1,col.slice(0,7)+'00')
 c.fillStyle=grad;c.fillRect(x-r,y-r,r*2,r*2)
}
// Keep the two-dot face of a Space armor star, but shade the five facets
// with the same dark blue outlines and gold hatching as a knight's crest.
export function prize(c,t){
 const p=[0,-29,9,-11,28,-8,14,5,17,25,0,16,-18,25,-14,5,-28,-9,-8,-11]
 stroke(c,p,paper,6.2,'#ffe957')
 stroke(c,[-25,-8,-10,0,-16,22,-5,12,0,5,3,10,15,21,12,4,24,-7,15,-4,11,-2,-1,-4,-9,-2],null,0,'#ffbc0c')
 stroke(c,[25,-7,9,4,15,21,1,11,-15,22,-13,5,-23,-6,-12,2,-10,17,0,11,12,16,10,4],null,0,'#e77a09')
 stroke(c,[-19,-7,-6,-8,-1,-21],paper,3)
 stroke(c,[3,-19,8,-8,19,-7],'#ea9206',1.3)
 for(let i=0;i<4;i++)stroke(c,[6+i*1.9,9+i,3+i*2,13+i],'#a55400',1.15)
 stroke(c,[...p,p[0],p[1]],ink,2.6)
 for(const k of [-1,1])oval(c,5*k,.5,1.8,2.7,ink,null)
 sparkle(c,18,-19,5.6+Math.sin(t/260)*2,paper,'#b96500',.18)
 sparkle(c,-20,11,4.7-Math.sin(t/260)*2,gold,'#ab5c12',-.1)
}
function shadow(c,w,h,y){
 oval(c,0,y,w,h,'#4d3a2830',null)
 for(let i=-3;i<=3;i++){
  const x=i*w*.22
  stroke(c,[x,y-h*.62,x-h*1.2,y+h*.82],'#44291d53',1.2)
 }
}
// Dry pencil marks on the blank margins. Cache static crosshatching so the
// forest, foreground and distant hills are composited in a single draw.
function make(w,h,k,paint){
 const cel=document.createElement('canvas')
 cel.width=w*k;cel.height=h*k
 const c=cel.getContext('2d')
 c.scale(k,k);c.imageSmoothingQuality='medium';c.lineCap=c.lineJoin='round';paint(c)
 return cel
}
let mapSheet
export function landscape(c,s,up){
 const biome=['keep','pass'].includes(s.node)?1:['mire','marsh','ford','abbey'].includes(s.node)?2:0
 const id=biome+'-'+up
 if(!mapSheet||mapSheet.id!==id){
  const w=up?580:1200,h=up?1200:580
  mapSheet={id,cel:make(1200,580,1.5,g=>{
   if(up){g.translate(1200,0);g.rotate(up)}
   const rnd=randFrom(42+biome)
   const tint=biome===1?'#864847':biome===2?'#297c7c':'#637834'
   const grass=biome===1?'#788448':'#679240'
   const mountain=biome===1?'#5c5489':'#52869d'
   // Small shaded cloud studies, like the drawings above the spires.
   for(const side of [.235,.712]){
    at(g,w*side,31,.008,(up?.52:.77)*(side>.5?.83:1),()=>{
     curve(g,'M-64 3Q-62 -9 -47 -10Q-46 -22 -29 -18C-12 -48 22 -34 23 -16Q40 -24 46 -10Q61 -10 67 3L41 2Q27 9 12 3Q-9 11 -25 3Z',mountain+'82',2,'#f1ecff38')
     curve(g,'M-28 -15Q-19 -27 -8 -23 M15 -11Q24 -19 35 -13 M-43 -6Q-40 -13 -31 -12',mountain+'66',1.3)
     for(let j=-49;j<54;j+=5){
      const h=6+8*Math.cos(j*.13)
      stroke(g,[j,1,j+h,-h],mountain+'50',1.5)
     }
    })
   }
   for(let i=0;i<84;i++){
    const x=rnd()*w,y=rnd()*h
    if(i%2===0)oval(g,x,y,.6+rnd(),.6+rnd(),tint+'6d',null)
    else at(g,x,y,rnd()*.36-.18,.45+rnd()*.5,()=>{
     stroke(g,[-9,-4,-3,1,-2,-9,2,0,7,-6],grass+'74',1.55)
     stroke(g,[-8,4,0,3,6,4],grass+'55',1)
     if(i%7===0)oval(g,2,-4,2,2,gold,tint+'93',1)
    })
   }
   // Hills and pines sketched beyond the edge of the field.
   for(const [cx,m] of [[.04,1],[.48,.84],[.96,-1]]){
    at(g,w*cx,18,.01,Math.abs(m)*(up?.62:1),()=>{
     g.scale(Math.sign(m),1)
     for(let i=0;i<4;i++){
      const x=-96+i*50,y=21+rnd()*9,r=i===1?45:19+rnd()*24
      at(g,x,y,0,r/45,()=>{
       const polygon=[-36,-3,-21,-18,-3,-43,9,-27,13,-20,20,-18,38,1]
       stroke(g,polygon,mountain+'6b',1.7)
       stroke(g,[-28,-10,-20,-19,-3,-41,9,-26,21,-16,32,-4],mountain+'50',.9)
       stroke(g,[-4,-40,9,-24,11,-20,20,-16,34,-1,3,0,-6,-12,-1,-23],null,0,mountain+'1e')
       for(let j=0;j<6;j++){
        const xx=1+j*3,yy=-32+j*4
        stroke(g,[xx,yy,xx-5,yy+10],mountain+'66',1.4)
       }
       stroke(g,[-19,-20,-8,-28,-5,-21,1,-29,8,-23],mountain+'7e',1.2)
       stroke(g,[-48,2,-35,-1,-20,3,7,-1,48,3],grass+'68',1.3)
      })
     }
     for(let j=0;j<9;j++){
      at(g,-96+j*21+rnd()*11,30+rnd()*12,rnd()*.27-.135,rnd()*.5+.4,()=>{
       stroke(g,[0,0,0,-35],tint+'88',1.6)
       for(let b=0;b<4;b++)stroke(g,[-6-b,-21+6*b,0,-32+6*b,5+b,-23+6*b],grass+'ba',2)
      })
     }
     stroke(g,[30,9,35,7,39,10,43,6,49,6],mountain+'aa',1.7)
     stroke(g,[50,-3,54,-4,58,-2,60,-6,66,-7],mountain+'90',1.4)
    })
   }
   // Tiny flowering bindweed in the outer corners, away from the targets.
   for(const edge of [0,1]){
    at(g,edge?w:0,h,0,1,()=>{
     g.scale(edge?-1:1,1)
     for(const num of [0,1]){
      g.save()
      if(num){g.scale(1,-1);g.rotate(pi/2)}
      const color=biome===1?'#69674d':'#4c8050'
      curve(g,'M0 -2 Q29 -35 67 -22 T166 -7 Q178 -10 192 -4',color+'be',2)
      curve(g,'M6 -1 Q32 -30 77 -18 T116 -9',color+'9e',1)
      for(let j=0;j<13;j++){
       const x=8+j*13,y=-6-14*Math.sin(clip(x/125)*pi)
       at(g,x,y,rnd()*.6-.5,.8+rnd()*.5,()=>{
        const k=j%2?1:-1
        stroke(g,[0,0,-4,-8*k,2,-14*k,5,-6*k],color+'b0',1.2,grass+'4b')
        stroke(g,[0,1,2,-10*k],color+'95',1.1)
        if(j===4||j===10)sparkle(g,0,0,6,j===4?gold:'#f8815d',color,.2,5)
       })
      }
      g.restore()
     }
    })
   }
  })}
 }
 c.drawImage(mapSheet.cel,0,0,1200,580)
}

function standard(c,owner,tm,tape=false,under=false,raised=false){
 const neutral=owner==null
 const hot=neutral?'#ffba16':colors[owner],dark=neutral?'#c15b05':owner?'#143d94':'#93142b'
 const edge=neutral?'#9e6014':hot
 const waving=Math.sin(tm/207),f=3*waving
 if(under){
  plume(c,0,2,64,hot+'65')
  oval(c,0,2,39,39,hot+'13',edge,2.5)
  dash(c,45,edge,2.1,-tm/80)
 }
 shadow(c,21,5,31)
 // A rider can finish on top of the peg. Lift the fabric above their
 // helmet while leaving the foot of the pole and the claim ring in place.
 if(raised){
  stroke(c,[-14,30,-17,-14],ink,6.8)
  stroke(c,[-14,30,-17,-14],'#b47337',3.8)
 }
 at(c,raised?-17:-14,raised?-12:30,-.07,1,()=>{
  stroke(c,[0,0,0,-75],ink,6.8);stroke(c,[0,0,0,-75],'#b47337',3.8)
  stroke(c,[-.5,-8,-1,-64],'#ffd96a',1.25)
  stroke(c,[0,-84,6,-74,0,-69,-5,-74],ink,1.9,gold)
  curve(c,'M-2 -70 Q-16 -75 -20 -61 Q-12 -67 -4 -64 Q-15 -59 -7 -49 L0 -63Z',ink,1.7,hot)
  const p='M0 -69 Q12 '+(-75-f)+' 28 -67 Q42 '+(-60+f)+' 58 '+(-60+f)+' Q48 '+(-55+f)+' 40 -50 L51 '+(-44+f)+' Q39 '+(-42+f)+' 28 -44 Q12 -48 0 -37Z'
  curve(c,p,ink,2.6,hot)
  curve(c,'M4 -43 Q16 -50 29 -48 Q37 -46 47 '+(-46+f),dark,3.5)
  curve(c,'M3 -66 Q14 '+(-72-f)+' 27 -64 Q42 '+(-57+f)+' 50 '+(-59+f),paper,1.4)
  for(let i=0;i<4;i++)stroke(c,[28+i*3,-53,25+i*3,-47],dark,1)
  sparkle(c,16,-56,11,neutral?paper:gold,ink,.09,5)
  stroke(c,[1,-35,-1,-70],ink,1.3)
  if(tape){
   const strip=[-14,-8,22,-13,21,-9,24,-6,23,-4,25,-1,23,2,-12,7,-14,5,-12,2,-15,0]
   stroke(c,strip,'#bd914c',1.1,'#ffe08ae5')
   for(let i=0;i<6;i++)stroke(c,[-10+i*5,3-i*.7,-6+i*5,-3-i*.7],'#bea058aa',1.3)
  }
 })
}
export function bannerIcon(c){
 standard(c,null,0,true)
}
export function fieldBanner(c,s,ui,up,t){
 if(!s.banner)return
 const editing=ui.edit
 if(editing?.mode==='paste'){
  for(const [i,spot] of (s.bannerSpots||[]).entries()){
   const on=Math.hypot(spot.x-editing.p.x,spot.y-editing.p.y)<10
   at(c,spot.x,spot.y,up,1,()=>{
    oval(c,0,0,48,48,on?'#ffdb4d76':'#fffef7e0',on?aqua:ink,3)
    dash(c,55,on?aqua:ink,3)
    if(on)standard(c,null,0,true)
    else{c.globalAlpha=.3;standard(c,null,0,true);c.globalAlpha=1}
    oval(c,36,-39,18,18,on?aqua:ink,paper,2.5)
    hand(c,36,-40,''+(i+1),25,paper)
   })
  }
  return
 }
 const {x,y,team,tape}=s.banner
 at(c,x,y,up,1,()=>{
  const hover=!!ui.preview?.banner,cut=editing?.mode==='cut'
  if(hover||cut){
   oval(c,0,0,51,51,'#ffce3739','#edab13',4)
   dash(c,58,cut?ink:colors[s.team],3,-t/90)
  }
  const taken=!cut&&s.ships.some(p=>!p.foot&&Math.hypot(p.x-x,p.y-y)<48)
  standard(c,team,t,tape,true,taken)
 })
}
// The actual pool edge is the collision ellipse. Ripples are drawn inside
// that edge, so there is no ambiguity about the dry route around the bank.
function ford(c,pool,mire,t,warn){
 const {x,y,rx,ry}=pool
 const deep=mire?'#88503a':'#136a8e',pale=mire?'#ba6f42':'#44c8dc'
 at(c,x,y,0,1,()=>{
  if(warn){c.globalAlpha=.67;c.setLineDash([8,9])}
  const dye=c.createLinearGradient(0,-ry,0,ry)
  dye.addColorStop(0,pale+'ab');dye.addColorStop(1,deep+'8c')
  oval(c,0,0,rx,ry,warn?pale+'36':dye,deep,3)
  c.setLineDash([])
  if(!warn){
   c.save();c.clip()
   oval(c,-1,-5,rx-6,ry-5,null,paper+'94',3)
   const a=randFrom(771)
   for(let i=0;i<24;i++){
    const u=(i+1)/25
    at(c,(a()-.5)*rx*1.6+Math.sin(t*.002+i)*4,(u-.5)*ry*1.9,a()*.12-.05,a()*.65+.52,()=>{
     if(mire){
      const v=(t*.00065+i*.31)%1
      oval(c,0,0,3+v*7,2+v*4,'#b87849a4',deep+'bd',1.7)
      curve(c,'M-3 -1L-1 -2L1 -2',paper+'ba',2)
     }else{
      curve(c,'M-26 0 Q-18 7 -9 0 Q3 7 12 0Q22 6 32 0',i%3?paper+'da':deep+'90',2.1)
      stroke(c,[-14,7,7,7],deep+'88',1.4)
     }
    })
   }
   c.restore()
  }
  for(const a of [.6,1.06,1.96,3.45,4.2,5.72]){
   at(c,rx*Math.cos(a),ry*Math.sin(a),a===1.06?.12:-.16,.87,()=>{
    stroke(c,[-6,2,-15,-16,-4,-7,-3,-28,1,-9,10,-18,5,1],ink,1.4,'#81aa40')
    oval(c,8,3,6,4,'#bda576',ink,1.4)
    stroke(c,[-11,7,9,7],deep,1.4)
   })
  }
 })
}
function arcane(c,gates,t,up,warn){
 for(const [j,g] of gates.entries())at(c,g.x,g.y,up,1,()=>{
  const color=j?'#3846cf':plum
  plume(c,0,-6,67,color+'84')
  if(warn){c.globalAlpha=.58;dash(c,45,plum,2.8,-t/70)}
  picture(c,'arch',0,-4,94,101)
  if(warn)return
  for(let i=0;i<3;i++){
   const angle=t*.0035*(j?-1:1)-i*2.09
   c.beginPath();c.ellipse(0,5,20,27,0,angle,angle+1.55);c.strokeStyle='#fff7f5cd';c.lineWidth=2.4;c.stroke()
  }
  for(let i=0;i<4;i++){
   const k=i*pi*.5+t*.00165
   sparkle(c,Math.cos(k)*42,Math.sin(k)*45,5+Math.sin(k+i)*2,paper,plum,.15)
  }
 })
}
function transfigure(c,s,t,up,warn){
 const {x,y,angle}=s.spell
 // The two armies travel opposite directions on the very same arrow.
 // Display the current rider's exit, including the exposed half of the shaft.
 const a=angle+(s.team?pi:0)
 at(c,x,y,0,1,()=>{
  plume(c,0,0,88,'#a743ff69')
  if(warn)c.globalAlpha=.58
  oval(c,0,0,45,45,'#dfb9ff83',plum,2.5)
  dash(c,50,plum,2,-t*.023)
  for(let i=0;i<6;i++){
   const rad=t*.001+i*tau/6
   sparkle(c,Math.cos(rad)*49,Math.sin(rad)*49,6+i%3,paper,plum,rad)
  }
  at(c,0,0,a,1,()=>{
   stroke(c,[-49,-9,12,-9,10,-23,59,0,10,24,12,9,-49,9,-39,0],paper,7,'#9a47e3')
   stroke(c,[-49,-9,12,-9,10,-23,59,0,10,24,12,9,-49,9,-39,0],ink,2.2,'#9135e3')
   stroke(c,[-36,-5,19,-5,16,-14,44,-1],'#f9caff',2.5)
   const pct=(t*.002)%1
   stroke(c,[pct*61-34,-4,pct*61-29,0,pct*61-34,4],paper,3.6)
  })
 })
 const side=s.team?1:-1
 const offset=s.banner?.y<y?67:-55
 at(c,x+side*(up?68:72),y+offset,up,.98,()=>{
  shadow(c,32,6,34)
  picture(c,'wizard',0,-6,85,105,side>0)
  sparkle(c,side<0?30:-30,-19,8+Math.sin(t*.004)*2,gold,plum)
 })
}
function saplings(c,s,up,t){
 for(const p of s.incoming||[])at(c,p.x,p.y,up,1,()=>{
  oval(c,0,0,p.r,p.r,'#f4c8613d',null)
  dash(c,p.r,'#ae532e',3,-t/85)
  curve(c,'M-2 16Q-1 -7 -5 -10M0 2L8 -9',ink,3)
  curve(c,'M-2 -3 Q-21 -4 -24 -21Q-3 -23 -2 -3Z',ink,2.1,'#96bf49')
  curve(c,'M4 -3 Q6 -20 22 -21Q20 -8 4 -3Z',ink,2.1,'#7eaf40')
  stroke(c,[-11,17,0,14,12,18],'#86472c',3)
  stroke(c,[-16,22,1,20,9,23],'#ce9e68',2)
 })
}
function warnBreath(c,from,to,t){
 const dist=Math.hypot(to.x-from.x,to.y-from.y)
 const angle=Math.atan2(to.y-from.y,to.x-from.x)
 at(c,from.x,from.y,angle,1,()=>{
  // Round caps match the closest-point test on the breath segment.
  const p=Math.sin(t/140)
  stroke(c,[0,0,dist,0],'#fa612a39',90)
  c.save();c.setLineDash([12,8]);c.lineDashOffset=-t/48
  c.beginPath();c.moveTo(0,-45);c.lineTo(dist,-45)
  c.arc(dist,0,45,-pi/2,pi/2);c.lineTo(0,45);c.arc(0,0,45,pi/2,1.5*pi)
  c.strokeStyle='#be3823';c.lineWidth=2.9;c.stroke();c.restore()
  for(let i=54;i<dist-49;i+=62){
   const x=i+p*3
   stroke(c,[x-7,-14,x+8,0,x-7,14,x-3,0],'#b72c17',1.8,'#ff9f29')
  }
 })
}
export function air(c,s,sky,t,up,gates,preview){
 if(s.flame&&s.mouth&&s.bells?.[s.flame.index])warnBreath(c,s.mouth,s.bells[s.flame.index],t)
 if(preview?.bell!=null&&s.mouth&&s.bells?.[preview.bell]){
  c.save();c.globalAlpha=.45
  warnBreath(c,s.mouth,s.bells[preview.bell],t)
  c.restore()
 }
 if(!sky)return
 if(sky.kind==='roots')saplings(c,s,up,t)
 if(sky.kind==='spell'&&s.spell)transfigure(c,s,t,up,sky.warn)
 if(sky.kind==='arch')arcane(c,gates,t,up,sky.warn)
 if(['bog','mire'].includes(sky.kind)&&s.pool)ford(c,s.pool,sky.kind==='mire',t,sky.warn)
}
function barrier(c){
 for(let i=-1;i<=1;i++){
  at(c,i*23,0,i*.08,1,()=>{
   stroke(c,[-10,36,-10,-24,-1,-38,10,-23,10,34],ink,2.3,'#b2753e')
   stroke(c,[-8,-20,-1,-31,6,-21],'#ffc66a',2.6)
   stroke(c,[-5,-17,-4,32],'#704329',1.4)
   stroke(c,[4,-9,3,30],'#95532b',2)
  })
 }
 for(const y of [-11,14]){
  stroke(c,[-41,y-7,39,y-5,40,y+6,-40,y+7],ink,2.1,'#e7aa57')
  stroke(c,[-35,y-3,30,y-2],paper,1.3)
  for(const x of [-23,0,23])oval(c,x,y,2,2,ink,null)
 }
}
export function grove(c,r,up,t,fx){
 if(r.erased)return true
 const g=fx?.find(f=>f.type==='sprout'&&f.x===r.x&&f.y===r.y)
 const phase=g?clip((t-g.time)/445):1
 const scale=1-Math.pow(1-phase,2)*Math.cos(phase*6)
 let ok=true
 at(c,r.x,r.y,up,r.r/48*scale,()=>{
  if(r.kind==='fence')return barrier(c)
  shadow(c,45,7,39)
  // Ground hatching marks the round hit area without enclosing the grove in a token.
  c.save();c.beginPath();c.arc(0,0,47,.19,pi-.23)
  c.strokeStyle='#819048';c.lineWidth=1.6;c.stroke();c.restore()
  ok=picture(c,'tree',0,-6,110,120,r.seed%3===0)
 })
 return ok
}
function picture(c,name,x,y,w,h,flip=false){
 if(!flip)return sprite(c,name,x,y,w,h)
 c.save();c.translate(x,y);c.scale(-1,1)
 const ok=sprite(c,name,0,0,w,h)
 c.restore()
 return ok
}
export function character(c,team,angle,up,t,walking,idx,returned){
 let ok
 const heading=Math.cos(angle-up)
 const flip=team?heading>.1:heading<-.1
 const bob=walking?Math.abs(Math.sin(t*.031))*6:Math.sin(t/430+idx)*.9
 const tilt=walking?Math.cos(t*.061)*.06:Math.sin(t*.0024+idx)*.014
 at(c,0,0,up,1,()=>{
  if(returned&&!walking){
   plume(c,0,6,55,'#ffd95676')
   for(let i=0;i<3;i++){
    const a=pi*(1.15+i*.32)
    sparkle(c,46*Math.cos(a),46*Math.sin(a),5+2*Math.cos(t*.009+i),gold,ink,i*.4)
   }
  }
  shadow(c,walking?32:29,5,31)
  at(c,0,-3-bob,tilt,1,()=>{ok=picture(c,team?'blue':'red',0,0,88,83,flip)})
 })
 return ok
}
export function gallopDust(c,sim,f,up){
 const p=sim.path[f.at]
 for(let j=0;j<6;j++){
  const i=f.at-12-j*6
  if(i<0)break
  const a=sim.path[i],b=sim.path[i+1]
  if(!b||a.jump||b.jump)continue
  const dir=Math.atan2(b.y-a.y,b.x-a.x)
  const x=a.x+Math.cos(up+pi/2)*22,y=a.y+Math.sin(up+pi/2)*22
  c.save();c.globalAlpha*=.85-j*.12
  at(c,x,y,dir,1,()=>{
   const u=j%2===0?5:-4
   oval(c,0,u,9-j*.8,6-j*.5,'#e7c99a','#93552f',1.2)
   stroke(c,[-11,u-6,12,u-8],paper,2.9)
   stroke(c,[-11,u-5,10,u-8],ink,1.1)
  })
  c.restore()
 }
 const b=sim.path[Math.max(0,f.at-4)]
 at(c,p.x,p.y,Math.atan2(p.y-b.y,p.x-b.x),1,()=>{
  for(const [x,y,w] of [[-57,-22,28],[-46,2,40],[-52,18,21]]){
   stroke(c,[x,y,x-w,y+.4],paper,3)
   stroke(c,[x,y,x-w,y+.4],ink,1.35)
  }
 })
}
export function captive(c,t){
 plume(c,0,0,50,'#ffc6418d')
 shadow(c,31,5,34)
 const ok=picture(c,'cage',0,-3,77,80)
 if(ok&&t)sparkle(c,13,16,3+Math.max(0,Math.sin(t/190))*4,paper,'#c07516')
 return ok
}
function chain(c,x,y,a,len,heat){
 const n=Math.round(len/9)
 at(c,x,y,a,1,()=>{
  for(let j=0;j<n;j++){
   const xx=5+j*9,yy=0
   oval(c,xx,yy,7,j%2?2:4,null,ink,4.8)
   oval(c,xx,yy,7,j%2?2:4,null,heat?'#ffc745':'#b2bbc6',1.9)
  }
 })
}
function padlock(c,x,y,k){
 at(c,x,y,0,k,()=>{
  curve(c,'M-11 0V-14C-11 -28 11 -28 11 -14V0',ink,8)
  curve(c,'M-11 0V-14C-11 -28 11 -28 11 -14V0',paper,3.5)
  stroke(c,[-18,-7,18,-7,18,18,-18,18],ink,3,gold)
  stroke(c,[-16,14,14,14,14,-4],'#d38310',4)
  oval(c,0,1,4,4,ink,null)
  stroke(c,[0,0,-2,10,2,10],ink,2,ink)
 })
}
function gate(c,s,t,burstAge,burning){
 const active=s.bells.map((b,i)=>!b.burnt||(burstAge<290&&i===burning))
 const open=s.bells.every(b=>b.burnt)
 const u=open?clip((burstAge-220)/390):0
 if(!open||u<1){
  c.save();c.globalAlpha*=1-u
  for(const [i,v] of active.entries()){
   if(v)chain(c,i===0?-36:36,13,i===0?.68:pi-.68,91,s.flame?.index===i)
  }
  padlock(c,0,37,1.03)
  c.restore()
 }
 if(u>0){
  curve(c,'M-25 76L-25 30Q-25 4 0 4Q25 4 25 30L25 76Z',ink,3,'#43253c')
  plume(c,0,51,43,'#ffe482b0')
  const yy=10+75*u
  stroke(c,[-25,74,25,74,30,yy,-30,yy],ink,2,'#bf6b24')
  for(let i=-2;i<=2;i++)stroke(c,[i*10,73,i*12,yy],'#ffcf7b',2)
  for(let i=0;i<3;i++){
   const y=63-i*15+(t*.028)%15
   stroke(c,[-12,y,0,y-8,12,y],aqua,6)
   stroke(c,[-12,y,0,y-8,12,y],paper,2.5)
  }
 }
}
// A permanent trophy on the central tower, between the red roof and
// the archway. Leave the two side banners clear for their damage marks.
function dragonCrest(c,t){
 const glint=Math.max(0,Math.cos(t/650-.4))**14
 if(!picture(c,'supply-eraser',0,-13,42,42))return
 if(glint>.015){
  c.save()
  c.globalAlpha*=glint
  sparkle(c,12,-27,6.5,paper,'#c7750d',.14)
  c.restore()
 }
}
export function fortress(c,s,i,t,fx,decorated=false){
 const strong=i===1&&s.bells?.length>1
 const damage=s.hits[1-i]-(i&&s.bells?s.bells.filter(b=>b.burnt).length:0)
 const elapsed=fx?.find(p=>p.type==='breath')
 const age=elapsed&&t?t-elapsed.time:900
 const target=i===1&&s.bells?.every(b=>b.burnt)
 c.save()
 if(target){
  plume(c,0,0,107,'#50decd82')
  dash(c,93,aqua,3,-t*.021)
 }
 shadow(c,72,9,72)
 // A shallow strip of blue pencil marks the moat under the drawbridge.
 for(const k of [-1,1])at(c,0,strong?66:63,0,1,()=>{
  c.scale(k,1)
  stroke(c,[33,-6,54,-2,76,4,83,9,60,16,33,17,39,10],null,0,'#2fbddd54')
  curve(c,'M42 12L64 10 M51 16L73 12 M70 9L86 6 M44 19L56 18 M75 4L82 2','#106b87',1.3)
  curve(c,'M43 8L60 7 M55 12L75 8 M38 16L45 14',paper,2.3)
  stroke(c,[62,4,58,-9,65,-4,67,-16,69,-6,76,-9,72,1],ink,1.3,'#90ba48')
  stroke(c,[72,6,76,-2,83,-4,87,4,79,6],ink,1.25,'#beb9aa')
 })
 const ok=picture(c,strong?'keep':i?'blueCastle':'redCastle',0,-6,strong?177:161,strong?177:161)
 if(ok){
  if(!i&&s.node&&decorated)dragonCrest(c,t)
  if(strong)gate(c,s,t,age,elapsed?.index)
  else if(i===1&&s.bells&&!target)padlock(c,0,34,.89)
  if(damage>0){
   for(let j=0;j<damage;j++){
    at(c,j?39:-43,j?-12:7,j?.4:-.25,.88,()=>{
     stroke(c,[-18,-3,-7,1,-5,-10,1,-4,16,-17,11,1,18,5,5,8,1,19,-5,8,-17,15],ink,1.6,'#612c22')
     stroke(c,[-18,13,-5,3,0,9,7,1,14,4],'#ffca44',3)
     const u=(t*.0007+j*.4)%1
     for(let l=0;l<3;l++){
      const v=(u+l*.333)%1
      c.save();c.globalAlpha*=1-v
      const x=5+Math.sin(3*v+t/430)*7
      oval(c,x,-5-v*66,6+v*10,5+v*10,'#a69c9a','#312637',1.5)
      stroke(c,[x-4,-10-v*66,x,-11-v*66],paper,1.3)
      c.restore()
     }
    })
   }
  }
  // Small hail of pencil ticks draws the eye to the newly exposed gate.
  if(target){
   for(const a of [-.8,0,.8])at(c,0,0,a,1,()=>stroke(c,[-89,0,-98,0],aqua,3))
  }
 }
 c.restore()
 return ok
}
const castleCache={}
export function fortressShell(team,boss){
 const key=boss?'keep':team?'blueCastle':'redCastle'
 if(castleCache[key])return castleCache[key]
 let ready=false
 const tex=make(210,210,2,g=>{ready=picture(g,key,105,99,boss?177:161,boss?177:161)})
 if(ready)castleCache[key]=tex
 return ready?tex:null
}
function bell(c,ringing,marked,burnt,t){
 if(burnt){
  oval(c,0,0,28,26,'#86533819','#996b4b',1.7)
  stroke(c,[-14,-1,-5,10,16,-12],paper,8)
  stroke(c,[-14,-1,-5,10,16,-12],aqua,5)
  return
 }
 const p=Math.sin(t*.016)
 plume(c,0,0,62,ringing?'#ff692caa':'#ffd53ea5')
 if(ringing||marked)dash(c,52,ringing?'#d43220':aqua,3.5,-t*.06)
 else dash(c,48,'#db9520',1.7,-t*.014)
 at(c,0,0,ringing?.13*p:.035*Math.sin(t*.004),1,()=>{
  shadow(c,33,5,36)
  if(!picture(c,'bell',0,-2,83,83)){
   oval(c,0,19,8,8,ink)
   curve(c,'M-29 14Q-22 12 -18 -7T0 -27Q15 -27 18 -6Q19 8 30 14Z',ink,3,gold)
  }
 })
 for(const k of [-1,1])at(c,0,0,0,1,()=>{
  c.scale(k,1)
  if(ringing){
   curve(c,'M32 -16 Q46 -5 35 11 M41 -23 Q57 -6 46 11','#b74129',4)
  }else sparkle(c,33,k*18,6+Math.sin(t*.003+k)*2,paper,'#d48311')
 })
}
export function targets(c,s,ui,up,t){
 for(const [i,b] of (s.bells||[]).entries())at(c,b.x,b.y,up,1,()=>{
  bell(c,s.flame?.index===i,ui.preview?.bell===i,b.burnt,t)
 })
}
function dragon(c,x,y,up,t,active,scale=1){
 const beat=Math.sin(t*.0033),step=Math.cos(t*.0042)
 at(c,x,y,up-.019*beat,scale,()=>{
  // Turn toward the center of the tall page. Keep the jaw fixed at the
  // simulated origin so the warning and breath begin at the same place.
  if(up)c.scale(-1,1)
  const wing=up?207:231
  const lift=active?1:4.1*step
  picture(c,'dragon',.176*wing,-.179*wing+lift,wing,wing)
  if(active){
   plume(c,0,lift,33,'#ff6233dd')
   for(let i=0;i<12;i++){
    const v=(t*.0018+.618*i)%1
    const xx=-v*23+Math.sin(t*.008+i)*11,yy=v*11-3+Math.cos(t*.006+i)*8
    oval(c,xx,yy,2.5*(1-v)+1,2.5*(1-v)+1,i%2?'#fff166':'#ff712b',null)
   }
  }else{
   const v=(t*.00067)%1
   if(v<.42){
    c.save();c.globalAlpha*=Math.sin(v/.42*pi)*.6
    curve(c,'M-4 0 Q-16 1 -19 -10 Q-28 -23 -31 -6','#615571',2);c.restore()
   }
  }
 })
}
export function dragonRoost(c,s,up,t,ui){
 if(!s.mouth||ui.finale||s.winner===0)return
 dragon(c,s.mouth.x,s.mouth.y,up,t,s.flame||ui.fx?.some(f=>f.type==='breath'))
}
export function breath(c,f,t){
 const u=clip((t-f.time)/720)
 if(!u||u===1)return
 const from=f.mouth,to=f.target
 if(!from||!to)return
 const d=Math.hypot(to.x-from.x,to.y-from.y)
 at(c,from.x,from.y,Math.atan2(to.y-from.y,to.x-from.x),1,()=>{
  const start=d*clip((u-.61)*3.3),end=d*clip(u*3.05)
  if(end<=start)return
  const hot=Math.min(1,u*8,(1-u)*5)
  c.globalAlpha*=hot
  const flare=(size,color,line,phase)=>{
   const edge=[]
   for(const k of [1,-1])for(let i=0;i<=26;i++){
    const h=k===1?i/26:1-i/26
    const x=start+(end-start)*h
    const r=.58+.2*Math.sin(t*.04-x*.08+phase*k)+.15*Math.sin(t*.072-x*.14)
    edge.push(x,k*(9+44*Math.sqrt(x/d))*size*r+4*Math.sin(x*.033-t*.026))
   }
   stroke(c,edge,line,1.9,color)
  }
  stroke(c,[start,0,end,0],'#ff912f5e',93)
  flare(1.12,'#ea4817','#86201d',1.4)
  flare(.78,'#ff9d12','#e95614',3)
  flare(.45,'#ffed32','#ffc837',6)
  flare(.24,'#fffef4',null,0)
  for(let i=0;i<24;i++){
   const x=start+((u*2.2+i*.49)%1)*(end-start)
   const y=(i%2?1:-1)*(17+x/d*36+Math.sin(i+u*10)*14)
   stroke(c,[x-13,y,x,y+3,x-4,y-1],i%3?'#ee5d12':'#d84819',1.5,'#ffd442')
  }
  if(u>.29){
   plume(c,d,0,88,'#ffa516ef')
   for(let i=0;i<17;i++){
    const a=i/17*tau,r=12+clip((u-.27)*1.45)*(60+26*Math.cos(i*4))
    at(c,d+r*Math.cos(a),r*Math.sin(a),a,1,()=>{
     stroke(c,[-17,0,4,-4,15,0,2,7],ink,1.6,i%4?'#ffe224':'#d57321')
    })
   }
  }
 })
}
export function flee(c,s,up,f,t){
 if(!s.mouth||f.reduced)return
 // Wounded pride only. The dragon coughs sparks and glides clear of the
 // collapsing gate as the focus returns to the full notebook.
 const dt=f.elapsed-f.boom
 const k=clip((dt+150)/1860)
 const x=s.mouth.x-92*k-1130*k*k
 const y=s.mouth.y+104*k-38*Math.sin(k*8.3)
 if(k<1)dragon(c,x,y,up,t,true,1+k*.19)
 if(k>0&&k<1)for(let j=0;j<11;j++){
  const u=clip(k*1.5-.075*j)
  if(u<=0||u>=1)continue
  const xx=x+u*635,yy=y+37*Math.sin(u*5+j)*u
  at(c,xx,yy,up+j*.2,1-u,()=>{
   sparkle(c,0,0,14,j%2?gold:paper,ink,k*5,5)
  })
 }
}
export function invitation(c,s,up,t){
 if(!s.banner||!s.captive)return
 if(!up){
  if(!s.kit?.includes('carbon'))hand(c,105,165,'Your castle',29,colors[0],-.07)
  hand(c,1092,165,'Hit 3×!',29,colors[1],.05)
  const x=s.captive.x
  hand(c,x,226,'Flick through!',31,colors[0],-.05)
  c.save();c.setLineDash([7,8]);c.lineDashOffset=-t/54
  stroke(c,[332,290,x-42,290],colors[0],3.3)
  if(s.banner.y===290)stroke(c,[x+44,290,s.banner.x-53,290],colors[0],3.3)
  c.restore()
  const e=s.banner.y===290?s.banner.x-55:x-42
  stroke(c,[e-13,280,e,290,e-13,300],colors[0],3.4)
 }else{
  at(c,324,178,up,1,()=>{
   hand(c,0,0,'Flick!',36,colors[0],-.12)
   curve(c,'M37 5 Q64 -7 76 -50 M60 -40L76 -50L83 -34',colors[0],3)
  })
 }
}
