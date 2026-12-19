/* Microscopic illustrations. z points out of the wafer. Colours, glowing
   signals and the apparent sizes of atomic particles are illustrative. */
function drawTiny(c,id,angle=0,t=0){
  c.save();
  const pi=Math.PI, tau=2*pi, sin=Math.sin,cos=Math.cos;
  const tr=c.getTransform?.(),small=tr && Math.hypot(tr.a,tr.b)<.34;
  c.lineJoin='round';c.lineCap='round';
  function stops(g,cs){cs.forEach((s,i)=>Array.isArray(s)?g.addColorStop(...s):g.addColorStop(i/(cs.length-1),s));return g}
  function lin(a,b,...cs){return stops(c.createLinearGradient(...a,...b),cs)}
  function radial(x,y,r,...cs){return stops(c.createRadialGradient(x,y,0,x,y,r),cs)}
  function path(pts,fill,col,w=1,close=true){
    c.beginPath(); c.moveTo(...pts[0]);
    for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);
    if(close)c.closePath();
    if(fill){c.fillStyle=fill;c.fill()}
    if(col){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  }
  function line(pts,col,w=1){path(pts,null,col,w,false)}
  function disk(x,y,r,col,edge,w=1,ry=r){
    c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);
    if(col){c.fillStyle=col;c.fill()}
    if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
  }
  function glow(x,y,r,color,opacity=1,ry=r){
    c.save();c.globalAlpha*=opacity;c.translate(x,y);c.scale(1,ry/r);
    disk(0,0,r,radial(0,0,r,color,color+'60',color+'00'));c.restore()
  }
  function photon(pt,col,r=2){
    let [x,y]=pt;glow(x,y,r*5,col,.68);disk(x,y,r*1.37,col);disk(x,y,r,'#fffffc')
  }
  let ca,sa,sb,cb;
  function view(a,b){ca=cos(a);sa=sin(a);sb=sin(b);cb=cos(b)}
  function p(x,y,z){return [x*ca-y*sa,(x*sa+y*ca)*sb-z*cb]}
  const dep=([x,y,z])=>(x*sa+y*ca)*cb+z*sb;
  const project=arr=>arr.map(v=>p(...v));
  const strip=(pts,color,w)=>line(project(pts),color,w);
  function cross(x,y,z,dx,dy){return [[x-dx,y-dy,z],[x+dx,y-dy,z],[x+dx,y+dy,z],[x-dx,y+dy,z]]}
  function patch(x,y,z,w,h,fill,stroke,lw){path(project(cross(x,y,z,w*.5,h*.5)),fill,stroke,lw)}
  // Each material has a lit top, an edge glint and a shaded side.
  const cu=['#ec8b4c','#ffe4a1','#b84a2a','#60212a','#ffcf8c'];
  const gold=['#e6a632','#fff194','#ad5219','#693123','#fff5b7'];
  const ice=['#68ffff','#e4ffff','#169ebb','#105278','#a8ffff'];
  const board=['#0d6973','#27a9a8','#153f5d','#081931','#5ee4dd'];
  const glass=['#63aacb','#a8dff7','#226592','#143763','#b6f5ff'];
  const dark=['#273859','#567295','#21314c','#10192c','#8fbcda'];
  const chip=['#232349','#595386','#372a67','#190e39','#9d96fa'];
  const coal=['#0d142c','#244563','#0d1f34','#070c23','#47789d'];
  function metalBrush(a,b,m){
    return lin(a,b,[0,m[0]],[.14,m[1]],[.2,m[4]],[.34,m[1]],[.52,m[0]],[.67,m[2]],[.69,m[0]],[.93,m[1]],[1,m[0]])
  }
  function box(x,y,z,w,h,d,m,custom){
    let metal=m===gold||m===cu;
    let deep=d>6;
    let hi=cross(x,y,z+d,w/2,h/2),lo=cross(x,y,z,w/2,h/2),top=project(hi),bot=project(lo);
    for(let i of [sa>0?1:3,ca>0?2:0]){
      let j=(i+1)%4;
      let a=top[i],b=top[j],v=bot[i];
      let grad;
      if(metal){
        grad=i%2?lin(a,b,m[3],m[2],m[0],m[2],m[3],m[2]):lin(a,b,m[2],m[0],m[1],m[0],m[2],m[3],m[2]);
      }else{
        grad=i%2?lin(a,b,m[3],m[2],m[3]):lin(a,b,m[2],m[0],m[2]);
      }
      const side=[a,b,bot[j],v];
      path(side,grad,'#070b24d0',.8);
      if(deep){
        const dx=b[0]-a[0],dy=b[1]-a[1],q=dx*(v[1]-a[1])/(dx*dx+dy*dy||1);
        path(side,lin(a,[a[0]-dy*q,a[1]+dx*q],[0,'#f1fcff48'],[.15,'#f1fcff0c'],[.68,'#060d2507'],[1,'#04081971']));
        if(!small&&d>10){
          const inlay=d>20?2:1;
          line([a,[a[0],v[1]-inlay]],m[4]+'9f',.86);
          line([[a[0],a[1]+inlay],[b[0],b[1]+inlay]],'#08112755',.79);
          line([[v[0],v[1]-inlay],[bot[j][0],bot[j][1]-inlay]],m[4]+'63',.82);
        }
      }
    }
    const A=p(x-w*.5,y-h*.15,z+d),B=p(x+w*.5,y+h*.15,z+d);
    let f=custom||(metal?metalBrush(A,B,m):lin(A,B,m[0],m[1],m[0]));
    path(top,f,m[4],1);
    if(deep&&w>20&&h>20&&!small)patch(x,y,z+d,w-3,h-3,null,'#ffffff57',.7);
    line([top[3],top[0],top[1]],'#ffffff8a',.9)
  }
  function cylinder(x,y,z,r,h,m,accent=false){
    const [X,Y]=p(x,y,z+h),b=Y+h*cb,ry=r*sb;
    disk(X,b,r,m[3],m[4]+'99',.9,ry);
    let grad=lin([X-r,Y],[X+r,Y],[0,m[0]],[.05,m[3]],[.16,m[2]],[.30,m[0]],[.39,m[1]],[.43,m[4]],[.50,m[0]],[.66,m[2]],[.82,m[3]],[.93,m[2]],[1,m[0]]);
    c.beginPath();c.ellipse(X,Y,r,ry,0,pi,0);c.lineTo(X+r,b);
    c.ellipse(X,b,r,ry,0,0,pi);c.closePath();c.fillStyle=grad;c.fill();
    if(accent){
      for(let q of [.06,.12,.88,.94]){
        c.beginPath();c.ellipse(X,Y+(b-Y)*q,r,ry,0,0,pi);
        c.strokeStyle=q<.1||q>.91?m[3]:m[4];c.lineWidth=1;c.stroke()
      }
      line([[X-r*.36,Y+ry*.92],[X-r*.36,b+ry*.92]],'#fff7c8aa',1.3);
      if(!small){
        for(let i=1;i<11;i++){
          const u=Y+(b-Y)*(.14+.065*i);
          c.beginPath();c.ellipse(X,u,r,ry,0,0,pi);
          c.strokeStyle=i%2?'#fff2bc17':'#3e153117';c.lineWidth=.85;c.stroke()
        }
      }
    }
    disk(X,Y,r,lin([X-r,Y],[X+r,Y],m[0],m[1],m[0]),m[4],1,ry)
  }
  function halo(x,y,z,r,col,alpha){let [X,Y]=p(x,y,z);glow(X,Y,r,col,alpha,r*sb)}
  function traces(w,h,z,seed=0){
    for(let i=0;i<4;i++){
      const a=pi*.5*i,x=cos(a),y=sin(a);
      let d=(i%2?h:w)*.5, span=(i%2?w:h)*.5;
      for(let j=-2;j<=2;j++){
        const start=span*(j*.26+.05),end=start+Math.sign(j)*span*.125;
        let coords=[[d*.48,start],[d*.65,start],[d*.77,end],[d*.98,end]].map(([a,b])=>[x*a-y*b,y*a+x*b,z]);
        strip(coords,'#092643b9',4);strip(coords,j===0?'#ffcb64':'#83f2efac',1.56);
        if(!small){
          let a=coords[0];cylinder(...a,3.45,1.1,j===0?gold:ice);
          if(j===0)photon(p(x*d*(.52+.46*((t*.49+i*.2+seed)%1))-y*end,y*d*(.52+.46*((t*.49+i*.2+seed)%1))+x*end,z),'#ffaf40',1.6);
        }
      }
    }
    for(let x of [-1,1])for(let y of [-1,1]){
      let a=x*(w*.5-10),b=y*(h*.5-10);
      cylinder(a,b,z,5,1.6,gold);cylinder(a,b,z+1.6,2.8,.2,coal)
    }
  }
  function sphere(x,y,r,palette,lit=true){
    let col=radial(x-r*.30,y-r*.36,r*1.38,...palette);
    disk(x,y,r,col,palette[1]+'bb',Math.min(1.1,r*.05));
    if(!lit)return;
    c.save();c.translate(x,y);c.rotate(-.52);
    disk(0,-r*.62,r*.39,lin([0,-.88*r],[0,-.38*r],'#ffffffdb','#ffffff00'),null,0,r*.20);
    c.beginPath();c.arc(0,0,r*.91,.35,1.32);
    c.strokeStyle='#ffffff84';c.lineWidth=r*.033;c.stroke();c.restore()
  }
  if(id==='silicon'){
    // Two, eight and four bright points in three diffuse shells.
    let u=angle*.67+.1*t;
    glow(0,0,196,'#395ce8',.44);glow(0,0,161,'#733cf8',.34);
    const cloud=radial(0,0,170,[0,'#13235905'],[.48,'#1c58b509'],[.75,'#21caff29'],[.93,'#0099fc16'],[1,'#60d8ff00']);
    disk(0,0,170,cloud);
    for(let i=0;i<3;i++){
      c.save();c.rotate(u+i*pi/3);
      let r=157-6*i;
      for(let v of [-1,1])glow(v*r*.63,0,r*.61,i===1?'#7d50ff':'#0ec8ff',.23,r*.4);
      disk(0,0,r,null,lin([-r,0],[r,0],'#70e8ff8c','#88caff0b','#bcdcff9b'),.9,r*(.54+.11*sin(u+i)));
      c.restore()
    }
    const total=small?130:1010;
    for(let i=0;i<total;i++){
      let a=i*2.399963+u*(i%2?1:-1);
      let n=.5+.5*sin(i*71.541);
      let r=Math.sqrt(n)*(121+41*sin(i*4.73))*(1+.025*sin(t+i*.31));
      let x=r*cos(a),y=r*sin(a);
      disk(x,y,.42+(i%6)*.145,i%3===0?'#bbdcff9b':i%3===1?'#4bceff9f':'#b291ff7c')
    }
    let orbit=[];
    [2,8,4].forEach((n,i)=>{
      let r=[58,101,155][i];
      for(let j=0;j<n;j++){
        let a=u+(i%2?1:-1)*t*(.4-.09*i)+j*tau/n+i*.51;
        let trail=[];
        for(let k=0;k<=14;k++){
          let q=a+(i%2?-1:1)*(14-k)*.034;
          trail.push([r*cos(q),r*sin(q)])
        }
        let col=i===2?'#52f3ff':i===1?'#9eacff':'#fff6a3';
        line(trail,lin(trail[0],trail[14],col+'00',col+'ce'),2.15);
        orbit.push([trail[14],col,i+2.55])
      }
    });
    glow(0,0,72,'#ff7435',.84);
    view(u*1.57,.4+.29*sin(t*.25));let core=[];
    for(let j=0;j<28;j++){
      let k=j<8?j:j-8,n=j<8?8:20,r=j<8?15:31,z=(2*k+1)/n-1,h=r*Math.sqrt(1-z*z);
      core.push({v:[h*cos(k*2.399),h*sin(k*2.399),z*r],a:j%2})
    }
    core.sort((a,b)=>dep(a.v)-dep(b.v)).forEach(({v,a})=>sphere(...p(...v),11,a?['#fff8be','#ffbc43','#e4491f','#782746','#ffd473']:['#fffce1','#ffebb6','#c0886b','#69395f','#e9bc92']));
    for(let [a,col,r] of orbit)photon(a,col,r)
  } else if(id==='lattice'){
    // Conventional diamond cubic cell with its four interior sites.
    view(.6+angle,.51+.07*sin(angle*2+t*.28));
    c.scale(1.12,1.12);
    // Guide edges of the cell show where the crystal repeats.
    for(let i=0;i<3;i++){
      for(let j of [-84,84])for(let k of [-84,84]){
        const pair=[[-84,j,k],[84,j,k]];
        for(let v of pair)for(let n=0;n<i;n++)v.unshift(v.pop());
        strip(pair,'#87bcff7a',1.25)
      }
    }
    let sites=[];
    for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++)for(let z=-2;z<=2;z++){
      if((x%2===0&&y%2===0&&z%2===0&&(x+y+z+2)%4===0)||(Math.abs(x*y*z)===1&&x*y*z<0))sites.push([x*42,y*42,z*42])
    }
    let nodes=sites.map((v,i)=>({v,i,d:dep(v),a:p(...v)}));
    let pieces=[];
    for(let n of nodes){
      pieces.push({d:n.d,draw:()=>{
        let [x,y]=n.a;
        let f=(n.d+152)/304;
        let blend=Math.min(1,Math.max(0,(f-.23)*1.85));
        const mix=(a,b)=>'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*blend).toString(16).padStart(2,'0')).join('');
        let palette=[mix([194,214,255],[245,255,255]),mix([85,154,255],[110,255,239]),
          mix([65,93,189],[15,177,206]),mix([35,33,94],[22,56,115]),mix([115,158,255],[84,246,255])];
        c.save();
        glow(x,y,34,palette[4],.24);
        sphere(x,y,17+7*f,palette);
        c.restore();
        if(!small)glow(x-6,y-9,17,'#aeffff',.4)
      }});
      for(let q of nodes){
        if(q.i<=n.i||Math.abs(Math.hypot(...n.v.map((k,i)=>k-q.v[i]))-Math.sqrt(3)*42)>.01)continue;
        let a=n.a,b=q.a,L=Math.hypot(a[0]-b[0],a[1]-b[1]);
        if(L<28)continue;
        let dx=6*(a[1]-b[1])/L,dy=6*(b[0]-a[0])/L;
        let v=(q.i+n.i)%3;
        pieces.push({d:(n.d+q.d)/2,draw:()=>{
          let grad=lin([a[0]-dx,a[1]-dy],[a[0]+dx,a[1]+dy],'#326ca3','#c7ffff','#82d4f3','#215184');
          const crop=Math.min(.49,16/L),ends=[crop,1-crop].map(t=>a.map((x,i)=>x+(b[i]-x)*t));
          line(ends,'#0d1f4763',13.5);line(ends,grad,11.5);
          if(v===1&&L>50){let u=.5+.10*sin(2.1*t+n.i);photon(a.map((x,i)=>x+(b[i]-x)*u),'#fcffad',2.2)}
        }})
      }
    }
    pieces.sort((a,b)=>a.d-b.d).forEach(q=>q.draw())
  } else if(id==='fin'){
    view(.63+angle,.52);
    c.scale(1.08,1.08);
    box(0,0,-84,304,152,20,chip);
    box(0,0,-64,304,152,8,glass);
    box(0,0,-56,304,152,21,board);traces(304,152,-35);
    halo(0,0,-35,97,'#08112d',.9);
    let back=ca>=0?-1:1;
    // Thin dielectric lining and the two sides of a metal gate.
    const flank=s=>{
      let y=36*s;
      box(0,y,-35,66,50,111,ice);
      box(0,y+s*3,-35,63,46,112,gold);
      if(!small){
        for(let j=-2;j<=2;j++){
          let x=j*11;
          strip([[x,y+s*26,-31],[x,y+s*26,72]],'#ffdd85a8',.82);
          strip([[x+.7,y+s*26,-31],[x+.7,y+s*26,72]],'#76391940',.72)
        }
      }
    };
    // Two heavily doped ends of the fin with copper contacts.
    const terminal=s=>{
      let x=s*114;
      halo(x,0,-35,49,'#11204e',.84);
      box(x,0,-35,54,46,89,chip);
      box(x,0,54,54,46,5,glass);
      box(x,0,59,46,40,16,cu);
      box(x,0,75,40,35,4,gold);
      for(let j=-2;j<=2;j++){
        strip([[x-19,j*6.5,79],[x+19,j*6.5,79]],'#fffbca89',1.28);
        strip([[x+j*9,23*-back,-26],[x+j*9,23*-back,48]],'#7b88e043',.8)
      }
    };
    let near=sa>0?1:-1;
    terminal(-near);flank(back);
    box(0,0,-35,176,24,93,glass);
    box(0,0,26,176,24,36,ice);
    const y=-back*12;
    strip([[-88,y,36],[88,y,36]],'#2dc1f5',2.4);
    strip([[-88,y,54],[88,y,54]],'#c6ffff',2.2);
    strip([[-88,0,62],[88,0,62]],'#eeffff',2.1);
    // Illuminate the exposed channel without drawing through the metal.
    for(let i=0;i<8;i++){
      let x=-85+170*((t*.34+i/8)%1);
      glow(...p(x,y,47),19,'#18ffff',.43);
      photon(p(x,y,54),'#00faff',3);
      photon(p(x,y,36),'#aeffff',1.56);
    }
    flank(-back);
    box(0,0,63,66,122,14,ice);box(0,0,77,63,124,16,gold);
    for(let i=0;i<9;i++){
      strip([[-30,-55+i*13.75,93],[30,-55+i*13.75,93]],'#b7762848',1.26)
    }
    box(0,0,93,40,42,14,cu);box(0,0,107,40,42,4,gold);
    let v=.5+.5*sin(t*2.35);
    halo(0,0,111,50,'#ffbd3c',.18+v*.24);
    for(let i=0;i<4;i++)photon(p(-15+i*10,0,112),'#fff387',1.4+v*.6);
    terminal(near)
  } else if(id==='wire'){
    view(.70+angle,.58);
    c.scale(1.12,1.12);
    box(0,0,-79,245,223,25,coal);
    box(0,0,-54,245,223,20,glass);
    for(let i=0;i<5;i++)box((sa>=0?1:-1)*((i-2)*48),0,-34,27,223,25,cu);
    box(0,0,-9,245,223,16,board);
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){
      let x=(i-2)*48,y=(j-1)*75;
      cylinder(x,y,7,10,29,cu)
    }
    for(let i of [-1,0,1]){
      let y=i*75*(ca>=0?1:-1);
      box(0,y,36,245,47,38,i===0?cu:dark);
      let m=i===0?['#90422f','#d46538','#ffd99a','#d66c39','#fbbe76','#fff2ad','#d36e45']:['#1c4562','#7796bd','#a3d6ed','#285176'];
      patch(0,y,74,242,45,lin(p(-118,y,74),p(118,y,74),...m));
      for(let s of [-1,1])strip([[-120,y+s*19,74],[120,y+s*19,74]],i===0?'#ffd990':'#9beafd90',1.2);
      if(i===0){
        strip([[-122,0,74],[122,0,74]],'#da652a9b',8);
        strip([[-122,0,74],[122,0,74]],'#ffefa2',1.6);
        for(let n=0;n<5;n++){
          let x=-119+238*((t*.4+n/5)%1);glow(...p(x,y,74),20,'#ffb73c',.86);
          photon(p(x,y,74),'#fff8a3',3.15)
        }
      }else{
        for(let n=0;n<6;n++)cylinder((n-2.5)*40,y,74,9,2,glass)
      }
    }
  } else if(id==='via'){
    view(.45+angle,.42);
    c.translate(0,-11);c.scale(1.12,1.12);
    box(0,0,-127,233,155,13,coal);
    box(0,0,-114,233,155,12,board);traces(233,155,-102);
    box(0,0,-102,236,99,24,cu);
    for(let x of [-1,1])for(let i=0;i<4;i++){
      let y=(i-1.5)*24;
      strip([[x*117,y,-78],[x*58,y,-78]],'#87342c99',1.7)
    }
    halo(0,0,-78,84,'#441227',.96);
    cylinder(0,0,-78,62,13,gold,true);
    cylinder(0,0,-65,53,133,cu,true);
    for(let k=0;k<3;k++){
      let z=-63+126*((.54*t+k/3)%1);
      let [x,y]=p(0,0,z);
      c.beginPath();c.ellipse(x,y,54,54*sb,0,0,pi);c.lineWidth=5;c.strokeStyle='#ff9c4792';c.stroke();
      c.lineWidth=2;c.strokeStyle='#fff5c5';c.stroke();
      photon(p(53*sa,53*ca,z),'#ffca65',3)
    }
    cylinder(0,0,68,63,12,gold,true);
    box(0,0,80,113,226,22,cu);
    box(0,0,102,113,226,5,gold);
    for(let i=-2;i<=2;i++){
      for(let s of [-1,1]){
        let x=i*21;
        strip([[x,111*s,107],[x,72*s,107],[x*.75,54*s,107]],'#a05624c4',1.9)
      }
    }
    cylinder(0,0,107,50,1,cu);
    cylinder(0,0,108,43,1,gold);
    cylinder(0,0,109,36,1,cu);
    photon(p(0,0,110),'#ffce77',5)
  } else if(id==='sensor'){
    view(.39+angle,.39);
    c.translate(0,-6);
    box(0,0,-143,237,179,17,coal);
    box(0,0,-126,237,179,19,board);
    box(0,0,-107,237,179,12,cu);
    box(0,0,-95,237,179,59,chip);
    const sideX=sa>0?118.5:-118.5;
    for(let j=-3;j<=3;j++){
      const y=j*23,pts=[[sideX,y,-40],[sideX,y,-62],[sideX,y+5,-68],[sideX,y+5,-91]];
      strip(pts,'#160c2d',5);
      strip(pts,'#ffbf64',2.4);
      if(j%2===0)photon(p(sideX,y+5,-79),'#ffe490',1.52)
    }
    let sy=ca>0?1:-1;
    box(0,sy*1,-86,163,179,45,glass);
    const front=sy*91;
    path(project([[-75,front,-46],[75,front,-46],[65,front,-82],[-65,front,-82]]),lin(p(0,front,-45),p(0,front,-82),'#002650','#178ed2','#55f7ee'),'#65edff',1.1);
    for(let i=-3;i<=3;i++)photon(p(18*i,front,-74+sin(i*3+t*2)*4),'#69fbff',1.9);
    for(let x of [-1,1]){
      box(x*102,0,-36,19,169,54,gold);
      if(x*sa>0)for(let y=-2;y<=2;y++)strip([[x*111.5,y*29,-34],[x*111.5,y*29,16]],'#341327a9',1.68)
    }
    box(0,0,18,225,170,9,glass);
    box(0,0,27,225,170,22,['#00bc8c','#91ffbc','#00a463','#005b66','#a5ffbd']);
    box(0,0,49,225,170,7,glass);
    // Spherical cap over the green filter, with glancing specular highlights.
    let [x,y]=p(0,0,56),r=85;
    disk(x,y,r,'#006875','#dbfff2',1,r*sb);
    for(let f of [1,1.05,1.09])disk(x,y,r*f,null,'#bff7fa9c',1.3,r*f*sb);
    c.beginPath();c.ellipse(x,y,r,85,0,pi,tau);c.ellipse(x,y,r,r*sb,0,0,pi);
    c.fillStyle=radial(x-31,y-63,149,'#e6ffffdd','#6af5ffc9','#3d86f19a','#1837adc9','#73edfd');
    c.fill();c.lineWidth=1.65;c.strokeStyle='#a8fff2';c.stroke();
    c.beginPath();c.arc(x,y,r-6,3.44,4.37);c.lineWidth=4;c.strokeStyle='#fffaf592';c.stroke();
    disk(x-31,y-58,15,'#eaffffaf',null,0,6);
    c.beginPath();c.arc(x,y,r-8,5.58,6.14);c.lineWidth=2;c.strokeStyle='#b9e8ffb0';c.stroke();
    c.beginPath();c.ellipse(x,y,r-2,(r-2)*sb,0,.42,2.74);c.lineWidth=2;c.strokeStyle='#dbffedbf';c.stroke();
    for(let i of [-1,0,1]){
      let start=[i*53,-179],lens=[x+i*53,y-64],end=p(i*9,0,-32);
      line([start,lens],lin(start,lens,'#cfffff00','#f6ffff'),2.2);
      line([lens,end],lin(lens,end,'#f4ffffa2','#67ffd9eb'),1.9);
      let k=(t*.43+.19*i+1)%1;
      photon([lens[0]+k*(end[0]-lens[0]),lens[1]+k*(end[1]-lens[1])],'#79ffdf',2.2)
    }
    glow(...p(0,0,-32),39,'#28ffb1',.73)
  } else if(id==='pixel'){
    view(-.16+.38*sin(angle),1.03+.25*sin(angle*.83));
    const rgb=[['#ff4865','#f8244b','#ff91a0'],['#2effa0','#06e88d','#aeffd2'],['#4291ff','#1975ff','#88e7ff']];
    glow(0,0,193,'#2394ff',.22);
    box(0,0,-33,253,218,30,coal);
    box(0,0,-3,253,218,7,dark);
    box(0,0,4,253,218,9,coal);
    for(let i=-1;i<=1;i++){
      const x=i*76,[hue,deep,lit]=rgb[i+1],power=.84+.16*sin(t*2.33+i*2.15);

      patch(x,0,13,68,194,'#060e25','#5f7aa1',1);

      let pts=[[-30,-85],[-23,-92],[23,-92],[30,-85],[30,85],[23,92],[-23,92],[-30,85]].map(([a,b])=>p(x+a,b,13));
      c.save();c.globalAlpha*=power;
      path(pts,lin(p(x-29,0,13),p(x+29,0,13),hue,lit,deep,hue),lit,1.26);
      for(let y=-81;y<83;y+=6)strip([[x-28,y,13],[x+28,y,13]],'#10103036',.65);
      if(!small)for(let a=-24;a<=24;a+=6)strip([[x+a,-89,13],[x+a,89,13]],'#10103036',.65);
      for(let y=-65;y<=65;y+=65)glow(...p(x,y,13),72,hue,.57);
      if(!small){
        c.save();c.globalCompositeOperation='lighter';
        for(let y=-80;y<=80;y+=8){
          strip([[x-26,y,13],[x+26,y,13]],hue+'27',5.6);
        }
        c.restore()
      }
      let band=-78+156*(.5+.5*sin(t*1.41+.76*i));
      strip([[x-26,band,13],[x+26,band,13]],'#ffffff68',1.5);
      c.restore()
    }
    for(let j of [-1,1]){
      for(let i=-1;i<=1;i++){
        let x=i*76;
        path(project(cross(x,140*j,0,28,21)),lin(p(x,119*j,0),p(x,161*j,0),rgb[i+1][0]+'80',rgb[i+1][0]+'00'))
      }
    }
    patch(0,0,19,252,219,lin(p(-65,-110,19),p(77,110,19),[0,'#e4fcff26'],[.42,'#e2ffff15'],[.421,'#ffffff00'],[1,'#9dc9ff17']),'#9dd8ff6a',1.1)
  } else if(id==='bump'){
    view(.39+angle,.44);
    c.translate(0,-20);c.scale(1.14,1.14);
    box(0,0,-121,241,181,16,coal);
    box(0,0,-105,241,181,13,cu);
    box(0,0,-92,241,181,21,board);traces(241,181,-71);
    halo(0,0,-71,117,'#061025',.93);
    cylinder(0,0,-71,80,10,cu,true);
    cylinder(0,0,-61,73,12,gold,true);
    cylinder(0,0,-49,69,8,dark);
    let [x,y]=p(0,0,29),r=100;
    disk(x,y,r,radial(x-47,y-61,169,[0,'#fff'],[.22,'#d4f2ff'],[.40,'#8597bb'],[.51,'#5b6686'],[.55,'#252f56'],[.63,'#090f22'],[.71,'#54679b'],[.82,'#182141'],[.94,'#c8e5ff'],[1,'#77bddf']),'#cceaff',1.3);
    c.save();c.clip();c.translate(x,y);c.rotate(-.28+.09*sin(angle));
    for(let j=0;j<2;j++){
      c.beginPath();c.ellipse(0,100,143,65+j*24,0,-pi,-.18);c.strokeStyle=j===0?'#82deff6b':'#fff2ae84';c.lineWidth=j===0?9:4;c.stroke()
    }
    for(let i=-3;i<=2;i++){
      let v=i*12+sin(angle)*8;
      let a=-75+v*v*.009;
      path([[v-7,a-6],[v+1,a-6],[v+13,a+20],[v+2,a+20]],'#f9ffffce')
    }
    c.save();c.rotate(.28-.09*sin(angle));c.scale(1.74,1);
    c.beginPath();c.ellipse(0,101,107,35,0,-pi,0);
    c.fillStyle=radial(0,146,84,[0,'#1f254500'],[.51,'#854326'],[.58,'#fff5a5'],[.64,'#ffac52'],[.75,'#6e343ed9'],[.81,'#f2d88fd1'],[.85,'#1d748bd0'],[.91,'#12203bc4'],[1,'#1f254500']);c.fill();
    c.restore();
    c.beginPath();c.arc(0,0,r*.95,.24,1.45);c.strokeStyle='#ffcf86b8';c.lineWidth=4.5;c.stroke();
    c.beginPath();c.arc(0,0,r*.95,3.23,4.02);c.strokeStyle='#ffffffaa';c.lineWidth=2.7;c.stroke();
    c.restore();
    let a=angle*.93+t*.43;
    photon([x+94*cos(a),y+94*sin(a)],'#ccffff',2.7);
    glow(x-46,y-57,34,'#e9ffff',.55)
  }
  c.restore()
}
