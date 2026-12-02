"use strict";
/* =====================================================================
   레벨 템포 — 장·막·진도 순서로 적 레벨을 고르게 배치
   · 초보: 1장 1막 Lv1 → 5장 10막 Lv40 (플레이어는 5장 끝에 Lv45쯤)
   · 숙련자: 같은 자리 Lv44 → 85 (5장 끝 Lv90쯤) · 마스터: Lv88 → 113 (Lv120까지)
   · 최대 레벨 120 · 기술 나무 마지막 줄은 Lv35(초보 4장 끝 무렵)에 열림
   ===================================================================== */
const LV_SPAN=[[1,40],[44,85],[88,113]];
function lvAtIdx(idx,t){const [a,b]=LV_SPAN[t||0];return Math.round(a+(b-a)*Math.max(0,Math.min(499,idx))/499)}
function tierLv(L,t){if(!t)return L;const [a,b]=LV_SPAN[0],[c,d]=LV_SPAN[t];return Math.round(c+(d-c)*(L-a)/(b-a))}
(function(){CHAPTERS.forEach(c=>{const j=c.jang||1,m=c.no;const base=(j-1)*100+(m-1)*10;
  const set=(id,idx,adj)=>{const d=BATTLES[id];if(!d)return;if(d.enemyLv0==null)d.enemyLv0=d.enemyLv;const L=Math.max(1,lvAtIdx(idx)+(adj||0));const dl=L-d.enemyLv;d.enemyLv=L;if(d.bossLv)d.bossLv=Math.max(L,d.bossLv+dl)};
  c.story.forEach((id,s)=>set(id,base+s));(c.side||[]).forEach(id=>set(id,base+5,-1))})})();
/* 기술 나무 줄별 레벨 조건 (계통 포인트 조건과 함께) */
const ROW_LV=[1,5,12,20,28,35];
if(typeof learnState==='function'){const _ls=learnState;learnState=function(key,b,i){const n=nodeAt(key,b,i);const g=S.gens[key];
  if(n&&g&&g.lv<(ROW_LV[n.row]||1)&&!(rankOf(key,n.id)>=(n.max||5)))return{ok:false,why:`Lv${ROW_LV[n.row]} 필요`};return _ls(key,b,i)}}
