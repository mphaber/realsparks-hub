/* Dot to Everywhere · Deep. A miniature score for water, glass and stone.
   All sound effects are synthesized locally. Voice playback has its own controls. */
(() => {
  'use strict';
  const key = 'dot.deep.fx.v1';
  let enabled = true, talking = false, page = 4, ac = null, output = null;
  let bed = null, arrival = null, effect = null, mark = 0, touched = false;
  let lastKnock = -Infinity, lastCue = '', lastTime = -Infinity;
  const live = new Set(), beds = new Map(), effects = new Map();
  try { enabled = localStorage.getItem(key) !== 'off' } catch {}
  function ambient() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'ambient' } catch {}
  }
  ambient();

  // Build short stereo clips instead of leaving a large graph of oscillators running.
  // A fixed sine table keeps rendering off the hot Math.sin path on older phones.
  const cycles=16384, wave=new Float32Array(cycles);
  for(let i=0;i<cycles;i++)wave[i]=Math.sin(i*2*Math.PI/cycles);
  const imul=Math.imul, min=Math.min;
  const A = 220, C = 261.626, D = 293.665, E = 329.628, G = 391.995;
  function random(seed) {
    let n = seed;
    return () => { n = imul(n,1664525) + 1013904223 | 0; return (n >>> 0) / 4294967296 };
  }
  function score(seconds, seed, rate=22050) {
    const count = Math.ceil(rate * seconds);
    const buf = ac.createBuffer(2, count, rate);
    const l = buf.getChannelData(0), r = buf.getChannelData(1), rand = random(seed);
    // Exponential pitch bends approximate bubbles. A small second mode adds body on phones.
    function tone(at, f, sec, level, pan = 0, glide = 1, attack = .008, mode = .14, ratio = 2.005) {
      const start = Math.round(at * rate), len = Math.min(Math.round(sec * rate), count - start);
      if (len < 2) return;
      const ll = level * Math.sqrt(1-pan), rr = level * Math.sqrt(1+pan);
      const up = 1 / (rate * attack), slope = Math.pow(glide, 1 / len);
      let phase = 0, step = cycles * f / rate;
      for (let i = 0; i < len; i++) {
        const a = 1-i/len, env = a*a*a * min(1,i*up);
        const y = env * (wave[phase&16383] + mode * a * wave[(phase*ratio)&16383]);
        l[start+i] += y * ll; r[start+i] += y * rr;
        phase += step; step *= slope;
      }
    }
    function rush(at, sec, level, low, high) {
      const start = Math.round(at * rate), len = Math.min(Math.round(sec * rate),count - start);
      if (len < 2) return;
      let hi1 = 0, hi2 = 0, lo1 = 0, lo2 = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len, env = level * 16*t*t*(1-t)*(1-t);
        const n1 = rand()*2-1, n2 = n1*.55 + rand()-.5;
        hi1 += high*(n1-hi1); lo1 += low*(n1-lo1);
        hi2 += high*(n2-hi2); lo2 += low*(n2-lo2);
        l[start+i] += env*(hi1-lo1); r[start+i] += env*(hi2-lo2);
      }
    }
    function drop(at, pitch, level, pan = 0) {
      tone(at,pitch,.092,level,pan,1.75,.003,.1);
      tone(at+.025,pitch*1.52,.11,level*.25,-pan,1.13,.012);
    }
    function foam(at, span, n, pitch, level) {
      for (let i=0; i<n; i++) {
        const x=rand();
        drop(at + x*span,pitch*(.62+1.25*rand()),level*(1-x*.65)*(.3+.7*rand()),rand()-.5);
      }
    }
    function glass(at,f,level,pan=0,tail=1.12) {
      tone(at,f,tail,level,pan,1,.01,.13,2.76);
      tone(at+.106,f*.998,tail*.87,level*.25,-pan,1,.04);
    }
    function song(at,notes,gap,level) {
      notes.forEach((n,i) => glass(at+gap*i,n,level/(1+i*.08),i%2 ? .18 : -.18,.86));
    }
    function knock(at, strength) {
      tone(at,312,.235,.125*strength,0,.83,.003,.32,1.67);
      tone(at,123,.37,.077*strength,0,.96,.006,.2);
      rush(at,.034,.126*strength,.05,.32);
      tone(at+.11,287,.19,.025*strength,-.3,.89,.014);
    }
    function pulse(at,f,level) {
      tone(at,f,.86,level,0,.81,.038,.35);
      tone(at+.09,f*2,1.12,level*.36,.2,1.03,.12);
    }
    return {buf, tone, rush, drop, foam, glass, song, knock, pulse};
  }

  // Loops are deliberately quiet. The trench (#20) has a moment of silence for Dot.
  function zone(n) { return n<=2 ? 0 : n<=5 ? 1 : n<=10 ? 2 : n<=16 ? 3 :
    n<=19 ? 4 : n===20 ? -1 : n<=25 ? 5 : n<=28 ? 6 : 7 }
  function atmosphere(z) {
    if (beds.has(z)) return beds.get(z);
    const s=score(11,765+z,11025), {buf,rush,tone,foam}=s, rand=random(965+z);
    const brightness = [.25,.17,.09,.052,.033,.064,.035,.045][z];
    // Overlap differently filtered swells, including across the loop seam.
    for (let j=0; j<2; j++) {
      const ch = buf.getChannelData(j);
      let a=0,b=0;
      const seed=rand()*cycles, level=.006/Math.sqrt(brightness);
      for(let i=0; i<ch.length; i++){
        const n = rand()*2-1, t = i/ch.length;
        a += brightness*(n-a); b += .014*(n-b);
        const swell = .72 + .18*wave[(2*cycles*t+seed)&16383] + .10*wave[(5*cycles*t)&16383];
        ch[i] = (a-b)*swell*level*min(1,i/470,(ch.length-i-1)/470);
      }
    }
    if(z<3){
      rush(.7,3.8,.015,.026,.22-z*.051);
      rush(5.1,4.8,.012,.02,.2-z*.061);
      foam(1.2,1.3,5,820-z*150,.009);
      foam(6.6,2.3,7,660-z*135,.009);
    } else if(z<5) {
      rush(.2,6,.013,.009,.062);
      tone(2.1,D,3.8,.009,.32,.997,.73,.05);
      tone(6.7,A,3.6,.009,-.32,1.003,.84,.11);
    } else {
      rush(.2,6.5,.015,.011,.073);
      tone(.55,D/2,5.4,.014,.16,1.002,1,.3);
      tone(4.7,z===7?A:C/2,5.5,.012,-.18,.998,.91,.3);
    }
    beds.set(z,buf);
    if(beds.size>2)beds.delete(beds.keys().next().value);
    return buf;
  }
  function place(n,dir){
    const s=score(2.22,n*131+47), {tone,rush,drop,foam,glass,song,knock,pulse}=s;
    if(dir && n!==20){
      const deep=n>20;
      rush(0,.61,deep?.055:.066,.012,deep?.058:.15);
      tone(.02,dir>0?D:A,.68,.028,dir*.16,dir>0?.71:1.42,.135,.07);
    }
    switch(n){
      case 1: drop(.47,670,.109);drop(.69,1090,.055,.22);break;
      case 2: // A tiny answering bird
        rush(.32,.32,.036,.06,.41);
        tone(.48,1280,.18,.041,.25,1.59,.021,.045);
        tone(.69,1890,.21,.038,.24,.78,.022,.035);break;
      case 3: rush(.31,.62,.094,.048,.48);foam(.47,.6,17,810,.048);break;
      case 4: // Tile reflections of a drop at the racing pool
        rush(.24,.61,.06,.035,.30);drop(.43,590,.099,-.21);
        drop(.545,585,.038,.32);drop(.685,588,.019,-.39);
        glass(.64,D*2,.044,.13);glass(.87,A*2,.034,-.18);break;
      case 5: rush(.32,.92,.127,.019,.31);foam(.48,.62,19,430,.051);break;
      case 6: rush(.11,1.28,.098,.016,.13);foam(.48,.71,8,512,.039);break;
      case 7: tone(.49,G,.5,.087,-.22);tone(.65,D,1.12,.065,.24);foam(.58,.54,4,300,.043);break;
      case 8: foam(.41,.64,9,705,.054);glass(.6,E*2,.03);break;
      case 9: song(.43,[E*2,G*2,A*4],.122,.041);foam(.51,.38,6,637,.04);break;
      case 10: tone(.34,D*2,1.48,.072,.11,.48,.123);drop(.62,300,.05,-.1);break;
      case 11: tone(.33,D*2,1.77,.067,-.12,.86,.21);tone(.58,A*2,1.5,.035,.15,.94,.17);break;
      case 12: drop(.5,336,.102);drop(.67,493,.056);tone(.57,G,1.18,.039,.1,1.03,.045);break;
      case 13: song(.46,[D*2,A*4,E*2,D*4],.146,.051);break;
      case 14: pulse(.4,A/2,.082);glass(.64,D,.039);break;
      case 15: rush(.16,1.41,.14,.022,.19);foam(.43,.94,21,332,.038);break;
      case 16: // A distant, soft bronze resonance
        tone(.48,D,1.68,.047,-.2,.998,.12,.22,3.11);
        tone(.79,A,1.31,.035,.18,.998,.15,.10);break;
      case 17: tone(.53,D*2,1.15,.064);tone(.89,D*2,1.05,.024,.27);break;
      case 18: drop(.5,268,.085);drop(.64,523,.077);drop(.79,787,.046);break;
      case 19: tone(.47,A*2,1.33,.056,.1,1,.034);tone(.91,A*2,1.02,.024,-.32);break;
      case 20: knock(.72,1);knock(1.06,.84);break;
      case 21: rush(.31,.72,.08,.02,.27);pulse(.49,119,.092);break;
      case 22: tone(.47,G,.32,.083,.14,.94,.006,.32,1.53);pulse(.58,C/2,.082);break;
      case 23: pulse(.41,D/2,.089);drop(.66,211,.054,.23);drop(.83,340,.039,-.18);break;
      case 24: glass(.43,D*2,.062,-.18,1.52);glass(.56,A*4,.056,.18,1.41);glass(.79,D*4,.032);break;
      case 25: song(.49,[E,G,A*2,D*2],.092,.052); break;
      case 26: pulse(.39,D/2,.081);pulse(.67,D/2,.061);pulse(.86,D/2,.05);break;
      case 27: pulse(.43,110,.092);tone(.67,G,1.1,.047,.14,.76,.136);break;
      case 28: rush(.12,1.32,.094,.014,.09);pulse(.46,C/2,.094);tone(.45,A*2,.49,.044,.25,.58,.032);break;
      case 29: pulse(.46,D/2,.084);glass(.7,A*2,.049,-.18,1.34);break;
      case 30: pulse(.26,D/2,.092);song(.48,[D,A*2,E*2,D*2],.19,.061);drop(1.52,590,.042);break;
    }
    return s.buf;
  }
  function gesture(name) {
    if (effects.has(name)) return effects.get(name);
    const s=score(1.8,71), {tone,rush,drop,foam,glass,song,knock,pulse}=s;
    switch(name){
      case 'dot': drop(0,D*2,.081);song(.052,[G*2,A*4],.107,.068);break;
      case 'open': glass(0,G,.071);glass(.12,D*2,.062);break;
      case 'tap': tone(0,G,.149,.078,0,1.14,.004);break;
      case 'reveal': song(0,[A*2,D*2,E*2,A*4],.108,.075);foam(.11,.45,8,655,.032);break;
      case 'knock': knock(0,1);knock(.34,.84);break;
      case 'return': glass(0,D*2,.066);tone(.09,A,.38,.071);break;
      case 'dive': rush(0,.85,.098,.016,.197);foam(.09,.58,16,425,.033);tone(.04,D*2,.9,.06,0,.46,.095);break;
      case 'rise': rush(0,.69,.081,.03,.24);foam(.05,.5,12,697,.044);tone(.02,A,.83,.059,0,2.41,.12);break;
      case 'home': drop(0,590,.088);song(.13,[D*2,G*2,A*4],.132,.052);break;
      case 'pulse': pulse(0,D/2,.11);break;
      case 'end': pulse(0,D/2,.084);song(.09,[A*2,D*2,A*4,E*2,D*2],.147,.063);break;
      case 'pause': tone(0,A,.22,.065,0,.995);break;
      default: return null;
    }
    effects.set(name,s.buf);
    return s.buf;
  }

  function fade(node,sec=.044) {
    if(!node || node.faded) return;
    node.faded=true;
    const now=ac.currentTime;
    try {
      node.g.gain.cancelScheduledValues(now);
      node.g.gain.setTargetAtTime(0,now,sec/5);
      node.src.stop(now+sec);
    } catch { try { node.src.stop() } catch {} }
  }
  function play(buf,loop=false) {
    if(!buf || !enabled || document.hidden || !ac || !output) return null;
    const src=ac.createBufferSource(),g=ac.createGain(), node={src,g};
    src.buffer=buf;src.loop=loop;
    src.connect(g);g.connect(output);
    if(loop) {g.gain.value=0;g.gain.setTargetAtTime(2.6,ac.currentTime,.24)}
    else g.gain.value=1.18;
    src.onended=()=>{
      live.delete(node);
      try{src.disconnect();g.disconnect()}catch{}
    };
    live.add(node);
    ambient();src.start();
    return node;
  }
  function stop() {
    for(const node of live)fade(node);
    bed=arrival=effect=null;
    lastKnock=lastTime=-Infinity;lastCue='';
  }
  function syncBed() {
    if(!ac || !enabled || document.hidden || !touched) return;
    const z=zone(page);
    if(bed && bed.zone===z)return;
    if(bed)fade(bed,.67);
    bed=null;
    if(z>=0){
      bed=play(atmosphere(z),true);
      if(bed)bed.zone=z;
    }
  }
  // iOS needs resume and a silent source within the trusted event, before an await.
  function unlock() {
    ambient();
    if(!enabled || document.hidden)return;
    try{
      if(!ac || ac.state==='closed'){
        const Audio=window.AudioContext || window.webkitAudioContext;
        if(!Audio)return;
        const next=new Audio(),bus=next.createGain();
        bus.gain.value=talking?.33:1;
        bus.connect(next.destination);
        ac=next;output=bus;
        live.clear();bed=arrival=effect=null;
      }
      if(ac.state!=='running'){
        ambient();Promise.resolve(ac.resume()).catch(()=>{});
        const primer=ac.createBufferSource();
        primer.buffer=ac.createBuffer(1,1,ac.sampleRate);
        primer.connect(output);ambient();primer.start();
      }
      return ac;
    }catch{}
  }
  function wake(){
    const first=!touched;touched=true;
    if(!unlock())return;
    try{
      syncBed();
      if(first && page===4)arrival=play(place(page,0));
    }catch{}
  }
  function setPage(id,dir=0) {
    if(!Number.isInteger(+id) || +id<1 || +id>30)return;
    page=+id;mark=0;
    if(!touched || !unlock())return;
    try{
      fade(arrival);
      syncBed();
      arrival=play(place(page,Math.sign(dir)));
      lastKnock=page===20 ? ac.currentTime : -Infinity;
    }catch{}
  }
  function cue(name) {
    if(!unlock())return;
    try{
      touched=true;syncBed();
      const now=ac.currentTime;
      if(name==='knock' && now-lastKnock<1.45)return;
      if(name==='knock')lastKnock=now;
      if(name===lastCue && now-lastTime<(name==='mark'?.048:.08))return;
      lastTime=now;lastCue=name;
      let buf;
      if(name==='mark'){
        const s=score(.26,17);
        s.tone(0,[D,E,G,A*2,C*2,D*2,E*2,G*2][mark++%8],.21,.086,0,1.035,.005,.3);
        buf=s.buf;
      }else{
        if(name==='reveal')mark=0;
        buf=gesture(name);
      }
      if(buf){fade(effect);effect=play(buf)}
    }catch{}
  }
  function duck(value) {
    talking=!!value;
    if(ac && output){
      try{output.gain.setTargetAtTime(talking?.33:1,ac.currentTime,talking?.03:.15)}catch{}
    }
  }
  function toggle() {
    enabled=!enabled;
    try{localStorage.setItem(key,enabled?'on':'off')}catch{}
    if(enabled)cue('dot');else stop();
    return enabled;
  }
  for(const type of ['pointerdown','touchend','keydown']){
    window.addEventListener(type,wake,{capture:true,passive:true});
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)stop();else if(touched)wake();else ambient();
  });
  window.addEventListener('pagehide',stop);
  window.DeepSound={ambient,unlock,setPage,cue,duck,toggle,stop,get enabled(){return enabled}};
})();
