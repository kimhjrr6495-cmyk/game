'use strict';
/* ABYSS LANTERN — 원소 융합 15종 (5단계)
   - VI 스킬 두 개가 전설 융합(FUSIONS의 스킬 쌍 키)이 아니면, 두 스킬의 원소 쌍으로 원소 융합이 열린다.
   - 키는 'el:원소a+원소b' (원소 순서 deep, forest, sky, moon, star).
   - 모든 원소 융합은 run.efx 한 배열에서 돈다 (o.k = 종류). 그리기는 drawElFx(가운데 층), drawElOver(화면 덮개). */
CONFIG.EFUSE={
  trench:{dur:6,hw:52,pullR:240,pull:190,tick:0.25,dmg:9.6,ramp:0.5,rampMax:3,erR:90,erGap:80,er:72},
  ygg:{dur:8,tick:0.5,dmg:2.2,root:0.7,heal:20,boss:9},
  bif:{beam:22,fin:27,gap:0.12,boss:6},
  ecl:{dur:4,share:0.5,cap:1600,floor:800},
  bang:{dmg:13,boss:6,band:46,slow:3,stars:5,sdmg:3.2,siv:0.5,srange:320},
  mang:{dur:6,max:14,grab:42,tick:0.5,dmg:14,pull:38,boss:3},
  spout:{n:4,dur:6,r:115,pullR:230,pull:150,tick:0.3,dmg:8.6,spd:120,endR:160,end:34},
  tide:{w:220,d1:23,d2:16,push:260,boss:12},
  milky:{dur:6,hw:120,tick:0.25,dmg:61,flow:95},
  dand:{n:90,root:1,r:65,dmg:90,boss:6},
  wolf:{n:8,dur:6,spd:560,dmg:48,cd:0.85,crit:0.35,boss:3},
  sseed:{n:8,r:70,dmg:33,dur:6,rr:110,bt:0.6,beam:16,range:280},
  halo:{dur:8,r0:60,r1:400,band:54,tick:0.25,dmg:34},
  aurora:{n:3,dur:6,h:110,tick:0.25,dmg:8.0,burst:20,chMax:6,boss:3},
  mfall:{fall:1.1,r:360,dmg:220,frags:7,orb:150,dur:6,tick:0.4,fr:55,fd:22}
};
const EF=CONFIG.EFUSE;
const EL_ORDER=['deep','forest','sky','moon','star'];
function elKey(a,b){return'el:'+(EL_ORDER.indexOf(a)<=EL_ORDER.indexOf(b)?a+'+'+b:b+'+'+a);}
function elPairName(id){return id.slice(3).split('+').map(e=>ELEMENTS[e].name).join(' + ');}
function fusePairText(id){return id.indexOf('el:')===0?id.slice(3).split('+').map(e=>ELEMENTS[e].name+' 스킬').join(' + '):id.split('+').map(k=>SKILLS[k].name).join(' + ');}
Object.assign(FUSIONS,{
  'el:deep+deep':{name:'해구',en:'TRENCH',color:'#4fe8d4'},
  'el:deep+forest':{name:'맹그로브',en:'MANGROVE',color:'#7fe8a0'},
  'el:deep+sky':{name:'용오름',en:'WATERSPOUT',color:'#9fe4ff'},
  'el:deep+moon':{name:'해일',en:'TIDAL SURGE',color:'#9ff6ff'},
  'el:deep+star':{name:'은하수',en:'MILKY WAY',color:'#cfe0ff'},
  'el:forest+forest':{name:'세계수',en:'YGGDRASIL',color:'#b8ff9a'},
  'el:forest+sky':{name:'민들레 바람',en:'DANDELION GALE',color:'#f4ffe8'},
  'el:forest+moon':{name:'늑대 무리',en:'WOLF PACK',color:'#dfe8ff'},
  'el:forest+star':{name:'별씨',en:'STARSEED',color:'#e8f0a0'},
  'el:sky+sky':{name:'비프로스트',en:'BIFRÖST',color:'#ffe98a'},
  'el:sky+moon':{name:'달무리',en:'MOON HALO',color:'#e8eeff'},
  'el:sky+star':{name:'오로라',en:'AURORA',color:'#7dffb0'},
  'el:moon+moon':{name:'월식',en:'TOTAL ECLIPSE',color:'#ff6a5a'},
  'el:moon+star':{name:'달 낙하',en:'MOONFALL',color:'#f4f6ff'},
  'el:star+star':{name:'빅뱅',en:'BIG BANG',color:'#fff3c4'}
});
/* 설명은 CONFIG.EFUSE 숫자로 만든다 — 숫자를 바꾸면 설명도 따라 바뀐다 */
const n1=v=>String(Math.round(v*10)/10);
const EF_DESC={
  'el:deep+deep':F=>`커서를 지나는 해구가 ${F.trench.dur}초간 갈라진다. 주변 생물을 틈으로 끌어당기고, 틈 안의 생물은 0.25초마다 ${n1(F.trench.dmg)}P — 오래 머물수록 수압이 올라 최대 ${F.trench.rampMax}배. 닫히며 해구를 따라 빛이 분출한다(${n1(F.trench.er)}P).`,
  'el:deep+forest':F=>`화면 아래로 물이 차오르고 뿌리 ${F.mang.max}개가 생물을 붙잡아 끌어내린다. 붙잡을 때 ${n1(F.mang.grab)}P, ${F.mang.dur}초간 초당 ${n1(F.mang.dmg/F.mang.tick)}P. 붙잡힌 동안 속박.`,
  'el:deep+sky':F=>`물기둥 ${F.spout.n}개가 ${F.spout.dur}초간 무리를 찾아 떠돌며 빨아들이고 ${F.spout.tick}초마다 ${n1(F.spout.dmg)}P. 끝나며 비가 쏟아진다(반경 ${F.spout.endR}, ${n1(F.spout.end)}P).`,
  'el:deep+moon':F=>`파도가 왼쪽에서 오른쪽으로 화면을 쓸며 ${n1(F.tide.d1)}P와 함께 밀어내고, 썰물이 되돌아오며 ${n1(F.tide.d2)}P.`,
  'el:deep+star':F=>`커서를 지나는 별의 강이 ${F.milky.dur}초간 흐른다. 강 안의 생물을 하류로 떠밀며 ${F.milky.tick}초마다 ${n1(F.milky.dmg)}P.`,
  'el:forest+forest':F=>`커서 자리에 세계수가 ${F.ygg.dur}초간 자란다. 뿌리가 화면 전체로 퍼져 ${F.ygg.tick}초마다 모든 생물에 ${n1(F.ygg.dmg)}P와 속박. 가지 끝에서는 ${F.ygg.pat}초마다 꽃잎 폭풍(${n1(F.ygg.pPetal)}P) → 공명파(${n1(F.ygg.pSonic)}P) → 꽃덩굴 채찍(${n1(F.ygg.pThorn)}P) → 포자 폭탄(${n1(F.ygg.pSpore)}P)이 차례로 쏟아진다. 마지막에 꽃이 피며 등불 +${F.ygg.heal}.`,
  'el:forest+sky':F=>`홀씨 ${F.dand.n}개가 바람을 타고 퍼진다. 닿은 생물에 싹을 틔워 ${F.dand.root}초 속박한 뒤 터진다(반경 ${F.dand.r}, ${n1(F.dand.dmg)}P). 보스에는 홀씨 ${F.dand.boss}개까지.`,
  'el:forest+moon':F=>`은빛 늑대 ${F.wolf.n}마리가 ${F.wolf.dur}초간 가장 강한 적부터 사냥한다. 물기 ${n1(F.wolf.dmg)}P, 치명타 확률 ${Math.round(F.wolf.crit*100)}%.`,
  'el:forest+star':F=>`별똥 ${F.sseed.n}개가 무리에 떨어져(반경 ${F.sseed.r}, ${n1(F.sseed.dmg)}P) 별빛 나무로 자란다. 나무는 ${F.sseed.dur}초간 주변을 속박하고 ${F.sseed.bt}초마다 광선 ${n1(F.sseed.beam)}P.`,
  'el:sky+sky':F=>`화면을 가로지르는 무지개에서 일곱 빛기둥이 차례로 내리꽂힌다. 두 번 훑을 때마다 ${n1(F.bif.beam)}P, 마지막 일제 사격 ${n1(F.bif.fin)}P.`,
  'el:sky+moon':F=>`커서 둘레에 달무리가 ${F.halo.dur}초간 반경 ${F.halo.r0}에서 ${F.halo.r1}까지 번진다. 고리에 닿은 생물은 ${F.halo.tick}초마다 확정 치명타 ${n1(F.halo.dmg)}P.`,
  'el:sky+star':F=>`오로라 장막 ${F.aurora.n}겹이 ${F.aurora.dur}초에 걸쳐 화면 위에서 아래로 내려온다. 장막에 닿은 생물은 ${F.aurora.tick}초마다 ${n1(F.aurora.dmg)}P와 함께 하전되고, 끝에 자기 폭풍이 하전량만큼 내리꽂힌다(하전 1마다 ${n1(F.aurora.burst)}P, 최대 ${F.aurora.chMax}).`,
  'el:moon+moon':F=>`${F.ecl.dur}초간 화면이 붉게 가려지며 모든 공격이 치명타가 된다. 끝나면 붉은 달빛이 화면의 모든 적에게 그동안 준 피해의 ${Math.round(F.ecl.share*100)}%(최소 ${n1(F.ecl.floor)}P, 최대 ${n1(F.ecl.cap)}P).`,
  'el:moon+star':F=>`달이 커서 자리에 떨어진다(반경 ${F.mfall.r}, ${n1(F.mfall.dmg)}P). 파편 ${F.mfall.frags}개가 ${F.mfall.dur}초간 주위를 돌며 ${F.mfall.tick}초마다 ${n1(F.mfall.fd)}P.`,
  'el:star+star':F=>`커서에서 하얀 고리 3개가 화면 끝까지 퍼진다(고리마다 ${n1(F.bang.dmg)}P). 폭발 자리에 갓 태어난 별 ${F.bang.stars}개가 남아 ${F.bang.siv}초마다 가까운 적에게 별빛 ${n1(F.bang.sdmg)}P를 쏘고, 성운 먼지가 ${F.bang.slow}초간 생물을 느리게 한다.`
};
function efDescs(){for(const k in EF_DESC)FUSIONS[k].desc=EF_DESC[k](EF);}
efDescs();
const EF_CAST={'el:deep+deep':efTrench,'el:deep+forest':efMang,'el:deep+sky':efSpout,'el:deep+moon':efTide,'el:deep+star':efMilky,
  'el:forest+forest':efYgg,'el:forest+sky':efDand,'el:forest+moon':efWolf,'el:forest+star':efSseed,'el:sky+sky':efBif,
  'el:sky+moon':efHalo,'el:sky+star':efAurora,'el:moon+moon':efEcl,'el:moon+star':efMfall,'el:star+star':efBang};
Object.assign(FUSION_CAST,EF_CAST);

/* ---------- 공용 ---------- */
const efSS=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
function efRunInit(r){r.efx=[];r.ecl=null;}
function efAdd(o){o.t=0;o.dead=false;run.efx.push(o);return o;}
function efMobs(cb){const cs=run.creatures;for(let i=0;i<cs.length;i++){const c=cs[i];if(!c.dead&&onScreen(c))cb(c);}}
function efRoot(c,t){if(c&&!c.dead&&canCC(c)){if(!(c.root>0))c.rootT0=run.clock;c.root=Math.max(c.root||0,t);}}
function efBoss(x,y,r,d,crit){const h=bossHit(x,y,r);if(h)damage(h===2?run.boss.lure:run.boss,crit?d*critMul():d,'skill',crit?{crit:true}:null);return h;}
function efBossAll(d,crit){if(bossUp())damage(run.boss,crit?d*critMul():d,'skill',crit?{crit:true}:null);}
function efCrit(c,d){return damage(c,d*critMul(),'skill',{crit:true});}
function efFade(o,i,u){return Math.min(1,o.t/(i||0.3))*clamp((o.dur-o.t)/(u||0.4),0,1);}
function efPush(c,vx,vy){if(c.sp||c.isBoss)return;c.ix+=vx;c.iy+=vy;}

function updElFx(dt){const a=run.efx;if(run.ecl)run.ecl.t+=dt;
  for(let i=0;i<a.length;i++){const o=a[i];if(o.dead)continue;o.t+=dt;const f=EF_UPD[o.k];if(f)f(o,dt);if(o.t>=o.dur)o.dead=true;}}
function drawElFx(c){const a=run.efx;if(!a.length)return;const t=run.clock;
  for(let i=0;i<a.length;i++){const o=a[i];if(o.dead)continue;const f=EF_DRAW[o.k];if(f){c.save();f(c,o,t);c.restore();}}
  c.globalCompositeOperation='lighter';c.globalAlpha=1;}
function drawElOver(c){const a=run.efx;for(let i=0;i<a.length;i++){const o=a[i];if(!o.dead&&o.k==='ecl'){c.save();drawEclOver(c,o,run.clock);c.restore();}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1;}

/* ============ 1. 해구 TRENCH — 심해+심해 ============
   커서를 지나는 해구가 갈라져 생물을 끌어당긴다. 틈 안에 오래 있을수록 수압 피해가 커지고(최대 rampMax배), 닫힐 때 해구를 따라 빛이 분출한다. */
function efTrench(x,y){const F=EF.trench,L=Math.hypot(W,H)+120,pts=[];for(let u=-L/2;u<=L/2+1;u+=34)pts.push([u,rnd(-12,12),rnd(0.6,1.2)]);
  sfx('collapse');shake(0.45);flash(0.12);efAdd({k:'trench',x:x,y:y,a:rnd(-0.38,0.38),L:L,dur:F.dur+0.9,pts:pts,tick:0,ins:new Map(),bt:0,erupt:false,bub:0});}
function updTrench(o,dt){const F=EF.trench,ca=Math.cos(o.a),sa=Math.sin(o.a);
  if(o.t<F.dur){const op=Math.min(1,o.t/0.4);o.tick-=dt;const tk=o.tick<=0;if(tk)o.tick+=F.tick;const d=skillDmg(F.dmg);
    efMobs(c=>{const dx=c.x-o.x,dy=c.y-o.y,v=-dx*sa+dy*ca,av=Math.abs(v);if(av>F.pullR+c.r)return;
      if(canCC(c)&&av>3){const sg=v>0?1:-1,sp=Math.min(av,F.pull*op*dt*(av<F.hw?0.35:1));c.x+=sa*sg*sp;c.y-=ca*sg*sp;}
      if(av<=F.hw+c.r){const tin=(o.ins.get(c)||0)+dt;o.ins.set(c,tin);if(tk)damage(c,d*Math.min(F.rampMax,1+F.ramp*tin),'skill',null);}});
    if(tk&&bossUp()){const b=run.boss,v=-(b.x-o.x)*sa+(b.y-o.y)*ca;if(Math.abs(v)<F.hw+CONFIG.BOSS.ry){o.bt+=F.tick;damage(b,d*Math.min(F.rampMax,1+F.ramp*o.bt),'skill',null);}}
    o.bub-=dt;if(o.bub<=0){o.bub=0.03;const u=rnd(-o.L/2,o.L/2),px=o.x+ca*u,py=o.y+sa*u;if(px>-10&&px<W+10&&py>-10&&py<H+10)part(px,py,-sa*rnd(-30,30),rnd(-90,-30),rnd(0.6,1.2),Math.random()<0.3?'#ffffff':'#4fe8d4',rnd(1.2,2.4),1.2,-30);}}
  else if(!o.erupt){o.erupt=true;sfx('sonar');shake(0.55);flash(0.15);const d=skillDmg(F.er);
    for(let u=-o.L/2;u<=o.L/2;u+=F.erGap){const px=o.x+ca*u,py=o.y+sa*u;if(px<-60||px>W+60||py<-60||py>H+60)continue;const dl=(u+o.L/2)/o.L*0.35;
      schedule(dl,()=>{aoe(px,py,F.erR,d,'skill',null);for(let k=0;k<6;k++)part(px+rnd(-20,20),py,-sa*rnd(-60,60)+rnd(-40,40),rnd(-420,-160),rnd(0.5,0.9),k%2?'#9ff6ff':'#ffffff',rnd(1.5,2.6),1.4,420);});}}}
function drawTrench(c,o,t){const F=EF.trench,op=eOC(o.t/0.4),cl=o.t<F.dur?1:clamp(1-(o.t-F.dur)/0.35,0,1),w=F.hw*op*cl,ef=Math.min(1,o.t/0.3)*clamp((o.dur-o.t)/0.6,0,1);
  c.translate(o.x,o.y);c.rotate(o.a);const P=o.pts;
  /* 끌어당기는 수압 물결 */
  c.globalCompositeOperation='lighter';c.strokeStyle='#4fe8d4';c.lineWidth=1;if(o.t<F.dur)for(let q=0;q<3;q++){const f=((t*0.7+q/3)%1),vv=F.pullR*(1-f)+w;c.globalAlpha=0.22*f*ef;
    for(const sg of[-1,1]){c.beginPath();for(let k=0;k<P.length;k++){const y=sg*(vv+P[k][1]*0.5);if(k)c.lineTo(P[k][0],y);else c.moveTo(P[k][0],y);}c.stroke();}}
  /* 갈라진 틈 */
  if(w>0.5){c.globalCompositeOperation='source-over';c.globalAlpha=0.7*ef;c.fillStyle='#010409';c.beginPath();
    for(let k=0;k<P.length;k++){const y=P[k][1]-w*P[k][2];if(k)c.lineTo(P[k][0],y);else c.moveTo(P[k][0],y);}
    for(let k=P.length-1;k>=0;k--)c.lineTo(P[k][0],P[k][1]+w*P[k][2]);c.closePath();c.fill();
    c.globalCompositeOperation='lighter';const g=c.createLinearGradient(0,-w,0,w);g.addColorStop(0,'rgba(79,232,212,0)');g.addColorStop(0.5,rgba('#4fe8d4',0.16*ef));g.addColorStop(1,'rgba(79,232,212,0)');c.fillStyle=g;c.globalAlpha=1;c.fill();
    for(const sg of[-1,1]){c.beginPath();for(let k=0;k<P.length;k++){const y=P[k][1]+sg*w*P[k][2];if(k)c.lineTo(P[k][0],y);else c.moveTo(P[k][0],y);}
      c.globalAlpha=0.3*ef;c.strokeStyle='#4fe8d4';c.lineWidth=6;c.stroke();c.globalAlpha=0.9*ef;c.strokeStyle='#bffff4';c.lineWidth=1.4;c.stroke();}
    for(let k=0;k<P.length;k+=2){const tw=0.5+0.5*Math.sin(t*4+k*1.7);dg('#9ff6ff',P[k][0],P[k][1]+Math.sin(t*2+k)*w*0.5,4+3*tw,0.5*tw*ef);}}
  /* 분출 */
  if(o.erupt){const q=clamp(1-(o.t-F.dur)/0.9,0,1);c.globalCompositeOperation='lighter';
    for(let u=-o.L/2;u<=o.L/2;u+=F.erGap){dg('#9ff6ff',u,0,F.erR*(1.4-0.4*q),0.45*q);dg('#ffffff',u,0,26,0.7*q);
      c.globalAlpha=0.5*q;c.strokeStyle='#bffff4';c.lineWidth=3*q+1;c.beginPath();c.moveTo(u,0);c.lineTo(u,-140*(1-q*0.5));c.stroke();}}}

/* ============ 2. 세계수 YGGDRASIL — 숲+숲 ============ */
function efYgg(x,y){sfx('syn');flash(0.1);const segs=[],tips=[];
  (function br(x0,y0,a,len,w,d){const x2=x0+Math.cos(a)*len,y2=y0+Math.sin(a)*len;segs.push([x0,y0,x2,y2,w,d]);if(d>=5){tips.push([x2,y2,rnd(TAU),rint(0,2)]);return;}
    const n=d<1?3:2;for(let i=0;i<n;i++)br(x2,y2,a+(n===3?(i-1)*0.6:(i?0.44:-0.44))+rnd(-0.18,0.18),len*rnd(0.68,0.8),w*0.66,d+1);})(0,0,-Math.PI/2,62,8,0);
  const bx=x,by=y+110,roots=[];
  for(let i=0;i<12;i++){let a=i*TAU/12+rnd(-0.2,0.2),px=bx,py=by;const pts=[px,py];for(let k=0;k<70;k++){a+=rnd(-0.32,0.32);px+=Math.cos(a)*36;py+=Math.sin(a)*36;pts.push(px,py);if(px<-60||px>W+60||py<-60||py>H+60)break;}roots.push(pts);}
  efAdd({k:'ygg',x:bx,y:by,dur:EF.ygg.dur,segs:segs,tips:tips,roots:roots,tick:0.4,pulses:[],lf:0,bloom:false});}
function updYgg(o,dt){const F=EF.ygg;o.tick-=dt;
  if(o.tick<=0&&o.t<F.dur-0.3){o.tick+=F.tick;o.pulses.push(o.t);if(o.pulses.length>3)o.pulses.shift();const d=skillDmg(F.dmg);
    efMobs(c=>{damage(c,d,'skill',null);efRoot(c,F.root);});efBossAll(d*F.boss);}
  if(o.t>1.1&&o.t<F.dur-0.4){o.pt=(o.pt===undefined?0:o.pt)-dt;if(o.pt<=0){o.pt+=F.pat;const kd=TREE_PAT[(o.pi=(o.pi||0)+1)%4],cf={petal:F.pPetal,sonic:F.pSonic,thorn:F.pThorn,spore:F.pSpore}[kd];treeAtk(kd,o.x,kd==='thorn'?o.y:o.y-170,skillDmg(cf),1.5,'skill');}}
  o.lf-=dt;if(o.lf<=0&&o.tips.length){o.lf=0.08;const tp=o.tips[rint(0,o.tips.length-1)],g=Math.min(1,o.t/1.2);if(g>=1)part(o.x+tp[0]*1.25,o.y+tp[1]*1.25,rnd(-20,20),rnd(-10,10),rnd(1.5,2.4),tp[3]?'#ffe9a8':'#b8ff9a',rnd(1.2,2),0.6,30);}
  if(!o.bloom&&o.t>=F.dur-0.3){o.bloom=true;run.lantern=Math.min(run.lanternMax,run.lantern+F.heal);sfx('buff');flash(0.15);
    const cx=o.x,cy=o.y-160;ring(cx,cy,20,260,0.8,'#ffb8d8',3,{a:0.9});ring(cx,cy,10,180,0.6,'#b8ff9a',2,{a:0.7,delay:0.1});
    for(let k=0;k<60;k++){const a=rnd(TAU),s=rnd(60,260);part(cx+Math.cos(a)*40,cy+Math.sin(a)*30,Math.cos(a)*s,Math.sin(a)*s-40,rnd(1,1.8),k%3?'#ffb8d8':'#fff0f6',rnd(1.5,3),1.4,40);}
    toast('세계수의 꽃 · 등불 +'+F.heal);}}
function drawYgg(c,o,t){const g=Math.min(1,o.t/1.0),fd=clamp((o.dur-o.t)/0.6,0,1),s=1.25;c.globalCompositeOperation='lighter';
  /* 뿌리: 화면 전체로 퍼지는 빛줄기 */
  const rg=eOC(o.t/1.4);for(const pts of o.roots){const n=Math.max(2,Math.floor(pts.length/2*rg));
    c.globalAlpha=0.1*fd;c.strokeStyle='#8dff8a';c.lineWidth=6;c.beginPath();c.moveTo(pts[0],pts[1]);for(let k=1;k<n;k++)c.lineTo(pts[k*2],pts[k*2+1]);c.stroke();
    c.globalAlpha=0.4*fd;c.lineWidth=1.4;c.strokeStyle='#c8ffb0';c.stroke();
    for(const pt of o.pulses){const q=(o.t-pt)/0.7;if(q<0||q>1)continue;const idx=Math.min(n-1,Math.floor(q*(pts.length/2-1)));dg('#e8ffd0',pts[idx*2],pts[idx*2+1],10,0.8*(1-q)*fd);}}
  /* 나무 */
  c.translate(o.x,o.y);c.scale(s,s);dg('#8dff8a',0,-140,200,0.22*g*fd);dg('#ffe9a8',0,-150,90,0.12*g*fd);dg('#b8ff9a',0,0,60,0.35*fd);
  c.lineCap='round';for(const sg of o.segs){const dp=sg[5],gg=clamp(g*6-dp,0,1);if(gg<=0)continue;const x2=lerp(sg[0],sg[2],gg),y2=lerp(sg[1],sg[3],gg);
    c.globalAlpha=0.3*fd;c.strokeStyle='#8dff8a';c.lineWidth=sg[4]*1.8+2;c.beginPath();c.moveTo(sg[0],sg[1]);c.lineTo(x2,y2);c.stroke();
    c.globalAlpha=0.9*fd;c.strokeStyle=hx2('#f0ffd8','#b8ff9a',dp/5);c.lineWidth=Math.max(0.8,sg[4]*0.55);c.stroke();}
  if(g>=0.95)for(const tp of o.tips){const tw=0.6+0.4*Math.sin(t*3+tp[2]),cl=tp[3]===0?'#b8ff9a':tp[3]===1?'#ffe9a8':'#9fe8ff';dg(cl,tp[0],tp[1],13,0.75*tw*fd);dg('#ffffff',tp[0],tp[1],3,0.8*tw*fd);
    if(tw>0.97)drawGlint(c,tp[0],tp[1],9,0.8*fd,0);}
  c.lineCap='butt';}

/* ============ 3. 비프로스트 BIFRÖST — 하늘+하늘 ============ */
const BIF=['#ff8a9a','#ffbe7a','#ffe98a','#9df0a8','#8cd2ff','#9a9cff','#d6a0ff'];
function bifArc(){const cx=W/2,cy=H*1.35,R=H*1.17;return{cx:cx,cy:cy,R:R};}
function bifY(x){const A=bifArc(),dx=x-A.cx;return A.cy-Math.sqrt(Math.max(0,A.R*A.R-dx*dx));}
function efBif(){const F=EF.bif;sfx('prism');flash(0.12);efAdd({k:'bif',dur:3.6});
  for(let i=0;i<7;i++){schedule(0.45+i*F.gap,()=>bifBeam(i,F.beam));schedule(1.55+(6-i)*F.gap,()=>bifBeam(i,F.beam));}
  schedule(2.65,()=>{for(let i=0;i<7;i++)bifBeam(i,F.fin);shake(0.45);flash(0.25);});}
function bifBeam(i,dm){if(!run||run.ended)return;const x=(i+0.5)*W/7,hw=W/14,d=skillDmg(dm);
  efMobs(c=>{if(Math.abs(c.x-x)<hw+c.r*0.5)damage(c,d,'skill',null);});
  if(bossUp()&&Math.abs(run.boss.x-x)<hw+CONFIG.BOSS.rx*0.6)damage(run.boss,d*EF.bif.boss,'skill',null);
  efAdd({k:'bifb',x:x,hw:hw,col:BIF[i],dur:0.55});sfx('ray');
  for(let k=0;k<10;k++)part(x+rnd(-hw,hw)*0.8,H-rnd(0,40),rnd(-40,40),rnd(-260,-80),rnd(0.4,0.8),k%2?BIF[i]:'#ffffff',rnd(1.2,2.4),2,200);}
function drawBif(c,o,t){const A=bifArc(),f=efFade(o,0.35,0.6),g=eOC(o.t/0.45);c.globalCompositeOperation='lighter';c.lineCap='round';
  for(let k=0;k<7;k++){const r=A.R-k*10;c.globalAlpha=0.3*f;c.strokeStyle=BIF[k];c.lineWidth=10;c.beginPath();c.arc(A.cx,A.cy,r,Math.PI,Math.PI+Math.PI*g);c.stroke();}
  c.globalAlpha=0.12*f;c.strokeStyle='#ffffff';c.lineWidth=80;c.beginPath();c.arc(A.cx,A.cy,A.R-30,Math.PI,Math.PI+Math.PI*g);c.stroke();
  for(let k=0;k<14;k++){const an=Math.PI+((k*0.0731+t*0.05)%1)*Math.PI*g,r=A.R-rnd(0,60);drawGlint(c,A.cx+Math.cos(an)*r,A.cy+Math.sin(an)*r,5+3*Math.sin(t*6+k),0.6*f,0);}
  c.lineCap='butt';}
function drawBifb(c,o){const p=o.t/o.dur,f=p<0.15?p/0.15:1-(p-0.15)/0.85,y0=bifY(o.x),w=o.hw*(1-0.5*p);c.globalCompositeOperation='lighter';
  const g=c.createLinearGradient(o.x-w,0,o.x+w,0);g.addColorStop(0,rgba(o.col,0));g.addColorStop(0.5,rgba(o.col,0.62*f));g.addColorStop(1,rgba(o.col,0));c.fillStyle=g;c.fillRect(o.x-w,y0,w*2,H-y0);
  c.globalAlpha=0.5*f;c.fillStyle=o.col;c.fillRect(o.x-6-6*f,y0,12+12*f,H-y0);c.globalAlpha=0.75*f;c.fillStyle='#ffffff';c.fillRect(o.x-1-1.5*f,y0,2+3*f,H-y0);dg(o.col,o.x,y0,60,0.7*f);dg('#ffffff',o.x,H,90,0.4*f);dg(o.col,o.x,H,160,0.3*f);}

/* ============ 4. 월식 TOTAL ECLIPSE — 달+달 ============ */
function efEcl(x,y){const F=EF.ecl;run.ecl={t:0,sum:0};sfx('collapse');flash(0.18);shake(0.2);
  efAdd({k:'ecl',x:x,y:Math.max(90,y-150),dur:F.dur+1.1,done:false,rays:[]});}
function eclDmg(amt,e){if(!run.ecl||run.shK!==1||(e&&e.crit))return null;return Object.assign({},e||{},{crit:true});}
function updEcl(o,dt){const F=EF.ecl;if(o.done)return;if(o.t>=F.dur||!run.ecl){o.done=true;const s=run.ecl?run.ecl.sum:0;run.ecl=null;const d=Math.max(skillDmg(F.floor),Math.min(s*F.share,skillDmg(F.cap)));
  sfx('flare');flash(0.3);shake(0.5);ring(o.x,o.y,40,Math.hypot(W,H),0.9,'#ff6a5a',3,{a:0.8});
  if(d>0){efMobs(c=>{if(o.rays.length<40)o.rays.push([c.x,c.y]);damage(c,d,'skill',{crit:true});});efBossAll(d);if(bossUp()&&o.rays.length<40)o.rays.push([run.boss.x,run.boss.y]);}
  o.endT=o.t;}}
function drawEclOver(c,o,t){const F=EF.ecl,on=o.t<F.dur,f=on?Math.min(1,o.t/0.4):clamp(1-(o.t-F.dur)/0.8,0,1);
  /* 화면: 붉은 기운이 도는 깊은 어둠 (지구 그림자 속) */
  c.globalCompositeOperation='source-over';c.globalAlpha=0.34*f;c.fillStyle='#07030a';c.fillRect(0,0,W,H);
  const vg=c.createRadialGradient(W/2,H/2,Math.min(W,H)*0.25,W/2,H/2,Math.hypot(W,H)*0.6);vg.addColorStop(0,'rgba(70,14,22,0)');vg.addColorStop(1,'rgba(84,18,26,0.4)');c.globalAlpha=f;c.fillStyle=vg;c.fillRect(0,0,W,H);
  const mx=o.x,my=o.y,R=56;c.globalCompositeOperation='lighter';dg('#b8452e',mx,my,R*2.9,0.32*f);dg('#ff9a6a',mx,my,R*1.6,0.2*f);
  /* 지구 그림자 테: 천천히 도는 가는 점선 두 줄 */
  c.lineWidth=1;c.strokeStyle='#ffb49a';c.globalAlpha=0.22*f;c.setLineDash([2,7]);c.lineDashOffset=-t*6;c.beginPath();c.arc(mx,my,R*1.55,0,TAU);c.stroke();
  c.globalAlpha=0.12*f;c.setLineDash([18,10]);c.lineDashOffset=t*4;c.beginPath();c.arc(mx,my,R*2.05,0,TAU);c.stroke();c.setLineDash([]);
  /* 붉게 물든 달: 한쪽 가장자리만 살짝 밝다 */
  c.globalCompositeOperation='source-over';const mg=c.createRadialGradient(mx-R*0.38,my-R*0.32,R*0.1,mx,my,R);mg.addColorStop(0,'#93432c');mg.addColorStop(0.55,'#55190f');mg.addColorStop(1,'#1c0709');
  c.globalAlpha=f;c.fillStyle=mg;c.beginPath();c.arc(mx,my,R,0,TAU);c.fill();
  c.save();c.clip();c.fillStyle='#2a0a0c';c.globalAlpha=0.35*f;for(const m of[[-0.25,-0.1,0.32],[0.22,0.18,0.26],[0.05,-0.42,0.18],[-0.35,0.35,0.2]]){c.beginPath();c.ellipse(mx+m[0]*R,my+m[1]*R,m[2]*R,m[2]*R*0.8,0.4,0,TAU);c.fill();}c.restore();
  c.globalCompositeOperation='lighter';c.lineWidth=2;c.strokeStyle='#7fd6e0';c.globalAlpha=0.3*f;c.beginPath();c.arc(mx,my,R-1,Math.PI*1.02,Math.PI*1.58);c.stroke();
  c.lineWidth=1.2;c.strokeStyle='#ffb08a';c.globalAlpha=0.55*f;c.beginPath();c.arc(mx,my,R+0.5,0,TAU);c.stroke();
  if(o.t<0.7){const q=1-o.t/0.7;drawGlint(c,mx+R*0.7,my-R*0.7,40*q+6,q,0);dg('#ffffff',mx+R*0.7,my-R*0.7,26,q);}
  if(on&&run.ecl){c.globalAlpha=0.8*f;c.fillStyle='#ffc8b4';c.font='500 12px ui-monospace,monospace';c.textAlign='center';c.fillText(Math.round(Math.min(run.ecl.sum*F.share,skillDmg(F.cap))).toLocaleString(),mx,my+R+24);c.textAlign='left';}
  if(o.endT!==undefined){const q=clamp(1-(o.t-o.endT)/0.6,0,1);if(q>0)for(const r of o.rays){c.globalAlpha=0.45*q;c.strokeStyle='#ff8a6a';c.lineWidth=4*q+1;c.beginPath();c.moveTo(mx,my);c.lineTo(r[0],r[1]);c.stroke();c.globalAlpha=0.9*q;c.strokeStyle='#ffe0d0';c.lineWidth=1;c.stroke();dg('#ff8a6a',r[0],r[1],22,0.8*q);}}}

/* ============ 5. 빅뱅 BIG BANG — 별+별 ============ */
function efBang(x,y){const R=Math.max(Math.hypot(x,y),Math.hypot(W-x,y),Math.hypot(x,H-y),Math.hypot(W-x,H-y))+40,dust=[];
  const DC=['#ffcf5e','#ff9ad0','#8cc4ff','#c9a8ff','#ffffff','#9ff6ff'];
  for(let i=0;i<150;i++){const a=rnd(TAU);dust.push({a:a,d:rnd(40,R),c:DC[i%DC.length],s:rnd(1,2.6),ph:rnd(TAU),dr:rnd(6,22)});}
  sfx('collapse');efAdd({k:'bang',x:x,y:y,R:R,dur:6,hits:[new Set(),new Set(),new Set()],bh:[0,0,0],banged:false,dust:dust,stars:null});}
function bangR(o,i){const q=(o.t-0.5-i*0.28)/0.9;return q<0?-1:q>1?-2:o.R*Math.pow(q,0.8);}
function updBang(o,dt){const F=EF.bang;if(!o.banged&&o.t>=0.5){o.banged=true;sfx('flare');flash(0.6);shake(0.8);run.hitstop=Math.max(run.hitstop,0.05);
    for(let k=0;k<70;k++){const a=rnd(TAU),s=rnd(200,900);part(o.x,o.y,Math.cos(a)*s,Math.sin(a)*s,rnd(0.5,1.1),k%4?'#fff3c4':'#ffffff',rnd(1.4,3),2.2);}}
  const d=skillDmg(F.dmg);for(let i=0;i<3;i++){const r=bangR(o,i);if(r<0)continue;const hs=o.hits[i];
    inCircle(o.x,o.y,r+F.band,(c,dx,dy)=>{if(hs.has(c))return;const l=Math.hypot(dx,dy);if(l<r-F.band-c.r)return;hs.add(c);damage(c,d,'skill',{x:o.x,y:o.y});});
    if(!o.bh[i]&&bossUp()){const b=run.boss;if(Math.hypot(b.x-o.x,b.y-o.y)<=r+CONFIG.BOSS.rx){o.bh[i]=1;damage(b,d*F.boss,'skill',null);}}}
  if(o.t>1.8&&o.t<1.8+F.slow)efMobs(c=>{if(canCC(c))c.nebU=run.clock+0.25;});
  /* 갓 태어난 별: 폭발 자리 둘레에 남아 가까운 적에게 별빛을 쏜다 */
  if(!o.stars&&o.t>=1.1){o.stars=[];for(let k=0;k<F.stars;k++){const a=k*TAU/F.stars+rnd(-0.3,0.3),r=rnd(130,230);o.stars.push({x:clamp(o.x+Math.cos(a)*r,30,W-30),y:clamp(o.y+Math.sin(a)*r,30,H-30),bt:rnd(0,0.4),ph:rnd(TAU),bm:[],t0:o.t+k*0.08});}}
  if(o.stars&&o.t<o.dur-0.35)for(const st of o.stars){for(const bm of st.bm)bm.t-=dt;st.bm=st.bm.filter(bm=>bm.t>0);if(o.t<st.t0)continue;st.bt-=dt;if(st.bt>0)continue;st.bt=F.siv;const sd=skillDmg(F.sdmg),b=run.boss;
    if(bossUp()&&Math.hypot(b.x-st.x,b.y-st.y)<F.srange+CONFIG.BOSS.rx&&Math.random()<0.5){damage(b,sd,'skill',null);st.bm.push({x:b.x,y:b.y,t:0.2});}
    else{const c=findTarget(st.x,st.y,'near',F.srange,null);if(c){damage(c,sd,'skill',null);st.bm.push({x:c.x,y:c.y,t:0.2});}}}}
function drawBang(c,o,t){c.globalCompositeOperation='lighter';
  if(o.t<0.5){const p=o.t/0.5;dg('#ffffff',o.x,o.y,6+30*p*p,0.5+0.5*p);dg('#c9a8ff',o.x,o.y,140*(1-p)+30,0.3*p);c.strokeStyle='#ffffff';c.lineWidth=1.2;
    for(let k=0;k<36;k++){const an=k*TAU/36+k*0.37,r0=320*(1-p)+((k*53)%70),r1=r0*0.7;c.globalAlpha=0.6*p;c.beginPath();c.moveTo(o.x+Math.cos(an)*r0,o.y+Math.sin(an)*r0);c.lineTo(o.x+Math.cos(an)*r1,o.y+Math.sin(an)*r1);c.stroke();}return;}
  const tb=o.t-0.5,cf=Math.max(0,1-tb/1.2);if(cf>0){dg('#fff3c4',o.x,o.y,260*(1-cf*0.5),0.7*cf);dg('#ffffff',o.x,o.y,80*cf+10,cf);}
  for(let i=0;i<3;i++){const r=bangR(o,i);if(r<0)continue;const q=r/o.R,a=1-q*0.6;
    c.globalAlpha=0.2*a;c.strokeStyle=i===1?'#c9a8ff':'#ffcf5e';c.lineWidth=28;c.beginPath();c.arc(o.x,o.y,r,0,TAU);c.stroke();
    c.globalAlpha=0.35*a;c.strokeStyle='#9ff6ff';c.lineWidth=3;c.beginPath();c.arc(o.x,o.y,r+9,0,TAU);c.stroke();
    c.globalAlpha=0.35*a;c.strokeStyle='#ff9ad0';c.beginPath();c.arc(o.x,o.y,Math.max(1,r-9),0,TAU);c.stroke();
    c.globalAlpha=0.95*a;c.strokeStyle='#ffffff';c.lineWidth=2.4;c.beginPath();c.arc(o.x,o.y,r,0,TAU);c.stroke();}
  const df=clamp((o.t-1.1)/0.6,0,1)*clamp((o.dur-o.t)/0.8,0,1);if(df>0)for(const d of o.dust){const r=d.d+d.dr*(o.t-1.1),x=o.x+Math.cos(d.a)*r,y=o.y+Math.sin(d.a)*r;if(x<-20||x>W+20||y<-20||y>H+20)continue;
    const tw=0.5+0.5*Math.sin(t*2+d.ph);dg(d.c,x,y,d.s*9,0.22*df*tw+0.06*df);if(d.s>2.3)drawGlint(c,x,y,d.s*3,0.7*df*tw,0);}
  if(o.stars){const sf=clamp((o.dur-o.t)/0.4,0,1);for(const st of o.stars){const g=eOC((o.t-st.t0)/0.35);if(g<=0)continue;const tw=0.8+0.2*Math.sin(t*6+st.ph),a=g*sf;
    dg('#fff3c4',st.x,st.y,46*tw,0.35*a);dg('#ffffff',st.x,st.y,10,0.9*a);drawGlint(c,st.x,st.y,16*tw*g,a,t*0.4+st.ph);
    c.globalAlpha=0.3*a;c.strokeStyle='#ffcf5e';c.lineWidth=1;c.beginPath();c.arc(st.x,st.y,14+4*Math.sin(t*3+st.ph),0,TAU);c.stroke();
    for(const bm of st.bm){const q=bm.t/0.2;c.globalAlpha=0.35*q;c.strokeStyle='#ffcf5e';c.lineWidth=5;c.beginPath();c.moveTo(st.x,st.y);c.lineTo(bm.x,bm.y);c.stroke();c.globalAlpha=0.95*q;c.strokeStyle='#ffffff';c.lineWidth=1.3;c.stroke();dg('#fff3c4',bm.x,bm.y,14,0.8*q);}}}}

/* ============ 6. 맹그로브 MANGROVE — 심해+숲 ============ */
function efMang(){sfx('sonar');shake(0.2);efAdd({k:'mang',dur:EF.mang.dur+0.7,grips:[],scan:0.15,tick:EF.mang.tick,bg:null,seen:new Set()});}
function mangLv(o){const F=EF.mang,up=eOC(o.t/0.6),dn=clamp((o.dur-o.t)/0.6,0,1);return H-150*up*dn;}
function updMang(o,dt){const F=EF.mang,live=o.t<F.dur;
  for(const g of o.grips){if(g.done)continue;g.t+=dt;const c=g.c;if(c.dead||!live){g.done=true;g.rt=0;continue;}
    if(!g.hit&&g.t>=0.25){g.hit=true;damage(c,skillDmg(F.grab),'skill',null);sparks(c.x,c.y,'#9fffc8',5,180,0.3,1.4);}
    if(g.hit&&!c.dead&&canCC(c)){efRoot(c,0.3);c.y=Math.min(H-c.r,c.y+F.pull*dt);}}
  for(const g of o.grips)if(g.done)g.rt+=dt;
  o.grips=o.grips.filter(g=>!g.done||g.rt<0.35);
  if(live){o.scan-=dt;if(o.scan<=0){o.scan=0.2;let act=0;for(const g of o.grips)if(!g.done)act++;
    if(act<F.max){const cand=[];efMobs(c=>{if(!o.seen.has(c)&&canCC(c))cand.push(c);});cand.sort((a,b)=>b.y-a.y);
      for(let i=0;i<cand.length&&act<F.max&&i<3;i++){const c=cand[i];o.seen.add(c);o.grips.push({c:c,t:0,x0:clamp(c.x+rnd(-70,70),10,W-10),bend:rnd(-1,1),hit:false,done:false,rt:0});act++;}}}
    if(!o.bg&&bossUp()&&o.t>0.3)o.bg={t:0,xs:[rnd(-90,-40),rnd(-20,20),rnd(40,90)]};
    o.tick-=dt;if(o.tick<=0){o.tick+=F.tick;const d=skillDmg(F.dmg);for(const g of o.grips)if(g.hit&&!g.done&&!g.c.dead)damage(g.c,d,'skill',null);
      if(o.bg&&bossUp())damage(run.boss,d*F.boss,'skill',null);}}
  if(o.bg)o.bg.t+=dt;}
function mangRoot(c,x0,x1,y1,bend,gr,t,a){const y0=H+20,cx=x0+(x1-x0)*0.25+bend*60,cy=lerp(y0,y1,0.55),n=16,m=Math.max(2,Math.ceil(n*gr));
  c.beginPath();for(let k=0;k<=m;k++){const u=k/m*gr,q=1-u,x=q*q*x0+2*q*u*cx+u*u*x1+Math.sin(u*12+t*3)*2,y=q*q*y0+2*q*u*cy+u*u*y1;if(k)c.lineTo(x,y);else c.moveTo(x,y);}
  c.globalAlpha=0.28*a;c.strokeStyle='#7fe8a0';c.lineWidth=7;c.stroke();c.globalAlpha=0.85*a;c.strokeStyle='#d8ffb0';c.lineWidth=1.8;c.stroke();
  for(let k=2;k<m;k+=3){const u=k/m*gr,q=1-u,x=q*q*x0+2*q*u*cx+u*u*x1,y=q*q*y0+2*q*u*cy+u*u*y1;dg('#9fffc8',x,y,5,0.6*a);}}
function drawMang(c,o,t){const lv=mangLv(o);c.globalCompositeOperation='lighter';
  c.beginPath();c.moveTo(0,H);for(let x=0;x<=W+24;x+=24)c.lineTo(x,lv+6*Math.sin(x*0.02+t*2)+4*Math.sin(x*0.05-t*3));c.lineTo(W,H);c.closePath();
  const g=c.createLinearGradient(0,lv-10,0,H);g.addColorStop(0,'rgba(127,232,200,0.22)');g.addColorStop(1,'rgba(40,120,110,0.12)');c.fillStyle=g;c.globalAlpha=1;c.fill();
  c.beginPath();for(let x=0;x<=W+24;x+=24){const y=lv+6*Math.sin(x*0.02+t*2)+4*Math.sin(x*0.05-t*3);if(x)c.lineTo(x,y);else c.moveTo(x,y);}c.globalAlpha=0.6;c.strokeStyle='#bfffe8';c.lineWidth=1.6;c.stroke();
  for(let k=0;k<18;k++){const x=((k*137.5+t*20)%W),y=lv+12+((k*53)%110);dg('#bfffe8',x,y,4+2*Math.sin(t*3+k),0.35);}
  for(const g2 of o.grips){const c2=g2.c,gr=g2.done?Math.max(0,1-g2.rt/0.35):Math.min(1,g2.t/0.25);if(gr<=0)continue;mangRoot(c,g2.x0,c2.x,c2.y,g2.bend,gr,t,1);}
  if(o.bg&&bossUp()){const b=run.boss,gr=Math.min(1,o.bg.t/0.35)*clamp((o.dur-0.6-o.t)/0.35,0,1);for(let k=0;k<3;k++)mangRoot(c,clamp(b.x+o.bg.xs[k]*1.6,10,W-10),b.x+o.bg.xs[k],b.y+CONFIG.BOSS.ry*0.6,k-1,gr,t+k,1);}}

/* ============ 7. 용오름 WATERSPOUT — 심해+하늘 ============ */
function efSpout(x,y){const F=EF.spout,sp=[];for(let i=0;i<F.n;i++){const a=i*TAU/F.n-Math.PI/2;sp.push({x:x+Math.cos(a)*60,y:y+Math.sin(a)*60,vx:Math.cos(a)*120,vy:Math.sin(a)*120,re:0.2+i*0.15,tx:x,ty:y,tick:i*0.1,ph:rnd(TAU)});}
  sfx('mael');efAdd({k:'spout',dur:F.dur+0.6,sp:sp,ended:false});}
function updSpout(o,dt){const F=EF.spout,live=o.t<F.dur;
  if(live){const dn=densest(3);for(let i=0;i<o.sp.length;i++){const s=o.sp[i];s.re-=dt;if(s.re<=0){s.re=1;const p=dn.length?dn[i%dn.length]:null;if(p){s.tx=p.x+rnd(-40,40);s.ty=p.y+rnd(-40,40);}else{s.tx=rnd(120,W-120);s.ty=rnd(120,H-120);}}
    const dx=s.tx-s.x,dy=s.ty-s.y,l=Math.hypot(dx,dy)||1,sp2=Math.min(F.spd,l*2),k=Math.min(1,dt*2.5);s.vx+=(dx/l*sp2-s.vx)*k;s.vy+=(dy/l*sp2-s.vy)*k;
    s.x=clamp(s.x+s.vx*dt,40,W-40);s.y=clamp(s.y+s.vy*dt,60,H-30);
    inCircle(s.x,s.y,F.pullR,(c,ddx,ddy)=>{if(!canCC(c))return;const L=Math.hypot(ddx,ddy)||1,pw=F.pull*(1-0.5*L/F.pullR)*dt;c.x-=ddx/L*pw;c.y-=ddy/L*pw;c.x+=-ddy/L*70*dt;c.y+=ddx/L*70*dt;});
    s.tick-=dt;if(s.tick<=0){s.tick+=F.tick;aoe(s.x,s.y,F.r,skillDmg(F.dmg),'skill',null);}
    if(Math.random()<0.6)part(s.x+rnd(-30,30),s.y+20,rnd(-120,120),rnd(-160,-40),rnd(0.3,0.6),'#bfeaff',rnd(1,2),2,300);}}
  else if(!o.ended){o.ended=true;sfx('sonar');shake(0.3);for(const s of o.sp){aoe(s.x,s.y,F.endR,skillDmg(F.end),'skill',null);ring(s.x,s.y,20,F.endR,0.5,'#9fe4ff',2.4,{a:0.9});
    for(let k=0;k<30;k++)part(s.x+rnd(-F.endR,F.endR),s.y-rnd(120,260),rnd(-20,20),rnd(300,520),rnd(0.35,0.6),k%2?'#9fe4ff':'#ffffff',rnd(1,1.8),0.5,200);}}}
function drawSpout(c,o,t){const F=EF.spout,f=Math.min(1,o.t/0.4)*clamp((F.dur-o.t)/0.4,0,1);if(f<=0)return;c.globalCompositeOperation='lighter';
  for(const s of o.sp){const by=s.y+24,top=s.y-250,hh=by-top,wob=u=>Math.sin(u*3+t*1.5+s.ph)*22*u;
    for(let k=0;k<4;k++)dg('#9fb8d8',s.x+wob(1)+(k-1.5)*45,top+Math.sin(k*2+t)*8,70,0.14*f);
    c.beginPath();for(let k=0;k<=20;k++){const u=k/20,w=12+80*Math.pow(u,1.6);c.lineTo(s.x+wob(u)-w,by-u*hh);}for(let k=20;k>=0;k--){const u=k/20,w=12+80*Math.pow(u,1.6);c.lineTo(s.x+wob(u)+w,by-u*hh);}c.closePath();
    const g=c.createLinearGradient(0,top,0,by);g.addColorStop(0,rgba('#9fe4ff',0.04*f));g.addColorStop(1,rgba('#bfeaff',0.2*f));c.fillStyle=g;c.globalAlpha=1;c.fill();
    c.strokeStyle='#cff2ff';c.lineWidth=1.2;for(let j=0;j<9;j++){c.beginPath();for(let k=0;k<=24;k++){const u=k/24,w=12+80*Math.pow(u,1.6),ph=j*TAU/9+t*7-u*6,x=s.x+wob(u)+Math.sin(ph)*w,y=by-u*hh+Math.cos(ph)*w*0.12;if(k)c.lineTo(x,y);else c.moveTo(x,y);}
      c.globalAlpha=0.22*f;c.stroke();}
    c.globalAlpha=0.55*f;c.strokeStyle='#ffffff';c.lineWidth=1.4;for(let q=0;q<2;q++){c.beginPath();c.ellipse(s.x,by,40+q*26+6*Math.sin(t*6+q),10+q*6,0,t*3*(q?-1:1),t*3*(q?-1:1)+4.5);c.stroke();}
    dg('#9fe4ff',s.x,by,90,0.3*f);dg('#ffffff',s.x,by,24,0.4*f);}}

/* ============ 8. 해일 TIDAL SURGE — 심해+달 ============ */
function efTide(){sfx('whale');shake(0.3);efAdd({k:'tide',dur:3.1,h1:new Set(),h2:new Set(),b1:0,b2:0});}
function tideX(o){if(o.t<1.1)return{x:lerp(-160,W+160,efSS(o.t/1.1)),dir:1,a:1};if(o.t>=1.6&&o.t<2.7)return{x:lerp(W+160,-160,efSS((o.t-1.6)/1.1)),dir:-1,a:0.75};return null;}
function updTide(o,dt){const F=EF.tide,w=tideX(o);if(!w)return;const hs=w.dir>0?o.h1:o.h2,d=skillDmg(w.dir>0?F.d1:F.d2),pw=F.push*w.a*w.dir;
  efMobs(c=>{if(hs.has(c))return;const rel=(w.x-c.x)*w.dir;if(rel>=0&&rel<F.w){hs.add(c);damage(c,d,'skill',null);if(!c.dead)efPush(c,pw,rnd(-40,40));}});
  if(bossUp()){const b=run.boss,k=w.dir>0?'b1':'b2';if(!o[k]&&(w.x-b.x)*w.dir>=-CONFIG.BOSS.rx){o[k]=1;damage(b,d*F.boss,'skill',null);shake(0.2);}}
  if(Math.random()<0.8)for(let k=0;k<2;k++)part(w.x+rnd(-10,10),rnd(0,H),w.dir*rnd(80,220),rnd(-60,60),rnd(0.3,0.6),'#ffffff',rnd(1,2.2),3,0);}
function drawTide(c,o,t){const w=tideX(o);if(!w)return;const BW=280,f=w.a;c.globalCompositeOperation='lighter';
  const x0=w.x-w.dir*BW,g=c.createLinearGradient(x0,0,w.x,0);g.addColorStop(0,'rgba(159,246,255,0)');g.addColorStop(0.75,rgba('#5ad8e8',0.16*f));g.addColorStop(1,rgba('#9ff6ff',0.38*f));
  c.fillStyle=g;c.globalAlpha=1;c.fillRect(Math.min(x0,w.x),0,BW,H);
  for(let q=0;q<3;q++){const off=-w.dir*q*34;c.beginPath();for(let y=-10;y<=H+20;y+=18){const x=w.x+off+14*Math.sin(y*0.03+t*8+q)+8*Math.sin(y*0.011-t*3);if(y>-10)c.lineTo(x,y);else c.moveTo(x,y);}
    c.globalAlpha=(q?0.22:0.25)*f;c.strokeStyle='#9ff6ff';c.lineWidth=q?2:12;c.stroke();if(!q){c.globalAlpha=0.9*f;c.strokeStyle='#ffffff';c.lineWidth=2.2;c.stroke();}}
  for(let k=0;k<26;k++){const y=(k*67+t*40)%H,x=w.x+14*Math.sin(y*0.03+t*8)+8*Math.sin(y*0.011-t*3)+rnd(-6,6);dg('#ffffff',x,y,5,0.6*f);}}

/* ============ 9. 은하수 MILKY WAY — 심해+별 ============ */
function efMilky(x,y){const F=EF.milky,L=W+H,st=[],SC=['#ffffff','#cfe0ff','#ffe9c8','#ffd0e8','#bfe8ff'];
  for(let i=0;i<320;i++){const v=(Math.random()+Math.random()+Math.random()-1.5)/1.5;st.push({u:rnd(-L/2,L/2),v:v*F.hw*0.95,s:rnd(0.5,2.4),c:SC[i%5],sp:rnd(0.6,1.4),ph:rnd(TAU)});}
  sfx('prism');efAdd({k:'milky',x:x,y:y,a:-0.42,dur:F.dur+0.5,tick:0,st:st});}
function updMilky(o,dt){const F=EF.milky;if(o.t>F.dur)return;const ca=Math.cos(o.a),sa=Math.sin(o.a);o.tick-=dt;const tk=o.tick<=0;if(tk)o.tick+=F.tick;const d=skillDmg(F.dmg);
  efMobs(c=>{const v=(c.x-o.x)*-sa+(c.y-o.y)*ca;if(Math.abs(v)>F.hw+c.r)return;if(canCC(c)){c.x+=ca*F.flow*dt;c.y+=sa*F.flow*dt;}if(tk)damage(c,d,'skill',null);});
  if(tk&&bossUp()){const b=run.boss,v=(b.x-o.x)*-sa+(b.y-o.y)*ca;if(Math.abs(v)<F.hw+CONFIG.BOSS.ry)damage(b,d,'skill',null);}}
function drawMilky(c,o,t){const F=EF.milky,L=W+H,f=Math.min(1,o.t/0.5)*clamp((o.dur-o.t)/0.5,0,1),reach=L*eOC(o.t/0.8);c.globalCompositeOperation='lighter';
  c.translate(o.x,o.y);c.rotate(o.a);const g=c.createLinearGradient(0,-F.hw*1.7,0,F.hw*1.7);g.addColorStop(0,'rgba(200,210,255,0)');g.addColorStop(0.3,rgba('#9a8cff',0.1*f));g.addColorStop(0.5,rgba('#e8eeff',0.3*f));g.addColorStop(0.7,rgba('#ffd0e8',0.1*f));g.addColorStop(1,'rgba(200,210,255,0)');
  c.fillStyle=g;c.globalAlpha=1;c.fillRect(-reach,-F.hw*1.7,reach*2,F.hw*3.4);
  for(let k=0;k<5;k++){c.globalAlpha=0.07*f;c.fillStyle='#ffffff';const yy=Math.sin(k*1.7+t*0.3)*F.hw*0.4;c.fillRect(-reach,yy-3,reach*2,6);}
  for(const s of o.st){let u=s.u+o.t*70*s.sp;u=((u+L/2)%L+L)%L-L/2;if(Math.abs(u)>reach)continue;const tw=0.55+0.45*Math.sin(t*4+s.ph);
    if(s.s>1.9){dg(s.c,u,s.v,s.s*7,0.7*tw*f);drawGlint(c,u,s.v,s.s*3.2,0.8*tw*f,0);}else{c.globalAlpha=0.85*tw*f;c.fillStyle=s.c;c.fillRect(u-s.s*0.5,s.v-s.s*0.5,s.s,s.s);}}}

/* ============ 10. 민들레 바람 DANDELION GALE — 숲+하늘 ============ */
function efDand(x,y){const F=EF.dand,wa=run.wx&&run.wx.cur==='gale'?run.wx.wind:rnd(TAU),sd=[];
  for(let i=0;i<F.n;i++){const a=rnd(TAU),s=rnd(220,500);sd.push({x:x,y:y,vx:Math.cos(a)*s+Math.cos(wa)*70,vy:Math.sin(a)*s+Math.sin(wa)*70,life:rnd(2.4,3.4),age:0,rot:rnd(TAU),ph:rnd(TAU),st:null,ox:0,oy:0,sT:0,done:false});}
  sfx('syn');for(let k=0;k<3;k++)ring(x,y,6,90+k*40,0.6,'#f4ffe8',1.4,{a:0.7,delay:k*0.08});efAdd({k:'dand',dur:5,sd:sd,wa:wa});}
const DAND_EX={has:c=>(c.dSd||0)>=2};
function dandPop(s,x,y){const F=EF.dand;s.done=true;aoe(x,y,F.r,skillDmg(F.dmg),'skill',null);ring(x,y,6,F.r,0.35,'#d8ff9a',1.6,{a:0.85});
  for(let k=0;k<8;k++){const a=rnd(TAU),v=rnd(30,110);part(x,y,Math.cos(a)*v,Math.sin(a)*v-20,rnd(0.8,1.4),k%2?'#ffffff':'#f4ffe8',rnd(1,1.8),1.2,-15);}}
function updDand(o,dt){const F=EF.dand,wx=Math.cos(o.wa)*40,wy=Math.sin(o.wa)*40;let alive=0;
  for(const s of o.sd){if(s.done)continue;alive++;s.age+=dt;
    if(s.st){const c=s.st;if(!c.dead){s.x=c.x+s.ox;s.y=c.y+s.oy;}s.sT+=dt;if(s.sT>=F.root)dandPop(s,s.x,s.y);continue;}
    if(s.age>0.12){s.hk=(s.hk||0)-dt;if(s.hk<=0){s.hk=0.15;s.ht=findTarget(s.x,s.y,'near',150,DAND_EX);}const h=s.ht;if(h&&!h.dead){const dx=h.x-s.x,dy=h.y-s.y,l=Math.hypot(dx,dy)||1;s.vx+=dx/l*520*dt;s.vy+=dy/l*520*dt;}}
    const k=Math.max(0,1-1.1*dt);s.vx=s.vx*k+wx*dt;s.vy=s.vy*k+wy*dt+Math.sin(s.age*4+s.ph)*30*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.rot+=dt*(0.6+Math.hypot(s.vx,s.vy)*0.004);
    if(s.age>s.life||s.x<-30||s.x>W+30||s.y<-30||s.y>H+30){s.done=true;continue;}
    if(s.age<0.12)continue;let hit=null;inCircle(s.x,s.y,6,c=>{if(!hit&&!c.dead&&(c.dSd||0)<2)hit=c;});
    if(hit){hit.dSd=(hit.dSd||0)+1;s.st=hit;s.ox=s.x-hit.x;s.oy=s.y-hit.y;efRoot(hit,F.root+0.05);sparks(s.x,s.y,'#d8ff9a',3,90,0.25,1.2);}
    else if(bossHit(s.x,s.y,4)){if((o.bn=(o.bn||0)+1)<=F.boss)dandPop(s,s.x,s.y);else s.done=true;}}
  if(!alive&&o.t>0.5)o.dur=o.t;}
function drawDand(c,o,t){c.globalCompositeOperation='lighter';c.lineCap='round';
  for(const s of o.sd){if(s.done)continue;const fa=s.st?1:Math.min(1,(s.life-s.age)/0.5);
    if(s.st){const q=s.sT/EF.dand.root,r=5+12*q;dg('#8dff8a',s.x,s.y,r*2.4,0.35+0.4*q);dg('#f4ffe8',s.x,s.y,r*0.7,0.8);
      c.globalAlpha=0.7*q;c.strokeStyle='#d8ff9a';c.lineWidth=1.2;c.beginPath();c.arc(s.x,s.y,r+8*(1-q),0,TAU);c.stroke();
      for(let k=0;k<3;k++){const an=k*TAU/3+t*2;c.globalAlpha=0.8;c.beginPath();c.moveTo(s.x,s.y);c.quadraticCurveTo(s.x+Math.cos(an)*r*0.6,s.y+Math.sin(an)*r*0.6-4,s.x+Math.cos(an+0.4)*r,s.y+Math.sin(an+0.4)*r);c.stroke();}continue;}
    dg('#f4ffe8',s.x,s.y,14,0.3*fa);c.globalAlpha=0.85*fa;c.strokeStyle='#ffffff';c.lineWidth=0.8;c.beginPath();
    for(let k=0;k<10;k++){const an=s.rot+k*TAU/10;c.moveTo(s.x,s.y);c.lineTo(s.x+Math.cos(an)*7,s.y+Math.sin(an)*7);}c.stroke();
    for(let k=0;k<10;k+=2){const an=s.rot+k*TAU/10;c.fillStyle='#ffffff';c.fillRect(s.x+Math.cos(an)*7-0.8,s.y+Math.sin(an)*7-0.8,1.6,1.6);}
    c.globalAlpha=0.9*fa;c.strokeStyle='#c8f08a';c.lineWidth=1;c.beginPath();c.moveTo(s.x,s.y);c.lineTo(s.x-Math.cos(s.rot*0.3)*2,s.y+5);c.stroke();}
  c.lineCap='butt';}

/* ============ 11. 늑대 무리 WOLF PACK — 숲+달 ============ */
function efWolf(x,y){const F=EF.wolf,ws=[];for(let i=0;i<F.n;i++){const a=i*TAU/F.n;ws.push({x:x+Math.cos(a)*20,y:y+Math.sin(a)*20,vx:Math.cos(a)*300,vy:Math.sin(a)*300,tgt:null,cd:rnd(0.1,0.4),run:rnd(10),tr:[],tt:0,bite:0});}
  sfx('roar');for(let k=0;k<3;k++)ring(x,y,10,120+k*60,0.7,'#dfe8ff',1.6,{a:0.7,delay:k*0.12});efAdd({k:'wolf',dur:F.dur+0.5,ws:ws});}
function wolfPick(o,w){const F=EF.wolf;if(bossUp()){let n=0;for(const q of o.ws)if(q.tgt==='B')n++;if(n<F.boss)return'B';}
  const taken=new Set();for(const q of o.ws)if(q!==w&&q.tgt&&q.tgt!=='B')taken.add(q.tgt);
  let best=null,bv=-1;efMobs(c=>{if(taken.has(c)||c.isLure)return;const v=c.hp+(c.sp?1e6:0);if(v>bv){bv=v;best=c;}});
  return best||findTarget(w.x,w.y,'near',2000,null);}
function updWolf(o,dt){const F=EF.wolf,live=o.t<F.dur;
  for(const w of o.ws){w.cd-=dt;w.bite=Math.max(0,w.bite-dt);
    if(w.tgt==='B'&&!bossUp())w.tgt=null;if(w.tgt&&w.tgt!=='B'&&(w.tgt.dead||!onScreen(w.tgt)))w.tgt=null;if(!w.tgt&&live)w.tgt=wolfPick(o,w);
    let tx=S.mx,ty=S.my,tr=40;if(live&&w.tgt==='B'){tx=run.boss.x;ty=run.boss.y;tr=CONFIG.BOSS.rx*0.7;}else if(live&&w.tgt){tx=w.tgt.x;ty=w.tgt.y;tr=w.tgt.r;}
    const dx=tx-w.x,dy=ty-w.y,l=Math.hypot(dx,dy)||1,k=Math.min(1,dt*(w.cd>0?3:7)),sp=F.spd*(w.cd>0?0.75:1);
    w.vx+=(dx/l*sp-w.vx)*k;w.vy+=(dy/l*sp-w.vy)*k;w.x+=w.vx*dt;w.y+=w.vy*dt;w.run+=Math.hypot(w.vx,w.vy)*dt*0.045;
    if(live&&w.tgt&&w.cd<=0&&l<tr+22){w.cd=F.cd;w.bite=0.18;const cr=Math.random()<F.crit,d=skillDmg(F.dmg)*(cr?critMul():1),T2=w.tgt==='B'?run.boss:w.tgt;
      damage(T2,d,'skill',cr?{crit:true}:null);sfx('bite');sparks(tx-dx/l*tr,ty-dy/l*tr,cr?'#ffffff':'#dfe8ff',cr?8:4,220,0.3,1.5);if(cr)ring(tx,ty,tr*0.6,tr+30,0.25,'#ffffff',1.6,{a:0.8});if(w.tgt!=='B'&&T2.dead)w.tgt=null;}
    w.tt-=dt;if(w.tt<=0){w.tt=0.035;w.tr.push(w.x,w.y);if(w.tr.length>14)w.tr.splice(0,2);}}}
function drawWolfSil(c,w,a){const ph=w.run,sp=Math.hypot(w.vx,w.vy),gal=Math.min(1,sp/300),col='#e4ecff',fl=w.vx<0,tilt=clamp(Math.atan2(w.vy,Math.abs(w.vx)),-0.55,0.55);
  c.save();c.translate(w.x,w.y);if(fl)c.scale(-1,1);c.rotate(tilt);c.scale(1.4,1.4);
  dg('#cfe0ff',4,-4,40,0.3*a);c.lineCap='round';c.lineJoin='round';
  /* 다리: 두 마디, 갤럽 위상 */
  c.strokeStyle=col;c.lineWidth=1.8;c.globalAlpha=0.75*a;c.beginPath();
  const legs=[[11,0],[8,0.6],[-12,Math.PI],[-15,Math.PI+0.6]];for(const L of legs){const an=Math.sin(ph+L[1])*0.8*gal,kx=L[0]+Math.sin(an)*5,ky=3+Math.cos(an)*6,fx=kx+Math.sin(an*1.5+(L[0]<0?0.6:-0.3))*5;c.moveTo(L[0],2);c.lineTo(kx,ky);c.lineTo(fx,ky+6);}c.stroke();
  const bob=Math.sin(ph*2)*1.2*gal;c.translate(0,bob);
  /* 몸통 + 목 + 머리를 한 윤곽으로 */
  c.beginPath();c.moveTo(-16,-7);c.quadraticCurveTo(-2,-11,10,-9);c.quadraticCurveTo(14,-11,17,-15);c.quadraticCurveTo(22,-19,26,-16);c.lineTo(33,-12.5);c.lineTo(33.5,-10);
  c.quadraticCurveTo(28,-9,24,-8);c.quadraticCurveTo(19,-6,16,-3);c.quadraticCurveTo(15,2,10,4);c.quadraticCurveTo(0,2,-10,4);c.quadraticCurveTo(-18,4,-19,-1);c.quadraticCurveTo(-19,-5,-16,-7);c.closePath();
  const g=c.createLinearGradient(0,-16,0,5);g.addColorStop(0,rgba('#ffffff',0.38*a));g.addColorStop(1,rgba('#9fb8ff',0.12*a));c.globalAlpha=1;c.fillStyle=g;c.fill();
  c.globalAlpha=0.95*a;c.strokeStyle=col;c.lineWidth=1.2;c.stroke();
  /* 귀 · 갈기 · 꼬리 */
  c.beginPath();c.moveTo(21,-17);c.lineTo(22.5,-24);c.lineTo(25,-17);c.globalAlpha=0.35*a;c.fillStyle=col;c.fill();c.globalAlpha=0.95*a;c.stroke();
  c.globalAlpha=0.45*a;c.lineWidth=0.9;c.beginPath();for(let k=0;k<4;k++){const x0=9+k*2.2,y0=-9.5-k*1.4;c.moveTo(x0,y0);c.lineTo(x0-3,y0+3.5);}c.stroke();
  const tw=Math.sin(ph*1.3)*0.35*gal;c.beginPath();c.moveTo(-17,-5);c.quadraticCurveTo(-27,-9+tw*6,-35,-3+tw*9);c.quadraticCurveTo(-27,-1+tw*4,-18,-2);c.closePath();
  c.globalAlpha=0.3*a;c.fillStyle=col;c.fill();c.globalAlpha=0.9*a;c.lineWidth=1.1;c.stroke();
  if(w.bite>0){c.globalAlpha=a;c.strokeStyle='#ffffff';c.lineWidth=1.6;c.beginPath();c.moveTo(33,-11);c.lineTo(40,-16);c.moveTo(33,-9.5);c.lineTo(40,-5);c.stroke();dg('#ffffff',38,-10,10,0.8*a);}
  dg('#ffffff',26.5,-13.5,3.2,a);dg('#9fe8ff',26.5,-13.5,7,0.6*a);c.lineCap='butt';c.lineJoin='miter';c.restore();}
function drawWolfFx(c,o,t){const f=Math.min(1,o.t/0.3)*clamp((o.dur-o.t)/0.5,0,1);c.globalCompositeOperation='lighter';
  for(const w of o.ws){const tr=w.tr;for(let k=0;k<tr.length;k+=2)dg('#cfe0ff',tr[k],tr[k+1],10+k,0.06*(k/tr.length)*f);drawWolfSil(c,w,f);}}

/* ============ 12. 별씨 STARSEED — 숲+별 ============ */
function efSseed(x,y){const F=EF.sseed,pts=densest(F.n).map(p=>[p.x,p.y]);while(pts.length<F.n)pts.push([clamp(x+rnd(-260,260),40,W-40),clamp(y+rnd(-180,180),40,H-40)]);
  const ms=pts.map((p,i)=>({tx:p[0],ty:p[1],t:-i*0.1,ft:0.5,done:false}));sfx('flareDrop');efAdd({k:'sseed',dur:F.dur+1.8,ms:ms,trees:[],ma:1.05});}
function updSseed(o,dt){const F=EF.sseed;
  for(const m of o.ms){if(m.done)continue;m.t+=dt;if(m.t>=m.ft){m.done=true;aoe(m.tx,m.ty,F.r,skillDmg(F.dmg),'skill',null);shake(0.12);sfx('flare');ring(m.tx,m.ty,8,F.r,0.4,'#ffcf5e',2.2,{a:0.9});
    sparks(m.tx,m.ty,'#fff2b0',10,260,0.4,1.6);o.trees.push({x:m.tx,y:m.ty,t:0,bt:rnd(0.15,0.4),rt:0,bm:[],sd:rnd(TAU)});}}
  for(const tr of o.trees){tr.t+=dt;if(tr.t>F.dur)continue;tr.rt-=dt;if(tr.rt<=0){tr.rt=0.3;inCircle(tr.x,tr.y,F.rr,c=>efRoot(c,0.45));}
    tr.bt-=dt;if(tr.bt<=0){tr.bt=F.bt;const sx=tr.x,sy=tr.y-48,d=skillDmg(F.beam);let tx=null,ty=null;const b=run.boss;
      if(bossUp()&&Math.hypot(b.x-sx,b.y-sy)<F.range+CONFIG.BOSS.rx&&Math.random()<0.5){tx=b.x;ty=b.y;damage(b,d,'skill',null);}
      else{const c=findTarget(sx,sy,'near',F.range,null);if(c){tx=c.x;ty=c.y;damage(c,d,'skill',null);}}
      if(tx!==null){tr.bm.push({x:tx,y:ty,t:0.22});sparks(tx,ty,'#fff2b0',3,140,0.25,1.2);}}
    for(const bm of tr.bm)bm.t-=dt;tr.bm=tr.bm.filter(bm=>bm.t>0);}}
function drawSseed(c,o,t){const F=EF.sseed,ca=Math.cos(o.ma),sa=Math.sin(o.ma);c.globalCompositeOperation='lighter';
  for(const m of o.ms){if(m.done||m.t<0)continue;const p=m.t/m.ft,x=m.tx-ca*520*(1-p),y=m.ty-sa*520*(1-p);
    const g=c.createLinearGradient(x,y,x-ca*130,y-sa*130);g.addColorStop(0,'rgba(255,242,176,0.9)');g.addColorStop(1,'rgba(255,207,94,0)');c.strokeStyle=g;c.globalAlpha=1;c.lineWidth=3;c.beginPath();c.moveTo(x,y);c.lineTo(x-ca*130,y-sa*130);c.stroke();
    dg('#ffcf5e',x,y,22,0.8);dg('#ffffff',x,y,7,1);c.globalAlpha=0.3*p;c.strokeStyle='#ffcf5e';c.lineWidth=1;c.beginPath();c.arc(m.tx,m.ty,F.r*(1-p*0.5),0,TAU);c.stroke();}
  for(const tr of o.trees){if(tr.t>F.dur+0.5)continue;const g=eOC(tr.t/0.6),f=clamp((F.dur+0.5-tr.t)/0.5,0,1),x=tr.x,y=tr.y,hh=48*g;
    c.globalAlpha=0.14*f;c.strokeStyle='#e8f0a0';c.setLineDash([3,7]);c.lineWidth=1;c.beginPath();c.arc(x,y,F.rr,t*0.3,t*0.3+TAU);c.stroke();c.setLineDash([]);
    dg('#e8f0a0',x,y-hh*0.5,60,0.22*f);dg('#ffcf5e',x,y,26,0.4*f);
    c.lineCap='round';c.strokeStyle='#e8f0a0';c.lineWidth=2;c.globalAlpha=0.85*f;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-hh);
    const brs=[[0.35,18],[0.6,14],[0.82,9]];for(const b of brs){const by=y-hh*b[0],L=b[1]*g;c.moveTo(x,by);c.lineTo(x-L*0.8,by-L*0.6);c.moveTo(x,by);c.lineTo(x+L*0.8,by-L*0.6);}c.stroke();c.lineCap='butt';
    for(let i=0;i<brs.length;i++){const b=brs[i],by=y-hh*b[0],L=b[1]*g,tw=0.6+0.4*Math.sin(t*4+i+tr.sd);for(const sx of[-1,1]){const px=x+sx*L*0.8,py=by-L*0.6;dg('#fff2b0',px,py,8,0.6*tw*f);drawGlint(c,px,py,5*tw,0.7*f,0);}}
    drawGlint(c,x,y-hh-4,12+3*Math.sin(t*5+tr.sd),f,t*0.5);dg('#ffffff',x,y-hh-4,10,0.8*f);
    for(const bm of tr.bm){const q=bm.t/0.22;c.globalAlpha=0.35*q;c.strokeStyle='#ffcf5e';c.lineWidth=6;c.beginPath();c.moveTo(x,y-hh-4);c.lineTo(bm.x,bm.y);c.stroke();c.globalAlpha=0.95*q;c.strokeStyle='#ffffff';c.lineWidth=1.4;c.stroke();dg('#fff2b0',bm.x,bm.y,16,0.8*q);}}}

/* ============ 13. 달무리 MOON HALO — 하늘+달 ============ */
function efHalo(x,y){sfx('chord');efAdd({k:'halo',x:x,y:y,dur:EF.halo.dur,tick:0});ring(x,y,10,EF.halo.r0,0.5,'#e8eeff',2,{a:0.8});}
function haloR(o){const F=EF.halo;return F.r0+(F.r1-F.r0)*clamp(o.t/F.dur,0,1);}
function updHalo(o,dt){const F=EF.halo;o.tick-=dt;if(o.tick>0)return;o.tick+=F.tick;const R=haloR(o),d=skillDmg(F.dmg);
  inCircle(o.x,o.y,R+F.band,(c,dx,dy)=>{if(Math.hypot(dx,dy)<R-F.band-c.r)return;efCrit(c,d);});
  if(bossUp()){const b=run.boss;if(Math.abs(Math.hypot(b.x-o.x,b.y-o.y)-R)<F.band+CONFIG.BOSS.ry)efCrit(b,d);}}
function drawHalo(c,o,t){const F=EF.halo,R=haloR(o),f=efFade(o,0.4,0.6);c.globalCompositeOperation='lighter';
  c.globalAlpha=0.07*f;c.strokeStyle='#e8eeff';c.lineWidth=F.band*2;c.beginPath();c.arc(o.x,o.y,R,0,TAU);c.stroke();
  c.globalAlpha=0.16*f;c.lineWidth=10;c.stroke();
  c.globalAlpha=0.28*f;c.strokeStyle='#ffb0a0';c.lineWidth=2.5;c.beginPath();c.arc(o.x,o.y,Math.max(1,R-7),0,TAU);c.stroke();
  c.strokeStyle='#a0c8ff';c.beginPath();c.arc(o.x,o.y,R+7,0,TAU);c.stroke();
  c.globalAlpha=0.6*f;c.strokeStyle='#ffffff';c.lineWidth=1.2;c.beginPath();c.arc(o.x,o.y,R,0,TAU);c.stroke();
  for(let k=0;k<24;k++){const an=k*TAU/24+t*0.15,tw=0.5+0.5*Math.sin(t*5+k*1.7);drawGlint(c,o.x+Math.cos(an)*R,o.y+Math.sin(an)*R,3+4*tw,0.7*tw*f,0);}
  for(const an of[0,Math.PI]){const px=o.x+Math.cos(an)*R,py=o.y;dg('#ffffff',px,py,22,0.6*f);drawGlint(c,px,py,16,0.9*f,0);}
  dg('#e8eeff',o.x,o.y,60,0.35*f);drawSphere(c,o.x,o.y,15,MOON_LOOK,o.x-40,o.y-40,t,f,0.4,0);}

/* ============ 14. 오로라 AURORA — 하늘+별 ============
   오로라 장막 n겹이 화면 위에서 아래로 쓸고 내려온다. 장막에 닿을 때마다 피해 + 하전, 끝에 자기 폭풍이 하전량만큼 내리꽂힌다. */
function efAurora(){const F=EF.aurora,cs=[];for(let i=0;i<F.n;i++)cs.push({y0:-40-i*110,ph:rnd(TAU),f:rnd(0.004,0.007),A:rnd(28,50),f2:rnd(0.011,0.017)});
  sfx('chord');efAdd({k:'aurora',dur:F.dur+1.1,cs:cs,tick:0,ch:new Map(),bch:0,burst:false,rays:[]});}
function auY(o,cu,x,t){const F=EF.aurora,p=clamp(o.t/F.dur,0,1);return cu.y0+(H+F.h+260)*p+cu.A*Math.sin(x*cu.f+t*0.9+cu.ph)+cu.A*0.35*Math.sin(x*cu.f2-t*1.7);}
function updAurora(o,dt){const F=EF.aurora,t=run.clock;
  if(o.t<F.dur){o.tick-=dt;if(o.tick>0)return;o.tick+=F.tick;const d=skillDmg(F.dmg);
    efMobs(c=>{for(const cu of o.cs){const y=auY(o,cu,c.x,t);if(c.y<=y+c.r&&c.y>=y-F.h-c.r){damage(c,d,'skill',null);if(!c.dead)o.ch.set(c,Math.min(F.chMax,(o.ch.get(c)||0)+1));break;}}});
    if(bossUp()){const b=run.boss;for(const cu of o.cs){const y=auY(o,cu,b.x,t);if(b.y-CONFIG.BOSS.ry<=y&&b.y+CONFIG.BOSS.ry>=y-F.h){damage(b,d*F.boss,'skill',null);o.bch=Math.min(F.chMax,o.bch+1);break;}}}}
  else if(!o.burst){o.burst=true;sfx('flare');flash(0.25);shake(0.4);const d=skillDmg(F.burst);
    o.ch.forEach((n,c)=>{if(c.dead||!onScreen(c))return;if(o.rays.length<50)o.rays.push([c.x,c.y,n]);damage(c,d*n,'skill',null);});
    if(o.bch>0&&bossUp()){o.rays.push([run.boss.x,run.boss.y,o.bch]);damage(run.boss,d*o.bch*F.boss,'skill',null);}}}
const AU_C=['#7dffb0','#5ef2c8','#b08cff'];
function drawAurora(c,o,t){const F=EF.aurora,f=efFade(o,0.5,0.9);c.globalCompositeOperation='lighter';
  if(o.t<F.dur+0.4)for(let i=0;i<o.cs.length;i++){const cu=o.cs[i],cA=AU_C[i%3],cB=i%3===2?'#ff9ad0':'#b08cff';
    for(let x=-6;x<=W+6;x+=7){const y=auY(o,cu,x,t),hh=F.h*(0.55+0.45*Math.sin(x*0.031+t*2.3+cu.ph)),fl=0.7+0.3*Math.sin(x*0.09-t*5+i);
      c.globalAlpha=0.5*fl*f;c.fillStyle=cA;c.fillRect(x,y-4,4,4);
      c.globalAlpha=0.16*fl*f;c.fillRect(x,y-hh*0.45,4,hh*0.45-4);
      c.globalAlpha=0.08*fl*f;c.fillStyle=cB;c.fillRect(x,y-hh,4,hh*0.55);}
    for(let k=0;k<10;k++){const x=((k*131+t*40*(i+1))%(W+40))-20;dg(cA,x,auY(o,cu,x,t)-10,40,0.12*f);}}
  if(o.burst){const q=clamp(1-(o.t-F.dur)/0.7,0,1);for(const r of o.rays){const w=1+r[2]*0.8;c.globalAlpha=0.35*q;c.strokeStyle='#7dffb0';c.lineWidth=w*3;c.beginPath();c.moveTo(r[0],-10);c.lineTo(r[0],r[1]);c.stroke();
    c.globalAlpha=0.9*q;c.strokeStyle='#e8fff4';c.lineWidth=w*0.6;c.stroke();dg('#7dffb0',r[0],r[1],18+r[2]*5,0.8*q);}}}

/* ============ 15. 달 낙하 MOONFALL — 달+별 ============ */
function efMfall(x,y){const F=EF.mfall;sfx('flareDrop');efAdd({k:'mfall',x:x,y:y,dur:F.fall+F.dur+0.5,hit:false,tick:0,fr:[0,1,2,3,4].slice(0,F.frags).map(i=>({a:i*TAU/F.frags,R:rnd(14,20),w:rnd(TAU)}))});}
function mfallFr(o,fr){const F=EF.mfall,tt=o.t-F.fall,e=eOC(tt/0.5),an=fr.a+tt*1.7,r=F.orb*e+Math.sin(tt*3+fr.w)*14;return[o.x+Math.cos(an)*r,o.y+Math.sin(an)*r,an];}
function updMfall(o,dt){const F=EF.mfall;if(o.t<F.fall)return;
  if(!o.hit){o.hit=true;aoe(o.x,o.y,F.r,skillDmg(F.dmg),'skill',null);sfx('collapse');shake(0.9);flash(0.45);run.hitstop=Math.max(run.hitstop,0.05);
    for(let k=0;k<3;k++)ring(o.x,o.y,30,F.r*(1+k*0.25),0.6+k*0.15,k?'#dfe4f6':'#ffffff',3-k*0.8,{a:0.9,delay:k*0.07});
    for(let k=0;k<70;k++){const a=rnd(TAU),s=rnd(120,520);part(o.x+Math.cos(a)*60,o.y+Math.sin(a)*60,Math.cos(a)*s,Math.sin(a)*s,rnd(0.5,1.2),k%3?'#c8cde0':'#ffffff',rnd(1.5,3.2),2.6);}}
  if(o.t>F.fall+F.dur)return;o.tick-=dt;if(o.tick<=0){o.tick+=F.tick;for(const fr of o.fr){const p=mfallFr(o,fr);aoe(p[0],p[1],F.fr,skillDmg(F.fd),'skill',null);}}}
function drawMfall(c,o,t){const F=EF.mfall;c.globalCompositeOperation='lighter';
  if(o.t<F.fall){const p=o.t/F.fall,q=p*p,mx=lerp(o.x+160,o.x,q),my=lerp(o.y-H*0.95,o.y,q),R=lerp(26,110,q);
    c.globalAlpha=0.25+0.5*p;c.strokeStyle='#dfe4f6';c.setLineDash([6,8]);c.lineDashOffset=-t*40;c.lineWidth=1.4;c.beginPath();c.arc(o.x,o.y,F.r*(1.15-0.15*p),0,TAU);c.stroke();c.setLineDash([]);
    c.globalCompositeOperation='source-over';c.globalAlpha=0.35*p;c.fillStyle='#020308';c.beginPath();c.ellipse(o.x,o.y,R*1.3*p+10,R*0.5*p+4,0,0,TAU);c.fill();c.globalCompositeOperation='lighter';
    const g=c.createLinearGradient(mx,my,mx+160*0.6,my-300);g.addColorStop(0,'rgba(223,228,246,0.35)');g.addColorStop(1,'rgba(223,228,246,0)');c.fillStyle=g;c.globalAlpha=1;
    c.beginPath();c.moveTo(mx-R*0.8,my);c.lineTo(mx+96-R*0.3,my-300);c.lineTo(mx+96+R*0.3,my-300);c.lineTo(mx+R*0.8,my);c.closePath();c.fill();
    dg('#dfe4f6',mx,my,R*2.4,0.4);drawSphere(c,mx,my,R,MOON_LOOK,mx-R,my-R*1.6,t,1,0.7,0);return;}
  const tt=o.t-F.fall,mf=clamp(1-tt/0.7,0,1);if(mf>0){dg('#ffffff',o.x,o.y,200*mf+40,0.8*mf);drawSphere(c,o.x,o.y,110*(0.7+0.3*mf),MOON_LOOK,o.x-80,o.y-120,t,mf,0.7,0);}
  const cf=clamp(1-tt/2.5,0,1);if(cf>0){c.globalAlpha=0.4*cf;c.strokeStyle='#dfe4f6';c.lineWidth=2;c.beginPath();c.arc(o.x,o.y,F.r*0.55,0,TAU);c.stroke();dg('#c8cde0',o.x,o.y,F.r*0.7,0.25*cf);}
  const ff=clamp(tt/0.3,0,1)*clamp((F.dur+0.4-tt)/0.4,0,1);if(ff<=0)return;
  for(const fr of o.fr){const p=mfallFr(o,fr),r=Math.hypot(p[0]-o.x,p[1]-o.y);
    c.lineCap='round';for(let k=1;k<=6;k++){c.globalAlpha=0.12*ff*(1-k/7);c.strokeStyle='#dfe4f6';c.lineWidth=fr.R*1.2*(1-k/8);c.beginPath();c.arc(o.x,o.y,Math.max(1,r),p[2]-k*0.07,p[2]-(k-1)*0.07);c.stroke();}c.lineCap='butt';
    dg('#dfe4f6',p[0],p[1],fr.R*3.4,0.5*ff);dg('#ffffff',p[0],p[1],fr.R*1.2,0.25*ff);drawSphere(c,p[0],p[1],fr.R,MOON_LOOK,o.x,o.y,t,ff,fr.w,0);c.globalCompositeOperation='lighter';}}

const EF_UPD={trench:updTrench,aurora:updAurora,ygg:updYgg,ecl:updEcl,bang:updBang,mang:updMang,spout:updSpout,tide:updTide,milky:updMilky,dand:updDand,wolf:updWolf,sseed:updSseed,halo:updHalo,mfall:updMfall};
const EF_DRAW={trench:drawTrench,aurora:drawAurora,ygg:drawYgg,bif:drawBif,bifb:drawBifb,bang:drawBang,mang:drawMang,spout:drawSpout,tide:drawTide,milky:drawMilky,dand:drawDand,wolf:drawWolfFx,sseed:drawSseed,halo:drawHalo,mfall:drawMfall};

/* ---------- 아이콘 ---------- */
(function(){const P=(d,o)=>'<path d="'+d+'" '+(o||'')+'/>',C=(x,y,r,o)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" '+(o||'')+'/>',E=(x,y,rx,ry,o)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" '+(o||'')+'/>';
  const F='fill="currentColor" stroke="none"',SO='fill="currentColor" fill-opacity=".2"',DA='stroke-dasharray="4 5"',TH='stroke-width="2"',FA='opacity=".45"';
  const GL=(x,y,s)=>P('M'+x+' '+(y-s)+'L'+(x+s*0.22)+' '+(y-s*0.22)+'L'+(x+s)+' '+y+'L'+(x+s*0.22)+' '+(y+s*0.22)+'L'+x+' '+(y+s)+'L'+(x-s*0.22)+' '+(y+s*0.22)+'L'+(x-s)+' '+y+'L'+(x-s*0.22)+' '+(y-s*0.22)+'Z',F);
  const D={
    'fusion:el:deep+deep':P('M-44 -10L-28 -4L-18 -12L-6 -2L6 -10L18 0L30 -8L44 -2L44 10L30 4L18 12L6 2L-6 10L-18 0L-28 8L-44 2Z',SO)+P('M-44 -10L-28 -4L-18 -12L-6 -2L6 -10L18 0L30 -8L44 -2M-44 2L-28 8L-18 0L-6 10L6 2L18 12L30 4L44 10',TH)+P('M-30 -32L-26 -18M-8 -36L-6 -22M14 -34L12 -22M32 -30L28 -18',TH+' '+FA)+P('M-30 32L-26 20M-8 38L-6 24M14 36L12 24M32 32L28 20',TH+' '+FA)+C(-12,-28,2,F)+C(20,30,2,F),
    'fusion:el:deep+forest':P('M-44 18C-30 12-18 24-4 18S20 12 44 18',TH)+P('M-20 18C-24 2-14 -10-4 -18M0 18C2 0 10 -6 14 -22M20 18C24 6 30 0 34 -10',TH)+C(-4,-22,6,SO)+C(-4,-22,6)+C(16,-28,5,SO)+C(16,-28,5),
    'fusion:el:deep+sky':P('M-30 -38C-10 -44 10 -44 30 -38',TH+' '+FA)+P('M-24 -30C-16 -10 -8 10 -4 36M24 -30C16 -10 8 10 4 36',TH)+P('M-18 -22C0 -16 6 -10 16 -20M-12 -2C-2 4 4 4 10 -2M-6 18C0 22 4 22 6 18')+E(0,38,18,5,TH),
    'fusion:el:deep+moon':P('M-44 30C-30 30-26 -6 -4 -20C14 -32 34 -20 30 -6C24 8 6 2 10 -10',SO)+P('M-44 30C-30 30-26 -6 -4 -20C14 -32 34 -20 30 -6C24 8 6 2 10 -10')+P('M-44 40H44',TH+' '+FA)+P('M30 -40A10 10 0 1 0 40 -30A8 8 0 1 1 30 -40Z',F),
    'fusion:el:deep+star':P('M-44 30L44 -30',' stroke-width="14" stroke-opacity=".18"')+P('M-44 30L44 -30',TH+' '+FA)+GL(-20,14,9)+GL(8,-6,12)+GL(28,-20,6)+C(-34,22,2,F)+C(18,-4,2,F)+C(-4,8,1.6,F),
    'fusion:el:forest+forest':P('M0 40V-4M0 10L-14 0M0 2L12 -8',TH)+P('M0 -40C20 -40 30 -26 24 -12C32 -2 18 10 4 4C-2 10-12 10-16 4C-30 8-34 -6-26 -14C-30 -30-16 -42 0 -40Z',SO)+P('M0 -40C20 -40 30 -26 24 -12C32 -2 18 10 4 4C-2 10-12 10-16 4C-30 8-34 -6-26 -14C-30 -30-16 -42 0 -40Z')+P('M0 40L-24 44M0 40L22 46M0 40L-10 48',TH+' '+FA),
    'fusion:el:forest+sky':C(0,-6,3,F)+[0,1,2,3,4,5,6,7,8,9].map(i=>{const a=i*Math.PI/5;return P('M0 -6L'+Math.round(Math.cos(a)*20)+' '+Math.round(-6+Math.sin(a)*20),TH);}).join('')+P('M0 -6V40',TH)+P('M-40 28C-28 22-20 32-8 26M14 34C24 28 32 36 44 30',TH+' '+FA)+C(30,-30,2,F)+C(36,-14,1.6,F),
    'fusion:el:forest+moon':P('M-30 14C-30 -2-18 -6-6 -6H10L20 -18L22 -26L26 -16L36 -12L34 -4H22C20 8 12 14 0 14Z',SO)+P('M-30 14C-30 -2-18 -6-6 -6H10L20 -18L22 -26L26 -16L36 -12L34 -4H22C20 8 12 14 0 14Z')+P('M-24 14L-28 30M-14 14L-10 30M4 14L0 30M14 14L18 30M-30 4C-38 0-42 -8-40 -14',TH)+P('M-28 -40A12 12 0 1 0 -16 -28A9 9 0 1 1 -28 -40Z',F),
    'fusion:el:forest+star':P('M0 40V-12M0 20L-14 10M0 20L14 10M0 4L-10 -4M0 4L10 -4',TH)+GL(0,-22,14)+GL(-16,8,5)+GL(16,8,5)+P('M-40 -40L-20 -20',TH+' '+FA)+C(-18,-18,3,F),
    'fusion:el:sky+sky':[0,1,2,3,4].map(i=>P('M-40 '+(30-i*0)+'A40 40 0 0 1 40 30',' transform="translate(0 '+(i*5)+') scale('+(1-i*0.12)+')" '+(i%2?TH:''))).join('')+P('M-24 6V44M0 -8V44M24 6V44',TH+' '+FA),
    'fusion:el:sky+moon':C(0,0,30,TH)+C(0,0,34,DA+' '+FA)+C(0,0,9,SO)+C(0,0,9)+GL(-32,0,8)+GL(32,0,8)+GL(0,-31,5)+GL(0,31,5),
    'fusion:el:sky+star':P('M-44 -6C-26 -18-12 4 4 -8S30 -20 44 -10',TH)+P('M-44 -6C-26 -18-12 4 4 -8S30 -20 44 -10L44 -40H-44Z',SO)+P('M-34 -10V-36M-20 -10V-30M-6 -4V-34M8 -10V-38M22 -14V-32M36 -12V-36',FA)+P('M-44 18C-26 8-12 26 4 16S30 6 44 14',TH+' '+FA)+P('M-26 24V40M0 22V44M24 14V38',TH)+GL(-26,38,5)+GL(24,38,5)+C(0,44,2.5,F),
    'fusion:el:moon+moon':C(0,0,24,F)+C(0,0,30,TH)+[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>{const a=i*Math.PI/6,r0=32,r1=i%2?40:46;return P('M'+Math.round(Math.cos(a)*r0)+' '+Math.round(Math.sin(a)*r0)+'L'+Math.round(Math.cos(a)*r1)+' '+Math.round(Math.sin(a)*r1),TH+' '+FA);}).join('')+GL(18,-18,8),
    'fusion:el:moon+star':C(6,8,22,SO)+C(6,8,22)+C(-2,2,4,TH)+C(14,16,3,TH)+P('M-12 -10L-38 -40M-2 -14L-22 -44M-16 0L-44 -24',TH+' '+FA)+C(-36,26,4,F)+C(36,-20,3.5,F)+C(26,38,3,F)+E(6,30,30,6,DA+' '+FA),
    'fusion:el:star+star':C(0,0,6,F)+C(0,0,16,TH)+C(0,0,28,TH+' '+FA)+C(0,0,40,DA+' '+FA)+GL(-30,-24,5)+GL(32,18,6)+GL(-18,34,4)+GL(26,-32,4)
  };for(const k in D)ICON[k]=D[k];})();
