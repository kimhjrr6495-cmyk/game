'use strict';
/* ABYSS LANTERN — 몬스터 · 수호자 · 보물상자 그림 */
/* 맵별 몬스터 그림 — (ctx, 개체, 반지름, 색, 알파). 행동은 같고 모습만 다르다 */
function polyPath(c,x,y,n,r,rot){c.beginPath();for(let k=0;k<n;k++){const an=rot+k*TAU/n;if(k)c.lineTo(x+Math.cos(an)*r,y+Math.sin(an)*r);else c.moveTo(x+Math.cos(an)*r,y+Math.sin(an)*r);}c.closePath();}
function rockShape(o){if(!o.rk){o.rk=[];for(let k=0;k<9;k++)o.rk.push(rnd(0.78,1.08));}return o.rk;}
const DRAW={
  mote(c,o,R,col,a){c.fillStyle=col;c.beginPath();c.arc(o.x,o.y,R*0.8,0,TAU);c.fill();const tw=Math.sin(o.age*4+o.ph);if(tw>0.55){c.globalAlpha=a*(tw-0.55)*2;c.strokeStyle=col;c.lineWidth=0.8;c.beginPath();c.moveTo(o.x-R*2.4,o.y);c.lineTo(o.x+R*2.4,o.y);c.moveTo(o.x,o.y-R*2.4);c.lineTo(o.x,o.y+R*2.4);c.stroke();}},
  star4(c,o,R,col,a){const s=R*(1.3+0.5*Math.sin(o.age*5+o.ph));c.fillStyle=col;c.beginPath();for(let k=0;k<8;k++){const an=o.ph+k*Math.PI/4,r=k%2?s*0.28:s;if(k)c.lineTo(o.x+Math.cos(an)*r,o.y+Math.sin(an)*r);else c.moveTo(o.x+Math.cos(an)*r,o.y+Math.sin(an)*r);}c.closePath();c.fill();},
  fluff(c,o,R,col,a){const rot=o.age*0.6+o.ph;c.strokeStyle=col;c.lineWidth=0.7;c.globalAlpha=a*0.8;c.beginPath();for(let k=0;k<8;k++){const an=rot+k*TAU/8;c.moveTo(o.x,o.y);c.lineTo(o.x+Math.cos(an)*R*2,o.y+Math.sin(an)*R*2);}c.stroke();c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.arc(o.x,o.y,R*0.45,0,TAU);c.fill();
    for(let k=0;k<8;k++){const an=rot+k*TAU/8;c.fillRect(o.x+Math.cos(an)*R*2-0.7,o.y+Math.sin(an)*R*2-0.7,1.4,1.4);}},
  wisp(c,o,R,col,a){const f=Math.sin(o.age*9+o.ph)*0.18;c.save();c.translate(o.x,o.y);c.rotate(f);c.fillStyle=col;c.globalAlpha=a*0.8;c.beginPath();c.moveTo(0,-R*2.1);c.quadraticCurveTo(R*1.15,-R*0.4,R*0.95,R*0.3);c.arc(0,R*0.3,R*0.95,0,Math.PI);c.quadraticCurveTo(-R*1.15,-R*0.4,0,-R*2.1);c.fill();
    c.globalAlpha=a;c.fillStyle='#ffffff';c.beginPath();c.arc(0,R*0.35,R*0.42,0,TAU);c.fill();c.restore();},
  lantern(c,o,R,col,a){const sw=Math.sin(o.age*1.6+o.ph)*0.08;c.save();c.translate(o.x,o.y);c.rotate(sw);c.fillStyle=col;c.globalAlpha=a*0.85;c.beginPath();c.moveTo(-R*0.7,-R*1.1);c.lineTo(R*0.7,-R*1.1);c.quadraticCurveTo(R*1.15,0,R*0.8,R*1.05);c.lineTo(-R*0.8,R*1.05);c.quadraticCurveTo(-R*1.15,0,-R*0.7,-R*1.1);c.fill();c.globalAlpha=a*0.35;c.strokeStyle='#ffe9c8';c.lineWidth=0.8;c.beginPath();c.moveTo(-R*0.25,-R*1.1);c.lineTo(-R*0.32,R*1.05);c.moveTo(R*0.25,-R*1.1);c.lineTo(R*0.32,R*1.05);c.stroke();
    c.globalAlpha=a;c.fillStyle='#fff3d8';c.beginPath();c.ellipse(0,R*0.35,R*0.38,R*0.55,0,0,TAU);c.fill();c.strokeStyle='#ffe9c8';c.lineWidth=1;c.beginPath();c.moveTo(-R*0.7,-R*1.1);c.lineTo(R*0.7,-R*1.1);c.moveTo(-R*0.8,R*1.05);c.lineTo(R*0.8,R*1.05);c.stroke();c.restore();},
  fox(c,o,R,col,a){if(o.st===1&&Math.floor(o.age*30)%2)col='#ffffff';c.save();c.translate(o.x,o.y);c.rotate(o.ang);c.fillStyle=col;c.beginPath();c.moveTo(R*1.6,0);c.lineTo(R*0.4,-R*0.7);c.lineTo(R*0.7,-R*1.2);c.lineTo(R*0.1,-R*0.75);c.lineTo(-R*0.9,-R*0.5);c.lineTo(-R*0.9,R*0.5);c.lineTo(R*0.4,R*0.7);c.closePath();c.fill();c.fillStyle='#ffffff';c.beginPath();c.arc(R*0.75,-R*0.2,R*0.13,0,TAU);c.fill();c.fillStyle=col;
    const w=Math.sin(o.age*10+o.ph)*R*0.5;c.globalAlpha=a*0.85;c.beginPath();c.moveTo(-R*0.8,-R*0.3);c.quadraticCurveTo(-R*2,-R*0.6+w,-R*2.8,w);c.quadraticCurveTo(-R*2,R*0.6+w,-R*0.8,R*0.3);c.fill();c.fillStyle='#ffffff';c.beginPath();c.arc(-R*2.6,w,R*0.3,0,TAU);c.fill();c.restore();},
  bird(c,o,R,col,a,big){if(o.st===1&&Math.floor(o.age*30)%2)col='#ffffff';const fl=Math.sin(o.age*(big?7:13)+o.ph)*0.35,s=big?1.35:1;c.save();c.translate(o.x,o.y);c.rotate(o.ang);c.scale(s,s);c.fillStyle=col;c.beginPath();
    c.moveTo(R*1.5,0);c.quadraticCurveTo(R*0.4,-R*0.5,-R*0.7,-R*(1.9+fl));c.lineTo(-R*0.35,-R*0.25);c.lineTo(-R*1.5,-R*0.45);c.lineTo(-R*1.05,0);c.lineTo(-R*1.5,R*0.45);c.lineTo(-R*0.35,R*0.25);c.lineTo(-R*0.7,R*(1.9+fl));c.quadraticCurveTo(R*0.4,R*0.5,R*1.5,0);c.fill();
    c.fillStyle='#ffffff';c.globalAlpha=a*0.8;c.beginPath();c.arc(R*0.85,0,R*0.2,0,TAU);c.fill();c.restore();},
  falcon(c,o,R,col,a){DRAW.bird(c,o,R,col,a,true);},
  /* 월면 탐사 드론: 납작한 캡슐 몸체, 외눈 렌즈, 뒤쪽 추진 불꽃. st1 = 돌진 예고(깜빡임), st2 = 돌진 */
  probe(c,o,R,col,a){const t=o.age,bob=Math.sin(t*3+o.ph)*R*0.15,dir=Math.cos(o.ang)>=0?1:-1,warn=o.st===1&&Math.floor(t*30)%2,dash=o.st===2,lc=warn?'#ffffff':col;
    c.save();c.translate(o.x,o.y+bob);c.scale(dir,1);c.rotate(Math.sin(t*2+o.ph)*0.07);
    const fl=dash?1.9:0.75+0.2*Math.sin(t*22+o.ph);c.globalCompositeOperation='lighter';dg(col,-R*1.2,0,R*(0.8+fl*0.6),0.32*a);
    c.globalAlpha=a*0.75;c.fillStyle=col;c.beginPath();c.moveTo(-R*0.92,-R*0.2);c.lineTo(-R*(1.05+fl*0.95),0);c.lineTo(-R*0.92,R*0.2);c.closePath();c.fill();
    c.globalAlpha=a;c.fillStyle='#ffffff';c.beginPath();c.moveTo(-R*0.92,-R*0.09);c.lineTo(-R*(1.0+fl*0.45),0);c.lineTo(-R*0.92,R*0.09);c.closePath();c.fill();
    c.globalCompositeOperation='source-over';c.fillStyle='#11152a';c.strokeStyle=lc;c.lineWidth=1.3;
    c.beginPath();c.moveTo(-R*0.35,R*0.42);c.lineTo(-R*0.85,R*0.9);c.lineTo(-R*0.05,R*0.5);c.closePath();c.fill();c.stroke();
    c.beginPath();c.ellipse(-R*0.12,-R*0.3,R*0.55,R*0.36,0,Math.PI,TAU);c.closePath();c.fill();c.stroke();
    c.beginPath();c.ellipse(0,0,R*1.05,R*0.52,0,0,TAU);c.fill();c.stroke();
    c.globalAlpha=a*0.45;c.beginPath();c.moveTo(-R*0.82,R*0.08);c.lineTo(R*0.3,R*0.08);c.moveTo(-R*0.3,-R*0.28);c.lineTo(-R*0.3,R*0.08);c.stroke();
    c.globalAlpha=a;c.beginPath();c.moveTo(-R*0.3,-R*0.64);c.lineTo(-R*0.55,-R*1.15);c.stroke();
    c.globalCompositeOperation='lighter';const bl=Math.sin(t*4+o.ph)>0.55;if(bl)dg(col,-R*0.55,-R*1.15,R*0.45,0.8*a);c.fillStyle=bl?'#ffffff':col;c.beginPath();c.arc(-R*0.55,-R*1.15,R*0.09,0,TAU);c.fill();
    const ex=R*0.6+Math.sin(t*1.7+o.ph)*R*0.06;dg(lc,ex,0,R*(dash?1.3:0.95),(dash?0.7:0.5)*a);c.fillStyle=lc;c.beginPath();c.arc(ex,0,R*0.24,0,TAU);c.fill();c.fillStyle='#ffffff';c.beginPath();c.arc(ex+R*0.05,-R*0.05,R*0.09,0,TAU);c.fill();
    c.restore();},
  meteor(c,o,R,col,a){c.save();c.translate(o.x,o.y);c.rotate(o.ang);const L=o.st===2?R*7:R*3.5,g=c.createLinearGradient(0,0,-L,0);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,180,120,0)');c.fillStyle=g;c.globalAlpha=a*0.8;c.beginPath();c.moveTo(0,-R*0.8);c.lineTo(-L,0);c.lineTo(0,R*0.8);c.fill();
    c.globalAlpha=a;c.fillStyle=o.st===1&&Math.floor(o.age*30)%2?'#ffffff':'#ffe9c8';polyPath(c,0,0,6,R,o.age*2);c.fill();c.restore();},
  comet(c,o,R,col,a,rb){const L=R*6,an=o.ang+Math.PI;c.save();c.translate(o.x,o.y);c.rotate(an);const g=c.createLinearGradient(0,0,L,0);g.addColorStop(0,col);g.addColorStop(1,'rgba(160,239,255,0)');c.fillStyle=g;c.globalAlpha=a*0.7;c.beginPath();c.moveTo(0,-R);c.quadraticCurveTo(L*0.5,-R*0.6,L,Math.sin(o.age*4)*R*0.6);c.quadraticCurveTo(L*0.5,R*0.6,0,R);c.fill();c.restore();
    c.globalAlpha=a;c.fillStyle='#ffffff';c.beginPath();c.arc(o.x,o.y,R*0.75,0,TAU);c.fill();c.strokeStyle=col;c.lineWidth=1.2;c.beginPath();c.arc(o.x,o.y,R*1.05,0,TAU);c.stroke();},
  mushroom(c,o,R,col,a){dg(col,o.x,o.y+R*0.1,R*1.8,a*0.22);c.globalAlpha=a;c.fillStyle='#e8fff4';c.globalAlpha=a*0.8;c.fillRect(o.x-R*0.25,o.y-R*0.1,R*0.5,R*1.1);c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.ellipse(o.x,o.y-R*0.1,R*1.15,R*0.9,0,Math.PI,TAU);c.closePath();c.fill();
    c.fillStyle='#ffffff';for(let k=0;k<3;k++){c.beginPath();c.arc(o.x+(k-1)*R*0.5,o.y-R*(0.45+0.15*(k%2)),R*0.14,0,TAU);c.fill();}},
  cpod(c,o,R,col,a){c.fillStyle=col;c.strokeStyle='#ffffff';c.lineWidth=0.8;for(let k=0;k<3;k++){const an=-Math.PI/2+(k-1)*0.6,x=o.x+Math.cos(an)*R*0.35,y=o.y+R*0.3+Math.sin(an)*R*0.35;c.save();c.translate(x,y);c.rotate(an+Math.PI/2);c.beginPath();c.moveTo(0,-R*1.2);c.lineTo(R*0.35,0);c.lineTo(0,R*0.35);c.lineTo(-R*0.35,0);c.closePath();c.globalAlpha=a*0.8;c.fill();c.globalAlpha=a;c.stroke();c.restore();}},
  proto(c,o,R,col,a){c.fillStyle='#ffffff';c.beginPath();c.arc(o.x,o.y,R*0.45,0,TAU);c.fill();c.strokeStyle=col;c.lineWidth=1.3;for(let k=0;k<3;k++){const st=o.age*1.6+k*TAU/3;c.beginPath();c.arc(o.x,o.y,R*(0.75+0.2*k),st,st+1.8);c.stroke();}},
  cloud(c,o,R,col,a,two){const n=two?2:1;for(let q=0;q<n;q++){const ox=two?(q?R*0.55:-R*0.55)+Math.sin(o.age*3+o.ph)*R*0.1:0,s=two?0.7:1;c.fillStyle=col;c.globalAlpha=a*0.8;
      for(let k=0;k<4;k++){const an=k*1.6+o.ph,rr=R*s*(0.55+0.15*k%2);c.beginPath();c.arc(o.x+ox+Math.cos(an)*R*0.5*s,o.y+Math.sin(an)*R*0.3*s,rr,0,TAU);c.fill();}}
    if(!two&&Math.sin(o.age*7+o.ph)>0.93){c.globalAlpha=a;c.strokeStyle='#ffffff';c.lineWidth=1.2;c.beginPath();c.moveTo(o.x,o.y+R*0.5);c.lineTo(o.x-R*0.3,o.y+R*1.1);c.lineTo(o.x+R*0.1,o.y+R*1.1);c.lineTo(o.x-R*0.2,o.y+R*1.7);c.stroke();}},
  cloud2(c,o,R,col,a){DRAW.cloud(c,o,R,col,a,true);},
  owl(c,o,R,col,a){const fl=Math.sin(o.age*10+o.ph)*0.3;c.save();c.translate(o.x,o.y);c.rotate(o.ang+Math.PI/2);c.fillStyle='#1a120a';c.strokeStyle=col;c.lineWidth=1.2;
    for(const s of[-1,1]){c.beginPath();c.moveTo(s*R*0.6,-R*0.2);c.quadraticCurveTo(s*R*(2.2+fl),R*0.1,s*R*0.6,R*0.9);c.closePath();c.fill();c.stroke();}
    c.beginPath();c.ellipse(0,0,R*0.85,R*1.05,0,0,TAU);c.fill();c.stroke();c.beginPath();c.moveTo(-R*0.6,-R*0.8);c.lineTo(-R*0.75,-R*1.3);c.lineTo(-R*0.25,-R*0.95);c.moveTo(R*0.6,-R*0.8);c.lineTo(R*0.75,-R*1.3);c.lineTo(R*0.25,-R*0.95);c.stroke();
    const bl=((o.age+o.ph*3)%3.6)<0.15;c.fillStyle=col;if(bl){c.fillRect(-R*0.55,-R*0.38,R*0.44,R*0.07);c.fillRect(R*0.11,-R*0.38,R*0.44,R*0.07);}else{c.beginPath();c.arc(-R*0.33,-R*0.35,R*0.22,0,TAU);c.arc(R*0.33,-R*0.35,R*0.22,0,TAU);c.fill();c.fillStyle='#ffffff';c.beginPath();c.arc(-R*0.28,-R*0.41,R*0.06,0,TAU);c.arc(R*0.38,-R*0.41,R*0.06,0,TAU);c.fill();}c.restore();},
  hound(c,o,R,col,a){c.save();c.translate(o.x,o.y);c.rotate(o.ang);c.fillStyle='#0c0e18';c.strokeStyle=col;c.lineWidth=1.2;c.beginPath();c.moveTo(R*1.6,R*0.1);c.lineTo(R*0.6,-R*0.5);c.lineTo(R*0.55,-R*1.1);c.lineTo(R*0.15,-R*0.6);c.quadraticCurveTo(-R*1,-R*0.8,-R*1.6,-R*0.1);c.quadraticCurveTo(-R*1,R*0.7,R*0.3,R*0.6);c.closePath();c.fill();c.stroke();
    c.globalAlpha=a*0.6;c.beginPath();for(let k=0;k<3;k++){c.moveTo(-R*(0.2+k*0.4),-R*0.5);c.lineTo(-R*(0.6+k*0.5),-R*(0.95+Math.sin(o.age*6+k)*0.15));}c.stroke();c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.arc(R*0.85,-R*0.15,R*0.16,0,TAU);c.fill();c.restore();},
  wing(c,o,R,col,a){const sh=o.shield,op=sh?0.15:1+0.2*Math.sin(o.age*6);c.save();c.translate(o.x,o.y);c.fillStyle=sh?'#2a3248':'#141a2a';c.strokeStyle=sh?'#ffffff':col;c.lineWidth=sh?2:1.2;
    for(const s of[-1,1]){c.beginPath();c.moveTo(0,-R*0.2);c.quadraticCurveTo(s*R*1.8*op,-R*1.2,s*R*(0.6+1.3*op),R*0.6);c.quadraticCurveTo(s*R*0.5,R*0.4,0,R*0.7);c.closePath();c.fill();c.stroke();}
    c.fillStyle=col;c.beginPath();c.arc(0,R*0.1,R*0.35,0,TAU);c.fill();c.restore();},
  crescent(c,o,R,col,a){const sh=o.shield;c.strokeStyle=sh?'#ffffff':col;c.lineWidth=sh?2:1.2;c.fillStyle='#14120a';
    if(sh){c.beginPath();c.arc(o.x,o.y,R,0,TAU);c.fill();c.stroke();c.globalAlpha=a*0.5;c.beginPath();c.arc(o.x,o.y,R*0.6,0,TAU);c.stroke();}
    else{const r0=o.age*0.4+o.ph;c.fillStyle=col;c.globalAlpha=a*0.85;c.beginPath();c.arc(o.x,o.y,R,r0,r0+Math.PI*1.4);c.arc(o.x+Math.cos(r0+Math.PI*0.7)*R*0.45,o.y+Math.sin(r0+Math.PI*0.7)*R*0.45,R*0.7,r0+Math.PI*1.4,r0,true);c.fill();c.globalAlpha=a;c.fillStyle='#ffffff';c.beginPath();c.arc(o.x,o.y,R*0.25,0,TAU);c.fill();}},
  ring(c,o,R,col,a){const sh=o.shield,tilt=sh?Math.PI/2:0.35+0.1*Math.sin(o.age);c.fillStyle=o.type==='clam'?col:'#1a140c';c.strokeStyle=sh?'#ffffff':col;c.lineWidth=sh?2:1.2;
    c.beginPath();c.ellipse(o.x,o.y,R*1.8,R*0.5,tilt,Math.PI,TAU);c.stroke();c.beginPath();c.arc(o.x,o.y,R*0.8,0,TAU);c.fill();c.stroke();if(o.type!=='clam'){c.globalAlpha=a*0.4;c.beginPath();c.moveTo(o.x-R*0.75,o.y-R*0.1);c.lineTo(o.x+R*0.75,o.y+R*0.1);c.stroke();c.globalAlpha=a;}
    c.beginPath();c.ellipse(o.x,o.y,R*1.8,R*0.5,tilt,0,Math.PI);c.stroke();},
  hail(c,o,R,col,a){c.save();c.translate(o.x,o.y);c.rotate(o.age*0.4+o.ph);c.strokeStyle=col;c.lineWidth=1.4;c.beginPath();for(let k=0;k<6;k++){const an=k*TAU/6,ex=Math.cos(an)*R*1.45,ey=Math.sin(an)*R*1.45;c.moveTo(0,0);c.lineTo(ex,ey);
      const bx=Math.cos(an)*R*0.9,by=Math.sin(an)*R*0.9;c.moveTo(bx,by);c.lineTo(bx+Math.cos(an+0.7)*R*0.4,by+Math.sin(an+0.7)*R*0.4);c.moveTo(bx,by);c.lineTo(bx+Math.cos(an-0.7)*R*0.4,by+Math.sin(an-0.7)*R*0.4);}c.stroke();
    c.fillStyle='#0e1828';polyPath(c,0,0,6,R*0.55,0);c.fill();c.stroke();c.restore();},
  rock(c,o,R,col,a){const rk=rockShape(o),rot=o.age*0.25+o.ph;c.fillStyle='#16161c';c.strokeStyle=col;c.lineWidth=1.3;c.beginPath();for(let k=0;k<9;k++){const an=rot+k*TAU/9,r=R*rk[k];if(k)c.lineTo(o.x+Math.cos(an)*r,o.y+Math.sin(an)*r);else c.moveTo(o.x+Math.cos(an)*r,o.y+Math.sin(an)*r);}c.closePath();c.fill();c.stroke();
    c.globalAlpha=a*0.6;c.lineWidth=1;c.beginPath();c.arc(o.x+Math.cos(rot)*R*0.35,o.y+Math.sin(rot)*R*0.35,R*0.22,0,TAU);c.moveTo(o.x+Math.cos(rot+2.6)*R*0.4+R*0.15,o.y+Math.sin(rot+2.6)*R*0.4);c.arc(o.x+Math.cos(rot+2.6)*R*0.4,o.y+Math.sin(rot+2.6)*R*0.4,R*0.15,0,TAU);c.stroke();
    c.globalAlpha=a;c.beginPath();for(let k=0;k<9;k+=2){const an=rot+k*TAU/9,r=R*rk[k];c.moveTo(o.x+Math.cos(an)*r,o.y+Math.sin(an)*r);c.lineTo(o.x+Math.cos(an)*(r+R*0.35),o.y+Math.sin(an)*(r+R*0.35));}c.stroke();},
  pod(c,o,R,col,a){const pu=0.5+0.5*Math.sin(o.age*5+o.ph);c.save();c.translate(o.x,o.y);c.rotate(o.ph);c.fillStyle='#1c1406';c.strokeStyle=col;c.lineWidth=1.3;c.beginPath();c.ellipse(0,0,R*0.75,R*1.15,0,0,TAU);c.fill();c.stroke();
    c.beginPath();c.moveTo(0,-R*1.15);c.quadraticCurveTo(R*0.3,0,0,R*1.15);c.moveTo(0,-R*1.15);c.quadraticCurveTo(-R*0.3,0,0,R*1.15);c.stroke();c.globalAlpha=a*(0.4+0.6*pu);c.fillStyle=col;c.beginPath();c.arc(0,0,R*0.32,0,TAU);c.fill();c.restore();},
  geode(c,o,R,col,a){const pu=0.5+0.5*Math.sin(o.age*5+o.ph);c.fillStyle='#120c1c';c.strokeStyle=col;c.lineWidth=1.3;polyPath(c,o.x,o.y,7,R,o.ph);c.fill();c.stroke();c.globalAlpha=a*(0.45+0.55*pu);c.fillStyle=col;
    for(let k=0;k<4;k++){const an=o.ph+k*TAU/4;c.beginPath();c.moveTo(o.x,o.y);c.lineTo(o.x+Math.cos(an-0.3)*R*0.7,o.y+Math.sin(an-0.3)*R*0.7);c.lineTo(o.x+Math.cos(an+0.3)*R*0.7,o.y+Math.sin(an+0.3)*R*0.7);c.closePath();c.fill();}},
  spark(c,o,R,col,a){const pu=0.5+0.5*Math.sin(o.age*7+o.ph);c.fillStyle='#ffffff';c.beginPath();c.arc(o.x,o.y,R*(0.45+0.15*pu),0,TAU);c.fill();c.strokeStyle=col;c.lineWidth=1.2;c.beginPath();c.arc(o.x,o.y,R,0,TAU);c.stroke();
    c.beginPath();for(let k=0;k<3;k++){const an=rnd(TAU);let px=o.x+Math.cos(an)*R*0.5,py=o.y+Math.sin(an)*R*0.5;c.moveTo(px,py);for(let q=1;q<=3;q++){px=o.x+Math.cos(an+q*0.2)*R*(0.5+q*0.35)+rnd(-2,2);py=o.y+Math.sin(an+q*0.2)*R*(0.5+q*0.35)+rnd(-2,2);c.lineTo(px,py);}}c.stroke();},
  twinmoon(c,o,R,col,a){const an=o.age*2+o.ph;for(let s of[0,Math.PI]){const x=o.x+Math.cos(an+s)*R*0.55,y=o.y+Math.sin(an+s)*R*0.4;c.fillStyle=col;c.beginPath();c.arc(x,y,R*0.6,0,TAU);c.fill();c.fillStyle='rgba(20,20,40,0.45)';c.beginPath();c.arc(x+R*0.15,y-R*0.1,R*0.16,0,TAU);c.fill();}},
  binary(c,o,R,col,a){const an=o.age*3+o.ph;c.strokeStyle=col;c.lineWidth=0.8;c.globalAlpha=a*0.5;c.beginPath();c.ellipse(o.x,o.y,R*0.8,R*0.5,0,0,TAU);c.stroke();c.globalAlpha=a;
    for(let s of[0,Math.PI]){const x=o.x+Math.cos(an+s)*R*0.8,y=o.y+Math.sin(an+s)*R*0.5;c.fillStyle=s?col:'#ffffff';c.beginPath();c.arc(x,y,R*0.42,0,TAU);c.fill();}},
  eclipse(c,o,R,col,a){c.fillStyle='#05050c';c.beginPath();c.arc(o.x,o.y,R,0,TAU);c.fill();c.strokeStyle=col;c.lineWidth=1.5;c.beginPath();c.arc(o.x,o.y,R*1.05,0,TAU);c.stroke();c.globalAlpha=a*0.5;c.lineWidth=1;
    c.beginPath();for(let k=0;k<12;k++){const an=k*TAU/12+o.age*0.5;c.moveTo(o.x+Math.cos(an)*R*1.15,o.y+Math.sin(an)*R*1.15);c.lineTo(o.x+Math.cos(an)*R*(1.4+0.2*Math.sin(o.age*3+k)),o.y+Math.sin(an)*R*(1.4+0.2*Math.sin(o.age*3+k)));}c.stroke();},
  dark(c,o,R,col,a){c.fillStyle='#020206';c.beginPath();c.arc(o.x,o.y,R*0.9,0,TAU);c.fill();c.strokeStyle=col;c.lineWidth=1.2;c.setLineDash([3,4]);c.lineDashOffset=-o.age*20;c.beginPath();c.arc(o.x,o.y,R*1.2,0,TAU);c.stroke();c.setLineDash([]);
    c.globalAlpha=a*0.7;c.beginPath();c.arc(o.x,o.y,R*0.95,o.age*2,o.age*2+1.2);c.stroke();},
  lotus(c,o,R,col,a){c.save();c.translate(o.x,o.y);c.rotate(Math.sin(o.age)*0.15);c.fillStyle=col;c.strokeStyle='#fff8e0';c.lineWidth=1;for(let k=0;k<5;k++){const an=-Math.PI/2+(k-2)*0.5;c.save();c.rotate(an+Math.PI/2);c.globalAlpha=a*(0.7+0.06*k);c.beginPath();c.ellipse(0,-R*0.6,R*0.32,R*0.75,0,0,TAU);c.fill();c.stroke();c.restore();}
    c.globalAlpha=a;c.fillStyle='#ffffff';c.beginPath();c.arc(0,R*0.05,R*0.22,0,TAU);c.fill();c.restore();},
  feather(c,o,R,col,a){c.save();c.translate(o.x,o.y);c.rotate(o.age*0.5);c.fillStyle=col;c.globalAlpha=a*0.85;c.beginPath();c.moveTo(0,-R*1.4);c.quadraticCurveTo(R*0.8,-R*0.2,0,R*1.4);c.quadraticCurveTo(-R*0.8,-R*0.2,0,-R*1.4);c.fill();c.globalAlpha=a;c.strokeStyle='#ffffff';c.lineWidth=1;c.beginPath();c.moveTo(0,-R*1.4);c.lineTo(0,R*1.7);
    for(let k=-2;k<=2;k++){c.moveTo(0,k*R*0.35);c.lineTo(R*0.4,k*R*0.35-R*0.25);c.moveTo(0,k*R*0.35);c.lineTo(-R*0.4,k*R*0.35-R*0.25);}c.stroke();c.restore();},
  jar(c,o,R,col,a){c.fillStyle=col;c.globalAlpha=a*0.9;c.beginPath();c.ellipse(o.x,o.y+R*0.1,R*1.05,R*0.95,0,0,TAU);c.fill();c.fillRect(o.x-R*0.45,o.y-R*1.05,R*0.9,R*0.3);c.globalAlpha=a;c.strokeStyle='#ffffff';c.lineWidth=1;c.beginPath();c.ellipse(o.x,o.y+R*0.1,R*1.05,R*0.95,0,0,TAU);c.stroke();
    c.globalAlpha=a*0.5;c.beginPath();c.arc(o.x-R*0.35,o.y-R*0.15,R*0.35,Math.PI*1.1,Math.PI*1.6);c.stroke();}
};
DRAW.dragon=function(c,o,R,col,a){if(o.tr){const m=o.tr.length;if(m>=4){c.strokeStyle=col;c.lineWidth=1;c.globalAlpha=a*0.7;const hx=o.x,hy=o.y,an=Math.atan2(o.vy,o.vx);c.beginPath();for(const s of[-1,1]){c.moveTo(hx,hy);c.quadraticCurveTo(hx+Math.cos(an+s*1.2)*R*2,hy+Math.sin(an+s*1.2)*R*2,hx+Math.cos(an+s*0.6+Math.sin(o.age*6)*0.3)*R*3,hy+Math.sin(an+s*0.6)*R*3);}c.stroke();
    for(let k=4;k<m-2;k+=6){c.globalAlpha=a*0.6*k/m;c.beginPath();c.moveTo(o.tr[k],o.tr[k+1]);c.lineTo(o.tr[k]+Math.cos(an+1.6)*R*1.3,o.tr[k+1]+Math.sin(an+1.6)*R*1.3);c.stroke();}}}};
DRAW.cosmos=function(c,o,R,col,a){if(o.tr){c.fillStyle='#ffffff';for(let k=0;k<o.tr.length-1;k+=4){c.globalAlpha=a*(0.3+0.7*Math.abs(Math.sin(o.age*4+k)));c.fillRect(o.tr[k]-1,o.tr[k+1]-1,2,2);}}};
/* 맵 전용 몬스터 — 다른 맵과 그림이 겹치지 않도록 */
DRAW.vine=function(c,o,R,col,a){const tr=o.tr;if(tr&&tr.length>=4){const m=tr.length;c.lineCap='round';c.lineJoin='round';c.strokeStyle='#1f4a26';c.lineWidth=R*0.9;c.globalAlpha=a*0.9;c.beginPath();c.moveTo(tr[0],tr[1]);for(let k=2;k<m;k+=2)c.lineTo(tr[k],tr[k+1]);c.lineTo(o.x,o.y);c.stroke();
    c.strokeStyle=col;c.lineWidth=1;c.globalAlpha=a*0.7;c.stroke();c.fillStyle=col;
    for(let k=2;k<m-2;k+=4){const an=Math.atan2(tr[k+3]-tr[k+1],tr[k+2]-tr[k])+(k%8?1.2:-1.2);c.save();c.translate(tr[k],tr[k+1]);c.rotate(an);c.globalAlpha=a*0.85*(0.3+0.7*k/m);c.beginPath();c.ellipse(R*0.7,0,R*0.6,R*0.25,0,0,TAU);c.fill();c.restore();}c.lineCap='butt';c.lineJoin='miter';}
  const an=Math.atan2(o.vy,o.vx);c.save();c.translate(o.x,o.y);c.rotate(an);c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.moveTo(R*1.4,0);c.quadraticCurveTo(0,-R*0.8,-R*0.6,0);c.quadraticCurveTo(0,R*0.8,R*1.4,0);c.fill();
  c.fillStyle='#ffd8f0';c.beginPath();c.arc(R*0.45,0,R*0.22,0,TAU);c.fill();c.restore();};
DRAW.spirit=function(c,o,R,col,a){const t=o.age;c.fillStyle=col;for(let k=0;k<3;k++){const an=t*0.8+k*TAU/3;c.globalAlpha=a*0.26;c.beginPath();c.arc(o.x+Math.cos(an)*R*0.35,o.y+Math.sin(an)*R*0.25,R*0.85,0,TAU);c.fill();}
  c.globalAlpha=a*0.95;c.fillStyle='#ffffff';c.beginPath();c.arc(o.x,o.y,R*0.28,0,TAU);c.fill();
  c.strokeStyle='#9dffb0';c.lineWidth=1.2;c.globalAlpha=a*0.85;c.beginPath();c.moveTo(o.x,o.y-R*0.7);c.quadraticCurveTo(o.x+R*0.1,o.y-R*1.1,o.x+R*0.05,o.y-R*1.35);c.stroke();c.fillStyle='#9dffb0';
  c.beginPath();c.ellipse(o.x+R*0.32,o.y-R*1.28,R*0.32,R*0.13,-0.5,0,TAU);c.fill();c.beginPath();c.ellipse(o.x-R*0.22,o.y-R*1.18,R*0.26,R*0.11,0.6,0,TAU);c.fill();};
DRAW.mirage=function(c,o,R,col,a){for(let k=0;k<3;k++){const off=Math.sin(o.age*3+k*2)*R*0.25,s=R*(1.15-k*0.2);c.globalAlpha=a*(0.35+0.2*k);c.strokeStyle=k===2?'#ffffff':col;c.lineWidth=1.2;
    c.beginPath();c.moveTo(o.x+off,o.y-s*1.3);c.lineTo(o.x+s+off*0.5,o.y);c.lineTo(o.x-off*0.3,o.y+s*1.3);c.lineTo(o.x-s+off*0.5,o.y);c.closePath();c.stroke();}
  c.globalAlpha=a*0.45;c.fillStyle=col;c.beginPath();c.arc(o.x,o.y,R*0.32,0,TAU);c.fill();};
DRAW.dragon=function(c,o,R,col,a){const tr=o.tr,an=Math.atan2(o.vy,o.vx);if(tr&&tr.length>=4){const m=tr.length;c.lineCap='round';
    for(let k=0;k<m-2;k+=2){const u=k/m;c.globalAlpha=a*(0.25+0.75*u);c.strokeStyle=col;c.lineWidth=1+R*1.0*u;c.beginPath();c.moveTo(tr[k],tr[k+1]);c.lineTo(tr[k+2],tr[k+3]);c.stroke();
      if(k%6===4){const bn=Math.atan2(tr[k+3]-tr[k+1],tr[k+2]-tr[k])+Math.PI/2;c.strokeStyle='#ffffff';c.lineWidth=1;c.globalAlpha=a*0.6*u;c.beginPath();c.moveTo(tr[k],tr[k+1]);c.lineTo(tr[k]+Math.cos(bn)*R*1.1,tr[k+1]+Math.sin(bn)*R*1.1);c.stroke();}}c.lineCap='butt';}
  c.save();c.translate(o.x,o.y);c.rotate(an);c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.moveTo(R*1.5,0);c.lineTo(0,-R*0.7);c.lineTo(-R*0.5,0);c.lineTo(0,R*0.7);c.closePath();c.fill();
  const w=Math.sin(o.age*6)*0.3;c.strokeStyle='#ffffff';c.lineWidth=0.9;c.globalAlpha=a*0.85;c.beginPath();c.moveTo(R*1.1,-R*0.2);c.quadraticCurveTo(R*2,-R*0.9,R*2.6,-R*(0.5+w));c.moveTo(R*1.1,R*0.2);c.quadraticCurveTo(R*2,R*0.9,R*2.6,R*(0.5-w));
  c.moveTo(-R*0.2,-R*0.5);c.lineTo(-R*0.9,-R*1.1);c.moveTo(-R*0.2,R*0.5);c.lineTo(-R*0.9,R*1.1);c.stroke();c.restore();};
DRAW.wyrm=function(c,o,R,col,a){const tr=o.tr;if(tr&&tr.length>=4){const m=tr.length;c.lineWidth=1;for(let k=0;k<m-1;k+=3){const u=k/m;c.globalAlpha=a*(0.3+0.7*u);c.fillStyle='#0c0e18';c.strokeStyle=col;c.beginPath();c.arc(tr[k],tr[k+1],R*(0.3+0.5*u),0,TAU);c.fill();c.stroke();}}
  const an=Math.atan2(o.vy,o.vx);c.save();c.translate(o.x,o.y);c.rotate(an);c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.arc(0,0,R*0.85,-Math.PI/2,Math.PI/2);c.arc(-R*0.25,0,R*0.6,Math.PI/2,-Math.PI/2,true);c.fill();
  c.fillStyle='#ffffff';c.beginPath();c.arc(R*0.45,-R*0.25,R*0.13,0,TAU);c.fill();c.restore();};
DRAW.dust=function(c,o,R,col,a){c.fillStyle=col;for(let k=0;k<3;k++){const an=o.age*1.2+o.ph+k*TAU/3;c.globalAlpha=a*(0.55+0.45*Math.sin(o.age*3+k));c.beginPath();c.arc(o.x+Math.cos(an)*R*0.7,o.y+Math.sin(an)*R*0.7,R*0.45,0,TAU);c.fill();}};
DRAW.moonrock=function(c,o,R,col,a){const rot=o.age*0.2+o.ph;c.fillStyle='#1a1c26';c.strokeStyle=col;c.lineWidth=1.3;c.beginPath();c.arc(o.x,o.y,R*0.9,0,TAU);c.fill();c.stroke();
  c.globalAlpha=a*0.5;c.lineWidth=1;for(let k=0;k<3;k++){const an=rot+k*2.1,d=R*(0.25+0.15*k);c.beginPath();c.arc(o.x+Math.cos(an)*d,o.y+Math.sin(an)*d,R*(0.14+0.04*k),0,TAU);c.stroke();}
  c.fillStyle='#a8c8ff';for(let k=0;k<4;k++){const an=rot+k*TAU/4+0.4,bx=o.x+Math.cos(an)*R*0.82,by=o.y+Math.sin(an)*R*0.82;c.save();c.translate(bx,by);c.rotate(an+Math.PI/2);c.globalAlpha=a*0.9;c.beginPath();c.moveTo(-R*0.17,0);c.lineTo(0,-R*0.7);c.lineTo(R*0.17,0);c.closePath();c.fill();c.restore();}};
DRAW.galaxy=function(c,o,R,col,a){const rot=o.age*1.5+o.ph,p=1+0.15*Math.sin(o.age*3);c.fillStyle=col;for(let arm=0;arm<2;arm++)for(let k=1;k<=8;k++){const u=k/8,an=rot+arm*Math.PI+u*2.6,rr=R*1.5*u*p;c.globalAlpha=a*(1-u*0.7);c.beginPath();c.arc(o.x+Math.cos(an)*rr,o.y+Math.sin(an)*rr*0.6,R*0.2*(1.2-u*0.6),0,TAU);c.fill();}
  c.globalAlpha=a;c.fillStyle='#ffffff';c.beginPath();c.arc(o.x,o.y,R*0.35,0,TAU);c.fill();};
DRAW.cosmos=function(c,o,R,col,a){const tr=o.tr;if(tr&&tr.length>=4){const m=tr.length;c.strokeStyle=col;c.lineWidth=0.8;c.globalAlpha=a*0.5;c.beginPath();c.moveTo(tr[0],tr[1]);for(let k=4;k<m;k+=4)c.lineTo(tr[k],tr[k+1]);c.lineTo(o.x,o.y);c.stroke();
    c.fillStyle='#ffffff';for(let k=0;k<m;k+=4){const u=k/m;c.globalAlpha=a*(0.4+0.6*u)*(0.6+0.4*Math.sin(o.age*5+k));c.beginPath();c.arc(tr[k],tr[k+1],R*(0.2+0.25*u),0,TAU);c.fill();}}
  c.globalAlpha=a;DRAW.star4(c,o,R*0.9,'#ffffff',a);c.fillStyle=col;c.beginPath();c.arc(o.x,o.y,R*0.35,0,TAU);c.fill();};
DRAW.nova=function(c,o,R,col,a){const pu=(o.age*0.8+o.ph)%1;c.strokeStyle=col;c.lineWidth=1.3;c.globalAlpha=a*(1-pu);c.beginPath();c.arc(o.x,o.y,R*(0.6+pu*1.3),0,TAU);c.stroke();
  c.globalAlpha=a;c.fillStyle=col;c.beginPath();for(let k=0;k<12;k++){const an=o.ph+o.age*0.6+k*Math.PI/6,r=k%2?R*0.38:R*0.9;if(k)c.lineTo(o.x+Math.cos(an)*r,o.y+Math.sin(an)*r);else c.moveTo(o.x+Math.cos(an)*r,o.y+Math.sin(an)*r);}c.closePath();c.fill();
  c.fillStyle='#ffffff';c.beginPath();c.arc(o.x,o.y,R*0.3,0,TAU);c.fill();};
DRAW.orbit=function(c,o,R,col,a){c.strokeStyle=col;c.lineWidth=0.8;c.globalAlpha=a*0.5;c.beginPath();c.ellipse(o.x,o.y,R*1.7,R*0.6,0.3,0,TAU);c.stroke();c.beginPath();c.ellipse(o.x,o.y,R*1.3,R*0.58,-0.6,0,TAU);c.stroke();
  c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.arc(o.x,o.y,R*0.75,0,TAU);c.fill();c.fillStyle='#ffffff';c.globalAlpha=a*0.55;c.beginPath();c.arc(o.x-R*0.25,o.y-R*0.25,R*0.25,0,TAU);c.fill();
  for(const q of[[1.7,0.6,0.3,1.3],[1.3,0.58,-0.6,-0.9]]){const an=o.age*q[3],x=Math.cos(an)*R*q[0],y=Math.sin(an)*R*q[1],rx=x*Math.cos(q[2])-y*Math.sin(q[2]),ry=x*Math.sin(q[2])+y*Math.cos(q[2]);c.globalAlpha=a;c.fillStyle='#fff3c4';c.beginPath();c.arc(o.x+rx,o.y+ry,R*0.2,0,TAU);c.fill();}};
/* 맵 전용 수호자 */
/* 보물상자도 맵마다 모습이 다르다 (등급 색은 그대로) */
/* 보물상자 — 둥근 뚜껑의 나무 상자. 쇠띠·리벳·자물쇠, 틈으로 등급 색 빛이 샌다. 맞을수록 뚜껑이 들썩이며 빛이 커진다 */
function chestGeo(o,R){const cx=o.x,cy=o.y+Math.sin(o.age*2)*2,w=R*1.7,x0=cx-w/2,x1=cx+w/2,ys=cy-R*0.04,yb=cy+R*0.62,lh=R*0.56,
  op=clamp(1-o.hp/Math.max(1,o.maxHp),0,1),lift=op*R*0.1+(o.flash>0?R*0.05:0);return{cx:cx,cy:cy,w:w,x0:x0,x1:x1,ys:ys,yb:yb,lh:lh,op:op,lt:ys-lift,top:ys-lift-lh*0.86};}
function chestLid(c,g){const y=g.lt;c.beginPath();c.moveTo(g.x0,y);c.lineTo(g.x0,y-g.lh*0.42);c.bezierCurveTo(g.x0,y-g.lh*1.12,g.x1,y-g.lh*1.12,g.x1,y-g.lh*0.42);c.lineTo(g.x1,y);c.closePath();}
function chestBody(c,g){const r=g.w*0.06;c.beginPath();c.moveTo(g.x0,g.ys);c.lineTo(g.x1,g.ys);c.lineTo(g.x1,g.yb-r);c.quadraticCurveTo(g.x1,g.yb,g.x1-r,g.yb);c.lineTo(g.x0+r,g.yb);c.quadraticCurveTo(g.x0,g.yb,g.x0,g.yb-r);c.closePath();}
function drawChest(c,o,R,dc,a,fl){const g=chestGeo(o,R),t=o.age,tier=o.tier,pul=0.75+0.25*Math.sin(t*3.2);
  /* 바닥 그림자 */
  c.globalAlpha=a*0.55;c.fillStyle='#000000';c.beginPath();c.ellipse(g.cx,g.yb+R*0.06,g.w*0.58,R*0.13,0,0,TAU);c.fill();
  /* 틈새 빛 (뒤) */
  c.globalCompositeOperation='lighter';dg(dc,g.cx,g.ys,R*(1.1+0.9*g.op),a*(0.28+0.35*g.op)*pul);
  if(tier>=2||g.op>0.3){for(let k=0;k<5;k++){const an=-Math.PI/2+(k-2)*0.3+Math.sin(t*0.7+k)*0.05,L=R*(1.1+0.45*Math.sin(t*1.3+k*1.7)+g.op),bx=g.cx+(k-2)*g.w*0.11,by=g.lt,
      rg=c.createLinearGradient(bx,by,bx+Math.cos(an)*L,by+Math.sin(an)*L);rg.addColorStop(0,dc);rg.addColorStop(1,'#000000');c.fillStyle=rg;c.globalAlpha=a*(0.16+0.22*g.op)*(0.6+0.4*Math.sin(t*1.7+k*2.3));
    c.beginPath();c.moveTo(bx-R*0.04,by);c.lineTo(bx+Math.cos(an-0.09)*L,by+Math.sin(an-0.09)*L);c.lineTo(bx+Math.cos(an+0.09)*L,by+Math.sin(an+0.09)*L);c.lineTo(bx+R*0.04,by);c.closePath();c.fill();}}
  c.globalCompositeOperation='source-over';
  /* 몸통: 어두운 나무 + 판자 */
  let gr=c.createLinearGradient(0,g.ys,0,g.yb);gr.addColorStop(0,fl?'#ffffff':'#3b2817');gr.addColorStop(1,fl?'#e8e8e8':'#170e07');
  c.globalAlpha=a;c.fillStyle=gr;chestBody(c,g);c.fill();
  c.strokeStyle='rgba(0,0,0,0.55)';c.lineWidth=1;c.beginPath();for(const u of[0.36,0.68]){const y=g.ys+(g.yb-g.ys)*u;c.moveTo(g.x0+2,y);c.lineTo(g.x1-2,y);}c.stroke();
  c.strokeStyle='rgba(255,220,170,0.07)';c.beginPath();for(const u of[0.39,0.71]){const y=g.ys+(g.yb-g.ys)*u;c.moveTo(g.x0+2,y);c.lineTo(g.x1-2,y);}c.stroke();
  /* 뚜껑 */
  gr=c.createLinearGradient(0,g.top,0,g.lt);gr.addColorStop(0,fl?'#ffffff':'#5a3d22');gr.addColorStop(1,fl?'#eeeeee':'#2a1b0e');c.fillStyle=gr;chestLid(c,g);c.fill();
  c.save();chestLid(c,g);c.clip();c.strokeStyle='rgba(0,0,0,0.5)';c.lineWidth=1;for(const s of[0.55,0.78]){c.beginPath();c.moveTo(g.x0,g.lt-g.lh*0.42*s);c.bezierCurveTo(g.x0,g.lt-g.lh*1.12*s,g.x1,g.lt-g.lh*1.12*s,g.x1,g.lt-g.lh*0.42*s);c.stroke();}
  c.fillStyle='rgba(255,235,200,0.08)';c.beginPath();c.ellipse(g.cx-g.w*0.12,g.top+g.lh*0.22,g.w*0.3,g.lh*0.12,-0.1,0,TAU);c.fill();c.restore();
  /* 쇠띠 (뚜껑·몸통) */
  const sw=R*0.15,mt=fl?'#ffffff':dc;for(const u of[0.17,0.83]){const sx=g.x0+g.w*u-sw/2;
    c.save();chestLid(c,g);c.clip();c.globalAlpha=a*0.9;c.fillStyle=mt;c.fillRect(sx,g.top-4,sw,g.lt-g.top+4);c.globalAlpha=a*0.45;c.fillStyle='#000000';c.fillRect(sx+sw*0.62,g.top-4,sw*0.38,g.lt-g.top+4);c.restore();
    c.save();chestBody(c,g);c.clip();c.globalAlpha=a*0.9;c.fillStyle=mt;c.fillRect(sx,g.ys,sw,g.yb-g.ys);c.globalAlpha=a*0.45;c.fillStyle='#000000';c.fillRect(sx+sw*0.62,g.ys,sw*0.38,g.yb-g.ys);c.restore();
    c.globalAlpha=a*0.9;c.fillStyle='#fff6e0';for(const y of[g.lt-g.lh*0.3,g.ys+(g.yb-g.ys)*0.25,g.yb-(g.yb-g.ys)*0.18]){c.beginPath();c.arc(sx+sw*0.38,y,R*0.035+0.4,0,TAU);c.fill();}}
  /* 뚜껑 아랫단 테 + 몸통 윗단 테 */
  c.globalAlpha=a*0.85;c.fillStyle=mt;c.fillRect(g.x0,g.lt-R*0.07,g.w,R*0.07);c.fillRect(g.x0,g.ys,g.w,R*0.05);c.globalAlpha=a*0.4;c.fillStyle='#000000';c.fillRect(g.x0,g.lt-R*0.025,g.w,R*0.025);
  /* 아래 모서리 장식 */
  c.globalAlpha=a*0.85;c.fillStyle=mt;const cs=R*0.2;for(const s of[-1,1]){const ex=s<0?g.x0:g.x1;c.beginPath();c.moveTo(ex,g.yb-cs);c.lineTo(ex,g.yb);c.lineTo(ex-s*cs,g.yb);c.lineTo(ex-s*cs*0.55,g.yb-cs*0.3);c.lineTo(ex-s*cs*0.3,g.yb-cs*0.55);c.closePath();c.fill();}
  /* 테두리 */
  c.globalAlpha=a;c.strokeStyle='#05060a';c.lineWidth=1.6;chestBody(c,g);c.stroke();chestLid(c,g);c.stroke();
  c.globalAlpha=a*0.5;c.strokeStyle=dc;c.lineWidth=1;chestLid(c,g);c.stroke();
  /* 틈새 빛 줄 */
  c.globalCompositeOperation='lighter';const gap=Math.max(1.2,g.ys-g.lt);c.globalAlpha=a*(0.55+0.45*g.op)*pul;c.fillStyle=dc;c.fillRect(g.x0+3,g.lt,g.w-6,gap);c.fillStyle='#ffffff';c.globalAlpha=a*(0.3+0.5*g.op)*pul;c.fillRect(g.x0+g.w*0.2,g.lt+gap*0.3,g.w*0.6,Math.max(0.8,gap*0.4));
  c.globalCompositeOperation='source-over';
  /* 자물쇠 */
  const lw=R*0.34,lhh=R*0.4,lx=g.cx-lw/2,ly=g.lt-lhh*0.45;c.globalAlpha=a;c.fillStyle=fl?'#ffffff':dc;c.beginPath();c.moveTo(lx,ly);c.lineTo(lx+lw,ly);c.lineTo(lx+lw,ly+lhh*0.7);c.quadraticCurveTo(lx+lw,ly+lhh,g.cx,ly+lhh);c.quadraticCurveTo(lx,ly+lhh,lx,ly+lhh*0.7);c.closePath();c.fill();
  c.strokeStyle='#05060a';c.lineWidth=1.2;c.stroke();c.globalAlpha=a*0.35;c.fillStyle='#000000';c.fillRect(lx+lw*0.62,ly+1,lw*0.3,lhh*0.6);
  c.globalAlpha=a;c.fillStyle='#07080c';c.beginPath();c.arc(g.cx,ly+lhh*0.38,lw*0.13,0,TAU);c.fill();c.beginPath();c.moveTo(g.cx-lw*0.07,ly+lhh*0.42);c.lineTo(g.cx+lw*0.07,ly+lhh*0.42);c.lineTo(g.cx+lw*0.11,ly+lhh*0.72);c.lineTo(g.cx-lw*0.11,ly+lhh*0.72);c.closePath();c.fill();
  c.globalCompositeOperation='lighter';dg(dc,g.cx,ly+lhh*0.5,lw*0.5,a*(0.3+0.5*g.op)*pul);c.globalCompositeOperation='source-over';
  return g;}
function chestDeco(o,R,dc,a,g){const c=ctx,id=MAP().id,t=o.age;
  if(id==='abyss'){c.fillStyle='#1c2a3a';c.strokeStyle='#5a7890';c.lineWidth=0.8;for(const q of[[0.1,0.7,0.07],[0.2,0.82,0.05],[0.9,0.78,0.06]]){const x=g.x0+g.w*q[0],y=g.ys+(g.yb-g.ys)*q[1],r=R*q[2]*1.4;c.globalAlpha=a*0.9;c.beginPath();c.arc(x,y,r,Math.PI,0);c.closePath();c.fill();c.stroke();}
    c.strokeStyle='#bfe6ff';c.lineWidth=0.8;for(let k=0;k<3;k++){const u=(t*0.35+k/3)%1;c.globalAlpha=a*0.6*(1-u);c.beginPath();c.arc(g.cx+Math.sin(t*2+k*2)*R*0.25+(k-1)*R*0.3,g.lt-u*R*1.4,1.5+u*2.5,0,TAU);c.stroke();}}
  else if(id==='surface'){c.fillStyle='#2c5a2e';for(let k=0;k<7;k++){const u=k/6,x=g.x0+g.w*(0.06+u*0.88),y=g.top+g.lh*(0.22+0.55*Math.pow(Math.abs(u-0.5)*2,2));c.globalAlpha=a*0.85;c.beginPath();c.ellipse(x,y,R*(0.13+0.04*Math.sin(k*2.3)),R*0.07,0,0,TAU);c.fill();}
    c.strokeStyle='#3f8a4a';c.lineWidth=1.4;c.globalAlpha=a*0.9;const vx=g.x0+g.w*0.17;c.beginPath();c.moveTo(vx-R*0.1,g.yb);for(let k=1;k<=8;k++){const y=g.yb-(g.yb-g.top)*k/8*0.9;c.lineTo(vx+Math.sin(k*1.3+t*0.8)*R*0.1,y);}c.stroke();
    c.fillStyle='#6fd07a';for(let k=1;k<=4;k++){const y=g.yb-(g.yb-g.top)*k/5*0.9,s=k%2?1:-1;c.save();c.translate(vx+s*R*0.05,y);c.rotate(s*0.7+Math.sin(t+k)*0.15);c.globalAlpha=a*0.9;c.beginPath();c.ellipse(s*R*0.08,0,R*0.09,R*0.04,0,0,TAU);c.fill();c.restore();}
    const mx=g.x1-R*0.05,my=g.yb;c.globalAlpha=a;c.fillStyle='#d8e8d0';c.fillRect(mx-1,my-R*0.16,2,R*0.16);c.fillStyle='#9dffc0';c.beginPath();c.ellipse(mx,my-R*0.17,R*0.09,R*0.05,0,Math.PI,0);c.fill();c.globalCompositeOperation='lighter';dg('#9dffc0',mx,my-R*0.17,R*0.25,a*(0.4+0.2*Math.sin(t*3)));c.globalCompositeOperation='source-over';}
  else if(id==='sky'){const fl=Math.sin(t*6)*0.35;c.fillStyle='#eef4ff';for(const s of[-1,1]){c.save();c.translate(g.cx+s*g.w*0.5,g.lt-R*0.05);c.scale(s,1);c.rotate(-fl);c.globalAlpha=a*0.85;
      for(let k=0;k<4;k++){c.beginPath();c.ellipse(R*(0.3+k*0.2),-R*(0.18+k*0.1),R*0.38,R*0.11,-0.5-k*0.12,0,TAU);c.fill();}c.restore();}}
  else if(id==='moon'){const mx=g.cx,my=g.top+g.lh*0.38,mr=R*0.14;c.globalAlpha=a*0.9;c.fillStyle='#e8ecff';c.beginPath();c.arc(mx,my,mr,0,TAU);c.fill();c.fillStyle='#3a2a18';c.beginPath();c.arc(mx+mr*0.45,my-mr*0.2,mr*0.85,0,TAU);c.fill();
    c.globalCompositeOperation='lighter';dg('#c8d8ff',mx,my,mr*2.4,a*0.35);c.globalCompositeOperation='source-over';
    for(let k=0;k<3;k++){const sx=g.cx+Math.cos(t*0.8+k*2.1)*R*1.15,sy=g.cy+Math.sin(t*0.8+k*2.1)*R*0.5;c.fillStyle='#ffffff';c.globalAlpha=a*(0.5+0.5*Math.sin(t*4+k));c.fillRect(sx-0.8,sy-3,1.6,6);c.fillRect(sx-3,sy-0.8,6,1.6);}}
  else{c.strokeStyle=dc;c.lineWidth=1;c.globalAlpha=a*0.5;c.beginPath();c.ellipse(g.cx,g.cy,R*1.55,R*0.45,-0.25,0,TAU);c.stroke();
    for(let k=0;k<3;k++){const an=t*1.2+k*TAU/3,x=Math.cos(an)*R*1.55,y=Math.sin(an)*R*0.45,rx=x*Math.cos(-0.25)-y*Math.sin(-0.25),ry=x*Math.sin(-0.25)+y*Math.cos(-0.25);c.globalAlpha=a;c.fillStyle='#ffffff';c.beginPath();c.arc(g.cx+rx,g.cy+ry,2.4,0,TAU);c.fill();}
    const st=[[0.32,0.62],[0.45,0.38],[0.6,0.5],[0.7,0.3]];c.globalAlpha=a*0.55;c.strokeStyle='#d8c8ff';c.lineWidth=0.7;c.beginPath();st.forEach((q,i)=>{const x=g.x0+g.w*q[0],y=g.top+g.lh*q[1];if(i)c.lineTo(x,y);else c.moveTo(x,y);});c.stroke();
    c.fillStyle='#ffffff';for(const q of st){c.globalAlpha=a*(0.6+0.4*Math.sin(t*3+q[0]*9));c.beginPath();c.arc(g.x0+g.w*q[0],g.top+g.lh*q[1],1.3,0,TAU);c.fill();}}
  c.globalAlpha=a;}
function gBase(c,o,R,a){c.globalAlpha=a*0.8;c.drawImage(glow(DARK),o.x-R*3,o.y-R*3,R*6,R*6);c.globalAlpha=a;}
DRAW.g_surface=function(c,o,R,col,a){const k=o.gk,t=o.age,gc=o.flash>0?'#ffffff':col;gBase(c,o,R,a);
  if(k===0){const rk=rockShape(o);c.fillStyle='#0b1209';c.strokeStyle=gc;c.lineWidth=1.6;c.beginPath();for(let i=0;i<9;i++){const an=i*TAU/9+0.2,r=R*(0.82+0.18*rk[i]);if(i)c.lineTo(o.x+Math.cos(an)*r,o.y+Math.sin(an)*r);else c.moveTo(o.x+Math.cos(an)*r,o.y+Math.sin(an)*r);}c.closePath();c.fill();c.stroke();
    c.fillStyle='#2f6a34';for(let i=0;i<8;i++){const an=Math.PI*1.08+i*Math.PI*0.12;c.globalAlpha=a*0.9;c.beginPath();c.arc(o.x+Math.cos(an)*R*0.8,o.y+Math.sin(an)*R*0.8,R*(0.16+0.05*Math.sin(i*2.1)),0,TAU);c.fill();}
    c.globalAlpha=a*0.9;c.strokeStyle=gc;c.lineWidth=1.2;c.beginPath();c.arc(o.x,o.y,R*0.42,0,TAU);c.stroke();c.beginPath();for(let i=0;i<6;i++){const an=t*0.4+i*TAU/6;c.moveTo(o.x+Math.cos(an)*R*0.5,o.y+Math.sin(an)*R*0.5);c.lineTo(o.x+Math.cos(an)*R*0.62,o.y+Math.sin(an)*R*0.62);}c.stroke();
    c.fillStyle=gc;c.globalAlpha=a*(0.6+0.4*Math.sin(t*3));c.beginPath();c.arc(o.x,o.y,R*0.12,0,TAU);c.fill();}
  else if(k===1){c.strokeStyle=gc;c.lineWidth=1.6;c.fillStyle='#120a14';c.beginPath();c.arc(o.x,o.y,R*0.7,0,TAU);c.fill();c.beginPath();
    for(let i=0;i<14;i++){const an=t*0.2+i*TAU/14;c.moveTo(o.x+Math.cos(an)*R*0.68,o.y+Math.sin(an)*R*0.68);c.quadraticCurveTo(o.x+Math.cos(an+0.3)*R*1.15,o.y+Math.sin(an+0.3)*R*1.15,o.x+Math.cos(an+0.12)*R*1.45,o.y+Math.sin(an+0.12)*R*1.45);}c.stroke();
    for(let rg=0;rg<3;rg++)for(let i=0;i<5;i++){const an=-t*0.3*(rg%2?-1:1)+i*TAU/5+rg*0.6,rr=R*(0.5-rg*0.13);c.save();c.translate(o.x+Math.cos(an)*rr*0.5,o.y+Math.sin(an)*rr*0.5);c.rotate(an);c.globalAlpha=a*(0.55+rg*0.15);c.fillStyle=rg===2?'#ffd8f0':gc;c.beginPath();c.ellipse(0,0,rr*0.6,rr*0.35,0,0,TAU);c.fill();c.restore();}
    c.globalAlpha=a;c.fillStyle='#ffffff';c.beginPath();c.arc(o.x,o.y,R*0.08,0,TAU);c.fill();}
  else{c.globalAlpha=a*0.5;c.strokeStyle=gc;c.lineWidth=1;c.setLineDash([3,6]);c.lineDashOffset=-t*20;c.beginPath();c.arc(o.x,o.y-R*0.2,R*1.25,0,TAU);c.stroke();c.setLineDash([]);c.globalAlpha=a;
    for(let i=0;i<3;i++){const w=R*(1.1-i*0.25),h=R*0.55,y=o.y+R*0.5-i*h*1.05;c.fillStyle='#0e0c08';c.strokeStyle=gc;c.lineWidth=1.4;c.beginPath();c.rect(o.x-w/2,y-h/2,w,h);c.fill();c.stroke();
      c.globalAlpha=a*(0.6+0.4*Math.sin(t*2+i));c.beginPath();c.moveTo(o.x-w*0.25,y);c.lineTo(o.x+w*0.25,y);c.moveTo(o.x,y-h*0.25);c.lineTo(o.x,y+h*0.25);c.stroke();c.globalAlpha=a;}
    c.fillStyle=gc;c.beginPath();c.moveTo(o.x,o.y-R*1.25);c.lineTo(o.x+R*0.18,o.y-R*0.95);c.lineTo(o.x-R*0.18,o.y-R*0.95);c.closePath();c.fill();}};
DRAW.g_sky=function(c,o,R,col,a){const k=o.gk,t=o.age,gc=o.flash>0?'#ffffff':col;gBase(c,o,R,a);
  if(k===0){c.fillStyle='#141a30';c.beginPath();c.arc(o.x,o.y,R*0.95,0,TAU);c.fill();c.strokeStyle=gc;c.lineCap='round';
    for(let arm=0;arm<4;arm++){let px=0,py=0;for(let q=0;q<=14;q++){const u=q/14,rr=R*(1.2-u*0.95),an=t*1.2+arm*TAU/4+u*2.8,x=o.x+Math.cos(an)*rr,y=o.y+Math.sin(an)*rr;if(q){c.globalAlpha=a*(0.15+0.6*u);c.lineWidth=1+3*u;c.beginPath();c.moveTo(px,py);c.lineTo(x,y);c.stroke();}px=x;py=y;}}
    c.lineCap='butt';c.globalAlpha=a;c.fillStyle='#e8f0ff';c.beginPath();c.arc(o.x,o.y,R*0.18,0,TAU);c.fill();
    if(Math.sin(t*9+o.ph)>0.7){c.strokeStyle='#ffffff';c.lineWidth=1.2;c.beginPath();let x=o.x+rnd(-R,R)*0.6,y=o.y-R*0.7;c.moveTo(x,y);for(let q=0;q<4;q++){x+=rnd(-8,8);y+=R*0.3;c.lineTo(x,y);}c.stroke();}}
  else if(k===1){for(let i=0;i<12;i++){const an=t*0.3+i*TAU/12;c.save();c.translate(o.x,o.y);c.rotate(an);c.globalAlpha=a*0.9;c.fillStyle=i%2?gc:'#fff3e0';c.beginPath();c.moveTo(R*0.35,0);c.quadraticCurveTo(R*0.9,-R*0.28,R*1.5,0);c.quadraticCurveTo(R*0.9,R*0.28,R*0.35,0);c.fill();
      c.strokeStyle='#ffffff';c.globalAlpha=a*0.6;c.lineWidth=0.8;c.beginPath();c.moveTo(R*0.35,0);c.lineTo(R*1.5,0);c.stroke();c.restore();}
    c.globalAlpha=a;c.fillStyle='#1a1408';c.strokeStyle=gc;c.lineWidth=1.5;c.beginPath();c.arc(o.x,o.y,R*0.4,0,TAU);c.fill();c.stroke();c.fillStyle=gc;c.beginPath();c.arc(o.x,o.y,R*0.15,0,TAU);c.fill();}
  else{for(let rb=0;rb<2;rb++){c.strokeStyle=rb?'#c8a8ff':gc;c.lineWidth=3;c.globalAlpha=a*0.45;c.beginPath();for(let q=0;q<=24;q++){const u=q/24,an=u*TAU,rr=R*(1.15+0.15*Math.sin(an*3+t*2+rb*2)),x=o.x+Math.cos(an)*rr,y=o.y+Math.sin(an)*rr*0.6+Math.sin(an*2+t)*R*0.15;if(q)c.lineTo(x,y);else c.moveTo(x,y);}c.stroke();}
    c.globalAlpha=a;c.fillStyle='#0c1a1c';c.strokeStyle=gc;c.lineWidth=1.6;c.beginPath();c.moveTo(o.x,o.y-R*1.1);c.lineTo(o.x+R*0.45,o.y-R*0.6);c.lineTo(o.x+R*0.45,o.y+R*0.6);c.lineTo(o.x,o.y+R*1.1);c.lineTo(o.x-R*0.45,o.y+R*0.6);c.lineTo(o.x-R*0.45,o.y-R*0.6);c.closePath();c.fill();c.stroke();
    c.globalAlpha=a*0.6;c.beginPath();c.moveTo(o.x,o.y-R*1.1);c.lineTo(o.x,o.y+R*1.1);c.moveTo(o.x-R*0.45,o.y-R*0.6);c.lineTo(o.x+R*0.45,o.y+R*0.6);c.stroke();}};
DRAW.g_moon=function(c,o,R,col,a){const k=o.gk,t=o.age,gc=o.flash>0?'#ffffff':col;gBase(c,o,R,a);
  if(k===0){c.fillStyle='#16182a';c.strokeStyle=gc;c.lineWidth=1.6;c.beginPath();c.arc(o.x,o.y,R*0.9,0,TAU);c.fill();c.stroke();
    c.lineWidth=1;c.globalAlpha=a*0.5;for(let i=0;i<5;i++){const an=i*2.3+0.4,d=R*(0.2+0.12*i);c.beginPath();c.arc(o.x+Math.cos(an)*d,o.y+Math.sin(an)*d,R*(0.1+0.03*i),0,TAU);c.stroke();}
    c.fillStyle='#a8c8ff';for(let i=0;i<6;i++){const an=t*0.15+i*TAU/6,bx=o.x+Math.cos(an)*R*0.88,by=o.y+Math.sin(an)*R*0.88;c.save();c.translate(bx,by);c.rotate(an+Math.PI/2);c.globalAlpha=a*0.9;c.beginPath();c.moveTo(-R*0.12,0);c.lineTo(0,-R*0.55);c.lineTo(R*0.12,0);c.closePath();c.fill();c.restore();}}
  else if(k===1){/* 궤도 감시자: 태양광 날개 두 장, 팔각 몸체, 거대한 외눈, 몸체를 도는 궤도 고리 */
    const hv=Math.sin(t*1.3)*R*0.08,sw=Math.sin(t*0.6)*0.08;c.save();c.translate(o.x,o.y+hv);c.rotate(sw);
    c.strokeStyle=gc;c.fillStyle='#10142a';c.lineWidth=1.4;
    for(const sd of[-1,1]){c.globalAlpha=a*0.9;c.beginPath();c.moveTo(sd*R*0.62,0);c.lineTo(sd*R*0.95,0);c.stroke();
      c.save();c.translate(sd*R*1.45,0);c.rotate(Math.sin(t*0.8)*0.12*sd);c.fillStyle='#141c3a';c.beginPath();c.rect(-R*0.5,-R*0.36,R*1.0,R*0.72);c.fill();c.stroke();
      c.globalAlpha=a*0.45;c.beginPath();for(let g=1;g<4;g++){c.moveTo(-R*0.5+g*R*0.25,-R*0.36);c.lineTo(-R*0.5+g*R*0.25,R*0.36);}c.moveTo(-R*0.5,0);c.lineTo(R*0.5,0);c.stroke();
      c.globalCompositeOperation='lighter';const sh=((t*0.5+sd*0.3)%1.6)-0.3;if(sh>-0.2&&sh<1.2){c.globalAlpha=a*0.35;c.fillStyle=gc;c.fillRect(-R*0.5+sh*R*0.8,-R*0.36,R*0.14,R*0.72);}c.globalCompositeOperation='source-over';c.restore();}
    c.globalAlpha=a;c.beginPath();for(let i=0;i<8;i++){const an=i*TAU/8+TAU/16;c.lineTo(Math.cos(an)*R*0.68,Math.sin(an)*R*0.68);}c.closePath();c.fill();c.stroke();
    c.globalAlpha=a*0.5;c.beginPath();for(let i=0;i<8;i++){const an=i*TAU/8+TAU/16;c.lineTo(Math.cos(an)*R*0.5,Math.sin(an)*R*0.5);}c.closePath();c.stroke();
    c.globalAlpha=a;c.beginPath();c.moveTo(0,-R*0.68);c.lineTo(0,-R*1.1);c.stroke();c.globalCompositeOperation='lighter';
    const bk=Math.sin(t*3)>0.5;if(bk)dg(gc,0,-R*1.1,R*0.4,0.8*a);c.fillStyle=bk?'#ffffff':gc;c.beginPath();c.arc(0,-R*1.1,R*0.07,0,TAU);c.fill();
    const lx=Math.sin(t*0.9)*R*0.1,ly=Math.cos(t*1.1)*R*0.07;dg(gc,lx,ly,R*1.3,0.4*a);dg('#ffffff',lx,ly,R*0.45,0.5*a);
    c.globalAlpha=a;c.fillStyle=gc;c.beginPath();c.arc(lx,ly,R*0.3,0,TAU);c.fill();c.fillStyle='#10142a';c.beginPath();c.arc(lx,ly,R*0.14,0,TAU);c.fill();c.fillStyle='#ffffff';c.beginPath();c.arc(lx+R*0.08,ly-R*0.08,R*0.06,0,TAU);c.fill();
    c.globalAlpha=a*0.55;c.strokeStyle=gc;c.lineWidth=1;c.setLineDash([3,6]);c.lineDashOffset=-t*20;c.beginPath();c.ellipse(0,0,R*1.25,R*0.38,-0.3,0,TAU);c.stroke();c.setLineDash([]);
    const oa=t*1.6;dg(gc,Math.cos(oa)*R*1.25*Math.cos(-0.3)-Math.sin(oa)*R*0.38*Math.sin(-0.3),Math.cos(oa)*R*1.25*Math.sin(-0.3)+Math.sin(oa)*R*0.38*Math.cos(-0.3),R*0.3,0.9*a);
    c.restore();}
  else{c.fillStyle='#120e1c';c.strokeStyle=gc;c.lineWidth=1.6;c.beginPath();c.moveTo(o.x,o.y-R*1.2);c.lineTo(o.x+R*0.8,o.y);c.lineTo(o.x,o.y+R*1.2);c.lineTo(o.x-R*0.8,o.y);c.closePath();c.fill();c.stroke();
    c.globalAlpha=a*0.7;c.beginPath();for(let i=0;i<16;i++){const an=t*0.4+i*TAU/16,L=R*(0.55+0.12*Math.sin(t*3+i));c.moveTo(o.x+Math.cos(an)*R*0.42,o.y+Math.sin(an)*R*0.42);c.lineTo(o.x+Math.cos(an)*L,o.y+Math.sin(an)*L);}c.stroke();
    c.globalAlpha=a;c.fillStyle='#000000';c.beginPath();c.arc(o.x,o.y,R*0.38,0,TAU);c.fill();c.strokeStyle='#ffffff';c.lineWidth=1.2;c.beginPath();c.arc(o.x,o.y,R*0.38,0,TAU);c.stroke();}};
DRAW.g_space=function(c,o,R,col,a){const k=o.gk,t=o.age,gc=o.flash>0?'#ffffff':col;gBase(c,o,R,a);
  if(k===0){c.save();c.translate(o.x,o.y);c.rotate(t*2.2);const g=c.createLinearGradient(0,0,R*2.2,0);g.addColorStop(0,'rgba(255,255,255,0.8)');g.addColorStop(1,'rgba(160,239,255,0)');c.fillStyle=g;c.globalAlpha=a;
    c.beginPath();c.moveTo(0,0);c.lineTo(R*2.2,-R*0.18);c.lineTo(R*2.2,R*0.18);c.closePath();c.fill();c.rotate(Math.PI);c.beginPath();c.moveTo(0,0);c.lineTo(R*2.2,-R*0.18);c.lineTo(R*2.2,R*0.18);c.closePath();c.fill();
    c.strokeStyle=gc;c.lineWidth=1;c.globalAlpha=a*0.5;for(const s of[1,-1]){c.beginPath();c.ellipse(0,s*R*0.45,R*0.35,R*0.5,0,0,TAU);c.stroke();}c.restore();
    c.globalAlpha=a;c.fillStyle='#ffffff';c.beginPath();c.arc(o.x,o.y,R*0.3,0,TAU);c.fill();c.strokeStyle=gc;c.lineWidth=1.5;c.beginPath();c.arc(o.x,o.y,R*0.42,0,TAU);c.stroke();}
  else if(k===1){const pts=[];for(let i=0;i<8;i++){const an=t*0.35+i*TAU/8;pts.push([o.x+Math.cos(an)*R*0.95,o.y+Math.sin(an)*R*0.95]);}
    c.strokeStyle=gc;c.lineWidth=1;c.globalAlpha=a*0.5;c.beginPath();for(let i=0;i<8;i++){const p=pts[i],q=pts[(i+3)%8];c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);}c.stroke();
    c.globalAlpha=a;c.fillStyle=gc;for(const p of pts){c.beginPath();for(let q=0;q<8;q++){const an=q*Math.PI/4,r=q%2?R*0.06:R*0.2;if(q)c.lineTo(p[0]+Math.cos(an)*r,p[1]+Math.sin(an)*r);else c.moveTo(p[0]+r,p[1]);}c.closePath();c.fill();}
    c.fillStyle='#1a1406';c.beginPath();c.arc(o.x,o.y,R*0.45,0,TAU);c.fill();c.strokeStyle=gc;c.lineWidth=1.6;c.stroke();c.fillStyle='#ffffff';c.beginPath();c.arc(o.x,o.y,R*0.16,0,TAU);c.fill();}
  else{for(let i=0;i<3;i++){const rot=i*Math.PI/3+t*0.2;c.save();c.translate(o.x,o.y);c.rotate(rot);c.strokeStyle=gc;c.lineWidth=1.2;c.globalAlpha=a*0.6;c.beginPath();c.ellipse(0,0,R*1.25,R*0.38,0,0,TAU);c.stroke();
      const pa=t*(2+i*0.6);c.globalAlpha=a;c.fillStyle='#ffffff';c.beginPath();c.arc(Math.cos(pa)*R*1.25,Math.sin(pa)*R*0.38,R*0.09,0,TAU);c.fill();c.restore();}
    c.globalAlpha=a;c.fillStyle=gc;c.beginPath();c.arc(o.x,o.y,R*0.36,0,TAU);c.fill();c.fillStyle='#ffffff';c.beginPath();c.arc(o.x,o.y,R*0.18,0,TAU);c.fill();}};
function drawCreatures(){const c=ctx,cs=run.creatures,n=cs.length,SOV=spaceOvOn();
  c.globalCompositeOperation='lighter';
  for(let i=0;i<n;i++){const o=cs[i];if(o.dead){o._a=0;continue;}const a=cAlpha(o);o._a=a;if(a<=0)continue;
    const sc=(0.2+0.8*eOC(o.age/o.fade))*(o.pop>0?1+0.25*(o.pop/0.12):1);o._s=sc;
    switch(o.type){
      case'plankton':dg(o.color,o.x,o.y,o.r*sc*3.4,a*(0.45+0.25*Math.sin(o.age*5+o.ph)));break;
      case'gold':dg(o.color,o.x,o.y,o.r*sc*4.2,a*(0.6+0.25*Math.sin(o.age*6+o.ph)));break;
      case'devourer':dg(o.tier===3?HUES[Math.floor(o.age*8)%12]:o.color,o.x,o.y,o.r*sc*(o.tier>1?3:2.3),a*(o.tier>1?0.5:0.3));break;
      case'prismj':dg(HUES[Math.floor(o.age*5)%12],o.x,o.y,o.r*sc*3,a*0.6);break;
      case'clam':dg(o.color,o.x,o.y,o.r*sc*2.8,a*(0.4+0.15*Math.sin(o.age*2)));break;
      default:dg(o.color,o.x,o.y,o.r*sc*2.6,a*0.38);}
  }
  c.globalCompositeOperation='source-over';
  for(let i=0;i<n;i++){const o=cs[i],a=o._a;if(!(a>0))continue;const R=o.r*o._s,fl=o.flash>0;let col=fl?'#ffffff':o.color;c.globalAlpha=a;
    const dr=o.dr&&DRAW[o.dr],ov=false;if(dr&&o.type==='prismj'&&!fl)col=HUES[Math.floor(o.age*5)%12];
    if(dr&&!ov)dr(c,o,R,col,a);else switch(o.type){
      case'plankton':case'gold':c.fillStyle=col;c.beginPath();c.arc(o.x,o.y,R,0,TAU);c.fill();break;
      case'jelly':case'prismj':{const pj=o.type==='prismj';if(pj&&!fl)col=HUES[Math.floor(o.age*5)%12];if(pj&&o.st===1&&Math.floor(o.age*30)%2)col='#ffffff';
        const p=(o.age*0.45+o.ph/TAU)%1,sq=1-0.22*Math.exp(-p*6);c.save();c.translate(o.x,o.y);c.rotate(o.ang+Math.PI/2);
        c.strokeStyle=col;c.lineWidth=1.2;c.globalAlpha=a*0.7;c.beginPath();
        for(let k=0;k<4;k++){const x0=(-0.6+0.4*k)*R*sq;c.moveTo(x0,0);for(let s=1;s<=4;s++)c.lineTo(x0+Math.sin(o.age*4+k*1.3+s*0.9)*R*0.16*s*0.5,s*R*0.42*(2-sq));}
        c.stroke();c.globalAlpha=a*0.85;c.fillStyle=col;c.beginPath();c.ellipse(0,0,R*sq,R*(1.25-sq*0.3),0,Math.PI,TAU);c.closePath();c.fill();
        c.globalAlpha=a;c.lineWidth=1;c.strokeStyle='#ffffff';c.beginPath();c.ellipse(0,0,R*sq,R*(1.25-sq*0.3),0,Math.PI*1.15,Math.PI*1.85);c.stroke();c.restore();break;}
      case'darter':{if(o.st===1&&Math.floor(o.age*30)%2)col='#ffffff';c.save();c.translate(o.x,o.y);c.rotate(o.ang);c.fillStyle=col;c.strokeStyle=col;
        c.beginPath();c.moveTo(R*1.5,0);c.lineTo(-R*0.9,-R*0.75);c.lineTo(-R*0.9,R*0.75);c.closePath();c.fill();
        c.lineWidth=1.5;c.beginPath();c.moveTo(-R*0.9,0);c.lineTo(-R*1.9,Math.sin(o.age*14+o.ph)*R*0.6);c.stroke();c.restore();break;}
      case'spore':c.fillStyle=col;c.strokeStyle=col;c.lineWidth=1.3;c.globalAlpha=a*0.3;c.beginPath();c.arc(o.x,o.y,R,0,TAU);c.fill();c.globalAlpha=a;c.stroke();
        for(let k=0;k<3;k++){const an=o.age*0.6+k*TAU/3;c.beginPath();c.arc(o.x+Math.cos(an)*R*0.45,o.y+Math.sin(an)*R*0.45,R*0.18,0,TAU);c.fill();}break;
      case'urchin':c.save();c.translate(o.x,o.y);c.rotate(o.age*0.4);c.strokeStyle=col;c.lineWidth=1.5;c.beginPath();
        for(let k=0;k<10;k++){const an=k*TAU/10;c.moveTo(Math.cos(an)*R*0.6,Math.sin(an)*R*0.6);c.lineTo(Math.cos(an)*R*1.45,Math.sin(an)*R*1.45);}c.stroke();
        c.fillStyle=fl?'#ffffff':'#3b4868';c.beginPath();c.arc(0,0,R*0.8,0,TAU);c.fill();c.stroke();c.restore();break;
      case'devourer':{const dc=o.tier===3?HUES[Math.floor(o.age*8)%12]:o.color;c.globalAlpha=a*0.6;c.drawImage(glow(DARK),o.x-R*3,o.y-R*3,R*6,R*6);
        const g=drawChest(c,o,R,dc,a,fl);c.strokeStyle=dc;
        if(o.tier===4){c.lineWidth=1.4;c.globalAlpha=a*0.7;c.beginPath();c.arc(o.x,o.y,R*1.5,o.age,o.age+TAU*0.7);c.stroke();c.beginPath();c.arc(o.x,o.y,R*1.7,-o.age*1.3,-o.age*1.3+TAU*0.4);c.stroke();}
        const fr=clamp(o.tm/(o.tm0||CONFIG.DEVOURER.time),0,1);c.globalAlpha=a*(o.tm<3&&Math.floor(run.clock*10)%2?0.3:0.7);c.lineWidth=1.5;c.beginPath();c.arc(o.x,o.y,R*1.25,-Math.PI/2,-Math.PI/2+TAU*fr);c.stroke();c.globalAlpha=a;chestDeco(o,R,dc,a,g);break;}
      case'shell':{const sh=o.shield;c.save();c.translate(o.x,o.y);c.rotate(o.age*0.3);c.beginPath();for(let k=0;k<6;k++){const an=k*TAU/6;if(k)c.lineTo(Math.cos(an)*R,Math.sin(an)*R);else c.moveTo(R,0);}c.closePath();
        c.fillStyle=sh?'#123a3a':'#0a1c22';c.fill();c.strokeStyle=sh?'#ffffff':col;c.lineWidth=sh?2.2:1.2;c.stroke();
        if(sh){c.lineWidth=1;c.beginPath();for(let k=0;k<6;k++){const an=k*TAU/6;c.moveTo(0,0);c.lineTo(Math.cos(an)*R,Math.sin(an)*R);}c.stroke();}else{c.fillStyle=col;c.beginPath();c.arc(0,0,R*0.42,0,TAU);c.fill();}
        c.restore();break;}
      case'splitter':{const w=Math.sin(o.age*3+o.ph)*R*0.1;c.fillStyle=col;c.globalAlpha=a*0.8;c.beginPath();c.arc(o.x-R*0.35-w,o.y,R*0.72,0,TAU);c.fill();c.beginPath();c.arc(o.x+R*0.35+w,o.y,R*0.72,0,TAU);c.fill();
        c.globalAlpha=a;c.fillStyle='#ffffff';c.beginPath();c.arc(o.x-R*0.35-w,o.y,R*0.14,0,TAU);c.fill();c.beginPath();c.arc(o.x+R*0.35+w,o.y,R*0.14,0,TAU);c.fill();break;}
      case'phantom':c.strokeStyle=col;c.lineWidth=1.2;c.beginPath();c.arc(o.x,o.y,R,Math.PI,TAU);c.stroke();c.beginPath();
        for(let k=0;k<5;k++){const x0=o.x-R+R*0.5*k;c.moveTo(x0,o.y);c.lineTo(x0+Math.sin(o.age*3+k)*3,o.y+R*(0.9+0.3*Math.sin(o.age*2+k*1.7)));}c.stroke();
        c.fillStyle=col;c.beginPath();c.arc(o.x,o.y-R*0.35,R*0.16,0,TAU);c.fill();break;
      case'angler':c.save();c.translate(o.x,o.y);c.rotate(o.ang);c.fillStyle=fl?'#ffffff':'#1a0d10';c.strokeStyle=col;c.lineWidth=1.3;
        c.beginPath();c.moveTo(R*1.2,0);c.quadraticCurveTo(0,-R*1.1,-R*1.5,0);c.quadraticCurveTo(0,R*1.1,R*1.2,0);c.fill();c.stroke();
        c.beginPath();c.moveTo(R*0.6,-R*0.3);c.quadraticCurveTo(R*1.6,-R*1.3,R*1.9,-R*0.2);c.stroke();c.fillStyle=COL.coral;c.beginPath();c.arc(R*1.9,-R*0.2,2.2,0,TAU);c.fill();c.restore();break;
      case'eel':{const tr=o.tr;c.strokeStyle=col;c.lineCap='round';if(tr){const m=tr.length;for(let k=0;k<m-2;k+=2){c.lineWidth=1+R*0.9*(k/m);c.globalAlpha=a*(0.3+0.7*k/m);c.beginPath();c.moveTo(tr[k],tr[k+1]);c.lineTo(tr[k+2],tr[k+3]);c.stroke();}}
        c.lineCap='butt';c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.arc(o.x,o.y,R*0.75,0,TAU);c.fill();break;}
      case'mine':{const pu=0.5+0.5*Math.sin(o.age*5+o.ph);c.strokeStyle=col;c.lineWidth=1.3;c.fillStyle=fl?'#ffffff':'#1c1206';c.beginPath();c.arc(o.x,o.y,R,0,TAU);c.fill();c.stroke();c.beginPath();
        for(let k=0;k<6;k++){const an=k*TAU/6+o.age*0.2;c.moveTo(o.x+Math.cos(an)*R,o.y+Math.sin(an)*R);c.lineTo(o.x+Math.cos(an)*R*1.4,o.y+Math.sin(an)*R*1.4);}c.stroke();
        c.globalAlpha=a*(0.4+0.6*pu);c.fillStyle=col;c.beginPath();c.arc(o.x,o.y,R*0.4,0,TAU);c.fill();break;}
      case'guardian':{const gc=fl?'#ffffff':o.color,n=o.gs||[6,10,4][o.gk];c.globalAlpha=a*0.8;c.drawImage(glow(DARK),o.x-R*3,o.y-R*3,R*6,R*6);c.globalAlpha=a;c.fillStyle='#04060f';c.beginPath();c.arc(o.x,o.y,R*0.92,0,TAU);c.fill();c.strokeStyle=gc;c.fillStyle=gc;
        for(let k=0;k<3;k++){const rr=R*(1-0.26*k),rot=o.age*(0.35+0.25*k)*(k%2?-1:1);c.lineWidth=k?1:1.6;c.globalAlpha=a*(0.9-0.25*k);c.beginPath();for(let i=0;i<=n;i++){const an=rot+i*TAU/n,px=o.x+Math.cos(an)*rr,py=o.y+Math.sin(an)*rr;if(i)c.lineTo(px,py);else c.moveTo(px,py);}c.stroke();}
        if(o.gk===1){c.lineWidth=1.2;c.globalAlpha=a*0.8;c.beginPath();for(let i=0;i<10;i++){const an=o.age*0.35+i*TAU/10;c.moveTo(o.x+Math.cos(an)*R,o.y+Math.sin(an)*R);c.lineTo(o.x+Math.cos(an)*R*1.38,o.y+Math.sin(an)*R*1.38);}c.stroke();}
        if(o.gk===0){c.globalAlpha=a*0.85;for(let i=0;i<6;i++){const an=-o.age*0.6+i*TAU/6;c.beginPath();c.arc(o.x+Math.cos(an)*R*1.25,o.y+Math.sin(an)*R*1.25,3,0,TAU);c.fill();}}
        if(o.gk===2){c.globalAlpha=a*0.5;c.lineWidth=1;c.beginPath();c.moveTo(o.x,o.y-R*1.5);c.lineTo(o.x,o.y+R*1.5);c.moveTo(o.x-R*1.5,o.y);c.lineTo(o.x+R*1.5,o.y);c.stroke();}
        c.globalAlpha=a*(0.6+0.4*Math.sin(o.age*3));c.beginPath();c.arc(o.x,o.y,R*0.12,0,TAU);c.fill();break;}
      case'cage':drawCage(c,o,R,col,a,fl);break;
      case'clam':c.save();c.translate(o.x,o.y);c.rotate(o.age*0.5);c.fillStyle=col;c.strokeStyle='#fff8e0';c.lineWidth=1;
        c.globalAlpha=a*0.9;c.beginPath();c.ellipse(0,-R*0.1,R,R*0.62,0,Math.PI,TAU);c.closePath();c.fill();c.stroke();
        c.globalAlpha=a*0.6;c.beginPath();c.ellipse(0,R*0.1,R,R*0.62,0,0,Math.PI);c.closePath();c.fill();c.stroke();
        c.globalAlpha=a;c.fillStyle='#ffffff';c.beginPath();c.arc(0,0,R*0.2,0,TAU);c.fill();c.restore();break;
    }
    if(ov&&dr){c.globalAlpha=a;dr(c,o,R,col,a);}
    if(o.maxHp>=3&&o.hp<o.maxHp&&o.hp>0){const w=o.r*2.8,x=o.x-w/2,y=o.y+o.r+5;c.globalAlpha=a*0.5;c.fillStyle='#0a1424';c.fillRect(x,y,w,2);c.globalAlpha=a;c.fillStyle=o.sp===1?o.color:'#dfeaf5';c.fillRect(x,y,w*clamp(o.hp/o.maxHp,0,1),2);}
    if(o.cryst>0){const rr=o.r+5,f=Math.min(1,o.cryst/0.3);c.globalAlpha=a*0.16*f;c.fillStyle='#cfefff';c.beginPath();for(let k=0;k<6;k++){const an=k*TAU/6+o.ph;if(k)c.lineTo(o.x+Math.cos(an)*rr,o.y+Math.sin(an)*rr);else c.moveTo(o.x+Math.cos(an)*rr,o.y+Math.sin(an)*rr);}c.closePath();c.fill();c.globalAlpha=a*0.6*f;c.strokeStyle='#eaf9ff';c.lineWidth=1;c.stroke();c.lineWidth=0.8;c.beginPath();for(let k=0;k<3;k++){const an=k*Math.PI/3+o.ph,ex=Math.cos(an)*rr*0.75,ey=Math.sin(an)*rr*0.75;c.moveTo(o.x-ex,o.y-ey);c.lineTo(o.x+ex,o.y+ey);}c.stroke();}
    if(o.shock>0&&Math.floor(o.age*20+o.ph)%3===0){c.globalAlpha=a*0.8;c.strokeStyle=COL.elec;c.lineWidth=1;c.beginPath();const an=rnd(TAU);c.moveTo(o.x+Math.cos(an)*(o.r+2),o.y+Math.sin(an)*(o.r+2));c.lineTo(o.x+Math.cos(an+0.5)*(o.r+7),o.y+Math.sin(an+0.5)*(o.r+7));c.stroke();}
    if(o.inf>0){c.globalAlpha=a*0.9;c.strokeStyle=COL.green;c.lineWidth=1;c.setLineDash([3,4]);c.lineDashOffset=-o.age*22;c.beginPath();c.arc(o.x,o.y,o.r+4,0,TAU);c.stroke();c.setLineDash([]);}
    if(MO.ov)moonMobOv(c,o,a);
    if(SOV){spaceMobOv(c,o,a);c.globalCompositeOperation='source-over';}
  }
}

/* ===== 다듬은 몬스터 — 벌레·얼굴 대신 귀엽고 신비로운 모습 ===== */
/* 숲: 밤송이 (가시덩굴 대체) — 부드러운 가시 + 벌어진 틈 사이 반짝이는 밤 두 알 */
DRAW.burr=function(c,o,R,col,a){const sp=o.age*0.25+o.ph;c.save();c.translate(o.x,o.y);
  c.strokeStyle=col;c.lineWidth=1.1;c.globalAlpha=a*0.75;c.beginPath();
  for(let k=0;k<26;k++){const an=sp+k*TAU/26,w=Math.sin(o.age*3+k*1.7)*0.06,l=R*(1.2+0.08*((k%2)?1:-1));c.moveTo(Math.cos(an)*R*0.8,Math.sin(an)*R*0.8);c.lineTo(Math.cos(an+w)*l,Math.sin(an+w)*l);}c.stroke();
  const g=c.createRadialGradient(-R*0.3,-R*0.35,R*0.05,0,0,R*0.88);g.addColorStop(0,'#d8f5a8');g.addColorStop(0.45,col);g.addColorStop(1,'#3e6a2a');
  c.globalAlpha=a;c.fillStyle=g;c.beginPath();c.arc(0,0,R*0.86,0,TAU);c.fill();
  c.globalAlpha=a*0.5;c.strokeStyle='#eaffc8';c.lineWidth=0.8;c.beginPath();for(let k=0;k<10;k++){const an=sp*0.6+k*TAU/10,r1=R*(0.3+0.25*(k%3)/2);c.moveTo(Math.cos(an)*r1,Math.sin(an)*r1);c.lineTo(Math.cos(an)*(r1+R*0.14),Math.sin(an)*(r1+R*0.14));}c.stroke();
  c.globalAlpha=a*0.85;c.fillStyle='#ffffff';c.beginPath();c.ellipse(-R*0.34,-R*0.4,R*0.16,R*0.08,-0.7,0,TAU);c.fill();
  const lw=Math.sin(o.age*2.4+o.ph)*0.2;c.save();c.translate(R*0.1,-R*0.84);c.rotate(-0.5+lw);c.globalAlpha=a;c.fillStyle='#8fe07a';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(R*0.3,-R*0.32,R*0.62,-R*0.12);c.quadraticCurveTo(R*0.3,R*0.08,0,0);c.fill();
  c.strokeStyle='#d8ffc0';c.lineWidth=0.7;c.beginPath();c.moveTo(R*0.04,-R*0.02);c.lineTo(R*0.5,-R*0.12);c.stroke();c.restore();
  c.restore();};
/* 숲: 이끼 거북 (돌딱정벌레 대체) — 위에서 본 모습, 방패일 때 머리·다리를 등껍질 안으로 */
DRAW.turtle=function(c,o,R,col,a){const sh=o.shield,pd=Math.sin(o.age*5+o.ph);c.save();c.translate(o.x,o.y);c.rotate(o.ang+Math.PI/2);
  if(!sh){c.fillStyle=col;c.globalAlpha=a*0.9;
    for(const s of[-1,1])for(const f of[-1,1]){c.save();c.translate(s*R*0.68,f*R*0.52);c.rotate(s*f*(0.7+pd*0.25*f));c.beginPath();c.ellipse(s*R*0.16,0,R*0.32,R*0.15,0,0,TAU);c.fill();c.restore();}
    c.beginPath();c.ellipse(0,R*0.98,R*0.09,R*0.16,0,0,TAU);c.fill();
    c.beginPath();c.ellipse(0,-R*1.02,R*0.27,R*0.3,0,0,TAU);c.fill();
    c.globalAlpha=a;c.fillStyle='#0e1408';c.beginPath();c.arc(-R*0.11,-R*1.1,R*0.055,0,TAU);c.arc(R*0.11,-R*1.1,R*0.055,0,TAU);c.fill();}
  c.globalAlpha=a;c.fillStyle=sh?'#24341c':'#1a2614';c.strokeStyle=sh?'#ffffff':col;c.lineWidth=sh?2:1.3;c.beginPath();c.ellipse(0,0,R*0.8,R*0.92,0,0,TAU);c.fill();c.stroke();
  c.lineWidth=1;c.globalAlpha=a*0.7;polyPath(c,0,0,6,R*0.36,Math.PI/6);c.stroke();c.beginPath();
  for(let k=0;k<6;k++){const an=Math.PI/6+k*TAU/6,ex=Math.cos(an),ey=Math.sin(an);c.moveTo(ex*R*0.36,ey*R*0.36);c.lineTo(ex*R*0.72,ey*R*0.84);}c.stroke();
  c.fillStyle=col;c.globalAlpha=a*0.45;for(let k=0;k<4;k++){const an=o.ph+k*1.9;c.beginPath();c.arc(Math.cos(an)*R*0.5,Math.sin(an)*R*0.55,R*(0.1+0.03*(k%2)),0,TAU);c.fill();}
  c.globalAlpha=a*0.5;c.fillStyle='#ffffff';c.beginPath();c.ellipse(-R*0.28,-R*0.38,R*0.18,R*0.08,-0.6,0,TAU);c.fill();c.restore();};
/* 숲: 쌍둥이 도토리 (쌍둥이 나방 대체) — 깍정이를 쓴 도토리 두 알이 나란히 흔들린다 */
DRAW.acorn=function(c,o,R,col,a){const w=Math.sin(o.age*3+o.ph)*0.18;
  for(const s of[-1,1]){c.save();c.translate(o.x+s*R*0.55,o.y+Math.sin(o.age*3+o.ph+s)*R*0.05);c.rotate(s*0.22+w*s);const r=R*0.66;
    c.fillStyle=col;c.globalAlpha=a*0.95;c.beginPath();c.moveTo(-r*0.7,-r*0.25);c.quadraticCurveTo(-r*0.78,r*0.75,0,r*1.05);c.quadraticCurveTo(r*0.78,r*0.75,r*0.7,-r*0.25);c.closePath();c.fill();
    c.fillStyle='#ffffff';c.globalAlpha=a*0.35;c.beginPath();c.ellipse(-r*0.3,r*0.25,r*0.12,r*0.36,0.15,0,TAU);c.fill();
    c.globalAlpha=a;c.fillStyle='#6d4b2a';c.beginPath();c.moveTo(-r*0.86,-r*0.2);c.quadraticCurveTo(-r*0.85,-r*0.85,0,-r*0.85);c.quadraticCurveTo(r*0.85,-r*0.85,r*0.86,-r*0.2);c.quadraticCurveTo(0,-r*0.05,-r*0.86,-r*0.2);c.fill();
    c.save();c.clip();c.strokeStyle='#a97c4c';c.lineWidth=0.8;c.globalAlpha=a*0.8;c.beginPath();for(let k=-4;k<=4;k++){c.moveTo(k*r*0.25-r*0.4,-r*0.95);c.lineTo(k*r*0.25+r*0.4,0);c.moveTo(k*r*0.25+r*0.4,-r*0.95);c.lineTo(k*r*0.25-r*0.4,0);}c.stroke();c.restore();
    c.globalAlpha=a;c.strokeStyle='#6d4b2a';c.lineWidth=Math.max(1.2,r*0.12);c.lineCap='round';c.beginPath();c.moveTo(0,-r*0.82);c.quadraticCurveTo(r*0.08,-r*1.08,r*0.26,-r*1.14);c.stroke();c.restore();}};
/* 숲: 무지개 꽃 (무지개 나비 대체) — 여섯 꽃잎이 천천히 돌며 색이 흐른다 */
DRAW.flower=function(c,o,R,col,a){const pj=o.type==='prismj';if(pj&&o.st===1&&Math.floor(o.age*30)%2)col='#ffffff';const rb=pj&&col!=='#ffffff',br=1+0.08*Math.sin(o.age*4+o.ph);
  c.save();c.translate(o.x,o.y);c.rotate(o.age*0.8+o.ph);
  for(let k=0;k<6;k++){c.save();c.rotate(k*TAU/6);c.fillStyle=rb?HUES[(Math.floor(o.age*5)+k*2)%12]:col;c.globalAlpha=a*0.85;c.beginPath();c.ellipse(0,-R*0.62*br,R*0.3,R*0.55*br,0,0,TAU);c.fill();
    c.globalAlpha=a*0.55;c.strokeStyle='#ffffff';c.lineWidth=0.7;c.beginPath();c.moveTo(0,-R*0.22);c.lineTo(0,-R*1.0*br);c.stroke();c.restore();}
  c.globalAlpha=a;c.fillStyle='#fff8e0';c.beginPath();c.arc(0,0,R*0.27,0,TAU);c.fill();c.fillStyle='#ffd36a';
  for(let k=0;k<6;k++){const an=k*TAU/6;c.beginPath();c.arc(Math.cos(an)*R*0.13,Math.sin(an)*R*0.13,R*0.05,0,TAU);c.fill();}c.restore();};
/* 달: 달빛 방울 (달나방 대체) — 투명한 방울 속에 초승달이 떠 있다. 해파리처럼 맥동하며 떠다닌다 */
DRAW.bubble=function(c,o,R,col,a){const p=(o.age*0.45+o.ph/TAU)%1,sq=1+0.1*Math.exp(-p*6),x=o.x,y=o.y,rx=R*sq,ry=R/sq;
  const g=c.createRadialGradient(x-R*0.3,y-R*0.35,R*0.05,x,y,R);g.addColorStop(0,'rgba(255,255,255,0.32)');g.addColorStop(0.65,'rgba(190,215,255,0.06)');g.addColorStop(1,'rgba(205,228,255,0.28)');
  c.globalAlpha=a;c.fillStyle=g;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();c.strokeStyle=col;c.lineWidth=1.1;c.globalAlpha=a*0.85;c.stroke();
  c.strokeStyle='#ffffff';c.lineWidth=1.4;c.globalAlpha=a*0.8;c.beginPath();c.ellipse(x,y,rx*0.78,ry*0.78,0,Math.PI*1.08,Math.PI*1.42);c.stroke();
  const r0=R*0.4,cx=x+Math.sin(o.age*0.8+o.ph)*R*0.1,cy=y+Math.cos(o.age*0.6+o.ph)*R*0.06;c.save();c.translate(cx,cy);c.rotate(-0.5+Math.sin(o.age*0.5+o.ph)*0.2);
  c.fillStyle=col;c.globalAlpha=a;c.beginPath();c.arc(0,0,r0,Math.PI*0.25,Math.PI*1.75,false);c.arc(r0*0.42,0,r0*0.8,Math.PI*1.62,Math.PI*0.38,true);c.closePath();c.fill();c.restore();
  const sa=o.age*1.3+o.ph,sx=x+Math.cos(sa)*R*0.62,sy=y+Math.sin(sa)*R*0.62,ss=R*0.12*(0.6+0.4*Math.sin(o.age*6+o.ph));c.fillStyle='#ffffff';c.globalAlpha=a*0.9;
  c.beginPath();c.moveTo(sx,sy-ss*2);c.lineTo(sx+ss*0.4,sy-ss*0.4);c.lineTo(sx+ss*2,sy);c.lineTo(sx+ss*0.4,sy+ss*0.4);c.lineTo(sx,sy+ss*2);c.lineTo(sx-ss*0.4,sy+ss*0.4);c.lineTo(sx-ss*2,sy);c.lineTo(sx-ss*0.4,sy-ss*0.4);c.closePath();c.fill();};
