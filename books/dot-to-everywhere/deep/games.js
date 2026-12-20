/* The gold tape: all lengths in metres, measured downwards from each local surface. */
(() => {
'use strict';
const $p = id => window.stops[id-1], num = n => n.toLocaleString('en-US',{maximumFractionDigits:4});
const clip = x => Math.max(0, Math.min(x,1));
const sound = key => window.DeepSound?.cue(key);
const picture = id => '--dg-photo:url(art/'+id+'.webp)';
const escape = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons={
  replay:'<path d="M4 7v5h5 M4 12a8 8 0 1 1 3 6"/>',
  plus:'<path d="M4 12h16M12 4v16"/>',
  eye:'<path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  pointer:'<path d="M9 13V5a2 2 0 0 1 4 0v6l5 1q3 1 2 4l-2 5h-7l-6-7q-1-3 2-2l2 1"/><path d="M5 8a6 6 0 1 1 12 0"/>',
  mountain:'<path d="M2 20 11 4l11 16ZM7 12l4 1 3-3 4 4"/>',
  jet:'<path d="m2 12 8-4 1-5q1-2 2 0l1 5 8 4v2l-8-1-1 5 2 2v1l-3-1-3 1v-1l2-2-1-5-8 1Z"/>',
  earth:'<circle cx="12" cy="12" r="10"/><path d="M12 2v10h10 M5 5l5 4-4 3 3 2-1 6"/><circle cx="12" cy="12" r="1"/>'
};
const icon = key => '<svg class="dg-icon" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+icons[key]+'</svg>';
const button = (key,label,symbol='',gold=false) => '<button type="button" data-dg="'+key+'" '+(gold?'class="gold"':'')+'>'+(symbol?icon(symbol):'')+label+'</button>';
const options = (name,id,exclude=0,lo=1)=>'<select data-dg="'+name+'" aria-label="'+({a:'Left place',b:'Right place',target:'Place to measure'})[name]+'">'+window.stops.filter(p=>p.id>=lo).map(p=>'<option value="'+p.id+'" '+(id===p.id?'selected':'')+' '+(exclude===p.id?'disabled':'')+'>'+escape(p.name)+'</option>').join('')+'</select>';
const tabs = {stack:'Pools',pair:'Compare',guess:'Guess',surprises:'Extras'};
const reduce = ()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function times(k) {
  if(k<10)return num(+k.toFixed(2));
  return num(+k.toPrecision(k<100?3:4));
}
function groups(count) {
  // At most 15 bands. A partial final band is clipped, never stretched.
  let unit=1;
  for(let i=0;count/unit>15;i++)unit*=[2,2.5,2][i%3];
  return unit;
}
function deepGame(mode='stack',id=4,other=0){
  if(!Object.prototype.hasOwnProperty.call(tabs,mode))mode='stack';
  id=+$p(id)?.id||4;
  const html='<div class="dg-tabs" role="group" aria-label="Depth games">'+Object.keys(tabs).map(k=>'<button type="button" data-nav="'+k+'" aria-pressed="'+(mode===k)+'">'+tabs[k]+'</button>').join('')+'</div><div class="dg-body"></div>';
  const root=window.modal(html,'gamebox');
  const query=q=>root.querySelector(q), el=k=>query('[data-dg="'+k+'"]'), body=query('.dg-body');
  const bind=(k,fn)=>{el(k).onclick=fn};
  root.querySelectorAll('[data-nav]').forEach(t=>t.onclick=()=>{sound('tap');deepGame(t.dataset.nav,id)});
  let ticket=0;
  function board(markup){
    ticket++;
    body.innerHTML=markup;
  }
  function animate(fn,duration=1050,done){
    const serial=++ticket, start=performance.now();
    function tick(t){
      const panel=root.closest('dialog');
      if(ticket!==serial||!body.isConnected||(panel&&!panel.open))return;
      const x=reduce()?1:clip((t-start)/duration);
      fn(x);
      if(x<1)requestAnimationFrame(tick);else done?.();
    }
    tick(start);
  }
  function stack(target){
    const p=$p(target), depth=p.meters, pool=$p(4).meters;
    const ratio=depth/pool, full=Math.floor(ratio+1e-9), rest=+(depth-full*pool).toFixed(4);
    const ask=target===5?2:Math.max(1,+(.57*ratio).toPrecision(1));
    const unit=target===20?1000:target===30?1000000:groups(ratio), extent=Math.max(depth,ask*pool), floor=100*depth/extent;
    const more=unit>1?unit:Math.min(10,Math.max(2,full-1));
    const targetLabel=ask===1?'one pool':num(ask)+' pools';
    let prediction=null, placed=0, frozen=false;
    board('<div class="dg-side"><div class="dg-filter">'+options('target',target,0,5)+'</div>'+
      '<h3>How far down will '+targetLabel+' reach?</h3>'+
      '<p class="dg-caption" data-dg="text" aria-live="polite">One pool is 9 ft 10 in deep. Tap the picture or drag the gold dot to guess.</p>'+
      '<div class="dg-actions" data-dg="actions">'+button('first','Place a mark','pointer',true)+'</div></div>'+
      '<div class="dg-stack dg-scene" style="'+picture(target)+'"><div class="dg-field" data-dg="field">'+
      '<div class="dg-base"><span data-dg="origin">Start</span></div><div class="dg-bottom" style="top:'+floor+'%"><span>Bottom</span></div>'+
      '<div class="dg-meter" style="height:'+floor+'%"><div class="dg-liquid" data-dg="fill"></div><div data-dg="rest"></div></div>'+
      '<div class="dg-pin" data-dg="pin" style="top:45%"><span>Your guess</span></div>'+
      '<div class="dg-real" data-dg="real" style="top:'+100*ask*pool/extent+'%" hidden><span>'+targetLabel+'</span></div></div>'+
      '<input data-dg="slide" type="range" min="0" max="1000" value="450" aria-label="Your guess, measured down from the top"></div>');
    el('target').onchange=e=>{sound('tap');stack(+e.target.value)};
    const field=el('field'), range=el('slide'), pin=el('pin'), fill=el('fill'), acts=el('actions');
    const surface=query('.dg-stack');
    function guess(x){
      if(frozen)return;
      prediction=clip(x);
      range.value=1000*prediction;pin.style.top=prediction*100+'%';
      range.setAttribute('aria-valuetext',Math.round(100*prediction)+' percent down the picture');
      el('text').textContent='Move your guess or stack the pools from the top.';
      if(!el('show')){
        acts.innerHTML=button('one','1','plus')+(ratio>2?button('more',num(more),'plus'):'')+button('show','Show all','',true);
        el('one').setAttribute('aria-label','Add one pool');
        bind('one',()=>add(1));
        if(el('more')){
          el('more').setAttribute('aria-label','Add '+num(more)+' pools');
          bind('more',()=>add(more));
        }
        bind('show',()=>add(ratio));
      }
    }
    function move(e){
      const r=field.getBoundingClientRect();guess((e.clientY-r.y)/r.height);
    }
    surface.onpointerdown=e=>{
      if(frozen)return;
      e.preventDefault();surface.setPointerCapture(e.pointerId);move(e);sound('tap');
    };
    surface.onpointermove=e=>{if(surface.hasPointerCapture(e.pointerId))move(e)};
    range.oninput=()=>guess(+range.value/1000);
    bind('first',()=>{guess(.45);sound('tap');el('one').focus({preventScroll:true})});
    function freeze(){
      frozen=true;range.disabled=true;
      surface.classList.add('dg-locked');
      pin.firstElementChild.textContent='You';
      const da=ask*pool/extent;
      if(Math.abs(da-prediction)<.13)el('real').classList.add('dg-close');
    }
    function paint(count){
      fill.style.height=100*clip(count/ratio)+'%';
      fill.style.backgroundSize='100% '+(100*unit/Math.max(count,.00001))+'%';
      fill.classList.toggle('dg-tiny',count>0&&count/ratio<.04);
      el('real').hidden=count<Math.min(ask,ratio);
    }
    function finish(){
      paint(ratio);
      const partial=el('rest');
      if(rest){
        partial.className='dg-rest';
        partial.style.height=100*rest/depth+'%';
      }
      const result=num(full)+' full '+(full===1?'pool':'pools')+(rest?' + '+num(rest)+' m':'')+'. ';
      const caption=target===5?'Two pools reach 1 m past the bottom.':unit>1?'Each full band holds '+num(unit)+' pools.':'Each pool is 3 m deep.';
      el('text').textContent=result+caption;
      acts.innerHTML=button('again','Replay','replay')+(unit>1?button('zoom','Zoom in'):'')+button('compare','Compare','',true);
      if(unit>1){
        let block=unit;
        bind('zoom',()=>{
          sound('tap');
          const zoomed=block>1;
          block=zoomed?Math.max(1,Math.floor(block/10)):unit;
          const n=zoomed?Math.min(full,5*block):full;
          const d=n*pool+rest;
          el('pin').hidden=el('real').hidden=zoomed;
          el('origin').textContent=zoomed?'After '+num(full-n)+' pools':'Start';
          fill.style.backgroundSize='100% '+100*block*pool/d+'%';
          partial.style.height=100*rest/d+'%';
          el('text').textContent=zoomed?'Last '+num(n)+' pools'+(rest?' + '+num(rest)+' m':'')+'. '+(block===1?'One pool per band.':'Each band holds '+num(block)+' pools.'):result+caption;
          el('zoom').textContent=block===1?'All':'Zoom in';
        });
      }
      bind('again',()=>{sound('tap');stack(target)});
      bind('compare',()=>{sound('tap');deepGame('pair',4,target)});
      sound('reveal');
    }
    function add(n){
      if(!frozen)freeze();
      const next=Math.min(ratio,placed+n);
      sound('mark');
      if(next>=ratio-1e-9){
        acts.innerHTML='';
        el('text').textContent='Let’s see where they reach…';
        animate(x=>paint(placed+(ratio-placed)*x),n>1?920:330,finish);
      }else{
        placed=next;paint(placed);
        el('text').textContent=num(placed)+(placed===1?' pool':' pools')+' so far. '+(unit>1?'One band holds '+num(unit)+'.':'Add another!');
      }
    }
  }
  function pair(a,b,choice=0){
    const A=$p(a), B=$p(b),isGuess=!!choice;
    const large=A.meters>B.meters?A:B, small=large===A?B:A, ratio=large.meters/small.meters, puddle=small.id===1&&large.id===4, unit=puddle?100:groups(ratio);
    const pictureCol=(p,side)=>{
      const len=p.meters/large.meters;
      return '<div class="dg-col" style="'+picture(p.id)+'">'+(isGuess?'<b>'+escape(p.name)+'</b>':options(side,p.id,side==='a'?b:a))+
       '<div class="dg-track"><div class="dg-bar'+(puddle&&p.id===4?' dg-fold':'')+'" style="height:'+100*len+'%;--band:'+100*unit*small.meters/p.meters+'%"></div>'+
       (len<.12?'<div class="dg-micro"><i></i><span>Enlarged</span></div>':'')+
       '</div><strong title="'+escape(p.metric)+'">'+escape(p.size)+'</strong></div>'
    };
    let note=escape(large.name)+' is '+(Number.isInteger(ratio)?'':'about ')+times(ratio)+'× as deep.';
    if(isGuess)note='The hole goes about 4,354 ft farther. That’s 442 pools plus about 3 ft!';
    else if(puddle)note='About 500 puddles reach one pool. Count 5 bands of 100!';
    else if(a===4||b===4){
      const count=large.meters/3,f=Math.floor(count),r=+(large.meters-f*3).toFixed(4);
      if(small.id===4)note=num(f)+' full '+(f===1?'pool':'pools')+(r?' + '+num(r)+' m':'')+' reach this depth.';
    }
    board('<div class="dg-side"><h3>'+(isGuess?'The drill goes deeper!':'How deep?')+'</h3>'+
      '<p class="dg-caption" aria-live="polite">'+note+'</p>'+
      '<p class="dg-small">'+(isGuess?'You picked '+escape($p(choice).name)+'. We measure from sea level and from the ground.':(puddle?'Each band has 10 strips of 10.':unit===1?'One band is the shorter depth.':'One band is '+num(unit)+' shorter depths.')+' Both start at zero.')+'</p>'+
      '<input class="dg-play" type="range" min="0" max="1000" value="0" data-dg="play" aria-label="Slide through the comparison">'+
      '<div class="dg-actions">'+button('again',isGuess?'Try again':'Replay','replay')+button('visit',isGuess?'Visit Kola':'Visit →','',true)+'</div></div>'+
      '<div class="dg-pair dg-scene">'+pictureCol(A,'a')+pictureCol(B,'b')+'</div>');
    const play=el('play'), bars=body.querySelectorAll('.dg-bar');
    function paint(v){
      play.value=Math.round(1000*v);
      play.setAttribute('aria-valuetext',Math.round(100*v)+'%');
      bars.forEach((bar,j)=>bar.style.transform='scaleY('+clip(v*large.meters/(j?B:A).meters)+')');
    }
    function run(){animate(x=>paint(1-(1-x)**3),isGuess?1630:1100)}
    run();
    play.oninput=()=>{ticket++;paint(+play.value/1000)};
    el('visit').setAttribute('aria-label','Visit '+B.name);
    bind('visit',()=>window.goDeep(b));
    bind('again',()=>{sound('tap');if(isGuess)guessWhich();else run()});
    if(!isGuess){
      el('a').onchange=e=>{sound('tap');pair(+e.target.value,b)};
      el('b').onchange=e=>{sound('tap');pair(a,+e.target.value)};
    }
  }
  function guessWhich(){
    board('<div class="dg-side"><h3>Which goes deeper?</h3><p class="dg-caption">A trench in the ocean or a hole drilled on land?</p><p class="dg-small">Tap a picture to guess.</p></div>'+
       '<div class="dg-pair dg-scene">'+[20,21].map(i=>'<button class="dg-pick" style="'+picture(i)+'" data-dg="pick'+i+'"><span>'+escape($p(i).name)+'</span></button>').join('')+'</div>');
    for(const i of [20,21])bind('pick'+i,()=>{sound('reveal');pair(20,21,i)});
  }
  const bonuses=[
    ['mountain','Everest','Would the summit peek out?','Stand a line as tall as Everest on the floor of Challenger Deep.','About 2,086 m of water stays above the tip!','10,935 m − 8,849 m ≈ 2,086 m',20],
    ['jet','Plane','As far up as down?','Could a cruising jet fly as high above the sea as the trench is deep?','Yes! The gold line marks the trench floor. It falls inside the flipped height band.','Jet 9.8 to 11.9 km · Trench about 10.94 km',20],
    ['earth','Crust','How thin is the crust?','If Earth’s center were 20 cm down, how much of that would be crust?','About 1.1 mm. Look for the thin gold rim.','35 km out of 6,371 km in our model',30]
  ];
  function bonus(which=0,answer=false){
    const [key,,q,hint,fact,math,i]=bonuses[which];
    const art=[
      '<path d="M29 176 95 86 123 107 160 43 207 118 240 93 294 176Z" fill="#679995"/><path d="M123 107 160 43 193 96 160 77 145 97Z" fill="#fff6dd"/><path d="M159 43V176" stroke="#ffdc74" stroke-width="3"/><path d="M160 12V43h30" stroke="#fff9e8" stroke-width="2" stroke-dasharray="3 3"/><text x="175" y="35">2,086 m</text>',
      '<path fill="#a7eddd" opacity=".36" d="M15 147h290v29H15z"/><path d="M12 162.7H308" stroke="#ffdc74" stroke-width="3" stroke-dasharray="6 4"/><g transform="translate(160,91) rotate(90) scale(2.5) translate(-12,-12)" fill="#fff9e8">'+icons.jet+'</g><text x="18" y="140">9.8 km</text><text x="245" y="140">11.9 km</text><path d="M285 144V176 M35 144V147" stroke="#fff9e8" stroke-width="1.4"/>',
      '<circle cx="160" cy="94" r="83.77" stroke="#ffdc74" stroke-width=".46" fill="#874335"/><circle cx="160" cy="94" r="45.88" fill="#e5864f"/><circle cx="160" cy="94" r="16.05" fill="#fff7bd"/><path d="M160 94V10" stroke="#fff9e8" stroke-width="1.5"/><path d="M225 41 259 17h46" fill="none" stroke="#ffdc74" stroke-width="1.4"/><circle cx="225" cy="41" r="3" fill="#ffdc74"/><text x="261" y="34">Crust</text>'
    ];
    const draw=(which===2?'':'<path d="M10 12h300" stroke="#a7eddd" stroke-width="2"/>')+art[which];
    board('<div class="dg-side"><div class="dg-minis">'+bonuses.map(([k,l],j)=>'<button type="button" data-dg="extra'+j+'" aria-pressed="'+(j===which)+'">'+icon(k)+l+'</button>').join('')+'</div>'+
      '<h3>'+q+'</h3><p class="dg-caption">'+(answer?fact:hint)+'</p>'+
      (answer?'<p class="dg-small">'+math+'</p>':'')+
      '<div class="dg-actions">'+button('answer',answer?'Replay':'Show me',answer?'replay':'eye',!answer)+(answer?button('visit','Visit','',true):'')+'</div></div>'+
      '<div class="dg-bonus dg-scene" style="'+picture(i)+'">'+(answer?'<svg viewBox="0 0 320 188" aria-hidden="true">'+draw+'</svg>':icon(key))+'</div>');
    bonuses.forEach((_,j)=>bind('extra'+j,()=>{sound('tap');bonus(j)}));
    bind('answer',()=>{sound(answer?'tap':'reveal');bonus(which,!answer)});
    if(answer)bind('visit',()=>window.goDeep(i));
  }
  if(mode==='pair')pair(id,$p(other)&&+other!==id?+other:id===30?29:id+1);
  else if(mode==='guess')guessWhich();
  else if(mode==='surprises')bonus();
  else stack(id>4?id:5);
}
window.deepGame=deepGame;
})();
