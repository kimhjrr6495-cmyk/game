'use strict';
/* ABYSS LANTERN — 렌더링 공통 · 투사체 · 등불 · 화면 합성 */
/* ============ 18. 렌더링 ============ */
const GL={};
function glow(col){let s=GL[col];if(s)return s;s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),c=hexRgb(col),p='rgba('+c[0]+','+c[1]+','+c[2]+',',gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,p+'0.95)');gr.addColorStop(0.22,p+'0.4)');gr.addColorStop(0.55,p+'0.1)');gr.addColorStop(1,p+'0)');g.fillStyle=gr;g.fillRect(0,0,64,64);GL[col]=s;return s;}
function dg(col,x,y,r,a){if(!(a>0.004)||!(r>0))return;ctx.globalAlpha=a>1?1:a;ctx.drawImage(glow(col),x-r,y-r,r*2,r*2);}
const DARK='#000408';
function cAlpha(c){return Math.min(1,c.age/c.fade)*(c.out>=0?clamp(c.out/0.6,0,1):1)*(c.ghost?0.14:1)*moonAlpha(c);}
function drawBg(){const c=ctx;if(MAP().id!=='abyss'){drawScenery();sceneZones(MAP().id);return;}
  const sa=run.title?1:(run.zone===0?clamp(1-run.time/ZONES[1].t,0,1):0);
  if(sa>0.01){c.globalCompositeOperation='lighter';c.globalAlpha=1;const g=c.createLinearGradient(0,0,0,H*0.9);g.addColorStop(0,'rgba(150,210,255,'+(0.07*sa).toFixed(3)+')');g.addColorStop(1,'rgba(150,210,255,0)');c.fillStyle=g;
    for(let i=0;i<4;i++){const x0=W*(0.16+i*0.25)+Math.sin(run.clock*0.2+i*1.7)*24,w=60+i*14,sl=H*0.32;c.beginPath();c.moveTo(x0,0);c.lineTo(x0+w,0);c.lineTo(x0+w*1.6-sl,H*0.9);c.lineTo(x0-sl-w*0.4,H*0.9);c.closePath();c.fill();}}
  c.globalCompositeOperation='source-over';
  abyssZones();
  const s=run.sil;if(s.on){const sp=glow(DARK);c.globalAlpha=0.55;c.drawImage(sp,s.x-340*s.sc,s.y-95*s.sc,680*s.sc,190*s.sc);c.drawImage(sp,s.x-s.dir*(330*s.sc)-90*s.sc,s.y-120*s.sc,180*s.sc,240*s.sc);c.drawImage(sp,s.x+s.dir*60*s.sc-70*s.sc,s.y-150*s.sc,140*s.sc,160*s.sc);}
}
function drawSnow(layer){const c=ctx,pts=S.snow[layer],D=MAP().dust,px=(S.mx-W/2)*(layer?-0.035:-0.012),py=(S.my-H/2)*(layer?-0.035:-0.012),ba=layer?0.4:0.2;c.globalCompositeOperation=D.tw?'lighter':'source-over';c.globalAlpha=ba;c.fillStyle=D.col;
  for(let i=0;i<pts.length;i++){const p=pts[i];const x=((p.x*W+px)%W+W)%W,y=((p.y*H+py)%H+H)%H;if(D.tw)c.globalAlpha=ba*(0.25+0.75*Math.abs(Math.sin(run.clock*1.3+i*1.7)));c.fillRect(x,y,p.s,p.s);}c.globalCompositeOperation='source-over';}
function drawZones(){const c=ctx,B=CONFIG.BOSS;c.globalCompositeOperation='lighter';
  const mk2=run.marks;for(let i=0;i<mk2.length;i++){const q=mk2[i],p=q.t/q.dur,f=(1-p)*(1-p);dg(q.col,q.x,q.y,q.r*1.2,0.1*f);c.globalAlpha=0.28*f;c.strokeStyle=q.col;c.lineWidth=1;c.beginPath();c.arc(q.x,q.y,q.r*(1+0.15*p),0,TAU);c.stroke();}
  const zs=run.zones;for(let i=0;i<zs.length;i++){const z=zs[i],f=Math.min(1,z.life/0.5);dg(SKILLS.flare.color,z.x,z.y,z.r*1.5,0.22*f*(0.85+0.15*Math.sin(run.clock*9)));
    c.globalAlpha=0.5*f;c.strokeStyle=SKILLS.flare.color;c.lineWidth=1;c.beginPath();c.arc(z.x,z.y,z.r,0,TAU);c.stroke();}
  const vs=run.vortex;for(let i=0;i<vs.length;i++){const v=vs[i],R=(v.f?v.f.vis:v.r)*v.mult,f=Math.min(1,v.t/0.25),rot=run.clock*2.6,mc=FUSIONS['current+mael'].color;
    if(v.f&&v.f.beam){const L=W+H;c.save();c.translate(v.x,v.y);c.rotate(v.ba);c.globalCompositeOperation='lighter';c.globalAlpha=0.85*f;c.shadowColor='#ffffff';c.shadowBlur=16;c.fillStyle=COL.white;c.fillRect(-L,-5,L*2,10);c.shadowBlur=0;c.globalAlpha=0.7*f;c.fillStyle=SKILLS.mael.color;c.fillRect(-L,-9,L*2,2);c.fillRect(-L,7,L*2,2);c.restore();}
    if(!(v.f&&v.f.strike)){drawBlackHole(c,v,R,f);continue;}/* 뇌운 융합만 예전 폭풍 소용돌이 모습 */
    c.globalCompositeOperation='source-over';c.globalAlpha=0.8*f;c.drawImage(glow(DARK),v.x-R*0.7,v.y-R*0.7,R*1.4,R*1.4);
    c.globalCompositeOperation='lighter';dg(mc,v.x,v.y,R*1.15,0.16*f);c.lineCap='round';
    for(let k=0;k<4;k++){const a0=rot+k*TAU/4;let px=0,py=0;for(let q=0;q<=16;q++){const u=q/16,rr=R*(1-u*0.85),an=a0+u*3.4,x=v.x+Math.cos(an)*rr,y=v.y+Math.sin(an)*rr;if(q){c.globalAlpha=f*(0.06+0.6*u*u);c.lineWidth=0.8+2.6*u;c.strokeStyle=u>0.7?'#f3ecff':mc;c.beginPath();c.moveTo(px,py);c.lineTo(x,y);c.stroke();}px=x;py=y;}}
    c.lineCap='butt';c.strokeStyle=mc;c.lineWidth=1.2;for(let k=0;k<3;k++){const rr=R*(0.35+0.22*k),st=-run.clock*(1.6+k*0.8)+k*2;c.globalAlpha=f*(0.4-0.1*k);c.beginPath();c.arc(v.x,v.y,rr,st,st+1.2);c.stroke();}
    c.globalAlpha=f*(0.65+0.35*Math.sin(run.clock*10));c.strokeStyle='#f3ecff';c.lineWidth=1.6;c.beginPath();c.arc(v.x,v.y,R*0.14,0,TAU);c.stroke();dg('#ffffff',v.x,v.y,R*0.1,0.5*f);
    c.globalAlpha=0.3*f;c.strokeStyle=mc;c.lineWidth=1;c.setLineDash([6,10]);c.lineDashOffset=-run.clock*40;c.beginPath();c.arc(v.x,v.y,R,0,TAU);c.stroke();c.setLineDash([]);}
  const ch=run.charges;c.strokeStyle=COL.orange;
  for(let i=0;i<ch.length;i++){const q=ch[i],p=clamp(q.t/T.depthWarn,0,1),R=q.r;c.globalAlpha=0.3;c.lineWidth=1;c.beginPath();c.arc(q.x,q.y,R,0,TAU);c.stroke();
    c.globalAlpha=0.9;c.lineWidth=1.5;c.beginPath();c.arc(q.x,q.y,R*(0.12+0.88*p),0,TAU);c.stroke();
    c.beginPath();c.moveTo(q.x-10,q.y);c.lineTo(q.x+10,q.y);c.moveTo(q.x,q.y-10);c.lineTo(q.x,q.y+10);c.stroke();}
  const ws=run.waves;c.globalCompositeOperation='lighter';c.strokeStyle=COL.coral;
  for(let i=0;i<ws.length;i++){const w=ws[i],g=B.waveGap;c.globalAlpha=0.85;c.lineWidth=3;
    for(let q=0;q<2;q++){c.beginPath();c.arc(w.x,w.y,w.r,w.ga+q*Math.PI+g,w.ga+q*Math.PI+Math.PI-g);c.stroke();}
    c.globalAlpha=0.2;c.lineWidth=B.waveW*2;for(let q=0;q<2;q++){c.beginPath();c.arc(w.x,w.y,w.r,w.ga+q*Math.PI+g,w.ga+q*Math.PI+Math.PI-g);c.stroke();}}
  const bt=run.bites;c.globalCompositeOperation='source-over';
  for(let i=0;i<bt.length;i++){const q=bt[i],R=q.r,p=clamp(q.t/B.biteT,0,1);
    if(!q.snap){c.globalAlpha=0.16;c.fillStyle=COL.coral;c.beginPath();c.arc(q.x,q.y,R*eOC(p),0,TAU);c.fill();c.globalAlpha=0.9;c.strokeStyle=COL.coral;c.lineWidth=2;c.beginPath();c.arc(q.x,q.y,R,0,TAU);c.stroke();}
    else{const sp=clamp((q.t-B.biteT)/B.biteSnap,0,1),fd=1-clamp((q.t-B.biteT-B.biteSnap)/0.15,0,1);c.globalAlpha=0.85*fd;c.strokeStyle=COL.coral;c.lineWidth=3;c.beginPath();c.arc(q.x,q.y,R*(1-eOC(sp))+2,0,TAU);c.stroke();c.lineWidth=1;c.beginPath();
      for(let k=0;k<14;k++){const an=k*TAU/14+sp*0.8;c.moveTo(q.x+Math.cos(an)*R,q.y+Math.sin(an)*R);c.lineTo(q.x+Math.cos(an+0.6)*R*(1-sp),q.y+Math.sin(an+0.6)*R*(1-sp));}c.stroke();
      c.globalAlpha=0.7*fd;c.strokeStyle=COL.coral;c.lineWidth=2;c.beginPath();c.arc(q.x,q.y,R,0,TAU);c.stroke();}}
}
function drawProj(){const c=ctx,K=CONFIG.SKILL,lx=S.mx,ly=S.my;c.globalCompositeOperation='lighter';
  const bl=tl('beacon');
  if(bl&&!run.title){const len=T.beaconLen[bl-1];c.save();c.translate(lx,ly);c.rotate(run.beaconA);const g=c.createLinearGradient(0,0,len,0);g.addColorStop(0,'rgba(238,246,255,0.38)');g.addColorStop(1,'rgba(238,246,255,0)');c.globalAlpha=1;c.fillStyle=g;
    c.beginPath();c.moveTo(0,-3);c.lineTo(len,-10);c.lineTo(len,10);c.lineTo(0,3);c.closePath();c.fill();c.restore();}
  const su=run.suns;for(let i=0;i<su.length;i++){const s=su[i],F=CONFIG.FUSION.sun,f=Math.min(1,s.t/0.3)*Math.min(1,(s.dur-s.t)/0.3+0.2),L=W+H;
    dg(COL.gold,s.x,s.y,F.r*1.25,0.5*f);dg(COL.pale,s.x,s.y,70+6*Math.sin(s.t*9),0.95*f);dg(COL.white,s.x,s.y,26,f);
    c.globalAlpha=0.25*f;c.strokeStyle=COL.pale;c.lineWidth=1;c.beginPath();c.arc(s.x,s.y,F.r,0,TAU);c.stroke();
    c.save();c.translate(s.x,s.y);c.rotate(s.a);for(let k=0;k<3;k++){if(k)c.rotate(Math.PI/3);c.globalAlpha=0.75*f;c.fillStyle=COL.white;c.fillRect(-L,-2,L*2,4);c.globalAlpha=0.35*f;c.fillStyle=COL.gold;c.fillRect(-L,-7,L*2,14);}c.restore();}
  const fl=run.flares;for(let i=0;i<fl.length;i++){const f=fl[i],p=1-f.t/f.max,q=1-p*p;
    if(f.vent){drawVent(c,f,p);continue;}
    const y0=f.y-170*q,bk=Math.sin(p*p*70)>0?1:0.45;dg(SKILLS.flare.color,f.x,y0,12+8*p,bk);dg(COL.white,f.x,y0,5,bk);
    c.globalAlpha=0.35;c.strokeStyle=SKILLS.flare.color;c.lineWidth=1;c.beginPath();c.arc(f.x,f.y,10+14*(1-p),0,TAU);c.stroke();
    if(f.tgt){c.globalAlpha=0.8;c.lineWidth=1.5;const rr=(f.tgt.r||20)+10+4*Math.sin(run.clock*14);c.beginPath();for(let k=0;k<4;k++){const an=k*Math.PI/2+run.clock*2;c.moveTo(f.x+Math.cos(an)*rr,f.y+Math.sin(an)*rr);c.lineTo(f.x+Math.cos(an)*(rr+8),f.y+Math.sin(an)*(rr+8));}c.stroke();}}
  const sh=run.shards;for(let i=0;i<sh.length;i++){const s=sh[i],f=Math.min(1,s.t/0.2)*Math.min(1,(s.dur-s.t)/0.3+0.3),R=11,sp=run.clock*1.6;
    dg(HUES[Math.floor(run.clock*6+i*3)%12],s.x,s.y,40,0.45*f);dg(COL.white,s.x,s.y,14,0.8*f);
    c.globalAlpha=0.9*f;c.strokeStyle=COL.white;c.lineWidth=1.5;c.beginPath();for(let k=0;k<4;k++){const an=sp+k*Math.PI/2,rr=k%2?R*0.6:R*1.3;if(k)c.lineTo(s.x+Math.cos(an)*rr,s.y+Math.sin(an)*rr);else c.moveTo(s.x+Math.cos(an)*rr,s.y+Math.sin(an)*rr);}c.closePath();c.stroke();
    c.globalAlpha=0.35*f;c.beginPath();c.arc(s.x,s.y,22,s.t*3,s.t*3+TAU*(1-s.t/s.dur));c.stroke();
    c.globalAlpha=0.18*f;c.setLineDash([3,7]);c.beginPath();c.moveTo(s.x,s.y);c.lineTo(s.x+Math.cos(s.a)*60,s.y+Math.sin(s.a)*60);c.stroke();c.setLineDash([]);}
  const sls=run.slines,LL=W+H;for(let i=0;i<sls.length;i++){const l=sls[i],p=l.t/l.max;c.save();c.translate(l.x,l.y);c.rotate(l.a);
    const lw=l.side?0.55:1;c.globalAlpha=p*(l.side?0.7:1);c.fillStyle=COL.white;c.shadowColor='#ffffff';c.shadowBlur=10;c.fillRect(-LL,(-1.5*p-0.5)*lw,LL*2,(3*p+1)*lw);c.shadowBlur=0;
    c.globalAlpha=0.55*p;c.fillStyle=HUES[(i*5)%12];c.fillRect(-LL,-5*p-1,LL*2,1.5);c.fillStyle=HUES[(i*5+6)%12];c.fillRect(-LL,5*p,LL*2,1.5);c.restore();}
  const ff=run.fireflies,flv=tl('fire');for(let i=0;i<ff.length;i++){const f=ff[i],tw=0.75+0.25*Math.sin(run.clock*9+i*1.7);dg(COL.fly,f.x,f.y,(7+1.6*flv)*(1+(f.fl>0?f.fl*4:0)),0.95*tw);dg(COL.white,f.x,f.y,2.5,0.9);if(f.fl>0)f.fl-=1/60;}
  const rs=run.rays;for(let i=0;i<rs.length;i++){const r=rs[i],a=clamp(r.t/r.max,0,1);c.strokeStyle=r.col;if(r.glow){c.globalAlpha=0.3*a;c.lineWidth=(r.w||1.2)*3.5;c.beginPath();c.moveTo(r.x1,r.y1);c.lineTo(r.x2,r.y2);c.stroke();}c.globalAlpha=a;c.lineWidth=r.w||1.2;c.beginPath();c.moveTo(r.x1,r.y1);c.lineTo(r.x2,r.y2);c.stroke();}
  const sp=run.sparks,skl=tl('spark'),sCol=['#5ef2ff','#5ef2ff','#bff6ff','#ffd98a'][skl]||COL.teal;c.strokeStyle=sCol;c.lineWidth=1.5+0.6*skl;c.lineCap='round';
  for(let i=0;i<sp.length;i++){const s=sp[i],tr=s.trail,m=tr.length;for(let k=0;k<m-2;k+=2){c.globalAlpha=0.1+0.75*(k/m);c.beginPath();c.moveTo(tr[k],tr[k+1]);c.lineTo(tr[k+2],tr[k+3]);c.stroke();}
    if(m>=2){c.globalAlpha=0.9;c.beginPath();c.moveTo(tr[m-2],tr[m-1]);c.lineTo(s.x,s.y);c.stroke();}dg(sCol,s.x,s.y,8+3*skl,0.8);dg(COL.white,s.x,s.y,5,1);}
  c.lineCap='butt';
  const bo=run.bolts;
  c.lineJoin='round';c.lineCap='round';
  for(let i=0;i<bo.length;i++){const b=bo[i],a=clamp(b.t/(b.max||0.18),0,1);if(b.eel){drawEel(c,b,a);continue;}if(!b.pts)genBolt(b);
    c.strokeStyle=COL.elec;c.globalAlpha=0.13*a;c.lineWidth=8;strokePts(c,b.pts);c.globalAlpha=0.5*a;c.lineWidth=3;strokePts(c,b.pts);for(const br of b.br){c.lineWidth=1.6;strokePts(c,br);}
    c.strokeStyle=COL.white;c.globalAlpha=a;c.lineWidth=1.3;strokePts(c,b.pts);c.globalAlpha=0.7*a;c.lineWidth=0.8;for(const br of b.br)strokePts(c,br);
    dg(COL.elec,b.x2,b.y2,16,0.7*a);dg(COL.white,b.x2,b.y2,5,a);}
  c.lineJoin='miter';c.lineCap='butt';
  const bs=run.beams;c.lineCap='round';
  for(let i=0;i<bs.length;i++){const b=bs[i],sg=b.segs;if(!sg.length)continue;
    if(b.t<0){c.globalAlpha=0.6;c.strokeStyle=COL.white;c.lineWidth=1;c.beginPath();for(const g of sg){c.moveTo(g[0],g[1]);c.lineTo(g[2],g[3]);}c.stroke();continue;}
    const p=clamp(b.t/b.dur,0,1),thin=b.refl&&!b.giant?0.5:1,w=(b.giant?b.w*(1-eOC(p))+3:b.sweep?b.w*(p>0.85?(1-p)/0.15:1):b.w*1.6*(1-eOC(p))+1)*thin,edge=b.giant?'#ffd98a':b.burn?'#ffb86b':b.cryst?'#9fefff':null;
    if(edge){c.globalAlpha=b.giant?0.3:0.14;c.lineWidth=w*2.4;c.strokeStyle=edge;c.beginPath();for(const g of sg){c.moveTo(g[0],g[1]);c.lineTo(g[2],g[3]);}c.stroke();}
    else{const HW=w*1.5+3;c.globalAlpha=1;c.lineWidth=HW*2;for(const g of sg){const dx=g[2]-g[0],dy=g[3]-g[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*HW,ny=dx/l*HW,mx=(g[0]+g[2])/2,my=(g[1]+g[3])/2,gr=c.createLinearGradient(mx-nx,my-ny,mx+nx,my+ny);
      gr.addColorStop(0,'rgba(160,130,255,0)');gr.addColorStop(0.16,'rgba(160,130,255,0.16)');gr.addColorStop(0.3,'rgba(110,220,255,0.42)');gr.addColorStop(0.42,'rgba(230,245,255,0.22)');gr.addColorStop(0.58,'rgba(255,245,230,0.22)');gr.addColorStop(0.7,'rgba(255,212,130,0.42)');gr.addColorStop(0.84,'rgba(255,140,185,0.16)');gr.addColorStop(1,'rgba(255,140,185,0)');
      c.strokeStyle=gr;c.beginPath();c.moveTo(g[0],g[1]);c.lineTo(g[2],g[3]);c.stroke();}}
    c.globalAlpha=b.giant?1:0.86;c.lineWidth=w;c.strokeStyle=COL.white;c.shadowColor=edge||'#ffffff';c.shadowBlur=b.giant?30:12;c.beginPath();for(const g of sg){c.moveTo(g[0],g[1]);c.lineTo(g[2],g[3]);}c.stroke();c.shadowBlur=0;
    if(!b.giant){dg('#ffffff',b.x,b.y,w*1.3+14,0.85);c.globalAlpha=0.6;c.strokeStyle='#ffffff';c.lineWidth=1;const L=w*2.2+18;c.beginPath();for(let k=0;k<3;k++){const an=b.a+k*Math.PI/3+0.5;c.moveTo(b.x-Math.cos(an)*L,b.y-Math.sin(an)*L);c.lineTo(b.x+Math.cos(an)*L,b.y+Math.sin(an)*L);}c.stroke();}
    for(const g of sg)if(g[4]>0){dg(edge||HUES[(g[4]*4)%12],g[0],g[1],w*1.6+14,0.9);dg(COL.white,g[0],g[1],w*0.6+5,1);}
    if(b.cryst&&!b.giant){c.globalAlpha=0.7;c.lineWidth=1;c.strokeStyle='#cfefff';c.setLineDash([2,10]);c.lineDashOffset=-run.clock*80;c.beginPath();for(const g of sg){const dx=g[2]-g[0],dy=g[3]-g[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*(w/2+5),ny=dx/l*(w/2+5);c.moveTo(g[0]+nx,g[1]+ny);c.lineTo(g[2]+nx,g[3]+ny);c.moveTo(g[0]-nx,g[1]-ny);c.lineTo(g[2]-nx,g[3]-ny);}c.stroke();c.setLineDash([]);}}
  c.lineCap='butt';
  drawBaits(c);drawSonar(c);drawForestSkills(c);drawForest(c);drawSkyMid(c);drawMoonMid(c);drawSpaceMid(c);drawElFx(c);drawFeats(c);c.globalCompositeOperation='lighter';c.globalAlpha=1;
}
function drawFx(){const c=ctx;c.globalCompositeOperation='lighter';
  const pl=run.pillars;for(let i=0;i<pl.length;i++){const q=pl[i],p=q.t/q.dur,a=p<0.2?p/0.2:1-(p-0.2)/0.8,w=q.w*(0.4+0.6*Math.min(1,p*4)),col=q.rainbow?HUES[Math.floor(run.clock*12)%12]:q.col,rg=hexRgb(col),top=q.up?q.y-q.up*(0.5+0.5*Math.min(1,p*5)):0;
    const g=c.createLinearGradient(0,top,0,q.y);g.addColorStop(0,'rgba('+rg+',0)');g.addColorStop(0.7,'rgba('+rg+','+(0.35*a).toFixed(3)+')');g.addColorStop(1,'rgba('+rg+','+(0.6*a).toFixed(3)+')');
    c.globalAlpha=1;c.fillStyle=g;c.fillRect(q.x-w/2,top,w,q.y-top);c.fillStyle='rgba(255,255,255,'+(0.5*a).toFixed(3)+')';c.fillRect(q.x-w*0.08,top,w*0.16,q.y-top);dg(col,q.x,q.y,w*1.6,0.8*a);}
  const rs=run.rings;for(let i=0;i<rs.length;i++){const r=rs[i];if(r.t<0)continue;const p=clamp(r.t/r.dur,0,1),rad=lerp(r.r0,r.r1,eOC(p));if(!(rad>0))continue;
    c.globalAlpha=r.a*(1-p);c.strokeStyle=r.col;c.lineWidth=Math.max(0.5,r.w*(1-0.5*p));if(r.dash)c.setLineDash(r.dash);c.beginPath();c.arc(r.x,r.y,rad,0,TAU);c.stroke();if(r.dash)c.setLineDash([]);}
  const gl=run.glows;for(let i=0;i<gl.length;i++){const g=gl[i],p=g.t/g.dur;dg(g.col,g.x,g.y,g.r*(0.55+0.65*eOC(p)),g.a*(1-p)*(1-p));}
  const ps=run.parts;for(let i=0;i<ps.length;i++){const p=ps[i],a=p.t/p.max;if(!(a>0))continue;const al=a>1?1:a,s=p.size;
    switch(p.k){
      case 1:c.globalAlpha=al;c.strokeStyle=p.col;c.lineWidth=Math.max(0.6,s*0.55);c.beginPath();c.moveTo(p.x-p.vx*0.045,p.y-p.vy*0.045);c.lineTo(p.x,p.y);c.stroke();break;
      case 2:{c.globalAlpha=al;c.fillStyle=p.col;const L=s*2.2*(0.5+0.5*al);c.fillRect(p.x-L,p.y-0.6,L*2,1.2);c.fillRect(p.x-0.6,p.y-L,1.2,L*2);break;}
      case 3:c.globalAlpha=al*0.9;c.fillStyle=p.col;c.save();c.translate(p.x,p.y);c.rotate(p.rot+p.vr*(p.max-p.t));c.beginPath();c.ellipse(0,0,s,s*0.4*(0.6+0.4*Math.abs(Math.sin((p.max-p.t)*6+p.rot))),0,0,TAU);c.fill();c.restore();break;
      case 4:c.globalAlpha=al*0.7;c.strokeStyle=p.col;c.lineWidth=0.8;c.beginPath();c.arc(p.x,p.y,s,0,TAU);c.stroke();break;
      case 5:dg(p.col,p.x,p.y,s*3,al*0.8);break;
      default:c.globalAlpha=al;c.fillStyle=p.col;c.fillRect(p.x-s/2,p.y-s/2,s,s);}}
  const ms=run.motes;for(let i=0;i<ms.length;i++){const m=ms[i];c.globalAlpha=0.6;c.strokeStyle=m.color;c.lineWidth=Math.max(1,m.size*0.6);c.beginPath();c.moveTo(m.px,m.py);c.lineTo(m.x,m.y);c.stroke();dg(m.color,m.x,m.y,m.size*3,0.9);c.globalAlpha=1;c.fillStyle='#ffffff';c.fillRect(m.x-0.8,m.y-0.8,1.6,1.6);}
}
function drawLantern(){const c=ctx,lx=S.mx,ly=S.my,tr=run.trail,m=tr.length;c.globalCompositeOperation='lighter';const LP=lamp();c.strokeStyle=LP.c;c.lineCap='round';
  for(let k=0;k<m-2;k+=2){const u=k/m;c.globalAlpha=0.05+0.4*u;c.lineWidth=0.5+2.8*u;c.beginPath();c.moveTo(tr[k],tr[k+1]);c.lineTo(tr[k+2],tr[k+3]);c.stroke();}
  c.lineCap='butt';const br=1+0.06*Math.sin(S.rt*TAU*2),low=run.lantern/run.lanternMax;
  dg(LP.c,lx,ly,32*br*(1+0.5*run.absorbPulse)*(0.75+0.25*clamp(low,0,1)),0.95);dg(COL.white,lx,ly,9,0.9);
  const fk=Math.sin(S.rt*17)*0.6+Math.sin(S.rt*29)*0.4;c.fillStyle=LP.f;c.globalAlpha=0.7;c.beginPath();c.moveTo(lx,ly-12-fk*2);c.quadraticCurveTo(lx+5,ly-3,lx,ly+1);c.quadraticCurveTo(lx-5,ly-3,lx,ly-12-fk*2);c.fill();
  c.fillStyle='#ffffff';c.globalAlpha=0.85;c.beginPath();c.moveTo(lx,ly-7-fk);c.quadraticCurveTo(lx+2.4,ly-2,lx,ly);c.quadraticCurveTo(lx-2.4,ly-2,lx,ly-7-fk);c.fill();
  if(run.relics.twin){dg('#c9b8ff',W-lx,H-ly,22*br,0.6);dg(COL.white,W-lx,H-ly,5,0.6);}
  c.globalCompositeOperation='source-over';c.globalAlpha=0.18;c.strokeStyle=LP.c;c.lineWidth=1;c.beginPath();c.arc(lx,ly,pulseR()*(1-0.15*run.pulseAnim),0,TAU);c.stroke();
  c.globalAlpha=1;c.fillStyle=COL.gold;c.beginPath();c.arc(lx,ly,4,0,TAU);c.fill();c.fillStyle='#ffffff';c.beginPath();c.arc(lx,ly,1.8,0,TAU);c.fill();
  const sk=hudSkills();for(let i=0;i<sk.length;i++){const s=sk[i],fr=s.ch>0?1:1-clamp(s.cd/s.max,0,1),rr=s.fusion?21:15,sp=s.fusion?0.6:0.9,mid=s.fusion?-Math.PI/2:(s.key==='Q'?Math.PI:0);
    c.strokeStyle=s.fusion?FUSIONS[s.id].color:SKILLS[s.id].color;c.globalAlpha=0.15;c.lineWidth=2;c.beginPath();c.arc(lx,ly,rr,mid-sp,mid+sp);c.stroke();
    c.globalAlpha=fr>=1?1:0.55;c.lineWidth=fr>=1?2.5:2;c.beginPath();c.arc(lx,ly,rr,mid-sp,mid-sp+2*sp*fr);c.stroke();}
}
function edgeVignette(rgb,a,inner){if(!(a>0.004))return;const c=ctx,R=Math.hypot(W,H)/2,g=c.createRadialGradient(W/2,H/2,R*inner,W/2,H/2,R);g.addColorStop(0,'rgba('+rgb+',0)');g.addColorStop(1,'rgba('+rgb+','+Math.min(1,a).toFixed(3)+')');c.fillStyle=g;c.fillRect(0,0,W,H);}
function render(){const c=ctx;c.setTransform(DPR,0,0,DPR,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';
  const zp=ZONES[run.prevZone],zc=Z(),bt=clamp(run.zoneT/2,0,1),g=c.createLinearGradient(0,0,0,H);
  g.addColorStop(0,mixHex(zp.top,zc.top,bt));g.addColorStop(1,mixHex(zp.bot,zc.bot,bt));c.fillStyle=g;c.fillRect(0,0,W,H);
  const sh=run.trauma*run.trauma*CONFIG.SHAKE.max*meta.shake;c.save();if(sh>0.05)c.translate(rnd(-sh,sh),rnd(-sh,sh));
  drawBg();drawSnow(0);drawZones();drawMoonBg(ctx);drawSpaceBg(ctx);drawCreatures();drawBoss();drawShadeOv();drawProj();drawFx();drawSkyOver(ctx);drawMoonOver(ctx);drawSpaceOver(ctx);drawElOver(ctx);drawLantern();drawSnow(1);
  c.restore();c.globalCompositeOperation='source-over';c.globalAlpha=1;
  const dk=run.curses.dark,lr=(150+34*run.stats.bright)*(dk?CONFIG.CURSE.darkLight:1),lg=c.createRadialGradient(S.mx,S.my,lr,S.mx,S.my,lr+Math.max(W,H)*0.7);lg.addColorStop(0,'rgba(0,0,0,0)');lg.addColorStop(1,dk?'rgba(0,0,0,0.8)':'rgba(0,0,0,'+(0.45+moonDark()).toFixed(3)+')');c.fillStyle=lg;c.fillRect(0,0,W,H);
  const frac=run.lantern/run.lanternMax,live=!run.title&&!run.ended;let ca=run.hurtFx*0.45;
  if(live&&frac<=CONFIG.LANTERN.low){const beat=Math.pow(Math.max(0,Math.sin(S.rt*5.2)),4);ca=Math.max(ca,0.16+0.26*beat);}
  if(live&&run.boss&&run.boss.enr)ca=Math.max(ca,0.3);
  edgeVignette('255,93,115',ca,0.5);edgeVignette('0,0,0',run.vign*0.9,0.75-0.5*run.vign);drawMoonHud(c);
  /* 피해 숫자: 작고 조용하게 — 일반 타격은 흐리게, 치명타만 조금 또렷하게 */
  const ns=run.nums;c.textAlign='center';c.lineJoin='round';let lf='';c.strokeStyle='rgba(2,6,14,0.7)';
  for(let i=0;i<ns.length;i++){const n=ns[i],p=clamp(n.t/0.5,0,1),sz=(n.weak?15:n.crit?12.5:10)+Math.round(2*(run.j||0)),pop=n.crit?1+0.28*(1-Math.min(1,n.t/0.12)):1,f=(n.crit?'600 ':'500 ')+Math.round(sz*pop)+"px 'JetBrains Mono',ui-monospace,Consolas,monospace";
    if(f!==lf){c.font=f;lf=f;}const y=n.y-20*eOC(p),al=(1-p*p)*(n.crit||n.weak?0.95:0.6);c.globalAlpha=al*0.8;c.lineWidth=2.6;c.strokeText(n.s,n.x,y);c.globalAlpha=al;c.fillStyle=n.weak?'#f2c09a':n.crit?'#ecd6a0':'#d4dde7';c.fillText(n.s,n.x,y);}
  c.lineJoin='miter';
  c.globalAlpha=1;
  if(run.flash>0.004){c.fillStyle='rgba(255,255,255,'+run.flash.toFixed(3)+')';c.fillRect(0,0,W,H);}
  if(run.dying>=0){c.fillStyle='rgba(0,0,0,'+(clamp(1-run.dying/CONFIG.LANTERN.deathFade,0,1)*0.88).toFixed(3)+')';c.fillRect(0,0,W,H);}
  if(run.ending>=0){const wa=clamp((run.ending-1.6)/1.8,0,1)*0.92;if(wa>0){c.fillStyle='rgba(244,251,255,'+wa.toFixed(3)+')';c.fillRect(0,0,W,H);}}
}
