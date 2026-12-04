"use strict";
/* =====================================================================
   마을 화면 — 한 화면에 안 들어가면 내용을 작은 탭으로 나눠 보여 줌
   · 화면을 넘칠 때만 나눔(넉넉한 화면에서는 그대로 한 번에)
   · 고른 작은 탭은 기억해 둠
   · 장비·병사 목록은 여러 줄로 나란히 놓아 아래로 덜 내려가게
   ===================================================================== */
CT.sub=CT.sub||{};
function stCards(B,re){return[...B.querySelectorAll('.card')].filter(c=>{const t=c.querySelector(':scope>.ct');return t&&re.test(t.textContent)})}
function stGroups(tab,B){const one=s=>[...B.querySelectorAll(s)];
  switch(tab){
    case'gen':if(CT.gview==='skill')return null;return[{k:'info',l:'📜 정보',e:one('.gvhero')},{k:'eq',l:'🛡 장비',e:one('.gveq')},{k:'at',l:'📊 능력치',e:one('.gvat')},{k:'sk',l:'⚔ 기술 칸',e:one('.skcard')}];
    case'barracks':{if(CT.troop)return null;const hire=stCards(B,/고용소|신병 모집/).map(c=>c.parentElement.classList.contains('grid')?c.parentElement:c);
      return[{k:'gdep',l:'🎖 장수 편성',e:stCards(B,/출전 편성/)},{k:'dep',l:'⚔ 출전 병사',e:[...one('.sortbar'),...stCards(B,/^출전 병사/)]},
             {k:'res',l:'⛺ 예비대',e:[...one('.sortbar:not(.aeq)'),...stCards(B,/^예비대/)]},
             {k:'hire',l:'📯 고용 · 모집',e:[...new Set(hire)]}]}
    case'cls':{const m=B.querySelector('.clsmain');if(!m)return null;const cs=[...m.children].filter(c=>c.classList.contains('card'));
      const tree=cs.filter(c=>/스킬 나무/.test((c.querySelector(':scope>.ct')||{}).textContent||''));
      return[{k:'info',l:'📜 정보 · 기술',e:cs.filter(c=>!tree.includes(c))},{k:'tree',l:'🌳 스킬 나무',e:tree}]}
    case'bag':return[{k:'eq',l:'🛡 장비',e:stCards(B,/^장비/)},{k:'cons',l:'🧪 소모품',e:stCards(B,/^소모품/)},{k:'quick',l:'⌨ 전투 단축 칸',e:stCards(B,/전투 단축/)}];
    case'codex':return[...B.children].filter(c=>c.classList.contains('card')).map((c,i)=>{const t=(c.querySelector(':scope>.ct')||{}).textContent||'';
      const m=t.match(/(\d+)막/);return{k:'c'+i,l:/^🏆|업적/.test(t)&&!/유니크 ·/.test(t)?'🏆 업적':/도움말/.test(t)?'📖 도움말':/유니크|전설/.test(t)?'💎 유니크 · 전설':/적 도감/.test(t)?`👹 적 ${m?m[1]+'막':''}`:/기록/.test(t)?'📖 기록':t.slice(0,8),e:[c]}});
    case'save':return[{k:'slot',l:'💾 저장 슬롯',e:stCards(B,/저장 슬롯/)},{k:'auto',l:'⏱ 자동 저장',e:stCards(B,/자동 저장/)},{k:'code',l:'🔑 저장 코드',e:stCards(B,/저장 코드/)}];
  }return null}
function applySubtabs(){const B=$('cBody');if(!B||$('castle').classList.contains('hidden'))return;
  if(CT.tab==='save'&&CT._lastTab!=='save')CT.sub.save='slot';CT._lastTab=CT.tab;
  if(CT.tab==='save'){const sl=stCards(B,/저장 슬롯/)[0];if(sl&&sl.parentElement===B&&B.firstElementChild!==sl)B.insertBefore(sl,B.firstElementChild)}
  B.querySelectorAll('.ctabs2').forEach(e=>e.remove());B.querySelectorAll('[data-st-hide]').forEach(e=>{e.style.display='';delete e.dataset.stHide});
  B.querySelectorAll('[data-st-grid]').forEach(e=>{e.style.gridTemplateColumns='';delete e.dataset.stGrid});
  const G=(stGroups(CT.tab,B)||[]).filter(g=>g.e.length);if(G.length<2)return;
  /* 한 화면에 들어가면 나누지 않음 */
  if(B.scrollHeight<=B.clientHeight+6)return;
  let cur=CT.sub[CT.tab];if(!G.find(g=>g.k===cur))cur=G[0].k;
  const all=new Set(G.flatMap(g=>g.e)),show=new Set(G.find(g=>g.k===cur).e);
  all.forEach(e=>{if(!show.has(e)){e.style.display='none';e.dataset.stHide=1;const p=e.parentElement;if(p&&p!==B&&getComputedStyle(p).display==='grid'&&!p.dataset.stGrid){p.dataset.stGrid=1;p.style.gridTemplateColumns='1fr'}}});
  const bar=document.createElement('div');bar.className='ctabs2';
  bar.innerHTML=G.map(g=>`<button data-k="${g.k}" class="${g.k===cur?'on':''}">${g.l}</button>`).join('');
  bar.querySelectorAll('button').forEach(b=>b.onclick=()=>{sfx('click');CT.sub[CT.tab]=b.dataset.k;applySubtabs();B.scrollTop=0;paginate()});
  const host=B.querySelector('.pmain')||B;host.insertBefore(bar,host.firstChild)}
/* 긴 목록은 쪽으로 나눔 — 한 화면에 들어가는 만큼만 보여 주고 ◀ ▶ 로 넘김 */
CT.page=CT.page||{};
const ST_MOB=()=>matchMedia('(max-height:520px) and (orientation:landscape)').matches;
/* 모바일: 붙어 있는 정렬·분류·자동장착 줄을 한 줄로 합침 */
function mergeBars(B){if(!ST_MOB())return;B.querySelectorAll('.sortbar').forEach(sb=>{if(!sb.isConnected||sb.dataset.merged)return;let n=sb.nextElementSibling;
  while(n&&n.classList.contains('sortbar')){const nx=n.nextElementSibling;const sep=document.createElement('i');sep.className='sbsep';sb.appendChild(sep);[...n.childNodes].forEach(c=>sb.appendChild(c));n.remove();n=nx}sb.dataset.merged=1})}
function paginate(){const B=$('cBody');if(!B)return;mergeBars(B);B.querySelectorAll('.stpager').forEach(e=>e.remove());B.querySelectorAll('[data-st-pg]').forEach(e=>{e.style.display='';delete e.dataset.stPg});
  if(B.scrollHeight<=B.clientHeight+6)return;
  const isRow=c=>c.matches('.irow,.trow2,.gcell');
  const conts=[...B.querySelectorAll('.card,.list')].filter(c=>c.offsetParent!==null&&[...c.children].filter(isRow).length>=6);
  const seen=new Set();conts.forEach((C,ci)=>{if(seen.has(C))return;seen.add(C);const rows=[...C.children].filter(isRow);if(rows.length<6)return;
    const cs=getComputedStyle(C);const cols=cs.display==='grid'?Math.max(1,cs.gridTemplateColumns.split(' ').filter(Boolean).length):1;
    const rh=Math.max(...rows.slice(0,Math.min(rows.length,cols*2)).map(r=>r.offsetHeight))+(parseFloat(cs.rowGap)||4);
    const top=rows[0].getBoundingClientRect().top-B.getBoundingClientRect().top+B.scrollTop;const bar=B.querySelector('.pbar');
    const avail=B.clientHeight-(top-B.scrollTop>0?top:0)-54-(bar?bar.offsetHeight+8:0);
    let per=Math.max(cols,cols*Math.floor(avail/rh));if(rows.length<=per)return;
    const key=CT.tab+':'+(CT.sub[CT.tab]||'')+':'+ci;
    const draw=()=>{C.querySelectorAll(':scope>.stpager').forEach(e=>e.remove());rows.forEach(r=>{r.style.display='';delete r.dataset.stPg});
      const pages=Math.ceil(rows.length/per);let pg=Math.min(CT.page[key]||0,pages-1);
      rows.forEach((r,i)=>{if(i<pg*per||i>=(pg+1)*per){r.style.display='none';r.dataset.stPg=1}});
      const P=document.createElement('div');P.className='stpager';
      P.innerHTML=`<button ${pg?'':'disabled'} data-d="-1">◀</button><span>${pg+1} / ${pages} <small>(${pg*per+1}~${Math.min(rows.length,(pg+1)*per)} / ${rows.length})</small></span><button ${pg<pages-1?'':'disabled'} data-d="1">▶</button>`;
      P.querySelectorAll('button').forEach(b=>b.onclick=()=>{sfx('click');CT.page[key]=pg+ +b.dataset.d;draw()});rows[rows.length-1].after(P)};
    draw();while(B.scrollHeight>B.clientHeight+4&&per>cols){per-=cols;draw()}})}
const _renderCastleST=renderCastle;renderCastle=function(...a){const r=_renderCastleST(...a);try{const c=$('castle');if(/undefined/.test(c.style.getPropertyValue('--cbg')))c.style.setProperty('--cbg',`url(${ASSET_LIST[isRoyal()?'bg_barracks':'bg_yard']})`);applySubtabs();paginate()}catch(e){console.warn(e)}return r};
addEventListener('resize',()=>{if(!$('castle').classList.contains('hidden'))setTimeout(()=>{applySubtabs();paginate()},60)});
(function(){const st=document.createElement('style');st.textContent=`
.ctabs2{position:sticky;top:0;z-index:6;display:flex;gap:6px;flex-wrap:nowrap;overflow-x:auto;padding:4px 2px 6px;margin-bottom:4px;
  background:linear-gradient(rgba(14,11,20,.96),rgba(14,11,20,.85) 80%,transparent)}
.stpager{grid-column:1/-1;display:flex;align-items:center;justify-content:center;gap:12px;padding:2px 0}.stpager button{min-width:54px;padding:5px 12px!important}.stpager small{opacity:.6}
.ctabs2 button{flex:none;padding:6px 14px!important;border-radius:16px!important;font-size:13px!important}
.ctabs2 button.on{border-color:var(--gold)!important;background:rgba(90,70,20,.9)!important;color:#ffe9a8}
/* 장비 목록 · 병사 목록을 여러 줄로 */
#cBody .list:has(> .irow.itemx){display:grid;grid-template-columns:repeat(auto-fill,minmax(min(330px,100%),1fr));gap:6px}
#cBody .list:has(> .irow.itemx)>.irow{margin:0}
#cBody .card:has(> .irow.itemx){display:grid;grid-template-columns:repeat(auto-fill,minmax(min(310px,100%),1fr));gap:6px;align-content:start}
#cBody .card:has(> .irow.itemx)>:not(.irow){grid-column:1/-1}#cBody .card:has(> .irow.itemx)>.irow{margin:0}
#cBody .grid.squads>.card{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(580px,100%),1fr));gap:4px 8px;align-content:start}
#cBody .grid.squads>.card>:not(.trow2){grid-column:1/-1}
@media (max-height:520px) and (orientation:landscape){.ctabs2 button{padding:4px 12px!important;font-size:12px!important}
  #cBody .sortbar{flex-wrap:nowrap!important;overflow-x:auto;white-space:nowrap;margin:2px 0!important}#cBody .sortbar>*{flex:none}
  #cBody .irow.itemx{padding:5px 7px!important}#cBody .irow.itemx small.dim{display:none}#cBody .irow.itemx .ix>small{font-size:11px}
  #cBody .irow.itemx .who i{font-size:10px;line-height:15px}
  #cBody .card:has(> .kv){display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));column-gap:18px;align-content:start}#cBody .card:has(> .kv)>.ct{grid-column:1/-1}
  .gvattr{grid-template-columns:22px 24px minmax(50px,.5fr) 1fr!important;padding:3px 0!important}.gvattr small{grid-column:auto!important;font-size:10px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .gvinfo{gap:4px!important}.gvst{font-size:11.5px!important;line-height:1.25}.gvst b{font-size:12.5px!important}.gvst.main b{font-size:14px!important}.gvgh{margin-bottom:1px!important}.gvexp small{display:none}
  .clswrap{grid-template-columns:150px minmax(0,1fr)!important}.clslist .clsspr{zoom:.7}.clslist .clsbtn{padding:2px 6px!important;font-size:12px!important}
  .clslist .clsbtn small{font-size:10px}.clslist .clsbtn{line-height:1.15}
  .gvsum{margin-top:4px!important;padding-top:4px!important}
  .clslist .clsbtn{padding:3px 8px!important;min-height:0}.clslist .clsbtn img,.clslist .clsbtn canvas{transform:scale(.8)}.clslist{gap:3px!important}
  .stpager button{padding:2px 12px!important;min-height:0}.stpager span{font-size:12px}#cBody .card>.ct{margin-bottom:2px}
  #cBody .sortbar>span.dim{font-size:10px!important;opacity:.6}#cBody .sortbar button{padding:3px 8px!important;font-size:11px!important;min-height:0}
  #cBody .sortbar .sbsep{flex:none;width:1px;height:18px;background:rgba(255,255,255,.2);margin:0 4px}
  #cBody .irow.itemx .ix>b{display:inline}#cBody .irow.itemx .ix>.tag{display:inline-block;margin-left:4px;font-size:10px}
  #cBody .irow.itemx .ix>small:not(.dim){display:none}#cBody .irow.itemx .affs i{font-size:10.5px}
  .gvpl .pbig{width:96px!important}.gvgrp{padding:3px 7px!important}.gvst{padding:1px 0!important}
  #cBody .list:has(> .irow.itemx),#cBody .card:has(> .irow.itemx){grid-template-columns:repeat(auto-fill,minmax(min(290px,100%),1fr))!important}}
`;document.head.appendChild(st)})();
/* 지도에서 마을로 들어오면 늘 인물창부터 */
{const _oc=openCastle;openCastle=function(tab){if(!tab){tab='gen';CT.gview='main'}return _oc(tab)}}
