"use strict";
/* =====================================================================
   새 동료 장수: 오이(부여의 맏형 · 극탱커) · 마리(사냥터의 척후 · 원거리 암살)
   2장 6막 「엄리대수」에서 합류. 기술 아이콘 icons_om(4×2).
   기존 기술 구현을 별칭 키로 빌려 쓰고(진과 같은 방식), 아이콘만 전용으로 보임.
   ===================================================================== */
(function(){const k='icons_om';ASSET_LIST[k]='assets/icons_om.png';const im=new Image();im.onload=()=>{IMG[k]=im};im.src=ASSET_LIST[k]})();

/* ---------- 장수 정의 ---------- */
GEN.oi={name:'오이',title:'부여의 맏형',img:'g_oi',pt:'p_oi',hp:1150,atk:24,def:14,rng:44,cd:1.1,spd:70,kind:'melee',
  skill:'cleave',skillName:'도리깨 내려찍기',skillCd:9,wtype:'polearm',atype:'plate',acc:94,eva:4,scale:1.36};
GEN.mari={name:'마리',title:'사냥터의 척후',img:'g_mari',pt:'p_mari',hp:780,atk:30,def:6,rng:160,cd:.8,spd:108,kind:'ranged',proj:'bolt',
  skill:'volley',skillName:'비수 세 자루',skillCd:7,wtype:'dagger',atype:'leather',acc:97,eva:14,crit:10,scale:1.22};
SKILL2.oi={k:'spearrush',name:'말몰이',cd:12,desc:'짧게 돌진하며 길 위의 적을 밀쳐내고 넘어뜨림'};
SKILL2.mari={k:'blink',name:'그림자 걸음',cd:10,desc:'멀리 있는 적 뒤로 파고들어 주위를 벰'};
for(const g of ['oi','mari']){GEN[g].skill2=SKILL2[g].k;GEN[g].skill2Name=SKILL2[g].name;GEN[g].skill2Cd=SKILL2[g].cd}
NSK.oi=[{k:'sweep',name:'도리깨 휘두르기',ico:'om_flail',cd:5,desc:'주변 적을 도리깨로 휩쓸어 침'},
        {k:'roar',name:'마구간지기의 호통',ico:'om_wall',cd:8,desc:'호통으로 주변 적의 눈길을 끌고 기를 꺾음'}];
NSK.mari=[{k:'jab',name:'비수 찌르기',ico:'om_shadow',cd:4,desc:'가까운 적 하나를 빠르게 찌름'},
          {k:'aim',name:'겨눔 던지기',ico:'om_mark',cd:6,desc:'멀리 있는 적 하나에게 힘껏 비수를 던짐'}];
PASSIVE.oi=[{name:'맏형',mods:{dmgRed:1,hpPct:2},d:'곁의 아우들이 받는 피해를 줄여 준다 (180 안 아군 받는 피해 -8%)'},
  {name:'말 다루는 손',mods:{spd:2,squadHp:2},d:'말도 사람도 겁먹지 않게 다독인다'},
  {name:'부여의 뚝심',mods:{lowHpRed:4,regen:.3},d:'쓰러질 듯해도 껄껄 웃으며 버틴다'}];
PASSIVE.mari=[{name:'척후',mods:{acc:2,goldBonus:3},d:'사냥터에서 놓친 짐승은 없다'},
  {name:'날랜 발',mods:{eva:2,spd:3},d:'나무 위를 뛰어다니던 몸놀림'},
  {name:'목숨 빚',mods:{critDmg:6,killHeal:1},d:'유화 마님께 진 빚을 갚을 때까지 쓰러지지 않는다'}];
SPEAK.oi=['오이','p_oi'];SPEAK.mari=['마리','p_mari'];
if(typeof GEN_AE!=='undefined'){GEN_AE.oi=[94,4];GEN_AE.mari=[97,14]}
if(typeof GEN_GROW!=='undefined'){GEN_GROW.oi='tank';GEN_GROW.mari='atk'}
if(typeof GEN_BASE_ST!=='undefined'){GEN_BASE_ST.oi={str:5,agi:1,vit:6,wis:0,spi:1,luk:1};GEN_BASE_ST.mari={str:2,agi:6,vit:1,wis:0,spi:1,luk:4}}
JOIN.oi={w:'w_polearm1',a:'a_plate1',troops:['heavy','cav','sword']};
JOIN.mari={w:'w_dagger1',a:'a_leather1',troops:['archer','cav','archer']};
['oi','mari'].forEach(k=>ST_KEYS.add(k));

/* ---------- 궁극기: 별칭 키 (기존 구현을 빌려 씀) ---------- */
const OM_ALIAS={oiwall:'ironwall',oirun:'horn',mrtrap:'snare',mrmark:'maze'};
for(const k in OM_ALIAS){ULT[k]=Object.assign({},ULT[OM_ALIAS[k]],{_cdx:1});ULT_DESC[k]=ULT_DESC[OM_ALIAS[k]];if(ULT_SFX[OM_ALIAS[k]])ULT_SFX[k]=ULT_SFX[OM_ALIAS[k]]}
ULT.oiwall.name='마구간의 벽';ULT_DESC.oiwall='자기 부대 받는 피해 -40%, 주변 적을 붙잡아 감속';
ULT.oirun.name='백설의 질주';ULT_DESC.oirun='모든 아군 공격·이동속도 +25% 이상(8초) — 백설이 앞장선다';
ULT.mrtrap.name='덫 놓기';ULT_DESC.mrtrap='적 무리를 덫으로 3초간 묶고 피해';
ULT.mrmark.name='사냥꾼의 표식';ULT_DESC.mrmark='표식을 새긴 곳의 적 이동속도 -50%, 받는 피해 증가';
GEN_ULTS.oi=['oiwall','oirun','oi_true'];GEN_ULTS.mari=['mrtrap','mrmark','mari_true'];
TRUE_ULT.oi_true={name:'진·부여 천리마',cd:55,parts:[['charge',4],['guard',4]],desc:'백설과 함께 돌진(부대 무적·이동 증가) + 둘레 아군 받는 피해 -30%·회복'};
TRUE_ULT.mari_true={name:'진·백발백중',cd:50,parts:[['eagle',4],['arrowrain',4]],desc:'공격속도·치명타 크게 증가 + 넓은 곳에 비수 비'};
for(const k of ['oi_true','mari_true']){ULT[k]={name:TRUE_ULT[k].name,cd:TRUE_ULT[k].cd};ULT_DESC[k]=TRUE_ULT[k].desc}

/* ---------- 아이콘 (icons_om 4×2) ---------- */
const OM_ICO={om_flail:[0,0],om_gallop:[1,0],om_wall:[2,0],om_horse:[3,0],om_daggers:[0,1],om_shadow:[1,1],om_trap:[2,1],om_mark:[3,1],
  oiwall:[2,0],oirun:[3,0],oi_true:[1,0],mrtrap:[2,1],mrmark:[3,1],mari_true:[0,1]};
const _skillIconOM=skillIcon;skillIcon=function(k,sz=32){const c=OM_ICO[k];
  if(c&&ASSET_LIST.icons_om)return`<i class="ico" style="width:${sz}px;height:${sz}px;image-rendering:auto;border-radius:4px;background-image:url(${ASSET_LIST.icons_om});background-position:-${c[0]*sz}px -${c[1]*sz}px;background-size:${4*sz}px auto"></i>`;
  if(c)return _skillIconOM({om_flail:'cleave',om_gallop:'charge',om_wall:'ironwall',om_horse:'horn',om_daggers:'volley',om_shadow:'blink',om_trap:'snare',om_mark:'maze'}[k]||OM_ALIAS[k]||'cleave',sz);
  return _skillIconOM(k,sz)};
const _actIconOM=actIcon;actIcon=function(key,id,sz){
  if(key==='oi'){if(id==='s1')return skillIcon('om_flail',sz);if(id==='s2')return skillIcon('om_gallop',sz)}
  if(key==='mari'){if(id==='s1')return skillIcon('om_daggers',sz);if(id==='s2')return skillIcon('om_shadow',sz)}
  return _actIconOM(key,id,sz)};

/* 별칭 궁극기 실행: 진과 같은 방식(_forceUlt) */
(function(){
  function fix(g){const s=S&&S.gens&&S.gens[g];if(!s)return;const rev={oi:{ironwall:'oiwall',horn:'oirun'},mari:{snare:'mrtrap',maze:'mrmark'}}[g];if(rev[s.ult])s.ult=rev[s.ult]}
  const _useUltOM=useUlt;useUlt=function(u){if(u&&(u.gen==='oi'||u.gen==='mari')&&!u._forceUlt){fix(u.gen);const k=genUlt(u);if(OM_ALIAS[k]){if(u.ultT>0||u.dead||!W||W.over)return false;
      const rk=ultRank(u.gen,k);if(rk<=0)return false;u._forceUlt=OM_ALIAS[k];FORCE_RANK=rk;let r;try{r=_useUltOM(u)}finally{u._forceUlt=null;FORCE_RANK=0}return r}}
    return _useUltOM(u)};
})();

/* ---------- 특성 트리 ---------- */
const OM_BASE={
 oi:[{name:'도리깨술',nodes:[TN('oi1a','도리깨 손목',{atkPct:3}),TN('oi1b','묵직한 한 방',{critDmg:6}),TN('oi1c','내려찍기 강화',{skillDmg:8}),TN('oi1d','쇠테 두르기',{armorPen:3}),TN('oi1e','부여 장사',{atkPct:4,critDmg:10})]},
     {name:'맏형',nodes:[TN('oi2a','두꺼운 등',{hpPct:3}),TN('oi2b','버팀목',{dmgRed:1}),TN('oi2c','말몰이 강화',{skill2Dmg:10}),TN('oi2d','되받아치기',{counter:3}),TN('oi2e','아우들의 벽',{hpPct:4,dmgRed:2})]},
     {name:'말몰이꾼',nodes:[TN('oi3a','말 다루기',{squadHp:3}),TN('oi3b','고삐 잡기',{squadDef:3}),TN('oi3c','마구간 살림',{goldBonus:4}),TN('oi3d','질주',{spd:3}),TN('oi3e','천리마의 주인',{squadAtk:4,spd:3})]}],
 mari:[{name:'비수술',nodes:[TN('mr1a','칼끝 갈기',{atkPct:3}),TN('mr1b','급소 노리기',{crit:2}),TN('mr1c','세 자루 강화',{skillDmg:8}),TN('mr1d','손목 튕기기',{aspd:3}),TN('mr1e','백발백중',{critDmg:12,crit:2})]},
       {name:'그림자',nodes:[TN('mr2a','날랜 발',{eva:2}),TN('mr2b','나무 타기',{spd:3}),TN('mr2c','그림자 걸음 강화',{skill2Dmg:10}),TN('mr2d','숨 죽이기',{regen:.3}),TN('mr2e','사냥터의 그림자',{eva:3,aspd:3})]},
       {name:'사냥꾼',nodes:[TN('mr3a','눈썰미',{acc:2}),TN('mr3b','약점 찌르기',{armorPen:3}),TN('mr3c','짐승 가죽',{goldBonus:4}),TN('mr3d','사냥꾼의 피',{critDmg:8}),TN('mr3e','숨통 끊기',{execute:6,killHeal:1.5})]}]};
const OM_EXTRA={
 oi:[[['쇠도리깨',{atkPct:2}],['어깨 힘',{critDmg:3}],['쇠테',{armorPen:1}],['내려찍기',{skillDmg:4}],['도리깨 회오리','nova','om_flail',8,{r:105,d:56}]],
     [['털 조끼',{hpPct:2}],['버티기',{dmgRed:1}],['굳은살',{counter:2}],['숨 고르기',{regen:.2}],['마구간 방벽','barrier','om_wall',15,{v:25,t:6,r:180}]],
     [['고삐',{squadHp:2}],['말 먹이',{squadDef:2}],['말 달리기',{spd:2}],['한 무리',{allAtk:.8}],['말발굽 돌진','blink','om_gallop',9,{d:60}]]],
 mari:[[['칼 다루기',{atkPct:2}],['빠른 손목',{aspd:2}],['날 세우기',{crit:1}],['칼춤',{skillDmg:4}],['비수 다섯 자루','volley','om_daggers',7,{n:5,d:40,p:'bolt'}]],
       [['가벼운 몸',{eva:1}],['나무 그늘',{spd:2}],['몸 비틀기',{dmgRed:1}],['숨 돌리기',{regen:.2}],['그림자 뛰어들기','blink','om_shadow',9,{d:58}]],
       [['눈썰미',{acc:2}],['가죽 벗기기',{goldBonus:2}],['틈 찌르기',{armorPen:2}],['끓는 피',{critDmg:4}],['올가미 덫','chain','om_trap',8,{n:4,d:32}]]]};
for(const k of ['oi','mari']){TAL_EXTRA[k]=OM_EXTRA[k];
  TREES[k]=OM_BASE[k].map((br,b)=>{const o=br.nodes,E=OM_EXTRA[k][b],p=(k==='oi'?'oi':'mr')+(b+1);const A=E[4];const aid=p+'act';
    TALENT_ACT[aid]={name:A[0],kind:A[1],ico:A[2],cd:A[3],P:A[4],gen:k,branch:b};
    const nodes=[TT(o[0].id,o[0].name,o[0].mods,0,5),TT(o[1].id,o[1].name,o[1].mods,0,5),TT(o[2].id,o[2].name,RK(o[2].mods,1.6),1,3),TT(p+'x',E[0][0],E[0][1],1,5),
      TT(o[3].id,o[3].name,RK(o[3].mods,1.6),2,3),TT(p+'y',E[1][0],RK(E[1][1],1.3),2,3,o[2].id),
      Object.assign(TT(aid,'◆ '+A[0],{},3,1),{act:aid,desc:'새 액티브 기술 — 일반스킬 칸(E·F)에 넣어 쓸 수 있어요'}),TT(p+'z',E[2][0],E[2][1],3,5),
      TT(p+'w',E[3][0],RK(E[3][1],1.4),4,3,aid),TT(o[4].id,'★ '+o[4].name,RK(o[4].mods,3),5,1,p+'w')];
    return{name:br.name,nodes}})}

/* ---------- 오이 패시브: 맏형 (180 안 아군 받는 피해 -8%) ---------- */
const _updateOM=update;update=function(dt){_updateOM(dt);try{if(!W||W.over)return;W._omT=(W._omT||0)-dt;if(W._omT>0)return;W._omT=.5;
  const O=W.units.find(u=>u.team===0&&u.gen==='oi'&&!u.dead);if(!O)return;
  for(const a of W.units)if(!a.dead&&a.team===0&&a!==O&&dist(a,O)<180)addBuff(a,'dmgRed',8,.8,'oiaura')}catch(e){}};
