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
/* ===== 보물상자 — 맵마다 다른 모습. dc 등급 색 · op 열림(맞을수록 1) · fl 피격 섬광 ===== */
function chestSt(o){return{op:clamp(1-o.hp/Math.max(1,o.maxHp),0,1),t:o.age,pul:0.75+0.25*Math.sin(o.age*3.2)};}
function drawChest(c,o,R,dc,a,fl){const f=CHEST_ART[MAP().id]||CHEST_ART.abyss;c.save();f(c,o,R,dc,a,fl,chestSt(o));c.restore();c.globalCompositeOperation='source-over';c.globalAlpha=a;c.setLineDash([]);c.lineCap='butt';}
function chestLeak(c,x,y,R,dc,a,s){c.globalCompositeOperation='lighter';dg(dc,x,y,R*(1.1+0.9*s.op),a*(0.22+0.38*s.op)*s.pul);c.globalCompositeOperation='source-over';}
function chestShadow(c,x,y,w,h,a){c.globalAlpha=a;c.fillStyle='#000000';c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill();}
const CHEST_ART={
/* 심연: 심해 잠수구 — 강철 구체, 둥근 창 안에서 등급 색 빛이 일렁인다. 맞을수록 이음새로 빛이 샌다 */
abyss(c,o,R,dc,a,fl,s){const t=s.t,x=o.x,y=o.y+Math.sin(t*1.6)*2,r=R*0.76;
  chestShadow(c,x,y+r*1.12,r*0.85,r*0.16,a*0.4);
  c.globalAlpha=a*0.4;c.strokeStyle='#7f9db0';c.lineWidth=1;c.setLineDash([2,3]);c.beginPath();c.moveTo(x,y-r*0.98);c.quadraticCurveTo(x+Math.sin(t*0.8)*4,y-r*1.6,x+Math.sin(t*0.5)*2,y-r*2.4);c.stroke();c.setLineDash([]);
  chestLeak(c,x,y,R,dc,a,s);
  let g=c.createRadialGradient(x-r*0.38,y-r*0.42,r*0.05,x,y,r);g.addColorStop(0,fl?'#ffffff':'#5d7d90');g.addColorStop(0.5,fl?'#f0f0f0':'#22384a');g.addColorStop(1,fl?'#dddddd':'#0a141d');
  c.globalAlpha=a;c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
  c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();
  c.fillStyle=fl?'#ffffff':'#2a4152';c.fillRect(x-r,y-r*0.11,r*2,r*0.22);
  c.strokeStyle='rgba(170,210,235,0.35)';c.lineWidth=1;c.beginPath();c.moveTo(x-r,y-r*0.11);c.lineTo(x+r,y-r*0.11);c.stroke();
  c.strokeStyle=fl?'#ffffff':'#2a4152';c.lineWidth=r*0.16;c.beginPath();c.ellipse(x,y,r*0.2,r*1.02,0,0,TAU);c.stroke();
  c.fillStyle='rgba(0,0,0,0.35)';c.beginPath();c.arc(x+r*0.35,y+r*0.3,r*0.9,0,TAU);c.fill();c.restore();
  c.fillStyle='#a8c8dc';for(const k of[-0.78,-0.6,0.6,0.78]){c.globalAlpha=a*0.85;c.beginPath();c.arc(x+k*r,y,R*0.03+0.6,0,TAU);c.fill();}
  /* 이음새 빛 */
  if(s.op>0.05){c.globalCompositeOperation='lighter';c.strokeStyle=dc;c.lineWidth=1.2;c.globalAlpha=a*Math.min(1,s.op*1.6)*s.pul;c.beginPath();c.moveTo(x-r*0.97,y);c.lineTo(x-r*0.5,y);c.moveTo(x+r*0.5,y);c.lineTo(x+r*0.97,y);c.stroke();
    if(s.op>0.45){c.beginPath();c.moveTo(x,y-r*0.98);c.lineTo(x,y-r*0.55);c.moveTo(x,y+r*0.55);c.lineTo(x,y+r*0.98);c.stroke();}c.globalCompositeOperation='source-over';}
  /* 둥근 창 */
  const pr=r*0.42;c.globalAlpha=a;c.fillStyle='#0b151d';c.beginPath();c.arc(x,y,pr*1.28,0,TAU);c.fill();c.strokeStyle=fl?'#ffffff':'#9cbccf';c.lineWidth=1.5;c.stroke();
  c.fillStyle='#b8d4e4';for(let k=0;k<6;k++){const an=k*TAU/6+0.3;c.globalAlpha=a*0.8;c.beginPath();c.arc(x+Math.cos(an)*pr*1.14,y+Math.sin(an)*pr*1.14,0.9,0,TAU);c.fill();}
  c.globalCompositeOperation='lighter';g=c.createRadialGradient(x,y,0,x,y,pr);g.addColorStop(0,'#ffffff');g.addColorStop(0.35,dc);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.globalAlpha=a*(0.8+0.2*s.op)*s.pul;c.beginPath();c.arc(x,y,pr,0,TAU);c.fill();dg(dc,x,y,pr*2.2,a*(0.35+0.4*s.op)*s.pul);
  for(let k=0;k<3;k++){const an=t*(0.9+k*0.4)+k*2.1,rr=pr*(0.35+0.2*k);c.globalAlpha=a*0.5;c.fillStyle='#ffffff';c.beginPath();c.arc(x+Math.cos(an)*rr,y+Math.sin(an)*rr*0.7,0.9,0,TAU);c.fill();}
  c.globalCompositeOperation='source-over';c.globalAlpha=a*0.55;c.strokeStyle='#ffffff';c.lineWidth=1.1;c.beginPath();c.arc(x,y,pr*0.82,-2.5,-1.7);c.stroke();
  /* 위 손잡이 바퀴 */
  const hy=y-r*0.98;c.globalAlpha=a;c.strokeStyle=fl?'#ffffff':'#8fb0c4';c.lineWidth=1.3;c.beginPath();c.arc(x,hy-R*0.08,R*0.12,0,TAU);c.stroke();c.beginPath();for(let k=0;k<4;k++){const an=t*0.4+k*Math.PI/4;c.moveTo(x+Math.cos(an)*R*0.12,hy-R*0.08+Math.sin(an)*R*0.12);c.lineTo(x-Math.cos(an)*R*0.12,hy-R*0.08-Math.sin(an)*R*0.12);}c.stroke();
  /* 테두리 · 윤곽광 */
  c.globalAlpha=a*0.9;c.strokeStyle='#04080c';c.lineWidth=1.4;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();
  c.globalAlpha=a*0.5;c.strokeStyle='#9fd0e8';c.lineWidth=1;c.beginPath();c.arc(x,y,r-1.2,-2.7,-1.3);c.stroke();c.globalAlpha=a*0.45;c.strokeStyle=dc;c.beginPath();c.arc(x,y,r+0.5,0.4,2.2);c.stroke();
  /* 공기 방울 */
  c.strokeStyle='#cfeaff';c.lineWidth=0.8;for(let k=0;k<3;k++){const u=(t*0.4+k/3)%1;c.globalAlpha=a*0.55*(1-u);c.beginPath();c.arc(x+r*0.5+Math.sin(t*2+k*2)*R*0.12,y-r*0.6-u*R*1.3,1.2+u*1.8,0,TAU);c.stroke();}},
/* 지상: 씨앗 금고 — 유리 종 안에서 빛나는 새싹, 뿌리가 받침을 감싼다. 맞을수록 유리에 금이 간다 */
surface(c,o,R,dc,a,fl,s){const t=s.t,x=o.x,y=o.y+Math.sin(t*1.4)*1.2,by=y+R*0.46,bw=R*0.78,top=y-R*0.86;
  chestShadow(c,x,by+R*0.2,bw*1.05,R*0.13,a*0.5);
  chestLeak(c,x,y,R,dc,a,s);
  /* 받침 */
  c.globalAlpha=a;let g=c.createLinearGradient(0,by-R*0.06,0,by+R*0.2);g.addColorStop(0,fl?'#ffffff':'#3a2c1c');g.addColorStop(1,fl?'#dddddd':'#140e08');c.fillStyle=g;
  c.beginPath();c.moveTo(x-bw,by);c.lineTo(x+bw,by);c.lineTo(x+bw*0.9,by+R*0.2);c.lineTo(x-bw*0.9,by+R*0.2);c.closePath();c.fill();
  c.fillStyle=fl?'#ffffff':'#4f3a24';c.beginPath();c.ellipse(x,by,bw,R*0.09,0,0,TAU);c.fill();
  c.fillStyle='#3f7a4a';for(let k=0;k<6;k++){const u=k/5;c.globalAlpha=a*0.9;c.beginPath();c.ellipse(x-bw*0.85+u*bw*1.7,by+R*0.01,R*(0.1+0.03*Math.sin(k*2.7)),R*0.05,0,0,TAU);c.fill();}
  /* 새싹과 빛 씨앗 */
  const sy=by-R*0.02,ty=y-R*0.28-s.op*R*0.08;c.globalAlpha=a;c.strokeStyle='#7fd08a';c.lineWidth=1.4;c.lineCap='round';c.beginPath();c.moveTo(x,sy);c.quadraticCurveTo(x+Math.sin(t*1.3)*R*0.12,(sy+ty)/2,x,ty);c.stroke();
  leaf(c,x,sy-R*0.3,-Math.PI/2-0.9+Math.sin(t*1.6)*0.1,R*0.32,R*0.13,'#2f6a3a','#8fe0a0',a*0.95);leaf(c,x,sy-R*0.42,-Math.PI/2+0.9-Math.sin(t*1.6)*0.1,R*0.28,R*0.12,'#2f6a3a','#8fe0a0',a*0.95);
  c.globalCompositeOperation='lighter';dg(dc,x,ty,R*(0.55+0.35*s.op),a*(0.7+0.3*s.op)*s.pul);dg('#ffffff',x,ty,R*0.16,a*0.9);c.globalCompositeOperation='source-over';
  c.globalAlpha=a;c.fillStyle=fl?'#ffffff':dc;c.beginPath();c.arc(x,ty,R*0.1,0,TAU);c.fill();
  /* 유리 종 */
  const gw=R*0.66;c.beginPath();c.moveTo(x-gw,by-R*0.02);c.lineTo(x-gw,y-R*0.32);c.bezierCurveTo(x-gw,top,x+gw,top,x+gw,y-R*0.32);c.lineTo(x+gw,by-R*0.02);
  c.globalAlpha=a*0.1;c.fillStyle='#d8f0ff';c.fill();c.globalAlpha=a*(fl?0.9:0.55);c.strokeStyle='#d8efe8';c.lineWidth=1.2;c.stroke();
  c.globalAlpha=a*0.5;c.strokeStyle='#ffffff';c.lineWidth=1.4;c.beginPath();c.moveTo(x-gw*0.72,by-R*0.2);c.lineTo(x-gw*0.72,y-R*0.3);c.quadraticCurveTo(x-gw*0.7,top+R*0.18,x-gw*0.3,top+R*0.12);c.stroke();
  c.globalAlpha=a;c.fillStyle=fl?'#ffffff':'#c8b07a';c.beginPath();c.arc(x,top+R*0.12-R*0.05,R*0.07,0,TAU);c.fill();
  /* 금 */
  if(s.op>0.2){c.globalCompositeOperation='lighter';c.strokeStyle='#ffffff';c.lineWidth=0.8;c.globalAlpha=a*Math.min(0.8,s.op);c.beginPath();
    c.moveTo(x+gw*0.55,y-R*0.5);c.lineTo(x+gw*0.3,y-R*0.36);c.lineTo(x+gw*0.42,y-R*0.18);c.moveTo(x+gw*0.3,y-R*0.36);c.lineTo(x+gw*0.08,y-R*0.42);
    if(s.op>0.55){c.moveTo(x-gw*0.4,y-R*0.62);c.lineTo(x-gw*0.18,y-R*0.48);c.lineTo(x-gw*0.32,y-R*0.3);}c.stroke();c.globalCompositeOperation='source-over';}
  /* 뿌리 */
  c.strokeStyle='#2a1d10';c.lineWidth=1.6;c.globalAlpha=a*0.95;c.beginPath();for(const sd of[-1,1]){c.moveTo(x+sd*bw*0.95,by+R*0.18);c.bezierCurveTo(x+sd*bw*1.15,by,x+sd*gw*1.05,by-R*0.18,x+sd*gw*0.9,by-R*0.36);}c.stroke();
  c.strokeStyle='#5a4128';c.lineWidth=0.8;c.stroke();
  /* 반딧불 */
  c.globalCompositeOperation='lighter';for(let k=0;k<3;k++){const an=t*0.9+k*2.1,fx=x+Math.cos(an)*R*1.05,fy=y-R*0.2+Math.sin(an*1.3)*R*0.5;dg('#e4ff8a',fx,fy,4,a*(0.5+0.5*Math.sin(t*4+k)));}},
/* 하늘: 날개 달린 도자기 알 — 이음새로 빛이 새고, 반투명 날개가 천천히 퍼덕인다 */
sky(c,o,R,dc,a,fl,s){const t=s.t,x=o.x,y=o.y+Math.sin(t*1.8)*3,rx=R*0.56,ry=R*0.72,lift=s.op*R*0.12+(fl?R*0.04:0);
  c.globalAlpha=a*0.22;c.fillStyle='#e8f0ff';for(const q of[[-0.5,0.95,0.42],[0.05,1.02,0.5],[0.55,0.95,0.38]]){c.beginPath();c.ellipse(x+q[0]*R,y+q[1]*R,q[2]*R,q[2]*R*0.42,0,0,TAU);c.fill();}
  chestLeak(c,x,y,R,dc,a,s);
  /* 날개 */
  const fp=Math.sin(t*4.2)*0.22;for(const sd of[-1,1]){c.save();c.translate(x+sd*rx*0.78,y-R*0.12);c.scale(sd,1);c.rotate(fp);
    for(let k=0;k<4;k++){const L=R*(0.86-k*0.13),an=-0.12-k*0.28;c.globalAlpha=a*(0.75-k*0.1);c.fillStyle=fl?'#ffffff':'#eef4ff';c.beginPath();c.ellipse(Math.cos(an)*L*0.55,Math.sin(an)*L*0.55,L*0.55,R*0.1,an,0,TAU);c.fill();
      c.globalAlpha=a*0.35;c.strokeStyle='#9fb4dc';c.lineWidth=0.7;c.stroke();}c.restore();}
  /* 아래 반쪽 */
  let g=c.createLinearGradient(x-rx,y-ry,x+rx,y+ry);g.addColorStop(0,fl?'#ffffff':'#ffffff');g.addColorStop(0.55,fl?'#f2f2f2':'#c9d4ec');g.addColorStop(1,fl?'#e0e0e0':'#7d8cb0');
  c.globalAlpha=a;c.fillStyle=g;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI);c.closePath();c.fill();
  /* 위 반쪽 (들린다) */
  c.beginPath();c.ellipse(x,y-lift,rx,ry*1.08,0,Math.PI,TAU);c.closePath();c.fill();
  c.strokeStyle='#6f7fa8';c.lineWidth=1;c.globalAlpha=a*0.8;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI);c.stroke();c.beginPath();c.ellipse(x,y-lift,rx,ry*1.08,0,Math.PI,TAU);c.stroke();
  /* 금빛 테 · 무늬 */
  c.strokeStyle=fl?'#ffffff':'#d8b46a';c.lineWidth=1.6;c.globalAlpha=a*0.95;c.beginPath();c.moveTo(x-rx,y-lift);c.lineTo(x+rx,y-lift);c.moveTo(x-rx,y);c.lineTo(x+rx,y);c.stroke();
  c.lineWidth=0.8;c.globalAlpha=a*0.55;c.beginPath();c.ellipse(x,y-lift-ry*0.42,rx*0.55,ry*0.18,0,0,TAU);c.moveTo(x-rx*0.6,y+ry*0.45);c.quadraticCurveTo(x,y+ry*0.75,x+rx*0.6,y+ry*0.45);c.stroke();
  /* 이음새 빛 */
  c.globalCompositeOperation='lighter';const gap=Math.max(1,lift);c.globalAlpha=a*(0.6+0.4*s.op)*s.pul;c.fillStyle=dc;c.fillRect(x-rx*0.96,y-gap,rx*1.92,gap);
  if(lift>2){for(let k=0;k<5;k++){const bx=x+(k-2)*rx*0.38,L=R*(0.7+0.4*Math.sin(t*1.7+k))*s.op;c.globalAlpha=a*0.18*s.op;c.fillRect(bx-1,y-gap-L,2,L);}}
  dg(dc,x,y-gap/2,R*0.5,a*0.5*s.pul);c.globalCompositeOperation='source-over';
  /* 보석 */
  c.globalAlpha=a;c.fillStyle=fl?'#ffffff':dc;c.beginPath();c.moveTo(x,y-lift-R*0.13);c.lineTo(x+R*0.09,y-lift-R*0.02);c.lineTo(x,y-lift+R*0.02);c.lineTo(x-R*0.09,y-lift-R*0.02);c.closePath();c.fill();c.strokeStyle='#ffffff';c.lineWidth=0.8;c.stroke();
  c.globalAlpha=a*0.6;c.strokeStyle='#ffffff';c.lineWidth=1.2;c.beginPath();c.ellipse(x,y,rx*0.78,ry*0.85,0,-2.6,-1.9);c.stroke();},
/* 달: 착륙 보급 포드 — 다리 셋, 금박 치마, 안테나 불빛, 태양판. 맞을수록 윗뚜껑이 열린다 */
moon(c,o,R,dc,a,fl,s){const t=s.t,x=o.x,y=o.y,bw=R*0.6,bt=y-R*0.42,bb=y+R*0.18,lift=s.op*R*0.14+(fl?R*0.04:0),blink=Math.floor(t*2.2)%2;
  chestShadow(c,x,y+R*0.82,R*0.95,R*0.12,a*0.45);
  chestLeak(c,x,y-R*0.1,R,dc,a,s);
  /* 다리 */
  c.globalAlpha=a;c.strokeStyle=fl?'#ffffff':'#9098b0';c.lineWidth=1.6;c.lineCap='round';c.beginPath();
  for(const sd of[-1,1]){c.moveTo(x+sd*bw*0.7,bb);c.lineTo(x+sd*R*0.95,y+R*0.74);c.moveTo(x+sd*bw*0.45,bb+R*0.12);c.lineTo(x+sd*R*0.72,y+R*0.5);}c.moveTo(x,bb);c.lineTo(x,y+R*0.7);c.stroke();
  c.fillStyle='#c8ccd8';for(const px of[-R*0.95,0,R*0.95]){c.beginPath();c.ellipse(x+px,y+R*0.77,R*0.12,R*0.04,0,0,TAU);c.fill();}
  /* 금박 치마 */
  let g=c.createLinearGradient(x-bw,0,x+bw,0);g.addColorStop(0,'#7a5a20');g.addColorStop(0.4,'#e8c070');g.addColorStop(0.6,'#b08838');g.addColorStop(1,'#5a4018');
  c.fillStyle=fl?'#ffffff':g;c.beginPath();c.moveTo(x-bw*0.95,bb-R*0.02);c.lineTo(x+bw*0.95,bb-R*0.02);c.lineTo(x+bw*0.72,bb+R*0.16);c.lineTo(x-bw*0.72,bb+R*0.16);c.closePath();c.fill();
  c.strokeStyle='rgba(255,240,200,0.35)';c.lineWidth=0.6;c.beginPath();for(let k=1;k<5;k++){const u=k/5;c.moveTo(x-bw*0.95+u*bw*1.9,bb);c.lineTo(x-bw*0.72+u*bw*1.44,bb+R*0.15);}c.stroke();
  /* 몸통 (팔각) */
  g=c.createLinearGradient(x-bw,0,x+bw,0);g.addColorStop(0,fl?'#ffffff':'#e4e8f2');g.addColorStop(0.55,fl?'#f0f0f0':'#a8aec0');g.addColorStop(1,fl?'#dddddd':'#4a5064');
  c.fillStyle=g;c.beginPath();c.moveTo(x-bw*0.7,bt);c.lineTo(x+bw*0.7,bt);c.lineTo(x+bw,bt+R*0.16);c.lineTo(x+bw,bb-R*0.02);c.lineTo(x-bw,bb-R*0.02);c.lineTo(x-bw,bt+R*0.16);c.closePath();c.fill();
  c.strokeStyle='#2a2e3c';c.lineWidth=1.1;c.stroke();
  c.strokeStyle='rgba(40,46,60,0.6)';c.lineWidth=0.7;c.beginPath();c.moveTo(x-bw*0.33,bt+R*0.05);c.lineTo(x-bw*0.33,bb-R*0.04);c.moveTo(x+bw*0.33,bt+R*0.05);c.lineTo(x+bw*0.33,bb-R*0.04);c.stroke();
  /* 상태 등 띠 */
  for(let k=0;k<5;k++){const on=(Math.floor(t*3)+k)%5<2+Math.round(s.op*3);c.globalCompositeOperation=on?'lighter':'source-over';c.globalAlpha=a*(on?0.95:0.35);c.fillStyle=on?dc:'#20242e';c.fillRect(x-bw*0.62+k*bw*0.26,y-R*0.15,bw*0.18,R*0.08);}
  c.globalCompositeOperation='source-over';
  /* 윗뚜껑 (열린다) */
  c.globalAlpha=a;c.fillStyle=fl?'#ffffff':'#c8cedc';c.beginPath();c.moveTo(x-bw*0.62,bt-lift);c.lineTo(x+bw*0.62,bt-lift);c.lineTo(x+bw*0.4,bt-lift-R*0.14);c.lineTo(x-bw*0.4,bt-lift-R*0.14);c.closePath();c.fill();c.strokeStyle='#2a2e3c';c.lineWidth=1;c.stroke();
  if(lift>1){c.globalCompositeOperation='lighter';c.globalAlpha=a*(0.5+0.5*s.op)*s.pul;c.fillStyle=dc;c.fillRect(x-bw*0.6,bt-lift,bw*1.2,lift);dg(dc,x,bt-lift/2,R*0.6,a*0.5*s.op);c.globalCompositeOperation='source-over';}
  /* 안테나 */
  const ax=x+bw*0.3,ay=bt-lift-R*0.14;c.globalAlpha=a;c.strokeStyle='#c8ccd8';c.lineWidth=1;c.beginPath();c.moveTo(ax,ay);c.lineTo(ax+R*0.08,ay-R*0.42);c.stroke();
  c.beginPath();c.arc(ax+R*0.08,ay-R*0.42,R*0.1,0.2,Math.PI-0.2);c.stroke();
  if(blink){c.globalCompositeOperation='lighter';dg(dc,ax+R*0.08,ay-R*0.42,R*0.22,a);c.globalCompositeOperation='source-over';}
  /* 태양판 */
  c.save();c.translate(x-bw,bt+R*0.2);c.rotate(-0.3+Math.sin(t*0.6)*0.05);c.globalAlpha=a;c.fillStyle=fl?'#ffffff':'#1e2a5a';c.fillRect(-R*0.5,-R*0.12,R*0.46,R*0.24);c.strokeStyle='#8fa8e8';c.lineWidth=0.7;c.strokeRect(-R*0.5,-R*0.12,R*0.46,R*0.24);
  c.beginPath();c.moveTo(-R*0.27,-R*0.12);c.lineTo(-R*0.27,R*0.12);c.moveTo(-R*0.5,0);c.lineTo(-R*0.04,0);c.stroke();c.strokeStyle='#c8ccd8';c.beginPath();c.moveTo(-R*0.04,0);c.lineTo(0,0);c.stroke();c.restore();
  /* 먼지 */
  c.globalAlpha=a*0.25;c.fillStyle='#dfe6ff';for(let k=0;k<4;k++){const u=(t*0.25+k/4)%1;c.beginPath();c.arc(x+(k-1.5)*R*0.55+u*R*0.2,y+R*0.78-u*R*0.15,R*0.05*(1+u*2),0,TAU);c.fill();}},
/* 우주: 성핵 상자 — 천천히 도는 투명 정육면체 안의 작은 별. 맞을수록 별이 커지고 모서리가 흔들린다 */
space(c,o,R,dc,a,fl,s){const t=s.t,x=o.x,y=o.y+Math.sin(t*1.2)*2,S0=R*0.52,ya=t*0.55,xa=0.55+Math.sin(t*0.4)*0.12,cy=Math.cos(ya),sy=Math.sin(ya),cx=Math.cos(xa),sx=Math.sin(xa);
  const P=(px,py,pz,k)=>{px*=k;py*=k;pz*=k;const x1=px*cy+pz*sy,z1=-px*sy+pz*cy,y1=py*cx-z1*sx,z2=py*sx+z1*cx;return[x+x1,y+y1,z2];};
  const V=k=>{const v=[];for(let i=0;i<8;i++)v.push(P(i&1?1:-1,i&2?1:-1,i&4?1:-1,k));return v;},E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  const F=[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]];
  chestLeak(c,x,y,R,dc,a,s);
  const v=V(S0),jit=s.op>0.4?s.op*1.2:0;
  /* 면: 뒤에서 앞으로 */
  const fs=F.map(f=>({f:f,z:(v[f[0]][2]+v[f[1]][2]+v[f[2]][2]+v[f[3]][2])/4})).sort((p,q)=>p.z-q.z);
  for(const q of fs){c.globalAlpha=a*(fl?0.6:0.28+0.12*(q.z/S0));c.fillStyle=fl?'#ffffff':'#2a1a4a';c.beginPath();q.f.forEach((i,k)=>{k?c.lineTo(v[i][0],v[i][1]):c.moveTo(v[i][0],v[i][1]);});c.closePath();c.fill();}
  /* 별 핵 */
  c.globalCompositeOperation='lighter';const cr=R*(0.18+0.12*s.op)*(0.9+0.1*Math.sin(t*5));dg(dc,x,y,cr*3.2,a*(0.7+0.3*s.op));dg('#ffffff',x,y,cr*1.1,a);
  c.globalAlpha=a*0.9;c.fillStyle='#ffffff';c.beginPath();for(let k=0;k<8;k++){const an=t*0.8+k*Math.PI/4,rr=k%2?cr*0.25:cr*1.6;k?c.lineTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr):c.moveTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr);}c.closePath();c.fill();
  /* 안쪽 작은 큐브 (반대로 돈다) */
  const w2=V(S0*0.45).map(p=>[x+(p[0]-x)*Math.cos(-t)-(p[1]-y)*Math.sin(-t)*0.2,p[1],p[2]]);c.strokeStyle=dc;c.lineWidth=0.7;c.globalAlpha=a*0.5;c.beginPath();for(const e of E){c.moveTo(w2[e[0]][0],w2[e[0]][1]);c.lineTo(w2[e[1]][0],w2[e[1]][1]);}c.stroke();
  /* 모서리 */
  for(const e of E){const p=v[e[0]],q=v[e[1]],z=(p[2]+q[2])/(2*S0),j=jit?(Math.random()-0.5)*jit:0;c.globalAlpha=a*(0.45+0.4*(z+1)/2);c.strokeStyle=fl?'#ffffff':'#e0d4ff';c.lineWidth=z>0?1.4:0.8;c.beginPath();c.moveTo(p[0]+j,p[1]-j);c.lineTo(q[0]-j,q[1]+j);c.stroke();}
  for(const p of v){if(p[2]<0)continue;c.globalAlpha=a*0.9;c.fillStyle='#ffffff';c.beginPath();c.arc(p[0],p[1],1.1,0,TAU);c.fill();}
  /* 도는 별가루 */
  for(let k=0;k<4;k++){const an=t*(0.8+k*0.15)+k*TAU/4,ox=Math.cos(an)*R*1.05,oy=Math.sin(an)*R*0.38;c.globalAlpha=a*(0.5+0.5*Math.sin(t*3+k));c.fillStyle=k%2?dc:'#ffffff';c.beginPath();c.arc(x+ox,y+oy,1.3,0,TAU);c.fill();}
  c.globalCompositeOperation='source-over';}
};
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
  for(let i=0;i<n;i++){const o=cs[i],a=o._a;if(!(a>0))continue;const R=o.r*o._s*(o.dr&&!o.ev&&o.type!=='guardian'&&o.type!=='cage'?CONFIG.MOB.vis:1),fl=o.flash>0;let col=fl?'#ffffff':o.color;c.globalAlpha=a;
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
        drawChest(c,o,R,dc,a,fl);c.strokeStyle=dc;
        if(o.tier===4){c.lineWidth=1.4;c.globalAlpha=a*0.7;c.beginPath();c.arc(o.x,o.y,R*1.5,o.age,o.age+TAU*0.7);c.stroke();c.beginPath();c.arc(o.x,o.y,R*1.7,-o.age*1.3,-o.age*1.3+TAU*0.4);c.stroke();}
        const fr=clamp(o.tm/(o.tm0||CONFIG.DEVOURER.time),0,1);c.globalAlpha=a*(o.tm<3&&Math.floor(run.clock*10)%2?0.3:0.7);c.lineWidth=1.5;c.beginPath();c.arc(o.x,o.y,R*1.25,-Math.PI/2,-Math.PI/2+TAU*fr);c.stroke();c.globalAlpha=a;break;}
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
