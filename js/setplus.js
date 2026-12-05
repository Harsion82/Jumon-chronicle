"use strict";
/* =====================================================================
   전용 장비 보호 + 해돋이 세트 고유 효과
   ① 전용 장비(해돋이 세트 · 영입 장수 전용 무기)는 주인만 착용 — 다른 경로(무기 계열 확장 등)로도 못 낌
   ② 자동 장착(이 장수만 · 장수 전원 · 전체)은 전용 장비를 건드리지 않음
      · 차고 있는 전용 장비는 그 칸 그대로 · 벗어 둔 전용 장비도 자동으로 끼우지 않음
   ③ 해돋이 세트 4부위를 모두 차면 세트 고유 효과 「삼족오 강림」
   ===================================================================== */
function exclOwners(id){if(typeof SET_PIECES!=='undefined'&&SET_PIECES[id])return SET_PIECES[id].who;
  if(typeof HIRE_WPN!=='undefined'&&HIRE_WPN[id])return[HIRE_WPN[id].gen];return null}
const _canEquipEX=canEquip;canEquip=function(key,id){const w=exclOwners(id);if(w){if(!w.includes(key))return false}return _canEquipEX(key,id)};

/* 자동 장착: 전용 장비 고정 */
let AEQ_LOCK=null;
const _slotFitsEX=slotFits;slotFits=function(r,slot,id){if(AEQ_LOCK&&r.g){const L=AEQ_LOCK[r.g];
    if(L&&L[slot])return id===L[slot].id&&_slotFitsEX(r,slot,id);
    if(exclOwners(id))return false}
  else if(AEQ_LOCK&&exclOwners(id))return false;return _slotFitsEX(r,slot,id)};
const _autoEquipEX=autoEquip;autoEquip=function(mode){const lock={};
  for(const k in S.gens){const e=S.gens[k]&&S.gens[k].eq;if(!e)continue;for(const s in e){const i=e[s]&&invItem(e[s]);if(i&&exclOwners(i.id))(lock[k]=lock[k]||{})[s]={uid:i.uid,id:i.id}}}
  AEQ_LOCK=lock;let r;try{r=_autoEquipEX(mode)}finally{AEQ_LOCK=null}
  /* 혹시 자리가 바뀌었으면 되돌림 */
  for(const k in lock)for(const s in lock[k]){const uid=lock[k][s].uid;for(const g in S.gens){const e=S.gens[g]&&S.gens[g].eq;if(!e)continue;for(const x in e)if(e[x]===uid&&!(g===k&&x===s))e[x]=null}S.gens[k].eq[s]=uid}
  saveGame();return r};

/* ---------- 해돋이 세트 고유 효과: 삼족오 강림 ---------- */
const SUN_FULL={n:'삼족오 강림',first:8,cd:25,r:220,mul:2.5,heal:8,buff:12,buffT:8,
  d:'전투 8초 뒤부터 25초마다 삼족오가 내려와 둘레 220의 적에게 공격력 ×2.5 불 피해 + 3초 화상, 둘레 아군 체력 8% 회복 · 8초 동안 공격력 +12%.\n또 전투마다 한 번, 주원의 체력이 30% 아래로 떨어지면 「해의 가호」 — 체력 30% 회복 · 3초 동안 피해를 받지 않음.'};
function sunFull(key){try{return(key==='leon'||key==='leon_bow')&&setCount(key)>=4&&setLv()>=SET_FULL_LV}catch(e){return false}}
const _setTailEX=setTail;setTail=function(lv){return _setTailEX(lv)+`\n◈ 4부위 세트 고유 효과 「${SUN_FULL.n}」 (주원 Lv${SET_FULL_LV}부터) — `+SUN_FULL.d.replace('\n',' ')};
function sunCast(u){if(!W||W.over||u.dead)return;const P=SUN_FULL,A=atkOf(u);
  sfx('pr_firebird');sfx('ult');W.shake=.5;pushText(u.x,u.y-104,'☀ '+P.n+'!','#ffcf4a',1);
  spFx('fx_proc',3,u.x,u.y-70,340,1.1,{a:.95});W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#ffb02a',r:P.r});
  W.delayed.push({t:.35,f:()=>{if(!W||W.over||u.dead)return;
    for(const e of W.units)if(!e.dead&&e.team!==u.team&&dist(e,u)<P.r+(e.r||10)){damage(u,e,A*P.mul,{skill:true,sure:true,noBurn:true});e.burnT=3;e.burnDps=A*.25;e.burnSrc=u}
    for(const a of W.units)if(!a.dead&&a.team===u.team&&dist(a,u)<P.r+20){healUnit(a,a.maxhp*P.heal/100);addBuff(a,'atkPct',P.buff,P.buffT,'suncrow')}}})}
const _updateEX=update;update=function(dt){_updateEX(dt);try{if(!W||W.over)return;
  for(const u of W.units){if(u.dead||u.team!==0||(u.gen!=='leon'&&u.gen!=='leon_bow'))continue;
    if(u._sunFull===undefined){u._sunFull=sunFull(u.gen);u._sunAt=W.time+SUN_FULL.first;u._sunSave=false}
    if(!u._sunFull)continue;
    if(W.time>=u._sunAt){u._sunAt=W.time+SUN_FULL.cd;sunCast(u)}}}catch(e){}};
const _damageEX=damage;damage=function(src,t,base,opt={}){
  if(t&&t._sunInv>W.time&&!t.dead)return 0;
  const r=_damageEX(src,t,base,opt);
  try{if(t&&t._sunFull&&!t._sunSave&&!t.dead&&t.hp>0&&t.hp/t.maxhp<.3){t._sunSave=true;t._sunInv=W.time+3;healUnit(t,t.maxhp*.3);sfx('buff');
    pushText(t.x,t.y-96,'☀ 해의 가호','#ffe27a',1);W.fx.push({k:'aura',x:t.x,y:t.y,t:0,c:'#ffd24a',follow:t,dur:3});W.fx.push({k:'ring',x:t.x,y:t.y-10,t:0,c:'#ffd24a',r:120})}}catch(e){}
  return r};
try{setRefresh()}catch(e){}
