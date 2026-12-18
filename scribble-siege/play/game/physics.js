import {isKnight,isTank,isLand,raceOf} from './worlds.js'
import {forecast,prepareForecast,resolveForecast,gates,milk,well,horizon,guns} from './campaign.js'
export const W = 1200, H = 580, maxTurns = 30
export const bases = [{x:96,y:290},{x:1104,y:290}]
export const rocks = [
 [600,290,75,2], [401,137,53,12], [799,443,53,29],
 [686,84,36,31], [514,496,36,15]
].map(([x,y,r,seed])=>({x,y,r,seed}))
export const d = (p,q) => Math.hypot(p.x-q.x,p.y-q.y)
export const sign = team => team ? -1 : 1
export const clamp = (x,l,h)=>Math.min(h,Math.max(l,x))
function ship(i,team,x,y){return {i,team,x,y,angle:team?Math.PI:0,armor:false}}
export function fresh(duo=false,starter=0,graph=false) {
 const ships = []
 for(let t=0;t<2;t++) for(const [x,y] of [[175,110],[270,290],[174,470]])
   ships.push(ship(ships.length,t,t?W-x:x,y))
 return {ver:1,duo,starter,graph,turn:1,team:starter,stage:'move',locked:null,hits:[0,0],ships,next:6,
  rocks:rocks.map(a=>({...a})),stars:[{x:425,y:388},{x:775,y:192}],cuts:[],traces:[],events:[],scars:[],winner:null}
}
export function fleet(s,t=s.team){return s.ships.filter(a=>a.team===t&&!a.foot)}
export function rangeCap(s){return s.team===0&&s.kit?.includes('ruler')?434:310}
export function pos(s,i){return s.ships.find(p=>p.i===i)}
export function canBuild(s){
 if(s.stage!=='move'||s.winner!==null)return false
 return isKnight(s)?s.ships.some(p=>p.team===s.team&&p.foot):fleet(s).length<3
}
export function name(s,t) {return s.duo?['Red','Blue'][t]:['You',s.guns||s.stronghold?'Boss':'CPU'][t]}
export function spawnPosition(s){
 let best=null,dist=-1
 for(const [x,y] of [[175,110],[174,470],[229,290],[90,140],[90,440],[262,190],[262,390],[296,282],[71,60],[71,520]]) {
  const a={x:s.team?W-x:x,y}
  const sep=Math.min(500,...s.ships.filter(q=>!q.foot).map(v=>d(a,v)),...(s.rocks||rocks).filter(v=>!v.erased).map(v=>d(a,v)-v.r+16),...(s.guns?guns:[]).map(v=>d(a,v)-14))
  if(sep>110)return a
  if(sep>dist){best=a;dist=sep}
 }
 return best
}
// The same arc sampler is used for the pencil guide, a live flick and CPU decisions.
export function simulate(s,action){
 const {id,angle,range}=action
 const mover=pos(s,id), t=s.team, shooting=s.stage==='shoot'
 if(!mover||mover.foot||mover.team!==t||(shooting&&s.locked!==id))throw new Error('Invalid ship')
 let x=mover.x,y=mover.y,u=Math.cos(angle),v=Math.sin(angle)
 const radius=shooting?2:26, endPad=shooting?6:46
 const path=[{x,y}],cuts=[],bounce=[],loot=[]
 const rocks=s.rocks, kit=t===0?s.kit||[]:[],f=forecast(s),effect=f&&!f.warn?f.kind:null
 const knight=isKnight(s),tank=isTank(s),race=raceOf(s,t)
 const distance=knight?405:tank?(mover.kind==='heavy'?187:307):({skimmer:418.5,shell:263.5,prism:279}[race]||310)
 const cap=distance*rangeCap(s)/310*(effect==='rally'?2:1), loss=kit.includes('pencil')?.525:1.75
 const shotRange=tank?(mover.kind==='heavy'?1130:865):race==='skimmer'?829:975
 let left=shooting?shotRange*(effect==='ammo'?1.5:1):clamp(range*(cap/310),0,cap), hit=null, lastRock=-1, jumped=false,ported=false
 let bank=kit.includes('band'),rescued=false,freeRock=-1
 let piercing=Number(mover.kind==='heavy')+Number(kit.includes('pencil'))
 const damaged=[]
 let sling=-1,fallAt=-1,curved=false
 const holes=rocks.map((_,i)=>s.cuts.filter(k=>k.rock===i))

 for(let n=0;left>0.1 && n<650;n++) {
   const step=Math.min(2.5,left)
   left-=step
   if(effect==='gravity'){
     // Use the component perpendicular to the flight path. A direct hit flies
     // straight into the shadow. A grazing pass gains range only once.
     const dx=well.x-x,dy=well.y-y,r=Math.hypot(dx,dy)
     const strength=clamp((282-r)/97,0,1)*(shooting?52:68)
     const bend=step*strength*(u*dy-v*dx)/Math.pow(r*r+28*28,1.5)
     if(Math.abs(bend)>.001)curved=true
     const a=Math.atan2(v,u)+bend
     u=Math.cos(a);v=Math.sin(a)
     if(sling<0&&r<=146){
       sling=path.length
       left+=shooting?128:180
     }
   }
   if(!shooting&&['milk','bog','dust'].includes(effect)&&Math.hypot((x-milk.x)/126,(y-milk.y)/100)<1)left-=step*2.35
   let rx=x+u*step,ry=y+v*step
   jumped=false
   if(((effect==='portal'||effect==='pipe')&&shooting||effect==='arch'&&knight)&&!ported){
    const gate=gates.findIndex(g=>(rx-g.x)**2+(ry-g.y)**2<35**2)
    if(gate>=0){
     rx=gates[1-gate].x+35*u;ry=gates[1-gate].y+35*v;ported=true;jumped=true
    }
   }
   if(shooting&&effect==='fold'&&(ry<endPad||ry>H-endPad)){
    ry=ry<endPad?H-endPad:endPad;jumped=true
   }
   if(rx<endPad||rx>W-endPad||ry<endPad||ry>H-endPad){
     if(rx<endPad||rx>W-endPad)u=-u
     if(ry<endPad||ry>H-endPad)v=-v
     rx=x+u*step;ry=y+v*step
     bounce.push(path.length)
     if((shooting||knight)&&bank){left+=(shooting?shotRange:cap)*.5;bank=false}
   }
   const at={x:rx,y:ry}
   if(jumped)at.jump=true
   if(effect==='gravity'&&Math.hypot(rx-well.x,ry-well.y)<=horizon){
     hit={kind:'void'};fallAt=path.length;path.push(at)
     const theta=Math.atan2(ry-well.y,rx-well.x)
     const dir=Math.sign((rx-well.x)*v-(ry-well.y)*u)||1
     for(let j=1;j<=66;j++){
       const f=j/66,angle=theta+dir*f*f*5.9,rad=(1-f)*horizon
       x=well.x+rad*Math.cos(angle);y=well.y+rad*Math.sin(angle)
       path.push({x,y})
     }
     break
   }
   if(shooting){
     let found=-1
     for(let i=0;i<rocks.length;i++){
       const r=rocks[i]
       if(r.erased)continue
       if((rx-r.x)**2+(ry-r.y)**2>r.r*r.r)continue
       if(tank){
         if(damaged.includes(i))continue
         damaged.push(i)
         if(piercing>0&&r.hp<=1){piercing--;continue}
         hit={kind:'cover',id:i};break
       }
       if(race==='prism'&&freeRock<0)freeRock=i
       found=i
       const solid=!holes[i].some(c=>(rx-c.x)**2+(ry-c.y)**2<15**2)
       if(solid){
         if(i!==freeRock)left-=step*loss
         if(lastRock!==i||!cuts.length||d(at,cuts.at(-1))>5)
           cuts.push({...at,rock:i,index:path.length})
       }
     }
     lastRock=found
     if(!hit)for(const p of s.ships)if(p.team!==t && (rx-p.x)**2+(ry-p.y)**2 < 29**2){hit={kind:'ship',id:p.i};break}
     const b=bases[1-t], shield=s.hits[t]===0
     if(!hit&&s.guns&&t===0){
       const gun=guns.findIndex((g,i)=>s.guns[i]&&(rx-g.x)**2+(ry-g.y)**2<=48**2)
       if(gun>=0)hit={kind:'gun',gun}
       else if((rx-b.x)**2+(ry-b.y)**2<=73**2)hit={kind:s.guns.some(Boolean)?'guard':'base'}
     }else if(!hit&&((rx-b.x)/(shield?81:64))**2+((ry-b.y)/(shield?81:44))**2<=1)hit={kind:'base'}
   }else{
     // Move to contact, then reflect the remaining momentum along the tangent.
     if(knight){
       if(s.captive&&d(s.captive,at)<53)rescued=true
       const victim=s.ships.find(p=>p.team!==t&&!p.foot&&d(p,at)<55)
       if(victim)hit={kind:'ship',id:victim.i}
       else if(d(at,bases[1-t])<=100)hit={kind:'base'}
       if(hit){x=rx;y=ry;path.push(at);break}
     }
     let bumper=null
     for(const r of rocks) if(!r.erased&&(rx-r.x)**2+(ry-r.y)**2<(r.r+radius-3)**2){bumper=r;break}
     if(!bumper&&s.guns)bumper=guns.find((g,i)=>s.guns[i]&&d(g,at)<79)
     if(!bumper) for(const b of bases)if(!(knight&&b===bases[1-t])&&(rx-b.x)**2+(ry-b.y)**2<107**2){bumper=b;break}
     if(!bumper) for(const p of s.ships)if(!p.foot&&p.i!==id&&(rx-p.x)**2+(ry-p.y)**2<55**2){bumper=p;break}
     if(bumper){
       const len=d(at,bumper)||1, nx=(rx-bumper.x)/len,ny=(ry-bumper.y)/len
       const k=u*nx+v*ny
       if(k<0){
         u-=2*k*nx;v-=2*k*ny
         left*=knight?(kit.includes('pencil')&&bumper.r?1:.68):.46
         if(knight&&bank){left+=cap*.5;bank=false}
         bounce.push(path.length)
         if(bounce.length>5)break
         continue
       }
     }
     for(let i=0;i<s.stars.length;i++)if(d(at,s.stars[i])<=43&&!loot.includes(i)&&!mover.armor&&!loot.length)loot.push(i)
   }
   x=rx;y=ry;path.push(at)
   if(hit)break
 }
 return {id,shooting,path,hit,cuts,bounce,loot,damaged,rescued,sling,fallAt,curved,charge:knight,angle:Math.atan2(v,u),end:{x,y}}
}
function event(s,body){s.events.push({turn:s.turn,team:s.team,body});return body}
export function addShip(s,kind='light') {
 if(!canBuild(s))return
 if(isKnight(s)){
  const p=s.ships.find(q=>q.team===s.team&&q.foot)
  remount(s,p)
  return event(s,'A rider remounted. Rallying used this turn.')
 }
 const place=spawnPosition(s)
 const p=ship(s.next++,s.team,place.x,place.y)
 if(isTank(s)){p.kind=kind;p.hp=kind==='heavy'?2:1}
 s.ships.push(p)
 return event(s,'Reinforcement ready. Building used this turn.')
}
function remount(s,p){
 Object.assign(p,spawnPosition(s),{foot:false,angle:p.team?Math.PI:0,armor:false})
}
function dismount(p){
 if(p.armor){p.armor=false;return false}
 p.foot=true;p.angle=p.team?0:Math.PI
 return true
}
function charge(s,unit,sim){
 const {hit,end,angle,loot,rescued}=sim
 Object.assign(unit,end,{angle})
 let text=sim.bounce.length?'Banked the charge.':'Charge complete.'
 if(loot.length){unit.armor=true;s.stars.splice(loot[0],1);text='Armor! Score once without losing your horse.'}
 if(hit?.kind==='ship'){
   const rival=pos(s,hit.id)
   text=dismount(rival)?'The rival is walking back to the castle.':'The rider lost their armor.'
 }
 if(hit?.kind==='base'){
   const prevent=s.team===1&&s.hits[1]===1&&s.kit?.includes('whiteout')&&!s.used.includes('whiteout')
   if(prevent)s.used.push('whiteout')
   else if(++s.hits[s.team]===3)s.winner=s.team
   const onFoot=dismount(unit)
   text=prevent?'White-out repaired the castle.':onFoot?'Castle hit! This knight walks home.':'Castle hit! Armor kept the rider mounted.'
   // Back clear of the drawbridge so the next forward flick can score again.
   if(!onFoot){unit.x+=unit.team?48:-48}
 }
 if(rescued&&s.captive){
   const p=spawnPosition(s)
   s.ships.push(ship(s.next++,s.team,p.x,p.y));s.captive=null
   text=(hit?'Impact and rescue! ':'Rescue! ')+'A new rider joins your castle.'
 }
 return event(s,text)
}
export function apply(s,sim){
 const {path,id,hit,cuts,angle,loot,end,shooting}=sim
 const t=s.team, unit=pos(s,id)
 const trace=path.filter((_,i)=>path[i].jump||path[i+1]?.jump||i%5===0||i===path.length-1||sim.bounce.includes(i))
 s.traces.push({turn:s.turn,team:t,shot:shooting,path:trace,hit:hit?.kind||null})
 if(hit?.kind==='void'){
   if(shooting){s.cuts.push(...cuts);return event(s,'The black hole swallowed the shot.')}
   s.ships=s.ships.filter(p=>p!==unit)
   for(const index of loot)s.stars.splice(index,1)
   return event(s,'Ship swallowed! Build a replacement at your base.')
 }
 if(sim.charge)return charge(s,unit,sim)
 for(const i of sim.damaged||[]){
   const r=s.rocks[i];r.hp--;if(r.hp<=0)r.erased=true
 }
 if(hit?.kind==='cover')return event(s,s.rocks[hit.id].erased?'The wall absorbed the shell and collapsed.':'Sandbags held. One more hit breaks the wall.')
 if(!shooting){
   Object.assign(unit,end,{angle})
   for(const index of loot){unit.armor=true;s.stars.splice(index,1)}
   s.stage='shoot';s.locked=id
   return event(s,sim.sling>=0?'Gravity assist. Flick again to shoot.':loot.length?'Armor collected. It blocks one shot.':sim.bounce.length?'Banked the move.':'Moved into position.')
 }
 unit.angle=path.length>1?Math.atan2(path[1].y-unit.y,path[1].x-unit.x):angle
 s.cuts.push(...cuts)
 if(!hit)return event(s,cuts.length?'Tunnel carved. Shots travel farther through it.':'Shot missed the target.')
 if(hit.kind==='ship'){
   const victim=pos(s,hit.id)
   if(victim.armor){victim.armor=false;return event(s,'Armor blocked the shot.')}
   if(isTank(s)&&victim.hp>1){victim.hp--;return event(s,'Heavy tank damaged. One more hit destroys it.')}
   s.scars.push({x:victim.x,y:victim.y,team:victim.team})
   s.ships=s.ships.filter(p=>p!==victim)
   return event(s,isTank(s)?'Tank destroyed. Only bunker hits score.':'Ship down. Only base hits score.')
 }
 if(hit.kind==='guard')return event(s,'The eye is shielded. Hit both cannons first.')
 if(hit.kind==='gun'){
   s.guns[hit.gun]=false;s.hits[t]++
   return event(s,s.guns.some(Boolean)?'Cannon down. Hit the other purple cannon.':'Both cannons down. Shoot the eye!')
 }
 if(t===1&&s.hits[1]===1&&s.kit?.includes('whiteout')&&!s.used.includes('whiteout')){
   s.used.push('whiteout')
   return event(s,'White-out repaired that hit. One charge spent.')
 }
 const h=++s.hits[t]
 if(h===3)s.winner=t
 if(isTank(s))return event(s,'Bunker hit! '+h+' of 3.')
 return event(s,['','Shield down!  1 of 3 base hits.','Base hit!  2 of 3. One more to win.','Direct hit!  3 of 3.'][h])
}
export function advance(s){
 if(s.turn===maxTurns&&s.winner===null)s.winner=s.guns||s.stronghold?1:s.hits[0]===s.hits[1]?2:Number(s.hits[1]>s.hits[0])
 if(s.winner!==null){s.stage='done';return}
 // Riders on foot move home between their own turns and remount automatically.
 if(isKnight(s))for(const p of s.ships){
   if(p.team!==s.team||!p.foot)continue
   const b=bases[p.team],dist=d(p,b)
   if(dist<329)remount(s,p)
   else{p.x+=256*(b.x-p.x)/dist;p.y+=256*(b.y-p.y)/dist}
 }
 const change=resolveForecast(s)
 if(change)event(s,change.text)
 s.team=1-s.team;s.turn++;s.stage='move';s.locked=null
 prepareForecast(s)
 return change
}
export function cpuAction(s,rand=Math.random){
 const f=fleet(s),enemy=bases[1-s.team]
 if(!f.length||(!isKnight(s)&&s.stage==='move'&&f.length===1&&rand()<.22))return {build:true,kind:rand()<.54?'heavy':'light'}
 if(isKnight(s)){
  let top=-Infinity,best
  const skill=s.hard?1:.45+(s.page||3)*.055
  for(const p of f){
   const aim=Math.atan2(enemy.y-p.y,enemy.x-p.x)
   const paths=[aim,aim-.35,aim+.35,aim-.72,aim+.72,aim-1.13,aim+1.13]
   for(const q of [...s.stars,...(s.captive?[s.captive]:[])])paths.push(Math.atan2(q.y-p.y,q.x-p.x))
   for(const a of paths){
    const action={id:p.i,angle:a+(rand()-.5)*.16,range:166+rand()*144}
    const sim=simulate(s,action)
    const score=-(d(sim.end,enemy)*.66)+Number(sim.rescued)*79+sim.loot.length*104+
      (sim.hit?.kind==='base'?480:sim.hit?.kind==='ship'?85:0)+rand()*356*(1.17-skill)-sim.bounce.length*20
    if(score>top){top=score;best=action}
   }
  }
  return best
 }
 if(s.stage==='move'){
  // Favor advancing into open space. Never simulate another player's turn.
  let best=-Infinity,choice
  for(const p of f){
    const toward=Math.atan2(enemy.y-p.y,enemy.x-p.x)
    for(const a of [toward,toward+0.59,toward-0.59,toward+1.04,toward-1.04,...s.stars.map(star=>Math.atan2(star.y-p.y,star.x-p.x))]){
      let act={id:p.i,angle:a+(rand()-.5)*.22,range:105+rand()*185}
      const sim=simulate(s,act)
      const score= (d(p,enemy)-d(sim.end,enemy))*.93 - d(sim.end,enemy)*.22+sim.loot.length*153+rand()*154-(sim.hit?.kind==='void'?10000:0)
      if(score>best){choice=act;best=score}
    }
  }
  return choice
 }
 const p=pos(s,s.locked), targets=fleet(s,1-s.team)
 const baseDistance=d(p,enemy)
 let target=enemy
 if(targets.length&&(baseDistance>875||rand()<(baseDistance>660?.48:.22))){
    target=targets.sort((a,b)=>d(a,p)-d(b,p))[0]
 }
 const angle=Math.atan2(target.y-p.y,target.x-p.x)
 const dev=(target===enemy?0.24:0.105)*(s.page ? (s.hard?.83:1)*(s.page===1?2.35:1.92-.136*s.page) : 1)
 if(s.node&&s.page===1&&s.turn===2&&s.hits[1]===0){
   const aim=Math.atan2(enemy.y-p.y,enemy.x-p.x)
   return {id:p.i,angle:aim+.16,range:975}
 }
 return {id:p.i,angle:angle+(rand()-.5)*dev,range:975}
}
