'use strict';
/* ABYSS LANTERN — 공용 유틸 · 저장 데이터 */
/* ============ 2. 유틸 ============ */
const TAU=Math.PI*2;
const rnd=(a,b)=>b===undefined?Math.random()*(a===undefined?1:a):a+Math.random()*(b-a);
const rint=(a,b)=>Math.floor(rnd(a,b+1));
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const eOC=t=>1-Math.pow(1-clamp(t,0,1),3);
const eOE=t=>t>=1?1:1-Math.pow(2,-10*Math.max(0,t));
const fin=(v,d)=>Number.isFinite(v)?v:(d||0);
const $=id=>document.getElementById(id);
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=a[i];a[i]=a[j];a[j]=t;}return a;}
function hexRgb(h){const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255];}
function mixHex(a,b,t){const A=hexRgb(a),B=hexRgb(b);return'rgb('+Math.round(lerp(A[0],B[0],t))+','+Math.round(lerp(A[1],B[1],t))+','+Math.round(lerp(A[2],B[2],t))+')';}
function hsl2hex(h,s,l){const a=s*Math.min(l,1-l);const f=n=>{const k=(n+h/30)%12;const c=l-a*Math.max(-1,Math.min(k-3,9-k,1));return Math.round(255*c).toString(16).padStart(2,'0');};return'#'+f(0)+f(8)+f(4);}
const HUES=[];for(let i=0;i<12;i++)HUES.push(hsl2hex(i*30,0.95,0.7));
function fmt(n){return Math.round(fin(n)).toLocaleString('en-US');}
function fmtTime(s){s=Math.floor(fin(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function segDist(px,py,x1,y1,x2,y2){const dx=x2-x1,dy=y2-y1,l=dx*dx+dy*dy||1;const t=clamp(((px-x1)*dx+(py-y1)*dy)/l,0,1);return Math.hypot(px-x1-dx*t,py-y1-dy*t);}
function compact(a){let j=0;for(let i=0;i<a.length;i++){const o=a[i];if(!o.dead)a[j++]=o;}a.length=j;}
/* '이끼 거인 MOSS COLOSSUS' → '이끼 거인' (로마 숫자 · 숫자가 섞인 꼬리는 그대로) */
function ko(s){return String(s).replace(/\s+(?![IVX]+$)[A-Z][A-Z'’.&\- ]{2,}$/,'');}
function setT(el,s){if(el._t!==s){el._t=s;el.textContent=s;}}
function setW(el,p){const s=(clamp(fin(p),0,1)*100).toFixed(1)+'%';if(el._w!==s){el._w=s;el.style.width=s;}}
function show(el,on){el.classList.toggle('hide',!on);}

/* ============ 3. 메타 저장 ============ */
function metaDefault(){return{pearls:0,up:{flame:0,wick:0,absorb:0,reroll:0,eye:0,seal:0},best:{depth:0,level:0,clears:0},mute:false,shake:1,music:1,codex:{fusion:{},syn:{},relic:{},curse:{},guard:{},boss:{}},ach:{},totalKills:0,mapClear:{},lastMap:0,arc:{offS:{},offT:{}},arcana:{sel:'',sel2:'',un:{},wh:{}},stardust:0,chart:{deep:0,forest:0,sky:0,moon:0,star:0},abyss:{best:0,sel:0,lamp:'gold',lamps:{}}};}
function loadMeta(){const m=metaDefault();try{const s=JSON.parse(localStorage.getItem(CONFIG.SAVE_KEY));if(s&&typeof s==='object'){m.pearls=Math.max(0,Math.floor(fin(+s.pearls)));
  if(s.up)for(const k in m.up)m.up[k]=clamp(Math.floor(fin(+s.up[k])),0,5);
  if(s.best)for(const k in m.best)m.best[k]=Math.max(0,fin(+s.best[k]));
  if(s.codex&&typeof s.codex==='object')for(const k in m.codex){const o=s.codex[k];if(o&&typeof o==='object')for(const id in o)if(o[id])m.codex[k][id]=1;}
  if(s.ach&&typeof s.ach==='object')for(const id in s.ach)if(s.ach[id])m.ach[id]=1;m.totalKills=Math.max(0,fin(+s.totalKills));
  m.mute=!!s.mute;m.shake=[0,0.5,1].indexOf(+s.shake)>=0?+s.shake:1;m.music=[0,0.5,1].indexOf(+s.music)>=0?+s.music:1;
  if(s.mapClear&&typeof s.mapClear==='object')for(const k in s.mapClear)m.mapClear[k]=Math.max(0,Math.floor(fin(+s.mapClear[k])));m.lastMap=clamp(Math.floor(fin(+s.lastMap)),0,4);
  if(s.arc&&typeof s.arc==='object')for(const k of['offS','offT']){const o=s.arc[k];if(o&&typeof o==='object')for(const id in o)if(o[id])m.arc[k][id]=1;}
  if(s.arcana&&typeof s.arcana==='object'){if(typeof s.arcana.sel==='string')m.arcana.sel=s.arcana.sel;if(typeof s.arcana.sel2==='string')m.arcana.sel2=s.arcana.sel2;for(const k of['un','wh']){const o=s.arcana[k];if(o&&typeof o==='object')for(const id in o)if(o[id])m.arcana[k][id]=1;}}
  m.stardust=Math.max(0,Math.floor(fin(+s.stardust)));if(s.chart&&typeof s.chart==='object')for(const k in m.chart)m.chart[k]=clamp(Math.floor(fin(+s.chart[k])),0,5);
  if(s.abyss&&typeof s.abyss==='object'){const A=s.abyss;m.abyss.best=clamp(Math.floor(fin(+A.best)),0,10);m.abyss.sel=clamp(Math.floor(fin(+A.sel)),0,10);if(A.lamp==='gold'||A.lamp==='blue'||A.lamp==='violet')m.abyss.lamp=A.lamp;if(A.lamps&&typeof A.lamps==='object')for(const k of['blue','violet'])if(A.lamps[k])m.abyss.lamps[k]=1;}}}catch(e){}return m;}
function saveMeta(){try{localStorage.setItem(CONFIG.SAVE_KEY,JSON.stringify(meta));}catch(e){}}
let meta=loadMeta();
