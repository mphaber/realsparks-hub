/* A small paper puppet. The parts can look, blink and fly independently. */
(()=>{
const puppet = `<svg class="traveler" viewBox="0 0 146 103" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
<g class="d-float">
<g class="d-tilt">
<g class="d-ends"><path fill="#00565e" d="M88 79C48 86 42 29 7 45C44 12 63 68 88 71Z"/>
<path fill="#00918b" d="M87 81C56 90 38 47 13 68C41 23 67 78 87 74Z"/>
<path d="M84 77C48 78 45 25 6 44C40 9 61 65 88 73Z" fill="#0d8984"/>
<path fill="none" stroke="#41b7a9" stroke-width="1.6" d="M14 39Q32 28 55 54M25 57C46 47 52 72 77 75"/>
<path fill="none" stroke="#00646b" stroke-width="1.6" d="M32 55Q41 53 52 62M48 52L65 69"/></g>
<path d="M100 11C123 11 140 27 140 50C140 72 123 89 101 89C80 89 62 72 62 50C62 28 77 11 100 11Z" fill="#ffbd26" stroke="#d88825" stroke-width=".95"/>
<path d="M65 39C70 20 92 7 111 14Q72 17 65 49Z" fill="#ffda68"/>
<path fill="#ee9a1c" d="M63 51C63 91 117 104 136 66C112 88 78 80 63 51Z"/>
<g class="d-look" fill="#112138"><g class="d-eyes"><ellipse cx="99" cy="48" rx="3.7" ry="6"/><ellipse cx="126" cy="44.3" rx="3.5" ry="5.8"/></g>
<g fill="none" stroke="#1a2633" stroke-linecap="round" stroke-width="2.2"><path d="M90 36q2.4-6 8-6"/><path d="M121 28q5-2 8.5 3"/></g>
<path class="d-smile" d="M109 56q5 4 12-1q0 10-6 9q-4-.5-6-8Z"/>
<ellipse class="d-oh" cx="115" cy="60" rx="3.3" ry="4.2"/>
<path class="d-shy" d="M108 57q6 8 13-2" stroke="#182334" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<g fill="#db5222"><circle cx="84" cy="59" r="2.25"/><circle cx="90" cy="63.2" r="2"/><circle cx="91" cy="56.4" r="1.9"/></g></g>
<path d="M68 68Q90 91 128 76Q115 94 83 88L69 81Z" fill="#006569"/>
<path d="M69 69Q93 89 128 76Q114 89 82 84Z" fill="#1b9a91"/>
<path d="M76 67L82 75L93 74L87 83L90 93L79 89L70 95L70 84L62 77L73 76Z" stroke="#793f21" stroke-width="1.25" fill="#ffb829"/><path d="M76 68L79 82L91 75L82 75Z M70 94L79 82L72 84Z" fill="#ffe486"/>
</g></g></svg>`;
window.makeDot=(place,style='')=>{
 const figure=document.createElement('span');
 figure.className='paper-dot '+style;
 figure.innerHTML=puppet;
 place.append(figure);
 return figure
};
})();
