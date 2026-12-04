"use strict";
/* =====================================================================
   일반 맵 적 레벨 = max(기본 설정, 출전 장수 평균 레벨 − 2)
   · 스토리·보조 전투에 적용, 이벤트 던전은 제외(따로 평균 레벨)
   · 보스 레벨도 같은 만큼 올림 · 게임 난도·전투 난도 보정은 그 위에 더해짐
   ===================================================================== */
function lvAvgDep(){let L=[];try{L=(typeof depGens==='function'?depGens():PARTY).filter(k=>S.gens[k])}catch(e){}
  if(!L.length)L=(typeof PARTY!=='undefined'?PARTY:[]).filter(k=>S.gens[k]);if(!L.length)return 0;
  return Math.round(L.reduce((s,k)=>s+S.gens[k].lv,0)/L.length)}
function lvBump(def){if(!def||def.event||def.win==='event')return 0;return Math.max(0,lvAvgDep()-2-def.enemyLv)}
let LV_IN=0;
const _battleLevelLS=battleLevel;battleLevel=function(def){const r=_battleLevelLS(def);return LV_IN?r:r+lvBump(def)};
const _newBattleLS=newBattle;newBattle=function(id){const def=BATTLES[id];if(!def)return _newBattleLS(id);
  const b=lvBump(def);const keep={lv:def.enemyLv,bl:def.bossLv};if(b){def.enemyLv+=b;if(def.bossLv)def.bossLv+=b}
  LV_IN++;let r;try{r=_newBattleLS(id)}finally{LV_IN--;def.enemyLv=keep.lv;def.bossLv=keep.bl}
  if(b&&W)W.lvBump=b;return r};
