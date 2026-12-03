"use strict";
/* =====================================================================
   새 동료 장수: 협보 — 「붓을 놓은 병법가」 지휘·지원 원거리(쇠뇌)
   2장 6막 「엄리대수」에서 오이·마리와 함께 합류.
   전용 기술 아이콘 icons_hb(4×2) — 그림이 오기 전에는 비슷한 기존 아이콘으로 보임.
   ===================================================================== */
(function(){const k='icons_hb';ASSET_LIST[k]='assets/icons_hb.png?v=1';const im=new Image();im.onload=()=>{IMG[k]=im};im.src=ASSET_LIST[k]})();

GEN.hyeopbo={name:'협보',title:'붓을 놓은 병법가',img:'g_hyeopbo',pt:'p_hyeopbo',hp:720,atk:27,def:5,rng:235,cd:1.45,spd:78,kind:'ranged',proj:'bolt',
  skill:'volley',skillName:'쇠뇌 일제사격',skillCd:8,wtype:'bow',atype:'cloth',acc:98,eva:6,scale:1.18};
SKILL2.hyeopbo={k:'talisman',name:'약점 간파',cd:11,desc:'적 하나의 약점을 짚어 받는 피해를 크게 늘림'};
GEN.hyeopbo.skill2='talisman';GEN.hyeopbo.skill2Name='약점 간파';GEN.hyeopbo.skill2Cd=11;
NSK.hyeopbo=[{k:'aim',name:'정조준',ico:'hb_aim',cd:5,desc:'멀리 있는 적 하나를 정확히 꿰뚫음'},
             {k:'sharp',name:'호령',ico:'hb_flag',cd:8,desc:'날카로운 호령으로 주변 적의 기세를 꺾음'}];
PASSIVE.hyeopbo=[{name:'책사의 눈',mods:{acc:2,cdr:1},d:'전투가 시작되면 30초 동안 모든 아군 공격력 +6%'},
  {name:'지휘',mods:{squadAtk:2,allAtk:.5},d:'협보에게서 240 안의 아군 공격력 +5%'},
  {name:'병법 삼천 권',mods:{skillDmg:3,ultCdr:2},d:'읽은 책이 칼보다 많다. 기술이 더 자주, 더 세게'}];
SPEAK.hyeopbo=['협보','p_hyeopbo'];
if(typeof GEN_AE!=='undefined')GEN_AE.hyeopbo=[98,6];
if(typeof GEN_GROW!=='undefined')GEN_GROW.hyeopbo='archer';
if(typeof GEN_BASE_ST!=='undefined')GEN_BASE_ST.hyeopbo={str:1,agi:3,vit:1,wis:6,spi:3,luk:2};
JOIN.hyeopbo={w:'w_bow1',a:'a_cloth1',troops:['archer','archer','sword']};
ST_KEYS.add('hyeopbo');

/* ---------- 궁극기 (기존 구현을 별칭 키로 빌려 씀) ---------- */
const HB_ALIAS={hbwing:'oath',hbmaze:'maze'};
for(const k in HB_ALIAS){ULT[k]=Object.assign({},ULT[HB_ALIAS[k]],{_cdx:1});ULT_DESC[k]=ULT_DESC[HB_ALIAS[k]];if(ULT_SFX[HB_ALIAS[k]])ULT_SFX[k]=ULT_SFX[HB_ALIAS[k]]}
ULT.hbwing.name='학익진';ULT_DESC.hbwing='학의 날개처럼 진을 펼쳐 모든 아군 공격력 증가·회복';
ULT.hbmaze.name='함정 진법';ULT_DESC.hbmaze='진 안의 적 이동속도 -50%, 받는 피해 증가 — 덫과 말뚝으로 길을 끊음';
GEN_ULTS.hyeopbo=['hbwing','hbmaze','hyeopbo_true'];
TRUE_ULT.hyeopbo_true={name:'진·천라지망',cd:52,parts:[['wind',4],['arrowrain',4]],desc:'하늘과 땅에 그물을 친다 — 아군 원거리 공격력·사거리 증가 + 넓은 곳에 쇠뇌 화살비'};
ULT.hyeopbo_true={name:TRUE_ULT.hyeopbo_true.name,cd:52};ULT_DESC.hyeopbo_true=TRUE_ULT.hyeopbo_true.desc;

/* ---------- 아이콘 (icons_hb 4×2, 없으면 기존 아이콘) ---------- */
const HB_ICO={hb_volley:[0,0],hb_eye:[1,0],hb_wing:[2,0],hb_flag:[3,0],hb_aim:[0,1],hb_maze:[1,1],hb_rain:[2,1],hb_seal:[3,1],
  hbwing:[2,0],hbmaze:[1,1],hyeopbo_true:[3,1]};
const HB_FALL={hb_volley:'volley',hb_eye:'talisman',hb_wing:'oath',hb_flag:'horn',hb_aim:'aim',hb_maze:'maze',hb_rain:'arrowrain',hb_seal:'wind',hbwing:'oath',hbmaze:'maze',hyeopbo_true:'arrowrain'};
const _skillIconHB=skillIcon;skillIcon=function(k,sz=32){const c=HB_ICO[k];if(!c)return _skillIconHB(k,sz);
  if(ASSET_LIST.icons_hb)return`<i class="ico" style="width:${sz}px;height:${sz}px;image-rendering:auto;border-radius:4px;background-image:url(${ASSET_LIST.icons_hb});background-position:-${c[0]*sz}px -${c[1]*sz}px;background-size:${4*sz}px auto"></i>`;
  return _skillIconHB(HB_FALL[k],sz)};
const _actIconHB=actIcon;actIcon=function(key,id,sz){if(key==='hyeopbo'){if(id==='s1')return skillIcon('hb_volley',sz);if(id==='s2')return skillIcon('hb_eye',sz)}return _actIconHB(key,id,sz)};

(function(){
  function fix(){const s=S&&S.gens&&S.gens.hyeopbo;if(!s)return;if(s.ult==='oath')s.ult='hbwing';if(s.ult==='maze')s.ult='hbmaze'}
  const _useUltHB=useUlt;useUlt=function(u){if(u&&u.gen==='hyeopbo'&&!u._forceUlt){fix();const k=genUlt(u);if(HB_ALIAS[k]){if(u.ultT>0||u.dead||!W||W.over)return false;
      const rk=ultRank('hyeopbo',k);if(rk<=0)return false;u._forceUlt=HB_ALIAS[k];FORCE_RANK=rk;let r;try{r=_useUltHB(u)}finally{u._forceUlt=null;FORCE_RANK=0}return r}}
    return _useUltHB(u)};
})();

/* ---------- 특성 트리 ---------- */
(function(){
  const BASE=[{name:'쇠뇌술',nodes:[TN('hb1a','방아쇠 손질',{atkPct:3}),TN('hb1b','청동 활고자',{rangePct:3}),TN('hb1c','일제사격 강화',{skillDmg:8}),TN('hb1d','관통 화살촉',{armorPen:3}),TN('hb1e','쇠뇌의 달인',{atkPct:4,crit:2})]},
    {name:'병법',nodes:[TN('hb2a','손자의 가르침',{cdr:1}),TN('hb2b','허실',{critDmg:6}),TN('hb2c','약점 간파 강화',{skill2Dmg:10}),TN('hb2d','기다림',{ultCdr:2}),TN('hb2e','삼천 권의 끝',{skillDmg:6,ultCdr:3})]},
    {name:'지휘',nodes:[TN('hb3a','깃발 신호',{squadAtk:3}),TN('hb3b','대열 정비',{squadDef:3}),TN('hb3c','보급 장부',{goldBonus:4}),TN('hb3d','군령',{allAtk:1}),TN('hb3e','대장의 그릇',{squadAtk:4,squadHp:4})]}];
  const EXTRA=[[['쇠뇌 손질',{atkPct:2}],['겨눔',{acc:2}],['청동 방아쇠',{aspd:2}],['연사',{skillDmg:4}],['쇠뇌 다섯 발','volley','hb_volley',7,{n:5,d:42,p:'bolt'}]],
    [['책 읽기',{cdr:1}],['허를 찌르다',{critDmg:3}],['기세 읽기',{eva:1}],['때를 기다림',{ultCdr:1}],['함정 말뚝','chain','hb_maze',8,{n:4,d:34}]],
    [['깃발 들기',{squadAtk:2}],['북 치기',{squadDef:2}],['군량 장부',{squadHp:2}],['한 목소리',{allAtk:.8}],['학의 날개','rally','hb_wing',16,{h:6,a:12,r:260}]]];
  TAL_EXTRA.hyeopbo=EXTRA;
  TREES.hyeopbo=BASE.map((br,b)=>{const o=br.nodes,E=EXTRA[b],p='hb'+(b+1);const A=E[4];const aid=p+'act';
    TALENT_ACT[aid]={name:A[0],kind:A[1],ico:A[2],cd:A[3],P:A[4],gen:'hyeopbo',branch:b};
    const nodes=[TT(o[0].id,o[0].name,o[0].mods,0,5),TT(o[1].id,o[1].name,o[1].mods,0,5),TT(o[2].id,o[2].name,RK(o[2].mods,1.6),1,3),TT(p+'x',E[0][0],E[0][1],1,5),
      TT(o[3].id,o[3].name,RK(o[3].mods,1.6),2,3),TT(p+'y',E[1][0],RK(E[1][1],1.3),2,3,o[2].id),
      Object.assign(TT(aid,'◆ '+A[0],{},3,1),{act:aid,desc:'새 액티브 기술 — 일반스킬 칸(E·F)에 넣어 쓸 수 있어요'}),TT(p+'z',E[2][0],E[2][1],3,5),
      TT(p+'w',E[3][0],RK(E[3][1],1.4),4,3,aid),TT(o[4].id,'★ '+o[4].name,RK(o[4].mods,3),5,1,p+'w')];
    return{name:br.name,nodes}});
})();

/* ---------- 패시브 효과: 책사의 눈(시작 30초 +6%) · 지휘(240 안 +5%) ---------- */
const _newBattleHB=newBattle;newBattle=function(id){_newBattleHB(id);try{if(!W)return;const H=W.units.find(u=>u.team===0&&u.gen==='hyeopbo');if(!H)return;
  for(const a of W.units)if(a.team===0&&!a.dead)addBuff(a,'atkPct',6,30,'hbeye');pushText(H.x,H.y-70,'책사의 눈!','#9fd8ff',1)}catch(e){}};
const _updateHB=update;update=function(dt){_updateHB(dt);try{if(!W||W.over)return;W._hbT=(W._hbT||0)-dt;if(W._hbT>0)return;W._hbT=.5;
  const H=W.units.find(u=>u.team===0&&u.gen==='hyeopbo'&&!u.dead);if(!H)return;
  for(const a of W.units)if(!a.dead&&a.team===0&&dist(a,H)<240)addBuff(a,'atkPct',5,.8,'hbcmd')}catch(e){}};

/* ---------- 6막: 협보도 10진도 승리 때 합류 · 이미 깬 저장은 불러올 때 합류 ---------- */
(function(){const P=BATTLES.b6_10&&BATTLES.b6_10.post;if(P){for(const L of P){if(L[0]==='hyeopbo'&&/뒤에서 돕겠습니다/.test(L[1]))L[1]='병법을 쓸 곳이 생겼습니다. 붓은 내려놓겠습니다. 오늘부터 이 쇠뇌로, 주몽님의 책사로 싸우지요.';
    if(L[0]==='sys'&&/오이와 마리가 동료로 합류/.test(L[1]))L[1]='오이·마리·협보가 동료로 합류했어요!'}}
  const _br=battleRewards;battleRewards=function(win){const id=W&&W.bid;const r=_br(win);
    if(win&&id==='b6_10'&&JOIN.hyeopbo&&!(S.joined&&S.joined.includes('hyeopbo')))try{joinGen('hyeopbo')}catch(e){console.error(e)}return r};
  window.addEventListener('load',()=>setTimeout(()=>{try{if(typeof isCleared==='function'&&isCleared('b6_10'))for(const k of ['oi','mari','hyeopbo'])if(JOIN[k]&&!(S.joined&&S.joined.includes(k)))joinGen(k)}catch(e){}},500));
})();
