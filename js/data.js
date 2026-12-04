'use strict';
/* ABYSS LANTERN — 스탯 · 패시브 · 시너지 · 스킬 · 융합 · 유물 · 저주 · 업적 표 */
const STATS=[
  {id:'bright',name:'피해',en:'DAMAGE',max:10,desc:'펄스 피해 +25%'},
  {id:'wide',name:'범위',en:'RADIUS',max:6,desc:'펄스 범위 +15%'},
  {id:'flash',name:'치명타 확률',en:'CRIT CHANCE',max:6,desc:'치명타 확률 +6%'},
  {id:'sear',name:'치명타 피해',en:'CRIT DAMAGE',max:5,desc:'치명타 피해 +0.4배'},
  {id:'strobe',name:'공격 간격',en:'INTERVAL',max:5,desc:'펄스 간격 −10% (더 빨리 쏜다)'},
  {id:'absorb',name:'경험치 획득',en:'EXP GAIN',max:6,desc:'경험치 획득 +12%'},
  {id:'amp',name:'스킬 피해',en:'SKILL DAMAGE',max:8,desc:'스킬 피해 +25%'},
  {id:'recharge',name:'스킬 쿨타임',en:'COOLDOWN',max:6,desc:'스킬 쿨타임 −7%'},
  {id:'wick',name:'최대 등불',en:'MAX LANTERN',max:4,desc:'최대 등불 +15 (바로 +15 회복)'}
];
/* 능력치 총합과 출처: lv 레벨업 · pl 진주 강화 · ot 유물·저주·버프 */
function statInfo(id,l){const st=run.stats,M=meta.up,cu=run.curses,rl=run.relics,P=[],mul=v=>'×'+v.toFixed(2),pc=v=>(v>=0?'+':'−')+Math.abs(Math.round(v))+'%';
  switch(id){
    case'bright':{const lv=1+0.25*l,pl=1+0.08*M.flame,ot=calcP()/((1+0.25*st.bright)*(1+0.08*M.flame));if(l)P.push(['lv','레벨업 '+mul(lv)]);if(M.flame)P.push(['pl','진주 '+mul(pl)]);if(Math.abs(ot-1)>0.005)P.push(['ot','기타 '+mul(ot)]);return{t:mul(lv*pl*ot),p:P};}
    case'wide':{const lv=1+0.15*l,ot=cu.frenzy?CONFIG.CURSE.frenzyR:1;if(l)P.push(['lv','레벨업 '+pc(15*l)]);if(ot!==1)P.push(['ot','저주 '+pc((ot-1)*100)]);return{t:Math.round(CONFIG.PULSE.radius*lv*ot)+'px',p:P};}
    case'flash':{const lv=6*l,ot=cu.dark?CONFIG.CURSE.darkCrit*100:0;if(l)P.push(['lv','레벨업 +'+Math.round(lv)+'%']);if(ot)P.push(['ot','저주 +'+Math.round(ot)+'%']);return{t:Math.round(CONFIG.PULSE.crit*100+lv+ot)+'%',p:P};}
    case'sear':{if(l)P.push(['lv','레벨업 +'+(0.4*l).toFixed(1)]);return{t:'×'+(CONFIG.PULSE.critMul+0.4*l).toFixed(1),p:P};}
    case'strobe':{const lv=1-0.1*l,ot=cu.frenzy?CONFIG.CURSE.frenzyInt:1;if(l)P.push(['lv','레벨업 '+pc(-10*l)]);if(ot!==1)P.push(['ot','저주 '+pc((ot-1)*100)]);return{t:Math.max(0.04,CONFIG.PULSE.interval*lv*ot).toFixed(3)+'초',p:P};}
    case'absorb':{const lv=1+0.12*l,pl=1+0.06*M.absorb,ot=lumMul()/((1+0.12*st.absorb)*(1+0.06*M.absorb));if(l)P.push(['lv','레벨업 '+pc(12*l)]);if(M.absorb)P.push(['pl','진주 '+pc(6*M.absorb)]);if(Math.abs(ot-1)>0.005)P.push(['ot','기타 '+mul(ot)]);return{t:mul(lv*pl*ot),p:P};}
    case'amp':{if(l)P.push(['lv','레벨업 '+pc(25*l)]);return{t:mul(1+0.25*l),p:P};}
    case'recharge':{const lv=Math.max(0.3,1-0.07*l),ot=rl.chrono?CONFIG.RELIC.chronoCd:1;if(l)P.push(['lv','레벨업 '+pc((lv-1)*100)]);if(ot!==1)P.push(['ot','유물 '+pc((ot-1)*100)]);return{t:Math.abs(lv*ot-1)<0.005?'0%':pc((lv*ot-1)*100),p:P};}
    case'wick':{const L=CONFIG.LANTERN,lv=L.wick*l,pl=L.metaWick*M.wick,ot=Math.round(run.lanternMax-(L.max+L.wick*st.wick+pl));if(l)P.push(['lv','레벨업 +'+Math.round(lv)]);if(pl)P.push(['pl','진주 +'+pl]);if(ot)P.push(['ot','기타 '+(ot>0?'+':'−')+Math.abs(ot)]);return{t:String(Math.round(L.max+lv+pl+ot)),p:P};}}
  return{t:'',p:P};}
/* 원소 5종 — 맵마다 하나. 스킬·패시브가 원소에 속하고, 원소의 맵이 열리면 그 카드들이 나온다 (영구 해금).
   지금 맵과 같은 원소의 카드는 CONFIG.HOME_W배 자주 나온다. 색은 카드·HUD·일시정지 화면에 쓰인다. */
const ELEMENTS={
  deep:{name:'심해',en:'DEEP',col:'#4fe8d4',map:'abyss'},
  forest:{name:'숲',en:'FOREST',col:'#8dff8a',map:'surface'},
  sky:{name:'하늘',en:'SKY',col:'#8cc4ff',map:'sky'},
  moon:{name:'달',en:'MOON',col:'#dfe4f6',map:'moon'},
  star:{name:'별',en:'STAR',col:'#ffcf5e',map:'space'}
};
const TECHS=[
  {id:'chain',el:'deep',name:'연쇄 발광',en:'CHAIN GLOW',max:3,color:'#5ef2ff',desc:'생물이 죽으면 주변에 0.5P 파동이 번진다. 같은 연쇄는 한 생물을 한 번만 타격.',v:l=>'반경 '+(T.chainR+T.chainRAdd*(l-1))},
  {id:'after',el:'deep',name:'잔광',en:'AFTERGLOW',max:3,color:'#ffe9a8',desc:'클릭 펄스가 0.4초 뒤 같은 자리에서 한 번 더 발생한다.',v:l=>Math.round(T.after[l-1]*100)+'% 피해'},
  {id:'fire',el:'forest',name:'반딧불',en:'FIREFLIES',max:4,color:'#d8ff7a',desc:'등불 주위를 도는 반딧불이 0.7초마다 가까운 생물에 0.45P 광선을 쏜다.',v:l=>T.fireN[l-1]+'마리'},
  {id:'spark',el:'deep',name:'유도 불씨',en:'HOMING SPARK',max:3,color:'#5ef2ff',desc:'클릭 펄스나 스킬로 처치 시 확률로 0.9P 유도 불씨를 발사한다.',v:l=>Math.round(T.spark[l-1]*100)+'% 확률'},
  {id:'spore',el:'forest',name:'발광 포자',en:'GLOW SPORE',max:3,color:'#7dffb0',desc:'클릭 펄스에 맞은 생물이 4초간 감염된다. 죽으면 가까운 2마리에 전염.',v:l=>'초당 '+T.spore[l-1]+'P'},
  {id:'tow',el:'deep',name:'끌물결',en:'UNDERTOW',max:2,color:'#9d7bff',desc:'클릭 펄스가 넓은 범위의 생물을 중심으로 끌어당긴다.',v:l=>'범위 ×'+T.tow[l-1]},
  {id:'lens',el:'deep',name:'집광 렌즈',en:'FOCUS LENS',max:1,color:'#ffffff',desc:'같은 대상을 클릭 펄스로 연속 타격하면 피해가 누적된다(최대 6중첩, 1.5초 유지).',v:()=>'중첩당 +15%'},
  {id:'depth',el:'deep',name:'폭뢰',en:'DEPTH CHARGE',max:3,color:'#ff9d5c',desc:'가장 밀집한 곳에 폭뢰를 떨어뜨린다. 0.6초 예고 후 반경 90에 4P.',v:l=>T.depthCd[l-1]+'초마다 '+l+'발'},
  {id:'beacon',el:'deep',name:'회전등',en:'BEACON',max:3,color:'#eef6ff',minLv:8,desc:'등불에서 나오는 회전 광선. 2.4초에 한 바퀴, 0.15초마다 0.4P.',v:l=>'길이 '+T.beaconLen[l-1]},
  {id:'ember',el:'deep',name:'마지막 불씨',en:'LAST EMBER',max:1,color:'#ffd98a',desc:'등불이 꺼지면 한 번 되살아난다(등불 40%). 발동 시 화면 전체에 6P 섬광.',v:()=>'1회 부활'}
];
const SYNERGY=[
  {id:'reso',name:'공명',en:'RESONANCE',a:'chain',b:'after',desc:'연쇄 발광 파동이 0.3초 뒤 50% 피해로 한 번 더 울린다'},
  {id:'carrier',name:'포자 운반',en:'SPORE CARRIER',a:'fire',b:'spore',desc:'반딧불 광선이 대상을 감염시키고, 감염된 대상에 +30% 피해'},
  {id:'implo',name:'내파',en:'IMPLOSION',a:'tow',b:'depth',desc:'폭뢰가 터지기 전 주변을 끌어당기고, 폭발 반경 +30%'},
  {id:'snipe',name:'저격',en:'SNIPE',a:'spark',b:'lens',desc:'유도 불씨가 HP가 가장 높은 대상을 노리고, 강적에게 ×2 피해'}
];
/* 스킬 — el: 원소 (그 원소의 맵이 열려야 나온다). 수치는 CONFIG.SKILL */
const SKILLS={
  flare:{el:'deep',name:'발광탄',en:'FLARE',color:'#ffe9b0',desc:'커서 위치에 발광 덩이가 떨어져 0.45초 뒤 반경 115에 8P 폭발.',evo:[
    {name:'산탄',en:'CLUSTER',desc:'폭발 뒤 주변 4곳에 반경·피해 45%의 소폭발이 이어진다.'},
    {name:'조명 지대',en:'LINGER',desc:'폭발 자리에 4초간 빛 장판이 남아 0.25초마다 0.6P. 장판 위 생물은 느려진다.'},
    {name:'대발광',en:'RADIANT BURST',desc:'반경 ×1.5, 피해 ×2. 한 번에 12마리 이상 처치하면 쿨타임 50% 환급.'},
    {name:'추적탄',en:'HOMING FLARE',desc:'커서 근처의 강적(보물상자·수호자·보스 약점)에 달라붙어 따라간다. 붙은 대상은 피해 2배.'},
    {name:'2연발',en:'TWIN CHARGE',desc:'발광탄을 2회까지 충전해 두고 연달아 던질 수 있다.'},
    {name:'심해 분출',en:'ABYSSAL ERUPTION',desc:'폭발 뒤 화면 곳곳의 빽빽한 무리 밑에서 열수구 14곳이 솟아 분출한다(각 14P). 추적 중인 강적 밑에서는 3번 더 솟는다. 대신 쿨타임 ×1.3.'}]},
  current:{el:'deep',name:'전기뱀장어',en:'ELECTRIC EEL',color:'#8fd3ff',desc:'커서에서 가장 가까운 생물부터 8번 튀어 오르는 빛나는 전기뱀장어. 각 2.2P.',evo:[
    {name:'고압',en:'HIGH VOLTAGE',desc:'14번 점프, 점프 거리 170.'},
    {name:'이중 방전',en:'DOUBLE PULSE',desc:'0.2초 뒤 같은 경로로 60% 피해 재방전.'},
    {name:'살아있는 전류',en:'LIVING CURRENT',desc:'3초마다 커서 근처에서 8번 점프하는 자동 방전.'},
    {name:'감전',en:'ELECTROCUTE',desc:'뱀장어에 맞은 생물은 3초간 감전된다. 감전된 생물이 죽으면 주변으로 3번 튀는 방전이 터진다.'},
    {name:'축전',en:'CAPACITOR',desc:'클릭 펄스로 처치할 때마다 전기뱀장어 쿨타임 −0.12초 (초당 최대 −0.8초).'},
    {name:'초전도',en:'SUPERCONDUCTOR',desc:'점프 한계가 사라진다. 최대 80번, 멀리 있는 적에게도 도약하며 점프마다 피해가 커진다(최대 ×3). 보스 약점에는 여러 번 튀고, 10번째 점프마다 가지를 치며, 재방전이 100% 피해가 된다.'}]},
  sonar:{el:'deep',name:'음파',en:'SONAR',color:'#7dffd8',desc:'커서에서 음파 고리가 1초 동안 퍼진다(반경 420). 닿은 적에게 2P와 6초 표식 — 표식된 적은 모든 피해를 20% 더 받는다.',evo:[
    {name:'반향',en:'ECHO',desc:'고리가 끝까지 퍼진 뒤 되돌아오며 한 번 더 훑는다 (60% 피해, 표식 갱신).'},
    {name:'약점 탐지',en:'WEAK SPOT',desc:'표식된 적에게 클릭 펄스 치명타 확률 +30%.'},
    {name:'고래의 노래',en:'WHALESONG',desc:'고리가 0.3초 간격으로 3번 퍼지고, 3번째 고리는 0.6초 기절시킨다 (보스·이벤트 몹 제외).'},
    {name:'연쇄 음파',en:'CHAIN PING',desc:'표식된 적이 죽으면 그 자리에서 작은 음파(반경 120)가 퍼져 표식을 옮긴다.'},
    {name:'심해 지도',en:'DEEP MAP',desc:'표식된 적 1마리당 클릭 펄스 피해 +2% (최대 +40%).'},
    {name:'고래낙하',en:'WHALEFALL',desc:'음파가 끝나면 거대한 빛의 고래가 표식된 적들을 꿰뚫으며 화면을 가로지른다 (표식된 적 25P, 나머지 10P, 보스 약점은 3번 관통).'}]},
  lure:{el:'deep',name:'아귀의 덫',en:'ANGLER TRAP',color:'#ff8ad8',desc:'커서 자리에 빛나는 미끼를 5초간 설치한다. 반경 260 안의 일반 몬스터를 천천히 끌어당기고, 8마리 이상 모이거나(보스는 1초 머물면) 시간이 다 되면 턱이 닫힌다 (반경 90, 18P).',evo:[
    {name:'큰 미끼',en:'BIG BAIT',desc:'끌어당기는 반경 +40%, 지속 +1초.'},
    {name:'이빨',en:'FANGS',desc:'턱 피해 ×1.5. 물린 적은 3초간 출혈 (초당 1P).'},
    {name:'사냥 연쇄',en:'HUNT CHAIN',desc:'턱이 닫힌 뒤 미끼가 다음 밀집 지점으로 옮겨 다시 설치된다 (총 2번 물기).'},
    {name:'독니',en:'VENOM',desc:'물린 적이 죽으면 독이 가까운 2마리에게 번진다 (3초 출혈).'},
    {name:'미끼 비',en:'BAIT RAIN',desc:'주변에 작은 미끼 3개가 함께 뿌려진다 (각 40% 위력).'},
    {name:'심해의 아가리',en:'ABYSS MAW',desc:'마지막 물기는 바닥에서 솟는 거대한 아가리 — 반경 220에 40P, 체력 20% 이하인 일반 몬스터는 즉시 처치.'}]},
  prism:{el:'sky',name:'프리즘 광선',en:'PRISM BEAM',color:'#ffffff',desc:'커서를 바짝 따라다니는 프리즘 결정이 4초 동안 끊김 없이 화면 가로 전체 광선을 쏜다. 광선 위 생물은 0.2초마다 0.75P. 켜져 있는 동안 다시 쓰면 시간이 다시 채워진다.',evo:[
    {name:'반사',en:'REFLECTION',desc:'광선이 비스듬히 기울어 화면 벽에서 2번 꺾여 튕긴다. 꺾이는 지점마다 빛이 맺힌다.'},
    {name:'서리 결정',en:'FROST CRYSTAL',desc:'광선에 닿은 생물은 1.2초간 서리에 얼어붙어 멈추고 받는 피해 +20% (같은 대상은 2.2초마다). 얼어붙은 채 죽으면 얼음 조각이 튀며 주변에 피해.'},
    {name:'회전',en:'SWEEP',desc:'광선이 결정을 축으로 천천히 돌며 화면을 훑는다. 지속 시간 +1초.'},
    {name:'연소',en:'SCORCH',desc:'광선에 닿은 생물은 3초간 불탄다 (초당 1.6P).'},
    {name:'분광 갈래',en:'SPECTRAL FAN',desc:'결정에서 파랑·분홍 광선 두 줄기가 양옆으로 갈라져 곧게 함께 나간다 (각 50% 피해). 회전·서리·연소를 그대로 따른다.'},
    {name:'백색 수렴',en:'WHITE CONVERGENCE',desc:'지속 시간 +2초. 켜져 있을수록 빛이 모여 광선이 굵어지고(폭 24→52) 피해가 커진다(최대 ×2.5). 끝날 때 결정 자리에서 모인 빛이 터진다 (반경 240, 최대 14P).'}]},
  mael:{el:'star',name:'블랙홀',en:'BLACK HOLE',color:'#ff9a5a',desc:'2.6초간 생물을 빨아들이는 블랙홀. 끝날 때 8.5P 붕괴 폭발.',evo:[
    {name:'강착 원반',en:'ACCRETION DISK',desc:'반경 +30%, 지속 3.6초.'},
    {name:'압착',en:'CRUSH',desc:'흡입 중 0.3초마다 0.5P. 빨아들인 생물 수당 붕괴 피해 +4%(최대 +200%). 보스는 12마리로 친다.'},
    {name:'쌍성 병합',en:'BINARY MERGER',desc:'대칭 위치에 작은 블랙홀이 생겨 본체와 합쳐지며 반경·피해 ×1.4.'},
    {name:'떠돌이 블랙홀',en:'ROGUE HOLE',desc:'블랙홀이 커서를 따라 움직인다. 지속 +1초.'},
    {name:'호킹 복사',en:'HAWKING RADIATION',desc:'붕괴로 처치한 생물 1마리당 쿨타임 −0.2초 (최대 30%).'},
    {name:'중력파',en:'GRAVITATIONAL WAVE',desc:'붕괴가 화면 전체로 퍼지는 중력파를 일으켜 모든 생물을 끌어당기고, 끌려온 무리 위에서 한 번 더 붕괴한다.'}]}
};
const FUSIONS={
  'current+flare':{name:'뇌광 폭풍',en:'STORMFLARE',color:'#ffe9b0',desc:'거대한 섬광 폭발 뒤 번개 6줄기가 화면으로 퍼져 나간다.'},
  'flare+mael':{name:'특이점',en:'SINGULARITY',color:'#c9a8ff',desc:'화면 전체를 3초간 빨아들인 뒤 거대한 폭발로 붕괴한다.'},
  'flare+prism':{name:'태양관',en:'SOLAR CROWN',color:'#fff3c4',desc:'4초간 떠 있는 작은 태양. 주변을 태우고 회전하는 광선 6줄기가 화면을 훑는다.'},
  'current+mael':{name:'뇌운',en:'THUNDERHEAD',color:'#8fd3ff',desc:'4초간 생물을 빨아들이는 폭풍. 안쪽에 번개가 끊임없이 내리꽂힌다.'},
  'current+prism':{name:'전광 격자',en:'LIGHTNING LATTICE',color:'#bfe6ff',desc:'가로 5줄, 세로 6줄의 전류 광선이 차례로 화면 전체를 가른다.'},
  'mael+prism':{name:'사건의 지평선',en:'EVENT HORIZON',color:'#d9c8ff',desc:'화면 전체를 끌어당기는 블랙홀에서 회전 광선이 뻗어 나오고, 끝에 붕괴한다.'}
};
const RELIC_COL='#f0b8ff';
const RELICS=[
  {id:'heart',name:'심해의 심장',en:'ABYSSAL HEART',desc:'최대 등불 +40, 즉시 +40. 레벨업 회복량 +3.',on(){const R=CONFIG.RELIC;run.lanternMax+=R.heartMax;run.lantern+=R.heartMax;}},
  {id:'twin',name:'쌍둥이 등불',en:'TWIN LANTERN',desc:'화면 중심 맞은편에 그림자 등불이 생겨, 클릭 펄스가 50% 피해로 함께 터진다.'},
  {id:'hungry',name:'굶주린 빛',en:'HUNGRY LIGHT',desc:'획득 이후 처치할 때마다 모든 피해 +0.2% (최대 +100%).'},
  {id:'glass',name:'유리 대포',en:'GLASS CANNON',desc:'모든 피해 ×1.6. 대신 최대 등불이 절반이 된다.',on(){const R=CONFIG.RELIC;run.lanternMax=Math.max(10,Math.round(run.lanternMax*R.glassLantern));run.lantern=Math.min(run.lantern,run.lanternMax);}},
  {id:'chrono',name:'시간의 모래',en:'CHRONO SAND',desc:'모든 스킬과 융합 스킬의 쿨타임 −30%.'},
  {id:'gill',name:'황금 아가미',en:'GOLDEN GILL',desc:'경험치 획득 +40%. 버프 지속 시간 2배.'},
  {id:'echo',name:'메아리 조개',en:'ECHO SHELL',desc:'스킬을 쓰면 35% 확률로 쿨타임이 즉시 초기화된다.'},
  {id:'star',name:'별의 파편',en:'STAR SHARD',desc:'4초마다 무작위 생물 5마리 위로 유성이 떨어져 반경 50에 6P.'},
  {id:'eye',name:'포식자의 눈',en:"DEVOURER'S EYE",desc:'포식자·프리즘 해파리·보스에게 주는 피해 +50%. 포식자 처치 시 등불 +10.'},
  {id:'over',name:'과충전 코일',en:'OVERCHARGE COIL',desc:'클릭 펄스 10번째마다 반경 2배, 피해 3배로 터진다.'},
  {id:'ward',name:'수호 산호',en:'WARD CORAL',desc:'등불이 받는 모든 피해 −30% (격노 포함).'}
];
const CURSE_COL='#ff7d9c';
const CURSES=[
  {id:'pact',name:'피의 계약',en:'BLOOD PACT',desc:'모든 피해 +35%. 대가: 최대 등불 −25.',on(){run.lanternMax=Math.max(10,run.lanternMax-CONFIG.CURSE.pactLantern);run.lantern=Math.min(run.lantern,run.lanternMax);}},
  {id:'greed',name:'탐욕',en:'GREED',desc:'경험치 획득 +50%. 대가: 레벨업 회복이 사라진다.'},
  {id:'frenzy',name:'광란',en:'FRENZY',desc:'펄스 반복 간격 −25%. 대가: 펄스 반경 −20%.'},
  {id:'dark',name:'어둠의 눈',en:'DARK SIGHT',desc:'치명타 확률 +20%. 대가: 등불이 비추는 범위가 크게 줄어든다.'},
  {id:'pred',name:'포식 본능',en:'PREDATOR',desc:'포식자가 30% 더 자주 나타난다. 대가: 놓치면 등불 −30.'}
];
const GUARD_NAME=['유리 군체 GLASS COLONY','가시 왕관 THORN CROWN','공허 수정 VOID CRYSTAL'];
const GUARD_COL=['#9fd8ff','#b79cff','#e8f0ff'];
const cnt=o=>Object.keys(o).length;
const curDepth=()=>run.time*CONFIG.DEPTH_RATE;
const ACH=[
  {id:'clear',name:'첫 빛',desc:'심연의 주인을 처음으로 쓰러뜨린다',pearl:10,ok:()=>run.bossKills>=1&&!run.map},
  {id:'d2000',name:'심해 잠수부',desc:'깊이 2,000 m 도달',pearl:3,ok:()=>!run.map&&curDepth()>=2000},
  {id:'d4000',name:'해구 탐험가',desc:'깊이 4,000 m 도달',pearl:5,ok:()=>!run.map&&curDepth()>=4000},
  {id:'d6000',name:'바닥 아래',desc:'깊이 6,000 m 도달 (무한 심연)',pearl:10,ok:()=>!run.map&&curDepth()>=6000},
  {id:'lv30',name:'밝은 등불',desc:'레벨 30 달성',pearl:3,ok:()=>run.level>=30},
  {id:'lv50',name:'타오르는 등불',desc:'레벨 50 달성',pearl:5,ok:()=>run.level>=50},
  {id:'guard3',name:'수호자 사냥꾼',desc:'한 번의 잠수에서 수호자 셋을 모두 처치',pearl:8,ok:()=>run.guardKills>=3},
  {id:'endless2',name:'끝없는 낙하',desc:'무한 심연에서 리바이어던을 한 번 더 처치',pearl:15,ok:()=>run.bossKills>=2},
  {id:'cursed',name:'대가를 치른 자',desc:'저주를 가진 채로 리바이어던 처치',pearl:10,ok:()=>run.bossKills>=1&&cnt(run.curses)>0},
  {id:'fuse1',name:'첫 융합',desc:'융합 스킬을 처음 해금',pearl:5,ok:()=>cnt(meta.codex.fusion)>=1},
  {id:'fuse6',name:'융합의 대가',desc:'융합 스킬 6종을 모두 발견',pearl:30,ok:()=>cnt(meta.codex.fusion)>=6},
  {id:'syn4',name:'공명하는 빛',desc:'시너지 4종을 모두 발견',pearl:10,ok:()=>cnt(meta.codex.syn)>=4},
  {id:'relic11',name:'수집가',desc:'유물 11종을 모두 획득해 본다',pearl:20,ok:()=>cnt(meta.codex.relic)>=11},
  {id:'map1',name:'숲의 빛',desc:'지상 맵 클리어',pearl:10,ok:()=>run.map===1&&run.bossKills>=1},
  {id:'map2',name:'구름 위의 빛',desc:'하늘 맵 클리어',pearl:15,ok:()=>run.map===2&&run.bossKills>=1},
  {id:'map3',name:'달의 빛',desc:'달 맵 클리어',pearl:20,ok:()=>run.map===3&&run.bossKills>=1},
  {id:'map4',name:'별의 빛',desc:'우주 맵 클리어',pearl:30,ok:()=>run.map===4&&run.bossKills>=1},
  {id:'allmaps',name:'다섯 개의 빛',desc:'다섯 맵을 모두 클리어',pearl:50,ok:()=>MAPS.every((M,i)=>(meta.mapClear[i]||0)>0)},
  {id:'kills',name:'만 번의 불빛',desc:'누적 처치 10,000',pearl:5,ok:()=>meta.totalKills+run.kills-run.killsPaid>=10000}
];
const BOSS_KINDS=[
  {name:'리바이어던',en:'LEVIATHAN',sub:'물기를 피하라 — 발광 미끼가 약점'},
  {name:'응시자',en:'THE WATCHER',sub:'시선의 광선을 피하라 — 궤도를 도는 핵이 약점'},
  {name:'침묵의 합창',en:'THE CHOIR',sub:'파동의 틈으로 빠져나가라 — 빛나는 별이 약점'}
];
[['leviathan',0,'#8fc4ff'],['watcher',1,'#c9b8ff'],['choir',2,'#9fe8ff']].forEach((v,i)=>{BOSS_KINDS[i].draw=v[0];BOSS_KINDS[i].mech=v[1];BOSS_KINDS[i].hue=v[2];});
BOSS_KINDS.push({name:'세계수의 군주',en:'ELDER GROVE',sub:'솟아오르는 뿌리를 피하라 — 왕관 위의 씨앗이 약점',draw:'grove',mech:0,hue:'#a8ffb0'},
  {name:'하늘고래',en:'CELESTIAL WHALE',sub:'노래의 틈으로 빠져나가라 — 등에서 빛나는 별이 약점',draw:'whale',mech:2,hue:'#a8d8ff'},
  {name:'만월의 눈',en:'THE FULL MOON',sub:'월광을 피하라 — 궤도를 도는 작은 달이 약점',draw:'moon',mech:1,hue:'#e8ecff'},
  {name:'별을 삼키는 자',en:'STAR EATER',sub:'제트와 중력파를 피하라 — 삼켜지는 별이 약점',draw:'eater',mech:3,hue:'#d8a8ff'});
const MOB_NAME={jelly:'해파리',eel:'장어',darter:'다터',spore:'포자낭',shell:'방패게',mine:'기뢰 해파리',urchin:'성게',splitter:'분열체',phantom:'유령 해파리',angler:'아귀'};
const MOB_INTRO=[['jelly',20],['eel',50],['darter',95],['spore',125],['shell',150],['mine',175],['urchin',200],['splitter',230],['phantom',260],['angler',305]];
const DEV_COL=['#ff5d73','#ffd98a','#ffffff','#7df9ff'];
const DEV_NAME=['포식자 DEVOURER','황금 포식자 GOLDEN DEVOURER','무지개 포식자 PRISMATIC DEVOURER','융합의 포식자 FUSION DEVOURER'];
const DEV_SUB=['처치 시 스킬 강화 1회','처치 시 스킬 강화 2회','처치 시 스킬 강화 3회','처치하면 융합 스킬 [T]가 깨어난다'];
RELICS.forEach(r=>{if(r.id==='eye'){r.name='사냥꾼의 눈';r.en="HUNTER'S EYE";r.desc='보물상자·프리즘 해파리·보스에게 주는 피해 +50%. 상자를 열면 등불 +10.';}});
CURSES.forEach(d=>{if(d.id==='pred'){d.name='탐욕의 지도';d.en='GREEDY MAP';d.desc='보물상자가 30% 더 자주 나타난다. 대가: 상자 체력 +50%.';}});
const BUFFS=['bounty','overheat','rapids','purge'];
const SHOP=[
  {id:'flame',name:'피해',desc:'펄스 피해 +8%'},
  {id:'wick',name:'최대 등불',desc:'최대 등불 +10'},
  {id:'absorb',name:'경험치 획득',desc:'경험치 획득 +6%'},
  {id:'reroll',name:'리롤',desc:'잠수마다 리롤 +1회'},
  {id:'eye',name:'기술 카드 확률',desc:'레벨업 때 기술 카드가 나올 확률 +4%'}
];
const SRC_NAME={burn:'연소',click:'클릭 펄스',chain:'연쇄 발광',skill:'스킬',after:'잔광',firefly:'반딧불',spark:'유도 불씨',overflow:'넘치는 빛',spore:'발광 포자',depth:'폭뢰',beacon:'회전등',ember:'마지막 불씨',purge:'정화',relic:'유물',mine:'기뢰 해파리'};
const SRC_COL={burn:'#ffb86b',click:'#ffd98a',chain:'#5ef2ff',skill:'#9d7bff',after:'#ffe9a8',firefly:'#d8ff7a',spark:'#bff6ff',overflow:'#ffd98a',spore:'#7dffb0',depth:'#ff9d5c',beacon:'#eef6ff',ember:'#ffd98a',purge:'#ffe9a8',relic:'#f0b8ff',mine:'#ffc27a'};
const ROMAN=['','I','II','III','IV','V','VI'];
const EVO_MAX=6;
const COL={gold:'#ffd98a',pale:'#ffe9a8',coral:'#ff5d73',teal:'#5ef2ff',white:'#ffffff',violet:'#9d7bff',green:'#7dffb0',orange:'#ff9d5c',elec:'#8fd3ff',fly:'#d8ff7a'};
/* ---- 숲 원소 (지상 맵이 열리면 나온다) ---- */
Object.assign(SKILLS,{
  vine:{el:'forest',name:'덩굴 채찍',en:'VINE LASH',color:'#9be07a',desc:'커서에서 덩굴 5갈래가 뻗어(길이 220) 닿은 적에게 8P, 일반 몬스터는 1.2초 묶인다. 보스·이벤트 몹은 묶이지 않는다.',evo:[
    {name:'가시',en:'THORNS',desc:'묶인 적이 받는 모든 피해 +25%.'},
    {name:'꽃덩굴길',en:'BLOOM TRAIL',desc:'덩굴이 지나간 자리에 3초간 꽃덩굴이 남아 0.25초마다 0.9P, 위의 적은 느려진다.'},
    {name:'휘감기',en:'ENTANGLE',desc:'덩굴 8갈래, 묶임 2초.'},
    {name:'흡수',en:'DRAIN',desc:'묶은 적 1마리당 등불 +0.5 (한 번에 최대 +5).'},
    {name:'개화',en:'BLOOM',desc:'묶인 채 죽은 적에서 꽃이 피어 주변 적을 다시 묶는다 (연쇄 속박).'},
    {name:'세계수의 뿌리',en:'WORLD ROOT',desc:'덩굴 뒤에 화면 전체로 뿌리 그물이 솟아 모든 일반 몬스터를 2.5초 묶고 10P. 뿌리 끝마다 꽃이 핀다.'}]},
  seed:{el:'forest',name:'씨앗 심기',en:'SEEDLING',color:'#c8f08a',desc:'커서 자리에 씨앗을 심는다 (최대 3개, 20초). 심는 순간 뿌리가 솟아 반경 90에 3P. 5초에 걸쳐 새싹(가시 1발) → 꽃봉오리(가시 2발) → 개화(가시 3발 + 2초마다 반경 140에 3.6P 꽃가루)로 자란다. 가시는 0.7초마다 1.1P (사거리 420).',evo:[
    {name:'비옥한 땅',en:'FERTILE SOIL',desc:'자라는 속도 +40%.'},
    {name:'빛꽃',en:'GLOWBLOOM',desc:'꽃이 핀 식물이 1초마다 가장 강한 적에게 꽃빛 한 줄기 (1P).'},
    {name:'군락',en:'COLONY',desc:'최대 5개. 서로 150 안에 있으면 50% 더 빨리 자란다.'},
    {name:'꽃잠',en:'FLOWER SLEEP',desc:'꽃 가까이 온 약한 몬스터가 꽃잎 속에 잠든다 (체력 30% 이하 일반 몬스터 즉시 처치).'},
    {name:'씨앗 폭탄',en:'SEED BURST',desc:'시들 때 터지며(10P) 주변에 씨앗 3개를 새로 뿌린다.'},
    {name:'고대 수목',en:'ANCIENT TREE',desc:'씨앗이 고대 나무로 자란다 (30초, 하나만): 계속 유도 씨앗을 쏘고, 2.2초마다 꽃잎 폭풍 → 공명파(밀쳐냄) → 꽃덩굴 채찍(속박) → 포자 폭탄을 차례로 펼친다. 커서가 나무 그늘 안에 있으면 등불 초당 +1.'}]},
  wisp:{el:'forest',name:'도깨비불',en:"WILL-O'-WISP",color:'#7fd8ff',desc:'도깨비불 4개를 9초간 부른다. 스스로 적을 빠르게 찾아 부딪혀 3P와 2초 화상(초당 1.6P).',evo:[
    {name:'무리',en:'FLOCK',desc:'도깨비불 6개.'},
    {name:'혼불',en:'SOULFIRE',desc:'화상 입은 적이 죽으면 불이 가까운 적에게 옮겨붙는다.'},
    {name:'홀림',en:'BEGUILE',desc:'맞은 일반 몬스터가 2초간 불빛에 홀려 주변 몬스터를 해친다 (초당 6P).'},
    {name:'혼구슬',en:'SOUL ORB',desc:'도깨비불로 처치하면 10% 확률로 빛나는 혼구슬이 남는다 (큰 경험치).'},
    {name:'떠도는 불',en:'WANDERING FLAME',desc:'부딪힌 뒤 다음 목표 곁으로 순간이동한다. 지속 +4초.'},
    {name:'불씨 군단',en:'EMBER LEGION',desc:'도깨비불이 8개로 늘고 커진다. 부딪히면 푸른 불꽃이 터지고(반경 55), 도깨비불로 처치하면 그 자리에서 작은 불씨가 새로 태어나 3초간 싸운다(최대 12개). 지속 중 키를 다시 누르면 모든 불이 커서로 모였다가 한꺼번에 터진다 (불 하나마다 피해 +8%).'}]}
});
TECHS.push(
  {id:'rooted',el:'forest',name:'뿌리내림',en:'ROOTED',max:3,color:'#a8e07a',desc:'커서가 1초 넘게 거의 움직이지 않으면 클릭 펄스 피해가 오르고 등불이 천천히 차오른다.',v:l=>'펄스 +'+(15*l)+'% · 초당 +'+(0.5*l)},
  {id:'thorn',el:'forest',name:'가시 갑옷',en:'THORN SHELL',max:3,color:'#d6e88a',desc:'등불이 피해를 받으면 커서 주변 반경 150에 가시가 터진다.',v:l=>'펄스 ×'+(4*l)},
  {id:'bloom',el:'forest',name:'생명의 꽃',en:'LIFEBLOOM',max:3,color:'#ffb8d8',desc:'처치 시 확률로 꽃이 떨어진다. 커서로 닿으면 등불 +4.',v:l=>(3*l)+'% 확률'},
  {id:'hunt',el:'forest',name:'사냥 본능',en:"HUNTER'S INSTINCT",max:2,color:'#ffd27a',desc:'보물상자·수호자·프리즘 해파리·정령 새장에 주는 피해가 오르고, 그들을 처치하면 30초간 모든 피해 +5% (최대 5중첩).',v:l=>'강적 피해 +'+(20*l)+'%'}
);
SYNERGY.push(
  {id:'grove',name:'숲의 등불',en:'FOREST LANTERN',a:'fire',b:'bloom',desc:'반딧불이 떨어진 꽃을 커서로 물어 온다'},
  {id:'bark',name:'고목',en:'ANCIENT BARK',a:'rooted',b:'thorn',desc:'가만히 있는 동안 받는 피해 −30%, 가시 폭발 반경 ×1.5'}
);
RELICS.push(
  {id:'wseed',el:'forest',name:'세계수의 씨앗',en:'WORLD SEED',desc:'최대 등불 +20, 즉시 +20. 레벨업 회복량 +2.',on(){const F=CONFIG.FOREST;run.lanternMax+=F.seedMax;run.lantern+=F.seedMax;}},
  {id:'hat',el:'forest',name:'도깨비 감투',en:'GOBLIN HAT',desc:'몬스터·보스의 공격이 20% 확률로 빗나간다.'},
  {id:'horn',el:'forest',name:'사냥꾼의 뿔피리',en:"HUNTER'S HORN",desc:'보물상자와 프리즘 해파리가 25% 더 자주 나타난다.'}
);
CURSES.push({id:'briar',el:'forest',name:'가시의 저주',en:'BRIAR CURSE',desc:'모든 피해 +30%. 대가: 50마리 처치할 때마다 등불 −3.'});
Object.assign(SRC_NAME,{vine:'덩굴 채찍',seed:'씨앗 심기',wisp:'도깨비불',thorn:'가시 갑옷',spirit:'정령',bubble:'심해 거품'});
Object.assign(SRC_COL,{vine:'#9be07a',seed:'#c8f08a',wisp:'#7fd8ff',thorn:'#d6e88a',spirit:'#ff8a6b',bubble:'#4fe8d4'});
/* ---- 하늘 원소 (하늘 맵이 열리면 나온다) ---- */
Object.assign(SKILLS,{
  tornado:{el:'sky',name:'회오리',en:'TORNADO',color:'#bfe0ff',desc:'가장 빽빽한 무리에서 회오리가 생겨 5초 동안 커서 쪽으로 천천히 걸어온다 (반경 90). 닿은 일반 몬스터를 공중에 띄워 0.2초마다 1.3P, 끝나면 내던져 낙하 피해 7P. 보스·이벤트 몹은 뜨지 않고 피해만 받는다.',evo:[
    {name:'돌풍',en:'GUST',desc:'이동 속도 +40%, 크기 +20%.'},
    {name:'쌍둥이 바람',en:'TWIN GALES',desc:'두 번째로 빽빽한 무리에서 회오리가 하나 더 생긴다.'},
    {name:'상승 기류',en:'UPDRAFT',desc:'낙하 피해 ×2, 떨어진 적은 0.5초 기절.'},
    {name:'뇌우',en:'STORMCELL',desc:'회오리 안에서 0.4초마다 번개가 띄운 몬스터를 친다 (4P).'},
    {name:'폭풍의 눈',en:'EYE OF THE STORM',desc:'회오리가 커서에 닿으면 커서 주위를 돌며 따라다니고, 지속 +3초.'},
    {name:'슈퍼셀',en:'SUPERCELL',desc:'회오리 3개가 합쳐져 화면 1/3 크기의 슈퍼셀이 된다 (6초, 번개·우박 동반).'}]},
  storm:{el:'sky',name:'낙뢰 구름',en:'STORM CLOUD',color:'#9fd8ff',desc:'커서 위치에 먹구름을 7초 띄운다 (반경 120). 0.6초마다 구름 아래 몬스터 1마리에 빛 표식을 찍고, 0.3초 뒤 낙뢰 3.2P (반경 46). 낙뢰마다 전하가 쌓여 구름이 밝아진다.',evo:[
    {name:'먹구름',en:'DARK CLOUD',desc:'낙뢰 간격 0.6 → 0.4초, 구름 반경 +20%.'},
    {name:'갈래 번개',en:'FORKED BOLT',desc:'낙뢰가 땅에 닿으면 두 갈래로 갈라져 근처 2마리를 더 친다 (각 3P).'},
    {name:'천둥',en:'THUNDERCLAP',desc:'구름이 사라질 때 쌓인 전하를 터뜨린다: 구름 아래 전체에 전하 × 0.6P (최대 18P), 일반 몬스터 0.6초 기절.'},
    {name:'피뢰침',en:'LIGHTNING ROD',desc:'구름 아래에 보스 약점·보물상자·수호자가 있으면 낙뢰 2번 중 1번이 그쪽으로 떨어지고, 그 낙뢰는 피해 ×1.4.'},
    {name:'적란운',en:'CUMULONIMBUS',desc:'구름이 시간이 지날수록 커지고 (반경 → 220), 낙뢰가 한 번에 2개씩 떨어진다.'},
    {name:'폭풍 전선',en:'STORM FRONT',desc:'낙뢰로 처치한 자리에 작은 구름이 생겨 3초 동안 스스로 낙뢰를 떨어뜨린다 (최대 8개). 번개가 무리를 따라 번져 나간다.'}]}
});
TECHS.push(
  {id:'tail',el:'sky',name:'순풍',en:'TAILWIND',max:3,color:'#bfe8ff',desc:'커서를 빠르게 움직이는 동안(초당 500 이상) 펄스 간격이 줄고 스킬 쿨타임이 빨리 돈다.',v:l=>'펄스 −'+(8*l)+'% · 쿨타임 +'+(8*l)+'%'},
  {id:'static',el:'sky',name:'정전기',en:'STATIC',max:3,color:'#9fd8ff',desc:'클릭 펄스가 몬스터를 맞힐 때마다 정전기가 쌓이고, 다 차면 가까운 몬스터들에게 번개 (각 2P).',v:l=>[20,16,12][l-1]+'번마다 '+[3,4,5][l-1]+'마리'},
  {id:'feather',el:'sky',name:'깃털',en:'FEATHERS',max:3,color:'#f4f8ff',desc:'스킬을 쓸 때마다 커서에서 깃털이 사방으로 흩날려 몬스터를 꿰뚫는다 (각 1.5P).',v:l=>'깃털 '+[6,9,12][l-1]+'개'},
  {id:'refract',el:'sky',name:'굴절',en:'REFRACTION',max:3,color:'#ffd8f8',desc:'빛줄기(프리즘·반딧불·회전등·빛꽃)가 몬스터에 맞으면 확률로 무지개 갈래가 하나 더 뻗는다 (원래 피해의 50%, 같은 빛줄기는 0.3초에 한 번).',v:l=>(10+10*l)+'% 확률'}
);
SYNERGY.push(
  {id:'rush',name:'폭풍 질주',en:'STORM RUSH',a:'tail',b:'static',desc:'순풍이 켜져 있는 동안 정전기가 2배로 쌓이고, 커서가 지나간 길에 번개 자국이 0.5초 남아 닿은 몬스터에게 1P'},
  {id:'wings',name:'무지개 날개',en:'RAINBOW WINGS',a:'feather',b:'refract',desc:'깃털이 무지개빛이 되어 처음 맞은 몬스터에서 두 갈래로 굴절되고, 깃털 수 +50%'}
);
RELICS.push(
  {id:'veil',el:'sky',name:'구름 너울',en:'CLOUD VEIL',desc:'등불이 피해를 받으면 구름이 등불을 감싸 그 피해를 막고 2초 동안 무적 (40초에 한 번).'},
  {id:'egg',el:'sky',name:'천둥새 알',en:'THUNDERBIRD EGG',desc:'얻고 90초 뒤 알이 깨어 천둥새가 등불 위를 난다. 4초마다 가장 강한 적에게 낙뢰 12P (보스 약점 먼저).',on(){run.eggT=CONFIG.SKY.eggT;}},
  {id:'shard',el:'sky',name:'무지개 조각',en:'RAINBOW SHARD',desc:'레벨업 스탯 카드가 한 단계 높은 등급으로 나올 확률 +25%.'}
);
CURSES.push({id:'tempest',el:'sky',name:'폭풍의 저주',en:'TEMPEST CURSE',desc:'스킬 쿨타임 −35%. 대가: 몬스터 이동 속도 +15%.'});
SHOP.push({id:'seal',name:'봉인 늘리기',desc:'잠수당 봉인 +1',max:3,el:'sky'});
Object.assign(SRC_NAME,{tornado:'회오리',storm:'낙뢰 구름',static:'정전기',feather:'깃털',refract:'굴절',rush:'폭풍 질주',bird:'천둥새',weather:'날씨',skyray:'무지개 광선'});
Object.assign(SRC_COL,{tornado:'#bfe0ff',storm:'#9fd8ff',static:'#9fd8ff',feather:'#f4f8ff',refract:'#ffd8f8',rush:'#bfe8ff',bird:'#ffe07a',weather:'#c8d8ff',skyray:'#ffd8f8'});
/* ---- 달 원소 (달 맵이 열리면 나온다) ---- */
Object.assign(SKILLS,{
  crescent:{el:'moon',name:'초승달 칼날',en:'CRESCENT BLADE',color:'#e8eeff',desc:'가장 빽빽한 무리 쪽으로 초승달 칼날을 던진다 (사거리 380). 몬스터를 꿰뚫으며 날아갔다가 커서로 돌아오고, 갈 때와 올 때 각 7P. 커서를 움직이면 돌아오는 길이 휜다. 이 스킬은 치명타 확률 2배.',evo:[
    {name:'쌍월',en:'TWIN MOONS',desc:'칼날 2개를 V자로 던진다.'},
    {name:'달빛 궤적',en:'MOON TRAIL',desc:'칼날이 지나간 길에 1.5초 동안 달빛 자국이 남아 0.25초마다 0.8P.'},
    {name:'되받기',en:'CATCH',desc:'돌아온 칼날이 커서에 닿는 순간(0.3초 안) 클릭하면 쿨타임 50% 환급.'},
    {name:'반달',en:'HALF MOON',desc:'칼날 크기 +60%, 이 스킬의 치명타 피해 +50%.'},
    {name:'삭망',en:'LUNAR CYCLE',desc:'돌아온 칼날이 반대 방향으로 한 번 더 날아갔다 온다 (2왕복).'},
    {name:'보름달',en:'FULL MOON',desc:'날아간 칼날이 끝에서 보름달 고리로 펼쳐져 3초 동안 그 자리에서 돌며 무리를 베고, 고리가 초승달 4개로 갈라져 돌아온다.'}]},
  glade:{el:'moon',name:'달윤슬',en:'MOONGLADE',color:'#cfe0ff',desc:'커서 자리에 달빛이 0.8초 동안 고이며 커서를 천천히 따라오다가 은빛으로 반짝인다 (반경 70). 가운데에 맞을수록 피해가 크다: 중심 18P, 가장자리 8P.',evo:[
    {name:'잔잔한 물',en:'STILL WATER',desc:'고이는 시간 0.8 → 0.5초, 반경 +25%.'},
    {name:'은빛 이슬',en:'SILVER DEW',desc:'반짝인 자리에 3초 동안 이슬이 맺혀, 그 위 몬스터가 받는 치명타 확률 +20%.'},
    {name:'물수제비',en:'SKIPPING STONE',desc:'반짝임이 0.4초 간격으로 3번 이어진다 (2·3번째는 70% 피해, 매번 커서 쪽으로 옮겨 간다).'},
    {name:'물그림자',en:'REFLECTION',desc:'맞은 몬스터의 물에 비친 그림자가 1초 뒤 한 번 더 피해를 받는다 (처음 피해의 50%, 처음이 치명타였으면 100%).'},
    {name:'월장석',en:'MOONSTONE',desc:'처치한 자리에서 작은 윤슬이 한 번 더 반짝인다 (반경 40, 6P). 최대 6번 이어진다.'},
    {name:'달의 바다',en:'SEA OF THE MOON',desc:'5초 동안 커서 주위 반경 300이 은빛 수면이 되어 윤슬 24개가 차례로 반짝이고 (각 4.5P), 마지막에 커서 위치에서 큰 윤슬이 반짝인다 (반경 160, 30P).'}]},
  moth:{el:'moon',name:'월광 위성',en:'LUNAR SATELLITES',color:'#cfe0ff',desc:'고리를 두른 작은 달 위성 4개가 6초 동안 등불 주위를 돌며, 0.6초마다 가까운 무리로 내려가 월광 파동을 일으킨다: 반경 80에 1.2P, 일반 몬스터는 0.3초 멈춘다.',evo:[
    {name:'넓은 궤도',en:'WIDE ORBIT',desc:'파동 반경 +30%.'},
    {name:'빛 결정',en:'LIGHT CRYSTAL',desc:'파동을 5번 일으킬 때마다 빛 결정 1개가 떨어진다. 커서로 주우면 등불 +3.'},
    {name:'편대 강하',en:'FORMATION',desc:'위성들이 2초마다 가장 빽빽한 무리로 함께 내려가 한꺼번에 파동을 일으킨다 (그 자리에 3P).'},
    {name:'쌍둥이 궤도',en:'TWIN ORBIT',desc:'위성이 8개로 늘어난다 (파동 간격 절반).'},
    {name:'공명',en:'RESONANCE',desc:'빛 결정을 주우면 5초 동안 펄스 피해 +20%, 결정 회복 +2.'},
    {name:'인공 달',en:'ARTIFICIAL MOON',desc:'커서 위로 두 겹 고리를 두른 인공 달이 내려와 8초 동안 머문다. 1초마다 화면 전체 몬스터에게 월광 파동 1.3P (일반 몬스터는 0.2초 멈춤), 떠날 때 큰 빛 결정을 남긴다 (등불 +15).'}]}
});
TECHS.push(
  {id:'ward',el:'moon',name:'월광 보호막',en:'MOONLIGHT WARD',max:3,color:'#e0e8ff',desc:'12초마다 보호막이 1겹 차오른다. 보호막은 등불이 받는 피해 1번을 막고 깨지며, 깨질 때 주변에 은빛 파동 (펄스 ×2).',v:l=>'최대 '+l+'겹'},
  {id:'bell',el:'moon',name:'은방울',en:'SILVER BELL',max:3,color:'#f0f4ff',desc:'치명타 확률이 오른다. 치명타로 처치하면 10% 확률로 경험치 구슬이 하나 더 떨어진다.',v:l=>'치명타 확률 +'+(4*l)+'%'},
  {id:'tides',el:'moon',name:'밀물 썰물',en:'TIDES',max:3,color:'#a8c8ff',desc:'8초 주기로 밀물(4초, 펄스 반경 증가)과 썰물(4초, 펄스 피해 증가)이 번갈아 온다. 등불 둘레의 물결 무늬로 지금 상태가 보인다.',v:l=>'각 +'+(12*l)+'%'},
  {id:'shadow',el:'moon',name:'그림자 분신',en:'SHADOW ECHO',max:2,color:'#a898e8',desc:'스킬을 쓰면 1.5초 뒤 그림자가 같은 자리에서 같은 스킬을 한 번 더 쓴다.',v:l=>'위력 '+[35,55][l-1]+'%'}
);
SYNERGY.push(
  {id:'tidal',name:'조석의 수호',en:'TIDAL GUARD',a:'ward',b:'tides',desc:'밀물 동안 보호막이 2배 빨리 차오르고, 썰물 동안 보호막이 깨지면 은빛 파동 피해 ×2'},
  {id:'lucky',name:'행운의 그림자',en:'LUCKY SHADOW',a:'bell',b:'shadow',desc:'그림자가 쓴 스킬의 치명타 확률 +15%. 그림자 스킬에서 치명타가 터지면 그 한 방은 원래 위력(100%)'}
);
RELICS.push(
  {id:'elixir',el:'moon',name:'항아의 불사약',en:"ELIXIR OF CHANG'E",desc:'최대 등불 +15. 등불이 30% 아래로 떨어지면 5초 동안 초당 등불 +3 (구역마다 한 번).',on(){const M=CONFIG.MOON;run.lanternMax+=M.elixMax;run.lantern+=M.elixMax;}},
  {id:'cassia',el:'moon',name:'계수나무 가지',en:'CASSIA BRANCH',desc:'레벨업 카드가 1장 더 나온다.'},
  {id:'mirror',el:'moon',name:'달의 거울',en:'MOON MIRROR',desc:'치명타가 터지면 그 피해의 50%가 가까운 다른 몬스터 1마리에게 비친다.'}
);
CURSES.push({id:'wolf',el:'moon',name:'늑대의 저주',en:'WEREWOLF CURSE',desc:'40초마다 15초 동안 늑대의 시간: 모든 피해 +60%, 펄스 간격 −20%. 대가: 나머지 25초 동안 모든 피해 −20% (달의 위상이 도는 맵에서는 보름달에 맞춰진다).'});
/* 아르카나 — 잠수 전에 한 장 골라 그 잠수의 규칙을 바꾼다 (달이 열리면 4장, 나머지는 조건을 이루면) */
const ARCANA=[
  {id:'fool',num:'0',name:'바보',en:'THE FOOL',desc:'레벨업 카드를 고르지 않고 무작위로 바로 받는다. 대신 경험치 +40%, 스탯 카드가 한 단계 높은 등급으로 나올 확률 +30%.'},
  {id:'magician',num:'I',name:'마법사',en:'THE MAGICIAN',desc:'스킬을 쓸 때마다 다른 스킬의 쿨타임 −1.5초.'},
  {id:'chariot',num:'VII',name:'전차',en:'THE CHARIOT',desc:'커서를 빠르게 움직일수록 모든 피해가 오른다 (최대 +40%). 1초 넘게 멈춰 있으면 −20%.'},
  {id:'moon',num:'XVIII',name:'달',en:'THE MOON',desc:'달의 위상이 모든 맵에서 돌아간다.'},
  {id:'hermit',num:'IX',name:'은둔자',en:'THE HERMIT',desc:'레벨업 카드에 스킬 강화가 나오지 않는다 (보물상자로만). 대신 패시브 피해 +30%, 스탯 카드 효과 +30%.',cond:'한 잠수에서 패시브 6종을 최대 레벨로'},
  {id:'wheel',num:'X',name:'운명의 수레바퀴',short:'수레바퀴',en:'WHEEL OF FORTUNE',desc:'보물상자가 2배 자주 나오지만, 열 때마다 4분의 1 확률로 저주가 함께 붙는다.',cond:'저주 3개를 가진 채 맵 클리어'},
  {id:'death',num:'XIII',name:'죽음',en:'DEATH',desc:'처치할 때 5% 확률로 그림자 폭발 (반경 70, 펄스 ×3). 폭발끼리 이어질 수 있다. 대신 최대 등불 −20%.',cond:'한 잠수에서 5,000마리 처치'},
  {id:'world',num:'XXI',name:'세계',en:'THE WORLD',desc:'원소 조화 단계가 하나씩 낮아진다 (2·4·6개 → 1·3·5개).',cond:'다섯 원소 보너스를 각각 한 번씩 6개 단계로 켜기'}
];
Object.assign(SRC_NAME,{crescent:'초승달 칼날',glade:'달윤슬',moth:'월광 위성',ward:'월광 보호막',shadow:'그림자 분신',mirror:'달의 거울',death:'죽음',moonblade:'초승달 조각'});
Object.assign(SRC_COL,{crescent:'#e8eeff',glade:'#cfe0ff',moth:'#c8f5d8',ward:'#e0e8ff',shadow:'#a898e8',mirror:'#dfe4f6',death:'#8a7ac8',moonblade:'#f0f4ff'});
/* ---- 별 원소 (우주 맵이 열리면 나온다) ---- */
Object.assign(SKILLS,{
  nova:{el:'star',name:'초신성',en:'SUPERNOVA',color:'#ffd27a',desc:'스킬 키를 누르고 있으면 커서 위에서 별이 부풀고(최대 2.5초), 떼면 폭발한다: 반경 80 → 260, 피해 6P → 36P (모은 만큼). 짧게 눌러도 작은 폭발이 나간다. 모으는 동안 펄스 간격 +50%.',evo:[
    {name:'적색 거성',en:'RED GIANT',desc:'최대 충전 시간 2.5 → 1.8초 (위력 같음).'},
    {name:'성운',en:'NEBULA',desc:'폭발 자리에 5초 동안 성운이 남는다. 안의 몬스터는 40% 느려지고 0.5초마다 1P.'},
    {name:'완벽한 붕괴',en:'PERFECT COLLAPSE',desc:'최대 충전 직후 0.3초 안에 떼면 완벽한 붕괴: 피해 ×1.25, 쿨타임 25% 환급. 바깥 고리가 안쪽 고리에 겹치는 순간이 신호다.'},
    {name:'중성자별',en:'NEUTRON STAR',desc:'폭발 뒤 그 자리에 4초 동안 중성자별이 남아 주변 일반 몬스터를 끌어당기며 0.3초마다 1P.'},
    {name:'감마선 폭발',en:'GAMMA-RAY BURST',desc:'폭발 순간 위아래로 화면을 가로지르는 빛줄기 2개 (각 폭발 피해의 60%).'},
    {name:'극초신성',en:'HYPERNOVA',desc:'최대 충전 뒤에도 1.5초 더 누르고 있으면 극초신성: 화면 전체가 최대 폭발 피해의 45%를 받고, 남은 자리에 블랙홀이 태어난다.'}]},
  orbit:{el:'star',name:'행성 궤도',en:'PLANET ORBIT',color:'#ffc27a',desc:'작은 행성 3개가 6초 동안 등불 둘레(반경 110)를 일정한 원으로 돌며 닿는 적에게 3.2P (같은 적은 0.3초에 한 번). 궤도 중심은 커서를 부드럽게 따라간다. 지속 중에 키를 다시 누르면(또는 시간이 다 되면) 행성이 가장 가까운 적에게 날아가 5P로 부딪힌다.',evo:[
    {name:'고리',en:'RINGS',desc:'행성 +2개.'},
    {name:'넓은 궤도',en:'WIDE ORBIT',desc:'공전 반경 110 → 150, 행성이 30% 커진다.'},
    {name:'혜성 꼬리',en:'COMET TAIL',desc:'날려 보낸 행성이 꼬리를 남기며 몬스터를 꿰뚫고, 충돌 피해 ×2. 꼬리에 닿은 적도 피해를 받는다.'},
    {name:'중력 포획',en:'CAPTURE',desc:'행성마다 닿은 일반 몬스터 1마리를 붙잡아 함께 돌린다. 붙잡힌 몬스터가 다른 몬스터와 부딪히면 둘 다 2P.'},
    {name:'이중 궤도',en:'DOUBLE ORBIT',desc:'바깥쪽에 두 번째 궤도가 생겨 반대 방향으로 돈다 (행성 수 그대로 하나 더).'},
    {name:'행성계',en:'PLANETARY SYSTEM',desc:'작은 달 2개씩을 거느린 큰 행성 4개가 된다 (달도 닿으면 1P). 날려 보내면 행성이 터지며 작은 달들이 사방으로 흩어져 다시 날아간다 (각 3P).'}]},
  worm:{el:'star',name:'웜홀',en:'WORMHOLE',color:'#b8a4ff',desc:'6초 동안 커서 자리에 입구(반경 60), 가장 빽빽한 무리 위에 출구가 열린다. 입구 안에서 터진 클릭 펄스가 출구에서도 70% 위력으로 터지고, 입구에 닿은 일반 몬스터는 출구로 옮겨진다 (도착 3P). 0.5초마다 입구 가장자리가 찢기며 6P, 출구는 시공 파동을 내뿜는다 (반경 85, 5P). 보스가 있으면 출구 하나는 보스 위에 열린다.',evo:[
    {name:'넓은 입구',en:'WIDE MOUTH',desc:'입구·출구 반경 +40%.'},
    {name:'되먹임',en:'FEEDBACK',desc:'출구 펄스 위력 70 → 120%.'},
    {name:'흡입',en:'INFLOW',desc:'입구가 반경 140 안의 일반 몬스터를 천천히 빨아들인다.'},
    {name:'시공 일그러짐',en:'DISTORTION',desc:'웜홀을 지나거나 출구 파동에 맞은 몬스터는 3초 동안 30% 느려지고 받는 피해 +20%.'},
    {name:'다중 출구',en:'MULTI-EXIT',desc:'출구가 3개 (빽빽한 무리 상위 3곳). 펄스와 파동이 세 곳에서 함께 터진다.'},
    {name:'시공의 다리',en:'SPACETIME BRIDGE',desc:'웜홀이 열려 있는 동안 내가 쓰는 다른 스킬도 가장 큰 출구에서 50% 위력으로 한 번 더 발동한다.'}]}
});
TECHS.push(
  {id:'well',el:'star',name:'중력 우물',en:'GRAVITY WELL',max:3,color:'#ffd88a',desc:'등불 주위 반경 200 안의 일반 몬스터가 느려지고(가까울수록 더), 그 안의 몬스터에게 주는 피해가 오른다.',v:l=>'이동 −'+(10*l)+'% · 피해 +'+(5*l)+'%'},
  {id:'dilate',el:'star',name:'시간 지연',en:'TIME DILATION',max:3,color:'#e8d8ff',desc:'남아 있는 스킬(구름·회오리·씨앗·위성·성운·블랙홀 등)의 지속 시간이 늘어난다.',v:l=>'지속 +'+(15*l)+'%'},
  {id:'birth',el:'star',name:'별의 탄생',en:'STARBIRTH',max:3,color:'#fff0c0',desc:'레벨업할 때 등불에서 새 별이 태어나며 화면 전체 몬스터에게 별빛 섬광.',v:l=>'펄스 ×'+(l+1)},
  {id:'rays',el:'star',name:'우주 방사선',en:'COSMIC RAYS',max:3,color:'#ffe6a0',desc:'1초마다 화면의 무작위 몬스터가 우주선을 맞아 1P와 3초 피폭 — 피폭된 몬스터는 받는 피해 +10%.',v:l=>(l+1)+'마리'}
);
SYNERGY.push(
  {id:'still',name:'정지된 별',en:'STILL STAR',a:'well',b:'dilate',desc:'중력 우물 안에서는 내 설치물·소환물이 2배 오래 남고, 우물의 감속이 ×1.5'},
  {id:'pulsar',name:'펄서',en:'PULSAR',a:'birth',b:'rays',desc:'별빛 섬광에 맞은 몬스터가 모두 피폭되고, 피폭된 몬스터가 죽으면 가까운 3마리에게 피폭이 옮는다'}
);
RELICS.push(
  {id:'meteor',el:'star',name:'운석 핵',en:'METEORITE CORE',desc:'모든 폭발·범위 공격의 반경 +25% (클릭 펄스 제외).'},
  {id:'compass',el:'star',name:'공허 나침반',en:'VOID COMPASS',desc:'보물상자·정령·교신·별자리 같은 이벤트가 나타나면 등불 곁의 작은 별이 방향을 가리키고, 이벤트에서 얻는 경험치·버프 지속 +50%.'},
  {id:'record',el:'star',name:'황금 레코드',en:'GOLDEN RECORD',desc:'레벨업할 때마다 이번 잠수 동안 모든 피해 +1% (최대 +40%).'}
);
CURSES.push({id:'void',el:'star',name:'공허의 저주',en:'VOID CURSE',desc:'모든 피해 +40%. 대가: 레벨업 카드가 1장 줄어든다.'});
Object.assign(SRC_NAME,{nova:'초신성',orbit:'행성 궤도',worm:'웜홀',well:'중력 우물',birth:'별의 탄생',rays:'우주 방사선',meteor:'유성',cst:'별자리'});
Object.assign(SRC_COL,{nova:'#ffd27a',orbit:'#ffc27a',worm:'#b8a4ff',well:'#ffd88a',birth:'#fff0c0',rays:'#ffe6a0',meteor:'#ffcf5e',cst:'#ffe9a8'});
