"use strict";
/* 이미 이긴 이야기 전투는 다시 할 때(하드·지옥 포함) 전투 전 대화를 건너뜀. 전투 뒤 대화는 원래부터 첫 승리 때만 나옴 */
const _startStageSK=startStage;startStage=function(id){const d=BATTLES[id];
  if(d&&!d.side&&isCleared(id)){hide('mapui');beginBattle(id);setTimeout(()=>{try{toast('이미 본 이야기 — 생략')}catch(e){}},400);return}
  return _startStageSK(id)};

/* 장수만 나가는 초반 전투(1장 1막 a1_1·a1_2)도 이미 이겼고 출전 병사가 있으면 다시 할 때 병사와 함께 출진 */
let SK_HO=null;const SK_TROOP_OK=['a1_1','a1_2'];
function skRestore(){if(SK_HO){const d=BATTLES[SK_HO.id];if(d){d.heroesOnly=SK_HO.ho;if(SK_HO.cnt===undefined)delete d.count;else d.count=SK_HO.cnt}SK_HO=null}}
const _newBattleSK=newBattle;newBattle=function(id){skRestore();const d=BATTLES[id];
  if(d&&SK_TROOP_OK.includes(id)&&d.heroesOnly&&isCleared(id)&&S.troops&&S.troops.some(t=>t.squad>=0)){SK_HO={id,ho:d.heroesOnly,cnt:d.count};d.heroesOnly=false;delete d.count}
  return _newBattleSK.apply(this,arguments)};
