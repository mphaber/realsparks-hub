/* Dot to Everywhere Tech. Orthographic cut metal, silicon and board models.
   Local X and Y lie on the circuit board. Z is distance above its surface.
   Complex etched patterns are generated once, so each rotation just projects them. */
var drawChips = (function () {
  'use strict';
  const pi=Math.PI, TAU=2*pi, cache=new Map();
  const gold=['#824313','#efac37','#ffdf82','#fff4bf','#dd841e','#ffda66','#feeaa0','#a65d21'];
  const silver=['#788ca4','#e4faff','#a9b7c4','#fcffff','#93a9bf','#eaf8ff','#768aa3'];
  const dark=['#414966','#1b223c','#111930','#263450','#192642'];
  function ramp(c,x,y,u,v,colors) {
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));
    return g
  }
  function seed(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
  function poly(c,pts){
    c.beginPath();c.moveTo(...pts[0]);
    for(let n=1;n<pts.length;n++)c.lineTo(...pts[n]);
    c.closePath()
  }
  function line(c,pts,col,width=1){
    c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...pts[0]);
    for(let n=1;n<pts.length;n++)c.lineTo(...pts[n]);c.stroke()
  }
  function dot(c,x,y,r,col){
    c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()
  }
  function rect(c,x,y,w,h,col){
    c.fillStyle=col;c.fillRect(x,y,w,h)
  }
  function frame(c,x,y,w,h,col,s=1){
    c.lineWidth=s;c.strokeStyle=col;c.strokeRect(x,y,w,h)
  }
  function corner(x,y,w,h,r=1) {
    return [[x+r,y],[x+w-r,y],[x+w,y+r],[x+w,y+h-r],[x+w-r,y+h],[x+r,y+h],[x,y+h-r],[x,y+r]]
  }
  function round(x,y,w,h,r=1) {
    const p=[];
    [[x+r,y+r],[x+w-r,y+r],[x+w-r,y+h-r],[x+r,y+h-r]].forEach(([u,v],i)=>{
      for(let n=0;n<=6;n++){
        const a=pi+(i+n/6)*pi/2;
        p.push([u+Math.cos(a)*r,v+Math.sin(a)*r])
      }
    });
    return p
  }
  function texture(ctx,id,w,h,scale,fn) {
    if(!cache.has(id)){
      const img=typeof document!=='undefined'?document.createElement('canvas'):new ctx.canvas.constructor(1,1);
      img.width=w*scale;img.height=h*scale;
      const c=img.getContext('2d');c.scale(scale,scale);c.translate(w/2,h/2);
      fn(c,seed(1459));cache.set(id,img)
    }
    ctx.drawImage(cache.get(id),-w/2,-h/2,w,h)
  }
  // Banks of memory cells, logic blocks, buses and bonding pads.
  function silicon(c,rnd) {
    rect(c,-125,-125,250,250,'#0b183d');
    const mats=[
      ['#181f6c','#457dfc','#53f9f8'],['#36146a','#c62ec8','#ffaedc'],
      ['#052562','#12beb6','#baffd7'],['#392166','#8050dc','#69e7ff'],
      ['#0c315f','#347ed8','#79c3ff'],['#381d59','#e47456','#ffe06b']
    ];
    function tile(x,y,w,h,k,pattern){
      const [lo,mid,hi]=mats[k];
      rect(c,x,y,w,h,ramp(c,x,y,x+w,y+h,[lo,mid,lo]));
      frame(c,x+.4,y+.4,w-.8,h-.8,hi,.7);
      let a=x+2,b=y+2,W=w-4,H=h-4;
      rect(c,a,b,W,H,lo);
      if(pattern===1){
        const ww=(W-1)/2,hh=(H-1)/2;
        for(let i=0;i<4;i++){
          const X=a+(i%2)*(ww+1),Y=b+Math.floor(i/2)*(hh+1);
          rect(c,X,Y,ww,hh,mid);
          for(let j=1;j<hh;j+=1.84)rect(c,X+.3,Y+j,ww-.6,.64,hi+'ba');
          for(let j=3;j<ww;j+=5.2)rect(c,X+j,Y,.5,hh,lo+'c0')
        }
      }else if(pattern===2){
        for(let j=0;j<W-1;j+=1.55){
          rect(c,a+j,b,1.05,H,rnd()<.18?hi:mid);
          for(let m=0;m<5;m++) rect(c,a+j,b+rnd()*(H-2),.9,1.7,rnd()<.6?lo:hi);
        }
      }else{
        for(let i=0;i<H-2;i+=2.6){
          let j=0;
          while(j<W-2){
            let width=Math.min(2+rnd()*5.4,W-j);
            rect(c,a+j,b+i,width,2.15,rnd()<.23?hi:mid);
            rect(c,a+j,b+i,width,.55,hi+'ce');
            j+=width+.5
          }
        }
      }
    }
    for(let i=0;i<4;i++){
      let x=-105+i*54;
      tile(x,-106,48,31,[2,4,4,2][i],1);
      tile(x,-72,48,12,5,2);
      tile(x,59,48,28,[0,2,2,0][i],1);
      tile(x,90,48,16,1,0);
    }
    for(let i=0;i<2;i++){
      const x=i?62:-106;
      tile(x,-51,44,48,i?2:1,2);
      tile(x,2,44,49,i?0:3,0)
    }
    for(let x of [-52,2])for(let y of [-51,2]){
      tile(x,y,50,49,x===-52?(y<0?4:2):(y<0?3:1),0);
      tile(x+6,y+5,19,17,3,1);
      tile(x+26,y+5,19,17,0,2);
      tile(x+6,y+27,39,17,2,1)
    }
    for(let j=0;j<4;j++){
      c.rotate(pi/2);
      for(let n=0;n<4;n++){
        let col=['#df76ec','#4be4ff','#edc37f','#4af6fc'][n];
        line(c,[[-108,52+n*1.3],[-60+n,52+n*1.3],[-56+n,56+n*1.3],[52,56+n*1.3]],col,.48);
        line(c,[[-111-n,113],[-111-n,-111-n],[111,-111-n]],col,.63)
      }
      for(let n=-108;n<=108;n+=4.5){
        rect(c,n-1.5,-121,3,4.4,'#e4b36a');
        rect(c,n-1.3,-121,2.6,1.25,'#fffaca');
        if(n%9===0)rect(c,n,-116,.4,9,'#ffe0ad')
      }
      line(c,[[-125,107],[-114,96],[-114,-93],[-125,-104]],'#85eff7',.6);
      frame(c,-125,-125,250,250,'#a3efff',.8)
    }
  }
  function packaging(c,rnd){
    rect(c,-128,-128,256,256,ramp(c,-122,-56,116,92,['#293d60','#091327','#21344d','#101628']));
    for(let i=0;i<4;i++){
      c.rotate(pi/2);
      for(let j=-17;j<=17;j++){
        const x=j*6;
        line(c,[[x,-119],[x,-108+rnd()*13],[x*.6,-77+rnd()*6],[x*.6,-50]],j%4?'#ae6727':'#ffcb66',j%4?1.15:1.6);
        line(c,[[x-1.6,-111],[x-1.6,-100],[x*.6-1,-77],[x*.6-1,-50]],'#e6a75977',.4);
        dot(c,x,-113,1.6,'#ffcf80');
        dot(c,x,-113,.8,'#704316')
      }
      for(let i=-118;i<119;i+=5.5)rect(c,i-1.4,-126,3,6,ramp(c,i,-126,i,-120,gold));
      for(let i=-3;i<=3;i++){
        const x=22*i;
        rect(c,x-4,-99,11,6,'#020710');
        rect(c,x-5,-101,11,6,ramp(c,x,-101,x,-95,['#846244','#dbc6a3','#615346']));
        for(let q of [x-6,x+3.7])rect(c,q,-101,2.5,6,'#f3f0dd')
      }
      frame(c,-117,-117,234,234,'#b99356',.5);
      rect(c,-112,-112,14,14,'#040817');
      frame(c,-112,-112,14,14,'#ffc261',1);
      for(let k=-109;k<-99;k+=3)rect(c,k,-109,1.3,8,'#dcb36a')
    }
    poly(c,[[-123,-123],[-98,-123],[-123,-98]]);c.fillStyle='#ffdf70';c.fill()
  }
  function boards(c,rnd){
    for(let i=0;i<75;i++){
      let side=i%2?-1:1,x=side*(47+rnd()*25),y=rnd()*325-164;
      let x2=x-side*(6+rnd()*29),y2=y-15-rnd()*54;
      line(c,[[x,y],[x,y-8],[x2,y-8-Math.abs(x2-x)],[x2,y2],[x2*.6,y2-15]],i%5?'#5dd5b363':'#b7e29d99',.65);
      dot(c,x,y,1.24,'#c7af60');dot(c,x,y,.62,'#1b5e53')
    }
    for(let i=0;i<120;i++){
      const x=Math.floor(rnd()*30)*4.7-69,y=Math.floor(rnd()*62)*5.1-144;
      rect(c,x,y,3,3.9,'#001a23');
      rect(c,x,y,3,3.3,rnd()>.5?'#ab7341':'#131627');
      rect(c,x,y,3,.85,'#d1bfa8');rect(c,x,y+2.6,3,.9,'#ada591')
    }
    for(let y of [-84,-78,-72,-66]){
      for(let x of [-53,-49,-45,-41,-37,-33,-29,-25,-21,-17,-13]){
        rect(c,x,y,2.7,4.6,'#bd9954');rect(c,x,y,2.7,1,'#fcffcc')
      }
    }
    for(let i=0;i<3;i++){
      const x=44+i*5;
      line(c,[[x,-126],[x,-17],[x-12,-5],[x-12,67],[x,79],[x,121]],'#ccb165',1.2)
    }
  }
  function wafer(c,rnd){
    const pitch=16;
    for(let i=-12;i<=12;i++)for(let j=-12;j<=12;j++){
      let x=i*pitch-8,y=j*pitch-8;
      if(Math.hypot(x,y)>223)continue;
      rect(c,x,y,pitch,pitch,'#11184a51');
      rect(c,x+.48,y+.48,15,15,'#a8fbfe0c');
      frame(c,x+1,y+1,14,14,'#fff6dbb8',.45);
      rect(c,x+1.6,y+1.6,6,8,'#12183e8e');
      rect(c,x+8.1,y+1.6,6,5,'#21255f55');
      rect(c,x+8.1,y+7.5,6,2.1,'#fff7f99c');
      for(let k=0;k<5;k++){
        rect(c,x+2,y+2+k*1.45,5,.75,'#e3ffff69');
        rect(c,x+2+k*2.4,y+10.4,1.7,3.6,k===1?'#fff3db85':'#08083b9f')
      }
      if(rnd()<.035)rect(c,x+.6,y+.6,14.7,14.7,'#f8fffe79')
    }
  }
  const look={
    resistor:[-.37,.76],grainchip:[-.39,.78],die:[-.49,.84],processor:[-.52,.78],
    sim:[-.36,.88],board:[.44,.9],wafer:[-.42,.8]
  };
  return function drawChips(c,id,angle=0,t=0) {
    let [az,incline]=look[id]||[-.4,.79];
    const a=az+angle,co=Math.cos(a),si=Math.sin(a);
    const k=incline+.055*Math.sin(2*angle),slope=Math.sqrt(1-k*k)/k;
    const shx=si*slope,shy=co*slope;
    // Horizontal facets rotate, vertical edges remain vertical.
    function plane(z,paint){
      c.save();c.translate(-z*shx,-z*shy);paint();c.restore()
    }
    function reflection(x,y,w,h,level=.55){
      const u=(Math.sin(angle*1.7+t*.28)*.24+.5)*w+x,spread=Math.min(w,.9*h);
      const g=ramp(c,u-spread*.52,y,u+spread*.36,y+spread*.27,['#60ebff00','#5ab1ff07','#99afff4a','#fcffc8a1','#dbffff56','#93d2fb00','#cce5ff18','#f2efff00']);
      c.save();c.globalAlpha*=level;rect(c,x,y,w,h,g);c.restore()
    }
    function spark(x,y,r=8,color='#5ffff5'){
      let g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'#ffffff');g.addColorStop(.16,color);g.addColorStop(.45,color+'77');g.addColorStop(1,color+'00');
      dot(c,x,y,r,g);dot(c,x,y,r*.14,'#f6ffff')
    }
    function screw(x,y,r){
      dot(c,x,y,r+1.2,'#182727');
      dot(c,x,y,r,ramp(c,x-r,y-r,x+r,y+r,gold));
      dot(c,x,y,r*.62,'#02131e');dot(c,x+shx,y+shy,r*.54,'#0d2738')
    }
    function slab(pts,z,h,material,tone='black',outline='#d7efff8c',lw=.8){
      const shades={
        black:['#060d20','#152038','#415773'],
        chrome:['#354355','#94a4ba','#e2faff'],
        gold:['#6b3919','#c67725','#ffdd68'],
        crystal:['#1c0b51','#3e40bb','#65dfec'],
        jade:['#051522','#035557','#24b79b'],
        white:['#636672','#a7b6cc','#e3f6ff']
      };
      const colors=shades[tone]||shades.black;
      plane(z,()=>{
        // Lowering a duplicate of the contour also seals subpixel seams.
        poly(c,pts.map(([x,y])=>[x+shx*h,y+shy*h]));c.fillStyle=colors[0];c.fill();
        for(let i=0;i<pts.length;i++){
          let p=pts[i],q=pts[(i+1)%pts.length],dx=q[0]-p[0],dy=q[1]-p[1];
          const projected=dx*co-dy*si;
          if(projected>=-.0001)continue;
          const nz=(dx*si+dy*co)/Math.max(.01,Math.hypot(dx,dy)),tint=.5+nz*.48;
          poly(c,[p,q,[q[0]+shx*h,q[1]+shy*h],[p[0]+shx*h,p[1]+shy*h]]);
          c.fillStyle=ramp(c,p[0],p[1],p[0]+shx*h,p[1]+shy*h,[colors[2],colors[1],colors[1],colors[0]]);
          c.fill();c.fillStyle='rgba(1,9,28,'+tint*.75+')';c.fill();
          c.strokeStyle=colors[0]+'4a';c.lineWidth=.65;c.stroke()
        }
        poly(c,pts);c.fillStyle=Array.isArray(material)?ramp(c,-95,-116,70,108,material):material;c.fill();
        if(lw>0){c.strokeStyle=outline;c.lineWidth=lw;c.stroke()}
      })
    }
    function box(x,y,w,h,z,depth,mat=dark,tone='black',r=1,lw=.65) {
      slab(corner(x,y,w,h,r),z,depth,mat,tone,'#b5ebff85',lw)
    }
    function drawDie(size,z){
      const r=size/2;
      box(-r,-r,size,size,z,7,['#075591','#271f92','#10eae6'],'crystal',1,1.3);
      plane(z,()=>{
        c.save();c.scale(size/250,size/250);
        texture(c,'die',250,250,4,silicon);
        reflection(-125,-125,250,250,.84);
        frame(c,-124.2,-124.2,248.4,248.4,'#cfffff',1);
        line(c,[[-119,119],[118,119],[119,-117]],'#66feff9c',1.3);
        for(let m=0;m<4;m++){
          c.rotate(pi/2);
          let x=-99+((t*.45+m*.287)%1)*201;
          line(c,[[x-13,54],[x,54]],'#35fffb',1.28);
          spark(x,54,7)
        }
        c.restore()
      })
    }
    c.save();c.transform(co,k*si,-si,k*co,0,0);c.lineJoin='round';c.lineCap='round';
    if(id==='resistor'){
      const tips=[-169,109];
      slab(round(-165,-70,330,140,11),29,69,['#d3d3c8','#faf9e9','#b3bac3'],'white','#faf8ee',1.8);
      slab(round(-145,-67,290,134,9),34,8,['#2d3241','#0a1021','#2a3647','#11192c'],'black','#586e85',1.7);
      plane(34,()=>{
        let rand=seed(347);
        for(let n=0;n<280;n++)dot(c,rand()*225-112,rand()*126-63,rand()*.75,'#bccbdb43');
        line(c,[[-108,59],[103,59]],'#86a3af55',1.5);
        rect(c,-100,-62,200,10,ramp(c,0,-63,0,-52,['#bfcbd32a','#bfcbd300']));
        reflection(-111,-66,222,132,.34)
      });
      for(let x of tips){
        slab(round(x,-73,60,146,9),38,81,ramp(c,x,-58,x+60,29,silver),'chrome','#d3dfea',2);
        plane(38,()=>{
          let rx=x+(x===109?5:55);
          line(c,[[rx,-64],[rx,62]],'#f6fafd',1.6);
          line(c,[[x+6,-68],[x+54,-68]],'#ffffffda',1.5);
          for(let i=0;i<10;i++)line(c,[[x+3,4*i-48],[x+57,4*i-48]],'#e0fbff5b',.8);
          reflection(x+2,-69,56,138);
          spark(x+11,-69,6+3*Math.sin(t*2+x),'#b0ecff')
        })
      }
    }else if(id==='grainchip'){
      c.scale(1.09,1.09);
      const bw=236;
      box(-118,-118,bw,bw,20,65,['#343955','#0e182b','#32435f'],'black',12,1.3);
      plane(20,()=>{
        for(let side=0;side<4;side++)for(let j=-4;j<=4;j++){
          const point=(u,v)=>side===0?[u,v]:side===1?[-v,u]:side===2?[-u,-v]:[v,-u];
          const x=j*21,u=point(x-5,-118),v=point(x+5,-118),mid=point(x,-118),end=point(x,-99);
          if(co*(v[0]-u[0])-si*(v[1]-u[1])<0){
            poly(c,[u,v,[v[0]+shx*65,v[1]+shy*65],[u[0]+shx*65,u[1]+shy*65]]);
            c.fillStyle=ramp(c,...mid,mid[0]+shx*65,mid[1]+shy*65,['#ffed9b','#c4791a','#d6a441','#ffe586','#734417']);c.fill()
          }
          poly(c,[u,v,point(x+5,-99),point(x-5,-99)]);
          c.fillStyle=ramp(c,...mid,...end,gold);c.fill()
        }
      });
      box(-108,-108,216,216,38,20,dark,'black',10,1);
      box(-86,-86,172,172,40,4,['#bacfe6','#ffffff','#8294b9'],'chrome',5);
      plane(40,()=>{
        rect(c,-80,-80,160,160,'#051028');
        for(let x=-44;x<48;x+=5)for(let y=-44;y<48;y+=5)
          rect(c,x,y,4.35,4.35,['#47dd89','#236afa','#fa5c89','#38e878'][(Math.floor(x/5)&1)+2*(Math.floor(y/5)&1)]);
        frame(c,-49,-49,99,99,'#efa337',1);
        for(let i=0;i<4;i++){
          c.rotate(pi/2);
          for(let j=-4;j<=4;j++){
            const x=j*11;
            rect(c,x-2,-55,4,4,'#ffe880');
            rect(c,x*1.25-3,-76,6,6,'#e4b360');
            c.beginPath();c.moveTo(x,-54);c.quadraticCurveTo(x*1.12-6,-67,x*1.25,-73);
            c.lineWidth=1.45;c.strokeStyle='#ffba38';c.stroke()
          }
        }
        rect(c,-78,-78,156,156,ramp(c,-74,-73,69,74,['#892affac','#00ffe76a','#0b68b877','#681dff6e']));
        reflection(-78,-78,156,156,1);
        frame(c,-79,-79,158,158,'#75c7ff',1.4);
        dot(c,-95,-95,6,'#020719');dot(c,-96,-96,4.7,'#c1daff');
        spark(62*Math.cos(t*.57),-78,10)
      })
    }else if(id==='die'){
      drawDie(267,3.5)
    }else if(id==='processor'){
      // Ceramic substrate with castellated, gold-plated terminals.
      const pins=[];
      for(let side of [-1,1])for(let n=-12;n<=12;n++){
        pins.push([n*9.1,side*129,5.2,13],[side*129,n*9.1,13,5.2])
      }
      pins.sort((p,q)=>si*(p[0]-q[0])+co*(p[1]-q[1]));
      for(let [x,y,w,h] of pins){
        const X=x-w/2,Y=y-h/2;
        const pts=[[X,Y],[X+w,Y],[X+w,Y+h],[X,Y+h]];
        plane(-10,()=>{
          poly(c,pts.map(([x,y])=>[x+shx*19,y+shy*19]));
          c.fillStyle='#9a5d24';c.fill();
          for(let m=0;m<4;m++){
            const p=pts[m],q=pts[(m+1)%4];
            if(co*(q[0]-p[0])-si*(q[1]-p[1])>=0)continue;
            poly(c,[p,q,[q[0]+19*shx,q[1]+19*shy],[p[0]+19*shx,p[1]+19*shy]]);
            c.fillStyle=m%2?'#d88c2a':'#9b5316';c.fill();
            line(c,[p,[p[0]+shx*17,p[1]+shy*17]],'#ffdd87',.86)
          }
          poly(c,pts); c.fillStyle='#f6c148';c.fill();c.strokeStyle='#fff2a1';c.lineWidth=.75;c.stroke()
        })
      }
      box(-127,-127,254,254,-4,10,['#273652','#14213f'],'black',7);
      box(-128,-128,256,256,6,10,dark,'black',8);
      plane(6,()=>{
        poly(c,corner(-128,-128,256,256,8));c.clip();
        texture(c,'package',256,256,3,packaging);
        reflection(-128,-128,256,256,.23);
        for(let i=0;i<4;i++){
          c.rotate(pi/2);
          for(let j=-1;j<=1;j++){
            let x=j*36+6;
            let s=(t*.86+j*.4+.7*i+1)%1;
            spark(x*(1-s*.4),-113+s*36,3.6,'#ffd364')
          }
        }
      });
      box(-79,-79,158,158,12,7,ramp(c,-87,-72,72,42,gold),'gold',7,1.2);
      box(-73,-73,146,146,13,2,'#031025','black',4);
      drawDie(136,19)
    }else if(id==='sim'){
      const pts=[[-110,-143],[-100,-153],[102,-153],[111,-144],[111,96],[55,153],[-102,153],[-111,144]];
      slab(pts,8,17,['#ffffff','#e9f9ff','#bdc6de','#e9f2ff'],'white','#faffe9',1.35);
      plane(8,()=>{
        poly(c,corner(-99,-139,198,256,8));c.fillStyle='#482412';c.fill();
        const contacts=[
          [[-96,-132],[-92,-136],[-40,-136],[-5,-91],[-5,-55],[-96,-55]],
          [[-34,-136],[89,-136],[96,-129],[96,-55],[1,-55],[1,-94]],
          [[-96,-49],[-44,-49],[-44,32],[-96,32]],
          [[-38,-49],[38,-49],[38,32],[-38,32]],
          [[44,-49],[96,-49],[96,32],[44,32]],
          [[-96,38],[-5,38],[-5,91],[20,114],[-89,114],[-96,107]],
          [[1,38],[96,38],[96,100],[82,114],[29,114],[1,88]]
        ];
        for(let i=0;i<contacts.length;i++){
          c.save();const p=contacts[i];
          poly(c,p);c.fillStyle=ramp(c,-125,-95,120,100,['#b1710c','#f4bd44','#ffdf72','#ad6006','#ffc543','#ffe17a','#d58427']);c.fill();
          c.strokeStyle='#ffe593';c.lineWidth=1.7;c.stroke();
          c.clip();
          for(let q=-139;q<114;q+=1.65)line(c,[[-100,q],[100,q]],'#ffefa133',.4);
          reflection(-103,-137,205,254,.68);
          c.restore()
        }
        dot(c,-80,134,8,'#374970');dot(c,-80,134,5,'#536182');
        spark(88*Math.sin(.53*t),-136,9,'#fff8c0')
      })
    }else if(id==='board'){
      const circuit=[[-79,-160],[-75,-164],[74,-164],[81,-157],[81,153],[70,164],[25,164],[21,160],[-36,160],[-41,164],[-75,164],[-81,158],[-81,110],[-76,105],[-30,105],[-24,99],[-24,-32],[-32,-40],[-72,-40],[-79,-48]];
      slab(circuit,0,9,['#036149','#00aa82','#016555','#1db99d','#005349'],'jade','#84e5af',1.5);
      plane(0,()=>{
        poly(c,circuit);c.clip();texture(c,'board',170,330,3,boards);
        for(let [x,y] of [[-68,-151],[68,-151],[-67,-53],[69,91],[-66,152],[66,152],[-12,93]])screw(x,y,6);
        for(let n=0;n<7;n++){
          rect(c,-29+n*8,-161,5.8,12,'#ffc248');
          rect(c,-29+n*8,-158,5.8,3,'#fff3b1')
        }
      });
      function ic(x,y,w,h){
        for(let n=4;n>=1;n--)rect(c,x-n,y-n,w+2*n,h+2*n,'#02082027');
        box(x-2,y-2,w+4,h+4,2,2,'#022b2f');
        plane(2,()=>{for(let u=x+3;u<x+w-2;u+=4){
          rect(c,u,y-3,1.5,5,'#eaca82');rect(c,u,y+h-2,1.5,5,'#eaca82')
        }});
        box(x,y,w,h,8,6,ramp(c,x,y,x+w,y+h,['#3e475c','#111329','#353f5d']));
        plane(8,()=>{
          dot(c,x+4,y+4,1.7,'#d4b574');for(let i=0;i<3;i++)rect(c,x+6,y+h*.45+i*2.5,w*(.57-i*.1),1,'#80879992')
        })
      }
      function socket(x,y,w,h){
        box(x,y,w,h,5,5,'#151a26');
        plane(5,()=>{
          frame(c,x+.5,y+.5,w-1,h-1,'#ecae63',1);
          rect(c,x+3,y+4,w-6,h-8,'#463325');
          for(let u=x+3;u<x+w-2;u+=2.2){
            rect(c,u,y+.4,1.15,4,'#ffe197');rect(c,u,y+h-4.4,1.15,4,'#ffcc61')
          }
        })
      }
      ic(-66,-135,48,40);ic(-10,-135,21,42);
      socket(17,-141,50,14);socket(17,-121,50,14);
      box(-59,-83,79,31,8,8,ramp(c,-58,-82,19,-55,silver),'chrome',3);
      plane(8,()=>{for(let i=0;i<4;i++)rect(c,-53,-78+i*5,44,1.8,'#394965')});
      ic(29,-97,33,39);
      for(let n=0;n<5;n++){
        const y=46 + n*9;
        rect(c,-20,y,4,5.5,'#011321');
        rect(c,-20,y,3,5.2,'#a68345');
        rect(c,-20,y,3,1,'#f8dfad');
        rect(c,-20,y+3.7,3,1,'#dce9ec')
      }
      // Metallic shield and its crimped edge.
      for(let n=5;n>=1;n--)rect(c,-17-n,-33-n,80+n*2,73+n*2,'#040c2622');
      box(-18,-34,82,75,3,5,'#1f262c');
      box(-16,-36,77,73,11,9,ramp(c,-17,-35,62,28,silver),'chrome',5);
      plane(11,()=>{
        frame(c,-11,-31,67,63,'#fbfdff',1.05);frame(c,-10,-30,65,61,'#727e90',.8);
        for(let i=0;i<7;i++){dot(c,-6+i*9,-33,1.16,'#243146');dot(c,-6+i*9,34,1.16,'#243146')}
        for(let i=0;i<6;i++)rect(c,7,-17+i*4,30,1,'#77838d99');
        for(let i=0;i<8;i++)for(let j=0;j<4;j++)dot(c,9.5+3.7*i,10+3.5*j,1.15,'#7e94a8a8');
        reflection(-16,-36,77,73,.3)
      });
      ic(-9,51,34,32);socket(34,51,35,15);socket(34,72,24,13);
      socket(0,96,55,12);ic(-64,114,32,27);ic(17,118,28,25);
      box(-21,125,32,37,10,9,ramp(c,-20,125,14,146,silver),'chrome',3);
      plane(10,()=>{rect(c,-15,129,20,4,'#26344a');rect(c,-15,135,20,1,'#b7c2c9')});
      for(let j=0;j<3;j++){
        let y=-158+((t*.27+j/3)%1)*311;
        plane(6,()=>spark(73,y,5.5,j===1?'#ffc769':'#47ffde'))
      }
    }else if(id==='wafer'){
      const p=[];
      for(let i=0;i<228;i++){
        let u=TAU*i/228;
        let r=187-(i===57?8:Math.abs(i-57)===1?2:0);
        p.push([Math.cos(u)*r,Math.sin(u)*r])
      }
      slab(p,0,4,['#f2fffa','#3764df','#bdffef'],'chrome','#83ecfb',1.5);
      plane(0,()=>{
        poly(c,p);c.clip();
        const a1=.6+Math.sin(angle+t*.17)*.63,s=Math.sin(a1),q=Math.cos(a1);
        rect(c,-190,-190,380,380,ramp(c,-190*q,-190*s,190*q,190*s,[
          '#4779ff','#1610f4','#00ebff','#11dc79','#c34aff','#ff348c','#ffd44d','#74ffe4','#009dec','#2938cd','#ce44ff'
        ]));
        rect(c,-190,-190,380,380,ramp(c,180*s,-180*q,-180*s,180*q,['#00027868','#f954de7a','#5eeaff15','#10009746','#7c2fff67','#fffcc733','#3800846c']));
        texture(c,'wafer',380,380,2,wafer);
        reflection(-190,-190,380,380,.58);
        let gl=c.createRadialGradient(0,0,131,0,0,188);gl.addColorStop(0,'#191a4300');gl.addColorStop(.9,'#01083e30');gl.addColorStop(1,'#96faffde');
        rect(c,-190,-190,380,380,gl);
        for(let i=0;i<5;i++)spark(8+16*(5-i*3),8+16*(2*i-6),4+3*Math.sin(i*9+t*1.2),'#fff3a4')
      });
      poly(c,p);c.strokeStyle='#ddffef';c.lineWidth=1.34;c.stroke()
    }
    c.restore()
  }
})();
