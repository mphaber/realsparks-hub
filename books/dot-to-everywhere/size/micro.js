/* Dot to Everywhere: tiny worlds. Canvas 3D illustrations, with orthographic projection. */
(()=>{
'use strict';
const TAU=Math.PI*2,{sin,cos,sqrt,pow,abs,max,min,hypot}=Math;
let c,seed,t,a;
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
const clamp=(v,l=0,h=1)=>min(max(v,l),h);
function ellipse(x,y,w,h,fill,stroke,lw=1,angle=0){
 c.beginPath(); c.ellipse(x,y,w,h,angle,0,TAU);
 if(fill){c.fillStyle=fill; c.fill()}
 if(stroke){c.lineWidth=lw;c.strokeStyle=stroke; c.stroke()}
}
function disk(x,y,r,...opts){ellipse(x,y,r,r,...opts)}
function poly(points,fill,stroke,lw=1){
 c.beginPath(); for(let i=0;i<points.length;i++) c[i?'lineTo':'moveTo'](...points[i]);
 if(fill) {c.closePath();c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
}
function gradient(g,colors){
 colors.forEach((s,i)=>Array.isArray(s)?g.addColorStop(...s):g.addColorStop(i/(colors.length-1),s));return g
}
const rg=(x,y,r,...colors)=>gradient(c.createRadialGradient(x,y,0,x,y,r),colors);
const linear=(x,y,u,v,...colors)=>gradient(c.createLinearGradient(x,y,u,v),colors);
function glow(x,y,r,color){disk(x,y,r,rg(x,y,r,color+'ff',[.22,color+'99'],[.55,color+'33'],color+'00'))}
function rot(x,y,z,ang=a,tilt=.28){
 const u=cos(ang)*x+sin(ang)*z,v=cos(ang)*z-sin(ang)*x;
 return [u,cos(tilt)*y-sin(tilt)*v,sin(tilt)*y+cos(tilt)*v]
}
function fib(i,n,r=1,ang=a,tilt=.31){
 const y=(2*i+1)/n-1,b=sqrt(1-y*y),f=2.3999632297*i;
 return rot(b*cos(f)*r,y*r,b*sin(f)*r,ang,tilt)
}
const cache={};
function sprite(key,w,h,fn){
 if(!cache[key]){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const save=c;c=canvas.getContext('2d');c.translate(w/2,h/2); fn();c=save;cache[key]=canvas
 }
 return cache[key]
}
const paints={
 blue:['#ecffff','#54dfff','#2383f4','#102783','#091754','#61b2f2'],
 rose:['#fff1eb','#ff89b0','#eb2b75','#8a0e58','#360747','#fd61b1'],
 ruby:['#fff7de','#ff9a79','#fa2c36','#a10829','#460c2a','#f45669'],
 pearl:['#fff','#fbffff','#c2e6fa','#6b84b5','#334775','#9eebfc'],
 orange:['#fffadf','#ffdb73','#fe8326','#ad3310','#731120','#ffa750'],
 mint:['#efffff','#6effe1','#14c5ad','#096188','#122761','#7df6d2'],
 violet:['#fff6ff','#e0a0ff','#9c4df5','#5226ad','#2f106f','#d976ff'],
 gold:['#fffec9','#ffdf66','#f2a200','#cd580b','#891901','#ffbd3e'],
};
function ball(x,y,r,color,detail=0){
 let size=detail?540:r<22?72:240;
 const im=sprite('ball'+color+size,size,size,()=>{
 const R=size/2-1;
 c.scale(R/100,R/100);
 const p=paints[color];
 disk(0,0,100,gradient(c.createRadialGradient(-39,-53,0,0,0,109),[p[0],[.22,p[1]],[.57,p[2]],[.84,p[3]],[.96,p[4]],p[5]]));
 c.clip();
 disk(0,0,100,rg(0,0,100,'#03091900',[.80,'#03091900'],[.94,p[5]+'35'],p[5]+'ce'));
 ellipse(-32,-51,34,17,linear(-35,-73,-35,-36,'#ffffff88','#ffffff00'),null,0,-.53);
 disk(-47,-52,8,rg(-47,-52,8,'#ffffffdd','#ffffff00'));
 ellipse(52,45,39,18,rg(52,45,38,p[5]+'4f',p[5]+'00'),null,0,-.72);
 if(detail){
 let old=seed;
 seed=33687;
 for(let i=0;i<6200;i++){
 const x=rnd()*200-100,y=rnd()*200-100,r=.23+1.55*rnd();
 disk(x,y,r,i%3?'#ffeb980f':'#40052214')
 }
 seed=old
 }
 });
 c.drawImage(im,x-r,y-r,2*r,2*r)
}
function drawQueue(q){q.sort((p,s)=>p[0]-s[0]);for(let p of q)p[1]()}

function electron(){
 glow(0,0,236,'#103eaa');glow(0,0,163,'#2a7eff');c.globalCompositeOperation='lighter';
 // Curled filaments suggest a wave, without giving the electron a surface.
 for(let j=0;j<78;j++){
 const p=[],ph=j*.081+a+t*.29;
 for(let i=0;i<=98;i++){
 const f=TAU*i/98,r=126+26*sin(3*f+ph)+18*cos(2*f+ph)+13*sin(5*f-2*ph);
 const [x,y]=rot(r*cos(f),r*sin(f),43*sin(4*f+ph),a*.4+.27*sin(ph),.57*sin(ph+t*.3));
 p.push([x,y])
 }
 poly(p,null,j%3===0?'#77cfff5a':'#4c7fff37',.28+.65*sin(j*.7)**2)
 }
 for(let i=0;i<720;i++){
 const f=TAU*rnd()+a+.2*t,r=rnd()**.6*195;
 disk(r*cos(f),r*sin(f),.25+rnd()**4*1.2,i%3?'#77dbff77':'#f9ffffdd')
 }
 glow(0,0,108+10*sin(t*2),'#51edff');glow(0,0,62,'#e1ffff');glow(0,0,42,'#fbffff')
}
function atom(){
 glow(0,0,222,'#2648ce');glow(0,0,171,'#3563fc');glow(0,0,118,'#7ebffe');
 c.globalCompositeOperation='lighter';
 // The soft cloud illustrates possible positions of just one electron.
 for(let k=0;k<3;k++){
 const im=sprite('orbital'+k,660,660,()=>{
 const old=seed;seed=6317+k;
 c.scale(1.65,1.65);c.beginPath();
 for(let i=0;i<2750;i++){
 const r=4+191*rnd()**.82,theta=rnd()*TAU,ii=r*rnd()**.49;
 const x=cos(theta)*ii,y=sin(theta)*ii,sz=.38+rnd()**3*(k===2?1.32:.72);
 c.moveTo(x+sz,y);c.arc(x,y,sz,0,TAU)
 }
 c.fillStyle=['#4f98ff72','#7b9eff8c','#9ad8ffa5'][k];c.fill();
 seed=old
 });
 c.save();c.rotate((a*.24+t*.09)*(1-.28*k));c.drawImage(im,-200,-200,400,400);c.restore()
 }
 for(let i=0;i<56;i++){const [x,y]=fib(i,56,78+102*rnd(),a+t*.14);glow(x,y,2+5*rnd(),'#91edff')}
 c.globalCompositeOperation='source-over';
 glow(0,0,76,'#fb8233');glow(0,0,39,'#ffab34');
 ball(0,0,15,'gold')
}
function proton(){
 glow(0,0,235,'#a92267');glow(0,0,192,'#f7642c');
 disk(0,0,166,rg(0,0,166,'#ff922400',[.74,'#d61b0b00'],[.98,'#ff93385f'],'#ffc37016'));
 let q=[];
 for(let i=0;i<3;i++){
 const f=i*TAU/3-1.5;
 const [x,y,z]=rot(cos(f)*83,sin(f)*83,6*sin(2*t+f),a,.22+.19*sin(a+t));
 q.push([z,()=>{glow(x,y,98,['#ff643b','#47d6ff','#38f1c5'][i]);ball(x,y,47+z*.085,['ruby','blue','mint'][i])}])
 }
 for(let j=0;j<32;j++){
 let p=[];
 const ph=j*2.39+a+t*.34;
 for(let i=0;i<=126;i++){
 const f=TAU*i/126,r=136+17*sin(3*f+ph)+10*cos(5*f-ph)+7*cos(16*f+ph);
 const [x,y]=rot(r*cos(f),r*sin(f),9*sin(16*f+ph),ph*.54+a,.64*sin(ph));
 p.push([x,y])
 }
 q.push([120*sin(ph),()=>poly(p,null,j%3?'#fe913955':'#ffc4759e',j%4===0?1.65:.8)])
 }
 drawQueue(q);c.globalCompositeOperation='lighter';
 for(let i=0;i<570;i++){const [x,y,z]=fib(i,570,95+90*rnd(),a+.14*t);disk(x,y,.35+1.55*rnd()**3,z>0?'#ffbc6499':'#ff603855')}
}
function water(){
 c.rotate(-.24);
 glow(0,0,230,'#8b2e69');
 let q=[];
 q.push([0,()=>ball(0,45,106,'ruby')]);
 for(let s of [-1,1]){
 const [x,y,z]=rot(115*s,-89,0,a,.13);
 q.push([z>0?1:-1,()=>{
 const d=hypot(x,y);
 c.save();c.translate(0,45);c.rotate(Math.atan2(y,x));
 c.fillStyle=linear(50,-15,50,15,'#768db4','#f1feff','#8da1c6','#3b3d63');c.fillRect(min(85,d),-15,max(0,d-85),30);c.restore();
 ball(x,y+45,59+z*.035,'pearl')
 }])
 }
 drawQueue(q)
}
function dna(){
 c.rotate(.54);
 glow(0,0,222,'#4723a2');
 const q=[],turns=1.27;
 function rung(s,v){
 const ph=v*TAU*turns+a+.06;
 return [s*72*cos(ph),v*326,s*72*sin(ph)]
 }
 for(let i=0;i<=17;i++){
 const v=i/17-.5,[x,y,z]=rung(1,v);
 const pair=[['mint','orange'],['gold','violet'],['violet','gold'],['orange','mint']][(i*i+i*2+Math.floor(i/3))%4];
 for(let side of [-1,1]){
 const p=paints[pair[side>0?0:1]];
 const x2=side*x;
 q.push([z*side*.48,()=>{
 poly([[0,y],[x2,y]],null,linear(0,y-6,0,y+6,p[1],p[2],p[3]),11);
 poly([[0,y-3],[x2,y-3]],null,'#ffffff5e',1.9);
 }])
 }
 }
 for(let i=0;i<=68;i++){
 for(let s of [-1,1]){
 const [x,y,z]=rung(s,i/68-.5);
 q.push([z+.5,()=>ball(x,y,11.4+z*.024,s>0?'blue':'rose')]);
 if(!(i%4)){
 const [u,v,w]=rung(s,i/68-.5);
 q.push([z+2,()=>ball(u*.86,v+1.8,6.2,'pearl')])
 }
 }
 }
 drawQueue(q)
}
function shell(pollen){
 const R=pollen?161:147,base=pollen?'gold':'mint',q=[];
 glow(0,0,233,pollen?'#ba4e00':'#005b78');
 q.push([-1,()=>{
 ball(0,0,R,base,1);
 for(let i=0;i<1550;i++){
 let [x,y,z]=fib(i,1550,R,a);
 const d=clamp(z/R);
 if(d<=0)continue;
 const r=rnd()*1.7+1.9;
 const angle=Math.atan2(y,x);
 ellipse(x+.7,y+1,r*d,r,pollen?'#fff38660':'#adfff654',null,0,angle);
 ellipse(x,y,r*d,r,pollen?'#8b260874':'#084b7e63',null,0,angle)
 }
 }]);
 let n=pollen?138:232;
 for(let i=0;i<n;i++){
 const [x,y,z]=fib(i,n,R-3,a);
 const d=clamp(z/R),ph=Math.atan2(y,x),h=(pollen?24:31)+rnd()*9,H=h*cos(Math.asin(z/(R-3)));
 const r=(pollen?10:6.5)*(.75+d*.18+rnd()*.36);
 const front=i%4,lit=(-x-y+z)/R;
 if(z<0 && hypot(x,y)+H+8<R) continue;
 q.push([z,()=>{
 c.save();c.translate(x,y);c.rotate(ph);
 if(pollen){
 if(d>0){
 ellipse(2+d,3,13*d,12,'#99320444');
 ellipse(0,0,11*d,11,'#ffe47977');
 }
 let cols=lit>0?['#fffebb','#ffe040','#f69c04','#bf4905']:['#ffbf39','#e47b10','#b13907','#681104'];
 if(cos(ph)-sin(ph)<0)cols.reverse();
 c.beginPath();c.moveTo(-3*d,-r);c.bezierCurveTo(H*.38,-r*.9,H*.89,-3,H,-1);
 c.quadraticCurveTo(H+1.2,0,H,1.5);c.bezierCurveTo(H*.84,r*.45,H*.25,r,-3*d,r);
 c.quadraticCurveTo(-r*d*1.85,0,-3*d,-r);c.fillStyle=linear(0,-r,0,r,...cols);c.fill();
 ellipse(H,0,2.4,1.75,lit>0?'#fff4a8':'#ffbd47')
 }else{
 const col=front?'rose':'violet';
 if(d>0)ellipse(1+d*4,3,10*d,10,'#012c6782');
 poly([[0,0],[H,0]],null,linear(0,-3,0,3,'#ffd5e6','#d682aa','#9f2567'),6.5);
 c.rotate(-ph);
 const u=cos(ph)*H,v=sin(ph)*H;
 if(front){
 for(let k=0;k<3;k++)ball(u+cos(TAU/3*k)*r*.54,v+sin(TAU/3*k)*r*.54,r*.82,col)
 }else{
 ball(u,v,r*1.35,col);ball(u-1,v-1,r*.44,'pearl')
 }
 if(lit<-.32)disk(u,v,r*1.34,'#24012b49')
 }
 c.restore()
 }])
 }
 drawQueue(q)
}
function bacterium(){
 c.rotate(-.53);c.scale(.955,.955);
 c.translate(-25,0);
 const L=78,R=66;
 glow(0,0,204,'#03685b');
 // Flagella are fine trailing filaments, attached around the body.
 for(let i=0;i<8;i++){
 const f=TAU*i/8+a,p=[];
 const y=sin(f)*R*.76,x=i===3?-50:60;
 const sign=sin(f)>0?1:-1;
 for(let k=0;k<76;k++){
 const d=k/75;
 const xx=x+(216-x)*d+7*sin(d*14+f+t*1.5)*d,
 yy=y*(1-d)+sign*(37+8*(i%3))*d+(21+5*(i%4))*sin(d*TAU*1.42+f*2+t*1.65)*sin(d*Math.PI);
 p.push([xx,yy])
 }
 poly(p,null,linear(80,0,220,0,'#69fff0','#6edac9','#47bacc22'),1.75)
 }
 const pili=[];
 for(let i=0;i<230;i++){
 const f=TAU*rnd()+a,d=(rnd()-.5)*(L*2+R*Math.PI);
 const bend=clamp((abs(d)-L)/R,0,Math.PI/2),sgn=d<0?-1:1;
 const x=clamp(d,-L,L)+sgn*sin(bend)*R,y=cos(bend)*R*sin(f),z=cos(bend)*R*cos(f);
 const len=5+rnd()*13;
 const xx=x+sgn*len*sin(bend),yy=y+len*sin(f)*cos(bend);
 pili.push([z,()=>{c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(xx+3*sin(f+t*1.6),yy,xx+5,yy+2*sin(f+t*1.6));c.strokeStyle=z>0?'#8dffe78d':'#9affea90';c.lineWidth=1.28;c.stroke()}])
 }
 pili.push([0,()=>{
 c.beginPath();c.roundRect(-L-R,-R,2*(L+R),2*R,R);
 c.fillStyle=linear(0,-R,0,R,'#6cffb8',[.19,'#0ebf95'],[.62,'#007376'],[.90,'#013051'],'#03d09c');c.fill();
 c.strokeStyle='#c1ffb3';c.lineWidth=2;c.stroke();
 c.save();c.clip();
 c.fillStyle=linear(-L-R,0,L+R,0,'#0ca484b7',[.19,'#0e915400'],[.77,'#00234c00'],[.96,'#00234c88'],'#4ad7aea1');c.fillRect(-150,-70,300,140);
 // A tangle of DNA inside the cell.
 for(let i=0;i<6;i++){
 let p=[];
 for(let j=0;j<=145;j++){
 const u=j/145*Math.PI*2;
 p.push([77*cos(u)+13*cos(8*u+i*.38+.8*a),16*sin(u)+16*sin(u*13+i*.66+a)+5*cos(u*7-i)])
 }
 poly(p,null,'#3f215760',4.8);poly(p,null,'#ffd26d8f',2.1)
 }
 for(let i=0;i<360;i++){
 const f=TAU*rnd()+a,r=R*sqrt(rnd())*.93,x=rnd()*240-120,y=r*cos(f),k=rnd()*3+.62;
 disk(x,y,k,i%4?'#59edd76a':'#fcfd8ba8');disk(x-.4,y-.5,.48*k,'#bffff770')
 }
 c.beginPath();c.roundRect(-L-R+9,-R+9,2*(L+R-9),2*R-18,R-9);
 c.strokeStyle='#44e6c49f';c.lineWidth=3;c.stroke();
 c.fillStyle=linear(0,-R,0,-5,'#55f68738','#8effd04e','#31ca7900');c.fillRect(-150,-R,300,R);
 c.beginPath();c.moveTo(-L-34,-46);c.quadraticCurveTo(-L,-59,L-32,-50);c.strokeStyle='#deffe894';c.lineWidth=5;c.stroke();
 c.restore()
 }]);drawQueue(pili)
}
function hair(endView=false){
 const W=105,fr=99,F=64;
 if(endView){
   // Show the full thickness of the cut end on the shared ruler.
   c.scale(200/W,200/W)
 }else{
 c.rotate(-.71);c.translate(-4,0);
 glow(0,0,221,'#692312');
 // Copper-coloured strand with an exposed cut end.
 c.beginPath();c.ellipse(-fr,0,F,W,0,Math.PI/2,Math.PI*1.5);
 c.ellipse(fr,0,F,W,0,Math.PI*1.5,Math.PI*2.5);c.closePath();
 c.fillStyle=linear(0,-W,0,W,'#ee9756','#6d311c','#d67b44','#8a3925','#571d1e','#241024','#743724');
 c.fill();c.save();c.clip();
 for(let i=0;i<320;i++){
 const f=rnd()*TAU+a,y=W*sin(f);
 poly([[-170,y],[170,y]],null,i%3?'#45111231':'#ffbb732a',.45+rnd()*.68)
 }
 for(let j=8;j>=-5;j--){
 const p=[];
 for(let i=0;i<=85;i++){
 const f=(i/85-.5)*Math.PI,v=sin(f),u=cos(f);
 const w=1.55*sin(f*18+j*.54-a*18)+2*sin(f*8+j-a*8)+6*cos(f*3+j*3.5-a*3);
 p.push([j*29.5+F*.78*u+w,W*v])
 }
 poly(p,null,'#2c121789',5.7);poly(p,null,'#17092393',2.4);
 poly(p.map(([x,y])=>[x-2.3,y-1.1]),null,'#ffc7798c',2.4);
 poly(p.map(([x,y])=>[x-7,y]),null,'#f9b85828',6.4)
 }
 c.fillStyle=linear(0,-W,0,W,'#ffeb8a4f',[.09,'#1405173d'],[.23,'#ffe2a15a'],[.30,'#ffd0972b'],[.45,'#2704140c'],[.8,'#070113a5'],'#f8764126');
 c.fillRect(-175,-W,350,2*W);c.restore();
 c.translate(fr,0);c.scale(F/W,1)
 }
 c.rotate(a);
 const medulla=sprite('hairMedulla',440,440,()=>{
 c.scale(2,2);
 disk(0,0,W,rg(0,0,W,'#58212c','#af5134','#d0783c','#a65336','#692621'),'#ffc877',3);
 disk(0,0,W-9,'#b9674c','#f8a15b',2.8);
 for(let i=0;i<590;i++){
 const r=sqrt(rnd())*(W-14),f=rnd()*TAU,x=cos(f)*r,y=sin(f)*r,s=rnd()*2.9+.8;
 disk(x,y,s,'#5c2434a0','#f8bc7eab',1);disk(x-s*.35,y-s*.45,s*.46,'#ffe5a76c')
 }
 disk(0,0,24,'#52232a','#e39863',4);
 for(let i=0;i<16;i++){
 const f=i*2.4,r=18*rnd();disk(r*cos(f),r*sin(f),2+3*rnd(),'#28162999','#ac6246a0',1.3)
 }
 }); c.drawImage(medulla,-110,-110,220,220)
}
function sand(){
 // Deformed glassy crystal built from 3D triangular facets.
 glow(0,0,229,'#a76b24');
 let q=[],rows=[],N=11,M=7,vs=[];
 for(let j=0;j<=M;j++){
 const row=[],theta=Math.PI*(j/M-.5);
 for(let i=0;i<N;i++){
 const p=TAU*(i+(j%2)*.45+rnd()*.24)/N,r=(j===0||j===M?1:.86+rnd()*.18);
 const x=188*pow(cos(theta),.74)*sin(p)*r,y=165*Math.sign(theta)*pow(abs(sin(theta)),.8)*r,z=174*pow(cos(theta),.69)*cos(p)*r;
 const v=rot(x+y*.14,y+x*.12,z,a,-.43);
 row.push(v);vs.push(v)
 }
 rows.push(row)
 }
 function face(p,b,d){
 const ux=b[0]-p[0],uy=b[1]-p[1],uz=b[2]-p[2],vx=d[0]-p[0],vy=d[1]-p[1],vz=d[2]-p[2];
 const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=hypot(nx,ny,nz);
 if(l<.1)return;
 const lum=clamp(.54+(-nx*.49-ny*.78+nz*.11)/l*.55+rnd()*.28-.14);
 const z=(p[2]+b[2]+d[2])/3,points=[p,b,d].map(v=>v.slice(0,2));
 let h=29+16*rnd(),s=40+25*rnd(),value=31+lum*62;
 q.push([z,()=>{
 const col=linear(p[0],p[1],b[0],b[1],'hsla('+h+','+s+'%,'+value+'%,.81)','hsla('+(h+4)+','+s+'%,'+(value+10)+'%,.61)');
 poly(points,col,'#ffeab886',1.14)
 }])
 }
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){
 let row=rows[j],row2=rows[j+1],n=(i+1)%N,p=row[i],b=row[n],d=row2[i],e=row2[n];
 if(j%2){face(p,b,e);face(e,d,p)}else{face(p,b,d);face(b,e,d)}
 }

 for(let i=0;i<1100;i++){
 const v=fib(i,1100,rnd()**.4*148,a),w=.32+pow(rnd(),4)*3.1;
 const col=i%3?'#ffffec9d':'#73301e65';
 q.push([v[2]+64,()=>disk(v[0],v[1],w,col)])
 }
 drawQueue(q);
 c.globalCompositeOperation='lighter';
 vs.forEach(([x,y,z],i)=>{
 if(z>0&&i%6===1){
 const size=4+19*pow(max(0,sin(t*.8+i+a*1.5)),6);
 glow(x,y,size,'#ffe9ad')
 }
 })
}
// Biconcave erythrocyte with interpolated lighting and a small CPU depth buffer.
let red;
function cell(){
 const W=500,H=W*.5,R=H-2,N=104,M=46;
 if(!red){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=W;
 const gc=canvas.getContext('2d'),img=gc.createImageData(W,W);
 const grain=new Int8Array(W*W);
 for(let j=0;j<W*W;j++)grain[j]=(rnd()-.5)*17;
 red={canvas,gc,img,grain,depth:new Float32Array(W*W),vertices:new Float32Array((N+1)*(M+1)*6)}
 }
 const {canvas,gc,img,grain,depth,vertices:v}=red,b=img.data;
 depth.fill(-2);b.fill(0);
 const tilt=.61+.09*sin(t*.51),u=cos(a-.31),d=sin(a-.31),cc=cos(tilt),ss=sin(tilt);
 let k=0;
 for(let j=0;j<=M;j++){
 const h=j/M*Math.PI,r=sin(h),w=cos(h),r2=r*r,f=.118+.88*r2-.388*r2*r2;
 const z=f*w,dr=r*f-w*w*r*(1.76-1.552*r2),l=1/hypot(dr,w);
 for(let i=0;i<=N;i++){
 const ph=i/N*TAU,cp=cos(ph),sp=sin(ph);
 let x=r*cp,y=r*sp;
 let h1=x*u+z*d,h2=z*u-x*d;
 v[k++]=H+h1*R;v[k++]=H+(y*cc-h2*ss)*R;v[k++]=y*ss+h2*cc;
 const nx=dr*l*cp,ny=dr*l*sp,nz=w*l,X=nx*u+nz*d,Z=nz*u-nx*d,Y=ny*cc-Z*ss,Q=Z*cc+ny*ss;
 const light=clamp(-.49*X-.69*Y+.53*Q),hemi=clamp(-.27*X-.40*Y+.87*Q);
 const rim=pow(1-clamp(abs(Q)),2.5),hot=pow(hemi,24),bounce=clamp(.46*X+.72*Y+.48*Q);
 const shadow=1-.29*(1-r)**2;
 v[k++]=(124+131*light+62*rim+42*bounce)*shadow;
 v[k++]=(4+56*light+61*rim+46*hot+17*bounce)*shadow;
 v[k++]=(25+22*light+38*rim+37*hot+21*bounce)*shadow
 }
 }
 function triangle(i,j,k){
 const x1=v[i],y1=v[i+1],x2=v[j],y2=v[j+1],x3=v[k],y3=v[k+1],A=x2-x1,B=y2-y1,C=x3-x1,D=y3-y1,det=A*D-C*B;
 if(det<=0)return;
 const minX=Math.ceil(min(x1,x2,x3)),maxX=Math.floor(max(x1,x2,x3)),minY=Math.ceil(min(y1,y2,y3)),maxY=Math.floor(max(y1,y2,y3));
 const du=D/det,dv=-B/det;
 for(let y=minY;y<=maxY;y++){
 let fu=((minX-x1)*D-(y-y1)*C)/det,fv=((y-y1)*A-(minX-x1)*B)/det;
 for(let x=minX;x<=maxX;x++,fu+=du,fv+=dv){
 let fw=1-fu-fv;
 if(fu<-.0001||fv<-.0001||fw<-.0001)continue;
 let idx=x+y*W,z=fw*v[i+2]+fu*v[j+2]+fv*v[k+2];
 if(z<=depth[idx])continue;
 depth[idx]=z;
 const g=grain[idx],o=idx<<2;
 b[o]=fw*v[i+3]+fu*v[j+3]+fv*v[k+3]+g;b[o+1]=fw*v[i+4]+fu*v[j+4]+fv*v[k+4]+g;
 b[o+2]=fw*v[i+5]+fu*v[j+5]+fv*v[k+5]+g;b[o+3]=255
 }
 }
 }
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){
 const idx=(j*(N+1)+i)*6,jdx=idx+(N+1)*6;
 triangle(idx,jdx,idx+6);triangle(idx+6,jdx,jdx+6)
 }
 gc.putImageData(img,0,0);glow(0,0,233,'#b91b4b');c.rotate(-.22);
 c.drawImage(canvas,-192,-192,384,384)
}
const models={electron,proton,atom,water,dna,virus:()=>shell(false),bacterium,cell,pollen:()=>shell(true),hair,hairEnd:()=>hair(true),sand};
window.drawMicro=function(ctx,id,angle=0,time=0){
 if(!models[id])return;
 c=ctx;a=angle;t=time;seed=3458761;
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 try{models[id]()}finally{ctx.restore();c=null}
};
})();
