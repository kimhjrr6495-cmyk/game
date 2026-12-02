'use strict';
/* ABYSS LANTERN — 별 스킬 — 블랙홀 */
function castMael(s,x,y){const K=CONFIG.SKILL.mael,big=s.evo>=1,k=big?K.bigR:1;sfx('mael');
  const v={x:x,y:y,r:K.r*k,cr:K.cr*k,dur:(big?K.bigDur:K.dur)+(s.evo>=4?K.tideDur:0),t:0,evo:s.evo,mult:1,seen:new Set(),tick:K.crushTick,sub:null,dead:false,sk:s};run.vortex.push(v);
  if(s.evo>=3)run.vortex.push({x:W-x,y:H-y,r:v.r*0.7,cr:0,dur:v.dur,t:0,evo:s.evo,mult:1,seen:v.seen,tick:K.crushTick,sub:v,dead:false});}
/* 붕괴 — 되감기(쿨 환급)와 심연의 문(중력파 + 2차 붕괴)까지 처리 */
function collapse(v,x,y,cr,D,nova){const K=CONFIG.SKILL.mael,s=v.sk;
  sfx('collapse');shake(0.4);flash(0.15);part(x,y,0,0,0.1,COL.white,18,0,0);ring(x,y,10,cr,0.4,COL.white,3,{a:1});ring(x,y,10,cr*1.25,0.5,SKILLS.mael.color,2,{a:0.8,delay:0.05});burst(x,y,SKILLS.mael.color,30,cr*2.4,0.6,2);glowFx(x,y,cr*1.4,SKILLS.mael.color,0.5,0.7);glowFx(x,y,cr*0.5,'#ffffff',0.22,1);sparks(x,y,'#f3ecff',22,cr*6,0.5,2);markFx(x,y,cr*0.9,2,SKILLS.mael.color);
  aoe(x,y,cr,D,'skill',{done:k=>{if(s&&s.evo>=5&&s.cd>0&&k>0){const red=Math.min(K.rewMax*s.max,k*K.rewPer);s.cd=Math.max(0,s.cd-red);ring(S.mx,S.my,14,30,0.35,SKILLS.mael.color,2,{a:0.9});}}});
  if(nova)flareBoom(x,y,cr,1.6);
  if(s&&s.evo>=6){const far=Math.hypot(W,H),cs=run.creatures,n=cs.length,wd=D*K.gateWave;
    ring(x,y,cr,far,0.7,SKILLS.mael.color,3,{a:0.9});ring(x,y,cr,far,0.8,COL.white,1.5,{a:0.6,delay:0.06});flash(0.12);shake(0.3);
    for(let i=0;i<n;i++){const c=cs[i];if(c.dead||!onScreen(c))continue;const dx=x-c.x,dy=y-c.y,l=Math.hypot(dx,dy)||1;if(l<cr*0.8)continue;
      if(!c.sp){const f=K.gatePull*Math.min(1,l/240);c.ix+=dx/l*f;c.iy+=dy/l*f;}damage(c,wd,'skill',null);}
    if(bossUp())damage(run.boss,wd,'skill',null);
    const R=cr*K.gateR;ring(x,y,R*1.6,R*0.3,K.gateDelay,COL.white,1.5,{a:0.6,dash:[4,6]});
    schedule(K.gateDelay,()=>{sfx('collapse');sfx('roar');shake(0.6);flash(0.2);part(x,y,0,0,0.12,COL.white,26,0,0);
      for(let i=0;i<3;i++)ring(x,y,10,R*(1+i*0.2),0.45+i*0.08,i%2?SKILLS.mael.color:COL.white,3-i*0.6,{a:1,delay:i*0.05});burst(x,y,SKILLS.mael.color,60,R*2.6,0.7,2.5);
      aoe(x,y,R,D*K.gateMul,'skill',null);});}}
function updVortex(dt){const K=CONFIG.SKILL.mael,vs=run.vortex;
  for(let i=0;i<vs.length;i++){const v=vs[i];v.t+=dt;const R=v.r*v.mult,VR=(v.f?v.f.vis:v.r)*v.mult,f=K.pull*dt;
    if(v.evo>=4&&!v.sub&&!v.f){const dx=S.mx-v.x,dy=S.my-v.y,d=Math.hypot(dx,dy);if(d>4){const sp=Math.min(d,K.tideSpd*dt*(1+d/400));v.x+=dx/d*sp;v.y+=dy/d*sp;}}
    inCircle(v.x,v.y,R,(c,dx,dy)=>{if(c.sp)return;const l=Math.hypot(dx,dy)||1;c.ix+=-dx/l*f+dy/l*f*0.45;c.iy+=-dy/l*f-dx/l*f*0.45;if(v.evo>=2)v.seen.add(c);});
    for(let q=0;q<2;q++)if(Math.random()<0.6*S.pmul){const a=rnd(TAU),sp=VR*1.6;part(v.x+Math.cos(a)*VR,v.y+Math.sin(a)*VR,-Math.cos(a)*sp+Math.sin(a)*sp*0.5,-Math.sin(a)*sp-Math.cos(a)*sp*0.5,0.55,Math.random()<0.3?'#f3ecff':SKILLS.mael.color,1.6,0,0,1);}
    if(v.f){const q=v.f;
      if(q.strike){v.st-=dt;while(v.st<=0){v.st+=q.strike;const pool=[];inCircle(v.x,v.y,v.r,c=>{pool.push(c);});if(bossHit(v.x,v.y,v.r))pool.push(run.boss.lure);if(pool.length){const t=pick(pool);bolt(v.x+rnd(-30,30),v.y+rnd(-30,30),t.x,t.y);sfx('zap');damage(t,skillDmg(q.bolt),'skill',null);}}}
      if(q.beam){v.ba+=q.spin*dt;v.bt-=dt;if(v.bt<=0){v.bt+=q.beamTick;lineHit(v.x,v.y,v.ba,skillDmg(q.beam),13);}}}
    if(v.evo>=2){v.tick-=dt;if(v.tick<=0){v.tick+=K.crushTick;aoe(v.x,v.y,R,skillDmg(K.crushDmg),'skill',null);}if(!v.bossIn&&bossHit(v.x,v.y,R)){const m=v.sub||v;m.bossIn=true;}}
    if(v.sub){const m=v.sub;if(m.dead){v.dead=true;continue;}
      if(v.t>=K.twinAt){const dx=m.x-v.x,dy=m.y-v.y,d=Math.hypot(dx,dy),sp=Math.max(600,d*5)*dt;
        if(d<=sp+6){v.dead=true;m.mult=K.twinMul;ring(m.x,m.y,m.r*0.5,m.r*K.twinMul,0.4,SKILLS.mael.color,2.5,{a:1});shake(0.2);}
        else{v.x+=dx/d*sp;v.y+=dy/d*sp;}}
      continue;}
    if(v.t>=v.dur){v.dead=true;const x=v.x,y=v.y,cr=v.cr*v.mult,bonus=v.evo>=2?1+Math.min(K.crushMax,K.crushPer*(v.seen.size+(v.bossIn?K.crushBoss:0))):1,coef=v.f?v.f.coef:K.dmg,nova=v.f&&v.f.nova;
      ring(x,y,VR,8,0.15,SKILLS.mael.color,2.5,{a:1});
      schedule(0.15,()=>collapse(v,x,y,cr,skillDmg(coef)*v.mult*bonus,nova));}
  }}
SKILL_CAST.mael=castMael;
/* ---- 그림: 블랙홀 — 검은 사건의 지평선, 주황빛 강착 원반(앞·뒤), 지평선 위로 휘어 보이는 원반 뒷면, 별빛이 휘는 고리 ---- */
function drawBlackHole(c,v,R,f){const x=v.x,y=v.y,t=run.clock,mc=SKILLS.mael.color,rh=Math.max(8,R*0.13),dr=R*0.62;
  c.globalCompositeOperation='source-over';c.globalAlpha=0.85*f;c.drawImage(glow(DARK),x-R*0.78,y-R*0.78,R*1.56,R*1.56);
  c.globalCompositeOperation='lighter';dg(mc,x,y,R*0.95,0.1*f);
  c.strokeStyle='#d8e4ff';c.lineWidth=1;c.globalAlpha=0.26*f;c.setLineDash([2,9]);c.lineDashOffset=-t*30;c.beginPath();c.arc(x,y,R,0,TAU);c.stroke();c.setLineDash([]);
  c.lineWidth=1.2;for(let k=0;k<6;k++){const an=t*(0.55+k*0.08)+k*1.7,rr=R*(0.76+0.06*Math.sin(k*3.1));c.globalAlpha=0.45*f;c.strokeStyle=k%2?'#ffffff':'#cfe0ff';c.beginPath();c.arc(x,y,rr,an,an+0.32+0.1*(k%3));c.stroke();}
  bhDisk(c,x,y,rh,dr,f,t,true);
  c.strokeStyle=mc;c.globalAlpha=0.5*f;c.lineWidth=rh*0.55;c.beginPath();c.ellipse(x,y,rh*1.55,rh*1.42,0,Math.PI*1.04,Math.PI*1.96);c.stroke();
  c.strokeStyle='#fff1d8';c.globalAlpha=0.75*f;c.lineWidth=Math.max(1,rh*0.16);c.stroke();
  c.globalCompositeOperation='source-over';c.globalAlpha=f;c.fillStyle='#000000';c.beginPath();c.arc(x,y,rh,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';c.strokeStyle='#ffe6c4';c.globalAlpha=(0.75+0.2*Math.sin(t*9))*f;c.lineWidth=1.5;c.beginPath();c.arc(x,y,rh*1.07,0,TAU);c.stroke();
  bhDisk(c,x,y,rh,dr,f,t,false);}
function bhDisk(c,x,y,rh,dr,f,t,back){const tilt=-0.2,ry=0.27,a0=back?Math.PI:0,COLS=['#fff3dc','#ffd08a','#ffa060','#ff7a48'];
  for(let k=0;k<4;k++){const rx=rh*1.35+(dr-rh*1.35)*k/3;c.strokeStyle=COLS[k];c.lineWidth=k?2.4-k*0.4:2.6;
    for(let q=0;q<8;q++){const s0=a0+Math.PI*q/8,s1=s0+Math.PI/8,dop=0.5+0.5*Math.cos((s0+s1)/2);c.globalAlpha=f*(back?0.4:0.85)*(0.35+0.65*dop)*(1-k*0.17);c.beginPath();c.ellipse(x,y,rx,rx*ry,tilt,s0,s1);c.stroke();}}
  const rm=(rh*1.35+dr)/2;c.strokeStyle='#ffffff';c.lineWidth=1;c.globalAlpha=f*(back?0.25:0.55);c.setLineDash([3,13]);c.lineDashOffset=-t*70;c.beginPath();c.ellipse(x,y,rm,rm*ry,tilt,a0,a0+Math.PI);c.stroke();c.setLineDash([]);}
