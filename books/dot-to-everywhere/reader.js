/* One shared guide, with separate pathways and recordings in each book.
   The diagrams still own the ruler. Dot only rides the time controls. */
(()=>{
'use strict';
const get=id=>document.getElementById(id);
const volume=document.body.dataset.volume,life=volume==='life',tech=volume==='tech';
const book=get('book'),story=get('story'),scene=get('scene'),chapterLabel=get('chapter');
const combined=get(life?'pairTools':'sharedScale'), resume=get(life?'resume':'resumeBook');
const stage=get(life?'view':'space');
const isPaired=()=>!combined.hidden;
const place=()=>String(life?Life.state().n:current.id);
const hero=life?'14':tech?'phone':'earth';
const trails={
size:'earth moon mercury mars venus neptune uranus saturn jupiter sun sirius arcturus betelgeuse system lightyear nebula milkyway andromeda group universe electron proton atom water dna virus bacterium cell hair pollen sand ladybug tennis basketball kid whale tower mountain island ceres',
tech:'phone processor die grainchip resistor bump pixel sensor via wire fin lattice silicon sim watch board wafer laptop server rack super center campus fast dish array cable lunar voyager cube gps webb station',
life:'14 28 29 30 27 26 25 23 21 24 22 19 8 5 3 4 2 1 6 7 9 10 11 12 13 16 17 18 20 15 31 32 33 34 35'
};
const route=trails[volume].split(' ');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const create=(tag,id,html='')=>{
 const node=document.createElement(tag);node.id=id;node.innerHTML=html;return node
};
const row=create('div','dotRow');
resume.before(row);row.append(resume,chapterLabel);
const close=create('button','dotBack','Dot wonders <span aria-hidden="true">×</span>');
close.setAttribute('aria-label','Back to the story');close.title='Back to the story';row.append(close);
const guide=create('button','dotGuide');
guide.setAttribute('aria-controls','thought');
const puppet=makeDot(guide);
const tap=create('span','tapDot','Tap Dot');
tap.setAttribute('aria-hidden','true');guide.append(tap);
const question=create('p','thought');question.setAttribute('aria-live','polite');
get('fact').after(question);
const read=create('button','hearDot','<i></i><span>Hear it</span>');
const onward=create('button','followDot','Follow Dot');
read.className='gold'; onward.className='glass';
get('compare').after(read,onward);
const audio=new Audio();audio.preload='none';
let asking=false,spoken=false,revision=0,met=false,lastId=null,drawRequest=0;
try {met=localStorage.getItem('dot.met.'+volume)==='1'} catch{}
const silenceBook=()=>life?Life.silence():stopSound();
const ear='<path d="M3 9h3l5-4.4Q12 4 12 5v14q0 1-1 .5L6 15H3Z M16 8q4 4 0 8 M19 5q7 7 0 14"/>';
function soundLabel(){
 read.firstElementChild.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+(spoken?'<rect x="5" y="5" width="14" height="14" fill="currentColor" rx="2"/>':ear)+'</svg>';
 read.lastElementChild.textContent=spoken?'Stop':'Hear it';
 read.setAttribute('aria-label',spoken?'Stop reading Dot’s question':'Hear it');
}
function hush(){
 revision++;audio.onended=audio.onerror=null;
 if(!spoken)return;
 spoken=false;audio.pause();Sound.duck(false);soundLabel()
}
read.onclick=()=>{
 if(spoken){hush();return}
 silenceBook();Sound.ambient();Sound.unlock();Sound.duck(true);
 spoken=true;soundLabel();const token=++revision;
 const finish=()=>{if(token===revision)hush()};
 audio.src='questions/'+place()+'.mp3';
 audio.onended=audio.onerror=finish;
 Sound.ambient();audio.play().catch(finish)
};
function measure(){
 if(life)Life.layout();else{titleSize();layout()}
}
function setMode(on,refit=true){
 asking=on;
 if(!on)hush();
 close.hidden=read.hidden=onward.hidden=question.hidden=!on;
 book.classList.toggle('asking',on);
 guide.setAttribute('aria-expanded',String(on));
 guide.setAttribute('aria-label',on?'Dot, back to the story':'Ask Dot about '+get('name').textContent);
 guide.title=on?'Back to the story':'Tap Dot';
 if(on)question.textContent=window.dotQuestions[place()];
 if(refit){measure();arrange()}
}
function noteVisit(){
 met=true;
 try{localStorage.setItem('dot.met.'+volume,'1')}catch{}
}
function nextId(){
 return route[(route.indexOf(place())+1)%route.length]
}
function takeStep(){
 const to=nextId();
 setMode(false,false);
 if(life)Life.goto(Number(to));else go(byID[to].i);
 arrange();
 guide.focus({preventScroll:true})
}
function ask(){
 noteVisit();
 if(asking){setMode(false);return}
 silenceBook();Sound.stop();Sound.cue('dot-chime',{volume:.53});
 setMode(true);
 if(!motion.matches){
   puppet.animate([{transform:'translateY(0)'},{transform:'translateY(-7px) rotate(-8deg)',offset:.45},{transform:'translateY(0)'}],{duration:500,easing:'ease-out'});
 }
 if(guide.matches(':focus-visible'))read.focus({preventScroll:true})
}
onward.onclick=takeStep;guide.onclick=ask;
close.onclick=()=>{setMode(false);guide.focus({preventScroll:true})};
function arrange(){
 const key=place(),i=route.indexOf(key),paired=isPaired();
 const target=paired?row:scene;
 const first=!lastId, oldParent=guide.parentNode;
 const before=oldParent&&target!==oldParent?guide.getBoundingClientRect():null;
 const hadFocus=document.activeElement===guide;
 book.classList.toggle('sideBySide',paired);
 if(target!==oldParent)target.prepend(guide);
 if(hadFocus)guide.focus({preventScroll:true});
 if(!paired){
  const s=scene.getBoundingClientRect(),r=stage.getBoundingClientRect();
  const phoneOpen=tech&&stage.classList.contains('openPhone');
  const opening=key===hero, ar=innerWidth/innerHeight;
  const stacked=life?getComputedStyle(scene).gridRowStart==='1':getComputedStyle(scene).position==='relative';
  const tiny=s.height<170;
  let width=Math.round(Math.max(53,Math.min(135,s.height*.225,s.width*(life||stacked ? .22 : .127))));
  const intro=opening&&!met&&!asking&&!tiny;
  const minX=stacked||life?4:Math.max(0,get('story').getBoundingClientRect().right-s.left)+2;
  let angle=23, left, top;
  const right=opening?phoneOpen:!!(i%2);
  if(life){
    if(opening){
      left=r.left-s.left+r.width*(stacked ? .32 : ar > 1.85 ? .23 : .20)-width*.68;
      top=r.top-s.top+r.height*(stacked ? .32 : .355)-width*.41;
      angle=26
    }else {
      left=right?s.width-width-4:4;
      top=r.top-s.top+Math.max(0,r.height*.07);
      angle=28
    }
  }else {
    left=r.left-s.left+r.width*(right?(phoneOpen?1.17:1.07):(tech&&opening ? .13 : -.045))-width*(right ? .33 : .68);
    top=r.top-s.top+r.height*(tech&&opening?(phoneOpen ? .04 : .092):.122)-width*.35;
    if(tech&&opening)angle=phoneOpen?39:42;
    else angle=right?35:28
  }
  const maxX=s.width-width-3;
  left=Math.min(maxX,Math.max(minX,left));
  top=Math.max(3,Math.min(s.height-(width*.71+(intro?24:6))-4,top));
  guide.style.cssText='--sprite:'+width+'px;left:'+left+'px;top:'+top+'px;--lean:'+angle+'deg;';
  guide.classList.toggle('lookLeft',right);
  tap.hidden=!intro;
 }else{
  guide.style.cssText='--lean:-6deg;';
  guide.classList.remove('lookLeft');
  tap.hidden=true
 }
 puppet.classList.toggle('wondering',asking||(!paired&&tech&&key==='phone')||(!life&&['sun','jupiter','universe','webb','voyager'].includes(key)));
 puppet.classList.toggle('quiet',!puppet.classList.contains('wondering')&&(life||i%3===1));
 guide.setAttribute('aria-label',asking?'Dot, back to the story':'Ask Dot about '+get('name').textContent);
 if(!motion.matches&&first){
   puppet.animate([{transform:'translate(-32px,8px) rotate(6deg)',opacity:0},{transform:'translate(0,0)',opacity:1}],{duration:720,easing:'ease-out'})
 }else if(!motion.matches&&before){
   const r=guide.getBoundingClientRect(),x=before.left+before.width*.5-r.left-r.width*.5,y=before.top+before.height*.5-r.top-r.height*.5;
   const k=before.width/r.width;
   if(k>0&&Number.isFinite(k))puppet.animate([
    {transform:'translate('+x+'px,'+y+'px) scale('+k+')',opacity:1},
    {transform:'translate('+x*.55+'px,'+(y*.55-22)+'px) scale('+Math.min(k,.72)+')',opacity:.6,offset:.46},
    {transform:'none',opacity:1}
   ],{duration:625,easing:'cubic-bezier(.3,.2,.25,1)'})
 }else if(lastId!==key&&!motion.matches&&paired){
    puppet.animate([{transform:'translateY(0)'},{transform:'translateY(-6px) rotate(-8deg)'},{transform:'translateY(0)'}],{duration:460})
 }
 lastId=key
}
function schedule(){
 if(!drawRequest)drawRequest=requestAnimationFrame(()=>{drawRequest=0;arrange()})
}
window.DotReader={change(){if(asking)setMode(false,false);schedule()}};
const modes=new MutationObserver(()=>{arrange();measure();schedule()});
modes.observe(combined,{attributes:true,attributeFilter:['hidden']});
if(tech)new MutationObserver(schedule).observe(stage,{attributes:true,attributeFilter:['class']});
const resizer=new ResizeObserver(schedule);resizer.observe(scene);resizer.observe(stage);
window.addEventListener('resize',schedule);
document.addEventListener('click',e=>{
 if(!asking||guide.contains(e.target)||[read,close,onward].some(el=>el.contains(e.target)))return;
 if(e.target.closest('button:is(#help,#browse,#all,#home,#tour,#rides,#launch,#predict,#visit,#resume,#resumeBook,#solo,#focusOne,#revealScale)'))setMode(false)
},true);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&asking&&!document.querySelector('dialog[open]')){
   e.preventDefault();close.click()
 }
},true);
new MutationObserver(()=>{if(asking&&document.querySelector('dialog[open]'))hush()}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
window.addEventListener('pagehide',hush);
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
soundLabel();setMode(false,false);arrange();measure();schedule()
})();
