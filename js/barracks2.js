"use strict";
/* =====================================================================
   훈련장(병영) 정리
   · 장수 편성 + 출전 병사를 한 화면 「출전 편성」으로 합침
   · 병사는 작은 카드(모습·이름·병종·레벨·체력/공격/방어)로만 — 누르면 자세히 창
   · 자세히 창: 능력치 · 장비 · 기술 · 등급 모습 + 출전/예비·승급·해산
   ===================================================================== */
function tStatBrief(t){const f=troopStat(t);return{hp:Math.round(f.hp),atk:Math.round(f.atk),def:Math.round(f.def)}}
troopRow=function(t){const T=TIERS[t.tier];const s=tStatBrief(t);
  return`<button class="trow2 tcard${t.squad>=0?' on':''}" data-act="teq" data-id="${t.id}">${clsSprite(t.cls,42,t.tier)}
    <span class="tcm"><b class="tier${t.tier}">${T.mark} ${esc(t.name)}</b><small>${T.name} ${CLS[t.cls].name} · Lv${t.lv}</small>
    <span class="tcs"><i>♥</i>${s.hp} <i>⚔</i>${s.atk} <i>🛡</i>${s.def}</span></span></button>`};

const _viewBarracksB2=viewBarracks;viewBarracks=function(){const keep=CT.troop;CT.troop=null;let h;try{h=_viewBarracksB2()}finally{CT.troop=keep}
  const tp=document.createElement('template');tp.innerHTML=h;const R=tp.content;
  const cardOf=re=>[...R.querySelectorAll('.card')].find(c=>{const t=c.querySelector(':scope>.ct');return t&&re.test(t.textContent)});
  const cGen=cardOf(/^출전 편성/),cDep=cardOf(/^출전 병사/),cRes=cardOf(/^예비대/);
  if(cGen&&cDep){const dep=depGens(),D=S.troops.filter(t=>t.squad>=0),tcap=troopCap();
    const chips=fullParty().map(k=>{const on=dep.includes(k);return`<button class="gchip ${on?'on':''}" data-act="gdep" data-k="${k}" ${k==='leon'?'disabled title="주인공은 늘 출전"':''}><img src="${ASSET_LIST[GEN[k].pt]}"><span>${esc(GEN[k].name)}<small>Lv${S.gens[k].lv}</small></span></button>`}).join('');
    const box=document.createElement('div');box.className='card depbox';
    box.innerHTML=`<div class="ct">출전 편성 <span class="pts">${dep.length+D.length}/${ARMY_MAX}명</span></div>
      <div class="dsec"><span class="dlab">장수 <b>${dep.length}/${GEN_DEP_MAX}</b></span><div class="gchips">${chips}</div></div>
      <div class="dsec"><span class="dlab">병사 <b>${D.length}/${tcap}</b><small>눌러서 자세히</small></span><div class="list tgrid">${D.map(troopRow).join('')||'<div class="dim small">비어 있어요 — 예비대에서 출전시키세요</div>'}</div></div>`;
    cGen.replaceWith(box);const grid=cDep.parentElement;cDep.remove();
    if(cRes){const L=S.troops.filter(t=>t.squad<0);cRes.innerHTML=`<div class="ct">예비대 <span class="dim">${L.length}/${RESERVE_MAX}</span> <span class="dim small">전투에 나가지 않는 병사 · 눌러서 자세히</span></div><div class="list tgrid">${L.map(troopRow).join('')||'<div class="dim small">비어 있어요</div>'}</div>`;
      if(grid&&grid.classList.contains('squads'))grid.replaceWith(cRes)}}
  const d=document.createElement('div');d.appendChild(R.cloneNode(true));return d.innerHTML};

/* 작은 탭: 장수 편성 + 출전 병사 → 하나로 */
const _stGroupsB2=stGroups;stGroups=function(tab,B){if(tab!=='barracks')return _stGroupsB2(tab,B);
  const one=s=>[...B.querySelectorAll(s)];const hire=stCards(B,/고용소|신병 모집/).map(c=>c.parentElement.classList.contains('grid')?c.parentElement:c);
  return[{k:'dep',l:'⚔ 출전 편성',e:[...one('.sortbar'),...stCards(B,/^출전 편성/)]},
    {k:'res',l:'⛺ 예비대',e:[...one('.sortbar:not(.aeq)'),...stCards(B,/^예비대/)]},
    {k:'hire',l:'📯 고용 · 모집',e:[...new Set(hire)]}]};
if(CT.sub&&CT.sub.barracks==='gdep')CT.sub.barracks='dep';

/* ---------- 병사 자세히 창 ---------- */
function troopPopHTML(t){const T=TIERS[t.tier],st=upgradeState(t),on=t.squad>=0;
  const tp=document.createElement('template');tp.innerHTML=troopDetailHTML(t);const c=tp.content.querySelector('.tdetail');
  const hd=c&&c.querySelector(':scope>.ct');if(hd)hd.remove();const tl=c&&c.querySelector('.tlooks');if(tl)tl.remove();
  const looks=[0,1,2].map(i=>`<span class="tlook${i===t.tier?' on':''}">${clsSprite(t.cls,38,i)}<small>${TIERS[i].mark||''}${TIERS[i].name}</small></span>`).join('<b class="dim">›</b>');
  const ex=t.lv>=TROOP_MAX?100:t.exp/troopNext(t.lv)*100;
  return`<div class="tpop"><div class="tph">${clsSprite(t.cls,64,t.tier)}<div class="tphn"><h3><b class="tier${t.tier}">${T.mark} ${esc(t.name)}</b></h3>
      <small>${T.name} ${CLS[t.cls].name} · Lv${t.lv} · ${on?'출전 중':'예비대'}</small><div class="bar"><i style="width:${ex}%"></i></div></div>
      <div class="tplooks">${looks}</div><button class="mini tpx" data-act="tback" title="닫기">✕</button></div>
    ${c?c.innerHTML:''}
    <div class="btnrow tpbtn"><button class="${on?'':'go'}" data-act="tdep" data-id="${t.id}">${on?'예비대로':'출전'}</button>
      ${t.tier<2?`<button class="${st.ok?'go':''}" data-act="upg" data-id="${t.id}" title="${esc(st.why||'')}">${TIERS[t.tier+1].mark} 승급${st.ok?' 💰'+st.cost:''}</button>`:'<span class="dim small">최고 등급</span>'}
      <button data-act="dismiss" data-id="${t.id}">해산</button><button data-act="tback">닫기</button></div></div>`}
function openTroopPop(){const t=CT.troop&&troopById(CT.troop);const box=$('modalBox');if(!t){CT.troop=null;if(box.querySelector('.tpop'))hide('modal');return}
  box.className='box wide tpopbox';box.innerHTML=troopPopHTML(t);show('modal');
  box.querySelectorAll('[data-act]').forEach(b=>b.onclick=e=>{e.stopPropagation();const a=b.dataset.act;if(a!=='tback')CT._tp=true;act(a,b.dataset)})}
const _renderCastleB2=renderCastle;renderCastle=function(...a){const r=_renderCastleB2(...a);
  const box=$('modalBox');if(CT._tp&&CT.troop&&CT.tab==='barracks'){CT._tp=false;openTroopPop()}
  else if(box&&box.querySelector('.tpop')){CT.troop=null;hide('modal');box.className='box'}return r};
const _actB2=act;act=function(a,d){if(a==='teq')CT._tp=true;if(a==='tback'){CT.troop=null;CT._tp=false;const box=$('modalBox');if(box.querySelector('.tpop')){hide('modal');box.className='box'}}
  return _actB2(a,d)};
/* 장비 고르기 창에서 돌아오면 자세히 창으로 */
if(typeof openTroopPicker==='function'){const _otpB2=openTroopPicker;openTroopPicker=function(t,s){const box=$('modalBox');box.className='box';_otpB2(t,s);
  box.querySelectorAll('.pkrow').forEach(b=>b.addEventListener('click',()=>{CT._tp=true},true));
  const n=$('pkNone');if(n)n.addEventListener('click',()=>{CT._tp=true},true);
  const c=$('pkClose');if(c)c.onclick=()=>openTroopPop()}}
/* 바깥(어두운 곳)을 누르면 닫기 */
$('modal').addEventListener('click',e=>{if(e.target.id==='modal'&&$('modalBox').querySelector('.tpop')){CT.troop=null;hide('modal');$('modalBox').className='box'}});

(function(){const st=document.createElement('style');st.textContent=`
#cBody .depbox .dsec{display:flex;gap:8px;align-items:flex-start;margin-top:6px}
#cBody .depbox .dlab{flex:0 0 58px;display:flex;flex-direction:column;font-size:13px;color:var(--gold,#e8c77a);padding-top:4px}
#cBody .depbox .dlab b{color:#fff;font-size:14px}#cBody .depbox .dlab small{color:#9a8f7a;font-size:10px;margin-top:2px}
#cBody .depbox .dsec>:last-child{flex:1;min-width:0}
#cBody .gchips{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:5px}
#cBody .gchip{display:flex;align-items:center;gap:5px;padding:3px 6px 3px 3px;border-radius:8px;border:1px solid rgba(255,255,255,.14);background:rgba(0,0,0,.35);color:#cfc6b4;text-align:left;font-size:13px;opacity:.6}
#cBody .gchip.on{opacity:1;border-color:#7fcf7f;background:rgba(60,110,60,.28);color:#fff}
#cBody .gchip img{width:28px;height:28px;border-radius:6px;object-fit:cover}#cBody .gchip span{display:flex;flex-direction:column;line-height:1.15}#cBody .gchip small{font-size:10px;color:#a9a08c}
#cBody .list.tgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:5px}
#cBody .tcard{display:flex;align-items:center;gap:6px;padding:3px 8px 3px 3px;border-radius:8px;border:1px solid rgba(255,255,255,.12);background:rgba(0,0,0,.38);color:#e9e2d2;text-align:left;width:100%;min-width:0}
#cBody .tcard:hover{border-color:#e8c77a}#cBody .tcard.on{border-color:rgba(127,207,127,.5)}
#cBody .tcard>.ico,#cBody .tcard>i,#cBody .tcard>span:first-child{flex:0 0 auto}
#cBody .tcard .tcm{display:flex;flex-direction:column;min-width:0;line-height:1.2}
#cBody .tcard .tcm b{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#cBody .tcard .tcm small{font-size:11px;color:#a9a08c;white-space:nowrap}
#cBody .tcard .tcs{font-size:11px;color:#d9d0bd;white-space:nowrap}#cBody .tcard .tcs i{font-style:normal;font-size:10px;margin:0 1px 0 4px;opacity:.8}#cBody .tcard .tcs i:first-child{margin-left:0}
.modal .box.tpopbox{width:min(760px,96vw);padding:12px 16px;text-align:left}
.tpop .tplooks{display:flex;align-items:center;gap:3px}.tpop .tplooks small{font-size:10px}.tpop .tplooks .tlook{padding:1px 4px}
.tpop .tdgrid{margin-top:2px}.tpop .ct2{margin:0 0 4px}
.tpop .tph{display:flex;align-items:center;gap:10px;margin-bottom:8px}.tpop .tphn{flex:1;min-width:0}.tpop .tphn h3{margin:0;font-size:18px}
.tpop .tphn small{color:#a9a08c}.tpop .tphn .bar{height:5px;margin-top:4px;max-width:220px}.tpop .tpx{align-self:flex-start}
.tpop .tpbtn{margin-top:10px;display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}
@media (max-height:520px) and (orientation:landscape){
 #cBody .depbox .dlab{flex-basis:46px;font-size:12px}#cBody .gchips{grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:4px}
 #cBody .gchip img{width:22px;height:22px}#cBody .gchip{font-size:12px}
 #cBody .list.tgrid{grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:4px}
 .modal .box.tpopbox{padding:8px 10px;max-height:96vh}.tpop .tph{margin-bottom:2px}.tpop .tphn h3{font-size:15px}
 #cBody .gchips{display:flex;overflow-x:auto;gap:4px;scrollbar-width:thin}#cBody .gchip{flex:0 0 auto}
 .tpop .pst{padding:2px}.tpop .teqs{gap:4px;margin-top:4px}.tpop .eqslot{padding:4px 6px;min-height:0}.tpop .eqslot .ico{transform:scale(.8)}.tpop .tpbtn{margin-top:4px}.tpop .tpbtn button{padding:4px 12px}}
`;document.head.appendChild(st)})();
