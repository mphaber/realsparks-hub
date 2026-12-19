// The two lips use the same coordinates as the laser sampler. The ink, light
// and sparks sit outside the mouth. Nothing in the drawing advances a shot.
import {gates} from './campaign.js'
const tau=Math.PI*2
const colors=[
 {dark:'#103296',edge:'#0066f5',hot:'#00baff',light:'#8dffff',sky:'#185caa'},
 {dark:'#a12810',edge:'#f74708',hot:'#ff9300',light:'#fff083',sky:'#b94217'}
]
const X=35,Y=49
function ring(c,r=0,start=0,len=tau){
 c.beginPath()
 c.ellipse(0,0,X+r,Y+r,0,start,start+len)
}
function stroke(c,col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function spark(c,x,y,r,col){
 c.beginPath()
 for(let k=0;k<8;k++){
  const a=k*tau/8,q=k%2?r*.25:r
  c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q*1.35)
 }
 c.closePath();c.fillStyle=col;c.fill()
}
function aura(c,x,y,size,from,to){
 const g=c.createRadialGradient(x,y,0,x,y,size)
 g.addColorStop(0,from);g.addColorStop(1,to)
 c.fillStyle=g;c.fillRect(x-size,y-size,size*2,size*2)
}
// Cache the pen lines, star field and radiance at double resolution.
const backing=[]
function frame(i,p){
 if(backing[i])return backing[i]
 const tile=document.createElement('canvas')
 tile.width=tile.height=360
 const c=tile.getContext('2d')
 c.translate(180,180);c.scale(2,2);c.lineJoin='round'
 c.save();c.scale(1,1.25);aura(c,0,0,72,p.hot+'db',p.hot+'00');c.restore()
 ring(c,6);stroke(c,'#172844',4)
 ring(c,5);stroke(c,p.dark,5)
 ring(c,2);stroke(c,p.edge,7)
 ring(c);stroke(c,p.hot,6)
 c.save()
 ring(c,-1);c.clip()
 c.scale(1,Y/X)
 const g=c.createRadialGradient(0,0,4,0,0,X)
 for(const [at,col] of [[0,'#0a1636'],[.55,'#101c45'],[.81,p.sky],[.96,p.hot],[1,p.light]])g.addColorStop(at,col)
 c.fillStyle=g;c.fillRect(-X,-X,X*2,X*2)
 for(let k=0;k<45;k++){
   const a=k*2.4,r=6+25*((k*.419)%1)
   if(k%11===1)spark(c,r*Math.cos(a),r*Math.sin(a),1.8,'#fff8db')
   else{
    c.fillStyle=k%3?'#fffdf6a3':p.light
    c.beginPath();c.arc(r*Math.cos(a),r*Math.sin(a),.35+k%5*.11,0,tau);c.fill()
   }
 }
 c.restore()
 ring(c);stroke(c,p.light,4.5);stroke(c,'#fffefa',2)
 backing[i]=tile
 return tile
}
// A tapered brush stroke spins off the rim.
function streak(c,a,len,r,delta,col,width){
 c.beginPath()
 for(let j=0;j<=12;j++){
  const u=j/12,rad=r+delta*u*u-(1-Math.abs(1-u*2))*width,b=a+len*u
  c.lineTo((X+rad)*Math.cos(b),(Y+rad)*Math.sin(b))
 }
 for(let j=11;j>=0;j--){
  const u=j/12,rad=r+delta*u*u,b=a+len*u
  c.lineTo((X+rad)*Math.cos(b),(Y+rad)*Math.sin(b))
 }
 c.closePath();c.fillStyle=col;c.fill()
}
function lip(c,p,i,tm,flash){
 const spin=i?-1:1
 for(let k=0;k<13;k++){
  const a=k*2.4+spin*tm*(.0016+k%4*.00019)
  streak(c,a,spin*(.34+k%5*.16),4,5+k%3*5,k%3?p.edge:p.dark,1.8+k%3*.6)
  streak(c,a+.08,spin*.69,2,3,p.light,1.8)
  streak(c,-a,spin*.53,-1,-5,p.light+'bc',1.35)
 }
 // A few hard pen arcs and ink flecks give the glow a drawn silhouette.
 for(let k=0;k<4;k++){
  ring(c,10+k%2,1.58*k+spin*.28,.37+k%2*.3);stroke(c,'#172844',1.55)
 }
 for(let k=0;k<22;k++){
  const u=(tm/(780+k%4*91)+k*.71)%1
  const a=k*2.4+spin*u*.55,r=7+u*(11+k%5*3),size=(1-u)*1.7+.45
  const x=(X+r)*Math.cos(a),y=(Y+r)*Math.sin(a)
  c.fillStyle=k%3?p.edge:p.dark
  c.beginPath();c.arc(x,y,size,0,tau);c.fill()
 }
 for(let k=0;k<3;k++){
  const a=spin*(tm*.0015+2.1*k),x=X*Math.cos(a),y=Y*Math.sin(a)
  const r=5.4+1.6*Math.sin(4*a)+3*flash
  aura(c,x,y,r*2.1,'#fffffff8',p.light+'00')
  spark(c,x,y,r+2,p.edge);spark(c,x,y,r,'#fffef8')
 }
}
function transit(c,p,amount,out,heading){
 const life=1-amount
 c.save()
 c.globalAlpha=life
 const r=out?4+amount*27:life*17
 ring(c,r);stroke(c,p.edge,4*life);stroke(c,p.light,2.4*life)
 ring(c);stroke(c,p.light+'aa',10*life);stroke(c,'#ffffff',4*life)
 c.rotate(heading)
 // Scatter tapered flecks along the path of travel. The incoming shower
 // collapses into the contact point, while the outgoing shower expands.
 const flight=out?1-life**2:life**2
 c.translate(35,0)
 aura(c,0,0,30,p.light+'f0',p.hot+'00')
 for(let k=0;k<13;k++){
  const a=1.2*Math.sin(k*4)+.15*Math.cos(k*21),r=6+flight*(15+(k*17)%32)
  const length=6+((k*7)%11)*life
  c.save();c.rotate(a)
  c.beginPath();c.moveTo(r-length,0);c.lineTo(r,2.1);c.lineTo(r+length*.6,0);c.lineTo(r,-1.3);c.closePath()
  c.fillStyle=k%3?p.edge:p.dark;c.fill()
  c.beginPath();c.moveTo(r-length*.52,0);c.lineTo(r+1,0);stroke(c,p.light,1.75)
  c.restore()
 }
 spark(c,0,0,21*life,p.hot);spark(c,0,0,15*life,'#ffffff')
 c.restore()
}
export function wormholes(c,f,tm,progress,warp,view){
 const age=warp?(tm-warp.time)/430:1
 const active=age>=0&&age<1
 for(const [i,g] of gates.entries()){
  const p=colors[i],tilt=i?-.2:.2
  c.save();c.translate(g.x,g.y);c.rotate(tilt)
  if(f.warn){
   c.setLineDash([10,7]);c.lineDashOffset=(i?1:-1)*tm*.018
   ring(c);c.fillStyle=p.hot+'17';c.fill();stroke(c,p.edge,3.4)
   c.setLineDash([]);ring(c,5,.35,1.35);stroke(c,p.hot,1.8)
   ring(c,5,3.5,1.35);stroke(c,p.hot,1.8)
   c.restore();continue
  }
  const open=Math.min(1,progress*1.8)
  const flash=active?(1-age)**2:0
  const scale=1+.07*flash+.11*Math.sin(open*Math.PI)
  c.scale(scale*(1-.93*(1-open)**3),scale*(.68+.32*open))
  c.drawImage(frame(i,p),-90,-90,180,180)
  c.save();ring(c,-4);c.clip();c.rotate(-tilt)
  view(i)
  c.restore()
  lip(c,p,i,tm,flash)
  if(active){
   const x=warp.exit.x-g.x,y=warp.exit.y-g.y
   const out=Math.hypot(x,y)<50
   const point=out?warp.exit:warp.entry
   transit(c,p,age,out,Math.atan2(point.y-g.y,point.x-g.x)-tilt)
  }
  c.restore()
 }
}
