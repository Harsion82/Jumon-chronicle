"use strict";
/* =====================================================================
   장비 등급 확률 — 하나의 공식으로 (2026-12-05 짱쌤)
   · 기본: 일반 전투 전설 0.01% · 유니크 0.1% · 레어 15% · 희귀 35% / 보스 전투 전설 1% · 유니크 3% · 레어 15% · 희귀 36%
   · 고등급 발견: 출전 장수 평균(장수마다 장비 옵션 합, 최대 MF_MAX=4×Lv150 최대치)만큼 전설·유니크 확률 ×(1+발견/100)
   · 고난도 배율 D = 전투 난도 × 게임 난도 × 적 규모
       전투 난도 일반 1 · 하드 4 · 지옥 12 / 게임 난도 초보 1 · 숙련자 2.5 · 마스터 6 / 적 규모 1~5단계 .8 · .9 · 1(기본 3단계 = 기본 확률 그대로) · 1.15 · FOE5
       FOE5는 「지옥 + 마스터 + 5단계 + 최대 발견」에서 일반 전투 전설이 정확히 3%가 되게 계산
   · 전설 ×D, 유니크 ×D^0.78, 레어 ×D^0.14 (보스 전투: 전설 ×D^0.39, 유니크 ×D^0.27)
   · 예전의 '여러 번 굴려 높은 것' 방식(전투 난도·적 규모·게임 난도)은 이 공식으로 바뀜. 하드·지옥 최저 등급(minG)은 그대로
   ===================================================================== */
const MF_MAX=Math.round(4*(typeof affMax==='function'?affMax('magicFind',typeof PLV_MAX!=='undefined'?PLV_MAX:150):32));
const DR_DIFF=[1,4,12],DR_TIER=[1,2.5,6];
const DR_FOE=[.8,.9,1,1.15,0];DR_FOE[4]=Math.round(3/(.01*(1+MF_MAX/100)*DR_DIFF[2]*DR_TIER[2])*1000)/1000;
function drMF(){try{let L=[];if(W&&W.gens&&W.gens.length)L=[...new Set(W.gens.map(g=>g.gen).filter(Boolean))];else L=(typeof depGens==='function'?depGens():PARTY);
  L=L.filter(k=>S.gens[k]);if(!L.length)return 0;return L.reduce((s,k)=>s+Math.min(MF_MAX,Math.max(0,(eqMods(k).magicFind)||0)),0)/L.length}catch(e){return 0}}
function drCtx(){let d=0,t=0,f=3;try{d=typeof CUR_DIFF!=='undefined'&&CUR_DIFF?CUR_DIFF:(W&&W.diff)||0}catch(e){}
  try{t=W&&W.bid&&typeof tierOf==='function'?tierOf(W.bid):(W&&W.tier)||0}catch(e){}try{f=typeof foeLv==='function'?foeLv():3}catch(e){}
  if(W&&(W.ev||(W.def&&W.def.event)))f=1;return{d,t,f}}
function drRates(boss,ctx,mf){ctx=ctx||drCtx();mf=mf==null?drMF():mf;const D=DR_DIFF[ctx.d||0]*DR_TIER[ctx.t||0]*DR_FOE[(ctx.f||3)-1];const M=1+Math.min(MF_MAX,mf)/100;
  let L,U,R,H;if(boss){L=1*M*Math.pow(D,.39);U=3*M*Math.pow(D,.27);R=15*Math.pow(D,.14);H=36}else{L=.01*M*D;U=.1*M*Math.pow(D,.78);R=15*Math.pow(D,.14);H=35}
  L=Math.min(L,100);U=Math.min(U,100-L);R=Math.min(R,100-L-U);H=Math.min(H,100-L-U-R);return{L,U,R,H,N:Math.max(0,100-L-U-R-H),D,M}}
rollGrade=function(boss){const R=drRates(rollIsBoss(boss));const r=Math.random()*100;let g=1;
  if(r<R.L)g=5;else if(r<R.L+R.U)g=4;else if(r<R.L+R.U+R.R)g=3;else if(r<R.L+R.U+R.R+R.H)g=2;
  try{if(typeof LOOT_DIFF!=='undefined'&&LOOT_DIFF&&LOOT_DIFF.minG)g=Math.max(g,LOOT_DIFF.minG)}catch(e){}return g};
/* 설정 창: 지금 확률 · 최대 */
partyMF=drMF;
if(typeof openSettings==='function'){const _osDR=openSettings;openSettings=function(){_osDR();try{const c=$('stMF');if(!c)return;const mf=drMF();const f=v=>v<.1?v.toFixed(3):v<1?v.toFixed(2):v.toFixed(1);
  const cx={d:0,t:(()=>{try{return jtOf(chJang(CHAPTERS[curChapter()]))}catch(e){return 0}})(),f:typeof foeLv==='function'?foeLv():3};
  const a=drRates(false,cx,mf),b=drRates(true,cx,mf),top=drRates(false,{d:2,t:2,f:5},MF_MAX),topB=drRates(true,{d:2,t:2,f:5},MF_MAX);
  c.innerHTML=`<div class="ct">🍀 고등급 발견 <span class="dim small">출전 장수 평균 ${Math.round(mf*10)/10} (최대 ${MF_MAX}) — 전설·유니크 확률 ×${(1+Math.min(MF_MAX,mf)/100).toFixed(2)}</span></div>
    <div class="dim small">지금(일반 난도 · 이 장 게임 난도 · 적 규모 ${cx.f}단계): 일반 전투 전설 ${f(a.L)}% · 유니크 ${f(a.U)}% · 레어 ${f(a.R)}% / 보스 전투 전설 ${f(b.L)}% · 유니크 ${f(b.U)}%<br>
    가장 높을 때(지옥 · 마스터 · 적 규모 5 · 발견 최대): 일반 전투 전설 ${f(top.L)}% · 유니크 ${f(top.U)}% / 보스 전투 전설 ${f(topB.L)}% · 유니크 ${f(topB.U)}%</div>`}catch(e){console.error(e)}}}
