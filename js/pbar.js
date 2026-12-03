/* =====================================================================
   인물창: 인물 목록을 화면 아래 띠로. 넘치면 손가락·마우스로 끌어서 좌우로 넘김(화살표 없음)
   ===================================================================== */
const PB_STEP=176; // 칸 너비 168 + 간격 8
function pbarHTML(){const k=CT.gen;
  const items=PARTY.map(p=>{const gg=S.gens[p];const pts=gg.sp+gg.kp;
    return`<button class="plist ${p===k?'on':''}" data-act="gsel" data-k="${p}"><img src="${ASSET_LIST[GEN[p].pt]}"><span><b>${GEN[p].name}</b><small>Lv ${gg.lv} · ${GEN[p].title}</small></span>${pts?'<i class="dot">!</i>':''}</button>`}).join('');
  return`<nav class="pbar"><div class="pview" id="pbView"><div class="ptrack" id="pbTrack">${items}</div></div></nav>`}
function pbVisible(){const v=$('pbView');if(!v)return PARTY.length;return Math.max(1,Math.floor((v.clientWidth+8)/PB_STEP))}
/* 다시 그려도 보던 자리 그대로, 처음엔 고른 인물이 보이게 */
function pbLayout(){const v=$('pbView');if(!v)return;
  v.classList.toggle('over',v.scrollWidth>v.clientWidth+2);
  if(CT.pscroll===undefined){const si=PARTY.indexOf(CT.gen);CT.pscroll=Math.max(0,si*PB_STEP-(v.clientWidth-PB_STEP)/2)}
  v.scrollLeft=CT.pscroll;pbBind(v)}
function pbBind(v){if(v._pb)return;v._pb=1;
  v.addEventListener('scroll',()=>{CT.pscroll=v.scrollLeft},{passive:true});
  // 마우스 휠(세로)도 좌우로
  v.addEventListener('wheel',e=>{if(v.scrollWidth<=v.clientWidth)return;const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(!d)return;e.preventDefault();v.scrollLeft+=d},{passive:false});
  // 마우스로 끌기 (터치는 브라우저가 알아서 밀어 줌)
  let st=null;
  v.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button!==0)return;st={x:e.clientX,s:v.scrollLeft,drag:false}});
  addEventListener('pointermove',e=>{if(!st)return;const dx=e.clientX-st.x;if(!st.drag&&Math.abs(dx)>6){st.drag=true;v.classList.add('drag')}if(st.drag)v.scrollLeft=st.s-dx});
  addEventListener('pointerup',()=>{if(!st)return;const was=st.drag;st=null;v.classList.remove('drag');
    if(was){v._noclick=performance.now()}});
  // 끌고 난 직후의 클릭은 인물 고르기로 치지 않음
  v.addEventListener('click',e=>{if(v._noclick&&performance.now()-v._noclick<250){e.stopPropagation();e.preventDefault();v._noclick=0}},true);
  v.addEventListener('dragstart',e=>e.preventDefault())}
(function(){const st=document.createElement('style');st.textContent=`
  .pbar .pview{flex:1;min-width:0;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;touch-action:pan-x;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}
  .pbar .pview::-webkit-scrollbar{display:none}
  .pbar .pview.over{cursor:grab;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 18px,#000 calc(100% - 18px),transparent 100%);mask-image:linear-gradient(90deg,transparent 0,#000 18px,#000 calc(100% - 18px),transparent 100%)}
  .pbar .pview.drag{cursor:grabbing}.pbar .pview.drag .plist{pointer-events:none}
  .pbar .ptrack{transform:none!important;width:max-content;margin:0 auto}
  .pbar .plist img{-webkit-user-drag:none;user-select:none}`;document.head.appendChild(st)})();
const _viewGenPB=viewGen;
viewGen=function(){let h=_viewGenPB();
  h=h.replace(/<nav class="plistcol">[\s\S]*?<\/nav>/,'').replace('<div class="pwrap">','<div class="pwrap pwrap2">');
  const i=h.lastIndexOf('</div>');return h.slice(0,i)+pbarHTML()+h.slice(i)};
const _renderCastlePB=renderCastle;
function fitTree(){const t=document.querySelector('.ttree2.t3');if(!t)return;t.style.zoom=1;const box=t.parentElement,cb=$('cBody');
  const natW=t.scrollWidth,natH=t.scrollHeight;const availW=box.clientWidth-4;
  const bar=document.querySelector('.pbar'),inf=document.querySelector('.tinfo');
  const availH=cb.clientHeight-(bar?bar.offsetHeight+24:0)-(inf?inf.offsetHeight+14:0)-60;
  t.style.zoom=Math.max(.62,Math.min(1,availW/natW,availH/natH)).toFixed(3)}
renderCastle=function(){_renderCastlePB();if(CT.tab==='gen'){pbLayout();fitTree()}};
const _actPB=act;
act=function(a,d){return _actPB(a,d)};
addEventListener('resize',()=>{if(CT.tab==='gen'&&$('pbView')){pbLayout();fitTree()}});
