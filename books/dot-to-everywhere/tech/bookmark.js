/* The most recent reading position is stored only in this browser. */
const Bookmark=(()=>{
 'use strict';
 const key='wonderzoom.tech.place.v1',btn=$('resumeBook');
 const known=id=>typeof id==='string'&&pages.some(p=>p.id===id);
 function read(){
   try{
     const data=JSON.parse(localStorage.getItem(key));
     if(!data||!known(data.id))return null;
     if(!known(data.other)||data.other===data.id)data.other=null;
     if(!data.ride||typeof data.ride.tiny!=='boolean'||!Number.isFinite(data.ride.pos))data.ride=null;
     return data
   }catch{return null}
 }
 let pending=read(),last='';
 function save(ride=null){
   if(pending){pending=null;btn.hidden=true;$('chapter').hidden=false;layout()}
   const other=Scale.active&&Scale.previous?Scale.previous.id:null;
   // Old saves have no turn field and still resume at their original pair.
   const turn=other&&Number.isFinite(Scale.position)?Scale.position:undefined;
   const frame=turn===undefined?undefined:Scale.turnFrame;
   const value=JSON.stringify({id:current.id,other,ride,turn,frame});
   if(value===last)return;
   try{localStorage.setItem(key,value);last=value}catch{}
 }
 function resume(){
   if(!pending)return;
   const saved=pending;
   stopSound();Sound.stop();angle=velocity=0;
   current=byID[saved.id];Scale.clear();update();
   if(saved.other){
     Scale.start(byID[saved.other],current,null,0);
     if(Number.isFinite(saved.turn))Scale.seekTo(saved.turn,saved.frame)
   }
   save(saved.ride);
   if(saved.ride)window.resumeZoomRide(saved.ride.tiny,saved.ride.pos);
   else (Scale.active?$('scaleArt'):$('model')).focus({preventScroll:true})
 }
 if(pending&&(pending.other||pending.id!=='phone'||pending.ride)){
   const what=pending.ride?(pending.ride.tiny?'Go tiny':'Go big'):byID[pending.id].short;
   btn.lastElementChild.textContent='Continue · '+what;
   btn.onclick=resume;btn.hidden=false;$('chapter').hidden=true;layout()
 }
 return {save}
})();
