'use strict';
/* ABYSS LANTERN — 심연 등급 ABYSS GRADE 1–10 (5단계)
   - 우주 맵(5번째)을 한 번 깨면 열린다 (CONFIG.MAPS_OPEN이면 처음부터).
   - 등급 효과는 누적된다. 보상(진주·별가루)은 등급마다 +15%.
   - 등급 5, 10을 처음 깨면 등불 색이 하나씩 열린다.
   - 저장: meta.abyss = {best, sel, lamp, lamps}. 잠수 시작 때 run.grade = sel. */
const AB={mob1:0.1,boss:0.15,bossSpd:0.1,heal:0.5,rb:1.3,rbHp:1.2,spd:0.1,chest:0.75,mob9:0.25,shade:0.8,rew:0.15,max:10};
const AB_TXT=['','몬스터 체력 +10%','보스 체력 +15% · 보스 패턴 속도 +10%','레벨업 회복량 −50%','무지개 상자 확률 ×1.3 · 무지개 상자와 수호자 체력 +20%','몬스터 이동 속도 +10%',
  '구역이 바뀔 때마다 저주 하나를 반드시 받는다','보물상자가 덜 나온다','보스가 처음부터 후반 패턴을 쓴다','몬스터 체력 +25% 추가','쓰러진 보스가 한 번 되살아난다 — 심연의 그림자'];
const LAMPS={gold:{name:'황금 등불',c:'#ffd98a',f:'#ffd98a',need:0},blue:{name:'심해 청등',c:'#8fd3ff',f:'#c8ecff',need:5},violet:{name:'심연 백등',c:'#d8c8ff',f:'#f4f0ff',need:10}};

function abOpen(){return!!CONFIG.MAPS_OPEN||(meta.mapClear[4]||0)>0;}
function abMeta(){if(!meta.abyss)meta.abyss={best:0,sel:0,lamp:'gold',lamps:{}};return meta.abyss;}
function abMaxSel(){return CONFIG.MAPS_OPEN?AB.max:Math.min(AB.max,abMeta().best+1);}
function abG(){return run&&!run.title?run.grade||0:0;}
function abMobHp(){const g=abG();return(g>=1?1+AB.mob1:1)*(g>=9?1+AB.mob9:1);}
function abMobSpd(){return abG()>=5?1+AB.spd:1;}
function abBossHp(){return abG()>=2?1+AB.boss:1;}
function abBossSpd(){return abG()>=2?1+AB.bossSpd:1;}
function abHeal(){return abG()>=3?AB.heal:1;}
function abRainbow(){return abG()>=4?AB.rb:1;}
function abRbHp(){return abG()>=4?AB.rbHp:1;}
function abChest(){return abG()>=7?1/AB.chest:1;}
function abHalf(){return abG()>=8;}
function abRew(){return 1+AB.rew*abG();}
function abStart(){run.grade=abOpen()?clamp(abMeta().sel|0,0,abMaxSel()):0;
  if(run.grade>0)schedule(2.6,()=>toast('심연 등급 '+run.grade+' · 보상 ×'+abRew().toFixed(2)));}
/* 6등급: 구역이 바뀌면 저주 카드 (건너뛸 수 없다) */
function abZone(){if(abG()>=6&&abCursePool().length)queueCard('curse');}
function abCursePool(){return CURSES.filter(d=>!run.curses[d.id]&&elOpen(d.el));}
function abCurseCards(){return shuffle(abCursePool()).slice(0,3).map(curseOpt);}
/* 10등급: 심연의 그림자 — 보스가 한 번 되살아난다 */
function abShade(b){if(abG()<10||run.endless||b.shade||run.title)return false;const B=CONFIG.BOSS;
  b.shade=true;b.hp=b.maxHp*AB.shade;b.enr=false;b.t=B.rise;b.flash=0.3;b.shT=0;
  shake(0.9);flash(0.35);sfx('roar');run.hitstop=Math.max(run.hitstop,0.08);run.vign=Math.max(run.vign,0.8);
  for(let i=0;i<6;i++)ring(b.x,b.y,40,Math.max(W,H)*0.55,0.9,i%2?'#8a5aff':'#c8b0ff',3,{a:1,delay:i*0.1});
  for(let k=0;k<60;k++){const a=rnd(TAU),s=rnd(80,320);part(b.x+Math.cos(a)*B.rx*0.6,b.y+Math.sin(a)*B.ry*0.6,Math.cos(a)*s,Math.sin(a)*s-60,rnd(0.8,1.6),k%3?'#7a4aff':'#d8c8ff',rnd(1.5,3),1.4,-30);}
  banner('심연의 그림자 ABYSSAL SHADE','쓰러진 '+MAP().lord+'의 그림자가 다시 일어선다',2.6);return true;}
function drawShadeOv(){const b=run.boss;if(!b||!b.shade||b.fade<=0)return;const c=ctx,B=CONFIG.BOSS,t=run.clock,a=b.dead?b.fade:1;
  c.save();c.globalCompositeOperation='source-over';c.globalAlpha=0.32*a;const g=c.createRadialGradient(b.x,b.y,B.ry*0.2,b.x,b.y,B.rx*1.3);g.addColorStop(0,'rgba(10,4,24,0.9)');g.addColorStop(1,'rgba(10,4,24,0)');c.fillStyle=g;
  c.beginPath();c.ellipse(b.x,b.y,B.rx*1.3,B.ry*1.3,0,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';dg('#7a4aff',b.x,b.y,B.rx*1.7,0.22*a);
  c.lineCap='round';c.strokeStyle='#9a6aff';c.lineWidth=2;for(let k=0;k<10;k++){const x0=b.x+(k/9-0.5)*B.rx*1.6,ph=t*1.4+k*1.3,h=60+30*Math.sin(ph*0.7);
    c.globalAlpha=0.22*a;c.beginPath();c.moveTo(x0,b.y-B.ry*0.5);c.bezierCurveTo(x0+Math.sin(ph)*18,b.y-B.ry*0.5-h*0.4,x0-Math.sin(ph*1.3)*22,b.y-B.ry*0.5-h*0.8,x0+Math.sin(ph*0.8)*10,b.y-B.ry*0.5-h);c.stroke();}
  c.globalAlpha=0.5*a*(0.7+0.3*Math.sin(t*3));c.strokeStyle='#c8b0ff';c.lineWidth=1.4;c.setLineDash([4,10]);c.lineDashOffset=-t*30;c.beginPath();c.ellipse(b.x,b.y,B.rx*1.12,B.ry*1.12,0,0,TAU);c.stroke();c.setLineDash([]);c.lineCap='butt';c.restore();}
/* 클리어 기록 · 등불 색 해금 */
function abClear(){const g=abG(),A=abMeta();if(g<=0)return'';let msg='';if(g>A.best){A.best=g;msg='심연 등급 '+g+' 첫 돌파';}
  for(const k in LAMPS){const L=LAMPS[k];if(L.need>0&&g>=L.need&&!A.lamps[k]){A.lamps[k]=1;msg+=(msg?' · ':'')+'등불 색 해금: '+L.name;}}
  if(A.sel===g&&g<AB.max&&g>=A.best)A.sel=Math.min(AB.max,g+1);return msg;}
function lampOpen(k){return k==='gold'||!!abMeta().lamps[k];}
function lamp(){const k=abMeta().lamp;return LAMPS[lampOpen(k)?k:'gold'];}
/* 여정 선택 화면 */
function renderAbyss(){const row=$('abRow');if(!row)return;const on=abOpen();show(row,on);if(!on)return;const A=abMeta(),mx=abMaxSel();if(A.sel>mx)A.sel=mx;
  let h='<div class="abH">심연 등급 ABYSS GRADE'+(A.best?' · 최고 '+A.best:'')+'</div><div class="abG">';
  for(let g=0;g<=AB.max;g++){const lk=g>mx;h+='<button class="abB ui'+(A.sel===g?' on':'')+(lk?' lock':'')+'"'+(lk?'':' data-a="ab:g:'+g+'"')+'>'+(g?g:'—')+'</button>';}
  h+='</div><div class="abD">'+abDesc(A.sel)+'</div><div class="abL"><span>등불 색</span>';
  for(const k in LAMPS){const L=LAMPS[k],op=lampOpen(k);h+='<button class="abS ui'+(A.lamp===k&&op?' on':'')+(op?'':' lock')+'" style="--lc:'+L.c+'" title="'+(op?L.name:'심연 등급 '+L.need+' 클리어 시 해금')+'"'+(op?' data-a="ab:l:'+k+'"':'')+'></button>';}
  h+='<span class="abN">'+lamp().name+'</span></div>';row.innerHTML=h;}
function abDesc(g){if(!g)return'<b>등급 없음</b> — 평소의 심연. 다섯 맵을 모두 깬 뒤 더 깊이 내려갈 수 있다.';
  const cur=AB_TXT[g],prev=[];for(let i=1;i<g;i++)prev.push(i);
  return'<b>등급 '+g+'</b> — '+cur+(prev.length?'<br><span class="abP">누적: '+prev.map(i=>AB_TXT[i].split(' — ')[0]).join(' · ')+'</span>':'')+'<br><i>보상 ×'+(1+AB.rew*g).toFixed(2)+(g>=5&&!abMeta().lamps.blue?' · 첫 클리어 시 등불 색 해금':g>=10&&!abMeta().lamps.violet?' · 첫 클리어 시 등불 색 해금':'')+'</i>';}
function abAct(a){const A=abMeta(),p=a.split(':');if(p[1]==='g'){const g=clamp(+p[2]|0,0,abMaxSel());A.sel=g;}else if(p[1]==='l'&&LAMPS[p[2]]&&lampOpen(p[2]))A.lamp=p[2];saveMeta();renderAbyss();}
function abPause(){const g=abG();if(!g)return'';return'<h3>심연 등급 ABYSS GRADE '+g+'</h3>'+prow('보상 ×'+abRew().toFixed(2),AB_TXT.slice(1,g+1).map(s=>s.split(' — ')[0]).join(' · '));}
