// Orthographic views of a few very big places. Each cloud contains real xyz
// coordinates. Three resolutions of projected light give diffuse emission,
// structure, and sparkling foreground stars without a GPU dependency.
(() => {
  'use strict';
  const { PI, sin, cos, sqrt, abs, pow, min, max, floor, exp } = Math, tau = PI*2;
  let seed;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const choose = a=>a[floor(rand()*a.length)];
  const noise = ()=>rand()+rand()+rand()+rand()-2;
  const point = (r) => {
    const a=tau*rand(), h=2*rand()-1, d=r*sqrt(1-h*h);
    return [d*cos(a),h*r,d*sin(a)];
  }
  const rgb = (c,a)=>'rgba('+c+','+a+')';
  function glow(ctx,x,y,r,color,alpha=1) {
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    for(const [k,i] of [[0,1],[.05,.95],[.14,.63],[.33,.28],[.63,.07],[1,0]])
      g.addColorStop(k,rgb(color,i*alpha));
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function dot(ctx,x,y,r,color) {
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=color;ctx.fill();
  }
  function star(ctx,x,y,r,c='168,212,255') {
    glow(ctx,x,y,min(77,r*9),c,.48);glow(ctx,x,y,r*3,c,.8);
    dot(ctx,x,y,r*.68,'#fff');
    if(r>1.6){
      ctx.save();ctx.translate(x,y);ctx.scale(1,.056);glow(ctx,0,0,min(76,r*8),c,.72);ctx.restore()
    }
  }
  // Nebula colors and schematic views, rather than a catalogue of stars.
  const ice=[.23,.53,1], blue=[.14,.31,1], pearl=[.72,.82,1], gold=[1,.55,.21], cream=[1,.8,.49], ruby=[1,.13,.18], orchid=[.8,.22,.83], teal=[.09,.8,.86], violet=[.4,.18,1];
  function cloudData(id) {
    const data=[0,1,2].map(()=>new Float32Array(6*65000)), fill=[0,0,0], stars=[];
    function add(layer,x,y,z,c,p){
      if(x*x+y*y+z*z>210*210||p<0) return;
      const arr=data[layer],j=fill[layer];
      arr[j]=x;arr[j+1]=y;arr[j+2]=z;arr[j+3]=c[0]*p;arr[j+4]=c[1]*p;arr[j+5]=c[2]*p;
      fill[layer]+=6;
    }
    if(id==='milkyway'||id==='andromeda'){
      const m31=id==='andromeda', arms=m31?2:4;
      // Logarithmic spiral arms, inner bar and brighter stellar bulge.
      for(let i=0;i<74000;++i){
        const band=i%3, arm=floor(rand()*arms);
        let r=17+rand()*(174+11*noise()), w=(r/182), strip=rand()<.55;
        const base=arm*tau/arms+Math.log(1+r*.037)*(m31?5.1:4.45) + .17*sin(r*.067+arm*1.2)+.08*sin(r*.157+arm);
        const a=base+(strip ? .19:.63)*noise()*(m31 ? .94:1)+.12*(1-w);
        const x=cos(a)*r, y=sin(a)*r, z=(3+6*w)*noise();
        let c=strip?choose([blue,ice,ice,pearl,violet]):choose([ice,blue,violet]);
        if(rand()<.38*(1-w)||m31&&rand()<.48)c=choose([cream,gold]);
        const p=(.5+rand())*(1-w**4)*(.72+.21*sin(r*.26+arm)+.13*cos(a*26));
        add(band,x,y,z,c,max(0,p)*(m31 ? .25:.75)*[.013,.16,.53][band]);
      }
      // Hot knots and lanes.
      for(let k=0;k<620;++k){
        const arm=floor(rand()*arms), r=20+174*rand(), w=r/182;
        const base=arm*tau/arms+Math.log(1+r*.037)*(m31?5.1:4.45)+.17*sin(r*.067+arm*1.2)+.08*sin(r*.157+arm);
        const a=base+noise()*.14, x=cos(a)*r, y=sin(a)*r,z=noise()*4;
        const c=choose([ruby,orchid,blue,ice,ice,pearl]), size=1+rand()*5;
        for(let i=0;i<34;i++){
          const b=i%3; add(b,x+noise()*size,y+noise()*size,z+noise()*size,c,(m31 ? .36:1)*[.009,.075,.5][b]*(.75-w*.32));
        }
        if(rand()<.29)stars.push([x,y,z,.48+rand()**5*1.46,c===ruby?'255,146,137':'186,219,255']);
      }
      for(let i=0;i<20200;++i){
        const b=i%3, r=pow(rand(),m31?1.3:1.4)*(m31?122:88), a=rand()*tau;
        const x=r*sin(a),y=r*cos(a)*(m31 ? .88:.58),z=noise()*sqrt(r)*(m31?3.24:1.95);
        add(b,x,y,z,choose([gold,gold,gold,cream]),[.006,.07,.28][b]*(1-r/114));
      }
      for(let i=0;i<(m31?49000:42000);i++){
          const rad=rand()**.7*183,a=tau*rand();
          add(i%3,cos(a)*rad,sin(a)*rad,noise()*11,(m31?choose([gold,cream,gold,blue,ice]):choose([violet,blue,ice])),(m31 ? .84:.58)*[.006,.055,.22][i%3]*(1-rad/191));
        }
      if(m31){
        for(const [x,y,z] of [[-105,52,69],[130,-38,-51]]){
          for(let i=0;i<1300;i++){
            const [a,b,h]=point(rand()**1.9*17);
            add(i%3,x+a,y+b,z+h,cream,[.004,.055,.13][i%3]);
          }
        }
      }
    }else if(id==='nebula'){
      // Clumpy gas along a cavity carved by the young stars of the Trapezium.
      for(let b=0;b<530;b++){
        const phi=2.63*noise(), rr=rand()**.75;
        const r=rr*(136+46*sin(3*phi)-21*cos(6*phi))+14;
        const x=r*cos(phi), y=r*sin(phi), z=32*noise()+r*.32*noise();
        const c=(rr<.34)?choose([teal,ice,pearl,blue]):choose([ruby,ruby,orchid,blue,violet]);
        const size=8+rand()*17, amp=(.08+.7*rand())*(1.23-rr);
        for(let j=0;j<12;j++){
          const a=x+size*noise(), b=y+size*noise(), h=z+size*noise(), s=size*(.15+rand()*.6);
          for(let k=0;k<18;k++){
            const t=k%3;
            add(t,a+s*noise(),b+s*noise(),h+s*noise(),c,amp*[.047,.22,.26][t]);
          }
        }
        if(rand()<.31){ const size=.43+rand()**6*1.8; if(x*x+y*y+z*z<41100)stars.push([x,y,z,size]); }
      }
      for(let i=0;i<11500;i++){
        const a=rand()*tau,r=rand()**2*87,c=choose([pearl,ice,teal]);
        add(i%3,r*cos(a),r*sin(a),noise()*sqrt(r)*2,c,[.005,.036,.1][i%3]);
      }
      for(let n=0;n<27;n++){
        const a=rand()*tau, span=.3+rand()*2.4,r0=44+rand()*122,depth=noise()*47;
        const c=choose([ruby,orchid,teal,pearl,gold]);
        for(let k=0;k<930;k++){
          const t=rand(), f=a+span*t,r=r0*(1-.69*t)+13*sin(f*4)+4*sin(f*11)+2*sin(f*23)+noise()*(1+rand()*7);
          add(k%3,r*cos(f),r*sin(f),depth+noise()*6,c,[.02,.2,.46][k%3]*sin(t*PI));
        }
      }
      for(const [x,y] of [[-3,-9],[9,-3],[5,7],[-6,4]])stars.push([x,y,0,2.6]);
    }else if(id==='group'){
      // Two large spirals, Triangulum, and the many much smaller satellites.
      const hosts=[[-103,43,-23,81,-.7,.51], [90,-55,33,100,.25,1.08],[109,90,-43,44,-.55,.68]];
      for(let i=0;i<56;i++){
        const [x,y,z]=point(76+rand()*99);
        hosts.push([x,y,z,3+rand()**2*17,rand()*tau,rand()*1.4]);
      }
      hosts.forEach(([x,y,z,r,roll,pitch],n)=>{
        const m=projectors(.12,pitch,roll), bright=n<3, color=choose([cream,gold,blue,pearl,ice]);
        for(let i=0;i<(bright?19800:315);i++){
          const u=rand(), f=rand()*Math.PI*2, a=bright?floor(rand()*(n===1?2:4))*PI/(n===1?1:2)+4.4*Math.log(1+u*3.2)+noise()*.34:f;
          const [dx,dy,dz]=project(m,r*u*sin(a),r*u*cos(a),r*noise()*.1);
          const c=bright?(u<.3?cream:choose([pearl,ice,blue,blue,ruby])):color;
          add(i%3,x+dx,y+dy,z+dz,c,(1-u*.72)*[.009,.11,.43][i%3]);
        }
        if(!bright)stars.push([x,y,z,.6+rand()*.8,color===gold?'255,179,107':'190,220,255']);
        else for(let i=0;i<16;i++){
          const [a,b,c]=point((.48+rand()*.65)*r);
          const size=.43+rand()**4*1.2;
          if((x+a)**2+(y+b)**2+(z+c)**2<41100)stars.push([x+a,y+b,z+c,size]);
        }
      });
    }else if(id==='universe'){
      // Junctions in a sphere with curved branching filaments between them.
      const hubs=[];
      for(let i=0;i<460;i++)hubs.push(point(192*rand()**.33));
      for(let n=0;n<hubs.length;n++){
        const [x,y,z]=hubs[n],hot=rand()>.58;
        const neighbors=[0,0,0,0,0],nearest=[Infinity,Infinity,Infinity,Infinity,Infinity];
        for(let j=0;j<hubs.length;j++){
          if(n===j)continue;
          const h=hubs[j],d=(x-h[0])**2+(y-h[1])**2+(z-h[2])**2;
          if(d>=nearest[4])continue;
          let k=4;
          while(k>0&&d<nearest[k-1]){neighbors[k]=neighbors[k-1];nearest[k]=nearest[k-1];k--;}
          nearest[k]=d;neighbors[k]=j;
        }
        for(let i=0;i<5;i++){
          if(neighbors[i]<n)continue;
          const [u,v,w]=hubs[neighbors[i]],color=hot?choose([cream,gold,gold]):choose([blue,blue,ice,violet,teal]);
          const [a,b,c]=point(1+rand()*11), p=rand()*.7+.26;
          for(let k=0;k<104;k++){
            const t=rand(),g=t*(1-t)*4,s=rand()**2*5+.54;
            add(k%3,x+(u-x)*t+a*g+noise()*s,y+(v-y)*t+b*g+noise()*s,z+(w-z)*t+c*g+noise()*s,color,p*[.008,.08,.46][k%3]);
          }
        }
        if(rand()>.56)stars.push([x,y,z,.63+rand()**3*1.5,hot?'255,193,109':'160,206,255']);
        const col=hot?gold:ice;
        for(let i=0;i<72;i++){
          const p=point(rand()**1.7*11);
          add(i%3,x+p[0],y+p[1],z+p[2],col,[.011,.12,.58][i%3]);
        }
      }
    }
    return {data:data.map((layer,i)=>layer.slice(0,fill[i])),stars};
  }
  const buffers=new Map(), models=new Map();
  function projectors(yaw,pitch,roll) {
    const a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch),e=cos(roll),f=sin(roll);
    return [e*a-f*d*b, -f*c,e*b+f*a*d, f*a+e*d*b,e*c,f*b-e*d*a,-b*c,d,a*c];
  }
  function project(m,x,y,z) {
    return [x*m[0]+y*m[1]+z*m[2],x*m[3]+y*m[4]+z*m[5],x*m[6]+y*m[7]+z*m[8]];
  }
  function lightLayer(ctx,pts,n,m,exposure,depth){
    let b=buffers.get(n);
    if(!b){
      const canvas=document.createElement('canvas');canvas.width=canvas.height=n;
      const c=canvas.getContext('2d'), image=c.createImageData(n,n);
      b={c,canvas,image,field:new Float32Array(n*n*3)};
      buffers.set(n,b);
    }
    const pix=b.image.data, a=b.field;
    a.fill(0);
    const scale=n/440, h=n/2-.5;
    const a0=m[0]*scale,a1=m[1]*scale,a2=m[2]*scale,a3=m[3]*scale,a4=m[4]*scale,a5=m[5]*scale;
    for(let i=0;i<pts.length;i+=6){
      const x=pts[i],y=pts[i+1],z=pts[i+2], X=h+x*a0+y*a1+z*a2,Y=h+x*a3+y*a4+z*a5;
      const ix=X|0, iy=Y|0, u=X-ix,v=Y-iy;
      const p=exposure*(1+depth*(x*m[6]+y*m[7]+z*m[8]));
      const r=pts[i+3]*p,g=pts[i+4]*p,bl=pts[i+5]*p;
      let j=(iy*n+ix)*3, f=(1-u)*(1-v);
      a[j]+=r*f;a[j+1]+=g*f;a[j+2]+=bl*f;
      j+=3;f=u*(1-v);a[j]+=r*f;a[j+1]+=g*f;a[j+2]+=bl*f;
      j+=3*n;f=u*v;a[j]+=r*f;a[j+1]+=g*f;a[j+2]+=bl*f;
      j-=3;f=(1-u)*v;a[j]+=r*f;a[j+1]+=g*f;a[j+2]+=bl*f;
    }
    for(let i=0,j=0;i<a.length;i+=3,j+=4){
      const r=a[i],g=a[i+1],b=a[i+2],t=max(r,g,b);
      if(t<.002){pix[j+3]=0;continue;}
      const k=255/t;
      pix[j]=r*k;pix[j+1]=g*k;pix[j+2]=b*k;pix[j+3]=255*t/(1+t);
    }
    b.c.putImageData(b.image,0,0);
    ctx.drawImage(b.canvas,-220,-220,440,440);
  }
  function renderCloud(ctx,id,yaw,time,small){
    if(!models.has(id))models.set(id,cloudData(id));
    const {data,stars}=models.get(id);
    const galaxy=(id==='andromeda'||id==='milkyway'), m31=id==='andromeda',web=id==='universe';
    const m=projectors(yaw, galaxy?(m31?1.22:.88):.22, m31?-.49:galaxy?-.31:-.12);
    if(web){
      const g=ctx.createRadialGradient(0,0,8,0,0,201);
      g.addColorStop(0,'#060d3a');g.addColorStop(.74,'#0d1645');g.addColorStop(.95,'#1e427d');g.addColorStop(1,'rgba(33,76,151,0)');
      dot(ctx,0,0,201,g);glow(ctx,0,0,248,'78,77,223',.32);
    }
    if(galaxy)glow(ctx,0,0,168,'106,133,255',.22);
    else if(!web)glow(ctx,0,0,215,'151,65,222',.25);
    const depth=web ? .0048:galaxy ? .002:.0036, light=galaxy ? .19+.72*abs(cos(yaw)):1;
    lightLayer(ctx,data[0],54,m,light*(small?1.55:.83),depth);
    lightLayer(ctx,data[1],184,m,.84*light,depth);
    if(!small)lightLayer(ctx,data[2],496,m,light,depth);
    if(galaxy){
      ctx.save(); ctx.rotate((m31?-.49:-.31)+Math.atan2(.86*sin(yaw),cos(yaw)));ctx.scale(1,.48);
      glow(ctx,0,0,72,'255,159,84',.27);glow(ctx,0,0,42,'255,225,182',.45);ctx.restore();
      glow(ctx,0,0,18,'255,219,175',.85);
    }
    for(let i=0;i<stars.length;i++){
      const [x,y,z,r,c]=stars[i], [u,v,d]=project(m,x,y,z);
      const s=r*(1+d*.0026)*(1+.14*sin(1.4*time+i*64.4));
      if(s>.94)star(ctx,u,v,s,c);
      else dot(ctx,u,v,s,'#eef5ffca');
    }
  }
  // Planets and orbits are individually exaggerated so all eight can be seen.
  function system(ctx,yaw,time,small){
    const planets=[
      [39,4.25,2.88,'#d7c6ad','#69544e'],
      [53,5.9,5.97,'#ffebb2','#d97a27'],
      [67,7,1.75,'#b4f4ff','#2b74d1'],
      [82,5.3,4.12,'#ffcc99','#cb5632'],
      [113,17.5,.56,'#ffdea6','#b57c65'],
      [143,13,3.46,'#ffefca','#dda44c'],
      [169,10.5,2.12,'#bdfff4','#4aa9aa'],
      [190,9.7,5.38,'#99dbff','#295ddc']
    ];
    ctx.save();
    ctx.rotate(-.35+.11*sin(yaw));
    const tilt=.65+.13*sin(yaw);
    ctx.globalCompositeOperation='lighter';
    glow(ctx,0,0,206,'92,90,226',.27);
    ctx.save();ctx.scale(1,tilt);
    for(let i=0;i<planets.length;i++){
      const r=planets[i][0];
      ctx.lineWidth=i<4 ? .9:1.15;
      ctx.strokeStyle=i<4?'#edce8b85':'#90ccff9c';
      ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.stroke();
    }
    for(let i=0;i<(small?150:1370);i++){
      const a=rand()*tau+yaw,r=i<840?95+rand()*8:197+rand()*7;
      ctx.fillStyle=i<840?'#fff0bb84':'#aad9ff80';
      ctx.fillRect(cos(a)*r,sin(a)*r,rand()*1.45,rand()*1.4);
    }
    ctx.restore();
    const bodies=planets.map(([d,r,phase,c1,c2],index)=>{
      const a=phase+yaw+time*.028*(37/d)**1.5;
      return {x:d*cos(a),y:d*tilt*sin(a),r,c1,c2,index};
    });
    bodies.push({x:0,y:0,r:21,index:-1});
    bodies.sort((a,b)=>a.y-b.y);
    for(const {x,y,r,c1,c2,index} of bodies){
      ctx.save();ctx.translate(x,y);
      if(index===-1){
        glow(ctx,0,0,110,'255,97,12',.67);glow(ctx,0,0,59,'255,154,11',.94);
        for(let i=0;i<160;i++){
          const a=rand()*tau,timeR=3*sin(time*.76+a*5);
          ctx.strokeStyle='rgba(255,175,32,.23)';ctx.lineWidth=rand()*1.16;
          const d=24+rand()**4*16+timeR;
          ctx.beginPath();ctx.moveTo(20*sin(a),20*cos(a));ctx.lineTo(d*sin(a),d*cos(a));ctx.stroke();
        }
        const g=ctx.createRadialGradient(0,0,0,0,0,21);
        g.addColorStop(0,'#fff6ca');g.addColorStop(.7,'#ffd139');g.addColorStop(1,'#f87a0d');
        ctx.globalCompositeOperation='source-over';
        dot(ctx,0,0,21,g);
        if(!small)for(let i=0;i<665;i++){
          const a=rand()*tau,s=20.5*sqrt(rand());dot(ctx,cos(a)*s,sin(a)*s,rand(),rand()<.48?'#fff5ab87':'#ff5d151a');
        }
        ctx.globalCompositeOperation='lighter';
        glow(ctx,0,0,32,'255,155,16',.4);ctx.restore();continue;
      }
      ctx.rotate(.15);
      glow(ctx,0,0,r*2.4,'148,193,244',.24);
      ctx.globalCompositeOperation='source-over';
      if(index===5)ring(ctx,r,true);
      ctx.save();
      ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.clip();
      ctx.fillStyle=c2;ctx.fillRect(-r,-r,r*2,2*r);
      if(index===4||index===1||index===5||index===7){
        for(let j=0;j<37;j++){
          let h=rand()*2*r-r;
          ctx.globalAlpha=rand()*.6;
          ctx.strokeStyle=choose([c1,c1,c2,'#f2eee4','#773632']);
          ctx.lineWidth=rand()*r*.2;ctx.beginPath();ctx.moveTo(-r,h);
          ctx.quadraticCurveTo(0,h+r*.25,r,h+.1*r);ctx.stroke();
        }
        ctx.globalAlpha=1;
        if(index===4){
          ctx.fillStyle='#d08156';ctx.beginPath();ctx.ellipse(4,7,4.5,2,0,0,tau);ctx.fill();
        }
      }
      if(index===2){
        dot(ctx,-2,-4,3,'#8cb375');dot(ctx,3,2,2.7,'#6c9a54');
        for(let i=0;i<26;i++){
          ctx.fillStyle='#f4ffffb6';ctx.fillRect(rand()*14-7,rand()*14-7,rand()*3,.75);
        }
      }
      const a=Math.atan2(-y,-x)-.15;
      const g=ctx.createRadialGradient(r*cos(a)*.65,r*sin(a)*.65,0,r*cos(a)*.57,r*sin(a)*.57,r*1.55);
      g.addColorStop(0,c1);g.addColorStop(.3,c1+'99');g.addColorStop(.49,'#0a061418');
      g.addColorStop(.69,'#090921ab');g.addColorStop(.88,'#070b21ef');g.addColorStop(1,'#284665ce');
      dot(ctx,0,0,r,g);
      ctx.restore();
      if(index===5)ring(ctx,r,false);
      ctx.restore();
    }
    ctx.restore();
  }
  function ring(ctx,r,back){
    ctx.save();ctx.rotate(-.17);
    for(const [n,w,c] of [[1.42,1.4,'#baa780'],[1.64,3.1,'#eadcc3'],[1.9,1.5,'#c99d71'],[2.01,.73,'#ebddbf']]){
      ctx.lineWidth=w;ctx.strokeStyle=c;ctx.beginPath();ctx.ellipse(0,0,n*r,n*r*.32,0,back?PI:0,back?tau:PI);ctx.stroke();
    }
    ctx.restore();
  }
  function lightyear(ctx,yaw,time,small) {
    ctx.save();
    ctx.rotate(-.42+.45*sin(yaw));
    ctx.globalCompositeOperation='lighter';
    const w=169,phase=(time*.11+.79)%1,x=-w+2*w*phase;
    // Concentric wave fronts viewed at an angle. A pulse moves between them.
    for(let i=0;i<(small?130:1180);i++){
      const f=rand(), r=(9+rand()**2*109)*(.22+f), a=tau*rand()+yaw;
      const y=sin(a)*r,z=cos(a)*r,px=w*(2*f-1)-z*.16;
      if(px**2+y**2>37600)continue;
      const t=.15+rand()*.71;
      ctx.strokeStyle=rgb(choose(['92,129,255','133,214,255','193,162,255']),t);
      ctx.lineWidth=.2+rand()**3*1.5;
      ctx.beginPath();ctx.moveTo(px,y);ctx.lineTo(px+rand()**4*11,y);ctx.stroke();
    }
    ctx.save();ctx.scale(1,.37);glow(ctx,0,0,210,'85,101,255',.46);ctx.restore();
    for(let i=1;i<=12;i++){
      const t=i/12,px=w*(2*t-1),r=9+70*t;
      const f=exp(-40*abs(t-phase)),lit=t<phase;
      ctx.save();ctx.translate(px,0);
      ctx.lineWidth=i===12?1.6:.97;
      ctx.strokeStyle=rgb(lit?'255,197,84':'118,196,255',.36+f*.62);
      ctx.beginPath();ctx.ellipse(0,0,.225*r,r,0,0,tau);ctx.stroke();
      const a=yaw+i*.81;
      star(ctx,.225*r*cos(a),r*sin(a),1.42+f*1.7,lit?'255,185,76':'129,218,255');
      ctx.restore();
    }
    const g=ctx.createLinearGradient(-w,0,w,0);
    g.addColorStop(0,'#ffca6c');g.addColorStop(max(0,phase-.07),'#ff9c35');
    g.addColorStop(phase,'#ffffff');g.addColorStop(min(1,phase+.05),'#88ceff');
    g.addColorStop(1,'#8799fa83');
    for(const [width,alpha] of [[16,.07],[8,.13],[3,.44],[1.3,1]]){
      ctx.strokeStyle=g;ctx.lineWidth=width;ctx.globalAlpha=alpha;
      ctx.beginPath();ctx.moveTo(-w,0);ctx.lineTo(w,0);ctx.stroke();
    }
    ctx.globalAlpha=1;
    glow(ctx,-w,0,69,'255,113,13',.74);star(ctx,-w,0,13,'255,157,57');
    star(ctx,w,0,4.8);glow(ctx,x,0,65,'255,180,85',.6);star(ctx,x,0,8,'255,215,148');
    ctx.save();ctx.translate(x,0);ctx.scale(.07,1);glow(ctx,0,0,46,'255,221,156',.81);ctx.restore();
    ctx.restore();
  }
  window.drawCosmos=function(ctx,id,angle=0,time=0) {
    seed=432;
    const tr=ctx.getTransform(), small=Math.hypot(tr.a,tr.b)<.33;
    ctx.save();
    if(id==='system')system(ctx,angle,time,small);
    else if(id==='lightyear')lightyear(ctx,angle,time,small);
    else {
      ctx.globalCompositeOperation='lighter';
      ctx.imageSmoothingEnabled=true;
      renderCloud(ctx,id,angle,time,small);
    }
    ctx.restore();
  };
})();
