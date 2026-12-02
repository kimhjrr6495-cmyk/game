'use strict';
/* ABYSS LANTERN — 카드·HUD 공용 SVG 아이콘 */
/* ============ 1b. 아이콘 (SVG — 카드·HUD 공용) ============ */
const ICON={};
(function(){const PI=Math.PI,TA=PI*2,r1=v=>Math.round(v*10)/10;
  const P=(d,o)=>'<path d="'+d+'" '+(o||'')+'/>',C=(x,y,r,o)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" '+(o||'')+'/>',E=(x,y,rx,ry,o)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" '+(o||'')+'/>';
  const G=(t,b)=>'<g transform="'+t+'">'+b+'</g>';
  const F='fill="currentColor" stroke="none"',SO='fill="currentColor" fill-opacity=".2"',DA='stroke-dasharray="4 5"',TH='stroke-width="2"',FA='opacity=".45"';
  const RAYS=(n,a,b,rot,o)=>{let d='';for(let i=0;i<n;i++){const t=(rot||0)+i*TA/n;d+='M'+r1(Math.cos(t)*a)+' '+r1(Math.sin(t)*a)+'L'+r1(Math.cos(t)*b)+' '+r1(Math.sin(t)*b);}return P(d,o);};
  const STAR=(n,a,b,rot,o)=>{let d='';for(let i=0;i<n*2;i++){const t=(rot===undefined?-PI/2:rot)+i*PI/n,r=i%2?b:a;d+=(i?'L':'M')+r1(Math.cos(t)*r)+' '+r1(Math.sin(t)*r);}return P(d+'Z',o);};
  const SPI=(r,tu,rot,o)=>{let d='';for(let i=0;i<=56;i++){const t=i/56,an=(rot||0)+t*tu*TA,rr=r*(0.08+0.92*t);d+=(i?'L':'M')+r1(Math.cos(an)*rr)+' '+r1(Math.sin(an)*rr);}return P(d,o);};
  const ZZ=(pts,o)=>P('M'+pts.map(p=>p[0]+' '+p[1]).join('L'),o);
  const FLAME='M0 34C-17 34-25 21-21 7C-18 -5-7 -11-5 -26C5 -17 7 -9 5 -1C11 -5 13 -11 13 -15C23 -5 24 8 20 18C16 29 8 34 0 34Z';
  const BOLT='M10 -38L-14 -2H2L-10 38L18 -6H2Z';
  const flame=(t,o)=>G(t,P(FLAME,SO)+P(FLAME,o||''));
  const bolt=(t,o)=>G(t,P(BOLT,SO)+P(BOLT,o||''));
  const RB=['#ff6b7d','#ffb86b','#ffe66b','#7dffb0','#6bd8ff','#a98bff'];
  const D={
    'stat:bright':C(0,0,13,SO)+C(0,0,13)+RAYS(8,21,34)+RAYS(8,24,29,PI/8,TH+' '+FA),
    'stat:wide':C(0,0,7,F)+C(0,0,19)+C(0,0,33,DA)+P('M25 -25L36 -36M36 -36H27M36 -36V-27M-25 25L-36 36M-36 36H-27M-36 36V27',TH),
    'stat:flash':STAR(4,36,7,-PI/2,SO)+STAR(4,36,7)+G('translate(24 -24)',STAR(4,11,3,-PI/2,F)),
    'stat:sear':flame('')+P('M0 26C-7 26-10 19-7 13C-5 9 0 7 0 1C6 7 8 13 6 19C5 24 3 26 0 26Z',F+' fill-opacity=".7"'),
    'stat:strobe':C(-24,0,9,FA)+C(-2,0,9,'opacity=".7"')+C(22,0,11,SO)+C(22,0,11)+P('M-42 -17H-30M-42 17H-30',TH),
    'stat:absorb':C(0,0,10,F)+[0,1,2,3].map(i=>{const t=PI/4+i*PI/2;return C(r1(Math.cos(t)*33),r1(Math.sin(t)*33),4.5,F);}).join('')+RAYS(4,16,25,PI/4,TH)+C(0,0,20,DA+' '+FA),
    'stat:amp':P('M-22 4L0 -18L22 4')+P('M-22 26L0 4L22 26')+C(0,0,40,DA+' '+FA),
    'stat:recharge':P('M26 -15A30 30 0 1 1 15 -26')+P('M15 -26L4 -27M15 -26L13 -15')+bolt('scale(.45)'),
    'stat:wick':P('M-10 -30A10 8 0 0 1 10 -30')+P('M-17 -24H17')+P('M-14 -24L-18 22H18L14 -24Z',SO)+P('M-14 -24L-18 22H18L14 -24Z')+P('M-21 28H21')+P('M0 13C-6 13-8 7-5 2C-3 -2 0 -4 0 -9C5 -3 7 1 5 7C4 11 2 13 0 13Z',F),
    'tech:chain':C(-18,8,7,F)+C(-18,8,17,TH)+C(14,-12,6,F)+C(14,-12,14,TH+' '+FA)+C(22,22,5,F)+P('M-11 3L8 -8M-12 13L17 20',DA+' '+TH),
    'tech:after':C(-8,5,17,SO)+C(-8,5,17)+C(11,-9,17,DA)+C(11,-9,4,F),
    'tech:fire':C(0,0,7,F)+E(0,0,33,19,DA+' '+TH)+C(31,-6,5,F)+C(-27,11,5,F)+C(6,19,4,F)+C(-12,-18,3.5,F),
    'tech:spark':P('M-36 30C-22 28-16 8-4 0',DA+' '+TH)+C(0,-2,6,F)+C(26,-24,10,TH)+P('M26 -38V-30M26 -18V-10M12 -24H20M32 -24H40',TH),
    'tech:spore':C(0,0,17,SO)+C(0,0,17)+C(-6,-4,3.5,F)+C(6,-3,3.5,F)+C(0,7,3.5,F)+C(-30,-18,3,F)+C(29,-22,3,F)+C(27,25,3,F)+C(-25,27,3,F),
    'tech:tow':SPI(36,1.1,0)+SPI(36,1.1,PI)+C(0,0,4,F),
    'tech:lens':P('M0 -32C12 -16 12 16 0 32C-12 16-12 -16 0 -32Z',SO)+P('M0 -32C12 -16 12 16 0 32C-12 16-12 -16 0 -32Z')+P('M-40 -16L30 0M-40 16L30 0M-40 0H30',TH)+C(32,0,4,F),
    'tech:depth':C(0,6,18,SO)+C(0,6,18)+P('M0 -12V-26M-7 -32L0 -25L7 -32')+P('M-28 6H-38M28 6H38M0 32V42',TH),
    'tech:beacon':C(0,0,6,F)+P('M4 -3L40 -17V17L4 3Z',SO)+P('M4 -3L40 -17M4 3L40 17')+P('M-12 -24A26 26 0 0 0 -12 24',DA+' '+TH),
    'tech:ember':flame('translate(0 8) scale(.7)')+C(-15,-26,3,F)+C(10,-32,2.5,F)+C(19,-17,2,F)+C(0,6,36,DA+' '+FA),
    'skill:flare':P('M32 -36L8 -10',DA+' '+TH)+C(0,0,11,F)+RAYS(8,17,27,PI/8)+C(0,0,36,TH+' '+FA),
    'skill:current':bolt(''),
    'skill:mael':SPI(38,2.2,0)+C(0,0,4,F),
    'skill:prism':P('M-40 -2H-8','stroke="#fff" '+TH)+P('M0 -26L24 16H-24Z',SO)+P('M0 -26L24 16H-24Z')+RB.map((c,i)=>P('M8 -2L44 '+(-16+i*6.4).toFixed(1),'stroke="'+c+'" stroke-width="2.4"')).join(''),
    'evo:flare:0':C(0,0,10,F)+RAYS(8,15,23,PI/8)+[0,1,2,3].map(i=>{const t=PI/4+i*PI/2,x=r1(Math.cos(t)*33),y=r1(Math.sin(t)*33);return C(x,y,6,SO)+C(x,y,6,TH);}).join(''),
    'evo:flare:1':E(0,24,38,10,SO)+E(0,24,38,10)+P('M-16 12C-20 6-12 2-16 -6M0 10C-4 4 4 0 0 -8M16 12C12 6 20 2 16 -6',TH)+C(0,-24,8,F)+RAYS(6,12,17,0,TH),
    'evo:flare:2':STAR(12,40,15,-PI/2,SO)+STAR(12,40,15)+C(0,0,8,F),
    'evo:flare:3':C(0,0,26,TH)+P('M0 -40V-30M0 30V40M-40 0H-30M30 0H40',TH)+C(0,0,9,F)+RAYS(8,13,19,PI/8),
    'evo:flare:4':P('M2 -38L-10 -10M32 -38L20 -10',DA+' '+TH)+C(-14,4,11,F)+C(16,4,11,SO)+C(16,4,11)+RAYS(6,16,22,0,TH+' '+FA),
    'evo:flare:5':[[-24,8,1],[8,-18,0.8],[24,22,0.9],[-4,30,0.7]].map(m=>P('M'+(m[0]+18)+' '+(m[1]-28)+'L'+m[0]+' '+m[1],TH+' '+FA)+C(m[0],m[1],r1(6*m[2]),F)+RAYS(6,r1(9*m[2]),r1(13*m[2]),0,TH)).join(''),
    'evo:current:0':bolt('translate(-6 0)')+P('M28 -32V-16M20 -24H36',TH),
    'evo:current:1':bolt('translate(-13 0) scale(.78)')+bolt('translate(15 0) scale(.78)','opacity=".5" '+DA),
    'evo:current:2':C(0,0,6,F)+C(0,0,28,DA+' '+TH)+bolt('translate(26 -14) scale(.42)'),
    'evo:current:3':C(0,0,14,SO)+C(0,0,14)+[0,1,2,3,4].map(i=>G('rotate('+(i*72-90)+')',ZZ([[19,0],[25,-6],[29,4],[38,-2]],TH))).join(''),
    'evo:current:4':P('M-24 -14H20V14H-24Z',SO)+P('M-24 -14H20V14H-24Z')+P('M20 -6H27V6H20')+bolt('translate(-2 0) scale(.36)'),
    'evo:current:5':ZZ([[-38,22],[-20,-12],[-2,14],[16,-18],[36,6]])+P('M-2 14L8 34',TH)+[[-38,22],[-20,-12],[-2,14],[16,-18],[36,6],[8,34]].map(p=>C(p[0],p[1],4,F)).join(''),
    'evo:mael:0':SPI(42,2.4,0)+C(0,0,4,F),
    'evo:mael:1':SPI(28,2,0)+C(0,0,4,F)+P('M-40 -40L-28 -28M40 -40L28 -28M-40 40L-28 28M40 40L28 28',TH)+P('M-28 -28H-36M-28 -28V-36M28 -28H36M28 -28V-36M-28 28H-36M-28 28V36M28 28H36M28 28V36',TH),
    'evo:mael:2':G('translate(-17 0)',SPI(19,1.8,0))+G('translate(17 0)',SPI(19,1.8,PI)),
    'evo:mael:3':G('translate(-8 8)',SPI(26,2,0))+P('M14 -12L30 -28',DA+' '+TH)+C(33,-31,5,F),
    'evo:mael:4':SPI(22,1.8,0)+P('M-34 0A34 34 0 1 1 0 34',TH)+P('M0 34L11 28M0 34L8 43',TH),
    'evo:mael:5':SPI(17,1.8,0)+C(0,0,27)+C(0,0,40,DA+' '+FA)+RAYS(12,31,38,0,TH),
    'evo:prism:0':P('M-44 34L-15 -34L15 34L44 -34')+C(-15,-34,4.5,F)+C(15,34,4.5,F)+P('M-46 -40H46M-46 40H46',TH+' '+FA),
    'evo:prism:1':P('M0 -34L29 -17V17L0 34L-29 17V-17Z',SO)+P('M0 -34L29 -17V17L0 34L-29 17V-17Z')+P('M0 -34V0L29 17M0 0L-29 17',TH)+P('M-44 0H-29M29 0H44',TH+' '+FA),
    'evo:prism:2':[0,1,2,3,4].map(i=>{const t=-PI/2+i*PI/8;return P('M0 0L'+r1(Math.cos(t)*42)+' '+r1(Math.sin(t)*42),'opacity="'+(0.25+i*0.18).toFixed(2)+'"');}).join('')+P('M-30 22A36 36 0 0 0 30 22',TH+' '+DA)+C(0,0,5,F),
    'evo:prism:3':P('M-42 14H42')+flame('translate(-22 -6) scale(.34)')+flame('translate(0 -10) scale(.42)')+flame('translate(22 -6) scale(.34)'),
    'evo:prism:4':P('M-12 6L2 -18L16 6L2 30Z',SO)+P('M-12 6L2 -18L16 6L2 30Z')+P('M14 0L44 -20',TH)+C(44,-20,3.5,F)+P('M-14 6L-42 22',TH+' '+FA),
    'evo:prism:5':[0,1,2,3,4,5].map(i=>{const t=PI*0.55+i*PI*0.18,x=r1(Math.cos(t)*42),y=r1(Math.sin(t)*42);return P('M'+x+' '+y+'L-6 0','stroke="'+RB[i]+'" stroke-width="2.4"');}).join('')+C(-6,0,7,F)+P('M2 0H46','stroke-width="9" opacity=".9"'),
    'fusion:current+flare':C(0,0,9,F)+RAYS(8,14,21,PI/8)+[0,1,2].map(i=>G('rotate('+(i*120-90)+')',ZZ([[24,0],[30,-6],[34,4],[42,-2]],TH))).join(''),
    'fusion:flare+mael':SPI(26,2,0)+RAYS(12,32,42,0,TH)+C(0,0,4,F),
    'fusion:flare+prism':C(0,0,13,SO)+C(0,0,13)+RAYS(6,18,42,0)+C(0,0,5,F),
    'fusion:current+mael':SPI(32,1.6,0)+bolt('scale(.5)'),
    'fusion:current+prism':P('M-40 -20H40M-40 0H40M-40 20H40M-20 -40V40M0 -40V40M20 -40V40',TH)+C(0,0,5,F),
    'fusion:mael+prism':C(0,0,14,F)+C(0,0,26)+P('M-44 -18L44 18',TH)+P('M-18 44L18 -44',TH+' '+FA),
    'relic:heart':P('M0 30C-30 10-36 -8-26 -20C-18 -30-4 -26 0 -14C4 -26 18 -30 26 -20C36 -8 30 10 0 30Z',SO)+P('M0 30C-30 10-36 -8-26 -20C-18 -30-4 -26 0 -14C4 -26 18 -30 26 -20C36 -8 30 10 0 30Z')+C(0,-2,4,F),
    'relic:twin':C(-18,-10,9,F)+C(18,10,9,SO)+C(18,10,9)+P('M-8 -4L8 4',DA+' '+TH)+C(-18,-10,17,TH+' '+FA)+C(18,10,17,TH+' '+FA),
    'relic:hungry':C(0,0,11,F)+STAR(10,36,22,-PI/2),
    'relic:glass':P('M-6 -38L22 -10L8 36L-22 10Z',SO)+P('M-6 -38L22 -10L8 36L-22 10Z')+P('M2 -22L-4 -2L8 8L0 26',TH),
    'relic:chrono':P('M-18 -32H18M-18 32H18')+P('M-14 -32C-14 -12 0 -6 0 0C0 6 -14 12 -14 32M14 -32C14 -12 0 -6 0 0C0 6 14 12 14 32')+P('M-8 26H8L0 14Z',F)+P('M-6 -22H6L0 -12Z',F+' '+FA),
    'relic:gill':P('M-32 0C-18 -20 12 -20 24 0C12 20 -18 20 -32 0Z',SO)+P('M-32 0C-18 -20 12 -20 24 0C12 20 -18 20 -32 0Z')+P('M24 0L40 -12V12Z')+P('M-8 -10Q-2 0 -8 10M2 -12Q8 0 2 12',TH)+C(-21,-3,2.5,F),
    'relic:echo':P('M0 28L-32 -8C-24 -30 24 -30 32 -8Z',SO)+P('M0 28L-32 -8C-24 -30 24 -30 32 -8Z')+P('M0 28L-18 -22M0 28L0 -26M0 28L18 -22',TH)+P('M-14 38H14',TH+' '+FA),
    'relic:star':G('translate(14 -12)',STAR(5,18,7,-PI/2,SO)+STAR(5,18,7))+P('M0 2L-36 32M6 8L-24 38',TH+' '+FA),
    'relic:eye':P('M-38 0C-20 -24 20 -24 38 0C20 24 -20 24 -38 0Z',SO)+P('M-38 0C-20 -24 20 -24 38 0C20 24 -20 24 -38 0Z')+C(0,0,10)+C(0,0,4,F),
    'relic:over':P('M-10 -36L10 -26L-10 -16L10 -6L-10 4L10 14L-10 24')+G('translate(0 34)',STAR(4,10,3,-PI/2,F)),
    'relic:ward':P('M0 38V6M0 6L-16 -12M-16 -12V-30M-16 -12L-28 -20M0 6L16 -8M16 -8V-28M16 -8L28 -14M0 18L-12 8')+C(-16,-30,3.5,F)+C(-28,-20,3,F)+C(16,-28,3.5,F)+C(28,-14,3,F)+C(-12,8,3,F),
    'curse:pact':P('M0 -36C10 -18 22 -4 22 10A22 22 0 0 1 -22 10C-22 -4 -10 -18 0 -36Z',SO)+P('M0 -36C10 -18 22 -4 22 10A22 22 0 0 1 -22 10C-22 -4 -10 -18 0 -36Z')+P('M-8 12H8M0 4V22',TH),
    'curse:greed':E(0,22,22,7)+E(0,12,22,7)+E(0,2,22,7)+E(0,-8,22,7,SO)+E(0,-8,22,7)+G('translate(26 -28)',STAR(4,10,3,-PI/2,F)),
    'curse:frenzy':P('M-36 10C-22 -30 -8 30 4 -10S26 -24 36 8')+P('M-32 -22L-22 -32M26 32L36 22',TH),
    'curse:dark':P('M-38 0C-20 22 20 22 38 0')+P('M-24 12L-30 22M0 17V28M24 12L30 22',TH)+P('M-32 -24L32 24'),
    'curse:pred':P('M-32 -24L-10 -30L10 -24L32 -30V24L10 30L-10 24L-32 30Z',SO)+P('M-32 -24L-10 -30L10 -24L32 -30V24L10 30L-10 24L-32 30Z')+P('M-10 -30V24M10 -24V30',TH+' '+FA)+P('M-24 14C-14 2 -4 18 12 2',DA+' '+TH)+P('M14 -8L24 2M24 -8L14 2',TH)
  };
  for(const k in D)ICON[k]=D[k];
})();
function icon(k,cls){const b=ICON[k];if(!b)return'';return'<svg class="'+(cls||'icon')+'" viewBox="-50 -50 100 100" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+b+'</svg>';}
/* ---- 0단계: 심해·하늘·우주 테마로 바뀐 아이콘과 새 심해 스킬(음파·아귀의 덫) 아이콘 ---- */
(function(){const PI=Math.PI,r1=v=>Math.round(v*10)/10;
  const P=(d,o)=>'<path d="'+d+'" '+(o||'')+'/>',C=(x,y,r,o)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" '+(o||'')+'/>',E=(x,y,rx,ry,o)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" '+(o||'')+'/>';
  const G=(t,b)=>'<g transform="'+t+'">'+b+'</g>';
  const F='fill="currentColor" stroke="none"',SO='fill="currentColor" fill-opacity=".2"',DA='stroke-dasharray="4 5"',TH='stroke-width="2"',FA='opacity=".45"',HOLE='fill="#02060e" stroke-width="2.6"';
  const arcs=(n,r0,dr,a,o)=>{let d='';for(let i=0;i<n;i++){const r=r0+dr*i,x=r1(Math.cos(a)*r),y=r1(Math.sin(a)*r);d+=P('M'+x+' '+(-y)+'A'+r+' '+r+' 0 0 1 '+x+' '+y,o);}return d;};
  const EEL='M-40 12C-30 -6 -18 24 -6 6S16 -14 28 -4';
  const eel=(t,o)=>G(t,P(EEL,'stroke-width="5" opacity=".35"')+P(EEL,o||'')+C(32,-5,5.5,SO)+C(32,-5,5.5)+C(34,-7,1.4,F));
  const bh=(t,s)=>G(t,E(0,0,40,10,'transform="rotate(-12)" '+SO)+E(0,0,40,10,'transform="rotate(-12)"')+C(0,0,12,HOLE)+P('M-40 0A40 10 0 0 0 40 0','transform="rotate(-12)" stroke-width="3.6"')+P('M-17 -5A18 17 0 0 1 17 -5',TH+' '+FA));
  const bulb=(x,y,r)=>C(x,y,r,SO)+C(x,y,r)+C(x,y,r*0.35,F);
  const JAW='M-34 -6C-20 -24 20 -24 34 -6M-34 6C-20 24 20 24 34 6';
  const teeth=(n,w,y,dir)=>{let d='M'+(-w)+' '+y;for(let i=0;i<n;i++){const x0=-w+2*w*i/n,x1=-w+2*w*(i+0.5)/n,x2=-w+2*w*(i+1)/n;d+='L'+r1(x1)+' '+(y+dir*9)+'L'+r1(x2)+' '+y;}return P(d,TH);};
  const WHALE='M-40 4C-30 -14 6 -20 24 -8C30 -4 34 0 36 2L46 -8L44 6L48 16L36 8C24 18 -8 22 -28 14C-36 12 -40 8 -40 4Z';
  Object.assign(ICON,{
    'skill:current':eel('')+P('M-20 -24L-14 -16L-20 -12L-12 -4',TH+' '+FA)+P('M8 22L14 14L8 10L16 2',TH+' '+FA),
    'skill:mael':bh(''),
    'evo:mael:0':G('scale(1.12)',E(0,0,40,12,'transform="rotate(-12)" '+SO)+E(0,0,32,8,'transform="rotate(-12)"')+E(0,0,42,12,'transform="rotate(-12)" '+TH))+C(0,0,12,HOLE)+P('M-45 0A45 12 0 0 0 45 0','transform="rotate(-12)" stroke-width="3.6"'),
    'evo:flare:5':P('M-46 32H46',TH)+[[-24,-14],[0,-34],[24,-6]].map(q=>P('M'+(q[0]-5)+' 32L'+(q[0]-3)+' '+q[1]+'M'+(q[0]+5)+' 32L'+(q[0]+3)+' '+q[1],TH)+P('M'+q[0]+' 30V'+(q[1]-4),'stroke-width="1.4" '+FA)+C(q[0]+r1((q[1]%3)*2),q[1]-10,3)+C(q[0]-4,q[1]-20,2,F)).join(''),
    'evo:prism:1':[0,1,2].map(i=>G('rotate('+(i*60)+')',P('M0 -38V38M0 -26L-8 -34M0 -26L8 -34M0 26L-8 34M0 26L8 34'))).join('')+C(0,0,6,SO)+C(0,0,6),
    'skill:sonar':C(0,0,5,F)+C(0,0,15)+C(0,0,27,TH)+C(0,0,40,DA+' '+FA)+P('M26 -26L32 -20L26 -14L20 -20Z',F),
    'evo:sonar:0':C(-30,0,5,F)+G('translate(-30 0)',arcs(3,16,12,PI/4,''))+P('M30 -14L22 -6M30 14L22 6',TH)+P('M22 -6L22 -14M22 -6L30 -6M22 6L22 14M22 6L30 6',TH),
    'evo:sonar:1':C(0,0,22)+C(0,0,10,TH)+P('M0 -40V-28M0 28V40M-40 0H-28M28 0H40',TH)+C(0,0,3,F),
    'evo:sonar:2':G('translate(-14 4) scale(.72)',P(WHALE,SO)+P(WHALE))+G('translate(14 -6)',arcs(3,12,9,PI/3.2,TH)),
    'evo:sonar:3':C(-26,18,7,SO)+C(-26,18,7)+C(4,-6,7,SO)+C(4,-6,7)+C(30,20,7,SO)+C(30,20,7)+P('M-20 12L-2 -1M10 0L24 14',DA+' '+TH)+C(4,-6,16,TH+' '+FA),
    'evo:sonar:4':P('M-38 -30H38V30H-38Z',SO)+P('M-38 -30H38V30H-38Z')+P('M-38 -10H38M-38 10H38M-13 -30V30M13 -30V30',TH+' '+FA)+C(-24,-20,3,F)+C(4,-2,3,F)+C(24,20,3,F)+C(-4,18,3,F),
    'evo:sonar:5':P(WHALE,SO)+P(WHALE)+C(18,-4,2,F)+P('M-44 30C-30 24 -16 34 0 28S28 22 44 30',TH+' '+FA),
    'skill:lure':P('M-34 38C-34 4 -12 -24 16 -22',TH)+bulb(20,-22,9)+P('M20 -40V-35M20 -9V-4M2 -22H7M33 -22H38',TH+' '+FA),
    'evo:lure:0':P('M-34 38C-34 8 -14 -14 8 -14',TH)+bulb(12,-14,14)+C(12,-14,30,DA+' '+FA),
    'evo:lure:1':P(JAW)+teeth(6,26,-12,1)+teeth(6,26,12,-1)+C(0,0,4,F),
    'evo:lure:2':bulb(-24,10,9)+bulb(24,-14,9)+P('M-14 6L12 -8',DA+' '+TH)+P('M12 -8L4 -9M12 -8L8 -1',TH),
    'evo:lure:3':P('M-16 -36C-16 -10 -6 6 4 16C2 0 -2 -20 -2 -36',SO)+P('M-16 -36C-16 -10 -6 6 4 16C2 0 -2 -20 -2 -36')+P('M18 6C26 18 26 28 18 32C10 28 10 18 18 6Z',F),
    'evo:lure:4':bulb(0,-4,9)+bulb(-26,18,5.5)+bulb(26,18,5.5)+bulb(0,-32,5.5)+P('M0 5V12M-8 2L-20 14M8 2L20 14M0 -13V-25',TH+' '+FA),
    'evo:lure:5':P('M-44 34C-40 -10 -20 -30 0 -30S40 -10 44 34',SO)+P('M-44 34C-40 -10 -20 -30 0 -30S40 -10 44 34')+P('M-36 10L-28 20L-22 4L-14 16L-6 0L2 14L10 0L18 16L26 4L32 20L38 10',TH)+bulb(0,-40,4)
  });
})();
/* ---- 1단계: 숲 묶음 (덩굴 채찍 · 씨앗 심기 · 도깨비불 · 숲 패시브 · 유물 · 저주) ---- */
(function(){const PI=Math.PI,TA=PI*2,r1=v=>Math.round(v*10)/10;
  const P=(d,o)=>'<path d="'+d+'" '+(o||'')+'/>',C=(x,y,r,o)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" '+(o||'')+'/>',E=(x,y,rx,ry,o)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" '+(o||'')+'/>';
  const G=(t,b)=>'<g transform="'+t+'">'+b+'</g>';
  const F='fill="currentColor" stroke="none"',SO='fill="currentColor" fill-opacity=".2"',DA='stroke-dasharray="4 5"',TH='stroke-width="2"',FA='opacity=".45"';
  const leaf=(x,y,a,s)=>G('translate('+x+' '+y+') rotate('+a+') scale('+(s||1)+')',P('M0 0C4 -6 12 -6 16 0C12 6 4 6 0 0Z',SO)+P('M0 0C4 -6 12 -6 16 0C12 6 4 6 0 0Z',TH));
  const flower=(x,y,r,n)=>{let d='';for(let i=0;i<(n||5);i++){const a=i*TA/(n||5);d+=E(r1(x+Math.cos(a)*r*0.6),r1(y+Math.sin(a)*r*0.6),r1(r*0.55),r1(r*0.3),'transform="rotate('+r1(a*180/PI)+' '+r1(x+Math.cos(a)*r*0.6)+' '+r1(y+Math.sin(a)*r*0.6)+')" '+SO)+E(r1(x+Math.cos(a)*r*0.6),r1(y+Math.sin(a)*r*0.6),r1(r*0.55),r1(r*0.3),'transform="rotate('+r1(a*180/PI)+' '+r1(x+Math.cos(a)*r*0.6)+' '+r1(y+Math.sin(a)*r*0.6)+')" '+TH);}return d+C(x,y,r*0.22,F);};
  const VINE='M-38 34C-24 20 -30 2 -12 -4S6 -26 30 -34';
  const vine=o=>P(VINE,'stroke-width="5" opacity=".3"')+P(VINE,o||'')+leaf(-26,18,-70,0.9)+leaf(-6,-8,200,0.9)+leaf(12,-24,-60,0.8);
  const SPROUT='M0 34V-4';
  const sprout=(t,s)=>G(t,P(SPROUT)+leaf(0,4,-140,1.2*(s||1))+leaf(0,0,-40,1.2*(s||1)));
  const WISP='M0 -34C10 -20 18 -8 14 6A14 14 0 0 1 -14 6C-18 -8 -6 -14 0 -34Z';
  const wisp=(t,s)=>G(t+' scale('+(s||1)+')',P(WISP,SO)+P(WISP)+C(0,4,5,F));
  const cage='M-20 30Q-24 -10 0 -28Q24 -10 20 30M-8 30Q-10 -6 0 -28M8 30Q10 -6 0 -28';
  Object.assign(ICON,{
    'skill:vine':vine(''),
    'evo:vine:0':vine('')+P('M-30 6L-38 2M-2 -14L0 -22M18 -26L24 -18M-20 26L-14 32',TH),
    'evo:vine:1':P('M-42 26H42',TH+' '+FA)+P('M-36 26L-30 10L-24 26L-16 6L-8 26L0 12L8 26L16 4L24 26L32 12L38 26',SO)+P('M-36 26L-30 10L-24 26L-16 6L-8 26L0 12L8 26L16 4L24 26L32 12L38 26'),
    'evo:vine:2':C(0,0,9,SO)+C(0,0,9)+[0,1,2,3,4,5,6,7].map(i=>{const a=i*TA/8;return P('M'+r1(Math.cos(a)*12)+' '+r1(Math.sin(a)*12)+'Q'+r1(Math.cos(a+0.4)*26)+' '+r1(Math.sin(a+0.4)*26)+' '+r1(Math.cos(a+0.1)*38)+' '+r1(Math.sin(a+0.1)*38),TH);}).join(''),
    'evo:vine:3':C(0,6,14,SO)+C(0,6,14)+P('M-26 -30C-10 -30 -8 -16 0 -8C8 -16 10 -30 26 -30',TH)+G('translate(0 -36)',flower(0,0,8))+P('M-14 6H14M0 -8V20',TH+' '+FA),
    'evo:vine:4':flower(0,-6,22,6)+P('M0 14V38',TH)+leaf(0,26,-150,1)+leaf(0,30,-30,1),
    'evo:vine:5':P('M0 -6V-38M0 -6L-30 30M0 -6L30 30M0 -6L-40 4M0 -6L40 6M-30 30L-40 38M30 30L42 36',TH)+C(0,-6,7,F)+[[0,-38],[-40,4],[40,6],[-40,38],[42,36]].map(q=>C(q[0],q[1],4,SO)+C(q[0],q[1],4,TH)).join(''),
    'skill:seed':E(0,22,24,6,SO)+E(0,22,24,6,TH+' '+FA)+sprout('translate(0 -10)')+E(0,24,6,4,F),
    'evo:seed:0':E(0,30,30,6,SO)+sprout('translate(-14 -2)',0.8)+sprout('translate(14 -10)',1)+P('M-34 30H34',TH),
    'evo:seed:1':flower(-8,10,16)+P('M-8 26V40',TH)+P('M6 0L36 -30',TH)+C(36,-30,4,F)+P('M30 -38L42 -22',TH+' '+FA),
    'evo:seed:2':sprout('translate(-24 -2) scale(.7)')+sprout('translate(0 -10) scale(.85)')+sprout('translate(24 -2) scale(.7)')+C(0,4,34,DA+' '+FA),
    'evo:seed:3':flower(0,-4,26,6)+E(0,-4,5,3,F)+P('M-12 26C-6 20 6 20 12 26',TH+' '+FA)+P('M24 30H34L24 40H34',TH),
    'evo:seed:4':C(0,0,10,SO)+C(0,0,10)+[0,1,2].map(i=>{const a=-PI/2+i*TA/3;return sprout('translate('+r1(Math.cos(a)*28)+' '+r1(Math.sin(a)*28-6)+') scale(.45)');}).join('')+P('M-6 -6L-16 -16M6 -6L16 -16M0 10V18',TH),
    'evo:seed:5':P('M-10 40C-6 20 -8 4 -4 -6M10 40C6 20 8 4 4 -6',TH)+C(0,-20,22,SO)+C(0,-20,22)+C(-18,-6,12,SO)+C(20,-8,12,SO)+P('M-22 40H22',TH)+C(-6,-24,2.4,F)+C(8,-14,2.4,F)+C(4,-30,2.4,F),
    'skill:wisp':wisp('translate(0 2)')+P('M-28 30C-20 22 -12 28 -6 22M14 34C20 26 28 30 34 24',TH+' '+FA),
    'evo:wisp:0':wisp('translate(-22 6)',0.6)+wisp('translate(0 -8)',0.75)+wisp('translate(22 8)',0.6)+wisp('translate(-6 24)',0.45)+wisp('translate(14 -30)',0.45),
    'evo:wisp:1':C(-20,14,10,SO)+C(-20,14,10)+P('M-12 6C0 -10 10 -14 22 -16',DA+' '+TH)+wisp('translate(24 -18)',0.55),
    'evo:wisp:2':C(0,10,12,SO)+C(0,10,12)+C(-4,8,2,F)+C(4,8,2,F)+wisp('translate(0 -26)',0.5)+P('M-30 10A30 18 0 0 0 30 10',DA+' '+FA),
    'evo:wisp:3':C(0,0,16,SO)+C(0,0,16)+C(0,0,7,F)+P('M0 -30V-22M0 22V30M-30 0H-22M22 0H30',TH+' '+FA),
    'evo:wisp:4':wisp('translate(-22 14)',0.55)+P('M-10 4L14 -14',DA+' '+TH)+wisp('translate(22 -16)',0.55)+C(-22,14,20,TH+' '+FA),
    'evo:wisp:5':[0,1,2,3,4,5].map(i=>wisp('translate('+(-40+i*16)+' '+r1(Math.sin(i*1.1)*10)+')',0.35)).join('')+P('M-44 22C-20 12 20 32 44 22',TH+' '+FA),
    'tech:rooted':C(0,-14,9,SO)+C(0,-14,9)+P('M0 -5V12M0 12L-18 30M0 12L18 30M0 12V36M-18 30L-30 32M18 30L30 34',TH),
    'tech:thorn':C(0,0,14,SO)+C(0,0,14)+[0,1,2,3,4,5,6,7].map(i=>{const a=i*TA/8;return P('M'+r1(Math.cos(a)*16)+' '+r1(Math.sin(a)*16)+'L'+r1(Math.cos(a)*36)+' '+r1(Math.sin(a)*36)+'L'+r1(Math.cos(a+0.2)*18)+' '+r1(Math.sin(a+0.2)*18),TH);}).join(''),
    'tech:bloom':flower(0,-6,26)+P('M-10 30C-4 24 4 24 10 30M0 24V36',TH+' '+FA),
    'tech:hunt':P('M-30 30L30 -30',TH)+P('M30 -30L18 -28M30 -30L28 -18')+P('M-30 30L-36 22M-30 30L-22 36M-26 26L-32 18M-26 26L-18 32',TH)+C(-6,-14,10,DA+' '+FA)+C(14,10,10,DA+' '+FA),
    'relic:wseed':E(0,4,16,22,SO)+E(0,4,16,22)+P('M0 -18C-6 -4 -6 12 0 26',TH)+P('M0 -18V-34',TH)+leaf(0,-30,-150,0.8)+leaf(0,-32,-30,0.8),
    'relic:hat':P('M-34 20C-30 4 -20 -22 0 -28C20 -22 30 4 34 20Z',SO)+P('M-34 20C-30 4 -20 -22 0 -28C20 -22 30 4 34 20Z')+P('M-40 20H40',TH)+P('M-20 -4H20',TH+' '+FA)+C(0,-34,4,F),
    'relic:horn':P('M-36 -6C-20 -6 0 -2 18 -18L30 -30L36 -2C24 2 12 22 -36 10Z',SO)+P('M-36 -6C-20 -6 0 -2 18 -18L30 -30L36 -2C24 2 12 22 -36 10Z')+P('M-36 -6V10',TH)+P('M-10 -4V12M4 -8V14',TH+' '+FA),
    'curse:briar':P(cage,TH+' '+FA)+P('M-34 -10C-14 -18 14 -2 34 -10M-34 12C-14 4 14 20 34 12')+P('M-24 -15L-28 -24M-6 -12L-4 -22M14 -8L18 -16M-20 7L-24 -2M2 10L4 0M22 12L26 4',TH)
  });
})();
/* 하늘 묶음 아이콘 — 회오리 · 낙뢰 구름 · 패시브 · 유물 · 저주 */
(function(){const PI=Math.PI,TA=PI*2,r1=v=>Math.round(v*10)/10;
  const P=(d,o)=>'<path d="'+d+'" '+(o||'')+'/>',C=(x,y,r,o)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" '+(o||'')+'/>',E=(x,y,rx,ry,o)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" '+(o||'')+'/>';
  const G=(t,b)=>'<g transform="'+t+'">'+b+'</g>';
  const F='fill="currentColor" stroke="none"',SO='fill="currentColor" fill-opacity=".2"',DA='stroke-dasharray="4 5"',TH='stroke-width="2"',FA='opacity=".45"';
  const BOLT='M10 -38L-14 -2H2L-10 38L18 -6H2Z',bolt=(t,o)=>G(t,P(BOLT,SO)+P(BOLT,o||''));
  const TB='M-30 -30C-20 -20 -12 10 -2 34C6 10 18 -18 30 -30Z',TR='M-30 -30C-30 -23 30 -23 30 -30M-23 -15C-23 -9 21 -9 21 -15M-15 0C-15 5 13 5 13 0M-8 14C-8 17 7 17 7 14M-3 26C-3 28 3 28 3 26';
  const torn=(t,o)=>G(t,P(TB,SO)+P(TR,o||'')+P('M-30 -30C-30 -37 30 -37 30 -30',TH+' '+FA));
  const CL='M-26 8C-36 8 -38 -6 -28 -9C-28 -22 -12 -24 -8 -16C-4 -28 18 -28 18 -12C30 -14 34 4 22 8Z',cloud=(t,o)=>G(t,P(CL,SO)+P(CL,o||''));
  const FT='M0 -34C14 -22 14 10 0 30C-14 10 -14 -22 0 -34Z',feather=(t)=>G(t,P(FT,SO)+P(FT)+P('M0 -26V40M0 -12L8 -18M0 -2L-8 -8M0 8L8 2M0 18L-7 12',TH));
  const spiral=(R,tu,rot,o)=>{let d='';for(let i=0;i<=56;i++){const t=i/56,an=(rot||0)+t*tu*TA,rr=R*(0.1+0.9*t);d+=(i?'L':'M')+r1(Math.cos(an)*rr)+' '+r1(Math.sin(an)*rr*0.9);}return P(d,o);};
  const RB=['#ff6b7d','#ffb86b','#ffe66b','#7dffb0','#6bd8ff','#a98bff'];
  Object.assign(ICON,{
    'skill:tornado':torn('translate(0 -2)')+E(0,34,22,5,DA+' '+FA),
    'evo:tornado:0':torn('translate(6 0) scale(1.1)')+P('M-44 -10H-28M-46 4H-24M-42 18H-26',TH),
    'evo:tornado:1':torn('translate(-18 4) scale(.62)')+torn('translate(18 -4) scale(.62)')+E(-18,26,12,3,FA)+E(18,18,12,3,FA),
    'evo:tornado:2':torn('translate(-14 0) scale(.75)')+P('M24 -32V0M24 -32L16 -22M24 -32L32 -22',TH)+C(24,16,7,SO)+C(24,16,7)+P('M12 32H36M16 28L12 34M32 28L36 34',TH+' '+FA),
    'evo:tornado:3':torn('translate(-6 4) scale(.85)')+bolt('translate(20 -12) scale(.5)',F),
    'evo:tornado:4':C(0,0,6,F)+C(0,0,30,DA)+torn('translate(26 -14) scale(.42)')+P('M-26 -16A30 30 0 0 1 -8 -29',TH+' '+FA),
    'evo:tornado:5':C(0,0,40,SO)+spiral(40,1.6,0,TH)+spiral(40,1.6,PI,TH+' '+FA)+bolt('translate(-18 16) scale(.32)',F)+C(14,-16,3,F)+C(-6,-28,2.5,F),
    'skill:storm':cloud('translate(0 -10)')+bolt('translate(0 22) scale(.42)',F)+E(0,40,16,3,FA),
    'evo:storm:0':cloud('translate(0 -10) scale(1.15)','fill="currentColor" fill-opacity=".45"')+P('M-20 12L-24 24M-6 12L-10 26M8 12L4 24M22 12L18 26',TH+' '+FA),
    'evo:storm:1':cloud('translate(0 -18) scale(.8)')+P('M0 -6L-6 8L4 12L-2 26',TH)+P('M-2 26L-22 36M-2 26L18 38',TH)+C(-22,36,3,F)+C(18,38,3,F),
    'evo:storm:2':cloud('translate(0 -14) scale(.8)')+C(0,24,8,F)+C(0,24,18,TH)+C(0,24,28,DA+' '+FA),
    'evo:storm:3':P('M0 40V-4M-8 40H8M0 -4L-5 4H5Z',TH)+cloud('translate(-6 -26) scale(.6)')+P('M-6 -16L-12 -8L-2 -6L-6 2',TH)+C(0,-4,8,DA+' '+FA),
    'evo:storm:4':P('M-36 -20C-36 -34 36 -34 36 -20C20 -18 14 -10 14 2C26 4 30 18 18 20H-18C-30 18 -26 4 -14 2C-14 -10 -20 -18 -36 -20Z',SO)+P('M-36 -20C-36 -34 36 -34 36 -20C20 -18 14 -10 14 2C26 4 30 18 18 20H-18C-30 18 -26 4 -14 2C-14 -10 -20 -18 -36 -20Z')+P('M-6 24L-10 34M6 24L2 36',TH),
    'evo:storm:5':cloud('translate(-24 -16) scale(.45)')+cloud('translate(2 -24) scale(.45)')+cloud('translate(26 -10) scale(.45)')+P('M-24 -8L-28 6M2 -16L-2 0M26 -2L22 12',TH)+P('M-44 30C-24 20 0 36 20 26C30 22 38 24 44 28',DA+' '+FA),
    'tech:tail':P('M-14 -22L14 0L-2 2L6 20L0 22L-8 4L-18 12Z',SO)+P('M-14 -22L14 0L-2 2L6 20L0 22L-8 4L-18 12Z')+P('M-42 -14H-26M-44 0H-28M-40 14H-26',TH)+P('M22 -30C30 -24 34 -16 34 -6',TH+' '+FA),
    'tech:static':C(0,0,9,F)+C(0,0,20,DA)+P('M20 -6L28 -14L30 -4L40 -10M-20 6L-28 14L-30 4L-40 10M6 20L14 28L4 30L10 40M-6 -20L-14 -28L-4 -30L-10 -40',TH),
    'tech:feather':feather('rotate(24)'),
    'tech:refract':P('M0 -30L26 16H-26Z',SO)+P('M0 -30L26 16H-26Z')+P('M-44 -4L-10 -4',TH)+RB.map((c,i)=>P('M10 -2L44 '+(-22+i*9),'stroke="'+c+'" stroke-width="2"')).join(''),
    'relic:veil':C(0,0,7,F)+[0,1,2,3,4,5,6,7].map(i=>{const a=i*TA/8;return C(r1(Math.cos(a)*26),r1(Math.sin(a)*22),9,SO)+C(r1(Math.cos(a)*26),r1(Math.sin(a)*22),9,FA);}).join('')+C(0,0,14,DA),
    'relic:egg':E(0,4,20,26,SO)+E(0,4,20,26)+P('M4 -12L-6 2H2L-4 16',TH)+P('M-20 -2L-12 -8L-4 -2L4 -8L12 -2L20 -8',TH+' '+FA),
    'relic:shard':P('M0 -36L18 -6L6 34L-16 4Z',SO)+P('M0 -36L18 -6L6 34L-16 4Z')+P('M0 -36L-2 4L6 34M-16 4L18 -6',TH+' '+FA)+RB.slice(0,4).map((c,i)=>P('M24 '+(-20+i*8)+'H40','stroke="'+c+'" stroke-width="2"')).join(''),
    'curse:tempest':cloud('translate(0 -14)')+bolt('translate(-8 20) scale(.38)',F)+P('M14 10C24 10 30 20 22 28C16 34 8 28 12 22',TH)+P('M-36 30H36',DA+' '+FA)
  });
})();
