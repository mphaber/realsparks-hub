import {bosses,readBell,nextBell,finishBell} from './bell.js'
import {notebookStore,validTable,validBook,recoverAlbum} from './notebooks.js'
import {sprite,prepareArt} from './atlas.js'
import {normalizeKnights} from './physics.js'
import {examples,knightExamples,tankExamples,lesson} from './lessons.js'
import {blastScene} from './blast.js'
import {sound,toggleAudio,enableAudio,ding,scratch,effect,stopEffects} from './audio.js'
import {worlds,fleets,suppliesFor,awardsFor,isKnight,isTank,isLand,raceOf,setFleet,landLoadout} from './worlds.js'
import {pages,routeFor,awards as prizes,gear as tools,createBoard,tape,findSpot,legal,cut,newBook,profiles,starters,unlock,forecast,phenomena} from './campaign.js'
import {useWorld,showAtlas,showRewards,showAlbum,drawGear,gearCard} from './map.js'
import {fresh,W,H,rangeCap,bases,simulate,apply,advance,addShip,cpuAction,canBuild,d,fleet,pos,clamp,maxTurns,name} from './physics.js'
import {render,helpSketch,iconGear,iconPlanet,outcomeEffects,tankEffects} from './ink.js'

const $=id=>document.getElementById(id)
const canvas=$('art'), dialog=$('dialog')
$('binding').innerHTML='<b></b>'.repeat(22)
// Studio builds use an isolated save for a direct playtest. The player
// build always starts locked, including when launched from a practice link.
const requested=new URLSearchParams(location.search).get('preview')
const isBook=id=>id==='knights'||id==='tanks'
const rehearsal=document.documentElement.hasAttribute('data-studio')&&requested==='finalbell'
const preview=rehearsal||document.documentElement.hasAttribute('data-studio')&&isBook(requested)
const ROOT='realsparks.siege.space.v1'+(rehearsal?'-rehearsal':preview?'-studio':'')
const notebooks=new Map(),classics=new Map()
const {read,write}=notebookStore(message=>{
 $('unsaved').textContent=message
 $('unsaved').hidden=!message
})
let tour=null
const rushKey=ROOT+'-bell'
const keys={space:ROOT+'-notebook',knights:ROOT+'-knights-dragon-notebook',tanks:ROOT+'-tanks-iron-notebook'}
const completed=id=>Number((notebooks.get(id)||read(keys[id]))?.album?.runs)>0
const unsealed=()=>preview||completed('space')
const magicReady=()=>completed('knights')&&completed('tanks')
const lastBook=read(ROOT+'-world')
let currentBook=preview&&!rehearsal?requested:(isBook(lastBook)&&unsealed()?lastBook:'space')
let artwork
function stamp(el,key,size=280){
 if(!el)return
 el.width=el.height=size
 const ctx=el.getContext('2d');ctx.imageSmoothingQuality='high'
 const paint=()=>sprite(ctx,key,size/2,size/2,size,size)
 if(!paint())prepareArt(['flag','red','wizard','dragon'].includes(key)?'knights':'tanks').then(paint)
}
const copy=o=>JSON.parse(JSON.stringify(o))

let STORE,entry,classic,book,album,s,chapter,mode,gear,awards,routes
let view='map',selectedNode=null
function loadNotebook(id){
 chapter=Object.hasOwn(worlds,id)?id:'space'
 mode=worlds[chapter]
 STORE=chapter==='space'?ROOT:ROOT+'-'+chapter
 entry=keys[chapter]
 artwork=prepareArt(chapter)
 artwork.then(()=>{redraw=true})
 classic=classics.get(STORE)||read(STORE)
 if(!validTable(classic)||classic?.node)classic=null
 if(classic&&!classic.rocks)classic.rocks=fresh().rocks
 if(classic){classic.world=chapter;normalizeKnights(classic)}
 const old=notebooks.get(chapter)||read(entry)
 gear=suppliesFor(chapter,tools);awards=awardsFor(chapter,prizes)
 book=validBook(old?.book,chapter,routeFor({world:chapter}),gear)?old.book:newBook(false,chapter)
 book.world=chapter
 if(book.path.length&&!book.stats.turns)book.partialCount=true
 if(!Object.hasOwn(fleets,book.race))book.race='human'
 album=recoverAlbum(old?.album,awards)
 notebooks.set(chapter,{book,album})
 $('page').dataset.world=chapter
 s=book.board||classic||fresh()
 routes=routeFor(book);useWorld(routes,gear,awards)
 $('page').setAttribute('aria-label','Scribble Siege, '+mode.title)
 $('field').setAttribute('aria-label',mode.title+' battlefield')
 canvas.setAttribute('aria-label','Drag from a '+mode.unit+' to aim. Use arrow keys to aim and Enter to flick. Press H for help.')
 $('steps').dataset.sheet=mode.title+' • Final sheet'
 $('move').lastChild.textContent=chapter==='knights'?' Charge':chapter==='tanks'?' Drive':' Move'
 $('shoot').lastChild.textContent=chapter==='tanks'?' Fire':' Shoot'
 $('shoot').hidden=chapter==='knights'
 $('build').textContent='+ Build'
}
loadNotebook(currentBook)
function persist(){
 if(tour){write(rushKey,tour);return}
 notebooks.set(chapter,{book,album})
 write(entry,{book,album})
}
function save(){
 if(s.node){book.board=s;persist()}
 else{
  classic=s
  classics.set(STORE,s);write(STORE,s)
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
// Only refresh the toolbar when the predicted outcome changes during a drag.
function rollCode(r){
 if(!r)return 0
 return 1 | (r.tanks.some(p=>p.team===s.team)?2:0) | (r.armor?4:0) | (r.base?8:0) | (r.plate?16:0) | (r.curved?32:0) | (r.tanks.length?64:0) | (r.walls.length?128:0)
}
function sync(){
 redraw=true
 if(view!=='battle')return
 ui.dragonCrest=!!(isKnight(s)&&s.node&&album.stickers.includes('keep'))
 ui.goldTreads=!!(isTank(s)&&s.node&&album.stickers.includes('fort'))
 $('goal').firstElementChild.textContent=s.scoop?'Armor':s.bells?'Siege':s.guns?'Targets':isKnight(s)?'Castle hits':isTank(s)?'Bunker hits':'Base hits'
 $('goal').lastElementChild.textContent=s.scoop?'Scoop + 2':s.citadel?'Hit the fort':s.bells?(s.node==='keep'?'Chains + gate':'Bell + 2 hits'):s.guns?'Guns + eye':'First to 3'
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
   hint=cpu()?'Watch the blue knights.':s.captive?'Flick to charge. Break the cage to free a knight.':'Hit the castle. Your knight returns next turn.'
   if(!cpu()&&s.banner){
    const here=forecast(s)
    if(s.bells){
     hint=s.flame?'Leave the fire lane before your turn ends.':s.bells.some(q=>!q.burnt)?'Ride through a gold bell to aim the dragon’s fire.':s.node==='keep'?'Drawbridge down! Ride into the gate.':'Fence down! Charge the castle.'
    }else if(here)hint=here.detail
    else if(s.lastReturn?.team===0)hint=s.lastReturn.forward?'Back at the banner! Charge again.':'Ready at home. Hold the banner to return forward.'
    else if(s.turn===1)hint=s.node==='meadow'?'Drag the middle knight through the cage and flag.':pages[s.node].detail
    else if(s.banner.team===0)hint='Banner held. Score and defend it for a forward return.'
    else if(s.banner.team===1)hint='Ride through the blue banner to steal it.'
    else hint='Claim the flag, then charge the blue castle.'
   }
 }else if(isTank(s)){
   const p=pos(s,s.locked??ui.selected)
   if(cpu())hint='Watch the blue tanks.'
   else if(lack){headline='Build a tank';hint='Tap your bunker to choose light or heavy.'}
   else if(p){
    const heavy=p.kind==='heavy'
    headline=heavy?'Heavy tank':'Light tank'
    hint=move?(heavy?'Short drive. Survives one extra hit.':'Long drive. One hit can destroy it.'):(heavy?'Fire through a weak wall into the bunker.':'Fire at the bunker or break a wall.')
   }else hint='Drag a tank. Heavy shells pierce cover.'
   if(s.node&&ui.fly&&!cpu()){
    const f=ui.fly.sim
    headline=f.roll?'Bumper Bomb':f.shooting?'Firing':'Driving'
    hint=f.roll?(f.roll.armor?'Straight into the scoop!':f.roll.plate?'Banking off the steel plate.':'Watch the blast circle.'):(f.shooting?'Watch where the shell lands.':'Fire from your new position.')
   }else if(s.node&&hum&&!lack){
    const guide=ui.preview?.roll
    const other=guide?.tanks.some(p=>p.team===s.team)
    if(move){
     if(s.turn===1&&s.node==='depot')hint='Drag the middle heavy toward the striped bomb.'
     else if(s.scoop)hint='Line up a bomb shot into the open side of the scoop.'
     else if(s.citadel)hint='Armor gone! Aim for the moving fortress.'
     else if(!p)hint='Flick a red tank to drive, then flick again to fire.'
    }else{
     hint=s.scoop?'Shoot the bomb into the scoop to break the armor.':s.citadel?'Fire at the moving fortress.':s.bomb?'Clip the bomb to roll it. Watch the blast circle.':'Hit the bunker or clear a wall. A new bomb is coming.'
     if(s.node==='depot'&&s.turn===1)hint='Drag from your tank through the center of the bomb.'
     if(guide){
      headline=other?'Friendly fire!':guide.armor?'Armor breaker!':guide.base?'Bunker in range!':guide.plate?'Steel bank':guide.curved?'Magnetic pull':'Bumper Bomb'
      hint=other?'A red tank is inside the blast. Adjust your aim.':guide.armor?'Release to blow the armor off.':guide.base?'Release to score a hit.':guide.tanks.length?'A blue tank is in the blast circle.':guide.walls.length?'The blast will hit the sandbags.':'Slide your aim to change where the bomb rolls.'
     }
    }
   }
 }
 if(done){headline=winnerText();hint='Open Results to play again.';color=s.winner}
 if(s.guns&&hum&&!done&&!lack)hint=s.guns.some(Boolean)?'Hit both purple cannons first.':'The eye is open. Hit it to win!'
 const gravity=forecast(s)
 if(gravity?.kind==='gravity'&&hum&&!lack&&!notice){
  hint=gravity.warn?'Safe for now. Leave the center before it opens.':'Ride the rim for a boost. Avoid the black center.'
 }
 if(s.node&&s.turn===1&&hum&&!lack&&!ui.preview&&ui.selected===null&&!s.guns&&!gravity&&!eraserBlock()){
   hint='Tap the pink eraser or drag a red ship to move.'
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
   hint=tour?(tour.phase==='victory'?'All three bosses down!':'Boss '+(tour.index+1)+' of 3 defeated!'):ui.finale.boss?'All six pages cleared.':s.node?'Get your scissors ready.':isLand(s)?'Stronghold destroyed!':'Mothership destroyed!'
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
 if(sim.roll)ui.fly.rollTime=ui.reduced?65:clamp(245+sim.roll.path.length*2.4,360,990)
 effect(isKnight(s)?'gallop':isTank(s)?(sim.shooting?'cannon':'treads'):sim.shooting?(s.team?'blueLaser':'redLaser'):(s.team?'blueJet':'redJet'))
 sync()
}
function resolve(sim,now){
 ui.fly=null
 const team=s.team
 const event=apply(s,sim),hit=sim.hit
 if(s.node&&team===0){
  if(sim.loot.length){book.stats.stars++;unlock(book,album,'star')}
  if(sim.roll){
   const r=sim.roll
   book.stats.bombs=(book.stats.bombs||0)+1
   book.stats.banks=(book.stats.banks||0)+Number(!!r.bounce.length)
   book.stats.ships+=r.tanks.filter(p=>p.team===1&&p.destroyed).length
   if(r.base)book.stats.hits++
   if(r.walls.length&&!sim.damaged.length)book.stats.cuts++
  }
  if(sim.banner)book.stats.banners=(book.stats.banners||0)+1
  if(sim.cuts.length||sim.rescued||sim.damaged?.length){book.stats.cuts++;unlock(book,album,'tunnel')}
  if(hit?.kind==='ship'&&(!pos(s,hit.id)||pos(s,hit.id).foot))book.stats.ships++
  if(['base','gun'].includes(hit?.kind)){
    book.stats.hits++
    if(sim.bounce.length)unlock(book,album,'bank')
  }
 }
 if(sim.roll){
   const r=sim.roll
   ui.fx.push(...tankEffects(sim,now,team,s))
   if(s.dust&&Math.hypot((r.end.x-s.dust.x)/s.dust.rx,(r.end.y-s.dust.y)/s.dust.ry)<1.1)effect('grit')
   effect(r.armor?'scoop':'burst')
   if(s.winner===team&&(team===0||s.duo)){endTurn();return}
   const title=r.armor?'Armor off!':event.startsWith('Repair kit')?'Repaired!':r.base?'Bunker hit!':r.tanks.some(a=>a.team===team)?'Friendly fire!':r.plate?'Bank shot!':'Boom!'
   pause(1190,endTurn)
   message(title,event,team)
   return
 }
 if(hit?.kind==='void'){
   pause(1170,endTurn)
   message(sim.shooting?'Shot swallowed!':'Ship swallowed!',sim.shooting?'A wider shot can bend around it.':'Even armor can’t save a ship in the core.',team)
   return
 }
 if(sim.charge){
   if(s.winner===team&&(team===0||s.duo))return endTurn()
   if(hit||sim.loot.length||sim.rescued)ui.fx.push({...sim.end,type:'hit',team,time:now})
   const fx=sim.bell!=null?'bell':sim.spell?'wizard':sim.banner?'banner':sim.rescued?'horn':hit?'clang':sim.loot.length?'star':null
   if(fx)effect(fx)
   const title=sim.bell!=null?'Bell rung!':hit?.kind==='guard'?'Drawbridge up':hit?.kind==='base'?event.startsWith('Stone mason')?'Repaired!':'Castle hit!':sim.banner?'Banner claimed!':sim.rescued?'Rescue!':hit?'Clash!':sim.spell?'Wizard’s ink!':sim.loot.length?'Armor up!':'Charge'
   pause(fx?980:340,endTurn);message(title,event,team)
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
   else if(hit?.kind==='guard')caption='Armor held'
   else if(hit?.kind==='base')caption=event.startsWith('Repair kit')?'Repaired!':'Bunker hit!'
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
   effect(isKnight(s)?(change.kind==='fire'?'fire':change.kind==='roots'?'brambles':'horn'):isTank(s)?'shell':change.kind==='guns'?'breach':change.kind==='meteor'?'rockfall':change.kind==='milk'?'splash':change.kind==='gravity'?'gravity':'anomaly')
   if(change.kind==='fire'){
     if(!s.flame&&s.bells.every(q=>q.burnt))effect('drawbridge')
     if(cpu())pause(ui.reduced?360:1320,cpuStep)
   }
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
 if(isKnight(s))ui.finale.cues=ui.finale.cues.map(([at,id])=>[at,({overload:'dragon',fanfare:'triumph',clear:'triumph',charge:'clang'})[id]||id])
 if(isTank(s))ui.finale.cues=ui.finale.cues.map(([at,id])=>[at,({overload:'citadel',charge:'plate',nova:'turret',boom:'burst',fanfare:'parade',clear:'parade'})[id]||id])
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
     effect(isKnight(s)?'wizard':'warp');f.warped=true
     if(!ui.reduced&&forecast(s)?.kind==='portal')ui.fx.push({type:'warp',time:t,entry:sim.path[f.jump-1],exit:sim.path[f.jump]})
   }
   if(a>=1&&sim.roll){
    const r=sim.roll,fraction=clamp((t-f.time-f.duration)/f.rollTime,0,1)
    if(f.rollAt==null)effect('rolling')
    f.rollAt=Math.floor((1-(1-fraction)**1.25)*(r.path.length-1))
    if(r.curved&&!f.pulled&&fraction>.22){effect('magnet');f.pulled=true}
    if(!f.whoosh&&r.path[f.rollAt]&&r.path.slice(0,f.rollAt+1).some(p=>p.jump)){
      f.whoosh=true;effect('drain')
    }
    if(!f.rail&&r.bounce.length&&f.rollAt>=r.bounce[0]){effect('plate');f.rail=true}
    if(fraction>=1)resolve(sim,t)
   }else if(a>=1)resolve(sim,t)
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
 if(Math.abs(Math.sin(angle))<(s.stage==='shoot'&&s.bomb ? .012 : .047))angle=Math.cos(angle)>0?0:Math.PI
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
   if((isTank(s)&&s.node&&rollCode(prev?.roll)!==rollCode(ui.preview?.roll))||(prev?.sling>=0)!==(ui.preview?.sling>=0)||(prev?.fallAt>=0)!==(ui.preview?.fallAt>=0))sync()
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
 if(ui.edit){if(e.key==='Escape'||!e.target.closest('button'))editKeys(e);return}
 if(e.key==='Escape'){if(ui.review){review();return}if(ui.selected!==null||drag||key){cancelAim();sync()}else menu();return}
 if(e.key.toLowerCase()==='h'){help();return}
 if(e.key.toLowerCase()==='b'&&canBuild(s)&&active()){confirmBuild();return}
 if(e.key.toLowerCase()==='r'){review();return}
 if(!active()||e.target.closest('button')||(!['Enter',' ','ArrowLeft','ArrowRight','ArrowDown','ArrowUp','1','2','3','4','5','6'].includes(e.key)))return
 e.preventDefault();enableAudio()
 if(s.stage==='move'&&['1','2','3','4','5','6'].includes(e.key))ui.selected=fleet(s)[Number(e.key)-1]?.i??null
 const a=keyboardAim()
 if(!a)return
 const theta=(e.shiftKey?.5:4)*Math.PI/180
 if(e.key==='ArrowLeft')a.angle-=theta
 if(e.key==='ArrowRight')a.angle+=theta
 if(e.key==='ArrowUp')a.range=clamp(a.range+18,20,s.stage==='move'?rangeCap(s,pos(s,a.id)):310)
 if(e.key==='ArrowDown')a.range=Math.max(20,a.range-18)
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
 else if($('contents').querySelector('.recapBlock'))dialog.dataset.kind='results'
 else if($('contents').querySelector('.recordBook'))dialog.dataset.kind='progress'
 else if($('contents').querySelector('.bellSpread'))dialog.dataset.kind='bell'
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
   const info=phenomena[lab.kind]||[lab.title,lab.description]
   return open(info[0],'<p><b>'+pages[lab.node].title+'.</b> '+info[1]+'</p><p>Choose Try it. Drag from the circled '+mode.unit+' or tap a destination to see its path. Practice leaves your saved game alone.</p>'+go('ok','Got it'),{ok:close})
 }
 const fromBook=classicOnly==='book'
 if(!fromBook&&classicOnly!==true&&view!=='battle')return campaignHelp()
 classicOnly=classicOnly===true
 const last=s.stronghold&&!classicOnly?'Win within 30 turns.':'A lead wins at turn 30.'
 const lines=ruleSet==='knights'?[
 ['move','One flick',!classicOnly&&!fromBook&&s.bells?pages[s.node].detail:'Drag a knight toward the other castle. Three hits win. '+last],
 ['shoot','Clash','Unseat a rival to send them home. Riders automatically remount next turn.'],
 ['armor','Stars','Armor protects against one clash or dragon blast. Break the cage to gain a rider.'],
 ['base',classicOnly||(!fromBook&&!s.banner)?'Score':'Banner',classicOnly||(!fromBook&&!s.banner)?'Your scorer starts at home on your next turn.':'Charge through the flag. Hold it through the reply and your scorer returns near it.']
 ]:ruleSet==='tanks'?[
 ['move','Drive','Flick a tank to move, then flick it again to fire. Light tanks travel farther.'],
 ['shoot','Heavy tanks','Take two hits. Their longer shots can pass through one weak wall.'],
 ['armor',!classicOnly?'Bumper Bomb':'Cover',!classicOnly?'Hit the center to roll it straight or clip the edge to bank it. Stay clear of the blast circle.':'Shells break sandbags. Double walls take two hits. Stars absorb one hit.'],
 ['base',!classicOnly&&!fromBook&&s.scoop?'Armor':'Bunker',(!classicOnly&&!fromBook&&s.scoop?'Roll the bomb into the striped scoop, then hit the bunker twice. ':'Three hits win. ')+last+' Tap your bunker to spend a turn replacing a tank.']
 ]:[
 ['move','Move','Drag a ship toward its destination, or tap the ship, then the spot. Bank off rocks and edges.'],
 ['shoot','Shoot','Flick the same ship again. Shots lose range drilling tunnels. Both sides can use them.'],
 ['base',!classicOnly&&s.guns?'Destroy both cannons':'Hit the other base',!classicOnly&&s.guns?'Hit the eye after both cannons fall. Evade marked lanes. Win in 30 turns.':'The shield counts as hit one. Three hits win. A lead wins at turn 30.'],
 ['armor','Protect your ships','Stars block one hit. Tap your base before moving to spend a turn replacing a ship.']
 ]
 open('How to play',lines.map(([sk,b,desc])=>'<div class="helpRow"><canvas id="sk'+sk+'" aria-hidden="true"></canvas><p><b>'+b+'.</b> '+desc+'</p></div>').join('')+
 row(choice('keys','Keyboard'),choice('ok','Got it','primary')),{ok:close,keys:()=>open('Keyboard','<p>Number keys pick a '+worlds[ruleSet].unit+'. Left and right aim. Hold Shift for fine aim. Up and down set distance. Enter flicks. R reviews.</p><p>'+(ruleSet==='knights'?'Arrow keys switch banner spots. Enter confirms.':'B brings in help. Arrows position a cutout. R rotates. Enter confirms.')+'</p>'+go('back','Back'),{back:()=>help(fromBook?'book':classicOnly,ruleSet)})})
 const drawRules=()=>{for(const [sk] of lines)if($('sk'+sk))helpSketch($('sk'+sk),sk,ruleSet,book.race)}
 drawRules()
 if(isBook(ruleSet))prepareArt(ruleSet).then(drawRules)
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
  const key=ROOT+(pick==='space'?'':'-'+pick)
  previous=pick===chapter?classic:classics.get(key)||read(key)
  if(!validTable(previous)||previous?.node)previous=null
  if(first){
   duo=previous?.duo||false;graph=previous?.graph??(pick==='tanks')
  }
  const done=previous&&previous.winner!==null
  $('continue').hidden=!previous
  $('continue').textContent=done?'View sheet':'Continue'
  $('newInfo').textContent=previous&&!done&&(previous.turn>1||previous.stage==='shoot')?
    worlds[pick].title+' • Turn '+previous.turn+'. A new round replaces this save.':
    pick==='knights'?'One charge per turn. Hit the castle three times.':
    pick==='tanks'?'Drive, then fire. Hit the bunker three times.':
    fleets[notebooks.get('space')?.book?.race||'human'][0]+' • Move, then shoot. Three base hits win.'
  setOptions()
 }
 function enter(resume){
  if(resume&&!previous)return
  resetMotion()
  if(chapter!==pick){persist();loadNotebook(pick)}
  try{localStorage.setItem(ROOT+'-last-classic',JSON.stringify(pick))}catch{}
  if(resume){
   if(!classic)classic=previous
   s=classic;s.world=pick;if(!s.rocks)s.rocks=fresh().rocks;normalizeKnights(s)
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
 if(isKnight(s))return
 if(isTank(s))return open('Build a tank','<p>Spend this turn to replace a tank.</p><p><b>Light</b> drives farther and takes one hit.</p><p><b>Heavy</b> drives less, takes two hits and can fire through one weak wall.</p>'+row(choice('light','Light','primary'),choice('heavy','Heavy','primary'))+row(choice('cancel','Cancel')),{cancel:close,light:()=>make('light'),heavy:()=>make('heavy')})
 open('Build a ship?','<p>Bring a new ship onto the page near your base. This uses your whole turn.</p>'+row(choice('cancel','Cancel'),choice('confirm','Build ship','primary')),{cancel:close,confirm:()=>{close();enableAudio();build()}})
}
function winnerText(){return s.winner===2?'A tie!':s.winner===0&&!s.duo?'You win!':label(s.winner)+' wins!'}
function results(){
 if(s.winner!==null&&delay?.func===endTurn){delay=null;endTurn(true)}
 if(tour)return bellCard()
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
document.fonts.ready.then(()=>{redraw=true;if(view==='map')refreshMap()})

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
 $('fleet').hidden=chapter!=='space'
 const unlocked=unsealed()
 for(const [id,lock] of [['knights','lock'],['tanks','tankLock']]){
   const page=$(id+'Tab')
   $(lock).style.display=unlocked?'none':'block'
   page.dataset.locked=String(!unlocked)
   page.setAttribute('aria-label',worlds[id].title+' campaign'+(unlocked?'':', defeat the Dreadnought to unlock'))
 }
 $('magicTab').hidden=!magicReady()
 const golden=readBell(read(rushKey)).wins>0
 $('records').classList.toggle('golden',golden)
 $('records').setAttribute('aria-label',golden?'My notebook, Golden Pencil earned':'My notebook')
 $('records').classList.toggle('bellReady',canRing())
 if(!$('magicTab').hidden)stamp($('tinyWizard'),'wizard',130)
 for(const el of $('worlds').querySelectorAll('button'))if(el.dataset.id)el.setAttribute('aria-pressed',String(el.dataset.id===chapter))
 $('fleet').textContent='Fleet · '+fleets[book.race][0]+' ▾'
 $('fleet').onclick=fleetPicker
 showAtlas(book,album,selectedNode,{mapAction,select:chooseRoute,classic:classicMenu,collection:collection})
 if(book.items.length){
  const tab=$('mapSupplies')
  tab.innerHTML='<span>Supplies</span>'+book.items.map(id=>supplyIcon(id,book.board?.used.includes(id))).join('')
  tab.setAttribute('aria-label','Supplies. '+book.items.map(id=>gear[id][0]+(book.board?.used.includes(id)?', used':'')).join('. '))
  drawGear(tab)
  tab.onclick=()=>supplies()
 }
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
const coverArt='<div class="knightCover" role="img" aria-label="A knight races a fire-breathing dragon to the drawbridge. A tiny wizard hides in the bushes."></div>'
const ironArt='<div class="knightCover ironCover" role="img" aria-label="A scarlet tank lines up a bank shot on the Iron Citadel."></div>'
function chooseBook(id){
 if(isBook(id)&&!unsealed()){
  const steel=id==='tanks'
  const blurb=steel?'Drive a tank, bank a striped bomb off a steel plate and crack the Iron Citadel’s armor.':'Steal the banner, meet the Wizard and trick the dragon into burning its own drawbridge chains.'
  open(worlds[id].boss,'<div class="knightStory">'+(steel?ironArt:coverArt)+'<div><p><b>Defeat the Dreadnought to unlock '+worlds[id].title+'.</b></p><p>'+blurb+'</p>'+go('back','Back to Space')+'</div></div>',{back:close})
  return
 }
 currentBook=id
 try{localStorage.setItem(ROOT+'-world',JSON.stringify(id))}catch{}
 showMap()
 scratch(.17,1120,.18)
 if(id==='knights')effect('banner')
 if(id==='tanks')effect('plate')
}
$('knightsTab').onclick=()=>chooseBook('knights')
$('spaceTab').onclick=()=>chooseBook('space')
$('tanksTab').onclick=()=>chooseBook('tanks')
// The results card, progress page and pause menu all use the same saved round.
function canRing(){return rehearsal||magicReady()&&unsealed()}
function bellArt(){
 iconPlanet($('opponent0'),'queen')
 stamp($('opponent1'),'dragon')
 stamp($('opponent2'),'citadel')
}
function pencilStamp(){
 return '<img class="goldPencil" alt="Golden Pencil" src="art/golden-pencil.webp">'
}
function recordBook(){
 const entries=Object.keys(worlds).map(id=>notebooks.get(id)||read(keys[id]))
 let count=0
 const cards=bosses.map(({id,title},i)=>{
  const info=entries[i],a=recoverAlbum(info?.album,awardsFor(id,prizes))
  const locked=i>0&&!unsealed(),won=a.runs>0
  count+=a.stickers.length
  const path=info?.book?.path
  const detail=locked?'Beat the Dreadnought':won?(a.expert?'Expert cleared':'Boss defeated')+' · '+a.stickers.length+'/8':
   Math.min(6,(path?.length||0))+'/6 pages · '+a.stickers.length+'/8'
  const tips=locked?'':won?(a.bestRun?'Best run · '+a.bestRun+' turns':a.runs===1?'1 win':a.runs+' wins'):''
  const progress=won?6:Math.min(6,path?.length||0)
  return '<button id="visit'+i+'" class="entryCard '+(won?'won':locked?'sealed':'')+'"><canvas id="opponent'+i+'" aria-hidden="true"></canvas><span><b>'+worlds[id].title+'</b><small>'+detail+'</small></span><span class="rowEnd"><strong>'+title+'</strong><i aria-hidden="true">'+'<u></u>'.repeat(progress)+'<u class="empty"></u>'.repeat(6-progress)+'</i>'+(tips?'<small>'+tips+'</small>':'')+'</span></button>'
 }).join('')
 const best=readBell(read(rushKey))
 let status=canRing()?(best.wins?'Golden Pencil · Best '+best.best+' turns':'Take on all three bosses'):'Clear all three campaigns'
 if(best.phase==='playing'||best.phase==='next'||best.phase==='retry')status='Continue · '+(best.clears.length+1)+' of 3'
 const bonus='<button id="cup" class="cupRow" '+(canRing()?'':'disabled')+'>'+(best.wins?pencilStamp():'<svg aria-hidden="true"><use href="#i-bell"/></svg>')+'<b>Final Bell</b><span>'+status+'</span></button>'
 open('My notebook','<div class="recordBook"><div class="stickerCount"><strong>'+count+'/24</strong> collected</div>'+cards+bonus+'</div>',{
  visit0:()=>chooseBook('space'),visit1:()=>chooseBook('knights'),visit2:()=>chooseBook('tanks'),cup:()=>bellCard()
 })
 bellArt()
}
function bellCard(){
 if(!canRing())return
 if(tour&&s.winner!==null&&delay?.func===endTurn){delay=null;endTurn(true)}
 const r=tour||readBell(read(rushKey)),phase=r.phase
 const clear=phase==='victory',lost=phase==='out',end=clear||lost
 const next=phase==='next'?r.index+1:r.index
 const title=clear?'The Golden Pencil!':lost?'Class dismissed!':phase==='retry'?'One more try?':phase==='next'?bosses[r.index].title+' down!':'Final Bell'
 let caption=phase==='ready'?'Three bosses. One eraser to retry a lost fight. Get a full aiming guide in every battle.':phase==='retry'?'Use the eraser to replay this boss. Your earlier wins stay on the page.':lost?'Out of retries. Your three campaigns are safe.':clear?(r.record?'New best! ':'')+'All three bosses down in '+r.spent+' turns. The Golden Pencil is yours.':bosses[next].hint
 const cta=phase==='ready'?'Start boss rush':phase==='playing'?'Continue':phase==='retry'?'Use eraser':end?'Play again':'Face '+bosses[next].title
 const turns=n=>n+(n===1?' turn':' turns')
 const used=r.spent+(phase==='playing'?Math.floor(r.board.turn/2):0)
 const penalty=r.spent-r.clears.reduce((n,m)=>n+m,0)-(lost?Math.ceil(r.board.turn/2):0)
 const retryText=r.used?'Retry cost '+turns(penalty):clear?'No retries used':'1 retry left'
 const stats=phase==='ready'?'Beat all three to earn the Golden Pencil.':turns(used)+' · '+retryText
 let deck='<div class="lineup">'+bosses.map(({id,title},i)=>{
  const won=i<r.clears.length
  return '<div class="rival '+(won?'beaten':i===next&&!end?'now':'')+'"><canvas id="opponent'+i+'" aria-hidden="true"></canvas><b>'+title+'</b>'+(won?'<strong>✓ '+turns(r.clears[i])+'</strong>':'')+'</div>'
 }).join('')+'</div>'
 if(clear)deck='<div class="pencilWin">'+pencilStamp()+'<div>'+bosses.map((spec,i)=>'<div><b>'+spec.title+'</b> '+r.clears[i]+'</div>').join('')+'</div></div>'
 const btns=row(choice('bellMap',tour?'Map':'Notebook'),...(tour&&celebrate()?[choice('replayBlast','Replay blast')]:[]),choice('bellAction',cta,'primary'))
 open(title,'<section class="bellSpread">'+deck+'<p>'+caption+'</p><div class="rushScore">'+stats+(r.best?' · Best '+r.best:'')+'</div>'+btns+'</section>',{
  bellMap:tour?showMap:recordBook,replayBlast:startBlast,bellAction:()=>startBell(r)
 })
 if(!clear)bellArt()
}
function startBell(prior){
 if(!canRing())return
 resetMotion()
 if(!tour)persist()
 tour=nextBell(prior)
 loadNotebook(bosses[tour.index].id)
 // All three ordinary notebooks stay in memory untouched. The transient
 // volume handles battle UI only. It is never written to a campaign slot.
 album=copy(album)
 book=newBook(false,chapter);book.stage='play';book.board=s=tour.board
 showBattle();save();sync()
 message('Final Bell · '+(tour.index+1)+'/3',bosses[tour.index].hint,0,2500)
 effect(['overload','horn','treads'][tour.index])
}
function leaveBell(){
 if(!tour)return
 persist();tour=null;loadNotebook(currentBook)
}
function bellMenu(){
 if(ui.finale)return finishBlast()
 if(s.winner!==null)return bellCard()
 open('Final Bell','<p><b>'+mode.boss+' · '+(tour.index+1)+' of 3</b></p><p>'+bosses[tour.index].hint+'</p><p>'+(tour.used?'Eraser used. No retries left.':'Lose a boss fight and choose <b>Use eraser</b> to retry it once per run.')+' Return through My notebook to continue.</p>'+go('resume','Resume')+row(choice('learn','How to play'),choice('homeBtn','Campaign map')),{resume:close,learn:()=>help(),homeBtn:showMap})
}
$('records').onclick=recordBook
function wizardNote(){
 if(!magicReady())return
 open('A note in the margin','<div class="wizStory"><canvas id="wizardInk" aria-hidden="true"></canvas><div><p><b>Someone borrowed your pencil.</b></p><p>“I saw what you did with that dragon. And that tank. Ever tried drawing your own spells?”</p><p>His fourth page is still wet. Three familiar bosses are waiting for you at the final bell.</p></div></div>'+row(choice('demo','Try the arrow'),choice('race','Final Bell','primary')),{race:()=>bellCard(),back:showMap,demo:()=>{chooseBook('knights');openLab(knightExamples.findIndex(d=>d[2]==='spell'),true)}})
 stamp($('wizardInk'),'wizard',360)
 effect('wizard')
}
$('magicTab').onclick=wizardNote
function showMap(){
 resetMotion();if(tour)leaveBell();else persist();selectedNode=null
 if(chapter!==currentBook)loadNotebook(currentBook)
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
 s=createBoard(fresh(false,0,chapter==='tanks'||book.path.length===2||book.choice==='fold'),book)
 book.board=s
 if(book.piece){book.place=findSpot(s,book.piece);if(book.place)return pasteScreen()}
 launch()
}
function launch(){
 resetMotion();showBattle()
 book.stage='play';book.start=copy(s);book.piece=null;book.place=null;book.board=s
 save()
 if(s.page>1)message((s.plate?.tape||s.banner?.tape||book.earned.includes('pasted'))?'Cut & paste!':pages[s.node].title,pages[s.node].detail,0,2600)
 else sync()
}
function settlePage(){
 if(tour){finishBell(tour);book.stage='settled';return}
 book.stats.turns=(book.stats.turns||0)+Math.ceil(s.turn/2)
 if(s.winner!==0){book.stage='lost';return}
 book.path.push(s.node)
 album.best=Math.max(album.best,book.path.length)
 if(isLand(s))unlock(book,album,s.node)
 else for(const [i,id] of [[1,'first'],[3,'third'],[5,'fifth'],[6,'boss']])if(book.path.length===i)unlock(book,album,id)
 if(book.path.length===6){
   book.stage='complete';album.runs++
   if(book.hard)album.expert=(album.expert||0)+1
   // Saves already in progress in the previous edition may lack turn totals.
   if(!book.partialCount)album.bestRun=Math.min(album.bestRun||Infinity,book.stats.turns)
 }
 else book.stage='won'
}
function retry(){
 resetMotion();showBattle()
 book.stage='play';book.stats.retries++;s=copy(book.start);book.board=s;save();sync()
}
function openNew(hard=false){
 const startOver=()=>{
   resetMotion()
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
 let html='<div class="recapBlock">'+ranks
 if(final){
   const a=book.stats
   html+='<p class="finish">'+(book.hard?'Expert campaign complete':'Six pages cleared')+' • '+a.retries+' retries<br>'+a.cuts+(isKnight(s)?' rescues':isTank(s)?' wall strikes':' drilling shots')+' • '+a.pastes+' cutouts taped<br>'+a.ships+(isKnight(s)?' unseated':isTank(s)?' tanks down':' ships down')+' • '+a.stars+' stars caught</p><p>'+(book.hard?'Expert victory!':'Expert mode unlocked!')+(book.partialCount||!a.turns?'':(' '+a.turns+' turns · Best '+album.bestRun+'.'))+' Keep your starting rewards.</p>'
   if(isKnight(s))html+='<p class="prizeNote">Dragon crest • '+album.stickers.length+'/8 seals • '+(book.stats.banners||0)+' flags captured</p>'
   else if(isTank(s))html+='<p class="prizeNote">Golden treads • '+album.stickers.length+'/8 decals • '+(a.bombs||0)+' bombs • '+(a.banks||0)+' banks</p>'
   if(chapter==='space'){
    html+='<div class="winnings"><button class="chapterPrize" id="nextBook"><canvas aria-hidden="true"></canvas><span><b>Knights</b>Dragon Keep</span></button><button class="chapterPrize" id="openSteel"><canvas aria-hidden="true"></canvas><span><b>Tanks</b>Iron Citadel</span></button></div>'
   }else if(magicReady())html+='<div class="winnings"><button class="chapterPrize" id="readNote"><canvas aria-hidden="true"></canvas><span><b>Wizard’s note</b>In the margin</span></button><button class="chapterPrize" id="finalBell">'+pencilStamp()+'<span><b>Final Bell</b>Boss rush</span></button></div>'
   else if(isTank(s))html+='<button class="chapterPrize" id="nextBook"><canvas aria-hidden="true"></canvas><span><b>Knights</b>Open the road to Dragon Keep</span></button>'
   else html+='<button class="chapterPrize" id="openSteel"><canvas aria-hidden="true"></canvas><span><b>Tanks</b>Open the road to the Iron Citadel</span></button>'
   html+='</div><div class="resultActions">'+row(choice('expert','Play Expert','primary'),choice('replayBlast','Replay blast'))+row(choice('again','New campaign'),choice('albumEnd',isTank(s)?'Decals':'Stickers'))
 }else{
   html+='<p>'+(win?(isKnight(s)?'Take the banner to the next page. You choose where it goes.':isTank(s)?'Salvage a steel plate for your next bank shot. Pick a supply, too.':'Take an asteroid with its tunnels to the next page. You’ll also get a new supply.'):s.stronghold&&isTank(s)?'Roll the bomb into the scoop and hit the Citadel twice before turn 30 ends.':s.stronghold&&isKnight(s)?'Burn both chains and ride into the gate before turn 30 ends.':s.guns?'Destroy both cannons, then the eye, within 30 turns. Try again with the same setup.':'Your route and supplies are safe. Try this page again.')+'</p>'
   if(sticker)html+='<p class="prizeNote">'+(isTank(s)?'New decal':isKnight(s)?'New seal':'New stickers')+' • '+sticker+'</p>'
   html+='</div><div class="resultActions">'
   html+=win?row(choice('next','Cut & paste','primary'),choice('replayBlast','Replay blast')):go('next','Retry page')
 }
 html+=row(choice('inspect','View sheet'),choice('jump','Map'),choice('saveMatch','Save PNG'))+'</div>'
 open(final?mode.boss+' defeated!':win?'Page '+s.page+' cleared!':s.winner===2?'A tie!':isLand(s)?'Battle lost':'Fleet down',html,{
  finalBell:()=>bellCard(),nextBook:()=>chooseBook('knights'),openSteel:()=>chooseBook('tanks'),readNote:wizardNote,replayBlast:startBlast,next:win?cutScreen:retry,inspect:()=>{showBattle();sync()},jump:showMap,saveMatch:exportSheet,
  again:()=>openNew(false),expert:()=>openNew(true),albumEnd:()=>{showMap();collection()}
 })
 stamp($('nextBook')?.querySelector('canvas'),'flag',160)
 stamp($('openSteel')?.querySelector('canvas'),'redScout',160)
 stamp($('readNote')?.querySelector('canvas'),'wizard',160)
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
 open('Starting supply','<p>Choose one unlocked supply for this campaign.</p><div class="starters">'+ids.map(i=>gearCard(i,false,false)).join('')+'</div>'+row(choice('empty','Play without a supply')),{empty:()=>choose(null)})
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
 let title=edit?({paste:isTank(s)?'Place the plate':'Place your cutout',cut:isTank(s)?'Salvage steel':'Cut out a '+mode.cover,erase:'Pink eraser'})[edit.mode]:pages[s.node].title
 let note=s.guns?'Watch the cannon lanes':pages[s.node].effects.length?'Next • '+phenomena[pages[s.node].effects[0]][0]:(isLand(s)?'All clear':'Clear sky')
 if(f)note=f.kind==='gravity'?(f.warn?'Opens in '+f.turns+(f.turns===1?' turn':' turns'):'Live • Black hole'):(f.warn?'Soon • ':'Live • ')+f.title
 if(!f&&s.turn>2)note=s.guns?(s.guns.some(Boolean)?'Cannon cooldown':'Eye exposed'):(isLand(s)?'All clear':'Clear sky')
 if(s.banner&&!f){
  if(s.bells)note=s.bells.some(q=>!q.burnt)?'Ring the bell':s.node==='keep'?'Gate open':'Fence down'
  else if(s.turn>2||!pages[s.node].effects.length)note=s.banner.team==null?'Neutral flag':s.banner.team===0?'Red flag':'Blue flag'
 }
 if(isTank(s)&&s.node){
   note=s.scoop?'Break the scoop':s.citadel?'Moving target':s.nextBomb?'Bomb next turn':f?.title||'Bumper Bomb'
 }
 if(s.flame)note=f?.turns===1?'Fire this turn':'Dragon aiming'
 if(s.winner!==null)note=s.winner===0?'Page cleared':'Battle over'
 const erasing=edit?.mode==='erase'
 const text=tour?'Final Bell · '+(tour.index+1)+'/3':'P.'+s.page+' <span>'+title+'</span>'
 const prompt=erasing?'Pick an asteroid':isKnight(s)?(edit?.mode==='paste'?'Pick a spot':'Keep the flag'):edit?.mode==='paste'?(isTank(s)?'Angle your bank':'Tunnels turn with the rock'):edit?.mode==='cut'?'Keep one '+mode.cover:''
 const sky=edit?'<b class="editTitle">'+prompt+'</b>':'<button id="sky" class="'+(f?f.warn?'warning':'live':'')+'">'+note+'</button>'
 const html='<button id="chart">'+text+'</button>'+sky+supplyTray()
 // Keep focus and reuse the hand-drawn canvases while a player aims.
 if(!$('kit')||bar.dataset.world!==chapter||bar.dataset.display!==html){
   bar.dataset.world=chapter;bar.dataset.display=html;bar.innerHTML=html
   $('chart').onclick=showMap
   if(tour){iconGear($('retryInk'),'eraser');$('kit').onclick=bellMenu}
   else{
     $('kit').onclick=()=>supplies()
     if(s.kit.length&&s.kit.length<3)$('emptySupply').onclick=()=>supplies()
     drawGear(bar,id=>{
       if(id==='eraser'&&!eraserBlock())eraseScreen()
       else if(id==='eraser'&&ui.edit?.mode==='erase')exitEdit()
       else supplies(id)
     })
   }
 }
 if(!edit)$('sky').onclick=()=>weather(f)
 canvas.setAttribute('aria-label',erasing?'Pick an asteroid. Use arrow keys to switch, Enter to erase or Escape to cancel.':'Drag from a '+mode.unit+' to aim. Use arrow keys to aim and Enter to flick. Press H for help.')
 if(edit)editControls()
}
function weather(f){
 let hint=f?f.detail:pages[s.node].detail
 if(s.banner&&!f&&!s.bells)hint+=' Hold the flag through the opposing turn after scoring to return at midfield. If the spot is blocked, return home.'
 if(isTank(s))return open(f?.title||pages[s.node].title,'<p>'+(s.citadel&&!s.scoop?'The armor is gone. Hit the moving bunker twice to win.':pages[s.node].detail)+'</p><p>Hit a bomb in the middle to send it straight, or clip its edge to bank it. Only the blast circle deals damage. Both sides can use a steel plate.</p>'+go('ok','Back to battle'),{ok:close})
 if(f)hint+=(f.warn?' Starts after turn '+(s.turn+f.turns-1)+'.':' '+f.turns+' turns left, including this one.')
 const kinds=pages[s.node].effects
 const extra=!f&&kinds.length?'<p>'+kinds.map(k=>phenomena[k][0]+'. '+phenomena[k][1]).join('<br>')+'</p>':''
 open(f?f.title:pages[s.node].title,'<p>'+hint+'</p>'+extra+go('ok','Back to battle'),{ok:close})
}
// A modal pauses the game, so active() is false inside the pencil case.
// Use the same phase rules for the toolbar, case and final confirmation.
function eraserBlock(confirming=false){
 if(view!=='battle'||chapter!=='space'||!s.node||tour||!s.kit.includes('eraser'))return 'Equip a pink eraser in Space first.'
 if(s.used.includes('eraser'))return 'Used this battle. Refills next battle.'
 if(s.winner!==null||ui.finale)return 'Use it in your next battle.'
 if(ui.edit?.mode==='paste')return 'Tape your cutout down first.'
 if(ui.edit?.mode==='erase'&&!confirming)return 'Pick an asteroid, then tap Erase or Cancel.'
 if(ui.review)return 'Leave the replay to use your eraser.'
 if(s.team!==0)return 'Wait for your turn, then tap before moving.'
 if(!s.rocks.some(r=>!r.erased))return 'There are no asteroids to erase.'
 if(s.stage!=='move'||ui.fly)return 'Finish your shot. Tap before your next move.'
 if(delay)return 'Wait for the turn to finish.'
 return ''
}
function supplyIcon(id,spent){
 return '<span class="supply-art'+(spent?' spent':'')+'" data-gear="'+id+'"><canvas aria-hidden="true"></canvas></span>'
}
function supplyTray(){
 if(tour)return '<button id="kit" class="retry-case"><span class="supply-art'+(tour.used?' spent':'')+'"><canvas id="retryInk" aria-hidden="true"></canvas></span>'+(tour.used?'Retry used':'1 retry left')+'</button>'
 const free=3-s.kit.length
 const blanks='<i class="empty-slot" aria-hidden="true"></i>'.repeat(Math.max(0,free))
 const header='<button id="kit" aria-label="Supplies, '+s.kit.length+' of 3 equipped. Open pencil case"><span>Supplies</span>'+(!s.kit.length?blanks:'')+'</button>'
 const filler=free&&s.kit.length?'<button id="emptySupply" class="free-slots" aria-label="Empty supply slots. View pencil case">'+blanks+'</button>':''
 const icons=s.kit.map(id=>{
   const spent=s.used.includes(id),manual=chapter==='space'&&id==='eraser'
   const ready=manual&&!eraserBlock(),editing=manual&&ui.edit?.mode==='erase'
   const hint=spent?'Used. Refills next battle.':editing?'Cancel erasing':ready?'Tap to erase an asteroid':manual?eraserBlock():'Automatic. '+gear[id][1]
   const label=gear[id][0]+'. '+hint
   return '<button class="supply-slot'+(spent?' spent':ready?' ready':editing?' selected':'')+'" data-gear="'+id+'" aria-label="'+label+'" title="'+label+'"><canvas aria-hidden="true"></canvas>'+(ready?'<b>Use</b>':'')+'</button>'
 }).join('')
 return '<div class="supply-tray" role="group" aria-label="Pencil case">'+header+icons+filler+'</div>'
}
function supplies(focus){
 const onMap=view==='map',board=onMap?book.board:s
 const items=onMap?book.items:s.kit
 const usedNotes={eraser:'Erased an asteroid.',whiteout:'Repaired your '+mode.base+'.',ruler:chapter==='knights'?'Boosted your first charge.':'Boosted your first scout move.',band:'Saved your banner.'}
 const rows=items.map(id=>{
  const spent=board?.used.includes(id),manual=chapter==='space'&&id==='eraser'
  const block=manual?(onMap?gear[id][1]:eraserBlock()):''
  const ready=manual&&!spent&&!block
  const tag=ready?'button':'div'
  const status=spent?'Used':ready?'Use eraser':manual?(ui.edit?.mode==='erase'?'Selected':onMap?'Equipped':'On hold'):'Auto'
  const info=spent?(usedNotes[id]||'Used this battle.')+' Refills next battle.':block||gear[id][1]
  return '<'+tag+(ready?' id="erase"':'')+' class="supply-row'+(spent?' used':ready?' actionable':focus===id?' focused':'')+'">'+supplyIcon(id,spent)+
    '<span class="supply-copy"><strong>'+gear[id][0]+'</strong><b>'+status+'</b><span>'+info+'</span></span></'+tag+'>'
 }).join('')
 const empty='<p>Win a battle, then pick a supply. You can carry three at a time. '+(chapter==='tanks'?'Decals':'Stickers')+' unlock starting supplies for future campaigns.</p>'
 open('Pencil case',rows+(!items.length?empty:'')+row(choice('ok',onMap?'Back to map':'Back to battle')),{ok:close,erase:eraseScreen})
 dialog.dataset.kind='supplies'
 drawGear($('contents'))
}
function campaignHelp(){
 if(chapter==='knights')return open('Road to Dragon Keep',
  '<div class="knightStory">'+coverArt+'<div><p><b>One flick per turn.</b> Three hits take a castle. On the last two pages, ring the bells to aim dragon fire.</p><p><b>Steal the flag.</b> Ride through it, score and hold it through Blue’s turn. Your knight returns at midfield.</p><p><b>Cut &amp; Paste.</b> Move the flag to the next page. Either side can claim it.</p></div></div>'+
  row(choice('practice','Try it'),choice('rules','Battle rules'),choice('ok','Got it','primary')),{practice:()=>openLab(),rules:()=>help('book','knights'),ok:close})
 if(chapter==='tanks')return open('Road to the Iron Citadel',
  '<div class="knightStory">'+ironArt+'<div><p><b>Drive, then fire.</b> Flick a tank twice. Score three bunker hits to win.</p><p><b>Bank the bomb.</b> Shoot its edge to send it around cover. Anyone inside the blast circle takes a hit, even your own tank.</p><p><b>Salvage.</b> Tape a steel plate onto the next page. Either side can use it for a bank shot.</p></div></div>'+
  row(choice('practice','Try it'),choice('rules','Battle rules'),choice('ok','Got it','primary')),{practice:()=>openLab(),rules:()=>help('book','tanks'),ok:close})
 open('Space campaign','<p><b>Clear six pages.</b> Flick a red ship to move, then flick it again to shoot. Hit the blue base three times. Try again as often as you like.</p><p><b>Cut & paste.</b> After a win, choose a rock, rotate it and tape it onto the next page. Both fleets can shoot through its tunnels.</p><p><b>Look ahead.</b> Tap the forecast for tips. Stickers unlock future starting supplies.</p><p><b>Supplies.</b> Tap the pink eraser before moving. Pick an asteroid, then tap Erase. Gray items refill next battle.</p>'+go('ok','Got it'),{ok:close})
}
function menu(){
 if(tour)return bellMenu()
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
 if(atMap)html+=row(choice('progress','My notebook'),...(canRing()?[choice('rush','Final Bell')]:[]))
 if(atMap||inPlay)html+=row(choice('fromStart','New campaign'),...(album.runs?[choice('expert','Expert')]:[]))
 html+=moreGames()
 open('Scribble Siege',html,{progress:recordBook,rush:()=>bellCard(),resume:close,homeBtn:showMap,single:classicMenu,learn:help,snapshot:exportSheet,fromStart:()=>openNew(false),expert:()=>openNew(true)})
}
function moreGames(){return '<small class="studio"><a href="https://games.realsparks.net/" target="_top">← All games</a><a href="https://realsparks.net/" target="_top">Real Sparks</a></small>'}
function editMenu(){
 open('Notebook',go('back','Keep editing')+row(choice('exit','Campaign map')),{back:close,exit:()=>{if(ui.edit.mode==='erase')ui.edit=null;showMap()}})
}

function cutScreen(){
 resetMotion();s=book.board;book.stage='cut'
 if(isLand(s)){
   showBattle();ui.edit={mode:'cut',index:0};persist();sync();return
 }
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
 if(eraserBlock())return
 if(dialog.open)close()
 cancelAim();notice=null
 ui.edit={mode:'erase',index:s.rocks.findIndex(r=>!r.erased)}
 sync()
}
function editControls(){
 const paste=ui.edit.mode==='paste',erase=ui.edit.mode==='erase'
 $('editBar').innerHTML=
 '<div class="sideRow">'+choice('cancelEdit',erase?'Cancel':paste?'Back':'Skip','outlined')+
 (isLand(s)&&!paste?'':choice('rotate',isKnight(s)?'Switch spot':isTank(s)?'Rotate 15°':paste?'Rotate 45°':'Next '+mode.cover,'outlined'))+'</div>'+
 '<div id="editHint" role="status"></div>'+
 choice('applyEdit',paste?'Tape & play':erase?'Erase':isTank(s)?'Salvage plate':'Cut it out','bigbtn')
 $('applyEdit').onclick=applyEdit
 $('cancelEdit').onclick=exitEdit
 if($('rotate'))$('rotate').onclick=rotatePiece
 editHint()
}
function editHint(){
 const e=ui.edit
 let note
 if(e.mode==='paste'){
  e.ok=legal(s,e.piece,e.p)
  book.place=e.p
  note=isKnight(s)?'Tap either marker. Both sides can claim it.':isTank(s)?e.ok?'Drag to place. Rotate to change the bounce.':'Find a clear spot for the plate.':e.ok?'Drag or tap to position it.':'Overlap. Choose an open spot.'
  $('applyEdit').disabled=!e.ok
 }else if(e.mode==='erase'){
   note='Tap an asteroid, then tap Erase.'
   $('applyEdit').textContent='Erase #'+(e.index+1)
 }else{
   note=isKnight(s)?'Move the flag on your next battlefield.':isTank(s)?'Take a plate for a bank shot on the next page.':'Tap a rock • '+(s.cuts.some(k=>k.rock===e.index)?'Tunnel inside':'Solid rock')
   if(e.mode==='cut')book.pick=e.index
 }
 $('editHint').textContent=note
 redraw=true
}
function rotatePiece(){
 const e=ui.edit
 if(isTank(s)&&e.mode!=='paste')return
 if(isKnight(s)){
  if(e.mode==='paste'){
   const other=s.bannerSpots.find(pt=>d(pt,e.p)>2)
   if(other){e.p={...other};effect('banner');editHint();persist()}
  }
  return
 }
 if(isTank(s)&&e.mode==='paste'){
  const angle=(e.p.angle+Math.PI/12)%Math.PI
  e.p=findSpot(s,e.piece,e.p.x,e.p.y,angle)||e.p
  effect('plate');editHint();persist();return
 }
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
 }else if(e.mode==='erase'&&!eraserBlock(true)){
   const rock=s.rocks[e.index]
   if(!rock||rock.erased)return
   rock.erased=true;s.used.push('eraser');ui.edit=null
   if(!ui.reduced)ui.fx.push({x:rock.x,y:rock.y,time:performance.now(),type:'stone',team:0})
   scratch(.22,960,.54);save();message('Asteroid erased!','You can still move. Eraser refills next battle.',0,2400)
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
   if(isLand(s))return
   const touched=s.rocks.map((r,i)=>({i,r,dist:d(r,p)})).filter(o=>!o.r.erased&&o.dist<o.r.r+29).sort((a,b)=>a.dist-b.dist)[0]
   if(touched){e.index=touched.i;ding(420,620,.07)}
 }
 editHint()
 if(down)persist()
}
function editKeys(ev){
 if(ev.key==='Escape')return exitEdit()
 if(ev.key==='Enter'){ev.preventDefault();if(!ev.repeat)applyEdit();return}
 if(ev.key.toLowerCase()==='r')return rotatePiece()
 if(ev.key.indexOf('Arrow')!==0)return
 ev.preventDefault()
 const e=ui.edit
 if(e.mode!=='paste'&&isTank(s))return
 if(e.mode!=='paste'||isKnight(s))return rotatePiece()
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
 $('page').classList.toggle('graph',chapter==='tanks')
 const list=chapter==='knights'?knightExamples:chapter==='tanks'?tankExamples:examples
 canvas.setAttribute('aria-label','Practice board. Choose Try it to aim. Use arrows and Enter, drag from the circled '+mode.unit+' or tap a destination.')
 lab=lesson((index+list.length)%list.length,manual,laser,chapter)
 lab.ui.reduced=ui.reduced;lab.time=0;lab.quiet=loop
 $('headnote').querySelector('h1').textContent=lab.title
 $('mapSub').textContent=(lab.index+1)+' / '+list.length+' • '+pages[lab.node].title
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
 const world=isBook(clip[1])?clip[1]:'space'
 if(isBook(world)&&!unsealed())return
 if(tour){resetMotion();leaveBell()}
 resetMotion()
 if(view==='lab'&&chapter!==world)layout('map')
 currentBook=world
 if(chapter!==world){persist();loadNotebook(world)}
 const list=world==='knights'?knightExamples:tankExamples
 const slug=clip[1]==='space'?clip[2]:clip[1]
 const idx=world==='space'?examples.findIndex(d=>d[0]===slug||pages[d[0]].effects[0]===slug):list.findIndex(d=>d[2]===clip[2]||d[0]===clip[2])
 openLab(Math.max(0,idx))
 try{history.replaceState(null,'',location.pathname+location.search)}catch{}
}
window.addEventListener('hashchange',openPracticeLink)
soundButton();layout('map');refreshMap();openPracticeLink();requestAnimationFrame(frame)
if(rehearsal&&view==='map')bellCard()
artwork.then(()=>{
 redraw=true
 if(isBook(chapter)&&view==='map')refreshMap()
})
