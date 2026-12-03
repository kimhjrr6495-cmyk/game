'use strict';
/* ABYSS LANTERN — 패시브(기술) */
/* ============ 12. 기술(패시브) ============ */
function onTech(id){
  if(id==='fire'){const n=T.fireN[tl('fire')-1];while(run.fireflies.length<n)run.fireflies.push({x:S.mx,y:S.my,t:rnd(T.fireCd)});}
  SYNERGY.forEach(s=>{if(!run.syn[s.id]&&tl(s.a)&&tl(s.b)){run.syn[s.id]=true;discover('syn',s.id);schedule(0.2,()=>{banner('SYNERGY · '+s.name+' '+s.en,s.desc,2.2);sfx('syn');ring(S.mx,S.my,14,200,0.6,COL.white,2,{a:1});ring(S.mx,S.my,14,140,0.6,COL.teal,1.5,{a:0.9,delay:0.08});});}});
}
function densest(n){const cs=run.creatures,cand=[];if(cs.length){const tries=Math.min(T.denseSample,cs.length);
  for(let i=0;i<tries;i++){const c=cs[Math.floor(Math.random()*cs.length)];if(c.dead||!onScreen(c))continue;let k=0;inCircle(c.x,c.y,T.denseR,()=>{k++;});cand.push({x:c.x,y:c.y,k:k});}}
  if(bossUp())cand.push({x:run.boss.lure.x,y:run.boss.lure.y,k:999});
  cand.sort((a,b)=>b.k-a.k);const out=[];for(let i=0;i<cand.length&&out.length<n;i++){const s=cand[i];if(out.every(o=>Math.hypot(o.x-s.x,o.y-s.y)>80))out.push(s);}return out;}
function spawnSpark(x,y){if(run.sparks.length>=CONFIG.CAP.sparks)return;const a=rnd(TAU);run.sparks.push({x:x,y:y,vx:Math.cos(a)*220,vy:Math.sin(a)*220,life:T.sparkLife*skyRange(),tgt:null,rt:0,trail:[],dead:false});}
function updTechs(dt){const P=calcP(),lx=S.mx,ly=S.my;updForest(dt);updSky(dt);updMoon(dt);updSpace(dt);
  if(run.relics.star){run.starT-=dt;if(run.starT<=0){const RL=CONFIG.RELIC;run.starT=RL.starCd;const pool=run.creatures.filter(c=>!c.dead&&onScreen(c));if(bossUp())pool.push(run.boss.lure);
    for(let i=0;i<RL.starN&&pool.length;i++){const t=pool.splice(Math.floor(Math.random()*pool.length),1)[0],x=t.x,y=t.y;ring(x,y,RL.starR,6,0.35,RELIC_COL,1.2,{a:0.8});
      schedule(0.35,()=>{part(x,y,0,0,0.1,COL.white,10,0,0);ring(x,y,6,RL.starR,0.3,RELIC_COL,2,{a:1});burst(x,y,RELIC_COL,10,160,0.4,2);aoe(x,y,RL.starR,RL.starDmg*calcP(),'relic',null);});}}}
  const ff=run.fireflies,fn=ff.length;
  for(let i=0;i<fn;i++){const f=ff[i],a=run.clock*1.7+i*TAU/fn;f.x=lx+Math.cos(a)*T.fireOrbit+Math.sin(run.clock*9+i*2)*2;f.y=ly+Math.sin(a)*T.fireOrbit+Math.cos(run.clock*11+i)*2;f.t-=dt;
    if(f.t<=0){const tg=findTarget(f.x,f.y,'near',T.fireRange,null);
      if(tg){const fl=tl('fire');f.t=T.fireCd;f.fl=0.15;run.rays.push({w:1+0.45*fl,glow:true,x1:f.x,y1:f.y,x2:tg.x,y2:tg.y,t:0.16,max:0.16,col:COL.fly,dead:false});burst(tg.x,tg.y,COL.fly,2+fl,70+15*fl,0.22,1.5);sfx('ray');
        beamDmg(tg,T.fireDmg*P,'firefly',f);if(run.syn.carrier&&!tg.dead&&!tg.isLure)infect(tg);}
      else f.t=0.15;}}
  const dl=tl('depth');
  if(dl){run.depthT-=dt;if(run.depthT<=0){run.depthT=T.depthCd[dl-1];const im=run.syn.implo,cr=T.depthR*(im?T.imploR:1);densest(dl).forEach(s=>{run.charges.push({x:s.x,y:s.y,t:T.depthWarn,r:cr,dead:false});if(im){aoe(s.x,s.y,1,0,'depth',{pull:T.imploPull,pullR:cr*2});ring(s.x,s.y,cr*2,cr*0.4,0.4,COL.violet,1.2,{a:0.5});}});}}
  const ch=run.charges;for(let i=0;i<ch.length;i++){const c=ch[i];c.t-=dt;if(c.t<=0){c.dead=true;sfx('depth');shake(0.15);part(c.x,c.y,0,0,0.1,COL.white,12,0,0);
    ring(c.x,c.y,10,c.r,0.3,COL.orange,2.5,{a:1});ring(c.x,c.y,6,c.r*0.75,0.4,COL.orange,1.5,{a:0.7,delay:0.05});burst(c.x,c.y,COL.orange,30,260,0.5,2);
    aoe(c.x,c.y,c.r,T.depthDmg*calcP(),'depth',null);}}
  const bl=tl('beacon');
  if(bl){run.beaconA+=TAU/T.beaconPeriod*dt;run.beaconT-=dt;
    if(run.beaconT<=0){run.beaconT+=T.beaconTick;const len=T.beaconLen[bl-1],ex=lx+Math.cos(run.beaconA)*len,ey=ly+Math.sin(run.beaconA)*len,cs=run.creatures,n=cs.length,d=T.beaconDmg*P;
      for(let i=0;i<n;i++){const c=cs[i];if(c.dead)continue;if(segDist(c.x,c.y,lx,ly,ex,ey)<=9+c.r){part(c.x,c.y,rnd(-30,30),rnd(-30,30),0.25,COL.white,2,3,0);beamDmg(c,d,'beacon',BEACON_KEY);}}
      if(bossUp()){const b=run.boss;if(segDist(b.lure.x,b.lure.y,lx,ly,ex,ey)<=9+CONFIG.BOSS.lureR)beamDmg(b.lure,d,'beacon',BEACON_KEY);else if(segDist(b.x,b.y,lx,ly,ex,ey)<=CONFIG.BOSS.ry)beamDmg(b,d,'beacon',BEACON_KEY);}}}
  const sp=run.sparks;
  for(let i=0;i<sp.length;i++){const s=sp[i];s.life-=dt;if(s.life<=0){s.dead=true;continue;}s.rt-=dt;
    if(!s.tgt||s.tgt.dead||s.rt<=0){s.tgt=findTarget(s.x,s.y,run.syn.snipe?'hp':'near',700,null);s.rt=0.2;}
    const tg=s.tgt;
    if(tg){const dx=tg.x-s.x,dy=tg.y-s.y,d=Math.hypot(dx,dy)||1;
      if(d<tg.r+6+T.sparkSpeed*dt){s.dead=true;sfx('sparkhit');const skl=tl('spark');ring(tg.x,tg.y,3,14+8*skl,0.22,skl>=3?COL.gold:'#bff6ff',1.4,{a:0.9});for(let k=0;k<3+skl;k++){const a=k*TAU/4;part(tg.x,tg.y,Math.cos(a)*120,Math.sin(a)*120,0.18,COL.white,2,4,0);}
        damage(tg,T.sparkDmg*P,'spark',{x:s.x,y:s.y});continue;}
      const k=Math.min(1,dt*9);s.vx+=(dx/d*T.sparkSpeed-s.vx)*k;s.vy+=(dy/d*T.sparkSpeed-s.vy)*k;}
    s.trail.push(s.x,s.y);if(s.trail.length>10+6*tl('spark'))s.trail.splice(0,2);
    s.x+=s.vx*dt;s.y+=s.vy*dt;}
}
