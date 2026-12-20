// Side-on air-show model. Gear pivots as a unit. No embedded bitmaps or external assets.
;(()=>{
  const ink='#16334a', deep='#203e54', blue='#395b74', shade='#567b91',
        soft='#7799a7', silver='#b3c9cc', mist='#d8e3dc', sunny='#fff0bf', gold='#ffca67';
  const p=(d,c=ink,w=0,s=ink)=>'<path d="'+d+'" fill="'+c+'"'+(w?' stroke-width="'+w+'" stroke="'+s+'"':'')+'/>';
  const l=(d,w=3,c=ink)=>p(d,'none',w,c);
  const circ=(x,y,r,c,w=0,s=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"'+(w?' stroke-width="'+w+'" stroke="'+s+'"':'')+'/>';
  const g=(x,y,scale,z,k='')=>'<g transform="translate('+x+' '+y+') scale('+scale+')"'+(k?' class="'+k+'"':'')+'>'+z+'</g>';
  const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const wheel=(x,y,r)=>g(x,y,r/26,g(0,0,1,
    circ(0,0,26,'#102539')+circ(0,0,19,blue)+circ(0,0,16,deep)+circ(0,0,12,mist)+
    circ(0,0,7,soft,2,blue)+circ(0,0,3,ink)+l('M-20 -10Q-14 -21 0 -22',2.6,silver)+
    rep(6,i=>circ(9*Math.cos(i*Math.PI/3),9*Math.sin(i*Math.PI/3),1.35,ink)),'spin'));
  const gear=g(0,0,1,
    l('M398 211L410 267M465 219L407 263M748 214L768 274M767 218L767 271',9.5)+
    l('M398 211L411 267M465 219L407 263M748 214L768 274M767 218L767 271',4.5,mist)+
    p('M366 214L400 214L412 259L387 255Z',silver,4)+p('M370 218L398 218L404 242L376 231Z',shade)+
    l('M400 234L409 233M760 244H772M767 256L777 266',5,ink)+circ(766,230,5,sunny,2)+
    wheel(410,269,26)+wheel(771,277,18),'gear');
  const tail=(x,y,k,paint)=>g(x,y,k,
    p('M21 156L0 18L6 5L82 5Q90 5 95 12L180 138L210 155Z',paint,5.5)+
    p('M9 51L87 39L149 125L23 145Z',shade)+p('M57 68L107 65L120 84L49 105L22 104L14 74Z',soft)+
    l('M7 22L96 22M20 129L57 121L43 34H8M74 25L147 131',2.8,blue)+
    p('M20 129L50 125L53 131L22 138Z',blue)+l('M5 12L85 12L167 129',4,sunny)+
    l('M2 20H31',3.5,mist)+p('M12 33H40L43 45H14Z',blue)+circ(88,16,3.2,gold));
  const exhaust=g(41,137,1,
    p('M2 5L68 0L102 8V55L58 63L1 59Z',blue,5)+
    p('M8 34L87 30V54L7 55Z',deep)+
    l('M5 14L73 10M10 22L81 19M10 46L76 45M9 52L68 52',2.5,soft)+
    l('M19 7L18 54M50 4L46 58M70 3L68 58',3.5,ink)+l('M26 5L56 3',3.5,sunny));
  const pilot=(x,y,k)=>g(x,y,k,p('M0 29L2 11H10L16 18L19 33Z',ink)+
    circ(14,10,9,silver,2.4)+p('M13 7L24 7L23 12L17 17L13 15Z',ink)+l('M9 5L15 4',2.5,sunny));
  window.fighter=(detail=false)=>{
    const glass=p('M560 113Q590 103 610 89Q644 66 701 71Q742 74 777 99L825 138L595 130Z','#123d54',6)+
      p('M585 108Q649 51 741 85Q764 94 792 119Q750 111 705 102Q632 94 585 108Z','#4891a2')+
      p('M603 101Q642 66 706 76L668 96L634 97Z','#90ced0')+
      p('M732 83Q767 95 793 119L770 113Z','#86d4d7')+
      pilot(637,87,1)+pilot(713,94,1)+
      l('M611 118Q628 100 627 82M695 72L707 90L710 123M749 90Q762 98 764 127',5,deep)+
      l('M608 97Q643 71 684 75M699 76Q746 77 778 106',4,sunny)+
      p('M630 118L664 78L673 77L647 117Z M714 121L744 90L750 92L725 122Z','#f7f3cd4f')+
      l('M584 116L798 133',6,ink);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 296" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round">'+
      gear+tail(98,4,.94,blue)+tail(44,0,1,soft)+exhaust+
      p('M91 145L186 118L361 113L473 115Q562 111 603 104L763 116L841 145L915 161L994 193Q999 198 985 200L875 207L746 217L529 218L377 226L274 218L210 206L108 195Z',soft,6)+
      p('M139 153L196 123L394 116L563 118L743 145L917 165L983 192L851 191L776 183L567 170Z',silver)+
      p('M220 127L368 123L465 129L507 145L375 142L352 150L207 146Z',soft)+
      p('M113 166Q259 188 460 189L611 167L796 192L973 198L554 214L368 222L295 215L106 194Z',shade)+
      p('M109 173L210 191L356 207L637 201L727 214L376 224L280 216L110 193Z',blue)+
      l('M141 135L190 120L355 117M370 117L467 119L563 114',4,sunny)+
      glass+
      p('M551 114L700 121L779 129L861 150L908 160L872 160L692 141L579 128Z',mist)+
      l('M551 114L722 123L791 132L890 155',3.7,sunny)+
      p('M849 146Q907 156 994 193Q999 198 985 200L854 208Q869 177 849 146Z',shade,4.5)+
      p('M854 150Q909 161 987 193L862 183Q861 165 854 150Z',silver)+
      p('M862 193L988 196L857 205Z',blue)+l('M860 151Q918 164 981 190',3,sunny)+
      l('M714 140L740 149L797 154L804 182L702 178L690 169M803 151L816 149M830 151Q840 179 831 204',2.4,shade)+
      p('M701 187L832 195L757 203L698 201Z',soft)+l('M743 207L810 202M754 180L792 183',2.5,deep)+
      p('M161 177L245 163L404 158L561 147L656 140L674 144L648 212L614 225L356 230L257 219L197 201Z',shade,5.5)+
      p('M192 184L320 168L621 151L597 177L395 194L277 193Z',soft)+
      p('M252 207L450 213L604 194L634 209L603 220L365 227Z',blue)+
      l('M278 212L373 224L591 213M324 206L361 217M474 168L463 211M570 170L551 201',2.1,deep)+
      p('M575 160L593 132L705 138L662 212L612 222Z',silver,5.1)+
      p('M600 142L689 145L653 201L618 208Z',ink,3)+
      p('M615 149L670 152L648 165L626 189Z',blue)+l('M599 136L701 141',4.7,sunny)+
      p('M627 205L658 199L666 184L656 209L619 217L614 205Z',shade)+
      p('M5 159L97 153L219 164L247 178L112 178L6 170Z',silver,5.5)+
      p('M8 166L200 170L229 175L126 175Z',blue)+l('M10 159L93 155L200 165',3,sunny)+
      p('M165 163L345 148L592 142L578 156L342 179L276 191L184 177Z',silver,5.2)+
      p('M180 167L541 150L337 168L237 174Z',mist)+
      p('M210 177L435 158L469 159L283 187Z',shade)+l('M200 162L362 149L584 143',3.5,sunny)+
      l('M261 170L290 184M333 162L351 175M397 157L412 166',2.1,shade)+
      l('M205 175L247 194L425 191L482 174L386 181L271 190',3,deep)+
      l('M530 129L551 128M265 136H276M774 197L793 197',3.5,mist)+
      rep(7,i=>l('M'+(507+i*7)+' 164l-2 10',3,deep))+
      circ(66,161,4,'#f04d37',1.8)+circ(835,179,3.5,sunny,1.4)+
      (detail?p('M718 62L722 78L738 82L722 86L718 102L714 86L698 82L714 78Z',sunny)+
        p('M957 167L959 174L967 177L959 179L957 187L955 179L947 177L955 174Z',mist):'')+
      '</svg>';
  };
})();
