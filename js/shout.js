"use strict";
/* =====================================================================
   함성 칸 (G) — 함성·보조 기술(포효·도발·치유음·결계·응원 등)을 따로 넣는 세 번째 일반스킬 칸
   · E·F 칸은 공격 기술로 쓰고, 함성류는 G 칸에 넣어 함께 씀
   · 같은 기술이 두 칸에 들어가면 재사용 시간을 함께 씀
   · 랭크는 E·F 칸 중 높은 쪽을 따름
   ===================================================================== */
const SHOUT_K=new Set(['roar','mend','fward','T_rally','T_barrier','X_taunt','X_fade']);
function isShout(key,sid){const d=sid&&nskDef(key,sid);return !!(d&&SHOUT_K.has(d.k))}
function shoutChoices(key){return nskChoices(key).filter(s=>isShout(key,s))}
ACT_BY.n3={id:'n3',name:'함성 칸',key:'G',lv:1,max:5};
const _nskSlotIdSH=nskSlotId;nskSlotId=function(key,i){
  if(i!==2){const v=_nskSlotIdSH(key,i);const g=S.gens[key];
    /* 기본값(직접 고른 적 없음)인데 함성류면, 그 자리는 남는 공격 기술로 */
    if(!(g&&g.nsl&&g.nsl[i])&&isShout(key,v)&&nskSlotId(key,2)===v){const other=_nskSlotIdSH(key,1-i);
      const alt=nskChoices(key).find(s=>!isShout(key,s)&&s!==other&&s!==v);if(alt)return alt}
    return v}
  const g=S.gens[key];const L=shoutChoices(key);if(!L.length)return null;const v=g&&g.nsl&&g.nsl[2];if(v&&L.includes(v))return v;
  const used=[_nskSlotIdSH(key,0),_nskSlotIdSH(key,1)];return L.find(s=>!used.includes(s))||L[0]};
const _nskOfSH=nskOf;nskOf=function(u,i){if(i!==2)return _nskOfSH(u,i);if(u.team!==0||!S.gens[u.gen])return null;const sid=nskSlotId(u.gen,2);return sid?nskDef(u.gen,sid):null};
const _isOpenSH=isOpen;isOpen=function(key,id){if(id==='n3')return !!(S.gens[key]&&nskSlotId(key,2));return _isOpenSH(key,id)};
const _actRankSH=actRank;actRank=function(key,id){if(id==='n3')return Math.max(1,_actRankSH(key,'n1'),_actRankSH(key,'n2'));return _actRankSH(key,id)};
const _actNameSH=actName;actName=function(key,id){if(id==='n3'){const s=nskSlotId(key,2);const d=s&&nskDef(key,s);return d?d.name:'-'}return _actNameSH(key,id)};
const _actIconSH=actIcon;actIcon=function(key,id,sz){if(id==='n3'){const s=nskSlotId(key,2);const d=s&&nskDef(key,s);return d?skillIcon(d.ico,sz):''}return _actIconSH(key,id,sz)};
/* 쓰면 같은 기술이 든 칸도 함께 재사용 대기 */
const _useNskSH=useNsk;useNsk=function(u,i){const ok=_useNskSH(u,i);if(ok&&u&&u.team===0&&S.gens[u.gen]){const me=nskSlotId(u.gen,i);u.nAt=u.nAt||[0,0,0];
    for(let j=0;j<3;j++)if(j!==i&&nskSlotId(u.gen,j)===me)u.nAt[j]=u.nAt[i]}return ok};
window.useNsk=useNsk;
/* 자동: 함성 칸 */
const _autoNskSH=autoNsk;autoNsk=function(u){_autoNskSH(u);if(!W||u.team!==0||!u.isGen)return;const s=nskOf(u,2);if(!s||nskLeft(u,2)>0)return;
  const n=r=>enemiesNear(u,r);const allyLow=r=>W.units.some(a=>!a.dead&&a.team===0&&dist(a,u)<r&&a.hp/a.maxhp<.7);let go=false;
  switch(s.k){case'roar':case'fward':go=n(180)>=2;break;case'mend':go=allyLow(150);break;
    case'T_rally':go=s.P&&s.P.h?allyLow(s.P.r):n(260)>=3;break;case'T_barrier':go=n(200)>=3||u.hp/u.maxhp<.5;break;
    case'X_taunt':{const L=W.units.filter(e=>!e.dead&&e.team===1&&dist(e,u)<190);go=L.filter(e=>e.target&&e.target!==u).length>=2||L.some(e=>e.boss&&e.target!==u);break}
    case'X_fade':{const on=W.units.filter(e=>!e.dead&&e.team===1&&e.target===u);go=on.length>=2&&u.hp/u.maxhp<.7;break}}
  if(go)useNsk(u,2)};
/* HUD: G 버튼 */
(function(){const b2=document.getElementById('n2Btn');if(!b2||document.getElementById('n3Btn'))return;const b=b2.cloneNode(true);b.id='n3Btn';
  b.querySelector('#n2Name').id='n3Name';b.querySelector('#n2Cd').id='n3Cd';b.querySelector('#n2CdT').id='n3CdT';const nm=b.querySelector('#n2Nm');nm.id='n3Nm';nm.textContent='함성';
  b.querySelector('.k').textContent='G';b2.after(b);b.addEventListener('pointerdown',e=>{e.stopPropagation();if(!W||W.over)return;useNsk(ctrlGen(),2)});
  const st=document.createElement('style');st.textContent=`#hud .cmds{grid-template-areas:"f c h r" "q u s s" "a b s s" "g w w w"!important}#hud .cmds #n3Btn{grid-area:g!important}
    .orb.nsk.shout{--c1:#ffe0a0;--c2:#e0903a;--c3:#5a2a10;--glow:255,170,90;--rib1:#8a3a14;--rib2:#4a1a08}`;document.head.appendChild(st);b.classList.add('shout')})();
const _nskHudSH=nskHud;nskHud=function(C,lo){_nskHudSH(C,lo);const b=$('n3Btn');if(!b)return;const s=nskOf(C,2);b.classList.toggle('hidden',!s);if(!s)return;
  const key=C.gen+(lo?1:0)+(s.name||'');if($('n3Name').dataset.k!==key){$('n3Name').dataset.k=key;$('n3Name').innerHTML=skillIcon(s.ico,lo?18:24);$('n3Nm').textContent=s.name}
  orbCd('n3',nskLeft(C,2),nskMax(C,2),true)};
addEventListener('keydown',e=>{if(typeof dialogOpen!=='undefined'&&dialogOpen)return;if(typeof scene!=='undefined'&&scene!=='battle')return;if(!W||W.over)return;
  if(e.code==='KeyG'){useNsk(ctrlGen(),2);e.preventDefault()}});
if(typeof TIP_BTN!=='undefined')TIP_BTN.n3Btn='n3';

/* ---------- 인물창 기술 칸: G(함성) 칸 추가 ---------- */
SK_SLOTS.splice(3,0,['n3','G']);
const _skSlotInfoSH=skSlotInfo;skSlotInfo=function(k,slot){if(slot!=='n3')return _skSlotInfoSH(k,slot);const sid=nskSlotId(k,2);
  if(!sid)return{id:'n3',ico:'<span class="dim" style="font-size:22px">📯</span>',name:'(비어 있음)',desc:'함성·보조 기술이 생기면 여기에 넣어요',rank:0,max:5,open:false,swap:false};
  const d=nskDef(k,sid);return{id:'n3',ico:skillIcon(d.ico,40),name:d.name,desc:`재사용 ${d.cd}초 · ${d.desc||''}`,rank:actRank(k,'n3'),max:5,open:true,swap:shoutChoices(k).length>1}};
const _skCandsSH=skCands;skCands=function(k,slot){if(slot!=='n3')return _skCandsSH(k,slot);const cur=nskSlotId(k,2);const ef=[nskSlotId(k,0),nskSlotId(k,1)];
  return shoutChoices(k).map(sid=>{const d=nskDef(k,sid);return{v:sid,ico:skillIcon(d.ico,34),name:d.name,desc:`재사용 ${d.cd}초 · ${d.desc||''}`,on:sid===cur,
    tag:ef.includes(sid)?`지금 ${ef[0]===sid?'E':'F'} 칸에도 있음 — 재사용을 함께 씀`:sid[0]==='b'?'기본 기술':'특성 기술'}})};
const _actSH=act;act=function(a,d){
  if(a==='skslot'&&d.s==='n3'){const k=CT.gen;const I=skSlotInfo(k,'n3');if(!I.open){toast('함성·보조 기술이 아직 없어요 — 특성 나무에서 응원·결계 계열 ◆ 기술을 배우면 생겨요');return}
    if(!I.swap){toast('함성 칸에 넣을 다른 기술이 아직 없어요');return}CT.skpick=CT.skpick&&CT.skpick.slot==='n3'?null:{k,slot:'n3'};sfx('click');renderCastle();return}
  if(a==='skset'&&d.s==='n3'){const k=CT.gen,g=S.gens[k];const cur=[nskSlotId(k,0),nskSlotId(k,1),nskSlotId(k,2)];cur[2]=d.v;g.nsl=cur;saveGame();sfx('buff');CT.skpick=null;renderCastle();return}
  if(a==='skset'&&d.s!=='r'){const k=CT.gen,g=S.gens[k];const keep=g.nsl&&g.nsl[2]||null;const r=_actSH(a,d);if(g.nsl){g.nsl[2]=keep;saveGame()}return r}
  return _actSH(a,d)};
