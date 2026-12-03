"use strict";
/* =====================================================================
   10막 「흑철의 그림자」 겨울판 — 체험판 c1_* 전투를 같은 번호로 새로 짬(저장 기록 유지)
   흰 망토 매복 대장 백랑 · 언 강 · 투석기 · 총대장 공손도(도망) · 가면 검객 달래 · 충차 · 창장 카샤
   ===================================================================== */
(function(){const L={map10:'jpg',m_snowforest:'jpg',m_winterfort:'jpg',m_frozenriver:'jpg',m_snowroad:'jpg',m_ironcamp:'jpg',m_ironyard:'jpg',m_irongate:'jpg',
  bg_snowforest:'jpg',bg_winterfort:'jpg',bg_frozenriver:'jpg',bg_snowroad:'jpg',bg_ironcamp:'jpg',bg_ironyard_night:'jpg',bg_irongate:'jpg',bg_ironhall:'jpg',bg_icecamp:'jpg',bg_kasha_surrender:'jpg',
  g_gongsondo:'png',g_baekrang:'png',g_dallae_mask:'png',t_han10:'png',t_mon10:'png',fx_l:'jpg',icons_10:'png'};
  for(const k of ['gongsondo','baekrang','dallae_mask']){L['p_'+k]='jpg';L['pl_'+k]='jpg'}
  for(const k in L){const src=`assets/${k}.${L[k]}`;ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=src}})();

/* ---------- 소리 ---------- */
Object.assign(BGM_FILES,{winter:'bgm_act10v2#3,109.667',icebattle:'bgm_act10v2#112.667,289.022',ironfort:'bgm_act10v2#292.022,412.394',kashabgm:'bgm_act10v2#415.394,517.794'});
Object.assign(SFXS,{icebreak:['icebreak'],catapult:['catapult'],ramhit:['ramhit'],gatefall:['gatefall'],snowcrunch:['snowcrunch'],hanhorn:['hanhorn'],swordclash:['swordclash'],sledbell:['sledbell']});
if(typeof SFX_GAIN!=='undefined')Object.assign(SFX_GAIN,{icebreak:.6,catapult:.55,ramhit:.65,gatefall:.75,snowcrunch:.45,hanhorn:.6,swordclash:.55,sledbell:.5});

/* ---------- 병종 ---------- */
Object.assign(CLS,{
  h10_scout:{name:'흰 망토 척후',hp:200,atk:19,def:3,rng:30,cd:.75,spd:94,kind:'melee'},
  h10_sarcher:{name:'설원 궁수',hp:170,atk:18,def:2,rng:200,cd:1.5,spd:72,kind:'ranged',proj:'arrow'},
  h10_spear:{name:'겨울 창병',hp:250,atk:19,def:6,rng:46,cd:1.05,spd:62,kind:'melee'},
  h10_xbow:{name:'겨울 쇠뇌병',hp:180,atk:21,def:4,rng:210,cd:1.8,spd:58,kind:'ranged',proj:'arrow'},
  h10_ishield:{name:'흑철 방패병',hp:420,atk:17,def:13,rng:30,cd:1.2,spd:50,kind:'melee'},
  h10_crew:{name:'투석병',hp:200,atk:18,def:3,rng:170,cd:2.2,spd:56,kind:'ranged',proj:'ball',splash:30},
  h10_heavy:{name:'흑철 도끼 친위병',hp:460,atk:25,def:13,rng:42,cd:1.35,spd:52,kind:'melee'},
  m10_wolf:{name:'설원 흑요석 늑대',hp:210,atk:18,def:3,rng:28,cd:.8,spd:100,kind:'melee'},
  m10_bear:{name:'흑요석 검은 곰',hp:620,atk:28,def:10,rng:36,cd:1.4,spd:60,kind:'melee'},
  m10_imp:{name:'얼음 도깨비',hp:170,atk:16,def:3,rng:40,cd:1.0,spd:78,kind:'melee'},
  m10_boar:{name:'서리 멧돼지',hp:340,atk:22,def:7,rng:30,cd:1.2,spd:86,kind:'melee'},
  cata10:{name:'투석기',hp:520,atk:0,def:8,rng:1,cd:99,spd:0,kind:'melee'},
  r10_ram:{name:'충차',hp:900,atk:0,def:14,rng:1,cd:99,spd:40,kind:'melee'},
  baekrang:{name:'매복 대장 백랑',hp:300,atk:24,def:7,rng:34,cd:.75,spd:92,kind:'melee'},
  gongsondo:{name:'흑철 요새 총대장 공손도',hp:380,atk:20,def:10,rng:36,cd:1.2,spd:60,kind:'melee'},
  dallae_m:{name:'가면 검객',hp:340,atk:27,def:8,rng:38,cd:.65,spd:96,kind:'melee'},
});
ROW.han10={h10_scout:0,h10_sarcher:1,h10_spear:2,h10_xbow:3,h10_ishield:4,h10_crew:5,h10_heavy:6};
ROW.mon10={m10_wolf:0,m10_bear:1,m10_imp:2,m10_boar:3,cata10:4,r10_ram:5};
Object.assign(UNIT_R,{h10_ishield:21,h10_heavy:23,m10_bear:26,m10_boar:22,cata10:30,r10_ram:32});
Object.assign(CLS_INFO,{
  h10_scout:{role:'근접',desc:'흰 망토로 눈 속에 숨는 한나라 척후. 빠르게 파고들어요.'},h10_sarcher:{role:'원거리',desc:'흰 망토를 두른 설원 궁수.'},
  h10_spear:{role:'근접',desc:'털모자를 쓴 겨울 창병.'},h10_xbow:{role:'원거리',desc:'큰 쇠뇌를 든 겨울 병사.'},h10_ishield:{role:'방어',desc:'검은 쇠 방패를 든 흑철 요새 보병.'},
  h10_crew:{role:'원거리',desc:'돌을 던지는 투석병. 맞으면 느려져요.'},h10_heavy:{role:'방어',desc:'흑철 찰갑에 큰 도끼를 든 친위병.'},
  m10_wolf:{role:'근접',desc:'흑요석이 돋은 흰 늑대.'},m10_bear:{role:'방어',desc:'흑요석에 물든 검은 곰. 아주 단단해요.'},m10_imp:{role:'근접',desc:'얼음 창을 든 도깨비. 맞으면 느려져요.'},
  m10_boar:{role:'근접',desc:'서리 낀 멧돼지.'},cata10:{role:'과녁',desc:'흑철 요새의 투석기. 부수면 돌이 멈춰요.'},r10_ram:{role:'호위',desc:'성문을 부술 아군 충차.'},
});
const _makeUnitA10=makeUnit;makeUnit=function(o){const u=_makeUnitA10(o);const c=o.cls;
  if(!o.gen&&c){
    if(ROW.han10[c]!==undefined){u.sheet='t_han10';u.row=ROW.han10[c];u.mon=false}
    else if(ROW.mon10[c]!==undefined){u.sheet='t_mon10';u.row=ROW.mon10[c];u.mon=true;if(c==='cata10')u.cata10=true}}
  return u};

/* ---------- 대화 인물 ---------- */
Object.assign(SPEAK,{gongsondo:['흑철 요새 총대장 공손도','p_gongsondo'],baekrang:['매복 대장 백랑','p_baekrang'],dallae_mask:['가면 검객','p_dallae_mask'],han10:['한나라 병사',null]});
['gongsondo','baekrang','dallae_mask'].forEach(k=>ST_KEYS.add(k));

/* ---------- 시작 위치 (1728×1152) ---------- */
const SP10=(x,y)=>[[x,y],[x+48,y-20],[x-48,y+20],[x+62,y+27],[x-14,y-48],[x+103,y],[x-82,y-27],[x+27,y+62],[x-55,y+68],[x+116,y+48]];
Object.assign(START,{snowf10:SP10(760,1000),wfort10:SP10(860,700),friver10:SP10(860,980),sroad10:SP10(260,1030),icamp10:SP10(866,1040),iyard10:SP10(875,1040),igate10:SP10(866,1050)});
const CATA10=[[205,451],[875,383],[1545,451]];
const RAM10={from:[866,1090],to:[868,430]};
const M10=[2.45,2.5];
const MARO10=(at,hp=4)=>({at,captain:{cls:'maro_t',name:'수비대장 마로',key:'maro',hp,atk:1.2,sheet:'g_maro',scale:1.26},units:['sword','sword','xbow']});
const SONGGOL10=(at,hp=3.5)=>({at,captain:{cls:'songgol_t',name:'사냥꾼 우두머리 송골',key:'songgol',hp,atk:1.3,sheet:'g_songgol',scale:1.26},units:['xbow','xbow']});
const SEONGGI10=(at,hp=4.5)=>({at,captain:{cls:'seonggi_t',name:'요동성 장수 성기',key:'seonggi',hp,atk:1.2,sheet:'g_seonggi',scale:1.3},units:['heavy','sword','xbow']});

/* ---------- 10막 전투 (c1_* 번호 그대로) ---------- */
Object.assign(BATTLES,{
 c1_1:{mul:M10,name:'국경 순찰',map:'m_snowforest',snow:1,story:1,node:[273,820],enemyLv:9,count:2,start:'snowf10',bgm:'winter',
  objective:'첫눈 내린 숲에 숨어든 흰 망토 척후를 모두 물리치세요',win:'allDead',
  groups:[{at:[700,450],aggro:300,units:['h10_scout','h10_scout','h10_sarcher']},{at:[1200,350],aggro:300,units:['h10_scout','h10_sarcher','m10_wolf']},
          {at:[400,300],aggro:280,units:['m10_wolf','m10_wolf','h10_scout']},{at:[860,60],delay:30,units:['h10_scout','h10_scout','h10_sarcher','h10_sarcher']},
          {at:[1500,700],delay:60,units:['m10_wolf','m10_wolf','h10_spear','h10_scout']}],
  barks:[{at:'start',who:'hayun',text:'발자국이 눈에 덮이기 전에 따라가!'},{at:15,who:'seolhwa',text:'저 눈 더미… 숨 쉬는 눈 더미야.'},{at:31,who:'sera',text:'흰 옷이라 안 보여! 눈 위로 그림자만 봐!'}],
  pre:[['sys','첫눈이 내렸다. 오량을 물리친 지 한 달. 국경 숲이 하얗게 덮였다.','bg_snowforest'],
       ['songgol','수비대장. 어젯밤 숲에 발자국이 생겼소. 사람 발자국인데… 누가 일부러 눈을 덮어 지운 흔적도 있소.','bg_snowforest'],
       ['hayun','(나뭇가지에 걸린 흰 천을 집으며) 흰 망토 조각이야. 눈 속에 숨으려고 흰 옷을 입었어.','bg_snowforest'],
       ['leon','강이 얼기 시작했어. 오량이 말한 겨울이 왔어.','bg_snowforest'],
       ['sys','순찰 — 흰 망토 척후는 눈 속에 숨어 있다가 다가가면 튀어나와요. 늑대도 함께 다녀요.']],
  post:[['sys','마지막 척후가 쓰러졌다. 품에서 얼음 강의 지도가 나왔다. 얼음이 두꺼운 곳마다 표시가 되어 있다.','bg_snowforest'],
        ['yeonhwa','강을 건널 길을 고르고 있었어요. 얼음이 다 얼면… 한꺼번에 건너올 거예요.','bg_snowforest'],
        ['songgol','이 발자국들, 숲 안쪽으로 더 이어지오. 한 놈은 아직 숲에 있소. 발자국이 아주 가볍고 깊이가 일정하오. 보통 놈이 아니오.','bg_snowforest'],
        ['@aff',{hayun:1,seolhwa:1}]]},
 c1_2:{mul:M10,name:'숲의 매복',map:'m_snowforest',snow:1,tint:'dusk',story:1,node:[410,711],enemyLv:9,count:2,start:'snowf10',bgm:'icebattle',
  objective:'눈 속 매복을 뚫고 매복 대장 백랑의 부대를 물리치세요 (백랑은 체력이 줄면 달아나요)',win:'allDead',
  groups:[{at:[860,350],aggro:9999,captain:{cls:'baekrang',name:'매복 대장 백랑',hp:3.6,atk:1.15,sheet:'g_baekrang',pt:'p_baekrang',scale:1.3},units:['h10_scout','h10_scout','h10_sarcher']},
          {at:[400,600],aggro:220,units:['h10_scout','h10_scout','h10_sarcher']},{at:[1300,600],aggro:220,units:['h10_scout','h10_sarcher','h10_sarcher']},
          {at:[300,200],delay:25,units:['h10_scout','h10_scout','m10_wolf','m10_wolf']},{at:[1400,200],delay:50,units:['h10_spear','h10_spear','h10_sarcher','h10_scout']}],
  barks:[{at:'start',who:'boss',text:'눈은 모든 것을 덮는다. 너희 시체도.'},{at:'boss66',who:'boss',text:'뒤를 봐라, 곰 새끼.'},
         {at:'boss33',who:'danhwa',text:'놈이 눈 속으로 숨는다! 뒷줄을 지켜!'},{at:20,who:'wolha',text:'여우 코는 못 속여. 왼쪽 눈 더미!'}],
  pre:[['sys','해 질 녘. 발자국을 따라 숲 깊이 들어갔다. 바람이 멎고, 눈 내리는 소리만 들린다.','bg_snowforest'],
       ['wolha','…이상해. 새소리가 하나도 없어.','bg_snowforest'],
       ['sys','그 순간 사방의 눈 더미가 터지며 흰 그림자들이 튀어나왔다. 흰 늑대 가죽을 두른 사내가 굽은 칼을 들고 웃는다.','bg_snowforest'],
       ['baekrang','백랑이다. 오량 장군의 원수를 갚으러 왔지. 이 숲이 너희 무덤이다.','bg_snowforest'],
       ['sys','매복 — 백랑은 9초마다 눈 속으로 사라졌다가 뒷줄 궁수·술사 옆에서 튀어나와요. 뒷줄을 붙여 두세요. 체력이 줄면 달아나요.']],
  post:[['sys','백랑이 눈보라 속으로 몸을 날려 사라졌다. 피 묻은 흰 망토 한 자락만 남았다.','bg_snowforest'],
        ['jin','도망 하나는 기가 막히네.','bg_snowforest'],
        ['songgol','(멀리서 뿔나팔 소리) …수비대장! 요새 쪽이오! 한나라 놈들이 요새로 몰려가오!','bg_snowforest'],
        ['leon','이 매복은 우리를 요새에서 떼어 놓으려는 거였어. 돌아가자!','bg_snowforest'],
        ['@aff',{wolha:1,danhwa:1}]]},
 c1_3:{mul:M10,name:'국경 숲 방어전',map:'m_winterfort',snow:1,story:1,node:[711,957],enemyLv:9,count:2,start:'wfort10',bgm:'ironfort',surv10:90,
  objective:'눈 덮인 수비대 요새를 90초 동안 지키세요 (성기·송골·마로가 함께 싸워요)',win:'surv10',
  allies:[SEONGGI10([760,620]),MARO10([980,620]),SONGGOL10([620,520])],
  groups:[{at:[866,1110],aggro:9999,units:['h10_ishield','h10_spear','h10_spear']},{at:[150,500],aggro:500,units:['h10_scout','h10_scout','h10_sarcher']}],
  barks:[{at:2,who:'seonggi',text:'요동성에서 달려왔네! 문을 막아!'},{at:30,who:'maro',text:'목책을 넘는다! 양쪽 망루!'},
         {at:60,who:'yul',text:'곰이야! 진짜 곰이 와!'},{at:80,who:'songgol',text:'놈들이 물러갈 낌새요! 조금만 더!'}],
  pre:[['sys','수비대 요새. 목책 밖 눈밭에 붉은 군복이 까맣게 몰려 있다.','bg_winterfort'],
       ['maro','수비대장! 성문을 두 번이나 들이받았소! 이번엔 흑요석 곰까지 끌고 왔소!','bg_winterfort'],
       ['seonggi','(말에서 뛰어내리며) 봉화를 보고 왔네. 늙은이도 한 자리 끼워 주게.','bg_winterfort'],
       ['sys','버티기 — 90초 동안 요새를 지키면 이겨요. 성문과 양쪽 목책으로 적이 계속 몰려와요.']],
  post:[['sys','한나라 군이 뿔나팔을 불며 물러갔다. 눈밭에 발자국이 강 쪽으로 길게 이어진다.','bg_winterfort'],
        ['seonggi','강이 거의 다 얼었네. 놈들은 내일 아침, 얼음이 가장 두꺼울 때 대군으로 건너올 걸세.','bg_winterfort'],
        ['danhwa','강가에서 막아야 한다. 얼음 위라면 무거운 놈들이 불리하다.','bg_winterfort'],
        ['@aff',{yul:1,sera:1}]]},
 c1_4:{mul:M10,name:'언 강 지키기',map:'m_frozenriver',snow:1,story:1,node:[875,642],enemyLv:9,count:2,start:'friver10',bgm:'icebattle',surv10:90,ice10:1,
  objective:'얼음 위로 건너오는 한나라군을 90초 동안 막으세요 (금 간 얼음 위에 오래 있으면 얼음이 깨져요)',win:'surv10',
  groups:[{at:[866,120],aggro:9999,units:['h10_ishield','h10_spear','h10_spear','h10_xbow']},{at:[300,150],aggro:500,units:['h10_spear','h10_xbow','m10_imp']}],
  barks:[{at:2,who:'danhwa',text:'금 간 데로 몰아라! 무거운 놈부터 빠진다!'},{at:30,who:'hayun',text:'얼음 도깨비가 같이 와!'},
         {at:60,who:'seolhwa',text:'발밑을 봐. 얼음이 울어.'},{at:80,who:'leon',text:'버텨! 해가 뜨면 얼음이 약해져!'}],
  pre:[['sys','새벽. 강이 하얗게 얼었다. 건너편 강둑에 한나라 군기가 줄지어 섰다.','bg_frozenriver'],
       ['yeonhwa','저 얼음, 가운데는 두껍지만 군데군데 금이 가 있어요. 오래 서 있으면 깨져요.','bg_frozenriver'],
       ['jin','그러니까… 우리도 오래 서 있으면 안 된다는 거지?','bg_frozenriver'],
       ['sys','강 지키기 — 90초 동안 버티면 이겨요. 얼음에 금이 가는 원이 생기면 잠시 뒤 깨져요. 원 안에 있으면 큰 피해를 입고 느려져요 — 적도 똑같아요.']],
  post:[['sys','깨진 얼음 사이로 한나라 군이 허우적대며 물러났다. 건너편 강둑이 텅 비었다.','bg_frozenriver'],
        ['leon','지금이야. 놈들이 흩어졌을 때 쫓아가면 흑철 요새까지 길이 열려.','bg_frozenriver'],
        ['seonggi','…강을 건너겠다는 건가. 좋네. 지키기만 해서는 겨울을 못 넘기지.','bg_frozenriver'],
        ['@aff',{danhwa:1,seolhwa:1,yeonhwa:1}]]},
 c1_5:{mul:M10,name:'강 건너 추격',map:'m_frozenriver',snow:1,story:1,node:[1230,615],enemyLv:9,count:2,start:'friver10',bgm:'icebattle',tl10:120,ice10:1,
  objective:'흩어져 달아나는 한나라 척후대를 120초 안에 모두 붙잡으세요',win:'allDead',
  groups:[{at:[500,300],aggro:9999,units:['h10_scout','h10_scout','h10_sarcher']},{at:[1200,250],aggro:9999,units:['h10_scout','h10_sarcher','h10_sarcher']},
          {at:[866,150],aggro:9999,units:['h10_spear','h10_spear','h10_xbow']},{at:[300,120],delay:30,units:['m10_imp','m10_imp','h10_scout']},
          {at:[1450,120],delay:55,units:['m10_wolf','m10_wolf','h10_scout','h10_sarcher']}],
  barks:[{at:'start',who:'leon',text:'요새에 알리기 전에 잡아!'},{at:40,who:'jin',text:'달려, 달려! 미끄러지지 말고!'},{at:90,who:'hayun',text:'시간이 없어! 저 산길로 들어가면 놓쳐!'}],
  pre:[['sys','일행은 언 강 위로 내달렸다. 흩어진 척후대가 건너편 산길로 달아난다.','bg_frozenriver'],
       ['sera','저놈들이 요새에 우리가 온다고 알리면 성문이 닫혀!','bg_frozenriver'],
       ['sys','추격 — 120초 안에 적을 모두 쓰러뜨리면 이겨요. 금 간 얼음을 조심하세요.']],
  post:[['sys','강 건너 산 위로 검은 요새가 보인다. 쇠판을 덧댄 성벽, 그 앞을 가득 메운 천막과 투석기.','bg_icecamp'],
        ['seonggi','흑철 요새… 정말 있었군. 저 투석기들이 강 건너 우리 요새까지 돌을 날렸던 거네.','bg_icecamp'],
        ['yul','(모닥불에 손을 녹이며) 저 성, 무섭게 생겼어요.','bg_icecamp'],
        ['elia','무서운 성일수록 먼저 손발을 묶어야 한다. 투석기부터.','bg_icecamp'],
        ['@aff',{jin:1,elia:1}]]},
 c1_6:{mul:M10,name:'요새 외곽 진지',map:'m_ironcamp',snow:1,story:1,node:[1148,492],enemyLv:9,count:2,start:'icamp10',bgm:'ironfort',
  objective:'요새 앞 진지의 투석기 셋을 모두 부수세요 (돌이 떨어질 자리에 원이 생겨요)',win:'cata10',
  groups:[{at:[866,700],aggro:300,units:['h10_ishield','h10_spear','h10_crew']},{at:[400,600],aggro:300,units:['h10_crew','h10_crew','h10_spear']},
          {at:[1300,600],aggro:300,units:['h10_crew','h10_xbow','h10_ishield']},{at:[866,260],delay:30,units:['h10_heavy','h10_spear','h10_spear','h10_xbow']},
          {at:[300,260],delay:60,units:['h10_ishield','h10_crew','h10_crew','h10_heavy']}],
  barks:[{at:'start',who:'han10',text:'적이다! 투석기 돌려라!'},{at:20,who:'yeonhwa',text:'원이 생기면 비켜요! 돌이 떨어져요!'},{at:50,who:'danhwa',text:'투석기 하나 남았다!'}],
  pre:[['sys','흑철 요새 앞 진지. 눈 덮인 천막 사이로 거대한 투석기 셋이 하늘을 향해 팔을 들고 있다.','bg_ironcamp'],
       ['leon','투석기만 부수면 요새는 이빨 빠진 호랑이야.','bg_ironcamp'],
       ['sys','투석기 부수기 — 투석기 셋을 모두 부수면 이겨요. 투석기는 돌을 던져요(빛나는 원에서 비키세요). 투석병도 돌을 던져 느리게 해요.']],
  post:[['sys','마지막 투석기가 무너지며 눈보라를 일으켰다. 요새 성벽 위가 소란스러워진다.','bg_ironcamp'],
        ['hayun','저기 봐. 성 뒤쪽 산길로 썰매가 줄지어 와. 짐이 잔뜩 실렸어.','bg_ironcamp'],
        ['seonggi','보급대일세. 요새 총대장 공손도가 직접 호위한다는 소문이 있지. 겁이 많아 금박 갑옷을 두 겹 입는다더군.','bg_ironcamp'],
        ['@aff',{hayun:1,yeonhwa:1}]]},
 c1_7:{mul:M10,name:'보급대 습격',map:'m_snowroad',snow:1,story:1,node:[984,383],enemyLv:9,count:2,start:'sroad10',bgm:'ironfort',
  objective:'공손도의 보급대를 모두 물리치세요 (공손도는 방패진과 금빛 방패로 버티다 체력이 줄면 썰매로 달아나요)',win:'allDead',
  groups:[{at:[900,560],aggro:600,captain:{cls:'gongsondo',name:'흑철 요새 총대장 공손도',hp:4.5,atk:1.0,sheet:'g_gongsondo',pt:'p_gongsondo',scale:1.3},units:['h10_ishield','h10_ishield','h10_heavy']},
          {at:[600,700],aggro:300,units:['h10_spear','h10_spear','h10_xbow']},{at:[1300,400],aggro:300,units:['h10_xbow','h10_xbow','h10_ishield']},
          {at:[1500,150],delay:30,units:['h10_spear','h10_spear','h10_xbow','m10_boar']},{at:[1550,450],delay:60,units:['h10_heavy','h10_ishield','h10_xbow','h10_xbow']}],
  barks:[{at:'start',who:'boss',text:'바, 방패! 방패를 앞으로! 내 앞을 막아라!'},{at:'boss66',who:'boss',text:'금빛 방패여! 이 몸을 지켜라!'},
         {at:'boss33',who:'boss',text:'에잇, 군량이고 뭐고! 썰매! 내 썰매를 가져와!'},{at:20,who:'jin',text:'저 사람 갑옷이 나보다 반짝거려.'}],
  pre:[['sys','요새 뒤 눈길. 썰매가 줄지어 오르고, 한가운데 붉은 비단옷에 털모자를 쓴 뚱뚱한 장수가 손난로를 쥐고 있다.','bg_snowroad'],
       ['gongsondo','에, 춥다 추워. 이 군량만 들어가면 겨울 내내 따뜻하게… 응? 저, 저것들은 뭐냐!','bg_snowroad'],
       ['leon','흑철 요새 총대장 공손도! 군량은 두고 가라!','bg_snowroad'],
       ['gongsondo','감히 대한의 총대장에게! 방패진! 방패진을 쳐라!','bg_snowroad'],
       ['sys','보급대 습격 — 공손도는 방패병 둘이 지키는 동안 받는 피해가 크게 줄어요(방패병부터!). 금빛 방패를 두르기도 해요. 체력이 줄면 썰매를 타고 달아나요. 보급대를 모두 물리치면 이겨요.']],
  post:[['sys','공손도의 썰매가 방울 소리를 울리며 요새 쪽으로 미끄러져 사라졌다. 남은 썰매에는 곡식과 화살, 그리고 죽간 꾸러미.','bg_snowroad'],
        ['yeonhwa','(죽간을 펼치며) "요동의 왕지 나리께 — 흑요석 병기 오백, 봄까지 흑철 요새로." …또 왕지예요.','bg_snowroad'],
        ['sera','강에서 만난 그 상인. 왕검성 한음 대감 편지에도, 늑대 등의 돌에도… 어디에나 그 사람이 있어.','bg_snowroad'],
        ['danhwa','군량을 잃었으니 요새는 오래 못 버틴다. 오늘 밤이다.','bg_snowroad'],
        ['@aff',{yeonhwa:1,sera:1,jin:1}]]},
 c1_8:{mul:M10,name:'요새 야습',map:'m_ironyard',tint:'night',snow:1,story:1,node:[1203,123],enemyLv:9,count:2,start:'iyard10',bgm:'icebattle',
  objective:'밤의 요새 안뜰에서 가면 검객과 수비대를 물리치세요 (가면 검객은 체력이 줄면 물러나요)',win:'allDead',
  groups:[{at:[866,560],aggro:9999,captain:{cls:'dallae_m',name:'가면 검객',hp:4,atk:1.2,sheet:'g_dallae_mask',pt:'p_dallae_mask',scale:1.25},units:['h10_scout','h10_scout']},
          {at:[400,500],aggro:260,units:['h10_spear','h10_spear','h10_xbow']},{at:[1300,500],aggro:260,units:['h10_ishield','h10_spear','h10_xbow']},
          {at:[300,300],delay:25,units:['h10_heavy','h10_spear','h10_xbow','h10_xbow']},{at:[1400,300],delay:50,units:['h10_heavy','h10_ishield','h10_spear','h10_sarcher']}],
  barks:[{at:'start',who:'dallae_mask',text:'…침입자. 돌아가. 오늘 밤은 아무도 죽이고 싶지 않아.'},{at:'boss66',who:'dallae_mask',text:'곰 부족… 하랑의 곰.'},
         {at:'boss33',who:'sera',text:'저 사람… 칼 쓰는 버릇이… 어디서 본 것 같아.'},{at:20,who:'elia',text:'저 검객, 보통이 아니다. 둘러싸라!'}],
  pre:[['sys','한밤. 군량이 끊긴 흑철 요새는 불빛이 반으로 줄었다. 일행은 무너진 성벽 틈으로 안뜰에 숨어들었다.','bg_ironyard_night'],
       ['sys','성벽 위, 달을 등진 그림자 하나. 하얀 가면을 쓴 검객이 소리 없이 안뜰로 뛰어내린다.','bg_ironyard_night'],
       ['dallae_mask','…카샤 장군께서 말씀하셨다. 곰 부족이 오면 성문을 열지 말고, 나 혼자 막으라고.','bg_ironyard_night'],
       ['leon','혼자서? 우리를?','bg_ironyard_night'],
       ['dallae_mask','혼자면 충분해.','bg_ironyard_night'],
       ['sys','야습 — 가면 검객은 매우 빠르고, 7초마다 초승달 베기로 주변을 휩쓸어요(빛나는 원에서 비키세요). 체력이 줄면 물러나요. 수비대를 모두 물리치면 이겨요.']],
  post:[['sys','가면 검객의 칼이 주원의 허리를 스치는 순간 — 검객이 갑자기 멈췄다. 주원의 허리에 매달린 반쪽 청동 단검.','bg_ironyard_night'],
        ['dallae_mask','…그 칼. 그 칼끝은… 어디서…','bg_ironyard_night'],
        ['leon','이거? 어릴 적 친구와 반으로 나눈 거야. 왜—','bg_ironyard_night'],
        ['sys','가면 검객은 대답 대신 뒤로 몸을 날려 성벽 위로 사라졌다. 눈 위에 붉은 매듭 하나가 떨어져 있다.','bg_ironyard_night'],
        ['sera','(매듭을 주워 들고 굳어진다) …주원. 이 매듭… 하랑 여자애들이 머리에 묶던 거야.','bg_ironyard_night'],
        ['leon','…그럴 리 없어. 하랑 여자애가 왜 한나라 요새에.','bg_ironyard_night'],
        ['sera','(작게) …그날 내가 숨지만 않았어도…','bg_ironyard_night'],
        ['@aff',{sera:2,elia:1}]]},
 c1_9:{mul:M10,name:'성문 돌파',map:'m_irongate',snow:1,story:1,node:[1162,246],enemyLv:9,count:2,start:'igate10',bgm:'ironfort',ram10:1,
  objective:'충차를 성문까지 호위하고, 충차가 성문을 부술 때까지 지키세요 (충차가 부서지면 실패)',win:'ram10',
  groups:[{at:[500,500],aggro:9999,units:['h10_spear','h10_spear','h10_xbow']},{at:[1250,500],aggro:9999,units:['h10_ishield','h10_spear','h10_xbow']}],
  barks:[{at:'start',who:'maro',text:'충차를 밀어라! 하나, 둘! 하나, 둘!'},{at:25,who:'hayun',text:'성벽 위 쇠뇌! 충차를 노려!'},
         {at:'ram',who:'leon',text:'닿았다! 들이받아!'},{at:'gate50',who:'danhwa',text:'성문이 흔들린다! 반만 더!'}],
  pre:[['sys','새벽. 눈발 속에 흑철 요새의 쇠 성문이 우뚝 서 있다. 일행 뒤로 마로의 병사들이 지붕 덮인 충차를 밀고 온다.','bg_irongate'],
       ['maro','밤새 베어 만든 충차요! 가죽을 덮어 불화살에도 버틸 거요!','bg_irongate'],
       ['kasha','(성벽 위에서) …고조선의 전사들인가. 투석기를 부수고 보급대를 털고, 밤엔 내 검객까지 물리쳤다지.','bg_irongate'],
       ['kasha','성문을 넘는다면 그때 상대해 주지. 넘을 수 있다면.','bg_irongate'],
       ['sys','성문 돌파 — 충차가 성문까지 굴러가요. 닿으면 성문을 들이받기 시작하고, 성문이 무너질 때까지 충차를 지켜야 해요. 충차가 부서지면 실패예요.']],
  post:[['sys','쾅— 마지막 일격에 쇠 성문이 안쪽으로 쓰러졌다. 눈보라가 요새 안뜰로 쏟아져 들어간다.','bg_irongate'],
        ['kasha','…좋다. 안뜰로 들어와라. 흑철의 창이 기다리고 있다.','bg_irongate'],
        ['leon','숨지 말고 나와라, 카샤.','bg_irongate'],
        ['@aff',{danhwa:1,jin:1}]]},
 c1_10:{mul:[1.9,1.95],after:'kasha',name:'흑철 요새 결전',map:'m_ironyard',snow:1,story:1,node:[1299,82],enemyLv:10,bossLv:12,count:2,start:'iyard10',bgm:'kashabgm',
  objective:'흑철 요새를 지키는 창장 카샤를 쓰러뜨리세요',win:'boss',
  groups:[{at:[1066,520],aggro:600,boss:'kasha',bossHp:3.4,units:['h10_heavy','h10_heavy']},
          {at:[400,500],aggro:280,units:['h10_ishield','h10_spear','h10_spear','h10_xbow']},{at:[1350,600],aggro:280,units:['h10_heavy','h10_spear','h10_xbow']},
          {at:[300,300],delay:40,units:['h10_spear','h10_spear','h10_xbow','h10_xbow']},{at:[1400,300],delay:80,units:['h10_heavy','h10_ishield','h10_xbow','h10_crew']}],
  barks:[{at:'start',who:'kasha',text:'이 문을 넘은 대가는 비싸다. 흑철의 창이 어떤 건지 보여 주지.'},{at:'boss66',who:'kasha',text:'제법이군. 그럼 이것도 받아 봐라!'},
         {at:'boss33',who:'kasha',text:'물러서지 않는다… 흑철은 꺾여도 휘지 않아!'},{at:'boss15',who:'leon',text:'카샤, 이제 그만해!'}],
  pre:[['sys','흑철 요새 안뜰. 쇠 찰갑을 두른 친위병들 사이로, 검은 장창을 든 여장수가 걸어 나온다.','bg_ironhall'],
       ['kasha','나는 카샤. 흑철 요새의 창이다. 총대장은 썰매를 타고 달아났지만, 나는 달아나지 않는다.','bg_ironhall'],
       ['leon','고주원. 하랑 곰 부족. 국경 수비대장이다.','bg_ironhall'],
       ['kasha','그 창, 오늘 꺾어 주마.','bg_ironhall'],
       ['yeonhwa','카샤는 혼자서도 부대 하나 몫을 해요. 둘러싸서 상대하세요!','bg_ironhall'],
       ['sys','막 보스 — 카샤는 체력이 3줄이에요. 2단계엔 일직선 창 돌격(붉은 선)과 친위병을 부르고, 3단계엔 광폭해져 더 자주 돌격해요.']],
  post:[['sys','검은 장창이 눈밭에 꽂혔다. 카샤가 한쪽 무릎을 꿇는다.','bg_kasha_surrender'],
        ['kasha','……졌군. 제국은 패배한 장수를 용서하지 않아.','bg_kasha_surrender'],
        ['leon','그럼 우리와 함께 가자. 네 창은 아직 꺾이지 않았어.','bg_kasha_surrender'],
        ['kasha','…재미있는 녀석이로군. 좋다, 이 창을 맡기지.','bg_kasha_surrender'],
        ['kasha','하나 알려 주지. 가면 검객 — 그 애는 노예 검투사였다. 양진 장군이 직접 기른. 이름은 나도 모른다. 어젯밤 그 애는 요새를 떠났어.','bg_kasha_surrender'],
        ['sera','(붉은 매듭을 꼭 쥐며) …','bg_kasha_surrender'],
        ['seonggi','공손도는 놓쳤지만, 흑철 요새는 우리 것일세. 이 겨울, 요동은 무사하겠군.','bg_kasha_surrender'],
        ['leon','…아니요. 장군님. 이건 시작이에요. 왕지, 양진, 그리고 가면 검객… 다 이어져 있어요.','bg_kasha_surrender'],
        ['@aff',{elia:1,danhwa:1,sera:1}],
        ['sys','카샤가 동료가 되었습니다! 흑철 투항병 5명이 카샤 부대로 함께 왔어요.\n이제 보조 전투에 카샤와 함께 나갈 수 있고, 성에서 카샤의 장비·특성·스킬을 정할 수 있어요.','bg_kasha_surrender'],
        ['sys','10막 「흑철의 그림자」 완료 — 1장 「하랑의 새싹」 끝!\n흑철 요새를 함락하고 카샤가 합류했어요. 흑철 투구(전설)를 얻었어요.\n2장 「무너지는 왕검성」은 준비 중이에요. 보조 전투로 계속 장수와 병사를 키울 수 있어요.','bg_kasha_surrender']]},
 /* 10막 보조 전투 */
 s1_forest:{mul:M10,name:'설원 늑대 사냥',map:'m_snowforest',snow:1,side:1,unlock:'c1_2',node:[205,574],enemyLv:9,count:2,start:'snowf10',bgm:'winter',
  objective:'숲에 들끓는 흑요석 늑대와 짐승을 소탕하세요',win:'allDead',
  groups:[{at:[700,450],aggro:300,units:['m10_wolf','m10_wolf','m10_wolf','m10_boar']},{at:[1200,350],aggro:300,units:['m10_bear','m10_wolf','m10_wolf']},{at:[860,60],delay:30,units:['m10_imp','m10_imp','m10_wolf','m10_boar']}],
  pre:[['songgol','눈이 오니 짐승들이 미쳐 날뛰오. 한 번 쓸어 주시겠소?']],post:[['songgol','고맙소! 이 생강차 한 단지 가져가시오. 몸이 녹을 거요.']]},
 s1_outpost:{mul:M10,name:'요새 외곽 훈련전',map:'m_ironcamp',snow:1,side:1,unlock:'c1_6',node:[1039,451],enemyLv:9,count:2,start:'icamp10',bgm:'ironfort',
  objective:'요새 앞 남은 병력을 물리치세요',win:'allDead',
  groups:[{at:[866,600],aggro:280,units:['h10_ishield','h10_spear','h10_spear','h10_crew']},{at:[400,500],aggro:280,units:['h10_crew','h10_xbow','h10_spear']},{at:[1300,500],delay:30,units:['h10_heavy','h10_ishield','h10_xbow','h10_crew']}],
  pre:[['maro','진지에 남은 놈들이 있소. 훈련 삼아 쓸어 버립시다!']],post:[['maro','잘했소! 진지에서 마름쇠를 한 꾸러미 찾았소.']]},
 s1_remnant:{mul:M10,name:'한나라 패잔병 토벌',map:'m_ironyard',snow:1,side:1,unlock:'c1_10',node:[1435,164],enemyLv:10,count:2,start:'iyard10',bgm:'ironfort',
  objective:'패잔병 대장을 쓰러뜨리세요',win:'boss',
  pre:[['belk','요새는 빼앗겼어도 대한의 극(戟)은 꺾이지 않았다. 덤벼라, 조선의 개들아!','bg_ironyard_night']],
  groups:[{at:[866,450],aggro:600,captain:{cls:'h10_heavy',name:'패잔병 대장 벨크',hp:5,atk:1.3,scale:1.3,sheet:'g_belk',pt:'p_belk'},units:['h10_heavy','h10_ishield']},
          {at:[400,500],aggro:260,units:['h10_spear','h10_spear','h10_xbow','h10_xbow']},{at:[1300,500],aggro:260,units:['h10_ishield','h10_spear','h10_crew']},
          {at:[866,200],delay:35,units:['h10_heavy','h10_spear','h10_xbow','h10_xbow']}],
  post:[['kasha','패잔병이라도 흑철의 병사였다. …편히 쉬어라.']]},
});
for(const id of ['c1_1','c1_2','c1_3','c1_4','c1_5','c1_6','c1_7','c1_8','c1_9','c1_10','s1_forest','s1_outpost','s1_remnant']){BATTLES[id].id=id;if(BATTLES[id].snow&&typeof SNOW3!=='undefined')SNOW3.add(id)}
/* 9막 끝 안내 문구는 이미 10막으로 안내함 */

/* ---------- 10막 장(章) ---------- */
(function(){const C=CHAPTERS.find(c=>c.no===10);if(C){C.map='map10';C.hub=[574,1039];delete C.preview}})();
(function(){if(typeof lvAtIdx!=='function')return;const base=90;
  ['c1_1','c1_2','c1_3','c1_4','c1_5','c1_6','c1_7','c1_8','c1_9','c1_10'].forEach((id,s)=>{BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+s))});
  BATTLES.c1_10.bossLv=BATTLES.c1_10.enemyLv+2;
  ['s1_forest','s1_outpost'].forEach(id=>BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+5)-1));BATTLES.s1_remnant.enemyLv=lvAtIdx(base+9)})();
if(typeof DIFF_TUNE!=='undefined')for(const k of Object.keys(DIFF_TUNE))if(/^c1_|^s1_/.test(k))delete DIFF_TUNE[k];

/* ---------- 10막 유니크·전설 (icons_10 4×2) ---------- */
(function(){const X=[['x10_gildsword','weapon','sword','공손도의 금박 의장검',{atkPct:8,crit:6,goldBonus:10,dmgRed:3},'흑철 요새 총대장의 금박 칼. 실전보다 자랑이 목적이었지만 날은 진짜다.',4,[0,0]],
  ['x10_wolfdao','weapon','dagger','백랑의 늑대털 환도',{atkPct:9,crit:8,critDmg:12,eva:3},'흰 늑대 털을 감은 굽은 칼. 눈 속에서 빛을 내지 않는다.',4,[1,0]],
  ['x10_whitecloak','armor','light','흰 늑대 망토',{eva:6,spd:6,hpPct:6,aspd:4},'눈 속에 숨는 흰 망토. 털 안감이 따뜻하다.',4,[2,0]],
  ['x10_ironkeys','acc','amulet','흑철 요새 열쇠꾸러미',{goldBonus:8,def:4,hpPct:4},'흑철 요새 창고마다 맞는 열쇠. 들고 다니면 묵직하다.',4,[3,0]],
  ['x10_ironhelm','armor','plate','흑철 투구',{hpPct:12,dmgRed:7,def:7,lowHpRed:8,allRank:1},'붉은 술을 단 흑철 요새의 투구. 카샤의 친위병들이 쓰던 것.',5,[0,1]],
  ['r10_wolfmantle','acc','amulet','흰 늑대 어깨 망토',{atkPct:5,crit:4,spd:4},'백랑이 두르던 흰 늑대 가죽. 아직 바람 냄새가 난다.',4,[1,1]]];
  for(const [id,slot,type,name,mods,desc,grade,ic] of X){const B=itemBase(slot,type,10);const m={...mods};
    ITEMS[id]={name,slot,type,grade,price:0,mods:{...B.mods,...m},fixed:m,desc,special:true,ilvl:10,icon:['icons_10',ic[0],ic[1]]}}})();
CONS.gingertea={name:'생강차',price:180,battle:true,desc:'아군 전체 체력 15% 회복 · 느려짐 풀기'};
CONS.caltrops={name:'마름쇠',price:220,battle:true,desc:'가까운 적 무리 주변에 마름쇠 — 적 이동 -50% (8초)'};
const _iconOfA10=iconOf;iconOf=function(id){if(id==='gingertea')return['icons_10',2,1];if(id==='caltrops')return['icons_10',3,1];return _iconOfA10(id)};
const _iconHTMLA10=iconHTML;iconHTML=function(id,sz=32){const ic=typeof id==='string'?iconOf(id):id;
  if(ic&&ic[0]==='icons_10')return`<i class="ico" style="width:${sz}px;height:${sz}px;image-rendering:auto;background-image:url(assets/icons_10.png);background-position:-${ic[1]*sz}px -${ic[2]*sz}px;background-size:${4*sz}px auto"></i>`;
  return _iconHTMLA10(id,sz)};
const _useConsA10=useCons;useCons=function(id){if(id!=='gingertea'&&id!=='caltrops')return _useConsA10(id);
  if(!W||W.over||(S.cons[id]||0)<=0||W.consCd>0)return false;const C=ctrlGen();if(!alive(C))return false;
  if(id==='gingertea'){sfx('heal');W.fx.push({k:'ring',x:C.x,y:C.y-10,t:0,c:'#ffd090',r:320});
    for(const a of W.units)if(!a.dead&&a.team===0){a.hp=Math.min(a.maxhp,a.hp+a.maxhp*.15);a.buffs=a.buffs.filter(b=>!(b.k==='spd'&&b.v<0))}}
  else{const E=W.units.filter(e=>!e.dead&&e.team===1).sort((p,q)=>dist(p,C)-dist(q,C))[0];if(!E)return false;sfx('trap');
    W.fx.push({k:'ring',x:E.x,y:E.y-6,t:0,c:'#c0c0c0',r:200});for(const e of W.units)if(!e.dead&&e.team===1&&dist(e,E)<200){addBuff(e,'spd',-50,8,'caltrop');damage(C,e,atkOf(C)*.5,{skill:true})}}
  S.cons[id]--;W.consCd=1;saveGame();if(typeof updateHud==='function')updateHud();return true};
const A10_GIFT={c1_2:['x10_wolfdao','r10_wolfmantle'],c1_7:['x10_gildsword','x10_ironkeys'],c1_8:['x10_whitecloak'],c1_10:['x10_ironhelm']};
const A10_CONS={c1_3:{gingertea:2},c1_6:{caltrops:2},s1_forest:{gingertea:1},s1_outpost:{caltrops:1}};
const _battleRewardsA10=battleRewards;battleRewards=function(win){const id=W&&W.bid,first=id&&!isCleared(id);const rep=_battleRewardsA10(win);
  if(win&&first&&A10_GIFT[id]){A10_GIFT[id].forEach(it=>{grantItem(it);rep.drops.push('★ '+ITEMS[it].name)});saveGame()}
  if(win&&A10_CONS[id]&&(first||BATTLES[id].side)){for(const k in A10_CONS[id]){S.cons[k]=(S.cons[k]||0)+A10_CONS[id][k];rep.drops.push(`${CONS[k].name} ×${A10_CONS[id][k]}`)}saveGame()}return rep};

/* ---------- 보스 단계 패턴 ---------- */
Object.assign(BP,{
 c1_2:[{n:'눈 속 매복',t:'9초마다 눈 속으로 사라졌다 뒷줄 옆에서 튀어나와요'},{n:'흰 늑대 부르기',t:'12초마다 척후와 늑대',summon:{every:12,list:['h10_scout','m10_wolf'],max:6}},{n:'궁지',t:'빨라지고 받는 피해 +25%',berserk:1}],
 c1_7:[{n:'방패 뒤의 총대장',t:'창을 들고 버텨요'},{n:'호위 방패진',t:'방패병 둘이 지키는 동안 받는 피해 70% 감소 — 방패병부터!',guard:{cls:'h10_ishield',n:2}},
       {n:'금빛 방패',t:'금빛 방패로 잠깐 피해를 막아요 — 깨질 때까지 몰아치세요',berserk:1}],
 c1_8:[{n:'초승달 베기',t:'7초마다 주변을 휩쓸어요 — 빛나는 원에서 비키세요'},{n:'그림자 걸음',t:'9초마다 뒷줄로 순간 이동',blink:{every:9,mul:1.3}},{n:'흔들리는 칼',t:'빨라지고 받는 피해 +25%',berserk:1}],
 c1_10:[{n:'흑철 창술',t:'긴 창으로 넓게 찔러요'},{n:'창 돌격',t:'7초마다 일직선 창 돌격 + 친위병 — 선 밖으로',charge:{every:7,mul:1.5},summon:{every:14,list:['h10_heavy','h10_spear'],max:6}},
        {n:'꺾이지 않는 흑철',t:'광폭 — 6초마다 돌격, 받는 피해 +25%',berserk:1,charge:{every:6,mul:1.6}}],
});
BOSS_UNIQ.baekrang={n:'눈 속 매복',d:'9초마다 눈 속으로 사라졌다 뒷줄을 기습해요',g:'🐺'};
BOSS_UNIQ.gongsondo={n:'금빛 방패',d:'12초마다 금빛 방패로 5초 동안 피해를 크게 줄여요',g:'🛡'};
BOSS_UNIQ.dallae_m={n:'초승달 베기',d:'7초마다 주변을 휩쓸어요',g:'🌙'};

/* ---------- 전투 준비 ---------- */
function nearW10(x,y){if(walkable(x,y))return[x,y];const [cx,cy]=nearestWalkCell(Math.floor(x/CELL),Math.floor(y/CELL));return[(cx+.5)*CELL,(cy+.5)*CELL]}
function spawnE10(cls,x,y){const f=troopFinal(cls,W.enemyLv,{},{},{});f.hp=Math.round(f.hp*W.mul[0]*BAL.ehp*BAL.armyHp);f.atk*=W.mul[1]*BAL.eatk*BAL.armyAtk;f.def+=1;
  const [nx,ny]=nearW10(x,y);const u=makeUnit({team:1,cls,x:nx,y:ny,group:0,stats:f});W.units.push(u);return u}
const _newBattleA10=newBattle;newBattle=function(id){_newBattleA10(id);const def=BATTLES[id];if(!W||!/^c1_|^s1_/.test(id))return;
  if(def.surv10){W.surv10=def.surv10;W.wave10=8;W.prog10=0}
  if(def.tl10)W.tl10=def.tl10;
  if(def.ice10){W.ice10=[];W.iceT10=5}
  if(id==='c1_6'){W.cata10=CATA10.map(p=>{const u=spawnE10('cata10',p[0],p[1]);u.maxhp=u.hp=Math.round(u.maxhp*1.0);u._home=[u.x,u.y];u.throwT=3+Math.random()*3;u.scale=1.3;return u})}
  if(def.ram10){const f=troopFinal('r10_ram',W.enemyLv,{},{},{});f.hp=Math.round(f.hp*W.mul[0]*1.1);f.atk=0;
    const [x,y]=nearW10(...RAM10.from);const u=makeUnit({team:0,cls:'r10_ram',x,y,squad:-1,stats:f,npcAlly:true});u.npcAlly=true;u.ram10=true;u.scale=1.4;W.units.push(u);W.ram10={u,ramT:0,need:45,at:false,wave:6}}
  setTimeout(()=>sfx(id==='c1_9'||id==='c1_6'?'hanhorn':'snowcrunch'),700);
  if(id==='c1_4'||id==='c1_5')setTimeout(()=>sfx('icebreak'),1600);
  if(id==='c1_7')setTimeout(()=>sfx('sledbell'),900)};

const _checkEndA10=checkEnd;checkEnd=function(){if(!W||W.over||!/^c1_|^s1_/.test(W.bid||''))return _checkEndA10();
  if(W.surv10){if(W.gens.every(g=>g.dead)){endBattle(false);return}
    if(W.prog10>=W.surv10){W.units.forEach(u=>{if(u.team===1&&!u.dead){u.dead=true;u.deadT=0}});sfx('hanhorn');endBattle(true)}return}
  if(W.tl10&&W.time>=W.tl10&&W.units.some(u=>!u.dead&&u.team===1)){pushText(ctrlGen().x,ctrlGen().y-90,'놓쳤다…!','#ff6060',1);endBattle(false);return}
  if(W.cata10){if(W.gens.every(g=>g.dead)){endBattle(false);return}
    if(W.cata10.every(c=>c.dead)){W.units.forEach(u=>{if(u.team===1&&!u.dead){u.dead=true;u.deadT=0}});endBattle(true)}return}
  if(W.ram10){const R=W.ram10;if(W.gens.every(g=>g.dead)){endBattle(false);return}
    if(R.u.dead){pushText(R.u.x,R.u.y-80,'충차가 부서졌다!','#ff6060',1);endBattle(false);return}
    if(R.ramT>=R.need){sfx('gatefall');W.shake=1.2;W.units.forEach(u=>{if(u.team===1&&!u.dead){u.dead=true;u.deadT=0}});endBattle(true)}return}
  return _checkEndA10()};

/* 충차: 성문까지 굴러감 */
const _allyTroopA10=allyTroop;allyTroop=function(u,dt){if(!u.ram10)return _allyTroopA10(u,dt);const R=W.ram10;
  const d=Math.hypot(RAM10.to[0]-u.x,RAM10.to[1]-u.y);if(d>40&&!R.at){const blocked=W.units.some(e=>!e.dead&&e.team===1&&dist(e,u)<60);moveTo(u,RAM10.to[0],RAM10.to[1],dt,blocked?.3:1);return}
  if(!R.at){R.at=true;pushText(u.x,u.y-90,'성문에 닿았다! 들이받아라!','#ffe08a',1);const b=(BATTLES[W.bid].barks||[]).find(x=>x.at==='ram');if(b&&typeof SPEAK!=='undefined')pushText(u.x,u.y-120,b.text,'#ffffff',0)}
  u.moving=false;u.face='up'};

/* ---------- 매 순간 ---------- */
const _updateA10=update;update=function(dt){_updateA10(dt);if(!W||W.over||!/^c1_|^s1_/.test(W.bid||''))return;
  /* 버티기 */
  if(W.surv10){W.prog10+=dt;const left=Math.ceil(W.surv10-W.prog10);if(left!==W._left10&&left>=0&&left%10===0){W._left10=left;const C=ctrlGen();if(C)pushText(C.x,C.y-100,`버티기 ${left}초`,'#ffe08a',1)}
    W.wave10-=dt;if(W.wave10<=0){W.wave10=Math.max(7,12-W.time/20);
      if(W.bid==='c1_3'){const L=[[866,1110],[60,520],[1680,520]];const p=L[Math.floor(Math.random()*3)];const list=W.time>45&&Math.random()<.35?['m10_bear','h10_spear']:['h10_spear',Math.random()<.5?'h10_scout':'h10_xbow','h10_ishield'];list.forEach((c,i)=>spawnE10(c,p[0]+i*30,p[1]-i*12))}
      else{const L=[[300,120],[866,90],[1450,120]];const p=L[Math.floor(Math.random()*3)];[Math.random()<.5?'h10_ishield':'h10_heavy','h10_spear',Math.random()<.5?'m10_imp':'h10_xbow'].forEach((c,i)=>spawnE10(c,p[0]+i*30,p[1]+i*10))}}}
  if(W.tl10){const left=Math.ceil(W.tl10-W.time);if(left!==W._left10&&left>=0&&left%10===0){W._left10=left;const C=ctrlGen();if(C)pushText(C.x,C.y-100,`남은 시간 ${left}초`,'#ffe08a',1)}
    for(const e of W.units)if(!e.dead&&e.team===1&&!e.boss&&e.hp<e.maxhp*.5&&!(e.fleeing10)){e.fleeing10=true;addBuff(e,'spd',20,99,'flee')}}
  /* 금 간 얼음 */
  if(W.ice10){W.iceT10-=dt;if(W.iceT10<=0){W.iceT10=Math.max(3.2,6-W.time/40);const all=W.units.filter(a=>!a.dead&&!a.cata10&&!a.ram10);const t=all[Math.floor(Math.random()*all.length)];
      if(t){const [x,y]=nearW10(t.x+(Math.random()-.5)*120,t.y+(Math.random()-.5)*90);W.ice10.push({x,y,t:2.4,r:95});W.fx.push({k:'ring',x,y,t:0,c:'#a8e0ff',r:95});spFx('fx_l',0,x,y-10,170,2.4,{a:.8})}}
    for(const c of W.ice10){c.t-=dt;if(c.t<=0&&!c.done){c.done=1;sfx('icebreak');spFx('fx_l',0,c.x,c.y-10,200,.7,{a:1});
      for(const a of W.units)if(!a.dead&&!a.cata10&&Math.hypot(a.x-c.x,a.y-c.y)<c.r){a.hp-=a.maxhp*(a.isGen?.1:.18);addBuff(a,'spd',-55,3,'icewater');if(a.hp<=0){a.hp=0;kill(a,null)}}}}
    W.ice10=W.ice10.filter(c=>!c.done)}
  /* 투석기 */
  if(W.cata10)for(const c of W.cata10){if(c.dead)continue;c.moving=false;c.path=null;c.x=c._home[0];c.y=c._home[1];c.throwT-=dt;
    if(c.throwT<=0){c.throwT=6+Math.random()*2;const al=W.units.filter(a=>!a.dead&&a.team===0);const t=al[Math.floor(Math.random()*al.length)];if(!t)continue;
      const tx=t.x,ty=t.y;c.atkAnim=.6;sfx('catapult');W.fx.push({k:'ring',x:tx,y:ty-6,t:0,c:'#ffcf80',r:105});
      W.delayed.push({t:1.3,f:()=>{if(!W||W.over)return;spFx('fx_l',1,tx,ty-30,210,.7,{a:1});W.shake=.4;
        for(const a of W.units)if(!a.dead&&a.team===0&&Math.hypot(a.x-tx,a.y-ty)<105){damage(c,a,(22+W.enemyLv*1.4)*(a.isGen?1:1.3),{skill:true});addBuff(a,'spd',-30,2,'stone')}}})}}
  /* 충차 */
  if(W.ram10){const R=W.ram10;if(R.at&&!R.u.dead){R.ramT+=dt;R.hitT=(R.hitT||0)-dt;if(R.hitT<=0){R.hitT=3;R.u.atkAnim=.5;sfx('ramhit');W.shake=.35;spFx('fx_l',4,RAM10.to[0],RAM10.to[1]-40,200,.6,{a:.95});
        const p=Math.round(R.ramT/R.need*100);pushText(RAM10.to[0],RAM10.to[1]-110,`성문 ${Math.min(100,p)}%`,'#ffe08a',0);
        if(p>=50&&!R.half){R.half=1;const b=(BATTLES[W.bid].barks||[]).find(x=>x.at==='gate50');if(b)pushText(RAM10.to[0],RAM10.to[1]-140,b.text,'#ffffff',0)}}}
    R.wave-=dt;if(R.wave<=0){R.wave=Math.max(7,11-W.time/25);const sides=[[180,520],[1550,520],[700,280],[1040,280]];const p=sides[Math.floor(Math.random()*sides.length)];
      [Math.random()<.5?'h10_ishield':'h10_heavy','h10_spear',Math.random()<.6?'h10_xbow':'h10_crew'].forEach((cl,i)=>{const e=spawnE10(cl,p[0]+i*30,p[1]+i*12);if(Math.random()<.6){e.target=R.u;e.tT=3}})}}
  for(const u of W.units){if(u.dead||u.team!==1||!u.boss)continue;
    /* 백랑: 눈 속 매복 */
    if(u.cls==='baekrang'){if(u.hp/u.maxhp<.4&&!u._fled){u._fled=1;sfx('snowcrunch');spFx('fx_l',2,u.x,u.y-20,200,.8,{a:.95});pushText(u.x,u.y-90,'눈보라 속으로!','#d8f0ff',1);u.dead=true;u.deadT=99;u.hp=0;u.fled=true;if(W.boss===u)W.boss=null;continue}
      u.ambT=(u.ambT==null?6:u.ambT)-dt;if(u.ambT<=0){const back=W.units.filter(a=>!a.dead&&a.team===0&&(a.kind==='ranged'||a.kind==='healer'||(a.isGen&&GEN[a.gen]&&GEN[a.gen].kind!=='melee')));
        if(back.length){u.ambT=9;const t=back[Math.floor(Math.random()*back.length)];spFx('fx_l',2,u.x,u.y-20,180,.6,{a:.9});const [x,y]=nearW10(t.x+30,t.y+20);u.x=x;u.y=y;u.path=null;
          sfx('snowcrunch');spFx('fx_l',2,u.x,u.y-20,200,.7,{a:1});pushText(u.x,u.y-90,'매복!','#d8f0ff',0);damage(u,t,atkOf(u)*1.6,{skill:true});u.target=t;u.tT=3}else u.ambT=2}}
    /* 공손도: 금빛 방패 · 썰매 도주 */
    if(u.cls==='gongsondo'){if(u.hp/u.maxhp<.3&&!u._fled){u._fled=1;sfx('sledbell');pushText(u.x,u.y-90,'썰매! 내 썰매!','#ffe08a',1);spFx('fx_l',5,u.x,u.y-30,200,.8,{a:.9});u.dead=true;u.deadT=99;u.hp=0;u.fled=true;if(W.boss===u)W.boss=null;continue}
      u.shT=(u.shT==null?8:u.shT)-dt;if(u.shT<=0){u.shT=12;u.skillAnim=.7;sfx('buff');spFx('fx_l',5,u.x,u.y-30,190,1,{a:.9});pushText(u.x,u.y-100,'금빛 방패!','#ffd860',0);addBuff(u,'dmgRed',60,5,'goldshield')}}
    /* 가면 검객: 초승달 베기 · 물러남 */
    if(u.cls==='dallae_m'){if(u.hp/u.maxhp<.4&&!u._fled){u._fled=1;const L=W.gens.find(g=>g.gen==='leon'||g.gen==='leon_bow');pushText(u.x,u.y-100,'…그 칼은…!','#ffd0d0',1);sfx('swordclash');
        spFx('fx_l',3,u.x,u.y-30,200,.8,{a:.9});u.dead=true;u.deadT=99;u.hp=0;u.fled=true;if(W.boss===u)W.boss=null;if(L)pushText(L.x,L.y-80,'?','#ffffff',1);continue}
      u.slashT=(u.slashT==null?5:u.slashT)-dt;if(u.slashT<=0){if(W.units.some(a=>!a.dead&&a.team===0&&dist(a,u)<220)){u.slashT=bpPhase(u)>=3?5:7;u.skillAnim=.6;const tx=u.x,ty=u.y;
          W.fx.push({k:'ring',x:tx,y:ty,t:0,c:'#e0e8ff',r:125});W.delayed.push({t:.7,f:()=>{if(!W||W.over||u.dead)return;sfx('swordclash');spFx('fx_l',3,tx,ty-30,240,.6,{a:1});
            for(const a of W.units)if(!a.dead&&a.team===0&&Math.hypot(a.x-tx,a.y-ty)<125)damage(u,a,atkOf(u)*1.5,{skill:true})}})}else u.slashT=1}}}};

const _killA10=kill;kill=function(u,src){const r=_killA10(u,src);if(!W||!/^c1_|^s1_/.test(W.bid||''))return r;
  if(u.cata10){sfx('gatefall');W.shake=.5;pushText(u.x,u.y-80,'투석기가 무너졌다!','#ffe08a',1);spFx('fx_l',1,u.x,u.y-30,220,.7,{a:.9})}
  else if(u.cls==='m10_wolf')sfx('howl');else if(u.cls==='m10_bear')sfx('roar');return r};
const _damageA10=damage;damage=function(src,t,amt,opt){const r=_damageA10(src,t,amt,opt);
  if(src&&t&&!t.dead&&!(opt&&opt.skill)&&!(opt&&opt.dot)){
    if(src.cls==='m10_imp'||src.cls==='h10_crew')addBuff(t,'spd',-30,1.6,'frost')}return r};

/* ---------- 지도: 10막 음악 ---------- */
const _showMapA10=showMap;showMap=function(...a){const r=_showMapA10(...a);try{const ch=CHAPTERS[typeof withTierView==='function'?withTierView(()=>curChapter()):curChapter()];
  if(ch&&ch.no===10&&scene!=='battle')music('winter')}catch(e){}return r};
