'use strict';
/* ABYSS LANTERN — 보스 */
/* ============ 14. 보스: 리바이어던 ============ */
function spawnBoss(){const B=CONFIG.BOSS,bk=1+CONFIG.ENDLESS.bossStep*run.bossKills,hp=clamp((stDps()*B.weak*B.focus+dps30()*B.aoeShare)*bk,B.hpMin,B.hpMax*bk)*MAP().hpMul*abBossHp();
  {const L=MAP().bosses,bi=L.indexOf(run.bossKind);run.bossKind=bi<0?pick(L):L[(bi+1)%L.length];}const kd=BOSS_KINDS[run.bossKind];discover('boss','b'+run.bossKind);
  run.boss={isBoss:true,active:true,dead:false,kind:run.bossKind,mech:BOSS_KINDS[run.bossKind].mech,x:W/2,y:H+B.ry+60,r:B.ry,sc:1,hp:hp,maxHp:hp,t:0,flash:0,pop:0,biteT:3,sumT:7,wvT:3,ga:rnd(TAU),gt:0,chain:0,enr:false,fade:1,
    lure:{isLure:true,type:'lure',x:W/2,y:H,r:B.lureR,dead:false,inf:0,hp:1,maxHp:1}};
  sfx('roar');shake(1);banner(kd.name+' '+kd.en,kd.sub,2.6);const hc=BOSS_KINDS[run.bossKind].hue;run.vign=1;
  for(let i=0;i<6;i++)ring(W/2,H+40,40,Math.max(W,H)*(0.45+i*0.12),1.2,i%2?COL.white:hc,3-i*0.3,{a:0.9,delay:i*0.14});for(let k=0;k<70;k++)part(rnd(W),H+10,rnd(-20,20),rnd(-280,-120),rnd(1,2.2),hc,rnd(2,3.5),0.4,0);}
function addSnap(x,y,r,dmg){if(run.ended||run.dying>=0)return;run.bites.push({x:x,y:y,r:r,dmg:dmg,t:0,snap:false,dead:false});}
function addBite(){if(!bossUp())return;addSnap(S.mx,S.my,CONFIG.BOSS.biteR,CONFIG.LANTERN.bite);}
function updBites(dt){const B=CONFIG.BOSS,bt=run.bites;for(let i=0;i<bt.length;i++){const q=bt[i];q.t+=dt;
    if(!q.snap&&q.t>=B.biteT){q.snap=true;sfx('bite');shake(0.3);if(Math.hypot(S.mx-q.x,S.my-q.y)<=q.r)hurt(q.dmg);}
    if(q.t>=B.biteT+B.biteSnap+0.15)q.dead=true;}}
function choirPt(b,i){const B=CONFIG.BOSS,an=-Math.PI/2+i*TAU/5+b.t*0.15;return{x:b.x+Math.cos(an)*B.rx*0.62*b.sc,y:b.y+Math.sin(an)*B.ry*0.62*b.sc};}
function updWaves(dt){const B=CONFIG.BOSS,ws=run.waves,far=Math.hypot(W,H);
  for(let i=0;i<ws.length;i++){const w=ws[i];w.r+=B.waveSpeed*dt;if(w.r>far){w.dead=true;continue;}
    if(!w.hit){const dx=S.mx-w.x,dy=S.my-w.y,d=Math.hypot(dx,dy);
      if(Math.abs(d-w.r)<=B.waveW){let an=Math.atan2(dy,dx)-w.ga;while(an>Math.PI)an-=TAU;while(an<-Math.PI)an+=TAU;
        if(!(Math.abs(an)<B.waveGap||Math.PI-Math.abs(an)<B.waveGap)){w.hit=true;hurt(B.waveDmg);}}}}}
function updBoss(dt){const b=run.boss;if(!b)return;const B=CONFIG.BOSS;b.t+=dt;if(b.snr>0)b.snr-=dt;if(b.flash>0)b.flash-=dt;if(b.pop>0)b.pop-=dt;
  b.x=W/2;b.y=lerp(H+B.ry+60,H*(b.mech?0.55:0.62),eOC(b.t/B.rise));b.sc=1+0.03*Math.sin(b.t*1.2);
  const l=b.lure;
  if(b.mech===1||b.mech===3){const an=b.t*(b.mech===3?0.55:0.7);l.x=b.x+Math.cos(an)*(B.rx+46)*(b.mech===3?1.25:1);l.y=b.y+Math.sin(an)*(B.ry+46)*(b.mech===3?0.7:1);}
  else if(b.mech===2){const p=choirPt(b,Math.floor(b.t/B.starHold)%5);l.x=p.x;l.y=p.y;}
  else{l.x=b.x+Math.sin(b.t*1.3)*90;l.y=b.y-B.ry*b.sc-70+Math.sin(b.t*2.1)*8;}
  l.x=clamp(l.x,40,W-40);l.y=clamp(l.y,50,H-40);
  if(b.dead){b.fade=Math.max(0,b.fade-dt*0.9);if(run.endless&&b.fade<=0)run.boss=null;return;}
  if(b.cryst>0)b.cryst-=dt;
  if(b.burn>0){const P=CONFIG.SKILL.prism;b.burn-=dt;b.burnT-=dt;if(b.burnT<=0){b.burnT+=P.burnTick;damage(b,skillDmg(P.burnDmg),'burn',null);if(run.boss!==b||b.dead)return;}}
  if(Math.random()<0.5*S.pmul){const hc=b.enr?COL.coral:BOSS_KINDS[b.kind].hue;part(b.x+rnd(-B.rx,B.rx),b.y+rnd(-B.ry*0.6,B.ry*0.6),rnd(-8,8),rnd(-60,-25),rnd(0.9,1.6),hc,rnd(1.5,2.6),0.4,0);}
  if(b.t<B.rise)return;
  dt*=abBossSpd();const half=b.hp<=b.maxHp*0.5||abHalf();
  if(b.mech===0){
    b.biteT-=dt;if(b.biteT<=0){b.biteT=B.biteEvery;addBite();if(half){schedule(B.tripleGap,addBite);schedule(B.tripleGap*2,addBite);}}
    b.sumT-=dt;if(b.sumT<=0){b.sumT=B.summonEvery;for(let i=0;i<B.summonN;i++){const a=i/B.summonN*TAU;mk('darter',b.x+Math.cos(a)*(B.rx+10),b.y+Math.sin(a)*(B.ry+10),{ang:a,fade:0.3});}
      ring(b.x,b.y,B.rx*0.8,B.rx*1.6,0.5,CREATURES.darter.color,2,{a:0.8});}
  }else if(b.mech===3){
    b.ga+=B.gazeSpin*0.75*(half?1.35:1)*dt;b.gt-=dt;
    if(b.gt<=0){const L=Math.hypot(W,H),cx=Math.cos(b.ga)*L,cy=Math.sin(b.ga)*L;if(segDist(S.mx,S.my,b.x,b.y,b.x+cx,b.y+cy)<=B.gazeW||segDist(S.mx,S.my,b.x,b.y,b.x-cx,b.y-cy)<=B.gazeW){b.gt=B.gazeTick;hurt(B.gazeHit);}}
    b.wvT-=dt;if(b.wvT<=0){b.wvT=B.waveEvery*1.5*(half?0.75:1);run.waves.push({x:b.x,y:b.y,r:B.ry*0.4,ga:rnd(TAU),hit:false,dead:false});sfx('bite');}
    b.sumT-=dt;if(b.sumT<=0){b.sumT=B.summonEvery;for(let i=0;i<10;i++){const a=i/10*TAU;mk('darter',b.x+Math.cos(a)*(B.rx+10),b.y+Math.sin(a)*(B.ry+10),{ang:a,fade:0.3});}ring(b.x,b.y,B.rx*0.8,B.rx*1.6,0.5,BOSS_KINDS[b.kind].hue,2,{a:0.8});}
  }else if(b.mech===1){
    b.ga+=B.gazeSpin*(half?1.6:1)*dt;b.gt-=dt;
    if(b.gt<=0){const L=Math.hypot(W,H),cx=Math.cos(b.ga)*L,cy=Math.sin(b.ga)*L;let hit=segDist(S.mx,S.my,b.x,b.y,b.x+cx,b.y+cy)<=B.gazeW;if(half&&!hit)hit=segDist(S.mx,S.my,b.x,b.y,b.x-cx,b.y-cy)<=B.gazeW;
      if(hit){b.gt=B.gazeTick;hurt(B.gazeHit);}}
    b.biteT-=dt;if(b.biteT<=0){b.biteT=B.watchSnap;addBite();}
  }else{
    b.wvT-=dt;if(b.wvT<=0){b.wvT=B.waveEvery*(half?0.7:1);run.waves.push({x:b.x,y:b.y,r:B.ry*0.4,ga:rnd(TAU),hit:false,dead:false});sfx('bite');}
    b.sumT-=dt;if(b.sumT<=0){b.sumT=B.choirSummon;for(let i=0;i<B.choirN;i++){const a=i/B.choirN*TAU;mk('phantom',b.x+Math.cos(a)*(B.rx+10),b.y+Math.sin(a)*(B.ry+10),{ang:a,fade:0.4});}
      ring(b.x,b.y,B.rx*0.8,B.rx*1.6,0.5,CREATURES.phantom.color,2,{a:0.8});}
  }
  if(b.t-B.rise>=B.enrageAt){if(!b.enr){b.enr=true;banner('격노 ENRAGE','등불이 타들어 간다',2);sfx('roar');}
    if(!run.ended&&run.dying<0){run.lantern-=CONFIG.LANTERN.enrage*dt*(run.relics.ward?CONFIG.RELIC.ward:1);checkLantern();}}
}
function bossDie(){const b=run.boss,B=CONFIG.BOSS;if(abShade(b))return;b.dead=true;b.hp=0;run.bossKills++;spaceBossDie();
  for(let i=0;i<run.bites.length;i++)run.bites[i].dead=true;for(let i=0;i<run.waves.length;i++)run.waves[i].dead=true;shake(1);flash(CONFIG.FLASH.boss,CONFIG.FLASH.boss);sfx('roar');
  if(run.endless){const En=CONFIG.ENDLESS;run.hitstop=B.stop;run.nextBoss=run.time+En.bossEvery;run.lantern=Math.min(run.lanternMax,run.lantern+En.heal);sfx('win');
    for(let i=0;i<6;i++)ring(b.x,b.y,40,Math.max(W,H)*0.6,0.9,i%2?COL.pale:COL.white,2.5,{a:1,delay:i*0.1});rewardMotes(b.x,b.y,need(run.level)*1.5,COL.pale);
    banner(MAP().lord+' 격파 ×'+run.bossKills,'더 강해져서 다시 깨어난다',2.4);queueCard('relic');return;}
  run.ended=true;run.cleared=true;run.ending=0;run.hitstop=B.stop;run.cardQ.length=0;run.cardDelay=-1;}
function continueEndless(){if(S.state!=='RESULT'||!run.cleared||run.endless||run.dying>=0)return;const En=CONFIG.ENDLESS;
  run.endless=true;run.ended=false;run.ending=-1;run.endRings=0;run.endMotes=0;run.boss=null;run.endT0=run.time;run.nextBoss=run.time+En.bossEvery;run.flash=0;run.hitstop=0;run.bites.length=0;ENDZ.hp=ZONES[3].hp;ENDZ.lum=ZONES[3].lum;ENDZ.en='ENDLESS · 압력 0';
  run.lantern=Math.min(run.lanternMax,run.lantern+En.heal);setState('PLAYING');schedule(0.3,()=>banner(MAP().endless[0]+' '+MAP().endless[1],'갈수록 압력이 등불을 짓누른다',2.6));}
function endingTick(){const B=CONFIG.BOSS,b=run.boss,t=run.ending;
  while(run.endRings<B.rings&&t>=run.endRings*0.11){ring(b.x+rnd(-60,60),b.y+rnd(-40,40),40,Math.max(W,H)*0.7,0.9,run.endRings%2?COL.pale:COL.white,2.5,{a:1});run.endRings++;shake(0.25);if(run.endRings===4)sfx('win');}
  const want=Math.min(B.motes,Math.floor(t/1.5*B.motes));
  while(run.endMotes<want){const a=rnd(TAU),d=rnd(B.rx);spawnMote(b.x+Math.cos(a)*d,b.y+Math.sin(a)*d*0.7,0,pick([COL.pale,COL.white,COL.teal]),true);run.endMotes++;}
  if(t>=3.6)showResult(true);}
