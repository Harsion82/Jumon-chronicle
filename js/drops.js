"use strict";
/* =====================================================================
   전리품 알림 — 장비가 떨어지는 순간 화면 왼쪽에 아이콘과 이름을 띄움
   · 보통 전투: 전투를 시작할 때 이번 전투의 전리품(지정 드랍 포함)을 미리 정해 두고,
     적을 쓰러뜨릴 때 하나씩 그 자리에 떨어뜨림 (보스를 잡으면 하나 확정). 이기면 남은 것도 모두 받음.
     전투 중에 이미 떨어진 장비는 져도 가짐.
   · 돼지우리: 웨이브 전리품·처치 전리품이 바로 알림에 뜸
   · 전투 끝의 선물·추가 드랍도 알림에 뜸
   ===================================================================== */
function dropFeed(id,x,y){const it=ITEMS[id];if(!it)return;let F=document.getElementById('dropfeed');
  if(!F){F=document.createElement('div');F.id='dropfeed';document.body.appendChild(F)}
  const P=it.pre&&typeof PRE!=='undefined'&&PRE[it.pre];
  const d=document.createElement('div');d.className='dfi'+(it.grade>=4?' hi g'+Math.min(5,it.grade):'');d.style.setProperty('--gc',GRADE_COLOR[it.grade]);
  d.innerHTML=`${iconHTML(id,34)}<span><small>${GRADE[it.grade]}${it.ilvl?` · Lv${it.req||it.ilvl}`:''}</small><b>${P?`<i style="font-style:normal;color:${P.c}">${P.n}</i> ${esc(it.name.slice(P.n.length+1))}`:esc(it.name)}</b></span>`;
  F.prepend(d);while(F.children.length>6)F.lastChild.remove();setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),600)},6500);
  if(W&&x!==undefined){W.fx.push({k:'ring',x,y:y-10,t:0,c:GRADE_COLOR[it.grade],r:it.grade>=4?70:40});if(typeof pushText==='function')pushText(x,y-50,'🎁 '+it.name,GRADE_COLOR[it.grade],it.grade>=4?1:0)}
  if(it.grade>=4)sfx('coins')}
/* 미리 정하기 */
const _newBattleDF=newBattle;newBattle=function(id){const r=_newBattleDF(id);
  try{const d=BATTLES[id];if(W&&d&&!d.event){const lv=W.enemyLv,first=!isCleared(id),side=!!d.side,boss=d.win==='boss';
      const tmp={drops:[],loot:[]};const before=new Set(S.inv.map(i=>i.uid));const sv=saveGame;saveGame=()=>{};
      try{rollLoot(tmp,lv,first,side,boss)}finally{saveGame=sv}
      const got=S.inv.filter(i=>!before.has(i.uid));S.inv=S.inv.filter(i=>before.has(i.uid));
      W.dropPlan={pend:got.map((g,k)=>({inv:g,txt:tmp.drops.find(t=>t.includes(ITEMS[g.id].name))||`[${GRADE[ITEMS[g.id].grade]}] ${ITEMS[g.id].name}`})),given:[],extra:tmp.drops.filter(t=>!/^\[|★지정|★함께/.test(t))}}}
  catch(e){console.error(e)}return r};
function dropRelease(x,y){const P=W&&W.dropPlan;if(!P||!P.pend.length)return;const k=Math.random()*P.pend.length|0;const o=P.pend.splice(k,1)[0];
  S.inv.push(o.inv);P.given.push(o);dropFeed(o.inv.id,x,y);saveGame()}
const _killDF=kill;kill=function(u,src){const r=_killDF(u,src);try{const P=W&&W.dropPlan;
  if(P&&P.pend.length&&u&&u.team===1&&!u.petOwner){const alive=W.units.filter(e=>!e.dead&&e.team===1).length+(W.pending?W.pending.length*4:0);
    if(u.boss||Math.random()<Math.min(.6,P.pend.length/Math.max(3,alive)))dropRelease(u.x,u.y)}}catch(e){console.error(e)}return r};
/* 끝: 남은 것 받기 · 결과 화면 목록 */
const _rollLootDF=rollLoot;rollLoot=function(rep,...a){const P=W&&W.dropPlan;if(!P)return _rollLootDF(rep,...a);
  const C=ctrlGen&&W.gens?W.gens[W.ctrl]:null;while(P.pend.length)dropRelease(C?C.x:undefined,C?C.y:undefined);
  P.given.forEach(o=>{rep.drops.push(o.txt);(rep.loot=rep.loot||[]).push(o.inv.id)});P.extra.forEach(t=>rep.drops.push(t));W.dropPlan=null};
/* 지면 받지 못한 장비 정의는 정리 · 전투 중에 떨어진 것은 가짐 */
const _battleRewardsDF=battleRewards;battleRewards=function(win){const P=W&&W.dropPlan;const rep=_battleRewardsDF(win);
  if(P&&W.dropPlan){P.pend.forEach(o=>{if(S.dyn)delete S.dyn[o.inv.id]});if(P.given.length){P.given.forEach(o=>rep.drops.push(o.txt+' (전투 중 획득)'))}W.dropPlan=null;saveGame()}return rep};
/* 돼지우리 전리품 · 전투 끝 선물도 알림 */
if(typeof pigDrop==='function'){const _pigDropDF=pigDrop;pigDrop=function(...a){const id=_pigDropDF(...a);try{dropFeed(id)}catch(e){}return id}}
const _grantItemDF=grantItem;grantItem=function(id){const uid=_grantItemDF(id);try{if(typeof scene!=='undefined'&&scene==='battle'&&W){const i=S.inv.find(x=>x.uid===uid);if(i)dropFeed(i.id)}}catch(e){}return uid};
(function(){const st=document.createElement('style');st.textContent=`
#dropfeed{position:fixed;left:8px;top:190px;z-index:120;display:flex;flex-direction:column;gap:5px;pointer-events:none;max-width:min(320px,60vw)}
#dropfeed .dfi{display:flex;align-items:center;gap:7px;padding:4px 10px 4px 4px;border-radius:10px;background:linear-gradient(90deg,rgba(12,8,16,.92),rgba(12,8,16,.6));
  border:1px solid color-mix(in srgb,var(--gc) 80%,transparent);border-left:4px solid var(--gc);box-shadow:0 2px 10px rgba(0,0,0,.5);animation:dfIn .35s ease-out;transition:opacity .6s,transform .6s}
#dropfeed .dfi span{display:flex;flex-direction:column;line-height:1.2}#dropfeed .dfi small{font-size:10px;color:#bbb}#dropfeed .dfi b{font-size:13px;color:var(--gc);text-shadow:0 1px 2px #000}
#dropfeed .dfi.hi{box-shadow:0 0 14px var(--gc),0 2px 10px rgba(0,0,0,.5)}#dropfeed .dfi.out{opacity:0;transform:translateX(-30px)}
@keyframes dfIn{from{opacity:0;transform:translateX(-40px)}to{opacity:1;transform:none}}
#dropfeed .dfi.hi{position:relative;overflow:hidden}
#dropfeed .dfi.hi::after{content:"";position:absolute;top:0;bottom:0;left:0;width:45%;pointer-events:none;transform:translateX(-130%) skewX(-20deg);
  background:linear-gradient(90deg,transparent,rgba(255,255,255,.22),transparent);animation:dfShine 2.6s ease-in-out .3s infinite}
#dropfeed .dfi.g4{box-shadow:0 0 8px color-mix(in srgb,var(--gc) 55%,transparent),0 2px 10px rgba(0,0,0,.5)}
#dropfeed .dfi.g5{background:linear-gradient(90deg,color-mix(in srgb,var(--gc) 26%,rgba(12,8,16,.94)),rgba(12,8,16,.7));animation:dfIn .35s ease-out,dfGlow 1.8s ease-in-out .35s infinite}
#dropfeed .dfi.g5::after{width:55%;background:linear-gradient(90deg,transparent,rgba(255,244,200,.5),transparent);animation-duration:1.7s}
#dropfeed .dfi.g5 b{text-shadow:0 0 6px var(--gc),0 1px 2px #000}
@keyframes dfShine{0%{transform:translateX(-130%) skewX(-20deg)}55%,100%{transform:translateX(330%) skewX(-20deg)}}
@keyframes dfGlow{0%,100%{box-shadow:0 0 8px var(--gc),0 2px 10px rgba(0,0,0,.5)}50%{box-shadow:0 0 18px var(--gc),0 0 4px #fff8,0 2px 10px rgba(0,0,0,.5)}}
.vloot.lg4,.vloot.lg5{position:relative;overflow:hidden;--gc:#d38cff;border-color:color-mix(in srgb,var(--gc) 60%,transparent)!important;box-shadow:0 0 7px color-mix(in srgb,var(--gc) 45%,transparent)}
.vloot.lg5{--gc:#ffb43a;animation:dfGlow 1.8s ease-in-out infinite}
.vloot.lg4 b,.vloot.lg5 b{color:var(--gc)}.vloot.lg5 b{text-shadow:0 0 6px var(--gc)}
.vloot.lg4::after,.vloot.lg5::after{content:"";position:absolute;top:0;bottom:0;left:0;width:40%;pointer-events:none;transform:translateX(-130%) skewX(-20deg);
  background:linear-gradient(90deg,transparent,rgba(255,255,255,.2),transparent);animation:dfShine 2.6s ease-in-out infinite}
.vloot.lg5::after{background:linear-gradient(90deg,transparent,rgba(255,244,200,.45),transparent);animation-duration:1.7s}
@media (max-height:520px){#dropfeed{top:186px}#dropfeed .dfi b{font-size:11px}}`;document.head.appendChild(st)})();
