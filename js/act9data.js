"use strict";
/* =====================================================================
   9막 「국경 수비대」 — 요동 국경. 봉수대 · 피란 · 사냥꾼 송골 · 요동성 장수 성기 · 배다리
   보스: 공병대장 쇠말뚝(중간) · 한나라 선봉장 철갑 오량(막 보스)
   ===================================================================== */
(function(){const L={map9:'jpg',m_borderfort:'jpg',m_beacon:'jpg',m_village9:'jpg',m_plain9:'jpg',m_forest9:'jpg',m_yodong:'jpg',m_bridge9:'jpg',m_ironfield:'jpg',
  bg_borderfort:'jpg',bg_beacon:'jpg',bg_village9:'jpg',bg_plain9:'jpg',bg_forest9:'jpg',bg_yodong:'jpg',bg_supply9:'jpg',bg_bridge9:'jpg',bg_ironfield:'jpg',bg_camp9:'jpg',
  g_seonggi:'png',g_songgol:'png',g_soemal:'png',g_oryang:'png',t_han9:'png',t_mon9:'png',t_stake9:'png',fx_k:'jpg',icons_9:'png'};
  for(const k of ['seonggi','songgol','chonjang9','soemal','oryang']){L['p_'+k]='jpg';L['pl_'+k]='jpg'}
  for(const k in L){const src=`assets/${k}.${L[k]}`;ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=src}})();

/* ---------- 소리 ---------- */
Object.assign(BGM_FILES,{frontier:'bgm_act9v3#3,105.857',cavalry:'bgm_act9v3#108.857,271.188',fortress:'bgm_act9v3#274.188,453.817',ironarmor:'bgm_act9v3#456.817,563.484'});
Object.assign(SFXS,{hawkcry:['hawkcry'],cavalry:['cavalry'],beaconlight:['beaconlight'],stakehammer:['stakehammer'],bridgecrash:['bridgecrash'],shieldslam:['shieldslam'],volley:['volley'],armorclank:['armorclank']});
if(typeof SFX_GAIN!=='undefined')Object.assign(SFX_GAIN,{hawkcry:.55,cavalry:.55,beaconlight:.6,stakehammer:.6,bridgecrash:.7,shieldslam:.55,volley:.5,armorclank:.55});

/* ---------- 병종 ---------- */
Object.assign(CLS,{
  h9_harcher:{name:'한나라 기마 궁수',hp:190,atk:17,def:3,rng:190,cd:1.5,spd:96,kind:'ranged',proj:'arrow'},
  h9_lancer:{name:'한나라 창기병',hp:260,atk:20,def:6,rng:46,cd:1.1,spd:100,kind:'melee'},
  h9_engineer:{name:'한나라 공병',hp:210,atk:15,def:4,rng:32,cd:1.1,spd:64,kind:'melee'},
  h9_xbow:{name:'한나라 쇠뇌병',hp:170,atk:19,def:4,rng:200,cd:1.8,spd:60,kind:'ranged',proj:'arrow'},
  h9_shield:{name:'한나라 방패병',hp:360,atk:16,def:11,rng:30,cd:1.2,spd:52,kind:'melee'},
  h9_firearch:{name:'한나라 불화살병',hp:160,atk:15,def:3,rng:200,cd:1.9,spd:60,kind:'ranged',proj:'arrow'},
  h9_guard:{name:'철갑 친위병',hp:420,atk:22,def:13,rng:46,cd:1.3,spd:54,kind:'melee'},
  m9_wolf:{name:'흑요석 국경 늑대',hp:190,atk:16,def:3,rng:28,cd:.8,spd:98,kind:'melee'},
  m9_alpha:{name:'늑대 무리 우두머리',hp:380,atk:22,def:6,rng:32,cd:.9,spd:96,kind:'melee'},
  m9_hawk:{name:'흑요석 매',hp:130,atk:15,def:1,rng:30,cd:.8,spd:120,kind:'melee'},
  m9_boar:{name:'흑요석 멧돼지',hp:320,atk:20,def:7,rng:30,cd:1.2,spd:84,kind:'melee'},
  r9_refugee:{name:'피란민',hp:260,atk:0,def:3,rng:1,cd:99,spd:56,kind:'melee'},
  r9_cart:{name:'보급 수레',hp:520,atk:0,def:8,rng:1,cd:99,spd:46,kind:'melee'},
  stake9:{name:'배다리 말뚝',hp:420,atk:0,def:6,rng:1,cd:99,spd:0,kind:'melee'},
  seonggi_t:{name:'요동성 장수 성기',hp:320,atk:20,def:10,rng:40,cd:1.0,spd:70,kind:'melee'},
  songgol_t:{name:'사냥꾼 우두머리 송골',hp:230,atk:20,def:5,rng:210,cd:1.2,spd:82,kind:'ranged',proj:'arrow'},
  soemal:{name:'공병대장 쇠말뚝',hp:360,atk:24,def:9,rng:40,cd:1.1,spd:66,kind:'melee'},
  oryang:{name:'한나라 선봉장 철갑 오량',hp:420,atk:27,def:12,rng:50,cd:1.0,spd:72,kind:'melee'},
});
ROW.han9={h9_harcher:0,h9_lancer:1,h9_engineer:2,h9_xbow:3,h9_shield:4,h9_firearch:5,h9_guard:6};
ROW.mon9={m9_wolf:0,m9_alpha:1,m9_hawk:2,m9_boar:3,r9_refugee:4,r9_cart:5};
Object.assign(UNIT_R,{h9_lancer:22,h9_harcher:22,h9_shield:21,h9_guard:23,m9_alpha:23,m9_boar:22,r9_cart:26,stake9:24});
Object.assign(CLS_INFO,{
  h9_harcher:{role:'원거리',desc:'말을 타고 달리며 활을 쏘는 한나라 기병.'},h9_lancer:{role:'근접',desc:'긴 창을 꼬나든 한나라 기병. 아주 빨라요.'},
  h9_engineer:{role:'근접',desc:'큰 나무망치를 든 한나라 공병. 다리를 놓고 말뚝을 박아요.'},h9_xbow:{role:'원거리',desc:'큰 쇠뇌를 쏘는 한나라 병사.'},
  h9_shield:{role:'방어',desc:'키만 한 나무 방패를 든 한나라 보병.'},h9_firearch:{role:'원거리',desc:'불화살을 쏴요. 맞으면 불이 붙어요.'},
  h9_guard:{role:'방어',desc:'온몸을 검은 쇠 찰갑으로 두른 오량의 친위병.'},
  m9_wolf:{role:'근접',desc:'등에 흑요석이 돋은 국경 늑대. 떼로 달려들어요.'},m9_alpha:{role:'근접',desc:'검은 갈기의 늑대 우두머리.'},
  m9_hawk:{role:'근접',desc:'흑요석에 물든 매. 하늘에서 내리꽂혀요.'},m9_boar:{role:'근접',desc:'흑요석 엄니의 멧돼지. 들이받아요.'},
  r9_refugee:{role:'호위',desc:'국경 마을 피란민. 지켜야 해요.'},r9_cart:{role:'호위',desc:'요동성으로 가는 보급 수레.'},stake9:{role:'과녁',desc:'배다리를 붙잡고 있는 큰 말뚝. 부수면 다리가 떠내려가요.'},
});
const _makeUnitA9=makeUnit;makeUnit=function(o){const u=_makeUnitA9(o);const c=o.cls;
  if(!o.gen&&c){
    if(ROW.han9[c]!==undefined){u.sheet='t_han9';u.row=ROW.han9[c];u.mon=false}
    else if(ROW.mon9[c]!==undefined){u.sheet='t_mon9';u.row=ROW.mon9[c];u.mon=true}
    else if(c==='stake9'){u.sheet='t_stake9';u.row=0;u.mon=true;u.stake9=true}}
  return u};

/* ---------- 대화 인물 ---------- */
Object.assign(SPEAK,{seonggi:['요동성 장수 성기','p_seonggi'],songgol:['사냥꾼 우두머리 송골','p_songgol'],chonjang9:['국경 마을 촌장','p_chonjang9'],
  soemal:['공병대장 쇠말뚝','p_soemal'],oryang:['한나라 선봉장 철갑 오량','p_oryang'],han9:['한나라 병사',null],villager:['마을 사람',null],scout9:['수비대 척후',null]});
['seonggi','songgol','chonjang9','soemal','oryang'].forEach(k=>ST_KEYS.add(k));

/* ---------- 시작 위치 (1728×1152) ---------- */
const SP9=(x,y)=>[[x,y],[x+48,y-20],[x-48,y+20],[x+62,y+27],[x-14,y-48],[x+103,y],[x-82,y-27],[x+27,y+62],[x-55,y+68],[x+116,y+48]];
Object.assign(START,{fort9:SP9(866,700),beacon9:SP9(850,640),village9:SP9(640,420),plain9:SP9(420,760),forest9:SP9(380,860),
  yodong9:SP9(888,860),pass9:SP9(260,940),bridge9:SP9(1380,900),iron9:SP9(866,880)});
/* 피란 길(마을 → 성문) · 보급로(산길 아래 → 위) */
const ROUTE9={village:[[600,300],[850,500],[1090,690],[1190,800],[1370,900],[1545,1050]],
  pass:[[150,1010],[340,790],[630,510],[920,405],[1180,315],[1400,140],[1500,20]]};
const STAKE9=[[820,470],[1000,560],[1180,650]];
const BEACON9=[848,360];

/* ---------- 9막 전투 ---------- */
const M9=[2.35,2.4];
const MARO9=(at,hp=4)=>({at,captain:{cls:'maro_t',name:'수비대장 마로',key:'maro',hp,atk:1.2,sheet:'g_maro',scale:1.26},units:['sword','sword','xbow']});
const SONGGOL=(at,hp=3.5)=>({at,captain:{cls:'songgol_t',name:'사냥꾼 우두머리 송골',key:'songgol',hp,atk:1.3,sheet:'g_songgol',scale:1.26},units:['xbow','xbow']});
const SEONGGI=(at,hp=4.5)=>({at,captain:{cls:'seonggi_t',name:'요동성 장수 성기',key:'seonggi',hp,atk:1.2,sheet:'g_seonggi',scale:1.3},units:['heavy','sword','xbow']});
Object.assign(BATTLES,{
 a9_1:{mul:M9,name:'수비대 첫 소집',map:'m_borderfort',story:1,node:[824,973],enemyLv:8,count:2,start:'fort9',bgm:'frontier',
  objective:'국경 요새를 찔러 보는 한나라 정찰대를 모두 물리치세요',win:'allDead',
  allies:[MARO9([700,560])],
  groups:[{at:[866,420],aggro:300,units:['h9_shield','h9_xbow','h9_xbow']},{at:[400,520],aggro:280,units:['h9_engineer','h9_engineer','h9_xbow']},
          {at:[1350,520],aggro:280,units:['h9_shield','h9_engineer','h9_xbow']},{at:[866,1100],delay:30,units:['h9_lancer','h9_lancer','h9_harcher']},
          {at:[866,1100],delay:60,units:['h9_shield','h9_shield','h9_xbow','h9_harcher']}],
  barks:[{at:'start',who:'maro',text:'벌써 왔나! 수비대, 첫 싸움이다! 성문을 지켜라!'},{at:31,who:'scout9',text:'성문 밖에서 기병이 옵니다!'},{at:61,who:'sera',text:'또 와? 오자마자 손님이 많네!'}],
  pre:[['sys','왕검성에서 북서쪽으로 닷새. 요동 국경의 작은 통나무 요새에 아침 해가 떴다.','bg_borderfort'],
       ['maro','여기가 우리 수비대 요새요. 병사 마흔, 망루 둘, 우물 하나. …초라하지?','bg_borderfort'],
       ['leon','충분해요. 지킬 사람이 있으면 요새는 버텨요.','bg_borderfort'],
       ['yul','(깃발을 올려다보며) 깃발엔 아무것도 안 그려져 있네요.','bg_borderfort'],
       ['maro','수비대장이 정하는 거요. 이제 그대가 수비대장이니—','bg_borderfort'],
       ['sys','망루에서 뿔나팔이 울렸다. 목책 너머 언덕 위로 붉은 군복이 보인다.','bg_borderfort'],
       ['scout9','한나라 정찰대입니다! 목책 쪽으로 붙습니다!','bg_borderfort'],
       ['sys','첫 소집 — 한나라 정찰대가 요새를 찔러봐요. 마로가 함께 싸워요. 성문으로 기병이 들어오니 조심하세요.']],
  post:[['sys','정찰대가 언덕 너머로 물러갔다. 쓰러진 한나라 병사의 품에서 지도 한 장이 나왔다.','bg_borderfort'],
        ['yeonhwa','봉수대 자리마다 붉은 가위표가 쳐져 있어요. …봉수대를 먼저 끊으려는 거예요.','bg_borderfort'],
        ['maro','큰일이오. 요새 뒤 언덕의 봉수대가 지난달 무너졌소. 그게 꺼져 있으면 왕검성은 한나라가 와도 모르오.','bg_borderfort'],
        ['leon','그럼 다시 지펴야죠. 지금 바로.','bg_borderfort'],
        ['sera','(깃발을 보며) 그나저나 깃발엔 뭘 그릴 거야? 곰?','bg_borderfort'],
        ['leon','…생각해 볼게.','bg_borderfort'],
        ['@aff',{sera:1,yul:1}]]},
 a9_2:{mul:M9,name:'무너진 봉수대',map:'m_beacon',story:1,node:[1318,878],enemyLv:8,count:2,start:'beacon9',bgm:'fortress',surv9:90,
  objective:'봉수대에 불을 지피는 90초 동안 언덕을 지키세요 (봉수대에 적이 붙으면 불이 꺼져 가요)',win:'surv9',
  groups:[{at:[300,900],aggro:400,units:['h9_engineer','h9_shield','h9_xbow']},{at:[1450,800],aggro:400,units:['h9_engineer','h9_engineer','h9_xbow']}],
  barks:[{at:2,who:'maro',text:'불씨를 살려라! 연기가 하늘에 닿을 때까지!'},{at:30,who:'hayun',text:'양쪽 길로 올라와! 왼쪽도, 오른쪽도!'},
         {at:60,who:'yeonhwa',text:'연기가 올라가요! 조금만 더!'},{at:80,who:'scout9',text:'저 멀리 다음 봉수대에서 불이 보입니다!'}],
  pre:[['sys','요새 뒤 언덕 꼭대기. 둥근 돌 봉수대가 반쯤 무너져 있고, 불구덩이는 차갑게 식었다.','bg_beacon'],
       ['maro','늑대 똥 말린 것과 마른 장작이오. 연기가 똑바로 오르고 멀리서도 잘 보이지.','bg_beacon'],
       ['jin','늑대 똥…? 이 나라는 연기도 참 독특하게 피우네.','bg_beacon'],
       ['danhwa','불이 오르면 한나라도 본다. 반드시 끄러 올 거다.','bg_beacon'],
       ['sys','버티기 — 90초 동안 봉수대를 지키면 이겨요. 적이 봉수대 가까이 붙어 있으면 불길이 약해져 시간이 더 걸려요. 양쪽 산길로 적이 계속 올라와요.']],
  post:[['sys','검은 연기가 곧게 하늘로 솟았다. 잠시 뒤, 먼 산마루에서 하나, 또 하나 — 봉화가 줄지어 피어올랐다.','bg_beacon'],
        ['maro','왕검성까지 이틀이면 닿을 거요. 이제 폐하도 국경의 일을 아시게 되오.','bg_beacon'],
        ['hayun','…저쪽 골짜기에서도 연기가 올라. 그런데 저건 봉화가 아니야. 마을이 타는 연기야.','bg_beacon'],
        ['leon','국경 마을! 가자!','bg_beacon'],
        ['@aff',{jin:1,danhwa:1}]]},
 a9_3:{mul:M9,name:'국경 마을 피란',map:'m_village9',story:1,node:[1081,918],enemyLv:8,count:2,start:'village9',bgm:'cavalry',escort9:'village',
  objective:'피란민을 마을 남쪽 성문까지 호위하세요 (셋 이상이 도착해야 해요)',win:'escort9',
  groups:[{at:[300,150],aggro:400,units:['h9_lancer','h9_harcher','h9_harcher']},{at:[1450,300],aggro:400,units:['h9_engineer','h9_firearch','h9_shield']}],
  barks:[{at:'start',who:'chonjang9',text:'자, 모두 성문으로! 뒤돌아보지 마라!'},{at:20,who:'sera',text:'기병이 피란민 쪽으로 달려!'},
         {at:45,who:'yul',text:'아이가 넘어졌어! 누가 좀!'},{at:70,who:'leon',text:'거의 다 왔어요! 다리만 건너면 성문이에요!'}],
  pre:[['sys','국경 마을. 기장밭 너머로 검은 연기가 오른다. 집집마다 사람들이 짐을 꾸리고 있다.','bg_village9'],
       ['chonjang9','수비대 나리들이시오? 아이고, 하늘이 도우셨소! 한나라 놈들이 옆 마을을 태우고 이리로 온다오!','bg_village9'],
       ['leon','마을 사람들을 남쪽 성문까지 데려갈게요. 짐은 두고 가셔도 돼요.','bg_village9'],
       ['chonjang9','이 늙은이가 앞장서겠소. 다들 들었느냐! 수비대를 따라가라!','bg_village9'],
       ['sys','피란 호위 — 피란민들이 길을 따라 남쪽 성문으로 걸어가요. 적은 피란민을 노려요. 셋 이상이 성문에 닿으면 이기고, 너무 많이 쓰러지면 실패해요.']],
  post:[['sys','마지막 피란민이 성문을 지났다. 촌장이 땅에 엎드려 절을 한다.','bg_village9'],
        ['chonjang9','이 은혜를 어찌 갚겠소. …나리, 하나 아셔야 할 게 있소. 한나라 기병들이 서쪽 들판에 진을 쳤소. 수백은 될 거요.','bg_village9'],
        ['seolhwa','들판이라면 기병에게 유리해. 우리가 먼저 치지 않으면 마을이 또 탈 거야.','bg_village9'],
        ['wolha','(아이에게 여우불을 보여 주며) 울지 마, 꼬마야. 언니가 나쁜 아저씨들 혼내 주고 올게.','bg_village9'],
        ['@aff',{yul:1,wolha:1,seolhwa:1}]]},
 a9_4:{mul:M9,name:'한나라 정찰 기병',map:'m_plain9',story:1,node:[446,932],enemyLv:8,count:2,start:'plain9',bgm:'cavalry',
  objective:'들판의 한나라 기병대를 모두 물리치세요 (기병은 아주 빨라요)',win:'allDead',
  groups:[{at:[1300,300],aggro:9999,units:['h9_lancer','h9_lancer','h9_harcher']},{at:[1450,700],aggro:600,units:['h9_harcher','h9_harcher','h9_lancer']},
          {at:[800,200],aggro:400,units:['h9_shield','h9_xbow','h9_xbow']},{at:[1500,300],delay:30,units:['h9_lancer','h9_lancer','h9_harcher','h9_harcher']},
          {at:[1000,150],delay:60,units:['h9_lancer','h9_lancer','h9_lancer','h9_harcher','h9_harcher']}],
  barks:[{at:'start',who:'danhwa',text:'창을 세워라! 말은 창 끝을 무서워한다!'},{at:31,who:'hayun',text:'먼지 기둥이 또 와! 동쪽에서!'},{at:61,who:'sera',text:'저놈들 활 쏘면서 도망가! 치사해!'}],
  pre:[['sys','서쪽 들판. 바람이 누런 풀을 물결처럼 쓰다듬는다. 지평선에 먼지 기둥이 피어오른다.','bg_plain9'],
       ['hayun','말발굽 소리… 서른, 마흔. 점점 늘어.','bg_plain9'],
       ['danhwa','기병은 멈추면 약하다. 붙잡아 두고 때려라.','bg_plain9'],
       ['sys','기병전 — 한나라 기마 궁수는 달리며 쏘고, 창기병은 빠르게 파고들어요. 방패 병사로 막고 궁수로 마무리하세요.']],
  post:[['sys','들판에 쓰러진 말들 사이로 한나라 척후 하나가 기어 도망치다 붙잡혔다.','bg_plain9'],
        ['han9','…숲길이다. 우리 척후대는 북쪽 숲으로 오간다. 그 숲 사냥꾼 놈들이 길을 안 열어 줘서 애먹었지.','bg_plain9'],
        ['hayun','숲 사냥꾼? …이 근처에 사냥꾼 마을이 있구나.','bg_plain9'],
        ['jin','같은 사냥꾼끼리 말이 통하겠네. 하윤, 네가 앞장서.','bg_plain9'],
        ['@aff',{danhwa:1,hayun:1}]]},
 a9_5:{mul:M9,name:'국경 숲 사냥꾼과 협력',map:'m_forest9',story:1,node:[405,619],enemyLv:8,count:2,start:'forest9',bgm:'frontier',
  objective:'사냥꾼 우두머리 송골과 함께 숲에 숨은 한나라 척후를 모두 몰아내세요',win:'allDead',
  allies:[SONGGOL([600,700])],
  groups:[{at:[700,380],aggro:300,units:['h9_xbow','h9_engineer','h9_engineer']},{at:[1000,250],aggro:300,units:['h9_harcher','h9_xbow','m9_hawk']},
          {at:[1300,700],aggro:280,units:['h9_shield','h9_xbow','m9_boar']},{at:[1100,60],delay:30,units:['h9_engineer','h9_xbow','h9_xbow','m9_hawk']},
          {at:[1250,1100],delay:55,units:['h9_shield','h9_shield','h9_harcher','m9_boar']}],
  barks:[{at:'start',who:'songgol',text:'숲에선 내 매가 눈이오. 매가 내리꽂는 데를 노리시오!'},{at:20,who:'hayun',text:'흥, 매 없어도 나는 맞혀.'},
         {at:40,who:'songgol',text:'허허, 사냥꾼 아가씨 활 솜씨가 제법이군!'},{at:57,who:'seolhwa',text:'개울 쪽에서 방패병이 온다.'}],
  pre:[['sys','국경의 자작나무 숲. 나무 위 망대에 누군가 앉아 있다. 팔뚝에는 매 한 마리.','bg_forest9'],
       ['songgol','멈추시오. 거기서 한 발짝 더 오면 내 매가 눈알을 쪼아 먹소.','bg_forest9'],
       ['hayun','(활을 들며) 그 전에 내 화살이 그 매 깃털부터 맞힐걸.','bg_forest9'],
       ['songgol','…허. 사냥꾼이군. 손에 굳은살이 그 자리에 박인 걸 보니.','bg_forest9'],
       ['leon','우린 왕검성 국경 수비대예요. 한나라 척후가 이 숲으로 다닌다고 들었어요.','bg_forest9'],
       ['songgol','다닌다 뿐이오? 놈들이 덫을 망가뜨리고 짐승을 쫓아내 우리 마을이 굶게 생겼소. 좋소. 같이 몰아냅시다.','bg_forest9'],
       ['sys','숲 몰이 — 송골이 함께 싸워요. 송골의 매가 적에게 내리꽂히면 그 적은 크게 다치고 느려져요.']],
  post:[['sys','숲이 조용해졌다. 송골이 매에게 고기 조각을 던져 준다.','bg_forest9'],
        ['songgol','고맙소, 수비대장. 그런데… 밤이 문제요. 요즘 밤마다 늑대 떼가 미쳐 날뛰오. 등에 검은 돌이 돋은 늑대들이오.','bg_forest9'],
        ['danhwa','흑요석. …여기까지 퍼졌군.','bg_forest9'],
        ['songgol','한나라 척후 놈들이 그 늑대들을 몰고 다니는 걸 봤소. 오늘 밤 함께 지켜 주겠소?','bg_forest9'],
        ['hayun','…좋아. 사냥꾼끼리니까.','bg_forest9'],
        ['@aff',{hayun:2}]]},
 a9_6:{mul:M9,name:'늑대 떼와 한나라 척후',map:'m_forest9',tint:'night',story:1,node:[649,619],enemyLv:8,count:2,start:'forest9',bgm:'tense',
  objective:'흑요석 늑대 떼와 늑대를 모는 한나라 척후를 모두 물리치세요',win:'allDead',
  allies:[SONGGOL([600,700],3)],
  groups:[{at:[700,350],aggro:500,captain:{cls:'m9_alpha',name:'늑대 무리 우두머리',hp:4,atk:1.2,scale:1.6},units:['m9_wolf','m9_wolf','m9_wolf']},
          {at:[1100,300],aggro:400,units:['m9_wolf','m9_wolf','h9_xbow']},{at:[1300,800],aggro:350,units:['m9_wolf','m9_wolf','h9_harcher']},
          {at:[1100,60],delay:25,units:['m9_wolf','m9_wolf','m9_wolf','m9_hawk','m9_hawk']},{at:[100,800],delay:50,units:['m9_alpha','m9_wolf','m9_wolf','h9_xbow']}],
  barks:[{at:'start',who:'songgol',text:'늑대 울음이 셋… 아니, 열이 넘소!'},{at:26,who:'wolha',text:'여우 앞에서 늑대가 까불면 안 되지!'},{at:51,who:'yul',text:'뒤에서도 와요! 숲길 아래쪽!'}],
  pre:[['sys','그날 밤. 숲 한가운데 모닥불 하나. 나무 사이로 보랏빛 눈들이 하나둘 켜진다.','bg_camp9'],
       ['songgol','온다. 늑대들이 바람을 등지고 있소. 우리 냄새를 맡았소.','bg_camp9'],
       ['yul','(피리를 내려놓으며) 늑대 울음에 피리 소리를 맞춰 볼까 했는데… 저건 노래가 아니라 비명이네요.','bg_camp9'],
       ['sys','밤 숲 — 흑요석 늑대는 빠르고 떼로 덤벼요. 늑대 무리 우두머리를 먼저 쓰러뜨리면 늑대들이 흩어져요.']],
  post:[['sys','마지막 늑대가 쓰러지자 등의 흑요석이 부서져 가루가 되었다. 송골이 가루를 손가락으로 비벼 본다.','bg_camp9'],
        ['songgol','이 돌가루, 한나라 상인들이 가죽을 사러 올 때 들고 다니던 거요. 붉은 상단 깃발을 단 놈들.','bg_camp9'],
        ['yeonhwa','…왕지 상단이에요. 왕검성에서 흑요석을 북쪽 길로 보낸다던 그 편지.','bg_camp9'],
        ['songgol','수비대장. 우리 사냥꾼들도 수비대를 돕겠소. 요동성 성기 장군께 가 보시오. 국경에서 그분만큼 한나라를 잘 아는 이도 없소.','bg_camp9'],
        ['@aff',{wolha:1,yul:1,yeonhwa:1}]]},
 a9_7:{mul:M9,name:'요동 성 장수들과 회의',map:'m_yodong',story:1,node:[1101,605],enemyLv:8,count:2,start:'yodong9',bgm:'fortress',surv9:95,fire9:1,
  objective:'불화살 기습을 받은 요동성을 95초 동안 지키세요 — 성기 장군이 쓰러지면 실패 (불길 장판을 피하세요)',win:'surv9',
  allies:[SEONGGI([880,560])],
  groups:[{at:[866,1100],aggro:9999,units:['h9_shield','h9_shield','h9_engineer']},{at:[250,350],aggro:500,units:['h9_firearch','h9_firearch','h9_xbow']}],
  barks:[{at:2,who:'seonggi',text:'성문을 막아라! 불은 신경 쓰지 말고 문부터!'},{at:30,who:'sera',text:'성벽 위에서도 내려와!'},
         {at:60,who:'seonggi',text:'곰 부족, 허투루 들은 이름이 아니었군!'},{at:85,who:'scout9',text:'적이 물러갑니다! 뿔나팔 소리입니다!'}],
  pre:[['sys','요동성. 흙으로 쌓은 높은 성벽 안, 장수들이 모이는 큰 전각.','bg_yodong'],
       ['seonggi','그대가 왕검성에서 왔다는 곰 부족 수비대장인가. …생각보다 젊군.','bg_yodong'],
       ['leon','고주원입니다. 봉수대를 다시 올렸고, 국경 마을 사람들을 피란시켰습니다.','bg_yodong'],
       ['seonggi','들었네. 봉화가 오르는 걸 보고 이 늙은이 가슴이 다 뛰더군. 왕검성 대신들은 이 국경을 잊은 줄 알았는데.','bg_yodong'],
       ['seonggi','(가죽 지도를 짚으며) 한나라 선봉장 오량. 온몸을 쇠 찰갑으로 두른 거한이지. 놈이 강을 건너면 요동은—','bg_yodong'],
       ['sys','쉭— 불화살 하나가 창을 뚫고 기둥에 꽂혔다. 밖에서 함성이 터진다.','bg_yodong'],
       ['seonggi','…말이 길었군. 손님 대접은 싸움부터 하세!','bg_yodong'],
       ['sys','성 지키기 — 95초 동안 버티면 이겨요. 불화살이 떨어진 자리엔 불길 장판이 생겨요. 성기 장군이 함께 싸우고, 쓰러지면 실패예요.']],
  post:[['sys','뿔나팔 소리와 함께 한나라 병사들이 물러갔다. 성 곳곳에서 연기가 오른다.','bg_yodong'],
        ['seonggi','(숨을 고르며) 좋은 솜씨였네. 자, 하던 이야기를 마저 하지.','bg_yodong'],
        ['seonggi','오량은 강에 배다리를 놓고 있네. 공병대장 쇠말뚝이라는 놈이 밤낮으로 말뚝을 박지. 다리가 완성되면 기병 천 기가 한꺼번에 건너오네.','bg_yodong'],
        ['danhwa','다리를 끊어야겠군.','bg_yodong'],
        ['seonggi','그 전에 부탁이 하나 있네. 요동성 화살과 곡식이 바닥났어. 산길로 오는 보급 수레를 지켜 주게. 굶은 병사로는 다리를 끊으러 갈 수도 없네.','bg_yodong'],
        ['@aff',{sera:1,danhwa:1,elia:1}]]},
 a9_8:{mul:M9,name:'보급로 지키기',map:'m_pass',story:1,node:[1486,469],enemyLv:8,count:2,start:'pass9',bgm:'cavalry',escort9:'pass',
  objective:'보급 수레 셋을 요동성으로 호위하세요 (둘 이상 도착해야 해요)',win:'escort9',
  groups:[{at:[700,300],aggro:500,units:['h9_harcher','h9_harcher','h9_lancer']},{at:[1200,500],aggro:400,units:['h9_engineer','h9_firearch','h9_shield']}],
  barks:[{at:'start',who:'scout9',text:'수레 출발! 길이 좁으니 바짝 붙으시오!'},{at:25,who:'hayun',text:'위쪽 바위 위에 궁수!'},
         {at:50,who:'sera',text:'수레 하나가 불타! 불화살부터 막아!'},{at:75,who:'leon',text:'고개만 넘으면 요동성이야!'}],
  pre:[['sys','요동성으로 이어지는 좁은 산길. 소가 끄는 수레들에 곡식 자루와 화살 다발이 실려 있다.','bg_supply9'],
       ['jin','곡식, 화살, 또 곡식… 이걸 다 지켜야 해?','bg_supply9'],
       ['elia','굶은 병사는 칼을 들 힘도 없다. 이건 무기보다 중요하다.','bg_supply9'],
       ['sys','보급 호위 — 수레 셋이 산길을 따라 올라가요. 적은 수레를 노려요. 둘 이상이 도착하면 이기고, 둘 이상 부서지면 실패해요.']],
  post:[['sys','수레들이 요동성 성문으로 들어갔다. 성 안에서 환호성이 터진다.','bg_supply9'],
        ['seonggi','(달려 나오며) 고맙네! 이걸로 한 달은 버티네. 그리고… 척후가 돌아왔네. 배다리가 강 가운데를 넘었다는군.','bg_supply9'],
        ['leon','오늘 밤 끊으러 가요.','bg_supply9'],
        ['seonggi','쇠말뚝은 말뚝 셋으로 배들을 붙잡아 두고 있네. 말뚝을 뽑으면 다리는 강물에 쓸려 가지.','bg_supply9'],
        ['@aff',{jin:1,elia:1}]]},
 a9_9:{mul:M9,name:'한나라 공병의 다리',map:'m_bridge9',story:1,node:[932,265],enemyLv:8,count:2,start:'bridge9',bgm:'fortress',
  objective:'배다리를 붙잡고 있는 말뚝 셋을 모두 부수세요 (공병대장 쇠말뚝이 말뚝을 고쳐요)',win:'stakes9',
  groups:[{at:[700,250],aggro:600,captain:{cls:'soemal',name:'공병대장 쇠말뚝',hp:4.2,atk:1.15,sheet:'g_soemal',pt:'p_soemal',scale:1.3},units:['h9_engineer','h9_engineer','h9_shield']},
          {at:[400,200],aggro:400,units:['h9_xbow','h9_xbow','h9_engineer']},{at:[1050,550],aggro:350,units:['h9_shield','h9_engineer','h9_firearch']},
          {at:[200,150],delay:30,units:['h9_engineer','h9_engineer','h9_shield','h9_xbow']},{at:[500,100],delay:60,units:['h9_shield','h9_shield','h9_firearch','h9_xbow']}],
  barks:[{at:'start',who:'boss',text:'곰 새끼들이 다리 구경 왔나! 망치 맛 좀 봐라!'},{at:'boss66',who:'boss',text:'말뚝은 내가 박는 대로 다시 선다!'},
         {at:'boss33',who:'boss',text:'으아아! 다리는 무너져도 쇠말뚝은 안 무너진다!'},{at:25,who:'yeonhwa',text:'말뚝이에요! 말뚝 셋만 부수면 돼요!'}],
  pre:[['sys','새벽 안개 낀 강. 작은 배들을 엮은 배다리가 강 가운데까지 뻗어 있다. 굵은 말뚝 셋이 밧줄로 배들을 붙잡고 있다.','bg_bridge9'],
       ['soemal','하하! 오늘 해 지기 전에 다리가 저 건너편에 닿는다! 더 세게 박아라!','bg_bridge9'],
       ['jin','저 아저씨 목소리가 강 건너까지 들려.','bg_bridge9'],
       ['leon','말뚝을 부수자. 다리는 강이 가져갈 거야.','bg_bridge9'],
       ['sys','다리 끊기 — 배다리 위 말뚝 셋을 부수면 이겨요. 쇠말뚝은 망치로 땅을 내려쳐요(빛나는 원에서 비키세요). 2단계부터는 말뚝을 고쳐요.']],
  post:[['sys','마지막 말뚝이 쪼개지자 밧줄이 튕겨 나갔다. 배다리가 삐걱거리며 꺾이더니 강물에 휩쓸려 떠내려간다.','bg_bridge9'],
        ['soemal','(물에 빠졌다 기어 나오며) 내, 내 다리…! 석 달 걸린 내 다리이이!','bg_bridge9'],
        ['sys','쇠말뚝은 강 건너로 헤엄쳐 달아났다. 그때 상류 쪽에서 낮고 무거운 뿔나팔 소리가 울렸다.','bg_bridge9'],
        ['hayun','…상류 여울목. 말들이 물을 건너고 있어. 맨 앞에… 온통 까만 쇠로 덮인 사람.','bg_bridge9'],
        ['seonggi','(말을 타고 달려오며) 오량이다! 다리가 끊기자 여울로 직접 건너오는군! 요새 앞 들판에서 막아야 하네!','bg_bridge9'],
        ['@aff',{jin:1,yeonhwa:1}]]},
 a9_10:{mul:[1.85,1.9],name:'한나라 선봉장 철갑 오량',map:'m_ironfield',story:1,node:[757,361],enemyLv:9,count:2,start:'iron9',bgm:'ironarmor',
  objective:'여울을 건너온 철갑 오량을 쓰러뜨리세요 — 철갑을 먼저 깨야 큰 피해를 줄 수 있어요',win:'boss',
  allies:[SEONGGI([700,760],5),SONGGOL([1050,760],3.5)],
  groups:[{at:[866,450],aggro:900,captain:{cls:'oryang',name:'한나라 선봉장 철갑 오량',hp:3.2,atk:1.15,sheet:'g_oryang',pt:'p_oryang',scale:1.4},units:['h9_guard','h9_guard','h9_lancer']},
          {at:[400,420],aggro:350,units:['h9_lancer','h9_lancer','h9_harcher']},{at:[1350,420],aggro:350,units:['h9_shield','h9_xbow','h9_xbow']},
          {at:[300,380],delay:45,units:['h9_lancer','h9_lancer','h9_harcher','h9_harcher']},{at:[1400,380],delay:85,units:['h9_guard','h9_shield','h9_xbow','h9_firearch']}],
  barks:[{at:'start',who:'boss',text:'다리를 끊은 게 너희냐. 좋다. 쇠는 물에 젖지 않는다.'},{at:'boss66',who:'boss',text:'갑옷 한 겹 벗긴 걸로 우쭐대지 마라. 기병, 돌격!'},
         {at:'boss33',who:'boss',text:'오량은 물러서지 않는다! 한 발짝도!'},{at:'boss15',who:'seonggi',text:'지금이다! 놈의 쇠가 다 깨졌다!'}],
  pre:[['sys','요새 앞 진흙 들판. 부러진 창과 깃발이 꽂힌 땅 위로 안개가 깔렸다. 여울 쪽에서 검은 그림자가 걸어 나온다.','bg_ironfield'],
       ['oryang','국경 수비대장. 이름을 대라. 내가 벤 자의 이름은 기억해 둔다.','bg_ironfield'],
       ['leon','하랑 곰 부족, 고주원.','bg_ironfield'],
       ['oryang','곰이라. 곰 가죽은 내 갑옷 안감으로 쓰기 좋겠군.','bg_ironfield'],
       ['seonggi','(옆으로 다가오며) 주원, 저 갑옷은 칼로 베어지지 않네. 쇠가 갈라질 때까지 두들겨야 해. 갈라지면, 그때 찌르게.','bg_ironfield'],
       ['songgol','(나무 위에서) 내 매가 놈의 투구를 노리겠소!','bg_ironfield'],
       ['sys','막 보스 — 철갑 오량은 체력이 3줄이에요. 철갑이 남아 있는 동안 받는 피해가 크게 줄어요 — 계속 때려 철갑을 깨면 잠깐 휘청여요. 2단계엔 철갑을 다시 두르고 기병 돌격(붉은 선)과 친위병을 불러요. 3단계엔 광폭해져요.']],
  post:[['sys','마지막 일격에 검은 찰갑이 산산이 흩어졌다. 오량이 철극을 짚고 한쪽 무릎을 꿇는다.','bg_ironfield'],
        ['oryang','…곰 부족. 오늘은 네가 이겼다. 하지만 나는 선봉일 뿐이다.','bg_ironfield'],
        ['oryang','본대는 흑철 요새에 있다. 강 건너 산 위에 쇠로 쌓은 요새. 공손도 장군의 군대가 겨울을 기다리고 있지.','bg_ironfield'],
        ['oryang','강이 얼면… 다리는 필요 없다.','bg_ironfield'],
        ['sys','오량은 그 말을 남기고 쓰러졌다. 남은 한나라 병사들이 여울로 도망쳐 건너간다.','bg_ironfield'],
        ['seonggi','흑철 요새… 한나라가 국경 너머에 쌓았다는 그 쇠 요새가 정말 있었군.','bg_ironfield'],
        ['seonggi','주원. 그대들 덕에 요동이 한숨 돌렸네. 이 늙은이도 그대 깃발 아래 서겠네.','bg_ironfield'],
        ['sera','(작게) …주원. 깃발엔 뭘 그릴지 정했어?','bg_ironfield'],
        ['leon','다리 셋 달린 까마귀. 해를 품은 새. 어릴 때 어머니 이야기에 나오던 거야.','bg_ironfield'],
        ['@aff',{sera:1,hayun:1,danhwa:1}],
        ['sys','9막 「국경 수비대」 완료!\n요동 국경을 지키고 한나라 선봉장 철갑 오량을 물리쳤어요. 오량의 철극(전설)과 철갑 찰갑을 얻었어요.\n다음은 10막 「흑철의 그림자」 — 강 건너 흑철 요새로! (지도 위 [막 선택])','bg_ironfield']]},
 /* 9막 보조 전투 */
 s_a9_patrol:{mul:M9,name:'국경 순찰',map:'m_plain9',side:1,unlock:'a9_4',node:[270,810],enemyLv:8,count:2,start:'plain9',bgm:'cavalry',
  objective:'들판을 어슬렁거리는 한나라 기병을 몰아내세요',win:'allDead',
  groups:[{at:[1300,300],aggro:9999,units:['h9_lancer','h9_harcher','h9_harcher']},{at:[1400,700],aggro:500,units:['h9_lancer','h9_lancer','h9_harcher']},{at:[900,150],delay:30,units:['h9_harcher','h9_harcher','h9_lancer','h9_lancer']}],
  pre:[['maro','서쪽 들판에 또 먼지가 이오. 한 바퀴 돌아 주시겠소?']],post:[['maro','수고했소! 봉화용 장작을 넉넉히 챙겨 두었소. 가져가시오.']]},
 s_a9_beacon:{mul:M9,name:'봉수대 지키기',map:'m_beacon',side:1,unlock:'a9_2',node:[1419,932],enemyLv:8,count:2,start:'beacon9',bgm:'fortress',
  objective:'봉수대를 끄러 오는 한나라 병사를 모두 물리치세요',win:'allDead',
  groups:[{at:[300,900],aggro:400,units:['h9_engineer','h9_engineer','h9_xbow']},{at:[1450,800],aggro:400,units:['h9_shield','h9_firearch','h9_xbow']},{at:[300,900],delay:30,units:['h9_lancer','h9_engineer','h9_engineer','h9_firearch']}],
  pre:[['scout9','봉수대 쪽에 한나라 놈들이 붙었습니다!']],post:[['scout9','봉화는 무사합니다! 이 신호 거울을 받으십시오.']]},
});
for(const id of ['a9_1','a9_2','a9_3','a9_4','a9_5','a9_6','a9_7','a9_8','a9_9','a9_10','s_a9_patrol','s_a9_beacon'])BATTLES[id].id=id;

/* 8막 끝 안내 문구 */
(function(){const p=BATTLES.a8_10&&BATTLES.a8_10.post;if(p){const l=p[p.length-1];if(l&&/9막/.test(l[1]))l[1]='8막 「성 안의 그림자」 완료!\n일행이 국경 수비대가 되었어요. 이제 거점은 왕검성, 병사들도 왕검성 수비대 차림으로 바뀌어요.\n다음은 9막 「국경 수비대」 — 요동 국경으로! (지도 위 [막 선택])'}})();

/* ---------- 9막 장(章) ---------- */
(function(){const i=CHAPTERS.findIndex(c=>c.no===8);CHAPTERS.splice(i+1,0,{no:9,name:'국경 수비대',map:'map9',hub:[514,1013],
  story:['a9_1','a9_2','a9_3','a9_4','a9_5','a9_6','a9_7','a9_8','a9_9','a9_10'],side:['s_a9_patrol','s_a9_beacon']})})();
ACT_BOSS.add('a9_10');
(function(){if(typeof lvAtIdx!=='function')return;const base=80;
  ['a9_1','a9_2','a9_3','a9_4','a9_5','a9_6','a9_7','a9_8','a9_9','a9_10'].forEach((id,s)=>{BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+s))});
  ['s_a9_patrol','s_a9_beacon'].forEach(id=>BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+5)-1))})();

/* ---------- 9막 유니크·전설 (icons_9 4×2) ---------- */
(function(){const X=[['x9_ironji','weapon','polearm','오량의 철극',{atkPct:12,critDmg:24,armorPen:10,hpPct:6,s1Rank:1},'한나라 선봉장 오량의 무거운 쇠 극. 붉은 술이 피에 젖어 검붉다.',5,[0,0]],
  ['x9_sledge','weapon','gsword','쇠말뚝의 큰 망치',{atkPct:9,critDmg:16,splashPct:8},'공병대장 쇠말뚝이 말뚝을 박던 쇠망치. 휘두르면 땅이 울린다.',4,[1,0]],
  ['x9_oldsword','weapon','sword','성기의 청동검',{atkPct:7,crit:5,squadAtk:5,dmgRed:3},'요동성을 지켜 온 늙은 장수의 청동검. 손잡이 가죽이 세월에 닳았다.',4,[2,0]],
  ['x9_hawkbow','weapon','bow','송골의 매깃 활',{atkPct:8,crit:6,rangePct:6,acc:5},'국경 숲 사냥꾼 우두머리가 쓰던 짧은 활. 매 깃털이 매달려 있다.',4,[3,0]],
  ['x9_ironlamellar','armor','plate','철갑 찰갑',{hpPct:12,dmgRed:6,def:6,counter:5},'오량의 친위병이 입던 검은 쇠 찰갑. 붉은 끈으로 미늘을 엮었다.',5,[0,1]],
  ['r9_falconglove','acc','bracelet','매사냥 장갑',{aspd:6,crit:4,spd:4},'송골이 준 두꺼운 가죽 장갑. 매가 앉았던 발톱 자국이 남아 있다.',4,[1,1]]];
  for(const [id,slot,type,name,mods,desc,grade,ic] of X){const B=itemBase(slot,type,9);const m={...mods};
    ITEMS[id]={name,slot,type,grade,price:0,mods:{...B.mods,...m},fixed:m,desc,special:true,ilvl:9,icon:['icons_9',ic[0],ic[1]]}}})();
CONS.firewood={name:'봉화 장작',price:200,battle:true,desc:'아군 전체 공격력 +15% (12초) — 봉화가 오르면 힘이 솟아요'};
CONS.signalmirror={name:'신호 거울',price:260,battle:true,desc:'적 전체 이동 -40%·공격 속도 -20% (6초) — 원군이 온 척 속여요'};
const _iconOfA9=iconOf;iconOf=function(id){if(id==='firewood')return['icons_9',2,1];if(id==='signalmirror')return['icons_9',3,1];return _iconOfA9(id)};
const _iconHTMLA9=iconHTML;iconHTML=function(id,sz=32){const ic=typeof id==='string'?iconOf(id):id;
  if(ic&&ic[0]==='icons_9')return`<i class="ico" style="width:${sz}px;height:${sz}px;image-rendering:auto;background-image:url(assets/icons_9.png);background-position:-${ic[1]*sz}px -${ic[2]*sz}px;background-size:${4*sz}px auto"></i>`;
  return _iconHTMLA9(id,sz)};
const _useConsA9=useCons;useCons=function(id){if(id!=='firewood'&&id!=='signalmirror')return _useConsA9(id);
  if(!W||W.over||(S.cons[id]||0)<=0||W.consCd>0)return false;const C=ctrlGen();if(!alive(C))return false;
  if(id==='firewood'){sfx('beaconlight');spFx('fx_k',0,C.x,C.y-50,200,1,{a:.9});W.fx.push({k:'ring',x:C.x,y:C.y-10,t:0,c:'#ffb060',r:320});
    for(const a of W.units)if(!a.dead&&a.team===0)addBuff(a,'atkPct',15,12,'firewood')}
  else{sfx('volley');W.fx.push({k:'ring',x:C.x,y:C.y-10,t:0,c:'#a0d8ff',r:420});pushText(C.x,C.y-100,'원군이다!','#a0d8ff',1);
    for(const e of W.units)if(!e.dead&&e.team===1){addBuff(e,'spd',-40,6,'mirror');addBuff(e,'aspd',-20,6,'mirror')}}
  S.cons[id]--;W.consCd=1;saveGame();if(typeof updateHud==='function')updateHud();return true};
const A9_GIFT={a9_5:['x9_hawkbow'],a9_6:['r9_falconglove'],a9_7:['x9_oldsword'],a9_9:['x9_sledge'],a9_10:['x9_ironji','x9_ironlamellar']};
const A9_CONS={a9_2:{firewood:2},a9_8:{signalmirror:1},s_a9_patrol:{firewood:1},s_a9_beacon:{signalmirror:1}};
const _battleRewardsA9=battleRewards;battleRewards=function(win){const id=W&&W.bid,first=id&&!isCleared(id);const rep=_battleRewardsA9(win);
  if(win&&first&&A9_GIFT[id]){A9_GIFT[id].forEach(it=>{grantItem(it);rep.drops.push('★ '+ITEMS[it].name)});saveGame()}
  if(win&&A9_CONS[id]&&(first||BATTLES[id].side)){for(const k in A9_CONS[id]){S.cons[k]=(S.cons[k]||0)+A9_CONS[id][k];rep.drops.push(`${CONS[k].name} ×${A9_CONS[id][k]}`)}saveGame()}return rep};

/* ---------- 보스 단계 패턴 ---------- */
Object.assign(BP,{
 a9_9:[{n:'쇠망치',t:'망치로 땅을 내려쳐요 — 빛나는 원에서 비키세요'},{n:'말뚝 박기',t:'12초마다 가장 약한 말뚝을 고쳐요 — 말뚝을 몰아서 부수세요',summon:{every:13,list:['h9_engineer','h9_engineer'],max:6}},
       {n:'성난 망치',t:'빨라지고 받는 피해 +25%',berserk:1}],
 a9_10:[{n:'철갑',t:'철갑이 남아 있는 동안 받는 피해가 크게 줄어요 — 계속 때려 깨세요'},
        {n:'기병 돌격',t:'철갑을 다시 두르고, 8초마다 붉은 선으로 돌격 + 친위병을 불러요',charge:{every:8,mul:1.5},summon:{every:14,list:['h9_guard','h9_lancer'],max:6}},
        {n:'물러서지 않는 자',t:'광폭 — 더 세게 휘두르고 받는 피해 +25%',berserk:1,charge:{every:7,mul:1.6}}],
});
BOSS_UNIQ.soemal={n:'땅 울리기',d:'8초마다 망치로 땅을 내려쳐 주변을 느리게 해요',g:'🔨'};
BOSS_UNIQ.oryang={n:'철갑',d:'철갑이 남아 있으면 받는 피해 65% 감소',g:'🛡'};

/* ---------- 전투 준비 ---------- */
function nearW9(x,y){if(walkable(x,y))return[x,y];const [cx,cy]=nearestWalkCell(Math.floor(x/CELL),Math.floor(y/CELL));return[(cx+.5)*CELL,(cy+.5)*CELL]}
function spawnE9(cls,x,y){const f=troopFinal(cls,W.enemyLv,{},{},{});f.hp=Math.round(f.hp*W.mul[0]*BAL.ehp*BAL.armyHp);f.atk*=W.mul[1]*BAL.eatk*BAL.armyAtk;f.def+=1;
  const [nx,ny]=nearW9(x,y);const u=makeUnit({team:1,cls,x:nx,y:ny,group:0,stats:f});W.units.push(u);return u}
function spawnEsc9(cls,x,y,hpMul){const f=troopFinal(cls,W.enemyLv,{},{},{});f.hp=Math.round(f.hp*hpMul);f.atk=0;
  const u=makeUnit({team:0,cls,x,y,squad:-1,stats:f,npcAlly:true});u.npcAlly=true;u.escort9=true;u.wp=1;W.units.push(u);return u}
const _newBattleA9=newBattle;newBattle=function(id){_newBattleA9(id);const def=BATTLES[id];if(!W)return;
  if(def.surv9){W.surv9=def.surv9;W.wave9=8;W.prog9=0}
  if(def.fire9){W.fires9=[];W.fireT9=4}
  if(def.escort9){const R=ROUTE9[def.escort9];W.esc9={route:R,arrived:0,need:def.escort9==='pass'?2:3,total:def.escort9==='pass'?3:6};W.wave9=10;
    for(let i=0;i<W.esc9.total;i++){const [x,y]=nearW9(R[0][0]-i*34+(i%2)*20,R[0][1]-i*22);
      const u=spawnEsc9(def.escort9==='pass'?'r9_cart':'r9_refugee',x,y,def.escort9==='pass'?W.mul[0]*.9:W.mul[0]*.75);u.delay9=i*(def.escort9==='pass'?2.5:1.2)}}
  if(id==='a9_9'){W.stakes9=STAKE9.map(p=>{const u=spawnE9('stake9',p[0],p[1]);u.maxhp=u.hp=Math.round(u.maxhp*1.6);u._home=[u.x,u.y];return u})}
  if(id==='a9_10'){const B=W.units.find(u=>u.cls==='oryang');if(B){B.armor9=B.maxhp*.28;B.armorMax9=B.armor9;B._ph9=1}}
  if(/^a9_|s_a9_/.test(id)){
    if(id==='a9_2'||id==='s_a9_beacon')setTimeout(()=>sfx('beaconlight'),800);
    if(id==='a9_4'||id==='a9_3'||id==='s_a9_patrol'||id==='a9_8')setTimeout(()=>sfx('cavalry'),700);
    if(id==='a9_5')setTimeout(()=>sfx('hawkcry'),900);
    if(id==='a9_6')setTimeout(()=>sfx('howl'),900);
    if(id==='a9_7')setTimeout(()=>sfx('volley'),600);
    if(id==='a9_9')setTimeout(()=>sfx('stakehammer'),700);
    if(id==='a9_10')setTimeout(()=>sfx('armorclank'),800);}};

const _checkEndA9=checkEnd;checkEnd=function(){if(!W||W.over)return _checkEndA9();
  const SG=W.units.find(u=>u.npcGen==='seonggi');if(W.bid==='a9_7'&&SG&&SG.dead){pushText(SG.x,SG.y-60,'성기 장군이 쓰러졌다!','#ff6060',1);endBattle(false);return}
  if(W.surv9){if(W.gens.every(g=>g.dead)){endBattle(false);return}
    if(W.prog9>=W.surv9){W.units.forEach(u=>{if(u.team===1&&!u.dead){u.dead=true;u.deadT=0}});sfx(W.bid==='a9_2'?'beaconlight':'volley');endBattle(true)}return}
  if(W.esc9){const E=W.esc9;if(W.gens.every(g=>g.dead)){endBattle(false);return}
    const alive9=W.units.filter(u=>u.escort9&&!u.dead&&!u.safe9).length;
    if(E.arrived+alive9<E.need){pushText(ctrlGen().x,ctrlGen().y-90,W.bid==='a9_8'?'수레를 너무 많이 잃었다…':'피란민을 지키지 못했다…','#ff6060',1);endBattle(false);return}
    if(alive9===0&&E.arrived>=E.need){W.units.forEach(u=>{if(u.team===1&&!u.dead){u.dead=true;u.deadT=0}});endBattle(true)}return}
  if(W.stakes9){if(W.gens.every(g=>g.dead)){endBattle(false);return}
    if(W.stakes9.every(s=>s.dead)){sfx('bridgecrash');W.shake=1;W.units.forEach(u=>{if(u.team===1&&!u.dead){u.dead=true;u.deadT=0}});endBattle(true)}return}
  return _checkEndA9()};

/* 호위 대상: 길을 따라 걸어감 */
const _allyTroopA9=allyTroop;allyTroop=function(u,dt){if(!u.escort9)return _allyTroopA9(u,dt);
  if(u.safe9){u.moving=false;return}if(u.delay9>0){u.delay9-=dt;u.moving=false;return}
  const R=W.esc9.route;const p=R[Math.min(u.wp,R.length-1)];const d=Math.hypot(p[0]-u.x,p[1]-u.y);
  const scared=W.units.some(e=>!e.dead&&e.team===1&&dist(e,u)<70);
  if(d<40){if(u.wp>=R.length-1){u.safe9=true;W.esc9.arrived++;u.moving=false;pushText(u.x,u.y-70,W.bid==='a9_8'?'수레 도착!':'피란 완료!','#a0ffa0',0);sfx('click');u.dead=true;u.deadT=99;u.hp=0;u.noCorpse=true;return}u.wp++;return}
  moveTo(u,p[0],p[1],dt,scared?.55:1)};

/* ---------- 매 순간: 버티기 · 불화살 · 매 · 성기 · 보스 기술 ---------- */
const _updateA9=update;update=function(dt){_updateA9(dt);if(!W||W.over)return;const def=BATTLES[W.bid]||{};
  /* 버티기: 봉수대 둘레에 적이 붙으면 진행이 느려짐 */
  if(W.surv9){let rate=1;if(W.bid==='a9_2'){const n=W.units.filter(e=>!e.dead&&e.team===1&&Math.hypot(e.x-BEACON9[0],e.y-BEACON9[1])<200).length;rate=n?Math.max(.25,1-.25*n):1;
      W.bfx9=(W.bfx9||0)-dt;if(W.bfx9<=0){W.bfx9=1.4;spFx('fx_k',0,BEACON9[0],BEACON9[1]-40,120+Math.min(1,W.prog9/W.surv9)*120,1.4,{a:.85})}}
    W.prog9+=dt*rate;const left=Math.ceil(W.surv9-W.prog9);if(left!==W._left9&&left>=0&&left%10===0){W._left9=left;const C=ctrlGen();if(C)pushText(C.x,C.y-100,rate<1?`버티기 ${left}초 (불길이 약해져요!)`:`버티기 ${left}초`,rate<1?'#ffb080':'#ffe08a',1)}
    W.wave9-=dt;if(W.wave9<=0){W.wave9=Math.max(7,12-W.time/20);
      if(W.bid==='a9_2'){const L=[[300,940],[1500,800]];const p=L[Math.floor(Math.random()*2)];['h9_engineer',Math.random()<.5?'h9_shield':'h9_xbow',W.time>40?'h9_firearch':'h9_engineer'].forEach((c,i)=>spawnE9(c,p[0]+i*30,p[1]-i*12))}
      else if(W.bid==='a9_7'){const L=[[866,1110],[240,300],[1500,320]];const p=L[Math.floor(Math.random()*3)];['h9_shield',Math.random()<.5?'h9_engineer':'h9_lancer','h9_firearch'].forEach((c,i)=>spawnE9(c,p[0]+i*30,p[1]-i*15))}}}
  /* 호위: 적이 주기적으로 습격 */
  if(W.esc9){W.wave9-=dt;if(W.wave9<=0){W.wave9=Math.max(9,14-W.time/25);const ali=W.units.filter(u=>u.escort9&&!u.dead&&!u.safe9);const tg=ali[Math.floor(Math.random()*ali.length)];
    if(tg){const an=Math.random()*6.28;const list=W.bid==='a9_8'?['h9_harcher','h9_lancer',W.time>40?'h9_firearch':'h9_harcher']:['h9_lancer','h9_harcher',W.time>40?'h9_firearch':'h9_lancer'];
      list.forEach((c,i)=>{const e=spawnE9(c,tg.x+Math.cos(an)*420+i*28,tg.y+Math.sin(an)*300);e.target=tg;e.tT=3});sfx('cavalry')}}}
  /* 요동성 불화살: 불길 장판 */
  if(W.fires9){W.fireT9-=dt;if(W.fireT9<=0){W.fireT9=4;const al=W.units.filter(a=>!a.dead&&a.team===0);const t=al[Math.floor(Math.random()*al.length)];
      if(t&&W.fires9.length<8){const [x,y]=nearW9(t.x+(Math.random()-.5)*140,t.y+(Math.random()-.5)*100);sfx('volley');W.fx.push({k:'ring',x,y,t:0,c:'#ff9050',r:75});
        W.delayed.push({t:.9,f:()=>{if(!W||W.over)return;W.fires9.push({x,y,t:12});W.zones.push({kind:'inferno',x,y,r:72,t:12,team:1,v:16+W.enemyLv*.6,src:null});sfx('fireroar')}})}}
    for(const f of W.fires9){f.t-=dt;f.fx=(f.fx||0)-dt;if(f.fx<=0){f.fx=1.1;spFx('fx_i',1,f.x,f.y-30,150,1.2,{a:.75})}}W.fires9=W.fires9.filter(f=>f.t>0)}
  /* 말뚝은 제자리 */
  if(W.stakes9)for(const s of W.stakes9)if(!s.dead){s.moving=false;s.path=null;s.x=s._home[0];s.y=s._home[1]}
  for(const u of W.units){if(u.dead)continue;
    /* 송골의 매 */
    if(u.team===0&&u.npcGen==='songgol'){u.hawkT=(u.hawkT==null?4:u.hawkT)-dt;if(u.hawkT<=0){const tg=W.units.filter(e=>!e.dead&&e.team===1&&!e.stake9&&dist(e,u)<520);
      if(tg.length){u.hawkT=8;u.skillAnim=.6;const t=tg.sort((a,b)=>(b.boss?1:0)-(a.boss?1:0)||(a.hp/a.maxhp)-(b.hp/b.maxhp))[0];sfx('hawkcry');spFx('fx_k',1,t.x,t.y-40,170,.7,{a:.95});
        W.delayed.push({t:.45,f:()=>{if(!W||W.over||t.dead)return;damage(u,t,atkOf(u)*2.2,{skill:true});addBuff(t,'spd',-40,3,'hawk')}})}else u.hawkT=1.5}}
    /* 성기의 호령 */
    if(u.team===0&&u.npcGen==='seonggi'){u.cmdT=(u.cmdT==null?6:u.cmdT)-dt;if(u.cmdT<=0&&W.units.some(e=>!e.dead&&e.team===1&&dist(e,u)<260)){u.cmdT=10;u.skillAnim=.7;sfx('shieldslam');
      spFx('fx_k',5,u.x,u.y-20,240,.8,{a:.9});pushText(u.x,u.y-90,'버텨라!','#a0d8ff',0);for(const a of W.units)if(!a.dead&&a.team===0&&dist(a,u)<260){addBuff(a,'atkPct',12,6,'seonggi');addBuff(a,'dmgRed',10,6,'seonggi')}}}
    /* 마로 (8막과 같은 방패 함성) */
    if(u.team===0&&u.npcGen==='maro'&&/^a9_/.test(W.bid)){u.guardT=(u.guardT==null?6:u.guardT)-dt;if(u.guardT<=0&&W.units.some(e=>!e.dead&&e.team===1&&dist(e,u)<120)){u.guardT=9;u.skillAnim=.6;sfx('hit5');
      W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#ffd27a',r:160});for(const a of W.units)if(!a.dead&&a.team===0&&dist(a,u)<160)addBuff(a,'dmgRed',15,5,'maro');
      for(const e of W.units)if(!e.dead&&e.team===1&&dist(e,u)<110)damage(u,e,atkOf(u)*1.3,{skill:true})}}
    if(u.team!==1)continue;
    /* 늑대 우두머리가 쓰러지면 늑대들이 흩어짐 — 우두머리의 울음은 늑대를 빠르게 */
    if(u.cls==='m9_alpha'){u.howlT=(u.howlT==null?5:u.howlT)-dt;if(u.howlT<=0){u.howlT=11;sfx('howl');pushText(u.x,u.y-80,'아우우—','#c0a0ff',0);for(const e of W.units)if(!e.dead&&e.team===1&&e.cls==='m9_wolf'&&dist(e,u)<320){addBuff(e,'spd',25,5,'howl');addBuff(e,'aspd',20,5,'howl')}}}
    if(!u.boss)continue;
    /* 쇠말뚝: 땅 울리기 + 말뚝 고치기 */
    if(u.cls==='soemal'){u.slamT=(u.slamT==null?5:u.slamT)-dt;if(u.slamT<=0){const tg=W.units.filter(a=>!a.dead&&a.team===0&&dist(a,u)<260);
        if(tg.length){u.slamT=bpPhase(u)>=3?6:8;u.skillAnim=.7;const tx=u.x,ty=u.y;W.fx.push({k:'ring',x:tx,y:ty,t:0,c:'#ffcf70',r:130});pushText(u.x,u.y-100,'땅 울리기!','#ffcf70',0);
          W.delayed.push({t:.9,f:()=>{if(!W||W.over||u.dead)return;sfx('stakehammer');W.shake=.6;spFx('fx_k',2,tx,ty-20,240,.7,{a:1});
            for(const a of W.units)if(!a.dead&&a.team===0&&Math.hypot(a.x-tx,a.y-ty)<130){damage(u,a,atkOf(u)*1.4,{skill:true});addBuff(a,'spd',-45,2.5,'slam')}}})}else u.slamT=1}
      if(bpPhase(u)>=2&&W.stakes9){u.fixT=(u.fixT==null?6:u.fixT)-dt;if(u.fixT<=0){u.fixT=12;const st=W.stakes9.filter(s=>!s.dead).sort((a,b)=>a.hp/a.maxhp-b.hp/b.maxhp)[0];
        if(st&&st.hp<st.maxhp){st.hp=Math.min(st.maxhp,st.hp+st.maxhp*.22);sfx('stakehammer');pushText(st.x,st.y-70,'말뚝 다시 박기!','#ffcf70',1);spFx('fx_k',2,st.x,st.y-20,150,.6,{a:.9})}}}}
    /* 오량: 철갑 다시 두르기 */
    if(u.cls==='oryang'){const ph=bpPhase(u);if(ph>u._ph9){u._ph9=ph;if(ph===2){u.armor9=u.maxhp*.16;u.armorMax9=u.armor9;sfx('armorclank');pushText(u.x,u.y-110,'철갑을 다시 두른다!','#c8c8d8',1);spFx('fx_k',4,u.x,u.y-40,190,.6,{a:.6})}}
      if(u.armor9>0){u.armFx=(u.armFx||0)-dt;if(u.armFx<=0){u.armFx=2.2;W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#b8b8c8',r:60})}}}}};

/* 오량 철갑: 받는 피해 줄이기 · 깨지면 휘청 */
const _damageA9=damage;damage=function(src,t,amt,opt){
  if(t&&t.cls==='oryang'&&t.armor9>0&&!t.dead&&amt>0){t.armor9-=amt;amt*=.35;
    if(Math.random()<.08)pushText(t.x+(Math.random()-.5)*30,t.y-80,'철갑!','#c8c8d8',0);
    if(t.armor9<=0){t.armor9=0;sfx('armorclank');W.shake=.7;spFx('fx_k',4,t.x,t.y-40,220,.8,{a:1});pushText(t.x,t.y-110,'철갑이 깨졌다!','#ffe08a',1);addBuff(t,'spd',-70,3,'stagger');addBuff(t,'vuln',30,5,'stagger')}}
  const r=_damageA9(src,t,amt,opt);
  if(src&&t&&!t.dead&&!(opt&&opt.dot)){
    if(src.cls==='h9_firearch'&&!(opt&&opt.skill)){t.burnT=3;t.burnDps=Math.max(2,atkOf(src)*.22);t.burnSrc=src}
    else if(src.cls==='h9_lancer'&&!(opt&&opt.skill)&&src.moving)addBuff(t,'spd',-25,1.2,'lance')}return r};
const _killA9=kill;kill=function(u,src){const r=_killA9(u,src);
  if(u.cls==='m9_wolf'||u.cls==='m9_alpha')sfx('howl');
  else if(u.stake9){sfx('bridgecrash');W.shake=.5;pushText(u.x,u.y-70,'말뚝이 부러졌다!','#ffe08a',1);spFx('fx_k',2,u.x,u.y-20,200,.7,{a:.9})}
  else if(u.cls==='oryang'||u.cls==='h9_guard')sfx('armorclank');
  if(u.cls==='m9_alpha'&&W&&W.bid==='a9_6'){for(const e of W.units)if(!e.dead&&e.team===1&&e.cls==='m9_wolf'&&dist(e,u)<300)addBuff(e,'atkPct',-25,8,'scatter')}
  return r};

/* ---------- 지도: 9막 음악 ---------- */
const _showMapA9=showMap;showMap=function(...a){const r=_showMapA9(...a);try{const ch=CHAPTERS[typeof withTierView==='function'?withTierView(()=>curChapter()):curChapter()];
  if(ch&&ch.no===9&&scene!=='battle')music('frontier')}catch(e){}return r};
