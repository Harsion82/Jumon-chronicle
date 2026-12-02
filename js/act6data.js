"use strict";
/* =====================================================================
   6막 「아사달 가는 길」 — 뭍길로 왕검성까지 · 새 동료 진(초원 유목민 쌍비수) · 광대패 꼭두
   보스: 돌무덤 장군(원혼) · 멧돼지 두치 · 그림자 혀 양추(도망) · 산적왕 외눈 갈치
   (맨 끝에 불러옴: 적 레벨은 leveling.js의 lvAtIdx로 직접 정함)
   ===================================================================== */
(function(){const L={map6:'jpg',m_pass:'jpg',m_gorge:'jpg',m_station:'jpg',m_dolmen:'jpg',m_banditfort:'jpg',m_flood:'jpg',m_checkpoint:'jpg',m_banditking:'jpg',
  bg_pass:'jpg',bg_gorge:'jpg',bg_station:'jpg',bg_troupe:'jpg',bg_dolmen:'jpg',bg_banditfort:'jpg',bg_reedchase:'jpg',bg_flood:'jpg',bg_checkpoint:'jpg',bg_banditking:'jpg',bg_rainhut:'jpg',bg_hancaravan:'jpg',
  g_jin:'png',g_kkokdu:'png',g_dolgen:'png',g_duchi:'png',g_yangchu:'png',g_galchi:'png',t_bandit:'png',t_troupe:'png',t_mon6:'png',fx_f:'jpg',icons_6:'png'};
  for(const k of ['jin','kkokdu','malttuk','dolgen','duchi','yangchu','galchi']){L['p_'+k]='jpg';L['pl_'+k]='jpg'}
  const V2={m_station:1,m_checkpoint:1,bg_checkpoint:1,g_galchi:1,icons_6:1,p_galchi:1,pl_galchi:1};for(const k in L){const src=`assets/${k}.${L[k]}`+(V2[k]?'?v=2':'');ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=src}})();

/* ---------- 소리 ---------- */
Object.assign(BGM_FILES,{journey:'bgm_journey',bandit:'bgm_bandit',dolmen:'bgm_dolmen',galchi:'bgm_galchi'});
Object.assign(SFXS,{rockfall:['rockfall'],ropesnap:['ropesnap'],horse:['horse'],janggu:['janggu'],ghostwail:['ghostwail'],river:['river'],whistle:['whistle'],
  smoke:['smoke'],cart:['cart'],gong:['gong'],axechop:['axechop'],waterfall:['waterfall']});
if(typeof SFX_GAIN!=='undefined')Object.assign(SFX_GAIN,{rockfall:.6,ropesnap:.7,horse:.55,janggu:.6,ghostwail:.5,river:.4,whistle:.55,smoke:.6,cart:.45,gong:.55,axechop:.8,waterfall:.4});

/* ---------- 병종 ---------- */
Object.assign(CLS,{
  b_thug:{name:'산적 칼잡이',hp:180,atk:15,def:4,rng:28,cd:.95,spd:66,kind:'melee'},
  b_spear:{name:'대나무창 산적',hp:175,atk:15,def:3,rng:42,cd:1.0,spd:64,kind:'melee'},
  b_archer:{name:'산적 궁수',hp:130,atk:15,def:2,rng:175,cd:1.6,spd:62,kind:'ranged',proj:'arrow'},
  b_rock:{name:'돌팔매 장사',hp:200,atk:17,def:4,rng:140,cd:2.1,spd:56,kind:'ranged',proj:'ball',splash:30},
  b_axe:{name:'도끼 장사',hp:320,atk:20,def:6,rng:32,cd:1.3,spd:54,kind:'melee'},
  b_hag:{name:'산적 약할멈',hp:130,atk:3,def:2,rng:130,cd:2.2,spd:56,kind:'healer',heal:30},
  b_net:{name:'그물 산적',hp:160,atk:9,def:3,rng:120,cd:2.2,spd:60,kind:'ranged',proj:'ball'},
  r_mask:{name:'탈춤꾼',hp:190,atk:14,def:4,rng:40,cd:1.0,spd:64,kind:'melee'},
  r_fan:{name:'줄타기 광대',hp:150,atk:13,def:3,rng:30,cd:.8,spd:74,kind:'melee'},
  r_drum:{name:'장구잡이',hp:170,atk:7,def:4,rng:24,cd:1.0,spd:58,kind:'melee',aura:true},
  r_juggle:{name:'공놀이 광대',hp:130,atk:12,def:2,rng:150,cd:1.5,spd:64,kind:'ranged',proj:'ball',splash:20},
  r_knife:{name:'칼 던지는 광대',hp:130,atk:14,def:2,rng:165,cd:1.4,spd:66,kind:'ranged',proj:'arrow'},
  r_strong:{name:'장사 광대',hp:300,atk:16,def:8,rng:32,cd:1.3,spd:54,kind:'melee'},
  r_gong:{name:'징 소리꾼',hp:130,atk:3,def:2,rng:130,cd:2.2,spd:58,kind:'healer',heal:30},
  g6_ghost:{name:'무덤 병사 원혼',hp:190,atk:15,def:4,rng:42,cd:1.0,spd:60,kind:'melee'},
  g6_wisp:{name:'도깨비불',hp:120,atk:14,def:1,rng:150,cd:1.6,spd:70,kind:'ranged',proj:'orb',splash:22},
  g6_golem:{name:'고인돌 돌거인',hp:360,atk:17,def:11,rng:32,cd:1.4,spd:46,kind:'melee'},
  g6_water:{name:'물귀신',hp:170,atk:15,def:3,rng:30,cd:1.0,spd:62,kind:'melee'},
  g6_mud:{name:'진흙 괴물',hp:220,atk:15,def:5,rng:140,cd:2.0,spd:50,kind:'ranged',proj:'ball',splash:28},
  g6_bear:{name:'흑요석 곰',hp:340,atk:21,def:7,rng:34,cd:1.2,spd:62,kind:'melee'},
  jin_t:{name:'유목민 진',hp:260,atk:18,def:4,rng:26,cd:.6,spd:92,kind:'melee'},
  dolgen:{name:'돌무덤 장군',hp:300,atk:22,def:8,rng:44,cd:1.1,spd:60,kind:'melee'},
  duchi:{name:'멧돼지 두치',hp:380,atk:24,def:9,rng:40,cd:1.3,spd:62,kind:'melee'},
  yangchu:{name:'그림자 혀 양추',hp:220,atk:19,def:4,rng:170,cd:1.2,spd:78,kind:'ranged',proj:'arrow'},
  galchi:{name:'산적왕 외눈 갈치',hp:320,atk:24,def:8,rng:36,cd:.75,spd:76,kind:'melee'},
});
ROW.bandit={b_thug:0,b_spear:1,b_archer:2,b_rock:3,b_axe:4,b_hag:5,b_net:6};
ROW.troupe={r_mask:0,r_fan:1,r_drum:2,r_juggle:3,r_knife:4,r_strong:5,r_gong:6};
ROW.mon6={g6_ghost:0,g6_wisp:1,g6_golem:2,g6_water:3,g6_mud:4,g6_bear:5};
Object.assign(UNIT_R,{b_axe:21,r_strong:21,g6_golem:23,g6_bear:23,g6_mud:20,g6_wisp:16});
Object.assign(CLS_INFO,{
  b_thug:{role:'근접',desc:'녹슨 칼을 휘두르는 산적.'},b_spear:{role:'근접',desc:'깎은 대나무창으로 찌르는 산적.'},b_archer:{role:'원거리',desc:'나무활을 쏘는 산적.'},
  b_rock:{role:'원거리',desc:'커다란 바위를 던져 넓게 부숴요.'},b_axe:{role:'근접',desc:'나무꾼 도끼를 휘두르는 힘센 산적.'},b_hag:{role:'치유',desc:'호리병 약으로 산적들을 치료해요.'},
  b_net:{role:'원거리',desc:'추 달린 그물을 던져 발을 묶어요.'},
  r_mask:{role:'근접',desc:'하회탈을 쓰고 긴 막대를 휘두르는 탈춤꾼.'},r_fan:{role:'근접',desc:'부채를 펴고 날렵하게 베는 줄타기 광대.'},r_drum:{role:'지원',desc:'장구 장단으로 곁의 아군 기운을 북돋워요.'},
  r_juggle:{role:'원거리',desc:'나무 공을 던지는 공놀이 광대.'},r_knife:{role:'원거리',desc:'작은 칼을 던지는 광대.'},r_strong:{role:'방어',desc:'수레 채를 휘두르는 장사.'},r_gong:{role:'치유',desc:'징 소리로 다친 이를 달래요.'},
  g6_ghost:{role:'근접',desc:'청동 창을 든 옛 무덤 병사의 원혼.'},g6_wisp:{role:'원거리',desc:'슬픈 얼굴의 푸른 도깨비불.'},g6_golem:{role:'방어',desc:'고인돌 덮개돌로 된 돌거인. 아주 단단해요.'},
  g6_water:{role:'근접',desc:'불어난 강에서 기어 나온 물귀신. 붙잡히면 느려져요.'},g6_mud:{role:'원거리',desc:'진흙덩이를 던지는 괴물. 맞으면 느려져요.'},g6_bear:{role:'근접',desc:'등에 흑요석이 돋은 곰.'},
});
const _makeUnitA6=makeUnit;makeUnit=function(o){const u=_makeUnitA6(o);const c=o.cls;
  if(!o.gen&&c){
    if(ROW.bandit[c]!==undefined){u.sheet='t_bandit';u.row=ROW.bandit[c];u.mon=false}
    else if(ROW.troupe[c]!==undefined){u.sheet='t_troupe';u.row=ROW.troupe[c];u.mon=false}
    else if(ROW.mon6[c]!==undefined){u.sheet='t_mon6';u.row=ROW.mon6[c];u.mon=true}}
  return u};

/* ---------- 새 동료: 진 (초원 유목민 · 쌍비수) ---------- */
GEN.jin={name:'진',title:'초원의 쌍비수',img:'g_jin',pt:'p_jin',hp:720,atk:22,def:6,rng:26,cd:.5,spd:94,kind:'melee',
  skill:'spin',skillName:'쌍비수 회오리',skillCd:18,_cdx:1,wtype:'dagger',atype:'leather',acc:96,eva:16,scale:1.26};
SKILL2.jin={k:'blink',name:'그림자 걸음',cd:10,desc:'멀리 있는 적 곁으로 파고들어 주위를 벰'};
GEN.jin.skill2='blink';GEN.jin.skill2Name='그림자 걸음';GEN.jin.skill2Cd=10;
NSK.jin=[{k:'jab',name:'비수 찌르기',ico:'slash',cd:4,desc:'가까운 적 하나를 빠르게 찌름'},
         {k:'petalc',name:'쌍비수 휘두르기',ico:'dance',cd:5,desc:'주변 적을 두 자루 비수로 벰'}];
PASSIVE.jin=[{name:'초원의 발',mods:{eva:2,spd:2},d:'말 등에서 자란 몸놀림'},
  {name:'도둑의 손',mods:{crit:2,goldBonus:3},d:'틈을 보면 놓치지 않는다'},
  {name:'빚은 갚는다',mods:{critDmg:6,killHeal:1},d:'은혜도 원수도 반드시 갚는 초원의 법'}];
SPEAK.jin=['진','p_jin'];
GEN_ULTS.jin=['dance','decoy','jin_true'];
TRUE_ULT.jin_true={name:'진·초원의 칼바람',cd:165,_cdx:1,parts:[['dance',4],['decoy',4]],desc:'분신을 남기고 적 사이를 칼바람처럼 누비며 연속으로 벰'};
ULT.jin_true={name:'진·초원의 칼바람',cd:165,_cdx:1};ULT_DESC.jin_true=TRUE_ULT.jin_true.desc;
if(XICON.dance!==undefined)XICON.jin_true=XICON.dance;else SICON.jin_true=SICON.dance;
const JN_BASE=[{name:'쌍비수',nodes:[TN('j1a','칼끝 갈기',{atkPct:3}),TN('j1b','급소 노리기',{crit:2}),TN('j1c','회오리 강화',{skillDmg:8}),TN('j1d','두 번 긋기',{aspd:3}),TN('j1e','칼바람',{critDmg:12,crit:2})]},
  {name:'초원의 바람',nodes:[TN('j2a','날랜 발',{eva:2}),TN('j2b','바람 타기',{spd:3}),TN('j2c','그림자 걸음 강화',{skill2Dmg:10}),TN('j2d','숨 고르기',{regen:.3}),TN('j2e','바람의 아이',{eva:3,aspd:3})]},
  {name:'도둑의 눈',nodes:[TN('j3a','틈 보기',{acc:2}),TN('j3b','약점 찌르기',{armorPen:3}),TN('j3c','재빠른 손',{goldBonus:4}),TN('j3d','초원의 피',{critDmg:8}),TN('j3e','빚 갚기',{execute:6,killHeal:1.5})]}];
TAL_EXTRA.jin=[[['칼 다루기',{atkPct:2}],['빠른 손목',{aspd:2}],['날 세우기',{crit:1}],['칼춤',{skillDmg:4}],['비수 폭풍','nova','dance',8,{r:95,d:50}]],
  [['가벼운 몸',{eva:1}],['초원 바람',{spd:2}],['몸 비틀기',{dmgRed:1}],['숨 돌리기',{regen:.2}],['연막 장막','barrier','decoy',15,{v:20,t:5,r:0,eva:20}]],
  [['눈썰미',{acc:2}],['소매치기',{goldBonus:2}],['틈 찌르기',{armorPen:2}],['끓는 피',{critDmg:4}],['비수 던지기','chain','foxnine',8,{n:4,d:32}]]];
(function(){const k='jin';TREES[k]=JN_BASE.map((br,b)=>{const o=br.nodes,E=TAL_EXTRA[k][b],p='j'+(b+1);const A=E[4];const aid=p+'act';
  TALENT_ACT[aid]={name:A[0],kind:A[1],ico:A[2],cd:A[3],P:A[4],gen:k,branch:b};
  const nodes=[TT(o[0].id,o[0].name,o[0].mods,0,5),TT(o[1].id,o[1].name,o[1].mods,0,5),TT(o[2].id,o[2].name,RK(o[2].mods,1.6),1,3),TT(p+'x',E[0][0],E[0][1],1,5),
    TT(o[3].id,o[3].name,RK(o[3].mods,1.6),2,3),TT(p+'y',E[1][0],RK(E[1][1],1.3),2,3,o[2].id),
    Object.assign(TT(aid,'◆ '+A[0],{},3,1),{act:aid,desc:'새 액티브 기술 — 일반스킬 칸(E·F)에 넣어 쓸 수 있어요'}),TT(p+'z',E[2][0],E[2][1],3,5),
    TT(p+'w',E[3][0],RK(E[3][1],1.4),4,3,aid),TT(o[4].id,'★ '+o[4].name,RK(o[4].mods,3),5,1,p+'w')];
  return{name:br.name,nodes}})})();
JOIN.jin={w:'w_dagger1',a:'a_leather1',troops:['cav','archer','sword']};
if(typeof GEN_GROW!=='undefined')GEN_GROW.jin='atk';
if(typeof GEN_BASE_ST!=='undefined')GEN_BASE_ST.jin={str:3,agi:5,vit:1,wis:0,spi:2,luk:3};

/* ---------- 대화 인물 ---------- */
Object.assign(SPEAK,{kkokdu:['광대패 우두머리 꼭두','p_kkokdu'],malttuk:['역참지기 말뚝이 영감','p_malttuk'],dolgen:['돌무덤 장군','p_dolgen'],
  duchi:['산적 부두목 멧돼지 두치','p_duchi'],yangchu:['한나라 첩자 양추','p_yangchu'],galchi:['산적왕 외눈 갈치','p_galchi'],
  hanguard:['상단 호위무사',null],bandit:['산적',null],clown:['광대',null],guard:['수비병',null],captain:['왕검성 수비대장',null],traveler:['나그네',null]});
['jin','kkokdu','malttuk','dolgen','duchi','yangchu','galchi'].forEach(k=>ST_KEYS.add(k));

/* ---------- 시작 위치 (1728×1152) ---------- */
const SP6=(x,y)=>[[x,y],[x+48,y-20],[x-48,y+20],[x+62,y+27],[x-14,y-48],[x+103,y],[x-82,y-27],[x+27,y+62],[x-55,y+68],[x+116,y+48]];
Object.assign(START,{passSW:SP6(200,980),gorgeW:SP6(200,470),stationW:SP6(330,640),dolmenS:SP6(420,940),fortS:SP6(866,990),
  floodNW:SP6(190,110),checkS:SP6(866,1060),kingS:SP6(866,800)});

/* ---------- 6막 전투 ---------- */
const M6=[2.05,2.1];
const JINA=(at,hp=3)=>({at,captain:{cls:'jin_t',name:'유목민 진',key:'jin',hp,atk:1.3,sheet:'g_jin',scale:1.26}});
Object.assign(BATTLES,{
 a6_1:{mul:M6,name:'고갯마루의 도망자',map:'m_pass',story:1,node:[1530,975],enemyLv:5,count:2,start:'passSW',bgm:'bandit',
  objective:'고갯마루를 막은 산적과 뒤쫓아 온 상단 호위무사를 모두 물리치세요',win:'allDead',
  groups:[{at:[790,560],aggro:280,units:['b_thug','b_thug','b_spear','b_archer']},{at:[430,560],aggro:240,units:['b_spear','b_net','b_archer']},
          {at:[1125,370],aggro:260,units:['b_axe','b_thug','b_rock']},{at:[1460,90],delay:18,units:['sword','sword','xbow']},
          {at:[1460,90],delay:40,units:['heavy','sword','xbow','xbow']}],
  barks:[{at:'start',who:'bandit',text:'고개를 넘으려면 통행세를 내라!'},{at:15,who:'sys',text:'고개 위에서 누군가 굴러 내려온다!',fn:()=>{joinAlly(JINA([980,420]));sfx('horse')}},
         {at:17,who:'jin',text:'비켜! …아니, 마침 잘됐다. 같이 싸워!'},{at:20,who:'hanguard',text:'도둑년을 잡아라! 같이 있는 놈들도 한패다!'}],
  pre:[['sys','옥저를 떠난 지 사흘. 굽이굽이 오르는 고갯길 위로 솔바람이 분다.','bg_pass'],
       ['leon','(물귀가 남긴 바닷길 지도… "아사달로 가는 배가 따로 있다". 왕께 직접 알려야 해.)','bg_pass'],
       ['yeonhwa','배를 기다리느니 뭍길이 빠르겠지요. 이 고개만 넘으면 왕검성까지 열흘 길이에요.','bg_pass'],
       ['hayun','…나무 위에 사람이 있어. 활을 들었어.','bg_pass'],
       ['bandit','멈춰라! 이 고개는 외눈 갈치 어르신 땅이다. 짐을 다 내려놓고 가!','bg_pass'],
       ['danhwa','외눈이든 두 눈이든, 길을 막으면 치우고 간다.','bg_pass'],
       ['sys','산적 — 칼잡이·창잡이는 앞에서, 궁수와 그물 산적은 뒤에서 쏴요. 그물에 맞으면 잠시 느려져요.']],
  post:[['sys','마지막 호위무사가 고개 너머로 달아났다. 쌍비수를 든 여인이 숨을 몰아쉬며 칼을 거둔다.','bg_pass'],
        ['jin','후… 고마워. 덕분에 목이 붙어 있네. 난 진. 북쪽 초원에서 왔어.','bg_pass'],
        ['sera','방금 저 사람들이 "도둑년"이라던데.','bg_pass'],
        ['jin','틀린 말은 아니지. 한나라 상단 짐마차를 털었거든. …근데 먼저 훔친 건 그쪽이야.','bg_pass'],
        ['@flash',1],
        ['sys','달 밝은 초원. 한나라 상단 야영지 울타리 안에 초원 말 수십 마리가 묶여 있다.','bg_hancaravan'],
        ['jin','(우리 부족 말이야. 겨울 먹이랑 바꾸자더니, 값도 안 치르고 몰고 가 버렸지.)','bg_hancaravan'],
        ['sys','찢어진 짐마차 덮개 안, 상자 틈으로 보랏빛이 새어 나온다.','bg_hancaravan'],
        ['@flash',0],
        ['jin','말은 하나도 못 찾았어. 대신 이상한 걸 봤지. 상자 안에 보랏빛으로 빛나는 검은 돌이 가득했어.','bg_pass'],
        ['yeonhwa','흑요석이에요. 상단 깃발은요? 혹시 검은 바탕에 붉은 테두리…','bg_pass'],
        ['jin','맞아. 「왕」 자가 쓰인 깃발. 알아?','bg_pass'],
        ['leon','…왕지. 강가에서 만난 그 상인이다.','bg_pass'],
        ['sys','그때 저 아래 골짜기에서 끊어진 밧줄이 휘청이는 소리가 들렸다. 다리가 무너져 있다.','bg_pass'],
        ['@aff',{hayun:1}]]},
 a6_2:{mul:M6,name:'무너진 다리',map:'m_gorge',story:1,node:[1440,790],enemyLv:5,count:2,start:'gorgeW',bgm:'bandit',after:'jin',survive:90,
  objective:'진이 다리 밧줄을 다시 잇는 동안(90초) 쫓아오는 적을 막으세요',win:'survive',
  allies:[{at:[300,520],captain:{cls:'jin_t',name:'유목민 진',key:'jinrope',hp:6,atk:.6,sheet:'g_jin',scale:1.1},units:[]}],
  groups:[{at:[1500,450],aggro:600,units:['b_thug','b_spear','b_archer']},{at:[140,330],delay:12,units:['sword','sword','xbow']},
          {at:[1600,400],delay:25,units:['b_axe','b_net','b_archer']},{at:[140,330],delay:40,units:['heavy','sword','xbow']},
          {at:[1500,450],delay:52,units:['b_thug','b_thug','b_rock','b_hag']},{at:[140,330],delay:65,units:['cav','cav','sword','xbow']},
          {at:[1600,400],delay:75,units:['b_axe','b_axe','b_spear','b_archer']}],
  barks:[{at:2,who:'jin',text:'밧줄 다루는 건 초원 사람이 최고지. 잠깐만 버텨!'},{at:13,who:'hayun',text:'뒤쪽 숲에서 호위무사들이 와!'},
         {at:30,who:'sys',text:'다리 수리 — 3분의 1'},{at:60,who:'sys',text:'다리 수리 — 3분의 2'},{at:80,who:'jin',text:'거의 다 됐어! 조금만 더!'}],
  pre:[['sys','깊은 골짜기. 출렁다리가 한가운데서 끊어져 물살 위로 판자 조각이 대롱거린다.','bg_gorge'],
       ['yul','이걸 어떻게 건너… 밑에 물 좀 봐, 떨어지면 끝이야.','bg_gorge'],
       ['jin','저쪽 기슭에 밧줄 감는 틀이 남아 있어. 내가 이을게. 대신 그동안 날 지켜 줘.','bg_gorge'],
       ['sera','우리가 왜? 넌 아까 처음 본 도둑이야.','bg_gorge'],
       ['jin','그럼 여기서 다 같이 호위무사들한테 잡히든가. 산적들도 다리 건너에서 기다리던데?','bg_gorge'],
       ['leon','…세라, 일단 건너는 게 먼저야. 다들 진을 둘러싸!','bg_gorge'],
       ['sys','버티기 — 90초 동안 버티면 이겨요. 진(밧줄 잇는 중)이 쓰러지면 실패예요. 적은 양쪽 기슭에서 와요.']],
  post:[['sys','마지막 밧줄이 팽팽하게 당겨졌다. 일행이 다리를 건너자마자 진이 단칼에 뒤쪽 밧줄을 끊었다.','bg_gorge'],
        ['jin','이러면 저놈들은 못 따라와. …자, 빚을 졌네.','bg_gorge'],
        ['jin','초원에선 목숨 빚은 목숨으로 갚아. 너희 가는 길에 따라갈게. 왕지란 놈 상단, 나도 찾아야 하거든.','bg_gorge'],
        ['wolha','어머, 곰 도련님 주변엔 칼 든 아가씨가 끝도 없이 모이네?','bg_gorge'],
        ['sera','…또 한 명. (한숨)','bg_gorge'],
        ['jin','걱정 마. 난 말밖에 관심 없어. …그래도 저 곰 부족 녀석, 활 솜씨는 볼만하겠던데?','bg_gorge'],
        ['@choice','a6_2c','주원은 진에게 뭐라고 할까?',[['환영해, 진. 같이 가자.',{aff:{jin:2}}],['도둑질은 이제 그만이야. 약속해.',{aff:{jin:1,sera:1}}]]],
        ['sys','진이 동료가 되었습니다! 초원의 기마병과 궁수가 함께해요.\n진은 쌍비수로 빠르게 베는 공격형 장수예요. 「그림자 걸음」으로 멀리 있는 적 곁으로 파고들어요.','bg_gorge']]},
 a6_3:{mul:M6,name:'역참 마을 습격',map:'m_station',story:1,node:[1012,675],enemyLv:5,count:2,start:'stationW',bgm:'bandit',
  objective:'역참 마을을 털러 온 산적들을 모두 물리치세요',win:'allDead',
  groups:[{at:[790,675],aggro:320,units:['b_thug','b_thug','b_spear','b_hag']},{at:[1070,730],aggro:260,units:['b_axe','b_archer','b_net']},
          {at:[520,520],aggro:240,units:['b_spear','b_spear','b_archer']},{at:[1560,690],delay:25,units:['b_axe','b_thug','b_rock','b_archer']},
          {at:[1480,720],delay:50,units:['b_thug','b_thug','b_axe','b_hag','b_net']}],
  barks:[{at:'start',who:'malttuk',text:'에구구, 말은 안 돼! 말은 가져가지 마!'},{at:26,who:'jin',text:'오른쪽 문으로 또 와! 말 훔치는 솜씨가 영 서툴러.'},{at:52,who:'leon',text:'마지막이다! 마구간을 지켜!'}],
  pre:[['sys','큰길가 역참 마을. 너른 마당과 마구간, 짐수레가 줄지어 선 쉼터다.','bg_station'],
       ['sys','그런데 마당 한가운데서 산적들이 짐을 뒤지고, 마구간 문을 부수고 있다.','bg_station'],
       ['malttuk','이보오, 젊은이들! 칼을 찼으면 좀 도와주시구려! 역참 말은 나랏말이라 잃으면 이 늙은이 목이 달아나!','bg_station'],
       ['jin','말 도둑이라… 같은 업계 사람으로서 참 꼴 보기 싫네.','bg_station'],
       ['danhwa','같은 업계라는 말은 하지 마라.','bg_station'],
       ['sys','마을 방어 — 산적 약할멈은 다친 산적을 치료해요. 먼저 쓰러뜨리세요.']],
  post:[['malttuk','허허허! 살았다, 살았어! 이 말뚝이 영감 평생 이렇게 시원한 구경은 처음이오.','bg_station'],
        ['malttuk','요즘 이 길이 다 산적 판이라오. 외눈 갈치라는 놈이 산적 떼를 모아 큰길을 꽉 틀어쥐었지.','bg_station'],
        ['leon','외눈 갈치… 고갯마루 산적들도 그 이름을 댔어요. 소굴이 어디죠?','bg_station'],
        ['malttuk','아무도 몰라. 다만 부두목 멧돼지 두치란 놈이 동쪽 언덕에 산채를 지어 놓고 있소.','bg_station'],
        ['malttuk','그리고 이상한 게… 갈치 놈 패거리는 장사꾼은 털면서 한나라 상단만은 안 건드린다오.','bg_station'],
        ['jin','…뻔하지. 돈 받았네.','bg_station'],
        ['malttuk','고맙소. 이거 받으시오. 나무 말 부적이오. 지니고 있으면 길이 빨라진다오.','bg_station'],
        ['sys','그때 마을 밖에서 장구 소리가 요란하게 들려왔다. 알록달록한 수레들이 줄지어 들어선다.','bg_station'],
        ['@aff',{danhwa:1}]]},
 a6_4:{mul:M6,name:'떠돌이 광대패 호위',map:'m_caravan',story:1,node:[810,585],enemyLv:5,count:2,start:'caravanCamp',bgm:'battle',
  objective:'꼭두와 광대패 수레를 길 끝 나무 문(오른쪽 위)까지 지켜 주세요',win:'escort',
  escort:{name:'꼭두와 광대패',hp:1800,sheet:'g_kkokdu',path:[[314,916],[547,766],[766,636],[889,547],[1066,437],[1230,335],[1367,253],[1483,164]]},
  allies:[{at:[420,840],units:['r_mask','r_fan','r_juggle','r_gong']},{at:[560,760],units:['r_strong','r_knife','r_drum']}],
  groups:[{at:[656,656],aggro:240,units:['b_thug','b_thug','b_net']},{at:[1039,519],aggro:240,units:['b_archer','b_archer','b_spear','b_thug']},
          {at:[1162,273],aggro:260,units:['b_axe','b_rock','b_spear','b_hag']},{at:[1613,109],delay:45,units:['b_thug','b_thug','b_axe','b_archer']},
          {at:[273,246],delay:65,units:['b_net','b_spear','b_thug','b_thug']}],
  barks:[{at:'start',who:'kkokdu',text:'자, 장구 쳐라! 산적 놈들 앞에서도 장단은 안 끊는 게 우리 광대패야!'},{at:30,who:'clown',text:'왼쪽 숲에서 화살이 날아와요!'},
         {at:66,who:'jin',text:'뒤에서도 와! 꼬리 잡힐라!'}],
  pre:[['sys','알록달록한 수레 다섯 대. 탈과 오색 천을 주렁주렁 매단 떠돌이 광대패다.','bg_troupe'],
       ['kkokdu','어머나, 칼 찬 손님들! 역참 영감님이 그러던데 산적을 혼쭐냈다며?','bg_troupe'],
       ['kkokdu','난 꼭두. 이 광대패 우두머리야. 우린 왕검성 제천 축제에 판 벌이러 가는 길이거든.','bg_troupe'],
       ['kkokdu','근데 이 앞 숲길이 산적 소굴이라… 우리 수레 좀 지켜 줄래? 공연 맨 앞자리 줄게!','bg_troupe'],
       ['yul','축제! 공연! 주원아, 가자! 무조건 가자!','bg_troupe'],
       ['seolhwa','…칼춤도 하는가. 보고 싶군.','bg_troupe'],
       ['sys','호위 전투 — 꼭두와 광대패가 쓰러지면 실패예요. 광대들도 함께 싸워요. 장구잡이 곁에 있으면 힘이 나요.']],
  post:[['sys','숲길을 빠져나와 고인돌 들판이 내려다보이는 언덕. 그날 밤, 광대패의 모닥불 곁.','bg_troupe'],
        ['kkokdu','자, 약속한 공연! 오늘은 특별히 「곰과 범의 탈춤」이야!','bg_troupe'],
        ['sys','징이 울리고 장구가 신명 나게 장단을 친다. 탈을 쓴 광대들이 모닥불 둘레를 돈다.','bg_troupe'],
        ['jin','…초원에서도 이렇게 춤췄어. 말 잔치 날에. 오랜만이네.','bg_troupe'],
        ['kkokdu','근데 너희, 내일 저 고인돌 들판 지나갈 거지? 조심해. 밤마다 무덤에서 뭔가 기어 나온대.','bg_troupe'],
        ['kkokdu','옛날 옛적 이 땅을 다스린 큰 장군 무덤이 있는데, 올봄부터 보랏빛 불이 새어 나온다나.','bg_troupe'],
        ['yeonhwa','보랏빛… 또 흑요석이에요.','bg_troupe'],
        ['kkokdu','이거 가져가. 우리 광대패 부채야. 펼치면 탈 셋이 웃지.','bg_troupe'],
        ['@aff',{yul:1,seolhwa:1}]]},
 a6_5:{mul:M6,name:'고인돌 들판의 원혼',map:'m_dolmen',tint:'night',story:1,node:[1330,530],enemyLv:5,count:2,start:'dolmenS',bgm:'dolmen',
  objective:'무덤에서 깨어난 돌무덤 장군을 쓰러뜨리세요',win:'boss',
  groups:[{at:[900,520],aggro:420,captain:{cls:'dolgen',name:'돌무덤 장군',hp:6,atk:1.3,sheet:'g_dolgen',pt:'p_dolgen',scale:1.35},units:['g6_ghost','g6_ghost','g6_wisp']},
          {at:[560,430],aggro:260,units:['g6_ghost','g6_wisp','g6_wisp']},{at:[1240,450],aggro:260,units:['g6_golem','g6_ghost','g6_wisp']},
          {at:[1180,700],delay:30,units:['g6_ghost','g6_ghost','g6_golem']},{at:[300,620],delay:60,units:['g6_wisp','g6_wisp','g6_ghost','g6_golem']}],
  barks:[{at:'start',who:'boss',text:'…누가… 내 잠을… 깨웠느냐…'},{at:'boss66',who:'boss',text:'일어나라, 나의 병사들아…'},{at:'boss33',who:'yeonhwa',text:'가슴의 흑요석이에요! 저게 장군을 묶고 있어요!'}],
  pre:[['sys','달밤의 고인돌 들판. 낮게 깔린 안개 사이로 푸른 도깨비불이 떠다닌다.','bg_dolmen'],
       ['yul','…저기, 저 큰 고인돌. 갈라진 틈에서 보랏빛이 새어 나와.','bg_dolmen'],
       ['hayun','짐승 발자국이 하나도 없어. 들짐승도 이 들판은 피하는 거야.','bg_dolmen'],
       ['sys','갈라진 고인돌이 쩍 벌어지며, 녹슨 청동 갑옷을 입은 거대한 그림자가 몸을 일으킨다.','bg_dolmen'],
       ['danhwa','옛 장군의 원혼이군. 칼끝이 아직 살아 있다.','bg_dolmen'],
       ['sys','중간 보스 — 돌무덤 장군은 청동 거울로 빛을 쏘아요. 체력이 줄면 무덤 병사를 깨우고, 가까이 있으면 냉기를 뿜어요.']],
  post:[['sys','장군의 몸이 안개처럼 흩어지기 시작했다. 가슴에 박혀 있던 흑요석 조각이 툭 떨어진다.','bg_dolmen'],
        ['dolgen','…아… 이제야… 숨이 쉬어지는구나…','bg_dolmen'],
        ['dolgen','젊은 곰의 아이야… 검은 돌을 무덤에 박은 자들은… 한나라 말을 쓰더구나…','bg_dolmen'],
        ['dolgen','그들은… 왕이 사는 성으로 간다 했다… 이 땅의 주인을… 지켜다오…','bg_dolmen'],
        ['sys','원혼이 달빛 속으로 사라졌다. 그 자리에 청동 검과 청동 거울이 남았다.','bg_dolmen'],
        ['yeonhwa','(거울을 들며) …정화됐어요. 이제 이 들판도 편히 잠들 거예요.','bg_dolmen'],
        ['jin','한나라 놈들이 무덤까지 파헤치고 다닌다고? 이 땅 사람들은 화도 안 나?','bg_dolmen'],
        ['leon','…나. 화나.','bg_dolmen'],
        ['@aff',{yeonhwa:1,danhwa:1}]]},
 a6_6:{mul:M6,name:'산적 두목의 요새',map:'m_banditfort',story:1,node:[1460,270],enemyLv:5,count:2,start:'fortS',bgm:'boss',
  objective:'산채를 지키는 부두목 멧돼지 두치를 쓰러뜨리세요',win:'boss',
  groups:[{at:[956,371],aggro:420,captain:{cls:'duchi',name:'멧돼지 두치',hp:6,atk:1.3,sheet:'g_duchi',pt:'p_duchi',scale:1.4,mh:'sweep'},units:['b_axe','b_hag','b_archer']},
          {at:[900,585],aggro:300,units:['b_thug','b_thug','b_spear','b_spear']},{at:[338,878],aggro:240,units:['b_archer','b_net','b_thug']},
          {at:[1406,878],aggro:240,units:['b_rock','b_spear','b_thug']},{at:[620,394],aggro:260,units:['b_axe','b_archer','b_hag']},
          {at:[1012,315],delay:45,units:['b_axe','b_axe','b_thug','b_rock']}],
  barks:[{at:'start',who:'boss',text:'으하하! 제 발로 산채에 들어오다니! 멧돼지 밥이 되고 싶으냐!'},{at:'boss66',who:'boss',text:'비켜라! 내가 직접 들이받는다!'},
         {at:'boss33',who:'boss',text:'얘들아! 다 나와라! 산채를 지켜!'}],
  pre:[['sys','동쪽 언덕 위, 뾰족한 통나무 목책이 둘러친 산채. 망루 위에서 산적들이 활을 겨눈다.','bg_banditfort'],
       ['jin','정문은 반쯤 부서져 있네. 저리로 밀고 들어가면 되겠어.','bg_banditfort'],
       ['hayun','망루의 궁수부터 떨어뜨릴게. 내가 쏘는 동안 문으로 달려!','bg_banditfort'],
       ['leon','두치만 잡으면 갈치 소굴도 알아낼 수 있어. 간다!','bg_banditfort'],
       ['sys','보스 — 두치는 체력이 줄면 붉은 선을 따라 돌진해요. 선 옆으로 비키세요. 마지막엔 산적들을 불러요.']],
  post:[['sys','두치가 가시 몽둥이를 떨어뜨리고 털썩 주저앉았다.','bg_banditfort'],
        ['duchi','크윽… 알았다, 알았어! 다 불지! 목숨만 살려 줘!','bg_banditfort'],
        ['duchi','갈치 형님 소굴은 서쪽 큰 폭포 뒤에 있어. 폭포 물줄기 뒤에 굴이 있지.','bg_banditfort'],
        ['jin','한나라 상단은 왜 안 털어? 돈 받았지?','bg_banditfort'],
        ['duchi','…한나라 사람이 와서 금을 한 짐 줬어. 장마가 끝날 때까지 왕검성 큰길을 막아 달라고. 이름이 양추라던가.','bg_banditfort'],
        ['duchi','그놈 지금 서쪽 갈대밭으로 갔어. 오늘 밤 갈치 형님한테 다음 돈을 전하러.','bg_banditfort'],
        ['seolhwa','갈대밭이면 아직 멀리 못 갔다. 쫓자.','bg_banditfort'],
        ['@aff',{hayun:1,jin:1}]]},
 a6_7:{mul:M6,name:'한나라 첩자 추격',map:'m_reeds',tint:'dusk',story:1,node:[1070,428],enemyLv:5,count:2,start:'reedsSW',bgm:'tense',timeLimit:150,
  objective:'연막을 터뜨리며 달아나는 첩자 양추를 150초 안에 붙잡으세요',win:'boss',
  groups:[{at:[1435,574],aggro:900,captain:{cls:'yangchu',name:'그림자 혀 양추',hp:5,atk:1.1,sheet:'g_yangchu',pt:'p_yangchu',scale:1.25},units:['sword','xbow']},
          {at:[848,629],aggro:300,units:['b_thug','b_spear','b_archer']},{at:[410,314],aggro:240,units:['b_net','b_archer','b_thug']},
          {at:[1203,314],delay:35,units:['sword','sword','xbow','xbow']}],
  barks:[{at:'start',who:'boss',text:'곰 부족 촌놈들이 여기까지? 잡을 수 있으면 잡아 보시지!'},{at:'boss66',who:'boss',text:'연막이다! 콜록… 내가 어디 있는지 맞혀 봐라!'},
         {at:'boss33',who:'jin',text:'저 비수에 독 발랐어! 맞지 마!'},{at:100,who:'sys',text:'해가 진다! 어두워지면 놓쳐요!'}],
  pre:[['sys','해 질 녘 갈대밭. 사람 키보다 높은 갈대가 금빛으로 흔들린다.','bg_reedchase'],
       ['hayun','발자국이 둘… 아니, 하나는 일부러 남긴 가짜야. 영리한 놈이다.','bg_reedchase'],
       ['jin','저기! 검은 사모 쓴 놈! 갈대 사이로 뛰어!','bg_reedchase'],
       ['yangchu','이런, 들켰나. 그럼 한번 놀아 볼까.','bg_reedchase'],
       ['sys','추격 — 양추는 연막을 터뜨려 멀리 달아나요. 해가 지기 전(150초)에 쓰러뜨리세요. 빠른 장수와 궁수·술사로 쫓으세요.']],
  post:[['sys','진이 몸을 날려 양추의 발목을 걷어찼다. 양추가 갈대밭에 고꾸라지고, 사모와 죽간이 흩어졌다.','bg_reedchase'],
        ['jin','잡았다! 초원 사람한테서 달아나 보겠다고?','bg_reedchase'],
        ['yangchu','…크큭. 늦었어. 갈치는 이미 금을 받았고, 장마가 끝나면 큰길은 막혀.','bg_reedchase'],
        ['yeonhwa','(죽간을 펼치며) "장마가 그치기 전에 곰 부족 무리가 성에 닿지 못하게 하라"… 우리를 노린 거예요.','bg_reedchase'],
        ['leon','누가 시켰어?','bg_reedchase'],
        ['yangchu','큭… 말하면 내가 죽지. 그분의 손은 성 안까지 닿으니까.','bg_reedchase'],
        ['sys','멀리 하늘에서 천둥이 울린다. 굵은 빗방울이 갈대 위로 떨어지기 시작했다.','bg_reedchase'],
        ['@aff',{jin:1,seolhwa:1}]]},
 a6_8:{mul:M6,name:'장마 속 강 건너기',map:'m_flood',story:1,node:[790,360],enemyLv:5,count:2,start:'floodNW',bgm:'tense',flood:1,
  objective:'불어난 강을 건너며 물귀신과 진흙 괴물을 모두 물리치세요 (물살에 떠밀려요)',win:'allDead',
  groups:[{at:[810,506],aggro:300,units:['g6_water','g6_water','g6_mud']},{at:[450,450],aggro:260,units:['g6_water','g6_water','g6_wisp']},
          {at:[790,790],aggro:260,units:['g6_mud','g6_water','g6_water']},{at:[1460,790],aggro:260,units:['g6_mud','g6_bear','b_archer']},
          {at:[1575,560],delay:40,units:['g6_bear','g6_water','g6_water','g6_mud']},{at:[1300,1050],delay:70,units:['g6_bear','g6_bear','b_thug','b_rock']}],
  barks:[{at:2,who:'danhwa',text:'물살이 세다! 징검돌을 밟아라!'},{at:20,who:'sys',text:'물에 들어가면 떠밀리고 느려져요!'},{at:42,who:'yul',text:'곰이다! 등에 까만 돌이 박힌 곰!'},{at:72,who:'leon',text:'건너편까지 조금만 더!'}],
  pre:[['sys','사흘째 비. 길가 오두막에 비를 피한 일행.','bg_rainhut'],
       ['yul','젖은 도롱이 냄새… 하랑 마을 장마철 생각나.','bg_rainhut'],
       ['jin','초원은 이렇게 비가 안 와. 비 오면 말들이 다 춤을 춰.','bg_rainhut'],
       ['sera','…아까 갈대밭에서 몸 날린 거, 고마웠어. 빠르더라.','bg_rainhut'],
       ['jin','어? 칼 든 아가씨가 칭찬을? 내일 해가 서쪽에서 뜨겠네.','bg_rainhut'],
       ['wolha','어머, 둘이 친해졌네. 곰 도련님은 질투 안 나?','bg_rainhut'],
       ['leon','…왜 내가?','bg_rainhut'],
       ['sys','비가 그칠 줄 모른다. 일행은 결국 불어난 여울을 건너기로 했다.','bg_flood'],
       ['hayun','물이 흙탕물이야. 밑이 안 보여… 뭔가 움직이고 있어.','bg_flood'],
       ['sys','물살 — 물에 들어가면 느려지고 아래쪽으로 떠밀려요. 징검돌과 모래톱으로 다니세요.']],
  post:[['sys','마지막 물귀신이 흙탕물 속으로 사라졌다. 일행은 진흙투성이가 되어 건너편 기슭에 닿았다.','bg_flood'],
        ['danhwa','다들 무사한가. …주원, 네 도롱이가 떠내려갔다.','bg_flood'],
        ['jin','자, 이거. 강가에서 주운 도롱이. 엮음새가 좋아. 비 맞아도 끄떡없을걸.','bg_flood'],
        ['sys','비가 잦아든다. 구름 사이로 저 멀리, 강가 언덕 위에 거대한 성벽이 보인다.','bg_flood'],
        ['yeonhwa','…왕검성이에요. 아사달.','bg_flood'],
        ['yul','우와… 하랑 마을이 백 개는 들어가겠다…','bg_flood'],
        ['@aff',{danhwa:1,yul:1}]]},
 a6_9:{mul:M6,name:'왕검성 외곽 검문',map:'m_checkpoint',story:1,node:[370,428],enemyLv:6,count:2,start:'checkS',bgm:'battle',
  objective:'검문소를 차지한 가짜 수비병과 산적을 모두 물리치세요',win:'allDead',
  groups:[{at:[900,540],aggro:300,units:['sword','sword','heavy','xbow']},{at:[560,675],aggro:260,units:['b_thug','b_spear','b_archer']},
          {at:[1180,675],aggro:260,units:['xbow','xbow','b_net']},{at:[730,506],aggro:240,units:['sword','b_axe','b_hag']},
          {at:[900,540],delay:40,units:['heavy','heavy','sword','xbow','cav']}],
  barks:[{at:'start',who:'guard',text:'수상한 놈들이다! 성에 못 들어간다!'},{at:22,who:'jin',text:'수비병 갑옷 밑에 산적 문신이 보여! 가짜야!'},{at:42,who:'sys',text:'성문 안쪽에서 무장한 자들이 더 몰려나온다!'}],
  pre:[['sys','왕검성 바깥 검문소. 돌 성벽과 나무 문루 앞에 수비병들이 길을 막고 서 있다.','bg_checkpoint'],
       ['guard','멈춰라! 장마철엔 성에 아무도 못 들인다. 왕명이다!','bg_checkpoint'],
       ['leon','하랑 곰 부족 고주원입니다. 왕께 알릴 급한 일이 있어요. 흑요석과 한나라 배에 대해—','bg_checkpoint'],
       ['guard','…곰 부족? 그 이름이면 들여보내지 말라는 명을 받았다. 잡아라!','bg_checkpoint'],
       ['danhwa','"명을 받았다"? 누구의 명이지?','bg_checkpoint'],
       ['sys','검문 — 수비병 옷을 입은 자들이 칼을 뽑는다. 뒤쪽 짐수레에서 산적들도 튀어나왔다!']],
  post:[['sys','가짜 수비병들이 모두 쓰러졌을 때, 성문 안쪽에서 진짜 수비대가 말을 달려 나왔다.','bg_checkpoint'],
        ['captain','멈춰라! …이게 무슨 일이냐. 이자들은 우리 수비병이 아니다!','bg_checkpoint'],
        ['captain','사흘 전 이 검문소 병사들이 행방불명됐다. 장마 탓인 줄 알았건만… 산적과 짜고 바꿔치기를 했구나.','bg_checkpoint'],
        ['captain','무례를 사과하오, 곰 부족의 젊은이들. 왕께 알릴 일이 있다면 내가 안내하리다.','bg_checkpoint'],
        ['leon','그 전에 한 놈이 남았어요. 큰길을 막은 산적왕, 외눈 갈치.','bg_checkpoint'],
        ['captain','…갈치. 서쪽 큰 폭포 뒤 굴에 숨어 있다지만 아무도 들어가 본 적이 없소.','bg_checkpoint'],
        ['jin','두치가 길을 불었어. 폭포 물줄기 뒤로 들어가면 돼.','bg_checkpoint'],
        ['@aff',{sera:1,danhwa:1}]]},
 a6_10:{mul:[1.6,1.65],name:'산적왕 외눈 갈치',map:'m_banditking',story:1,node:[450,700],enemyLv:6,count:2,start:'kingS',bgm:'galchi',
  objective:'폭포 뒤 소굴의 산적왕 외눈 갈치를 쓰러뜨리세요',win:'boss',
  groups:[{at:[866,428],aggro:520,captain:{cls:'galchi',name:'산적왕 외눈 갈치',hp:3.2,atk:1.1,sheet:'g_galchi',pt:'p_galchi',scale:1.35},units:['b_axe','b_thug','b_archer','b_hag']},
          {at:[170,394],aggro:260,units:['b_archer','b_archer','b_net']},{at:[1575,450],aggro:260,units:['b_rock','b_spear','b_thug']},
          {at:[112,620],delay:40,units:['b_thug','b_thug','b_axe']},{at:[1600,720],delay:80,units:['b_axe','b_spear','b_spear','b_hag']}],
  barks:[{at:'start',who:'boss',text:'폭포를 지나 여기까지 왔다고? 그 용기에 상을 주지 — 쌍칼로.'},{at:'boss66',who:'boss',text:'얘들아, 놀이 시간이다! 천장을 무너뜨려라!'},
         {at:'boss33',who:'boss',text:'후후… 이 외눈에 보이는 건 너희 목뿐이야.'},{at:'boss15',who:'jin',text:'연막 속에서 칼바람이 와! 한곳에 모이지 마!'}],
  pre:[['sys','큰 폭포의 물줄기 뒤. 횃불이 일렁이는 거대한 동굴 안에 훔친 보물 상자가 산처럼 쌓여 있다.','bg_banditking'],
       ['sys','곰 털과 통나무로 엮은 옥좌 위에서, 외눈의 사내가 고리 손잡이 칼 두 자루를 무릎에 걸치고 일어선다.','bg_banditking'],
       ['galchi','어서 와라, 곰 새끼들. 양추가 잡혔다고? 아깝군. 금은 이미 받았는데.','bg_banditking'],
       ['leon','누가 너한테 금을 줬지? 우리가 성에 못 가게 막으라고.','bg_banditking'],
       ['galchi','궁금하면 이겨 봐. 이긴 놈만 대답을 듣는 게 산적의 법이거든.','bg_banditking'],
       ['jin','빚 많이 졌다, 갈치. 네 부하들이 초원 길목에서 우리 말 떼를 넘겼지? 오늘 다 받아 간다.','bg_banditking'],
       ['sys','막 보스 — 갈치는 체력이 3줄이에요. 쌍칼 회오리로 주변을 베고, 2단계엔 천장 낙석과 부하 호출, 3단계엔 연막 속에서 뒷줄을 기습해요.']],
  post:[['@aff',{jin:2}],
        ['sys','갈치가 두 자루 칼을 떨어뜨리고 무릎을 꿇었다. 폭포 소리만이 동굴을 울린다.','bg_banditking'],
        ['galchi','…크큭. 제법이군. 좋아, 산적의 법대로 말해 주지.','bg_banditking'],
        ['galchi','저 옥좌 뒤 상자를 열어 봐. 금과 함께 온 죽간이 있다.','bg_banditking'],
        ['sys','상자 바닥에서 비단에 싸인 죽간이 나왔다. 붉은 인장이 선명하게 찍혀 있다.','bg_banditking'],
        ['yeonhwa','이 인장… 학이 소나무를 문 무늬. 왕검성 대신 가문의 인장이에요. 한음 대감 집안.','bg_banditking'],
        ['danhwa','성 안의 대신이 산적에게 금을 주고 우리 길을 막았다… 한나라 첩자와 손을 잡고.','bg_banditking'],
        ['leon','…양추가 말한 "그분의 손은 성 안까지 닿는다"는 게 이거였어.','bg_banditking'],
        ['jin','성 안에 뱀이 산다는 거네. 그래도 갈 거지, 곰 부족?','bg_banditking'],
        ['leon','간다. 왕께 직접 보여 드릴 거야. 이 죽간이랑, 바닷길 지도랑, 흑요석까지.','bg_banditking'],
        ['sys','며칠 뒤. 장마가 걷힌 아침, 왕검성 성문이 활짝 열리고 제천 축제를 알리는 북소리가 울려 퍼진다.','bg_checkpoint'],
        ['sys','6막 「아사달 가는 길」 완료!\n진이 동료가 되었고, 갈치의 쌍검(전설)와 외눈 가리개를 얻었어요.\n다음 이야기 7막 「아사달의 축제」는 제작 중이에요. 지금은 10막 「흑철의 그림자」로 이어져요. (지도 위 [막 선택])','bg_checkpoint']]},
 /* 6막 보조 전투 */
 s_a6_bandit:{mul:M6,name:'산적 잔당 소탕',map:'m_pass',side:1,unlock:'a6_3',node:[1190,960],enemyLv:5,count:2,start:'passSW',bgm:'bandit',
  objective:'고갯마루에 다시 모인 산적 잔당을 소탕하세요',win:'allDead',
  groups:[{at:[790,560],aggro:260,units:['b_thug','b_spear','b_archer']},{at:[1125,370],aggro:260,units:['b_axe','b_net','b_rock']},{at:[1460,90],delay:30,units:['b_thug','b_thug','b_hag','b_archer']}],
  pre:[['malttuk','고갯마루에 산적 잔당이 또 모였다오! 한 번만 더 혼내 주시구려!']],post:[['malttuk','허허, 이제 큰길이 훤하오! 이거 받으시오, 나무 말 부적이오.']]},
 s_a6_night:{mul:M6,name:'고인돌 들판 밤 순찰',map:'m_dolmen',tint:'night',side:1,unlock:'a6_5',node:[1520,470],enemyLv:5,count:2,start:'dolmenS',bgm:'dolmen',
  objective:'아직 들판을 떠도는 원혼과 도깨비불을 잠재우세요',win:'allDead',
  groups:[{at:[560,430],aggro:260,units:['g6_ghost','g6_ghost','g6_wisp']},{at:[1240,450],aggro:260,units:['g6_golem','g6_wisp','g6_wisp']},{at:[1180,700],delay:30,units:['g6_ghost','g6_golem','g6_bear']}],
  pre:[['kkokdu','순찰 가? 같이 가 줄까? …아니, 무서워서 그런 거 아니거든!']],post:[['kkokdu','휴, 오늘 밤은 조용하겠네. 다음 판엔 너희 이야기로 탈춤 만들어야지!']]},
});
for(const id of ['a6_1','a6_2','a6_3','a6_4','a6_5','a6_6','a6_7','a6_8','a6_9','a6_10','s_a6_bandit','s_a6_night'])BATTLES[id].id=id;

/* 5막 끝 안내 문구 */
(function(){const p=BATTLES.a5_10&&BATTLES.a5_10.post;if(p){const l=p[p.length-1];if(l&&/6막/.test(l[1]))l[1]='5막 「옥저의 바다」 완료!\n바다의 눈물 진주(전설)와 흑진주 비늘 갑옷을 얻었어요.\n다음은 6막 「아사달 가는 길」 — 물귀의 바닷길 지도를 들고 왕검성으로! (지도 위 [막 선택])'}})();

/* ---------- 6막 장(章) ---------- */
CHAPTERS.splice(5,0,{no:6,name:'아사달 가는 길',map:'map6',hub:[1690,1125],
  story:['a6_1','a6_2','a6_3','a6_4','a6_5','a6_6','a6_7','a6_8','a6_9','a6_10'],side:['s_a6_bandit','s_a6_night']});
ACT_BOSS.add('a6_10');
/* 레벨 템포(leveling.js): 1장 6막 = 진도 50~59 */
(function(){if(typeof lvAtIdx!=='function')return;const base=50;
  BATTLES.a6_1.enemyLv0=BATTLES.a6_1.enemyLv;
  ['a6_1','a6_2','a6_3','a6_4','a6_5','a6_6','a6_7','a6_8','a6_9','a6_10'].forEach((id,s)=>{BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+s))});
  ['s_a6_bandit','s_a6_night'].forEach(id=>BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+5)-1))})();

/* ---------- 6막 유니크·전설 (icons_6 4×2) ---------- */
(function(){const X=[['x6_galsword','weapon','dagger','갈치의 쌍검',{atkPct:10,crit:7,critDmg:12,aspd:5},'산적왕 외눈 갈치가 쓰던 고리 손잡이 쇠칼 한 쌍. 비늘 무늬 손잡이에 붉은 술이 달렸다.',5,[0,0]],
  ['x6_bronze','weapon','sword','돌무덤 장군의 청동검',{atkPct:8,armorPen:8,skillDmg:8},'옛 장군의 무덤에서 나온 비파형 청동검. 푸른 녹 아래 날이 아직 살아 있다.',4,[1,0]],
  ['x6_maskfan','weapon','fan','세 탈 부채',{skillDmg:14,cdr:4,crit:4},'꼭두 광대패의 부채. 펼치면 탈 셋이 웃는다.',4,[2,0]],
  ['x6_boarclub','weapon','polearm','멧돼지 가시 몽둥이',{atkPct:9,critDmg:12,hpPct:5},'두치의 가시 몽둥이. 멧돼지 엄니가 박혀 있다.',4,[3,0]],
  ['x6_raincoat','armor','leather','강가의 도롱이',{hpPct:9,eva:5,regen:.4},'장마 속 강가에서 주운 도롱이. 엮음새가 촘촘해 비도 칼도 미끄러진다.',4,[0,1]],
  ['r6_eyepatch','acc','amulet','외눈 가리개',{crit:6,critDmg:10,acc:8},'갈치의 가죽 눈가리개. 보랏빛 돌이 박혀 있지만 흑요석은 아니다.',5,[1,1]],
  ['r6_mirror','acc','amulet','청동 거울 노리개',{dmgRed:5,skillDmg:8,hpPct:5},'돌무덤 장군이 가슴에 달던 청동 거울. 맑게 닦자 달빛이 비친다.',4,[2,1]]];
  for(const [id,slot,type,name,mods,desc,grade,ic] of X){const B=itemBase(slot,type,6);const m={...mods};
    ITEMS[id]={name,slot,type,grade,price:0,mods:{...B.mods,...m},fixed:m,desc,special:true,ilvl:6,icon:['icons_6',ic[0],ic[1]]}}})();
CONS.horsecharm={name:'나무 말 부적',price:220,battle:true,desc:'아군 전체 이동속도 +30% (12초)'};
const _iconOfA6=iconOf;iconOf=function(id){if(id==='horsecharm')return['icons_6',3,1];return _iconOfA6(id)};
const _iconHTMLA6=iconHTML;iconHTML=function(id,sz=32){const ic=typeof id==='string'?iconOf(id):id;
  if(ic&&ic[0]==='icons_6')return`<i class="ico" style="width:${sz}px;height:${sz}px;image-rendering:auto;background-image:url(assets/icons_6.png?v=2);background-position:-${ic[1]*sz}px -${ic[2]*sz}px;background-size:${4*sz}px auto"></i>`;
  return _iconHTMLA6(id,sz)};
const _useConsA6=useCons;useCons=function(id){if(id!=='horsecharm')return _useConsA6(id);
  if(!W||W.over||(S.cons[id]||0)<=0||W.consCd>0)return false;const C=ctrlGen();if(!alive(C))return false;
  sfx('horse');W.fx.push({k:'ring',x:C.x,y:C.y-10,t:0,c:'#ffd27a',r:320});
  for(const a of W.units)if(!a.dead&&a.team===0)addBuff(a,'spd',30,12,'horsecharm');
  S.cons[id]--;W.consCd=1;saveGame();if(typeof updateHud==='function')updateHud();return true};
const A6_GIFT={a6_4:['x6_maskfan'],a6_5:['x6_bronze','r6_mirror'],a6_6:['x6_boarclub'],a6_8:['x6_raincoat'],a6_10:['x6_galsword','r6_eyepatch']};
const A6_CONS={a6_3:{horsecharm:2},s_a6_bandit:{horsecharm:1}};
const _battleRewardsA6=battleRewards;battleRewards=function(win){const id=W&&W.bid,first=id&&!isCleared(id);const rep=_battleRewardsA6(win);
  if(win&&first&&A6_GIFT[id]){A6_GIFT[id].forEach(it=>{grantItem(it);rep.drops.push('★ '+ITEMS[it].name)});saveGame()}
  if(win&&A6_CONS[id]&&(first||BATTLES[id].side)){for(const k in A6_CONS[id]){S.cons[k]=(S.cons[k]||0)+A6_CONS[id][k];rep.drops.push(`${CONS[k].name} ×${A6_CONS[id][k]}`)}saveGame()}return rep};

/* ---------- 보스 단계 패턴 ---------- */
Object.assign(BP,{
 a6_5:[{n:'청동 거울',t:'거울 빛을 쏘아요 — 빛나는 원에서 비키세요'},{n:'무덤의 부름',t:'12초마다 무덤 병사 둘을 깨워요 — 졸개 먼저',summon:{every:12,list:['g6_ghost','g6_wisp'],max:6}},
       {n:'원혼의 냉기',t:'9초마다 아군 둘에 원혼 표식 — 흩어지세요. 가까이 있으면 얼어요',mark:{every:9,n:2,r:95,mul:1.1},aura:{r:110,mul:.18,slow:25}}],
 a6_6:[{n:'가시 몽둥이',t:'몽둥이로 땅을 내려쳐요'},{n:'멧돼지 돌진',t:'7초마다 붉은 선을 따라 돌진 — 선 옆으로',charge:{every:7,mul:1.5}},
       {n:'산채의 함성',t:'세지지만 받는 피해 +25% · 10초마다 산적 둘 호출 — 몰아치세요',berserk:1,summon:{every:10,list:['b_thug','b_axe'],max:6}}],
 a6_7:[{n:'비수 던지기',t:'비수를 던지며 달아나요'},{n:'연막 함정',t:'8초마다 연막 3곳 — 원 안에서 피해를 입어요',zones:{every:8,n:3,r:80,mul:.9,col:'#c8c8c8',fx:['fx_f',1]}},
       {n:'독 비수',t:'9초마다 아군 둘에 독 표식 — 흩어지세요',mark:{every:9,n:2,r:90,mul:1.0}}],
 a6_10:[{n:'쌍칼 회오리',t:'쌍칼을 휘돌려 주변을 베요 — 회오리가 보이면 물러나세요'},{n:'산적의 소굴',t:'7초마다 천장 낙석 3곳 + 12초마다 부하 호출 — 원 밖으로, 졸개 먼저',zones:{every:7,n:3,r:85,mul:1.2,col:'#c8a060',fx:['fx_f',0]},summon:{every:12,list:['b_thug','b_axe'],max:6}},
       {n:'연막 속 칼바람',t:'9초마다 연막을 타고 뒷줄로 기습 + 광폭 — 뒷줄을 지키세요',blink:{every:9,mul:1.3},berserk:1}],
});
BOSS_UNIQ.dolgen={n:'청동 거울',d:'8초마다 먼 아군에게 거울 빛 — 빛나는 원에서 비키세요',g:'🪞'};
BOSS_UNIQ.duchi={n:'땅 내려찍기',d:'7초마다 몽둥이로 땅을 쳐서 주변을 느리게 해요',g:'🐗'};
BOSS_UNIQ.yangchu={n:'연막 도주',d:'가까이 오면 연막을 터뜨리고 멀리 달아나요 · 시간 안에 잡으세요',g:'💨'};
BOSS_UNIQ.galchi={n:'쌍칼 회오리',d:'7초마다 쌍칼을 휘돌려 주변을 크게 베요',g:'⚔'};

/* ---------- 전투 준비: 소리 · 장마 · 시간 제한 ---------- */
function nearW6(x,y){if(walkable(x,y))return[x,y];const [cx,cy]=nearestWalkCell(Math.floor(x/CELL),Math.floor(y/CELL));return[(cx+.5)*CELL,(cy+.5)*CELL]}
const _newBattleA6=newBattle;newBattle=function(id){_newBattleA6(id);const def=BATTLES[id];if(!W)return;
  W.flood=def.flood?{t:0}:null;
  if(def.flood){W.storm={rain:[],boltT:1e9,bolts:[],flash:0,rainT:0};for(let i=0;i<220;i++)W.storm.rain.push({x:Math.random()*W.w,y:Math.random()*W.h,v:520+Math.random()*260,l:10+Math.random()*12});setTimeout(()=>sfx('river'),600)}
  if(def.survive)W.survive={need:def.survive};
  if(def.timeLimit)W.timeLimit=def.timeLimit;
  if(id==='a6_5'||id==='s_a6_night')setTimeout(()=>sfx('ghostwail'),900);
  if(id==='a6_10')setTimeout(()=>sfx('waterfall'),700);
  if(id==='a6_4')setTimeout(()=>{sfx('janggu');setTimeout(()=>sfx('cart'),1500)},600);
  if(id==='a6_1'||id==='a6_3'||id==='a6_6'||id==='s_a6_bandit')setTimeout(()=>sfx('whistle'),900);
  if(id==='a6_2')setTimeout(()=>sfx('ropesnap'),700)};
/* 버티기 · 시간 제한 */
const _checkEndA6=checkEnd;checkEnd=function(){if(!W||W.over)return _checkEndA6();
  if(W.survive){if(W.gens.every(g=>g.dead)){endBattle(false);return}
    const R=W.units.find(u=>u.npcGen==='jinrope');if(R&&R.dead){pushText(R.x,R.y-60,'진이 쓰러졌다!','#ff6060',1);endBattle(false);return}
    if(W.time>=W.survive.need){W.units.forEach(u=>{if(u.team===1&&!u.dead){u.dead=true;u.deadT=0}});sfx('ropesnap');endBattle(true)}return}
  if(W.timeLimit&&W.time>=W.timeLimit&&!(W.boss&&W.boss.dead)){pushText(ctrlGen().x,ctrlGen().y-90,'놓쳤다…!','#ff6060',1);endBattle(false);return}
  return _checkEndA6()};

/* ---------- 보스 기술 · 진(NPC) · 물살 ---------- */
const _updateA6=update;update=function(dt){_updateA6(dt);if(!W||W.over)return;
  /* 다리 수리 진: 움직이지 않음 */
  for(const u of W.units){if(u.npcGen==='jinrope'&&!u.dead){if(!u._home){u._home=[u.x,u.y]}u.x=u._home[0];u.y=u._home[1];u.moving=false;u.atkAnim=(W.time%1)<.3?.2:0}}
  /* 남은 시간 표시 */
  if(W.survive||W.timeLimit){const left=Math.ceil((W.survive?W.survive.need:W.timeLimit)-W.time);if(left!==W._lastLeft&&left>=0&&left%10===0){W._lastLeft=left;
      const C=ctrlGen();if(C)pushText(C.x,C.y-100,W.survive?`${W.def.surviveTxt||'다리 수리까지'} ${left}초`:`해 지기까지 ${left}초`,'#ffe08a',1)}}
  /* 물살: 물에 선 유닛을 아래쪽으로 밀어냄 */
  if(W.flood){W.flood.t+=dt;if(Math.floor(W.flood.t/5)!==Math.floor((W.flood.t-dt)/5))sfx('river');
    for(const u of W.units){if(u.dead||u.boss||u.cls==='g6_water')continue;if(!slowAt(u.x,u.y))continue;
      const nx=u.x+22*dt,ny=u.y+30*dt;if(walkable(nx,ny)||slowAt(nx,ny)){u.x=nx;u.y=ny}}
    W.flood.waveT=(W.flood.waveT==null?8:W.flood.waveT)-dt;if(W.flood.waveT<=0){W.flood.waveT=9;const pool=W.units.filter(u=>!u.dead&&u.team===0&&slowAt(u.x,u.y));
      if(pool.length){const t=pool[Math.floor(Math.random()*pool.length)];spFx('fx_f',3,t.x,t.y-20,200,.9,{a:.95});sfx('river');
        W.delayed.push({t:.4,f:()=>{for(const a of W.units)if(!a.dead&&a.team===0&&Math.hypot(a.x-t.x,a.y-t.y)<100){damage(null,a,a.maxhp*.06,{noBurn:true});addBuff(a,'spd',-40,2,'flood')}}})}}}
  for(const u of W.units){if(u.dead)continue;
    /* 함께 싸우는 진 */
    if(u.team===0&&u.npcGen==='jin'){u.dashT=(u.dashT==null?5:u.dashT)-dt;if(u.dashT<=0){const tg=W.units.filter(e=>!e.dead&&e.team===1&&dist(e,u)<360&&dist(e,u)>60);
      if(tg.length){u.dashT=7;u.skillAnim=.6;const t=tg[Math.floor(Math.random()*tg.length)];spFx('fx_f',4,u.x,u.y-20,110,.4,{a:.8});
        const [x,y]=nearW6(t.x-20,t.y+10);u.x=x;u.y=y;sfx('hit3');damage(u,t,atkOf(u)*1.8,{skill:true});spFx('fx_f',4,t.x,t.y-20,130,.5,{a:.9})}else u.dashT=1}}
    if(u.team!==1||!u.boss)continue;
    if(u.cls==='dolgen'){u.mirT=(u.mirT==null?5:u.mirT)-dt;if(u.mirT<=0){const tg=W.units.filter(a=>!a.dead&&a.team===0&&dist(a,u)<460);
      if(tg.length){u.mirT=8;u.skillAnim=.7;const t=tg.sort((a,b)=>dist(b,u)-dist(a,u))[0];const tx=t.x,ty=t.y;
        W.fx.push({k:'ring',x:tx,y:ty-6,t:0,c:'#c890ff',r:90});pushText(u.x,u.y-110,'거울 빛','#c890ff',0);
        W.delayed.push({t:.9,f:()=>{if(!W||W.over)return;spFx('fx_f',5,tx,ty-30,190,.7,{a:1});sfx('dark');
          for(const a of W.units)if(!a.dead&&a.team===0&&Math.hypot(a.x-tx,a.y-ty)<90)damage(u,a,atkOf(u)*1.4,{skill:true})}})}else u.mirT=1}}
    if(u.cls==='duchi'){u.slamT=(u.slamT==null?6:u.slamT)-dt;if(u.slamT<=0&&W.units.some(a=>!a.dead&&a.team===0&&dist(a,u)<170)){u.slamT=7;u.skillAnim=.8;sfx('axechop');W.shake=.5;
      spFx('fx_f',0,u.x,u.y-20,260,.8,{a:.9});for(const a of W.units)if(!a.dead&&a.team===0&&dist(a,u)<150+(a.r||12)){damage(u,a,atkOf(u)*1.2,{skill:true});addBuff(a,'spd',-35,2,'slam')}}}
    if(u.cls==='yangchu'){u.fleeT=(u.fleeT==null?3:u.fleeT)-dt;const near=W.units.some(a=>!a.dead&&a.team===0&&dist(a,u)<170);
      if(u.fleeT<=0&&near){u.fleeT=bpPhase(u)>=2?6:8;sfx('smoke');spFx('fx_f',1,u.x,u.y-20,200,.9,{a:.95});
        const al=W.units.filter(a=>!a.dead&&a.team===0);let best=null,bd=-1;
        for(let i=0;i<14;i++){const a=Math.random()*6.28,r=300+Math.random()*200;const [x,y]=nearW6(u.x+Math.cos(a)*r,u.y+Math.sin(a)*r*.75);
          if(x<60||y<60||x>W.w-60||y>W.h-60)continue;const d=Math.min(...al.map(b=>Math.hypot(b.x-x,b.y-y)));if(d>bd){bd=d;best=[x,y]}}
        if(best){u.x=best[0];u.y=best[1];u.held=false;u.path=null;spFx('fx_f',1,u.x,u.y-20,160,.8,{a:.9});pushText(u.x,u.y-90,'연막!','#d0d0d0',0)}}}
    if(u.cls==='galchi'){u.whirlT=(u.whirlT==null?6:u.whirlT)-dt;if(u.whirlT<=0&&W.units.some(a=>!a.dead&&a.team===0&&dist(a,u)<180)){u.whirlT=7*(u.phase===3?.8:1);u.skillAnim=.8;
      W.fx.push({k:'ring',x:u.x,y:u.y-6,t:0,c:'#e0e8ff',r:150});pushText(u.x,u.y-120,'쌍칼 회오리','#e0e8ff',0);
      W.delayed.push({t:.7,f:()=>{if(!W||W.over||u.dead)return;sfx('hit5');spFx('fx_f',4,u.x,u.y-30,300,.7,{a:1});
        for(const a of W.units)if(!a.dead&&a.team===0&&dist(a,u)<150+(a.r||12))damage(u,a,atkOf(u)*1.5,{skill:true})}})}}}};

const _killA6=kill;kill=function(u,src){const r=_killA6(u,src);
  if(u.cls&&u.cls.slice(0,3)==='g6_')sfx('ghostwail');else if(u.cls==='galchi'||u.cls==='duchi')sfx('gong');return r};
const _damageA6=damage;damage=function(src,t,amt,opt){const r=_damageA6(src,t,amt,opt);
  if(src&&t&&!t.dead&&!(opt&&opt.skill)){
    if(src.cls==='b_net')addBuff(t,'spd',-45,1.6,'net');
    else if(src.cls==='g6_water'||src.cls==='g6_mud')addBuff(t,'spd',-30,1.4,'mud');}return r};

/* ---------- 지도: 6막 음악 ---------- */
const _showMapA6=showMap;showMap=function(...a){const r=_showMapA6(...a);try{const ch=CHAPTERS[typeof withTierView==='function'?withTierView(()=>curChapter()):curChapter()];
  if(ch&&ch.no===6&&scene!=='battle'&&BGM_FILES.journey)music('journey')}catch(e){}return r};

/* 진 특성 아이콘(icons_t 31~33줄) */
if(typeof TICON_ORD!=='undefined'&&!TICON_ORD.includes('jin')){TICON_ORD.push('jin');for(const aid in TALENT_ACT){const T=TALENT_ACT[aid];if(T.gen==='jin')T.ico=`t:jin:${T.branch}:6`}}
/* 진 전용 아이콘: 함께 쓰는 기술(뇌광 검무·환영 분신 등) 대신 진 아이콘을 보이게 하려고 궁극기 키를 따로 둠 */
(function(){const JA={jdance:'dance',jdecoy:'decoy'};
  for(const k in JA){ULT[k]=Object.assign({},ULT[JA[k]],{_cdx:1});ULT_DESC[k]=ULT_DESC[JA[k]];if(ULT_SFX[JA[k]])ULT_SFX[k]=ULT_SFX[JA[k]]}
  GEN_ULTS.jin=['jdance','jdecoy','jin_true'];
  NSK.jin[0].ico='t:jin:2:1';NSK.jin[1].ico='t:jin:0:5';
  const JICO={jdance:'t:jin:0:6',jdecoy:'t:jin:1:6',jin_true:'t:jin:0:9'};
  const _skillIconJ=skillIcon;skillIcon=function(k,sz=32){return _skillIconJ(JICO[k]||k,sz)};
  const _actIconJ=actIcon;actIcon=function(key,id,sz){if(key==='jin'){if(id==='s1')return _skillIconJ('t:jin:0:2',sz);if(id==='s2')return _skillIconJ('t:jin:1:2',sz)}return _actIconJ(key,id,sz)};
  const _pIconJ=pIconHTML;pIconHTML=function(k,i,sz){if(k==='jin')return _skillIconJ(['t:jin:1:0','t:jin:2:2','t:jin:2:9'][i],sz).replace('border-radius:3px','border-radius:50%');return _pIconJ(k,i,sz)};
  function fixJ(){const g=S&&S.gens&&S.gens.jin;if(g&&(g.ult==='dance'||g.ult==='decoy'))g.ult='j'+g.ult}
  const _useUltJ=useUlt;useUlt=function(u){if(u&&u.gen==='jin'&&!u._forceUlt){fixJ();const k=genUlt(u);if(JA[k]){if(u.ultT>0||u.dead||!W||W.over)return false;
      const rk=ultRank('jin',k);if(rk<=0)return false;u._forceUlt=JA[k];FORCE_RANK=rk;let r;try{r=_useUltJ(u)}finally{u._forceUlt=null;FORCE_RANK=0}
      return r}}return _useUltJ(u)};
  const _renderCastleJ=renderCastle;renderCastle=function(...a){try{fixJ()}catch(e){}return _renderCastleJ(...a)}})();
