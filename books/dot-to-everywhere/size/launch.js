/* Keep the original shortcut as the destination of the optional guessing game. */
(()=>{
  const start=document.getElementById('revealScale'),next=start.onclick;
  if(!next)return;
  start.onclick=function(e){
    if(!(current.id==="earth"&&!Scale.previous)||typeof window.predictOpen!=='function')return next.call(start,e);
    stopSound();Sound.stop();
    window.predictOpen('size',()=>next.call(start,e))
  };
  if(location.protocol==='file:')document.querySelectorAll('a[href$="/"]').forEach(a=>{if(a.protocol==='file:')a.href+='index.html'});
})();
