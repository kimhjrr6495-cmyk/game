'use strict';
const SK_KEY={KeyQ:'Q',KeyE:'E',KeyR:'R'};
/* ABYSS LANTERN — 업데이트 · 메인 루프 · 입력 · 초기화 */
/* ============ 19. 업데이트 / 메인 루프 ============ */
function updFx(dt){
  const ps=run.parts;for(let i=0;i<ps.length;i++){const p=ps[i];p.t-=dt;if(p.t<=0){p.dead=true;continue;}const k=Math.exp(-p.drag*dt);p.vx*=k;p.vy=p.vy*k+p.gy*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}
  const rs=run.rings;for(let i=0;i<rs.length;i++){const r=rs[i];r.t+=dt;if(r.t>=r.dur)r.dead=true;}
  const ns=run.nums;for(let i=0;i<ns.length;i++){const n=ns[i];n.t+=dt;if(n.t>=0.5)n.dead=true;}
  const bo=run.bolts;for(let i=0;i<bo.length;i++){const b=bo[i];b.t-=dt;if(b.t<=0){b.dead=true;continue;}b.rt=(b.rt||0)-dt;if(b.rt<=0){b.rt=0.045;genBolt(b);}}
  const ry=run.rays;for(let i=0;i<ry.length;i++){ry[i].t-=dt;if(ry[i].t<=0)ry[i].dead=true;}
  const pl=run.pillars;for(let i=0;i<pl.length;i++){pl[i].t+=dt;if(pl[i].t>=pl[i].dur)pl[i].dead=true;}
  for(const L of[run.glows,run.marks])for(let i=0;i<L.length;i++){L[i].t+=dt;if(L[i].t>=L[i].dur)L[i].dead=true;}
  for(let l=0;l<2;l++){const pts=S.snow[l],D=MAP().dust;for(let i=0;i<pts.length;i++){const p=pts[i];p.y-=p.v*D.vy*dt/Math.max(1,H);p.x+=p.v*D.vx*dt/Math.max(1,W);if(p.y<0){p.y+=1;p.x=Math.random();}else if(p.y>1)p.y-=1;if(p.x<0)p.x+=1;else if(p.x>1)p.x-=1;}}
  const s=run.sil;if(s.on){s.x+=s.dir*22*dt;if(s.x<-520||s.x>W+520){s.on=false;s.t=rnd(20,40);}}else{s.t-=dt;if(s.t<=0){s.on=true;s.dir=Math.random()<0.5?1:-1;s.x=s.dir>0?-460:W+460;s.y=rnd(H*0.2,H*0.8);s.sc=rnd(0.8,1.4);}}
}
function update(dt){run.clock+=dt;const live=!run.title&&!run.ended&&run.dying<0;if(live)run.time+=dt;run.moteFrame=0;run.zoneT+=dt;
  run.j=run.title?0:clamp(0.6*run.time/CONFIG.BOSS.time+0.4*run.level/50,0,1.3);AU.j=Math.min(1,run.j);if(run.kbT>0){run.kbT-=dt;if(run.kbT<=0)run.kb=0;}
  const sec=Math.floor(run.clock);if(sec!==run.dmgSec){run.dmgSec=sec;run.dmgLog[sec%30]={};if(!run.title&&!run.ended)checkAch();}
  gridBuild();
  if(!run.title)timeline(dt);
  spawnFill();
  run.pulseT-=dt;
  if(run.dying<0){if(S.click){S.click=false;run.clickAt=run.clock;if(run.clock-run.lastPulse>=CONFIG.PULSE.minGap){firePulse(S.mx,S.my);run.pulseT=pulseInt();}}
    else if(S.down&&run.pulseT<=0){firePulse(S.mx,S.my);run.pulseT=pulseInt();}}
  runSched();
  if(!run.title){updSkills(dt);updTechs(dt);}
  updCreatures(dt);wxTick(dt);updBoss(dt);updBites(dt);updWaves(dt);procAoe();updMotes(dt);updFx(dt);
  if(run.noteT>0){run.noteT-=dt;if(run.noteT<=0)run.noteIdx=0;}
  for(const k in run.buffs)if(run.buffs[k]>0)run.buffs[k]-=dt;
  compact(run.creatures);compact(run.parts);compact(run.rings);compact(run.motes);compact(run.nums);compact(run.sparks);compact(run.bolts);compact(run.rays);
  compact(run.beams);compact(run.pillars);compact(run.glows);compact(run.marks);compact(run.shards);compact(run.slines);compact(run.suns);compact(run.efx);compact(run.vortex);compact(run.zones);compact(run.flares);compact(run.charges);compact(run.bites);compact(run.waves);compact(run.sonars);compact(run.whales);compact(run.baits);
  for(const L of[run.vines,run.briars,run.vblooms,run.vroots,run.seeds,run.sproj,run.wisps,run.lflowers,run.tornados,run.tfall,run.hail,run.storms,run.smarks,run.sbolts,run.scorch,run.feathers,run.srays,run.blades,run.mtrails,run.glades,run.dews,run.refls,run.moths,run.mdust,run.mgrains,run.shades,run.novas,run.nebulae,run.neutrons,run.orbits,run.orbitG,run.worms,run.crays,run.sbirths,run.meteors])compact(L);
  if(!Number.isFinite(run.lumens))run.lumens=0;if(!Number.isFinite(run.lantern))run.lantern=run.lanternMax;
  audioLow(live&&run.lantern/run.lanternMax<=CONFIG.LANTERN.low);
}
function step(rdt){let dt=rdt;
  if(run.hitstop>0){run.hitstop-=rdt;dt=0;}
  else{
    if(run.ending>=0){run.ending+=rdt;endingTick();if(S.state!=='PLAYING')return;if(run.ending<CONFIG.BOSS.slow)dt*=CONFIG.BOSS.slowScale;}
    if(run.cardDelay>=0){run.cardDelay-=rdt;dt*=clamp(run.cardDelay/CONFIG.LEVEL.slow,0.1,1);
      if(run.cardDelay<=0){run.cardDelay=-1;if(run.cardQ.length&&!run.ended&&run.dying<0){openCard(run.cardQ.shift());return;}run.cardQ.length=0;}}
    if(run.dying>=0){run.dying-=rdt;if(run.dying<=0){showResult(false);return;}}
  }
  run.trauma=Math.max(0,run.trauma-CONFIG.SHAKE.decay*rdt);run.flash=Math.max(0,run.flash-rdt*1.6);run.pulseAnim=Math.max(0,run.pulseAnim-rdt*8);run.absorbPulse=Math.max(0,run.absorbPulse-rdt*6);
  run.lumFlash-=rdt;run.hurtFx=Math.max(0,run.hurtFx-rdt*1.5);run.vign=Math.max(0,run.vign-rdt*0.9);
  if(run.lanternLag>run.lantern)run.lanternLag=Math.max(run.lantern,run.lanternLag-run.lanternMax*0.25*rdt);else run.lanternLag=run.lantern;
  run.trail.push(S.mx,S.my);if(run.trail.length>24)run.trail.splice(0,2);
  if(dt>0)update(dt);
}
function fatal(e){if(S.fatal)return;S.fatal=true;const el=$('err');el.textContent='오류가 발생했습니다 — 새로고침(F5)해 주세요.\n\n'+(e&&e.message?e.message:String(e))+'\n\n'+(e&&e.stack?e.stack:'');el.classList.remove('hide');document.body.classList.remove('play');}
window.onerror=function(msg,src,line,col,err){fatal(err||new Error(msg+' @'+line+':'+col));};
function frame(now){if(S.fatal)return;requestAnimationFrame(frame);
  try{let rdt=(now-S.last)/1000;S.last=now;if(!(rdt>0))rdt=0;
    if(rdt<0.5){S.fpsT+=rdt;S.fpsN++;if(S.fpsT>=2){if(S.fpsN/S.fpsT<CONFIG.FPS_LOW&&S.state==='PLAYING')S.pmul=Math.max(CONFIG.PMUL_MIN,S.pmul*CONFIG.PMUL_STEP);S.fpsT=0;S.fpsN=0;}}
    rdt=Math.min(rdt,CONFIG.DT_MAX);S.rt+=rdt;
    if(S.state==='PLAYING'||S.state==='TITLE'||S.state==='MAPS')step(rdt);
    render();hudUpdate(rdt);uiTick();toastTick();musTick();
  }catch(e){fatal(e);}
}

/* ============ 20. 입력 / 초기화 ============ */
function resize(){const ow=W,oh=H;W=Math.max(320,window.innerWidth);H=Math.max(240,window.innerHeight);
  if(run&&ow>0&&oh>0&&(ow!==W||oh!==H)){const kx=W/ow,ky=H/oh,cs=run.creatures;for(let i=0;i<cs.length;i++){cs[i].x*=kx;cs[i].y*=ky;}for(let i=0;i<run.schools.length;i++){run.schools[i].x*=kx;run.schools[i].y*=ky;}}DPR=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);}
function init(){cv=$('cv');ctx=cv.getContext('2d');resize();scnInit();S.map=meta.lastMap||0;S.mx=W/2;S.my=H*0.62;
  for(let i=0;i<80;i++)S.snow[0].push({x:Math.random(),y:Math.random(),s:rnd(1,1.6),v:rnd(8,16)});
  for(let i=0;i<36;i++)S.snow[1].push({x:Math.random(),y:Math.random(),s:rnd(1.6,2.8),v:rnd(22,40)});
  resetRun(true);titleBest();setState('TITLE');
  window.addEventListener('resize',resize);
  window.addEventListener('pointermove',e=>{S.mx=e.clientX;S.my=e.clientY;});
  window.addEventListener('pointerdown',e=>{S.mx=e.clientX;S.my=e.clientY;audioInit();if(e.button!==0)return;if(e.target&&e.target.closest&&e.target.closest('.ui'))return;if(S.state==='PLAYING'||S.state==='TITLE'){S.down=true;S.click=true;}});
  window.addEventListener('pointerup',()=>{S.down=false;});window.addEventListener('pointercancel',()=>{S.down=false;});
  window.addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('blur',()=>{S.down=false;S.keys={};if(S.state==='PLAYING')openPause();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){S.down=false;S.keys={};if(S.state==='PLAYING')openPause();}});
  window.addEventListener('keyup',e=>{const k=SK_KEY[e.code];if(k)S.keys[k]=false;});
  window.addEventListener('keydown',e=>{const k=e.code;if(SK_KEY[k])S.keys[SK_KEY[k]]=true;if(e.repeat)return;audioInit();
    if(k==='KeyM'){meta.mute=!meta.mute;saveMeta();audioMute();if(S.state==='PAUSE')renderPause();return;}
    if(k==='Escape'){if(S.state==='CHART'){chartAct('chart:back');return;}if(S.state==='PLAYING')openPause();else if(S.state==='PAUSE')setState('PLAYING');else if(S.state==='MAPS')toTitle();return;}
    if(S.state==='PLAYING'){if(k==='KeyQ')castSkill('Q');else if(k==='KeyE')castSkill('E');else if(k==='KeyR')castSkill('R');else if(k==='KeyT')castFusion();}
    else if(S.state==='MAPS'){const m=/^(Digit|Numpad)([1-5])$/.exec(k);if(m){const i=+m[2]-1;if(mapUnlocked(i)){sfx('select');startDive(i);}}else if(k==='Escape')toTitle();}
    else if(S.state==='CARD'||S.state==='SKILL_PICK'){if(k==='Digit1'||k==='Numpad1')chooseCard(0);else if(k==='Digit2'||k==='Numpad2')chooseCard(1);else if(k==='Digit3'||k==='Numpad3')chooseCard(2);else if(k==='Digit4'||k==='Numpad4')chooseCard(3);else if(k==='KeyR'||k==='KeyN')rerollCards();else if(k==='KeyB')toggleSeal();else if(k==='KeyX')skipCard();}
  });
  $('btnDive').addEventListener('click',()=>{sfx('select');openMaps();});$('btnShop').addEventListener('click',()=>{audioInit();sfx('select');openShop('TITLE');});
  document.addEventListener('click',e=>{const t=e.target&&e.target.closest?e.target.closest('[data-a]'):null;if(!t)return;const a=t.dataset.a;sfx('select');
    if(a==='resume'){if(S.state==='PAUSE')setState('PLAYING');}
    else if(a==='title')toTitle();
    else if(a==='dive')startDive();
    else if(a==='maps')openMaps();
    else if(a==='next')startDive(Math.min(MAPS.length-1,(run.map||0)+1));
    else if(a.indexOf('map:')===0){const i=+a.slice(4);if(mapUnlocked(i))startDive(i);}
    else if(a==='shop')openShop(S.state);
    else if(a==='endless')continueEndless();
    else if(a==='codex'){audioInit();openCodex();}
    else if(a==='mute'){meta.mute=!meta.mute;saveMeta();audioMute();renderPause();}
    else if(a.indexOf('shake:')===0){meta.shake=+a.slice(6);saveMeta();renderPause();}
    else if(a.indexOf('music:')===0){meta.music=+a.slice(6);saveMeta();renderPause();}
    else if(a.indexOf('buy:')===0)buy(a.slice(4));
    else if(a.indexOf('dev:')===0)devAct(a);
    else if(a==='arc'){audioInit();openArc();}
    else if(a==='chart'){audioInit();openChart(S.state==='MAPS'?'MAPS':'TITLE');}
    else if(a.indexOf('chart:')===0)chartAct(a);
    else if(a.indexOf('fuse:')===0)fuseAct(a);
    else if(a.indexOf('arc:')===0)arcAct(a);
    else if(a.indexOf('tarot:')===0)tarotAct(a);
    else if(a.indexOf('ab:')===0)abAct(a);
    else if(a.indexOf('card:')===0)cardAct(a);});
  S.last=performance.now();requestAnimationFrame(frame);
}
try{init();}catch(e){fatal(e);}
