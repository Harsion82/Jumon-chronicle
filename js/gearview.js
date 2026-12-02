"use strict";
/* =====================================================================
   가방 장비 — 아이콘 격자로 한 화면에 여러 열 (분류 탭: 전체·무기·방어구·장신구)
   · 칸 크기는 화면에 맞춰 조절, 넘치면 쪽 넘김
   · PC: 마우스를 올리면 설명 · 모바일: 누르면 설명 (✕ 또는 바깥을 누르면 닫힘)
   ===================================================================== */
function gearCellHTML(i){const it=ITEMS[i.id];if(!it)return'';const by=equippedBy(i.uid);
  return`<button class="gcell" data-uid="${i.uid}" style="--gc:${GRADE_COLOR[it.grade]}" aria-label="${esc(it.name)}">${iconHTML(i.id,40)}
    ${it.ilvl?`<i class="gl">${it.ilvl}</i>`:''}${by?`<i class="ge" title="${esc(ownerName(by[0]))}">E</i>`:''}</button>`}
const _viewBagGV=viewBag;viewBag=function(){const h=_viewBagGV();const a=h.indexOf('<div class="irow itemx"',h.indexOf('<div class="ct">장비 ('));if(a<0)return h;
  const end=h.lastIndexOf('</div>');const mode=sortPref('gear','grade'),flt=sortPref('gearf','all');
  const list=S.inv.filter(i=>ITEMS[i.id]&&(flt==='all'||ITEMS[i.id].slot===flt)).sort(gearCmp(mode));
  return h.slice(0,a)+`<div class="gearGrid">${list.map(gearCellHTML).join('')}</div><div class="dim small ghelp">${matchMedia('(hover:hover)').matches?'아이콘에 마우스를 올리면 설명이 나와요':'아이콘을 누르면 설명이 나와요'} · <span class="ge">E</span> 누군가 장착 중 · 숫자 = 아이템 레벨</div>`+h.slice(end)};
/* 설명 창 */
function gearTip(uid,anchor,pinned){let t=$('gtip');if(!t){t=document.createElement('div');t.id='gtip';document.body.appendChild(t)}
  const inv=S.inv.find(i=>i.uid===uid);const it=inv&&ITEMS[inv.id];if(!it){t.style.display='none';return}const by=equippedBy(uid);
  t.innerHTML=`${pinned?'<button class="gtx">✕</button>':''}${itemRowHTML(it,by?`<span class="tag">${esc(ownerName(by[0]))} 장착 중</span>`:'',inv.id)}`;
  t.style.display='block';t.classList.toggle('pin',!!pinned);
  const r=anchor.getBoundingClientRect(),W_=t.offsetWidth,H_=t.offsetHeight;
  let x=r.right+8,y=r.top;if(x+W_>innerWidth-6)x=r.left-W_-8;if(x<6)x=Math.max(6,Math.min(innerWidth-W_-6,r.left+r.width/2-W_/2));
  if(y+H_>innerHeight-6)y=innerHeight-H_-6;if(y<6)y=6;t.style.left=x+'px';t.style.top=y+'px';
  document.querySelectorAll('.gcell.sel').forEach(e=>e.classList.remove('sel'));if(pinned)anchor.classList.add('sel');
  const x_=t.querySelector('.gtx');if(x_)x_.onclick=e=>{e.stopPropagation();hideGearTip()}}
function hideGearTip(){const t=$('gtip');if(t)t.style.display='none';document.querySelectorAll('.gcell.sel').forEach(e=>e.classList.remove('sel'))}
(function(){const B=$('cBody');const hov=()=>matchMedia('(hover:hover)').matches;
  B.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||!hov())return;const c=e.target.closest('.gcell');if(c)gearTip(+c.dataset.uid,c,false)});
  B.addEventListener('pointerout',e=>{if(e.pointerType!=='mouse')return;const c=e.target.closest('.gcell');if(c&&!c.contains(e.relatedTarget)&&!($('gtip')||{}).classList?.contains('pin'))hideGearTip()});
  B.addEventListener('click',e=>{const c=e.target.closest('.gcell');if(!c)return;e.stopPropagation();sfx('click');
    const t=$('gtip');if(t&&t.style.display==='block'&&t.classList.contains('pin')&&c.classList.contains('sel')){hideGearTip();return}gearTip(+c.dataset.uid,c,true)});
  document.addEventListener('pointerdown',e=>{const t=$('gtip');if(!t||t.style.display!=='block')return;if(t.contains(e.target)||e.target.closest('.gcell'))return;hideGearTip()},true);
  const _rc=renderCastle;renderCastle=function(...a){hideGearTip();return _rc(...a)};
  const st=document.createElement('style');st.textContent=`
#cBody .gearGrid{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--gcz,58px),1fr));gap:5px;align-content:start}
.gcell{position:relative;aspect-ratio:1;padding:0!important;display:grid;place-items:center;border:2px solid color-mix(in srgb,var(--gc) 70%,transparent)!important;
  background:radial-gradient(circle at 50% 40%,color-mix(in srgb,var(--gc) 22%,transparent),rgba(0,0,0,.45) 70%)!important;border-radius:8px!important;min-width:0}
.gcell .ico{pointer-events:none}.gcell.sel{box-shadow:0 0 0 2px #fff,0 0 12px var(--gc)}
.gcell:hover{filter:brightness(1.2)}
.gcell .gl{position:absolute;left:3px;bottom:1px;font-style:normal;font-size:10px;color:#ddd;text-shadow:0 0 2px #000,0 0 2px #000}
.gcell .ge,.ghelp .ge{position:absolute;right:2px;top:2px;font-style:normal;font-size:9px;font-weight:bold;background:#3c8a3c;color:#fff;border-radius:6px;padding:0 4px;line-height:14px}
.ghelp{grid-column:1/-1}.ghelp .ge{position:static;display:inline-block}
#gtip{position:fixed;z-index:90;display:none;width:min(340px,92vw);max-height:80vh;overflow:auto;background:rgba(16,12,22,.98);border:1px solid rgba(255,215,130,.6);border-radius:10px;
  box-shadow:0 10px 28px rgba(0,0,0,.65);pointer-events:none;padding:2px}
#gtip.pin{pointer-events:auto}#gtip .irow{margin:0;border:none!important;background:none}
#gtip .gtx{position:absolute;right:4px;top:4px;padding:2px 8px!important;font-size:12px!important;z-index:2}
@media (max-height:520px) and (orientation:landscape){#cBody .gearGrid{--gcz:50px;gap:4px}.gcell .ico{zoom:.85}}
/* 승급 버튼 등: 글자가 두 줄로 갈라지지 않게 */
#cBody .trow2 button,#cBody .trow3 button{white-space:nowrap!important;display:inline-flex!important;align-items:center;justify-content:center;gap:2px;line-height:1.1!important}
#cBody .trow2 button[data-act=upg]{font-size:12px!important;padding:4px 8px!important}
#cBody button.mini,.tinfo button,#cBody button[data-act=actup],#cBody button[data-act=upg]{white-space:nowrap}`;document.head.appendChild(st)})();
