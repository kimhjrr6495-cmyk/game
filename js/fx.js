'use strict';
/* ABYSS LANTERN — 이펙트 헬퍼 */
/* ============ 6. 이펙트 헬퍼 ============ */
function ring(x,y,r0,r1,dur,col,w,o){if(run.rings.length>=CONFIG.CAP.rings)return;run.rings.push({x:x,y:y,r0:r0,r1:r1,t:-(o&&o.delay||0),dur:dur,col:col,w:w||1.5,a:o&&o.a||0.9,dash:o&&o.dash||null,dead:false});}
function part(x,y,vx,vy,life,col,size,drag,gy,k){const P=run.parts;if(P.length>=CONFIG.CAP.particles)return;P.push({x:x,y:y,vx:vx,vy:vy,t:life,max:life,col:col,size:size||2,drag:drag===undefined?3:drag,gy:gy||0,k:k||0,rot:Math.random()*TAU,vr:(Math.random()-0.5)*8,dead:false});}
function burst(x,y,col,n,spd,life,size,gy){n=Math.ceil(n*S.pmul);for(let i=0;i<n;i++){const a=rnd(TAU),s=spd*rnd(0.35,1);part(x,y,Math.cos(a)*s,Math.sin(a)*s,life*rnd(0.6,1),col,size,3,gy);}}
function shake(v){run.trauma=Math.min(1,run.trauma+v*(1+0.4*(run.j||0)));}
function flash(a,max){run.flash=Math.min(max||CONFIG.FLASH.max,Math.max(run.flash,a));}
function banner(t,s,dur){const el=$('banner');if(run)el.style.setProperty('--bc',MAP().col);$('bnT').textContent=ko(t);$('bnS').textContent=s||'';el.style.setProperty('--bd',(dur||2)+'s');el.classList.remove('show');void el.offsetWidth;el.classList.add('show');}
function dmgNum(x,y,v,crit,weak){if(!(v>0))return;const n=run.nums,big=crit||weak;
  const o={x:x+rnd(-6,6),y:y,s:v<10?String(Math.round(v*10)/10):v>=1000?fmt(v):String(Math.round(v)),t:0,crit:!!big,weak:!!weak,dead:false};
  if(n.length>=CONFIG.CAP.nums){if(!big)return;for(let i=0;i<n.length;i++)if(!n[i].crit){n[i]=o;return;}return;}
  n.push(o);}

/* ============ 6b. 이펙트 확장 — 섬광, 잔광, 번개 모양, 맵별 죽음 효과, 생물 꼬리 입자 ============ */
/* 입자 종류: 0 네모 · 1 잔상선 · 2 반짝임 · 3 잎/깃털 · 4 거품 · 5 부드러운 빛 */
function sparks(x,y,col,n,spd,life,size){n=Math.ceil(n*S.pmul);for(let i=0;i<n;i++){const a=rnd(TAU),s=spd*rnd(0.45,1);part(x,y,Math.cos(a)*s,Math.sin(a)*s,life*rnd(0.6,1),col,size||1.6,4,0,1);}}
function embers(x,y,col,n,r,life){n=Math.ceil(n*S.pmul);for(let i=0;i<n;i++)part(x+rnd(-r,r),y+rnd(-r,r),rnd(-18,18),rnd(-55,-15),(life||1)*rnd(0.7,1.3),col,rnd(1.6,3),0.9,-12,5);}
function glowFx(x,y,r,col,dur,a){const g=run.glows;if(g.length>=70)return;g.push({x:x,y:y,r:r,col:col,t:0,dur:dur,a:a===undefined?1:a,dead:false});}
function markFx(x,y,r,dur,col){const m=run.marks;if(m.length>=40)m.shift();m.push({x:x,y:y,r:r,t:0,dur:dur||2,col:col||'#ffb070',dead:false});}
/* 번개: 0.04초마다 모양을 다시 만들어 지직거리게, 가지 1–2개 */
function genBolt(b){const dx=b.x2-b.x1,dy=b.y2-b.y1,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,seg=Math.max(6,Math.min(48,Math.round(l/36))),amp=Math.min(13,4+l*0.05),pts=[b.x1,b.y1];
  for(let k=1;k<seg;k++){const j=rnd(-amp,amp)*Math.sin(Math.PI*k/seg)*1.3;pts.push(b.x1+dx*k/seg+nx*j,b.y1+dy*k/seg+ny*j);}pts.push(b.x2,b.y2);b.pts=pts;b.br=[];
  const nb=l>90?(Math.random()<0.5?2:1):(Math.random()<0.35?1:0);
  for(let q=0;q<nb;q++){const i=rint(1,seg-2)*2;let px=pts[i],py=pts[i+1];const an=Math.atan2(dy,dx)+(Math.random()<0.5?-1:1)*rnd(0.4,0.9),L=l*rnd(0.15,0.3),n=3,br=[px,py];
    for(let k=1;k<=n;k++){px+=Math.cos(an+rnd(-0.5,0.5))*L/n;py+=Math.sin(an+rnd(-0.5,0.5))*L/n;br.push(px,py);}b.br.push(br);}}
function strokePts(c,p){c.beginPath();c.moveTo(p[0],p[1]);for(let k=2;k<p.length;k+=2)c.lineTo(p[k],p[k+1]);c.stroke();}
/* 맵마다 다른 죽음 효과: 심연 거품 · 지상 잎 · 하늘 깃털 · 달 먼지 · 우주 별빛 */
function deathFx(c){if(S.pmul<0.55)return;const id=MAP().id,x=c.x,y=c.y,r=c.r;
  if(id==='abyss'){if(Math.random()<0.6)for(let k=0;k<rint(1,3);k++)part(x+rnd(-r,r),y+rnd(-r,r),rnd(-12,12),rnd(-90,-40),rnd(0.8,1.4),'#cfe8ff',rnd(1.6,3.2),1.2,-30,4);}
  else if(id==='surface'){for(let k=0;k<rint(2,3);k++){const a=rnd(TAU),s=rnd(40,110);part(x,y,Math.cos(a)*s,Math.sin(a)*s-30,rnd(0.9,1.5),pick(['#9dffb0','#e4ff8a','#ffc8e8',c.color]),rnd(2.6,4),2.2,45,3);}}
  else if(id==='sky'){for(let k=0;k<rint(1,3);k++){const a=rnd(TAU),s=rnd(30,90);part(x,y,Math.cos(a)*s,Math.sin(a)*s-20,rnd(1,1.7),pick(['#ffffff','#e8f0ff',c.color]),rnd(3,4.5),2,22,3);}}
  else if(id==='moon'){ring(x,y,r*0.4,r*2.6,0.55,'#dfe6ff',1,{a:0.3});for(let k=0;k<2;k++)part(x+rnd(-r,r),y+rnd(-r,r),rnd(-20,20),rnd(-20,5),rnd(0.8,1.3),'#dfe6ff',rnd(2,3.5),1.5,0,5);}
  else{for(let k=0;k<rint(2,3);k++){const a=rnd(TAU),s=rnd(30,140);part(x,y,Math.cos(a)*s,Math.sin(a)*s,rnd(0.4,0.8),pick(['#ffffff','#ffe8c8',c.color]),rnd(2,3.4),3,0,2);}}}
/* 생물 꼬리 입자 — 화면 안에서만, 성능이 낮으면 꺼진다 */
function trailFx(c){if(S.pmul<0.7||!onScreen(c)||c.age<c.fade)return;const d=c.dr,r=Math.random();
  switch(d){
    case'wisp':if(r<0.25)part(c.x+rnd(-c.r*0.6,c.r*0.6),c.y-c.r,rnd(-8,8),rnd(-45,-20),rnd(0.4,0.8),c.color,rnd(1.5,2.6),1,-20,5);break;
    case'lantern':if(r<0.12)part(c.x+rnd(-c.r*0.4,c.r*0.4),c.y+c.r,rnd(-6,6),rnd(10,30),rnd(0.6,1),'#ffb070',rnd(1.2,2),1,10,5);break;
    case'comet':if(r<0.55)part(c.x+rnd(-3,3),c.y+rnd(-3,3),-c.vx*0.2+rnd(-15,15),-c.vy*0.2+rnd(-15,15),rnd(0.3,0.6),pick([c.color,'#ffffff']),rnd(1.2,2.2),2,0,c.type==='prismj'?2:5);break;
    case'meteor':if(c.st===2&&r<0.6)part(c.x,c.y,-c.vx*0.15+rnd(-20,20),-c.vy*0.15+rnd(-20,20),rnd(0.25,0.5),pick(['#ffb070','#ffe9c8']),rnd(1.4,2.4),3,0,5);break;
    case'fox':case'probe':case'bird':if(c.st===2&&r<0.4)part(c.x,c.y,-c.vx*0.1,-c.vy*0.1,0.3,c.color,1.6,4,0,1);break;
    case'dragon':if(r<0.2)part(c.x,c.y,-c.vx*0.4,-c.vy*0.4,0.35,'#e8f8ff',1.2,2,0,1);break;
    case'moth':if(r<0.08)part(c.x+rnd(-c.r,c.r),c.y+rnd(-c.r,c.r),rnd(-10,10),rnd(5,25),rnd(0.6,1.1),c.type==='prismj'?pick(HUES):c.color,1.3,1.2,8,5);break;
    case'mushroom':if(r<0.04)part(c.x+rnd(-c.r,c.r),c.y-c.r*0.6,rnd(-8,8),rnd(-30,-12),rnd(1,1.6),c.color,1.4,0.8,-8,5);break;
    case'proto':case'spark':if(r<0.1)part(c.x+rnd(-c.r,c.r),c.y+rnd(-c.r,c.r),rnd(-20,20),rnd(-20,20),0.3,c.color,1.4,3,0,2);break;
    case'star4':if(r<0.015)part(c.x,c.y,0,0,0.35,'#ffffff',2.4,0,0,2);break;
    case'mote':if(r<0.02&&MAP().id==='surface')part(c.x,c.y,rnd(-6,6),rnd(-14,-4),0.6,c.color,1.2,1,0,5);break;
    default:if(!d&&(c.type==='jelly'||c.type==='phantom')&&r<0.03)part(c.x+rnd(-c.r*0.5,c.r*0.5),c.y+c.r*0.6,rnd(-4,4),rnd(8,22),rnd(0.8,1.3),c.color,1.3,1,6,5);}}
/* 구역별 배경 요소의 투명도 — 구역이 바뀌면 2.5초에 걸쳐 섞인다 */
function za(z){if(run.title)return z===0?1:0;if(run.endless)return z===3?1:0;const p=clamp(run.zoneT/2.5,0,1);return run.zone===z?p:(run.prevZone===z&&run.prevZone!==run.zone?1-p:0);}
function hashf(i,s){const v=Math.sin(i*127.1+s*311.7)*43758.5453;return v-Math.floor(v);}
/* 심연 구역 요소: 먼 해파리 그림자 · 해저 열수구 · 해구 절벽 */
function abyssZones(){const c=ctx,t=run.clock,a1=za(1),a2=za(2),a3=za(3);c.globalCompositeOperation='lighter';
  if(a1>0.01)for(let i=0;i<6;i++){const x=hashf(i,1)*W,y=H*(1.15-((t*0.012+hashf(i,2))%1.3)),R=40+hashf(i,3)*70,p=0.5+0.5*Math.sin(t*0.8+i*2);dg('#7a6aff',x,y,R*1.6,0.12*a1*p);dg('#c8b8ff',x,y-R*0.2,R*0.5,0.1*a1*p);c.globalAlpha=0.12*a1*p;c.strokeStyle='#c8b8ff';c.lineWidth=1;c.beginPath();for(let k=0;k<4;k++){const x0=x-R*0.4+k*R*0.27;c.moveTo(x0,y);c.quadraticCurveTo(x0+Math.sin(t+k)*8,y+R*0.6,x0+Math.sin(t*0.7+k)*12,y+R*1.2);}c.stroke();}
  if(a2>0.01){const g=c.createLinearGradient(0,H*0.7,0,H);g.addColorStop(0,'rgba(40,200,190,0)');g.addColorStop(1,'rgba(40,200,190,'+(0.2*a2).toFixed(3)+')');c.globalAlpha=1;c.fillStyle=g;c.fillRect(0,H*0.7,W,H*0.3);
    for(let i=0;i<5;i++){const x=W*(0.1+i*0.2)+hashf(i,5)*60,h=H*(0.07+0.07*hashf(i,6)),top=H-h;c.globalCompositeOperation='source-over';c.globalAlpha=0.9*a2;c.fillStyle='#04070a';c.beginPath();c.moveTo(x-22,H);c.lineTo(x-7,top);c.lineTo(x+7,top);c.lineTo(x+22,H);c.closePath();c.fill();
      c.globalCompositeOperation='lighter';dg('#ff9d5c',x,top,34,0.45*a2*(0.7+0.3*Math.sin(t*2+i)));dg('#ffe0b0',x,top,8,0.7*a2);for(let k=0;k<4;k++){const yy=top-((t*45+k*55+i*31)%260);dg('#ffd0a0',x+Math.sin(t*2+k+i)*10,yy,3.5,0.5*a2*Math.max(0,1-(top-yy)/260));}}}
  if(a3>0.01){c.globalCompositeOperation='lighter';dg('#2a5a9a',W/2,H*0.5,W*0.45,0.2*a3);c.globalCompositeOperation='source-over';for(const s of[-1,1]){c.globalAlpha=0.95*a3;c.fillStyle='#010205';c.beginPath();const x0=s<0?0:W;c.moveTo(x0,0);for(let k=0;k<=12;k++){const y=H*k/12,w=W*(0.06+0.05*hashf(k,s+7)+0.03*Math.sin(k*1.7));c.lineTo(s<0?w:W-w,y);}c.lineTo(x0,H);c.closePath();c.fill();c.globalCompositeOperation='lighter';c.globalAlpha=0.3*a3;c.strokeStyle='#4a8ab8';c.lineWidth=1.5;c.stroke();c.globalCompositeOperation='source-over';}
    c.globalCompositeOperation='lighter';for(let i=0;i<30;i++){const s=i%2?1:-1,y=H*hashf(i,8),w=W*(0.03+0.06*hashf(i,9)),x=s<0?w:W-w;dg(pick2(i,['#5ef2ff','#7dffb0','#c8b8ff']),x,y,7+7*hashf(i,4),0.75*a3*(0.45+0.55*Math.sin(t*1.5+i)));}}
  c.globalCompositeOperation='source-over';}
function pick2(i,a){return a[i%a.length];}
/* 다른 맵 구역 요소 */
function sceneZones(id){const c=ctx,t=run.clock;
  if(id==='surface'){const a0=za(0),a2=za(2),a3=za(3);
    if(a0>0.01){c.globalCompositeOperation='source-over';c.globalAlpha=0.75*a0;const g=c.createLinearGradient(0,H*0.82,0,H);g.addColorStop(0,'#0a1c26');g.addColorStop(1,'#03080c');c.fillStyle=g;c.fillRect(0,H*0.82,W,H*0.18);
      c.globalCompositeOperation='lighter';c.strokeStyle='#d8fff0';c.lineWidth=1;for(let i=0;i<14;i++){const y=H*(0.84+i*0.011),w=(20+i*9)*(0.7+0.3*Math.sin(t*1.3+i)),x=W*0.18+Math.sin(t*0.8+i*1.9)*6;c.globalAlpha=0.28*a0*(1-i/16);c.beginPath();c.moveTo(x-w,y);c.lineTo(x+w,y);c.stroke();}
      c.strokeStyle='#8fd8c8';for(let i=0;i<6;i++){const y=H*(0.86+i*0.025),off=(t*20+i*80)%W;c.globalAlpha=0.08*a0;c.beginPath();c.moveTo(off-120,y);c.lineTo(off,y);c.stroke();}}
    if(a2>0.01){c.globalCompositeOperation='source-over';c.fillStyle='#07060e';for(let i=0;i<4;i++){const x=W*(0.12+i*0.26),h=H*(0.28+0.12*hashf(i,3)),w=26+hashf(i,4)*14,top=H*0.9-h;c.globalAlpha=0.85*a2;c.fillRect(x-w/2,top,w,h);c.fillRect(x-w*0.8,top-8,w*1.6,10);
        if(i%2===0&&i<3){c.beginPath();c.lineWidth=14;c.strokeStyle='#07060e';c.arc(x+W*0.13,top+4,W*0.13,Math.PI,TAU);c.stroke();}
        c.globalCompositeOperation='lighter';for(let k=0;k<3;k++)dg('#c8a8ff',x,top+h*(0.25+k*0.22),6,0.55*a2*(0.5+0.5*Math.sin(t*2+i+k)));c.globalCompositeOperation='source-over';}}
    if(a3>0.01){c.globalCompositeOperation='source-over';c.globalAlpha=0.62*a3;c.fillStyle='#020804';const tw=W*0.11,bx=W*0.5;c.beginPath();c.moveTo(bx-tw*1.4,H);c.quadraticCurveTo(bx-tw*0.5,H*0.6,bx-tw*0.45,0);c.lineTo(bx+tw*0.45,0);c.quadraticCurveTo(bx+tw*0.5,H*0.6,bx+tw*1.4,H);c.closePath();c.fill();
      c.globalCompositeOperation='lighter';c.strokeStyle='#ffe9a8';c.lineWidth=1.2;for(let k=0;k<5;k++){c.globalAlpha=(0.1+0.08*Math.sin(t*1.2+k))*a3;c.beginPath();const x0=bx-tw*0.35+k*tw*0.18;c.moveTo(x0,0);c.quadraticCurveTo(x0+Math.sin(k*2)*30,H*0.5,x0+(k-2)*tw*0.3,H);c.stroke();}
      for(let i=0;i<16;i++){const x=(hashf(i,1)*W+t*(12+hashf(i,2)*18))%(W+40)-20,y=(hashf(i,3)*H+t*(30+hashf(i,4)*25))%(H+40)-20,rot=t*(1+hashf(i,5)*2)+i;c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha=0.55*a3;c.fillStyle=i%3?'#ffd98a':'#fff3c4';c.beginPath();c.ellipse(0,0,4,1.8,0,0,TAU);c.fill();c.restore();}}
    c.globalCompositeOperation='source-over';}
  else if(id==='sky'){const a0=za(0),a1=wxA('storm'),a3=za(3);
    if(a0>0.01){c.globalCompositeOperation='source-over';for(let i=0;i<14;i++){const x=((hashf(i,1)*1.3-t*0.006)%1.3+1.3)%1.3*W-W*0.15,y=H*(0.9+0.06*hashf(i,2)),R=H*(0.1+0.06*hashf(i,3));const cg=c.createLinearGradient(0,y-R,0,y);cg.addColorStop(0,'#2a3b6a');cg.addColorStop(1,'#0e1736');c.globalAlpha=0.65*a0;c.fillStyle=cg;c.beginPath();c.arc(x,y,R,Math.PI,TAU);c.fill();c.globalAlpha=0.18*a0;c.strokeStyle='#c8d8ff';c.lineWidth=1.5;c.beginPath();c.arc(x,y,R,Math.PI*1.1,Math.PI*1.6);c.stroke();}}
    if(a1>0.01){c.globalCompositeOperation='lighter';c.strokeStyle='#9fb4e8';c.lineWidth=1;c.globalAlpha=0.22*a1;c.beginPath();for(let i=0;i<70;i++){const x=((hashf(i,1)*W-t*160)%W+W)%W,y=((hashf(i,2)*H+t*620)%H);c.moveTo(x,y);c.lineTo(x-5,y+16);}c.stroke();
      const lb=S.bgBolt;if(S.state==='PLAYING'&&(!lb||t>lb.t+0.25)&&Math.random()<0.003*a1){S.bgBolt={t:t,x:rnd(W*0.1,W*0.9),pts:null};run.flash=Math.max(run.flash,0.03);rumble(0.08);}
      if(lb&&t-lb.t<0.25){if(!lb.pts){lb.pts=[lb.x,0];let x=lb.x;for(let k=1;k<=10;k++){x+=rnd(-30,30);lb.pts.push(x,H*0.06*k);}}c.globalAlpha=(1-(t-lb.t)/0.25)*0.5*a1;c.strokeStyle='#e8f0ff';c.lineWidth=2;strokePts(c,lb.pts);}}
    if(a3>0.01){c.globalCompositeOperation='lighter';const R=W*1.6,cy=H+R-H*0.12;const g=c.createRadialGradient(W/2,cy,R*0.985,W/2,cy,R*1.03);g.addColorStop(0,'rgba(80,160,255,0)');g.addColorStop(0.45,'rgba(120,190,255,'+(0.35*a3).toFixed(3)+')');g.addColorStop(1,'rgba(80,160,255,0)');c.globalAlpha=1;c.fillStyle=g;c.fillRect(0,H*0.75,W,H*0.25);
      c.globalCompositeOperation='source-over';c.globalAlpha=0.9*a3;c.fillStyle='#04081a';c.beginPath();c.arc(W/2,cy,R,0,TAU);c.fill();stars(c,140,0.5*a3);}
    c.globalCompositeOperation='source-over';}
  else if(id==='moon'){const a1=za(1),a2=za(2),a3=za(3);
    if(a1>0.01){c.globalCompositeOperation='source-over';c.globalAlpha=0.9*a1;c.fillStyle='#0b0c14';for(let i=0;i<3;i++){const x=W*(0.15+i*0.36),w=W*0.22,y=H*0.9;c.beginPath();c.ellipse(x,y,w,H*0.07,0,Math.PI,TAU);c.fill();c.globalAlpha=0.35*a1;c.strokeStyle='#8a90a8';c.lineWidth=1.2;c.beginPath();c.ellipse(x,y,w,H*0.07,0,Math.PI*1.05,Math.PI*1.5);c.stroke();c.globalAlpha=0.9*a1;}}
    if(a2>0.01){for(const top of[0,1])for(let i=0;i<7;i++){const x=W*(0.06+i*0.15)+hashf(i,top+3)*40,h=H*(0.06+0.08*hashf(i,top+5)),y0=top?0:H;c.globalCompositeOperation='source-over';c.globalAlpha=0.85*a2;c.fillStyle='#0a0c1c';
        for(let k=-1;k<=1;k++){const hh=h*(k?0.65:1),xx=x+k*12;c.beginPath();c.moveTo(xx-8,y0);c.lineTo(xx+k*6,top?y0+hh:y0-hh);c.lineTo(xx+8,y0);c.closePath();c.fill();
          c.globalCompositeOperation='lighter';c.globalAlpha=0.3*a2*(0.6+0.4*Math.sin(t*1.6+i+k));c.strokeStyle='#a8c8ff';c.lineWidth=1;c.stroke();c.globalCompositeOperation='source-over';c.globalAlpha=0.85*a2;}
        c.globalCompositeOperation='lighter';dg('#8fb8ff',x,top?y0+h*0.5:y0-h*0.5,h*0.6,0.12*a2);}}
    if(a3>0.01){c.globalCompositeOperation='lighter';const sx=W*0.78,sy=H*0.18,sr=Math.min(W,H)*0.06;dg('#ffffff',sx,sy,sr*4,0.18*a3);c.strokeStyle='#ffffff';c.lineWidth=1;for(let k=0;k<24;k++){const an=k*TAU/24+t*0.02,L=sr*(1.3+0.5*hashf(k,2)+0.2*Math.sin(t+k));c.globalAlpha=0.35*a3;c.beginPath();c.moveTo(sx+Math.cos(an)*sr,sy+Math.sin(an)*sr);c.lineTo(sx+Math.cos(an)*L,sy+Math.sin(an)*L);c.stroke();}
      c.globalCompositeOperation='source-over';c.globalAlpha=a3;c.fillStyle='#000000';c.beginPath();c.arc(sx,sy,sr,0,TAU);c.fill();c.globalCompositeOperation='lighter';c.globalAlpha=0.8*a3;c.strokeStyle='#fff8f0';c.lineWidth=1.5;c.beginPath();c.arc(sx,sy,sr,0,TAU);c.stroke();}
    c.globalCompositeOperation='source-over';}
  else if(id==='space'){const a1=za(1),a2=za(2),a3=za(3);
    if(a1>0.01){for(let i=0;i<9;i++){const sc=0.5+hashf(i,1),x=((hashf(i,2)*1.4-t*0.01*sc)%1.4+1.4)%1.4*W-W*0.2,y=H*hashf(i,3),R=12+30*hashf(i,4)*sc;c.globalCompositeOperation='source-over';c.globalAlpha=0.85*a1;c.fillStyle='#08080c';c.beginPath();
        for(let k=0;k<8;k++){const an=k*TAU/8+t*0.05*sc,rr=R*(0.75+0.3*hashf(i*8+k,6));if(k)c.lineTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr);else c.moveTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr);}c.closePath();c.fill();c.globalAlpha=0.3*a1;c.strokeStyle='#8a7a6a';c.lineWidth=1;c.stroke();}}
    if(a2>0.01){c.globalCompositeOperation='lighter';dg('#ffe0b8',W*0.5,H*0.42,Math.min(W,H)*0.55,0.22*a2);dg('#ffffff',W*0.5,H*0.42,Math.min(W,H)*0.12,0.35*a2);for(let i=0;i<80;i++){const an=hashf(i,1)*TAU,d=Math.pow(hashf(i,2),2)*Math.min(W,H)*0.5;dg(i%4?'#ffe8c8':'#ffffff',W*0.5+Math.cos(an)*d*1.5,H*0.42+Math.sin(an)*d*0.6,2.2,0.6*a2*(0.5+0.5*Math.sin(t*2+i)));}}
    if(a3>0.01){c.globalCompositeOperation='lighter';const nd=[];for(let i=0;i<12;i++)nd.push({x:W*(0.05+0.9*hashf(i,11)),y:H*(0.05+0.9*hashf(i,12))});
      c.strokeStyle='#8a9aff';c.lineWidth=1;for(let i=0;i<nd.length;i++)for(const k of[1,3]){const a=nd[i],b=nd[(i+k)%nd.length];c.globalAlpha=0.1*a3*(0.6+0.4*Math.sin(t*0.4+i+k));c.beginPath();c.moveTo(a.x,a.y);c.quadraticCurveTo((a.x+b.x)/2+Math.sin(i*2.3)*60,(a.y+b.y)/2+Math.cos(i*1.7)*60,b.x,b.y);c.stroke();}
      for(let i=0;i<nd.length;i++){dg('#b8c0ff',nd[i].x,nd[i].y,18,0.3*a3*(0.6+0.4*Math.sin(t*0.9+i)));dg('#ffffff',nd[i].x,nd[i].y,2.5,0.8*a3);}}
    c.globalCompositeOperation='source-over';}}
