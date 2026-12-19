import {worlds} from './worlds.js'
import {pages,routes as universe,rewards} from './campaign.js'
import {iconPlanet,iconGear,clipPreview} from './ink.js'
import {sprite,prepareArt} from './atlas.js'
const $=id=>document.getElementById(id)
let routes,gear,awards
export function useWorld(r,g,a){routes=r;gear=g;awards=a}
const slot=key=>universe.flat()[routes.flat().indexOf(key)]||key
const coords={launch:[9,53],storm:[25,24],orbit:[26,68],twins:[43,47],spill:[59,23],fold:[60,67],belt:[76,46],queen:[92,49]}
const landmarks={meadow:'meadow',wood:'wood',ford:'ford',tilt:'wizard',abbey:'arch',marsh:'marsh',pass:'pass',keep:'fortress'}
const knightMap={meadow:[8,48],wood:[24,21],ford:[25,69],tilt:[41,44],abbey:[56,21],marsh:[57,69],pass:[71,47],keep:[89,43]}
const tallMap={meadow:[41,10],wood:[18,25],ford:[80,25],tilt:[42,41],abbey:[18,55],marsh:[80,55],pass:[43,72],keep:[39,89]}
const fieldMap={depot:[8,46],quarry:[24,19],dunes:[24,66],foundry:[40,46],canal:[56,19],crossing:[56,66],front:[72,46],fort:[89,44]}
const tallField={depot:[44,10],quarry:[17,22],dunes:[82,22],foundry:[43,40],canal:[17,53],crossing:[82,53],front:[46,71],fort:[35,89]}
const scoutStops={depot:[5,21],quarry:[14,14],dunes:[14.6,75],foundry:[35.5,23],canal:[46,14],crossing:[46.6,75],front:[67.5,23],fort:[78,18]}
function coord(key,portrait){
 if(landmarks[key])return (portrait?tallMap:knightMap)[key]
 if(fieldMap[key])return (portrait?tallField:fieldMap)[key]
 key=slot(key)
 if(!portrait)return coords[key]
 return {launch:[48,11],storm:[19,25],orbit:[79,25],twins:[43,42],spill:[19,57],fold:[79,57],belt:[51,74],queen:[33,90]}[key]
}
// A pencilled field map. Each route has two tread marks following the same
// quadratic curve. Draw the stamps perpendicular to its tangent.
function tankRoad(canvas,book,portrait){
 const w=1000,h=portrait?1130:400,scale=portrait?1.9:1
 canvas.width=w*2;canvas.height=h*2
 const ctx=canvas.getContext('2d')
 ctx.scale(2,2);ctx.lineCap='round';ctx.lineJoin='round'
 const point=id=>{const [x,y]=coord(id,portrait);return [x*w/100,y*h/100]}
 function stroke(color,width,dash=[]){
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke()
 }
 // Topographic lines in the margins of the notebook.
 function hill(x,y,r,angle){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(r,r)
  for(let i=0;i<4;i++){
   ctx.beginPath()
   for(let j=0;j<=65;j++){
    const a=Math.PI*j/32,m=(18+i*15)*(1+.16*Math.sin(3*a+.37*i)+.05*Math.sin(6*a))
    ctx.lineTo(Math.cos(a)*m,Math.sin(a)*m*.5)
   }
   stroke('#8d753965',1.45/r*scale)
  }
  ctx.restore()
 }
 // A sight and the arc of a practice bank shot, sketched in blue pen.
 function bank(x,y){
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.rotate(-.11)
  ctx.beginPath();ctx.moveTo(-111,-8);ctx.lineTo(-69,22);ctx.lineTo(-18,0)
  stroke('#144e7ba6',2,[5,5])
  ctx.beginPath();ctx.moveTo(-26,-1);ctx.lineTo(-17,0);ctx.lineTo(-21,8)
  ctx.moveTo(-89,24);ctx.lineTo(-53,24)
  for(let i=0;i<4;i++){ctx.moveTo(-80+i*7,25);ctx.lineTo(-83+i*7,29)}
  stroke('#144e7ba6',2)
  ctx.beginPath();ctx.arc(0,-5,14,0,Math.PI*2);ctx.moveTo(6,-5);ctx.arc(0,-5,6,0,Math.PI*2)
  ctx.moveTo(0,-12);ctx.lineTo(0,-24);ctx.moveTo(0,3);ctx.lineTo(0,15)
  ctx.moveTo(-8,-5);ctx.lineTo(-19,-5);ctx.moveTo(8,-5);ctx.lineTo(19,-5)
  stroke('#bb433790',2);ctx.restore()
 }
 if(portrait){
  hill(124,80,1.25,-.48);hill(818,886,1.9,.27);bank(920,60)
 }else{
  hill(65,340,1,-.4);hill(392,45,.95,.12);hill(895,352,.88,-.22);bank(456,357)
 }
 const [cx,cy]=point('canal')
 ctx.beginPath();ctx.moveTo(cx,cy)
 if(portrait)ctx.bezierCurveTo(4,655,224,839,-3,936)
 else ctx.bezierCurveTo(685,52,702,108,818,-4)
 stroke('#247cb880',scale*14);stroke('#b1deec',scale*10);stroke('#fefdf5',scale*2,[16,11,3,8])
 for(let i=0;i<routes.length-1;i++)for(const a of routes[i])for(const b of routes[i+1]){
  const [x,y]=point(a),[u,v]=point(b)
  const used=book.path[i]===a&&book.path[i+1]===b
  const open=book.path[i]===a&&!book.path[i+1]&&(book.stage==='map'||book.board?.node===b)
  const chosen=open&&book.choice===b
  const length=Math.hypot(u-x,v-y)
  const bend=(portrait?x>u:y>v)?-.145:.145
  const mx=(u+x)/2-(v-y)*bend,my=(v+y)/2+(u-x)*bend
  ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(mx,my,u,v)
  stroke(used?'#76c68c84':chosen?'#ffd239ab':'#d9c5a168',scale*22)
  const n=Math.ceil(length/(7.4*scale))
  for(let j=0;j<n;j++){
   const t=j/n,k=1-t
   ctx.save();ctx.translate(x*k*k+2*mx*t*k+u*t*t,y*k*k+2*my*t*k+v*t*t)
   ctx.rotate(Math.atan2((my-y)*k+(v-my)*t,(mx-x)*k+(u-mx)*t))
   ctx.scale(scale,scale);ctx.beginPath()
   for(const side of [-1,1]){
    ctx.moveTo(0,side*4);ctx.lineTo(1.4,side*7);ctx.lineTo(0,side*10)
   }
   stroke(used?'#247454':open?'#a73326':'#3b5264a6',3)
   ctx.restore()
  }
 }
}
// Keep signposts and ink trails tied to the same coordinates as the buttons.
function road(canvas,book,portrait){
 const w=1000,h=portrait?1130:400
 canvas.width=2*w;canvas.height=2*h
 const ctx=canvas.getContext('2d')
 ctx.scale(2,2);ctx.lineCap='round';ctx.lineJoin='round'
 const point=k=>{const [x,y]=coord(k,portrait);return [x*w/100,y*h/100]}
 const stroke=(color,width,dash=[])=>{
  ctx.setLineDash(dash);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
 }
 // A little river under River Ford, away from the route and tap targets.
 const [fx,fy]=point('ford')
 ctx.save();ctx.translate(fx,fy);ctx.beginPath();ctx.moveTo(0,0)
 if(portrait)ctx.bezierCurveTo(142,95,90,249,315,205)
 else ctx.bezierCurveTo(-53,113,-153,30,-207,155)
 stroke('#327ea75c',portrait?25:12);stroke('#8ed8f6b0',portrait?21:9);stroke('#fffcf1ea',portrait?5:2,[13,12,3,6])
 ctx.restore()
 // Hill contours, mountain shadows and flocks, drawn in the blank margins.
 const hills=(x,y,s)=>{
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath()
  ctx.moveTo(0,23);ctx.lineTo(24,-6);ctx.lineTo(48,20)
  ctx.moveTo(32,1);ctx.lineTo(59,-31);ctx.lineTo(89,14)
  ctx.moveTo(80,0);ctx.lineTo(92,-10);ctx.lineTo(118,21)
  ctx.moveTo(47,-16);ctx.lineTo(53,-12);ctx.lineTo(60,-17);ctx.lineTo(63,-13);ctx.lineTo(68,-16)
  for(let j=0;j<7;j++){ctx.moveTo(59+j*3.5,-25+j*5.25);ctx.lineTo(53+j*2.6,-20+j*5.25)}
  ctx.moveTo(-5,23);ctx.quadraticCurveTo(40,16,58,23);ctx.quadraticCurveTo(93,7,123,20)
  stroke('#40557865',1.9);ctx.restore()
 }
 const flock=(x,y,s)=>{
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath()
  for(const [a,b] of [[0,0],[30,-12],[48,6]]){
   ctx.moveTo(a-10,b-4);ctx.quadraticCurveTo(a-4,b-6,a,b)
   ctx.quadraticCurveTo(a+2,b-8,a+10,b-9)
  }
  stroke('#1d426a83',2.2);ctx.restore()
 }
 if(portrait){hills(61,99,1.1);flock(808,115,1.4);flock(99,881,1.55);hills(742,880,1.5)}
 else{hills(352,48,.79);flock(713,46,.91);flock(394,343,.76);hills(721,351,1.08)}
 let seed=1635
 const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 for(let i=0;i<61;i++){
  const x=rand()*w,y=rand()*h
  if(Object.keys(landmarks).some(k=>{const [u,v]=point(k);return Math.hypot(x-u,y-v)<(portrait?130:84)}))continue
  ctx.save();ctx.translate(x,y);if(portrait)ctx.scale(1.6,1.6)
  ctx.beginPath();ctx.moveTo(-7,-4);ctx.lineTo(-3,0);ctx.lineTo(-3,-7);ctx.moveTo(1,0);ctx.lineTo(5,-4)
  stroke('#59803372',1.6);ctx.restore()
 }
 // Winding roads. Open forks share the same red breadcrumb trail.
 for(let i=0;i<routes.length-1;i++)for(const a of routes[i])for(const b of routes[i+1]){
  const [x,y]=point(a),[u,v]=point(b)
  const used=book.path[i]===a&&book.path[i+1]===b
  const next=book.path[i]===a&&!book.path[i+1]&&(book.stage==='map'||book.board?.node===b)
  const selected=next&&b===book.choice
  const bow=(i%2===0?1:-1)*(portrait?55:27)
  ctx.beginPath();ctx.moveTo(x,y)
  ctx.bezierCurveTo(x+(u-x)*.41-bow*.55,y+(v-y)*.12+bow,u-(u-x)*.38+bow*.65,v-(v-y)*.06-bow,u,v)
  const size=portrait?1.67:1
  stroke(used?'#3075538c':selected?'#b5402cc9':'#c58b4775',size*12)
  stroke(used?'#cee7ae':selected?'#ffdc65':'#f9e7b7',size*9)
  stroke(used?'#26664a':next?'#aa352d':'#77563dd4',size*2.65,[size*4,size*6.4])
 }
}
function illustrate(canvas,name,fallback){
 const paint=()=>{
  canvas.width=canvas.height=480
  const ctx=canvas.getContext('2d')
  ctx.imageSmoothingQuality='high'
  if(sprite(ctx,name,240,240,460))return true
  fallback()
  return false
 }
 if(!paint())prepareArt(routes[0][0]==='meadow'?'knights':'tanks').then(()=>{if(canvas.isConnected)paint()})
}
const supplyFor=node=>awards.find(a=>a[0]===node)?.[3]
const sketch='<svg class="tracks" aria-hidden="true" viewBox="0 0 1000 600" preserveAspectRatio="none">'
function tracks(book,portrait){
 let lines=''
 const pt=k=>{const [x,y]=coord(k,portrait);return [x*10,y*6]}
 for(let i=0;i<routes.length-1;i++){
  for(const a of routes[i])for(const b of routes[i+1]){
    const [x,y]=pt(a),[u,v]=pt(b)
    const selected=book.path[i]===a&&book.path[i+1]===b
    const next=book.path[i]===a&&!book.path[i+1]&&(!book.board||book.board.node===b)
    const code=portrait?'Q'+((x+u)/2+53)+' '+((y+v)/2-8):'Q'+((x+u)/2+12)+' '+((y+v)/2+(v<y?-70:64))
    lines+='<path class="'+(selected?'inked':next?'next':'')+'" d="M'+x+' '+y+code+' '+u+' '+v+'"/>'
  }
 }
 return sketch+lines+'</svg>'
}
function margins(portrait){
 let seed=37
 const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 let html='<div class="doodles" aria-hidden="true">'
 for(let i=0;i<109;i++){
  const x=2+rand()*96,y=4+rand()*89
  if(Object.keys(coords).some(k=>{const [a,b]=coord(k,portrait);return Math.hypot((x-a)*(portrait?.53:1),(y-b)*(portrait?1:.52))<8}))continue
  html+='<i style="left:'+x+'%;top:'+y+'%;rotate:'+Math.floor(rand()*58-29)+'deg">'+(i%7===0?'☆':i%4===0?'+':'·')+'</i>'
 }
 return html+'</div>'
}
export function showAtlas(book,album,selected,actions){
 const {mapAction,select,classic,collection}=actions
 const a=$('atlas'),foot=$('underMap'),len=book.path.length
 const portrait=matchMedia('(max-aspect-ratio: 4/5)').matches
 const riding=book.world==='knights',driving=book.world==='tanks',land=riding||driving
 const refocus=land&&a.contains(document.activeElement)?document.activeElement?.dataset.key:null
 const busy=book.stage!=='map'
 const target=busy?book.board.node:book.choice
 const key=selected||target
 const data=pages[key],at=routes.findIndex(r=>r.includes(key))
 $('mapSub').textContent=book.stage==='complete'?'Complete':(book.hard?'Expert ':'Page ')+(routes.findIndex(r=>r.includes(target))+1)+(book.hard?'/6':' of 6')
 const fork=!busy&&routes[len]?.length>1
 let html=land?'<canvas class="roadmap" aria-hidden="true"></canvas>':margins(portrait)+tracks(book,portrait)
 for(const [i,group] of routes.entries())for(const id of group){
   const [x,y]=coord(id,portrait),available=i===len&&!busy
   const passed=book.path.includes(id),here=id===target
   const status=passed?'cleared':available?'open':here?'open':'ahead'
   const item=land?supplyFor(id):null
   const prize=item?', reward '+gear[item][0]:''
   const note=driving&&item&&fork&&available?'<small>'+(book.items.includes(item)?'✓ ':'+ ')+gear[item][0]+'</small>':''
   const stamp=passed?'<b>✓</b>':driving?'<b>'+(i+1)+'</b>':''
   html+='<button data-slot="'+slot(id)+'" data-key="'+id+'" aria-pressed="'+(key===id)+'" aria-label="Page '+(i+1)+', '+pages[id].title+', '+status+prize+'" class="world '+status+(here?' current':'')+(key===id?' chosen':'')+(slot(id)==='queen'?' boss':'')+'" style="left:'+x+'%;top:'+y+'%"><canvas aria-hidden="true"></canvas><span>'+pages[id].title+note+'</span>'+stamp+'</button>'
 }
 const [x,y]=coord(target,portrait)
 let sx=Math.max(portrait?7:1,x-(portrait?16:(slot(target)==='orbit'||slot(target)==='fold')?9:5))
 let sy=Math.max(portrait?5:2,y-(portrait?7:(slot(target)==='orbit'||slot(target)==='fold')?12:21))
 if(riding){
  sx=portrait?(x<21?x+17:x-18):Math.max(5,x-(y<30?9:target==='keep'?11:7))
  sy=portrait?Math.max(8,y-4):Math.max(10,y-(y<30?6:target==='keep'?22:19))
 }
 if(driving){
  if(portrait){
   sx=x<21?x+17:x-18
   sy=y<13?8:y
  }else [sx,sy]=scoutStops[target]
 }
 html+='<canvas id="scout" style="left:'+sx+'%;top:'+sy+'%" aria-hidden="true"></canvas>'
 if(!portrait&&!land)html+='<div class="memo">'+(book.hard?'Expert':worlds[book.world].title+' • 0'+(Object.keys(worlds).indexOf(book.world)+1))+'</div>'
 a.innerHTML=html
 if(land)(driving?tankRoad:road)(a.querySelector('.roadmap'),book,portrait)
 for(const el of a.querySelectorAll('[data-key]')){
   const img=el.querySelector('canvas'),id=el.dataset.key
   if(land)illustrate(img,driving?'tank-'+id:landmarks[id],()=>iconPlanet(img,id))
   else iconPlanet(img,id)
   el.onclick=()=>select(el.dataset.key)
   if(id===refocus)el.focus({preventScroll:true})
 }
 const scout=$('scout')
 if(land)illustrate(scout,driving?'redScout':'red',()=>iconPlanet(scout,'jet',book.world))
 else iconPlanet(scout,'jet',book.world,book.race)
 const labels={map:book.piece?'Place cutout':len?'Start battle':'Start campaign',paste:'Continue',play:'Continue',lost:'Retry page',won:'Cut & paste',cut:'Continue',reward:'Pick supply',complete:'See results'}
 if(riding&&book.piece)labels.map='Plant banner'
 if(driving&&book.piece)labels.map='Place plate'
 let desc=data.detail
 if(key===target){
  if(book.stage==='play')desc='Turn '+book.board.turn+' • '+book.board.hits[0]+' to '+book.board.hits[1]+' • '+(book.board.team?'CPU turn':book.board.stage==='shoot'?'Your shot':book.world==='knights'?'Your charge':'Your move')
  if(book.stage==='lost')desc='Your supplies and setup are safe. Try this page again.'
  if(book.stage==='reward')desc='Pick a supply to take to the next battle.'
  if(book.stage==='cut'||book.stage==='won'){
   if(driving)desc='Take a steel plate to the next page. Bank the bomb off it before it folds.'
   else desc=book.world==='space'?'Carry one asteroid and its tunnels to the next page.':'Carry one '+worlds[book.world].cover+' to the next page.'
  }
  if(book.stage==='complete')desc='All six pages cleared. Expert mode unlocked!'
  if(book.stage==='paste')desc=riding?'Choose one of the two banner spots.':driving?'Rotate the steel plate and preview a bank before taping it down.':'Position your cutout before the next flick.'
 }
 const preview=key!==target
 const prize=land&&(preview||!busy)?supplyFor(key):null
 let title=preview?'Page '+(at+1)+' • '+data.title:(fork?'Pick a route • ':'')+data.title
 if(prize){
  const name=gear[prize][0]
  const owned=book.items.includes(prize)
  const verb=owned?'Equipped ':book.path.includes(key)?'':at===routes.length-1?'Win ':album.stickers.includes(key)?'Find ':'Unlock '
  title=data.title+' <em class="rewardHint">· '+verb+name+'</em>'
  if(fork&&!preview)desc='Pick a route. '+desc
 }
 foot.innerHTML='<div class="extras"><button id="classic">Classic</button><button id="album">'+(driving?'Decals':'Stickers')+' <i>'+album.stickers.length+'/8</i></button></div>'+
  (book.items.length?'<button id="mapSupplies" aria-label="View equipped supplies"></button>':'')+
  '<div class="mapBlurb" role="status"><b>'+title+'</b><span>'+desc+'</span></div>'+
  '<div class="startWrap">'+(book.piece&&['map','paste'].includes(book.stage)&&!preview?'<canvas id="piece" aria-label="Your cutout"></canvas>':'')+
  '<button id="mapsGo" class="bigbtn">'+(preview?'Back to route':labels[book.stage])+'</button></div>'
 if($('piece'))clipPreview($('piece'),book.piece)
 $('mapsGo').onclick=preview?()=>select(target):mapAction
 $('classic').onclick=classic;$('album').onclick=collection
}
export function gearCard(id,active=false,detail=true){
 return '<button class="equip'+(active?' selected':'')+'" data-gear="'+id+'"><canvas aria-hidden="true"></canvas><strong>'+gear[id][0]+'</strong>'+(detail?'<span>'+gear[id][1]+'</span>':'')+'</button>'
}
export function drawGear(el,fn){
 for(const btn of el.querySelectorAll('[data-gear]')){
  const id=btn.dataset.gear,canvas=btn.querySelector('canvas')
  if(routes[0][0]==='depot'){
   illustrate(canvas,'tankSupply-'+id,()=>iconGear(canvas,id))
  }else if(routes[0][0]==='meadow'){
   const node=awards.find(row=>row[3]===id)[0]
   const label=btn.classList.contains('sticker')?landmarks[node]:'supply-'+id
   illustrate(canvas,label,()=>iconPlanet(canvas,node))
  }else iconGear(canvas,id)
  if(fn)btn.onclick=()=>fn(btn.dataset.gear)
 }
}
export function showRewards(book,onPick){
 $('headnote').querySelector('h1').textContent='Pencil case'
 $('mapSub').textContent='Page '+book.path.length+' cleared • Pick one'
 $('atlas').innerHTML='<div class="gearChoice">'+rewards(book).map(id=>gearCard(id)).join('')+'</div>'
 drawGear($('atlas'),onPick)
 if(book.world==='tanks'){
  const earned=supplyFor(book.board.node)
  const card=$('atlas').querySelector('[data-gear="'+earned+'"]')
  if(card)card.classList.add('decalPrize')
 }
 $('underMap').innerHTML='<div class="gearFoot"><b>Equipped '+book.items.length+'/3</b><span>'+(book.items.length?book.items.map(id=>gear[id][0]).join('  •  '):'Your supplies last for this campaign.')+'</span></div><button class="outlined" id="skipGear">Skip</button>'
 $('skipGear').onclick=()=>onPick(null)
}
export function showAlbum(book,album,done){
 const driving=book.world==='tanks',land=driving||book.world==='knights'
 $('headnote').querySelector('h1').textContent=driving?'Decal book':'Sticker book'
 $('mapSub').textContent=album.stickers.length+' of 8 • Permanent'
 $('atlas').innerHTML='<div class="collection">'+awards.map(([key,title,what,id])=>'<button data-gear="'+id+'" class="sticker '+(album.stickers.includes(key)?'earned':'locked')+'"><canvas aria-hidden="true"></canvas><strong>'+title+'</strong></button>').join('')+'</div>'
 $('underMap').innerHTML='<div class="gearFoot" role="status"><b id="albumName">Choose a sticker</b><span id="albumHint">Each one unlocks a starting supply for future campaigns.</span></div><button class="outlined" id="return">Back</button>'
 $('return').onclick=done
 if(land){
  if(driving)$('albumName').textContent='Choose a decal'
  $('albumHint').textContent=driving?'Win a page to unlock its starting supply. Beat the Citadel for gold treads.':'Win a page to earn its seal. Replay the other routes to collect all eight.'
  for(const el of $('atlas').querySelectorAll('.sticker')){
   el.setAttribute('aria-label',el.textContent+(el.classList.contains('earned')?', earned':', locked'))
   el.setAttribute('aria-pressed','false')
  }
 }
 drawGear($('atlas'),id=>{
   const [key,name,how]=awards.find(a=>a[3]===id)
   $('albumName').textContent=name+' • '+gear[id][0]
   const earned=album.stickers.includes(key)
   if(driving&&key==='fort')$('albumHint').textContent=earned?'Expert unlocked! Your gold treads are a victory decal.':'Defeat the Iron Citadel to unlock Expert and earn this victory decal.'
   else if(!land&&id==='eraser'&&earned)$('albumHint').textContent=book.items.includes(id)?'Equipped! Tap the eraser before you move.':'Choose the eraser as a starter next campaign.'
   else $('albumHint').textContent=earned?'Unlocked! '+gear[id][1]:how+(land?' '+gear[id][1]:'')
   if(land)for(const el of $('atlas').querySelectorAll('.sticker'))el.setAttribute('aria-pressed',el.dataset.gear===id)
 })
}
