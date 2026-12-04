"use strict";
/* =====================================================================
   전투에서 돌아와 「촌장의 집」(인물)에 들어가면 늘 주원 초상화(정보) 화면부터
   · 전투를 시작하면 표시해 두고, 인물 탭을 처음 그릴 때 주원 · 기본 화면 · 「정보」 탭으로 돌려놓음
   ===================================================================== */
const _beginBattleGR=beginBattle;beginBattle=function(id){CT.genReset=true;return _beginBattleGR(id)};
const _renderCastleGR=renderCastle;renderCastle=function(...a){
  if(CT.genReset&&CT.tab==='gen'){CT.genReset=false;CT.gen=S.gens.leon?'leon':CT.gen;CT.gview='main';CT.sub=CT.sub||{};CT.sub.gen='info';CT.tsel=null;
    const r=_renderCastleGR(...a);try{$('cBody').scrollTop=0}catch(e){}return r}
  return _renderCastleGR(...a)};
