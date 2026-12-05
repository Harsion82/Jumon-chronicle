"use strict";
/* =====================================================================
   해돋이 세트 — 주원 전용, 주원 레벨과 함께 자라는 장비 5개 (첫 튜토리얼 선물)
   · 아이템 레벨 = 주원 레벨(최대 120). 기본 능력 = 같은 레벨 전설의 90%, 고정 옵션도 전설 크기의 90%
   · 언월도(언월도 모드) · 맥궁(활 모드) · 찰갑 · 가락지 · 곡옥 — 팔기·분해 불가
   · 세트 효과: 지금 모드의 무기 + 갑옷 + 장신구 2 = 최대 4부위
   · 그림: icons_set (4×2) — 8번째 칸은 세트 문양
   ===================================================================== */
const SET_PIECES={
  set_glaive:{name:'해돋이 언월도',slot:'weapon',type:'gsword',ic:[0,0],who:['leon'],fixed:{acc:9,lifesteal:3.6,aspd:9,atkPct:13},proc:'sunstrike',
    desc:'떠오르는 해를 새긴 언월도. 주원과 함께 자란다.'},
  set_bow:{name:'해돋이 맥궁',slot:'weapon',type:'bow',ic:[1,0],who:['leon_bow'],fixed:{acc:11,lifesteal:2.7,aspd:9,rangePct:13},proc:'sunrain',
    desc:'해를 품은 쇠뿔 활. 주원과 함께 자란다.'},
  set_armor:{name:'해돋이 찰갑',slot:'armor',type:'plate',ic:[2,0],who:['leon','leon_bow'],fixed:{acc:6,lifesteal:2,aspd:5,hpPct:9,dmgRed:7},
    desc:'청록 끈으로 엮은 찰갑. 가슴에 돋는 해가 있다.'},
  set_ring:{name:'해돋이 가락지',slot:'acc',type:'ring',ic:[3,0],who:['leon','leon_bow'],fixed:{acc:11,lifesteal:2.7,aspd:9,crit:4.5,ultCdr:9},
    desc:'붉은 해 돌을 박은 청동 가락지.'},
  set_amulet:{name:'해돋이 곡옥',slot:'acc',type:'amulet',ic:[0,1],who:['leon','leon_bow'],fixed:{acc:6,lifesteal:2.7,aspd:5,hpPct:11,regen:.45},
    desc:'초록 곡옥에 돋는 해 메달을 단 목걸이.'}};
const SET_BONUS=[[2,{acc:5},'적중 +5'],[3,{lifesteal:2,aspd:6},'흡혈 +2% · 공속 +6%'],[4,{atkPct:8,killHeal:2},'「해돋이 비상」 공격력 +8% · 처치 시 체력 2% 회복']];
/* 고정 옵션·세트 효과도 레벨과 함께 성장: 적은 값 = Lv60 기준, 옵션 종류별 성장 곡선(affix 식)을 따름 (Lv1 약 1/3 · Lv120 약 1.7배) */
const FIX_REF=60,SET_FULL_LV=20;/* 4부위 세트 효과는 주원 Lv20부터 */
function fixScale(fx,lv){const o={};for(const k in fx){const A=typeof AFF_BY!=='undefined'&&AFF_BY[k];const r=A&&A[3]>0?(A[2]+A[3]*lv)/(A[2]+A[3]*FIX_REF):.3+.7*lv/FIX_REF;
  const v=fx[k]*r;o[k]=v>=10?Math.round(v):Math.round(v*10)/10}return o}
const SET_BNAME=['','','','','「해돋이 비상」 '];
function setBonusAt(lv){return SET_BONUS.map(([c,m])=>[c,fixScale(m,lv)])}
function setTail(lv){return'\n◈ 주원 전용 · 주원 레벨과 함께 성장(기본 능력·고정 옵션·세트 효과 모두) · 팔 수 없음\n◈ 해돋이 세트 — '+setBonusAt(lv).map(([c,m])=>`${c}부위${c>=4?'(주원 Lv'+SET_FULL_LV+'부터)':''}: ${SET_BNAME[c]||''}${modText(m)}`).join(' / ')}
(function(){const src='assets/icons_set.png';ASSET_LIST.icons_set=src;const im=new Image();im.onload=()=>{IMG.icons_set=im};im.src=src;
  const s2='assets/icons_ach.png';ASSET_LIST.icons_ach=s2;const i2=new Image();i2.onload=()=>{IMG.icons_ach=i2};i2.src=s2})();
const _iconHTMLSET=iconHTML;iconHTML=function(id,sz=32){const ic=typeof id==='string'?iconOf(id):id;
  if(ic&&(ic[0]==='icons_set'||ic[0]==='icons_ach'))return`<i class="ico" style="width:${sz}px;height:${sz}px;image-rendering:auto;background-image:url(assets/${ic[0]}.png?v=1);background-position:-${ic[1]*sz}px -${ic[2]*sz}px;background-size:${4*sz}px auto"></i>`;
  return _iconHTMLSET(id,sz)};
function setLv(){const L=S&&S.gens&&S.gens.leon;return Math.max(1,Math.min(120,L?L.lv:1))}
function setRefresh(){const lv=setLv();for(const id in SET_PIECES){const P=SET_PIECES[id];const B=itemBase(P.slot,P.type,lv);const base={};
    for(const k in B.mods)base[k]=Math.round(B.mods[k]*.9*10)/10;
    const T=ITEMS[id]||(ITEMS[id]={});Object.assign(T,{name:'◈ '+P.name,slot:P.slot,type:P.type,grade:5,price:0,special:true,setItem:'haedoji',ilvl:lv,
      mods:{...base,...fixScale(P.fixed,lv)},fixed:null,icon:['icons_set',P.ic[0],P.ic[1]],desc:P.desc+setTail(lv),wproc:P.proc||null,base:`Lv${lv} 해돋이`})}}
setRefresh();
/* 세트 장비는 grantItem 때 무작위 특수품으로 바뀌지 않게 fixed를 비워 둠 */
function setOwned(id){return S.inv.some(i=>i.id===id)}
function setGrantAll(){setRefresh();const got=[];for(const id in SET_PIECES)if(!setOwned(id)){grantItem(id);got.push(id)}S.flags.setGiven=1;saveGame();return got}
/* 입을 수 있는 장수: 주원(언월도 모드·활 모드)만 */
const _canEquipSET=canEquip;canEquip=function(key,id){const P=SET_PIECES[id];if(P){setRefresh();return P.who.includes(key)}return _canEquipSET(key,id)};
function setCount(key){const g=S.gens[key];if(!g||!g.eq)return 0;let n=0;for(const s of ['weapon','armor','acc1','acc2']){const i=invItem(g.eq[s]);if(i&&SET_PIECES[i.id])n++}return n}
const _genModsSET=genMods;genMods=function(key){if(key==='leon'||key==='leon_bow')setRefresh();const M=_genModsSET(key);
  if(key==='leon'||key==='leon_bow'){const n=setCount(key);for(const [c,m] of setBonusAt(setLv()))if(n>=c&&(c<4||setLv()>=SET_FULL_LV))addMods(M,m)}return M};
/* 팔기·분해 막기 */
const _sellItemSET=sellItem;sellItem=function(uid){const i=invItem(uid);if(i&&SET_PIECES[i.id]){toast('해돋이 세트는 팔 수 없어요');return false}return _sellItemSET(uid)};
/* 화면에서 세트 표시를 최신 레벨로 */
const _renderCastleSET=renderCastle;renderCastle=function(...a){try{setRefresh()}catch(e){}return _renderCastleSET(...a)};
