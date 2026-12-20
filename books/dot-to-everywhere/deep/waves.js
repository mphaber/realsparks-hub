/* A radial cut through the AK135 model. The markers show where the two
   wave types can travel. Their timing is deliberately schematic. */
(()=>{
 const $=id=>document.getElementById(id), reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const km=id=>window.stops[id-1].meters/1000;
 const R=km(30), liquid=km(28), solid=km(29), r=161, y=194;
 const at=d=>y-r+r*d/R;
 const ring=(id,fill)=>'<circle cx="190" cy="'+y+'" r="'+(r*(1-km(id)/R))+'" fill="'+fill+'"/>';
 const max=window.stops[29].meters;
 window.traceWaves=function(origin){
  let progress=0,frame=0,layer='',touched=false;
  const sound=DeepSound;
  modal(`<div class="slice">
    <div class="sliceDraw">
    <svg viewBox="0 0 380 385" id="earthModel" aria-hidden="true">
      <defs>
       <radialGradient id="au"><stop stop-color="#fffadb"/><stop offset="1" stop-color="#ffce4d"/></radialGradient>
       <radialGradient id="fe"><stop stop-color="#ffe444"/><stop offset="1" stop-color="#e55627"/></radialGradient>
       <radialGradient id="ma"><stop stop-color="#a93127"/><stop offset="1" stop-color="#49253a"/></radialGradient>
       <clipPath id="round"><circle cx="190" cy="194" r="161"/></clipPath>
      </defs>
      <circle cx="190" cy="194" r="161" fill="#95f2d7"/>
      ${ring(22,'url(#ma)')}${ring(25,'#963c35')}${ring(26,'#9e4430')}${ring(28,'url(#fe)')}${ring(29,'url(#au)')}
      <g opacity=".19" style="mix-blend-mode:screen" clip-path="url(#round)"><image href="art/30.webp" x="29" y="33" width="322" height="322" preserveAspectRatio="xMidYMid slice"/></g>
      <text x="190" y="20">Surface</text>
      <text x="190" y="335">Rock</text>
      <text x="190" y="256">Liquid metal</text>
      <text x="190" y="211" style="fill:#71331c;stroke:none;font-size:16px">Solid</text>
      <path d="M190 33V194" stroke="#ffe5a7" stroke-dasharray="3 4" stroke-width="2"/>
      <path id="sideLine" fill="none" stroke="#85f4f1" stroke-width="4" stroke-linecap="round"/>
      <path id="pushLine" fill="none" stroke="#fff7c4" stroke-width="4" stroke-linecap="round"/>
      <circle id="sideWave" r="7" cx="183" fill="#85f4f1" stroke="#07525b" stroke-width="2.5"/>
      <circle id="pushWave" r="7" cx="197" fill="#fff7c4" stroke="#743915" stroke-width="2.5"/>
     </svg></div>
     <div class="sliceStory">
       <div class="hint">Inside Earth</div>
       <h2>Trace a wave</h2>
       <p id="waveStory" role="status"></p>
       <input id="waveSeek" type="range" aria-label="Trace the waves toward the center" min="0" max="${R}" value="0" step="1">
       <div class="row"><button id="wavePlay" class="gold"></button><button id="waveGo"></button></div>
       <div class="colors">Colors help us see the layers. The dots show where waves can go. They don’t show speed.</div>
     </div>
  </div>`,'wavebox');
  const svg=$('earthModel'), label=$('waveStory'), range=$('waveSeek'),action=$('wavePlay'),jump=$('waveGo');
  let destination=28;
  function update(d){
    progress=Math.max(0,Math.min(R,d));
    const bend=at(Math.min(progress,liquid)),end=at(progress);
    let side='M183 33';
    for(let i=33;i<bend;i+=1)side+=' L'+(183+3*Math.sin((i-33)*.55))+' '+i;
    $('sideLine').setAttribute('d',side);$('pushLine').setAttribute('d','M197 33V'+end);
    $('sideWave').setAttribute('cy',bend);$('pushWave').setAttribute('cy',end);
    $('sideWave').setAttribute('cx',183+3*Math.sin((bend-33)*.55));
    range.value=progress;
    const state=progress===R?4:progress>=solid?3:progress>=liquid?2:progress>0?1:0;
    if(state!==layer){
     layer=state;
     const info=[
      'Scientists listen for earthquakes. Drag from the surface toward the center to send two waves through Earth.',
      'Both waves travel through rock. The blue one wiggles sideways. The gold one squeezes and stretches.',
      'The blue wave stops! It can’t wiggle through liquid metal. Watch the gold one keep going.',
      'Solid metal again. The squeeze wave can travel through this part, too.',
      'You reached the center. From here, every direction leads up to the surface!'
     ];
     label.textContent=info[state];destination=state===4?1:state===3?30:state===2?29:28;
     jump.textContent=state===4?'To the puddle':state===3?'Visit center':state===2?'Inner core':'Outer core';
     range.setAttribute('aria-valuetext',['At the surface','In the mantle','In the liquid core','In the inner core','At the center'][state]);
     if(state>0)sound.cue(state===4?'end':state===2?'knock':'pulse');
    }
  }
  function state(){action.innerHTML=frame?icon('pause')+'Pause':progress===R?icon('replay')+'Replay':icon('play')+(progress?'Continue':'Send waves')}
  function stop(){cancelAnimationFrame(frame);frame=0;state()}
  action.onclick=()=>{
    if(frame){stop();return}
    if(progress===R)update(0);
    if(reduced.matches){update([liquid,solid,R].find(n=>n>progress));state();return}
    let time=performance.now();
    const advance=now=>{
     if(!svg.isConnected||!$('panel').open)return;
     const factor=progress<liquid?590:progress<solid?440:550;
     update(progress+Math.min(.1,(now-time)*.001)*factor);time=now;
     if(progress===R)stop();else frame=requestAnimationFrame(advance)
    };
    frame=requestAnimationFrame(advance);state()
  };
  jump.onclick=()=>window.goDeep(destination);
  range.oninput=()=>{stop();update(+range.value);state()};
  function finger(e){
    const box=svg.getBoundingClientRect();
    const frac=(e.clientY-box.top)/box.height;
    update((frac*385-33)/r*R);state();
  }
  svg.onpointerdown=e=>{svg.setPointerCapture(e.pointerId);stop();finger(e)};
  svg.onpointermove=e=>{if(svg.hasPointerCapture(e.pointerId))finger(e)};
  update(0);state();sound.cue('open');
 };
})();
