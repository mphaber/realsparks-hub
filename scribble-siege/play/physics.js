import {rollBomb,burst,turnRange,gunner,refreshDrop} from './ordnance.js'
import {isKnight,isTank,isLand,raceOf} from './worlds.js'
import {forecast,prepareForecast,resolveForecast,inFlame,gates,milk,well,horizon,guns} from './campaign.js'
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
export function rangeCap(s,mover){
 if(s.team!==0||!s.kit?.includes('ruler'))return 310
 if(isTank(s))return mover?.kind==='light'&&!s.used.includes('ruler')?372:310
 if(isKnight(s))return s.used.includes('ruler')?310:372
 return 434
}
export function pos(s,i){return s.ships.find(p=>p.i===i)}
export function canBuild(s){
 if(s.stage!=='move'||s.winner!==null)return false
 return !isKnight(s)&&fleet(s).length<3
}
export function name(s,t) {return s.duo?['Red','Blue'][t]:['You',s.guns||s.stronghold?'Boss':'CPU'][t]}
export function spawnPosition(s,team=s.team){
 if(isKnight(s)){
  const clear=(x,y,spacing)=>{
    const a={x:team?W-x:x,y}
    if(d(a,bases[team])<108||inFlame(s,a))return
    if(s.ships.some(p=>!p.foot&&d(a,p)<spacing))return
    if(s.rocks.some(r=>!r.erased&&d(a,r)<r.r+33))return
    if(s.mouth&&d(a,s.mouth)<95)return
    if(s.incoming?.some(r=>d(a,r)<r.r+45))return
    if(s.stars.some(r=>d(a,r)<51))return
    return a
  }
  for(const [x,y] of [[270,290],[175,110],[174,470],[90,140],[90,440],[265,175],[265,405],[73,64],[73,516]]){
   const a=clear(x,y,83)
   if(a)return a
  }
  // The opponent could camp on a home spot. Scan for a clear slot rather
  // than losing a turn or placing two riders on top of each other.
  for(let x=60;x<=450;x+=24)for(let y=60;y<=520;y+=24){
   const a=clear(x,y,60)
   if(a)return a
  }
 }

 let best=null,dist=-1
 for(const [x,y] of [[175,110],[174,470],[229,290],[90,140],[90,440],[262,190],[262,390],[296,282],[71,60],[71,520]]) {
  const a={x:s.team?W-x:x,y}
  if(s.scoop&&Math.hypot(a.x-s.scoop.x,a.y-s.scoop.y)<112)continue
  if(s.citadel&&Math.hypot(a.x-s.citadel.x,a.y-s.citadel.y)<115)continue
  if((s.bomb||s.nextBomb)&&d(a,s.bomb||s.nextBomb)<83)continue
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
 const cap=distance*rangeCap(s,mover)/310, loss=kit.includes('pencil')?.525:1.75
 const shotRange=tank?(mover.kind==='heavy'?1130:865):race==='skimmer'?829:975
 let left=shooting?shotRange*(effect==='ammo'?1.5:1):clamp(range*(cap/310),0,cap), hit=null, lastRock=-1, jumped=false,ported=false
 let roll=null,bank=!knight&&!tank&&kit.includes('band'),rescued=false,freeRock=-1
 let banner=false,bell=null,spell=false,archBlocked=false,spurs=knight&&kit.includes('pencil')
 let inFlag=!!(s.banner&&d(mover,s.banner)<48)
 const locked=knight&&t===0&&s.bells?.some(b=>!b.burnt)
 const pool=effect==='bog'||effect==='mire'?s.pool:null
 let piercing=Number(mover.kind==='heavy')+Number(!tank&&kit.includes('pencil'))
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
   if(pool&&Math.hypot((x-pool.x)/pool.rx,(y-pool.y)/pool.ry)<1)left-=step*(effect==='bog'?1.35:1.95)
   if(!shooting&&effect==='milk'&&Math.hypot((x-milk.x)/126,(y-milk.y)/100)<1)left-=step*2.35
   let rx=x+u*step,ry=y+v*step
   jumped=false
   if(((effect==='portal'||effect==='pipe')&&shooting||effect==='arch'&&knight)&&!ported){
    const gate=gates.findIndex(g=>(rx-g.x)**2+(ry-g.y)**2<35**2)
    if(gate>=0){
     const exit={x:gates[1-gate].x+35*u,y:gates[1-gate].y+35*v}
     ported=true
     // A short charge must not stack two friendly knights at the exit.
     // A rider already inside the arch when it opens can still ride out.
     if(knight&&s.ships.some(p=>p.team===t&&p.i!==id&&!p.foot&&d(p,exit)<55)){
      if(d({x,y},gates[gate])>=35){archBlocked=true;break}
     }else{rx=exit.x;ry=exit.y;jumped=true}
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
     if(s.bomb&&d(at,s.bomb)<=s.bomb.r+radius){
      // Solve the entry point on the circle instead of snapping to a step.
      // A tiny rounding error near the rim changes the whole bank.
      const dx=s.bomb.x-x,dy=s.bomb.y-y,along=dx*u+dy*v
      const k=along-Math.sqrt(Math.max(0,(s.bomb.r+radius)**2-(dx*v-dy*u)**2))
      x+=k*u;y+=k*v
      path.push({x,y});hit={kind:'bomb'}
      roll=rollBomb(s,(s.bomb.x-x)/(s.bomb.r+radius),(s.bomb.y-y)/(s.bomb.r+radius),damaged)
      break
     }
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
     const b=s.citadel&&!t?s.citadel:bases[1-t], shield=s.hits[t]===0
     if(!hit&&s.scoop&&!t&&d(at,s.scoop)<=s.scoop.r)hit={kind:'guard'}
     if(!hit&&s.guns&&t===0){
       const gun=guns.findIndex((g,i)=>s.guns[i]&&(rx-g.x)**2+(ry-g.y)**2<=48**2)
       if(gun>=0)hit={kind:'gun',gun}
       else if((rx-b.x)**2+(ry-b.y)**2<=73**2)hit={kind:s.guns.some(Boolean)?'guard':'base'}
     }else if(!hit&&((rx-b.x)/(shield?81:64))**2+((ry-b.y)/(shield?81:44))**2<=1)hit={kind:s.scoop&&!t?'guard':'base'}
   }else{
     // Move to contact, then reflect the remaining momentum along the tangent.
     if(knight){
       if(s.captive&&d(s.captive,at)<53)rescued=true
       if(s.banner){
         const inside=d(s.banner,at)<=48
         if(inside&&!inFlag&&s.banner.team!==t)banner=true
         inFlag=inside
       }
       if(!t&&s.bells&&bell===null){
         const i=s.bells.findIndex((b,i)=>!b.burnt&&s.flame?.index!==i&&d(b,at)<=52)
         if(i>=0)bell=i
       }
       if(effect==='spell'&&!spell&&d(at,s.spell)<=45){
         u=sign(t)*Math.cos(s.spell.angle);v=sign(t)*Math.sin(s.spell.angle)
         left+=165;spell=true;at.spell=true
       }
       const victim=s.ships.find(p=>p.team!==t&&!p.foot&&d(p,at)<55)
       if(victim)hit={kind:'ship',id:victim.i}
       else if(d(at,bases[1-t])<=100)hit={kind:locked?'guard':'base'}
       if(hit){
        if(hit.kind==='base'||(!victim?.armor&&hit.kind!=='guard')){x=rx;y=ry;path.push(at)}
        break
       }
     }
     let bumper=null
     for(const r of rocks) if(!r.erased&&(rx-r.x)**2+(ry-r.y)**2<(r.r+radius-3)**2){bumper=r;break}
     if(!bumper&&s.guns)bumper=guns.find((g,i)=>s.guns[i]&&d(g,at)<79)
     if(!bumper&&s.bomb&&d(s.bomb,at)<s.bomb.r+radius)bumper=s.bomb
     if(!bumper&&s.scoop&&d(s.scoop,at)<s.scoop.r+radius)bumper=s.scoop
     if(!bumper) for(const b of (s.citadel?[bases[0],s.citadel]:bases))if(!(knight&&b===bases[1-t])&&(rx-b.x)**2+(ry-b.y)**2<107**2){bumper=b;break}
     if(!bumper) for(const p of s.ships)if(!p.foot&&p.i!==id&&(rx-p.x)**2+(ry-p.y)**2<55**2){bumper=p;break}
     if(bumper){
       const len=d(at,bumper)||1, nx=(rx-bumper.x)/len,ny=(ry-bumper.y)/len
       const k=u*nx+v*ny
       if(k<0){
         u-=2*k*nx;v-=2*k*ny
         if(spurs&&bumper.kind==='tree')spurs=false
         else left*=knight?.68:.46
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
 return {id,shooting,path,hit,cuts,bounce,loot,damaged,rescued,...(roll?{roll}:{}),...(knight?{banner,bell,spell}:{}),...(archBlocked?{archBlocked}:{}),sling,fallAt,curved,charge:knight,angle:Math.atan2(v,u),end:{x,y}}
}
function event(s,body){s.events.push({turn:s.turn,team:s.team,body});return body}
export function addShip(s,kind='light') {
 if(!canBuild(s))return
 const place=spawnPosition(s)
 const p=ship(s.next++,s.team,place.x,place.y)
 if(isTank(s)){p.kind=kind;p.hp=kind==='heavy'?2:1}
 s.ships.push(p)
 return event(s,'Reinforcement ready. Building used this turn.')
}
// Resolve the banner only once Blue (or Red) has had a full reply. A
// dismounted rider is off the board until its next turn, never a blocker.
function remount(s,p){
 const b=s.banner
 const forward=p.scored&&b?.team===p.team
 let place
 if(forward&&!s.ships.some(v=>!v.foot&&d(v,b)<55)){
  // Return just behind the flag. It stays visible and the horse never
  // recaptures it automatically simply by moving away from a neutral post.
  for(const [x,y] of [[-72,0],[-56,48],[-56,-48],[0,72],[0,-72]]){
   const a={x:b.x+sign(p.team)*x,y:b.y+y}
   if(a.y<46||a.y>H-46||inFlame(s,a))continue
   if(s.ships.some(v=>!v.foot&&d(a,v)<61)||s.rocks.some(r=>!r.erased&&d(a,r)<r.r+33))continue
   if([...s.stars,...(s.captive?[s.captive]:[]),...(s.bells||[])].some(q=>d(a,q)<55))continue
   if(s.incoming?.some(r=>d(a,r)<r.r+40))continue
   place=a
   if(!p.team&&s.kit?.includes('band')&&!s.used.includes('band'))s.used.push('band')
   else b.team=null
   break
  }
 }
 Object.assign(p,place||spawnPosition(s,p.team),{foot:false,angle:p.team?Math.PI:0,armor:false})
 delete p.scored
 return !!place
}
// Classic saves from the Space release may contain half-finished walks.
// Campaign scorers must still wait for the opposing reply before returning.
export function normalizeKnights(s){
 if(isKnight(s)&&!s.node)for(const p of s.ships)if(p.foot)remount(s,p)
 return s
}
function charge(s,unit,sim){
 const {hit,end,angle,loot,rescued,banner,bell}=sim
 Object.assign(unit,end,{angle})
 const notes=[]
 if(!s.team&&s.kit?.includes('ruler')&&!s.used.includes('ruler'))s.used.push('ruler')
 if(loot.length){unit.armor=true;s.stars.splice(loot[0],1);notes.push('Armor on!')}
 if(banner){
   s.banner.team=s.team
   notes.push('Banner claimed!')
 }
 if(rescued&&s.captive){
   const p=spawnPosition(s)
   s.ships.push(ship(s.next++,s.team,p.x,p.y));s.captive=null
   notes.push('A new knight joins the castle.')
 }
 if(hit?.kind==='ship'){
   const rival=pos(s,hit.id)
   if(rival.armor){rival.armor=false;notes.push('Shield broken!')}
   else {rival.foot=true;notes.push('Rival sent home!')}
 }
 if(hit?.kind==='guard')notes.push('Gate locked. Ring the gold bell!')
 if(hit?.kind==='base'){
   const prevent=s.team===1&&s.hits[1]===1&&s.kit?.includes('whiteout')&&!s.used.includes('whiteout')
   if(prevent)s.used.push('whiteout')
   else if(++s.hits[s.team]===3)s.winner=s.team
   if(s.winner===null){
    unit.foot=true
    unit.scored=true
   }
   notes.unshift(prevent?'Stone mason repaired your castle.':s.winner!==null?'Castle taken!':
    s.banner?.team===s.team?'Castle hit! Hold the banner for a forward return.':'Castle hit! Ready at home next turn.')
 }
 if(bell!=null){
   const shot={index:bell,due:s.turn+2}
   if(s.flame)s.followFlame=shot
   else s.flame=shot
   notes.unshift('Bell rung! Dodge the fire on your next turn.')
 }
 if(sim.archBlocked)notes.unshift('A friendly knight is blocking the far arch.')
 if(sim.spell&&!notes.length)notes.push('The Wizard bent your charge!')
 return event(s,notes.join(' ')||(sim.bounce.length?'Banked the charge.':'Charge complete.'))
}
export function apply(s,sim){
 const {path,id,hit,cuts,angle,loot,end,shooting}=sim
 const t=s.team, unit=pos(s,id)
 const trace=path.filter((_,i)=>path[i].jump||path[i+1]?.jump||i%5===0||i===path.length-1||sim.bounce.includes(i))
 const history={turn:s.turn,team:t,shot:shooting,path:trace,hit:hit?.kind||null}
 if(isTank(s)&&s.node)history.id=id
 if(sim.roll)history.roll=sim.roll.path.filter((p,i,a)=>i%5===0||p.jump||a[i+1]?.jump||p.bank||i===a.length-1)
 s.traces.push(history)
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
   if(isTank(s)&&unit.kind==='light'&&!t&&s.kit?.includes('ruler')&&!s.used.includes('ruler'))s.used.push('ruler')
   Object.assign(unit,end,{angle})
   if(s.nextBomb)refreshDrop(s)
   for(const index of loot){unit.armor=true;s.stars.splice(index,1)}
   s.stage='shoot';s.locked=id
   return event(s,sim.sling>=0?'Gravity assist. Flick again to shoot.':loot.length?'Armor collected. It blocks one shot.':sim.bounce.length?'Banked the move.':'Moved into position.')
 }
 unit.angle=path.length>1?Math.atan2(path[1].y-unit.y,path[1].x-unit.x):angle
 s.cuts.push(...cuts)
 if(!hit)return event(s,cuts.length?'Tunnel carved. Shots travel farther through it.':'Shot missed the target.')
 if(hit.kind==='bomb')return event(s,burst(s,sim.roll))
 if(hit.kind==='ship'){
   const victim=pos(s,hit.id)
   if(victim.armor){victim.armor=false;return event(s,'Armor blocked the shot.')}
   if(isTank(s)&&victim.hp>1){victim.hp--;return event(s,'Heavy tank damaged. One more hit destroys it.')}
   s.scars.push({x:victim.x,y:victim.y,team:victim.team})
   s.ships=s.ships.filter(p=>p!==victim)
   return event(s,isTank(s)?'Tank destroyed. Only bunker hits score.':'Ship down. Only base hits score.')
 }
 if(hit.kind==='guard'&&s.scoop)return event(s,'Armor held. Roll the bomb into the scoop!')
 if(hit.kind==='guard')return event(s,'The eye is shielded. Hit both cannons first.')
 if(hit.kind==='gun'){
   s.guns[hit.gun]=false;s.hits[t]++
   return event(s,s.guns.some(Boolean)?'Cannon down. Hit the other purple cannon.':'Both cannons down. Shoot the eye!')
 }
 if(t===1&&s.hits[1]===1&&s.kit?.includes('whiteout')&&!s.used.includes('whiteout')){
   s.used.push('whiteout')
   return event(s,isTank(s)?'Repair kit saved your bunker!':'White-out repaired that hit. One charge spent.')
 }
 const h=++s.hits[t]
 if(h===3)s.winner=t
 if(isTank(s))return event(s,'Bunker hit! '+h+' of 3.')
 return event(s,['','Shield down!  1 of 3 base hits.','Base hit!  2 of 3. One more to win.','Direct hit!  3 of 3.'][h])
}
export function advance(s){
 if(s.turn===maxTurns&&s.winner===null)s.winner=s.guns||s.stronghold?1:s.hits[0]===s.hits[1]?2:Number(s.hits[1]>s.hits[0])
 if(s.winner!==null){s.stage='done';return}
 const change=resolveForecast(s)
 if(change)event(s,change.text)
 s.team=1-s.team;s.turn++;s.stage='move';s.locked=null
 if(isTank(s)&&s.node)turnRange(s)
 if(isKnight(s)){
   s.lastReturn=null
   for(const p of s.ships){
    if(p.team!==s.team||!p.foot)continue
    const scored=!!p.scored
    const forward=remount(s,p)
    if(scored)s.lastReturn={id:p.i,team:p.team,x:p.x,y:p.y,forward}
   }
 }
 prepareForecast(s)
 return change
}
export function cpuAction(s,rand=Math.random){
 const f=fleet(s),enemy=bases[1-s.team]
 if(!f.length||(!isKnight(s)&&s.stage==='move'&&f.length===1&&rand()<.22))return {build:true,kind:rand()<.54?'heavy':'light'}
 if(isTank(s)&&s.node)return gunner(s,rand,f,simulate)
 if(isKnight(s)){
  // Let the opening cavalry lesson breathe. Show a star pickup instead of
  // knocking the suggested first rider straight back to the castle.
  if(s.team===1&&s.turn===2&&s.node==='meadow'&&!s.hard&&f.some(p=>p.i===4)){
   return {id:4,angle:Math.PI+.37,range:270}
  }
  let top=-Infinity,best
  const skill=s.hard?1:.31+(s.page||3)*.075
  const guardKeep=s.team===1&&s.node==='keep'
  const threats=guardKeep?fleet(s,0).filter(p=>p.x>500):[]
  const bells=!s.team&&s.bells?s.bells.filter((q,i)=>!q.burnt&&s.flame?.index!==i):[]
  const goals=bells.length?bells:[enemy]
  const toward=q=>Math.min(...goals.map(g=>d(g,q)))
  const steal=s.banner&&s.banner.team!==s.team
  const deny=steal&&s.ships.some(q=>q.team!==s.team&&q.scored)
  const sky=forecast(s),live=sky&&!sky.warn?sky.kind:null
  const targets=[...goals,...s.stars,...(s.captive?[s.captive]:[]),
   ...(steal?[s.banner]:[]),...(live==='arch'?gates:[]),...(live==='spell'?[s.spell]:[])]
  for(const p of f){
   const aim=Math.atan2(enemy.y-p.y,enemy.x-p.x)
   const paths=[aim-.35,aim+.35,aim-.72,aim+.72,aim-1.13,aim+1.13]
   for(const q of targets)paths.push(Math.atan2(q.y-p.y,q.x-p.x))
   for(const q of s.hard?fleet(s,1-s.team):threats)paths.push(Math.atan2(q.y-p.y,q.x-p.x))
   for(const a of paths){
    const action={id:p.i,angle:a+(rand()-.5)*(.33-.24*skill),range:142+skill*101+rand()*(168-101*skill)}
    const sim=simulate(s,action)
    const danger=(inFlame(s,sim.end)?1:0)-(inFlame(s,p)?1:0)
    const points=sim.bell!==null?500:sim.hit?.kind==='base'?480:sim.hit?.kind==='ship'?70:sim.hit?.kind==='guard'?-60:0
    // Guards can challenge a rider on the approach to the drawbridge. They
    // cannot undo the bell's signal or replace a destroyed chain.
    const defend=guardKeep&&sim.hit?.kind==='ship'&&sim.end.x>500?(s.hard?240:165):0
    const flag=sim.banner?(deny?209:81)*skill:0
    const score=toward(p)*.17-toward(sim.end)*.64+Number(sim.rescued)*79+sim.loot.length*90+
      points+flag+defend+rand()*370*(1.14-skill)-sim.bounce.length*16-danger*(p.armor?75:178)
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
