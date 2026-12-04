'use strict';
/* ABYSS LANTERN — 다듬은 생물 그림.
   심연의 기본 생물을 새로 그리고, 다른 맵의 납작한 그림 몇 가지를 바꾼다.
   공통 결: 어둡고 반투명한 몸 + 생물 고유 색의 가는 윤곽과 발광점 + 작은 반사광. */
const BX={
  /* 반투명 몸 채우기: 고유 색을 아주 옅게 깔고, 위에 어두운 막을 한 번 더 */
  body(c,a,col,k){c.globalAlpha=a*(k||0.34);c.fillStyle=col;c.fill();},
  edge(c,a,col,w,k){c.globalAlpha=a*(k||0.9);c.strokeStyle=col;c.lineWidth=w||1;c.stroke();},
  dot(c,x,y,r,col,a){c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();},
  glint(c,x,y,r,a0,a1,al){c.globalAlpha=al;c.strokeStyle='#ffffff';c.lineWidth=Math.max(0.8,r*0.18);c.beginPath();c.arc(x,y,r,a0,a1);c.stroke();},
  lit(c){c.globalCompositeOperation='lighter';},
  over(c){c.globalCompositeOperation='source-over';}
};
function warnCol(o,col){return o.st===1&&Math.floor(o.age*30)%2?'#ffffff':col;}

/* ---------- 심연 ---------- */
/* 해파리 · 프리즘 해파리: 맥동하는 종, 가장자리 발광점, 안쪽 생식소 고리, 주름 입팔과 가는 촉수 */
DRAW.ajelly=function(c,o,R,col,a){const pj=o.type==='prismj';col=warnCol(o,col);
  const t=o.age,p=(t*0.45+o.ph/TAU)%1,sq=1-0.22*Math.exp(-p*6),bw=R*sq,bh=R*(1.18-sq*0.24),L=2-sq;
  c.save();c.translate(o.x,o.y);c.rotate(o.ang+Math.PI/2);c.lineCap='round';
  /* 촉수 */
  c.lineWidth=0.7;for(let k=0;k<6;k++){const x0=(-0.75+0.3*k)*bw;c.strokeStyle=pj?HUES[(k*2+Math.floor(t*6))%12]:col;c.globalAlpha=a*0.42;c.beginPath();c.moveTo(x0,R*0.02);
    for(let s=1;s<=7;s++)c.lineTo(x0*(1-s*0.05)+Math.sin(t*3.6+k*1.3+s*0.75)*R*0.07*s,s*R*0.34*L);c.stroke();}
  /* 주름 입팔 */
  c.strokeStyle=col;c.lineWidth=Math.max(1.2,R*0.13);c.globalAlpha=a*0.5;c.beginPath();
  for(const sd of[-1,1]){c.moveTo(sd*bw*0.14,R*0.04);for(let s=1;s<=5;s++)c.lineTo(sd*bw*0.14+Math.sin(t*2.6+s*1.15+sd)*R*0.2,s*R*0.27*L);}c.stroke();
  /* 종 */
  c.beginPath();c.ellipse(0,0,bw,bh,0,Math.PI,TAU);
  for(let k=0;k<8;k++){const x0=bw-k*bw/4;c.quadraticCurveTo(x0-bw/8,R*0.17,x0-bw/4,0);}c.closePath();
  const g=c.createRadialGradient(0,-bh*0.55,0,0,-bh*0.3,bw*1.15);g.addColorStop(0,'#ffffff');g.addColorStop(0.35,col);g.addColorStop(1,col);
  c.globalAlpha=a*0.3;c.fillStyle=g;c.fill();c.globalAlpha=a*0.22;c.fillStyle='#02060c';c.fill();BX.edge(c,a,col,1.1,0.85);
  /* 생식소 고리 */
  BX.lit(c);c.strokeStyle=col;c.lineWidth=Math.max(0.9,R*0.09);for(let k=0;k<4;k++){const an=Math.PI+(k+0.5)*Math.PI/4,cx=Math.cos(an)*bw*0.42,cy=Math.sin(an)*bh*0.42;c.globalAlpha=a*0.7;c.beginPath();c.arc(cx,cy,R*0.16,an+0.6,an+0.6+Math.PI*1.4);c.stroke();}
  /* 가장자리 발광점 */
  for(let k=0;k<7;k++){const x=-bw*0.9+k*bw*0.3,b=0.5+0.5*Math.sin(t*5-k*0.9);BX.dot(c,x,R*0.08,Math.max(0.7,R*0.07),pj?HUES[(k*2+Math.floor(t*8))%12]:col,a*(0.45+0.55*b));}
  dg(col,0,-bh*0.4,R*1.1,a*0.35);BX.over(c);
  BX.glint(c,-bw*0.15,-bh*0.15,bw*0.72,Math.PI*1.12,Math.PI*1.45,a*0.55);
  c.restore();};
/* 장어: 흔적을 따라 가늘어지는 몸, 옆줄 발광점, 등지느러미, 머리와 눈 */
DRAW.aeel=function(c,o,R,col,a){const tr=o.tr,t=o.age;if(!tr||tr.length<6){BX.dot(c,o.x,o.y,R*0.75,col,a);return;}
  const P=[];for(let k=0;k<tr.length;k+=2)P.push([tr[k],tr[k+1]]);P.push([o.x,o.y]);const n=P.length,N=pnorm(P);
  c.globalAlpha=a*0.32;c.fillStyle=col;ribbon(c,P,1,R*1.9,N);c.globalAlpha=a*0.4;c.fillStyle='#02070c';ribbon(c,P,0.6,R*1.4,N);
  /* 등지느러미 */
  c.strokeStyle=col;c.lineWidth=0.8;c.globalAlpha=a*0.55;c.beginPath();for(let i=1;i<n;i++){const w=(0.5+R*0.8*i/n)+Math.sin(t*9-i*0.9)*0.8;const x=P[i][0]+N[i][0]*w,y=P[i][1]+N[i][1]*w;i>1?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();
  /* 옆줄 */
  c.lineWidth=Math.max(1,R*0.18);c.globalAlpha=a*0.9;c.beginPath();c.moveTo(P[0][0],P[0][1]);for(let i=1;i<n;i++)c.lineTo(P[i][0],P[i][1]);c.stroke();
  BX.lit(c);for(let i=1;i<n-1;i+=2){const b=0.5+0.5*Math.sin(t*7-i);const w=R*0.45*i/n;BX.dot(c,P[i][0]-N[i][0]*w,P[i][1]-N[i][1]*w,Math.max(0.6,R*0.1),'#ffffff',a*(0.35+0.5*b));}
  BX.over(c);
  /* 머리 */
  c.save();c.translate(o.x,o.y);c.rotate(o.ang);c.beginPath();c.ellipse(R*0.1,0,R*0.85,R*0.52,0,0,TAU);c.globalAlpha=a;c.fillStyle='#06121a';c.fill();BX.edge(c,a,col,1.1,0.95);
  BX.dot(c,R*0.45,-R*0.16,Math.max(0.8,R*0.14),'#ffffff',a);BX.lit(c);dg(col,R*0.45,-R*0.16,R*0.8,a*0.55);BX.over(c);c.restore();};
/* 다터(초롱물고기): 매끈한 몸, 갈라진 꼬리, 배의 발광점. 돌진 전엔 깜빡이고, 돌진 중엔 꼬리 잔상 */
DRAW.adarter=function(c,o,R,col,a){const t=o.age,w=warnCol(o,col),sw=Math.sin(t*(o.st===2?26:11)+o.ph)*0.28;
  c.save();c.translate(o.x,o.y);c.rotate(o.ang);
  if(o.st===2){c.strokeStyle=col;c.lineWidth=1;for(let k=0;k<3;k++){c.globalAlpha=a*(0.35-k*0.1);c.beginPath();c.moveTo(-R*(1.4+k*0.9),(k-1)*R*0.35);c.lineTo(-R*(3.2+k*1.2),(k-1)*R*0.35);c.stroke();}}
  /* 꼬리 */
  c.save();c.translate(-R*0.85,0);c.rotate(sw);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-R*0.5,-R*0.2,-R*0.95,-R*0.7);c.quadraticCurveTo(-R*0.62,0,-R*0.95,R*0.7);c.quadraticCurveTo(-R*0.5,R*0.2,0,0);
  c.globalAlpha=a*0.6;c.fillStyle=w;c.fill();c.restore();
  /* 몸 */
  c.beginPath();c.moveTo(R*1.45,0);c.bezierCurveTo(R*1.1,-R*0.78,-R*0.4,-R*0.72,-R*0.95,-R*0.08);c.lineTo(-R*0.95,R*0.08);c.bezierCurveTo(-R*0.4,R*0.72,R*1.1,R*0.78,R*1.45,0);
  const g=c.createLinearGradient(0,-R*0.7,0,R*0.7);g.addColorStop(0,'#06121a');g.addColorStop(0.6,'#0d2a30');g.addColorStop(1,w);c.globalAlpha=a;c.fillStyle=g;c.fill();BX.edge(c,a,w,1,0.9);
  /* 등지느러미 */
  c.beginPath();c.moveTo(R*0.1,-R*0.55);c.lineTo(-R*0.25,-R*1.05);c.lineTo(-R*0.5,-R*0.45);c.globalAlpha=a*0.55;c.fillStyle=w;c.fill();
  /* 배 발광점 */
  BX.lit(c);for(let k=0;k<4;k++)BX.dot(c,R*(0.8-k*0.45),R*0.42-k*R*0.04,Math.max(0.6,R*0.1),w,a*(0.6+0.4*Math.sin(t*6+k)));
  BX.dot(c,R*0.85,-R*0.15,Math.max(0.8,R*0.15),'#ffffff',a);dg(w,R*0.3,0,R*1.6,a*0.25);BX.over(c);
  if(o.st===1){c.globalAlpha=a*0.7;c.strokeStyle='#ffffff';c.lineWidth=1;c.beginPath();c.arc(0,0,R*(1.9-((t*4)%1)*0.8),0,TAU);c.stroke();}
  c.restore();};
/* 포자낭(방산충): 투명한 껍질의 그물무늬, 가는 가시와 끝의 빛, 안에서 도는 씨앗 셋 */
DRAW.aspore=function(c,o,R,col,a){const t=o.age,rot=t*0.35+o.ph;c.save();c.translate(o.x,o.y);
  c.strokeStyle=col;c.lineWidth=0.7;c.globalAlpha=a*0.55;c.beginPath();for(let k=0;k<14;k++){const an=rot+k*TAU/14,l=R*(1.32+0.12*Math.sin(t*2+k));c.moveTo(Math.cos(an)*R*0.92,Math.sin(an)*R*0.92);c.lineTo(Math.cos(an)*l,Math.sin(an)*l);}c.stroke();
  c.beginPath();c.arc(0,0,R*0.95,0,TAU);const g=c.createRadialGradient(-R*0.3,-R*0.3,0,0,0,R);g.addColorStop(0,'#ffffff');g.addColorStop(0.3,col);g.addColorStop(1,'#02080a');c.globalAlpha=a*0.32;c.fillStyle=g;c.fill();BX.edge(c,a,col,1.1,0.85);
  c.globalAlpha=a*0.45;c.lineWidth=0.6;polyPath(c,0,0,6,R*0.72,rot);c.stroke();c.beginPath();for(let k=0;k<6;k++){const an=rot+k*TAU/6;c.moveTo(Math.cos(an)*R*0.72,Math.sin(an)*R*0.72);c.lineTo(Math.cos(an)*R*0.95,Math.sin(an)*R*0.95);}c.stroke();
  BX.lit(c);for(let k=0;k<14;k++){const an=rot+k*TAU/14,l=R*(1.32+0.12*Math.sin(t*2+k));BX.dot(c,Math.cos(an)*l,Math.sin(an)*l,0.8,col,a*0.8);}
  for(let k=0;k<3;k++){const an=-t*0.9+k*TAU/3;const x=Math.cos(an)*R*0.38,y=Math.sin(an)*R*0.38;dg(col,x,y,R*0.45,a*0.5);BX.dot(c,x,y,Math.max(1,R*0.15),'#ffffff',a*0.9);}
  BX.over(c);BX.glint(c,0,0,R*0.78,3.6,4.3,a*0.5);c.restore();};
/* 방패게: 옆으로 걷는 둥근 게. 집게 둘, 눈자루, 걸음마다 움직이는 다리. 방패를 세우면 육각 결계가 감싼다 */
DRAW.ashell=function(c,o,R,col,a){const t=o.age,sh=o.shield,wk=Math.sin(t*10+o.ph),tilt=clamp((o.vx||0)*0.025,-0.3,0.3);c.save();c.translate(o.x,o.y);c.rotate(tilt);c.lineCap='round';
  c.strokeStyle=col;c.lineWidth=1.1;c.globalAlpha=a*0.75;c.beginPath();
  for(const sd of[-1,1])for(let k=0;k<3;k++){const by=R*(-0.02+k*0.26),ph=wk*(k%2?1:-1)*0.16;c.moveTo(sd*R*0.78,by);c.lineTo(sd*R*(1.16+ph),by-R*0.14);c.lineTo(sd*R*(1.3+ph),by+R*0.3);}c.stroke();
  for(const sd of[-1,1]){const cx=sd*R*0.98,cy=-R*0.8+Math.sin(t*3+sd)*R*0.06;
    c.globalAlpha=a*0.85;c.strokeStyle=col;c.lineWidth=1.3;c.beginPath();c.moveTo(sd*R*0.55,-R*0.32);c.quadraticCurveTo(sd*R*1.0,-R*0.38,cx,cy+R*0.16);c.stroke();
    c.beginPath();c.ellipse(cx,cy,R*0.27,R*0.2,sd*0.5,0,TAU);c.globalAlpha=a;c.fillStyle='#0c1f22';c.fill();BX.edge(c,a,col,0.9,0.9);
    c.globalAlpha=a;c.strokeStyle='#061412';c.lineWidth=1.1;c.beginPath();c.moveTo(cx+sd*R*0.05,cy-R*0.2);c.lineTo(cx-sd*R*0.06,cy+R*0.02);c.stroke();}
  c.beginPath();c.moveTo(-R*0.98,-R*0.02);c.bezierCurveTo(-R*0.92,-R*0.78,R*0.92,-R*0.78,R*0.98,-R*0.02);c.bezierCurveTo(R*0.82,R*0.62,-R*0.82,R*0.62,-R*0.98,-R*0.02);
  const g=c.createRadialGradient(-R*0.2,-R*0.35,0,0,-R*0.1,R*1.05);g.addColorStop(0,sh?'#ffffff':'#2e6260');g.addColorStop(0.55,sh?col:'#12322f');g.addColorStop(1,'#061412');c.globalAlpha=a;c.fillStyle=g;c.fill();BX.edge(c,a,sh?'#ffffff':col,sh?1.6:1.1,0.95);
  c.globalAlpha=a*0.45;c.strokeStyle=col;c.lineWidth=0.7;c.beginPath();c.moveTo(-R*0.55,-R*0.18);c.quadraticCurveTo(0,R*0.05,R*0.55,-R*0.18);c.moveTo(-R*0.35,R*0.2);c.quadraticCurveTo(0,R*0.32,R*0.35,R*0.2);c.stroke();
  for(const sd of[-1,1]){c.globalAlpha=a*0.85;c.strokeStyle=col;c.lineWidth=0.9;c.beginPath();c.moveTo(sd*R*0.2,-R*0.5);c.lineTo(sd*R*0.27,-R*0.74);c.stroke();BX.lit(c);BX.dot(c,sd*R*0.27,-R*0.76,Math.max(0.9,R*0.11),'#ffffff',a);BX.over(c);}
  BX.glint(c,0,-R*0.05,R*0.62,3.6,4.3,a*0.45);c.restore();
  if(sh){c.save();c.translate(o.x,o.y);c.rotate(t*0.4);BX.lit(c);polyPath(c,0,0,6,R*1.6,0);c.globalAlpha=a*0.08;c.fillStyle='#ffffff';c.fill();c.globalAlpha=a*0.7;c.strokeStyle='#ffffff';c.lineWidth=1.2;c.stroke();
    c.globalAlpha=a*0.3;c.lineWidth=0.6;c.beginPath();for(let k=0;k<6;k++){const an=k*TAU/6;c.moveTo(Math.cos(an)*R*1.6,Math.sin(an)*R*1.6);c.lineTo(Math.cos(an+TAU/6)*R*0.85,Math.sin(an+TAU/6)*R*0.85);}c.stroke();BX.over(c);c.restore();}};
/* 기뢰 해파리: 투명한 공에 빗줄 무늬가 흐르고, 둘레 마디가 깜빡인다. 가운데 경고등이 맥동 */
DRAW.amine=function(c,o,R,col,a){const t=o.age,pu=0.5+0.5*Math.sin(t*5+o.ph),rot=t*0.25+o.ph;c.save();c.translate(o.x,o.y);
  c.beginPath();c.arc(0,0,R,0,TAU);const g=c.createRadialGradient(0,0,R*0.1,0,0,R);g.addColorStop(0,col);g.addColorStop(0.5,'#1c1206');g.addColorStop(1,'#0a0604');c.globalAlpha=a*0.85;c.fillStyle=g;c.fill();BX.edge(c,a,col,1.1,0.8);
  /* 빗줄 */
  c.save();c.beginPath();c.arc(0,0,R,0,TAU);c.clip();c.lineWidth=0.9;for(let k=0;k<4;k++){const sx=Math.cos(rot*2+k*Math.PI/4)*R;c.strokeStyle=HUES[(k*3+Math.floor(t*4))%12];c.globalAlpha=a*0.35;c.setLineDash([2,2.5]);c.lineDashOffset=-t*14;c.beginPath();c.ellipse(0,0,Math.abs(sx),R,0,0,TAU);c.stroke();}c.setLineDash([]);c.restore();
  /* 마디 */
  for(let k=0;k<6;k++){const an=rot+k*TAU/6,x0=Math.cos(an)*R,y0=Math.sin(an)*R,x1=Math.cos(an)*R*1.38,y1=Math.sin(an)*R*1.38;c.globalAlpha=a*0.8;c.strokeStyle=col;c.lineWidth=1.2;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();
    BX.lit(c);BX.dot(c,x1,y1,Math.max(1,R*0.13),(k+Math.floor(t*3))%6===0?'#ffffff':col,a*(0.6+0.4*pu));BX.over(c);}
  BX.lit(c);dg(col,0,0,R*(0.8+0.5*pu),a*(0.4+0.5*pu));BX.dot(c,0,0,R*(0.22+0.08*pu),'#fff4dc',a);BX.over(c);BX.glint(c,0,0,R*0.75,3.7,4.4,a*0.45);c.restore();};
/* 성게: 끝이 빛나는 가늘어지는 가시, 오돌토돌한 몸 */
DRAW.aurchin=function(c,o,R,col,a){const t=o.age,rot=t*0.2+o.ph;c.save();c.translate(o.x,o.y);
  for(let k=0;k<20;k++){const an=rot+k*TAU/20+Math.sin(t*1.5+k)*0.04,l=R*(k%2?1.25:1.6),ca=Math.cos(an),sa=Math.sin(an),px=-sa,py=ca,b=R*0.09;
    c.beginPath();c.moveTo(ca*R*0.7+px*b,sa*R*0.7+py*b);c.lineTo(ca*l,sa*l);c.lineTo(ca*R*0.7-px*b,sa*R*0.7-py*b);c.closePath();c.globalAlpha=a*0.85;c.fillStyle=k%2?'#3a4866':col;c.fill();
    BX.lit(c);BX.dot(c,ca*l,sa*l,0.9,col,a*(0.5+0.5*Math.sin(t*3+k*1.7)));BX.over(c);}
  c.beginPath();c.arc(0,0,R*0.78,0,TAU);const g=c.createRadialGradient(-R*0.25,-R*0.3,0,0,0,R*0.8);g.addColorStop(0,'#5a6a90');g.addColorStop(0.6,'#232c46');g.addColorStop(1,'#0c1020');c.globalAlpha=a;c.fillStyle=g;c.fill();BX.edge(c,a,col,1,0.6);
  c.fillStyle=col;for(let r0=0;r0<2;r0++)for(let k=0;k<8;k++){const an=-rot*0.5+k*TAU/8+r0*0.4;BX.dot(c,Math.cos(an)*R*(0.32+r0*0.26),Math.sin(an)*R*(0.32+r0*0.26),Math.max(0.6,R*0.05),col,a*0.55);}
  BX.glint(c,0,0,R*0.6,3.7,4.5,a*0.4);c.restore();};
/* 분열체: 둘로 갈라지는 세포. 막 사이 잘록한 목, 핵과 작은 소기관 */
DRAW.asplit=function(c,o,R,col,a){const t=o.age,w=Math.sin(t*3+o.ph)*R*0.12,d=R*0.38+w;c.save();c.translate(o.x,o.y);c.rotate(o.ph*0.3+Math.sin(t*0.5)*0.2);
  c.beginPath();c.arc(-d,0,R*0.72,0,TAU);c.arc(d,0,R*0.72,0,TAU);c.rect(-d,-R*(0.42-w/R*0.5),d*2,R*(0.84-w/R));
  const g=c.createRadialGradient(0,-R*0.3,0,0,0,R*1.3);g.addColorStop(0,'#ffffff');g.addColorStop(0.3,col);g.addColorStop(1,'#1a0814');c.globalAlpha=a*0.42;c.fillStyle=g;c.fill();
  c.globalAlpha=a*0.85;c.strokeStyle=col;c.lineWidth=1.1;c.beginPath();c.arc(-d,0,R*0.72,0.55,TAU-0.55);c.stroke();c.beginPath();c.arc(d,0,R*0.72,Math.PI+0.55,Math.PI-0.55);c.stroke();
  for(const sd of[-1,1]){const nx=sd*d+Math.sin(t*1.7+sd)*R*0.06;c.globalAlpha=a*0.7;c.fillStyle='#2a0c22';c.beginPath();c.arc(nx,0,R*0.26,0,TAU);c.fill();c.strokeStyle=col;c.lineWidth=0.7;c.stroke();
    BX.lit(c);BX.dot(c,nx,0,Math.max(0.9,R*0.09),'#ffffff',a);dg(col,nx,0,R*0.6,a*0.4);BX.over(c);}
  BX.lit(c);for(let k=0;k<5;k++){const an=t*0.8+k*1.9,x=Math.cos(an)*R*0.75,y=Math.sin(an*1.3)*R*0.35;BX.dot(c,x,y,0.8,col,a*0.6);}BX.over(c);
  BX.glint(c,-d,0,R*0.55,3.8,4.5,a*0.45);BX.glint(c,d,0,R*0.55,3.8,4.5,a*0.45);c.restore();};
/* 유령 해파리: 거의 투명한 종과 길게 흐르는 베일, 안쪽의 희미한 두 빛 */
DRAW.aphantom=function(c,o,R,col,a){const t=o.age;c.save();c.translate(o.x,o.y+Math.sin(t*1.4+o.ph)*R*0.15);c.lineCap='round';
  for(let k=0;k<3;k++){const x0=(k-1)*R*0.5;c.beginPath();c.moveTo(x0-R*0.18,0);for(let s=1;s<=6;s++)c.lineTo(x0+Math.sin(t*2+k*2+s*0.7)*R*0.22*s*0.35-R*0.18*(1-s/6),s*R*0.4);
    for(let s=6;s>=1;s--)c.lineTo(x0+Math.sin(t*2+k*2+s*0.7)*R*0.22*s*0.35+R*0.18*(1-s/6)*0.4,s*R*0.4);c.closePath();c.globalAlpha=a*0.16;c.fillStyle=col;c.fill();c.globalAlpha=a*0.35;c.strokeStyle=col;c.lineWidth=0.6;c.stroke();}
  c.beginPath();c.ellipse(0,0,R,R*1.05,0,Math.PI,TAU);c.quadraticCurveTo(R*0.5,R*0.25,0,R*0.12);c.quadraticCurveTo(-R*0.5,R*0.25,-R,0);
  const g=c.createRadialGradient(0,-R*0.5,0,0,-R*0.3,R*1.2);g.addColorStop(0,'#ffffff');g.addColorStop(0.5,col);g.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha=a*0.28;c.fillStyle=g;c.fill();BX.edge(c,a,col,0.9,0.55);
  BX.lit(c);for(const sd of[-1,1]){const b=0.5+0.5*Math.sin(t*2.2+sd);dg(col,sd*R*0.32,-R*0.45,R*0.5,a*(0.3+0.3*b));BX.dot(c,sd*R*0.32,-R*0.45,Math.max(0.8,R*0.1),'#ffffff',a*(0.5+0.4*b));}BX.over(c);
  BX.glint(c,0,0,R*0.82,3.5,4.2,a*0.4);c.restore();};
/* 아귀: 둥근 몸과 부채 꼬리, 머리 위로 휘어진 낚싯대 끝의 등불. 입은 닫힌 곡선 하나 */
DRAW.aangler=function(c,o,R,col,a){const t=o.age,sw=Math.sin(t*7+o.ph)*0.3;c.save();c.translate(o.x,o.y);c.rotate(o.ang);c.lineCap='round';
  c.save();c.translate(-R*1.05,0);c.rotate(sw);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-R*0.4,-R*0.9,-R*0.85,-R*0.75);c.quadraticCurveTo(-R*0.6,0,-R*0.85,R*0.75);c.quadraticCurveTo(-R*0.4,R*0.9,0,0);c.globalAlpha=a*0.85;c.fillStyle='#1a0e14';c.fill();BX.edge(c,a,col,0.8,0.6);c.restore();
  c.beginPath();c.moveTo(R*1.25,R*0.1);c.bezierCurveTo(R*1.25,-R*1.05,-R*1.1,-R*1.05,-R*1.1,0);c.bezierCurveTo(-R*1.1,R*0.95,R*1.2,R*1.05,R*1.25,R*0.1);
  const g=c.createRadialGradient(R*0.2,-R*0.4,0,0,0,R*1.3);g.addColorStop(0,'#4a2a36');g.addColorStop(0.6,'#1c0f16');g.addColorStop(1,'#0a0508');c.globalAlpha=a;c.fillStyle=g;c.fill();BX.edge(c,a,col,1,0.7);
  c.globalAlpha=a*0.7;c.strokeStyle=col;c.lineWidth=0.9;c.beginPath();c.moveTo(R*1.2,R*0.18);c.quadraticCurveTo(R*0.6,R*0.5,R*0.15,R*0.32);c.stroke();
  c.save();c.translate(-R*0.05,R*0.25);c.rotate(Math.sin(t*6+o.ph)*0.35);c.beginPath();c.ellipse(-R*0.25,R*0.15,R*0.4,R*0.16,0.6,0,TAU);c.globalAlpha=a*0.6;c.fillStyle=col;c.fill();c.restore();
  BX.dot(c,R*0.55,-R*0.35,Math.max(0.8,R*0.13),'#ffe8e0',a);
  /* 낚싯대와 등불 */
  const lx=R*1.95+Math.sin(t*3)*R*0.12,ly=-R*0.55+Math.cos(t*2.4)*R*0.15;c.globalAlpha=a*0.85;c.strokeStyle=col;c.lineWidth=0.9;c.beginPath();c.moveTo(R*0.35,-R*0.78);c.quadraticCurveTo(R*1.2,-R*2,lx,ly);c.stroke();
  BX.lit(c);dg(COL.coral,lx,ly,R*1.6,a*(0.55+0.25*Math.sin(t*4)));BX.dot(c,lx,ly,Math.max(1.3,R*0.22),'#fff2e8',a);BX.over(c);c.restore();};
/* 황금 조개(가리비): 부챗살 무늬 껍질이 천천히 여닫히고, 안의 진주가 빛난다 */
DRAW.aclam=function(c,o,R,col,a){const t=o.age,op=0.18+0.14*(0.5+0.5*Math.sin(t*1.6+o.ph));c.save();c.translate(o.x,o.y+Math.sin(t*1.3)*R*0.08);
  const shell=(up)=>{c.beginPath();c.moveTo(-R*0.32,0);for(let k=0;k<=8;k++){const an=Math.PI+k*Math.PI/8,r=R*(k%2?0.98:1.04);c.lineTo(Math.cos(an)*r,(up?1:-0.55)*Math.sin(an)*r*0.86-(up?0:0));}c.lineTo(R*0.32,0);c.closePath();};
  /* 아래 껍질 */
  shell(false);
  let g=c.createLinearGradient(0,0,0,R*0.6);g.addColorStop(0,col);g.addColorStop(1,'#5a4420');c.globalAlpha=a*0.9;c.fillStyle=g;c.fill();BX.edge(c,a,'#fff4d0',0.8,0.6);
  /* 진주 */
  BX.lit(c);dg('#fff6dc',0,-R*0.1,R*(0.9+op),a*0.7);BX.over(c);c.globalAlpha=a;g=c.createRadialGradient(-R*0.08,-R*0.18,0,0,-R*0.1,R*0.28);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#e8d8c0');c.fillStyle=g;c.beginPath();c.arc(0,-R*0.1,R*0.26,0,TAU);c.fill();
  /* 위 껍질 (열림) */
  c.save();c.translate(0,0);c.rotate(-op);shell(true);g=c.createLinearGradient(0,-R,0,0);g.addColorStop(0,'#fff4d0');g.addColorStop(0.5,col);g.addColorStop(1,'#8a6a30');c.globalAlpha=a;c.fillStyle=g;c.fill();BX.edge(c,a,'#fff8e8',0.9,0.7);
  c.globalAlpha=a*0.45;c.strokeStyle='#6a4a18';c.lineWidth=0.8;c.beginPath();for(let k=1;k<8;k++){const an=Math.PI+k*Math.PI/8;c.moveTo(0,0);c.lineTo(Math.cos(an)*R*0.95,Math.sin(an)*R*0.82);}c.stroke();c.restore();
  BX.lit(c);const sp=(t*0.7)%1;if(sp<0.3){const k=sp/0.3;c.globalAlpha=a*(1-k);c.strokeStyle='#ffffff';c.lineWidth=0.8;c.beginPath();c.moveTo(R*0.3-R*0.3*k,-R*0.6);c.lineTo(R*0.3+R*0.3*k,-R*0.6);c.moveTo(R*0.3,-R*0.6-R*0.3*k);c.lineTo(R*0.3,-R*0.6+R*0.3*k);c.stroke();}BX.over(c);c.restore();};
Object.assign(SKINS[0].jelly,{d:'ajelly'});Object.assign(SKINS[0].eel,{d:'aeel'});Object.assign(SKINS[0].darter,{d:'adarter'});Object.assign(SKINS[0].spore,{d:'aspore'});
Object.assign(SKINS[0].shell,{d:'ashell'});Object.assign(SKINS[0].mine,{d:'amine'});Object.assign(SKINS[0].urchin,{d:'aurchin'});Object.assign(SKINS[0].splitter,{d:'asplit'});
Object.assign(SKINS[0].phantom,{d:'aphantom'});Object.assign(SKINS[0].angler,{d:'aangler'});
SKINS[0].prismj={n:'프리즘 해파리',d:'ajelly',rb:1};SKINS[0].clam={n:'황금 가리비',d:'aclam'};

/* ---------- 다른 맵: 납작했던 그림 다시 그리기 ---------- */
/* 좌우로 뒤집어 진행 방향을 보게 한다 (위아래가 뒤집히지 않게) */
function faceDir(c,o){const d=Math.cos(o.ang)>=0?1:-1;c.rotate(d>0?o.ang:o.ang-Math.PI);c.scale(d,1);}
function dashLines(c,o,R,col,a){if(o.st!==2)return;c.strokeStyle=col;c.lineWidth=1;for(let k=0;k<3;k++){c.globalAlpha=a*(0.35-k*0.1);c.beginPath();c.moveTo(-R*(1.6+k),(k-1)*R*0.4);c.lineTo(-R*(3.6+k*1.3),(k-1)*R*0.4);c.stroke();}}
function flameP(c,R,tx,k){c.beginPath();c.moveTo(tx,-R*2*k);c.bezierCurveTo(R*0.55*k+tx*0.3,-R*1.1*k,R*1.0*k,-R*0.2*k,R*0.95*k,R*0.3*k);c.arc(0,R*0.3*k,R*0.95*k,0,Math.PI);c.bezierCurveTo(-R*1.0*k,-R*0.2*k,-R*0.55*k+tx*0.3,-R*1.1*k,tx,-R*2*k);c.closePath();}
/* 숲 · 도깨비불: 푸른 불꽃이 위로 일렁인다 */
DRAW.wisp=function(c,o,R,col,a){const t=o.age,tx=Math.sin(t*5+o.ph)*R*0.35;c.save();c.translate(o.x,o.y);
  flameP(c,R,tx,1);c.globalAlpha=a*0.3;c.fillStyle=col;c.fill();BX.edge(c,a,col,0.9,0.6);
  BX.lit(c);flameP(c,R,tx*0.8,0.68);c.globalAlpha=a*0.55;c.fillStyle=col;c.fill();flameP(c,R,tx*0.6,0.4);c.globalAlpha=a*0.9;c.fillStyle='#f0fbff';c.fill();
  dg(col,0,R*0.1,R*1.8,a*0.4);for(let k=0;k<3;k++){const u=(t*0.9+k/3+o.ph)%1;BX.dot(c,tx*(1-u)+Math.sin(t*3+k*2)*R*0.4,-R*2*0.8-u*R*1.6,Math.max(0.6,R*0.08*(1-u)),col,a*(1-u));}BX.over(c);c.restore();};
/* 숲 · 그림자 여우: 달리는 작은 여우, 끝이 빛나는 꼬리 */
DRAW.fox=function(c,o,R,col,a){const t=o.age,w=warnCol(o,col),run2=o.st===2,g0=Math.sin(t*(run2?28:12)+o.ph);c.save();c.translate(o.x,o.y);faceDir(c,o);dashLines(c,o,R,col,a);c.lineCap='round';
  c.strokeStyle=w;c.lineWidth=Math.max(1,R*0.16);c.globalAlpha=a*0.8;c.beginPath();for(const q of[[0.55,1],[0.35,-1],[-0.45,-1],[-0.65,1]]){c.moveTo(R*q[0],R*0.25);c.lineTo(R*q[0]+g0*q[1]*R*0.35,R*0.85);}c.stroke();
  c.save();c.translate(-R*0.95,-R*0.1);c.rotate(-0.5+g0*0.15);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-R*0.5,-R*0.9,-R*1.6,-R*0.7,-R*1.9,-R*0.1);c.bezierCurveTo(-R*1.4,R*0.2,-R*0.6,R*0.35,0,0);
  c.globalAlpha=a;c.fillStyle='#24140a';c.fill();BX.edge(c,a,w,0.9,0.8);BX.lit(c);dg('#fff2dc',-R*1.75,-R*0.12,R*0.8,a*0.7);BX.dot(c,-R*1.75,-R*0.12,Math.max(0.8,R*0.16),'#fff6e8',a);BX.over(c);c.restore();
  c.beginPath();c.ellipse(0,0,R*1.05,R*0.5,0,0,TAU);const g=c.createLinearGradient(0,-R*0.5,0,R*0.5);g.addColorStop(0,'#3a2010');g.addColorStop(1,w);c.globalAlpha=a;c.fillStyle=g;c.fill();BX.edge(c,a,w,0.9,0.85);
  c.beginPath();c.moveTo(R*0.7,-R*0.25);c.lineTo(R*0.95,-R*0.95);c.lineTo(R*1.15,-R*0.45);c.lineTo(R*1.35,-R*0.95);c.lineTo(R*1.5,-R*0.3);c.quadraticCurveTo(R*2.1,-R*0.1,R*1.6,R*0.2);c.quadraticCurveTo(R*1.0,R*0.35,R*0.7,-R*0.25);c.closePath();
  c.fillStyle='#2a160a';c.fill();BX.edge(c,a,w,0.9,0.9);BX.lit(c);BX.dot(c,R*1.42,-R*0.18,Math.max(0.7,R*0.12),'#ffffff',a);BX.over(c);c.restore();};
/* 숲 · 안개 정령: 빛나는 작은 핵을 안개 띠가 감싸 돌고, 머리 위 새싹 */
DRAW.spirit=function(c,o,R,col,a){const t=o.age;c.save();c.translate(o.x,o.y+Math.sin(t*1.5+o.ph)*R*0.15);
  for(let k=0;k<3;k++){const an=t*0.8+k*TAU/3;c.save();c.rotate(an);c.beginPath();c.ellipse(R*0.25,0,R*1.15,R*0.42,0.3,0,TAU);c.globalAlpha=a*0.13;c.fillStyle=col;c.fill();c.globalAlpha=a*0.3;c.strokeStyle=col;c.lineWidth=0.7;c.beginPath();c.ellipse(R*0.25,0,R*1.15,R*0.42,0.3,-0.6,1.4);c.stroke();c.restore();}
  const g=c.createRadialGradient(-R*0.15,-R*0.2,0,0,0,R*0.7);g.addColorStop(0,'#ffffff');g.addColorStop(0.45,col);g.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha=a*0.8;c.fillStyle=g;c.beginPath();c.arc(0,0,R*0.7,0,TAU);c.fill();
  BX.lit(c);dg(col,0,0,R*1.6,a*0.4);BX.over(c);c.globalAlpha=a*0.9;c.strokeStyle='#8fe0a0';c.lineWidth=1;c.beginPath();c.moveTo(0,-R*0.55);c.quadraticCurveTo(R*0.05,-R*0.8,0,-R*0.95);c.stroke();
  leaf(c,0,-R*0.9,-Math.PI/2-0.8+Math.sin(t*2)*0.15,R*0.45,R*0.2,'#3f8a4a','#a8f0b0',a*0.9);leaf(c,0,-R*0.9,-Math.PI/2+0.8-Math.sin(t*2)*0.15,R*0.4,R*0.18,'#3f8a4a','#a8f0b0',a*0.9);c.restore();};
/* 숲 · 사냥 올빼미: 위에서 본 활공. 날개깃, 둥근 얼굴판과 호박빛 눈 */
DRAW.owl=function(c,o,R,col,a){const t=o.age,fl=Math.sin(t*9+o.ph)*0.22;c.save();c.translate(o.x,o.y);c.rotate(o.ang+Math.PI/2);
  for(const sd of[-1,1]){c.save();c.scale(sd,1);c.rotate(fl);c.beginPath();c.moveTo(R*0.3,-R*0.2);c.quadraticCurveTo(R*1.5,-R*0.75,R*2.3,-R*0.15);for(let k=0;k<4;k++){const x=R*(2.3-k*0.45),y=-R*0.15+R*(0.32+k*0.06);c.quadraticCurveTo(x+R*0.05,y+R*0.12,x-R*0.4,y-R*0.05);}c.quadraticCurveTo(R*0.7,R*0.5,R*0.3,R*0.4);c.closePath();
    const g=c.createLinearGradient(0,-R*0.6,0,R*0.6);g.addColorStop(0,'#3a2a18');g.addColorStop(1,'#140c06');c.globalAlpha=a;c.fillStyle=g;c.fill();BX.edge(c,a,col,0.9,0.75);
    c.globalAlpha=a*0.45;c.strokeStyle=col;c.lineWidth=0.6;c.beginPath();for(let k=0;k<3;k++){c.moveTo(R*(0.8+k*0.4),-R*0.25+k*R*0.02);c.lineTo(R*(1.0+k*0.4),R*0.25);}c.stroke();c.restore();}
  c.beginPath();c.moveTo(-R*0.35,R*0.5);c.lineTo(0,R*1.25);c.lineTo(R*0.35,R*0.5);c.closePath();c.globalAlpha=a;c.fillStyle='#24180c';c.fill();BX.edge(c,a,col,0.8,0.7);
  c.beginPath();c.ellipse(0,R*0.1,R*0.55,R*0.75,0,0,TAU);c.fillStyle='#2a1c0e';c.fill();BX.edge(c,a,col,0.9,0.8);
  c.beginPath();c.arc(0,-R*0.55,R*0.52,0,TAU);c.globalAlpha=a;c.fillStyle='#3a2814';c.fill();BX.edge(c,a,col,0.9,0.9);
  c.beginPath();c.moveTo(-R*0.45,-R*0.8);c.lineTo(-R*0.38,-R*1.12);c.lineTo(-R*0.18,-R*0.95);c.moveTo(R*0.45,-R*0.8);c.lineTo(R*0.38,-R*1.12);c.lineTo(R*0.18,-R*0.95);c.fillStyle='#3a2814';c.fill();
  BX.lit(c);for(const sd of[-1,1]){dg(col,sd*R*0.22,-R*0.62,R*0.5,a*0.6);BX.dot(c,sd*R*0.22,-R*0.62,Math.max(0.9,R*0.16),'#ffe2a0',a);}BX.over(c);c.restore();};
/* 하늘 · 풍등: 종이 결 사이로 비치는 따뜻한 불, 아래 고리의 불씨 */
DRAW.lantern=function(c,o,R,col,a){const t=o.age,sw=Math.sin(t*1.6+o.ph)*0.08,fk=0.85+0.15*Math.sin(t*11+o.ph);c.save();c.translate(o.x,o.y);c.rotate(sw);
  c.beginPath();c.moveTo(-R*0.68,-R*1.1);c.lineTo(R*0.68,-R*1.1);c.bezierCurveTo(R*1.15,-R*0.6,R*1.12,R*0.6,R*0.78,R*1.05);c.lineTo(-R*0.78,R*1.05);c.bezierCurveTo(-R*1.12,R*0.6,-R*1.15,-R*0.6,-R*0.68,-R*1.1);c.closePath();
  const g=c.createRadialGradient(0,R*0.5,0,0,R*0.2,R*1.5);g.addColorStop(0,'#fff6dc');g.addColorStop(0.35,col);g.addColorStop(1,'#5a2a10');c.globalAlpha=a*0.92*fk;c.fillStyle=g;c.fill();BX.edge(c,a,'#ffe2b0',0.9,0.6);
  c.globalAlpha=a*0.3;c.strokeStyle='#5a2a10';c.lineWidth=0.7;c.beginPath();for(const u of[-0.45,0,0.45]){c.moveTo(R*u*1.2,-R*1.1);c.quadraticCurveTo(R*u*1.75,0,R*u*1.4,R*1.05);}c.moveTo(-R*1.0,-R*0.2);c.lineTo(R*1.0,-R*0.2);c.stroke();
  c.globalAlpha=a;c.fillStyle='#3a1c0c';c.fillRect(-R*0.7,-R*1.18,R*1.4,R*0.12);c.fillRect(-R*0.8,R*1.0,R*1.6,R*0.12);
  BX.lit(c);dg(col,0,R*0.5,R*2.2*fk,a*0.45);dg('#ffffff',0,R*0.75,R*0.5,a*0.6*fk);for(let k=0;k<2;k++){const u=(t*0.6+k*0.5+o.ph)%1;BX.dot(c,Math.sin(t*2+k*3)*R*0.5,R*1.15+u*R*1.2,Math.max(0.6,R*0.07*(1-u)),'#ffd08a',a*(1-u));}BX.over(c);c.restore();};
/* 하늘 · 깃털 수호자: 빛나는 핵을 감싼 두 날개. 방패를 세우면 날개를 접어 희게 빛난다 */
DRAW.wing=function(c,o,R,col,a){const t=o.age,sh=o.shield,op=sh?0.2:1+0.16*Math.sin(t*5+o.ph);c.save();c.translate(o.x,o.y);
  for(const sd of[-1,1]){c.save();c.scale(sd,1);for(let k=0;k<5;k++){const an=sh?(-1.75+k*0.13):(-0.62+k*0.25)*op,L=R*(1.7-k*0.16);c.save();c.rotate(an);c.beginPath();c.ellipse(L*0.55,0,L*0.55,R*0.17,0,0,TAU);
      c.globalAlpha=a*(sh?0.95:0.8);c.fillStyle=sh?'#ffffff':(k%2?'#dfe8ff':'#c4d2f2');c.fill();c.globalAlpha=a*0.5;c.strokeStyle=sh?'#ffffff':'#6f84b8';c.lineWidth=0.6;c.stroke();c.restore();}c.restore();}
  c.beginPath();c.arc(0,0,R*0.42,0,TAU);const g=c.createRadialGradient(-R*0.1,-R*0.12,0,0,0,R*0.42);g.addColorStop(0,'#ffffff');g.addColorStop(1,sh?'#ffffff':col);c.globalAlpha=a;c.fillStyle=g;c.fill();
  BX.lit(c);dg(sh?'#ffffff':col,0,0,R*(sh?2.2:1.4),a*(sh?0.6:0.4));if(sh){c.globalAlpha=a*0.6;c.strokeStyle='#ffffff';c.lineWidth=1.2;c.beginPath();c.arc(0,0,R*1.5,0,TAU);c.stroke();}BX.over(c);c.restore();};
/* 하늘 · 칼새 (무지개 새 포함): 길고 뾰족한 날개, 갈라진 꼬리 */
DRAW.bird=function(c,o,R,col,a,big){const t=o.age,w=warnCol(o,col),fl=Math.sin(t*(big?7:14)+o.ph)*0.32,s=big?1.3:1;c.save();c.translate(o.x,o.y);c.rotate(o.ang);c.scale(s,s);dashLines(c,o,R,col,a);
  for(const sd of[-1,1]){c.save();c.scale(1,sd);c.rotate(fl);c.beginPath();c.moveTo(R*0.35,-R*0.15);c.quadraticCurveTo(-R*0.2,-R*1.3,-R*1.4,-R*1.9);c.quadraticCurveTo(-R*0.45,-R*0.75,-R*0.45,-R*0.1);c.closePath();
    const g=c.createLinearGradient(0,0,-R,-R*1.6);g.addColorStop(0,'#1c2440');g.addColorStop(1,w);c.globalAlpha=a*0.95;c.fillStyle=g;c.fill();BX.edge(c,a,w,0.8,0.85);c.restore();}
  c.beginPath();c.moveTo(-R*0.6,0);c.lineTo(-R*1.5,-R*0.45);c.lineTo(-R*1.15,0);c.lineTo(-R*1.5,R*0.45);c.closePath();c.globalAlpha=a*0.85;c.fillStyle=w;c.fill();
  c.beginPath();c.ellipse(0,0,R*0.95,R*0.32,0,0,TAU);c.globalAlpha=a;c.fillStyle='#202a48';c.fill();BX.edge(c,a,w,0.9,0.9);
  BX.lit(c);BX.dot(c,R*0.6,-R*0.08,Math.max(0.7,R*0.1),'#ffffff',a);dg(w,0,0,R*1.3,a*0.3);BX.over(c);c.restore();};
/* 하늘 · 송골매: 넓은 날개와 줄무늬 꼬리, 갈고리 부리 */
DRAW.falcon=function(c,o,R,col,a){const t=o.age,fl=Math.sin(t*8+o.ph)*0.2;c.save();c.translate(o.x,o.y);c.rotate(o.ang);
  for(const sd of[-1,1]){c.save();c.scale(1,sd);c.rotate(fl);c.beginPath();c.moveTo(R*0.4,-R*0.2);c.bezierCurveTo(R*0.2,-R*1.2,-R*0.6,-R*1.9,-R*1.2,-R*2.0);
      for(let k=0;k<3;k++){c.lineTo(-R*(1.0+k*0.12),-R*(1.75-k*0.35));c.lineTo(-R*(1.25+k*0.1),-R*(1.6-k*0.35));}c.quadraticCurveTo(-R*0.7,-R*0.4,-R*0.5,-R*0.15);c.closePath();
    const g=c.createLinearGradient(0,0,0,-R*2);g.addColorStop(0,'#3a2414');g.addColorStop(1,'#1a0e08');c.globalAlpha=a;c.fillStyle=g;c.fill();BX.edge(c,a,col,0.9,0.8);
    c.globalAlpha=a*0.45;c.strokeStyle=col;c.lineWidth=0.6;c.beginPath();for(let k=0;k<3;k++){c.moveTo(-R*(0.1+k*0.3),-R*(0.5+k*0.3));c.lineTo(-R*(0.4+k*0.3),-R*(0.4+k*0.3));}c.stroke();c.restore();}
  c.beginPath();c.moveTo(-R*0.7,0);c.lineTo(-R*1.6,-R*0.4);c.lineTo(-R*1.6,R*0.4);c.closePath();c.globalAlpha=a;c.fillStyle='#2a1a0e';c.fill();BX.edge(c,a,col,0.8,0.7);
  c.globalAlpha=a*0.6;c.strokeStyle=col;c.lineWidth=0.7;c.beginPath();c.moveTo(-R*1.1,-R*0.22);c.lineTo(-R*1.1,R*0.22);c.moveTo(-R*1.35,-R*0.3);c.lineTo(-R*1.35,R*0.3);c.stroke();
  c.beginPath();c.ellipse(0,0,R*0.9,R*0.4,0,0,TAU);c.globalAlpha=a;c.fillStyle='#3a2616';c.fill();BX.edge(c,a,col,0.9,0.9);
  c.beginPath();c.moveTo(R*0.85,-R*0.12);c.quadraticCurveTo(R*1.3,-R*0.05,R*1.15,R*0.18);c.lineTo(R*0.85,R*0.12);c.fillStyle='#ffd890';c.fill();
  BX.lit(c);BX.dot(c,R*0.62,-R*0.14,Math.max(0.8,R*0.12),'#fff2c8',a);dg(col,R*0.62,-R*0.14,R*0.6,a*0.5);BX.over(c);c.restore();};
/* 달 · 쌍둥이 달: 서로를 도는 두 달. 빛 받는 쪽과 어두운 쪽, 운석 구덩이 */
function moonBall(c,x,y,r,col,a,lit){const g=c.createRadialGradient(x-r*0.4,y-r*0.4,0,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(0.55,col);g.addColorStop(1,'#5a5e78');c.globalAlpha=a;c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
  c.fillStyle='rgba(60,64,90,0.45)';for(const q of[[0.3,0.2,0.22],[-0.25,0.35,0.15],[0.05,-0.35,0.12]]){c.beginPath();c.arc(x+q[0]*r,y+q[1]*r,q[2]*r,0,TAU);c.fill();}
  c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();c.globalAlpha=a*0.55;c.fillStyle='#0a0c16';c.beginPath();c.arc(x+Math.cos(lit)*r*0.9,y+Math.sin(lit)*r*0.9,r*1.05,0,TAU);c.fill();c.restore();}
DRAW.twinmoon=function(c,o,R,col,a){const t=o.age,an=t*1.2+o.ph,d=R*0.55;c.save();c.translate(o.x,o.y);
  c.globalAlpha=a*0.3;c.strokeStyle=col;c.lineWidth=0.7;c.beginPath();c.ellipse(0,0,d*1.1,d*0.45,0,0,TAU);c.stroke();
  const p=[[Math.cos(an)*d,Math.sin(an)*d*0.4],[-Math.cos(an)*d,-Math.sin(an)*d*0.4]];p.sort((u,v)=>u[1]-v[1]);
  for(let i=0;i<2;i++)moonBall(c,p[i][0],p[i][1],R*(0.52+0.04*i),col,a,0.6);
  BX.lit(c);dg(col,0,0,R*1.6,a*0.25);BX.over(c);c.restore();};
/* 달 · 월면 표본함: 떠 있는 원통형 표본 용기, 창 안의 빛나는 월석 */
DRAW.jar=function(c,o,R,col,a){const t=o.age,y0=Math.sin(t*1.4+o.ph)*R*0.1;c.save();c.translate(o.x,o.y+y0);c.rotate(Math.sin(t*0.7)*0.12);
  const w=R*0.62,h=R*0.95;let g=c.createLinearGradient(-w,0,w,0);g.addColorStop(0,'#f4f6ff');g.addColorStop(0.5,'#b8bed0');g.addColorStop(1,'#5a6074');
  c.globalAlpha=a;c.fillStyle=g;c.beginPath();c.moveTo(-w,-h*0.75);c.lineTo(w,-h*0.75);c.lineTo(w,h*0.75);c.quadraticCurveTo(0,h*0.95,-w,h*0.75);c.closePath();c.fill();c.strokeStyle='#2a2e3c';c.lineWidth=1;c.stroke();
  c.fillStyle='#d8dce8';c.beginPath();c.ellipse(0,-h*0.75,w,R*0.18,0,0,TAU);c.fill();c.stroke();
  c.fillStyle='#8890a8';c.fillRect(-w*0.3,-h*0.75-R*0.3,w*0.6,R*0.18);
  c.fillStyle='#0c1020';c.beginPath();c.roundRect?c.roundRect(-w*0.55,-h*0.35,w*1.1,h*0.75,R*0.12):c.rect(-w*0.55,-h*0.35,w*1.1,h*0.75);c.fill();
  BX.lit(c);dg(col,0,0,R*0.9,a*0.7);c.fillStyle=col;c.globalAlpha=a*0.9;polyPath(c,0,R*0.05,5,R*0.24,t*0.8);c.fill();dg('#ffffff',0,R*0.05,R*0.25,a*0.8);
  for(let k=0;k<3;k++){const on=(Math.floor(t*2)+k)%3===0;BX.dot(c,-w*0.45+k*w*0.45,h*0.55,Math.max(0.8,R*0.05),on?col:'#3a4050',a*(on?1:0.6));}BX.over(c);
  c.globalAlpha=a*0.5;c.strokeStyle='#ffffff';c.lineWidth=1;c.beginPath();c.moveTo(-w*0.75,-h*0.6);c.lineTo(-w*0.75,h*0.55);c.stroke();c.restore();};
/* 우주 · 유성: 뜨겁게 달아오른 앞면과 타들어가는 꼬리 */
DRAW.meteor=function(c,o,R,col,a){const t=o.age,w=warnCol(o,col),rk=rockShape(o),L=R*(o.st===2?7:4);c.save();c.translate(o.x,o.y);c.rotate(o.ang);
  let g=c.createLinearGradient(0,0,-L,0);g.addColorStop(0,w);g.addColorStop(0.4,'rgba(255,140,80,0.35)');g.addColorStop(1,'rgba(255,120,60,0)');c.globalAlpha=a*0.8;c.fillStyle=g;c.beginPath();c.moveTo(R*0.2,-R*0.75);c.quadraticCurveTo(-L*0.4,-R*0.5,-L,Math.sin(t*9)*R*0.25);c.quadraticCurveTo(-L*0.4,R*0.5,R*0.2,R*0.75);c.closePath();c.fill();
  c.rotate(t*1.4);c.beginPath();for(let i=0;i<9;i++){const an=i*TAU/9,r=R*(0.78+0.22*rk[i]);i?c.lineTo(Math.cos(an)*r,Math.sin(an)*r):c.moveTo(Math.cos(an)*r,Math.sin(an)*r);}c.closePath();
  g=c.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,'#4a3020');g.addColorStop(1,'#1a0e08');c.globalAlpha=a;c.fillStyle=g;c.fill();c.restore();
  c.save();c.translate(o.x,o.y);c.rotate(o.ang);BX.lit(c);c.beginPath();c.arc(0,0,R*0.95,-1.2,1.2);c.globalAlpha=a*0.9;c.strokeStyle=w;c.lineWidth=Math.max(1.2,R*0.3);c.stroke();dg(w,R*0.4,0,R*1.8,a*0.55);dg('#ffffff',R*0.6,0,R*0.6,a*0.6);BX.over(c);c.restore();};
/* 우주 · 쌍성: 무게중심을 도는 두 별과 그 사이를 잇는 물질의 흐름 */
DRAW.binary=function(c,o,R,col,a){const t=o.age,an=t*1.6+o.ph,d=R*0.55,p1=[Math.cos(an)*d,Math.sin(an)*d*0.55],p2=[-p1[0]*0.8,-p1[1]*0.8];c.save();c.translate(o.x,o.y);
  c.globalAlpha=a*0.25;c.strokeStyle=col;c.lineWidth=0.6;c.beginPath();c.ellipse(0,0,d,d*0.55,0,0,TAU);c.stroke();
  BX.lit(c);c.globalAlpha=a*0.45;c.strokeStyle=col;c.lineWidth=Math.max(1,R*0.12);c.beginPath();c.moveTo(p1[0],p1[1]);c.quadraticCurveTo(p1[1]*0.8,-p1[0]*0.8,p2[0],p2[1]);c.stroke();
  for(const q of[[p1,R*0.34,'#ffffff'],[p2,R*0.26,col]]){const p=q[0],r=q[1];dg(q[2],p[0],p[1],r*3.4,a*0.55);BX.dot(c,p[0],p[1],r*0.75,'#ffffff',a);c.globalAlpha=a*0.7;c.strokeStyle=q[2];c.lineWidth=0.8;c.beginPath();c.moveTo(p[0]-r*2,p[1]);c.lineTo(p[0]+r*2,p[1]);c.moveTo(p[0],p[1]-r*2);c.lineTo(p[0],p[1]+r*2);c.stroke();}
  BX.over(c);c.restore();};
/* 우주 · 암흑 물질: 빛을 먹는 검은 구와, 그 둘레에서 휘어지는 빛의 고리 */
DRAW.dark=function(c,o,R,col,a){const t=o.age;c.save();c.translate(o.x,o.y);
  BX.lit(c);for(let k=0;k<3;k++){const r=R*(1.05+k*0.18),s=t*(0.6+k*0.3)*(k%2?-1:1);c.globalAlpha=a*(0.55-k*0.15);c.strokeStyle=k?col:'#ffffff';c.lineWidth=k?0.8:1.4;c.beginPath();c.arc(0,0,r,s,s+Math.PI*0.7);c.stroke();c.beginPath();c.arc(0,0,r,s+Math.PI,s+Math.PI*1.55);c.stroke();}
  dg(col,0,0,R*2.2,a*0.3);BX.over(c);
  const g=c.createRadialGradient(0,0,R*0.5,0,0,R*0.95);g.addColorStop(0,'#000000');g.addColorStop(0.85,'#05030a');g.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha=a;c.fillStyle=g;c.beginPath();c.arc(0,0,R*0.95,0,TAU);c.fill();
  c.globalAlpha=a*0.7;c.strokeStyle=col;c.lineWidth=0.7;c.beginPath();c.arc(0,0,R*0.8,0,TAU);c.stroke();c.restore();};
/* 우주 · 혜성 (무지개 혜성 포함): 얼음 핵, 둥근 코마, 곧은 이온 꼬리와 휘는 먼지 꼬리 */
DRAW.comet=function(c,o,R,col,a,rb){const t=o.age,w=warnCol(o,col),L=R*6;c.save();c.translate(o.x,o.y);c.rotate(o.ang+Math.PI);
  let g=c.createLinearGradient(0,0,L,0);g.addColorStop(0,w);g.addColorStop(1,'rgba(160,239,255,0)');c.globalAlpha=a*0.55;c.fillStyle=g;c.beginPath();c.moveTo(0,-R*0.5);c.lineTo(L,-R*0.15);c.lineTo(L,R*0.15);c.lineTo(0,R*0.5);c.closePath();c.fill();
  g=c.createLinearGradient(0,0,L*0.8,0);g.addColorStop(0,'#fff0d8');g.addColorStop(1,'rgba(255,220,180,0)');c.globalAlpha=a*0.4;c.fillStyle=g;c.beginPath();c.moveTo(0,-R*0.8);c.quadraticCurveTo(L*0.4,-R*0.6,L*0.8,R*1.4+Math.sin(t*3)*R*0.3);c.quadraticCurveTo(L*0.35,R*0.5,0,R*0.8);c.closePath();c.fill();
  BX.lit(c);dg(w,0,0,R*2.4,a*0.55);c.restore();
  c.save();c.translate(o.x,o.y);c.rotate(t*0.8);const rk=rockShape(o);c.beginPath();for(let i=0;i<9;i++){const an=i*TAU/9,r=R*0.6*(0.8+0.2*rk[i]);i?c.lineTo(Math.cos(an)*r,Math.sin(an)*r):c.moveTo(Math.cos(an)*r,Math.sin(an)*r);}c.closePath();
  c.globalAlpha=a;c.fillStyle='#dff6ff';c.fill();c.restore();BX.lit(c);dg('#ffffff',o.x,o.y,R*0.8,a*0.8);BX.over(c);};
/* 우주 · 황금 위성: 띠무늬 황금 행성과 기울어진 고리, 도는 작은 달 둘 */
DRAW.orbit=function(c,o,R,col,a){const t=o.age,tl=-0.35;c.save();c.translate(o.x,o.y+Math.sin(t*1.2)*R*0.08);
  const ring=(front)=>{c.save();c.rotate(tl);c.globalAlpha=a*0.8;c.strokeStyle='#ffe9a8';c.lineWidth=R*0.1;c.beginPath();c.ellipse(0,0,R*1.45,R*0.42,0,front?0:Math.PI,front?Math.PI:TAU);c.stroke();c.globalAlpha=a*0.4;c.lineWidth=R*0.05;c.strokeStyle='#fff8e0';c.beginPath();c.ellipse(0,0,R*1.25,R*0.35,0,front?0:Math.PI,front?Math.PI:TAU);c.stroke();c.restore();};
  ring(false);
  const g=c.createRadialGradient(-R*0.3,-R*0.3,0,0,0,R*0.8);g.addColorStop(0,'#fff8e0');g.addColorStop(0.5,col);g.addColorStop(1,'#7a5a20');c.globalAlpha=a;c.fillStyle=g;c.beginPath();c.arc(0,0,R*0.78,0,TAU);c.fill();
  c.save();c.beginPath();c.arc(0,0,R*0.78,0,TAU);c.clip();c.globalAlpha=a*0.25;c.fillStyle='#7a5020';for(const y of[-0.35,0.05,0.4])c.fillRect(-R,y*R,R*2,R*0.12);c.globalAlpha=a*0.45;c.fillStyle='#1a1006';c.beginPath();c.arc(R*0.45,R*0.35,R*0.85,0,TAU);c.fill();c.restore();
  ring(true);
  for(let k=0;k<2;k++){const an=t*(1.1+k*0.5)+k*2.5,x=Math.cos(an)*R*1.7,y=Math.sin(an)*R*0.6;BX.dot(c,x,y,R*0.1,'#fff4d0',a);}
  BX.lit(c);dg(col,0,0,R*2,a*0.3);BX.over(c);c.restore();};
/* 우주 · 원시별: 기울어진 원반 가운데 갓 켜진 별, 위아래로 뻗는 제트 */
DRAW.proto=function(c,o,R,col,a){const t=o.age,tl=0.4+Math.sin(t*0.5+o.ph)*0.1;c.save();c.translate(o.x,o.y);c.rotate(tl);
  BX.lit(c);for(const sd of[-1,1]){const L=R*(1.6+0.3*Math.sin(t*6+sd));const g=c.createLinearGradient(0,0,0,sd*L);g.addColorStop(0,'#ffffff');g.addColorStop(1,'rgba(255,255,255,0)');c.globalAlpha=a*0.6;c.fillStyle=g;c.beginPath();c.moveTo(-R*0.08,0);c.lineTo(0,sd*L);c.lineTo(R*0.08,0);c.closePath();c.fill();}
  for(let k=0;k<3;k++){c.globalAlpha=a*(0.5-k*0.12);c.strokeStyle=k?col:'#fff6d8';c.lineWidth=R*(0.22-k*0.05);c.beginPath();c.ellipse(0,0,R*(0.65+k*0.28),R*(0.18+k*0.07),0,t*(2-k*0.5),t*(2-k*0.5)+Math.PI*1.6);c.stroke();}
  dg(col,0,0,R*1.6,a*0.55);dg('#ffffff',0,0,R*0.45,a);BX.over(c);c.restore();};
SKINS[3].clam.n='월면 표본함';
/* 달 · 달늑대: 은빛 윤곽의 늑대가 달려든다. 갈기와 낮게 흐르는 꼬리, 옅은 푸른 눈 */
DRAW.hound=function(c,o,R,col,a){const t=o.age,g0=Math.sin(t*14+o.ph);c.save();c.translate(o.x,o.y);faceDir(c,o);c.lineCap='round';
  c.strokeStyle=col;c.lineWidth=Math.max(1,R*0.15);c.globalAlpha=a*0.8;c.beginPath();for(const q of[[0.7,1],[0.45,-1],[-0.55,-1],[-0.8,1]]){c.moveTo(R*q[0],R*0.3);c.lineTo(R*q[0]+g0*q[1]*R*0.4,R*0.95);c.lineTo(R*q[0]+g0*q[1]*R*0.45+R*0.12,R*1.05);}c.stroke();
  c.beginPath();c.moveTo(-R*1.0,-R*0.15);c.bezierCurveTo(-R*1.5,-R*0.3,-R*2.0,R*0.0,-R*2.2,R*0.35+g0*R*0.08);c.bezierCurveTo(-R*1.7,R*0.3,-R*1.4,R*0.25,-R*1.0,R*0.15);c.closePath();c.globalAlpha=a;c.fillStyle='#141828';c.fill();BX.edge(c,a,col,0.8,0.7);
  c.beginPath();c.moveTo(-R*1.05,-R*0.1);c.bezierCurveTo(-R*0.6,-R*0.6,R*0.4,-R*0.65,R*0.85,-R*0.4);c.lineTo(R*0.9,R*0.3);c.bezierCurveTo(R*0.3,R*0.5,-R*0.6,R*0.5,-R*1.05,R*0.2);c.closePath();
  let g=c.createLinearGradient(0,-R*0.6,0,R*0.5);g.addColorStop(0,'#2a3048');g.addColorStop(1,'#0c0e18');c.fillStyle=g;c.fill();BX.edge(c,a,col,1,0.9);
  c.globalAlpha=a*0.5;c.strokeStyle=col;c.lineWidth=0.7;c.beginPath();for(let k=0;k<4;k++){c.moveTo(R*(0.15+k*0.18),-R*(0.55-k*0.02));c.lineTo(R*(0.05+k*0.18),-R*(0.8-k*0.05));}c.stroke();
  c.beginPath();c.moveTo(R*0.7,-R*0.45);c.lineTo(R*0.85,-R*1.0);c.lineTo(R*1.05,-R*0.55);c.lineTo(R*1.15,-R*0.95);c.lineTo(R*1.25,-R*0.45);c.quadraticCurveTo(R*1.9,-R*0.3,R*1.95,-R*0.05);c.lineTo(R*1.3,R*0.15);c.quadraticCurveTo(R*0.9,R*0.3,R*0.7,-R*0.45);c.closePath();
  c.globalAlpha=a;c.fillStyle='#1c2236';c.fill();BX.edge(c,a,col,1,0.95);
  BX.lit(c);dg('#bfe0ff',R*1.3,-R*0.32,R*0.7,a*0.6);BX.dot(c,R*1.3,-R*0.32,Math.max(0.8,R*0.11),'#e8f4ff',a);BX.over(c);c.restore();};
/* 달 · 월식 그림자: 검은 원판 둘레의 코로나와 흐르는 줄기, 가끔 가장자리에 반짝임 */
DRAW.eclipse=function(c,o,R,col,a){const t=o.age;c.save();c.translate(o.x,o.y);BX.lit(c);
  for(let k=0;k<10;k++){const an=k*TAU/10+Math.sin(t*0.5+k)*0.15+o.ph,L=R*(1.4+0.35*Math.sin(t*1.3+k*1.7));const g=c.createLinearGradient(0,0,Math.cos(an)*L,Math.sin(an)*L);g.addColorStop(0.55,col);g.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha=a*0.35;c.fillStyle=g;
    c.beginPath();c.moveTo(Math.cos(an-0.18)*R*0.8,Math.sin(an-0.18)*R*0.8);c.quadraticCurveTo(Math.cos(an)*L*0.7,Math.sin(an)*L*0.7,Math.cos(an)*L,Math.sin(an)*L);c.quadraticCurveTo(Math.cos(an)*L*0.7,Math.sin(an)*L*0.7,Math.cos(an+0.18)*R*0.8,Math.sin(an+0.18)*R*0.8);c.closePath();c.fill();}
  dg(col,0,0,R*1.9,a*0.45);c.globalAlpha=a*0.8;c.strokeStyle='#ffffff';c.lineWidth=1;c.beginPath();c.arc(0,0,R*0.86,0,TAU);c.stroke();
  const fl=(t*0.4+o.ph)%1;if(fl<0.15){const an=o.ph*3,k=1-fl/0.15;dg('#ffffff',Math.cos(an)*R*0.86,Math.sin(an)*R*0.86,R*0.9*k,a*k);}
  BX.over(c);c.globalAlpha=a;c.fillStyle='#03040a';c.beginPath();c.arc(0,0,R*0.84,0,TAU);c.fill();c.restore();};
/* ===== 수호자: 심연 셋 + 각 맵의 투박했던 수호자 다시 그리기 ===== */
function hexP(c,x,y,r,ph){c.beginPath();for(let k=0;k<6;k++){const an=ph+k*TAU/6;if(k)c.lineTo(x+Math.cos(an)*r,y+Math.sin(an)*r);else c.moveTo(x+Math.cos(an)*r,y+Math.sin(an)*r);}c.closePath();}
/* 유리 군체: 가운데 큰 유리 세포와 둘레를 도는 여섯 세포, 가는 실로 이어져 차례로 맥동 */
function gColony(c,o,R,gc,a,t){const x=o.x,y=o.y,n=6,P=[];
  for(let i=0;i<n;i++){const an=t*0.25+i*TAU/n,d=R*(0.8+0.06*Math.sin(t*1.3+i));P.push([x+Math.cos(an)*d,y+Math.sin(an)*d,R*(0.27+0.04*Math.sin(t*2+i*1.1))]);}
  c.globalCompositeOperation='lighter';c.strokeStyle=gc;c.lineWidth=1;c.globalAlpha=a*0.28;c.beginPath();for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n];c.moveTo(x,y);c.lineTo(p[0],p[1]);c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);}c.stroke();
  const cell=(cx,cy,r,ph,big)=>{const g=c.createRadialGradient(cx-r*0.35,cy-r*0.4,r*0.1,cx,cy,r);g.addColorStop(0,'rgba(220,240,255,0.45)');g.addColorStop(0.6,rgba(gc,0.16));g.addColorStop(1,rgba(gc,0.05));
    c.globalCompositeOperation='source-over';c.globalAlpha=a;c.fillStyle='rgba(4,12,24,0.88)';hexP(c,cx,cy,r,ph);c.fill();c.globalCompositeOperation='lighter';c.fillStyle=g;c.fill();c.strokeStyle=gc;c.globalAlpha=a*0.75;c.lineWidth=big?1.4:1;c.stroke();
    c.globalAlpha=a*0.22;hexP(c,cx,cy,r*0.62,ph);c.stroke();
    const pu=0.6+0.4*Math.sin(t*2.4+ph*3);dg(gc,cx,cy,r*0.9,0.5*a*pu);c.fillStyle='#ffffff';c.globalAlpha=a*0.85*pu;c.beginPath();c.arc(cx+Math.sin(t+ph)*r*0.12,cy+Math.cos(t*1.2+ph)*r*0.1,r*0.14,0,TAU);c.fill();
    c.globalAlpha=a*0.45;c.strokeStyle='#ffffff';c.beginPath();c.arc(cx,cy,r*0.74,Math.PI*1.12,Math.PI*1.42);c.stroke();};
  for(let i=0;i<n;i++)cell(P[i][0],P[i][1],P[i][2],i*0.7+t*0.2,false);
  cell(x,y,R*0.5,t*0.1,true);c.globalCompositeOperation='source-over';}
/* 가시 왕관: 깊은 바다의 왕관해파리 — 원뿔 갓, 띠 홈, 왕관 끝자락, 늘어진 촉수 */
function gCrownJelly(c,o,R,gc,a,t){const x=o.x,y=o.y-R*0.2,p=Math.sin(t*1.8),bw=R*0.78*(1+0.04*p),bh=R*0.95,top=y-bh*0.62,mid=y,rim=y+bh*0.32,np=8;
  c.globalCompositeOperation='lighter';c.strokeStyle=gc;c.lineWidth=1.2;
  for(let k=0;k<10;k++){const u=k/9-0.5,sx=x+u*bw*1.6;c.globalAlpha=a*0.28;c.beginPath();c.moveTo(sx,rim);c.bezierCurveTo(sx+Math.sin(t*1.4+k)*6,rim+R*0.5,sx+u*R*0.6+Math.sin(t*1.1+k*1.3)*10,rim+R*0.9,sx+u*R*0.9+Math.sin(t*0.9+k)*12,rim+R*(1.3+0.15*(k%3)));c.stroke();}
  c.globalCompositeOperation='source-over';c.globalAlpha=a*0.92;c.fillStyle='#0c0618';c.beginPath();c.moveTo(x-bw,rim);c.bezierCurveTo(x-bw*1.02,mid-bh*0.1,x-bw*0.5,top,x,top-bh*0.06);c.bezierCurveTo(x+bw*0.5,top,x+bw*1.02,mid-bh*0.1,x+bw,rim);
  for(let k=0;k<np;k++){const x1=x+bw-(k+0.5)*bw*2/np,x2=x+bw-(k+1)*bw*2/np;c.quadraticCurveTo(x1+bw/np*0.25,rim+R*0.2,x1,rim+R*0.25);c.quadraticCurveTo(x1-bw/np*0.25,rim+R*0.2,x2,rim);}c.closePath();c.fill();
  const g=c.createLinearGradient(0,top,0,rim);g.addColorStop(0,rgba(gc,0.08));g.addColorStop(0.55,rgba(gc,0.3));g.addColorStop(1,rgba(gc,0.08));c.globalCompositeOperation='lighter';c.globalAlpha=a;c.fillStyle=g;c.fill();c.strokeStyle=gc;c.globalAlpha=a*0.6;c.lineWidth=1.3;c.stroke();
  c.globalAlpha=a*0.45;c.lineWidth=1;c.beginPath();c.moveTo(x-bw*0.97,mid);c.quadraticCurveTo(x,mid+R*0.16,x+bw*0.97,mid);c.stroke();
  c.globalAlpha=a*0.2;c.beginPath();for(let k=1;k<6;k++){const u=k/6*2-1;c.moveTo(x+u*bw*0.25,top+bh*0.05);c.quadraticCurveTo(x+u*bw*0.85,mid-bh*0.25,x+u*bw*0.95,mid);}c.stroke();
  dg(gc,x,mid-bh*0.15,R*0.7,0.55*a*(0.7+0.3*p));dg('#ffffff',x,mid-bh*0.12,R*0.2,0.5*a);
  for(let k=0;k<np;k++){const x1=x+bw-(k+0.5)*bw*2/np;dg(gc,x1,rim+R*0.25,4,0.6*a*(0.5+0.5*Math.sin(t*3-k)));}c.globalCompositeOperation='source-over';}
/* 공허 수정: 천천히 도는 팔면체, 면마다 빛을 받는 정도가 다르고 속에 검은 공허가 비친다 */
function gOcta(c,o,R,gc,a,t){const x=o.x,y=o.y,ry=t*0.7,cy=Math.cos(ry),sy=Math.sin(ry),cx=Math.cos(0.38),sx=Math.sin(0.38),L=[-0.42,-0.62,0.66];
  const V=[[1,0,0],[-1,0,0],[0,1.45,0],[0,-1.45,0],[0,0,1],[0,0,-1]].map(p=>{const X=p[0]*cy+p[2]*sy,Z=-p[0]*sy+p[2]*cy,Y=p[1],Y2=Y*cx-Z*sx,Z2=Y*sx+Z*cx;return[X,Y2,Z2];});
  const F=[[0,2,4],[4,2,1],[1,2,5],[5,2,0],[4,3,0],[1,3,4],[5,3,1],[0,3,5]].map(f=>{const A=V[f[0]],B=V[f[1]],C=V[f[2]];let nx=(B[1]-A[1])*(C[2]-A[2])-(B[2]-A[2])*(C[1]-A[1]),ny=(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]),nz=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);
    const mx=A[0]+B[0]+C[0],my=A[1]+B[1]+C[1],mz=A[2]+B[2]+C[2];if(nx*mx+ny*my+nz*mz<0){nx=-nx;ny=-ny;nz=-nz;}const d=Math.hypot(nx,ny,nz)||1;return{f:f,z:mz/3,front:nz>0,lt:Math.max(0,(nx*L[0]+ny*L[1]+nz*L[2])/d)};}).sort((p,q)=>p.z-q.z);
  const S=R*0.72,px=v=>x+v[0]*S,py=v=>y+v[1]*S;
  c.globalCompositeOperation='lighter';for(let k=0;k<3;k++){const an=t*0.9+k*TAU/3,ox=x+Math.cos(an)*R*1.15,oy=y+Math.sin(an)*R*0.4;c.globalAlpha=a*0.7;c.fillStyle=gc;c.beginPath();c.moveTo(ox,oy-4);c.lineTo(ox+2.5,oy);c.lineTo(ox,oy+4);c.lineTo(ox-2.5,oy);c.closePath();c.fill();}
  dg(gc,x,y,R*1.1,0.22*a);c.globalCompositeOperation='source-over';c.globalAlpha=a;c.fillStyle='#000000';c.beginPath();c.arc(x,y,R*0.24,0,TAU);c.fill();
  for(const s of F){const A=V[s.f[0]],B=V[s.f[1]],C=V[s.f[2]];c.beginPath();c.moveTo(px(A),py(A));c.lineTo(px(B),py(B));c.lineTo(px(C),py(C));c.closePath();
    if(s.front){c.globalCompositeOperation='source-over';c.globalAlpha=a*0.5;c.fillStyle='#0a1222';c.fill();c.globalCompositeOperation='lighter';c.globalAlpha=a*(0.04+0.3*s.lt*s.lt);c.fillStyle=gc;c.fill();c.globalAlpha=a*0.75;c.strokeStyle=gc;c.lineWidth=1.1;c.stroke();}
    else{c.globalCompositeOperation='lighter';c.globalAlpha=a*0.18;c.strokeStyle=gc;c.lineWidth=0.8;c.stroke();}}
  c.globalCompositeOperation='lighter';c.globalAlpha=a*0.55;c.strokeStyle='#ffffff';c.lineWidth=1;c.beginPath();c.arc(x,y,R*0.24,0,TAU);c.stroke();
  const top=V[3];dg('#ffffff',px(top),py(top),R*0.35,0.6*a*(0.6+0.4*Math.sin(t*2.2)));c.globalCompositeOperation='source-over';}
/* 월석 거상: 갈라진 월석 껍데기(정동) — 판 사이로 속빛이 새고, 가운데 수정이 돈다 */
function gGeode(c,o,R,gc,a,t){const x=o.x,y=o.y,n=7,br=0.08+0.04*Math.sin(t*1.5);c.globalCompositeOperation='lighter';dg(gc,x,y,R*1.25,0.5*a);dg('#ffffff',x,y,R*0.38,0.7*a);
  for(let i=0;i<n;i++){const a0=i*TAU/n+t*0.12,a1=a0+TAU/n-0.13,am=(a0+a1)/2,cx=x+Math.cos(am)*R*br,cy=y+Math.sin(am)*R*br;
    const g=c.createRadialGradient(x-R*0.35,y-R*0.4,R*0.1,x,y,R);g.addColorStop(0,'#9096ac');g.addColorStop(0.6,'#3a3f55');g.addColorStop(1,'#151827');
    c.globalCompositeOperation='source-over';c.globalAlpha=a;c.fillStyle=g;c.beginPath();c.arc(cx,cy,R*0.92,a0,a1);c.arc(cx,cy,R*0.44,a1,a0,true);c.closePath();c.fill();
    c.globalCompositeOperation='lighter';c.strokeStyle=gc;c.lineWidth=1;c.globalAlpha=a*0.4;c.stroke();
    c.globalCompositeOperation='source-over';c.globalAlpha=a*0.4;c.fillStyle='#0c0e18';c.beginPath();c.arc(cx+Math.cos(am+0.12)*R*0.68,cy+Math.sin(am+0.12)*R*0.68,R*0.065,0,TAU);c.fill();}
  c.globalCompositeOperation='lighter';c.fillStyle=gc;for(let k=0;k<8;k++){const an=k*TAU/8-t*0.3;c.globalAlpha=a*0.55;c.beginPath();c.moveTo(x+Math.cos(an)*R*0.4,y+Math.sin(an)*R*0.4);c.lineTo(x+Math.cos(an+0.22)*R*0.16,y+Math.sin(an+0.22)*R*0.16);c.lineTo(x+Math.cos(an-0.22)*R*0.16,y+Math.sin(an-0.22)*R*0.16);c.closePath();c.fill();}
  c.globalCompositeOperation='source-over';}
/* 고대 석상: 떠 있는 이끼 낀 비석, 새겨진 원형 문양이 숨 쉬듯 빛나고 돌 조각이 둘레를 돈다 */
function gMonolith(c,o,R,gc,a,t){const x=o.x,y=o.y+Math.sin(t*1.1)*R*0.06,w=R*0.66,h=R*1.55;
  const stone=front=>{for(let k=0;k<3;k++){const an=t*0.8+k*TAU/3;if((Math.sin(an)>0)!==front)continue;const sx=x+Math.cos(an)*R*0.95,sy=y+Math.sin(an)*R*0.3;c.globalCompositeOperation='source-over';c.globalAlpha=a;c.fillStyle='#2a2a20';c.beginPath();c.moveTo(sx-5,sy);c.lineTo(sx-2,sy-5);c.lineTo(sx+5,sy-2);c.lineTo(sx+3,sy+4);c.closePath();c.fill();c.globalCompositeOperation='lighter';c.strokeStyle=gc;c.lineWidth=1;c.globalAlpha=a*0.5;c.stroke();}};
  c.globalCompositeOperation='lighter';c.strokeStyle=gc;c.lineWidth=1;for(let k=0;k<2;k++){const p=(t*0.35+k*0.5)%1;c.globalAlpha=a*0.32*(1-p);c.beginPath();c.ellipse(x,o.y+h*0.6,R*(0.45+p*0.8),R*(0.1+p*0.18),0,0,TAU);c.stroke();}
  stone(false);
  c.globalCompositeOperation='source-over';const g=c.createLinearGradient(x-w*0.5,0,x+w*0.5,0);g.addColorStop(0,'#1a1a14');g.addColorStop(0.4,'#3e3e30');g.addColorStop(1,'#0e0e0a');c.globalAlpha=a;c.fillStyle=g;
  c.beginPath();c.moveTo(x-w*0.5,y+h*0.5);c.lineTo(x-w*0.5,y-h*0.3);c.quadraticCurveTo(x-w*0.5,y-h*0.5,x,y-h*0.5);c.quadraticCurveTo(x+w*0.5,y-h*0.5,x+w*0.5,y-h*0.3);c.lineTo(x+w*0.5,y+h*0.5);c.closePath();c.fill();
  c.globalCompositeOperation='lighter';c.strokeStyle=gc;c.globalAlpha=a*0.3;c.lineWidth=1.2;c.stroke();
  c.globalCompositeOperation='source-over';c.fillStyle='#24442a';c.globalAlpha=a*0.9;c.beginPath();for(let k=0;k<6;k++){const u=k/5-0.5,mx=x+u*w*0.85,my=y-h*0.45+Math.abs(u)*h*0.14,mr=R*(0.09+0.03*Math.sin(k*2.3));c.moveTo(mx+mr,my);c.arc(mx,my,mr,0,TAU);}c.fill();
  const gy=y-h*0.04,pu=0.6+0.4*Math.sin(t*2);c.globalCompositeOperation='lighter';dg(gc,x,gy,R*0.6,0.4*a*pu);c.strokeStyle=gc;c.lineWidth=1.3;c.globalAlpha=a*(0.5+0.4*pu);c.beginPath();c.arc(x,gy,R*0.19,0,TAU);c.stroke();c.lineWidth=1;c.globalAlpha=a*0.5;c.beginPath();c.arc(x,gy,R*0.1,0,TAU);c.stroke();
  c.beginPath();for(let k=0;k<4;k++){const an=k*Math.PI/2+t*0.3;c.moveTo(x+Math.cos(an)*R*0.23,gy+Math.sin(an)*R*0.23);c.lineTo(x+Math.cos(an)*R*0.3,gy+Math.sin(an)*R*0.3);}c.stroke();
  c.globalAlpha=a*0.3*pu;c.beginPath();c.moveTo(x,gy+R*0.32);c.lineTo(x,y+h*0.45);c.moveTo(x,gy-R*0.32);c.lineTo(x,y-h*0.36);c.stroke();
  stone(true);c.globalCompositeOperation='source-over';}
/* 이끼 거인: 둥근 바위에 이끼 갓, 고사리 새싹과 빛버섯, 가운데 금에서 속빛이 샌다 */
function gBoulder(c,o,R,gc,a,t){const x=o.x,y=o.y,rk=rockShape(o),P=[];for(let i=0;i<9;i++){const an=i*TAU/9+0.2,r=R*(0.86+0.14*rk[i]);P.push([x+Math.cos(an)*r,y+Math.sin(an)*r*0.92]);}
  const path=()=>{c.beginPath();for(let i=0;i<9;i++){const p=P[i],q=P[(i+1)%9],m=[(p[0]+q[0])/2,(p[1]+q[1])/2];if(i)c.quadraticCurveTo(p[0],p[1],m[0],m[1]);else c.moveTo(m[0],m[1]);}const p=P[0],q=P[1];c.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2);c.closePath();};
  c.globalCompositeOperation='source-over';const g=c.createRadialGradient(x-R*0.3,y-R*0.4,R*0.1,x,y,R*1.05);g.addColorStop(0,'#3c4436');g.addColorStop(0.6,'#1c2218');g.addColorStop(1,'#0a0c08');c.globalAlpha=a;c.fillStyle=g;path();c.fill();
  c.globalCompositeOperation='lighter';c.strokeStyle=gc;c.lineWidth=1.2;c.globalAlpha=a*0.25;c.stroke();
  c.globalCompositeOperation='source-over';c.fillStyle='#2a5a30';c.globalAlpha=a*0.95;c.beginPath();for(let i=0;i<9;i++){const an=Math.PI*1.05+i*Math.PI*0.11,mr=R*(0.18+0.05*Math.sin(i*2.1));const mx=x+Math.cos(an)*R*0.78,my=y+Math.sin(an)*R*0.72;c.moveTo(mx+mr,my);c.arc(mx,my,mr,0,TAU);}c.fill();
  c.globalCompositeOperation='lighter';c.strokeStyle=gc;c.globalAlpha=a*0.3;c.beginPath();for(let i=0;i<9;i++){const an=Math.PI*1.05+i*Math.PI*0.11,mr=R*(0.18+0.05*Math.sin(i*2.1)),mx=x+Math.cos(an)*R*0.78,my=y+Math.sin(an)*R*0.72;c.moveTo(mx+Math.cos(Math.PI*1.1)*mr,my+Math.sin(Math.PI*1.1)*mr);c.arc(mx,my,mr,Math.PI*1.1,Math.PI*1.7);}c.stroke();
  c.globalCompositeOperation='source-over';for(let k=0;k<3;k++){const bx=x+(k-1)*R*0.42,by=y-R*(0.9-Math.abs(k-1)*0.12);leaf(c,bx,by,-Math.PI/2+(k-1)*0.5+Math.sin(t*1.3+k)*0.1,R*0.32,R*0.1,'#0e2a14','#3a7a44',a);}
  const pu=0.6+0.4*Math.sin(t*2.2);c.globalCompositeOperation='lighter';c.strokeStyle=gc;c.lineCap='round';c.lineWidth=1.6;c.globalAlpha=a*(0.45+0.45*pu);c.beginPath();c.moveTo(x-R*0.3,y-R*0.38);c.lineTo(x-R*0.12,y-R*0.12);c.lineTo(x-R*0.18,y+R*0.12);c.lineTo(x+R*0.02,y+R*0.36);c.lineTo(x+R*0.06,y+R*0.62);c.moveTo(x-R*0.12,y-R*0.12);c.lineTo(x+R*0.14,y-R*0.02);c.stroke();c.lineCap='butt';dg(gc,x-R*0.08,y+R*0.05,R*0.55,0.42*a*pu);
  for(let k=0;k<3;k++){const an=Math.PI*(1.62+k*0.09),mx=x+Math.cos(an)*R*0.9,my=y+Math.sin(an)*R*0.84-R*0.06,mr=R*(0.09-k*0.015);c.globalCompositeOperation='source-over';c.globalAlpha=a;c.fillStyle='#1a2a1c';c.fillRect(mx-1,my,2,R*0.1);dg(COL.fly,mx,my,mr*2.4,0.5*a*(0.6+0.4*Math.sin(t*2+k)));c.globalCompositeOperation='lighter';c.globalAlpha=a*0.85;c.fillStyle='#d8ff9a';c.beginPath();c.arc(mx,my,mr,Math.PI,TAU);c.closePath();c.fill();}
  c.globalCompositeOperation='source-over';}
/* 퀘이사: 기울어진 강착 원반과 위아래로 뻗는 빛줄기, 줄기를 따라 빛 매듭이 흘러간다 */
function gQuasar(c,o,R,gc,a,t){const x=o.x,y=o.y,tl=-0.35,ca=Math.cos(tl),sa=Math.sin(tl),jx=-sa,jy=ca;
  c.globalCompositeOperation='lighter';for(const s of[1,-1]){const ex=x+jx*s*R*2.3,ey=y+jy*s*R*2.3,g=c.createLinearGradient(x,y,ex,ey);g.addColorStop(0,'rgba(255,255,255,0.7)');g.addColorStop(1,rgba(gc,0));c.fillStyle=g;c.globalAlpha=a;
    c.beginPath();c.moveTo(x+ca*R*0.08,y+sa*R*0.08);c.lineTo(ex+ca*R*0.16,ey+sa*R*0.16);c.lineTo(ex-ca*R*0.16,ey-sa*R*0.16);c.lineTo(x-ca*R*0.08,y-sa*R*0.08);c.closePath();c.fill();
    for(let k=0;k<3;k++){const p=(t*0.8+k/3)%1;dg(k%2?gc:'#ffffff',x+jx*s*R*2.3*p,y+jy*s*R*2.3*p,R*0.14*(1-p*0.5),0.6*a*(1-p));}}
  const disk=front=>{for(let k=0;k<3;k++){c.strokeStyle=k?gc:'#ffffff';c.lineWidth=3.2-k;c.globalAlpha=a*(front?0.7:0.4)*(1-k*0.25);c.beginPath();c.ellipse(x,y,R*(0.75+k*0.22),R*(0.2+k*0.06),tl,front?0:Math.PI,front?Math.PI:TAU);c.stroke();}};
  disk(false);dg(gc,x,y,R*1.3,0.5*a);dg('#ffffff',x,y,R*0.45,0.95*a);c.globalAlpha=a;c.fillStyle='#ffffff';c.beginPath();c.arc(x,y,R*0.15,0,TAU);c.fill();disk(true);c.globalCompositeOperation='source-over';}
DRAW.g_abyss=function(c,o,R,col,a){const k=o.gk,t=o.age,gc=o.flash>0?'#ffffff':col;gBase(c,o,R,a);if(k===0)gColony(c,o,R,gc,a,t);else if(k===1)gCrownJelly(c,o,R,gc,a,t);else gOcta(c,o,R,gc,a,t);};
{const gs=DRAW.g_surface,gm=DRAW.g_moon,gp=DRAW.g_space;
  DRAW.g_surface=function(c,o,R,col,a){const gc=o.flash>0?'#ffffff':col;if(o.gk===0){gBase(c,o,R,a);gBoulder(c,o,R,gc,a,o.age);}else if(o.gk===2){gBase(c,o,R,a);gMonolith(c,o,R,gc,a,o.age);}else gs(c,o,R,col,a);};
  DRAW.g_moon=function(c,o,R,col,a){if(o.gk===0){gBase(c,o,R,a);gGeode(c,o,R,o.flash>0?'#ffffff':col,a,o.age);}else gm(c,o,R,col,a);};
  DRAW.g_space=function(c,o,R,col,a){if(o.gk===2){gBase(c,o,R,a);gQuasar(c,o,R,o.flash>0?'#ffffff':col,a,o.age);}else gp(c,o,R,col,a);};}
