'use strict';
/* ABYSS LANTERN — 런 상태 · 스케줄러 · 공용 계산식 */
/* ============ 5. 런 상태 / 스케줄러 ============ */
let W=0,H=0,DPR=1,cv=null,ctx=null;
const S={keys:{},state:'TITLE',mx:0,my:0,down:false,click:false,pmul:1,fpsT:0,fpsN:0,last:0,rt:0,cardAt:0,cardKind:null,cardOpts:[],shopFrom:'TITLE',fatal:false,resAt:0,resVals:[],snow:[[],[]],toastQ:[],toastEnd:0};
let run=null;
function need(L){return Math.max(1,Math.round(CONFIG.LEVEL.base*Math.pow(CONFIG.LEVEL.growth,L-1)));}
function resetRun(title){
  const E=CONFIG.EVENT,lmax=CONFIG.LANTERN.max+CONFIG.LANTERN.metaWick*meta.up.wick;
  run={title:!!title,time:0,clock:0,level:1,lumens:0,kills:0,noteIdx:0,noteT:0,
    lantern:lmax,lanternMax:lmax,lanternLag:lmax,
    stats:{bright:0,wide:0,flash:0,sear:0,strobe:0,absorb:0,amp:0,recharge:0,wick:0},
    techs:{},syn:{},skills:[],fusion:null,fusionReady:false,mobIdx:0,mobOn:{plankton:true},chestSeen:false,j:0,kb:0,kbT:0,hsAt:-9,anglers:0,anglerAt:0,bossKind:-1,curses:{},endless:false,endT0:0,nextBoss:0,bossKills:0,paid:0,killsPaid:0,guardKills:0,gIdx:0,guard:null,newAch:[],relics:{},hungry:0,pulseN:0,starT:4,rerolls:1+meta.up.reroll,
    creatures:[],parts:[],rings:[],motes:[],nums:[],sparks:[],bolts:[],rays:[],beams:[],vortex:[],zones:[],flares:[],charges:[],bites:[],waves:[],schools:[],fireflies:[],suns:[],shards:[],slines:[],pillars:[],glows:[],marks:[],sonars:[],whales:[],baits:[],vines:[],briars:[],vblooms:[],vroots:[],seeds:[],sproj:[],wisps:[],lflowers:[],spirits:[],cages:[],tornados:[],tfall:[],hail:[],storms:[],smarks:[],sbolts:[],scorch:[],feathers:[],srays:[],rtrail:[],stormEvo:-1,miniN:0,shK:1,blades:[],mtrails:[],glades:[],dews:[],refls:[],moths:[],mdust:[],mgrains:[],catchFx:null,mothBuff:0,shq:[],shades:[],mph:{t:0,i:-1,w:[0,0,0,0]},ward:{n:0,t:0},clickAt:-9,rope:null,ropeZ:-1,ropeAt:-1,pearlX:0,arcana:'',arcT:1,chStill:0,elixT:0,elixZ:-1,wolf0:0,wolfWas:false,mirN:0,stc:0,tailT:0,cspd:0,tpx:S.mx,tpy:S.my,tpx0:S.mx,tpy0:S.my,rushT:0,veilT:0,veilCd:0,eggT:0,egg:{x:S.mx,y:S.my},bird:null,sealed:{},seals:CONFIG.SKY.seals+(meta.up.seal||0),
    wx:{cur:'clear',nxt:null,t:CONFIG.SKY.wxT,bl:0,wind:rnd(TAU),bolt:CONFIG.SKY.stormT,cx:0,bk:0},vineEvo:-1,wispEvo:-1,harm:{},huntS:[],huntN:0,stillT:0,ax:0,ay:0,briarK:0,thornCd:0,cageT:CONFIG.FOREST.spiritFirst,markN:0,snrEvo:-1,capB:0,evoDry:0,buffMax:{},
    sched:[],aoeQ:[],buffs:{bounty:0,overheat:0,rapids:0,sun:0},
    pulseT:0,lastPulse:-9,pulseAnim:0,absorbPulse:0,lumFlash:0,
    zone:0,prevZone:0,zoneT:9,
    ev:{dev:E.dev[0],prism:rnd(E.prism[0],E.prism[1]),clam:E.clam[0],group:E.group[0]},groupAlt:0,
    lastLevelAt:0,paceCd:0,dmgLog:[],dmgSec:0,
    boss:null,trauma:0,flash:0,hitstop:0,cardDelay:-1,cardQ:[],dying:-1,ending:-1,endRings:0,endMotes:0,ended:false,cleared:false,emberUsed:false,
    depthT:T.depthCd[0],beaconA:0,beaconT:0,trail:[],chainSeq:1,normalCount:0,infected:0,moteFrame:0,lastMote:null,
    sil:{t:rnd(6,14),on:false,x:0,y:0,dir:1,sc:1},vign:0,hurtFx:0,bannerHold:0
  };
  spaceRunInit(run);efRunInit(run);
  for(let i=0;i<30;i++)run.dmgLog.push({});
  useMap(clamp(S.map||0,0,MAPS.length-1));run.wIdx=0;const n=title?CONFIG.SPAWN.title:CONFIG.WAVES.on?CONFIG.WAVES.list[0].n:CONFIG.SPAWN.base;for(let i=0;i<n;i++)spawnNormal(true);
}
function schedule(d,fn){run.sched.push({at:run.clock+d,fn:fn,sh:run.shK,own:run.holdOwner||null,done:false});}
function runSched(){const s=run.sched,n=s.length;let any=false;for(let i=0;i<n;i++){const e=s[i];if(!e.done&&e.at<=run.clock){e.done=true;any=true;const f=e.own?()=>holdTag(e.own,e.fn):e.fn;if(e.sh&&e.sh!==1)shCtx(e.sh,f);else f();}}if(any)run.sched=run.sched.filter(e=>!e.done);}
function tl(id){return run.techs[id]||0;}
function toast(t){S.toastQ.push(ko(t));}
function toastTick(){if(S.rt<S.toastEnd||!S.toastQ.length)return;const el=$('toast');el.textContent=S.toastQ.shift();el.classList.remove('show');void el.offsetWidth;el.classList.add('show');S.toastEnd=S.rt+2.8;sfx('buff');}
function checkAch(){let any=false;for(let i=0;i<ACH.length;i++){const a=ACH[i];if(meta.ach[a.id])continue;let ok=false;try{ok=!!a.ok();}catch(e){ok=false;}
    if(ok){meta.ach[a.id]=1;meta.pearls+=a.pearl;run.newAch.push(a);toast('업적 달성 · '+a.name+'  (+'+a.pearl+' 진주)');any=true;}}if(any)saveMeta();}
function discover(kind,id){if(meta.codex[kind][id])return;meta.codex[kind][id]=1;saveMeta();}
function calcP(){return fin(CONFIG.PULSE.dmg*(1+0.25*run.stats.bright)*(1+0.08*meta.up.flame)*(run.buffs.overheat>0?1.5:1)*(run.relics.glass?CONFIG.RELIC.glassDmg:1)*(1+run.hungry)*(run.curses.pact?CONFIG.CURSE.pactDmg:1)*forestP()*moonP()*spaceP(),1);}
function skillMul(){return 1+0.25*run.stats.amp;}
function pulseR(){return CONFIG.PULSE.radius*(1+0.15*run.stats.wide)*(run.curses.frenzy?CONFIG.CURSE.frenzyR:1)*forestPulseR()*moonPulseR();}
function critCh(){return CONFIG.PULSE.crit+0.06*run.stats.flash+(run.curses.dark?CONFIG.CURSE.darkCrit:0)+moonCritCh()+spaceCrit();}
function critMul(){return(CONFIG.PULSE.critMul+0.4*run.stats.sear+moonCritAdd())*moonCritX();}
function pulseInt(){return Math.max(0.04,CONFIG.PULSE.interval*(1-0.1*run.stats.strobe)*(run.curses.frenzy?CONFIG.CURSE.frenzyInt:1)*skyPulseInt()*moonPulseInt());}
function cdMul(){return Math.max(0.3,1-0.07*run.stats.recharge)*(run.relics.chrono?CONFIG.RELIC.chronoCd:1)*forestCd()*skyCd()*moonCd()*spaceCd();}
function lumMul(){return(1+0.12*run.stats.absorb)*(1+0.06*meta.up.absorb)*(run.buffs.bounty>0?2:1)*(run.relics.gill?CONFIG.RELIC.gillLum:1)*(run.curses.greed?CONFIG.CURSE.greedLum:1)*forestLum()*skyLum()*moonLum()*spaceLum();}
function stDps(){return fin(calcP()*(1+Math.min(1,critCh())*(critMul()-1))/pulseInt(),1);}
function dps30(){let s=0;for(let i=0;i<30;i++){const b=run.dmgLog[i];for(const k in b)s+=b[k];}return fin(s/clamp(run.time,3,30));}
function logDmg(src,v){if(run.title)return;const b=run.dmgLog[run.dmgSec%30];b[src]=(b[src]||0)+fin(v);}
