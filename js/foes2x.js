"use strict";
/* =====================================================================
   적 수 2배 · 적 공격력 80% (모든 게임 난도·전투 난도 공통)
   · 무리마다 보스·대장·공성기(once)를 뺀 적을 한 번씩 더 뽑음 — 대장·보스 수는 그대로
   · 늘어난 만큼 무리 병사의 공격력은 80%로 (보스·대장은 그대로)
   · 관리자 모드(CHEAT.unlocked)에서는 게임 난도·전투 난도를 모두 고를 수 있음
   ===================================================================== */
const FOES_MUL=2,FOES_ATK=.8;
const _spawnGroup2x=spawnGroup;spawnGroup=function(gi){const out=_spawnGroup2x(gi);
  try{if(!out||!W||!W.def||W.def.heroesOnly||W.ev)return out;
    const base=out.filter(u=>u&&u.team===1&&!u.boss&&!u.isGen&&!(CLS[u.cls]&&CLS[u.cls].once));
    for(const u of base){u.atk*=FOES_ATK}
    const n=Math.round(base.length*(FOES_MUL-1));
    for(let i=0;i<n;i++){const s=base[i%base.length];let x=s.x+(Math.random()-.5)*70,y=s.y+(Math.random()-.5)*46;
      if(!walkable(x,y)){x=s.x;y=s.y}
      const c=Object.assign({},s,{id:UID++,x,y,buffs:[],target:null,path:null,pathGoal:null,home:{x,y},kills:0,animT:Math.random(),cdT:Math.random()*.5});
      W.units.push(c);out.push(c)}
  }catch(e){console.error(e)}return out};
/* 관리자 모드: 모든 난도 열기 */
const _tierUnlocked2x=tierUnlocked;tierUnlocked=function(j,t){if(typeof CHEAT!=='undefined'&&CHEAT.unlocked)return jangStory(j).length>0;return _tierUnlocked2x(j,t)};
const _diffOpen2x=diffOpen;diffOpen=function(id,d){if(typeof CHEAT!=='undefined'&&CHEAT.unlocked)return true;return _diffOpen2x(id,d)};
try{TIER[0].d='지금 이야기 그대로 (적 수 ×2 · 병사 공격 ×0.8)';TIER[1].d=TIER[1].d.replace('적 수 ×1.3','적 수 ×2.6');TIER[2].d=TIER[2].d.replace('적 수 ×1.6','적 수 ×3.2')}catch(e){}
