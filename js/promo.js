"use strict";
/* =====================================================================
   승급 — 처음부터 함께한 친구들(세라·연화)이 Lv30이 되면 모습이 바뀌고 능력치가 한 번 뜀
   · 능력: 체력 +12% · 공격력 +10% · 방어 +4 (Lv30부터 늘 적용)
   · 모습: g_sera_2 / g_yeonhwa_2 (전투 그림), p_·pl_ 초상 — 그림이 오면 자동으로 바뀜. 없으면 예전 그림 그대로
   · 주원: 청년 모습(이미 있는 g_leon_prime)으로 Lv30에 바뀜. 왕 모습(king)은 이야기(장의 age)로만
   검방패 — 새 무기 종류. 세라가 장검과 함께 쓸 수 있음. 공격은 장검의 85%, 대신 방어가 붙음
   ===================================================================== */
const PROMO_LV=30;
const PROMO={sera:{img:'g_sera_2',pt:'p_sera_2',pl:'pl_sera_2',title:'하랑의 방패 기사',base:{}},
  yeonhwa:{img:'g_yeonhwa_2',pt:'p_yeonhwa_2',pl:'pl_yeonhwa_2',title:'여우 대무녀',base:{}}};
(function(){for(const k in PROMO){const P=PROMO[k];P.base={img:GEN[k].img,pt:GEN[k].pt,title:GEN[k].title};
    [[P.img,'png'],[P.pt,'jpg'],[P.pl,'jpg']].forEach(([n,e])=>{const src=`assets/${n}.${e}?v=2`;const im=new Image();im.onload=()=>{IMG[n]=im;ASSET_LIST[n]=src;try{applyPromo()}catch(_){}};im.src=src})}})();
function promoted(k){const g=S&&S.gens&&S.gens[k];return!!(PROMO[k]&&g&&g.lv>=PROMO_LV)}
function applyPromo(){for(const k in PROMO){const P=PROMO[k],on=promoted(k);GEN[k].img=on&&IMG[P.img]?P.img:P.base.img;GEN[k].pt=on&&IMG[P.pt]?P.pt:P.base.pt;GEN[k].title=on?P.title:P.base.title;
    if(typeof SPEAK!=='undefined'&&SPEAK[k])SPEAK[k][1]=GEN[k].pt;
    if(P.base.pl===undefined)P.base.pl=ASSET_LIST['pl_'+k];if(P.base.pl!==undefined||ASSET_LIST[P.pl])ASSET_LIST['pl_'+k]=on&&ASSET_LIST[P.pl]?ASSET_LIST[P.pl]:P.base.pl}}
const _genFinalPR=genFinal;genFinal=function(key,lvO){const f=_genFinalPR(key,lvO);if(PROMO[key]&&(lvO||(S.gens[key]?S.gens[key].lv:1))>=PROMO_LV){f.hp=Math.round(f.hp*1.12);f.atk=Math.round(f.atk*1.10*10)/10;f.def=Math.round((f.def+4)*10)/10}return f};
const _newBattlePR=newBattle;newBattle=function(id){try{applyPromo()}catch(e){}return _newBattlePR(id)};
const _showMapPR=showMap;showMap=function(...a){try{applyPromo()}catch(e){}return _showMapPR(...a)};
const _renderCastlePR=renderCastle;renderCastle=function(...a){try{applyPromo()}catch(e){}return _renderCastlePR(...a)};
/* 큰 초상화: ASSET_LIST의 pl_ 항목을 바꿔 끼움 (applyPromo에서) */
/* 승급 알림 (한 번) */
const _battleRewardsPR=battleRewards;battleRewards=function(win){const rep=_battleRewardsPR(win);try{S.flags=S.flags||{};for(const k in PROMO)if(promoted(k)&&!S.flags['promo_'+k]){S.flags['promo_'+k]=1;
    rep.drops.unshift(`🌟 ${GEN[k].name} 승급! 「${PROMO[k].title}」 — 체력 +12% · 공격력 +10% · 방어 +4`);sfx('lvup')}
  if(S.gens.leon.lv>=PROMO_LV&&!S.flags.promo_leon){S.flags.promo_leon=1;rep.drops.unshift('🌟 주원이 어엿한 청년 전사가 되었습니다 (모습이 바뀝니다)')}applyPromo();saveGame()}catch(e){console.error(e)}return rep};
(function(){try{S.flags=S.flags||{};for(const k in PROMO)if(promoted(k))S.flags['promo_'+k]=S.flags['promo_'+k]||1;applyPromo()}catch(e){}})();
/* 주원: 장(章)에 나이가 정해져 있지 않으면 Lv30부터 청년 모습 */
const _leonAgePR=leonAge;leonAge=function(id){const a=_leonAgePR(id);if(a==='young'&&S&&S.gens&&S.gens.leon&&S.gens.leon.lv>=PROMO_LV)return'prime';return a};

/* ---------- 검방패 ---------- */
WTYPES.swsh={name:'검방패',who:'세라 · 방패를 드는 검사',mult:.85,sub:{dmgRed:2},names:['청동 검방패','강철 검방패','흑철 검방패']};
WCOL.swsh=WCOL.sword;GEN.sera.wtype2='swsh';
let SWSH_ICON=false;(function(){const im=new Image();im.onload=()=>{SWSH_ICON=true};im.src='assets/icons_swsh.png?v=2'})();
const _itemBasePR=itemBase;itemBase=function(slot,type,ilvl){const B=_itemBasePR(slot,type,ilvl);if(slot==='weapon'&&type==='swsh')B.mods.def=Math.round(1+.4*ilvl);return B};
const _iconOfPR=iconOf;iconOf=function(id){const it=ITEMS[id];if(it&&it.type==='swsh'&&SWSH_ICON)return['icons_swsh',Math.min(4,it.grade-1),0];return _iconOfPR(id)};
const _iconHTMLPR=iconHTML;iconHTML=function(id,sz=32){const ic=typeof id==='string'?iconOf(id):id;if(ic&&ic[0]==='icons_swsh')return`<i class="ico" style="width:${sz}px;height:${sz}px;background-image:url(assets/icons_swsh.png?v=2);background-position:-${ic[1]*sz}px 0;background-size:${5*sz}px auto"></i>`;return _iconHTMLPR(id,sz)};
const _canEquipPR=canEquip;canEquip=function(key,id){const it=ITEMS[id],G=GEN[key];if(it&&it.slot==='weapon'&&G&&G.wtype2&&it.type===G.wtype2){const g=S.gens[key];return!(it.req&&g&&g.lv<it.req)}return _canEquipPR(key,id)};
/* 장검이 나올 자리의 30%는 검방패로 */
const _makeItemPR=makeItem;makeItem=function(slot,type,grade,ilvl){if(slot==='weapon'&&type==='sword'&&Math.random()<.3)type='swsh';return _makeItemPR(slot,type,grade,ilvl)};
/* 유니크·전설 */
(function(){const add=(id,name,grade,fixed,desc)=>{const m={atk:Math.round(27*.85)};for(const k in fixed)m[k]=(m[k]||0)+fixed[k];ITEMS[id]={name,slot:'weapon',type:'swsh',grade,price:0,mods:m,fixed,desc,special:true,ilvl:10,icon:['icons_u',3,0]}};
  add('w_swsh4','곰가죽 맹세 검방패',4,{dmgRed:6,hpPct:8,atkPct:8},'하랑 마을 방패수들이 맹세를 새겨 물려 온 검과 방패.');
  add('w_swsh5','해모수의 햇살 방패검',5,{dmgRed:8,defPct:15,atkPct:12,allAtk:2,s1Rank:1},'해의 문양이 새겨진 방패와, 그 빛을 받아 타오르는 검.')})();
/* 장착 창: 주 무기 종류가 아닌 검방패도 목록에 보이게 (기본 목록은 주 무기 종류만 보여 줘서) */
const _openPickerPR=openPicker;openPicker=function(k,slot){_openPickerPR(k,slot);try{const G=GEN[k];if(slot!=='weapon'||!G.wtype2)return;const L=$('modalBox').querySelector('.list');if(!L)return;
  const have=new Set([...L.querySelectorAll('[data-uid]')].map(b=>+b.dataset.uid));
  const ex=S.inv.filter(i=>{const it=ITEMS[i.id];return it&&it.type===G.wtype2&&!have.has(i.uid)&&canEquip(k,i.id)&&!equippedBy(i.uid)});
  ex.forEach(i=>{const it=ITEMS[i.id];const b=document.createElement('button');b.className='pkrow';b.dataset.uid=i.uid;b.innerHTML=`${iconHTML(i.id,36)}<span><b style="color:${GRADE_COLOR[it.grade]}">${esc(it.name)}</b><small>${esc(modText(it.mods))}</small></span>`;
    b.onclick=()=>{equip(k,'weapon',i.uid);hide('modal');keepScroll(renderCastle)};L.insertBefore(b,L.firstChild)})}catch(e){console.error(e)}};
/* 고용 병사 레벨: 주원 레벨 ±2 (어느 막에서든 지금 부대 수준에 맞는 병사가 뜸) */
const _refreshHirePR=refreshHire;refreshHire=function(s){_refreshHirePR(s);try{const L=(s.gens&&s.gens.leon?s.gens.leon.lv:1);
  s.hirePool.forEach(h=>{h.lv=Math.max(1,Math.min(120,L-2+Math.floor(Math.random()*5)));h.tier=h.lv>=8&&Math.random()<.25?1:0;
    h.price=Math.round(CLS[h.cls].cost*(1+.12*(h.lv-1))*(h.tier?2.2:1)/10)*10})}catch(e){console.error(e)}};
