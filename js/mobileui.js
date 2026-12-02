"use strict";
/* 모바일(낮은 가로 화면) 마을 화면 정리
   · 위쪽 제목줄·탭 → 왼쪽 세로 탭 레일로 (세로 공간 확보)
   · 기술 나무: 칸을 누르면 설명·[배우기] 버튼이 오른쪽에 떠 있는 패널로 (스크롤 없이 바로 누름)
   · 미리보기 확정 바는 화면 아래에 고정 */
(function(){const st=document.createElement('style');st.textContent=`
@media (max-height:520px) and (orientation:landscape){
  #castle:not(.hidden){display:grid!important;grid-template-columns:84px minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);column-gap:8px;
    padding:6px max(8px,env(safe-area-inset-right)) 4px max(6px,env(safe-area-inset-left))!important}
  #castle .top{grid-column:1;grid-row:1;flex-direction:column;align-items:stretch;gap:2px;flex-wrap:nowrap;text-align:center}
  #castle .top h2{display:none}
  #cGold{font-size:12px}#castle .top .sp{display:none}
  #castleClose{order:-1;padding:5px 2px!important;font-size:12px!important;margin-bottom:3px}
  #castle .tabs{grid-column:1;grid-row:2;flex-direction:column;overflow-y:auto;overflow-x:hidden;padding:4px 0 44px;gap:4px;align-content:flex-start}
  #castle .tabs button{width:100%;padding:5px 2px!important;font-size:13px!important;position:relative;min-height:30px}
  #castle .tabs button .dot,#castle .tabs button i{position:absolute;right:2px;top:2px;transform:scale(.8)}
  #cBody{grid-column:2;grid-row:1/3;min-height:0;padding-right:2px}
  #cBody .card{padding:7px 9px;margin-bottom:6px}
  #cBody .ct{font-size:14px;margin-bottom:4px}
  /* 기술 나무 */
  .skhead{padding:4px 8px!important}.skhead img{width:28px;height:28px}
  .skhelp{display:none}
  .tinfo.dim{display:none}.tpbar:not(.on){display:none}
  .tinfo:not(.dim){position:fixed;z-index:46;right:max(8px,env(safe-area-inset-right));top:8px;width:min(290px,36vw);max-height:calc(100vh - 78px);overflow:auto;
    flex-direction:column;align-items:stretch;margin:0;padding:10px;background:rgba(16,12,22,.97);border:1px solid rgba(255,215,130,.55);border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.6)}
  .tinfo:not(.dim)>*{max-width:100%}
  .tinfo:not(.dim) .tbtns{flex-direction:row;flex-wrap:wrap}
  .tinfo:not(.dim) button{min-height:40px;font-size:14px!important;flex:1}
  .pmain:has(.tinfo:not(.dim)) :has(> .ttree2){margin-right:min(298px,37vw)}
  .tpbar.on{position:fixed!important;z-index:46;top:auto!important;left:auto!important;right:max(8px,env(safe-area-inset-right))!important;bottom:62px!important;width:min(290px,36vw)!important;height:auto!important;
    display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;align-items:center!important;gap:6px!important;margin:0!important;
    background:rgba(40,30,8,.97);border:1px solid var(--gold);border-radius:10px;padding:6px 8px!important;box-shadow:0 6px 18px rgba(0,0,0,.55)}
  .tpbar.on>b{font-size:13px}.tpbar.on>span{flex-basis:100%;order:3;font-size:11px;opacity:.8;line-height:1.3}
  .tinfo:not(.dim){max-height:calc(100vh - 160px)}
  .tpbar.on button{min-height:36px}
  /* 인물창 */
  .gvhero{padding:8px!important}.gvpl .pbig{width:112px!important}.gvname b{font-size:19px!important}
  .gvtags i{font-size:11px;padding:1px 7px}
  /* 목록 줄 */
  .irow{padding:6px 8px}
}`;document.head.appendChild(st)})();
/* 기술 나무: 모바일에서는 더 작게 줄여서라도 한 화면에 */
if(typeof fitTree==='function'){const _ft=fitTree;fitTree=function(){_ft();if(!matchMedia('(max-height:520px) and (orientation:landscape)').matches)return;const t=document.querySelector('.ttree2.t3');if(!t)return;
  t.style.zoom=1;const box=t.parentElement,cb=$('cBody');const natW=t.scrollWidth,natH=t.scrollHeight;const bar=document.querySelector('.pbar');
  const top=box.getBoundingClientRect().top-cb.getBoundingClientRect().top+cb.scrollTop;const availH=cb.clientHeight-(bar?bar.offsetHeight+10:0)-top-6;
  t.style.zoom=Math.max(.4,Math.min(1,(box.clientWidth-4)/natW,availH/natH)).toFixed(3)}}
