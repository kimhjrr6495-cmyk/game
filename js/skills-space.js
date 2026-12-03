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

/* =====================================================================================
   초신성 · 행성 궤도 · 웜홀 — 수치는 CONFIG.SKILL.nova / orbit / worm
   제어(끌어당김·멈춤·옮기기)는 일반 몬스터만 (보스·이벤트 몹은 피해만 받는다).
   ===================================================================================== */
const SKILL_RECAST={};
function hx2(a,b,t){const A=hexRgb(a),B=hexRgb(b),f=v=>('0'+Math.round(v).toString(16)).slice(-2);return'#'+f(lerp(A[0],B[0],t))+f(lerp(A[1],B[1],t))+f(lerp(A[2],B[2],t));}
function rgba(h,a){const c=hexRgb(h);return'rgba('+c[0]+','+c[1]+','+c[2]+','+Math.max(0,Math.min(1,a)).toFixed(3)+')';}

/* ================= 초신성 SUPERNOVA ================= */
/* 키를 누르면 충전 개체가 생기고, 키가 떼지면(S.keys) 터진다. 그림자·시공의 다리가 쓴 초신성은 곧바로 최대 충전으로 터진다. */
function novaMax(ev){const K=CONFIG.SKILL.nova;return ev>=1?K.charge1:K.charge;}
function castNova(s,x,y){const auto=run.shK!==1||!S.keys[s.key];
  if(auto){novaBoom(s,x,y,1,false,false);return;}
  run.novas.push({kind:'charge',s:s,key:s.key,ev:s.evo,t:0,max:novaMax(s.evo),x:x,y:y,snd:0,cue:false,dead:false});spaceSfx('charge',0);
  ring(x,y,46,6,0.3,'#ffd27a',1.4,{a:0.8});}
function updNovaCharge(n,dt){const K=CONFIG.SKILL.nova;if(run.ended||run.dying>=0){n.dead=true;return;}
  n.t+=dt;const k=Math.min(1,dt*16);n.x+=(S.mx-n.x)*k;n.y+=(S.my-n.y)*k;const q=Math.min(1,n.t/n.max),hy=n.ev>=6&&n.t>n.max;
  n.snd-=dt;if(n.snd<=0){n.snd=hy?0.12:0.22;spaceSfx(hy?'hyper':'charge',q);}
  if(Math.random()<(0.6+1.2*q)*S.pmul){const a=rnd(TAU),d=34+q*70+rnd(24),life=0.42,sp=d/life;part(n.x+Math.cos(a)*d,n.y+Math.sin(a)*d,-Math.cos(a)*sp+Math.sin(a)*sp*0.3,-Math.sin(a)*sp-Math.cos(a)*sp*0.3,life,hy?pick(['#cfe0ff','#ffffff']):pick(['#ffd27a','#ff9a5a','#fff0c0']),rnd(1.2,2.4),0,0);}
  if(!n.cue&&n.t>=n.max){n.cue=true;sfx('ready');ring(n.x,n.y,10,60,0.3,'#ffffff',2,{a:1});}
  if(S.keys[n.key]){
    if(hy&&n.t>=n.max+K.hyperT){n.dead=true;novaBoom(n.s,n.x,n.y,1,false,true);}
    else if(n.t>=n.max+K.holdMax){n.dead=true;novaBoom(n.s,n.x,n.y,1,false,false);}
    return;}
  n.dead=true;novaBoom(n.s,n.x,n.y,q,n.ev>=3&&n.t>=n.max&&n.t-n.max<=K.perfWin,false);}
function novaBoom(s,x,y,q,perfect,hyper){const K=CONFIG.SKILL.nova,ev=s?s.evo:0,diag=Math.hypot(W,H),r=hyper?diag:lerp(K.r0,K.r1,q),coef=hyper?K.d1*K.hyperMul:lerp(K.d0,K.d1,q)*(perfect?K.perfMul:1),D=skillDmg(coef),R=hyper?diag*0.62:spaceAoeR(r,'nova');
  aoe(x,y,r,D,'nova',null);
  if(perfect&&s&&s.cd>0){s.cd=Math.max(0,s.cd-s.max*K.perfRefund);s.blink=0.4;}
  spaceSfx(hyper?'hboom':'boom');if(perfect)spaceSfx('perfect');shake(hyper?0.9:0.2+0.35*q);flash(hyper?0.3:0.06+0.1*q+(perfect?0.06:0));
  part(x,y,0,0,0.12,'#ffffff',Math.min(46,10+R*0.16),0,0);
  ring(x,y,R*0.08,R,0.32,'#ffffff',3.4,{a:1});ring(x,y,R*0.1,R*1.12,0.55,'#ffd27a',2.4,{a:0.9,delay:0.03});ring(x,y,R*0.2,R*1.3,0.85,'#ff7a5a',1.4,{a:0.6,delay:0.08,dash:[5,7]});
  glowFx(x,y,R*1.1,'#ffb060',0.55,0.75);glowFx(x,y,R*0.45,'#ffffff',0.25,1);
  burst(x,y,'#ffd27a',20+30*q,R*2.6,0.7,2.4);burst(x,y,'#ff7a5a',12+16*q,R*2,0.9,2.8);sparks(x,y,'#fff0c0',14+10*q,R*5,0.45,1.6);
  if(perfect)for(let i=0;i<2;i++)ring(x,y,R*0.3,R*(0.75+i*0.12),0.4,'#ffffff',2.6-i,{a:1,delay:0.05+i*0.06});
  if(hyper){for(let i=0;i<5;i++)ring(x,y,20,diag*(0.5+i*0.14),0.9+i*0.12,i%2?'#ffffff':'#ffd27a',3-i*0.4,{a:0.9,delay:i*0.06});glowFx(x,y,diag*0.5,'#fff0c0',0.9,0.6);}
  run.novas.push({kind:'fx',x:x,y:y,R:R,t:0,dur:hyper?1.6:0.85+0.45*q,q:q,perfect:perfect,hyper:hyper,seed:Math.floor(rnd(999)),dead:false});
  if(ev>=2)run.nebulae.push(mkNebula(x,y,Math.min(320,R*K.nebR)));
  if(ev>=4&&!hyper)run.neutrons.push({x:x,y:y,r:R*K.nsR,t:0,dur:K.nsT,tick:K.nsTick*0.5,a:rnd(TAU),dead:false});
  if(ev>=5){spaceSfx('grb');lineHit(x,y,Math.PI/2,D*K.grbMul,K.grbW);run.novas.push({kind:'grb',x:x,y:y,t:0,dur:0.75,seed:rnd(TAU),dead:false});}
  if(hyper){const M=CONFIG.SKILL.mael;schedule(0.35,()=>{sfx('mael');run.vortex.push({x:x,y:y,r:M.r*M.bigR,cr:M.cr,dur:M.dur,t:0,evo:0,mult:1,seen:new Set(),tick:M.crushTick,sub:null,dead:false,sk:null});});}}
function mkNebula(x,y,r){const C=['#ff7ab8','#7ad8ff','#ffd27a','#b08aff','#ff9a7a'],b=[],st=[];
  for(let i=0;i<7;i++){const a=rnd(TAU),d=rnd(0.05,0.55);b.push({dx:Math.cos(a)*d,dy:Math.sin(a)*d,s:rnd(0.45,0.8),col:C[i%C.length],ph:rnd(TAU),sp:rnd(0.15,0.35)*(i%2?1:-1)});}
  for(let i=0;i<9;i++){const a=rnd(TAU),d=Math.sqrt(Math.random())*0.85;st.push({x:Math.cos(a)*d,y:Math.sin(a)*d,ph:rnd(TAU),s:rnd(2.5,5)});}
  return{x:x,y:y,r:r,t:0,dur:CONFIG.SKILL.nova.nebT,tick:0.2,b:b,st:st,rot:rnd(TAU),dead:false};}
function updNovas(dt){const K=CONFIG.SKILL.nova;
  const ns=run.novas;for(let i=0;i<ns.length;i++){const n=ns[i];if(n.kind==='charge'){updNovaCharge(n,dt);continue;}n.t+=dt;if(n.t>=n.dur)n.dead=true;}
  const nb=run.nebulae;for(let i=0;i<nb.length;i++){const o=nb[i];o.t+=dt;if(o.t>=o.dur){o.dead=true;continue;}
    inCircle(o.x,o.y,o.r,c=>{if(canCC(c))c.nebU=run.clock+0.25;});o.tick-=dt;if(o.tick<=0){o.tick+=K.nebTick;aoe(o.x,o.y,o.r,skillDmg(K.nebDmg),'nova',null);}}
  const nt=run.neutrons;for(let i=0;i<nt.length;i++){const o=nt[i];o.t+=dt;o.a+=dt*5.5;if(o.t>=o.dur){o.dead=true;ring(o.x,o.y,40,4,0.3,'#bfe0ff',1.6,{a:0.9});burst(o.x,o.y,'#cfe0ff',12,180,0.4,1.6);continue;}
    const f=K.nsPull*dt;inCircle(o.x,o.y,o.r,(c,dx,dy)=>{if(!canCC(c))return;const l=Math.hypot(dx,dy)||1;c.ix+=-dx/l*f+dy/l*f*0.35;c.iy+=-dy/l*f-dx/l*f*0.35;});
    o.tick-=dt;if(o.tick<=0){o.tick+=K.nsTick;aoe(o.x,o.y,K.nsHit,skillDmg(K.nsDmg),'nova',null);}
    if(Math.random()<0.8*S.pmul){const a=rnd(TAU),d=rnd(50,o.r*0.8),life=0.5,sp=d/life;part(o.x+Math.cos(a)*d,o.y+Math.sin(a)*d,-Math.cos(a)*sp+Math.sin(a)*sp*0.6,-Math.sin(a)*sp-Math.cos(a)*sp*0.6,life,pick(['#bfe0ff','#ffffff','#9fb8ff']),rnd(1,1.8),0,0);}}}
SKILL_CAST.nova=castNova;

/* ---- 그림: 초신성 ---- */
function drawNovaCharge(c,n,t){const K=CONFIG.SKILL.nova,q=Math.min(1,n.t/n.max),hy=n.ev>=6&&n.t>n.max?Math.min(1,(n.t-n.max)/K.hyperT):0,x=n.x+(hy?rnd(-2,2)*hy:0),y=n.y+(hy?rnd(-2,2)*hy:0);
  const rs=6+14*eOC(q)+9*hy+(hy?Math.sin(t*38)*1.6*hy:0),col=hy?hx2('#ff9a5a','#bcd8ff',hy):hx2('#ffe6a0','#ff8040',q*q),tr=spaceAoeR(lerp(K.r0,K.r1,q),'nova');
  c.globalCompositeOperation='lighter';
  /* 폭발 범위 안내 */
  c.strokeStyle=col;c.lineWidth=1;c.globalAlpha=0.22;c.setLineDash([3,7]);c.lineDashOffset=-t*20;c.beginPath();c.arc(x,y,tr,0,TAU);c.stroke();
  c.globalAlpha=0.07;c.lineDashOffset=0;c.beginPath();c.arc(x,y,spaceAoeR(K.r1,'nova'),0,TAU);c.stroke();c.setLineDash([]);
  dg(col,x,y,rs*6,0.2+0.2*q+0.3*hy);dg('#ffe0a0',x,y,rs*2.2,0.3+0.15*q);
  /* 코로나: 끝으로 갈수록 가늘고 흐려지는 빛줄기 (길이·밝기가 숨 쉬듯 흔들린다) */
  for(let k=0;k<16;k++){const an=k*TAU/16+t*0.3*(k%2?1:-1)+Math.sin(t*0.7+k)*0.05,br=0.5+0.5*Math.sin(t*3.3+k*1.7),L=rs*(1.5+1.3*br*(k%2?0.6:1)+1.2*hy),w=rs*(k%2?0.1:0.16),
      ca=Math.cos(an),sa=Math.sin(an),bx=x+ca*rs*0.85,by=y+sa*rs*0.85,ex=x+ca*L,ey=y+sa*L,gr=c.createLinearGradient(bx,by,ex,ey);
    gr.addColorStop(0,rgba(hy?'#e0ecff':'#fff0c0',(0.5+0.25*q)*(0.6+0.4*br)));gr.addColorStop(0.45,rgba(col,0.22*(0.6+0.4*br)));gr.addColorStop(1,rgba(col,0));
    c.fillStyle=gr;c.globalAlpha=1;c.beginPath();c.moveTo(bx-sa*w,by+ca*w);c.lineTo(ex,ey);c.lineTo(bx+sa*w,by-ca*w);c.closePath();c.fill();}
  /* 별 본체: 흰 중심 → 금빛 → 붉은 가장자리 */
  const g=c.createRadialGradient(x,y,0,x,y,rs*1.15);g.addColorStop(0,'#ffffff');g.addColorStop(0.22,'#fff6dc');g.addColorStop(0.6,col);g.addColorStop(1,rgba(hy?'#9fb8ff':'#ff6a3a',0));
  c.fillStyle=g;c.globalAlpha=1;c.beginPath();c.arc(x,y,rs*1.15,0,TAU);c.fill();
  /* 표면 대류 무늬 */
  c.fillStyle=hy?'#ffffff':'#fff4d0';for(let k=0;k<7;k++){const an=k*2.4+t*(0.6+k*0.07),d=rs*(0.25+0.45*((k*0.37)%1));c.globalAlpha=0.18+0.12*Math.sin(t*5+k);c.beginPath();c.arc(x+Math.cos(an)*d,y+Math.sin(an)*d,rs*0.16,0,TAU);c.fill();}
  /* 홍염 고리 */
  c.strokeStyle=hy?'#cfe0ff':'#ffb070';c.lineWidth=1.6;for(let k=0;k<3;k++){const an=t*0.5+k*TAU/3,px=x+Math.cos(an)*rs,py=y+Math.sin(an)*rs,h=0.5+0.5*Math.sin(t*2+k*2);c.globalAlpha=0.55*h;c.beginPath();c.arc(px,py,rs*(0.25+0.15*h),an-Math.PI*0.55,an+Math.PI*0.55);c.stroke();}
  /* III: 두 고리가 겹치는 순간이 '완벽' */
  if(n.ev>=3){const ri=rs*2.3+6,ro=ri+(1-q)*80,over=n.t-n.max,win=over>=0&&over<=K.perfWin,late=over>K.perfWin;
    c.strokeStyle=win?'#ffffff':late?'#ff8a6a':'#ffe6a0';c.lineWidth=win?2.6:1.3;c.globalAlpha=late?0.25:win?1:0.55;c.beginPath();c.arc(x,y,ri,0,TAU);c.stroke();
    if(q<1){c.strokeStyle='#ffe6a0';c.lineWidth=1.2;c.globalAlpha=0.25+0.5*q;c.beginPath();c.arc(x,y,ro,0,TAU);c.stroke();}
    if(win){dg('#ffffff',x,y,ri*1.3,0.3);drawGlint(c,x+ri,y,8,0.9,0);drawGlint(c,x-ri,y,8,0.9,0);}}
  if(hy){c.strokeStyle='#cfe0ff';c.lineWidth=1.4;for(let k=0;k<2;k++){const rr=lerp(Math.hypot(W,H)*0.55,rs*3,(hy+k*0.5)%1);c.globalAlpha=0.35*hy;c.beginPath();c.arc(x,y,rr,0,TAU);c.stroke();}}}
function drawNovaFx(c,n,t){const p=n.t/n.dur,x=n.x,y=n.y,R=n.R,a=1-p,rs=R*eOC(Math.min(1,p*1.7)),FC=['#ff7ab8','#ffd27a','#7ad8ff','#ff9a5a','#fff0c0'];c.globalCompositeOperation='lighter';
  dg('#ffffff',x,y,R*0.3*(1-p),0.85*a);dg('#ffb060',x,y,R*(0.55+0.45*p),0.32*a);
  /* 잔해 광선 */
  c.lineWidth=1.3;for(let i=0;i<26;i++){const h=hashf(i,n.seed),an=i*TAU/26+h*0.2,r0=rs*(0.3+0.2*h),r1=rs*(0.85+0.35*hashf(i+40,n.seed));c.strokeStyle=FC[i%FC.length];c.globalAlpha=0.55*a*a;c.beginPath();c.moveTo(x+Math.cos(an)*r0,y+Math.sin(an)*r0);c.lineTo(x+Math.cos(an)*r1,y+Math.sin(an)*r1);c.stroke();}
  /* 껍질 필라멘트 (게 성운처럼 뒤엉킨 실) */
  c.lineWidth=2;for(let i=0;i<30;i++){const h=hashf(i+90,n.seed),an=i*TAU/30+h*0.3,rr=rs*(0.86+0.22*hashf(i+130,n.seed)),sw=0.12+0.14*h;c.strokeStyle=FC[(i*3)%FC.length];c.globalAlpha=0.6*a;c.beginPath();c.arc(x,y,rr,an,an+sw);c.stroke();}
  if(n.perfect&&p<0.5){const k=1-p/0.5;drawGlint(c,x,y,R*0.55*k+10,k,0);drawGlint(c,x,y,R*0.3*k+6,k*0.8,Math.PI/4);}
  if(n.hyper&&p<0.6){const k=1-p/0.6;dg('#cfe0ff',x,y,R*0.9,0.35*k);}}
function drawGrb(c,g,t){const p=g.t/g.dur,a=(p<0.08?p/0.08:Math.pow(1-(p-0.08)/0.92,1.5))*(0.85+0.15*Math.sin(t*70+g.seed)),w=CONFIG.SKILL.nova.grbW,x=g.x;c.globalCompositeOperation='lighter';
  const gr=c.createLinearGradient(x-w*1.6,0,x+w*1.6,0);gr.addColorStop(0,'rgba(160,200,255,0)');gr.addColorStop(0.5,'rgba(220,235,255,'+(0.45*a).toFixed(3)+')');gr.addColorStop(1,'rgba(160,200,255,0)');c.fillStyle=gr;c.globalAlpha=1;c.fillRect(x-w*1.6,0,w*3.2,H);
  c.strokeStyle='#ffffff';c.lineWidth=3*a+1;c.globalAlpha=a;c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke();
  c.strokeStyle='#bfe0ff';c.lineWidth=1;c.globalAlpha=0.6*a;for(const s of[-1,1]){c.beginPath();c.moveTo(x+s*w*0.55,0);c.lineTo(x+s*w*0.55,H);c.stroke();}
  dg('#ffffff',x,g.y,60,0.6*a);drawGlint(c,x,g.y,40*a+8,a,Math.PI/2);}
function drawNebulae(c,t){for(const o of run.nebulae){const fa=Math.min(1,o.t/0.4)*Math.min(1,(o.dur-o.t)/0.8),R=o.r;if(fa<=0)continue;c.globalCompositeOperation='lighter';
    for(const b of o.b){const an=o.rot+t*b.sp,bx=o.x+(b.dx*Math.cos(an)-b.dy*Math.sin(an))*R,by=o.y+(b.dx*Math.sin(an)+b.dy*Math.cos(an))*R;dg(b.col,bx,by,R*b.s*(1+0.08*Math.sin(t*1.3+b.ph)),0.17*fa);}
    c.lineWidth=1.2;for(let k=0;k<5;k++){const an=o.rot+t*0.12*(k%2?1:-1)+k*1.3,rr=R*(0.3+0.13*k);c.strokeStyle=k%2?'#ff9ad8':'#9fe0ff';c.globalAlpha=0.16*fa;c.beginPath();c.arc(o.x,o.y,rr,an,an+1.1+0.3*k);c.stroke();}
    for(const s of o.st){const tw=0.5+0.5*Math.sin(t*4+s.ph);drawGlint(c,o.x+s.x*R,o.y+s.y*R,s.s*tw+1,0.7*fa*tw,0);}
    c.strokeStyle='#ffd8f0';c.lineWidth=1;c.globalAlpha=0.12*fa;c.setLineDash([2,8]);c.lineDashOffset=t*8;c.beginPath();c.arc(o.x,o.y,R,0,TAU);c.stroke();c.setLineDash([]);}}
function drawNeutrons(c,t){for(const o of run.neutrons){const fa=Math.min(1,o.t/0.25)*Math.min(1,(o.dur-o.t)/0.4),x=o.x,y=o.y;if(fa<=0)continue;c.globalCompositeOperation='lighter';
    for(let k=0;k<3;k++){const q=1-((t*0.6+k/3)%1),rr=14+(o.r-14)*q;c.strokeStyle='#9fb8ff';c.lineWidth=1;c.globalAlpha=0.16*fa*Math.sin(q*Math.PI);c.setLineDash([3,6]);c.beginPath();c.arc(x,y,rr,0,TAU);c.stroke();}c.setLineDash([]);
    /* 자기장 고리 */
    c.strokeStyle='#bfd8ff';c.lineWidth=1;for(let k=1;k<=3;k++){c.globalAlpha=0.28*fa/k;c.beginPath();c.ellipse(x,y,6+k*8,3+k*3.5,o.a+Math.PI/2,0,TAU);c.stroke();}
    /* 펄서 빔 두 갈래 */
    for(const s of[0,Math.PI]){const an=o.a+s,L=140,hw=0.11,g=c.createLinearGradient(x,y,x+Math.cos(an)*L,y+Math.sin(an)*L);g.addColorStop(0,'rgba(230,240,255,'+(0.75*fa).toFixed(3)+')');g.addColorStop(1,'rgba(150,180,255,0)');
      c.fillStyle=g;c.globalAlpha=1;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(an-hw)*L,y+Math.sin(an-hw)*L);c.lineTo(x+Math.cos(an+hw)*L,y+Math.sin(an+hw)*L);c.closePath();c.fill();}
    dg('#9fb8ff',x,y,46,0.45*fa);dg('#ffffff',x,y,14,0.9*fa);c.fillStyle='#ffffff';c.globalAlpha=fa;c.beginPath();c.arc(x,y,3.6,0,TAU);c.fill();}}
function drawNovas(c,t){for(const n of run.novas){if(n.kind==='charge')drawNovaCharge(c,n,t);else if(n.kind==='fx')drawNovaFx(c,n,t);else if(n.kind==='grb')drawGrb(c,n,t);}}
/* 극초신성을 모으는 동안 화면 가장자리가 어두워지며 빛이 별 쪽으로 빨려 든다 */
function drawHyperOver(c,t){let hy=0;const K=CONFIG.SKILL.nova;for(const n of run.novas)if(n.kind==='charge'&&n.ev>=6&&n.t>n.max)hy=Math.max(hy,Math.min(1,(n.t-n.max)/K.hyperT));if(hy<=0)return;
  const R=Math.hypot(W,H)/2,g=c.createRadialGradient(S.mx,S.my,R*0.3,S.mx,S.my,R*1.3);g.addColorStop(0,'rgba(0,0,10,0)');g.addColorStop(1,'rgba(0,0,10,'+(0.45*hy).toFixed(3)+')');c.globalCompositeOperation='source-over';c.globalAlpha=1;c.fillStyle=g;c.fillRect(0,0,W,H);}

/* ================= 행성 궤도 PLANET ORBIT ================= */
const ORB_LOOK=[{c0:'#ffe2b0',c1:'#e8a050',c2:'#6a3010',band:1,ring:0},{c0:'#ffc8a8',c1:'#d8704a',c2:'#4a1608',band:0,ring:0},{c0:'#e0f6ff',c1:'#7ac0e8',c2:'#183a68',band:1,ring:0},{c0:'#f0dcff',c1:'#a886e0',c2:'#2a1858',band:0,ring:1},{c0:'#fff0b0',c1:'#e8c060',c2:'#5a4010',band:1,ring:1}];
const MOON_LOOK={c0:'#f4f6ff',c1:'#a8b0c8',c2:'#2a3048',band:0,ring:0};
function orbitR(g,ri){const K=CONFIG.SKILL.orbit;let r=g.ev>=2?lerp(K.oscMin,K.oscMax,0.5-0.5*Math.cos(TAU*g.t/K.oscT)):K.R;if(ri)r*=K.outerK;return r*eOC(Math.min(1,g.t/0.35));}
function castOrbit(s,x,y){const K=CONFIG.SKILL.orbit,ev=s.evo,g={s:s,ev:ev,t:0,dur:K.dur,rot:rnd(TAU),cx:x,cy:y,follow:run.shK===1,launched:false,dead:false};run.orbitG.push(g);
  const rings=ev>=5?2:1,per=ev>=6?K.vi/2:ev>=1?K.n1:K.n;let li=Math.floor(rnd(5));
  for(let ri=0;ri<rings;ri++)for(let i=0;i<per;i++){const big=ev>=6,p={g:g,ri:ri,ph:i*TAU/per+(ri?Math.PI/per:0),x:x,y:y,st:'orbit',R:big?K.pr*1.45:K.pr,look:ORB_LOOK[(li++)%ORB_LOOK.length],tilt:rnd(-0.5,0.5),sp:rnd(TAU),hm:new Map(),cap:null,capT:0,moons:[],trail:[],vx:0,vy:0,tgt:null,life:0,hit:null,tailT:0,big:big,mini:false,dead:false};
    if(big)for(let j=0;j<K.moonN;j++)p.moons.push({a:j*Math.PI+rnd(0.5),x:x,y:y,hm:new Map()});run.orbits.push(p);}
  spaceSfx('orbit');ring(x,y,10,K.R,0.4,'#ffc27a',1.6,{a:0.9});ring(x,y,K.R*1.1,K.R*0.6,0.35,'#ffffff',1,{a:0.5});glowFx(x,y,60,'#ffd8a0',0.35,0.6);}
function orbitLaunch(g){if(g.launched)return;g.launched=true;spaceSfx('launch');const taken=new Set();
  for(const p of run.orbits){if(p.g!==g||p.st!=='orbit')continue;let t=findTarget(p.x,p.y,'near',1400,taken);if(!t)t=findTarget(p.x,p.y,'near',1400,null);if(t)taken.add(t);
    const cx=g.follow?S.mx:g.cx,cy=g.follow?S.my:g.cy,ox=p.x-cx,oy=p.y-cy,ol=Math.hypot(ox,oy)||1,tx=-oy/ol*(p.ri?-1:1),ty=ox/ol*(p.ri?-1:1),K=CONFIG.SKILL.orbit;
    let dx=t?t.x-p.x:ox,dy=t?t.y-p.y:oy;const dl=Math.hypot(dx,dy)||1;dx/=dl;dy/=dl;
    p.st='fly';p.tgt=t;p.life=K.life;p.hit=new Set();p.vx=(dx*0.55+tx*0.45)*K.spd;p.vy=(dy*0.55+ty*0.45)*K.spd;p.trail.length=0;
    if(p.cap){const c=p.cap;c.capd=null;c.ix+=ox/ol*320;c.iy+=oy/ol*320;p.cap=null;}
    ring(p.x,p.y,p.R,p.R*3,0.3,p.look.c0,1.4,{a:0.9});}}
SKILL_RECAST.orbit=s=>{let any=false;for(const g of run.orbitG)if(g.s===s&&!g.launched&&g.t>0.15){orbitLaunch(g);any=true;}return any;};
function orbitHit(p,c,d,o){if(!c||c.dead)return;const now=run.clock,m=o.hm,key=c.isLure?'lure':c.isBoss?'boss':c;if((m.get(key)||0)>now)return;m.set(key,now+CONFIG.SKILL.orbit.hitCd);
  damage(c,d,'orbit',o.kx!==undefined?{x:o.kx,y:o.ky}:null);if(Math.random()<0.5*S.pmul)sparks(c.x,c.y,p.look.c0,3,140,0.22,1.2);spaceSfx('orb');}
function orbitFlyHit(p,c,d){if(p.hit.has(c))return false;p.hit.add(c);damage(c,d,'orbit',null);return true;}
function planetBurst(p){const K=CONFIG.SKILL.orbit,x=p.x,y=p.y;spaceSfx('impact');shake(0.1);part(x,y,0,0,0.1,'#ffffff',10,0,0);ring(x,y,6,60,0.3,p.look.c0,2.4,{a:1});burst(x,y,p.look.c1,16,260,0.5,2.2);burst(x,y,p.look.c0,8,180,0.4,1.6);
  aoe(x,y,60,skillDmg(K.launch*K.cometMul),'orbit',null);
  for(const m of p.moons){const taken=new Set(),t=findTarget(x,y,'near',900,taken),a=rnd(TAU);run.orbits.push({g:p.g,ri:0,ph:0,x:x,y:y,st:'fly',R:4,look:MOON_LOOK,tilt:0,sp:0,hm:new Map(),cap:null,moons:[],trail:[],vx:Math.cos(a)*K.spd*0.8,vy:Math.sin(a)*K.spd*0.8,tgt:t,life:K.life*0.8,hit:new Set(),tailT:0,big:false,mini:true,dead:false});}
  p.moons.length=0;}
function updOrbits(dt){const K=CONFIG.SKILL.orbit;
  for(const g of run.orbitG){g.t+=dt;g.rot+=K.spin*dt;if(!g.launched&&g.t>=g.dur)orbitLaunch(g);if(g.launched&&!run.orbits.some(p=>p.g===g))g.dead=true;}
  const ps=run.orbits;for(let i=0;i<ps.length;i++){const p=ps[i],g=p.g;if(p.dead)continue;
    if(p.st==='orbit'){const cx=g.follow?S.mx:g.cx,cy=g.follow?S.my:g.cy,rr=orbitR(g,p.ri),an=g.rot*(p.ri?-0.8:1)+p.ph;p.x=cx+Math.cos(an)*rr;p.y=cy+Math.sin(an)*rr;
      p.trail.push(an);if(p.trail.length>10)p.trail.shift();const o={hm:p.hm,kx:cx,ky:cy},d=skillDmg(K.hit);
      inCircle(p.x,p.y,p.R+2,c=>orbitHit(p,c,d,o));const bh=bossHit(p.x,p.y,p.R);if(bh)orbitHit(p,bh===2?run.boss.lure:run.boss,d,o);
      for(const m of p.moons){const ma=g.t*4.2+m.a;m.x=p.x+Math.cos(ma)*K.moonR;m.y=p.y+Math.sin(ma)*K.moonR*0.85;const mo={hm:m.hm,kx:p.x,ky:p.y},md=skillDmg(K.moonHit);inCircle(m.x,m.y,4,c=>orbitHit(p,c,md,mo));}
      if(g.ev>=4){if(p.cap&&(p.cap.dead||p.cap.capd!==p))p.cap=null;
        if(!p.cap)inCircle(p.x,p.y,p.R+4,c=>{if(!p.cap&&canCC(c)&&!c.capd){p.cap=c;c.capd=p;ring(c.x,c.y,c.r,c.r+12,0.3,'#ffc27a',1.4,{a:0.9});}});
        if(p.cap){const c=p.cap,ux=(p.x-cx)/(rr||1),uy=(p.y-cy)/(rr||1),d0=p.R+c.r+4;c.x=p.x+ux*d0;c.y=p.y+uy*d0;c.ix=0;c.iy=0;c.stun=Math.max(c.stun||0,0.1);
          p.capT-=dt;if(p.capT<=0){p.capT=K.capCd;let hitAny=false;const cd=skillDmg(K.capDmg);inCircle(c.x,c.y,c.r+8,o=>{if(o===c||o.dead)return;hitAny=true;damage(o,cd,'orbit',{x:c.x,y:c.y});});if(hitAny){damage(c,cd,'orbit',null);sparks(c.x,c.y,'#ffc27a',3,160,0.2,1.2);}}}}}
    else{/* 날아가는 행성 · 혜성 */
      p.life-=dt;const comet=g.ev>=3&&!p.big;
      if(p.tgt&&(p.tgt.dead||comet&&p.hit.has(p.tgt)))p.tgt=findTarget(p.x,p.y,'near',900,p.hit);
      if(p.tgt){const dx=p.tgt.x-p.x,dy=p.tgt.y-p.y,d=Math.hypot(dx,dy)||1,k=Math.min(1,K.turn*dt),sp=K.spd*(p.mini?1.15:1);p.vx+=(dx/d*sp-p.vx)*k;p.vy+=(dy/d*sp-p.vy)*k;}
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.trail.push(p.x,p.y);if(p.trail.length>(comet||p.mini?36:18))p.trail.splice(0,2);
      const D=skillDmg(p.mini?K.moonDmg*(g.ev>=3?K.cometMul:1):K.launch*(comet?K.cometMul:1));
      if(comet||p.mini){inCircle(p.x,p.y,p.R+3,c=>{if(orbitFlyHit(p,c,D)){part(c.x,c.y,0,0,0.08,'#ffffff',5,0,0);sparks(c.x,c.y,p.look.c0,4,200,0.25,1.3);}});
        const bh=bossHit(p.x,p.y,p.R);if(bh&&!p.hit.has('boss')){p.hit.add('boss');damage(bh===2?run.boss.lure:run.boss,D,'orbit',null);ring(p.x,p.y,6,40,0.25,'#ffffff',1.6,{a:0.9});}
        if(comet){p.tailT-=dt;if(p.tailT<=0&&p.trail.length>12){p.tailT=K.tailTick;const n=p.trail.length;for(const j of[n-10,n-18,n-26])if(j>=0)aoe(p.trail[j],p.trail[j+1],K.tailHw,skillDmg(K.tailDmg),'orbit',null);}}}
      else{let hit=null;inCircle(p.x,p.y,p.R+2,c=>{if(!hit)hit=c;});const bh=bossHit(p.x,p.y,p.R);if(!hit&&bh)hit=bh===2?run.boss.lure:run.boss;
        if(hit){p.dead=true;if(p.big)planetBurst(p);else{damage(hit,D,'orbit',null);spaceSfx('impact');part(p.x,p.y,0,0,0.08,'#ffffff',8,0,0);ring(p.x,p.y,4,34,0.28,p.look.c0,2,{a:1});burst(p.x,p.y,p.look.c1,10,200,0.4,1.8);}continue;}}
      if(p.life<=0||p.x<-120||p.x>W+120||p.y<-120||p.y>H+120){p.dead=true;if(p.big)planetBurst(p);else burst(p.x,p.y,p.look.c0,6,120,0.35,1.4);}}}}
SKILL_CAST.orbit=castOrbit;
function drawOrbits(c,t){const K=CONFIG.SKILL.orbit;
  for(const g of run.orbitG){if(g.launched)continue;const cx=g.follow?S.mx:g.cx,cy=g.follow?S.my:g.cy,fa=Math.min(1,g.t/0.3);c.globalCompositeOperation='lighter';
    for(let ri=0;ri<(g.ev>=5?2:1);ri++){const rr=orbitR(g,ri);c.strokeStyle=ri?'#c8a8ff':'#ffc27a';c.lineWidth=1;c.globalAlpha=0.13*fa;c.setLineDash([2,7]);c.lineDashOffset=t*(ri?-12:12);c.beginPath();c.arc(cx,cy,rr,0,TAU);c.stroke();}c.setLineDash([]);
    const left=g.dur-g.t;if(left<1.2){c.strokeStyle='#ffe2b0';c.lineWidth=1.4;c.globalAlpha=0.4;c.beginPath();c.arc(cx,cy,orbitR(g,0)+14,-Math.PI/2,-Math.PI/2+TAU*left/1.2);c.stroke();}}
  for(const p of run.orbits){const g=p.g,L=p.look;
    if(p.st==='orbit'){const cx=g.follow?S.mx:g.cx,cy=g.follow?S.my:g.cy,rr=orbitR(g,p.ri),dir=p.ri?-1:1;c.globalCompositeOperation='lighter';
      /* 공전 자취 */
      if(p.trail.length>2){c.strokeStyle=L.c1;c.lineCap='round';for(let k=1;k<p.trail.length;k++){c.lineWidth=p.R*0.9*k/p.trail.length;c.globalAlpha=0.16*k/p.trail.length;c.beginPath();c.arc(cx,cy,rr,Math.min(p.trail[k-1],p.trail[k]),Math.max(p.trail[k-1],p.trail[k]));c.stroke();}c.lineCap='butt';}
      if(p.cap&&!p.cap.dead){const m=p.cap;c.strokeStyle='#ffc27a';c.lineWidth=1;c.globalAlpha=0.5;c.setLineDash([2,3]);c.beginPath();c.moveTo(p.x,p.y);c.lineTo(m.x,m.y);c.stroke();c.setLineDash([]);c.globalAlpha=0.45;c.beginPath();c.arc(m.x,m.y,m.r+4,t*3,t*3+4.5);c.stroke();}
      dg(L.c1,p.x,p.y,p.R*3.2,0.28);
      if(L.ring)drawPlanetRing(c,p.x,p.y,p.R,L.c0,0.85,p.tilt,false);
      drawSphere(c,p.x,p.y,p.R,L,cx,cy,t,1,p.sp+t*0.4,p.tilt);
      if(L.ring)drawPlanetRing(c,p.x,p.y,p.R,L.c0,1,p.tilt,true);
      for(const m of p.moons){c.globalCompositeOperation='lighter';dg('#dfe6ff',m.x,m.y,9,0.35);drawSphere(c,m.x,m.y,3.6,MOON_LOOK,p.x,p.y,t,1,0,0);}}
    else{/* 혜성: 먼지 꼬리(휘는 자취) + 이온 꼬리(곧은 푸른 빛) + 머리 */
      const tr=p.trail,n=tr.length,sp=Math.hypot(p.vx,p.vy)||1,ux=p.vx/sp,uy=p.vy/sp,comet=g.ev>=3||p.mini;c.globalCompositeOperation='lighter';c.lineCap='round';
      for(let k=2;k<n;k+=2){const q=k/n;c.strokeStyle=q>0.75?'#fff4d8':L.c1;c.lineWidth=(comet?p.R*1.6:p.R)*q;c.globalAlpha=(comet?0.5:0.3)*q*q;c.beginPath();c.moveTo(tr[k-2],tr[k-1]);c.lineTo(tr[k],tr[k+1]);c.stroke();}c.lineCap='butt';
      if(comet){const Lt=p.mini?40:80,gx=p.x-ux*Lt,gy=p.y-uy*Lt,gr=c.createLinearGradient(p.x,p.y,gx,gy);gr.addColorStop(0,'rgba(200,225,255,0.7)');gr.addColorStop(1,'rgba(150,190,255,0)');c.strokeStyle=gr;c.lineWidth=1.6;c.globalAlpha=1;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(gx,gy);c.stroke();}
      dg(L.c0,p.x,p.y,p.R*4,0.5);dg('#ffffff',p.x,p.y,p.R*1.6,0.6);
      if(p.mini){c.fillStyle='#ffffff';c.globalAlpha=1;c.beginPath();c.arc(p.x,p.y,2.2,0,TAU);c.fill();}
      else{drawSphere(c,p.x,p.y,p.R,L,p.x+ux*40,p.y+uy*40,t,1,p.sp,p.tilt);for(const m of p.moons){const ma=t*6+m.a;drawSphere(c,p.x+Math.cos(ma)*p.R*1.8,p.y+Math.sin(ma)*p.R*1.6,3.2,MOON_LOOK,p.x,p.y,t,1,0,0);}}
      if(Math.random()<0.5*S.pmul)part(p.x,p.y,-ux*60+rnd(-30,30),-uy*60+rnd(-30,30),0.4,pick([L.c0,L.c1,'#ffffff']),rnd(1,1.8),2,0);}}}

/* ================= 웜홀 WORMHOLE ================= */
function wormExits(x,y,n){const out=[];if(bossUp()){const b=run.boss;if(Math.hypot(b.x-x,b.y-y)>=200)out.push({x:b.x,y:b.y});}
  for(const s of densest(n+3)){if(out.length>=n)break;if(Math.hypot(s.x-x,s.y-y)<200)continue;if(out.every(o=>Math.hypot(o.x-s.x,o.y-s.y)>150))out.push({x:s.x,y:s.y});if(out.length>=n)break;}
  for(let k=0;out.length<n&&k<40;k++){const px=rnd(90,W-90),py=rnd(110,H-80);if(Math.hypot(px-x,py-y)>Math.min(W,H)*0.35&&out.every(o=>Math.hypot(o.x-px,o.y-py)>150))out.push({x:px,y:py});}
  while(out.length<n)out.push({x:W-x,y:H-y});return out;}
function castWorm(s,x,y){const K=CONFIG.SKILL.worm,ev=s.evo,n=ev>=5?K.exits:1,r=K.r*(ev>=1?K.r1:1),ex=wormExits(x,y,n).map(p=>({x:p.x,y:p.y,tx:p.x,ty:p.y,tick:K.tick*(0.4+Math.random()*0.3),fl:0}));
  run.worms.push({s:s,ev:ev,t:0,dur:K.dur,x:x,y:y,r:r,ex:ex,rt:1.2,tpN:0,fl:0,etick:K.tick*0.5,seed:Math.floor(rnd(999)),dead:false});
  spaceSfx('worm');ring(x,y,r*1.6,r*0.5,0.4,'#b8a4ff',2,{a:0.9});glowFx(x,y,r*1.6,'#8f7aff',0.45,0.6);for(const e of ex){ring(e.x,e.y,4,r*1.3,0.45,'#ffe2a8',2,{a:0.9});glowFx(e.x,e.y,r*1.4,'#ffd8a0',0.45,0.5);}}
function wormOpen(w){return w.t<w.dur;}
function wormPulse(x,y,r,d){const K=CONFIG.SKILL.worm;for(const w of run.worms){if(!wormOpen(w))continue;const dx=x-w.x,dy=y-w.y;if(dx*dx+dy*dy>w.r*w.r)continue;
    const mul=w.ev>=2?K.echo2:K.echo;w.fl=0.25;spaceSfx('echo');for(const e of w.ex){e.fl=0.3;const R=Math.max(r,w.r);ring(e.x,e.y,R*0.25,R,0.28,'#ffe2a8',2,{a:1});dg('#ffe2a8',e.x,e.y,R*0.8,0.35);
      if(w.ev>=4)inCircle(e.x,e.y,R,c=>{if(!c.sp)c.dstU=run.clock+K.distT;});aoe(e.x,e.y,R,d*mul,'worm',null);}}}
function updWorms(dt){const K=CONFIG.SKILL.worm;
  for(const w of run.worms){w.t+=dt;w.fl=Math.max(0,w.fl-dt);if(w.t>=w.dur+0.45){w.dead=true;continue;}const open=wormOpen(w);
    for(const e of w.ex){const k=Math.min(1,dt*2.2);e.x+=(e.tx-e.x)*k;e.y+=(e.ty-e.y)*k;e.fl=Math.max(0,e.fl-dt);}
    if(!open)continue;
    w.rt-=dt;if(w.rt<=0){w.rt=1.2;const nx=wormExits(w.x,w.y,w.ex.length);for(let i=0;i<w.ex.length;i++){w.ex[i].tx=nx[i].x;w.ex[i].ty=nx[i].y;}}
    if(w.ev>=3){const f=K.inflow*dt;inCircle(w.x,w.y,K.inflowR,(c,dx,dy)=>{if(!canCC(c)||c.capd)return;const l=Math.hypot(dx,dy)||1;c.ix+=-dx/l*f+dy/l*f*0.5;c.iy+=-dy/l*f-dx/l*f*0.5;});}
    /* 입구에 닿은 일반 몬스터는 출구로 */
    let moved=0;const tp=[];inCircle(w.x,w.y,w.r*0.85,c=>{if(moved<8&&canCC(c)&&!c.capd&&!(c.tpU>run.clock)){tp.push(c);moved++;}});
    for(const c of tp){const e=w.ex[(w.tpN++)%w.ex.length],a=rnd(TAU),d=rnd(0,w.r*0.6);part(c.x,c.y,(w.x-c.x)*6,(w.y-c.y)*6,0.15,'#b8a4ff',2.2,0,0);
      c.x=e.x+Math.cos(a)*d;c.y=e.y+Math.sin(a)*d;c.ix=Math.cos(a)*220;c.iy=Math.sin(a)*220;c.tpU=run.clock+K.tpCd;if(w.ev>=4)c.dstU=run.clock+K.distT;
      spaceSfx('tp');burst(c.x,c.y,'#ffe2a8',5,160,0.3,1.5);ring(c.x,c.y,2,c.r+12,0.22,'#ffe2a8',1.2,{a:0.9});damage(c,skillDmg(K.arrive),'worm',null);}
    /* 입구의 조석 전단: 목구멍 가장자리에서 시공이 찢기며 0.5초마다 피해 */
    w.etick-=dt;if(w.etick<=0){w.etick+=K.tick;w.fl=Math.max(w.fl,0.15);ring(w.x,w.y,w.r*1.15,w.r*0.35,0.35,'#b8a4ff',1.6,{a:0.7});aoe(w.x,w.y,w.r,skillDmg(K.entDmg),'worm',null);}
    /* 출구의 시공 파동 */
    for(const e of w.ex){e.tick-=dt;if(e.tick<=0){e.tick+=K.tick;const R=K.tickR*(w.ev>=1?K.r1:1);e.fl=Math.max(e.fl,0.18);ring(e.x,e.y,w.r*0.5,R,0.4,'#ffd8a0',1.6,{a:0.7});spaceSfx('wave');
        if(w.ev>=4)inCircle(e.x,e.y,R,c=>{if(!c.sp)c.dstU=run.clock+K.distT;});aoe(e.x,e.y,R,skillDmg(K.tickDmg),'worm',null);}}
    if(Math.random()<0.9*S.pmul){const a=rnd(TAU),d=w.r*rnd(1.1,1.6),life=0.6;part(w.x+Math.cos(a)*d,w.y+Math.sin(a)*d,(-Math.cos(a)*d/life)+Math.sin(a)*60,(-Math.sin(a)*d/life)-Math.cos(a)*60,life,pick(['#b8a4ff','#8fd3ff','#ffffff']),rnd(1,1.8),0,0);}
    for(const e of w.ex)if(Math.random()<0.6*S.pmul){const a=rnd(TAU),sp=rnd(60,140);part(e.x+Math.cos(a)*w.r*0.5,e.y+Math.sin(a)*w.r*0.5,Math.cos(a)*sp,Math.sin(a)*sp,0.6,pick(['#ffe2a8','#ffffff','#ffb870']),rnd(1,1.8),1,0);}}}
SKILL_CAST.worm=castWorm;
/* 시공의 다리: 웜홀(VI)이 열려 있으면 다른 스킬이 가장 큰 출구에서 50% 위력으로 한 번 더 */
function spaceOnCast(s){if(s.fusion||s.id==='worm'||run.shK!==1)return;const w=run.worms.find(w=>w.ev>=6&&!w.sh&&wormOpen(w));if(!w)return;const e=w.ex[0],ox=S.mx,oy=S.my;
  w.fl=0.4;e.fl=0.5;S.mx=e.x;S.my=e.y;try{shCtx(CONFIG.SKILL.worm.bridge,()=>SKILL_CAST[s.id](s,e.x,e.y));}finally{S.mx=ox;S.my=oy;}
  spaceSfx('echo');ring(e.x,e.y,10,100,0.45,'#ffe2a8',2.2,{a:1});ring(w.x,w.y,w.r,8,0.3,'#b8a4ff',1.6,{a:0.9});}
/* 입구(차가운 보라)·출구(따뜻한 금빛) — 어두운 목구멍 안에 건너편 별하늘, 아인슈타인 고리, 빨려 들거나(입구) 뿜어 나오는(출구) 나선 팔 */
function drawPortal(c,x,y,R,t,exit,fa,seed,fl){if(fa<=0.01||R<1)return;const A=exit?['#ffe2a8','#ffffff','#ffb870','#fff4d8']:['#b8a4ff','#8fd3ff','#6a5ad8','#e0d8ff'],spin=exit?-1:1;
  c.globalCompositeOperation='lighter';dg(A[0],x,y,R*2.1,(0.2+0.25*fl)*fa);
  c.strokeStyle=A[0];c.lineWidth=1;for(let k=0;k<9;k++){const an=k*TAU/9+t*0.12*spin,rr=R*(1.28+0.05*Math.sin(t*1.7+k));c.globalAlpha=0.16*fa;c.beginPath();c.arc(x,y,rr,an,an+0.38);c.stroke();}
  c.globalCompositeOperation='source-over';c.globalAlpha=0.55*fa;c.drawImage(glow(DARK),x-R*0.95,y-R*0.95,R*1.9,R*1.9);
  const g=c.createRadialGradient(x,y,0,x,y,R*0.62);g.addColorStop(0,'rgba(0,0,0,0.92)');g.addColorStop(0.7,exit?'rgba(22,12,4,0.75)':'rgba(8,5,28,0.75)');g.addColorStop(1,'rgba(20,14,40,0)');c.globalAlpha=fa;c.fillStyle=g;c.beginPath();c.arc(x,y,R*0.62,0,TAU);c.fill();
  /* 건너편 별하늘 */
  c.save();c.beginPath();c.arc(x,y,R*0.58,0,TAU);c.clip();c.globalCompositeOperation='lighter';dg(exit?'#ff9a5a':'#6a8aff',x+R*0.15,y-R*0.1,R*0.55,0.32*fa);dg(exit?'#ffd8a0':'#b08aff',x-R*0.2,y+R*0.15,R*0.35,0.2*fa);
  for(let i=0;i<14;i++){const h1=hashf(i,seed+(exit?7:0)),h2=hashf(i+30,seed),an=h1*TAU+t*0.25*spin,rr=Math.sqrt(h2)*R*0.56,tw=0.5+0.5*Math.sin(t*4+i*1.7);c.fillStyle=i%3?'#ffffff':A[0];c.globalAlpha=0.8*tw*fa;const s2=i%4?1.2:2;c.fillRect(x+Math.cos(an)*rr-s2/2,y+Math.sin(an)*rr-s2/2,s2,s2);}c.restore();
  /* 나선 팔 */
  c.globalCompositeOperation='lighter';c.lineCap='round';for(let k=0;k<4;k++){c.strokeStyle=k%2?A[1]:A[0];c.lineWidth=k%2?1.2:2;let px=0,py=0;
    for(let i=0;i<=16;i++){const q=i/16,rr=R*(1.22-0.6*q),an=k*TAU/4+t*1.5*spin+q*2.4*spin;const nx=x+Math.cos(an)*rr,ny=y+Math.sin(an)*rr;if(i){c.globalAlpha=0.55*Math.sin(q*Math.PI)*fa;c.beginPath();c.moveTo(px,py);c.lineTo(nx,ny);c.stroke();}px=nx;py=ny;}}c.lineCap='butt';
  /* 아인슈타인 고리 */
  c.strokeStyle=A[0];c.lineWidth=5;c.globalAlpha=(0.22+0.3*fl)*fa;c.beginPath();c.arc(x,y,R*0.6,0,TAU);c.stroke();c.lineWidth=2;c.globalAlpha=(0.3+0.3*fl)*fa;c.beginPath();c.arc(x,y,R*0.6,-Math.PI*0.9+t*0.4,-Math.PI*0.25+t*0.4);c.stroke();c.strokeStyle=A[3];c.lineWidth=1.4;c.globalAlpha=(0.85+0.15*Math.sin(t*6))*fa;c.stroke();
  c.strokeStyle=A[0];c.lineWidth=1;c.globalAlpha=0.22*fa;c.setLineDash([3,7]);c.lineDashOffset=-t*20*spin;c.beginPath();c.arc(x,y,R,0,TAU);c.stroke();c.setLineDash([]);
  if(fl>0)dg('#ffffff',x,y,R*0.9,0.5*fl*fa);}
function drawWorms(c,t){const K=CONFIG.SKILL.worm;for(const w of run.worms){const op=eOC(Math.min(1,w.t/0.35))*(w.t>w.dur?Math.max(0,1-(w.t-w.dur)/0.45):1),fa=op;if(fa<=0)continue;
    /* 시공의 목: 입구 → 출구로 흐르는 빛 */
    for(const e of w.ex){const mx=(w.x+e.x)/2,my=(w.y+e.y)/2,dx=e.x-w.x,dy=e.y-w.y,d=Math.hypot(dx,dy)||1,ox=-dy/d*d*0.22,oy=dx/d*d*0.22,cx=mx+ox,cy=my+oy;c.globalCompositeOperation='lighter';
      c.strokeStyle='#c8b8ff';c.lineWidth=1;c.globalAlpha=(0.12+0.4*w.fl)*fa;c.setLineDash([2,9]);c.lineDashOffset=-t*40;c.beginPath();c.moveTo(w.x,w.y);c.quadraticCurveTo(cx,cy,e.x,e.y);c.stroke();c.setLineDash([]);
      for(let k=0;k<5;k++){const s=(t*0.7+k/5)%1,u=1-s,px=u*u*w.x+2*u*s*cx+s*s*e.x,py=u*u*w.y+2*u*s*cy+s*s*e.y;dg(hx2('#b8a4ff','#ffe2a8',s),px,py,6,0.5*fa*Math.sin(s*Math.PI));}}
    if(w.ev>=3&&wormOpen(w)){c.globalCompositeOperation='lighter';c.strokeStyle='#8fd3ff';c.lineWidth=1;for(let k=0;k<2;k++){const q=1-((t*0.8+k/2)%1),rr=w.r+(K.inflowR-w.r)*q;c.globalAlpha=0.12*fa*Math.sin(q*Math.PI);c.beginPath();c.arc(w.x,w.y,rr,0,TAU);c.stroke();}}
    drawPortal(c,w.x,w.y,w.r*op,t,false,fa,w.seed,w.fl);
    for(const e of w.ex)drawPortal(c,e.x,e.y,w.r*op,t,true,fa,w.seed+3,e.fl);}}
/* 매 프레임 (skills.js updSkills에서, 그림자 분신과 시공의 다리는 shPass로 따로 돈다) */
function updSpaceSk(dt){updNovas(dt);updOrbits(dt);updWorms(dt);}
