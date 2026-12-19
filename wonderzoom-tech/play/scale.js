/* Two objects share a ruler. All lengths, even the last fractional copy, are
   calculated from the measures in pages.js. The measuring disks carry the
   stated dimension for objects whose illustrations are tilted or irregular. */
const Scale=(()=>{
'use strict';
const TAU=Math.PI*2,gold='#ffdc78',ice='#a1eaff';
const sat=v=>Math.max(0,Math.min(1,v));
function ease(v){v=sat(v);return v*v*(3-2*v)}
const mix=(a,b,t)=>a+(b-a)*t;
// A circle's diameter measures exactly the dimension named on its page.
// In particular the FinFET, wire and via include some surrounding material.
const lines={
 'silicon-lattice':'One edge of this crystal cube spans about [2.3 atom widths].',
 'lattice-fin':'The thin blue fin is almost [15 crystal cubes] wide.',
 'fin-wire':'[5 fins] fit side by side across the copper wire.',
 'wire-via':'The round plug is [2½ times] as wide as the wire.',
 'via-sensor':'[12 copper plugs] fit across a single camera pixel.',
 'sensor-pixel':'One glowing screen pixel spans [50 camera pixels].',
 'pixel-bump':'The solder ball is [1⅔ screen pixels] wide.',
 'bump-resistor':'Line up [6 solder balls] to match the length of this resistor.',
 'resistor-grainchip':'The little sensor chip is [3⅓ resistors] wide.',
 'grainchip-die':'[4 sensor chips] fit side by side across the die.',
 'die-sim':'The SIM card is just over [1½ chip widths] long.',
 'sim-processor':'The processor spans just under [1½ SIM card lengths].',
 'processor-watch':'The watch case stands almost [2½ processors] tall.',
 'watch-board':'[2 watch cases] end to end stretch 8 mm past the board.',
 'board-cube':'The CubeSat reaches [2 centimeters] past the end of the board.',
 'cube-phone':'The phone stands [1½ CubeSats] tall.',
 'phone-wafer':'Lay [2 phones] end to end to cross this shiny wafer.',
 'wafer-laptop':'The laptop is just [3 centimeters wider] than the wafer.',
 'laptop-server':'The server is almost [1½ laptops] wide.',
 'server-rack':'The rack stands a little over [4 server widths] tall.',
 'rack-super':'Lay [5 racks] end to end to match this computer row.',
 'super-gps':'Galileo’s wings stretch [3 meters] beyond the computer row.',
 'gps-webb':'Webb is [8 meters longer] than Galileo’s wingspan.',
 'webb-dish':'The dish is [3⅓ Webb telescopes] wide.',
 'dish-station':'The space station stretches just over [1½ dishes] across.',
 'station-center':'Line up [2 space stations] along the building. You have 32 meters left!',
 'center-fast':'[2 data centers] end to end would cross the FAST dish.',
 'fast-campus':'This campus is [2.4 FAST dishes] wide.',
 'campus-array':'Line up [30 campuses] to cross the Very Large Array.',
 'array-cable':'The cable is [250 times] as long as the array is wide.',
 'cable-lunar':'It would take nearly [43 ocean cables] to reach the Moon.',
 'lunar-voyager':'Voyager is about [67,400 times] as far away as the Moon.',
 // The two narrated routes skip some stops on the ruler.
 'phone-laptop':'Lay [2 phones] end to end. The laptop is still 3 cm wider!',
 'rack-gps':'Galileo’s wings would span [6½ racks] laid end to end.',
 'gps-station':'The station spans a little over [8 Galileo wingspans].',
 'center-campus':'This campus stretches almost [5 data centers] across.',
 'campus-cable':'Line up [7,500 campuses] to match the length of the cable.',
 'board-phone':'The board reaches [5 millimeters] past the middle of the phone.',
 'processor-board':'[4 processors] fit along the board, with 8 mm to spare.',
 'die-processor':'The processor package is [2¼ times] as wide as the die.',
 'bump-die':'You could line up [80 solder balls] across this chip.',
 'via-bump':'One solder ball is [1,000 copper plugs] wide.',
 // Shortcuts and favorite jumps.
 'processor-phone':'Line up [8 processors] and you’re 6 mm short of the phone’s height.',
 'silicon-fin':'The thin blue fin is about [34 silicon atoms] wide.',
 'silicon-phone':'About [638 million silicon atoms] would reach up the phone.',
 'silicon-wire':'This wire is only about [170 silicon atoms] wide.',
 'pixel-phone':'A string of [2,500 screen pixels] would be as tall as the phone.',
 'sensor-grainchip':'About [1,670 camera pixels] would fit across this sensor chip.',
 'die-wafer':'It takes [37½ chip widths] to cross the wafer.',
 'phone-rack':'[13⅓ phones] would reach the top of this rack.',
 'rack-center':'Lay [125 racks] end to end to match this data center’s length.',
 'phone-center':'It would take about [1,670 phones] to line this building.',
 'phone-gps':'Almost [87 phones] would span Galileo’s wings.',
 'phone-station':'About [727 phones] would stretch across the station.',
 'phone-lunar':'About [2.56 billion phones] would reach the Moon.',
 'phone-voyager':'About [173 trillion phones] would reach Voyager.'
};
// Each item supplies a unit to count and a phrase for the larger object.
// These units refer to the same straight-line measures as the page labels.
const words={
 silicon:['silicon atoms','This atom is','across'],
 lattice:['crystal cubes','The crystal cube is','wide'],
 fin:['fin widths','The thin fin is','wide'],
 wire:['wire widths','The wire is','wide'],
 via:['copper plugs','The copper plug is','wide'],
 sensor:['camera pixels','The camera pixel is','wide'],
 pixel:['screen pixels','The screen pixel is','wide'],
 bump:['solder balls','The solder ball is','wide'],
 resistor:['resistors','This resistor is','long'],
 grainchip:['sensor chips','The sensor chip is','wide'],
 die:['chip widths','The silicon die is','wide'],
 sim:['SIM cards','The SIM card is','long'],
 processor:['processors','The processor is','wide'],
 watch:['watch cases','The watch case is','tall'],
 board:['circuit boards','This board is','long'],
 cube:['CubeSats','The CubeSat is','wide'],
 phone:['phone lengths','The phone is','tall'],
 wafer:['wafers','The wafer is','wide'],
 laptop:['laptops','The laptop is','wide'],
 server:['server widths','The server is','wide'],
 rack:['rack heights','The rack is','tall'],
 super:['computer rows','This computer row is','long'],
 gps:['Galileo wingspans','Galileo stretches','from tip to tip'],
 webb:['Webb telescopes','Webb is','long'],
 dish:['radio dishes','The dish measures','across'],
 station:['space stations','The space station is','wide'],
 center:['data centers','This data center is','long'],
 fast:['FAST dishes','The FAST dish is','wide'],
 campus:['campuses','This campus measures','across'],
 array:['array widths','The Very Large Array measures','across'],
 cable:['ocean cables','The ocean cable is','long'],
 lunar:['trips to the Moon','The Moon is','away'],
 voyager:['Voyager distances','Voyager is','away']
};
const marked=s=>s.replace('[','<strong>').replace(']','</strong>');
function number(r){
 if(r>=1e6)return formatRatio(r);
 return Number(r.toPrecision(3)).toLocaleString('en-US')
}
function describe(sm,lg){
 if(sm.size>lg.size)[sm,lg]=[lg,sm];
 if(sm.size===lg.size)return 'The two measuring circles match.';
 const line=lines[sm.id+'-'+lg.id];
 if(line)return marked(line);
 const r=lg.size/sm.size;
 const approx=r>=1e6||Math.abs(Number(r.toPrecision(3))-r)>1e-8?'about ':'';
 const [copies]=words[sm.id], [,subject,dimension]=words[lg.id];
 return marked(subject+' '+approx+'['+number(r)+' '+copies+'] '+dimension+'.')
}
function makePair(a,b){
 const sm=a.size<b.size?a:b,lg=sm===a?b:a,r=lg.size/sm.size;
 return {sm,lg,r,caption:describe(sm,lg)}
}
function geometry(w,h,r,mini=false){
 const small=w<510||h<280,close=r<1.9999,margin=Math.min(w*.044,33);
 const label=small?19:Math.min(29,Math.max(22,w*.035));
 const pad=small?8:16,top=mini?6:h<145?27:pad+label*1.3;
 const group=r>135?10**Math.ceil(Math.log10(r/75)):1;
 const space=close?pad:Math.max(small?(h<145?6:10):19,h*.035);
 let gap=Math.min(w*(r>10?.133:.079),h*.26);
 let available=w-2*margin;
 if(r>10)available-=Math.min(w*.128,86);
 // Budget for the actual end ticks (±6), a possible group legend, and
 // the final partial copy before solving for the shared diameter.
 const bottom=group>1?(small?25:32):close?6:4;
 const minRow=close?0:12,room=h-top-space-bottom;
 const d=Math.max(1,Math.min((available-gap)/(1+1/r),room-minRow,
   room/(1+(close||group>1?0:1/r)),w*.72));
 const unit=d/r;
 const row=close?0:Math.max(minRow,unit);
 const sy=(h-top-space-row-d-bottom)*.45+top+d/2;
 const left=(w-(d+gap+unit))/2+(r>10?Math.min(w*.053,40):0);
 const x1=left+unit/2,x2=left+unit+gap+d/2;
 return {w,h,sy,d,unit,x1,x2,top,group,close,label,small,rowY:sy+d*.5+space+row/2};
}
function circle(c,x,y,r){c.beginPath();c.arc(x,y,r,0,TAU)}
function line(c,x1,y1,x2,y2,col,width=1){
 c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=col;c.lineWidth=width;c.stroke()
}
function text(c,s,x,y,sz,col,hand=false,maxWidth=1e4){
 c.save();c.font=(hand?'700 '+sz+'px Caveat':'800 '+sz+'px Nunito')+', sans-serif';
 c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';
 c.shadowColor='#000925';c.shadowBlur=5;c.shadowOffsetY=1;
 c.fillText(s,x,y,maxWidth);c.restore()
}
const stamps=new Map();
function picture(p,rot,t,n=540){
 const ready=Worlds.ready(p.id),key=p.id+':'+rot.toFixed(3)+':'+n;
 let v=stamps.get(key);
 if(v&&v.ready===ready)return v.img;
 const img=canvas(n),c=img.getContext('2d'),diam=n*.8;
 paint(c,p,n*.5,n*.5,diam,rot,t,diam);
 if(stamps.size>=9)stamps.delete(stamps.keys().next().value);
 stamps.set(key,{img,ready});return img
}
function paint(c,p,x,y,d,rot,t,res){
 if(d<.35)return;
 c.save();
 const factor=.85;
 circle(c,x,y,d*.5);c.fillStyle='#81beff0e';c.fill();c.clip();
 draw(c,p,x,y,d*factor,rot,t,res*factor);
 c.restore()
}
function stamp(c,img,x,y,d){if(d>=.35)c.drawImage(img,x-d*.625,y-d*.625,d*1.25,d*1.25)}
function guide(c,p,x,y,d,col){
 if(d<.3)return;
 c.save();circle(c,x,y,d*.5);
 c.lineWidth=Math.min(d*.2,1.5);c.strokeStyle=col+'b0';c.stroke();
 // Small ticks show where each diameter begins and ends on the ruler.
 if(d>=18){
   const h=Math.min(5,d*.055);
   for(const xx of [x-d*.5,x+d*.5])line(c,xx,y-h,xx,y+h,col,2.4)
 }
 c.restore()
}
function label(c,p,x,y,col,g,side,active){
 const name=g.h<202||g.small?p.short:p.name;
 const mid=(g.x1+g.x2)/2;
 const l=side===0?2:mid+3,u=side===0?mid-3:g.w-2;
 const size=g.label;
 const margin=Math.min((u-l)*.5,name.length*size*.237+3);
 const xx=clamp(x,l+margin,u-margin);
 text(c,name,xx,y,size,active?col:'#f8fbff',true,u-l);
}
function countTime(r){
 return r<1.9999?1.2:Math.min(2.45,1.35+Math.log10(r)*.53)
}
function meter(c,pair,g,age,img){
 const {r}=pair,{x1,x2,d,unit,sy,close,rowY,group,small}=g;
 const start=x2-d*.5,finish=x2+d*.5;
 const progress=sat((age-.93)/countTime(r));
 if(age<.76)return;
 c.save();
 c.globalAlpha=ease((age-.76)*3);
 if(close){
   const u=ease(progress),x=mix(x1,x2,u),y=sy-Math.sin(u*Math.PI)*Math.min(d*.09,(d-unit)/2);
   c.save();circle(c,x,y,unit*.5);c.lineWidth=3.8;c.strokeStyle='#090e23aa';c.stroke();
   c.setLineDash([7,5]);c.strokeStyle=gold;c.lineWidth=2.1;c.stroke();c.restore();
   const yy=sy+d*.5+(small?6:10);
   if(u>.72){
     c.save();c.setLineDash([3,5]);
     for(const xx of [start,finish])line(c,xx,sy+4,xx,yy,ice+'55');
     c.restore();
     line(c,start,yy,finish,yy,ice,2.3);
     line(c,x2-unit/2,yy,x2+unit/2,yy,gold,3);
     for(const a of [start,finish])line(c,a,yy-4,a,yy+4,ice,1.5);
     for(const a of [x2-unit/2,x2+unit/2])line(c,a,yy-3,a,yy+3,gold,1.8)
   }
 }else{
   const step=unit*group,n=r/group,count=Math.ceil(n-1e-8);
   const rad=group>1?5:unit/2;
   c.save();
   c.setLineDash([3,5]);
   for(const xx of [start,finish])line(c,xx,sy,xx,rowY,'#c9e7ff63');
   c.restore();
   line(c,start,rowY,finish,rowY,'#ecf3ff70',1.3);
   for(let j=0;j<count;j++){
     const u=ease((progress*1.14-.79*j/Math.max(1,count-1))/.35);
     if(u<=0)break;
     const x=start+(j+.5)*step;
     c.save();
     if(group>1||unit<5){
       c.beginPath();c.rect(start,rowY-14,(finish-start)*progress,28);c.clip();
       if(group>1){
         let k=Math.min(step,finish-x+step*.5);
         c.fillStyle=j%5===4?gold:'#8ee2ff';
         const pad=Math.min(k*.095,1.45);
         c.fillRect(x-step*.5+pad,rowY-(j%5===4?6:4),k-2*pad,j%5===4?12:8);
       }else{
         circle(c,x,rowY,unit*.46);c.fillStyle=j%10===9?gold:'#92ddff';c.fill()
       }
     }else{
       const xx=mix(x1,x,u),yy=mix(sy,rowY,u)+Math.sin(u*Math.PI)*Math.min(55,d*.17);
       c.globalAlpha*=sat(u*5);
       c.beginPath();c.rect(0,0,finish,g.h);c.clip();
       circle(c,xx,yy,rad);c.fillStyle='#0a1c3f';c.fill();
       c.strokeStyle=gold+'ac';c.lineWidth=Math.min(rad*.18,1.25);c.stroke();
       c.clip();stamp(c,img,xx,yy,unit)
     }
     c.restore()
   }
   const marks=Math.min(11,Math.max(6,rad*.29));
   for(const xx of [start,finish])line(c,xx,rowY-marks,xx,rowY+marks,ice,2);
   if(group>1){
     text(c,'Each mark = '+number(group)+' small circles',clamp(x2,g.w*.41,g.w*.59),rowY+(small?19:23),small?14:16,gold,false,g.w*.81)
   }
 }
 c.restore()
}
// Page turns share one camera, just like the guided rides. Keep the origin in
// viewport fractions so a stopped turn survives a resize. Always solve both
// measuring diameters from one scale, including while the reader scrubs back.
function camera(g,wasSmall,from,u){
 const {w,h,sy,x1,x2,d,unit}=g;
 if(!from||u>=1)return {x1,x2,y:sy,d,unit};
 const startDiameter=from.d*Math.min(w,h);
 const scale=Math.pow(startDiameter/(wasSmall?unit:d),1-u);
 const small=unit*scale,big=d*scale;
 const x=mix(from.x*w,wasSmall?x1:x2,u);
 const y=mix(from.y*h,sy,u);
 const finalGap=x2-x1-(unit+d)/2;
 const gap=mix(Math.max(finalGap,(wasSmall?(1-from.x):from.x)*w-startDiameter/2),finalGap,u);
 const offset=(small+big)/2+gap;
 return {x1:wasSmall?x:x-offset,x2:wasSmall?x+offset:x,y,d:big,unit:small,gap}
}
function diagram(c,pair,g,age,options={}){
 const {sm,lg,r}=pair,{w,h,x1,x2,unit,d,sy,small}=g;
 const {from,previous,active,rot=0,oldRot=0,t=0,mini=false,turnTime=1.12}=options;
 const time=ease(age/turnTime),alpha=from?ease((age-turnTime)/.22):ease((age-.58)/.57);
 const frame=camera(g,previous===sm,from,time);
 const locs=[];
 const img=picture(sm,sm===previous?oldRot:0,1.25,unit>280?560:296);
 for(let i=0;i<2;i++){
   const p=i===0?sm:lg,td=i===0?unit:d;
   const x=i===0?frame.x1:frame.x2,y=frame.y,diam=i===0?frame.unit:frame.d;
   const old=previous===p;
   c.save();
   if(from&&!old)c.globalAlpha=ease(time*5);
   // When spans differ by many orders of magnitude the new large object is
   // wholly offstage. Its actual left edge can still be tracked without
   // passing astronomically large coordinates to the graphics driver.
   if(diam>4*Math.max(w,h)){
     const outside=ease(diam/(4*Math.max(w,h))-1);
     const edge=frame.x1+frame.unit/2+frame.gap;
     if(edge<w){
       c.save();c.globalAlpha*=outside;
       c.fillStyle=ice+'11';c.fillRect(edge,0,w-edge,h);
       line(c,edge,0,edge,h,ice+'8c',1.6);
       if(w-edge>70)text(c,p.short,(w+edge)/2,h*.53,small?15:19,ice,true,w-edge-8);
       c.restore()
     }
     if(outside===1){
       c.restore();locs.push({p,x,y,d:diam,outside:true});continue
     }
     c.globalAlpha*=1-outside
   }
   if(from&&diam<9&&alpha<1){
     // Keep a speck findable throughout the zoom. Concentric guides follow
     // camera progress in either direction. Only the center dot is a locator.
     c.save();c.globalAlpha*=(1-alpha)*ease((9-diam)/4);
     const radius=Math.min(48,x-2,y-2,w-x-2,h-y-2,(frame.gap||0)-3);
     if(radius>16&&frame.d>4*w){
       for(let j=0;j<2;j++){
         const phase=(2*(1-time)+.5*j)%1;
         c.save();c.globalAlpha*=.42*Math.sin(Math.PI*phase);
         circle(c,x,y,mix(10,radius,phase));c.strokeStyle=gold;c.lineWidth=1.1;c.stroke();c.restore()
       }
       if(y>35)text(c,p.short,x,y-24,small?15:19,gold,true,Math.min(2*x-2,2*radius))
     }
     c.setLineDash([3,3]);
     circle(c,x,y,10);c.strokeStyle=gold;c.lineWidth=1.6;c.stroke();
     if(diam<1.2){circle(c,x,y,1.3);c.fillStyle=gold;c.fill()}
     c.restore()
   }
   if(diam>=.35){
     if(p===active&&diam>7&&!mini&&(time>=1||(drag||paused!==null)&&diam<=Math.max(w,h)*1.5)){
       paint(c,p,x,y,diam,rot,t,Math.max(70,Math.min(820,Math.round(diam*dpr))))
     }else{
       let sprite=i===0?img:picture(p,old?oldRot:0,1.25,Math.min(840,Math.max(410,Math.round(d*dpr))));
       stamp(c,sprite,x,y,diam)
     }
   }
   c.restore();
   locs.push({p,x,y,d:diam});
   if(alpha===0)continue;
   c.save();c.globalAlpha=alpha;
   const tint=i===0?gold:ice;
   guide(c,p,x,y,diam,tint);
   let ly=sy-Math.max(td*.5,11)-g.label*.81;
   if(td<10&&i===0){
     const rr=small?9:13;
     c.setLineDash([3,3]);circle(c,x1,sy,rr);c.strokeStyle=gold;c.lineWidth=1.5;c.stroke();c.setLineDash([]);
     if(td<1.2){c.fillStyle=gold;circle(c,x1,sy,1.2);c.fill()}
     if(h>147&&x1>25&&sy>76){
       const radius=Math.max(10,Math.min(x1-5,d*.177,small?28:48,(sy-rr-(small?15:26)-g.label*1.42)*.5));
       const yy=sy-radius-rr-(small?15:26);
       line(c,x1,yy+radius+16,x1,sy-rr,gold+'95',1.3);
       circle(c,x1,yy,radius+1);c.fillStyle='#0a1932';c.fill();c.strokeStyle=gold+'aa';c.lineWidth=1.3;c.stroke();
       stamp(c,img,x1,yy,radius*1.68);
       text(c,'zoomed in',x1,yy+radius+10,small?11:13,'#ffedc0',false,Math.max(60,2*x1-1));
       locs[0].lens={x:x1,y:yy,d:radius*2};
       ly=yy-radius-g.label*.72;
     }
   }
   if(!mini)label(c,p,x,Math.max(g.label*.64,ly),tint,g,i,p===active);
   c.restore()
 }
 meter(c,pair,g,from?age-turnTime+.76:age,img);
 return locs
}
function prepare(c,w,h){
 const k=Math.min(dpr,2000/Math.max(1,w,h));
 const nw=Math.round(w*k),nh=Math.round(h*k);
 if(c.width!==nw||c.height!==nh){c.width=nw;c.height=nh}
 const ctx=c.getContext('2d');
 ctx.setTransform(k,0,0,k,0,0);ctx.clearRect(0,0,w,h);
 return ctx
}
let pair=null,active=false,previous=null,oldRot=0,started=0,from=null,locs=[],drag=null;
let art,holder,readout,again,only,reveal,seek;
let paused=null,turnTime=1.12,duration=0;
function rewind(){
 paused=null;started=performance.now();dirty=true
}
function seekTo(position,frame){
 if(!active||!Number.isFinite(position))return;
 // Only a resumed turn can supply an origin. Check saved values before use.
 if(frame&&[frame.x,frame.y,frame.d].every(Number.isFinite)&&frame.d>0&&frame.d<=1){
   from={x:sat(frame.x),y:sat(frame.y),d:Math.max(1e-50,frame.d)}
 }
 paused=sat(position);dirty=true;
 const now=performance.now();
 render(now,reduced.matches?1.2:(now-origin)/1000)
}
function init(){
 art=$('scaleArt');holder=$('sharedScale');readout=$('scaleWords');
 again=$('scaleAgain');only=$('focusOne');reveal=$('revealScale');seek=$('turnSeek');
 function solo(){
   active=false;drag=null;paused=null;holder.hidden=true;$('space').classList.remove('paired');dirty=true;
   reveal.hidden=!pair;
   if(pair)reveal.querySelector('span').textContent='See both'
 }
 function clear(){
   pair=null;previous=null;locs=[];solo();
 }
 only.onclick=()=>{solo();Bookmark.save();reveal.focus({preventScroll:true})};
 reveal.onclick=()=>{
   if(pair)start(previous,current,null,oldRot);
   Bookmark.save();if(active)only.focus({preventScroll:true})
 };
 again.onclick=()=>{
   rewind();Bookmark.save()
 };
 seek.onpointerdown=seek.oninput=()=>{
   if(touring)stopSound();
   seekTo(Number(seek.value)/100)
 };
 seek.onpointerup=seek.onchange=()=>Bookmark.save();
 art.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;
   drag={x:e.clientX,y:e.clientY,start:angle,moved:false};
   art.setPointerCapture(e.pointerId);
 });
 art.addEventListener('pointermove',e=>{
   if(!drag||!art.hasPointerCapture(e.pointerId))return;
   let dx=e.clientX-drag.x;
   if(Math.abs(dx)+Math.abs(e.clientY-drag.y)>6){
     drag.moved=true;
     const a=drag.start+dx*4.1/Math.max(95,D);
     if(Math.floor(a*1.8)!==Math.floor(angle*1.8))tick(1.03+Math.abs(Math.sin(angle))*.5);
     angle=a;lastDrag=performance.now();dirty=true
   }
 });
 art.addEventListener('pointerup',e=>{
   if(!drag)return;
   if(!drag.moved){
     const box=art.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top;
     const hits=v=>!v.outside&&Math.hypot(x-v.x,y-v.y)<Math.max(27,v.d*.51);
     const target=locs.find(v=>hits(v)||v.lens&&hits(v.lens));
     if(target&&target.p!==current)go(target.p.i);
     else if(target)openDetail();
     else again.onclick()
   }
   drag=null
 });
 art.onpointercancel=art.onlostpointercapture=()=>{drag=null};
 art.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openDetail()}};
 Scale.clear=clear;clear()
}
function capture(){
 let v,box;
 if(active&&locs.length){
   v=locs.find(q=>q.p===current);
   box=art.getBoundingClientRect()
 }
 if(v&&!v.outside&&v.x>=0&&v.x<=box.width){
   const captured=v.d<1&&v.lens?v.lens:v;
   return {x:captured.x+box.left,y:captured.y+box.top,d:captured.d}
 }
 box=$('space').getBoundingClientRect();
 return {x:box.left+box.width/2,y:box.top+box.height/2,d:box.width}
}
function start(old,next,original,rotation){
 if(!old||!next||!old.size||!next.size||old===next){Scale.clear();return}
 pair=makePair(old,next);previous=old;oldRot=rotation;
 active=true;holder.hidden=false;locs=[];
 $('space').classList.add('paired');readout.innerHTML=pair.caption;
 only.querySelector('span').textContent='Just '+next.short;
 art.setAttribute('aria-label','Look closer at '+next.name);
 const box=art.getBoundingClientRect();
 const side=Math.max(1,Math.min(box.width,box.height));
 const width=original?Math.min(.94,original.d/side):.79;
 const marginX=width*side*.5/Math.max(1,box.width),marginY=width*side*.5/Math.max(1,box.height);
 from={
   x:original?clamp((original.x-box.left)/Math.max(1,box.width),marginX,1-marginX):.5,
   y:original?clamp((original.y-box.top)/Math.max(1,box.height),marginY,1-marginY):.5,
   d:width>0?width:.79
 };
 turnTime=1.14+Math.min(1.25,Math.log10(pair.r)*.135);
 duration=turnTime+.17+countTime(pair.r);
 drag=null;rewind();
 again.hidden=reduced.matches;
 Worlds.init(old.id).then(()=>dirty=true);
 render(started,1.25)
}
function render(ts,t){
 if(!active)return;
 const w=art.clientWidth,h=art.clientHeight;
 if(!w||!h)return;
 const c=prepare(art,w,h),g=geometry(w,h,pair.r);
 const progress=paused??(reduced.matches?1:sat((ts-started)/(1000*duration)));
 const age=duration*progress;
 const value=Math.round(progress*400)/4;
 if(Number(seek.value)!==value||seek.style.getPropertyValue('--played')!==value+'%'){
   seek.value=value;seek.style.setProperty('--played',value+'%');
   seek.setAttribute('aria-valuetext',Math.round(value)+'% of page turn')
 }
 again.hidden=reduced.matches;
 const opts={from,previous,active:current,rot:angle,oldRot,t,turnTime};
 locs=diagram(c,pair,g,age,opts)
}
function drawStatic(c,a,b){
 const pair=makePair(a,b),w=c.clientWidth,h=c.clientHeight;
 if(w&&h)diagram(prepare(c,w,h),pair,geometry(w,h,pair.r,true),9,{mini:true})
}
return {diagram,get position(){return paused},get turnFrame(){return from},seekTo,get active(){return active},get previous(){return previous},capture,start,init,render,drawStatic,makePair,describe,geometry,number};
})();
