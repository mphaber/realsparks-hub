import {landPages,routesByWorld,extraEvents,landLoadout,setFleet,isLand,isTank,isKnight} from './worlds.js'
// Each row of the notebook is a choice for one page. Two routes merge again on the next page.
export const routes=[['launch'],['storm','orbit'],['twins'],['spill','fold'],['belt'],['queen']]
export const routeFor=book=>routesByWorld[book.world]||routes
export const pages={
 ...landPages,
 launch:{title:'First Flight',color:'#48c5bb',detail:'Punch a tunnel. Take a piece of this page with you.',effects:[],layout:null},
 storm:{title:'Rockfall',color:'#ed8244',detail:'Two new rocks land where the red circles appear.',effects:['meteor'],layout:[[558,250,65],[663,426,60],[425,460,48],[762,113,55],[454,91,35]]},
 orbit:{title:'Gravity Well',color:'#a88adf',detail:'Skim the rim for a boost. The black center eats ships and shots.',effects:['gravity'],layout:[[445,218,48],[756,360,50],[697,103,48],[498,474,58],[840,195,34]]},
 twins:{title:'Twin Suns',color:'#f7b52c',detail:'Send a shot into one portal and out the other.',effects:['portal'],layout:[[608,268,77],[477,101,47],[805,418,53],[688,140,35],[411,450,39]]},
 spill:{title:'Chocolate Milk Break',color:'#bf7449',detail:'Spilled chocolate milk slows ships. Lasers fly straight through.',effects:['milk'],layout:[[410,113,58],[624,124,45],[741,329,63],[519,457,56],[840,504,36]]},
 fold:{title:'Paper Fold',color:'#52b3e4',detail:'Shots cross the marked edges and emerge opposite.',effects:['fold'],layout:[[469,145,54],[600,290,80],[728,439,54],[365,452,39],[858,125,38]]},
 belt:{title:'The Gauntlet',color:'#9dc450',detail:'Three anomalies in succession. Watch the forecast.',effects:['meteor','gravity','portal'],layout:[[517,135,61],[657,413,62],[845,412,43],[376,312,43],[665,95,37],[548,501,39]]},
 queen:{title:'The Dreadnought',color:'#aa7ada',detail:'Knock out both purple cannons, then hit the eye.',effects:['guns'],layout:[[593,234,68],[436,450,49],[775,425,48],[442,126,38],[731,91,35]]}
}
export const gear={
 pencil:['Mechanical pencil','Drill through rock with 70% less range loss.'],
 protractor:['Protractor','See the full path of your shot before you fire.'],
 eraser:['Pink eraser','Erase one asteroid per battle before moving.'],
 ruler:['Ruler','Move up to 40% farther on a long flick.'],
 marker:['Highlighter','Reveal a bonus armor star near your fleet.'],
 whiteout:['White-out','Automatically repair your second base hit once per battle.'],
 carbon:['Carbon paper','Start every battle with a fourth ship.'],
 band:['Rubber band','Your first bank off a page edge adds 50% shot range.']
}
export const phenomena={
 ...extraEvents,
 meteor:['Meteor shower','Fresh rock lands on the red circles. Move there to block it.'],
 gravity:['Black hole','Ships and shots curve. Skim the rim for a boost. The center swallows ships, even with armor.'],
 portal:['Wormholes','Shots jump between the twin rings and keep their direction.'],
 milk:['Milk spill','Ships slow in the chocolate milk. Shots keep their full range.'],
 fold:['Paper fold','Shots crossing a striped edge emerge on the opposite edge.'],
 guns:['Cannon fire','Move out of the red lanes. A live cannon hits ships, never your base.']
}
export const awards=[
 ['tunnel','Tunnel maker','Carve a tunnel in any campaign battle.','pencil'],
 ['first','First victory','Win the first page.','protractor'],
 ['pasted','Cut & paste','Tape a rock onto a new page.','eraser'],
 ['star','Star catcher','Collect an armor star.','marker'],
 ['third','Halfway home','Win three pages in a campaign.','ruler'],
 ['bank','Bank artist','Score a base hit off a page edge.','band'],
 ['fifth','Final approach','Win five pages.','whiteout'],
 ['boss','Fleet captain','Defeat the Dreadnought.','carbon']
]
export const guns=[{x:1040,y:150},{x:1040,y:430}]
export const horizon=48
export const well={x:602,y:288},gates=[{x:442,y:223},{x:779,y:319}],milk={x:506,y:285}
export function newBook(hard=false,world="space",race="human"){
 return {v:2,hard,world,race,seed:Math.floor(Math.random()*900000),path:[],items:[],stage:'map',piece:null,board:null,choice:(routesByWorld[world]||routes)[0][0],starter:null,stats:{hits:0,ships:0,cuts:0,stars:0,pastes:0,retries:0},earned:[]}
}
export function profiles(){return {stickers:[],runs:0,discovered:[],best:0}}
export const starters=album=>awards.filter(a=>album.stickers.includes(a[0])).map(a=>a[3])
export function unlock(book,album,key){
 if(album.stickers.includes(key))return
 album.stickers.push(key);book.earned.push(key)
}
export function rewards(book){
 const ids=Object.keys(gear).filter(id=>!book.items.includes(id))
 let seed=book.seed+11331*book.path.length+book.board.node.charCodeAt(0)
 const out=[]
 while(out.length<3&&ids.length){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  out.push(ids.splice(Math.floor(seed/4294967296*ids.length),1)[0])
 }
 return out
}
export function createBoard(s,book){
 const node=book.choice,data=pages[node]
 s.node=node;s.page=book.path.length+1;s.kit=book.items.slice();s.used=[];s.hard=book.hard
 if(data.layout)s.rocks=data.layout.map(([x,y,r],i)=>({x,y,r,seed:node.charCodeAt(0)+i*37}))
 landLoadout(s,data.world||book.world)
 if(s.kit.includes('carbon'))s.ships.push({i:s.next++,team:0,x:92,y:isKnight(s)?150:426,angle:0,armor:false,kind:isTank(s)?'light':undefined,hp:1})
 setFleet(s,book.race)
 if(s.page===6&&isLand(s))s.stronghold=true
 if(s.kit.includes('marker'))s.stars.push({x:276,y:180})
 if(node==='queen'){
   s.guns=[true,true]
   s.ships.find(p=>p.i===3).x=867
   s.ships.find(p=>p.i===5).x=867
   s.ships.find(p=>p.i===4).x=891
 }
 if(s.rocks){
   const near=(p,q,pad)=>Math.hypot(p.x-q.x,p.y-q.y)<(q.r||0)+pad
   for(const star of s.stars){
    const tries=[{...star},...(star.x>600?[{x:834,y:256},{x:851,y:403},{x:673,y:205},{x:814,y:95},{x:820,y:475}]:[]),{x:342,y:362},{x:794,y:194},{x:489,y:353},{x:784,y:482},{x:354,y:102},{x:845,y:236},{x:334,y:458}]
    const ok=tries.find(a=>![...s.rocks,...(s.captive?[s.captive]:[]),...s.stars.filter(k=>k!==star),...s.ships].some(q=>near(a,q,58)))
    if(ok)Object.assign(star,ok)
   }
 }
 prepareForecast(s)
 return s
}
export function forecast(s){
 if(!s.node||s.winner!==null)return null
 const queue=pages[s.node].effects
 if(!queue.length||s.turn<3)return null
 if(s.guns&&!s.guns.some(Boolean))return null
 // In the Gauntlet the meteor landing only needs one turn pair before the next warning.
 const elapsed=s.turn-3+(queue.length>1&&s.turn>=7?2:0)
 const n=Math.floor(elapsed/6)
 if(['meteor','roots','sand'].includes(queue[0])&&n>=queue.length)return null
 const phase=elapsed%6,kind=queue[n%queue.length]
 if(['meteor','roots','sand','fire','barrage'].includes(kind)&&phase>=2)return null
 if(kind==='guns'&&phase>=2)return null
 return {kind,warn:phase<2,turns:phase<2?2-phase:6-phase,title:phenomena[kind][0],detail:phenomena[kind][1]}
}
export function prepareForecast(s){
 const f=forecast(s)
 if(f&&['meteor','roots','sand'].includes(f.kind)&&f.warn&&!s.incoming){
   const pts=[[338,133],[764,458],[850,87],[332,493],[606,207],[535,397],[676,152],[449,281],[768,272],[606,485],[603,89],[347,196],[836,383],[327,370],[840,77]]
   s.incoming=[]
   for(const [x,y] of pts){
    if(pages[s.node].effects.some(k=>['portal','arch','pipe'].includes(k))&&[...gates,well].some(g=>Math.hypot(g.x-x,g.y-y)<112))continue
    if([...s.rocks,...s.stars,...(s.captive?[s.captive]:[]),...s.incoming].some(p=>Math.hypot(p.x-x,p.y-y)<(p.r||27)+58))continue
    s.incoming.push({x,y,r:42,seed:731+x,kind:isKnight(s)?'tree':isTank(s)?'bag':undefined,hp:1})
    if(s.incoming.length===2)break
   }
 }
}
export function resolveForecast(s){
 const f=forecast(s)
 if(!f||!f.warn||f.turns!==1)return
 if(['meteor','roots','sand'].includes(f.kind)){
   const land=s.incoming.filter(a=>!s.ships.some(p=>Math.hypot(a.x-p.x,a.y-p.y)<a.r+44))
   s.rocks.push(...land);s.incoming=null
   if(isLand(s))return {kind:f.kind,text:land.length?'New cover on the field.':'The landing was blocked.'}
   return {kind:'meteor',landed:land,text:land.length?'Fresh rock has landed.':'Your ships blocked the meteors.'}
 }
 if(f.kind==='gravity'){
   // Clear the shadow on ignition, including ships parked during the countdown.
   const lost=s.ships.filter(p=>Math.hypot(p.x-well.x,p.y-well.y)<=horizon)
   if(lost.length){
     s.ships=s.ships.filter(p=>!lost.includes(p))
     return {kind:'gravity',lost,text:lost.length===1?'A ship was swallowed as the core opened.':'The core swallowed '+lost.length+' ships.'}
   }
   return {kind:'gravity',text:'Skim the rim. The black center swallows ships and shots.'}
 }
 if(f.kind==='fire'||f.kind==='barrage'){
   const sparks=[]
   for(const p of [...s.ships]){
    if(p.team||p.foot||!guns.some(g=>Math.abs(p.y-g.y)<45))continue
    sparks.push({x:p.x,y:p.y})
    if(p.armor)p.armor=false
    else if(isKnight(s))p.foot=true
    else if(--p.hp<=0){s.ships=s.ships.filter(q=>q!==p);s.scars.push({x:p.x,y:p.y,team:0})}
   }
   return {kind:f.kind,sparks,text:sparks.length?'You were caught in the volley.':'Your troops are safe.'}
 }
 if(f.kind==='guns'){
   const sparks=[]
   for(const p of [...s.ships]){
    if(p.team||!guns.some((g,i)=>s.guns[i]&&p.x<g.x&&Math.abs(g.y-p.y)<=39))continue
    sparks.push({x:p.x,y:p.y})
    if(p.armor)p.armor=false
    else{s.scars.push({x:p.x,y:p.y,team:0});s.ships=s.ships.filter(q=>q!==p)}
   }
   return {kind:f.kind,sparks,fire:guns.filter((g,i)=>s.guns[i]),text:sparks.length?'The cannons hit your fleet.':'The volley missed your ships.'}
 }
 return {kind:f.kind,text:f.detail}
}
// Cutouts store all drill marks in object coordinates. Turning the piece also turns every opening.
export function cut(s,index){
 const r=s.rocks[index]
 return {r:r.r,seed:r.seed,kind:r.kind,hp:r.hp,angle:r.angle||0,holes:s.cuts.filter(k=>k.rock===index).map(k=>({x:k.x-r.x,y:k.y-r.y}))}
}
export function transform(piece,p){
 const a=p.angle||0,cos=Math.cos(a),sin=Math.sin(a)
 return {rock:{x:p.x,y:p.y,r:piece.r,seed:piece.seed,kind:piece.kind,hp:piece.hp,tape:true,angle:piece.angle+a},holes:piece.holes.map(h=>({x:p.x+cos*h.x-sin*h.y,y:p.y+sin*h.x+cos*h.y}))}
}
export function legal(s,piece,p){
 const r=piece.r,x=p.x,y=p.y
 if(x<154+r||x>1046-r||y<r+15||y>565-r)return false
 const occupied=[...s.rocks,...(s.captive?[{...s.captive,r:39}]:[]),...s.stars.map(o=>({...o,r:32})),...s.ships.map(o=>({...o,r:44}))]
 if(pages[s.node].effects.some(k=>['portal','arch','pipe'].includes(k)))occupied.push(...gates.map(g=>({...g,r:42})))
 if(pages[s.node].effects.includes('gravity'))occupied.push({...well,r:47})
 if(s.guns)occupied.push(...guns.map(g=>({...g,r:55})))
 return occupied.every(q=>Math.hypot(x-q.x,y-q.y)>q.r+r+12)
}
export function findSpot(s,piece,x=416,y=290,angle=0){
 let min=Infinity,best
 for(let i=206;i<=994;i+=10)for(let j=60;j<548;j+=10){
  const score=(x-i)**2+(y-j)**2
  if(score>=min)continue
  const p={x:i,y:j,angle}
  if(legal(s,piece,p)){best=p;min=score}
 }
 return best
}
export function tape(s,piece,p){
 if(!p||!legal(s,piece,p))return false
 const {rock,holes}=transform(piece,p)
 const index=s.rocks.length
 s.rocks.push(rock)
 s.cuts.push(...holes.map(h=>({...h,rock:index})))
 return true
}
