// Both sides use the same terrain and turn rules. Each notebook keeps its own route.
export const worlds={
 space:{title:'Space',unit:'ship',cover:'rock',base:'base',boss:'Dreadnought'},
 knights:{title:'Knights',unit:'knight',cover:'grove',base:'castle',boss:'Dragon Keep'},
 tanks:{title:'Tanks',unit:'tank',cover:'wall',base:'bunker',boss:'Iron Citadel'}
}
export const fleets={
 human:['Terrans','Balanced ships with full range. Drill tunnels through rock.'],
 skimmer:['Vesper','Winged pilots fly 35% farther. Their lasers have 15% less range.'],
 shell:['Korr','The lead ship starts armored. Thick hulls move 15% less.'],
 prism:['Lux','Crystal rays pierce the first rock for free. Shorter thrusters cost 10% movement.']
}
export const isKnight=s=>s.world==='knights'
export const isTank=s=>s.world==='tanks'
export const isLand=s=>isKnight(s)||isTank(s)
export const raceOf=(s,t=s.team)=>s.races?.[t]||'human'
export const routesByWorld={
 knights:[['meadow'],['wood','ford'],['tilt'],['abbey','marsh'],['pass'],['keep']],
 tanks:[['depot'],['quarry','dunes'],['foundry'],['canal','crossing'],['front'],['fort']]
}
const road=[
 [[460,153,51],[746,430,53],[593,405,36],[776,130,39],[370,395,34]],
 [[475,221,53],[700,330,56],[697,97,42],[528,476,47],[384,455,35],[851,154,44]],
 [[419,138,62],[741,324,42],[568,97,47],[786,484,43],[482,475,42]],
 [[550,201,48],[636,375,51],[397,439,47],[773,121,48],[404,108,36]],
 [[440,164,40],[680,256,45],[688,452,64],[819,141,45],[456,460,43]],
 [[603,140,61],[553,426,58],[365,206,48],[801,383,45],[819,91,35]],
 [[516,202,58],[649,403,58],[812,405,49],[375,311,42],[700,121,47],[521,503,33]],
 [[621,308,52],[447,434,47],[755,430,52],[449,123,43],[761,109,43]]
]
const briefings={
 knights:[
 ['First Charge','One flick per turn. Ride into the blue castle three times.'],
 ['Thornwood','New trees take root. Bank around them or rescue the captive.','roots'],
 ['River Ford','Water slows a charge. Ride along the bank.','bog'],
 ['The Lists','A trumpet doubles the distance of every charge.','rally'],
 ['Abbey Gate','Charge through one arch and out the other.','arch'],
 ['The Mire','Mud slows charges. Protect your mounted riders.','bog'],
 ['King’s Pass','Trees, a horn and a portal. Keep an eye on the forecast.','roots','rally','arch'],
 ['Dragon Keep','Ride between the fire lanes. Strike the dragon’s castle three times.','fire']
 ],
 tanks:[
 ['Boot Camp','Move, then fire. Heavy shells punch through one sandbag wall.'],
 ['The Quarry','Rockslides build new cover. Blast a way through.','sand'],
 ['Dust Bowl','Thick sand slows tanks. Shells keep their range.','dust'],
 ['The Foundry','Overcharged cannons fire shells 50% farther.','ammo'],
 ['The Canal','Shells leap between the two tunnels.','pipe'],
 ['Crossroads','Shots leave one striped edge and return on the other.','fold'],
 ['Front Line','Fresh walls, extra range and tunnels change the field.','sand','ammo','pipe'],
 ['Iron Citadel','Avoid the artillery lanes and land three bunker hits.','barrage']
 ]
}
export const landPages={}
for(const [world,groups] of Object.entries(routesByWorld)){
 groups.flat().forEach((id,i)=>{
  const [title,detail,...effects]=briefings[world][i]
  const layout=road[i].map(([x,y,r],j)=>world==='knights'?[x,y,r]:[1200-x,580-y,i===0&&j===2?48:r])
  if(world==='tanks'&&i===0)layout.push([618,282,46])
  landPages[id]={title,detail,effects,layout,world}
 })
}
export const extraEvents={
 roots:['Wild growth','Trees sprout in the circles. Stand on a circle to block it.'],
 bog:['Flood tide','Water cuts a charge short. The banks stay dry.'],
 rally:['War horn','Double charge distance for both armies.'],
 arch:['Magic arches','A knight entering either arch emerges at the other.'],
 fire:['Dragon fire','Move out of the red lanes. Flames strip armor or unseat a knight.'],
 sand:['Rockslide','Fresh walls fall on the circles unless a tank blocks them.'],
 dust:['Deep sand','Tanks slow in the sand. Shells travel freely.'],
 ammo:['Long range','All shells fly 50% farther.'],
 pipe:['Tunnels','Shells enter one tunnel and exit the other.'],
 barrage:['Artillery','Leave the red lanes before the barrage damages your tanks.']
}
export function landLoadout(s,world){
 s.world=world||'space'
 if(!isLand(s))return
 const riding=isKnight(s)
 if(riding){
  for(let t=0;t<=1;t++)s.ships.push({team:t,i:s.next++,x:t?1108:92,y:426,angle:t?Math.PI:0,armor:false})
  s.captive={x:594,y:290}
 }else{
  for(const p of s.ships){p.kind=p.i%3===1?'heavy':'light';p.hp=p.kind==='heavy'?2:1}
 }
 for(const [i,r] of s.rocks.entries()){
  r.kind=riding?'tree':'bag'
  r.hp=!riding&&s.page>=3&&i%3===0?2:1
 }
 if(riding){
  const candidates=[[590,290],[606,174],[602,395],[440,308],[775,288],[625,480],[608,83],[362,369],[524,337]]
  for(const [x,y] of candidates){
   if(s.rocks.some(r=>Math.hypot(x-r.x,y-r.y)<r.r+60))continue
   s.captive={x,y};break
  }
 }
}
export function setFleet(s,red='human',blue='human'){
 if(isLand(s))return
 s.races=[red,blue]
 for(const team of [0,1]){
  const lead=s.ships.find(p=>p.i===team*3+1)
  if(lead&&s.races[team]==='shell')lead.armor=true
 }
}
export function suppliesFor(world,gear){
 if(!world||world==='space')return gear
 const knight=world==='knights'
 return {...gear,
  whiteout:['White-out',knight?'Repair the second castle hit once per battle.':'Repair the second bunker hit once per battle.'],
  pencil:['Mechanical pencil',knight?'Keep full speed after bouncing off a tree.':'Pierce one extra weak wall per shot.'],
  protractor:['Protractor',knight?'See the full charge before you release.':'See your shell’s full path before firing.'],
  eraser:['Pink eraser',knight?'Erase one grove per battle before charging.':'Erase one wall per battle before moving.'],
  ruler:['Ruler',knight?'Charge up to 40% farther.':'Drive up to 40% farther.'],
  marker:['Highlighter','Start with an extra armor star nearby.'],
  carbon:['Carbon paper',knight?'Start each page with a fifth rider.':'Start each page with an extra light tank.'],
  band:['Rubber band',knight?'Your first bank adds half a charge.':'Your first bank adds 50% shell range.']
 }
}
export function awardsFor(world,list){
 if(!world||world==='space')return list
 const knight=world==='knights'
 return list.map(([id,label,hint,item])=>{
  if(id==='bank')return [id,label,knight?'Bank a charge into the enemy castle.':'Bank a shot into a bunker.',item]
  if(id==='tunnel')return [id,knight?'Jailbreak':'Demolition',knight?'Rescue a captive.':'Fire into a sandbag wall.',item]
  if(id==='pasted')return [id,label,knight?'Tape a grove onto a new page.':'Tape a wall onto a new page.',item]
  if(id==='boss')return [id,knight?'Dragon slayer':'Commander','Defeat the '+worlds[world].boss+'.',item]
  return [id,label,hint,item]
 })
}
