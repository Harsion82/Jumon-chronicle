"use strict";
/* =====================================================================
   영입 장수 전용 전설 무기 — 장수를 모실 때 함께 들고 옴(자동 착용)
   · 아이템 레벨 = 그 장수 레벨(최대 120), 기본 능력 = 같은 레벨 전설 100% + 고정 옵션(Lv60 기준값, fixScale로 레벨 따라 성장) + 전용 고유 발동
   · 그 장수만 쓸 수 있음 · 팔기 불가
   · 새 장수: HIRE_WPN에 한 줄 + WPROC에 발동 하나
   ===================================================================== */
const HIRE_WPN={
  hw_kimsin:{gen:'kimsin',name:'성문지기 환두대도',slot:'weapon',type:'sword',icon:['icons_ks',3,1],proc:'kswave',
    fixed:{atkPct:16,crit:6,critDmg:22,skillDmg:12,lifesteal:3},
    desc:'고리 손잡이에 붉은 매듭을 단 곧은 쇠칼. 무너진 성문 앞에서 끝까지 내려놓지 않았던 칼이다.'},
  hw_saja:{gen:'saja',name:'왕명의 쇠사슬',slot:'weapon',type:'fan',icon:['icons_sj',3,1],proc:'sjname',
    fixed:{atkPct:16,skillDmg:14,cdr:5,acc:6,killHeal:2},
    desc:'끝에 청동 방울을 단 검은 쇠사슬. 방울이 울리면 이름이 불린 자는 돌아서지 못한다.'}};
WPROC.sjname={n:'이름을 부르다',ch:10,cd:5,fx:['fx_sj',0],sfx:'sj_chain',d:'맞은 적에게 표식 — 4초 동안 받는 피해 +20% · 표식 중에 쓰러지면 둘레 아군 체력 회복'};
WPROC.kswave={n:'만검의 메아리',ch:8,cd:5,fx:['fx_ks',0],sfx:'ks_dash',d:'대상 ×3.2 + 앞쪽 부채꼴(130) 적 모두 ×1.4 · 김신의 일섬 재사용 1초 감소'};
function hwLv(id){const g=S&&S.gens&&S.gens[HIRE_WPN[id].gen];return Math.max(1,Math.min(120,g?g.lv:1))}
function hwRefresh(){if(!S)return;for(const id in HIRE_WPN){const P=HIRE_WPN[id];const lv=hwLv(id);const B=itemBase(P.slot,P.type,lv);const base={};
  for(const k in B.mods)base[k]=Math.round(B.mods[k]*10)/10;const nm=GEN[P.gen]?GEN[P.gen].name:'';
  const T=ITEMS[id]||(ITEMS[id]={});Object.assign(T,{name:'✦ '+P.name,slot:P.slot,type:P.type,grade:5,price:0,special:true,hireItem:P.gen,ilvl:lv,
    mods:{...base,...fixScale(P.fixed,lv)},fixed:null,icon:P.icon,wproc:P.proc,wpm:1,base:`Lv${lv} ${nm} 전용`,
    desc:P.desc+`\n✦ ${nm} 전용 전설 · ${nm} 레벨이 오르면 함께 강해짐 · 팔 수 없음`})}}
try{hwRefresh()}catch(e){}
/* 아이콘(장수 아이콘 시트의 칸) */
const _iconHTMLHW=iconHTML;iconHTML=function(id,sz=32){const ic=typeof id==='string'?iconOf(id):id;
  if(ic&&typeof ic[0]==='string'&&/^icons_(ks|sj)$/.test(ic[0]))return`<i class="ico" style="width:${sz}px;height:${sz}px;image-rendering:auto;border-radius:4px;box-shadow:0 0 6px #ff9a2a;background-image:url(${ASSET_LIST[ic[0]]});background-position:-${ic[1]*sz}px -${ic[2]*sz}px;background-size:${4*sz}px auto"></i>`;
  return _iconHTMLHW(id,sz)};
/* 그 장수만 */
const _canEquipHW=canEquip;canEquip=function(key,id){const P=HIRE_WPN[id];if(P){hwRefresh();return key===P.gen}return _canEquipHW(key,id)};
const _sellItemHW=sellItem;sellItem=function(uid){const i=invItem(uid);if(i&&HIRE_WPN[i.id]){toast('영입 장수 전용 무기는 팔 수 없어요');return false}return _sellItemHW(uid)};
const _genModsHW=genMods;genMods=function(key){try{if(GEN[key]&&GEN[key].hire)hwRefresh()}catch(e){}return _genModsHW(key)};
const _renderCastleHW=renderCastle;renderCastle=function(...a){try{hwRefresh()}catch(e){}return _renderCastleHW(...a)};
/* 모실 때 들고 옴 */
function hwGive(k){const id=Object.keys(HIRE_WPN).find(i=>HIRE_WPN[i].gen===k);if(!id||S.inv.some(i=>i.id===id))return null;hwRefresh();
  const uid=grantItem(id);try{const g=S.gens[k];if(g&&g.eq){g.eq.weapon=uid}}catch(e){}saveGame();return id}
const _hireJoinHW=hireJoin;hireJoin=function(k){_hireJoinHW(k);hwGive(k)};
/* 이미 모신 저장에도 */
window.addEventListener('load',()=>setTimeout(()=>{try{for(const id in HIRE_WPN){const k=HIRE_WPN[id].gen;if(S&&S.joined&&S.joined.includes(k))hwGive(k)}}catch(e){}},1200));
/* 발동: 만검의 메아리 */
const _wpFireHW=wpFire;wpFire=function(src,t){const p=src.wproc;
  if(p&&p.id==='sjname'){const P=WPROC.sjname;src.wpT=W.time+P.cd;W.wpCount=(W.wpCount||0)+1;S.achWp=(S.achWp||0)+1;sfx(P.sfx);
    if(IMG.fx_sj)spFx('fx_sj',0,t.x,t.y-28,130,.6,{a:.85});pushText(t.x,t.y-62,'◆ '+P.n,'#9fc4ff',true);t._sjMark=W.time+4;t._sjMarkBy=src;return}
  if(!p||p.id!=='kswave')return _wpFireHW(src,t);
  const P=WPROC.kswave;const A=atkOf(src)*(p.m||1);const o={proc:true,sure:true,wproc:true};src.wpT=W.time+P.cd;W.wpCount=(W.wpCount||0)+1;S.achWp=(S.achWp||0)+1;
  const a=Math.atan2(t.y-src.y,t.x-src.x);if(IMG.fx_ks)spFx('fx_ks',0,src.x+Math.cos(a)*70,src.y+Math.sin(a)*60-16,240,.45,{a:.95,rot:a});
  sfx(P.sfx);pushText(src.x,src.y-58,'◆ '+P.n,'#ffd36a',true);
  damage(src,t,A*3.2,o);for(const e of wpFoes(src,src.x,src.y,130)){if(e===t)continue;const b=Math.atan2(e.y-src.y,e.x-src.x);let d=Math.abs(b-a);if(d>Math.PI)d=2*Math.PI-d;if(d<.9)damage(src,e,A*1.4,o)}
  if(src.gen==='kimsin')src.skillT=Math.max(0,(src.skillT||0)-1)};

/* 이름을 부르다: 표식 — 받는 피해 +20%, 표식 중 쓰러지면 둘레 아군 회복 */
const _damageHW=damage;damage=function(src,t,base,opt={}){const mk=t&&t._sjMark>W.time&&!t.dead;const r=_damageHW(src,t,mk?base*1.2:base,opt);
  try{if(mk&&t.dead){const K=t._sjMarkBy;t._sjMark=0;for(const a of W.units)if(!a.dead&&K&&a.team===K.team&&dist(a,t)<200)healUnit(a,a.maxhp*.04)}}catch(e){}return r};
