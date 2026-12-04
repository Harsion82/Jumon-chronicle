"use strict";
/* =====================================================================
   적 규모 1~5단계 (설정 ⚙ → 「적 규모」, 기본 3단계)
   · 무리마다 보스·대장·공성기(once)를 뺀 병사 수에 배수, 그 병사들 공격력은 조금 낮춤 (보스·대장은 그대로)
   · 단계가 오를수록 금화·경험치, 장비 품질(등급·옵션), 장비 추가 획득 수·확률이 오름
   · 웨이브: 앞 웨이브를 다 쓰러뜨리면 1초 뒤 다음 웨이브가 바로 옴 (남은 웨이브 간격은 그대로 유지)
   · 이벤트 전장: 적 레벨 = 출전 장수 평균 레벨
   · 관리자 모드(CHEAT.unlocked): 게임 난도·전투 난도를 모두 고를 수 있음
   ===================================================================== */
const FOE_LV=[
  {n:'1단계',d:'원래 적 수',cnt:1,atk:1,rw:1,ex:0,gr:0,q:0},
  {n:'2단계',d:'적 ×1.3',cnt:1.33,atk:.93,rw:1.15,ex:.3,gr:0,q:0},
  {n:'3단계',d:'적 ×1.7',cnt:1.67,atk:.87,rw:1.3,ex:.6,gr:1,q:.05},
  {n:'4단계',d:'적 ×2',cnt:2,atk:.8,rw:1.5,ex:1,gr:1,q:.1},
  {n:'5단계',d:'적 ×2.5',cnt:2.5,atk:.75,rw:1.8,ex:1.5,gr:2,q:.15}];
function foeLv(){const v=S&&S.foeLv;return v>=1&&v<=5?v:3}
const foeOf=()=>FOE_LV[((W&&W.foeLv)||foeLv())-1];

/* ---------- 전투 시작: 이 전투의 적 규모를 고정 ---------- */
const _newBattleFL=newBattle;newBattle=function(id){const r=_newBattleFL(id);if(W){W.foeLv=foeLv();W._clearT=0}return r};

/* ---------- 적 수 · 병사 공격력 ---------- */
const _spawnGroupFL=spawnGroup;spawnGroup=function(gi){const out=_spawnGroupFL(gi);
  try{if(!out||!W||!W.def||W.def.heroesOnly||W.ev)return out;const F=foeOf();if(!F||F.cnt<=1)return out;
    const base=out.filter(u=>u&&u.team===1&&!u.boss&&!u.isGen&&!(CLS[u.cls]&&CLS[u.cls].once));if(!base.length)return out;
    for(const u of base)u.atk*=F.atk;
    const want=base.length*(F.cnt-1);const n=Math.floor(want)+(Math.random()<want%1?1:0);
    for(let i=0;i<n;i++){const s=base[i%base.length];let x=s.x+(Math.random()-.5)*70,y=s.y+(Math.random()-.5)*46;
      if(!walkable(x,y)){x=s.x;y=s.y}
      const c=Object.assign({},s,{id:UID++,x,y,buffs:[],target:null,path:null,pathGoal:null,home:{x,y},kills:0,animT:Math.random(),cdT:Math.random()*.5});
      W.units.push(c);out.push(c)}
  }catch(e){console.error(e)}return out};

/* ---------- 웨이브: 앞 웨이브가 끝나면 1초 뒤 바로 ---------- */
const _updateFL=update;update=function(dt){_updateFL(dt);try{if(!W||W.over||W.ev||!W.pending||!W.pending.length)return;
  const alive=W.units.some(u=>!u.dead&&u.team===1);
  if(alive||W.time<2){W._clearT=0;return}
  W._clearT=(W._clearT||0)+dt;if(W._clearT<1)return;W._clearT=0;
  const m=Math.min(...W.pending.map(p=>p.t));if(m>0)for(const p of W.pending)p.t-=m}catch(e){}};

/* ---------- 보상: 금화·경험치·장비 품질·추가 장비 ---------- */
let FOE_LOOT=null;
const _rollGradeFL=rollGrade;rollGrade=function(boss){let g=_rollGradeFL(boss);const F=FOE_LOOT;if(F)for(let i=0;i<F.gr;i++)g=Math.max(g,_rollGradeFL(boss));return g};
const _affixValFL=affixVal;affixVal=function(key,ilvl,q){const F=FOE_LOOT;if(F&&F.q){if(q===undefined)q=.6+.4*Math.random();q=Math.min(1.4,q+F.q)}return _affixValFL(key,ilvl,q)};
const _battleRewardsFL=battleRewards;battleRewards=function(win){const F=W&&!W.ev&&W.def&&!W.def.heroesOnly?FOE_LV[(W.foeLv||foeLv())-1]:null;
  if(!win||!F||F.rw<=1)return _battleRewardsFL(win);
  FOE_LOOT=F;let rep;try{rep=_battleRewardsFL(win);
    const add=Math.round((rep.gold||0)*(F.rw-1));S.gold+=add;rep.gold=(rep.gold||0)+add;
    (rep.gens||[]).forEach(x=>{const e=Math.round((x.exp||0)*(F.rw-1));if(e>0){addGenExp(x.k,e);x.exp+=e;x.to=S.gens[x.k].lv}});
    const boss=typeof ACT_BOSS!=='undefined'&&ACT_BOSS.has(W.bid);const lv=W.enemyLv||1;
    const k=Math.floor(F.ex)+(Math.random()<F.ex%1?1:0);
    for(let i=0;i<k;i++){const id=rollDrop(lv+(Math.random()<.3?1:0),boss);_grantItemL(id);const it=ITEMS[id];rep.drops.push(`[${GRADE[it.grade]}] ${it.name}`);(rep.loot=rep.loot||[]).push(id)}
    rep.drops.unshift(`⚔ 적 규모 ${F.n} — 금화·경험치 ×${F.rw}${F.ex?` · 장비 추가 ${F.ex>=1?'+'+Math.floor(F.ex)+(F.ex%1?` (+1 확률 ${Math.round(F.ex%1*100)}%)`:''):`확률 ${Math.round(F.ex*100)}%`}`:''}${F.gr?` · 고등급 확률 ↑`:''}`);
    saveGame()}finally{FOE_LOOT=null}return rep};

/* ---------- 설정 창: 적 규모 ---------- */
if(typeof openSettings==='function'){const _osFL=openSettings;openSettings=function(){_osFL();try{const box=$('modalBox');const last=[...box.children].filter(e=>e.classList.contains('btnrow')).pop();if(!last||box.querySelector('#stFoe'))return;
  const inB=typeof scene!=='undefined'&&scene==='battle'&&W&&!W.over;const cur=foeLv();
  const d=document.createElement('div');d.className='card setc';
  d.innerHTML=`<div class="ct">적 규모 <span class="dim small">단계가 높을수록 적이 많고, 금화·경험치·장비 보상이 좋아져요${inB?' · 다음 전투부터':''}</span></div>
    <div class="btnrow" style="justify-content:flex-start;flex-wrap:wrap" id="stFoe">${FOE_LV.map((F,i)=>`<button data-f="${i+1}" class="${cur===i+1?'on':''}"><b>${F.n}</b><small>${F.d}${F.atk<1?` · 병사 공격 ×${F.atk}`:''}<br>보상 ×${F.rw}${F.ex?` · 장비 +${F.ex}`:''}</small></button>`).join('')}</div>`;
  last.parentNode.insertBefore(d,last);d.querySelectorAll('#stFoe button').forEach(b=>b.onclick=()=>{S.foeLv=+b.dataset.f;saveGame();sfx('click');toast(`적 규모 ${FOE_LV[S.foeLv-1].n}${inB?' — 다음 전투부터':''}`);openSettings()})}catch(e){console.error(e)}}}
(function(){const s=document.createElement('style');s.textContent=`#stFoe button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:92px;text-align:left}
#stFoe button small{font-size:10px;opacity:.85;line-height:1.3}#stFoe button.on{border-color:#ffd24a;background:rgba(255,210,74,.18)}`;document.head.appendChild(s)})();

/* ---------- 이벤트 전장: 출전 장수 평균 레벨 ---------- */
if(typeof evLv==='function'){evLv=function(){let L=[];try{L=(typeof depGens==='function'?depGens():PARTY).filter(k=>S.gens[k])}catch(e){}if(!L.length)L=PARTY.filter(k=>S.gens[k]);
  const a=L.reduce((s,k)=>s+S.gens[k].lv,0)/Math.max(1,L.length);return Math.max(1,Math.min(120,Math.round(a)))};
  if(typeof openEventPick==='function'){const _oep=openEventPick;openEventPick=function(...a){const r=_oep(...a);try{const box=$('modalBox');box.querySelectorAll('.dim.small').forEach(el=>{el.innerHTML=el.innerHTML.replace(/지금 부대의 최고 레벨/,'출전 장수의 평균 레벨')})}catch(e){}return r}}}

/* ---------- 관리자 모드: 모든 난도 열기 ---------- */
const _tierUnlockedFL=tierUnlocked;tierUnlocked=function(j,t){if(typeof CHEAT!=='undefined'&&CHEAT.unlocked)return jangStory(j).length>0;return _tierUnlockedFL(j,t)};
const _diffOpenFL=diffOpen;diffOpen=function(id,d){if(typeof CHEAT!=='undefined'&&CHEAT.unlocked)return true;return _diffOpenFL(id,d)};
try{TIER[1].d=TIER[1].d.replace(/ · 적 수 ×[\d.]+/,' · 적 수 ×1.3(적 규모에 곱함)');TIER[2].d=TIER[2].d.replace(/ · 적 수 ×[\d.]+/,' · 적 수 ×1.6(적 규모에 곱함)')}catch(e){}
