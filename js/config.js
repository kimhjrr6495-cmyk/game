'use strict';
/* ABYSS LANTERN — 설정값 (CONFIG), 구역, 생물 기본값 */
/* ============ 1. CONFIG / 데이터 테이블 ============ */
const CONFIG={
  SAVE_KEY:'abyss_lantern_v1',MAPS_OPEN:true,DEV:true,/* true: 일시정지 화면에 개발자 설정(스킬·진화 단계 바로 바꾸기)을 보여 준다. 출시 전에 false로 *//* true: 모든 맵을 처음부터 열어 둔다(테스트용). false: 맵을 깨야 다음 맵이 열린다 */
  DT_MAX:1/30,DEPTH_RATE:9.5,CELL:96,AOE_PER_FRAME:150,CHAIN_GEN_MAX:4,
  PULSE:{dmg:1,radius:34,interval:0.16,crit:0.05,critMul:2,minGap:0.045,scatterR:1.8,scatterF:46,knock:18},
  CAP:{creatures:900,particles:2500,motes:400,nums:120,sparks:40,infected:120,rings:500,motesPerFrame:14},
  SPAWN:{base:45,perZone:25,perSec:0.15,max:280,fade:0.4,perFrame:5,bossMul:0.5,title:70},
  /* 웨이브 (뱀파이어 서바이벌 방식) — on:false 로 바꾸면 예전 방식(시간에 따라 꾸준히 증가)으로 돌아간다.
     t: 시작 시각(초) · n: 화면에 유지할 마릿수 · hp: 체력 배율(구역 배율에 곱함) · lum: 경험치 배율 · feat: 많이 나오는 생물 · swarm: 시작할 때 화면을 가로지르는 무리 */
  WAVES:{on:true,featMul:3,swarmBase:28,swarmPerZone:10,swarmSpd:2.6,swarmHp:0.6,list:[
    {t:0,n:12,hp:1,lum:1},{t:15,n:25,hp:1,lum:1},{t:35,n:45,hp:1.15,lum:1,feat:'jelly'},{t:55,n:75,hp:1.2,lum:1.1,swarm:'plankton'},{t:75,n:100,hp:1.25,lum:1.25,swarm:'plankton'},
    {t:90,n:35,hp:1,lum:1,feat:'eel'},{t:110,n:60,hp:1.1,lum:1},{t:135,n:95,hp:1.2,lum:1.2,feat:'spore'},{t:160,n:135,hp:1.25,lum:1.4,swarm:'eel'},{t:180,n:165,hp:1.3,lum:1.6,swarm:'jelly'},
    {t:195,n:50,hp:1,lum:1,feat:'shell'},{t:215,n:85,hp:1.1,lum:1},{t:240,n:125,hp:1.2,lum:1.2,feat:'splitter'},{t:265,n:175,hp:1.25,lum:1.4,swarm:'eel'},{t:285,n:205,hp:1.3,lum:1.6,swarm:'phantom'},
    {t:300,n:70,hp:1,lum:1,feat:'urchin'},{t:325,n:115,hp:1.1,lum:1},{t:350,n:165,hp:1.2,lum:1.2,feat:'eel'},{t:375,n:220,hp:1.3,lum:1.4,swarm:'eel'},{t:395,n:255,hp:1.35,lum:1.6,swarm:'jelly'}],
    endless:[{o:0,n:90,hp:1,lum:1},{o:20,n:160,hp:1.1,lum:1.2},{o:40,n:240,hp:1.2,lum:1.5,swarm:'eel'}],endlessLen:60},
  LEVEL:{base:20,growth:1.2,skill2:6,techFrom:2,techChance:0.30,eye:0.04,slow:0.15,rare:0.14,legend:0.035,evoBase:0.05,evoPity:0.02,evoMax:0.35},
  PACE:{idle:20,count:40,frac:0.02,cd:30},
  FUSION:{cd:45,storm:{r:200,dmg:14,chains:6,jumps:10,range:190,bolt:4},sing:{dur:3,vis:190,cr:320,dmg:30},
    sun:{dur:4,r:170,tick:0.2,dmg:1.5,spokeTick:0.25,spoke:2.5,spin:1.1,endR:220,endDmg:12},thunder:{dur:4,r:260,strike:0.1,bolt:4,cr:200,dmg:14},
    lattice:{rows:5,cols:6,gap:0.07,dmg:8,hw:14},horizon:{dur:3.2,vis:180,beam:3,beamTick:0.2,spin:3.9,cr:220,dmg:16}},
  LANTERN:{max:100,low:0.3,miss:20,bite:15,enrage:4,levelHeal:3,wick:15,metaWick:10,deathFade:1.2,ember:0.4,emberDmg:6},
  EVENT:{dev:[12,35,45],prism:[70,100,70,100],clam:[25,30,45],group:[35,40,55]},
  DEVOURER:{time:14,gold:0.3,rainbow:0.1,hpMul:[1,1.6,2.3,2.6],extraTime:1.5,early:22,floor:6,focus:4.5,lum:30,appear:1,stop:0.06},
  PRISMJ:{hp:30,time:10,lum:40,dash:[1.5,2.3],stop:0.06},
  CLAM:{hp:12,life:26,buff:14,purgeHeal:15,purgeDmg:3},
  SCHOOL:{count:120,lum:0.5,speed:120},GOLD:{count:30,lum:5,hp:0.5,life:12},
  BOSS:{time:420,warn:390,rx:150,ry:112,lureR:26,focus:32,aoeShare:6,hpMin:3000,hpMax:90000,weak:2.5,chainMul:0.35,gazeSpin:0.5,gazeHit:5,gazeTick:0.4,gazeW:16,watchSnap:6,waveEvery:4,waveSpeed:240,waveW:14,waveDmg:10,waveGap:0.55,choirSummon:14,choirN:6,starHold:3,biteEvery:5,biteR:120,biteT:0.9,biteSnap:0.12,tripleGap:0.35,summonEvery:12,summonN:20,enrageAt:90,rise:1.5,stop:0.25,slow:1.2,slowScale:0.3,rings:12,motes:300},
  TECH:{chainR:44,chainRAdd:16,chainDmg:0.5,chainDelay:0.06,afterDelay:0.4,after:[0.6,0.8,1],fireN:[2,3,4,5],fireOrbit:60,fireCd:0.7,fireRange:320,fireDmg:0.45,
    spark:[0.25,0.35,0.45],sparkSpeed:420,sparkLife:2,sparkDmg:0.9,imploR:1.3,imploPull:220,sporeDur:4,spore:[0.35,0.5,0.7],sporeR:80,sporeTick:0.25,
    tow:[2.2,3],towF:150,lensAdd:0.15,lensMax:6,lensT:1.5,depthCd:[4.5,3.8,3.2],depthWarn:0.6,depthR:90,depthDmg:4,denseSample:40,denseR:110,
    beaconLen:[220,280,340],beaconPeriod:2.4,beaconTick:0.15,beaconDmg:0.4,resoDelay:0.3,resoMul:0.5,carrierMul:1.3,snipeMul:2},
  SKILL:{flare:{cd:10,evoCdMul:[1,1,1,1,1,2],delay:0.45,r:115,dmg:6,subN:4,subGap:0.15,subDist:0.7,subMul:0.45,zoneT:4,zoneR:0.8,zoneTick:0.25,zoneDmg:0.6,zoneSlow:0.4,novaR:1.5,novaD:2,novaKills:12,novaRefund:0.5,
      stickR:260,stickMul:1,charges:2,fallN:14,fallGap:0.06,fallWarn:0.4,fallR:100,fallDmg:12,fallStick:1},
    current:{cd:10,jumps:8,range:130,dmg:3,gap:0.035,hvJumps:14,hvRange:170,dblDelay:0.2,dblMul:0.6,autoCd:3,autoJumps:8,autoRange:260,
      shockT:3,shockJumps:3,shockRange:130,shockDmg:1.5,capPer:0.12,capRate:0.8,scJumps:80,scRange:200,scLeap:3,scGap:0.02,scGrow:0.06,scGrowMax:5,scDbl:1,scLure:10,scFork:10,scForkN:8,scAuto:12},
    /* 음파: 고리(ringT초 동안 반경 r까지) · 표식(markT초, 받는 피해 +markMul) · 반향 · 3연속 고리와 기절 · 연쇄 음파 · 심해 지도 · 고래낙하 */
    sonar:{cd:9,ringT:1,r:420,dmg:2,markT:6,markMul:0.2,echoT:0.8,echoMul:0.6,critAdd:0.3,rings:3,ringGap:0.3,stun:0.6,pingR:120,pingT:0.35,pingMax:24,mapPer:0.02,mapMax:0.4,
      whaleDelay:0.25,whaleT:1.5,whaleR:70,whaleMark:25,whaleDmg:10,whaleBoss:3,whaleTurn:2.4},
    /* 아귀의 덫: 미끼(dur초) · 끌어당김(pullR, pull) · gather마리가 gatherR 안에 모이면 턱이 닫힘(biteR, dmg) · 출혈 · 사냥 연쇄 · 독 · 미끼 비 · 아가리 */
    lure:{cd:12,dur:5,bossT:1,pullR:260,pull:240,gather:8,gatherR:90,biteR:90,dmg:12,closeT:0.28,bigR:1.4,bigDur:1,fangMul:1.5,bleedT:3,bleedDps:1,huntDur:3,
      venomN:2,venomR:170,venomGen:3,rainN:3,rainMul:0.4,rainDist:190,rainR:0.6,rainGather:5,mawR:220,mawDmg:40,mawExec:0.2,mawT:0.45},
    /* 덩굴 채찍: n방향 덩굴(len, 굵기 hw)이 grow초에 뻗어 일반 몬스터를 root초 묶음 · 가시(받는 피해 +) · 가시밭 · 휘감기 · 흡수 · 개화 · 세계수의 뿌리 */
    vine:{cd:8,n:5,len:220,hw:14,grow:0.22,hold:0.5,dmg:8,root:1.2,thornMul:0.25,briarT:3,briarTick:0.25,briarDmg:0.9,n3:8,root3:2,drainPer:0.5,drainMax:5,
      bloomR:90,bloomRoot:1.2,bloomDmg:3,bloomGen:3,worldDelay:0.35,worldDmg:20,worldRoot:2.5},
    /* 씨앗 심기: 씨앗(최대 max, life초)이 grow초에 새싹→꽃봉오리→개화 · 가시(1·2발) · 꽃가루 폭발 · 빛꽃 · 군락 · 꽃잠 · 씨앗 폭탄 · 고대 수목 */
    seed:{cd:6,max:3,max3:5,life:20,grow:8,range:340,thornT:1,thornDmg:0.6,shotSpd:520,bloomT:2,bloomR:120,bloomDmg:2,fertile:1.4,glowT:1,glowDmg:0.6,glowRange:520,
      colonyR:150,colonyMul:1.5,sleepR:70,sleepHp:0.3,sleepT:0.3,burstN:3,burstR:120,burstDmg:10,treeT:30,treeShot:0.5,treeDmg:0.8,treeR:130,treeHeal:1},
    /* 도깨비불: n개가 dur초 동안 스스로 적을 찾아 부딪힘(dmg + burnT초 화상) · 무리 · 혼불 · 홀림 · 혼구슬 · 떠도는 불 · 불빛 행렬 */
    wisp:{cd:10,n:3,flock:5,dur:8,spd:280,dmg:2,burnT:2,burnDps:1,hitCd:0.35,begT:2,begR:60,begDps:6,soulR:160,orbChance:0.1,orbLum:12,wander:4,
      procN:30,procDmg:24,procSpd:420,procR:30},
    tornado:{cd:12,dur:5,r:90,spd:60,tick:0.2,dmg:1,fall:5,capMax:30,gustSpd:1.4,gustR:1.2,fallMul:2,stun:0.5,boltT:0.4,boltDmg:3,eyeDur:3,orbitR:120,orbitSpd:1.6,
      superDur:6,superR:0.17,superMerge:0.8,superSpd:45,superBoltT:0.22,hailT:0.1,hailR:40,hailDmg:3},
    storm:{cd:12,dur:7,r:120,iv:0.6,delay:0.3,dmg:4,hitR:34,iv1:0.4,rMul1:1.2,forkN:2,forkDmg:3,forkR:150,clapPer:0.6,clapMax:18,clapStun:0.6,rodMul:2,growR:220,
      miniT:3,miniMax:8,miniIv:0.5,miniR:60},
    mael:{cd:15,dur:2.6,r:150,cr:120,dmg:10,bigR:1.3,bigDur:3.6,crushTick:0.3,crushDmg:0.5,crushPer:0.04,crushMax:2,crushBoss:12,twinAt:1.5,twinMul:1.4,pull:520,
      tideSpd:170,tideDur:1,rewPer:0.2,rewMax:0.3,gateWave:0.6,gatePull:900,gateDelay:0.75,gateMul:1.2,gateR:1.35},
    prism:{cd:12,evoCd:[0,0,0,0,4,3],width:26,dmg:7,warn:0.12,show:0.35,tilt:0.5,bounces:3,crystT:1.2,crystMul:1.25,shatterR:55,shatterDmg:2,sweepT:1.2,sweepHit:0.3,convDelay:0.35,convW:60,convDmg:18,convBounce:5,convShow:0.55,
      burnT:3,burnTick:0.25,burnDmg:1,shardT:6,shardTick:0.45,shardDmg:2.4,shardW:10,shardSide:0.45,shardSpread:0.42}},
  /* 숲 원소: 패시브 · 유물 · 저주 · 정령 구출 · 원소 조화 */
  FOREST:{stillT:1,stillMove:6,rootPulse:0.15,rootHeal:0.5,thornR:150,thornMul:4,bloomCh:0.03,bloomHeal:4,bloomLife:10,bloomMax:8,huntMul:0.2,huntStack:0.05,huntMax:5,huntT:30,
    barkDmg:0.7,barkR:1.5,seedMax:20,seedHeal:2,hatMiss:0.2,hornMul:0.8,briarDmg:1.3,briarN:50,briarCost:3,
    spiritFirst:30,spiritGap:[35,55],spiritLife:12,spiritHp:0.8,spiritMax:3,spiritLv2:1.6,greenT:5,greenHeal:2,redT:0.8,redDmg:2,yellowLum:0.15,whiteCd:0.1,
    deepR:1.08,deepMark:1.25,deepBubble:0.1,deepBubbleR:70,forestHeal:0.3,forestSum:1.3,forestRoot:1.5,forestFlower:0.02},
  SKY:{tailSpd:500,tailPulse:0.08,tailCd:0.08,staticN:[20,16,12],staticK:[3,4,5],staticDmg:2,staticR:320,featherN:[6,9,12],featherDmg:1.5,featherSpd:620,featherLife:0.9,
    refrCh:[0.2,0.3,0.4],refrMul:0.5,refrCd:0.3,refrR:220,rushTrail:0.5,rushDmg:1,rushHit:0.25,wingsMul:1.5,
    veilT:2,veilCd:40,eggT:90,birdT:4,birdDmg:12,shardCh:0.25,tempCd:0.65,tempSpd:1.15,
    skyCd:0.92,skyLift:1.3,skyRays:3,skyRayDmg:3,
    wxT:75,wxWarn:3,wxW:{clear:0.3,gale:0.2,storm:0.2,fog:0.15,aurora:0.15},clearLum:1.1,galeSpd:0.25,galeSize:1.3,stormT:6,stormN:3,stormMul:3,stormElec:1.3,fogSpd:0.85,fogLum:1.2,auroraCd:0.8,auroraBeam:1.2,auroraPrism:0.5,
    seals:2,skipLum:0.3,arcMinS:4,arcMinT:10},
  CURSE:{chance:0.12,fromLv:4,pactDmg:1.35,pactLantern:25,greedLum:1.5,frenzyInt:0.75,frenzyR:0.8,darkCrit:0.2,darkLight:0.55,predInt:0.7,predHp:1.5},
  GUARD:{lead:14,focus:9,aoeShare:1.2,floor:40,snapEvery:[4,5,3.2],snapR:95,snapDmg:10,summonEvery:6,summonN:8,heal:15,lum:60,stop:0.08},
  ENDLESS:{bossEvery:120,tier:30,hpStep:0.35,bossStep:0.6,warn:30,heal:30,pressure:0.4},
  MOB:{shellCycle:3.5,shellShut:1.5,ghostCycle:3.5,ghostGone:1.5,anglerHit:5,anglerR:12,anglerMax:3,anglerEvery:4,mineR:80,mineDmg:4,splitGen:2},
  RELIC:{heartMax:40,heartHeal:3,twinMul:0.5,hungryPer:0.002,hungryMax:1,glassDmg:1.6,glassLantern:0.5,chronoCd:0.7,gillLum:1.4,gillBuff:2,echoChance:0.35,
    starCd:4,starN:5,starR:50,starDmg:6,eyeMul:1.5,eyeHeal:10,overN:10,overDmg:3,overR:2,ward:0.7},
  SHAKE:{max:10,decay:1.6,skill:0.25,devourer:0.5},
  FLASH:{max:0.3,boss:0.6},
  AUDIO:{lp:3200,lpLow:1200,voices:10,master:0.8,music:0.18,musDuck:0.5,musWet:0.6},
  PEARL:{depth:300,level:5,boss:20},SHOP_COST:[5,10,20,35,55],
  HOME_W:2,/* 지금 맵과 같은 원소의 스킬·패시브 카드가 나올 확률 배율 */
  CARD_LOCK:0.5,CARD_STAGGER:60,FPS_LOW:45,PMUL_STEP:0.85,PMUL_MIN:0.4
};
let ZONES=[
  {name:'박광층',en:'TWILIGHT',t:0,hp:1,lum:1,top:'#0b2a4a',bot:'#061528',mix:{plankton:80,jelly:14,eel:6}},
  {name:'심해층',en:'MIDNIGHT',t:90,hp:3,lum:2.4,top:'#071a33',bot:'#030a18',mix:{plankton:58,jelly:10,darter:9,spore:8,shell:6,eel:5,mine:4}},
  {name:'심연층',en:'ABYSS',t:195,hp:8,lum:5.5,top:'#050d20',bot:'#02050d',mix:{plankton:48,jelly:9,darter:8,spore:7,urchin:8,shell:5,splitter:6,phantom:5,mine:4}},
  {name:'초심해층',en:'HADAL',t:300,hp:20,lum:12,top:'#04060f',bot:'#010103',mix:{plankton:36,jelly:12,darter:7,spore:6,urchin:12,shell:5,splitter:6,phantom:6,angler:6,eel:4}}
];
const ENDZ={name:'무한 심연',en:'ENDLESS',t:0,hp:20,lum:12,top:'#06040f',bot:'#000002',mix:ZONES[3].mix};
function Z(){return run.endless?ENDZ:ZONES[run.zone];}
function gkey(m,k){return m?'g'+m+'_'+k:'g'+k;}
const CREATURES={
  plankton:{r:[3,5],hp:1,lum:1,color:'#bff6ff',spd:[8,20]},
  jelly:{r:11,hp:4,lum:5,color:'#b79cff',spd:[14,22]},
  darter:{r:6,hp:2,lum:3,color:'#4be3c9',spd:[9,15]},
  spore:{r:9,hp:3,lum:3,color:'#8dffb5',spd:[6,12]},
  urchin:{r:13,hp:9,lum:15,color:'#8fa3c8',spd:[5,9],cap:0.34},
  gold:{r:[3.5,5],hp:1,lum:1,color:'#ffe9a8',spd:[10,22]},
  devourer:{r:34,hp:1,lum:0,color:'#ff5d73',spd:[7,11],sp:1},
  prismj:{r:18,hp:1,lum:0,color:'#ffffff',spd:[14,20],sp:2},
  clam:{r:16,hp:1,lum:0,color:'#ffe9a8',spd:[5,8],sp:3},
  shell:{r:10,hp:6,lum:9,color:'#7fd0c0',spd:[6,10]},
  splitter:{r:12,hp:8,lum:10,color:'#ff9de2',spd:[8,13]},
  phantom:{r:11,hp:5,lum:8,color:'#d8e6ff',spd:[10,16]},
  angler:{r:9,hp:6,lum:9,color:'#ffb199',spd:[30,40]},
  eel:{r:7,hp:7,lum:10,color:'#9fe8ff',spd:[60,80]},
  mine:{r:10,hp:5,lum:7,color:'#ffc27a',spd:[4,8]},
  guardian:{r:40,hp:1,lum:0,color:'#9fd8ff',spd:[6,9],sp:4},
  cage:{r:24,hp:1,lum:0,color:'#9dffb0',spd:[0,0],sp:5}
};
const T=CONFIG.TECH;
