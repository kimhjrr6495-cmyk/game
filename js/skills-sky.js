'use strict';
/* ABYSS LANTERN — 하늘 스킬 — 프리즘 */
/* 프리즘 광선: 기본 → 반사(I) → 결정화(II) → 회전(III) → 연소(IV) → 결정 포탑(V) → 수렴(VI) */
function castPrism(s,x,y){const K=CONFIG.SKILL.prism;fireBeam(s,x,y,{main:true});
  if(s.evo>=5){run.shards.push({x:x,y:y,t:0,dur:K.shardT,tick:K.shardTick,a:rnd(TAU),dead:false});ring(x,y,60,8,0.3,COL.white,2,{a:1});}}
function fireBeam(s,x,y,o){const K=CONFIG.SKILL.prism,sw=!o.giant&&s.evo>=3,tilt=s.evo>=1?K.tilt*(Math.random()<0.5?1:-1):0;
  const b={x:x,y:y,a0:o.giant?o.a:tilt,a:o.giant?o.a:tilt,refl:o.giant?K.convBounce:(s.evo>=1?K.bounces:0),sweep:sw,cryst:s.evo>=2,burn:s.evo>=4,conv:!!o.main&&s.evo>=6,giant:!!o.giant,
    mul:o.giant?K.convDmg/K.dmg:1,w:o.giant?K.convW:K.width,t:o.giant?0:-K.warn,dur:o.giant?K.convShow:(sw?K.sweepT:K.show),hits:new Map(),fired:false,segs:[],dead:false};
  beamSegs(b);run.beams.push(b);return b;}
function rayPath(x,y,a,n,out){let dx=Math.cos(a),dy=Math.sin(a);x=clamp(x,1,W-1);y=clamp(y,1,H-1);
  for(let k=0;k<=n;k++){let t=1e9;if(dx>1e-6)t=Math.min(t,(W-x)/dx);else if(dx<-1e-6)t=Math.min(t,-x/dx);if(dy>1e-6)t=Math.min(t,(H-y)/dy);else if(dy<-1e-6)t=Math.min(t,-y/dy);
    if(!(t<1e8)||t<0)t=0;const nx=x+dx*t,ny=y+dy*t;out.push([x,y,nx,ny,k]);if(k===n||t<1)break;
    if(nx<1||nx>W-1)dx=-dx;if(ny<1||ny>H-1)dy=-dy;x=clamp(nx,1,W-1);y=clamp(ny,1,H-1);}
  return out;}
function beamSegs(b){b.segs.length=0;rayPath(b.x,b.y,b.a,b.refl,b.segs);if(!b.giant)rayPath(b.x,b.y,b.a+Math.PI,b.refl,b.segs);}
function updBeams(dt){const K=CONFIG.SKILL.prism,bs=run.beams;
  for(let i=0;i<bs.length;i++){const b=bs[i];b.t+=dt;if(b.t<0)continue;
    if(!b.fired){b.fired=true;glowFx(b.x,b.y,b.giant?130:70,b.giant?'#fff3c4':'#ffffff',0.32,0.9);sfx(b.giant?'collapse':'prism');shake(b.giant?0.5:CONFIG.SHAKE.skill);if(b.giant){flash(0.18);for(const g of b.segs)if(g[4]>0)ring(g[0],g[1],8,60,0.4,'#fff3c4',2,{a:1});}if(!b.sweep)beamHit(b);}
    if(b.sweep){b.a=b.a0+Math.PI*clamp(b.t/b.dur,0,1);beamSegs(b);beamHit(b);}
    if(Math.random()<0.8*S.pmul&&b.segs.length){const g=pick(b.segs),u=Math.random();part(lerp(g[0],g[2],u),lerp(g[1],g[3],u),rnd(-20,20),rnd(-20,20),0.4,b.burn?pick(['#ffb86b','#ffe9a8']):b.cryst?pick(['#cfefff','#9fefff']):pick(HUES),2,2,0);}
    if(b.t>=b.dur){b.dead=true;if(b.conv)converge(b);}}
}
/* 수렴: 모든 빛이 커서로 모였다가 가장 강한 적을 향해 거대한 백색 광선 */
function converge(b){const K=CONFIG.SKILL.prism,s=run.skills.find(k=>k.id==='prism');if(!s)return;
  for(let i=0;i<3;i++)ring(S.mx,S.my,220-i*50,6,K.convDelay,i%2?'#fff3c4':COL.white,2,{a:0.9,delay:i*0.05});
  for(let k=0;k<18;k++){const a=rnd(TAU),d=rnd(160,260);part(S.mx+Math.cos(a)*d,S.my+Math.sin(a)*d,-Math.cos(a)*d/K.convDelay,-Math.sin(a)*d/K.convDelay,K.convDelay,pick(HUES),2.5,0,0);}
  schedule(K.convDelay,()=>{let tx=null,ty=null;if(bossUp()){tx=run.boss.lure.x;ty=run.boss.lure.y;}else{const d=densest(1)[0];if(d){tx=d.x;ty=d.y;}}
    const x=S.mx,y=S.my,a=tx===null||Math.hypot(tx-x,ty-y)<20?rnd(TAU):Math.atan2(ty-y,tx-x);fireBeam(s,x,y,{giant:true,a:a});});}
function ignite(o){const K=CONFIG.SKILL.prism;if(!(o.burn>0))o.burnT=K.burnTick;o.burn=K.burnT;}
function crystallize(o){const K=CONFIG.SKILL.prism;o.cryst=K.crystT*(o.sp||o.isBoss?0.5:1);}
function segHit(b,px,py,r){const hw=b.w/2+r,sg=b.segs;for(let k=0;k<sg.length;k++){const g=sg[k];if(segDist(px,py,g[0],g[1],g[2],g[3])<=hw)return true;}return false;}
function beamHit(b){const K=CONFIG.SKILL.prism,D=skillDmg(K.dmg)*b.mul,cs=run.creatures,n=cs.length;
  const ok=o=>{if(!b.sweep)return true;const lt=b.hits.get(o);if(lt!==undefined&&run.clock-lt<K.sweepHit)return false;b.hits.set(o,run.clock);return true;};
  for(let i=0;i<n;i++){const c=cs[i];if(c.dead||!segHit(b,c.x,c.y,c.r)||!ok(c))continue;if(b.cryst)crystallize(c);if(b.burn)ignite(c);if(Math.random()<0.3*S.pmul){const an=b.a+Math.PI/2*(Math.random()<0.5?1:-1)+rnd(-0.4,0.4),sp=rnd(90,220);part(c.x,c.y,Math.cos(an)*sp,Math.sin(an)*sp,0.3,b.burn?'#ffb86b':b.cryst?'#cfefff':pick(HUES),1.5,3,0,1);}beamDmg(c,D,'skill',b);}
  if(bossUp()){const bo=run.boss,l=bo.lure;if(segHit(b,l.x,l.y,l.r)){if(ok(l)){if(b.cryst)crystallize(bo);if(b.burn)ignite(bo);beamDmg(l,D,'skill',b);}}else if(segHit(b,bo.x,bo.y,CONFIG.BOSS.ry)&&ok(bo)){if(b.cryst)crystallize(bo);if(b.burn)ignite(bo);beamDmg(bo,D,'skill',b);}}
}
/* 프리즘 결정: 결정 → 커서 방향 관통 광선 */
function updShards(dt){const K=CONFIG.SKILL.prism,sh=run.shards;
  for(let i=0;i<sh.length;i++){const s=sh[i];s.t+=dt;s.tick-=dt;
    if(s.tick<=0){s.tick+=K.shardTick;const dx=S.mx-s.x,dy=S.my-s.y;if(dx*dx+dy*dy>30*30)s.a=Math.atan2(dy,dx);else s.a+=0.9;
      for(let k=-1;k<=1;k++){const a=s.a+k*K.shardSpread;run.slines.push({x:s.x,y:s.y,a:a,t:0.22,max:0.22,side:k!==0,dead:false});lineHit(s.x,s.y,a,skillDmg(K.shardDmg*(k?K.shardSide:1)),K.shardW);}sfx('shard');}
    if(s.t>=s.dur){s.dead=true;burst(s.x,s.y,COL.white,16,160,0.5,2);for(let k=0;k<6;k++)burst(s.x,s.y,HUES[k*2],3,200,0.5,2);ring(s.x,s.y,8,50,0.35,COL.white,1.5,{a:0.8});}}
  const sl=run.slines;for(let i=0;i<sl.length;i++){sl[i].t-=dt;if(sl[i].t<=0)sl[i].dead=true;}}
SKILL_CAST.prism=castPrism;
