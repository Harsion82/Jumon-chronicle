"use strict";
/* =====================================================================
   특성 미리보기 — 칸을 눌러 찍으면 우선 미리보기, [확정]을 눌러야 저장됨
   · 확정 전에 다른 장수·다른 탭으로 가거나 전투에 나가면 미리보기는 취소됨
   · 확정 전에는 저장 파일에 확정된 상태만 기록됨
   ===================================================================== */
const TP_KEYS=['skills','ar','pr'];
function talSnap(k){const g=S.gens[k];const o={k,kp:g.kp,nsl:g.nsl?[...g.nsl]:null,n:0};TP_KEYS.forEach(x=>o[x]=g[x]?{...g[x]}:g[x]);return o}
function talRevert(msg){const P=CT.tprev;if(!P)return;const g=S.gens[P.k];if(g){TP_KEYS.forEach(x=>g[x]=P[x]);g.kp=P.kp;g.nsl=P.nsl}CT.tprev=null;if(msg&&P.n)toast('확정하지 않은 특성은 취소했어요')}
function talConfirm(){const P=CT.tprev;if(!P)return;CT.tprev=null;saveGame();toast(`찍은 특성·기술 ${P.n}개를 확정했어요`)}
/* 저장할 때는 확정된 상태만 */
const _saveGameTP=saveGame;saveGame=function(){const P=CT&&CT.tprev;if(!P)return _saveGameTP();const g=S.gens[P.k];if(!g)return _saveGameTP();
  const cur={kp:g.kp,nsl:g.nsl};TP_KEYS.forEach(x=>cur[x]=g[x]);TP_KEYS.forEach(x=>g[x]=P[x]);g.kp=P.kp;g.nsl=P.nsl;try{_saveGameTP()}finally{TP_KEYS.forEach(x=>g[x]=cur[x]);g.kp=cur.kp;g.nsl=cur.nsl}};
/* 찍기 = 미리보기에 더하기 */
const _learnTP=learn;learn=function(key,b,t){if(CT.tprev&&CT.tprev.k!==key)talRevert(true);if(!CT.tprev)CT.tprev=talSnap(key);
  const r=_learnTP(key,b,t);if(r)CT.tprev.n++;else if(!CT.tprev.n)CT.tprev=null;return r};
function tpWrap(fn,ok){return function(key,...r){if(CT.tprev&&CT.tprev.k!==key)talRevert(true);const fresh=!CT.tprev;if(fresh)CT.tprev=talSnap(key);
  const res=fn(key,...r);if(ok(res))CT.tprev.n++;else if(fresh)CT.tprev=null;return res}}
passUp=tpWrap(passUp,r=>r&&r.ok);actUp=tpWrap(actUp,r=>r&&r.ok);
const _resetSkillsTP=resetSkills;resetSkills=function(key){talRevert(false);return _resetSkillsTP(key)};
/* 다른 곳으로 가면 취소 */
const _renderCastleTP=renderCastle;renderCastle=function(...a){const P=CT.tprev;if(P&&(CT.tab!=='gen'||CT.gen!==P.k||CT.gview!=='skill'))talRevert(true);return _renderCastleTP(...a)};
const _newBattleTP=newBattle;newBattle=function(id){talRevert(true);return _newBattleTP(id)};
const _showMapTP=showMap;showMap=function(...a){talRevert(true);return _showMapTP(...a)};
/* 화면: 미리보기 막대 */
const _treeTP=talentTreeHTML;talentTreeHTML=function(k){const h=_treeTP(k);const P=CT.tprev&&CT.tprev.k===k?CT.tprev:null;
  const bar=P?`<div class="tpbar on"><b>👁 미리보기</b><span>${P.n}번 찍는 중 · 남은 포인트 ${S.gens[k].kp} — 확정해야 저장돼요</span><button class="mini go" data-act="talok">✔ 확정</button><button class="mini" data-act="talno">✖ 취소</button></div>`
    :`<div class="tpbar"><span class="dim small">${TP_TOUCH()?'칸을 눌러 설명을 보고 [배우기]로 찍어요':'칸을 누를 때마다 1포인트씩 찍혀요'} — 미리보기로 찍히고, 마지막에 [확정]을 눌러야 저장돼요.</span></div>`;
  return bar+h};
/* PC: 칸을 누르면 바로 1포인트 투자(미리보기) · 모바일(터치): 지금처럼 눌러서 설명 보고 버튼으로 투자 */
const TP_TOUCH=()=>{try{return matchMedia('(pointer:coarse)').matches||('ontouchstart' in window&&navigator.maxTouchPoints>0&&!matchMedia('(pointer:fine)').matches)}catch(e){return false}};
const _actTP=act;act=function(a,d){
  if(a==='tsel2'&&!TP_TOUCH()){const k=CT.gen;let st=null;
    if(d.t==='p')st=passUpState(k,+d.i);else if(d.t==='n')st=learnState(k,+d.b,+d.i);else st=actUpState(k,d.id);
    if(st&&st.ok){if(d.t==='p')passUp(k,+d.i);else if(d.t==='n')learn(k,+d.b,+d.i);else actUp(k,d.id);sfx('lvup')}
    else if(st&&st.why&&!/최대|끝까지|다 배/.test(st.why))toast(st.why);
    return _actTP(a,d)}
  if(a==='talok'){talConfirm();sfx('lvup');renderCastle();return}
  if(a==='talno'){talRevert(false);toast('찍은 특성을 취소했어요');sfx('click');renderCastle();return}
  return _actTP(a,d)};
(function(){const st=document.createElement('style');st.textContent=`.tpbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:4px 0 8px;padding:6px 10px;border-radius:8px;border:1px dashed rgba(255,255,255,.15)}
  .tpbar.on{border:2px solid #ffd24a;background:rgba(90,70,20,.55);position:sticky;top:0;z-index:5}.tpbar.on b{color:#ffe08a}`;document.head.appendChild(st)})();
