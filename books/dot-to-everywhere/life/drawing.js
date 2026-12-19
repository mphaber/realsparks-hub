/* A measured span has its own endpoints. Keep their physical ratio through every frame. */
window.LifeArt=(()=>{
'use strict';
const gold='#ffda78',mint='#b1efd6',paper='#fffbea',ink='#072828',tau=Math.PI*2;
const clip=(x,a=0,b=1)=>Math.max(a,Math.min(x,b)), mix=(a,b,t)=>a+(b-a)*t;
function ease(u){u=clip(u);return u*u*(3-2*u)}
function dimensions(p){
  const k=1/(p.ends[1]-p.ends[0]);
  return p.vertical?[p.ratio*k,k]:[k,k/p.ratio]
}
function fit(p,w,h){const [a,b]=dimensions(p);return Math.min(w/a,h/b)}
function sizeCanvas(el){
 const w=el.clientWidth,h=el.clientHeight;
 if(w<1||h<1)return;
 let ratio=Math.min(window.devicePixelRatio||1,2.5);
 let W=Math.round(w*ratio),H=Math.round(h*ratio);
 if(el.width!==W||el.height!==H){el.width=W;el.height=H}
 let c=el.getContext('2d');c.setTransform(W/w,0,0,H/h,0,0);c.clearRect(0,0,w,h);
 return {w,h,c}
}
function line(c,x,y,X,Y,col,thick=1,dash=[]){
 c.save();c.strokeStyle=col;c.lineWidth=thick;c.lineCap='round';c.setLineDash(dash);c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();c.restore()
}
function disk(c,x,y,r,color,fill=true){
 c.beginPath();c.arc(x,y,r,0,tau);if(fill){c.fillStyle=color;c.fill()}else{c.strokeStyle=color;c.stroke()}
}
function text(c,s,x,y,siz,col=paper,max=999,face='Nunito'){
 c.save();c.font=(face==='Nunito'?'800 ':'600 ')+siz+'px '+face+',sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#031a1bd6';c.strokeText(s,x,y,max);c.fillText(s,x,y,max);c.restore()
}
// The white paper in enclosed gaps needs to let the forest show through.
// Composite once at native resolution so every view uses the same silhouette.
function treeLayer(p){
 const img=p.img,w=img.naturalWidth,h=img.naturalHeight;
 const layer=document.createElement('canvas');layer.width=w;layer.height=h;
 const c=layer.getContext('2d');c.drawImage(img,0,0);
 const frame=c.getImageData(0,0,w,h),d=frame.data;
 for(let i=0;i<d.length;i+=4){
   if(!d[i+3])continue;
   const low=Math.min(d[i],d[i+1],d[i+2]);
   if(low<118)continue;
   const spread=Math.max(d[i],d[i+1],d[i+2])-low;
   let paper=ease((low-118)/98)*(1-ease((spread-26)/65));
   if(p.n===34){
     // Keep the pale aspen bark intact. The sky is visible in the outer forks.
     const x=(i/4%w)/w,y=(i/4/w)/h;
     if((x>.282&&x<.73)||y>.625||y<.33)continue;
     paper=ease((low-178)/47)*(1-ease((spread-17)/26))
   }
   if(!paper)continue;
   const coverage=1-paper;
   d[i+3]*=coverage;
   if(d[i+3])for(let j=i;j<i+3;j++)d[j]=(d[j]-239*paper)/coverage
 }
 c.putImageData(frame,0,0);
 return layer
}
function picture(c,p,x,y,L,alpha=1){
 const [a,b]=dimensions(p),w=L*a,h=L*b;
 if(Math.max(w,h)<.34||x+w/2<0||y+h/2<0||x-w/2>c.canvas.width||y-h/2>c.canvas.height||alpha<=0)return;
 c.save();c.globalAlpha*=alpha;
 if(p.img.complete&&p.img.naturalWidth){
   const shade=p.n===1||p.n>12||p.n===7;
   if(shade&&w>80&&h<1200){
     c.save();c.translate(x,y+h*.48);c.scale(w*.44,Math.max(2,h*.038));
     let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#000a');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
   }
   c.drawImage(p.layer||p.img,x-w*.5,y-h*.5,w,h)
 }else disk(c,x,y,4,gold);
 c.restore()
}
function marks(c,p,x,y,L,col=gold,alpha=1){
 if(L<8)return;
 const [a,b]=dimensions(p),w=L*a,h=L*b,vert=p.vertical,u=vert?y-h/2:x-w/2;
 const start=u+p.ends[0]*(vert?h:w),end=start+L,cross=vert?x+w/2+9:y+h/2+9;
 c.save();c.globalAlpha*=alpha;
 let draw=(x1,y1,x2,y2,k)=>vert?line(c,y1,x1,y2,x2,col,k):line(c,x1,y1,x2,y2,col,k);
 draw(start,cross,end,cross,1.65);
 for(let z of [start,end])draw(z,cross-4,z,cross+4,2);
 c.restore()
}
function ecosystem(c,p,w,h,t,points=0){
 const f=p.n===35,sw=Math.min(.88*w,h*1.67),sh=Math.min(h*.68,sw*.57),cx=w*.5,cy=h*.48;
 const sites=[[cx-sw*.40,cy+sh*.12],[cx+sw*.40,cy-sh*.12]];
 c.save();
 c.beginPath();c.ellipse(cx,cy,sw*.53,sh*.565,-.08,0,tau);c.fillStyle='#153e34';c.fill();c.clip();
 for(let j=-6;j<=6;j++){
  c.beginPath();
  for(let i=-55;i<=55;i++){
    let s=i*.07+j*.14;
    c.lineTo(cx+i*sw*.011,cy+sh*(j*.112+.058*Math.sin(s*2.3)+.06*Math.cos(s*1.6)))
  }
  c.strokeStyle='#a9cd9660';c.lineWidth=.8;c.stroke()
 }
 for(let i=0;i<130;i++){
   let x=cx+sw*(Math.sin(i*100)*.47),y=cy+sh*(Math.cos(i*70+1)*.54),r=Math.max(2,sh*(.014+.016*Math.abs(Math.sin(i*47))));
   let inside=!f&&Math.hypot((x-cx)/(.41*sw),(y-cy)/(.33*sh))<1;
   disk(c,x,y,r*1.2,'#062b24');disk(c,x,y-r*.48,r,inside?['#edbb4b','#c98534','#ffe181'][i%3]:['#47775c','#729464','#365d43'][i%3])
 }
 c.restore();
 let sz=Math.min(19,Math.max(12,h*.07));
 text(c,f?'Oregon  ·  two sample sites':'Utah  ·  one aspen grove',cx,sz*.66,sz,mint,w-15);
 if(f){
   if(points===3)line(c,...sites[0],...sites[1],gold,2,[3,6]);
   sites.forEach(([x,y],i)=>{
     let active=points&(1<<i);disk(c,x,y,Math.min(31,sh*.28)+3*Math.sin(t*2),active?'#ffdb7366':'#ffdb732b');
     disk(c,x,y,Math.min(21,sh*.22),active?gold:paper);
     if(active)picture(c,p,x,y,Math.min(34,sh*.35));
     else text(c,i?'B':'A',x,y,14,ink,28);
   });
 }else{
   line(c,...sites[0],...sites[1],gold,2,[3,3]);for(let v of sites)disk(c,...v,5,gold)
 }
 text(c,f?(points===3?'One match  ·  3.81 km apart':'Tap A and B to match the samples'):'About 1.08 km across',cx,h-sz*.76,sz,gold,w-9);
 return sites
}
function single(screen,p,opts={}){
 const {c,w,h}=screen;let {z=1,x=0,y=0,detail=false,t=0}=opts;
 if(!detail&&p.n>=34&&opts.map)return ecosystem(c,p,w,h,t,opts.points);
 let map=p.n>=34;
 let L=fit(p,w*.92-(p.vertical?17:0),h*.88-(p.vertical||map?0:15))*z;
 let xc=w*.5+x-(p.vertical&&z===1?7:0),yc=h*.5+y-(z===1&&!p.vertical?7:0);
 if(opts.approach){
   const a=opts.approach,u=ease((t*1000-a.start)/650);
   xc=mix(a.x,xc,u);yc=mix(a.y,yc,u);L=mix(a.L,L,u)
 }
 const halo=c.createRadialGradient(xc,yc,0,xc,yc,Math.max(w,h)*.53);
 halo.addColorStop(0,p.bg==='pond'?'#75e5bd45':'#ffd58230');halo.addColorStop(1,'#ffdc8400');c.fillStyle=halo;c.fillRect(0,0,w,h);
 picture(c,p,xc,yc,L);
 if(z<=1.03&&!map)marks(c,p,xc,yc,L,gold);
 return []
}
function groupFor(r){
 let k=1;for(let i=0;r/k>18;i++)k*=[2,2.5,2][i%3];return k
}
function geometry(w,h,a,b,v){
 const sm=a.mm<b.mm?a:b,lg=sm===a?b:a,r=lg.mm/sm.mm,k=groupFor(r);
 const head=clip(h*.083,13,23),foot=clip(h*.088,12,23);
 const avail=Math.max(12,h-head-foot-22-(k>1?foot:0));
 const cx=w*.5,cy=head+avail/2+2;
 const [ax,ay]=dimensions(sm),[bx,by]=dimensions(lg);
 const L=Math.min(avail/by,avail*r/ay,w*.49/bx,w*.35*r/ax);
 const origin=fit(a,w*.9,h*.86);
 const u=ease(v/.67),mag=Math.pow(origin/(a===sm?L/r:L),1-u);
 let bigDist=w*.665-cx,smallDist=-(w*.5-w*.196);
 // Pan relative to the original item even when the other subject towers over it.
 let S=cx+smallDist,B=cx+bigDist,d=B-S;
 if(a===sm){S=mix(cx,S,u);B=S+d*mag}else{B=mix(cx,B,u);S=B-d*mag}
 const span=L*mag;
 return {sm,lg,r,k,span,small:span/r,S,B,y:mix(h*.5,cy,u),head,foot,u,alpha:ease((v-.48)/.22),count:ease((v-.67)/.33)}
}
function fmt(n){return Number(n.toPrecision(3)).toLocaleString('en-US',{maximumFractionDigits:3})}
// Map comparisons measure the actual distance between points, never a fruiting body or a tree.
function scaleMap(c,p,x,y,len,col){
 if(len<2){disk(c,x,y,1,col);return}
 const top=len*.34,grove=p.n===34;
 c.save();
 c.beginPath();c.ellipse(x,y,len*.5,top,0,0,tau);c.fillStyle='#0d3132';c.fill();c.clip();
 for(let j=0;j<152;j++){
   const angle=j*2.4,r=Math.sqrt(j/145);
   const X=x+Math.cos(angle)*r*len*.50,Y=y+Math.sin(angle)*r*top;
   const shade=grove&&r<.95?['#e79140','#f3c655','#f4a84d','#bb6d31']:['#26624c','#619260','#85ad6a','#31694d'];
   disk(c,X,Y,len*.046,'#163a30');disk(c,X,Y-len*.012,len*.042,shade[j%4]);
 }
 c.restore();
 const a=x-len*.5,b=x+len*.5;
 line(c,a,y,b,y,ink,Math.max(3,len*.033));
 line(c,a,y,b,y,col,Math.max(1.5,len*.014),grove?[]:[4,4]);
 for(const X of [a,b]){disk(c,X,y,clip(len*.05,2,9),ink);disk(c,X,y,clip(len*.035,1.5,6.5),col)}
}
function pair(screen,a,b,v,t){
 const {w,h,c}=screen,g=geometry(w,h,a,b,v);
 const {sm,lg,r,k,span,small,S,B,y,head,foot,alpha,count}=g;
 const boxes=[];
 for(const [p,x,len,col,side] of [[sm,S,small,gold,0],[lg,B,span,mint,1]]){
   let [ww,hh]=dimensions(p),pw=len*ww,ph=len*hh;
   if(pw<16*w&&ph<16*h){if(p.n>=34)scaleMap(c,p,x,y,len,col);else picture(c,p,x,y,len)}
   if(v<.5&&p===a&&len<21){disk(c,x,y,2.5,col);disk(c,x,y,10,col,false)}
   if(alpha>0){
    c.save();c.globalAlpha=alpha;
    if(len<23){
     c.save();c.setLineDash([3,4]);c.strokeStyle=col;c.lineWidth=1.4;disk(c,x,y,Math.max(10,len*.65),col,false);c.restore();
     if(len<2)disk(c,x,y,1.35,col);
     let rr=Math.min(w*.064,(h-35)*.16);
     if(rr>=9){
      let xc=x+rr*1.05,yc=y-rr;disk(c,xc,yc,rr,'#092727ec');disk(c,xc,yc,rr,col,false);if(p.n>=34)scaleMap(c,p,xc,yc,rr*1.42,col);else picture(c,p,xc,yc,fit(p,rr*1.5,rr*1.5))
     }
    }else if(p.n<34)marks(c,p,x,y,len,col,1);
    const lab=side?w*.654:w*.196;
    text(c,p.short,lab,head*.53,Math.min(20,head),col,side?w*.57:w*.36,'Fredoka');c.restore()
   }
   boxes.push({p,x,y,w:Math.max(pw,45),h:Math.max(ph,45)})
 }
 const start=w*.055,dw=w*.89,row=h-foot*.53-2;
 if(alpha>0){
  c.save();c.globalAlpha=alpha;
  const len=dw*k/r;
  line(c,start,row,start+dw,row,'#a0ead9b8',3);
  if(k>1)text(c,'1 mark = '+fmt(k),w/2,row-foot*.98,Math.min(15,foot),paper,w*.85);
  let progress=count*r/k;
  for(let j=0;j<Math.ceil(r/k-1e-8);j++){
    const unit=Math.min(1,r/k-j),shown=clip(progress-j,0,unit);
    if(!shown)break;
    let x=start+j*len,width=len*shown;
    let gap=Math.min(1.7,width*.05);
    c.fillStyle=unit<.999999?'#f19472':j%5===4?'#fff6dc':gold;
    c.fillRect(x+gap,row-foot*.25,width-gap,foot*.50);
    if(len>=21&&shown>=.9){c.fillStyle=ink;c.fillRect(x+len/2,row-foot*.27,1.2,foot*.54)}
  }
  for(let a of [start,start+dw])line(c,a,row-foot*.4,a,row+foot*.4,mint,1.8);
  c.restore()
 }
 return boxes
}
function caption(a,b){
 const sm=a.mm<b.mm?a:b,lg=sm===a?b:a,r=lg.mm/sm.mm;
 const line={'1-2':'Three water bears fit along one springtail.','14-28':'16 cats, plus half a cat’s tail!','28-29':'Two SUEs leave about 51 cm to spare.','13-14':'Our cat is about 6 cm longer than those wings.','14-15':'The bobcat is 4 inches longer.','3-5':'Three ants make one bee length.','4-5':'Two spiders make one bee length.','24-27':'Two tall giraffes reach 3 feet past the wings.','28-30':'Three SUEs leave just 6 inches!','34-35':'About 3½ Pando spans between the samples.'};
 let q=line[sm.n+'-'+lg.n];
 if(!q)q=lg.short+' measures '+(Math.abs(r-Math.round(r))<1e-8?'':'about ')+fmt(r)+'× the '+sm.short.toLowerCase()+' line.';
 return q
}
return {treeLayer,sizeCanvas,dimensions,single,pair,caption,geometry,groupFor,fit,fmt,picture,text,marks}
})();
