'use strict';
/* ABYSS LANTERN — 맵별 배경 풍경 */
/* 맵별 배경 풍경 — 전부 어둡고 은은하게, 신비로운 분위기 유지 */
function scnInit(){const s={stars:[],trees:[[],[]],craters:[],clouds:[]};
  for(let i=0;i<140;i++)s.stars.push({x:Math.random(),y:Math.random(),s:rnd(0.6,1.8),ph:rnd(TAU),c:pick(['#ffffff','#ffffff','#cfe0ff','#ffe8c8','#e0c8ff'])});
  for(let l=0;l<2;l++){let x=-0.05;while(x<1.1){s.trees[l].push({x:x,h:rnd(0.07,0.17)*(l?1:0.8),w:rnd(0.025,0.05)});x+=rnd(0.025,0.06);}}
  for(let i=0;i<9;i++)s.craters.push({x:rnd(0.05,0.95),y:rnd(0.86,0.98),r:rnd(0.03,0.09)});
  for(let i=0;i<7;i++)s.clouds.push({x:Math.random(),y:rnd(0.55,0.95),w:rnd(0.25,0.5),v:rnd(0.004,0.012)});
  S.scn=s;}
function stars(c,n,a){const st=S.scn.stars;for(let i=0;i<Math.min(n,st.length);i++){const p=st[i],tw=0.5+0.5*Math.sin(run.clock*(1+i%3)+p.ph);c.globalAlpha=a*tw;c.fillStyle=p.c;c.fillRect(p.x*W,p.y*H,p.s,p.s);}}
function drawScenery(){const c=ctx,id=MAP().id,t=run.clock,z=run.zone,px=(S.mx-W/2)*-0.01;
  if(id==='surface'){c.globalCompositeOperation='lighter';dg('#d8ffe8',W*0.18,H*0.08,H*0.5,0.12);dg('#ffffff',W*0.18,H*0.08,30,0.35);
    const g=c.createLinearGradient(0,0,W*0.6,H);g.addColorStop(0,'rgba(200,255,220,0.06)');g.addColorStop(1,'rgba(200,255,220,0)');c.fillStyle=g;c.globalAlpha=1;
    for(let i=0;i<3;i++){const x0=W*(0.05+i*0.16)+Math.sin(t*0.15+i)*20;c.beginPath();c.moveTo(x0,0);c.lineTo(x0+50,0);c.lineTo(x0+W*0.45,H);c.lineTo(x0+W*0.3,H);c.closePath();c.fill();}
    for(let i=0;i<3;i++){const y=H*(0.55+i*0.15),x=((t*(8+i*5)+i*400)%(W+800))-400;c.globalAlpha=0.08;c.drawImage(glow('#b8d8d0'),x-300,y-50,900,100);}
    c.globalCompositeOperation='source-over';
    for(let l=0;l<2;l++){const tr=S.scn.trees[l],base=H*(l?1.01:0.98),col=l?'#020604':'#06110c';c.globalAlpha=(l?0.8:0.5)*(1-0.55*za(0));c.fillStyle=col;c.beginPath();c.moveTo(-10,H);
      for(const q of tr){const x=q.x*W+px*(l?2:1),h=q.h*H*(z===3?1.25:1);c.lineTo(x-q.w*W*0.5,base-h*0.35);c.lineTo(x,base-h);c.lineTo(x+q.w*W*0.5,base-h*0.35);}c.lineTo(W+10,H);c.closePath();c.fill();}
    if(z>=2){c.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const x=W*(0.1+i*0.16);dg(z===3?'#ffe9a8':'#c8a8ff',x,H*0.84,14,0.25+0.15*Math.sin(t*2+i));}}}
  else if(id==='sky'){c.globalCompositeOperation='lighter';const wc=wxA('clear'),ws=wxA('storm'),wa=wxA('aurora');stars(c,90,0.7*(1+0.5*wc)*(1-0.6*ws));
    if(wa>0.01)drawAurora(c,t,wa);
    const ccx=run.wx?run.wx.cx:t;for(const q of S.scn.clouds){const qx=((q.x-ccx*q.v)%1.6+1.6)%1.6-0.6;c.globalAlpha=(0.08+0.07*ws)*(1-0.6*wc);c.drawImage(glow(ws>0.5?'#8090c0':'#b8c8f0'),qx*W,q.y*H-60,q.w*W*2,140);}
c.globalCompositeOperation='source-over';}
  else if(id==='moon'){c.globalCompositeOperation='lighter';stars(c,120,0.8);const ex=W*0.82,ey=H*0.16,er=Math.min(W,H)*0.07,ea=(1-za(2))*(1-za(3));dg('#7fb8ff',ex,ey,er*3,0.25*ea);
    c.globalCompositeOperation='source-over';c.globalAlpha=ea;const g=c.createRadialGradient(ex-er*0.3,ey-er*0.3,er*0.1,ex,ey,er);g.addColorStop(0,'#3a7ab8');g.addColorStop(1,'#0c2240');c.fillStyle=g;c.beginPath();c.arc(ex,ey,er,0,TAU);c.fill();
    c.fillStyle='rgba(60,140,90,0.5)';c.beginPath();c.ellipse(ex-er*0.2,ey+er*0.1,er*0.35,er*0.22,0.6,0,TAU);c.fill();c.fillStyle='rgba(0,0,0,0.55)';c.beginPath();c.arc(ex,ey,er,-Math.PI/2+0.4,Math.PI/2+0.4);c.closePath();c.fill();c.globalAlpha=1;
    c.globalAlpha=0.85;c.fillStyle='#090a10';c.beginPath();c.moveTo(-10,H);c.lineTo(-10,H*0.9);for(let x=0;x<=W+20;x+=40)c.lineTo(x,H*0.9+Math.sin(x*0.01)*12+Math.sin(x*0.033)*5);c.lineTo(W+10,H);c.closePath();c.fill();
    c.strokeStyle='#5a6078';c.lineWidth=1;for(const q of S.scn.craters){c.globalAlpha=0.35;c.beginPath();c.ellipse(q.x*W+px,q.y*H,q.r*W,q.r*W*0.25,0,0,TAU);c.stroke();}}
  else if(id==='space'){c.globalCompositeOperation='lighter';stars(c,140,0.9);const nc=z===2?['#ff7ad0','#ffb070','#a070ff']:z===3?['#3a2a6a','#1a2a5a','#2a1a3a']:['#9a5aff','#3ab8d0','#ff5ab8'];
    for(let i=0;i<3;i++){const x=W*(0.2+i*0.3)+Math.sin(t*0.05+i*2)*60,y=H*(0.3+0.2*Math.sin(i*1.9));c.globalAlpha=0.09;c.drawImage(glow(nc[i]),x-W*0.35,y-H*0.3,W*0.7,H*0.6);}
    const gx=W*0.75,gy=H*0.3,gr=Math.min(W,H)*0.12;for(let k=0;k<60;k++){const arm=k%2,d=(k/60),an=t*0.03+d*6+arm*Math.PI;dg(k%5?'#cfd8ff':'#ffe0b8',gx+Math.cos(an)*gr*d,gy+Math.sin(an)*gr*d*0.45,2.5,0.35*(1-d*0.6));}dg('#fff3e0',gx,gy,gr*0.35,0.4);
    c.globalCompositeOperation='source-over';}
}

/* 오로라 커튼: 세로 빛줄기 스프라이트를 늘여 그림 */
let AUR_S=null;
function aurSpr(){if(AUR_S)return AUR_S;const s=document.createElement('canvas');s.width=4;s.height=256;const g=s.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);
  gr.addColorStop(0,'rgba(150,90,255,0)');gr.addColorStop(0.3,'rgba(150,100,255,0.28)');gr.addColorStop(0.62,'rgba(70,220,200,0.62)');gr.addColorStop(0.88,'rgba(130,255,190,1)');gr.addColorStop(0.95,'rgba(200,255,220,0.9)');gr.addColorStop(1,'rgba(140,255,200,0)');
  g.fillStyle=gr;g.fillRect(0,0,4,256);return AUR_S=s;}
function drawAurora(c,t,wa){const sp=aurSpr(),st=5;c.globalCompositeOperation='lighter';
  for(let k=0;k<2;k++){const by=H*(0.3+0.08*k),hh=H*(0.2-0.04*k),ph=k*2.3;
    for(let x=-30;x<=W+30;x+=st){const y=by+Math.sin(x*0.0042+t*0.23+ph)*H*0.06+Math.sin(x*0.011-t*0.31+ph)*H*0.022,
      h=hh*(0.7+0.3*Math.sin(x*0.007+t*0.17+ph*1.3)),
      m=0.5+0.5*Math.sin(x*0.083+t*1.1+ph)*Math.sin(x*0.021-t*0.6),f=0.45+0.55*(0.5+0.5*Math.sin(x*0.0031+t*0.13+ph*2));
      c.globalAlpha=(0.1+0.16*m)*f*wa*(k?0.7:1);c.drawImage(sp,x,y-h,st+1,h*1.04);}}
  c.globalAlpha=1;}
