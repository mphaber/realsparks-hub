// The rear side of the disk is bent into a tall arc above the shadow and a
// thinner secondary image below it. The near side passes in front of the rim.
const tau=2*Math.PI, dark='#15142c'
const randomise=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
const tiles=new Map()
function drawDisk(map){
 const tile=document.createElement('canvas'),size=320
 tile.width=tile.height=size*3
 const g=tile.getContext('2d')
 g.translate(size*1.5,size*1.5);g.scale(3,3)
 g.lineCap=g.lineJoin='round'
 const rand=randomise(373)
 function ink(path,color,line){
  if(line){g.strokeStyle=color;g.lineWidth=line;g.stroke(path)}
  else{g.fillStyle=color;g.fill(path)}
 }
 function line(path,color,w){ink(new Path2D(path),color,w)}
 function ellipse(r,color,w){
  const p=new Path2D();p.arc(0,0,r,0,tau);ink(p,color,w)
 }
 const shade=g.createRadialGradient(0,0,42,0,0,132)
 shade.addColorStop(0,'#161333ec');shade.addColorStop(.38,'#372359dd')
 shade.addColorStop(.67,'#8250af62');shade.addColorStop(1,'#bb649600')
 ellipse(132,shade)
 for(let i=0;i<145;i++){
  const a=rand()*tau,r=55+rand()*63
  const p=new Path2D();p.arc(0,0,r,a,a+rand()*.38)
  ink(p,rand()>.55?'#fff2d894':'#35165587',.3+rand()*1.45)
 }
 const grad=g.createLinearGradient(-126,0,129,0)
 for(const [n,col] of [[0,'#942741'],[.23,'#ff6823'],[.45,'#ffbd3d'],[.65,'#ffe491'],[.83,'#fff8bc'],[1,'#ff623f']])grad.addColorStop(n,col)
 const upper='M-120 1C-77 1 -79 -26 -65 -49C-35 -103 26 -101 55 -62C80 -31 61 -4 122 3'
 const lower='M-116 0C-54 10 -78 64 0 67C72 64 64 13 115 2'
 for(const [code,w] of [[lower,11],[upper,21]]){
  line(code,dark,w+6);line(code,'#bd3934',w+1);line(code,grad,w-3)
  line(code,'#fff7b4',w*.21)
  for(let i=0;i<14;i++){
    g.save();g.translate(0,(rand()-.5)*w*.97)
    g.setLineDash([rand()*53+10,rand()*39+4]);g.lineDashOffset=rand()*90
    line(code,i%3?'#fffaafbf':'#ae302887',rand()*1.35+.58)
    g.restore()
  }
 }
 const aura=g.createRadialGradient(0,0,43,0,0,78)
 aura.addColorStop(0,'#fffedb');aura.addColorStop(.28,'#fd7a21cb')
 aura.addColorStop(.69,'#fc3b0b56');aura.addColorStop(1,'#ff731500')
 ellipse(78,aura);ellipse(56.5,'#501e38',2.5);ellipse(53,'#ffa73d',3)
 ellipse(50,'#fffccb',3.4);ellipse(48.5,'#03020c')
 const front='M-136 -6C-129 -10 -94 -13 -68 -11C-47 -3 -26 3 -4 4C30 6 53 -3 71 -8C98 -10 130 -6 137 1C97 9 86 16 32 18C-38 22 -85 -1 -136 -6Z'
 line(front,dark,5.4);line(front,grad)
 for(let i=0;i<19;i++){
  const u=rand(),k=-13+u*9,j=-11+u*20,l=2+u*22
  const ribbon='M-129 -6C-73 '+k+' -59 '+l+' -4 '+(.86*l)+'C42 '+l+' 68 '+j+' 131 0'
  line(ribbon,i%4===0?'#932433a2':i%3?'#fff8c7ad':'#ff4826aa',.6+rand()*1.61)
 }
 line('M-127 -7C-73 -13 -44 9 -6 10Q44 12 79 2L131 0','#fffdde',3)
 line('M-106 -15Q-81 -25 -52 -14M-132 4Q-81 5 -63 14 M72 15Q112 10 121 7 M-72 -57Q-58 -88 -29 -94 M18 -95Q53 -84 66 -62',dark,2)
 if(map){
   line('M-61 -75Q-42 -101 -9 -102M85 34Q65 68 37 76',dark,2)
 }
 return tile
}
export function hole(g,tm=0,warning=false,map=false,turns=2,progress=1){
 if(!tiles.has(map))tiles.set(map,drawDisk(map))
 g.save()
 g.setLineDash([]);g.rotate(-.244)
 const phase=warning?(turns===2?0:1):2
 const u=progress*progress*(3-2*progress)
 const scale=map?.632:[.14,.38,.72][phase]+[.24,.34,.28][phase]*u
 g.scale(scale,scale)
 if(warning)g.globalAlpha=turns===2?.59:.81
 const rand=randomise(937)
 if(!map){
  for(let i=0;i<27;i++){
   const u=(rand()+tm*(.00021+.00015*rand()))%1
   const a=rand()*tau+u*u*5
   const r=152-101*u
   g.save()
   g.globalAlpha*=Math.sin(Math.PI*u)*.87
   const p=new Path2D()
   p.arc(0,0,r,a-.14-u*.18,a)
   g.lineWidth=.9+rand()*1.7;g.strokeStyle=i%2?'#733b87':'#cb573d';g.stroke(p)
   g.translate(r*Math.cos(a),r*Math.sin(a));g.rotate(a+.7)
   g.fillStyle=i%3?'#66365a':'#ffc639';g.fillRect(-2.2,-2.4,4.4,5)
   g.restore()
  }
 }
 g.drawImage(tiles.get(map),-160,-160,320,320)
 // Hot arcs orbit the event horizon faster than dust at the edge.
 for(let i=0;i<10;i++){
   const r=52+rand()*5,angle=rand()*tau+tm*(.0022+.0015*rand())
   g.beginPath();g.arc(0,0,r,angle,angle+.35+rand()*.48)
   g.strokeStyle=i%3?'#fffecb':'#ff713e';g.lineWidth=1.35+rand();g.stroke()
 }
 for(let i=0;i<22;i++){
   const phase=(rand()+tm*(.00037+.00046*rand()))%1
   const x=242*phase-121,k=1-x*x/14641
   const y=(4+12*rand())*k-4+3.3*x/121
   g.beginPath();g.moveTo(x,y)
   g.lineTo(x+(9+rand()*16)*k,y-x*.019)
   g.strokeStyle=i%3?'#fffde6':'#ec4920';g.lineWidth=1+rand()*1.42;g.stroke()
 }
 if(warning){
   g.setLineDash([8/scale,6/scale]);g.beginPath();g.arc(0,0,48/scale,0,tau)
   g.strokeStyle='#962747';g.lineWidth=2.7/scale;g.stroke()
 }
 g.restore()
}
