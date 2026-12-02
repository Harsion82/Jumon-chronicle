/* =====================================================================
   인물창: 인물 목록을 화면 아래 띠로. 넘치면 ◀ ▶ 화살표로 한 명씩 밀어 넣기
   ===================================================================== */
const PB_STEP=176; // 칸 너비 168 + 간격 8
function pbarHTML(){const k=CT.gen;
  const items=PARTY.map(p=>{const gg=S.gens[p];const pts=gg.sp+gg.kp;
    return`<button class="plist ${p===k?'on':''}" data-act="gsel" data-k="${p}"><img src="${ASSET_LIST[GEN[p].pt]}"><span><b>${GEN[p].name}</b><small>Lv ${gg.lv} · ${GEN[p].title}</small></span>${pts?'<i class="dot">!</i>':''}</button>`}).join('');
  return`<nav class="pbar"><button class="parr" id="pbL" data-act="pscroll" data-v="-1" aria-label="왼쪽">◀</button><div class="pview" id="pbView"><div class="ptrack" id="pbTrack">${items}</div></div><button class="parr" id="pbR" data-act="pscroll" data-v="1" aria-label="오른쪽">▶</button></nav>`}
function pbVisible(){const v=$('pbView');if(!v)return PARTY.length;return Math.max(1,Math.floor((v.clientWidth+8)/PB_STEP))}
function pbLayout(anim){const v=$('pbView'),t=$('pbTrack');if(!v||!t)return;
  // 화살표를 먼저 숨긴 채로 다 들어가는지 본다
  const L=$('pbL'),R=$('pbR');L.classList.remove('hidden');R.classList.remove('hidden');v.style.width='';v.style.flex='';
  let vis=pbVisible();const over=PARTY.length>vis;
  if(!over){L.classList.add('hidden');R.classList.add('hidden');CT.poff=0}
  else{vis=pbVisible();const max=PARTY.length-vis;
    if(CT.poff===undefined){const si=PARTY.indexOf(CT.gen);CT.poff=Math.max(0,Math.min(max,si-vis+1))}
    CT.poff=Math.max(0,Math.min(max,CT.poff||0));L.disabled=CT.poff<=0;R.disabled=CT.poff>=max;v.style.flex='none';v.style.width=(vis*PB_STEP-8)+'px'}
  t.style.transition=anim?'transform .28s ease':'none';t.style.transform=`translateX(${-(CT.poff||0)*PB_STEP}px)`}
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
renderCastle=function(){_renderCastlePB();if(CT.tab==='gen'){pbLayout(false);fitTree()}};
const _actPB=act;
act=function(a,d){if(a==='pscroll'){CT.poff=(CT.poff||0)+(+d.v);sfx('click');pbLayout(true);return}return _actPB(a,d)};
addEventListener('resize',()=>{if(CT.tab==='gen'&&$('pbView')){pbLayout(false);fitTree()}});
