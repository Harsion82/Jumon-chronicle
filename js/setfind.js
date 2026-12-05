"use strict";
/* =====================================================================
   해돋이 가락지·곡옥 얻기 (A안 — 이야기 보상)
   · 가락지: 1장 10막 「흑철 요새 결전」(c1_10) 첫 클리어 — 부루왕의 하사품(형이 남긴 마지막 선물)
   · 곡옥: 2장 4막 「유화와의 재회」(b4_4) 첫 클리어 — 어머니 유화가 품어 온 곡옥
   · 받으면 주원에게 바로 끼움(가락지 → 보조 1, 곡옥 → 보조 2). 이미 가졌으면 다시 주지 않음.
   · 이미 그 전투를 깬 저장에는 불러올 때 챙겨 줌.
   ===================================================================== */
const SET_FIND={c1_10:{id:'set_ring',slot:'acc1'},b4_4:{id:'set_amulet',slot:'acc2'}};
function setFindGive(bid){const F=SET_FIND[bid];if(!F||setOwned(F.id))return null;setRefresh();const uid=grantItem(F.id);
  try{const g=S.gens.leon;if(g&&g.eq&&canEquip('leon',F.id))g.eq[F.slot]=uid}catch(e){}saveGame();return F.id}
const _battleRewardsSF=battleRewards;battleRewards=function(win){const id=W&&W.bid;const rep=_battleRewardsSF(win);
  try{if(win&&SET_FIND[id]){const got=setFindGive(id);if(got&&rep&&rep.drops)rep.drops.push('☀ '+ITEMS[got].name+' (해돋이 세트 — 주원에게 바로 착용)')}}catch(e){console.error(e)}return rep};
window.addEventListener('load',()=>setTimeout(()=>{try{if(!S)return;const got=[];for(const b in SET_FIND)if(isCleared(b)){const g=setFindGive(b);if(g)got.push(ITEMS[g].name)}
  if(got.length)toast('☀ 지난 이야기 보상: '+got.join(' · ')+' — 주원에게 입혔어요')}catch(e){}},2000));

/* 받는 장면 대사 */
(function(){const ins=(bid,lines)=>{const B=BATTLES[bid];if(!B||!B.post)return;const i=B.post.findIndex(l=>l[0]==='@aff');B.post.splice(i<0?B.post.length:i,0,...lines)};
  const K='bg_kasha_surrender',Y='bg_yuhwameet';
  ins('c1_10',[['sys','그때 눈보라를 뚫고 왕검성의 전령이 말을 달려왔다. 붉은 비단 꾸러미 안에서 금빛이 번졌다.',K],
    ['seonggi','부루왕 폐하의 하사품일세. "국경을 지킨 하랑의 장수에게." …해를 새긴 가락지로군.',K],
    ['leon','(가락지를 끼며) …따뜻하다. 몇 번 뵙지도 못했는데, 이상하게 오래 알던 분 같아요.',K],
    ['sys','☀ 해돋이 가락지를 얻었어요 — 해돋이 세트 3부위째. 주원에게 바로 끼웠어요.',K]]);
  ins('b4_4',[['yuhwa','그리고 이것도. 네가 들어 있던 알껍질 곁에서 나온 곡옥이다. 해가 새겨져 있지. 언젠가 네게 돌려주려고 스물두 해를 품고 있었단다.',Y],
    ['leon','(곡옥을 목에 걸며) …어머니.',Y],
    ['sys','☀ 해돋이 곡옥을 얻었어요 — 해돋이 세트 4부위가 모였어요! (4부위 효과는 주원 Lv20부터)',Y]]);
})();
