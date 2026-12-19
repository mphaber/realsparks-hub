/* Keep the original shortcut as the destination of the optional guessing game. */
(()=>{
  const start=document.getElementById('visit'),next=start.onclick;
  if(!next)return;
  start.onclick=function(e){
    if(!(current.id==="phone"&&opened)||typeof window.predictOpen!=='function')return next.call(start,e);
    stopSound();Sound.stop();
    window.predictOpen('tech',()=>next.call(start,e))
  };
  if(location.protocol==='file:')document.querySelectorAll('a[href$="/"]').forEach(a=>{if(a.protocol==='file:')a.href+='index.html'});
})();
