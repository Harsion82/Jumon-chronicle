"use strict";
/* =====================================================================
   게임 난도(장별) · 설정 창 · 저장 창
   · 난도 3단계: 초보(지금 게임) → 숙련자 → 마스터
   · 한 장을 모두 깨면 그 장을 1막부터 다음 난도로 다시 플레이 (레벨·장비 그대로 이어서)
   · 숙련자·마스터: 적 레벨·체력·공격·수 증가, 고등급 장비 확률 증가
   ===================================================================== */
const TIER=[
  {n:'초보',ic:'🌱',c:'#9fffb0',dl:0,hp:1,atk:1,cnt:1,rolls:0,d:'지금 이야기 그대로'},
  {n:'숙련자',ic:'⚔',c:'#ffb84a',dl:4,hp:1.45,atk:1.3,cnt:1.3,rolls:1,d:'적 Lv44~85 · 체력 ×1.45 · 공격 ×1.3 · 적 수 ×1.3 · 고등급 장비 확률 ↑'},
  {n:'마스터',ic:'👑',c:'#ff6a6a',dl:8,hp:2.1,atk:1.7,cnt:1.6,rolls:2,d:'적 Lv88~113 · 체력 ×2.1 · 공격 ×1.7 · 적 수 ×1.6 · 고등급 장비 확률 ↑↑'}];
const jangOfId=id=>{const i=chOf(id);return i>=0?chJang(CHAPTERS[i]):1};
function jtOf(j){S.jt=S.jt||{};return S.jt[j]||0}
function tierOf(id){return jtOf(jangOfId(id))}
function tierClears(j,t){if(!t)return S.clears;S.jtc=S.jtc||{};S.jtc[j]=S.jtc[j]||{};return S.jtc[j][t]||(S.jtc[j][t]={})}
function jangStory(j){return CHAPTERS.filter(c=>chJang(c)===j).flatMap(c=>c.story)}
function jangDone(j,t){const L=jangStory(j),C=tierClears(j,t);return L.filter(id=>(C[id]||0)>0).length}
function tierUnlocked(j,t){if(!t)return true;const L=jangStory(j);return L.length>0&&jangDone(j,t-1)===L.length}

/* ---------- 지도·막 선택이 그 장의 난도 진행을 보이도록: 그리는 동안만 클리어 기록을 바꿔 끼움 ---------- */
let TV_REAL=null;
function withTierView(fn){if(TV_REAL||!S)return fn();const js=Object.keys(S.jt||{}).filter(j=>S.jt[j]>0);if(!js.length)return fn();
  const real=S.clears,view=Object.assign({},real);
  js.forEach(j=>{const t=S.jt[j];jangStory(+j).concat(CHAPTERS.filter(c=>chJang(c)===+j).flatMap(c=>c.side)).forEach(id=>delete view[id]);Object.assign(view,tierClears(+j,t))});
  TV_REAL=real;S.clears=view;try{return fn()}finally{S.clears=real;TV_REAL=null}}
const _saveGameTV=saveGame;saveGame=function(){if(TV_REAL){const v=S.clears;S.clears=TV_REAL;try{return _saveGameTV()}finally{S.clears=v}}return _saveGameTV()};
const _showMapTV=showMap;showMap=function(...a){const r=withTierView(()=>_showMapTV(...a));tierMapDecor();return r};
if(typeof openMakSel==='function'){const _oms=openMakSel;openMakSel=function(){return withTierView(()=>_oms())}}

/* ---------- 전투: 난도 적용 ---------- */
let NB_TIER=0;
const _newBattleTV=newBattle;newBattle=function(id){const t=tierOf(id);if(!t){NB_TIER=0;const r=_newBattleTV(id);W.tier=0;return r}
  const T=TIER[t],def=BATTLES[id],keep={lv:def.enemyLv,mul:def.mul,bl:def.bossLv};const m=def.mul||[1,1];
  const tl=typeof tierLv==='function'?tierLv(def.enemyLv,t):def.enemyLv+T.dl;const dlv=tl-def.enemyLv;def.enemyLv=tl;def.mul=[m[0]*T.hp,m[1]*T.atk];if(def.bossLv)def.bossLv+=dlv;NB_TIER=t;
  let r;try{r=_newBattleTV(id)}finally{def.enemyLv=keep.lv;def.mul=keep.mul;def.bossLv=keep.bl;NB_TIER=0}
  W.tier=t;W.units.forEach(u=>{if(u.team===1&&u.boss&&u.isGen){u.maxhp=Math.round(u.maxhp*T.hp);u.hp=u.maxhp;u.atk*=T.atk}});
  setTimeout(()=>{if(W&&W.tier===t)toast(`${T.ic} ${jangOfId(id)}장 ${T.n} — 적이 더 많고 강해요`)},1300);return r};
/* 적 수 늘리기: 무리마다 보스가 아닌 적을 비율만큼 더 */
const _spawnGroupTV=spawnGroup;spawnGroup=function(gi){const out=_spawnGroupTV(gi);const t=(W&&W.tier)||NB_TIER;if(!t||!out)return out;
  const base=out.filter(u=>!u.boss&&!u.isGen&&!(CLS[u.cls]&&CLS[u.cls].once));let n=Math.round(base.length*(TIER[t].cnt-1));
  for(let i=0;i<n&&base.length;i++){const s=base[i%base.length];let x=s.x+(Math.random()-.5)*60,y=s.y+(Math.random()-.5)*40;
    if(!walkable(x,y)){x=s.x;y=s.y}const c=Object.assign({},s,{id:UID++,x,y,buffs:[],target:null,path:null,pathGoal:null,home:{x,y},kills:0,animT:Math.random(),cdT:Math.random()*.5});
    W.units.push(c);out.push(c)}return out};
/* 고등급 확률 */
const _rollGradeTV=rollGrade;rollGrade=function(boss){let g=_rollGradeTV(boss);const t=W&&W.tier||0;for(let i=0;i<(t?TIER[t].rolls:0);i++)g=Math.max(g,_rollGradeTV(boss));return g};
/* 승리 기록 · 다음 난도 열림 */
const _battleRewardsTV=battleRewards;battleRewards=function(win){const t=W&&W.tier||0,id=W&&W.bid;const rep=_battleRewardsTV(win);
  if(win&&t&&id){const j=jangOfId(id);const was=tierUnlocked(j,t+1);tierClears(j,t)[id]=(tierClears(j,t)[id]||0)+1;
    rep.drops&&rep.drops.unshift(`${TIER[t].ic} ${TIER[t].n} 진행 ${jangDone(j,t)}/${jangStory(j).length}`);
    if(t<2&&!was&&tierUnlocked(j,t+1))setTimeout(()=>toast(`${j}장 ${TIER[t].n} 완료! 설정에서 ${TIER[t+1].ic} ${TIER[t+1].n}를 고를 수 있어요`),1500);saveGame()}
  else if(win&&!t&&id){const j=jangOfId(id);if(tierUnlocked(j,1)&&!(S.jtOpen||{})[j]){(S.jtOpen=S.jtOpen||{})[j]=1;setTimeout(()=>toast(`${j}장 완료! 설정 ⚙에서 ${j}장을 ⚔ 숙련자로 1막부터 다시 할 수 있어요`),1500)}}
  return rep};
/* 숙련자·마스터로 이야기 전투를 할 때는 대화 없이 바로 전투 */
const _startStageTV=startStage;startStage=function(id){if(tierOf(id)>0&&!BATTLES[id].side){hide('mapui');beginBattle(id);return}return _startStageTV(id)};

/* ---------- 지도: 난도 표시 + ⚙ 설정 버튼 ---------- */
function tierMapDecor(){const ui=$('mapui');if(!ui||!S)return;const ch=CHAPTERS[withTierView(()=>curChapter())];if(!ch)return;const j=chJang(ch),t=jtOf(j);
  const ban=ui.querySelector('.banner b');if(ban&&t&&!ban.dataset.tv){ban.dataset.tv=1;ban.insertAdjacentHTML('afterbegin',`<span style="color:${TIER[t].c}">${TIER[t].ic} ${TIER[t].n}</span> · `)}
  if(!ui.querySelector('.mapset')){const b=document.createElement('button');b.className='mapset';b.textContent='⚙ 설정';b.onclick=()=>{sfx('click');openSettings()};
    ui.appendChild(b)}const sb=ui.querySelector('.mapset'),fb=ui.querySelector('.mapfs'),mb=ui.querySelector('.mapmenu');const ref=fb||mb;if(sb&&ref){const r=ref.getBoundingClientRect();sb.style.left=Math.round(r.right+8)+'px'}}

/* ---------- 설정 창 ---------- */
function openSettings(){const box=$('modalBox');const inB=scene==='battle'&&W&&!W.over;const wasP=typeof paused!=='undefined'?paused:false;if(inB)paused=true;
  const js=[1,2,3,4,5].filter(j=>jangStory(j).length);
  const rows=js.map(j=>{const cur=jtOf(j);return`<div class="tjrow"><b>${j}장 <small>${esc((SAGA[j-1]||{}).n||'')}</small></b>${TIER.map((T,t)=>{const op=tierUnlocked(j,t);const dn=jangDone(j,t),N=jangStory(j).length;
      return`<button class="tjb ${cur===t?'on':''}" style="--tc:${T.c}" data-j="${j}" data-t="${t}" ${op&&!inB?'':'disabled'}><span>${T.ic} ${T.n}</span><small>${op?`${dn}/${N}`:'🔒 '+(t?`${TIER[t-1].n} 완료 후`:'')}</small></button>`}).join('')}</div>`}).join('');
  box.innerHTML=`<h2>⚙ 설정</h2>
   <div class="card setc"><div class="ct">소리</div><div class="btnrow" style="justify-content:flex-start"><button id="stSnd">${AU.on?'🔊 소리 켜짐':'🔇 소리 꺼짐'}</button></div>${volUI()}</div>
   ${typeof fsCan==='function'&&fsCan()?`<div class="card setc"><div class="ct">화면</div><div class="btnrow" style="justify-content:flex-start"><button id="stFs">${fsOn()?'🗗 창 모드로':'⛶ 전체화면'}</button></div></div>`:''}
   <div class="card setc"><div class="ct">게임 난도 <span class="dim small">장마다 따로 골라요</span></div>
    <div class="dim small">한 장을 끝까지 깨면 그 장을 1막부터 다음 난도로 다시 할 수 있어요. 레벨과 장비는 그대로 이어져요. (높은 난도로 다시 할 때는 대화 없이 전투만)</div>
    ${rows}<div class="dim small">${TIER.slice(1).map(T=>`${T.ic} <b>${T.n}</b>: ${T.d}`).join('<br>')}</div>${inB?'<div class="dim small">⚠ 난도는 전투 밖에서 바꿀 수 있어요</div>':''}</div>
   <div class="btnrow"><button id="stClose">닫기</button></div>`;
  box.classList.add('wide');show('modal');
  $('stSnd').onclick=()=>{AU.on=!AU.on;if($('sndBtn')&&$('sndBtn').textContent!=='⚙')$('sndBtn').textContent=AU.on?'♪':'♪̸';applyVol();openSettings()};
  if($('stFs'))$('stFs').onclick=()=>{toggleFS();setTimeout(openSettings,300)};
  box.querySelectorAll('.tjb:not([disabled])').forEach(b=>b.onclick=()=>{const j=+b.dataset.j,t=+b.dataset.t;(S.jt=S.jt||{})[j]=t;saveGame();sfx('click');
    toast(`${j}장을 ${TIER[t].ic} ${TIER[t].n}(으)로 해요${t?' — 1막부터':''}`);viewCh=null;if(scene!=='battle'&&!$('mapui').classList.contains('hidden'))showMap();openSettings()});
  $('stClose').onclick=()=>{hide('modal');box.classList.remove('wide');if(inB)paused=wasP}}

/* ---------- 저장 창: 저장 관련 내용만 ---------- */
addEventListener('load',()=>{if(typeof viewSave!=='function')return;const _v=viewSave;viewSave=function(){return _v().replace(/<div class="card"><div class="ct">소리 설정<\/div>[\s\S]*?<\/div><\/div>\s*/,'')}});
function openSavePanel(){const box=$('modalBox');box.innerHTML=`<h2>💾 저장 · 불러오기</h2><div class="svpanel">${viewSave()}</div><div class="btnrow"><button id="svClose">닫기</button></div>`;
  {const sp=box.querySelector('.svpanel');const sl=[...sp.children].find(c=>/저장 슬롯/.test((c.querySelector('.ct')||{}).textContent||''));if(sl)sp.insertBefore(sl,sp.firstChild)}
  box.classList.add('wide');show('modal');
  box.onclick=e=>{const b=e.target.closest('[data-act]');if(!b||!b.dataset.act.startsWith('sv'))return;sfx('click');const rc=renderCastle;let re=false;renderCastle=()=>{re=true};
    try{saveAct(b.dataset.act,b.dataset)}finally{renderCastle=rc}
    if(re){const code=$('svCode')?$('svCode').value:'';openSavePanel();if(/svLoad|svImport/.test(b.dataset.act)&&scene!=='battle')showMap()}};
  $('svClose').onclick=()=>{hide('modal');box.classList.remove('wide');box.onclick=null}}

/* ---------- 메뉴 · 첫 화면 · 전투 버튼 연결 ---------- */
const _openMapMenuTV=openMapMenu;openMapMenu=function(){withTierView(()=>_openMapMenuTV());
  const box=$('modalBox');[...box.querySelectorAll('.card')].forEach(c=>{if(/소리/.test(c.querySelector('.ct')?.textContent||''))c.remove()});
  const sv=$('mmSave');if(sv){sv.onclick=()=>{hide('modal');openSavePanel()};const b=document.createElement('button');b.id='mmSet';b.textContent='⚙ 설정 (소리·화면·게임 난도)';
    b.onclick=()=>{hide('modal');openSettings()};sv.insertAdjacentElement('afterend',b)}};
if($('loadBtn'))$('loadBtn').onclick=()=>{audioInit();sfx('click');hide('title');showMap();openSavePanel()};
if($('sndBtn')){const b=$('sndBtn');b.textContent='⚙';b.title='설정';b.onclick=e=>{e.stopPropagation();sfx('click');openSettings()}}

(function(){const st=document.createElement('style');st.textContent=`
.mapset{position:fixed;top:max(12px,env(safe-area-inset-top));font-size:15px;padding:8px 12px}
.setc{text-align:left}.tjrow{display:grid;grid-template-columns:110px repeat(3,minmax(0,1fr));gap:6px;align-items:center;margin:6px 0}
.tjrow b{color:var(--gold)}.tjrow b small{display:block;color:#ccc;font-weight:normal;font-size:11px}
.tjb{display:flex;flex-direction:column;align-items:center;padding:6px 4px!important;border-color:color-mix(in srgb,var(--tc) 55%,transparent)!important}
.tjb small{font-size:11px;opacity:.7}.tjb.on{background:rgba(90,70,20,.85);border-color:var(--tc)!important;box-shadow:0 0 10px color-mix(in srgb,var(--tc) 50%,transparent)}
.svpanel{max-height:62vh;overflow:auto;text-align:left}`;document.head.appendChild(st)})();
