(()=>{
'use strict';
const modules=Object.create(null);
modules['engine.mjs']=(()=>{
const factions=[
 {name:'Strix', people:'Owl navigators',power:'Starfall',icon:'comet',help:'Take up to 2 crystals from one enemy pit and put them in your base.',prompt:'Pick a red pit to bank up to 2 crystals.'},
 {name:'Corali',people:'Tidal oracles',power:'Undertow',icon:'tide',help:'Pull up to 4 crystals from an enemy pit into your pit directly across from it.',prompt:'Pick a red pit to pull up to 4 crystals across.'},
 {name:'Mycel',people:'Spore weavers',power:'Echo',icon:'echo',help:'Take another turn after your next move, wherever you land. Extra turns don’t stack.',prompt:'Choose a blue pit. You’ll get another turn.'},
 {name:'Kiln',people:'Clay keepers',power:'Hearth',icon:'flame',help:'Take up to 4 crystals from one of your pits and put them in your base.',prompt:'Pick a blue pit to bank up to 4 crystals.'},
 {name:'Solon',people:'The sun stag',boss:true,icon:'sun',power:'Crownfire',help:'At 10 crystals, Solon banks one from every nonempty red pit.'},
 {name:'Luma',people:'The star whale',boss:true,icon:'tide',power:'Deep song',help:'At 10 crystals, Luma banks one from each of your three fullest pits.'},
 {name:'Nox',people:'The night panther',boss:true,icon:'eclipse',power:'Nightfall',help:'At 10 crystals, Nox steals up to 3 crystals from your base.'},
 {name:'Cirrus',people:'The storm eagle',boss:true,icon:'storm',power:'Second wind',help:'At 10 crystals, Cirrus gets an extra turn the next time you would move.'}
]
const relics={
 lens:{name:'Twin moons',icon:'echo',help:'Use your faction power twice per battle, on separate turns.'},
 tide:{name:'High tide',icon:'tide',help:'On your first extra turn, bank 2 more crystals from enemy pits.'},
 comet:{name:'Comet tail',icon:'comet',help:'Spread 6 or more crystals to bank 1 from an enemy pit. Works three times per battle.'},
 aegis:{name:'Shell shield',icon:'shield',help:'On the enemy’s first capture, reclaim up to 3 captured crystals for your base.'},
 lantern:{name:'Lantern',icon:'flame',help:'At the start of battle, bank 1 crystal from each side’s fullest pit.'},
 compass:{name:'Sun compass',icon:'sun',help:'Your first capture takes up to 3 more crystals from enemy pits.',unlock:'Make a capture'},
 vault:{name:'Eclipse',icon:'eclipse',help:'When the enemy reaches 16, move 3 crystals from their base to yours. Once per battle.',unlock:'Win 5 battles'},
}
const row=p=>p?[7,8,9,10,11,12]:[0,1,2,3,4,5]
const base=p=>p?13:6
const side=i=>+(i>6)
const moves=(b,p)=>row(p).filter(i=>b[i])
const sum=(b,p)=>row(p).reduce((s,i)=>s+b[i],0)
const opposite=i=>12-i
const shuffle=arr=>{
 let a=[...arr]
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]}
 return a
}
// Adventure wins accumulate across runs. Classic and practice never contribute.
const requirements=[null,{wins:1},{wins:2},{clears:1}]
function unlocked(p,id){
 if(id===0)return true
 const rule=requirements[id]
 if(!rule)return false
 return !!p.legacyFactions?.includes(id)||(rule.clears?p.clears>=rule.clears:p.wins>=rule.wins)
}
function unlockGoal(id){
 const rule=requirements[id]
 return rule.clears?'Win a campaign':rule.wins===1?'Win 1 battle':'Win '+rule.wins+' battles'
}
function migrateRoster(profile,run){
 if(profile.legacyFactions)return
 // Previously Corali was a starter and Mycel was awarded on the first win.
 const keep=new Set([run.hero,...profile.wonWith,...(profile.book?.history||[]).map(g=>g.hero)])
 if(profile.wins>=1)keep.add(2)
 profile.legacyFactions=[...keep].filter(i=>i>0&&i<4)
}
const owned=p=>[0,1,2,3].filter(i=>unlocked(p,i))
const pool=profile=>Object.keys(relics).filter(k=>k==='compass'?profile.takes>0:k==='vault'?profile.wins>=5:true)
function runStart(hero=0,hard=false,classic=false){
 const list=[0,1,2,3].filter(i=>i!==hero)
 return {hero,hard,classic,enemies:classic?shuffle(list):[...list.slice(0,1),...shuffle(list.slice(1))],stage:0,gear:[],phase:'battle',draft:[],total:0}
}
function richest(b,p){return row(p).reduce((a,i)=>b[i]>b[a]?i:a)}
// The gold crystal is one of the 48 pieces, tracked by pit. It leaves a stack last.
const forgeNames=['','Base','Crystal Forge','Advanced Forge']
const forgeGoals=[0,10,50]
const forgeLevel=total=>total>=forgeGoals[2]?3:total>=forgeGoals[1]?2:1
const banked=s=>s.prior+s.b[6]
function forgePit(b){
 const pits=moves(b,0)
 // Prefer a choice between an extra turn now and a return after one more deposit.
 const reaches=i=>path(b,i).at(-1)
 return pits.find(i=>reaches(i)===6&&pits.some(j=>j<i&&reaches(j)===6))
  ??pits.find(i=>reaches(i)===6&&pits.some(j=>j<i&&j+b[j]>=i))
  ??pits.find(i=>side(reaches(i)))??pits.find(i=>reaches(i)===6)??pits.at(-1)??null
}
// Backfill older saves once. A won battle's score is already included in run.total.
function initForge(run,s){
 if(run.classic||run.practice){
  s.forge=0;s.solar=null;s.prior=0
 }else if(s.forge==null){
  const counted=run.phase==='result'&&run.outcome==='won'
  s.prior=Math.max(0,(run.total||0)-(counted?s.b[6]:0))
  s.forge=Math.max(run.forge||1,forgeLevel(banked(s)))
  s.solar=s.forge>=2&&!s.ended?forgePit(s.b):null
 }
 return s
}
function battle(run,layout){
 const extended=[[2,3,3,4,5,7],[2,2,4,4,6,6],[1,3,4,4,5,7]]
 const line=layout||(run.trail?shuffle(extended[run.stage]):!run.stage?[4,4,4,4,4,4]:shuffle(run.stage===1?[3,3,4,4,5,5]:[2,3,4,4,5,6]))
 const b=[...line,0,...line,0]
 if(run.gear.includes('lantern')){
  b[richest(b,0)]--; b[richest(b,1)]--; b[6]+=2
 }
 return initForge(run,{b,line,turn:0,chars:[run.hero,run.enemies[run.stage]],charges:run.classic?[0,0]:[run.gear.includes('lens')?2:1,1],used:false,echo:false,gear:[...run.gear],spent:{},stats:{moves:0,captures:0,largest:0,extra:0,powers:0},plies:0,ended:false,history:[],extra:false,summary:run.gear.includes('lantern')?'Lantern banked 2 crystals.':''})
}
// A path uses the usual counterclockwise Kalah order. The two stores never face a pit.
function path(b,i){
 let p=side(i),a=[],n=b[i]
 while(n-->0){
  do{i=(i+1)%14}while(i===base(1-p))
  a.push(i)
 }
 return a
}
function sow(b,i){
 const p=side(i), trail=path(b,i), last=trail.at(-1), out=b.slice()
 out[i]=0
 for(const j of trail)out[j]++
 const extra=last===base(p)
 let take=0
 if(!extra&&side(last)===p&&out[last]===1&&out[opposite(last)]){
  take=1+out[opposite(last)]
  out[opposite(last)]=out[last]=0; out[base(p)]+=take
 }
 return {out,trail,last,extra,take}
}
function targets(s){
 let p=s.turn,f=s.chars[p]
 if(factions[f].boss||s.used||!s.charges[p]||s.ended)return []
 return f===2?[-1]:moves(s.b,f===3?p:1-p)
}
function powerMove(f,i){return {from:i,to:f===1?opposite(i):base(f===3?side(i):1-side(i)),max:[2,4,0,4][f]}}
function empty(b){return !sum(b,0)||!sum(b,1)}
function sweep(b){
 for(let p of [0,1])for(let i of row(p)){b[base(p)]+=b[i];b[i]=0}
}
const done=b=>b[6]>=25||b[13]>=25||empty(b)
function apply(state,action){
 const s={...state,b:[...state.b],spent:{...state.spent},charges:[...state.charges]}
 const b=s.b,p=s.turn,f=s.chars[p],i=action.i,home=base(p)
 const frames=[],notes=[]
 const log=t=>{notes.push(t);return t}
 const who=p?factions[f].name:'You'
 const frame=(kind,data={})=>{
  // Captures, powers and sweeps can empty the marked pit before it is played.
  if(s.solar!=null&&!b[s.solar])s.solar=null
  frames.push({kind,b:[...b],solar:s.solar,forge:s.forge,...data})
 }
 const can=(key,limit=1)=>s.gear.includes(key)&&(s.spent[key]||0)<limit
 function transfer(from,to,n){
  let a=Math.min(b[from],n)
  b[from]-=a;b[to]+=a
  return a
 }
 function reward(key,n,source){
  let from=[],total=0
  if(source===undefined){
   while(total<n&&sum(b,1)){let j=richest(b,1);from.push(j);total+=transfer(j,6,1)}
  }else{from=[source];total=transfer(source,6,n)}
  if(!total)return
  s.spent[key]=(s.spent[key]||0)+1
  frame('relic',{from,to:6,n:total,title:relics[key].name,text:log('You banked '+total+' with '+relics[key].name+'.')})
 }
 let captured=0
 if(s.ended)throw Error('Battle ended')
 if(action.power){
  if(!targets(s).includes(i))throw Error('Invalid power')
  s.charges[p]--;s.used=true
  let title=factions[f].power
  if(f===2){
   s.echo=true
   frame('echo',{title,text:log(who+(p?' gets':' get')+' an extra turn after this move.')})
  }else{
   let {from,to,max}=powerMove(f,i), n=transfer(from,to,max)
   frame('power',{from:[from],to,n,title,text:log(who+(f===1?' pulled ':' banked ')+n+' with '+title+'.')})
  }
 }else{
  if(!moves(b,p).includes(i))throw Error('Invalid pit')
  let {trail,last,take,extra}=sow(b,i),n=b[i]
  let label=who+(p?' spreads ':' spread ')+n+' crystal'+(n===1?'':'s')
  log(label+' from pit '+(p?13-i:i+1)+'.')
  const golden=!p&&i===s.solar
  b[i]=0;frame('pick',{i,title:label})
  for(const [k,j] of trail.entries()){
   const sunlight=golden&&k===trail.length-1
   b[j]++
   if(sunlight&&j!==home)s.solar=j
   frame('drop',{i:j,home:j===home,sunlight})
  }
  // Only the natural end of a sow can earn an extra turn. A return precedes
  // relics and the sweep, even when the original sow clears the blue row.
  if(golden&&side(last)){
   const n=transfer(last,home,s.forge===3?2:1)
   s.solar=null
   frame('solar',{from:[last],to:home,n,title:'Solar return! +'+n,
    text:log(n===2?'Solar brought an enemy crystal home.':'Your Solar crystal flew home.')})
  }else if(golden&&!take){
   log(extra?'You banked Solar.':'Solar moved to blue pit '+(last+1)+'.')
  }
  if(take){
   captured=take
   b[last]=0;b[opposite(last)]=0;b[home]+=take
   frame('capture',{from:[last,opposite(last)],to:home,n:take,title:'Capture! +'+take,text:log(who+' captured '+take+' crystals.')})
   if(p&&can('aegis'))reward('aegis',Math.min(take,3),13)
   if(!p&&can('compass')&&!done(b))reward('compass',3)
  }
  s.echoed=s.echo&&!extra;s.extra=extra||s.echo;s.echo=false
  if(!p&&!done(b)&&s.extra&&can('tide'))reward('tide',2)
  if(!p&&!done(b)&&n>=6&&can('comet',3))reward('comet',1)
  s.plies++;s.used=false
  s.turn=s.extra?p:1-p
 }
 // Wardens trigger once, only on their own move, before defensive relics.
 if(p&&factions[f].boss&&s.charges[1]&&b[13]>=10&&!done(b)&&!(f===7&&s.extra)){
  s.charges[1]=0
  const title=factions[f].power
  if(f===7){
   s.turn=1;s.extra=true
   frame('boss',{title,text:log(who+' catches a second wind and goes again.')})
  }else{
   const from=f===4?moves(b,1):f===5?moves(b,0).sort((a,c)=>b[c]-b[a]).slice(0,3):[6]
   const n=from.reduce((sum,i)=>sum+transfer(i,13,f===6?3:1),0)
   frame('boss',{from,to:13,n,title,text:log(who+' banked '+n+' with '+title+'.')})
  }
 }
 if(b[13]>=16&&can('vault'))reward('vault',3,13)
 if(empty(b)){
  let a=sum(b,0),e=sum(b,1)
  sweep(b)
  if(a||e)frame('sweep',{title:'Row cleared',text:log(a?'You banked the last '+a+'.':'The enemy banked the last '+e+'.')})
 }
 s.ended=done(b)
 if(s.forge){
  if(s.ended)s.solar=null
  const level=forgeLevel(banked(s))
  if(level>s.forge){
   // A level-up upgrades any remaining crystal. It never makes a second one.
   if(!s.ended&&s.forge===1)s.solar=forgePit(b)
   s.forge=level
   const title='Level '+level+' · '+forgeNames[level]
   const text=s.ended?'':level===2?'10 banked! Solar in pit '+(s.solar+1)+' flies home from red.':
    s.solar==null?'50 banked! Your next Solar can steal a crystal.':'50 banked! Solar can now steal a crystal.'
   log(forgeNames[level]+' unlocked.'+(text?' '+text:''))
   if(!s.ended)frame('forge',{title,text,to:s.solar??6})
  }
  if(s.ended){
   // Match the final board even when the winning move ends before a level-up animation.
   Object.assign(frames.at(-1),{forge:s.forge,solar:null})
  }else if(state.solar!=null&&s.solar==null&&(p||action.power))log(p?'The enemy took Solar.':'You banked Solar.')
 }
 if(!action.power&&s.extra&&!s.ended)log('Extra turn!')
 if(!p){
  s.stats={...state.stats}
  if(action.power)s.stats.powers++
  else{
   s.stats.moves++
   if(captured){
    s.stats.captures++
    s.stats.largest=Math.max(s.stats.largest,captured)
   }
   if(s.extra&&!s.ended)s.stats.extra++
  }
 }
 s.summary=notes.slice(1).join(' ')||notes[0]
 s.history=[{p,note:notes.join(' ')},...s.history].slice(0,120)
 return {s,frames,captured}
}
// Look ahead across consecutive turns. Terminal positions include the automatic sweep.
function search(b,p,depth,alpha,beta){
 let home=base(p),enemy=base(1-p)
 if(empty(b)){b=[...b];sweep(b)}
 let delta=b[home]-b[enemy]
 if(b[home]>=25||b[enemy]>=25||empty(b))return Math.sign(delta)*100+delta
 if(depth<1)return delta+0.12*(moves(b,p).length-moves(b,1-p).length)
 let best=-Infinity
 for(let i of moves(b,p)){
  let {out,extra}=sow(b,i)
  let val=extra?search(out,p,depth-1,alpha,beta):-search(out,1-p,depth-1,-beta,-alpha)
  best=Math.max(val,best);alpha=Math.max(best,alpha)
  if(alpha>=beta)break
 }
 return best
}
function choose(s,level=1,random=Math.random){
 const p=s.turn,choices=moves(s.b,p)
 if(level===0&&random()<.55)return choices[Math.floor(random()*choices.length)]
 const depth=[1,2,3,4,5][level]||3
 let best=-Infinity,selected
 for(let i of choices){
  const r=apply(s,{i}).s
  const score=(r.turn===p?1:-1)*search(r.b,r.turn,depth-1,-Infinity,Infinity)
   +(r.extra&&!r.ended ? .85 : 0)+random()*[1,.8,.4,.3,.2][level]
  if(score>best){best=score;selected=i}
 }
 return selected
}
function cpu(s,level,random=Math.random){
 const possible=targets(s),f=s.chars[1]
 if(possible.length&&(s.plies>=Math.max(3,9-level*2)||s.b[6]>=14||s.b[13]>=20)){
  let j=possible[0],val=-Infinity
  for(let i of possible){
   let trial=apply(s,{power:true,i}).s
   let v=search(trial.b,1,Math.min(2,level+1),-Infinity,Infinity)
   if(v>val){val=v;j=i}
  }
  if(val>-90&&(f===2||s.b[j]>=2||s.plies>15))return {power:true,i:j}
 }
 return {i:choose(s,level,random)}
}

return {factions,relics,row,base,side,moves,sum,opposite,shuffle,unlocked,unlockGoal,migrateRoster,owned,pool,runStart,forgeNames,forgeGoals,forgeLevel,banked,initForge,battle,path,sow,targets,powerMove,sweep,done,apply,choose,cpu}
})();
modules['art.mjs']=(()=>{
const library={
 map:'<path d="m2 5 6-2 8 3 6-2v15l-6 2-8-3-6 2zM8 3v15M16 6v15"/>',
 storm:'<path d="M14 2 4 14h7l-1 8 10-13h-7Z"/>',
 crown:'<path d="M4 17 2 6l6 5 4-8 4 8 6-5-2 11ZM5 21h14"/>',
 music:'<path d="M9 17V5l12-3v13M9 9l12-3"/><ellipse cx="5.5" cy="18" rx="3.5" ry="3"/><ellipse cx="17.5" cy="16" rx="3.5" ry="3"/>',
 cards:'<path d="m5 18-3-12 10-3 1 2M8 8h12v14H8zM14 11l3 4-3 4-3-4z"/>',
 book:'<path d="M12 6C9 3 5 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2v15"/>',
 menu:'<path d="M3 5h18M3 12h18M3 19h18"/>',
 restart:'<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6"/>',
 exit:'<path d="M10 3H4v18h6m-1-9h12m-5-5 5 5-5 5"/>',
 play:'<path d="M6 4v16l13-8Z"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',
 mute:'<path d="M3 9v6h4l5 4V5L7 9zM16 9l6 6m0-6-6 6"/>',
 sound:'<path d="M2 9v6h4l5 4V5L6 9zM15 8a6 6 0 0 1 0 8M18 4a11 11 0 0 1 0 16"/>',
 trophy:'<path d="M6 3h12c0 8-1 12-6 12S6 11 6 3ZM6 5H2c0 3 1 6 5 6M18 5h4c0 3-1 6-5 6M12 15v4m-5 2h10m-8 0 1-2h4l1 2"/>',
 bulb:'<path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM9 20h6m-4 2h2M10 9l2 2 2-2m-2 2v5"/>',
 close:'<path d="M5 5l14 14m0-14L5 19"/>',
 comet:'<circle cx="8" cy="16" r="5"/><circle cx="8" cy="16" r="1.5" fill="currentColor"/><path d="m4 13 9-10M11 9l10-7m-4 8 5-3m-11 13 10-9"/>',
 tide:'<path d="M2 15c5 0 6-12 15-12q4 0 5 5-4-2-6 1c-3 5 4 10 6 5M2 19c7 2 9-7 11-9-2 7 3 12 8 10"/>',
 echo:'<circle cx="9" cy="12" r="7"/><circle cx="15" cy="12" r="7"/>',
 flame:'<path d="M13 2c2 6-3 5 2 10l3-5c9 20-22 20-12 2l2 3q-1-6 5-10ZM12 14q-5 7 0 7 5 0 0-7Z"/>',
 shield:'<path d="m12 2 9 3c0 9-1 12-9 17C4 17 3 14 3 5zM7 11l4 4 6-7"/>',
 sun:'<circle cx="12" cy="12" r="6"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
 eclipse:'<path d="M21 14A10 10 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z"/><circle cx="17" cy="6" r="3"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 lock:'<rect x="4" y="10" width="16" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3M12 15v3"/>',
 history:'<path d="M3 11a9 9 0 1 1 2 7M2 5v6h6m4-5v6l4 3"/>',
 capture:'<path d="M4 4h16v16H4zM4 14h16M4 10h16M12 4v6m0 4v6"/>',
 move:'<circle cx="5" cy="12" r="3"/><circle cx="14" cy="12" r="2"/><circle cx="21" cy="12" r="1"/>'
}
const icon=k=>`<svg viewBox="0 0 24 24" class="ico" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${library[k]}</svg>`
const portrait=id=>`<span class="portrait"><i class="face face${id}"></i></span>`
function gem(p=0,solar=false){
 let [line,white,light,top,mid,tint,low,shade,deep]=solar?
 ['#fffba0','#ffffff','#fffeda','#fff280','#ffdd29','#ffae13','#f88803','#aa4104','#fff474']:p?
 ['#ffb68b','#fffadc','#ffdfa3','#ffad66','#ff6243','#ff351d','#bf082b','#9e1441','#ff9e60']:
 ['#afffff','#f6ffff','#a7ffff','#62faff','#11defe','#13aeff','#1167db','#1343a7','#00f6fa']
 return `<svg class="shard" viewBox="0 0 34 43" fill="${mid}" stroke-linejoin="round" aria-hidden="true">
 <path d="M17 1 31 12 32 25 17 42 2 28 3 14Z" stroke="${line}" stroke-width="1.2"/>
 <path d="M17 1 12 16 3 14Z" fill="${light}"/><path d="M17 1 23 13 12 16Z" fill="${white}"/>
 <path d="m17 1 14 11-8 1Z" fill="${top}"/><path d="m3 14 9 2-10 12Z" fill="${top}"/>
 <path d="M12 16 23 13 20 27 10 29Z" fill="${mid}"/><path d="m12 16-2 13-8-1Z" fill="${tint}"/>
 <path d="m23 13 8-1 1 13-12 2Z" fill="${low}"/><path d="m23 13 9 12-12 2Z" fill="${tint}"/>
 <path d="m2 28 8 1 7 13Z" fill="${low}"/><path d="m10 29 10-2-3 15Z" fill="${deep}"/>
 <path d="M20 27 32 25 17 42Z" fill="${shade}"/><path d="M23 13 12 16 10 29 9 17 3 14 12 15Z" fill="white"/>
 <path d="m20 27 3-14-1 13 10-1Z" fill="${light}"/><path d="M32 25 17 42 26 33Z" fill="${top}"/>
 </svg>`
}
const sets=[[],[[50,49]],[[33,48],[68,47]],[[50,29],[31,63],[68,62]],[[34,33],[67,32],[32,65],[66,65]],[[50,20],[24,43],[75,43],[36,72],[64,71]],[[36,23],[65,23],[20,51],[49,50],[78,50],[49,77]],[[36,24],[64,24],[22,50],[50,49],[78,50],[36,74],[64,74]]]
function arrange(n){
 if(sets[n])return sets[n]
 let list=[],inner=n<=9?n-7:n<=12?3:n<=16?5:7
 const dist=inner===1?0:inner===2?13:inner===3?14:19
 for(let i=0;i<n-inner;i++){
  const rad=i*2*Math.PI/(n-inner)+.25
  list.push([50+35*Math.sin(rad),49+35*Math.cos(rad)])
 }
 for(let i=0;i<inner;i++){
  const rad=i*2*Math.PI/inner+.65
  list.push([50+dist*Math.sin(rad),49+dist*Math.cos(rad)])
 }
 return list
}
function stones(n,i,solar=false){
 let count=Math.min(20,n),size=[0,38,31,29,27,24,23,22,21,20,19,18,17,16,16,15,14,14,13,13,13][count]
 return arrange(count).map(([x,y],k)=>{
  let seed=i*41+k*15,ang=Math.round(Math.cos(seed+3)*33)
  const lit=solar&&k===0
  return `<span class="stone${lit?' sunstone':''}" style="--x:${x+Math.sin(seed)*2}%;--y:${y+Math.cos(seed)*2}%;--a:${lit?0:ang}deg;--w:${size}%">${gem(i>6,lit)}</span>`
 }).join('')
}
const emblems=[
 '<path d="M32 41 22 24 32 15 42 24ZM32 49C26 32 13 33 1 18L7 37 32 55 57 37 63 18C51 33 38 32 32 49ZM30 59 11 46 18 56ZM34 59 53 46 46 56Z"/>',
 '<path d="M32 57C29 38 2 40 3 8 9 23 21 17 28 37L26 24 32 12 38 24 36 37C43 17 55 23 61 8 62 40 35 38 32 57ZM4 33Q22 40 26 51L8 43ZM60 33Q42 40 38 51L56 43ZM30 5 32 2 34 5 32 8Z"/>',
 '<path d="M2 32Q32-10 62 32L47 29 32 33 17 29ZM8 35Q32 37 27 46L18 56 30 55 32 39 34 55 46 56 37 46Q32 37 56 35L47 42 60 33 32 37 4 33Z"/>',
 '<path d="M32 4 55 16 32 25 9 16ZM8 24 28 31 28 56 8 42ZM56 24 36 31 36 56 56 42Z"/>'
]
const crest=f=>`<svg class="crest" viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">${emblems[f]||'<path d="M7 46 1 16 20 29 32 5 44 29 63 16 57 46ZM10 50H54L50 56H14Z"/>'}</svg>`
function plate(){
 const quad=`<g fill="none" stroke-linejoin="round">
 <path d="M2 186V58Q2 47 13 36L37 12Q47 2 58 2H600" stroke="#121b2a" stroke-width="4"/>
 <path d="M6 186V58Q6 47 16 38L39 16Q49 6 58 6H600" stroke="url(#metal)" stroke-width="6"/>
 <path d="M10 186V60Q10 51 19 42L42 19Q51 10 60 10H600" stroke="#080d1a" stroke-width="4"/>
 <path d="M13 186V60Q13 52 21 44L44 21Q52 13 60 13H600" stroke="#ab9375" stroke-width="1.3"/>
 <path d="M160 187V38L180 18H530L543 25H600" stroke="#7185a3" stroke-opacity=".55"/>
 <path d="M156 22H57L23 56V160" stroke="#ac957b"/>
 <path d="M86 18H54L18 54V86L15 60 19 50 50 19 60 15Z" fill="url(#metal)"/>
 <path d="m23 36 13-13-3 10ZM150 18H98l8 5h39Z" fill="#c1ab89"/>
 <path d="m162 17 11 0-12 12Z" fill="#dfbe87"/>
 <path d="M255 15h189l-13 5H268Z" fill="#060e1b"/>
 <path d="M270 17h160" stroke="#8e9fb1"/>
 <circle cx="185" cy="37" r="5" fill="#0c111e" stroke="#967c62"/><circle cx="185" cy="37" r="2" fill="#d5bc92"/>
 <path d="M155 68V144L149 152V60Z" fill="#070e1b"/>
 <path d="M552 17H590L598 25H571Z" fill="#a58c6b" opacity=".85"/>
 </g>`
 return `<svg viewBox="0 0 1200 376" width="100%" height="100%" preserveAspectRatio="none">
 <defs>
 <linearGradient id="panel" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#45506a"/><stop offset=".09" stop-color="#273349"/><stop offset=".46" stop-color="#111928"/><stop offset=".54" stop-color="#121d31"/><stop offset=".94" stop-color="#223956"/><stop offset="1" stop-color="#0e192c"/></linearGradient>
 <linearGradient id="metal" x2=".7" y2="1"><stop stop-color="#ffe0a4"/><stop offset=".22" stop-color="#a5825c"/><stop offset=".45" stop-color="#e7ce9d"/><stop offset=".64" stop-color="#817367"/><stop offset="1" stop-color="#cdad7e"/></linearGradient>
 <pattern id="grain" width="8" height="8" patternUnits="userSpaceOnUse"><path d="m0 0 8 8M0 8 8 0" stroke="#a8cbf0" stroke-opacity=".048" stroke-width=".7"/></pattern>
 </defs>
 <path id="shape" d="M60 3H1140Q1154 3 1164 13L1186 35Q1197 46 1197 60V316Q1197 330 1186 341L1164 363Q1154 373 1140 373H60Q46 373 36 363L14 341Q3 330 3 316V60Q3 46 14 35L36 13Q46 3 60 3Z" fill="url(#panel)"/>
 <use href="#shape" fill="url(#grain)"/>
 <g id="q">${quad}</g><use href="#q" transform="translate(1200,0) scale(-1,1)"/><use href="#q" transform="translate(0,376) scale(1,-1)"/><use href="#q" transform="translate(1200,376) scale(-1,-1)"/>
 <path d="M160 188H1040" stroke="#080d17" stroke-width="5"/>
 <path d="M175 188H1025" stroke="url(#metal)" stroke-width="1.4"/>
 <g transform="translate(600 188)" fill="#e3c191">
  <path d="m-66 0 46-3 9-6h22l9 6 46 3-46 3-9 6h-22l-9-6Z" fill="#192638" stroke="#b6946a"/>
  <path d="M0-15 12 0 0 15-12 0Z" fill="#0e1829" stroke="#e8cca0" stroke-width="2"/>
  <path d="M0-8 6 0 0 8-6 0Z"/><path d="m-22 0 4-3 4 3-4 3ZM22 0l-4-3-4 3 4 3Z"/>
 </g>
 </svg>`
}

return {icon,portrait,gem,stones,emblems,crest,plate}
})();
modules['campaign.mjs']=(()=>{
const {factions, pool, shuffle, relics}=modules['engine.mjs']

// Each fork pairs a destination and a rival. Options are drawn once per win.
const sites=[
 {name:'Glass Reef',text:'A tiny skiff is caught between two crystal spires. Its pilot signals for help as the tide rolls in.',
  actions:{tide:'Ride the swell',aegis:'Shield the skiff',lens:'Send a second skiff',comet:'Tow it clear',lantern:'Light a safe channel',compass:'Chart the shallows',vault:'Wait for low tide'}},
 {name:'Ember Forge',text:'The last smith is closing up for the night. There’s enough heat in the coals to make you one gift.',
  actions:{tide:'Temper steel in seawater',aegis:'Hammer a shield',lens:'Split the ingot',comet:'Smelt a meteor',lantern:'Bottle an ember',compass:'Cast a compass',vault:'Cool the metal in shadow'}},
 {name:'Moonwell',text:'The well holds a reflection of tomorrow’s battle. A single ripple will change what you see.',
  actions:{tide:'Stir the water',aegis:'Float a shell',lens:'Reflect both moons',comet:'Skip a stone',lantern:'Lower a candle',compass:'Follow the sunrise',vault:'Cover the moon'}},
 {name:'Sun Archive',text:'An archivist unrolls two charts from a vanished fleet. You have time to copy one before the sun sets.',
  actions:{tide:'Trace the currents',aegis:'Study the defenses',lens:'Copy the twin orbits',comet:'Map a meteor shower',lantern:'Mark the beacons',compass:'Plot a solar bearing',vault:'Predict the eclipse'}}
]
function initMap(run){
 if(run.classic||run.map)return
 const places=shuffle([0,1,2,3])
 const rivals=[0,1,2,3].filter(n=>n!==run.hero&&n!==run.enemies[0])
 if(rivals[0]!==run.enemies[1])rivals.reverse()
 const bosses=shuffle([4,5,6,7]).slice(0,2)
 // Older runs may be partway through the final match against a normal rival.
 if(run.stage===2)bosses[0]=run.enemies[2]
 run.map={picks:[],paths:[...rivals,...bosses].map((foe,i)=>({foe,site:places[i],offers:[]}))}
 for(let i=0;i<run.stage;i++){
  run.map.picks.push(i*2)
  const past=run.map.paths[i*2]
  past.offers=[run.gear[i]]
  past.legacy=true
 }
}
// Each leg has its own forks. Keep the first crown and its history when extending a run.
const battleNumber=(r,step=r.stage)=>(r.trail?3:0)+step+1
const legEnd=r=>r.trail?6:3
const canExtend=r=>!r.classic&&!r.practice&&!r.trail&&r.stage===2&&r.phase==='result'&&r.outcome==='won'
const difficulty=r=>Math.min(4,r.stage+(r.hard?2:0)+(r.trail?2:0))
function extendTrail(r){
 if(!canExtend(r))return false
 const first=r.enemies.slice(0,3)
 const visited=r.map.picks.map(id=>r.map.paths[id].site)
 const rivals=shuffle([0,1,2,3].filter(i=>i!==r.hero))
 const next=rivals.find(i=>!first.includes(i))??rivals[0]
 const others=rivals.filter(i=>i!==next)
 const bosses=shuffle([4,5,6,7].filter(i=>i!==first[2])).slice(0,2)
 const stops=[...shuffle([0,1,2,3].filter(i=>!visited.includes(i))),...shuffle(visited)]
 r.trail={first,visited,banked:r.total,gearCount:r.gear.length}
 r.enemies=[next,...others]
 r.map={picks:[],paths:[...others,...bosses].map((foe,i)=>({foe,site:stops[i],offers:[]}))}
 r.stage=0;r.phase='battle';r.draft=[];r.news=[];r.awards=[]
 delete r.outcome
 leaveStop(r)
 return true
}
const canTravel=r=>!r.classic&&r.stage<2&&r.phase==='result'&&r.outcome==='won'
function offerRoutes(run,profile){
 if(!canTravel(run))return
 const pair=run.map.paths.slice(run.stage*2,run.stage*2+2)
 if(pair[0].offers.length)return
 const cards=shuffle(pool(profile).filter(k=>!run.gear.includes(k)))
 // Honor relics rolled by an earlier version if a saved game was awaiting a draft.
 let deck=[...new Set([...(run.draft||[]),...cards])]
 // Late in a long run the two paths can share a choice. Never offer an owned relic.
 for(const [i,path] of pair.entries())path.offers=Array.from({length:Math.min(2,deck.length)},(_,j)=>deck[(2*i+j)%deck.length])
 run.draft=[]
}
function isNextStop(run,index){
 return canTravel(run)&&Number.isInteger(index)&&Math.floor(index/2)===run.stage
}
function chooseRelic(run,index,key){
 if(!isNextStop(run,index)||index!==run.visiting||!run.map.paths[index].offers.includes(key)||run.gear.includes(key))return false
 run.relicChoice=key
 return true
}
function leaveStop(run){
 delete run.visiting
 delete run.relicChoice
}
function travel(run,index,key){
 if(!isNextStop(run,index))return false
 const path=run.map.paths[index]
 if(!path.offers.includes(key)||run.gear.includes(key)||!relics[key])return false
 run.map.picks.push(index)
 run.stage++
 run.gear.push(key)
 run.enemies[run.stage]=path.foe
 run.phase='battle'
 leaveStop(run)
 return true
}
function rivalNote(id){
 const f=factions[id]
 if(f.boss)return f.help
 return ['Banks up to 2 crystals from one of your pits.','Pulls up to 4 of your crystals into the opposite red pit.','Can take an extra turn after a move.','Banks up to 4 crystals from one red pit.'][id]
}

return {sites,initMap,battleNumber,legEnd,canExtend,difficulty,extendTrail,canTravel,offerRoutes,isNextStop,chooseRelic,leaveStop,travel,rivalNote}
})();
modules['records.mjs']=(()=>{
const {factions:F,relics:R,unlocked,unlockGoal}=modules['engine.mjs']
const {portrait,icon}=modules['art.mjs']
const {battleNumber,legEnd}=modules['campaign.mjs']

function battleStats(state){
 if(state.stats)return state.stats
 // Old saves have a move log, but no separate counters.
 const counts={moves:0,captures:0,largest:0,extra:0,powers:0}
 for(const {p,note} of state.history){
  if(p)continue
  if(note.startsWith('You spread '))counts.moves++
  else counts.powers++
  const capture=note.match(/You captured (\d+)/)
  if(capture){counts.captures++;counts.largest=Math.max(counts.largest,Number(capture[1]))}
  if(note.includes('Extra turn!'))counts.extra++
 }
 return counts
}
function report(r,s){
 return {
  ...battleStats(s),hero:r.hero,enemy:s.chars[1],score:s.b[6],rival:s.b[13],outcome:r.outcome,
  stage:battleNumber(r)-1,mode:r.classic?'Classic':r.hard?'Veteran':'Adventure',relics:[...r.gear]
 }
}
// Keep relic victories even after the corresponding battles leave the 20-match log.
function stampRelics(book,game){
 if(game.outcome!=='won'||game.mode==='Classic'||!F[game.enemy]?.boss)return
 for(const key of game.relics||[]){
  if(R[key]&&!book.crownedRelics.includes(key))book.crownedRelics.push(key)
 }
}
function track(p,r,s,importing){
 const game=report(r,s),book=p.book
 book.history.unshift({...game,date:importing?null:Date.now()})
 book.history.length=Math.min(20,book.history.length)
 if(r.classic)return
 stampRelics(book,game)
 const win=game.outcome==='won'
 book.extra=Math.max(book.extra,game.extra)
 book.big=Math.max(book.big,game.largest)
 book.score=Math.max(book.score,game.score)
 if(win){
  if(r.trail&&r.stage===2){
   book.trails=(book.trails||0)+1
   book.bestTrail=Math.max(book.bestTrail||0,r.total)
  }
  book.progress[r.hero]=Math.max(book.progress[r.hero],r.stage+1)
  if(!game.powers&&(!importing||s.history.length<120))book.unassisted=true
  if(r.hard&&r.stage===2)book.veteran[r.hero]=true
 }
}
function migrate(p,r,s){
 s.stats=battleStats(s)
 if(p.book){
  if(!p.book.crownedRelics){
   p.book.crownedRelics=[]
   for(const g of p.book.history)stampRelics(p.book,g)
  }
  return
 }
 const progress=[0,0,0,0]
 for(const id of p.wonWith)progress[id]=3
 if(!r.classic)progress[r.hero]=Math.max(progress[r.hero],r.stage)
 p.book={progress,veteran:[false,false,false,false],crownedRelics:[],history:[],extra:0,big:0,score:0,unassisted:false,imported:!!(p.wins||p.lost||p.clears||p.takes)}
 if(r.phase==='result'&&s.ended)track(p,r,s,true)
 p.book.earned=achievements(p).filter(a=>a.earned).map(a=>a.id)
}
function record(p,r,s){
 track(p,r,s,false)
 const badges=achievements(p).filter(a=>a.earned&&!p.book.earned.includes(a.id))
 r.awards=badges.map(a=>a.id)
 p.book.earned.push(...r.awards)
}
function achievements(p){
 const b=p.book
 const all=[
  ['first','First light','Win a battle.','sun',p.wins,1],
  ['raid','Crystal thief','Make a capture.','capture',p.takes,1],
  ['orbit','In orbit','Earn 3 extra turns in one battle.','echo',b.extra,3],
  ['haul','Full hold','Capture 7 crystals in a single move.','tide',b.big,7],
  ['solo','By hand','Win a battle without using a power.','shield',+b.unassisted,1],
  ['bright','Supernova','Bank 30 crystals in one battle.','comet',b.score,30],
  ['one','Star pilot','Win a three-battle campaign.','crown',p.clears,1],
  ['ten','Seasoned traveler','Win 10 battles.','map',p.wins,10],
  ['hunter','Eclipse chaser','Defeat all four bosses.','eclipse',p.bosses.length,4],
  ['all','United stars','Win a campaign with each faction.','cards',p.wonWith.length,4],
  ['hard','Trial by fire','Win a Veteran campaign.','flame',b.veteran.filter(Boolean).length,1],
  ['two','Double crown','Win all six battles in a single run.','crown',Math.min(1,b.trails||0),1],
  ['gold','Constellation','Win on Veteran with every faction.','trophy',b.veteran.filter(Boolean).length,4]
 ]
 return all.map(([id,name,text,glyph,n,target])=>({id,name,text,glyph,n:Math.min(target,n),target,earned:n>=target}))
}
function marks(level){
 return '<span class="marks" aria-label="'+level+' of 3 battles won">'+[1,2,3].map(i=>'<i class="'+(i<=level?'lit':'')+'"></i>').join('')+'</span>'
}
function rank(p,i){
 return p.book.veteran[i]?'Veteran win':p.book.progress[i]===3?'Campaign won':p.book.progress[i]?'Best · '+p.book.progress[i]+' of 3':'No wins yet'
}
const metric=(title,value)=>'<span><b>'+value+'</b>'+title+'</span>'
function overview(p){
 const {progress,veteran}=p.book
 const decided=p.wins+(p.lost||0)
 const master=F.slice(0,4).map((hero,i)=>{
  const won=progress[i]===3
  const label=unlocked(p,i)?rank(p,i):unlockGoal(i)
  return `<div class="division ${won?'champion':''} ${unlocked(p,i)?'':'asleep'}">${portrait(i)}<div><strong>${hero.name}</strong><small>${label}</small></div><div>${won?'<span class="cup">'+icon(veteran[i]?'trophy':'crown')+'</span>':!unlocked(p,i)?icon('lock'):''}${marks(progress[i])}</div></div>`
 }).join('')
 return `<div class="totals">${metric('Battles won',p.wins)+metric('Runs won',p.clears)+metric('Captures',p.takes)+metric('Win rate',decided?Math.round(100*p.wins/decided)+'%':'N/A')}</div>
 ${p.best?'<p class="personal-best">Best campaign · '+p.best+' crystals</p>':''}
 ${p.book.trails?'<p class="personal-best">Six-battle wins · '+p.book.trails+' · Best score '+p.book.bestTrail+'</p>':''}
 <h3>Faction progress <small>${p.wonWith.length} of 4 factions crowned</small></h3>
 <p class="fine">Three wins earn a crown. Continue the trail for three more battles and a second crown. Each run counts once. Classic games only appear in History.</p>
 <div class="divisions">${master}</div>
 <div class="rivals"><b>Bosses beaten · ${p.bosses.length}/4</b>${F.slice(4).map((f,i)=>`<span class="${p.bosses.includes(i+4)?'beaten':'undefeated'}" title="${f.name}">${portrait(i+4)}${f.name}</span>`).join('')}</div>
 ${p.book.imported?'<p class="fine carry">Earlier totals and campaign wins are included. Older saves only identify the faction for completed campaigns and the last saved run.</p>':''}`
}
function medals(p){
 const list=achievements(p)
 const count=list.filter(a=>a.earned).length
 return `<h3>Achievements <small>${count} of ${list.length} earned</small></h3><p class="fine">Earn these in Adventure or Veteran. Battle records update at the end of each match.</p>
 <div class="medals">${list.map(a=>`<div class="medal ${a.earned?'earned':''}"><span class="pin">${icon(a.glyph)}</span><div><strong>${a.name}</strong><p>${a.text}</p>${a.earned?'<em>'+icon('check')+' Earned</em>':a.target>1?'<span class="meter"><progress value="'+a.n+'" max="'+a.target+'"></progress>'+a.n+' / '+a.target+'</span>':''}</div></div>`).join('')}</div>`
}
function box(game,live){
 const relics=game.relics.map(key=>R[key].name).join(' · ')
 const outcome=live?'In play':({won:'Victory',lost:'Defeat',tie:'Draw'})[game.outcome]
 const date=game.date?new Date(game.date).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}):''
 return `<article class="match"><div class="match-title"><span>${game.mode}${game.mode==='Classic'?'':' · Battle '+(game.stage+1)}${date?' · '+date:''}</span><b class="${game.outcome}">${outcome}</b></div>
 <div class="scores">${portrait(game.hero)}<strong>${F[game.hero].name}</strong><b>${game.score} <i>vs</i> ${game.rival}</b><strong>${F[game.enemy].name}</strong>${portrait(game.enemy)}</div>
 <div class="breakdown">${metric('Moves',game.moves)+metric('Captures',game.captures)+metric('Largest capture',game.largest)+metric('Extra turns',game.extra)+metric('Powers',game.powers)}</div>
 ${relics?'<p class="relic-notes">'+relics+'</p>':''}</article>`
}
function recordView(p,r,s,tab){
 const tabs=['Overview','Achievements','History']
 const header='<div class="record-tabs">'+tabs.map((name,i)=>`<button data-act="records" data-id="${i}" aria-pressed="${i===tab}">${name}</button>`).join('')+'</div>'
 if(tab===1)return header+medals(p)
 if(tab===2)return header+'<p class="fine">Your stats from the last 20 recorded battles, including Classic.</p>'+(s.ended?'':box(report(r,s),true))+p.book.history.map(game=>box(game,false)).join('')
 return header+overview(p)
}
const amount=(n,name)=>n+' '+name+(n===1?'':'s')
function recap(p,r,s,showAwards=true){
 const game=battleStats(s)
 const earned=showAwards?achievements(p).filter(a=>r.awards?.includes(a.id)):[]
 const awardText=earned.map(a=>a.name).join(' · ')
 const level=r.stage+Number(r.outcome==='won')
 const count=(level+(r.trail?3:0))+' of '+legEnd(r)+' won'
 const progress=r.classic||level===3?'':'<button class="run-progress" aria-label="'+F[r.hero].name+', '+count+'. View faction progress" data-act="records" data-id="0">'+F[r.hero].name+(r.trail?icon('crown'):'')+marks(level)+count+'</button>'
 return `<div class="recap">${progress}<button data-act="records" data-id="2" aria-label="View battle stats"><span>${amount(game.moves,'move')} · ${amount(game.captures,'capture')} · ${amount(game.extra,'extra turn')+(game.powers?' · '+amount(game.powers,'power'):'')}</span>${icon('history')}</button>
 ${awardText?'<button class="new-awards" data-act="records" data-id="1">'+icon('trophy')+' Earned · '+awardText+'</button>':''}</div>`
}

return {battleStats,migrate,record,achievements,rank,recordView,recap}
})();
modules['forge.mjs']=(()=>{
const {forgeNames,banked,forgeGoals,forgeLevel}=modules['engine.mjs']
const {icon}=modules['art.mjs']

// The forge grows around the faction emblem, leaving the 25-point gauge intact.
function forgePlate(){
 const spire=`<path d="M4 39 9 17 14 39V63L31 79 15 73 4 62Z" fill="#674322" stroke="#ffd780" stroke-width="1.6"/>
 <path d="M4 39 9 17V52ZM9 54 28 75 9 62Z" fill="#ffe297"/>
 <path d="M9 6 13 13 9 21 5 13Z" fill="#fff3ab"/>
 <path d="M17 57V27L26 18" fill="none" stroke="#e7b769" stroke-width="2"/>
 <circle cx="26" cy="18" r="2.6" fill="#fff4aa"/>`
 return `<svg viewBox="0 0 100 90" class="bastion" aria-hidden="true">${spire}
 <g transform="translate(100) scale(-1 1)">${spire}</g>
 <g class="apex">
 <path d="m26 2 15 8L50 0l9 10L74 2l-7 15H33Z" fill="#ffb333"/>
 <path d="M26 2 41 10 50 0 59 10 74 2 58 14 50 6 42 14Z" fill="#fff8cd"/>
 <path d="M22 66Q50 87 78 66L50 86Z" fill="#ffd57a"/>
 <path d="M50 70 57 79 50 89 43 79Z" stroke="#fff1a0" fill="#f89d0e"/>
 </g></svg>`
}
function forgeHint(level,solar){
 if(level===1)return 'Bank 10 to turn a blue crystal into Solar. Your base keeps its level for the rest of the run.'
 const next=level===2?' At 50, it can bring one enemy crystal home.':''
 if(solar==null)return 'Solar spent. Your Forge makes one at the start of each battle.'+next
 const source='Solar drops last from pit '+(solar+1)+'. '
 return source+(level===3?'Land in red to fly home with one crystal from that pit if available.':'It flies home from red.'+next)
}
function levelGuide(level){
 return `<div class="upgrade-guide">
 <div class="${level===2?'here':''}"><b>10 · Lv. 2</b>One gold Solar crystal per battle. It drops last and flies home from red.</div>
 <div class="${level===3?'here':''}"><b>50 · Lv. 3</b>Solar also takes one crystal from that red pit if it can.</div></div>`
}
function renderForge(el,{forge,solar,b},prior,meter){
 const tier=el.querySelector('.base-level')
 meter.hidden=!forge
 el.disabled=!forge
 if(!forge){
  delete el.dataset.level
  el.removeAttribute('aria-label')
  tier.hidden=true
  return
 }
 if(el.dataset.level!==String(forge)){
  el.dataset.level=forge
  tier.hidden=false
  tier.innerHTML=(forge>1?icon('sun'):'')+'Lv. '+forge
 }
 const total=prior+b[6]
 const goal=forgeGoals[forge]
 const state=total+' this run'
 const name=forge===1?'Level 1 · Your base':forgeNames[forge]
 const help=prior?prior+' from earlier wins + '+b[6]+' this battle = '+total+' this run.':'Your score resets each battle. Your base levels up automatically across the run.'
 const detail=goal?Math.max(0,goal-total)+' more to reach level '+(forge+1)+'.':'Maximum level for this run.'
 const status=forge>1?(solar==null?' Solar spent this battle.':' Solar in pit '+(solar+1)+'.'):''
 Object.assign(el.dataset,{name,state,help:help+' '+detail+status,icon:forge===1?'shield':'sun'})
 const label=`Your base, ${b[6]} of 25 this battle. Level ${forge}. ${help} ${detail} ${forgeHint(forge,solar)}`
 el.setAttribute('aria-label',label)
 meter.setAttribute('aria-label','Base progress. '+label)
 if(meter.dataset.level!==String(forge)){
  meter.dataset.level=forge
  meter.querySelector('strong').innerHTML=icon(forge===1?'shield':'sun')+'Base Lv. '+forge
  meter.querySelector('.forge-next').textContent=forge===1?'→ Solar':forge===2?'→ Solar +1':'Max level'
 }
 meter.querySelector('.forge-total').textContent='Run total '+total+(goal?' / '+goal:'')
 meter.style.setProperty('--filled',goal?Math.min(total/goal,1):1)
}
function forgeSummary(s,recap=false){
 if(!s.forge)return ''
 const level=s.forge
 const detail=level===1?'At 10, get one Solar crystal per battle.':level===2?'At 50, Solar can steal a crystal from red.':'Max level. Solar can steal a crystal from red.'
 const status=s.ended?'':s.solar!=null?'Solar in pit '+(s.solar+1)+'. ':level>1?'Solar spent. ':''
 const summary=recap?banked(s)+' crystals banked this run':banked(s)+' banked this run. '+status+detail
 const changed=!recap&&s.ended&&forgeLevel(s.prior)<level
 return `<div class="forge-summary">${icon(level===1?'shield':'sun')}<b>${changed?'Base upgraded to level ':'Base Lv. '}${level}${level>1?' · '+forgeNames[level]:''}</b><span>${summary}</span></div>`
}

return {forgePlate,forgeHint,levelGuide,renderForge,forgeSummary}
})();
modules['cartography.mjs']=(()=>{
const {factions:F,relics:R}=modules['engine.mjs']
const {canTravel,isNextStop,sites,rivalNote,battleNumber,legEnd,canExtend}=modules['campaign.mjs']
const {icon,portrait}=modules['art.mjs']
const {forgeSummary}=modules['forge.mjs']

const isDone=(r,k)=>k<r.stage||(k===r.stage&&r.phase==='result'&&r.outcome==='won')
const isRecap=r=>r.phase==='result'&&!canTravel(r)&&r.outcome!=='tie'
const finished=r=>isRecap(r)&&r.outcome==='won'
const finalStop=r=>r.map.paths[r.map.picks[1]]
const bossLabel=r=>r.trail?'Final boss':'Boss'
const stageTitle=r=>r.trail?'Final battle':'Crown battle'
function trailButton(r){
 if(!canExtend(r))return ''
 return `<button type="button" class="trail-button" data-act="extend">${icon('map')}<span><strong>Continue this run</strong><small>Keep your crown, base and relics for battles 4–6.</small></span>${icon('move')}</button>`
}
function trailHistory(r){
 if(!r.trail)return ''
 const {first,banked}=r.trail
 return `<div class="trail-history">${first.map(portrait).join('')}${icon('crown')}<span>First crown · ${F[first[2]].name} defeated · ${banked} banked</span></div>`
}
const photo=i=>`<i class="location loc${i}" aria-hidden="true"></i>`
function chart(run){
 const {paths,picks}=run.map
 const select=canTravel(run)
 const mark=(stage,index)=>stage===0?'':picks[stage-1]===index?'visited':stage<=run.stage?'missed':select&&stage===run.stage+1?'open':''
 let lines='',points=''
 const join=(x,y,u,v,type)=>{
  let d='M'+x+' '+y+' C'+((x+u)/2)+' '+y+' '+((x+u)/2)+' '+v+' '+u+' '+v
  lines+='<path d="'+d+'" class="'+type+'"/>'
 }
 const point=(x,y,id,location=false)=>{
  const path=paths[id],step=id<0?0:id<2?1:2
  const f=F[path?.foe??run.enemies[0]]
  const label=location?(path.legacy?R[path.offers[0]].name:sites[path.site].name):f.name
  const active=run.phase==='battle'&&step===run.stage&&(step===0||id===picks[step-1])&&!location
  const past=step<=run.stage&&(step===0||id===picks[step-1])&&(location||isDone(run,step))
  const crowned=past&&!location&&step===2
  const tag=crowned?icon('crown'):past?icon('check'):active?'Now':!location&&f.boss?icon('crown'):''
  const type=mark(step,id)
  const frame=location?'<span class="orb">'+(path.legacy?icon(R[path.offers[0]].icon):photo(path.site))+'</span>':portrait(path?.foe??run.enemies[0])
  const c='waypoint '+type+(active?' current':'')+(location?' place':f.boss?' boss-node':'')+(crowned?' crowned':'')
  const role=location?'Relic stop':f.boss?bossLabel(run):'Battle '+battleNumber(run,step)
  const name=(active?'Current battle, ':'')+(past?'Completed, ':'')+role+', '+label
  points+=`<button type="button" class="${c}" style="--x:${x}%;--y:${y}%" aria-label="${name}" data-act="${location?'visit':'scout'}" data-id="${id}">${frame}${tag?'<span class="wp-tag">'+tag+'</span>':''}<b>${label}</b></button>`
 }
 point(10,50,-1)
 paths.forEach((path,i)=>{
  const stage=i<2?1:2,x=i<2?30:70,y=i%2?75:25
  const status=mark(stage,i)
  join(x,y,x+20,y,status)
  if(stage===1)join(10,50,x,y,status)
  else for(let k of [0,1]){
   const unused=picks[0]!==undefined&&picks[0]!==k
   join(50,k?75:25,x,y,unused?'missed':status)
  }
  point(x,y,i,true);point(x+20,y,i)
 })
 const wires=vertical=>`<svg class="tracks ${vertical?'vertical':'wide'}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><g transform="${vertical?'matrix(0 1 1 0 0 0)':'translate(0 0)'}">${lines}</g></svg>`
 const last=paths.slice(2).every(p=>F[p.foe].boss)?bossLabel(run):'Battle '+legEnd(run)
 const key=`<div class="map-key" aria-hidden="true"><span>Battle ${battleNumber(run,0)}</span><span>Relic</span><span>Battle ${battleNumber(run,1)}</span><span>Relic</span><span>${icon('crown')}${last}</span></div>`
 return `<div class="chart"><div class="map-field">${key+wires(false)+wires(true)+points}</div></div>`
}
function mapView(r,s){
 const win=canTravel(r),enemy=F[s.chars[1]],final=r.stage===2
 const mode=r.hard?'Veteran':'Adventure'
 const recap=isRecap(r),clear=finished(r)
 const title=clear?(r.trail?'Double crown':'Campaign won'):recap?'Run ended':win?(r.stage?'Path to the boss':'Choose your path'):final?stageTitle(r):'Campaign map'
 const eyebrow=win?'Battle '+battleNumber(r)+' won · '+s.b[6]+' to '+s.b[13]:
  mode+' · '+(clear?legEnd(r)+' of '+legEnd(r)+' won':'Battle '+battleNumber(r)+' of '+legEnd(r))
 let message
 if(clear){
  const stop=finalStop(r)
  const last=stop&&!stop.legacy&&R[r.gear[1]]?'You found <b>'+R[r.gear[1]].name+'</b> at '+sites[stop.site].name+', then defeated ':'You defeated '
  message=last+'<b>'+enemy.name+'</b> to win '+(r.trail?'your second':'the')+' crown.'
 }else if(recap)message=enemy.name+' defeated you in battle '+battleNumber(r)+'. '+(r.trail?'Your first crown is safe.':'View results to see what you earned.')
 else if(win)message=r.stage?'<b>One win from '+(r.trail?'a second':'the')+' crown.</b> Each relic stop leads to a different boss.':'Pick a stop, then choose a relic for battle '+(battleNumber(r)+1)+'.'
 else if(r.phase==='result')message='This battle ended in a draw. Replay it to continue.'
 else if(final)message='<b>Defeat '+enemy.name+' to win '+(r.trail?'your second':'the')+' crown.</b>'+(enemy.boss?' '+enemy.help:'')
 else message='Defeat '+enemy.name+' to choose your next path.'
 const choices=win?'<div class="paths">'+r.map.paths.slice(r.stage*2,r.stage*2+2).map((path,k)=>{
  const place=sites[path.site],foe=F[path.foe]
  const face=foe.boss?portrait(path.foe):photo(path.site)
  const label=foe.boss?foe.name:place.name
  const detail=foe.boss?'Relic at '+place.name:'Battle '+(battleNumber(r)+1)+' · '+foe.name
  return `<button class="choice route-option" data-act="visit" data-id="${r.stage*2+k}">${face}<span><strong>${label}</strong><em>${detail}</em></span><b>Choose</b></button>`
 }).join('')+'</div>':''
 const taken=r.gear.length?'<div class="cargo">'+r.gear.map(key=>`<button data-act="inventory">${icon(R[key].icon)}${R[key].name}</button>`).join('')+'</div>':''
 const news=win?(r.news||[]).map(x=>'<div class="unlock">'+icon('check')+x+'</div>').join(''):''
 const hint=recap||final?'':' <span class="scout-hint">'+(win&&r.stage?'Tap a portrait on the map to compare bosses.':'Select a portrait to scout rivals or compare bosses.')+'</span>'
 return {title,eyebrow,body:'<p class="chart-info">'+message+hint+'</p>'+trailHistory(r)+chart(r)+choices+forgeSummary(s,recap)+news+taken+trailButton(r)}
}
const tactics={
 4:'Capture red pits before Solon reaches 10. Each empty pit cuts the bonus by one.',
 5:'If you have fewer than three occupied pits, Luma takes fewer crystals.',
 6:'Three stolen crystals can swing the score by six. A narrow lead can disappear.',
 7:'Watch for easy captures on the red side. Cirrus can set one up and take it in the same turn.'
}
function scoutView(r,id){
 const path=r.map.paths[id],who=path?.foe??r.enemies[0],foe=F[who]
 if(!foe.boss){
  const which=battleNumber(r,id===-1?0:id<2?1:2)
  const where=path&&!path.legacy?' · '+sites[path.site].name:''
  return {title:foe.name,eyebrow:'Battle '+which+' of '+legEnd(r)+where,
   body:`<div class="feature red">${portrait(who)}<div><strong>${foe.people}</strong><p>${foe.name} can use this power once per battle.</p></div></div>
   <div class="entry"><span>${icon(foe.icon)}</span><div><strong>${foe.power}</strong><p>${rivalNote(who)}</p></div></div>`}
 }
 // Put the requested boss first, including on narrow screens. Scouting never selects a route.
 const pair=[path,r.map.paths[id^1]].filter(p=>F[p.foe].boss)
 const cards=pair.map(({foe:n,site},i)=>{
  const boss=F[n]
  return `<article class="scout-card ${i?'':'featured'}">
   <div class="scout-name">${portrait(n)}<div><h3>${boss.name}</h3><span>${boss.people}</span></div></div>
   <div class="scout-skill">${icon(boss.icon)}<strong>${boss.power}</strong></div>
   <p>${boss.help}</p><p class="tactic">${tactics[n]}</p>
   <div class="scout-place">${photo(site)}Relic stop · ${sites[site].name}</div>
  </article>`
 }).join('')
 return {title:pair.length===2?'Compare bosses':foe.name,eyebrow:stageTitle(r)+' · '+legEnd(r)+' of '+legEnd(r),
  body:'<p>'+(isRecap(r)?'Each route led to one boss.':'You face one of these bosses. Each can use its power once.')+'</p><div class="scout-pair">'+cards+'</div>'}
}
function encounterResult(r,id){
 const path=r.map.paths[id]
 if(!path.offers.includes(r.relicChoice))return ''
 const action=sites[path.site].actions[r.relicChoice]
 return 'You '+action[0].toLowerCase()+action.slice(1)+'.'
}
function visitView(r,id){
 const path=r.map.paths[id]
 if(!path)return scoutView(r,-1)
 const loc=sites[path.site],foe=F[path.foe],fork=Math.floor(id/2)
 const prior=r.map.picks[fork]===id
 const title=path.legacy?'Saved relic':loc.name
 const eyebrow=prior?'Relic collected':fork<r.stage||isRecap(r)?'Path not taken':'Relic stop'
 const banner=path.legacy?'':`<div class="scene">${photo(path.site)}<p>${loc.text}</p></div>`
 if(isNextStop(r,id)){
  const cards=path.offers.map(key=>{
   const card=R[key]
   return `<button type="button" class="choice relic" data-act="choose-relic" data-key="${key}" data-id="${id}" aria-pressed="${key===r.relicChoice}">
    ${icon(card.icon)}<span><strong>${card.name}</strong><small>${card.help}</small></span><i class="picked">${icon('check')}</i></button>`
  }).join('')
  const scene=`<div class="stop">${photo(path.site)}<div><strong>${foe.boss?loc.name:'Battle '+battleNumber(r,1)+' vs '+foe.name}</strong><p>${loc.text}</p></div></div>`
  const prompt=foe.boss?`<div class="last-rival">${portrait(path.foe)}<div><strong>${bossLabel(r)} · ${foe.name}</strong><p>Pick one relic. Win this fight to claim ${r.trail?'your second':'the'} crown.</p></div></div>`:'<p class="relic-instruction">Pick one relic for the rest of your run.</p>'
  const story=encounterResult(r,id)
  return {title:r.trail&&foe.boss?'Choose your last relic':'Choose your relic',eyebrow:foe.boss?stageTitle(r)+' · '+legEnd(r)+' of '+legEnd(r):'Relic stop · '+loc.name,
   body:scene+prompt+'<div class="modes draft">'+cards+'</div><p class="relic-action" role="status">'+story+'</p>',
   start:foe.boss?'Fight '+foe.name:'Start battle '+battleNumber(r,1)}
 }
 const rival=`<div class="foe red">${portrait(path.foe)}<div><div class="eyebrow">${foe.boss?bossLabel(r):'Battle '+battleNumber(r,fork+1)} · ${foe.name}</div><strong>${foe.power}</strong><p>${rivalNote(path.foe)}</p></div></div>`
 let options=''
 if(prior){
  const key=r.gear[(r.trail?.gearCount||0)+fork]
  options='<p class="decision">'+(path.legacy?'Carried over from your saved run':loc.actions[key])+' · <b>'+R[key].name+'</b></p>'
 }else if((fork>=r.stage&&r.phase!=='result')||(fork>r.stage&&canTravel(r))){
  options='<p class="decision">Win battle '+battleNumber(r,fork)+' to choose a relic here.</p>'
 }
 return {title,eyebrow,body:banner+rival+options}
}

return {trailButton,photo,mapView,tactics,scoutView,encounterResult,visitView}
})();
modules['collection.mjs']=(()=>{
const {factions:F,relics:R,pool,owned,unlockGoal}=modules['engine.mjs']
const {icon,portrait}=modules['art.mjs']
const {rank}=modules['records.mjs']
const {tactics}=modules['cartography.mjs']

const categories=['Relics','Factions','Bosses']
const advice=[
 'Unlocked relics can appear at stops. You start each run with none equipped.',
 'Win battles in Adventure or Veteran to unlock factions. Wins add up across runs.',
 'Scout any boss here. Defeat one in battle 3 or 6 to light up its portrait.'
]
const hues={lens:'#c5a7ff',tide:'#69e8fd',comet:'#ffae82',aegis:'#8ee5bf',lantern:'#ffc171',compass:'#ffdf8a',vault:'#a1afff'}
function relics(p,r){
 const available=pool(p)
 return Object.entries(R).map(([key,item])=>{
  const open=available.includes(key),crowned=p.book.crownedRelics.includes(key)
  const current=!r.classic&&r.phase!=='idle'&&r.gear.includes(key)
  const state=current?(r.phase==='result'&&(r.outcome==='lost'||(r.stage===2&&r.outcome==='won'))?'Used this run':'Equipped'):crowned?'Crowned':'Unlocked'
  const progress=key==='vault'?p.wins+' / 5 wins':'0 / 1 capture'
  return {name:item.name,open,crowned,color:hues[key],art:icon(item.icon),state:open?state:progress,
   title:item.name,text:item.help,
   note:!open?item.unlock+' in Adventure or Veteran to unlock this relic.':crowned?'You defeated a boss with this relic equipped.':'Defeat a boss with this relic equipped to earn its crown.'}
 })
}
function factions(p){
 const available=owned(p)
 return F.slice(0,4).map((f,i)=>{
  const open=available.includes(i),crowned=p.wonWith.includes(i)
  return {name:f.name,open,crowned,art:portrait(i),
   state:open?(crowned?'Crowned':'Playable'):i===3?'Win battle 3':p.wins+' / '+i+(i===1?' win':' wins'),
   title:f.name+' · '+f.power,text:f.help,note:open?f.people+' · '+rank(p,i):unlockGoal(i)+' to play as '+f.name+'.'}
 })
}
function bosses(p){
 return F.slice(4).map((f,j)=>{
  const i=j+4,open=p.bosses.includes(i)
  return {name:f.name,open,art:portrait(i),state:open?'Defeated':'Unbeaten',
   title:f.name+' · '+f.power,text:f.help,note:tactics[i]}
 })
}
function tile(card,i,selected,tab){
 const stamp=card.crowned?'crown':!card.open&&tab!==2?'lock':card.open&&tab===2?'check':''
 return '<button data-act="inspect" data-id="'+i+'" aria-pressed="'+(selected===i)+'" aria-controls="field-notes" '+
  'class="specimen'+(card.open?'':' muted')+(card.crowned?' stamped':'')+'" style="--ink:'+(card.color||'#ffd89b')+'">'+
  (stamp?'<span class="stamp">'+icon(stamp)+(card.crowned?'<span class="sr-only">Crowned</span>':'')+'</span>':'')+
  '<span class="token">'+card.art+'</span><strong>'+card.name+'</strong><small>'+card.state+'</small></button>'
}
function collectionView(p,r,tab=0,index=0){
 const groups=[relics(p,r),factions(p),bosses(p)]
 const cards=groups[tab],choice=cards[index]||cards[0]
 const tabs=groups.map((list,i)=>'<button data-act="shelf" data-id="'+i+'" aria-pressed="'+(tab===i)+'">'+categories[i]+
  ' <small>'+list.filter(c=>c.open).length+' / '+list.length+'</small></button>').join('')
 const count=cards.filter(c=>c.crowned).length
 const badges=tab===0?'<div class="crown-count">'+icon('crown')+'<b>'+count+' / '+cards.length+'</b><span>Relics crowned</span></div>':''
 const aside='<div id="field-notes" aria-live="polite" aria-atomic="true">'+
  '<h3>'+(!choice.open&&tab!==2?icon('lock'):'')+choice.title+'</h3><p>'+choice.text+'</p><p>'+choice.note+'</p></div>'
 return '<div class="shelves" role="group" aria-label="Collections">'+tabs+'</div><p class="shelf-help">'+advice[tab]+'</p>'+
  '<div class="specimens">'+cards.map((c,i)=>tile(c,i,index,tab)).join('')+badges+'</div>'+aside
}

return {collectionView}
})();
modules['opening.mjs']=(()=>{
const {sow,battle,runStart,base,row}=modules['engine.mjs']

// A separate board shows the tutorial's first trick without advancing a saved run.
function openingMove(){
 const state=battle(runStart()), from=2
 const {trail}=sow(state.b,from)
 const pos=i=>i===6?[546,83]:i===13?[54,83]:[125+(i<6?i:12-i)*70,i<6?118:48]
 const slots=[[-13,0],[0,-13],[13,0],[0,13]]
 const crystal=(x,y)=>`<use href="#cut-stone" x="${x}" y="${y}"/>`
 const wells=p=>row(p).map(i=>{
  const [x,y]=pos(i)
  const gems=i===from?'':slots.map(([dx,dy])=>crystal(dx,dy)).join('')
  return `<g transform="translate(${x} ${y})">
    <circle r="30" fill="#0d1533" stroke="currentColor" stroke-width="2"/>
    <path d="M-23-10Q0-42 23-10Q0-37-23-10Z" opacity=".48" fill="currentColor"/>
    ${gems}
   </g>`
 }).join('')
 const store=p=>{
  const [x,y]=pos(base(p))
  return `<g transform="translate(${x} ${y})">
   <path d="M-27-44 0-65 27-44V44L0 65-27 44Z" fill="#0d1533" stroke="currentColor" stroke-width="2"/>
   <path d="M0-53 5-43 0-34-5-43ZM0 53 5 43 0 34-5 43Z" fill="currentColor"/>
   <path d="M0-27 7-7 20 0 7 7 0 27-7 7-20 0-7-7Z" fill="currentColor" opacity=".28"/>
  </g>`
 }
 const [x,y]=pos(from)
 const flight=trail.map((pit,k)=>{
  const [dx,dy]=slots[k],[tx,ty]=pos(pit)
  const x0=x+dx,y0=y+dy
  return `<g transform="translate(${x0} ${y0})">
   <g class="scatter" style="--dx:${tx-x0}px;--dy:${ty-y0}px;--delay:${k*.39}s">
    ${crystal(0,0)}
   </g>
  </g>`
 }).join('')
 return `<svg viewBox="0 0 600 166" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
   <g id="cut-stone">
    <path d="M0-10 7-3 6 3 0 10-7 3-7-3Z" fill="currentColor"/>
    <path d="M0-10 7-3 0-5-7-3Z" fill="#fff4ca"/>
    <path d="M0-5 7-3 6 3 0 10Z" fill="#281942" opacity=".38"/>
    <path d="M0-5-7-3-6 3Z" fill="#fffbe5" opacity=".52"/>
   </g>
  </defs>
  <path d="M4 83 14 69V36L53 4 88 13H512L547 4 586 36V69L596 83 586 97V130L547 162 512 153H88L53 162 14 130V97Z" stroke="#f5c582" stroke-width="3" fill="#172344"/>
  <g color="#ff7956">${store(1)}${wells(1)}</g>
  <g color="#60e7e8">${store(0)}${wells(0)}${flight}</g>
  <path d="M88 83H284L300 78 316 83H512L316 85 300 89 284 85Z" fill="#ecbd82"/>
  <circle cx="${x}" cy="${y}" r="31" stroke="#ffcf74" stroke-width="4" class="first-pit" fill="none"/>
  <path class="banked" d="M546 50 551 77 568 83 551 89 546 116 541 89 524 83 541 77Z" fill="#fff9c7"/>
 </svg>`
}

return {openingMove}
})();
modules['training.mjs']=(()=>{
const {battle,runStart}=modules['engine.mjs']

// A short, legal endgame with 48 crystals. Every move runs through the battle engine.
function practiceBattle(){
 const run=runStart(0)
 run.practice=true
 const s=battle(run)
 s.b=[2,1,4,0,1,1,17,3,1,1,4,0,1,12]
 return {run,s}
}
const steps=[
 {pit:2,title:'Reach 25 to win',body:'You’re blue. Pick the gold-ringed pit to spread 4 crystals to the right, one per pit.'},
 {pit:7,power:true,title:'Extra turn!',body:'Landing in your base lets you go again. Select Starfall to steal 2 crystals before your move.',
  aimTitle:'Use Starfall',aimBody:'Pick the red pit on the far right. You’ll bank 2 crystals and still have your turn.'},
 {pit:0,title:'Capture the last 5',body:'Play the leftmost blue pit. Finish in an empty blue pit to take the 4 above it plus your last crystal.'}
]
function trainingTargets(step,aim){
 const target=steps[step]
 return target&&!!target.power===aim?[target.pit]:[]
}

return {practiceBattle,steps,trainingTargets}
})();
modules['battle.mjs']=(()=>{
// Effects are spectators. All moves, points and animation times come from the game.
const blue=['#34bdff','#99ffff','#eefeff'],red=['#ff542e','#ffc06c','#fff2dc']
const solar=['#ff9d22','#ffdf73','#fffbd9'],pearl=['#ad75ff','#e2b9ff','#fff9ff']
const tide=['#04cfb3','#69fff0','#efffff'],ember=['#ff6325','#ffc44a','#fff4c8']
const auras=[solar,tide,pearl,ember,solar,tide,pearl,blue]
const tau=Math.PI*2
const clamp=x=>Math.max(0,Math.min(1,x))
const at=(a,b,x)=>a+(b-a)*x
const center=r=>({x:r.left+r.width/2,y:r.top+r.height/2})
function battlefield(canvas,board,places,prefs,motion){
 const g=canvas.getContext('2d',{alpha:true})
 let queue=[],raf=0,anchors,protectedAreas,box,scale,unit
 function clear(){
  cancelAnimationFrame(raf);queue=[];raf=0;anchors=null
  if(g&&box)g.clearRect(0,box.top,box.w,box.h)
 }
 function enabled(){return g&&prefs.visuals&&!motion.matches&&!document.hidden}
 function layout(){
  const rect=board.getBoundingClientRect(),size=places[0].getBoundingClientRect().width
  unit=Math.max(12,Math.min(42,size*.32))
  scale=Math.min(devicePixelRatio||1,1.75)
  const margin=Math.ceil(3.45*unit)
  box={w:innerWidth,h:Math.ceil(rect.height+margin*2),top:Math.floor(rect.top)-margin}
  canvas.style.cssText='width:'+box.w+'px;height:'+box.h+'px;top:'+box.top+'px'
  const w=Math.ceil(box.w*scale),h=Math.ceil(box.h*scale)
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  g.setTransform(scale,0,0,scale,0,-box.top*scale)
  // Land on the faction insignia, well clear of the score on either layout.
  anchors=places.map((el,i)=>center((i%7===6?el.querySelector('.crest'):el).getBoundingClientRect()))
  protectedAreas=Array.from(board.querySelectorAll('.num,.score'),el=>el.getBoundingClientRect())
 }
 function draw(now){
  g.clearRect(0,box.top,box.w,box.h)
  if(!enabled()){clear();return}
  queue=queue.filter(item=>now<item.end)
  for(const item of queue){
   if(now<item.start)continue
   g.save()
   item.draw((now-item.start)/(item.end-item.start))
   g.restore()
  }
  // Even a long diagonal capture can't obscure a count.
  for(const r of protectedAreas)g.clearRect(r.left-1,r.top-1,r.width+2,r.height+2)
  if(queue.length)raf=requestAnimationFrame(draw)
  else{raf=0;anchors=null}
 }
 function start(){
  if(!enabled())return false
  if(!anchors)layout()
  if(!raf)raf=requestAnimationFrame(draw)
  return true
 }
 function add(t,ms,fn){queue.push({start:t,end:t+Math.max(1,ms),draw:fn})}
 function glow(x,y,r,color,alpha){
  const radial=g.createRadialGradient(x,y,0,x,y,r)
  radial.addColorStop(0,color[2]);radial.addColorStop(.19,color[1]+'d0')
  radial.addColorStop(.53,color[0]+'60');radial.addColorStop(1,color[0]+'00')
  g.globalAlpha=alpha;g.fillStyle=radial;g.fillRect(x-r,y-r,2*r,2*r)
 }
 function ring(pos,t,duration,color,radius,style='ring'){
  add(t,duration,u=>{
   const r=unit*radius*(.18+.82*(1-(1-u)**3))
   g.translate(pos.x,pos.y)
   g.rotate(u*1.15)
   g.lineWidth=Math.max(1,unit*.072*(1-u))
   g.globalAlpha=(1-u)**1.35
   g.strokeStyle=color[1]
   g.shadowColor=color[0];g.shadowBlur=unit*.3
   g.beginPath();g.arc(0,0,r,0,tau);g.stroke()
   if(style==='seal'){
    g.strokeStyle=color[2]
    for(let i=0;i<8;i++){
     g.rotate(tau/8);g.beginPath();g.arc(0,0,r*.88,.04,.61);g.stroke()
     g.beginPath();g.moveTo(r*.9,0);g.lineTo(r*1.18,r*.08);g.lineTo(r*1.35,0);g.lineTo(r*1.18,-r*.08);g.closePath();g.stroke()
    }
   }
  })
 }
 function burst(pos,t,duration,color,power){
  const strong=power>1
  const sparks=Array.from({length:strong?22:7},(_,i)=>{
   const a=(i+Math.random()*.65)*tau/(strong?22:7),v=(.42+Math.random()*.69)*power
   return [Math.sin(a)*v,Math.cos(a)*v,Math.random()*.7+.4]
  })
  add(t,duration,u=>{
   const k=1-(1-u)**3
   glow(pos.x,pos.y,unit*power*(.68+k*.32),color,.85*(1-u)**3)
   g.lineCap='round'
   for(const [x,y,d] of sparks){
    const v=clamp(u*d),f=1-(1-v)**2
    g.globalAlpha=(1-u)**1.4
    g.lineWidth=unit*.079*d+.5
    g.strokeStyle=d>.7?color[2]:color[1]
    g.beginPath()
    g.moveTo(pos.x+x*unit*f,pos.y+unit*(y*f+u*u*.41))
    g.lineTo(pos.x+x*unit*(f+.15*(1-u)),pos.y+unit*(y*(f+.15*(1-u))+u*u*.41))
    g.stroke()
   }
  })
 }
 function jewel(x,y,r,angle,color){
  g.translate(x,y);g.scale(r,r);g.rotate(angle)
  const points=[[0,-1],[.82,-.39],[.74,.45],[0,1],[-.74,.45],[-.82,-.39]]
  for(let k=0;k<6;k++){
   g.fillStyle=color[[2,1,0,1,0,2][k]]
   g.beginPath();g.moveTo(-.09,-.2);g.lineTo(...points[k]);g.lineTo(...points[(k+1)%6]);g.closePath();g.fill()
  }
  g.strokeStyle='#fffbed';g.lineWidth=.065;g.beginPath()
  for(const p of points)g.lineTo(...p)
  g.closePath();g.stroke()
 }
 function arc(a,b,t,ms,color,bend,weight){
  const dx=b.x-a.x,dy=b.y-a.y
  const span=Math.max(1,Math.hypot(dx,dy))
  const px=span>1?-dy/span:1,py=dx/span
  const point=u=>{
   const curve=Math.sin(Math.PI*u)*bend*unit
   return [at(a.x,b.x,u)+curve*px,at(a.y,b.y,u)+curve*py]
  }
  const trail=Math.min(.76,unit*5/span)
  add(t,ms,u=>{
   const speed=.78*u+.22*u*u
   const [x,y]=point(speed)
   g.lineCap='round'
   for(let j=0;j<12;j++){
    const f=j/12,s=speed-f*trail
    if(s<=0)break
    g.globalAlpha=(1-f)*.74
    g.strokeStyle=color[0];g.lineWidth=unit*.45*(1-f)*weight
    g.beginPath();g.moveTo(...point(s));g.lineTo(...point(Math.max(0,s-trail/12)));g.stroke()
    g.strokeStyle=color[2];g.lineWidth=Math.max(.7,unit*.12*(1-f)*weight);g.stroke()
   }
   glow(x,y,unit*weight,color,.82)
   g.globalAlpha=1
   jewel(x,y,unit*weight*(.34+.13*Math.sin(Math.PI*u)),u*2.3-.5,color)
  })
 }
 function pick(i,enemy,tempo){
  if(!start())return
  ring(anchors[i],performance.now(),460*tempo,enemy?red:blue,1.95)
 }
 function drop(from,to,enemy,ms,bank,tempo,sunlight=false){
  if(!start())return
  const t=performance.now(),a=anchors[from],b=anchors[to],color=sunlight?solar:enemy?red:blue
  arc(a,b,t,ms,color,(a.x<=b.x?-1:1)*(bank ? .94:.74),1)
  burst(b,t+ms,tempo*(bank?520:245),color,bank?1.72:.91)
  if(bank)ring(b,t+ms,tempo*460,color,1.62)
 }
 function transfer(frame,hero,enemy,ms,tempo){
  if(!start())return
  const {kind,from=[],to,n}=frame,t=performance.now(),target=anchors[to??(enemy?13:6)]
  const spell=kind==='power'||kind==='boss'||kind==='echo'
  const color=['relic','solar','forge'].includes(kind)?solar:spell?auras[hero]:enemy?red:blue
  if(kind==='forge'){
   const source=anchors[6]
   ring(source,t,820*tempo,solar,2.2,'seal')
   if(to!==6)arc(source,target,t,ms,solar,1.3,1.25)
   burst(target,t+ms,650*tempo,solar,2.1)
   return
  }
  const starts=[...new Set(from)]
  if(!starts.length){
   ring(target,t,670*tempo,color,2.25,'seal')
   ring(target,t+140*tempo,810*tempo,color,2.1)
   burst(target,t,700*tempo,color,1.91)
   return
  }
  for(const [j,index] of starts.entries()){
   const a=anchors[index]
   ring(a,t,590*tempo,color,1.98,spell?'seal':'ring')
   if(spell&&hero===0){
    arc({x:a.x+unit*2.55,y:a.y-unit*3.2},a,t,ms*.26,solar,.12,.95)
    burst(a,t+ms*.26,470*tempo,solar,1.52)
   }else if(spell&&hero===1){
    ring(a,t+88*tempo,600*tempo,tide,1.7)
   }
   const count=starts.length>1?1:Math.min(n||1,4)
   for(let k=0;k<count;k++){
    const offset=(k-(count-1)/2)
    const bend=(j%2?1:-1)*.99+offset*.96
    const delay=ms*((spell&&hero===0 ? .26:.09)+k*.045)
    arc(a,target,t+delay,ms-delay,color,bend,.91)
   }
  }
  ring(target,t+ms,620*tempo,color,2.12,spell?'seal':'ring')
  burst(target,t+ms,640*tempo,color,Math.min(2.72,1.7+(n||1)*.12))
 }
 function surge(enemy,tempo,win=false){
  if(!start())return
  const target=anchors[enemy?13:6],t=performance.now(),color=win?solar:enemy?red:blue
  ring(target,t,740*tempo,color,2.05,'seal')
  if(win)burst(target,t,770*tempo,solar,2.9)
 }
 for(const event of ['resize','scroll','pagehide'])window.addEventListener(event,clear,{passive:true})
 document.addEventListener('visibilitychange',clear)
 motion.addEventListener?.('change',clear)
 return {clear,pick,drop,transfer,surge}
}

return {battlefield}
})();
modules['rewards.mjs']=(()=>{
const {factions:F,relics:R,owned,pool}=modules['engine.mjs']
const {achievements}=modules['records.mjs']
const {battleNumber}=modules['campaign.mjs']
const {icon,portrait}=modules['art.mjs']

// One baseline per run. Unlike map notifications, it survives draws and the second trail.
function collection(p){
 return {factions:owned(p),relics:pool(p),veteran:p.clears>0,
  medals:achievements(p).filter(a=>a.earned).map(a=>a.id),bosses:[...p.bosses],crowns:[...p.book.crownedRelics]}
}
function startRewards(p,r,s){
 if(r.classic||r.practice||r.beforeRun)return
 if(!s||(!r.trail&&!r.stage&&r.phase!=='result'&&!s.plies&&!s.stats.captures)){
  r.beforeRun=collection(p)
  return
 }
 // Older saves retain cumulative totals, a battle log and only the last battle's notices.
 // Subtract verified wins and captures. Never infer ownership from equipped relics.
 const number=battleNumber(r),finished=r.phase==='result',won=finished&&r.outcome==='won'
 const wins=number-1+Number(won),clear=r.trail||(won&&r.stage===2)
 let stage=number-1,captures=finished?0:s.stats.captures
 if(!finished)stage--
 for(const g of p.book.history){
  if(stage<0||g.stage!==stage||g.hero!==r.hero||g.mode!==(r.hard?'Veteran':'Adventure'))break
  captures+=g.captures
  if(g.outcome!=='tie')stage--
 }
 const before=collection({...p,wins:Math.max(0,p.wins-wins),clears:Math.max(0,p.clears-Number(!!clear)),takes:Math.max(0,p.takes-captures)})
 before.medals=before.medals.filter(id=>!r.awards?.includes(id))
 before.bosses=before.bosses.filter(i=>!r.news?.some(n=>n.startsWith(F[i].name+' defeated · ')))
 before.partial=number>1||stage>=0
 r.beforeRun=before
}
function newRewards(p,r){
 const now=collection(p),old=r.beforeRun
 const added=k=>now[k].filter(id=>!old[k]?.includes(id))
 return {factions:added('factions'),relics:added('relics'),veteran:now.veteran&&!old.veteran,
  medals:achievements(p).filter(a=>a.earned&&!old.medals.includes(a.id)),bosses:added('bosses'),crowns:added('crowns')}
}

const names=(items,join='and')=>items.length<2?items[0]:items.slice(0,-1).join(', ')+(items.length>2?',':'')+' '+join+' '+items.at(-1)
const party=ids=>ids.map(i=>F[i].name)
const prizes=ids=>ids.map(k=>R[k].name)
const item=(glyph,copy)=>'<div class="reward-item">'+icon(glyph)+'<span>'+copy+'</span></div>'
function goal(p){
 const playable=owned(p)
 if(!playable.includes(1))return 'Win a battle to play as Corali.'
 if(!playable.includes(2))return 'Win one more battle to play as Mycel.'
 if(!p.clears)return 'Win battle 3 to unlock Veteran difficulty.'
 if(!p.takes)return 'Make a capture to unlock Sun compass.'
 if(p.wins<5)return 'Win '+(5-p.wins)+' more battle'+(p.wins===4?'':'s')+' to unlock Eclipse.'
 if(p.book.crownedRelics.length<Object.keys(R).length)return 'Beat a boss with a different relic to earn its crown.'
 return ''
}
function rewardsView(p,r,storage=true,review=true){
 if(r.classic||r.practice)return ''
 const {factions,relics,veteran,medals,bosses,crowns}=newRewards(p,r)
 const rows=[]
 if(factions.length)rows.push('<div class="reward-item"><span class="new-faces">'+factions.map(portrait).join('')+'</span><span>Play as <b>'+names(party(factions),'or')+'</b>.</span></div>')
 if(veteran)rows.push(item('flame','Choose <b>Veteran</b> difficulty.'))
 if(relics.length)rows.push(item(R[relics[0]].icon,'<b>'+names(prizes(relics))+'</b> can now appear at relic stops.'))
 const any=rows.length||bosses.length||medals.length||crowns.length
 if(!any)rows.push('<p>'+(r.beforeRun.partial?'No new unlocks recorded.':'No new unlocks this run.')+' '+goal(p)+'</p>')
 if(bosses.length)rows.push(item('crown','First victory over <b>'+names(party(bosses))+'</b>.'))
 if(crowns.length)rows.push(item('crown',(crowns.length===1?'New relic crown':'New relic crowns')+' · <b>'+names(prizes(crowns))+'</b>'))
 if(medals.length){
  const label='<span><b>New achievement'+(medals.length>1?'s':'')+'</b> · '+medals.map(a=>a.name).join(' · ')+'</span>'
  rows.push(review?'<button class="reward-item medal-link" data-act="records" data-id="1">'+icon('trophy')+label+icon('move')+'</button>':item('trophy',label))
 }
 const saved=storage?'Saved in this browser':'This session only'
 const summary='<b>'+saved+'</b><span>Factions, modes, relic options and records</span>'
 return '<div class="run-rewards">'+
  '<h3>'+(any?'Unlocked this run':'Run progress')+'</h3>'+rows.join('')+
  (r.beforeRun.partial?'<p class="earlier">This older save may omit some rewards from earlier battles.</p>':'')+
  '<div class="saved-rewards">'+icon('shield')+'<span>'+summary+'</span>'+
  (review?'<button data-act="library">Collection'+icon('move')+'</button>':'')+'</div>'+
  item('restart','<b>New run</b> · New path, level 1 base, 0 crystals banked and no relics equipped.')+'</div>'
}

return {startRewards,newRewards,rewardsView}
})();
modules['relics.mjs']=(()=>{
const {relics}=modules['engine.mjs']
const {icon}=modules['art.mjs']
const {levelGuide}=modules['forge.mjs']

function relicState(key,state){
 if(key==='lantern')return 'Used at battle start'
 const left=key==='lens'?state.charges[0]:key==='comet'?3-(state.spent.comet||0):state.spent[key]?0:1
 if(!left)return 'Used this battle'
 if(key==='lens')return left+' power charge'+(left===1?'':'s')+' left'
 if(key==='comet')return left+' of 3 uses left'
 return 'Ready'
}

// Use one non-modal tooltip, outside the centered layout, including on touch devices.
function relicBar(bar,base,meter){
 const tip=document.createElement('div')
 tip.id='relic-tip'
 tip.setAttribute('role','tooltip')
 tip.hidden=true
 document.body.append(tip)
 let anchor=null,pinned=false,hovered=null
 function hide(){
  if(!anchor)return false
  anchor.removeAttribute('aria-describedby')
  anchor.classList.remove('inspecting')
  tip.hidden=true
  anchor=null;pinned=false
  return true
 }
 function place(){
  if(!anchor)return
  const b=anchor.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight
  const x=Math.min(innerWidth-w-10,Math.max(10,b.left+(b.width-w)/2))
  const below=b.bottom+h+18<innerHeight
  tip.style.left=x+'px'
  tip.style.top=Math.max(6,below?b.bottom+8:b.top-h-8)+'px'
  tip.style.setProperty('--pointer',b.left+b.width/2-x+'px')
  tip.classList.toggle('under',below)
 }
 function show(el,pin=false){
  if(el.disabled)return
  if(anchor!==el)hide()
  const forge=el===base||el===meter
  const relic=forge?base.dataset:relics[el.dataset.relic]
  anchor=el;pinned=pin
  anchor.setAttribute('aria-describedby',tip.id)
  anchor.classList.add('inspecting')
  tip.innerHTML=`<strong>${icon(relic.icon)}${relic.name}<small>${forge?relic.state:el.dataset.state}</small></strong><span>${relic.help}</span>`+(forge?levelGuide(+relic.level):'')
  tip.hidden=false
  place()
 }
 function watch(el){
  el.addEventListener('pointerenter',e=>{
   if(e.pointerType==='touch')return
   hovered=el;show(el)
  })
  el.addEventListener('pointerleave',e=>{
   if(e.pointerType==='touch')return
   hovered=null
   if(anchor===el&&!pinned&&!el.matches(':focus-visible'))hide()
  })
  el.addEventListener('focus',()=>{if(el.matches(':focus-visible'))show(el)})
  el.addEventListener('blur',()=>{if(anchor===el&&hovered!==el)hide()})
  el.addEventListener('click',()=>{
   if(anchor===el&&pinned)hide()
   else show(el,true)
  })
 }
 if(base)watch(base)
 if(meter)watch(meter)
 document.addEventListener('pointerdown',e=>{if(!bar.contains(e.target)&&!base?.contains(e.target)&&!meter?.contains(e.target))hide()})
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&hide()){e.preventDefault();e.stopImmediatePropagation()}
 },true)
 window.addEventListener('resize',place)
 window.addEventListener('scroll',place,{passive:true})
 window.addEventListener('blur',hide)
 function render(keys,state){
  if(bar.dataset.keys!==keys.join(',')){
   hide();hovered=null
   bar.dataset.keys=keys.join(',')
   bar.innerHTML=keys.map(key=>`<button type="button" data-relic="${key}">${icon(relics[key].icon)}${relics[key].name}</button>`).join('')
   for(const el of bar.children)watch(el)
  }
  for(const el of bar.children){
   const key=el.dataset.relic
   el.dataset.state=relicState(key,state)
   el.classList.toggle('used',el.dataset.state.startsWith('Used'))
  }
  if(anchor?.disabled)hide()
  else if(anchor)show(anchor,pinned)
 }
 return {render,hide}
}

return {relicState,relicBar}
})();
modules['sound.mjs']=(()=>{
// "Crossing the terminator". Every two measures share a chord and a short reply.
// The map and the battlefield use the same transport, so no melody restarts on a move.
const bars=[
 [35,47,54,57,62,66],[31,43,50,59,62,69],[38,50,57,61,64,66],[33,45,52,59,61,64],
 [35,47,54,59,62,69],[30,42,49,57,61,66],[31,43,50,57,59,62],[33,45,52,57,62,64],
 [40,52,59,62,66,67],[35,47,54,57,62,66],[31,43,50,59,62,66],[38,50,57,62,64,69],
 [40,52,59,62,66,67],[31,43,50,57,59,62],[33,45,52,59,62,64],[30,42,49,54,57,61]
]
const melody=[
 [[0,78],[3,74],[5,71],[12,73]],[[2,74],[8,71],[11,69]],[[0,66],[6,69],[9,76],[12,78]],[[4,73],[7,71],[12,69]],
 [[0,78],[3,74],[5,71],[9,81],[12,78]],[[3,76],[6,73],[11,69]],[[0,71],[5,74],[8,78],[14,76]],[[0,74],[10,69]],
 [[0,71],[3,76],[5,78],[12,79]],[[0,78],[6,74],[9,71],[12,73]],[[0,74],[4,71],[8,69],[13,66]],[[2,64],[6,66],[10,69]],
 [[0,71],[3,76],[5,78],[10,74],[13,71]],[[0,69],[7,67],[12,66]],[[1,64],[4,69],[7,71],[12,76]],[[0,73],[6,69],[10,66]]
]
const frequency=n=>440*2**((n-69)/12)
const stepSeconds=30/84
const clamp=n=>Math.max(0,Math.min(n,1))
function layers({player=0,rival=0,boss=false,rest=false}={}){
 if(rest)return {field:0,drums:0,strings:0,horns:0}
 const lead=Math.max(player,rival)
 // No wall-clock escalation. A player can think for as long as they want.
 const pace=clamp((player+rival)/40)
 const finish=clamp((lead-14)/9)
 const close=clamp((6-Math.abs(player-rival))/5)*finish
 return {
  field:1,drums:clamp(.33+.28*pace+.26*finish+.23*close+(boss ? .38:0)),
  strings:clamp(.08+.36*pace+.37*finish+.26*close+(boss ? .32:0)),
  horns:boss?1:clamp(.45*finish+.45*close)
 }
}
function mix(ac,prefs,scene={}){
 const gain=(parent,v=1)=>{const n=ac.createGain();n.gain.value=v;n.connect(parent);return n}
 const limiter=ac.createDynamicsCompressor()
 limiter.threshold.value=-11;limiter.ratio.value=5;limiter.knee.value=7;limiter.attack.value=.004;limiter.release.value=.19
 limiter.connect(ac.destination)
 const master=gain(limiter,prefs.sound?1:0)
 const fx=gain(master,prefs.effects/100),music=gain(master,prefs.music*.0056)
 const stems=Object.fromEntries(Object.entries(layers(scene)).map(([key,value])=>[key,gain(music,value)]))
 const {field,drums,strings,horns}=stems
 const dry=gain(master,prefs.music*.0056)
 const skin=gain(dry,layers(scene).drums)
 // The low drum stays dry. Only its upper resonance reaches the stereo chamber.
 const reverb=ac.createConvolver(),seconds=2.65
 const ir=ac.createBuffer(2,Math.floor(seconds*ac.sampleRate),ac.sampleRate)
 for(let c=0;c<2;c++){
  const d=ir.getChannelData(c)
  let prev=0
  for(let i=0;i<d.length;i++){
   prev=prev*.72+(Math.random()-.5)*.28
   d[i]=prev*(1-i/d.length)**4*Math.min(i/820,1)
  }
 }
 reverb.buffer=ir
 const damp=ac.createBiquadFilter();damp.frequency.value=3800
 reverb.connect(damp);damp.connect(master)
 const send=(bus,v)=>{const n=gain(reverb,v);bus.connect(n)}
 send(music,.48);send(fx,.22)
 function update(){
  const t=ac.currentTime
  master.gain.setTargetAtTime(prefs.sound?1:0,t,.014)
  fx.gain.setTargetAtTime(prefs.effects/100,t,.025)
  for(const n of [music,dry])n.gain.setTargetAtTime(prefs.music*.0056,t,.105)
 }
 function setScene(next){
  scene=next
  const weights=layers(scene),time=ac.currentTime,tau=scene.rest ? .22:.48
  for(const [key,bus] of Object.entries(stems))bus.gain.setTargetAtTime(weights[key],time,tau)
  skin.gain.setTargetAtTime(weights.drums,time,tau)
 }
 const wave=amps=>ac.createPeriodicWave(new Float32Array(amps.length+1),Float32Array.from([0,...amps]))
 const bow=wave([1,.33,.26,.2,.08,.11,.035,.07,.04,.01])
 const brass=wave([1,.84,.58,.23,.09,.06,.017])
 const string=wave([1,.24,.18,.13,.02,.04])
 const noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate)
 const noiseData=noise.getChannelData(0)
 for(let i=0;i<noiseData.length;i++)noiseData[i]=Math.random()*2-1
 function envelope(src,bus,at,level,attack,len,pan){
  const env=ac.createGain(),g=env.gain
  g.setValueAtTime(0,at);g.linearRampToValueAtTime(level,at+attack)
  if(attack>.075&&attack<len*.58)g.linearRampToValueAtTime(level*.76,at+len*.6)
  g.exponentialRampToValueAtTime(.00001,at+len)
  src.connect(env)
  if(pan&&ac.createStereoPanner){
   const pos=ac.createStereoPanner();pos.pan.value=pan;env.connect(pos);pos.connect(bus)
  }else env.connect(bus)
 }
 function voice(bus,hz,at,level,attack,len,pan=0,end=hz,shape='sine'){
  const o=ac.createOscillator()
  if(typeof shape==='string')o.type=shape
  else o.setPeriodicWave(shape)
  o.frequency.setValueAtTime(hz,at)
  if(end!==hz)o.frequency.exponentialRampToValueAtTime(end,at+len)
  envelope(o,bus,at,level,attack,len,pan)
  o.start(at);o.stop(at+len+.015)
 }
 function air(bus,t,from,to,level,attack,len,pan=0,q=1.2){
  const src=ac.createBufferSource(),filter=ac.createBiquadFilter()
  src.buffer=noise;filter.type='bandpass';filter.Q.value=q
  filter.frequency.setValueAtTime(from,t);filter.frequency.exponentialRampToValueAtTime(to,t+len)
  src.connect(filter);envelope(filter,bus,t,level,attack,len,pan)
  src.start(t,Math.random()*.4);src.stop(t+len+.01)
 }
 function glass(bus,n,t,level,tail,pan){
  const f=frequency(n)
  voice(bus,f,t,level,.007,tail,pan)
  voice(bus,f*2.007,t+.003,level*.29,.003,tail*.54,pan)
  voice(bus,f*3.013,t,level*.10,.002,tail*.25,pan)
  voice(bus,f*.5,t,level*.26,.012,tail*.46,pan)
 }
 function drum(t,f,k,pan){
  voice(skin,f*2.3,t,.16*k,.004,.081,pan,f,brass)
  voice(skin,f*1.09,t+.004,.25*k,.021,.91,pan,f*.93)
  voice(drums,f*1.67,t,.077*k,.007,.49,pan,f*1.48,string)
  air(drums,t,2200,250,.18*k,.004,.18,pan)
 }
 function tick(step,t){
  const bar=Math.floor(step/16)%bars.length,j=step%16,chord=bars[bar],root=frequency(chord[0])
  if(!j){
   for(const [i,n] of chord.entries()){
    const f=frequency(n),v=i===0 ? .101:i===1 ? .060:.037,a=t+i*.045
    voice(music,f,a,v,1.42,9.35,i%2 ? .36:-.33,f*1.001)
    voice(music,f*1.003,a,v*.54,1.97,9.25,i%2?-.46:.45,f*.999)
    if(i===1)voice(music,f*2,a,.024,1.6,8.6,.15,f*1.001,string)
   }
  }
  for(const [on,n] of melody[bar])if(j===on){
   const pan=Math.sin(bar+j)*.46
   glass(music,n,t,.042,3.6,pan)
   glass(music,n,t+stepSeconds*1.5,.012,2.8,-pan)
  }
  if(scene.rest)return
  // A low, plucked answer crosses the stereo field. Bows play a 3+3+2 figure.
  if([0,3,6,10,12].includes(j)){
   const f=frequency(chord[j===0?1:j===3||j===10?2:j===6?4:3])
   voice(field,f*1.014,t,.095,.013,1.55,j%3?-.29:.29,f*.994,string)
   voice(field,f*2,t,.026,.005,.52,.32,f*1.98)
  }
  const accent=[0,3,6,8,11,14].includes(j)
  const pattern=bar%2?[2,3,4,2,3,4,5,3]:[1,2,3,1,2,4,2,3]
  const pitch=frequency(chord[pattern[j%8]]),v=accent ? .112:.067
  voice(strings,pitch,t,v,.041,.82,-.42,pitch*1.006,bow)
  voice(strings,pitch*1.005,t+.016,v*.76,.053,.70,.45,pitch*.998,bow)
  if(j===0||j===8)drum(t,root<83?root:root/2,j ? .76:1,0)
  if(j===6||j===11||j===14||(bar%4===3&&j===15))drum(t,root*1.5,j===11 ? .32:.50,j%2?-.34:.32)
  if(j%2)air(drums,t+.014,7100,3100,j===7||j===15 ? .071:.04,.012,.19,j%4===1 ? .48:-.48)
  if(j===0||j===9){
   const h=j?frequency(chord[2])/2:root
   voice(horns,h,t,.18,.29,2.99,-.18,h*1.002,brass)
   voice(horns,h*2.009,t+.021,.105,.43,3.15,.24,h*1.995,bow)
   if(scene.boss)drum(t+stepSeconds*.75,root*1.13,.63,-.25)
  }
  if(j===13&&bar%4===3)air(strings,t,600,4500,.095,.94,1.45,-.32)
 }
 const phrases={
  open:[62,69,76],hint:[71,78],extra:[66,73,78],capture:[50,57,62,69,78],
  forge:[50,62,69,74,78,86],solar:[86,81,78,74,81,86],
  power:[57,61,69,76],echo:[69,81,69,81],relic:[69,73,78,81],sweep:[62,66,69],
  win:[50,57,66,69,73,81,86],loss:[62,59,54,47],tie:[69,66,69],
  map:[62,69,73],visit:[69,76,78],sail:[50,57,62,66,73],boss:[47,54,59,62],ui:[74]
 }
 const spells=[[86,81,74,69],[59,66,71,78],[69,81,69,81],[47,54,59,66],
  [50,57,62,74],[52,59,66,64],[59,54,50,47],[54,66,73,78]]
 function cue(kind,{enemy=false,pit=6,step=0,hero=0,amount=1,delay=0,at=ac.currentTime+.008}={}){
  if(!prefs.effects||!prefs.sound)return
  const pan=pit===6 ? .62:pit===13?-.62:((pit>6?12-pit:pit)-2.5)*.2
  if(kind==='pick'){
   air(fx,at,480,2500,.14,.043,.19,pan)
   voice(fx,enemy?155:185,at,.13,.012,.32,pan,enemy?95:310,string)
   glass(fx,enemy?54:62,at,.064,.4,pan);return
  }
  if(kind==='drop'||kind==='base'){
   const bank=kind==='base',n=[62,66,69,71,74,76,78,81][step%8]-(enemy?12:0)
   const land=at+delay
   air(fx,at,720,3300,.078,Math.max(.012,delay*.5),delay+.075,pan)
   // The short stone click sits under the pitched crystal, exactly at impact.
   air(fx,land,3400,980,.24,.001,.067,pan,.7)
   voice(fx,enemy?496:684,land,.106,.002,.092,pan,114,brass)
   glass(fx,bank?(enemy?62:74):n,land,bank ? .119:.083,bank?1.16:.56,pan)
   if(bank){
    voice(fx,171,land,.19,.012,.68,pan*.5,73,string)
    glass(fx,enemy?69:81,land+.044,.066,1.2,pan)
   }
   return
  }
  const spell=kind==='power'||kind==='boss'||kind==='echo'
  const notes=spell?spells[hero]:phrases[kind]||phrases.ui
  const soft=['hint','ui','map','visit'].includes(kind)
  if(kind==='capture'||spell||kind==='relic'||kind==='forge'||kind==='solar'){
   const hit=at+delay
   const dark=kind==='boss'||hero===3,down=kind==='power'&&hero===0||kind==='boss'&&hero===6
   air(fx,at,down?5900:390,down?280:4600,.24,Math.max(.045,delay*.72),delay+.34,pan)
   if(spell)voice(fx,down?1244:112,at,.095,.035,delay+.27,pan,down?91:672,down?'sine':string)
   if(kind==='capture'){
    for(let j=0;j<Math.min(6,amount);j++){
     air(fx,at+.017*j,4800-j*400,790,.19,.002,.115,pan*(j%2?1:-1),.85)
    }
   }
   voice(fx,dark?113:161,hit,.24,.012,1.23,0,dark?42:69,brass)
   voice(fx,dark?61:91,hit,.15,.033,1.35,0,dark?47:73)
   air(fx,hit,1900,240,.32,.006,.43,pan,.83)
   glass(fx,enemy?59:74,hit+.025,.105,1.74,pan)
  }
  if(kind==='win'||kind==='sail'||kind==='loss'){
   const tonic=kind==='loss'?35:38
   for(const n of [tonic,tonic+7,tonic+12])voice(fx,frequency(n),at,.14,.11,2.7,0,frequency(n)*1.003,brass)
   air(fx,at,3500,800,.126,.064,1.23)
  }
  notes.forEach((n,i)=>glass(fx,n-(enemy&&kind!=='boss'?12:0),at+i*(kind==='win' ? .147:.094),soft ? .057:.084,soft ? .74:1.69,(i/(notes.length-1||1)-.5)*.8))
 }
 return {tick,update,cue,setScene}
}
/* ---------- Guarded audio session: ambient by default ----------
   Setting the session to ambient lets soft game sounds mix with
   other apps instead of pausing them. Applied at startup, on taps,
   and before any sound starts. Browsers without navigator.audioSession
   simply skip it. */
var audioSessionState = { supported: false, type: null };
function applyAudioSession(){
  try{
    if (typeof navigator !== "undefined" && navigator.audioSession){
      navigator.audioSession.type = "ambient";
      audioSessionState.supported = true;
      audioSessionState.type = navigator.audioSession.type;
    }
  }catch(e){ /* older browsers: nothing to set */ }
  return audioSessionState.type;
}
applyAudioSession();
window.__scattercrownAudioSession = { state: audioSessionState, apply: applyAudioSession };
if (window.addEventListener){
  window.addEventListener("pointerdown", function(){ applyAudioSession(); }, false);
}
function soundtrack(prefs){
 let ac,engine,next=0,index=0,scene={rest:true}
 function plan(){
  if(!engine||document.hidden||!prefs.sound||!prefs.music)return
  if(next<ac.currentTime)next=ac.currentTime+.032
  while(next-ac.currentTime<.265){
   engine.tick(index++,next)
   next+=stepSeconds
  }
 }
 function wake(){
  applyAudioSession()
  if(!prefs.sound||document.hidden)return
  try{
   if(!ac){
    ac=new (window.AudioContext||window.webkitAudioContext)()
    engine=mix(ac,prefs,scene)
    setInterval(plan,80)
   }
   if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().catch(()=>{})
   plan()
  }catch{ /* A blocked audio device must never interrupt a move. */ }
 }
 function update(){
  if(prefs.sound)wake()
  engine?.update()
 }
 document.addEventListener('visibilitychange',()=>{
  if(!ac)return
  if(document.hidden)ac.suspend().catch(()=>{})
  else wake()
 })
 return {wake,update,cue:(...args)=>engine?.cue(...args),setScene:value=>{scene=value;engine?.setScene(value)}}
}

return {stepSeconds,layers,mix,soundtrack}
})();
modules['game.mjs']=(()=>{
const {collectionView}=modules['collection.mjs']
const {openingMove}=modules['opening.mjs']
const {forgePlate,renderForge}=modules['forge.mjs']
const {practiceBattle,steps,trainingTargets}=modules['training.mjs']
const {battlefield}=modules['battle.mjs']
const {migrate,record,recordView,rank,recap}=modules['records.mjs']
const {startRewards,rewardsView}=modules['rewards.mjs']
const {initMap,offerRoutes,canTravel,isNextStop,chooseRelic,leaveStop,travel,battleNumber,legEnd,canExtend,extendTrail,difficulty}=modules['campaign.mjs']
const {relicBar,relicState}=modules['relics.mjs']
const {mapView,visitView,scoutView,encounterResult,trailButton}=modules['cartography.mjs']
const {soundtrack}=modules['sound.mjs']
const {factions:F, relics:R, runStart,battle,apply,base,row,moves,side,opposite,targets,powerMove,choose,cpu,sow,unlocked,owned,unlockGoal,migrateRoster,initForge,banked}=modules['engine.mjs']
const {plate,icon,crest,portrait,gem,stones}=modules['art.mjs']
const $=sel=>document.querySelector(sel), $$=sel=>[...document.querySelectorAll(sel)]
const board=$('#board'),dialog=$('#dialog'),sheet=$('#sheet')
const key='scattercrown-v1'
const onTitle=()=>document.body.classList.contains('at-title')
let profile={wins:0,clears:0,takes:0,lost:0,wonWith:[],best:0,bosses:[]},settings={sound:true,music:35,effects:70,visuals:true,fast:false,confirm:window.matchMedia('(pointer:coarse)').matches}
let run=runStart(),s=battle(run),storage=true
try{
 const last=JSON.parse(localStorage.getItem(key))
 if(last){
  run=last.run;s=last.s
  Object.assign(profile,last.profile)
  Object.assign(settings,last.settings)
  migrateRoster(profile,run)
 }
}catch{storage=false}
profile.legacyFactions??=[]
initForge(run,s)
let lesson=null
const audio=soundtrack(settings)
initMap(run);offerRoutes(run,profile);migrate(profile,run,s)
startRewards(profile,run,s)
let busy=false,aim=false,chosen=null,epoch=0,timer,panel=''
let keyboard=false
const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
function save(){
 // Practice can change the sound setting, but the stored board always belongs to the player.
 const game=lesson?.paused??{run,s}
 try{localStorage.setItem(key,JSON.stringify({profile,settings,...game}))}catch{storage=false}
}
function toast(t){
 clearTimeout(timer);$('#notify').textContent=t;$('#notify').classList.add('show')
 timer=setTimeout(()=>$('#notify').classList.remove('show'),2750)
}
function soundIcon(){
 const audible=settings.sound&&(settings.music||settings.effects)
 for(const control of $$('[data-act="audio"]')){
  control.innerHTML=icon(audible?'sound':'mute')
  control.title=audible?'Mute music and effects':'Turn on audio'
  control.setAttribute('aria-label',control.title)
 }
}
function wake(){audio.wake()}
function toggleMaster(){
 settings.sound=!settings.sound
 if(!settings.effects&&!settings.music){
  settings.sound=true;settings.effects=70;settings.music=35
 }
 soundIcon();save();audio.update();audio.cue('ui')
}
function mount(){
 $$('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));soundIcon()
 $('#goalGem').innerHTML=gem()
 $('#outer').innerHTML=plate()
 for(let p of [1,0]){
  const list=p?row(1).reverse():row(0)
  $(p?'#top':'#bottom').innerHTML=list.map((i,k)=>`<div class="cell">
   <button data-pit="${i}" id="p${i}" class="pit" type="button"><span class="well"><span class="stones"></span></span><span class="solar-mark">${icon('sun')}</span><span class="num"></span><span class="preview"></span></button>
   ${k<5?'<svg class="dir" viewBox="0 0 14 22" fill="none" aria-hidden="true"><path d="m3 4 7 7-7 7" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg>':''}</div>`).join('')
  const tag=p?'div':'button'
  board.insertAdjacentHTML('beforeend',`<${tag} id="p${base(p)}" class="base ${p?'red':'blue'}"><span class="core"><span class="sigil">${p?'':forgePlate()}</span><span class="score"></span><small>${p?'Enemy':'Your'} <br>base</small><i></i>${p?'':'<span class="base-level" hidden></span>'}</span><span class="preview"></span></${tag}>`)
 }
}
mount()
const places=Array.from({length:14},(_,i)=>$('#p'+i))
const meter=$('#forge-meter'),equipped=relicBar($('#relicbar'),places[6],meter)
const vfx=battlefield($('#particles canvas'),board,places,settings,motion)
function soundScene(){
 audio.setScene({player:s.b[6],rival:s.b[13],boss:!!F[s.chars[1]].boss,rest:onTitle()||s.ended||dialog.open})
}
function atmosphere(b){
 const enabled=settings.visuals&&!motion.matches
 document.body.classList.toggle('quiet',!enabled)
 document.body.classList.toggle('final-stretch',enabled&&Math.max(b[6],b[13])>=18)
 for(const [name,i] of [['player',6],['rival',13]]){
  document.body.style.setProperty('--'+name+'-light',Math.min(.42,Math.max(0,(b[i]-14)*.042)))
 }
}
motion.addEventListener?.('change',()=>atmosphere(s.b))
function identity(p){
 let f=s.chars[p],el=$(p?'#enemy':'#hero')
 el.classList.toggle('warden',!!F[f].boss)
 el.innerHTML=portrait(f)+`<span><small>${F[f].boss?icon('crown')+' Boss':p?'Enemy':'You'}</small><strong>${F[f].name}</strong>${F[f].boss?'<span class="threshold">'+(s.charges[1]?F[f].power+' · '+Math.min(s.b[13],10)+'/10':'Power spent')+'</span>':''}</span>`
 if(!lesson&&!p&&profile.wonWith.includes(f)){
  el.querySelector('small').insertAdjacentHTML('beforeend','<span class="wreath">'+icon(profile.book.veteran[f]?'trophy':'crown')+'</span>')
 }
 el.title=F[f].boss?F[f].help:F[f].people+(run.classic?'':' • '+F[f].power+' • '+s.charges[p]+' left')
 let core=places[base(p)].querySelector('.sigil')
 core.querySelector('.crest')?.remove();core.insertAdjacentHTML('afterbegin',crest(f))
}
function renderBoard(frame){
 const {b,solar}=frame
 renderForge(places[6],frame,s.prior,meter)
 if(places[6].dataset.value!==String(b[6])||places[13].dataset.value!==String(b[13]))atmosphere(b)
 b.forEach((n,i)=>{
  const el=places[i]
  const golden=i===solar
  if(el.dataset.value===String(n)&&golden===el.classList.contains('solar'))return
  el.dataset.value=n
  if(i%7===6){
   el.querySelector('.score').textContent=n
   el.style.setProperty('--progress',Math.min(n/25,1))
   el.classList.toggle('close-in',n>=20)
   return
  }
  el.classList.toggle('solar',golden)
  el.querySelector('.stones').innerHTML=stones(n,i,golden)
  el.querySelector('.num').textContent=n
  el.setAttribute('aria-label',(side(i)?'Enemy pit '+(13-i):'Your pit '+(i+1))+', '+n+' crystal'+(n!==1?'s':'')+(golden?', including Solar. It drops last and returns from a red pit.':''))
 })
}
function say(title,sub,tint='blue'){
 const live=$('#live')
 live.dataset.tint=tint
 live.firstElementChild.textContent=title
 live.lastElementChild.textContent=sub
}
function legal(){
 if(busy||s.turn||s.ended)return []
 if(lesson)return trainingTargets(lesson.step,aim)
 return aim&&run.hero!==2?targets(s):moves(s.b,0)
}
function controls(){
 $('.wordmark').disabled=!!(lesson||busy||s.turn||s.ended)
 const list=legal()
 for(let p of [1,0])for(let i of row(p)){
  const el=places[i],ok=list.includes(i)
  el.disabled=!ok;el.classList.toggle('legal',ok)
 }
 const f=F[run.hero],pw=$('#power')
 pw.hidden=run.classic
 board.classList.toggle('targeting',aim)
 pw.classList.toggle('active',aim)
 pw.setAttribute('aria-pressed',String(aim))
 pw.disabled=busy||!!s.turn||s.ended||(!aim&&!targets(s).length)||!!(lesson&&!steps[lesson.step]?.power)
 pw.classList.toggle('teach-power',!!lesson&&!pw.disabled&&!aim)
 pw.innerHTML=icon(aim?'close':f.icon)+`<span><strong>${aim?'Cancel':f.power}</strong><small>${aim?f.power:!s.charges[0]?'Used':s.used?'Next turn':'Power · '+s.charges[0]+'/'+(s.gear.includes('lens')?2:1)}</small></span>`
 pw.setAttribute('aria-description',aim?'Cancel without using your power':f.help)
 $('.hint').disabled=busy||!!s.turn||s.ended||aim
 $('.try-lesson').hidden=!!(lesson||busy||run.classic||s.ended||profile.trained||profile.wins||profile.lost||progressed()||aim)
}
function info(){
 if(lesson){coach();return}
 if(s.ended)return
 if(aim){say(F[run.hero].power,F[run.hero].prompt,'gold');return}
 if(s.turn){say(F[s.chars[1]].name+(s.extra?' goes again': ' is thinking…'),s.summary||'Watch the red pits.','red');return}
 if(s.echo){say('Echo ready',F[2].prompt,'gold');return}
 if(!s.plies&&!s.used&&F[s.chars[1]].boss){say('Your turn',F[s.chars[1]].help);return}
 if(s.solar!=null&&!s.used&&!s.history[0]?.note.includes('captured')){
  const title=s.extra&&!s.used?'Extra turn!':'Your turn'
  const effect=s.forge===3?'Aim for red to grab a crystal.':'It flies home from red.'
  say(title,'Solar drops last from pit '+(s.solar+1)+'. '+effect)
  return
 }
 if(!s.plies&&!s.used){say('Your turn',s.summary||(settings.confirm?'Tap a blue pit to preview your move.':'Pick a blue pit to spread its crystals.'));return}
 if(s.extra&&!s.used){say('Extra turn!',s.echoed?'Echo lets you play again.':'You landed in your base. Go again.');return}
 if(s.used){say('Your turn',s.summary+' Pick a blue pit.');return}
 if(s.history[0]?.note.includes('captured')){say('Your turn',s.summary);return}
 if(s.forge===1&&s.plies>=4){say('Your turn','Bank '+(10-banked(s))+' more to forge a Solar crystal.');return}
 say('Your turn',s.plies<6?'Land in your base to go again.':'Pick a blue pit to spread its crystals.')
}
function draw(){
 identity(0);identity(1);renderBoard(s)
 const isBoss=!!F[s.chars[1]].boss
 document.body.classList.toggle('boss-battle',isBoss)
 soundScene()
 $('#campaign').hidden=run.classic
 if(lesson){
  $('#route').innerHTML='<b>Tutorial · '+Math.min(lesson.step+1,steps.length)+' of '+steps.length+'</b><span class="route-line">'+steps.map((_,i)=>(i?'<i class="'+(i<=lesson.step?'won':'')+'"></i>':'')+'<span class="node '+(i<lesson.step?'won':i===lesson.step?'current':'')+'"></span>').join('')+'</span>'
  $('#route').removeAttribute('title')
  $('#route').removeAttribute('aria-label')
  equipped.render([],s);controls();info()
  return
 }
 const count=battleNumber(run)+' of '+legEnd(run)
 const battleLabel=run.stage===2?(run.trail?'Final battle':'Crown battle')+' · '+count:
  (run.hard?'Veteran · ':'')+'Battle '+count
 $('#route').title=run.classic?'Classic game':battleLabel+' · View campaign map'
 $('#route').setAttribute('aria-label',$('#route').title)
 const current=battleNumber(run)
 const stepsLine=run.classic?'':Array.from({length:legEnd(run)},(_,i)=>{
  const n=i+1,crown=n%3===0
  const state=n===current?'current':n<current?'won':''
  const link=i?'<i class="'+(n<=current?'won':'')+'"></i>':''
  return link+'<span class="node '+state+(crown?' crown-node':'')+'">'+(crown?icon('crown'):'')+'</span>'
 }).join('')
 $('#route').innerHTML=run.classic?'<b>Classic</b>':`<b>${battleLabel}</b><span class="route-line${run.trail?' extended':''}">${stepsLine}</span>`
 equipped.render(run.gear,s)
 controls();info()
}
function clearMarks(){
 for(let el of places){
  el.classList.remove('passing','landing','source','taken','arrival')
  el.querySelector('.preview').textContent=''
 }
}
function resetPreview(){
 clearMarks();chosen=null
 if(!busy)info()
}
function mark(i,cl,text){
 let el=places[i];el.classList.add(cl)
 if(text)el.querySelector('.preview').textContent=text
}
function preview(i,hint=false,tap=false){
 if(lesson||!legal().includes(i)||dialog.open)return
 clearMarks()
 let n=s.b[i],heading='',body='',tint='blue',solarTip=''
 mark(i,'source')
 if(aim&&run.hero!==2){
  const {to,max}=powerMove(run.hero,i),amount=Math.min(n,max)
  mark(i,'source','−'+amount);mark(to,'landing','+'+amount)
  heading=F[run.hero].power;body=run.hero===1?'Pull '+amount+' across to your side.':'Bank '+amount+' and still take your turn.'
  const outcome=apply(s,{i,power:true}).s
  if(s.solar===i&&outcome.solar==null)solarTip=body='Bank '+amount+', including Solar. No return.'
  tint='gold'
  if(outcome.ended){
   let diff=outcome.b[6]-outcome.b[13]
   heading=diff>0?'Winning move':diff<0?'Enemy wins':'Draw'
   body='Final score '+outcome.b[6]+' to '+outcome.b[13]+'.'
   if(diff<0)tint='red'
  }
 }else{
  const {trail,last,take,extra}=sow(s.b,i)
  const counts={}
  for(let j of trail)counts[j]=(counts[j]||0)+1
  for(let j of new Set(trail))mark(j,j===last?'landing':'passing','+'+counts[j])
  const echo=aim&&run.hero===2
  const planned=echo?apply(s,{power:true,i:-1}).s:s
  const {s:finish,frames}=apply(planned,{i})
  const sunlight=frames.find(f=>f.kind==='solar')
  let score=finish.b[6]-s.b[6]
  if(sunlight){
   const net=finish.b[last]-s.b[last]
   mark(last,'landing',net===0?'☀':net>0?'+'+net:'−'+(-net))
   solarTip=sunlight.n===2?'Solar brings one enemy crystal home.':'Solar flies home from red.'
  }
  if(take){mark(opposite(last),'taken','−'+(take-1));mark(6,'landing','+'+score)}
  else if(score>0)mark(6,extra?'landing':'passing','+'+score)
  if(finish.ended){
   const diff=finish.b[6]-finish.b[13]
   heading=diff>0?'Winning move':diff===0?'Draw':'Enemy wins';tint=diff<0?'red':'gold'
   body='Final score '+finish.b[6]+' to '+finish.b[13]+'.'
  }else if(sunlight){
   heading='Bank '+score+' with Solar'
   body=solarTip+(planned.echo?' Go again.':'')
   tint='gold'
  }else if(take){
   heading='Capture! +'+score;body=planned.echo?'Take the crystals and go again.':'Take the crystals opposite your empty pit.';tint='gold'
  }else if(extra||planned.echo){
   heading='Extra turn!';body=extra&&echo?'Already an extra turn. Cancel to save Echo.':extra?'Land in your base and go again.':'Echo lets you go again.';tint='gold'
  }else if(i===s.solar){
   heading='Move Solar'
   solarTip=body='Solar stays in blue pit '+(last+1)+'.'
   tint='gold'
  }else{
   heading=score?'Bank '+score+' crystal'+(score===1?'':'s'):'Spread '+n+' crystal'+(n===1?'':'s')
   body=side(last)?'Drop one per pit, ending on the enemy side.':'Drop one per pit, ending on your side.'
  }
  if(!finish.ended&&i===s.solar&&!sunlight&&(take||extra)){
   solarTip=take?'Bank Solar in the capture.':'Bank Solar and go again.'
   if(!echo)body=solarTip
  }
  if(!finish.ended&&finish.forge>s.forge&&!solarTip){
   solarTip=body=finish.forge===2?'Unlock the Crystal Forge.':'Unlock the Advanced Forge.'
  }
 }
 if(tap)body=solarTip?solarTip+' Tap again.':aim&&run.hero!==2?'Tap again to use '+F[run.hero].power+'.':'Tap this pit again to confirm.'
 if(hint)body='Try pit '+(i+1)+' from the left. '+(heading==='Extra turn!'?'You go again.':heading.startsWith('Capture')?'You steal from across the board.':'')
 say(heading,body,tint)
}
board.addEventListener('pointerover',e=>{
 let el=e.target.closest('[data-pit]');if(!el||e.pointerType!=='mouse'||busy||chosen!==null)return
 preview(+el.dataset.pit)
})
board.addEventListener('pointerout',e=>{
 if(!e.target.closest('[data-pit]')||e.pointerType!=='mouse'||busy||chosen!==null)return
 resetPreview()
})
board.addEventListener('focusin',e=>{if(keyboard&&e.target.dataset.pit)preview(+e.target.dataset.pit)})
board.addEventListener('focusout',()=>{if(keyboard&&!busy&&chosen===null)resetPreview()})
document.addEventListener('pointerdown',e=>{
 keyboard=false;if(!e.target.closest('[data-act=audio]'))wake()
 if(!busy&&!dialog.open&&!e.target.closest('[data-pit], [data-relic]')&&chosen!==null)resetPreview()
})
document.addEventListener('keydown',e=>{
 keyboard=true
 if(!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey)wake()
 if(onTitle()&&!dialog.open){
  if(e.key==='Enter'&&!e.repeat&&!e.target.closest('button')){
   e.preventDefault()
   $('#enter').click()
  }
  return
 }
 if(dialog.open||busy)return
 if(e.key==='Escape'){aim=false;resetPreview();controls()}
 if(e.key.toLowerCase()==='h')hint()
 if(/^[1-6]$/.test(e.key)&&!e.repeat){
  const i=aim&&run.hero<2?13-Number(e.key):Number(e.key)-1
  if(legal().includes(i))places[i].focus()
 }
})
board.addEventListener('click',e=>{
 let pit=e.target.closest('[data-pit]');if(!pit)return
 let i=+pit.dataset.pit
 if(!legal().includes(i))return
 if(!lesson&&settings.confirm&&chosen!==i){chosen=i;preview(i,false,true);return}
 wake()
 if(aim&&run.hero===2){
  s=apply(s,{power:true,i:-1}).s
  audio.cue('echo',{hero:2})
  vfx.transfer({kind:'echo'},2,false,0,tempo())
  play({i})
 }else play({i,power:aim})
})
function hint(){
 if(lesson||busy||s.turn||s.ended||aim)return
 aim=false;resetPreview();controls()
 let i=choose(s,3,()=>.5);preview(i,true)
 audio.cue('hint')
}
const tempo=()=>settings.fast||motion.matches ? .38 : 1
async function wait(n){
 await new Promise(resolve=>setTimeout(resolve,n*tempo()))
 // Keep the next sow or opponent move on hold while the tab is away.
 while(document.hidden)await new Promise(resolve=>document.addEventListener('visibilitychange',resolve,{once:true}))
}
async function play(action){
 const generation=epoch,p=s.turn,col=p?'red':'blue',home=base(p),f=F[s.chars[p]]
 busy=true;aim=false;chosen=null;clearMarks();controls()
 const {s:next,frames,captured}=apply(s,action)
 let j=0,from=action.i
 for(let frame of frames){
  if(epoch!==generation)return
  const {kind,i,b}=frame
  clearMarks()
  if(kind==='pick'){
   mark(i,'source');say(frame.title,p?'Watch the red crystals move.':'One crystal in each pit along the path.',col)
   vfx.pick(i,p,tempo())
   audio.cue('pick',{enemy:p,pit:i});await wait(p?390:130)
  }else if(kind==='drop'){
   mark(i,'arrival')
   const delay=frames.length>10?108:165
   vfx.drop(from,i,p,delay*tempo(),frame.home,tempo(),frame.sunlight);from=i
   audio.cue(frame.home?'base':'drop',{enemy:p,pit:i,step:j++,delay:delay*tempo()/1000})
   await wait(delay)
  }else{
   if(frame.from){
    for(const a of new Set(frame.from))mark(a,'taken')
    mark(frame.to,'arrival','+'+frame.n)
   }
   say(frame.title,frame.text,['relic','boss','solar','forge'].includes(kind)?'gold':col)
   const enemy=p&&kind!=='relic'&&kind!=='forge',ms=480*tempo()
   vfx.transfer(frame,s.chars[p],enemy,ms,tempo())
   audio.cue(kind,{enemy,pit:frame.to??home,hero:s.chars[p],amount:frame.n,delay:ms/1000})
   await wait(480)
  }
  if(epoch!==generation)return
  renderBoard(frame)
  if(kind!=='drop'&&kind!=='pick')await wait(kind==='forge'?2100:690)
 }
 if(epoch!==generation)return
 if(next.extra&&!next.ended&&!action.power){
  const wind=frames.some(x=>x.kind==='boss'&&x.to===undefined)
  if(!s.echo&&!wind)mark(home,'arrival')
  say(p?f.name+' goes again':'Extra turn!',wind?'Second wind grants another move.':s.echo?'Echo grants another move.':'The last crystal landed in '+(p?'their':'your')+' base.',p?'red':'gold')
  vfx.surge(p,tempo())
  audio.cue('extra',{enemy:p});await wait(p?1000:730)
 }else if(next.ended){
  if(next.b[6]!==next.b[13])vfx.surge(next.b[13]>next.b[6],tempo(),true)
  await wait(490)
 }else await wait(230)
 if(epoch!==generation)return
 if(lesson){
  s=next;clearMarks();busy=false
  lesson.step++
  draw()
  if(s.ended){
   profile.trained=true
   save()
   audio.cue('win')
  }
  focusLesson()
  return
 }
 if(!p&&captured&&!run.classic){
  profile.takes++
  if(profile.takes===1){toast('Relic unlocked · Sun compass');run.news=['Sun compass can now appear at relic stops.']}
 }
 s=next;clearMarks()
 if(s.ended){
  finish();return
 }
 busy=!!s.turn;save();draw()
 if(s.turn)enemyTurn()
}
async function enemyTurn(){
 let gen=epoch;busy=true
 await wait(710)
 while(dialog.open&&gen===epoch)await wait(250)
 if(epoch===gen&&s.turn&&!s.ended)play(cpu(s,difficulty(run)))
}
function coach(){
 if(busy)return
 const item=steps[lesson.step]
 $('.lesson-end').hidden=!s.ended
 document.body.classList.toggle('trained',s.ended)
 if(s.ended){
  const tip=unlocked(profile,1)||lesson.paused.run.classic?'Both bases start at zero in a full battle.':'Win your first battle to unlock Corali.'
  say('Tutorial complete!','You captured 5 and reached 25. '+tip,'gold')
  return
 }
 if(item.power&&!aim){
  say(item.title,item.body,'gold')
  return
 }
 const i=item.pit
 // Show the path even on touch devices, without hiding the guidance on hover.
 if(aim){
  mark(i,'source','−2');mark(6,'landing','+2')
 }else{
  const {trail,last,take}=sow(s.b,i)
  for(const j of trail)mark(j,j===last?'landing':'passing','+1')
  if(take){mark(opposite(last),'taken','−'+(take-1));mark(6,'landing','+'+take)}
 }
 say(aim?item.aimTitle:item.title,aim?item.aimBody:item.body)
}
function focusLesson(){
 if(!keyboard)return
 const target=s.ended?$('.lesson-end .primary'):places[legal()[0]]||$('#power')
 target.focus({preventScroll:true})
}
function switchBoard(practice){
 epoch++;vfx.clear();equipped.hide();clearMarks()
 busy=false;aim=false;chosen=null
 dialog.close();panel=''
 document.body.classList.toggle('training',practice)
 document.body.classList.remove('trained')
 $('#exitTutorial').hidden=!practice
 $('#status').setAttribute('aria-label',practice?'Tutorial instructions':'See move history')
 for(const el of [...places,$('#power')]){
  if(practice)el.setAttribute('aria-describedby','live')
  else el.removeAttribute('aria-describedby')
 }
 $('.lesson-end').hidden=true
 for(const el of $$('#enemy,#hero,#status,#route,.goal'))el.disabled=practice
 draw()
}
function beginTutorial(){
 if(busy)return
 if(!lesson){
  lesson={paused:{run,s}}
  $('.lesson-end .primary').textContent=run.phase==='idle'?'Title screen':progressed()||run.classic||s.ended||run.hero!==0?'Resume game':'Play as Strix'
 }
 lesson.step=0
 const practice=practiceBattle()
 run=practice.run;s=practice.s
 switchBoard(true)
 audio.cue('hint');focusLesson()
}
function leaveTutorial(){
 if(!lesson)return
 run=lesson.paused.run;s=lesson.paused.s
 lesson=null
 switchBoard(false)
 if(run.phase==='idle'){openTitle();return}
 restoreView()
 if(!dialog.open&&!busy&&keyboard)places[legal()[0]]?.focus({preventScroll:true})
}
function tutorialButton(){
 return btn('tutorial',icon('book')+'<span><strong>'+(profile.trained?'Replay tutorial':'Play tutorial')+'</strong><small>'+(busy?'Available on your turn.':'Three guided moves. Your game stays saved.')+'</small></span>','choice lesson-link',busy?'disabled':'')
}
function finish(){
 const won=s.b[6]>s.b[13],tie=s.b[6]===s.b[13]
 run.phase='result';run.outcome=tie?'tie':won?'won':'lost'
 if(!run.classic)run.forge=s.forge
 if(won&&!run.classic){
  const previous=owned(profile)
  profile.wins++
  let news=run.news||[]
  if(profile.wins===5)news.push('Eclipse can now appear at relic stops.')
  run.total+=s.b[6]
  if(run.stage===2){
   if(!run.trail)profile.clears++
   const foe=s.chars[1]
   if(F[foe].boss&&!profile.bosses.includes(foe)){
    profile.bosses.push(foe)
    news.push(F[foe].name+' defeated · '+profile.bosses.length+' of 4 bosses beaten.')
   }
   if(!profile.wonWith.includes(run.hero))profile.wonWith.push(run.hero)
   if(!run.trail&&profile.clears===1)news.push('Veteran difficulty unlocked.')
   if(!run.trail)profile.best=Math.max(profile.best,run.total)
  }else offerRoutes(run,profile)
  for(const i of owned(profile)){
   if(!previous.includes(i))news.unshift(F[i].name+' unlocked for your next run.')
  }
  run.news=news
 }else if(!tie&&!run.classic)profile.lost++
 record(profile,run,s)
 save();draw();say(tie?'Draw':won?'Victory!':'Defeat',s.b[6]+' to '+s.b[13],won?'gold':'blue')
 audio.cue(tie?'tie':won?'win':'loss')
 busy=false;show('result')
}
function btn(act,title,cl='secondary',extra=''){
 if(run.phase==='idle'&&act==='close'&&title==='Back to game')title='Back to title'
 return `<button data-act="${act}" class="${cl}" ${extra}>${title}</button>`
}
function section(title,eyebrow,body,footer='',locked=false){
 sheet.innerHTML=`${locked?'':btn('close',icon('close'),'close','aria-label="Close"')}<div class="eyebrow">${eyebrow}</div><h2 id="dtitle" tabindex="-1">${title}</h2>${body}${footer?'<div class="foot">'+footer+'</div>':''}`
 if(['route','visit','result','scout'].includes(panel)){
  // Between battles the board menu is behind the map or the draw result.
  const menu=locked&&(panel==='route'||run.outcome==='tie')
  sheet.insertAdjacentHTML('afterbegin',btn('audio','','panel-audio'+(locked&&!menu?' solo':''))+
   (menu?btn('menu',icon('menu'),'close','aria-label="Game menu" title="Game menu"'):''))
  soundIcon()
 }
 if(!dialog.open){dialog.showModal();soundScene()}
 $('#dtitle').focus({preventScroll:true})
 dialog.scrollTop=0
}
function entry(ic,title,sub,cl=''){
 return `<div class="entry ${cl}"><span>${icon(ic)}</span><div><strong>${title}</strong><p>${sub}</p></div></div>`
}
function records(){
 return `<div class="stats"><div><strong>${profile.wins}</strong>Battles won</div><div><strong>${profile.clears}</strong>Runs won</div><div><strong>${profile.takes}</strong>Captures</div></div>`
}
function roster(){
 return F.slice(0,4).map((f,i)=>{
  const free=unlocked(profile,i),current=i===run.hero
  const note=!free?unlockGoal(i):profile.book.progress[i]?rank(profile,i):current?'Playing':'Available'
  return `<button class="choice faction ${current?'current':''} ${!free?'locked':''}" data-act="select" data-id="${i}">${portrait(i)}<span><span class="tag">${!free?icon('lock'):profile.wonWith.includes(i)?icon(profile.book.veteran[i]?'trophy':'crown'):''}${note}</span><strong>${f.name}</strong><small>${f.power}</small></span></button>`
 }).join('')
}
function effects(){
 return run.gear.length?run.gear.map(k=>entry(R[k].icon,R[k].name+' · '+relicState(k,s),R[k].help)).join(''):'<p>Win a battle, choose a route and claim one relic at your stop. Relics last for the rest of the run.</p>'
}
function nextBattle(idle=false){
 // Invalidate moves already animating and any opponent waiting for the menu to close.
 epoch++;vfx.clear();equipped.hide();busy=false;aim=false;chosen=null;clearMarks()
 clearTimeout(timer);$('#notify').classList.remove('show')
 run.phase=idle?'idle':'battle'
 run.news=[];run.awards=[];delete run.outcome;run.draft=[]
 s=battle(run);save();dialog.close();panel=''
 if(!idle)document.body.classList.remove('at-title')
 draw()
 if(idle){openTitle();return}
 audio.cue(F[s.chars[1]].boss?'boss':'sail',{hero:s.chars[1]})
 if(keyboard)places[legal()[0]]?.focus({preventScroll:true})
}
function start(hero,hard=false,classic=false,idle=false){
 if(!unlocked(profile,hero)||(hard&&!profile.clears))return
 run=runStart(hero,hard,classic);startRewards(profile,run);initMap(run);nextBattle(idle)
}
const progressed=()=>s.plies>0||run.stage||s.used||!!run.trail
let selected=0,mode='normal'
const newLabel=()=>run.classic?'New game':'New run'
const runLabel=act=>(act==='restart'?'Restart':'End')+(run.classic?' game':' run')
function runMenu(){
 const resume=canTravel(run)?'Back to map':s.ended?'Back to result':'Resume'
 return '<div class="grid run-controls">'+
  btn('close',icon('play')+resume,'primary')+btn('new',icon('plus')+newLabel())+
  btn('restart',icon('restart')+runLabel('restart'))+btn('end',icon('exit')+runLabel('end'))+'</div>'
}
function confirmReset(act){
 const restart=act==='restart',label=runLabel(act)
 const mode=run.classic?'Classic':run.hard?'Veteran':'Adventure'
 const summary=F[run.hero].name+' · '+mode+(run.classic?'':' · Battle '+battleNumber(run))
 const action=restart?(run.classic?'Start a fresh Classic game':'Start again at battle 1')+' as '+F[run.hero].name+'.':'Return to the title screen.'
 const reset=run.classic?' This board will be cleared.':''
 section(label+'?',summary,'<p>'+action+reset+' This won’t count as a loss.</p>'+rewardsView(profile,run,storage,false),
  btn('close','Cancel')+btn('confirm-'+act,label,'primary'))
}
// Remember the caller so inspecting a collection never starts or resumes a match.
let shelf=null,recordTab=0
function browse(act,id){
 if(act==='shelf'){shelf.tab=id;shelf.index=0}
 else shelf.index=id
 const view=$('#collection-content'),top=dialog.scrollTop
 view.innerHTML=collectionView(profile,run,shelf.tab,shelf.index)
 dialog.scrollTop=top
 const active=view.querySelector('[data-act="'+act+'"][aria-pressed="true"]')
 active.focus({preventScroll:true})
 if(act==='inspect')$('#field-notes').scrollIntoView({block:'nearest'})
}
function show(which,id){
 equipped.hide()
 if(!busy)resetPreview()
 if(which==='result'&&canTravel(run))which='route'
 panel=which
 const f=F[run.hero],e=F[s.chars[1]]
 dialog.className=which
 if(which==='records'){
  recordTab=id||0
  const back=shelf?'Back to collection':canTravel(run)?'Back to map':s.ended?'Back to result':'Resume'
  section('Player record',storage?'Saved in this browser':'This session only',recordView(profile,run,s,recordTab),
   (shelf?'':btn('library',icon('cards')+'Collection'))+btn('close',back,'primary'))
 }else if(which==='guide'){
  section('How to play','Mancala among the stars',
   tutorialButton()+`<p>Race to put <b>25 of the 48 crystals</b> in your blue base. You play blue. The computer plays red.</p>
   <div class="rules">${entry('move','Choose a blue pit','All its crystals travel right, dropping one in each pit. They pass through your base, then move left across the red row. Skip the enemy base.')}
   ${entry('echo','Land in your base','If your last crystal lands in your base, take another turn. You can chain extra turns.')}
   ${entry('capture','Land in an empty blue pit','If the red pit directly across has crystals, take all of them plus your last crystal into your base.')}
   ${entry('trophy','Empty either row','The other side banks everything left on its row. A 24–24 tie lets you replay the battle.')}
   ${run.classic?'':entry(f.icon,'Use '+f.power,f.help+' Select the power, then a highlighted pit. Cancel or press Escape to keep the charge.')}
   ${run.classic?'':entry('shield','Level up your base','Your battle score resets each match. Your run total adds your earlier wins to the current score. At 10, one crystal turns gold each battle. At 50, it can steal an extra crystal. Tap the progress bar to see both upgrades.')}
   ${run.classic?'':entry('sun','Aim Solar at red','The gold crystal drops last. Land it in red and it flies home, bringing one crystal from that pit at level 3 if available. A return gives no extra turn. In blue, Solar stays gold until banked or taken.')}
   ${run.classic?'':entry('map','Win a crown in three battles','Pick a relic between battles. Hover over or tap it to see its effect. Beat the boss in battle 3 to win. You can keep your crown and continue through battle 6 for a second one.')}
   </div><p class="fine">Hover or press 1–6 to preview. Click or press Enter to play. With Confirm moves on, tap twice to play. Select the turn message to review moves.</p>`,
   btn('route',run.classic?'Classic rules':'Campaign map')+btn('close','Got it','primary'))
 }else if(which==='factions'){
  section('Factions','Your collection',records()+'<p>'+owned(profile).length+' of 4 playable. '+(owned(profile).length===1?'Win a battle as Strix to unlock Corali.':'Choose a faction to see its power.')+'</p><div class="grid">'+roster()+'</div><div class="boss-stamps"><b>Bosses beaten · '+profile.bosses.length+'/4</b>'+F.slice(4).map((boss,i)=>'<button data-act="boss" title="'+boss.name+'" data-id="'+(i+4)+'" class="'+(profile.bosses.includes(i+4)?'beaten':'')+'" aria-label="'+boss.name+(profile.bosses.includes(i+4)?' defeated':'')+'">'+portrait(i+4)+'</button>').join('')+'</div><p class="fine">Adventure and Veteran wins count across runs. Classic and tutorial games don’t count.</p>',btn('library',icon('cards')+'Collection')+btn('close','Back to game','primary'))
 }else if(which==='library'){
  const back={title:'Back to title',result:'Back to result',records:'Back to records',factions:'Back to factions',menu:'Back to menu'}[shelf.from]||'Resume'
  section('Collection',storage?'Saved in this browser':'This session only',
   '<div id="collection-content">'+collectionView(profile,run,shelf.tab,shelf.index)+'</div>',
   (shelf.from==='records'?'':btn('records',icon('trophy')+'Player record'))+btn('close',back,'primary'))
 }else if(which==='boss'||(which==='rival'&&e.boss)){
  const n=which==='boss'?id:s.chars[1],boss=F[n]
  section(boss.name,which==='rival'?'Boss battle · '+legEnd(run)+' of '+legEnd(run):profile.bosses.includes(n)?'Boss defeated':'Final boss',
   '<div class="feature red">'+portrait(n)+'<div><strong>'+boss.people+'</strong><p>'+boss.help+'</p></div></div>'+
   entry(boss.icon,boss.power,which==='rival'?(s.charges[1]?'Ready at 10 crystals. Triggers once.':'Already used this battle.'):'Each boss uses its power once. Beat the boss to win your run.'),
   btn(which==='rival'?'route':'factions',which==='rival'?'Campaign map':'All factions')+btn('close','Back to game','primary'))
 }else if(which==='hero'||which==='rival'||which==='select'){
  let enemy=which==='rival',i=enemy?s.chars[1]:which==='hero'?run.hero:id
  let who=F[i],can=unlocked(profile,i),has=which!=='select'
  selected=i
  section(who.name,enemy?'Enemy faction':has?'Your faction':can?'Playable faction':'Locked faction',
   `<div class="feature ${enemy?'red':'blue'}">${portrait(i)}<div><strong>${who.people}</strong><p>${who.name==='Strix'?'They chart the sky by the light of falling crystals.':i===1?'They guide the tides between distant moons.':i===2?'A shared memory connects their ancient forests.':'Each guardian carries a garden through the stars.'}</p></div></div>
   ${entry(who.icon,who.power+(has&&!run.classic?' · '+s.charges[+enemy]+' left':''),who.help)}
   ${can&&!enemy&&profile.book.progress[i]?'<button class="clear-rank" data-act="records">'+icon(profile.book.veteran[i]?'trophy':profile.wonWith.includes(i)?'crown':'map')+rank(profile,i)+'</button>':''}
   <p class="fine">${has&&run.classic?'Powers are off in Classic mode.':!can?unlockGoal(i)+' in Adventure to unlock '+who.name+'.'+(i===2?' Wins count across runs.':''):'Use a power before a move. Each side has one charge per battle unless a relic adds another.'}</p>`,
   btn('factions','All factions')+(which!=='select'||!can?btn('close','Back to game','primary'):btn('pick','Play as '+who.name,'primary')))
 }else if(which==='menu'){
  section('Game menu','Scattercrown',runMenu()+tutorialButton()+`<div class="levels">
   ${[['music','Music','music'],['effects','Sound effects','sound']].map(([k,name,ic])=>`<label>${icon(ic)}<span>${name}</span><input type="range" min="0" max="100" step="1" value="${settings[k]}" data-volume="${k}" aria-label="${name}"><output>${settings[k]}%</output></label>`).join('')}
   </div><div class="settings">
   ${[['sound','Game audio'],['visuals','Battle effects'],['fast','Fast animations'],['confirm','Confirm moves']].map(([key,title])=>`<button data-act="toggle" data-key="${key}" role="switch" aria-checked="${settings[key]}">${title}<span></span></button>`).join('')}
   </div><p class="fine">${motion.matches?'Your device’s reduced motion setting is on. ':''}Confirm moves lets you preview a pit with the first tap and play it with the second.</p><div class="grid links">${btn('guide','How to play')+btn('log','Move history')+btn('factions','Factions')+btn('route',run.classic?'Classic rules':'Campaign map')+btn('library',icon('cards')+'Collection')+btn('records',icon('trophy')+'Player record')}</div><p class="fine">${storage?'Progress saves automatically in this browser.':'Local storage unavailable. Progress lasts until you close or reload the game.'}</p>`)
 }else if(which==='restart'||which==='end'){
  confirmReset(which)
 }else if(which==='route'&&run.classic){
  section('Classic game','Single battle','<p>A single game of Mancala without powers, relics or a campaign. Classic games do not count toward unlocks.</p>'+entry('map','Try Adventure','Choose New game in the menu to start a three-battle campaign.'),btn('close','Resume','primary'))
 }else if(which==='route'){
  const view=mapView(run,s)
  section(view.title,view.eyebrow,view.body+(canTravel(run)?recap(profile,run,s):''),canTravel(run)?'':btn('inventory','Relics')+btn('close',s.ended?'View results':'Resume','primary'),canTravel(run))
 }else if(which==='scout'){
  const view=scoutView(run,id)
  section(view.title,view.eyebrow,view.body,btn('route','Back to map','primary'))
 }else if(which==='visit'){
  const view=visitView(run,id)
  const ready=view.start&&run.map.paths[id].offers.includes(run.relicChoice)
  const footer=view.start?btn('route','Change path')+btn('travel',view.start,'primary','data-id="'+id+'" '+(ready?'':'disabled')):btn('route','Back to map')
  section(view.title,view.eyebrow,view.body,footer)
 }else if(which==='inventory'){
  section('Your relics','This run',effects(),btn('route','Campaign map')+btn('close',s.ended?(canTravel(run)?'Back to map':'View results'):'Resume','primary'))
 }else if(which==='log'){
  section('Move history','Newest first',s.history.length?s.history.map(({p,note})=>`<p class="logline ${p?'red':'blue'}"><b>${p?e.name:'You'}</b> ${note}</p>`).join(''):'<p>Your first move will appear here.</p>',btn('close','Resume','primary'))
 }else if(which==='new'){
  mode=run.classic?'classic':run.hard?'hard':'normal';selected=run.hero;show('setup')
 }else if(which==='setup'){
  section('Choose a mode','Playing as '+F[selected].name,
   `<div class="modes">${[['normal','Adventure','Win three battles for a crown. Continue to six for a second crown.'],['hard','Veteran',profile.clears?'A campaign with tougher rivals and bosses.':'Win a run to unlock.'],['classic','Classic','One match. No powers, relics or progression.']].map(([k,t,h])=>btn('mode','<span><strong>'+t+'</strong><small>'+h+'</small></span>'+icon(k==='hard'&&!profile.clears?'lock':k===mode?'check':'move'),'choice '+(mode===k?'current':''),'data-key="'+k+'" '+(k==='hard'&&!profile.clears?'disabled':''))).join('')}</div>
   ${(progressed()&&run.phase==='battle')||canTravel(run)||run.outcome==='tie'?'<p class="warn">'+(run.classic?'Starting over clears this board.':'Starting over ends your run. Your path, base, crystals and equipped relics reset. Your faction and relic choices stay unlocked.')+'</p>':''}`,(owned(profile).length>1?btn('factions','Change faction'):'')+btn('start',mode==='classic'?'Start game':'Start run','primary'))
 }else if(which==='result'){
  const win=run.outcome==='won',tie=run.outcome==='tie',clear=win&&run.stage===2
  let title=tie?'It’s a draw':clear?(run.trail?'Double crown!':'Campaign won!'):win?'Victory!':run.classic?'Defeat':'Run ended'
  const detail=tie?(run.classic?'Replay this match.':'Replay this battle with the same faction and relics.'):clear?e.name+' defeated · '+run.total+' crystals banked this run':run.classic?'Classic matches count toward history only.':e.name+' defeated you.'+(run.trail?' You keep your first crown.':'')
  section(title,run.classic?'Classic':'Battle '+battleNumber(run)+' of '+legEnd(run),
    `<div class="battle-result"><div class="versus">${portrait(run.hero)}<b>${s.b[6]}</b><span>vs</span><b>${s.b[13]}</b>${portrait(s.chars[1])}</div><p>${detail}</p>
    ${clear?'<button class="clear-rank" data-act="records">'+icon(run.hard?'trophy':'crown')+f.name+' · '+(run.trail?'Two crowns':run.hard?'Veteran won':'Crown earned')+'</button>':''}
    ${recap(profile,run,s,tie)}</div>
    ${tie?'':rewardsView(profile,run,storage)}
    ${trailButton(run)}`,
    tie?btn('replay','Replay battle','primary'):(run.classic?btn('factions','Factions'):btn('route','Review map'))+btn(run.classic?'again':'new',run.classic?'Play again':'New run',canExtend(run)?'secondary':'primary'),true)
 }
}
function dismiss(){
 if(panel==='records'&&shelf){show('library');return}
 if(panel==='library'){
  const from=shelf.from
  shelf=null
  if(from==='title'){
   dialog.close();panel='';soundScene()
   if(keyboard)$('.opening-collection').focus({preventScroll:true})
   return
  }
  if(from){show(from,from==='records'?recordTab:undefined);return}
 }
 if(panel==='restart'||panel==='end'){
  const previous=panel
  show('menu')
  if(keyboard)sheet.querySelector('[data-act="'+previous+'"]').focus({preventScroll:true})
  return
 }
 if(panel==='visit'||panel==='scout'){leaveStop(run);save();show('route');return}
 if(run.phase==='result'){show('result');return}
 dialog.close();panel='';soundScene()
 if(!busy)info()
}
dialog.addEventListener('cancel',e=>{e.preventDefault();if(panel!=='result'&&!(panel==='route'&&canTravel(run)))dismiss()})
dialog.addEventListener('click',e=>{if(e.target===dialog&&panel!=='result'&&!(panel==='route'&&canTravel(run)))dismiss()})
sheet.addEventListener('input',e=>{
 const field=e.target.dataset.volume
 if(!field)return
 settings[field]=Number(e.target.value)
 if(settings[field])settings.sound=true
 if(!settings.music&&!settings.effects)settings.sound=false
 e.target.nextElementSibling.value=e.target.value+'%'
 sheet.querySelector('[data-key="sound"]').setAttribute('aria-checked',settings.sound)
 soundIcon();audio.update();save()
})
sheet.addEventListener('change',e=>{
 if(e.target.dataset.volume==='effects')audio.cue('drop')
})
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-act]')
 if(!btn||btn.disabled)return
 let {act,id,key}=btn.dataset
 if(lesson&&!['power','tutorial','leave-training','audio'].includes(act))return
 switch(act){
  case 'title':openTitle();break
  case 'enter':enterGame(false);break
  case 'tutorial':if(onTitle())enterGame(true);else beginTutorial();break
  case 'leave-training':leaveTutorial();break
  case 'audio':toggleMaster();break
  case 'toggle':
   if(key==='sound')toggleMaster()
   else{settings[key]=!settings[key];save();audio.cue('ui')}
   if(key==='visuals'){vfx.clear();atmosphere(s.b)}
   btn.setAttribute('aria-checked',settings[key]);break
  case 'library':
   shelf={from:panel||(onTitle()?'title':''),tab:0,index:0}
   show('library');break
  case 'shelf':case 'inspect':browse(act,Number(id));break
  case 'records':audio.cue('ui');show('records',Number(id)||0);break
  case 'hint':hint();break
  case 'close':dismiss();break
  case 'pick':if(!unlocked(profile,selected))return;mode=run.hard?'hard':'normal';show('setup');break
  case 'mode':mode=key;show('setup');break
  case 'start':start(selected,mode==='hard',mode==='classic');break
  case 'confirm-restart':case 'confirm-end':
   if(dialog.open&&act==='confirm-'+panel&&!lesson)start(run.hero,run.hard,run.classic,act==='confirm-end')
   break
  case 'again':start(run.hero,run.hard,run.classic);break
  case 'extend':if(!busy&&s.ended&&extendTrail(run))nextBattle();break
  case 'replay':nextBattle();break
  case 'power':
   aim=!aim;resetPreview();controls();if(lesson)focusLesson();audio.cue(aim?'hint':'ui')
   break
  case 'route':
   leaveStop(run);save();audio.cue('map');show('route');break
  case 'scout':
   audio.cue('ui');show('scout',+id);break
  case 'visit':
   if(isNextStop(run,+id)){leaveStop(run);run.visiting=+id;save()}
   audio.cue('visit');show('visit',+id);break
  case 'choose-relic':
   if(chooseRelic(run,+id,key)){
    for(const option of sheet.querySelectorAll('[data-act="choose-relic"]'))option.setAttribute('aria-pressed',String(option===btn))
    sheet.querySelector('[data-act="travel"]').disabled=false
    sheet.querySelector('.relic-action').textContent=encounterResult(run,+id)
    save();audio.cue('ui')
   }
   break
  case 'travel':
   if(run.visiting===+id&&travel(run,+id,run.relicChoice))nextBattle()
   break
  default:show(act,+id)
 }
})
// Wait for a deliberate choice before resuming the opponent, a relic draft or a result.
function openTitle(){
 if(busy||lesson||dialog.open)return
 aim=false
 resetPreview();equipped.hide();vfx.clear()
 const first=!progressed()&&!s.ended&&!run.classic&&!run.hard&&run.hero===0&&!profile.book.history.length&&!profile.wins&&!profile.lost
 const play=$('#enter'),label=play.querySelector('strong'),detail=play.querySelector('small')
 const idle=run.phase==='idle'
 label.textContent=idle?newLabel():first?'Play as Strix':s.ended&&!canTravel(run)?'View results':'Continue'
 detail.hidden=first||idle
 let place=run.classic?'Classic':'Battle '+battleNumber(run)+' of '+legEnd(run)
 if(run.stage===2)place=run.phase==='result'&&run.outcome==='won'?(run.trail?'Double crown':'Crown earned'):'Boss battle'
 if(canTravel(run))place=isNextStop(run,run.visiting)?'Choose your relic':run.stage?'Path to the boss':'Choose your path'
 detail.textContent=first||idle?'':F[run.hero].name+' · '+place
 $('#learn span:last-child').textContent=profile.trained?'Replay tutorial':'Play tutorial'
 $('#loading').hidden=true
 play.disabled=false;$('#learn').disabled=false
 document.body.classList.add('at-title')
 soundScene()
 if(keyboard)play.focus({preventScroll:true})
}
function enterGame(practice){
 if(!onTitle())return
 if(!practice&&run.phase==='idle'){show('new');return}
 document.body.classList.remove('at-title')
 if(practice){beginTutorial();return}
 controls();soundScene()
 audio.cue(progressed()||s.ended?'ui':'sail')
 restoreView()
 if(keyboard&&!dialog.open&&!busy)places[legal()[0]]?.focus({preventScroll:true})
}
function restoreView(){
 if(isNextStop(run,run.visiting))show('visit',run.visiting)
 else if(run.phase==='result')show('result')
 else if(s.turn){busy=true;controls();enemyTurn()}
}
$('.first-move').innerHTML=openingMove()
draw()
save()
openTitle()
if(!storage)toast('This browser can’t save your progress.')

return {}
})();
})();
