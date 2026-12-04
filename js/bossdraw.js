'use strict';
/* ABYSS LANTERN — 보스 그림 */
/* 공용: 몸통 음영, 테두리 빛, 렌즈 눈, 깜빡임, 약점 표식, 시선 광선 */
function bBlink(t,s){const p=(t*0.19+s)%1;return p<0.045?Math.sin(p/0.045*Math.PI):0;}
function bBody(c,x,y,rx,ry,cols,fl,fd){const g=c.createRadialGradient(x-rx*0.25,y-ry*0.45,ry*0.08,x,y,Math.max(rx,ry)*1.1);
  g.addColorStop(0,fl?'#5a6a90':cols[0]);g.addColorStop(0.5,fl?'#34405e':cols[1]);g.addColorStop(1,fl?'#1a2238':cols[2]);
  c.globalCompositeOperation='source-over';c.globalAlpha=fd;c.fillStyle=g;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();}
function bRim(c,x,y,rx,ry,a0,a1,col,al,w,blur){c.globalCompositeOperation='lighter';c.strokeStyle=col;c.lineWidth=w;c.globalAlpha=al;if(blur){c.shadowColor=col;c.shadowBlur=blur;}
  c.beginPath();c.ellipse(x,y,rx,ry,0,a0,a1);c.stroke();c.shadowBlur=0;}
function bAlong(P,f){const n=P.length-1,u=clamp(f,0,1)*n,i=Math.min(n-1,Math.floor(u)),r=u-i;return[P[i][0]+(P[i+1][0]-P[i][0])*r,P[i][1]+(P[i+1][1]-P[i][1])*r];}
/* 렌즈 눈: 홍채 결, 커서를 좇는 동공, 가끔 천천히 감았다 뜬다 */
function bEye(c,x,y,R,o){const fd=o.fd,dx=S.mx-x,dy=S.my-y,dd=Math.hypot(dx,dy)||1,off=R*0.16*Math.min(1,dd/300),px=x+dx/dd*off,py=y+dy/dd*off,op=1-o.blink,sv=R*1.16*Math.max(0.06,op);
  c.globalCompositeOperation='source-over';c.globalAlpha=fd;c.fillStyle='#010208';c.beginPath();c.ellipse(x,y,R*1.2,sv+R*0.04,0,0,TAU);c.fill();
  if(op>0.08){c.save();c.beginPath();c.ellipse(x,y,R*1.12,sv,0,0,TAU);c.clip();
    const g=c.createRadialGradient(px,py,R*0.12,x,y,R);g.addColorStop(0,o.iris);g.addColorStop(0.5,o.mid);g.addColorStop(1,o.dark);c.fillStyle=g;c.beginPath();c.arc(x,y,R,0,TAU);c.fill();
    c.globalCompositeOperation='lighter';c.strokeStyle=o.iris;c.lineWidth=1;c.globalAlpha=0.2*fd;c.beginPath();
    for(let k=0;k<40;k++){const an=k*TAU/40+Math.sin(k*1.7)*0.05,r0=R*(0.42+0.05*Math.sin(k*2.3)),r1=R*(0.84+0.1*Math.sin(k*3.1));c.moveTo(px+Math.cos(an)*r0,py+Math.sin(an)*r0);c.lineTo(x+Math.cos(an)*r1,y+Math.sin(an)*r1);}c.stroke();
    c.globalAlpha=0.5*fd;c.lineWidth=1.2;c.beginPath();c.arc(x,y,R*0.97,0,TAU);c.stroke();
    const pw=R*(0.2+0.16*o.dil),ph=R*(0.4+0.12*o.dil);c.globalCompositeOperation='source-over';c.globalAlpha=fd;c.fillStyle='#000';c.beginPath();c.ellipse(px,py,pw,ph,0,0,TAU);c.fill();
    c.globalCompositeOperation='lighter';c.globalAlpha=0.45*fd;c.strokeStyle=o.iris;c.beginPath();c.ellipse(px,py,pw,ph,0,0,TAU);c.stroke();
    c.fillStyle='#ffffff';c.globalAlpha=0.8*fd;c.beginPath();c.ellipse(x-R*0.36,y-R*0.38,R*0.13,R*0.08,-0.6,0,TAU);c.fill();c.globalAlpha=0.45*fd;c.beginPath();c.arc(x+R*0.28,y+R*0.3,R*0.05,0,TAU);c.fill();
    c.restore();}
  c.globalCompositeOperation='lighter';c.globalAlpha=0.55*fd;c.strokeStyle=o.hue;c.lineWidth=1.2;c.beginPath();c.ellipse(x,y,R*1.2,sv+R*0.04,0,0,TAU);c.stroke();c.globalCompositeOperation='source-over';}
/* 약점: 부드러운 빛 구슬 + 천천히 도는 네 조각 고리 */
function drawLure(l,t,fd){const c=ctx,r=CONFIG.BOSS.lureR,rr=r*(1.08+0.06*Math.sin(t*3)),sp=t*1.2;c.globalCompositeOperation='lighter';
  dg(COL.pale,l.x,l.y,r*(2.7+0.35*Math.sin(t*4)),0.85*fd);dg(COL.white,l.x,l.y,r*0.8,fd);
  c.strokeStyle='#ffffff';c.lineWidth=1.3;c.globalAlpha=0.75*fd;c.beginPath();for(let k=0;k<4;k++){const a=sp+k*Math.PI/2;c.moveTo(l.x+Math.cos(a-0.4)*rr,l.y+Math.sin(a-0.4)*rr);c.arc(l.x,l.y,rr,a-0.4,a+0.4);}c.stroke();
  c.globalAlpha=0.25*fd;c.lineWidth=1;c.beginPath();c.arc(l.x,l.y,r*1.5,0,TAU);c.stroke();c.globalCompositeOperation='source-over';}
/* 시선 광선: 넓은 번짐 + 띠 + 심선, 바깥으로 흘러가는 빛 매듭 */
function drawGaze(b,both){const c=ctx,B=CONFIG.BOSS,fd=b.fade,L=Math.hypot(W,H),m3=b.mech===3,oc=m3?'#d8a8ff':COL.coral,ic=m3?'#ffffff':'#ffd3da';if(b.dead||b.t<B.rise)return;c.globalCompositeOperation='lighter';c.lineCap='round';
  for(let q=0;q<(both?2:1);q++){const an=b.ga+q*Math.PI,ca=Math.cos(an),sa=Math.sin(an);c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.x+ca*L,b.y+sa*L);
    c.strokeStyle=oc;c.globalAlpha=0.08*fd;c.lineWidth=B.gazeW*3.4;c.stroke();c.globalAlpha=0.2*fd;c.lineWidth=B.gazeW*1.7;c.stroke();c.strokeStyle=ic;c.globalAlpha=0.9*fd;c.lineWidth=2;c.stroke();
    for(let k=0;k<7;k++){const p=(b.t*0.7+k/7)%1,d=B.ry*0.6+p*L*0.85;dg(oc,b.x+ca*d,b.y+sa*d,B.gazeW*(1.1+p*0.8),0.32*(1-p)*fd);}}
  c.lineCap='butt';c.globalCompositeOperation='source-over';}
/* 리바이어던: 반투명 가슴지느러미, 빛살 볏, 발광 점열, 늘어진 실, 고요한 렌즈 눈 */
function levTrail(c,b,rx,ry,hue,t,fd){for(let k=0;k<7;k++){const u=(k+0.5)/7,x0=b.x+(u-0.5)*rx*1.45,y0=b.y+ry*0.9*Math.sqrt(Math.max(0,1-Math.pow((x0-b.x)/rx,2)))-4,n=10+k%3,P=[];
    for(let q=0;q<=n;q++)P.push([x0+(u-0.5)*q*7+Math.sin(t*1.15-q*0.42+k*1.3)*q*1.6,y0+q*21]);
    c.globalCompositeOperation='source-over';c.globalAlpha=0.85*fd;c.fillStyle='#071430';ribbon(c,P,11-Math.abs(u-0.5)*8,1.2);
    c.globalCompositeOperation='lighter';c.strokeStyle=hue;c.lineWidth=1;c.globalAlpha=0.2*fd;polyline(c,P);c.stroke();
    for(let j=0;j<2;j++){const p=(t*0.32+k*0.137+j*0.5)%1,q=bAlong(P,p);dg(hue,q[0],q[1],6,0.55*fd*Math.sin(p*Math.PI));}
    dg(hue,P[n][0],P[n][1],5,0.35*fd);}}
function levCrest(c,b,rx,ry,hue,t,fd){const a0=Math.PI*1.06,a1=Math.PI*1.94,n=40,O=[];
  for(let i=0;i<=n;i++){const an=a0+(a1-a0)*i/n,u=Math.sin(Math.PI*i/n),r=1+u*(0.24+0.03*Math.sin(an*9+t*2.2));O.push([b.x+Math.cos(an)*rx*(1+u*0.06),b.y+Math.sin(an)*ry*r]);}
  c.globalCompositeOperation='source-over';c.globalAlpha=0.7*fd;c.fillStyle='#050d22';c.beginPath();c.moveTo(O[0][0],O[0][1]);for(let i=1;i<=n;i++)c.lineTo(O[i][0],O[i][1]);c.ellipse(b.x,b.y,rx,ry,0,a1,a0,true);c.closePath();c.fill();
  c.globalCompositeOperation='lighter';c.fillStyle=hue;c.globalAlpha=0.05*fd;c.fill();
  c.strokeStyle=hue;c.lineWidth=1;c.globalAlpha=0.16*fd;c.beginPath();for(let i=2;i<n-1;i+=2){const an=a0+(a1-a0)*i/n;c.moveTo(b.x+Math.cos(an)*rx,b.y+Math.sin(an)*ry);c.lineTo(O[i][0],O[i][1]);}c.stroke();
  c.globalAlpha=0.38*fd;c.beginPath();c.moveTo(O[0][0],O[0][1]);for(let i=1;i<=n;i++)c.lineTo(O[i][0],O[i][1]);c.stroke();
  for(let i=4;i<n;i+=3){const w=0.5+0.5*Math.sin(t*2.4-i*0.35);dg(hue,O[i][0],O[i][1],4+4*w,(0.2+0.5*w)*fd);}c.globalCompositeOperation='source-over';}
function levFin(c,b,sd,rx,ry,hue,t,fd){for(let j=0;j<2;j++){const x0=b.x+sd*rx*0.8,y0=b.y+ry*(0.02+j*0.26),L=rx*(1.0-j*0.22),P=[],n=14;
    for(let q=0;q<=n;q++){const f=q/n;P.push([x0+sd*f*L,y0+f*f*L*(0.32+j*0.3)+Math.sin(t*1.4-f*4+j*1.7)*f*14]);}
    const N=pnorm(P),w0=ry*(0.5-j*0.12);c.globalCompositeOperation='source-over';c.globalAlpha=0.7*fd;c.fillStyle='#050d22';ribbon(c,P,w0,2,N);
    const g=c.createLinearGradient(x0,0,x0+sd*L,0);g.addColorStop(0,rgba(hue,0.04));g.addColorStop(1,rgba(hue,0.2));c.globalCompositeOperation='lighter';c.fillStyle=g;c.globalAlpha=fd;c.fill();
    c.strokeStyle=hue;c.lineWidth=1;c.globalAlpha=0.3*fd;c.stroke();
    c.globalAlpha=0.16*fd;c.beginPath();for(let k=-2;k<=2;k++){for(let q=0;q<=n;q++){const w=(w0+(2-w0)*q/n)/2*k/2.6,px=P[q][0]+N[q][0]*w,py=P[q][1]+N[q][1]*w;if(q)c.lineTo(px,py);else c.moveTo(px,py);}}c.stroke();
    const p=(t*0.3+j*0.5)%1,q=bAlong(P,p);dg(hue,q[0],q[1],7,0.5*fd*Math.sin(p*Math.PI));dg(hue,P[n][0],P[n][1],5,0.4*fd);}
  c.globalCompositeOperation='source-over';}
function levStalk(c,x0,y0,l,hue,t,fd){const cx=x0+(l.x-x0)*0.15,cy=l.y+30;c.lineCap='round';
  c.globalCompositeOperation='source-over';c.globalAlpha=0.9*fd;c.strokeStyle='#0a1630';c.lineWidth=4;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(cx,cy,l.x,l.y);c.stroke();
  c.globalCompositeOperation='lighter';c.strokeStyle=hue;c.lineWidth=1;c.globalAlpha=0.45*fd;c.stroke();c.lineCap='butt';
  for(let k=1;k<4;k++){const u=k/4,v=1-u;dg(hue,v*v*x0+2*v*u*cx+u*u*l.x,v*v*y0+2*v*u*cy+u*u*l.y,4,0.5*fd*(0.5+0.5*Math.sin(t*3-k)));}c.globalCompositeOperation='source-over';}
function drawLeviathan(b){const c=ctx,B=CONFIG.BOSS,s=b.sc,rx=B.rx*s,ry=B.ry*s,fl=b.flash>0,t=b.t,fd=b.fade,rage=b.enr,hue=rage?COL.coral:'#8fc4ff',ey=b.y-ry*0.1,x=b.x,y=b.y;
  c.globalCompositeOperation='source-over';c.globalAlpha=0.85*fd;c.drawImage(glow(DARK),x-rx*2.1,y-ry*2.1,rx*4.2,ry*4.2);
  levTrail(c,b,rx,ry,hue,t,fd);levCrest(c,b,rx,ry,hue,t,fd);levFin(c,b,1,rx,ry,hue,t,fd);levFin(c,b,-1,rx,ry,hue,t,fd);
  bBody(c,x,y,rx,ry,['#17294d','#0a1630','#03060f'],fl,fd);
  c.globalCompositeOperation='lighter';c.strokeStyle=hue;c.lineWidth=1;for(let k=0;k<3;k++){const f=0.52+k*0.17;c.globalAlpha=(0.06+0.03*k)*fd;c.beginPath();c.ellipse(x,y+ry*0.06*k,rx*f,ry*f,0,Math.PI*0.14,Math.PI*0.86);c.stroke();}
  bRim(c,x,y,rx,ry,Math.PI*1.08,Math.PI*1.92,hue,(0.5+0.15*Math.sin(t*1.2))*fd,1.4,18);bRim(c,x,y,rx,ry,0,TAU,hue,0.2*fd,1,0);
  const rows=[[0.86,24,0.06,0.94,hue],[0.67,16,0.13,0.87,hue],[0.9,14,1.14,1.86,COL.pale]];
  for(let r=0;r<3;r++){const q=rows[r];for(let i=0;i<q[1];i++){const an=Math.PI*(q[2]+(q[3]-q[2])*(i+0.5)/q[1]),w=0.5+0.5*Math.sin(t*2.1-i*0.55+r*1.7),px=x+Math.cos(an)*rx*q[0],py=y+Math.sin(an)*ry*q[0];
    dg(q[4],px,py,3+5*w*w,(0.15+0.55*w*w)*fd);c.globalAlpha=(fl?1:0.3+0.6*w)*fd;c.fillStyle=r===2?'#fff3d6':'#e6f3ff';c.beginPath();c.arc(px,py,1.2+0.9*w,0,TAU);c.fill();}}
  c.strokeStyle=hue;c.lineWidth=1;for(let k=0;k<2;k++){const p=(t*0.3+k*0.5)%1;c.globalAlpha=0.13*(1-p)*fd;c.beginPath();c.ellipse(x,ey,ry*0.4+p*rx*1.3,ry*0.32+p*ry*1.2,0,0,TAU);c.stroke();}
  dg(hue,x,ey,ry*0.75,0.2*fd);
  bEye(c,x,ey,ry*0.27,{hue:hue,iris:rage?'#ffc2ca':'#d4eaff',mid:rage?'#a8304a':'#2f6fb8',dark:'#06142c',fd:fd,dil:b.hp<=b.maxHp*0.5?1:0.35+0.2*Math.sin(t*0.7),blink:bBlink(t,0.3)});
  levStalk(c,x,y-ry*0.98,b.lure,hue,t,fd);drawLure(b.lure,t,fd);}
/* 응시자: 토성 같은 관측 띠, 계기 눈금, 조리개 동공, 궤도를 도는 위성 렌즈 */
function wBand(c,x,y,rx,ry,rot,hue,fd,front){const a0=front?0:Math.PI,a1=front?Math.PI:TAU;c.globalCompositeOperation='lighter';c.strokeStyle=hue;
  for(let k=0;k<2;k++){c.lineWidth=k?1:2.4;c.globalAlpha=fd*(front?1:0.45)*(k?0.42:0.15);c.beginPath();c.ellipse(x,y,rx*(1.34+k*0.07),ry*(0.36+k*0.02),rot,a0,a1);c.stroke();}
  c.globalCompositeOperation='source-over';}
function watcherSats(b,rx,ry,hue,t,fd){const c=ctx;
  for(let i=0;i<6;i++){const an=t*0.35+i*TAU/6,x=b.x+Math.cos(an)*(rx+78),y=b.y+Math.sin(an)*(ry+62),pa=Math.atan2(S.my-y,S.mx-x),R=11+1.5*Math.sin(t*2+i),qx=x+Math.cos(pa)*R*0.3,qy=y+Math.sin(pa)*R*0.3;
    c.globalCompositeOperation='lighter';c.globalAlpha=0.16*fd;c.strokeStyle=hue;c.lineWidth=1;c.setLineDash([2,6]);c.beginPath();c.moveTo(x,y);c.lineTo(b.x+Math.cos(an)*rx*1.02,b.y+Math.sin(an)*ry*1.02);c.stroke();c.setLineDash([]);
    dg(hue,x,y,R*2.4,0.28*fd);
    c.globalCompositeOperation='source-over';c.globalAlpha=0.95*fd;c.fillStyle='#07061a';c.beginPath();c.arc(x,y,R,0,TAU);c.fill();
    const g=c.createRadialGradient(qx,qy,0,x,y,R*0.75);g.addColorStop(0,b.enr?'#ffb0bc':'#e9e2ff');g.addColorStop(0.5,b.enr?'#7a2238':'#4a3c8a');g.addColorStop(1,'rgba(10,8,30,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,R*0.75,0,TAU);c.fill();
    c.globalCompositeOperation='lighter';c.strokeStyle=hue;c.globalAlpha=0.65*fd;c.lineWidth=1.2;c.beginPath();c.arc(x,y,R,0,TAU);c.stroke();
    c.globalAlpha=0.3*fd;c.lineWidth=1;c.beginPath();c.arc(x,y,R*1.5,an+t,an+t+1.5);c.stroke();
    c.globalCompositeOperation='source-over';c.globalAlpha=fd;c.fillStyle='#000';c.beginPath();c.arc(qx,qy,R*0.22,0,TAU);c.fill();}
  c.globalCompositeOperation='source-over';}
function drawWatcher(b){const c=ctx,B=CONFIG.BOSS,s=b.sc,rx=B.rx*s,ry=B.ry*s,fl=b.flash>0,t=b.t,fd=b.fade,rage=b.enr,hue=rage?COL.coral:'#c9b8ff',half=b.hp<=b.maxHp*0.5,x=b.x,y=b.y,rot=-0.2+0.06*Math.sin(t*0.35);
  c.globalCompositeOperation='source-over';c.globalAlpha=0.85*fd;c.drawImage(glow(DARK),x-rx*2,y-ry*2,rx*4,ry*4);
  drawGaze(b,half);wBand(c,x,y,rx,ry,rot,hue,fd,false);
  bBody(c,x,y,rx,ry,['#1e1938','#0c0a1d','#030209'],fl,fd);
  c.globalCompositeOperation='lighter';c.strokeStyle=hue;c.lineWidth=1;c.globalAlpha=0.28*fd;c.beginPath();c.ellipse(x,y,rx*0.82,ry*0.82,0,0,TAU);c.stroke();
  c.globalAlpha=0.2*fd;c.beginPath();for(let k=0;k<12;k++){const an=k*TAU/12+t*0.03;c.moveTo(x+Math.cos(an)*rx*0.82,y+Math.sin(an)*ry*0.82);c.lineTo(x+Math.cos(an)*rx,y+Math.sin(an)*ry);}c.stroke();
  c.globalAlpha=0.28*fd;c.beginPath();for(let k=0;k<72;k++){const an=-t*0.05+k*TAU/72,L=k%6?0.03:0.07,ca=Math.cos(an),sa=Math.sin(an);c.moveTo(x+ca*rx*0.76,y+sa*ry*0.76);c.lineTo(x+ca*rx*(0.76-L),y+sa*ry*(0.76-L));}c.stroke();
  bRim(c,x,y,rx,ry,Math.PI*1.05,Math.PI*1.95,hue,(0.45+0.15*Math.sin(t*1.1))*fd,1.3,16);bRim(c,x,y,rx,ry,0,TAU,hue,0.22*fd,1,0);
  const ir=ry*0.58,dx=S.mx-x,dy=S.my-y,dd=Math.hypot(dx,dy)||1,lk=ir*0.12*Math.min(1,dd/300),px=x+dx/dd*lk,py=y+dy/dd*lk;
  dg(rage?COL.coral:'#b9a8ff',x,y,ir*1.5,0.25*fd);
  const g=c.createRadialGradient(px,py,ir*0.08,x,y,ir);g.addColorStop(0,rage?'#ffb0bc':'#d2c6ff');g.addColorStop(0.42,rage?'#5a1830':'#3a2e6a');g.addColorStop(1,'#07051a');c.globalCompositeOperation='source-over';c.globalAlpha=fd;c.fillStyle=g;c.beginPath();c.arc(x,y,ir,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';c.strokeStyle=hue;c.lineWidth=1;c.globalAlpha=0.22*fd;c.beginPath();for(let k=0;k<48;k++){const an=k*TAU/48+t*0.02,r0=ir*0.4,r1=ir*(0.88+0.07*Math.sin(k*2.7));c.moveTo(px+Math.cos(an)*r0,py+Math.sin(an)*r0);c.lineTo(x+Math.cos(an)*r1,y+Math.sin(an)*r1);}c.stroke();
  c.globalAlpha=0.5*fd;c.lineWidth=1.2;c.beginPath();c.arc(x,y,ir,0,TAU);c.stroke();
  const ap=ir*(half?0.36:0.27)*(1+0.06*Math.sin(t*1.7)),ar=t*0.12;c.globalCompositeOperation='source-over';c.globalAlpha=fd;c.fillStyle='#000';c.beginPath();for(let k=0;k<6;k++){const an=ar+k*TAU/6;if(k)c.lineTo(px+Math.cos(an)*ap,py+Math.sin(an)*ap);else c.moveTo(px+Math.cos(an)*ap,py+Math.sin(an)*ap);}c.closePath();c.fill();
  c.globalCompositeOperation='lighter';c.strokeStyle=hue;c.lineWidth=1;c.globalAlpha=0.55*fd;c.stroke();c.globalAlpha=0.22*fd;c.beginPath();for(let k=0;k<6;k++){const an=ar+k*TAU/6;c.moveTo(px+Math.cos(an)*ap,py+Math.sin(an)*ap);c.lineTo(px+Math.cos(an+0.9)*ap*0.35,py+Math.sin(an+0.9)*ap*0.35);}c.stroke();
  dg(rage?COL.coral:'#ffffff',px,py,ap*0.45,0.55*fd);
  c.strokeStyle='#ffffff';c.lineWidth=2;c.globalAlpha=0.15*fd;c.beginPath();c.arc(x,y,ir*0.82,Math.PI*1.12,Math.PI*1.42);c.stroke();c.lineWidth=1;c.globalAlpha=0.1*fd;c.beginPath();c.arc(x,y,ir*0.68,Math.PI*1.16,Math.PI*1.3);c.stroke();
  wBand(c,x,y,rx,ry,rot,hue,fd,true);
  c.globalCompositeOperation='lighter';c.globalAlpha=0.13*fd;c.strokeStyle=COL.pale;c.lineWidth=1;c.setLineDash([3,9]);c.beginPath();c.ellipse(x,y,B.rx+46,B.ry+46,0,0,TAU);c.stroke();c.setLineDash([]);c.globalCompositeOperation='source-over';
  watcherSats(b,rx,ry,hue,t,fd);drawLure(b.lure,t,fd);}
/* 침묵의 합창: 공명판 위에 선 다섯 관해파리, 가운데 소리굽쇠 고리와 떨리는 현 */
function choirSinger(c,x,y,h,hue,t,fd,i){const p=Math.sin(t*2.4+i*1.3),bw=h*0.24*(1+0.06*p),bh=h*0.36*(1-0.05*p),top=y-h*0.42,rim=top+bh,cy=top+bh*0.45,sw=Math.sin(t*1.2+i)*3;
  c.globalCompositeOperation='lighter';dg(hue,x,cy,h*0.62,0.18*fd);c.strokeStyle=hue;c.lineWidth=1;
  c.globalAlpha=0.24*fd;c.beginPath();for(let k=0;k<5;k++){const u=k/4-0.5,sx=x+u*bw*1.4;c.moveTo(sx,rim);c.bezierCurveTo(sx+Math.sin(t*1.6+i+k)*5,rim+h*0.22,sx+u*8+Math.sin(t*1.3+i*2+k)*8,rim+h*0.42,sx+u*12+Math.sin(t*1.1+i+k*1.7)*10+sw,rim+h*(0.62+0.08*(k%2)));}c.stroke();
  c.globalCompositeOperation='source-over';c.globalAlpha=0.88*fd;c.fillStyle='#051428';c.beginPath();c.moveTo(x-bw,rim);c.bezierCurveTo(x-bw*1.05,top+bh*0.2,x-bw*0.55,top,x,top);c.bezierCurveTo(x+bw*0.55,top,x+bw*1.05,top+bh*0.2,x+bw,rim);
  for(let k=0;k<6;k++){const x1=x+bw-(k+1)*bw/3;c.quadraticCurveTo(x1+bw/6,rim+3,x1,rim);}c.closePath();c.fill();
  const g=c.createLinearGradient(0,top,0,rim);g.addColorStop(0,rgba(hue,0.24));g.addColorStop(1,rgba(hue,0.04));c.globalCompositeOperation='lighter';c.fillStyle=g;c.globalAlpha=fd;c.fill();
  c.globalAlpha=0.6*fd;c.stroke();
  c.globalAlpha=0.22*fd;c.beginPath();for(let k=1;k<4;k++){const u=k/2-1;c.moveTo(x+u*bw*0.3,top+bh*0.08);c.quadraticCurveTo(x+u*bw*0.95,top+bh*0.5,x+u*bw*0.92,rim);}c.stroke();
  dg(hue,x,cy,bw*0.9,0.55*fd*(0.7+0.3*p));dg('#ffffff',x,cy,bw*0.32,0.6*fd);
  const q=(t*0.5+i*0.2)%1;c.globalAlpha=0.3*(1-q)*fd;c.beginPath();c.arc(x,cy,bw*(1+q*2.2),0,TAU);c.stroke();
  c.globalCompositeOperation='source-over';}
function drawChoir(b){const c=ctx,B=CONFIG.BOSS,s=b.sc,rx=B.rx*s,ry=B.ry*s,fl=b.flash>0,t=b.t,fd=b.fade,rage=b.enr,hue=rage?COL.coral:'#9fe8ff',act=Math.floor(t/B.starHold)%5,pts=[],x=b.x,y=b.y;
  for(let i=0;i<5;i++)pts.push(choirPt(b,i));
  c.globalCompositeOperation='source-over';c.globalAlpha=0.85*fd;c.drawImage(glow(DARK),x-rx*2,y-ry*2,rx*4,ry*4);
  const g=c.createRadialGradient(x,y,ry*0.1,x,y,rx);g.addColorStop(0,fl?'#3a5070':'rgba(16,40,64,0.85)');g.addColorStop(0.6,fl?'#22324a':'rgba(6,16,30,0.75)');g.addColorStop(1,'rgba(3,8,16,0.35)');c.globalAlpha=fd;c.fillStyle=g;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';c.strokeStyle=hue;c.lineWidth=1;c.globalAlpha=(0.28+0.1*Math.sin(t*1.3))*fd;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.stroke();
  for(let k=0;k<3;k++){const f=0.45+k*0.17;c.globalAlpha=(0.16-k*0.03)*fd;c.setLineDash([2+k*2,8+k*3]);c.lineDashOffset=t*(k%2?14:-14);c.beginPath();c.ellipse(x,y,rx*f,ry*f,0,0,TAU);c.stroke();}c.setLineDash([]);
  for(let k=1;k<=3;k++){c.globalAlpha=0.09*fd;c.beginPath();c.ellipse(x,y,rx*0.25*k+((t*18)%(rx*0.25)),ry*0.25*k+((t*18)%(ry*0.25)),0,0,TAU);c.stroke();}
  for(let i=0;i<5;i++){const p=pts[i],mx=(x+p.x)/2,my=(y+p.y)/2,nx=-(p.y-y),ny=p.x-x,d=Math.hypot(nx,ny)||1,v=i===act?0:Math.sin(t*14+i*2)*3;c.globalAlpha=(i===act?0.12:0.3)*fd;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(mx+nx/d*v,my+ny/d*v,p.x,p.y-(i===act?0:19));c.stroke();}
  const hr=ry*0.22;c.lineWidth=1.2;c.globalAlpha=0.6*fd;c.beginPath();c.arc(x,y,hr*(1+0.03*Math.sin(t*3)),0,TAU);c.stroke();
  c.globalAlpha=0.35*fd;c.setLineDash([3,6]);c.lineDashOffset=-t*10;c.beginPath();c.arc(x,y,hr*1.45,0,TAU);c.stroke();c.setLineDash([]);
  dg(hue,x,y,hr*2.4,0.4*fd);dg('#ffffff',x,y,hr*0.55,0.55*fd);c.lineWidth=1;
  for(let i=0;i<5;i++){if(i===act)continue;const p=pts[i];choirSinger(c,p.x,p.y,72,hue,t,fd,i);}
  drawLure(b.lure,t,fd);}
/* 세계수의 군주: 달빛 받은 수관, 수액이 오르는 줄기, 심장 씨앗, 숨 쉬는 뿌리 */
function groveRoots(c,x,y,rx,ry,hue,t,fd){for(let k=0;k<7;k++){const u=(k+0.5)/7-0.5,x0=x+u*rx*0.55,y0=y+ry*0.7,P=[];
    for(let q=0;q<=8;q++){const f=q/8;P.push([x0+u*rx*2.3*Math.pow(f,0.8)+Math.sin(t*0.8+k+f*3)*f*5,y0+f*ry*(0.9+Math.abs(u)*0.5)+f*f*ry*0.35]);}
    c.globalCompositeOperation='source-over';c.globalAlpha=fd;c.fillStyle='#04100a';ribbon(c,P,17-Math.abs(u)*10,1.5);
    c.globalCompositeOperation='lighter';c.strokeStyle=hue;c.lineWidth=1;c.globalAlpha=0.14*fd;polyline(c,P);c.stroke();
    const p=(t*0.25+k*0.19)%1,q=bAlong(P,1-p);dg(hue,q[0],q[1],5,0.5*fd*Math.sin(p*Math.PI));dg(hue,P[8][0],P[8][1],4,0.3*fd);}
  c.globalCompositeOperation='source-over';}
function groveCrown(c,x,y,rx,ry,t,fd){const sw=Math.sin(t*0.7+2)*4,tx=x+sw,ty=y-ry*1.38;c.globalCompositeOperation='source-over';c.lineCap='round';c.strokeStyle='#04100a';c.globalAlpha=fd;
  c.lineWidth=6;c.beginPath();c.moveTo(x,y-ry*0.5);c.quadraticCurveTo(x-6,y-ry*1.05,tx,ty);c.stroke();c.lineWidth=2.2;c.beginPath();c.moveTo(x-3,y-ry*1.1);c.quadraticCurveTo(x-14,y-ry*1.22,x-22+sw,y-ry*1.3);c.stroke();
  leaf(c,tx,ty,-Math.PI/2-0.6+Math.sin(t*1.1)*0.08,13,4.5,'#0b2414','#2a6a3e',0.95*fd);leaf(c,tx,ty,-Math.PI/2+0.5+Math.sin(t*1.3)*0.08,11,4,'#0b2414','#1f5230',0.95*fd);leaf(c,x-22+sw,y-ry*1.3,-Math.PI/2-1,9,3.5,'#0b2414','#2a6a3e',0.9*fd);
  c.lineCap='butt';}
function groveTrunk(c,b,x,y,rx,ry,hue,t,fd,fl){const tw=rx*0.15,bw=rx*0.28,y0=y-ry*0.3,y1=y+ry*0.82,g=c.createLinearGradient(x-bw,0,x+bw,0);
  g.addColorStop(0,'#020804');g.addColorStop(0.4,fl?'#3a5a40':'#123020');g.addColorStop(1,'#020804');c.globalCompositeOperation='source-over';c.globalAlpha=fd;c.fillStyle=g;
  c.beginPath();c.moveTo(x-tw,y0);c.bezierCurveTo(x-tw*1.1,y+ry*0.3,x-bw*0.8,y+ry*0.55,x-bw*1.3,y1);c.quadraticCurveTo(x,y1-ry*0.08,x+bw*1.3,y1);c.bezierCurveTo(x+bw*0.8,y+ry*0.55,x+tw*1.1,y+ry*0.3,x+tw,y0);c.closePath();c.fill();
  c.strokeStyle='#010402';c.lineWidth=1.4;c.globalAlpha=0.75*fd;c.beginPath();for(let k=0;k<5;k++){const u=(k+0.5)/5-0.5;c.moveTo(x+u*tw*1.6,y0+8);c.bezierCurveTo(x+u*tw*1.9+Math.sin(k*2)*4,y+ry*0.25,x+u*bw*1.5,y+ry*0.55,x+u*bw*2.3,y1-2);}c.stroke();
  c.globalCompositeOperation='lighter';c.strokeStyle=hue;c.lineWidth=1.2;c.setLineDash([5,15]);c.lineDashOffset=-t*20;
  for(let k=0;k<3;k++){const u=(k-1)*0.55;c.globalAlpha=(0.28+0.1*Math.sin(t*2+k))*fd;c.beginPath();c.moveTo(x+u*bw*2,y1-2);c.bezierCurveTo(x+u*bw*1.2,y+ry*0.55,x+u*tw*1.5,y+ry*0.3,x+u*tw*0.8,y0+4);c.stroke();}c.setLineDash([]);
  const hh=ry*0.24*(b.hp<=b.maxHp*0.5?1.2:1),hw=hh*0.5,hy=y+ry*0.3,hc=b.enr?COL.coral:'#ffe9a8',pu=0.75+0.25*Math.sin(t*2.2);
  c.globalCompositeOperation='source-over';c.globalAlpha=fd;c.fillStyle='#010301';c.beginPath();c.moveTo(x,hy-hh);c.bezierCurveTo(x+hw*1.4,hy-hh*0.5,x+hw*1.3,hy+hh*0.7,x,hy+hh);c.bezierCurveTo(x-hw*1.3,hy+hh*0.7,x-hw*1.4,hy-hh*0.5,x,hy-hh);c.fill();
  c.globalCompositeOperation='lighter';c.strokeStyle=hue;c.lineWidth=1;c.globalAlpha=0.35*fd;c.stroke();
  dg(hc,x,hy,hh*1.7,0.3*fd*pu);dg(hc,x,hy+hh*0.1,hh*0.75,0.75*fd*pu);c.globalAlpha=0.9*fd*pu;c.fillStyle=hc;c.beginPath();c.ellipse(x,hy+hh*0.12,hw*0.42,hh*0.34,0,0,TAU);c.fill();
  c.globalCompositeOperation='source-over';}
function groveCanopy(c,b,x,y,rx,ry,hue,t,fd,fl){if(!b.gv){const Bk=[],Lv=[];let sd=7;const rn=()=>{sd=(sd*9301+49297)%233280;return sd/233280;};
    for(let k=0;k<16;k++){const an=Math.PI+0.1+k*(Math.PI-0.2)/15;Bk.push([Math.cos(an)*0.92+(rn()-0.5)*0.06,-0.36+Math.sin(an)*0.56+(rn()-0.5)*0.06,0.2+rn()*0.07]);}
    for(let k=0;k<12;k++){const a=rn()*TAU,d=Math.sqrt(rn());Bk.push([Math.cos(a)*d*0.6,-0.4+Math.sin(a)*d*0.34,0.24+rn()*0.08]);}
    Bk.push([-0.62,-0.14,0.22],[0.62,-0.14,0.22],[-0.3,-0.06,0.24],[0.3,-0.06,0.24],[0,-0.1,0.26]);
    for(let k=0;k<16;k++){const q=Bk[k],an=Math.atan2((q[1]+0.36)*1.6,q[0]);for(let j=0;j<4;j++)Lv.push([k,an+(j-1.5)*0.6+(rn()-0.5)*0.5,0.8+rn()*0.18,7+rn()*4]);}
    b.gv={B:Bk,L:Lv};}
  const GB=b.gv.B,P=k=>{const q=GB[k];return[x+q[0]*rx+Math.sin(t*0.8+k*1.3)*1.8,y+q[1]*ry+Math.cos(t*0.7+k)*1.2,q[2]*ry];},
    path=()=>{c.beginPath();for(let k=0;k<GB.length;k++){const q=P(k);c.moveTo(q[0]+q[2],q[1]);c.arc(q[0],q[1],q[2],0,TAU);}};
  for(const L of b.gv.L){const q=P(L[0]),lx=q[0]+Math.cos(L[1])*q[2]*L[2],ly=q[1]+Math.sin(L[1])*q[2]*L[2],lit=Math.cos(L[1]+2.3)>0.2;leaf(c,lx,ly,L[1]+Math.sin(t*1.2+L[0])*0.06,L[3],L[3]*0.55,'#04100a',lit?'#2c6a40':'#0c2214',0.95*fd);}
  const rg=c.createLinearGradient(x-rx,y-ry*1.2,x+rx*0.7,y+ry*0.1);rg.addColorStop(0,rgba(hue,0.6));rg.addColorStop(0.45,rgba(hue,0.2));rg.addColorStop(1,rgba(hue,0));
  path();c.globalCompositeOperation='lighter';c.globalAlpha=fd;c.strokeStyle=rg;c.lineWidth=3;c.stroke();
  c.globalCompositeOperation='source-over';c.fillStyle=fl?'#2a4a30':'#04100a';c.fill();
  c.save();c.clip();const vg=c.createRadialGradient(x-rx*0.4,y-ry*0.9,ry*0.1,x-rx*0.1,y-ry*0.45,rx*1.1);vg.addColorStop(0,'rgba(44,106,64,0.5)');vg.addColorStop(0.5,'rgba(22,58,34,0.3)');vg.addColorStop(1,'rgba(4,16,10,0)');c.fillStyle=vg;c.fillRect(x-rx*1.3,y-ry*1.4,rx*2.6,ry*1.8);
  for(let k=16;k<GB.length;k++){const q=P(k),R=q[2];c.fillStyle='rgba(1,6,3,0.4)';c.beginPath();c.arc(q[0],q[1],R,0.15,Math.PI*0.85);c.arc(q[0]+R*0.08,q[1]-R*0.3,R*0.98,Math.PI*0.85,0.15,true);c.fill();
    c.globalCompositeOperation='lighter';c.strokeStyle=hue;c.lineWidth=1;c.globalAlpha=0.1*fd;c.beginPath();c.arc(q[0],q[1],R*0.96,Math.PI*1.12,Math.PI*1.55);c.stroke();c.globalCompositeOperation='source-over';c.globalAlpha=fd;}
  c.globalCompositeOperation='lighter';for(let k=0;k<14;k++){const q=P(16+k%(GB.length-16)),px=q[0]+Math.cos(k*2.4)*q[2]*0.6,py=q[1]+Math.sin(k*1.7)*q[2]*0.5;dg(k%3?hue:COL.pale,px,py,3.5+2*Math.sin(t*3+k),0.6*fd*(0.45+0.55*Math.sin(t*1.7+k*2.3)));}
  c.restore();
  c.globalCompositeOperation='lighter';
  for(let k=0;k<6;k++){const u=k-2.5,sx=x+u*rx*0.3,sy=y-ry*0.04+Math.abs(u)*ry*0.02,L=24+(k*17)%30,ex=sx+Math.sin(t*1.2+k)*5,ey=sy+L;c.strokeStyle=hue;c.lineWidth=1;c.globalAlpha=0.22*fd;c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(sx,sy+L*0.6,ex,ey);c.stroke();dg(k%2?COL.pale:hue,ex,ey,5,0.6*fd*(0.6+0.4*Math.sin(t*2.4+k)));}
  c.globalCompositeOperation='source-over';}
function drawGrove(b){const c=ctx,B=CONFIG.BOSS,s=b.sc,rx=B.rx*s,ry=B.ry*s,fl=b.flash>0,t=b.t,fd=b.fade,hue=b.enr?COL.coral:'#a8ffb0',x=b.x,y=b.y,l=b.lure;
  c.globalCompositeOperation='source-over';c.globalAlpha=0.85*fd;c.drawImage(glow(DARK),x-rx*2.2,y-ry*2.2,rx*4.4,ry*4.4);
  groveRoots(c,x,y,rx,ry,hue,t,fd);groveCrown(c,x,y,rx,ry,t,fd);groveTrunk(c,b,x,y,rx,ry,hue,t,fd,fl);groveCanopy(c,b,x,y,rx,ry,hue,t,fd,fl);
  c.globalCompositeOperation='lighter';for(let k=0;k<10;k++){const an=t*(0.22+0.05*(k%3))+k*TAU/10,fx=x+Math.cos(an)*rx*(1.1+0.15*Math.sin(t*0.7+k)),fy=y-ry*0.25+Math.sin(an*1.3+k)*ry*0.95;dg(COL.fly,fx,fy,6,0.55*fd*(0.5+0.5*Math.sin(t*4+k*1.7)));}
  const sx=x+Math.sin(t*0.7+2)*4,sy=y-ry*1.38,cx=sx+(l.x-sx)*0.2,cy=(sy+l.y)/2+10;c.globalCompositeOperation='source-over';c.lineCap='round';c.globalAlpha=0.95*fd;c.strokeStyle='#04100a';c.lineWidth=2.5;c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(cx,cy,l.x,l.y);c.stroke();
  c.globalCompositeOperation='lighter';c.strokeStyle=hue;c.lineWidth=1;c.globalAlpha=0.35*fd;c.stroke();c.lineCap='butt';c.globalCompositeOperation='source-over';
  leaf(c,(sx+cx)/2,(sy+cy)/2,-0.8,10,4,'#0b2414','#1f5230',0.9*fd);
  drawLure(l,t,fd);}
/* 하늘고래: 별먼지가 비치는 몸, 오로라 물결 꼬리, 등의 별자리(약점이 옮겨 다닌다), 숨구멍의 별 물보라 */
function whalePath(c,x,y,rx,ry,tail){c.beginPath();c.moveTo(x+rx*1.05,y-ry*0.05);c.quadraticCurveTo(x+rx*0.85,y-ry*0.95,x+rx*0.1,y-ry*0.9);c.quadraticCurveTo(x-rx*0.7,y-ry*0.75,x-rx*1.05,y-ry*0.1+tail*0.4);
  c.quadraticCurveTo(x-rx*1.25,y+tail*0.6-ry*0.25,x-rx*1.55,y+tail-ry*0.55);c.quadraticCurveTo(x-rx*1.4,y+tail,x-rx*1.6,y+tail+ry*0.4);c.quadraticCurveTo(x-rx*1.2,y+tail*0.5+ry*0.1,x-rx*1.0,y+ry*0.25+tail*0.3);
  c.quadraticCurveTo(x-rx*0.4,y+ry*0.9,x+rx*0.4,y+ry*0.75);c.quadraticCurveTo(x+rx*1.0,y+ry*0.6,x+rx*1.05,y-ry*0.05);c.closePath();}
function drawWhale(b){const c=ctx,B=CONFIG.BOSS,s=b.sc,rx=B.rx*s*1.35,ry=B.ry*s*0.78,fl=b.flash>0,t=b.t,fd=b.fade,hue=b.enr?COL.coral:'#a8d8ff',bob=Math.sin(t*0.9)*6,x=b.x,y=b.y+bob,pts=[],tail=Math.sin(t*1.3)*ry*0.35;for(let i=0;i<5;i++)pts.push(choirPt(b,i));
  if(!b.wst){b.wst=[];for(let k=0;k<54;k++)b.wst.push([rnd(-1.5,1.05),rnd(-0.9,0.85),rnd(0.8,1.9),rnd(TAU)]);}
  c.globalCompositeOperation='source-over';c.globalAlpha=0.85*fd;c.drawImage(glow(DARK),x-rx*1.8,y-ry*2.2,rx*3.6,ry*4.4);
  c.globalCompositeOperation='lighter';for(let k=0;k<3;k++){const P=[];for(let q=0;q<=12;q++){const f=q/12;P.push([x-rx*1.5-f*rx*1.6,y+tail*(1-f*0.6)-ry*0.05+(k-1)*ry*0.22*(0.4+f)+Math.sin(t*1.3-f*4+k)*ry*0.12*f]);}c.fillStyle=[hue,'#c8b8ff','#9ff0ff'][k];c.globalAlpha=0.07*fd;ribbon(c,P,ry*0.16,1);}
  whalePath(c,x,y,rx,ry,tail);const g=c.createLinearGradient(x,y-ry,x,y+ry);g.addColorStop(0,fl?'#3a4a6a':'#0e1f44');g.addColorStop(0.6,fl?'#2a3a5a':'#060f26');g.addColorStop(1,fl?'#22304a':'#0b1a36');c.globalCompositeOperation='source-over';c.globalAlpha=0.95*fd;c.fillStyle=g;c.fill();
  c.save();c.clip();c.globalCompositeOperation='lighter';dg(hue,x+rx*0.15,y-ry*0.15,rx*0.75,0.16*fd);dg('#c8b8ff',x-rx*0.55,y+ry*0.05,rx*0.5,0.12*fd);c.fillStyle='#ffffff';
  for(const q of b.wst){c.globalAlpha=fd*(0.2+0.4*(0.5+0.5*Math.sin(t*2+q[3])));c.fillRect(x+q[0]*rx-q[2]/2,y+q[1]*ry-q[2]/2,q[2],q[2]);}c.restore();
  whalePath(c,x,y,rx,ry,tail);c.globalCompositeOperation='lighter';c.strokeStyle=hue;c.lineWidth=1.3;c.globalAlpha=(0.45+0.15*Math.sin(t*1.1))*fd;c.shadowColor=hue;c.shadowBlur=16;c.stroke();c.shadowBlur=0;
  c.globalAlpha=0.22*fd;c.lineWidth=1;c.beginPath();for(let k=0;k<6;k++){const yy=y+ry*(0.3+k*0.08);c.moveTo(x-rx*0.3+k*8,yy);c.quadraticCurveTo(x+rx*0.3,yy+ry*0.1,x+rx*0.85-k*rx*0.05,yy-ry*0.15-k*2);}c.stroke();
  const fw=Math.sin(t*1.6)*8;c.beginPath();c.moveTo(x+rx*0.15,y+ry*0.55);c.quadraticCurveTo(x+rx*0.05,y+ry*1.3+fw,x-rx*0.35,y+ry*1.35+fw*0.5);c.quadraticCurveTo(x-rx*0.1,y+ry*0.9,x-rx*0.15,y+ry*0.6);c.closePath();
  c.globalCompositeOperation='source-over';c.globalAlpha=0.9*fd;c.fillStyle='#081530';c.fill();c.globalCompositeOperation='lighter';c.globalAlpha=0.45*fd;c.stroke();
  c.globalAlpha=0.3*fd;c.setLineDash([2,5]);c.beginPath();for(let i=0;i<5;i++){const p=pts[i],q=pts[(i+1)%5];c.moveTo(p.x,p.y+bob);c.lineTo(q.x,q.y+bob);}c.stroke();c.setLineDash([]);
  for(let i=0;i<5;i++){const p=pts[i],px=p.x,py=p.y+bob,tw=0.7+0.3*Math.sin(t*2+i);dg(hue,px,py,16*tw,0.5*fd);c.globalAlpha=0.85*fd;c.strokeStyle='#ffffff';c.beginPath();c.moveTo(px-6*tw,py);c.lineTo(px+6*tw,py);c.moveTo(px,py-6*tw);c.lineTo(px,py+6*tw);c.stroke();dg('#ffffff',px,py,4,0.9*fd);}
  const ex=x+rx*0.74,ey=y-ry*0.12;dg(hue,ex,ey,ry*0.25,0.35*fd);c.globalCompositeOperation='source-over';c.globalAlpha=fd;c.fillStyle='#020610';c.beginPath();c.ellipse(ex,ey,6,4.5,0,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';c.strokeStyle=hue;c.globalAlpha=0.6*fd;c.stroke();c.fillStyle='#ffffff';c.globalAlpha=0.9*fd;c.beginPath();c.arc(ex+1.5,ey-1.2,1.4,0,TAU);c.fill();
  const bt=t%7;if(bt<2.2){for(let k=0;k<10;k++){const p=clamp((bt-k*0.06)/1.6,0,1);if(p<=0||p>=1)continue;const a=-Math.PI/2+(k-4.5)*0.13;dg(k%2?hue:'#ffffff',x+rx*0.42+Math.cos(a)*p*60,y-ry*0.9+Math.sin(a)*p*70+p*p*30,3+2*(1-p),0.7*(1-p)*fd);}}
  c.strokeStyle=hue;for(let k=1;k<=3;k++){c.globalAlpha=0.08*fd;c.beginPath();c.ellipse(x,y,rx*0.5*k+((t*30)%(rx*0.5)),ry*0.5*k+((t*30)%(ry*0.5)),0,0,TAU);c.stroke();}
  c.globalCompositeOperation='source-over';drawLure(b.lure,t,fd);}
/* 만월의 눈: 눈금이 새겨진 궤도(작은 달이 그 위를 돈다), 바다와 크레이터, 일식 동공 */
function moonEye(c,x,y,R,b,hue,t,fd,rage){const dx=S.mx-x,dy=S.my-y,dd=Math.hypot(dx,dy)||1,lk=R*0.1*Math.min(1,dd/300),px=x+dx/dd*lk,py=y+dy/dd*lk,ir=R*0.36,half=b.hp<=b.maxHp*0.5;
  c.globalCompositeOperation='source-over';const g=c.createRadialGradient(px,py,ir*0.3,x,y,ir);g.addColorStop(0,'rgba(10,12,24,0.95)');g.addColorStop(0.6,'rgba(36,42,72,0.75)');g.addColorStop(1,'rgba(36,42,72,0)');c.globalAlpha=fd;c.fillStyle=g;c.beginPath();c.arc(x,y,ir,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';c.strokeStyle=hue;c.lineWidth=1;c.globalAlpha=0.3*fd;c.beginPath();for(let k=0;k<44;k++){const an=k*TAU/44+t*0.05,r0=ir*0.52,r1=ir*(0.8+0.14*Math.sin(k*2.9));c.moveTo(px+Math.cos(an)*r0,py+Math.sin(an)*r0);c.lineTo(x+Math.cos(an)*r1,y+Math.sin(an)*r1);}c.stroke();
  const pr=ir*(half?0.5:0.4)*(1+0.04*Math.sin(t*1.6)),da=t*0.6;dg(rage?COL.coral:'#ffffff',px,py,pr*2.2,0.45*fd);c.globalAlpha=0.9*fd;c.strokeStyle='#ffffff';c.lineWidth=1.5;c.beginPath();c.arc(px,py,pr*1.05,0,TAU);c.stroke();
  dg('#ffffff',px+Math.cos(da)*pr*1.05,py+Math.sin(da)*pr*1.05,pr*0.5,0.8*fd);
  c.globalCompositeOperation='source-over';c.globalAlpha=fd;c.fillStyle='#000000';c.beginPath();c.arc(px,py,pr,0,TAU);c.fill();}
function drawFullMoon(b){const c=ctx,B=CONFIG.BOSS,s=b.sc,R=B.ry*s*1.05,fl=b.flash>0,t=b.t,fd=b.fade,rage=b.enr,hue=rage?COL.coral:'#e8ecff',x=b.x,y=b.y,OA=B.rx+46,OB=B.ry+46;
  if(!b.cr){b.cr=[];for(let k=0;k<13;k++)b.cr.push({a:rnd(TAU),d:rnd(0.2,0.88),r:rnd(0.05,0.13)});}if(!b.mr){b.mr=[];for(let k=0;k<5;k++)b.mr.push({a:rnd(TAU),d:rnd(0.1,0.55),r:rnd(0.22,0.38)});}
  c.globalCompositeOperation='source-over';c.globalAlpha=0.85*fd;c.drawImage(glow(DARK),x-R*2.4,y-R*2.4,R*4.8,R*4.8);
  c.globalCompositeOperation='lighter';dg(hue,x,y,R*2.3,0.18*fd);c.strokeStyle=hue;c.lineWidth=1;c.globalAlpha=0.22*fd;c.beginPath();c.ellipse(x,y,OA,OB,0,0,TAU);c.stroke();
  c.globalAlpha=0.26*fd;c.beginPath();for(let k=0;k<96;k++){const an=k*TAU/96,L=k%8?4:9,ca=Math.cos(an),sa=Math.sin(an);c.moveTo(x+ca*OA,y+sa*OB);c.lineTo(x+ca*(OA+L),y+sa*(OB+L));}c.stroke();
  c.fillStyle=hue;for(let k=0;k<4;k++){const an=k*Math.PI/2+Math.PI/4,px=x+Math.cos(an)*(OA+18),py=y+Math.sin(an)*(OB+18);c.globalAlpha=0.5*fd;c.beginPath();c.moveTo(px,py-4);c.lineTo(px+2.6,py);c.lineTo(px,py+4);c.lineTo(px-2.6,py);c.closePath();c.fill();}
  drawGaze(b,b.hp<=b.maxHp*0.5);
  c.globalCompositeOperation='source-over';const g=c.createRadialGradient(x-R*0.35,y-R*0.38,R*0.05,x,y,R);g.addColorStop(0,fl?'#ffffff':'#aab3c9');g.addColorStop(0.55,fl?'#d0d4e8':'#5f6780');g.addColorStop(1,fl?'#9aa0b8':'#20253a');c.globalAlpha=fd;c.fillStyle=g;c.beginPath();c.arc(x,y,R,0,TAU);c.fill();
  for(const q of b.mr){const mx=x+Math.cos(q.a)*R*q.d,my=y+Math.sin(q.a)*R*q.d,mR=R*q.r,mg=c.createRadialGradient(mx,my,0,mx,my,mR);mg.addColorStop(0,'rgba(22,26,42,0.5)');mg.addColorStop(1,'rgba(22,26,42,0)');c.fillStyle=mg;c.beginPath();c.arc(mx,my,mR,0,TAU);c.fill();}
  c.lineWidth=1;for(const q of b.cr){const cx=x+Math.cos(q.a)*R*q.d,cy=y+Math.sin(q.a)*R*q.d,cr=R*q.r;c.globalAlpha=0.2*fd;c.fillStyle='#161a28';c.beginPath();c.arc(cx,cy,cr,0,TAU);c.fill();
    c.globalAlpha=0.4*fd;c.strokeStyle='#dfe4f4';c.beginPath();c.arc(cx,cy,cr,-0.25,Math.PI*0.7);c.stroke();c.globalAlpha=0.35*fd;c.strokeStyle='#0a0c16';c.beginPath();c.arc(cx,cy,cr,Math.PI*0.85,Math.PI*1.7);c.stroke();}
  const lg=c.createRadialGradient(x+R*0.2,y+R*0.2,R*0.45,x,y,R);lg.addColorStop(0,'rgba(5,7,14,0)');lg.addColorStop(1,'rgba(5,7,14,0.6)');c.globalAlpha=fd;c.fillStyle=lg;c.beginPath();c.arc(x,y,R,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';c.globalAlpha=(0.45+0.2*Math.sin(t*1.3))*fd;c.strokeStyle=hue;c.lineWidth=1.4;c.shadowColor=hue;c.shadowBlur=22;c.beginPath();c.arc(x,y,R,0,TAU);c.stroke();c.shadowBlur=0;
  moonEye(c,x,y,R,b,hue,t,fd,rage);drawLure(b.lure,t,fd);}
/* 별을 삼키는 자: 뒤쪽 원반 → 휘어 보이는 빛 → 사건의 지평선 → 앞쪽 원반, 삼켜지는 별에서 흘러드는 조석 물줄기 */
function eaterBand(c,x,y,R,k,front,t,fd){const cols=['#fff3e0','#ffd08a','#ff9de2','#d8a8ff','#9fb8ff'],f=1.3+k*0.34,A=R*f*1.6,Bm=R*f*0.38,hx=hexRgb(cols[k]),a=(0.38-k*0.05)*fd*(front?1:0.75),g=c.createLinearGradient(x-A,y,x+A,y);
  g.addColorStop(0,'rgba('+hx+','+a.toFixed(3)+')');g.addColorStop(0.5,'rgba('+hx+','+(a*0.6).toFixed(3)+')');g.addColorStop(1,'rgba('+hx+','+(a*0.25).toFixed(3)+')');
  c.strokeStyle=g;c.lineWidth=5.5-k*0.8;c.globalAlpha=1;c.beginPath();c.ellipse(x,y,A,Bm,-0.18,front?0:Math.PI,front?Math.PI:TAU);c.stroke();
  c.strokeStyle=cols[k];c.lineWidth=1;c.globalAlpha=(0.3-k*0.04)*fd*(front?1:0.7);c.setLineDash([10+k*6,14+k*5]);c.lineDashOffset=-t*(70-k*10);c.stroke();c.setLineDash([]);}
function eaterLens(c,x,y,R,t,fd,top){const cols=['#fff3e0','#ffd08a','#ff9de2'];for(let k=0;k<3;k++){c.strokeStyle=cols[k];c.lineWidth=top?3-k*0.7:1.5-k*0.4;c.globalAlpha=(top?0.5-k*0.12:0.25-k*0.06)*fd*(0.85+0.15*Math.sin(t*3+k));c.beginPath();
    if(top)c.arc(x,y,R*(1.12+k*0.12),Math.PI*1.02-0.18,Math.PI*1.98-0.18);else c.arc(x,y,R*(1.07+k*0.07),Math.PI*0.08-0.18,Math.PI*0.92-0.18);c.stroke();}}
function drawStarEater(b){const c=ctx,B=CONFIG.BOSS,s=b.sc,R=B.ry*s*0.62,fl=b.flash>0,t=b.t,fd=b.fade,hue=b.enr?COL.coral:'#d8a8ff',x=b.x,y=b.y,l=b.lure;
  c.globalCompositeOperation='source-over';c.globalAlpha=0.9*fd;c.drawImage(glow(DARK),x-R*4,y-R*4,R*8,R*8);
  drawGaze(b,true);c.globalCompositeOperation='lighter';dg('#ffb07a',x,y,R*2.8,0.22*fd);dg(hue,x,y,R*1.8,0.32*fd);
  for(let k=4;k>=0;k--)eaterBand(c,x,y,R,k,false,t,fd);
  eaterLens(c,x,y,R,t,fd,true);
  c.globalCompositeOperation='source-over';c.globalAlpha=fd;c.fillStyle=fl?'#2a1838':'#000000';c.beginPath();c.arc(x,y,R,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';c.strokeStyle='#fff3e0';c.lineWidth=2;c.globalAlpha=(0.75+0.2*Math.sin(t*4))*fd;c.shadowColor='#ffd08a';c.shadowBlur=22;c.beginPath();c.arc(x,y,R*1.02,0,TAU);c.stroke();c.shadowBlur=0;
  c.lineWidth=1;c.globalAlpha=0.35*fd;c.beginPath();c.arc(x,y,R*1.08,0,TAU);c.stroke();
  for(let k=4;k>=0;k--)eaterBand(c,x,y,R,k,true,t,fd);
  eaterLens(c,x,y,R,t,fd,false);
  for(let k=0;k<26;k++){const p=(t*0.15+k*0.07)%1,an=k*TAU/26+t*(0.6+0.3*(k%3))+p*2.5,rr=R*(1.4+((k*13)%10)/10*1.6)*(1-p*0.55);dg(k%4?'#ffd08a':'#ffffff',x+Math.cos(an)*rr*1.6,y+Math.sin(an)*rr*0.42,2+((k*7)%3),0.75*fd*Math.min(1,(1-p)*3));}
  const ld=Math.hypot(x-l.x,y-l.y)||1,nx=-(y-l.y)/ld,ny=(x-l.x)/ld;for(let k=0;k<14;k++){const p=(k/14+t*0.4)%1,bend=Math.sin(p*Math.PI)*40;dg(k%2?'#ffd08a':'#ffffff',l.x+(x-l.x)*p+nx*bend,l.y+(y-l.y)*p+ny*bend,1+2.5*(1-p),0.5*(1-p)*fd);}
  c.globalCompositeOperation='source-over';drawLure(l,t,fd);}
const BOSS_DRAW={leviathan:drawLeviathan,watcher:drawWatcher,choir:drawChoir,grove:drawGrove,whale:drawWhale,moon:drawFullMoon,eater:drawStarEater};
function drawBoss(){const b=run.boss;if(!b||b.fade<=0)return;const f=BOSS_DRAW[BOSS_KINDS[b.kind].draw]||drawLeviathan,c=ctx;c.save();f(b);c.restore();
  c.globalCompositeOperation='source-over';c.globalAlpha=1;c.setLineDash([]);c.shadowBlur=0;c.lineCap='butt';}
