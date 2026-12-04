"use strict";
/* =====================================================================
   아이콘 고침
   1) 예전 icons_x 칸(설화·월하·엘리아 기술·궁극기, 특성 나무 일부)이 아이템 그림으로 바뀌어
      비거나 엉뚱하게 나오던 것 → icons_t 고유 아이콘으로 연결
   2) 전투 단추(Space·Q)도 인물창과 같은 고유 아이콘(actIcon)으로
   ===================================================================== */
const XFIX={petal:'t:seolhwa:0:1',blossom:'t:seolhwa:0:9',petalrain:'t:seolhwa:0:8',crescent:'t:seolhwa:0:2',lotus:'t:seolhwa:2:6',
  foxfire:'t:wolha:0:0',foxnine:'t:wolha:0:9',charm:'t:wolha:1:2',decoy:'t:wolha:1:0',
  blueslash:'t:elia:0:2',frost:'t:elia:0:6',royalshield:'t:elia:2:5'};
const _skillIconXF=skillIcon;
skillIcon=function(k,sz=32){if(typeof k==='string'&&XFIX[k])return _skillIconXF(XFIX[k],sz);return _skillIconXF(k,sz)};
const _updateHudXF=updateHud;
updateHud=function(){_updateHudXF.apply(this,arguments);
  try{if(!W||typeof ctrlGen!=='function')return;const C=ctrlGen();if(!C||!GEN[C.gen])return;const lo=innerHeight<=430;
    const e1=$('skillName');if(e1&&e1.dataset.fk!==e1.dataset.k){e1.dataset.fk=e1.dataset.k;e1.innerHTML=actIcon(C.gen,'s1',lo?32:48)}
    const e2=$('skill2Name');if(e2&&GEN[C.gen].skill2&&e2.dataset.fk!==e2.dataset.k){e2.dataset.fk=e2.dataset.k;e2.innerHTML=actIcon(C.gen,'s2',lo?22:32)}
  }catch(e){}};
/* 3) 오이 이후 장수 고유 패시브 아이콘 — 전용 그림(icons_pa~pe) 오기 전까지 어울리는 기본 아이콘을 둥글게 */
const PASS_FB={oi:['guard','charge','hold'],mari:['eagle','speed','oath'],hyeopbo:['maze','ord_charge','talisman'],
  haeryeon:['royalshield','ironwall','cleave'],sol:['pierceshot','wind','dance'],mulgyeol:['sanct','frostguard','echo'],
  dallae:['frenzy','dashstab','slash'],soi:['song','lullaby','talisman'],choa:['anthem','sanct','inferno'],hanui:['speed','follow','spin']};
const PASS_SHEET={oi:['icons_pa',0],mari:['icons_pa',1],hyeopbo:['icons_pb',0],haeryeon:['icons_pb',1],sol:['icons_pc',0],mulgyeol:['icons_pc',1],
  dallae:['icons_pd',0],soi:['icons_pd',1],choa:['icons_pe',0],hanui:['icons_pe',1],gangho:['icons_pf',0]};   // 전용 패시브 그림(칸 4개 중 앞 3개 = Ⅰ·Ⅱ·Ⅲ)
['pa','pb','pc','pd','pe','pf'].forEach(x=>{ASSET_LIST['icons_'+x]='assets/icons_'+x+'.png?v=1'});
const _pIconXF=pIconHTML;
pIconHTML=function(k,i,sz){const P=PASS_SHEET[k];
  if(P&&ASSET_LIST[P[0]])return`<i class="ico" style="width:${sz}px;height:${sz}px;image-rendering:auto;border-radius:50%;margin:0;background-image:url(${ASSET_LIST[P[0]]});background-size:${4*sz}px auto;background-position:-${i*sz}px -${P[1]*sz}px"></i>`;
  const F=PASS_FB[k];if(F&&F[i])return skillIcon(F[i],sz).replace(/border-radius:[^;"]*/,'border-radius:50%').replace('<i class="ico" style="','<i class="ico" style="margin:0;');
  return _pIconXF(k,i,sz)};
/* 4) 적 대장 카드 초상: 그림판이 늦게 열리면 빈칸으로 남던 것 — 열리는 대로 바꿔 끼움 */
if(typeof updateFoes==='function'){const _ufXF=updateFoes;updateFoes=function(){_ufXF.apply(this,arguments);
  try{if(typeof ATL==='undefined')return;const box=$('foes');if(!box)return;box.querySelectorAll('img').forEach(im=>{const s=im.getAttribute('src')||'';const j=s.indexOf('#atl=');if(j<0)return;const k=s.slice(j+5);
    if(ATL.URLS[k])im.src=ATL.URLS[k];else if(ATL.ensure)try{ATL.ensure(k)}catch(e){}})}catch(e){}}}
