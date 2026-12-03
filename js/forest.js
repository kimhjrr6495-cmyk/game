'use strict';
/* ABYSS LANTERN — 숲 묶음: 패시브 · 시너지 · 유물 · 저주 · 정령 구출 · 원소 조화
   수치는 CONFIG.FOREST. 다른 파일에서는 훅 함수(forestHurt · forestDmg · forestKill · forestPulseMul …)만 부른다. */

/* ================= 원소 조화 ================= */
/* 같은 원소의 스킬 + 패시브 개수가 2 · 4 · 6에 닿으면 단계가 오른다 */
const HARM={
  deep:['펄스 반경 +8%','표식된 적과 보스 약점에 주는 피해 +25%','처치 시 10% 확률로 심해 거품이 터진다 (반경 70)'],
  forest:['등불 초당 +0.3','씨앗·도깨비불 피해 +30%','묶임 시간 +50% · 처치 시 2% 확률로 생명의 꽃']
};
const HARM_AT=[2,4,6];
function elCount(el){let n=0;for(const s of run.skills)if(SKILLS[s.id].el===el)n++;for(const d of TECHS)if(d.el===el&&tl(d.id)>0)n++;return n>=1?n+spaceElAdd(el):n;}
function harmTier(el){return run&&run.harm&&run.harm[el]||0;}
function updHarmony(){for(const el in HARM){const n=elCount(el);let t=0;for(let i=0;i<3;i++)if(n>=harmAt(i))t=i+1;const was=run.harm[el]||0;run.harm[el]=t;
    if(t>was&&!run.title){const col=ELEMENTS[el].col;sfx('syn');for(let i=0;i<t+1;i++)ring(S.mx,S.my,12,90+i*40,0.55,i%2?COL.white:col,2,{a:1,delay:i*0.07});}}}

/* ================= 정령 ================= */
const SPIRITS={
  green:{name:'초록 정령',col:'#8dff8a',desc:'5초마다 등불 +2'},
  red:{name:'붉은 정령',col:'#ff8a6b',desc:'0.8초마다 가까운 적에게 불씨 (2P)'},
  yellow:{name:'노란 정령',col:'#ffe07a',desc:'경험치 +15%'},
  white:{name:'하얀 정령',col:'#f4f8ff',desc:'스킬 쿨타임 −10%'}
};
function spiritMul(k){const s=run&&run.spirits&&run.spirits.find(p=>p.k===k);return s?(s.lv>=2?CONFIG.FOREST.spiritLv2:1):0;}
function spawnCage(){const F=CONFIG.FOREST,D=CONFIG.DEVOURER,z=Z(),hp=Math.max(D.floor*z.hp,stDps()*D.focus)*F.spiritHp;
  const c=mk('cage',rnd(140,Math.max(141,W-140)),rnd(140,Math.max(141,H-160)),{ev:true,fade:0.8,tm:F.spiritLife,tm0:F.spiritLife,hp:hp,sk:pick(Object.keys(SPIRITS))});if(!c)return;
  run.cages.push(c);entrance(c.x,c.y,SPIRITS[c.sk].col,{r:30,rings:3,n:18,shake:0.08});sfx('buff');}
function cageKilled(c){const F=CONFIG.FOREST,k=c.sk,S0=SPIRITS[k];shake(0.3);flash(0.1);sfx('chord');run.hitstop=Math.max(run.hitstop,0.05);
  for(let i=0;i<4;i++)ring(c.x,c.y,c.r,90+i*30,0.55,i%2?COL.white:S0.col,1.8,{a:0.9,delay:i*0.05});burst(c.x,c.y,'#c8a878',14,180,0.5,2,200);burst(c.x,c.y,S0.col,20,220,0.6,2.2,-40);
  const have=run.spirits.find(p=>p.k===k);
  if(have&&have.lv<2){have.lv=2;have.up=1;}
  else if(!have&&run.spirits.length<F.spiritMax)run.spirits.push({k:k,lv:1,x:c.x,y:c.y,t:0,cd:0,ph:rnd(TAU),up:1});
  else{const lo=run.spirits.filter(p=>p.lv<2);if(lo.length){const p=pick(lo);p.lv=2;p.up=1;}else rewardMotes(c.x,c.y,Z().lum*CONFIG.DEVOURER.lum*lumMul(),S0.col);}}
function cageEscape(c){c.dead=true;burst(c.x,c.y,'#8a6a4a',10,90,0.5,2,120);ring(c.x,c.y,c.r,c.r*2,0.4,SPIRITS[c.sk].col,1.2,{a:0.5});}
function updSpirits(dt){const F=CONFIG.FOREST,sp=run.spirits,n=sp.length;
  for(let i=0;i<n;i++){const p=sp[i],m=p.lv>=2?F.spiritLv2:1,a=run.clock*1.1+i*TAU/n,tx=S.mx+Math.cos(a)*48,ty=S.my+Math.sin(a)*48*0.7-8,k=Math.min(1,dt*5);
    p.x+=(tx-p.x)*k;p.y+=(ty-p.y)*k;p.t+=dt;if(p.up>0)p.up-=dt;p.cd-=dt;
    if(p.k==='green'&&p.cd<=0){p.cd=F.greenT;run.lantern=Math.min(run.lanternMax,run.lantern+F.greenHeal*m);ring(p.x,p.y,4,26,0.4,SPIRITS.green.col,1.4,{a:0.8});}
    if(p.k==='red'&&p.cd<=0){const t=findTarget(p.x,p.y,'near',420,null);if(t){p.cd=F.redT;run.rays.push({w:1.6,glow:true,x1:p.x,y1:p.y,x2:t.x,y2:t.y,t:0.18,max:0.18,col:SPIRITS.red.col,dead:false});damage(t,F.redDmg*m*calcP(),'spirit',null);sparks(t.x,t.y,'#ffb08a',3,100,0.2,1.4);}else p.cd=0.2;}}}
function drawSpirits(c){const t=run.clock;c.globalCompositeOperation='lighter';
  for(const p of run.spirits){const S0=SPIRITS[p.k],bob=Math.sin(t*3+p.ph)*2,y=p.y+bob,big=p.lv>=2?1.3:1;
    dg(S0.col,p.x,y,18*big,0.5);c.globalAlpha=0.9;c.fillStyle=S0.col;c.beginPath();c.ellipse(p.x,y,4*big,5*big,0,0,TAU);c.fill();
    for(const s of[-1,1]){c.globalAlpha=0.45+0.2*Math.sin(t*16+p.ph);c.beginPath();c.ellipse(p.x+s*5*big,y-2,4.5*big,2*big,s*0.5+Math.sin(t*16+p.ph)*0.3*s,0,TAU);c.fill();}
    c.globalAlpha=1;c.fillStyle='#ffffff';c.beginPath();c.arc(p.x,y-1,1.6,0,TAU);c.fill();
    if(p.lv>=2){c.globalAlpha=0.5;c.strokeStyle=S0.col;c.lineWidth=1;c.beginPath();c.arc(p.x,y,9,t*2,t*2+TAU*0.6);c.stroke();}
    if(p.up>0)dg(COL.white,p.x,y,30*p.up,p.up);}}
/* 새장: 덩굴로 엮은 나무 새장 안에 정령이 갇혀 있다 */
function drawCage(c,o,R,col,a,fl){const S0=SPIRITS[o.sk]||SPIRITS.green,t=o.age,x=o.x,y=o.y,h=R*1.25,w=R*0.95;
  c.globalCompositeOperation='lighter';dg(S0.col,x,y,R*2.2,a*(0.35+0.15*Math.sin(t*3)));
  const fx=x+Math.sin(t*2.3)*R*0.25,fy=y+Math.cos(t*1.7)*R*0.15;c.globalAlpha=a;c.fillStyle=S0.col;c.beginPath();c.arc(fx,fy,R*0.2,0,TAU);c.fill();dg(S0.col,fx,fy,R*0.7,a*0.8);
  c.fillStyle='#ffffff';c.beginPath();c.arc(fx,fy,R*0.08,0,TAU);c.fill();
  c.globalCompositeOperation='source-over';const wood=fl?'#ffffff':'#5a3e26',hi=fl?'#ffffff':'#a07a4e';
  c.globalAlpha=a*0.6;c.fillStyle='#000';c.beginPath();c.ellipse(x,y+h*0.95,w*1.1,R*0.18,0,0,TAU);c.fill();
  c.globalAlpha=a;c.strokeStyle=wood;c.lineWidth=3;c.beginPath();c.ellipse(x,y+h*0.8,w,R*0.22,0,0,TAU);c.stroke();
  c.lineWidth=2.4;c.beginPath();for(let k=0;k<7;k++){const u=-1+2*k/6,bx=x+u*w,tx=x+u*w*0.35;c.moveTo(bx,y+h*0.8+Math.sqrt(1-u*u)*R*0.22*(k%2?1:-1)*0.6);c.quadraticCurveTo(x+u*w*1.05,y-h*0.2,tx,y-h*0.85);}c.stroke();
  c.strokeStyle=hi;c.lineWidth=1;c.globalAlpha=a*0.6;c.stroke();
  c.globalAlpha=a;c.strokeStyle=wood;c.lineWidth=3;c.beginPath();c.ellipse(x,y-h*0.85,w*0.38,R*0.1,0,0,TAU);c.stroke();c.beginPath();c.moveTo(x,y-h*0.95);c.lineTo(x,y-h*1.25);c.stroke();
  c.lineWidth=2;c.beginPath();c.arc(x,y-h*1.35,R*0.12,0,TAU);c.stroke();
  c.strokeStyle=fl?'#ffffff':'#3f8a4a';c.lineWidth=1.6;c.beginPath();for(let k=0;k<=24;k++){const u=k/24,an=u*TAU*1.5+0.4,yy=y+h*0.7-u*h*1.45,rr=w*(1-u*0.6)*1.02;if(k)c.lineTo(x+Math.cos(an)*rr,yy+Math.sin(an)*R*0.08);else c.moveTo(x+Math.cos(an)*rr,yy);}c.stroke();
  c.fillStyle=fl?'#ffffff':'#6fcf6a';for(let k=0;k<5;k++){const u=(k+0.5)/5,an=u*TAU*1.5+0.4,yy=y+h*0.7-u*h*1.45,rr=w*(1-u*0.6)*1.02;if(Math.cos(an)<-0.2)continue;c.beginPath();c.ellipse(x+Math.cos(an)*rr,yy,3.6,1.8,an,0,TAU);c.fill();}
  const fr=clamp(o.tm/(o.tm0||CONFIG.FOREST.spiritLife),0,1);c.globalCompositeOperation='lighter';c.strokeStyle=S0.col;c.lineWidth=1.5;c.globalAlpha=a*(o.tm<3&&Math.floor(run.clock*10)%2?0.3:0.7);
  c.beginPath();c.arc(x,y,R*1.75,-Math.PI/2,-Math.PI/2+TAU*fr);c.stroke();c.globalCompositeOperation='source-over';}

/* ================= 패시브 · 유물 · 저주 ================= */
function forestStill(){return run.stillT>=CONFIG.FOREST.stillT;}
function forestPulseMul(){const l=tl('rooted');return l&&forestStill()?1+CONFIG.FOREST.rootPulse*l:1;}
function forestPulseR(){return harmTier('deep')>=1?CONFIG.FOREST.deepR:1;}
function forestP(){const F=CONFIG.FOREST;return(run.curses.briar?F.briarDmg:1)*(1+F.huntStack*(run.huntN||0));}
function forestLum(){const m=spiritMul('yellow');return 1+CONFIG.FOREST.yellowLum*m;}
function forestCd(){const m=spiritMul('white');return 1-CONFIG.FOREST.whiteCd*m;}
/* 받는 피해: 감투(빗나감) → 고목(감소) → 가시 갑옷(반격). 0 이하를 돌려주면 피해 없음 */
function forestHurt(n){const F=CONFIG.FOREST;
  if(run.relics.hat&&Math.random()<F.hatMiss){ring(S.mx,S.my,14,46,0.35,'#c9b8ff',1.6,{a:0.9,dash:[3,4]});sfx('hover');return 0;}
  const still=forestStill();if(run.syn.bark&&still)n*=F.barkDmg;
  const l=tl('thorn');if(l&&run.thornCd<=0){run.thornCd=0.3;const r=F.thornR*(run.syn.bark&&still?F.barkR:1),x=S.mx,y=S.my;
    ring(x,y,10,r,0.3,'#d6e88a',2.4,{a:1});for(let k=0;k<12;k++){const an=k*TAU/12;part(x+Math.cos(an)*14,y+Math.sin(an)*14,Math.cos(an)*r*3,Math.sin(an)*r*3,0.22,'#e8ffb0',2,3,0);}
    aoe(x,y,r,F.thornMul*l*calcP(),'thorn',null);}
  return n;}
function forestDmg(c,tgt){const F=CONFIG.FOREST;let m=1;
  if(tgt.root>0&&run.vineEvo>=1)m*=1.25;
  const h=tl('hunt');if(h&&(tgt.sp===1||tgt.sp===2||tgt.sp===4||tgt.sp===5))m*=1+F.huntMul*h;
  if(run.harm.deep>=2&&(tgt.snr>0||c.isLure))m*=F.deepMark;
  return m;}
function dropFlower(x,y){if(run.lflowers.length>=CONFIG.FOREST.bloomMax)return;run.lflowers.push({x:x,y:y,t:0,ph:rnd(TAU),dead:false});}
function forestKill(c,src){const F=CONFIG.FOREST;
  forestSkillKill(c,src);
  const bl=tl('bloom');let ch=bl?F.bloomCh*bl:0;if(harmTier('forest')>=3)ch+=F.forestFlower;if(ch>0&&Math.random()<ch)dropFlower(c.x,c.y);
  if(tl('hunt')&&(c.sp===1||c.sp===2||c.sp===4||c.sp===5)){run.huntS.push(run.clock+F.huntT);if(run.huntS.length>F.huntMax)run.huntS.shift();ring(S.mx,S.my,10,60,0.4,'#ffd27a',1.6,{a:0.9});}
  if(run.curses.briar&&++run.briarK%F.briarN===0&&run.dying<0){run.lantern-=F.briarCost;run.hurtFx=0.5;ring(S.mx,S.my,30,8,0.35,'#ff6b8a',1.6,{a:0.9});checkLantern();}
  if(harmTier('deep')>=3&&src!=='bubble'&&Math.random()<F.deepBubble){const x=c.x,y=c.y;schedule(0.1,()=>{ring(x,y,6,F.deepBubbleR,0.35,'#4fe8d4',1.6,{a:0.8});burst(x,y,'#bff6ff',8,140,0.4,2,-60);aoe(x,y,F.deepBubbleR,1.5*calcP(),'bubble',null);});}
  if(c.sp===5)cageKilled(c);}
function updForest(dt){const F=CONFIG.FOREST;
  updHarmony();
  const d=Math.hypot(S.mx-run.ax,S.my-run.ay);if(d>F.stillMove){run.ax=S.mx;run.ay=S.my;run.stillT=0;}else run.stillT+=dt;
  if(run.thornCd>0)run.thornCd-=dt;
  const still=forestStill(),rl=tl('rooted');
  if(rl&&still){run.lantern=Math.min(run.lanternMax,run.lantern+F.rootHeal*rl*dt);if(Math.random()<dt*3*S.pmul){const an=rnd(TAU);part(S.mx+Math.cos(an)*22,S.my+Math.sin(an)*22+10,0,rnd(-30,-10),0.6,'#a8e07a',1.6,1,0);}}
  if(harmTier('forest')>=1)run.lantern=Math.min(run.lanternMax,run.lantern+F.forestHeal*dt);
  const hs=run.huntS;while(hs.length&&hs[0]<=run.clock)hs.shift();run.huntN=hs.length;
  const fl=run.lflowers;for(let i=0;i<fl.length;i++){const f=fl[i];f.t+=dt;if(f.t>=F.bloomLife){f.dead=true;burst(f.x,f.y,'#ffb8d8',4,40,0.4,1.4,40);continue;}
    if(run.syn.grove&&f.t>0.4){const dx=S.mx-f.x,dy=S.my-f.y,l=Math.hypot(dx,dy)||1,sp=Math.min(240,60+f.t*80);f.x+=dx/l*sp*dt;f.y+=dy/l*sp*dt;}
    if(f.t>0.3&&Math.hypot(S.mx-f.x,S.my-f.y)<30){f.dead=true;run.lantern=Math.min(run.lanternMax,run.lantern+F.bloomHeal);ring(f.x,f.y,4,40,0.4,'#ffb8d8',1.8,{a:1});burst(f.x,f.y,'#ffd8ea',10,120,0.45,1.8);sfx('mote',12);}}
  if(run.cages.length){for(const c of run.cages){if(c.dead)continue;c.tm-=dt;if(c.tm<=0)cageEscape(c);}run.cages=run.cages.filter(c=>!c.dead);}
  updSpirits(dt);}
/* 지상 맵에서만: 정령 새장 · 사냥꾼의 뿔피리는 timeline에서 직접 곱한다 */
function forestTimeline(t){const F=CONFIG.FOREST;if(MAP().id!=='surface'||run.boss)return;
  if(t>=run.cageT){run.cageT=t+rnd(F.spiritGap[0],F.spiritGap[1]);spawnCage();}}
function drawForest(c){const t=run.clock;c.globalCompositeOperation='lighter';
  for(const f of run.lflowers){const fi=Math.min(1,f.t/0.3),fo=f.t>CONFIG.FOREST.bloomLife-1.5?(Math.floor(f.t*8)%2?0.4:1):1,a=fi*fo,R=7*(0.6+0.4*fi);
    dg('#ff9ccc',f.x,f.y,22,0.45*a);for(let k=0;k<5;k++){const an=k*TAU/5+f.ph+t*0.6;c.globalAlpha=0.85*a;c.fillStyle=k%2?'#ffc8e0':'#ffe0ee';c.beginPath();c.ellipse(f.x+Math.cos(an)*R*0.6,f.y+Math.sin(an)*R*0.6,R*0.6,R*0.32,an,0,TAU);c.fill();}
    c.fillStyle='#fff4c8';c.globalAlpha=a;c.beginPath();c.arc(f.x,f.y,2.2,0,TAU);c.fill();}
  if(tl('rooted')&&forestStill()&&!run.title){const k=Math.min(1,(run.stillT-CONFIG.FOREST.stillT)*3);c.globalCompositeOperation='source-over';c.strokeStyle='#3f7a3a';c.lineWidth=1.6;c.globalAlpha=0.55*k;c.beginPath();
    for(let i=0;i<6;i++){const an=i*TAU/6+0.3,L=18+10*k;c.moveTo(S.mx+Math.cos(an)*10,S.my+Math.sin(an)*10);c.quadraticCurveTo(S.mx+Math.cos(an+0.4)*L*0.7,S.my+Math.sin(an+0.4)*L*0.7,S.mx+Math.cos(an+0.2)*L,S.my+Math.sin(an+0.2)*L);}c.stroke();c.globalCompositeOperation='lighter';}
  drawSpirits(c);c.globalCompositeOperation='lighter';c.globalAlpha=1;}

/* ================= HUD · 일시정지 ================= */
function harmHud(){let h='';for(const el in HARM){const t=harmTier(el);if(!t)continue;const E=ELEMENTS[el];h+='<span class="hm" style="--ec:'+E.col+'">'+E.name+' 조화 '+'●'.repeat(t)+'○'.repeat(3-t)+'</span>';}
  for(const p of run.spirits){const S0=SPIRITS[p.k];h+='<span class="hm sp" style="--ec:'+S0.col+'">'+S0.name+(p.lv>=2?' II':'')+'</span>';}return h+moonHud();}
function harmPause(){let h='';for(const el in HARM){const n=elCount(el);if(!n)continue;const E=ELEMENTS[el],t=harmTier(el);
    h+=HARM[el].map((d,i)=>'<div class="row'+(i<t?'':' off')+'"><span>'+elDot(el)+E.name+' '+harmAt(i)+'개</span><b>'+d+'</b></div>').join('');}
  if(run.spirits.length)h+=run.spirits.map(p=>{const S0=SPIRITS[p.k];return'<div class="row"><span><i class="eld" style="--ec:'+S0.col+'"></i>'+S0.name+(p.lv>=2?' II':'')+'</span><b>'+S0.desc+(p.lv>=2?' (×1.6)':'')+'</b></div>';}).join('');
  return h?'<h3>원소 조화 HARMONY</h3>'+h:'';}
