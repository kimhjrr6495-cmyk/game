'use strict';
/* ABYSS LANTERN — 달 묶음: 원소 조화 · 패시브 · 시너지 · 유물 · 저주 · 그림자 분신 · 달의 위상 · 달빛 교신 · 아르카나
   수치는 CONFIG.MOON. 다른 파일에서는 훅 함수(moonP · moonCritCh · moonHurt · moonKill · moonOnCast · shPass …)만 부른다. */

HARM.moon=['치명타 확률 +5%','치명타 피해 +40%','치명타가 터질 때 10% 확률로 작은 초승달 칼날 (3P, 관통)'];
CURSES.find(d=>d.id==='wolf').on=()=>{run.wolf0=run.time;};
const MO={newA:0,full:0,ov:false};
const PHASE_NAME=['초승달 CRESCENT','반달 HALF MOON','보름달 FULL MOON','그믐 NEW MOON'];
const PHASE_DESC=['스킬 쿨타임 −15% · 몬스터 수 −10%','치명타 확률 +10%','모든 피해 +25% · 치명타 피해 ×1.5 · 몬스터가 20% 빨라진다','경험치 +30% · 몬스터가 15% 느려지지만 등불 밖에서는 잘 보이지 않는다'];
const PASSIVE_SRC={chain:1,after:1,firefly:1,spark:1,spore:1,beacon:1,overflow:1,depth:1,thorn:1,static:1,feather:1,refract:1,rush:1,ward:1};

/* ================= 소리 ================= */
const MOON_GAP={dust:0.07,glint:0.04,bell:0.08,blade:0.05,shield:0.2,death:0.1,pool:0.1};
function moonSfx(k){const c=AU.ctx;if(!c||meta.mute)return;const now=c.currentTime,g=MOON_GAP[k]||0.03,key='m_'+k;if(now-(AU.last[key]===undefined?-9:AU.last[key])<g)return;AU.last[key]=now;
  switch(k){
    case'blade':tone(1500,0.2,{to:640,vol:0.03,type:'triangle'});tone(2300,0.14,{to:1300,vol:0.016,delay:0.02});break;
    case'catch':tone(1568,0.25,{vol:0.05,type:'triangle'});tone(2093,0.3,{vol:0.04,delay:0.06,type:'triangle'});tone(2637,0.42,{vol:0.03,delay:0.12});break;
    case'big':tone(220,0.7,{to:440,vol:0.06,type:'triangle'});tone(880,0.8,{vol:0.03,delay:0.1});tone(1320,0.9,{vol:0.02,delay:0.2});break;
    case'pool':tone(660,0.4,{to:990,vol:0.026});break;
    case'glint':{const f=pick([1760,1976,2349,2637]);tone(f,0.28,{vol:0.032,type:'triangle'});tone(f*1.5,0.2,{vol:0.014,delay:0.03});break;}
    case'moth':tone(520,0.45,{to:780,vol:0.03});tone(1040,0.35,{to:1560,vol:0.012,delay:0.08});break;
    case'dust':tone(rnd(2600,3400),0.09,{vol:0.011});break;
    case'flap':tone(140,0.55,{to:70,vol:0.07});tone(2200,0.3,{to:1800,vol:0.012,delay:0.05});break;
    case'bell':{const f=pick([1318,1568,1760,2093]);tone(f,0.7,{vol:0.04,type:'triangle'});tone(f*2.01,0.45,{vol:0.014});break;}
    case'ward':tone(988,0.55,{to:1480,vol:0.05,type:'triangle'});tone(1976,0.5,{vol:0.02,delay:0.04});tone(2960,0.6,{vol:0.012,delay:0.09});break;
    case'shield':tone(1320,0.35,{vol:0.024,type:'triangle'});tone(1980,0.3,{vol:0.01,delay:0.05});break;
    case'shade':tone(196,0.55,{to:147,vol:0.04,type:'triangle'});tone(392,0.4,{to:294,vol:0.015,delay:0.04});break;
    case'signal':tone(1760,0.7,{to:880,vol:0.03,type:'sine'});tone(2637,0.55,{to:1318,vol:0.012,delay:0.06});tone(3520,0.3,{vol:0.006,delay:0.14});break;
    case'glitch':tone(220,0.18,{to:110,vol:0.03,type:'square'});tone(330,0.12,{to:160,vol:0.02,type:'square',delay:0.08});break;
    case'rope':tone(1320,0.14,{to:1760,vol:0.022,type:'sine'});tone(2640,0.1,{vol:0.008,delay:0.06});break;
    case'phase':tone(523,1.4,{vol:0.022});tone(784,1.6,{vol:0.018,delay:0.18});tone(1046,1.8,{vol:0.012,delay:0.36});break;
    case'howl':tone(300,1.5,{to:540,vol:0.035,type:'sawtooth'});tone(312,1.5,{to:556,vol:0.02,type:'triangle',delay:0.05});break;
    case'death':tone(92,0.45,{to:44,vol:0.07,type:'triangle'});break;
    case'arc':tone(659,0.5,{vol:0.03,type:'triangle'});tone(988,0.6,{vol:0.02,delay:0.08});break;
  }}

/* ================= 공용 판정 ================= */
function moonMap(){return!!run&&!run.title&&MAP().id==='moon';}
function phaseOn(){return!!run&&!run.title&&(MAP().id==='moon'||arcOn('moon'));}
function phaseI(){return phaseOn()?run.mph.i:-1;}
function tideFlood(){const T2=CONFIG.MOON.tideT;return(run.clock%T2)<T2/2;}
function wolfOn(){if(!run.curses.wolf||run.title)return false;if(phaseOn())return run.mph.i===2;const M=CONFIG.MOON;return((run.time-(run.wolf0||0))%M.wolfT)>=M.wolfT-M.wolfOn;}
function harmAt(i){return HARM_AT[i]-(run&&arcOn('world')?1:0);}

/* ---- state.js · world.js가 부르는 배율 ---- */
function moonP(){const M=CONFIG.MOON;let m=1;if(phaseI()===2)m*=M.fullDmg;
  if(run.curses.wolf)m*=wolfOn()?M.wolfDmg:M.wolfOff;
  if(run.buffs.sun>0)m*=M.sunMul;
  if(arcOn('chariot'))m*=run.chStill>M.chariotStill?M.chariotPen:1+M.chariotMax*clamp(run.cspd/M.chariotSpd,0,1);
  return m;}
function moonCritCh(){const M=CONFIG.MOON;return M.bellCrit*tl('bell')+(harmTier('moon')>=1?M.harmCrit:0)+(phaseI()===1?M.halfCrit:0);}
function moonCritAdd(){return harmTier('moon')>=2?CONFIG.MOON.harmCritX-1:0;}
function moonCritX(){return phaseI()===2?CONFIG.MOON.fullCritX:1;}
function moonCd(){return phaseI()===0?CONFIG.MOON.crescCd:1;}
function moonLum(){const M=CONFIG.MOON;return(phaseI()===3?M.newLum:1)*(arcOn('fool')?M.foolLum:1);}
function moonPulseR(){const l=tl('tides');return l&&tideFlood()?1+CONFIG.MOON.tideR*l:1;}
function moonPulseInt(){return run.curses.wolf&&wolfOn()?CONFIG.MOON.wolfInt:1;}
function moonPulseMul(){const l=tl('tides');return(l&&!tideFlood()?1+CONFIG.MOON.tideD*l:1)*(run.mothBuff>0?1+CONFIG.SKILL.moth.buffMul:1);}
function moonSpawn(){return phaseI()===0?CONFIG.MOON.crescSpawn:1;}
function moonMobSpd(c){if(c.isBoss)return 1;const p=phaseI();return p===2?CONFIG.MOON.fullSpd:p===3?CONFIG.MOON.newSpd:1;}
function moonChestMul(){return arcOn('wheel')?CONFIG.MOON.wheelMul:1;}
function moonAlpha(c){if(MO.newA<0.01||c.sp||c.ev)return 1;const dx=c.x-S.mx,dy=c.y-S.my,d=dx*dx+dy*dy;if(d<32400)return 1;const k=Math.min(1,(Math.sqrt(d)-180)/160);return 1-(1-CONFIG.MOON.newAlpha)*k*MO.newA;}
function moonDark(){return 0.3*MO.newA;}
function moonPassive(src){return arcOn('hermit')&&PASSIVE_SRC[src]?CONFIG.MOON.hermitMul:1;}

/* ================= 그림자 분신 ================= */
/* 그림자가 쓴 스킬이 만든 개체에는 sh 표시가 붙는다. 스킬 갱신 함수는 shPass로 두 번 (원래 → 그림자) 돌며,
   그림자 차례에는 run.shK(위력 배율)가 걸려 damage()가 피해를 줄이고 'shadow'로 기록한다. schedule · aoe도 배율을 기억한다. */
const SH_ALL=['flares','zones','vortex','beams','shards','slines','sonars','whales','baits','vines','briars','vblooms','vroots','seeds','sproj','wisps','tornados','tfall','hail','storms','smarks','sbolts','scorch','blades','mtrails','glades','dews','refls','moths','mdust','mgrains','novas','nebulae','neutrons','orbits','orbitG','worms'];
function shMul(){const l=tl('shadow');return CONFIG.MOON.shadowMul[Math.max(0,l-1)];}
function shCtx(k,fn){const prev=run.shK,lens=SH_ALL.map(key=>run[key].length);run.shK=k;
  try{fn();}finally{run.shK=prev;for(let i=0;i<SH_ALL.length;i++){const a=run[SH_ALL[i]];for(let j=lens[i];j<a.length;j++)a[j].sh=k||1;}}}
/* 분신(.sh = 위력 배율)이 만든 개체는 배율별로 따로 한 번 더 돌린다 — 그림자 분신 · 시공의 다리 */
function shPass(fn,keys,dt){let any=false;for(let i=0;i<keys.length&&!any;i++){const a=run[keys[i]];for(let j=0;j<a.length;j++)if(a[j].sh){any=true;break;}}
  if(!any){fn(dt);return;}
  const grp=new Map(),nm={};for(const k of keys){const a=run[k],n=[];for(let j=0;j<a.length;j++){const o=a[j];if(o.sh){let g=grp.get(o.sh);if(!g){g={};grp.set(o.sh,g);}(g[k]||(g[k]=[])).push(o);}else n.push(o);}run[k]=n;}
  fn(dt);for(const k of keys)nm[k]=run[k];
  const prev=run.shK;
  for(const[kv,g]of grp){for(const k of keys)run[k]=g[k]||[];run.shK=kv;try{fn(dt);}finally{run.shK=prev;for(const k of keys){const a=run[k];for(let j=0;j<a.length;j++)if(!a[j].sh)a[j].sh=kv;nm[k]=nm[k].concat(a);}}}
  for(const k of keys)run[k]=nm[k];}
function shadowCast(e){const s=e.s;if(!run.skills.includes(s)||run.ended||run.dying>=0)return;const ox=S.mx,oy=S.my;S.mx=e.x;S.my=e.y;
  try{shCtx(e.k,()=>SKILL_CAST[s.id](s,e.x,e.y));}finally{S.mx=ox;S.my=oy;}
  moonSfx('shade');ring(e.x,e.y,10,80,0.45,'#a898e8',2,{a:0.9});ring(e.x,e.y,40,6,0.35,'#5a4a9e',1.4,{a:0.8});burst(e.x,e.y,'#8a78d8',12,170,0.5,2);}
/* castSkill · castFusion 뒤 */
function moonOnCast(s){const M=CONFIG.MOON;
  if(!s.fusion&&tl('shadow')&&run.shq.length<6){run.shq.push({s:s,x:S.mx,y:S.my,t:M.shadowT,k:shMul(),dead:false});run.shades.push({x:S.mx,y:S.my,t:0,dur:M.shadowT+0.6,col:SKILLS[s.id].color,dead:false});}
  if(arcOn('magician')){let any=false;for(const o of hudSkills())if(o!==s&&o.cd>0){o.cd=Math.max(0.001,o.cd-M.magCd);any=true;}
    if(any){ring(S.mx,S.my,8,44,0.3,'#c9b8ff',1.4,{a:0.9,dash:[3,4]});sparks(S.mx,S.my,'#e8e0ff',4,140,0.25,1.2);}}}

/* ================= 치명타 · 처치 · 피해 훅 ================= */
/* 그림자가 쏜 것끼리는 배율이 두 번 걸리지 않도록 다음 판정은 배율 1에서 예약한다 */
function schedPlain(d,fn){const k=run.shK;run.shK=1;schedule(d,fn);run.shK=k;}
function moonCrit(c,tgt,amt,src){const M=CONFIG.MOON;if(run.title)return;
  if(harmTier('moon')>=3&&src!=='moonblade'&&Math.random()<M.harmBladeCh)moonMiniBlade(c.x,c.y);
  if(run.relics.mirror&&src!=='mirror'&&run.mirN<6){const t=findTarget(c.x,c.y,'near',M.mirrorR,new Set([c,tgt]));if(t&&!t.isBoss){run.mirN++;const x=c.x,y=c.y,v=amt*M.mirrorMul;
      schedPlain(0.07,()=>{if(t.dead)return;run.rays.push({w:1.3,glow:true,x1:x,y1:y,x2:t.x,y2:t.y,t:0.22,max:0.22,col:'#e8f0ff',dead:false});drawPop2(t.x,t.y);damage(t,v,'mirror',null);});}}}
function drawPop2(x,y){part(x,y,0,0,0.1,'#ffffff',6,0,0);sparks(x,y,'#e8f0ff',4,160,0.22,1.3);}
function moonKill(c,src,e){const M=CONFIG.MOON;
  if(e&&e.crit&&tl('bell')&&Math.random()<M.bellExtra){const lum=c.lumAbs>0?c.lumAbs:c.lum*lumMul();if(lum>0){spawnMote(c.x,c.y,lum,'#f0f4ff');moonSfx('bell');ring(c.x,c.y,4,30,0.35,'#f0f4ff',1.4,{a:0.9});}}
  if(e&&e.gl&&e.gl.ev>=5)gladeStone(c.x,c.y,e.gl);
  if(arcOn('death')&&Math.random()<M.deathCh){const x=c.x,y=c.y;schedPlain(0.08,()=>deathBurst(x,y));}
  if(c.sp===1&&arcOn('wheel')&&Math.random()<M.wheelCurse)wheelCurse();}
function deathBurst(x,y){const M=CONFIG.MOON;moonSfx('death');ring(x,y,M.deathR,6,0.25,'#8a7ac8',1.6,{a:0.9});ring(x,y,6,M.deathR*1.15,0.35,'#2a2050',4,{a:0.8});
  for(let k=0;k<10;k++){const a=rnd(TAU),s=rnd(80,220);part(x,y,Math.cos(a)*s,Math.sin(a)*s,rnd(0.4,0.7),pick(['#8a7ac8','#4a3a7e','#c8b8ff']),rnd(2,3.4),3,0,3);}
  aoe(x,y,M.deathR,calcP()*M.deathMul,'death',null);}
function wheelCurse(){const pool=CURSES.filter(d=>!run.curses[d.id]&&elOpen(d.el));if(!pool.length)return;const d=pick(pool);run.curses[d.id]=true;discover('curse',d.id);if(d.on)d.on();
  toast('운명의 수레바퀴 · '+d.name+'이(가) 붙었다');sfx('hurt');ring(S.mx,S.my,10,120,0.5,CURSE_COL,2,{a:1});}
/* 받는 피해: 월광 보호막이 한 번 막는다 */
function moonHurt(n){const M=CONFIG.MOON;if(run.ward.n<=0)return n;run.ward.n--;run.ward.t=0;
  const x=S.mx,y=S.my,mul=M.wardMul*(run.syn.tidal&&!tideFlood()?M.tidalWave:1);moonSfx('ward');shake(0.18);flash(0.06);
  for(let i=0;i<3;i++)ring(x,y,22,M.wardR*(1+i*0.16),0.5,i%2?'#ffffff':'#cfdcff',2.6-i*0.6,{a:1,delay:i*0.05});
  for(let k=0;k<16;k++){const a=k*TAU/16+rnd(-0.1,0.1),s=rnd(220,360);part(x+Math.cos(a)*24,y+Math.sin(a)*24,Math.cos(a)*s,Math.sin(a)*s,rnd(0.35,0.55),k%2?'#ffffff':'#cfdcff',rnd(2,3.2),3,0,3);}
  glowFx(x,y,M.wardR*1.2,'#dfe8ff',0.45,0.7);aoe(x,y,M.wardR,calcP()*mul,'ward',null);return 0;}

/* ================= 달빛 교신 (달 맵, 구역마다 한 번) — 하늘 너머에서 내려온 빛줄기 신호. 커서를 빛줄기 안에 두면 동기화되고, 끝까지 이어지면 응답을 고른다 ================= */
function moonTimeline(t){const M=CONFIG.MOON;if(!moonMap()||run.boss)return;
  if(run.ropeZ!==run.zone){run.ropeZ=run.zone;run.ropeAt=t+rnd(M.ropeAt[0],M.ropeAt[1]);}
  if(run.ropeAt>0&&t>=run.ropeAt&&!run.rope){run.ropeAt=-1;spawnRope();}}
function spawnRope(){const M=CONFIG.MOON,x=rnd(W*0.28,W*0.72);run.rope={x:x,len:H*rnd(0.5,0.6),t:0,life:M.ropeLife,fill:0,st:'drop',st0:0,near:0,ph:rnd(TAU),sp:[]};moonSfx('signal');
  glowFx(x,0,180,'#9fefff',1,0.5);ring(x,0,10,120,0.6,'#cfe0ff',1.6,{a:0.8});}
/* 빛줄기는 천천히 좌우로 흐른다 — 따라가야 동기화가 이어진다 */
function ropeBottom(r){const sw=Math.min(W*0.2,90);return{x:clamp(r.x+Math.sin(run.clock*0.42+r.ph)*sw,40,W-40),y:r.len*(r.st==='drop'?eOC(Math.min(1,r.t/0.9)):1)};}
function updRope(dt){const r=run.rope;if(!r)return;const M=CONFIG.MOON;r.t+=dt;const b=ropeBottom(r);
  if(r.st==='drop'){if(r.t>=0.9){r.st='hang';r.t=0;}}
  else if(r.st==='hang'){const d=segDist(S.mx,S.my,b.x,0,b.x,b.y);r.near=d<M.ropeR?Math.min(1,r.near+dt*6):Math.max(0,r.near-dt*4);
    if(d<M.ropeR&&run.dying<0){r.fill+=dt;if(Math.random()<0.8*S.pmul)r.sp.push({q:Math.random()*0.25,v:rnd(0.35,0.7),t:0});if(Math.floor((r.fill-dt)*2)!==Math.floor(r.fill*2))moonSfx('rope');}
    if(r.fill>=M.ropeFill){r.st='climb';r.t=0;ropeWin();}
    else if(r.t>=r.life){r.st='snap';r.t=0;ropeLose();}}
  else if(r.t>=1.4){run.rope=null;return;}
  for(const s of r.sp){s.t+=dt;s.q+=s.v*dt;}r.sp=r.sp.filter(s=>s.t<1.4&&s.q<1);}
function ropeWin(){const r=run.rope,b=ropeBottom(r);sfx('chord');moonSfx('signal');flash(0.12);shake(0.15);
  for(let i=0;i<4;i++)ring(b.x,b.y,10,90+i*40,0.6,i%2?'#ffffff':'#9fefff',2.2,{a:1,delay:i*0.07});burst(b.x,b.y,'#e6f8ff',26,240,0.7,2.2,-60);
  queueCard('rope');}
function ropeLose(){const r=run.rope,b=ropeBottom(r);moonSfx('glitch');burst(b.x,b.y,'#9fbcd8',14,140,0.5,1.6);}
function ropeOpts(){const M=CONFIG.MOON;return[
  {key:'rope:sun',cls:'relic',tag:'태양 코어 SOLAR',ic:'rope:sun',icol:'#ffd27a',name:'태양 코어',en:'SOLAR CORE',desc:M.sunT+'초 동안 모든 피해 +'+Math.round((M.sunMul-1)*100)+'%. 펄스가 황금빛으로 타오른다.',delta:'궤도 너머의 별이 잠시 힘을 빌려준다',color:'#ffd27a',
    apply(){run.buffs.sun=M.sunT*spaceEvMul();run.buffMax.sun=run.buffs.sun;sfx('chord');for(let i=0;i<4;i++)ring(S.mx,S.my,12,110+i*40,0.55,i%2?'#ffffff':'#ffd27a',2.2,{a:1,delay:i*0.07});flash(0.12);}},
  {key:'rope:moon',cls:'relic',tag:'월광 저장고 LUNAR',ic:'rope:moon',icol:'#cfe8ff',name:'월광 저장고',en:'LUNAR RESERVOIR',desc:'등불을 가득 채우고 최대 등불 +'+M.moonMax+'.',delta:'잠든 달이 모아 둔 빛을 내어준다',color:'#cfe8ff',
    apply(){run.lanternMax+=M.moonMax;run.lantern=run.lanternMax;sfx('chord');for(let i=0;i<4;i++)ring(S.mx,S.my,12,110+i*40,0.55,i%2?'#ffffff':'#9fefff',2.2,{a:1,delay:i*0.07});burst(S.mx,S.my,'#e6f8ff',20,200,0.6,2);}}];}

/* ================= 아르카나 ================= */
function arcOpen(id){if(!elOpen('moon'))return false;const d=ARCANA.find(a=>a.id===id);return!!d&&(!d.cond||CONFIG.MAPS_OPEN||!!meta.arcana.un[id]);}
function arcUnlock(id){const A=meta.arcana;if(A.un[id])return;A.un[id]=1;saveMeta();const d=ARCANA.find(q=>q.id===id);if(d&&!CONFIG.MAPS_OPEN)toast('아르카나 해금 · '+d.num+' '+d.name+' '+d.en);}
function arcCheck(){if(run.title)return;const A=meta.arcana;
  if(TECHS.filter(d=>tl(d.id)>=d.max).length>=6)arcUnlock('hermit');
  if(run.kills>=CONFIG.MOON.deathKills)arcUnlock('death');
  let ch=false;for(const el in run.harm)if(run.harm[el]>=3&&!A.wh[el]){A.wh[el]=1;ch=true;}if(ch)saveMeta();
  if(Object.keys(ELEMENTS).every(el=>A.wh[el]))arcUnlock('world');}
function moonResult(clear){if(clear&&Object.keys(run.curses).filter(k=>run.curses[k]).length>=3)arcUnlock('wheel');return run.pearlX||0;}
function arcOn(id){return run.arcana===id||run.arcana2===id;}
function arc2(){return chartLv('moon')>=4;}
function arcList(){return[run.arcana,run.arcana2].filter(Boolean).map(id=>ARCANA.find(a=>a.id===id)).filter(Boolean);}
function moonStart(){const sel=meta.arcana.sel,s2=meta.arcana.sel2;run.arcana=sel&&arcOpen(sel)?sel:'';run.arcana2=arc2()&&s2&&s2!==sel&&arcOpen(s2)?s2:'';
  if(arcOn('death')){const M=CONFIG.MOON;run.lanternMax*=M.deathLantern;run.lantern=run.lanternMax;run.lanternLag=run.lanternMax;}}
function renderArcana(){const row=$('arcRow'),ds=$('arcDesc');if(!row)return;const on=elOpen('moon');show(row,on);show(ds,on);if(!on)return;const sel=meta.arcana.sel;
  row.innerHTML=ARCANA.map((d,i)=>{const op=arcOpen(d.id);return'<div class="tarot ui'+(op?'':' lock')+(sel===d.id||arc2()&&meta.arcana.sel2===d.id?' on':'')+'" style="animation-delay:'+(i*40)+'ms"'+(op?' data-a="tarot:'+d.id+'"':'')+' data-h="'+d.id+'"><div class="tn num">'+d.num+'</div><div class="ta">'+(op?icon('arc:'+d.id):'<span class="tq">?</span>')+'</div><div class="tm">'+(op?d.short||d.name:'봉인')+'</div></div>';}).join('');
  arcDesc(sel);row.querySelectorAll('.tarot').forEach(el=>{el.addEventListener('pointerenter',()=>{sfx('hover');arcDesc(el.dataset.h);});el.addEventListener('pointerleave',()=>arcDesc(meta.arcana.sel));});}
function arcDesc(id){const ds=$('arcDesc'),d=ARCANA.find(a=>a.id===id);
  if(!d){ds.innerHTML='<b>아르카나 ARCANA</b> — 잠수 전에 한 장을 고르면 그 잠수의 규칙이 바뀐다. 고르지 않아도 된다.';return;}
  const op=arcOpen(d.id);ds.innerHTML='<b>'+d.num+' · '+(op?d.name+' '+d.en:'봉인된 카드')+'</b> — '+(op?d.desc:'해금 조건: '+d.cond)+(op&&(meta.arcana.sel===d.id||arc2()&&meta.arcana.sel2===d.id)?'<i> · 선택됨 (다시 누르면 해제)</i>':'');}
function tarotAct(a){const id=a.slice(6);if(!arcOpen(id))return;const A=meta.arcana;
  if(A.sel===id){A.sel=A.sel2||'';A.sel2='';}else if(A.sel2===id)A.sel2='';else if(!A.sel)A.sel=id;else if(arc2())A.sel2=id;else A.sel=id;saveMeta();moonSfx('arc');renderArcana();}
/* 바보: 레벨업 카드를 고르지 않고 바로 받는다 (cards.js openCard에서) */
function foolPick(opts){const o=pick(opts);o.apply();sfx('select');toast('바보 · '+o.name);ring(S.mx,S.my,10,90,0.45,'#ffe9a8',2,{a:1});sparks(S.mx,S.my,'#fff4d0',8,200,0.35,1.4);}

/* ================= 매 프레임 (passives.js updTechs에서) ================= */
function updMoon(dt){const M=CONFIG.MOON;run.mirN=0;
  /* 달의 위상 — 보스전 동안 멈춘다 */
  const on=phaseOn();if(on){if(!run.boss)run.mph.t+=dt;const i=Math.floor(run.mph.t/M.phaseT)%4;if(i!==run.mph.i){const was=run.mph.i;run.mph.i=i;if(was>=0)phaseShift(i);}}else run.mph.i=-1;
  const w=run.mph.w;for(let k=0;k<4;k++)w[k]+=((on&&run.mph.i===k?1:0)-w[k])*Math.min(1,dt*1.1);
  MO.newA=w[3];MO.full=w[2];MO.ov=MO.full>0.05||run.moths.length>0;
  /* 늑대의 시간 */
  const wo=wolfOn();if(wo&&!run.wolfWas){moonSfx('howl');shake(0.15);for(let i=0;i<3;i++)ring(S.mx,S.my,30,Math.max(W,H)*0.6,1,i%2?'#ff9a8a':'#ff5a5a',2,{a:0.5,delay:i*0.12});}run.wolfWas=wo;
  /* 월광 보호막 */
  const wl=tl('ward');if(wl&&run.ward.n<wl){run.ward.t+=dt*(run.syn.tidal&&tideFlood()?M.tidalRate:1);if(run.ward.t>=M.wardT){run.ward.t=0;run.ward.n++;moonSfx('shield');ring(S.mx,S.my,60,20+run.ward.n*7,0.4,'#e0e8ff',1.6,{a:0.9});}}else if(!wl)run.ward.n=0;
  /* 항아의 불사약 */
  if(run.relics.elixir&&run.elixZ!==run.zone&&run.lantern<run.lanternMax*M.elixLow&&run.dying<0&&!run.title){run.elixZ=run.zone;run.elixT=M.elixT;sfx('chord');ring(S.mx,S.my,8,90,0.6,'#fff4d0',2,{a:1});glowFx(S.mx,S.my,90,'#fff4d0',0.6,0.7);}
  if(run.elixT>0){run.elixT-=dt;run.lantern=Math.min(run.lanternMax,run.lantern+M.elixHeal*dt);if(Math.random()<0.6*S.pmul)part(S.mx+rnd(-18,18),S.my+rnd(-6,12),rnd(-10,10),rnd(-70,-30),rnd(0.6,1),pick(['#fff4d0','#e8f0ff','#ffe9a8']),rnd(1.2,2),1,0,2);}
  if(run.mothBuff>0)run.mothBuff-=dt;
  if(run.catchFx){run.catchFx.t+=dt;if(run.catchFx.t>=0.45)run.catchFx=null;}
  /* 그림자 분신 */
  const q=run.shq;if(q.length){for(let i=0;i<q.length;i++){const e=q[i];e.t-=dt;if(e.t<=0){e.dead=true;shadowCast(e);}}run.shq=run.shq.filter(e=>!e.dead);}
  for(const s of run.shades){s.t+=dt;if(s.t>=s.dur)s.dead=true;}
  /* 전차 */
  run.chStill=run.cspd<40?run.chStill+dt:0;
  updRope(dt);
  run.arcT-=dt;if(run.arcT<=0){run.arcT=1;arcCheck();}}
function phaseShift(i){moonSfx('phase');const x=W-44,y=96;for(let k=0;k<2;k++)ring(x,y,16,60+k*30,0.8,k?'#ffffff':'#dfe4f6',1.4,{a:0.7,delay:k*0.1});
  if(i===2)for(let k=0;k<3;k++)ring(W/2,H/2,40,Math.hypot(W,H)*0.6,1.2,'#e8ecff',1.6,{a:0.35,delay:k*0.15});}

/* ================= 그림 ================= */
/* 바닥 밝기 (drawZones 뒤): 보름달은 은빛으로 밝고, 그믐은 어둡다 */
function drawMoonBg(c){if(!phaseOn())return;const w=run.mph.w;
  if(w[2]>0.01){c.globalCompositeOperation='lighter';const g=c.createRadialGradient(W*0.5,-H*0.2,H*0.1,W*0.5,-H*0.2,H*1.3);g.addColorStop(0,'rgba(220,230,255,'+(0.16*w[2]).toFixed(3)+')');g.addColorStop(1,'rgba(160,180,230,0)');c.globalAlpha=1;c.fillStyle=g;c.fillRect(0,0,W,H);}
  if(w[1]>0.01){c.globalCompositeOperation='lighter';c.globalAlpha=0.05*w[1];c.fillStyle='#cfd8f0';c.fillRect(0,0,W,H);}
  if(w[3]>0.01){c.globalCompositeOperation='source-over';c.globalAlpha=0.28*w[3];c.fillStyle='#020308';c.fillRect(0,0,W,H);}
  c.globalCompositeOperation='source-over';c.globalAlpha=1;}
function drawWard(c,t){const n=run.ward.n,l=tl('ward');if(!l||run.title)return;const x=S.mx,y=S.my;c.globalCompositeOperation='lighter';
  for(let i=0;i<n;i++){const R=24+i*7,rot=t*(0.6+i*0.25)*(i%2?-1:1);c.strokeStyle=i%2?'#ffffff':'#cfdcff';c.lineWidth=1.3;c.globalAlpha=0.55;
    for(let k=0;k<3;k++){const a0=rot+k*TAU/3;c.beginPath();c.arc(x,y,R,a0,a0+TAU/3-0.5);c.stroke();}
    for(let k=0;k<3;k++){const a=rot+k*TAU/3+TAU/3-0.25,tw=0.5+0.5*Math.sin(t*5+k*2+i);drawGlint(c,x+Math.cos(a)*R,y+Math.sin(a)*R,4+3*tw,0.7*tw,0);}}
  if(n<l){const p=run.ward.t/CONFIG.MOON.wardT,R=24+n*7;c.strokeStyle='#e0e8ff';c.lineWidth=1;c.globalAlpha=0.22;c.beginPath();c.arc(x,y,R,-Math.PI/2,-Math.PI/2+TAU*p);c.stroke();}
  if(n>0)dg('#dfe8ff',x,y,30+n*8,0.12+0.05*n);}
function drawTides(c,t){const l=tl('tides');if(!l||run.title)return;const fl=tideFlood(),x=S.mx,y=S.my,R0=34;c.globalCompositeOperation='lighter';c.strokeStyle=fl?'#8fb4ff':'#e8f0ff';c.lineWidth=1.1;
  for(let k=0;k<3;k++){let q=(t*0.55+k/3)%1;if(!fl)q=1-q;const rr=R0+q*30,amp=1+0.7*l;c.globalAlpha=(fl?0.26:0.34)*Math.sin(q*Math.PI);c.beginPath();
    for(let i=0;i<=48;i++){const an=i/48*TAU,r=rr+Math.sin(an*7+t*(fl?2.6:-2.6)+k)*amp,px=x+Math.cos(an)*r,py=y+Math.sin(an)*r;i?c.lineTo(px,py):c.moveTo(px,py);}c.stroke();}}
function drawShades(c,t){const M=CONFIG.MOON;for(const s of run.shades){const p=s.t/s.dur,a=p<0.15?p/0.15:p>0.72?Math.max(0,(1-p)/0.28):1,x=s.x,y=s.y,ch=Math.min(1,s.t/M.shadowT);
    c.globalCompositeOperation='source-over';c.globalAlpha=0.55*a;c.drawImage(glow('#000000'),x-46,y-46,92,92);
    c.globalCompositeOperation='lighter';dg('#6a58b8',x,y,40,0.45*a);
    c.strokeStyle='#a898e8';c.lineWidth=1.4;c.globalAlpha=0.6*a;c.setLineDash([3,5]);c.lineDashOffset=t*14;c.beginPath();c.arc(x,y,22,0,TAU);c.stroke();c.setLineDash([]);
    c.globalAlpha=0.85*a;c.beginPath();c.arc(x,y,28,-Math.PI/2,-Math.PI/2+TAU*ch);c.stroke();
    const fk=Math.sin(t*15+x)*0.6;c.globalCompositeOperation='source-over';c.fillStyle='#1a1230';c.globalAlpha=0.9*a;c.beginPath();c.moveTo(x,y-13-fk*2);c.quadraticCurveTo(x+6,y-3,x,y+2);c.quadraticCurveTo(x-6,y-3,x,y-13-fk*2);c.fill();
    c.strokeStyle='#a898e8';c.lineWidth=1;c.stroke();c.globalCompositeOperation='lighter';dg(s.col,x,y-4,10,0.5*a*ch);}}
/* 달빛 교신 빛줄기 — 반투명 기둥 + 밝은 중심선 + 아래로 흐르는 신호 펄스 + 끝의 수신 고리(동기화 진행) */
function drawRope(c,t){const r=run.rope;if(!r)return;const M=CONFIG.MOON,b=ropeBottom(r),snap=r.st==='snap',climb=r.st==='climb',p=r.t,f=clamp(r.fill/M.ropeFill,0,1);
  const x=b.x;let y1=b.y,y0=0,a=1;if(climb){const k=eOC(Math.min(1,p/1.1));y0=y1*k;a=1-Math.max(0,(p-0.8)/0.6);}
  if(snap){a=Math.max(0,1-p/1.2);if(Math.floor(p*22)%3===0)a*=0.25;}if(a<=0)return;
  const lit=0.35+0.65*r.near,w=10+6*r.near+4*f,jit=snap?Math.sin(t*90)*3:0;c.globalCompositeOperation='lighter';
  const g=c.createLinearGradient(x-w,0,x+w,0);g.addColorStop(0,'rgba(120,200,255,0)');g.addColorStop(0.5,'rgba(170,225,255,'+(0.22*lit+0.1)+')');g.addColorStop(1,'rgba(120,200,255,0)');
  c.globalAlpha=a;c.fillStyle=g;c.fillRect(x-w+jit,y0,w*2,y1-y0);
  c.strokeStyle='#e6f8ff';c.lineWidth=1.4+r.near;c.globalAlpha=a*(0.55+0.45*lit);c.beginPath();c.moveTo(x+jit,y0);c.lineTo(x+jit,y1);c.stroke();
  c.strokeStyle='#9fefff';c.lineWidth=0.8;c.globalAlpha=a*0.45;c.beginPath();c.moveTo(x-w*0.6,y0);c.lineTo(x-w*0.6,y1);c.moveTo(x+w*0.6,y0);c.lineTo(x+w*0.6,y1);c.stroke();
  if(!snap){const n=Math.max(4,Math.round((y1-y0)/70));for(let i=0;i<n;i++){const q=((t*0.55+i/n)%1),yy=lerp(y0,y1,q);c.globalAlpha=a*0.7*Math.sin(q*Math.PI);c.fillStyle='#ffffff';c.fillRect(x-w*0.7,yy-1,w*1.4,2);}}
  for(const s of r.sp){const yy=lerp(y1,y0,s.q);c.globalAlpha=a*Math.max(0,1-s.t/1.4);c.fillStyle='#ffffff';c.fillRect(x-1.2+Math.sin(s.t*9+s.q*20)*w*0.4,yy-3,2.4,6);}
  dg('#9fefff',x,y1,40+30*f,(0.25+0.3*r.near)*a);dg('#cfe0ff',x,0,120,0.2*a);
  if(!snap&&!climb){const R=14;c.lineWidth=1.3;c.strokeStyle='#cfe0ff';c.globalAlpha=a*0.85;c.beginPath();c.ellipse(x,y1,R*1.5,R*0.45,0,0,TAU);c.stroke();
    for(let k=0;k<3;k++){const st=t*(k%2?-1.6:1.2)+k*2.1;c.globalAlpha=a*0.6;c.beginPath();c.arc(x,y1,R+k*5,st,st+1.2);c.stroke();}
    c.strokeStyle='#ffffff';c.lineWidth=2.4;c.globalAlpha=a;c.beginPath();c.arc(x,y1,R+16,-Math.PI/2,-Math.PI/2+TAU*f);c.stroke();
    c.strokeStyle='#9fefff';c.lineWidth=1;c.globalAlpha=a*0.3;c.beginPath();c.arc(x,y1,R+16,0,TAU);c.stroke();
    if(f>0)drawGlint(c,x,y1,10+6*f+3*Math.sin(t*10),0.8*a,0);
    if(r.st==='hang'){const lf=1-r.t/r.life;if(lf<0.3&&Math.floor(t*6)%2)dg('#ff9a8a',x,y1,22,0.4*a);
      if(r.near>0.01){c.strokeStyle='#e6f8ff';c.lineWidth=1.6;c.globalAlpha=0.8*r.near;c.beginPath();c.arc(S.mx,S.my,20,-Math.PI/2,-Math.PI/2+TAU*f);c.stroke();}}}
  c.globalAlpha=1;}
function drawSunBuff(c,t){if(!(run.buffs.sun>0)||run.title)return;const x=S.mx,y=S.my,a=Math.min(1,run.buffs.sun/1.5);c.globalCompositeOperation='lighter';dg('#ffd27a',x,y,70,0.28*a);
  c.strokeStyle='#ffe9a8';c.lineWidth=1.4;c.globalAlpha=0.5*a;c.beginPath();for(let k=0;k<12;k++){const an=t*0.8+k*TAU/12,L=(k%2?10:16)+3*Math.sin(t*6+k);c.moveTo(x+Math.cos(an)*24,y+Math.sin(an)*24);c.lineTo(x+Math.cos(an)*(24+L),y+Math.sin(an)*(24+L));}c.stroke();
  c.save();c.translate(x,y);c.rotate(-0.4);c.strokeStyle='#ffd27a';c.lineWidth=1;c.globalAlpha=0.45*a;c.beginPath();c.ellipse(0,0,46,14,0,0,TAU);c.stroke();const oa=t*2.2;c.fillStyle='#fff4d0';c.globalAlpha=0.9*a;c.beginPath();c.arc(Math.cos(oa)*46,Math.sin(oa)*14,2.2,0,TAU);c.fill();c.restore();}
function moonPulseFx(x,y,r){if(run.buffs.sun>0){ring(x,y,r*0.2,r*1.05,0.3,'#ffd27a',3,{a:0.9});part(x,y,0,0,0.1,'#ffe9a8',12,0,0,5);}if(wolfOn())ring(x,y,r*0.4,r*0.95,0.25,'#ff7a6a',1.6,{a:0.6});}
function drawWolf(c,t){if(!run.curses.wolf||run.title||!wolfOn())return;const x=S.mx,y=S.my;c.globalCompositeOperation='lighter';dg('#ff5a5a',x,y,54,0.14+0.05*Math.sin(t*4));}
function drawMoonMid(c){const t=run.clock;drawMoonSkills(c);drawShades(c,t);c.globalCompositeOperation='lighter';drawTides(c,t);drawWard(c,t);drawSunBuff(c,t);drawWolf(c,t);drawRope(c,t);
  if(run.elixT>0){c.globalCompositeOperation='lighter';dg('#fff4d0',S.mx,S.my,50,0.25*Math.min(1,run.elixT));}
  c.globalCompositeOperation='lighter';c.globalAlpha=1;}
/* 가장 위: 늑대의 시간 붉은 테두리 */
function drawMoonOver(c){if(run.curses.wolf&&!run.title&&wolfOn()){const R=Math.hypot(W,H)/2,g=c.createRadialGradient(W/2,H/2,R*0.6,W/2,H/2,R),a=0.12+0.04*Math.sin(run.clock*3);
  g.addColorStop(0,'rgba(120,10,20,0)');g.addColorStop(1,'rgba(120,10,20,'+a.toFixed(3)+')');c.globalCompositeOperation='source-over';c.globalAlpha=1;c.fillStyle=g;c.fillRect(0,0,W,H);}}
/* 오른쪽 위 작은 달: 지금 위상 (글자 없이) */
function drawMoonHud(c){if(!phaseOn()||S.state!=='PLAYING'&&S.state!=='CARD'&&S.state!=='PAUSE')return;const M=CONFIG.MOON,x=W-44,y=96,R=14,w=run.mph.w,f=0.28*w[0]+0.5*w[1]+1*w[2]+0.02*w[3],t=run.clock,frz=!!run.boss;
  const red=wolfOn()?1:0,lit=red?'#ffd0c8':'#eef2ff';c.globalCompositeOperation='lighter';dg(red?'#ff8a7a':'#dfe4f6',x,y,R*3,0.18+0.3*f);
  c.globalCompositeOperation='source-over';c.globalAlpha=0.9;c.fillStyle='#141a2a';c.beginPath();c.arc(x,y,R,0,TAU);c.fill();
  c.fillStyle=lit;c.globalAlpha=1;c.beginPath();if(f>=0.99)c.arc(x,y,R,0,TAU);else{const ex=R*Math.abs(1-2*f);c.arc(x,y,R,-Math.PI/2,Math.PI/2,false);if(f>=0.5)c.ellipse(x,y,ex,R,0,Math.PI/2,-Math.PI/2,false);else c.ellipse(x,y,ex,R,0,Math.PI/2,-Math.PI/2,true);}c.fill();
  c.fillStyle='#8a94b0';c.globalAlpha=0.35*f;for(const q of[[-4,-4,3],[5,3,2.4],[-2,6,1.8],[6,-6,1.5]]){c.beginPath();c.arc(x+q[0],y+q[1],q[2],0,TAU);c.fill();}
  c.strokeStyle='#dfe4f6';c.lineWidth=1;c.globalAlpha=0.35;c.beginPath();c.arc(x,y,R,0,TAU);c.stroke();
  const pr=(run.mph.t%M.phaseT)/M.phaseT;c.globalCompositeOperation='lighter';c.strokeStyle=red?'#ff9a8a':'#dfe4f6';c.lineWidth=1.6;c.globalAlpha=frz?0.2:0.55;c.beginPath();c.arc(x,y,R+6,-Math.PI/2,-Math.PI/2+TAU*pr);c.stroke();
  for(let k=0;k<4;k++){const an=-Math.PI/2+k*TAU/4,on=run.mph.i===k;c.globalAlpha=on?0.95:0.3;c.fillStyle='#ffffff';c.beginPath();c.arc(x+Math.cos(an)*(R+11),y+Math.sin(an)*(R+11),on?2:1.3,0,TAU);c.fill();}
  if(frz){c.globalAlpha=0.5+0.2*Math.sin(t*3);c.strokeStyle='#9fb3c9';c.lineWidth=1;c.setLineDash([2,3]);c.beginPath();c.arc(x,y,R+6,0,TAU);c.stroke();c.setLineDash([]);}
  c.globalCompositeOperation='source-over';c.globalAlpha=1;}
/* 몬스터 위 덧그림: 보름달의 붉은 눈 · 멈춘 몬스터 */
function moonMobOv(c,o,a){const t=run.clock;
  if(o.slpU>t){const k=Math.min(1,(o.slpU-t)/0.3),R=o.r+5,st=t*0.6+(o.ph||0);c.strokeStyle='#cfe0ff';c.lineWidth=1.1;c.globalAlpha=a*0.4*k;c.setLineDash([2,4]);c.beginPath();c.arc(o.x,o.y,R,0,TAU);c.stroke();c.setLineDash([]);
    c.globalAlpha=a*0.85*k;c.lineWidth=1.4;c.beginPath();for(let i=0;i<3;i++){const an=st+i*TAU/3;c.moveTo(o.x+Math.cos(an)*(R-2.5),o.y+Math.sin(an)*(R-2.5));c.lineTo(o.x+Math.cos(an)*(R+2.5),o.y+Math.sin(an)*(R+2.5));}c.stroke();
    const bx=o.x,by=o.y-R-6,h=4;c.fillStyle='#e6f0ff';c.globalAlpha=a*0.9*k;c.fillRect(bx-3,by-h,2,h*2);c.fillRect(bx+1,by-h,2,h*2);}
  if(MO.full>0.05&&!o.sp&&!o.ev){const an=o.ang||0,fx=Math.cos(an),fy=Math.sin(an),rr=Math.max(o.r,4.5),ex=o.x+fx*rr*0.45,ey=o.y+fy*rr*0.45,px=-fy*rr*0.32,py=fx*rr*0.32,s=Math.max(1.1,rr*0.13);
    c.globalAlpha=a*MO.full;c.fillStyle='#ff3a3a';c.beginPath();c.arc(ex+px,ey+py,s,0,TAU);c.arc(ex-px,ey-py,s,0,TAU);c.fill();
    c.globalCompositeOperation='lighter';c.globalAlpha=a*MO.full*0.6;c.drawImage(glow('#ff4a4a'),ex-s*4,ey-s*4,s*8,s*8);c.globalCompositeOperation='source-over';}}
/* ================= 일시정지 · HUD ================= */
function moonPause(){let h='';const p=phaseI();
  const al=arcList();if(al.length){h+='<h3>아르카나 ARCANA</h3>';for(const d of al)h+='<div class="row"><span><i class="eld" style="--ec:#e8e4ff"></i>'+d.num+' · '+d.name+' '+d.en+'</span><b>'+d.desc+'</b></div>';}
  if(p>=0)h+='<h3>달의 위상 LUNAR PHASE</h3><div class="row"><span><i class="eld" style="--ec:#dfe4f6"></i>'+PHASE_NAME[p]+(run.boss&&!run.boss.dead?' · 보스전 동안 멈춤':'')+'</span><b>'+PHASE_DESC[p]+'</b></div>';
  if(run.curses.wolf)h+='<div class="row"><span><i class="eld" style="--ec:#ff7d9c"></i>늑대의 시간</span><b>'+(wolfOn()?'지금 — 모든 피해 +60%, 펄스 간격 −20%':'아님 — 모든 피해 −20%')+'</b></div>';
  if(tl('ward'))h+='<div class="row"><span><i class="eld" style="--ec:#e0e8ff"></i>월광 보호막</span><b>'+run.ward.n+' / '+tl('ward')+'겹</b></div>';
  return h;}
function moonHud(){return arcList().map(d=>'<span class="hm" style="--ec:#e8e4ff">'+d.num+' · '+d.name+'</span>').join('');}
