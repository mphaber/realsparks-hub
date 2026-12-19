// All distances are in paper coordinates. Both the ghost and the live shot
// consume this same, side-effect-free trajectory. Rails affect the ball only.
const dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)
const redBase={x:96,y:290},blueBase={x:1104,y:290}
function nearest(rail,p){
 const u=Math.cos(rail.angle||0),v=Math.sin(rail.angle||0),half=rail.half||78
 const t=Math.max(-half,Math.min(half,(p.x-rail.x)*u+(p.y-rail.y)*v))
 return {x:rail.x+u*t,y:rail.y+v*t}
}
export function plateFits(s,p){
 if(!p||s.plate||!Number.isFinite(p.x+p.y+(p.angle||0)))return false
 const dx=78*Math.abs(Math.cos(p.angle||0)),dy=78*Math.abs(Math.sin(p.angle||0))
 if(p.x-dx<185||p.x+dx>(s.scoop?830:1015)||p.y-dy<28||p.y+dy>552)return false
 const clear=(q,r)=>!q||dist(nearest(p,q),q)>r+18
 return clear(s.bomb,42)&&clear(s.magnet,57)&&clear(s.scoop,88)&&s.ships.every(q=>clear(q,43))&&
   s.rocks.every(q=>q.erased||clear(q,q.r))&&s.stars.every(q=>clear(q,25))&&
   (s.pipes||[]).every(q=>clear(q,48))&&(s.rails||[]).every(q=>clear(q,q.half+8))
}
// A single roll may hit the same rail twice. Use the exact plate that
// will be taped to the board, including its extra Steel Rivets bank.
export function makePlate(s,p){
 return {x:p.x,y:p.y,angle:p.angle||0,half:78,uses:s.kit?.includes('pencil')?2:1,tape:true}
}
// Aim at the center of the taped rail to preview a bank as it rotates.
// Respect other obstacles so that an obstructed plate shows the obstruction.
export function platePreview(s,p){
 if(!s.bomb||!p)return []
 const a=Math.atan2(p.y-s.bomb.y,p.x-s.bomb.x)
 return rollBomb({...s,plate:makePlate(s,p)},Math.cos(a),Math.sin(a)).path
}
export function rollBomb(s,u,v,damaged=[]){
 const bomb=s.bomb,path=[{x:bomb.x,y:bomb.y}],bounce=[],r=bomb.r||32
 const rails=s.plate?[...s.rails,s.plate]:s.rails
 const base=s.citadel||blueBase,enemy=s.team?redBase:base
 let x=bomb.x,y=bomb.y,left=806,plateHits=0,armor=false,curved=false,ported=false
 const radius=128
 while(left>.01){
  const step=Math.min(3,left)
  left-=step
  if(s.dust&&Math.hypot((x-s.dust.x)/s.dust.rx,(y-s.dust.y)/s.dust.ry)<1)left-=step*5.4
  if(s.magnet){
   const dx=s.magnet.x-x,dy=s.magnet.y-y
   const bend=step*154*(u*dy-v*dx)/Math.pow(dx*dx+dy*dy+85*85,1.5)
   const a=Math.atan2(v,u)+bend
   if(Math.abs(bend)>.001)curved=true
   u=Math.cos(a);v=Math.sin(a)
  }
  let rx=x+step*u,ry=y+step*v,jump=false,bank=false
  if(s.pipes&&!ported){
   const i=s.pipes.findIndex(p=>Math.hypot(rx-p.x,ry-p.y)<=42)
   if(i>=0){
    rx=s.pipes[1-i].x;ry=s.pipes[1-i].y;ported=true;jump=true
   }
  }
  if(s.wrap&&(ry<r||ry>580-r)){ry=ry<r?580-r:r;jump=true}
  if(rx<r||rx>1200-r){u=-u;rx=x+step*u;bank=true}
  if(ry<r||ry>580-r){v=-v;ry=y+step*v;bank=true}
  for(const rail of rails){
   if(rail.tape&&plateHits>=rail.uses)continue
   const q=nearest(rail,{x:rx,y:ry}),dx=rx-q.x,dy=ry-q.y,len=Math.hypot(dx,dy)
   if(len>r+9)continue
   const dot=(dx*u+dy*v)/len
   if(dot>=0)continue
   u-=2*dot*dx/len;v-=2*dot*dy/len
   rx=x+step*u;ry=y+step*v;bank=true
   if(rail.tape)plateHits++
   break
  }
  x=rx;y=ry
  const at={x,y}
  if(jump)at.jump=true
  if(bank){at.bank=true;bounce.push(path.length)}
  path.push(at)
  if(s.scoop&&dist(at,s.scoop)<=s.scoop.r+r){
   armor=!s.team&&x<s.scoop.x&&u>0&&Math.abs(y-s.scoop.y)<=s.scoop.r
   break
  }
  if(dist(at,redBase)<r+63||dist(at,base)<r+63)break
  if(s.ships.some(p=>dist(at,p)<=r+29))break
  if(s.rocks.some((q,i)=>!q.erased&&!(damaged.includes(i)&&q.hp<=1)&&dist(at,q)<=q.r+r))break
 }
 const end={x,y},walls=[],tanks=[]
 for(const [i,q] of s.rocks.entries()){
  if(!q.erased&&q.hp-Number(damaged.includes(i))>0&&dist(end,q)<=radius+q.r)walls.push(i)
 }
 for(const p of s.ships)if(dist(end,p)<=radius+25){
  tanks.push({id:p.i,team:p.team,x:p.x,y:p.y,shield:!!p.armor,destroyed:!p.armor&&p.hp<=1})
 }
 const scored=armor||((!s.scoop||s.team===1)&&dist(end,enemy)<=radius+56)
 return {path,bounce,radius,end,base:scored,armor,tanks,walls,plate:plateHits>0,plateHits,curved,
  ...(plateHits===s.plate?.uses?{folded:{...s.plate}}:{}),...(armor?{scoop:{...s.scoop}}:{})}
}
function nextSpot(s,team){
 const rails=s.plate?[...s.rails,s.plate]:s.rails
 const objects=[...(s.pipes||[]),...(s.magnet?[s.magnet]:[]),...s.stars,...s.ships,...s.rocks.filter(r=>!r.erased)]
 function safe(q){
  if(s.scoop&&q.x>815)return false
  if(s.dust&&Math.hypot((q.x-s.dust.x)/s.dust.rx,(q.y-s.dust.y)/s.dust.ry)<1.15)return false
  if(rails.some(r=>dist(q,nearest(r,q))<66))return false
  return !objects.some(r=>dist(q,r)<(r.r||34)+42)
 }
 const q=s.nextBomb
 if(q&&safe(q))return {x:q.x,y:q.y}
 for(const x of [706,786,626,866,936])for(const y of [290,186,394,91,489]){
  const point={x:team?1200-x:x,y}
  if(safe(point))return point
 }
 // A packed field can block the usual landing spots. Search more finely
 // instead of skipping the reload or dropping the ball on top of a tank.
 for(let x=602;x<950;x+=20)for(let y=56;y<540;y+=20){
  const point={x:team?1200-x:x,y}
  if(safe(point))return point
 }
 return {x:600,y:290}
}
export function refreshDrop(s){
 const q=s.nextBomb
 if(!q)return
 const team=(s.turn+q.due)%2?1-s.team:s.team
 Object.assign(q,nextSpot(s,team))
}
export function burst(s,roll){
 const t=s.team,notes=[]
 for(const i of roll.walls){
  const q=s.rocks[i]
  if(--q.hp<=0)q.erased=true
 }
 for(const a of roll.tanks){
  const p=s.ships.find(p=>p.i===a.id)
  if(p.armor)p.armor=false
  else if(--p.hp<=0){
   s.scars.push({x:p.x,y:p.y,team:p.team})
   s.ships=s.ships.filter(q=>q!==p)
  }
 }
 if(roll.walls.length)notes.push('Wall blasted!')
 if(roll.tanks.some(p=>p.team===t))notes.push('Friendly fire!')
 else if(roll.tanks.length)notes.push('Tank caught in the blast!')
 if(roll.plate&&(s.plate.uses-=roll.plateHits)<=0){s.plate=null;notes.push('Plate folded.')}
 if(roll.armor)s.scoop=null
 if(roll.base){
  if(t===1&&s.hits[1]===1&&s.kit.includes('whiteout')&&!s.used.includes('whiteout')){
   s.used.push('whiteout');notes.unshift('Repair kit saved your bunker!')
  }else{
   if(++s.hits[t]===3)s.winner=t
   notes.unshift(roll.armor?'Armor off! Two more hits to win.':'Bomb hit! '+s.hits[t]+' of 3.')
  }
 }
 s.bomb=null
 if(s.winner===null)s.nextBomb={...nextSpot(s,t),due:s.turn+2}
 return notes.join(' ')||'Boom! A fresh bomb arrives next round.'
}
export function turnRange(s){
 if(!s.team){
  const lanes=s.citadel?[425,290,155,290]:[155,290,425,290]
  for(const target of [s.scoop,s.citadel]){
   if(!target)continue
   // Never roll a target over a parked tank.
   if(!s.ships.some(p=>Math.hypot(p.x-target.x,p.y-target.nextY)<100))target.y=target.nextY
   target.nextY=lanes[Math.ceil(s.turn/2)%4]
  }
 }
 if(s.nextBomb&&s.turn>=s.nextBomb.due){
  const q=nextSpot(s,s.team)
  if(q){s.bomb={...q,r:32};s.nextBomb=null}
 }
}

// Score only shots that the selected tank could actually take. Use contact
// offsets inside the visible bomb rather than a scripted blast direction.
export function gunner(s,rand,fleet,simulate){
 const blue=!!s.team,bunker=blue?redBase:s.citadel||blueBase
 const skill=s.hard ? .92 : .29+s.page*.073
 const needBomb=!blue&&!!s.scoop
 const aim=(p,q)=>Math.atan2(q.y-p.y,q.x-p.x)
 if(s.stage==='move'){
  if(!blue&&s.turn===1&&fleet.some(p=>p.i===1))return {id:1,angle:0,range:310}
  let best=-Infinity,move
  for(const p of fleet){
   const goal=needBomb&&s.bomb?s.bomb:bunker
   const toward=aim(p,goal)
   for(const a of [toward,toward-.62,toward+.62,toward-1.2,toward+1.2,...s.stars.map(q=>aim(p,q))]){
    const act={id:p.i,angle:a+(rand()-.5)*.18,range:116+rand()*193}
    const m=simulate(s,act)
    const advance=dist(p,goal)-dist(m.end,goal)
    const safe=s.bomb&&dist(m.end,s.bomb)<151?-85:0
    const score=.5*advance-.26*dist(m.end,goal)+m.loot.length*116+safe+rand()*(150-65*skill)
    if(score>best){move=act;best=score}
   }
  }
  return move
 }
 const p=fleet.find(p=>p.i===s.locked)
 let best=-Infinity,shot
 const shoot=(angle,weight=0)=>{
  const act={id:p.i,angle,range:975},sim=simulate(s,act),roll=sim.roll
  let value=weight+sim.damaged.length*15
  if(sim.hit?.kind==='ship')value+=63
  if(sim.hit?.kind==='base')value+=115
  if(roll){
   value+=15+roll.walls.length*12
   if(roll.base)value+=roll.armor?500:121
   if(needBomb)value+=45-dist(roll.end,s.scoop)*.08
   for(const q of roll.tanks)value+=q.team===s.team?-90:36
  }
  value+=rand()*(1-skill)*86
  if(value>best){best=value;shot=act}
 }
 const a=aim(p,bunker)
 shoot(a+(rand()-.5)*(blue ? .46 : .19)*(1-skill),4)
 if(blue&&s.turn===2&&s.page<=2&&!s.hard)return {id:p.i,angle:a+.22,range:975}
 for(const q of s.ships)if(q.team!==s.team)shoot(aim(p,q)+(rand()-.5)*.19*(1-skill))
 if(s.bomb){
  const mid=aim(p,s.bomb),width=Math.asin(Math.min(1,34/dist(p,s.bomb)))
  const n=needBomb?15:s.hard?9:blue?4:8
  for(let i=-n;i<=n;i++)shoot(mid+width*i/(n+.35))
 }
 return shot
}
