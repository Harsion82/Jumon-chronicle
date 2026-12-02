"use strict";
/* =====================================================================
   막 선택 — 5장 × 10막 전체를 펼쳐 보여 주고, 열린 막을 골라 이동
   ===================================================================== */
const SAGA=[
  {n:'하랑의 새싹',d:'작은 부족의 소년이 고조선의 이름 있는 장수가 된다',m:['하랑의 새싹','강을 따라','개마의 눈','구미호의 숲','옥저의 바다','아사달 가는 길','아사달의 축제','성 안의 그림자','국경 수비대','흑철의 그림자']},
  {n:'무너지는 왕검성',d:'배신과 몰락, 부여에서 졸본으로',m:['승전의 밤','쫓기는 길','하랑의 불길','금와의 궁','마구간의 왕자','엄리대수','비류수의 산채','범의 결투','아라의 결심','왕검성 함락']},
  {n:'신단수 아래',d:'부족 연합과 고구려 건국',m:['여우 마을의 부탁','예맥의 초원','왕녀의 깃발','부여의 사절','동예의 활','강물이 붉다','신단수 아래','고구려의 첫걸음','요동 반격','요동 탈환']},
  {n:'한강을 넘어',d:'남쪽 삼한과의 외교와 전쟁',m:['남쪽 길','소도의 방울','목지국의 진왕','흑요석 사교','쇠의 나라','검은 돛','진한의 거서간','가야의 바람','남쪽 연합','흑요석 신전']},
  {n:'한반도의 아침',d:'총공세, 통일 전쟁, 그리고 거신',m:['북쪽의 불길','남북 양면전','졸본성 포위','배신자의 최후','장군 양진','진한의 여섯 마을','아홉 간의 강','백두와 삼족오','한반도의 아침','신단수 아래 다시']}];
const chJang=c=>c.jang||1;
function chIndexOf(j,m){return CHAPTERS.findIndex(c=>chJang(c)===j&&c.no===m)}
let MS_TAB=null;
function openMakSel(){const cur=CHAPTERS[curChapter()];if(MS_TAB===null)MS_TAB=chJang(cur);
  let box=$('makSel');if(!box){box=document.createElement('div');box.id='makSel';box.className='modal';document.body.appendChild(box);
    box.onclick=e=>{if(e.target===box)closeMakSel()}}
  const tabs=SAGA.map((J,ji)=>{const j=ji+1;const idx=CHAPTERS.map((c,i)=>i).filter(i=>chJang(CHAPTERS[i])===j);
    const done=idx.filter(i=>CHAPTERS[i].story.every(isCleared)).length;
    return`<button class="mstab ${MS_TAB===j?'on':''} ${idx.length?'':'none'}" data-j="${j}"><b>${j}장</b><span>${J.n}</span><small>${idx.length?`완료 ${done}/10`:'준비 중'}</small></button>`}).join('');
  const J=SAGA[MS_TAB-1];
  const cards=J.m.map((nm,mi)=>{const m=mi+1;const i=chIndexOf(MS_TAB,m);const c=i>=0?CHAPTERS[i]:null;
    let st,cls,sub;
    if(!c){st='제작 중';cls='wip';sub='곧 열려요'}
    else if(!chUnlocked(i)){st='🔒 잠김';cls='lock';sub='앞 막을 끝내면 열려요'}
    else{const n=c.story.filter(isCleared).length;const all=n===c.story.length;st=all?'✔ 완료':n?`▶ 진행 중`:'▶ 새 막';cls=all?'done':'open';sub=`이야기 ${n}/${c.story.length}`+(c.side&&c.side.length?` · 보조 ${c.side.length}`:'')}
    const here=c&&c===cur;
    return`<button class="mscard ${cls} ${here?'here':''}" ${i>=0&&chUnlocked(i)?`data-i="${i}"`:'disabled'}>
      <span class="msno">${m}막</span><b>${esc(c?c.name:nm)}</b><span class="msst">${st}${c&&c.preview?' · 체험판':''}</span><small>${sub}</small>
      ${c&&cls!=='wip'?`<i class="msbar"><i style="width:${c.story.filter(isCleared).length/c.story.length*100}%"></i></i>`:''}${here?'<em>지금 여기</em>':''}</button>`}).join('');
  box.innerHTML=`<div class="box msbox"><div class="mshead"><h2>📜 막 선택</h2><button class="msx" data-x="1">✕</button></div>
    <div class="mstabs">${tabs}</div>
    <div class="msdesc"><b>${MS_TAB}장 「${J.n}」</b> <span class="dim">${J.d}</span></div>
    <div class="msgrid">${cards}</div></div>`;
  box.querySelectorAll('.mstab').forEach(b=>b.onclick=()=>{sfx('click');MS_TAB=+b.dataset.j;openMakSel()});
  box.querySelectorAll('.mscard[data-i]').forEach(b=>b.onclick=()=>{sfx('click');viewCh=+b.dataset.i;closeMakSel();showMap()});
  box.querySelector('.msx').onclick=()=>{sfx('click');closeMakSel()};
  box.classList.remove('hidden');show('makSel')}
function closeMakSel(){const b=$('makSel');if(b)hide('makSel');MS_TAB=null}
const _showMapMS=showMap;showMap=function(...a){_showMapMS(...a);const ui=$('mapui');if(!ui)return;const ch=CHAPTERS[curChapter()];if(!ch)return;const J=chJang(ch);
  const ban=ui.querySelector('.banner b');if(ban&&!ban.dataset.ms){ban.dataset.ms=1;ban.textContent=`${J}장 ${ch.no}막 · ${ch.name}`}
  let sw=[...ui.querySelectorAll('.mapact')].find(b=>b.textContent.startsWith('📜'));
  if(!sw){sw=document.createElement('button');sw.className='mapact';ui.appendChild(sw)}
  sw.textContent=`📜 막 선택 (${J}장 ${ch.no}막)`;sw.onclick=()=>{sfx('click');openMakSel()}};
(function(){const st=document.createElement('style');st.textContent=`
#makSel{z-index:70}
.msbox{width:min(1040px,96vw);max-height:92vh;overflow:auto;padding:14px 18px!important;text-align:left}
.mshead{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}.mshead h2{font-size:24px!important}
.msx{padding:4px 12px}
.mstabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin-bottom:8px}
.mstab{display:flex;flex-direction:column;align-items:flex-start;gap:1px;padding:6px 10px!important;text-align:left;border-radius:10px}
.mstab b{color:var(--gold);font-size:16px}.mstab span{font-size:13px}.mstab small{font-size:11px;opacity:.6}
.mstab.on{background:rgba(90,70,20,.85);border-color:var(--gold);box-shadow:0 0 10px rgba(232,196,106,.35)}.mstab.none{opacity:.55}
.msdesc{margin:2px 2px 8px;font-size:14px;text-align:left}.msdesc b{color:var(--gold)}
.msgrid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
.mscard{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:9px 10px 12px!important;min-height:104px;text-align:left;border-radius:10px;overflow:hidden}
.mscard .msno{font-size:11px;opacity:.6}.mscard b{font-size:15px;line-height:1.25}.mscard .msst{font-size:12px}.mscard small{font-size:11px;opacity:.6}
.mscard.done{border-color:#6fbf6f}.mscard.done .msst{color:#9fe09f}
.mscard.open{border-color:var(--gold)}.mscard.open .msst{color:#ffd27a}
.mscard.lock{opacity:.6;border-style:dashed}.mscard.wip{opacity:.38;border-style:dashed;border-color:rgba(255,255,255,.25)}
.mscard.here{box-shadow:0 0 0 2px var(--gold),0 0 14px rgba(232,196,106,.45)}
.mscard em{position:absolute;top:6px;right:8px;font-style:normal;font-size:10px;color:#1a1408;background:var(--gold);border-radius:8px;padding:0 6px}
.msbar{position:absolute;left:0;right:0;bottom:0;height:4px;background:rgba(255,255,255,.08)}.msbar i{display:block;height:100%;background:linear-gradient(90deg,#8a6a2a,#ffd24a)}
.mscard:not(:disabled):hover{transform:translateY(-2px)}
@media (max-width:760px){.msgrid{grid-template-columns:repeat(2,minmax(0,1fr))}.mstabs{grid-template-columns:repeat(5,minmax(0,1fr))}.mstab span{display:none}}
@media (max-height:500px){.msbox{padding:8px 12px!important;max-height:96vh}.msgrid{gap:5px}.mstabs{gap:4px;margin-bottom:4px}.msdesc{margin:0 2px 5px;font-size:12px}.mscard small{display:none}.mscard b{font-size:13px}.mscard{min-height:62px;padding:5px 8px 8px!important}.mstab small{display:none}.mshead{margin-bottom:4px}.mstab{padding:4px 8px!important}.mstab span{font-size:11px}.mshead h2{font-size:18px!important}}
`;document.head.appendChild(st)})();
