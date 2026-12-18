import {worlds} from './worlds.js'
import {pages,routes as universe,rewards} from './campaign.js'
import {iconPlanet,iconGear,clipPreview} from './ink.js'
const $=id=>document.getElementById(id)
let routes,gear,awards
export function useWorld(r,g,a){routes=r;gear=g;awards=a}
const slot=key=>universe.flat()[routes.flat().indexOf(key)]||key
const coords={launch:[9,53],storm:[25,24],orbit:[26,73],twins:[43,47],spill:[59,23],fold:[60,72],belt:[76,46],queen:[92,49]}
function coord(key,portrait){
 key=slot(key)
 if(!portrait)return coords[key]
 return {launch:[48,11],storm:[19,25],orbit:[79,25],twins:[43,42],spill:[19,57],fold:[79,57],belt:[51,74],queen:[33,90]}[key]
}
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
 const pending=['play','paste','lost'].includes(book.stage)
 const busy=book.stage!=='map'
 const target=busy?book.board.node:book.choice
 const key=selected||target
 const data=pages[key],at=routes.findIndex(r=>r.includes(key))
 $('mapSub').textContent=book.stage==='complete'?'Complete':(book.hard?'Expert ':'Page ')+(routes.findIndex(r=>r.includes(target))+1)+(book.hard?'/6':' of 6')
 let html=margins(portrait)+tracks(book,portrait)
 for(const [i,group] of routes.entries())for(const id of group){
   const [x,y]=coord(id,portrait),available=i===len&&!busy
   const passed=book.path.includes(id),here=id===target
   const status=passed?'cleared':available?'open':here?'open':'ahead'
   html+='<button data-slot="'+slot(id)+'" data-key="'+id+'" aria-pressed="'+(key===id)+'" aria-label="Page '+(i+1)+', '+pages[id].title+', '+status+'" class="world '+status+(here?' current':'')+(key===id?' chosen':'')+(slot(id)==='queen'?' boss':'')+'" style="left:'+x+'%;top:'+y+'%"><canvas aria-hidden="true"></canvas><span>'+pages[id].title+'</span>'+(passed?'<b>✓</b>':'')+'</button>'
 }
 const [x,y]=coord(target,portrait)
 html+='<canvas id="scout" style="left:'+Math.max(portrait?7:1,x-(portrait?16:(slot(target)==='orbit'||slot(target)==='fold')?9:5))+'%;top:'+Math.max(portrait?5:2,y-(portrait?7:(slot(target)==='orbit'||slot(target)==='fold')?12:21))+'%" aria-hidden="true"></canvas>'
 if(!portrait)html+='<div class="memo">'+(book.hard?'Expert':worlds[book.world].title+' • 0'+(Object.keys(worlds).indexOf(book.world)+1))+'</div>'
 a.innerHTML=html
 for(const el of a.querySelectorAll('[data-key]')){
   iconPlanet(el.querySelector('canvas'),el.dataset.key)
   el.onclick=()=>select(el.dataset.key)
 }
 iconPlanet($('scout'),'jet',book.world,book.race)
 const labels={map:book.piece?'Place cutout':len?'Start battle':'Start campaign',paste:'Continue',play:'Continue',lost:'Retry page',won:'Cut & paste',cut:'Continue',reward:'Pick supply',complete:'See results'}
 let desc=data.detail
 if(key===target){
  if(book.stage==='play')desc='Turn '+book.board.turn+' • '+book.board.hits[0]+' to '+book.board.hits[1]+' • '+(book.board.team?'CPU turn':book.board.stage==='shoot'?'Your shot':book.world==='knights'?'Your charge':'Your move')
  if(book.stage==='lost')desc='Your supplies and setup are safe. Try this page again.'
  if(book.stage==='reward')desc='Pick a supply to take to the next battle.'
  if(book.stage==='cut'||book.stage==='won')desc=book.world==='space'?'Carry one asteroid and its tunnels to the next page.':'Carry one '+worlds[book.world].cover+' to the next page.'
  if(book.stage==='complete')desc='All six pages cleared. Expert mode unlocked!'
  if(book.stage==='paste')desc='Position your cutout before the next flick.'
 }
 const preview=key!==target
 const title=preview?'Page '+(at+1)+' • '+data.title:(!busy&&routes[len]?.length>1?'Pick a route • ':'')+data.title
 foot.innerHTML='<div class="extras"><button id="classic">Classic</button><button id="album">Stickers <i>'+album.stickers.length+'/8</i></button></div>'+
  '<div class="mapBlurb"><b>'+title+'</b><span>'+desc+'</span></div>'+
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
  iconGear(btn.querySelector('canvas'),btn.dataset.gear)
  btn.onclick=()=>fn(btn.dataset.gear)
 }
}
export function showRewards(book,onPick){
 $('headnote').querySelector('h1').textContent='Pencil case'
 $('mapSub').textContent='Page '+book.path.length+' cleared • Pick one'
 $('atlas').innerHTML='<div class="gearChoice">'+rewards(book).map(id=>gearCard(id)).join('')+'</div>'
 drawGear($('atlas'),onPick)
 $('underMap').innerHTML='<div class="gearFoot"><b>Equipped '+book.items.length+'/3</b><span>'+(book.items.length?book.items.map(id=>gear[id][0]).join('  •  '):'Your supplies last for this campaign.')+'</span></div><button class="outlined" id="skipGear">Skip</button>'
 $('skipGear').onclick=()=>onPick(null)
}
export function showAlbum(book,album,done){
 $('headnote').querySelector('h1').textContent='Sticker book'
 $('mapSub').textContent=album.stickers.length+' of 8 • Permanent'
 $('atlas').innerHTML='<div class="collection">'+awards.map(([key,title,what,id])=>'<button data-gear="'+id+'" class="sticker '+(album.stickers.includes(key)?'earned':'locked')+'"><canvas aria-hidden="true"></canvas><strong>'+title+'</strong></button>').join('')+'</div>'
 $('underMap').innerHTML='<div class="gearFoot" role="status"><b id="albumName">Choose a sticker</b><span id="albumHint">Each one unlocks a starting supply for future campaigns.</span></div><button class="outlined" id="return">Back</button>'
 $('return').onclick=done
 drawGear($('atlas'),id=>{
   const [key,name,how]=awards.find(a=>a[3]===id)
   $('albumName').textContent=name+' • '+gear[id][0]
   $('albumHint').textContent=album.stickers.includes(key)?'Unlocked! '+gear[id][1]:how
 })
}
