window.STV=Object.assign(window.STV||{},{huntress:2});
"use strict";
/* =====================================================================
   3막 「개마의 눈」 — 개마고원 · 범 토템 부족 · 산군(백호)의 시련
   (ui.js 다음에 불러옴: 그림은 직접 불러오고, BATTLES·CHAPTERS에 덧붙임)
   ===================================================================== */
(function(){const L={map3:'jpg',m_trail:'jpg',m_snowcamp:'jpg',m_hunt:'jpg',m_icecave:'jpg',m_glacier:'jpg',m_tvillage:'jpg',m_summit:'jpg',
  bg_tigerhall:'jpg',bg_snowcamp:'jpg',bg_icecave:'jpg',bg_summit:'jpg',bg_tvillage:'jpg',bg_trail:'jpg',
  g_gangho:'png',g_feather:'png',g_baekho:'png',t_tiger:'png',t_mon3:'png',fx_c:'jpg',icons_x:'png'};
  for(const k of ['gangho','tchief','feather','baekho','huntress','tshaman']){L['p_'+k]='jpg';L['pl_'+k]='jpg'}
  for(const k in L){const src=`assets/${k}.${L[k]}`+(k.endsWith("huntress")?"?v=2":"");ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=src}})();

/* ---------- 소리 ---------- */
Object.assign(BGM_FILES,{snow:'bgm_snow',baekho:'bgm_baekho'});
Object.assign(SFXS,{roar:['roar'],howl:['howl'],blizzard:['blizzard'],icecrack:['icecrack'],axe:['axe'],yeti:['yeti'],bell:['bell'],dark:['dark']});
if(typeof SFX_GAIN!=='undefined')Object.assign(SFX_GAIN,{blizzard:.45,howl:.6,roar:.8,dark:.7,bell:.6});

/* ---------- 범 부족 (t_tiger 8x8, 7행 = 쓰러짐) · 설원 괴물 (t_mon3 9칸) ---------- */
Object.assign(CLS,{
  t_axe:{name:'범 도끼전사',hp:190,atk:13,def:5,rng:26,cd:.95,spd:64,kind:'melee'},
  t_spear:{name:'범 창잡이',hp:170,atk:13,def:4,rng:40,cd:1.0,spd:62,kind:'melee'},
  t_archer:{name:'범 사냥꾼',hp:115,atk:11,def:2,rng:170,cd:1.45,spd:62,kind:'ranged',proj:'arrow'},
  t_sling:{name:'범 돌팔매꾼',hp:120,atk:10,def:2,rng:145,cd:1.6,spd:60,kind:'ranged',proj:'ball',splash:24},
  t_brute:{name:'범 장사',hp:330,atk:17,def:7,rng:30,cd:1.25,spd:48,kind:'melee'},
  t_shaman:{name:'범 무녀',hp:115,atk:3,def:2,rng:130,cd:2.2,spd:55,kind:'healer',heal:30},
  t_tamer:{name:'범 조련사',hp:150,atk:12,def:3,rng:60,cd:1.2,spd:62,kind:'melee'},
  h_axe:{name:'홀린 도끼전사',hp:230,atk:16,def:6,rng:26,cd:.9,spd:66,kind:'melee'},
  h_spear:{name:'홀린 창잡이',hp:205,atk:16,def:5,rng:40,cd:.95,spd:64,kind:'melee'},
  h_archer:{name:'홀린 사냥꾼',hp:140,atk:13,def:2,rng:170,cd:1.4,spd:62,kind:'ranged',proj:'arrow'},
  h_brute:{name:'홀린 장사',hp:400,atk:20,def:8,rng:30,cd:1.2,spd:50,kind:'melee'},
  s_wolf:{name:'눈늑대',hp:160,atk:13,def:3,rng:24,cd:.85,spd:92,kind:'melee'},
  yeti:{name:'설인',hp:240,atk:15,def:5,rng:28,cd:1.15,spd:56,kind:'melee'},
  ibat:{name:'얼음 박쥐',hp:95,atk:11,def:1,rng:24,cd:.8,spd:100,kind:'melee'},
  sbear:{name:'눈곰',hp:420,atk:19,def:8,rng:32,cd:1.4,spd:46,kind:'melee'},
  ispirit:{name:'얼음 정령',hp:120,atk:13,def:2,rng:150,cd:1.9,spd:55,kind:'ranged',proj:'orb',splash:28},
  feather:{name:'흑무당',hp:170,atk:17,def:3,rng:165,cd:1.7,spd:56,kind:'ranged',proj:'orb',splash:36},
  baekho:{name:'산군 백호',hp:520,atk:24,def:10,rng:48,cd:1.25,spd:72,kind:'melee'},
});
ROW.tiger={t_axe:0,t_spear:1,t_archer:2,t_sling:3,t_brute:4,t_shaman:5,t_tamer:6,h_axe:0,h_spear:1,h_archer:2,h_brute:4,feather:5};
ROW.mon3={s_wolf:0,yeti:1,ibat:2,sbear:3,ispirit:4,baekho:0};
Object.assign(UNIT_R,{t_brute:23,h_brute:24,sbear:25,yeti:22,s_wolf:19,ibat:17,ispirit:17});
Object.assign(CLS_INFO,{
  t_axe:{role:'근접',desc:'손도끼와 가죽 방패를 든 범 부족 전사.'},t_spear:{role:'근접',desc:'긴 창으로 한 걸음 밖에서 찔러요.'},
  t_archer:{role:'원거리',desc:'눈밭에서 짐승을 쫓던 범 부족 사냥꾼.'},t_sling:{role:'원거리',desc:'가죽 끈으로 돌을 던져 범위로 때려요.'},
  t_brute:{role:'돌격',desc:'범 머리 가죽을 쓴 장사. 몽둥이 한 방이 묵직해요.'},t_shaman:{role:'치유',desc:'방울을 흔들어 전사들을 치료해요. 먼저 노리세요.'},
  t_tamer:{role:'근접',desc:'채찍과 뼈 나팔로 짐승을 부려요.'},
  h_axe:{role:'근접',desc:'흑요석에 홀린 범 전사. 아픔도 모르고 달려들어요.'},h_spear:{role:'근접',desc:'흑요석에 홀린 창잡이.'},
  h_archer:{role:'원거리',desc:'흑요석에 홀린 사냥꾼.'},h_brute:{role:'돌격',desc:'흑요석에 홀린 장사. 아주 질겨요.'},
  s_wolf:{role:'근접',desc:'무리 지어 빠르게 달려드는 눈늑대.'},yeti:{role:'근접',desc:'눈 도깨비라 불리는 털북숭이 설인.'},
  ibat:{role:'근접',desc:'얼음 날개로 빠르게 날아드는 박쥐. 약하지만 많아요.'},sbear:{role:'돌격',desc:'거대한 눈곰. 맷집과 힘이 아주 세요.'},
  ispirit:{role:'원거리',desc:'서리 기운이 뭉친 정령. 얼음 구슬을 쏘아요.'},
});
const HOLD_FILT='hue-rotate(235deg) saturate(1.5) brightness(.82)';
const _makeUnitA3=makeUnit;makeUnit=function(o){const u=_makeUnitA3(o);const c=o.cls;
  if(!o.gen&&c){if(ROW.mon3[c]!==undefined){u.sheet='t_mon3';u.row=ROW.mon3[c];u.mon=true}
    else if(ROW.tiger[c]!==undefined&&o.team===1){u.sheet='t_tiger';u.row=ROW.tiger[c];u.mon=false;if(c[0]==='h')u.filt=HOLD_FILT}
    else if(ROW.tiger[c]!==undefined&&o.npcAlly){u.sheet='t_tiger';u.row=ROW.tiger[c]}}
  return u};

/* ---------- 대화 인물 ---------- */
Object.assign(SPEAK,{gangho:['범 부족 전사 강호','p_gangho'],tchief:['범 부족 족장 한범','p_tchief'],feather:['흑무당 검은 깃','p_feather'],
  baekho:['산군 백호','p_baekho'],huntress:['범 부족 사냥꾼 다래','p_huntress'],tshaman:['범 부족 큰무녀','p_tshaman']});
['gangho','tchief','feather','baekho','huntress','tshaman'].forEach(k=>ST_KEYS.add(k));

/* ---------- 시작 위치 (그림 좌표 2528x1696 → 전장 1728x1152) ---------- */
const I3=(x,y)=>[Math.round(x*.6836),Math.round(y*.6836)];
const SP3=(x,y)=>[I3(x,y),I3(x+70,y-30),I3(x-70,y+30),I3(x+90,y+40),I3(x-20,y-70),I3(x+150,y),I3(x-120,y-40),I3(x+40,y+90),I3(x-80,y+100),I3(x+170,y+70)];
Object.assign(START,{trailSW:SP3(300,1450),campC:SP3(1100,640),huntSW:SP3(350,1400),caveW:SP3(300,620),glacierS:SP3(800,1460),
  plazaW:SP3(800,1150),vgate:SP3(700,620),summitS:SP3(330,1480)});

const SNOW3=new Set();
/* ---------- 3막 전투 ---------- */
Object.assign(BATTLES,{
 a3_1:{mul:[1.65,1.7],name:'고원 오르는 길',map:'m_trail',story:1,node:[300,880],enemyLv:6,count:2,start:'trailSW',bgm:'snow',snow:1,
  objective:'고원으로 오르는 길을 막은 짐승을 모두 물리치세요',win:'allDead',
  groups:[{at:I3(850,1200),aggro:280,units:['s_wolf','s_wolf','s_wolf']},{at:I3(1250,900),aggro:260,units:['s_wolf','s_wolf','ibat','ibat']},
          {at:I3(2000,600),aggro:280,units:['s_wolf','s_wolf','yeti']},{at:I3(2100,1150),delay:40,units:['s_wolf','s_wolf','s_wolf','s_wolf']}],
  pre:[['sys','이무기를 잠재우고 한 달 뒤. 하랑 마을 족장의 큰 움집.','bg_tavern'],
       ['chief','나루에서 온 소식이다. 흑요석을 실은 수레가 북쪽 개마고원으로 올라갔다는구나.','bg_tavern'],
       ['chief','고원에는 범을 모시는 부족이 산다. 우리 곰 부족과는 오래도록 사이가 좋지 않았지… 조심해서 다녀오거라.','bg_tavern'],
       ['leon','곰과 범이라… 그래도 흑요석은 누구에게나 재앙이에요. 말이 통할 거예요.','bg_tavern'],
       ['sys','3막 「개마의 눈」 — 눈 덮인 개마고원으로.\n오르는 길 곳곳에서 굶주린 눈늑대가 울부짖는다.','bg_trail'],
       ['hayun','발자국이 깊어. 늑대 떼야. 바람이 이쪽으로 불어서 아직 우리 냄새는 못 맡았어.'],
       ['sys','개마고원 — 벼랑과 깊은 골이 길을 가로막아요. 출렁다리를 건너야 오른쪽 위 언덕으로 갈 수 있어요.']],
  post:[['yul','으으, 손가락이 얼었어. 이래선 피리 소리도 얼어붙겠는걸.'],
        ['yeonhwa','저 위에 날이 저물기 전에 야영지를 꾸려야 해요. 눈보라가 몰려오고 있어요.']]},
 a3_2:{mul:[1.65,1.7],name:'눈보라 속 야영',map:'m_snowcamp',tint:'night',story:1,node:[620,360],enemyLv:6,count:2,start:'campC',bgm:'snow',snow:2,
  objective:'눈보라를 틈타 야영지를 덮친 설인을 모두 물리치세요',win:'allDead',
  groups:[{at:I3(1750,950),aggro:320,units:['yeti','yeti','ibat']},{at:I3(600,1300),delay:15,units:['yeti','ibat','ibat']},
          {at:I3(1900,320),delay:35,units:['yeti','yeti','s_wolf','s_wolf']},{at:I3(1250,1480),delay:60,units:['yeti','yeti','ispirit']}],
  pre:[['sys','밤. 눈보라가 천막을 거세게 두드린다. 모닥불만이 어둠을 밝힌다.','bg_snowcamp'],
       ['sera','…주원, 들었어? 바람 소리 사이로 뭔가 킁킁대는 소리.'],
       ['seolhwa','눈 도깨비다. 고원 사람들은 설인이라 부르지. 불빛을 보고 몰려왔어.'],
       ['leon','모두 모닥불 곁으로! 사방에서 온다!'],
       ['sys','밤 전투 — 적이 여러 방향에서 차례로 몰려와요. 모닥불 근처에서 버티며 싸우세요.']],
  post:[['sys','새벽. 눈보라가 걷히자 눈밭 곳곳에 범 발자국이 찍혀 있다.','bg_snowcamp'],
        ['hayun','이건… 사람 발자국이야. 범 가죽 신을 신은 사람들. 밤새 우리를 지켜봤어.'],
        ['yeonhwa','범 부족이에요. 우리가 그들의 땅에 들어왔다는 걸 이미 알고 있어요.']]},
 a3_3:{mul:[1.65,1.7],name:'범 부족 사냥터',map:'m_hunt',story:1,node:[980,420],enemyLv:6,count:2,start:'huntSW',bgm:'tense',snow:1,
  objective:'사냥터에 숨은 범 부족 사냥꾼을 모두 물리치세요',win:'allDead',
  groups:[{at:I3(900,700),aggro:300,units:['t_archer','t_archer','t_spear']},{at:I3(1300,1100),aggro:260,units:['t_spear','t_axe','t_sling']},
          {at:I3(2000,560),aggro:280,units:['t_archer','t_archer','t_shaman','t_sling']},{at:I3(1100,350),delay:40,units:['t_axe','t_axe','t_spear','t_sling']}],
  pre:[['sys','눈 덮인 소나무 숲. 나무마다 범 발톱 자국을 새긴 말뚝이 서 있다.'],
       ['huntress','거기 멈춰! 곰 부족 냄새가 나는 너희, 범의 사냥터에 무슨 일이지!'],
       ['leon','우린 싸우러 온 게 아니야! 흑요석을 실은 수레를 쫓고 있어!'],
       ['huntress','흑요석? 거짓말 마! 요즘 우리 짐승들을 미치게 만든 게 너희 곰 부족 짓이라는 걸 다 알아!'],
       ['sys','오해를 풀 틈도 없이 화살이 날아온다! 쓰러뜨리되, 범 부족은 적이 아니에요. 사냥꾼들을 제압하세요.']],
  post:[['huntress','큭… 곰 부족 주제에 제법이군. 하지만 강호 오라버니가 오면 너희는 끝이야!'],
        ['hayun','(활 솜씨가 대단했어. 나랑 비슷한 나이인데…)'],
        ['sys','숲 저편에서 범의 포효 같은 고함이 울려 퍼진다.']]},
 a3_4:{mul:[1.65,1.7],name:'범 전사들과 첫 충돌',map:'m_hunt',story:1,node:[1200,480],enemyLv:7,count:2,start:'huntSW',bgm:'boss',snow:1,
  objective:'범 부족 전사 강호를 제압하세요',win:'boss',
  groups:[{at:I3(1250,760),aggro:320,captain:{cls:'t_axe',name:'범 부족 전사 강호',hp:7,atk:1.35,sheet:'g_gangho',pt:'p_gangho',scale:1.3,mh:'sweep'},units:['t_axe','t_brute','t_shaman']},
          {at:I3(800,600),aggro:260,units:['t_spear','t_spear','t_archer']},{at:I3(1600,1250),aggro:260,units:['t_sling','t_archer','t_archer']},
          {at:I3(2000,560),delay:45,units:['t_axe','t_axe','t_brute']}],
  pre:[['gangho','하! 다래를 울린 게 너희냐? 곰 새끼들이 겁도 없이 고원까지 기어올라 왔군!'],
       ['leon','오해야! 우린 흑요석을 쫓아—'],
       ['gangho','말은 도끼로 해라! 범 부족에선 그게 법이다!'],
       ['sera','저 사람, 말이 안 통하는 타입이야…'],
       ['sys','보스 전투 — 강호는 큰 도끼로 주변을 한꺼번에 휩쓸어요. 혼자 붙지 말고 둘러싸서 싸우세요.']],
  post:[['gangho','크윽… 이 내가… 곰 부족 녀석한테…!'],
        ['sys','그때, 숲 너머에서 묵직한 방울 소리가 울렸다.'],
        ['tshaman','그만! 산군님의 땅에서 피를 보려느냐!'],
        ['tchief','강호, 도끼를 거둬라. …곰 부족 젊은이들, 너희 이야기는 마을에서 듣겠다. 범의 법대로.'],
        ['yeonhwa','(범의 법… 재판을 받게 된다는 뜻이에요.)']]},
 a3_5:{mul:[1.65,1.7],name:'얼음 동굴 피신',map:'m_icecave',story:1,node:[900,690],enemyLv:7,count:2,start:'caveW',bgm:'cave',
  objective:'얼음 동굴에 사는 괴물을 모두 물리치세요',win:'allDead',
  groups:[{at:I3(800,560),aggro:260,units:['ibat','ibat','ibat']},{at:I3(1500,450),aggro:260,units:['ispirit','ispirit','ibat']},
          {at:I3(700,1350),aggro:280,units:['yeti','ispirit','ibat','ibat']},{at:I3(2100,1300),aggro:280,units:['ispirit','ispirit','yeti']},
          {at:I3(1700,1450),delay:50,units:['ibat','ibat','ibat','ibat']}],
  pre:[['sys','범 부족 마을로 가는 길. 갑자기 하늘이 새하얘지더니 거센 눈사태가 몰아쳤다.','bg_trail'],
       ['tshaman','저기 얼음 굴로! 눈이 멎을 때까지 굴 안에서 버텨야 한다!'],
       ['sys','얼음 동굴 안. 푸른 얼음 벽 사이로 보랏빛 돌이 박혀 있다.','bg_icecave'],
       ['seolhwa','…흑요석이다. 이런 깊은 곳에까지.'],
       ['tshaman','이 굴의 정령들이 요즘 사나워진 까닭이 저것이었구나…'],
       ['sys','얼음 동굴 — 가운데 얼어붙은 못 위에서는 발이 미끄러워 느려져요. 박쥐는 약하지만 수가 많아요.']],
  post:[['tshaman','곰 부족 아이야, 정령들을 쓰러뜨리고도 돌을 먼저 살피는구나. 흑요석을 쫓는다는 말… 거짓은 아닌 모양이다.'],
        ['leon','이 돌, 가져가서 족장님께 보여 드려도 될까요?'],
        ['tshaman','그래. 하지만 그 전에 하나 더… 골짜기의 설인들이 마을 길을 막고 있다.']]},
 a3_6:{mul:[1.65,1.7],name:'설인 무리',map:'m_glacier',story:1,node:[760,820],enemyLv:7,count:2,start:'glacierS',bgm:'monster',snow:1,
  objective:'빙하 골짜기의 큰 설인 우두머리를 쓰러뜨리세요',win:'boss',
  groups:[{at:I3(1700,720),aggro:320,captain:{cls:'yeti',name:'큰 설인 우두머리',hp:7,atk:1.35,scale:1.7},units:['yeti','yeti','ispirit']},
          {at:I3(1200,1000),aggro:260,units:['yeti','s_wolf','s_wolf']},{at:I3(2050,1250),aggro:260,units:['ispirit','ispirit','yeti']},
          {at:I3(1300,450),delay:40,units:['yeti','yeti','ibat','ibat']}],
  pre:[['sys','빙하 골짜기. 눈 벽돌로 쌓은 굴과 뼈 무더기가 널려 있다.'],
       ['yul','저 뼈… 설마 사람 건 아니겠지?'],
       ['tshaman','설인 우두머리가 흑요석을 삼키고 거대해졌다. 저것을 쓰러뜨려야 마을 길이 열린다.'],
       ['sys','보스 전투 — 큰 설인 우두머리는 덩치만큼 힘이 세요. 얼음 정령부터 정리하고 둘러싸세요.']],
  post:[['sys','큰 설인이 쓰러지자 그 배 속에서 흑요석 덩어리가 굴러 나왔다.'],
        ['tshaman','…산군님이 노하실 일이다. 이 돌을 가지고 마을로 가자. 족장과 강호가 기다린다.']]},
 a3_7:{mul:[1.4,1.5],name:'범 부족 마을의 재판',map:'m_tvillage',story:1,node:[1310,700],enemyLv:7,count:1,start:'plazaW',bgm:'boss',heroesOnly:true,snow:1,
  objective:'결투 재판 — 장수들만으로 강호와 범 부족 용사들을 이기세요',win:'boss',
  groups:[{at:I3(1500,880),aggro:400,captain:{cls:'t_axe',name:'범 부족 전사 강호',hp:6,atk:1.25,sheet:'g_gangho',pt:'p_gangho',scale:1.3,mh:'sweep'},units:['t_brute','t_axe']},
          {at:I3(1300,1150),aggro:300,units:['t_spear','t_spear']},{at:I3(1750,1150),delay:30,units:['t_axe','t_brute']}],
  pre:[['sys','범 부족 마을, 족장의 큰 집. 횃불 아래 부족 사람들이 빙 둘러섰다.','bg_tigerhall'],
       ['tchief','곰 부족의 아들 고주원. 너는 범의 사냥터를 어지럽히고 우리 전사들을 쓰러뜨렸다.','bg_tigerhall'],
       ['leon','흑요석 때문이에요. 이 돌이 짐승을 미치게 하고, 사람 마음까지 흐려요. 얼음 굴과 설인 배 속에서도 나왔어요.','bg_tigerhall'],
       ['gangho','그 돌을 너희가 퍼뜨렸을지 누가 알아! 족장님, 범의 법대로 하죠. 결투 재판!','bg_tigerhall'],
       ['tchief','…좋다. 이기는 쪽의 말이 산군님의 뜻이다. 곰 부족은 장수들만 나서라.','bg_tigerhall'],
       ['sys','결투 재판 — 병사 없이 장수들만 싸워요. 강호와 범 부족 용사들을 모두 이기세요.','bg_tvillage']],
  post:[['gangho','…졌다. 곰 부족이라고 다 겁쟁이는 아니군.','bg_tigerhall'],
        ['tchief','산군님의 뜻은 정해졌다. 곰의 아들아, 네 말을 믿겠다.','bg_tigerhall'],
        ['tchief','사실은… 요즘 우리 젊은 전사들 몇이 밤마다 사라졌다가 눈이 시뻘게져서 돌아오곤 한다. 검은 깃털을 단 무당이 마을 근처를 맴돈다는 소문도 있고.','bg_tigerhall'],
        ['huntress','곰 부족 녀석들… 미안했어. 사과 대신, 내일 사냥 시합에 같이 나가자. 고원 사냥법을 보여 줄게.','bg_tigerhall'],
        ['hayun','좋아! 누가 더 많이 잡나 내기야.','bg_tigerhall']]},
 a3_8:{mul:[1.65,1.7],name:'사냥 시합',map:'m_trail',story:1,node:[1100,560],enemyLv:8,count:2,start:'trailSW',bgm:'battle',snow:1,
  objective:'범 부족 전사들과 함께 고원의 눈곰과 늑대 떼를 사냥하세요',win:'allDead',
  allies:[{at:I3(450,1300),units:['t_axe','t_axe','t_spear','t_archer','t_archer','t_shaman'],captain:{cls:'t_axe',name:'강호',hp:4,atk:1.2,sheet:'g_gangho',pt:'p_gangho',scale:1.3,mh:'sweep'}}],
  groups:[{at:I3(900,1150),aggro:280,units:['s_wolf','s_wolf','s_wolf','s_wolf']},{at:I3(1300,850),aggro:280,units:['sbear','s_wolf','s_wolf']},
          {at:I3(2000,600),aggro:300,units:['sbear','sbear','yeti']},{at:I3(2100,1150),delay:45,units:['sbear','s_wolf','s_wolf','s_wolf']},
          {at:I3(700,700),delay:75,units:['yeti','yeti','sbear']}],
  pre:[['sys','이튿날. 고원 등성이에 범 부족 사냥꾼과 곰 부족 젊은이들이 나란히 섰다.','bg_trail'],
       ['gangho','흥, 오늘은 같은 편이다. 하지만 사냥감 수는 따로 센다!'],
       ['huntress','눈곰은 혼자 상대하지 마. 범 부족은 늘 여럿이서 둘러싸서 잡아.'],
       ['sys','함께 싸우기 — 강호와 범 부족 전사들이 아군으로 싸워요. 눈곰은 아주 질기니 둘러싸서 잡으세요.']],
  post:[['gangho','…네 녀석, 언월도 휘두르는 솜씨가 제법이군. 다음엔 꼭 이긴다.'],
        ['leon','언제든지. 그땐 친구로서 겨루자.'],
        ['sys','그날 밤, 마을 쪽에서 비명이 들려왔다. 하늘이 보랏빛으로 물들어 있다.']]},
 a3_9:{mul:[1.55,1.6],name:'흑요석에 홀린 범 전사들',map:'m_tvillage',tint:'night',story:1,node:[1380,760],enemyLv:8,count:2,start:'vgate',bgm:'tense',snow:1,
  objective:'홀린 전사들 뒤에 숨은 흑무당 검은 깃을 쓰러뜨리세요',win:'boss',
  groups:[{at:I3(1150,520),aggro:340,captain:{cls:'feather',name:'흑무당 검은 깃',hp:7,atk:1.3,sheet:'g_feather',pt:'p_feather',scale:1.3},units:['h_archer','h_archer','h_brute']},
          {at:I3(900,950),aggro:280,units:['h_axe','h_axe','h_spear']},{at:I3(1500,1100),aggro:280,units:['h_spear','h_spear','h_brute']},
          {at:I3(1800,700),aggro:260,units:['h_archer','h_axe','h_axe']},{at:I3(1300,1450),delay:45,units:['h_axe','h_brute','h_spear','h_spear']}],
  pre:[['sys','한밤의 범 부족 마을. 눈이 보랏빛으로 번뜩이는 전사들이 서로에게 도끼를 휘두른다.','bg_tvillage'],
       ['feather','호호… 곰 부족 손님들까지 오셨네. 범의 전사들은 이제 우리 흑요석님의 개란다.'],
       ['gangho','이놈…! 내 동무들한테 무슨 짓을 한 거냐!'],
       ['feather','힘을 줬을 뿐이야. 저 돌을 품으면 두려움도 아픔도 모르게 되지. 한나라 상인 왕지 님이 아주 후하게 값을 쳐 주셨거든.'],
       ['leon','왕지…! 역시 그자였어!'],
       ['sys','홀린 전사들은 범 부족 사람들이에요. 흑무당을 쓰러뜨리면 저주가 풀려요. 토템 기둥(위쪽) 근처에 숨어 있어요.']],
  post:[['feather','크… 흑요석님의 뜻은… 백두의 꼭대기에서… 이루어진다…'],
        ['sys','흑무당은 검은 깃털로 흩어져 사라졌다. 홀렸던 전사들이 하나둘 정신을 차린다.'],
        ['tchief','…우리 부족을 구해 주었구나. 곰의 아들아.','bg_tigerhall'],
        ['tshaman','하지만 흑요석은 이미 산군님의 제단까지 닿았다. 산군님이 깨어나 노하고 계신다.','bg_tigerhall'],
        ['tchief','산군님의 시련을 받아라. 범과 곰이 함께 그 앞에 서야 한다. 옛날 옛적, 신단수 아래에서 그랬던 것처럼.','bg_tigerhall']]},
 a3_10:{mul:[1.55,1.6],name:'산군의 시련',map:'m_summit',story:1,node:[1400,190],enemyLv:9,count:2,start:'summitS',bgm:'baekho',snow:2,
  objective:'흑요석에 노한 산군 백호를 진정시키세요',win:'boss',
  groups:[{at:I3(1250,650),aggro:420,captain:{cls:'baekho',name:'산군 백호',hp:12,atk:1.35,sheet:'g_baekho',pt:'p_baekho',scale:1.9,mh:'sweep'},units:['ispirit','ispirit']},
          {at:I3(800,900),aggro:260,units:['s_wolf','s_wolf','ispirit']},{at:I3(1700,800),aggro:260,units:['ispirit','ispirit','yeti']},
          {at:I3(1300,500),delay:40,units:['ispirit','ispirit','s_wolf','s_wolf']},{at:I3(1300,500),delay:85,units:['yeti','yeti','ispirit','ispirit']}],
  pre:[['sys','개마고원 꼭대기, 산군의 제단. 구름이 발아래로 흐른다.','bg_summit'],
       ['baekho','…곰의 자식이 범의 산에 올랐구나. 검은 돌이 내 제단을 더럽혔다. 이 땅의 사람들은 모두 같은 죄인이다.'],
       ['gangho','산군님! 저희가 지키지 못했습니다! 벌은 범 부족이 받겠습니다!'],
       ['leon','아니요. 저희도 함께 받겠습니다. 곰이든 범이든, 이 땅을 지키는 건 같으니까요.'],
       ['baekho','…그렇다면 증명해라. 너희의 힘과 마음을.'],
       ['sys','보스 전투 — 산군 백호는 포효로 주변을 크게 휩쓸어요. 흩어져 둘러싸고, 포효가 끝난 틈을 노리세요.\n얼음 정령과 눈늑대가 계속 몰려옵니다.']],
  post:[['sys','백호의 몸에 박힌 흑요석 조각이 떨어져 나가자, 푸른 눈빛이 고요해졌다.','bg_summit'],
        ['baekho','…검은 돌의 노여움이 풀렸다. 곰의 아들아, 범의 아들아. 너희는 함께 시련을 넘었다.','bg_summit'],
        ['baekho','검은 돌은 서쪽 바다 건너 큰 나라에서 온다. 그리고 그 돌이 모이는 곳은… 아홉 꼬리가 사는 숲 아래다.','bg_summit'],
        ['baekho','이것을 가져가라. 산군의 눈이 너희 길을 비출 것이다.','bg_summit'],
        ['gangho','…주원. 오늘 일은 잊지 않겠다. 범 부족은 곰 부족에게 빚을 졌다.','bg_summit'],
        ['leon','빚은 무슨. 다음에 또 겨루자, 강호.','bg_summit'],
        ['sys','3막 「개마의 눈」 완료!\n산군의 눈(전설)과 백호 가죽 갑옷을 얻었어요.\n4막 「구미호의 숲」은 제작 중이라, 다음은 10막 「흑철의 그림자」로 이어집니다. (지도 위 [막 선택])','bg_summit']]},
 /* 3막 보조 전투 */
 s_a3_wolf:{name:'늑대 떼 사냥',map:'m_trail',side:1,unlock:'a3_2',node:[180,760],enemyLv:6,count:2,start:'trailSW',bgm:'battle',snow:1,
  objective:'고원 길의 눈늑대 떼를 사냥하세요',win:'allDead',
  groups:[{at:I3(850,1200),aggro:260,units:['s_wolf','s_wolf','s_wolf']},{at:I3(1250,900),aggro:260,units:['s_wolf','s_wolf','ibat']},
          {at:I3(2100,1150),delay:30,units:['s_wolf','s_wolf','s_wolf','yeti']}],
  pre:[['huntress','고원 늑대가 또 내려왔어. 같이 사냥하자!']],post:[['huntress','좋은 가죽이네. 반은 너희 몫이야.']]},
 s_a3_cave:{name:'얼음 굴 정리',map:'m_icecave',side:1,unlock:'a3_6',node:[1010,760],enemyLv:7,count:2,start:'caveW',bgm:'cave',
  objective:'얼음 동굴에 다시 모여든 괴물을 물리치세요',win:'allDead',
  groups:[{at:I3(800,560),aggro:260,units:['ibat','ibat','ispirit']},{at:I3(700,1350),aggro:260,units:['yeti','yeti','ispirit']},
          {at:I3(2100,1300),delay:30,units:['ispirit','ispirit','ibat','ibat']}],
  pre:[['tshaman','얼음 굴의 정령들이 또 들끓는다. 흑요석 기운이 아직 남았구나.']],post:[['tshaman','수고했다. 굴이 조용해졌다.']]},
});
for(const id in BATTLES)BATTLES[id].id=id;
['a3_1','a3_2','a3_3','a3_4','a3_5','a3_6','a3_7','a3_8','a3_9','a3_10','s_a3_wolf','s_a3_cave'].forEach(id=>{if(BATTLES[id].snow)SNOW3.add(id)});

/* 2막 끝 안내 문구 고치기 */
(function(){const p=BATTLES.a2_10&&BATTLES.a2_10.post;if(p){const l=p[p.length-1];if(l&&/3~4막/.test(l[1]))l[1]='2막 「강을 따라」 완료!\n보조 전투로 계속 성장할 수 있어요.\n다음은 3막 「개마의 눈」 — 북쪽 개마고원으로! (지도 위 [막 선택])'}})();

/* ---------- 3막 장(章): 2막 다음, 기존 5막 체험판은 10막으로 ---------- */
CHAPTERS.splice(2,0,{no:3,name:'개마의 눈',map:'map3',hub:[1320,690],
  story:['a3_1','a3_2','a3_3','a3_4','a3_5','a3_6','a3_7','a3_8','a3_9','a3_10'],side:['s_a3_wolf','s_a3_cave']});
CHAPTERS.forEach(c=>{if(c.no===5&&c.name==='흑철의 그림자')c.no=10});

/* ---------- 3막 유니크·전설 ---------- */
(function(){const X=[['x_frost','weapon','sword','설한검',{aspd:8,procFrost:12,crit:5,critDmg:12},'산군의 골짜기 얼음으로 벼린 장검.',4,[0,0]],
  ['x_tbow','weapon','bow','범 사냥꾼의 활',{rangePct:10,crit:7,acc:8,execute:6},'범 부족 명사수들이 대대로 쓰던 활.',4,[1,0]],
  ['x_tarmor','armor','leather','백호 가죽 갑옷',{hpPct:10,dmgRed:6,spd:6,procFrost:8,regen:.4},'산군이 허락한 흰 가죽으로 지은 갑옷.',4,[2,0]],
  ['r_tclaw','acc','amulet','범 토템 목걸이',{atkPct:8,crit:5,counter:6,squadAtk:6},'범 부족 용사의 발톱을 꿴 목걸이.',4,[0,1]],
  ['r_sangun','acc','amulet','산군의 눈',{allRank:1,ultCdr:15,acc:10,dmgRed:6,procShield:12},'산군 백호의 눈빛을 담은 구슬. 길을 비춘다.',5,[1,1]]];
  for(const [id,slot,type,name,mods,desc,grade,ic] of X){const B=itemBase(slot,type,12);
    ITEMS[id]={name,slot,type,grade,price:0,mods:{...B.mods,...mods},fixed:mods,desc,special:true,ilvl:12,icon:['icons_x',ic[0],ic[1]]}}})();
const _iconHTMLA3=iconHTML;iconHTML=function(id,sz=32){const ic=typeof id==='string'?iconOf(id):id;
  if(ic&&ic[0]==='icons_x')return`<i class="ico" style="width:${sz}px;height:${sz}px;image-rendering:auto;background-image:url(assets/icons_x.png);background-position:-${ic[1]*sz}px -${ic[2]*sz}px;background-size:${3*sz}px auto"></i>`;
  return _iconHTMLA3(id,sz)};
const A3_GIFT={a3_6:['x_frost'],a3_8:['x_tbow'],a3_9:['r_tclaw'],a3_10:['x_tarmor','r_sangun']};
const _battleRewardsA3=battleRewards;battleRewards=function(win){const id=W&&W.bid,first=id&&!isCleared(id);const rep=_battleRewardsA3(win);
  if(win&&first&&A3_GIFT[id]){A3_GIFT[id].forEach(it=>{grantItem(it);rep.drops.push('★ '+ITEMS[it].name)});saveGame()}return rep};

/* ---------- 함께 싸우는 범 부족 (allies) ---------- */
const _newBattleA3=newBattle;newBattle=function(id){_newBattleA3(id);const def=BATTLES[id];
  if(def.allies)def.allies.forEach(a=>{const lv=W.enemyLv;
    if(a.captain){const c=a.captain;const f=troopFinal(c.cls,lv+1,{},{},{});f.hp=Math.round(f.hp*c.hp);f.atk*=c.atk;f.def+=3;
      const u=makeUnit({team:0,cls:c.cls,x:a.at[0],y:a.at[1],squad:-1,stats:f,npcAlly:true});u.npcAlly=true;u.bossName=c.name;u.scale=c.scale||1;u.r=30;
      if(c.sheet){u.sheet=c.sheet;u.capSheet=true}if(c.mh)u.mh=c.mh;W.units.push(u)}
    a.units.forEach((c,i)=>{const o=slotOff(i);let x=a.at[0]+o.x,y=a.at[1]+o.y;if(!walkable(x,y)){const [cx,cy]=nearestWalkCell(Math.floor(x/CELL),Math.floor(y/CELL));x=(cx+.5)*CELL;y=(cy+.5)*CELL}
      const f=troopFinal(c,lv,{},{},{});const u=makeUnit({team:0,cls:c,x,y,squad:-1,stats:f,npcAlly:true});u.npcAlly=true;W.units.push(u)})});
  W.snowFx=SNOW3.has(id)?(def.snow||1):0;if(W.snowFx){W.flakes=[];for(let i=0;i<(W.snowFx>1?260:150);i++)W.flakes.push({x:Math.random()*W.w,y:Math.random()*W.h,v:30+Math.random()*50,s:1+Math.random()*2.2,p:Math.random()*6})}
  if(id==='a3_2'&&typeof sfx==='function')setTimeout(()=>sfx('blizzard'),600);
  if(id==='a3_1'||id==='s_a3_wolf')setTimeout(()=>sfx('howl'),1500)};
function npcAllyAI(u,dt){if(u.kind==='healer'){const h=healTarget(u);if(h){if(dist(u,h)<=u.rng)doHeal(u,h),u.moving=false;else moveTo(u,h.x,h.y,dt,h.hp/h.maxhp<.35?1.35:1.15);return}}
  const t=retarget(u,()=>nearestEnemy(u));if(t)(u.kind==='ranged'?rangedFight:fight)(u,t,dt);else{const C=ctrlGen();if(alive(C))moveNear(u,C,90,dt);else u.moving=false}}
const _allyTroopA3=allyTroop;allyTroop=function(u,dt){if(u.npcAlly)return npcAllyAI(u,dt);return _allyTroopA3(u,dt)};

/* ---------- 보스 기술: 백호의 포효 · 흑무당의 검은 파동 · 소리 ---------- */
const _updateA3=update;update=function(dt){_updateA3(dt);if(!W||W.over)return;
  for(const u of W.units){if(u.dead||u.team!==1)continue;
    if(u.cls==='baekho'&&u.boss){u.roarT=(u.roarT==null?6:u.roarT)-dt;if(u.roarT<=0&&W.units.some(a=>!a.dead&&a.team===0&&dist(a,u)<180)){u.roarT=9;u.skillAnim=.8;
      sfx('roar');W.shake=.6;spFx('fx_c',2,u.x,u.y-10,330,.9,{a:.95});
      for(const a of W.units)if(!a.dead&&a.team===0&&dist(a,u)<165){damage(u,a,90+20*(W.enemyLv-8),{skill:true});addBuff(a,'spd',-30,2.5,'roar')}}}
    if(u.cls==='feather'&&u.boss){u.pulseT=(u.pulseT==null?5:u.pulseT)-dt;if(u.pulseT<=0){const tg=W.units.filter(a=>!a.dead&&a.team===0&&dist(a,u)<360);
      if(tg.length){u.pulseT=8;u.skillAnim=.7;const t=tg[Math.floor(Math.random()*tg.length)];sfx('dark');spFx('fx_c',3,t.x,t.y-6,210,1.2,{a:.95});
        W.delayed.push({t:.45,f:()=>{for(const a of W.units)if(!a.dead&&a.team===0&&Math.hypot(a.x-t.x,a.y-t.y)<95){damage(u,a,60,{skill:true});addBuff(a,'atkPct',-20,4,'curse')}}});
        for(const e of W.units)if(!e.dead&&e.team===1&&e.cls&&e.cls[0]==='h'&&dist(e,u)<260)addBuff(e,'atkPct',15,6,'darkpow')}}}
    if(u.cls==='ispirit'&&u.atkAnim>.3&&!u._ifx){u._ifx=1;if(Math.random()<.35&&u.target)spFx('fx_c',1,u.target.x,u.target.y-8,70,.5,{a:.8})}else if(u.atkAnim<=0)u._ifx=0}};
const _killA3=kill;kill=function(u,src){const r=_killA3(u,src);if(u.cls==='ispirit'||u.cls==='ibat')sfx('icecrack');else if(u.cls==='yeti')sfx('yeti');
  else if(u.cls==='sbear'||u.cls==='baekho')sfx('roar');return r};
const _fightA3=fight;fight=function(u,t,dt,m){if(u.atkAnim<=0&&u.cdT<=0&&(u.cls==='t_axe'||u.cls==='h_axe'||u.sheet==='g_gangho')&&Math.random()<.35)setTimeout(()=>sfx('axe'),60);
  if(u.cdT<=0&&(u.cls==='t_shaman')&&Math.random()<.2)sfx('bell');return _fightA3(u,t,dt,m)};

/* ---------- 눈 내림 ---------- */
const _drawSelA3=typeof drawSel==='function'?drawSel:null;
drawSel=function(){if(_drawSelA3)_drawSelA3();if(!W||!W.snowFx||!W.flakes)return;const dt=1/60;
  ctx.save();ctx.fillStyle='rgba(255,255,255,.85)';const wind=W.snowFx>1?60:18;
  for(const f of W.flakes){f.y+=f.v*dt;f.x+=(wind+Math.sin(W.time*1.3+f.p)*14)*dt;if(f.y>W.h){f.y=-5;f.x=Math.random()*W.w}if(f.x>W.w)f.x-=W.w;
    ctx.globalAlpha=.55+.35*Math.sin(f.p+W.time);ctx.fillRect(f.x,f.y,f.s,f.s)}
  ctx.restore()};
