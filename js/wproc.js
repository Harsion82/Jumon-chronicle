"use strict";
/* =====================================================================
   무기 고유 발동 기술 「◆ 고유 발동」 — 적중 시 확률로 이름 있는 큰 기술이 터짐
   · 유니크·전설 무기: 무기마다 정해진 기술 1개 (유니크 ×0.75 · 전설 ×1)
   · 해돋이 세트 무기: 해돋이 일격 · 해돋이 화살비 (전설 같은 기술의 90%)
   · 레어 무작위 무기: 10% 확률로 약한 판(×0.6)
   · 기술마다 다시 터지기까지 기다림(재발동) — 연달아 터지지 않음
   · 그림 fx_proc(4×6): 0 천근 일격 · 1 관통 화살 · 2 낙뢰 · 3 불새 · 4 서리꽃 · 5 곰 포효 / fx_gacha 4줄 = 삼족오
   ===================================================================== */
const WPROC={
  heavy:{n:'천근 일격',ch:6,cd:4,fx:['fx_proc',0],sfx:'pr_cleave',d:'대상에게 공격력 ×4 피해 + 0.6초 기절'},
  pierce:{n:'관통 화살',ch:7,cd:3,fx:['fx_proc',1],sfx:'pr_pierce',d:'앞으로 꿰뚫는 화살 — 줄 위의 적 모두 ×2.2'},
  behead:{n:'목 베기',ch:6,cd:4,fx:['fx_proc',0],sfx:'pr_execute',d:'체력 30% 이하 적은 ×5, 아니면 ×2.5'},
  thunder:{n:'벼락 내리꽂기',ch:6,cd:4,fx:['fx_proc',2],sfx:'pr_thunder',d:'대상 ×3.5, 주변 적 ×1'},
  firebird:{n:'불새 날개',ch:5,cd:6,fx:['fx_proc',3],sfx:'pr_firebird',d:'넓은 범위 ×1.6 + 3초 화상'},
  frost:{n:'서리꽃',ch:6,cd:5,fx:['fx_proc',4],sfx:'pr_frost',d:'넓은 범위 ×1.2 + 1.5초 40% 둔화'},
  bear:{n:'곰신의 포효',ch:5,cd:6,fx:['fx_proc',5],sfx:'pr_bear',d:'넓은 범위 ×1.4 + 뒤로 밀기'},
  foxrain:{n:'여우비',ch:5,cd:8,fx:['fx_proc',1],sfx:'pr_arrowrain',d:'2초 동안 0.5초마다 범위 ×0.6'},
  crow:{n:'삼족오 강림',ch:3,cd:12,fx:['fx_gacha',4],sfx:'rev_legend',d:'아주 넓은 범위 ×2.5 + 근처 아군 체력 5% 회복'},
  sunstrike:{n:'해돋이 일격',ch:6,cd:4,base:'heavy',mul:.9,fx:['fx_proc',0],sfx:'pr_cleave',d:'대상에게 공격력 ×3.6 피해 + 0.5초 기절'},
  sunrain:{n:'해돋이 화살비',ch:5,cd:7,base:'foxrain',mul:.9,fx:['fx_proc',1],sfx:'pr_arrowrain',d:'2초 동안 0.5초마다 범위 ×0.55'}};
/* 정해진 무기 → 기술 */
const WPROC_UNIQ={w_polearm5:'heavy',w_bow5:'pierce',w_dagger5:'behead',w_spear5:'thunder',w_fan5:'firebird',w_sword5:'frost',w_gsword5:'bear',w_gsword8:'crow',w_bow8:'crow'};
const WPROC_TYPE={gsword:'heavy',polearm:'bear',bow:'pierce',dagger:'behead',sword:'frost',spear:'thunder',fan:'firebird',flute:'foxrain',brush:'frost'};
const wpOfType=t=>WPROC_TYPE[t]||'heavy';
/* 아이템에 붙이기 */
const _makeSpecialWP=makeSpecial;makeSpecial=function(id,ilvl){const d=_makeSpecialWP(id,ilvl);
  if(d&&d.slot==='weapon'&&d.grade>=4&&!d.wproc){d.wproc=WPROC_UNIQ[id]||wpOfType(d.type);d.wpm=d.grade>=5?1:.75}return d};
const _makeItemWP=makeItem;makeItem=function(slot,type,grade,ilvl){const d=_makeItemWP(slot,type,grade,ilvl);
  if(d&&slot==='weapon'&&grade===3&&Math.random()<.1){d.wproc=wpOfType(type);d.wpm=.6}return d};
/* 이미 가진 유니크·전설 무기에도 */
function wpOf(it){if(!it||it.slot!=='weapon')return null;if(it.wproc)return{id:it.wproc,m:it.wpm||1};
  if(it.grade>=4&&(it.uniq||it.special))return{id:WPROC_UNIQ[it.uniq]||wpOfType(it.type),m:it.grade>=5?1:.75};return null}
const wpText=it=>{const p=wpOf(it);if(!p||!WPROC[p.id])return'';const P=WPROC[p.id];const m=(P.mul||1)*p.m;
  return`◆ 고유 발동 「${P.n}」 — 적중 시 ${Math.round(P.ch*(p.m<1?.85:1)*10)/10}% · 재발동 ${P.cd}초${m<.99?` · 위력 ×${Math.round(m*100)/100}`:''}`};
/* 아이템 설명에 보이기 */
const _modTextWP=modText;
const _itemRowWP=typeof itemRowHTML==='function'?itemRowHTML:null;
if(_itemRowWP){itemRowHTML=function(it,...r){const h=_itemRowWP(it,...r);const t=wpText(it);return t?h.replace(/<\/small>/,` <b class="wpt">${esc(t)}</b></small>`):h}}
/* 전투: 장수 능력치에 실어 보냄 */
const _genFinalWP=genFinal;genFinal=function(key,lv){const f=_genFinalWP(key,lv);if(!lv&&S.gens[key]){const g=S.gens[key];const it=g.eq&&itemOf(g.eq.weapon);const p=wpOf(it);if(p&&WPROC[p.id])f.wproc=p}return f};
const _makeUnitWP=makeUnit;makeUnit=function(o){const u=_makeUnitWP(o);if(o.gen&&o.stats&&o.stats.wproc)u.wproc=o.stats.wproc;return u};
function wpFoes(src,x,y,r){return W.units.filter(e=>!e.dead&&e.team!==src.team&&Math.hypot(e.x-x,e.y-y)<r)}
function wpFire(src,t){const p=src.wproc,P=WPROC[p.id];const kind=P.base||p.id;const m=(P.mul||1)*p.m;const A=atkOf(src)*m;const o={proc:true,sure:true,wproc:true};
  src.wpT=W.time+P.cd;W.wpCount=(W.wpCount||0)+1;S.achWp=(S.achWp||0)+1;
  if(IMG[P.fx[0]]&&typeof spFx==='function'){const big=['firebird','frost','bear','crow','foxrain'].includes(kind);
    if(kind==='pierce'){const a=Math.atan2(t.y-src.y,t.x-src.x);spFx(P.fx[0],P.fx[1],(src.x+t.x)/2,(src.y+t.y)/2-14,220,.5,{a:.95,rot:a})}
    else spFx(P.fx[0],P.fx[1],t.x,t.y-(kind==='thunder'?40:18),big?(kind==='crow'?320:240):170,big?.8:.55,{a:.95})}
  sfx(P.sfx);pushText(src.x,src.y-58,'◆ '+P.n,'#ffd36a',true);
  const stun=(e,s)=>{if(!e.boss){addBuff(e,'spd',-95,s,'stun');addBuff(e,'aspd',-95,s,'stun')}};
  switch(kind){
    case'heavy':damage(src,t,A*4,o);stun(t,p.id==='sunstrike'?.5:.6);break;
    case'behead':damage(src,t,A*(t.hp/t.maxhp<.3?5:2.5),o);break;
    case'thunder':damage(src,t,A*3.5,o);wpFoes(src,t.x,t.y,60).forEach(e=>{if(e!==t)damage(src,e,A,o)});break;
    case'pierce':{const a=Math.atan2(t.y-src.y,t.x-src.x),L=Math.hypot(t.x-src.x,t.y-src.y)+260;
      W.units.filter(e=>!e.dead&&e.team!==src.team).forEach(e=>{const dx=e.x-src.x,dy=e.y-src.y,along=dx*Math.cos(a)+dy*Math.sin(a),off=Math.abs(-dx*Math.sin(a)+dy*Math.cos(a));
        if(along>0&&along<L&&off<28)damage(src,e,A*2.2,o)});break}
    case'firebird':wpFoes(src,t.x,t.y,140).forEach(e=>{damage(src,e,A*1.6,o);if(!e.dead)(W.wpBurn=W.wpBurn||[]).push({e,src,v:A*.15,n:3,t:1})});break;
    case'frost':wpFoes(src,t.x,t.y,120).forEach(e=>{damage(src,e,A*1.2,o);if(!e.dead){addBuff(e,'spd',-40,1.5,'ifrost');addBuff(e,'aspd',-25,1.5,'ifrost')}});break;
    case'bear':wpFoes(src,t.x,t.y,110).forEach(e=>{damage(src,e,A*1.4,o);if(!e.dead&&!e.boss){const a=Math.atan2(e.y-src.y,e.x-src.x);e.x+=Math.cos(a)*40;e.y+=Math.sin(a)*40}});break;
    case'foxrain':(W.wpRain=W.wpRain||[]).push({src,x:t.x,y:t.y,v:A*(p.id==='sunrain'?.55/.9:.6),n:4,t:.5});break;
    case'crow':wpFoes(src,t.x,t.y,180).forEach(e=>damage(src,e,A*2.5,o));W.units.filter(a=>!a.dead&&a.team===src.team&&Math.hypot(a.x-t.x,a.y-t.y)<180).forEach(a=>{a.hp=Math.min(a.maxhp,a.hp+a.maxhp*.05)});break}
  try{if(typeof achHook==='function')achHook('wproc')}catch(e){}}
const _damageWP=damage;damage=function(src,t,amt,opt){opt=opt||{};const r=_damageWP(src,t,amt,opt);
  try{if(W&&!opt.proc&&!opt.dot&&r>0&&src&&src.wproc&&t&&!t.dead&&src.team!==t.team&&!(src.wpT>W.time)){const P=WPROC[src.wproc.id];
    const ch=P.ch*(src.wproc.m<1?.85:1);if(Math.random()*100<ch)wpFire(src,t)}}catch(e){console.error(e)}
  return r};
/* 화살비·화상 이어 터지기 */
const _updateWP=update;update=function(dt){const r=_updateWP(dt);try{if(W&&!W.over){
  if(W.wpRain&&W.wpRain.length){for(const R of W.wpRain){R.t-=dt;if(R.t<=0&&R.n>0){R.n--;R.t=.5;wpFoes(R.src,R.x,R.y,100).forEach(e=>damage(R.src,e,R.v,{proc:true,sure:true,wproc:true}));
      if(IMG.fx_proc&&typeof spFx==='function')spFx('fx_proc',1,R.x+(Math.random()-.5)*60,R.y-20,120,.4,{a:.8,rot:Math.PI/2})}}W.wpRain=W.wpRain.filter(R=>R.n>0)}
  if(W.wpBurn&&W.wpBurn.length){for(const B of W.wpBurn){B.t-=dt;if(B.t<=0&&B.n>0){B.n--;B.t=1;if(!B.e.dead)damage(B.src,B.e,B.v,{proc:true,dot:true,sure:true})}}W.wpBurn=W.wpBurn.filter(B=>B.n>0&&!B.e.dead)}}}catch(e){console.error(e)}return r};
(function(){const st=document.createElement('style');st.textContent='.wpt{display:block;color:#ffd36a;font-weight:normal;margin-top:2px}';document.head.appendChild(st)})();
