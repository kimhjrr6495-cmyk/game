'use strict';
/* ABYSS LANTERN — 화면 전환 · 메뉴 · HUD */
/* ============ 16. 상태 머신 / 화면 ============ */
function setState(s){S.state=s;const play=s==='PLAYING';
  show($('title'),s==='TITLE');show($('maps'),s==='MAPS');show($('cards'),s==='CARD'||s==='SKILL_PICK');show($('pause'),s==='PAUSE');show($('result'),s==='RESULT');show($('shop'),s==='SHOP');show($('codex'),s==='CODEX');show($('chart'),s==='CHART');
  show($('hud'),play||s==='CARD'||s==='PAUSE'||s==='SKILL_PICK');document.body.classList.toggle('play',play||s==='TITLE');
  const ps=play?'running':'paused';$('banner').style.animationPlayState=ps;$('bnT').style.animationPlayState=ps;
  if(s==='TITLE'||s==='MAPS'||s==='RESULT'||s==='SHOP'||s==='CODEX'||s==='CHART')$('banner').classList.remove('show');
  if(!play){S.down=false;S.click=false;}}
function titleBest(){const ab=$('btnArc');if(ab)show(ab,elOpen('sky'));const cb=$('btnChart');if(cb)show(cb,elOpen('star'));const b=meta.best,mc=MAPS.filter((M,i)=>meta.mapClear[i]>0).length;$('tBest').textContent='정복한 맵 '+mc+' / '+MAPS.length+'  ·  최고 레벨 '+fmt(b.level)+'  ·  클리어 '+fmt(b.clears)+'회  ·  진주 '+fmt(meta.pearls);}
function toTitle(){resetRun(true);audioLow(false);titleBest();setState('TITLE');}
function openMaps(){audioInit();renderMaps();setState('MAPS');}
function renderMaps(){const row=$('mRow');row.innerHTML='';$('mSub').textContent=CONFIG.MAPS_OPEN?'테스트용으로 모든 맵이 열려 있습니다 · 숫자 키 1–5로 바로 선택':'맵을 하나 깰 때마다 다음 맵이 열립니다';
  MAPS.forEach((M,i)=>{const open=mapUnlocked(i),cl=meta.mapClear[i]||0,el=document.createElement('div'),rg=hexRgb(M.col);el.className='card ui mapc'+(open?'':' lock');el.style.animationDelay=(i*CONFIG.CARD_STAGGER)+'ms';el.style.setProperty('--cc',M.col);el.style.setProperty('--ic',M.col);el.style.setProperty('--ig','rgba('+rg.join(',')+',.22)');
    if(open)el.dataset.a='map:'+i;
    el.innerHTML='<div class="tag">MAP '+(i+1)+'</div><div class="kn num">'+(i+1)+'</div><div class="art">'+icon('map:'+M.id)+'</div><div class="nm">'+M.name+'</div><div class="en">'+M.en+'</div><div class="ds">'+M.sub+'</div><div class="bdl">'+elBadge(M.el)+'<br>'+bundleText(i)+'</div><div class="dl num">'+(open?(cl?'클리어 '+cl+'회':'처음 도전'):'이전 맵을 깨면 열림')+'</div>';
    el.addEventListener('pointerenter',()=>{if(!open)return;sfx('hover');previewMap(i);});row.appendChild(el);});renderArcana();renderAbyss();}
function previewMap(i){if(S.map===i&&run&&run.title)return;S.map=i;resetRun(true);}
function startDive(i){if(typeof i==='number'&&i>=0&&i<MAPS.length)S.map=i;meta.lastMap=S.map||0;saveMeta();audioInit();resetRun(false);abStart();moonStart();spaceStart();HD.depth=0;HD.kills=0;HD.lum=0;buildSkillHud();audioLow(false);setState('PLAYING');}
function openPause(){if(S.state!=='PLAYING')return;renderPause();setState('PAUSE');}
function prow(a,b){return'<div class="row"><span>'+a+'</span><b class="num">'+b+'</b></div>';}
function renderPause(){let h='<h2>일시정지</h2>'+devPause()+'<h3>스킬 SKILLS</h3>';
  run.skills.forEach(s=>{const d=SKILLS[s.id];h+=prow(elDot(d.el)+'['+s.key+'] '+d.name+' '+d.en,s.evo?ROMAN[s.evo]+' · '+d.evo.slice(0,s.evo).map(e=>e.name).join(', '):'기본');});
  if(run.fusion){const d=FUSIONS[run.fusion.id];h+=prow('[T] '+d.name+' '+d.en,d.desc);}else if(run.skills.length>=2)h+=prow('[T] 융합 스킬','두 스킬 모두 VI 달성 후 융합의 상자를 열면 해금');
  h+=fusePause()+abPause();
  h+='<h3>기술 TECHNIQUES</h3>';const ts=TECHS.filter(d=>tl(d.id)>0);h+=ts.length?ts.map(d=>prow(elDot(d.el)+d.name+' '+d.en,'LV '+tl(d.id)+' · '+d.v(tl(d.id)))).join(''):prow('없음','—');
  h+='<h3>유물 RELICS</h3>';const rl=RELICS.filter(r=>run.relics[r.id]);h+=rl.length?rl.map(r=>prow(r.name+' '+r.en,r.desc)).join(''):prow('없음','구역이 바뀔 때 획득');
  const cl=CURSES.filter(d=>run.curses[d.id]);if(cl.length)h+='<h3>저주 CURSES</h3>'+cl.map(d=>prow(d.name+' '+d.en,d.desc)).join('');
  h+=harmPause();h+=skyPause();h+=moonPause();
  h+='<h3>시너지 SYNERGY</h3>';const sy=SYNERGY.filter(s=>run.syn[s.id]);h+=sy.length?sy.map(s=>prow(s.name+' '+s.en,s.desc)).join(''):prow('없음','—');
  h+='<h3>능력치 STATS</h3><div class="stlg"><i class="s-lv">레벨업</i><i class="s-pl">진주 강화</i><i class="s-ot">유물·저주·버프</i></div><div class="stg">'+STATS.map(d=>{const I=statInfo(d.id,run.stats[d.id]);return'<div class="str"><span class="stn">'+d.name+'</span><b class="stt num">'+I.t+'</b><span class="stp num">'+I.p.map(q=>'<i class="s-'+q[0]+'">('+q[1]+')</i>').join('')+'</span></div>';}).join('')+'</div>';
  const sum={};let tot=0;run.dmgLog.forEach(b=>{for(const k in b){sum[k]=(sum[k]||0)+b[k];tot+=b[k];}});
  h+='<h3>최근 30초 피해 비중</h3>';const ks=Object.keys(sum).sort((a,b)=>sum[b]-sum[a]);
  h+=ks.length?ks.map(k=>'<div class="dbar"><span>'+(SRC_NAME[k]||k)+'</span><div class="bar"><i style="width:'+(sum[k]/tot*100).toFixed(1)+'%;background:'+(SRC_COL[k]||'#fff')+'"></i></div><em class="num">'+Math.round(sum[k]/tot*100)+'%</em></div>').join(''):prow('기록 없음','—');
  h+='<h3>설정 SETTINGS</h3><div><button class="btn sm'+(meta.mute?' on':'')+'" data-a="mute">음소거 [M] '+(meta.mute?'켜짐':'꺼짐')+'</button> 화면 흔들림 '
    +[0,0.5,1].map(v=>'<button class="btn sm'+(meta.shake===v?' on':'')+'" data-a="shake:'+v+'">'+(v*100)+'%</button>').join('')+'</div><div style="margin-top:4px">배경음악 '
    +[0,0.5,1].map(v=>'<button class="btn sm'+(meta.music===v?' on':'')+'" data-a="music:'+v+'">'+(v?v*100+'%':'끄기')+'</button>').join('')+'</div>';
  h+='<div class="ctr"><button class="btn pri" data-a="resume">계속하기 [ESC]</button><button class="btn" data-a="title">타이틀로</button></div>';
  $('pPanel').innerHTML=h;}
function showResult(clear){const firstClear=clear&&!run.endless&&!(meta.mapClear[run.map]>0);if(clear&&!run.endless){meta.mapClear[run.map]=(meta.mapClear[run.map]||0)+1;const am=abClear();if(am)schedule(0.8,()=>toast(am));}const depth=curDepth(),Pe=CONFIG.PEARL,total=Math.floor((Math.floor(depth/Pe.depth)+Math.floor(run.level/Pe.level)+Pe.boss*run.bossKills+moonResult(clear))*abRew()),pearls=Math.max(0,total-run.paid);run.paid=total;
  meta.pearls+=pearls;meta.best.depth=Math.max(meta.best.depth,Math.round(depth));meta.best.level=Math.max(meta.best.level,run.level);if(clear)meta.best.clears++;
  meta.totalKills+=run.kills-run.killsPaid;run.killsPaid=run.kills;saveMeta();checkAch();
  const cu=(v,f)=>'<b class="num cu" data-v="'+fin(v)+'" data-f="'+f+'">0</b>',win=clear&&!run.endless;
  const M=MAP(),ttl=win?M.clear[0]:run.endless?M.lost:'등불이 꺼졌다',sub=win?M.clear[1]:run.endless?M.endless[1]+' · ×'+run.bossKills:M.en+' · LIGHTS OUT';
  let h='<div id="rTitle" style="text-align:center;color:'+(run.cleared?COL.gold:'#9fb3c9')+'">'+ttl+'</div><div style="text-align:center;font-size:11px;letter-spacing:5px;color:#8fb4d8;margin-bottom:14px">'+sub+'</div>';
  h+='<div class="grid2"><div class="row"><span>'+M.distLabel+'</span>'+cu(depth,'m')+'</div><div class="row"><span>처치 수</span>'+cu(run.kills,'i')+'</div><div class="row"><span>레벨</span>'+cu(run.level,'i')+'</div><div class="row"><span>플레이 시간</span>'+cu(run.time,'t')+'</div><div class="row"><span>수호자 처치</span>'+cu(run.guardKills,'i')+'</div><div class="row"><span>보유 진주</span>'+cu(meta.pearls,'i')+'</div></div>';
  h+='<h3>스킬 SKILLS</h3>'+(run.skills.length?run.skills.map(s=>prow(SKILLS[s.id].name+' '+SKILLS[s.id].en,s.evo?'진화 '+ROMAN[s.evo]:'기본')).join(''):prow('없음','—'))+(run.fusion?prow(FUSIONS[run.fusion.id].name+' '+FUSIONS[run.fusion.id].en,'융합 T'):'');
  const ts=TECHS.filter(d=>tl(d.id)>0);h+='<h3>기술 TECHNIQUES</h3><div style="font-size:13px;line-height:1.7;color:#c6d6e6">'+(ts.length?ts.map(d=>d.name+' LV '+tl(d.id)).join(' · '):'없음')+'</div>';
  const rl=RELICS.filter(r=>run.relics[r.id]),cl=CURSES.filter(d=>run.curses[d.id]);
  h+='<h3>유물 · 저주</h3><div style="font-size:13px;line-height:1.7"><span style="color:#f0b8ff">'+(rl.length?rl.map(r=>r.name).join(' · '):'유물 없음')+'</span>'+(cl.length?'<br><span style="color:#ff7d9c">'+cl.map(d=>d.name).join(' · ')+'</span>':'')+'</div>';
  if(run.newAch.length)h+='<h3>달성한 업적</h3><div style="font-size:13px;line-height:1.7;color:#ffd98a">'+run.newAch.map(a=>a.name+' (+'+a.pearl+')').join(' · ')+'</div>';
  if(firstClear&&!CONFIG.MAPS_OPEN&&run.map<MAPS.length-1){const nx=run.map+1,E=ELEMENTS[MAPS[nx].el];h+='<div class="unl" style="--ec:'+E.col+'"><b>새로 열림 · '+MAPS[nx].name+'</b> — '+E.name+' 원소 묶음 ('+(bundleNames(nx)||'다음 업데이트')+'). 이제 모든 맵에서 나옵니다.</div>';}
  h+='<div id="rPearl">획득 진주 +'+cu(pearls,'i')+'</div><div class="ctr">'+(win&&run.map<MAPS.length-1?'<button class="btn pri" data-a="next">다음 맵 · '+MAPS[run.map+1].name+' ▶</button>':'')+(win?'<button class="btn'+(run.map<MAPS.length-1?'':' pri')+'" data-a="endless">'+M.endless[0]+' ▶</button>':'')+'<button class="btn'+(win?'':' pri')+'" data-a="dive">다시 도전</button><button class="btn" data-a="maps">맵 선택</button><button class="btn" data-a="shop">진주 상점</button></div>';
  $('rPanel').innerHTML=h;S.resAt=S.rt;S.resDone=false;audioLow(false);setState('RESULT');}
function openCodex(){const cx=(on,a,b)=>'<div class="cx'+(on?'':' no')+'"><b>'+(on?a:'???')+'</b><span>'+b+'</span></div>',C=meta.codex;
  let h='<h2>도감</h2><h3>융합 스킬 '+cnt(C.fusion)+' / '+Object.keys(FUSIONS).length+'</h3>';
  for(const id in FUSIONS){const d=FUSIONS[id],pair=fusePairText(id);h+=cx(C.fusion[id],d.name+' '+d.en,C.fusion[id]?pair+' — '+d.desc:pair+' 을(를) 모두 VI까지 올린 뒤 융합의 상자 열기');}
  h+='<h3>시너지 '+cnt(C.syn)+' / '+SYNERGY.length+'</h3>'+SYNERGY.map(s=>cx(C.syn[s.id],s.name+' '+s.en,C.syn[s.id]?s.desc:'기술 두 가지의 조합')).join('');
  h+='<h3>유물 '+cnt(C.relic)+' / '+RELICS.length+'</h3>'+RELICS.map(r=>cx(C.relic[r.id],r.name,C.relic[r.id]?r.desc:'구역이 바뀔 때 발견')).join('');
  h+='<h3>저주 '+cnt(C.curse)+' / '+CURSES.length+'</h3>'+CURSES.map(d=>cx(C.curse[d.id],d.name,C.curse[d.id]?d.desc:'레벨업 카드에 드물게 등장')).join('');
  h+='<h3>수호자 '+cnt(C.guard)+' / '+MAPS.length*3+'</h3>'+MAPS.map((M,mi)=>M.guards.map((g,i)=>{const k=gkey(mi,i);return cx(C.guard[k],g.n,(C.guard[k]?'':'')+M.name+' · '+M.zones[i].name+'의 끝');}).join('')).join('');
  h+='<h3>보스 '+cnt(C.boss)+' / '+BOSS_KINDS.length+'</h3>'+BOSS_KINDS.map((k,i)=>{const M=MAPS.find(m=>m.bosses.indexOf(i)>=0);return cx(C.boss['b'+i],k.name+' '+k.en,(M?M.name+' · ':'')+(C.boss['b'+i]?k.sub:'맵의 끝에서 조우'));}).join('');
  h+='<h3>업적 '+cnt(meta.ach)+' / '+ACH.length+'</h3>'+ACH.map(a=>'<div class="cx'+(meta.ach[a.id]?'':' no')+'"><b>'+(meta.ach[a.id]?'✓ ':'○ ')+a.name+'</b><span>'+a.desc+'</span><em class="num" style="font-style:normal;color:#ffd98a">+'+a.pearl+'</em></div>').join('');
  h+='<div class="ctr"><button class="btn pri" data-a="title">타이틀로</button></div>';$('xPanel').innerHTML=h;setState('CODEX');}
function uiTick(){if(S.state!=='RESULT'||S.resDone)return;const t=eOC((S.rt-S.resAt)/0.8);if(t>=1)S.resDone=true;
  const els=$('rPanel').querySelectorAll('.cu');for(let i=0;i<els.length;i++){const el=els[i],v=+el.dataset.v*t,f=el.dataset.f;el.textContent=f==='m'?MAP().depth(v):f==='t'?fmtTime(v):fmt(v);}}
function openShop(from){S.shopFrom=from;renderShop();setState('SHOP');}
function renderShop(){let h='<h2>진주 상점</h2><div id="rPearl" class="num">보유 진주 '+fmt(meta.pearls)+'</div>';
  SHOP.forEach(it=>{if(it.el&&!elOpen(it.el))return;const l=meta.up[it.id]||0,mx=it.max||5,cost=l<mx?CONFIG.SHOP_COST[l]:0;
    h+='<div class="shopItem"><div class="inf"><b>'+(it.el?elDot(it.el):'')+it.name+'</b><div>'+it.desc+' (레벨당)</div></div><div class="pips">'+'●'.repeat(l)+'○'.repeat(mx-l)+'</div>'
      +(l<mx?'<button class="btn sm'+(meta.pearls>=cost?' pri':'')+'" data-a="buy:'+it.id+'">'+cost+' 진주</button>':'<span class="btn sm on">최대</span>')+'</div>';});
  h+='<div class="ctr"><button class="btn pri" data-a="dive">잠수 시작</button><button class="btn" data-a="title">타이틀로</button></div>';$('sPanel').innerHTML=h;}
function buy(id){const it=SHOP.find(q=>q.id===id),l=meta.up[id];if(!it||l===undefined||l>=(it.max||5)||(it.el&&!elOpen(it.el)))return;const cost=CONFIG.SHOP_COST[l];if(meta.pearls<cost)return;meta.pearls-=cost;meta.up[id]=l+1;saveMeta();renderShop();}

/* ============ 17. HUD ============ */
const HD={depth:0,kills:0,lum:0,slots:[]};
function buildSkillHud(){const box=$('hSkills');box.innerHTML='';
  HD.slots=hudSkills().map(s=>{const d=s.fusion?FUSIONS[s.id]:SKILLS[s.id],el=document.createElement('div');el.className='slot';el.style.setProperty('--sc',d.color);
    el.innerHTML='<div class="cov"></div>'+(s.fusion?'':elDot(d.el))+icon(s.fusion?'fusion:'+s.id:'skill:'+s.id,'si')+'<div class="key num">['+s.key+']</div><div class="nm">'+d.name+'</div><div class="ev num'+(!s.fusion&&s.evo>=EVO_MAX?' mx':'')+'">'+(s.fusion?'융합':s.evo>=EVO_MAX?'MAX':ROMAN[s.evo])+'</div><div class="cdn num"></div><div class="chg num"></div>';
    box.appendChild(el);return{el:el,cov:el.querySelector('.cov'),cdn:el.querySelector('.cdn'),chg:el.querySelector('.chg')};});}
function hudUpdate(rdt){const st=S.state;if(st==='TITLE'||st==='MAPS'||st==='RESULT'||st==='SHOP'||st==='CODEX')return;const k=Math.min(1,rdt*10),B=CONFIG.BOSS;
  HD.depth+=(run.time*CONFIG.DEPTH_RATE-HD.depth)*k;HD.kills+=(run.kills-HD.kills)*k;if(run.kills-HD.kills<0.5)HD.kills=run.kills;
  setT($('hDepth'),MAP().depth(HD.depth));setT($('hZone'),Z().name+' '+Z().en);setT($('hKills'),'처치 '+fmt(HD.kills));
  setT($('hRelics'),RELICS.filter(r=>run.relics[r.id]).map(r=>'◆ '+r.name).concat(CURSES.filter(d=>run.curses[d.id]).map(d=>'✖ '+d.name)).join('  '));
  const hh=harmHud(),he=$('hHarm');if(he._h!==hh){he._h=hh;he.innerHTML=hh;}
  setT($('hLv'),'LV '+run.level);const lf=clamp(fin(run.lumens/need(run.level)),0,1);HD.lum=lf<HD.lum-0.25?lf:HD.lum+(lf-HD.lum)*Math.min(1,rdt*14);setW($('hLumFill'),HD.lum);
  $('hLumBar').classList.toggle('fl',run.lumFlash>0);
  setW($('hLanFill'),run.lantern/run.lanternMax);setW($('hLanLag'),run.lanternLag/run.lanternMax);setT($('hLanTxt'),Math.max(0,Math.ceil(fin(run.lantern)))+' / '+Math.round(run.lanternMax));
  for(const id in run.buffs){const el=$('bf_'+id),v=run.buffs[id];if(!el)continue;show(el,v>0);if(v>0)setW(el.querySelector('i'),v/(run.buffMax[id]||CONFIG.CLAM.buff));}
  const hs0=hudSkills();for(let i=0;i<HD.slots.length&&i<hs0.length;i++){const s=hs0[i],h=HD.slots[i],gm=pgMode(s),gv=gm?(s.g||0):0,rd=gm?gv>=CONFIG.SKILL.prism.g.min:s.ch>0,p=gm?1-clamp(gv/100,0,1):rd?0:clamp(s.cd/s.max,0,1),hs=(p*100).toFixed(0)+'%',mc=maxCh(s);
    if(h.cov._h!==hs){h.cov._h=hs;h.cov.style.height=hs;}setT(h.cdn,gm?Math.floor(gv)+'%':!rd?s.cd.toFixed(1):'');h.el.classList.toggle('gauge',gm);if(gm){const gs=(gv/100).toFixed(3);if(h._g!==gs){h._g=gs;h.el.style.setProperty('--g',gs);}}h.el.classList.toggle('full',gm&&gv>=99.5);h.el.classList.toggle('firing',gm&&!!run.pg);setT(h.chg,mc>1?'●'.repeat(s.ch)+'○'.repeat(Math.max(0,mc-s.ch)):'');
    h.el.classList.toggle('cool',!rd);h.el.classList.toggle('ready',rd);h.el.classList.toggle('maxed',!s.fusion&&s.evo>=EVO_MAX);h.el.classList.toggle('blink',s.blink>0);h.el.classList.toggle('glow',s.glow>0);}
  const b=run.boss,gd=run.guard&&!run.guard.dead?run.guard:null,bt=b||gd;show($('hBoss'),!!bt);
  if(bt){const isB=bt===b,hue=isB?BOSS_KINDS[b.kind].hue:gd.color,f=clamp(fin(bt.hp/bt.maxHp),0,1);
    if(HD.bT!==bt){HD.bT=bt;HD.bIn=0;HD.bLag=0;HD.bHold=0;HD.bDmg=0;HD.bDmgT=0;HD.bPrev=f;HD.bHit=0;$('hBoss').style.setProperty('--bh',hue);setT($('hBossName'),isB?BOSS_KINDS[b.kind].name+' '+BOSS_KINDS[b.kind].en+(run.endless?' ×'+(run.bossKills+1):''):MAP().guards[gd.gk].n);}
    HD.bIn=Math.min(1,HD.bIn+rdt*0.8);const shown=Math.min(f,eOC(HD.bIn));
    if(f<HD.bPrev-1e-7){HD.bDmg+=(HD.bPrev-f)*bt.maxHp;HD.bDmgT=1.4;HD.bHold=0.5;HD.bHit=0.08;}HD.bPrev=f;
    if(HD.bIn<1)HD.bLag=shown;else if(HD.bHold>0)HD.bHold-=rdt;else HD.bLag=Math.max(shown,HD.bLag-rdt*(0.06+(HD.bLag-shown)*2.2));if(HD.bLag<shown)HD.bLag=shown;
    setW($('hBossFill'),shown);setW($('hBossLag'),HD.bLag);setT($('hBossPct'),(f*100).toFixed(f<0.1?1:0)+'%');HD.bHit-=rdt;$('hBossBar').classList.toggle('hit',HD.bHit>0);
    if(HD.bDmgT>0){HD.bDmgT-=rdt;setT($('hBossDmg'),'−'+fmt(HD.bDmg));$('hBossDmg').style.opacity=Math.min(1,HD.bDmgT/0.4).toFixed(2);}else{HD.bDmg=0;setT($('hBossDmg'),'');}
    show($('hBossNotch'),isB);$('hBoss').classList.toggle('half',isB&&f<=0.5);
    const B=CONFIG.BOSS;let rg='';if(isB&&!b.dead&&b.t>=B.rise){const rem=B.enrageAt-(b.t-B.rise);rg=b.enr?'격노 — 등불이 타들어 간다':rem<=20?'격노까지 '+Math.ceil(rem)+'초':'';}setT($('hBossRage'),rg);}
  const bAt=run.endless?run.nextBoss:B.time,warn=!b&&!run.ended&&run.time>=bAt-CONFIG.ENDLESS.warn&&run.time<bAt;show($('hWarn'),warn);if(warn)setT($('hWarn'),(run.endless?'다음 '+MAP().lord+'까지 ':MAP().warn+' ')+Math.ceil(bAt-run.time)+'초');
}

/* ============ 개발자 설정 (CONFIG.DEV) — 일시정지 화면에서 스킬과 진화 단계를 바로 바꾼다 ============ */
function devPause(){if(!CONFIG.DEV)return'';let h='<h3>개발자 DEV</h3><div class="dev">';
  (slot3()||CONFIG.DEV?['Q','E','R']:['Q','E']).forEach(key=>{const s=run.skills.find(k=>k.key===key);
    h+='<div class="dvr"><b class="num">['+key+']</b>'+Object.keys(SKILLS).map(id=>'<button class="btn sm'+(s&&s.id===id?' on':'')+'" data-a="dev:sk:'+key+':'+id+'">'+elDot(SKILLS[id].el)+SKILLS[id].name+'</button>').join('')
      +(key!=='Q'&&s?'<button class="btn sm" data-a="dev:clr:'+key+'">비우기</button>':'')+'</div>';
    if(s)h+='<div class="dvr"><b></b>'+[0,1,2,3,4,5,6].map(v=>'<button class="btn sm'+(s.evo===v?' on':'')+'" data-a="dev:ev:'+key+':'+v+'">'+(v?v>=EVO_MAX?'VI':ROMAN[v]:'기본')+'</button>').join('')+'</div>';});
  return h+'</div>';}
function devAct(a){if(!CONFIG.DEV||S.state!=='PAUSE')return;const p=a.split(':'),key=p[2];let s=run.skills.find(k=>k.key===key);
  if(p[1]==='sk'){const id=p[3],o=run.skills.find(k=>k.id===id&&k.key!==key);
    if(o){if(s){o.id=s.id;devFresh(o);}else run.skills.splice(run.skills.indexOf(o),1);}
    if(s)s.id=id;else{s=newSkill(id,key);run.skills.push(s);}
    if(!run.skills.find(k=>k.key==='Q')&&run.skills.length)run.skills[0].key='Q';
    devFresh(s);}
  else if(p[1]==='ev'&&s){s.evo=clamp(+p[3],0,EVO_MAX);if(s.evo>=EVO_MAX)s.viAt=run.time+Math.random()*1e-3;devFresh(s);}
  else if(p[1]==='clr'&&s)run.skills.splice(run.skills.indexOf(s),1);
  sortSkills();
  if(run.fusion&&!fusePairs().includes(run.fusion.id))run.fusion=null;else if(run.fusion&&run.fusion.id!==fusionKey()){run.fusion.id=fusionKey();}
  checkFusion();buildSkillHud();renderPause();}
function devFresh(s){s.cd=0;s.max=1;s.ch=maxCh(s);s.blink=0;s.glow=1;}
