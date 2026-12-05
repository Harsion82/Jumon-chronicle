"use strict";
/* 훈련장 막대 추가
   · ⬆ 일괄 승급 — 승급 조건(레벨·숙련)을 채운 병사를 한 번에 승급. 출전 병사·높은 레벨 먼저, 금화가 모자라면 되는 데까지
   · 🪖 병사 자동 장착 — 장수 장비는 그대로 두고 출전 병사끼리만 장비를 다시 나눔(예비대 장비도 거둬서 나눔) */
const TU={ask:false};
function tuReady(t,tier){const nx=TIERS[tier+1];return!!(nx&&t.lv>=nx.req.lv&&S.prof[t.cls].lv>=nx.req.prof)}
function tuPlan(){let g=S.gold;const steps=[];const tier=new Map();
  const L=S.troops.slice().sort((a,b)=>((b.squad>=0)-(a.squad>=0))||(b.lv-a.lv)||(b.tier-a.tier));L.forEach(t=>tier.set(t,t.tier));
  for(let more=true;more;){more=false;for(const t of L){const tr=tier.get(t);if(!tuReady(t,tr))continue;const c=TIERS[tr+1].req.gold;if(g<c)continue;
    g-=c;tier.set(t,tr+1);steps.push(t);more=true}}
  const ready=S.troops.filter(t=>tuReady(t,t.tier)).length;
  return{steps,n:new Set(steps).size,cost:S.gold-g,short:Math.max(0,ready-new Set(steps).size)}}
function tuRun(){const P=tuPlan();if(!P.steps.length)return 0;P.steps.forEach(t=>{const c=TIERS[t.tier+1].req.gold;S.gold-=c;t.tier++});saveGame();return P.n}
function tuBar(){const P=tuPlan();
  if(TU.ask&&P.steps.length)return`<div class="sortbar tupg"><span class="small">병사 ${P.n}명 승급 · 💰${P.cost}</span><button class="mini go" data-tu="go">승급</button><button class="mini" data-tu="no">취소</button></div>`;
  TU.ask=false;
  return`<div class="sortbar tupg"><span class="dim small">승급</span><button class="mini ${P.steps.length?'go':''}" data-tu="ask" ${P.steps.length?'':'disabled'} title="승급 조건을 채운 병사 모두 승급">⬆ 일괄 승급${P.steps.length?' '+P.n+'명':''}</button>${P.short?`<span class="dim small">금화 부족 ${P.short}명</span>`:''}</div>`}

/* 병사만 자동 장착 */
AEQ_MODE.troops=['🪖 병사만','장수 장비는 그대로, 출전 병사끼리 레벨 높은 순으로 다시 나눔'];
const _autoEquipTU=autoEquip;autoEquip=function(mode){if(mode!=='troops')return _autoEquipTU.apply(this,arguments);
  normalizeArmy&&normalizeArmy();
  const R=S.troops.filter(t=>t.squad>=0).map(t=>({t,lv:t.lv,key:'t:'+t.id,slots:TROOP_SLOTS}));
  const snap={g:{},t:{}};fullParty().forEach(k=>snap.g[k]={...S.gens[k].eq});S.troops.forEach(t=>{if(t.eq)snap.t[t.id]={...t.eq}});
  S.troops.forEach(t=>{if(t.squad<0&&t.eq)for(const k in t.eq)t.eq[k]=null});
  R.sort((a,b)=>(b.lv-a.lv)||(b.t.tier-a.t.tier));
  const before={};R.forEach(r=>before[r.key]=JSON.stringify(eqOf(r)));
  const held=new Set();R.forEach(r=>{const e=eqOf(r);for(const s in e){if(e[s])held.add(e[s]);e[s]=null}});
  let pool=S.inv.filter(i=>ITEMS[i.id]&&(held.has(i.uid)||!equippedBy(i.uid)));
  const rank=i=>{const it=ITEMS[i.id];return(it.grade||0)*100+(it.ilvl||0)};pool.sort((a,b)=>rank(b)-rank(a));
  for(const r of R){const e=eqOf(r);
    for(let pass=0;pass<2;pass++)for(const s of r.slots){const cur=e[s];let best=cur;e[s]=cur;let bestSc=recipScore(r);
      for(const i of pool.filter(i=>slotFits(r,s,i.id)).slice(0,40)){if(i.uid===cur)continue;e[s]=i.uid;const sc=recipScore(r);if(sc>bestSc*1.0005){bestSc=sc;best=i.uid}}
      e[s]=best;if(best!==cur){if(cur)pool.push(invItem(cur));pool=pool.filter(i=>i.uid!==best);pool.sort((a,b)=>rank(b)-rank(a))}}}
  let changed=0;R.forEach(r=>{if(JSON.stringify(eqOf(r))!==before[r.key])changed++});
  CT.autoUndo=snap;saveGame();return{changed,people:R.length,left:pool.length}};
autoEqBar=function(){return`<div class="sortbar aeq"><span class="dim small">자동 장착</span>${autoEqBtns(['gens','troops','all'])}</div>`};

const _viewBarracksTU=viewBarracks;viewBarracks=function(){const h=_viewBarracksTU();if(CT.troop)return h;
  const i=h.indexOf('<div class="sortbar">');return i>=0?h.slice(0,i)+tuBar()+h.slice(i):h};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-tu]');if(!b)return;e.stopPropagation();e.preventDefault();
  const k=b.dataset.tu;if(k==='ask'){TU.ask=true;sfx('click')}else if(k==='no'){TU.ask=false;sfx('click')}
  else if(k==='go'){TU.ask=false;const n=tuRun();if(n){sfx('lvup');toast(`병사 ${n}명 승급`)}else toast('승급할 병사 없음')}
  renderCastle()},true);
