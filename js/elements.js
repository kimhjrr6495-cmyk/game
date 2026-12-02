'use strict';
/* ABYSS LANTERN — 원소 · 해금 묶음 · 홈 맵 가중치
   - 스킬과 패시브는 원소 하나에 속한다 (ELEMENTS, data.js).
   - 원소마다 맵이 하나 있고, 그 맵이 열리면(= 앞 맵을 한 번 깨면) 그 원소의 카드가 모든 맵에서 나온다. 한 번 열리면 계속 열려 있다.
   - CONFIG.MAPS_OPEN(테스트 모드)이면 모든 맵과 모든 묶음이 열려 있다.
   - 지금 맵과 같은 원소의 카드는 CONFIG.HOME_W배 자주 나온다. */
function mapIdx(id){for(let i=0;i<MAPS.length;i++)if(MAPS[i].id===id)return i;return 0;}
function elOpen(el){const E=ELEMENTS[el];return!E||mapUnlocked(mapIdx(E.map));}
function skillOpen(id){return elOpen(SKILLS[id].el);}
function techOpen(d){return elOpen(d.el);}
function homeW(el){return el&&el===MAP().el?CONFIG.HOME_W:1;}
/* 가중 무작위 순서: 가중치가 클수록 앞쪽에 올 확률이 높다 (Efraimidis–Spirakis) */
function wshuffle(a,wf){return a.map(x=>({x:x,k:Math.pow(Math.random(),1/Math.max(0.01,wf(x)))})).sort((p,q)=>q.k-p.k).map(p=>p.x);}
function elBadge(el){const E=ELEMENTS[el];return E?'<span class="elb" style="--ec:'+E.col+'">'+E.name+'</span>':'';}
function elDot(el){const E=ELEMENTS[el];return E?'<i class="eld" style="--ec:'+E.col+'"></i>':'';}
/* 맵 i가 여는 해금 묶음 */
function bundleOf(i){const el=MAPS[i].el;return{el:el,skills:Object.keys(SKILLS).filter(id=>SKILLS[id].el===el),techs:TECHS.filter(d=>d.el===el)};}
function bundleText(i){const b=bundleOf(i),p=[];if(b.skills.length)p.push('스킬 '+b.skills.length);if(b.techs.length)p.push('패시브 '+b.techs.length);return p.length?p.join(' · '):'다음 업데이트';}
function bundleNames(i){const b=bundleOf(i);return b.skills.map(id=>SKILLS[id].name).concat(b.techs.map(d=>d.name)).join(', ');}
