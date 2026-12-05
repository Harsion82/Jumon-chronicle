"use strict";
/* 장·막이 올라갈수록 적 체력·방어력 배수 (짱쌤 결정 2026-12-05)
   진도 p = 막 순서(0부터) + 막 안 전투 순서/10 (보조 전투는 막 가운데 +0.5)
   · 1장 1막(p<1) ×1 그대로 → 2장 시작(b1_1, p=10)에서 ×10이 되게 지수로 오름: 10^((p−1)/9)
   · 그 뒤로는 막마다 ×1.07씩 (3장 시작 약 ×20 · 4장 시작 약 ×39 · 5장 시작 약 ×76)
   · 장수만 나가는 전투(일기토·시험 등)는 배수의 제곱근만, 경주 과녁·이벤트 전장은 그대로 */
const CHHP={start:1,b1:10,after:1.07,defPow:.25};   /* 방어력 배수 = 체력 배수^defPow (2장 시작 ×1.8 · 3장 ×2.1 · 4장 ×2.5 · 5장 ×2.9) */
let CHHP_P=null;
function chP(id){if(!CHHP_P){CHHP_P={};(CHAPTERS||[]).forEach((c,i)=>{(c.story||[]).forEach((b,k)=>CHHP_P[b]=i+k/10);(c.side||[]).forEach(b=>{if(CHHP_P[b]==null)CHHP_P[b]=i+.5})})}
  return CHHP_P[id]}
function chHpMul(id){const p=chP(id);if(p==null)return 1;
  const m=p<CHHP.start?1:p<10?Math.pow(CHHP.b1,(p-CHHP.start)/(10-CHHP.start)):CHHP.b1*Math.pow(CHHP.after,p-10);
  const d=BATTLES[id];return d&&(d.heroesOnly||d.soloLeon)?Math.sqrt(m):m}
const _makeUnitCH=makeUnit;makeUnit=function(o){const u=_makeUnitCH(o);
  try{if(o&&o.team===1&&W&&W.bid&&!W.ev&&o.cls!=='ct_target'){const info=(typeof CLS_INFO!=='undefined'&&CLS_INFO[o.cls])||{};
    if(info.role!=='과녁'&&info.role!=='호위'){const m=chHpMul(W.bid);if(m>1.001){u.maxhp=Math.round(u.maxhp*m);u.hp=u.maxhp;u.def=Math.round(u.def*Math.pow(m,CHHP.defPow)*10)/10}}}}catch(e){}
  return u};
