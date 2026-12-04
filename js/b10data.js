"use strict";
/* =====================================================================
   2장 10막 「왕검성 함락」 (b10) — 2장의 끝
   왕검성 구원 출정 · 성 밖 들판 · 한나라 공성기 · 성문 앞 혈전 · 무너지는 성벽 · 피란민 탈출로(초아)
   · 왕지의 정체 · 철수 엄호(가면 검객이 퇴로를 열어 줌) · 마지막 다리 · ★장군 양진(패배 이벤트 — 100초 버티고 후퇴)
   다시 쓰는 그림: m_pass · m_sewer · m_hanumvault · m_nightroad · m_bridge9, g_choa · g_dallae_mask · g_wangji, t_rguard
   ===================================================================== */
(function(){const L={map_b10:'jpg',m_wgfield:'jpg',m_wggate:'jpg',m_wgbreach:'jpg',m_daedong:'jpg',
  bg_wgmarch:'jpg',bg_wgsiege:'jpg',bg_wgfall:'jpg',bg_wangjialtar:'jpg',bg_daedongnight:'jpg',
  g_yangjin:'png',t_hanarmy:'png',fx_v:'jpg',icons_b10:'png'};
  for(const k in L){const src=`assets/${k}.${L[k]}`;ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=src}})();

/* ---------- 소리 ---------- */
Object.assign(BGM_FILES,{wgmarch:'bgm_b10#3,100.802',siege:'bgm_b10#103.802,207.665',wgfall:'bgm_b10#210.665,310.024',yangjinbgm:'bgm_b10#313.024,409.967'});
Object.assign(SFXS,{wgcatapult:['wgcatapult'],wallcrumble:['wallcrumble'],wgram:['wgram'],alarmgong:['alarmgong'],cityfire:['cityfire'],bridgecollapse:['bridgecollapse'],wghorn:['wghorn'],crowdflee:['crowdflee']});
if(typeof SFX_GAIN!=='undefined')Object.assign(SFX_GAIN,{wgcatapult:.5,wallcrumble:.55,wgram:.55,alarmgong:.45,cityfire:.4,bridgecollapse:.55,wghorn:.5,crowdflee:.35});

/* ---------- 병종 ---------- */
Object.assign(CLS,{
  /* 한나라 대군 · 공성기 (t_hanarmy) */
  ha_ram:{once:1,name:'공성 충차',hp:700,atk:30,def:18,rng:52,cd:2.2,spd:34,kind:'melee'},
  ha_cata:{once:1,name:'투석기',hp:470,atk:21,def:9,rng:330,cd:3.6,spd:28,kind:'ranged',proj:'ball',splash:50},
  ha_tower:{once:1,name:'공성탑',hp:720,atk:17,def:14,rng:230,cd:1.4,spd:30,kind:'ranged',proj:'arrow'},
  ha_ladder:{name:'사다리조',hp:380,atk:24,def:6,rng:40,cd:1.0,spd:78,kind:'melee'},
  ha_halberd:{name:'한나라 정예 극병',hp:420,atk:27,def:12,rng:66,cd:1.15,spd:72,kind:'melee'},
  ha_cav:{name:'한나라 철기병',hp:430,atk:27,def:12,rng:60,cd:1.1,spd:124,kind:'melee'},
  ha_drum:{name:'한나라 북잡이',hp:380,atk:6,def:6,rng:170,cd:2.2,spd:56,kind:'healer',heal:48},
  /* 이름 있는 이들 */
  yangjin:{name:'한나라 대장군 양진',hp:560,atk:40,def:16,rng:70,cd:.85,spd:90,kind:'melee'},
  wangji10:{name:'흑요석 사교의 배후 왕지',hp:420,atk:30,def:9,rng:200,cd:1.6,spd:70,kind:'ranged',proj:'orb',splash:40},
  mask10:{name:'가면 검객',hp:460,atk:36,def:11,rng:52,cd:.7,spd:108,kind:'melee'},
  choa_npc:{name:'의원 초아',hp:380,atk:8,def:6,rng:190,cd:1.8,spd:80,kind:'healer',heal:70},
  cult10:{name:'흑요석 사교도',hp:260,atk:23,def:4,rng:190,cd:1.8,spd:66,kind:'ranged',proj:'orb',splash:32},
});
ROW.hanarmy={ha_ram:0,ha_cata:1,ha_tower:2,ha_ladder:3,ha_halberd:4,ha_cav:5,ha_drum:6};
const SIEGE10=new Set(['ha_ram','ha_cata','ha_tower']);
Object.assign(UNIT_R,{ha_ram:30,ha_cata:30,ha_tower:32,ha_cav:24,yangjin:26,mask10:21,wangji10:22,choa_npc:20});
Object.assign(CLS_INFO,{
  ha_ram:{role:'공성',desc:'지붕 덮인 충차. 아주 질기고 느려요. 성문을 부숴요.'},ha_cata:{role:'공성',desc:'불붙은 돌을 멀리 던져 넓게 때려요. 가까이 붙으면 약해요.'},
  ha_tower:{role:'공성',desc:'바퀴 달린 공성탑. 위에서 활을 쏴요.'},ha_ladder:{role:'근접',desc:'긴 사다리를 메고 성벽으로 달려들어요.'},
  ha_halberd:{role:'근접',desc:'금테 두른 흑철 찰갑의 정예 극병.'},ha_cav:{role:'기병',desc:'말까지 갑옷을 입힌 철기병. 돌격이 아파요.'},ha_drum:{role:'치유',desc:'전고를 울려 병사들을 일으켜요 — 먼저 노리세요.'},
  yangjin:{role:'보스',desc:'한나라 침공군의 총대장. 지금은 이길 수 없는 상대예요.'},wangji10:{role:'보스',desc:'한나라 상인의 얼굴 뒤에 숨은 흑요석 사교의 배후.'},
  mask10:{role:'근접',desc:'양진 밑의 가면 검객. 칼이 몹시 빨라요.'},cult10:{role:'원거리',desc:'흑요석 구슬을 던지는 사교도.'},
});
const _makeUnitB10=makeUnit;makeUnit=function(o){const u=_makeUnitB10(o);const c=o.cls;
  if(!o.gen&&c&&ROW.hanarmy[c]!==undefined){u.sheet='t_hanarmy';u.row=ROW.hanarmy[c];u.mon=false;if(SIEGE10.has(c))u.scale=1.55;else if(c==='ha_cav')u.scale=1.12}
  else if(!o.gen&&c==='cult10'){u.sheet='t_redclaw';u.row=4;u.mon=false}
  return u};

/* ---------- 대화 인물 ---------- */
Object.assign(SPEAK,{wgguard:['왕검성 수비병',null],hansoldier:['한나라 병사',null],refugee10:['피란민',null],cultist10:['흑요석 사교도',null]});

/* ---------- 시작 위치 ---------- */
const SPB10=(x,y)=>[[x,y],[x+48,y-20],[x-48,y+20],[x+62,y+27],[x-14,y-48],[x+103,y],[x-82,y-27],[x+27,y+62],[x-55,y+68],[x+116,y+48]];
Object.assign(START,{fieldB10:SPB10(861,1040),gateB10:SPB10(861,1000),breachB10:SPB10(861,1030),daedongB10:SPB10(957,860)});
const MB10=[3.05,3.1];const AGE10={age:'prime'};
const MUJIN10=(at)=>({at,captain:{cls:'oldguard',name:'옛 근위장 무진',key:'mujin',hp:9,atk:1.05,scale:1.3},units:['rg_spear','rg_spear','rg_archer'],_k:'mujin'});

/* ---------- 10막 전투 ---------- */
Object.assign(BATTLES,{
 b10_1:{...AGE10,mul:MB10,name:'왕검성 구원 출정',map:'m_pass',story:1,node:[342,984],enemyLv:25,count:2,start:'passSW',bgm:'wgmarch',extraGroups:[],
  objective:'왕검성으로 가는 고갯길에 매복한 한나라 선봉대를 물리치세요',win:'allDead',
  groups:[{at:[790,560],aggro:9999,units:['hy_shield','hy_shield','hy_xbow']},{at:[1125,370],aggro:9999,units:['hy_harcher','hy_harcher','ha_halberd']},
          {at:[430,560],delay:16,units:['ha_cav','ha_cav','hy_lancer']},{at:[1460,90],delay:30,units:['ha_halberd','hy_xbow','ha_drum']},
          {at:[1125,370],delay:44,captain:{cls:'ha_halberd',name:'한나라 선봉장 쇠이빨',hp:3.4,atk:1.2,scale:1.3},units:['ha_cav','ha_halberd','hy_xbow']}],
  barks:[{at:'start',who:'hanui',text:'역시. 이 고갯길은 매복하기 딱 좋거든. 좌우 바위 뒤!'},{at:16,who:'kasha',text:'한나라 철기병이다! 말까지 갑옷을 입혔어. 옆을 내주지 마!'},
         {at:30,who:'gangho',text:'북잡이부터 쳐라! 저 북이 울리는 동안 놈들이 계속 일어난다!'},{at:44,who:'hansoldier',text:'선봉장님이시다! 고갯길을 막아라!'}],
  pre:[['sys','연합의 깃발이 선 지 한 달. 남쪽에서 연기가 올랐다. 한나라 장군 양진이 대군을 이끌고 왕검성을 에워쌌다는 소식이었다.','bg_wgmarch'],
       ['@sfx','wghorn'],
       ['mujin','성 안에서 버티는 수비대는 고작 삼천. 양진의 군사는 그 열 배라 합니다. 게다가 성 안에는… 한음이 있습니다.','bg_wgmarch'],
       ['elia','(왕의 검을 쥐며) 왕검성은 아버지가 지키던 성이에요. 백성들이 아직 그 안에 있어요.','bg_wgmarch'],
       ['hyeopbo','지금 가면 이길 수 없을지도 모릅니다. 하지만 가지 않으면, 연합은 왕검성을 버린 깃발이 됩니다.','bg_wgmarch'],
       ['leon','간다. 이길 수 없다면, 한 사람이라도 더 데리고 나온다.','bg_wgmarch'],
       ['hanui','(앞장서며) 고갯길이 제일 빨라. 대신 냄새가 나. 매복 냄새.']],
  post:[['sys','선봉장이 쓰러지고 고갯길이 열렸다. 고개 너머로 왕검성이 보였다. 성은 끝없는 붉은 깃발의 바다에 둘러싸여 있었다.','bg_wgsiege'],
        ['@sfx','wgcatapult'],
        ['oi','(입을 벌리며) …저게 다 한나라 군사라고? 부여 왕궁 사냥 대회 사람보다 많다.','bg_wgsiege'],
        ['kasha','(얼굴이 굳으며) 양진 장군의 군기다. 내가 한나라에 있을 때도 저 깃발 앞에선 다들 숨을 죽였어.','bg_wgsiege'],
        ['@aff',{hanui:1,kasha:1,gangho:1}]]},
 b10_2:{...AGE10,mul:MB10,name:'성 밖 들판',map:'m_wgfield',story:1,node:[410,615],enemyLv:25,count:2,start:'fieldB10',bgm:'siege',extraGroups:[],
  objective:'왕검성을 둘러싼 한나라 포위진을 뚫으세요 — 성문까지 길을 열어요',win:'allDead',
  groups:[{at:[560,450],aggro:9999,units:['hy_shield','hy_shield','ha_halberd']},{at:[1160,450],aggro:9999,units:['hy_xbow','hy_xbow','ha_drum']},
          {at:[300,700],delay:16,units:['ha_cav','ha_cav','hy_lancer']},{at:[1400,700],delay:30,units:['ha_halberd','hy_firearch','hy_firearch']},
          {at:[860,450],delay:44,captain:{cls:'hy_guard',name:'포위진 대장 구리방패',hp:3.4,atk:1.2,scale:1.3},units:['hy_shield','ha_halberd','ha_drum']}],
  barks:[{at:'start',who:'hansoldier',text:'성 밖에서 쳐들어오는 놈들이 있다! 포위진을 돌려라!'},{at:16,who:'danhwa',text:'(극을 앞세우며) 기병은 내가 받는다. 뒤에서 쳐!'},
         {at:30,who:'wgguard',text:'(성벽 위에서) 연합군이다! 아라 공주님의 깃발이야!'},{at:44,who:'hansoldier',text:'구리방패 님의 방패진이다! 한 걸음도 물러서지 마라!'}],
  pre:[['sys','왕검성 남문 앞 들판. 녹은 눈과 진흙 위로 한나라의 해자와 목책이 겹겹이 놓여 있었다.','bg_wgsiege'],
       ['gangho','(도끼를 어깨에 메며) 들판 싸움이라. 범 부족은 이런 데서 더 잘 싸운다.','bg_wgsiege'],
       ['yeonhwa','성벽 위에서 누가 손을 흔들어요! 수비대가 아직 살아 있어요!','bg_wgsiege'],
       ['leon','포위진을 뚫고 성문까지 간다. 수비대와 손을 잡으면 싸울 수 있다!']],
  post:[['sys','포위진 한쪽이 무너지자 성벽 위에서 함성이 터졌다. 그러나 멀리서 삐걱거리는 소리가 들려왔다. 거대한 나무 기계들이 성벽을 향해 굴러오고 있었다.','bg_wgsiege'],
        ['@sfx','wgcatapult'],
        ['hyeopbo','투석기, 충차, 공성탑…! 저것들이 성벽에 붙으면 성은 하루를 못 버팁니다. 먼저 부숴야 합니다!','bg_wgsiege'],
        ['@aff',{danhwa:1,gangho:1,yeonhwa:1}]]},
 b10_3:{...AGE10,mul:MB10,name:'한나라 공성기',map:'m_wgfield',story:1,node:[615,711],enemyLv:25,count:2,start:'fieldB10',bgm:'siege',siegeWin:1,limit:180,extraGroups:[],
  objective:'180초 안에 공성기 4대(투석기 둘·충차·공성탑)를 모두 부수세요 — 호위병은 다 잡지 않아도 돼요',win:'allDead',
  groups:[{at:[420,470],aggro:420,units:['ha_cata','hy_shield']},{at:[1300,470],aggro:420,units:['ha_cata','hy_xbow']},
          {at:[860,560],aggro:9999,units:['ha_ram','ha_halberd']},{at:[1100,640],aggro:420,units:['ha_tower','ha_ladder']},
          {at:[300,700],delay:25,units:['ha_cav','ha_cav']},{at:[1400,700],delay:50,units:['ha_halberd','ha_ladder','ha_drum']},
          {at:[860,450],delay:80,units:['ha_cav','ha_halberd']}],
  barks:[{at:'start',who:'hyeopbo',text:'투석기는 가까이 붙으면 쏘지 못합니다! 기병처럼 파고드세요!'},{at:20,who:'oi',text:'(쇠도리깨를 돌리며) 충차는 나한테 맡겨! 나무는 두드리면 부서진다!'},
         {at:40,who:'hanui',text:'공성탑 위에 궁수가 있어! 탑 밑으로 붙으면 못 쏴!'},{at:60,who:'hansoldier',text:'공성기를 지켜라! 장군님께서 보고 계신다!'}],
  pre:[['sys','들판 저편에서 공성기들이 줄지어 밀려왔다. 투석기의 팔이 휘어질 때마다 불붙은 돌이 하늘을 갈랐다.','bg_wgsiege'],
       ['@sfx','wgcatapult'],
       ['@sfx','wallcrumble'],
       ['kasha','저 투석기 한 대가 하루에 성벽 열 길을 무너뜨려. 시간이 없어!','bg_wgsiege'],
       ['leon','공성기만 노린다! 호위병에게 붙잡히지 마!'],
       ['sys','공성기 4대를 180초 안에 부수세요.']],
  post:[['sys','마지막 투석기가 불길에 휩싸여 무너졌다. 성벽 위에서 다시 함성이 터졌다.','bg_wgsiege'],
        ['@sfx','alarmgong'],
        ['sys','그때 성 안에서 징이 미친 듯이 울렸다. 수비병 하나가 성벽 위에서 울부짖었다.','bg_wgsiege'],
        ['wgguard','성문이…! 성문 빗장이 안에서 풀렸습니다! 한음 대신의 사병들이 빗장을 풀었어요!','bg_wgsiege'],
        ['elia','(얼굴이 하얘지며) 한음…!','bg_wgsiege'],
        ['mujin','공주님, 성문으로! 문이 다 열리기 전에 안에서 막아야 합니다!','bg_wgsiege'],
        ['@aff',{oi:1,hyeopbo:1,hanui:1}]]},
 b10_4:{...AGE10,mul:MB10,name:'성문 앞 혈전',map:'m_wggate',story:1,node:[684,656],enemyLv:26,count:2,start:'gateB10',bgm:'siege',survive:100,surviveTxt:'성문을 다시 걸어 잠글 때까지',extraGroups:['chb1'],
  objective:'100초 동안 성문 안뜰을 지키세요 — 무진이 성문 빗장을 다시 걸 때까지 (무진이 쓰러지면 져요)',win:'survive',protectKey:'mujin',
  allies:[MUJIN10([861,700])],
  groups:[{at:[861,610],aggro:9999,units:['ha_halberd','ha_halberd','hy_shield']},{at:[300,620],aggro:9999,units:['ha_ladder','ha_ladder','hy_xbow']},
          {at:[1420,620],delay:15,units:['ha_ladder','ha_ladder','hy_harcher']},{at:[861,610],delay:30,units:['ha_ram','ha_halberd','ha_halberd']},
          {at:[300,620],delay:48,units:['ha_cav','ha_cav','ha_drum']},{at:[1420,620],delay:64,units:['ha_halberd','hy_xbow','hy_xbow','ha_ladder']},
          {at:[861,610],delay:80,captain:{cls:'hy_guard',name:'한음의 사병장 빗장도둑',hp:3.6,atk:1.15,scale:1.3},units:['hg_sword','hg_sword','hg_xbow']}],
  barks:[{at:'start',who:'mujin',text:'빗장을 다시 거는 데 시간이 걸리오! 그때까지 안뜰을 지켜 주시오!'},{at:15,who:'mari',text:'(성벽 계단을 보며) 양옆 계단으로 사다리조가 올라와!'},
         {at:30,who:'danhwa',text:'충차다! 성문에 닿기 전에 막아!'},{at:80,who:'hguard',text:'빗장을 걸게 두지 마라! 한음 대신의 명이다!'}],
  pre:[['sys','밤. 왕검성 남문 안뜰. 성문 위 누각에 불이 붙어 있었다. 반쯤 열린 성문 틈으로 한나라 병사들이 밀려들고 있었다.','bg_wgfall'],
       ['@sfx','wgram'],
       ['mujin','(창을 휘두르며) 부루왕의 성문을 이렇게 열어 주다니! 한음, 이 배신자!','bg_wgfall'],
       ['sera','성문을 닫을 수 있어요?','bg_wgfall'],
       ['mujin','빗장 기둥은 아직 멀쩡하오. 백을 셀 동안만 지켜 주시오!','bg_wgfall'],
       ['leon','안뜰에서 막는다! 아무도 무진 어르신께 가지 못하게!'],
       ['sys','버티기 — 100초 동안 무진을 지키세요.']],
  post:[['sys','쿵— 굵은 빗장이 다시 성문을 가로질렀다. 안뜰에 들어온 한나라 병사들이 쓰러져 있었다.','bg_wgfall'],
        ['mujin','(숨을 몰아쉬며) …걸었소. 이제 성문은 버틸 거요.','bg_wgfall'],
        ['@sfx','wallcrumble'],
        ['sys','그 순간, 서쪽에서 땅이 울렸다. 성벽 한쪽이 통째로 무너져 내리는 소리였다.','bg_wgfall'],
        ['hayun','(서쪽을 가리키며) 성벽이…! 투석기를 다 부순 줄 알았는데!','bg_wgfall'],
        ['hyeopbo','(이를 악물며) 성벽 밑을 파고 있었던 겁니다. 땅굴로. 성문은 미끼였어요.','bg_wgfall'],
        ['@aff',{sera:1,danhwa:1,mari:1}]]},
 b10_5:{...AGE10,mul:MB10,name:'무너지는 성벽',map:'m_wgbreach',story:1,node:[793,342],enemyLv:26,count:2,start:'breachB10',bgm:'wgfall',survive:110,surviveTxt:'성 안 사람들이 피할 때까지',extraGroups:['chb1'],
  objective:'110초 동안 무너진 성벽 틈을 막으세요 — 성 안 사람들이 피할 시간을 벌어요',win:'survive',
  allies:[{at:[861,760],captain:{cls:'rg_heavy',name:'왕검성 수비대장 돌담',hp:5,atk:1.1,scale:1.3},units:['rg_spear','rg_spear','rg_archer','rg_archer']}],
  groups:[{at:[841,330],aggro:9999,units:['ha_halberd','ha_halberd','ha_ladder','ha_ladder']},{at:[841,330],delay:18,units:['ha_cav','ha_cav','hy_xbow']},
          {at:[841,330],delay:36,units:['ha_halberd','ha_drum','hy_firearch','hy_firearch']},{at:[600,420],delay:54,units:['ha_ladder','ha_ladder','ha_ladder','ha_halberd']},
          {at:[1080,420],delay:70,units:['ha_cav','ha_cav','ha_halberd']},{at:[841,330],delay:88,captain:{cls:'ha_halberd',name:'한나라 돌격대장 무쇠턱',hp:3.6,atk:1.2,scale:1.35},units:['ha_halberd','ha_halberd','ha_drum']}],
  barks:[{at:'start',who:'gangho',text:'(도끼를 꽂으며) 무너진 돌무더기가 성벽이다! 여기서 막는다!'},{at:18,who:'yeonhwa',text:'(불붙은 집을 보며) 집에 불이… 사람들이 아직 안에 있어요!'},
         {at:54,who:'seolhwa',text:'(칼을 털며) 끝이 없어요… 그래도, 한 걸음도 안 물러나요.'},{at:88,who:'hansoldier',text:'무쇠턱 대장님이시다! 틈을 넓혀라!'}],
  pre:[['sys','서쪽 성벽. 땅굴에 무너진 성벽 틈으로 불길과 연기가 쏟아져 들어왔다. 초가집들이 하나둘 불타기 시작했다.','bg_wgfall'],
       ['@sfx','cityfire'],
       ['@sfx','crowdflee'],
       ['elia','(울먹이며) 성이… 아버지의 성이 불타고 있어요.','bg_wgfall'],
       ['leon','(아라의 어깨를 잡으며) 아라. 성은 다시 쌓을 수 있어. 사람은 못 살려. 지금은 사람이다.','bg_wgfall'],
       ['elia','(눈물을 닦고 활을 들며) …알아요. 틈을 막아요. 한 사람이라도 더 빠져나가게.'],
       ['sys','버티기 — 110초 동안 무너진 틈을 막으세요.']],
  post:[['sys','틈은 막았지만 성 안 곳곳에서 불길이 치솟았다. 이제 왕검성은 지킬 수 없었다.','bg_wgfall'],
        ['mujin','(무릎을 꿇으며) …공주님. 성은 끝났습니다. 백성들을 데리고 나가셔야 합니다.','bg_wgfall'],
        ['hyeopbo','성문은 한나라가, 서쪽 틈은 불길이 막았습니다. 남은 길은… 땅 밑뿐입니다.','bg_wgfall'],
        ['kasha','지하 수로! 1장에서 첩자를 쫓던 그 수로라면, 성 밖 강가로 이어져 있어!','bg_wgfall'],
        ['@aff',{elia:2,gangho:1,seolhwa:1}]]},
 b10_6:{...AGE10,mul:MB10,name:'피란민 탈출로',map:'m_sewer',story:1,node:[1121,711],enemyLv:26,count:2,start:'sewerS',bgm:'wgfall',extraGroups:['ch8','c'],
  objective:'지하 수로에서 피란민을 데리고 나가세요 — 다친 사람을 돌보는 의원 초아를 지켜요 (초아가 쓰러지면 져요)',win:'allDead',protectKey:'choa10',
  allies:[{at:[740,700],captain:{cls:'choa_npc',name:'의원 초아',key:'choa10',hp:6,atk:1,sheet:'g_choa',pt:'p_choa',scale:1.12},units:['cv_porter','cv_spear'],_k:'choa10'}],
  groups:[{at:[700,640],aggro:9999,units:['hg_knife','hg_knife','hg_xbow']},{at:[1250,680],aggro:9999,units:['hy_xbow','hy_shield','hy_shield']},
          {at:[250,680],delay:16,units:['hg_sword','hg_sword','hg_smoke']},{at:[780,290],delay:30,units:['ha_halberd','ha_halberd','hy_xbow']},
          {at:[1250,680],delay:44,captain:{cls:'hg_heavy',name:'한음의 사병 수로지기',hp:3.6,atk:1.15,scale:1.3},units:['hg_knife','hg_smoke','hg_xbow']}],
  barks:[{at:'start',who:'choa',text:'(다친 아이를 안고) 조금만 참아. 여기만 지나면 강이야.'},{at:16,who:'yul',text:'(치유를 걸며) 의원님, 그쪽은 제가 맡을게요!'},
         {at:30,who:'kasha',text:'(한나라 병사가 쓰러진 걸 보며) …저 사람도 숨이 붙어 있군.'},{at:44,who:'hguard',text:'한음 대신께서 수로도 막으라 하셨다! 아무도 내보내지 마라!'}],
  pre:[['sys','지하 수로. 횃불 하나에 의지해 피란민들이 물길을 따라 걸었다. 아이를 업은 여자, 늙은 장인, 다친 수비병들.','bg_sewer'],
       ['@sfx','crowdflee'],
       ['sys','줄 한가운데, 초록 옥을 단 지팡이를 든 젊은 여자가 다친 사람들 사이를 오가고 있었다.','bg_sewer'],
       ['choa','피 흘리는 사람부터 앞으로! 걸을 수 있는 사람은 아이들 손을 잡아 주세요!','bg_sewer'],
       ['yeonhwa','저분은…?','bg_sewer'],
       ['mujin','아사달 왕실 의원의 딸 초아요. 성이 불타는 동안에도 끝까지 다친 사람들을 돌봤소.','bg_sewer'],
       ['choa','(일행을 보고) 연합군이에요? 그럼 앞을 열어 주세요. 뒤는 제가 지킬게요. …지키는 건 서툴지만요.']],
  post:[['sys','수로 끝, 쇠창살 너머로 강바람이 불어왔다. 피란민들이 하나둘 밖으로 빠져나갔다.','bg_sewer'],
        ['choa','(지팡이를 짚고 숨을 고르며) 고마워요. 이분들, 성 안에 그대로 있었으면…','bg_sewer'],
        ['kasha','(쓰러진 한나라 병사를 가리키며) …저 병사도 치료했지. 아까 봤어. 적인데.','bg_sewer'],
        ['choa','(단호하게) 다친 사람이에요. 의원은 갑옷 색을 보고 치료하지 않아요.','bg_sewer'],
        ['kasha','(한동안 말없이 보다가) …나도 한나라 갑옷을 입었던 사람이야. 기억해 두지.','bg_sewer'],
        ['mujin','(어두운 얼굴로 돌아오며) 공주님. 수로 갈림길에서 한음의 곳간으로 이어진 문을 찾았습니다. 그 안에서… 보랏빛이 새어 나옵니다.','bg_sewer'],
        ['@aff',{yul:1,yeonhwa:1,kasha:1}]]},
 b10_7:{...AGE10,mul:MB10,name:'왕지의 정체',map:'m_hanumvault',story:1,node:[984,451],enemyLv:26,count:2,start:'vaultS',bgm:'wgfall',extraGroups:['ch8','ch2'],
  objective:'한음의 곳간 아래 흑요석 제단을 지키는 왕지를 몰아내세요 (왕지의 체력을 40%까지 깎으면 달아나요)',win:'boss',
  groups:[{at:[800,380],aggro:9999,captain:{cls:'wangji10',name:'흑요석 사교의 배후 왕지',hp:4.2,atk:1.1,sheet:'g_wangji',pt:'p_wangji',scale:1.25},units:['cult10','cult10']},
          {at:[500,450],aggro:9999,units:['cult10','hg_sword','hg_sword']},{at:[1150,450],aggro:9999,units:['cult10','hg_knife','hg_knife']},
          {at:[160,120],delay:20,units:['rc_shaman','rc_berserk','cult10']},{at:[1150,450],delay:36,units:['hg_heavy','cult10','cult10']}],
  barks:[{at:'start',who:'wangji',text:'(제단 앞에서 두 손을 펼치며) 어서 오시오, 곰 부족의 아들. 늘 장사꾼으로만 봐서 서운했소.'},{at:20,who:'yeonhwa',text:'설산의 흑요석, 범 부족의 술… 전부 이 제단에서 나온 거예요!'},
         {at:36,who:'cultist10',text:'흑요석의 주인을 지켜라!'}],
  pre:[['sys','수로 갈림길의 문 너머, 한음의 곳간 아래 숨겨진 돌방. 보랏빛 흑요석 제단 둘레로 은괴 상자와 죽간 장부, 쇠사슬과 목에 채우는 쇠고리가 걸려 있었다.','bg_wangjialtar'],
       ['@sfx','obsidiancrack'],
       ['hyeopbo','(죽간을 펼치며) 노예 장부입니다… 하랑, 범 부족, 예맥… 잡아간 사람들의 이름과 판 값이.','bg_wangjialtar'],
       ['sera','(장부를 빼앗아 넘기며) 하랑…? (손이 떨린다) 그해 겨울… 이것도 있어.','bg_wangjialtar'],
       ['wangji','(어둠 속에서 걸어 나오며) 장부는 정확해야 하지요. 장사꾼의 버릇이라.','bg_wangjialtar'],
       ['leon','왕지…! 한음과 부루왕을 죽인 것도, 흑요석을 퍼뜨린 것도 너였구나.','bg_wangjialtar'],
       ['wangji','죽인 건 한음이고, 퍼뜨린 건 사람들의 욕심이오. 나는 그저 값을 매겼을 뿐. (눈이 보랏빛으로 번뜩이며) 흑요석은 값을 매길 수 없는 힘이지만.']],
  post:[['sys','왕지가 비틀거리며 제단 뒤로 물러섰다. 흑요석 조각을 바닥에 내던지자 보랏빛 연기가 돌방을 가득 메웠다.','bg_wangjialtar'],
        ['wangji','(연기 속에서) 오늘은 왕검성을 사고, 곰 부족의 목숨은 다음에 사겠소. 값은 그때 깎아 드리지.','bg_wangjialtar'],
        ['sys','연기가 걷혔을 때 왕지는 사라지고 없었다. 제단에는 금이 간 흑요석과 불탄 장부 한 묶음만 남았다.','bg_wangjialtar'],
        ['sera','(불탄 장부를 가슴에 안으며) …주원. 이 장부에 하랑 아이들 이름이 있었어. 그날 끌려간… (말을 잇지 못한다)','bg_wangjialtar'],
        ['leon','(세라의 손을 잡으며) 가져가자. 언젠가 이 이름들 하나하나를 찾으러 갈 거다.','bg_wangjialtar'],
        ['@sfx','alarmgong'],
        ['mujin','(달려오며) 수로 출구 쪽 길에 양진의 본대가 돌아오고 있습니다! 지금 빠지지 않으면 갇힙니다!','bg_wangjialtar'],
        ['@aff',{sera:2,hyeopbo:1}]]},
 b10_8:{...AGE10,mul:MB10,name:'철수 엄호',map:'m_nightroad',tint:'night',story:1,node:[1271,574],enemyLv:26,count:2,start:'roadB6',bgm:'wgfall',extraGroups:['chb6','ch10'],
  objective:'강으로 가는 밤길을 막은 가면 검객과 한나라 추격대를 뚫으세요 (가면 검객을 물리치면 길이 열려요)',win:'boss',
  groups:[{at:[640,330],aggro:9999,captain:{cls:'mask10',name:'가면 검객',sheet:'g_dallae_mask',pt:'p_dallae_mask',hp:8,atk:1.05,scale:1.15},units:['ha_halberd','ha_halberd']},
          {at:[300,300],aggro:9999,units:['ha_cav','ha_cav','hy_xbow']},{at:[400,560],aggro:9999,units:['hy_shield','hy_shield','ha_drum']},
          {at:[640,620],delay:18,units:['ha_halberd','ha_halberd','hy_firearch']},{at:[300,300],delay:34,units:['ha_cav','ha_cav','ha_halberd']}],
  barks:[{at:'start',who:'dallae_mask',text:'…'},{at:18,who:'sera',text:'(칼을 맞대고 물러나며) 저 칼… 어디서 본 것 같은데.'},
         {at:34,who:'hansoldier',text:'가면 검객님이 길을 막았다! 역적들을 몰아라!'}],
  pre:[['sys','강으로 가는 밤길. 피란민 행렬의 맨 뒤를 일행이 지켰다. 그때 길 한가운데 한 사람이 서 있었다.','bg_nightflight'],
       ['sys','가면을 쓴 검객. 손에 든 환두도가 달빛에 번뜩였다. 그 뒤로 한나라 추격대의 횃불이 줄지어 있었다.','bg_nightflight'],
       ['@sfx','swordring'],
       ['kasha','(낮게) 양진의 가면 검객이다. 한나라 진영에서 소문으로만 들었어. 한 번도 진 적이 없다고.','bg_nightflight'],
       ['dallae_mask','(아무 말 없이 칼을 들어 주원을 가리킨다)','bg_nightflight'],
       ['leon','…비켜라. 저 뒤에 아이들이 있다.']],
  post:[['sys','몇 번 칼을 맞댄 뒤, 가면 검객이 갑자기 칼끝을 돌렸다. 번개 같은 칼이 곁에 선 한나라 병사들을 베어 넘겼다.','bg_nightflight'],
        ['@sfx','swordring'],
        ['sera','(놀라며) …왜?','bg_nightflight'],
        ['dallae_mask','(주원을 한참 바라보다가, 가면 아래로 낮게) …강은 동쪽 여울이 얕아. 가.','bg_nightflight'],
        ['sys','검객은 그 말만 남기고 어둠 속으로 사라졌다. 주원은 자신도 모르게 허리춤의 반쪽 청동 단검을 쥐고 있었다.','bg_nightflight'],
        ['leon','(혼잣말로) …저 목소리.','bg_nightflight'],
        ['hanui','(길을 살피며) 동쪽 여울이 얕은 건 맞아. 저 사람, 이 길을 알아. 가자, 다리가 남았어!','bg_nightflight'],
        ['@aff',{sera:1,kasha:1,hanui:1}]]},
 b10_9:{...AGE10,mul:MB10,name:'마지막 다리',map:'m_bridge9',tint:'night',story:1,node:[1422,451],enemyLv:27,count:2,start:'bridge9',bgm:'wgfall',survive:110,surviveTxt:'피란민이 모두 다리를 건널 때까지',extraGroups:['ch9'],
  objective:'110초 동안 다리 앞을 지키세요 — 피란민이 모두 다리를 건널 때까지',win:'survive',
  allies:[MUJIN10([1180,820])],
  groups:[{at:[700,250],aggro:9999,units:['ha_cav','ha_cav','ha_cav']},{at:[400,200],aggro:9999,units:['ha_halberd','ha_halberd','hy_xbow']},
          {at:[500,100],delay:18,units:['ha_cav','ha_halberd','ha_drum']},{at:[200,150],delay:36,units:['hy_xbow','hy_xbow','hy_firearch','hy_firearch']},
          {at:[700,250],delay:54,units:['ha_cav','ha_cav','ha_halberd','ha_halberd']},{at:[400,200],delay:72,units:['ha_halberd','ha_drum','hy_shield','hy_shield']},
          {at:[700,250],delay:90,captain:{cls:'ha_cav',name:'양진의 철기 대장 검은굽',hp:3.8,atk:1.2,scale:1.35},units:['ha_cav','ha_cav','ha_cav']}],
  barks:[{at:'start',who:'mujin',text:'(다리 앞에 서며) 이 늙은이가 다리를 지키겠소. 공주님은 먼저 건너시오!'},{at:18,who:'elia',text:'싫어요! 할아버지가 건널 때까지 저도 여기 있어요!'},
         {at:54,who:'gangho',text:'(피투성이로 웃으며) 범 부족 장례식은 아직 멀었다! 더 와라!'},{at:90,who:'hansoldier',text:'검은굽 대장님의 철기다! 다리째 짓밟아라!'}],
  pre:[['sys','강 위의 마지막 다리. 피란민들이 줄지어 다리를 건넜다. 뒤에서 말발굽 소리가 점점 가까워졌다.','bg_bridge9'],
       ['@sfx','cavalrycharge'],
       ['hyeopbo','피란민이 다 건너면 다리를 끊습니다. 그때까지만 버티면 됩니다.','bg_bridge9'],
       ['oi','(쇠도리깨를 땅에 끌며) 다리 하나 지키는 거야 부여 마구간 문 지키는 거랑 똑같지.','bg_bridge9'],
       ['sys','버티기 — 110초 동안 다리 앞을 지키세요.']],
  post:[['sys','마지막 피란민이 다리를 건넜다. 일행이 뒤따라 건너자, 오이와 강호가 다리 기둥을 도끼와 도리깨로 내리쳤다.','bg_bridge9'],
        ['@sfx','bridgecollapse'],
        ['sys','다리가 무너져 강물 속으로 가라앉았다. 건너편 강가에서 한나라 철기들이 말을 멈췄다.','bg_bridge9'],
        ['hayun','(숨을 몰아쉬며) …건넜어요. 다 건넜어요!','bg_bridge9'],
        ['@sfx','wghorn'],
        ['sys','그러나 강을 따라 내려간 하류 쪽에서 붉은 깃발들이 나타났다. 양진의 본대가 얕은 여울로 강을 건너오고 있었다.','bg_daedongnight'],
        ['kasha','(창을 고쳐 쥐며) …양진 장군이 직접 왔다.','bg_daedongnight'],
        ['@aff',{oi:1,gangho:1,hayun:1}]]},
 b10_10:{...AGE10,mul:[2.4,2.45],name:'장군 양진',map:'m_daedong',story:1,node:[1613,109],enemyLv:27,bossLv:30,count:2,start:'daedongB10',bgm:'yangjinbgm',survive:100,surviveTxt:'나룻배가 모두 강을 건널 때까지',extraGroups:[],
  objective:'100초 동안 버티세요 — 양진은 지금은 이길 수 없어요. 나룻배가 모두 떠날 때까지 살아남으면 돼요. ① 천군의 극(붉은 선) ② 창의 벽(정예 극병 소환) ③ 불화살 일제 사격(붉은 원)',win:'survive',
  groups:[{at:[875,500],aggro:700,captain:{cls:'yangjin',name:'한나라 대장군 양진',hp:9,atk:1.05,sheet:'g_yangjin',pt:'p_yangjin',scale:1.35},units:['ha_halberd','ha_halberd']},
          {at:[500,560],aggro:400,units:['ha_cav','ha_cav','ha_halberd']},{at:[1400,560],aggro:400,units:['ha_halberd','ha_halberd','ha_drum']},
          {at:[500,560],delay:30,units:['ha_cav','ha_cav','hy_xbow']},{at:[1400,560],delay:30,units:['ha_halberd','hy_xbow','hy_xbow']},
          {at:[875,480],delay:60,units:['ha_cav','ha_cav','ha_halberd','ha_halberd']}],
  barks:[{at:'start',who:'yangjin',text:'주몽이라 했나. 왕검성을 버리지 않은 그 어리석음은, 장수로서 존경하지.'},{at:30,who:'hyeopbo',text:'이길 생각은 마십시오! 배가 떠날 때까지만!'},
         {at:'boss66',who:'yangjin',text:'창의 벽을 세워라. 저 깃발을 강물에 처넣는다.'},{at:'boss33',who:'yangjin',text:'불화살을 쏴라! 강을 붉게 물들여라!'},
         {at:70,who:'elia',text:'(활을 쏘며) 마지막 배예요! 조금만 더!'}],
  pre:[['sys','대동강가. 등 뒤로 왕검성이 불타고 있었다. 강가에는 피란민을 태운 나룻배들이 하나둘 물로 밀려 나갔다.','bg_daedongnight'],
       ['@sfx','wghorn'],
       ['sys','붉은 투구 깃의 장수가 말에서 내렸다. 극을 땅에 짚고 천천히 걸어왔다. 그 뒤로 한나라 정예병이 끝없이 늘어섰다.','bg_daedongnight'],
       ['yangjin','한나라 대장군 양진이다. 고조선은 오늘 끝났다. 무기를 내려놓으면 피란민의 목숨은 살려 주마.','bg_daedongnight'],
       ['elia','(앞으로 나서며) 고조선이 끝났는지는 당신이 정하는 게 아니에요.','bg_daedongnight'],
       ['yangjin','(아라를 바라보며) 부루왕의 딸인가. …아비를 닮았군. 그 고집도.','bg_daedongnight'],
       ['leon','(언월도를 들며) 배가 다 떠날 때까지, 아무도 이 강가를 넘지 못한다.'],
       ['sys','패배 이벤트 — 양진은 쓰러뜨릴 수 없어요. 100초 동안 버티면 살아서 물러나요.']],
  post:[['sys','마지막 나룻배가 강을 건넜다. 일행도 얕은 여울로 강을 건너 물러났다. 양진은 강가에 선 채 더 쫓아오지 않았다.','bg_daedongnight'],
        ['yangjin','(극을 거두며) 쫓지 마라. 저들은 오늘 도망친 게 아니다. …살아남은 것이다.','bg_daedongnight'],
        ['hansoldier','장군님, 지금 치면 끝낼 수 있습니다!','bg_daedongnight'],
        ['yangjin','강이 저들을 지켰다. 다음에는 강이 없을 곳에서 만나겠지. (불타는 왕검성을 돌아보며) 그날 저 젊은 장수가 어떤 얼굴을 하고 있을지, 보고 싶군.','bg_daedongnight'],
        ['sys','새벽. 강 건너 언덕에서 일행은 불타는 왕검성을 바라보았다. 연기가 하늘을 덮고 있었다.','bg_daedongnight'],
        ['elia','(무릎을 꿇고 왕의 검을 땅에 꽂으며) …아버지. 성을 지키지 못했어요.','bg_daedongnight'],
        ['leon','(곁에 무릎을 꿇으며) 아라. 성은 무너졌어도, 성 안 사람들은 강을 건넜어. 네 깃발 아래로.','bg_daedongnight'],
        ['hyeopbo','(지친 목소리로) 연맹은 무너졌습니다. 왕검성이 없으면 부족들은 다시 흩어질 겁니다.','bg_daedongnight'],
        ['sosono','(피란민 줄을 돌아보며) 그럼 새로 모으면 되지요. 사람이 있는 곳이 나라예요. 장부는 처음부터 다시 쓰면 돼요.','bg_daedongnight'],
        ['leon','(일어서며) …그래. 처음부터 다시. 이번에는 무너지지 않는 나라를.','bg_daedongnight'],
        ['@sfx','bannerwind'],
        ['@choice','b10_end','무너진 왕검성 앞에서 주몽은…',[['아라의 깃발을 다시 세운다',{aff:{elia:2}}],['남은 사람들을 하나하나 돌본다',{aff:{yeonhwa:1,yul:1,sera:1}}]]],
        ['sys','2장 「무너지는 왕검성」 완료!\n왕검성은 한나라에 넘어갔지만, 주몽 일행은 피란민과 함께 살아남았어요. 가면 검객의 정체, 왕지의 흑요석 사교, 그리고 무너진 연맹… 이야기는 3장 「신단수 아래」로 이어져요.\n3장 1막 「여우 마을의 부탁」은 준비 중이에요. 보조 전투로 계속 장수와 병사를 키울 수 있어요.','bg_daedongnight']]},
 s_b10_scout:{...AGE10,mul:MB10,name:'성 밖 정찰',map:'m_wgfield',side:1,unlock:'b10_2',node:[273,820],enemyLv:25,count:2,start:'fieldB10',bgm:'siege',extraGroups:[],
  objective:'왕검성 밖 들판에 남은 한나라 진지를 쓸어버리세요',win:'allDead',
  groups:[{at:[560,450],aggro:300,units:['hy_shield','ha_halberd','hy_xbow']},{at:[1160,450],aggro:300,units:['ha_cav','ha_cav','ha_drum']},
          {at:[860,450],delay:18,units:['ha_cata','ha_halberd','ha_halberd']}],
  pre:[['hanui','들판에 진지가 또 생겼어. 투석기도 하나 보여.']],post:[['hanui','깨끗해. 한동안 이쪽으로는 못 올 거야.']]},
 s_b10_rescue:{...AGE10,mul:MB10,name:'피란민 구출',map:'m_wgbreach',side:1,unlock:'b10_5',node:[1230,889],enemyLv:26,count:2,start:'breachB10',bgm:'wgfall',extraGroups:[],
  objective:'무너진 성벽 근처에 남은 사람들을 노리는 한나라 병사를 물리치세요',win:'allDead',
  groups:[{at:[841,330],aggro:300,units:['ha_halberd','ha_ladder','ha_ladder']},{at:[600,420],aggro:300,units:['ha_cav','hy_xbow','hy_xbow']},
          {at:[1080,420],delay:18,units:['ha_halberd','ha_halberd','ha_drum']}],
  pre:[['choa','무너진 성벽 쪽에 아직 사람들이 숨어 있대요. 가 봐요.']],post:[['choa','모두 데리고 나왔어요. 고마워요.']]},
});
const B10_IDS=['b10_1','b10_2','b10_3','b10_4','b10_5','b10_6','b10_7','b10_8','b10_9','b10_10'];
B10_IDS.forEach(id=>{BATTLES[id].story=1});
['s_b10_scout','s_b10_rescue'].forEach(id=>{BATTLES[id].side=true});
CHAPTERS.push({jang:2,no:10,name:'왕검성 함락',map:'map_b10',hub:[120,1080],age:'prime',story:B10_IDS.slice(),side:['s_b10_scout','s_b10_rescue'],extraGroups:['ch8','chb6','ch9','ch10','ch2','chb1']});
if(typeof ACT_BOSS!=='undefined')ACT_BOSS.add('b10_10');
(function(){if(typeof lvAtIdx!=='function')return;const base=190;
  B10_IDS.forEach((id,s)=>{BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+s))});BATTLES.b10_10.bossLv=BATTLES.b10_10.enemyLv+3;
  ['s_b10_scout','s_b10_rescue'].forEach(id=>BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+5)-1))})();
(function(){const p=BATTLES.b9_10&&BATTLES.b9_10.post;if(p){const l=p[p.length-1];if(l&&/준비 중/.test(l[1]))l[1]=l[1].replace(/10막 「왕검성 함락」은 준비 중이에요\.[^\n]*/,'이어서 10막 「왕검성 함락」으로 가요.')}})();
const _showMapB10=showMap;showMap=function(...a){const r=_showMapB10(...a);try{const ch=CHAPTERS[typeof withTierView==='function'?withTierView(()=>curChapter()):curChapter()];
  if(ch&&ch.jang===2&&ch.no===10&&typeof music==='function')music('wgmarch')}catch(e){}return r};

/* ---------- 전투 시작 소리 ---------- */
const _newBattleB10=newBattle;newBattle=function(id){_newBattleB10(id);const def=BATTLES[id];if(!W||!def)return;
  if(id==='b10_1')setTimeout(()=>sfx('wghorn'),600);if(id==='b10_3'||id==='s_b10_scout')setTimeout(()=>sfx('wgcatapult'),600);
  if(id==='b10_4')setTimeout(()=>sfx('wgram'),600);if(id==='b10_5'||id==='s_b10_rescue')setTimeout(()=>sfx('cityfire'),600);
  if(id==='b10_9')setTimeout(()=>sfx('cavalrycharge'),600);if(id==='b10_10')setTimeout(()=>sfx('wghorn'),700)};

/* ---------- 3진도: 공성기 4대 부수기 (제한 시간) ---------- */
const _checkEndB10=checkEnd;checkEnd=function(){if(!W||W.over||!W.def||!W.def.siegeWin)return _checkEndB10();
  if(W.gens.every(g=>g.dead)){endBattle(false);return}
  const left=W.units.filter(u=>!u.dead&&u.team===1&&SIEGE10.has(u.cls)).length;
  if(W.time>3&&left===0){W.units.forEach(u=>{if(u.team===1&&!u.dead){u.dead=true;u.deadT=0}});endBattle(true);return}
  if(W.time>=(W.def.limit||150)){const C=ctrlGen();if(C)pushText(C.x,C.y-90,'시간이 다 됐다 — 공성기가 성벽에 닿았다!','#ff6060',1);endBattle(false)}};

const _updateB10=update;update=function(dt){_updateB10(dt);try{if(!W||W.over)return;
  /* 공성기 남은 수 · 시간 */
  if(W.def.siegeWin){const s=Math.floor(W.time/10);if(s!==W._b10s){W._b10s=s;const C=ctrlGen();const left=W.units.filter(u=>!u.dead&&u.team===1&&SIEGE10.has(u.cls)).length;
    if(C&&W.time>1)pushText(C.x,C.y-100,`공성기 ${left}대 · ${Math.max(0,Math.ceil((W.def.limit||150)-W.time))}초`,'#ffe08a',1)}}
  /* 투석기 돌 떨어질 때 불꽃 */
  /* 7진도 왕지: 체력 40% 아래면 연기 속으로 달아남 */
  if(W.bid==='b10_7'&&W.boss&&!W.boss.dead&&W.boss.hp<W.boss.maxhp*.4){const B=W.boss;sfx('obsidiancrack');
    if(IMG.fx_t)spFx('fx_t',3,B.x,B.y-30,240,.9,{a:.95});pushText(B.x,B.y-90,'왕지가 연기 속으로 달아났다!','#d8a0ff',1);B.dead=true;B.deadT=99;B.fled=true}
  /* 8진도 가면 검객: 체력 50% 아래면 칼끝을 돌려 한나라 병사를 베고 사라짐 */
  if(W.bid==='b10_8'&&W.boss&&!W.boss.dead&&W.boss.hp<W.boss.maxhp*.5){const B=W.boss;sfx('swordring');
    for(const e of W.units)if(!e.dead&&e.team===1&&e!==B&&dist(e,B)<240){e.hp=0;e.dead=true;e.deadT=0;if(IMG.fx_u)spFx('fx_u',0,e.x,e.y-20,110,.5,{a:.9})}
    pushText(B.x,B.y-90,'가면 검객이 칼끝을 돌렸다…','#ffe0a0',1);B.dead=true;B.deadT=99;B.fled=true}
  /* 10진도 양진: 쓰러지지 않음 */
  if(W.bid==='b10_10'&&W.boss&&!W.boss.dead){const B=W.boss;if(B.hp<B.maxhp*.2){B.hp=B.maxhp*.2;addBuff(B,'invul',1,.4,'yjstand')}
    if(B.bp&&B.bp.ch&&!B.bp.ch._fx){B.bp.ch._fx=1;sfx('hit');if(IMG.fx_v)spFx('fx_v',2,B.x,B.y-24,200,.6,{a:.9})}
    const ph=B.bp?B.bp.p:0;if(ph!==B._b10ph){const was=B._b10ph;B._b10ph=ph;if(was!=null){sfx('wghorn');if(IMG.fx_v)spFx('fx_v',ph>=3?4:3,B.x,B.y-40,230,.8,{a:.95})}}}
}catch(e){}};
/* 달아난 이(왕지·가면 검객)는 쓰러진 모습을 그리지 않음 */
const _drawSpriteB10=drawSprite;drawSprite=function(u,a){if(u&&u.fled)return;return _drawSpriteB10(u,a)};

/* ---------- 보스 단계 ---------- */
Object.assign(BP,{
 b10_10:[{n:'천군의 극',t:'6초마다 극을 휘두르며 파고들어요(붉은 선) — 옆으로 비키세요',charge:{every:6,mul:1.5},zones:{every:9,n:2,r:90,mul:.9,col:'#e0303a',fx:['fx_v',2]}},
         {n:'창의 벽',t:'12초마다 정예 극병을 불러요 — 7초마다 창의 벽이 찔러 와요(붉은 원)',summon:{every:12,list:['ha_halberd','ha_halberd'],max:5},charge:{every:7,mul:1.4},zones:{every:7,n:3,r:88,mul:1.0,col:'#ff5040',fx:['fx_v',3]}},
         {n:'불화살 일제 사격',t:'광폭 — 6초마다 불붙은 돌과 화살이 쏟아져요(주황 원 4곳)',berserk:1,charge:{every:5,mul:1.6},zones:{every:6,n:4,r:92,mul:1.0,col:'#ff8a2a',fx:['fx_v',0]}}],
});
if(typeof Z_SFX!=='undefined')Z_SFX.b10_10='wgcatapult';
BOSS_UNIQ.yangjin={n:'천군의 극',d:'초승달 날의 극으로 크게 휘둘러 앞을 쓸어요',g:'🛡'};

/* ---------- 아이템 ---------- */
(function(){const X=[['x_b10_bar','weapon','gsword','왕검성 성문 빗장',{atkPct:15,critDmg:10,hpPct:4},'청동 띠를 두른 쇠 빗장. 무진이 다시 걸었던 바로 그 빗장이다.',5,[0,0],'icons_b10'],
  ['x_b10_shield','armor','plate','불탄 성문 방패',{hpPct:12,def:8,dmgRed:4},'청동 못을 박은 둥근 나무 방패. 불길에 그을렸지만 끝까지 버텼다.',4,[1,0],'icons_b10'],
  ['r_b10_plume','acc','amulet','양진의 붉은 투구 깃',{atkPct:9,crit:5,squadAtk:4},'대동강가에서 잘려 나간 양진의 투구 깃. 다음에 돌려주겠다는 약속.',5,[2,0],'icons_b10'],
  ['r_b10_hook','acc','ring','옥 용 허리띠 고리',{allAtk:2,def:3,hpPct:4},'한나라 장교의 옥 허리띠 고리. 용이 몸을 말고 있다.',4,[3,0],'icons_b10'],
  ['r_b10_herb','acc','norigae','의원의 약초 꾸러미',{regen:7,hpPct:6,healPct:6},'초아가 나눠 준 약초 다발과 옥 지팡이 장식.',4,[0,1],'icons_b10'],
  ['r_b10_ledger','acc','bracelet','불탄 노예 장부',{atkPct:8,critDmg:8,execute:3},'흑요석 조각이 박힌 불탄 죽간. 잡혀간 이들의 이름이 남아 있다.',4,[1,1],'icons_b10'],
  ['x_b10_dagger','weapon','dagger','부러진 근위 단검',{atkPct:11,aspd:7,crit:4},'무너진 성벽 틈에서 주운 왕검성 근위대의 단검. 끝이 부러졌다.',4,[2,1],'icons_b10'],
  ['r_b10_oar','acc','norigae','나룻배 노',{spd:6,eva:4,dmgRed:3},'파란 끈을 맨 나룻배 노. 마지막 배를 저었던 노다.',4,[3,1],'icons_b10']];
  for(const [id,slot,type,name,mods,desc,grade,ic,sh] of X){const B=itemBase(slot,type,21);const m={...mods};
    ITEMS[id]={name,slot,type,grade,price:0,mods:{...B.mods,...m},fixed:m,desc,special:true,ilvl:21,icon:[sh,ic[0],ic[1]]}}})();
const B10_GIFT={b10_2:['x_b10_shield'],b10_3:['r_b10_hook'],b10_4:['x_b10_bar'],b10_5:['x_b10_dagger'],b10_6:['r_b10_herb'],b10_7:['r_b10_ledger'],b10_9:['r_b10_oar']};
const B10_CONS={b10_1:{jerky:2},b10_4:{ginseng:2},b10_6:{antidote:2},b10_9:{snaretrap:2},b10_10:{ginseng:2,jerky:2},s_b10_scout:{jerky:1},s_b10_rescue:{antidote:1}};
const _battleRewardsB10=battleRewards;battleRewards=function(win){const id=W&&W.bid,first=id&&!isCleared(id);const rep=_battleRewardsB10(win);
  if(win&&first&&B10_GIFT[id]){B10_GIFT[id].forEach(it=>{grantItem(it);rep.drops.push('★ '+ITEMS[it].name)});saveGame()}
  if(win&&B10_CONS[id]&&(first||BATTLES[id].side)){for(const k in B10_CONS[id]){if(!CONS[k])continue;S.cons[k]=(S.cons[k]||0)+B10_CONS[id][k];rep.drops.push(`${CONS[k].name} ×${B10_CONS[id][k]}`)}saveGame()}return rep};
window.addEventListener('load',()=>{try{if(typeof SIG_ITEM!=='undefined')SIG_ITEM.b10_10='r_b10_plume'}catch(e){}});

/* ---------- 대화 중 영상: ['@video','파일이름'] — assets/vid/<이름>.mp4, 소리 끔, 화면을 누르거나 「넘기기」로 건너뜀 ---------- */
(function(){const st=document.createElement('style');st.textContent=`
#dlgVid{position:fixed;inset:0;z-index:9500;background:#000;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .5s}
#dlgVid.on{opacity:1}#dlgVid video{position:static!important;width:100%;height:100%;object-fit:contain;background:#000}
#dlgVid .vskip{position:absolute;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));padding:8px 14px;font-size:14px;border-radius:8px;border:1px solid #d8b060;background:rgba(20,12,6,.7);color:#ffe6b0}`;document.head.appendChild(st)})();
function playDlgVideo(name,done){let ended=false;const box=document.createElement('div');box.id='dlgVid';
  box.innerHTML=`<video muted playsinline preload="auto" poster="assets/vid/${name}.jpg?v=1" src="assets/vid/${name}.mp4?v=1"></video><button class="vskip">넘기기 ▶</button>`;
  document.body.appendChild(box);requestAnimationFrame(()=>box.classList.add('on'));const v=box.querySelector('video');v.muted=true;
  const fin=()=>{if(ended)return;ended=true;box.classList.remove('on');setTimeout(()=>{box.remove();done&&done()},450)};
  v.addEventListener('ended',fin);v.addEventListener('error',fin);box.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault()});
  box.querySelector('.vskip').addEventListener('pointerdown',e=>{e.stopPropagation();fin()});
  const p=v.play();if(p&&p.catch)p.catch(()=>{});setTimeout(()=>{if(!ended&&v.paused&&v.currentTime===0)fin()},4000);setTimeout(fin,30000)}
const _nextLineVid=nextLine;nextLine=function(){if(window.__VID_ON)return;
  while((typeof dlgTyping==='undefined'||!dlgTyping)&&dlgQueue.length&&dlgQueue[0][0]==='@sfx'&&dlgQueue.some(l=>l[0]==='@video')){const L=dlgQueue.shift();try{sfx(L[1])}catch(e){}}
  if((typeof dlgTyping==='undefined'||!dlgTyping)&&dlgQueue.length&&dlgQueue[0][0]==='@video'){
    if(window.__VID_ON)return;const L=dlgQueue.shift();window.__VID_ON=true;$('dialog').style.visibility='hidden';
    playDlgVideo(L[1],()=>{window.__VID_ON=false;$('dialog').style.visibility='';nextLine()});return}
  if(window.__VID_ON)return;return _nextLineVid()};
(function(){const p=BATTLES.b10_10.post;const i=p.findIndex(l=>l[0]==='sys'&&/^새벽\. 강 건너 언덕/.test(l[1]));if(i>0)p.splice(i,0,['@video','vid_b10_end'])})();
