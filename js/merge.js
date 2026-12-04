"use strict";
/* =====================================================================
   미송리 토기 — 이름이 똑같은 장비 2개를 토기에 넣고 흔들면 한 등급 위 장비 1개 (마을 탭 「미송리 토기」)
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
/* ---------- 화면: 미송리 토기 탭 ---------- */
const MP={sel:null,busy:false,last:null};
function mpGroups(){const G={};S.inv.forEach(i=>{const it=ITEMS[i.id];if(!mgOk(it)||equippedBy(i.uid))return;const k=it.grade+'|'+it.name;(G[k]=G[k]||{k,it,ids:[]}).ids.push(i.uid)});
  return Object.values(G).filter(g=>g.ids.length>=2).sort((a,b)=>a.it.grade-b.it.grade||a.it.slot.localeCompare(b.it.slot)||a.it.name.localeCompare(b.it.name))}
const MP_JAR=`<svg class="mpjar" viewBox="0 0 200 220" aria-hidden="true"><defs><linearGradient id="mpg" x1="0" x2="1"><stop offset="0" stop-color="#5a3a22"/><stop offset=".45" stop-color="#9a6a3e"/><stop offset="1" stop-color="#4a2e1a"/></linearGradient></defs>
  <path d="M70 18h60l-4 22c26 8 52 34 54 72 2 40-22 78-52 92H72C42 190 18 152 20 112c2-38 28-64 54-72z" fill="url(#mpg)" stroke="#2a180c" stroke-width="3"/>
  <path d="M68 18h64" stroke="#2a180c" stroke-width="6" stroke-linecap="round"/>
  <path d="M24 98c-14-4-18 16-6 20M176 98c14-4 18 16 6 20" fill="none" stroke="#6a4428" stroke-width="7" stroke-linecap="round"/>
  <path d="M40 80h120M34 96h132" stroke="#2a180c" stroke-width="2" stroke-dasharray="5 5" opacity=".7"/>
  <path d="M46 150c30 10 78 10 108 0" stroke="#2a180c" stroke-width="2" opacity=".5"/></svg>`;
function viewPot(){const G=mpGroups();if(MP.sel&&!G.find(g=>g.k===MP.sel))MP.sel=null;if(!MP.sel&&G.length)MP.sel=G[0].k;const cur=G.find(g=>g.k===MP.sel);
  const list=G.map(g=>`<button class="mpg ${g.k===MP.sel?'on':''}" data-mpk="${esc(g.k)}">${iconHTML(S.inv.find(i=>i.uid===g.ids[0]).id,32)}<span><b style="color:${GRADE_COLOR[g.it.grade]}">${esc(g.it.name)}</b><small>${GRADE[g.it.grade]} × ${g.ids.length} → ${GRADE[g.it.grade+1]} ${Math.floor(g.ids.length/2)}개</small></span></button>`).join('')
    ||'<div class="dim">이름이 똑같은 노멀·희귀 장비 2개가 있으면 여기에 나타나요. (장착 중인 장비는 빼고)</div>';
  const inJar=cur?`<div class="mpin">${iconHTML(S.inv.find(i=>i.uid===cur.ids[0]).id,48)}<span class="mpplus">＋</span>${iconHTML(S.inv.find(i=>i.uid===cur.ids[1]).id,48)}</div>`:'<div class="mpin dim">비어 있음</div>';
  const res=MP.last&&itemOf(MP.last)?(()=>{const it=itemOf(MP.last);return`<div class="mpres">${iconHTML(invItem(MP.last).id,44)}<span><small>방금 나온 장비 · Lv${it.req||it.ilvl}</small><b style="color:${GRADE_COLOR[it.grade]}">${GRADE[it.grade]} 「${esc(it.name)}」</b><small>${esc(modText(it.mods))}</small></span></div>`})():'';
  return`<div class="mpwrap"><section class="card mpL"><div class="ct">🫙 같은 이름 장비 합치기 <span class="dim small">자동으로 찾은 짝 ${G.length}가지</span></div><div class="mplist">${list}</div></section>
    <section class="card mpR"><div class="ct">미송리 토기 <span class="dim small">고조선 사람들이 빚은 손잡이 달린 토기 — 같은 이름 장비 2개를 넣고 흔들면 한 등급 위 장비가 나와요 (레벨 = 출전 장수 평균 Lv${mgAvgLv()})</span></div>
      <div class="mpstage ${MP.busy?'shake':''}">${MP_JAR}${inJar}</div>
      ${cur?`<div class="mpto">${GRADE[cur.it.grade]} 「${esc(cur.it.name)}」 2개 → <b style="color:${GRADE_COLOR[cur.it.grade+1]}">${GRADE[cur.it.grade+1]}</b> 1개 · 옵션(접두사)은 이어받아요</div>`:''}
      <div class="btnrow"><button class="go mpshake" ${cur&&!MP.busy?'':'disabled'}>🫙 흔들기</button></div>${res}</section></div>`}
function mpShake(){const G=mpGroups();const cur=G.find(g=>g.k===MP.sel);if(!cur||MP.busy)return;MP.busy=true;sfx('dice_rattle');
  const st=document.querySelector('.mpstage');if(st)st.classList.add('shake');const bt=document.querySelector('.mpshake');if(bt)bt.disabled=true;
  setTimeout(()=>{const nu=mgMerge(cur.ids[0],cur.ids[1]);MP.busy=false;if(nu!=null){MP.last=nu;const it=itemOf(nu);sfx(it.grade>=3?'rev_rare':'rev_common');toast(`🫙 토기에서 ${GRADE[it.grade]} 「${it.name}」이(가) 나왔어요`)}
    const G2=mpGroups();if(!G2.find(g=>g.k===MP.sel))MP.sel=G2.length?G2[0].k:null;keepScroll(renderCastle)},1100)}
(function(){const tabs=document.querySelector('#castle .tabs');if(!tabs)return;const after=tabs.querySelector('[data-tab="forge"]')||tabs.querySelector('[data-tab="bag"]');
  const b=document.createElement('button');b.dataset.tab='pot';b.textContent='미송리 토기';b.onclick=()=>{CT.tab='pot';sfx('click');renderCastle()};
  if(after)after.after(b);else tabs.appendChild(b)})();
const _renderCastleMP=renderCastle;renderCastle=function(...a){if(CT.tab!=='pot')return _renderCastleMP(...a);
  CT.tab='bag';try{_renderCastleMP(...a)}finally{CT.tab='pot'}
  document.querySelectorAll('#castle .tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab==='pot'));
  const el=$('cBody');el.innerHTML=viewPot();
  el.querySelectorAll('[data-mpk]').forEach(b=>b.onclick=()=>{if(MP.busy)return;MP.sel=b.dataset.mpk;sfx('click');keepScroll(renderCastle)});
  const sb=el.querySelector('.mpshake');if(sb)sb.onclick=mpShake;
  const t=$('castleTitle');if(t)t.textContent=(typeof VMODE!=='undefined'&&VMODE?'':hubIcon()+' ')+hubName()+' · 미송리 토기'};
/* 탭에 짝 수 표시 */
const _renderCastleMP2=renderCastle;renderCastle=function(...a){const r=_renderCastleMP2(...a);try{const b=document.querySelector('#castle .tabs button[data-tab=pot]');if(b){const n=mpGroups().length;b.innerHTML='미송리 토기'+(n?` <i class="dot">${n}</i>`:'')}}catch(e){}return r};
(function(){const st=document.createElement('style');st.textContent=`
  .mpwrap{display:grid;grid-template-columns:minmax(260px,1fr) minmax(300px,1.1fr);gap:12px;align-items:start}
  @media (max-width:760px),(max-height:500px){.mpwrap{grid-template-columns:1fr 1fr;gap:8px}}
  .mplist{display:flex;flex-direction:column;gap:6px;max-height:60vh;overflow:auto}
  .mpg{display:flex;align-items:center;gap:8px;text-align:left;padding:6px 8px;border-radius:8px}.mpg.on{border-color:#ffd36a!important;background:rgba(120,90,20,.35)!important}
  .mpg span{display:flex;flex-direction:column}.mpg small{font-size:11px;opacity:.8}
  .mpR{display:flex;flex-direction:column;align-items:center;gap:8px}.mpR .ct{align-self:stretch}
  .mpstage{position:relative;width:220px;height:230px;transform-origin:50% 90%}
  .mpstage .mpjar{width:100%;height:100%;filter:drop-shadow(0 8px 12px rgba(0,0,0,.6))}
  .mpstage .mpin{position:absolute;left:0;right:0;top:44%;display:flex;justify-content:center;align-items:center;gap:4px}
  .mpstage .mpplus{font-size:22px;color:#ffe2a0;text-shadow:0 2px 4px #000}
  .mpstage.shake{animation:mpShake .18s linear infinite}
  @keyframes mpShake{0%{transform:rotate(-7deg) translateX(-4px)}50%{transform:rotate(7deg) translateX(4px)}100%{transform:rotate(-7deg) translateX(-4px)}}
  .mpto{font-size:13px;text-align:center}.mpshake{font-size:18px!important;padding:10px 26px!important}
  .mpres{display:flex;gap:10px;align-items:center;padding:8px 10px;border-radius:10px;background:rgba(0,0,0,.35);border:1px solid rgba(255,211,106,.4);align-self:stretch}
  .mpres span{display:flex;flex-direction:column}.mpres small{font-size:11px;opacity:.85}
  @media (max-height:500px){#castle .tabs button[data-tab=pot]{font-size:11px;letter-spacing:-.5px}.mpstage{width:150px;height:160px}.mpstage .mpin .ico{transform:scale(.8)}}`;document.head.appendChild(st)})();
