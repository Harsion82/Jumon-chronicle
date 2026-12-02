"use strict";
/* =====================================================================
   자동 장착 — 가방 장비를 장수 전원 + 출전 병사에게 레벨 높은 순서대로 가장 잘 맞게 나눠 줌
   · 장착 중인 장비도 다시 나눔(예비대 병사가 든 장비는 건드리지 않음)
   · 사람마다 칸별로 후보를 실제로 끼워 보고 전투력 점수가 가장 높은 것을 고름
   · 한 번 되돌리기 가능
   ===================================================================== */
const GEN_SLOTS=['weapon','armor','acc1','acc2'],TROOP_SLOTS=['weapon','armor','acc'];
function powerOf(f,healer){const c=Math.min(100,f.crit||0)/100,cm=Math.max(0,(f.critDmg||150)/100-1);
  let off=(f.atk||1)*(1+c*cm)/Math.max(.2,f.cd||1)*(1+(f.skillDmg||0)/150)*(1+(f.execute||0)/250)*(1+(f.splashPct||0)/250)*(1+(f.burn||0)/300);
  off*=(1+(f.allAtk||0)/40)*(1+(f.squadAtk||0)/150)*(1+(f.cdr||0)/150);
  if(healer)off*=1+(f.healBonus||0)/60;
  const def=(f.hp||1)*(1+((f.def||0)+(f.mdef!=null?f.mdef:(f.def||0)))/80)*(1+(f.eva||0)/200)/(1-Math.min(.6,(f.dmgRed||0)/100))*(1+(f.lifesteal||0)/60)*(1+(f.regen||0)/8)*(1+(f.lowHpRed||0)/300)*(1+(f.squadHp||0)/150)*(1+(f.squadDef||0)/200);
  const mob=1+((f.spd||60)/60-1)*.15+((f.rng||30)>100?((f.rng/150)-1)*.15:0);
  return Math.sqrt(off*def)*mob}
function recipScore(r){if(r.g){const f=genFinal(r.g);return powerOf(f,GEN[r.g].kind==='healer')}
  const t=r.t;const f=troopFinal(t.cls,t.lv,troopMods(t),{},{},t.tier);return powerOf(f,CLS[t.cls]&&CLS[t.cls].kind==='healer')}
function slotFits(r,slot,id){const it=ITEMS[id];if(!it)return false;const want=slot.startsWith('acc')?'acc':slot;if(it.slot!==want)return false;
  return r.g?canEquip(r.g,id):canEquipTroop(r.t,id)}
function eqOf(r){return r.g?S.gens[r.g].eq:(r.t.eq||(r.t.eq={weapon:null,armor:null,acc:null}))}

/* mode: 'one' 지금 인물만(남는 장비 중에서) · 'gens' 장수 전원 해제 후 재분배 · 'all' 장수+병사 전부 해제 후 재분배 */
function autoEquip(mode){mode=mode||'all';normalizeArmy&&normalizeArmy();
  const G_=k=>({g:k,lv:S.gens[k].lv,key:k,slots:GEN_SLOTS});
  const R=mode==='one'?[G_(CT.gen)]:mode==='gens'?fullParty().map(G_):
    [...fullParty().map(G_),...S.troops.filter(t=>t.squad>=0).map(t=>({t,lv:t.lv,key:'t:'+t.id,slots:TROOP_SLOTS}))];
  if(mode==='all')S.troops.forEach(t=>{if(t.squad<0&&t.eq)for(const k in t.eq)t.eq[k]=null});
  R.sort((a,b)=>(b.lv-a.lv)||((b.g?1:0)-(a.g?1:0))||((b.g==='leon')-(a.g==='leon'))||((b.t?b.t.tier:9)-(a.t?a.t.tier:9)));
  /* 되돌리기용 기록 */
  const snap={g:{},t:{}};fullParty().forEach(k=>snap.g[k]={...S.gens[k].eq});S.troops.forEach(t=>{if(t.eq)snap.t[t.id]={...t.eq}});
  const before={};R.forEach(r=>before[r.key]=JSON.stringify(eqOf(r)));
  /* 받을 사람들의 장비를 모두 풀어 한데 모음 */
  const held=new Set();R.forEach(r=>{const e=eqOf(r);for(const s in e){if(e[s])held.add(e[s]);e[s]=null}});
  let pool=S.inv.filter(i=>ITEMS[i.id]&&(held.has(i.uid)||!equippedBy(i.uid)));
  const rank=i=>{const it=ITEMS[i.id];return(it.grade||0)*100+(it.ilvl||0)};pool.sort((a,b)=>rank(b)-rank(a));
  let changed=0;
  for(const r of R){const e=eqOf(r);
    for(let pass=0;pass<2;pass++)for(const s of r.slots){
      const cur=e[s];let best=cur,bestSc;e[s]=cur;bestSc=recipScore(r);
      const cands=pool.filter(i=>slotFits(r,s,i.id)).slice(0,40);
      for(const i of cands){if(i.uid===cur)continue;e[s]=i.uid;const sc=recipScore(r);if(sc>bestSc*1.0005){bestSc=sc;best=i.uid}}
      e[s]=best;if(best!==cur){if(cur)pool.push(invItem(cur));pool=pool.filter(i=>i.uid!==best);pool.sort((a,b)=>rank(b)-rank(a))}}}
  R.forEach(r=>{if(JSON.stringify(eqOf(r))!==before[r.key])changed++});
  CT.autoUndo=snap;saveGame();return{changed,people:R.length,left:pool.length}}
function undoAutoEquip(){const s=CT.autoUndo;if(!s)return;
  fullParty().forEach(k=>{if(s.g[k])S.gens[k].eq={...s.g[k]}});S.troops.forEach(t=>{if(s.t[t.id])t.eq={...s.t[t.id]};else if(t.eq)for(const k in t.eq)t.eq[k]=null});
  CT.autoUndo=null;saveGame()}

const AEQ_MODE={one:['👤 이 장수만','지금 고른 장수만 — 남는 장비 중 더 좋은 것으로 바꿔요'],gens:['👥 장수 전원','장수 모두의 장비를 풀고 레벨 높은 순으로 다시 나눠요 (병사 장비는 그대로)'],all:['⚡ 전체','장수와 병사 장비를 모두 풀고 장수·출전 병사에게 레벨 높은 순으로 다시 나눠요']};
function autoEqBtns(modes){return modes.map(m=>`<button class="mini ${m==='all'?'go':''}" data-act="autoeq" data-m="${m}" title="${AEQ_MODE[m][1]}">${AEQ_MODE[m][0]}${m==='one'?'':' 자동 장착'}</button>`).join('')+(CT.autoUndo?'<button class="mini" data-act="autoequndo">↩ 되돌리기</button>':'')}
function autoEqBar(){return`<div class="sortbar aeq"><span class="dim small">자동 장착</span>${autoEqBtns(['gens','all'])}</div>`}
const _viewBagAE=viewBag;viewBag=function(){const h=_viewBagAE();const i=h.indexOf('<div class="sortbar">',h.indexOf('장비 ('));return i>=0?h.slice(0,i)+autoEqBar()+h.slice(i):h};
const _viewBarracksAE=viewBarracks;viewBarracks=function(){const h=_viewBarracksAE();if(CT.troop)return h;const i=h.indexOf('<div class="sortbar">');return i>=0?h.slice(0,i)+autoEqBar()+h.slice(i):h};
const _actAE=act;act=function(a,d){
  if(a==='autoeq'){const m=d.m||'all';const r=autoEquip(m);sfx('buff');toast(m==='one'?(r.changed?`${GEN[CT.gen].name}의 장비를 바꿨어요`:'남는 장비 중에 더 좋은 게 없어요'):r.changed?`${r.changed}명의 장비를 바꿨어요 (대상 ${r.people}명 · 남은 장비 ${r.left}개)`:'지금 장비가 이미 가장 좋아요');renderCastle();return}
  if(a==='autoequndo'){undoAutoEquip();sfx('click');toast('자동 장착 전으로 되돌렸어요');renderCastle();return}
  return _actAE(a,d)};
