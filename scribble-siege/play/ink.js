import * as T from './armory.js'
import {platePreview} from './ordnance.js'
export {tankEffects} from './armory.js'
import * as K from './chivalry.js'
import {sprite} from './atlas.js'
import {isLand,isKnight,isTank,raceOf,landPages,worlds} from './worlds.js'
import {wormholes} from './wormholes.js'
import {hole} from './gravity.js'
import {focusBlast,drawBlast,wreck} from './blast.js'
import {forecast,milk,well,gates,guns,transform,pages} from './campaign.js'
import {W,H,rocks,bases,pos,sign,name,d,clamp} from './physics.js'
const ink='#172844', graphite='#3d5063', paper='#fffdf6', yellow='#ffca36', azure='#aff2fa'
const paint=[
 {hot:'#e43e36',lit:'#ff7260',dark:'#aa2534',wash:'#ffcdc4',shade:'#f86a42'},
 {hot:'#266bd2',lit:'#5da6f9',dark:'#143d94',wash:'#cae2ff',shade:'#538de8'}
]
const TAU=2*Math.PI
let c
const rng=seed=>()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
function style(fill,stroke=ink,w=2.6){if(fill){c.fillStyle=fill;c.fill()}if(stroke&&w){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}}
function oval(x,y,rx,ry,fill=null,stroke=ink,w=2.6,rot=0){c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);style(fill,stroke,w)}
function poly(a,fill=null,stroke=ink,w=2.6){c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);if(fill)c.closePath();style(fill,stroke,w)}
function line(a,col=ink,w=2){poly(a,null,col,w)}
function shape(code,fill=null,stroke=ink,w=2.6){const p=new Path2D(code);if(fill){c.fillStyle=fill;c.fill(p)}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}}
function dot(x,y,r,col=ink){oval(x,y,r,r,col,null)}
function font(txt,x,y,size,color=ink,angle=0,align='center'){
 c.save();c.translate(x,y);c.rotate(angle);c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.font='700 '+size+'px Caveat, cursive';c.fillText(txt,0,0);c.restore()
}
function local(x,y,rotation,scale,f){c.save();c.translate(x,y);c.rotate(rotation);c.scale(scale,scale);f();c.restore()}
function rough(x,y,r,aspect,color,w=2,seed=7,start=0,end=TAU){
 const rand=rng(seed)
 c.beginPath()
 for(let i=0;i<=60;i++){
  const a=start+(end-start)*i/60, rad=r+Math.sin(a*3)*r*.024+rand()*.98
  c.lineTo(x+Math.cos(a)*rad,y+Math.sin(a)*rad*aspect)
 }
 style(null,color,w)
}
function hatch(x,y,w,h,spacing=5,color=ink,lw=1.2){for(let a=x;a<x+w;a+=spacing)line([a,y,a-h*.53,y+h],color,lw)}
function make(size,fn){
 const canvas=document.createElement('canvas'),old=c
 canvas.width=canvas.height=size*2
 c=canvas.getContext('2d')
 c.scale(2,2);c.translate(size/2,size/2)
 c.lineJoin='round';c.lineCap='round'
 fn();c=old
 return canvas
}
function stamp(s,x=0,y=0){c.drawImage(s,x-s.width/4,y-s.height/4,s.width/2,s.height/2)}
function jet(team){
 const a=paint[team]
 // swept triangular paper wings, folded flaps and a raised glass canopy
 poly([-27,-10,-35,-31,21,-9,41,0,21,9,-36,31,-26,8],paper,paper,7)
 poly([-25,-10,-33,-30,22,-8,39,0,19,10,-35,31,-26,9],a.hot,ink,3.1)
 poly([-28,23,-7,12,17,7,-32,28],a.dark,null)
 poly([-28,-25,12,-9,-21,-14],a.lit,null)
 line([-27,-24,-6,-15],paper,2.4)
 line([-18,-23,-15,-12,-22,-9],ink,1.8)
 line([-18,23,-14,11,-25,8],ink,1.8)
 line([-8,-17,-4,-8],paper,4)
 line([-9,18,-4,9],paper,4)
 hatch(-17,14,10,5,3.1,a.dark,1.2)
 poly([-30,-8,-22,-9,-21,9,-31,9],a.dark,ink,2.5)
 line([-28,-5,-28,5],paper,1.7)
 shape('M-22 -8 Q-4 -15 21 -7 L41 0 Q10 13 -22 9 Z',a.hot,ink,2.9)
 shape('M-18 4 Q3 10 34 1 Q10 10 -19 8Z',a.dark,null)
 shape('M-4 -8 Q9 -12 20 -3 L20 0 Q1 4 -7 -1 Z',azure,ink,2.3)
 line([2,-6,5,-4,6,-2],paper,2.6)
 line([27,-4,25,5],ink,2.2)
 poly([-11,0,-30,-4,-22,1,-29,5],a.lit,ink,2)
 line([1,5,12,4],a.wash,1.5)
 dot(-20,-17,1.4,paper)
}
function ufo(t){
 const a=paint[t]
 // landing gear
 for(const z of [-1,1]){
  c.save();c.scale(z,1)
  line([21,22,30,35],ink,4.8)
  oval(31,36,8,3.8,a.hot,ink,2.55,-.15);c.restore()
 }
 oval(0,16,41,14,a.dark,ink,3.4)
 oval(0,24,18,6,yellow,ink,2.3)
 shape('M-62 3 Q-51 -12 2 -13 Q41 -13 61 2 C66 24 -46 35 -62 3Z',a.hot,ink,3.4)
 shape('M-61 4 Q-6 -9 61 2 Q53 17 -1 18 Q-50 16 -61 4Z',a.dark,null)
 oval(0,1,61,14,a.lit,ink,3.2,-.01)
 shape('M-34 -2 C-34 -60 30 -60 35 -2 Q3 12 -34 -2 Z',azure,ink,3.5)
 shape('M-29 -10 Q-10 -5 8 -19 Q21 -26 23 -35 Q31 -25 33 -3 Q2 7 -30 -3Z','#60b4d0',null)
 shape('M-14 -2Q-19 -15 -7 -22Q5 -28 15 -17Q19 -12 16 -1Z',a.hot,ink,2.4)
 oval(5,-13,13,7,ink,ink,1.8,.025)
 oval(0,-13,1.9,3,paper,null);oval(9,-13,1.9,3,paper,null)
 shape('M-25 -21 Q-19 -35 -5 -36',null,paper,4.3)
 dot(-27,-14,2.1,paper)
 line([0,-43,1,-53],ink,2.8)
 dot(1,-54,5.9,ink);dot(1,-54,3.5,a.hot)
 shape('M-38 -4Q-5 4 39 -4 L38 2 Q-1 11 -40 1Z',a.hot,ink,2.75)
 shape('M-55 2Q-6 22 55 2',null,paper,2.3)
 for(let i=0;i<7;i++){
  const x=(i-3)*15,y=18-(x*x*.0037)
  oval(x,y,4.4,3.4,i%2?paper:yellow,ink,1.9,-x/160)
 }
 line([-27,32,-35,42],ink,1.5)
 line([20,-33,22,-22],paper,1.8)
 line([27,-21,28,-13],paper,1.5)
}
function stone({r,seed}){
 const rand=rng(seed),n=13,pts=[]
 c.scale(r/73,r/73)
 for(let i=0;i<n;i++){
  const a=i/n*TAU+rand()*.22,R=65+rand()*12
  pts.push([Math.cos(a)*R,Math.sin(a)*R])
 }
 poly(pts.flat(),'#ebe8de',graphite,3.6)
 c.save();c.clip()
 for(let i=0;i<n;i++){
   const p=pts[i],q=pts[(i+1)%n],a=pts[(i+2)%n]
   const f=.67+rand()*.25
   poly([...p,...q,a[0]*.68,a[1]*.68,q[0]*f,q[1]*f],i<6||i>11?'#a2acb0':'#fffdf3',null)
 }
 shape('M-75 11Q-32 66 22 35T50 -65L95 -40L80 70L-20 87Z','#97a2aa',null)
 shape('M-72 -22L-18 -52L28 -47L6 -66L-43 -70Z','#fffdf6',null)
 for(let i=0;i<190;i++){
  const x=170*rand()-85,y=170*rand()-85
  if(x*x+y*y<2000&&rand()>.22)continue
  const len=(y+x>15?17:7)*rand()+1
  line([x,y,x-len*.74,y+len],(x+y>25?'#40506ab0':'#4b576747'),.7+rand()*.85)
 }
 for(let i=0;i<n;i++){
   const p=pts[i],q=pts[(i+1)%n]
   line([p[0]+1,p[1]-1,q[0]-.9,q[1]-1.7],graphite,1)
   if(i%3===0)line([...p,p[0]*.81,p[1]*.7,p[0]*.67+1,p[1]*.71],graphite,1.65)
 }
 const pits=[[-24,-22,17],[25,-10,10],[-3,26,12],[19,-38,5],[-41,8,6]]
 for(const [x,y,r] of pits){
  local(x+rand()*8-4,y+rand()*9-4,rand()-.65,1,()=>{
   oval(0,0,r,r*.75,'#fdfcf0',null)
   oval(0,-2,r,r*.71,'#8c9aa3',graphite,2.25)
   oval(2,0,r*.78,r*.48,'#c9cdd0',null)
   hatch(-r*.47,-r*.66,r*.73,r*.5,3,graphite,1.2)
  })
 }
 for(let j=0;j<25;j++){
   const x=rand()*103-50,y=rand()*103-50
   if(Math.hypot(x,y)>43)dot(x,y,rand()*1.6+.5,graphite)
 }
 c.restore();poly(pts.flat(),null,graphite,3.3)
 for(let j=0;j<4;j++){
   const a=rand()*TAU,x=Math.sin(a)*85,y=Math.cos(a)*85
   poly([x,y-3,x+4,y-2,x+3,y+3,x-3,y+1],'#a7b4bb',graphite,1.7)
 }
}
function star(){
 const pts=[]
 for(let i=0;i<10;i++){
  const a=i*Math.PI/5-Math.PI/2,r=i%2===0?28:14
  pts.push(Math.cos(a)*r,Math.sin(a)*r)
 }
 poly(pts,paper,paper,8);poly(pts,yellow,ink,3.25)
 poly([-23,-7,-6,1,-13,17,0,8,13,16,8,2,21,-7,9,6,12,18,0,13,-14,21,-11,5],'#ee9315',null)
 line([-14,-6,-5,-7,0,-19],paper,3.1)
 dot(-5,1,1.9);dot(5,1,1.9)
}
const jets=[0,1].map(t=>make(98,()=>jet(t))), saucers=[0,1].map(t=>make(148,()=>ufo(t))),prize=make(80,star)
const stones=rocks.map(r=>make(210,()=>stone(r)))
const scratch=document.createElement('canvas');scratch.width=scratch.height=420
const rockCache=new Map()
function asteroid(r,i,cuts,up=0){
 if(r.erased)return
 if(r.kind)return local(r.x,r.y,up+(r.angle||0),r.r/52,()=>stamp(terrain(r)))
 const k=r.seed+'-'+r.r+'-'+(r.angle||0)
 if(!rockCache.has(k))rockCache.set(k,make(210,()=>{c.rotate(r.angle||0);stone(r)}))
 let pic=rockCache.get(k)
 if(cuts.length){
   const g=scratch.getContext('2d')
   g.setTransform(1,0,0,1,0,0)
   g.clearRect(0,0,420,420);g.drawImage(pic,0,0)
   g.save();g.translate(210,210);g.scale(2,2);g.globalCompositeOperation='source-atop'
   for(const cut of cuts){g.beginPath();g.arc(cut.x-r.x,cut.y-r.y,17.6+1.32*Math.sin(cut.x+cut.y),0,TAU);g.fillStyle='#455467';g.fill()}
   g.globalCompositeOperation='destination-out'
   for(const cut of cuts){g.beginPath();g.arc(cut.x-r.x,cut.y-r.y,15+1.32*Math.sin(cut.x+cut.y),0,TAU);g.fill()}
   g.restore();pic=scratch
 }
 stamp(pic,r.x,r.y)
}
export function helpSketch(canvas,what,chapter='space',race='human'){
 c=canvas.getContext('2d')
 canvas.height=150;canvas.width=164;c.translate(82,75);c.lineCap='round';c.lineJoin='round'
 if(chapter==='tanks'){
   c.imageSmoothingQuality='medium'
   const id={move:'redScout',shoot:'redHeavy',armor:'bomb',base:'redBunker'}[what]
   if(sprite(c,id,0,0,148,143))return
 }
 if(chapter==='knights'){
   c.imageSmoothingQuality='medium'
   if(what==='armor'){c.scale(1.95,1.95);K.prize(c,0);return}
   if(what==='shoot'&&sprite(c,'red',-34,-5,93,93)){
    sprite(c,'blue',36,12,93,93);return
   }
   if(what==='base'&&sprite(c,'blueCastle',10,1,130,130)){
    sprite(c,'flag',-44,27,77,77);return
   }
   if(what==='move'&&sprite(c,'red',0,0,141,139))return
 }
 if(chapter!=='space'&&what!=='armor'){
   if(what==='base')stamp(building(chapter,1,false))
   else local(0,0,-.07,1.48,()=>stamp(what==='move'?pieceArt(chapter,0):chapter==='knights'?pieceArt('foot',1):pieceArt('heavy',1)))
   return
 }
 if(what==='move'){c.scale(1.45,1.45);c.rotate(-.32);stamp(shipArt(race,0))}
 if(what==='shoot'){c.scale(.8,.8);stamp(stones[0]);line([-94,27,92,-18],'#e63c32',8);dot(92,-18,9,yellow)}
 if(what==='base'){stamp(saucers[1])}
 if(what==='armor'){c.scale(2.15,2.15);stamp(prize)}
}
const dust=make(W+10,()=>{
 const rand=rng(542)
 c.translate(-W/2,-H/2)
 for(let i=0;i<97;i++){
   const x=rand()*W,y=rand()*H
   const col=i%4===0?'#b59b68':'#7889a2'
   if(i%9===0){const arm=3+rand()*3;local(x,y,rand()*.4,1,()=>{line([0,-arm,0,arm],col,1.55);line([-arm,.1,arm,0],col,1.55)})}
   else dot(x,y,.56+rand()*1.55,col)
 }
 const pen='#596f89'
 for(const [x,y,r] of [[114,46,9],[1093,514,8],[950,95,6],[717,390,9],[306,488,10],[616,152,8],[73,456,7],[889,245,7],[1127,105,8],[223,222,5],[567,60,6]]){
    const pts=[]
    for(let i=0;i<10;i++){
     const a=i*Math.PI/5-1.88,R=i%2===0?r:r*.43
     pts.push(x+Math.cos(a)*R,y+Math.sin(a)*R)
    }pts.push(pts[0],pts[1]);line(pts,pen,1.7)
 }
 local(60,83,-.42,1,()=>{
  oval(0,0,25,25,null,pen,2.1)
  shape('M-24 -7C-84 3 -25 12 26 7Q70 1 24 -4M-24 -1C-73 4 64 7 24 -1',null,pen,2)
  shape('M-21 -13Q3 -17 18 -14 M-16 17L9 16M-15 -18L-6 -22',null,pen,1.6)
  hatch(10,11,12,8,3,pen,1.35)
 })
 local(1132,476,-.6,1,()=>{
  shape('M-3 -32C-33 -34 -43 2 -26 19Q-8 41 25 20Q-9 16 -3 -32Z',null,pen,2.4)
  hatch(-19,15,27,6,3,pen)
  oval(-22,-7,4,5,null,pen,1.6)
  dot(-14,10,2,pen);dot(-15,-16,1.6,pen)
 })
 for(const [x,y,ang] of [[900,533,-.42],[882,130,-.46],[310,56,-.46],[50,519,-.48]]){
   local(x,y,ang,1,()=>{
    shape('M-3 7Q-15 4 -8 -4Q-3 -9 5 -6L53 -10L36 -4L46 -2L14 4L23 5Z',null,pen,1.9)
    line([26,10,58,6],pen,1.4);line([-3,-2,4,-3],pen)
   })
 }
})
function badge(team,x,y,txt,deg) {
 const primary=paint[team]
 local(x,y,deg,1,()=>{
   font(txt,0,0,30,primary.dark)
   const k=team?-1:1
   c.scale(k,1)
   shape('M-14 14 Q-23 34 -40 43 L-50 46 M-43 33 L-51 46 L-36 51',null,primary.dark,2.4)
 })
}
function trail(trace,s,review){
 const {path:p,team,turn,shot}=trace
 if(p.length<2)return
 const age=s.turn-turn
 const highlighted=review&&turn===review
 c.save()
 c.globalAlpha=review?(highlighted?.96:.085):[.72,.44,.23,.15,.105][Math.min(4,Math.max(0,age))]
 const col=paint[team].hot
 if(!shot)c.setLineDash([7,8])
 strokeFlight(p,col,highlighted?4.3:shot?2.66:2.15)
 c.setLineDash([])
 const q=p.at(-1),pr=p.at(-2)
 const ang=Math.atan2(q.y-pr.y,q.x-pr.x)
 if(!shot){
  local(q.x,q.y,ang,1,()=>line([-15,-6,0,0,-15,6],col,3))
  oval(p[0].x,p[0].y,6,6,null,col,2.5)
 }else{
  local(q.x,q.y,ang,1,()=>{
   if(trace.hit){for(let a=0;a<7;a++)local(0,0,a*TAU/7,1,()=>line([5,0,13+a%2*6,0],col,2))}
   else line([-5,-5,5,5],col,2),line([5,-5,-5,5],col,2)
  })
 }
 c.restore()
}
function guide(sim,team,full=false,up=0){
 const {path:p,shooting,end}=sim
 const a=paint[team]
 c.save()
 const danger=sim.fallAt>=0,bonus=sim.sling>=0
 const L=danger?sim.fallAt:Math.min(p.length-1,full||bonus||sim.curved?999:shooting?104:sim.charge?102:999)
 const lane=danger?'#d41936':bonus?'#057471':a.hot
 const e=p[L],b=p[Math.max(0,L-3)]
 c.setLineDash([9,10])
 strokeFlight(p.slice(0,L+1),'#fffdf3db',6.7)
 strokeFlight(p.slice(0,L+1),lane,bonus?4.4:3.6)
 c.setLineDash([])
 if(bonus||danger)local(well.x,well.y,up,1,()=>{
   const txt=danger?shooting?'Shot lost!':'Ship lost!':'Slingshot!'
   oval(0,-122,up?99:80,up?27:23,paper,lane,3.5)
   font(txt,0,-124,up?40:32,lane,-.025)
   if(danger){
    rough(0,0,52,.98,'#ff244c',4.4)
    line([-14,-14,14,14],paper,6);line([14,-14,-14,14],paper,6)
   }
 })
 if(!shooting&&!danger){
  c.globalAlpha=.68
  oval(e.x,e.y,23,23,a.wash,a.hot,2.5)
  c.globalAlpha=1
 }
 local(e.x,e.y,Math.atan2(e.y-b.y,e.x-b.x),1,()=>poly([11,0,-12,-10,-7,0,-12,10],a.hot,a.dark,1.35))
 c.restore()
}
function burst(effect,tm,turn){
 const {x,y,type,team}=effect
 const age=tm-effect.time
 if(age<0||age>700)return
 const f=age/700,fade=1-f
 local(x,y,0,1,()=>{
   c.globalAlpha=fade
   const count=type==='hit'?15:7
   for(let i=0;i<count;i++){
    const a=(i*TAU/count+.08),r=(20+68*Math.sqrt(f))*(.52+(i*19)%7/10)
    local(r*Math.cos(a),r*Math.sin(a)+27*f*f,a+f*3,1,()=>{
      poly([7,0,-4,-4,-7,4],i%2?yellow:type==='stone'?graphite:paint[team].hot,ink,1.4)
    })
   }
   if(type!=='stone'){
    c.globalAlpha=Math.max(0,1-f*2)
    const pts=[]
    for(let i=0;i<26;i++){
     const a=i*TAU/26,r=(i%2?21:46)*(.6+f*2)
     pts.push(r*Math.cos(a),r*Math.sin(a))
    }
    poly(pts,yellow,ink,3)
   }
 })
}
// Filter the tiny silhouettes once, in two passes, to keep their outlines
// stable as an open wormhole expands or the board changes orientation.
const distant=new WeakMap()
function glimpse(sprite){
 if(!distant.has(sprite)){
   let small=sprite
   for(let k=0;k<2;k++){
     const tile=document.createElement('canvas')
     tile.width=tile.height=small.width/2
     tile.getContext('2d').drawImage(small,0,0,tile.width,tile.height)
     small=tile
   }
   distant.set(sprite,small)
 }
 c.drawImage(distant.get(sprite),-sprite.width/4,-sprite.height/4,sprite.width/2,sprite.height/2)
}
export function render(canvas,s,ui,t){
 const rect=canvas.getBoundingClientRect()
 const ratio=Math.min(2.5,devicePixelRatio||1)
 const w=Math.round(rect.width*ratio), h=Math.round(rect.height*ratio)
 if(!w||!h)return
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 c=canvas.getContext('2d')
 const rot=rect.width<rect.height
 // Stay in one physical play space when turning the notebook.
 const sx=(rot?h:w)/W,sy=(rot?w:h)/H
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h)
 c.save();c.lineCap='round';c.lineJoin='round'
 if(rot){c.translate(0,h);c.rotate(-Math.PI/2)}
 c.scale(sx,sy)
 const upright=rot?Math.PI/2:0
 const moment=ui.reduced?0:t, pulse=Math.sin(moment/305)
 const finale=ui.finale,tanks=isTank(s)
 if(tanks)s=T.framing(s,moment,ui.reduced||!!finale)
 const targets=s.citadel?[bases[0],s.citadel]:bases
 if(finale)focusBlast(c,finale,targets[finale.team])
 const flying=ui.fly, path=flying?.sim.path
 const liveShip=flying&&!flying.sim.shooting?flying.sim.id:null
 const opening=!flying&&!ui.preview&&!ui.review&&s.turn===1&&s.stage==='move'
 const invite=(!s.node||s.page===1)&&!ui.edit&&opening&&ui.selected===null&&(s.team===0||s.duo)
 const riders=isKnight(s)
 if(tanks)T.field(c,s,upright)
 else if(riders){c.imageSmoothingQuality='medium';K.landscape(c,s,upright)}
 else{c.save();c.globalAlpha=.59;c.drawImage(isLand(s)?meadowDust(s.world):dust,0,H/2-605,1210,1210);c.restore()}
 const progress=ui.reduced||ui.openAt==null?1:clamp((t-ui.openAt)/760,0,1)
 const sky=forecast(s)
 if(tanks)T.obstacles(c,s,moment,upright,ui)
 else if(riders)K.air(c,s,sky,moment,upright,gates,ui.preview)
 else if(sky?.kind==='portal'){
   const warp=!ui.reduced&&ui.fx.find(f=>f.type==='warp')
   // Draw the fleet beyond the opposite gate, without recursing into the board.
   wormholes(c,sky,moment,progress,warp,i=>{
     c.scale(.217,.217);c.translate(-(i?144:W-144),-H/2)
     const base=bases[1-i]
     local(base.x,base.y,upright,1,()=>glimpse(saucers[1-i]))
     for(const p of s.ships){
       const q=p.i===liveShip?path[flying.at]:p
       if(Math.abs(q.x-base.x)<285)local(q.x,q.y,p.angle,1,()=>glimpse(shipArt(raceOf(s,p.team),p.team)))
     }
   })
 }else atmospheric(s,sky,moment,upright,progress)
 for(const trace of s.traces){
  if(tanks&&!trace.shot)T.tracks(c,trace,s,ui.review,false,ui.goldTreads)
  else trail(trace,s,ui.review)
 }
 for(const scar of s.scars){
  c.save();c.globalAlpha=.51
  line([scar.x-12,scar.y-13,scar.x+13,scar.y+11],paint[scar.team].dark,3.4)
  line([scar.x+13,scar.y-14,scar.x-11,scar.y+12],paint[scar.team].dark,2.5)
  c.restore()
 }
 const carved=flying?s.cuts.concat(flying.sim.cuts.filter(k=>k.index<=flying.at)):s.cuts
 s.rocks.forEach((r,i)=>{
   if(tanks&&T.wall(c,r,upright))return
   if(riders&&K.grove(c,r,upright,moment,ui.reduced?null:ui.fx))return
   const incoming=!ui.reduced&&ui.fx.find(f=>f.type==='meteor'&&f.x===r.x&&f.y===r.y&&t-f.time<414)
   if(incoming){
     const p=clamp((t-incoming.time)/414,0,1),u=1-p*p
     const x=r.x+u*280,y=r.y-u*260
     local(x,y,-.75,1,()=>{
       poly([-20,-26,49,-27,84,-18,72,-12,153,0,70,14,92,20,12,34,-23,24],'#f56823',ink,2)
       poly([-8,-19,41,-14,113,1,40,16,5,19],yellow,null)
       line([31,1,65,1],paper,5)
     })
     asteroid({...r,x,y,angle:u*3},i,[],upright)
   }else asteroid(r,i,carved.filter(k=>k.rock===i),upright)
   if(r.tape&&!r.erased)markTape(r)
 })
 if(s.captive)local(s.captive.x,s.captive.y,upright,1,()=>{
  if(!riders||!K.captive(c,moment))stamp(pieceArt('cage',0))
 })
 if(riders){
  K.targets(c,s,ui,upright,moment)
  if(!ui.edit)K.fieldBanner(c,s,ui,upright,moment)
 }
 if(flying){
   const visible=path.slice(0,flying.at+1),p=visible.at(-1)
   if(flying.sim.shooting){
    const a=paint[s.team]
    if(forecast(s)?.kind==='gravity')strokeFlight(visible,paper,6.5)
    strokeFlight(visible,a.hot,3.65)
    strokeFlight(visible.slice(-14),a.dark,6.9)
    if(tanks){
     if(flying.rollAt==null){dot(p.x,p.y,11,ink);dot(p.x-2,p.y-2,4,paper)}
    }
    else {dot(p.x,p.y,9,a.hot);dot(p.x,p.y,6,yellow);dot(p.x,p.y,3,'white')}
   }else if(tanks)T.tracks(c,{id:flying.sim.id,path:visible,team:s.team},s,null,true,ui.goldTreads)
   else trail({path:visible,team:s.team,turn:s.turn,shot:false},s)
 }
 if(riders&&flying&&!ui.reduced)K.gallopDust(c,flying.sim,flying,upright)
 for(const [i,b] of targets.entries()){
   if(s.winner===1-i&&(s.duo||s.winner===0)){
     if(!finale||finale.elapsed>=finale.boom)wreck(c,b,upright,!!(s.guns||s.stronghold),i)
     continue
   }
   if(i===1&&s.guns){dread(s,moment,upright);continue}
   const a=paint[i],damage=s.hits[1-i],ready=ui.buildable&&s.team===i
   local(b.x,b.y,upright,1,()=>{
    if(tanks&&T.bunker(c,s,i,moment,ready))return
    if(riders&&K.fortress(c,s,i,moment,ui.reduced?null:ui.fx,ui.dragonCrest))return
    if(!damage){
      oval(0,0,81,81,a.wash+'55',a.hot,2.9)
      c.save();c.setLineDash([8,8]);rough(0,0,75.5,1,a.hot,1.82,105,0,TAU);c.restore()
      c.beginPath();c.arc(0,0,70,3.65,4.08);style(null,'white',4.2)
    }
    if(ready){rough(0,0,88+pulse*2,1,'#e9ae23',3)}
    stamp(isLand(s)?building(s.world,i,i===1&&s.stronghold):saucers[i])
    if(damage>=2){
      line([11,-40,5,-31,12,-29,8,-21],ink,2.5)
      hatch(-23,13,20,9,3.5,ink,1.45)
      shape('M32 -14 C19 -27 57 -30 42 -46 M44 -9Q62 -14 50 -31',null,graphite,3.5)
    }
    if(ready){
      dot(0,54,16,ink);dot(0,54,13,yellow)
      line([-7,54,7,54],ink,3);line([0,47,0,61],ink,3)
    }
   })
 }
 if(riders)K.dragonRoost(c,s,upright,moment,ui)
 for(const [i,st] of s.stars.entries()){
   local(st.x,st.y+pulse*2,upright+(i?.1:-.12)+pulse*.028,1,()=>{
      if(tanks||riders)return K.prize(c,moment)
      stamp(prize)
      for(let k=0;k<3;k++)local(0,0,k*TAU/3+.3,1,()=>line([31,0,36,1],'#cd8900',2.3))
   })
 }
 for(const p of s.ships){
   if(riders&&p.foot)continue
   const a=paint[p.team]
   const here=p.i===liveShip?path[flying.at]:p
   const selected=(s.stage==='shoot'?s.locked:ui.selected)===p.i
   const hover=p.i===ui.hover&&p.team===s.team&&(s.stage==='move'||s.locked===p.i)
   const focus=invite&&p.i===1+s.team*3
   let ang=p.angle
   if(p.i===liveShip){const before=path[Math.max(0,flying.at-2)];ang=Math.atan2(here.y-before.y,here.x-before.x)}
   if(ui.preview?.id===p.i||p.i===flying?.sim.id&&flying.sim.shooting){
     const g=ui.preview||flying.sim
     ang=Math.atan2(g.path[1]?.y-p.y,g.path[1]?.x-p.x)||0
   }
   local(here.x,here.y,0,1,()=>{
     if((focus||selected||hover)&&!flying&&!ui.review){
       const r=51+2.3*pulse
       oval(0,0,r,r,'#fff09b86',null)
       rough(0,0,r,1.01,a.hot,2.35,32,-.2,TAU+.35)
       rough(-1,0,r+4,.99,a.hot,1.4,12,2.83,TAU+.25)
     }
     if(p.i===liveShip&&flying.sim.fallAt>=0&&flying.at>=flying.sim.fallAt){
       const f=(flying.at-flying.sim.fallAt)/66
       c.scale(1-f,1-f);ang+=f*5.5
     }
     if(p.armor){
       rough(0,0,45,1,'#e2a500',3)
       if(!riders)local(24,-32,upright,.57,()=>stamp(prize))
     }
     if(riders){
       if(p.armor)local(0,0,upright,1,()=>local(29,-32,0,.59,()=>K.prize(c,moment)))
       if(K.character(c,p.team,ang,upright,moment,p.i===liveShip,p.i,s.lastReturn?.id===p.i))return
       local(0,p.i===liveShip?Math.sin(moment/36)*3:0,upright,1,()=>{
         if(upright?p.team===1:Math.cos(ang)<0)c.scale(-1,1)
         if(p.foot)c.globalAlpha=.69
         stamp(pieceArt(p.foot?'foot':'knights',p.team))
       })
       return
     }
     if(tanks){
       if(T.vehicle(c,p,ang,upright,moment,flying?.sim.id===p.i?flying:null,ui))return
       local(0,0,ang,1,()=>{
         const big=p.kind==='heavy'
         stamp(pieceArt(big?'heavy':'tanks',p.team))
         if(big&&p.hp===1)line([-18,-16,-7,-8,-15,-4,-9,8],paper,3.4)
       })
       if(p.kind==='heavy')local(0,0,upright,1,()=>{
        for(const x of [-6,6])oval(x,34,4.5,4.5,x<0||p.hp>1?yellow:paper,ink,2)
       })
       return
     }
     local(0,0,ang,1,()=>{
       const f=p.i===liveShip?25:focus?6+pulse*3:0
       poly([-31,-6,-40-f*.5,-7,-39-f,0,-49-f,1,-36,7,-30,6],yellow,'#e77a24',2)
       line([-39,-12,-49-f,-12],a.dark,2)
       line([-40,10,-53-f,11],a.dark,1.6)
       stamp(shipArt(raceOf(s,p.team),p.team))
     })
   })
 }
 if(tanks)T.payload(c,s,ui,moment,upright)
 if(invite&&tanks&&s.bomb)T.lesson(c,s,upright,moment)
 else if(invite&&riders&&s.banner)K.invitation(c,s,upright,moment)
 else if(invite){
  const left=s.team===0
  if(!rot){
   if(left){badge(0,120,157,'Your '+(worlds[s.world]?.base||'base'),-.09);badge(1,1072,157,'Hit this 3×!',.038)}
   else{badge(0,120,157,'Hit this 3×!',-.09);badge(1,1072,157,'Your '+(worlds[s.world]?.base||'base'),.038)}
  }
  const origin=pos(s,1+s.team*3),col=paint[s.team].dark
  local(origin.x,origin.y,left?0:Math.PI,1,()=>{
   c.save();c.setLineDash([8,10])
   shape('M65 0Q116 -4 177 0',null,col,3.4);c.restore()
   line([163,-10,181,0,163,11],col,3.4)
  })
  if(rot){
   if(left) {
     local(1120,140,upright,1,()=>{
       font('Hit 3×!',0,-24,31,paint[1].dark,-.12)
       shape('M-4 -3 Q0 29 61 22 M47 13 L61 22 L49 33',null,paint[1].dark,2.5)
     })
   }
   local(origin.x,origin.y,upright,1,()=>{
    font('Flick me!',-114,-38,35,col,-.15)
    shape('M-106 -16Q-96 6 -64 8L-78 0 M-64 8L-78 18',null,col,2.8)
   })
  } else font('Flick me!',origin.x+sign(s.team)*120,253,35,col,-.1)
 }
 if(ui.preview)guide(ui.preview,s.team,!s.team&&s.kit?.includes('protractor')||ui.preview.spell||ui.preview.bell!=null||ui.preview.banner||!!ui.preview.roll,upright)
 if(tanks&&ui.preview?.roll)T.preview(c,ui.preview.roll,moment,upright,s)
 if(ui.edit&&tanks&&ui.edit.mode!=='erase')T.editing(c,s,ui.edit,upright,platePreview)
 else if(ui.edit&&riders&&s.banner)K.fieldBanner(c,s,ui,upright,moment)
 else if(ui.edit)renderEditing(s,ui.edit,upright)
 if(ui.review){
  const marks=s.traces.filter(item=>item.turn===ui.review)
  if(tanks)for(const trace of marks)T.review(c,trace.roll)
  marks.forEach((a,i)=>{let start=a.path[0];local(start.x,start.y+(start.y<74?48:-48),upright,1,()=>{dot(0,0,16,paint[a.team].dark);font(String(i+1),0,-1,26,paper)})})
 }
 if(!ui.reduced)ui.fx.forEach(f=>{
   if(tanks&&T.effect(c,f,t,upright))return
   if(f.type==='breath')return K.breath(c,f,t)
   if(f.type==='sprout'||f.type==='warp')return
   if(f.type==='meteor')return burst({...f,time:f.time+414,type:'stone'},t,s.turn)
   if(f.type==='guns'){
     const p=clamp((t-f.time)/625,0,1)
     if(p>=1)return
     c.save();c.globalAlpha=Math.sin(Math.PI*p)**.7
     const end=f.x*(1-clamp(p*3.6,0,1))
     line([f.x,f.y,end,f.y],'#9b397784',48);line([f.x,f.y,end,f.y],'#fc3854',19)
     line([f.x,f.y,end,f.y],'#fff5a8',8);c.restore();return
   }
   if(f.type!=='sink')return burst(f,t,s.turn)
   const u=clamp((t-f.time)/685,0,1)
   local(well.x+(f.x-well.x)*(1-u),well.y+(f.y-well.y)*(1-u),7*u,1-u,()=>stamp(shipArt(f.race,f.team)))
 })
 if(finale){
   const base=targets[finale.team]
   const shell=tanks&&T.shell(finale.team,finale.boss,!finale.reduced&&finale.elapsed>=finale.boom)||riders&&K.fortressShell(finale.team,finale.boss)||(isLand(s)?building(s.world,finale.team,finale.boss):finale.boss?bossShell(upright):saucers[finale.team])
   drawBlast(c,finale,base,upright,shell,tanks?T.unspool:null)
   if(riders)K.flee(c,s,upright,finale,moment)
 }
 c.restore()
}

// Ink the full hull once in each orientation. Keep the targeting guide off its fragments.
const hulls=new Map()
function bossShell(upright){
 if(!hulls.has(upright)){
  hulls.set(upright,make(408,()=>{
   c.rotate(-upright);c.translate(-bases[1].x,-bases[1].y)
   dread({guns:[false,false]},0,upright,true)
  }))
 }
 return hulls.get(upright)
}
function dread(s,tm,rot,breaking=false){
 const violet='#8850b0',deep='#522b76',lit='#d7abef'
 const center=bases[1]
 function vessel(){
  for(let i=0;i<2;i++){
   const g=guns[i],z=i?1:-1
   local(g.x,g.y,0,1,()=>{
    c.save();c.scale(1,z)
    shape('M48 -44 Q111 -112 87 -162 L58 -107 L5 -63Z',deep,ink,4)
    shape('M70 -86L93 -127L65 -108Z',lit,null)
    shape('M18 -43L-14 -71L-1 -31Z',violet,ink,3)
    c.restore()
    if(!s.guns[i]){
     rough(0,0,37,1,graphite,2);hatch(-20,-20,45,40,6,graphite)
     line([-23,-26,25,23],'#b73544',6);line([23,-22,-22,25],'#b73544',6);return
    }
    oval(0,0,47,47,'#ba7fe7',ink,4)
    oval(0,0,37,38,deep,ink,3)
    poly([-12,-21,-52,-16,-52,16,-12,21],violet,ink,3)
    oval(-52,0,10,16,lit,ink,3)
    oval(-55,0,5,10,'#ed5658',ink,2)
    oval(0,0,23,23,'#fa585f',ink,3)
    dot(0,0,13+Math.sin(tm/180)*3,yellow)
    for(let a=0;a<6;a++)dot(41*Math.cos(a*TAU/6),41*Math.sin(a*TAU/6),3,ink)
   })
  }
  local(center.x,center.y,0,1,()=>{
    const protectedEye=s.guns.some(Boolean)
    poly([68,0,57,-79,10,-102,-55,-64,-69,-24,-70,31,-52,66,0,100,54,77],violet,ink,5)
    for(const side of [-1,1]){
      c.save();c.scale(1,side)
      poly([-61,33,-48,62,-2,102,41,86,63,57,0,77],lit,ink,3)
      line([-16,71,-3,88,25,80],deep,4)
      c.restore()
    }
    oval(0,0,75,76,deep,ink,4)
    oval(0,0,64,64,lit,ink,3)
    oval(0,0,55,55,protectedEye?'#9df1e8':'#ffd152',ink,4)
    local(0,0,rot,1,()=>{
      oval(-8+Math.sin(tm/700)*6,0,27,41,ink,ink,2)
      dot(-10,-17,10,paper);dot(5,8,4,paper)
    })
    if(protectedEye){for(const y of [-28,0,28])line([-47,y,48,y],deep,6)}
    else if(!breaking){c.setLineDash([9,7]);rough(0,0,83,1,'#d13943',4);c.setLineDash([])}
  })
 }
 vessel()
}
function atmospheric(s,f,tm,up,progress){
 if(!f)return
 const p=.5+.5*Math.sin(tm/320)
 c.save()
 if(f.kind==='fire'||f.kind==='barrage'){
   for(const g of guns){
    c.fillStyle='rgba(223,69,22,'+(.13+p*.088)+')';c.fillRect(0,g.y-45,W,90)
    c.setLineDash([11,9])
    for(const y of [g.y-45,g.y+45])line([0,y,W,y],'#dd5228',2.6)
    c.setLineDash([])
    for(let x=72;x<W;x+=114)local(x,g.y,up,.55,()=>stamp(pieceArt(f.kind,1)))
   }
 }
 if(f.kind==='guns'){
   for(let i=0;i<2;i++)if(s.guns[i]){
     const g=guns[i]
     c.fillStyle='rgba(226,47,67,'+(.10+p*.07)+')';c.fillRect(0,g.y-39,g.x,78)
     c.setLineDash([12,10]);line([0,g.y-39,g.x,g.y-39],'#cc3545',2);line([0,g.y+39,g.x,g.y+39],'#cc3545',2)
     c.setLineDash([])
     for(let j=0;j<8;j++)line([j*133+75,g.y-9,j*133+62,g.y,j*133+75,g.y+9],'#b32e3ea0',3)
   }
 }
 if(['meteor','roots','sand'].includes(f.kind)){
   for(const a of s.incoming||[]){
    c.setLineDash([9,5]);oval(a.x,a.y,a.r,a.r,'#ff594e2e','#c62d30',3);c.setLineDash([])
    local(a.x,a.y,up,1,()=>font('!',0,0,46,'#b52430'))
   }
 }
 if(f.warn){c.globalAlpha=.36;c.setLineDash([7,6])}
 if(f.kind==='bog'||f.kind==='dust')local(milk.x,milk.y,0,1,()=>{
   const water=f.kind==='bog',col=water?'#38759d':'#ab642d'
   oval(0,0,126,100,water?'#6bcedc73':'#ffbc4b75',col,2)
   for(let j=0;j<13;j++)local(77*Math.sin(j*31),j*12-72,up,1,()=>shape('M-21 0q11 6 20 0q8 5 17 0',null,col,1.8))
 })
 if(f.kind==='milk')local(milk.x,milk.y,0,1,()=>{
   c.save();c.setLineDash([])
   oval(0,0,126,100,'#ca885b81','#7f452ccc',3.2)
   shape('M-124 -7Q-122 -37 -104 -46Q-88 -57 -79 -81Q-68 -100 -23 -97Q20 -114 55 -87Q99 -83 107 -48Q145 -14 122 11Q116 26 107 52Q101 80 65 79C34 111 -9 98 -35 99Q-63 107 -82 77Q-112 63 -116 35Q-143 21 -124 -7Z','#bb794a70','#96542d',2.8)
   shape('M-114 11Q-123 -15 -97 -34M-96 -45L-87 -57M68 70Q98 66 99 42',null,'#fff2cd',5)
   for(const [x,y,r] of [[128,47,11],[142,30,5],[-69,103,8],[-86,99,4],[-124,-61,5],[-68,60,9],[78,-9,5],[58,53,7]]){
    oval(x,y,r,r*.82,'#bd7649','#925432',1.7);dot(x-r*.3,y-r*.21,r*.2,paper)
   }
   local(0,-70,up,1,()=>{
     shape('M-56 4Q-45 26 -24 20L11 18Q33 5 41 25Q58 31 53 3Q62 -7 69 5Q72 29 40 39Q-9 51 -49 42Z','#ac653e',null)
     local(-10,-2,1.26+Math.sin(tm/460)*.022,.73,()=>stamp(cached('milk',178,milkCarton)))
     for(let i=0;i<3;i++){
      const u=(tm/870+i*.33)%1
      oval(39+21*u,-10+44*u*u,4.4-u,5.2-u,'#945132','#63361f',1.6)
     }
   })
   c.restore()
 })
 if(f.kind==='fold'){
  for(const y of [8,H-8]){
   line([0,y,W,y],'#86d7d8',13);c.setLineDash([10,9]);line([0,y,W,y],'#195571',4)
   for(let x=30;x<W;x+=75)line([x-6,y-6,x+6,y+6],'#127186',2)
  }
 }
 if(f.kind==='gravity')local(well.x,well.y,up,1,()=>hole(c,tm,f.warn,false,f.turns,progress))
 if(f.kind==='arch'||f.kind==='pipe'){
   for(const g of gates)local(g.x,g.y,up,.76,()=>stamp(pieceArt(f.kind,0)))
 }
 c.restore()
}
function markTape(r){
 local(r.x,r.y,r.angle||0,r.r/64,()=>{
   for(const a of [-2.4,.72])local(0,0,a,1,()=>{
    poly([39,-12,84,-13,82,-6,85,-2,83,3,86,12,39,12,40,9,37,5,40,0,36,-7],'#f6dc79bd','#b4863eb3',1.3)
    hatch(55,-9,25,18,5,'#be883b80',1)
   })
 })
}
function dash(p,color,w=3){
 c.save();c.setLineDash([8,7]);rough(p.x,p.y,p.r+11,1,color,w);c.restore()
}
function renderEditing(s,edit,upright){
 const {mode,index,piece,p,ok}=edit
 if(mode==='cut'||mode==='erase'){
  s.rocks.forEach((r,i)=>{
   if(r.erased)return
   if(i===index){
    oval(r.x,r.y,r.r+15,r.r+15,'#ffe3373a','#f2c117',6)
    if(mode==='erase')local(r.x,r.y,upright-.52,.57,pinkEraser)
   }
   dash(r,i===index?'#ad2f32':ink,2.7)
   local(r.x,r.y-r.r-3,upright,1,()=>{
    dot(0,0,16,i===index?'#cc3d38':ink)
    font(''+(i+1),-1,-1,25,paper)
   })
  })
 }else if(mode==='paste'){
  const {rock,holes}=transform(piece,p)
  c.save();c.globalAlpha=ok?1:.53
  asteroid(rock,-1,holes,upright);markTape(rock);c.restore()
  dash(rock,ok?'#128265':'#d43132',4)
  if(!ok){line([p.x-22,p.y-22,p.x+22,p.y+22],'#d43132',6);line([p.x+22,p.y-22,p.x-22,p.y+22],'#d43132',6)}
 }
}
function strokeFlight(list,col,w){
 if(list.length<2)return
 c.beginPath()
 for(const [i,p] of list.entries()){
  if(p.jump||!i)c.moveTo(p.x,p.y);else c.lineTo(p.x,p.y)
 }
 style(null,col,w)
}
export function clipPreview(canvas,piece){
 c=canvas.getContext('2d');canvas.width=canvas.height=400;c.translate(200,200)
 c.lineCap='round';c.lineJoin='round';c.scale(145/piece.r,145/piece.r)
 if(piece.kind==='plate')return T.scrapIcon(c)
 if(piece.kind==='banner')return K.bannerIcon(c)
 const obj=transform(piece,{x:0,y:0})
 asteroid(obj.rock,-1,obj.holes)
 markTape(obj.rock)
}
function iconCanvas(canvas){
 canvas.width=canvas.height=360
 c=canvas.getContext('2d');c.translate(180,180);c.scale(2,2);c.lineCap='round';c.lineJoin='round'
}
export function iconPlanet(canvas,key,chapter='space',race='human'){
 iconCanvas(canvas)
 if(key==='jet'){
   if(chapter==='tanks'){
    c.imageSmoothingQuality='medium'
    if(sprite(c,'redScout',0,0,171,171))return
   }
   if(chapter==='knights'){
    c.imageSmoothingQuality='medium'
    if(sprite(c,'red',0,0,168,168))return
   }
   c.scale(1.9,1.9);c.rotate(chapter==='knights'?-.05:-.24)
   stamp(chapter==='space'?shipArt(race,0):pieceArt(chapter,0));return
 }
 if(landPages[key])return landIcon(key)
 if(key==='queen'){
   c.scale(.45,.45);c.translate(-1082,-290)
   dread({guns:[true,true]},0,0)
   return
 }
 if(key==='orbit'){hole(c,0,false,true);return}
 if(key==='twins'){
  for(let i=0;i<2;i++)local(i?28:-28,i?17:-11,i?.4:0,i?.84:1,()=>{
    const pts=[]
    for(let j=0;j<24;j++){
     const a=j*Math.PI/12,r=j%2?44:59
     pts.push(r*Math.cos(a),r*Math.sin(a))
    }
    poly(pts,i?'#f78b51':'#ffca40',ink,3)
    oval(0,0,39,39,i?'#ffbe69':'#ffe567',ink,3)
    shape('M-28 -11 Q-22 -30 -4 -29',null,paper,5)
    dot(-12,3,4);dot(11,3,4);shape('M-4 12Q1 17 6 12',null,ink,3)
  })
  return
 }
 if(key==='spill'){
   shape('M-71 42Q-75 27 -41 19L32 15Q53 -3 68 13Q75 20 64 27Q88 40 66 51L29 57Q-5 75 -30 59Q-70 62 -71 42Z','#c18153',ink,3.7)
   shape('M-56 46Q-40 50 -34 45M26 49L52 44',null,'#ffda98',4.5)
   local(-12,0,-.27,1.03,milkCarton)
   for(const [x,y,r] of [[55,-6,7],[69,-21,4],[61,65,5],[-57,8,6]])oval(x,y,r,r,'#c17a46',ink,2.7)
   return
 }
 if(key==='storm'){
  local(6,-4,-.67,.9,()=>{
   poly([-49,19,-13,-59,5,-37,48,-72,46,-38,83,-64,45,29],'#f86348',ink,4)
   poly([-34,36,18,-27,18,-4,47,-29,36,48],yellow,ink,3)
   local(-8,22,0,1,()=>stone({r:52,seed:823}))
  })
  return
 }
 if(key==='fold'){
   local(0,0,-.14,1,()=>{
     poly([-65,-25,63,-55,2,53,-13,21,-37,41,-34,0],'#bfecff',ink,4)
     poly([-65,-25,63,-55,-33,2],paper,ink,3.5)
     poly([-37,41,-19,13,63,-55,-33,2],'#579bdb',ink,3)
     line([-18,13,3,52],ink,3)
     line([-49,-2,-76,10],ink,3);line([-50,15,-66,24],ink,2.6)
   })
   return
 }
 const ring=key==='belt'
 local(0,0,-.33,1,()=>{
  oval(0,0,55,55,pages[key].color,ink,4)
  c.save();c.clip()
  if(ring){
    shape('M-63 -24Q-11 -48 59 -24L64 -13Q-4 -25 -60 -11Z','#fee364',ink,2)
    shape('M-63 33Q0 11 56 25L57 44Q-5 23 -59 57Z','#497848',ink,2)
  }else{
    shape('M-61 -7L-31 -5Q-5 -11 -15 -30L-1 -32L4 -42L-23 -52L-65 -31Z','#a3d35c',ink,2.8)
    shape('M-47 18Q-30 6 -9 16L-2 31L-17 38L-21 58L-45 40Z','#bae665',ink,2.7)
    shape('M32 -42L18 -19L34 -15L15 4L25 14L22 26L54 35L65 -27Z','#afe167',ink,2.8)
  }
  shape('M-47 25Q28 51 38 -50L84 -47L55 81L-49 71Z','#15295338',null)
  hatch(6,29,46,28,5,'#253c608c',1.8);c.restore()
  shape('M-41 -22Q-36 -33 -20 -39',null,paper,5)
  if(ring)shape('M-52 -9C-143 22 145 21 53 -8L55 2Q91 11 0 22Q-106 22 -56 1Z','#f2b650',ink,3)
  if(!ring){
   line([33,-41,40,-80],ink,3);poly([40,-80,74,-67,36,-56],'#ed594e',ink,3)
   shape('M-36 -4Q-25 -12 -14 -4 M-31 1L-9 1',null,paper,4)
  }
 })
 if(ring){local(-56,-43,0,.3,()=>stone({r:49,seed:31}));local(53,38,0,.35,()=>stone({r:54,seed:11}))}
}
function pinkEraser(){
    poly([-64,-28,60,-28,60,20,42,34,-65,34],'#ec878e',ink,4)
    poly([11,-28,60,-28,60,20,43,34,12,34],'#6eade5',ink,3)
    line([-63,19,60,19],ink,3);hatch(-52,20,101,13,6)
    line([-55,-19,-19,-19],paper,5)
}
export function iconGear(canvas,id){
 iconCanvas(canvas)
 local(0,0,-.52,1,()=>{
  if(id==='eraser'){
    pinkEraser()
  }else if(id==='ruler'){
   poly([-70,-25,69,-25,69,25,-70,25],'#ffd367',ink,4)
   for(let j=0;j<19;j++)line([-63+j*7,-24,-63+j*7,j%3?-12:0],ink,2.5)
   dot(56,11,6,ink);dot(56,11,3,paper)
  }else if(id==='whiteout'){
   shape('M-30 -30H30L44 -17V51Q0 58 -44 51V-17Z',paper,ink,4)
   poly([-26,-30,-23,-62,21,-62,26,-30],'#59b2c0',ink,4)
   hatch(-17,-59,36,24,7)
   poly([-43,-11,43,-11,43,35,-43,35],'#81d6df',ink,3)
   font('W',0,9,48,ink)
  }else if(id==='carbon'){
    for(let i=0;i<2;i++){
     const z=i*20;poly([-56+z,-49+z,31+z,-49+z,31+z,36+z,-56+z,36+z],i?ink:'#81ccff',ink,4)
    }
    local(9,14,0,.86,()=>stamp(jets[0]))
  }else if(id==='band'){
    oval(0,0,68,30,null,ink,18);oval(0,0,68,30,null,'#eb8a38',11);oval(0,0,67,30,null,yellow,3)
  }else if(id==='protractor'){
    shape('M-69 28A69 69 0 0 1 69 28Z','#9adfdc',ink,4)
    shape('M-36 13A39 39 0 0 1 36 13Z',paper,ink,3)
    for(let i=0;i<17;i++)local(0,28,-Math.PI*(i+1)/18,1,()=>line([68,0,i%3?58:50,0],ink,2))
  }else{
    const marker=id==='marker'
    poly([-67,-16,39,-16,52,0,39,16,-67,16],marker?'#ffef47':'#ffb940',ink,4)
    poly([38,-15,67,0,38,15],marker?'#7ac32e':'#ffddac',ink,3)
    poly([-64,-16,-43,-16,-43,16,-64,16],marker?ink:'#f27271',ink,3)
    line([-40,7,33,7],ink,2);line([-33,-9,22,-9],paper,3)
    if(!marker)poly([55,-5,74,0,55,5],ink,ink,2)
   }
 })
}

// Small pen-and-ink pieces are drawn once at double resolution. Shape is a
// second cue for the team-colored ink, especially for the two tank classes.
const extras=new Map()
function cached(key,size,paintSprite){
 if(!extras.has(key))extras.set(key,make(size,paintSprite))
 return extras.get(key)
}
function meadowDust(chapter){
 return cached('ground'+chapter,1210,()=>{
   c.translate(-W/2,-H/2)
   const rand=rng(7659),col=chapter==='knights'?'#729454':'#938669'
   for(let i=0;i<97;i++)local(20+1160*rand(),20+540*rand(),rand()*.48-.24,.6+rand()*.68,()=>{
    if(i%3)dot(0,0,rand()*1.3+.77,col)
    else if(chapter==='knights')line([-7,-3,0,3,2,-6,3,2,9,-1],col,1.7)
    else{oval(0,-2,5,2.4,null,col,1.75);dot(11,3,1.4,col)}
   })
   for(let i of [0,1])local(i?1128:54,i?502:73,-.32,1,()=>{
    if(chapter==='knights'){
      shape('M-20 10 Q0 -24 20 10Q-16 4 -20 10 M-18 9L-31 21M11 9L1 21 M-17 13L-12 22M15 14L18 23',null,col,2.2)
      line([-12,-3,-12,-19,0,-10,11,-24,15,-2],col,2.1)
    }else for(let x=-25;x<26;x+=9)for(let y of [-15,11])line([x,y-5,x+2,y+6],col,4)
   })
 })
}
function shipArt(kind,t){
 if(kind==='human'||!kind)return jets[t]
 return cached(kind+t,108,()=>{
  const a=paint[t]
  if(kind==='skimmer'){
   for(let m of [-1,1]){
    c.save();c.scale(1,m)
    shape('M-6 1 Q-8 23 -42 35 Q-41 13 -29 6 Q-17 0 14 -4Z',a.hot,ink,3)
    shape('M-36 28Q-21 9 1 8L-28 9Z',a.lit,null)
    line([-35,24,-26,14,-19,13],paper,2.6)
    dot(-25,17,4,ink);dot(-25,17,2.3,yellow)
    c.restore()
   }
   shape('M-26 0Q-5 -21 42 0Q-4 20 -26 0Z',a.hot,ink,3)
   shape('M-6 -6Q8 -13 24 0Q7 10 -5 6Z','#72f7d2',ink,2.4)
   line([2,-5,10,-4],paper,2.3)
   line([-20,0,-31,0],ink,5)
   line([-15,0,-26,0],a.wash,2)
  }else if(kind==='shell'){
   oval(-5,0,33,30,a.dark,ink,3)
   for(let m of [-1,1]){
    c.save();c.scale(1,m)
    shape('M-29 2Q-41 34 -9 37Q20 41 37 15Q14 24 8 4Z',a.hot,ink,3.3)
    line([-28,21,-20,28,-13,30],a.wash,3.2)
    line([1,24,6,32,10,33],ink,2)
    c.restore()
   }
   poly([-25,0,-11,-19,11,-19,30,-11,35,0,30,11,11,19,-10,19],a.lit,ink,3)
   poly([-12,0,0,-13,15,-12,23,0,15,13,-1,13],a.hot,ink,2.3)
   oval(10,0,9,12,yellow,ink,2.6)
   oval(14,0,3.3,7.3,ink,null);dot(9,-5,2.6,paper)
  }else{
   for(let m of [-1,1]){
    c.save();c.scale(1,m)
    poly([-11,7,-29,37,-3,28,26,5],a.hot,ink,3)
    poly([-22,31,-5,15,-5,25],a.wash,null)
    poly([-26,12,-37,21,-40,11,-34,4],a.hot,ink,2.3);c.restore()
   }
   poly([-29,0,-4,-17,42,0,-4,17],a.hot,ink,3.2)
   poly([-2,0,33,0,-4,14,-24,0],a.dark,null)
   poly([-14,-1,0,-11,23,0,0,10],'#d5b8ff',ink,2.2)
   line([0,9,-2,-9,17,0],paper,2.4)
   dot(-23,0,3.5,yellow)
  }
 })
}
function knight(t,foot=false){
 const a=paint[t],steel='#b5c8dc'
 if(!foot){
  shape('M-20 4Q-37 -4 -41 15Q-36 12 -33 14L-38 21Q-27 19 -23 11Z','#674642',ink,2.5)
  for(const i of [-1,1]){
   local(0,0,0,1,()=>{
    c.scale(i,1)
    poly([4,10,6,23,15,31,21,30,13,17,14,8],'#975741',ink,2.4)
    poly([9,11,15,22,28,18,33,23,17,30,5,19],'#e7a064',ink,2.7)
    line([27,20,30,24],ink,5.6)
   })
  }
  shape('M-24 3 Q-17 -8 6 0L10 -14L17 -11L17 -20L24 -14L30 -16L29 -10L39 1L35 9L22 6Q24 20 -12 18Q-28 17 -24 3Z','#dc9455',ink,3)
  shape('M20 -11Q15 -7 19 5L33 8L26 14L12 9Z','#ffda9c',null)
  line([34,-3,29,6,16,10,9,4],ink,2)
  line([13,-10,10,-14,8,-2,4,1],ink,3)
  dot(25,-6,2.4);dot(36,3,1.4)
  poly([-19,0,10,0,7,17,-19,14],a.hot,ink,2.6);line([-15,9,5,12],a.wash,2)
 }else{
  poly([-14,4,-8,19,-16,26,-13,31,1,30,5,17,10,29,23,29,21,23,13,21,14,3],steel,ink,3)
 }
 shape('M-10 -19Q-29 -22 -35 0L-17 -4L-11 1L-6 -12Z',a.hot,ink,2.6)
 oval(-3,-8,11,12,steel,ink,2.5)
 poly([4,-12,33,-23,44,-22,37,-16,7,-7],'#f9b34d',ink,2.4)
 line([32,-19,35,-16],ink,2);oval(8,-10,4,5,steel,ink,2)
 shape('M-7 -31Q-10 -48 -30 -38L-22 -38L-32 -30Q-11 -34 -10 -27Z',a.hot,ink,2.3)
 shape('M-17 -14L-19 -22Q-19 -34 -5 -34Q6 -35 10 -26L10 -15L-5 -11Z',steel,ink,2.6)
 shape('M-16 -24Q-12 -31 -5 -30',null,paper,3.7)
 poly([-8,-23,13,-25,13,-14,1,-9,-10,-13],'#deeaf1',ink,2.4)
 for(let x of [-4,1,6])line([x,-21,x,-16],ink,2.3)
 shape('M-20 -6L-8 -10L4 -6Q6 10 -8 15Q-22 10 -20 -6Z',a.hot,ink,2.7)
 line([-15,0,-2,0],paper,3.6);line([-8,-5,-8,8],paper,3.6)
}
function tank(t,big){
 const a=paint[t]
 for(let y of [-1,1])local(0,y*(big?22:17),0,big?1:.81,()=>{
   poly([-34,-3,-30,-8,25,-8,32,-4,32,5,26,9,-29,8,-34,5],'#445468',ink,2.8)
   for(let i=-27;i<=26;i+=8)line([i,-6,i+1,6],'#a9b1b9',3.5)
 })
 local(0,0,0,big?1:.84,()=>{
  poly([-34,-14,-25,-21,18,-21,29,-12,28,13,19,21,-30,20,-35,10],a.hot,ink,3.4)
  poly([-31,11,20,12,25,8,18,18,-28,17],a.dark,null)
  line([-26,-15,12,-15,18,-12],a.wash,3)
  hatch(-24,-9,10,18,4,ink,1.7)
  poly([8,-5,42,-5,42,5,8,5],a.lit,ink,2.8)
  poly([34,-7,45,-7,45,7,34,7],big?graphite:a.hot,ink,2.6)
  line([40,-5,40,1],paper,1.6)
  if(big){
   poly([-15,-11,5,-15,16,-8,16,8,5,15,-15,11,-19,-3],a.dark,ink,2.6)
   line([-9,-6,0,0,-9,6],paper,3.3);line([0,-6,9,0,0,6],yellow,3)
  }else{
   oval(-1,0,15,14,a.lit,ink,3);oval(-3,0,8,8,a.hot,ink,2);line([-7,-3,1,-3],paper,2.6)
  }
 })
}
function pieceArt(kind,t){
 return cached(kind+t,118,()=>{
  if(kind==='knights'||kind==='foot')return knight(t,kind==='foot')
  if(kind==='tanks'||kind==='heavy')return tank(t,kind==='heavy')
  if(kind==='cage'){
   oval(0,3,44,44,'#ffed8b',null)
   shape('M-24 24L-24 -10Q-21 -37 0 -37Q24 -35 24 -10L24 24Z','#fff6cc',ink,3)
   local(0,4,0,.63,()=>knight(0,true))
   for(let i=-18;i<=18;i+=12)line([i,-21,i+1,23],ink,3.4)
   poly([-28,-24,27,-25,28,-18,-28,-17],'#8aa0b0',ink,2.3)
   poly([-29,22,29,21,28,29,-28,30],'#95a9b4',ink,2.6)
   dot(0,6,9,yellow);oval(0,6,9,9,null,ink,2.6);line([0,4,0,9],ink,3.3)
   font('!',32,-33,38,'#bf3235',.24)
  }else if(kind==='fire'){
   shape('M-19 -15Q-18 6 -8 -1Q3 -14 -3 -37Q20 -27 14 5L26 -6C48 45 -48 49 -19 -15Z','#fa5a25',ink,3.2)
   shape('M3 -7Q-2 9 -11 15Q-6 31 10 21Q18 9 3 -7Z','#ffe564',null)
  }else if(kind==='barrage'){
   oval(0,0,31,31,null,'#cf3033',4.4);dot(0,0,10,'#cf3033')
   for(let a=0;a<4;a++)local(0,0,a*TAU/4,1,()=>line([16,0,42,0],'#cf3033',5))
  }else{
   const col=kind==='arch'?'#c6adff':'#9aa8b2'
   shape('M-42 38L-42 -4C-42 -61 42 -61 42 -4L42 38Z',col,ink,4)
   shape('M-30 38L-29 -4C-28 -43 29 -43 29 -4L29 38Z','#28365d',ink,3)
   for(let a of [0,-.72,-1.57,-2.29,-3.14])local(0,-4,a,1,()=>line([29,0,41,0],ink,2.7))
   shape('M-19 12C-6 -22 22 -16 17 4Q14 16 2 9Q-4 4 4 1',null,'#83eee2',4)
   line([-49,38,48,38],ink,4)
  }
 })
}
function banner(t,x,y){
 line([x,y+25,x,y-20],ink,2.7)
 dot(x,y-20,3,ink)
 shapeAt(x,y)
 function shapeAt(x,y){local(x,y,0,1,()=>{
   shape('M0 -17Q8 -22 17 -18L34 -16L26 -10L34 -4Q22 -2 15 -5Q8 -9 0 -5Z',paint[t].hot,ink,2.1)
   line([6,-11,16,-11],paper,2.2)
 })}
}
function building(chapter,t,boss){
 const a=paint[t],stone=boss?'#727396':'#bdcfde',dark=boss?'#292445':'#8096aa'
 return cached(chapter+t+!!boss,180,()=>{
   oval(0,45,68,10,'#27354f38',null)
   if(chapter==='knights'){
    if(boss){
     for(let side of [-1,1]){
      c.save();c.scale(side,1)
      shape('M9 -32Q43 -78 82 -57Q60 -44 78 -32Q60 -34 69 -12Q43 -28 33 -6Z','#c25949',ink,3)
      line([12,-24,49,-44,74,-55,48,-43,65,-19],ink,2.3)
      c.restore()
     }
     shape('M-19 -17L-35 -66L-15 -53L1 -66L17 -54L37 -72L22 -19L4 -9Z','#599971',ink,3)
     line([-22,-45,-7,-38,6,-38,24,-46],ink,5)
     dot(-15,-42,3.5,yellow);dot(16,-42,3.5,yellow)
     oval(1,-26,18,10,'#86c673',ink,2.7);dot(-7,-27,2);dot(8,-27,2)
    }else banner(t,-6,-53)
    const tower=(x,y,k)=>local(x,y,0,k,()=>{
     poly([-16,-19,16,-19,19,31,-19,32],stone,ink,3)
     poly([-14,-18,-4,-18,-6,29,-17,30],dark,null)
     poly([-23,-18,0,-50,22,-17],a.hot,ink,3)
     line([-12,-26,-1,-42],a.wash,3)
     line([-2,-7,-2,2],ink,6)
     line([-16,7,-5,7,-5,14],graphite,1.9)
    })
    if(!boss)tower(0,-1,1.13)
    tower(-41,8,.92);tower(40,8,.96)
    poly([-60,43,-59,1,-47,1,-47,9,-36,9,-36,-1,-23,0,-23,8,-12,8,-12,-4,1,-4,1,7,12,7,12,-3,25,-4,25,8,35,7,35,-3,47,-2,47,8,54,7,54,0,60,0,62,44],stone,ink,3.5)
    line([-57,16,58,15],dark,3.4)
    for(let x of [-46,-34,32,46])line([x,24,x,35],ink,4.7)
    shape('M-19 44L-19 33 Q-18 11 1 11Q20 12 20 33L20 44Z',a.hot,ink,3)
    shape('M-12 44L-12 32Q-12 19 0 19Q12 19 12 32L12 44Z',ink,ink,2)
    for(let x=-7;x<10;x+=7)line([x,24,x,31],yellow,1.7)
    line([-65,45,66,44],ink,4)
   }else{
    banner(t,22,-43)
    if(boss){
     for(let m of [-1,1]){
      c.save();c.scale(m,1)
      poly([14,-17,50,-59,59,-51,26,-8],graphite,ink,3)
      poly([44,-54,54,-66,65,-56,55,-44],a.hot,ink,3)
      line([24,-22,46,-48],paper,2)
      c.restore()
     }
    }
    shape('M-46 -7L-40 -24Q-27 -41 2 -39Q32 -38 41 -23L46 -7Z',a.hot,ink,3.2)
    line([-28,-27,-13,-32,3,-32],paper,3)
    poly([-56,-8,54,-9,70,37,-67,37],stone,ink,3.5)
    poly([-43,3,41,3,45,21,-45,21],dark,ink,2.8)
    line([-32,11,34,11],ink,8)
    for(let x of [-26,0,26])line([x,11,x+5,11],yellow,3)
    for(let x=-55;x<=55;x+=22){
     oval(x,35,14,10,'#c4ac79',ink,2.8)
     line([x-6,31,x-2,30],paper,2)
    }
    if(boss)local(0,-18,.04,.57,()=>stamp(pieceArt('barrage',t)))
   }
 })
}
function tree(col,shadow){
 shape('M-11 36L-4 8L6 6L13 37Z','#b57e4e',ink,3.3)
 shape('M-11 17C-34 24 -47 0 -34 -12Q-40 -29 -24 -29Q-14 -55 11 -44Q28 -46 29 -29Q48 -23 37 -7C48 15 22 25 7 16Z',col,ink,3.6)
 shape('M-34 1Q-19 14 -13 -1Q-3 6 4 -1Q18 8 22 0L33 -2Q37 18 7 13Q-7 9 -11 14Q-30 18 -34 1Z',shadow,null)
 shape('M-23 -21Q-12 -22 -10 -32Q-5 -38 1 -36',null,'#fff698',4)
 line([-7,24,0,14,1,3,9,-7],ink,2.6)
}
function terrain(r){
 return cached(r.kind+(r.seed%3)+'/'+r.hp,132,()=>{
  oval(0,1,51,50,r.kind==='tree'?'#daeba6':'#f9ddb0',graphite,2.7)
  if(r.kind==='tree'){
   const k=r.seed%3
   local(-15,-2,-.1,.82,()=>tree(['#a6ca57','#74c48a','#e6b957'][k],'#669757'))
   local(19,12,.18,.69,()=>tree('#7fbb60','#448c5e'))
   line([-24,39,-28,32,-21,36,-15,30],ink,2)
  }else{
   const tough=r.hp>1
   for(let j=-1;j<=1;j++){
    const n=j?2:3
    for(let k=0;k<n;k++)local((k-(n-1)/2)*32,j*25,(j+k)%2?.08:-.06,j?1:.95,()=>{
     shape('M-15 -11Q0 -16 15 -11Q24 -1 16 10Q6 15 -15 11Q-23 0 -15 -11Z',tough?'#849db1':'#d4ab71',ink,2.6)
     shape('M-16 2Q-7 11 13 3',null,tough?'#506581':'#a57449',3.1)
     line([-11,-6,-3,-8,7,-7],paper,2.7)
    })
   }
   if(tough){line([-9,0,8,0],ink,12);line([-7,-4,-2,0,-7,4,0,0,7,0],yellow,2.9)}
  }
 })
}
function landIcon(key){
 const knight=landPages[key].world==='knights',green=knight?'#92c665':'#e9ae53'
 const post=(x,y,r,k,fn)=>local(x,y,r,k,fn)
 const show=(kind,t=0)=>()=>stamp(pieceArt(kind,t))
 const cover=(kind,hp=1)=>()=>stamp(terrain({kind,hp,seed:3}))
 const fort=()=>stamp(building(landPages[key].world,1,key==='keep'||key==='fort'))
 oval(0,37,71,27,green,ink,3,-.03)
 hatch(-35,49,68,9,7,'#583d458c',2)
 switch(key){
  case 'meadow':
   post(0,-6,-.11,1.68,show('knights'));break
  case 'wood':
   post(-22,-8,-.14,1.43,()=>tree('#e2ad51','#a97832'))
   post(25,4,.12,1.09,()=>tree('#93c95b','#72ab56'));break
  case 'ford':case 'canal':
   oval(0,20,73,33,'#61cde2',ink,3)
   for(let y of [11,26,39])shape('M-56 '+y+'q13 6 24 -1t27 0t26 0t28 0',null,paper,3.1)
   post(0,-15,0,1.18,show(knight?'arch':'pipe'));break
  case 'tilt':
   for(let d of [-1,1])post(0,-4,d*.72,1,()=>{
    poly([-4,-56,0,-83,5,-55,4,77,-4,76],'#e6b161',ink,3)
    poly([3,-57,42,-50,35,-36,7,-32],paint[+(d>0)].hot,ink,3)
    line([-12,35,12,35],ink,5)
   })
   post(0,6,.08,1.29,()=>stamp(prize));break
  case 'abbey':post(0,-4,0,1.13,fort);break
  case 'marsh':
   oval(0,27,72,26,'#58bdb5',ink,3)
   post(-26,-2,-.16,1,()=>tree('#81b45e','#498663'))
   post(24,3,.09,1,show('cage'));break
  case 'pass':case 'quarry':case 'front':
   for(let [x,y,k] of [[-35,36,1],[26,35,1.22]])post(x,y,.04,k,()=>{
    poly([-38,3,0,-92,42,0],knight?'#8d9eb8':'#b57e50',ink,3)
    poly([-13,-58,0,-92,16,-57,6,-64,-2,-53,-9,-61],paper,ink,2)
    hatch(-9,-29,18,23,6,'#554748',1.8)
   })
   post(-3,20,-.07,.85,key==='pass'?show('knights'):key==='front'?show('heavy'):cover('bag'));break
  case 'keep':case 'fort':post(0,-1,0,1.02,fort);break
  case 'depot':post(0,-10,-.33,1.59,show('tanks'));break
  case 'dunes':
   shape('M-70 38Q-30 -66 7 -48Q51 -28 72 34Z','#f8c86c',ink,3)
   shape('M-34 15Q-3 -15 28 -8Q51 -8 68 27',null,'#aa693a',4)
   post(-12,-13,-.54,1.08,show('heavy'));break
  case 'foundry':
   post(-22,-9,-.08,1.6,show('fire'))
   post(24,4,.18,1.03,cover('bag',2));break
  case 'crossing':
   poly([-68,-26,61,-36,69,26,-66,34],'#8898ae',ink,3)
   for(let x=-48;x<62;x+=33)line([x,-6,x+14,-7],yellow,4)
   post(-8,-23,.22,1.14,show('heavy',1))
   post(17,24,-.23,.97,show('tanks'));break
 }
}

// Effects are visual only. The same resolved event feeds practice and battle.
export function outcomeEffects(change,time){
 if(!change)return []
 return [...(change.landed||[]).map(p=>({...p,type:change.kind==='roots'?'sprout':'meteor',time,team:1})),
  ...(change.kind==='fire'&&change.mouth?[{type:'breath',time,team:1,index:change.index,mouth:change.mouth,target:change.target}]:[]),
  ...(change.fire||[]).map(p=>({...p,type:'guns',time,team:1})),
  ...(change.sparks||[]).map(p=>({...p,type:'hit',time,team:1}))]
}

// A folded school-lunch carton, a striped straw and a tiny cow mascot.
function milkCarton(){
 const brown='#8b4830',blue='#5ad1d9',wrap='#fff8dc'
 line([13,-37,29,-63,55,-66],ink,11)
 line([13,-37,29,-63,55,-66],paper,6)
 for(let [x,y] of [[20,-49],[26,-58],[34,-63],[45,-65]])line([x-2,y-2,x+2,y+2],'#e53539',3.8)
 poly([-34,-32,-16,-55,36,-55,47,-33,45,41,21,55,-35,48],wrap,ink,4)
 poly([21,-27,47,-33,45,41,21,55],'#2fa1b4',ink,3.1)
 poly([-34,-32,20,-27,35,-54,-15,-54],blue,ink,3)
 poly([23,-29,36,-54,46,-33],paper,ink,2.5)
 poly([-16,-56,-17,-62,36,-62,36,-54],wrap,ink,3)
 line([-24,-36,5,-34],paper,3.1)
 poly([-34,-32,21,-27,21,53,-35,48],wrap,ink,3)
 shape('M-34 28Q-27 22 -15 29T4 29Q13 24 20 34L20 52L-34 47Z',brown,ink,2)
 shape('M-27 35Q-20 41 -11 36T6 36',null,'#eda967',3)
 for(let x of [-23,10])oval(x,7,7,5,brown,ink,2)
 oval(-6,13,17,14,paper,ink,2.4)
 oval(-15,9,6,7,brown,null);dot(-13,9,2.5);dot(1,9,2.5)
 oval(-6,20,14,7,'#ffaf97',ink,2)
 dot(-11,19,1.9);dot(-2,19,1.9)
 local(-7,-14,.08,1,()=>{
   line([-21,7,-21,-6,-16,1,-11,-6,-11,7],ink,3.2)
   line([-5,-6,-5,7],ink,3.1)
   line([1,-6,1,7,8,7],ink,3.2)
   line([12,-6,12,7,12,1,20,-6,13,0,21,7],ink,3.3)
 })
 line([29,-18,41,-23,41,-14,29,-10,29,-18],paper,2)
 line([29,6,40,1,40,20,29,25,29,6],ink,2.3)
 for(let x of [31,34,37])line([x,9,x,18],paper,1.5)
}
