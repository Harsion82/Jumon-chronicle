"use strict";
/* =====================================================================
   지난 전투의 알림이 다음 전투 시작 때 뜨던 문제
   · 원인: 업적 알림이 한 번에 하나씩만 떠서(acNotify가 첫 번째만 알리고 멈춤), 전투 끝에 여러 개가 한꺼번에 달성되면
     나머지가 다음 알림 기회 — 보통 다음 전투의 첫 처치 — 에 하나씩 밀려 나옴.
   · 고침: ① 전투가 끝날 때 새로 달성한 업적은 모두 승리창 보상 줄에 함께 적고 알림 처리
           ② 그 밖의 때에도 새로 달성한 업적을 한 번에 묶어 알림
           ③ 새 전투가 시작되면 남아 있는 알림 상자·배너를 지움
   ===================================================================== */
function acFresh(){if(typeof ACH==='undefined'||!S)return[];const A=AC();const out=[];
  for(const a of ACH){let s;try{s=acState(a)}catch(e){continue}
    if(s.ready&&(A.note[a.id]||0)<=s.got){A.note[a.id]=s.got+1;out.push(`${a.n}${a.t.length>1?` ${s.got+1}단계`:''} (🎲${s.next[1]})`)}}
  return out}
acNotify=function(){if(!S)return;const L=acFresh();if(!L.length)return;sfx('ach_unlock');
  toast(L.length===1?`🏆 업적 달성 — ${L[0]} · 도감에서 받기`:`🏆 업적 ${L.length}개 달성 — ${L.slice(0,3).join(' · ')}${L.length>3?` 외 ${L.length-3}개`:''} · 도감에서 받기`)};
const _battleRewardsMF=battleRewards;battleRewards=function(win){const rep=_battleRewardsMF(win);
  try{const L=acFresh();if(L.length){if(rep&&rep.drops)rep.drops.push(...L.map(x=>`🏆 업적 달성 — ${x} · 도감에서 받기`));else toast(`🏆 업적 ${L.length}개 달성 · 도감에서 받기`)}}catch(e){console.error(e)}
  return rep};
const _newBattleMF=newBattle;newBattle=function(...a){try{hide('toast');for(const id of ['evban','intrban']){const b=document.getElementById(id);if(b)b.classList.remove('go')}}catch(e){}
  return _newBattleMF(...a)};
