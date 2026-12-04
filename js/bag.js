"use strict";
/* =====================================================================
   가방 칸 — 처음 50칸, 장터에서 10칸씩 넓힘(최대 500칸)
   · 장착 중인 장비는 칸을 차지하지 않고, 가방·대장간 목록에도 안 보임
   · 값: 0번째 800 → 한 번 살 때마다 오름 (800 + 700n + 15n²) — 노멀로 2장 끝 무렵 250칸(20번) 정도
   · 가방이 넘치면 낮은 등급부터(같은 등급이면 새것부터) 자동으로 팔고 알림 — 유니크·전설·세트는 팔지 않음
   · 이전 저장: 지금 가진 장비가 다 들어가도록 칸을 맞춰 줌(10칸 단위, 최대 500)
   ===================================================================== */
const BAG_BASE=50,BAG_STEP=10,BAG_MAX=500;
const bagPrice=n=>Math.round((800+700*n+15*n*n)/100)*100;
function bagUsed(){return S.inv.filter(i=>!equippedBy(i.uid)).length}
function bagCap(){if(S.bagCap==null){const n=bagUsed();S.bagCap=Math.min(BAG_MAX,Math.max(BAG_BASE,Math.ceil(n/BAG_STEP)*BAG_STEP))}return S.bagCap}
function bagBought(){return Math.max(0,Math.round((bagCap()-BAG_BASE)/BAG_STEP))}
function bagFree(){return bagCap()-bagUsed()}
function bagBuy(){const c=bagCap();if(c>=BAG_MAX){toast('가방이 이미 가장 커요 (500칸)');return}const p=bagPrice(bagBought());
  if(S.gold<p){toast(`금화가 모자라요 (${p.toLocaleString()} 필요)`);return}S.gold-=p;S.bagCap=Math.min(BAG_MAX,c+BAG_STEP);saveGame();sfx('coins');toast(`🎒 가방 ${S.bagCap}칸이 되었어요`)}
/* 넘치면 자동으로 팔기 */
function bagEnforce(quiet){if(!S||!S.inv)return 0;const over=bagUsed()-bagCap();if(over<=0)return 0;
  const cand=S.inv.map((i,ix)=>({i,ix,it:ITEMS[i.id]})).filter(x=>x.it&&!equippedBy(x.i.uid)&&!x.it.special&&!x.it.setItem&&x.it.grade<=3)
    .sort((a,b)=>a.it.grade-b.it.grade||b.ix-a.ix).slice(0,over);
  let g=0;const byG={};cand.forEach(x=>{g+=Math.floor((x.it.price||0)*SELL_RATE);byG[x.it.grade]=(byG[x.it.grade]||0)+1;
    S.inv=S.inv.filter(v=>v.uid!==x.i.uid);if(S.dyn&&S.dyn[x.i.id]&&!S.inv.some(v=>v.id===x.i.id))delete S.dyn[x.i.id]});
  if(cand.length){S.gold+=g;saveGame();if(!quiet)toast(`🎒 가방이 가득 차 ${Object.entries(byG).map(([k,n])=>GRADE[k]+' '+n+'개').join(' · ')}를 자동으로 팔았어요 (+${g.toLocaleString()}) — 장터에서 가방을 넓혀요`)}
  return cand.length}
/* 가방·대장간 목록에서 장착 중 장비 숨기기 */
function bagHideEquipped(fn){const orig=S.inv;S.inv=orig.filter(i=>!equippedBy(i.uid));try{return fn()}finally{S.inv=orig}}
const _viewBagBG=viewBag;viewBag=function(){bagCap();const h=bagHideEquipped(()=>_viewBagBG());const n=bagUsed(),c=bagCap();
  const bar=`<div class="card bagcap"><div class="ct">🎒 가방 <b class="${n>=c?'full':''}">${n} / ${c}칸</b> <span class="dim small">장착 중인 장비는 칸을 차지하지 않아요 · 가득 차면 낮은 등급부터 자동으로 팔아요</span>
    ${c<BAG_MAX?`<button class="mini" data-act="bagbuy" style="margin-left:auto">+${BAG_STEP}칸 · 💰${bagPrice(bagBought()).toLocaleString()}</button>`:'<span class="dim small" style="margin-left:auto">가장 큰 가방</span>'}</div></div>`;return bar+h};
if(typeof forgeList==='function'){const _forgeListBG=forgeList;forgeList=function(){return _forgeListBG().filter(i=>!equippedBy(i.uid))}}
/* 장터: 가방 넓히기 */
const _viewShopBG=viewShop;viewShop=function(){const h=_viewShopBG();const c=bagCap(),n=bagUsed();const p=bagPrice(bagBought());
  const card=`<div class="card bagshop"><div class="ct">🎒 가방 넓히기 <span class="dim small">지금 ${n} / ${c}칸 · 한 번에 +${BAG_STEP}칸 · 최대 ${BAG_MAX}칸</span>
    ${c<BAG_MAX?`<button class="go" data-act="bagbuy" style="margin-left:auto" ${S.gold<p?'disabled':''}>+${BAG_STEP}칸 · 💰${p.toLocaleString()}</button>`:'<b style="margin-left:auto">최대</b>'}</div></div>`;return card+h};
const _actBG=act;act=function(a,d){if(a==='bagbuy'){bagBuy();keepScroll(renderCastle);return}return _actBG(a,d)};
/* 넘침 처리 때: 전투 보상 뒤 · 마을 그릴 때 */
const _battleRewardsBG=battleRewards;battleRewards=function(win){const r=_battleRewardsBG(win);try{const n=bagEnforce(true);if(n&&r&&r.drops)r.drops.push(`🎒 가방이 가득 차 낮은 등급 장비 ${n}개를 자동으로 팔았어요 — 장터에서 가방을 넓혀요`)}catch(e){}return r};
const _renderCastleBG=renderCastle;renderCastle=function(...a){try{bagCap();if(scene!=='battle')bagEnforce()}catch(e){}return _renderCastleBG(...a)};
/* 가챠·특산 조각: 칸이 모자라면 막기 */
if(typeof gaRoll==='function'){const _gaRollBG=gaRoll;gaRoll=function(pool,n){if(bagFree()<n){toast(`가방 칸이 모자라요 (빈칸 ${Math.max(0,bagFree())} / 필요 ${n}) — 장터에서 넓히거나 팔아 주세요`);return null}return _gaRollBG(pool,n)}}
(function(){const st=document.createElement('style');st.textContent=`.bagcap .ct,.bagshop .ct{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.bagcap b.full{color:#ff8a7a}.bagcap b{color:#ffe2a0}`;document.head.appendChild(st)})();
/* 장터에서 장비를 살 때도 빈칸이 있어야 */
if(typeof buy==='function'){const _buyBG=buy;buy=function(id,isCons){if(!isCons&&bagFree()<=0){toast('가방이 가득 찼어요 — 가방을 넓히거나 장비를 팔아 주세요');return false}return _buyBG(id,isCons)}}
