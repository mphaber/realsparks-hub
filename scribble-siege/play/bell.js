// Final Bell uses the regular three boss fights, on a separate fourth save.
// A settled encounter is immutable, including across reload and Replay blast.
import {validTable} from './notebooks.js'
import {newBook,routeFor,createBoard} from './campaign.js'
import {fresh} from './physics.js'

export const bosses=[
 {id:'space',node:'queen',title:'Dreadnought',hint:'Destroy the two purple cannons. Then aim for the eye.'},
 {id:'knights',node:'keep',title:'Dragon Keep',hint:'Ride through both bells to burn the chains. Charge the open gate.'},
 {id:'tanks',node:'fort',title:'Iron Citadel',hint:'Roll a bomb into the scoop. Hit the moving bunker twice.'}
]
export function readBell(value){
 const record=value?.best>0&&Number.isSafeInteger(value.best)?value.best:0
 const wins=Number.isSafeInteger(value?.wins)&&value.wins>0?value.wins:0
 const clean={v:1,best:record,wins,index:0,used:false,spent:0,clears:[],phase:'ready'}
 const boss=bosses[value?.index]
 if(value?.v!==1||!boss||!['playing','next','retry','out','victory'].includes(value.phase)||
    !Array.isArray(value.clears)||!validTable(value.board)||value.board.node!==boss.node||
    value.board.world!==boss.id||!Number.isSafeInteger(value.spent)||value.spent<0)return clean
 return value
}
export function nextBell(prev){
 const b=readBell(prev)
 if(b.phase==='playing')return b
 if(b.phase==='next')b.index++
 else if(b.phase==='retry')b.used=true
 else if(b.phase!=='ready')return nextBell({best:b.best,wins:b.wins})
 const spec=bosses[b.index],volume=newBook(false,spec.id)
 volume.path=routeFor(volume).slice(0,5).map(part=>part[0])
 volume.choice=spec.node;volume.items=['protractor']
 b.board=createBoard(fresh(false,0,b.index===2),volume)
 b.phase='playing'
 return b
}
export function finishBell(run){
 if(run.phase!=='playing'||run.board.winner===null)return
 const turns=Math.ceil(run.board.turn/2)
 run.spent+=turns
 if(run.board.winner!==0){
   run.phase=run.used?'out':'retry'
   return
 }
 run.clears.push(turns)
 if(run.index<bosses.length-1){run.phase='next';return}
 run.phase='victory'
 run.record=!run.best||run.spent<run.best
 if(run.record)run.best=run.spent
 run.wins++
}
