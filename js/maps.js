'use strict';
/* ABYSS LANTERN — 맵 5종과 맵별 몬스터 외형 */
/* ============ 1c. 맵 (테마) ============
   맵마다 구역 4개, 몬스터 외형·이름, 수호자 3, 최종 보스, 배경 풍경, 음악이 다르다.
   몬스터의 행동(돌진, 방패, 분열…)은 공통이고 외형만 맵에 맞게 바뀐다. */
const ABYSS_ZONES=ZONES;
function mkZones(defs,mul){return defs.map((d,i)=>({name:d[0],en:d[1],t:ABYSS_ZONES[i].t,hp:ABYSS_ZONES[i].hp*mul,lum:ABYSS_ZONES[i].lum*mul,top:d[2],bot:d[3],mix:ABYSS_ZONES[i].mix}));}
const MAPS=[
  {id:'abyss',el:'deep',name:'심연',en:'THE ABYSS',col:'#5ef2ff',sub:'빛이 닿지 않는 바다의 밑바닥',hpMul:1,zones:ABYSS_ZONES,
    depth:v=>'-'+fmt(v)+' m',distLabel:'도달 깊이',warn:'해구 바닥까지',lord:'심연의 주인',clear:['심연을 밝혔다','ABYSS LORD DEFEATED'],lost:'심연에 잠들다',endless:['무한 심연','ENDLESS'],
    school:['빛 무리 GLOW SCHOOL','플랑크톤 떼가 화면을 가로지른다'],gold:['황금 조류 GOLDEN CURRENT','황금 플랑크톤 — 12초 뒤 흩어진다'],
    guards:[{n:'유리 군체 GLASS COLONY',c:'#9fd8ff',s:6},{n:'가시 왕관 THORN CROWN',c:'#b79cff',s:10},{n:'공허 수정 VOID CRYSTAL',c:'#e8f0ff',s:4}],bosses:[0,1,2],
    dust:{col:'#cfe4ff',vx:0,vy:1,tw:0},tr:0},
  {id:'surface',el:'forest',name:'지상',en:'THE SURFACE',col:'#9dffb0',sub:'안개와 도깨비불이 떠도는 밤의 숲',hpMul:1.15,
    zones:mkZones([['새벽 해안','DAWN SHORE','#123040','#081620'],['안개 숲','MISTWOOD','#0b2a26','#04120f'],['고대 유적','ANCIENT RUINS','#1c1830','#0a0814'],['세계수','WORLD TREE','#0a2016','#020805']],1.15),
    depth:v=>fmt(v)+' m',distLabel:'이동 거리',warn:'세계수의 심장까지',lord:'숲의 주인',clear:['숲이 깨어났다','THE GROVE AWAKENS'],lost:'숲에 잠들다',endless:['끝없는 숲','ENDLESS GROVE'],
    school:['반딧불 무리 FIREFLY SWARM','반딧불 떼가 숲을 가로지른다'],gold:['황금 꽃가루 GOLDEN POLLEN','황금 꽃가루 — 12초 뒤 흩어진다'],
    guards:[{n:'이끼 거인 MOSS COLOSSUS',c:'#9fe8a8',s:7},{n:'가시 여왕 BRIAR QUEEN',c:'#d8a8ff',s:9},{n:'고대 석상 ANCIENT IDOL',c:'#ffe1a0',s:4}],bosses:[3],
    dust:{col:'#e4ff8a',vx:0.25,vy:0.25,tw:1},tr:2},
  {id:'sky',el:'sky',name:'하늘',en:'THE SKY',col:'#a8d8ff',sub:'구름 바다 위, 오로라가 흐르는 밤하늘',hpMul:1.3,
    zones:mkZones([['구름 바다','CLOUD SEA','#1a2a52','#0c1430'],['폭풍 전선','STORMFRONT','#1c1f3a','#0a0b1c'],['오로라','AURORA','#0a2433','#081022'],['성층권','STRATOSPHERE','#0a0f2a','#03040f']],1.3),
    depth:v=>'+'+fmt(v*2)+' m',distLabel:'도달 고도',warn:'하늘의 끝까지',lord:'하늘의 주인',clear:['하늘을 건넜다','THE SKY IS CROSSED'],lost:'하늘에 흩어지다',endless:['끝없는 하늘','ENDLESS SKY'],
    school:['철새 떼 MIGRATION','철새 떼가 하늘을 가로지른다'],gold:['황금 바람 GOLDEN BREEZE','황금 홀씨 — 12초 뒤 흩어진다'],
    guards:[{n:'폭풍의 눈 STORM EYE',c:'#9fc8ff',s:8},{n:'깃털 왕관 PLUME CROWN',c:'#ffd8a8',s:12},{n:'오로라 수정 AURORA PRISM',c:'#8fffd0',s:5}],bosses:[4],
    dust:{col:'#ffffff',vx:-1.4,vy:-0.1,tw:0},tr:5},
  {id:'moon',el:'moon',name:'달',en:'THE MOON',col:'#e8ecff',sub:'은빛 먼지 위로 오래된 탐사 드론이 떠도는 고요한 땅',hpMul:1.45,
    zones:mkZones([['은빛 평원','SILVER PLAINS','#1c2030','#0b0d16'],['분화구','CRATERS','#171a26','#08090f'],['월장석 동굴','MOONSTONE CAVES','#141a2e','#060814'],['달의 뒷면','DARK SIDE','#08080e','#020203']],1.45),
    depth:v=>fmt(v/10)+' km',distLabel:'탐사 거리',warn:'월식까지',lord:'달의 주인',clear:['달빛을 되찾았다','MOONLIGHT RECLAIMED'],lost:'달에 잠들다',endless:['영원한 밤','ETERNAL NIGHT'],
    school:['달가루 폭풍 MOONDUST STORM','달가루가 평원을 휩쓴다'],gold:['황금 달빛 GOLDEN MOONLIGHT','황금 달가루 — 12초 뒤 흩어진다'],
    guards:[{n:'월석 거상 MOONSTONE GOLEM',c:'#c8d0e8',s:6},{n:'궤도 감시자 ORBITAL SENTINEL',c:'#9fe8ff',s:10},{n:'월식 수정 ECLIPSE CRYSTAL',c:'#e0c8ff',s:4}],bosses:[5],
    dust:{col:'#dfe6ff',vx:0.05,vy:-0.25,tw:1},tr:-1},
  {id:'space',el:'star',name:'우주',en:'DEEP SPACE',col:'#d8a8ff',sub:'성운과 별이 태어나는 끝없는 어둠',hpMul:1.6,
    zones:mkZones([['성운','NEBULA','#1f0f33','#07041a'],['소행성대','ASTEROID BELT','#0f1424','#04060d'],['은하 중심','GALACTIC CORE','#2a1430','#0a0410'],['우주의 끝','EDGE OF ALL','#050208','#000000']],1.6),
    depth:v=>(v/100).toFixed(1)+' 광년',distLabel:'항해 거리',warn:'우주의 끝까지',lord:'우주의 주인',clear:['별들의 끝에 닿았다','THE STARS ANSWER'],lost:'별이 되다',endless:['무한 우주','INFINITE COSMOS'],
    school:['유성우 METEOR SHOWER','유성 떼가 우주를 가로지른다'],gold:['황금 별무리 GOLDEN STARS','황금 별가루 — 12초 뒤 흩어진다'],
    guards:[{n:'펄서 PULSAR',c:'#9fefff',s:3},{n:'별의 왕관 STAR CROWN',c:'#ffe08a',s:12},{n:'퀘이사 QUASAR',c:'#ff9de2',s:6}],bosses:[6],
    dust:{col:'#ffffff',vx:0,vy:0,tw:1},tr:-3}
];
/* 맵별 몬스터 외형: n 이름 · c 색 · d 그리기 방식 (없으면 심연 기본 그림) · rb 무지개 */
const SKINS=[
  {jelly:{n:'해파리'},eel:{n:'장어'},darter:{n:'다터'},spore:{n:'포자낭'},shell:{n:'방패게'},mine:{n:'기뢰 해파리'},urchin:{n:'성게'},splitter:{n:'분열체'},phantom:{n:'유령 해파리'},angler:{n:'아귀'},plankton:{n:'플랑크톤'}},
  {plankton:{n:'반딧불',c:'#e4ff8a',d:'mote'},jelly:{n:'도깨비불',c:'#7fd8ff',d:'wisp'},eel:{n:'덩굴뱀',c:'#9dffb0',d:'vine'},darter:{n:'그림자 여우',c:'#ffb27a',d:'fox'},spore:{n:'발광 버섯',c:'#8dffd6',d:'mushroom'},
    shell:{n:'이끼 거북',c:'#b8dc8a',d:'turtle'},mine:{n:'폭발 꼬투리',c:'#ffcf6a',d:'pod'},urchin:{n:'밤송이',c:'#b8e08a',d:'burr'},splitter:{n:'쌍둥이 도토리',c:'#e8c08a',d:'acorn'},
    phantom:{n:'안개 정령',c:'#d8f0ff',d:'spirit'},angler:{n:'사냥 올빼미',c:'#ffd28a',d:'owl'},prismj:{n:'무지개 꽃',d:'flower',rb:1},clam:{n:'황금 연꽃',c:'#ffe9a8',d:'lotus'},gold:{n:'황금 반딧불',c:'#ffd98a',d:'mote'}},
  {plankton:{n:'민들레 홀씨',c:'#f4f8ff',d:'fluff'},jelly:{n:'풍등',c:'#ffc27a',d:'lantern'},eel:{n:'바람 용',c:'#a8e4ff',d:'dragon'},darter:{n:'칼새',c:'#c8d8ff',d:'bird'},spore:{n:'뇌운',c:'#b8c4ff',d:'cloud'},
    shell:{n:'깃털 수호자',c:'#e8f0ff',d:'wing'},mine:{n:'번개 구슬',c:'#fff28a',d:'spark'},urchin:{n:'우박',c:'#cfefff',d:'hail'},splitter:{n:'쌍둥이 구름',c:'#e0e8ff',d:'cloud2'},
    phantom:{n:'신기루',c:'#ffd8f0',d:'mirage'},angler:{n:'송골매',c:'#ffd0a0',d:'falcon'},prismj:{n:'무지개 새',d:'bird',rb:1},clam:{n:'황금 깃털',c:'#ffe9a8',d:'feather'},gold:{n:'황금 홀씨',c:'#ffe9a8',d:'fluff'}},
  {plankton:{n:'달가루',c:'#e6ecff',d:'dust'},jelly:{n:'달빛 방울',c:'#cfe4ff',d:'bubble'},eel:{n:'은빛 이무기',c:'#d8e4ff',d:'wyrm'},darter:{n:'탐사 드론',c:'#9fe8ff',d:'probe'},spore:{n:'월장석 포자',c:'#b8c8ff',d:'cpod'},
    shell:{n:'초승달 갑각',c:'#fff0b8',d:'crescent'},mine:{n:'정동석',c:'#d0a8ff',d:'geode'},urchin:{n:'월석',c:'#a8b0c8',d:'moonrock'},splitter:{n:'쌍둥이 달',c:'#f0f0ff',d:'twinmoon'},
    phantom:{n:'월식 그림자',c:'#c8b8ff',d:'eclipse'},angler:{n:'달늑대',c:'#d8e8ff',d:'hound'},prismj:{n:'프리즘 탐사선',d:'probe',rb:1},clam:{n:'달항아리',c:'#fff3d8',d:'jar'},gold:{n:'황금 달가루',c:'#ffe9a8',d:'dust'}},
  {plankton:{n:'별가루',c:'#ffffff',d:'star4'},jelly:{n:'꼬마 은하',c:'#d8a8ff',d:'galaxy'},eel:{n:'별자리 뱀',c:'#a8b8ff',d:'cosmos'},darter:{n:'유성',c:'#ffc08a',d:'meteor'},spore:{n:'원시별',c:'#ffe08a',d:'proto'},
    shell:{n:'고리 행성',c:'#ffd8a8',d:'ring'},mine:{n:'초신성 씨앗',c:'#ff9de2',d:'nova'},urchin:{n:'소행성',c:'#b8a898',d:'rock'},splitter:{n:'쌍성',c:'#bfe8ff',d:'binary'},
    phantom:{n:'암흑 물질',c:'#b8a8ff',d:'dark'},angler:{n:'혜성',c:'#9fefff',d:'comet'},prismj:{n:'무지개 혜성',d:'comet',rb:1},clam:{n:'황금 위성',c:'#ffe9a8',d:'orbit'},gold:{n:'황금 별',c:'#ffe9a8',d:'star4'}}
];
function MAP(){return MAPS[run?run.map||0:0];}
function skinOf(type){return SKINS[run?run.map||0:0][type]||null;}
function mobName(type){const s=skinOf(type)||SKINS[0][type];return s&&s.n||type;}
function mapUnlocked(i){return CONFIG.MAPS_OPEN||i===0||(meta.mapClear[i-1]||0)>0;}
function useMap(i){run.map=i;ZONES=MAPS[i].zones;const z3=ZONES[3],M=MAPS[i];ENDZ.name=M.endless[0];ENDZ.top=z3.top;ENDZ.bot=z3.bot;ENDZ.hp=z3.hp;ENDZ.lum=z3.lum;ENDZ.mix=z3.mix;}
ICON['map:abyss']='<path d="M-24 2A24 22 0 0 1 24 2Z" fill="currentColor" fill-opacity=".2"/><path d="M-24 2A24 22 0 0 1 24 2Z"/><path d="M-14 2C-18 14-10 22-16 34M0 2C-4 16 4 24 0 38M14 2C18 14 10 22 16 34" stroke-width="2"/><circle cx="30" cy="-30" r="4"/><circle cx="-32" cy="-26" r="2.5"/>';
ICON['map:surface']='<path d="M0 40V4M0 18L-14 6M0 12L12 2" /><path d="M0 -38C22 -38 32 -22 26 -8C34 2 20 14 6 8C0 14-10 14-14 8C-30 12-36-4-26-12C-32-28-16-40 0-38Z" fill="currentColor" fill-opacity=".2"/><path d="M0 -38C22 -38 32 -22 26 -8C34 2 20 14 6 8C0 14-10 14-14 8C-30 12-36-4-26-12C-32-28-16-40 0-38Z"/><path d="M-12 40H12M-20 40L-8 34M20 40L8 34" stroke-width="2"/><circle cx="-8" cy="-18" r="2.5" fill="currentColor" stroke="none"/><circle cx="10" cy="-10" r="2.5" fill="currentColor" stroke="none"/>';
ICON['map:sky']='<path d="M-36 18C-40 6-28-2-20 4C-18-10 2-12 6 0C14-6 28-2 26 10C36 10 38 24 26 26H-30C-40 26-40 18-36 18Z" fill="currentColor" fill-opacity=".2"/><path d="M-36 18C-40 6-28-2-20 4C-18-10 2-12 6 0C14-6 28-2 26 10C36 10 38 24 26 26H-30C-40 26-40 18-36 18Z"/><path d="M-20 -28L-12 -22L-4 -28M6 -36L12 -31L18 -36" stroke-width="2"/>';
ICON['map:moon']='<path d="M10 -36A36 36 0 1 0 10 36A28 28 0 1 1 10 -36Z" fill="currentColor" fill-opacity=".2"/><path d="M10 -36A36 36 0 1 0 10 36A28 28 0 1 1 10 -36Z"/><circle cx="-16" cy="-6" r="5" stroke-width="2"/><circle cx="-8" cy="16" r="3" stroke-width="2"/><path d="M30 -24L32 -18L38 -16L32 -14L30 -8L28 -14L22 -16L28 -18Z" fill="currentColor" stroke="none"/>';
ICON['map:space']='<circle cx="0" cy="0" r="16" fill="currentColor" fill-opacity=".2"/><circle cx="0" cy="0" r="16"/><ellipse cx="0" cy="0" rx="38" ry="11" transform="rotate(-18)" stroke-width="2.4"/><circle cx="-30" cy="-30" r="2.5" fill="currentColor" stroke="none"/><circle cx="32" cy="26" r="2" fill="currentColor" stroke="none"/><circle cx="26" cy="-34" r="1.6" fill="currentColor" stroke="none"/>';
