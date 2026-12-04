'use strict';
/* ABYSS LANTERN — 하늘 스킬 — 프리즘 광선
   시전하면 커서 자리에 작은 프리즘 결정이 생기고, 결정이 커서를 바짝 따라다니며 지속 시간 내내 광선을 끊김 없이 쏜다.
   광선이 켜져 있는 동안 다시 시전하면 새 광선을 만들지 않고 지금 광선의 시간을 다시 채운다.
   기본 → 반사(I) → 서리 결정(II) → 회전(III) → 연소(IV) → 분광 갈래(V) → 백색 수렴(VI)
   수치는 CONFIG.SKILL.prism. 달 그림자·웜홀이 따라 쓴 광선은 커서를 따라가지 않고 시전 자리에 머문다. */
function prismLife(s){const K=CONFIG.SKILL.prism;return K.life+(s.evo>=3?K.lifeSpin:0)+(s.evo>=6?K.lifeVI:0);}
function prismBeam(){const k=run.shK||1;for(const b of run.beams)if(!b.dead&&(b.sh||1)===k)return b;return null;}
function castPrism(s,x,y){const K=CONFIG.SKILL.prism,o=prismBeam();
  if(o){o.s=s;o.left=Math.max(o.left,prismLife(s));o.surge=1;ring(o.x,o.y,10,56,0.35,COL.white,1.5,{a:0.8});sfx('prism');return;}
  const b={s:s,x:x,y:y,trk:(run.shK||1)===1,age:0,left:prismLife(s),sg:Math.random()<0.5?1:-1,rot:0,q:0,w:K.width,surge:0,
    lanes:[{da:0,mul:1,wm:1,col:null,segs:[]}],hits:new Map(),fz:new Map(),dead:false};
  prismSegs(b);run.beams.push(b);glowFx(x,y,70,'#ffffff',0.32,0.9);sfx('prism');shake(CONFIG.SHAKE.skill);}
function rayPath(x,y,a,n,out){let dx=Math.cos(a),dy=Math.sin(a);x=clamp(x,1,W-1);y=clamp(y,1,H-1);
  for(let k=0;k<=n;k++){let t=1e9;if(dx>1e-6)t=Math.min(t,(W-x)/dx);else if(dx<-1e-6)t=Math.min(t,-x/dx);if(dy>1e-6)t=Math.min(t,(H-y)/dy);else if(dy<-1e-6)t=Math.min(t,-y/dy);
    if(!(t<1e8)||t<0)t=0;const nx=x+dx*t,ny=y+dy*t;out.push([x,y,nx,ny,k]);if(k===n||t<1)break;
    if(nx<1||nx>W-1)dx=-dx;if(ny<1||ny>H-1)dy=-dy;x=clamp(nx,1,W-1);y=clamp(ny,1,H-1);}
  return out;}
/* 갈래: 본 광선 + (V) 좌우로 갈라지는 파랑·분홍 광선 */
function prismLanes(b,ev){const K=CONFIG.SKILL.prism,L=b.lanes;
  if(ev>=5&&L.length<3)L.push({da:K.fanA,mul:K.fanMul,wm:K.fanW,col:'#7fdcff',segs:[]},{da:-K.fanA,mul:K.fanMul,wm:K.fanW,col:'#ff9ccc',segs:[]});}
function prismAngle(b,ev){return(ev>=1?CONFIG.SKILL.prism.tilt*b.sg:0)+b.rot;}
function prismSegs(b){const ev=b.s.evo,K=CONFIG.SKILL.prism,n=ev>=1?K.bounces:0,a=prismAngle(b,ev);
  for(const L of b.lanes){const m=L.da?0:n;L.segs.length=0;rayPath(b.x,b.y,a+L.da,m,L.segs);rayPath(b.x,b.y,a+L.da+Math.PI,m,L.segs);}}
function updBeams(dt){const K=CONFIG.SKILL.prism,bs=run.beams;
  for(let i=0;i<bs.length;i++){const b=bs[i];if(b.dead)continue;const ev=b.s.evo;b.age+=dt;b.left-=dt;b.surge=Math.max(0,b.surge-dt*3);
    if(b.trk){const f=1-Math.exp(-K.follow*dt);b.x+=(S.mx-b.x)*f;b.y+=(S.my-b.y)*f;}
    if(ev>=3)b.rot+=K.spin*b.sg*dt;
    b.q=ev>=6?clamp(b.age/K.rampT,0,1):0;b.w=lerp(K.width,K.peakW,b.q);
    prismLanes(b,ev);prismSegs(b);
    if(b.age>=K.warn)prismHit(b,ev);
    if(Math.random()<0.7*S.pmul){const L=b.lanes[0],g=pick(L.segs),u=Math.random();if(g)part(lerp(g[0],g[2],u),lerp(g[1],g[3],u),rnd(-20,20),rnd(-20,20),0.4,ev>=4?pick(['#ffb86b','#ffe9a8']):ev>=2?pick(['#cfefff','#9fefff']):pick(HUES),2,2,0);}
    if(b.left<=0){b.dead=true;if(ev>=6)prismCollapse(b);else{burst(b.x,b.y,COL.white,8,140,0.4,1.6);ring(b.x,b.y,6,40,0.3,COL.white,1.2,{a:0.7});}}}
}
/* 백색 수렴(VI) 끝: 모였던 빛이 프리즘 자리에서 한 번에 터진다 */
function prismCollapse(b){const K=CONFIG.SKILL.prism,x=b.x,y=b.y,q=b.q;
  glowFx(x,y,K.finR*0.8,'#fff3c4',0.5,0.9);flash(0.14);shake(0.4);sfx('collapse');
  for(let i=0;i<3;i++)ring(x,y,10,K.finR*(1-i*0.18),0.5,i===1?'#fff3c4':COL.white,2-i*0.4,{a:0.9,delay:i*0.05});
  for(let k=0;k<12;k++)burst(x,y,HUES[k],2,320,0.6,2);
  aoe(x,y,K.finR,skillDmg(K.finDmg)*(0.4+0.6*q),'skill');}
function ignite(o){const K=CONFIG.SKILL.prism;if(!(o.burn>0))o.burnT=K.burnTick;o.burn=K.burnT;}
function crystallize(o){const K=CONFIG.SKILL.prism;o.cryst=K.crystT*(o.sp||o.isBoss?0.5:1);}
/* 맞은 갈래 중 가장 센 배율 (안 맞으면 0) */
function laneHit(b,px,py,r){let best=0;for(const L of b.lanes){if(L.mul<=best)continue;const hw=b.w*L.wm/2+r,sg=L.segs;
    for(let k=0;k<sg.length;k++){const g=sg[k];if(segDist(px,py,g[0],g[1],g[2],g[3])<=hw){best=L.mul;break;}}}return best;}
function prismFx(b,ev,o,fx){const K=CONFIG.SKILL.prism;
  if(ev>=2){const f=b.fz.get(fx);if(f===undefined||run.clock>=f){crystallize(o);b.fz.set(fx,run.clock+K.frzCd);}}
  if(ev>=4)ignite(o);}
function prismHit(b,ev){const K=CONFIG.SKILL.prism,now=run.clock,D=skillDmg(K.dmg)*(1+K.rampDmg*b.q),cs=run.creatures,n=cs.length,hm=b.hits;
  const due=o=>{const lt=hm.get(o);return lt===undefined||now-lt>=K.tick;};
  for(let i=0;i<n;i++){const c=cs[i];if(c.dead||!due(c))continue;const m=laneHit(b,c.x,c.y,c.r);if(!m)continue;hm.set(c,now);prismFx(b,ev,c,c);
    if(Math.random()<0.25*S.pmul){const an=prismAngle(b,ev)+Math.PI/2*(Math.random()<0.5?1:-1)+rnd(-0.4,0.4),sp=rnd(90,220);part(c.x,c.y,Math.cos(an)*sp,Math.sin(an)*sp,0.3,ev>=4?'#ffb86b':ev>=2?'#cfefff':pick(HUES),1.5,3,0,1);}
    beamDmg(c,D*m,'skill',b);}
  if(bossUp()){const bo=run.boss,l=bo.lure;let tg=null,m=laneHit(b,l.x,l.y,l.r);if(m)tg=l;else{m=laneHit(b,bo.x,bo.y,CONFIG.BOSS.ry);if(m)tg=bo;}
    if(tg&&due(tg)){hm.set(tg,now);prismFx(b,ev,bo,tg);beamDmg(tg,D*m,'skill',b);}}
}
/* ---- 그림 (render.js에서 부른다) ---- */
function drawPrismBeam(c,b){const K=CONFIG.SKILL.prism,t=run.clock,ev=b.s.evo,q=b.q,
    env=eOC(clamp(b.age/K.warn,0,1))*clamp(b.left/K.fade,0,1),w=b.w*env*(1+0.25*b.surge),
    tint=ev>=4?'#ffb86b':ev>=2?'#9fefff':null,stroke=(sg,o)=>{c.beginPath();for(let k=0;k<sg.length;k++){const g=sg[k];c.moveTo(g[0],g[1]);c.lineTo(g[2],g[3]);}c.stroke();};
  if(env<=0.01)return;c.lineCap='round';
  /* 갈래 광선 */
  for(let li=1;li<b.lanes.length;li++){const L=b.lanes[li],lw=w*L.wm;
    c.globalAlpha=0.14*env;c.strokeStyle=L.col;c.lineWidth=lw*2.4+2;stroke(L.segs);
    c.globalAlpha=0.55*env;c.lineWidth=lw*0.9+0.5;stroke(L.segs);
    c.globalAlpha=0.8*env;c.strokeStyle='#ffffff';c.lineWidth=lw*0.35+0.5;stroke(L.segs);}
  const sg=b.lanes[0].segs;
  /* 본 광선: 가장자리 분광 → 서리·불꽃 빛 → 흰 심 → 바깥으로 흐르는 빛결 */
  const HW=w*1.3+3;c.globalAlpha=0.7*env;c.lineWidth=HW*2;
  for(const g of sg){const dx=g[2]-g[0],dy=g[3]-g[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*HW,ny=dx/l*HW,mx=(g[0]+g[2])/2,my=(g[1]+g[3])/2,gr=c.createLinearGradient(mx-nx,my-ny,mx+nx,my+ny);
    gr.addColorStop(0,'rgba(160,130,255,0)');gr.addColorStop(0.16,'rgba(160,130,255,0.16)');gr.addColorStop(0.3,'rgba(110,220,255,0.42)');gr.addColorStop(0.42,'rgba(230,245,255,0.22)');gr.addColorStop(0.58,'rgba(255,245,230,0.22)');gr.addColorStop(0.7,'rgba(255,212,130,0.42)');gr.addColorStop(0.84,'rgba(255,140,185,0.16)');gr.addColorStop(1,'rgba(255,140,185,0)');
    c.strokeStyle=gr;c.beginPath();c.moveTo(g[0],g[1]);c.lineTo(g[2],g[3]);c.stroke();}
  if(tint){c.globalAlpha=0.13*env;c.strokeStyle=tint;c.lineWidth=w*2.8;stroke(sg);}
  if(q>0){c.globalAlpha=0.22*q*env;c.strokeStyle='#fff3c4';c.lineWidth=w*2.2;stroke(sg);}
  c.globalAlpha=0.16*env;c.strokeStyle='#ffffff';c.lineWidth=w*1.2;stroke(sg);
  c.globalAlpha=0.9*env;c.lineWidth=w*0.62;stroke(sg);
  c.globalAlpha=0.5*env;c.lineWidth=Math.max(1,w*0.14);c.setLineDash([22,46]);c.lineDashOffset=-t*620;stroke(sg);c.setLineDash([]);
  if(ev>=2&&ev<4){c.globalAlpha=0.6*env;c.lineWidth=1;c.strokeStyle='#cfefff';c.setLineDash([2,10]);c.lineDashOffset=-t*80;c.beginPath();
    for(const g of sg){const dx=g[2]-g[0],dy=g[3]-g[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*(w/2+5),ny=dx/l*(w/2+5);c.moveTo(g[0]+nx,g[1]+ny);c.lineTo(g[2]+nx,g[3]+ny);c.moveTo(g[0]-nx,g[1]-ny);c.lineTo(g[2]-nx,g[3]-ny);}c.stroke();c.setLineDash([]);}
  for(const g of sg)if(g[4]>0){dg(tint||HUES[(g[4]*4)%12],g[0],g[1],w*1.2+12,0.7*env);dg(COL.white,g[0],g[1],w*0.5+4,0.9*env);}
  /* 프리즘 결정: 커서를 따라다니는 작은 삼각 결정 */
  const x=b.x,y=b.y,R=11+q*5,ro=prismAngle(b,ev)+t*0.7;dg('#ffffff',x,y,w*0.7+12,0.55*env);dg(HUES[Math.floor(t*6)%12],x,y,30+q*20,0.25*env);
  c.lineCap='butt';c.lineJoin='round';c.globalAlpha=0.95*env;c.strokeStyle='#ffffff';c.lineWidth=1.4;c.beginPath();
  for(let k=0;k<3;k++){const an=ro+k*TAU/3;if(k)c.lineTo(x+Math.cos(an)*R,y+Math.sin(an)*R);else c.moveTo(x+Math.cos(an)*R,y+Math.sin(an)*R);}c.closePath();c.stroke();
  c.globalAlpha=0.5*env;c.lineWidth=1;for(let k=0;k<3;k++){const an=ro+k*TAU/3;c.strokeStyle=HUES[k*4];c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(an)*R,y+Math.sin(an)*R);c.stroke();}
  if(ev>=6&&b.left<0.6){const k=1-b.left/0.6;c.globalAlpha=0.6*k;c.strokeStyle='#fff3c4';c.lineWidth=1.5;c.beginPath();c.arc(x,y,R+40*(1-k),0,TAU);c.stroke();}
  c.lineJoin='miter';}
SKILL_CAST.prism=castPrism;
