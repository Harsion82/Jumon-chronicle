"use strict";
/* 아군 병사 그림: 시대(나라가 커질수록) × 등급(일반·베테랑·근위)
   시대 — militia 하랑 민병 → daol 왕검성 수비대(S.flags.royal) → wander 유랑 산채(flags.wander, 2장 7막)
          → guri 고구려군(flags.guri, 3장 7막) → goryeo 고려군(flags.goryeo, 5장 10막)
   등급 — 일반 t_<시대> · 베테랑 t_<시대>_e · 근위 t_<시대>_g (그림이 없으면 한 단계씩 낮춰 씀) */
const TROOP_ERA_NAME={militia:'하랑 민병',daol:'왕검성 수비대',wander:'유랑 산채',guri:'고구려군',goryeo:'고려군'};
(function(){for(const e of ['militia','daol','wander','guri','goryeo'])for(const t of ['','_e','_g']){const k='t_'+e+t;if(ASSET_LIST[k]&&IMG[k])continue;
  const src=`assets/${k}.png`;ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=src}})();
function troopEra(){const f=(typeof S!=='undefined'&&S&&S.flags)||{};return f.goryeo?'goryeo':f.guri?'guri':f.wander?'wander':isRoyal()?'daol':'militia'}
function troopSheetFor(tier){const e=troopEra();for(let t=Math.max(0,Math.min(2,tier|0));t>=0;t--){const k='t_'+e+['','_e','_g'][t];if(IMG[k]||(t===0&&ASSET_LIST[k]))return k}return allySheet()}
const _makeUnitTE=makeUnit;makeUnit=function(o){const u=_makeUnitTE(o);
  if(o.team===0&&!o.gen&&o.cls&&ROW.daol[o.cls]!==undefined&&(u.sheet==='t_daol'||u.sheet==='t_militia'))u.sheet=troopSheetFor(u.tier);return u};
clsSprite=function(c,sz=48,tier=0){const sh=troopSheetFor(tier);const row=ROW.daol[c]||0;const k=sz/96;
  return`<i class="clsspr" style="width:${sz}px;height:${sz}px;background-image:url(${ASSET_LIST[sh]});background-size:${768*k}px auto;background-position:0 -${row*sz}px"></i>`};
/* 훈련장: 병사 줄 앞에 지금 모습 · 상세 창에 승급 전후 모습 */
if(typeof troopRow==='function'){const _tr=troopRow;troopRow=function(t){const h=_tr(t);return h.replace('<span class="tn">',`<span class="tn">${clsSprite(t.cls,36,t.tier)}`)}}
if(typeof troopDetailHTML==='function'){const _td=troopDetailHTML;troopDetailHTML=function(t){const h=_td(t);
  const look=[0,1,2].map(i=>`<span class="tlook${i===t.tier?' on':''}">${clsSprite(t.cls,64,i)}<small>${TIERS[i].mark||''}${TIERS[i].name}</small></span>`).join('<b class="dim">▶</b>');
  return h.replace('</div>',`</div><div class="tlooks"><span class="dim small">${TROOP_ERA_NAME[troopEra()]} — 승급하면 이렇게 바뀌어요</span><div>${look}</div></div>`)}}
(function(){const st=document.createElement('style');st.textContent=`.trow3 .tn .clsspr{vertical-align:middle;margin-right:4px}
.tlooks{margin:6px 0 8px;text-align:center}.tlooks>div{display:flex;justify-content:center;align-items:center;gap:8px;margin-top:4px}
.tlook{display:flex;flex-direction:column;align-items:center;opacity:.55;padding:2px 6px;border-radius:8px}.tlook.on{opacity:1;background:rgba(255,215,120,.15);outline:1px solid rgba(255,215,120,.5)}`;document.head.appendChild(st)})();
