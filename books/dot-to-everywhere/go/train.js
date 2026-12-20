// Evening freight crossing. The passing train is an excerpt, as in the reader.
;(()=>{
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const icon=d=>'<svg class="tr-icon" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="'+d+'"/></svg>';
  const play=icon('M6 4L20 12L6 20Z'),pause=icon('M8 5V19M16 5V19'),again=icon('M4 5V11H10M4 11A8 8 0 1 1 6 18');
  function coast(){
    const stars=repeat(49,i=>'<circle cx="'+(11+(i*631)%1180)+'" cy="'+(9+(i*i*29+i*7)%118)+'" r="'+(0.9+(i%4)*.3)+'" opacity="'+(.28+(i%5)*.135)+'"/>');
    const lights=repeat(57,i=>'<path d="M'+(640+(i*47)%557)+' '+(166-(i*71)%32)+'h'+(2+i%5)+'" stroke="'+['#dfa461','#ffebaf','#ffd46b'][i%3]+'"/>');
    const ripples=repeat(131,i=>'<path d="M'+((i*167)%1200)+' '+(177+(i*173)%120)+'h'+(8+i%7*8)+'" opacity="'+(.12+(i%5)*.09)+'"/>');
    const glints=repeat(25,i=>'<path d="M'+(147-(i*37)%43+i%2*10)+' '+(184+i*4)+'h'+(7+(i*9)%51)+'"/>');
    return '<div class="tr-coast" aria-hidden="true">'+
      '<svg class="tr-harbor" viewBox="0 0 1200 320" preserveAspectRatio="none">'+
      '<g fill="#fff5c9">'+stars+'</g>'+
      '<path d="M0 84L62 82L154 108L255 91L296 98L330 109L385 115L498 142L622 122L710 95L796 89L857 101L963 56L994 54L1033 73L1120 64L1200 31V179H0Z" fill="#486d83"/>'+
      '<path d="M0 96L83 119L118 120L211 140L303 138L362 147L431 157L528 152L599 130L693 119L732 123L797 108L863 104L971 78L1016 77L1108 48L1200 52V174H0Z" fill="#1d536b"/>'+
      '<path d="M534 168L690 147L774 122L881 106L913 116L1059 85L1174 82L1200 66V170Z" fill="#0b384d"/>'+
      '<g stroke-linecap="round" stroke-width="3">'+lights+'</g>'+
      '<path d="M0 119L101 145L134 148L213 138L270 152L335 155L387 168L212 171L166 181L0 196Z" fill="#0a3343"/>'+
      '<g fill="none" stroke-width="2.3" stroke-linecap="round" stroke="#6ea4b4">'+ripples+'</g>'+
      '<g fill="none" stroke-width="2.7" stroke-linecap="round" stroke="#ffcc77" opacity=".8">'+glints+'</g>'+
      '<path d="M0 277L114 282L195 274L322 287L416 278L535 283L672 265L814 274L987 252L1200 259V320H0Z" fill="#072b35"/></svg>'+
      '<svg class="tr-beacon" viewBox="0 0 100 190"><path fill="#143444" d="M4 188L24 163L78 159L99 181L80 187Z"/>'+
      '<path d="M20 169L34 49H65L81 169Z" fill="#f9e8bf"/><path d="M34 50H47L39 169H20Z" fill="#b9bfb2"/>'+
      '<path d="M27 107H73L77 133H24ZM32 65H67L70 91H29Z" fill="#c24b42"/>'+
      '<path d="M38 169V152Q47 141 55 152V169" fill="#123e51"/><path d="M29 47H71V55H29ZM24 30L50 12L77 30Z" fill="#0a2b3a"/>'+
      '<path d="M34 30H66V47H34Z" fill="#ffc461" stroke="#133345" stroke-width="3"/><circle cx="50" cy="38" r="8" fill="#fff9ca"/></svg>'+
      '<i class="tr-ray"></i><i class="tr-lamp"></i><i class="tr-moon"></i><i class="tr-rails"></i><i class="tr-sill"></i></div>';
  }
  function train(){
    return ['tail','cars','cars','cars','cars','cars','head'].map((part,i)=>
      '<div class="tr-piece">'+window.sky(24,false,part)+(i===0?'<i class="tr-marker"></i>':i===6?'<i class="tr-beam"></i>':'')+'</div>'
    ).join('');
  }

  window.rollTrain=function(){
    window.openPanel('<section id="go-train" aria-labelledby="tr-title"><div class="tr-layout">'+
      '<div class="tr-head"><h2 id="tr-title">Roll the train</h2>'+
      '<button type="button" class="tr-back">'+icon('M10 5L3 12L10 19M3 12H21')+'Back to toy car</button>'+
      '<button type="button" class="tr-close" aria-label="Close train">'+icon('M6 6L18 18M18 6L6 18')+'</button></div>'+
      '<div class="tr-story">'+coast()+
      '<div class="tr-caption" aria-live="polite"></div>'+
      '<button type="button" class="tr-picture" aria-label="Roll the train"><span class="tr-line">'+train()+'</span></button>'+
      '<button type="button" class="tr-car" aria-label="Return to the little red car">'+window.vehicle(1,true)+'</button></div>'+
      '<div class="tr-buttons"><button type="button" class="tr-play"></button>'+
      '<input type="range" min="0" max="1000" step="1" value="0" aria-label="Roll from the engine to the last car">'+
      '<button type="button" class="tr-last">Last car'+icon('M5 5L14 12L5 19ZM19 5V19')+'</button></div></div></section>');
    const root=document.getElementById('go-train'), $=s=>root.querySelector(s);
    const picture=$('.tr-picture'), line=$('.tr-line'), range=$('input'), control=$('.tr-play'), caption=$('.tr-caption');
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame=0,pos=0,playing=false,drag=null,previous=0,ignoreTap=false;
    const duration=9400;
    function update(){
      const text=pos>=1?'There’s the last car!':pos<.062?'Here comes the engine!':'Still going…';
      if(caption.textContent!==text)caption.textContent=text;
      const label=playing?'Pause':pos>=1?'Replay':'Play';
      if(control.dataset.state!==label){
        control.dataset.state=label;
        control.innerHTML=(playing?pause:pos>=1?again:play)+'<span>'+label+'</span>';
        picture.setAttribute('aria-label',label+' the train');
      }
      root.classList.toggle('tr-playing',playing);
      root.classList.toggle('tr-end',pos>=1);
      range.setAttribute('aria-valuetext',pos===0?'Engine':pos>=1?'Last car':Math.round(pos*100)+'% through the train');
    }
    function paint(value){
      pos=Math.max(0,Math.min(1,value));
      // Keep both the engine and the red marker inside the view on narrow screens.
      line.style.transform='translate3d(calc('+(63-25*pos)+'cqw - '+(687.5-675*pos)+'%),0,0)';
      range.value=Math.round(pos*1000);
      range.style.setProperty('--tr-progress',(pos*100)+'%');
      update();
    }
    function stop(){
      cancelAnimationFrame(frame);
      playing=false;
      window.stopVoice();
      update();
    }
    function end(){
      stop();paint(1);window.fx('bell');window.say('d24');
    }
    function step(now){
      if(!root.isConnected||!playing)return;
      const elapsed=Math.min(100,Math.max(0,now-previous));
      previous=now;
      const next=pos+elapsed/duration;
      if(next>=1){end();return;}
      if(reduced.matches){
        // A few static views instead of sweeping the cars across the screen.
        pos=next;
        if(Math.floor(pos*6)!==Math.floor(Number(range.value)*.006))paint(next);
      }else paint(next);
      frame=requestAnimationFrame(step);
    }
    function toggle(){
      if(playing){stop();return;}
      window.stopVoice();
      if(pos>=1)paint(0);
      playing=true;previous=performance.now();update();
      window.fx('bell');
      frame=requestAnimationFrame(step);
    }
    function leave(){stop();window.closePanel()}
    $('.tr-close').onclick=leave;
    $('.tr-car').onclick=$('.tr-back').onclick=()=>{leave();window.go(1)};
    control.onclick=toggle;
    $('.tr-last').onclick=end;
    range.onpointerdown=stop;
    range.oninput=()=>{stop();paint(+range.value/1000)};
    range.onchange=()=>{if(pos===1)end()};
    picture.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      ignoreTap=false;
      drag={start:e.clientX,pos,id:e.pointerId};
      picture.setPointerCapture(e.pointerId);
    };
    picture.onpointermove=e=>{
      if(!drag||e.pointerId!==drag.id)return;
      const dx=e.clientX-drag.start;
      if(!ignoreTap&&Math.abs(dx)<5)return;
      if(!ignoreTap){stop();ignoreTap=true}
      // One pass across the scene scrolls a few cars. The slider spans the whole train.
      const distance=line.offsetWidth*6.75-picture.offsetWidth*.25;
      paint(drag.pos+dx/Math.max(1,distance));
    };
    picture.onpointerup=e=>{
      if(!drag||e.pointerId!==drag.id)return;
      drag=null;
      if(ignoreTap&&pos===1)end();
    };
    picture.onpointercancel=()=>{drag=null;ignoreTap=false};
    picture.onclick=e=>{if(e.detail&&ignoreTap){ignoreTap=false;return}toggle()};
    root.addEventListener('keydown',e=>{
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();leave()}
    });
    paint(0);
    control.focus({preventScroll:true});
    if(!reduced.matches)toggle();
  };
})();
