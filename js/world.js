'use strict';
/* ABYSS LANTERN — 공간 그리드 · 생물 · 피해 · 펄스 · 이벤트 */
/* ============ 7. 공간 해시 그리드 ============ */
const grid=new Map();
function gridBuild(){grid.forEach(a=>{a.length=0;});const cs=run.creatures,C=CONFIG.CELL;
  for(let i=0;i<cs.length;i++){const c=cs[i];if(c.dead)continue;const k=(Math.floor(c.x/C)+64)*4096+(Math.floor(c.y/C)+64);let a=grid.get(k);if(!a){a=[];grid.set(k,a);}a.push(c);}}
function inCircle(x,y,r,cb){const C=CONFIG.CELL,R=r+30;const x0=Math.floor((x-R)/C)+64,x1=Math.floor((x+R)/C)+64,y0=Math.floor((y-R)/C)+64,y1=Math.floor((y+R)/C)+64;
  for(let cx=x0;cx<=x1;cx++)for(let cy=y0;cy<=y1;cy++){const a=grid.get(cx*4096+cy);if(!a)continue;
    for(let j=0;j<a.length;j++){const c=a[j];if(c.dead)continue;const dx=c.x-x,dy=c.y-y,rr=r+c.r;if(dx*dx+dy*dy<=rr*rr)cb(c,dx,dy);}}}
function onScreen(c){return c.x>-20&&c.x<W+20&&c.y>-20&&c.y<H+20;}
function bossUp(){const b=run.boss;return b&&b.active&&!b.dead;}
function bossHit(x,y,r){const b=run.boss,B=CONFIG.BOSS;if(!bossUp())return 0;const l=b.lure;let dx=l.x-x,dy=l.y-y,rr=r+B.lureR;if(dx*dx+dy*dy<=rr*rr)return 2;
  dx=(b.x-x)/(B.rx+r);dy=(b.y-y)/(B.ry+r);return dx*dx+dy*dy<=1?1:0;}
function findTarget(x,y,mode,maxD,ex){let best=null,bv=mode==='hp'?-1:maxD*maxD;const cs=run.creatures,m2=maxD*maxD;
  for(let i=0;i<cs.length;i++){const c=cs[i];if(c.dead||!onScreen(c)||(ex&&ex.has(c)))continue;const dx=c.x-x,dy=c.y-y,d=dx*dx+dy*dy;if(d>m2)continue;
    if(mode==='hp'){if(c.hp>bv){bv=c.hp;best=c;}}else if(d<bv){bv=d;best=c;}}
  if(bossUp()){const l=run.boss.lure;if(!(ex&&ex.has(l))){const dx=l.x-x,dy=l.y-y,d=dx*dx+dy*dy;if(d<=m2){if(mode==='hp')best=l;else if(d<bv){bv=d;best=l;}}}}
  return best;}

/* ============ 8. 생물 ============ */
function setDir(c,a){c.ang=a;c.vx=Math.cos(a)*c.spd;c.vy=Math.sin(a)*c.spd;}
function mk(type,x,y,set){if(run.creatures.length>=CONFIG.CAP.creatures)return null;const d=CREATURES[type],z=Z();
  const c={type:type,x:x,y:y,vx:0,vy:0,ix:0,iy:0,r:Array.isArray(d.r)?rnd(d.r[0],d.r[1]):d.r,color:d.color,hp:Math.max(1,d.hp*z.hp),maxHp:1,lum:d.lum*z.lum,lumAbs:0,
    age:0,fade:CONFIG.SPAWN.fade,flash:0,pop:0,ph:rnd(TAU),t:rnd(1.5,2.5),st:0,spd:rnd(d.spd[0],d.spd[1]),ang:(type==='jelly'||type==='prismj')?-Math.PI/2+rnd(-1,1):rnd(TAU),
    inf:0,infT:0,lensN:0,lensAt:-9,chain:0,dead:false,ev:false,life:-1,out:-1,cap:d.cap||0,sp:d.sp||0,tm:0,lead:null,ox:0,oy:0,noEdge:false,flee:false};
  const sk=skinOf(type);if(sk){if(sk.c)c.color=sk.c;if(sk.d)c.dr=sk.d;}
  if(set)for(const k in set)c[k]=set[k];
  if(!c.ev){c.hp*=abMobHp();c.spd*=abMobSpd();}
  c.maxHp=c.hp;c.vx=Math.cos(c.ang)*c.spd;c.vy=Math.sin(c.ang)*c.spd;run.creatures.push(c);return c;}
const W1={t:0,n:0,hp:1,lum:1};
function wave(){const Wv=CONFIG.WAVES;if(!Wv.on||run.title)return W1;
  if(run.endless){const L=Wv.endless,o=(run.time-run.endT0)%Wv.endlessLen;let w=L[0];for(const e of L)if(o>=e.o)w=e;return w;}
  const L=Wv.list;let w=L[0];for(const e of L)if(run.time>=e.t)w=e;return w;}
function spawnNormal(initial){const z=Z(),wv=wave();let type='plankton';
  if(!run.title){let tot=0;for(const k in z.mix)tot+=z.mix[k]*(k===wv.feat?CONFIG.WAVES.featMul:1);let t=rnd(tot),acc=0;for(const k in z.mix){acc+=z.mix[k]*(k===wv.feat?CONFIG.WAVES.featMul:1);if(t<acc){type=k;break;}}}
  if(!run.title&&!run.mobOn[type])type='plankton';
  if(type==='angler'){if(initial||run.anglers>=CONFIG.MOB.anglerMax||run.clock<run.anglerAt)type='plankton';else{run.anglers++;run.anglerAt=run.clock+CONFIG.MOB.anglerEvery;}}
  let x,y,outside=false;
  if(initial||(type!=='angler'&&Math.random()<0.45)){x=rnd(30,Math.max(31,W-30));y=rnd(30,Math.max(31,H-30));}
  else{outside=true;const s=rint(0,3);if(s===0){x=-20;y=rnd(H);}else if(s===1){x=W+20;y=rnd(H);}else if(s===2){x=rnd(W);y=-20;}else{x=rnd(W);y=H+20;}}
  const d=CREATURES[type],c=mk(type,x,y,wv===W1?null:{hp:Math.max(1,d.hp*z.hp*wv.hp),lum:d.lum*z.lum*wv.lum});if(c&&outside)setDir(c,Math.atan2(H/2-y+rnd(-H/3,H/3),W/2-x+rnd(-W/3,W/3)));
  if(c&&initial)c.age=rnd(0,2);}
function updCreatures(dt){const cs=run.creatures,n=cs.length,m=44;let normal=0,inf=0,ang=0,mkN=0;const sl=tl('spore'),sporeD=T.spore[Math.max(0,sl-1)];
  for(let i=0;i<n;i++){const c=cs[i];if(c.dead)continue;c.age+=dt;if(c.flash>0)c.flash-=dt;if(c.pop>0)c.pop-=dt;
    if(!c.ev&&!c.sp)normal++;if(c.type==='angler')ang++;
    if(c.life>=0){c.life-=dt;if(c.life<0&&c.out<0){c.out=0.6;const a=rnd(TAU);c.ix+=Math.cos(a)*90;c.iy+=Math.sin(a)*90;}}
    if(c.out>=0){c.out-=dt;if(c.out<=0){c.dead=true;continue;}}
    let sm=1,wx=0,wy=0;
    if(c.lift||c.fallT>0){if(c.lift&&c.lift.dead)c.lift=null;sm=0;c.ix=0;c.iy=0;}
    else switch(c.type){
      case'plankton':case'gold':
        if(c.lead){const L=c.lead;if(L.done&&c.out<0)c.out=0.6;const tx=L.x+c.ox+Math.sin(c.age*1.7+c.ph)*10,ty=L.y+c.oy+Math.cos(c.age*1.3+c.ph)*8,k=Math.min(1,dt*2.2);c.x+=(tx-c.x)*k;c.y+=(ty-c.y)*k;sm=0;}
        else{const w=Math.sin(c.age*2+c.ph)*9;wx=-Math.sin(c.ang)*w;wy=Math.cos(c.ang)*w;}
        break;
      case'jelly':{const p=(c.age*0.45+c.ph/TAU)%1;sm=0.3+2.4*Math.exp(-p*4.5);break;}
      case'darter':case'prismj':{const dart=c.type==='darter';
        if(c.flee){sm=420/c.spd;if(c.x<-60||c.x>W+60||c.y<-60||c.y>H+60){c.dead=true;continue;}break;}
        c.t-=dt;
        if(c.st===0){if(c.t<=0){c.st=1;c.t=0.25;}}
        else if(c.st===1){sm=0;if(c.t<=0){c.st=2;c.t=dart?0.3:0.25;let a=rnd(TAU);if(c.x<90||c.x>W-90||c.y<90||c.y>H-90)a=Math.atan2(H/2-c.y,W/2-c.x)+rnd(-0.6,0.6);setDir(c,a);}}
        else{sm=(dart?260:320)/c.spd;if(c.t<=0){c.st=0;c.t=dart?rnd(1.5,2.5):rnd(CONFIG.PRISMJ.dash[0],CONFIG.PRISMJ.dash[1]);}}
        if(!dart){c.tm-=dt;if(c.tm<=0){c.flee=true;c.noEdge=true;setDir(c,Math.atan2(c.y-H/2,c.x-W/2));}}
        break;}
      case'shell':c.shield=((c.age+c.ph)%CONFIG.MOB.shellCycle)<CONFIG.MOB.shellShut;break;
      case'phantom':c.ghost=((c.age+c.ph)%CONFIG.MOB.ghostCycle)>CONFIG.MOB.ghostCycle-CONFIG.MOB.ghostGone;break;
      case'eel':c.ang+=Math.sin(c.age*3+c.ph)*1.8*dt;c.vx=Math.cos(c.ang)*c.spd;c.vy=Math.sin(c.ang)*c.spd;if(!c.tr)c.tr=[c.x,c.y];{const n=c.tr.length;if(Math.hypot(c.x-c.tr[n-2],c.y-c.tr[n-1])>2.6){c.tr.push(c.x,c.y);if(c.tr.length>26)c.tr.splice(0,2);}}break;
      case'angler':{const dx=S.mx-c.x,dy=S.my-c.y,d=Math.hypot(dx,dy)||1;let da=Math.atan2(dy,dx)-c.ang;while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;c.ang+=clamp(da,-2.2*dt,2.2*dt);c.vx=Math.cos(c.ang)*c.spd;c.vy=Math.sin(c.ang)*c.spd;
        if(!run.title&&c.age>c.fade&&d<c.r+CONFIG.MOB.anglerR){c.dead=true;burst(c.x,c.y,COL.coral,14,150,0.4,2);ring(c.x,c.y,6,40,0.3,COL.coral,2,{a:0.9});hurt(CONFIG.MOB.anglerHit);continue;}
        break;}
      case'guardian':{const G=CONFIG.GUARD;c.t-=dt;if(c.t<=0){c.t=G.snapEvery[c.gk];addSnap(S.mx,S.my,G.snapR,G.snapDmg);if(c.gk===2){schedule(0.35,()=>addSnap(S.mx,S.my,G.snapR,G.snapDmg));schedule(0.7,()=>addSnap(S.mx,S.my,G.snapR,G.snapDmg));}}
        if(c.gk===1){c.tm-=dt;if(c.tm<=0){c.tm=G.summonEvery;for(let k=0;k<G.summonN;k++){const an=k/G.summonN*TAU;mk('darter',c.x+Math.cos(an)*(c.r+8),c.y+Math.sin(an)*(c.r+8),{ang:an,fade:0.3});}ring(c.x,c.y,c.r,c.r*2.4,0.5,c.color,1.5,{a:0.8});}}
        break;}
      case'devourer':c.tm-=dt;if(c.tm<=0){devourerFail(c);continue;}if(Math.random()<0.25*S.pmul)part(c.x+rnd(-c.r,c.r),c.y-c.r*0.3,rnd(-10,10),rnd(-50,-20),0.6,c.tier===3?pick(HUES):c.color,2,1,0);break;
    }
    if(c.cryst>0){c.cryst-=dt;if(!c.sp){sm=0;wx=0;wy=0;}}
    if(c.stun>0){c.stun-=dt;if(!c.sp){sm=0;wx=0;wy=0;}}
    if(c.root>0){c.root-=dt;if(!c.sp){sm=0;wx=0;wy=0;c.ix*=0.5;c.iy*=0.5;}}
    if(c.snr>0){c.snr-=dt;mkN++;}
    if(c.cross&&(c.x<-90||c.x>W+90||c.y<-90||c.y>H+90)&&c.age>2){c.dead=true;continue;}
    if(c.dr||c.type==='jelly'||c.type==='phantom')trailFx(c);
    if(c.slow>0){c.slow-=dt;sm*=CONFIG.SKILL.flare.zoneSlow;wx*=0.4;wy*=0.4;}
    if(sm>0)sm*=skyMobSpd(c)*moonMobSpd(c)*spaceMobSpd(c);
    if(c.shock>0){c.shock-=dt;if(Math.random()<0.05*S.pmul)part(c.x+rnd(-c.r,c.r),c.y+rnd(-c.r,c.r),rnd(-40,40),rnd(-40,40),0.15,COL.elec,1.5,4,0);}
    if(!c.noEdge){let ax=0,ay=0;if(c.x<m)ax=1;else if(c.x>W-m)ax=-1;if(c.y<m)ay=1;else if(c.y>H-m)ay=-1;
      if(ax||ay){c.vx+=ax*c.spd*2.5*dt;c.vy+=ay*c.spd*2.5*dt;const l=Math.hypot(c.vx,c.vy)||1;c.vx=c.vx/l*c.spd;c.vy=c.vy/l*c.spd;c.ang=Math.atan2(c.vy,c.vx);}}
    c.x+=(c.vx*sm+c.ix+wx)*dt;c.y+=(c.vy*sm+c.iy+wy)*dt;
    const k=Math.exp(-3.2*dt);c.ix*=k;c.iy*=k;
    if(c.inf>0){inf++;c.inf-=dt;c.infT-=dt;if(c.infT<=0){c.infT+=T.sporeTick;damage(c,sporeD*calcP()*T.sporeTick,'spore',null);}}
    if(c.burn>0&&!c.dead){const P=CONFIG.SKILL.prism;c.burn-=dt;c.burnT-=dt;if(Math.random()<0.12*S.pmul)part(c.x+rnd(-c.r,c.r),c.y,rnd(-15,15),rnd(-70,-30),0.4,pick(['#ffb86b','#ffe9a8']),1.8,2,0);if(c.burnT<=0){c.burnT+=P.burnTick;damage(c,skillDmg(P.burnDmg),'burn',null);}}
    if(c.bleed>0&&!c.dead){c.bleed-=dt;c.bleedT-=dt;if(Math.random()<0.1*S.pmul)part(c.x+rnd(-c.r,c.r)*0.6,c.y+c.r*0.3,rnd(-8,8),rnd(20,50),0.45,c.venom>0?'#c86bff':'#ff6b8a',1.6,1,60);if(c.bleedT<=0){c.bleedT+=0.5;damage(c,skillDmg(CONFIG.SKILL.lure.bleedDps*0.5),'burn',null);}}
    if((c.wb>0||c.beg>0)&&!c.dead)forestMobTick(c,dt);
    if(c.psnU>run.clock&&!c.dead)spaceMobTick(c,dt);
  }
  run.normalCount=normal;run.markN=mkN;run.infected=inf;run.anglers=ang;
  const sc=run.schools;for(let i=0;i<sc.length;i++){const L=sc[i];L.x+=L.vx*dt;L.y+=Math.sin(run.clock*0.8+L.ph)*18*dt;if(L.x<-420||L.x>W+420)L.done=true;}
  run.schools=sc.filter(L=>!L.done);
}

/* ============ 9. 피해 / 사망 / 범위 피해 큐 ============ */
function damage(c,amt,src,e){
  if(!c||c.dead||!(amt>0)||!Number.isFinite(amt))return false;
  if(c.shield){if(e&&e.click)ring(c.x,c.y,c.r+2,c.r+9,0.18,'#ffffff',1,{a:0.6});return false;}
  if(c.ghost)return false;
  let tgt=c,weak=false;
  if(c.isLure){tgt=run.boss;if(!tgt)return false;amt*=CONFIG.BOSS.weak;weak=true;}
  if(tgt.isBoss&&(!tgt.active||tgt.dead))return false;
  if(src==='spark'&&run.syn.snipe&&(tgt.isBoss||tgt.sp===1||tgt.sp===2))amt*=T.snipeMul;
  if(src==='firefly'&&run.syn.carrier&&c.inf>0)amt*=T.carrierMul;
  if(run.relics.eye&&(tgt.isBoss||tgt.sp===1||tgt.sp===2))amt*=CONFIG.RELIC.eyeMul;
  if(tgt.cryst>0)amt*=CONFIG.SKILL.prism.crystMul;
  if(tgt.snr>0)amt*=1+CONFIG.SKILL.sonar.markMul;
  amt*=forestDmg(c,tgt);amt*=skyDmg(c,tgt);amt*=moonPassive(src);amt*=spaceDmg(c,tgt);
  {const ee=eclDmg(amt,e);if(ee){amt*=critMul();e=ee;}}
  if(run.shK!==1){if(run.syn.lucky&&(e&&e.crit||!(e&&e.mc)&&Math.random()<critCh()+CONFIG.MOON.luckyCrit)){if(!(e&&e.crit)){amt*=critMul();e=Object.assign({},e,{crit:true});}}else amt*=run.shK;}
  if(tgt.cap)amt=Math.min(amt,tgt.maxHp*tgt.cap);
  const real=Math.min(amt,tgt.hp);tgt.hp-=amt;if(run.ecl)run.ecl.sum+=real;tgt.flash=0.06;tgt.pop=0.12;logDmg(run.shK!==1?'shadow':src,real);
  if(e&&e.x!==undefined&&!e.click&&e.src!=='after'&&e.src!=='relic'&&!tgt.isBoss&&!c.sp){const dx=c.x-e.x,dy=c.y-e.y,l=Math.hypot(dx,dy)||1;c.ix+=dx/l*CONFIG.PULSE.knock;c.iy+=dy/l*CONFIG.PULSE.knock;}
  if(!((src==='spore'||src==='beacon'||src==='burn')&&run.nums.length>70))dmgNum(c.x,c.y-c.r-2,amt,e&&e.crit,weak);
  if(e&&e.crit)moonCrit(c,tgt,amt,src);
  if(!(tgt.hp>0)){if(tgt.isBoss)bossDie();else kill(tgt,src,e);return true;}
  return false;
}
function kill(c,src,e){
  c.dead=true;
  const j=run.j||0;burst(c.x,c.y,c.color,Math.round(rint(6,10)*(1+1.2*j)),(70+c.r*6)*(1+0.5*j),0.4+0.15*j,2+0.8*j);ring(c.x,c.y,c.r*0.6,(c.r*2.4+6)*(1+0.6*j),0.28,c.color,1.2+1.2*j,{a:0.7});
  if(j>0.5)ring(c.x,c.y,c.r*0.3,(c.r*2.4+6)*(1.4+0.6*j),0.36,COL.white,1,{a:0.35*j});
  deathFx(c);
  if(run.title){spawnMote(c.x,c.y,0,c.color);return;}
  run.kills++;sfx('kill');run.trauma=Math.min(1,run.trauma+0.02*j);run.kbT=0.25;
  if(c.maxHp>=Z().hp*8&&!c.sp&&run.clock-run.hsAt>0.3){run.hsAt=run.clock;run.hitstop=Math.max(run.hitstop,0.012+0.02*j);}
  if(++run.kb===10){run.hsAt=run.clock;run.hitstop=Math.max(run.hitstop,0.02+0.04*j);flash(0.05+0.1*j);shake(0.12+0.2*j);ring(c.x,c.y,20,160+140*j,0.4,COL.white,2+2*j,{a:0.8});}
  if(run.relics.hungry)run.hungry=Math.min(CONFIG.RELIC.hungryMax,run.hungry+CONFIG.RELIC.hungryPer);
  const lum=c.lumAbs>0?c.lumAbs:c.lum*lumMul();if(lum>0)spawnMote(c.x,c.y,lum,c.color);
  if(c.type==='splitter'&&(c.gen||0)<CONFIG.MOB.splitGen)for(let i=0;i<2;i++){const a=rnd(TAU),p=mk('splitter',c.x,c.y,{fade:0.2,gen:(c.gen||0)+1,r:c.r*0.72,hp:Math.max(1,c.maxHp*0.5),lum:c.lum*0.5});if(p){p.ix=Math.cos(a)*120;p.iy=Math.sin(a)*120;}}
  if(c.type==='mine'){const x=c.x,y=c.y,MB=CONFIG.MOB;schedule(0.12,()=>{ring(x,y,10,MB.mineR,0.3,CREATURES.mine.color,2.2,{a:1});burst(x,y,CREATURES.mine.color,18,220,0.45,2);aoe(x,y,MB.mineR,MB.mineDmg*calcP(),'mine',null);});}
  if(c.type==='spore')for(let i=0;i<3;i++){const a=rnd(TAU),p=mk('plankton',c.x,c.y,{fade:0.2});if(p){p.ix=Math.cos(a)*110;p.iy=Math.sin(a)*110;}}
  const cl=tl('chain');
  if(cl){const gen=e&&e.gen||0;if(gen<CONFIG.CHAIN_GEN_MAX){const id=(e&&e.chain)||run.chainSeq++,x=c.x,y=c.y,r=T.chainR+T.chainRAdd*(cl-1);
    schedule(T.chainDelay,()=>{const ga=Math.max(0.3,0.95-gen*0.15);ring(x,y,r*0.25,r,0.32,COL.teal,1.6+0.8*(cl-1),{a:ga});dg(COL.teal,x,y,r*0.7,0.35*ga);if(cl>=2)burst(x,y,COL.teal,3+cl,r*3,0.3,1.8);if(cl>=3)ring(x,y,2,r*0.6,0.22,COL.white,1.2,{a:0.8*ga});aoe(x,y,r,T.chainDmg*calcP(),'chain',{chain:id,gen:gen+1});});
    if(run.syn.reso){const id2=run.chainSeq++;schedule(T.chainDelay+T.resoDelay,()=>{ring(x,y,r*0.25,r,0.34,COL.teal,1,{a:Math.max(0.2,0.5-gen*0.1),dash:[3,5]});aoe(x,y,r,T.chainDmg*T.resoMul*calcP(),'chain',{chain:id2,gen:gen+1});});}}}
  if(c.inf>0&&tl('spore'))spreadSpore(c);
  if(c.snr>0&&run.snrEvo>=4){c.snr=0;const x=c.x,y=c.y;schedule(0.04,()=>sonarPing(x,y));}
  if(c.venom>0&&c.venom<=CONFIG.SKILL.lure.venomGen)venomSpread(c);
  if(c.shock>0){c.shock=0;const x=c.x,y=c.y;schedule(0.05,()=>shockBurst(x,y));}
  if(c.cryst>0){c.cryst=0;const x=c.x,y=c.y,K=CONFIG.SKILL.prism;burst(x,y,'#cfefff',10,220,0.45,2.2);burst(x,y,COL.white,5,260,0.3,1.6);ring(x,y,4,K.shatterR,0.25,'#9fefff',1.4,{a:0.8});schedule(0.04,()=>aoe(x,y,K.shatterR,skillDmg(K.shatterDmg),'skill',null));}
  if(src==='click'&&run.capB>=CONFIG.SKILL.current.capPer){const cs=run.skills.find(s=>s.id==='current'&&s.evo>=5);if(cs&&cs.cd>0){cs.cd=Math.max(0,cs.cd-CONFIG.SKILL.current.capPer);run.capB-=CONFIG.SKILL.current.capPer;}}
  const sk=tl('spark');if(sk&&(src==='click'||src==='skill')&&Math.random()<T.spark[sk-1])spawnSpark(c.x,c.y);
  if(c.sp===1)devourerKilled(c);else if(c.sp===2)prismKilled(c);else if(c.sp===3)clamKilled(c);else if(c.sp===4)guardianKilled(c);
  forestKill(c,src);skyKill(c,src);moonKill(c,src,e);spaceKill(c,src);
}
function aoe(x,y,r,dmg,src,o){const e=o||{};r=spaceAoeR(r,src);dmg*=spaceAoeMul(x,y,src);e.x=x;e.y=y;e.r=r;e.dmg=dmg;e.src=src;if(run.shK!==1)e.sh=run.shK;run.aoeQ.push(e);}
function procAoe(){const q=run.aoeQ,n=Math.min(q.length,CONFIG.AOE_PER_FRAME);if(!n)return;for(let i=0;i<n;i++){const e=q[i];if(e.sh)shCtx(e.sh,()=>doAoe(e));else doAoe(e);}q.splice(0,n);}
function doAoe(e){let kills=0;const lens=e.click&&tl('lens')>0,spore=e.click&&tl('spore')>0;
  inCircle(e.x,e.y,e.r,(c)=>{
    if(e.chain){if(c.chain===e.chain)return;c.chain=e.chain;}
    let d=e.dmg;
    if(lens){if(run.clock-c.lensAt>T.lensT)c.lensN=0;d*=1+T.lensAdd*c.lensN;c.lensN=Math.min(T.lensMax,c.lensN+1);c.lensAt=run.clock;}
    if(spore)infect(c);
    if(e.click&&!e.crit&&c.snr>0&&run.snrEvo>=2&&Math.random()<CONFIG.SKILL.sonar.critAdd){d*=critMul();if(Math.random()<0.5*S.pmul)sparks(c.x,c.y,'#7dffd8',3,180,0.25,1.2);}
    if(e.click){skyClickHit(c);spaceClickHit(c);}
    if(damage(c,d,e.src,e))kills++;
  });
  if(bossUp()){const h=bossHit(e.x,e.y,e.r),b=run.boss;if(h&&!(e.chain&&b.chain===e.chain)){if(e.chain)b.chain=e.chain;damage(h===2?b.lure:b,e.src==='chain'?e.dmg*CONFIG.BOSS.chainMul:e.dmg,e.src,{crit:e.crit});}}
  if(e.pull){inCircle(e.x,e.y,e.pullR,(c,dx,dy)=>{if(c.sp)return;const l=Math.hypot(dx,dy)||1,f=e.pull;c.ix-=dx/l*f;c.iy-=dy/l*f;});}
  if(e.done)e.done(kills);
}
function infect(c){if(c.sp===3)return;if(c.inf<=0){if(run.infected>=CONFIG.CAP.infected)return;run.infected++;c.infT=T.sporeTick;}c.inf=T.sporeDur;}
function spreadSpore(c){const near=[];inCircle(c.x,c.y,T.sporeR,(o,dx,dy)=>{if(o!==c&&o.inf<=0)near.push({o:o,d:dx*dx+dy*dy});});near.sort((a,b)=>a.d-b.d);
  const sl=tl('spore');burst(c.x,c.y,COL.green,5+3*sl,90+30*sl,0.5,2.2,-20);dg(COL.green,c.x,c.y,26+10*sl,0.5);
  for(let i=0;i<Math.min(2,near.length);i++){const o=near[i].o;infect(o);run.rays.push({w:1.2+0.6*sl,x1:c.x,y1:c.y,x2:o.x,y2:o.y,t:0.22,max:0.22,col:COL.green,dead:false});}}

/* ============ 10. 펄스 / 빛 알갱이 / 레벨업 ============ */
function firePulse(x,y,mul,after){const RL=CONFIG.RELIC,P=calcP(),crit=!after&&Math.random()<critCh();let r=pulseR(),d=P*(crit?critMul():1)*(mul||1)*forestPulseMul()*moonPulseMul();
  if(!after&&run.snrEvo>=5)d*=1+Math.min(CONFIG.SKILL.sonar.mapMax,CONFIG.SKILL.sonar.mapPer*run.markN);
  const oc=!after&&!run.title&&run.relics.over&&(++run.pulseN%RL.overN===0);if(oc){r*=RL.overR;d*=RL.overDmg;}const vr=r*(crit?1.4:1);
  if(after){const al=tl('after');ring(x,y,r*0.35,r,0.32,COL.pale,1.5+0.5*al,{dash:[4,5],a:0.9});dg(COL.pale,x,y,r*0.9,0.25+0.1*al);if(al>=2)burst(x,y,COL.pale,2+2*al,r*3,0.3,1.6);aoe(x,y,r,d,'after',null);spacePulse(x,y,r,d,false,true);return;}
  run.lastPulse=run.clock;run.pulseAnim=1;sfx(crit?'crit':'pulse');
  if(oc){ring(x,y,r*0.3,r*1.12,0.35,COL.elec,3,{a:1});shake(0.12);}
  if(run.relics.twin&&!run.title){const tx=W-x,ty=H-y;ring(tx,ty,r*0.2,r,0.22,'#c9b8ff',1.5,{a:0.8});aoe(tx,ty,r,d*RL.twinMul,'relic',null);}
  const j=run.j||0;part(x,y,0,0,0.08,COL.white,7+6*j,0,0);
  ring(x,y,r*0.2,vr,0.22,COL.pale,2+2*j,{a:1});ring(x,y,r*0.1,vr*0.92,0.36,COL.gold,5+3*j,{a:0.2+0.1*j});
  if(j>0.35)ring(x,y,r*0.5,vr*(1.15+0.25*j),0.3,COL.white,1,{a:0.5*j});if(crit)shake(0.04+0.1*j);
  if(crit){ring(x,y,r*0.3,vr*1.14,0.28,'#fff3c4',1.5,{a:0.9});sparks(x,y,'#ffe9a8',6,r*7,0.3,1.4);}
  if(!run.title)moonPulseFx(x,y,r);
  const tw=tl('tow');
  aoe(x,y,r,d,'click',{click:true,crit:crit,scatter:!tw,pull:tw?T.towF:0,pullR:tw?r*T.tow[tw-1]:0});
  if(tw)ring(x,y,r*T.tow[tw-1],r*0.4,0.3,COL.violet,1.5,{a:0.6});
  spacePulse(x,y,r,d,crit,false);
  const al=tl('after');if(al&&!run.title)schedule(T.afterDelay,()=>firePulse(x,y,T.after[al-1],true));
}
function spawnMote(x,y,val,color,vis){const C=CONFIG.CAP;
  if(!vis&&(run.moteFrame>=C.motesPerFrame||run.motes.length>=C.motes)){const m=run.lastMote;if(m&&!m.dead){m.val+=val;m.size=Math.min(7,m.size+0.3);return;}}
  if(run.motes.length>=C.motes+60)return;
  run.moteFrame++;const a=rnd(TAU),s=rnd(120,260),zl=Z().lum;if(!vis&&!run.title){const q=val/(zl*lumMul());if(q>=10)color='#ff7d9c';else if(q>=5)color='#7dffb0';}
  const m={x:x,y:y,px:x,py:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:0,val:val,size:clamp(1.6+Math.log2(1+val/zl)*0.7,1.6,6),color:color,dead:false};
  run.motes.push(m);if(!vis)run.lastMote=m;}
function updMotes(dt){const ms=run.motes,lx=S.mx,ly=S.my;
  for(let i=0;i<ms.length;i++){const m=ms[i];m.t+=dt;m.px=m.x;m.py=m.y;
    if(m.t<0.15){const k=Math.exp(-6*dt);m.vx*=k;m.vy*=k;}
    else{const dx=lx-m.x,dy=ly-m.y,d=Math.hypot(dx,dy)||1,sp=260+(m.t-0.15)*1500;
      if(d<16+sp*dt){m.dead=true;absorb(m);continue;}
      const k=Math.min(1,dt*7);m.vx+=(dx/d*sp-m.vx)*k;m.vy+=(dy/d*sp-m.vy)*k;}
    m.x+=m.vx*dt;m.y+=m.vy*dt;}
}
function absorb(m){run.absorbPulse=1;run.noteT=1.2;sfx('mote',run.noteIdx);run.noteIdx=run.noteIdx>=14?10:run.noteIdx+1;gainLumens(m.val);}
function gainLumens(v){if(run.title||run.ended||run.dying>=0||!(v>0))return;run.lumens=fin(run.lumens+v);let guard=0;
  while(run.lumens>=need(run.level)&&guard++<20){run.lumens-=need(run.level);run.level++;run.lastLevelAt=run.time;
    if(!run.curses.greed)run.lantern=Math.min(run.lanternMax,run.lantern+(CONFIG.LANTERN.levelHeal+(run.relics.heart?CONFIG.RELIC.heartHeal:0)+(run.relics.wseed?CONFIG.FOREST.seedHeal:0))*abHeal());run.lumFlash=0.25;spaceLevel();
    ring(S.mx,S.my,10,180,0.5,COL.gold,2.5,{a:1});ring(S.mx,S.my,6,110,0.4,COL.white,1.5,{a:0.8,delay:0.06});burst(S.mx,S.my,COL.gold,16,240,0.55,2.2);sfx('level');
    queueCard('level');}}
function queueCard(kind){if(run.ended||run.dying>=0)return;run.cardQ.push(kind);if(run.cardDelay<0)run.cardDelay=CONFIG.LEVEL.slow;}
function hurt(n){if(run.title||run.ended||run.dying>=0)return;n=forestHurt(n);if(n>0)n=skyHurt(n);if(n>0)n=moonHurt(n);if(n>0)n=spaceHurt(n);if(!(n>0))return;if(run.relics.ward)n*=CONFIG.RELIC.ward;run.lantern-=n;run.hurtFx=1;shake(0.45);sfx('hurt');checkLantern();}
function checkLantern(){if(run.lantern>0)return;const L=CONFIG.LANTERN;
  if(tl('ember')&&!run.emberUsed){run.emberUsed=true;run.lantern=run.lanternMax*L.ember;flash(0.3);shake(0.6);sfx('chord');
    ring(S.mx,S.my,20,Math.max(W,H),0.6,COL.gold,2.5,{a:1});ring(S.mx,S.my,10,Math.max(W,H)*0.7,0.6,COL.pale,1.5,{a:0.8,delay:0.08});
    banner('마지막 불씨 LAST EMBER','등불이 다시 타오른다',2);
    const d=L.emberDmg*calcP(),cs=run.creatures,n=cs.length;for(let i=0;i<n;i++){const c=cs[i];if(!c.dead&&onScreen(c))damage(c,d,'ember',null);}
    if(bossUp())damage(run.boss,d,'ember',null);}
  else{run.lantern=0;run.dying=L.deathFade;S.down=false;}}

/* ============ 11. 특수 개체 / 이벤트 / 타임라인 ============ */
function spawnDevourer(){const D=CONFIG.DEVOURER,z=Z(),r=Math.random();let tier=1;
  if(run.fusionReady&&!run.fusion)tier=4;else if(r<D.rainbow*abRainbow())tier=3;else if(r<D.rainbow*abRainbow()+D.gold)tier=2;
  const hp=Math.max(D.floor*z.hp,stDps()*D.focus)*D.hpMul[tier-1]*(tier===3?abRbHp():1)*(run.curses.pred?CONFIG.CURSE.predHp:1),tm=D.time+(tier-1)*D.extraTime;
  const c=mk('devourer',rnd(130,Math.max(131,W-130)),rnd(130,Math.max(131,H-150)),{ev:true,fade:D.appear,tm:tm,tm0:tm,hp:hp,tier:tier,color:DEV_COL[tier-1]});if(!c)return;sfx('buff');
  entrance(c.x,c.y,c.color,{r:c.r*1.4,rainbow:tier===3,coins:tier<=2,rings:tier+1,shake:0.1+0.06*tier});if(!run.chestSeen){run.chestSeen=true;banner('보물상자 TREASURE','열면 스킬을 얻거나 강화한다',2.2);}}
function devourerFail(c){c.dead=true;burst(c.x,c.y,c.color,12,90,0.5,2);ring(c.x,c.y,c.r,c.r*2,0.4,c.color,1.2,{a:0.6});}
/* 등장 효과: 개체마다 고유 색의 빛기둥 + 수렴하는 고리 + 입자 */
function entrance(x,y,col,o){o=o||{};const R=o.r||60,rb=!!o.rainbow;run.pillars.push({x:x,y:y,col:col,rainbow:rb,w:o.w||R*1.2,t:0,dur:o.dur||1.1,dead:false});
  for(let i=0;i<3;i++)ring(x,y,R*3.2-i*R*0.6,R*0.5,0.5,rb?HUES[i*4]:i%2?COL.white:col,2,{a:0.9,delay:i*0.08});
  schedule(0.5,()=>{for(let i=0;i<(o.rings||3);i++)ring(x,y,R*0.4,R*(2+i*0.9),0.55,rb?HUES[(i*3)%12]:i%2?COL.white:col,2.2-i*0.4,{a:1,delay:i*0.07});
    if(rb)for(let k=0;k<12;k++)burst(x,y,HUES[k],3,R*4,0.6,2.2);else burst(x,y,col,o.n||26,R*4,0.6,2.2);
    if(o.bubbles)for(let k=0;k<14;k++)part(x+rnd(-R,R),y+rnd(-R*0.4,R*0.4),rnd(-10,10),rnd(-120,-50),rnd(0.8,1.4),COL.white,rnd(2,3.5),0.6,0);
    if(o.coins)for(let k=0;k<16;k++){const a=-Math.PI/2+rnd(-1.1,1.1),sp=rnd(160,300);part(x,y,Math.cos(a)*sp,Math.sin(a)*sp,rnd(0.6,1),pick([COL.gold,'#fff3c4',col]),rnd(2,3.2),1.2,380);}
    shake(o.shake||0.12);});}
function rewardMotes(x,y,total,col){total*=spaceEvMul();const n=8;for(let i=0;i<n;i++)spawnMote(x+rnd(-14,14),y+rnd(-14,14),total/n,col,true);}
function devourerKilled(c){const D=CONFIG.DEVOURER;run.hitstop=Math.max(run.hitstop,D.stop);shake(CONFIG.SHAKE.devourer);flash(0.2);sfx('chord');
  ring(c.x,c.y,c.r,220,0.6,COL.white,2.5,{a:1});ring(c.x,c.y,c.r,150,0.5,COL.gold,2,{a:0.9,delay:0.06});burst(c.x,c.y,COL.pale,40,260,0.7,2.5);
  rewardMotes(c.x,c.y,Z().lum*D.lum*lumMul(),COL.pale);if(run.relics.eye)run.lantern=Math.min(run.lanternMax,run.lantern+CONFIG.RELIC.eyeHeal);
  if(c.tier===4)checkFusion();else for(let i=0;i<(c.tier||1);i++)queueCard('evolve');}
function spawnGuardian(k){const G=CONFIG.GUARD,z=Z(),hp=Math.max(G.floor*z.hp,stDps()*G.focus+dps30()*G.aoeShare)*abRbHp();
  const gd=MAP().guards[k],c=mk('guardian',W/2+rnd(-120,120),H*0.4+rnd(-60,60),{ev:true,fade:1,gk:k,gs:gd.s,color:gd.c,hp:hp,t:3,tm:G.summonEvery});if(!c)return;if(MAP().id!=='abyss')c.dr='g_'+MAP().id;run.guard=c;entrance(c.x,c.y,gd.c,{r:70,rings:5,n:44,w:150,dur:1.6,shake:0.45});run.vign=Math.max(run.vign,0.6);sfx('devour');banner('수호자 · '+gd.n,'구역의 끝을 지키는 존재',2.2);}
function guardianKilled(c){const G=CONFIG.GUARD;run.guard=null;run.guardKills++;discover('guard',gkey(run.map,c.gk));run.hitstop=Math.max(run.hitstop,G.stop);shake(0.6);flash(0.22);sfx('chord');
  for(let i=0;i<5;i++)ring(c.x,c.y,c.r,120+i*50,0.6,i%2?COL.white:c.color,2.2,{a:1,delay:i*0.06});burst(c.x,c.y,c.color,50,300,0.8,2.5);
  rewardMotes(c.x,c.y,Z().lum*G.lum*lumMul(),c.color);run.lantern=Math.min(run.lanternMax,run.lantern+G.heal);
  banner('수호자 격파','등불 +'+G.heal+' · 기술 보상',2);queueCard('prism');}
function introMob(type){run.mobOn[type]=true;const n=type==='angler'?2:4,s=rint(0,3),bx=s===0?-24:s===1?W+24:rnd(W*0.25,W*0.75),by=s===2?-24:s===3?H+24:rnd(H*0.25,H*0.75);
  for(let i=0;i<n;i++){const x=bx+(s>1?rnd(-90,90):0),y=by+(s<2?rnd(-90,90):0),c=mk(type,x,y);if(c)setDir(c,Math.atan2(H/2-y+rnd(-60,60),W/2-x+rnd(-60,60)));}
  banner('새 생물 · '+mobName(type),'',1.6);}
function spawnPrism(){const z=Z(),Pj=CONFIG.PRISMJ;const c=mk('prismj',rnd(120,Math.max(121,W-120)),rnd(120,Math.max(121,H-140)),{ev:true,fade:0.6,tm:Pj.time,hp:z.hp*Pj.hp,t:rnd(Pj.dash[0],Pj.dash[1])});if(c){entrance(c.x,c.y,COL.white,{r:34,rainbow:true,rings:4});sfx('syn');}}
function prismKilled(c){const Pj=CONFIG.PRISMJ;run.hitstop=Math.max(run.hitstop,Pj.stop);shake(0.35);sfx('chord');
  for(let i=0;i<6;i++)ring(c.x,c.y,c.r,90+i*26,0.55,HUES[i*2],1.8,{a:0.9,delay:i*0.05});
  for(let i=0;i<12;i++)burst(c.x,c.y,HUES[i],3,220,0.6,2.5);
  rewardMotes(c.x,c.y,Z().lum*Pj.lum*lumMul(),COL.white);queueCard('prism');}
function spawnClam(){const z=Z(),Cl=CONFIG.CLAM;const c=mk('clam',rnd(100,Math.max(101,W-100)),rnd(110,Math.max(111,H-140)),{ev:true,fade:0.6,life:Cl.life,hp:z.hp*Cl.hp});if(c)entrance(c.x,c.y,'#ffe9a8',{r:26,bubbles:true,rings:2,w:30});}
const BUFF_TXT={bounty:['풍요 BOUNTY','경험치 획득 ×2'],overheat:['과열 OVERHEAT','모든 피해 ×1.5'],rapids:['급류 RAPIDS','스킬 쿨타임 회복 ×2.5'],purge:['정화 PURGE','등불 회복, 주변을 씻어낸다']};
function clamKilled(c){const id=pick(BUFFS),Cl=CONFIG.CLAM;sfx('buff');ring(c.x,c.y,c.r,120,0.5,COL.pale,2,{a:1});burst(c.x,c.y,COL.pale,24,200,0.6,2.5);
  banner(BUFF_TXT[id][0],BUFF_TXT[id][1],1.6);
  if(id==='purge'){run.lantern=Math.min(run.lanternMax,run.lantern+Cl.purgeHeal);ring(S.mx,S.my,20,Math.max(W,H)*0.8,0.6,COL.pale,2,{a:0.8});
    const d=Cl.purgeDmg*calcP(),cs=run.creatures,n=cs.length;for(let i=0;i<n;i++){const o=cs[i];if(!o.dead&&!o.sp&&onScreen(o))damage(o,d,'purge',null);}}
  else{run.buffs[id]=Cl.buff*(run.relics.gill?CONFIG.RELIC.gillBuff:1)*spaceEvMul();run.buffMax[id]=run.buffs[id];}}
function spawnSchool(){const Sc=CONFIG.SCHOOL,z=Z(),dir=Math.random()<0.5?1:-1;const L={x:dir>0?-280:W+280,y:rnd(H*0.25,H*0.75),vx:dir*Sc.speed,ph:rnd(TAU),done:false};run.schools.push(L);
  for(let i=0;i<Sc.count;i++){const ox=rnd(-240,240),oy=rnd(-70,70)*(1-Math.abs(ox)/400);mk('plankton',L.x+ox,L.y+oy,{ev:true,lead:L,ox:ox,oy:oy,noEdge:true,lum:z.lum*Sc.lum});}
}
function spawnSwarm(type){const Wv=CONFIG.WAVES,z=Z(),wv=wave(),d=CREATURES[type],n=Wv.swarmBase+Wv.swarmPerZone*Math.min(3,run.zone),side=rint(0,3);
  const ang=side===0?0:side===1?Math.PI:side===2?Math.PI/2:-Math.PI/2,tilt=rnd(-0.35,0.35);
  for(let i=0;i<n;i++){const u=rnd(0.15,0.85),bx=side===0?-30-rnd(0,260):side===1?W+30+rnd(0,260):u*W,by=side===2?-30-rnd(0,200):side===3?H+30+rnd(0,200):u*H;
    const c=mk(type,bx,by,{ev:true,cross:true,noEdge:true,fade:0.25,hp:Math.max(1,d.hp*z.hp*wv.hp*Wv.swarmHp),lum:d.lum*z.lum*wv.lum});if(c){c.spd*=Wv.swarmSpd;setDir(c,ang+tilt+rnd(-0.08,0.08));}}
  const ex=side===0?40:side===1?W-40:W/2,ey=side===2?40:side===3?H-40:H/2;for(let i=0;i<4;i++)ring(ex,ey,20,180+i*60,0.7,d.color,2,{a:0.7,delay:i*0.1});
  sfx('zone');}
function spawnGold(){const G=CONFIG.GOLD,z=Z(),cx=rnd(160,Math.max(161,W-160)),cy=rnd(140,Math.max(141,H-160)),a=rnd(TAU);
  for(let i=0;i<G.count;i++)mk('gold',cx+rnd(-100,100),cy+rnd(-70,70),{ev:true,life:G.life+rnd(0,0.6),hp:Math.max(0.5,z.hp*G.hp),lum:z.lum*G.lum,ang:a+rnd(-0.5,0.5)});
}
function spawnPace(){const Pc=CONFIG.PACE,z=Z(),cx=rnd(160,Math.max(161,W-160)),cy=rnd(140,Math.max(141,H-160)),a=rnd(TAU),v=need(run.level)*Pc.frac;
  for(let i=0;i<Pc.count;i++)mk('gold',cx+rnd(-110,110),cy+rnd(-80,80),{ev:true,life:25,hp:Math.max(0.5,z.hp*0.5),lumAbs:v,ang:a+rnd(-0.5,0.5)});}
function timeline(dt){if(run.ended)return;const t=run.time,B=CONFIG.BOSS,E=CONFIG.EVENT,ev=run.ev,G=CONFIG.GUARD;
  let z=0;for(let i=0;i<ZONES.length;i++)if(t>=ZONES[i].t)z=i;
  if(z!==run.zone){run.prevZone=run.zone;run.zone=z;run.zoneT=0;banner(ZONES[z].name+' '+ZONES[z].en,MAP().depth(t*CONFIG.DEPTH_RATE),1.8);sfx('zone');queueCard('relic');abZone();}
  if(run.endless){const En=CONFIG.ENDLESS,tier=Math.floor((t-run.endT0)/En.tier),k=1+En.hpStep*tier;ENDZ.hp=ZONES[3].hp*k;ENDZ.lum=ZONES[3].lum*k;ENDZ.en='ENDLESS · 압력 '+tier;
    if(tier>0&&run.dying<0){run.lantern-=En.pressure*tier*dt*(run.relics.ward?CONFIG.RELIC.ward:1);checkLantern();if(run.dying>=0)return;}}
  while(run.mobIdx<MOB_INTRO.length&&t>=MOB_INTRO[run.mobIdx][1]){introMob(MOB_INTRO[run.mobIdx][0]);run.mobIdx++;}
  if(run.gIdx<3&&t>=ZONES[run.gIdx+1].t-G.lead){spawnGuardian(run.gIdx);run.gIdx++;}
  if(CONFIG.WAVES.on){const w=wave();if(w!==run.wCur){const first=!run.wCur;run.wCur=w;if(!first&&w.swarm&&!run.boss)spawnSwarm(w.swarm);}}
  if(t>=ev.clam){ev.clam=t+rnd(E.clam[1],E.clam[2]);spawnClam();}
  if(!run.boss){
    if(t>=ev.dev){ev.dev=t+(run.skills.length<2?CONFIG.DEVOURER.early:rnd(E.dev[1],E.dev[2]))*(run.curses.pred?CONFIG.CURSE.predInt:1)*(run.relics.horn?CONFIG.FOREST.hornMul:1)*moonChestMul()*abChest();spawnDevourer();}
    if(t>=ev.prism){ev.prism=t+rnd(E.prism[2],E.prism[3])*(run.relics.horn?CONFIG.FOREST.hornMul:1)*skyPrismMul();spawnPrism();}
    forestTimeline(t);moonTimeline(t);cstTimeline(t);
    if(t>=ev.group){ev.group=t+rnd(E.group[1],E.group[2]);if(run.groupAlt++%2===0)spawnSchool();else spawnGold();}
    run.paceCd-=dt;if(t-run.lastLevelAt>CONFIG.PACE.idle&&run.paceCd<=0){run.paceCd=CONFIG.PACE.cd;spawnPace();}
    if(t>=(run.endless?run.nextBoss:B.time))spawnBoss();
  }
}
function spawnFill(){if(run.ended)return;const Sp=CONFIG.SPAWN;let target=run.title?Sp.title:CONFIG.WAVES.on?Math.min(Sp.max,wave().n):Math.min(Sp.max,Sp.base+Sp.perZone*run.zone+Sp.perSec*run.time);if(run.boss)target*=Sp.bossMul;target*=moonSpawn();
  let n=Math.min(Sp.perFrame,Math.ceil(target-run.normalCount));for(;n>0;n--)spawnNormal(false);}
