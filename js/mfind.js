"use strict";
/* =====================================================================
   새 옵션 「고등급 발견 %」(magicFind) — 전투에서 유니크·전설이 떨어질 확률을 올림
   · 무기·방어구·장신구 모두에 무작위 옵션으로 붙음 (Lv99 아이템 최대 약 +22%)
   · 장수 한 명의 합은 100까지만 셈, 출전 장수들의 평균을 씀 → 0~100
   · 100이면: 일반 전투 전설 0.5% · 유니크 1% / 보스 전투 전설 5% · 유니크 10% (여기서 더 오르지 않음)
   ===================================================================== */
AFFIX.push(['magicFind','wac',2,.2,0,'복 받은','복주머니']);AFF_BY.magicFind=AFFIX[AFFIX.length-1];
MOD_NAME.magicFind='고등급 발견 %';
function genMF(key){try{const M=eqMods(key);return Math.min(100,M.magicFind||0)}catch(e){return 0}}
function partyMF(){try{let L=[];if(W&&W.gens&&W.gens.length)L=[...new Set(W.gens.map(g=>g.gen==='leon_bow'?'leon_bow':g.gen).filter(Boolean))];
  else L=(typeof depGens==='function'?depGens():PARTY);L=L.filter(k=>S.gens[k]);if(!L.length)return 0;return L.reduce((s,k)=>s+genMF(k),0)/L.length}catch(e){return 0}}
function mfRates(){const t=Math.min(1,partyMF()/100);return{mf:Math.round(partyMF()*10)/10,nL:.01+.49*t,nU:.1+.9*t,bL:1+4*t,bU:3+7*t}}
/* 설정 창에 지금 확률 보이기 */
if(typeof openSettings==='function'){const _osMF=openSettings;openSettings=function(){_osMF();try{const box=$('modalBox');if(box.querySelector('#stMF'))return;const last=[...box.children].filter(e=>e.classList.contains('btnrow')).pop();
  const R=mfRates();const f=v=>v<1?v.toFixed(2):v.toFixed(1);const d=document.createElement('div');d.className='card setc';d.id='stMF';
  d.innerHTML=`<div class="ct">🍀 고등급 발견 <span class="dim small">출전 장수 평균 ${R.mf} / 100 — 장비 옵션 「고등급 발견 %」로 올라가요</span></div>
    <div class="dim small">일반 전투: 전설 ${f(R.nL)}% · 유니크 ${f(R.nU)}% (최대 0.5% · 1%)<br>보스 전투: 전설 ${f(R.bL)}% · 유니크 ${f(R.bU)}% (최대 5% · 10%)</div>`;
  if(last&&last.parentNode)last.parentNode.insertBefore(d,last);else box.appendChild(d)}catch(e){console.error(e)}}}
