import {examples,lesson} from './lessons.js'
import {blastScene} from './blast.js'
import {sound,toggleAudio,enableAudio,ding,scratch,effect,stopEffects} from './audio.js'
import {worlds,fleets,suppliesFor,awardsFor,isKnight,isTank,isLand,raceOf,setFleet,landLoadout} from './worlds.js'
import {pages,routeFor,awards as prizes,gear as tools,createBoard,tape,findSpot,legal,cut,newBook,profiles,starters,unlock,forecast,phenomena} from './campaign.js'
import {useWorld,showAtlas,showRewards,showAlbum,drawGear,gearCard} from './map.js'
import {fresh,W,H,bases,simulate,apply,advance,addShip,cpuAction,canBuild,d,fleet,pos,clamp,maxTurns,name} from './physics.js'
import {render,helpSketch,iconPlanet,outcomeEffects} from './ink.js'

const $=id=>document.getElementById(id)
const canvas=$('art'), dialog=$('dialog')
$('binding').innerHTML='<b></b>'.repeat(22)
const ROOT='realsparks.siege.space.v1'
const copy=o=>JSON.parse(JSON.stringify(o))
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
let STORE,entry,classic,book,album,s,chapter,mode,gear,awards,routes
let view='map',selectedNode=null,saveError=false
function loadNotebook(id){
 chapter=Object.hasOwn(worlds,id)?id:'space'
 mode=worlds[chapter]
 STORE=chapter==='space'?ROOT:ROOT+'-'+chapter
 entry=STORE+'-notebook'
 classic=read(STORE)
 if(classic?.ver!==1||!classic.ships||classic.turn>30)classic=null
 if(classic&&!classic.rocks)classic.rocks=fresh().rocks
 if(classic)classic.world=chapter
 const old=read(entry)
 book=old?.book?.v===2?old.book:newBook(false,chapter)
 book.world=chapter
 if(!Object.hasOwn(fleets,book.race))book.race='human'
 album=old?.album||profiles()
 s=book.board||classic||fresh()
 gear=suppliesFor(chapter,tools);awards=awardsFor(chapter,prizes)
 routes=routeFor(book);useWorld(routes,gear,awards)
 $('page').setAttribute('aria-label','Scribble Siege, '+mode.title)
 $('field').setAttribute('aria-label',mode.title+' battlefield')
 canvas.setAttribute('aria-label','Drag from a '+mode.unit+' to aim. Use arrow keys to aim and Enter to flick. Press H for help.')
 $('steps').dataset.sheet=mode.title+' • Final sheet'
 $('move').lastChild.textContent=chapter==='knights'?' Charge':' Move'
 $('shoot').hidden=chapter==='knights'
 $('build').textContent=chapter==='knights'?'Rally':'+ Build'
}
// The campaign always opens on Space. Each Classic board has its own save.
loadNotebook('space')
function persist(){
 if(chapter!=='space')return
 try{localStorage.setItem(entry,JSON.stringify({book,album}));saveError=false}
 catch{saveError=true}
 if($('unsaved'))$('unsaved').hidden=!saveError
}
function save(){
 if(s.node){book.board=s;persist()}
 else{
  classic=s
  try{localStorage.setItem(STORE,JSON.stringify(s))}catch{$('unsaved').hidden=false}
 }
}
const ui={fly:null,preview:null,selected:null,hover:null,review:0,fx:[],reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,buildable:false}
let drag=null,key=null,delay=null,notice=null,redraw=true
const cpu=()=>view==='battle'&&!s.duo&&s.team===1&&s.winner===null
const active=()=>view==='battle'&&!ui.finale&&!ui.edit&&!dialog.open&&!cpu()&&!ui.fly&&!delay&&!ui.review&&s.winner===null
const label=t=>name(s,t)
const owner=t=>s.duo?(t?'Blue':'Red'):(t?'CPU':'Your')
const tone=t=>t?'var(--blue)':'var(--red)'
function soundButton(){
 const txt=sound?'Mute sound':'Enable sound'
 $('sound').title=txt;$('sound').setAttribute('aria-label',txt)
 $('sound').querySelector('use').setAttribute('href','#i-'+(sound?'sound':'mute'))
}
$('sound').onclick=()=>{toggleAudio();soundButton()}
function cancelAim(){ui.selected=null;ui.preview=null;drag=null;key=null;ui.hover=null;redraw=true}
function message(title,details,team=s.team,ms=0){
 notice={title,details,team,until:ms?performance.now()+ms:0};sync()
}
function pause(ms,func){
 delay={until:performance.now()+(ui.reduced?Math.min(ms,630):ms),func}
}
function sync(){
 redraw=true
 if(view!=='battle')return
 $('goal').firstElementChild.textContent=s.guns?'Targets':isKnight(s)?'Castle hits':isTank(s)?'Bunker hits':'Base hits'
 $('goal').lastElementChild.textContent=s.guns?'Guns + eye':'First to 3'
 toolbar()
 const done=s.winner!==null,move=s.stage==='move',side=s.team,hum=active()
 $('page').classList.toggle('graph',s.graph)
 for(let t=0;t<2;t++){
   $('player'+t).textContent=label(t)
   const row=$('dots'+t)
   row.setAttribute('aria-label',s.hits[t]+' '+mode.base+(s.hits[t]===1?' hit':' hits'))
   Array.from(row.children).forEach((el,i)=>el.classList.toggle('on',i<s.hits[t]))
 }
 $('steps').classList.toggle('done',done)
 for(const step of ['move','shoot'])$(step).classList.toggle('live',s.stage===step&&!ui.review)
 $('turn').textContent='Turn '+s.turn+' / '+maxTurns
 ui.buildable=canBuild(s)&&hum
 $('build').hidden=!ui.buildable
 const replay=$('last')
 replay.hidden=!done&&!ui.review&&(!hum||s.turn<=1)
 replay.querySelector('span').textContent=ui.finale?'Skip':done?'Results':ui.review?'Back to play':'Last turn'
 replay.title=replay.querySelector('span').textContent
 replay.setAttribute('aria-label',ui.finale?'Skip explosion':replay.title)
 const lack=!fleet(s).length
 let headline=cpu()?(move?'CPU is moving':'CPU is aiming'):s.duo?owner(side)+(move?' to move':' to shoot'):(move?'Your turn':'Your shot')
 let hint=cpu()?'Watch the blue ship.':move?'Drag a '+(side?'blue':'red')+' ship forward and release.':'Flick the same ship toward the enemy base.'
 let color=side
 if(ui.selected!==null&&move&&hum){headline='Ship selected';hint='Tap where to move, or drag to aim.'}
 if(lack&&!done&&!cpu()){headline='Build a ship';hint='Tap your base to launch a replacement.'}
 if(isKnight(s)){
   headline=cpu()?'CPU charge':s.duo?owner(side)+' to charge':'Your charge'
   hint=cpu()?'Watch the blue knights.':lack?'Rally a rider at your castle.':s.captive?'Flick to charge. Touch the cage to free a rider.':'Ride into the enemy castle. Stars grant armor.'
   if(lack&&!cpu())headline='Rally a rider'
 }else if(isTank(s)){
   const p=pos(s,s.locked??ui.selected)
   if(cpu())hint='Watch the blue tanks.'
   else if(lack){headline='Build a tank';hint='Tap your bunker to choose light or heavy.'}
   else if(p){
    const heavy=p.kind==='heavy'
    headline=heavy?'Heavy tank':'Light tank'
    hint=move?(heavy?'Short drive. Survives one extra hit.':'Long drive. One hit can destroy it.'):(heavy?'Fire through a weak wall into the bunker.':'Fire at the bunker or break a wall.')
   }else hint='Drag a tank. Heavy shells pierce cover.'
 }
 if(done){headline=winnerText();hint='Open Results to play again.';color=s.winner}
 if(s.guns&&hum&&!done&&!lack)hint=s.guns.some(Boolean)?'Hit both purple cannons first.':'The eye is open. Hit it to win!'
 const gravity=forecast(s)
 if(gravity?.kind==='gravity'&&hum&&!lack&&!notice){
  hint=gravity.warn?'Safe for now. Leave the center before it opens.':'Ride the rim for a boost. Avoid the black center.'
 }
 if(ui.review){
   const recorded=s.events.filter(e=>e.turn===ui.review)
   color=recorded[0].team
   headline=owner(color)+' last turn'
   if(cpu()||s.duo||color===1)headline=label(color)+' • Turn '+ui.review
   hint=recorded.at(-1).body
 }
 if(notice&&!ui.review){headline=notice.title;hint=notice.details;color=notice.team}
 if(ui.finale){
   headline=ui.finale.boss?mode.boss+' down!':s.node?'Page '+s.page+' cleared!':winnerText()
   hint=ui.finale.boss?'All six pages cleared.':s.node?'Get your scissors ready.':isLand(s)?'Stronghold destroyed!':'Mothership destroyed!'
 }
 if(hum&&ui.preview?.fallAt>=0){headline=move?'Ship lost on this path!':'Shot lost on this path!';hint='Aim wide to skim the rim.'}
 else if(hum&&ui.preview?.sling>=0){headline='Slingshot!';hint='Gravity adds range to this path.'}
 $('action').textContent=headline;$('action').style.color=color===2?'var(--ink)':tone(color)
 $('hint').textContent=hint
}
function playFlick(sim){
 cancelAim();notice=null
 const duration=ui.reduced?45:sim.fallAt>=0?945:sim.sling>=0?780:sim.shooting?clamp(sim.path.length*1.55,180,600):clamp(190+sim.path.length*2.3,250,520)
 ui.fly={sim,at:0,time:performance.now(),duration,chip:false,jump:sim.path.findIndex(p=>p.jump)}
 effect(isKnight(s)?'hooves':isTank(s)?(sim.shooting?'shell':'engine'):sim.shooting?(s.team?'blueLaser':'redLaser'):(s.team?'blueJet':'redJet'))
 sync()
}
function resolve(sim,now){
 ui.fly=null
 const team=s.team
 const event=apply(s,sim),hit=sim.hit
 if(s.node&&team===0){
  if(sim.loot.length){book.stats.stars++;unlock(book,album,'star')}
  if(sim.cuts.length||sim.rescued||sim.damaged?.length){book.stats.cuts++;unlock(book,album,'tunnel')}
  if(hit?.kind==='ship'&&(!pos(s,hit.id)||pos(s,hit.id).foot))book.stats.ships++
  if(['base','gun'].includes(hit?.kind)){
    book.stats.hits++
    if(sim.bounce.length)unlock(book,album,'bank')
  }
 }
 if(hit?.kind==='void'){
   pause(1170,endTurn)
   message(sim.shooting?'Shot swallowed!':'Ship swallowed!',sim.shooting?'A wider shot can bend around it.':'Even armor can’t save a ship in the core.',team)
   return
 }
 if(sim.charge){
   if(s.winner===team&&(team===0||s.duo))return endTurn()
   if(hit||sim.loot.length||sim.rescued)ui.fx.push({...sim.end,type:'hit',team,time:now})
   if(sim.rescued||sim.loot.length||hit)effect(sim.rescued?'horn':hit?'clang':'star')
   const title=sim.rescued?'Rescue!':event.startsWith('White-out')?'White-out!':hit?.kind==='base'?'Castle hit!':hit?'Clash!':sim.loot.length?'Armor up!':'Charge'
   pause(hit||sim.rescued||sim.loot.length?1160:420,endTurn);message(title,event,team)
   return
 }
 if(!sim.shooting){
   if(sim.loot.length){
     effect('star')
     ui.fx.push({...sim.end,type:'hit',team,time:now})
     notice={title:'Armor up!',details:cpu()?'The blue '+mode.unit+' can block one hit.':'Flick this '+mode.unit+' again to shoot.',team,until:now+1300}
   }else if(sim.sling>=0){
     notice={title:'Slingshot!',details:cpu()?'The blue ship gained speed.':'Aim wide to curve your shot.',team,until:now+1400}
   }else if(!isTank(s))effect('coast')
   save();sync();return
 }
 // Commit victory on the winning hit, even if the page is closed during the blast.
 if(s.winner===team&&(team===0||s.duo)){endTurn();return}
 if(hit){
   ui.fx.push({...sim.end,type:'hit',team,time:now})
   const shield=hit.kind==='guard'||(hit.kind==='ship'&&pos(s,hit.id))||
     (hit.kind==='base'&&(s.hits[team]===1||event.startsWith('White-out')))
   effect(isTank(s)?'clang':shield?'shield':hit.kind==='gun'||hit.kind==='base'?'breach':'hit')
 }
 let caption=hit?.kind==='base'?['','Shield down!','Base hit!','Final hit!'][s.hits[team]]:hit?'Ship hit!':sim.cuts.length?'Tunnel open!':'Missed!'
 let line=event
 if(hit?.kind==='gun'){caption='Cannon down!';line=s.guns.some(Boolean)?'One cannon left.':'Hit the eye to finish it!'}
 else if(hit?.kind==='guard'){caption='Shielded!';line='Destroy both cannons before shooting the eye.'}
 else if(event.startsWith('White-out')){caption='White-out!';line='One base hit repaired.'}
 else if(hit?.kind==='ship'){
   caption=pos(s,hit.id)?'Armor saved it!':sim.cuts.length?'Through the rock!':'Ship down!'
   line=pos(s,hit.id)?'The next hit will destroy that ship.':'Ship down. Only mothership hits score.'
 }else if(hit?.kind==='base')line=label(team)+' • '+s.hits[team]+' of 3 base hits'
 else if(sim.cuts.length)line='Both sides can fire farther through this gap.'
 if(isTank(s)){
   line=event
   if(hit?.kind==='cover')caption=s.rocks[hit.id].erased?'Wall down!':'Wall hit!'
   else if(hit?.kind==='base'&&!event.startsWith('White-out'))caption='Bunker hit!'
   else if(hit?.kind==='ship')caption=!pos(s,hit.id)?'Tank down!':event.startsWith('Armor')?'Armor saved it!':'Tank hit!'
   else if(sim.damaged.length){caption='Wall down!';line='The shell punched through the sandbags.'}
   for(const i of sim.damaged)ui.fx.push({...s.rocks[i],type:'stone',time:now,team})
 }
 pause(hit?1240:900,endTurn);message(caption,line,team)
}
function endTurn(silent=false){
 const change=advance(s);notice=null
 const next=forecast(s)
 const opening=next?.kind==='gravity'&&(next.warn||next.turns===4)
   ||next?.kind==='portal'&&!next.warn&&next.turns===4
 ui.openAt=opening?performance.now():null
 if(s.node&&s.winner!==null&&book.stage==='play')settlePage()
 save();sync()
 if(silent)return
 if(next?.kind==='gravity'&&next.warn){
   effect(next.turns===2?'seed':'grow')
   message('Black hole forming',next.turns===2?'Two turns to clear the dashed circle.':'The core opens after this turn.',1,1440)
 }
 if(change){
   if(change.lost){effect('sink');ui.fx.push(...change.lost.map(p=>({...p,time:performance.now(),type:'sink',team:p.team,race:raceOf(s,p.team)})))}
   ui.fx.push(...outcomeEffects(change,performance.now()))
   effect(isKnight(s)?'horn':isTank(s)?'shell':change.kind==='guns'?'breach':change.kind==='meteor'?'rockfall':change.kind==='milk'?'splash':change.kind==='gravity'?'gravity':'anomaly')
   message(phenomena[change.kind][0],change.text,1,1550)
 }
 if(s.winner!==null){
  if(celebrate())return startBlast()
  if(s.winner===2)ding(330,440,.36)
  else {ding(375,242,.42);ding(242,158,.45,'sine',.07,.3)}
  results()
 }
}
// The recap and Replay blast share a visual timeline. Neither can award another win.
const celebrate=()=>s.winner===0||(s.duo&&s.winner===1)
function startBlast(){
 if(!celebrate())return
 resetMotion();showBattle()
 ui.finale=blastScene(s,ui.reduced)
 stepBlast(performance.now())
 sync()
}
function finishBlast(){
 if(!ui.finale)return
 if(ui.finale.elapsed<ui.finale.length)stopEffects()
 ui.finale=null;sync();results()
}
function stepBlast(now){
 const f=ui.finale
 if(document.hidden){f.last=null;return}
 if(f.last!=null)f.elapsed+=clamp(now-f.last,0,145)
 f.last=now
 while(f.next<f.cues.length&&f.cues[f.next][0]<=f.elapsed)effect(f.cues[f.next++][1])
 if(f.elapsed>=f.length)return finishBlast()
 redraw=true
}
document.addEventListener('visibilitychange',()=>{if(ui.finale)ui.finale.last=null})
function build(kind){
 const p=addShip(s,kind)
 if(!p)return
 cancelAim();effect(isKnight(s)?'horn':isTank(s)?'engine':'build')
 pause(1000,endTurn);message(isKnight(s)?'Remounted!':isTank(s)?'Tank built!':'Ship built!',p)
}
function cpuStep(){
 if(!cpu())return
 const next=cpuAction(s)
 if(next.build){build(next.kind);return}
 const sim=simulate(s,next)
 ui.selected=next.id;ui.preview=sim
 pause(550,()=>playFlick(sim));sync()
}
function frame(t){
 if(view==='lab'&&!dialog.open)animateLab(t)
 if(view==='battle'&&!dialog.open&&!ui.edit){
  if(ui.finale)stepBlast(t)
  if(notice?.until&&notice.until<t){notice=null;sync()}
  if(delay&&delay.until<=t){let f=delay.func;delay=null;f()}
  if(!ui.fly&&!delay&&cpu())pause(s.stage==='move'?730:500,cpuStep)
  if(ui.fly){
   const f=ui.fly,sim=f.sim
   const a=clamp((t-f.time)/f.duration,0,1)
   f.at=Math.floor((sim.shooting||sim.fallAt>=0?a:1-(1-a)**2)*(sim.path.length-1))
   if(sim.cuts.length&&!f.chip&&f.at>=sim.cuts[0].index){
    effect('drill');f.chip=true
    ui.fx.push({...sim.cuts[0],time:t,type:'stone',team:s.team})
   }
   if(!f.swallowed&&sim.fallAt>=0&&f.at>=sim.fallAt){effect('sink');f.swallowed=true}
   if(!f.slung&&sim.sling>=0&&f.at>=sim.sling&&sim.fallAt<0){effect('sling');f.slung=true}
   if(!f.banked&&sim.bounce.length&&f.at>=sim.bounce[0]){effect('bank');f.banked=true}
   if(!f.warped&&f.jump>=0&&f.at>=f.jump){
     effect('warp');f.warped=true
     if(!ui.reduced&&forecast(s)?.kind==='portal')ui.fx.push({type:'warp',time:t,entry:sim.path[f.jump-1],exit:sim.path[f.jump]})
   }
   if(a>=1)resolve(sim,t)
  }
  if(ui.fx.length)ui.fx=ui.fx.filter(f=>t-f.time<(f.type==='meteor'?1150:730))
 }
 if(view==='battle'&&(redraw||(!dialog.open&&!ui.edit&&(ui.fly||ui.fx.length||(!ui.reduced&&s.winner===null&&t-lastPaint>=40))))){
   render(canvas,s,ui,t);lastPaint=t;redraw=false
 }
 requestAnimationFrame(frame)
}
let lastPaint=0
// Pointer capture allows a long flick to finish beyond the edge of the paper.
function world(e){
 const rect=canvas.getBoundingClientRect()
 const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height
 return rect.width<rect.height?{x:(1-y)*W,y:x*H}:{x:x*W,y:y*H}
}
function nearest(a){
 const allowed=s.stage==='shoot'?[pos(s,s.locked)]:fleet(s)
 return allowed.filter(Boolean).sort((p,q)=>d(p,a)-d(q,a)).find(p=>d(a,p)<55)
}
function predict(p,start,to){
 const len=d(start,to)
 if(len<10)return null
 let angle=Math.atan2(to.y-start.y,to.x-start.x)
 if(Math.abs(Math.sin(angle))<.047)angle=Math.cos(angle)>0?0:Math.PI
 return simulate(s,{id:p.i,angle,range:len})
}
canvas.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary)return
 if(view==='lab'){
   if(!lab.manual||lab.done||lab.ui.fly)return
   e.preventDefault();canvas.setPointerCapture(e.pointerId)
   lab.drag=e.pointerId;aimLab(e);return
 }
 if(drag||view!=='battle')return
 if(ui.edit){editPoint(e,true);return}
 if(ui.review){review();return}
 if(!active())return
 e.preventDefault();document.activeElement?.blur?.();enableAudio();key=null;ui.preview=null;notice=null
 const a=world(e), p=nearest(a)
 if(!p&&canBuild(s)&&d(a,bases[s.team])<85){confirmBuild();return}
 const current=s.stage==='shoot'?s.locked:ui.selected
 if(!p&&current===null){
  message('Start on a '+mode.unit,fleet(s).length?'Drag a '+(s.team?'blue':'red')+' '+mode.unit+' to aim.':'Tap your '+mode.base+' to bring in help.',s.team,1550);return
 }
 const actual=p||pos(s,current)
 if(!actual)return
 drag={pid:e.pointerId,p:actual,start:p?a:actual,was:ui.selected,tap:!p}
 ui.selected=actual.i
 canvas.setPointerCapture(e.pointerId)
 if(!p)ui.preview=predict(actual,actual,a)
 sync()
})
canvas.addEventListener('pointermove',e=>{
 if(view==='lab'){if(lab.drag===e.pointerId)aimLab(e);return}
 if(ui.edit){if(ui.edit.drag===e.pointerId)editPoint(e);return}
 if(!active())return
 const a=world(e)
 if(drag&&e.pointerId===drag.pid){
   const prev=ui.preview
   ui.preview=predict(drag.p,drag.start,a)
   if((prev?.sling>=0)!==(ui.preview?.sling>=0)||(prev?.fallAt>=0)!==(ui.preview?.fallAt>=0))sync()
   redraw=true
 }else if(e.pointerType==='mouse'&&!drag){
  const hit=nearest(a);ui.hover=hit?.i
  canvas.style.cursor=hit?'grab':ui.selected!==null||s.locked!==null?'crosshair':ui.buildable&&d(a,bases[s.team])<88?'pointer':'default'
  redraw=true
 }
})
canvas.addEventListener('pointerup',e=>{
 if(view==='lab'){
   if(lab.drag===e.pointerId){
     lab.drag=null
     if(aimLab(e))lab.launch(lab.time)
     else lab.aimed=false
   }
   return
 }
 if(ui.edit){if(ui.edit.drag===e.pointerId){editPoint(e);ui.edit.drag=null;persist()}return}
 if(!drag||e.pointerId!==drag.pid)return
 const old=drag;drag=null
 if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId)
 if(!active())return
 const a=world(e),sim=predict(old.p,old.start,a)
 if(sim)playFlick(sim)
 else{
  if(s.stage==='move'&&old.was===old.p.i)ui.selected=null
  ui.preview=null
  sync()
 }
})
canvas.addEventListener('pointercancel',()=>{if(view==='lab'){lab.drag=null;lab.aimed=false;return}cancelAim();sync()})
canvas.addEventListener('pointerleave',()=>{ui.hover=null;redraw=true})
$('build').onclick=()=>{if(active()&&canBuild(s))confirmBuild()}
function review(){
 if(ui.finale)return finishBlast()
 if(ui.review){ui.review=0;sync();return}
 if(s.winner!==null){results();return}
 if(!active()||s.turn<=1)return
 cancelAim();notice=null;ui.review=s.turn-1;sync()
}
$('last').onclick=review
function keyboardAim(){
 const id=s.stage==='shoot'?s.locked:ui.selected??fleet(s)[Math.min(1,fleet(s).length-1)]?.i
 if(id===undefined)return null
 ui.selected=id
 if(!key||key.id!==id)key={id,angle:s.team?Math.PI:0,range:178}
 return key
}
window.addEventListener('keydown',e=>{
 if(dialog.open)return
 if(view==='lab'){
   if(e.key==='Escape'){showMap();return}
   if(e.target.closest('button'))return
   if(!lab.manual||lab.done){
    if(['ArrowLeft','ArrowRight'].includes(e.key))openLab(lab.index+(e.key==='ArrowLeft'?-1:1))
    if(e.key==='Enter')openLab(lab.index,true)
   }else{
    const a=lab.target
    if(e.key==='Enter'){if(!e.repeat)lab.launch(lab.time);return}
    if(e.key.startsWith('Arrow')){
      e.preventDefault()
      const dir=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0
      lab.aim(a.angle+dir*(e.shiftKey?.017:.07),a.range+(dir?0:e.key==='ArrowUp'?15:-15))
    }
   }
   return
 }
 if(view!=='battle'){if(e.key==='Escape'&&view==='album')leaveAlbum();return}
 if(ui.finale){if(e.key==='Escape'||e.key.toLowerCase()==='r')finishBlast();return}
 if(ui.edit){if(!e.target.closest('button'))editKeys(e);return}
 if(e.key==='Escape'){if(ui.review){review();return}if(ui.selected!==null||drag||key){cancelAim();sync()}else menu();return}
 if(e.key.toLowerCase()==='h'){help();return}
 if(e.key.toLowerCase()==='b'&&canBuild(s)&&active()){confirmBuild();return}
 if(e.key.toLowerCase()==='r'){review();return}
 if(!active()||e.target.closest('button')||(!['Enter',' ','ArrowLeft','ArrowRight','ArrowDown','ArrowUp','1','2','3','4','5','6'].includes(e.key)))return
 e.preventDefault();enableAudio()
 if(s.stage==='move'&&['1','2','3','4','5','6'].includes(e.key))ui.selected=fleet(s)[Number(e.key)-1]?.i??null
 const a=keyboardAim()
 if(!a)return
 const theta=(e.shiftKey?1:4)*Math.PI/180
 if(e.key==='ArrowLeft')a.angle-=theta
 if(e.key==='ArrowRight')a.angle+=theta
 if(e.key==='ArrowUp')a.range=clamp(a.range+18,20,310)
 if(e.key==='ArrowDown')a.range=clamp(a.range-18,20,310)
 const sim=simulate(s,a)
 if(e.key==='Enter'||e.key===' '){if(!e.repeat)playFlick(sim)}
 else{ui.preview=sim;message(isKnight(s)?'Charge':s.stage==='move'?'Move':'Shoot','Left and right aim. Press Enter to flick.')}
})
let pausedAt=0
function open(title,html,handlers={}){
 dialog.dataset.kind='standard'
 if(!dialog.open){
  if(ui.finale)ui.finale.last=null
  if(!cpu())cancelAim()
  pausedAt=performance.now()
 }
 $('title').textContent=title
 $('contents').innerHTML=html
 // Standard dialogs share actions, but only wire those present in this variant.
 for(const button of $('contents').querySelectorAll('button[id]')){
  if(typeof handlers[button.id]==='function')button.onclick=handlers[button.id]
 }
 if(!dialog.open)dialog.showModal()
 if($('contents').querySelector('.helpRow'))dialog.dataset.kind='help'
 else if($('contents').querySelector('#sheet'))dialog.dataset.kind='sheet'
 else if($('contents').querySelector('.gearChoice'))dialog.dataset.kind='choice'
 dialog.scrollTop=0
 $('close').focus({preventScroll:true})
 redraw=true
}
function close(){dialog.close()}
$('close').onclick=close
dialog.addEventListener('close',()=>{
 const dt=performance.now()-pausedAt
 if(ui.fly)ui.fly.time+=dt
 if(delay)delay.until+=dt
 if(notice?.until)notice.until+=dt
 document.activeElement?.blur?.()
 sync()
})
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}})
function choice(id,title,cls='alt'){return '<button id="'+id+'" class="'+cls+'">'+title+'</button>'}
function row(...buttons){return '<div class="line">'+buttons.join('')+'</div>'}
const go=(id,title)=>row(choice(id,title,'primary'))
function help(classicOnly=false,ruleSet=chapter){
 if(view==='lab'){
   const info=phenomena[lab.kind]
   return open(info[0],'<p><b>'+pages[lab.node].title+'.</b> '+info[1]+'</p><p>Choose Try it. Drag from the circled ship or tap a destination. The protractor shows the full shot. Practice leaves your saved game alone.</p>'+go('ok','Got it'),{ok:close})
 }
 if(classicOnly!==true&&view!=='battle')return campaignHelp()
 classicOnly=classicOnly===true
 const last=s.stronghold&&!classicOnly?'Win within 30 turns.':'A lead wins at turn 30.'
 const lines=ruleSet==='knights'?[
 ['move','One flick','Charge into the other castle. Three hits win. '+last],
 ['shoot','Dismount','Hit a rival to unseat them. Score and you walk home too.'],
 ['armor','Stars','Armor stops one hit or lets you score twice before walking home.'],
 ['base','Rescue','Ride into the cage to gain a knight. Riders remount at home. Rally spends a turn to remount one now.']
 ]:ruleSet==='tanks'?[
 ['move','Drive','Flick a tank to move, then flick it again to fire. Light tanks travel farther.'],
 ['shoot','Heavy tanks','Take two hits. Their longer shots can pass through one weak wall.'],
 ['armor','Cover','Shells break sandbags. Double walls take two hits. Stars absorb one hit.'],
 ['base','Bunker','Three hits win. '+last+' Tap your bunker to spend a turn replacing a tank.']
 ]:[
 ['move','Move','Drag a ship toward its destination, or tap the ship, then the spot. Bank off rocks and edges.'],
 ['shoot','Shoot','Flick the same ship again. Shots lose range drilling tunnels. Both sides can use them.'],
 ['base',!classicOnly&&s.guns?'Destroy both cannons':'Hit the other base',!classicOnly&&s.guns?'Hit the eye after both cannons fall. Evade marked lanes. Win in 30 turns.':'The shield counts as hit one. Three hits win. A lead wins at turn 30.'],
 ['armor','Protect your ships','Stars block one hit. Tap your base before moving to spend a turn replacing a ship.']
 ]
 open('How to play',lines.map(([sk,b,desc])=>'<div class="helpRow"><canvas id="sk'+sk+'" aria-hidden="true"></canvas><p><b>'+b+'.</b> '+desc+'</p></div>').join('')+
 row(choice('keys','Keyboard'),choice('ok','Got it','primary')),{ok:close,keys:()=>open('Keyboard','<p>Number keys pick a '+worlds[ruleSet].unit+'. Left and right aim. Hold Shift for fine aim. Up and down set distance. Enter flicks. B brings in help. R reviews.</p><p>On a cutout page, use the arrows to select or position a '+mode.cover+'. R rotates. Enter confirms.</p>'+go('back','Back'),{back:()=>help(classicOnly)})})
 for(const [sk] of lines)helpSketch($('sk'+sk),sk,ruleSet,book.race)
}
function start(duo,starter=0,graph=s.graph){
 resetMotion();showBattle()
 cancelAim();ui.fly=null;delay=null;ui.review=0;ui.fx=[];notice=null
 s=fresh(duo,starter,graph);landLoadout(s,chapter);setFleet(s,book.race,duo?book.race:'human');save();close();sync();enableAudio();scratch(.24,1300,.2)
}
function classicMenu(){
 // Stage settings locally. Previewing another ruleset must never change a campaign or replace a save.
 let pick=chapter==='space'&&view==='map'?read(ROOT+'-last-classic')||'space':chapter
 if(!Object.hasOwn(worlds,pick))pick='space'
 let previous,duo,graph
 const opt=(id,txt)=>choice(id,txt,'option')
 function setOptions(){
  for(const [id,on] of Object.entries({solo:!duo,duo,lined:!graph,squares:graph}))$(id).setAttribute('aria-pressed',on)
  for(const key of Object.keys(worlds))$('play-'+key).setAttribute('aria-pressed',pick===key)
 }
 function select(id,first=false){
  pick=id
  previous=pick===chapter?classic:read(ROOT+(pick==='space'?'':'-'+pick))
  if(!previous?.ships||previous.ver!==1||previous.turn>30)previous=null
  if(first){
   duo=previous?.duo||false;graph=previous?.graph||false
  }
  const done=previous&&previous.winner!==null
  $('continue').hidden=!previous
  $('continue').textContent=done?'View sheet':'Continue'
  $('newInfo').textContent=previous&&!done&&(previous.turn>1||previous.stage==='shoot')?
    worlds[pick].title+' • Turn '+previous.turn+'. A new round replaces this save.':
    pick==='knights'?'One charge per turn. Hit the castle three times.':
    pick==='tanks'?'Drive, then fire. Hit the bunker three times.':
    fleets[book.race][0]+' • Move, then shoot. Three base hits win.'
  setOptions()
 }
 function enter(resume){
  if(resume&&!previous)return
  resetMotion()
  if(chapter!==pick){persist();loadNotebook(pick)}
  try{localStorage.setItem(ROOT+'-last-classic',JSON.stringify(pick))}catch{}
  if(resume){
   if(!classic)classic=previous
   s=classic;s.world=pick;if(!s.rocks)s.rocks=fresh().rocks
   showBattle();sync()
  }else start(duo,0,graph)
 }
 open('Classic',
  '<div id="classicOpts">'+row(...Object.entries(worlds).map(([k,w])=>opt('play-'+k,w.title)))+
  '<p class="kicker">Players</p>'+row(opt('solo','Vs CPU'),opt('duo','2 players'))+
  '<p class="kicker">Paper</p>'+row(opt('lined','Ruled'),opt('squares','Graph'))+
  '<p id="newInfo" role="status"></p>'+
  go('restart','Start new round')+row(choice('continue','Continue'),choice('guideBtn','How to play'))+'</div>',
  {solo:()=>{duo=false;setOptions()},duo:()=>{duo=true;setOptions()},lined:()=>{graph=false;setOptions()},squares:()=>{graph=true;setOptions()},
   restart:()=>enter(false),continue:()=>enter(true),guideBtn:()=>help(true,pick)})
 for(const k of Object.keys(worlds))$('play-'+k).onclick=()=>select(k)
 select(pick,true)
}
$('help').onclick=help;$('menu').onclick=menu
function confirmBuild(){
 if(!canBuild(s))return
 const make=kind=>{close();enableAudio();build(kind)}
 if(isKnight(s))return open('Rally a knight?','<p>Use this turn to remount one walking knight at your castle.</p>'+row(choice('cancel','Cancel'),choice('rally','Rally','primary')),{cancel:close,rally:()=>make()})
 if(isTank(s))return open('Build a tank','<p>Spend this turn to replace a tank.</p><p><b>Light</b> drives farther and takes one hit.</p><p><b>Heavy</b> drives less, takes two hits and can fire through one weak wall.</p>'+row(choice('light','Light','primary'),choice('heavy','Heavy','primary'))+row(choice('cancel','Cancel')),{cancel:close,light:()=>make('light'),heavy:()=>make('heavy')})
 open('Build a ship?','<p>Bring a new ship onto the page near your base. This uses your whole turn.</p>'+row(choice('cancel','Cancel'),choice('confirm','Build ship','primary')),{cancel:close,confirm:()=>{close();enableAudio();build()}})
}
function winnerText(){return s.winner===2?'A tie!':s.winner===0&&!s.duo?'You win!':label(s.winner)+' wins!'}
function results(){
 if(s.node)return pageResults()
 const tied=s.winner===2,cap=!s.hits.includes(3)
 const summary=tied?'No one pulled ahead in 30 turns. Replay on a fresh sheet.':(cap?'Ahead at the 30-turn limit.':'Third '+mode.base+' hit on turn '+s.turn+'.')
 open(winnerText(),'<p class="big"><span class="red">'+label(0)+' '+s.hits[0]+'</span> &nbsp; <span class="blue">'+s.hits[1]+' '+label(1)+'</span></p><p>'+summary+'</p>'+
 row(choice('again',tied?'Replay round':'Rematch','primary'),...(celebrate()?[choice('replayBlast','Replay blast')]:[]))+row(choice('switch','Swap first turn'),choice('view','View sheet'))+
 row(choice('export','Save this sheet'),choice('settings','Game menu')),
 {replayBlast:startBlast,again:()=>start(s.duo,s.starter),switch:()=>start(s.duo,1-s.starter),view:close,settings:menu,export:exportSheet})
}
let lastObjectUrl
function exportSheet(){
 const page=document.createElement('canvas');page.width=2400;page.height=1620
 const g=page.getContext('2d');g.scale(2,2)
 g.fillStyle='#fffdf5';g.fillRect(0,0,1200,810)
 g.fillStyle='#c2dbeb'
 for(let y=125;y<=705;y+=580/15)g.fillRect(0,y,1200,1.2)
 if(s.graph)for(let x=20;x<1200;x+=580/15)g.fillRect(x,125,1,580)
 g.drawImage($('logo'),28,4,175,117)
 g.font='700 52px Caveat';g.textAlign='right'
 g.fillStyle='#d33635';g.fillText(label(0)+'  '+s.hits[0],875,75)
 g.fillStyle='#225bbc';g.fillText(s.hits[1]+'  '+label(1),1150,75)
 const layer=document.createElement('canvas')
 layer.getBoundingClientRect=()=>({width:1200,height:580})
 render(layer,s,{...ui,finale:null,fly:null,review:0,hover:null,preview:null,selected:null,buildable:false,fx:[],edit:null,reduced:true},performance.now())
 g.drawImage(layer,0,125,1200,580)
 g.fillStyle='#172846';g.textAlign='left';g.fillText(s.winner===null?'Battle in progress':winnerText(),33,773)
 g.textAlign='right';g.font='700 30px Caveat';g.fillText((s.node?pages[s.node].title:mode.title)+'   •   Turn '+s.turn+'    /    Real Sparks',1166,767)
 const png=page.toDataURL('image/png')
 open('Your sheet','<img id="sheet" alt="Scribble Siege match drawing"><small>You can also save the picture by holding it on a phone or right-clicking on a computer.</small>'+row(choice('goBack','Back'),'<a class="primary" id="download">Download PNG</a>'),{goBack:s.winner===null?menu:results})
 $('sheet').src=png
 $('download').download='Scribble-Siege-'+s.hits[0]+'-'+s.hits[1]+'.png'
 const link=$('download')
 link.href=png
 page.toBlob(blob=>{
   if(!blob||!link.isConnected)return
   if(lastObjectUrl)URL.revokeObjectURL(lastObjectUrl)
   lastObjectUrl=URL.createObjectURL(blob)
   link.href=lastObjectUrl
 },'image/png')
}
window.addEventListener('resize',()=>{redraw=true;if(drag){cancelAim();sync()}})
document.fonts.ready.then(()=>{redraw=true})

// The current spread, the last Classic round and the permanent sticker book have separate saves.
function resetMotion(){
 if(ui.finale)stopEffects()
 if(delay?.func===endTurn){delay=null;endTurn(true)}
 cancelAim();ui.openAt=null;ui.finale=null;ui.edit=null;ui.fly=null;ui.fx=[];ui.review=0;notice=null;delay=null
}
function layout(next){
 if(view==='lab'&&next!=='lab'){
  stopEffects();lab=null
  canvas.setAttribute('aria-label','Drag from a '+mode.unit+' to aim. Use arrow keys to aim and Enter to flick. Press H for help.')
 }
 $('page').classList.remove('lesson')
 $('labBar').hidden=true
 view=next
 const playing=view==='battle'
 $('page').classList.toggle('browsing',!playing)
 $('page').classList.remove('graph')
 $('atlas').hidden=$('underMap').hidden=$('headnote').hidden=!playing?false:true
 $('score').hidden=$('field').hidden=$('hud').hidden=!playing
 $('editBar').hidden=$('toolbar').hidden=true
 $('page').classList.remove('campaign','editing')
 $('page').dataset.view=view
 if(dialog.open)close()
}
function showBattle(){layout('battle');redraw=true}
function refreshMap(){
 if(view==='album'){showAlbum(book,album,leaveAlbum);return}
 if(view==='reward'){showRewards(book,pickGear);return}
 if(view!=='map')return
 $('headnote').querySelector('h1').textContent=mode.title+' campaign'
 $('fleet').textContent='Fleet · '+fleets[book.race][0]+' ▾'
 $('fleet').onclick=fleetPicker
 showAtlas(book,album,selectedNode,{mapAction,select:chooseRoute,classic:classicMenu,collection:collection})
}
function fleetPicker(){
 const locked=['paste','play','lost'].includes(book.stage)
 const options=Object.entries(fleets).map(([key,[name,desc]])=>
  '<button class="fleetCard" data-race="'+key+'" aria-pressed="'+(book.race===key)+'"><canvas aria-hidden="true"></canvas><span><b>'+name+'</b>'+desc+'</span></button>').join('')
 open('Choose a fleet','<p>'+(locked?'Your current battle keeps its fleet. Pick one for the next page and new Classic rounds.':'Choose for your next battle. In two-player Classic, both pilots use this fleet.')+'</p><div id="fleetList">'+options+'</div>')
 for(const b of $('fleetList').querySelectorAll('button')){
  const race=b.dataset.race
  iconPlanet(b.firstElementChild,'jet','space',race)
  b.onclick=()=>{book.race=race;persist();close();refreshMap();effect('redJet')}
 }
}
function showMap(){
 resetMotion();persist();selectedNode=null
 if(chapter!=='space')loadNotebook('space')
 layout('map');refreshMap()
}
function chooseRoute(key){
 const options=routes[book.path.length]
 if(book.stage==='map'&&options?.includes(key)){
  book.choice=key;selectedNode=null
  persist();ding(390,520)
 }else selectedNode=key
 refreshMap()
}
function mapAction(){
 scratch(.22,1180,.19)
 if(book.stage==='complete'){s=book.board;pageResults();return}
 if(book.stage==='reward')return rewardScreen()
 if(book.stage==='lost')return retry()
 if(book.stage==='cut'||book.stage==='won')return cutScreen()
 if(book.stage==='play'){s=book.board;resetMotion();showBattle();sync();return}
 if(book.stage==='paste'){s=book.board;pasteScreen();return}
 if(!book.path.length&&starters(album).length&&!book.starter)return starterPicker()
 beginPage()
}
function beginPage(){
 s=createBoard(fresh(false,0,book.path.length===2||book.choice==='fold'),book)
 book.board=s
 if(book.piece){book.place=findSpot(s,book.piece);if(book.place)return pasteScreen()}
 launch()
}
function launch(){
 resetMotion();showBattle()
 book.stage='play';book.start=copy(s);book.piece=null;book.place=null;book.board=s
 save()
 if(s.page>1)message(book.earned.includes('pasted')?'Cut & paste!':pages[s.node].title,pages[s.node].detail,0,2600)
 else sync()
}
function settlePage(){
 if(s.winner!==0){book.stage='lost';return}
 book.path.push(s.node)
 album.best=Math.max(album.best,book.path.length)
 for(const [i,id] of [[1,'first'],[3,'third'],[5,'fifth'],[6,'boss']])if(book.path.length===i)unlock(book,album,id)
 if(book.path.length===6){book.stage='complete';album.runs++}
 else book.stage='won'
}
function retry(){
 resetMotion();showBattle()
 book.stage='play';book.stats.retries++;s=copy(book.start);book.board=s;save();sync()
}
function openNew(hard=false){
 const startOver=()=>{
   book=newBook(hard,chapter,book.race);persist();showMap()
 }
 if(book.stage==='complete'||(!book.path.length&&book.stage==='map'))return startOver()
 open('Start over?', '<p>This replaces your current campaign, including its cutout and supplies. Your stickers and unlocked starting supplies stay.</p>'+row(choice('keep','Keep playing'),choice('reset','Start over','primary')),{keep:close,reset:startOver})
}
let previousView='map'
function collection(){
 previousView=view
 layout('album');refreshMap()
}
function leaveAlbum(){layout(previousView==='reward'?'reward':'map');refreshMap()}
function pageResults(){
 const win=s.winner===0,final=book.stage==='complete'
 const sticker=book.earned.map(k=>awards.find(r=>r[0]===k)?.[1]).join(' • ')
 const ranks='<div class="resultNums"><span class="red">You '+s.hits[0]+'</span><span>'+s.turn+' turns</span><span class="blue">'+label(1)+' '+s.hits[1]+'</span></div>'
 let html=ranks
 if(final){
   const a=book.stats
   html+='<p class="finish">'+(book.hard?'Expert campaign complete':'Six pages cleared')+' • '+a.retries+' retries<br>'+a.cuts+(isKnight(s)?' rescues':isTank(s)?' wall strikes':' drilling shots')+' • '+a.pastes+' cutouts taped<br>'+a.ships+(isKnight(s)?' unseated':isTank(s)?' tanks down':' ships down')+' • '+a.stars+' stars caught</p><p>'+(book.hard?'Expert victory!':'Expert mode unlocked!')+' Stickers unlock starting supplies for future campaigns. The pencil case resets.</p>'
   html+=row(choice('expert','Play Expert','primary'),choice('replayBlast','Replay blast'))+row(choice('again','New campaign'),choice('albumEnd','Stickers'))
 }else{
   html+='<p>'+(win?(isLand(s)?'Take a '+mode.cover+' to the next page. Pick a new supply, too.':'Take an asteroid with its tunnels to the next page. You’ll also get a new supply.'):s.stronghold?'Land three hits before turn 30 ends. Dodge the marked lanes.':s.guns?'Destroy both cannons, then the eye, within 30 turns. Try again with the same setup.':'Your route and supplies are safe. Try this page again.')+'</p>'
   if(sticker)html+='<p class="prizeNote">New stickers • '+sticker+'</p>'
   html+=win?row(choice('next','Cut & paste','primary'),choice('replayBlast','Replay blast')):go('next','Retry page')
 }
 html+=row(choice('inspect','View sheet'),choice('jump','Map'),choice('saveMatch','Save PNG'))
 open(final?mode.boss+' defeated!':win?'Page '+s.page+' cleared!':s.winner===2?'A tie!':isLand(s)?'Battle lost':'Fleet down',html,{
  replayBlast:startBlast,next:win?cutScreen:retry,inspect:()=>{showBattle();sync()},jump:showMap,saveMatch:exportSheet,
  again:()=>openNew(false),expert:()=>openNew(true),albumEnd:()=>{showMap();collection()}
 })
}
function rewardScreen(){
 resetMotion();book.stage='reward';persist();layout('reward');refreshMap()
}
function pickGear(id){
 const accept=(out=null)=>{
   if(out)book.items.splice(book.items.indexOf(out),1)
   if(id){book.items.push(id);if(!album.discovered.includes(id))album.discovered.push(id)}
   book.stage='map';book.choice=routes[book.path.length][0]
   book.board=null;book.start=null;book.earned=[]
   ding(530,700);showMap()
 }
 if(!id||book.items.length<3)return accept()
 open('Swap a supply','<p>Make room for the '+gear[id][0].toLowerCase()+'. Choose a supply to put back.</p><div class="gearChoice">'+book.items.map(i=>gearCard(i)).join('')+'</div>'+row(choice('back','Back')),{back:close})
 drawGear($('contents'),accept)
}
function starterPicker(){
 const ids=starters(album)
 const choose=id=>{book.starter=id||'none';book.items=id?[id]:[];close();beginPage()}
 open('Starting supply','<p>Pick one of your sticker rewards for this campaign.</p><div class="starters">'+ids.map(i=>gearCard(i,false,false)).join('')+'</div>'+row(choice('empty','Play without a supply')),{empty:()=>choose(null)})
 drawGear($('contents'),id=>{
  open(gear[id][0],'<p>'+gear[id][1]+'</p>'+row(choice('back','Back'),choice('equip','Take it','primary')),{back:starterPicker,equip:()=>choose(id)})
 })
}
function toolbar(){
 const edit=ui.edit
 $('page').classList.toggle('campaign',!!s.node)
 $('page').classList.toggle('editing',!!edit)
 $('toolbar').hidden=!s.node
 $('editBar').hidden=!edit;$('hud').hidden=!!edit
 if(!s.node)return
 const bar=$('toolbar'),f=forecast(s)
 let title=edit?({paste:'Place your cutout',cut:'Cut out a '+mode.cover,erase:'Pink eraser'})[edit.mode]:pages[s.node].title
 let note=s.guns?'Watch the cannon lanes':pages[s.node].effects.length?'Next • '+phenomena[pages[s.node].effects[0]][0]:(isLand(s)?'All clear':'Clear sky')
 if(f)note=f.kind==='gravity'?(f.warn?'Opens in '+f.turns+(f.turns===1?' turn':' turns'):'Live • Black hole'):(f.warn?'Soon • ':'Live • ')+f.title
 if(!f&&s.turn>2)note=s.guns?(s.guns.some(Boolean)?'Cannon cooldown':'Eye exposed'):(isLand(s)?'All clear':'Clear sky')
 if(s.winner!==null)note=s.winner===0?'Page cleared':'Battle over'
 bar.innerHTML='<button id="chart">P.'+s.page+' <span>'+title+'</span></button>'+
 (edit?'<b class="editTitle">'+(edit.mode==='paste'?(isLand(s)?'Choose your cover':'Tunnels turn with the rock'):edit.mode==='cut'?'Keep one '+mode.cover:'Remove one '+mode.cover)+'</b>':'<button id="sky" class="'+(f?f.warn?'warning':'live':'')+'">'+note+'</button>')+
 '<button id="kit">Supplies '+s.kit.length+'/3</button>'
 $('chart').onclick=showMap
 $('kit').onclick=supplies
 if($('sky'))$('sky').onclick=()=>weather(f)
 if(edit)editControls()
}
function weather(f){
 let hint=f?f.detail:pages[s.node].detail
 if(f)hint+=(f.warn?' Starts after turn '+(s.turn+f.turns-1)+'.':' '+f.turns+' turns left, including this one.')
 const kinds=pages[s.node].effects
 const extra=!f&&kinds.length?'<p>'+kinds.map(k=>phenomena[k][0]+'. '+phenomena[k][1]).join('<br>')+'</p>':''
 open(f?f.title:pages[s.node].title,'<p>'+hint+'</p>'+extra+go('ok','Back to battle'),{ok:close})
}
function supplies(){
 const list=s.kit.map(id=>'<div class="kitItem">'+gearCard(id,false,false)+'<div>'+gear[id][1]+(s.used.includes(id)?' Used on this page.':'')+'</div></div>').join('')
 const erase=s.rocks.some(r=>!r.erased)&&s.kit.includes('eraser')&&!s.used.includes('eraser')&&s.team===0&&s.stage==='move'&&!ui.edit&&!ui.fly&&!delay&&!ui.review&&s.winner===null
 open('Pencil case',(list||'<p>Win a page to pick a supply. Carry up to three for the rest of this campaign.</p>')+(erase?go('erase','Use pink eraser'):'')+row(choice('ok','Close')),{ok:close,erase:eraseScreen})
 drawGear($('contents'),()=>{})
 for(const b of $('contents').querySelectorAll('.equip'))b.disabled=true
}
function campaignHelp(){
 if(chapter!=='space')return open(mode.title+' campaign',
  '<p><b>Clear six pages.</b> '+(chapter==='knights'?'Charge once per turn. Hit the blue castle three times. Rescue a captive for an extra rider.':'Flick a tank to drive and again to fire. Hit the blue bunker three times. Heavy shots pierce one weak wall.')+'</p><p><b>Cut & paste.</b> Carry a '+mode.cover+' to the next page. Choose your route, watch the forecast and collect supplies.</p>'+
  row(choice('rules','Battle rules'),choice('ok','Got it','primary')),{rules:()=>help(true),ok:close})
 open('Space campaign','<p><b>Clear six pages.</b> Flick a red ship to move, then flick it again to shoot. Hit the blue base three times. Try again as often as you like.</p><p><b>Cut & paste.</b> After a win, choose a rock, rotate it and tape it onto the next page. Both fleets can shoot through its tunnels.</p><p><b>Look ahead.</b> Tap the forecast above the board. Choose your route at the forks. Stickers unlock supplies for your next campaign.</p>'+go('ok','Got it'),{ok:close})
}
function menu(){
 if(view==='lab'){showMap();return}
 if(view==='battle'&&ui.edit){return editMenu()}
 if(view==='battle'&&!s.node){
  open('Classic',go('resume','Resume')+row(choice('single','New round'),choice('homeBtn','Campaign map'))+row(choice('snapshot','Save this sheet'),choice('learn','How to play'))+moreGames(),{resume:close,single:classicMenu,homeBtn:showMap,snapshot:exportSheet,learn:()=>help(true)})
  return
 }
 const inPlay=view==='battle'
 const atMap=view==='map'
 let html=go('resume',inPlay?'Resume':atMap?'Back to map':'Back')+(atMap?'':row(choice('homeBtn','Campaign map')))
 html+=row(choice('single','Classic'),choice('learn','How to play'))
 if(inPlay)html+=row(choice('snapshot','Save this sheet'))
 if(atMap||inPlay)html+=row(choice('fromStart','New campaign'),...(album.runs?[choice('expert','Expert')]:[]))
 html+=moreGames()
 open('Scribble Siege',html,{resume:close,homeBtn:showMap,single:classicMenu,learn:help,snapshot:exportSheet,fromStart:()=>openNew(false),expert:()=>openNew(true)})
}
function moreGames(){return '<small class="studio"><a href="https://games.realsparks.net/" target="_top">← All games</a><a href="https://realsparks.net/" target="_top">Real Sparks</a></small>'}
function editMenu(){
 open('Notebook',go('back','Keep editing')+row(choice('exit','Campaign map')),{back:close,exit:()=>{if(ui.edit.mode==='erase')ui.edit=null;showMap()}})
}

function cutScreen(){
 resetMotion();s=book.board;book.stage='cut'
 const valid=s.rocks.map((_,i)=>i).filter(i=>!s.rocks[i].erased)
 const count=i=>s.cuts.filter(c=>c.rock===i).length
 const best=valid.sort((a,b)=>count(b)-count(a))[0]
 if(best===undefined)return rewardScreen()
 showBattle()
 ui.edit={mode:'cut',index:book.pick??best};persist();sync()
}
function pasteScreen(){
 resetMotion();showBattle();book.stage='paste';s=book.board
 const p=book.place||findSpot(s,book.piece)
 if(!p){book.piece=null;launch();return}
 ui.edit={mode:'paste',p,piece:book.piece,ok:legal(s,book.piece,p)}
 persist();sync()
}
function eraseScreen(){
 close();cancelAim();notice=null
 ui.edit={mode:'erase',index:s.rocks.findIndex(r=>!r.erased)}
 sync()
}
function editControls(){
 const paste=ui.edit.mode==='paste',erase=ui.edit.mode==='erase'
 $('editBar').innerHTML=
 '<div class="sideRow">'+choice('cancelEdit',erase?'Cancel':paste?'Back':'Skip','outlined')+
 choice('rotate',paste?'Rotate 45°':'Next '+mode.cover,'outlined')+'</div>'+
 '<div id="editHint" role="status"></div>'+
 choice('applyEdit',paste?'Tape & play':erase?'Erase '+mode.cover:'Cut it out','bigbtn')
 $('applyEdit').onclick=applyEdit
 $('cancelEdit').onclick=exitEdit
 $('rotate').onclick=rotatePiece
 editHint()
}
function editHint(){
 const e=ui.edit
 let note
 if(e.mode==='paste'){
  e.ok=legal(s,e.piece,e.p)
  book.place=e.p
  note=e.ok?'Drag or tap to position it.':'Overlap. Choose an open spot.'
  $('applyEdit').disabled=!e.ok
 }else{
   note=isLand(s)?'Tap a '+mode.cover+' to select it.':'Tap a rock • '+(s.cuts.some(k=>k.rock===e.index)?'Tunnel inside':'Solid rock')
   if(e.mode==='cut')book.pick=e.index
 }
 $('editHint').textContent=note
 redraw=true
}
function rotatePiece(){
 const e=ui.edit
 if(e.mode==='paste')e.p.angle=(e.p.angle+Math.PI/4)%(Math.PI*2)
 else do{e.index=(e.index+1)%s.rocks.length}while(s.rocks[e.index].erased)
 ding(370,450,.08)
 editHint();persist()
}
function exitEdit(){
 const e=ui.edit
 if(e.mode==='erase'){ui.edit=null;sync();return}
 if(e.mode==='cut'){book.piece=null;book.pick=null;rewardScreen();return}
 if(e.mode==='paste'){book.stage='map';book.board=null;book.place=null;showMap()}
}
function applyEdit(){
 const e=ui.edit
 if(!e)return
 if(e.mode==='cut'){
   book.piece=cut(s,e.index);book.pick=null
   scratch(.11,3200,.54);scratch(.12,2700,.55,.13)
   rewardScreen()
 }else if(e.mode==='paste'){
   if(!tape(s,e.piece,e.p))return
   scratch(.24,1120,.54);ding(197,80,.1,'triangle',.18)
   book.stats.pastes++;unlock(book,album,'pasted')
   launch()
 }else{
   s.rocks[e.index].erased=true;s.used.push('eraser');ui.edit=null
   scratch(.22,960,.54);save();message('Erased!','Take your move.',0,1350)
 }
}
function editPoint(ev,down=false){
 const e=ui.edit
 const p=world(ev)
 ev.preventDefault()
 if(e.mode==='paste'){
   if(down){
    canvas.setPointerCapture(ev.pointerId);e.drag=ev.pointerId
    const inside=d(p,e.p)<e.piece.r+18
    e.dx=inside?e.p.x-p.x:0;e.dy=inside?e.p.y-p.y:0
   }
   const x=p.x+e.dx,y=p.y+e.dy
   const at={x,y,angle:e.p.angle}
   e.p=legal(s,e.piece,at)?at:findSpot(s,e.piece,x,y,at.angle)||e.p
   if(down)scratch(.12,1600,.18)
 }else{
   const touched=s.rocks.map((r,i)=>({i,r,dist:d(r,p)})).filter(o=>!o.r.erased&&o.dist<o.r.r+29).sort((a,b)=>a.dist-b.dist)[0]
   if(touched){e.index=touched.i;ding(420,620,.07)}
 }
 editHint()
 if(down)persist()
}
function editKeys(ev){
 if(ev.key==='Escape')return exitEdit()
 if(ev.key==='Enter')return applyEdit()
 if(ev.key.toLowerCase()==='r')return rotatePiece()
 if(ev.key.indexOf('Arrow')!==0)return
 ev.preventDefault()
 const e=ui.edit
 if(e.mode!=='paste')return rotatePiece()
 let x=ev.key==='ArrowLeft'?-15:ev.key==='ArrowRight'?15:0
 let y=ev.key==='ArrowUp'?-15:ev.key==='ArrowDown'?15:0
 if(canvas.clientWidth<canvas.clientHeight)[x,y]=[-y,x]
 e.p.x=clamp(e.p.x+x,55,1145);e.p.y=clamp(e.p.y+y,55,525)
 editHint();persist()
}
$('home').onclick=()=>{if(view!=='map')showMap();else{selectedNode=null;refreshMap()}}
window.addEventListener('resize',()=>{if(view!=='battle')refreshMap()})
window.addEventListener('pagehide',()=>{
 // Commit a shot that has already landed, even during its result animation.
 if(delay?.func===endTurn){delay=null;endTurn(true)}
 if(ui.edit?.drag!=null)persist()
})
let lab
function openLab(index=0,manual=false,laser=false,loop=false){
 if(view!=='lab'){
  resetMotion();layout('lab')
  $('page').classList.add('lesson')
  $('atlas').hidden=$('underMap').hidden=true
  $('field').hidden=$('toolbar').hidden=$('labBar').hidden=false
  $('toolbar').innerHTML='<button id="labPrev">‹ Prev</button><button id="labWatch">Watch</button><button id="labNext">Next ›</button>'
  $('labPrev').onclick=()=>openLab(lab.index-1)
  $('labNext').onclick=()=>openLab(lab.index+1)
  $('labWatch').onclick=()=>openLab(lab.index)
  $('labTry').onclick=()=>openLab(lab.index,true,lab.laser)
  $('swap').onclick=()=>openLab(lab.index,true,!lab.laser)
  $('labMap').onclick=showMap
 }
 if(!loop)stopEffects()
 canvas.setAttribute('aria-label','Practice board. Choose Try it to aim. Use arrows and Enter, drag from the circled ship or tap a destination.')
 lab=lesson((index+examples.length)%examples.length,manual,laser)
 lab.ui.reduced=ui.reduced;lab.time=0;lab.quiet=loop
 $('headnote').querySelector('h1').textContent=lab.title
 $('mapSub').textContent=(lab.index+1)+' / '+examples.length+' • '+pages[lab.node].title
 $('labWatch').textContent=manual?'Watch demo':'↻ Replay'
 $('labTry').textContent=manual?'Try again':'Try it'
 $('swap').hidden=!['gravity','milk'].includes(lab.kind)
 $('swap').textContent=lab.shooting?'Try a move':'Try a shot'
 animateLab(performance.now())
}
function aimLab(e){
 const a=world(e),p=lab.pilot
 const distance=d(a,p)
 if(distance<10)return false
 lab.aim(Math.atan2(a.y-p.y,a.x-p.x),distance)
 return true
}
function animateLab(now){
 if(!lab||document.hidden)return
 if(lab.last!=null)lab.time+=clamp(now-lab.last,0,150)
 lab.last=now
 if(!lab.manual&&lab.time>lab.length){
   if(!ui.reduced)return openLab(lab.index,false,false,true)
   lab.time=lab.length
 }
 // Leave autoplay quiet on subsequent loops. Player-initiated replays use sound.
 lab.tick(lab.time,lab.quiet?()=>{}:effect)
 if(lab.caption!==lab.headline||lab.copy!==lab.detail){
  $('labTitle').textContent=lab.caption=lab.headline
  $('labDetail').textContent=lab.copy=lab.detail
 }
 if(lab.ui.fly||lab.drag!=null||lab.painted==null||now-lab.painted>=40){
  render(canvas,lab.s,lab.ui,lab.time)
  lab.painted=now
 }
}
$('anomalies').onclick=()=>openLab()
function openPracticeLink(){
 const clip=location.hash.slice(1).split('/')
 if(clip[0]!=='anomalies')return
 resetMotion()
 if(chapter!=='space')loadNotebook('space')
 openLab(Math.max(0,examples.findIndex(d=>d[0]===clip[1])))
 try{history.replaceState(null,'',location.pathname+location.search)}catch{}
}
window.addEventListener('hashchange',openPracticeLink)
soundButton();layout('map');refreshMap();openPracticeLink();requestAnimationFrame(frame)
