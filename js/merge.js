"use strict";
/* =====================================================================
   미송리 단지(토기) 「같은 이름 합치기」 탭 — 이름이 똑같은 장비 2개를 단지에 넣고 흔들면 한 등급 위 장비 1개 (가방 화면 단지 카드)
   · 노멀(접두사 1개, 예 「날카로운 쇠 장검」) 2개 → 희귀(접두사 2개, 「○○의 날카로운 … 장검」)
   · 희귀 2개 → 레어
   · 결과 아이템 레벨 = 지금 출전 장수 평균 레벨, 같은 부위·같은 종류
   · 원래 붙어 있던 옵션(접두사)은 그대로 이어받고(두 개 중 좋은 수치), 모자란 옵션만 새로 굴림 → 이름의 접두사 순서가 이어짐
   · 장착 중인 장비는 재료로 쓰지 않음 · 같은 이름 짝을 자동으로 찾아 토기에 넣고, [흔들기]는 플레이어가 누름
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
/* ---------- 가방의 미송리 단지 카드에 탭: [자유 합치기] [같은 이름 합치기] ---------- */
const MP={sel:null,busy:false};
function mpGroups(){const G={};S.inv.forEach(i=>{const it=ITEMS[i.id];if(!mgOk(it)||equippedBy(i.uid))return;const k=it.grade+'|'+it.name;(G[k]=G[k]||{k,it,ids:[]}).ids.push(i.uid)});
  return Object.values(G).filter(g=>g.ids.length>=2).sort((a,b)=>a.it.grade-b.it.grade||a.it.slot.localeCompare(b.it.slot)||a.it.name.localeCompare(b.it.name))}
function mpCardHTML(){const G=mpGroups();if(MP.sel&&!G.find(g=>g.k===MP.sel))MP.sel=null;if(!MP.sel&&G.length)MP.sel=G[0].k;const cur=G.find(g=>g.k===MP.sel);
  const idOf=u=>(S.inv.find(i=>i.uid===u)||{}).id;
  const slots=[0,1].map(n=>cur?`<div class="jslot" style="--gc:${GRADE_COLOR[cur.it.grade]}">${iconHTML(idOf(cur.ids[n]),34)}<i>${cur.it.ilvl||''}</i></div>`:'<div class="jslot empty"></div>').join('');
  const list=G.map(g=>`<button class="mini mpg ${g.k===MP.sel?'on':''}" data-mpk="${esc(g.k)}" title="${GRADE[g.it.grade]} × ${g.ids.length}">${iconHTML(idOf(g.ids[0]),20)}<span style="color:${GRADE_COLOR[g.it.grade]}">${esc(g.it.name)}</span> ×${g.ids.length}</button>`).join('');
  return`<div class="jarrow"><div class="jslots ${MP.busy?'mpshk':''}">${slots}</div>
    <div class="jarside">${cur?`<small>「<b style="color:${GRADE_COLOR[cur.it.grade]}">${esc(cur.it.name)}</b>」 2개 → <b style="color:${GRADE_COLOR[cur.it.grade+1]}">${GRADE[cur.it.grade+1]}</b> 1개 확정 · Lv${mgAvgLv()} (출전 평균) · 접두사 이어받기</small>`
      :'<small class="dim">이름이 똑같은 노멀·희귀 장비 2개가 있으면 자동으로 단지에 들어가요 (장착 중은 빼고)</small>'}
      <span><button class="mini" id="mpGo" ${cur&&!MP.busy?'':'disabled'}>🏺 흔들기</button></span></div></div>
    ${G.length?`<div class="mplist"><small class="dim">자동으로 찾은 짝 ${G.length}가지 — 눌러서 단지에 넣을 짝을 바꿔요</small>${list}</div>`:''}`}
const _jarCardMP=jarCardHTML;jarCardHTML=function(){const tab=S.jarTab||'free';const h=_jarCardMP();
  const tabs=`<div class="jtabs"><button class="mini ${tab==='free'?'on':''}" data-jtab="free">자유 합치기</button><button class="mini ${tab==='same'?'on':''}" data-jtab="same">같은 이름 합치기${mpGroups().length?` <i class="dot">${mpGroups().length}</i>`:''}</button></div>`;
  const a=h.indexOf('</div>',h.indexOf('class="jarh"'))+6;if(a<6)return h;
  if(tab==='free')return h.slice(0,a)+tabs+h.slice(a);
  const end=h.lastIndexOf('</div>');return h.slice(0,a)+tabs+mpCardHTML()+h.slice(end)};
function mpShake(){const G=mpGroups();const cur=G.find(g=>g.k===MP.sel);if(!cur||MP.busy)return;MP.busy=true;sfx('dice_rattle');
  const sl=document.querySelector('.jarcard .jslots');if(sl)sl.classList.add('mpshk');const j=document.querySelector('.jarcard .jarh img,.jarcard .jarh span');if(j)j.classList.add('mpshk');
  const bt=$('mpGo');if(bt)bt.disabled=true;
  setTimeout(()=>{const nu=mgMerge(cur.ids[0],cur.ids[1]);MP.busy=false;if(nu==null){keepScroll(renderCastle);return}const id=invItem(nu).id;
    const G2=mpGroups();if(!G2.find(g=>g.k===MP.sel))MP.sel=G2.length?G2[0].k:null;sfx(ITEMS[id].grade>=3?'rev_rare':'rev_common');jarResult(id,'등급 상승!',{})},1000)}
document.addEventListener('click',e=>{const t=e.target;const tb=t.closest&&t.closest('[data-jtab]');if(tb){e.stopPropagation();S.jarTab=tb.dataset.jtab;sfx('click');keepScroll(renderCastle);return}
  const g=t.closest&&t.closest('[data-mpk]');if(g){e.stopPropagation();if(MP.busy)return;MP.sel=g.dataset.mpk;sfx('click');keepScroll(renderCastle);return}
  if(t.id==='mpGo'||(t.closest&&t.closest('#mpGo'))){e.stopPropagation();mpShake();return}},true);
/* 같은 이름 탭에서는 장비를 눌러도 단지에 넣지 않음(자동) */
(function(){const st=document.createElement('style');st.textContent=`
  .jtabs{display:flex;gap:6px;margin:4px 0 2px}.jtabs .on{background:#5a4214!important;border-color:#ffd27a!important}.jtabs .dot{font-style:normal}
  .mplist{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin-top:4px}.mplist small{flex-basis:100%}
  .mpg{display:inline-flex;align-items:center;gap:4px}.mpg.on{background:#5a4214!important;border-color:#ffd27a!important}
  .mpshk{animation:mpShake .16s linear infinite}@keyframes mpShake{0%{transform:rotate(-6deg) translateX(-3px)}50%{transform:rotate(6deg) translateX(3px)}100%{transform:rotate(-6deg) translateX(-3px)}}`;document.head.appendChild(st)})();
