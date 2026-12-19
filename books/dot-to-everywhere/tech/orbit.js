// Dot to Everywhere Tech. Orthographic illustrations in a 400-unit world.
function drawOrbit(c,id,angle=0,t=0){
  c.save();c.lineCap="round";c.lineJoin="round";
  const matrix=c.getTransform?.(),lite=matrix&&Math.hypot(matrix.a,matrix.b)<.34;
  const pi=Math.PI,tau=pi*2,S=Math.sin,C=Math.cos,abs=Math.abs,clamp=(a,b,d)=>Math.max(b,Math.min(a,d));
  let seed=854;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const add=(a,b,k=1)=>a.map((x,i)=>x+b[i]*k),mix=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k);
  const shape=(p,f,s,w=1)=>{c.beginPath();for(let i=0;i<p.length;i++)c.lineTo(p[i][0],p[i][1]);if(f){c.closePath();c.fillStyle=f;c.fill()}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}};
  function line(a,b,s,w=1){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=s;c.lineWidth=w;c.stroke()}
  function dot(p,r,f,s,w=1){c.beginPath();c.arc(p[0],p[1],r,0,tau);if(f){c.fillStyle=f;c.fill()}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}}
  function rect(x,y,a,b,f,s,w=1){if(f){c.fillStyle=f;c.fillRect(x,y,a,b)}if(s){c.lineWidth=w;c.strokeStyle=s;c.strokeRect(x,y,a,b)}}
  const gradient=(g,k)=>{k.forEach((v,i)=>g.addColorStop(i/(k.length-1),v));return g};
  const grad=(a,b,k)=>gradient(c.createLinearGradient(a[0],a[1],b[0],b[1]),k);
  const radial=(p,r,k)=>gradient(c.createRadialGradient(...p,0,...p,r),k);
  function led(p,r,col='#55efff',phase=0){const d=r*(.93+.17*S(t*3+phase));dot(p,d*5,radial(p,d*5,[col+'ec',col+'48',col+'00']));dot(p,d,col);dot(p,d*.58,'#fff')}
  const steel=['#293c59','#7593b4','#f9ffff','#9bbad5','#415779','#15243a'];
  const gold=['#8c411c','#f4aa4a','#ffefab','#d49130','#a04d15','#412516'];
  const black='#111c33', snow='#deefff',ice='#7ae8ff';
  function pipe(a,b,width=3,palette=steel){const dx=b[0]-a[0],dy=b[1]-a[1],r=width*.5/(Math.hypot(dx,dy)||1);
    let x=dy*r,y=-dx*r;if(y<0){x=-x;y=-y}
    line(a,b,grad([a[0]-x,a[1]-y],[a[0]+x,a[1]+y],palette),width)
  }
  function camera(yaw,pitch,bank=0,sc=1){
    const cx=C(yaw),sx=S(yaw),cy=C(pitch),sy=S(pitch);
    c.rotate(bank);c.scale(sc,sc);
    function project([x,y,z]){return [x*cx+z*sx,(z*cx-x*sx)*sy-y*cy]}
    project.depth=([x,y,z])=>(z*cx-x*sx)*cy+y*sy;
    return project
  }
  const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
  function plane(P,o,u,v,w,h,paint){
    const a=P(o),b=P(add(o,u)),d=P(add(o,v)),i=b[0]-a[0],j=b[1]-a[1],k=d[0]-a[0],l=d[1]-a[1];
    if(abs(i*l-j*k)<.001)return;
    c.save();c.transform(i,j,k,l,...a);c.translate(-w/2,-h/2);paint(w,h);c.restore()
  }
  function box(P,p,size,col=steel,tex={}){
    for(let k=0;k<3;k++){
      let n=[X,Y,Z][k],sign=P.depth(n)>=0?1:-1,u=k===0?Z:X,v=k===1?Z:[0,-1,0],o=add(p,n,sign*size[k]/2);
      let fn=tex[k]||tex.any;
      plane(P,o,u,v,size[k===0?2:0],size[k===1?2:1],(w,h)=>{
        const bg=k===1?[col[1],col[2],col[3]]:k===0?[col[3],col[4],col[5]]:[col[1],col[2],col[4]];
        rect(0,0,w,h,grad([0,0],[w*.5,h],bg),col[0],.65);
        if(fn)fn(w,h,sign,k)
      })
    }
  }
  function foil(w,h,col=gold){
    rect(0,0,w,h,grad([0,0],[w,h],col));
    for(let i=0;i<Math.ceil(w*h/35);i++){
      let a=rand()*w,b=rand()*h;
      shape([[a,b],[Math.min(w,a+rand()*14),Math.min(h,b+rand()*5)],[Math.max(0,a-rand()*4),Math.min(h,b+rand()*9)]],rand()>.5?'#fff9c842':'#450b0e48')
    }
    rect(0,0,w,h,null,col[3],1)
  }
  function cells(w,h,n,m,orange=false){
    const cols=orange?['#6d220f','#dc6218','#ffbc47','#983513','#d36e24']:['#060e3a','#19478d','#7c6ef3','#2753b3','#041947'];
    const edge=orange?'#ffdc91':'#6ff2ff';
    rect(0,0,w,h,grad([0,0],[w,h],cols),edge,.8);
    if(orange||lite){
      c.beginPath();
      for(let i=0;i<=n;i++){c.moveTo(i*w/n,0);c.lineTo(i*w/n,h)}
      for(let j=0;j<=m;j++){c.moveTo(0,j*h/m);c.lineTo(w,j*h/m)}
      c.strokeStyle='#1e102c91';c.lineWidth=.88;c.stroke();
      c.strokeStyle=edge+'72';c.lineWidth=.39;c.stroke();
    }else for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      rect(i*w/n+.45,j*h/m+.42,w/n-.9,h/m-.84,rand()>.5?'#030c3876':'#06082852',edge+'75',.34);
    }
    for(let j=0;j<=m;j+=2)line([0,j*h/m],[w,j*h/m],edge+'b3',.65);
    for(let i=0;i<=n;i+=4)line([i*w/n,0],[i*w/n,h],edge+'ba',.69);
    const f=w*(.5+.68*S(t*.66+angle));
    rect(0,0,w,h,grad([f-w*.15,0],[f+w*.19,-h*.2],['#ffffff00','#cbefff50','#ffffff00']));
    rect(0,0,w,h,null,'#0c183a',.7)
  }
  function circleFace(P,p,u,v,d,col=steel){
    plane(P,p,u,v,d,d,(w,h)=>{const r=d*.5;dot([r,r],r,grad([0,0],[d,d],col),col[0],.9);dot([r,r],.78*r,col[4],col[2],1);dot([r,r],.55*r,col[0],col[3],.8)})
  }
  if(id==='cube'){
    const a=.63+angle,P=camera(a,.49,-.12,1.27);
    const solar=(w,h)=>{
      rect(5,5,w-10,h-10,'#09132b',snow,1.6);
      rect(10,10,w-20,h-20,'#14384a','#84f7e3',.6);
      for(let i=0;i<2;i++){
        c.save();c.translate(15,16+i*78);cells(141,68,10,3);c.restore();
        rect(15,84+i*78,141,3,grad([0,0],[160,0],gold))
      }
      for(let x of [6,w-6])for(let y of [6,h/2,h-6])dot([x,y],2.2,black,snow,.95);
      for(let i=0;i<5;i++)rect(26+i*20,88,10,4,'#ffc672','#5c280c',.75);
      led([143,90],2.2,'#7cf8cc')
    };
    box(P,[0,0,0],[174,176,174],steel,{2:solar,0:(w,h)=>{
      rect(6,5,w-12,h-10,black,'#bdd5f6',1.25);rect(13,12,w-26,h-24,'#1a6374');
      for(let j=0;j<13;j++){
        const y=19+11*j;
        rect(15,y,144,7,'#081730');rect(17,y+1,139,2,j%4?'#57bda6':'#f6ae37');
        for(let i=0;i<9;i++)rect(22+i*15,y+4,3+rand()*9,2,rand()>.5?'#d2e6e5':'#80633a')
      }
      for(let x of [19,148]){
        rect(x,8,9,162,grad([x,0],[x+9,0],steel));
        for(let y of [15,84,162])dot([x+4,y],2.4,black,snow,.9);
      }
      rect(44,52,86,74,'#d6b55c','#ffda8c',1);
      c.save();c.translate(44,52);foil(86,74);c.restore();
      rect(57,63,60,52,'#212943',snow,1.3);
      for(let i=0;i<6;i++)for(let j=0;j<5;j++)dot([66+i*8,72+j*8],2.15,'#efb553','#513928',.4)
    },1:(w,h)=>{
      rect(6,6,w-12,h-12,black,snow,1.5);rect(13,13,w-26,h-26,'#165064','#e5b454');
      for(let i=0;i<8;i++){
        let a=i*pi/4;c.save();c.translate(87,87);c.rotate(a);
        for(let j=0;j<3;j++)rect(34,3*j,38-4*j,.9,'#caa854');
        rect(55,-9,11,11,black,'#8ae0db',1);c.restore();
      }
      for(let x of [18,w-18])for(let y of [18,h-18]){
        dot([x,y],10,'#111c2e','#f7d483',1.7);dot([x,y],5,'#dca65c','#201022',1);line([x-4,y],[x+4,y],black,1.4)
      }
      led([32,45],4,'#54ffd9');led([134,136],2.6,'#ff9c47',2)
    }});
    box(P,[0,92,0],[79,8,79],gold);
    plane(P,[0,96,0],X,Z,78,78,()=>{
      dot([39,39],37,black,'#ffd86d',2.3);dot([39,39],29,'#132d47','#c5e2fb',3);
      dot([39,39],25,radial([30,31],34,['#f0feff','#47b6f9','#102481','#10112a','#7149c8']));dot([31,30],6,'#ffffffaa')
    });
    for(let x of [-82,82])for(let z of [-82,82])box(P,[x,93,z],[12,9,12],steel);
  }
  if(id==='gps'){
    const P=camera(.32+angle,.48,-.33,1.03);
    const wing=s=>{
      pipe(P([32*s,2,0]),P([67*s,2,0]),5);
      for(let i=0;i<3;i++)box(P,[s*(79+42*i),2,0],[41,82,2.4],steel,{2:(w,h)=>cells(w,h,6,13)});
      led(P([184*s,2,0]),1.9,'#7ff9ff',s)
    };
    const far=P.depth(X)>0?-1:1;
    wing(far);
    pipe(P([0,54,0]),P([0,102,0]),3);led(P([0,102,0]),2.2,'#ffaf5e');
    box(P,[0,16,0],[73,78,61],steel,{2:(w,h)=>{foil(w,h);rect(10,8,53,30,'#172940',snow,1);for(let i=0;i<8;i++)rect(13,10+3.2*i,47,1.2,'#9ec6dd');for(let i=0;i<3;i++)rect(10+20*i,48,10,12,'#362f3b',snow,.7)},0:(w,h)=>foil(w,h)});
    box(P,[0,-29,0],[76,17,66],steel,{2:(w,h)=>{for(let i=0;i<9;i++)rect(5+i*8,3,5,10,i%3?'#3b4f64':'#edb048')}});
    box(P,[0,61,0],[54,12,41],gold);
    circleFace(P,[0,68,0],X,Z,32);
    for(let i=0;i<8;i++){
      const x=24*C(i*pi/4),z=24*S(i*pi/4);
      pipe(P([x,-33,z]),P([x,-54,z]),10,steel);
      circleFace(P,[x,-54,z],X,Z,10,gold)
    }
    wing(-far);
    led(P([22,36,32]),2.4,'#20ffed');
    const start=P([0,-57,0]),toward=P([0,-145,0]),heading=Math.atan2(toward[1]-start[1],toward[0]-start[0]);
    for(let i=0;i<3;i++){
      let f=(.41*t+i/3)%1;
      c.beginPath();c.arc(...start,28+69*f,heading-.58,heading+.58);
      c.strokeStyle='rgba(92,237,255,'+(.62*S(f*pi))+')';c.lineWidth=1.25;c.stroke()
    }
  }
  if(id==='webb'){
    const P=camera(.52+.57*S(angle),.30,-.085,1.23);
    const kite=[[0,-49,150],[98,-49,33],[94,-49,-43],[0,-49,-127],[-94,-49,-43],[-98,-49,33]];
    box(P,[0,-78,0],[84,48,75],gold,{2:(w,h)=>foil(w,h)});
    for(let j=4;j>=0;j--){
      let v=kite.map(([x,y,z])=>P([x*(1+j*.034),y-j*5,z*(1+j*.03)]));
      const p=P([0,-62-j*4,0]);
      for(let i=0;i<6;i++){
        const a=v[i],b=v[(i+1)%6];
        shape([a,b,p],grad(a,b,i%2?['#455b82','#dffaff','#718baa','#39466b']:['#142346','#738ab6','#d7e8fe','#384374']),'#e1ebff',.66);
        if(j===0)for(let k=0;k<18;k++)line(mix(a,b,k/18),p,k%3?'#1d306346':'#ffffff5a',.68);
      }
      shape(v.concat([v[0]]),null,snow,1)
    }
    for(let j of [-1,1])pipe(P([j*50,-52,-25]),P([j*33,49,-58]),6);
    const mirrors=[];
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
      if(abs(i+j)>2||(!i&&!j))continue;
      const x=i*31.2,y=(j+i*.5)*36.03+49,z=-38+(x*x+(y-49)**2)*.0012;
      mirrors.push([x,y,z])
    }
    const span=P.depth(Z)>0;
    const boom=()=>{
      for(let [x,y] of [[-66,20],[66,20],[0,128]])pipe(P([x,y,-32]),P([0,48,97]),2.7);
      box(P,[0,48,99],[17,17,8],steel);circleFace(P,[0,48,104],X,Y,18)
    };
    if(!span)boom();
    mirrors.sort((x,y)=>P.depth(x)-P.depth(y));
    for(let [x,y,z] of mirrors){
      const vals=Array.from({length:6},(_,i)=>[x+20.32*C(i*pi/3),y+20.32*S(i*pi/3),z]);
      const front=vals.map(P),back=vals.map(p=>P(add(p,Z,-8)));
      for(let i=0;i<6;i++){let j=(i+1)%6;shape([front[i],back[i],back[j],front[j]],'#332232','#9c7451',.7)}
      const flare=S(x*42+y*13),shine=(S(t*.8+x*.02)+1)*.5;
      if(span){
        shape(front,grad(front[1],front[4],flare>.22?['#fff6b3','#ffbf3b','#d3761d','#ffdc53']:['#9c4607','#e77810','#ffb72b','#ffe48d']),'#411d18',1.35);
        shape(front,'rgba(255,244,149,'+(.38*shine**4)+')');
        let flash=Math.pow(.5+.5*S(t*.97+x*.021+y*.021),32);
        if(flash>.2&&flare>.64){
          let p=front[1],w=flash*8;c.save();c.globalAlpha*=flash;
          dot(p,w*2,radial(p,w*2,['#ffffffec','#fff3a64a','#ffe49d00']));
          line(add(p,[0,-w]),add(p,[0,w]),'#fffefa',1.05);
          line(add(p,[-w,0]),add(p,[w,0]),'#fffefa',1.05);c.restore()
        }
      }
      else shape(back,grad(back[1],back[4],steel),'#122646',.9);
    }
    if(span)boom();
  }
  function cylinder(P,p,ax,u,v,length,radius,col=steel,trim=true){
    const nd=P.depth(ax)>0?1:-1,a=add(p,ax,-nd*length/2),b=add(p,ax,nd*length/2);
    const view=Math.atan2(P.depth(v),P.depth(u));
    function circle(o,r){return Array.from({length:28},(_,i)=>P(add(add(o,u,C(i*tau/28)*r),v,S(i*tau/28)*r)))}
    if(abs(P.depth(ax))<.9998){
      const edge=add(u.map(k=>k*C(view+.5*pi)),v,S(view+.5*pi));
      const verts=[P(add(a,edge,-radius)),P(add(b,edge,-radius)),P(add(b,edge,radius)),P(add(a,edge,radius))];
      shape(circle(a,radius),col[4],col[1],.65);
      shape(verts,grad(verts[0],verts[3],col),col[0],.55);
      if(trim&&length>10){
        for(let f of [.08,.14,.86,.92]){
          let p=mix(a,b,f);
          shape(Array.from({length:14},(_,i)=>{let phi=view+pi*(i/13-.5);return P(add(add(p,u,radius*C(phi)),v,radius*S(phi)))}),null,f===.08||f===.92?'#1534519b':'#fbffffad',.75)
        }
      }
    }
    const face=circle(b,radius);
    shape(face,grad(face[3],face[17],col),col[5],.7);
    if(trim)shape(circle(b,radius*.69),col[0],col[2],.77);
  }
  function truss(P,a,b,r,bar=steel){
    const u=abs(a[0]-b[0])>abs(a[1]-b[1])?Y:X,n=Math.max(1,Math.round(Math.hypot(...add(b,a,-1))/(r*1.65)));
    let points=[a,b].map(p=>[-1,1].map(s=>P(add(p,u,s*r))));
    for(let [aa,bb] of [0,1].map(i=>[points[0][i],points[1][i]]))pipe(aa,bb,2.4,bar);
    for(let i=0;i<n;i++){
      const v=mix(a,b,i/n),w=mix(a,b,(i+1)/n);
      line(P(add(v,u,-r)),P(add(w,u,r)),bar[3],1.2);
      line(P(add(v,u,r)),P(add(w,u,-r)),bar[2],1.2);
      line(P(add(v,u,-r)),P(add(v,u,r)),bar[1],1.1)
    }
  }
  if(id==='station'){
    const P=camera(.43+angle,.50,-.23,1.06);
    const side=P.depth(X)>0?1:-1;
    const backbone=(s)=>{
      truss(P,[0,0,0],[s*166,0,0],6);
      for(const x of [48,82,104,132,151]){
        box(P,[x*s,0,0],[x===48?16:8,14,13],steel);
        if(x===82||x===132)box(P,[x*s,0,0],[4,16,16],gold);
      }
      for(const xx of [96,144]){
        const x=xx*s;
        cylinder(P,[x,0,0],Y,X,Z,24,5,gold);
        for(const dy of [-1,1]){
          pipe(P([x,10*dy,0]),P([x,108*dy,0]),2.2);
          for(const i of [-1,1]){
            const z=i*s*1.7;
            box(P,[x+i*10.45,59*dy,z],[17.9,95,1.2],gold,{2:(w,h)=>cells(w,h,4,26,true)});
          }
          for(let j of [11.7,106.9])pipe(P([x-20,j*dy,-1.7*s]),P([x+20,j*dy,1.7*s]),2);
        }
        led(P([x*s>100?x+s*18:x,107,2]),1.2,'#ffac49',s)
      }
      for(let x of [42,55,68]){
        box(P,[x*s,-34,-4],[11.8,55,2.4],steel,{2:(w,h)=>{
          for(let j=0;j<8;j++){rect(.3,j*h/8+.3,w-.6,h/8-.5,grad([0,0],[w,h],['#566983','#bdf7ff','#6885a3']),'#effaff',.6)}
        }});
        box(P,[x*s,17,0],[11.8,21,2],steel,{2:(w,h)=>cells(w,h,2,5)})
      }
    };
    backbone(-side);backbone(side);
    const parts=[];
    function part(p,fn){parts.push([P.depth(p),fn])}
    for(let s of [-1,1]){
      let len=s>0?24:29;
      part([s*25,-9,20],()=>cylinder(P,[s*25,-9,20],X,Y,Z,len,9));
      part([s*36,-9,20],()=>{cylinder(P,[s*40,-9,20],X,Y,Z,7,6);led(P([s*41,-8,23]),1.2,'#5efbfe')});
      part([s*21,-7,-35],()=>cylinder(P,[s*21,-7,-35],X,Y,Z,24,7,gold))
    }
    for(const [z,d,r,g]of [[-83,16,4,1],[-67,15,7,0],[-48,21,11,0],[-34,6,9,1],[-15,32,12,0],[6,8,12,1],[20,20,11,0],[41,20,10,0],[61,18,7,0],[76,10,5,1]]){
      part([0,-8,z],()=>{cylinder(P,[0,-8,z],Z,X,Y,d,r,g?gold:steel);
        if(d>16)box(P,[0,-8+r,z],[5,3,9],steel)})
    }
    part([0,11,12],()=>cylinder(P,[0,10,12],Y,X,Z,23,7));
    part([0,-30,-5],()=>cylinder(P,[0,-28,-5],Y,X,Z,21,7));
    for(const s of [1,-1])part([s*23,0,-64],()=>{
      pipe(P([0,-6,-64]),P([s*40,-6,-64]),1.75);
      box(P,[24*s,-6,-64],[31,15,1.2],steel,{2:(w,h)=>cells(w,h,6,3)})
    });
    for(let [_,fn] of parts.sort((a,b)=>a[0]-b[0]))fn();
    let a=P([21,2,22]),b=P([43,40,22]),d=P([31,55,30]);
    pipe(a,b,3);pipe(b,d,3);
    for(let p of [a,b,d])dot(p,2.8,'#f4f7ff',black,.8)
  }

  // A reflector built in its aperture plane. Rings and spokes map the bowl.
  function reflector(P,o,n,u,v,r,depth,mesh){
    const front=P.depth(n)>0;
    const point=(a,k=1,lift=0)=>P(add(add(add(o,u,r*k*C(a)),v,r*k*S(a)),n,-depth*(1-k*k)+lift));
    const ring=k=>Array.from({length:68},(_,i)=>point(tau*i/68,k));
    const rim=ring(1),center=point(0,0),nseg=mesh?48:40;
    const tone=front?(mesh?['#243e5e','#436182','#76a0b9','#a8cde6','#e0f2ff']:['#516387','#849ab0','#a7c6df','#f3f6ff','#aec4d9']):['#0c2541','#264466','#607c95','#94b4cb','#294361'];
    const focus=point(-pi*.3);
    shape(rim,radial(mix(focus,center,.69),r*1.15,tone),'#09172c',2.2);
    for(let i=0;i<nseg;i++){
      const a=tau*i/nseg,b=tau*(i+1)/nseg;
      const p=[center,point(a,.51),point(a),point(b),point(b,.51)];
      shape(p,i%4===1?'#162c493f':i%2?'#17365420':'#e0faff24',null);
      const edge=[center,point(a,.25),point(a,.5),point(a,.75),point(a)];
      shape(edge,null,'#12233f89',front?.72:1.8);
      if(mesh||!front){
        for(let j=1;j<8;j++)line(point(j%2?a:b,(j+1)/8),point(j%2?b:a,j/8),'#dcfaff76',.54)
      }else if(i%4===0){
        shape(edge,null,'#f9ffff9f',1.18);
      }
    }
    for(let k of [1,.87,.75,.625,.5,.375,.25,.125]){
      let d=ring(k);d.push(d[0]);
      shape(d,null,'#2d466691',k===1?2.8:.85);
      const e=d.map(([x,y])=>[x,y-.75]);shape(e,null,'#ffffffa9',k===1?1.6:.58);
    }
    if(!mesh){
      const centerTip=P(add(o,n,71));
      if(front){
        const neck=ring(.12);shape(neck,'#172436',snow,1);
        for(let a=0;a<4;a++){
          const p=pi*(a/2+.25),b=point(p,.89);
          line(b,centerTip,'#182c45',4.3);line(b,centerTip,snow,1.7);
          line(point(p+.08,.89),centerTip,'#395272',1.6);
          dot(b,2.5,black,snow,.8)
        }
        cylinder(P,add(o,n,64),n,u,v,19,10,steel);led(centerTip,3.1,'#67fffb');
      }else{
        const m=add(o,n,-depth-5);cylinder(P,m,n,u,v,21,31,steel);
        for(let i=0;i<12;i++)line(point(pi*i/6,.21,-10),point(pi*i/6,.97),'#e6f7ffaf',1.15)
      }
    }else{
      const small=ring(.13);shape(small,'#4f7898','#d6fcff',1.4)
    }
  }
  if(id==='dish'){
    const P=camera(.69+.74*S(angle),.28,-.018,1.21);
    const tilt=.86+.06*S(t*.47),n=[0,S(tilt),C(tilt)],v=[0,C(tilt),-S(tilt)],o=[0,47,12];
    const metalwork=()=>{
      cylinder(P,[0,-132,0],Y,X,Z,18,65,steel);
      cylinder(P,[0,-116,0],Y,X,Z,13,52,steel);
      cylinder(P,[0,-102,0],Y,X,Z,16,48,steel);
      for(let i=0;i<22;i++){
        const a=tau*i/22,p=[C(a)*48,-94,S(a)*48];
        if(P.depth([p[0],0,p[2]])>0)line(P(p),P(add(p,Y,-17)),'#283759',1.2)
      }
      cylinder(P,[0,-88,0],Y,X,Z,15,52,steel);
      box(P,[0,-47,0],[23,72,34],steel);
      for(let s of [-1,1]){
        truss(P,[s*44,-85,0],[s*18,13,-14],6.6);
        pipe(P([s*16,-85,31]),P([s*18,13,-14]),8);
        pipe(P([s*28,-86,-31]),P([s*18,13,-14]),6);
        led(P([s*48,-85,11]),1.9,'#ff775e',s)
      }
      cylinder(P,[0,0,-14],X,Y,Z,80,17,steel);
      for(let s of [-1,1]){
        cylinder(P,[40*s,0,-14],X,Y,Z,8,14,gold);
        pipe(P([40*s,0,-14]),P(add(add(o,X,84*s),n,-21)),6)
      }
      let hall=[-10,-135,48];box(P,hall,[54,22,22],steel,{2:w=>{for(let i=0;i<6;i++)rect(i*8+4,5,6,6,'#29415f',ice,.65)}})
    };
    metalwork();
    reflector(P,o,n,X,v,132,39,false);
  }

  if(id==='fast'||id==='array'){
    const forest=id==='fast',yaw=.29+angle,P=camera(yaw,forest?.79:.88,0,1);
    const n=lite?22:56,spoke=(r,a,y=0)=>[r*C(a),y,r*S(a)];
    const levels=forest?[116,125,133,145,162,172,186]:[0,48,97,140,159,172,186];
    const offset=forest?-24:0;
    const rings=levels.map((r,i)=>Array.from({length:n},(_,j)=>{
      const a=j*tau/n;
      const rr=i<=1?r:r+7*(rand()-.5)+1.2*S(a*13);
      let h=forest?offset+i*2.5+(i>1?(.5+.5*C(a*7+i*1.2))*(i===5?41:24)*(.28+rand()*.7):0):.9*rand();
      if(!forest&&i>3)h=(i-3)*6*Math.max(0,C(a*5)+.2*S(7*a))*(.7+rand()*.7);
      if(forest&&i>=3)h+=12*Math.max(0,C(a*3));
      return spoke(rr,a,h)
    }));
    const layers=forest?['#122538','#1e3942','#1a4f48','#284837']:['#5e3543','#8a4436','#a3573b','#b96244'];
    const colors=forest?['#133f4d','#125856','#186658','#27835e','#3a9665','#59a967','#8bba69','#b3ca6f']:['#954b37','#aa5941','#bf7447','#cc8647','#d8955b','#e7ab68','#f1c07e','#ffd096'];
    const rim=rings[6],rows=[];
    for(let i=0;i<n;i++){
      const a=rim[i],b=rim[(i+1)%n];
      if(P.depth([a[0],0,a[2]])< -8)continue;
      for(let j=0;j<4;j++){
        function edge(p,k){return P([p[0]*(.94+.015*k),offset-30+(p[1]-offset+30)*k/4,p[2]*(.94+.015*k)])}
        shape([edge(a,j),edge(b,j),edge(b,j+1),edge(a,j+1)],layers[j],layers[j],.58)
      }
      if(i%2)line(P(a),P([a[0]*.94,offset-30,a[2]*.94]),'#07122d44',1.2)
    }
    const projected=rings.map(band=>band.map(P));
    for(let i=0;i<6;i++)for(let j=0;j<n;j++){
      const a=rings[i][j],b=rings[i+1][j],d=rings[i+1][(j+1)%n],f=rings[i][(j+1)%n];
      const k=(j+1)%n,A=projected[i][j],B=projected[i+1][j],D=projected[i+1][k],F=projected[i][k];
      for(let [points,verts] of [[[a,b,d],[A,B,D]],[[a,d,f],[A,D,F]]]){
        const center=[(points[0][0]+points[1][0]+points[2][0])/3,(points[0][1]+points[1][1]+points[2][1])/3,(points[0][2]+points[1][2]+points[2][2])/3];
        const delta=points[0][1]-points[1][1],facing=C(j*tau/n-.3);
        const shade=(forest?3.3:4.4)+delta*.13*facing+(rand()-.5)*(forest?5:2.5)+(i===0&&forest?-1.8:0);
        rows.push([P.depth(center),verts,colors[clamp(Math.floor(shade),0,7)],P(center),i,(i*938+j*11+rows.length*17)%97/97])
      }
    }
    rows.sort((a,b)=>a[0]-b[0]);
    for(let [_,points,col,p,i,noise] of rows){
      shape(points,col,col,.75);
      if(lite)continue;
      if(forest&&i>1){
        let [x,y]=p,r=1+noise*3;
        shape([[x-r,y],[x-.3*r,y-1.9*r],[x+r,y-r*.25]],noise>.5?'#17423388':'#0c505281');
        line([x-r,y],[x-.3*r,y-1.9*r],'#bbdf834f',.8);
      }else if(!forest){
        line(p,[p[0]+1+noise*2,p[1]-.6],i>3?'#9646228a':'#fbd99768',.82)
      }
    }
    if(forest){
      const o=[0,offset+3,0];
      const path=Array.from({length:81},(_,i)=>P(spoke(124,i*tau/80,offset+6)));
      shape(path,null,'#22313f',7);shape(path,null,'#8999a0',4);shape(path,null,'#dddcc6',1);
      reflector(P,o,Y,X,Z,119,32,true);
      for(let i=0;i<44;i++){
        const a=i*tau/44;
        line(P(spoke(119,a,offset+4)),P(spoke(122,a,offset+8)),'#24374a',1.3)
      }
      const focus=P([0,56,0]);
      let masts=[];
      for(let i=0;i<6;i++){
        const a=i*pi/3+.19,v=spoke(137,a,offset+12),top=spoke(137,a,78);
        masts.push({v,top,a})
      }
      masts.sort((a,b)=>P.depth(a.v)-P.depth(b.v));
      for(let {v,top,a} of masts){
        const high=P(top),b1=P(spoke(137,a-.03,offset+12)),b2=P(spoke(137,a+.03,offset+12));
        for(let j of [-1,1]){
          const end=P(spoke(161,a+.12*j,offset+18));
          line(high,end,'#162733',1.3);line(high,end,'#c6dfed',.58);
        }
        for(let k=0;k<11;k++){
          const j=k/11,u=(k+1)/11;
          line(mix(b1,high,j),mix(b2,high,u),'#d2e8ed',1);
          line(mix(b2,high,j),mix(b1,high,u),'#294266',.95)
        }
        pipe(b1,high,2);pipe(b2,high,2);line(P(v),high,'#f4f7ff',.78);
        line(high,focus,'#22374f',1.5);line(high,focus,'#edeffa',.6);
        led(high,1.35,'#ff9969',a);
      }
      cylinder(P,[0,48,0],Y,X,Z,8,7,steel);cylinder(P,[0,54,0],Y,X,Z,6,9,steel);
      led(P([0,51,10]),2.4,'#59ffff');
      for(let k of [-1,1])box(P,spoke(144,1.34+.16*k,offset+15),[13,7,9],steel)
    }else{
      // Low mesas on the rim of the high desert.
      for(let [a,r,size] of [[.56,145,13],[.76,148,9],[.95,149,6],[2.76,157,12],[2.64,154,6],[4.58,161,11],[4.69,165,7],[4.45,158,6]]){
        const v=spoke(r,a,4);
        const ring=(s,h)=>Array.from({length:8},(_,j)=>P(add(v,spoke(size*s*(1+.21*S(j*4)),j*pi/4+yaw,h*size))));
        const b=ring(1.4,0),m=ring(.89,.4),d=ring(.77,1.07);
        for(let j=0;j<4;j++){
          shape([b[j],b[j+1],m[j+1],m[j]],j<2?'#b66742':'#db954d','#bb7048',.42);
          shape([m[j],m[j+1],d[j+1],d[j]],['#8d463d','#a35341','#cd7447','#df854b'][j],'#bf7249',.46)
        }
        shape(d,'#f7b173','#ffc784',.7)
      }
      const paths=Array.from({length:3},(_,i)=>i*tau/3+pi*.5+.13);
      const stations=[];
      for(let [i,a] of paths.entries()){
        const a0=P(spoke(0,0,2)),a1=P(spoke(164,a,2));
        line(a0,a1,'#a95a3c',6.7);line(a0,a1,'#ffdca1',4.8);line(a0,a1,'#82503c',2.2);
        line(a0,P(spoke(164,a-.009,2)),'#e0d6b9',.6);
        for(let j=0;j<9;j++){
          const r=19+j*17+.07*j*j;
          const v=spoke(r,a,3);
          stations.push([v,i,j])
        }
      }
      const p=P([0,3,0]);box(P,[0,5,0],[13,9,11],steel);
      const control=spoke(35,3.09,5);
      line(p,P(control),'#fcd79d',3);
      box(P,control,[14,7,10],steel);
      box(P,add(control,[8,-1,4]),[6,5,8],steel);
      pipe(P(add(control,X,-10)),P(add(control,[-10,14,0])),1.2);
      led(P(add(control,[-10,14,0])),.95,'#fc753f')
      for(let [v,i,j] of stations.sort((a,b)=>P.depth(a[0])-P.depth(b[0]))){
        const a=P(v),b=P(add(v,Y,9));const x=b[0],y=b[1];
        shape([[a[0]-3,a[1]],[a[0]+3,a[1]],[a[0]+11,a[1]+2],[a[0]+7,a[1]+3]],'#7a391d83');
        pipe(a,b,5);
        const tilt=.47+.16*C(yaw);
        c.save();c.translate(x,y);c.rotate(-.26+.24*S(yaw));
        shape([[-7,0],[-4.7,4.7],[.2,6.2],[4.8,4.7],[7,0]],grad([-7,0],[7,0],steel),'#28416d',.52);
        c.beginPath();c.ellipse(0,0,7,7*tilt,0,0,tau);
        c.fillStyle=radial([-1,1],7,['#c9dbef','#effaff','#ffffff']);c.fill();c.lineWidth=.77;c.strokeStyle='#315577';c.stroke();
        c.beginPath();c.ellipse(0,0,6,6*tilt,0,0,tau);c.strokeStyle='#bbcfd9';c.lineWidth=.65;c.stroke();
        shape([[-5,1],[-2.2,-5.1],[2.7,2]],null,'#51658b',.58);
        dot([-2.2,-5.1],1.25,black);c.restore()
      }
      for(let i=0;i<3;i++){
        let f=(t*.33+i*.23)%1;
        let a=paths[i],p=P(spoke(157*(1-f),a,5)),q=P(spoke(157*(1-f)+11,a,5));
        line(q,p,'#1acced',2.5);led(p,2.2,'#5dffff',i)
      }
      led(p,3,'#42ffff')
    }
  }
  if(id==='cable'||id==='orbitEarth'){
    const R=173,D=pi/180,yaw=184+S(angle)*21,pitch=(31+S(angle*.9)*7)*D;
    const globe=(lon,lat,edge=false)=>{
      const a=(lon-yaw)*D,b=lat*D,x=C(b)*S(a),y=-S(b)*C(pitch)+C(b)*C(a)*S(pitch);
      if(S(b)*S(pitch)+C(b)*C(a)*C(pitch)<0){
        if(!edge)return null;
        const f=R/(Math.hypot(x,y)||1);return [f*x,f*y]
      }
      return [x*R,y*R]
    };
    const geo=(a,b)=>globe(a,b,true);
    const shores=[
      [ [44,80],[73,73],[76,75],[99,78],[114,75],[118,72],[129,73],[132,70],[141,72],[151,71],[157,69],[163,70],[172,70],[178,68],[183,69],[189,66],[190,65],[186,64],[182,65],[181,63],[176,62],[171,60],[169,60],[165,59],[164,61],[162,60],[163,57],[162,56],[160,55],[158,53],[156.7,51],[155.5,52],[156.5,56],[160,60],[163,62],[159,61],[154,60],[152,59],[148,59],[145,60],[140,58],[137,56],[140,54],[141,52],[140,49],[138,46],[135,43],[132,43],[129,42],[129,40],[127,39],[129,38],[129.6,36],[129,35],[127,34],[126,35],[126,37],[125,39],[123,40],[121,39],[120,40],[118,39],[118,38],[121,37],[122,36],[120,35],[120,34],[121,32],[122,31],[121,30],[121,28],[119,26],[117,24],[114,22],[111,21],[109,21],[107,20],[106,18],[108,16],[109,13],[108,11],[106,10],[105,9],[104,11],[102,12],[100,13],[99,9],[102,6],[104,2],[102,2],[99,6],[98,9],[97,15],[95,16],[92,21],[88,21],[82,19],[71,10],[70,27],[52,42],[44,60]],
      [[141,45.6],[143,44.1],[145.5,44.36],[145.4,43],[143.2,42],[142.1,42.6],[140.6,41.4],[139.9,42.5],[141.3,43.5]],
      [[140.5,41.4],[141.7,41.3],[142.06,39.6],[141.1,38.5],[140.8,36.6],[141,35.6],[139.87,34.9],[139.8,35.5],[138.45,34.6],[137.3,34.75],[135.8,33.5],[135,34.5],[133.95,34.63],[132.1,34],[131,34.1],[132.8,35.4],[135.2,35.6],[136,36.4],[137,37.4],[137.2,36.8],[138.4,37.15],[139.7,38.7],[139.9,40.2]],
      [[130.3,33.9],[131.91,33.06],[131.4,31.5],[130.7,30.9],[129.68,32.6]],
      [[132.2,33.7],[133.3,34.2],[134.7,34.3],[134.4,33.6],[133,33]],
      [[141.8,46.8],[142.7,49.5],[141.6,52.4],[142.8,54.5],[144,52],[143.7,49.8],[143,48],[143.7,46.2]],
      [[121.5,25.3],[122,24],[120.9,22],[120.2,23.5]],
      [[195,71],[206,72],[212,70],[220,70],[224,69],[230,70],[232,72],[240,74],[247,73],[249,69],[254,68],[261,71],[266,69],[275,70],[278,64],[282,61],[288,58],[295,54],[300,49],[298,45],[291,44],[289,41],[284,38],[282,34],[278,30],[276,27],[274,29],[270,29],[265,30],[263,27],[262,23],[264,19],[269,18],[271,20],[273,21],[272,17],[274,16],[277,15],[277,10],[281,9],[283,8],[282,7],[278,8],[275,9],[273,13],[268,14],[265,16],[261,16],[258,17],[255,19],[254,22],[251,25],[249,27],[246,31],[245.24,31],[247,27.3],[250.2,23.5],[249.3,22.9],[247,24.4],[244,27.9],[242.9,32.4],[242,33.5],[239.5,34.5],[238.3,36],[237.5,37.7],[236.7,39],[235.6,40.5],[235.5,42.8],[236.1,46.4],[235.23,48.3],[237.4,47.8],[237,49.3],[233.1,51],[231,54],[230,55.1],[228,57],[225,58.7],[221,59.15],[217,60],[213,60.4],[211,60],[207,58.8],[209,61],[206,59.6],[203,57.7],[199,56.9],[195,55],[194,55.4],[199,58.8],[202,59.3],[198,59.2],[193.8,59.9],[193.1,62.3],[195.9,63.8],[199,64],[197.9,65],[192,65.7],[194,66.7],[197.6,66.5],[195.3,68.7],[197.1,70]],
      [[232,50.9],[234,50.76],[237,48.9],[236.8,48.3],[234.4,48.7],[232.8,50]],
      [[228,54.0],[226.8,53.6],[228.1,52.4],[229.1,53.8]],
      [[207.2,58.5],[208.1,57.86],[205.2,56.84],[205.5,57.7]],
      [[119.55,18.3],[122.3,18.6],[122,16.2],[124,13.1],[121.3,13.8],[119.98,15.8]],
      [[122,12.75],[124.14,12.75],[125.5,11.3],[123,9.2],[121.6,10.9]],
      [[124,9.55],[126.33,9.1],[126.34,7.6],[125.5,5.4],[124.7,6.4],[123,7],[121.9,7.69]],
      [[109,6],[113,6.6],[117,7.1],[119.3,5.3],[117,2.6],[116.1,-2],[116.2,-4.1],[110,-3.4],[108,1.7]],
      [[131,-1.1],[134.7,-1.2],[136,-2.64],[139,-1.5],[145,-3.8],[146.8,-5.8],[151,-9.5],[149,-10.44],[145.1,-8],[141,-9.4],[138,-7.2],[132,-4]],
      [[116,-21],[123,-15],[128,-14],[134,-12],[137,-15.4],[140,-18],[141,-13.9],[142,-10.7],[144,-14.7],[146,-18.7],[151,-23],[153,-28.5],[151,-33.8],[149,-37.2],[145,-38.45],[138,-35],[137,-33.7],[130,-31.3],[123,-34.3],[116,-34.9],[113,-27.8]],
      [[281.9,8.6],[282.1,2],[279,-1],[278.98,-6],[281,-9],[283,-12],[286,-16],[290,-19],[290.1,-26],[288,-31],[287,-36],[285,-40],[285,-50],[289,-55],[296,-51],[301,-42],[309,-24],[318,-14],[319,-4],[311,5],[300,7],[293,10],[286,11]],
      [[241,74],[235,75],[229,74],[231,72],[238,73]],
      [[246,74],[245,71],[251,69.7],[256,72],[255,74]],
      [[172,-34],[175,-37],[178,-38],[176,-41],[174,-40]],
      [[172,-41],[174,-42],[171,-44],[168,-46],[166,-45]]
    ];
    c.rotate(-.094);
    const origin=[0,0];
    dot(origin,199,radial(origin,199,['#313fff00','#2479fa00','#2c6fff00','#318cff3f','#319cff00']));
    dot(origin,188,radial(origin,188,['#4176ff00','#26a0ff00','#388dff00','#438aff18','#78f4ff85','#3099ff00']));
    dot(origin,R,radial([-78,-86],285,['#1fb3db','#126db8','#0a3b85','#0a2154','#110f37']),'#a6ebff',1.4);
    c.save();c.clip();
    if(!lite&&id==='cable')for(let i=0;i<370;i++){
      let ox=rand()*360-180,oy=rand()*360-180;
      line([ox,oy],[ox-1+rand()*3,oy-.67],rand()>.5?'#7afaff26':'#2f91cd2b',.74)
    }
    for(let region of shores){
      const coast=region.map(a=>geo(...a));
      const shade=grad([-130,-120],[110,80],['#91c5a1','#3f966b','#196556','#19526c','#193153']);
      shape(coast,shade,'#87d9c7',.7);
      c.save();c.clip();
      let ax=Math.min(...coast.map(p=>p[0])),ay=Math.min(...coast.map(p=>p[1]));
      let bw=Math.max(...coast.map(p=>p[0]))-ax,bh=Math.max(...coast.map(p=>p[1]))-ay;
      if(!lite)for(let j=0;j<Math.min(id==='cable'?350:96,region.length*5);j++){
        let x=ax+rand()*bw,y=ay+rand()*bh,s=rand()*3+2;
        shape([[x-s,y],[x+.4*s,y-s],[x+s,y],[x+s*.5,y+.4*s]],rand()>.5?'#fff4af27':'#07234835');
      }
      c.restore();
    }
    seed=438;
    if(!lite)for(let chain of [[[141,43],[156,51],14],[[193,55],[174,52],20],[[122,24],[129,31],16],[[220,59],[227,55],12],[[131,18],[134,25],6],[[196,22],[204,19],6]]){
      for(let j=0;j<chain[2];j++){
        let [x,y]=mix(chain[0],chain[1],j/chain[2]);
        const p=globe(x+rand()-.5,y+.65*rand()-.3);
        if(p)dot(p,.5+rand()*.8,'#5fa789','#9ce1c6',.45)
      }
    }
    if(!lite&&id==='cable')for(let x=0;x<360;x+=15){
      let a=[];for(let y=-88;y<90;y+=2){let p=globe(x,y);if(!p){shape(a,null,'#b0f4ff28',.55);a=[]}else a.push(p)}
      shape(a,null,'#b0f4ff28',.55)
    }
    if(!lite&&id==='cable')for(let y=-75;y<=75;y+=15){
      let a=[];for(let x=0;x<=360;x+=2){let p=globe(x,y);if(!p){shape(a,null,'#b0f4ff28',.55);a=[]}else a.push(p)}
      shape(a,null,'#b0f4ff28',.55)
    }
    dot(origin,R,radial([-51,-43],231,['#2dbaff00','#2d45c200','#090f2f16','#05102d59','#020721ed']));
    if(id==='cable')for(let base of [[140,36],[135,34],[129,38],[121,31],[238,37],[242,34],[236,45],[237,49],[127,34],[120,23],[151,-34],[232,60],[249,32]]){
      let p=globe(...base);
      if(p){
        dot(p,9,radial(p,9,['#ffac5391','#ffae432b','#ff973700']));
        if(!lite)for(let j=0;j<19;j++)dot([p[0]+(rand()-.5)*9,p[1]+(rand()-.5)*8],.25+rand()*.61,'#ffda8c');
      }
    }
    dot(origin,R,radial(origin,R,['#00dbff00','#00dbff00','#00dbff00','#00dbff00','#00dbff00','#00dbff00','#1581ff42','#71f3ffbc']));
    if(id==="cable"){
    const route=k=>geo(139.95+95.65*k,34.96+8.14*k+S(k*pi)*6.25);
    const pts=Array.from({length:66},(_,i)=>route(i/65));
    shape(pts,null,'#14245493',7);shape(pts,null,'#ffbb3854',5);shape(pts,null,'#ffbf49',2.7);shape(pts,null,'#fff3b5',1.23);
    shape([geo(136.85,34.3),geo(137.46,32.39),geo(141.6,32.5),route(.052)],null,'#ffce6b',1.7);
    for(let e of [0,1]){
      const p=route(e),u=(t*.9+e*.43)%1;dot(p,8+u*15,null,'rgba(218,253,255,'+(1-u)+')',1.2);
      dot(p,7,'#0c4679',snow,1.7);led(p,3.3,'#ffd362',e)
    }
    for(let j=0;j<3;j++){
      let k=(t*.33+j/3)%1;
      const p=route(k);
      shape(Array.from({length:7},(_,j)=>route(Math.max(0,k-.01*j))),null,'#ffeea18a',3.2);
      led(p,2.8,'#ffdd65',j)
    }
    }
    c.restore();
    dot(origin,R,null,'#b7f9ff',1.27)
  }
  if(id==='lunar'){
    c.rotate(.08*S(angle));c.scale(.96,.96);
    const earth=[-102,73],moon=[110,-75];
    c.save();c.translate(...earth);c.scale(.52,.52);drawOrbit(c,'orbitEarth',angle,t);c.restore();
    const r=65;
    c.save();c.translate(...moon);
    dot([0,0],r,radial([-27,-28],109,['#fcf5dd','#c2c3bf','#888da0','#45465c','#111935']),'#bdd8f1',.8);
    c.clip();
    const longitude=.32*S(angle);
    function crater(a,b,size,mare=false){
      const x=r*C(b)*S(a+longitude),y=r*S(b),z=C(b)*C(a+longitude);
      if(z<0)return;
      c.save();c.translate(x,y);const tilt=Math.atan2(y,x);
      c.rotate(tilt);c.scale(Math.max(.05,z),1);c.rotate(-tilt);
      if(mare){
        const p=Array.from({length:24},(_,i)=>{let q=i*pi/12,r0=size*(.82+.24*C(i*8.3));return [r0*C(q),r0*S(q)]});
        shape(p,'#2d314540');
      }else{
        dot([0,0],size,grad([-size*.7,-size*.7],[size*.6,size*.6],['#181c357a','#30364840','#ecf5ff3f']),'#faf7ee3a',.6);
        c.beginPath();c.arc(0,0,size,.4*pi,1.3*pi);c.strokeStyle='#20284850';c.lineWidth=.4;c.stroke()
      }
      c.restore();
    }
    for(let p of [[-.48,-.47,19],[.2,-.43,14],[.51,-.22,13],[.33,-.04,11],[.74,-.06,8],[-.74,-.08,16],[-.58,.14,12]])crater(...p,true);
    if(!lite)for(let j=0;j<148;j++)crater((rand()-.5)*3.64,(rand()-.5)*3,rand()**3*4.5+.6);
    for(let j=0;j<19;j++){
      let a=j*tau/19;line([-11,42],[-11+S(a)*rand()*62,42+C(a)*rand()*62],'#fff8cf65',.57)
    }
    crater(-.21,.7,4.5);
    dot([0,0],r,radial([-36,-28],113,['#ffffff00','#fffffd00','#1f273a00','#0f1d458f','#060f2bf8']));
    c.restore();
    c.save();c.translate(...moon);c.rotate(.68);
    c.beginPath();c.ellipse(0,0,89,30,0,0,pi);c.strokeStyle='#cbe9ff80';c.lineWidth=.85;c.stroke();c.restore();
    const off=.21*S(angle)+.15*S(t*.46);
    const sat=add(moon,[-89*C(.68)*C(off)-30*S(.68)*S(off),-89*S(.68)*C(off)+30*C(.68)*S(off)]);
    const end=add(earth,[55, -52]);
    const delta=add(sat,end,-1);
    const at=k=>add(end,delta,k);
    for(let [w,col] of [[12,'#36eeff1b'],[5,'#36eeff4a'],[2,'#57ffea'],[.76,'#efffff']])line(sat,end,col,w);
    for(let i=0;i<4;i++){
      let k=(i*.25+t*.45)%1;
      const p=at(1-k);line(at(Math.min(1,1-k+.06)),p,'#ffffff9e',3.25);led(p,2.5,'#9cfff9')
    }
    led(end,4.5,'#51ffff');
    c.save();c.translate(...sat);c.rotate(.58);
    const P=camera(.28+.4*S(angle),.38);
    box(P,[0,0,0],[25,27,22],gold,{2:(w,h)=>foil(w,h)});
    pipe(P([0,-10,0]),P([0,-22,0]),8);
    for(let i of [-1,1]){
      pipe(P([11*i,0,0]),P([23*i,0,0]),3);
      box(P,[32*i,0,0],[25,19,2],steel,{2:(w,h)=>cells(w,h,4,3)})
    }
    led(P([0,-22,0]),3,'#64ffff');c.restore()
  }
  if(id==='voyager'){
    const target=[-139,121],craft=[34,-37],sun=[-162,98];
    c.save();c.translate(...target);c.scale(.081,.081);drawOrbit(c,'orbitEarth',angle,t);c.restore();
    dot(sun,45,radial(sun,45,['#ffffffec','#ffc86963','#ff925024','#ffb65d00']));
    led(sun,4.1,'#ffd270');
    line(add(sun,[-26,0]),add(sun,[40,0]),'#fff5ac6b',.88);
    line(add(sun,[0,-18]),add(sun,[0,19]),'#fff5ac6b',.83);
    const q=mix(craft,target,.28),wire=add(target,q,-1),distance=Math.hypot(...wire),bearing=Math.atan2(wire[1],wire[0]);
    for(let j=0;j<6;j++){
      let u=(j/6+.19*t)%1;
      const r=20+(distance-38)*u,shine=S(pi*u);
      c.beginPath();c.arc(...q,r,bearing-.35,bearing+.35);
      c.lineWidth=7;c.strokeStyle='rgba(92,215,255,'+shine*.09+')';c.stroke();
      c.lineWidth=1.5;c.strokeStyle='rgba(116,230,255,'+shine*.95+')';c.stroke()
    }
    c.save();c.translate(...craft);
    const P=camera(-.76+.4*S(angle),-.39,.22);
    const o=[0,0,0];
    truss(P,[0,3,-49],[123,102,-49],3.5);
    for(let j=0;j<3;j++)dot(P([117+2*j,100+j*2,-49]),2.1,snow);
    pipe(P([-11,0,-46]),P([-151,31,-48]),2.7);
    pipe(P([16,0,-46]),P([68,-140,-47]),2.4);
    led(P([-151,31,-48]),1.4,'#ffde6e');
    truss(P,[0,0,-50],[-87,88,-50],5);
    for(let i=0;i<3;i++){
      const v=[-87-i*15,88+i*7,-50];
      cylinder(P,v,X,Y,Z,17,9,gold);
      for(let j=-4;j<=4;j++)line(P(add(v,[j*1.5,-9,0])),P(add(v,[j*1.5,9,0])),'#654639',1.44)
    }
    cylinder(P,[0,0,-48],Z,X,Y,42,42,steel);
    box(P,[13,0,-45],[78,62,29],gold,{any:(w,h)=>foil(w,h)});
    plane(P,[51,0,-45],Z,[0,-1,0],43,43,()=>{
      const center=[21.5,21.5];
      dot(center,21,grad([0,0],[40,40],gold),'#ffdf8b',1.3);
      for(let i=1;i<11;i++)dot(center,3+i*1.48,null,'#401b0c91',.7);
      dot(center,6.5,'#ffdc82','#8f492a',.6);
      for(let i=0;i<9;i++)line(center,add(center,[C(i*pi/4.5)*5,S(i*pi/4.5)*5]),'#9f5428',.45);
    });
    truss(P,[0,0,-41],[98,-63,-41],8);
    box(P,[101,-64,-43],[24,37,33],steel);
    for(let i of [-1,1]){
      let p=[102,-64+i*10,-23];
      cylinder(P,p,Z,X,Y,19,7,gold);circleFace(P,add(p,Z,11),X,Y,12);
    }
    cylinder(P,[0,0,-23],Z,X,Y,26,23,steel);
    reflector(P,o,Z,X,Y,88,25,false);
    c.restore()
  }
  c.restore()
}
