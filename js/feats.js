'use strict';
/* ABYSS LANTERN — 만렙 스킬 개편
   1. 프리즘 VI 분광 폭주: 게이지형 (처치로 충전, 누르고 있는 동안 소모)
   2. 고대 수목 · 세계수: 돌아가며 펼치는 공격 패턴 (꽃잎 폭풍 · 공명파 · 가시 채찍 · 포자 폭탄)
   3. 도깨비불 VI 불씨 군단: 처치하면 불씨가 태어나고, 다시 누르면 모두 모여 터진다
   4. 초승달 칼날: 키를 누르고 있으면 경로가 보이고, 마우스로 방향을 정해 떼면 던진다 */
Object.assign(CONFIG.SKILL.prism,{g:{kill:1.2,cap:4.5,idle:0.9,boss:2.6,drain:16,min:8,tick:0.1,dmg:1.6,ramp:2,w0:4,w1:28,finR:300,fin:50}});
Object.assign(CONFIG.SKILL.seed,{pat:2.2,pPetal:0.8,pSonic:1.3,pThorn:2,pSpore:1.6});
Object.assign(CONFIG.SKILL.wisp,{legionN:6,legionMax:12,emberT:3,splashR:55,splash:0.4,recallR:190,recall:5,recallPer:0.08});
Object.assign(EF.ygg,{pat:1.1,pPetal:4,pSonic:6,pThorn:10,pSpore:7});
const PG=CONFIG.SKILL.prism.g;

/* ================= 1. 프리즘 분광 폭주 ================= */
function prismG(){if(!run.skills)return null;const s=run.skills.find(k=>k.id==='prism');return s&&s.evo>=6?s:null;}
function pgMode(s){return!!s&&!s.fusion&&s.id==='prism'&&s.evo>=6;}
SKILL_RECAST.prism=s=>{if(s.evo<6)return false;if(run.shK!==1)return true;if(!run.pg&&(s.g||0)>=PG.min)pgStart(s);return true;};
function pgStart(s){run.pg={s:s,key:s.key,t:0,prog:0,tick:0,em:[],ph:-1,sw:rnd(TAU)};sfx('prism');ring(S.mx,S.my,70,8,0.3,'#ffffff',2,{a:1});}
function pgPhase(p){return p<20?0:p<50?1:p<90?2:3;}
function pgEmit(ph){if(ph===0)return[[0,S.my],[W,S.my]];if(ph===1)return[[S.mx,0],[S.mx,H]];if(ph===2)return[[0,0],[W,0],[0,H],[W,H]];return null;}
function pgTick(p,ph,q){const D=skillDmg(PG.dmg)*(1+PG.ramp*q),w=lerp(PG.w0,PG.w1,q),cs=run.creatures,b=run.boss;
  for(const e of p.em){const g=e.seg;if(!g)continue;
    for(let i=0;i<cs.length;i++){const c=cs[i];if(c.dead||segDist(c.x,c.y,g[0],g[1],g[2],g[3])>w/2+c.r)continue;crystallize(c);ignite(c);beamDmg(c,D,'skill',p);}
    if(bossUp()){const l=b.lure;if(segDist(l.x,l.y,g[0],g[1],g[2],g[3])<=w/2+l.r){ignite(b);beamDmg(l,D,'skill',p);}else if(segDist(b.x,b.y,g[0],g[1],g[2],g[3])<=w/2+CONFIG.BOSS.ry*0.8){ignite(b);beamDmg(b,D,'skill',p);}}}}
function pgBurst(p){const q=p.prog/100,x=S.mx,y=S.my,R=PG.finR*(0.7+0.3*q),D=skillDmg(PG.fin)*(1+PG.ramp*q)/(1+PG.ramp);
  aoe(x,y,R,D,'skill',null);for(let k=0;k<6;k++)lineHit(x,y,p.sw+k*Math.PI/6,D*0.3,10);
  sfx('collapse');shake(0.7);flash(0.35);run.hitstop=Math.max(run.hitstop,0.05);
  for(let i=0;i<6;i++)ring(x,y,12,R*(0.6+i*0.12),0.6+i*0.06,HUES[i*2],3-i*0.3,{a:1,delay:i*0.04});ring(x,y,R*1.1,10,0.35,'#ffffff',2,{a:0.8});
  for(let k=0;k<80;k++){const a=rnd(TAU),s=rnd(120,560);part(x,y,Math.cos(a)*s,Math.sin(a)*s,rnd(0.5,1.1),pick(HUES),rnd(1.5,3.2),2,0);}
  pgFx().push({k:'burst',x:x,y:y,R:R,t:0,dur:0.9,a:p.sw});}
function pgFx(){return run.pgfx||(run.pgfx=[]);}
function pgEnd(p){if(p.em.length)pgFx().push({k:'fade',em:p.em.map(e=>({x:e.x,y:e.y,seg:e.seg,i:e.i})),w:lerp(PG.w0,PG.w1,p.prog/100),t:0,dur:0.3});}
function updPrismG(dt){const s=prismG();
  if(s){if(!(s.g>=0))s.g=0;const dk=run.kills-(run.pgK===undefined?run.kills:run.pgK);run.pgK=run.kills;
    s.gq=Math.min(40,(s.gq||0)+Math.max(0,dk)*PG.kill);
    if(!run.pg){const kq=Math.min(s.gq,PG.cap*dt);s.gq-=kq;s.g=Math.min(100,s.g+kq+dt*(PG.idle+(bossUp()?PG.boss:0)));}
    if(s.g>=100&&!s.full){s.full=true;s.blink=0.6;sfx('ready');}if(s.g<99)s.full=false;}
  const fx=pgFx();for(const f of fx)f.t+=dt;run.pgfx=fx.filter(f=>f.t<f.dur);
  const p=run.pg;if(!p)return;if(!s||p.s!==s||run.ended||run.dying>=0){run.pg=null;return;}
  p.t+=dt;const held=!!S.keys[p.key];
  if(held&&p.prog<100&&s.g>0){const d=Math.min(s.g,PG.drain*dt);s.g-=d;p.prog=Math.min(100,p.prog+d);}
  if(p.prog>=90&&(p.prog>=100||!held||s.g<=0.01)){pgBurst(p);run.pg=null;return;}
  if(!held||s.g<=0.01){pgEnd(p);run.pg=null;return;}
  const ph=pgPhase(p.prog),q=p.prog/100;
  if(ph!==p.ph){const tg=pgEmit(ph),old=p.em;p.ph=ph;
    if(tg){p.em=tg.map((v,i)=>{let o=null,bd=1e9;for(const e of old){const d=Math.hypot(e.x-v[0],e.y-v[1]);if(d<bd){bd=d;o=e;}}return{x:o?o.x:v[0],y:o?o.y:v[1],i:i,seg:null};});
      sfx('shard');for(const v of tg)ring(clamp(v[0],8,W-8),clamp(v[1],8,H-8),6,46,0.35,'#ffffff',1.6,{a:0.9});}
    else{p.core=0;spaceSfx('charge',1);}}
  if(ph<3){const tg=pgEmit(ph),sw=Math.sin(p.t*2.2)*Math.min(300,W*0.36);
    for(const e of p.em){let tx=tg[e.i][0],ty=tg[e.i][1],kx=12,ky=12;
      if(ph===0){ky=3.2;}else if(ph===1){tx=clamp(S.mx+(e.i?-sw:sw),0,W);}
      e.x+=(tx-e.x)*Math.min(1,dt*kx);e.y+=(ty-e.y)*Math.min(1,dt*ky);
      const a=Math.atan2(S.my-e.y,S.mx-e.x),o=[];rayPath(e.x,e.y,a,0,o);e.seg=o[0]?[e.x,e.y,o[0][2],o[0][3]]:null;}
    p.tick-=dt;if(p.tick<=0){p.tick+=PG.tick;pgTick(p,ph,q);}
    if(Math.random()<(0.5+q)*S.pmul)for(const e of p.em){if(!e.seg)continue;const u=Math.random(),g=e.seg;part(lerp(g[0],g[2],u),lerp(g[1],g[3],u),rnd(-30,30),rnd(-30,30),0.35,pick(HUES),1.4+q*1.6,2,0);}}
  else{p.core+=dt;for(const e of p.em){e.x+=(S.mx-e.x)*Math.min(1,dt*7);e.y+=(S.my-e.y)*Math.min(1,dt*7);e.seg=[e.x,e.y,S.mx,S.my];}
    p.tick-=dt;if(p.tick<=0){p.tick+=PG.tick;pgTick(p,ph,q);}
    if(Math.random()<1.5*S.pmul){const a=rnd(TAU),d=rnd(90,160);part(S.mx+Math.cos(a)*d,S.my+Math.sin(a)*d,-Math.cos(a)*d*2.4,-Math.sin(a)*d*2.4,0.4,pick(HUES),2.2,0,0);}}}
function prismGem(c,x,y,r,rot,a){c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha=a;
  const g=c.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#ff9ad0');g.addColorStop(0.35,'#fff3a8');g.addColorStop(0.65,'#9fffd8');g.addColorStop(1,'#a8b8ff');
  c.fillStyle=g;c.globalAlpha=a*0.55;c.beginPath();c.moveTo(0,-r);c.lineTo(r*0.62,0);c.lineTo(0,r);c.lineTo(-r*0.62,0);c.closePath();c.fill();
  c.globalAlpha=a;c.strokeStyle='#ffffff';c.lineWidth=1.4;c.stroke();c.globalAlpha=a*0.6;c.lineWidth=0.8;c.beginPath();c.moveTo(0,-r);c.lineTo(0,r);c.moveTo(-r*0.62,0);c.lineTo(r*0.62,0);c.stroke();c.restore();}
function pgBeam(c,g,w,i,a,t){const dx=g[2]-g[0],dy=g[3]-g[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,ln=(ox,oy)=>{c.beginPath();c.moveTo(g[0]+ox,g[1]+oy);c.lineTo(g[2]+ox,g[3]+oy);c.stroke();};
  c.globalAlpha=0.14*a;c.lineWidth=w*3;c.strokeStyle=HUES[(Math.floor(t*10)+i*3)%12];ln(0,0);
  const sp=w*0.32+1;c.globalAlpha=0.4*a;c.lineWidth=Math.max(1,w*0.5);c.strokeStyle='#ff6a9a';ln(nx*sp,ny*sp);c.strokeStyle='#5ad8ff';ln(-nx*sp,-ny*sp);
  c.globalAlpha=0.95*a;c.strokeStyle='#ffffff';c.lineWidth=Math.max(1.2,w*0.42);ln(0,0);}
function drawPrismG(c){const t=run.clock,p=run.pg;c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
  for(const f of run.pgfx||[]){const u=f.t/f.dur;
    if(f.k==='fade'){for(const e of f.em){if(e.seg)pgBeam(c,e.seg,f.w*(1-u),e.i,1-u,t);prismGem(c,e.x,e.y,12,t*2+e.i,1-u);}}
    else{const a=1-u;dg('#ffffff',f.x,f.y,f.R*(0.4+0.8*u),0.5*a*a);
      for(let k=0;k<12;k++){const an=f.a+k*Math.PI/6,L=Math.hypot(W,H)*eOC(u*1.6);c.globalAlpha=0.5*a;c.strokeStyle=HUES[k];c.lineWidth=8*a+1;c.beginPath();c.moveTo(f.x,f.y);c.lineTo(f.x+Math.cos(an)*L,f.y+Math.sin(an)*L);c.stroke();
        c.globalAlpha=0.9*a;c.strokeStyle='#ffffff';c.lineWidth=1.5*a+0.5;c.stroke();}}}
  if(p){const q=p.prog/100,w=lerp(PG.w0,PG.w1,q),ph=pgPhase(p.prog);
    for(const e of p.em){if(e.seg)pgBeam(c,e.seg,ph===3?w*(1-clamp(p.core/0.6,0,0.85)):w,e.i,1,t);dg(HUES[(e.i*3+Math.floor(t*6))%12],e.x,e.y,28+w,0.6);prismGem(c,e.x,e.y,10+q*10,t*2.4+e.i,1);}
    const cx=S.mx,cy=S.my;dg('#ffffff',cx,cy,22+w*1.6,0.7);
    if(ph===3){const k=clamp(p.core/0.6,0,1);dg('#ffffff',cx,cy,40+k*120,0.4+0.5*k);for(let i=0;i<3;i++){c.globalAlpha=0.7*k;c.strokeStyle=HUES[(i*4+Math.floor(t*14))%12];c.lineWidth=2;c.beginPath();c.arc(cx,cy,(1-((t*2.4+i/3)%1))*(120+60*k),0,TAU);c.stroke();}
      prismGem(c,cx,cy,14+k*18,t*6,1);}
    /* 커서 둘레 게이지 */
    const g=p.s.g/100;c.globalAlpha=0.25;c.strokeStyle='#ffffff';c.lineWidth=3;c.beginPath();c.arc(cx,cy,34,0,TAU);c.stroke();
    c.globalAlpha=0.95;c.strokeStyle=HUES[Math.floor(t*12)%12];c.lineWidth=3;c.beginPath();c.arc(cx,cy,34,-Math.PI/2,-Math.PI/2+TAU*g);c.stroke();}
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
        for(let k=0;k<10;k++){const u=Math.random();part(lerp(o.x,x2,u),lerp(o.y,y2,u),rnd(-40,40),rnd(-60,0),0.5,k%2?'#c8f08a':'#6fae5a',1.6,1.2,40);}}}
    else if(o.k==='spore'){const u=clamp(o.t/o.dur,0,1);o.x=lerp(o.x0,o.tx,u);o.y=lerp(o.y0,o.ty,u)-Math.sin(u*Math.PI)*120;
      if(!o.done&&u>=1){o.done=true;aoe(o.tx,o.ty,o.r,o.d,o.src,null);ring(o.tx,o.ty,8,o.r,0.4,'#fff0a0',2,{a:0.9});burst(o.tx,o.ty,'#fff3b0',14,200,0.5,2,-20);dg('#ffe98a',o.tx,o.ty,o.r,0.5);}}}
  run.tfx=L.filter(o=>o.t<(o.k==='spore'?o.dur+0.05:o.dur));}
function drawTreeFx(c){const L=run.tfx;if(!L||!L.length)return;const t=run.clock;c.save();
  for(const o of L){if(o.t<0)continue;const u=o.t/o.dur;
    if(o.k==='petal'){const a=Math.min(1,(o.dur-o.t)/0.3);c.globalCompositeOperation='lighter';dg(o.c,o.x,o.y,14,0.4*a);c.globalCompositeOperation='source-over';leaf(c,o.x,o.y,o.rot,9,4.2,'#b0507a',o.c,0.95*a);}
    else if(o.k==='sonic'){const r=o.R*eOC(u),a=1-u;c.globalCompositeOperation='lighter';for(let k=0;k<3;k++){c.globalAlpha=(0.55-k*0.15)*a;c.strokeStyle=k?'#c8f08a':'#f4ffe8';c.lineWidth=k?2:3.2;c.beginPath();c.arc(o.x,o.y,Math.max(1,r-k*14),0,TAU);c.stroke();}
      c.globalAlpha=0.12*a;c.lineWidth=o.band;c.strokeStyle='#9be07a';c.beginPath();c.arc(o.x,o.y,Math.max(1,r),0,TAU);c.stroke();}
    else if(o.k==='thorn'){const x2=o.x+Math.cos(o.a)*o.len,y2=o.y+Math.sin(o.a)*o.len;
      if(!o.done){const k=o.t/o.tel;c.globalCompositeOperation='lighter';c.globalAlpha=0.35*k;c.strokeStyle='#c8f08a';c.lineWidth=1;c.setLineDash([5,7]);c.lineDashOffset=-t*40;c.beginPath();c.moveTo(o.x,o.y);c.lineTo(x2,y2);c.stroke();c.setLineDash([]);}
      else{const k=clamp((o.t-o.tel)/0.12,0,1),fa=clamp((o.dur-o.t)/0.3,0,1),ex=lerp(o.x,x2,k),ey=lerp(o.y,y2,k),nx=-Math.sin(o.a),ny=Math.cos(o.a);
        c.globalCompositeOperation='source-over';c.globalAlpha=0.9*fa;c.strokeStyle='#22402a';c.lineWidth=7;c.lineCap='round';c.beginPath();
        for(let s=0;s<=20;s++){const v=s/20,w=Math.sin(v*14+o.ph)*5;c.lineTo(lerp(o.x,ex,v)+nx*w,lerp(o.y,ey,v)+ny*w);}c.stroke();
        c.globalCompositeOperation='lighter';c.strokeStyle='#c8f08a';c.lineWidth=2;c.globalAlpha=0.8*fa;c.stroke();
        c.fillStyle='#e8ffd0';for(let s=1;s<10;s++){const v=s/10;if(v>k)break;const px=lerp(o.x,ex,v),py=lerp(o.y,ey,v),sd=s%2?1:-1;c.globalAlpha=0.85*fa;c.beginPath();c.moveTo(px+nx*4*sd,py+ny*4*sd);c.lineTo(px+nx*13*sd+Math.cos(o.a)*3,py+ny*13*sd+Math.sin(o.a)*3);c.lineTo(px+Math.cos(o.a)*7,py+Math.sin(o.a)*7);c.closePath();c.fill();}
        dg('#c8f08a',ex,ey,26,0.7*fa);}}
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
