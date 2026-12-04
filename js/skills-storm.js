'use strict';
/* ABYSS LANTERN — 하늘 스킬 — 회오리 · 낙뢰 구름
   수치는 CONFIG.SKILL.tornado / storm. 띄우기·기절은 일반 몬스터만 (보스·이벤트 몹은 피해만 받는다).
   날씨·원소 조화 배율(skyTornMul · skyElec)은 sky.js. */
function h01(i,s){const v=Math.sin(i*12.9898+s*78.233)*43758.5453;return v-Math.floor(v);}

/* ---- 하늘 번개 (위에서 내리꽂는 굵은 번개) · 땅 그을음 ---- */
function skyBolt(x1,y1,x2,y2,w,col){const b={x1:x1,y1:y1,x2:x2,y2:y2,t:0,dur:0.32,w:w||1,col:col||'#9fd8ff',pts:null,br:null,re:false,dead:false};genBolt(b);run.sbolts.push(b);return b;}
function skyImpact(x,y,r,col){glowFx(x,y,r*2.4,col,0.35,0.9);ring(x,y,4,r*1.3,0.28,'#ffffff',2.2,{a:0.95});ring(x,y,r*0.5,r*1.6,0.4,col,1.1,{a:0.4});
  sparks(x,y,'#e8f8ff',6,280,0.3,1.4);burst(x,y,col,5,120,0.4,1.8,-30);
  if(run.scorch.length<40){const cr=[];for(let k=0;k<5;k++)cr.push([rnd(TAU),rnd(0.8,1.7)]);run.scorch.push({x:x,y:y,t:0,dur:1.4,r:r*0.55,cr:cr,dead:false});}}

/* ================= 회오리 ================= */
function tornR(ev){const K=CONFIG.SKILL.tornado;return K.r*(ev>=1?K.gustR:1)*skyTornMul();}
function mkTorn(x,y,ev,o){const K=CONFIG.SKILL.tornado;return Object.assign({x:x,y:y,t:0,dur:K.dur,ev:ev,r:tornR(ev),cap:[],tick:0,bt:K.boltT,eye:false,oa:0,sup:false,hail:K.hailT,ph:rnd(TAU),fl:0,flx:x,fly:y,pf:mkPuffs(10),dead:false},o);}
function castTornado(s,x,y){const ev=s.evo,n=ev>=6?3:ev>=2?2:1,spots=densest(n);sfx('mael');
  while(spots.length<n){const a=rnd(TAU),d=rnd(170,280);spots.push({x:clamp(x+Math.cos(a)*d,60,W-60),y:clamp(y+Math.sin(a)*d,80,H-60)});}
  let g=null;if(ev>=6){g={x:0,y:0,done:false};for(const p of spots){g.x+=p.x/n;g.y+=p.y/n;}}
  for(const p of spots){run.tornados.push(mkTorn(p.x,p.y,ev,g?{mg:g,ox:p.x-g.x,oy:p.y-g.y}:{}));
    ring(p.x,p.y,10,tornR(ev),0.5,SKILLS.tornado.color,2,{a:0.8});ring(p.x,p.y,tornR(ev)*1.2,12,0.45,'#e8f4ff',1.2,{a:0.6,dash:[3,6]});burst(p.x,p.y,'#d8ecff',12,200,0.5,2,-40);}}
/* 깔때기 모양 — 높이 u(0 바닥 · 1 꼭대기)에서의 옆 흔들림과 반지름 */
function tornAx(o,u,t){return Math.sin(t*1.25+o.ph+u*2.4)*o.r*0.3*u*u+Math.sin(t*2.9+o.ph*2+u*5)*o.r*0.05*u;}
function tornRw(R,u){return R*(0.09+0.78*Math.pow(u,1.35));}
function tornFade(o){return Math.min(1,o.t/0.25)*(o.t>o.dur-0.4?clamp((o.dur-o.t)/0.4,0,1):1);}
function tornGrow(o){return eOC(Math.min(1,o.t/(o.sup?0.6:0.35)));}
function liftMob(o,c){c.lift=o;c.la=Math.atan2(c.y-o.y,c.x-o.x);c.lr=rnd(0.25,1);c.lt=0;c.lx=c.x;c.ly=c.y;o.cap.push(c);
  if(Math.random()<0.5*S.pmul)burst(c.x,c.y,'#e8f4ff',3,90,0.3,1.4,-60);}
/* 잡힌 몬스터의 자리: 깔때기를 따라 돌며 올라간다 (슈퍼셀은 위에서 본 소용돌이) */
function liftPos(o,c,R,t){if(o.sup){const rad=R*(0.22+0.6*c.lr)*(0.9+0.1*Math.sin(t*2+c.lr*9));return[o.x+Math.cos(c.la)*rad,o.y+Math.sin(c.la)*rad*0.92];}
  const Hh=R*1.9,hh=Hh*(0.12+0.55*c.lr)*eOC(Math.min(1,c.lt/0.7)),u=hh/Hh,rw=tornRw(R,u);return[o.x+tornAx(o,u,t)+Math.cos(c.la)*rw*1.05,o.y-hh+Math.sin(c.la)*rw*0.26];}
function tornTop(o,R,t){return[o.x+tornAx(o,1,t),o.y-R*1.9];}
function updTornados(dt){const K=CONFIG.SKILL.tornado,ts=run.tornados,t=run.clock;
  for(let i=0;i<ts.length;i++){const o=ts[i];if(o.dead)continue;o.t+=dt;if(o.fl>0)o.fl-=dt;
    /* 움직임 */
    if(o.mg){const g=o.mg,e=Math.min(1,o.t/K.superMerge),q=1-e*e*(3-2*e),an=e*2.6,ca=Math.cos(an),sa=Math.sin(an);o.x=g.x+(o.ox*ca-o.oy*sa)*q;o.y=g.y+(o.ox*sa+o.oy*ca)*q;
      if(e>=1&&!g.done){g.done=true;superMerge(g);continue;}}
    else if(o.sup){const dx=S.mx-o.x,dy=S.my-o.y,d=Math.hypot(dx,dy)||1;if(d>20){o.x+=dx/d*K.superSpd*dt;o.y+=dy/d*K.superSpd*dt;}}
    else if(o.eye){o.oa+=K.orbitSpd*dt;const tx=S.mx+Math.cos(o.oa)*K.orbitR,ty=S.my+Math.sin(o.oa)*K.orbitR*0.8,k=Math.min(1,dt*4);o.x+=(tx-o.x)*k;o.y+=(ty-o.y)*k;}
    else{const dx=S.mx-o.x,dy=S.my-o.y,d=Math.hypot(dx,dy)||1,sp=K.spd*(o.ev>=1?K.gustSpd:1);
      if(d>12){const a=Math.atan2(dy,dx)+Math.sin(o.t*1.7+o.ph)*0.6;o.x+=Math.cos(a)*sp*dt;o.y+=Math.sin(a)*sp*dt;}
      if(o.ev>=5&&d<o.r*0.6){o.eye=true;o.dur+=K.eyeDur;o.oa=Math.atan2(o.y-S.my,o.x-S.mx);ring(S.mx,S.my,20,K.orbitR,0.5,'#d8ecff',2,{a:0.9});ring(S.mx,S.my,K.orbitR*1.3,K.orbitR,0.5,'#ffffff',1,{a:0.6,dash:[4,6]});sfx('ready');}}
    const R=o.r*tornGrow(o);
    /* 띄우기 */
    const cmax=o.sup?K.capMax*2:K.capMax;
    if(o.t<o.dur-0.15&&o.cap.length<cmax)inCircle(o.x,o.y,R,c=>{if(c.dead||c.lift||c.fallT>0||!canCC(c)||o.cap.length>=cmax)return;liftMob(o,c);});
    for(let k=o.cap.length-1;k>=0;k--){const c=o.cap[k];if(c.dead||c.lift!==o){o.cap.splice(k,1);continue;}
      c.lt+=dt;c.la+=(o.sup?1.1+1.1*(1-c.lr):2.6+1.8*(1-c.lr))*dt;const p=liftPos(o,c,R,t),b=eOC(Math.min(1,c.lt/0.3));c.x=c.lx+(p[0]-c.lx)*b;c.y=c.ly+(p[1]-c.ly)*b;}
    /* 0.2초마다 피해: 잡힌 몬스터 + 못 띄우는 몬스터(이벤트 몹 등) + 보스 */
    o.tick-=dt;if(o.tick<=0){o.tick+=K.tick;const d=skillDmg(K.dmg);
      for(let k=0;k<o.cap.length;k++)damage(o.cap[k],d,'tornado',null);
      inCircle(o.x,o.y,R,c=>{if(!c.lift)damage(c,d,'tornado',null);});
      const h=bossHit(o.x,o.y,R);if(h)damage(h===2?run.boss.lure:run.boss,d,'tornado',null);}
    /* IV 뇌우: 잡힌 몬스터에게 번개 */
    if(o.ev>=4&&!o.mg){o.bt-=dt;if(o.bt<=0){o.bt+=o.sup?K.superBoltT:K.boltT;
      let tg=o.cap.length?o.cap[Math.floor(Math.random()*o.cap.length)]:null;if(!tg||(o.sup&&bossUp()&&Math.random()<0.3))tg=findTarget(o.x,o.y,'near',R,null)||tg;
      if(tg){let sx,sy;if(o.sup){sx=tg.x+rnd(-40,40);sy=tg.y-rnd(170,230);}else{const tp=tornTop(o,R,t);sx=tp[0]+rnd(-R*0.35,R*0.35);sy=tp[1]+R*0.12;}
        skyBolt(sx,sy,tg.x,tg.y,o.sup?1:0.75,'#cfe4ff');damage(tg,skillDmg(K.boltDmg)*skyElec(),'tornado',null);sfx('zap');o.fl=0.18;o.flx=sx;o.fly=sy;
        if(Math.random()<0.5)skyImpact(tg.x,tg.y,14,'#cfe4ff');}}}
    /* VI 우박 */
    if(o.sup&&o.t<o.dur-0.3){o.hail-=dt;while(o.hail<=0){o.hail+=K.hailT;const a=rnd(TAU),d=Math.sqrt(Math.random())*R*0.92;if(run.hail.length<60)run.hail.push({x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,t:0,dur:0.28,ox:rnd(-40,-16),s:rnd(0.8,1.3),dead:false});}}
    /* 바닥 먼지 */
    if(!o.sup&&Math.random()<0.7*S.pmul){const a=rnd(TAU);part(o.x+Math.cos(a)*R*0.5,o.y+Math.sin(a)*R*0.16,-Math.sin(a)*R*2.2,-rnd(20,70),0.6,Math.random()<0.5?'#c8d6ea':'#e8f0fa',rnd(1.2,2.2),2,-30);}
    if(o.t>=o.dur){o.dead=true;tornEnd(o);}}
  /* 우박 */
  const hs=run.hail;for(let i=0;i<hs.length;i++){const h=hs[i];h.t+=dt;if(h.t>=h.dur){h.dead=true;aoe(h.x,h.y,K.hailR,skillDmg(K.hailDmg),'tornado',null);
      ring(h.x,h.y,3,K.hailR*0.8,0.25,'#e8f8ff',1.4,{a:0.8});if(Math.random()<0.6*S.pmul)for(let k=0;k<3;k++){const a=rnd(TAU);part(h.x,h.y,Math.cos(a)*rnd(60,140),-rnd(60,160),0.4,'#f4fbff',rnd(1.4,2.2),1,520,3);}}}
  /* 내던져진 몬스터 */
  const fs=run.tfall;for(let i=0;i<fs.length;i++){const q=fs[i],c=q.c;if(c.dead){q.dead=true;continue;}q.t+=dt;const u=Math.min(1,q.t/q.dur);
    c.x=q.x0+(q.x1-q.x0)*u;c.y=q.y0+(q.y1-q.y0)*u*u-Math.sin(u*Math.PI)*q.arc;c.fallT=q.dur-q.t;
    if(u>=1){q.dead=true;c.fallT=0;damage(c,q.dmg,'tornado',null);if(!c.dead&&q.stun&&canCC(c))c.stun=Math.max(c.stun||0,q.stun);
      ring(c.x,c.y+c.r*0.6,c.r,c.r*2.6,0.3,'#d8e4f4',1.4,{a:0.6});if(Math.random()<0.7*S.pmul)burst(c.x,c.y+c.r*0.5,'#c8d4e4',4,90,0.35,1.6,80);}}}
/* VI: 세 회오리가 한 점으로 모여 슈퍼셀이 된다 */
function superMerge(g){const K=CONFIG.SKILL.tornado,ms=run.tornados.filter(o=>o.mg===g&&!o.dead),caps=[];for(const o of ms){o.dead=true;for(const c of o.cap)caps.push(c);}
  const s=mkTorn(g.x,g.y,6,{sup:true,dur:K.superDur,r:Math.hypot(W,H)*K.superR*skyTornMul()});s.cap=caps;s.own=ms.length?ms[0].own:null;for(const c of caps){c.lift=s;c.lt=0;c.lx=c.x;c.ly=c.y;}run.tornados.push(s);
  shake(0.5);flash(0.16);sfx('collapse');sfx('zap');glowFx(g.x,g.y,s.r*0.8,'#cfe4ff',0.6,0.9);
  for(let k=0;k<3;k++)ring(g.x,g.y,20,s.r*(0.7+0.25*k),0.6,k%2?'#ffffff':'#bfe0ff',2.4-k*0.5,{a:0.9,delay:k*0.08});burst(g.x,g.y,'#e8f4ff',30,420,0.7,2.4);}
/* 끝: 잡힌 몬스터를 바깥으로 내던진다 → 떨어지면 낙하 피해 (III: ×2 · 기절) */
function tornEnd(o){const K=CONFIG.SKILL.tornado,R=o.r,ev=o.ev,dmg=skillDmg(K.fall*(ev>=3?K.fallMul:1)),st=ev>=3?K.stun:0;
  for(const c of o.cap){if(c.dead||c.lift!==o)continue;c.lift=null;const gy=o.sup?c.y:o.y+Math.sin(c.la)*tornRw(R,0.3)*0.4,th=(o.sup?rnd(90,170):rnd(50,110));
    run.tfall.push({c:c,t:0,dur:rnd(0.42,0.6),x0:c.x,y0:c.y,x1:clamp(c.x+Math.cos(c.la)*th,20,W-20),y1:clamp(gy+Math.sin(c.la)*th*0.5,20,H-20),arc:o.sup?60:rnd(20,40),dmg:dmg,stun:st,dead:false});c.fallT=0.6;}
  o.cap.length=0;
  if(o.sup){ring(o.x,o.y,o.r,o.r*0.2,0.5,'#cfe4ff',2,{a:0.7});burst(o.x,o.y,'#e8f4ff',20,360,0.6,2.2);shake(0.2);}
  else{ring(o.x,o.y,R*0.3,R*1.3,0.4,'#e8f4ff',1.6,{a:0.7});burst(o.x,o.y-R*0.8,'#e8f4ff',12,180,0.5,1.8,40);}}

/* ================= 낙뢰 구름 ================= */
function mkPuffs(n){const P=[];for(let i=0;i<n;i++){const u=-0.9+1.8*i/(n-1)+rnd(-0.06,0.06);P.push({u:u,v:rnd(-0.12,0.3),s:0.34+0.3*(1-Math.abs(u))+rnd(0,0.08),ph:rnd(TAU)});}
  const m=Math.ceil(n/2);for(let i=0;i<m;i++){const u=-0.55+1.1*i/Math.max(1,m-1)+rnd(-0.08,0.08);P.push({u:u,v:-0.45+rnd(-0.1,0.05),s:0.3+0.32*(1-Math.abs(u))+rnd(0,0.08),ph:rnd(TAU)});}return P;}
function stormR0(ev){const K=CONFIG.SKILL.storm;return K.r*(ev>=1?K.rMul1:1);}
function mkCloud(x,y,ev,mini){const K=CONFIG.SKILL.storm,r=mini?K.miniR:stormR0(ev);return{x:x,y:y,t:0,dur:mini?K.miniT:K.dur,ev:ev,mini:mini,r:r,r0:r,st:mini?0.15:0.25,ch:0,n:0,clap:false,fl:0,flx:x,fly:y,pf:mkPuffs(mini?6:11),ph:rnd(TAU),dead:false};}
function castStorm(s,x,y){const o=mkCloud(x,y,s.evo,false);run.storms.push(o);sfx('zap');shake(0.06);
  ring(x,y,12,o.r,0.5,SKILLS.storm.color,1.8,{a:0.8});ring(x,y,o.r*1.25,o.r,0.45,'#ffffff',1,{a:0.5,dash:[5,7]});burst(x,y-o.r*0.6,'#9fb4d8',14,140,0.6,2.4,-20);}
function stormEvo(){const s=run.skills.find(k=>k.id==='storm');return s?s.evo:-1;}
/* IV 피뢰침: 구름 아래의 보스 약점 · 보물상자 · 수호자 */
function rodTarget(o){if(bossUp()&&bossHit(o.x,o.y,o.r)===2)return run.boss.lure;let best=null;
  inCircle(o.x,o.y,o.r,c=>{if(!c.dead&&(c.sp===1||c.sp===4)&&(!best||c.hp>best.hp))best=c;});return best;}
function stormMark(o,k){const K=CONFIG.SKILL.storm;let tg=null,rod=false;o.n++;
  if(o.ev>=4&&!o.mini&&o.n%2===0){tg=rodTarget(o);rod=!!tg;}
  if(!tg){const cand=[],fresh=[];inCircle(o.x,o.y,o.r,c=>{if(c.dead)return;cand.push(c);if(!(run.clock-(c.smkAt||-9)<0.5))fresh.push(c);});
    if(fresh.length)tg=pick(fresh);else if(cand.length)tg=pick(cand);else{const h=bossHit(o.x,o.y,o.r);if(h)tg=h===2?run.boss.lure:run.boss;}}
  if(!tg&&k>0)return;
  let x,y;if(tg){x=tg.x;y=tg.y;tg.smkAt=run.clock;}else{const a=rnd(TAU),d=Math.sqrt(Math.random())*o.r*0.8;x=o.x+Math.cos(a)*d;y=o.y+Math.sin(a)*d;}
  run.smarks.push({x:x,y:y,tg:tg&&!tg.isBoss?tg:null,cl:o,t:0,dur:K.delay,rod:rod,ph:rnd(TAU),dead:false});}
function cloudBody(o){const m=o.mini?0.9:1;return[o.x,o.y-o.r*0.62*m];}
function stormStrike(m){const K=CONFIG.SKILL.storm,o=m.cl,x=m.x,y=m.y,d=skillDmg(K.dmg)*(m.rod?K.rodMul:1)*skyElec(),bd=cloudBody(o),col=m.rod?'#ffe07a':'#9fd8ff';
  const sx=bd[0]+(x-bd[0])*0.75+rnd(-12,12),sy=Math.min(bd[1]+o.r*0.18,y-60)+rnd(-6,6);
  skyBolt(sx,sy,x,y,m.rod?1.35:1,col);skyImpact(x,y,K.hitR,col);sfx('zap');if(m.rod)shake(0.06);
  aoe(x,y,K.hitR,d,'storm',null);o.ch++;o.fl=0.22;o.flx=sx;o.fly=sy;
  if(o.ev>=2){const ex=new Set();if(m.tg)ex.add(m.tg);for(let k=0;k<K.forkN;k++){const t=findTarget(x,y,'near',K.forkR,ex);if(!t)break;ex.add(t);
      const tx=t.x,ty=t.y;schedule(0.05+k*0.04,()=>{skyBolt(x,y,tx,ty,0.55,'#cfeeff');sparks(tx,ty,'#e8f8ff',3,160,0.2,1.2);if(!t.dead)damage(t,skillDmg(K.forkDmg)*skyElec(),'storm',null);});}}}
/* III 천둥: 사라질 때 쌓인 전하를 한 번에 터뜨린다 */
function thunderclap(o){const K=CONFIG.SKILL.storm,x=o.x,y=o.y,r=o.r,coef=Math.min(K.clapMax,o.ch*K.clapPer);if(coef<=0)return;
  inCircle(x,y,r,c=>{if(canCC(c))c.stun=Math.max(c.stun||0,K.clapStun);});aoe(x,y,r,skillDmg(coef)*skyElec(),'storm',null);
  shake(0.25+Math.min(0.25,coef*0.02));flash(0.1);sfx('collapse');sfx('zap');glowFx(x,y,r*1.4,'#bfe4ff',0.5,0.9);
  ring(x,y,10,r*1.1,0.45,'#ffffff',3,{a:1});ring(x,y,r*0.3,r*1.35,0.6,'#9fd8ff',1.6,{a:0.7,delay:0.06});ring(x,y,r,r*0.2,0.35,'#e8f6ff',1,{a:0.6,dash:[4,6]});
  const bd=cloudBody(o);for(let k=0;k<6;k++){const a=k*TAU/6+rnd(-0.3,0.3),tx=x+Math.cos(a)*r*rnd(0.5,0.95),ty=y+Math.sin(a)*r*rnd(0.5,0.95);skyBolt(bd[0]+rnd(-r*0.5,r*0.5),bd[1],tx,ty,0.8,'#cfeeff');}}
/* VI 폭풍 전선: 낙뢰로 처치한 자리에 작은 구름 (kill 훅에서 부른다) */
function stormKill(c){const K=CONFIG.SKILL.storm;if(run.stormEvo<6||run.miniN>=K.miniMax)return;
  for(const o of run.storms)if(o.mini&&!o.dead&&Math.hypot(o.x-c.x,o.y-c.y)<K.miniR*0.9)return;
  run.miniN++;const o=mkCloud(c.x,c.y,6,true);run.storms.push(o);ring(c.x,c.y,6,K.miniR,0.4,'#9fd8ff',1.4,{a:0.8});}
function updStorms(dt){const K=CONFIG.SKILL.storm,cs=run.storms;run.stormEvo=stormEvo();let mn=0;
  for(let i=0;i<cs.length;i++){const o=cs[i];if(o.dead)continue;o.t+=dt;if(o.fl>0)o.fl-=dt;if(o.mini)mn++;
    if(!o.mini&&o.ev>=5)o.r=Math.min(K.growR,o.r0+(K.growR-o.r0)*Math.min(1,o.t/o.dur));
    if(o.t<o.dur){o.st-=dt;if(o.st<=0){o.st+=o.mini?K.miniIv:(o.ev>=1?K.iv1:K.iv);const n=!o.mini&&o.ev>=5?2:1;for(let k=0;k<n;k++)stormMark(o,k);}
      if(Math.random()<0.5*S.pmul&&!o.mini){const bd=cloudBody(o);part(bd[0]+rnd(-o.r,o.r),bd[1]+rnd(-o.r*0.2,o.r*0.2),rnd(-12,12),rnd(-6,6),0.8,'#6f84aa',rnd(2,3.4),1,0);}}
    else if(!o.clap){o.clap=true;if(!o.mini&&o.ev>=3)thunderclap(o);}
    if(o.t>=o.dur+0.6)o.dead=true;}
  run.miniN=mn;
  const ms=run.smarks;for(let i=0;i<ms.length;i++){const m=ms[i];m.t+=dt;if(m.tg&&!m.tg.dead){m.x=m.tg.x;m.y=m.tg.y;}if(m.t>=m.dur){m.dead=true;stormStrike(m);}}
  const bs=run.sbolts;for(let i=0;i<bs.length;i++){const b=bs[i];b.t+=dt;if(!b.re&&b.t>0.1){b.re=true;genBolt(b);}if(b.t>=b.dur)b.dead=true;}
  const sc=run.scorch;for(let i=0;i<sc.length;i++){const s=sc[i];s.t+=dt;if(s.t>=s.dur)s.dead=true;}}
SKILL_CAST.tornado=castTornado;SKILL_CAST.storm=castStorm;

/* ================= 그림 ================= */
/* 뭉게구름: 덩어리를 하나의 경로로 합쳐 (겹친 곳이 진해지지 않게) 그림자 · 몸통 · 빛 받는 면 · 윗선 순서로 */
function blobPath(c,B,dx,dy,k){c.beginPath();for(let i=0;i<B.length;i++){const b=B[i],r=b[2]*k,x=b[0]+dx*b[2],y=b[1]+dy*b[2];c.moveTo(x+r,y);c.arc(x,y,r,0,TAU);}}
function drawBlobs(c,B,f,pal,al){al=al||1;let y0=1e9,y1=-1e9;for(let i=0;i<B.length;i++){const b=B[i];if(b[1]-b[2]<y0)y0=b[1]-b[2];if(b[1]+b[2]>y1)y1=b[1]+b[2];}
  c.globalCompositeOperation='source-over';
  c.fillStyle=pal[0];c.globalAlpha=0.36*f*al;blobPath(c,B,0,0.18,1.02);c.fill();
  const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,pal[1]);g.addColorStop(1,pal[2]);c.fillStyle=g;c.globalAlpha=0.5*f*al;blobPath(c,B,0,0,0.92);c.fill();
  c.globalCompositeOperation='lighter';c.fillStyle=pal[3];c.globalAlpha=0.16*f;c.beginPath();
  for(let i=0;i<B.length;i++){const b=B[i];if(b[3])continue;const r=b[2]*0.6,x=b[0]-b[2]*0.16,y=b[1]-b[2]*0.26;c.moveTo(x+r,y);c.arc(x,y,r,0,TAU);}c.fill();
  c.strokeStyle=pal[4];c.lineWidth=1.3;c.globalAlpha=0.34*f;c.beginPath();
  for(let i=0;i<B.length;i++){const b=B[i];if(b[3])continue;const r=b[2]*0.91;c.moveTo(b[0]+Math.cos(Math.PI*1.15)*r,b[1]+Math.sin(Math.PI*1.15)*r);c.arc(b[0],b[1],r,Math.PI*1.15,Math.PI*1.8);}c.stroke();}
function puffBlobs(P,bx,by,W1,H1,S1,t){const B=[];for(let i=0;i<P.length;i++){const p=P[i];B.push([bx+p.u*W1+Math.sin(t*0.5+p.ph)*S1*0.05,by+p.v*H1+Math.sin(t*0.8+p.ph)*S1*0.05,p.s*S1*(1+0.04*Math.sin(t*1.1+p.ph*2)),p.v>-0.3?1:0]);}return B;}
const CLOUD_PAL=['#0c1324','#56698f','#1c2742','#a8c0ee','#dceaff'],CAP_PAL=['#121a2e','#6a7ea6','#2a3654','#c0d4f0','#eef6ff'];
/* 구름 안을 기어가는 번개 */
function crawl(c,x1,y1,x2,y2,a,col){if(!(a>0.02))return;const n=5,P=[[x1,y1]];for(let k=1;k<n;k++){const u=k/n;P.push([x1+(x2-x1)*u+rnd(-6,6),y1+(y2-y1)*u+rnd(-6,6)]);}P.push([x2,y2]);
  c.strokeStyle=col;c.globalAlpha=a*0.35;c.lineWidth=3.5;polyline(c,P);c.stroke();c.strokeStyle='#ffffff';c.globalAlpha=a;c.lineWidth=1.1;c.stroke();}

function drawStormGround(c,o,t){const f=Math.min(1,o.t/0.3)*(o.t>o.dur?clamp(1-(o.t-o.dur)/0.6,0,1):1);if(f<=0)return;const x=o.x,y=o.y,r=o.r,live=o.t<o.dur;
  c.globalCompositeOperation='source-over';const g=c.createRadialGradient(x,y,r*0.2,x,y,r);g.addColorStop(0,'rgba(6,10,22,0.2)');g.addColorStop(1,'rgba(6,10,22,0)');c.globalAlpha=f;c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';
  c.strokeStyle='#9fd8ff';c.lineWidth=1.3;c.globalAlpha=0.34*f;c.setLineDash([5,8]);c.lineDashOffset=-t*18;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();c.setLineDash([]);
  c.lineWidth=1;c.globalAlpha=0.12*f;c.beginPath();c.arc(x,y,r*0.96,0,TAU);c.stroke();
  /* 비 — 구름 밑면에서 땅(원 안)까지 */
  if(live||o.t<o.dur+0.3){const bd=cloudBody(o),n=o.mini?10:Math.round(r*0.22),top=bd[1]+r*0.2;c.strokeStyle='#bcd8ff';c.lineWidth=1;c.globalAlpha=0.24*f;c.beginPath();
    for(let i=0;i<n;i++){const u=h01(i,o.ph)*2-1,gy=y+(h01(i,o.ph+1)*2-1)*Math.sqrt(1-u*u)*r*0.92,gx=x+u*r*0.92,p=(t*1.7+h01(i,o.ph+2))%1,yy=top+(gy-top)*p,L=Math.min(16,Math.max(0,yy-top));
      if(gy<=top)continue;c.moveTo(gx-(gy-yy)*0.12,yy-L);c.lineTo(gx-(gy-yy)*0.12+L*0.12,yy);}c.stroke();}}
function drawStormCloud(c,o,t){const f=Math.min(1,o.t/0.35)*(o.t>o.dur?clamp(1-(o.t-o.dur)/0.6,0,1):1);if(f<=0)return;const r=o.r,bd=cloudBody(o),m=o.mini?0.9:1,bx=bd[0],by=bd[1]-(1-eOC(Math.min(1,o.t/0.4)))*20,
    q=Math.min(1,o.ch/(o.mini?5:22)),fl=0.7+0.3*Math.sin(t*23+o.ph)*Math.sin(t*7.3),B=puffBlobs(o.pf,bx,by,r*1.0*m,r*0.5*m,r*0.42*m,t);
  c.globalCompositeOperation='lighter';dg('#5f7fb8',bx,by+r*0.1,r*1.3,0.12*f);
  drawBlobs(c,B,f,CLOUD_PAL);
  /* 전하: 구름 속이 점점 밝아진다 */
  c.globalCompositeOperation='lighter';dg('#9fd8ff',bx,by+r*0.05,r*1.05,(0.08+0.32*q)*fl*f);dg('#e8f6ff',bx,by,r*0.5,0.12*q*fl*f);
  if(o.fl>0){dg('#ffffff',o.flx,o.fly-r*0.1,r*0.55,o.fl*2.6*f);dg('#9fd8ff',o.flx,o.fly,r*0.9,o.fl*1.6*f);}
  const slot=Math.floor(t*9+o.ph*3);if(h01(slot,o.ph)<0.18+0.45*q){const a=B[Math.floor(h01(slot,o.ph+3)*B.length)],b=B[Math.floor(h01(slot,o.ph+4)*B.length)];if(a!==b)crawl(c,a[0],a[1],b[0],b[1],(0.35+0.5*q)*f,'#9fd8ff');}
  /* 밑면: 전하가 쌓일수록 아래로 새어 나오는 빛 */
  for(let k=-2;k<=2;k++)dg('#9fd8ff',bx+k*r*0.38*m,by+r*0.32*m,r*0.38*m,(0.05+0.18*q)*fl*f);}
function drawStormMark(c,m,t){const K=CONFIG.SKILL.storm,p=clamp(m.t/m.dur,0,1),x=m.x,y=m.y,col=m.rod?'#ffe07a':'#bfe8ff',rr=K.hitR*(1.5-1.05*eOC(p));
  const top=y-150,g=c.createLinearGradient(0,top,0,y),rg=hexRgb(col);g.addColorStop(0,'rgba('+rg+',0)');g.addColorStop(1,'rgba('+rg+','+(0.15+0.45*p).toFixed(3)+')');
  c.globalAlpha=1;c.fillStyle=g;const w=2+5*p;c.fillRect(x-w/2,top,w,y-top);
  c.strokeStyle=col;c.lineWidth=1.4;c.globalAlpha=0.35+0.6*p;c.beginPath();c.arc(x,y,rr,0,TAU);c.stroke();
  c.beginPath();for(let k=0;k<4;k++){const a=k*Math.PI/2+t*3+m.ph;c.moveTo(x+Math.cos(a)*(rr+3),y+Math.sin(a)*(rr+3));c.lineTo(x+Math.cos(a)*(rr+9),y+Math.sin(a)*(rr+9));}c.stroke();
  if(m.rod){c.globalAlpha=0.5*p;c.beginPath();c.arc(x,y,rr+12,0,TAU);c.stroke();}
  dg(col,x,y,12+14*p,0.5+0.4*p);dg('#ffffff',x,y,4+5*p,0.6+0.4*p);}
function drawScorch(c,s){const p=s.t/s.dur,a=1-p;c.globalCompositeOperation='source-over';c.fillStyle='#04070e';c.globalAlpha=0.32*a;c.beginPath();c.ellipse(s.x,s.y,s.r*1.3,s.r*0.75,0,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';c.strokeStyle='#9fd8ff';c.lineWidth=1.1;c.globalAlpha=0.55*a*a;c.beginPath();for(const q of s.cr){c.moveTo(s.x,s.y);c.lineTo(s.x+Math.cos(q[0])*s.r*q[1],s.y+Math.sin(q[0])*s.r*q[1]*0.6);}c.stroke();
  dg('#9fd8ff',s.x,s.y,s.r*1.6,0.35*a*a);}
function drawSkyBolts(c){const bs=run.sbolts;if(!bs.length)return;c.globalCompositeOperation='lighter';c.lineJoin='round';c.lineCap='round';
  for(let i=0;i<bs.length;i++){const b=bs[i],p=b.t/b.dur,f=p<0.12?1:(1-p)*(Math.sin(b.t*95)>0?1:0.45);if(!b.pts)continue;
    c.strokeStyle=b.col;c.globalAlpha=0.15*f;c.lineWidth=11*b.w;strokePts(c,b.pts);c.globalAlpha=0.5*f;c.lineWidth=3.8*b.w;strokePts(c,b.pts);
    c.globalAlpha=0.4*f;c.lineWidth=1.6*b.w;for(const br of b.br)strokePts(c,br);
    c.strokeStyle='#ffffff';c.globalAlpha=f;c.lineWidth=1.5*b.w;strokePts(c,b.pts);
    dg(b.col,b.x2,b.y2,36*b.w,0.75*f);dg('#ffffff',b.x2,b.y2,12*b.w,0.95*f);dg(b.col,b.x1,b.y1,24*b.w,0.45*f);}
  c.lineJoin='miter';c.lineCap='butt';}

/* 회오리 (옆에서 본 깔때기): 바닥 그림자 · 빨려드는 바람 · 먼지 치마 · 깔때기 몸통 · 나선 바람띠 · 잔해 · 꼭대기 구름 */
function drawTornado(c,o,t){const f=tornFade(o);if(f<=0)return;if(o.sup){drawSupercell(c,o,t,f);return;}
  const R=o.r*tornGrow(o),Hh=R*1.9,x=o.x,y=o.y,N=16,spin=o.ev>=1?7.5:6.2,L=[],Rr=[];
  for(let k=0;k<N;k++){const u=k/(N-1);L.push([x+tornAx(o,u,t),y-u*Hh]);Rr.push(tornRw(R,u));}
  c.globalCompositeOperation='source-over';let g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,'rgba(6,10,22,0.34)');g.addColorStop(1,'rgba(6,10,22,0)');c.globalAlpha=f;c.fillStyle=g;c.beginPath();c.arc(x,y,R,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';
  c.strokeStyle='#cfe4ff';c.lineWidth=1.2;c.globalAlpha=0.3*f;c.setLineDash([3,9]);c.lineDashOffset=-t*60;c.beginPath();c.arc(x,y,R,0,TAU);c.stroke();c.setLineDash([]);
  /* 빨려드는 바람: 바깥에서 가운데로 감겨 드는 호 */
  c.lineWidth=1.3;for(let k=0;k<7;k++){const ph=(t*0.7+k/7)%1,rr=R*(0.95-0.75*ph),an=-t*2.4+k*0.9+ph*2.6;c.strokeStyle=k%2?'#ffffff':'#cfe0ff';c.globalAlpha=0.42*f*Math.sin(ph*Math.PI);c.beginPath();c.arc(x,y,rr,an,an+0.5+0.3*(1-ph));c.stroke();}
  /* 먼지 치마 (뒤쪽 절반) */
  const skirt=(front)=>{for(let k=0;k<4;k++){const rx=R*(0.26+0.13*k),ry=rx*0.3,yy=y-k*R*0.05;c.strokeStyle=k%2?'#b8c8de':'#dce8f6';c.lineWidth=(3.2-k*0.6);c.globalAlpha=(front?0.5:0.2)*f*(1-k*0.15);
    c.setLineDash([rx*0.55,rx*0.32]);c.lineDashOffset=-t*spin*rx*(1-k*0.1);c.beginPath();c.ellipse(x+tornAx(o,0.03*k,t),yy,rx,ry,0,front?0:Math.PI,front?Math.PI:TAU);c.stroke();}c.setLineDash([]);};
  skirt(false);
  /* 몸통: 아래는 밝고 위로 갈수록 어두운 반투명 깔때기 + 오른쪽 그늘 */
  g=c.createLinearGradient(0,y,0,y-Hh);g.addColorStop(0,'rgba(236,244,255,0.30)');g.addColorStop(0.55,'rgba(170,192,226,0.2)');g.addColorStop(1,'rgba(120,140,182,0.14)');
  c.fillStyle=g;c.globalAlpha=f;c.beginPath();for(let k=0;k<N;k++)c.lineTo(L[k][0]-Rr[k],L[k][1]);for(let k=N-1;k>=0;k--)c.lineTo(L[k][0]+Rr[k],L[k][1]);c.closePath();c.fill();
  c.globalCompositeOperation='source-over';c.fillStyle='#0c1426';c.globalAlpha=0.16*f;c.beginPath();for(let k=0;k<N;k++)c.lineTo(L[k][0]+Rr[k]*0.25,L[k][1]);for(let k=N-1;k>=0;k--)c.lineTo(L[k][0]+Rr[k],L[k][1]);c.closePath();c.fill();
  c.globalCompositeOperation='lighter';
  /* 나선 바람띠: 뒤쪽은 흐리게, 앞쪽은 밝게 */
  const NB=8,ST=24;c.lineCap='round';
  for(let pass=0;pass<2;pass++){for(let j=0;j<NB;j++){c.strokeStyle=j%3===0?'#ffffff':j%3===1?'#d8e8ff':'#a8c4ec';c.globalAlpha=(pass?0.55:0.16)*f;c.lineWidth=pass?(j%3===0?2:1.5):1.1;c.beginPath();let pen=false;
      for(let s=0;s<=ST;s++){const u=s/ST,kf=u*(N-1),k0=Math.min(N-2,Math.floor(kf)),fr=kf-k0,cx=L[k0][0]+(L[k0+1][0]-L[k0][0])*fr,cy=L[k0][1]+(L[k0+1][1]-L[k0][1])*fr,rw=Rr[k0]+(Rr[k0+1]-Rr[k0])*fr,
          an=t*spin+j*TAU/NB+u*4.2,sn=Math.sin(an),px=cx+Math.cos(an)*rw,py=cy+sn*rw*0.26;
        if((sn>0)===(pass===1)){if(pen)c.lineTo(px,py);else{c.moveTo(px,py);pen=true;}}else pen=false;}
      c.stroke();}
    if(!pass){c.strokeStyle='#e8f4ff';c.lineWidth=1;for(let k=2;k<N;k+=3){const rw=Rr[k];c.globalAlpha=0.14*f;c.setLineDash([rw*0.4,rw*0.25]);c.lineDashOffset=-t*spin*rw;c.beginPath();c.ellipse(L[k][0],L[k][1],rw,rw*0.26,0,0,Math.PI);c.stroke();}c.setLineDash([]);
      c.strokeStyle='#dcecff';c.globalAlpha=0.3*f;c.lineWidth=1.3;c.beginPath();for(let k=0;k<N;k++)c.lineTo(L[k][0]-Rr[k],L[k][1]);c.stroke();c.beginPath();for(let k=0;k<N;k++)c.lineTo(L[k][0]+Rr[k],L[k][1]);c.stroke();}}
  c.lineCap='butt';
  /* 잔해: 깔때기를 따라 돌며 올라가는 조각 */
  for(let i=0;i<14;i++){const u=(i*0.137+t*(0.2+0.05*(i%3)))%1,kf=u*(N-1),k0=Math.min(N-1,Math.floor(kf)),an=t*spin*1.1+i*2.39,sn=Math.sin(an),rw=Rr[k0]*1.1,px=L[k0][0]+Math.cos(an)*rw,py=L[k0][1]+sn*rw*0.26,s=1.4+(i%3)*0.8;
    c.fillStyle=i%4?'#e0ecff':'#9fb4d0';c.globalAlpha=(sn>0?0.9:0.3)*f*(1-u*0.5);c.fillRect(px-s,py-s*0.4,s*2,s*0.8);}
  skirt(true);
  dg('#e8f4ff',x,y,R*0.45,0.22*f);
  /* 꼭대기 구름 (IV부터 속에서 번개가 번쩍인다) */
  const tp=L[N-1],B=puffBlobs(o.pf,tp[0],tp[1]-R*0.08,R*1.05,R*0.26,R*0.47,t*1.6);c.globalCompositeOperation='lighter';dg('#8fa8d8',tp[0],tp[1]-R*0.05,R*1.25,0.1*f);drawBlobs(c,B,f,CAP_PAL,0.9);
  c.globalCompositeOperation='lighter';if(o.ev>=4){const fl=0.5+0.5*Math.sin(t*19+o.ph)*Math.sin(t*6.1);dg('#bfe4ff',tp[0],tp[1],R*0.75,(0.1+0.16*fl)*f);
    const slot=Math.floor(t*10+o.ph);if(h01(slot,o.ph)<0.35){const a=B[Math.floor(h01(slot,o.ph+1)*B.length)],b=B[Math.floor(h01(slot,o.ph+2)*B.length)];if(a!==b)crawl(c,a[0],a[1],b[0],b[1],0.7*f,'#bfe4ff');}}
  if(o.fl>0)dg('#ffffff',o.flx,o.fly,R*0.5,o.fl*2.4*f);}
/* 슈퍼셀 (위에서 본 거대한 소용돌이 구름): 그림자 · 비 · 나선 팔 · 구름 벽 · 눈 */
function drawSupercell(c,o,t,f){const R=o.r*(0.3+0.7*tornGrow(o)),x=o.x,y=o.y,rot=-t*0.9;
  c.globalCompositeOperation='source-over';let g=c.createRadialGradient(x,y,R*0.1,x,y,R*1.05);g.addColorStop(0,'rgba(6,10,22,0.3)');g.addColorStop(0.75,'rgba(6,10,22,0.18)');g.addColorStop(1,'rgba(6,10,22,0)');
  c.globalAlpha=f;c.fillStyle=g;c.beginPath();c.arc(x,y,R*1.05,0,TAU);c.fill();
  /* 비 */
  c.globalCompositeOperation='lighter';c.strokeStyle='#bcd8ff';c.lineWidth=1;c.globalAlpha=0.2*f;c.beginPath();
  for(let i=0;i<70;i++){const a=h01(i,o.ph)*TAU,d=Math.sqrt(h01(i,o.ph+1))*R,p=(t*1.8+h01(i,o.ph+2))%1,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d-30+p*40;c.moveTo(px-3,py-12);c.lineTo(px,py);}c.stroke();
  /* 나선 팔: 어두운 띠 위에 밝은 띠 */
  const NA=5,ST=26;
  for(let pass=0;pass<2;pass++){c.globalCompositeOperation=pass?'lighter':'source-over';c.fillStyle=pass?'#a8c0ea':'#18223c';
    for(let a=0;a<NA;a++){const P=[];for(let s=0;s<=ST;s++){const u=s/ST,rad=R*(0.13+0.92*u),an=rot+a*TAU/NA+u*3.0-(pass?0.1:0);P.push([x+Math.cos(an)*rad,y+Math.sin(an)*rad]);}
      c.globalAlpha=(pass?0.2:0.3)*f;ribbon(c,P,R*(pass?0.05:0.1),R*(pass?0.12:0.22));
      if(pass){c.strokeStyle='#e8f4ff';c.globalAlpha=0.3*f;c.lineWidth=1.2;polyline(c,P.slice(4));c.stroke();}}}
  /* 구름 벽: 가장자리를 도는 뭉게구름 */
  const B=[];for(let i=0;i<26;i++){const an=-t*0.35+i*TAU/26+Math.sin(i*1.7)*0.06,rr=R*(0.86+0.05*Math.sin(i*2.3+t*0.7)),s=R*(0.15+0.06*h01(i,o.ph));B.push([x+Math.cos(an)*rr,y+Math.sin(an)*rr,s,Math.sin(an)>0.2?1:0]);}
  drawBlobs(c,B,f,CLOUD_PAL,0.8);
  /* 눈: 가운데서 빠르게 도는 고리 */
  c.globalCompositeOperation='lighter';for(let k=0;k<4;k++){const rr=R*(0.05+0.045*k);c.strokeStyle=k%2?'#ffffff':'#cfe4ff';c.lineWidth=2-k*0.3;c.globalAlpha=(0.6-k*0.1)*f;c.setLineDash([rr*0.8,rr*0.5]);c.lineDashOffset=-t*(9-k)*rr;c.beginPath();c.arc(x,y,rr,0,TAU);c.stroke();}c.setLineDash([]);
  dg('#e8f4ff',x,y,R*0.22,0.4*f);dg('#9fc4ff',x,y,R*0.6,0.12*f);
  if(o.fl>0){dg('#ffffff',o.flx,o.fly,R*0.35,o.fl*2.2*f);dg('#9fd8ff',o.flx,o.fly,R*0.7,o.fl*1.2*f);}
  c.strokeStyle='#cfe4ff';c.lineWidth=1.4;c.globalAlpha=0.32*f;c.setLineDash([4,10]);c.lineDashOffset=-t*30;c.beginPath();c.arc(x,y,R,0,TAU);c.stroke();c.setLineDash([]);}
function drawHail(c){const hs=run.hail;if(!hs.length)return;c.globalCompositeOperation='lighter';c.lineCap='round';
  for(let i=0;i<hs.length;i++){const h=hs[i],p=h.t/h.dur,hx=h.x+h.ox*(1-p),hy=h.y-160*(1-p);c.strokeStyle='#dcefff';c.globalAlpha=0.5;c.lineWidth=1.6*h.s;c.beginPath();c.moveTo(hx-h.ox*0.15,hy-20);c.lineTo(hx,hy);c.stroke();
    c.fillStyle='#ffffff';c.globalAlpha=0.95;c.beginPath();c.moveTo(hx,hy-3.2*h.s);c.lineTo(hx+2.4*h.s,hy);c.lineTo(hx,hy+3.2*h.s);c.lineTo(hx-2.4*h.s,hy);c.closePath();c.fill();}c.lineCap='butt';}
function drawSkySkills(c){const t=run.clock;
  for(const s of run.scorch)drawScorch(c,s);
  for(const o of run.storms)drawStormGround(c,o,t);
  c.globalCompositeOperation='lighter';for(const m of run.smarks)drawStormMark(c,m,t);
  for(const o of run.tornados)drawTornado(c,o,t);
  for(const o of run.storms)drawStormCloud(c,o,t);
  drawSkyBolts(c);drawHail(c);
  c.globalCompositeOperation='lighter';c.globalAlpha=1;}
