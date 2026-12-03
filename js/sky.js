'use strict';
/* ABYSS LANTERN — 하늘 묶음: 원소 조화 · 패시브 · 시너지 · 유물 · 저주 · 날씨 · 봉인/건너뛰기/서고
   수치는 CONFIG.SKY. 다른 파일에서는 훅 함수(skyHurt · skyDmg · skyKill · skyCd · skyMobSpd · beamDmg …)만 부른다. */
HARM.sky=['스킬 쿨타임 −8%','띄우거나 멈춘 몬스터(회오리·기절·서리 결정)에게 주는 피해 +30%','스킬을 쓸 때마다 커서에서 무지개 광선 3줄기 (각 3P)'];

/* ================= 날씨 (하늘 맵 전용) ================= */
const WEATHER={
  clear:{name:'맑음',en:'CLEAR',col:'#cfe4ff',desc:'경험치 +10%'},
  gale:{name:'강풍',en:'GALE',col:'#bfe8ff',desc:'바람을 타는 몬스터 이동 +25% · 거스르는 몬스터 −25% · 회오리 크기 +30% · 깃털·불씨 사거리 +30%'},
  storm:{name:'뇌우',en:'THUNDERSTORM',col:'#9fd8ff',desc:'6초마다 몬스터 3마리에 자연 낙뢰 (펄스 ×3) · 번개 스킬·패시브 피해 +30%'},
  fog:{name:'안개',en:'FOG',col:'#a8b4c8',desc:'먼 곳이 흐려진다 · 몬스터 이동 −15% · 경험치 +20%'},
  aurora:{name:'오로라',en:'AURORA',col:'#9fffd0',desc:'스킬 쿨타임 −20% · 빛줄기 피해 +20% · 프리즘 해파리 2배'}
};
function skyMap(){return run&&!run.title&&MAP().id==='sky';}
/* 게임 효과는 지금 날씨만, 그림·소리는 바뀌는 중의 섞임까지 */
function wxOn(k){return skyMap()&&run.wx.cur===k;}
function wxA(k){if(!run||!run.wx||MAP().id!=='sky')return 0;if(run.title)return k==='aurora'?1:0;const w=run.wx;return(w.cur===k?1-w.bl:0)+(w.nxt===k?w.bl:0);}
function wxPick(not){const Wt=CONFIG.SKY.wxW;let s=0;for(const k in Wt)if(k!==not)s+=Wt[k];let r=Math.random()*s;for(const k in Wt){if(k===not)continue;r-=Wt[k];if(r<=0)return k;}return'clear';}
function wxTick(dt){const w=run.wx;if(!w)return;w.cx+=dt*(1+4*wxA('gale'));if(!skyMap()){wxAudio();return;}const X=CONFIG.SKY;
  if(w.bk!==run.bossKills){w.bk=run.bossKills;if(w.cur!=='clear'){w.nxt='clear';w.t=X.wxWarn;}else{w.nxt=null;w.t=X.wxT;}}
  const lock=run.boss&&!run.boss.dead;
  if(lock){if(w.nxt&&w.nxt!=='clear'){w.nxt=null;w.bl=0;w.t=X.wxT;}}
  else{w.t-=dt;if(w.t<=X.wxWarn&&!w.nxt){w.nxt=wxPick(w.cur);if(w.nxt==='gale')w.wind=rnd(TAU);}
    w.bl=w.nxt?clamp(1-w.t/X.wxWarn,0,1):0;
    if(w.t<=0&&w.nxt){w.cur=w.nxt;w.nxt=null;w.bl=0;w.t=X.wxT;w.bolt=X.stormT*0.5;}}
  if(w.cur==='storm'&&!run.ended&&run.dying<0){w.bolt-=dt;if(w.bolt<=0){w.bolt=X.stormT;const pool=run.creatures.filter(c=>!c.dead&&onScreen(c));
      for(let k=0;k<X.stormN&&pool.length;k++){const c=pool.splice(Math.floor(Math.random()*pool.length),1)[0];
        schedule(k*0.12,()=>{if(c.dead)return;skyBolt(c.x+rnd(-70,70),-10,c.x,c.y,1.15,'#e8f0ff');skyImpact(c.x,c.y,24,'#cfe4ff');damage(c,calcP()*X.stormMul,'weather',null);sfx('zap');});}
      if(pool.length||run.creatures.length){flash(0.05);rumble(0.12);}}}
  wxAudio();}
/* 바람: 같은 방향으로 움직이면 빨라지고 거스르면 느려진다 */
function skyMobSpd(c){const X=CONFIG.SKY;let m=run.curses.tempest?X.tempSpd:1;if(!skyMap()||c.isBoss)return m;const w=run.wx.cur;
  if(w==='fog')m*=X.fogSpd;else if(w==='gale'){const sp=Math.hypot(c.vx,c.vy);if(sp>0.01)m*=1+X.galeSpd*((c.vx*Math.cos(run.wx.wind)+c.vy*Math.sin(run.wx.wind))/sp);}return m;}
function skyTornMul(){return wxOn('gale')?CONFIG.SKY.galeSize:1;}
function skyRange(){return wxOn('gale')?CONFIG.SKY.galeSize:1;}
function skyElec(){return wxOn('storm')?CONFIG.SKY.stormElec:1;}
function skyBeam(){return wxOn('aurora')?CONFIG.SKY.auroraBeam:1;}
function skyPrismMul(){return wxOn('aurora')?CONFIG.SKY.auroraPrism:1;}
function skyLum(){const X=CONFIG.SKY;return wxOn('clear')?X.clearLum:wxOn('fog')?X.fogLum:1;}
function skyCd(){const X=CONFIG.SKY;return(harmTier('sky')>=1?X.skyCd:1)*(run.curses.tempest?X.tempCd:1)*(wxOn('aurora')?X.auroraCd:1);}

/* ---- 날씨 소리: 비 · 바람 (음악 버스 안에서), 안개는 전체를 먹먹하게, 먼 천둥 ---- */
function wxNoise(){const c=AU.ctx;if(AU.noise)return AU.noise;const n=Math.floor(c.sampleRate*2),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;AU.noise=b;return b;}
function wxAudio(){const c=AU.ctx;if(!c||!MUS.bus||c.state!=='running')return;
  if(!AU.wx){try{const nb=wxNoise(),mk=()=>{const s=c.createBufferSource();s.buffer=nb;s.loop=true;s.start();return s;};
      const rain=c.createGain(),wind=c.createGain();rain.gain.value=0;wind.gain.value=0;
      const s1=mk(),hp=c.createBiquadFilter(),lp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=1300;lp.type='lowpass';lp.frequency.value=6500;s1.connect(hp);hp.connect(lp);lp.connect(rain);rain.connect(MUS.bus);
      const s2=mk(),bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=480;bp.Q.value=0.9;const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=0.17;lg.gain.value=260;lfo.connect(lg);lg.connect(bp.frequency);lfo.start();
      s2.connect(bp);bp.connect(wind);wind.connect(MUS.bus);AU.wx={rain:rain,wind:wind,r:0,w:0,f:1};}catch(e){AU.wx={dead:true};}}
  const A=AU.wx;if(A.dead)return;const live=S.state==='PLAYING'||S.state==='PAUSE'||S.state==='CARD'||S.state==='SKILL_PICK',on=live&&skyMap();
  const r=on?0.16*wxA('storm'):0,w=on?0.2*wxA('gale')+0.06*wxA('storm')+0.04*wxA('fog'):0,f=on?1-0.72*wxA('fog'):1,now=c.currentTime;
  if(Math.abs(r-A.r)>0.004){A.r=r;A.rain.gain.setTargetAtTime(r,now,0.6);}
  if(Math.abs(w-A.w)>0.004){A.w=w;A.wind.gain.setTargetAtTime(w,now,0.6);}
  if(Math.abs(f-A.f)>0.02){A.f=f;AU.fogK=f;if(!AU.low)AU.lp.frequency.setTargetAtTime(CONFIG.AUDIO.lp*f,now,0.5);}}
function rumble(v){const c=AU.ctx;if(!c||!MUS.bus||c.state!=='running'||meta.mute)return;try{const s=c.createBufferSource();s.buffer=wxNoise();const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=150;const g=c.createGain(),t0=c.currentTime+rnd(0.25,0.9);
  g.gain.setValueAtTime(0.0001,t0);g.gain.linearRampToValueAtTime(v,t0+0.2);g.gain.exponentialRampToValueAtTime(0.0001,t0+2.8);s.connect(f);f.connect(g);g.connect(MUS.bus);s.start(t0,rnd(0,1));s.stop(t0+2.9);}catch(e){}}

/* ================= 패시브 · 시너지 ================= */
function tailOn(){return tl('tail')>0&&run.tailT>0;}
function skyPulseInt(){return tailOn()?1-CONFIG.SKY.tailPulse*tl('tail'):1;}
function skyCdRate(){return tailOn()?1+CONFIG.SKY.tailCd*tl('tail'):1;}
/* 정전기: 클릭 펄스가 맞힐 때마다 (doAoe에서) */
function skyClickHit(c){const l=tl('static');if(!l||run.title)return;const X=CONFIG.SKY;run.stc+=run.syn.rush&&tailOn()?2:1;
  if(run.stc>=X.staticN[l-1]){run.stc-=X.staticN[l-1];staticRelease(X.staticK[l-1]);}}
function staticRelease(n){const X=CONFIG.SKY,x=S.mx,y=S.my,ex=new Set();let k=0;
  for(let i=0;i<n;i++){const t=findTarget(x,y,'near',X.staticR,ex);if(!t)break;ex.add(t);k++;const tx=t.x,ty=t.y;
    schedule(i*0.04,()=>{skyBolt(x,y,tx,ty,0.6,'#9fd8ff');sparks(tx,ty,'#e8f8ff',3,160,0.22,1.2);if(!t.dead)damage(t,X.staticDmg*calcP()*skyElec(),'static',null);});}
  if(k){sfx('zap');ring(x,y,6,46,0.3,'#9fd8ff',1.8,{a:1});glowFx(x,y,40,'#9fd8ff',0.3,0.8);}}
/* 깃털 · 무지개 광선: 스킬을 쓸 때마다 (castSkill에서) */
function skyOnCast(s){const X=CONFIG.SKY,l=tl('feather'),x=S.mx,y=S.my;
  if(l){const wings=!!run.syn.wings,n=Math.round(X.featherN[l-1]*(wings?X.wingsMul:1)),a0=rnd(TAU);
    for(let i=0;i<n;i++){const a=a0+i*TAU/n+rnd(-0.12,0.12),sp=X.featherSpd*rnd(0.85,1.1);mkFeather(x,y,a,sp,wings,false);}
    sfx('hover');burst(x,y,'#ffffff',6,120,0.4,1.6);}
  if(harmTier('sky')>=3){const ex=new Set(),dirs=[];for(let i=0;i<X.skyRays;i++){const t=findTarget(x,y,'near',800,ex);if(t){ex.add(t);dirs.push(Math.atan2(t.y-y,t.x-x));}else dirs.push(rnd(TAU));}
    dirs.forEach((a,i)=>schedule(i*0.05,()=>skyRay(x,y,a,700,X.skyRayDmg*calcP(),'skyray',1)));sfx('prism');}}
function mkFeather(x,y,a,sp,rb,child){if(run.feathers.length>=90)return;run.feathers.push({x:x,y:y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:0,life:CONFIG.SKY.featherLife*skyRange()*(child?0.7:1),hit:new Set(),rb:rb,child:child,forked:false,hue:Math.floor(rnd(12)),ph:rnd(TAU),dead:false});}
function updFeathers(dt){const X=CONFIG.SKY,fs=run.feathers,dmg=X.featherDmg*calcP();
  for(let i=0;i<fs.length;i++){const f=fs[i];f.t+=dt;if(f.t>=f.life){f.dead=true;continue;}const k=Math.exp(-0.9*dt);f.vx*=k;f.vy*=k;f.x+=f.vx*dt;f.y+=f.vy*dt;
    inCircle(f.x,f.y,10,c=>{if(f.hit.has(c)||c.dead)return;f.hit.add(c);damage(c,dmg,'feather',null);if(Math.random()<0.5*S.pmul)burst(c.x,c.y,f.rb?HUES[f.hue%12]:'#ffffff',3,90,0.25,1.4);
      if(f.rb&&!f.child&&!f.forked){f.forked=true;const a=Math.atan2(f.vy,f.vx),sp=Math.hypot(f.vx,f.vy);for(const s of[-1,1])mkFeather(c.x,c.y,a+s*0.6,sp*0.9,true,true);}});
    if(bossUp()&&!f.hit.has(run.boss)){const h=bossHit(f.x,f.y,8);if(h){f.hit.add(run.boss);damage(h===2?run.boss.lure:run.boss,dmg,'feather',null);}}}}
/* 무지개 광선 (원소 조화 · 굴절 공용 그림) */
function skyRay(x,y,a,len,d,src,w){const x2=x+Math.cos(a)*len,y2=y+Math.sin(a)*len;run.srays.push({x1:x,y1:y,x2:x2,y2:y2,t:0,dur:0.4,w:w,dead:false});
  segEach(x,y,x2,y2,10,c=>damage(c,d,src,null));const h=segBoss(x,y,x2,y2,10);if(h)damage(h,d,src,null);}
/* 빛줄기 피해: 오로라 배율 + 굴절 (같은 빛줄기는 0.3초에 한 번) */
function beamDmg(c,d,src,key){const k=damage(c,d*skyBeam(),src,null),l=tl('refract');
  if(l&&key&&!(key.rfAt>run.clock)&&Math.random()<CONFIG.SKY.refrCh[l-1]){key.rfAt=run.clock+CONFIG.SKY.refrCd;const X=CONFIG.SKY,x=c.x,y=c.y,t=findTarget(x,y,'near',X.refrR,new Set([c]));
    if(t&&!t.isBoss){run.srays.push({x1:x,y1:y,x2:t.x,y2:t.y,t:0,dur:0.3,w:0.55,dead:false});damage(t,d*skyBeam()*X.refrMul,'refract',null);sparks(t.x,t.y,HUES[Math.floor(rnd(12))],3,140,0.22,1.2);}}
  return k;}
const BEACON_KEY={},FIRE_KEY={};
/* 폭풍 질주: 순풍 동안 커서가 지나간 길에 번개 자국 */
function updRush(dt){const X=CONFIG.SKY,tr=run.rtrail;
  if(run.syn.rush&&tailOn()){const l=tr[tr.length-1];if(!l||Math.hypot(l.x-S.mx,l.y-S.my)>14)tr.push({x:S.mx,y:S.my,t:run.clock,j:rnd(-5,5)});}
  while(tr.length&&tr[0].t<run.clock-X.rushTrail)tr.shift();
  run.rushT-=dt;if(run.rushT<=0&&tr.length>1){run.rushT=X.rushHit;const d=X.rushDmg*calcP(),hit=new Set();
    for(let i=1;i<tr.length;i++){const a=tr[i-1],b=tr[i];segEach(a.x,a.y,b.x,b.y,8,c=>{if(hit.has(c))return;hit.add(c);damage(c,d,'rush',null);});}}}

/* ================= 유물 ================= */
function skyHurt(n){const X=CONFIG.SKY;if(run.veilT>0)return 0;
  if(run.relics.veil&&run.veilCd<=0){run.veilCd=X.veilCd;run.veilT=X.veilT;sfx('buff');ring(S.mx,S.my,50,20,0.35,'#ffffff',2,{a:0.9});burst(S.mx,S.my,'#e8f0ff',14,120,0.6,2.6,-10);return 0;}
  return n;}
function updBird(dt){const X=CONFIG.SKY;
  if(run.relics.egg&&!run.bird){if(run.eggT>0)run.eggT-=dt;const k=Math.min(1,dt*6);run.egg.x+=(S.mx-30-run.egg.x)*k;run.egg.y+=(S.my-34-run.egg.y)*k;
    if(run.eggT<=0){run.bird={x:run.egg.x,y:run.egg.y,t:0,cd:1.2,fl:0,ph:rnd(TAU)};const x=run.egg.x,y=run.egg.y;shake(0.25);flash(0.12);sfx('chord');sfx('zap');
      for(let i=0;i<3;i++)ring(x,y,6,70+i*30,0.5,i%2?'#ffffff':'#ffe07a',2,{a:1,delay:i*0.06});burst(x,y,'#f4ecd8',12,160,0.6,2.4,260);burst(x,y,'#ffe07a',16,220,0.5,2);}}
  const b=run.bird;if(!b)return;b.t+=dt;if(b.fl>0)b.fl-=dt;
  const tx=S.mx+Math.sin(b.t*0.9+b.ph)*44,ty=S.my-74+Math.sin(b.t*1.7)*8,k=Math.min(1,dt*3);b.x+=(tx-b.x)*k;b.y+=(ty-b.y)*k;
  b.cd-=dt;if(b.cd<=0){let t=bossUp()?run.boss.lure:null;if(!t)t=findTarget(S.mx,S.my,'hp',1200,null);
    if(t){b.cd=X.birdT;b.fl=0.35;skyBolt(b.x,b.y+4,t.x,t.y,1.3,'#ffe07a');skyImpact(t.x,t.y,26,'#ffe07a');damage(t,X.birdDmg*calcP()*skyElec(),'bird',null);sfx('zap');shake(0.06);}else b.cd=0.4;}
  if(Math.random()<0.4*S.pmul)part(b.x+rnd(-14,14),b.y+rnd(-4,6),rnd(-20,20),rnd(10,40),0.4,Math.random()<0.5?'#ffe07a':'#9fd8ff',1.4,2,0,1);}

/* ================= 매 프레임 ================= */
function updSky(dt){const X=CONFIG.SKY;
  if(dt>0){const d=Math.hypot(S.mx-run.tpx,S.my-run.tpy);run.tpx=S.mx;run.tpy=S.my;run.cspd+=(d/dt-run.cspd)*Math.min(1,dt*10);}
  if(run.cspd>=X.tailSpd)run.tailT=0.3;else if(run.tailT>0)run.tailT-=dt;
  if(tailOn()&&Math.random()<0.5*S.pmul){const a=Math.atan2(S.my-run.tpy0,S.mx-run.tpx0)+Math.PI;part(S.mx+rnd(-8,8),S.my+rnd(-8,8),Math.cos(a)*rnd(60,140),Math.sin(a)*rnd(60,140),0.3,'#dff0ff',1.4,3,0,1);}
  run.tpx0=S.mx;run.tpy0=S.my;
  if(run.veilT>0)run.veilT-=dt;if(run.veilCd>0)run.veilCd-=dt;
  updFeathers(dt);updRush(dt);updBird(dt);
  const sr=run.srays;for(let i=0;i<sr.length;i++){const r=sr[i];r.t+=dt;if(r.t>=r.dur)r.dead=true;}}
function skyKill(c,src){if(src==='storm')stormKill(c);}
/* 원소 조화 II: 띄우거나 멈춘 몬스터 */
function skyDmg(c,tgt){return harmTier('sky')>=2&&(tgt.lift||tgt.fallT>0||tgt.stun>0||tgt.cryst>0)?1+0.3:1;}

/* ================= 그림 ================= */
const FEATHER_W=[[0,0],[3,-2.4],[8,-2.8],[13,-1.6],[16,0],[13,1.6],[8,2.8],[3,2.4]];
function drawFeather(c,f,t){const p=f.t/f.life,a=p<0.7?1:1-(p-0.7)/0.3,ang=Math.atan2(f.vy,f.vx)+Math.sin(t*14+f.ph)*0.25,s=f.child?0.8:1,col=f.rb?HUES[(f.hue+Math.floor(t*10))%12]:'#ffffff';
  const ca=Math.cos(ang),sa=Math.sin(ang),X=(u,v)=>f.x+(ca*u-sa*v)*s-ca*8*s,Y=(u,v)=>f.y+(sa*u+ca*v)*s-sa*8*s;
  dg(f.rb?col:'#dfeaff',f.x,f.y,12*s,0.35*a);
  c.fillStyle=col;c.globalAlpha=0.75*a;c.beginPath();FEATHER_W.forEach((q,i)=>{const x=X(q[0],q[1]),y=Y(q[0],q[1]);i?c.lineTo(x,y):c.moveTo(x,y);});c.closePath();c.fill();
  c.strokeStyle='#ffffff';c.lineWidth=0.9;c.globalAlpha=a;c.beginPath();c.moveTo(X(-4,0),Y(-4,0));c.lineTo(X(16,0),Y(16,0));
  for(let k=1;k<4;k++){const u=k*3.8;c.moveTo(X(u,0),Y(u,0));c.lineTo(X(u-2.6,-2.4),Y(u-2.6,-2.4));c.moveTo(X(u,0),Y(u,0));c.lineTo(X(u-2.6,2.4),Y(u-2.6,2.4));}c.stroke();}
function drawSRays(c){const sr=run.srays;if(!sr.length)return;c.lineCap='round';
  for(let i=0;i<sr.length;i++){const r=sr[i],p=r.t/r.dur,a=p<0.15?p/0.15:1-(p-0.15)/0.85,dx=r.x2-r.x1,dy=r.y2-r.y1,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,w=r.w,gw=eOC(Math.min(1,p*5));
    const ex=r.x1+dx*gw,ey=r.y1+dy*gw;for(let k=0;k<6;k++){const o=(k-2.5)*2.2*w;c.strokeStyle=HUES[k*2];c.globalAlpha=0.5*a;c.lineWidth=2.2*w;c.beginPath();c.moveTo(r.x1+nx*o,r.y1+ny*o);c.lineTo(ex+nx*o,ey+ny*o);c.stroke();}
    c.strokeStyle='#ffffff';c.globalAlpha=0.9*a;c.lineWidth=1.4*w;c.beginPath();c.moveTo(r.x1,r.y1);c.lineTo(ex,ey);c.stroke();dg('#ffffff',ex,ey,14*w,0.6*a);}c.lineCap='butt';}
/* 천둥새: 금빛 몸통, 번개 꼬리, 퍼덕이는 날개 */
function drawBird(c,b,t){const x=b.x,y=b.y,fl=Math.sin(t*9+b.ph),up=b.fl>0?b.fl/0.35:0,s=1+0.15*up;
  dg('#ffe07a',x,y,46*s,0.25+0.25*up);dg('#9fd8ff',x,y,28*s,0.18);
  c.lineJoin='round';
  for(const sd of[-1,1]){const tip=[x+sd*30*s,y-8*s-fl*16*s],mid=[x+sd*17*s,y-4*s-fl*9*s];
    c.fillStyle='#ffd24a';c.globalAlpha=0.85;c.beginPath();c.moveTo(x+sd*4,y-2);c.quadraticCurveTo(mid[0],mid[1]-8*s,tip[0],tip[1]);
    c.lineTo(x+sd*24*s,y+2*s-fl*10*s);c.lineTo(x+sd*20*s,y-1*s-fl*7*s);c.lineTo(x+sd*14*s,y+5*s-fl*5*s);c.lineTo(x+sd*10*s,y+2*s-fl*3*s);c.lineTo(x+sd*5,y+5);c.closePath();c.fill();
    c.strokeStyle='#9fd8ff';c.lineWidth=1.2;c.globalAlpha=0.8;c.beginPath();c.moveTo(x+sd*4,y-2);c.quadraticCurveTo(mid[0],mid[1]-8*s,tip[0],tip[1]);c.stroke();}
  c.fillStyle='#fff0b0';c.globalAlpha=0.95;c.beginPath();c.ellipse(x,y+1,5*s,8*s,0,0,TAU);c.fill();
  c.beginPath();c.arc(x,y-8*s,4.2*s,0,TAU);c.fill();c.fillStyle='#ffb020';c.beginPath();c.moveTo(x-1.6,y-7*s);c.lineTo(x,y-1*s-2);c.lineTo(x+1.6,y-7*s);c.closePath();c.fill();
  c.fillStyle='#ffffff';c.beginPath();c.arc(x-1.6*s,y-9*s,1.1,0,TAU);c.arc(x+1.6*s,y-9*s,1.1,0,TAU);c.fill();
  c.strokeStyle='#ffe07a';c.lineWidth=2;c.globalAlpha=0.95;c.beginPath();c.moveTo(x,y+8*s);c.lineTo(x-4*s,y+13*s);c.lineTo(x+2*s,y+15*s);c.lineTo(x-2*s,y+22*s);c.stroke();
  c.strokeStyle='#ffffff';c.lineWidth=0.9;c.stroke();c.lineJoin='miter';}
/* 천둥새 알: 등불 옆을 따라다니고, 깨어날 때가 가까울수록 흔들리고 금이 간다 */
function drawEgg(c,e,t){const X=CONFIG.SKY,p=1-run.eggT/X.eggT,sh=p>0.85?Math.sin(t*30)*(p-0.85)*30:Math.sin(t*2)*1.5*p,x=e.x+sh,y=e.y+Math.sin(t*2.2)*2;
  dg('#ffe07a',x,y,18+10*p,0.18+0.3*p*(0.6+0.4*Math.sin(t*6)));
  c.globalCompositeOperation='source-over';c.save();c.translate(x,y);c.rotate(sh*0.02);
  const g=c.createLinearGradient(-6,-9,6,9);g.addColorStop(0,'#fff6dc');g.addColorStop(1,'#c8a868');c.fillStyle=g;c.globalAlpha=0.95;c.beginPath();c.ellipse(0,0,6.5,8.5,0,0,TAU);c.fill();
  c.fillStyle='#9fd8ff';c.globalAlpha=0.6;c.beginPath();c.moveTo(-2,-3);c.lineTo(1,-1);c.lineTo(-1,1);c.lineTo(2,4);c.lineTo(0,1.5);c.lineTo(2,-0.5);c.closePath();c.fill();
  if(p>0.6){c.strokeStyle='#4a3a20';c.lineWidth=0.9;c.globalAlpha=Math.min(1,(p-0.6)*3);c.beginPath();c.moveTo(-6,-1);c.lineTo(-3,-3);c.lineTo(-1,0);c.lineTo(2,-3);c.lineTo(4,0);c.lineTo(6.2,-2);c.stroke();}
  c.restore();c.globalCompositeOperation='lighter';if(p>0.6&&Math.random()<0.2)sparks(x,y,'#ffe07a',1,60,0.2,1);}
/* 구름 너울: 등불을 감싸는 흰 구름 고리 */
function drawVeil(c,t){const a=Math.min(1,run.veilT*2.5),x=S.mx,y=S.my,B=[];for(let i=0;i<11;i++){const an=t*0.8+i*TAU/11;B.push([x+Math.cos(an)*30,y+Math.sin(an)*24,9+3*Math.sin(i*1.9+t*2),0]);}
  drawBlobs(c,B,a,['#4a5e86','#ffffff','#b8c8e4','#ffffff','#ffffff'],0.9);c.globalCompositeOperation='lighter';dg('#e8f0ff',x,y,46,0.3*a);}
function drawStatic(c,t){const l=tl('static');if(!l||run.title)return;const n=CONFIG.SKY.staticN[l-1],q=run.stc/n;if(q<0.25)return;const x=S.mx,y=S.my;
  c.strokeStyle='#9fd8ff';c.lineWidth=1;const k=Math.floor(q*6);for(let i=0;i<k;i++){if(Math.random()<0.5)continue;const a=rnd(TAU),r0=16,r1=22+rnd(6);c.globalAlpha=0.3+0.5*q;c.beginPath();c.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0);c.lineTo(x+Math.cos(a+0.2)*(r0+r1)/2+rnd(-2,2),y+Math.sin(a+0.2)*(r0+r1)/2+rnd(-2,2));c.lineTo(x+Math.cos(a)*r1,y+Math.sin(a)*r1);c.stroke();}}
function drawRush(c,t){const tr=run.rtrail;if(tr.length<2)return;const X=CONFIG.SKY;c.lineJoin='round';
  for(let pass=0;pass<2;pass++){c.strokeStyle=pass?'#ffffff':'#9fd8ff';c.lineWidth=pass?1.1:4;c.beginPath();
    for(let i=0;i<tr.length;i++){const q=tr[i],a=1-(run.clock-q.t)/X.rushTrail,jx=Math.sin(t*40+i*2.1)*3+q.j*0.4,jy=Math.cos(t*37+i*1.7)*3;if(i)c.lineTo(q.x+jx,q.y+jy);else c.moveTo(q.x+jx,q.y+jy);}
    c.globalAlpha=pass?0.75:0.25;c.stroke();}c.lineJoin='miter';}
/* 날씨 앞 레이어: 강풍 줄무늬 · 안개 */
function drawWeatherOver(c,t){const wg=wxA('gale'),wf=wxA('fog');
  if(wg>0.01){const a=run.wx.wind,ca=Math.cos(a),sa=Math.sin(a),D=Math.hypot(W,H);c.globalCompositeOperation='lighter';c.strokeStyle='#d8e8ff';c.lineWidth=1;c.lineCap='round';c.beginPath();
    for(let i=0;i<34;i++){const u=((h01(i,1)*D*1.4+t*(700+300*h01(i,2)))%(D*1.4))-D*0.7,v=(h01(i,3)-0.5)*D,L=60+120*h01(i,4),cx=W/2+ca*u-sa*v,cy=H/2+sa*u+ca*v,wy=Math.sin(t*3+i)*4;
      c.moveTo(cx-ca*L,cy-sa*L+wy);c.lineTo(cx,cy);}c.globalAlpha=0.14*wg;c.stroke();c.lineCap='butt';}
  if(wf>0.01){c.globalCompositeOperation='source-over';const lx=S.mx,ly=S.my,m=Math.min(W,H),g=c.createRadialGradient(lx,ly,m*0.2,lx,ly,Math.hypot(W,H)*0.66);
    g.addColorStop(0,'rgba(124,138,168,0)');g.addColorStop(0.3,'rgba(124,138,168,0.2)');g.addColorStop(0.65,'rgba(114,128,158,0.48)');g.addColorStop(1,'rgba(104,118,148,0.78)');
    c.globalAlpha=wf;c.fillStyle=g;c.fillRect(0,0,W,H);const im=glow('#b6c2da');
    for(let i=0;i<15;i++){const L=i%3,sp=0.6+L*0.55,x=((h01(i,5)*1.6+run.wx.cx*0.012*sp)%1.6)*W-W*0.3,y=H*(0.04+0.92*h01(i,7))+Math.sin(t*0.3+i*1.7)*14,
      w=W*(0.42+0.36*h01(i,8)),hh=m*(0.13+0.12*h01(i,9)),near=clamp(Math.hypot(x-lx,(y-ly)*1.6)/(m*0.55)-0.3,0,1);
      c.globalAlpha=(0.1+0.07*L)*wf*(0.25+0.75*near);c.drawImage(im,x-w/2,y-hh/2,w,hh);}}
  c.globalCompositeOperation='lighter';c.globalAlpha=1;}
/* drawProj 안 (몬스터 위): 하늘 스킬 · 깃털 · 광선 · 천둥새 */
function drawSkyMid(c){const t=run.clock;drawSkySkills(c);c.globalCompositeOperation='lighter';
  if(run.rtrail.length)drawRush(c,t);
  for(const f of run.feathers)drawFeather(c,f,t);drawSRays(c);
  if(run.relics.egg&&!run.bird&&!run.title)drawEgg(c,run.egg,t);if(run.bird)drawBird(c,run.bird,t);
  drawStatic(c,t);if(run.veilT>0)drawVeil(c,t);
  c.globalCompositeOperation='lighter';c.globalAlpha=1;}
/* drawFx 뒤 (가장 위): 날씨 */
function drawSkyOver(c){if(MAP().id==='sky'&&run.wx)drawWeatherOver(c,run.clock);}

/* ================= HUD · 일시정지 ================= */
function skyPause(){let h='';if(skyMap()){const w=run.wx,d=WEATHER[w.cur];h+='<h3>날씨 WEATHER</h3><div class="row"><span><i class="eld" style="--ec:'+d.col+'"></i>'+d.name+' '+d.en+(run.boss&&!run.boss.dead?' · 보스전 고정':'')+'</span><b>'+d.desc+'</b></div>';}
  if(elOpen('sky'))h+='<div class="row"><span>봉인 · 다시 뽑기</span><b>봉인 '+run.seals+'회 · 다시 뽑기 '+run.rerolls+'회 남음 · 건너뛰기 제한 없음</b></div>';
  return h;}

/* ================= 봉인 · 건너뛰기 (카드 화면) ================= */
function arcOff(key){if(!elOpen('sky')||!meta.arc)return false;const i=key.indexOf(':'),k=key.slice(0,i),id=key.slice(i+1);return k==='skill'?!!meta.arc.offS[id]:k==='tech'?!!meta.arc.offT[id]:false;}
function cardOff(key){return!!(run.sealed[key]||arcOff(key));}
function canSeal(){const k=S.cardKind;return elOpen('sky')&&(k==='level'||k==='prism'||k==='evolve')&&run.seals>0;}
function sealable(o){return o&&o.key&&o.cls.indexOf('evo')<0&&o.tag.indexOf('진화')!==0;}
function cardFoot(){const k=S.cardKind;if(k==='rope')return'';if(!elOpen('sky'))return(k==='level'||k==='prism')?'[R] 리롤 — 남은 횟수 '+run.rerolls:'';
  const rr=(k==='level'||k==='prism'),b=(on,a,txt,key,cls)=>'<button class="btn sm cf ui'+(on?'':' off')+(cls||'')+'" data-a="card:'+a+'">'+txt+' <kbd>'+key+'</kbd></button>';
  return b(canSeal(),'seal',S.sealMode?'봉인할 카드 고르기':'봉인 '+run.seals,'B',S.sealMode?' on':'')+b(rr&&run.rerolls>0,'reroll','다시 뽑기 '+run.rerolls,'N')+b(k==='level','skip','건너뛰기','X');}
function cardAct(a){const k=a.slice(5);if(k==='seal')toggleSeal();else if(k==='reroll')rerollCards();else if(k==='skip')skipCard();}
function toggleSeal(){if(S.state!=='CARD'||S.picking||!canSeal())return;S.sealMode=!S.sealMode;const row=$('cRow');row.classList.toggle('sealing',S.sealMode);
  for(let i=0;i<row.children.length;i++)row.children[i].classList.toggle('nos',!sealable(S.cardOpts[i]));$('cFoot').innerHTML=cardFoot();}
function sealCard(i){const o=S.cardOpts[i];if(!sealable(o)){sfx('hover');return;}run.sealed[o.key]=1;run.seals--;S.sealMode=false;sfx('shard');
  const el=$('cRow').children[i];if(el)el.classList.add('sealed');
  const keys=S.cardOpts.map(q=>q.key),dry=run.evoDry;let rep=null;for(let tries=0;tries<6&&!rep;tries++){const opts=rollCards(S.cardKind);rep=opts.find(q=>q.key&&keys.indexOf(q.key)<0&&!cardOff(q.key)&&q.cls.indexOf('evo')<0)||null;}run.evoDry=dry;
  setTimeout(()=>{if(S.state!=='CARD')return;if(rep)S.cardOpts[i]=rep;else S.cardOpts.splice(i,1);if(!S.cardOpts.length){nextCard();return;}renderCards();},280);}
function skipCard(){if(S.state!=='CARD'||S.picking||S.cardKind!=='level'||!elOpen('sky'))return;S.sealMode=false;const v=need(Math.max(1,run.level-1))*CONFIG.SKY.skipLum;sfx('mote');
  const els=$('cRow').children;for(let k=0;k<els.length;k++)els[k].classList.add('gone');S.picking=true;
  setTimeout(()=>{S.picking=false;if(S.state!=='CARD')return;nextCard();ring(S.mx,S.my,60,10,0.4,COL.gold,1.6,{a:0.9});gainLumens(v);},200);}

/* ================= 서고 (잠수 전, 타이틀) ================= */
function arcLists(){return{s:Object.keys(SKILLS).filter(skillOpen),t:TECHS.filter(techOpen).map(d=>d.id)};}
function openArc(){if(!elOpen('sky'))return;S.arcMsg='';renderArc();setState('CODEX');}
function renderArc(){const L=arcLists(),A=meta.arc,X=CONFIG.SKY,ns=L.s.filter(id=>!A.offS[id]).length,nt=L.t.filter(id=>!A.offT[id]).length;
  const item=(kind,id,name,el,col,ic,off)=>'<button class="arcI ui'+(off?' off':'')+'" data-a="arc:'+kind+':'+id+'" style="--cc:'+col+'"><span class="ai">'+icon(ic)+'</span><span class="an">'+elDot(el)+name+'</span></button>';
  let h='<h2>서고 ARCHIVE</h2><div class="arcSub">이번 잠수에 나올 카드를 고릅니다. 끈 카드는 레벨업·보물상자에 나오지 않습니다. 스킬은 '+X.arcMinS+'종, 패시브는 '+X.arcMinT+'종 이상 켜 두어야 합니다.</div>';
  h+='<h3>스킬 SKILLS <span class="num">'+ns+' / '+L.s.length+'</span></h3><div class="arcG">'+L.s.map(id=>{const d=SKILLS[id];return item('s',id,d.name,d.el,d.color,'skill:'+id,A.offS[id]);}).join('')+'</div>';
  h+='<h3>패시브 PASSIVES <span class="num">'+nt+' / '+L.t.length+'</span></h3><div class="arcG">'+L.t.map(id=>{const d=TECHS.find(q=>q.id===id);return item('t',id,d.name,d.el,d.color,'tech:'+id,A.offT[id]);}).join('')+'</div>';
  h+='<div class="arcMsg">'+(S.arcMsg||'')+'</div><div class="ctr"><button class="btn ui" data-a="arc:all">모두 켜기</button><button class="btn pri ui" data-a="title">타이틀로</button></div>';$('xPanel').innerHTML=h;}
function arcAct(a){const p=a.split(':'),A=meta.arc,X=CONFIG.SKY,L=arcLists();S.arcMsg='';
  if(p[1]==='all'){A.offS={};A.offT={};}
  else if(p[1]==='s'){const id=p[2];if(A.offS[id])delete A.offS[id];else if(L.s.filter(k=>!A.offS[k]).length>X.arcMinS)A.offS[id]=1;else S.arcMsg='스킬은 '+X.arcMinS+'종 이상 켜 두어야 합니다';}
  else if(p[1]==='t'){const id=p[2];if(A.offT[id])delete A.offT[id];else if(L.t.filter(k=>!A.offT[k]).length>X.arcMinT)A.offT[id]=1;else S.arcMsg='패시브는 '+X.arcMinT+'종 이상 켜 두어야 합니다';}
  saveMeta();renderArc();}
