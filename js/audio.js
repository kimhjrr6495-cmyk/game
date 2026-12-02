'use strict';
/* ABYSS LANTERN — 효과음 · 배경음악 (WebAudio) */
/* ============ 4. 사운드 (WebAudio 합성) ============ */
const AU={ctx:null,master:null,lp:null,voices:0,last:{},drone:null,low:false};
const PENTA=[];for(let o=0;o<3;o++)for(const s of[0,2,4,7,9])PENTA.push(261.63*Math.pow(2,(12*o+s)/12));
function audioInit(){
  if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume();return;}
  try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=new C();AU.ctx=c;
    AU.master=c.createGain();AU.master.gain.value=meta.mute?0:CONFIG.AUDIO.master;
    AU.lp=c.createBiquadFilter();AU.lp.type='lowpass';AU.lp.frequency.value=CONFIG.AUDIO.lp;
    const comp=c.createDynamicsCompressor();AU.master.connect(AU.lp);AU.lp.connect(comp);comp.connect(c.destination);
    musInit(c);
    const g=c.createGain();g.gain.value=0.09;const o1=c.createOscillator(),o2=c.createOscillator();o1.frequency.value=55;o2.frequency.value=55.4;
    const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=0.08;lg.gain.value=0.02;lfo.connect(lg);lg.connect(g.gain);
    o1.connect(g);o2.connect(g);g.connect(MUS.bus);o1.start();o2.start();lfo.start();AU.drone=[o1,o2];
  }catch(e){AU.ctx=null;}
}
function audioMute(){if(AU.ctx)AU.master.gain.setTargetAtTime(meta.mute?0:CONFIG.AUDIO.master,AU.ctx.currentTime,0.05);}
function audioLow(low){if(!AU.ctx||AU.low===low)return;AU.low=low;AU.lp.frequency.setTargetAtTime(low?CONFIG.AUDIO.lpLow:CONFIG.AUDIO.lp*(AU.fogK||1),AU.ctx.currentTime,0.3);}
function tone(f,dur,o){const c=AU.ctx;o=o||{};if(AU.voices>=CONFIG.AUDIO.voices)return;
  const os=c.createOscillator(),g=c.createGain();os.type=o.type||'sine';const t0=c.currentTime+(o.delay||0);
  os.frequency.setValueAtTime(f,t0);if(o.to)os.frequency.exponentialRampToValueAtTime(Math.max(1,o.to),t0+dur);
  const v=o.vol||0.1;g.gain.setValueAtTime(0.0001,t0);g.gain.linearRampToValueAtTime(v,t0+(o.att||0.006));g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  os.connect(g);g.connect(AU.master);AU.voices++;os.onended=()=>{AU.voices--;};os.start(t0);os.stop(t0+dur+0.03);}
const SFX_GAP={ping:0.05,jaw:0.06,shard:0.06,crit:0.08,mote:0.045,depth:0.1,hover:0.04,ray:0.09,zap:0.03,hurt:0.2,sparkhit:0.07,bite:0.1,flare:0.08,kill:0.05};
function sfx(n,a){const c=AU.ctx;if(!c||meta.mute)return;const now=c.currentTime,g=SFX_GAP[n];
  if(g){if(now-(AU.last[n]===undefined?-9:AU.last[n])<g)return;AU.last[n]=now;}
  switch(n){
    case'pulse':{const q=AU.j||0;tone(540-170*q,0.07+0.03*q,{to:250-90*q,vol:0.09+0.03*q});if(q>0.45)tone(95,0.09,{to:50,vol:0.07*q});break;}
    case'kill':{const q=AU.j||0;tone(880-380*q+rnd(-40,40),0.05+0.03*q,{to:300-120*q,vol:0.03+0.03*q,type:'triangle'});break;}
    case'crit':tone(1568,0.14,{vol:0.07});break;
    case'mote':tone(PENTA[clamp(a|0,0,14)],0.16,{vol:0.055});break;
    case'flareDrop':tone(700,0.42,{to:1500,vol:0.04});break;
    case'flare':tone(140,0.5,{to:38,vol:0.22});tone(660,0.25,{to:220,vol:0.05,type:'triangle'});break;
    case'zap':tone(rnd(700,1100),0.06,{to:180,vol:0.045,type:'square'});break;
    case'mael':tone(70,1.2,{to:150,vol:0.09,type:'sawtooth'});break;
    case'collapse':tone(180,0.6,{to:30,vol:0.22});break;
    case'prism':tone(880,0.7,{vol:0.07});tone(1320,0.7,{vol:0.05});tone(1760,0.5,{vol:0.03});break;
    case'depth':tone(95,0.35,{to:34,vol:0.2});break;
    case'level':[523.25,659.25,783.99].forEach((f,i)=>tone(f,0.24,{vol:0.09,delay:i*0.08}));break;
    case'chord':[392,523.25,659.25,783.99].forEach(f=>tone(f,0.9,{vol:0.06}));break;
    case'syn':[440,554.37,659.25,880].forEach((f,i)=>tone(f,1,{vol:0.06,delay:i*0.03}));break;
    case'devour':tone(98,0.3,{vol:0.16,type:'triangle'});tone(82.4,0.45,{vol:0.16,type:'triangle',delay:0.32});break;
    case'hurt':tone(120,0.3,{to:48,vol:0.25,type:'triangle'});break;
    case'roar':tone(120,1.8,{to:28,vol:0.2,type:'sawtooth'});break;
    case'hover':tone(1200,0.03,{vol:0.03});break;
    case'select':tone(900,0.05,{vol:0.06});tone(1350,0.08,{vol:0.05,delay:0.04});break;
    case'zone':tone(82,1.4,{to:50,vol:0.16});break;
    case'comboUp':tone(660,0.14,{to:990,vol:0.07});break;
    case'comboBreak':tone(330,0.22,{to:160,vol:0.06});break;
    case'ready':tone(1318.5,0.12,{vol:0.06});break;
    case'ray':tone(1900,0.04,{vol:0.02});break;
    case'shard':tone(rnd(1500,1900),0.09,{to:1100,vol:0.025});break;
    case'sparkhit':tone(1400,0.05,{to:900,vol:0.03});break;
    case'buff':tone(784,0.2,{vol:0.07});tone(1175,0.3,{vol:0.06,delay:0.08});break;
    case'bite':tone(200,0.12,{to:70,vol:0.14,type:'square'});break;
    case'sonar':tone(1480,0.5,{to:1100,vol:0.07});tone(1480,0.45,{to:1100,vol:0.03,delay:0.22});tone(740,0.6,{to:560,vol:0.03,delay:0.05});break;
    case'ping':tone(rnd(1900,2300),0.12,{to:1500,vol:0.025});break;
    case'whale':tone(110,1.6,{to:70,vol:0.12});tone(220,1.3,{to:330,vol:0.05,type:'triangle',delay:0.1});tone(165,1.2,{to:140,vol:0.04,delay:0.35});break;
    case'lure':tone(520,0.35,{to:780,vol:0.05,type:'triangle'});tone(1040,0.25,{to:1300,vol:0.02,delay:0.08});break;
    case'jaw':tone(150,0.16,{to:55,vol:0.18,type:'square'});tone(90,0.25,{to:40,vol:0.12,delay:0.03});break;
    case'win':[523.25,659.25,783.99,1046.5].forEach((f,i)=>tone(f,1.4,{vol:0.07,delay:i*0.12}));break;
  }
}
/* ============ 4b. 배경음악 (생성형 앰비언트) ============
   구역마다 다른 화성·음계로 패드가 천천히 바뀌고, 드문드문 종소리가 울린다.
   보스전엔 낮은 심장 박동이 깔리고, 카드·일시정지 화면에선 소리를 줄인다. */
const MOODS=(function(){const T0=[[50,57,64,66],[47,54,62,66],[43,50,59,64],[45,52,57,64]],Z1=[[48,55,62,63],[44,51,58,60],[46,53,58,62],[41,48,56,63]];
  return{
    title:{len:9,prog:T0,bell:[74,76,78,81,83,86],gap:[1.8,3.6],cut:1700,pad:1},
    z0:{len:8,prog:T0,bell:[74,76,78,81,83,86],gap:[2.2,4.4],cut:1600,pad:1},
    z1:{len:8,prog:Z1,bell:[72,75,77,79,82,84],gap:[2.6,5.2],cut:1350,pad:0.95},
    z2:{len:10,prog:[[45,52,59,60],[41,48,55,57],[46,53,57,62],[40,47,55,60]],bell:[69,70,74,76,77,81],gap:[3.2,6.5],cut:1100,pad:0.9},
    z3:{len:12,prog:[[42,49,57,58],[38,45,54,57],[40,47,52,55],[37,44,52,57]],bell:[66,67,71,73,74,78],gap:[4,8.5],cut:900,pad:0.9},
    boss:{len:4.8,prog:[[40,47,55,59],[36,43,52,55],[38,45,53,57],[35,42,51,54]],bell:[76,79,83,84,86],gap:[2.4,4.6],cut:1300,pad:1,beat:0.68},
    endless:{len:11,prog:[[39,46,54,58],[35,42,51,54],[37,44,52,56],[34,41,49,53]],bell:[63,66,70,71,75],gap:[3.5,7],cut:950,pad:0.95,beat:1.15},
    win:{len:6,prog:[[50,57,62,66],[43,50,59,62],[45,52,57,61],[50,57,64,69]],bell:[74,76,78,81,83,86,88],gap:[0.7,1.6],cut:2200,pad:1},
    lose:{len:10,prog:Z1,bell:[72,75,79,82],gap:[4,8],cut:850,pad:0.85}
  };})();
const MUS={bus:null,pad:null,wet:null,mood:null,next:0,ci:0,bellAt:0,beatAt:0,act:[],lvl:-1,lastNote:0};
/* 맵별 음악: 구역마다 다른 화성 · 보스/무한은 맵 높이로 옮겨 연주 */
(function(){const D={
  1:[{prog:[[50,57,62,64],[48,55,60,64],[46,53,62,65],[45,52,57,64]],bell:[74,76,77,79,81,84],len:9,cut:1600},{prog:[[52,59,62,66],[48,55,62,64],[50,57,62,66],[47,54,62,66]],bell:[76,78,79,83,86],len:8,cut:1450},
     {prog:[[45,52,59,60],[43,50,57,62],[41,48,55,60],[40,47,55,59]],bell:[69,71,72,76,79],len:10,cut:1200},{prog:[[43,50,57,59],[40,47,55,59],[38,45,54,57],[36,43,52,55]],bell:[67,69,71,74,76],len:11,cut:1000}],
  2:[{prog:[[53,60,64,67],[55,62,67,71],[53,60,65,69],[50,57,64,69]],bell:[77,79,81,83,84,88],len:9,cut:1900},{prog:[[55,62,66,69],[57,64,67,71],[52,59,64,67],[50,57,62,66]],bell:[79,81,83,86,88],len:7,cut:1500},
     {prog:[[48,55,64,67],[50,57,64,69],[53,60,65,72],[52,59,64,71]],bell:[76,79,81,84,86,88],len:10,cut:1800},{prog:[[46,53,62,65],[48,55,64,67],[50,57,62,69],[45,52,61,64]],bell:[74,77,79,81,86],len:11,cut:1400}],
  3:[{prog:[[48,54,58,64],[50,56,60,66],[46,52,58,62],[48,52,58,64]],bell:[72,74,76,78,80,82],len:10,cut:1500},{prog:[[47,53,57,63],[45,51,57,61],[49,53,59,63],[47,51,57,61]],bell:[71,73,75,77,79],len:10,cut:1300},
     {prog:[[44,51,56,63],[42,49,54,61],[46,53,58,62],[44,48,55,60]],bell:[68,70,72,75,77],len:11,cut:1100},{prog:[[41,48,53,56],[39,46,51,58],[43,46,53,58],[41,44,51,56]],bell:[65,68,70,72,75],len:13,cut:850}],
  4:[{prog:[[38,45,52,64],[36,43,50,62],[41,48,55,67],[40,47,54,66]],bell:[74,76,79,81,83,86,88],len:11,cut:1500},{prog:[[37,44,51,61],[35,42,49,59],[40,47,54,64],[33,40,47,57]],bell:[73,75,78,80,85],len:11,cut:1300},
     {prog:[[36,43,50,58],[34,41,48,58],[39,46,53,60],[31,38,45,53]],bell:[72,74,77,79,82,84],len:12,cut:1200},{prog:[[33,40,47,52],[31,38,45,50],[34,41,48,55],[29,36,43,52]],bell:[69,71,74,76,81],len:14,cut:900}]};
  const tr=(m,k)=>({len:m.len,prog:m.prog.map(ch=>ch.map(n=>n+k)),bell:m.bell.map(n=>n+k),gap:m.gap,cut:m.cut,pad:m.pad,beat:m.beat});
  for(const i in D){D[i].forEach((m,z)=>{MOODS['m'+i+'z'+z]={len:m.len,prog:m.prog,bell:m.bell,gap:[2.4+z*0.6,5+z*1.2],cut:m.cut,pad:0.95};});
    const k=MAPS[i].tr;MOODS['m'+i+'boss']=tr(MOODS.boss,k);MOODS['m'+i+'endless']=tr(MOODS.endless,k);}
})();
const mtof=m=>440*Math.pow(2,(m-69)/12);
function musInit(c){const A=CONFIG.AUDIO;
  MUS.bus=c.createGain();MUS.bus.gain.value=0;
  MUS.pad=c.createBiquadFilter();MUS.pad.type='lowpass';MUS.pad.frequency.value=1500;MUS.pad.Q.value=0.4;
  const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=0.045;lg.gain.value=260;lfo.connect(lg);lg.connect(MUS.pad.frequency);lfo.start();
  MUS.pad.connect(MUS.bus);
  MUS.bell=c.createGain();MUS.bell.gain.value=1;MUS.bell.connect(MUS.bus);
  const dry=c.createGain();dry.gain.value=0.55;MUS.bus.connect(dry);dry.connect(AU.master);
  try{const n=Math.floor(c.sampleRate*3.6),ir=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.8);}
    const cv=c.createConvolver();cv.buffer=ir;const wet=c.createGain();wet.gain.value=A.musWet;MUS.bus.connect(cv);cv.connect(wet);wet.connect(AU.master);
    const bs=c.createGain();bs.gain.value=0.9;MUS.bell.connect(bs);bs.connect(cv);}catch(e){}
  MUS.next=c.currentTime+0.3;MUS.bellAt=c.currentTime+2;}
function musMood(){const st=S.state,pm=run&&run.map?'m'+run.map:'';if(st==='TITLE'||st==='MAPS'||st==='SHOP'||st==='CODEX')return pm?pm+'z0':'title';if(!run)return'title';
  if(st==='RESULT'||run.cleared||run.dying>=0)return run.cleared&&!run.endless?'win':'lose';
  if(run.boss&&!run.boss.dead)return pm+'boss';if(run.endless)return pm+'endless';return pm+'z'+run.zone;}
function musLevel(){const st=S.state,d=st==='CARD'||st==='SKILL_PICK'||st==='PAUSE'?CONFIG.AUDIO.musDuck:1;return CONFIG.AUDIO.music*meta.music*d;}
function padNote(m,t0,len,vol){const c=AU.ctx,f=mtof(m),g=c.createGain(),o1=c.createOscillator(),o2=c.createOscillator(),end=t0+len+3.4;
  g.gain.setValueAtTime(0.0001,t0);g.gain.linearRampToValueAtTime(vol,t0+2.4);g.gain.setValueAtTime(vol,t0+len);g.gain.linearRampToValueAtTime(0.0001,t0+len+3.2);
  o1.type='triangle';o2.type='sine';o1.frequency.value=f;o2.frequency.value=f*1.0035;o1.connect(g);o2.connect(g);g.connect(MUS.pad);o1.start(t0);o2.start(t0);o1.stop(end);o2.stop(end);
  MUS.act.push({g:g,o:[o1,o2],end:end});}
function bellNote(m,t0,vol){const c=AU.ctx,f=mtof(m),g=c.createGain(),o=c.createOscillator(),g2=c.createGain(),o2=c.createOscillator();
  o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0.0001,t0);g.gain.linearRampToValueAtTime(vol,t0+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t0+2.8);
  o2.type='sine';o2.frequency.value=f*2.76;g2.gain.setValueAtTime(0.0001,t0);g2.gain.linearRampToValueAtTime(vol*0.22,t0+0.005);g2.gain.exponentialRampToValueAtTime(0.0001,t0+0.7);
  o.connect(g);o2.connect(g2);g.connect(MUS.bell);g2.connect(MUS.bell);o.start(t0);o2.start(t0);o.stop(t0+2.9);o2.stop(t0+0.8);}
function beatNote(m,t0,vol){const c=AU.ctx,f=mtof(m),g=c.createGain(),o=c.createOscillator();o.type='sine';o.frequency.setValueAtTime(f*1.6,t0);o.frequency.exponentialRampToValueAtTime(f,t0+0.08);
  g.gain.setValueAtTime(0.0001,t0);g.gain.linearRampToValueAtTime(vol,t0+0.012);g.gain.exponentialRampToValueAtTime(0.0001,t0+0.42);o.connect(g);g.connect(MUS.bus);o.start(t0);o.stop(t0+0.45);}
function musRelease(now,fade){for(const a of MUS.act){if(a.end<=now)continue;const g=a.g.gain;try{if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(now);else{const v=g.value;g.cancelScheduledValues(now);g.setValueAtTime(v,now);}g.linearRampToValueAtTime(0.0001,now+fade);a.o.forEach(o=>o.stop(now+fade+0.05));a.end=now+fade+0.05;}catch(e){}}}
function musTick(){const c=AU.ctx;if(!c||!MUS.bus||c.state!=='running')return;const now=c.currentTime,want=musMood();
  const lv=musLevel();if(Math.abs(lv-MUS.lvl)>0.001){MUS.lvl=lv;MUS.bus.gain.setTargetAtTime(lv,now,0.4);}
  if(want!==MUS.mood){const first=MUS.mood===null;MUS.mood=want;MUS.ci=0;const M=MOODS[want];MUS.pad.frequency.setTargetAtTime(M.cut,now,1.5);
    if(!first){musRelease(now,want==='boss'?1.2:2.6);MUS.next=now+(want==='boss'?0.25:0.9);}MUS.bellAt=Math.max(MUS.bellAt,now+1.5);MUS.beatAt=now+1;}
  const M=MOODS[MUS.mood];
  if(now+0.2>=MUS.next){const t0=Math.max(now+0.05,MUS.next),ch=M.prog[MUS.ci%M.prog.length];MUS.ci++;
    ch.forEach((m,i)=>padNote(m,t0+i*0.07,M.len,(i?0.02:0.028)*M.pad));
    if(AU.drone){const f=mtof(ch[0]-12);AU.drone[0].frequency.setTargetAtTime(f,t0,1.6);AU.drone[1].frequency.setTargetAtTime(f*1.006,t0,1.6);}
    MUS.next=t0+M.len;}
  if(now>=MUS.bellAt){const j=run&&!run.title?clamp(run.j||0,0,1):0,n=rint(1,3);let k=rint(0,M.bell.length-1);
    for(let i=0;i<n;i++){bellNote(M.bell[k],now+0.05+i*rnd(0.28,0.5),rnd(0.016,0.028));k=clamp(k+pick([-2,-1,1,2]),0,M.bell.length-1);}
    MUS.bellAt=now+rnd(M.gap[0],M.gap[1])*(1-0.25*j);}
  if(M.beat&&now>=MUS.beatAt){const enr=run&&run.boss&&run.boss.enr,p=M.beat*(enr?0.78:1),root=M.prog[(MUS.ci+M.prog.length-1)%M.prog.length][0]-12;
    beatNote(root,now+0.03,0.07);beatNote(root,now+0.03+p*0.32,0.045);MUS.beatAt=now+p*2;}
  if(MUS.act.length>40)MUS.act=MUS.act.filter(a=>a.end>now);}
