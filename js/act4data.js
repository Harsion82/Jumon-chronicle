"use strict";
/* =====================================================================
   4막 「구미호의 숲」 — 요호족의 숲 · 사냥꾼과 왕지 상단 · 흑무당 사월 · 아홉 꼬리 정령 소은
   ===================================================================== */
(function(){const L={map4:'jpg',m_birch:'jpg',m_huntcamp:'jpg',m_foxpen:'jpg',m_foxvillage:'jpg',m_burnforest:'jpg',m_altar:'jpg',m_sanctum:'jpg',
  bg_birch:'jpg',bg_huntcamp:'jpg',bg_foxpen:'jpg',bg_foxvillage:'jpg',bg_altar:'jpg',bg_sanctum:'jpg',bg_dmemory:'jpg',
  g_bangul:'png',g_bangul_bound:'png',g_cheongrang:'png',g_deotbal:'png',g_sawol:'png',t_hunter:'png',t_fox:'png',fx_d:'jpg',icons_y:'png'};
  for(const k of ['bangul','eunkkori','cheongrang','deotbal','sawol','soeun']){L['p_'+k]='jpg';L['pl_'+k]='jpg'}
  for(const k in L){const src=`assets/${k}.${L[k]}`;ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=src}
  /* 아직 없는 그림(숲 괴물 시트 · 소은 전투 시트)은 있으면 쓰고, 없으면 대신 그림 */
  for(const k of ['t_mon4','g_soeun']){const im=new Image();im.onload=()=>{IMG[k]=im;ASSET_LIST[k]=`assets/${k}.png`};im.onerror=()=>{};im.src=`assets/${k}.png`}})();

/* ---------- 소리 ---------- */
Object.assign(BGM_FILES,{foxforest:'bgm_foxforest',foxvil:'bgm_foxvil',ninetail:'bgm_ninetail'});
Object.assign(SFXS,{foxfire:['foxfire'],firecrackle:['firecrackle'],trap:['trap'],huntinghorn:['huntinghorn'],poof:['poof'],treefall:['treefall'],
  spiritwail:['spiritwail'],dogbark:['dogbark'],chain:['chain'],purify:['purify'],handbell:['handbell']});
if(typeof SFX_GAIN!=='undefined')Object.assign(SFX_GAIN,{firecrackle:.45,spiritwail:.75,dogbark:.6,huntinghorn:.6,handbell:.8,purify:.8});

/* ---------- 병종 ---------- */
Object.assign(CLS,{
  k_spear:{name:'몰이꾼 창잡이',hp:175,atk:14,def:4,rng:40,cd:1.0,spd:62,kind:'melee'},
  k_archer:{name:'사냥꾼 궁수',hp:120,atk:12,def:2,rng:170,cd:1.45,spd:62,kind:'ranged',proj:'arrow'},
  k_net:{name:'그물꾼',hp:150,atk:9,def:3,rng:120,cd:2.2,spd:60,kind:'ranged',proj:'ball'},
  k_hound:{name:'사냥개',hp:150,atk:13,def:2,rng:24,cd:.8,spd:98,kind:'melee'},
  k_guard:{name:'상단 호위 무사',hp:235,atk:15,def:7,rng:28,cd:1.0,spd:60,kind:'melee'},
  k_xbow:{name:'상단 쇠뇌병',hp:140,atk:17,def:4,rng:185,cd:2.0,spd:56,kind:'ranged',proj:'arrow'},
  k_arson:{name:'방화꾼',hp:140,atk:12,def:2,rng:125,cd:2.0,spd:62,kind:'ranged',proj:'ball',splash:30},
  f_sword:{name:'요호족 검사',hp:190,atk:14,def:5,rng:28,cd:.95,spd:66,kind:'melee'},
  f_archer:{name:'요호족 궁수',hp:120,atk:12,def:2,rng:175,cd:1.4,spd:66,kind:'ranged',proj:'arrow'},
  f_illus:{name:'요호족 환술사',hp:120,atk:15,def:2,rng:155,cd:1.8,spd:60,kind:'ranged',proj:'orb',splash:26},
  f_maiden:{name:'여우불 무녀',hp:120,atk:3,def:2,rng:130,cd:2.2,spd:58,kind:'healer',heal:32},
  f_heavy:{name:'꼬리 수호자',hp:340,atk:13,def:9,rng:30,cd:1.2,spd:50,kind:'melee'},
  f_spear:{name:'요호족 창수',hp:185,atk:14,def:5,rng:40,cd:1.0,spd:64,kind:'melee'},
  c_cult:{name:'흑요석 사교도',hp:150,atk:15,def:3,rng:150,cd:1.8,spd:58,kind:'ranged',proj:'orb',splash:28},
  m_wisp:{name:'도깨비불',hp:100,atk:12,def:1,rng:140,cd:1.8,spd:72,kind:'ranged',proj:'orb',splash:20},
  m_ofox:{name:'흑요석 여우',hp:170,atk:15,def:3,rng:24,cd:.85,spd:96,kind:'melee'},
  m_birchsp:{name:'자작나무 정령',hp:270,atk:15,def:7,rng:30,cd:1.3,spd:48,kind:'melee'},
  m_sala:{name:'불도마뱀',hp:280,atk:17,def:6,rng:30,cd:1.2,spd:55,kind:'melee'},
  m_shadow:{name:'그림자 여우',hp:130,atk:16,def:1,rng:26,cd:.8,spd:105,kind:'melee'},
  m_fox:{name:'붉은 여우',hp:120,atk:11,def:2,rng:22,cd:.8,spd:105,kind:'melee'},
  deotbal:{name:'사냥꾼 두목 덫발',hp:300,atk:20,def:8,rng:44,cd:1.1,spd:66,kind:'melee'},
  sawol:{name:'흑무당 사월',hp:210,atk:20,def:4,rng:170,cd:1.6,spd:58,kind:'ranged',proj:'orb',splash:36},
  soeun:{name:'아홉 꼬리 정령 소은',hp:560,atk:26,def:11,rng:52,cd:1.2,spd:76,kind:'melee'},
  wolha_t:{name:'월하',hp:300,atk:18,def:4,rng:155,cd:1.0,spd:80,kind:'ranged',proj:'orb',splash:24},
});
ROW.hunter={k_spear:0,k_archer:1,k_net:2,k_hound:3,k_guard:4,k_xbow:5,k_arson:6,deotbal:0};
ROW.fox={f_sword:0,f_archer:1,f_illus:2,f_maiden:3,f_heavy:4,f_spear:5,c_cult:6,sawol:6,wolha_t:2};
ROW.mon4={m_wisp:0,m_ofox:1,m_birchsp:2,m_sala:3,m_shadow:4,m_fox:5,soeun:1};
/* 숲 괴물 시트가 오기 전: 설원 괴물 그림에 색을 입혀 대신 씀 */
const MON4_FB={m_wisp:[4,'hue-rotate(-15deg) saturate(1.8) brightness(1.25)'],m_ofox:[0,'brightness(.42) saturate(.7) hue-rotate(220deg) contrast(1.2)'],
  m_birchsp:[1,'sepia(.7) hue-rotate(35deg) saturate(1.3) brightness(1.05)'],m_sala:[3,'sepia(1) saturate(3.2) hue-rotate(-25deg) brightness(.95)'],
  m_shadow:[0,'brightness(.55) hue-rotate(250deg) saturate(2.4) opacity(.78)'],m_fox:[0,'sepia(1) saturate(3) hue-rotate(-18deg) brightness(.95)'],soeun:[0,'']};
Object.assign(UNIT_R,{k_hound:19,k_guard:21,f_heavy:23,m_ofox:19,m_birchsp:23,m_sala:24,m_shadow:18,m_fox:16,m_wisp:16});
Object.assign(CLS_INFO,{
  k_spear:{role:'근접',desc:'여우를 몰아붙이는 몰이꾼. 긴 창으로 찔러요.'},k_archer:{role:'원거리',desc:'숲에 숨어 활을 쏘는 사냥꾼.'},
  k_net:{role:'원거리',desc:'그물을 던져 발을 묶어요. 맞으면 잠시 느려져요.'},k_hound:{role:'근접',desc:'빠르게 달려드는 사냥개. 약하지만 성가셔요.'},
  k_guard:{role:'근접',desc:'왕지 상단의 한나라 호위 무사. 방패가 단단해요.'},k_xbow:{role:'원거리',desc:'쇠뇌로 멀리서 묵직하게 쏘아요.'},
  k_arson:{role:'원거리',desc:'불 항아리를 던져 넓게 태워요.'},
  f_sword:{role:'근접',desc:'구부러진 청동검을 쓰는 요호족 검사.'},f_archer:{role:'원거리',desc:'자작나무 장궁을 쓰는 요호족 궁수.'},
  f_illus:{role:'원거리',desc:'부채로 여우불을 날리는 환술사.'},f_maiden:{role:'치유',desc:'방울을 흔들어 다친 이를 치료하는 무녀.'},
  f_heavy:{role:'방어',desc:'커다란 나무 방패를 든 꼬리 수호자.'},f_spear:{role:'근접',desc:'여우 털 망토를 두른 창수.'},
  c_cult:{role:'원거리',desc:'흑요석을 받드는 사교도. 보랏빛 구슬을 쏘아요.'},
  m_wisp:{role:'원거리',desc:'길을 흐리는 푸른 도깨비불.'},m_ofox:{role:'근접',desc:'흑요석에 물든 검은 여우. 아주 빨라요.'},
  m_birchsp:{role:'근접',desc:'흑요석 기운에 깨어난 자작나무 정령.'},m_sala:{role:'돌격',desc:'불길 속에서 기어 나온 불도마뱀.'},
  m_shadow:{role:'근접',desc:'정령의 꼬리에서 갈라져 나온 그림자 여우.'},m_fox:{role:'근접',desc:'풀려난 붉은 여우. 함께 싸워 줘요.'},
});
const _makeUnitA4=makeUnit;makeUnit=function(o){const u=_makeUnitA4(o);const c=o.cls;
  if(!o.gen&&c){
    if(ROW.hunter[c]!==undefined){u.sheet='t_hunter';u.row=ROW.hunter[c];u.mon=false}
    else if(ROW.fox[c]!==undefined){u.sheet='t_fox';u.row=ROW.fox[c];u.mon=false}
    else if(ROW.mon4[c]!==undefined){if(IMG.t_mon4){u.sheet='t_mon4';u.row=ROW.mon4[c];u.mon=true}else{const f=MON4_FB[c];u.sheet='t_mon3';u.row=f[0];u.mon=true;if(f[1])u.filt=f[1]}}}
  return u};

/* ---------- 대화 인물 ---------- */
Object.assign(SPEAK,{bangul:['여우불 길잡이 방울','p_bangul'],eunkkori:['요호족 장로 은꼬리','p_eunkkori'],cheongrang:['요호족 무사 청랑','p_cheongrang'],
  deotbal:['사냥꾼 두목 덫발','p_deotbal'],sawol:['흑무당 사월','p_sawol'],soeun:['아홉 꼬리 정령 소은','p_soeun'],messenger:['하랑의 전령',null]});
['bangul','eunkkori','cheongrang','deotbal','sawol','soeun'].forEach(k=>ST_KEYS.add(k));

/* ---------- 시작 위치 ---------- */
const I4=(x,y)=>[Math.round(x*.6836),Math.round(y*.6836)];
const SP4=(x,y)=>[I4(x,y),I4(x+70,y-30),I4(x-70,y+30),I4(x+90,y+40),I4(x-20,y-70),I4(x+150,y),I4(x-120,y-40),I4(x+40,y+90),I4(x-80,y+100),I4(x+170,y+70)];
Object.assign(START,{birchSW:SP4(380,1460),huntSW:SP4(380,1520),penS:SP4(1250,1540),foxvC:SP4(1150,950),burnW:SP4(330,860),altarS:SP4(1250,1480),sanctS:SP4(1260,1500)});

/* ---------- 4막 전투 ---------- */
const M4=[1.95,2.0],M4b=[1.75,1.8];
Object.assign(BATTLES,{
 a4_1:{mul:M4,name:'안개 낀 자작나무 숲',map:'m_birch',story:1,node:[150,420],enemyLv:9,count:2,start:'birchSW',bgm:'foxforest',fog:1,
  objective:'안개 속에서 길을 흐리는 도깨비불과 검은 여우를 모두 물리치세요',win:'allDead',
  groups:[{at:I4(1250,850),aggro:260,units:['m_wisp','m_wisp','m_ofox']},{at:I4(1900,420),aggro:260,units:['m_ofox','m_ofox','m_wisp']},
          {at:I4(1350,1280),delay:25,units:['m_birchsp','m_wisp','m_wisp']},{at:I4(2250,120),delay:45,units:['m_ofox','m_ofox','m_wisp','m_birchsp']}],
  barks:[{at:'start',who:'seolhwa',text:'안개가 짙어. 서로 떨어지지 마.'},{at:20,who:'yeonhwa',text:'…방울 소리? 다들 못 들었어요?'}],
  pre:[['sys','개마고원을 내려온 지 사흘. 산군에게서 받은 구슬이 남쪽 숲을 가리키며 희미하게 빛난다.','bg_birch'],
       ['leon','산군님 말씀이 맞다면, 흑요석이 모이는 곳은 이 숲 아래야.','bg_birch'],
       ['sera','또 숲이야? 지난번 늑대 떼한테 혼난 거 벌써 잊었어?','bg_birch'],
       ['hayun','…발자국이 많아. 사람 발자국이야. 사냥꾼들이 이 숲을 자주 드나들었어.','bg_birch'],
       ['danhwa','흑요석이 모이는 곳이라면, 내가 앞장서겠다.','bg_birch'],
       ['yeonhwa','(…방울 소리. 숲 안쪽에서 누가 부르는 것 같아.)','bg_birch'],
       ['sys','안개가 걷히지 않는 자작나무 숲. 같은 바위를 세 번째 지나쳤을 때, 푸른 불이 웃으며 나타났다.','bg_birch'],
       ['seolhwa','아까 그 바위다. 우리가 같은 자리를 맴돌고 있어.','bg_birch'],
       ['sys','안개 속 전투 — 도깨비불은 멀리서 구슬을 쏘고, 검은 여우는 빠르게 파고들어요.']],
  post:[['sys','쓰러진 도깨비불 자리에 보랏빛 가루가 남았다.','bg_birch'],
        ['yeonhwa','흑요석 가루예요. 도깨비불까지 홀려 있었어요.','bg_birch'],
        ['yul','숲 전체가 앓고 있는 것 같아. 바람 소리가 울음 같아.','bg_birch'],
        ['yeonhwa','…저기, 안개 너머에 작은 불빛이 손짓하고 있어요.','bg_birch'],
        ['sera','나한텐 안 보이는데? 연화 너 오늘 좀 이상해.','bg_birch']]},
 a4_2:{mul:M4,name:'여우불 길잡이',map:'m_birch',tint:'night',story:1,node:[420,360],enemyLv:9,count:2,start:'birchSW',bgm:'foxforest',fog:1,
  objective:'여우불 길잡이 방울을 숲 너머(오른쪽 위)까지 지켜 주세요',win:'escort',
  escort:{name:'방울',hp:1500,sheet:'g_bangul',path:[I4(380,1460),I4(700,1250),I4(950,1000),I4(1250,820),I4(1650,650),I4(1950,350),I4(2200,80)]},
  groups:[{at:I4(1100,1000),aggro:240,units:['m_wisp','m_ofox','m_ofox']},{at:I4(1700,600),aggro:240,units:['m_ofox','m_ofox','m_wisp']},
          {at:I4(900,1350),delay:20,units:['m_ofox','m_ofox','m_wisp']},{at:I4(2250,150),delay:35,units:['m_birchsp','m_wisp','m_wisp']},{at:I4(1500,1250),delay:55,units:['m_ofox','m_ofox','m_ofox']}],
  barks:[{at:'start',who:'sys',text:'방울을 따라가세요!'},{at:15,who:'leon',text:'방울을 가운데 두고 둘러싸!'}],
  pre:[['sys','밤. 푸른 불빛을 따라가자, 등롱을 든 아가씨가 나무 뒤에서 눈을 동그랗게 떴다.','bg_birch'],
       ['bangul','사, 사람이다…! 사냥꾼이에요?! 오지 마세요!','bg_birch'],
       ['yul','겁먹지 마. 우린 사냥꾼이 아니야. 자, 들어 봐.','bg_birch'],
       ['sys','율이 피리를 불자, 등롱 속 여우불이 노랫소리에 맞춰 살랑거렸다.','bg_birch'],
       ['bangul','…예쁜 소리. 나쁜 사람들은 이런 소리를 못 내요. 저는 방울이에요. 요호족 길잡이요.','bg_birch'],
       ['bangul','소은 님… 숲의 정령님이 요즘 많이 아프세요. 사냥꾼들이 여우들을 잡아가고요.','bg_birch'],
       ['bangul','은빛 꼬리 아홉 개 달린 언니가 사냥꾼을 쫓아갔는데, 사흘째 돌아오지 않아요.','bg_birch'],
       ['leon','우리가 도울게. 그 언니가 있는 곳으로 데려다줄래?','bg_birch'],
       ['bangul','네! 그런데 밤에는 검은 여우들이 나와요… 꼭 지켜 주셔야 해요!','bg_birch'],
       ['sys','호위 전투 — 방울이 쓰러지면 실패예요. 방울은 길을 따라 오른쪽 위로 걸어가요.']],
  post:[['bangul','휴우… 살았다. 다들 엄청 세시네요!','bg_birch'],
        ['bangul','어? 언니도… 우리 쪽이에요? 머리 위에 귀가…','bg_birch'],
        ['yeonhwa','…이건 그냥, 어릴 때부터 있던 거야.','bg_birch'],
        ['bangul','그냥 있는 귀가 어디 있어요? 장로님이 보시면 아실 텐데!','bg_birch'],
        ['sys','모닥불 곁. 방울은 등롱을 끌어안고 잠들었다.','bg_huntcamp'],
        ['sera','연화. 너 어릴 때 하랑 밖에서 주워 왔다고 했지? 혹시 진짜 여우 아니야?','bg_huntcamp'],
        ['yeonhwa','…','bg_huntcamp'],
        ['sera','앗, 미안. 농담이었어. 진짜로.','bg_huntcamp'],
        ['yeonhwa','괜찮아. 사실… 엄마 얼굴이 하나도 기억나지 않아. 생각해 보면 늘 그게 이상했어.','bg_huntcamp'],
        ['@aff',{yeonhwa:1,sera:1}]]},
 a4_3:{mul:M4,name:'사냥꾼들의 여우 몰이',map:'m_huntcamp',story:1,node:[300,290],enemyLv:9,count:2,start:'huntSW',bgm:'tense',
  objective:'여우를 몰아붙이는 사냥꾼들을 모두 물리치세요',win:'allDead',
  groups:[{at:I4(1150,850),aggro:280,units:['k_spear','k_spear','k_hound','k_hound']},{at:I4(1700,700),aggro:260,units:['k_archer','k_archer','k_net']},
          {at:I4(900,600),aggro:260,units:['k_spear','k_archer','k_hound']},{at:I4(2050,1300),delay:45,units:['k_hound','k_hound','k_spear','k_net']}],
  barks:[{at:'start',who:'hayun',text:'필요한 만큼만 잡는 게 사냥이야!'},{at:12,who:'sys',text:'뿔피리 소리가 숲을 울린다!'}],
  pre:[['sys','이른 아침. 뿔피리 소리와 개 짖는 소리가 숲을 뒤흔든다.','bg_birch'],
       ['bangul','사냥꾼들이에요! 여우 몰이를 하고 있어요!','bg_birch'],
       ['sys','붉은 여우 수십 마리가 몰이꾼의 창끝에 쫓겨 야영지 쪽으로 몰리고 있다.','bg_huntcamp'],
       ['hayun','…저건 사냥이 아니야. 새끼까지 다 잡아 가잖아. 사냥꾼은 필요한 만큼만 잡아!','bg_huntcamp'],
       ['danhwa','어떻게 하겠나, 주원. 여우들이 먼저냐, 사냥꾼이 먼저냐.','bg_huntcamp'],
       ['@choice','a4_3c','어떻게 할까?',[['여우부터 풀어 준다 (붉은 여우가 함께 싸우지만, 사냥꾼 증원이 빨리 와요)',{aff:{hayun:1,bangul:1}}],['사냥꾼부터 친다 (보통 전투)',{aff:{danhwa:1}}]]],
       ['@if','a4_3c=0',[['leon','하윤, 울타리를 끊어! 여우들을 숲으로 돌려보내!'],['hayun','맡겨 둬!']],[['leon','몰이꾼부터 쓰러뜨린다! 여우들은 그다음이야!'],['danhwa','현명하다. 앞은 내가 막겠다.']]],
       ['sys','사냥꾼들을 제압하세요. 그물꾼의 그물에 맞으면 잠시 발이 묶여요.']],
  post:[['sys','무기를 버린 몰이꾼 하나가 무릎을 꿇었다.','bg_huntcamp'],
        ['leon','누가 시켰지? 여우를 이렇게 많이 잡아서 뭘 하려고?','bg_huntcamp'],
        ['hunter','덫발 두목이… 한나라 나리가 여우 구슬을 금으로 쳐준다고…','bg_huntcamp'],
        ['hunter','어제는 은빛 털 여우를 잡았어. 꼬리가 아홉 개나 달린… 두목이 아주 신났지.','bg_huntcamp'],
        ['bangul','월하 언니예요! 틀림없어요!','bg_huntcamp'],
        ['@if','a4_3c=0',[['hayun','풀려난 여우들이 숲 가장자리에서 우리를 지켜보고 있어. …고맙다는 건가?']]]]},
 a4_4:{mul:M4,name:'붙잡힌 여우 처녀',map:'m_huntcamp',story:1,node:[400,230],enemyLv:10,count:2,start:'huntSW',bgm:'boss',
  objective:'사냥꾼 두목 덫발을 쓰러뜨리세요',win:'boss',
  groups:[{at:I4(1270,700),aggro:420,captain:{cls:'deotbal',name:'사냥꾼 두목 덫발',hp:6,atk:1.25,sheet:'g_deotbal',pt:'p_deotbal',scale:1.3,mh:'sweep'},units:['k_net','k_hound','k_hound']},
          {at:I4(800,620),aggro:260,units:['k_spear','k_spear','k_archer']},{at:I4(1800,600),aggro:260,units:['k_archer','k_archer','k_net']},
          {at:I4(2050,1250),delay:35,units:['k_hound','k_hound','k_spear','k_spear']}],
  barks:[{at:'start',who:'boss',text:'아홉 꼬리 값이 얼만지 알아?'},{at:'boss66',who:'boss',text:'그물에 걸리면 끝이다!'},{at:'boss33',who:'sys',text:'우리 안에서 월하가 환술을 펼친다!',fn:()=>wolhaAssist()}],
  pre:[['sys','야영지 한가운데, 쇠창살 우리. 그 안에 은빛 머리의 여인이 갇혀 있다.','bg_huntcamp'],
       ['wolha','어머, 구하러 온 거야? 사흘이나 걸리다니, 많이 늦었잖아.','bg_huntcamp'],
       ['sera','…잡혀 있는 사람 맞아? 왜 저렇게 여유로워?','bg_huntcamp'],
       ['deotbal','허, 곰 냄새 나는 꼬마들이 내 사냥터를 휘젓고 다닌다더니.','bg_huntcamp'],
       ['deotbal','아홉 꼬리라니! 저 몸 안의 구슬 하나면 한나라 나리가 금덩이를 수레로 실어 준다더군. 비켜라.','bg_huntcamp'],
       ['leon','사람을 우리에 가두고 값을 매기는 놈한테 비킬 길은 없어.','bg_huntcamp'],
       ['wolha','(…곰 부족 꼬마치고는 말을 제법 하네.)','bg_huntcamp'],
       ['sys','보스 전투 — 덫발은 그물을 던져 한 명의 발을 묶고 창으로 찔러요. 묶인 아군 곁을 비우지 마세요.']],
  post:[['sys','덫발이 무릎을 꿇고, 우리의 자물쇠가 부서졌다.','bg_huntcamp'],
        ['wolha','하아, 드디어 바깥 공기. 고마워, 꼬마들.','bg_huntcamp'],
        ['wolha','…그런데 곰 냄새 나는 남자는 처음 봐. 이름이 뭐야?','bg_huntcamp'],
        ['leon','고주원. 하랑 곰 부족이야.','bg_huntcamp'],
        ['sera','(…뭐야, 저 눈빛은.)','bg_huntcamp'],
        ['wolha','난 월하. 요호족 환술사. 당분간은 너희를 따라다닐 생각이야. 손님으로.','bg_huntcamp'],
        ['deotbal','크윽… 날 어쩔 셈이냐.','bg_huntcamp'],
        ['@choice','a4_4c','덫발을 어떻게 할까?',[['살려 보낸다 — 다시는 이 숲에 오지 마라',{aff:{yul:1}}],['요호족에게 넘긴다 — 숲의 법으로 심판받아라',{aff:{wolha:1,danhwa:1}}]]],
        ['@if','a4_4c=0',[['deotbal','…흥, 후회하게 될 거다.']],[['wolha','현명해. 요호족은 숲의 법대로 할 거야.']]]]},
 a4_5:{mul:M4,name:'왕지가 산 여우 우리',map:'m_foxpen',story:1,node:[230,520],enemyLv:10,count:2,start:'penS',bgm:'tense',
  objective:'여우 우리를 지키는 상단 호위대를 모두 물리치세요',win:'allDead',
  groups:[{at:I4(1250,1000),aggro:260,units:['k_guard','k_guard','k_xbow']},{at:I4(600,600),aggro:260,units:['k_guard','k_xbow','k_xbow']},
          {at:I4(1950,620),aggro:260,units:['k_guard','k_guard','k_xbow']},{at:I4(1250,400),aggro:300,units:['k_guard','k_xbow','k_net','k_net']},
          {at:I4(1250,1550),delay:50,units:['k_guard','k_guard','k_spear','k_spear']}],
  barks:[{at:'start',who:'danhwa',text:'방패가 두껍다. 내가 먼저 부딪친다!'},{at:25,who:'yul',text:'우리를 부숴! 여우들을 풀어 줘!',fn:()=>freeFoxes()}],
  pre:[['sys','상단의 목책 안. 우리 수십 개에 여우들이 갇혀 낑낑대고 있다. 붉은 깃발이 바람에 펄럭인다.','bg_foxpen'],
       ['leon','저 깃발… 2막에서 우리가 호위해 준 상단이야.','bg_foxpen'],
       ['wangji','또 뵙는군요, 곰 부족 도련님. 그때는 신세를 졌지요.','bg_foxpen'],
       ['wangji','오해는 마십시오. 이건 그냥 약재 장사입니다. 여우 구슬은 한나라 귀족들이 아주 좋아하거든요.','bg_foxpen'],
       ['wolha','약재? 웃기지 마. 그 구슬은 우리 목숨이야.','bg_foxpen'],
       ['wangji','값만 맞으면 목숨도 물건이지요. 자, 호위대! 손님들을 정중히 배웅해 드려라.','bg_foxpen'],
       ['sys','왕지는 수레에 올라 사라졌다. 쇠뇌를 든 호위대가 앞을 막는다.']],
  post:[['sys','호위대가 무너지자, 율이 피리를 들었다. 겁에 질린 여우들이 하나둘 고개를 든다.','bg_foxpen'],
        ['yul','괜찮아, 괜찮아. 이제 집으로 가.','bg_foxpen'],
        ['wolha','…너, 피리로 짐승을 달랠 줄 아는구나. 평범한 악사가 아니네.','bg_foxpen'],
        ['yul','하하, 그냥 운이 좋았던 거야.','bg_foxpen'],
        ['@if','a4_4c=1',[['sys','요호족에게 넘겼던 덫발의 사슬이 끊어져 있다. 왕지가 데려간 것이다.']],[['sys','풀어 준 덫발이 왕지의 수레에 오르는 모습이 멀리 보였다.']]],
        ['sys','바닥에 떨어진 대나무 장부. 「여우 구슬 아흔 개 → 흑요석 제단 · 야화 님께」','bg_foxpen'],
        ['yeonhwa','야화… 처음 듣는 이름이에요. 하지만 흑요석 제단이라면, 이 숲 깊은 곳에 있다는 뜻이에요.','bg_foxpen'],
        ['sys','모닥불 곁. 단화가 장부를 불에 던지려다 멈췄다.','bg_huntcamp'],
        ['danhwa','…증거는 남겨야지. 언젠가 이놈들을 심판할 때 쓰겠다.','bg_huntcamp'],
        ['leon','단화. 너도 흑요석 때문에 고향을 잃었다고 했지.','bg_huntcamp'],
        ['danhwa','…산골 작은 마을이었다. 검은 눈의 짐승들이 밤새 울었지. 그 이야기는, 다음에 하자.','bg_huntcamp'],
        ['@aff',{danhwa:1}]]},
 a4_6:{mul:[1.85,1.9],name:'요호족 마을 방어',map:'m_foxvillage',story:1,node:[600,500],enemyLv:10,count:2,start:'foxvC',bgm:'boss',
  objective:'요호족 무사들과 함께 마을을 덮친 사냥꾼·용병을 모두 물리치세요',win:'allDead',
  allies:[{at:I4(1500,900),captain:{cls:'f_sword',name:'요호족 무사 청랑',key:'cheongrang',hp:4,atk:1.3,sheet:'g_cheongrang',scale:1.15},units:['f_sword','f_spear','f_archer','f_maiden']},
          {at:I4(800,950),units:['f_heavy','f_archer','f_illus']}],
  groups:[{at:I4(1260,1620),aggro:400,units:['k_guard','k_guard','k_spear','k_hound']},{at:I4(2500,800),delay:12,units:['k_spear','k_archer','k_hound','k_hound']},
          {at:I4(1260,1620),delay:35,units:['k_guard','k_xbow','k_xbow','k_arson']},{at:I4(2500,800),delay:55,units:['k_guard','k_guard','k_arson','k_net']},
          {at:I4(1260,1620),delay:80,units:['k_guard','k_spear','k_spear','k_xbow','k_arson']}],
  barks:[{at:3,who:'cheongrang',text:'사람에게 등을 맡기는 건 처음이다. 실망시키지 마라.'},{at:36,who:'bangul',text:'오른쪽 문으로도 와요!'},{at:82,who:'leon',text:'마지막 무리다! 버텨!'}],
  pre:[['sys','방울의 안내로 들어선 숨은 마을. 거목 사이로 여우불 등롱이 줄지어 빛난다.','bg_foxvillage'],
       ['cheongrang','멈춰라. 사람은 이 경계를 넘을 수 없다.','bg_foxvillage'],
       ['bangul','청랑 오라버니! 이분들이 월하 언니를 구해 줬어요!','bg_foxvillage'],
       ['cheongrang','사람은 여우를 잡는다. 그게 내가 아는 사람의 전부다.','bg_foxvillage'],
       ['eunkkori','칼을 거두어라, 청랑. 손님을 문 앞에 세워 두는 것은 요호족의 법이 아니다.','bg_foxvillage'],
       ['eunkkori','…','bg_foxvillage'],
       ['eunkkori','(저 아이의 귀… 저 눈매… 연이를 꼭 닮았구나.)','bg_foxvillage'],
       ['wolha','(…장로님? 방금 뭐라고…)','bg_foxvillage'],
       ['sys','그때, 마을 아래쪽 문에서 비명이 들렸다. 사냥꾼과 상단 용병이 마을로 밀려든다!','bg_foxvillage'],
       ['leon','청랑, 지금은 다툴 때가 아니야! 같이 막자!','bg_foxvillage'],
       ['cheongrang','…좋다. 오늘만은.','bg_foxvillage'],
       ['sys','방어 전투 — 아래쪽 문과 오른쪽 문에서 차례로 적이 몰려와요. 요호족 무사들이 함께 싸워요.']],
  post:[['sys','마지막 용병이 달아나자, 마을에 고요가 돌아왔다.','bg_foxvillage'],
        ['cheongrang','…사람이 우리를 지켰다. 이상한 날이군.','bg_foxvillage'],
        ['cheongrang','고주원. 오늘 일은 기억해 두겠다.','bg_foxvillage'],
        ['eunkkori','곰 부족의 아이들아, 이 마을을 쉬어 가는 곳으로 쓰거라. 소은 님의 일을 의논해야 하니.','bg_foxvillage'],
        ['sys','요호족 마을이 잠시 머무는 거점이 되었어요. 지도에서 [🏮 요호족 마을]을 눌러 마을 사람들과 이야기할 수 있어요.','bg_foxvillage'],
        ['@aff',{wolha:1}]]},
 a4_7:{mul:M4b,name:'숲을 태우는 불길',map:'m_burnforest',tint:'night',story:1,node:[850,640],enemyLv:10,count:2,start:'burnW',bgm:'boss',fires:1,
  objective:'숲에 불을 지른 덫발을 막으세요 (불길 위에 서 있으면 계속 다쳐요)',win:'boss',
  allies:[{at:I4(500,900),captain:{cls:'f_sword',name:'요호족 무사 청랑',key:'cheongrang',hp:4,atk:1.3,sheet:'g_cheongrang',scale:1.15},units:['f_spear','f_maiden']}],
  groups:[{at:I4(1500,800),aggro:420,captain:{cls:'deotbal',name:'방화범 덫발',hp:5,atk:1.3,sheet:'g_deotbal',pt:'p_deotbal',scale:1.3,mh:'sweep'},units:['k_arson','k_arson','k_hound']},
          {at:I4(1200,500),aggro:260,units:['k_arson','k_spear','m_sala']},{at:I4(1800,1300),aggro:260,units:['m_sala','m_sala','k_arson']},
          {at:I4(2050,850),delay:40,units:['k_guard','k_guard','k_arson','m_sala']}],
  barks:[{at:'start',who:'boss',text:'여우는 불을 무서워하지!'},{at:6,who:'cheongrang',text:'물길 쪽으로 몰아라! 불은 물을 넘지 못한다!'},{at:'boss33',who:'danhwa',text:'이번엔… 아무것도 태우게 두지 않는다!'}],
  pre:[['sys','한밤중. 숲 쪽 하늘이 붉게 물들었다. 매캐한 연기가 마을까지 밀려온다.','bg_foxvillage'],
       ['bangul','숲이… 숲이 타고 있어요!','bg_foxvillage'],
       ['sys','불타는 숲 한가운데, 횃불을 든 덫발이 웃고 있다.','bg_dmemory'],
       ['deotbal','여우는 불을 무서워하지! 굴에서 다 기어 나오게 해 주마!','bg_dmemory'],
       ['danhwa','…','bg_dmemory'],
       ['@flash',1],
       ['sys','— 오래전 어느 밤. 산골 마을이 불타고 있다. 어둠 속에서 보랏빛 눈들이 번뜩인다.','bg_dmemory'],
       ['sys','어린 단화의 손에, 아버지가 검은 극을 쥐여 준다. "앞을 막는 사람이 되어라. 뒤에 선 사람들이 살 수 있게."','bg_dmemory'],
       ['@flash',0],
       ['leon','단화! 단화, 정신 차려!','bg_dmemory'],
       ['danhwa','…미안하다. 불을 보면, 아직도 손이 떨린다.','bg_dmemory'],
       ['leon','이번엔 혼자 막지 않아도 돼. 우리가 옆에 있어.','bg_dmemory'],
       ['danhwa','…그래. 앞은 내가 막겠다. 대신, 뒤를 부탁한다.','bg_dmemory'],
       ['@aff',{danhwa:2}],
       ['sys','보스 전투 — 불길(땅의 불꽃) 위에 서 있으면 계속 다쳐요. 방화꾼부터 막고 덫발을 쓰러뜨리세요.']],
  post:[['sys','덫발이 비틀거리며 물러나다, 불타던 거목이 무너져 내렸다.','bg_dmemory'],
        ['deotbal','크악…! 왕지 그놈이… 불이면 다 끝난다고…','bg_dmemory'],
        ['sys','덫발은 자신이 지른 불 속에 사라졌다. 요호족 무사들이 물을 날라 마지막 불씨를 껐다.','bg_dmemory'],
        ['cheongrang','…불 속으로 먼저 뛰어든 건 저 붉은 갑옷의 여자였다. 사람도… 저럴 수 있구나.','bg_dmemory'],
        ['sys','불 꺼진 숲 한가운데, 땅이 갈라지며 보랏빛 기운이 새어 나온다.','bg_altar'],
        ['wolha','흑요석 제단으로 가는 길이야. 소은 님이 아프신 이유가… 저 아래에 있어.','bg_altar'],
        ['sys','모닥불 곁. 하윤과 율, 세라가 불탄 땅에서 돋아난 새싹을 들여다본다.','bg_huntcamp'],
        ['hayun','봐, 벌써 싹이 났어. 숲은 생각보다 강하네.','bg_huntcamp'],
        ['sera','율, 너 아까 피리로 여우들 달랜 거, 그거 어디서 배웠어?','bg_huntcamp'],
        ['yul','…떠돌기 전에, 피리를 가르쳐 준 사람이 있었어. 짐승의 말을 듣는 사람. 언젠가 다시 만날 거야.','bg_huntcamp'],
        ['@aff',{yul:1,hayun:1}]]},
 a4_8:{mul:M4b,name:'흑요석 제단',map:'m_altar',story:1,node:[1150,580],enemyLv:11,count:2,start:'altarS',bgm:'tense',
  objective:'제단을 지키는 사교도와 흑요석 짐승을 모두 물리치세요',win:'allDead',
  groups:[{at:I4(1250,950),aggro:280,units:['c_cult','c_cult','m_ofox','m_ofox']},{at:I4(600,1100),aggro:260,units:['m_ofox','m_ofox','m_shadow']},
          {at:I4(1950,1000),aggro:260,units:['c_cult','m_shadow','m_shadow']},{at:I4(1250,700),aggro:300,units:['c_cult','c_cult','c_cult','m_birchsp']},
          {at:I4(1250,1600),delay:45,units:['m_ofox','m_ofox','m_shadow','c_cult']}],
  barks:[{at:'start',who:'leon',text:'같은 놈들이다. 개마고원의 검은 깃과!'},{at:20,who:'yeonhwa',text:'제단 기운이 짐승들을 미치게 해요!'}],
  pre:[['sys','죽은 숲 한가운데 둥근 돌 제단. 깨진 여우 석상들 사이로 보랏빛 안개가 고여 있다.','bg_altar'],
       ['sys','제단 위에는 여우 구슬들이 흑요석 결정 사이에서 희미하게 빛나고 있다.','bg_altar'],
       ['leon','이 문양… 개마고원에서 본 흑무당 검은 깃의 것과 같아.','bg_altar'],
       ['danhwa','결국 다 한 줄기였군. 상단, 사냥꾼, 사교.','bg_altar'],
       ['wolha','저 구슬들… 잡혀간 아이들의 구슬이야. 저걸로 소은 님을 더럽히고 있었어.','bg_altar'],
       ['wolha','…용서 못 해.','bg_altar'],
       ['sys','사교도들이 주문을 외우자, 흑요석에 물든 여우들이 안개 속에서 일어선다.']],
  post:[['sys','제단의 흑요석이 금 가며 깨져 나갔다. 숲 깊은 곳에서 거대한 울음소리가 울려 퍼진다.','bg_altar'],
        ['yeonhwa','…소은 님의 목소리예요. 고통스러워하고 있어요.','bg_altar'],
        ['hayun','잠깐, 방울은? 방울이 안 보여!','bg_altar'],
        ['sys','바닥에 떨어진 여우불 등롱. 그 곁에 검은 깃털 하나.','bg_altar'],
        ['sawol','(목소리) 아홉 꼬리 아가씨. 네 구슬을 가지고 와. 그러면 이 작은 것은 돌려주지.','bg_altar'],
        ['wolha','…','bg_altar'],
        ['sys','모닥불 곁. 처음으로, 월하가 웃지 않는다.','bg_huntcamp'],
        ['wolha','혼자 갈게. 내 구슬을 원하는 거니까, 너희까지 다칠 필요 없어.','bg_huntcamp'],
        ['leon','월하.','bg_huntcamp'],
        ['@choice','a4_8c','주원은 무엇이라 답할까?',[['같이 간다. 넌 이제 우리 일행이야.',{aff:{wolha:2}}],['네 구슬은 우리가 지킨다. 혼자 두지 않아.',{aff:{wolha:1,sera:1}}]]],
        ['@if','a4_8c=0',[['wolha','…일행이라. 손님이라고 했던 거, 취소할게.']],[['wolha','지킨다고? 꼬마가 건방지긴. …그래도, 고마워.']]],
        ['sera','(…아무래도 신경 쓰이네, 저 둘.)','bg_huntcamp']]},
 a4_9:{mul:[1.9,1.95],name:'월하의 꼬리를 노리는 무당',map:'m_altar',tint:'night',story:1,node:[1250,500],enemyLv:11,count:2,start:'altarS',bgm:'boss',
  objective:'흑무당 사월을 쓰러뜨리고 방울을 구하세요',win:'boss',
  allies:[{at:I4(1100,1450),captain:{cls:'wolha_t',name:'월하',key:'wolha',hp:3,atk:1.2,sheet:'g_wolha',scale:1.1},units:[]}],
  groups:[{at:I4(1250,860),aggro:420,captain:{cls:'sawol',name:'흑무당 사월',hp:7,atk:1.25,sheet:'g_sawol',pt:'p_sawol',scale:1.25},units:['c_cult','c_cult']},
          {at:I4(700,1100),aggro:260,units:['m_shadow','m_shadow','c_cult']},{at:I4(1850,1050),aggro:260,units:['m_ofox','m_ofox','c_cult']},
          {at:I4(1250,1600),delay:40,units:['m_shadow','m_shadow','m_ofox','m_ofox']}],
  barks:[{at:'start',who:'boss',text:'아홉 꼬리 아가씨, 기다렸어.'},{at:4,who:'wolha',text:'방울을 놔줘!'},
         {at:'boss66',who:'boss',text:'어느 쪽이 진짜일까?',fn:()=>sawolClones()},{at:'boss33',who:'hayun',text:'방울, 엎드려!',fn:()=>freeBangul()}],
  pre:[['sys','제단 앞. 묶인 방울 곁에서, 검은 옷의 무당이 방울 막대를 흔든다.','bg_altar'],
       ['sawol','왔구나, 아홉 꼬리 아가씨. 친구들까지 데리고.','bg_altar'],
       ['bangul','언니…! 오지 마요! 함정이에요!','bg_altar'],
       ['sawol','야화 님께서 아홉 꼬리를 원하신다. 정령을 다루려면, 그 핏줄의 구슬이 있어야 하거든.','bg_altar'],
       ['wolha','야화가 누군지 몰라도, 내 구슬은 내 거야. 그리고 방울도 돌려받을 거고.','bg_altar'],
       ['leon','월하, 이번엔 같이 싸우자.','bg_altar'],
       ['wolha','당연하지. 오늘은 손님이 아니니까.','bg_altar'],
       ['sys','보스 전투 — 월하가 함께 싸워요(이번 전투만). 사월은 환영을 만들어 내요. 진짜 사월(큰 체력바)을 노리세요.']],
  post:[['sys','사월이 무릎을 꿇고, 웃음을 터뜨렸다.','bg_altar'],
        ['sawol','후후… 늦었어. 소은은 이미 우리 것이다.','bg_altar'],
        ['sys','사월이 흑요석 조각을 깨뜨리자, 몸이 검은 연기가 되어 흩어졌다. 숲 전체가 흔들린다.','bg_altar'],
        ['bangul','언니이…! (엉엉)','bg_altar'],
        ['wolha','괜찮아, 괜찮아. 이제 다 끝났어.','bg_altar'],
        ['eunkkori','(달려오며) 소은 님이 깨어나신다…! 아니, 깨어나는 게 아니야. 미쳐 가고 계셔!','bg_altar'],
        ['eunkkori','성역으로 가거라. 소은 님을 멈출 수 있는 건… 너희뿐이다.','bg_altar']]},
 a4_10:{mul:[1.55,1.6],name:'타락한 아홉 꼬리 정령',map:'m_sanctum',story:1,node:[1420,760],enemyLv:11,count:2,start:'sanctS',bgm:'ninetail',after:'wolha',
  objective:'흑요석에 물든 아홉 꼬리 정령 소은을 진정시키세요',win:'boss',
  allies:[{at:I4(900,1450),captain:{cls:'f_sword',name:'요호족 무사 청랑',key:'cheongrang',hp:4,atk:1.3,sheet:'g_cheongrang',scale:1.15},units:['f_maiden','f_maiden','f_heavy']}],
  groups:[{at:I4(1260,820),aggro:520,captain:{cls:'soeun',name:'아홉 꼬리 정령 소은',hp:8,atk:1.1,sheet:'g_soeun',pt:'p_soeun',scale:2.0,mh:'sweep'},units:['m_shadow','m_shadow']},
          {at:I4(700,1000),delay:30,units:['m_shadow','m_shadow','m_wisp']},{at:I4(1850,1000),delay:60,units:['m_shadow','m_ofox','m_wisp']}],
  barks:[{at:'start',who:'wolha',text:'소은 님… 저예요!'},{at:'boss66',who:'yeonhwa',text:'본체는 하나예요! 금빛 눈을 보세요!'},
         {at:'boss33',who:'boss',text:'곰의 아들아… 나를 베어라. 그래야 숲이 산다.'},{at:'boss15',who:'wolha',text:'안 돼! 베는 게 아니라, 씻어 내는 거야!'}],
  pre:[['sys','성역. 거대한 고목 아래 둥근 돌 단 위에, 흰 털에 흑요석이 돋은 거대한 여우가 몸을 일으킨다.','bg_sanctum'],
       ['soeun','…크르르… 구슬을… 내놓아라…','bg_sanctum'],
       ['wolha','소은 님… 저예요, 월하. 약속대로 제 구슬 깨워 주셔야죠.','bg_sanctum'],
       ['soeun','(금빛 눈) …도망쳐라, 아가…','bg_sanctum'],
       ['soeun','(보랏빛 눈) 구슬을… 내놓아라…!','bg_sanctum'],
       ['cheongrang','요호족 무사들은 성역 문을 지킨다! 고주원, 소은 님을… 부탁한다!','bg_sanctum'],
       ['leon','모두, 쓰러뜨리는 게 아니야. 흑요석을 떼어 내는 거다!','bg_sanctum'],
       ['sys','막 보스 — 체력 3줄. 줄이 끊어질 때마다 꼬리가 갈라져 그림자 여우가 나와요. 꼬리 휩쓸기와 여우불을 조심하세요.']],
  post:[['@aff',{wolha:2,yeonhwa:1}],
        ['sys','월하와 연화가 손을 맞잡자, 푸른 여우불이 성역을 가득 채웠다. 소은의 몸에서 흑요석이 부서져 떨어진다.','bg_sanctum'],
        ['soeun','…아… 맑아졌구나. 고맙다, 아이들아.','bg_sanctum'],
        ['sys','흰 정령의 몸이 여우불이 되어 조금씩 흩어지기 시작한다.','bg_sanctum'],
        ['wolha','소은 님, 안 돼요! 가지 마세요!','bg_sanctum'],
        ['soeun','울지 마라, 아가. 약속은 지키마. …네 구슬을, 깨워 주마.','bg_sanctum'],
        ['sys','월하의 아홉 꼬리에, 처음으로 푸른 여우불이 한꺼번에 켜졌다.','bg_sanctum'],
        ['soeun','그리고 너… 연화라 했느냐. 네 어미도 이 숲의 아이였다. 언젠가, 다시 오너라.','bg_sanctum'],
        ['yeonhwa','…! 우리 엄마를… 아세요?','bg_sanctum'],
        ['soeun','검은 돌은 동쪽 바다에서 배로 실려 온다. 바닷가 사람들이 위험하다…','bg_sanctum'],
        ['sys','마지막 여우불 한 점이 고목 가지 끝으로 날아올라 사라졌다.','bg_sanctum'],
        ['cheongrang','(칼을 내려놓으며) 요호족은 곰 부족에게 빚을 졌다. 부르면, 언제든 가겠다.','bg_sanctum'],
        ['wolha','…구슬 깨어난 아홉 꼬리 환술사, 오늘부터 너희 편이야. 대신 곰 도련님이 나 책임져.','bg_sanctum'],
        ['sera','누가 책임진대!','bg_sanctum'],
        ['@choice','a4_10c','주원의 대답은?',[['환영해, 월하.',{aff:{wolha:1}}],['책임은 다 같이 지는 거야.',{aff:{sera:1,hayun:1,yul:1}}]]],
        ['sys','며칠 뒤, 요호족 마을. 하랑에서 온 전령이 숨을 헐떡이며 편지를 내민다.','bg_foxvillage'],
        ['@letter','아버지 고한이','주원아.\n왕검성에서 큰 제천 축제가 열린다는구나. 부족마다 젊은이를 하나씩 보내 무예를 겨룬다 하니, 하랑을 대표해 다녀오너라.\n\n너는 이제 혼자가 아니라 들었다. 좋은 벗들을 아끼거라.\n몸 성히 다녀오너라. 기다리마.'],
        ['leon','…아버지.','bg_foxvillage'],
        ['@letter','범 부족 강호','곰 꼬마에게.\n범 부족 사냥 시합에서 또 이겼다. 다음엔 네 차례다. 도망치지 마라.\n— 강호'],
        ['sys','4막 「구미호의 숲」 완료!\n월하가 동료가 되었어요. 아홉 꼬리 장포와 여우 구슬 목걸이를 얻었어요.\n다음 이야기 5막 「옥저의 바다」는 제작 중이에요. (지도 위 [막 선택])','bg_sanctum']]},
 /* 4막 보조 전투 */
 s_a4_wisp:{mul:M4,name:'도깨비불 사냥',map:'m_birch',side:1,unlock:'a4_6',node:[520,760],enemyLv:10,count:2,start:'birchSW',bgm:'foxforest',fog:1,
  objective:'숲을 떠도는 도깨비불을 모두 걷어 내세요',win:'allDead',
  groups:[{at:I4(1250,850),aggro:260,units:['m_wisp','m_wisp','m_wisp']},{at:I4(1900,420),aggro:260,units:['m_wisp','m_ofox','m_wisp']},{at:I4(2200,120),delay:30,units:['m_wisp','m_wisp','m_birchsp']}],
  pre:[['bangul','도깨비불이 또 길을 흐려요. 같이 쫓아 주실래요?']],post:[['bangul','다음엔 더 큰 불을 잡아 와요! 여기, 등롱 하나 더 드릴게요.']]},
 s_a4_hunt:{mul:M4,name:'사냥꾼 잔당 소탕',map:'m_huntcamp',side:1,unlock:'a4_7',node:[150,250],enemyLv:10,count:2,start:'huntSW',bgm:'battle',
  objective:'숲에 남은 사냥꾼 잔당을 소탕하세요',win:'allDead',
  allies:[{at:I4(600,1400),captain:{cls:'f_sword',name:'요호족 무사 청랑',key:'cheongrang',hp:3,atk:1.2,sheet:'g_cheongrang',scale:1.15},units:['f_archer']}],
  groups:[{at:I4(1150,850),aggro:280,units:['k_spear','k_hound','k_hound']},{at:I4(1700,700),aggro:260,units:['k_archer','k_net','k_spear']},{at:I4(2050,1300),delay:30,units:['k_hound','k_hound','k_arson']}],
  pre:[['cheongrang','잔당이 아직 숲을 들쑤신다. 같이 가자, 고주원.']],post:[['cheongrang','…네 등은 믿을 만하군.']]},
});
for(const id in BATTLES)BATTLES[id].id=id;
SPEAK.hunter=SPEAK.hunter||['사냥꾼',null];

/* 3막 끝 안내 문구 고치기 */
(function(){const p=BATTLES.a3_10&&BATTLES.a3_10.post;if(p){const l=p[p.length-1];if(l&&/4막/.test(l[1]))l[1]='3막 「개마의 눈」 완료!\n산군의 눈(전설)과 백호 가죽 갑옷을 얻었어요.\n다음은 4막 「구미호의 숲」 — 고원 아래 요호족의 숲으로! (지도 위 [막 선택])'}})();

/* ---------- 4막 장(章) ---------- */
CHAPTERS.splice(3,0,{no:4,name:'구미호의 숲',map:'map4',hub:[90,880],
  story:['a4_1','a4_2','a4_3','a4_4','a4_5','a4_6','a4_7','a4_8','a4_9','a4_10'],side:['s_a4_wisp','s_a4_hunt']});

/* ---------- 4막 유니크·전설 (icons_y 4x2) ---------- */
(function(){const X=[['x4_fan','weapon','fan','여우불 부채',{skillDmg:12,aspd:6,crit:5,procFrost:0},'흰 여우털과 자작나무로 엮은 부채. 여우불이 깃들어 있다.',4,[0,0]],
  ['x4_bow','weapon','bow','자작나무 장궁',{rangePct:12,acc:10,crit:5},'요호족 궁수들이 쓰는 흰 장궁.',4,[1,0]],
  ['x4_spear','weapon','spear','덫발의 갈고리창',{atkPct:8,execute:8,crit:6},'사냥꾼 두목이 쓰던 미늘 달린 창. 한 번 걸리면 놓지 않는다.',4,[2,0]],
  ['x4_robe','armor','cloth','아홉 꼬리 장포',{hpPct:12,dmgRed:6,regen:.5,ultCdr:10},'소은의 흰 털이 남긴 장포. 입으면 마음이 고요해진다.',5,[3,0]],
  ['r4_bead','acc','amulet','여우 구슬 목걸이',{atkPct:8,skillDmg:10,ultCdr:10,procShield:10},'깨어난 여우 구슬의 빛을 담은 목걸이.',5,[0,1]],
  ['r4_bell','acc','amulet','은꼬리의 방울',{hpPct:6,regen:.6,dmgRed:4},'요호족 장로가 손님에게 건넨 작은 은방울.',4,[1,1]]];
  for(const [id,slot,type,name,mods,desc,grade,ic] of X){const B=itemBase(slot,type,14);const m={...mods};delete m.procFrost;
    ITEMS[id]={name,slot,type,grade,price:0,mods:{...B.mods,...m},fixed:m,desc,special:true,ilvl:14,icon:['icons_y',ic[0],ic[1]]}}})();
CONS.foxlantern={name:'여우불 등롱',price:260,battle:true,desc:'주변 도깨비불·그림자에 큰 피해, 아군 이동속도 +20% (10초)'};
const _iconOfA4=iconOf;iconOf=function(id){if(id==='foxlantern')return['icons_y',2,1];return _iconOfA4(id)};
const _iconHTMLA4=iconHTML;iconHTML=function(id,sz=32){const ic=typeof id==='string'?iconOf(id):id;
  if(ic&&ic[0]==='icons_y')return`<i class="ico" style="width:${sz}px;height:${sz}px;image-rendering:auto;background-image:url(assets/icons_y.png);background-position:-${ic[1]*sz}px -${ic[2]*sz}px;background-size:${4*sz}px auto"></i>`;
  return _iconHTMLA4(id,sz)};
const _useConsA4=useCons;useCons=function(id){if(id!=='foxlantern')return _useConsA4(id);
  if(!W||W.over||(S.cons[id]||0)<=0||W.consCd>0)return false;const C=ctrlGen();if(!alive(C))return false;
  spFx('fx_d',4,C.x,C.y-10,320,1.0,{a:.95});sfx('purify');
  for(const e of W.units)if(!e.dead&&e.team===1&&dist(e,C)<260)damage(null,e,(e.cls==='m_wisp'||e.cls==='m_shadow')?420:90,{noBurn:true,skill:true});
  for(const a of W.units)if(!a.dead&&a.team===0)addBuff(a,'spd',20,10,'lantern');
  S.cons[id]--;W.consCd=1;saveGame();if(typeof buildHud==='function')updateHud();return true};
const A4_GIFT={a4_4:['x4_spear'],a4_6:['r4_bell'],a4_8:['x4_bow'],a4_9:['x4_fan'],a4_10:['x4_robe','r4_bead']};
const A4_CONS={a4_2:{foxlantern:2},s_a4_wisp:{foxlantern:1}};
const _battleRewardsA4=battleRewards;battleRewards=function(win){const id=W&&W.bid,first=id&&!isCleared(id);const rep=_battleRewardsA4(win);
  if(win&&first&&A4_GIFT[id]){A4_GIFT[id].forEach(it=>{grantItem(it);rep.drops.push('★ '+ITEMS[it].name)});saveGame()}
  if(win&&A4_CONS[id]&&(first||BATTLES[id].side)){for(const k in A4_CONS[id]){S.cons[k]=(S.cons[k]||0)+A4_CONS[id][k];rep.drops.push(`여우불 등롱 ×${A4_CONS[id][k]}`)}saveGame()}return rep};

/* ---------- 전투 준비: 함께 싸우는 장수 이름표 · 안개 · 불길 · 선택의 결과 ---------- */
const FIRES4=[[360,350],[800,660],[1040,580],[1560,500],[1840,620],[2060,700],[640,1080],[800,1050],[860,1210],[980,1280],[1460,1220],[1840,1100],[1990,1200],[1860,1300],[1620,1380],[2160,1060]];
const _newBattleA4=newBattle;newBattle=function(id){_newBattleA4(id);const def=BATTLES[id];W.barks=[];W.bkDone={};W.props=[];
  if(def.allies)def.allies.forEach(a=>{const c=a.captain;if(c&&c.key){const u=W.units.find(x=>x.npcAlly&&x.bossName===c.name);if(u){u.npcGen=c.key;if(c.key==='wolha'){u.r=20}}}});
  W.fogFx=def.fog?1:0;if(W.fogFx){W.fog=[];for(let i=0;i<14;i++)W.fog.push({x:Math.random()*W.w,y:Math.random()*W.h,r:120+Math.random()*160,v:6+Math.random()*10})}
  W.fires=def.fires?FIRES4.map(([x,y])=>({x:x*.6836,y:y*.6836,r:40})):null;W.fireT=0;
  if(id==='a4_3'&&S.flags.a4_3c===0){for(let i=0;i<6;i++){const [x,y]=I4(900+i*40,1350-i*20);const f=troopFinal('m_fox',W.enemyLv,{},{},{});const u=makeUnit({team:0,cls:'m_fox',x,y,squad:-1,stats:f,npcAlly:true});u.npcAlly=true;W.units.push(u)}
    W.pending.forEach(p=>p.t=Math.max(5,p.t-15))}
  for(const u of W.units)if(u.cls==='soeun'&&u.sheet==='g_soeun'&&!IMG.g_soeun){u.sheet='g_baekho';u.filt='saturate(.25) brightness(1.25) drop-shadow(0 0 6px #b070ff)'}
  if(id==='a4_9'){const [x,y]=I4(1500,760);W.props.push({img:'g_bangul_bound',x,y,tied:true})}
  if(id==='a4_3'||id==='a4_4'||id==='s_a4_hunt')setTimeout(()=>sfx('huntinghorn'),900);
  if(id==='a4_7')setTimeout(()=>sfx('firecrackle'),700)};
function wolhaAssist(){if(!W)return;const C=ctrlGen();spFx('fx_d',2,C.x,C.y-20,260,.9,{a:.9});sfx('poof');
  for(const e of W.units)if(!e.dead&&e.team===1&&dist(e,C)<300)addBuff(e,'acc',-30,6,'illusion');for(const a of W.units)if(!a.dead&&a.team===0)addBuff(a,'eva',15,6,'illusion')}
function freeFoxes(){if(!W)return;sfx('chain');for(let i=0;i<5;i++){const [x,y]=I4(1250+((i%2)?-1:1)*(140+i*30),820+i*40);const f=troopFinal('m_fox',W.enemyLv,{},{},{});
  const u=makeUnit({team:0,cls:'m_fox',x,y,squad:-1,stats:f,npcAlly:true});u.npcAlly=true;W.units.push(u);W.fx.push({k:'ring',x,y:y-8,t:0,c:'#ffb05a',r:26})}}
function sawolClones(){if(!W||!W.boss)return;const B=W.boss;sfx('poof');
  for(let i=0;i<2;i++){const a=i?2.2:-1;let x=B.x+Math.cos(a)*90,y=B.y+Math.sin(a)*60;if(!walkable(x,y)){const [cx,cy]=nearestWalkCell(Math.floor(x/CELL),Math.floor(y/CELL));x=(cx+.5)*CELL;y=(cy+.5)*CELL}
    const f=troopFinal('sawol',W.enemyLv,{},{},{});f.hp=Math.round(B.maxhp*.1);f.atk=B.atk*.5;
    const u=makeUnit({team:1,cls:'sawol',x,y,group:B.group,stats:f});u.sheet='g_sawol';u.capSheet=true;u.scale=B.scale;u.r=B.r;u.filt='opacity(.72) saturate(.6)';W.units.push(u);
    spFx('fx_d',2,x,y-20,150,.8,{a:.9})}}
function freeBangul(){if(!W)return;const p=W.props.find(q=>q.tied);if(p){p.tied=false;p.img='g_bangul';sfx('chain');W.fx.push({k:'ring',x:p.x,y:p.y-10,t:0,c:'#aef0ff',r:40})}}

/* ---------- 보스 기술 · 불길 · 소리 ---------- */
const _updateA4=update;update=function(dt){_updateA4(dt);if(!W||W.over)return;
  if(W.fires){W.fireT-=dt;if(W.fireT<=0){W.fireT=.5;for(const u of W.units){if(u.dead)continue;for(const f of W.fires)if(Math.hypot(u.x-f.x,(u.y-f.y)*1.4)<f.r+(u.r||12)*.5){damage(null,u,u.maxhp*(u.boss?.004:.025),{noBurn:true});break}}}}
  if(W.fogFx&&W.fog)for(const f of W.fog){f.x+=f.v*dt;if(f.x-f.r>W.w)f.x=-f.r}
  for(const u of W.units){if(u.dead||u.team!==1||!u.boss)continue;
    if(u.cls==='deotbal'){u.netT=(u.netT==null?5:u.netT)-dt;if(u.netT<=0){const tg=W.units.filter(a=>!a.dead&&a.team===0&&dist(a,u)<300);
      if(tg.length){u.netT=8;u.skillAnim=.7;const t=tg[Math.floor(Math.random()*tg.length)];sfx('trap');W.fx.push({k:'ring',x:t.x,y:t.y-8,t:0,c:'#cfc2a0',r:34});
        damage(u,t,atkOf(u)*1.2,{skill:true});addBuff(t,'spd',-100,2,'net')}else u.netT=1}}
    if(u.cls==='sawol'&&u===W.boss){u.pulseT=(u.pulseT==null?5:u.pulseT)-dt;if(u.pulseT<=0){const tg=W.units.filter(a=>!a.dead&&a.team===0&&dist(a,u)<380);
      if(tg.length){u.pulseT=8;u.skillAnim=.7;const t=tg[Math.floor(Math.random()*tg.length)];sfx('dark');spFx('fx_d',2,t.x,t.y-10,200,1.0,{a:.9});
        W.delayed.push({t:.45,f:()=>{for(const a of W.units)if(!a.dead&&a.team===0&&Math.hypot(a.x-t.x,a.y-t.y)<95){damage(u,a,atkOf(u)*1.1,{skill:true});addBuff(a,'atkPct',-20,4,'curse')}}})}else u.pulseT=1}}
    if(u.cls==='soeun'){const sp=u.phase===3?.75:u.phase===2?.88:1;
      u.sweepT=(u.sweepT==null?6:u.sweepT)-dt;if(u.sweepT<=0&&W.units.some(a=>!a.dead&&a.team===0&&dist(a,u)<200)){u.sweepT=8*sp;u.skillAnim=.8;sfx('spiritwail');W.shake=.5;
        spFx('fx_d',3,u.x,u.y-20,360,.8,{a:.95});for(const a of W.units)if(!a.dead&&a.team===0&&dist(a,u)<185+(a.r||12))damage(u,a,atkOf(u)*1.25,{skill:true})}
      u.fireT=(u.fireT==null?4:u.fireT)-dt;if(u.fireT<=0){const tg=W.units.filter(a=>!a.dead&&a.team===0&&dist(a,u)<520);if(tg.length){u.fireT=6*sp;const n=u.phase===3?3:u.phase===2?2:1;
        for(let i=0;i<n&&tg.length;i++){const t=tg.splice(Math.floor(Math.random()*tg.length),1)[0];sfx('foxfire');spFx('fx_d',0,t.x,t.y-14,130,.7,{a:.95});
          W.delayed.push({t:.35,f:()=>{if(!t.dead)damage(u,t,atkOf(u)*.8,{skill:true})}})}}else u.fireT=1}}}};
const _killA4=kill;kill=function(u,src){const r=_killA4(u,src);if(u.cls==='m_wisp'||u.cls==='m_shadow')sfx('poof');else if(u.cls==='k_hound')sfx('dogbark');
  else if(u.cls==='soeun')sfx('purify');return r};
const _damageA4=damage;damage=function(src,t,amt,opt){const r=_damageA4(src,t,amt,opt);
  if(src&&t&&!t.dead&&src.cls==='k_net'&&!(opt&&opt.skill))addBuff(t,'spd',-45,1.6,'net');
  if(src&&t&&!t.dead&&src.cls==='k_arson'&&Math.random()<.5){t.burnT=Math.max(t.burnT||0,3);t.burnDps=Math.max(t.burnDps||0,8+W.enemyLv)}return r};
const _fightA4=fight;fight=function(u,t,dt,m){if(u.atkAnim<=0&&u.cdT<=0&&u.cls==='k_hound'&&Math.random()<.15)sfx('dogbark');return _fightA4(u,t,dt,m)};

/* ---------- 안개 · 묶인 방울 ---------- */
const _drawSelA4=typeof drawSel==='function'?drawSel:null;
drawSel=function(){if(_drawSelA4)_drawSelA4();if(!W)return;
  if(W.props)for(const p of W.props){const im=IMG[p.img];if(!im)continue;
    if(p.tied){const w=im.width,h=im.height;ctx.drawImage(im,p.x-w/2,p.y-h+10,w,h)}
    else{const fw=im.width/4,fh=im.height/4;ctx.drawImage(im,fw,fh*3,fw,fh,p.x-fw/2,p.y-fh+10,fw,fh)}}
  if(W.fogFx&&W.fog){ctx.save();for(const f of W.fog){const g=ctx.createRadialGradient(f.x,f.y,0,f.x,f.y,f.r);g.addColorStop(0,'rgba(235,235,225,.20)');g.addColorStop(1,'rgba(235,235,225,0)');ctx.fillStyle=g;ctx.fillRect(f.x-f.r,f.y-f.r,f.r*2,f.r*2)}ctx.restore()}};

/* ---------- 요호족 마을 이야기 (4막 거점 대화) ---------- */
const FOXTALK=[
 {k:'eunkkori',name:'은꼬리 장로',lines:[['eunkkori','소은 님이 앓기 시작한 건 지난봄, 사냥꾼들이 숲에 들어온 뒤부터였다.','bg_foxvillage'],['eunkkori','흑요석은 짐승의 마음을 미치게 하고, 정령의 숨을 막는다. 제단을 찾거든 반드시 부숴라.','bg_foxvillage'],['eunkkori','…그리고 그 귀 달린 아가씨. 언젠가 내게 따로 찾아오거라. 해 줄 이야기가 있으니.','bg_foxvillage']],gift:{item:'r4_bell'}},
 {k:'cheongrang',name:'청랑',lines:[['cheongrang','너희 중에 꽃잎처럼 칼을 쓰는 여자가 있더군.','bg_foxvillage'],['seolhwa','나 말인가. 겨뤄 보고 싶다는 얼굴이네.','bg_foxvillage'],['sys','두 검이 달빛 아래서 세 번 부딪쳤다. 승부는 나지 않았다.','bg_foxvillage'],['cheongrang','…좋은 검이다. 사람의 검도 이렇게 맑을 수 있구나.','bg_foxvillage']],aff:{seolhwa:1}},
 {k:'bangul',name:'방울',lines:[['bangul','등롱 만드는 법 알려 드릴까요? 여우불은 겁이 많아서, 노래를 불러 줘야 들어가요.','bg_foxvillage'],['yul','노래라면 내가 자신 있지.','bg_foxvillage'],['bangul','와! 율 오라버니가 부르니까 불이 두 배로 커졌어요! 하나 가져가세요!','bg_foxvillage']],cons:{foxlantern:2},aff:{yul:1}},
 {k:'danhwa',name:'여우 아이들과 단화',lines:[['sys','마을 아이들이 단화의 붉은 갑옷을 보고 울음을 터뜨렸다.','bg_foxvillage'],['danhwa','…무섭게 생겼나.','bg_foxvillage'],['sys','단화가 투구를 벗고 쪼그려 앉자, 아이들이 하나둘 다가와 극의 초승달 날을 신기한 듯 만져 본다.','bg_foxvillage'],['danhwa','…가볍게 만지면 안 다친다. 그래, 그렇게.','bg_foxvillage'],['hayun','(단화 저런 얼굴도 하는구나.)','bg_foxvillage']],aff:{danhwa:1,hayun:1}},
 {k:'wolha',name:'월하',lines:[['wolha','구슬이 왜 잠들어 있냐고? 어릴 때 힘이 너무 세서, 소은 님이 재워 두셨어. 다 크면 깨워 주기로 했지.','bg_foxvillage'],['leon','그럼 이번 일이 끝나면 깨워 주시겠네.','bg_foxvillage'],['wolha','…그러면 좋겠다. 곰 도련님, 생각보다 다정하네?','bg_foxvillage'],['sera','(…또 저러네.)','bg_foxvillage']],aff:{wolha:1},need:'a4_7'},
];
function openFoxTalk(){const done=S.flags.foxtalk||{};const box=$('modalBox');
  box.innerHTML=`<h3>🏮 요호족 마을</h3><p class="dim">마을 사람들과 이야기해요. 한 번씩 작은 선물을 받을 수 있어요.</p>`+FOXTALK.map((t,i)=>{const lock=t.need&&!isCleared(t.need);
    return`<button class="foxt ${done[t.k]?'done':''}" data-i="${i}" ${lock?'disabled':''}><img src="${ASSET_LIST['p_'+(t.k==='danhwa'?'danhwa':t.k)]||''}"><span><b>${esc(t.name)}</b><small>${lock?'「숲을 태우는 불길」 이후':done[t.k]?'이야기 나눔 ✔':'새 이야기'}</small></span></button>`}).join('')+`<div class="mrow"><button data-close="1">닫기</button></div>`;
  show('modal');box.querySelector('[data-close]').onclick=()=>{hide('modal')};
  box.querySelectorAll('.foxt').forEach(b=>b.onclick=()=>{const t=FOXTALK[+b.dataset.i];hide('modal');hide('mapui');
    runDialog(t.lines,()=>{if(!done[t.k]){done[t.k]=1;S.flags.foxtalk=done;if(t.aff)addAff(t.aff);if(t.item){grantItem(t.item);toast('★ '+ITEMS[t.item].name+' 을(를) 받았어요')}
      if(t.cons)for(const k in t.cons){S.cons[k]=(S.cons[k]||0)+t.cons[k];toast(`${CONS[k].name} ×${t.cons[k]} 을(를) 받았어요`)}saveGame()}showMap()})})}
const _showMapA4=showMap;showMap=function(...a){_showMapA4(...a);const ch=CHAPTERS[curChapter()];if(!ch||ch.no!==4||!isCleared('a4_6'))return;
  const ui=$('mapui');const v=mapView();const b=document.createElement('button');b.className='node side foxhub';b.innerHTML='🏮 요호족 마을<small>이야기 · 선물</small>';
  b.style.left=(v.ox+650*v.s)+'px';b.style.top=(v.oy+420*v.s)+'px';b.onclick=()=>{sfx('click');openFoxTalk()};ui.appendChild(b)};
addEventListener('load',()=>{if(typeof BOSS_UNIQ!=='undefined'){BOSS_UNIQ.soeun={n:'아홉 꼬리의 분노',d:'꼬리 휩쓸기로 주변을 치고, 여우불을 떨어뜨려요',g:'🦊'};
  BOSS_UNIQ.deotbal={n:'그물 던지기',d:'8초마다 한 명에게 그물을 던져 2초 동안 묶어요',g:'🪤'};BOSS_UNIQ.sawol={n:'저주와 환영',d:'저주 구름을 떨어뜨리고, 체력이 줄면 환영을 불러내요',g:'🔮'}}});
