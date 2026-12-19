/* Orthographic sphere renderer. Precompute the inverse projection, light and
   atmospheric limb once per viewport size. Longitude changes on every spin. */
(()=>{
const TAU=Math.PI*2, maps={}, masters=new Map(), stamps=new Map();
const make=(w,h=w)=>{let c=document.createElement("canvas");c.width=w;c.height=h;return c};
const settings={
 moon:[.5,-.14,186,206,239],mercury:[.32,.05,208,179,152],venus:[.1,-.16,255,197,104],
 mars:[.48,.28,255,115,59],earth:[.505,.27,36,158,255],neptune:[.22,.32,51,122,254],
 uranus:[.23,1.35,90,231,243],saturn:[.3,-.34,248,192,118],jupiter:[.417,-.13,244,197,141],
 sun:[.45,.08,255,146,21],sirius:[.23,.19,130,199,255],arcturus:[.74,.2,255,131,36],betelgeuse:[.21,-.28,255,67,15]
};
const stars=['sun','sirius','arcturus','betelgeuse'];
function load(key) {
 if(!maps[key]) maps[key]=new Promise(resolve=>{
   let img=new Image();img.onload=()=>{
     let ctx=make(2048,1024).getContext("2d",{willReadFrequently:true});
     ctx.drawImage(img,0,0,2048,1024);resolve(ctx.getImageData(0,0,2048,1024).data);
   };img.onerror=()=>resolve(null);img.src='/wonderzoom/play/art/'+key+'.jpg';
 });return maps[key]
}
const textures={};
function init(id) {
 if(!settings[id])return Promise.resolve();
 if(textures[id])return textures[id].promise;
 let holder=textures[id]={};
 let keys=id==='earth'?['earth_daymap','earth_clouds','earth_nightmap']:[stars.includes(id)?'sun':id==='venus'?'venus_atmosphere':id];
 return holder.promise=Promise.all(keys.map(load)).then(([a,b,c])=>{
   if(a) holder.data=a;
   if(b&&c){holder.cloud=b;holder.night=c}
 })
}
function normals(id,n){
 let key=id+n;
 if(masters.has(key))return masters.get(key);
 let buf=make(n),ctx=buf.getContext('2d'),image=ctx.createImageData(n,n);
 const len=n*n,uv=new Uint32Array(len),light=new Float32Array(len),rim=new Float32Array(len),glint=new Float32Array(len);
 const tilt=settings[id][1],ca=Math.cos(tilt),sa=Math.sin(tilt);
 const earth=id==='earth',sun=stars.includes(id),incy=earth?.23:.065,ci=Math.cos(incy),si=Math.sin(incy);
 for(let y=0,i=0;y<n;y++){
   let v=(y+.5)*2/n-1;
   for(let x=0;x<n;x++,i++){
    let u=(x+.5)*2/n-1,rr=u*u+v*v;
    if(rr>1)continue;
    let z=Math.sqrt(1-rr);
    let a=u*ca+v*sa,t=v*ca-u*sa,b=t*ci-z*si,d=t*si+z*ci;
    let lat=Math.min(1023,Math.max(0,512+Math.asin(b)*(1024/Math.PI)))|0;
    let lon=(2048+Math.atan2(a,d)*2048/TAU)|0;
    uv[i]=lat*2048+(lon&2047);
    let L=Math.min(1,-u*.603-v*.527+z*.599);
    let str=Math.max(0,L);
    light[i]=sun?.74+.32*z:earth?.052+1.08*Math.pow(Math.max(0,(L+.085)/1.085),.54):.1+1.06*Math.pow(str,.62);
    rim[i]=sun?0:Math.pow(1-z,earth?2.8:3.3)*(.15+.86*Math.min(1,(L+.7)*1.25));
    glint[i]=earth?Math.pow(Math.max(0,-.337*u-.294*v+.894*z),53)*.65:0;
    image.data[i*4+3]=Math.min(255,255*n*(1-rr)*.25);
   }
 }
 let result={buf,ctx,image,uv,light,rim,glint,n};
 if(masters.size>5)masters.delete(masters.keys().next().value);
 masters.set(key,result);return result;
}
function surface(id,n,angle){
 const {buf,ctx,image,uv,light,rim,glint}=normals(id,n);
 let arr=image.data,tex=textures[id]||{},map=tex.data,cloud=tex.cloud,night=tex.night;
 let [lon,,red,green,blue]=settings[id],delta=(lon+angle/TAU)*2048,offset=Math.floor(delta),frac=delta-offset;
 const earth=id==='earth',isStar=stars.includes(id),moon=id==='moon'||id==='mercury',sat=id==='saturn';
 const l=n*n;
 for(let i=0,j=0;i<l;i++,j+=4){
  if(!arr[j+3])continue;
  const st=uv[i],q=((st&~2047)|((st+offset)&2047))<<2;
  let k=(q&8191)===8188?q-8188:q+4;
  let r=red,g=green,b=blue;
  if(map){r=map[q]+(map[k]-map[q])*frac;g=map[q+1]+(map[k+1]-map[q+1])*frac;b=map[q+2]+(map[k+2]-map[q+2])*frac}
  let li=light[i],rm=rim[i];
  if(earth&&night){
    let ocean=b>g*1.08;
    let cl=(cloud[q]+(cloud[k]-cloud[q])*frac)/225;
    cl=Math.min(1,cl*cl*1.38+.14*cl);
    if(ocean){
      let S=glint[i];
      r=r*.36+S*170;g=g*1.32+S*156;b=b*1.69+S*120
    }else{
      r=r*1.19-4;g=g*1.36+1;b=b*1.03+3;
    }
    let haze=rm*.87,dx=(1-cl)*li*(1-haze),wh=cl*li*(1-haze);
    let city=Math.max(0,1-li*2.7)*1.64*(1-cl*.55);
    r=r*dx+wh*250+rm*69+city*(night[q]-3);
    g=g*dx+wh*255+rm*219+city*(night[q+1]-6)*.86+5;
    b=b*dx+wh*276+rm*368+city*(night[q+2]-18)*.66+17;
  }else if(isStar){
    if(id==='sirius'){b=269; r=g*.69+89;g=g*.49+152}
    else if(id==='arcturus'){r=r*1.09;g=g*.76+31;b=b*.56+5}
    else if(id==='betelgeuse'){r=r*1.03;g=g*.57;b=b*.3}
    r*=li;g*=li;b*=li;
  }else{
    if(moon){r=(r-128)*1.36+141;g=(g-128)*1.34+142;b=(b-128)*1.29+149}
    if(id==='jupiter'||sat){r=r*1.23-24;g=g*1.22-28;b=b*1.2-29}
    if(id==='neptune'){g*=1.21;b*=1.19}
    if(id==='mars'){r*=1.17;g*=.96;b*=.94}
    r=r*li+rm*red*.4+1;g=g*li+rm*green*.43+3;b=b*li+rm*blue*.53+10;
  }
  arr[j]=r;arr[j+1]=g;arr[j+2]=b;
 }
 ctx.putImageData(image,0,0);return buf
}
function rings(c,front){
 c.save();c.rotate(-.34);c.scale(1,.31);
 let a=front?0:Math.PI,b=a+Math.PI;
 for(let i=0;i<146;i++){
   let R=112+i*.68;
   let opacity=R<135?.16:R<168?.85:R<174?.06:R<201?.63:.025;
   let rand=Math.cos(i*74.82)*.08+Math.sin(i*17.26)*.07;
   c.strokeStyle='rgba(255,225,177,'+Math.max(0,opacity+rand)+')';
   c.beginPath();c.arc(0,0,R,a,b);c.lineWidth=.87;c.stroke();
 }
 c.restore()
}
function corona(c,id,t){
 let [, ,r,g,b]=settings[id],save=stamps.get(id);
 if(!save){
   save=make(1000);let sc=save.getContext('2d');sc.translate(500,500);
   sc.scale(2,2);let seed=42538,rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   for(let i=0;i<2300;i++){
     let a=rand()*TAU,w=rand()**4,hot=rand(),e=9+rand()**6*29;
     sc.save();sc.rotate(a);sc.lineWidth=.2+rand()*2;
     sc.strokeStyle='rgba('+r+','+(g+55*hot)+','+b+','+(.15+.48*rand())+')';
     sc.beginPath();sc.moveTo(191,0);sc.bezierCurveTo(199+e*w,1,203+e,5,190,rand()*24);sc.stroke();sc.restore();
   }
   stamps.set(id,save)
 }
 c.save();c.globalCompositeOperation='lighter';c.rotate(.018*t);c.drawImage(save,-250,-250,500,500);c.restore();
}
function draw(c,id,angle,t,n){
 const [, ,r,g,b]=settings[id],star=stars.includes(id),sat=id==='saturn',R=sat?91:200;
 let gd=c.createRadialGradient(0,0,R-.5,0,0,249);
 let alpha=id==='earth'?.86:star?.83:.22;
 let color='rgba('+r+','+g+','+b+',';
 gd.addColorStop(0,color+alpha+')');gd.addColorStop(.09,color+alpha*(star?.92:.41)+')');gd.addColorStop(.35,color+alpha*(star?.44:.115)+')');gd.addColorStop(1,color+'0)');
 c.fillStyle=gd;c.fillRect(-250,-250,500,500);
 if(star)corona(c,id,t);
 if(sat)rings(c,false);
 c.drawImage(surface(id,sat?Math.ceil(n/2):n,angle),-R,-R,2*R,2*R);
 if(sat)rings(c,true);
}
window.Worlds={init,draw,has:id=>!!settings[id],ready:id=>!!textures[id]?.data};
})();
