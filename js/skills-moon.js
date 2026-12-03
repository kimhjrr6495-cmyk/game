'use strict';
/* ABYSS LANTERN — 달 스킬 — 초승달 칼날 · 달윤슬 · 월광 위성
   수치는 CONFIG.SKILL.crescent / glade / moth. 잠재우기는 일반 몬스터만 (보스·이벤트 몹은 피해만 받는다).
   치명타 확률·피해, 위상·원소 조화 배율은 moon.js의 훅(moonCritCh · moonCritMul …)이 critCh()·critMul()에 더한다. */

/* ---- 공용: 치명타 판정이 붙는 달 스킬 피해 (k: 치명타 확률 배수, xm: 치명타 피해 추가 배수, ex: 처치 훅에 넘길 정보) ---- */
const MC0={mc:1},MC1={crit:true,mc:1};
function moonHit(c,d,src,k,xm,ex){if(!c||c.dead)return null;
  const ch=Math.min(0.95,critCh()*(k||1)+(c.dewAt>run.clock?CONFIG.SKILL.glade.dewCrit:0)+(run.shK!==1&&run.syn.lucky?CONFIG.MOON.luckyCrit:0)),cr=Math.random()<ch,dd=cr?d*critMul()*(xm||1):d;
  const e=ex?Object.assign({crit:cr,mc:1},ex):(cr?MC1:MC0),kill=damage(c,dd,src,e);
  if(cr&&Math.random()<0.6*S.pmul)sparks(c.x,c.y,'#ffffff',4,220,0.25,1.4);
  return{kill:kill,crit:cr,d:dd};}
function moonBossHit(x,y,r,d,src,k,xm,ex){const h=bossHit(x,y,r);return h?moonHit(h===2?run.boss.lure:run.boss,d,src,k,xm,ex):null;}
function sleepMob(c,t){if(!canCC(c))return;c.stun=Math.max(c.stun||0,t);c.slpU=Math.max(c.slpU||0,run.clock+t+0.4);}
function lerpAng(a,b,k){const d=((b-a+Math.PI)%TAU+TAU)%TAU-Math.PI;return a+d*k;}
/* 네 갈래 반짝임 (가로가 길다 — 물 위의 윤슬) */
function drawGlint(c,x,y,L,a,rot){if(!(a>0.01)||!(L>0.5))return;a=Math.min(1,a);const w=Math.max(0.8,L*0.07);c.save();c.translate(x,y);if(rot)c.rotate(rot);c.globalAlpha=a;c.fillStyle='#ffffff';
  c.beginPath();c.moveTo(-L,0);c.lineTo(0,-w);c.lineTo(L,0);c.lineTo(0,w);c.closePath();c.fill();
  c.beginPath();c.moveTo(0,-L*0.55);c.lineTo(w*0.8,0);c.lineTo(0,L*0.55);c.lineTo(-w*0.8,0);c.closePath();c.fill();c.restore();dg('#ffffff',x,y,L*0.38,0.55*a);}

/* ================= 초승달 칼날 ================= */
/* 초승달 모양: 바깥 원(반지름 R)에서 오른쪽으로 비킨 안쪽 원을 뺀 모양 — 오목한 쪽이 +x */
const CRES_K=(function(){const d=0.5,ri=0.85,x=(1-ri*ri+d*d)/(2*d),y=Math.sqrt(1-x*x);return{d:d,ri:ri,ph:Math.atan2(y,x),ps:Math.atan2(y,x-d)};})();
function crescentPath(c,R){const K=CRES_K;c.beginPath();c.arc(0,0,R,K.ph,TAU-K.ph,false);c.arc(K.d*R,0,K.ri*R,-K.ps,K.ps,true);c.closePath();}
function mkBlade(x,y,a,ev,cast,o){const K=CONFIG.SKILL.crescent;
  return Object.assign({x:x,y:y,px:x,py:y,x0:x,y0:y,lx:x,ly:y,a:a,rng:K.range,st:'out',t:0,ev:ev,R:K.R*(ev>=4?K.big:1),hit:new Set(),loops:0,rot:rnd(TAU),sd:Math.random()<0.5?-1:1,vx:0,vy:0,hist:[],cast:cast,kid:false,mini:false,ringed:false,rr:0,tick:0,ta:0,dead:false},o);}
function castCrescent(s,x,y,aim){const K=CONFIG.SKILL.crescent,ev=s.evo;
  if(!aim&&run.shK===1&&s.key&&S.keys[s.key]){if(run.caim)castCrescent(run.caim.s,run.caim.x,run.caim.y,cresAimRes(run.caim));run.caim={s:s,key:s.key,x:x,y:y,t:0,a0:rnd(TAU)};moonSfx('blade');return;}
  const sp=aim?null:densest(1)[0],a=aim?aim.a:sp&&Math.hypot(sp.x-x,sp.y-y)>30?Math.atan2(sp.y-y,sp.x-x):rnd(TAU),n=ev>=1?2:1,cast={s:s,caught:false};
  const rg=aim?aim.rng:ev>=6&&sp?clamp(Math.hypot(sp.x-x,sp.y-y)*1.05+10,150,K.range):K.range;
  for(let i=0;i<n;i++){const b=mkBlade(x,y,a+(n>1?(i?1:-1)*K.spread:0),ev,cast,{rng:rg});if(n>1)b.sd=i?1:-1;run.blades.push(b);}
  moonSfx('blade');ring(x,y,6,52,0.3,'#e8eeff',1.8,{a:0.9});ring(x,y,34,8,0.25,'#ffffff',1,{a:0.6});glowFx(x,y,64,'#cfdcff',0.3,0.7);burst(x,y,'#e8f0ff',8,200,0.35,1.6);}
/* 화면에 남는 작은 초승달 (달 원소 조화 III) — 곧게 날아가며 꿰뚫는다 */
function moonMiniBlade(x,y){if(run.blades.length>=60)return;run.blades.push(mkBlade(x,y,rnd(TAU),0,{s:null,caught:true},{st:'mini',mini:true,R:CONFIG.SKILL.crescent.miniR}));}
function bladeHits(b,x1,y1,x2,y2){const K=CONFIG.SKILL.crescent,hw=b.mini?K.miniR:K.hw*(b.ev>=4?K.big:1)*(b.kid?0.85:1),d=skillDmg(b.mini?K.miniDmg:K.dmg),src=b.mini?'moonblade':'crescent',k=b.mini?1:K.critK,xm=b.ev>=4?K.critX4:1;
  segEach(x1,y1,x2,y2,hw,c=>{if(b.hit.has(c))return;b.hit.add(c);const r=moonHit(c,d,src,k,xm);
    if(r&&Math.random()<0.7*S.pmul){const a=Math.atan2(y2-y1,x2-x1);for(let q=0;q<3;q++){const an=a+rnd(-0.6,0.6),sp=rnd(80,230);part(c.x,c.y,Math.cos(an)*sp,Math.sin(an)*sp,0.3,r.crit?'#ffffff':'#cfdcff',r.crit?2:1.4,4,0,1);}}});
  if(bossUp()&&!b.hit.has(run.boss)){const h=segBoss(x1,y1,x2,y2,hw);if(h){b.hit.add(run.boss);moonHit(h,d,src,k,xm);}}}
function bladeTrail(b){if(b.ev<2||b.mini)return;const dx=b.x-b.lx,dy=b.y-b.ly;if(dx*dx+dy*dy<150)return;
  if(run.mtrails.length<280)run.mtrails.push({x1:b.lx,y1:b.ly,x2:b.x,y2:b.y,t:0,tk:rnd(0.25),dead:false});b.lx=b.x;b.ly=b.y;}
function bladeArrive(b){const K=CONFIG.SKILL.crescent;
  if(b.ev>=5&&b.loops<1&&!b.kid){b.loops++;b.st='out';b.t=0;b.x0=b.x;b.y0=b.y;b.a+=Math.PI;b.hit=new Set();b.sd=-b.sd;ring(b.x,b.y,8,44,0.25,'#e8eeff',1.4,{a:0.8});moonSfx('blade');return;}
  if(b.ev>=3&&!b.sh&&b.cast.s&&!b.cast.caught){b.st='catch';b.t=0;b.ta=run.clock;if(run.clickAt>=run.clock-K.catchPre)bladeCatch(b);return;}
  bladeEnd(b);}
function bladeEnd(b){b.dead=true;ring(S.mx,S.my,4,26,0.22,'#e8eeff',1.4,{a:0.8});burst(S.mx,S.my,'#dfe8ff',5,120,0.3,1.4);}
function bladeCatch(b){const K=CONFIG.SKILL.crescent,s=b.cast.s;b.cast.caught=true;b.dead=true;
  if(s.cd>0)s.cd=Math.max(0.001,s.cd-s.max*K.catchRefund);s.blink=0.4;
  moonSfx('catch');run.catchFx={x:S.mx,y:S.my,t:0};for(let i=0;i<3;i++)ring(S.mx,S.my,6,58+i*26,0.4,i%2?'#ffffff':'#cfdcff',2,{a:1,delay:i*0.05});
  burst(S.mx,S.my,'#ffffff',14,260,0.4,1.8);glowFx(S.mx,S.my,74,'#e8f0ff',0.35,1);}
function bladeRing(b,dt){const K=CONFIG.SKILL.crescent,Rr=K.ringR*eOC(Math.min(1,b.t/0.25));b.rr=Rr;b.tick-=dt;
  if(b.tick<=0){b.tick+=K.ringTick;const d=skillDmg(K.ringDmg);
    inCircle(b.x,b.y,Rr,c=>{const r=moonHit(c,d,'crescent',K.critK,K.critX4);if(r&&Math.random()<0.25*S.pmul)sparks(c.x,c.y,'#e8f0ff',2,160,0.2,1.2);});
    moonBossHit(b.x,b.y,Rr,d,'crescent',K.critK,K.critX4);}
  if(Math.random()<0.9*S.pmul){const an=rnd(TAU);part(b.x+Math.cos(an)*Rr,b.y+Math.sin(an)*Rr,-Math.sin(an)*170*b.sd,Math.cos(an)*170*b.sd,0.35,Math.random()<0.5?'#ffffff':'#cfdcff',1.5,3,0,1);}
  if(b.t>=K.ringT){b.dead=true;moonSfx('blade');ring(b.x,b.y,Rr,Rr*1.45,0.32,'#ffffff',2.2,{a:1});burst(b.x,b.y,'#e8f0ff',16,260,0.45,1.8);
    for(let k=0;k<K.splitN;k++){const an=b.t*7*b.sd+k*TAU/K.splitN,kb=mkBlade(b.x+Math.cos(an)*Rr,b.y+Math.sin(an)*Rr,an,b.ev,b.cast,{st:'back',kid:true,R:b.R*0.8,sd:k%2?1:-1});
      kb.vx=Math.cos(an)*540;kb.vy=Math.sin(an)*540;run.blades.push(kb);}}}
function updBlades(dt){const K=CONFIG.SKILL.crescent,bs=run.blades;
  for(let i=0;i<bs.length;i++){const b=bs[i];if(b.dead)continue;b.t+=dt;b.px=b.x;b.py=b.y;b.rot+=dt*(b.mini?22:17)*b.sd;
    if(b.st==='out'){const p=Math.min(1,b.t/K.outT),e=Math.sin(p*Math.PI/2),ca=Math.cos(b.a),sa=Math.sin(b.a),lat=Math.sin(p*Math.PI)*34*b.sd;
      b.x=b.x0+ca*b.rng*e-sa*lat;b.y=b.y0+sa*b.rng*e+ca*lat;
      if(p>=1){if(b.ev>=6&&!b.ringed&&!b.kid){b.st='ring';b.t=0;b.ringed=true;b.tick=0;moonSfx('big');ring(b.x,b.y,b.R,K.ringR*1.25,0.4,'#ffffff',2.4,{a:1});glowFx(b.x,b.y,K.ringR*1.7,'#dfe8ff',0.4,0.8);shake(0.1);}
        else{b.st='back';b.t=0;b.hit=new Set();b.vx=-ca*60;b.vy=-sa*60;}}}
    else if(b.st==='back'){const dx=S.mx-b.x,dy=S.my-b.y,d=Math.hypot(dx,dy)||1,sp=Math.min(K.retMax,160+b.t*K.retAcc),k=Math.min(1,K.turn*dt*(1+b.t*2));
      b.vx+=(dx/d*sp-b.vx)*k;b.vy+=(dy/d*sp-b.vy)*k;const step=Math.hypot(b.vx,b.vy)*dt;
      if(d<=Math.max(16,step)){b.x=S.mx;b.y=S.my;bladeArrive(b);}else{b.x+=b.vx*dt;b.y+=b.vy*dt;}}
    else if(b.st==='ring'){bladeRing(b,dt);continue;}
    else if(b.st==='catch'){b.x=S.mx;b.y=S.my;if(b.cast.caught)bladeEnd(b);else if(run.clickAt>=b.ta-K.catchPre)bladeCatch(b);else if(b.t>=K.catchWin)bladeEnd(b);continue;}
    else if(b.st==='mini'){const sp=760;b.x+=Math.cos(b.a)*sp*dt;b.y+=Math.sin(b.a)*sp*dt;if(b.t*sp>=K.miniRange)b.dead=true;}
    if(b.dead)continue;
    bladeHits(b,b.px,b.py,b.x,b.y);bladeTrail(b);b.hist.push(b.x,b.y,b.rot);if(b.hist.length>27)b.hist.splice(0,3);
    if(Math.random()<(b.mini?0.3:0.65)*S.pmul)part(b.x+rnd(-4,4),b.y+rnd(-4,4),rnd(-20,20),rnd(-20,20),rnd(0.3,0.55),Math.random()<0.5?'#ffffff':'#bcd0ff',rnd(1,1.8),3,0,1);}
  /* II 달빛 궤적: 조각마다 0.25초마다 (같은 몬스터는 0.25초에 한 번) */
  const tr=run.mtrails;for(let i=0;i<tr.length;i++){const s=tr[i];s.t+=dt;if(s.t>=K.trailT){s.dead=true;continue;}s.tk-=dt;if(s.tk>0)continue;s.tk+=K.trailTick;const d=skillDmg(K.trailDmg);
    segEach(s.x1,s.y1,s.x2,s.y2,K.trailHw,c=>{if(run.clock-(c.mtrAt||-9)<K.trailTick*0.9)return;c.mtrAt=run.clock;moonHit(c,d,'crescent',1,1);});
    if(bossUp()&&run.clock-(run.boss.mtrAt||-9)>=K.trailTick*0.9){const h=segBoss(s.x1,s.y1,s.x2,s.y2,K.trailHw);if(h){run.boss.mtrAt=run.clock;moonHit(h,d,'crescent',1,1);}}}}

/* ================= 달윤슬 ================= */
function gladeR(ev){const K=CONFIG.SKILL.glade;return K.r*(ev>=1?K.r1:1);}
function castGlade(s,x,y){const K=CONFIG.SKILL.glade,ev=s.evo,cast={ev:ev,stones:0};moonSfx('pool');
  if(ev>=6){run.glades.push({kind:'sea',x:x,y:y,t:0,dur:K.seaT,fired:0,ev:ev,cast:cast,seed:Math.floor(rnd(999)),dead:false});ring(x,y,20,K.seaR,0.7,'#cfe0ff',1.6,{a:0.7});glowFx(x,y,K.seaR*0.8,'#9fb8f0',0.5,0.5);return;}
  run.glades.push({kind:'pool',x:x,y:y,t:0,pool:ev>=1?K.pool1:K.pool,r:gladeR(ev),ev:ev,k:0,mul:1,cast:cast,seed:Math.floor(rnd(999)),fx:x,fy:y,tx:x,ty:y,dead:false});}
/* 반짝임: 반경 r 안에서 가운데일수록 세게 (dc 중심 ~ de 가장자리) */
function gladeBurst(x,y,r,dc,de,cast,o){const K=CONFIG.SKILL.glade,ex={gl:cast};o=o||{};
  inCircle(x,y,r,c=>{const f=clamp(Math.hypot(c.x-x,c.y-y)/r,0,1),res=moonHit(c,lerp(dc,de,f),'glade',1,1,ex);
    if(res&&o.refl&&cast.ev>=4&&!c.dead&&run.refls.length<140)run.refls.push({c:c,t:K.reflT,dur:K.reflT,d:res.crit?res.d:res.d*K.reflMul,crit:res.crit,dead:false});});
  if(bossUp()){const h=bossHit(x,y,r);if(h){const tg=h===2?run.boss.lure:run.boss,f=h===2?clamp(Math.hypot(tg.x-x,tg.y-y)/r,0,1):0.5;moonHit(tg,lerp(dc,de,f),'glade',1,1,ex);}}
  if(o.dew&&cast.ev>=2)run.dews.push({x:x,y:y,r:r*0.95,t:0,dur:K.dewT,seed:Math.floor(rnd(999)),dead:false});
  run.glades.push({kind:'flash',x:x,y:y,r:r,t:0,dur:o.small?0.38:o.big?0.8:0.52,small:!!o.small,big:!!o.big,dead:false});
  moonSfx(o.big?'big':'glint');glowFx(x,y,r*1.7,'#dfe8ff',o.big?0.5:0.32,o.small?0.6:1);ring(x,y,r*0.2,r*1.12,o.big?0.5:0.34,'#ffffff',o.small?1.4:2.2,{a:1});ring(x,y,r*0.6,r*1.5,0.5,'#9fb8f0',1,{a:0.5});
  const n=o.small?6:o.big?34:16;for(let k=0;k<n;k++){const sp=rnd(80,320)*(o.small?0.6:o.big?1.6:1);part(x+rnd(-r,r)*0.5,y+rnd(-r,r)*0.3,(Math.random()<0.5?-1:1)*sp,rnd(-30,30),rnd(0.3,0.65),Math.random()<0.6?'#ffffff':'#cfe0ff',rnd(1.2,2.2),3.5,0,1);}
  if(o.big){flash(0.14);shake(0.3);for(let i=0;i<3;i++)ring(x,y,r*0.3,r*(1.3+i*0.35),0.6,i%2?'#cfe0ff':'#ffffff',2,{a:0.9,delay:i*0.07});}else if(!o.small)shake(0.06);}
function gladeFlash(g){const K=CONFIG.SKILL.glade;gladeBurst(g.x,g.y,g.r*(g.k?0.9:1),skillDmg(K.dmgC)*g.mul,skillDmg(K.dmgE)*g.mul,g.cast,{dew:true,refl:true});g.k++;
  if(g.ev>=3&&g.k<K.skipN){let dx=S.mx-g.x,dy=S.my-g.y,d=Math.hypot(dx,dy),hop=0;if(d<12){const a=rnd(TAU);dx=Math.cos(a);dy=Math.sin(a);d=1;hop=85;}else hop=Math.max(Math.min(d,85),d*K.skipStep);
    g.kind='hop';g.t=0;g.fx=g.x;g.fy=g.y;g.tx=g.x+dx/d*hop;g.ty=g.y+dy/d*hop;g.mul=K.skipMul;}
  else{g.kind='fade';g.t=0;}}
/* 월장석 (V): 달윤슬로 처치한 자리에서 작은 윤슬 (moon.js의 moonKill이 부른다) */
function gladeStone(x,y,cast){const K=CONFIG.SKILL.glade;if(cast.stones>=K.stoneMax)return;cast.stones++;
  part(x,y,0,0,0.14,'#dff0ff',5,0,0);schedule(0.12,()=>gladeBurst(x,y,K.stoneR,skillDmg(K.stoneDmg),skillDmg(K.stoneDmg),cast,{small:true}));}
function seaGlint(g){const K=CONFIG.SKILL.glade;let p=null;
  if(bossUp()&&Math.random()<0.25){const l=run.boss.lure;if(Math.hypot(l.x-g.x,l.y-g.y)<K.seaR)p={x:l.x,y:l.y};}
  if(!p){const pool=[];inCircle(g.x,g.y,K.seaR,c=>{if(pool.length<40&&!c.dead)pool.push(c);});if(pool.length){const c=pick(pool);p={x:c.x,y:c.y};}}
  if(!p){const a=rnd(TAU),d=Math.sqrt(Math.random())*K.seaR*0.9;p={x:g.x+Math.cos(a)*d,y:g.y+Math.sin(a)*d};}
  const d=skillDmg(K.seaDmg);gladeBurst(p.x,p.y,52,d,d*0.8,g.cast,{small:true});}
function updGlades(dt){const K=CONFIG.SKILL.glade,gs=run.glades;
  for(let i=0;i<gs.length;i++){const g=gs[i];if(g.dead)continue;g.t+=dt;
    if(g.kind==='pool'){const k=Math.min(1,K.follow*dt);g.x+=(S.mx-g.x)*k;g.y+=(S.my-g.y)*k;
      if(Math.random()<0.6*S.pmul){const an=rnd(TAU),rr=g.r*rnd(0.9,1.4);part(g.x+Math.cos(an)*rr,g.y+Math.sin(an)*rr,-Math.cos(an)*rr*1.6,-Math.sin(an)*rr*1.6,0.5,Math.random()<0.5?'#cfe0ff':'#ffffff',1.3,1,0,1);}
      if(g.t>=g.pool)gladeFlash(g);}
    else if(g.kind==='hop'){const p=Math.min(1,g.t/K.skipGap);g.x=lerp(g.fx,g.tx,p);g.y=lerp(g.fy,g.ty,p);if(p>=1)gladeFlash(g);}
    else if(g.kind==='fade'){if(g.t>=0.6)g.dead=true;}
    else if(g.kind==='flash'){if(g.t>=g.dur)g.dead=true;}
    else if(g.kind==='sea'){const k=Math.min(1,dt*1.8);g.x+=(S.mx-g.x)*k;g.y+=(S.my-g.y)*k;const step=g.dur/(K.seaN+1);
      while(g.fired<K.seaN&&g.t>=step*(g.fired+1)){g.fired++;seaGlint(g);}
      if(g.t>=g.dur){g.dead=true;gladeBurst(g.x,g.y,K.seaEndR,skillDmg(K.seaEndDmg),skillDmg(K.seaEndDmg)*0.5,g.cast,{big:true,dew:true});}}}
  const dw=run.dews;for(let i=0;i<dw.length;i++){const d=dw[i];d.t+=dt;if(d.t>=d.dur){d.dead=true;continue;}const until=run.clock+0.15;inCircle(d.x,d.y,d.r,c=>{c.dewAt=until;});}
  const rf=run.refls;for(let i=0;i<rf.length;i++){const r=rf[i];r.t-=dt;if(r.c.dead){r.dead=true;continue;}
    if(r.t<=0){r.dead=true;const c=r.c;damage(c,r.d,'glade',r.crit?{crit:true}:null);drawPop(c);}}}
function drawPop(c){part(c.x,c.y+c.r*1.3,0,0,0.12,'#ffffff',4,0,0);sparks(c.x,c.y+c.r,'#e8f0ff',4,180,0.25,1.2);ring(c.x,c.y+c.r*1.3,2,c.r*1.6,0.25,'#cfe0ff',1.2,{a:0.8});}

/* ================= 월광 위성 (내부 id: moth) ================= */
function castMoth(s,x,y){const K=CONFIG.SKILL.moth,ev=s.evo,n=ev>=4?K.n4:K.n,cast={ev:ev,dust:0,sw:K.swarmT*0.6,swarm:null};moonSfx('moth');
  for(let i=0;i<n;i++){const a=i*TAU/n+rnd(-0.2,0.2),d=rnd(170,260);run.moths.push({kind:'moth',x:x+Math.cos(a)*d,y:y+Math.sin(a)*d-50,lx:0,ly:0,t:0,dur:K.dur,i:i,n:n,cd:K.iv*(0.35+0.65*i/n),st:'orbit',tx:0,ty:0,sx:0,sy:0,ox:0,oy:0,dt0:0,tg:null,ph:rnd(TAU),fl:rnd(TAU),ang:rnd(TAU),lt:0,cast:cast,dead:false});}
  if(ev>=6){run.moths.push({kind:'big',x:x,y:y-H*0.7,t:0,dur:K.bigT,flap:1,lt:0,ph:rnd(TAU),cast:cast,grain:false,dead:false});moonSfx('big');}
  for(let i=0;i<12;i++)part(x+rnd(-30,30),y+rnd(-20,20),rnd(-60,60),rnd(-80,-20),rnd(0.5,0.9),Math.random()<0.5?'#cfe0ff':'#f4f8ff',rnd(1.2,2),2,0,1);}
/* 등불 근처(reach) 안에서 위성과 가장 가까운 몬스터 (멈춘 몬스터는 뒤로) */
function mothTarget(m){const K=CONFIG.SKILL.moth,R2=K.reach*K.reach,cs=run.creatures;let best=null,bd=1e18;
  for(let i=0;i<cs.length;i++){const c=cs[i];if(c.dead||!onScreen(c))continue;const lx=c.x-S.mx,ly=c.y-S.my;if(lx*lx+ly*ly>R2)continue;const dx=c.x-m.x,dy=c.y-m.y,d=dx*dx+dy*dy+(c.slpU>run.clock+0.2?60000:0);if(d<bd){bd=d;best=c;}}
  if(bossUp()){const l=run.boss.lure,lx=l.x-S.mx,ly=l.y-S.my;if(lx*lx+ly*ly<=R2){const dx=l.x-m.x,dy=l.y-m.y;if(dx*dx+dy*dy<bd)best=l;}}return best;}
function mothDust(x,y,cs,big){const K=CONFIG.SKILL.moth,r=K.r*(cs.ev>=1?K.r1:1)*(big?1.3:1),d=skillDmg(big?K.swarmDmg:K.dmg);
  inCircle(x,y,r,c=>{moonHit(c,d,'moth',1,1);sleepMob(c,K.sleep);});moonBossHit(x,y,r,d,'moth',1,1);
  if(run.mdust.length<40)run.mdust.push({x:x,y:y,r:r,t:0,dur:big?1:0.75,seed:Math.floor(rnd(999)),big:!!big,dead:false});
  moonSfx('dust');const n=big?24:10;for(let k=0;k<n;k++){const a=rnd(TAU),s=rnd(20,100)*(big?1.4:1);part(x+Math.cos(a)*r*0.3,y+Math.sin(a)*r*0.3,Math.cos(a)*s,Math.sin(a)*s*0.6+10,rnd(0.6,1.1),pick(['#e6f0ff','#ffffff','#bcd0ff','#dff8ff']),rnd(1,1.8),1.2,30,1);}
  if(cs.ev>=2){cs.dust++;if(cs.dust%K.grainN===0)dropGrain(x,y,K.grainHeal+(cs.ev>=5?K.buffHeal:0),false,cs.ev>=5);}}
function dropGrain(x,y,heal,big,buff){if(run.mgrains.length>=30)return;run.mgrains.push({x:x,y:y,vx:rnd(-30,30),vy:-rnd(60,110),t:0,life:CONFIG.SKILL.moth.grainLife,heal:heal,big:big,buff:!!buff,ph:rnd(TAU),dead:false});
  ring(x,y,3,big?40:18,0.3,'#e6f0ff',1.2,{a:0.9});}
function bigFlap(m){const K=CONFIG.SKILL.moth,d=skillDmg(K.flapDmg),cs=run.creatures;
  for(let i=0;i<cs.length;i++){const c=cs[i];if(c.dead||!onScreen(c))continue;moonHit(c,d,'moth',1,1);if(!c.dead&&canCC(c))sleepMob(c,K.flapSleep);}
  if(bossUp())moonHit(run.boss.lure,d,'moth',1,1);
  moonSfx('flap');flash(0.035);shake(0.12);const D=Math.hypot(W,H);ring(m.x,m.y,40,D,1.1,'#cfe0ff',3,{a:0.45});ring(m.x,m.y,30,D*0.8,0.9,'#ffffff',1.4,{a:0.35,delay:0.05});
  for(let k=0;k<30;k++){const a=rnd(TAU),s=rnd(120,420);part(m.x+Math.cos(a)*60,m.y+Math.sin(a)*30,Math.cos(a)*s,Math.sin(a)*s*0.6,rnd(0.7,1.3),pick(['#dfe8ff','#ffffff','#bcd0ff']),rnd(1.2,2.4),1.4,40,1);}}
function updBigMoth(m,dt){const K=CONFIG.SKILL.moth,end=m.t>=m.dur;
  if(!end){const k=Math.min(1,dt*(m.t<1?1.6:2.2));m.x+=(S.mx-m.x)*k;m.y+=(S.my-96-m.y)*k;}
  else{m.lt+=dt;m.y-=dt*(120+m.lt*320);if(!m.grain){m.grain=true;dropGrain(m.x,m.y+30,K.bigHeal,true,m.cast.ev>=5);}if(m.lt>=1.1)m.dead=true;}
  if(!end&&m.t>0.9){m.flap-=dt;if(m.flap<=0){m.flap+=K.flapT;bigFlap(m);}}
  if(Math.random()<0.9*S.pmul){const sx=Math.random()<0.5?-1:1;part(m.x+sx*rnd(30,95),m.y+rnd(-14,14),rnd(-15,15),rnd(20,60),rnd(0.8,1.4),pick(['#dfe8ff','#ffffff','#bcd0ff']),rnd(1,2),1,30,1);}}
function updMoths(dt){const K=CONFIG.SKILL.moth,ms=run.moths,t=run.clock;
  for(let i=0;i<ms.length;i++){const m=ms[i];if(m.dead)continue;m.t+=dt;
    if(m.kind==='big'){updBigMoth(m,dt);continue;}
    const cs=m.cast;
    if(m.t>=m.dur&&m.st!=='leave'){m.st='leave';m.lt=0;m.vx=rnd(-60,60);m.vy=-rnd(120,200);}
    if(m.st==='leave'){m.lt+=dt;m.x+=m.vx*dt;m.y+=m.vy*dt;m.vy-=60*dt;if(m.lt>=0.8)m.dead=true;}
    else if(m.st==='orbit'){const a=t*1.35+m.i*TAU/m.n,rr=K.orbit*(1+0.15*Math.sin(t*2.3+m.ph)),tx=S.mx+Math.cos(a)*rr,ty=S.my+Math.sin(a)*rr*0.7-10+Math.sin(t*7+m.ph)*4,k=Math.min(1,dt*5);
      m.x+=(tx-m.x)*k;m.y+=(ty-m.y)*k;m.cd-=dt;
      if(m.cd<=0){const tg=mothTarget(m);if(tg){m.st='dart';m.tg=tg;m.tx=tg.x;m.ty=tg.y;m.sx=m.x;m.sy=m.y;m.dt0=0;}else m.cd=0.2;}}
    else if(m.st==='dart'||m.st==='swarm'){m.dt0+=dt;if(m.st==='dart'&&m.tg&&!m.tg.dead){m.tx=m.tg.x;m.ty=m.tg.y;}
      const tx=m.tx+m.ox,ty=m.ty+m.oy,T=Math.max(0.14,Math.hypot(tx-m.sx,ty-m.sy)/560),p=Math.min(1,m.dt0/T),e=p*p*(3-2*p),side=m.i%2?1:-1;
      m.x=lerp(m.sx,tx,e)+Math.sin(p*Math.PI)*18*side;m.y=lerp(m.sy,ty,e)-Math.sin(p*Math.PI)*26;
      if(p>=1){if(m.st==='dart'){mothDust(m.tx,m.ty,cs,false);m.cd=K.iv;}else{const sw=cs.swarm;if(sw&&!sw.hit){sw.hit=true;mothDust(sw.x,sw.y,cs,true);}m.cd=K.iv*0.5;}
        m.st='orbit';m.ox=0;m.oy=0;}}
    if(Math.random()<0.35*S.pmul)part(m.x+rnd(-5,5),m.y+rnd(-3,3),rnd(-12,12),rnd(10,40),rnd(0.5,0.9),Math.random()<0.6?'#dfe8ff':'#9fefff',rnd(0.8,1.5),1.5,25,1);
    const vx=m.x-m.lx,vy=m.y-m.ly;if(vx*vx+vy*vy>0.3)m.ang=lerpAng(m.ang,Math.atan2(vy,vx)+Math.PI/2,Math.min(1,dt*9));m.lx=m.x;m.ly=m.y;
    /* III 불빛을 따라: 2초마다 함께 가장 빽빽한 무리로 */
    if(m.i===0&&cs.ev>=3&&m.st!=='leave'){cs.sw-=dt;if(cs.sw<=0){cs.sw=K.swarmT;const sp=densest(1)[0];if(sp){cs.swarm={x:sp.x,y:sp.y,hit:false};
      for(const o of ms)if(o.cast===cs&&o.kind==='moth'&&o.st!=='leave'){o.st='swarm';o.sx=o.x;o.sy=o.y;o.tx=sp.x;o.ty=sp.y;o.ox=rnd(-26,26);o.oy=rnd(-20,20);o.dt0=0;}}}}}
  const md=run.mdust;for(let i=0;i<md.length;i++){const d=md[i];d.t+=dt;if(d.t>=d.dur)d.dead=true;}
  const gr=run.mgrains;for(let i=0;i<gr.length;i++){const g=gr[i];g.t+=dt;if(g.t>=g.life){g.dead=true;ring(g.x,g.y,2,14,0.3,'#cfe0ff',1,{a:0.5});continue;}
    g.vx*=Math.exp(-3*dt);g.vy=g.vy*Math.exp(-2.4*dt)+18*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;
    const dx=S.mx-g.x,dy=S.my-g.y,d=Math.hypot(dx,dy);if(d<90&&d>1){const pull=(1-d/90)*420*dt;g.x+=dx/d*pull;g.y+=dy/d*pull;}
    if(d<K.grainR*(g.big?1.5:1)&&!run.title&&run.dying<0){g.dead=true;run.lantern=Math.min(run.lanternMax,run.lantern+g.heal);if(g.buff)run.mothBuff=K.buffT;
      moonSfx('bell');ring(S.mx,S.my,6,g.big?90:44,0.4,'#e6f0ff',2,{a:1});burst(S.mx,S.my,'#dfe8ff',g.big?18:8,180,0.45,1.8,-30);if(g.big)glowFx(S.mx,S.my,90,'#dfe8ff',0.5,0.8);}}}

/* ================= 그림 ================= */
function drawBlade(c,x,y,R,rot,a,sh){c.save();c.translate(x,y);c.rotate(rot);
  const g=c.createLinearGradient(-R,0,R*0.55,0);g.addColorStop(0,sh?'#e8e0ff':'#ffffff');g.addColorStop(0.45,sh?'#b8a8f0':'#eef3ff');g.addColorStop(1,sh?'#6a58b8':'#a2b8e8');
  c.globalAlpha=a;c.fillStyle=g;crescentPath(c,R);c.fill();
  c.strokeStyle='#ffffff';c.lineWidth=1.1;c.globalAlpha=a*0.9;c.beginPath();c.arc(0,0,R,CRES_K.ph,TAU-CRES_K.ph,false);c.stroke();c.restore();}
function drawMoonRing(c,b,t){const K=CONFIG.SKILL.crescent,R=b.rr||b.R,x=b.x,y=b.y,fa=b.t>K.ringT-0.25?0.4+0.6*Math.max(0,(K.ringT-b.t)/0.25):1;
  c.globalCompositeOperation='lighter';dg('#bcd0ff',x,y,R*2.3,0.34*fa);
  const rg=c.createRadialGradient(x,y,R*0.55,x,y,R*2.1);rg.addColorStop(0,'rgba(236,242,255,0.2)');rg.addColorStop(1,'rgba(236,242,255,0)');c.fillStyle=rg;
  for(let k=0;k<12;k++){const an=t*0.4*b.sd+k*TAU/12,wd=(k%2?0.022:0.04)*(1+0.3*Math.sin(t*3+k));c.globalAlpha=fa*(k%2?0.6:1);c.beginPath();c.moveTo(x,y);c.arc(x,y,R*(k%2?1.7:2.1),an-wd,an+wd);c.closePath();c.fill();}
  const g=c.createRadialGradient(x-R*0.25,y-R*0.25,R*0.1,x,y,R);g.addColorStop(0,'rgba(240,244,255,0.3)');g.addColorStop(0.7,'rgba(200,214,248,0.14)');g.addColorStop(1,'rgba(160,180,232,0.04)');
  c.globalAlpha=fa;c.fillStyle=g;c.beginPath();c.arc(x,y,R,0,TAU);c.fill();
  c.globalCompositeOperation='source-over';c.fillStyle='#6f7fae';for(let k=0;k<6;k++){const an=h01(k,7)*TAU,d=R*0.62*Math.sqrt(h01(k,8)),cr=R*(0.07+0.1*h01(k,9));c.globalAlpha=0.16*fa;c.beginPath();c.arc(x+Math.cos(an)*d,y+Math.sin(an)*d,cr,0,TAU);c.fill();}
  c.globalCompositeOperation='lighter';c.strokeStyle='#cfdcff';c.lineWidth=10;c.globalAlpha=0.2*fa;c.beginPath();c.arc(x,y,R,0,TAU);c.stroke();
  c.strokeStyle='#ffffff';c.lineWidth=2.4;c.globalAlpha=0.9*fa;c.beginPath();c.arc(x,y,R,0,TAU);c.stroke();
  for(let k=0;k<6;k++){const an=b.t*7*b.sd+k*TAU/6,bx=x+Math.cos(an)*R,by=y+Math.sin(an)*R;
    c.globalCompositeOperation='lighter';c.strokeStyle='#e8f0ff';c.lineWidth=5;c.globalAlpha=0.28*fa;c.beginPath();c.arc(x,y,R,an-0.55*b.sd,an,b.sd<0);c.stroke();dg('#dfe8ff',bx,by,24,0.3*fa);
    c.globalCompositeOperation='source-over';drawBlade(c,bx,by,13,an+(b.sd>0?Math.PI:0),fa);}
  c.globalCompositeOperation='lighter';}
function drawBlades(c){const bs=run.blades,tr=run.mtrails,t=run.clock,K=CONFIG.SKILL.crescent;
  if(tr.length){c.globalCompositeOperation='lighter';c.lineCap='butt';
    for(let i=0;i<tr.length;i++){const s=tr[i],p=s.t/K.trailT,a=(1-p)*(p<0.08?p/0.08:1);
      c.strokeStyle='#8fa8ec';c.globalAlpha=0.26*a;c.lineWidth=12*(1-0.5*p);c.beginPath();c.moveTo(s.x1,s.y1);c.lineTo(s.x2,s.y2);c.stroke();
      c.strokeStyle='#f0f4ff';c.globalAlpha=0.5*a;c.lineWidth=2;c.beginPath();c.moveTo(s.x1,s.y1);c.lineTo(s.x2,s.y2);c.stroke();
      const q=h01(i,(s.x1|0)+(s.y1|0));if(q<0.35){const gx=lerp(s.x1,s.x2,q*2.8),gy=lerp(s.y1,s.y2,q*2.8),tw=Math.pow(Math.max(0,Math.sin(t*9+i*1.7)),6);if(tw>0.05)drawGlint(c,gx,gy,7,a*tw,0);}}
    c.lineCap='butt';}
  for(let i=0;i<bs.length;i++){const b=bs[i];if(b.dead)continue;
    if(b.st==='ring'){drawMoonRing(c,b,t);continue;}
    const cp=b.st==='catch'?b.t/K.catchWin:0,fa=1-cp*0.7,R=b.R*(1-0.35*cp);
    c.globalCompositeOperation='lighter';dg(b.sh?'#8a78d8':'#bcd0ff',b.x,b.y,R*3.4,0.42*fa);dg('#ffffff',b.x,b.y,R*1.3,0.32*fa);
    c.globalAlpha=0.15*fa;c.strokeStyle='#dfe8ff';c.lineWidth=R*0.34;c.beginPath();c.arc(b.x,b.y,R*0.8,0,TAU);c.stroke();
    const h=b.hist,m=h.length/3;
    if(m>2){const Lp=[],Rp=[];for(let j=0;j<m;j++){const k=j*3,k0=Math.max(0,j-1)*3,k2=Math.min(m-1,j+1)*3,dx=h[k2]-h[k0],dy=h[k2+1]-h[k0+1],l=Math.hypot(dx,dy)||1,w=R*0.72*Math.pow((j+1)/m,1.3);
        Lp.push(h[k]-dy/l*w,h[k+1]+dx/l*w);Rp.push(h[k]+dy/l*w,h[k+1]-dx/l*w);}
      for(let pass=0;pass<2;pass++){const sc=pass?1:1.9;c.fillStyle=pass?(b.sh?'#a898e8':'#b8ccff'):(b.sh?'#6a58b8':'#7f9ae0');c.globalAlpha=(pass?0.26:0.1)*fa;c.beginPath();
        for(let j=0;j<m;j++){const k=j*3,x=lerp(h[k],Lp[j*2],sc),y=lerp(h[k+1],Lp[j*2+1],sc);j?c.lineTo(x,y):c.moveTo(x,y);}
        for(let j=m-1;j>=0;j--){const k=j*3;c.lineTo(lerp(h[k],Rp[j*2],sc),lerp(h[k+1],Rp[j*2+1],sc));}c.closePath();c.fill();}
      c.strokeStyle='#ffffff';c.globalAlpha=0.5*fa;c.lineWidth=1.4;c.beginPath();for(let j=Math.floor(m/3);j<m;j++){const k=j*3;j>Math.floor(m/3)?c.lineTo(h[k],h[k+1]):c.moveTo(h[k],h[k+1]);}c.stroke();}
    for(let k=Math.max(0,h.length-6);k+2<h.length;k+=3){const q=(k/3+1)/(m+1);c.globalAlpha=0.1*q*fa;c.save();c.translate(h[k],h[k+1]);c.rotate(h[k+2]);c.fillStyle='#dfe8ff';crescentPath(c,R*(0.85+0.15*q));c.fill();c.restore();}
    c.globalCompositeOperation='source-over';drawBlade(c,b.x,b.y,R,b.rot,fa,b.sh);
    if(b.st==='catch'){c.globalCompositeOperation='lighter';c.strokeStyle='#ffffff';c.lineWidth=1.6;c.globalAlpha=0.85*(1-cp);c.beginPath();c.arc(S.mx,S.my,14+36*(1-cp),0,TAU);c.stroke();
      c.globalAlpha=0.4*(1-cp);c.setLineDash([3,5]);c.beginPath();c.arc(S.mx,S.my,50,0,TAU);c.stroke();c.setLineDash([]);}}
  const cf=run.catchFx;if(cf){const p=cf.t/0.45;c.globalCompositeOperation='lighter';drawGlint(c,cf.x,cf.y,70*eOC(Math.min(1,p*3)),1-p,0);drawGlint(c,cf.x,cf.y,34*(1-p*0.5),(1-p)*0.8,Math.PI/4);}
  c.globalCompositeOperation='lighter';c.globalAlpha=1;}
function drawPool(c,g,t,p,fade){const x=g.x,y=g.y,r=g.r,a=fade?p:Math.min(1,0.25+p*1.4),sd=g.seed;c.globalCompositeOperation='lighter';
  const gr=c.createRadialGradient(x,y,0,x,y,r*1.15);gr.addColorStop(0,'rgba(205,220,255,'+(0.2*a).toFixed(3)+')');gr.addColorStop(0.6,'rgba(130,160,235,'+(0.12*a).toFixed(3)+')');gr.addColorStop(1,'rgba(100,130,220,0)');
  c.globalAlpha=1;c.fillStyle=gr;c.beginPath();c.arc(x,y,r*1.15,0,TAU);c.fill();
  c.strokeStyle='#cfe0ff';c.lineWidth=1;for(let k=0;k<3;k++){const q=fade?(k/3+t*0.8)%1:1-((t*1.5+k/3)%1),rr=r*(0.14+0.92*q);c.globalAlpha=a*0.32*Math.sin(q*Math.PI);c.beginPath();
    for(let i=0;i<=40;i++){const an=i/40*TAU,R2=rr*(1+0.03*Math.sin(an*5+t*2.4+k*2));i?c.lineTo(x+Math.cos(an)*R2,y+Math.sin(an)*R2):c.moveTo(x+Math.cos(an)*R2,y+Math.sin(an)*R2);}c.stroke();}
  if(!fade){c.strokeStyle='#9fb8f0';c.lineWidth=7;c.globalAlpha=0.1*a;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();c.lineWidth=1;c.strokeStyle='#e8f0ff';c.globalAlpha=0.28*a*(0.6+0.4*Math.sin(t*4));c.stroke();}
  c.fillStyle='#ffffff';for(let k=0;k<36;k++){const vy=(h01(k,sd+1)*2-1)*0.92,half=Math.sqrt(1-vy*vy),band=k<24?0.32:0.95,ux=(h01(k,sd)*2-1)*band*half,gx=x+ux*r,gy=y+vy*r+Math.sin(t*1.7+k)*1.2,
      L=(3+10*h01(k,sd+5))*(1-Math.abs(ux)*0.5),tw=Math.pow(Math.max(0,Math.sin(t*(4.5+4*h01(k,sd+7))+k*1.9)),3)*(0.3+0.7*p);if(tw<0.03)continue;c.globalAlpha=a*tw;c.fillRect(gx-L/2,gy-0.6,L,1.2);}
  const mr=3+5*p+Math.sin(t*6)*0.5;dg('#ffffff',x,y,mr*4.5,0.42*a);c.globalAlpha=0.85*a;c.fillStyle='#f4f8ff';c.beginPath();c.ellipse(x+Math.sin(t*3)*1.2,y,mr*0.8,mr*1.35,0,0,TAU);c.fill();
  if(!fade&&p>0.75)drawGlint(c,x,y,r*0.75*(p-0.75)*4,(p-0.75)*3.2,0);}
function drawHop(c,g,t){const K=CONFIG.SKILL.glade,p=Math.min(1,g.t/K.skipGap),x=g.x,y=g.y-Math.sin(p*Math.PI)*34;c.globalCompositeOperation='lighter';
  c.strokeStyle='#e8f0ff';c.lineWidth=1;c.globalAlpha=0.35;c.setLineDash([2,5]);c.beginPath();for(let k=0;k<=12;k++){const q=k/12,xx=lerp(g.fx,g.tx,q),yy=lerp(g.fy,g.ty,q)-Math.sin(q*Math.PI)*34;k?c.lineTo(xx,yy):c.moveTo(xx,yy);}c.stroke();c.setLineDash([]);
  dg('#ffffff',x,y,16,0.6);c.globalAlpha=1;c.fillStyle='#ffffff';c.beginPath();c.arc(x,y,3,0,TAU);c.fill();
  const rr=g.r*0.9*(0.3+0.7*p);c.strokeStyle='#cfe0ff';c.globalAlpha=0.5*p;c.lineWidth=1.2;c.beginPath();c.arc(g.tx,g.ty,rr,0,TAU);c.stroke();dg('#9fb8f0',g.tx,g.ty,rr,0.18*p);}
function drawGladeFlash(c,g){const p=g.t/g.dur,a=1-p,r=g.r;c.globalCompositeOperation='lighter';dg('#e8f0ff',g.x,g.y,r*(1.2+0.6*p),(g.big?0.8:0.6)*a);
  drawGlint(c,g.x,g.y,r*(g.small?1.4:g.big?2.8:2.4)*(0.5+0.5*eOC(Math.min(1,p*4))),a,0);drawGlint(c,g.x,g.y,r*0.7*(1-p*0.5),a*0.7,Math.PI/4);
  c.strokeStyle='#ffffff';c.lineWidth=2*a;c.globalAlpha=0.8*a;c.beginPath();c.arc(g.x,g.y,r*(0.3+0.9*eOC(p)),0,TAU);c.stroke();
  if(!g.small){c.fillStyle='#ffffff';for(let k=0;k<10;k++){const an=h01(k,(g.x|0))*TAU,d=r*(0.3+0.9*eOC(p))*(0.6+0.4*h01(k,4)),L=6+8*h01(k,5);c.globalAlpha=a*0.8;c.fillRect(g.x+Math.cos(an)*d-L/2,g.y+Math.sin(an)*d-0.6,L,1.2);}}}
function drawSea(c,g,t){const K=CONFIG.SKILL.glade,R=K.seaR,p=g.t/g.dur,a=Math.min(1,g.t/0.4)*(p>0.92?(1-p)/0.08:1),x=g.x,y=g.y;c.globalCompositeOperation='lighter';
  const gr=c.createRadialGradient(x,y,R*0.1,x,y,R);gr.addColorStop(0,'rgba(200,215,255,'+(0.2*a).toFixed(3)+')');gr.addColorStop(0.7,'rgba(120,150,230,'+(0.11*a).toFixed(3)+')');gr.addColorStop(1,'rgba(80,110,200,0)');
  c.globalAlpha=1;c.fillStyle=gr;c.beginPath();c.arc(x,y,R,0,TAU);c.fill();
  c.fillStyle='#ffffff';for(let k=0;k<44;k++){const v=(k+0.5)/44*2-1,yy=y+v*R*0.95,half=Math.sqrt(Math.max(0,1-v*v))*R;
    for(let j=0;j<4;j++){const u=h01(k*7+j,3)*2-1,xx=x+u*half*0.9+Math.sin(t*1.3+k*0.7+j)*12,L=6+22*h01(k*7+j,5)*(1-Math.abs(v)*0.6),tw=Math.pow(Math.max(0,Math.sin(t*(3+2*h01(k,9))+k*0.9+j*2.3)),4);
      if(tw<0.03)continue;c.globalAlpha=a*tw*(0.35+0.65*(1-Math.abs(v)));c.fillRect(xx-L/2,yy-0.6,L,1.2);}}
  c.strokeStyle='#cfe0ff';c.lineWidth=1.3;for(let k=0;k<3;k++){const q=(t*0.45+k/3)%1;c.globalAlpha=a*0.35*(1-q);c.beginPath();c.arc(x,y,R*q,0,TAU);c.stroke();}
  c.globalAlpha=0.5*a;c.strokeStyle='#e8f0ff';c.lineWidth=1.6;c.beginPath();c.arc(x,y,R,0,TAU);c.stroke();
  const mr=10+26*p;dg('#ffffff',x,y,mr*3.2,0.35*a);c.globalAlpha=0.65*a;c.fillStyle='#f4f8ff';c.beginPath();c.arc(x,y,mr,0,TAU);c.fill();
  if(p>0.82)drawGlint(c,x,y,K.seaEndR*1.3*(p-0.82)/0.18,(p-0.82)/0.18,0);}
function drawGlades(c){const t=run.clock;
  for(const d of run.dews){const p=d.t/d.dur,a=(p<0.1?p/0.1:1)*(p>0.8?(1-p)/0.2:1);c.globalCompositeOperation='lighter';dg('#9fb8f0',d.x,d.y,d.r*1.1,0.12*a);
    for(let k=0;k<14;k++){const an=h01(k,d.seed)*TAU,rr=Math.sqrt(h01(k,d.seed+1))*d.r*0.92,x=d.x+Math.cos(an)*rr,y=d.y+Math.sin(an)*rr,s=1.2+1.8*h01(k,d.seed+2),tw=0.5+0.5*Math.sin(t*3+k*2.1);
      c.globalCompositeOperation='source-over';c.globalAlpha=0.5*a;c.fillStyle='#cfe0ff';c.beginPath();c.arc(x,y,s,0,TAU);c.fill();c.fillStyle='#ffffff';c.globalAlpha=0.9*a*tw;c.beginPath();c.arc(x-s*0.35,y-s*0.35,s*0.4,0,TAU);c.fill();
      if(tw>0.93){c.globalCompositeOperation='lighter';drawGlint(c,x,y,s*4,a*(tw-0.93)*14,0);}}}
  for(const g of run.glades){if(g.dead)continue;
    if(g.kind==='pool')drawPool(c,g,t,Math.min(1,g.t/g.pool),false);
    else if(g.kind==='hop')drawHop(c,g,t);
    else if(g.kind==='fade')drawPool(c,g,t,1-g.t/0.6,true);
    else if(g.kind==='flash')drawGladeFlash(c,g);
    else if(g.kind==='sea')drawSea(c,g,t);}
  c.globalCompositeOperation='lighter';
  for(const r of run.refls){const o=r.c;if(o.dead||r.dead)continue;const p=1-r.t/r.dur,a=Math.sin(Math.min(1,p*1.2)*Math.PI*0.5);
    c.globalAlpha=0.32*a;c.fillStyle=r.crit?'#ffffff':'#bcd0ff';c.beginPath();c.ellipse(o.x,o.y+o.r*1.4,o.r*1.05,o.r*0.42,0,0,TAU);c.fill();
    c.strokeStyle='#e8f0ff';c.lineWidth=1;c.globalAlpha=0.6*a;for(let k=0;k<2;k++){const yy=o.y+o.r*(1.15+0.35*k)+Math.sin(t*8+k)*1.2,w=o.r*(0.95-0.3*k);c.beginPath();c.moveTo(o.x-w,yy);c.lineTo(o.x+w,yy);c.stroke();}
    if(p>0.8)drawGlint(c,o.x,o.y+o.r*1.4,o.r*1.6*(p-0.8)*5,(p-0.8)*5,Math.PI/2);}
  c.globalAlpha=1;}
/* 월광 위성 — 크레이터가 있는 작은 달 + 기울어진 고리 (뒤쪽 반 → 구 → 앞쪽 반) + 고리를 도는 신호등 */
const SAT_CR=[[-0.32,-0.12,0.2],[0.12,0.36,0.15],[0.06,-0.46,0.11],[-0.44,0.34,0.1],[0.4,-0.1,0.09]];
function satRing(c,rr,ry,lw,a,half){c.lineWidth=lw;c.globalAlpha=a;c.beginPath();c.ellipse(0,0,rr,ry,0,half?0:Math.PI,half?Math.PI:TAU);c.stroke();}
function drawSat(c,x,y,r,a,t,ph,big,pk){const tilt=-0.38+Math.sin(t*0.45+ph)*0.12,rr=r*(big?2.1:1.95),ry=rr*(big?0.24:0.3);c.save();c.translate(x,y);
  c.rotate(tilt);c.strokeStyle='#bcd0ff';satRing(c,rr,ry,big?2.2:1.1,a*0.5,false);if(big){c.strokeStyle='#9fefff';satRing(c,rr*1.2,ry*1.2,1,a*0.3,false);}c.rotate(-tilt);
  const g=c.createRadialGradient(-r*0.38,-r*0.42,r*0.08,0,0,r);g.addColorStop(0,'#ffffff');g.addColorStop(0.5,'#dbe4fa');g.addColorStop(1,'#8996c2');
  c.globalAlpha=a;c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.save();c.clip();
  c.fillStyle='#7d8ab6';c.globalAlpha=a*0.38;for(const q of SAT_CR){c.beginPath();c.arc(q[0]*r,q[1]*r,q[2]*r,0,TAU);c.fill();}
  if(big){c.strokeStyle='#ffffff';c.lineWidth=0.8;c.globalAlpha=a*0.35;for(const q of SAT_CR){c.beginPath();c.arc(q[0]*r-q[2]*r*0.15,q[1]*r-q[2]*r*0.15,q[2]*r,Math.PI*0.9,Math.PI*1.6);c.stroke();}}
  c.fillStyle='#141a36';c.globalAlpha=a*0.5;c.beginPath();c.arc(r*0.62,r*0.42,r*1.08,0,TAU);c.fill();c.restore();
  c.strokeStyle='#ffffff';c.lineWidth=big?1.6:0.8;c.globalAlpha=a*0.7;c.beginPath();c.arc(0,0,r*0.97,Math.PI*0.95,Math.PI*1.62);c.stroke();
  if(pk>0){c.strokeStyle='#e6f0ff';c.lineWidth=big?2:1;c.globalAlpha=a*pk*0.8;c.beginPath();c.arc(0,0,r*(1+0.35*(1-pk)),0,TAU);c.stroke();}
  c.rotate(tilt);c.strokeStyle='#e6eeff';satRing(c,rr,ry,big?2.4:1.2,a*0.9,true);if(big){c.strokeStyle='#9fefff';satRing(c,rr*1.2,ry*1.2,1.1,a*0.5,true);}
  const ba=t*(big?1.1:3.2)+ph,bx=Math.cos(ba)*rr,by=Math.sin(ba)*ry;if(Math.sin(ba)>0||Math.abs(bx)>r*1.05){const bl=0.55+0.45*Math.sin(t*9+ph);c.fillStyle='#9fefff';c.globalAlpha=a*bl;c.beginPath();c.arc(bx,by,Math.max(1.1,r*(big?0.07:0.17)),0,TAU);c.fill();
    if(big){c.globalCompositeOperation='lighter';c.globalAlpha=a*bl*0.6;c.drawImage(glow('#9fefff'),bx-10,by-10,20,20);c.globalCompositeOperation='source-over';}}
  c.restore();}
/* 빛 결정 — 천천히 도는 마름모 결정 */
function drawCrystal(c,x,y,s,a,t,ph){const w=s*(0.35+0.65*Math.abs(Math.cos(t*1.8+ph))),h=s*1.7;
  c.fillStyle='#eef6ff';c.globalAlpha=a;c.beginPath();c.moveTo(x,y-h);c.lineTo(x+w,y-h*0.15);c.lineTo(x,y+h);c.lineTo(x-w,y-h*0.15);c.closePath();c.fill();
  c.strokeStyle='#9fc4ff';c.lineWidth=0.8;c.globalAlpha=a*0.8;c.beginPath();c.moveTo(x-w,y-h*0.15);c.lineTo(x+w,y-h*0.15);c.moveTo(x,y-h);c.lineTo(x,y+h);c.stroke();}
function drawMoths(c){const t=run.clock,ms=run.moths;if(!ms.length&&!run.mdust.length&&!run.mgrains.length)return;
  for(const d of run.mdust){const p=d.t/d.dur,a=1-p;c.globalCompositeOperation='lighter';dg('#bcd0ff',d.x,d.y,d.r*(0.7+0.4*p),0.24*a);
    const rr=d.r*(0.35+0.7*eOC(Math.min(1,p*1.6)));c.strokeStyle='#e6f0ff';c.lineWidth=(d.big?2:1.4)*(1-p);c.globalAlpha=0.55*a;
    for(let k=0;k<3;k++){const st=d.seed+k*TAU/3+p*2.2;c.beginPath();c.arc(d.x,d.y,rr,st,st+1.5);c.stroke();}
    c.strokeStyle='#9fefff';c.lineWidth=0.8;c.globalAlpha=0.35*a;c.beginPath();c.arc(d.x,d.y,rr*0.7,0,TAU);c.stroke();
    const n=d.big?26:16;for(let k=0;k<n;k++){const an=h01(k,d.seed)*TAU,r2=d.r*eOC(p)*(0.25+0.85*h01(k,d.seed+1)),x=d.x+Math.cos(an)*r2,y=d.y+Math.sin(an)*r2*0.8,tw=0.5+0.5*Math.sin(t*14+k*2.7);
      c.globalAlpha=a*(0.5+0.5*tw);c.fillStyle=k%3?'#e6f0ff':'#ffffff';c.fillRect(x-0.9,y-0.9,1.8,1.8);}}
  for(const m of ms){if(m.dead||m.kind==='big')continue;const fa=m.st==='leave'?Math.max(0,1-m.lt/0.8):Math.min(1,m.t/0.3),dv=m.st==='dart'||m.st==='swarm';
    c.globalCompositeOperation='lighter';dg('#bcd0ff',m.x,m.y,dv?30:22,(dv?0.42:0.3)*fa);if(dv){c.strokeStyle='#cfe0ff';c.lineWidth=1.4;c.globalAlpha=0.35*fa;c.beginPath();c.moveTo(m.x,m.y);c.lineTo(m.x-(m.x-m.lx)*4,m.y-(m.y-m.ly)*4);c.stroke();}
    c.globalCompositeOperation='source-over';drawSat(c,m.x,m.y,5.4,fa,t,m.ph,false,0);}
  for(const m of ms){if(m.dead||m.kind!=='big')continue;const K=CONFIG.SKILL.moth,fa=m.lt>0?Math.max(0,1-m.lt/1.1):Math.min(1,m.t/0.6),cyc=m.t>0.9?((m.t-0.9)%K.flapT)/K.flapT:1,pk=Math.max(0,1-cyc*3),R=40;
    c.globalCompositeOperation='lighter';dg('#bcd0ff',m.x,m.y,R*5,(0.26+0.2*pk)*fa);dg('#ffffff',m.x,m.y,R*1.8,(0.16+0.25*pk)*fa);
    c.strokeStyle='#9fefff';c.lineWidth=1.2;for(let k=0;k<3;k++){const st=t*(k%2?-0.9:0.7)+k*2.1,rr=R*(1.55+0.18*k);c.globalAlpha=0.32*fa;c.beginPath();c.arc(m.x,m.y,rr,st,st+1.1);c.stroke();c.beginPath();c.arc(m.x,m.y,rr,st+Math.PI,st+Math.PI+0.6);c.stroke();}
    c.globalCompositeOperation='source-over';drawSat(c,m.x,m.y,R,fa,t,m.ph,true,pk);}
  for(const g of run.mgrains){const fl=g.life-g.t<2?(Math.floor(g.t*8)%2?0.35:1):1,a=Math.min(1,g.t/0.2)*fl,bob=Math.sin(t*3+g.ph)*2,s=g.big?7:4;
    c.globalCompositeOperation='lighter';dg('#cfe0ff',g.x,g.y+bob,s*7,0.5*a);c.globalCompositeOperation='source-over';drawCrystal(c,g.x,g.y+bob,s,a,t,g.ph);
    c.globalCompositeOperation='lighter';c.strokeStyle='#9fefff';c.lineWidth=1;c.globalAlpha=0.4*a;c.beginPath();c.arc(g.x,g.y+bob,s*2.6+Math.sin(t*4+g.ph)*1.5,0,TAU);c.stroke();
    const tw=Math.pow(Math.max(0,Math.sin(t*2.5+g.ph)),8);if(tw>0.05)drawGlint(c,g.x,g.y+bob,s*4,a*tw,0);}
  c.globalCompositeOperation='lighter';c.globalAlpha=1;}
function drawMoonSkills(c){drawGlades(c);drawBlades(c);drawMoths(c);}
SKILL_CAST.crescent=castCrescent;SKILL_CAST.glade=castGlade;SKILL_CAST.moth=castMoth;
