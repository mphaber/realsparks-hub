/* Orthographic turntables. Dimensions are scene units. Painted surfaces are
   cached, then projected onto the moving models with a live lighting pass. */
function drawMachine(c,id,angle=0,t=0){
  const PI=Math.PI,T=PI*2,cos=Math.cos,sin=Math.sin;
  const view={watch:[.61,.27],laptop:[.54,.42],server:[.68,.76],rack:[.52,.30],super:[.48,.36],center:[.57,.53],campus:[.57,.70]}[id];
  if(!view)return;
  const a=view[0]+angle,p=view[1]+.06*sin(angle*.85),ca=cos(a),sa=sin(a),cp=cos(p),sp=sin(p);
  const lite=Math.abs(c.getTransform?.().a||1)<.34,queue=[];
  const pt=(x,y,z)=>[ca*x-sa*z,sp*(sa*x+ca*z)-cp*y];
  const frame=(w,h,d,cy=h/2,k=1)=>{
    const sx=Math.abs(ca)*w+Math.abs(sa)*d,sy=sp*(Math.abs(sa)*w+Math.abs(ca)*d)+cp*h;
    const zoom=384/Math.max(sx,sy)*k;
    c.scale(zoom,zoom);c.translate(0,cy*cp);
  };
  const rnd=s=>()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296);
  const color=(x,...cols)=>{cols.forEach((v,i)=>x.addColorStop(i/(cols.length-1),v));return x};
  const L=(x1,y1,x2,y2,...cols)=>color(c.createLinearGradient(x1,y1,x2,y2),...cols);
  const H=(w,...cols)=>L(0,0,w,0,...cols),V=(h,...cols)=>L(0,0,0,h,...cols);
  const radial=(x,y,r,...cols)=>color(c.createRadialGradient(x,y,0,x,y,r),...cols);
  function ink(fill,stroke,size=1){if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=size;c.stroke()}}
  function rect(x,y,w,h,f,s,l){if(f){c.fillStyle=f;c.fillRect(x,y,w,h)}if(s){c.strokeStyle=s;c.lineWidth=l||1;c.strokeRect(x,y,w,h)}}
  function round(x,y,w,h,r,f,s,l){c.beginPath();c.roundRect(x,y,w,h,r);ink(f,s,l)}
  function dot(x,y,r,f,s,l){c.beginPath();c.arc(x,y,r,0,T);ink(f,s,l)}
  function arc(x,y,r,a,b,s,l){c.beginPath();c.arc(x,y,r,a,b);ink(null,s,l)}
  function line(pts,s,l=1){c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);ink(null,s,l)}
  function poly(pts,f,s,l){c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();ink(f,s,l)}
  function led(x,y,r,col='#4af6ff',v=1){
    c.save();c.globalAlpha*=v;
    if(!lite)dot(x,y,r*4,radial(x,y,r*4,col+'db',col+'32',col+'00'));
    dot(x,y,r,col);dot(x,y,r*.56,'#fcffff');c.restore()
  }
  function tex(name,w,h,k,fn){
    const cache=drawMachine.paints||(drawMachine.paints=new Map()),key=name+'@'+w+','+h;
    let pic=cache.get(key);
    if(!pic){
      const u=Math.ceil(w*k),v=Math.ceil(h*k);
      pic=typeof document!=='undefined'?document.createElement('canvas'):new c.canvas.constructor(u,v);
      pic.width=u;pic.height=v;
      const keep=c;c=pic.getContext('2d');
      c.scale(u/w,v/h);fn(w,h);c=keep;
      cache.set(key,pic)
    }
    if(lite){
      let thumb=cache.get(key+'*');
      if(!thumb){
        const factor=Math.min(1,138/Math.max(w,h));
        const u=Math.ceil(w*factor),v=Math.ceil(h*factor);
        thumb=typeof document!=='undefined'?document.createElement('canvas'):new c.canvas.constructor(u,v);
        thumb.width=u;thumb.height=v;
        const ctx=thumb.getContext('2d');ctx.imageSmoothingQuality='high';
        ctx.drawImage(pic,0,0,u,v);cache.set(key+'*',thumb)
      }
      pic=thumb
    }
    c.drawImage(pic,0,0,w,h)
  }
  function plane(o,u,v,w,h,fn){
    c.save();c.transform(u[0],u[1],v[0],v[1],o[0],o[1]);
    fn(w,h);c.restore()
  }
  const silver=['#a9c5da','#607c9e','#d4e3eb'],metal=['#57708c','#293953','#95abc3'],dark=['#22374d','#172036','#3f5874'],navy=['#112037','#091324','#233550'];
  function box(x,y,z,w,h,d,colors=metal,opt={}){
    const l=x-w/2,r=x+w/2,b=z-d/2,f=z+d/2,top=y+h;
    const sx=sa>=0?1:-1,sz=ca>=0?1:-1,stroke=opt.edge??'#d2eeff42',lw=opt.lw??.62;
    function wall(o,u,v,W,H,col,fn,side){
      plane(o,u,v,W,H,()=>{
        rect(0,0,W,H,col);
        if(fn)fn(W,H);
        if(!lite&&!opt.flat&&W>3&&H>3)rect(0,0,W,H,L(0,0,W*.25,H,'#daf2ff24','#39457d03','#01061c48'));
        if(stroke)rect(0,0,W,H,null,stroke,lw)
      })
    }
    if(h>0&&Math.abs(ca)>.0001)wall(pt(sz>0?l:r,top,sz>0?f:b),pt(sz,0,0),pt(0,-1,0),w,h,colors[0],sz>0?opt.front:opt.back);
    if(h>0&&Math.abs(sa)>.0001)wall(pt(sx>0?r:l,top,sx>0?f:b),pt(0,0,-sx),pt(0,-1,0),d,h,colors[1],opt.side);
    if(w&&d)plane(pt(l,top,b),pt(1,0,0),pt(0,0,1),w,d,()=>{
      rect(0,0,w,d,colors[2]);
      if(opt.roof)opt.roof(w,d);
      if(!lite&&!opt.flat&&w>4&&d>4)rect(0,0,w,d,L(0,0,w,d,'#e0fbff24','#b7d3e900','#19223733'));
      if(stroke)rect(0,0,w,d,null,stroke,lw)
    })
  }
  function sort(x,z,fn){queue.push([sa*x+ca*z,fn])}
  function flush(){queue.sort((a,b)=>a[0]-b[0]);for(const [,fn] of queue)fn();queue.length=0}
  function deck(x,y,z,w,d,fn){plane(pt(x-w/2,y,z-d/2),pt(1,0,0),pt(0,0,1),w,d,fn)}
  function fan(x,y,r,spin){
    dot(x,y,r,'#0a1422','#7393ae',r*.1);
    if(lite){
      dot(x,y,r*.68,'#3d5770');dot(x,y,r*.34,'#0a1422');
      return
    }
    c.save();c.translate(x,y);c.rotate(spin);
    c.scale(r/22,r/22);c.translate(-22,-22);
    tex('fanRotor',44,44,3,()=>{
      c.translate(22,22);const r=22;
      for(let j=0;j<8;j++){
      c.rotate(T/8);c.beginPath();c.moveTo(-.21*r,0);c.quadraticCurveTo(-.24*r,-r,.24*r,-r*.88);
      c.lineTo(.44*r,-r*.71);c.quadraticCurveTo(.3*r,-r*.2,.06*r,0);
      ink(L(0,0,r*.4,-r,'#23344a','#708ba8','#172238'))
      }
    });
    c.restore();dot(x,y,r*.25,'#07202f','#68849f',r*.064);
    for(let j=1;j<=4;j++)dot(x,y,r*(.27+j*.16),null,'#bddef349',r*.035)
  }
  function fins(w,h){
    const n=Math.max(3,Math.floor(w/4));rect(0,0,w,h,H(w,'#304860','#87a4bb','#334b66'));
    for(let i=1;i<n;i++){rect(i*w/n-.9,0,1.8,h,'#0a1a30');rect(i*w/n+.9,0,.6,h,'#b9ddec')}
  }
  function ribbon(points,width,col,phase){
    if(lite){line(points,col,width);return}
    line(points,'#041025aa',width+1.5);line(points,col,width);
    c.save();c.setLineDash([Math.max(1,width*2.5),39]);c.lineDashOffset=-t*24-phase;
    line(points,'#fffdf2',width*.72);c.restore()
  }
  c.save();c.lineJoin='round';c.lineCap='round';
  if(id==='watch'){
    frame(188,298,208,0,1.155);
    const band=(side)=>{
      const n=lite?19:45;
      const shape=v=>[136*sin(v),-4+84*cos(v)];
      for(let i=0;i<n;i++){
        const t0=side*(.60+i*(PI-.60)/n),t1=side*(.60+(i+1)*(PI-.60)/n);
        const [y,z]=shape(t0),[y1,z1]=shape(t1);
        sort(0,z,()=>{
          const path=(x,zoff=0)=>[...pt(x,y,z+(zoff*cos(t0))),...pt(x,y1,z1+(zoff*cos(t1)))];
          for(const x of [-52,52]){
            const p0=path(x),p1=path(x,-7);
            poly([...p0,p1[2],p1[3],p1[0],p1[1]],'#121836','#293169',.8)
          }
          const u=pt(1,0,0),v=pt(0,y1-y,z1-z);
          const outer=cos(t0)*ca+sin(t0)*sp>0;
          plane(pt(-52,y,z),u,v,104,1,()=>{
            const glow=Math.max(0,sin(t0)*.9+.15);
            rect(0,-.06,104,1.12,outer?H(104,'#242c77','#5262ca','#363a9b','#24295c'):'#192653');
            rect(0,-.06,104,1.12,'rgba(115,173,255,'+glow**6*.60+')');
            if(i%4===2&&i>5){
              for(let x=18;x<=86;x+=17)round(x-3,.2,6,.62,.28,'#10173e')
            }
            for(const x of [5,98])rect(x,0,1.1,1,'#a3beff55')
          })
        })
      }
    };
    function casing(){
      const sz=ca>=0?1:-1;
      // The watch case is a rounded solid. Project its curved silhouette
      // directly so a quarter turn still has the full thickness of the metal.
      const pts=[],shapes=[];
      for(let z of [-17.5,-15,0,15,17.5]){
        const r=43+Math.sqrt(Math.max(0,1-(z/17.5)**2))*5;
        for(let k=0;k<4;k++){
          const u=(k===0||k===3)?38:-38,v=k<2?51:-51;
          for(let i=0;i<=7;i++){
            const phi=(k+i/7)*PI*.5;
            pts.push(pt(u+cos(phi)*r,v+sin(phi)*r,82+z))
          }
        }
      }
      pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
      for(let pass=0;pass<2;pass++){
        const hull=[];
        for(const v of pts){
          while(hull.length>1){
            const b=hull[hull.length-1],a=hull[hull.length-2];
            if((b[0]-a[0])*(v[1]-a[1])-(b[1]-a[1])*(v[0]-a[0])>0)break;
            hull.pop()
          }
          hull.push(v)
        }
        hull.pop();shapes.push(...hull);pts.reverse()
      }
      const [cx,cy]=pt(0,0,82);
      const mat=L(cx-37,cy-102,cx+37,cy+102,'#324765','#cde7ff','#6382a6','#e0effc','#8aabc7','#415976','#b7cee8','#283758');
      poly(shapes.flat(),mat,'#a6c8e8',.85);
      const pos=pt(0,0,82+sz*18);
      c.save();c.translate(...pos);c.transform(ca*sz,sa*sp*sz,0,cp,0,0);
      round(-81,-94,162,188,43,'#070d1a','#e6f8ff',1.7);
      if(sz<0){
        for(let i=0;i<4;i++)dot(0,0,62-i*8,['#56627b','#050c1a','#1d3959','#040b1b'][i],'#abc3cb',.75);
        for(let i=0;i<4;i++){const x=22*cos(PI*i/2),y=22*sin(PI*i/2);dot(x,y,9,'#0c674f','#44a68f',1);led(x,y,4,'#25ff8d',.7+.25*sin(t*4))}c.restore();return
      }
      round(-76,-89,152,178,40,null,'#314973',.8);c.clip();
      rect(-78,-90,156,180,L(-76,-89,70,90,'#14254b','#050820','#0c1531'));
      c.save();c.translate(0,-9);
      for(let i=0;i<60;i++){
        c.rotate(PI/30);
        line([0,-65,0,i%5?-63:-60],i%5?'#7687b1':'#ecfaff',i%5?.9:2)
      }
      const rings=[['#ff6e1a','#ff2d73',.79],['#edff78','#29eda8',.65],['#20d4ff','#2694ff',.86]];
      rings.forEach(([one,two,f],i)=>{
        const r=50-i*13,end=-PI/2+T*(f+.055*sin(t*.87+i));
        dot(0,0,r,null,two+'33',10);
        arc(0,0,r,-PI/2,end,L(-r,-r,r,r,one,two),10);
        led(cos(end)*r,sin(end)*r,2.5,one)
      });
      for(const [ang,len,w,col] of [[-2.44,30,5,'#fff'],[-.56,43,4,'#fff'],[t*.72,59,1.5,'#ffca57']]){
        line([-cos(ang)*5,-sin(ang)*5,cos(ang)*len,sin(ang)*len],'#000a',w+2);
        line([-cos(ang)*5,-sin(ang)*5,cos(ang)*len,sin(ang)*len],col,w)
      }
      dot(0,0,5,'#fff');dot(0,0,2.4,'#f85e46');c.restore();
      ribbon([-33,68,-13,68,-9,63,-3,77,3,57,8,68,34,68],2.3,'#ff587a',3);
      rect(-78,-90,156,180,L(-60,-80,54,56,'#c2efff40','#579aff18','#ffffff00','#ffffff09'));
      c.restore()
    }
    band(1);band(-1);
    if(ca>0)flush();casing();if(ca<=0)flush();
    if(sa>0){
      for(let j=0;j<13;j++){
        const v=pt(81+j,37,82);
        c.save();c.translate(...v);c.transform(sa,-ca*sp,0,cp,0,0);
        dot(0,0,14,V(14,'#dcebf8','#526581'),j===12?'#ff9141':'#23344c',j===12?3:.65);
        c.restore()
      }
      const v=pt(85,-26,82);c.save();c.translate(...v);c.transform(sa,-ca*sp,0,cp,0,0);round(-5,-24,10,48,4,'#9ab6c9','#354558',1.5);c.restore()
    }
  }
  if(id==='laptop'){
    frame(340,227,268,109,1.025);
    function wallpaper(w,h){
      rect(0,0,w,h,V(h,'#08246b','#401f98','#060c3c'));
      dot(235,58,106,radial(235,58,106,'#ff8a5677','#a83baa38','#19095500'));
      const random=rnd(51);
      for(let i=0;i<125;i++)dot(random()*w,random()*h,random()*.84,'#cbf7ff94');
      for(let i=0;i<5;i++){
        const top=['#69e7ff','#483afa','#ff768c','#46f6f9','#7773ff'][i];
        const mid=['#1466e8','#7124f6','#f98e58','#007bea','#3012a6'][i];
        const end=['#081a8e','#3c114b','#ec3279','#2803a4','#170951'][i];
        const y=36+i*27;
        c.save();if(i%2){c.translate(w,0);c.scale(-1,1)}
        for(let j=0;j<=20;j++){
          const q=j*.75;
          c.beginPath();c.moveTo(-5,y+q);
          c.bezierCurveTo(89,y+145-q*2,170,y-114+q*2,w+5,y+28-q);
          if(j===0){c.lineTo(w+5,h+80);c.lineTo(-5,h+80);ink(L(w*.5-10,y-32,w*.5+10,y+57,top,mid,end),top,1.4)}
          else ink(null,j%5?'#fff5f12b':'#fcfdff77',j%5?.4:.69)
        }
        c.restore()
      }
      c.save();c.globalCompositeOperation='screen';
      for(const [x,y,r,col] of [[188,60,94,'#1f82f293'],[79,117,94,'#fa326a80'],[292,110,59,'#fcaa3f90'],[253,171,79,'#246df486']]){
        dot(x,y,r,radial(x,y,r,col,'#080e2200'))
      }
      c.restore()
    }
    function keyboard(w,h){
      rect(0,0,w,h,L(-15,20,w,h,'#f5fbff','#8eacc5','#d2e4f6','#82a0bc'));
      round(24,16,292,111,7,'#2c455c','#f7ffffa8',1);
      for(let i=0;i<6;i++){
        const cy=19+i*18;
        let keys=i===5?[18,17,23,26,99,26,19,17,17,17]:i===4?[42,...Array(10).fill(18),42]:i===3?[34,...Array(11).fill(18),34]:i===2?[28,...Array(12).fill(18),20]:[...Array(13).fill(18),26];
        let x=28;
        const k=284/(keys.reduce((a,b)=>a+b,0)+2*(keys.length-1));
        for(let j=0;j<keys.length;j++){
          const u=keys[j]*k;
          round(x,cy,u,16,2.8,'#060f20');
          round(x+.6,cy+.5,u-1.2,13.8,2.4,V(120,'#3d5169','#142537'),'#abcfee80',.49);
          if(u<40){
            rect(x+u*.5-1.8,cy+5.8,3.6,.88,'#e9f7ff');
            if((i+j)%4)rect(x+u*.5-1.8,cy+7.8,(i+j)%3+1,.7,'#a7c0d9')
          }
          x+=u+2*k
        }
      }
      round(112,132,116,72,4,'#adc4d9','#738da8',1.2);
      line([115,205,225,205],'#f1faff',.9);
      for(const x of [9,321])for(let i=0;i<51;i++)for(let j=0;j<5;j++)dot(x+j*2,20+i*2,.68,'#344863');
      rect(19,1,302,8,'#121e32');rect(19,1,302,2,'#586b85');
      line([104,216,236,216],'#f7ffffb0',1.4)
    }
    function base(){
      box(0,0,18,340,11,216,silver,{
        front:(w,h)=>{rect(0,0,w,h,V(h,'#fff','#9eb8cb','#405279'));round(131,0,78,4,3,'#46587a');led(311,5,1.5,'#79fff2',.7+.3*cos(t*3))},
        side:(w,h)=>{rect(0,0,w,h,V(h,'#86a3bb','#506c82','#243550'));for(const z of [29,54,74])round(w-z,2.6,14,5,2.5,'#081225')},
        roof:(w,h)=>tex('keyboard',w,h,3,keyboard)
      })
    }
    function lid(){
      const q=.22,up=pt(0,cos(q),-sin(q)),norm=pt(0,sin(q),cos(q)),sgn=(ca*cp*cos(q)+sp*sin(q))>0?1:-1;
      const center=pt(0,11,-86);
      const screen=(offset,fn)=>{
        const o=[center[0]+up[0]*206+norm[0]*offset,center[1]+up[1]*206+norm[1]*offset];
        plane(o,pt(1,0,0),[-up[0],-up[1]],340,206,(w,h)=>{c.translate(-170,0);fn(w,h)})
      };
      for(let i=0;i<=6;i++)screen(sgn*(i-3),(w,h)=>round(0,0,w,h,8,L(0,0,w,h,'#f7fcff','#7a97bc','#e4f6fd','#98b2cc'),'#122c4833',.45));
      screen(3*sgn,(w,h)=>{
        if(sgn>0){
          round(1,1,w-2,h-2,7,'#051124','#a1c7e1',1.5);
          c.save();c.translate(8,8);round(0,0,324,184,4,null);c.clip();
          tex('wall',324,184,3,wallpaper);
          const pos=160+sin(t*.72)*295;
          rect(0,0,324,184,L(pos-124,0,pos+18,68,'#ecffff00','#ecffff29','#ecffff00'));
          c.restore();dot(170,4.7,2,'#2b527c');led(176,4,1,'#6bffe0',.82);
          line([13,199,w-13,199],'#39567988',.9)
        }else{
          round(0,0,w,h,8,L(0,160,340,0,'#537391','#b9d5eb','#f1f6fa','#7390ac'));
          for(let i=0;i<3;i++)round(148+i*16,87+i%2*9,10,24,5,'#415477')
        }
      })
    }
    if(ca>=0){lid();base()}else{base();lid()}
  }
  function bay(w,h,rows,cols){
    const cw=(w-8)/cols,rh=(h-5)/rows;
    rect(0,0,w,h,'#112038');
    for(let i=0;i<rows;i++){
      const y=3+i*rh;
      for(let j=0;j<cols;j++){
        const x=4+j*cw;
        rect(x,y,cw-1,rh-1,V(h,'#68798b','#273547'),'#0b1322',.6);
        rect(x+1,y+1,cw-2,rh-2,'#081323');
        const k=Math.max(1,Math.floor((cw-6)/2));
        for(let v=0;v<k;v++)rect(x+2+v*2,y+1.5,.85,Math.max(.7,rh-3.3),'#2a3847');
        rect(x+cw-5,y+1,3,rh-2,'#445363');
        if(j%3===0)rect(x+cw-5,y+1,2.5,1.9,'#f7aa3f')
      }
    }
    for(const x of [0,w-3.5])rect(x,0,3.5,h,'#7390a9')
  }
  function blinking(w,h,rows,cols,seed){
    const cw=(w-8)/cols,rh=(h-5)/rows;
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
      const v=.54+.46*sin(t*(2+j%3)+i*131+j*89+seed);
      if(v>.3)led(4+(j+1)*cw-4,3+i*rh+rh*.56,Math.min(1.55,rh*.18),((i*11+j+seed)%6)?'#5cfbff':'#ffad2d',v)
    }
  }
  if(id==='server'){
    frame(266,57,354,28,1.007);
    const backing=(w,h)=>{
      tex('circuit',w,h,3,()=>{
        rect(0,0,w,h,L(0,0,w,h,'#145658','#156261','#073a46'));
        const r=rnd(669);
        for(let j=0;j<160;j++){
          const x=12+r()*(w-40),y=r()*204,l=r()*30;
          line([x,y,x,y+l,x+10,y+l+10,x+10,y+l+22],j%6?'#58d4a480':'#efad56',.6);
          dot(x,y,1.2,'#d8aa5b')
        }
        for(let j=0;j<145;j++){
          const x=8+r()*(w-20),y=4+r()*188;
          rect(x,y,4,8,'#c4d7d1');rect(x,y+1,4,6,'#0b2f3e')
        }
      })
    };
    function lidFins(w,h){fins(w,h);for(let y=6;y<h;y+=10)rect(0,y,w,1,'#dcebff4a')}
    box(0,0,0,256,10,350,silver,{roof:backing});
    const plates=[];
    const board=(order,x,z,fn)=>plates.push([(ca>=0?1:-1)*order,sa*x+ca*z,fn]);
    for(const x of [-126,126])board((sa*x>=0?5:-5)*(ca>=0?1:-1),x,0,()=>box(x,8,0,4,33,349,silver,{side:(w,h)=>{
      for(let i=0;i<5;i++){round(19+i*67,13,36,6,2,'#4e6984');dot(13+i*67,16,2,'#3b5367')}
    }}));
    for(const x of [-61,61]){
      board(0,x,-59,()=>{
        box(x,10,-59,69,12,74,metal);
        box(x,22,-59,62,23,68,silver,{roof:lidFins,front:lidFins,back:lidFins});
        deck(x,45.2,-59,62,68,()=>{
          for(const v of [5,57])for(const u of [6,62])dot(v,u,2,'#1e3248','#c3d7e3',.6);
          rect(7,24,48,17,'#101c3488')
        })
      });
      for(const s of [-1,1])for(let j=0;j<4;j++){
        const rx=x+s*(39+j*5.4);
        board(0,rx,-55,()=>box(rx,10,-55,3,24,98,['#294d45','#108499',j%2?'#51dfd5':'#84cfff'],{edge:'#7bf1ff',lw:.4,side:(w,h)=>{
          for(let i=0;i<7;i++)rect(5+i*13,5,9,13,'#0c2934');
          rect(0,h-3,w,3,'#bf9e61')
        }}))
      }
      board(-1,x,-143,()=>box(x,10,-143,108,27,55,metal,{roof:(w,h)=>{
        rect(0,0,w,h,H(w,'#738799','#c1d1d8','#5b7b96'));
        fan(29,27,20,t*5);fan(80,27,20,t*5)
      },back:fins}));
      board(1,x,28,()=>box(x,10,28,96,13,29,navy,{roof:(w,h)=>{
        for(let k=0;k<4;k++){rect(5+k*23,5,16,19,'#263446','#a2bdca',.75);rect(7+k*23,18,12,4,'#e6ab50')}
      }}));
    }
    for(let j=0;j<6;j++){
      const x=(j-2.5)*39;
      board(2,x,70,()=>box(x,10,70,37,37,37,dark,{roof:(w,h)=>{fan(18.5,18.5,15.5,t*4+j);led(3,4,1,'#41faff')},front:fins,back:fins}))
    }
    board(3,0,132,()=>box(0,9,132,252,33,84,metal,{roof:(w,h)=>{
      for(let i=0;i<8;i++){let x=i*31.5;rect(x+1,0,29,h,V(h,'#506573','#c9dce4','#849eb5'));for(let j=0;j<10;j++)rect(x+4,10+j*3,22,1.5,'#4c6677')}
    }}));
    board(6,0,176,()=>box(0,0,176,266,45,8,dark,{front:(w,h)=>{tex('serverfront',w,h,3,()=>bay(w,h,3,8));blinking(w,h,3,8,1);for(const x of [4,w-6])round(x,4,4,h-8,2,'#42d4eb')}}));
    plates.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);for(const [,,draw] of plates)draw()
  }
  function tower(w,h,seed,side){
    tex('server'+seed%3+side,w,h,3,()=>{
      rect(0,0,w,h,H(w,'#5b7f9f','#264260','#3d526d'));
      rect(4,6,w-8,h-12,V(h,'#030c18','#112436','#070d15'));
      for(const x of [3,w-8.5]){
        rect(x,4,5.5,h-8,'#627790');rect(x+1,4,1,h-8,'#a5b6be');
        for(let j=0;j<39;j++)dot(x+3.3,11+j*8.6,1.1,'#121d2b')
      }
      const random=rnd(21+seed);
      for(let j=0;j<20;j++){
        const y=22+j*15;
        const sw=j===6||j===7||j===17;
        rect(10,y,90,14,sw?'#16283f':V(h,'#8ba4b9','#3e5c76'));
        rect(12,y+1,86,12,sw?'#143347':'#0a1926');
        if(sw){
          for(let i=0;i<10;i++){
            rect(16+i*7,y+3,6.4,7,'#8ca6ae');
            rect(17+i*7,y+4,4.5,5,i%3?'#192635':'#df9c39')
          }
          rect(89,y+2,6,8,'#20b6bb')
        }else{
          for(let i=0;i<7;i++){
            const x=16+i*10.3;
            rect(x,y+2,9.6,10,'#405060');rect(x+.8,y+2.4,7.2,8.7,'#0d1521');
            rect(x+1.5,y+4,1,6,'#435665');rect(x+3.8,y+4,1,6,'#435665');
            rect(x+5.9,y+4,1,6,'#435665');dot(x+7,y+2.4,1.05,random()>.5?'#4fcce7':'#2b7771')
          }
          rect(90,y+1,6,12,'#273e51')
        }
        rect(12,y+1,2,11,j%4?'#277e9b':'#30c3d4')
      }
      round(10,7,90,11,3,'#0a1626');
      round(14,10,49,3,1.5,'#5fe8ff');round(90,10,4,3,1.5,'#ffad54');
      rect(10,325,90,16,'#020f1e');
      for(let k=0;k<26;k++)rect(13+k*3.2,328,1.6,10,'#203847');
      for(let i=0;i<6;i++){
        c.beginPath();c.moveTo(20+i*7,116);
        c.bezierCurveTo(35+i*10,146+i*5,5+i*2,145+i*6,18+i*7,131);
        ink(null,'#061829',3);ink(null,['#ffc058','#47bdda','#4990de'][i%3],1.55)
      }
    });
    for(let j=0;j<20;j+=lite?2:1){
      const y=29+j*15;
      const bright=.71+.29*sin(j*21.1+seed+t*(j%3+1.2));
      led(92,y,2.05,j%5===0?'#ffb74b':'#5bebff',bright);
      if(j%3===0)led(17,y,1.45,j%2?'#ffb74b':'#80fece',bright);
      if(j%2===0)led(33,y,1.14,'#54c6ff',1-bright*.5);
      if(j%3===1)led(82,y,1.1,'#67fbbf',1-bright*.42)
    }
    c.save();rect(7,4,95,h-8,L(0,0,w,h,'#268dff29','#b6f6ff12','#1b234500','#4ac5fb19'));c.restore()
  }
  function towerSide(w,h){
    tex('rackside',w,h,2,()=>{
      rect(0,0,w,h,L(0,0,w*.5,h,'#4d6a89','#142236','#27334b'));
      for(const f of [5,174]){
        rect(7,f,w-14,164,'#091323','#344964',1);
        rect(10,f+3,w-20,158,L(10,f,w,f+158,'#3b5472','#22304a','#101b2a'));
        for(let i=0;i<25;i++)rect(15+i*4.6,f+10,2.8,37,'#0c192a');
        for(let i=0;i<25;i++)rect(15+i*4.6,f+117,2.8,37,'#071222');
        round(w*.5-6,f+70,12,22,3,'#0c1c2d','#4c577a',.7);
        rect(w*.5-3,f+74,6,11,'#6e92b5')
      }
      line([4,13,4,h-13],'#64cbff',1.2)
    })
  }
  if(id==='rack'){
    frame(116,364,146,179,1.015);
    box(0,0,0,106,9,134,navy);
    box(0,8,0,110,348,142,dark,{
      front:(w,h)=>tower(w,h,0,0),back:(w,h)=>tower(w,h,1,1),side:towerSide,
      roof:(w,h)=>{
        rect(0,0,w,h,H(w,'#456581','#5a8497','#394e66'));
        for(let x=0;x<2;x++)for(let y=0;y<2;y++)fan(30+50*x,37+55*y,21,t*2.3+y);
        round(12,117,86,15,3,'#183349','#8e9aab',.8);
        for(let i=0;i<27;i++)rect(15+3*i,119,1.5,11,'#243b53')
      }
    })
  }
  function superDoor(w,h,j){
    tex('exaflop'+j,w,h,2.6,()=>{
      rect(0,0,w,h,H(w,'#35495b','#161b22','#080f17','#323746'));
      rect(3,3,w-6,h-6,'#081322');
      rect(3,4,w-6,12,'#101924');rect(6,10,w-12,2,'#5cf7ff');
      c.save();rect(4,18,w-8,h-25);c.beginPath();c.rect(4,18,w-8,h-25);c.clip();
      rect(4,18,w-8,h-25,L(0,10,w,h,'#1b2c4a','#101b29','#062232'));
      const rd=rnd(j+1537);
      for(let y=25;y<h-8;y+=7){
        rect(4,y,w-8,1.2,'#182f45');
        if(rd()>.25)rect(9,y+1,rd()*70+5,2.6,rd()>.3?'#316486':'#4a6869')
      }
      for(let i=0;i<50;i++){
        const y1=141+31*sin(j*1.04+i*.04)+32*sin(j*1.84+i*.035)+i*1.2;
        const y2=141+31*sin((j+1)*1.04+i*.04)+32*sin((j+1)*1.84+i*.035)+i*1.2;
        line([0,y1,w,y2],i%5?'#195ac7':'#00d9ff',2.1);
      }
      for(let i=0;i<41;i++){
        const y1=112+45*cos(j*1.57-i*.019)+i*.9;
        const y2=112+45*cos((j+1)*1.57-i*.019)+i*.9;
        line([0,y1,w,y2],i%5===0?'#ffdb70':i<21?'#ff781c':'#f54a15',1.94)
      }
      c.save();c.lineCap='round';c.setLineDash([.01,3.19]);
      for(let y=20;y<h-8;y+=3.25)line([5+(y%1)*2,y,w-4,y],'#090d1dd6',2);
      c.restore();
      c.restore();
      rect(w-10,98,6,42,'#7a8a96');rect(w-9,101,4,35,'#1c333e');
      for(let k=0;k<3;k++)rect(8+k*7,5,4,2,k?'#02c0cf':'#ff9c21')
    });
    const f=((t*.72+5)%5)-j;
    if(f>=0&&f<=1)led(6+(w-12)*f,11,3.6,'#44eaff',.88);
    led(w-12,6,1.5,j%2?'#ffac2a':'#71ddff',.45+.55*Math.abs(sin(t+j*3)))
  }
  if(id==='super'){
    frame(530,296,218,143,1.025);
    box(0,0,0,526,11,195,metal,{front:(w,h)=>ribbon([5,4,w-5,4],2,'#2088b3',4)});
    for(let j=0;j<5;j++){
      const x=(j-2)*103;
      sort(x,0,()=>{
        box(x,11,0,102,256,186,navy,{front:(w,h)=>superDoor(w,h,j),back:(w,h)=>superDoor(w,h,4-j),side:(w,h)=>{
          rect(0,0,w,h,L(0,0,w,h,'#314464','#0c1b2d','#16283d'));
          rect(7,10,w-14,h-20,null,'#45617b',1);
          for(const y of [24,198])for(let i=0;i<34;i++)rect(18+i*4.5,y,2.6,31,'#07111c');
          poly([8,156,58,104,100,150,w-7,67,w-7,105,100,185,58,140,8,194],'#f05715');
          for(const s of [0,5,9])line([8,191+s,58,140+s,100,185+s,w-7,105+s],'#ffba56',2)
        },roof:(w,h)=>{
          for(let i=0;i<2;i++)for(let j=0;j<2;j++)fan(29+45*i,49+j*47,18,t*.92+i);
          rect(12,136,w-24,30,'#070e1a','#315577',1);
          for(let i=0;i<12;i++)rect(17+i*6,139,3,24,'#364b65')
        }})
      })
    }
    flush();
    box(0,267,-63,493,15,26,metal,{front:(w,h)=>{ribbon([8,6,w-8,6],3,'#ff9244',4);ribbon([8,11,w-8,11],2,'#31ccee',2)}})
  }
  const factory=['#bac6dc','#7893b4','#e2e4ef'];
  function factorySide(w,h){
    tex('wallPanels',w,h,2.8,()=>{
      rect(0,0,w,h,V(h,'#9db1c3','#596f93','#273451'));
      for(let x=2;x<w;x+=6)line([x,.5,x,h-.5],'#10294173',.64);
      rect(0,0,w,h*.15,'#506981');rect(0,h*.74,w,h*.26,'#263650');
      rect(0,h*.14,w,h*.07,'#97e8fe');rect(0,h*.77,w,2,'#344569');
      for(let j=0;j<w;j+=18){
        rect(j,h*.14,1.4,h*.07,'#1b3049');
        rect(j,h*.76,1,h*.24,'#86bcdc');
        if(j+14<w)rect(j+3,h*.83,11,h*.08,'#84cae7')
      }
    })
  }
  function ac(x,y,z,w,d){
    box(x,y,z,w,Math.min(17,w*.34),d,silver,{roof:(w,d)=>{
      rect(3,3,w-6,d-6,'#1d324b');
      const n=Math.max(1,Math.round(w/d));
      for(let i=0;i<n;i++)fan(w*(i+.5)/n,d/2,Math.min(w/n,d)*.38,t*2.3+x)
    },side:fins,front:fins,back:fins})
  }
  function rooftop(w,d,style){
    tex('roof'+style,w,d,2,()=>{
      rect(0,0,w,d,L(0,0,w,d,'#9ab4cb','#4e6687','#8aa5bb'));
      for(let i=4;i<w;i+=9.2)line([i,2,i,d-2],'#263f5f88',.7);
      for(let j=8;j<d;j+=17)line([2,j,w-2,j],'#24345660',.9);
      rect(2,2,w-4,d-4,null,'#d2ebff',2);
      for(let i=6;i<w-8;i+=49)rect(i,d-12,18,5,'#142846','#d5e8fd',.85)
    })
  }
  function smallRack(w,h,j){
    tex('littleRack',w,h,2.8,()=>{
      rect(0,0,w,h,H(w,'#3b4d73','#162c45','#4b5776'));
      rect(2,3,w-4,h-6,'#001322');
      for(let i=0;i<11;i++){
        const y=5+i*(h-9)/11;
        rect(3,y,w-6,3.8,'#1a3f56');rect(4,y+.4,w-9,.75,i%4?'#579db8':'#ffca6f');
        rect(4,y+1,w-9,1.34,'#09182b');
        dot(w-5,y+2,1.17,i%4?'#00ffda':'#ff9733');
        dot(5,y+2,1.12,i%4?'#00bada':'#ffb644')
      }
    });
    if(!lite)led(w-5,8+(h-12)*(.5+.45*sin(t*3+j)),1.98,'#47ffff',.9)
  }
  if(id==='center'){
    frame(426,173,318,80,1.035);
    box(0,0,0,414,12,312,metal,{front:(w,h)=>ribbon([7,5,w-7,5],2,'#20c0ff',34)});
    deck(0,12.5,0,413,310,(w,h)=>{
      tex('floor',w,h,2.5,()=>{
        rect(0,0,w,h,V(h,'#53647b','#182849','#455978'));
        for(let x=2;x<w;x+=18)line([x,0,x,h],'#000f229c',.66);
        for(let y=2;y<h;y+=18)line([0,y,w,y],'#142231',.66);
        for(let i=0;i<5;i++){
          let x=58+i*73;
          rect(x-32,97,68,192,L(x-32,0,x+36,0,'#04b4dc70','#07132a','#02102d','#040923','#2176c452'));
          rect(x-25,110,49,160,'#041022');
          rect(x-2,110,4,160,'#3d5673');
          dot(x,276,25,radial(x,276,25,'#26ddff8a','#16dcff00'));
          dot(x+21,277,19,radial(x+21,277,19,'#ff9c368f','#ff9c3600'));
        }
      });
      for(let i=0;i<5;i++){
        const x=33+i*73;
        ribbon([x,101,x,284,i===0?384:x,284],2.3,'#19daf1',i*3);
        ribbon([x-4,101,x-4,289,i===0?384:x-4,289],1.78,'#ffa453',i*6)
      }
      for(let i=0;i<7;i++)rect(327+i*7,293,4,13,'#ffd576')
    });
    function plant(){
      box(0,13,-94,400,125,104,factory,{
        roof:(w,h)=>rooftop(w,h,1),side:factorySide,back:factorySide,
        front:(w,h)=>{
          rect(0,0,w,h,V(h,'#506d96','#132038','#11293d'));
          for(let k=0;k<21;k++)rect(8+k*19,0,1.7,h,'#263954');
          for(let j=0;j<7;j++){
            const x=14+54*j;
            rect(x,22,42,21,'#17273a','#57839d',1.2);
            for(let i=0;i<6;i++)rect(x+3,25+i*2.8,36,1,'#3b567a');
            rect(x,6,41,4.5,'#b4ffff');
            rect(x-4,0,50,55,V(56,'#70ffff66','#00feff00'))
          }
        }
      });
      for(let i=0;i<4;i++)ac(-144+96*i,138,-98,85,41);
      deck(0,139,-56,389,13,(w,h)=>{
        ribbon([0,3,w,3],3,'#499eda',2);ribbon([0,8,w,8],3,'#c47545',22)
      })
    }
    function machines(){
      for(let i=0;i<5;i++)for(let j=0;j<5;j++){
        const x=-148+i*74,z=-25+j*33;
        sort(x,z,()=>box(x,13,z,38,78,30,navy,{side:(w,h)=>smallRack(w,h,i+j),front:(w,h)=>smallRack(w,h,i+j+2),back:(w,h)=>smallRack(w,h,i+j+2),
          roof:(w,h)=>{rect(5,4,27,22,'#102134');rect(8,9,21,2,'#386287');rect(8,13,21,2,'#386287');rect(8,17,21,2,'#386287')}
        }))
      }
      for(const x of [-195,195])for(const z of [-39,48,134])sort(x,z,()=>box(x,12,z,9,123,9,silver));
      flush();
      for(let j=0;j<5;j++){
        const x=-148+74*j;
        box(x,108,42,12,4,171,dark,{roof:(w,h)=>{
          for(let i=0;i<3;i++)ribbon([2+4*i,0,2+4*i,h],1.8,['#2fecff','#ffb049','#1364d3'][i],j*8+i)
        }})
      }
      for(const z of [17,119])box(0,125,z,395,5,9,silver,{front:(w,h)=>{for(let j=0;j<6;j++)rect(9+j*65,1,50,3,'#c7fbff')}});
    }
    if(ca>0){plant();machines()}else{machines();plant()}
    for(const x of [-195,195])box(x,128,41,10,8,201,factory);
    for(const x of [-194,194])led(...pt(x,142,-143),2.5,'#ff6643',.54+.45*sin(t*3));
  }
  if(id==='campus'){
    frame(514,92,400,30,1.03);
    box(0,0,0,510,10,396,['#234357','#193146','#185447'],{edge:'#84b6ba',lw:1,roof:(w,d)=>{
      tex('campusMap',w,d,2,()=>{
        rect(0,0,w,d,L(0,0,w,d,'#32946c','#1a6952','#193851'));
        const r=rnd(198);
        for(let i=0;i<1200;i++)dot(r()*w,r()*d,r()*2,'#83daa425');
        for(const y of [29,151,274,370]){
          rect(24,y-10,462,20,'#344665','#86a09f',1);
          for(let i=35;i<478;i+=12)rect(i,y-.48,6,.96,'#f1c480')
        }
        for(const x of [26,223,366,480]){
          rect(x-10,22,20,355,'#344665');
          for(let y=35;y<365;y+=12)rect(x-.46,y,1,5.5,'#ecc885');
        }
        for(const [x,y] of [[51,47],[51,169],[51,290],[248,47],[248,169],[248,290],[388,47]]){
          rect(x+9,y+10,x<150?154:102,76,'#020d1d99');
          rect(x-3,y-5,x<150?160:107,85,'#5f767c')
        }
        round(381,174,84,88,21,'#59666e');round(385,179,76,79,19,'#1482a7');
        round(390,183,66,71,16,'#174d77','#46a3b4',1.4);
        for(let i=0;i<60;i++)rect(396+r()*45,189+r()*57,3+r()*8,.9,'#58c8e784');
        rect(384,291,78,63,'#5a6d73');
        for(let i=0;i<12;i++){const z=386+i*6;rect(z,295,1,52,'#ddd9ba');if(i%5)rect(z+1,298,4,9,['#788faa','#e39c76','#aac5c5'][i%3]);if(i%3)rect(z+1,335,4,11,'#213046')}
        for(let i=0;i<18;i++){
          const x=Math.round(r()*460)+21,y=[24,146,269,365][i%4];
          rect(x,y,8,4,['#ded9d0','#d0543f','#63caee'][i%3]);rect(x+6,y+1,2,2,'#1a3145')
        }
      });
      for(let i=0;i<2;i++){
        ribbon([9,36+i*4,236,36+i*4,236,361-i*4,498,361-i*4],1.4,i?'#44eaff':'#e58f34',i*16)
      }
    }});
    function structure(x,z,w,d,h,primary){
      box(x,10,z,w,h,d,factory,{front:factorySide,side:factorySide,back:factorySide,roof:(w,h)=>rooftop(w,h,2)});
      const n=primary?3:2;
      for(let i=0;i<n;i++){
        const v=x-w/2+13+(w-26)*(i+.5)/n;
        ac(v,h+10,z-8,primary?36:27,18)
      }
      for(const dx of [-1,1])led(...pt(x+dx*(w/2-1),h+13,z+d/2-1),1.7,'#ff744f',.65+.35*sin(t*3+z))
    }
    for(let j=0;j<3;j++){
      const z=-110+121*j;
      sort(-128,z,()=>structure(-128,z,150,j===2?58:78,48,true));
      if(j<2)sort(42,z,()=>structure(42,z,96,76,40,false))
    }
    sort(170,-110,()=>structure(170,-110,74,74,32,false));
    for(let j=0;j<4;j++)for(let i=0;i<2;i++){
      const x=-1+27*j,z=107+i*29;
      sort(x,z,()=>{
        box(x,10,z,19,17,14,metal,{front:fins,side:fins});
        for(const off of [-5,0,5])box(x+off,27,z,2,8,2,silver)
      })
    }
    const r=rnd(866);
    for(let i=0;i<76;i++){
      const x=i<46?(i%2?247:-247):-243+Math.floor((i-46)/2)*34,z=i<46?-184+Math.floor(i/2)*16:i%2?189:-189,k=4.4+r()*3;
      sort(x,z,()=>{
        const [u,v]=pt(x,16,z);
        dot(u,v+4,k*.88,'#071e2b70');
        dot(u,v,k,radial(u-2,v-2,k+3,'#a4cd68','#398055','#16463b','#0d2733'))
      })
    }
    for(const x of [-216,-21,124,211])for(const z of [-155,-34,87,159])sort(x,z,()=>{
      const [u,v]=pt(x,10,z);line([u,v,u,v-13],'#a8b2ca',1.2);
      led(u,v-13,2.56,'#ffc856')
    });
    flush()
  }
  c.restore()
}
