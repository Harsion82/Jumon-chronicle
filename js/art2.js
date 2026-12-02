/* =====================================================================
   특성 나무 전용 아이콘(icons_t.jpg) · 치유 이펙트(fx_h.jpg)
   ===================================================================== */
// ---------- 특성 아이콘: 장수 9명 × 계통 3개 = 27줄, 줄마다 칸 10개 (나무 칸 순서 그대로) ----------
const TICON_ORD=['leon','sera','yeonhwa','hayun','yul','seolhwa','wolha','elia','kasha','danhwa'];
function tIconHTML(gi,b,i,sz){return`<i class="ico" style="width:${sz}px;height:${sz}px;image-rendering:auto;border-radius:3px;background-image:url(assets/icons_t.jpg?v=5);background-size:${10*sz}px ${36*sz}px;background-position:-${i*sz}px -${(gi*3+b)*sz}px"></i>`}
const _skillIconT=skillIcon;
skillIcon=function(k,sz=32){if(typeof k==='string'&&k.startsWith('t:')){const [,g,b,i]=k.split(':');return tIconHTML(TICON_ORD.indexOf(g),+b,+i,sz)}return _skillIconT(k,sz)};
// 나무에서 배우는 액티브 기술(◆칸)도 새 아이콘으로 — E·F 버튼에도 그대로 보여요
for(const aid in TALENT_ACT){const T=TALENT_ACT[aid];if(TICON_ORD.includes(T.gen))T.ico=`t:${T.gen}:${T.branch}:6`}
const _nodeIconT=nodeIcon;
nodeIcon=function(k,n,sz){const gi=TICON_ORD.indexOf(k);if(gi<0||!TREES[k])return _nodeIconT(k,n,sz);
  for(let b=0;b<TREES[k].length;b++){const i=TREES[k][b].nodes.findIndex(x=>x.id===n.id);if(i>=0)return tIconHTML(gi,b,i,sz)}
  return _nodeIconT(k,n,sz)};

// ---------- 치유 이펙트 ----------
// fx_h 1줄: 치유받는 자리에 피어남 / 2줄: 큰 회복의 빛기둥 / 3줄: 머리 위로 오르는 빛 / 4줄: 치유사 손의 고리
if(typeof ASSET_LIST!=='undefined')ASSET_LIST.fx_h='assets/fx_h.jpg';
(function(){if(typeof IMG!=='undefined'&&!IMG.fx_h){const im=new Image();im.onload=()=>{IMG.fx_h=im};im.src='assets/fx_h.jpg'}})();
function hfxRoom(){return W&&W.fx&&W.fx.length<180}
const _healUnitH=healUnit;
/* 치유 이펙트는 은은하게: 몸을 가리지 않도록 발밑에 납작하게 깔고, 머리 위에는 작은 빛만.
   한꺼번에 많이 회복될 때(결계·광역 치유)는 이펙트 수를 줄임 */
let HFX_WIN=0,HFX_N=0;
function hfxBudget(){const now=W.time||0;if(now-HFX_WIN>.5){HFX_WIN=now;HFX_N=0}return HFX_N++<3}
/* 한 순간에 여럿이 회복되면(광역 치유) 빛기둥은 아예 그리지 않음 */
let HFX_MASS_T=-9,HFX_MASS_N=0;
healUnit=function(t,amt){if(!t||t.dead)return _healUnitH(t,amt);const before=t.hp;_healUnitH(t,amt);const h=t.hp-before;
  if(h<=0||!W||!hfxRoom())return;const now=W.time||0,big=t.isGen?1.2:1,p=h/t.maxhp;
  if(now-HFX_MASS_T>.08){HFX_MASS_T=now;HFX_MASS_N=0}HFX_MASS_N++;const mass=HFX_MASS_N>3;
  if(!t.isGen&&mass)return;
  if(p>=.07&&now-(t._hfxB||-9)>2&&hfxBudget()){t._hfxB=now;spFx('fx_h',0,t.x,t.y-4,80*big,.7,{follow:t,oy:-4,sy:.4,a:.2})}
  if(!mass&&t.isGen&&p>=.25&&now-(t._hfxP||-9)>4&&hfxBudget()){t._hfxP=now;spFx('fx_h',1,t.x,t.y-40*big,56*big,.8,{follow:t,oy:-40*big,a:.16})}
  else if(now-(t._hfxM||-9)>2.6&&hfxBudget()){t._hfxM=now;spFx('fx_h',2,t.x,t.y-54*big,26*big,.8,{follow:t,oy:-54*big,a:.3})}};
const _doHealH=doHeal;
doHeal=function(u,t){const ready=!(u.cdT>0);_doHealH(u,t);
  if(ready&&u.cdT>0&&hfxRoom())spFx('fx_h',3,u.x,u.y-30,40,.5,{follow:u,oy:-30,sy:.75,a:.3})};
