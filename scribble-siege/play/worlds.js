// Both sides use the same terrain and turn rules. Each notebook keeps its own route.
export const worlds={
 space:{title:'Space',unit:'ship',cover:'rock',base:'base',boss:'Dreadnought'},
 knights:{title:'Knights',unit:'knight',cover:'banner',base:'castle',boss:'Dragon Keep'},
 tanks:{title:'Tanks',unit:'tank',cover:'plate',base:'bunker',boss:'Iron Citadel'}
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
// Keep one clear firing line from the center heavy to the first bomb.
// Walls on the forks invite an indirect shot or a direct breach.
const tankFields={
 depot:[[417,134,44],[749,449,48],[558,479,36],[791,118,43]],
 quarry:[[420,178,43],[835,290,44],[623,457,53],[434,416,37]],
 dunes:[[445,418,52],[885,290,46],[534,124,43],[688,486,39]],
 foundry:[[377,138,47],[578,449,45],[845,428,36],[586,123,35]],
 canal:[[414,145,40],[845,290,49],[614,437,47],[386,416,39]],
 crossing:[[496,102,48],[800,290,48],[509,447,50],[710,454,36]],
 front:[[395,420,46],[559,479,38],[460,134,40],[714,116,35]],
 fort:[[397,144,45],[575,463,50],[703,96,38],[432,441,34]]
}
function prepareRange(s){
 s.graph=true;s.plate=null;s.rails=[];s.nextBomb=null
 s.bomb={x:600,y:290,r:32}
 s.stars=[{x:335,y:442},{x:731,y:204}]
 Object.assign(s.ships[4],{x:935,y:397})
 switch(s.node){
  case 'quarry':s.rails.push({x:840,y:98,angle:0,half:104});break
  case 'dunes':s.dust={x:760,y:290,rx:97,ry:140};break
  case 'foundry':s.magnet={x:823,y:83};break
  case 'canal':s.pipes=[{x:727,y:290},{x:923,y:161}];break
  case 'crossing':
   s.wrap=true
   // Leave a clear landing lane just across each striped edge.
   Object.assign(s.ships[3],{x:652,y:107})
   Object.assign(s.ships[4],{x:930,y:295})
   Object.assign(s.ships[5],{x:603,y:496})
   break
  case 'front':
  case 'fort':
   s.scoop={x:936,y:s.node==='front'?155:425,r:68,nextY:290}
   if(s.node==='fort')s.citadel={x:1104,y:425,nextY:290}
   s.rails.push({x:715,y:494,angle:0,half:64})
   Object.assign(s.ships[3],{x:827,y:102})
   Object.assign(s.ships[4],{x:798,y:s.node==='front'?395:194})
   Object.assign(s.ships[5],{x:834,y:500})
 }
 const stars={
   quarry:[[320,100],[782,475]],dunes:[[345,124],[782,111]],
   foundry:[[354,476],[722,371]],canal:[[326,92],[635,137]],
   front:[[328,116],[668,390]],fort:[[320,458],[602,173]]
 }
 if(stars[s.node])s.stars=stars[s.node].map(([x,y])=>({x,y}))
 if(s.kit?.includes('band'))s.rocks.push({x:226,y:202,r:34,hp:1,seed:531,kind:'bag'})
}
// The pennant can be taped onto either peg. Both are clear of every fixed
// object on that page. Keep the approach to each encounter clear.
const knightFields={
 meadow:{
  trees:[[411,133,44],[804,136,49],[565,461,49],[817,453,37]],
  spots:[[600,290],[616,118]],cage:[440,290],stars:[[362,410],[752,247]]
 },
 wood:{
  trees:[[436,177,43],[744,416,45],[620,101,39],[447,487,39],[851,112,38]],
  spots:[[542,310],[722,182]],cage:[601,455],stars:[[341,90],[845,471]]
 },
 ford:{
  trees:[[429,146,52],[409,420,40],[776,399,51],[808,134,37]],
  spots:[[602,91],[602,489]],cage:[742,252],stars:[[486,265],[922,453]],
  pool:{x:600,y:290,rx:98,ry:145}
 },
 tilt:{
  trees:[[410,121,48],[792,452,48],[449,417,42],[798,274,45]],
  spots:[[585,427],[550,172]],cage:[768,97],stars:[[330,480],[728,357]],
  spell:{x:600,y:290,angle:-Math.PI/4}
 },
 abbey:{
  trees:[[408,398,49],[592,273,44],[791,131,49],[727,467,42]],
  spots:[[590,124],[570,441]],cage:[707,221],stars:[[332,145],[888,435]]
 },
 marsh:{
  trees:[[441,107,44],[405,352,42],[819,139,41],[769,456,40]],
  spots:[[603,107],[600,473]],cage:[786,290],stars:[[426,472],[719,123]],
  pool:{x:609,y:290,rx:125,ry:117}
 },
 pass:{
  trees:[[439,136,45],[653,476,45],[430,445,41],[709,96,36]],
  spots:[[532,264],[547,401]],cage:[803,415],stars:[[555,111],[349,378]],
  bells:[[693,290]],fence:{x:827,y:231,r:43}
 },
 keep:{
  trees:[[457,186,42],[453,411,39],[815,313,41],[317,473,34]],
  spots:[[579,219],[573,372]],cage:[730,244],stars:[[545,99],[540,499]],
  bells:[[675,140],[675,440]]
 }
}
function prepareField(s,field){
 const pt=([x,y])=>({x,y})
 s.bannerSpots=field.spots.map(a=>({...pt(a),angle:0}))
 s.banner={...s.bannerSpots[0],team:null,tape:false}
 s.captive=pt(field.cage)
 s.stars=field.stars.map(pt)
 if(field.pool)s.pool={...field.pool}
 if(field.spell)s.spell={...field.spell}
 if(field.bells){
  s.mouth={x:1000,y:155}
  s.bells=field.bells.map(a=>({...pt(a),burnt:false}))
  s.flame=null
  // Leave space around the castle for the dragon's neck and wings.
  Object.assign(s.ships[3],{x:829,y:90})
  Object.assign(s.ships[4],{x:949,y:362})
 }
 if(field.fence)s.rocks.push({...field.fence,seed:381,hp:1,kind:'fence'})
}
const briefings={
 knights:[
 ['First Charge','Ride through the cage and flag. Three castle hits win.'],
 ['Thornwood','Stop a sapling from blocking your lane.','roots'],
 ['River Ford','Ride around the flood or wait for low water.','bog'],
 ['The Lists','Cross the Wizard’s arrow to turn mid-charge.','spell'],
 ['Abbey Gate','Charge into one arch and out of its twin.','arch'],
 ['The Mire','Take the dry path or brave the mud for a rescue.','mire'],
 ['King’s Pass','Ring the bell to burn the fence. Then hit the castle twice.','fire'],
 ['Dragon Keep','Ring both bells to burn the chains. Charge the gate.','fire']
 ],
 tanks:[
 ['Boot Camp','Drive your heavy forward. Shoot the striped bomb straight into the bunker.','bomb'],
 ['The Quarry','Clip the side away from the rail to bank the bomb.','bank'],
 ['Dust Bowl','Deep sand brakes the bomb. Pop it beside a wall to clear cover.','dust'],
 ['The Foundry','Hit the side facing the magnet to fight its pull.','magnet'],
 ['The Canal','Roll the bomb down the drain and out the far end.','drain'],
 ['Crossroads','Roll through a striped edge to come out the other side.','wrap'],
 ['Front Line','Catch the moving scoop with a bomb. Hit the bunker twice more.','scoop'],
 ['Iron Citadel','Roll a bomb into the scoop. Land two shots on the moving bunker.','scoop']
 ]
}
export const landPages={}
for(const [world,groups] of Object.entries(routesByWorld)){
 groups.flat().forEach((id,i)=>{
  const [title,detail,...effects]=briefings[world][i]
  const layout=world==='knights'?knightFields[id].trees:tankFields[id]
  landPages[id]={title,detail,effects,layout,world}
 })
}
export const extraEvents={
 roots:['Wild growth','Trees sprout in the circles. Stand on a circle to block it.'],
 bog:['Flood tide','Water cuts a charge short. The banks stay dry.'],
 mire:['Sticky mire','Mud slows riders. Take the long way around or rescue the captive beyond it.'],
 spell:['Wizard’s arrow','Cross the violet arrow to follow its bend and gain a burst of speed. Blue follows it in reverse.'],
 arch:['Magic arches','A knight entering either arch emerges at the other.'],
 fire:['Dragon fire','Ride over a gold bell to lure the dragon. Clear the marked path on your next charge. The blast burns a lock and unseats exposed riders.'],
 bomb:['Bumper Bomb','Hit the striped ball to roll it. The blast can hit your own tank too.'],
 bank:['Steel rail','Clip the side away from the steel rail to bank past the wall.'],
 magnet:['Magnet','The magnet bends a rolling bomb but leaves shells alone.'],
 drain:['Drain','The bomb rolls through either drain and out of the other.'],
 wrap:['Striped edges','A rolling bomb crossing a striped edge wraps to the opposite edge.'],
 scoop:['Moving scoop','Roll a bomb into the open scoop. The arrow shows its next stop.'],
 moving:['Iron Citadel','Armor gone! Hit the moving bunker twice to win.'],
 sand:['Rockslide','Fresh walls fall on the circles unless a tank blocks them.'],
 dust:['Deep sand','Deep sand stops the bomb short. Shells and tanks travel freely.'],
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
 if(!riding&&tankFields[s.node])prepareRange(s)
 if(riding){
  if(knightFields[s.node])return prepareField(s,knightFields[s.node])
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
// The eight seals are permanent and keyed by their route nodes. Supplies are
// local to a single run. The dragon crest is cosmetic, never an inventory item.
export const knightSupplies={
 marker:['Shield','Your lead rider starts each page armored against a clash or flame.'],
 pencil:['Silver spurs','The first tree bank of each charge keeps its speed.'],
 ruler:['Long reins','Your first charge on each page has 20% more reach.'],
 protractor:['Wizard’s quill','See the full path of your charge before release.'],
 band:['Abbey ribbon','Keep your banner after the first forward return on each page.'],
 carbon:['Fifth rider','Bring an extra knight into every battle.'],
 whiteout:['Stone mason','Repair the second hit on your castle once per page.'],
 eraser:['Dragon crest','Your victory seal unlocks Expert.']
}
export const knightAwards=routesByWorld.knights.flat().map((id,i)=>{
 const label=landPages[id].title
 return [id,label,'Win '+label+'.',Object.keys(knightSupplies)[i]]
})
export const tankSupplies={
 marker:['Scout armor','Your top scout starts each page with one extra layer of armor.'],
 pencil:['Steel rivets','Your taped plate can bank the bomb twice before folding.'],
 ruler:['Turbo treads','Your first scout move on each page travels 20% farther.'],
 protractor:['Tracer rounds','See your full shell path, even through a weak wall.'],
 band:['Sandbags','Start each page with a spare weak wall by your bunker.'],
 carbon:['Reserve scout','Start each page with one more light tank.'],
 whiteout:['Repair kit','Repair the second hit on your bunker once per page.'],
 eraser:['Gold treads','Win the campaign to unlock Expert and gold treads.']
}
export const tankAwards=routesByWorld.tanks.flat().map((id,i)=>{
 const label=landPages[id].title
 return [id,label,'Win '+label+'.',Object.keys(tankSupplies)[i]]
})
export function suppliesFor(world,gear){
 return world==='knights'?knightSupplies:world==='tanks'?tankSupplies:gear
}
export function awardsFor(world,list){
 return world==='knights'?knightAwards:world==='tanks'?tankAwards:list
}
