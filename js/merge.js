"use strict";
/* =====================================================================
   대장간 「합성」 — 이름이 똑같은 장비 2개 → 한 등급 위 장비 1개
   · 노멀(접두사 1개, 예 「날카로운 쇠 장검」) 2개 → 희귀(접두사 2개, 「○○의 날카로운 … 장검」)
   · 희귀 2개 → 레어
   · 결과 아이템 레벨 = 지금 출전 장수 평균 레벨, 같은 부위·같은 종류
   · 원래 붙어 있던 옵션(접두사)은 그대로 이어받고(두 개 중 좋은 수치), 모자란 옵션만 새로 굴림 → 이름의 접두사 순서가 이어짐
   · 장착 중인 장비는 재료로 쓰지 않음 · 대장간 「한꺼번에」 줄에 「같은 이름 모두 합성」
   ===================================================================== */
const MG_MAXG=2;
function mgAvgLv(){try{if(typeof lvAvgDep==='function'){const v=lvAvgDep();if(v)return v}}catch(e){}return partyIlvl()}
function mgOk(it){return!!(it&&it.v3&&!it.uniq&&!it.special&&!it.setItem&&it.grade>=1&&it.grade<=MG_MAXG)}
function mgPartners(uid){const a=itemOf(uid);if(!mgOk(a))return[];return S.inv.filter(i=>i.uid!==uid&&!equippedBy(i.uid)&&ITEMS[i.id]&&mgOk(ITEMS[i.id])&&ITEMS[i.id].name===a.name&&ITEMS[i.id].grade===a.grade)}
function mgDrop(uid){const i=S.inv.find(x=>x.uid===uid);if(!i)return;S.inv=S.inv.filter(x=>x.uid!==uid);if(S.dyn&&S.dyn[i.id]&&!S.inv.some(x=>x.id===i.id))delete S.dyn[i.id]}
function mgMerge(uidA,uidB){const A=itemOf(uidA),B=itemOf(uidB);if(!mgOk(A)||!mgOk(B)||A.name!==B.name||equippedBy(uidB))return null;
  const g=A.grade+1,lv=mgAvgLv();const d=makeItem(A.slot,A.type,g,lv);
  /* 옵션 이어받기: A의 순서대로, 같은 옵션이면 더 좋은 품질 */
  const qOf=(it,k)=>{const r=(it.ra||[]).find(x=>x[0]===k);return r?r[1]:null};
  const keep=(A.ra||[]).map(([k,q])=>[k,Math.max(q,qOf(B,k)||0)]).sort((x,y)=>(x[0]==='reqDown')-(y[0]==='reqDown'));
  const want=Math.max(keep.length+1,(d.ra||[]).length);
  const fresh=(d.ra||[]).filter(([k])=>!keep.some(x=>x[0]===k));
  d.ra=[...keep,...fresh].slice(0,want);
  if(A.pre&&!d.pre)d.pre=A.pre;
  if(typeof recalc==='function')recalc(d);
  const nid=registerItem(d);mgDrop(uidA);mgDrop(uidB);const uid=grantItem(nid);
  S.mgN=(S.mgN||0)+1;saveGame();return uid}
/* 화면 */
const _viewForgeMG=viewForge;viewForge=function(){let h=_viewForgeMG();
  try{const it=FG.sel!=null&&itemOf(FG.sel);const by=it&&equippedBy(FG.sel);
    if(it){const P=mgOk(it)?mgPartners(FG.sel):[];const why=!mgOk(it)?'노멀·희귀만 합성할 수 있어요':by?'장착 중인 장비는 빼고 해 주세요':!P.length?'이름이 똑같은 장비가 하나 더 있어야 해요':'';
      const btn=`<button data-mg="1" ${why?`disabled title="${why}"`:`title="같은 이름 장비 2개 → ${GRADE[it.grade+1]} 1개 (Lv${mgAvgLv()})"`}>🔗 합성${P.length?` (${P.length})`:''}</button>`;
      h=h.replace('<button data-fg="dis"',btn+'<button data-fg="dis"')}
    h=h.replace('<div class="fgBulk"><span class="dim small">','<div class="fgBulk"><button class="mini" data-mgall="1" title="장착 중이 아닌 노멀·희귀 장비 중 이름이 같은 것끼리 모두 합성">🔗 같은 이름 모두 합성</button><span class="dim small">')}catch(e){console.error(e)}
  return h};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-mg],[data-mgall]');if(!b||b.disabled)return;e.stopPropagation();
  if(b.dataset.mg){const uid=FG.sel;const P=mgPartners(uid);if(!P.length)return;const it=itemOf(uid);
    if(equippedBy(uid)){toast('장착 중인 장비는 빼고 합성해 주세요');return}
    const nu=mgMerge(uid,P[0].uid);if(nu==null)return;FG.sel=nu;FG.act=null;sfx('rev_rare');try{forgeSay('fuse')}catch(_){}
    const n=itemOf(nu);toast(`🔗 합성 — ${GRADE[n.grade]} 「${n.name}」 (Lv${n.req||n.ilvl})`);keepScroll(renderCastle);return}
  if(b.dataset.mgall){let made=0,guard=0;let again=true;
    while(again&&guard++<500){again=false;const L=S.inv.filter(i=>!equippedBy(i.uid)&&mgOk(ITEMS[i.id])).sort((x,y)=>ITEMS[x.id].grade-ITEMS[y.id].grade);
      const seen={};for(const i of L){const k=ITEMS[i.id].grade+'|'+ITEMS[i.id].name;if(seen[k]!=null){if(mgMerge(seen[k],i.uid)!=null){made++;again=true;break}}else seen[k]=i.uid}}
    sfx(made?'rev_rare':'click');toast(made?`🔗 ${made}번 합성했어요`:'이름이 같은 노멀·희귀 장비가 없어요');FG.sel=null;FG.act=null;keepScroll(renderCastle)}},true);
