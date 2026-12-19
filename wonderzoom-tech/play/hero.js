/* Cutaway phone. The three planes travel along the depth axis independently.
   Static textures are painted once at high resolution, then reprojected. */
const drawPhone=(()=>{
 const tau=2*Math.PI;
 const round=(c,x,y,w,h,r,f,s,l=1)=>{
   c.beginPath();c.roundRect(x,y,w,h,r);
   if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}
 };
 const disk=(c,x,y,r,f,s,l=1)=>{
   c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=f;c.fill();
   if(s){c.lineWidth=l;c.strokeStyle=s;c.stroke()}
 };
 function stops(g,a){
   a.forEach((s,i)=>g.addColorStop(i/(a.length-1),s));return g
 }
 const grad=(c,x,y,u,v,...a)=>stops(c.createLinearGradient(x,y,u,v),a);
 const glow=(c,x,y,r,col,mid)=>{
   disk(c,x,y,r,stops(c.createRadialGradient(x,y,0,x,y,r),[col,mid||col.slice(0,7)+'45',col.slice(0,7)+'00']))
 };
 const alloy=(c,delta=0)=>grad(c,-56,-204+delta,40,201+delta,'#102444','#91b8ce','#f5ffff','#87b2cf','#23375a','#162544','#405574','#869cb7','#f3fdff','#a6c0d8','#273455');
 function banner(c){
   c.save();
   round(c,-87,-183,174,366,21,'#080c1c');c.clip();
   c.fillStyle=grad(c,14,-184,-52,158,'#030e33','#093897','#064cbb','#170b6d','#320965','#160835');c.fillRect(-89,-187,178,375);
   glow(c,-77,-169,169,'#2e11c5','#3723e022');glow(c,84,-48,160,'#01bbfd','#0085ff42');
   // Bands of reflected light across the glass.
   function sweep(ctrl,tail,palette,glints){
     let n=210;
     for(let i=0;i<=n;i++){
       let f=i/n,h=f**1.15,coords=ctrl.map((x,j)=>x+(tail[j]-x)*h);
       let j=f*(palette.length-1),lo=Math.min(Math.floor(j),palette.length-2);
       const rgb=(k)=>parseInt(palette[k].slice(1),16);
       let a=rgb(lo),b=rgb(lo+1);
       const mix=m=>Math.round(((a>>m)&255)*(1-j+lo)+((b>>m)&255)*(j-lo));
       c.strokeStyle='rgb('+mix(16)+','+mix(8)+','+mix(0)+')';
       c.lineWidth=2.5;c.beginPath();c.moveTo(coords[0],coords[1]);c.bezierCurveTo(...coords.slice(2,8));c.bezierCurveTo(...coords.slice(8));c.stroke();
       if(i%glints===0){c.lineWidth=.45;c.strokeStyle='#ffffff2b';c.stroke()}
     }
   }
   sweep([-110,-45,-48,-137,19,-9,121,-152,173,-212,173,-258,179,-302],
         [-110,84,-66,-47,78,-53,139,-104,187,-175,188,-239,190,-241],
         ['#3c7aff','#063ef8','#026bfe','#038ff9','#35f2ff','#008deb','#033096','#051b6e','#0d1151'],10);
   sweep([117,-134,35,-89,87,35,-63,11,-124,2,-150,65,-151,93],
         [129,-120,-36,-81,35,42,-46,106,-173,171,-118,136,-130,180],
         ['#112997','#2189ec','#03e6fd','#90ffff','#179bfb','#1748ed','#2b12bc','#180665','#100747'],6);
   sweep([-108,-138,-26,-78,-140,35,47,60,102,67,87,183,170,145],
         [-165,17,-155,-16,-102,192,-4,179,115,181,132,130,130,219],
         ['#642afd','#5415dc','#320170','#2e0b71','#6018f4','#b33cf9','#ff50a0','#ff7960','#fff29c','#ff9632','#fc401c','#bf1f48','#62134f','#281351'],8);
   c.globalCompositeOperation='screen';
   glow(c,-60,54,100,'#fb581a','#f9403721');glow(c,44,128,105,'#ff5507','#ff5a0b27');
   glow(c,41,-47,112,'#09f4ff','#05f0ff48');
   c.globalCompositeOperation='source-over';
   c.fillStyle=grad(c,-90,-170,50,24,'#bdefff39','#ffffff12','#ffd8fb00');
   c.beginPath();c.moveTo(-100,-192);c.lineTo(77,-192);c.lineTo(-90,94);c.fill();
   round(c,-23,-176,46,12,6,'#020416','#94a8d155',.9);
   disk(c,14,-170,3,'#111431');disk(c,14,-170,1.6,'#1f3e7b');disk(c,13.5,-171,.6,'#8fbcff');
   round(c,-30,174,60,3,1.5,'#fefeffe8');c.restore()
 }
 function camera(c,x,y,r){
   disk(c,x,y,r+1,'#0a1729','#0c3641',2);disk(c,x,y,r,alloy(c,12),'#c0deff',.8);
   disk(c,x,y,r-3,'#060916','#415578',1);
   disk(c,x,y,r*.67,grad(c,x-r*.3,y-r*.6,x+r*.2,y+r*.6,'#40587d','#02061a','#0d142a','#120c4b','#385394'),'#426789',.7);
   disk(c,x,y,r*.42,'#010213');glow(c,x+r*.17,y-r*.16,r*.25,'#4673d0');glow(c,x-r*.27,y+r*.29,r*.19,'#8d49fa');
   disk(c,x-r*.28,y-r*.33,r*.08,'#bbfffc')
 }
 function inside(c){
   round(c,-90,-186,180,372,22,'#0c172d','#98bdda',1);
   round(c,-84,-180,168,360,18,grad(c,-70,-165,70,158,'#097e75','#034947','#042e36','#0c8874'),'#4fccc4',1);
   let seed=901,rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   for(let i=0;i<142;i++){
     let x=-78+rand()*151,y=-170+rand()*312;
     c.beginPath();c.moveTo(x,y);c.lineTo(x,y+12);c.lineTo(x+7,y+19);c.lineTo(x+7,y+34);
     c.strokeStyle=i%4?'#15d4aa79':'#ffbd40bc';c.lineWidth=.64;c.stroke();
     disk(c,x+7,y+34,1,'#f5ca62');
   }
   for(let j=0;j<2;j++)for(let i=0;i<27;i++){
     let y=-166+i*12.45,x=j?71:-76;
     round(c,x,y,6,9,.6,'#091a2d','#6ddfd3',.55);
     round(c,x,y+1,6,2,.5,'#eed890');round(c,x,y+6,6,2,.5,'#d6ae67')
   }
   for(let i=0;i<60;i++){
     let x=-68+rand()*124,y=-168+rand()*330;
     round(c,x,y,7,4,.7,i%4?'#131e2d':'#f5a03c','#75beaa',.42);
     c.fillStyle='#ffeda6';c.fillRect(x,y,1.5,4);c.fillRect(x+5.5,y,1.5,4)
   }
   for(let x of [-75,77])for(let y of [-169,169,-42,103]){
     disk(c,x,y,4,'#dec178','#ecfded',.5);disk(c,x,y,1.9,'#354150')
   }
   round(c,-67,-162,62,116,9,'#061e35','#739cba',1.5);
   camera(c,-36,-132,25);camera(c,-36,-78,25);
   round(c,2,-170,61,31,4,alloy(c),'#88d9ff',.7);
   round(c,5,-166,55,24,2,'#435577');
   for(let j=0;j<13;j++)round(c,10+j*3.6,-163,1.3,18,0,'#9facbf');
   round(c,11,-54,47,19,2,'#0d1322','#ffbb48',.8);
   round(c,-68,-26,135,158,6,alloy(c),'#76ffd4',1);
   round(c,-65,-23,129,152,5,grad(c,-99,12,118,98,'#010a15','#243340','#0a1625','#081427'));
   for(let i=0;i<9;i++){
     c.strokeStyle=grad(c,0,0,60,95,'#de7231','#ffda8e','#ae562a');c.lineWidth=1.07;
     c.beginPath();c.arc(0,52,48-i*1.86,0,tau);c.stroke();
   }
   round(c,-54,142,81,28,3,'#172334','#9fc9e4',1);round(c,-48,147,69,18,2,'#0e1521');
   for(let i=0;i<7;i++)round(c,34+4.3*i,143,2.8,22,1,'#faba43');
   // Glowing processor and its gold contacts
   c.save();c.translate(33,-98);
   for(let j=0;j<4;j++){
     for(let i=-6;i<=6;i++)round(c,i*4.15,-33,2,6,.5,'#ffd473');c.rotate(Math.PI/2)
   }
   round(c,-28,-28,56,56,4,'#081129','#ffc942',2);
   round(c,-23,-23,46,46,1,grad(c,-24,-23,21,24,'#fec351','#764235','#e9951c','#ffdb44'),'#fffbe4',1.5);
   for(let x=-20;x<19;x+=10)for(let y=-20;y<19;y+=10){
     round(c,x,y,9,9,0,rand()<.5?'#fff6b6':'#ffc933','#fff5aa',.75)
   }
   c.restore()
 }
 let layers;
 function texture(cb){
   let p=document.createElement('canvas');p.width=600;p.height=1200;
   let c=p.getContext('2d');c.scale(3,3);c.translate(100,200);cb(c);return p
 }
 function slab(c,thick,rim,tex){
   const fill=alloy(c);
   for(let i=thick;i>0;i-=.78)round(c,-95+i,-191+i*.56,190,382,28,fill,i>thick-.5?'#71ccfb':'',.9);
   round(c,-95,-191,190,382,28,rim,grad(c,-88,-168,90,168,'#f6feff','#749fcb','#309dff','#ecfbff'),1.9);
   round(c,-92,-188,184,376,25,'#030920','#7695b0',1);
   if(tex)c.drawImage(tex,-100,-200,200,400)
 }
 return function drawPhone(c,rot,t,amt=0){
   if(!layers)layers=[texture(banner),texture(inside)];
   const tilt=Math.sin(rot)*.65,sep=amt,drift=Math.sin(.98*t);
   const offset=49+sep*45+drift*1.4, lift=13-sep*8, depth=1-.11*sep;
   c.save();c.translate(0,-2+drift*2);
   const project=(k)=>{
     c.translate(k*offset,k*lift);
     c.transform((.91+tilt*.18)*depth,.225-.14*sep+tilt*.15,-.315+.173*sep+tilt*.205,(.88-.04*sep)*depth,0,0);
   };
   c.save();project(1);slab(c,11,'#4d7797',layers[1]);
   const pulse=.5+.5*Math.sin(t*3);
   glow(c,33,-98,54+pulse*11,'#fffbcf87','#ffb10d42');
   if(sep>.04){
    c.globalAlpha=sep;
    round(c,-3,-134,72,72,6,null,'#ffe475',1.8+1.2*pulse);
    for(let k=0;k<2;k++){
      let r=(t*.65+.5*k)%1;c.globalAlpha=(1-r)*sep;
      disk(c,33,-98,38+18*r,'#ffffff00','#ffdf6b',1.7)
    }
   }
   glow(c,61,127,15,'#b2ffdd','#00ff98a9');disk(c,61,127,2.2,'#f0ffaf');
   c.restore();
   c.save();project(0);
   c.globalAlpha=.74-.44*sep;
   round(c,-94,-188,188,376,26,grad(c,-70,-167,100,190,'#003874','#142859','#2f9edc','#08294c'),'#6adefd',2.1);
   round(c,-89,-182,178,364,21,null,'#70e6ff',1);
   for(let i=0;i<20;i++){
    let y=-135+i*13;
    c.beginPath();c.moveTo(58,y);c.lineTo(66,y+8);c.lineTo(66,y+20);c.lineTo(81,y+35);c.strokeStyle='#45cdf8';c.lineWidth=.8;c.stroke()
   }
   c.restore();
   c.save();project(-1);
   slab(c,7,'#3c567b',layers[0]);
   const z=Math.sin(t*.56)*240;
   round(c,-95,-191,190,382,28,null,grad(c,-30,z-90,30,z+90,'#55aaff00','#ffffff19','#ffffff','#4db7ff36','#80d9ff00'),1.9);
   for(let y of [-104,-49,0]){
     round(c,-96.4,y,2.6,32,1,alloy(c),'#caddf4',.7)
   }
   round(c,95,-58,3.5,53,1.6,'#536788','#9ecaf3',.8);
   round(c,-15,-187,30,1.6,.8,'#70839a');
   c.restore();c.restore()
 }
})();

function circuitSky(c,w,h,mobile){
 let seed=1442;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const tau=Math.PI*2,base=mobile?w*.5:w*.69,cy=h*(mobile?.29:.435),unit=Math.min(w,h)*(mobile?.8:.68);
 function point(x,y,r,clr){
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=clr;c.fill()
 }
 function beam(x,y,r,color,opacity){
  c.save();c.globalAlpha*=opacity;
  let g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'#ffffff');g.addColorStop(.1,color);g.addColorStop(.29,color+'5a');g.addColorStop(1,color+'00');
  point(x,y,r,g);point(x,y,r*.073,'#efffff');c.restore()
 }
 // Faint double-exposed copper traces at the edges.
 c.save();
 c.translate(base,cy);
 for(let side of [-1,1]){
   c.save();c.scale(side,1);
   for(let n=-4;n<=4;n++){
     let y=unit*(n*.18+rand()*.056);
     const bend=(n%2?1:-1)*unit*(.09+rand()*.105);
     let x0=(.04+rand()*.36)*unit,x1=x0+unit*(.16+rand()*.27);
     for(let j=0;j<5;j++){
       let a=x0+rand()*unit*.103,b=y+j*unit*.0145;
       let d=x1-j*Math.sign(bend)*unit*.0062,e=d+Math.abs(bend),f=e+unit*(.1+rand()*.5);
       let bright=j===3&&n%2===0;
       let hue=(n+j)%7===0?'#ffbb57':(n+j)%4===1?'#6497ff':'#39deff';
       const stroke=c.createLinearGradient(0,0,w*.57,0);
       stroke.addColorStop(0,hue+'0a');
       stroke.addColorStop(.54,hue+(bright?'92':'43'));
       stroke.addColorStop(1,hue+'12');
       c.strokeStyle=stroke;c.lineWidth=bright?1.6:.83;
       c.beginPath();c.moveTo(a,b);c.lineTo(d,b);c.lineTo(e,b+bend);c.lineTo(f,b+bend);
       c.lineTo(f+unit*.083,b+bend+unit*.083);c.lineTo(f+unit*.38,b+bend+unit*.083);c.stroke();
       point(a,b,rand()*1.9+1.1,hue+'6b');point(a,b,1.2,'#053462');
       if(bright||rand()<.12)beam(a,b,8+rand()*11,hue,.92);
       if(rand()>.63)beam(d,b,rand()*13+6,hue,rand()*.85+.15);
     }
   }
   c.restore()
 }
 c.restore();
 for(let i=0;i<w*h/1220;i++){
   const x=rand()*w,y=rand()*h,col=i%6?'#57bcff':'#ffc472',j=rand();
   if(j>.947)beam(x,y,3+rand()*8,col,.6+rand()*.4);
   else point(x,y,.35+1.03*rand()**2,i%4?'#7ac2ff83':'#ffd890a4');
 }
}
