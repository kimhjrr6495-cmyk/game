'use strict';
/* ABYSS LANTERN — 만렙 스킬 개편
   1. 프리즘 VI 분광 폭주: 게이지형 (처치로 충전, 누르고 있는 동안 소모)
   2. 고대 수목 · 세계수: 돌아가며 펼치는 공격 패턴 (꽃잎 폭풍 · 공명파 · 가시 채찍 · 포자 폭탄)
   3. 도깨비불 VI 불씨 군단: 처치하면 불씨가 태어나고, 다시 누르면 모두 모여 터진다
   4. 초승달 칼날: 키를 누르고 있으면 경로가 보이고, 마우스로 방향을 정해 떼면 던진다 */
Object.assign(CONFIG.SKILL.prism,{g:{kill:1.2,cap:4.5,idle:0.9,boss:2.6,drain:16,min:8,tick:0.1,dmg:1.75,ramp:2,w0:30,w1:70,finR:300,fin:50}});
Object.assign(CONFIG.SKILL.seed,{pat:2.2,pPetal:0.8,pSonic:1.3,pThorn:2,pSpore:1.6});
Object.assign(CONFIG.SKILL.wisp,{legionN:6,legionMax:12,emberT:3,splashR:55,splash:0.4,recallR:190,recall:5,recallPer:0.08});
Object.assign(EF.ygg,{pat:1.1,pPetal:4,pSonic:6,pThorn:10,pSpore:7});efDescs();/* 세계수 설명은 위 수치가 들어간 뒤에 다시 만든다 */
const PG=CONFIG.SKILL.prism.g;

/* ================= 1. 프리즘 분광 폭주 — 렌즈 포대 =================
   화면 가장자리에 결정 렌즈 포대가 나타나 커서의 가로줄·세로줄을 따라 굵은 광선을 쏜다.
   0~20% 좌우 벽 가로 포대 → 20~50% 위아래 세로 포대 → 50~90% 십자 쌍 → 90~100% 네 방향 대포대 + 분광 폭발 */
function prismG(){if(!run.skills)return null;const s=run.skills.find(k=>k.id==='prism');return s&&s.evo>=6?s:null;}
function pgMode(s){return!!s&&!s.fusion&&s.id==='prism'&&s.evo>=6;}
SKILL_RECAST.prism=s=>{if(s.evo<6)return false;if(run.shK!==1)return true;if(!run.pg&&(s.g||0)>=PG.min)pgStart(s);return true;};
function pgStart(s){run.pg={s:s,key:s.key,t:0,prog:0,cd:0,n:0,ph:-1,sw:rnd(TAU),grand:null};sfx('prism');ring(S.mx,S.my,70,8,0.3,'#ffffff',2,{a:1});}
function pgPhase(p){return p<20?0:p<50?1:p<90?2:3;}
function pgB(){return run.pgb||(run.pgb=[]);}
function pgFx(){return run.pgfx||(run.pgfx=[]);}
/* 포대: ax 0 가로(좌우 벽) / 1 세로(위아래 벽), sd +1 = 왼쪽·위에서 + 방향으로 쏨 */
function pgSpawn(ax,sd,q,grand,fast){const b={ax:ax,sd:sd,pos:ax?S.mx:S.my,t:0,tA:grand?0.5:fast?0.26:0.34,tF:grand?99:0.4,tO:0.26,q:q,g:!!grand,sc:(grand?1.8:1.45)*(1+q*0.4),
    w:lerp(PG.w0,PG.w1,q)*(grand?1.35:1),D:skillDmg(PG.dmg)*(1+PG.ramp*q)*(grand?1.3:1),i:Math.floor(rnd(12)),tick:0,st:0,rel:-1,gid:grand&&run.pg?run.pg.grand:null};
  b.tF+=b.tA;pgB().push(b);spaceSfx('charge',0.35+q*0.4);return b;}
/* 포대 위치: 가장자리에서 미끄러져 들어오고, 쏠 때 반동으로 밀린다 */
function pgEmXY(b){const into=eOC(clamp(b.t/0.16,0,1)),out=b.st===2?clamp((b.t-b.tE)/b.tO,0,1):0,rec=b.st>=1?Math.min(1,(b.t-b.tA)/0.08)*(1-0.6*clamp((b.t-b.tA-0.08)/0.3,0,1)):0;
  const m=lerp(-80,46*b.sc,into*(1-eIC(out)))-rec*14*b.sc,L=b.ax?H:W,e=b.sd>0?m:L-m;return b.ax?[b.pos,e]:[e,b.pos];}
function eIC(u){return u*u*u;}
function pgSeg(b){const p=pgEmXY(b),L=b.ax?H:W,s0=(b.ax?p[1]:p[0])+b.sd*18*b.sc,s1=b.sd>0?L+40:-40;return b.ax?[b.pos,s0,b.pos,s1]:[s0,b.pos,s1,b.pos];}
/* 발사 중 굵기: 확 열렸다가 끝에 가늘어진다 */
function pgWk(b){if(b.st!==1)return 0;const f=b.t-b.tA,end=b.g?(b.rel>=0?b.rel+0.25:1e9):b.tF;return eOC(clamp(f/0.06,0,1))*clamp((end-b.t)/0.16,0,1)*(1+0.06*Math.sin(b.t*60));}
function pgHit(b){const g=pgSeg(b),hw=b.w*0.5,cs=run.creatures;
  segEach(g[0],g[1],g[2],g[3],hw,c=>{if(c.dead)return;crystallize(c);ignite(c);beamDmg(c,b.D,'skill',b);});
  const h=segBoss(g[0],g[1],g[2],g[3],hw);if(h){ignite(run.boss);beamDmg(h,b.D,'skill',b);}}
function updPgB(dt){const L=run.pgb;if(!L||!L.length)return;const p=run.pg;
  for(const b of L){b.t+=dt;
    if(b.st===0){b.pos+=((b.ax?S.mx:S.my)-b.pos)*Math.min(1,dt*(b.t<b.tA-0.1?16:5));
      if(b.t>=b.tA){b.st=1;b.tick=0;sfx(b.g?'flare':'ray');shake(b.g?0.25:0.08);const g=pgSeg(b);ring(g[0],g[1],10,40*b.sc,0.3,'#ffffff',2,{a:1});}}
    if(b.st===1){if(b.g){b.pos+=((b.ax?S.mx:S.my)-b.pos)*Math.min(1,dt*4);if(b.rel<0&&(!p||p.grand!==b.gid))b.rel=b.t;}
      b.tick-=dt;if(b.tick<=0){b.tick+=PG.tick;pgHit(b);}
      if(Math.random()<(0.6+b.q)*S.pmul){const g=pgSeg(b),u=Math.random();part(lerp(g[0],g[2],u),lerp(g[1],g[3],u),rnd(-40,40),rnd(-40,40),0.35,pick(HUES),1.6+b.q*2,2,0);}
      const end=b.g?(b.rel>=0?b.rel+0.25:1e9):b.tF;if(b.t>=end){b.st=2;b.tE=b.t;}}}
  run.pgb=L.filter(b=>!(b.st===2&&b.t>=b.tE+b.tO));}
function pgBurst(p){const q=p.prog/100,x=S.mx,y=S.my,R=PG.finR*(0.7+0.3*q),D=skillDmg(PG.fin)*(1+PG.ramp*q)/(1+PG.ramp);
  aoe(x,y,R,D,'skill',null);for(let k=0;k<4;k++)lineHit(x,y,k*Math.PI/2,D*0.35,24);
  sfx('collapse');shake(0.7);flash(0.35);run.hitstop=Math.max(run.hitstop,0.05);
  for(let i=0;i<6;i++)ring(x,y,12,R*(0.6+i*0.12),0.6+i*0.06,HUES[i*2],3-i*0.3,{a:1,delay:i*0.04});ring(x,y,R*1.1,10,0.35,'#ffffff',2,{a:0.8});
  for(let k=0;k<80;k++){const a=rnd(TAU),s=rnd(120,560);part(x,y,Math.cos(a)*s,Math.sin(a)*s,rnd(0.5,1.1),pick(HUES),rnd(1.5,3.2),2,0);}
  pgFx().push({k:'burst',x:x,y:y,R:R,t:0,dur:0.9,w:lerp(PG.w0,PG.w1,q)*2.2});}
function updPrismG(dt){const s=prismG();
  if(s){if(!(s.g>=0))s.g=0;const dk=run.kills-(run.pgK===undefined?run.kills:run.pgK);run.pgK=run.kills;
    s.gq=Math.min(40,(s.gq||0)+Math.max(0,dk)*PG.kill);
    if(!run.pg){const kq=Math.min(s.gq,PG.cap*dt);s.gq-=kq;s.g=Math.min(100,s.g+kq+dt*(PG.idle+(bossUp()?PG.boss:0)));}
    if(s.g>=100&&!s.full){s.full=true;s.blink=0.6;sfx('ready');}if(s.g<99)s.full=false;}
  const fx=pgFx();for(const f of fx)f.t+=dt;run.pgfx=fx.filter(f=>f.t<f.dur);
  updPgB(dt);
  const p=run.pg;if(!p)return;if(!s||p.s!==s||run.ended||run.dying>=0){pgStop();return;}
  p.t+=dt;const held=!!S.keys[p.key];
  if(held&&p.prog<100&&s.g>0){const d=Math.min(s.g,PG.drain*dt);s.g-=d;p.prog=Math.min(100,p.prog+d);}
  if(p.prog>=90&&(p.prog>=100||!held||s.g<=0.01)){pgBurst(p);pgStop();return;}
  if(!held||s.g<=0.01){pgStop();return;}
  const ph=pgPhase(p.prog),q=p.prog/100;
  if(ph!==p.ph){p.ph=ph;p.cd=Math.min(p.cd,0.05);sfx('shard');}
  if(ph<3){p.cd-=dt;if(p.cd<=0){p.n++;
      if(ph===0){pgSpawn(0,p.n%2?1:-1,q);p.cd=0.3;}
      else if(ph===1){pgSpawn(1,p.n%2?1:-1,q);p.cd=0.27;}
      else{const s1=p.n%2?1:-1;pgSpawn(0,s1,q,false,true);pgSpawn(1,-s1,q,false,true);p.cd=0.3;}}}
  else if(!p.grand){p.grand={};for(const v of[[0,1],[0,-1],[1,1],[1,-1]])pgSpawn(v[0],v[1],q,true);spaceSfx('charge',1);}}
function pgStop(){run.pg=null;}
/* ---- 그림: 결정 렌즈 포대 ---- */
function pgEmitter(c,b,t){const p=pgEmXY(b),sc=b.sc,fire=b.st===1?1:b.st===2?1-clamp((b.t-b.tE)/b.tO,0,1):0,chg=b.st===0?clamp(b.t/b.tA,0,1):1,
    op=b.st===0?0.12*chg:0.55*fire+0.12,fade=b.st===2?1-clamp((b.t-b.tE)/b.tO,0,1):1,ang=b.ax?(b.sd>0?Math.PI/2:-Math.PI/2):(b.sd>0?0:Math.PI),hue=HUES[(b.i+Math.floor(t*8))%12];
  c.save();c.translate(p[0],p[1]);c.rotate(ang);c.scale(sc,sc);
  /* 뒤쪽 빛 */
  c.globalCompositeOperation='lighter';dg(hue,-6,0,46,0.35*fade);
  /* 날개 — 위아래 결정판이 벌어진다 */
  for(const s of[1,-1]){c.save();c.translate(4,s*6);c.rotate(s*op);
    c.globalCompositeOperation='source-over';c.globalAlpha=0.92*fade;c.fillStyle='#141a2e';c.beginPath();c.moveTo(-30,0);c.lineTo(-8,s*16);c.lineTo(18,s*7);c.lineTo(22,0);c.closePath();c.fill();
    const g=c.createLinearGradient(-30,0,22,s*14);g.addColorStop(0,'#9fb4ff');g.addColorStop(0.5,'#e8f4ff');g.addColorStop(1,'#ffd6f0');
    c.globalCompositeOperation='lighter';c.globalAlpha=0.55*fade;c.fillStyle=g;c.beginPath();c.moveTo(-24,s*2);c.lineTo(-8,s*12);c.lineTo(15,s*6);c.lineTo(18,s*1.5);c.closePath();c.fill();
    c.globalAlpha=0.9*fade;c.strokeStyle='#ffffff';c.lineWidth=1.1;c.beginPath();c.moveTo(-30,0);c.lineTo(-8,s*16);c.lineTo(18,s*7);c.lineTo(22,0);c.stroke();
    c.globalAlpha=0.5*fade;c.lineWidth=0.7;c.beginPath();c.moveTo(-8,s*16);c.lineTo(0,s*3);c.lineTo(18,s*7);c.stroke();c.restore();}
  /* 몸통 — 길쭉한 육각 결정 */
  c.globalCompositeOperation='source-over';c.globalAlpha=0.95*fade;c.fillStyle='#0d1222';c.beginPath();c.moveTo(-36,0);c.lineTo(-24,-9);c.lineTo(6,-8);c.lineTo(12,0);c.lineTo(6,8);c.lineTo(-24,9);c.closePath();c.fill();
  c.globalCompositeOperation='lighter';c.strokeStyle='#cfe0ff';c.lineWidth=1.2;c.globalAlpha=0.85*fade;c.stroke();
  c.globalAlpha=0.45*fade;c.lineWidth=0.7;c.beginPath();c.moveTo(-36,0);c.lineTo(12,0);c.moveTo(-24,-9);c.lineTo(-18,0);c.lineTo(-24,9);c.stroke();
  /* 결 따라 흐르는 무지개 */
  for(let k=0;k<3;k++){const u=(t*1.6+k/3)%1;c.globalAlpha=0.7*fade*(1-u);c.fillStyle=HUES[(b.i+k*4)%12];c.fillRect(-34+u*42,-1,3,2);}
  /* 렌즈 — 모일수록 밝아진다 */
  const lr=4+chg*3+fire*3;dg(hue,14,0,22+chg*16+fire*26,(0.4+0.5*chg)*fade);dg('#ffffff',14,0,lr*1.6,(0.6+0.4*fire)*fade);
  c.globalAlpha=fade;c.fillStyle='#ffffff';c.beginPath();c.arc(14,0,lr*0.6,0,TAU);c.fill();
  if(b.st===0){for(let k=0;k<3;k++){const u=(chg*2+k/3)%1,r=(1-u)*30;c.globalAlpha=0.6*u*fade;c.strokeStyle=HUES[(b.i+k*4)%12];c.lineWidth=1.2;c.beginPath();c.arc(14,0,r,0,TAU);c.stroke();}}
  c.restore();}
function pgBeamDraw(c,b,t){const g=pgSeg(b);
  if(b.st===0){const k=clamp(b.t/b.tA,0,1);c.globalAlpha=0.18+0.4*k;c.strokeStyle=HUES[(b.i+Math.floor(t*10))%12];c.lineWidth=1+k*2;c.setLineDash([10,8]);c.lineDashOffset=-t*120*b.sd;
    c.beginPath();c.moveTo(g[0],g[1]);c.lineTo(g[2],g[3]);c.stroke();c.setLineDash([]);
    c.globalAlpha=0.07*k;c.lineWidth=b.w*k;c.strokeStyle='#ffffff';c.stroke();return;}
  const wk=pgWk(b);if(wk<=0.01)return;const w=b.w*wk,nx=b.ax?1:0,ny=b.ax?0:1,ln=(o)=>{c.beginPath();c.moveTo(g[0]+nx*o,g[1]+ny*o);c.lineTo(g[2]+nx*o,g[3]+ny*o);c.stroke();};
  c.globalAlpha=0.16;c.lineWidth=w*2.2;c.strokeStyle=HUES[(b.i+Math.floor(t*10))%12];ln(0);
  const sp=w*0.3;c.globalAlpha=0.5;c.lineWidth=w*0.55;c.strokeStyle='#ff6a9a';ln(sp);c.strokeStyle='#5ad8ff';ln(-sp);
  c.globalAlpha=0.35;c.lineWidth=w*0.8;c.strokeStyle='#fff3a8';ln(0);
  c.globalAlpha=0.95;c.strokeStyle='#ffffff';c.lineWidth=w*0.5;ln(0);
  /* 흐르는 빛줄 */
  c.globalAlpha=0.55;c.lineWidth=Math.max(1,w*0.12);c.setLineDash([26,40]);c.lineDashOffset=-t*900*b.sd;c.strokeStyle='#ffffff';ln(w*0.18);c.lineDashOffset=-t*700*b.sd+13;ln(-w*0.18);c.setLineDash([]);
  dg('#ffffff',g[0],g[1],w*1.3,0.7*wk);}
function drawPrismG(c){const t=run.clock,p=run.pg;c.save();c.globalCompositeOperation='lighter';c.lineCap='butt';
  for(const f of run.pgfx||[]){const u=f.t/f.dur,a=1-u;dg('#ffffff',f.x,f.y,f.R*(0.4+0.8*u),0.5*a*a);
    const w=f.w*(1-eOC(u));for(let k=0;k<4;k++){const an=k*Math.PI/2,L=Math.hypot(W,H);c.globalAlpha=0.35*a;c.strokeStyle=HUES[k*3];c.lineWidth=w*1.6+1;c.beginPath();c.moveTo(f.x,f.y);c.lineTo(f.x+Math.cos(an)*L,f.y+Math.sin(an)*L);c.stroke();
      c.globalAlpha=0.9*a;c.strokeStyle='#ffffff';c.lineWidth=w*0.5+0.5;c.stroke();}}
  const L=run.pgb||[];for(const b of L)pgBeamDraw(c,b,t);
  for(const b of L)pgEmitter(c,b,t);
  c.globalCompositeOperation='lighter';
  if(p){const q=p.prog/100,cx=S.mx,cy=S.my;dg('#ffffff',cx,cy,22+q*40,0.5);
    if(p.ph===3){const k=clamp((p.prog-90)/10,0,1);dg('#ffffff',cx,cy,40+k*120,0.3+0.5*k);for(let i=0;i<3;i++){c.globalAlpha=0.7*k;c.strokeStyle=HUES[(i*4+Math.floor(t*14))%12];c.lineWidth=2;c.beginPath();c.arc(cx,cy,(1-((t*2.4+i/3)%1))*(120+60*k),0,TAU);c.stroke();}}
    /* 커서 둘레 게이지 + 진행 눈금 */
    const g=p.s.g/100;c.globalAlpha=0.25;c.strokeStyle='#ffffff';c.lineWidth=3;c.beginPath();c.arc(cx,cy,34,0,TAU);c.stroke();
    c.globalAlpha=0.95;c.strokeStyle=HUES[Math.floor(t*12)%12];c.lineWidth=3;c.beginPath();c.arc(cx,cy,34,-Math.PI/2,-Math.PI/2+TAU*g);c.stroke();
    c.globalAlpha=0.8;c.strokeStyle='#ffffff';c.lineWidth=1.4;c.beginPath();c.arc(cx,cy,40,-Math.PI/2,-Math.PI/2+TAU*q);c.stroke();
    for(const m of[0.2,0.5,0.9]){const a=-Math.PI/2+TAU*m;c.globalAlpha=q>=m?0.9:0.35;c.beginPath();c.moveTo(cx+Math.cos(a)*37,cy+Math.sin(a)*37);c.lineTo(cx+Math.cos(a)*44,cy+Math.sin(a)*44);c.stroke();}}
  c.restore();}

/* ================= 2. 나무 공격 패턴 ================= */
const TREE_PAT=['petal','sonic','thorn','spore'];
function tfxL(){return run.tfx||(run.tfx=[]);}
function tHit(c,d,src){damage(c,d,src,null);}
function tBoss(x,y,r,d,src,set){if(!bossUp()||(set&&set.has(run.boss)))return false;const h=bossHit(x,y,r);if(!h)return false;if(set)set.add(run.boss);damage(h===2?run.boss.lure:run.boss,d,src,null);return true;}
function treeAtk(kind,x,y,d,sc,src){const L=tfxL();sc=sc||1;
  if(kind==='petal'){const n=14,a0=rnd(TAU),dir=Math.random()<0.5?1:-1;sfx('syn');for(let i=0;i<n;i++)L.push({k:'petal',cx:x,cy:y,x:x,y:y,a:a0+i*TAU/n,r:14,vr:(220+i%2*40)*sc,va:1.5*dir,t:0,dur:1.6,d:d,src:src,hit:new Set(),rot:rnd(TAU),c:i%3?'#ffb8d8':'#fff0f6'});
    burst(x,y,'#ffd8ec',12,180,0.5,2);}
  else if(kind==='sonic'){sfx('sonar');L.push({k:'sonic',x:x,y:y,R:300*sc,t:0,dur:0.8,band:30,d:d,src:src,hit:new Set()});}
  else if(kind==='thorn'){const ts=[];const ds=densest(3);for(const p of ds)if(p&&Math.hypot(p.x-x,p.y-y)>40)ts.push(p);while(ts.length<3)ts.push({x:x+rnd(-300,300),y:y+rnd(-260,260)});
    sfx('ray');for(const p of ts.slice(0,3)){const a=Math.atan2(p.y-y,p.x-x);L.push({k:'thorn',x:x,y:y,a:a,len:380*sc,t:0,tel:0.32,dur:0.75,d:d,src:src,done:false,ph:rnd(TAU)});}}
  else if(kind==='spore'){const pool=run.creatures.filter(c=>!c.dead&&onScreen(c)&&Math.hypot(c.x-x,c.y-y)<520);for(let i=0;i<4;i++){const c=pool.length?pick(pool):null,tx=c?c.x+rnd(-20,20):x+rnd(-260,260),ty=c?c.y+rnd(-20,20):y+rnd(-200,200);
      L.push({k:'spore',x0:x,y0:y,tx:clamp(tx,10,W-10),ty:clamp(ty,10,H-10),x:x,y:y,t:-i*0.08,dur:0.7,r:72*sc,d:d,src:src,done:false});}}}
function updTreeFx(dt){const L=run.tfx;if(!L||!L.length)return;
  for(const o of L){o.t+=dt;if(o.t<0)continue;
    if(o.k==='petal'){o.r+=o.vr*dt;o.a+=o.va*dt;o.rot+=dt*6;o.x=o.cx+Math.cos(o.a)*o.r;o.y=o.cy+Math.sin(o.a)*o.r;
      inCircle(o.x,o.y,12,c=>{if(o.hit.has(c))return;o.hit.add(c);tHit(c,o.d,o.src);sparks(c.x,c.y,'#ffd8ec',2,90,0.2,1.2);});tBoss(o.x,o.y,12,o.d,o.src,o.hit);
      if(Math.random()<0.25*S.pmul)part(o.x,o.y,rnd(-15,15),rnd(-15,15),0.4,o.c,1.4,1,20);}
    else if(o.k==='sonic'){const r=o.R*eOC(o.t/o.dur);
      inCircle(o.x,o.y,r+o.band,c=>{if(o.hit.has(c))return;const dx=c.x-o.x,dy=c.y-o.y,dd=Math.hypot(dx,dy)||1;if(Math.abs(dd-r)>o.band+c.r)return;o.hit.add(c);tHit(c,o.d,o.src);if(canCC(c)){c.x+=dx/dd*26;c.y+=dy/dd*26;}});
      if(bossUp()&&!o.hit.has(run.boss)&&Math.abs(Math.hypot(run.boss.x-o.x,run.boss.y-o.y)-r)<o.band+CONFIG.BOSS.ry){o.hit.add(run.boss);damage(run.boss,o.d,o.src,null);}}
    else if(o.k==='thorn'){if(!o.done&&o.t>=o.tel){o.done=true;const x2=o.x+Math.cos(o.a)*o.len,y2=o.y+Math.sin(o.a)*o.len;shake(0.06);
        segEach(o.x,o.y,x2,y2,14,c=>{tHit(c,o.d,o.src);if(canCC(c))c.root=Math.max(c.root||0,0.5);});const h=segBoss(o.x,o.y,x2,y2,14);if(h)damage(h,o.d,o.src,null);
        for(let k=0;k<10;k++){const u=Math.random();part(lerp(o.x,x2,u),lerp(o.y,y2,u),rnd(-30,30),rnd(-50,-10),0.6,k%2?'#ffd8e8':'#c8f7dc',1.6,1.2,30);}}}
    else if(o.k==='spore'){const u=clamp(o.t/o.dur,0,1);o.x=lerp(o.x0,o.tx,u);o.y=lerp(o.y0,o.ty,u)-Math.sin(u*Math.PI)*120;
      if(!o.done&&u>=1){o.done=true;aoe(o.tx,o.ty,o.r,o.d,o.src,null);ring(o.tx,o.ty,8,o.r,0.4,'#fff0a0',2,{a:0.9});burst(o.tx,o.ty,'#fff3b0',14,200,0.5,2,-20);dg('#ffe98a',o.tx,o.ty,o.r,0.5);}}}
  run.tfx=L.filter(o=>o.t<(o.k==='spore'?o.dur+0.05:o.dur));}
function drawTreeFx(c){const L=run.tfx;if(!L||!L.length)return;const t=run.clock;c.save();
  for(const o of L){if(o.t<0)continue;const u=o.t/o.dur;
    if(o.k==='petal'){const a=Math.min(1,(o.dur-o.t)/0.3);c.globalCompositeOperation='lighter';dg(o.c,o.x,o.y,14,0.4*a);c.globalCompositeOperation='source-over';leaf(c,o.x,o.y,o.rot,9,4.2,'#b0507a',o.c,0.95*a);}
    else if(o.k==='sonic'){const r=o.R*eOC(u),a=1-u;c.globalCompositeOperation='lighter';for(let k=0;k<3;k++){c.globalAlpha=(0.55-k*0.15)*a;c.strokeStyle=k?'#c8f08a':'#f4ffe8';c.lineWidth=k?2:3.2;c.beginPath();c.arc(o.x,o.y,Math.max(1,r-k*14),0,TAU);c.stroke();}
      c.globalAlpha=0.12*a;c.lineWidth=o.band;c.strokeStyle='#9be07a';c.beginPath();c.arc(o.x,o.y,Math.max(1,r),0,TAU);c.stroke();}
    else if(o.k==='thorn'){const x2=o.x+Math.cos(o.a)*o.len,y2=o.y+Math.sin(o.a)*o.len;
      if(!o.done){const k=o.t/o.tel;c.globalCompositeOperation='lighter';c.globalAlpha=0.4*k;c.strokeStyle='#bff5d6';c.lineWidth=2;c.lineCap='round';c.setLineDash([2,9]);c.lineDashOffset=-t*30;c.beginPath();c.moveTo(o.x,o.y);c.lineTo(x2,y2);c.stroke();c.setLineDash([]);dg('#c8ffe0',o.x,o.y,18*k,0.5*k);}
      else{const k=eOC(clamp((o.t-o.tel)/0.18,0,1)),fa=clamp((o.dur-o.t)/0.35,0,1),ex=lerp(o.x,x2,k),ey=lerp(o.y,y2,k),nx=-Math.sin(o.a),ny=Math.cos(o.a),n=20,P=[];
        for(let s=0;s<=n;s++){const v=s/n,w=Math.sin(v*7+o.ph-t*5)*6*Math.sin(v*Math.PI);P.push([lerp(o.x,ex,v)+nx*w,lerp(o.y,ey,v)+ny*w]);}const N=pnorm(P);
        c.globalCompositeOperation='lighter';c.fillStyle='#5fd6a0';c.globalAlpha=0.16*fa;ribbon(c,P,22,12,N);
        c.globalCompositeOperation='source-over';c.globalAlpha=0.9*fa;c.fillStyle='#3f9c7a';ribbon(c,P,11,4,N);c.fillStyle='#8fe0b4';c.globalAlpha=0.95*fa;ribbon(c,P,6.5,2.4,N);
        c.globalCompositeOperation='lighter';c.fillStyle='#effff5';c.globalAlpha=0.45*fa;ribbon(c,P,2.4,1,N);
        c.globalCompositeOperation='source-over';for(let s=2;s<n;s+=3){const v=s/n;if(v>k)break;const sd=(s/3|0)%2?1:-1,px=P[s][0]+N[s][0]*4*sd,py=P[s][1]+N[s][1]*4*sd;
          if((s/3|0)%2)softBloom(c,px,py,4.4,t*0.6+s,fa,s%2?'#ffd8e8':'#fff4ee');else leaf(c,px,py,o.a+sd*1.1,10,4.4,'#4fb488','#bff4d4',0.9*fa);}
        c.globalCompositeOperation='lighter';dg('#d8ffe8',ex,ey,22,0.55*fa);dg('#ffffff',ex,ey,5,0.6*fa);}}
    else if(o.k==='spore'&&!o.done){c.globalCompositeOperation='lighter';dg('#ffe98a',o.x,o.y,20,0.7);dg('#ffffff',o.x,o.y,5,1);c.globalAlpha=0.25;c.strokeStyle='#fff0a0';c.lineWidth=1;c.beginPath();c.arc(o.tx,o.ty,o.r*(1-u*0.6),0,TAU);c.stroke();}}
  c.restore();}

/* ================= 3. 불씨 군단 ================= */
function spawnEmber(x,y){const K=CONFIG.SKILL.wisp;if(run.wisps.filter(w=>!w.dead&&!w.proc).length>=K.legionMax)return;const a=rnd(TAU);
  run.wisps.push({x:x,y:y,vx:Math.cos(a)*160,vy:Math.sin(a)*160,t:0,dur:K.emberT,tgt:null,last:null,cd:0.2,ev:6,ph:rnd(TAU),proc:false,ember:true,trail:[],dead:false});
  ring(x,y,4,30,0.3,'#9fe8ff',1.4,{a:0.9});burst(x,y,'#7fd8ff',6,120,0.35,1.6);}
SKILL_RECAST.wisp=s=>{if(s.evo<6||run.shK!==1||run.wrec)return false;const ws=run.wisps.filter(w=>!w.dead&&!w.proc);if(ws.length<2)return false;
  for(const w of ws)w.rec=true;run.wrec={t:0};sfx('ray');ring(S.mx,S.my,160,10,0.38,'#7fd8ff',2,{a:0.9});return true;};
function updWispRecall(dt){const r=run.wrec;if(!r)return;r.t+=dt;if(r.t<0.38)return;run.wrec=null;const K=CONFIG.SKILL.wisp,ws=run.wisps.filter(w=>!w.dead&&w.rec),n=ws.length;if(!n)return;
  for(const w of ws)w.dead=true;const x=S.mx,y=S.my,R=K.recallR*(1+0.02*n),D=skillDmg(K.recall)*(1+K.recallPer*n)*sumMul();
  aoe(x,y,R,D,'wisp',null);inCircle(x,y,R,c=>{if(!c.isBoss&&!c.isLure){c.wb=K.burnT*1.5;if(!(c.wbT>0))c.wbT=0.3;}});
  sfx('flare');shake(0.45);flash(0.18);for(let i=0;i<4;i++)ring(x,y,10,R*(0.7+i*0.15),0.5+i*0.06,i%2?'#3f7fff':'#bff0ff',2.6-i*0.4,{a:1,delay:i*0.05});
  glowFx(x,y,R*1.2,'#7fd8ff',0.5,0.9);for(let k=0;k<50;k++){const a=rnd(TAU),s=rnd(80,420);part(x,y,Math.cos(a)*s,Math.sin(a)*s-40,rnd(0.5,1),k%3?'#7fd8ff':'#e8f8ff',rnd(1.5,3),1.3,-40);}}

/* ================= 4. 초승달 조준 ================= */
function cresAimRes(m){const K=CONFIG.SKILL.crescent,dx=S.mx-m.x,dy=S.my-m.y,d=Math.hypot(dx,dy),ev=m.s.evo;
  if(d<28){const sp=densest(1)[0],a=sp&&Math.hypot(sp.x-m.x,sp.y-m.y)>30?Math.atan2(sp.y-m.y,sp.x-m.x):m.a0;
    return{a:a,rng:ev>=6&&sp?clamp(Math.hypot(sp.x-m.x,sp.y-m.y)*1.05+10,150,K.range):K.range,auto:true};}
  return{a:Math.atan2(dy,dx),rng:ev>=6?clamp(d,150,K.range):K.range,auto:false};}
function updCresAim(dt){const m=run.caim;if(!m)return;m.t+=dt;if(run.ended||run.dying>=0||!run.skills.includes(m.s)){run.caim=null;return;}
  if(!S.keys[m.key]||m.t>=4){run.caim=null;castCrescent(m.s,m.x,m.y,cresAimRes(m));}}
function drawCresAim(c){const m=run.caim;if(!m)return;const K=CONFIG.SKILL.crescent,r=cresAimRes(m),t=run.clock,n=m.s.evo>=1?2:1,k=Math.min(1,m.t/0.15);
  c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
  dg('#cfdcff',m.x,m.y,34,0.5*k);c.globalAlpha=0.6*k;c.strokeStyle='#e8eeff';c.lineWidth=1.2;c.beginPath();c.arc(m.x,m.y,16+Math.sin(t*8)*2,0,TAU);c.stroke();
  for(let i=0;i<n;i++){const a=r.a+(n>1?(i?1:-1)*K.spread:0),sd=n>1?(i?1:-1):1,ca=Math.cos(a),sa=Math.sin(a),P=[];
    for(let s=0;s<=24;s++){const p=s/24,e=Math.sin(p*Math.PI/2),lat=Math.sin(p*Math.PI)*34*sd;P.push([m.x+ca*r.rng*e-sa*lat,m.y+sa*r.rng*e+ca*lat]);}
    const ln=()=>{c.beginPath();c.moveTo(P[0][0],P[0][1]);for(const q of P)c.lineTo(q[0],q[1]);c.stroke();};
    c.globalAlpha=0.16*k;c.lineWidth=12;c.strokeStyle='#cfdcff';ln();
    c.globalAlpha=0.85*k;c.lineWidth=1.6;c.strokeStyle='#ffffff';c.setLineDash([10,8]);c.lineDashOffset=-t*60;ln();c.setLineDash([]);
    const E=P[P.length-1];c.save();c.translate(E[0],E[1]);c.rotate(t*10*sd);c.globalAlpha=0.75*k;c.fillStyle='#dfe8ff';crescentPath(c,K.R*(m.s.evo>=4?K.big:1));c.fill();c.restore();dg('#dfe8ff',E[0],E[1],30,0.5*k);
    if(m.s.evo>=6){c.globalAlpha=0.35*k;c.strokeStyle='#ffffff';c.lineWidth=1;c.setLineDash([3,7]);c.lineDashOffset=t*30;c.beginPath();c.arc(E[0],E[1],K.ringR,0,TAU);c.stroke();c.setLineDash([]);}
    c.globalAlpha=0.22*k;c.strokeStyle='#9fb8ff';c.lineWidth=1;c.setLineDash([2,9]);c.beginPath();c.moveTo(E[0],E[1]);c.quadraticCurveTo((E[0]+S.mx)/2+(E[1]-S.my)*0.15*sd,(E[1]+S.my)/2-(E[0]-S.mx)*0.15*sd,S.mx,S.my);c.stroke();c.setLineDash([]);}
  if(r.auto){c.globalAlpha=0.5*k;c.fillStyle='#e8eeff';c.font='600 11px system-ui, sans-serif';c.textAlign='center';c.fillText('자동 조준 — 마우스를 끌어 방향을 정하세요',m.x,m.y-30);}
  c.restore();}

/* ---- 매 프레임 ---- */
function updFeats(dt){updPrismG(dt);updTreeFx(dt);updWispRecall(dt);updCresAim(dt);}
function drawFeats(c){drawTreeFx(c);drawCresAim(c);drawPrismG(c);}
