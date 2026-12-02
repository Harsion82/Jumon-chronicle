"use strict";
/* =====================================================================
   자동 분해 — 전투에서 새로 얻은 장비 중 정한 등급 이하를 전투가 끝날 때 자동으로 분해
   · 가방 「장비」 머리의 고르기 메뉴: 끄기 / 노멀 이하 / 희귀 이하 / 레어 이하 (유니크·전설은 늘 남김)
   · 「접두어(정령의·단군의) 장비는 남기기」 체크 (기본 켬)
   · 분해할 수 없는 옛 장비는 자동으로 팔아서 골드로
   · 장착 중인 장비, 상점에서 산 장비, 합류·선물로 받은 장비는 건드리지 않음 (전투 전리품만)
   ===================================================================== */
const AUTODIS_OPT=['끄기','노멀 이하','희귀 이하','레어 이하'];
function adSet(){S.autoDis=S.autoDis||{g:0,keepPre:true};return S.autoDis}
const _newBattleAD=newBattle;newBattle=function(id){const r=_newBattleAD(id);try{W._inv0=new Set(S.inv.map(i=>i.uid))}catch(e){}return r};
function autoDisRun(fresh){const A=adSet();if(!A.g)return null;let nd=0,ns=0,ore=0,gold=0;
  for(const i of fresh){const it=ITEMS[i.id];if(!it||it.grade>A.g||it.grade>=4||equippedBy(i.uid))continue;
    if(A.keepPre&&it.pre)continue;
    if(it.v3){ore+=disOre(it);nd++}else if(!it.special){gold+=Math.floor((it.price||0)*SELL_RATE);ns++}else continue;
    removeItem(i.uid)}
  S.ore=(S.ore||0)+ore;S.gold+=gold;return(nd||ns)?{nd,ns,ore,gold}:null}
const _battleRewardsAD=battleRewards;battleRewards=function(win){const rep=_battleRewardsAD(win);
  try{const I0=W&&W._inv0;if(I0){const fresh=S.inv.filter(i=>!I0.has(i.uid));const r=autoDisRun(fresh);
      if(r){rep.drops.push(`🔨 자동 정리 — 분해 ${r.nd}개 (정련석 +${r.ore})${r.ns?` · 판매 ${r.ns}개 (💰+${r.gold})`:''}`);saveGame()}}}catch(e){console.error(e)}
  return rep};
/* 가방 머리에 고르기 메뉴 */
const _viewBagAD=viewBag;viewBag=function(){const h=_viewBagAD();const A=adSet();
  const ui=`<span class="adbox">전투 후 자동 분해 <select id="adSel">${AUTODIS_OPT.map((n,i)=>`<option value="${i}" ${A.g===i?'selected':''}>${n}</option>`).join('')}</select>
    <label><input type="checkbox" id="adPre" ${A.keepPre?'checked':''}> 접두어 장비는 남기기</label></span>`;
  const k='희귀 이하 일괄 분해</button>';const i=h.indexOf(k);return i<0?h:h.slice(0,i+k.length)+' '+ui+h.slice(i+k.length)};
document.addEventListener('change',e=>{const A=adSet();
  if(e.target.id==='adSel'){A.g=+e.target.value;saveGame();toast(A.g?`전투 후 ${AUTODIS_OPT[A.g]} 장비를 자동으로 분해해요 (유니크·전설은 남겨요)`:'자동 분해를 껐어요')}
  else if(e.target.id==='adPre'){A.keepPre=e.target.checked;saveGame()}});
(function(){const st=document.createElement('style');st.textContent=`
.adbox{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;margin-left:8px;font-size:12px;color:#e8dcc0;font-weight:normal}
.adbox select{font-size:12px;padding:2px 4px;background:#1c1410;color:#ffe9b0;border:1px solid #c99a4a;border-radius:6px}
.adbox label{display:inline-flex;align-items:center;gap:3px;cursor:pointer}`;document.head.appendChild(st)})();
