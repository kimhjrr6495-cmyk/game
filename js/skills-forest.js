'use strict';
/* ABYSS LANTERN — 숲 스킬 — 덩굴 채찍 · 씨앗 심기 · 도깨비불
   수치는 CONFIG.SKILL.vine / seed / wisp. 묶기·홀림은 일반 몬스터만 (보스·이벤트 몹은 피해만 받는다). */
function canCC(c){return c&&!c.sp&&!c.isLure&&!c.isBoss;}
function rootT(t){return t*(harmTier('forest')>=3?CONFIG.FOREST.forestRoot:1);}
function sumMul(){return harmTier('forest')>=2?CONFIG.FOREST.forestSum:1;}
/* 선분 근처의 몬스터마다 cb (보스는 따로) */
function segEach(x1,y1,x2,y2,hw,cb){const mx=(x1+x2)/2,my=(y1+y2)/2,r=Math.hypot(x2-x1,y2-y1)/2+hw;inCircle(mx,my,r,c=>{if(segDist(c.x,c.y,x1,y1,x2,y2)<=hw+c.r)cb(c);});}
function segBoss(x1,y1,x2,y2,hw){if(!bossUp())return null;const b=run.boss,B=CONFIG.BOSS;if(segDist(b.lure.x,b.lure.y,x1,y1,x2,y2)<=hw+B.lureR)return b.lure;if(segDist(b.x,b.y,x1,y1,x2,y2)<=hw+B.ry*0.8)return b;return null;}

/* ================= 덩굴 채찍 ================= */
function castVine(s,x,y){const K=CONFIG.SKILL.vine,ev=s.evo,n=ev>=3?K.n3:K.n,a0=rnd(TAU),cast={drain:0,evo:ev,boss:false};sfx('lure');
  for(let i=0;i<n;i++)run.vines.push({x:x,y:y,a:a0+i*TAU/n+rnd(-0.15,0.15),len:K.len*rnd(0.9,1.12),t:0,curl:rnd(-1,1),hit:new Set(),root:ev>=3?K.root3:K.root,cast:cast,grown:false,o:i===0,dead:false});
  ring(x,y,8,60,0.35,SKILLS.vine.color,2,{a:0.8});burst(x,y,'#6fd07a',10,160,0.4,2);
  if(ev>=6)schedule(K.worldDelay,()=>worldRoot(x,y));}
function vineTip(v){const K=CONFIG.SKILL.vine,p=Math.min(1,v.t/K.grow),L=v.len*(1-(1-p)*(1-p));return{x:v.x+Math.cos(v.a)*L,y:v.y+Math.sin(v.a)*L,p:p};}
function vineGrab(c,v){const K=CONFIG.SKILL.vine;damage(c,skillDmg(K.dmg),'vine',{x:v.x,y:v.y});
  if(!c.dead&&canCC(c)){const was=c.root>0;if(!was)c.rootT0=run.clock;c.root=Math.max(c.root||0,rootT(v.root));c.bloomOK=v.cast.evo>=5;
    if(!was&&v.cast.evo>=4&&v.cast.drain<K.drainMax){v.cast.drain+=K.drainPer;run.lantern=Math.min(run.lanternMax,run.lantern+K.drainPer);if(Math.random()<0.4*S.pmul)part(c.x,c.y,(S.mx-c.x)*1.5,(S.my-c.y)*1.5,0.5,'#b8ff9a',2,0.5,0);}}}
function updVines(dt){const K=CONFIG.SKILL.vine,vs=run.vines;
  for(let i=0;i<vs.length;i++){const v=vs[i];v.t+=dt;const tp=vineTip(v);
    if(v.t<=K.grow+0.05){segEach(v.x,v.y,tp.x,tp.y,K.hw,c=>{if(v.hit.has(c))return;v.hit.add(c);vineGrab(c,v);});
      if(!v.cast.boss){const h=segBoss(v.x,v.y,tp.x,tp.y,K.hw);if(h){v.cast.boss=true;damage(h,skillDmg(K.dmg),'vine',null);}}}
    if(!v.grown&&tp.p>=1){v.grown=true;if(v.cast.evo>=2)run.briars.push({x1:v.x,y1:v.y,x2:tp.x,y2:tp.y,t:K.briarT,tick:0,dead:false});}
    if(v.t>K.grow+K.hold+0.35)v.dead=true;}
  const bs=run.briars;for(let i=0;i<bs.length;i++){const b=bs[i];b.t-=dt;b.tick-=dt;if(b.t<=0){b.dead=true;continue;}
    if(b.tick<=0){b.tick+=K.briarTick;const d=skillDmg(K.briarDmg);segEach(b.x1,b.y1,b.x2,b.y2,K.hw,c=>{if(!c.sp)c.slow=Math.max(c.slow||0,0.3);damage(c,d,'vine',null);});}}
  const fl=run.vblooms;for(let i=0;i<fl.length;i++){const f=fl[i];f.t+=dt;if(f.t>1.2)f.dead=true;}
  const rn=run.vroots;for(let i=0;i<rn.length;i++){const r=rn[i];r.t+=dt;if(r.t>r.dur)r.dead=true;}}
/* 개화: 묶인 채 죽은 자리에서 꽃이 피어 주변을 다시 묶는다 */
function vineBloom(c){const K=CONFIG.SKILL.vine,gen=(c.bloomGen||0)+1,x=c.x,y=c.y;if(gen>K.bloomGen||run.vblooms.length>40)return;
  schedule(0.08,()=>{run.vblooms.push({x:x,y:y,t:0,r:K.bloomR,dead:false});dg('#ffc8e8',x,y,K.bloomR*0.6,0.3);
    inCircle(x,y,K.bloomR,o=>{damage(o,skillDmg(K.bloomDmg),'vine',null);if(!o.dead&&canCC(o)){o.root=Math.max(o.root||0,rootT(K.bloomRoot));o.bloomOK=true;o.bloomGen=gen;}});});}
/* 세계수의 뿌리: 커서에서 화면 끝까지 뿌리 그물이 뻗고, 화면 안 모든 일반 몬스터를 묶는다 */
function worldRoot(x,y){const K=CONFIG.SKILL.vine,segs=[],tips=[],L=Math.hypot(W,H);sfx('collapse');shake(0.35);flash(0.08);
  const grow=(px,py,a,len,d)=>{const n=Math.max(2,Math.round(len/70));let cx=px,cy=py;for(let k=0;k<n;k++){const aa=a+rnd(-0.35,0.35),l=len/n,nx=cx+Math.cos(aa)*l,ny=cy+Math.sin(aa)*l;segs.push([cx,cy,nx,ny,d+k]);
      if(d<3&&Math.random()<0.28)grow(nx,ny,a+rnd(0.5,1.1)*(Math.random()<0.5?-1:1),len*0.45,d+k+1);cx=nx;cy=ny;}tips.push([cx,cy]);};
  for(let i=0;i<8;i++)grow(x,y,i*TAU/8+rnd(-0.2,0.2),L*rnd(0.5,0.75),0);
  run.vroots.push({x:x,y:y,segs:segs,tips:tips,t:0,dur:2.8,dead:false});
  const d=skillDmg(K.worldDmg),cs=run.creatures,n=cs.length;
  for(let i=0;i<n;i++){const c=cs[i];if(c.dead||!onScreen(c))continue;const dl=Math.hypot(c.x-x,c.y-y)/1400;schedule(dl,()=>{if(c.dead)return;damage(c,d,'vine',null);if(!c.dead&&canCC(c)){c.root=Math.max(c.root||0,rootT(K.worldRoot));c.bloomOK=true;}});}
  if(bossUp())schedule(0.3,()=>{if(bossUp())damage(run.boss,d,'vine',null);});
  for(const t of tips)schedule(0.45+Math.hypot(t[0]-x,t[1]-y)/1400,()=>{run.vblooms.push({x:t[0],y:t[1],t:0,r:40,dead:false});});}

/* ================= 씨앗 심기 ================= */
function castSeed(s,x,y){const K=CONFIG.SKILL.seed,ev=s.evo;sfx('lure');
  if(ev>=6&&!run.seeds.some(q=>q.tree&&!q.dead)){run.seeds.push(mkSeed(x,y,ev,{tree:true,g:1,life:K.treeT}));ring(x,y,10,K.treeR,0.6,'#c8f08a',2,{a:0.9});burst(x,y,'#c8f08a',24,220,0.6,2.4);return;}
  const mx=ev>=3?K.max3:K.max,own=run.seeds.filter(q=>!q.dead&&!q.tree);if(own.length>=mx){own[0].dead=true;burst(own[0].x,own[0].y,'#6fae5a',8,90,0.4,1.6);}
  run.seeds.push(mkSeed(x,y,ev,{}));ring(x,y,4,40,0.3,SKILLS.seed.color,1.6,{a:0.8});burst(x,y,'#8a6a3a',6,80,0.35,1.6,120);seedPlant(x,y);}
/* 심는 순간 흙을 뚫고 뿌리가 솟는다 */
function seedPlant(x,y){const K=CONFIG.SKILL.seed;aoe(x,y,K.plantR,skillDmg(K.plantDmg)*sumMul(),'seed',null);ring(x,y,10,K.plantR,0.35,'#9be07a',1.4,{a:0.7});
  for(let k=0;k<7;k++){const a=k*TAU/7+rnd(-0.2,0.2),d=rnd(20,K.plantR*0.8);part(x+Math.cos(a)*d,y+Math.sin(a)*d,Math.cos(a)*30,-rnd(60,120),0.45,pick(['#9be07a','#c8f08a','#6f8a4a']),1.8,2,160);}}
function mkSeed(x,y,ev,o){const K=CONFIG.SKILL.seed;return Object.assign({x:x,y:y,t:0,g:0,life:K.life,ev:ev,shot:0.4,pol:K.bloomT*0.5,glw:0,slp:0,tree:false,gen:0,ph:rnd(TAU),dead:false},o);}
function seedEvo(){const s=run.skills.find(k=>k.id==='seed');return s?s.evo:-1;}
function seedShot(x,y,t,dmg,big){if(run.sproj.length>=80)return;const a=Math.atan2(t.y-y,t.x-x)+rnd(-0.5,0.5),sp=CONFIG.SKILL.seed.shotSpd*0.6;run.sproj.push({x:x,y:y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,tgt:t,dmg:dmg,life:1.6,big:!!big,dead:false});}
function updSeeds(dt){const K=CONFIG.SKILL.seed,qs=run.seeds,ev=seedEvo();
  for(let i=0;i<qs.length;i++){const q=qs[i];if(q.dead)continue;q.t+=dt;q.life-=dt;q.ev=Math.max(q.ev,ev);
    if(q.g<1){let rate=1/K.grow*(q.ev>=1?K.fertile:1);if(q.ev>=3&&qs.some(o=>o!==q&&!o.dead&&Math.hypot(o.x-q.x,o.y-q.y)<K.colonyR))rate*=K.colonyMul;q.g=Math.min(1,q.g+rate*dt);if(q.g>=1){ring(q.x,q.y,6,50,0.4,'#ffe8f6',1.6,{a:0.9});burst(q.x,q.y,'#ffd8f0',10,120,0.5,2);}}
    const D=sumMul();
    if(q.tree){q.shot-=dt;if(q.shot<=0){q.shot+=K.treeShot;for(let k=0;k<2;k++){const t=findTarget(q.x+rnd(-200,200),q.y+rnd(-200,200),'near',420,null);if(t)seedShot(q.x,q.y-30,t,skillDmg(K.treeDmg)*D,true);}}
      if(q.t>0.9){q.pat=(q.pat===undefined?0.4:q.pat)-dt;if(q.pat<=0){q.pat+=K.pat;const kd=TREE_PAT[(q.pi=(q.pi||0)+1)%4],cf={petal:K.pPetal,sonic:K.pSonic,thorn:K.pThorn,spore:K.pSpore}[kd];treeAtk(kd,q.x,kd==='petal'||kd==='spore'?q.y-70:q.y-20,skillDmg(cf)*D,1,'seed');}}
      if(Math.hypot(S.mx-q.x,S.my-q.y)<K.treeR)run.lantern=Math.min(run.lanternMax,run.lantern+K.treeHeal*dt);}
    else{q.shot-=dt;if(q.shot<=0){q.shot+=K.thornT;const n=q.g<0.5?1:q.g<1?2:3;const t=findTarget(q.x,q.y,'near',K.range,null);if(t)for(let k=0;k<n;k++)seedShot(q.x,q.y-8,t,skillDmg(K.thornDmg)*D,false);}}
    if(q.g>=1){q.pol-=dt;if(q.pol<=0){q.pol+=K.bloomT;const r=K.bloomR*(q.tree?1.4:1);aoe(q.x,q.y,r,skillDmg(K.bloomDmg)*D,'seed',null);ring(q.x,q.y,r*0.3,r,0.45,'#ffe0f2',1.4,{a:0.6});burst(q.x,q.y,'#fff0b8',8,r*2,0.6,1.6,-20);}
      if(q.ev>=2){q.glw-=dt;if(q.glw<=0){q.glw+=K.glowT;const t=findTarget(q.x,q.y,'hp',K.glowRange,null);if(t){run.rays.push({w:2,glow:true,x1:q.x,y1:q.y-10,x2:t.x,y2:t.y,t:0.22,max:0.22,col:'#ffe0a8',dead:false});beamDmg(t,skillDmg(K.glowDmg)*D,'seed',q);}}}}
    if(q.ev>=4&&q.g>=0.5){q.slp-=dt;if(q.slp<=0){q.slp+=K.sleepT;let k=0;inCircle(q.x,q.y,K.sleepR*(q.tree?1.6:1),c=>{if(k>=3||!canCC(c)||c.hp>c.maxHp*K.sleepHp)return;k++;run.vblooms.push({x:c.x,y:c.y,t:0.3,r:16,sleep:true,dead:false});damage(c,c.hp+1,'seed',null);});}}
    if(q.life<=0){q.dead=true;if(q.ev>=5&&!q.gen&&!q.tree){const r=K.burstR;aoe(q.x,q.y,r,skillDmg(K.burstDmg)*D,'seed',null);ring(q.x,q.y,8,r,0.35,'#c8f08a',2,{a:1});burst(q.x,q.y,'#c8f08a',16,220,0.5,2);
        for(let k=0;k<K.burstN;k++){const a=rnd(TAU),d=rnd(60,130);run.seeds.push(mkSeed(clamp(q.x+Math.cos(a)*d,20,W-20),clamp(q.y+Math.sin(a)*d,20,H-20),q.ev,{gen:1,g:0.3,life:K.life*0.6}));}}
      else burst(q.x,q.y,'#6f8a4a',6,60,0.5,1.6,60);}}
  const ps=run.sproj;for(let i=0;i<ps.length;i++){const p=ps[i];p.life-=dt;if(p.life<=0){p.dead=true;continue;}const t=p.tgt;
    if(t&&!t.dead){const dx=t.x-p.x,dy=t.y-p.y,d=Math.hypot(dx,dy)||1;if(d<(t.r||10)+8){p.dead=true;damage(t,p.dmg,'seed',null);sparks(p.x,p.y,p.big?'#e8ffb0':'#c8f08a',3,90,0.2,1.4);continue;}
      const k=Math.min(1,dt*8);p.vx+=(dx/d*K.shotSpd-p.vx)*k;p.vy+=(dy/d*K.shotSpd-p.vy)*k;}
    p.x+=p.vx*dt;p.y+=p.vy*dt;}}

/* ================= 도깨비불 ================= */
function castWisp(s,x,y){const K=CONFIG.SKILL.wisp,ev=s.evo,n=ev>=6?K.legionN:ev>=1?K.flock:K.n,dur=K.dur+(ev>=5?K.wander:0);sfx('ray');
  for(let i=0;i<n;i++){const a=i*TAU/n;run.wisps.push({x:x+Math.cos(a)*20,y:y+Math.sin(a)*20,vx:Math.cos(a)*120,vy:Math.sin(a)*120,t:0,dur:dur+rnd(-0.3,0.3),tgt:null,last:null,cd:0.15*i,ev:ev,ph:rnd(TAU),proc:false,trail:[],dead:false});}
  ring(x,y,6,50,0.4,SKILLS.wisp.color,1.6,{a:0.8});
}
function wispProcession(){const K=CONFIG.SKILL.wisp,dir=Math.random()<0.5?1:-1,y0=rnd(H*0.25,H*0.75),hit=new Set();
  for(let i=0;i<K.procN;i++){const x=dir>0?-40-i*30:W+40+i*30;run.wisps.push({x:x,y:y0,bx:x,by:y0,vx:dir*K.procSpd,vy:0,t:0,dur:9,ev:6,ph:i*0.55,proc:true,hit:hit,trail:[],dead:false});}}
function wispHit(w,c){const K=CONFIG.SKILL.wisp,D=sumMul();damage(c,skillDmg(w.proc?K.procDmg:K.dmg)*D,'wisp',{x:w.x,y:w.y});burst(c.x,c.y,'#9fe8ff',5,110,0.3,1.6);
  if(w.ev>=6&&!w.proc){aoe(c.x,c.y,K.splashR,skillDmg(K.splash)*D,'wisp',null);ring(c.x,c.y,6,K.splashR,0.3,'#7fd8ff',1.6,{a:0.8});dg('#3f7fff',c.x,c.y,K.splashR,0.3);}
  if(c.dead||c.isLure||c.isBoss)return;c.wb=K.burnT;if(!(c.wbT>0))c.wbT=0.5;if(w.ev>=3&&canCC(c)){c.beg=K.begT;if(!(c.begT>0))c.begT=0.5;}}
function updWisps(dt){const K=CONFIG.SKILL.wisp,ws=run.wisps;
  for(let i=0;i<ws.length;i++){const w=ws[i];w.t+=dt;if(w.rec){w.t=Math.min(w.t,w.dur-0.7);const k=Math.min(1,dt*11);w.x+=(S.mx-w.x)*k;w.y+=(S.my-w.y)*k;w.trail.push(w.x,w.y);if(w.trail.length>16)w.trail.splice(0,2);continue;}if(w.t>=w.dur){w.dead=true;continue;}
    if(w.proc){w.x+=w.vx*dt;w.y=w.by+Math.sin(w.t*2.2+w.ph)*60+Math.sin(w.x*0.004)*80;if((w.vx>0&&w.x>W+80)||(w.vx<0&&w.x<-80)){w.dead=true;continue;}
      if(w.x>-20&&w.x<W+20){inCircle(w.x,w.y,K.procR,c=>{if(w.hit.has(c))return;w.hit.add(c);wispHit(w,c);});if(bossUp()&&!w.hit.has(run.boss)){const h=bossHit(w.x,w.y,K.procR);if(h){w.hit.add(run.boss);damage(h===2?run.boss.lure:run.boss,skillDmg(K.procDmg),'wisp',null);}}}}
    else{w.cd-=dt;if(!w.tgt||w.tgt.dead||(w.tgt.isLure&&!bossUp())){w.tgt=(w.last&&findTarget(w.x,w.y,'near',700,new Set([w.last])))||findTarget(w.x,w.y,'near',700,null);}
      const t=w.tgt,sp=K.spd*(0.85+0.15*Math.sin(w.t*3+w.ph));
      if(t){const dx=t.x-w.x,dy=t.y-w.y,d=Math.hypot(dx,dy)||1;
        if(d<(t.r||10)+8&&w.cd<=0){wispHit(w,t);w.cd=K.hitCd;w.last=t;w.tgt=null;
          if(w.ev>=5){const n=findTarget(w.x,w.y,'near',500,new Set([t]));if(n){const a=rnd(TAU);ring(w.x,w.y,10,2,0.25,'#9fe8ff',1.4,{a:0.8});w.x=n.x+Math.cos(a)*(n.r+26);w.y=n.y+Math.sin(a)*(n.r+26);w.tgt=n;ring(w.x,w.y,2,14,0.25,'#9fe8ff',1.4,{a:0.8});w.trail.length=0;}}
          else{const a=Math.atan2(-dy,-dx)+rnd(-1,1);w.vx=Math.cos(a)*sp;w.vy=Math.sin(a)*sp;}}
        else{const k=Math.min(1,dt*(w.cd>0?1.5:4));w.vx+=(dx/d*sp-w.vx)*k;w.vy+=(dy/d*sp-w.vy)*k;}}
      else{const a=w.t*1.3+w.ph,tx=S.mx+Math.cos(a)*80,ty=S.my+Math.sin(a)*80,k=Math.min(1,dt*2);w.vx+=((tx-w.x)*2-w.vx)*k;w.vy+=((ty-w.y)*2-w.vy)*k;}
      w.x+=w.vx*dt;w.y+=w.vy*dt;}
    w.trail.push(w.x,w.y);if(w.trail.length>(w.proc?12:16))w.trail.splice(0,2);
    if(Math.random()<0.35*S.pmul)part(w.x+rnd(-3,3),w.y+rnd(-3,3),rnd(-12,12),rnd(-50,-20),0.45,Math.random()<0.6?'#7fd8ff':'#d8f4ff',rnd(1.2,2),1.5,-30);}}
/* 화상 · 홀림 (updCreatures에서 그 생물에 있을 때만 부른다) */
function forestMobTick(c,dt){const K=CONFIG.SKILL.wisp;
  if(c.wb>0){c.wb-=dt;c.wbT-=dt;if(Math.random()<0.15*S.pmul)part(c.x+rnd(-c.r,c.r)*0.6,c.y-c.r*0.3,rnd(-8,8),rnd(-50,-25),0.4,'#8fdcff',1.6,1,-20);if(c.wbT<=0){c.wbT+=0.5;damage(c,skillDmg(K.burnDps*0.5)*sumMul(),'wisp',null);}}
  if(c.beg>0&&!c.dead){c.beg-=dt;c.begT-=dt;if(c.begT<=0){c.begT+=0.5;const d=skillDmg(K.begDps*0.5)*sumMul();let n=0;inCircle(c.x,c.y,K.begR,o=>{if(o===c||n>=6)return;n++;damage(o,d,'wisp',null);});if(n&&Math.random()<0.5*S.pmul)ring(c.x,c.y,c.r,K.begR,0.3,'#b9a8ff',1,{a:0.5});}}}
/* 혼불 · 혼구슬 · 개화 — kill()에서 부른다 */
function forestSkillKill(c,src){const K=CONFIG.SKILL.wisp;
  if(c.wb>0&&run.wispEvo>=2){const x=c.x,y=c.y,n=findTarget(x,y,'near',K.soulR,new Set([c]));if(n&&!n.isLure){run.rays.push({w:1.4,x1:x,y1:y,x2:n.x,y2:n.y,t:0.25,max:0.25,col:'#7fd8ff',dead:false});n.wb=K.burnT;if(!(n.wbT>0))n.wbT=0.3;}}
  if(src==='wisp'&&run.wispEvo>=6)spawnEmber(c.x,c.y);
  if(src==='wisp'&&run.wispEvo>=4&&Math.random()<K.orbChance){spawnMote(c.x,c.y,Z().lum*K.orbLum*lumMul(),'#bfe8ff');ring(c.x,c.y,4,26,0.4,'#bfe8ff',1.6,{a:0.9});dg('#bfe8ff',c.x,c.y,30,0.5);}
  if(c.root>0&&c.bloomOK&&run.vineEvo>=5)vineBloom(c);}

SKILL_CAST.vine=castVine;SKILL_CAST.seed=castSeed;SKILL_CAST.wisp=castWisp;

/* ================= 그림 ================= */
/* 공용 도형 — 굵기가 줄어드는 리본, 잎, 꽃잎, 불꽃 */
function pnorm(P){const n=P.length,N=[];for(let i=0;i<n;i++){const a=P[i>0?i-1:0],b=P[i<n-1?i+1:n-1];let dx=b[0]-a[0],dy=b[1]-a[1];const d=Math.hypot(dx,dy)||1;N.push([-dy/d,dx/d]);}return N;}
function ribbon(c,P,w0,w1,N){const n=P.length;if(n<2)return;N=N||pnorm(P);c.beginPath();
  for(let i=0;i<n;i++){const w=(w0+(w1-w0)*i/(n-1))/2;c.lineTo(P[i][0]+N[i][0]*w,P[i][1]+N[i][1]*w);}
  for(let i=n-1;i>=0;i--){const w=(w0+(w1-w0)*i/(n-1))/2;c.lineTo(P[i][0]-N[i][0]*w,P[i][1]-N[i][1]*w);}c.closePath();c.fill();}
function polyline(c,P){c.beginPath();c.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)c.lineTo(P[i][0],P[i][1]);}
function leaf(c,x,y,a,L,Wd,dark,light,al){if(!(L>0.5)||!(al>0.01))return;const ca=Math.cos(a),sa=Math.sin(a),X=(u,v)=>x+ca*u-sa*v,Y=(u,v)=>y+sa*u+ca*v;c.globalAlpha=al;
  c.fillStyle=dark;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(X(L*0.45,Wd),Y(L*0.45,Wd),X(L,0),Y(L,0));c.quadraticCurveTo(X(L*0.45,-Wd),Y(L*0.45,-Wd),x,y);c.fill();
  c.fillStyle=light;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(X(L*0.45,-Wd),Y(L*0.45,-Wd),X(L,0),Y(L,0));c.quadraticCurveTo(X(L*0.5,-Wd*0.12),Y(L*0.5,-Wd*0.12),x,y);c.fill();}
function petals(c,x,y,n,R,w,rot,col,al){c.fillStyle=col;c.globalAlpha=al;c.beginPath();
  for(let k=0;k<n;k++){const a=rot+k*TAU/n,ca=Math.cos(a),sa=Math.sin(a);c.moveTo(x,y);c.quadraticCurveTo(x+ca*R*0.55-sa*w,y+sa*R*0.55+ca*w,x+ca*R,y+sa*R);c.quadraticCurveTo(x+ca*R*0.55+sa*w,y+sa*R*0.55-ca*w,x,y);}c.fill();}
/* 꽃: pal = [바깥 꽃잎, 안쪽 꽃잎, 빛] */
function flower(c,x,y,R,rot,al,pal){if(!(R>0.5))return;c.globalCompositeOperation='source-over';
  petals(c,x,y,8,R,R*0.36,rot,pal[0],0.9*al);petals(c,x,y,5,R*0.72,R*0.3,rot+0.35,pal[1],0.95*al);
  c.globalCompositeOperation='lighter';petals(c,x,y,5,R*0.55,R*0.16,rot+0.35,'#ffffff',0.25*al);
  c.globalCompositeOperation='source-over';c.globalAlpha=al;c.fillStyle='#e8a83a';c.beginPath();c.arc(x,y,R*0.22,0,TAU);c.fill();c.fillStyle='#ffe08a';c.beginPath();c.arc(x-R*0.05,y-R*0.05,R*0.15,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';c.fillStyle='#fff6c8';for(let k=0;k<7;k++){const a=rot*1.7+k*TAU/7;c.globalAlpha=0.8*al;c.fillRect(x+Math.cos(a)*R*0.3-0.8,y+Math.sin(a)*R*0.3-0.8,1.6,1.6);}
  dg(pal[2],x,y,R*1.7,0.32*al);}
/* 불꽃: (ux,uy) 꼬리 방향, R 머리 반지름, L 꼬리 길이, wob 꼬리 흔들림 */
function flame(c,x,y,ux,uy,R,L,wob,col,al){if(!(al>0.01))return;const px=-uy,py=ux,tx=x+ux*L+px*wob,ty=y+uy*L+py*wob,a1=Math.atan2(-py,-px);c.globalAlpha=al;c.fillStyle=col;c.beginPath();c.moveTo(x+px*R,y+py*R);
  c.quadraticCurveTo(x+ux*L*0.45+px*R*0.95+px*wob*0.3,y+uy*L*0.45+py*R*0.95+py*wob*0.3,tx,ty);c.quadraticCurveTo(x+ux*L*0.45-px*R*0.95+px*wob*0.3,y+uy*L*0.45-py*R*0.95+py*wob*0.3,x-px*R,y-py*R);
  c.arc(x,y,R,a1,a1-Math.PI,true);c.closePath();c.fill();}

/* ---------- 덩굴 채찍 ---------- */
function vinePts(v,tp,fr,n){const nx=-Math.sin(v.a),ny=Math.cos(v.a),L=Math.hypot(tp.x-v.x,tp.y-v.y),cx=(v.x+tp.x)/2+nx*v.curl*L*0.22,cy=(v.y+tp.y)/2+ny*v.curl*L*0.22,P=[];
  for(let i=0;i<=n;i++)P.push(qpt(v.x,v.y,cx,cy,tp.x,tp.y,fr*i/n));return P;}
function qpt(x0,y0,cx,cy,x1,y1,u){const a=(1-u)*(1-u),b=2*(1-u)*u,d=u*u;return[a*x0+b*cx+d*x1,a*y0+b*cy+d*y1];}
/* 부드러운 꽃 한 송이 (덩굴 장식) */
function softBloom(c,x,y,R,rot,al,col){if(!(R>0.4)||!(al>0.01))return;c.globalCompositeOperation='source-over';petals(c,x,y,5,R,R*0.55,rot,col||'#fff3f6',0.95*al);
  c.globalAlpha=al;c.fillStyle='#ffe6a0';c.beginPath();c.arc(x,y,R*0.3,0,TAU);c.fill();c.globalCompositeOperation='lighter';dg('#ffe6f0',x,y,R*2.6,0.32*al);c.globalCompositeOperation='source-over';}
/* 덩굴: 민트빛 리본이 부드럽게 흔들리며 뻗고, 잎과 작은 꽃이 핀다 */
function drawVine(c,v,K,t){const tp=vineTip(v),out=v.t-K.grow-K.hold,fr=out>0?1-eOC(out/0.35):1;if(fr<=0.02)return;
  const n=18,P=vinePts(v,tp,fr,n),N=pnorm(P),w0=10,w1=2.2,W=i=>(w0+(w1-w0)*i/n)/2,al=out>0?Math.max(0.15,1-out/0.35):1;
  for(let i=1;i<=n;i++){const s=Math.sin(i*0.55-t*4+v.curl*5)*1.8*i/n;P[i][0]+=N[i][0]*s;P[i][1]+=N[i][1]*s;}
  c.lineCap='round';
  /* 은은한 빛무리 · 몸통 · 속살 · 하이라이트 */
  c.globalCompositeOperation='lighter';c.fillStyle='#5fd6a0';c.globalAlpha=0.14*al;ribbon(c,P,w0+12,w1+7,N);
  c.globalCompositeOperation='source-over';c.globalAlpha=0.9*al;c.fillStyle='#3f9c7a';ribbon(c,P,w0,w1,N);
  c.globalAlpha=0.95*al;c.fillStyle='#8fe0b4';ribbon(c,P,w0*0.62,w1*0.6,N);
  c.globalCompositeOperation='lighter';c.fillStyle='#effff5';c.globalAlpha=0.4*al;ribbon(c,P,w0*0.22,w1*0.3,N);
  /* 감아 도는 빛실 */
  c.lineWidth=1.1;c.strokeStyle='#f4fff8';c.globalAlpha=0.5*al;c.beginPath();
  for(let i=0;i<=n;i++){const s=Math.sin(i*1.05-t*5+v.curl*3)*W(i)*1.3,x=P[i][0]+N[i][0]*s,y=P[i][1]+N[i][1]*s;i?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();
  /* 잎 */
  c.globalCompositeOperation='source-over';
  for(let k=0;k<5;k++){const i=3+k*3;if(i>n)break;const un=clamp((tp.p*fr*n-i)/3,0,1);if(un<=0)continue;const s=k%2?1:-1,dx=P[Math.min(n,i+1)][0]-P[i-1][0],dy=P[Math.min(n,i+1)][1]-P[i-1][1],a=Math.atan2(dy,dx)+s*(1.0-0.25*un)+Math.sin(t*3+k+v.curl)*0.12;
    leaf(c,P[i][0]+N[i][0]*W(i)*s,P[i][1]+N[i][1]*W(i)*s,a,12*eOC(un),5.5*eOC(un),'#4fb488','#bff4d4',0.95*al);}
  /* 작은 꽃 */
  for(let k=0;k<3;k++){const i=5+k*5;if(i>n)break;const un=clamp((tp.p*fr*n-i)/2,0,1);if(un<=0)continue;const s=k%2?-1:1;
    softBloom(c,P[i][0]+N[i][0]*W(i)*s*0.7,P[i][1]+N[i][1]*W(i)*s*0.7,4.6*eOC(un),t*0.6+k*1.3,al,k%2?'#ffd8e8':'#fff4ee');}
  /* 끝: 동그랗게 말린 덩굴손 + 꽃봉오리 */
  const e=P[n],ea=Math.atan2(P[n][1]-P[n-1][1],P[n][0]-P[n-1][0]),cr=5;c.strokeStyle='#8fe0b4';c.lineWidth=1.5;c.globalAlpha=0.9*al;c.beginPath();
  for(let k=0;k<=12;k++){const u=k/12,an=ea+Math.PI/2+u*TAU*0.9*(v.curl>0?1:-1),rr=cr*(1-u*0.65);const x=e[0]+Math.cos(ea)*cr+Math.cos(an)*rr,y=e[1]+Math.sin(ea)*cr+Math.sin(an)*rr;k?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();
  c.globalCompositeOperation='lighter';dg('#c8ffe0',e[0],e[1],16,0.55*fr);dg('#ffffff',e[0],e[1],4,0.7*fr);
  const sn=v.t-K.grow;if(sn>=0&&sn<0.2){const k=1-sn/0.2;dg('#f0fff6',e[0],e[1],26*(1.4-k*0.4),0.55*k);c.strokeStyle='#e8fff2';c.globalAlpha=0.5*k;c.lineWidth=1.2;c.beginPath();c.arc(e[0],e[1],6+20*(1-k),0,TAU);c.stroke();
    for(let q=0;q<5;q++){const a=q*TAU/5+v.curl*4,d=6+18*(1-k);c.fillStyle=q%2?'#ffd8e8':'#fff4ee';c.globalAlpha=0.7*k;c.beginPath();c.arc(e[0]+Math.cos(a)*d,e[1]+Math.sin(a)*d,1.6,0,TAU);c.fill();}}
  c.lineCap='butt';}
/* 시전 자리: 땅에서 민트빛 새싹이 동그랗게 피어난다 */
function drawVineOrigin(c,v,t){const u=v.t,f=clamp(1-(u-0.5)/0.55,0,1)*clamp(u/0.06,0,1);if(f<=0)return;const x=v.x,y=v.y,R=26+30*eOC(u/0.25);
  c.globalCompositeOperation='lighter';dg('#7fe0b0',x,y,R*1.5,0.32*f);c.lineCap='round';
  for(let k=0;k<7;k++){const a=v.a+k*TAU/7,r0=R*0.22,r1=R*(0.75+0.2*Math.sin(k*2.3)),b=a+0.45;
    c.strokeStyle='#bff5d6';c.globalAlpha=0.5*f;c.lineWidth=1.5;c.beginPath();c.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0);c.quadraticCurveTo(x+Math.cos(b)*r1*0.8,y+Math.sin(b)*r1*0.8,x+Math.cos(a+0.25)*r1,y+Math.sin(a+0.25)*r1);c.stroke();
    leaf(c,x+Math.cos(a+0.25)*r1,y+Math.sin(a+0.25)*r1,a+0.9,7*f,3*f,'#4fb488','#bff4d4',0.75*f);c.globalCompositeOperation='lighter';}
  c.globalAlpha=0.35*f;c.strokeStyle='#e8fff2';c.lineWidth=1.2;c.beginPath();c.arc(x,y,R*0.95,0,TAU);c.stroke();
  petals(c,x,y,6,R*0.42,R*0.15,v.a+u*1.2,'#d8ffe8',0.3*f);dg('#fff6e0',x,y,R*0.4,0.55*f);c.lineCap='butt';}
/* 묶인 몬스터: 부드러운 덩굴 두 줄기가 감싸 오르고 꼭대기에 꽃 */
function drawRootCoil(c,o,t){const r=o.r+3,a=Math.min(1,o.root*3),gr=eOC(clamp((o.rootT0!=null?run.clock-o.rootT0:1)/0.25,0,1));
  c.globalCompositeOperation='lighter';dg('#7fe0b0',o.x,o.y,r*2,0.18*a);c.lineCap='round';
  for(let k=0;k<2;k++){const P=[];for(let q=0;q<=12;q++){const u=q/12*gr,an=u*TAU*1.25+k*Math.PI+o.ph;P.push([o.x+Math.cos(an)*r,o.y+r*0.9-u*r*1.85+Math.sin(an)*r*0.3]);}
    c.globalCompositeOperation='source-over';c.strokeStyle='#3f9c7a';c.globalAlpha=0.85*a;c.lineWidth=3.2;polyline(c,P);c.stroke();c.strokeStyle='#9fe8c0';c.lineWidth=1.7;c.stroke();
    c.globalCompositeOperation='lighter';c.strokeStyle='#f0fff6';c.globalAlpha=0.35*a;c.lineWidth=0.8;c.stroke();c.globalCompositeOperation='source-over';
    const e=P[12];if(gr>=1){leaf(c,e[0],e[1],-Math.PI/2+(k?0.7:-0.7)+Math.sin(t*3+o.ph)*0.15,8,3.4,'#4fb488','#bff4d4',0.9*a);if(k)softBloom(c,e[0],e[1]-2,3.6,t+o.ph,a,'#ffd8e8');}}
  c.lineCap='butt';}
/* 꽃덩굴길: 두 줄기가 느슨하게 꼬인 덩굴과 작은 꽃들 · 피해를 줄 때마다 빛이 흐른다 */
function drawBriar(c,b,K,t){const age=K.briarT-b.t,gi=eOC(clamp(age/0.3,0,1)),fo=clamp(b.t/0.5,0,1),L=Math.hypot(b.x2-b.x1,b.y2-b.y1)*gi;if(L<4)return;
  const ux=(b.x2-b.x1)/(L/gi),uy=(b.y2-b.y1)/(L/gi),nx=-uy,ny=ux,n=Math.max(4,L/12|0),pl=1-clamp(b.tick/K.briarTick,0,1);
  c.globalCompositeOperation='lighter';c.strokeStyle='#7fe0b0';c.globalAlpha=0.12*fo*(0.5+0.5*pl);c.lineWidth=14;c.lineCap='round';c.beginPath();c.moveTo(b.x1,b.y1);c.lineTo(b.x1+ux*L,b.y1+uy*L);c.stroke();
  for(let k=0;k<2;k++){const P=[];for(let i=0;i<=n;i++){const d=L*i/n,o=Math.sin(i*0.7+k*Math.PI+b.x1*0.01+t*1.5)*4;P.push([b.x1+ux*d+nx*o,b.y1+uy*d+ny*o]);}
    c.globalCompositeOperation='source-over';c.strokeStyle='#3f9c7a';c.globalAlpha=0.8*fo;c.lineWidth=3;polyline(c,P);c.stroke();c.strokeStyle=k?'#a8ecc8':'#8fe0b4';c.lineWidth=1.5;c.stroke();}
  c.globalCompositeOperation='source-over';
  for(let i=1;i<n;i+=2){const d=L*i/n,s=i%4<2?1:-1,o=Math.sin(i*0.7+b.x1*0.01+t*1.5)*4,px=b.x1+ux*d+nx*(o+s*3),py=b.y1+uy*d+ny*(o+s*3);
    if(i%4===1)leaf(c,px,py,Math.atan2(uy,ux)+s*1.1,7,3,'#4fb488','#bff4d4',0.85*fo);else softBloom(c,px,py,3.2+pl*0.8,t*0.5+i,fo,i%8===3?'#ffd8e8':'#fff4ee');}
  c.globalCompositeOperation='lighter';if(pl>0.5){const d=L*((t*2.4+b.x1*0.003)%1);dg('#e8fff2',b.x1+ux*d,b.y1+uy*d,18,0.4*fo*(pl-0.5)/0.5);}
  c.lineCap='butt';}
/* 세계수의 뿌리: 민트빛 뿌리 그물이 퍼지고, 빛의 물결이 부드럽게 흐른다 */
function drawWorldRoot(c,r,t){const sp=900,fo=r.t>r.dur-0.6?(r.dur-r.t)/0.6:1;
  c.globalCompositeOperation='lighter';dg('#7fe0b0',r.x,r.y,220,0.26*fo*(1-0.5*clamp(r.t/1.5,0,1)));dg('#fff6e0',r.x,r.y,50,0.4*fo);c.lineCap='round';
  for(const g of r.segs){const d0=Math.hypot(g[0]-r.x,g[1]-r.y),gr=clamp((r.t*sp-d0)/70,0,1);if(gr<=0)continue;const ex=g[0]+(g[2]-g[0])*gr,ey=g[1]+(g[3]-g[1])*gr,w=Math.max(1.6,10-g[4]*1.1);
    c.globalCompositeOperation='lighter';c.strokeStyle='#5fd6a0';c.globalAlpha=0.12*fo;c.lineWidth=w+8;c.beginPath();c.moveTo(g[0],g[1]);c.lineTo(ex,ey);c.stroke();
    c.globalCompositeOperation='source-over';c.strokeStyle='#357f66';c.globalAlpha=0.85*fo;c.lineWidth=w+1;c.stroke();
    c.strokeStyle='#8fe0b4';c.lineWidth=w*0.55;c.stroke();
    const wave=0.5+0.5*Math.sin(d0*0.018-r.t*8);c.globalCompositeOperation='lighter';c.strokeStyle='#f0fff6';c.globalAlpha=(0.15+0.5*wave*wave)*fo;c.lineWidth=Math.max(0.8,w*0.3);c.stroke();}
  c.lineCap='butt';}
/* 꽃 (개화 · 뿌리 끝 · 꽃잠) */
function drawBloom(c,f){const u=clamp(f.t/0.35,0,1),fo=f.t>0.8?1-(f.t-0.8)/0.4:1,R=(f.sleep?10:Math.min(26,f.r*0.25))*(0.3+0.7*eOC(u)),rot=f.x*0.013+u*0.7;
  flower(c,f.x,f.y,R,rot,fo,f.sleep?['#b8b0ff','#f2eeff','#c8c0ff']:['#ff8fc8','#ffe0f0','#ffb8de']);
  c.globalCompositeOperation='lighter';
  if(!f.sleep&&u<1){c.strokeStyle='#ffc8e8';c.lineWidth=1.4;c.globalAlpha=0.5*(1-u);c.beginPath();c.arc(f.x,f.y,f.r*eOC(u),0,TAU);c.stroke();c.globalAlpha=0.25*(1-u);c.beginPath();c.arc(f.x,f.y,f.r*eOC(u)*0.7,0,TAU);c.stroke();}
  for(let k=0;k<5;k++){const py=f.y-f.t*38-k*6,px=f.x+Math.sin(k*2.1+f.t*4)*R*0.9;c.fillStyle=k%2?'#fff4c8':'#ffd8f0';c.globalAlpha=0.8*fo*(1-f.t/1.2);c.fillRect(px-1,py-1,2,2);}}

function drawForestSkills(c){const K=CONFIG.SKILL.vine,t=run.clock;
  for(const b of run.briars)drawBriar(c,b,K,t);
  for(const v of run.vines)if(v.o)drawVineOrigin(c,v,t);
  for(const r of run.vroots)drawWorldRoot(c,r,t);
  for(const v of run.vines)drawVine(c,v,K,t);
  const cs=run.creatures;for(let i=0;i<cs.length;i++){const o=cs[i];if(!o.dead&&o.root>0)drawRootCoil(c,o,t);}
  for(const f of run.vblooms)drawBloom(c,f);
  drawSeeds(c,t);drawWisps(c,t);c.globalCompositeOperation='lighter';c.globalAlpha=1;}

/* ---------- 씨앗 심기 ---------- */
const BLOSSOM=['#ff8fc8','#ffe0f0','#ffc8e8'];
function drawSeed(c,q,a,t){const g=q.g,h=8+g*26,sw=Math.sin(t*1.6+q.ph)*0.07*(0.4+g),x=q.x,y=q.y;
  /* 흙더미 · 자라는 정도를 보여 주는 고리 */
  c.globalCompositeOperation='source-over';c.globalAlpha=0.85*a;c.fillStyle='#140d06';c.beginPath();c.ellipse(x,y+2,12,4.5,0,0,TAU);c.fill();
  c.strokeStyle='#4a3418';c.lineWidth=1.2;c.globalAlpha=0.8*a;c.beginPath();c.ellipse(x,y+1.5,11,3.8,0,Math.PI*1.1,Math.PI*1.9);c.stroke();
  c.globalCompositeOperation='lighter';if(g<1){c.strokeStyle='#c8f08a';c.globalAlpha=0.45*a;c.lineWidth=1.5;c.beginPath();c.ellipse(x,y+2,17,6,0,-Math.PI/2,-Math.PI/2+g*TAU);c.stroke();}
  c.save();c.translate(x,y);c.rotate(sw);c.globalCompositeOperation='source-over';
  /* 줄기 */
  const P=[];for(let i=0;i<=6;i++){const u=i/6;P.push([Math.sin(u*Math.PI)*-3.5*(0.3+g),-h*u]);}const N=pnorm(P);
  c.globalAlpha=0.97*a;c.fillStyle='#1d4422';ribbon(c,P,4.6,1.8,N);c.fillStyle='#4f9a4a';ribbon(c,P,2,0.8,N);
  /* 잎: 자랄수록 늘어난다 */
  const l1=Math.min(1,g*3+0.35),l2=clamp((g-0.4)*3,0,1);
  leaf(c,P[2][0],P[2][1],-Math.PI/2-1.05,11*l1,4.4*l1,'#1f5a2a','#6fcf6a',0.95*a);leaf(c,P[2][0],P[2][1],-Math.PI/2+1.05,11*l1,4.4*l1,'#1f5a2a','#6fcf6a',0.95*a);
  if(l2>0){leaf(c,P[4][0],P[4][1],-Math.PI/2-0.8,8*l2,3.4*l2,'#1f5a2a','#7fdf6a',0.95*a);leaf(c,P[4][0],P[4][1],-Math.PI/2+0.8,8*l2,3.4*l2,'#1f5a2a','#7fdf6a',0.95*a);}
  const hx=P[6][0],hy=P[6][1];
  if(g<0.5){leaf(c,hx,hy,-Math.PI/2-0.35,6,2.6,'#3f8a3a','#b8f08a',0.95*a);leaf(c,hx,hy,-Math.PI/2+0.35,6,2.6,'#3f8a3a','#b8f08a',0.95*a);c.globalCompositeOperation='lighter';dg('#d8ffb0',hx,hy-3,9,0.5*a);}
  else if(g<1){const b=(g-0.5)*2,pu=g>0.85?0.5+0.5*Math.sin(t*14):0;
    for(const s of[-1,0,1])leaf(c,hx,hy,-Math.PI/2+s*0.6,6+3*b,2.6,'#1f5a2a','#3f8a3a',0.95*a);
    c.globalAlpha=a;c.fillStyle='#2a6a30';c.beginPath();c.ellipse(hx,hy-4-2*b,3.5+1.5*b,5.5+2.5*b,0,0,TAU);c.fill();
    c.fillStyle=BLOSSOM[0];c.beginPath();c.ellipse(hx,hy-7-4*b,1.6+1.8*b,2.4+3*b,0,0,TAU);c.fill();
    c.globalCompositeOperation='lighter';dg('#ffc8e8',hx,hy-8,10+6*b,(0.25+0.4*pu)*a);}
  else{const pu=0.92+0.08*Math.sin(t*2+q.ph);flower(c,hx,hy-2,12*pu,t*0.35+q.ph,a,BLOSSOM);}
  c.restore();
  c.globalCompositeOperation='lighter';
  if(g>=1){for(let k=0;k<4;k++){const u=(t*0.35+k*0.25+q.ph)%1,px=x+Math.sin(k*2.3+t*1.3)*14*u,py=y-h-4-u*38;c.globalAlpha=0.8*a*(1-u)*Math.min(1,u*5);c.fillStyle=k%2?'#fff4c8':'#ffe0f2';c.fillRect(px-1,py-1,2,2);}}
  if(q.ev>=4&&g>=0.5){c.strokeStyle='#c8c0ff';c.globalAlpha=0.18*a;c.lineWidth=1;c.setLineDash([2,7]);c.lineDashOffset=-t*10;c.beginPath();c.arc(x,y,CONFIG.SKILL.seed.sleepR,0,TAU);c.stroke();c.setLineDash([]);}}
function drawSeeds(c,t){
  for(const q of run.seeds){if(q.dead)continue;const fi=Math.min(1,q.t/0.3),fo=q.life<1?Math.max(0,q.life):1,a=fi*fo;if(q.tree)drawAncientTree(c,q,a,t);else{c.save();c.translate(q.x,q.y);c.scale(1.3,1.3);c.translate(-q.x,-q.y);drawSeed(c,q,a,t);c.restore();}}
  /* 가시 탄: 어두운 가시 + 빛나는 꼬리 */
  for(const p of run.sproj){const a=Math.atan2(p.vy,p.vx),L=p.big?12:8.5,ca=Math.cos(a),sa=Math.sin(a);
    c.globalCompositeOperation='lighter';c.strokeStyle=p.big?'#e8ffb0':'#c8f08a';c.lineCap='round';c.globalAlpha=0.35;c.lineWidth=p.big?3:2;c.beginPath();c.moveTo(p.x-ca*L*2.4,p.y-sa*L*2.4);c.lineTo(p.x,p.y);c.stroke();c.lineCap='butt';
    dg('#c8f08a',p.x,p.y,p.big?12:8,0.45);
    c.globalCompositeOperation='source-over';c.globalAlpha=0.95;c.fillStyle='#1d3a14';c.beginPath();c.moveTo(p.x+ca*L,p.y+sa*L);c.lineTo(p.x-ca*L*0.5-sa*2.4,p.y-sa*L*0.5+ca*2.4);c.lineTo(p.x-ca*L*0.5+sa*2.4,p.y-sa*L*0.5-ca*2.4);c.closePath();c.fill();
    c.globalCompositeOperation='lighter';c.strokeStyle='#e8ffb0';c.globalAlpha=0.8;c.lineWidth=1;c.beginPath();c.moveTo(p.x+ca*L,p.y+sa*L);c.lineTo(p.x-ca*L*0.5+sa*2.4,p.y-sa*L*0.5-ca*2.4);c.stroke();}}
/* 고대 수목: 뿌리를 펼친 큰 나무 · 빛나는 열매 · 떨어지는 잎 · 주위를 도는 잎 고리 */
const TREE_CANOPY=[[-26,-6,20],[24,-8,19],[0,-22,24],[-12,-30,17],[14,-30,16],[-30,-22,13],[32,-22,12],[0,4,15],[-14,6,12],[16,4,12]];
function drawAncientTree(c,q,a,t){const K=CONFIG.SKILL.seed,x=q.x,y=q.y,gr=eOC(clamp(q.t/0.9,0,1)),H2=82*gr,sw=Math.sin(t*0.9+q.ph)*3*gr,tx=x+sw,ty=y-H2;
  /* 기운의 고리 */
  c.globalCompositeOperation='lighter';dg('#7fd06a',x,y-H2*0.45,K.treeR*1.1,0.16*a);
  c.strokeStyle='#c8f08a';c.lineWidth=1.2;c.globalAlpha=0.26*a;c.setLineDash([3,9]);c.lineDashOffset=-t*14;c.beginPath();c.arc(x,y,K.treeR,0,TAU);c.stroke();c.setLineDash([]);
  c.globalAlpha=0.1*a;c.lineWidth=6;c.beginPath();c.arc(x,y,K.treeR*0.97,0,TAU);c.stroke();
  c.globalCompositeOperation='source-over';for(let k=0;k<10;k++){const an=t*0.22+k*TAU/10;leaf(c,x+Math.cos(an)*K.treeR,y+Math.sin(an)*K.treeR,an+Math.PI/2,8,3,'#2f6a34','#9be07a',0.6*a*gr);}
  /* 땅 위로 뻗은 뿌리 */
  c.globalAlpha=0.45*a;c.fillStyle='#030805';c.beginPath();c.ellipse(x,y+3,46*gr,12*gr,0,0,TAU);c.fill();
  for(const rt of[[-1,48,0.18],[1,52,0.22],[-1,30,0.55],[1,34,0.5],[-1,62,0.06],[1,58,0.1]]){const s=rt[0],l=rt[1]*gr,P=[];for(let i=0;i<=5;i++){const u=i/5;P.push([x+s*(6+l*u),y-2+Math.sin(u*Math.PI)*-4+u*u*l*rt[2]]);}
    c.globalAlpha=0.97*a;c.fillStyle='#160f08';ribbon(c,P,7,1,null);c.globalCompositeOperation='lighter';c.strokeStyle='#9bf07a';c.globalAlpha=(0.2+0.2*Math.sin(t*3+l))*a;c.lineWidth=0.8;polyline(c,P);c.stroke();c.globalCompositeOperation='source-over';}
  /* 줄기 · 가지 */
  const T=[];for(let i=0;i<=8;i++){const u=i/8;T.push([x+sw*u*u+Math.sin(u*5)*2.5,y-H2*u]);}const TN=pnorm(T);
  c.globalAlpha=0.98*a;c.fillStyle='#170f08';ribbon(c,T,22,9,TN);
  c.strokeStyle='#3a2814';c.lineWidth=1.2;for(const o of[-5,0,5]){c.globalAlpha=0.8*a;c.beginPath();for(let i=0;i<=8;i++){const w=o*(1-i/8*0.55),px=T[i][0]+TN[i][0]*w+Math.sin(i*1.9+o)*1.2,py=T[i][1]+TN[i][1]*w;i?c.lineTo(px,py):c.moveTo(px,py);}c.stroke();}
  c.fillStyle='#170f08';for(const br of[[0.55,-1,30,-0.95],[0.62,1,28,-1.05],[0.82,-1,22,-1.2],[0.85,1,20,-1.25],[0.95,0,14,-1.35]]){const i=Math.round(br[0]*8),bx=T[i][0],by=T[i][1],P=[];
    for(let k=0;k<=4;k++){const u=k/4;P.push([bx+br[1]*br[2]*u*gr,by+br[3]*br[2]*u*gr*0.8-u*u*6]);}c.globalAlpha=0.98*a;ribbon(c,P,7,2,null);}
  /* 줄기를 타고 오르는 빛 */
  c.globalCompositeOperation='lighter';c.strokeStyle='#b8ff8a';c.lineWidth=1.3;c.globalAlpha=(0.35+0.25*Math.sin(t*2.5))*a;c.beginPath();
  for(let i=0;i<=8;i++){const px=T[i][0]+Math.sin(i*2.6)*3,py=T[i][1];i?c.lineTo(px,py):c.moveTo(px,py);}c.stroke();
  const fu=(t*0.6)%1,fi=Math.min(7,Math.floor(fu*8));dg('#e8ffc8',T[fi][0],T[fi][1],10,0.6*a);
  /* 수관: 그림자 · 중간 · 빛 받은 면 세 겹 */
  c.globalCompositeOperation='source-over';const cs=TREE_CANOPY,sc=gr,cx=tx,cy=ty-8*gr,bw=Math.sin(t*1.1+q.ph)*1.5;
  c.fillStyle='#0b1c0d';c.globalAlpha=0.95*a;c.beginPath();for(const b of cs){c.moveTo(cx+b[0]*sc+3+b[2]*sc,cy+b[1]*sc+4);c.arc(cx+b[0]*sc+3,cy+b[1]*sc+4,b[2]*sc,0,TAU);}c.fill();
  c.fillStyle='#1d4422';c.beginPath();for(const b of cs){c.moveTo(cx+b[0]*sc+bw+b[2]*sc,cy+b[1]*sc);c.arc(cx+b[0]*sc+bw,cy+b[1]*sc,b[2]*sc,0,TAU);}c.fill();
  c.fillStyle='#2f6a34';c.beginPath();for(const b of cs){const r=b[2]*sc*0.62;c.moveTo(cx+b[0]*sc+bw-b[2]*sc*0.25+r,cy+b[1]*sc-b[2]*sc*0.3);c.arc(cx+b[0]*sc+bw-b[2]*sc*0.25,cy+b[1]*sc-b[2]*sc*0.3,r,0,TAU);}c.fill();
  c.globalCompositeOperation='lighter';c.fillStyle='#9be07a';c.globalAlpha=0.16*a;c.beginPath();for(const b of cs){const r=b[2]*sc*0.32;c.moveTo(cx+b[0]*sc+bw-b[2]*sc*0.38+r,cy+b[1]*sc-b[2]*sc*0.45);c.arc(cx+b[0]*sc+bw-b[2]*sc*0.38,cy+b[1]*sc-b[2]*sc*0.45,r,0,TAU);}c.fill();
  for(let k=0;k<14;k++){const px=cx+Math.sin(k*2.3)*34*sc,py=cy-10*sc+Math.cos(k*1.7)*22*sc;c.globalAlpha=a*(0.35+0.45*Math.sin(t*2+k*1.3));c.fillStyle=k%3?'#d8ffb0':'#ffe8f6';c.fillRect(px-1,py-1,2,2);}
  /* 매달린 열매 등불 */
  for(let k=0;k<5;k++){const b=cs[[0,1,7,8,9][k]],ax=cx+b[0]*sc+bw,ay=cy+(b[1]+b[2]*0.8)*sc,ln=(9+k*2)*sc,sa=Math.sin(t*1.7+k*1.3)*0.25,fx=ax+Math.sin(sa)*ln,fy=ay+Math.cos(sa)*ln;
    c.globalCompositeOperation='source-over';c.strokeStyle='#1d3a14';c.globalAlpha=0.9*a;c.lineWidth=0.8;c.beginPath();c.moveTo(ax,ay);c.lineTo(fx,fy);c.stroke();
    c.globalCompositeOperation='lighter';dg('#ffd870',fx,fy,16,0.55*a*gr);c.fillStyle='#fff0b8';c.globalAlpha=0.95*a;c.beginPath();c.arc(fx,fy,3.2*sc,0,TAU);c.fill();}
  /* 떨어지는 잎 */
  c.globalCompositeOperation='source-over';for(let k=0;k<6;k++){const u=(t*0.22+k*0.167)%1,lx=x+Math.sin(k*3.1)*44+Math.sin(t*1.8+k)*12,ly=ty-10+u*(H2+30);leaf(c,lx,ly,t*2+k,7,3,'#2f6a34','#9be07a',0.8*a*(1-u)*Math.min(1,u*6));}
  c.globalCompositeOperation='lighter';dg('#e8ffb0',cx,cy-8*sc,46*sc,0.22*a);}

/* ---------- 도깨비불 ---------- */
function drawWisp(c,w,t,fo,sc){const sp=Math.hypot(w.vx,w.vy)||1,ux=-w.vx/sp,uy=-w.vy/sp,fl=0.85+0.12*Math.sin(t*17+w.ph)+0.06*Math.sin(t*31+w.ph*2),R=7*sc,L=(17+Math.min(16,sp*0.04))*sc*fl,wob=Math.sin(t*11+w.ph)*R*0.9,ph=w.ph;
  /* 꼬리 리본 */
  const tr=w.trail,P=[];for(let k=0;k+1<tr.length;k+=2)P.push([tr[k],tr[k+1]]);P.push([w.x,w.y]);
  c.globalCompositeOperation='lighter';if(P.length>2){const N=pnorm(P);c.fillStyle='#2f6fff';c.globalAlpha=0.2*fo;ribbon(c,P,0,R*2.2,N);c.fillStyle='#8fe4ff';c.globalAlpha=0.26*fo;ribbon(c,P,0,R*0.8,N);}
  dg('#3f7dff',w.x,w.y,44*sc,0.42*fo);dg('#9a6bff',w.x+ux*10*sc,w.y+uy*10*sc,26*sc,0.26*fo);
  /* 갈라진 불길: 바깥 세 갈래 · 안쪽 · 흰 심지 */
  const rot=(a,s)=>[ux*Math.cos(a)-uy*Math.sin(a)*s,uy*Math.cos(a)+ux*Math.sin(a)*s];
  for(const s of[-1,1]){const d=rot(0.42+0.12*Math.sin(t*9+ph+s),s),l=L*(0.62+0.14*Math.sin(t*13+ph*1.7+s*2));flame(c,w.x+d[0]*R*0.3,w.y+d[1]*R*0.3,d[0],d[1],R*0.7,l,Math.sin(t*15+ph+s)*R*0.5,'#4f7fff',0.4*fo);}
  flame(c,w.x,w.y,ux,uy,R*1.25,L*1.2,wob,'#3f7fff',0.45*fo);
  flame(c,w.x+ux*1.5,w.y+uy*1.5,ux,uy,R*0.92,L*0.88,wob*0.7,'#6fd0ff',0.62*fo);
  flame(c,w.x,w.y,ux,uy,R*0.52,L*0.5,wob*0.4,'#f2ffff',0.95*fo);
  dg('#ffffff',w.x-ux*R*0.2,w.y-uy*R*0.2,R*1.1,0.7*fo);
  c.fillStyle='#bfe8ff';for(let k=0;k<3;k++){const an=t*4.5+k*TAU/3+ph,rr=R*2.2+Math.sin(t*6+k)*2,ex=w.x+Math.cos(an)*rr,ey=w.y+Math.sin(an)*rr*0.8;c.globalAlpha=0.7*fo;c.beginPath();c.arc(ex,ey,1.3,0,TAU);c.fill();dg('#7fc8ff',ex,ey,5,0.5*fo);}}
function drawWisps(c,t){c.globalCompositeOperation='lighter';const ws=run.wisps;
  /* 행렬: 앞뒤 도깨비불을 잇는 희미한 실 */
  c.strokeStyle='#9fb8ff';c.lineWidth=1;let pv=null;for(const w of ws){if(w.dead||!w.proc){pv=null;continue;}if(pv&&Math.abs(pv.x-w.x)<60){c.globalAlpha=0.16;c.beginPath();c.moveTo(pv.x,pv.y);c.lineTo(w.x,w.y);c.stroke();}pv=w;}
  for(const w of ws){if(w.dead)continue;const fo=Math.min(1,(w.dur-w.t)/0.6,w.t/0.2);drawWisp(c,w,t,fo,w.proc?1.35:w.ember?0.8:w.ev>=6?1.45:1);}
  /* 화상: 몸에서 푸른 불길이 오른다 · 홀림: 머리 위 보랏빛 소용돌이 */
  const cs=run.creatures;for(let i=0;i<cs.length;i++){const o=cs[i];if(o.dead)continue;
    if(o.wb>0){const a=Math.min(1,o.wb*2),R=o.r*0.2+1.6;for(let k=0;k<3;k++){const fx=o.x+(k-1)*o.r*0.55,fy=o.y-o.r*0.15+Math.abs(k-1)*o.r*0.25,L=(o.r*0.55+6)*(0.8+0.25*Math.sin(t*15+k*2+o.ph)),wb=Math.sin(t*9+k+o.ph)*R;
      flame(c,fx,fy,0,-1,R*1.2,L*1.15,wb,'#3f7fff',0.4*a);flame(c,fx,fy,0,-1,R*0.6,L*0.6,wb*0.5,'#bff0ff',0.75*a);}
      dg('#3f7dff',o.x,o.y,o.r*2,0.22*a);}
    if(o.beg>0){const a=Math.min(1,o.beg*2),hx=o.x,hy=o.y-o.r-7;c.strokeStyle='#c8b8ff';c.lineWidth=1.3;
      for(let k=0;k<2;k++){const st=t*(4+k*2)*(k?-1:1)+o.ph;c.globalAlpha=0.75*a;c.beginPath();c.ellipse(hx,hy,7-k*2.5,2.6-k,0,st,st+3.6);c.stroke();}
      c.fillStyle='#d8ccff';for(let k=0;k<3;k++){const an=t*5+o.ph+k*TAU/3;c.globalAlpha=0.8*a;c.fillRect(o.x+Math.cos(an)*(o.r+5)-1,o.y+Math.sin(an)*(o.r+5)*0.55-1,2,2);}
      dg('#9f8bff',o.x,o.y,o.r*1.9,0.25*a);}}}
