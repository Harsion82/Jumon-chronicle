"use strict";
/* 막별 그림판 받기: 전투에 들어가기 전에 그 막 그림판(+공통)을 다 받아 두고 시작.
   지도에 그 막이 뜨면 미리 받기 시작(대화·전투 때 기다림이 거의 없게). */
function chGrpOf(C){return C?'ch'+((C.jang||1)>1?'abcde'[C.jang-1]:'')+C.no:null}
function chGroup(id){const i=chOf(id);return i>=0?chGrpOf(CHAPTERS[i]):null}
function needGroups(id){const i=chOf(id);const g=chGroup(id);return g?['c',g,...((CHAPTERS[i]&&CHAPTERS[i].extraGroups)||[])]:['c']}
(function(){const st=document.createElement('style');st.textContent=`#atlLoad{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;background:rgba(8,6,4,.72);color:#f3e6c8;font:600 16px 'Noto Sans KR',sans-serif}
#atlLoad.hidden{display:none}#atlLoad span{padding:10px 18px;border:1px solid rgba(255,210,120,.45);border-radius:12px;background:rgba(30,18,8,.85)}`;document.head.appendChild(st);
  const d=document.createElement('div');d.id='atlLoad';d.className='hidden';d.innerHTML='<span>전장 그림을 불러오는 중…</span>';document.body.appendChild(d)})();
const _beginBattleAT=beginBattle;beginBattle=function(id){const gs=needGroups(id);
  if(typeof ATL==='undefined'||ATL.loaded(gs))return _beginBattleAT(id);
  show('atlLoad');ATL.loadGroups(gs).then(()=>{hide('atlLoad');_beginBattleAT(id)})};
const _startStageAT=startStage;startStage=function(id){try{ATL.loadGroups(needGroups(id))}catch(e){}return _startStageAT(id)};
const _showMapAT=showMap;showMap=function(...a){const r=_showMapAT(...a);try{const C=CHAPTERS[typeof viewCh==='number'&&viewCh!=null?viewCh:curChapter()];if(C)ATL.loadGroups(['c',chGrpOf(C),...(C.extraGroups||[])])}catch(e){}return r};
/* ASSET_LIST 속 그림판 그림 경로를 '자리표'로 바꿔 둠 → CSS에 넣어도 없는 파일을 찾지 않고, 잘라지면 바로 바뀜 */
try{for(const k in ASSET_LIST)ASSET_LIST[k]=ATL.tag(ASSET_LIST[k])}catch(e){}
