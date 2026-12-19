// Hand-drawn everyday wonders. Local drawing units are a 400-unit diameter.
(()=>{
const {PI,sin,cos,sqrt,abs,floor,min,max,pow}=Math,T=PI*2;
let c,seed;
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const grad=(g,a)=>{a.forEach((color,i)=>g.addColorStop(i/(a.length-1),color));return g},
L=(x,y,X,Y,...a)=>grad(c.createLinearGradient(x,y,X,Y),a),
R=(x,y,r,...a)=>grad(c.createRadialGradient(x,y,0,x,y,r),a),
paint=(p,f,s,w)=>{if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w||1;c.stroke(p)}},
P=(d,...a)=>paint(new Path2D(d),...a),
S=(d,s,w)=>P(d,null,s,w),
E=(x,y,a,b,f,s,w,ang=0)=>{let p=new Path2D();p.ellipse(x,y,a,b,ang,0,T);paint(p,f,s,w)},
D=(x,y,a,f)=>E(x,y,a,a,f),
B=(x,y,w,h,r,f,s,v)=>{let p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,f,s,v)},
line=(x,y,X,Y,color,w=1)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=color;c.stroke()};
const layers={};
function layer(k,draw,n=760){
 if(!layers[k]){
  let v=document.createElement("canvas");v.width=v.height=n;
  let prev=c;c=v.getContext("2d");c.translate(n/2,n/2);c.scale(n/420,n/420);c.lineCap=c.lineJoin="round";
  seed=594318;draw();c=prev;layers[k]=v;
 }
 c.drawImage(layers[k],-210,-210,420,420)
}
function ball(a,tennis){
 c.rotate(tennis?-.50:.44);
 const kind=tennis?'felt':'leather', r=196;
 layer(kind,()=>{
  D(0,0,r,tennis?'#dcfa27':'#f77d2e');
  if(tennis){
   for(let i=0;i<25700;i++){
    const q=rnd()*T,h=sqrt(rnd())*196,x=cos(q)*h,y=sin(q)*h,k=q+rnd()*3;
    line(x,y,x+cos(k)*4,y+sin(k)*4,rnd()<.53?'#fffec783':'#7285164f',.35+rnd())
   }
  }else{
   for(let i=0;i<9300;i++){
    const z=1-(i+.5)/9300,h=r*sqrt(1-z*z),q=i*2.3999632,x=h*cos(q),y=h*sin(q),b=1.87+rnd()*.4;
    E(x+.4,y+.7,b*z,b,'#a33918',null,0,q);E(x,y,b*z,b,'#f98229',null,0,q);D(x-.4,y-.53,b*.47*z,'#ffad4d')
   }
  }
 });
 c.save();c.beginPath();c.arc(0,0,195.8,0,T);c.clip();
 let ca=cos(a),sa=sin(a),b=tennis?.29:.13,cb=cos(b),sb=sin(b);
 function seam(f){
  const path=new Path2D();let first=true;
  for(let j=0;j<=260;j++){
   let t=j*T/260,[x,y,z]=f(t),xx=x*ca-z*sa,zz=z*ca+x*sa,yy=y*cb-zz*sb;
   if(zz*cb+y*sb<0){first=true;continue}
   if(first)path.moveTo(xx*r,yy*r);else path.lineTo(xx*r,yy*r); first=false;
  }
  paint(path,null,tennis?'#7994239f':'#863317',tennis?18:10);
  paint(path,null,tennis?'#fffee0':'#231c2d',tennis?13:7)
 }
 if(tennis)seam(t=>{let y=.63*cos(2*t),h=sqrt(1-y*y);return [h*cos(t),y,h*sin(t)]});
 else{
  seam(t=>[0,sin(t),cos(t)]); seam(t=>[sin(t),0,cos(t)]);
  for(let i of [-1,1])seam(t=>{let x=i*(.22+.42*cos(t)**2),h=sqrt(1-x*x);return [x,h*sin(t),h*cos(t)]})
 }
 c.restore();
 layer(kind+'-shade',()=>{
  D(0,0,r,R(-76,-100,308,...(tennis?['#ffffc275','#fafa5300','#7d900151','#1f490cdf','#022e3b']:['#fff0af80','#ff933800','#bf3e1146','#632334d4','#1c152e'])));
  E(0,0,r,r,R(0,0,197,'#0000','#0000','#0000','#0000','#0000','#0000','#0000','#0000','#0000','#97cde846'));
  if(tennis) for(let j=0;j<1800;j++){let q=rnd()*T,d=195+6*rnd();line(192*cos(q),192*sin(q),d*cos(q+.01),d*sin(q+.01),sin(q)+cos(q)<0?'#ffff91bd':'#aed45791',.62)}
 })
}
let surface, lut, tile,pix,lutN;
function ceres(a){
 const w=960,h=480,n=512;
 if(!surface){
  seed=2384;
  let v=new Float32Array(w*h);
  for(let m=4;m<=512;m*=2){
   let g=Float32Array.from({length:m*m},()=>rnd()-.5);
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    let X=x/w*m,Y=y/h*m,i=floor(X),j=floor(Y),s=X-i,t=Y-j,J=(j+1)%m*m,I=(i+1)%m;
    v[x+y*w]+=((g[i+j*m]*(1-s)+g[I+j*m]*s)*(1-t)+(g[i+J]*(1-s)+g[I+J]*s)*t)*(m>128?7:45)
   }
  }
  let pits=new Float32Array(w*h);
  let groove=Float32Array.from({length:1252},(_,j)=>{let d=j/1000;return .17*Math.exp(-((d-.89)**2)*80)-.3*max(0,1-d**3)+.095*Math.exp(-d*d*50)});
  for(let p=0;p<1800;p++){
   let r=2+50*pow(rnd(),15),cx=floor(rnd()*w),cy=floor(rnd()*h),stretch=1/max(.4,sin(cy/h*PI));
   let u=Math.ceil(r*1.3),q=Math.ceil(u*stretch);
   for(let j=-u;j<=u;j++)for(let i=-q;i<=q;i++){
    let d=sqrt(i*i/(stretch*stretch)+j*j)/r;if(d>1.25||cy+j<0||cy+j>=h)continue;
    let k=(cy+j)*w+(cx+i+w)%w;
    pits[k]=pits[k]*min(1,d*.7+.38)+min(25,r)*groove[floor(d*1000)]
   }
  }
  surface=new Uint8ClampedArray(w*h);
  for(let k=w;k<w*h-w;k++)surface[k]=142+v[k]+(pits[k+w+1]-pits[k-w-1])*17+(rnd()-.5)*39;
  for(let j=0;j<24;j++){let cy=floor(.44*h+rnd()*10),cx=floor(.55*w+rnd()*16);for(let k=-1;k<=1;k++)surface[cx+w*cy+k]=252}
  tile=document.createElement('canvas');tile.width=tile.height=n;lut=new Float32Array(n*n*5);lutN=0;pix=tile.getContext('2d').createImageData(n,n);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   let x=(i-n/2)/(n*.495),y=(j-n/2)/(n*.484),z=1-x*x-y*y;if(z<0)continue;
   z=sqrt(z);let light=.105+.99*pow(max(0,-x*.56-y*.47+z*.69),.7);
   lut[lutN++]=(j*n+i)*4;lut[lutN++]=floor((.5+Math.atan2(x,z)/T)*w);lut[lutN++]=floor((.5+Math.asin(y)/PI)*(h-2)+1)*w;lut[lutN++]=light;lut[lutN++]=pow(1-z,4)*.48
  }

 }
 const tc=tile.getContext('2d'),im=pix,data=im.data,shift=floor((a/T%1+1)*w);
 for(let i=0;i<lutN;i+=5){
  const k=lut[i],v=surface[(lut[i+1]+shift)%w+lut[i+2]]*lut[i+3],e=lut[i+4];
  data[k]=v*1.05+e*68;data[k+1]=v+4+e*120;data[k+2]=v*.91+17+e*174;data[k+3]=255
 }
 tc.putImageData(im,0,0);c.rotate(.17);c.drawImage(tile,-198,-198,396,396)
}
function bug(a,t){
 c.rotate(-.4+.5*sin(a)); c.scale(.872+.04*cos(a),.84);
 const indigo='#142035',jewel=R(-22,-120,110,'#51778a','#1c2c42','#111226');
 for(let i of [-1,1]){
  c.save();c.scale(i,1);
  for(let j=0;j<3;j++){
   c.save();c.translate(78,-64+j*85);c.rotate(-.67+j*.68+.035*sin(t*3+j+i));
   let d='M0 0L58 -7L87 24L100 21';
   S(d,'#111527',12);S(d,'#365063',6);D(57,-8,8,'#1c2234');D(57,-11,3,'#6c8aa8');D(99,21,6,'#1e273f');
   c.restore()
  }
  S('M28 -116Q67 -153 89 -188',indigo,5);E(88,-187,6,12,indigo,'#557393',1,.45);
  c.restore()
 }
 E(0,-115,55,45,jewel,'#5f7688',2);
 for(let i of [-1,1]){
  E(45*i,-133,13,19,'#111526','#496282',2,-i*.4);D(46*i-4,-140,4,'#fff')
 }
 E(0,-71,92,69,jewel);
 for(let i of [-1,1])E(62*i,-101,19,29,'#fff7d9',null,0,-i*.53);
 c.translate(0,47);
 E(0,4,127,142,'#160f21','#42516e',1);
 let offset=23*sin(a);
 E(0,0,126,141,R(-52,-70,221,'#ffad63','#ff5031','#ea1220','#a4071a','#300d2b'));
 c.save();c.translate(offset,0);
 for(let i of [-1,1]){
  for(let [x,y,u,v,q] of [[73,-65,20,24,.66],[79,21,25,29,-.2],[40,86,24,20,.38]]){
   let adjust=1-offset*i/120;
   E(x*i*adjust,y,u*adjust,v,indigo,null,0,q*i)
  }
 }
 E(0,-103,25,21,indigo);c.restore();
 let d='M0 -141 Q'+offset*2+' 0 0 141';
 S(d,'#8a0c20',6);S(d,'#270f26',2);
 for(let i of [-1,1]){
  c.save();c.scale(i,1);
  let sh=i==1?'#fff8ea46':'#fff7d522';
  E(47,-57,46,76,L(50,-127,80,1,sh,'#fff0'),null,0,-.55);
  S('M35 -118Q80 -100 94 -64',sh,7);c.restore()
 }
 E(-71,-69,14,34,'#fff8e8ab',null,0,.58);
 E(-92,-26,6,9,'#fff6ceaa');
 S('M80 98Q113 72 120 23','#f6867885',5)
}
function kid(a,t){
 const edge='#233659',blue='#2e5279',warm='#ff8739',snow=L(0,17,0,150,'#f7fbff','#9bbcdc','#527199');
 c.rotate(-.07+.08*sin(a)); c.scale(.909,.909);c.translate(0,-9);
 B(-82,-53,164,167,21,L(-82,0,82,0,'#859ebe','#354264','#3a6284'),edge,3);
 for(let i of [-1,1]){
  c.save();c.scale(i,1);c.translate(30,101);c.rotate(-.25-i*.13+.09*sin(a));
  B(-23,-20,49,95,14,L(-22,0,25,0,'#779aba','#fff','#bcdfea','#819bbf'),blue,3);
  B(-23,21,48,8,3,warm);B(-23,31,48,5,2,blue);B(-24,56,50,16,4,edge);
  B(-25,63,67,34,14,L(0,65,0,93,'#f7fcfa','#8bb2da'),blue,3);B(-25,86,68,12,6,edge,'#7094b9',2);
  for(let j=-14;j<40;j+=10)line(j,94,j+1,98,'#85a3bf',2);
  c.restore();
  c.save();c.scale(i,1);c.translate(53,31);c.rotate(i>0?-.2+.08*sin(t*2):1.51);
  const sleeve='M0 0Q37 28 71 -23';S(sleeve,blue,50);S(sleeve,snow,44);S('M0 -9Q37 15 62 -30','#fbffff',12);
  c.translate(64,-14);c.rotate(.57);
  B(-23,-24,46,28,6,blue);B(-22,-14,44,9,3,warm);
  c.rotate(.14*sin(t*2));B(-20,-56,40,34,14,'#f2f6ff',blue,2);
  for(let j=0;j<4;j++)B(-20+j*10,-65-6*sin(j),10,26,5,L(0,-62,0,-39,'white','#cbe4fa'),'#91abcc',1);
  E(-18,-41,8,17,'#f1f8ff','#a8c4df',2,-.56);c.restore()
 }
 B(-60,-16,120,138,26,L(-65,0,65,0,'#9dbadd','#fff','#dceffc','#8aaad3'),edge,3);
 B(-60,85,120,19,7,blue);B(-17,84,34,21,5,'#96afcb',edge,3);
 B(-37,29,74,48,11,'#7691b5',blue,3);B(-32,32,64,40,8,edge);
 for(let i=0;i<3;i++){D(-20+19*i,45,6,['#f47735','#ffcf54','#5de4db'][i]);B(-21,57+i*4,42-7*i,2,1,'#63afcd')}
 let u=sin(a)*27;
 E(0,4,70,22,blue,edge,3);E(0,-2,73,18,warm);
 for(let i of [-1,1]){
  B(i*104-14,-121,28,66,12,snow,blue,3);B(i*112-6,-111,12,42,6,warm);
 }
 E(0,-91,110,106,R(-46,-169,184,'#fff','#f3f9fd','#a8c8e5','#56719e'),edge,3);
 c.save();c.translate(.61*u,0);E(0,-88,96,87,'#273852','#6280a3',4);
 const visor=new Path2D();visor.ellipse(0,-88,88,79,0,0,T);
 paint(visor,R(-31,-135,149,'#fff989','#e08b22','#7a3519','#1b1832'),'#ffb933',4);c.clip(visor);
 c.save();c.translate(.49*u,-80);
 E(0,0,73,73,'#332136');
 E(0,2,65,61,R(-23,-19,96,'#ffda94','#e99553','#9c452c'));
 P('M-68 -2Q-40 -4 -9 -35Q8 -10 56 -14L70 10L70 -72L-68 -72Z','#482432');
 for(let i of [-1,1]){
  E(27*i,2,6,9,'#21172b');D(27*i-2,-1,2.3,'#fff');
  E(40*i,15,11,6,'#ee704e99');S('M'+(i*27-8)+' -13 q 6 -6 15 -1','#642d27',3)
 }
 P('M-16 18 Q0 23 16 18Q13 38 -2 36Q-14 35 -16 18Z','#5c2130');E(0,31,8,4,'#fd8583');c.restore();
 E(0,-88,88,79,L(-61,-145,48,-33,'#ffefaa9c','#ffba3328','#ffac2c08','#ffba3335'));
 S('M-70 -121 Q-56 -146 -21 -155','#fff9d5c7',10);
 S('M50 -139Q83 -112 78 -84','#ffe29194',4);
 S('M-79 -102 L-80 -95','#fff9dbb0',8);
 c.restore()
}
function whale(a,t){
 c.rotate(.14*sin(a)-.13); c.scale(.944,.944);
 let fin='M-58 36Q-36 102 43 111Q33 93 -14 30Z',y=13*sin(a+t*.95);
 let fins=L(-38,30,12,97,'#184572','#5080a5','#b9e4ec');
 c.save();c.translate(27,-12);P(fin,fins);c.restore();
 c.save();c.translate(143,-21);c.rotate(.3*sin(a+t*.95));
 P('M-22 6Q5 -63 50 -73Q21 -49 20 -17Q46 -15 59 35Q34 9 8 15Q-12 17 -22 6',L(3,-55,20,38,'#70cbe7','#14497c','#3897bb'),'#91d7e786',1.4);c.restore();
 let body='M-191 5Q-194 -22 -160 -42Q-130 -59 -65 -59Q-8 -63 70 -29Q120 -10 150 '+(-32+y*.3)+'L155 '+(-12+y*.35)+'Q128 15 65 31Q-46 78 -140 51Q-191 31 -191 5Z';
 P(body,L(0,-60,16,74,'#88d9ed','#4285b2','#1c507d','#0c3252','#204564'),'#9be6fa',1.1);
 c.save();c.clip(new Path2D(body));
 layer('whaleskin',()=>{
  for(let i=0;i<1200;i++){
   const x=rnd()*350-190,u=rnd()*117-61;
   E(x,u,rnd()*6+.4,rnd()*2+.2,rnd()<.5?'#bce6f552':'#0628502b',null,0,.23)
  }
  S('M-190 -19Q-98 -97 79 -22','#c3eff99c',10)
 });
 c.translate(0,9*sin(a));
 let chin='M-195 3 Q-133 36 -52 28 Q-5 32 126 6 L107 87L-168 92Z';
 P(chin,L(-7,14,0,66,'#f0fbf4','#a7d9e6','#5193ae'),'#182c48',3);
 c.clip(new Path2D(chin));
 for(let j=0;j<14;j++)S('M'+(-205+j*3)+' '+(10+j*2)+' q87 '+(28+j*3)+' '+(256-j*9)+' 13','#316787a9',1.3);
 c.restore();
 let ey=12+9*sin(a);E(-85,ey,8,6,'#13253e','#4282a4',2);D(-87,ey-2,2.4,'#fff');
 c.save();c.translate(0,5*sin(a));c.rotate(.1*cos(t));P(fin,fins,'#8cc8da',1.2);S('M-50 43Q-30 90 40 109','#b3e3ef9c',3);c.restore();
 let alpha=c.globalAlpha;
 for(let k=0;k<13;k++){
  let v=(k*.618+t*.16)%1;
  c.globalAlpha=alpha*.75*sin(PI*v);let x=-112+sin(k*12+v*4)*18-v*30,h=-60-v*85,b=2+k%5;
  E(x,h,b,b,'#3781b399','#a8ecff',1);D(x-1,h-b*.5,b*.28,'#fff')
 }
}
function tower(a,t){
 c.scale(.98,.981);c.translate(0,-1);
 const phi=a+.28,cs=cos(phi),sn=sin(phi),faces=[];
 function map(x,z,y){return [x*cs-z*sn,y+.095*(x*sn+z*cs)]}
 function beam(p,q,color,w){line(...p,...q,color,w)}
 function panel(y,Y,r,R,d){
  for(let i=0;i<4;i++){
   let s=i%2?-1:1,u=i<2?-1:1;
   let p=map(s*r,u*r,y),q=map(s*R,u*R,Y);
   let light=s*sn+u*cs;
   faces.push([light,()=>{
    let left=[p[0]-d,p[1]],right=[p[0]+d,p[1]],l=[q[0]-d,q[1]],h=[q[0]+d,q[1]];
    let bright=light<0?'#96715a':'#f4bd76';
    beam(p,q,light<0?'#3d3037':'#905748',d*2);beam(left,l,bright,2);beam(right,h,bright,2);beam(left,h,bright,1.5);beam(right,l,bright,1.5);beam(left,right,bright,1.1)
   }])
  }
 }
 const body=[[-151,3],[-92,5],[-25,11],[20,17],[89,33],[128,48],[184,72]];
 for(let j=1;j<body.length;j++){
  let [y,r]=body[j-1],[Y,R]=body[j],n=6;
  for(let i=0;i<n;i++)panel(y+i*(Y-y)/n,y+(i+1)*(Y-y)/n,r+i*(R-r)/n,r+(i+1)*(R-r)/n,min(10,r*.18+2))
 }
 faces.sort((a,b)=>a[0]-b[0]).forEach(a=>a[1]());
 let h=abs(sn)+abs(cs);
 for(let [y,r,w] of [[-147,10,8],[19,26,8],[90,46,13]]){
  let x=r*h;B(-x,y-w/2,x*2,w,1,L(0,y-w/2,0,y+w/2,'#fdd38d','#c78540','#6c423d'));
  for(let k=-x+2;k<x-1;k+=4)B(k,y-w/2+2,2,w*.52,.5,'#5e3534');
  line(-x,y+w*.25,x,y+w*.25,'#ffdb90',1.5);
  if(y>0)for(let i of [-1,1])S('M0 '+(y+w*.5)+' Q'+(x*.83*i)+' '+(y+w*.5)+' '+(x*1.1*i)+' '+(y+x*.99),'#b27344',4)
 }
 for(let s of [-1,1])for(let u of [-1,1]){
  let p=map(s*72,u*72,184);B(p[0]-13,p[1]-5,26,10,1,'#cf9d76');line(p[0]-14,p[1]+4,p[0]+14,p[1]+4,'#8e5843',4);
 }
 B(-5,-169,10,19,2,'#f6c980');B(-2,-194,4,27,2,'#f7d5b9');D(0,-194,3,'#ff7557');
 seed=177;
 for(let j=0;j<128;j++){
  let y=rnd()*317-140,x=(4+pow((y+140)/317,2.55)*62)*(j%2?1:-1)*h;
  let z=1+sin(t*2+j*62);
  D(x,y,5+z,R(x,y,5+z,'#ffdd808a','#ffae4500'));D(x,y,.7+.48*z,'#ffecad')
 }
}
const landscape=(()=>{
  const cache={}, {max,min,floor,sin,cos,pow,exp,sqrt,hypot,abs,PI}=Math;
  let seed=5;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296,
        lerp=(x,y,r)=>x+(y-x)*r, sat=n=>min(1,max(n,0)),
        mix=(a,b,r)=>a.map((v,i)=>lerp(v,b[i],sat(r))),rgb=(p)=>'rgb('+p.map(x=>Math.round(min(255,max(0,x)))).join(',')+')';
  const noiseTable=Float32Array.from({length:65536},rnd);
  const at=(x,y)=>noiseTable[(x&255)+((y&255)<<8)];
  function n(x,y){
    const i=floor(x),j=floor(y),a=x-i,b=y-j;
    return lerp(lerp(at(i,j),at(i+1,j),a),lerp(at(i,j+1),at(i+1,j+1),a),b);
  }
  function rough(x,y){return n(x/9,y/9)*.35+n(x/4,y/4)*.28+n(x/2,y/2)*.18+n(x,y)*.14+n(x*2,y*2)*.05}
  function layer(name,paint){
    if(cache[name])return cache[name];
    let canvas=typeof document!=='undefined'? document.createElement('canvas') : new OffscreenCanvas(800,800);
    canvas.width=canvas.height=800;
    let g=canvas.getContext('2d');
    g.setTransform(2,0,0,2,400,400); seed=1715;
    paint(g);return cache[name]=canvas;
  }
  function trace(g,points){
    g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.closePath();
  }
  function poly(g,points,color){trace(g,points);g.fillStyle=color;g.fill()}
  function cloud(g,x,y,s,stretch,t){
    g.save();g.translate(x,y);g.scale(s,s*stretch);
    g.rotate(.05*sin(t));
    let glow=g.createLinearGradient(0,-14,0,11);glow.addColorStop(0,'#fff9ea');glow.addColorStop(.55,'#f1edff');glow.addColorStop(1,'#95bded');
    g.fillStyle=glow;g.beginPath();
    [[-27,3,10,4],[-16,0,11,7],[-4,-2,13,11],[8,1,13,9],[18,4,13,5],[28,6,11,2]].forEach(([a,b,r,h],i)=>{g.moveTo(a+r,b);g.ellipse(a,b+sin(i+t)*.6,r,h,0,0,PI*2)});
    g.fill();g.restore();
  }
  function summit(g,outline,ridge,foot,far){
    const section=(line,y)=>{
      for(let i=1;i<line.length;i++){
        const [a,b]=line[i-1],[c,d]=line[i];
        if(y<=d)return lerp(a,c,(y-b)/(d-b||1));
      }return line[line.length-1][0];
    };
    let summitY=outline[0][1];
    for(let side=0;side<2;side++){
      let edge=outline[side+1],dayside=side===0;
      let width=far?10:26;
      let prev=[];
      const ridgeX=y=>section(ridge,y)+4*(n(y/8,1)-.5)+1.2*(n(y/2,1)-.5);
      for(let row=0;row<=42;row++){
        let v=row/42,y=lerp(summitY,foot,Math.pow(v,1.15)),r=ridgeX(y);
        let e=section(edge,y)+(6+v*8)*(n(y/3,2+side)-.5)*min(1,v*10);
        const current=[];
        for(let j=0;j<=width;j++){
          let u=j/width;
          let x=lerp(r,e,u)+(j===0||j===width?0:((rnd()-.5)*6+8*sin(u*18+v*3)*sin(PI*u))*min(1,v*3));
          current.push([x,y+(j===0||j===width?0:(rnd()-.5)*9*Math.sqrt(v))]);
        }
        for(let j=1;j<=width&&row;j++){
          let u=j/width;
          const crag=.45*n(u*16+v*2,v*2)+.3*n(u*40,v*3)+.25*n(13*u,19*v);
          const snow=sat((crag-.4-v*.16)*9+.83-v*.58+(v<.15?.65:0)+(dayside?.1:-.16));
          const shade=dayside?mix([68,74,116],[172,134,137],crag-.2):mix([18,30,68],[45,63,111],crag);
          const ice=dayside?mix([255,225,178],[218,232,255],v*1.25):mix([174,204,241],[79,125,198],v);
          const tint=(k)=>{
            let base=mix(shade,ice,snow+(rnd()-.5)*.53);
            if(dayside&&u>.88&&v<.65)base=mix(base,[255,231,198],.7);
            if(!dayside&&j<3&&v<.58)base=mix(base,[221,233,252],.45*rnd());
            if(far)base=mix(base,[110,154,215],.58);
            return rgb(base.map(value=>value+k));
          };
          for(let i=0;i<2;i++){
            const a=prev[j-1],b=prev[j],c=current[j],d=current[j-1];
            let points=(j%2)?(i?[a,b,c]:[a,c,d]):(i?[a,b,d]:[b,c,d]);
            poly(g,points,tint((rnd()-.5)*32));
            g.strokeStyle=g.fillStyle;g.lineWidth=.55;g.stroke();
          }
        }
        prev=current;
      }
    }
  }
  function mountain(g,angle,t){
    let a=sin(angle);
    const draw=(name,offset,fn)=>g.drawImage(layer(name,fn),-200+offset,-200,400,400);
    g.save();g.scale(.975,.97);g.translate(0,-2);g.rotate(.045*sin(angle*.7));g.transform(1,0,a*.046,1,0,0);
    draw('distant',-a*11,c=>{
      summit(c,[[-119,-59],[[-119,-59],[-131,-50],[-144,-24],[-159,-14],[-183,24],[-158,85]],[[-119,-59],[-95,-43],[-85,-14],[-58,9],[-20,85]]],[[-119,-59],[-121,-13],[-87,70]],85,true);
      summit(c,[[128,-54],[[128,-54],[113,-45],[92,-14],[65,5],[55,72]],[[128,-54],[152,-20],[163,-16],[187,36],[167,72]]],[[128,-54],[136,-13],[118,72]],72,true);
    });
    g.globalAlpha*=.74;
    cloud(g,-124-a*6+8*sin(t*.24),12,1.39,1.15,t*.34);
    cloud(g,132-a*9+4*sin(t*.33),24,1.3,1,t*.34);
    g.globalAlpha/=.74;
    draw('summit',0,c=>{
      c.save();
      trace(c,[[-199,-199],[199,-199],[197,69],[175,100],[140,125],[117,146],[71,170],[17,188],[-41,185],[-120,151],[-167,111],[-199,72]]);c.clip();
      summit(c,[[13,-189],[[13,-189],[-8,-174],[-23,-148],[-47,-136],[-57,-117],[-70,-110],[-75,-85],[-99,-53],[-111,-43],[-131,-4],[-163,14],[-194,74],[-177,190]],[[13,-189],[24,-182],[38,-161],[64,-138],[80,-104],[85,-79],[100,-65],[117,-28],[146,16],[158,21],[188,57],[151,190]]],[[13,-189],[4,-169],[-13,-143],[-11,-124],[-20,-112],[-11,-90],[-31,-55],[-38,-28],[-56,-6],[-52,4],[-88,59],[-75,121],[-99,190]],190,false);
      c.globalCompositeOperation='source-atop';const fade=c.createLinearGradient(0,-58,0,190);fade.addColorStop(0,'#34457800');fade.addColorStop(.64,'#8fccef52');fade.addColorStop(1,'#27325c');c.fillStyle=fade;c.fillRect(-200,-195,400,395);c.restore();
      // Thin snow blown from the summit, and slivers of late light on the rock.
      c.globalCompositeOperation='source-atop';
      for(let i=0;i<1450;i++){
        let x=rnd()*290-145, y=rnd()*340-176, len=rnd()**2*13+1;
        let s=x<0?-1:1;
        c.globalAlpha=.13+rnd()*.34;
        poly(c,[[x,y],[x+.65+rnd()*.5,y+.7],[x+len*(s*.35+(rnd()-.5)*.65),y+len]],rnd()<.65?'#f8faff':'#152455');
      }
      c.globalCompositeOperation='source-over';
      for(let i=0;i<160;i++){
        let x=rnd()**1.8*91,y= -186+x*.16+(rnd()-.5)*(.22*x+6);
        c.globalAlpha=.14*rnd()*(1-x/91);
        poly(c,[[x+13,y],[x+33+rnd()*8,y+3],[x+24,y+2+rnd()*2]],'#e9faff');
      }
    });
    draw('foothills',a*7,c=>{
      summit(c,[[-120,21],[[-120,21],[-139,42],[-153,50],[-169,76],[-147,113],[-43,169],[3,190]],[[-120,21],[-106,50],[-81,68],[-58,105],[-18,124],[31,176],[2,189]]],[[-120,21],[-132,46],[-113,92],[-61,145],[2,190]],188,false);
      summit(c,[[130,37],[[130,37],[98,57],[69,91],[36,124],[7,134],[-32,181],[-12,190]],[[130,37],[158,55],[177,89],[159,103],[112,145],[46,178],[-2,190]]],[[130,37],[135,61],[97,112],[32,148],[-8,190]],188,false);
    });
    g.globalAlpha*=.84;
    cloud(g,-128+a*9+sin(t*.29)*8,81,1.46,.98,t*.14);
    cloud(g,115+a*11+cos(t*.25)*11,34,1.18,.8,t*.25);
    cloud(g,63+a*14+sin(t*.2)*9,134,1.48,.74,t*.28);
    cloud(g,130+cos(t*.22)*10,124,.46,.85,t*.22);
    g.restore();
  }
  function coast(c){
    const points=[[-90,-186],[-81,-181],[-67,-174],[-56,-165],[-49,-156],[-27,-151],[-16,-149],[-5,-146],[2,-141],[18,-136],[32,-128],[38,-127],[44,-123],[62,-119],[77,-111],[93,-95],[103,-82],[109,-68],[109,-57],[116,-49],[120,-39],[116,-35],[117,-26],[125,-25],[135,-31],[140,-28],[146,-13],[159,3],[180,26],[174,28],[163,39],[144,51],[131,57],[110,70],[102,72],[81,76],[75,81],[60,81],[44,87],[30,88],[19,99],[7,105],[-3,124],[-7,140],[-17,146],[-34,156],[-44,179],[-51,187],[-54,177],[-65,172],[-75,166],[-90,149],[-107,143],[-124,128],[-123,119],[-124,106],[-128,91],[-127,70],[-130,61],[-135,37],[-134,30],[-147,13],[-149,0],[-162,-16],[-168,-37],[-161,-49],[-160,-53],[-144,-62],[-131,-71],[-127,-81],[-114,-91],[-111,-99],[-115,-116],[-121,-139],[-121,-148],[-119,-158],[-117,-168],[-111,-173],[-103,-181]];
    let jag=[];
    for(let i=0;i<points.length;i++){
      let [x,y]=points[i],[xx,yy]=points[(i+1)%points.length];
      let count=hypot(xx-x,yy-y)*.9;
      for(let j=0;j<count;j++)jag.push([lerp(x,xx,j/count)+rnd()*1.7-1,lerp(y,yy,j/count)+rnd()*1.7-1]);
    }
    poly(c,jag.map(([x,y])=>[x*.93,y*.93]),'white');
    const dim=800,N=dim*dim,mask=c.getImageData(0,0,dim,dim).data,out=c.createImageData(dim,dim),rgba=out.data,
      dist=new Float32Array(N),h=new Float32Array(N);
    for(let i=0;i<N;i++)dist[i]=mask[i*4+3]>119?10000:0;
    function sweep(a){
      for(let i=a>0?dim+1:N-2-dim;a>0?i<N-dim-1:i>dim;i+=a){
        dist[i]=min(dist[i],dist[i-a]+.5,dist[i-a*dim]+.5,dist[i-a*(dim-1)]+.707,dist[i-a*(dim+1)]+.707);
      }
    }
    sweep(1);sweep(-1);
    const volcano=(x,y,r)=>{let d=(x*x+y*y)/(r*r);return d>6?0:exp(-d*.96)};
    for(let i=0;i<N;i++){
      let x=(i%dim)*.5-200,y=floor(i/dim)*.5-200;
      if(dist[i]===0){
        let d=hypot(x,y);
        if(d>198)continue;
        let fleck=n(x*.37,y*1.18)+n(x*.12,y*.65)*.5;
        let v=exp(-(x*x+y*y)*.000049),r=(i<<2);
        rgba[r]=8+fleck*8;rgba[r+1]=70+fleck*18+v*116;rgba[r+2]=162+fleck*21+v*56;rgba[r+3]=240*sat((198-d)*.065);
      } else {
        const v1=volcano(x+33,y-44,67),v2=volcano(x-8,y+61,54),v3=volcano(x-60,y-46,39),v4=volcano(x+99,y+18,32),v5=volcano(x+82,y+137,33);
        let z=v1*.88*(1-.14*v2)+v2*.88+v3*.27+v4*.41+v5*.29;
        let ridges=abs(n(x*.04,y*.045)-.5)+abs(n(x*.086,y*.092)-.5)*.46+abs(n(x*.19,y*.19)-.5)*.18;
        const flank=(x,y,r)=>{let d=hypot(x,y);if(d>r)return 0;
          let slope=sin(d*PI/r);
          return abs(n(Math.atan2(y,x)*15,d*.04)-.5)*slope*8;
        };
        const fold=flank(x+33,y-44,84)+flank(x-8,y+61,74)+flank(x+100,y+18,34)*.6;
        const factor=1-exp(-dist[i]*.044);
        h[i]=(z*44+ridges*(6+z*4)+fold+n(x*.56,y*.39)*1.1)*factor;
      }
    }
    // Reproject the spatter cones and the shore, from north to south.
    let exposed=new Float32Array(N);
    for(let i=dim+1;i<N-dim;i++){
      if(!dist[i])continue;
      let x=(i%dim)*.5-200,y=floor(i/dim)*.5-200;
      let z=h[i],b=rough(x,y),u=n(x*.29,y*.29),v=n(x*.61,y*.71);
      let shade=sat(.62+(.23*(h[i+1]-h[i-1])+.21*(h[i+dim]-h[i-dim])));
      let windward=sat(.5+x/115+.24*n(x*.02,y*.02));
      let lava=sat((z-22+8*b)/25+.46*n((x+35)/(abs(y-44)+25)*7,y*.016)-.52*windward);
      if(hypot((x-51)*.64,y-55)<8+b*17)lava=max(lava,sat(1.18-1.2*u+.38*b));
      let grass=mix([65,134,49],[11,117,63],windward);
      grass=mix(grass,[164,174,78],sat(1.55*b-.46));
      let rock=mix([64,64,68],[164,102,70],sat(1.45*b-.18));
      let col=mix(grass,rock,sat(lava*1.2));
      if(z>41)col=mix(col,[243,208,157],(z-41)*.14);
      if(dist[i]<1.25)col=mix([255,238,186],col,dist[i]*.71);
      let illumination=.4+.96*shade+.32*(v-.5)+.17*(u-.5);
      let k=i-dim*Math.round(z*2-6);
      let surfaces=max(1,1+Math.round(h[i-dim]*2-6)-Math.round(z*2-6));
      for(let step=0;step<surfaces;step++){
        let at=k-dim*step;
        exposed[at]=1;
        for(let j=0;j<3;j++)rgba[(at<<2)+j]=col[j]*illumination+(1-shade)*(j===2?21:3);
        rgba[(at<<2)+3]=255;
      }
    }
    for(let i=0;i<N;i++)dist[i]=exposed[i]?0:10000;
    sweep(1);sweep(-1);
    for(let i=0;i<N;i++)if(!exposed[i]&&dist[i]<29){
      let x=(i%dim)*.5-200,y=floor(i/dim)*.5-200;
      let q=n(x*.18,y*.21),p=n(x*.39,y*1.08),near=exp(-dist[i]*(.11+.058*q));
      let surf=sat(1.55-dist[i]*.57+q*.6-p*.4);
      if(abs(dist[i]-5+q*3)<.52)surf+=p*.34;
      const k=(i<<2);
      rgba[k]+=226*surf+23*near;
      rgba[k+1]+=129*near+95*surf;
      rgba[k+2]+=61*near+30*surf;
      rgba[k+3]=max(rgba[k+3],near*250);
    }
    c.resetTransform();c.clearRect(0,0,800,800);c.putImageData(out,0,0);
  }
  function island(g,angle,t){
    g.save();g.rotate(.14*sin(angle*.59));g.scale(1,.85+.045*cos(angle));g.transform(1,0,.08*sin(angle),1,0,0);
    g.drawImage(layer('island',coast),-200,-200,400,400);
    g.globalAlpha*=.86;
    for(const [x,y,s] of [[-127,-110,.62],[87,-100,.81],[128,37,.58],[85,54,.36],[-66,114,.7],[5,-21,.36],[-95,-85,.35],[-144,85,.36]]){
      cloud(g,x+sin(angle)*11+7*sin(t*.22+y),y+cos(angle)*4,s,.68,t*.26+x);
    }
    g.restore();
  }
  return function landscape(ctx,id,angle=0,time=0){
    (id==='mountain'?mountain:island)(ctx,angle,time);
  };
})();
window.drawFamiliar=function(ctx,id,angle=0,time=0){
 c=ctx;c.save();c.lineJoin=c.lineCap='round';seed=719;
 try{
  if(id==='kid')kid(angle,time);
  if(id==='ladybug')bug(angle,time);
  if(id==='tennis'||id==='basketball')ball(angle,id==='tennis');
  if(id==='ceres')ceres(angle);
  if(id==='whale')whale(angle,time);
  if(id==='tower')tower(angle,time);
  if(id==='mountain'||id==='island')landscape(c,id,angle,time)
 }finally{c.restore()}
};
})();
