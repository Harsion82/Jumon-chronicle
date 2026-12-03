"use strict";
/* =====================================================================
   2장 3막 「하랑의 불길」 (b3)
   불타는 고향 하랑 — 피란 · 스승 무결 · 마루 할머니 구출 · 검은 뿔 부족 · 족장 고한의 마지막 싸움
   · 출생의 비밀 · 고인돌 언덕 장례와 족장 계승 · 배신 부족장 검은 뿔
   ===================================================================== */
(function(){const L={map_b3:'jpg',m_haranfire:'jpg',m_burialhill:'jpg',m_hornden:'jpg',
  bg_haranfire:'jpg',bg_lastchief:'jpg',bg_funeral:'jpg',bg_heirclaim:'jpg',bg_hornden:'jpg',
  g_geomppul:'png',g_gohan:'png',g_mugyeol:'png',t_blackhorn:'png',fx_o:'jpg',icons_b3:'png'};
  for(const k in L){const src=`assets/${k}.${L[k]}`;ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=src}})();

/* ---------- 소리 ---------- */
Object.assign(BGM_FILES,{haranfire:'bgm_b3v2#3,104.053',lastchief:'bgm_b3v2#107.053,229.027',funeral:'bgm_b3v2#232.027,331.337',blackhornbgm:'bgm_b3v2#334.337,453.92'});
Object.assign(SFXS,{roofcollapse:['roofcollapse'],bearhorn:['bearhorn'],hammerslam:['hammerslam'],oxhorn:['oxhorn'],funeraldrum:['funeraldrum'],stonepile:['stonepile'],beamfall:['beamfall'],spearbreak:['spearbreak']});
if(typeof SFX_GAIN!=='undefined')Object.assign(SFX_GAIN,{roofcollapse:.6,bearhorn:.6,hammerslam:.7,oxhorn:.55,funeraldrum:.55,stonepile:.5,beamfall:.6,spearbreak:.5});

/* ---------- 병종: 검은 뿔 부족 전사(t_blackhorn 8×8) · 장수 ---------- */
Object.assign(CLS,{
  bk_axe:{name:'뿔 도끼 전사',hp:250,atk:21,def:5,rng:40,cd:1.0,spd:80,kind:'melee'},
  bk_sling:{name:'투석 전사',hp:190,atk:17,def:3,rng:180,cd:1.6,spd:74,kind:'ranged',proj:'ball'},
  bk_spear:{name:'뿔 창병',hp:260,atk:20,def:7,rng:56,cd:1.2,spd:72,kind:'melee'},
  bk_archer:{name:'검은 털 궁수',hp:180,atk:19,def:3,rng:210,cd:1.7,spd:68,kind:'ranged',proj:'arrow'},
  bk_berserk:{name:'늑대 가죽 광전사',hp:320,atk:27,def:3,rng:38,cd:.8,spd:96,kind:'melee'},
  bk_shaman:{name:'뿔 무당',hp:200,atk:14,def:4,rng:150,cd:2.0,spd:64,kind:'healer'},
  bk_heavy:{name:'뿔 투구 중장병',hp:520,atk:28,def:12,rng:44,cd:1.5,spd:52,kind:'melee'},
  geomppul:{name:'배신 부족장 검은 뿔',hp:420,atk:30,def:11,rng:52,cd:1.0,spd:70,kind:'melee'},
  gohan_t:{name:'족장 고한',hp:400,atk:28,def:10,rng:50,cd:1.0,spd:76,kind:'melee'},
  mugyeol_t:{name:'스승 무결',hp:300,atk:26,def:7,rng:46,cd:.7,spd:92,kind:'melee'},
});
ROW.blackhorn={bk_axe:0,bk_sling:1,bk_spear:2,bk_archer:3,bk_berserk:4,bk_shaman:5,bk_heavy:6};
Object.assign(UNIT_R,{bk_heavy:24,geomppul:26,gohan_t:22});
Object.assign(CLS_INFO,{
  bk_axe:{role:'근접',desc:'뿔 달린 가죽 모자를 쓴 검은 뿔 부족 전사.'},bk_sling:{role:'원거리',desc:'가죽 투석구로 돌을 던져요.'},
  bk_spear:{role:'근접',desc:'찰갑 조끼를 입은 창병.'},bk_archer:{role:'원거리',desc:'검은 털 두건을 쓴 궁수.'},
  bk_berserk:{role:'근접',desc:'붉은 칠을 하고 쇠몽둥이 둘을 휘두르는 광전사. 빠르고 아파요.'},bk_shaman:{role:'치유',desc:'소뿔 지팡이로 제 편을 치료하는 뿔 무당. 먼저 잡으세요.'},
  bk_heavy:{role:'방어',desc:'뿔 투구에 큰 청동 망치. 검은 뿔의 친위병.'},
});
const _makeUnitB3=makeUnit;makeUnit=function(o){const u=_makeUnitB3(o);const c=o.cls;
  if(!o.gen&&c&&ROW.blackhorn[c]!==undefined){u.sheet='t_blackhorn';u.row=ROW.blackhorn[c];u.mon=false}return u};

/* ---------- 대화 인물 ---------- */
Object.assign(SPEAK,{blackhorn:['검은 뿔 부족 전사',null],hansoldier:['한나라 백인장',null],elder:['하랑 노인',null],harang:['하랑 사람들',null]});
if(SPEAK.geomppul)SPEAK.geomppul[0]='배신 부족장 검은 뿔';

/* ---------- 시작 위치 ---------- */
const SPB3=(x,y)=>[[x,y],[x+48,y-20],[x-48,y+20],[x+62,y+27],[x-14,y-48],[x+103,y],[x-82,y-27],[x+27,y+62],[x-55,y+68],[x+116,y+48]];
Object.assign(START,{fireB3:SPB3(860,900),hillB3:SPB3(850,900),denB3:SPB3(870,900)});
const MB3=[2.75,2.8];const AGE2c={age:'prime'};
const GOHAN=(at,hp,atk)=>({at,captain:{cls:'gohan_t',name:'족장 고한',key:'gohan',hp:hp||8,atk:atk||1.2,sheet:'g_gohan',pt:'p_chief',scale:1.3,mh:'sweep'},units:[]});
const MUGYEOL=(at)=>({at,captain:{cls:'mugyeol_t',name:'스승 무결',key:'mugyeol',hp:7,atk:1.3,sheet:'g_mugyeol',pt:'p_headmaster',scale:1.15},units:[]});

/* ---------- 3막 전투 ---------- */
Object.assign(BATTLES,{
 b3_1:{...AGE2c,mul:MB3,name:'하랑 마을로',map:'m_meadow',tint:'dusk',story:1,node:[200,960],enemyLv:11,count:2,start:'meadowW',bgm:'haranfire',extraGroups:['ch1'],
  objective:'하랑으로 가는 들판을 막은 한나라 정찰대와 길잡이 부족 전사를 물리치세요',win:'allDead',
  groups:[{at:[700,330],aggro:300,units:['h9_lancer','h9_lancer','h9_harcher']},{at:[1050,500],aggro:300,units:['bk_axe','bk_sling','bk_spear']},
          {at:[1450,250],delay:20,units:['h9_shield','h9_xbow','h9_xbow','bk_archer']},{at:[1300,760],delay:38,units:['bk_berserk','bk_axe','h9_lancer','h9_lancer']}],
  barks:[{at:'start',who:'hansoldier',text:'하랑으로 가는 길은 이미 우리 것이다! 한 놈도 들여보내지 마라!'},{at:20,who:'leon',text:'저 뿔 투구… 한나라 놈들이 아니야. 이웃 부족이 길을 알려 주고 있어!'},{at:40,who:'sera',text:'연기가… 하랑 쪽에서 올라와!'}],
  pre:[['sys','범의 골짜기를 넘자 낯익은 들판이 펼쳐졌다. 곰 모양 산 아래, 하랑으로 가는 길. 그런데 하늘이 노을보다 더 붉다.','bg_haranfire'],
       ['leon','…저건 노을이 아니야.','bg_haranfire'],
       ['yeonhwa','주원… 연기예요. 하랑에서 올라오는 연기.','bg_haranfire'],
       ['sys','들판 끝에서 한나라 기병과, 소뿔을 단 낯선 부족 전사들이 달려왔다.','bg_haranfire'],
       ['kasha','한나라 정찰대다. 그런데 옆의 뿔 달린 놈들은… 여기 사람이군. 길잡이다.','bg_haranfire'],
       ['leon','비켜라! 내 고향으로 가는 길이다!']],
  post:[['blackhorn','(쓰러진 채) 크크… 늦었어, 곰 부족 놈아… 검은 뿔 족장께서 벌써 한나라 천 명을 하랑으로 데려갔다…','bg_haranfire'],
        ['hayun','검은 뿔? 산 너머 소뿔 부족의 족장이잖아. 아버님하고 사냥터 때문에 늘 다투던…','bg_haranfire'],
        ['leon','…달려. 아버지가, 모두가 저기 있어.','bg_haranfire'],
        ['@aff',{hayun:1}]]},
 b3_2:{...AGE2c,mul:MB3,name:'불타는 마을',map:'m_haranfire',story:1,node:[470,640],enemyLv:11,count:2,start:'fireB3',bgm:'haranfire',surv8:90,fire8:1,
  objective:'불길이 번지는 하랑 광장 — 90초 동안 버티며 마을 사람들이 빠져나갈 틈을 만드세요 (불길 원을 피하세요)',win:'surv8',
  groups:[{at:[640,330],aggro:9999,units:['bk_axe','bk_axe','bk_sling','h9_firearch']},{at:[1120,420],aggro:9999,units:['h9_lancer','h9_lancer','bk_spear']},
          {at:[640,330],delay:18,units:['bk_berserk','bk_archer','h9_firearch','h9_shield']},{at:[1120,420],delay:34,units:['bk_heavy','bk_shaman','bk_axe','bk_spear']},
          {at:[300,620],delay:50,units:['h9_firearch','h9_firearch','bk_axe','bk_berserk']},{at:[1300,880],delay:66,units:['bk_heavy','bk_spear','bk_spear','h9_xbow']}],
  barks:[{at:'start',who:'harang',text:'주원이다! 주원이 돌아왔다!'},{at:25,who:'danhwa',text:'지붕이 무너져! 집 가까이 가지 마!'},{at:50,who:'yul',text:'불화살이 또 날아와요! 초가가 다 타고 있어요!'},{at:75,who:'seolhwa',text:'사람들이 거의 다 빠졌어! 조금만!'}],
  pre:[['sys','하랑의 광장. 곰 토템 뒤 족장의 긴 집 지붕이 활활 타오르고, 초가마다 불화살이 꽂혀 있다.','bg_haranfire'],
       ['@sfx','roofcollapse'],
       ['elder','주원… 주원이구나! 족장님은 광장에서… 아니, 그 전에 아이들부터! 뒷산 길로 아이들을!','bg_haranfire'],
       ['leon','할아버지, 사람들을 뒷문으로! 여긴 제가 막아요!','bg_haranfire'],
       ['sys','버티기 — 90초 동안 버티면 마을 사람들이 빠져나가요. 불길 원이 계속 번지니 피해서 싸우세요. 화상 연고로 화상을 풀 수 있어요.']],
  post:[['sys','마지막 수레가 뒷문을 빠져나갔다. 광장에는 불타는 기둥과 쓰러진 적들뿐이다.','bg_haranfire'],
        ['sera','사람들은 빠졌어. 그런데… 족장님이 안 보여.','bg_haranfire'],
        ['elder','족장님은 전사들을 데리고 산길을 막으러 가셨소. 무결 어른은 수련장에 혼자…','bg_haranfire'],
        ['leon','…스승님. 먼저 스승님께 가자. 수련장이 가까워.','bg_haranfire'],
        ['@aff',{danhwa:1,yul:1}]]},
 b3_3:{...AGE2c,mul:MB3,name:'마을 사람 피란',map:'m_farm',tint:'dusk',story:1,node:[1180,790],enemyLv:11,count:2,start:'farmGate',bgm:'haranfire',extraGroups:['ch1'],survive:75,surviveTxt:'피란 수레가 빠져나가기까지',
  objective:'밭길로 빠져나가는 피란 수레를 쫓는 적을 75초 동안 막으세요',win:'survive',
  groups:[{at:[600,300],aggro:9999,units:['h9_lancer','h9_lancer','h9_harcher']},{at:[1250,300],delay:12,units:['bk_axe','bk_axe','bk_sling']},
          {at:[600,300],delay:26,units:['bk_berserk','bk_berserk','h9_harcher']},{at:[1400,600],delay:40,units:['bk_spear','bk_spear','bk_shaman','bk_archer']},
          {at:[1250,300],delay:55,units:['bk_heavy','h9_lancer','h9_lancer','bk_archer']}],
  barks:[{at:'start',who:'hansoldier',text:'수레를 쫓아라! 한 놈도 산으로 보내지 마라!'},{at:30,who:'wolha',text:'기병부터! 수레를 따라잡는 건 말이야!'},{at:60,who:'elder',text:'(멀리서) 다 넘어갔소! 주원, 이제 됐소!'}],
  pre:[['sys','마을 뒤 밭길. 피란 수레 행렬이 산길로 느릿느릿 오른다. 그 뒤를 한나라 기병이 쫓아온다.','bg_haranfire'],
       ['hayun','저 속도로는 못 따돌려. 우리가 길목을 막아야 해.','bg_haranfire'],
       ['leon','여기서 막는다. 수레가 다 넘어갈 때까지!']],
  post:[['sys','마지막 수레가 산길 모퉁이 너머로 사라졌다. 밭은 짓밟혔지만 사람들은 살았다.','bg_haranfire'],
        ['yeonhwa','주원, 이제 수련장으로. 무결 어른이…','bg_haranfire'],
        ['@aff',{wolha:1,yeonhwa:1}]]},
 b3_4:{...AGE2c,mul:MB3,name:'스승 무결과 합류',map:'m_academy',tint:'night',story:1,node:[540,330],enemyLv:11,count:2,start:'acadGate',bgm:'lastchief',extraGroups:['ch1'],
  objective:'수련장에서 홀로 버티는 스승 무결과 함께 적을 물리치세요 (무결이 쓰러지면 져요)',win:'allDead',protectKey:'mugyeol',
  allies:[MUGYEOL([880,330])],
  groups:[{at:[880,480],aggro:9999,units:['bk_axe','bk_axe','bk_spear','bk_berserk']},{at:[500,330],aggro:9999,units:['bk_archer','bk_sling','bk_shaman']},
          {at:[1300,330],delay:15,units:['bk_heavy','bk_spear','h9_xbow','h9_xbow']},{at:[880,900],delay:32,units:['bk_berserk','bk_berserk','bk_axe','bk_archer']}],
  barks:[{at:'start',who:'headmaster',text:'왔느냐. 늦지는 않았다. …자, 보여 다오. 네가 배운 것을.'},{at:20,who:'headmaster',text:'허리! 허리가 먼저다, 주원!'},{at:40,who:'leon',text:'스승님, 뒤로! 제가 막아요!'},{at:41,who:'headmaster',text:'늙은이 걱정은 다 이기고 해라.'}],
  pre:[['sys','산속 수련장. 나무 울타리가 반쯤 부서지고, 연무장 한가운데 노인 하나가 목검을 든 채 서 있다. 발밑에 검은 뿔 부족 전사들이 쓰러져 있다.','bg_haranfire'],
       ['headmaster','…스물둘. 스물셋은 네 몫으로 남겨 두었다.','bg_haranfire'],
       ['leon','스승님!','bg_haranfire'],
       ['headmaster','(목검을 고쳐 쥐며) 인사는 나중에. 또 온다.']],
  post:[['headmaster','…됐다. 성년식 때보다는 낫구나. 아직 허리가 뜨지만.','bg_haranfire'],
        ['leon','스승님, 아버지는요? 마루 할머니는요?','bg_haranfire'],
        ['headmaster','고한은 전사들과 산길 어귀를 막고 있다. 마루 할멈은… 약초 움막에 갇혔다. 소뿔 놈들이 움막을 에워쌌어.','bg_haranfire'],
        ['headmaster','나는 고한에게 간다. 너는 할멈을 구해라. 그게 순서다.','bg_haranfire'],
        ['@aff',{sera:1}]]},
 b3_5:{...AGE2c,mul:MB3,name:'마루 할머니 구출',map:'m_hunter',tint:'night',story:1,node:[900,430],enemyLv:11,count:2,start:'hunterSW',bgm:'lastchief',extraGroups:['ch1'],
  objective:'약초 움막을 에워싼 검은 뿔 부족 무리를 물리치고 마루 할머니를 구하세요',win:'allDead',
  groups:[{at:[1000,420],aggro:9999,captain:{cls:'bk_heavy',name:'검은 뿔의 사냥 대장',hp:3.4,atk:1.15,scale:1.25},units:['bk_spear','bk_spear','bk_shaman']},
          {at:[700,300],aggro:300,units:['bk_axe','bk_axe','bk_sling']},{at:[1300,600],aggro:300,units:['bk_archer','bk_archer','bk_berserk']},
          {at:[500,700],delay:28,units:['bk_berserk','bk_axe','bk_sling','bk_shaman']}],
  barks:[{at:'start',who:'granny',text:'(움막 안에서) 이놈들아! 약초 밟지 마라! 그건 삼 년 묵은 거다!'},{at:20,who:'danhwa',text:'할머니는 멀쩡하시네… 목소리가 저렇게 크면.'},{at:40,who:'hayun',text:'무당부터 잡아! 저게 계속 살려 내!'}],
  pre:[['sys','사냥꾼 마을 어귀, 약초 움막. 횃불을 든 검은 뿔 부족 전사들이 움막을 빙 둘러쌌다.','bg_haranfire'],
       ['blackhorn','할망구, 나와! 곰 부족 약초꾼은 족장님이 산 채로 데려오라 하셨다!','bg_haranfire'],
       ['granny','(움막 안에서) 산 채로? 그럼 어디 한번 들어와 봐라. 문지방에 뭐 발라 놨는지 알고?','bg_haranfire'],
       ['leon','…할머니.','bg_haranfire']],
  post:[['granny','(움막 문을 열고 나오며) 늦었다, 이놈아. 삼 년 묵은 약초 반은 밟혔어.','bg_haranfire'],
        ['leon','할머니… 다치신 데는요?','bg_haranfire'],
        ['granny','내가 다칠 것 같으냐. …주원. 네 아비한테 가라. 지금 바로. 고한이 산길에서 혼자 버티고 있어. 무결이 갔다지만 둘로는 모자라.','bg_haranfire'],
        ['granny','그리고… 이걸 가져가라. (화상 연고 단지를 내민다) 불에 덴 데 바르면 돼. 오늘 밤은 길 테니.','bg_haranfire'],
        ['@aff',{danhwa:1,hayun:1}]]},
 b3_6:{...AGE2c,mul:MB3,name:'한나라와 손잡은 이웃 부족',map:'m_meadow',tint:'night',story:1,node:[1340,620],enemyLv:11,count:2,start:'meadowRoad',bgm:'lastchief',extraGroups:['ch1'],
  objective:'산길 어귀 들판을 메운 검은 뿔 부족 본대를 물리치세요',win:'allDead',
  groups:[{at:[900,300],aggro:9999,captain:{cls:'bk_berserk',name:'검은 뿔의 아들 작은 뿔',hp:3.6,atk:1.2,scale:1.25},units:['bk_berserk','bk_berserk','bk_shaman']},
          {at:[600,500],aggro:300,units:['bk_spear','bk_spear','bk_heavy']},{at:[1250,500],aggro:300,units:['bk_archer','bk_archer','bk_sling','bk_sling']},
          {at:[1450,250],delay:25,units:['bk_heavy','bk_heavy','bk_shaman','bk_axe']},{at:[300,300],delay:42,units:['bk_axe','bk_axe','bk_berserk','bk_archer']}],
  barks:[{at:'start',who:'blackhorn',text:'곰 부족의 땅은 오늘로 끝이다! 사냥터도, 강도, 다 소뿔의 것이다!'},{at:25,who:'kasha',text:'한나라 놈들이 안 보여. 더러운 일은 이놈들에게 다 시켰군.'},{at:45,who:'leon',text:'같은 산에서 사냥하던 사람들이… 왜!'}],
  pre:[['sys','밤 들판. 횃불 수백 개가 산길 어귀로 몰려든다. 모두 소뿔 깃발이다. 한나라 군은 뒤에서 지켜볼 뿐이다.','bg_hornden'],
       ['hayun','검은 뿔 본대야. 한나라가 앞장세운 거지. 저놈들 피로 하랑을 치고, 저놈들 손으로 아버님을…','bg_hornden'],
       ['leon','…막는다. 아버지한테 가는 길은 여기뿐이야.']],
  post:[['blackhorn','(쓰러진 채) 아버지… 검은 뿔 족장께서… 한나라가 약속했다… 하랑의 땅을 다 준다고…','bg_hornden'],
        ['seolhwa','땅을 준다고? 한나라가? …저놈들은 부족 하나 통째로 속은 거야.','bg_hornden'],
        ['sys','멀리 산길 쪽에서 곰 뿔피리가 길게 울렸다. 족장 고한의 신호다. 아직 살아 있다.','bg_hornden'],
        ['@sfx','bearhorn'],
        ['leon','아버지…!'],
        ['@aff',{kasha:1,seolhwa:1}]]},
 b3_7:{...AGE2c,mul:MB3,name:'족장의 마지막 싸움',map:'m_haranfire',tint:'night',story:1,node:[600,560],enemyLv:12,count:2,start:'fireB3',bgm:'lastchief',
  objective:'족장 고한과 함께 광장으로 몰려드는 한나라 군을 막으세요 (고한이 쓰러지면 져요)',win:'allDead',protectKey:'gohan',
  allies:[GOHAN([870,420],8,1.25),MUGYEOL([800,470])],
  groups:[{at:[640,330],aggro:9999,units:['h9_shield','h9_shield','h9_xbow','h9_xbow']},{at:[1120,420],aggro:9999,units:['h9_lancer','h9_lancer','h9_guard']},
          {at:[300,620],delay:16,units:['h9_firearch','h9_firearch','h9_lancer','bk_heavy']},{at:[1300,880],delay:30,captain:{cls:'h9_guard',name:'한나라 천인장',hp:3.5,atk:1.2,scale:1.25},units:['h9_guard','h9_guard','h9_shield']},
          {at:[640,330],delay:48,units:['h9_lancer','h9_lancer','h9_harcher','h9_harcher']},{at:[1120,420],delay:62,units:['bk_heavy','bk_heavy','bk_shaman','h9_xbow']}],
  barks:[{at:'start',who:'chief',text:'주원! 늦었다! …아니, 잘 왔다. 내 옆에 서라!'},{at:20,who:'chief',text:'하랑의 곰은 쓰러지지 않는다! 도끼를 들어라!'},{at:45,who:'headmaster',text:'고한! 피를 너무 흘렸다, 뒤로 빠져!'},{at:46,who:'chief',text:'족장이 뒤로 빠지는 법은 없다!'}],
  pre:[['sys','불타는 광장. 곰 토템 아래 족장 고한이 청동 도끼를 짚고 서 있다. 주위에 한나라 병사 수십이 쓰러져 있고, 고한의 옆구리에서 피가 흐른다.','bg_lastchief'],
       ['chief','…왕검성에서 역적이 됐다는 소문은 들었다. 믿지 않았다. 내 아들은 왕을 죽일 놈이 아니야.','bg_lastchief'],
       ['leon','아버지, 피가—','bg_lastchief'],
       ['chief','말은 이따 하자. 한나라 놈들이 다시 온다. 하랑의 곰이 둘이면 천 명도 막는다.','bg_lastchief'],
       ['@sfx','bearhorn']],
  post:[['sys','한나라 군이 물러갔다. 광장에 침묵이 내려앉았다. 고한이 도끼를 짚은 채 무릎을 꿇었다.','bg_lastchief'],
        ['chief','…됐다. 하랑은 지켰다. 사람들은… 살았지?','bg_lastchief'],
        ['leon','살았어요. 다 살았어요. 아버지, 일어나세요. 할머니한테—','bg_lastchief'],
        ['chief','(웃으며) 마루 할멈 약초로도 안 되는 게 있다, 주원.','bg_lastchief'],
        ['sys','그때, 광장 너머에서 다시 말발굽 소리가 울렸다. 마지막 돌격이다.','bg_lastchief']]},
 b3_8:{...AGE2c,mul:MB3,name:'아버지의 죽음',map:'m_haranfire',tint:'night',story:1,node:[750,660],enemyLv:12,count:2,start:'fireB3',bgm:'lastchief',survive:80,surviveTxt:'마지막 돌격이 끝나기까지',
  objective:'쓰러진 고한 곁을 80초 동안 지키세요 (고한이 쓰러지면 져요 — 고한은 움직이지 못해요)',win:'survive',protectKey:'gohan',still:'gohan',
  allies:[GOHAN([870,560],14,.3)],
  groups:[{at:[640,330],aggro:9999,units:['h9_lancer','h9_lancer','h9_lancer','h9_harcher']},{at:[1120,420],aggro:9999,units:['h9_guard','h9_shield','h9_xbow']},
          {at:[300,620],delay:14,units:['h9_lancer','h9_lancer','h9_firearch','h9_firearch']},{at:[1300,880],delay:28,units:['h9_guard','h9_guard','h9_lancer','h9_harcher']},
          {at:[640,330],delay:42,units:['bk_berserk','bk_berserk','bk_heavy','bk_shaman']},{at:[1120,420],delay:56,captain:{cls:'h9_guard',name:'한나라 선봉장',hp:3.6,atk:1.25,scale:1.3},units:['h9_guard','h9_lancer','h9_lancer']},
          {at:[300,620],delay:68,units:['h9_harcher','h9_harcher','h9_lancer','h9_lancer']}],
  barks:[{at:'start',who:'leon',text:'아무도 아버지 곁에 못 간다! 아무도!'},{at:25,who:'chief',text:'(앉은 채) …잘 싸운다, 내 아들.'},{at:50,who:'sera',text:'기병이 또 와! 주원, 뒤!'},{at:70,who:'headmaster',text:'마지막이다! 버텨라!'}],
  pre:[['sys','고한은 토템 아래 앉은 채 도끼를 무릎에 얹었다. 일어서지 못한다.','bg_lastchief'],
       ['chief','…내 옆에 서지 마라. 앞에 서라. 족장은 그렇게 지키는 거다.','bg_lastchief'],
       ['leon','…네, 아버지.'],
       ['sys','버티기 — 80초 동안 고한을 지키세요. 고한은 움직이지 못하니 적이 가까이 못 오게 막아야 해요.']],
  post:[['sys','말발굽 소리가 멀어졌다. 새벽이 오고 있었다. 주원은 도끼를 내던지고 아버지 곁에 무릎을 꿇었다.','bg_lastchief'],
        ['chief','…주원. 들어라. 이제 말할 때가 됐다.','bg_lastchief'],
        ['chief','너는 내 핏줄이 아니다. 스물두 해 전 봄, 강가에서 너를 주웠다. 버들가지로 엮은 바구니에… 해 같은 무늬가 새겨진 알껍질 조각과 함께.','bg_lastchief'],
        ['leon','…아버지?','bg_lastchief'],
        ['chief','네 어미는 부여에 있다. 강가 사람들이 그러더구나. 부여 궁에 물의 딸이 갇혔다고… 이름은, 유화.','bg_lastchief'],
        ['chief','가거라. 하랑은… 이제 네 것이고, 네 것이 아니다. 곰은 산을 지키지만… 너는, 더 큰 것을 지켜야 할 놈이다.','bg_lastchief'],
        ['sys','고한의 손이 주원의 뺨에서 흘러내렸다. 하랑의 족장 고한이 숨을 거두었다.','bg_lastchief'],
        ['@sfx','deathbell'],
        ['leon','…아버지. 아버지!','bg_lastchief'],
        ['@aff',{sera:1,yeonhwa:1,hayun:1,danhwa:1,yul:1}]]},
 b3_9:{...AGE2c,mul:MB3,name:'장례와 족장 계승',map:'m_burialhill',story:1,node:[1200,290],enemyLv:12,count:2,start:'hillB3',bgm:'funeral',
  objective:'고인돌 언덕의 장례를 덮친 한나라 잔당과 검은 뿔 척후를 물리치세요',win:'allDead',
  allies:[MUGYEOL([850,520])],
  groups:[{at:[560,250],aggro:9999,units:['bk_axe','bk_axe','bk_archer','bk_sling']},{at:[1140,250],aggro:9999,units:['h9_lancer','h9_lancer','h9_xbow']},
          {at:[300,700],delay:20,units:['bk_berserk','bk_berserk','bk_shaman','bk_spear']},{at:[1200,760],delay:36,captain:{cls:'h9_guard',name:'한나라 잔당 백인장',hp:3.2,atk:1.15,scale:1.25},units:['h9_guard','h9_shield','h9_xbow']}],
  barks:[{at:'start',who:'blackhorn',text:'곰 족장이 죽었다! 곰 부족은 끝이다! 토템을 넘어뜨려라!'},{at:15,who:'leon',text:'…장례를 치르는 언덕이다. 여기서 피를 보게 하다니.'},{at:35,who:'granny',text:'돌 하나도 못 건드린다! 주원, 저놈들을 쫓아내!'}],
  pre:[['sys','새벽, 고인돌 언덕. 하랑 사람들이 돌을 하나씩 쌓아 올리고, 장작 위에 곰 가죽에 싸인 고한이 눕혀졌다.','bg_funeral'],
       ['@sfx','funeraldrum'],
       ['granny','(불을 붙이며) 고한아… 네 아비도, 네 할아비도 여기 누웠다. 잘 가거라.','bg_funeral'],
       ['@sfx','stonepile'],
       ['sys','연기가 하늘로 곧게 올랐다. 그때 언덕 아래에서 함성이 터졌다. 한나라 잔당과 검은 뿔 척후가 장례를 덮친 것이다.','bg_funeral'],
       ['leon','…오늘만은. 오늘만은 참으려 했다.']],
  post:[['sys','적이 물러가고, 장작은 다 탔다. 마루 할머니가 고한의 청동 머리띠를 주원의 이마에 둘렀다.','bg_heirclaim'],
        ['granny','하랑의 족장 고주원. 곰의 산이 너를 안다.','bg_heirclaim'],
        ['harang','족장! 족장! 족장!','bg_heirclaim'],
        ['headmaster','(작은 소리로) …고한이 네게 한 말, 들었다. 부여로 갈 테냐.','bg_heirclaim'],
        ['leon','갑니다. 그 전에… 검은 뿔부터요. 아버지를 죽인 건 한나라의 창이지만, 길을 연 건 저놈입니다.','bg_heirclaim'],
        ['headmaster','그래. 그게 족장의 첫 일이다. 산 너머 소뿔 진영. 내가 길을 안다.','bg_heirclaim'],
        ['@aff',{sera:1,seolhwa:1}]]},
 b3_10:{...AGE2c,mul:[2.1,2.15],name:'배신 부족장 검은 뿔',map:'m_hornden',tint:'night',story:1,node:[1540,330],enemyLv:12,bossLv:14,count:2,start:'denB3',bgm:'blackhornbgm',
  objective:'소뿔 진영의 족장 검은 뿔을 쓰러뜨리세요 — ① 망치 내려찍기 ② 소뿔 나팔로 증원 + 중장병 방패진 ③ 광폭 뿔 돌진',win:'bossDead',
  groups:[{at:[870,330],aggro:600,captain:{cls:'geomppul',name:'배신 부족장 검은 뿔',hp:5.0,atk:1.15,sheet:'g_geomppul',pt:'p_geomppul',scale:1.34},units:['bk_heavy','bk_heavy']},
          {at:[500,420],aggro:300,units:['bk_spear','bk_spear','bk_shaman']},{at:[1250,420],aggro:300,units:['bk_archer','bk_archer','bk_sling']},
          {at:[350,800],delay:30,units:['bk_berserk','bk_berserk','bk_axe']},{at:[1400,800],delay:30,units:['bk_axe','bk_axe','bk_shaman']}],
  barks:[{at:'start',who:'geomppul',text:'곰 새끼가 머리띠를 둘렀구나. 네 아비 목도 그 띠째로 꺾어 주마!'},{at:'boss66',who:'geomppul',text:'소뿔아, 나팔을 불어라! 친위병, 방패를 세워!'},
         {at:'boss33',who:'geomppul',text:'크아아! 한나라고 뭐고 다 필요 없다! 네놈만 죽이면 돼!'},{at:'boss15',who:'leon',text:'아버지의 도끼가 네 머리 위에 있다, 검은 뿔!'}],
  pre:[['sys','산 너머 소뿔 진영. 횃불 아래 커다란 소 해골이 걸린 기둥이 솟아 있고, 한나라 깃발이 소뿔 깃발 옆에 나란히 꽂혀 있다.','bg_hornden'],
       ['geomppul','왔느냐, 고한의 아들. …아니, 고한의 주워 온 놈.','bg_hornden'],
       ['leon','…네가 어떻게 그걸.','bg_hornden'],
       ['geomppul','산에 비밀이 어디 있느냐. 강가 사람들이 다 봤다. 곰 부족 족장이 남의 핏줄을 아들이라 키우는 꼴을.','bg_hornden'],
       ['geomppul','한나라가 약속했다. 곰 부족 땅은 다 소뿔의 것이라고. 사냥터도, 강도, 소금길도. 네 아비가 평생 내게 안 준 것들을!','bg_hornden'],
       ['leon','한나라는 아무것도 안 준다. 네 부족을 앞세워 피를 흘리게 하고, 다음엔 네 땅을 가져갈 거다.','bg_hornden'],
       ['geomppul','(망치를 들며) 닥쳐라. 아비 뒤를 따라가게 해 주마.','bg_hornden'],
       ['@sfx','oxhorn']],
  post:[['geomppul','(쓰러진 채) 크윽… 소뿔은… 소뿔은 어떻게 되는 거냐…','bg_hornden'],
        ['leon','한나라는 쓸모없어진 부족을 버린다. 네가 아니라 네 부족 사람들이 불쌍해서… 살려 둔다. 돌아가서 전해라. 소뿔의 땅은 소뿔의 것이라고.','bg_hornden'],
        ['geomppul','……곰 부족 놈이… 끝까지 곰 부족답구나.','bg_hornden'],
        ['sys','주원은 검은 뿔의 망치를 들고 소 해골 기둥 아래 내려놓았다. 소뿔 전사들이 하나둘 무기를 버렸다.','bg_hornden'],
        ['sera','…주원. 이제 어디로?','bg_heirclaim'],
        ['leon','부여. 아버지가 마지막에 남긴 이름이 있어. …유화.','bg_heirclaim'],
        ['headmaster','부여 왕 금와의 궁은 멀다. 그리고 그곳엔 대소라는 왕자가 있다. 조심해라.','bg_heirclaim'],
        ['sys','2장 3막 「하랑의 불길」 완료!\n고향을 지켰지만 아버지를 잃은 주원은 하랑의 족장이 되어, 어머니의 이름을 품고 부여로 떠납니다.\n4막 「금와의 궁」은 준비 중이에요. 보조 전투로 계속 장수와 병사를 키울 수 있어요.','bg_heirclaim']]},
 s_b3_ash:{...AGE2c,mul:MB3,name:'잿더미 수색',map:'m_haranfire',side:1,unlock:'b3_2',node:[330,470],enemyLv:11,count:2,start:'fireB3',bgm:'haranfire',
  objective:'불탄 마을을 뒤지는 한나라 약탈병과 소뿔 전사를 쫓아내세요',win:'allDead',
  groups:[{at:[640,330],aggro:300,units:['h9_lancer','h9_engineer','bk_axe','bk_sling']},{at:[1120,420],aggro:300,units:['bk_spear','bk_archer','h9_xbow']},
          {at:[1300,880],delay:20,units:['bk_heavy','bk_axe','bk_shaman','h9_lancer']}],
  pre:[['sys','불이 꺼진 하랑. 잿더미 사이로 약탈병들이 남은 곡식을 뒤지고 있다.']],post:[['sys','약탈병을 쫓아냈다. 잿더미 속에서 쓸 만한 것들을 찾았다.']]},
 s_b3_scout:{...AGE2c,mul:MB3,name:'검은 뿔 척후',map:'m_hunter',tint:'night',side:1,unlock:'b3_6',node:[1420,470],enemyLv:11,count:2,start:'hunterC',bgm:'lastchief',extraGroups:['ch1'],
  objective:'사냥꾼 마을로 숨어드는 검은 뿔 척후대를 모두 잡으세요',win:'allDead',
  groups:[{at:[700,300],aggro:280,units:['bk_archer','bk_archer','bk_sling']},{at:[1300,600],aggro:280,units:['bk_berserk','bk_axe','bk_shaman']},
          {at:[500,700],delay:18,units:['bk_spear','bk_spear','bk_heavy','bk_archer']}],
  pre:[['sys','밤, 사냥꾼 마을. 검은 뿔 척후가 횃불도 없이 숨어든다.']],post:[['sys','척후를 모두 잡았다. 소뿔 진영의 위치를 알아냈다.']]},
});
const B3_IDS=['b3_1','b3_2','b3_3','b3_4','b3_5','b3_6','b3_7','b3_8','b3_9','b3_10'];
B3_IDS.forEach(id=>{BATTLES[id].story=1});
['s_b3_ash','s_b3_scout'].forEach(id=>{BATTLES[id].side=true});
CHAPTERS.push({jang:2,no:3,name:'하랑의 불길',map:'map_b3',hub:[560,980],age:'prime',story:B3_IDS.slice(),side:['s_b3_ash','s_b3_scout'],extraGroups:['ch1']});
if(typeof ACT_BOSS!=='undefined')ACT_BOSS.add('b3_10');
(function(){if(typeof lvAtIdx!=='function')return;const base=120;
  B3_IDS.forEach((id,s)=>{BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+s))});BATTLES.b3_10.bossLv=BATTLES.b3_10.enemyLv+2;
  ['s_b3_ash','s_b3_scout'].forEach(id=>BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+5)-1))})();
/* 2막 끝 안내 */
(function(){const p=BATTLES.b2_10&&BATTLES.b2_10.post;if(p){const l=p[p.length-1];if(l&&/준비 중/.test(l[1]))l[1]=l[1].replace(/3막 「하랑의 불길」은 준비 중이에요\.[^\n]*/,'이어서 3막 「하랑의 불길」로 가요.')}})();
const _showMapB3=showMap;showMap=function(...a){const r=_showMapB3(...a);try{const ch=CHAPTERS[typeof withTierView==='function'?withTierView(()=>curChapter()):curChapter()];
  if(ch&&ch.jang===2&&ch.no===3&&typeof music==='function')music('funeral')}catch(e){}return r};

/* ---------- 아군 대장(고한·무결): 쓰러지면 패배 · 고한은 8진도에서 움직이지 않음 ---------- */
const _newBattleB3=newBattle;newBattle=function(id){_newBattleB3(id);const def=BATTLES[id];if(!W||!def||!def.allies)return;
  def.allies.forEach(a=>{const c=a.captain;if(!c||!c.key)return;const u=W.units.find(x=>x.npcAlly&&x.bossName===c.name);if(u){u.npcGen=c.key;u.r=22;
    if(def.still===c.key){u._home=[u.x,u.y];u.still=true}}});
  if(id==='b3_7'||id==='b3_8')setTimeout(()=>sfx('bearhorn'),800);
  if(id==='b3_2'||id==='s_b3_ash')setTimeout(()=>sfx('roofcollapse'),600);
  if(id==='b3_9')setTimeout(()=>sfx('funeraldrum'),900);
  if(id==='b3_10')setTimeout(()=>sfx('oxhorn'),700)};
const _checkEndB3=checkEnd;checkEnd=function(){if(W&&!W.over&&W.def&&W.def.protectKey){const K=W.units.find(u=>u.npcGen===W.def.protectKey);
    if(K&&K.dead){pushText(K.x,K.y-60,`${K.bossName}이 쓰러졌다!`,'#ff6060',1);endBattle(false);return}}return _checkEndB3()};
const _updateB3=update;update=function(dt){_updateB3(dt);try{if(!W||W.over)return;
  for(const u of W.units){if(u.dead||!u.npcAlly)continue;
    if(u.still&&u._home){u.moving=false;u.path=null;u.x=u._home[0];u.y=u._home[1]}
    /* 고한: 8초마다 도끼 회전 베기 · 무결: 6초마다 초승달 베기 */
    if(u.npcGen==='gohan'&&!u.still){u.sweepT=(u.sweepT==null?5:u.sweepT)-dt;if(u.sweepT<=0&&W.units.some(e=>!e.dead&&e.team===1&&dist(e,u)<90)){u.sweepT=8;u.skillAnim=.6;sfx('hit5');
      if(IMG.fx_o)spFx('fx_o',3,u.x,u.y-20,170,.6,{a:.9});for(const e of W.units)if(!e.dead&&e.team===1&&dist(e,u)<95)damage(u,e,atkOf(u)*1.6)}}
    if(u.npcGen==='mugyeol'){u.cutT=(u.cutT==null?4:u.cutT)-dt;if(u.cutT<=0){const t=W.units.filter(e=>!e.dead&&e.team===1&&dist(e,u)<110).sort((a,b)=>b.hp-a.hp)[0];
      if(t){u.cutT=6;u.skillAnim=.5;sfx('swordhit');if(IMG.fx_o)spFx('fx_o',5,t.x,t.y-16,120,.4,{a:.9});damage(u,t,atkOf(u)*2.2)}}}}
  /* 8막 불길 효과를 3막 불타는 마을에서도: fx_o 2줄(들보 떨어짐)로 덧칠 */
  if(W.fires8&&W.bid==='b3_2'&&IMG.fx_o){for(const f of W.fires8){f.fo=(f.fo||0)-dt;if(f.fo<=0){f.fo=2.6;if(Math.random()<.35){spFx('fx_o',1,f.x,f.y-50,150,.8,{a:.8});if(Math.random()<.3)sfx('beamfall')}}}}
}catch(e){}};

/* ---------- 아이템 ---------- */
(function(){const X=[['x_b3_gohanaxe','weapon','gsword','고한의 청동 도끼',{atkPct:14,crit:6,critDmg:18,hpPct:8,allAtk:2},'하랑 족장 고한이 평생 들었던 청동 도끼. 곰 발바닥이 새겨져 있다. 아버지의 유품.',5,[0,0]],
  ['x_b3_headband','acc','amulet','하랑 족장의 머리띠',{hpPct:8,dmgRed:4,allAtk:2,counter:6},'곰 무늬가 새겨진 청동 머리띠. 하랑 족장의 표식. 이제 주원의 것이다.',5,[1,0]],
  ['r_b3_bearclaw','acc','amulet','곰발톱 목걸이',{atkPct:8,crit:5,lifesteal:4},'곰발톱 다섯 개를 가죽끈에 꿴 목걸이. 하랑 전사의 긍지.',4,[2,0]],
  ['x_b3_hammer','weapon','polearm','검은 뿔의 소뿔 망치',{atkPct:12,critDmg:20,armorPen:8,spd:-4},'검은 뿔이 휘두르던 청동 망치. 머리에 검은 소뿔이 박혀 있다. 무겁고 느리지만 맞으면 쓰러진다.',5,[3,0]],
  ['x_b3_hornhelm','armor','plate','소 해골 투구',{hpPct:10,def:6,dmgRed:4,counter:5},'검은 소 해골로 만든 뿔 투구. 적의 눈길을 끈다.',4,[0,1]],
  ['x_b3_woodsword','weapon','sword','무결의 목검',{atkPct:10,aspd:10,crit:8,eva:4},'스승 무결이 평생 쓴 참나무 목검. 날이 없는데도 쇠보다 아프다.',4,[1,1]],
  ['r_b3_totem','acc','amulet','곰 토템 부적',{hpPct:6,regen:6,dmgRed:3},'곰 모양으로 깎은 나무 부적. 하랑의 산이 지켜 준다.',4,[3,1]]];
  for(const [id,slot,type,name,mods,desc,grade,ic] of X){const B=itemBase(slot,type,12);const m={...mods};
    ITEMS[id]={name,slot,type,grade,price:0,mods:{...B.mods,...m},fixed:m,desc,special:true,ilvl:12,icon:['icons_b3',ic[0],ic[1]]}}})();
CONS.burnsalve={name:'화상 연고',price:180,battle:true,desc:'아군 전체 화상을 풀고 체력 15% 회복 · 8초 동안 받는 불 피해 반감'};
const _iconOfB3=iconOf;iconOf=function(id){if(id==='burnsalve')return['icons_b3',2,1];return _iconOfB3(id)};
const _useConsB3=useCons;useCons=function(id){if(id!=='burnsalve')return _useConsB3(id);
  if(!W||W.over||(S.cons[id]||0)<=0||W.consCd>0)return false;const C=ctrlGen();if(!alive(C))return false;sfx('heal');
  W.fx.push({k:'ring',x:C.x,y:C.y-10,t:0,c:'#b8ff9a',r:320});
  for(const a of W.units)if(!a.dead&&a.team===0){a.hp=Math.min(a.maxhp,a.hp+a.maxhp*.15);a.burnT=0;addBuff(a,'dmgRed',20,8,'salve')}
  S.cons[id]--;W.consCd=1.2;saveGame();return true};
const B3_GIFT={b3_5:['r_b3_totem'],b3_8:['x_b3_gohanaxe'],b3_9:['x_b3_headband','r_b3_bearclaw'],b3_4:['x_b3_woodsword'],b3_10:['x_b3_hornhelm']};
const B3_CONS={b3_5:{burnsalve:3},b3_2:{burnsalve:2},s_b3_ash:{burnsalve:1},s_b3_scout:{burnsalve:1}};
const _battleRewardsB3=battleRewards;battleRewards=function(win){const id=W&&W.bid,first=id&&!isCleared(id);const rep=_battleRewardsB3(win);
  if(win&&first&&B3_GIFT[id]){B3_GIFT[id].forEach(it=>{grantItem(it);rep.drops.push('★ '+ITEMS[it].name)});saveGame()}
  if(win&&B3_CONS[id]&&(first||BATTLES[id].side)){for(const k in B3_CONS[id]){S.cons[k]=(S.cons[k]||0)+B3_CONS[id][k];rep.drops.push(`${CONS[k].name} ×${B3_CONS[id][k]}`)}saveGame()}return rep};
window.addEventListener('load',()=>{try{if(typeof SIG_ITEM!=='undefined')SIG_ITEM.b3_10='x_b3_hammer'}catch(e){}});
/* 족장 계승: 9진도 뒤 주원 칭호 */
(function(){function chiefTitle(){try{if(typeof isCleared==='function'&&isCleared('b3_9')&&GEN.leon&&!/족장/.test(GEN.leon.title||''))GEN.leon.title='하랑의 족장'}catch(e){}}
  window.addEventListener('load',chiefTitle);const _br=battleRewards;battleRewards=function(win){const r=_br(win);chiefTitle();return r}})();

/* ---------- 보스 단계 ---------- */
Object.assign(BP,{
 b3_10:[{n:'망치 내려찍기',t:'5초마다 망치를 내리찍어 둘레에 충격파를 일으켜요 — 붉은 원에서 비키세요',zones:{every:5,n:1,r:95,mul:1.6,col:'#ffb060',fx:['fx_o',0],onBoss:1}},
        {n:'소뿔 나팔 · 방패진',t:'소뿔 나팔로 20초마다 전사를 불러요 — 뿔 투구 중장병 둘이 지키는 동안 받는 피해 70% 감소. 중장병부터!',summon:{every:20,list:['bk_berserk','bk_axe','bk_shaman'],max:4},guard:{cls:'bk_heavy',n:2}},
        {n:'광폭 뿔 돌진',t:'광폭 — 6초마다 일직선 뿔 돌진(붉은 선) + 망치 충격파가 계속돼요',berserk:1,charge:{every:6,mul:1.7},zones:{every:7,n:2,r:80,mul:1.3,col:'#ffb060',fx:['fx_o',0]}}],
});
if(typeof Z_SFX!=='undefined')Z_SFX.b3_10='hammerslam';
BOSS_UNIQ.geomppul={n:'소뿔 돌진',d:'검은 소뿔 기운을 두르고 일직선으로 들이받아요',g:'🐂'};
/* 충격파 장판이 보스 발밑에 생기도록 · 돌진 효과 */
const _updateB3b=update;update=function(dt){_updateB3b(dt);try{if(!W||W.over||W.bid!=='b3_10')return;const B=W.boss;if(!B||B.dead)return;
  for(const z of W.zones){if(z.team===1&&!z._b3&&z.r>=80&&dist(z,B)<260){z._b3=1;if((B.bp&&B.bp.p||1)===1){z.x=B.x;z.y=B.y}}}
  if(B.bp&&B.bp.ch&&!B.bp.ch._fx){B.bp.ch._fx=1;sfx('oxhorn');if(IMG.fx_o)spFx('fx_o',4,B.x,B.y-24,190,.7,{a:.9})}}catch(e){}};
