'use strict';
/* ABYSS LANTERN — 스킬 공통 · 융합 */
/* ============ 13. 스킬 공통 · 융합 ============ */
function skillDmg(coef){return coef*calcP()*skillMul();}
function baseCd(id,evo){const K=CONFIG.SKILL[id];let cd=K.cd;for(let i=0;i<evo;i++){if(K.evoCd)cd+=K.evoCd[i]||0;if(K.evoCdMul)cd*=K.evoCdMul[i]||1;}return cd;}
function skCd(s){return(s.fusion?CONFIG.FUSION.cd*spaceFuseCd():baseCd(s.id,s.evo))*cdMul();}
function maxCh(s){return s.id==='flare'&&s.evo>=5?CONFIG.SKILL.flare.charges:1;}
function newSkill(id,key){return{id:id,key:key,evo:0,cd:0,max:1,ch:1,blink:0,glow:0,auto:CONFIG.SKILL.current.autoCd};}
function spendCharge(s){s.ch--;if(s.cd<=0)s.cd=s.max=skCd(s);}
/* 쿨타임은 시전한 효과(광선 · 블랙홀 · 구름 …)가 다 끝난 뒤부터 돈다. 도깨비불 · 초승달 칼날 · 씨앗 심기는 예외.
   시전 순간 새로 생긴 본체 효과에 own=스킬을 붙여 두고, own이 살아 있는 동안 쿨타임을 멈춘다 (최대 HOLD_MAX초). */
const HOLD_ARR=['flares','sonars','whales','baits','beams','vortex','vines','briars','vroots','tornados','storms','glades','moths','novas','orbitG','worms','suns'];
const NO_HOLD={wisp:1,crescent:1,seed:1},HOLD_MAX=20;
function holdCast(s,fn){if(s.id&&NO_HOLD[s.id]){fn();return;}s.holdAt=run.clock;holdTag(s,fn);}
/* fn 동안 새로 생긴 본체 효과와 예약(schedule)에 주인을 붙인다 — 예약이 실행될 때도 다시 불린다 */
function holdTag(s,fn){const L=HOLD_ARR.map(k=>run[k]?run[k].length:0),prev=run.holdOwner;run.holdOwner=s;
  try{fn();}finally{run.holdOwner=prev;for(let i=0;i<HOLD_ARR.length;i++){const a=run[HOLD_ARR[i]];if(a)for(let j=L[i];j<a.length;j++)if(!a[j].own)a[j].own=s;}}}
function holdSet(){const o=new Set();for(const e of run.sched)if(e.own&&!e.done)o.add(e.own);for(const k of HOLD_ARR){const a=run[k];if(a)for(let j=0;j<a.length;j++){const e=a[j];if(e.own&&!e.dead)o.add(e.own);}}return o;}
function skHeld(s,hs){return hs.has(s)&&run.clock-(s.holdAt||0)<HOLD_MAX;}
function castSkill(key){if(S.state!=='PLAYING'||run.ended||run.dying>=0)return;const s=run.skills.find(k=>k.key===key);if(!s)return;if(SKILL_RECAST[s.id]&&SKILL_RECAST[s.id](s))return;if(s.ch<=0)return;
  spendCharge(s);holdCast(s,()=>SKILL_CAST[s.id](s,S.mx,S.my));skyOnCast(s);moonOnCast(s);spaceOnCast(s);
  if(run.relics.echo&&Math.random()<CONFIG.RELIC.echoChance){s.ch=Math.min(maxCh(s),s.ch+1);if(s.ch>=maxCh(s))s.cd=0;s.blink=0.5;sfx('ready');ring(S.mx,S.my,10,70,0.4,RELIC_COL,2,{a:1});}}
function chainBolt(x,y,jumps,range,first,coef,hit,s,eel){const K=CONFIG.SKILL.current;let px=x,py=y;eel=eel||!!s;jumps+=spaceChainAdd();
  for(let i=0;i<jumps;i++)schedule(i*K.gap,()=>{const t=findTarget(px,py,'near',i===0?first:range,hit);if(!t)return;hit.add(t);bolt(px,py,t.x,t.y,eel);px=t.x;py=t.y;sfx('zap');zap(s||null,t,coef);});}
function lineHit(x,y,a,d,hw){const ca=Math.cos(a),sa=Math.sin(a),cs=run.creatures,n=cs.length;
  for(let i=0;i<n;i++){const c=cs[i];if(c.dead)continue;if(Math.abs((c.x-x)*sa-(c.y-y)*ca)<=hw+c.r)damage(c,d,'skill',null);}
  if(bossUp()){const b=run.boss,l=b.lure;if(Math.abs((l.x-x)*sa-(l.y-y)*ca)<=hw+l.r)damage(l,d,'skill',null);else if(Math.abs((b.x-x)*sa-(b.y-y)*ca)<=hw+CONFIG.BOSS.ry)damage(b,d,'skill',null);}}
function hudSkills(){return run.fusion?run.skills.concat([run.fusion]):run.skills;}
function fusionKey(){const ps=fusePairs();if(run.fusePick&&ps.includes(run.fusePick))return run.fusePick;return ps[0]||run.skills.map(s=>s.id).sort().join('+');}
function checkFusion(){if(run.fusion||!fusePairs().length)return;const id=fusionKey(),d=FUSIONS[id];if(!d)return;
  discover('fusion',id);run.fusion={id:id,key:'T',fusion:true,evo:0,cd:0,max:1,ch:1,blink:0,glow:3,auto:0};buildSkillHud();
  schedule(0.5,()=>{banner('융합 스킬 해금 · '+d.name,'[T] 키로 시전 — '+d.desc,3.2);sfx('syn');for(let i=0;i<4;i++)ring(S.mx,S.my,14,140+i*50,0.7,i%2?d.color:COL.white,2.2,{a:1,delay:i*0.08});flash(0.2);});}
function castFusion(){const f=run.fusion;if(!f||f.ch<=0||S.state!=='PLAYING'||run.ended||run.dying>=0)return;spendCharge(f);shake(0.3);holdCast(f,()=>FUSION_CAST[f.id](S.mx,S.my));skyOnCast(f);moonOnCast(f);}
function fuseVortex(x,y,r,cr,dur,f){run.vortex.push({x:x,y:y,r:r,cr:cr,dur:dur,t:0,evo:0,mult:1,seen:new Set(),tick:9,sub:null,dead:false,st:0,ba:rnd(TAU),bt:0,f:f});}
function fuseStorm(x,y){const F=CONFIG.FUSION.storm,K=CONFIG.SKILL.flare;sfx('flareDrop');run.flares.push({x:x,y:y,t:K.delay,max:K.delay,dead:false});
  schedule(K.delay,()=>{flareBoom(x,y,F.r,1.5);aoe(x,y,F.r,skillDmg(F.dmg),'skill',null);const hit=new Set();for(let k=0;k<F.chains;k++)schedule(0.05+k*0.06,()=>chainBolt(x,y,F.jumps,F.range,1e5,F.bolt,hit));});}
function fuseSing(x,y){const F=CONFIG.FUSION.sing;sfx('mael');fuseVortex(x,y,Math.hypot(W,H),F.cr,F.dur,{vis:F.vis,coef:F.dmg,nova:true});}
function fuseSun(x,y){const F=CONFIG.FUSION.sun;sfx('prism');run.suns.push({x:x,y:y,t:0,dur:F.dur,tick:0,st:0,a:rnd(TAU),dead:false});}
function fuseThunder(x,y){const F=CONFIG.FUSION.thunder;sfx('mael');fuseVortex(x,y,F.r,F.cr,F.dur,{vis:F.r,coef:F.dmg,strike:F.strike,bolt:F.bolt});}
function latLine(x,y,a){const F=CONFIG.FUSION.lattice;sfx('zap');shake(0.08);run.bolts.push(a?{x1:x,y1:-10,x2:x,y2:H+10,t:0.3,dead:false}:{x1:-10,y1:y,x2:W+10,y2:y,t:0.3,dead:false});lineHit(x,y,a,skillDmg(F.dmg),F.hw);}
function fuseLattice(){const F=CONFIG.FUSION.lattice;let k=0;sfx('prism');
  for(let i=0;i<F.rows;i++){const yy=H*(i+0.5)/F.rows;schedule(F.gap*k++,()=>latLine(0,yy,0));}
  for(let i=0;i<F.cols;i++){const xx=W*(i+0.5)/F.cols;schedule(F.gap*k++,()=>latLine(xx,0,Math.PI/2));}}
function fuseHorizon(x,y){const F=CONFIG.FUSION.horizon;sfx('mael');sfx('prism');fuseVortex(x,y,Math.hypot(W,H),F.cr,F.dur,{vis:F.vis,coef:F.dmg,beam:F.beam,beamTick:F.beamTick,spin:F.spin});}
const FUSION_CAST={'current+flare':fuseStorm,'flare+mael':fuseSing,'flare+prism':fuseSun,'current+mael':fuseThunder,'current+prism':fuseLattice,'mael+prism':fuseHorizon};
function updSuns(dt){const su=run.suns,F=CONFIG.FUSION.sun;
  for(let i=0;i<su.length;i++){const s=su[i];s.t+=dt;s.a+=F.spin*dt;s.tick-=dt;if(s.tick<=0){s.tick+=F.tick;aoe(s.x,s.y,F.r,skillDmg(F.dmg),'skill',null);}
    s.st-=dt;if(s.st<=0){s.st+=F.spokeTick;for(let k=0;k<3;k++)lineHit(s.x,s.y,s.a+k*Math.PI/3,skillDmg(F.spoke),10);}
    if(Math.random()<0.8*S.pmul){const a=rnd(TAU);part(s.x+Math.cos(a)*20,s.y+Math.sin(a)*20,Math.cos(a)*rnd(60,160),Math.sin(a)*rnd(60,160),0.6,COL.pale,2,2,0);}
    if(s.t>=s.dur){s.dead=true;flareBoom(s.x,s.y,F.endR,1.5);aoe(s.x,s.y,F.endR,skillDmg(F.endDmg),'skill',null);}}}
/* 스킬 시전 함수 등록부 — 원소별 스킬 파일이 자기 스킬을 여기에 등록한다 */
const SKILL_CAST={};
function updSkills(dt){const K=CONFIG.SKILL,sk=hudSkills(),rate=(run.buffs.rapids>0?2.5:1)*skyCdRate();
  run.capB=Math.min(K.current.capRate,(run.capB||0)+K.current.capRate*dt);
  const hs=holdSet();
  for(let i=0;i<sk.length;i++){const s=sk[i],mc=maxCh(s);s.held=s.ch<mc&&skHeld(s,hs);
    if(s.ch<mc){if(s.cd<=0)s.cd=s.max=skCd(s);if(!s.held)s.cd-=dt*rate;if(s.cd<=0){s.ch++;s.cd=0;s.blink=0.5;sfx('ready');if(s.ch<mc)s.cd=s.max=skCd(s);}}
    else{s.ch=mc;s.cd=0;}
    if(s.blink>0)s.blink-=dt;if(s.glow>0)s.glow-=dt;
    if(s.id==='current'&&s.evo>=3){s.auto-=dt;if(s.auto<=0){s.auto=K.current.autoCd;castCurrent(s,S.mx,S.my,true);}}}
  shPass(updFlareZones,['flares','zones'],dt);
  const ss=run.skills.find(s=>s.id==='sonar');run.snrEvo=ss?ss.evo:-1;
  const vs=run.skills.find(s=>s.id==='vine'),ws=run.skills.find(s=>s.id==='wisp');run.vineEvo=vs?vs.evo:-1;run.wispEvo=ws?ws.evo:-1;
  updSuns(dt);updElFx(dt);updFeats(dt);shPass(updVortex,['vortex'],dt);shPass(updBeams,['beams'],dt);shPass(updSonar,['sonars','whales'],dt);shPass(updLure,['baits'],dt);
  shPass(updForestSk,['vines','briars','vblooms','vroots','seeds','sproj'],dt);shPass(updWisps,['wisps'],dt);shPass(updStormSk,['tornados','tfall','hail','storms','smarks','sbolts','scorch'],dt);
  shPass(updBlades,['blades','mtrails'],dt);shPass(updGlades,['glades','dews','refls'],dt);shPass(updMoths,['moths','mdust','mgrains'],dt);shPass(updSpaceSk,['novas','nebulae','neutrons','orbits','orbitG','worms'],dt);
}
function updForestSk(dt){updVines(dt);updSeeds(dt);}
function updStormSk(dt){updTornados(dt);updStorms(dt);}
/* 플레어 낙하 표시 · 불바다 장판 (그림자 분신이 따로 돌릴 수 있도록 분리) */
function updFlareZones(dt){const K=CONFIG.SKILL;
  const fl=run.flares;for(let i=0;i<fl.length;i++){const f=fl[i];if(f.tgt&&!f.tgt.dead){f.x=f.tgt.x;f.y=f.tgt.y;}f.t-=dt;if(f.t<=0)f.dead=true;
    else if(f.vent){if(Math.random()<0.55*S.pmul)part(f.x+rnd(-14,14),f.y+rnd(-3,3),rnd(-8,8),rnd(-110,-50),rnd(0.35,0.6),Math.random()<0.5?'#bff6ff':'#8ff0ff',rnd(1.2,2.2),1.5,-20);}
    else if(S.pmul>0.6&&Math.random()<0.7){const p=1-f.t/f.max,q=1-p*p,oy=f.y-170*q;part(f.x+rnd(-2,2),oy+rnd(-2,2),rnd(-15,15),rnd(-30,-5),0.35,'#ffe9b0',rnd(1.4,2.4),2,0,5);}}
  const zs=run.zones;for(let i=0;i<zs.length;i++){const z=zs[i];z.life-=dt;z.tick-=dt;if(z.tick<=0){z.tick+=K.flare.zoneTick;aoe(z.x,z.y,z.r,skillDmg(K.flare.zoneDmg),'skill',null);}
    inCircle(z.x,z.y,z.r,c=>{if(!c.sp)c.slow=0.12;});if(z.life<=0)z.dead=true;}}
