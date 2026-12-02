"use strict";
/* =====================================================================
   난이도 — 클리어한 전투를 일반 · 하드 · 지옥으로 다시 하기
   · 장비를 어느 정도 갖춘 기준으로 전투마다 따로 맞춤(DIFF_TUNE, js/difftune.js)
   · 하드: 적 Lv+5, 그 전투 적 레벨 +5쯤에서 깰 만함 · 지옥: 적 Lv+12, 적 레벨 +12쯤은 되어야 깸
   · 하드는 일반을 깨면, 지옥은 하드를 깨면 열림
   · 보상: 금화·경험치 증가, 장비 등급 하한(하드 희귀 · 지옥 레어)과 고등급 확률 증가, 옵션 수치 범위 상향, 장비 추가 획득
   ===================================================================== */
const DIFF=[
  {n:'일반',ic:'✔',c:'#9fffb0',dl:0,f:1,rec:1,gold:1,exp:1,minG:1,gm:1,q:[.6,1],extra:0},
  {n:'하드',ic:'★',c:'#ffb84a',dl:5,f:9,rec:5,gold:1.6,exp:1.4,minG:2,gm:2,q:[.75,1.15],extra:1},
  {n:'지옥',ic:'☠',c:'#ff5a5a',dl:12,f:20,rec:12,gold:2.6,exp:2,minG:3,gm:4,q:[.9,1.35],extra:2},
];
let CUR_DIFF=0,LOOT_DIFF=null;
function diffClears(id){S.clearsD=S.clearsD||{};return S.clearsD[id]||(S.clearsD[id]=[isCleared(id)?(S.clears[id]||1):0,0,0])}
function diffOpen(id,d){const c=diffClears(id);return d===0?true:c[d-1]>0}
function diffBest(id){const c=diffClears(id);return c[2]?2:c[1]?1:c[0]?0:-1}
/* 적 강화: 레벨 + 남는 배수 */
function diffMul(def,d){const D=DIFF[d];const lv=battleLevel(def);let cls='wolf';
  for(const g of def.groups||[]){const c=(g.units||[])[0];if(c&&CLS[c]){cls=c;break}}
  const a=troopFinal(cls,lv,{},{},{}),b=troopFinal(cls,lv+D.dl,{},{},{});const T=typeof DIFF_TUNE!=='undefined'&&DIFF_TUNE[def.id];const f=T?T[d-1]:1+(D.f-1)*(def.win==='boss'?.8:1); /* 전투별로 맞춘 배수(DIFF_TUNE) — 없으면 기본값 */
  return[Math.pow(f,.6)/(b.hp/a.hp),Math.pow(f,.4)/(b.atk/a.atk)]} /* 배수 f = 체력×공격 — 체력 f^0.6, 공격 f^0.4 */
const _newBattleD=newBattle;newBattle=function(id){const d=CUR_DIFF||0;if(!d){const r=_newBattleD(id);W.diff=0;return r}
  const def=BATTLES[id];const keep={lv:def.enemyLv,mul:def.mul};const m=diffMul(def,d);const base=def.mul||[1,1];
  def.enemyLv=def.enemyLv+DIFF[d].dl;def.mul=[base[0]*m[0],base[1]*m[1]];
  let r;try{r=_newBattleD(id)}finally{def.enemyLv=keep.lv;def.mul=keep.mul}
  W.diff=d;setTimeout(()=>{if(W&&W.diff===d)toast(`${DIFF[d].ic} ${DIFF[d].n} 난이도 — 적 Lv${W.enemyLv} · 권장 Lv${battleLevel(BATTLES[id])+DIFF[d].rec}+`)},600);return r};
/* 보상 */
const _rollGradeD=rollGrade;rollGrade=function(boss){const D=LOOT_DIFF;if(!D)return _rollGradeD(boss);let g=0;for(let i=0;i<D.gm;i++)g=Math.max(g,_rollGradeD(boss));return Math.max(D.minG,g)};
const _affixValD=affixVal;affixVal=function(key,ilvl,q){const D=LOOT_DIFF;if(D&&q===undefined)q=D.q[0]+(D.q[1]-D.q[0])*Math.random();return _affixValD(key,ilvl,q)};
const _rollLootD=rollLoot;rollLoot=function(rep,lv,first,side,boss){const d=W&&W.diff||0;if(!d)return _rollLootD(rep,lv,first,side,boss);
  LOOT_DIFF=DIFF[d];try{_rollLootD(rep,lv,first,side,boss);
    for(let i=0;i<DIFF[d].extra;i++){const id=rollDrop(lv+(Math.random()<.5?1:0),boss);_grantItemL(id);const it=ITEMS[id];rep.drops.push(`[${GRADE[it.grade]}] ${it.name}`);(rep.loot=rep.loot||[]).push(id)}}
  finally{LOOT_DIFF=null}};
const _battleRewardsD=battleRewards;battleRewards=function(win){const d=W&&W.diff||0;const id=W&&W.bid;const rep=_battleRewardsD(win);
  if(win&&id){const c=diffClears(id);c[d]=(c[d]||0)+1}
  if(win&&d){const D=DIFF[d];const add=Math.round(rep.gold*(D.gold-1));S.gold+=add;rep.gold+=add;
    rep.gens.forEach(x=>{const e=Math.round(x.exp*(D.exp-1));if(e>0){addGenExp(x.k,e);x.exp+=e;x.to=S.gens[x.k].lv}});
    rep.drops.unshift(`${D.ic} ${D.n} 보상 — 금화 ×${D.gold} · 경험치 ×${D.exp} · 장비 ${GRADE[D.minG]} 이상`)}
  saveGame();return rep};
const _showMapDF=showMap;showMap=function(...a){CUR_DIFF=0;const r=_showMapDF(...a);diffDecorate();return r};

/* ---------- 지도: 클리어한 전투에 난이도 고르기 ---------- */
function battleByName(n){for(const id in BATTLES)if(BATTLES[id].name===n)return id;return null}
function diffDecorate(){const ui=document.getElementById('mapui');if(!ui)return;
  ui.querySelectorAll('.node.sdot.done').forEach(b=>{const id=battleByName(b.title);if(!id)return;const best=diffBest(id);
    b.innerHTML=best>=1?`<span style="color:${DIFF[best].c}">${DIFF[best].ic}</span>`:'✔';b.onclick=()=>{sfx('click');openDiff(id)}});
  ui.querySelectorAll('.node.side').forEach(b=>{const nm=(b.firstChild&&b.firstChild.textContent||'').replace(/^♻\s*/,'').trim();const id=battleByName(nm);if(!id||!isCleared(id))return;
    const best=diffBest(id);if(best>=1)b.insertAdjacentHTML('afterbegin',`<span style="color:${DIFF[best].c}">${DIFF[best].ic}</span> `);b.onclick=()=>{sfx('click');openDiff(id)}})}
function openDiff(id){const d=BATTLES[id];const lv=battleLevel(d);const c=diffClears(id);let box=document.getElementById('diffBox');
  if(!box){box=document.createElement('div');box.id='diffBox';document.body.appendChild(box)}
  const rows=DIFF.map((D,i)=>{const open=diffOpen(id,i);const elv=lv+D.dl;const rec=lv+D.rec;const T_=typeof DIFF_TUNE!=='undefined'&&DIFF_TUNE[id];const ff=i?(T_?T_[i-1]:1+(D.f-1)*(d.win==='boss'?.8:1)):1;const st=i?` (체력 ×${Math.pow(ff,.6).toFixed(1)} · 공격 ×${Math.pow(ff,.4).toFixed(1)})`:'';
    return`<button class="dfrow ${open?'':'lock'}" data-d="${i}" ${open?'':'disabled'} style="--dc:${D.c}"><b>${D.ic} ${D.n}</b><span>적 Lv${elv}${st} · 권장 Lv${rec}+ <small class="dim">(장비를 어느 정도 갖춘 기준)</small></span>
      <small>${i===0?'기본 보상':`금화 ×${D.gold} · 경험치 ×${D.exp} · 장비 ${GRADE[D.minG]} 이상 · 고등급 확률 ↑ · 옵션 수치 ${Math.round(D.q[0]*100)}~${Math.round(D.q[1]*100)}% · 장비 +${D.extra}개`}</small>
      <em>${open?(c[i]?`클리어 ${c[i]}회`:'도전 가능'):`🔒 ${DIFF[i-1].n} 클리어 후`}</em></button>`}).join('');
  box.innerHTML=`<div class="dfpanel"><div class="dft">${esc(d.name)} <span class="dim small">${d.side?'보조 전투':'다시 하기'} — 이야기 장면 없이 바로 전투</span></div>${rows}<button class="mini" id="dfClose">닫기</button></div>`;
  box.classList.remove('hidden');box.style.display='flex';
  box.querySelectorAll('.dfrow:not(.lock)').forEach(b=>b.onclick=()=>{const k=+b.dataset.d;box.style.display='none';sfx('click');CUR_DIFF=k;hide('mapui');beginBattle(id)});
  box.querySelector('#dfClose').onclick=()=>{box.style.display='none'};box.onclick=e=>{if(e.target===box)box.style.display='none'}}
(function(){const st=document.createElement('style');st.textContent=`
#diffBox{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.55)}
#diffBox .dfpanel{width:min(520px,92vw);max-height:90vh;overflow:auto;padding:14px;border-radius:14px;border:1px solid rgba(255,210,74,.5);background:rgba(24,18,10,.96);color:#eee}
#diffBox .dft{font-size:17px;font-weight:bold;color:#ffe08a;margin-bottom:8px}
#diffBox .dfrow{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;width:100%;text-align:left;margin:6px 0;padding:10px;border-radius:10px;border:2px solid var(--dc);background:rgba(0,0,0,.35);color:#eee;cursor:pointer}
#diffBox .dfrow b{color:var(--dc);font-size:16px;grid-row:span 2}#diffBox .dfrow small{grid-column:2;opacity:.8}#diffBox .dfrow em{grid-column:2;font-style:normal;font-size:12px;color:var(--dc)}
#diffBox .dfrow:hover{background:rgba(60,45,15,.6)}#diffBox .dfrow.lock{opacity:.45;cursor:default;border-style:dashed}`;document.head.appendChild(st)})();
