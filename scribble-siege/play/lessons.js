// These short exercises own a throwaway board. Both modes use the normal
// arc sampler, collision detection, event resolution and renderer.
import {createBoard,tape,prepareForecast,forecast,pages,phenomena,milk,gates} from './campaign.js'
import {fresh,simulate,apply,advance,clamp,pos,d} from './physics.js'
import {outcomeEffects,tankEffects} from './ink.js'
export const examples=[
 ['storm','Block one circle. The other becomes rock.','Move onto a circle to stop a meteor.',0,.14,169],
 ['twins','The shot keeps its direction through the rings.','Fire into either ring to use the other exit.',1,.081,310,true],
 ['spill','Chocolate milk slows ships. Lasers fly through.','Flick through the spill to feel the slowdown.',1,0,310],
 ['fold','Shots leaving a striped edge return opposite.','Fire through a striped edge. Ships bounce.',1,-.665,310,true],
 ['orbit','Skim the rim for a boost. Avoid the core.','Aim just outside the rim. Red means danger.',1,.42,310],
 ['queen','The live cannons fire along the red lanes.','Move the circled ship out of the red lane.',0,.83,200]
]
export function lesson(index,manual=false,laser=false,chapter='space'){
 if(chapter==='tanks')return tankLesson(index,manual)
 if(chapter==='knights')return knightLesson(index,manual)
 const [node,description,instructions,id,angle,range,shot]=examples[index]
 const data=pages[node],kind=data.effects[0],title=phenomena[kind][0],instant=kind==='meteor'||kind==='guns'
 const s=createBoard(fresh(),{path:Array(node==='queen'?5:node==='storm'||node==='orbit'?1:node==='twins'?2:3),items:['protractor'],choice:node})
 const pilot=pos(s,id)
 if(node==='twins')pilot.y=195
 if(node==='fold')pilot.x=377
 if(node==='queen'){pilot.y=150;pos(s,2).y=430}
 if(node==='spill'){pilot.x=315;pilot.y=290}
 const shooting=!!(shot||laser)
 if(shooting){s.stage='shoot';s.locked=id}
 const start=instant?4:5
 s.turn=start;prepareForecast(s)
 const ui={selected:id,fx:[],fly:null,reduced:false,preview:null}
 const target={id,angle:laser&&node==='orbit'?.50:angle,range}
 let sim=simulate(s,target),result='',end=0
 const wait=node==='orbit'?2770:1560
 const demo={s,ui,kind,title,node,index,manual,laser,pilot,target,description,instructions,shooting,sim,phase:'',headline:'',detail:'',length:wait+2650}
 let applied=false,release=manual?Infinity:wait,flight=1050,signals=new Set()
 function signal(key,sound,fn){if(!signals.has(key)){signals.add(key);fn(sound)}}
 function aim(a,length){
   if(applied||release!==Infinity)return
   target.angle=a;target.range=clamp(length,14,310)
   demo.sim=sim=simulate(s,target)
   demo.aimed=true
 }
 function launch(time){
   if(release!==Infinity)return
   release=time
   flight=ui.reduced?50:sim.fallAt>=0?1110:950
 }
 function tick(time,play=()=>{}){
   if(!manual&&node==='orbit'){
     s.turn=time<820?3:time<1640?4:5
     ui.openAt=(s.turn-3)*820
     signal(s.turn,['seed','grow','gravity'][s.turn-3],play)
   }
   if(!manual&&kind==='portal'&&time>=800)ui.openAt=800
   if(!manual&&kind==='milk'&&time>=800)signal('milk','splash',play)
   const warning=forecast(s)?.warn&&node==='orbit'
   if(!manual&&!instant&&node!=='orbit'&&time<800)s.turn=4
   else if(!manual&&!instant&&node!=='orbit')s.turn=5
   const prepping=!manual&&time<(node==='orbit'?1640:instant?410:800)
   const elapsed=time-release,live=elapsed>=0
   if(!live){
     ui.preview=prepping||manual&&!demo.aimed?null:sim
     demo.phase=manual?'Try it':warning?'Opens in '+(5-s.turn)+(s.turn===3?' turns':' turn'):prepping?'Warning':shooting?'Aim a shot':'Aim a move'
     demo.headline=manual?(shooting?'Tap to fire':'Tap to move'):demo.phase
     demo.detail=manual&&laser&&kind==='milk'?'Shoot through the milk. Your laser keeps its range.':manual?instructions:description
     if(manual&&demo.aimed&&sim.fallAt>=0)demo.headline=shooting?'Shot lost!':'Ship lost!'
     else if(manual&&demo.aimed&&sim.sling>=0)demo.headline='Slingshot!'
     return
   }
   ui.selected=null;ui.preview=null
   if(elapsed<flight){
     signal('launch',shooting?'redLaser':'redJet',play)
     const u=elapsed/flight,at=Math.floor((sim.path.length-1)*u)
     ui.fly={sim,at};demo.phase=demo.headline=shooting?'Firing':'In flight'
     if(sim.sling>=0&&at>=sim.sling&&sim.fallAt<0)signal('slingshot','sling',play)
     if(sim.fallAt>=0&&at>=sim.fallAt)signal('sink','sink',play)
     if(!signals.has('warp')){
       const j=sim.path.findIndex(p=>p.jump)
       if(j>0&&at>=j){
         signal('warp','warp',play)
         if(!ui.reduced&&kind==='portal')ui.fx.push({type:'warp',time,entry:sim.path[j-1],exit:sim.path[j]})
       }
     }
     if(sim.cuts[0]?.index<=at)signal('drill','drill',play)
     return
   }
   if(!applied){
     end=release+flight;applied=demo.done=true
     ui.fly=null
     const message=apply(s,sim)
     if(instant){
       const change=advance(s)
       ui.fx=outcomeEffects(change,end)
       if(kind==='guns'){
         result=pos(s,id)?'Dodged!':'Ship hit!'
         demo.detail=pos(s,id)?'The other ship stayed in the lane and was hit.':'Red lanes hit your ships. Your base is safe.'
       }else{
         const n=change.landed.length
         result=n===2?'Two new rocks':n?'One blocked!':'Both blocked!'
         demo.detail=n===2?'Either fleet can block a landing.':'A ship in a circle prevents the rock from landing.'
       }
       play(kind==='guns'?'breach':'rockfall')
     }else if(sim.hit?.kind==='void'){
       result=shooting?'Shot swallowed!':'Ship swallowed!'
       demo.detail='Even an armored ship is lost inside the core.'
     }else if(shooting){
       result=sim.hit?.kind==='base'?'Base hit!':sim.hit?'Ship hit!':sim.cuts.length?'Tunnel carved':'Missed!'
       if(sim.hit){ui.fx.push({...sim.end,time:end,type:'hit',team:0});play(sim.hit.kind==='base'?'shield':'hit')}
       demo.detail=manual?message:description
     }else if(kind==='milk'){
       const lost=rangeLost(sim)
       result=lost?'Slowed down!':'Clear flight'
       demo.detail=lost?'The spill cuts your move short. Try a shot.':'A ship only slows while inside the puddle.'
       play('coast')
     }else{
       result=sim.sling>=0?'Slingshot!':'Clear flight'
       demo.detail=sim.sling>=0?'The rim gives ships and shots extra range.':'Skim closer for a boost. Watch the guide.'
     }
   }
   demo.phase=demo.headline=result
   function rangeLost(path){return path.path.some(p=>Math.hypot((p.x-milk.x)/126,(p.y-milk.y)/100)<1)}
 }
 Object.assign(demo,{aim,launch,tick})
 return demo
}

// Short challenges, each with a fresh copy of one real campaign page.
// The last pair use the same bell and fire timing as a normal charge.
export const knightExamples=[
 ['meadow',1,'banner','Capture the banner','Ride through the cage and flag in one flick.','Charge through the flag to turn it red.'],
 ['meadow',1,'return','The shortcut','Hold the banner through Blue’s reply.','Ride into the blue castle while the flag is red.'],
 ['wood',2,'roots','Wild growth','A knight on a sprout stops a tree growing.','Stop inside a marked circle.'],
 ['ford',2,'bog','Flood tide','Water cuts a long charge short.','Charge through the river, then try the bank.'],
 ['tilt',3,'spell','The Wizard’s ink','The arrow turns a charge in midair.','Cross the violet arrow to change direction.'],
 ['abbey',4,'arch','Magic arches','Enter either arch. Ride out of its twin.','Aim through the nearest arch.'],
 ['marsh',4,'mire','The Mire','Skirt the mud to reach the captive.','Free the captive in a single charge.'],
 ['pass',5,'bell','The dragon bell','A ringing bell tells the dragon where to aim.','Charge through the bell to call the dragon.'],
 ['keep',6,'fire','Dragon fire','One chain left. Leave the marked lane.','Get clear before the dragon breathes fire.']
]
function knightLesson(index,manual){
 const [node,page,kind,title,description,instructions]=knightExamples[index]
 const s=createBoard(fresh(),{world:'knights',choice:node,path:Array(page-1),items:['protractor']})
 const id=1,pilot=pos(s,id)
 // Clear the line for the featured move. Keep the actual collision shapes,
 // page rules and field coordinates, even on a phone in portrait mode.
 s.ships=s.ships.filter(p=>p.i===id||p.i===3)
 s.stars=[]
 if(kind!=='banner'&&kind!=='mire')s.captive=null
 if(kind!=='banner'&&kind!=='return')s.banner=null
 const target={id,angle:0,range:310}
 const place=(x,y)=>Object.assign(pilot,{x,y})
 const aimThrough=(p,extra=0)=>{
   target.angle=Math.atan2(p.y-pilot.y,p.x-pilot.x)
   target.range=clamp((d(p,pilot)+extra)*310/405,14,310)
 }
 const clearLane=(a,b)=>{
   const dx=b.x-a.x,dy=b.y-a.y
   s.rocks=s.rocks.filter(r=>{
    const f=clamp(((r.x-a.x)*dx+(r.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1)
    return Math.hypot(r.x-a.x-f*dx,r.y-a.y-f*dy)>r.r+55
   })
 }
 s.turn=kind==='roots'?4:5
 if(kind==='banner'){
   clearLane(pilot,s.banner);aimThrough(s.banner,73)
 }else if(kind==='return'){
   s.banner.team=0
   place(734,290);clearLane(s.banner,{x:1010,y:290})
 }else if(kind==='roots'){
   prepareForecast(s)
   clearLane(pilot,s.incoming[0]);aimThrough(s.incoming[0])
 }else if(kind==='bog'){
   place(s.pool.x-s.pool.rx-124,s.pool.y)
   clearLane(pilot,{x:pilot.x+405,y:pilot.y})
 }else if(kind==='spell'){
   place(s.spell.x-190,s.spell.y);target.range=211
   clearLane(pilot,s.spell)
   clearLane(s.spell,{x:s.spell.x+260*Math.cos(s.spell.angle),y:s.spell.y+260*Math.sin(s.spell.angle)})
 }else if(kind==='arch'){
   place(gates[0].x-200,gates[0].y);target.range=229
   clearLane(pilot,gates[0]);clearLane(gates[1],{x:gates[1].x+280,y:gates[1].y})
 }else if(kind==='mire'){
   const p=s.pool,y=p.y>290?p.y-p.ry-55:p.y+p.ry+55
   place(p.x-179,y)
   s.captive={x:p.x+173,y}
   clearLane(pilot,s.captive);aimThrough(s.captive,20)
 }else if(kind==='bell'){
   const b=s.bells[0]
   place(b.x-255,b.y);clearLane(pilot,b);aimThrough(b,30)
 }else if(kind==='fire'){
   Object.assign(pos(s,3),{x:918,y:478})
   s.bells[1].burnt=true;s.hits[0]=1
   s.flame={index:0,due:s.turn}
   const b=s.bells[0]
   place(b.x+(s.mouth.x-b.x)*.27,b.y+(s.mouth.y-b.y)*.27)
   const safe={x:pilot.x-105,y:pilot.y+(pilot.y>290?-156:156)}
   clearLane(pilot,safe);aimThrough(safe)
 }
 prepareForecast(s)
 const ui={selected:id,fx:[],fly:null,reduced:false,preview:null}
 const wait=1720
 let sim=simulate(s,target),release=manual?Infinity:wait,flight=950,applied=false,reply=false
 const demo={s,ui,kind,title,node,index,manual,laser:false,pilot,target,description,instructions,shooting:false,sim,phase:'',headline:'',detail:'',length:wait+flight+(kind==='return'?3200:2470)}
 const played=new Set()
 function aim(a,length){
  if(applied||release!==Infinity)return
  target.angle=a;target.range=clamp(length,14,310)
  demo.sim=sim=simulate(s,target);demo.aimed=true
 }
 function launch(t){
  if(release===Infinity)release=t
 }
 function tell(head,detail){
  demo.headline=demo.phase=head;demo.detail=detail
 }
 function tick(time,play=()=>{}){
  const once=cue=>{if(!played.has(cue)){played.add(cue);play(cue)}}
  if(ui.reduced)flight=50
  const elapsed=time-release
  if(elapsed<0){
   const warn=!manual&&time<700&&['bog','spell','arch','mire'].includes(kind)
   if(kind!=='roots')s.turn=warn?4:5
   ui.preview=warn||manual&&!demo.aimed?null:sim
   tell(manual?'Flick to charge':warn?'Watch the page':'Aim the charge',manual?instructions:description)
   return
  }
  ui.selected=null;ui.preview=null
  if(elapsed<flight){
   once('gallop')
   const at=Math.floor((sim.path.length-1)*(1-(1-elapsed/flight)**2))
   ui.fly={sim,at}
   tell('Charge!',description)
   if((kind==='spell'||kind==='arch')&&!played.has('wizard')&&sim.path.some((q,i)=>i<=at&&(q.jump||q.spell)))once('wizard')
   return
  }
  if(!applied){
   applied=demo.done=true;ui.fly=null
   const before=s.rocks.length
   apply(s,sim)
   if(kind==='banner'){
    if(sim.banner)once('banner')
    else if(sim.rescued)once('horn')
    tell(sim.banner?sim.rescued?'Rescue and capture!':'Flag captured!':'Missed the flag',sim.banner?'If you score, Blue has one turn to steal it.':'Pass through the pennant to claim it.')
   }else if(kind==='return'){
    if(sim.hit?.kind==='base'){
     once('clang');advance(s);reply=true
     tell('Castle hit!','Blue has one turn to steal your shortcut.')
    }else tell('Try again','Aim straight at the blue castle gate.')
   }else if(kind==='roots'){
    const change=advance(s)
    ui.fx=outcomeEffects(change,time);once('brambles')
    const blocked=s.rocks.length-before<2
    tell(blocked?'Growth blocked!':'Two trees grew',blocked?'The other circle grows a tree.':'Stop inside a circle before the trees appear.')
   }else if(kind==='bog'||kind==='mire'){
    const p=s.pool,wet=sim.path.some(q=>Math.hypot((q.x-p.x)/p.rx,(q.y-p.y)/p.ry)<1)
    if(wet)once('splash')
    if(kind==='mire'&&sim.rescued){once('horn');tell('Rescued!','A new rider joins your side.')}
    else if(kind==='mire')tell(wet?'Stuck in the mud':'Try again','Skirt the mud to reach the cage.')
    else tell(wet?'Slowed by water':'Dry footing',wet?'The bank lets you charge farther.':'The banks keep your full charge.')
   }else if(kind==='spell'||kind==='arch'){
    const spell=kind==='spell',ok=spell?sim.spell:sim.path.some(p=>p.jump)
    if(ok)once('wizard')
    tell(ok?spell?'Spell cast!':'Through the arch!':'Try again',ok?spell?'Follow the arrow to charge around a corner.':'The exit keeps your direction.':instructions)
   }else if(kind==='bell'){
    if(s.flame){once('bell');advance(s);tell('Bell rung!','Dodge the marked lane on your next turn.')}
    else tell('Try again',instructions)
   }else if(kind==='fire'){
    const change=advance(s)
    ui.fx=outcomeEffects(change,time);once('fire')
    const hit=change?.sparks?.some(p=>p.team===0)
    tell(hit?'Caught in the fire!':'Drawbridge down!',hit?'Leave the lane before the dragon breathes.':'Now ride across the bridge to win.')
   }
  }
  if(reply&&elapsed>=flight+875){
   // A short Blue reply leaves the pennant alone so the scorer can return.
   const blue=pos(s,3)
   apply(s,simulate(s,{id:blue.i,angle:Math.PI,range:57}))
   advance(s);reply=false
   once('banner');ui.selected=id
   if(s.lastReturn?.forward)tell('Ready at midfield!','Blue left your flag alone. Ride again right away.')
   else tell('Ready again!','If the flag is blocked, you start at home.')
  }
  if(kind==='fire'&&elapsed>=flight+396)once('drawbridge')
 }
 Object.assign(demo,{aim,launch,tick})
 return demo
}

// Each lesson starts at the second flick of a real Heavy turn. The same
// shell contact, bomb roll and blast are used for practice and scoring.
export const tankExamples=[
 ['depot',1,'bomb','Bumper Bomb','A center hit sends the bomb straight ahead.','Shoot through the center of the striped bomb.'],
 ['quarry',2,'bank','Bank shot','An off-center hit sends the bomb toward the rail.','Aim just off center, away from the steel rail.'],
 ['quarry',2,'plate','Taped plate','Tape down a plate for a new angle around the wall.','Aim just off center, away from the taped plate.'],
 ['dunes',2,'dust','Deep sand','Sand brakes the bomb. Use the short roll.','Aim dead center to blast the wall by the sand.'],
 ['foundry',3,'magnet','Magnet','Roll away from the magnet. It pulls the bomb back.','Clip the side facing the magnet to offset its pull.'],
 ['canal',4,'drain','Drain shortcut','The drains carry the bomb past the wall.','Roll the bomb straight into the nearer drain.'],
 ['crossing',4,'wrap','Striped edges','Roll off one striped edge to return opposite.','Clip the bomb off center to reach a striped edge.'],
 ['front',5,'scoop','Crack the armor','Only a bomb in the open scoop cracks the armor.','Aim just off center, away from the scoop.'],
 ['fort',6,'citadel','Iron Citadel','Armor off! The arrow shows the next stop.','Aim past the bomb at the bunker itself.']
]
function tankLesson(index,manual){
 const [node,page,kind,title,description,instructions]=tankExamples[index]
 const s=createBoard(fresh(),{world:'tanks',choice:node,path:Array(page-1),items:['protractor']})
 const id=1,pilot=pos(s,id)
 s.ships=s.ships.filter(p=>p.i===id||p.i===3)
 s.stars=[]
 let before
 if(kind==='citadel'){
   // The scoop came off on Red's previous shot. Show the end of Blue's
   // turn, then let the normal turn change move the target and reload.
   s.scoop=null;s.hits[0]=1;s.turn=4;s.team=1
   s.citadel.y=290;s.citadel.nextY=155
   s.bomb=null;s.nextBomb={x:706,y:290,due:5}
   before={...s,citadel:{...s.citadel},ships:s.ships.map(p=>({...p})),traces:[]}
   advance(s)
 }
 if(kind==='plate')tape(s,{kind:'plate'},{x:840,y:482,angle:0})
 const target={id,angle:0,range:310}
 apply(s,simulate(s,target))
 if(kind==='scoop')target.angle=.112
 if(kind==='magnet')target.angle=-.12
 if(kind==='plate')target.angle=-.17
 if(kind==='bank'||kind==='wrap')target.angle=.155
 if(kind==='citadel')target.angle=Math.atan2(s.citadel.y-pilot.y,s.citadel.x-pilot.x)
 const ui={selected:id,fx:[],fly:null,reduced:false,preview:null}
 const wait=before?2520:1720,played=new Set()
 let sim=simulate(s,target),release=manual?Infinity:wait
 const demo={s,ui,kind,title,node,index,manual,laser:false,pilot,target,description,instructions,shooting:true,sim,phase:'',headline:'',detail:'',length:wait+3870}
 function aim(angle,length){
   if(release!==Infinity)return
   target.angle=angle;target.range=clamp(length,14,310)
   demo.sim=sim=simulate(s,target);demo.aimed=true
 }
 function launch(t){
   if(release===Infinity)release=t
 }
 function tell(head,detail){demo.headline=demo.phase=head;demo.detail=detail}
 const inSand=p=>s.dust&&Math.hypot((p.x-s.dust.x)/s.dust.rx,(p.y-s.dust.y)/s.dust.ry)<1
 function result(){
   const r=sim.roll
   if(kind==='citadel'&&(sim.hit?.kind==='base'||r?.base))return tell('Citadel hit!','One more hit. Watch the arrow for its next stop.')
   if(!r){
     if(sim.hit?.kind==='guard')return tell('Armor held','A shell alone won’t work. Bomb the scoop.')
     if(sim.hit?.kind==='base')return tell('Direct hit!','Now try reaching the bunker with the bomb.')
     return tell('Try again',instructions)
   }
   if(r.armor)return tell('Armor cracked!','Two hits on the bunker will finish the job.')
   if(r.tanks.some(p=>p.team===0))return tell('Friendly fire!','Keep your tanks outside the blast circle.')
   if(kind==='dust'&&r.path.some(inSand))return r.walls.length?tell('Wall blasted!','The bunker is in range of your next shell.'):tell('Short roll','Aim through the middle to blast the wall.')
   if(kind==='plate'&&r.plate)return tell(r.base?'Banked it!':'Plate used','One bounce folds the taped plate away.')
   if(kind==='bank'&&r.bounce.some(i=>d(r.path[i],s.rails[0])<128))return tell(r.base?'Banked it!':'Off the rail!',r.base?'The fixed rail stays for the next turn.':'Try a little closer to the center.')
   if(kind==='magnet'&&r.curved)return tell(r.base?'Curve shot!':'Magnetic pull','Roll away from the magnet to fight its pull.')
   if((kind==='drain'||kind==='wrap')&&r.path.some(p=>p.jump)){
     return tell(r.base?'Shortcut hit!':'Through!',kind==='drain'?'The bomb keeps its direction at the exit.':'Only the bomb crosses the striped edge.')
   }
   if(kind==='bomb'&&r.base)return tell('Bunker hit!','The next bomb arrives after Blue’s turn.')
   if(r.base)return tell('Bunker hit!','Try again with the trick shown in the demo.')
   tell('Try again',instructions)
 }
 function tick(time,play=()=>{}){
   if(demo.done)return
   const once=key=>{if(!played.has(key)){played.add(key);play(key)}}
   const elapsed=time-release
   if(elapsed<0){
     const showOld=before&&!manual&&!ui.reduced&&time<800
     demo.s=showOld?before:s;ui.selected=showOld?null:id
     ui.preview=showOld?null:sim
     tell(showOld?'Watch the arrow':manual?'Flick to fire':'Line up the shot',manual?instructions:description)
     return
   }
   demo.s=s;ui.selected=null;ui.preview=null
   const r=sim.roll,flight=ui.reduced?40:470,rollTime=ui.reduced?40:865
   once('cannon')
   if(elapsed<flight){
     ui.fly={sim,at:Math.floor(elapsed/flight*(sim.path.length-1))}
     tell('Fire!',description)
     return
   }
   if(r){
     once('rolling')
     const progress=clamp((elapsed-flight)/rollTime,0,1)
     const rollAt=Math.floor((1-(1-progress)**1.25)*(r.path.length-1))
     if(r.bounce[0]<=rollAt)once('plate')
     if(r.curved&&progress>.22)once('magnet')
     if(s.dust&&r.path.some((p,i)=>i<=rollAt&&inSand(p)))once('grit')
     if(r.path.some((p,i)=>i<=rollAt&&p.jump))once(s.wrap?'warp':'drain')
     if(elapsed<flight+rollTime){
       ui.fly={sim,at:sim.path.length-1,rollAt}
       tell('Rolling!',description)
       return
     }
   }
   demo.done=true;ui.fly=null
   apply(s,sim)
   if(r){
     once(r.armor?'scoop':'burst')
     ui.fx.push(...tankEffects(sim,time,0,s))
   }else if(sim.hit){
     once(sim.hit.kind==='base'?'breach':'clang')
     ui.fx.push({...sim.end,type:'hit',team:0,time})
   }
   s.stage='move';s.locked=null
   result()
 }
 return Object.assign(demo,{aim,launch,tick})
}
