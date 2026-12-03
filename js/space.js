'use strict';
/* ABYSS LANTERN — 별 묶음: 원소 조화 · 패시브 · 시너지 · 유물 · 저주 · 중력장 · 별자리 잇기 · 성좌 트리 · 세 번째 스킬 칸
   수치는 CONFIG.SPACE. 다른 파일에서는 훅 함수(spaceP · spaceDmg · spaceMobSpd · spaceAoeR · spaceAoeMul · spaceKill · spaceLevel …)만 부른다. */

HARM.star=['경험치 +10%','남아 있는 스킬·소환물 지속 +25%','12초마다 가장 빽빽한 무리에 유성 (반경 90, 펄스 ×6)'];
const STAR_GOLD='#ffcf5e';
const NOBOOM={click:1,after:1,chain:1,spore:1,burn:1,beacon:1,firefly:1,spark:1,static:1,feather:1,refract:1,mirror:1,rays:1,birth:1,spirit:1,cst:1};

/* ================= 소리 ================= */
const SPACE_GAP={charge:0.2,orb:0.05,tp:0.06,ray:0.05,echo:0.05,star:0.05,wave:0.12};
function spaceSfx(k,v){const c=AU.ctx;if(!c||meta.mute)return;const now=c.currentTime,g=SPACE_GAP[k]||0.03,key='s_'+k;if(now-(AU.last[key]===undefined?-9:AU.last[key])<g)return;AU.last[key]=now;
  switch(k){
    case'charge':{const q=v||0;tone(180+q*420,0.24,{to:200+q*460,vol:0.025+q*0.02,type:'triangle'});tone(720+q*900,0.18,{vol:0.008+q*0.008,delay:0.04});break;}
    case'hyper':tone(1400,0.25,{to:1800,vol:0.03,type:'sawtooth'});tone(90,0.3,{to:70,vol:0.05,type:'triangle'});break;
    case'perfect':tone(1568,0.35,{vol:0.05,type:'triangle'});tone(2349,0.5,{vol:0.035,delay:0.05,type:'triangle'});tone(3136,0.6,{vol:0.02,delay:0.1});break;
    case'boom':tone(70,0.9,{to:30,vol:0.12,type:'triangle'});tone(240,0.5,{to:60,vol:0.05,type:'sawtooth'});tone(1900,0.6,{to:500,vol:0.02,delay:0.02});break;
    case'hboom':tone(50,1.6,{to:22,vol:0.16,type:'triangle'});tone(160,1,{to:40,vol:0.07,type:'sawtooth'});tone(2600,1.2,{to:300,vol:0.03,delay:0.05});break;
    case'grb':tone(2200,0.5,{to:900,vol:0.03,type:'sawtooth'});tone(3300,0.35,{to:1500,vol:0.015,delay:0.03});break;
    case'orbit':tone(440,0.6,{to:660,vol:0.035,type:'triangle'});tone(880,0.5,{to:1320,vol:0.015,delay:0.08});break;
    case'orb':tone(rnd(600,800),0.07,{vol:0.012,type:'triangle'});break;
    case'launch':tone(320,0.35,{to:1200,vol:0.04,type:'triangle'});tone(1600,0.25,{to:2400,vol:0.012,delay:0.05});break;
    case'impact':tone(140,0.3,{to:60,vol:0.05,type:'triangle'});tone(1200,0.15,{to:600,vol:0.015});break;
    case'worm':tone(110,1.2,{to:220,vol:0.05,type:'triangle'});tone(660,1,{to:330,vol:0.02,delay:0.1});tone(990,0.9,{to:495,vol:0.012,delay:0.2});break;
    case'tp':tone(rnd(900,1200),0.14,{to:300,vol:0.016,type:'triangle'});break;
    case'echo':tone(520,0.22,{to:780,vol:0.02,type:'triangle'});break;
    case'wave':tone(260,0.3,{to:180,vol:0.018,type:'triangle'});break;
    case'ray':tone(rnd(3000,3800),0.08,{to:1800,vol:0.012});break;
    case'birth':tone(523,1.2,{vol:0.04,type:'triangle'});tone(784,1.3,{vol:0.03,delay:0.08,type:'triangle'});tone(1046,1.5,{vol:0.024,delay:0.16});tone(1568,1.7,{vol:0.014,delay:0.24});break;
    case'star':{const sc=[659,784,880,988,1175,1319,1568];tone(sc[Math.min(sc.length-1,v||0)],0.45,{vol:0.04,type:'triangle'});tone(sc[Math.min(sc.length-1,v||0)]*2,0.3,{vol:0.012,delay:0.03});break;}
    case'cst':tone(523,1.4,{vol:0.04,type:'triangle'});tone(659,1.5,{vol:0.03,delay:0.1,type:'triangle'});tone(784,1.6,{vol:0.03,delay:0.2,type:'triangle'});tone(1046,1.9,{vol:0.025,delay:0.3});break;
    case'meteor':tone(1800,0.5,{to:300,vol:0.025,type:'sawtooth'});break;
    case'record':[523,659,784,659,880,784].forEach((f,i)=>tone(f,0.4,{vol:0.03,delay:i*0.14,type:'triangle'}));break;
  }}

/* ================= 공용 판정 ================= */
function spaceMap(){return!!run&&!run.title&&MAP().id==='space';}
function chartLv(el){return meta.chart&&meta.chart[el]||0;}
function chartN(el){return Math.min(3,chartLv(el));}
function slot3(){return chartLv('star')>=5;}
function cstOn(id){return run.buffs.cst>0&&run.cstId===id;}

/* ---- state.js · world.js가 부르는 배율 ---- */
function spaceP(){const SP=CONFIG.SPACE;let m=1+SP.chDeep*chartN('deep');
  if(run.relics.record)m*=1+Math.min(SP.recordMax,SP.recordPer*run.recordN);
  if(run.curses.void)m*=SP.voidDmg;return m;}
function spaceLum(){const SP=CONFIG.SPACE;return(harmTier('star')>=1?SP.harmLum:1)*(1+SP.chStar*chartN('star'));}
function spaceCd(){const SP=CONFIG.SPACE;return(cstOn('cygnus')?SP.cygnusCd:1)*(1-SP.chSky*chartN('sky'));}
function spaceFuseCd(){return chartLv('star')>=4?CONFIG.SPACE.chFuse:1;}
function spaceCrit(){const SP=CONFIG.SPACE;return(cstOn('orion')?SP.orionCrit:0)+SP.chMoon*chartN('moon');}
function spacePulseInt(){for(const n of run.novas)if(n.kind==='charge'&&!n.auto)return CONFIG.SKILL.nova.slowInt;return 1;}
function spaceElAdd(el){return chartLv(el)>=5?1:0;}
function spaceChainAdd(){return chartLv('deep')>=4?1:0;}
function spaceHurt(n){return cstOn('ursa')?n*CONFIG.SPACE.ursaHurt:n;}
function spaceEvMul(){return run.relics.compass?CONFIG.SPACE.compassMul:1;}
/* 남아 있는 스킬의 지속 배율: 시간 지연 · 별 조화 4개 · 성좌 트리(숲 4번째 별) */
function durMul(){const SP=CONFIG.SPACE;return(1+SP.dilate*tl('dilate'))*(harmTier('star')>=2?SP.harmDur:1)*(chartLv('forest')>=4?SP.chDur:1);}
function wellOn(){return tl('well')>0&&!run.title;}
/* 받는 피해: 중력 우물 안 · 피폭 · 시공 일그러짐 */
function spaceDmg(c,tgt){const SP=CONFIG.SPACE;let m=1;
  if(wellOn()){const dx=c.x-S.mx,dy=c.y-S.my;if(dx*dx+dy*dy<SP.wellR*SP.wellR)m*=1+SP.wellDmg*tl('well');}
  if(c.irrU>run.clock)m*=1+SP.irrMul;if(c.dstU>run.clock)m*=1+CONFIG.SKILL.worm.distMul;return m;}
function spaceMobSpd(c){if(c.isBoss)return 1;const SP=CONFIG.SPACE;let m=1;
  if(c.nebU>run.clock)m*=CONFIG.SKILL.nova.nebSlow;if(c.dstU>run.clock)m*=CONFIG.SKILL.worm.distSlow;
  if(wellOn()&&!c.sp&&!c.ev){const dx=c.x-S.mx,dy=c.y-S.my,d2=dx*dx+dy*dy;if(d2<SP.wellR*SP.wellR){const k=SP.wellSlow*tl('well')*(1.5-Math.sqrt(d2)/SP.wellR)*(run.syn.still?SP.stillSlow:1);m*=1-Math.min(0.7,k);}}
  return m;}
/* 범위 공격: 운석 핵(반경) · 중력장 행성 근처(피해) */
function spaceAoeR(r,src){return run.relics.meteor&&!NOBOOM[src]&&!run.title?r*CONFIG.SPACE.coreR:r;}
function spaceAoeMul(x,y,src){if(NOBOOM[src]||!run.gplan||!run.gplan.length)return 1;const SP=CONFIG.SPACE;
  for(const p of run.gplan){if(p.a<0.5)continue;const dx=x-p.x,dy=y-p.y,R=SP.fieldBoom+p.r;if(dx*dx+dy*dy<R*R){if(run.clock-p.amp>0.25){p.amp=run.clock;ring(p.x,p.y,p.r*1.05,p.r*1.7,0.4,STAR_GOLD,1.6,{a:0.7});}return SP.fieldMul;}}return 1;}
/* 클릭 펄스 훅: 전갈(독) · 쌍둥이(두 번) · 웜홀 입구 */
function spaceClickHit(c){if(cstOn('scorpius')&&!c.sp&&!c.isBoss){c.psnU=run.clock+CONFIG.SPACE.scorpT;if(!(c.psnT>0))c.psnT=0.5;}}
function spacePulse(x,y,r,d,crit,after){if(run.title)return;
  if(!after&&cstOn('gemini')){const SP=CONFIG.SPACE;schedule(SP.gemDelay,()=>{ring(x,y,r*0.3,r*1.05,0.25,'#ffe9a8',1.6,{a:0.9,dash:[3,4]});dg('#ffe9a8',x,y,r*0.8,0.25);aoe(x,y,r,d*SP.gemMul,'cst',{click:true});});}
  wormPulse(x,y,r,d);}
function spaceMobTick(c,dt){
  if(c.psnU>run.clock){c.psnT-=dt;if(c.psnT<=0){c.psnT+=0.5;damage(c,CONFIG.SPACE.scorpDps*0.5*calcP(),'cst',null);if(Math.random()<0.4*S.pmul)part(c.x+rnd(-c.r,c.r)*0.6,c.y,rnd(-10,10),rnd(-40,-20),0.5,'#c8ff8a',1.6,1,0);}}}

/* ================= 남아 있는 스킬: 지속 배율 · 정지된 별 ================= */
const LINGER=[['zones','life'],['vortex','dur'],['tornados','dur'],['storms','dur'],['seeds','life'],['wisps','dur'],['moths','dur'],['dews','dur'],['baits','dur'],['shards','dur'],['suns','dur'],
  ['nebulae','dur'],['neutrons','dur'],['orbitG','dur'],['worms','dur'],['glades','dur',o=>o.kind==='sea']];
function lingerTick(dt){const mul=durMul(),still=run.syn.still&&wellOn(),SP=CONFIG.SPACE,R2=SP.wellR*SP.wellR,lx=S.mx,ly=S.my,ext=dt*(SP.stillDur-1)/SP.stillDur*2;
  for(const L of LINGER){const a=run[L[0]],f=L[1],ok=L[2];if(!a)continue;
    for(let i=0;i<a.length;i++){const o=a[i];if(o.dead||ok&&!ok(o))continue;
      if(!o.lgd){o.lgd=1;if(mul!==1&&o[f]>0){o[f]*=mul;if(o.max)o.max*=mul;}}
      if(still){const x=o.x===undefined?lx:o.x,y=o.y===undefined?ly:o.y,dx=x-lx,dy=y-ly;if(dx*dx+dy*dy<R2)o[f]+=ext*0.5;}}}}

/* ================= 패시브: 별의 탄생 · 우주 방사선 · 별 조화 유성 ================= */
function spaceLevel(){if(run.title)return;if(run.relics.record)run.recordN++;
  const l=tl('birth');if(l)schedule(0.05,()=>starBirth(l));}
function starBirth(l){const SP=CONFIG.SPACE,x=S.mx,y=S.my,d=calcP()*SP.birthMul[l-1],pul=run.syn.pulsar;spaceSfx('birth');flash(0.12);shake(0.2);
  run.sbirths.push({x:x,y:y,t:0,dur:1.3,l:l,a:rnd(TAU)});
  for(let i=0;i<3;i++)ring(x,y,10,Math.hypot(W,H)*(0.55+i*0.2),0.9+i*0.15,i%2?'#ffffff':'#fff0c0',2.4-i*0.6,{a:0.8,delay:i*0.08});
  glowFx(x,y,160,'#fff0c0',0.7,0.7);burst(x,y,'#fff0c0',26,320,0.8,2.2,-40);
  schedule(0.12,()=>{const cs=run.creatures.slice(),n=cs.length;for(let i=0;i<n;i++){const c=cs[i];if(!c||c.dead||!onScreen(c))continue;if(pul)irradiate(c);damage(c,d,'birth',null);}if(bossUp())damage(run.boss,d,'birth',null);});}
function irradiate(c){if(c.isBoss||c.isLure)return;const was=c.irrU>run.clock;c.irrU=run.clock+CONFIG.SPACE.irrT;if(!was)c.irrPh=rnd(TAU);}
function cosmicRay(c){const a=-Math.PI*0.3+rnd(-0.25,0.25),L=Math.hypot(W,H),x1=c.x-Math.cos(a)*L,y1=c.y-Math.sin(a)*L;
  run.crays.push({x1:x1,y1:y1,x2:c.x,y2:c.y,t:0,dur:0.28});spaceSfx('ray');part(c.x,c.y,0,0,0.08,'#ffffff',5,0,0);sparks(c.x,c.y,'#ffe6a0',4,200,0.25,1.3);
  irradiate(c);damage(c,CONFIG.SPACE.rayDmg*calcP(),'rays',null);}
function updRays(dt){const l=tl('rays');if(!l)return;run.rayT-=dt;if(run.rayT>0)return;run.rayT+=CONFIG.SPACE.rayIv;
  const pool=[];const cs=run.creatures;for(let i=0;i<cs.length;i++){const c=cs[i];if(!c.dead&&onScreen(c)&&!c.ghost)pool.push(c);}
  const N=CONFIG.SPACE.rayN[l-1];for(let i=0;i<N&&pool.length;i++){const c=pool.splice(Math.floor(Math.random()*pool.length),1)[0];cosmicRay(c);}
  if(pool.length===0&&bossUp()&&Math.random()<0.5){const b=run.boss.lure;run.crays.push({x1:b.x-W,y1:b.y-H*0.6,x2:b.x,y2:b.y,t:0,dur:0.28});damage(b,CONFIG.SPACE.rayDmg*calcP(),'rays',null);}}
function updMeteorH(dt){if(harmTier('star')<3){run.metT=CONFIG.SPACE.meteorT;return;}run.metT-=dt;if(run.metT>0)return;run.metT=CONFIG.SPACE.meteorT;
  const t=densest(1)[0];if(!t)return;dropMeteor(t.x,t.y);}
function dropMeteor(x,y){const SP=CONFIG.SPACE,a=Math.PI*0.28+rnd(-0.12,0.12);spaceSfx('meteor');run.meteors.push({x:x,y:y,a:a,t:0,dur:0.5});ring(x,y,SP.meteorR,10,0.5,STAR_GOLD,1.4,{a:0.6,dash:[4,5]});
  schedule(0.5,()=>{spaceSfx('impact');shake(0.25);flash(0.06);const R=spaceAoeR(SP.meteorR,'meteor');part(x,y,0,0,0.1,'#ffffff',14,0,0);ring(x,y,8,R,0.35,STAR_GOLD,3,{a:1});ring(x,y,6,R*1.2,0.5,'#ff9a5a',1.6,{a:0.8,delay:0.05});
    burst(x,y,'#ffcf5e',26,R*3,0.55,2.2);burst(x,y,'#ff8a4a',14,R*2,0.7,2.6);glowFx(x,y,R*1.2,'#ffcf5e',0.45,0.7);aoe(x,y,SP.meteorR,calcP()*SP.meteorMul,'meteor',null);});}
/* 처치 훅 — 펄서: 피폭된 몬스터가 죽으면 가까운 3마리에게 옮는다 */
function spaceKill(c,src){if(run.title)return;
  if(run.syn.pulsar&&c.irrU>run.clock){const SP=CONFIG.SPACE,near=[];inCircle(c.x,c.y,SP.pulsarR,(o,dx,dy)=>{if(o!==c&&!(o.irrU>run.clock))near.push({o:o,d:dx*dx+dy*dy});});near.sort((a,b)=>a.d-b.d);
    for(let i=0;i<Math.min(SP.pulsarN,near.length);i++){const o=near[i].o;irradiate(o);run.rays.push({w:1.2,glow:true,x1:c.x,y1:c.y,x2:o.x,y2:o.y,t:0.2,max:0.2,col:'#ffe6a0',dead:false});}}}
function spaceBossDie(){if(run.title||!elOpen('star'))return;const SP=CONFIG.SPACE,n=Math.round((spaceMap()?SP.dustBoss:SP.dustOther)*abRew());meta.stardust=(meta.stardust||0)+n;run.dustGot+=n;saveMeta();toast('별가루 +'+n);}

/* ================= 중력장 (우주 맵) ================= */
const GP_LOOK=[{c0:'#ffe2b0',c1:'#e0954a',c2:'#7a3a1a',band:1,ring:1},{c0:'#d8f2ff',c1:'#6aaed8',c2:'#1a3a6a',band:1,ring:0},{c0:'#f0d8ff',c1:'#a07ad8',c2:'#3a2060',band:0,ring:1},{c0:'#ffd0b0',c1:'#c8603a',c2:'#4a1a10',band:0,ring:0}];
function fieldSpawn(){const SP=CONFIG.SPACE,n=SP.fieldN[run.zone>=2?1:0];for(const p of run.gplan)p.out=true;
  for(let i=0;i<n;i++){let x=W/2,y=H/2;for(let k=0;k<30;k++){x=rnd(W*0.15,W*0.85);y=rnd(H*0.2,H*0.8);const far=Math.hypot(x-S.mx,y-S.my)>220&&run.gplan.every(p=>p.out||Math.hypot(p.x-x,p.y-y)>320);if(far)break;}
    const a=rnd(TAU);run.gplan.push({x:x,y:y,vx:Math.cos(a)*SP.fieldSpd,vy:Math.sin(a)*SP.fieldSpd,r:rnd(30,50),look:Math.floor(rnd(GP_LOOK.length)),ph:rnd(TAU),tilt:rnd(-0.5,0.5),a:0,out:false,amp:-9,dead:false});}}
function updFields(dt){const SP=CONFIG.SPACE,ps=run.gplan;if(!ps.length)return;
  for(const p of ps){p.a=p.out?p.a-dt*0.5:Math.min(1,p.a+dt*0.5);if(p.out&&p.a<=0){p.dead=true;continue;}
    p.x+=p.vx*dt;p.y+=p.vy*dt;const m=p.r+60;if(p.x<m&&p.vx<0||p.x>W-m&&p.vx>0)p.vx*=-1;if(p.y<m+40&&p.vy<0||p.y>H-m&&p.vy>0)p.vy*=-1;
    for(const q of ps){if(q===p||q.dead)continue;const dx=p.x-q.x,dy=p.y-q.y,d=Math.hypot(dx,dy)||1,mn=p.r+q.r+160;if(d<mn){p.vx+=dx/d*20*dt;p.vy+=dy/d*20*dt;}}
    const sp=Math.hypot(p.vx,p.vy)||1;p.vx=p.vx/sp*SP.fieldSpd;p.vy=p.vy/sp*SP.fieldSpd;}
  run.gplan=ps.filter(p=>!p.dead);
  /* 일반 몬스터와 내 투사체가 행성 쪽으로 휜다 */
  for(const p of run.gplan){if(p.a<0.3)continue;const R=SP.fieldR,k=p.a;
    inCircle(p.x,p.y,R,(c,dx,dy)=>{if(c.sp||c.ev||c.capd)return;const d=Math.hypot(dx,dy)||1,ux=-dx/d,uy=-dy/d;
      if(d<p.r+c.r+8){c.ix-=ux*60*dt*3.2;c.iy-=uy*60*dt*3.2;c.ix+=-uy*30*dt;c.iy+=ux*30*dt;return;}
      const f=SP.fieldPull*(1-d/R)*3.2*dt*k;c.ix+=ux*f-uy*f*0.35;c.iy+=uy*f+ux*f*0.35;});
    const bend=(o)=>{const dx=p.x-o.x,dy=p.y-o.y,d2=dx*dx+dy*dy;if(d2>R*R||d2<1)return;const d=Math.sqrt(d2),f=SP.fieldBend*(1-d/R)*dt*k;o.vx+=dx/d*f;o.vy+=dy/d*f;};
    for(const L of[run.sparks,run.feathers,run.sproj,run.wisps])for(let i=0;i<L.length;i++){const o=L[i];if(o.vx!==undefined)bend(o);}
    for(const o of run.orbits)if(o.st==='fly')bend(o);}}

/* ================= 별자리 잇기 (우주 맵) ================= */
/* 별 좌표는 -1..1 (가로·세로), ord: 잇는 순서, ex: 완성 뒤 더 그어지는 선 */
const CONST=[
  {id:'orion',name:'오리온',en:'ORION',fx:'치명타 확률 +25%',pts:[[-0.5,-0.85],[-0.15,-0.05],[0.02,0.05],[0.2,0.15],[0.45,-0.75],[0.55,0.85],[-0.45,0.8]],ex:[[0,4],[3,5],[1,6]]},
  {id:'ursa',name:'큰곰',en:'URSA MAJOR',fx:'등불이 받는 피해 −40% · 등불 +15',pts:[[-1,-0.5],[-0.62,-0.32],[-0.28,-0.12],[0.02,0.02],[0.08,0.5],[0.66,0.58],[0.76,0.1]],ex:[[6,3]]},
  {id:'cygnus',name:'백조',en:'CYGNUS',fx:'스킬 쿨타임 −30%',pts:[[0,-0.95],[0,-0.15],[-0.8,-0.38],[0.8,0.05],[0.12,0.9]],ex:[[1,2],[1,3],[1,4]],ord:[0,1,2,3,4],path:[[0,1]]},
  {id:'scorpius',name:'전갈',en:'SCORPIUS',fx:'클릭 펄스에 독 (3초 동안 초당 1P)',pts:[[-0.95,-0.75],[-0.62,-0.5],[-0.38,-0.12],[-0.25,0.28],[0.02,0.62],[0.45,0.7],[0.72,0.38]]},
  {id:'gemini',name:'쌍둥이',en:'GEMINI',fx:'클릭 펄스가 두 번 터진다 (두 번째 60%)',pts:[[-0.55,-0.85],[-0.48,0],[-0.42,0.82],[0.48,0.78],[0.45,-0.05],[0.4,-0.9]],ex:[[1,4]]}
];
function cstTimeline(t){const SP=CONFIG.SPACE;if(!spaceMap()||run.boss)return;
  if(run.cstZ!==run.zone){run.cstZ=run.zone;run.cstAt=t+rnd(SP.cstFirst[0],SP.cstFirst[1]);fieldSpawn();}
  if(!run.cst&&run.cstAt>0&&t>=run.cstAt){run.cstAt=t+rnd(SP.cstGap[0],SP.cstGap[1]);spawnCst();}}
function spawnCst(){const d=pick(CONST.filter(q=>q.id!==run.cstLast)),S0=Math.min(W,H)*0.27,cx=rnd(W*0.5-W*0.18,W*0.5+W*0.18),cy=rnd(H*0.5-H*0.1,H*0.5+H*0.12);
  run.cstLast=d.id;run.cst={d:d,pts:d.pts.map(p=>({x:clamp(cx+p[0]*S0*1.25,50,W-50),y:clamp(cy+p[1]*S0,90,H-60),lit:0,ph:rnd(TAU)})),idx:0,t:0,life:CONFIG.SPACE.cstLife,st:'show',st0:0};
  spaceSfx('star',0);for(const p of run.cst.pts)glowFx(p.x,p.y,40,'#ffe9a8',0.6,0.5);}
function updCst(dt){const c=run.cst;if(!c)return;const SP=CONFIG.SPACE;c.t+=dt;
  for(const p of c.pts)p.lit=Math.max(0,p.lit-dt*1.5);
  if(c.st==='show'){const nx=c.pts[c.idx];if(Math.hypot(S.mx-nx.x,S.my-nx.y)<SP.cstHit&&run.dying<0){nx.done=true;nx.lit=1;spaceSfx('star',c.idx);ring(nx.x,nx.y,4,40,0.4,'#ffe9a8',1.8,{a:1});sparks(nx.x,nx.y,'#fff4d0',6,180,0.35,1.4);c.idx++;
      if(c.idx>=c.pts.length){c.st='done';c.st0=c.t;cstWin();}}
    else if(c.t>=c.life){c.st='fail';c.st0=c.t;moonSfx('glitch');}}
  else if(c.t-c.st0>(c.st==='done'?2.2:1.2))run.cst=null;}
function cstWin(){const c=run.cst,SP=CONFIG.SPACE,d=c.d,T0=SP.cstT*spaceEvMul();run.buffs.cst=T0;run.buffMax.cst=T0;run.cstId=d.id;spaceSfx('cst');flash(0.1);shake(0.12);
  const el=$('bf_cst');if(el)el.firstChild.textContent=d.name+' '+d.en+' · '+d.fx;
  if(d.id==='ursa'){run.lantern=Math.min(run.lanternMax,run.lantern+SP.ursaHeal);}
  const dn=Math.round(SP.dust*abRew());if(elOpen('star')){meta.stardust=(meta.stardust||0)+dn;run.dustGot+=dn;saveMeta();}
  banner('별자리 완성 · '+d.name+' '+d.en,d.fx+' ('+Math.round(T0)+'초)'+(elOpen('star')?' · 별가루 +'+dn:''),2.4);
  for(const p of c.pts){ring(p.x,p.y,6,70,0.6,'#ffe9a8',2,{a:1});burst(p.x,p.y,'#fff4d0',8,160,0.6,1.6);}}

/* ================= 런 시작 · 매 프레임 ================= */
function spaceRunInit(r){Object.assign(r,{novas:[],nebulae:[],neutrons:[],orbits:[],orbitG:[],worms:[],crays:[],sbirths:[],meteors:[],gplan:[],cst:null,cstZ:-1,cstAt:-1,cstId:'',cstLast:'',rayT:1,metT:CONFIG.SPACE.meteorT,recordN:0,dustGot:0,fusePick:''});}
function spaceStart(){const SP=CONFIG.SPACE,f=chartN('forest')*SP.chForest;if(f){run.lanternMax+=f;run.lantern+=f;run.lanternLag=run.lantern;}
  if(chartLv('sky')>=4){run.seals++;run.rerolls++;}}
function updSpace(dt){if(run.title)return;
  lingerTick(dt);updRays(dt);updMeteorH(dt);
  if(spaceMap()){updFields(dt);updCst(dt);}else if(run.gplan.length)run.gplan.length=0;
  for(const L of[run.crays,run.sbirths,run.meteors])for(const o of L){o.t+=dt;if(o.t>=o.dur)o.dead=true;}
  compact(run.crays);compact(run.sbirths);compact(run.meteors);}

/* ================= 그림 ================= */
/* 행성 (빛은 lx,ly 쪽에서) — 중력장 행성과 행성 궤도 스킬이 함께 쓴다 */
function drawSphere(c,x,y,R,L,lx,ly,t,a,ph,tilt){const dx=lx-x,dy=ly-y,dl=Math.hypot(dx,dy)||1,ux=dx/dl,uy=dy/dl;
  c.save();c.globalCompositeOperation='source-over';c.globalAlpha=a;c.beginPath();c.arc(x,y,R,0,TAU);c.clip();
  const g=c.createRadialGradient(x+ux*R*0.45,y+uy*R*0.45,R*0.05,x,y,R*1.05);g.addColorStop(0,L.c0);g.addColorStop(0.55,L.c1);g.addColorStop(1,L.c2);c.fillStyle=g;c.fillRect(x-R,y-R,R*2,R*2);
  if(L.band){c.save();c.translate(x,y);c.rotate(tilt||0);for(let k=-3;k<=3;k++){const yy=k*R*0.27+Math.sin(ph+k)*R*0.04;c.globalAlpha=a*(0.18+0.1*(k&1));c.fillStyle=k&1?L.c2:L.c0;c.fillRect(-R,yy-R*0.06,R*2,R*(0.08+0.05*((k+4)%3)));}
    c.globalAlpha=a*0.35;c.fillStyle=L.c0;c.beginPath();c.ellipse(Math.sin(t*0.3+ph)*R*0.4,R*0.25,R*0.16,R*0.09,0,0,TAU);c.fill();c.restore();}
  else{c.globalAlpha=a*0.35;c.fillStyle=L.c2;for(let k=0;k<4;k++){const q=ph+k*1.9,cx=x+Math.cos(q)*R*0.5,cy=y+Math.sin(q*1.3)*R*0.45;c.beginPath();c.arc(cx,cy,R*(0.1+0.05*(k%2)),0,TAU);c.fill();}}
  const sh=c.createLinearGradient(x+ux*R,y+uy*R,x-ux*R,y-uy*R);sh.addColorStop(0,'rgba(0,0,8,0)');sh.addColorStop(0.45,'rgba(0,0,8,0.1)');sh.addColorStop(1,'rgba(0,0,10,0.85)');c.globalAlpha=a;c.fillStyle=sh;c.fillRect(x-R,y-R,R*2,R*2);c.restore();
  c.globalCompositeOperation='lighter';c.strokeStyle=L.c0;c.lineWidth=Math.max(1,R*0.08);c.globalAlpha=a*0.55;const an=Math.atan2(uy,ux);c.beginPath();c.arc(x,y,R*1.01,an-1.3,an+1.3);c.stroke();}
function drawPlanetRing(c,x,y,R,col,a,tilt,front){c.globalCompositeOperation='lighter';c.save();c.translate(x,y);c.rotate(tilt);
  for(let k=0;k<3;k++){c.strokeStyle=col;c.lineWidth=Math.max(0.8,R*(0.09-k*0.02));c.globalAlpha=a*(0.55-k*0.12)*(front?1:0.5);c.beginPath();c.ellipse(0,0,R*(1.55+k*0.18),R*(0.38+k*0.045),0,front?0:Math.PI,front?Math.PI:TAU);c.stroke();}c.restore();}
function drawFields(c,t){const ps=run.gplan;if(!ps.length)return;const SP=CONFIG.SPACE;
  for(const p of ps){const L=GP_LOOK[p.look],a=p.a;if(a<=0.01)continue;
    c.globalCompositeOperation='lighter';
    for(let k=0;k<3;k++){const q=1-((t*0.12+k/3)%1),rr=p.r+(SP.fieldR-p.r)*q;c.strokeStyle=k%2?STAR_GOLD:'#c8a8ff';c.lineWidth=1;c.globalAlpha=a*0.1*Math.sin(q*Math.PI);c.setLineDash([2,10]);c.lineDashOffset=t*(k%2?14:-14);c.beginPath();c.arc(p.x,p.y,rr,0,TAU);c.stroke();}
    c.setLineDash([]);dg(L.c1,p.x,p.y,p.r*2.6,0.14*a);dg(L.c0,p.x,p.y,p.r*1.5,0.1*a);
    if(L.ring)drawPlanetRing(c,p.x,p.y,p.r,L.c0,a*0.9,p.tilt,false);
    c.globalCompositeOperation='source-over';c.globalAlpha=0.55*a;c.drawImage(glow(DARK),p.x-p.r*1.2,p.y-p.r*1.2,p.r*2.4,p.r*2.4);
    drawSphere(c,p.x,p.y,p.r,L,p.x-W*0.4,p.y-H*0.5,t,a,p.ph+t*0.05,p.tilt);
    if(L.ring)drawPlanetRing(c,p.x,p.y,p.r,L.c0,a,p.tilt,true);}}
function drawCst(c,t){const q=run.cst;if(!q)return;const P=q.pts,n=P.length,done=q.st==='done',fail=q.st==='fail',age=q.t-q.st0;
  let fa=Math.min(1,q.t/0.6);if(fail)fa*=Math.max(0,1-age/1.2);if(done)fa*=age>1.4?Math.max(0,1-(age-1.4)/0.8):1;if(fa<=0)return;
  const warn=q.st==='show'&&q.life-q.t<3?0.55+0.45*Math.sin(t*14):1;c.globalCompositeOperation='lighter';
  /* 이은 선 */
  for(let i=1;i<q.idx||done&&i<n;i++){const a=P[i-1],b=P[i];const fl=done?1+0.6*Math.max(0,1-age/0.6):1;c.strokeStyle='#ffe9a8';c.lineWidth=5;c.globalAlpha=0.12*fa*fl;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();c.lineWidth=1.5;c.globalAlpha=0.75*fa*Math.min(1,fl);c.stroke();}
  if(done&&q.d.ex){const k=Math.min(1,age/0.5);for(const e of q.d.ex){const a=P[e[0]],b=P[e[1]];c.strokeStyle='#ffe9a8';c.lineWidth=1.3;c.globalAlpha=0.7*fa;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(lerp(a.x,b.x,k),lerp(a.y,b.y,k));c.stroke();}}
  /* 지금 잇는 중인 선 (마지막 별 → 커서) */
  if(q.st==='show'&&q.idx>0){const a=P[q.idx-1];c.strokeStyle='#fff4d0';c.lineWidth=1;c.globalAlpha=0.35*fa;c.setLineDash([3,5]);c.lineDashOffset=-t*30;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(S.mx,S.my);c.stroke();c.setLineDash([]);}
  /* 별 */
  for(let i=0;i<n;i++){const p=P[i],nxt=q.st==='show'&&i===q.idx,on=p.done||done,tw=0.6+0.4*Math.sin(t*3+p.ph);
    let L=on?9:nxt?8+3*Math.sin(t*6):5,al=(on?1:nxt?0.9:0.45*tw)*fa*(on?1:warn);
    dg(on?'#fff0c0':'#e8e0ff',p.x,p.y,on?26:nxt?22:12,(on?0.5:nxt?0.45:0.2)*fa*(1+p.lit));
    drawGlint(c,p.x,p.y,L*(1+p.lit*0.8),al,0);drawGlint(c,p.x,p.y,L*0.55,al*0.8,Math.PI/4);
    if(nxt){const pr=(t*1.4)%1;c.strokeStyle='#fff4d0';c.lineWidth=1.2;c.globalAlpha=0.6*(1-pr)*fa;c.beginPath();c.arc(p.x,p.y,10+pr*22,0,TAU);c.stroke();}}
  if(done&&age<0.9){const k=age/0.9;let cx=0,cy=0;for(const p of P){cx+=p.x;cy+=p.y;}cx/=n;cy/=n;dg('#fff0c0',cx,cy,220*(0.6+k),0.25*(1-k));}}
function drawCrays(c){for(const r of run.crays){const p=r.t/r.dur,a=1-p;c.globalCompositeOperation='lighter';
    const g=c.createLinearGradient(r.x1,r.y1,r.x2,r.y2);g.addColorStop(0,'rgba(255,230,160,0)');g.addColorStop(0.85,'rgba(255,240,200,'+(0.5*a).toFixed(3)+')');g.addColorStop(1,'rgba(255,255,255,'+a.toFixed(3)+')');
    c.strokeStyle=g;c.lineWidth=1.6;c.globalAlpha=1;c.beginPath();c.moveTo(lerp(r.x1,r.x2,Math.min(1,p*3)*0.7),lerp(r.y1,r.y2,Math.min(1,p*3)*0.7));c.lineTo(r.x2,r.y2);c.stroke();
    drawGlint(c,r.x2,r.y2,10*a+3,a,Math.PI/4);}}
function drawBirths(c,t){for(const b of run.sbirths){const p=b.t/b.dur,a=p<0.15?p/0.15:Math.max(0,1-(p-0.15)/0.85),x=b.x,y=b.y-30*eOC(p),L=40+90*eOC(p);c.globalCompositeOperation='lighter';
    dg('#fff0c0',x,y,L*1.4,0.5*a);dg('#ffffff',x,y,L*0.4,0.7*a);
    c.strokeStyle='#fff0c0';c.lineWidth=1;for(let k=0;k<12;k++){const an=b.a+k*TAU/12+p*0.6,l=Math.hypot(W,H)*(0.25+0.55*eOC(p));c.globalAlpha=0.16*a*(k%2?0.6:1);c.beginPath();c.moveTo(x+Math.cos(an)*L*0.3,y+Math.sin(an)*L*0.3);c.lineTo(x+Math.cos(an)*l,y+Math.sin(an)*l);c.stroke();}
    drawGlint(c,x,y,L,a,0);drawGlint(c,x,y,L*0.5,a*0.8,Math.PI/4);}}
function drawMeteors(c){for(const m of run.meteors){const p=Math.min(1,m.t/m.dur),L=Math.hypot(W,H)*0.6,hx=m.x-Math.cos(m.a)*L*(1-p),hy=m.y-Math.sin(m.a)*L*(1-p),tl2=160;c.globalCompositeOperation='lighter';
    const g=c.createLinearGradient(hx-Math.cos(m.a)*tl2,hy-Math.sin(m.a)*tl2,hx,hy);g.addColorStop(0,'rgba(255,140,70,0)');g.addColorStop(0.7,'rgba(255,200,110,0.5)');g.addColorStop(1,'rgba(255,255,240,1)');
    c.strokeStyle=g;c.lineWidth=4;c.globalAlpha=1;c.beginPath();c.moveTo(hx-Math.cos(m.a)*tl2,hy-Math.sin(m.a)*tl2);c.lineTo(hx,hy);c.stroke();c.lineWidth=1.4;c.stroke();dg('#ffcf5e',hx,hy,24,0.8);dg('#ffffff',hx,hy,8,0.9);
    if(Math.random()<0.7*S.pmul)part(hx,hy,rnd(-30,30)-Math.cos(m.a)*60,rnd(-30,30)-Math.sin(m.a)*60,0.4,pick(['#ffcf5e','#ff9a5a','#fff0c0']),rnd(1.4,2.4),2,0);}}
/* 중력 우물: 등불 둘레에서 안쪽으로 가라앉는 시공 격자 */
function drawWell(c,t){const l=tl('well');if(!l||run.title)return;const SP=CONFIG.SPACE,x=S.mx,y=S.my,R=SP.wellR;c.globalCompositeOperation='lighter';
  for(let k=0;k<4;k++){const q=1-((t*0.22+k/4)%1),rr=24+(R-24)*q*q;c.strokeStyle=run.syn.still?'#e8d8ff':'#ffd88a';c.lineWidth=1;c.globalAlpha=(0.05+0.025*l)*Math.sin(q*Math.PI);c.beginPath();c.arc(x,y,rr,0,TAU);c.stroke();}
  c.strokeStyle='#ffd88a';c.lineWidth=0.8;for(let k=0;k<8;k++){const a0=k*TAU/8+t*0.15;c.globalAlpha=0.05+0.02*l;c.beginPath();for(let i=0;i<=10;i++){const q=i/10,rr=26+(R-26)*q,an=a0+(1-q)*(1-q)*1.4;i?c.lineTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr):c.moveTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr);}c.stroke();}
  c.globalAlpha=0.05;c.setLineDash([2,8]);c.beginPath();c.arc(x,y,R,0,TAU);c.stroke();c.setLineDash([]);}
/* 공허 나침반: 이벤트 쪽을 가리키는 작은 별 */
function drawCompass(c,t){if(!run.relics.compass||run.title)return;const tg=[];for(const o of run.creatures)if(!o.dead&&(o.sp===1||o.sp===2||o.sp===3||o.sp===5))tg.push(o);if(run.rope)tg.push(ropeBottom(run.rope));if(run.cst&&run.cst.st==='show')tg.push(run.cst.pts[run.cst.idx]);
  let i=0;for(const o of tg){const dx=o.x-S.mx,dy=o.y-S.my,d=Math.hypot(dx,dy);if(d<110)continue;const a=Math.atan2(dy,dx),R=46+4*Math.sin(t*4+i),x=S.mx+Math.cos(a)*R,y=S.my+Math.sin(a)*R,tw=0.7+0.3*Math.sin(t*7+i*2);
    c.globalCompositeOperation='lighter';dg('#f0b8ff',x,y,12,0.4*tw);drawGlint(c,x,y,7*tw,0.9,a);c.strokeStyle='#f0b8ff';c.lineWidth=1;c.globalAlpha=0.35;c.beginPath();c.moveTo(x+Math.cos(a)*8,y+Math.sin(a)*8);c.lineTo(x+Math.cos(a)*16,y+Math.sin(a)*16);c.stroke();if(++i>=4)break;}}
/* 몬스터 위 표시: 피폭(황금 점멸) · 시공 일그러짐(일그러진 고리) · 독 */
function spaceMobOv(c,o,a){const t=run.clock;
  if(o.irrU>t){const f=Math.min(1,(o.irrU-t)/0.4);c.globalCompositeOperation='lighter';c.fillStyle='#ffe6a0';for(let k=0;k<3;k++){const an=(o.irrPh||0)+t*3+k*TAU/3,rr=o.r+4;c.globalAlpha=a*0.7*f*(0.5+0.5*Math.sin(t*12+k*2));c.fillRect(o.x+Math.cos(an)*rr-1,o.y+Math.sin(an)*rr-1,2,2);}}
  if(o.dstU>t){const f=Math.min(1,(o.dstU-t)/0.4);c.globalCompositeOperation='lighter';c.strokeStyle='#b8a4ff';c.lineWidth=1;c.globalAlpha=a*0.35*f;c.setLineDash([2,4]);c.lineDashOffset=t*14;c.beginPath();for(let i=0;i<=24;i++){const an=i/24*TAU,rr=o.r+6+Math.sin(an*3+t*5)*1.6;i?c.lineTo(o.x+Math.cos(an)*rr,o.y+Math.sin(an)*rr):c.moveTo(o.x+Math.cos(an)*rr,o.y+Math.sin(an)*rr);}c.closePath();c.stroke();c.setLineDash([]);}
  if(o.psnU>t){c.globalCompositeOperation='lighter';c.strokeStyle='#c8ff8a';c.lineWidth=1;c.globalAlpha=a*0.5;c.setLineDash([2,3]);c.beginPath();c.arc(o.x,o.y,o.r+3,0,TAU);c.stroke();c.setLineDash([]);}}
function spaceOvOn(){return run.crays.length>0||tl('rays')>0||run.worms.length>0||cstOn('scorpius')||run.syn.pulsar;}
/* 아래층(몬스터 밑): 중력장 · 성운 · 웜홀 · 중력 우물 */
function drawSpaceBg(c){if(run.title&&!run.gplan.length)return;const t=run.clock;drawFields(c,t);drawNebulae(c,t);drawWorms(c,t);drawWell(c,t);c.globalCompositeOperation='source-over';c.globalAlpha=1;}
/* 가운데층(투사체와 함께): 초신성 · 중성자별 · 행성 · 방사선 · 유성 · 별자리 · 나침반 */
function drawSpaceMid(c){const t=run.clock;drawNeutrons(c,t);drawOrbits(c,t);drawNovas(c,t);drawCrays(c);drawMeteors(c);drawCst(c,t);drawCompass(c,t);c.globalCompositeOperation='lighter';c.globalAlpha=1;}
function drawSpaceOver(c){const t=run.clock;drawBirths(c,t);drawHyperOver(c,t);c.globalCompositeOperation='source-over';c.globalAlpha=1;}

/* ================= 성좌 트리 STAR CHART (타이틀 → 성좌) ================= */
const CHART_EL=['deep','forest','sky','moon','star'];
const CHART_TXT={
  deep:['펄스 피해 +3%','펄스 피해 +3%','펄스 피해 +3%','튀는 공격(전기뱀장어·번개 연쇄) 대상 +1','심해 원소 1개만 있어도 원소 조화 2개 단계'],
  forest:['최대 등불 +5','최대 등불 +5','최대 등불 +5','남아 있는 스킬·소환물 지속 +15%','숲 원소 1개만 있어도 원소 조화 2개 단계'],
  sky:['스킬 쿨타임 −2%','스킬 쿨타임 −2%','스킬 쿨타임 −2%','봉인 +1 · 다시 뽑기 +1','하늘 원소 1개만 있어도 원소 조화 2개 단계'],
  moon:['치명타 확률 +1.5%','치명타 확률 +1.5%','치명타 확률 +1.5%','아르카나 2장까지 고르기','달 원소 1개만 있어도 원소 조화 2개 단계'],
  star:['경험치 +3%','경험치 +3%','경험치 +3%','융합 쿨타임 −15%','세 번째 스킬 칸 [R]']};
function openChart(from){S.chartFrom=from||'TITLE';S.chartSel=S.chartSel||'';renderChart();setState('CHART');}
function renderChart(){const SP=CONFIG.SPACE,ch=meta.chart,cx=0,cy=0,R0=34,step=50;let svg='',nodes='';
  CHART_EL.forEach((el,bi)=>{const E=ELEMENTS[el],an=-Math.PI/2+bi*TAU/5,l=ch[el]||0;let px=cx+Math.cos(an)*14,py=cy+Math.sin(an)*14;
    for(let i=0;i<5;i++){const r=R0+i*step,bend=Math.sin(i*0.9)*0.06,x=cx+Math.cos(an+bend)*r,y=cy+Math.sin(an+bend)*r,on=i<l,can=i===l,cost=SP.chartCost[i],afford=(meta.stardust||0)>=cost;
      svg+='<line x1="'+px.toFixed(1)+'" y1="'+py.toFixed(1)+'" x2="'+x.toFixed(1)+'" y2="'+y.toFixed(1)+'" class="cl'+(on?' on':'')+'" style="--ec:'+E.col+'"/>';
      nodes+='<g class="cn'+(on?' on':'')+(can?' can':'')+(can&&afford?' ok':'')+'" style="--ec:'+E.col+'" data-a="chart:'+el+':'+i+'" data-h="'+el+':'+i+'" transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+')">'+
        '<circle r="'+(i===4?13:10)+'" class="ch"/>'+(i===4?'<path d="M0 -9L2.6 -2.6L9 0L2.6 2.6L0 9L-2.6 2.6L-9 0L-2.6 -2.6Z" class="cs"/>':'<circle r="3.6" class="cs"/>')+'</g>';px=x;py=y;}
    const lx=cx+Math.cos(an)*(R0+4*step+42),ly=cy+Math.sin(an)*(R0+4*step+42);nodes+='<text x="'+lx.toFixed(1)+'" y="'+(ly+4).toFixed(1)+'" class="ct" style="--ec:'+E.col+'">'+E.name+' '+l+'/5</text>';});
  const h='<h2>성좌 STAR CHART</h2><div id="chDust" class="num">별가루 '+fmt(meta.stardust||0)+'</div>'+
    '<div id="chWrap"><svg id="chSvg" viewBox="-300 -290 600 580"><circle r="18" class="cc"/><path d="M0 -14L4 -4L14 0L4 4L0 14L-4 4L-14 0L-4 -4Z" class="ccs"/>'+svg+nodes+'</svg></div>'+
    '<div id="chDesc"></div><div class="ctr">'+(CONFIG.DEV?'<button class="btn sm" data-a="chart:dev">DEV 별가루 +100</button>':'')+'<button class="btn" data-a="chart:reset">되돌리기 (무료)</button><button class="btn pri" data-a="chart:back">돌아가기</button></div>'+
    '<div class="chNote">별가루는 우주 맵의 별자리와 보스에서 가장 많이 얻고, 다른 맵 보스에서도 조금 얻는다. 갈래마다 앞 별을 켜야 다음 별을 켤 수 있다.</div>';
  $('chPanel').innerHTML=h;chartDesc(S.chartSel);
  $('chPanel').querySelectorAll('.cn').forEach(el=>{el.addEventListener('pointerenter',()=>{sfx('hover');chartDesc(el.dataset.h);});});}
function chartDesc(k){const ds=$('chDesc');if(!ds)return;if(!k){ds.innerHTML='<b>성좌 트리</b> — 별을 켜면 모든 잠수에 영구로 적용된다. 별을 눌러 켜고, 언제든 무료로 되돌릴 수 있다.';return;}
  const p=k.split(':'),el=p[0],i=+p[1],E=ELEMENTS[el],l=meta.chart[el]||0,cost=CONFIG.SPACE.chartCost[i];
  ds.innerHTML='<b style="color:'+E.col+'">'+E.name+' '+(i+1)+'번째 별</b> — '+CHART_TXT[el][i]+' <i>· '+(i<l?'켜짐':i===l?cost+' 별가루'+((meta.stardust||0)<cost?' (부족)':''):'앞 별을 먼저 켜야 한다')+'</i>';}
function chartAct(a){const p=a.split(':');
  if(p[1]==='back'){if(S.chartFrom==='MAPS')openMaps();else toTitle();return;}
  if(p[1]==='dev'){if(CONFIG.DEV){meta.stardust=(meta.stardust||0)+100;saveMeta();renderChart();}return;}
  if(p[1]==='reset'){let back=0;for(const el of CHART_EL){for(let i=0;i<(meta.chart[el]||0);i++)back+=CONFIG.SPACE.chartCost[i];meta.chart[el]=0;}meta.stardust=(meta.stardust||0)+back;saveMeta();renderChart();return;}
  const el=p[1],i=+p[2],l=meta.chart[el]||0;S.chartSel=el+':'+i;if(i!==l||l>=5){chartDesc(S.chartSel);return;}const cost=CONFIG.SPACE.chartCost[i];if((meta.stardust||0)<cost){chartDesc(S.chartSel);return;}
  meta.stardust-=cost;meta.chart[el]=l+1;saveMeta();sfx('chord');renderChart();}

/* ================= 세 번째 스킬 칸 · 융합 쌍 고르기 ================= */
const KEY_ORD={Q:0,E:1,R:2};
function sortSkills(){run.skills.sort((a,b)=>(KEY_ORD[a.key]||0)-(KEY_ORD[b.key]||0));}
function freeKey(){for(const k of['E','Q','R'])if(!run.skills.some(s=>s.key===k)&&(k!=='R'||slot3()))return k;return'';}
/* VI가 된 두 스킬 중 융합 표에 있는 쌍 — 최근에 VI가 된 쌍이 앞 */
function fusePairs(){const vi=run.skills.filter(s=>s.evo>=EVO_MAX),m={};
  for(let i=0;i<vi.length;i++)for(let j=i+1;j<vi.length;j++){let k=[vi[i].id,vi[j].id].sort().join('+');if(!FUSIONS[k])k=elKey(SKILLS[vi[i].id].el,SKILLS[vi[j].id].el);if(!FUSIONS[k])continue;
    const t=Math.min(vi[i].viAt||0,vi[j].viAt||0);if(m[k]===undefined||t>m[k])m[k]=t;}
  return Object.keys(m).sort((a,b)=>m[b]-m[a]);}
function fusePause(){const ps=fusePairs();if(ps.length<2)return'';const cur=fusionKey();
  return'<h3>융합 쌍 FUSION PAIR</h3><div class="dev"><div class="dvr">'+ps.map(k=>'<button class="btn sm'+(k===cur?' on':'')+'" data-a="fuse:'+k+'">'+FUSIONS[k].name+'</button>').join('')+'</div></div>';}
function fuseAct(a){const k=a.slice(5);if(!fusePairs().includes(k))return;run.fusePick=k;if(run.fusion){run.fusion.id=k;buildSkillHud();}renderPause();}
