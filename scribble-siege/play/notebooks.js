// Store each board separately. Keep a playable copy in memory when storage is
// unavailable. Never let an idle tab overwrite newer moves from another tab.
export function notebookStore(status){
 const last=new Map(),dirty=new Map(),failed=new Set(),conflicts=new Set()
 function read(key){
  if(dirty.has(key))return dirty.get(key)
  try{
   const raw=localStorage.getItem(key)
   if(!last.has(key))last.set(key,raw)
   return JSON.parse(raw)
  }catch{return null}
 }
 function write(key,value){
  const text=JSON.stringify(value)
  if(text===last.get(key)&&!failed.has(key)&&!conflicts.has(key))return
  try{
   const disk=localStorage.getItem(key)
   if(last.has(key)&&disk!==last.get(key)&&disk!==text){
    conflicts.add(key);dirty.set(key,value)
   }else{
    localStorage.setItem(key,text)
    last.set(key,text);dirty.delete(key);failed.delete(key);conflicts.delete(key)
   }
  }catch{failed.add(key);dirty.set(key,value)}
  status(conflicts.size?'Another tab has a newer save. Reload for its progress.':failed.size?'Storage unavailable. This visit only.':'')
 }
 return {read,write}
}
export function validTable(s){
 return s?.ver===1&&Number.isInteger(s.turn)&&s.turn>0&&s.turn<=30&&
   [0,1].includes(s.team)&&['move','shoot','done'].includes(s.stage)&&
   ['ships','stars','hits','traces','events','scars','cuts'].every(k=>Array.isArray(s[k]))&&
   s.hits.length===2&&s.ships.every(p=>Number.isFinite(p?.x)&&Number.isFinite(p.y))
}
export function validBook(b,world,route,gear){
 if(b?.v!==2||(b.world&&world!==b.world)||!Array.isArray(b.path)||b.path.length>6||
    !b.path.every((node,i)=>route[i]?.includes(node))||!b.stats||!Array.isArray(b.earned)||
    !Array.isArray(b.items)||!b.items.every(i=>Object.hasOwn(gear,i)))return false
 const stage=b.stage
 if(stage==='map')return route[b.path.length]?.includes(b.choice)
 const won=['won','cut','reward','complete'].includes(stage)
 const board=b.board
 if((!won&&!['paste','play','lost'].includes(stage))||!validTable(board)||
     board.world!==world||!Array.isArray(board.rocks)||!Array.isArray(board.kit)||!Array.isArray(board.used)||
     !route[b.path.length-Number(won)]?.includes(board.node)||b.choice!==board.node)return false
 if(won&&(b.path.at(-1)!==board.node||board.winner!==0||(b.path.length===6)!==(stage==='complete')))return false
 if(stage==='paste'&&!b.piece)return false
 return !['play','lost'].includes(stage)||validTable(b.start)&&board.node===b.start.node
}
export function recoverAlbum(src,awards){
 const list=(items,idx)=>Array.from(new Set((Array.isArray(items)?items:[]).filter(k=>awards.some(a=>a[idx]===k))))
 const count=n=>Number.isSafeInteger(n)&&n>=0?n:0
 const a={...src,runs:count(src?.runs),best:Math.min(6,count(src?.best)),stickers:list(src?.stickers,0),discovered:list(src?.discovered,3)}
 if(a.runs)a.best=6
 return a
}
