'use strict';
/* ABYSS LANTERN — 심해 스킬 — 발광탄 · 전기뱀장어 */
function flareBoom(x,y,r,sc){sfx('flare');shake(CONFIG.SHAKE.skill*sc);flash(0.12*sc);
  glowFx(x,y,r*1.5,'#ffd08a',0.45,0.55*Math.min(1,sc+0.3));glowFx(x,y,r*0.55,'#ffffff',0.2,1);ring(x,y,r*0.2,r*1.12,0.28,COL.white,5*sc+1,{a:0.5});
  for(let i=0;i<3;i++)ring(x,y,r*0.15,r*(1-i*0.14),0.36+i*0.08,i?SKILLS.flare.color:COL.white,2.5-i*0.5,{a:1-i*0.2,delay:i*0.05});
  sparks(x,y,'#fff3c4',Math.round(14*sc)+2,r*5.5,0.45,1.8);burst(x,y,SKILLS.flare.color,Math.round(14*sc),r*2.2,0.9,2,-90);embers(x,y,'#ffb070',Math.round(8*sc),r*0.5,1.2);markFx(x,y,r*0.85,1.6,'#ffb070');}
/* 추적탄: 커서 근처의 강적을 고른다 — 보스 약점 > 특수 개체 > 체력이 높은 생물 */
function stickTarget(x,y,R){let best=null,bv=0;const cs=run.creatures,R2=R*R,hp0=Z().hp*6;
  for(let i=0;i<cs.length;i++){const c=cs[i];if(c.dead||c.ghost||!onScreen(c))continue;const dx=c.x-x,dy=c.y-y;if(dx*dx+dy*dy>R2)continue;
    const v=c.sp?1e6+c.maxHp:(c.maxHp>=hp0?c.maxHp:0);if(v>bv){bv=v;best=c;}}
  if(bossUp()){const l=run.boss.lure,dx=l.x-x,dy=l.y-y;if(dx*dx+dy*dy<=R2*2.2)best=l;}
  return best;}
function castFlare(s,x,y){const K=CONFIG.SKILL.flare,nova=s.evo>=3,r=K.r*(nova?K.novaR:1),dm=K.dmg*(nova?K.novaD:1),tg=s.evo>=4?stickTarget(x,y,K.stickR):null;
  const f={x:tg?tg.x:x,y:tg?tg.y:y,t:K.delay,max:K.delay,tgt:tg,dead:false};
  sfx('flareDrop');run.flares.push(f);if(tg)ring(f.x,f.y,40,tg.r+6,0.3,SKILLS.flare.color,1.5,{a:0.9});
  schedule(K.delay,()=>{const t=f.tgt;if(t&&!t.dead){f.x=t.x;f.y=t.y;}const x=f.x,y=f.y,D=skillDmg(dm);flareBoom(x,y,r,1);
    aoe(x,y,r,D,'skill',{done:k=>{if(nova&&k>=K.novaKills&&s.cd>0){s.cd=Math.max(0,s.cd-s.max*K.novaRefund);ring(x,y,r,r*1.5,0.5,COL.white,2,{a:0.9});}}});
    if(t&&!t.dead){damage(t,D*K.stickMul,'skill',null);ring(x,y,6,r*0.5,0.3,COL.white,2.5,{a:1});}
    if(s.evo>=1){const a0=rnd(TAU);for(let i=0;i<K.subN;i++){const a=a0+i*TAU/K.subN;schedule(K.subGap*(i+1),()=>{const sx=x+Math.cos(a)*r*K.subDist,sy=y+Math.sin(a)*r*K.subDist;flareBoom(sx,sy,r*K.subMul,0.5);aoe(sx,sy,r*K.subMul,D*K.subMul,'skill',null);});}}
    if(s.evo>=2)run.zones.push({x:x,y:y,r:r*K.zoneR,life:K.zoneT,max:K.zoneT,tick:K.zoneTick,dead:false});
    if(s.evo>=6)eruption(t&&!t.dead?t:null);
  });}
/* 심해 분출 (발광탄 VI): 화면 곳곳의 밀집 지점 바닥이 갈라지고(예고), 열수구가 빛 기둥과 거품을 뿜으며 터진다 */
function eruption(stuck){const K=CONFIG.SKILL.flare,pts=densest(K.fallN);
  for(let g=0;pts.length<K.fallN&&g<40;g++){const p={x:rnd(60,Math.max(61,W-60)),y:rnd(60,Math.max(61,H-60))};if(pts.every(o=>Math.hypot(o.x-p.x,o.y-p.y)>110))pts.push(p);}
  shuffle(pts);pts.forEach((p,i)=>{schedule(0.25+i*K.fallGap,()=>{const m={x:p.x,y:p.y,t:K.fallWarn,max:K.fallWarn,vent:true,ck:[rnd(-1,1),rnd(-1,1),rnd(-1,1),rnd(-1,1)],dead:false};run.flares.push(m);
    schedule(K.fallWarn,()=>ventBurst(m.x,m.y,K.fallR,0.5,K.fallDmg));});});
  if(stuck)for(let i=0;i<3;i++)schedule(0.3+i*0.25,()=>{if(stuck.dead)return;ventBurst(stuck.x,stuck.y,K.fallR,0.6,K.fallDmg*K.fallStick);});}
function ventBurst(x,y,r,sc,coef){flareBoom(x,y,r,sc);
  run.pillars.push({x:x,y:y,col:'#8ff0ff',rainbow:false,w:r*0.38,t:0,dur:0.75,up:r*2.4,dead:false});
  const n=Math.ceil(12*S.pmul);for(let k=0;k<n;k++)part(x+rnd(-r*0.22,r*0.22),y+rnd(-6,6),rnd(-35,35),rnd(-300,-120),rnd(0.5,0.95),pick(['#dffaff','#8ff0ff','#ffffff']),rnd(1.6,3.2),1.2,-40);
  aoe(x,y,r,skillDmg(coef),'skill',null);}
/* eel: 전기뱀장어 모양으로 그린다 (번개 대신) */
function bolt(x1,y1,x2,y2,eel){run.bolts.push({x1:x1,y1:y1,x2:x2,y2:y2,t:0.2,max:0.2,rt:0,pts:null,br:null,eel:!!eel,ph:rnd(TAU),dead:false});burst(x2,y2,COL.elec,3,110,0.2,1.5);sparks(x2,y2,'#e8f8ff',2,200,0.25,1.2);}
function zap(s,t,coef){if(s&&s.evo>=4&&!t.isLure)t.shock=CONFIG.SKILL.current.shockT;damage(t,skillDmg(coef)*skyElec(),'skill',null);}
function castCurrent(s,x,y,auto){const K=CONFIG.SKILL.current,hv=s.evo>=1,sc=s.evo>=6&&!auto,
    jumps=auto?(s.evo>=6?K.scAuto:K.autoJumps):sc?K.scJumps:(hv?K.hvJumps:K.jumps),range=sc?K.scRange:(hv?K.hvRange:K.range),gap=sc?K.scGap:K.gap,path=[],hit=new Set();let px=x,py=y,miss=0,lh=0,lureBack=null;
  for(let i=0;i<jumps;i++)schedule(i*gap,()=>{if(miss>1)return;let t=findTarget(px,py,'near',i===0?(auto?K.autoRange:1e5):range,hit);if(!t&&sc&&i)t=findTarget(px,py,'near',range*K.scLeap,hit);if(lureBack){hit.delete(lureBack);lureBack=null;}if(!t){miss++;return;}miss=0;
    const m=sc?Math.min(K.scGrowMax,1+K.scGrow*i):1;hit.add(t);if(t.isLure&&sc&&++lh<K.scLure)lureBack=t;path[i]={t:t,m:m};bolt(px,py,t.x,t.y,true);px=t.x;py=t.y;sfx('zap');zap(s,t,K.dmg*m);
    if(sc&&i>0&&i%K.scFork===0){ring(t.x,t.y,4,40,0.25,COL.elec,1.5,{a:0.9});chainBolt(t.x,t.y,K.scForkN,range,range,K.dmg*m,hit,s);}});
  if(s.evo>=2&&!auto)for(let i=0;i<jumps;i++)schedule(K.dblDelay+i*gap,()=>{const p=path[i];if(!p||(p.t.dead&&!p.t.isLure))return;const pv=i&&path[i-1]?path[i-1].t:{x:x,y:y};bolt(pv.x,pv.y,p.t.x,p.t.y,true);sfx('zap');zap(s,p.t,K.dmg*(sc?K.scDbl:K.dblMul)*p.m);});
}
function shockBurst(x,y){const K=CONFIG.SKILL.current;chainBolt(x,y,K.shockJumps,K.shockRange,K.shockRange,K.shockDmg,new Set(),null,true);}
SKILL_CAST.flare=castFlare;
SKILL_CAST.current=(s,x,y)=>castCurrent(s,x,y,false);
/* ---- 그림: 전기뱀장어 (번개 대신 빛나는 장어가 대상까지 헤엄쳐 들어간다) ---- */
function drawEel(c,b,a){const age=(b.max||0.2)-b.t,uh=clamp(age/0.08,0,1),ut=clamp((age-0.045)/0.14,0,1);if(uh<=ut+0.01)return;
  const dx=b.x2-b.x1,dy=b.y2-b.y1,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,A=Math.min(13,4+l*0.045),wv=l/46,N=13,P=[];
  for(let k=0;k<N;k++){const u=ut+(uh-ut)*k/(N-1),o=A*Math.sin(u*wv*TAU+b.ph+age*38)*Math.pow(Math.sin(Math.PI*Math.min(1,u*1.05)),0.6);P.push(b.x1+dx*u+nx*o,b.y1+dy*u+ny*o);}
  const col=SKILLS.current.color,third=Math.floor(N/3);
  c.strokeStyle=col;c.globalAlpha=0.14*a;c.lineWidth=9;strokePts(c,P);
  for(let g=0;g<3;g++){const s=g*third*2,e=Math.min(P.length,(g+1)*third*2+2);c.globalAlpha=(0.45+0.2*g)*a;c.lineWidth=1.6+g*1.3;strokePts(c,P.slice(s,e));}
  c.strokeStyle=COL.white;c.globalAlpha=0.8*a;c.lineWidth=0.9;strokePts(c,P);
  const hx=P[P.length-2],hy=P[P.length-1];dg(col,hx,hy,14,0.8*a);dg(COL.white,hx,hy,4.5,a);
  if(Math.random()<0.5){const m=Math.floor(N/2)*2,sx=P[m],sy=P[m+1],s=rnd(5,9);c.strokeStyle='#e8f8ff';c.globalAlpha=0.7*a;c.lineWidth=0.8;c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+nx*s+rnd(-3,3),sy+ny*s+rnd(-3,3));c.lineTo(sx+nx*s*1.6+rnd(-4,4),sy+ny*s*1.6+rnd(-4,4));c.stroke();}}
/* ---- 그림: 열수구 예고 (바닥이 갈라지며 빛이 새어 나온다) ---- */
function drawVent(c,f,p){const R=CONFIG.SKILL.flare.fallR,w=R*(0.22+0.4*p),k=f.ck;
  dg('#8ff0ff',f.x,f.y,14+28*p,0.3+0.5*p);
  c.strokeStyle='#bff6ff';c.globalAlpha=0.45+0.5*p;c.lineWidth=1.6;c.beginPath();c.moveTo(f.x-w,f.y+k[0]*3);c.lineTo(f.x-w*0.45,f.y+k[1]*4);c.lineTo(f.x,f.y-1);c.lineTo(f.x+w*0.5,f.y+k[2]*4);c.lineTo(f.x+w,f.y+k[3]*3);c.stroke();
  c.strokeStyle=COL.white;c.globalAlpha=0.3+0.6*p;c.lineWidth=0.8;c.stroke();
  c.strokeStyle='#8ff0ff';c.globalAlpha=0.16+0.24*p;c.lineWidth=1;c.beginPath();c.arc(f.x,f.y,R*(0.35+0.65*p),0,TAU);c.stroke();}

/* ============ 음파 SONAR — 표식(받는 피해 +20%) · 반향 · 약점 탐지 · 고래의 노래 · 연쇄 음파 · 심해 지도 · 고래낙하 ============
   표식: 생물의 snr(남은 초). 피해 배율은 damage(), 약점 탐지는 doAoe(), 연쇄 음파는 kill(), 심해 지도는 firePulse()에서 처리한다. */
function castSonar(s,x,y){const K=CONFIG.SKILL.sonar,n=s.evo>=3?K.rings:1,col=SKILLS.sonar.color;sfx('sonar');
  for(let i=0;i<n;i++)schedule(i*K.ringGap,()=>{run.sonars.push({x:x,y:y,t:0,dur:K.ringT,R:K.r,hit:new Set(),boss:false,coef:K.dmg,stun:s.evo>=3&&i===n-1,echo:s.evo>=1,back:false,small:false,dead:false});
    if(i)sfx('ping');ring(x,y,4,36,0.3,i===n-1&&s.evo>=3?COL.white:col,2,{a:0.9});dg(col,x,y,30,0.6);});
  if(s.evo>=6)schedule((n-1)*K.ringGap+K.ringT+K.whaleDelay,whalefall);}
function sonarPing(x,y){const K=CONFIG.SKILL.sonar;let n=0;for(const p of run.sonars)if(p.small&&!p.dead)n++;if(n>=K.pingMax)return;
  run.sonars.push({x:x,y:y,t:0,dur:K.pingT,R:K.pingR,hit:new Set(),boss:true,coef:0,stun:false,echo:false,back:false,small:true,dead:false});sfx('ping');}
function sonarHit(p,c){const K=CONFIG.SKILL.sonar;c.snr=K.markT;if(p.stun&&!c.sp)c.stun=K.stun;if(p.coef>0)damage(c,skillDmg(p.coef),'skill',null);}
function sonarBoss(p){const K=CONFIG.SKILL.sonar,b=run.boss,h=bossHit(p.x,p.y,p.rad);if(!h)return;p.boss=true;b.snr=K.markT;if(p.coef>0)damage(h===2?b.lure:b,skillDmg(p.coef),'skill',null);}
function updSonar(dt){const K=CONFIG.SKILL.sonar,ps=run.sonars;
  for(let i=0;i<ps.length;i++){const p=ps[i];p.t+=dt;const u=clamp(p.t/p.dur,0,1);
    if(!p.back){const rad=p.rad=p.R*(1-Math.pow(1-u,1.6)),r2=rad*rad;
      inCircle(p.x,p.y,rad,(c,dx,dy)=>{if(dx*dx+dy*dy>r2||p.hit.has(c))return;p.hit.add(c);sonarHit(p,c);});
      if(!p.boss&&bossUp())sonarBoss(p);
      if(u>=1){if(p.echo){p.back=true;p.t=0;p.dur=K.echoT;p.hit=new Set();p.boss=false;p.coef*=K.echoMul;p.stun=false;}else p.dead=true;}}
    else{const rad=p.R*(1-u),r2=rad*rad;p.rad=p.R;
      inCircle(p.x,p.y,p.R,(c,dx,dy)=>{if(dx*dx+dy*dy<r2||p.hit.has(c))return;p.hit.add(c);sonarHit(p,c);});
      if(!p.boss&&u>=0.5&&bossUp())sonarBoss(p);
      if(u>=1)p.dead=true;}}
  updWhales(dt);}
/* 고래낙하: 빛의 고래가 화면 한쪽 끝에서 나타나 표식된 적(보스가 있으면 약점)을 향해 휘어지며 가로지른다 */
function whalefall(){const K=CONFIG.SKILL.sonar;let ty=S.my;
  if(bossUp())ty=run.boss.lure.y;else{let sy=0,n=0;const cs=run.creatures;for(let i=0;i<cs.length;i++){const c=cs[i];if(!c.dead&&c.snr>0&&onScreen(c)){sy+=c.y;n++;}}if(n)ty=sy/n;}
  const fromL=S.mx>W/2,base=fromL?0:Math.PI;
  run.whales.push({x:fromL?-170:W+170,y:clamp(ty+rnd(-50,50),70,H-70),a:base,base:base,sp:(W+340)/K.whaleT,t:0,hit:new Set(),bh:0,bt:0,body:false,dead:false});
  sfx('whale');shake(0.25);}
function updWhales(dt){const K=CONFIG.SKILL.sonar,B=CONFIG.BOSS,ws=run.whales,col=SKILLS.sonar.color;
  for(let i=0;i<ws.length;i++){const w=ws[i];w.t+=dt;const ca=Math.cos(w.a),sa=Math.sin(w.a);let tg=null;
    if(bossUp()&&w.bh<K.whaleBoss){const l=run.boss.lure;if((l.x-w.x)*ca+(l.y-w.y)*sa>-30)tg=l;}
    if(!tg){let bd=1e12;const cs=run.creatures;for(let k=0;k<cs.length;k++){const c=cs[k];if(c.dead||!(c.snr>0)||w.hit.has(c))continue;const dx=c.x-w.x,dy=c.y-w.y,ah=dx*ca+dy*sa;if(ah<20||ah>520)continue;const d=dx*dx+dy*dy;if(d<bd){bd=d;tg=c;}}}
    let want=w.base;if(tg){let dd=Math.atan2(tg.y-w.y,tg.x-w.x)-w.base;while(dd>Math.PI)dd-=TAU;while(dd<-Math.PI)dd+=TAU;want=w.base+clamp(dd,-0.9,0.9);}
    let da=want-w.a;while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;w.a+=clamp(da,-K.whaleTurn*dt,K.whaleTurn*dt);
    w.x+=Math.cos(w.a)*w.sp*dt;w.y=clamp(w.y+Math.sin(w.a)*w.sp*dt,40,H-40);
    inCircle(w.x,w.y,K.whaleR,c=>{if(w.hit.has(c))return;w.hit.add(c);const hm=c.snr>0;damage(c,skillDmg(hm?K.whaleMark:K.whaleDmg),'skill',null);if(hm&&Math.random()<0.6*S.pmul)burst(c.x,c.y,col,5,170,0.35,1.8);});
    if(bossUp()){const b=run.boss,l=b.lure;w.bt-=dt;
      if(w.bh<K.whaleBoss&&w.bt<=0&&Math.hypot(l.x-w.x,l.y-w.y)<K.whaleR+B.lureR+10){w.bh++;w.bt=0.12;damage(l,skillDmg(K.whaleMark),'skill',null);ring(l.x,l.y,10,90,0.35,col,3,{a:1});glowFx(l.x,l.y,70,col,0.3,0.8);shake(0.15);sfx('crit');}
      else if(!w.body&&bossHit(w.x,w.y,K.whaleR)===1){w.body=true;damage(b,skillDmg(b.snr>0?K.whaleMark:K.whaleDmg),'skill',null);}}
    if(Math.random()<0.9*S.pmul)part(w.x-Math.cos(w.a)*70+rnd(-24,24),w.y-Math.sin(w.a)*70+rnd(-16,16),rnd(-20,20),rnd(-70,-25),rnd(0.4,0.9),Math.random()<0.5?'#dffaff':col,rnd(1.4,3),1.2,-30);
    if(w.t>K.whaleT*1.8||(w.t>0.4&&(w.x<-280||w.x>W+280)))w.dead=true;}}
/* ---- 그림: 음파 고리 · 표식 · 빛의 고래 ---- */
function drawSonar(c){const ps=run.sonars,col=SKILLS.sonar.color;c.globalCompositeOperation='lighter';
  for(let i=0;i<ps.length;i++){const p=ps[i],u=clamp(p.t/p.dur,0,1),rad=Math.max(1,p.back?p.R*(1-u):p.R*(1-Math.pow(1-u,1.6))),a=p.small?0.8*(1-u):p.back?0.6*(1-u*0.5):0.95*(1-u*0.55);
    c.strokeStyle=col;c.globalAlpha=a*0.22;c.lineWidth=p.small?6:12;c.beginPath();c.arc(p.x,p.y,rad,0,TAU);c.stroke();
    c.globalAlpha=a;c.lineWidth=p.small?1.4:2.4;if(p.back)c.setLineDash([10,8]);c.beginPath();c.arc(p.x,p.y,rad,0,TAU);c.stroke();c.setLineDash([]);
    if(!p.small){c.strokeStyle=p.stun?COL.white:'#dffaff';c.globalAlpha=a*(p.stun?0.8:0.45);c.lineWidth=p.stun?1.8:1;c.beginPath();c.arc(p.x,p.y,rad*0.94,0,TAU);c.stroke();}}
  const bm=run.boss&&run.boss.snr>0&&bossUp();
  if(run.markN>0||bm){const cs=run.creatures,sp=run.clock*2.2;c.strokeStyle=col;c.lineWidth=1.3;c.globalAlpha=0.75;c.beginPath();
    for(let i=0;i<cs.length;i++){const o=cs[i];if(o.dead||!(o.snr>0))continue;const rr=o.r+5;for(let k=0;k<4;k++){const an=sp+k*Math.PI/2;c.moveTo(o.x+Math.cos(an)*rr,o.y+Math.sin(an)*rr);c.arc(o.x,o.y,rr,an,an+0.7);}}
    if(bm){const l=run.boss.lure,rr=CONFIG.BOSS.lureR+14;for(let k=0;k<4;k++){const an=-sp+k*Math.PI/2;c.moveTo(l.x+Math.cos(an)*rr,l.y+Math.sin(an)*rr);c.arc(l.x,l.y,rr,an,an+0.9);}}
    c.stroke();}
  for(let i=0;i<run.whales.length;i++)drawLightWhale(c,run.whales[i]);}
function drawLightWhale(c,w){const L=160,H2=44,col=SKILLS.sonar.color,fl=Math.sin(w.t*8)*0.32,fi=Math.min(1,w.t/0.2);
  c.save();c.translate(w.x,w.y);c.rotate(w.a);if(Math.cos(w.a)<0)c.scale(1,-1);c.globalCompositeOperation='lighter';
  dg(col,0,0,L*0.95,0.3*fi);dg('#ffffff',L*0.1,0,L*0.35,0.12*fi);
  c.beginPath();c.moveTo(L*0.62,0);c.bezierCurveTo(L*0.6,-H2*0.95,L*0.05,-H2*1.15,-L*0.35,-H2*0.45);c.quadraticCurveTo(-L*0.62,-H2*0.15,-L*0.72,0);c.quadraticCurveTo(-L*0.62,H2*0.22,-L*0.35,H2*0.5);c.bezierCurveTo(L*0.05,H2*1.02,L*0.55,H2*0.8,L*0.62,0);c.closePath();
  c.globalAlpha=0.2*fi;c.fillStyle=col;c.fill();c.globalAlpha=0.9*fi;c.strokeStyle=col;c.lineWidth=2.4;c.stroke();c.globalAlpha=0.55*fi;c.strokeStyle='#ffffff';c.lineWidth=1;c.stroke();
  c.save();c.translate(-L*0.7,0);c.rotate(fl);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-L*0.12,-H2*0.2,-L*0.27,-H2*0.9);c.quadraticCurveTo(-L*0.16,-H2*0.18,-L*0.1,0);c.quadraticCurveTo(-L*0.16,H2*0.18,-L*0.27,H2*0.9);c.quadraticCurveTo(-L*0.12,H2*0.2,0,0);
  c.globalAlpha=0.28*fi;c.fillStyle=col;c.fill();c.globalAlpha=0.9*fi;c.strokeStyle=col;c.lineWidth=2;c.stroke();c.restore();
  c.globalAlpha=0.75*fi;c.strokeStyle=col;c.lineWidth=1.6;c.beginPath();c.moveTo(L*0.2,H2*0.55);c.quadraticCurveTo(L*0.02,H2*1.35+fl*12,-L*0.12,H2*1.1);c.quadraticCurveTo(L*0.02,H2*0.82,L*0.1,H2*0.52);c.stroke();
  c.globalAlpha=0.4*fi;c.lineWidth=1;c.beginPath();for(let k=0;k<4;k++){const yy=H2*(0.22+k*0.13);c.moveTo(L*0.5,yy*0.45);c.lineTo(L*0.02,yy+H2*0.12);}c.stroke();
  dg('#ffffff',L*0.42,-H2*0.18,7,0.95*fi);for(let k=0;k<5;k++)dg(col,L*(0.28-k*0.15),-H2*(0.62-k*0.04),8,0.55*fi);
  c.restore();}

/* ============ 아귀의 덫 ANGLER TRAP — 미끼로 끌어모아 턱으로 문다 · 큰 미끼 · 이빨(출혈) · 사냥 연쇄 · 독니 · 미끼 비 · 심해의 아가리 ============
   출혈(bleed)과 독(venom)은 updCreatures()와 kill()에서 처리한다. 보스·이벤트 몹(c.sp)은 끌려오지 않는다. */
function castLure(s,x,y){const K=CONFIG.SKILL.lure;sfx('lure');placeBait(s.evo,x,y,1,s.evo>=3?2:1,false,0);
  if(s.evo>=5){const a0=rnd(TAU);for(let i=0;i<K.rainN;i++){const a=a0+i*TAU/K.rainN;placeBait(s.evo,clamp(x+Math.cos(a)*K.rainDist,30,W-30),clamp(y+Math.sin(a)*K.rainDist,30,H-30),K.rainMul,1,true,0);}}}
function placeBait(evo,x,y,pow,bites,small,dur){const K=CONFIG.SKILL.lure,big=evo>=1;
  run.baits.push({x:x,y:y,t:0,dur:dur||K.dur+(big?K.bigDur:0),pr:K.pullR*(big?K.bigR:1)*(small?K.rainR:1),br:K.biteR*(small?0.75:1),gat:small?K.rainGather:K.gather,pow:pow,bites:bites,small:small,evo:evo,close:-1,n:0,maw:false,bit:false,ph:rnd(TAU),dead:false});
  ring(x,y,6,small?30:50,0.35,SKILLS.lure.color,2,{a:0.9});}
function updLure(dt){const K=CONFIG.SKILL.lure,bs=run.baits,col=SKILLS.lure.color;
  for(let i=0;i<bs.length;i++){const b=bs[i];b.t+=dt;
    if(b.close>=0){b.close+=dt;if(!b.bit&&b.close>=K.closeT){b.bit=true;baitBite(b);}if(b.close>=K.closeT+(b.maw?K.mawT:0.3))b.dead=true;continue;}
    const f=K.pull*dt*(b.small?0.75:1),g2=K.gatherR*K.gatherR*(b.small?0.6:1);let n=0;
    inCircle(b.x,b.y,b.pr,(c,dx,dy)=>{if(c.sp)return;const d2=dx*dx+dy*dy;if(d2<g2){n++;return;}const l=Math.sqrt(d2)||1;c.ix-=dx/l*f;c.iy-=dy/l*f;});
    if(b.t>=K.bossT&&bossUp()&&bossHit(b.x,b.y,b.br))n=b.gat;
    b.n=n;if(Math.random()<0.3*S.pmul)part(b.x+rnd(-5,5),b.y-12+rnd(-4,4),rnd(-10,10),rnd(-40,-15),0.6,col,rnd(1.2,2),1,-10);
    if(n>=b.gat||b.t>=b.dur){b.close=0;b.maw=b.bites<=1&&b.evo>=6&&!b.small;if(b.maw){shake(0.25);ring(b.x,b.y,K.mawR*0.4,K.mawR,K.closeT,SKILLS.lure.color,1.5,{a:0.6,dash:[6,6]});}}}}
function baitBite(b){const K=CONFIG.SKILL.lure,maw=b.maw,R=maw?K.mawR:b.br,D=skillDmg((maw?K.mawDmg:K.dmg*(b.evo>=2?K.fangMul:1))*b.pow),col=SKILLS.lure.color;
  sfx('jaw');shake(maw?0.5:b.small?0.06:0.14);if(maw){flash(0.15);sfx('collapse');}
  ring(b.x,b.y,R*0.3,R*1.1,0.3,col,maw?4:2.5,{a:1});ring(b.x,b.y,R*0.2,R*0.85,0.35,COL.white,1.5,{a:0.8,delay:0.04});burst(b.x,b.y,col,maw?40:b.small?8:14,R*2.4,0.45,2);glowFx(b.x,b.y,R*1.2,col,0.35,0.7);
  inCircle(b.x,b.y,R,c=>{if(b.evo>=4&&!(c.venom>0))c.venom=1;
    if(maw&&!c.sp&&c.hp<=c.maxHp*K.mawExec){damage(c,c.hp*1.01+1,'skill',null);return;}
    damage(c,D,'skill',null);if(!c.dead&&b.evo>=2){if(!(c.bleed>0))c.bleedT=0.5;c.bleed=K.bleedT;}});
  if(bossUp()){const h=bossHit(b.x,b.y,R);if(h)damage(h===2?run.boss.lure:run.boss,D,'skill',null);}
  if(b.bites>1){const p=densest(1)[0],nx=p?p.x:b.x,ny=p?p.y:b.y;run.rays.push({w:2,x1:b.x,y1:b.y,x2:nx,y2:ny,t:0.3,max:0.3,col:col,dead:false});
    schedule(0.3,()=>{placeBait(b.evo,nx,ny,b.pow,b.bites-1,b.small,K.huntDur);sfx('lure');});}}
/* 독니: 독이 오른 적이 죽으면 가까운 2마리에게 출혈과 독을 옮긴다 (venomGen 세대까지) */
function venomSpread(c){const K=CONFIG.SKILL.lure,near=[];inCircle(c.x,c.y,K.venomR,(o,dx,dy)=>{if(o!==c&&!(o.venom>0))near.push({o:o,d:dx*dx+dy*dy});});near.sort((a,b)=>a.d-b.d);
  for(let i=0;i<Math.min(K.venomN,near.length);i++){const o=near[i].o;o.venom=c.venom+1;if(!(o.bleed>0))o.bleedT=0.5;o.bleed=K.bleedT;if(run.rays.length<30)run.rays.push({w:1,x1:c.x,y1:c.y,x2:o.x,y2:o.y,t:0.22,max:0.22,col:'#b05ce0',dead:false});}
  if(near.length&&Math.random()<0.6*S.pmul)burst(c.x,c.y,'#c86bff',4,110,0.4,1.6);}
/* ---- 그림: 아귀의 덫 ----
   기다릴 때: 끌려드는 빛 알갱이(나선), 모인 정도를 보여 주는 눈금 고리, 어둠 속 아귀의 윤곽과 눈빛, 휘어진 낚싯대 끝의 빛나는 미끼(늘어진 실)
   물 때: 위아래 턱이 바늘 이빨을 엇갈리게 드러내며 닫힌다. 아가리(VI)는 크고 눈이 빛난다 */
function drawBaits(c){const bs=run.baits,K=CONFIG.SKILL.lure,col=SKILLS.lure.color,t=run.clock;
  for(let i=0;i<bs.length;i++){const b=bs[i],fi=Math.min(1,b.t/0.25);c.globalCompositeOperation='lighter';
    if(b.close<0)drawBait(c,b,col,t,fi);
    else{const k=clamp(b.close/K.closeT,0,1),o=1-k*k,fa=1-(b.close>=K.closeT?clamp((b.close-K.closeT)/(b.maw?K.mawT:0.3),0,1):0),R=b.maw?K.mawR:b.br;
      drawJaws(c,b.x,b.y+(b.maw?R*0.5*o:0),R,o,fa,col,b.maw,b.close>=K.closeT&&b.close<K.closeT+0.08);}}
  c.globalCompositeOperation='lighter';c.globalAlpha=1;}
function drawBait(c,b,col,t,fi){const R=b.br,sc=b.small?0.7:1,g=clamp(b.n/b.gat,0,1),N=b.small?7:14;
  /* 끌려드는 빛 알갱이 */
  c.fillStyle=col;for(let k=0;k<N;k++){const u=(t*0.4+k/N+b.ph)%1,r=b.pr*(1-u)+R*0.4*u,an=k*2.399+b.ph+u*1.6;c.globalAlpha=0.5*Math.sin(Math.PI*u)*fi;c.beginPath();c.arc(b.x+Math.cos(an)*r,b.y+Math.sin(an)*r,1.1+u*0.8,0,TAU);c.fill();}
  c.strokeStyle=col;c.lineWidth=1;c.globalAlpha=0.07*fi;c.beginPath();c.arc(b.x,b.y,b.pr,0,TAU);c.stroke();
  /* 모인 정도 눈금 */
  const G=b.gat,sp=TAU/G;c.lineCap='round';for(let k=0;k<G;k++){const on=k<b.n,a0=-Math.PI/2+k*sp+0.09,a1=a0+sp-0.18;c.globalAlpha=(on?0.85:0.16)*fi;c.lineWidth=on?2.6:1.4;c.beginPath();c.arc(b.x,b.y,R,a0,a1);c.stroke();}c.lineCap='butt';
  /* 어둠 속 아귀의 윤곽과 눈 */
  const hx=b.x-R*0.05*sc,hy=b.y+R*0.5*sc,hw=R*0.8*sc,hh=R*0.4*sc,sa=(0.08+0.22*g)*fi;c.lineWidth=1.1;
  c.globalAlpha=sa*0.6;c.beginPath();c.moveTo(hx-hw*1.05,hy-hh*0.1);c.bezierCurveTo(hx-hw*0.8,hy-hh*1.25,hx+hw*0.5,hy-hh*1.3,hx+hw*1.05,hy-hh*0.35);c.stroke();
  c.globalAlpha=sa*1.3;c.beginPath();c.moveTo(hx-hw,hy);c.quadraticCurveTo(hx,hy+hh*0.55,hx+hw,hy-hh*0.25);c.stroke();
  c.fillStyle='#ffe8f6';for(let k=0;k<7;k++){const u=(k+0.5)/7,px=hx-hw+2*hw*u,py=(1-u)*(1-u)*hy+2*(1-u)*u*(hy+hh*0.55)+u*u*(hy-hh*0.25),L=hh*(0.18+0.22*Math.sin(u*Math.PI));c.globalAlpha=sa*1.4;c.beginPath();c.moveTo(px-1.2,py-0.5);c.lineTo(px,py+L);c.lineTo(px+1.2,py-0.5);c.closePath();c.fill();}
  const bl=Math.sin(t*1.3+b.ph)>0.96?0.1:1,ex=hx+hw*0.45,ey=hy-hh*0.7;c.globalAlpha=(0.35+0.5*g)*fi*bl;c.fillStyle='#ffffff';c.beginPath();c.arc(ex,ey,1.6*sc+g,0,TAU);c.fill();dg(col,ex,ey,8*sc,(0.3+0.4*g)*fi*bl);
  /* 낚싯대 */
  const bx=b.x+Math.sin(t*2.1+b.ph)*4*sc,by=b.y-R*0.2*sc+Math.sin(t*3.3+b.ph)*3*sc,sx=hx-hw*0.15,sy=hy-hh*0.95;
  c.strokeStyle=col;c.globalAlpha=0.55*fi;c.lineWidth=1.8*sc;c.beginPath();c.moveTo(sx,sy);c.bezierCurveTo(sx-R*0.15*sc,sy-R*0.55*sc,bx-R*0.35*sc,by-R*0.4*sc,bx,by-3*sc);c.stroke();
  c.strokeStyle='#ffe8f6';c.globalAlpha=0.22*fi;c.lineWidth=0.7;c.stroke();
  /* 미끼: 빛나는 구슬 + 늘어진 실 */
  const pu=0.75+0.25*Math.sin(t*6+b.ph)+0.25*g;c.strokeStyle=col;c.lineWidth=0.8;for(let k=-1;k<=1;k++){c.globalAlpha=0.4*fi;c.beginPath();c.moveTo(bx+k*2*sc,by+3*sc);c.quadraticCurveTo(bx+k*4*sc+Math.sin(t*2.5+k)*3,by+9*sc,bx+k*3*sc+Math.sin(t*2+k*1.7)*4,by+(14+Math.abs(k)*-3)*sc);c.stroke();}
  dg(col,bx,by,(b.small?28:46)*pu,0.7*fi);c.globalAlpha=0.9*fi;c.fillStyle=col;c.beginPath();c.arc(bx,by,4.6*sc,0,TAU);c.fill();dg(COL.white,bx,by,(b.small?4:6)*pu,fi);}
function jawPath(c,x,ey,w,R,s,depth){c.beginPath();c.moveTo(x-w,ey);c.quadraticCurveTo(x,ey+s*R*0.1,x+w,ey);c.bezierCurveTo(x+w*1.02,ey+s*depth*0.7,x+w*0.55,ey+s*depth,x,ey+s*depth);c.bezierCurveTo(x-w*0.55,ey+s*depth,x-w*1.02,ey+s*depth*0.7,x-w,ey);c.closePath();}
function drawJaws(c,x,y,R,o,fa,col,maw,snap){const w=R*(maw?1.05:0.95),gap=R*0.72*o+1,n=maw?11:7,dep=R*(maw?0.75:0.62);
  for(let s=-1;s<=1;s+=2){const ey=y+s*gap;
    /* 턱 살 */
    c.globalCompositeOperation='source-over';const gr=c.createLinearGradient(0,ey,0,ey+s*dep);gr.addColorStop(0,'#2a0f26');gr.addColorStop(1,'#070209');c.fillStyle=gr;c.globalAlpha=0.82*fa;jawPath(c,x,ey,w,R,s,dep);c.fill();
    /* 바늘 이빨 (위아래 엇갈림, 가운데가 길다) */
    c.fillStyle=snap?'#ffffff':'#f6e6f0';for(let i=0;i<n;i++){const u=(i+0.5+(s>0?0.5:0))/(n+0.5),tx=x-w*0.92+w*1.84*u,cu=(tx-x)/w,ly=ey+s*R*0.1*(1-cu*cu)*0.5,
        L=R*(maw?0.3:0.24)*(0.45+0.55*(1-cu*cu))*(0.75+0.25*Math.abs(Math.sin(i*2.7+s))),bw=R*(maw?0.05:0.045),bend=cu*R*0.06;
      c.globalAlpha=0.9*fa;c.beginPath();c.moveTo(tx-bw,ly);c.quadraticCurveTo(tx-bw*0.3+bend*0.5,ly-s*L*0.6,tx+bend,ly-s*L);c.quadraticCurveTo(tx+bw*0.5+bend*0.5,ly-s*L*0.5,tx+bw,ly);c.closePath();c.fill();}
    /* 테두리 빛 · 발광점 */
    c.globalCompositeOperation='lighter';c.strokeStyle=col;c.lineWidth=maw?2.4:1.6;c.globalAlpha=0.8*fa;jawPath(c,x,ey,w,R,s,dep);c.stroke();
    c.globalAlpha=0.35*fa;c.lineWidth=1;c.beginPath();c.moveTo(x-w,ey);c.quadraticCurveTo(x,ey+s*R*0.1,x+w,ey);c.stroke();
    for(const q of[-0.55,0,0.55]){const px=x+q*w*0.8,py=ey+s*dep*(0.62+0.25*(1-q*q));dg(col,px,py,maw?10:6,0.45*fa);}
    if(s<0&&maw){for(const q of[-0.42,0.42]){const px=x+q*w,py=ey-dep*0.55;dg(col,px,py,R*0.14,0.45*fa);c.globalAlpha=0.9*fa;c.fillStyle=col;c.beginPath();c.ellipse(px,py,R*0.05,R*0.018,q*0.5,0,TAU);c.fill();c.fillStyle='#ffffff';c.globalAlpha=0.8*fa;c.beginPath();c.arc(px,py,R*0.012+0.5,0,TAU);c.fill();}}}
  if(maw)dg(col,x,y,R*0.9,0.22*fa);if(snap)dg(COL.white,x,y,R*0.6,0.5*fa);}
SKILL_CAST.sonar=castSonar;
SKILL_CAST.lure=castLure;
