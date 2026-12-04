'use strict';
/* ABYSS LANTERN — 만렙 스킬 개편
   2. 고대 수목 · 세계수: 돌아가며 펼치는 공격 패턴 (꽃잎 폭풍 · 공명파 · 가시 채찍 · 포자 폭탄)
   3. 도깨비불 VI 불씨 군단: 처치하면 불씨가 태어나고, 다시 누르면 모두 모여 터진다
   4. 초승달 칼날: 키를 누르고 있으면 경로가 보이고, 마우스로 방향을 정해 떼면 던진다 */
Object.assign(CONFIG.SKILL.seed,{pat:2.2,pPetal:0.8,pSonic:1.3,pThorn:2,pSpore:1.6});
Object.assign(CONFIG.SKILL.wisp,{legionN:6,legionMax:12,emberT:3,splashR:55,splash:0.4,recallR:190,recall:5,recallPer:0.08});
Object.assign(EF.ygg,{pat:1.1,pPetal:4,pSonic:6,pThorn:10,pSpore:7});efDescs();/* 세계수 설명은 위 수치가 들어간 뒤에 다시 만든다 */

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
function updFeats(dt){updTreeFx(dt);updWispRecall(dt);updCresAim(dt);}
function drawFeats(c){drawTreeFx(c);drawCresAim(c);}
