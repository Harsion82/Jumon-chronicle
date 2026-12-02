"use strict";
/* =====================================================================
   정렬 — 훈련장 병사(병종·레벨·등급·이름), 가방 장비(등급·종류·아이템 레벨·장착), 장터 판매 목록
   고른 정렬은 저장돼서 다음에도 그대로
   ===================================================================== */
const SORTS={
  troop:[['cls','병종'],['lv','레벨'],['tier','등급'],['name','이름']],
  gear:[['grade','등급'],['type','종류'],['ilvl','아이템 레벨'],['eq','장착 먼저']],
};
const GEAR_FILTER=[['all','전체'],['weapon','무기'],['armor','방어구'],['acc','장신구']];
function sortPref(k,def){S.flags=S.flags||{};return(S.flags.sort&&S.flags.sort[k])||def}
function setSortPref(k,v){S.flags=S.flags||{};S.flags.sort=S.flags.sort||{};S.flags.sort[k]=v;saveGame()}
function sortBar(kind,cur,act,label){return`<div class="sortbar"><span class="dim small">${label||'정렬'}</span>${SORTS[kind].map(([k,n])=>`<button class="mini ${cur===k?'on':''}" data-act="${act}" data-v="${k}">${n}${cur===k?' ▼':''}</button>`).join('')}</div>`}
const CLS_ORDER=Object.keys(CLS);
function troopCmp(mode){const ci=t=>{const i=CLS_ORDER.indexOf(t.cls);return i<0?999:i};const nm=(a,b)=>String(a.name).localeCompare(String(b.name),'ko');
  return(a,b)=>mode==='lv'?(b.lv-a.lv)||(b.tier-a.tier)||(ci(a)-ci(b))
    :mode==='tier'?(b.tier-a.tier)||(b.lv-a.lv)||(ci(a)-ci(b))
    :mode==='name'?nm(a,b)||(b.lv-a.lv)
    :(ci(a)-ci(b))||(b.tier-a.tier)||(b.lv-a.lv)}
const SLOT_ORDER={weapon:0,armor:1,acc:2};
function gearCmp(mode){const I=x=>ITEMS[x.id]||{};const ty=x=>{const it=I(x);return(SLOT_ORDER[it.slot]??3)*100+String(it.type||'').charCodeAt(0)%100};
  return(a,b)=>{const A=I(a),B=I(b);
    if(mode==='type')return(ty(a)-ty(b))||((B.grade||0)-(A.grade||0))||((B.ilvl||0)-(A.ilvl||0));
    if(mode==='ilvl')return((B.ilvl||0)-(A.ilvl||0))||((B.grade||0)-(A.grade||0));
    if(mode==='eq')return((equippedBy(b.uid)?1:0)-(equippedBy(a.uid)?1:0))||((B.grade||0)-(A.grade||0))||((B.ilvl||0)-(A.ilvl||0));
    return((B.grade||0)-(A.grade||0))||((B.ilvl||0)-(A.ilvl||0))||(ty(a)-ty(b))}}

/* ---------- 훈련장: 출전·예비대 병사 정렬 ---------- */
const _viewBarracksS=viewBarracks;viewBarracks=function(){const mode=sortPref('troop','cls');const orig=S.troops;
  let h;try{S.troops=[...orig].sort(troopCmp(mode));h=_viewBarracksS()}finally{S.troops=orig}
  const bar=sortBar('troop',mode,'tsort','병사 정렬');const i=h.indexOf('<div class="grid squads">');
  return i>=0?h.slice(0,i)+bar+h.slice(i):h};

/* ---------- 가방: 장비 정렬·분류 ---------- */
viewBag=function(){
  const tgt=id=>CONS[id].use==='gen'?PARTY.map(k=>`<button class="mini" data-act="cuse" data-id="${id}" data-t="${k}" ${(S.cons[id]||0)>0?'':'disabled'}>${GEN[k].name}</button>`).join('')
    :CONS[id].use==='squad'?[0,-1].map(sq=>`<button class="mini" data-act="cuse" data-id="${id}" data-t="${sq}" ${(S.cons[id]||0)>0?'':'disabled'}>${sqName(sq)}</button>`).join(''):'';
  const cons=Object.keys(CONS).map(id=>`<div class="irow">${iconHTML(id,28)}<b>${esc(CONS[id].name)}</b><span class="cnt">${S.cons[id]||0}개</span><small>${esc(CONS[id].desc)}</small>${tgt(id)?`<div class="usebtns">${tgt(id)}</div>`:''}</div>`).join('');
  const battleCons=Object.keys(CONS).filter(id=>CONS[id].battle);
  const quick=S.quick.map((q,i)=>`<label>${'ZXCVBN'[i]} 칸 <select data-q="${i}">${['',...battleCons].map(id=>`<option value="${id}" ${q===id?'selected':''}>${id?CONS[id].name+` (${S.cons[id]||0})`:'비움'}</option>`).join('')}</select></label>`).join('');
  const mode=sortPref('gear','grade'),flt=sortPref('gearf','all');
  const list=S.inv.filter(i=>ITEMS[i.id]&&(flt==='all'||ITEMS[i.id].slot===flt)).sort(gearCmp(mode));
  const gear=list.map(i=>{const it=ITEMS[i.id];const by=equippedBy(i.uid);return itemRowHTML(it,by?`<span class="tag">${ownerName(by[0])} 장착 중</span>`:'',i.id)}).join('');
  const fbar=`<div class="sortbar"><span class="dim small">분류</span>${GEAR_FILTER.map(([k,n])=>`<button class="mini ${flt===k?'on':''}" data-act="gearf" data-v="${k}">${n} <small>${k==='all'?S.inv.length:S.inv.filter(i=>ITEMS[i.id]&&ITEMS[i.id].slot===k).length}</small></button>`).join('')}</div>`;
  return`<div class="grid"><div class="card"><div class="ct">전투 단축 칸</div><div class="quickset">${quick}</div><div class="dim small">전투 중 Z·X·C·V·B·N 키나 아래쪽 버튼으로 씁니다. 자동 전투에서는 상처약을 알아서 씁니다.</div></div>
   <div class="card"><div class="ct">소모품</div>${cons}</div></div><div class="card"><div class="ct">장비 (${list.length}${flt==='all'?'':'/'+S.inv.length})</div>${fbar}${sortBar('gear',mode,'gsort','장비 정렬')}${gear||'<div class="dim small">이 분류에 장비가 없어요</div>'}</div>`};

/* ---------- 장터 판매 목록 정렬 ---------- */
const _viewShopS=viewShop;viewShop=function(){if(CT.shop!=='sell')return _viewShopS();const mode=sortPref('sell','grade');const orig=S.inv;
  let h;try{S.inv=[...orig].sort(gearCmp(mode==='price'?'grade':mode));if(mode==='price')S.inv.sort((a,b)=>(ITEMS[b.id].price||0)-(ITEMS[a.id].price||0));h=_viewShopS()}finally{S.inv=orig}
  const bar=`<div class="sortbar"><span class="dim small">판매 정렬</span>${[['grade','등급'],['type','종류'],['ilvl','아이템 레벨'],['price','값']].map(([k,n])=>`<button class="mini ${mode===k?'on':''}" data-act="ssort" data-v="${k}">${n}${mode===k?' ▼':''}</button>`).join('')}</div>`;
  const i=h.indexOf('<div class="list">');return i>=0?h.slice(0,i)+bar+h.slice(i):h};

/* ---------- 버튼 ---------- */
const _actS=act;act=function(a,d){
  if(a==='tsort'){setSortPref('troop',d.v);sfx('click');renderCastle();return}
  if(a==='gsort'){setSortPref('gear',d.v);sfx('click');renderCastle();return}
  if(a==='gearf'){setSortPref('gearf',d.v);sfx('click');renderCastle();return}
  if(a==='ssort'){setSortPref('sell',d.v);sfx('click');renderCastle();return}
  return _actS(a,d)};

(function(){const st=document.createElement('style');st.textContent=`.sortbar{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin:4px 0 8px}
  .sortbar .mini.on{border-color:var(--gold);background:rgba(90,70,20,.85);color:#ffe9a8}.sortbar .mini small{opacity:.7}`;document.head.appendChild(st)})();
