'use strict';
/* ABYSS LANTERN — 보스 그림 */
/* 보스 장식: 가시 왕관, 지느러미, 장갑판, 위성 눈, 성가대 형상 */
function bossSpikes(cx,cy,rx,ry,a0,a1,n,len,fd,hue,t,sway){const c=ctx;
  for(let i=0;i<n;i++){const u=(i+0.5)/n,an=a0+(a1-a0)*u,mid=1-Math.abs(u-0.5)*2,L=len*(0.45+0.55*mid)*(1+0.07*Math.sin(t*1.3+i)),ex=Math.cos(an),ey=Math.sin(an),w=0.075;
    const tx=cx+ex*(rx+L)+Math.sin(t*0.9+i)*sway,ty=cy+ey*(ry+L),b1x=cx+Math.cos(an-w)*rx*0.96,b1y=cy+Math.sin(an-w)*ry*0.96,b2x=cx+Math.cos(an+w)*rx*0.96,b2y=cy+Math.sin(an+w)*ry*0.96;
    c.globalCompositeOperation='source-over';c.globalAlpha=fd;c.fillStyle='#03060f';c.beginPath();c.moveTo(b1x,b1y);c.quadraticCurveTo((b1x+tx)/2+ex*5,(b1y+ty)/2+ey*5,tx,ty);c.quadraticCurveTo((b2x+tx)/2,(b2y+ty)/2,b2x,b2y);c.closePath();c.fill();
    c.globalAlpha=0.55*fd;c.strokeStyle=hue;c.lineWidth=1.2;c.stroke();
    c.globalCompositeOperation='lighter';dg(hue,tx,ty,7,0.55*fd*(0.6+0.4*Math.sin(t*3+i)));}
  c.globalCompositeOperation='source-over';}
function levFin(b,sd,rx,ry,hue,t,fd){const c=ctx,fl=Math.sin(t*1.4+(sd>0?0:1.2))*0.16;
  c.save();c.translate(b.x+sd*rx*0.82,b.y+ry*0.12);c.scale(sd,1);c.rotate(fl);c.globalCompositeOperation='source-over';
  c.globalAlpha=0.94*fd;c.fillStyle='#04081a';c.beginPath();c.moveTo(0,-ry*0.38);c.quadraticCurveTo(rx*0.6,-ry*0.72,rx*1.02,-ry*0.1);c.quadraticCurveTo(rx*0.62,ry*0.05,rx*0.8,ry*0.5);c.quadraticCurveTo(rx*0.32,ry*0.36,0,ry*0.32);c.closePath();c.fill();
  c.globalAlpha=0.55*fd;c.strokeStyle=hue;c.lineWidth=1.3;c.stroke();
  c.globalAlpha=0.28*fd;c.lineWidth=1;c.beginPath();for(let k=0;k<5;k++){c.moveTo(rx*0.02,-ry*0.22+k*ry*0.12);c.lineTo(rx*(0.62+k*0.04),-ry*0.36+k*ry*0.19);}c.stroke();
  c.globalCompositeOperation='lighter';for(let k=0;k<4;k++)dg(hue,rx*(0.3+k*0.17),-ry*(0.15-k*0.08),5,0.5*fd*(0.5+0.5*Math.sin(t*2.4+k)));c.restore();c.globalCompositeOperation='source-over';}
function levFront(b,rx,ry,hue,t,fd,ey){const c=ctx;c.globalCompositeOperation='lighter';c.strokeStyle=hue;c.lineWidth=1.2;
  for(let k=0;k<3;k++){const f=0.58+0.14*k;c.globalAlpha=(0.22+0.08*Math.sin(t*1.1+k))*fd;c.setLineDash([22-k*4,9]);c.lineDashOffset=t*(k%2?6:-6);c.beginPath();c.ellipse(b.x,b.y,rx*f,ry*f,0,Math.PI*1.08,Math.PI*1.92);c.stroke();}c.setLineDash([]);
  const pulse=0.35+0.3*Math.sin(t*2.2);c.globalAlpha=pulse*fd;c.lineWidth=1;c.beginPath();
  for(let k=0;k<8;k++){const an=k*TAU/8+0.2;let px=b.x,py=ey;c.moveTo(px,py);for(let q=1;q<=4;q++){const d=ry*0.13*q;px=b.x+Math.cos(an)*d*1.5+Math.sin(t*3+k*q)*3;py=ey+Math.sin(an)*d;c.lineTo(px,py);}}c.stroke();c.globalCompositeOperation='source-over';}
function watcherSats(b,rx,ry,hue,t,fd){const c=ctx;
  for(let i=0;i<6;i++){const an=t*0.35+i*TAU/6,x=b.x+Math.cos(an)*(rx+78),y=b.y+Math.sin(an)*(ry+62),pa=Math.atan2(S.my-y,S.mx-x),R=12+2*Math.sin(t*2+i);
    c.globalCompositeOperation='source-over';c.globalAlpha=0.9*fd;c.fillStyle='#04030c';c.beginPath();c.ellipse(x,y,R*1.5,R,0,0,TAU);c.fill();c.strokeStyle=hue;c.lineWidth=1;c.globalAlpha=0.6*fd;c.stroke();
    c.globalCompositeOperation='lighter';dg(hue,x,y,R*2.2,0.35*fd);c.globalCompositeOperation='source-over';c.globalAlpha=fd;c.fillStyle=b.enr?COL.coral:COL.pale;c.beginPath();c.arc(x+Math.cos(pa)*R*0.45,y+Math.sin(pa)*R*0.3,R*0.32,0,TAU);c.fill();
    c.globalAlpha=0.25*fd;c.strokeStyle=hue;c.beginPath();c.moveTo(x,y);c.lineTo(b.x+Math.cos(an)*rx*0.95,b.y+Math.sin(an)*ry*0.95);c.stroke();}}
function choirRobe(x,y,h,hue,t,fd,i){const c=ctx,sw=Math.sin(t*1.6+i)*4;c.globalCompositeOperation='source-over';c.globalAlpha=0.88*fd;c.fillStyle='#050a18';
  c.beginPath();c.moveTo(x,y-h*0.55);c.quadraticCurveTo(x+h*0.2,y-h*0.55,x+h*0.2,y-h*0.32);c.lineTo(x+h*0.34+sw,y+h*0.45);
  for(let k=0;k<=4;k++)c.lineTo(x+h*0.34+sw-k*h*0.17,y+h*0.45+(k%2?6:0));c.lineTo(x-h*0.2,y-h*0.32);c.quadraticCurveTo(x-h*0.2,y-h*0.55,x,y-h*0.55);c.closePath();c.fill();
  c.globalAlpha=0.6*fd;c.strokeStyle=hue;c.lineWidth=1.1;c.stroke();c.globalCompositeOperation='lighter';dg(hue,x,y-h*0.36,h*0.22,0.7*fd*(0.6+0.4*Math.sin(t*3+i)));c.globalCompositeOperation='source-over';}
/* 새 맵의 최종 보스 그림 */
function drawGaze(b,both){const c=ctx,B=CONFIG.BOSS,fd=b.fade,L=Math.hypot(W,H);if(b.dead||b.t<B.rise)return;c.globalCompositeOperation='lighter';
  for(let q=0;q<(both?2:1);q++){const an=b.ga+q*Math.PI,ex=b.x+Math.cos(an)*L,ey=b.y+Math.sin(an)*L;c.strokeStyle=b.mech===3?'#d8a8ff':COL.coral;c.globalAlpha=0.22*fd;c.lineWidth=B.gazeW*2;c.beginPath();c.moveTo(b.x,b.y);c.lineTo(ex,ey);c.stroke();
    c.strokeStyle=b.mech===3?'#ffffff':COL.coral;c.globalAlpha=0.9*fd;c.lineWidth=1.5;c.beginPath();c.moveTo(b.x,b.y);c.lineTo(ex,ey);c.stroke();}
  c.globalCompositeOperation='source-over';}
/* 세계수의 군주: 뿌리가 솟는 물기 패턴 + 여우 소환 */
function drawGrove(b){const c=ctx,B=CONFIG.BOSS,s=b.sc,rx=B.rx*s,ry=B.ry*s,fl=b.flash>0,t=b.t,fd=b.fade,hue=b.enr?COL.coral:'#a8ffb0';
  c.globalCompositeOperation='source-over';c.globalAlpha=0.85*fd;c.drawImage(glow(DARK),b.x-rx*2.2,b.y-ry*2.2,rx*4.4,ry*4.4);
  c.strokeStyle='#0a1a0c';c.lineCap='round';for(let k=0;k<7;k++){const u=(k+0.5)/7,x0=b.x-rx*0.6+rx*1.2*u;c.lineWidth=10-Math.abs(u-0.5)*10;c.globalAlpha=fd;c.beginPath();c.moveTo(x0,b.y+ry*0.6);c.quadraticCurveTo(x0+(u-0.5)*rx*0.9,b.y+ry*1.2,x0+(u-0.5)*rx*1.6+Math.sin(t+k)*6,b.y+ry*1.9);c.stroke();}
  c.lineCap='butt';c.globalCompositeOperation='lighter';c.strokeStyle=hue;c.lineWidth=1;for(let k=0;k<7;k++){const u=(k+0.5)/7,x0=b.x-rx*0.6+rx*1.2*u;c.globalAlpha=(0.18+0.12*Math.sin(t*1.5+k))*fd;c.beginPath();c.moveTo(x0,b.y+ry*0.6);c.quadraticCurveTo(x0+(u-0.5)*rx*0.9,b.y+ry*1.2,x0+(u-0.5)*rx*1.6+Math.sin(t+k)*6,b.y+ry*1.9);c.stroke();}
  bossSpikes(b.x,b.y-ry*0.15,rx*0.9,ry*0.9,Math.PI+0.25,TAU-0.25,9,95,fd,hue,t,8);
  c.globalCompositeOperation='source-over';for(let k=0;k<14;k++){const an=Math.PI+0.1+k*(Math.PI-0.2)/13,rr=ry*(0.85+0.12*Math.sin(k*2.3)),x=b.x+Math.cos(an)*rx*1.02,y=b.y-ry*0.1+Math.sin(an)*rr,R=ry*(0.32+0.08*Math.sin(k*1.7))*(1+0.03*Math.sin(t*1.2+k));
    c.globalAlpha=0.96*fd;c.fillStyle=fl?'#2a4a30':'#051208';c.beginPath();c.arc(x,y,R,0,TAU);c.fill();c.globalAlpha=0.35*fd;c.strokeStyle=hue;c.lineWidth=1;c.stroke();}
  const g=c.createLinearGradient(b.x-rx*0.5,0,b.x+rx*0.5,0);g.addColorStop(0,'#030805');g.addColorStop(0.5,fl?'#2a3a2a':'#0c1a10');g.addColorStop(1,'#030805');c.globalAlpha=fd;c.fillStyle=g;
  c.beginPath();c.moveTo(b.x-rx*0.42,b.y-ry*0.3);c.quadraticCurveTo(b.x-rx*0.3,b.y+ry*0.3,b.x-rx*0.62,b.y+ry*0.75);c.lineTo(b.x+rx*0.62,b.y+ry*0.75);c.quadraticCurveTo(b.x+rx*0.3,b.y+ry*0.3,b.x+rx*0.42,b.y-ry*0.3);c.closePath();c.fill();
  c.globalCompositeOperation='lighter';c.strokeStyle=hue;c.lineWidth=1;for(let k=0;k<5;k++){c.globalAlpha=0.22*fd;c.beginPath();const x0=b.x-rx*0.3+k*rx*0.15;c.moveTo(x0,b.y-ry*0.25);c.quadraticCurveTo(x0+Math.sin(k)*10,b.y+ry*0.3,x0+(k-2)*rx*0.06,b.y+ry*0.72);c.stroke();}
  const ey=b.y+ry*0.12,eh=ry*0.32*(b.hp<=b.maxHp*0.5?1.25:1),ec=b.enr?COL.coral:'#d8ffb8';dg(ec,b.x,ey,ry*0.7,0.35*fd);c.globalAlpha=0.9*fd;c.fillStyle=ec;c.beginPath();c.moveTo(b.x,ey-eh);c.quadraticCurveTo(b.x+eh*0.55,ey,b.x,ey+eh);c.quadraticCurveTo(b.x-eh*0.55,ey,b.x,ey-eh);c.fill();
  c.globalAlpha=0.6*fd;c.strokeStyle=ec;c.lineWidth=1;for(let k=0;k<8;k++){const an=t*0.4+k*TAU/8,rr=ry*0.42;c.beginPath();c.arc(b.x+Math.cos(an)*rr*0.8,ey+Math.sin(an)*rr,2.5,0,TAU);c.stroke();}
  for(let k=0;k<16;k++){const an=k*2.4+t*0.2,x=b.x+Math.cos(an)*rx*(0.4+0.5*((k*37)%10)/10),y=b.y-ry*0.55+Math.sin(an)*ry*0.45;dg(k%3?hue:'#ffe9a8',x,y,5+2*Math.sin(t*3+k),0.7*fd);}
  c.globalAlpha=0.5*fd;c.strokeStyle=COL.pale;c.beginPath();c.moveTo(b.x,b.y-ry*1.05);c.quadraticCurveTo(b.x+(b.lure.x-b.x)*0.1,b.lure.y+24,b.lure.x,b.lure.y);c.stroke();
  c.globalCompositeOperation='source-over';drawLure(b.lure,t,fd);}
/* 하늘고래: 노래 파동(틈으로 빠져나가기) + 신기루 소환, 약점은 등의 별자리를 옮겨 다닌다 */
function drawWhale(b){const c=ctx,B=CONFIG.BOSS,s=b.sc,rx=B.rx*s*1.35,ry=B.ry*s*0.78,fl=b.flash>0,t=b.t,fd=b.fade,hue=b.enr?COL.coral:'#a8d8ff',bob=Math.sin(t*0.9)*6,x=b.x,y=b.y+bob,pts=[];for(let i=0;i<5;i++)pts.push(choirPt(b,i));
  c.globalCompositeOperation='source-over';c.globalAlpha=0.85*fd;c.drawImage(glow(DARK),x-rx*1.8,y-ry*2.2,rx*3.6,ry*4.4);
  const tail=Math.sin(t*1.3)*ry*0.35;c.globalAlpha=fd;c.fillStyle=fl?'#2a3a5a':'#050b1c';c.beginPath();c.moveTo(x+rx*1.05,y-ry*0.05);c.quadraticCurveTo(x+rx*0.85,y-ry*0.95,x+rx*0.1,y-ry*0.9);c.quadraticCurveTo(x-rx*0.7,y-ry*0.75,x-rx*1.05,y-ry*0.1+tail*0.4);
  c.quadraticCurveTo(x-rx*1.25,y+tail*0.6-ry*0.25,x-rx*1.55,y+tail-ry*0.55);c.quadraticCurveTo(x-rx*1.4,y+tail,x-rx*1.6,y+tail+ry*0.4);c.quadraticCurveTo(x-rx*1.2,y+tail*0.5+ry*0.1,x-rx*1.0,y+ry*0.25+tail*0.3);
  c.quadraticCurveTo(x-rx*0.4,y+ry*0.9,x+rx*0.4,y+ry*0.75);c.quadraticCurveTo(x+rx*1.0,y+ry*0.6,x+rx*1.05,y-ry*0.05);c.fill();
  c.globalCompositeOperation='lighter';c.strokeStyle=hue;c.lineWidth=1.3;c.globalAlpha=(0.45+0.15*Math.sin(t*1.1))*fd;c.shadowColor=hue;c.shadowBlur=16;c.stroke();c.shadowBlur=0;
  c.globalAlpha=0.25*fd;c.lineWidth=1;c.beginPath();for(let k=0;k<6;k++){const yy=y+ry*(0.3+k*0.08);c.moveTo(x-rx*0.3+k*8,yy);c.quadraticCurveTo(x+rx*0.3,yy+ry*0.1,x+rx*0.85-k*rx*0.05,yy-ry*0.15-k*2);}c.stroke();
  c.globalAlpha=0.5*fd;c.beginPath();c.moveTo(x+rx*0.15,y+ry*0.55);c.quadraticCurveTo(x+rx*0.05,y+ry*1.3+Math.sin(t*1.6)*8,x-rx*0.35,y+ry*1.35);c.quadraticCurveTo(x-rx*0.1,y+ry*0.9,x-rx*0.15,y+ry*0.6);c.stroke();
  c.globalAlpha=0.3*fd;c.beginPath();for(let i=0;i<5;i++){const p=pts[i],q=pts[(i+1)%5];c.moveTo(p.x,p.y+bob);c.lineTo(q.x,q.y+bob);}c.stroke();
  for(let i=0;i<5;i++){const p=pts[i];dg(hue,p.x,p.y+bob,18+5*Math.sin(t*2+i),0.6*fd);dg(COL.white,p.x,p.y+bob,4,0.9*fd);}
  dg(b.enr?COL.coral:COL.pale,x+rx*0.72,y-ry*0.2,ry*0.22,0.9*fd);
  for(let k=1;k<=3;k++){c.globalAlpha=0.1*fd;c.beginPath();c.ellipse(x,y,rx*0.5*k+((t*30)%(rx*0.5)),ry*0.5*k+((t*30)%(ry*0.5)),0,0,TAU);c.stroke();}
  c.globalCompositeOperation='source-over';drawLure(b.lure,t,fd);}
/* 만월의 눈: 회전하는 월광(시선) 광선, 궤도를 도는 작은 달이 약점 */
function drawFullMoon(b){const c=ctx,B=CONFIG.BOSS,s=b.sc,R=B.ry*s*1.05,fl=b.flash>0,t=b.t,fd=b.fade,hue=b.enr?COL.coral:'#e8ecff';
  if(!b.cr){b.cr=[];for(let k=0;k<11;k++)b.cr.push({a:rnd(TAU),d:rnd(0.15,0.85),r:rnd(0.06,0.16)});}
  c.globalCompositeOperation='source-over';c.globalAlpha=0.85*fd;c.drawImage(glow(DARK),b.x-R*2.4,b.y-R*2.4,R*4.8,R*4.8);
  drawGaze(b,b.hp<=b.maxHp*0.5);bossSpikes(b.x,b.y,R,R,t*0.05,t*0.05+TAU,30,40,fd,hue,t,2);
  c.globalCompositeOperation='lighter';dg(hue,b.x,b.y,R*1.9,0.22*fd);c.globalCompositeOperation='source-over';
  const g=c.createRadialGradient(b.x-R*0.3,b.y-R*0.3,R*0.1,b.x,b.y,R);g.addColorStop(0,fl?'#5a5e78':'#2a2d3c');g.addColorStop(1,fl?'#3a3e52':'#0c0d14');c.globalAlpha=fd;c.fillStyle=g;c.beginPath();c.arc(b.x,b.y,R,0,TAU);c.fill();
  c.strokeStyle=hue;c.lineWidth=1;for(const q of b.cr){c.globalAlpha=0.3*fd;c.beginPath();c.arc(b.x+Math.cos(q.a)*R*q.d,b.y+Math.sin(q.a)*R*q.d,R*q.r,0,TAU);c.stroke();}
  const sh=t*0.25;c.globalAlpha=0.6*fd;c.fillStyle='#020205';c.beginPath();c.arc(b.x,b.y,R,sh,sh+Math.PI);c.arc(b.x+Math.cos(sh+Math.PI/2)*R*0.35,b.y+Math.sin(sh+Math.PI/2)*R*0.35,R*0.94,sh+Math.PI,sh,true);c.fill();
  c.globalCompositeOperation='lighter';c.globalAlpha=(0.5+0.2*Math.sin(t*1.3))*fd;c.strokeStyle=hue;c.lineWidth=1.4;c.shadowColor=hue;c.shadowBlur=20;c.beginPath();c.arc(b.x,b.y,R,0,TAU);c.stroke();c.shadowBlur=0;
  const pa=Math.atan2(S.my-b.y,S.mx-b.x),px=b.x+Math.cos(pa)*R*0.12,py=b.y+Math.sin(pa)*R*0.12,ir=R*0.3;c.globalAlpha=0.45*fd;c.beginPath();for(let k=0;k<20;k++){const an=k*TAU/20+t*0.1;c.moveTo(px+Math.cos(an)*ir*0.5,py+Math.sin(an)*ir*0.5);c.lineTo(px+Math.cos(an)*ir,py+Math.sin(an)*ir);}c.stroke();
  c.globalCompositeOperation='source-over';c.globalAlpha=fd;c.fillStyle='#000000';c.beginPath();c.arc(px,py,ir*0.42,0,TAU);c.fill();c.fillStyle=b.enr?COL.coral:'#ffffff';c.beginPath();c.arc(px,py,2.5,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';c.globalAlpha=0.15*fd;c.setLineDash([4,8]);c.strokeStyle=COL.pale;c.beginPath();c.ellipse(b.x,b.y,B.rx+46,B.ry+46,0,0,TAU);c.stroke();c.setLineDash([]);c.globalCompositeOperation='source-over';
  drawLure(b.lure,t,fd);}
/* 별을 삼키는 자: 양쪽 제트(시선) + 중력파(틈) + 유성 소환 — 마지막 보스 */
function drawStarEater(b){const c=ctx,B=CONFIG.BOSS,s=b.sc,R=B.ry*s*0.62,fl=b.flash>0,t=b.t,fd=b.fade,hue=b.enr?COL.coral:'#d8a8ff';
  c.globalCompositeOperation='source-over';c.globalAlpha=0.9*fd;c.drawImage(glow(DARK),b.x-R*4,b.y-R*4,R*8,R*8);
  drawGaze(b,true);c.globalCompositeOperation='lighter';
  for(let k=0;k<5;k++){const f=1.35+k*0.32,cols=['#ffd08a','#ff9de2','#d8a8ff','#9fb8ff','#ffffff'];c.strokeStyle=cols[k];c.lineWidth=4-k*0.6;c.globalAlpha=(0.32-k*0.04)*fd;c.setLineDash([18+k*6,10+k*4]);c.lineDashOffset=-t*(60-k*8);c.beginPath();c.ellipse(b.x,b.y,R*f*1.6,R*f*0.42,-0.18,0,TAU);c.stroke();}c.setLineDash([]);
  dg('#ffb07a',b.x,b.y,R*2.6,0.28*fd);dg(hue,b.x,b.y,R*1.7,0.4*fd);
  c.globalCompositeOperation='source-over';c.globalAlpha=fd;c.fillStyle=fl?'#2a1838':'#000000';c.beginPath();c.arc(b.x,b.y,R,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';c.strokeStyle='#fff3e0';c.lineWidth=2;c.globalAlpha=(0.75+0.2*Math.sin(t*4))*fd;c.shadowColor='#ffd08a';c.shadowBlur=24;c.beginPath();c.arc(b.x,b.y,R*1.03,0,TAU);c.stroke();c.shadowBlur=0;
  c.strokeStyle=hue;c.lineWidth=1;c.globalAlpha=0.4*fd;c.beginPath();c.ellipse(b.x,b.y-R*0.15,R*1.25,R*0.5,-0.18,Math.PI*1.05,Math.PI*1.95);c.stroke();
  for(let k=0;k<26;k++){const an=k*TAU/26+t*(0.6+0.3*(k%3)),rr=R*(1.4+((k*13)%10)/10*1.6)*(1-((t*0.15+k*0.07)%1)*0.5);dg(k%4?'#ffd08a':'#ffffff',b.x+Math.cos(an)*rr*1.6,b.y+Math.sin(an)*rr*0.42,2.5+((k*7)%3),0.8*fd);}
  c.globalCompositeOperation='source-over';drawLure(b.lure,t,fd);}
function drawLure(l,t,fd){const c=ctx,B=CONFIG.BOSS;c.globalCompositeOperation='lighter';dg(COL.pale,l.x,l.y,B.lureR*(3+0.4*Math.sin(t*5)),0.9*fd);dg(COL.white,l.x,l.y,B.lureR*0.9,fd);
  const sl=B.lureR*(1.15+0.25*Math.sin(t*3));c.globalAlpha=0.8*fd;c.strokeStyle='#ffffff';c.lineWidth=1;c.beginPath();c.moveTo(l.x-sl,l.y);c.lineTo(l.x+sl,l.y);c.moveTo(l.x,l.y-sl);c.lineTo(l.x,l.y+sl);c.stroke();
  c.globalAlpha=0.35*fd;c.beginPath();c.arc(l.x,l.y,B.lureR,0,TAU);c.stroke();c.globalCompositeOperation='source-over';}
function drawWatcher(b){const c=ctx,B=CONFIG.BOSS,s=b.sc,rx=B.rx*s,ry=B.ry*s,fl=b.flash>0,t=b.t,fd=b.fade,rage=b.enr,hue=rage?COL.coral:'#c9b8ff',L=Math.hypot(W,H),half=b.hp<=b.maxHp*0.5,ir=ry*0.5;
  c.globalCompositeOperation='source-over';c.globalAlpha=0.85*fd;c.drawImage(glow(DARK),b.x-rx*2,b.y-ry*2,rx*4,ry*4);
  if(!b.dead&&t>=B.rise){c.globalCompositeOperation='lighter';c.strokeStyle=COL.coral;
    for(let q=0;q<(half?2:1);q++){const an=b.ga+q*Math.PI,ex=b.x+Math.cos(an)*L,ey=b.y+Math.sin(an)*L;c.globalAlpha=0.22*fd;c.lineWidth=B.gazeW*2;c.beginPath();c.moveTo(b.x,b.y);c.lineTo(ex,ey);c.stroke();c.globalAlpha=0.9*fd;c.lineWidth=1.5;c.beginPath();c.moveTo(b.x,b.y);c.lineTo(ex,ey);c.stroke();}
    c.globalCompositeOperation='source-over';}
  bossSpikes(b.x,b.y,rx,ry,b.t*0.08,b.t*0.08+TAU,26,48,fd,hue,t,3);
  c.globalAlpha=fd;c.fillStyle=fl?'#3a3558':'#04030c';c.beginPath();c.ellipse(b.x,b.y,rx,ry,0,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';c.strokeStyle=hue;
  for(let k=0;k<4;k++){const f=1-k*0.2;c.globalAlpha=(0.5-0.08*k)*fd;c.lineWidth=k?1:1.4;c.beginPath();c.ellipse(b.x,b.y,rx*f,ry*f,Math.sin(t*0.4+k)*0.12,0,TAU);c.stroke();}
  c.globalAlpha=0.5*fd;c.lineWidth=1;c.beginPath();for(let k=0;k<28;k++){const an=k*TAU/28+t*0.1;c.moveTo(b.x+Math.cos(an)*ir*0.45,b.y+Math.sin(an)*ir*0.45);c.lineTo(b.x+Math.cos(an)*ir,b.y+Math.sin(an)*ir);}c.stroke();
  const pa=Math.atan2(S.my-b.y,S.mx-b.x),px=b.x+Math.cos(pa)*ir*0.2,py=b.y+Math.sin(pa)*ir*0.2;dg(rage?COL.coral:COL.pale,px,py,ir*0.9,0.5*fd);
  c.globalCompositeOperation='source-over';c.globalAlpha=fd;c.fillStyle='#000000';c.beginPath();c.arc(px,py,ir*0.3,0,TAU);c.fill();c.fillStyle=rage?COL.coral:'#ffffff';c.beginPath();c.arc(px,py,2.5,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';c.globalAlpha=0.15*fd;c.strokeStyle=COL.pale;c.lineWidth=1;c.setLineDash([4,8]);c.beginPath();c.ellipse(b.x,b.y,B.rx+46,B.ry+46,0,0,TAU);c.stroke();c.setLineDash([]);
  watcherSats(b,rx,ry,hue,t,fd);drawLure(b.lure,t,fd);}
function drawChoir(b){const c=ctx,B=CONFIG.BOSS,s=b.sc,rx=B.rx*s,ry=B.ry*s,fl=b.flash>0,t=b.t,fd=b.fade,rage=b.enr,hue=rage?COL.coral:'#9fe8ff',act=Math.floor(t/B.starHold)%5,pts=[];
  for(let i=0;i<5;i++)pts.push(choirPt(b,i));
  c.globalCompositeOperation='source-over';c.globalAlpha=0.85*fd;c.drawImage(glow(DARK),b.x-rx*2,b.y-ry*2,rx*4,ry*4);
  c.globalAlpha=0.6*fd;c.fillStyle=fl?'#2b3a52':'#03060d';c.beginPath();c.ellipse(b.x,b.y,rx,ry,0,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';c.strokeStyle=hue;c.lineWidth=1;c.globalAlpha=(0.3+0.12*Math.sin(t*1.3))*fd;c.beginPath();c.ellipse(b.x,b.y,rx,ry,0,0,TAU);c.stroke();
  c.globalAlpha=0.28*fd;c.beginPath();for(let i=0;i<5;i++){const p=pts[i],q=pts[(i+2)%5];c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);}c.stroke();
  for(let k=1;k<=3;k++){c.globalAlpha=0.12*fd;c.beginPath();c.arc(b.x,b.y,ry*0.22*k+((t*18)%(ry*0.22)),0,TAU);c.stroke();}
  c.globalCompositeOperation='lighter';c.globalAlpha=0.5*fd;c.strokeStyle=hue;c.lineWidth=1;c.beginPath();c.ellipse(b.x,b.y-ry*1.18,rx*0.55,ry*0.16,0,0,TAU);c.stroke();
  for(let k=0;k<12;k++){const an=t*0.5+k*TAU/12;dg(hue,b.x+Math.cos(an)*rx*0.55,b.y-ry*1.18+Math.sin(an)*ry*0.16,7,0.7*fd);}
  c.globalAlpha=0.22*fd;c.beginPath();for(let i=0;i<5;i++){const p=pts[i],q=pts[(i+1)%5];c.moveTo(p.x,p.y);c.quadraticCurveTo((p.x+q.x)/2+Math.sin(t+i)*30,(p.y+q.y)/2-40,q.x,q.y);}c.stroke();
  for(let i=0;i<5;i++){const p=pts[i];if(i===act)continue;choirRobe(p.x,p.y,62,hue,t,fd,i);c.globalCompositeOperation='lighter';dg(hue,p.x,p.y,24+6*Math.sin(t*2+i*1.3),0.45*fd);}
  c.globalCompositeOperation='lighter';
  drawLure(b.lure,t,fd);}
function drawBoss(){const b=run.boss;if(!b||b.fade<=0)return;const dk=BOSS_KINDS[b.kind].draw;if(dk==='watcher'){drawWatcher(b);return;}if(dk==='choir'){drawChoir(b);return;}if(dk==='grove'){drawGrove(b);return;}if(dk==='whale'){drawWhale(b);return;}if(dk==='moon'){drawFullMoon(b);return;}if(dk==='eater'){drawStarEater(b);return;}const c=ctx,B=CONFIG.BOSS,s=b.sc,rx=B.rx*s,ry=B.ry*s,l=b.lure,fl=b.flash>0,t=b.t,fd=b.fade,rage=b.enr,hue=rage?COL.coral:'#8fc4ff',ey=b.y-ry*0.08;
  c.globalCompositeOperation='source-over';c.globalAlpha=0.85*fd;c.drawImage(glow(DARK),b.x-rx*2.1,b.y-ry*2.1,rx*4.2,ry*4.2);
  c.strokeStyle=hue;c.lineWidth=1;
  for(let k=0;k<9;k++){const u=(k+0.5)/9,x0=b.x-rx*0.86+rx*1.72*u,y0=b.y+ry*0.96*Math.sqrt(Math.max(0,1-Math.pow((x0-b.x)/rx,2)));c.globalAlpha=(0.14+0.1*Math.sin(t*0.9+k))*fd;c.beginPath();c.moveTo(x0,y0);
    for(let q=1;q<=9;q++)c.lineTo(x0+Math.sin(t*1.1+k*1.7+q*0.6)*(5+q*2.4),y0+q*20);c.stroke();}
  bossSpikes(b.x,b.y,rx,ry,Math.PI+0.18,TAU-0.18,11,78,fd,hue,t,6);levFin(b,1,rx,ry,hue,t,fd);levFin(b,-1,rx,ry,hue,t,fd);
  const g=c.createRadialGradient(b.x,b.y-ry*0.2,ry*0.1,b.x,b.y,rx);g.addColorStop(0,fl?'#3a4a70':'#02040b');g.addColorStop(0.7,fl?'#26324f':'#040814');g.addColorStop(1,'rgba(6,10,26,0.92)');
  c.globalAlpha=fd;c.fillStyle=g;c.beginPath();c.ellipse(b.x,b.y,rx,ry,0,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';c.shadowColor=hue;c.shadowBlur=22;c.strokeStyle=hue;c.lineWidth=1.2;c.globalAlpha=(0.45+0.2*Math.sin(t*1.2))*fd;c.beginPath();c.ellipse(b.x,b.y,rx,ry,0,0,TAU);c.stroke();c.shadowBlur=0;
  const rows=[[0.5,12],[0.72,18],[0.9,26]];c.fillStyle=fl?'#ffffff':hue;
  for(let k=0;k<3;k++){const rr=rows[k][0],n=rows[k][1];for(let i=0;i<n;i++){const an=i/n*TAU+t*0.05*(k%2?1:-1),w=Math.max(0,Math.sin(t*1.4-an*2+k*1.3)),sz=1.2+1.6*w;c.globalAlpha=(fl?0.9:0.1+0.65*w*w)*fd;c.fillRect(b.x+Math.cos(an)*rx*rr-sz/2,b.y+Math.sin(an)*ry*rr-sz/2,sz,sz);}}
  const eh=ry*0.5,ew=ry*(0.07+0.035*Math.sin(t*0.7))*(b.hp<=b.maxHp*0.5?1.8:1),ec=rage?COL.coral:COL.pale;
  dg(ec,b.x,ey,ry*0.8,0.3*fd);c.globalAlpha=0.92*fd;c.fillStyle=ec;c.beginPath();c.moveTo(b.x,ey-eh);c.quadraticCurveTo(b.x+ew*2,ey,b.x,ey+eh);c.quadraticCurveTo(b.x-ew*2,ey,b.x,ey-eh);c.fill();
  c.globalAlpha=0.3*fd;c.strokeStyle=ec;c.lineWidth=1;for(let k=1;k<=2;k++){c.beginPath();c.ellipse(b.x,ey,ry*0.2*k,eh*(0.75+0.3*k),0,0,TAU);c.stroke();}
  levFront(b,rx,ry,hue,t,fd,ey);
  c.globalAlpha=0.5*fd;c.strokeStyle=COL.pale;c.beginPath();c.moveTo(b.x,b.y-ry);c.quadraticCurveTo(b.x+(l.x-b.x)*0.1,l.y+24,l.x,l.y);c.stroke();
  dg(COL.pale,l.x,l.y,B.lureR*(3+0.4*Math.sin(t*5)),0.9*fd);dg(COL.white,l.x,l.y,B.lureR*0.9,fd);
  const sl=B.lureR*(1.15+0.25*Math.sin(t*3));c.globalAlpha=0.8*fd;c.strokeStyle='#ffffff';c.beginPath();c.moveTo(l.x-sl,l.y);c.lineTo(l.x+sl,l.y);c.moveTo(l.x,l.y-sl);c.lineTo(l.x,l.y+sl);c.stroke();
  c.globalAlpha=0.35*fd;c.beginPath();c.arc(l.x,l.y,B.lureR,0,TAU);c.stroke();c.globalCompositeOperation='source-over';
}
