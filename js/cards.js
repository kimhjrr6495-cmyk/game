'use strict';
/* ABYSS LANTERN — 카드 (레벨업 · 보물상자 · 유물) */
/* ============ 15. 카드 시스템 ============ */
const RARITY=[null,{k:'rare',name:'희귀 RARE',mul:1.5},{k:'legend',name:'전설 LEGENDARY',mul:2}];
function statOpt(d,tier){const cur=run.stats[d.id];let rt=tier||0,add=rt?RARITY[rt].mul:1;if(cur+add>d.max){add=Math.max(0.5,d.max-cur);if(add<1.5)rt=0;else if(add<2&&rt>1)rt=1;}
  if(arcOn('hermit'))add=Math.min(Math.round(add*CONFIG.MOON.hermitMul*10)/10,Math.max(0.5,d.max-cur));
  return{key:'stat:'+d.id,cls:'stat'+(rt?' '+RARITY[rt].k:''),tag:'스탯 STAT',rar:rt?RARITY[rt].name:'',ic:'stat:'+d.id,icol:COL.gold,name:d.name,en:d.en,desc:d.desc+(rt?' · 효과 '+add+'배':''),delta:'총 '+statInfo(d.id,cur).t+' → '+statInfo(d.id,cur+add).t,color:rt===2?'#ffe9a8':'',
    apply(){run.stats[d.id]+=add;if(d.id==='wick'){const v=CONFIG.LANTERN.wick*add;run.lanternMax+=v;run.lantern=Math.min(run.lanternMax,run.lantern+v);}}};}
function techOpt(d){const l=tl(d.id);
  return{key:'tech:'+d.id,cls:'tech',tag:'기술 TECH',el:d.el,ic:'tech:'+d.id,icol:d.color,name:d.name,en:d.en,desc:d.desc,delta:'LV '+l+' → '+(l+1)+' · '+(l>0&&d.max>1?d.v(l)+' → ':'')+d.v(l+1),color:d.color,
    apply(){run.techs[d.id]=l+1;onTech(d.id);schedule(0.05,()=>{for(let i=0;i<l+2;i++)ring(S.mx,S.my,10,70+i*34,0.45,i%2?COL.white:d.color,1.8,{delay:i*0.06,a:1});burst(S.mx,S.my,d.color,10+4*l,200,0.5,2);sfx('buff');});}};}
function skillOpt(id,key){const d=SKILLS[id];
  return{key:'skill:'+id,cls:'skill',tag:'스킬 SKILL',el:d.el,ic:'skill:'+id,icol:d.color,name:d.name,en:d.en,desc:d.desc,delta:'쿨타임 '+CONFIG.SKILL[id].cd+'초 · ['+key+'] 키',color:d.color,
    apply(){run.skills.push(newSkill(id,key));sortSkills();buildSkillHud();}};}
function evoOpt(s){const d=SKILLS[s.id],e=d.evo[s.evo];
  const c0=baseCd(s.id,s.evo),c1=baseCd(s.id,s.evo+1);
  return{cls:'skill',tag:'진화 EVOLUTION · '+d.name,el:d.el,ic:'evo:'+s.id+':'+s.evo,icol:d.color,name:e.name+' '+ROMAN[s.evo+1],en:e.en,desc:e.desc,delta:d.name+' '+(ROMAN[s.evo]||'기본')+' → '+ROMAN[s.evo+1]+(c1!==c0?' · 쿨타임 '+c0+'초 → '+c1+'초':''),color:d.color,
    apply(){s.evo++;s.glow=1;if(s.evo>=EVO_MAX)s.viAt=run.time;buildSkillHud();if(!run.fusion&&!run.fusionReady&&fusePairs().length){run.fusionReady=true;schedule(0.6,()=>banner('두 스킬이 정점에 닿았다','다음 보물상자는 융합의 상자 — 열면 [T] 해금',3));}schedule(0.05,()=>{for(let i=0;i<3;i++)ring(S.mx,S.my,12,110+i*40,0.5,d.color,2,{delay:i*0.07,a:1});sfx('chord');});}};}
function curseOpt(d){return{key:'curse:'+d.id,cls:'curse',tag:'저주 CURSE',ic:'curse:'+d.id,icol:CURSE_COL,name:d.name,en:d.en,desc:d.desc,delta:'강한 힘에는 대가가 따른다',color:CURSE_COL,apply(){run.curses[d.id]=true;discover('curse',d.id);if(d.on)d.on();}};}
function statTier(){const r=Math.random(),L=CONFIG.LEVEL;let t=r<L.legend?2:r<L.legend+L.rare?1:0;if(run.relics.shard&&t<2&&Math.random()<CONFIG.SKY.shardCh)t++;if(arcOn('fool')&&t<2&&Math.random()<CONFIG.MOON.foolTier)t++;return t;}
function rollLevel(techOnly){const L=CONFIG.LEVEL,C=CONFIG.CURSE,N=(run.relics.cassia?4:3)-(run.curses.void?1:0);
  const techs=wshuffle(TECHS.filter(d=>techOpen(d)&&tl(d.id)<d.max&&run.level>=(d.minLv||0)&&!cardOff('tech:'+d.id)),d=>homeW(d.el)),stats=shuffle(STATS.filter(d=>run.stats[d.id]<d.max&&!cardOff('stat:'+d.id))),out=[];
  if(techOnly){while(out.length<N&&techs.length)out.push(techOpt(techs.shift()));if(!out.length){const p=shuffle(STATS.filter(d=>run.stats[d.id]<d.max&&!cardOff('stat:'+d.id)));while(out.length<N&&p.length)out.push(statOpt(p.pop(),1));}return out;}
  const pT=run.level>=L.techFrom?L.techChance+L.eye*meta.up.eye:0,cpool=shuffle(CURSES.filter(d=>!run.curses[d.id]&&elOpen(d.el)&&!cardOff('curse:'+d.id)));let cursed=false;
  for(let i=0;i<N;i++){if(!cursed&&run.level>=C.fromLv&&cpool.length&&Math.random()<C.chance){out.push(curseOpt(cpool.pop()));cursed=true;continue;}
    let useT=Math.random()<pT;if(useT&&!techs.length)useT=false;if(!useT&&!stats.length)useT=techs.length>0;
    if(useT)out.push(techOpt(techs.shift()));else if(stats.length)out.push(statOpt(stats.pop(),statTier()));}
  if(out.length<N){const used=out.map(o=>o.name),p=shuffle(STATS.filter(d=>used.indexOf(d.name)<0&&!cardOff('stat:'+d.id)));while(out.length<N&&p.length)out.push(statOpt(p.pop(),1));}
  const ev=run.skills.filter(s=>s.evo<EVO_MAX);
  if(ev.length&&out.length&&!arcOn('hermit')){if(Math.random()<Math.min(L.evoMax,L.evoBase+L.evoPity*run.evoDry)){run.evoDry=0;const o=evoOpt(pick(ev)),slots=out.map((c,i)=>c.cls==='curse'?-1:i).filter(i=>i>=0);
      o.cls+=' evo';o.rar='★ 스킬 강화';out[slots.length?pick(slots):0]=o;}else run.evoDry++;}
  return out;}
function relicOpt(r){return{key:'relic:'+r.id,cls:'relic',tag:'유물 RELIC',ic:'relic:'+r.id,icol:RELIC_COL,name:r.name,en:r.en,desc:r.desc,delta:'이번 잠수 동안 유지',color:RELIC_COL,apply(){run.relics[r.id]=true;discover('relic',r.id);if(r.on)r.on();schedule(0.05,()=>{for(let i=0;i<3;i++)ring(S.mx,S.my,12,100+i*45,0.55,i%2?COL.white:RELIC_COL,2,{delay:i*0.07,a:1});sfx('chord');});}};}
function rollCards(kind){const keys=Object.keys(SKILLS).filter(id=>skillOpen(id)&&!cardOff('skill:'+id)),wk=a=>wshuffle(a,id=>homeW(SKILLS[id].el));
  if(kind==='rope')return ropeOpts();
  if(kind==='curse')return abCurseCards();
  if(kind==='relic')return shuffle(RELICS.filter(r=>!run.relics[r.id]&&elOpen(r.el)&&!cardOff('relic:'+r.id))).slice(0,3).map(relicOpt);
  if(kind==='skill1')return wk(keys).slice(0,3).map(id=>skillOpt(id,'E'));
  if(kind==='skill2')return wk(keys.filter(id=>!run.skills.some(s=>s.id===id))).slice(0,3).map(id=>skillOpt(id,'Q'));
  if(kind==='evolve'){const ev0=run.skills.filter(s=>s.evo<EVO_MAX);if(slot3()&&run.skills.length===2&&(!ev0.length||Math.random()<0.5)){const nw=wk(keys.filter(id=>!run.skills.some(s=>s.id===id))).slice(0,3);if(nw.length)return nw.map(id=>skillOpt(id,'R'));}if(run.skills.length<2)return wk(keys.filter(id=>!run.skills.some(s=>s.id===id))).slice(0,3).map(id=>skillOpt(id,run.skills.length?'Q':'E'));const ev=run.skills.filter(s=>s.evo<EVO_MAX).map(evoOpt);return ev.length?ev:rollLevel(true);}
  return rollLevel(kind==='prism');}
const CARD_TITLE={level:'레벨 업',evolve:'보물상자',prism:'프리즘 보상',relic:'유물 선택',skill1:'스킬 선택',skill2:'스킬 선택',rope:'달빛 교신',curse:'심연의 저주'};
function openCard(kind){if(kind==='skill2'&&run.skills.length>=2)kind='level';const opts=rollCards(kind);
  if(!opts.length){nextCard();return;}
  if(kind==='level'&&arcOn('fool')){foolPick(opts);nextCard();return;}
  S.cardKind=kind;S.cardOpts=opts;S.sealMode=false;S.down=false;S.click=false;setState(kind==='skill1'?'SKILL_PICK':'CARD');renderCards();}
function renderCards(){const k=S.cardKind,row=$('cRow');$('cTitle').textContent=CARD_TITLE[k];
  $('cSub').textContent=k==='level'?'LV '+run.level+' — 카드 한 장을 고르세요':k==='evolve'?(S.cardOpts[0]&&S.cardOpts[0].tag.indexOf('스킬')===0?'새 스킬을 고르세요':S.cardOpts[0]&&S.cardOpts[0].cls==='skill'?'스킬을 한 단계 강화한다':'모든 스킬이 정점 — 기술 카드 한 장'):k==='relic'?Z().name+' 진입 — 유물 하나를 고르세요':k==='curse'?'심연 등급 '+abG()+' — 저주 하나를 반드시 받아야 한다':k==='rope'?'하늘 너머에서 신호가 닿았다 — 응답 하나를 고르세요':'기술 카드 한 장';
  row.innerHTML='';row.classList.remove('sealing');row.classList.toggle('n4',S.cardOpts.length>=4);
  S.picking=false;S.sealMode=false;
  S.cardOpts.forEach((o,i)=>{const el=document.createElement('div');el.className='card ui '+o.cls;el.style.animationDelay=(i*CONFIG.CARD_STAGGER)+'ms';if(o.color)el.style.setProperty('--cc',o.color);
    const ic=o.icol||o.color||'#dfeaf5',rg=hexRgb(ic.length===7?ic:'#dfeaf5');el.style.setProperty('--ic',ic);el.style.setProperty('--ig','rgba('+rg.join(',')+',.22)');
    el.innerHTML='<div class="tag">'+o.tag+'</div><div class="kn num">'+(i+1)+'</div>'+(o.rar?'<div class="rar">'+o.rar+'</div>':'')+'<div class="art">'+(o.el?elBadge(o.el):'')+icon(o.ic)+'</div><div class="nm">'+o.name+'</div><div class="en">'+o.en+'</div><div class="ds">'+o.desc+'</div><div class="dl num">'+o.delta+'</div>';
    el.addEventListener('click',()=>chooseCard(i));el.addEventListener('pointerenter',()=>sfx('hover'));row.appendChild(el);});
  $('cFoot').innerHTML=cardFoot();S.cardAt=S.rt;}
function chooseCard(i){if(S.state!=='CARD'&&S.state!=='SKILL_PICK')return;if(S.picking||S.rt-S.cardAt<CONFIG.CARD_LOCK)return;const o=S.cardOpts[i];if(!o)return;if(S.sealMode){sealCard(i);return;}
  S.picking=true;sfx(o.cls.indexOf('evo')>=0||o.cls.indexOf('legend')>=0?'chord':'select');
  const els=$('cRow').children;for(let k=0;k<els.length;k++)els[k].classList.add(k===i?'pick':'gone');
  setTimeout(()=>{S.picking=false;if(S.state!=='CARD'&&S.state!=='SKILL_PICK')return;o.apply();nextCard();},230);}
function nextCard(){if(run.cardQ.length)openCard(run.cardQ.shift());else{S.cardOpts=[];setState('PLAYING');}}
function rerollCards(){const k=S.cardKind;if(S.picking||S.state!=='CARD'||(k!=='level'&&k!=='prism')||run.rerolls<=0||S.rt-S.cardAt<CONFIG.CARD_LOCK)return;run.rerolls--;S.cardOpts=rollCards(k);sfx('select');renderCards();}
