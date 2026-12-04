"use strict";
/* =====================================================================
   호위 전투 막힘 고치기 — 호위 인물(왕지·할머니·해녀들)이 길목에서 맴돌며 전투가 안 끝나던 문제
   · 적이 가까이 없는데 3초 동안 다음 지점에 가까워지지 못하면 그 지점을 건너뜀
   · 마지막 지점은 140 안에서 막히면 도착한 것으로 침
   · 다음 지점까지 곧게 조금씩 밀어 줌(지형·아군에 끼었을 때)
   ===================================================================== */
const _escortAIEF=escortAI;escortAI=function(u,dt){const E=W.escort;const wp=E&&E.path[E.i];if(!wp)return _escortAIEF(u,dt);
  const near=W.units.some(e=>!e.dead&&e.team===1&&dist(e,u)<120);const d=Math.hypot(u.x-wp[0],u.y-wp[1]);
  if(near){E._stk=0;E._best=d;return _escortAIEF(u,dt)}
  if(E._wi!==E.i){E._wi=E.i;E._best=d;E._stk=0}
  if(d<E._best-6){E._best=d;E._stk=0}else E._stk=(E._stk||0)+dt;
  if(E._stk>1.2&&d>10){const k=Math.min(1,(u.spd||60)*.6*dt/d);u.x+=(wp[0]-u.x)*k;u.y+=(wp[1]-u.y)*k}
  if(E._stk>3){E._stk=0;const last=E.i>=E.path.length-1;if(!last||d<140){E.i++;return}}
  return _escortAIEF(u,dt)};
