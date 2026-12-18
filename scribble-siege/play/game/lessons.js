// These short exercises own a throwaway board. Both modes use the normal
// arc sampler, collision detection, event resolution and renderer.
import {createBoard,prepareForecast,forecast,pages,phenomena,milk} from './campaign.js'
import {fresh,simulate,apply,advance,clamp,pos} from './physics.js'
import {outcomeEffects} from './ink.js'
export const examples=[
 ['storm','Block one circle. The other becomes rock.','Move onto a circle to stop a meteor.',0,.14,169],
 ['twins','The shot keeps its direction through the rings.','Fire into either ring to use the other exit.',1,.081,310,true],
 ['spill','Chocolate milk slows ships. Lasers fly through.','Flick through the spill to feel the slowdown.',1,0,310],
 ['fold','Shots leaving a striped edge return opposite.','Fire through a striped edge. Ships bounce.',1,-.665,310,true],
 ['orbit','Skim the rim for a boost. Avoid the core.','Aim just outside the rim. Red means danger.',1,.42,310],
 ['queen','The live cannons fire along the red lanes.','Move the circled ship out of the red lane.',0,.83,200]
]
export function lesson(index,manual=false,laser=false){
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
