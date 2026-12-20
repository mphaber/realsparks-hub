// The three aircraft use the same cutouts and wheel groups as Compare.
;(() => {
  const fleet = [[11,'Little jet'], [25,'Military jet'], [17,'Big jet']];
  const icon = d => '<svg class="rw-ic" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
  const art = (id,detail) => id===25 ? window.fighter(detail) : window.vehicle(id,detail);
  const aircraft = () => fleet.map(([id,name]) =>
    '<button type="button" data-flight="'+id+'">'+art(id,false)+'<span>'+name+'</span></button>'
  ).join('');
  const bag = (color,shade,label) =>
    '<button type="button" class="rw-case" aria-label="Load the '+label+' bag"><svg aria-hidden="true" viewBox="0 0 70 70" stroke="#14394c" stroke-width="4" stroke-linejoin="round">'+
    '<circle cx="16" cy="61" r="4" fill="#315572"/><circle cx="54" cy="61" r="4" fill="#315572"/>'+
    '<path d="M24 20V11Q24 5 31 5H39Q46 5 46 11V20" fill="none"/>'+
    '<rect x="5" y="16" width="60" height="44" rx="9" fill="'+color+'"/>'+
    '<path d="M8 48Q40 60 62 44V51Q62 58 55 58H15Q8 58 8 48" fill="'+shade+'" stroke="none"/>'+
    '<path d="M14 22H53" stroke="#fff9e8" stroke-width="3" opacity=".78" stroke-linecap="round"/>'+
    '<path d="M19 17V59M51 17V59"/><path d="M26 32L40 27L46 41L31 46Z" fill="#ffe078" stroke-width="2.5"/>'+
    '<path d="M31 35L38 32M32 39L37 37" stroke-width="1.8"/></svg></button>';
  const stair = '<svg class="rw-stair" aria-hidden="true" viewBox="0 0 186 136" fill="none" stroke="#183651" stroke-width="6" stroke-linejoin="round">'+
    '<path d="M5 48V6H38L163 83V122"/><path d="M35 7V50M100 47V86"/>'+
    '<path d="M4 40H47V55H69V70H91V84H114V98H137V111H160V123H4Z" fill="#ffce56"/>'+
    '<path d="M8 64L102 118H8Z" fill="#e89938" stroke="none"/><circle cx="18" cy="126" r="7" fill="#527188"/><circle cx="130" cy="126" r="7" fill="#527188"/></svg>';
  const tunnel = '<svg class="rw-tunnel" aria-hidden="true" viewBox="0 0 330 164" stroke="#183651" stroke-width="6" stroke-linejoin="round">'+
    '<path d="M139 72H166V156H139Z" fill="#87a6af"/><rect x="124" y="147" width="55" height="14" rx="6" fill="#345575"/>'+
    '<rect x="4" y="4" width="333" height="85" rx="7" fill="#fff4d3"/><path d="M15 18H330V61H15Z" fill="#76d2df"/>'+
    '<path d="M49 18V60M92 18V60M136 18V60M180 18V60M224 18V60M268 18V60M312 18V60"/>'+
    '<path d="M12 77H330" stroke="#ed9f37" stroke-width="8"/></svg>';
  const shell = () => '<section id="go-runway" aria-labelledby="rw-heading"><div class="rw-inner">'+
    '<div class="rw-bar"><h2 id="rw-heading">At the runway</h2>'+
    '<button type="button" class="rw-page">'+icon('M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20')+'Go to page</button>'+
    '<button type="button" class="rw-close" aria-label="Close runway">'+icon('M6 6L18 18M18 6L6 18')+'</button></div>'+
    '<div class="rw-stage"></div><div class="rw-fleet" role="group" aria-label="Choose a jet">'+aircraft()+'</div>'+
    '</div></section>';

  window.runway = function (id=11) {
    window.stopVoice();
    window.openPanel(shell());
    const root=document.getElementById('go-runway');
    const stage=root.querySelector('.rw-stage'), switches=[...root.querySelectorAll('[data-flight]')];
    let selected, current;
    function close() {
      window.stopVoice();
      window.closePanel();
    }
    root.querySelector('.rw-close').onclick=close;
    root.querySelector('.rw-page').onclick=()=>{ close(); window.go(selected); };
    root.addEventListener('keydown',e=>{
      if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); close(); }
      const from=switches.indexOf(e.target);
      if(from>=0&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
        e.preventDefault();
        const next=switches[(from+(e.key==='ArrowRight'?1:-1)+switches.length)%switches.length];
        next.focus({preventScroll:true});
        next.click();
      }
    });
    switches.forEach(btn=>btn.onclick=()=>{ window.stopVoice(); choose(+btn.dataset.flight); });
    function choose(n) {
      const [value, name]=fleet.find(([key])=>key===n)||fleet[0];
      selected=value;
      const little=value===11, big=value===17;
      const session={};
      current=session;
      const live=()=>current===session&&root.isConnected;
      const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
      switches.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.flight===value)));
      root.querySelector('.rw-page').setAttribute('aria-label','Go to page for '+name);
      stage.dataset.id=value;
      stage.innerHTML='<div class="rw-scenery" aria-hidden="true"><div class="rw-land"></div><div class="rw-land"></div></div>'+
        '<div class="rw-rig"><div class="rw-shadow"></div><button type="button" class="rw-jet">'+art(value,true)+'</button>'+
        (little?stair:big?tunnel:'')+'</div>'+
        '<div class="rw-controls">'+(little?bag('#fc6850','#d94033','red'):'')+
        '<button type="button" aria-live="polite" aria-atomic="true" class="rw-action"></button>'+
        (little?bag('#39c5e7','#118fb4','blue'):'')+'</div>';
      const $=s=>stage.querySelector(s);
      const jet=$('.rw-jet'), action=$('.rw-action'), scenery=$('.rw-scenery'), shadow=$('.rw-shadow');
      const bridge=$('.rw-stair,.rw-tunnel'), wheels=[...jet.querySelectorAll('.spin')];
      const cases=[...stage.querySelectorAll('.rw-case')];
      let phase=little?'packing':'ready', packed=0, loaded=0, queued=false;
      function label(text,symbol='') {
        action.innerHTML=(symbol?icon(symbol):'')+'<span>'+text+'</span>';
        jet.setAttribute('aria-label',name+'. '+text);
      }
      function doorsClosed(){
        jet.querySelectorAll('.door-leaf').forEach(d=>d.setAttribute('opacity','1'));
        if(bridge) bridge.classList.add('rw-away');
      }
      function prepare(){
        phase='ready';
        if(little) doorsClosed();
        label('Take off','M3 21H21M3 11L5 15L20 9Q23 7 20 6L14 8L8 4L6 5L10 10L6 12Z');
      }
      if(little) label('Tap both bags');
      else prepare();

      function load(b) {
        if(!b||b.disabled||phase!=='packing') return;
        const refocus=document.activeElement===b;
        b.disabled=true;
        packed++;
        window.fx('ding');
        window.say('n'+packed);
        label(packed===1?'One more bag':'All packed!');
        if(refocus) (cases.find(c=>!c.disabled)||action).focus({preventScroll:true});
        const a=b.getBoundingClientRect(), p=jet.getBoundingClientRect();
        const x=p.left+p.width*.71-a.left-a.width*.5, y=p.top+p.height*.61-a.top-a.height*.5;
        function arrived(){
          if(!live()) return;
          b.style.visibility='hidden';
          if(++loaded===2){
            cases.forEach(c=>c.hidden=true);
            prepare();
            if(queued) takeOff();
          }
        }
        if (reduced()||!b.animate){arrived();return;}
        const motion=b.animate([{transform:'translate(0,0) scale(1)'},{transform:'translate('+x+'px,'+(y*.44)+'px) scale(.78)',offset:.63},
          {transform:'translate('+x+'px,'+y+'px) scale(.1)',opacity:.2}],{duration:720,fill:'forwards',easing:'ease-in-out'});
        motion.onfinish=arrived;
      }
      cases.forEach(b=>b.onclick=()=>load(b));

      function takeOff(){
        if(phase==='flying') return;
        if(phase==='packing'){
          if(packed===2) queued=true;
          else load(cases.find(c=>!c.disabled));
          return;
        }
        if(phase==='arrived'){
          choose(value);
          $('.rw-action').focus({preventScroll:true});
          if(!little) $('.rw-action').click();
          return;
        }
        phase='flying';
        doorsClosed();
        label('Wheels up!');
        action.setAttribute('aria-disabled','true');
        jet.setAttribute('aria-disabled','true');
        window.fx('fly');
        window.say('lift');
        const span=value===25?3350:4100, t0=performance.now(), calm=reduced();
        const bound=u=>Math.max(0,Math.min(1,u));
        const ease=u=>u*u*(3-2*u);
        const start=big?.15:.07;
        function fly(time){
          if(!live()) return;
          const t=calm?1:bound((time-t0)/span);
          const roll=bound((t-start)/(1-start)), speed=roll*roll;
          const lift=bound((roll-.34)/.66), altitude=ease(lift);
          const pitch=(value===25?21:15)*ease(bound((roll-.25)/.36))-(value===25?8:6)*ease(bound((roll-.68)/.32));
          const drift=10*altitude-3.5*Math.sin(roll*Math.PI), size=1-.31*altitude;
          jet.style.transform='translate('+drift+'cqw,'+(-39*altitude)+'cqh) rotate('+(-pitch)+'deg) scale('+size+')';
          shadow.style.opacity=String(.62*(1-bound(lift*3)));
          shadow.style.transform='translateX('+drift+'cqw) scaleX('+size+')';
          scenery.style.transform='translateX('+(-73*speed)+'cqw) scaleY('+(1+.23*altitude)+')';
          if(roll<.62) wheels.forEach(w=>w.style.transform='rotate('+(speed*3800)+'deg)');
          jet.classList.toggle('rw-up',roll>.57);
          if(t<1) requestAnimationFrame(fly);
          else{
            phase='arrived';
            action.removeAttribute('aria-disabled');
            jet.removeAttribute('aria-disabled');
            label(little?'Pack again':'Fly again','M4 5V11H10M4 11A8 8 0 1 1 6 18');
          }
        }
        requestAnimationFrame(fly);
      }
      action.onclick=jet.onclick=takeOff;
    }
    choose(+id);
    stage.querySelector('.rw-action').focus({preventScroll:true});
  };
})();
