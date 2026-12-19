/* An optional prediction at the start of each book. The page and its bookmark
   stay intact until the reader chooses Compare. */
(function () {
  'use strict';
  const guideFace=new Image(); guideFace.src='../dot.svg';
  const setups = {
    life: {
      full:486, unit:30, target:10, noun:'cat', title:'How far will <span>10 cats</span> reach?',
      big:'SUE the T. rex', fileBig:'28', fileSmall:'14', add:'Add a cat',
      intro:'Tap the line below SUE to mark your guess. Then count the cats.',
      remainder:'Six inches left. That’s half the length of our cat’s tail!',
      labels:['40½ feet','30 inches'], color:'#a2efd3', kind:'life'
    },
    size: {
      full:12756, unit:3475, target:3, noun:'Moon', title:'How far will <span>3 Moons</span> reach?',
      big:'Earth', fileBig:'guess-big', fileSmall:'guess-small', add:'Add Moon',
      intro:'Tap the line below Earth to mark your guess. Then count the Moons.',
      remainder:'2,331 km left. About two thirds of another Moon!',
      labels:['12,756 km','3,475 km'], color:'#9fddff', kind:'size'
    },
    tech: {
      full:150, unit:18, target:8, noun:'chip', title:'How far will <span>8 chips</span> reach?',
      big:'Phone', fileBig:'guess-big', fileSmall:'guess-small', add:'Add a chip',
      intro:'Tap the line along the phone to guess. Then count the processors.',
      remainder:'Eight processors leave 6 mm. One third of another chip!',
      labels:['150 mm','18 mm'], color:'#85f1e8', kind:'tech'
    }
  };
  const ink='#102d38', gold='#ffd879', cream='#fff8ec';
  const icon = d => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
  const icons = {
    listen:icon('M11 4 5 9H2v6h3l6 5zM15 8q4 4 0 8M18 5q7 7 0 14'),
    stop:icon('M5 5h14v14H5z'), reset:icon('M3 4v6h6M3 10a9 9 0 1 1 2 8'),
    close:icon('M5 5l14 14M19 5 5 19'), plus:icon('M5 12h14M12 5v14'),
    minus:icon('M5 12h14'), arrow:icon('M3 12h17m-7-7 7 7-7 7'),
    note:icon('M9 17V5l12-2v12M9 9l12-2M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M21 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0'),
    muted:icon('M9 17V5l12-2v11M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M3 3l18 18')
  };
  let active = null;
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const measure=b=>({ratio:b.full/b.unit,total:Math.floor(b.full/b.unit),gap:b.full%b.unit});
  function predictOpen(kind, onEnd){
    if (active || !Object.prototype.hasOwnProperty.call(setups,kind)) return;
    const book=setups[kind],{ratio,total,gap}=measure(book);
    const life=kind==='life', sound=window.Sound;
    const dlg=document.createElement('dialog');
    dlg.id='wzq';dlg.dataset.kind=kind;
    dlg.setAttribute('aria-labelledby','wzqtitle');
    dlg.setAttribute('aria-describedby','wzqstatus');
    dlg.innerHTML=`
      <div class="wzq-head">
        <h2 id="wzqtitle">${book.title}</h2>
        <button type="button" id="wzqvoice"></button>
        <button type="button" id="wzqfx" class="wzq-round"></button>
        <button type="button" id="wzqx" class="wzq-round" aria-label="Close" title="Close">${icons.close}</button>
      </div>
      <div class="wzq-view"><canvas id="wzqart" role="slider" aria-label="Mark your guess" aria-valuemin="0" aria-valuemax="100" tabindex="0"></canvas></div>
      <p id="wzqstatus" role="status" aria-live="polite" aria-atomic="true"></p>
      <div class="wzq-tools">
        <button type="button" id="wzqagain" class="wzq-round" title="Try again" aria-label="Try again">${icons.reset}</button>
        <label id="wzqzoom">${icons.minus}<input id="wzqseek" type="range" min="0" max="1000" value="0" aria-label="Zoom both pictures together">${icons.plus}</label>
        <button type="button" id="wzqmore"></button>
        <button type="button" id="wzqall">Show all</button>
        <button type="button" id="wzqgo" title="Go to the book comparison">Compare ${icons.arrow}</button>
      </div>`;
    const $=id=>dlg.querySelector('#wzq'+id);
    const cvs=$('art'),ctx=cvs.getContext('2d'),seek=$('seek'),read=$('voice'),fx=$('fx'),more=$('more'),all=$('all');
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
    const controller=new AbortController(), signal=controller.signal;
    const audio=new Audio();
    const sm=new Image(),lg=new Image();
    let ended=false,voiceOn=false,voiceToken=0,autoTimer=0,pulsed=-999,raf=0;
    let count=0,guess=null,final=false,explaining=false,pointer=null,geom=null;
    let center=.5;
    const zoom=()=>Math.pow(Math.min(5.5,ratio),Number(seek.value)/1000);
    const number=()=>count+' '+book.noun+(count===1?'':'s');
    function guide(){
      if(final)return book.remainder;
      if(count===total) return 'A little space is left! Tap the stripes to see how much.';
      if(count===book.target) return 'Here’s where '+number()+' reach. Can we fit more?';
      if(count>0) return 'Keep counting! Can we reach the other end?';
      if(guess!==null) return 'Your mark is in. Tap to change it, or start counting.';
      return book.intro;
    }
    function refresh(){
      dlg.toggleAttribute('data-counting',count>0);
      dlg.toggleAttribute('data-done',final);
      $('status').textContent=guide();
      more.disabled=final;
      more.innerHTML=count===total?'See gap':icons.plus+book.add;
      all.disabled=final;
      all.textContent=autoTimer?'Pause':'Show all';
      if(final){
        all.disabled=false;all.textContent='Replay';
        more.innerHTML=number();
      }
      if(!count){
        cvs.setAttribute('role','slider');
        cvs.setAttribute('aria-valuemin','0');cvs.setAttribute('aria-valuemax','100');
        cvs.setAttribute('aria-label','Guess how far '+book.target+' '+book.noun+'s reach');
        cvs.setAttribute('aria-valuenow',String(Math.round(100*(guess??.5))));
        cvs.setAttribute('aria-valuetext',guess===null?'Tap or press an arrow to guess':Math.round(guess*100)+' percent');
      } else {
        cvs.setAttribute('role',final?'img':'button');
        for(const a of ['aria-valuemin','aria-valuemax','aria-valuenow','aria-valuetext'])cvs.removeAttribute(a);
        cvs.setAttribute('aria-label',number()+'. '+(final?book.remainder:count===total?'See the gap':'Count one more'));
      }
      const z=zoom();
      seek.setAttribute('aria-valuetext',z<1.01?'Full view':z.toFixed(1)+' times closer');
      draw();
    }
    function audioControls(){
      const live=voiceOn||explaining;
      read.setAttribute('aria-pressed',String(live));
      read.title=live?'Stop reading':life?'Read the question and count aloud':'Read the question';
      read.setAttribute('aria-label',read.title);
      read.innerHTML=(live?icons.stop:icons.listen)+'<span>'+(live?'Stop':'Read')+'</span>';
      fx.setAttribute('aria-pressed',String(sound.enabled));
      fx.title=sound.enabled?'Mute effects':'Turn on effects';fx.setAttribute('aria-label',fx.title);
      fx.innerHTML=sound.enabled?icons.note:icons.muted;
    }
    function hush(){
      voiceToken++;audio.onended=audio.onerror=null;
      audio.pause();sound.duck(false);explaining=false;
    }
    function say(id){
      hush();
      const token=voiceToken;
      audio.src=sound.asset('audio/'+id+'.mp3');
      sound.duck(true);explaining=true;
      function complete(error){
        if(token!==voiceToken||ended)return;
        hush();if(error||!life||final)voiceOn=false;
        audioControls();
        if(error)$('status').textContent='Couldn’t play that voice. Tap Read to try again.';
      }
      audio.onended=()=>complete(false);
      audio.onerror=()=>complete(true);
      sound.ambient();
      try {Promise.resolve(audio.play()).catch(()=>complete(true))} catch {complete(true)}
      audioControls();
    }
    function stopAuto(){clearTimeout(autoTimer);autoTimer=0}
    function quiet(){
      stopAuto();voiceOn=false;hush();sound.stop(true);audioControls()
    }
    function close(go){
      if(ended)return;ended=true;
      quiet();cancelAnimationFrame(raf);
      observer?.disconnect();controller.abort();
      if(dlg.open)dlg.close();
      dlg.remove();active=null;
      if(go&&typeof onEnd==='function')onEnd();
    }
    function reset(){
      quiet();count=0;final=false;guess=null;seek.value=0;center=.5;pointer=null;pulsed=-999;
      refresh()
    }
    function countOne(automatic=false){
      if(!automatic)stopAuto();
      if(final)return;
      if(count===total){
        final=true;
        seek.value=0;center=.5;
        if(explaining&&!life)hush();
        if(!explaining)voiceOn=false;
        sound.cue('chord',{volume:.4,rate:1.125});
        audioControls();
      }else{
        count++;
        center=Math.min(1,(count-.5)/ratio);
        if(count===total){center=1;seek.value=0}
        if(explaining)hush();
        if(voiceOn&&life&&!automatic)say('count-'+count);
        else if(!life)voiceOn=false;
        audioControls();
        sound.cue('paw',{volume:.48,rate:life?1:kind==='tech'?1.7:1.23});
        if(count%5===0)sound.cue('chord',{volume:.4});
      }
      pulsed=performance.now();
      refresh();
    }
    function reveal(){
      if(pauseAutomaticCount())return;
      if(final)reset();
      voiceOn=false;hush();audioControls();seek.value=0;
      if(reduce.matches){
        count=total;final=true;refresh();sound.cue('chord',{volume:.4});return
      }
      const next=()=>{
        if(ended||document.hidden)return;
        autoTimer=0;countOne(true);
        if(!final){
          const delay=count===book.target||count===total?630:kind==='life'?145:285;
          autoTimer=setTimeout(next,delay);all.textContent='Pause';
        }
      };
      next()
    }
    function pauseAutomaticCount(){
      if(!autoTimer)return false;
      stopAuto();refresh();return true
    }
    // One horizontal camera, in fractions of the larger object's span.
    // The bars are always exact. A close view may crop the art vertically.
    function layout(w,h){
      const compact=h<225,fs=clamp(Math.min(w/20,h/9.5),12,21);
      const lab=fs+clamp(h*.033,7,19);
      const space=h-2*lab-14;
      const upper=lg.naturalWidth?lg.naturalHeight/lg.naturalWidth:(kind==='size'?1:.5);
      const lower=(sm.naturalWidth?sm.naturalHeight/sm.naturalWidth:(life?.6:1))/ratio;
      const a=kind==='size'?(h>w*1.08?upper:Math.min(upper,.63)):upper;
      const span=Math.max(28,Math.min(w-2*clamp(w*.046,13,38),(space-10)/(a+lower)));
      const left=(w-span)/2,z=zoom(),D=span*z;
      const view=clamp(center-.5/z,0,Math.max(0,1-1/z));
      const x=left-view*D;
      const rowH=clamp(span*lower+10,Math.min(space*.22,42),space*.48);
      const y=h-lab-rowH-9;
      const heroTop=lab,heroBottom=y-9;
      
      return {w,h,compact,fs,lab,upper,lower,span,left,z,D,x,y,rowH,heroTop,heroBottom};
    }
    function draw(){
      if(ended||!dlg.open)return;
      cancelAnimationFrame(raf);
      const w=cvs.clientWidth,h=cvs.clientHeight;
      if(w<20||h<70)return;
      const dpr=clamp(window.devicePixelRatio||1,1,2.5);
      if(cvs.width!==Math.round(w*dpr)||cvs.height!==Math.round(h*dpr)){
        cvs.width=Math.round(w*dpr);cvs.height=Math.round(h*dpr)
      }
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
      const g=geom=layout(w,h);
      const {compact,fs,lab,upper,lower,span,left,z,D,x,y,rowH,heroTop,heroBottom}=g;
      const end=left+span,U=D/ratio;
      const age=performance.now()-pulsed,anim=!reduce.matches&&age<430;
      const wave=anim?Math.sin(Math.PI*clamp(age/430,0,1)):0;
      function line(x1,y1,x2,y2,col,width=1){
        ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);
        ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke()
      }
      function text(str,x,y,sz,col,maxw,align='center',face='Nunito'){
        ctx.font=(face==='Fredoka'?'600 ':'800 ')+sz+'px '+face+',sans-serif';
        ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=col;ctx.fillText(str,x,y,Math.max(1,maxw))
      }
      function fill(x,y,ww,hh,col){ctx.fillStyle=col;ctx.fillRect(x,y,ww,hh)}
      function dot(x,y,rr,col){
        ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,rr,0,Math.PI*2);ctx.fill()
      }
      function crop(x,y,ww,hh){ctx.save();ctx.beginPath();ctx.rect(x,y,Math.max(0,ww),Math.max(0,hh));ctx.clip()}
      function mark(xm,col,paw,hit,raised=false){
        ctx.save();ctx.setLineDash([4,4]);line(xm,heroTop+6,xm,y+rowH+4,col,2);ctx.restore();
        const rr=compact?8:12,ym=y-1-(raised?Math.min(2*rr+5,heroBottom-heroTop-6):0);
        dot(xm,ym,rr+1.6,ink);dot(xm,ym,rr,col);
        if(!hit&&guideFace.naturalWidth){ctx.drawImage(guideFace,xm-rr*1.14,ym-rr*1.14,rr*2.28,rr*2.28)}else if(paw){
          const r=rr*.29;
          dot(xm,ym+r,r,ink);
          for(let i=-1;i<=1;i++)dot(xm+i*r*1.21,ym-r*(i?1:1.55),r*.59,ink)
        }else if(hit)text(String(book.target),xm,ym,rr*1.3,ink,rr*1.6);
        else dot(xm,ym,rr*.43,ink)
      }
      // Soft pools behind the large specimen stay outside the measurement.
      const halo=ctx.createRadialGradient(w*.47,y*.54,0,w*.47,y*.54,Math.max(span*.59,y*.65));
      halo.addColorStop(0,life?'#ffd5822e':'#bcecff24');halo.addColorStop(1,'#a3cfff00');
      fill(0,0,w,h,halo);
      // A quiet measuring grid and a few warm floating specks.
      ctx.save();
      ctx.globalAlpha=.17;
      for(let i=0;i<31;i++){
        const u=w*((i*71)%103)/103,v=heroTop+(heroBottom-heroTop)*((i*53)%79)/79;
        dot(u,v,i%4===0?1.55:.82,i%3===0?gold:cream)
      }
      ctx.restore();
      // The two rows and both endpoint marks use the very same transform.
      crop(left,heroTop,span,heroBottom-heroTop);
      if(lg.naturalWidth){
        const hh=D*upper,blank=heroBottom-heroTop-hh;
        const top=heroTop+blank*(blank>0?.64:.5);
        const foot=top+hh;
        if(kind==='life'&&foot<=heroBottom){
          const shadow=ctx.createRadialGradient(w/2,foot,1,w/2,foot,span*.45);
          shadow.addColorStop(0,'#05151ec4');shadow.addColorStop(1,'#04111a00');
          ctx.save();ctx.translate(0,foot);ctx.scale(1,.06);ctx.translate(0,-foot);
          fill(left,foot-span*.45,span,span*.9,shadow);ctx.restore()
        }
        ctx.drawImage(lg,x,top,D,hh)
      }
      ctx.restore();
      const baseLine=y-2;
      line(left,baseLine,end,baseLine,book.color,2.6);
      if(x>=left-.5)line(x,baseLine-5,x,baseLine+5,book.color,2.5);
      if((x+D)<=end+.5)line(x+D,baseLine-5,x+D,baseLine+5,book.color,2.5);
      crop(left,y+2,span,rowH+5);
      const hbar=compact?4:6;
      fill(x,y+3,D,hbar,'#f0f9ff18');
      const spriteY=y+6+hbar+(rowH-hbar-5)*.5;
      for(let i=0;i<count;i++){
        const sx=x+i*U;
        if(sx+U<left||sx>end)continue;
        fill(sx,y+3,U,hbar,(i+1)%5===0?'#fff5ce':gold);
        line(sx,y+3,sx,y+3+hbar,ink,1);
        if(sm.naturalWidth){
          const hh=D*lower;
          const dy=(i===count-1&&!final)?-Math.min(rowH*.08,5)*wave:0;
          ctx.drawImage(sm,sx,spriteY-hh*.5+dy,U,hh)
        }
        if(i===0&&life){
          // A ring follows the original gold-collared cat at every zoom.
          const r=Math.min(rowH*.47,U*.52);
          ctx.beginPath();ctx.arc(sx+U*.5,spriteY,r,0,Math.PI*2);
          ctx.strokeStyle='#ffd877b5';ctx.lineWidth=1.7;ctx.stroke()
        }
      }
      if(!count&&sm.naturalWidth){
        // A ghost shows the real length of one unit without counting it.
        ctx.save();ctx.globalAlpha=.78;
        const hh=D*lower;
        ctx.drawImage(sm,x,spriteY-hh*.5,U,hh);
        ctx.restore();
        fill(x,y+3,U,hbar,'#ffda7799');
      }
      if(count===total){
        const tail=x+total*U;
        crop(tail,y+2,D-tail+x,rowH+3);
        fill(tail,y+3,x+D-tail,rowH,final?'#ffb2765a':'#fff7dd2b');
        for(let px=tail-rowH;px<x+D;px+=7)line(px,y+3,px+rowH,y+3+rowH,'#ffda80',1.6);
        ctx.restore();
      }
      ctx.restore();
      if(count>0){
        const xx=x+count*U;
        if(xx<=end+.1&&xx>=left-.1){
          line(xx,y+4,xx,y+rowH+3,gold,1.5);
          if(anim)dot(xx,y+6,3+wave*4,'#fff4b8a8')
        }
      }
      if(count>=book.target){
        const exact=x+book.target*U;
        if(exact>=left-.1&&exact<=end+.1)mark(exact,book.color,false,true)
      }
      if(guess!==null){
        let guessX=x+guess*D;
        if(guessX>=left-.1&&guessX<=end+.1){
          if(count>=book.target&&Math.abs(guessX-x-book.target*U)<27){
            mark(guessX,gold,life,false,true)
          }else mark(guessX,gold,life,false)
        }
      }
      const edge=clamp(w*.04,10,28),labelW=(w-2*edge)*.5;
      const largeTitle=book.big+(count===total?' · '+book.labels[0]:'');
      text(largeTitle,edge,lab*.53,fs,book.color,labelW*1.34,'left');
      const tag=z>1.01?z.toFixed(1)+'× view':count>=book.target?book.target+' '+book.noun+'s · '+Math.round(100*book.target/ratio)+'%':guess!==null?'Guess · '+Math.round(guess*100)+'%':'';
      if(tag)text(tag,w-edge,lab*.53,fs*.92,cream,labelW*.62,'right');
      if(count===0){
        const firstEnd=x+U;
        if(firstEnd<end-55){
          text('One '+book.noun,firstEnd+Math.min(15,U*.34),y+rowH*.52+5,fs*.96,gold,end-firstEnd-11,'left');
        }
      }
      const countText=count?number()+(count===total?' · '+book.labels[1]+' each':''):'';
      if(!count)text(guess===null?'Tap to leave a mark':'Your guess',w/2,h-lab*.53,fs*.97,cream,w-24);
      if(count)text(countText,edge,h-lab*.53,fs*(1.1+.12*wave),gold,labelW*1.4,'left','Fredoka');
      const desc=z>1.01&&count>0?'Drag to pan':final?gap.toLocaleString('en-US')+' '+(life?'in':kind==='size'?'km':'mm')+' left':count===total?'See gap':count>0&&guess!==null?'Guess · '+Math.round(guess*100)+'%':'';
      if(desc)text(desc,w-edge,h-lab*.53,fs*.93,cream,labelW*.58,'right');
      if(anim)raf=requestAnimationFrame(draw)
    }
    function markAt(v){
      if(count>0)return;
      guess=clamp(v,0,1);
      if(zoom()>1&&geom&&(geom.x+guess*geom.D<geom.left||geom.x+guess*geom.D>geom.left+geom.span))center=guess;
      refresh()
    }
    cvs.addEventListener('pointerdown',e=>{
      if(pointer||e.button!==0||!geom)return;
      const r=cvs.getBoundingClientRect(),vx=e.clientX-r.left;
      pointer={id:e.pointerId,x:e.clientX,y:e.clientY,c:center,moved:false};
      cvs.setPointerCapture(e.pointerId);
      if(!count&&zoom()===1)markAt((vx-geom.x)/geom.D)
    });
    cvs.addEventListener('pointermove',e=>{
      if(!pointer||pointer.id!==e.pointerId||!geom)return;
      const dx=e.clientX-pointer.x;
      if(Math.abs(dx)+Math.abs(e.clientY-pointer.y)>5)pointer.moved=true;
      if(zoom()>1){
        const edge=.5/zoom();
        center=clamp(pointer.c-dx/geom.D,edge,1-edge);draw()
      }else if(!count){
        markAt((e.clientX-cvs.getBoundingClientRect().left-geom.x)/geom.D)
      }
    });
    cvs.addEventListener('pointerup',e=>{
      if(!pointer||pointer.id!==e.pointerId||!geom)return;
      const tap=!pointer.moved;pointer=null;
      if(tap){
        if(!count)markAt((e.clientX-cvs.getBoundingClientRect().left-geom.x)/geom.D);
        else if(!final)countOne()
      }
    });
    cvs.onpointercancel=cvs.onlostpointercapture=()=>{pointer=null};
    cvs.addEventListener('keydown',e=>{
      if(['ArrowLeft','ArrowDown','ArrowRight','ArrowUp','Home','End',' ','Enter'].includes(e.key)){
        e.preventDefault();
        const dir=['ArrowLeft','ArrowDown'].includes(e.key)?-1:1;
        if(e.key===' '||e.key==='Enter'){if(!final)countOne()}
        else if(!count)markAt(e.key==='Home'?0:e.key==='End'?1:(guess??.5)+dir*.01);
        else if(zoom()>1){
          center=clamp(e.key==='Home'?0:e.key==='End'?1:center+dir*.1,0,1);draw()
        }
      }
    });
    seek.oninput=()=>{
      stopAuto();center=count===total?1:count?(count-.5)/ratio:(guess??.5);
      refresh()
    };
    dlg.addEventListener('keydown',e=>e.stopPropagation());
    dlg.addEventListener('cancel',e=>{e.preventDefault();close(false)});
    dlg.addEventListener('close',()=>close(false));
    $('x').onclick=()=>close(false);$('go').onclick=()=>close(true);
    $('again').onclick=reset;
    more.onclick=()=>countOne();all.onclick=reveal;
    read.onclick=()=>{
      stopAuto();refresh();
      if(voiceOn||explaining){voiceOn=false;hush();audioControls();return}
      voiceOn=true;say(count&&life?'count-'+count:'guess')
    };
    fx.onclick=()=>{sound.toggle();audioControls()};
    window.addEventListener('wonderaudio',()=>{
      if(!sound.enabled){voiceOn=false;hush()}
      audioControls();
    },{signal});
    window.addEventListener('pagehide',()=>{quiet();refresh()},{signal});
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){quiet();refresh()}
    },{signal});
    const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(draw):null;
    window.addEventListener('resize',draw,{signal});
    active=dlg;document.body.appendChild(dlg);
    sm.onload=lg.onload=draw;
    sm.src=sound.asset('art/'+book.fileSmall+'.webp');
    lg.src=sound.asset('art/'+book.fileBig+'.webp');
    if(document.fonts)document.fonts.ready.then(draw);
    sound.stop();audioControls();dlg.showModal();observer?.observe(cvs);refresh();
  }
  window.predictOpen=predictOpen;
})();
