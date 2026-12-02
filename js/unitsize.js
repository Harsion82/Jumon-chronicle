"use strict";
/* 유닛 크기 맞추기: 사람 장수는 화면에서 대략 같은 키(약 70~80px)로 보이게.
   그림마다 그려진 키가 달라서(43~68px) 그림별로 배율을 정함. 보스·짐승은 일부러 크게 둠. */
const SHEET_SCALE={g_wangji:1.26,g_belk:1.3,g_gron:1.35,g_bangul:1.22,g_kkokdu:1.28,g_parang:1.25,g_wolha:1.3,g_jin:1.26,g_cheongrang:1.22,g_wolfking:1.8};
Object.assign(GEN.kasha,{scale:1.32});Object.assign(GEN.danhwa,{scale:1.12});Object.assign(GEN.yul,{scale:1.65});Object.assign(GEN.hayun,{scale:1.6});
for(const id in BATTLES){const B=BATTLES[id];for(const g of [...(B.groups||[]),...(B.allies||[])]){const c=g.captain;if(c&&c.sheet&&SHEET_SCALE[c.sheet])c.scale=SHEET_SCALE[c.sheet]}}
const _newBattleUS=newBattle;newBattle=function(id){_newBattleUS(id);if(W&&W.escortU&&SHEET_SCALE[W.escortU.sheet])W.escortU.scale=SHEET_SCALE[W.escortU.sheet]};
/* 새로 그린 시트는 캐시를 피해서 다시 받음 */
['g_belk','g_deotbal','g_mulgwi','g_wangji'].forEach(k=>{const im=new Image();im.onload=()=>{IMG[k]=im};im.src=`assets/${k}.png?v=2`});
