"use strict";
/* =====================================================================
   5막 「옥저의 바다」 — 동해안 옥저 어촌 · 해녀 파랑 · 고래잡이 마루치 · 밀수선장 검은 갈고리 · 바다 무당 물귀 · 거대 문어 먹물왕
   (raid.js 다음에 불러옴: RAID · ACT_BOSS · raidSkills 를 이어 씀)
   ===================================================================== */
(function(){const L={map5:'jpg',m_cliff:'jpg',m_saltvil:'jpg',m_beach:'jpg',m_harbor:'jpg',m_reef:'jpg',m_seacave:'jpg',m_smugship:'jpg',m_seashrine:'jpg',m_inklair:'jpg',
  bg_cliffroad:'jpg',bg_saltvil:'jpg',bg_okjeoport:'jpg',bg_whaleboat:'jpg',bg_reef:'jpg',bg_seacave:'jpg',bg_smugship:'jpg',bg_stormport:'jpg',bg_seashrine:'jpg',
  bg_inklair:'jpg',bg_beachfire:'jpg',bg_pmemory:'jpg',bg_dalmemory:'jpg',
  g_parang:'png',g_maruchi:'png',g_hook:'png',g_mulgwi:'png',g_inkking:'png',t_smug:'png',t_okjeo:'png',t_mon5:'png',fx_e:'jpg',icons_z:'png'};
  for(const k of ['parang','maruchi','gansu','hook','mulgwi','inkking']){L['p_'+k]='jpg';L['pl_'+k]='jpg'}
  for(const k in L){const src=`assets/${k}.${L[k]}`;ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=src}})();

/* ---------- 소리 ---------- */
Object.assign(BGM_FILES,{okjeo:'bgm_okjeo',seabattle:'bgm_seabattle',inkking:'bgm_inkking'});
Object.assign(SFXS,{wave:['wave'],seagull:['seagull'],splash:['splash'],shipcreak:['shipcreak'],whalecall:['whalecall'],conch:['conch'],ink:['ink'],
  tentacle:['tentacle'],rain:['rain'],harpoon:['harpoon'],bubble:['bubble']});
if(typeof SFX_GAIN!=='undefined')Object.assign(SFX_GAIN,{wave:.5,seagull:.45,splash:.5,shipcreak:.55,whalecall:.7,conch:.75,ink:.6,tentacle:.65,rain:.35,harpoon:.6,bubble:.55});

/* ---------- 병종 ---------- */
Object.assign(CLS,{
  p_cut:{name:'해적 칼잡이',hp:180,atk:15,def:4,rng:28,cd:.95,spd:66,kind:'melee'},
  p_spear:{name:'해적 작살꾼',hp:185,atk:15,def:4,rng:42,cd:1.0,spd:62,kind:'melee'},
  p_xbow:{name:'해적 쇠뇌수',hp:140,atk:18,def:3,rng:185,cd:2.0,spd:58,kind:'ranged',proj:'arrow'},
  p_fire:{name:'불항아리 해적',hp:140,atk:13,def:2,rng:125,cd:2.0,spd:62,kind:'ranged',proj:'ball',splash:30},
  p_shield:{name:'방패 해적',hp:260,atk:13,def:9,rng:28,cd:1.1,spd:56,kind:'melee'},
  p_witch:{name:'흑요석 바다 무녀',hp:150,atk:16,def:3,rng:150,cd:1.8,spd:58,kind:'ranged',proj:'orb',splash:28},
  p_oar:{name:'노잡이 장사',hp:330,atk:19,def:6,rng:34,cd:1.3,spd:54,kind:'melee'},
  o_fork:{name:'삼지창 어부',hp:185,atk:14,def:4,rng:40,cd:1.0,spd:64,kind:'melee'},
  o_stone:{name:'돌팔매 아낙',hp:120,atk:12,def:2,rng:160,cd:1.5,spd:64,kind:'ranged',proj:'ball'},
  o_harp:{name:'작살잡이',hp:200,atk:16,def:4,rng:42,cd:1.1,spd:62,kind:'melee'},
  o_net:{name:'그물 어부',hp:150,atk:9,def:3,rng:120,cd:2.2,spd:60,kind:'ranged',proj:'ball'},
  o_bow:{name:'어촌 궁수',hp:120,atk:12,def:2,rng:170,cd:1.45,spd:64,kind:'ranged',proj:'arrow'},
  o_salt:{name:'소금 가래꾼',hp:260,atk:13,def:8,rng:30,cd:1.2,spd:54,kind:'melee'},
  o_bell:{name:'방울 무녀',hp:120,atk:3,def:2,rng:130,cd:2.2,spd:58,kind:'healer',heal:32},
  s_gob:{name:'바다 도깨비',hp:190,atk:15,def:4,rng:40,cd:1.0,spd:64,kind:'melee'},
  s_conch:{name:'소라 물총 도깨비',hp:150,atk:14,def:3,rng:150,cd:1.7,spd:60,kind:'ranged',proj:'ball',splash:22},
  s_crab:{name:'갑옷 게',hp:300,atk:15,def:10,rng:30,cd:1.25,spd:50,kind:'melee'},
  s_jelly:{name:'번개 해파리',hp:130,atk:13,def:2,rng:110,cd:1.6,spd:58,kind:'ranged',proj:'orb',splash:24},
  s_tent:{name:'흑요석 촉수',hp:260,atk:18,def:6,rng:70,cd:1.5,spd:1,kind:'melee'},
  s_eel:{name:'흑요석 곰치',hp:160,atk:16,def:2,rng:26,cd:.8,spd:100,kind:'melee'},
  parang_t:{name:'해녀 파랑',hp:260,atk:17,def:5,rng:36,cd:.9,spd:78,kind:'melee'},
  maruchi_t:{name:'고래잡이 마루치',hp:420,atk:21,def:9,rng:46,cd:1.2,spd:60,kind:'melee'},
  hook:{name:'밀수선장 검은 갈고리',hp:320,atk:22,def:8,rng:44,cd:1.0,spd:68,kind:'melee'},
  mulgwi:{name:'바다 무당 물귀',hp:230,atk:21,def:4,rng:170,cd:1.6,spd:58,kind:'ranged',proj:'orb',splash:34},
  inkking:{name:'거대 문어 먹물왕',hp:600,atk:26,def:11,rng:130,cd:1.4,spd:1,kind:'melee'},
});
ROW.smug={p_cut:0,p_spear:1,p_xbow:2,p_fire:3,p_shield:4,p_witch:5,p_oar:6};
ROW.okjeo={o_fork:0,o_stone:1,o_harp:2,o_net:3,o_bow:4,o_salt:5,o_bell:6};
ROW.mon5={s_gob:0,s_conch:1,s_crab:2,s_jelly:3,s_tent:4,s_eel:5};
Object.assign(UNIT_R,{p_shield:21,p_oar:21,o_salt:20,s_crab:22,s_tent:22,s_eel:18,s_jelly:17});
Object.assign(CLS_INFO,{
  p_cut:{role:'근접',desc:'굽은 칼을 휘두르는 밀수선 해적.'},p_spear:{role:'근접',desc:'긴 작살로 찌르는 해적.'},
  p_xbow:{role:'원거리',desc:'한나라 쇠뇌로 멀리서 쏘는 해적.'},p_fire:{role:'원거리',desc:'불붙은 항아리를 던져 넓게 태워요.'},
  p_shield:{role:'방어',desc:'둥근 나무 방패와 몽둥이를 든 해적.'},p_witch:{role:'원거리',desc:'흑요석 지팡이로 보랏빛 구슬을 쏘는 무녀.'},
  p_oar:{role:'근접',desc:'커다란 노를 휘두르는 힘센 노잡이.'},
  o_fork:{role:'근접',desc:'삼지창으로 고기를 잡던 옥저 어부.'},o_stone:{role:'원거리',desc:'갯돌을 던지는 바닷마을 아낙.'},
  o_harp:{role:'근접',desc:'고래를 잡던 작살로 찔러요.'},o_net:{role:'원거리',desc:'그물을 던져 적의 발을 묶어요.'},
  o_bow:{role:'원거리',desc:'바닷새를 쏘던 어촌 궁수.'},o_salt:{role:'방어',desc:'소금 가래를 든 든든한 일꾼.'},o_bell:{role:'치유',desc:'방울을 흔들어 다친 이를 치료해요.'},
  s_gob:{role:'근접',desc:'뼈 작살을 든 외뿔 바다 도깨비.'},s_conch:{role:'원거리',desc:'커다란 소라로 물줄기를 쏘아요.'},
  s_crab:{role:'방어',desc:'껍데기가 단단한 커다란 게.'},s_jelly:{role:'원거리',desc:'찌릿한 번개 촉수를 가진 해파리 정령. 맞으면 잠시 느려져요.'},
  s_tent:{role:'고정',desc:'땅에서 솟아오른 먹물왕의 촉수. 움직이지 않아요.'},s_eel:{role:'근접',desc:'등에 흑요석이 돋은 곰치. 아주 빨라요.'},
});
const _makeUnitA5=makeUnit;makeUnit=function(o){const u=_makeUnitA5(o);const c=o.cls;
  if(!o.gen&&c){
    if(ROW.smug[c]!==undefined){u.sheet='t_smug';u.row=ROW.smug[c];u.mon=false}
    else if(ROW.okjeo[c]!==undefined){u.sheet='t_okjeo';u.row=ROW.okjeo[c];u.mon=false}
    else if(ROW.mon5[c]!==undefined){u.sheet='t_mon5';u.row=ROW.mon5[c];u.mon=true}}
  return u};

/* ---------- 대화 인물 ---------- */
Object.assign(SPEAK,{parang:['해녀 파랑','p_parang'],maruchi:['고래잡이 마루치','p_maruchi'],gansu:['촌장 간수댁','p_gansu'],
  hook:['밀수선장 검은 갈고리','p_hook'],mulgwi:['바다 무당 물귀','p_mulgwi'],inkking:['거대 문어 먹물왕','p_inkking'],
  diver:['해녀',null],pirate:['해적',null],captive:['붙잡힌 사람',null],dallae:['어린 달래',null],villager:['마을 사람',null]});
['parang','maruchi','gansu','hook','mulgwi','inkking'].forEach(k=>ST_KEYS.add(k));

/* ---------- 시작 위치 (맵 좌표 1728×1152) ---------- */
const SP5=(x,y)=>[[x,y],[x+48,y-20],[x-48,y+20],[x+62,y+27],[x-14,y-48],[x+103,y],[x-82,y-27],[x+27,y+62],[x-55,y+68],[x+116,y+48]];
Object.assign(START,{cliffSW:SP5(380,1000),saltC:SP5(830,700),beachW:SP5(450,600),harborW:SP5(480,680),reefNW:SP5(230,380),
  caveC:SP5(700,650),shipW:SP5(320,260),shrineS:SP5(880,1090),inkW:SP5(300,600)});

/* ---------- 함께 싸우는 장수 ---------- */
const PARANG=(at,units,hp=4)=>({at,captain:{cls:'parang_t',name:'해녀 파랑',key:'parang',hp,atk:1.3,sheet:'g_parang',scale:1.1},units});
const MARUCHI=(at,units,hp=5)=>({at,captain:{cls:'maruchi_t',name:'고래잡이 마루치',key:'maruchi',hp,atk:1.3,sheet:'g_maruchi',scale:1.25},units});

/* ---------- 5막 전투 ---------- */
const M5=[2.0,2.05],M5b=[1.85,1.9];
Object.assign(BATTLES,{
 a5_1:{mul:M5,name:'해안 절벽 길',map:'m_cliff',story:1,node:[520,250],enemyLv:11,count:2,start:'cliffSW',bgm:'seabattle',sea:1,
  objective:'절벽 길에 올라온 바다 도깨비 척후를 모두 물리치세요',win:'allDead',
  groups:[{at:[650,600],aggro:260,units:['s_gob','s_gob','s_conch']},{at:[1050,350],aggro:260,units:['s_eel','s_gob','s_conch']},
          {at:[500,300],aggro:240,units:['s_conch','s_eel','s_eel']},{at:[1050,850],delay:30,units:['s_gob','s_gob','s_eel']},
          {at:[1000,150],delay:55,units:['s_gob','s_conch','s_conch','s_eel']}],
  barks:[{at:'start',who:'hayun',text:'발자국에 물갈퀴가 있어. 사람이 아니야!'},{at:22,who:'sys',text:'절벽 아래에서 누군가 뛰어오른다!',fn:()=>joinAlly(PARANG([520,820],[],3))},
         {at:25,who:'parang',text:'엎드려! …아니, 그냥 같이 싸우자!'}],
  pre:[['sys','요호족의 숲을 떠난 지 엿새. 짠 바람이 불어오고, 발밑 절벽 아래로 푸른 동해가 부서진다.','bg_cliffroad'],
       ['leon','(아버지는 왕검성 축제에 가라 하셨지만… 축제까지는 아직 두 달이 남았어.)','bg_cliffroad'],
       ['yeonhwa','소은 님이 마지막에 하신 말씀… "검은 돌은 동쪽 바다에서 배로 실려 온다."','bg_cliffroad'],
       ['leon','축제 전에 바다부터 들러 보자. 바닷가 사람들이 위험하다고 하셨으니까.','bg_cliffroad'],
       ['yul','바다다! 하랑 촌놈이 처음 보는 바다야! 갈매기 소리 좀 들어 봐!','bg_cliffroad'],
       ['wolha','곰 도련님은 헤엄칠 줄 알아? 곰은 물고기를 잘 잡던데.','bg_cliffroad'],
       ['sera','쓸데없는 소리 말고 앞이나 봐. …저기, 길 위에 뭔가 젖어서 번들거려.','bg_cliffroad'],
       ['sys','바위틈에서 외뿔 달린 푸른 도깨비들이 고개를 내민다. 눈이 보랏빛으로 번뜩인다.','bg_cliffroad'],
       ['sys','바다 도깨비 — 작살 도깨비는 앞에서 찌르고, 소라 도깨비는 멀리서 물줄기를 쏘아요. 곰치는 아주 빨라요.']],
  post:[['sys','마지막 도깨비가 절벽 아래 바다로 굴러떨어졌다. 작살을 든 소녀가 숨을 몰아쉰다.','bg_cliffroad'],
        ['parang','휴우! 육지 사람치고는 제법이네. 난 파랑. 아래 바닷마을에서 물질하는 해녀야.','bg_cliffroad'],
        ['leon','고주원. 하랑 곰 부족이야. 저 도깨비들은 원래 이렇게 뭍으로 올라와?','bg_cliffroad'],
        ['parang','아니. 올봄부터야. 밤마다 바다에서 기어 나와서 소금 가마를 부수고, 사람을 물속으로 끌고 가.','bg_cliffroad'],
        ['hayun','눈빛이 이상했어. 짐승이 홀린 눈이야. 범 부족 전사들도 그랬지.','bg_cliffroad'],
        ['yeonhwa','흑요석이에요. 틀림없어요.','bg_cliffroad'],
        ['parang','흑요…? 바닷가에 굴러다니는 까만 돌 말이야? 그게 밀려오기 시작한 뒤로 다 이상해졌어.','bg_cliffroad'],
        ['parang','오늘 밤도 올 거야. 우리 마을… 좀 도와줄래?','bg_cliffroad'],
        ['@aff',{hayun:1}]]},
 a5_2:{mul:M5,name:'소금 가마 마을',map:'m_saltvil',tint:'dusk',story:1,node:[360,450],enemyLv:11,count:2,start:'saltC',bgm:'seabattle',sea:1,
  objective:'옥저 사람들과 함께 소금 가마 마을을 지키세요',win:'allDead',
  allies:[PARANG([700,560],['o_fork','o_stone']),{at:[960,640],units:['o_fork','o_salt','o_stone','o_bell']}],
  groups:[{at:[830,1080],aggro:400,units:['s_gob','s_gob','s_crab']},{at:[350,560],delay:15,units:['s_eel','s_eel','s_conch']},
          {at:[1300,430],delay:35,units:['s_gob','s_conch','s_crab']},{at:[830,1080],delay:55,units:['s_gob','s_gob','s_jelly','s_conch']},
          {at:[350,560],delay:80,units:['s_crab','s_eel','s_eel','s_jelly']}],
  barks:[{at:3,who:'parang',text:'할매! 문 걸어 잠가요!'},{at:16,who:'yul',text:'왼쪽 울타리를 넘어온다!'},{at:36,who:'seolhwa',text:'오른쪽이다. 가마를 지켜라.'},{at:82,who:'leon',text:'마지막 물결이다! 버텨!'}],
  pre:[['sys','해 질 녘. 둥근 소금 가마 다섯 개가 하얀 김을 뿜는 바닷마을.','bg_saltvil'],
       ['gansu','파랑이 이년! 또 물질 나갔다 이제 오냐! …그리고 그 뒤에 줄줄이 달고 온 것들은 뭐여?','bg_saltvil'],
       ['parang','할매, 이 사람들이 절벽에서 도깨비들 다 쫓아 줬어요!','bg_saltvil'],
       ['gansu','흥. 뭍사람은 소금만 사 가고 사람은 안 돕는 법이여. 그 칼 든 손이 우리 편인지는 오늘 밤 보면 알겄지.','bg_saltvil'],
       ['danhwa','말보다 칼로 보이는 게 빠르겠군.','bg_saltvil'],
       ['sys','해가 떨어지자, 파도 소리 사이로 철벅이는 발소리가 사방에서 다가온다.','bg_saltvil'],
       ['sys','마을 방어 — 옥저 어부와 방울 무녀가 함께 싸워요. 도깨비들은 바닷가 울타리를 넘어 여러 방향에서 와요.']],
  post:[['sys','동이 틀 무렵, 마지막 갑옷 게가 소금 더미에 처박혀 버둥거린다.','bg_saltvil'],
        ['gansu','…허허. 칼 든 손이 우리 편이었구먼.','bg_saltvil'],
        ['gansu','늙은이가 말이 거칠었제. 이거 받아. 우리 마을 간수로 구운 소금 주머니여. 상처에 문지르면 금방 낫는다.','bg_saltvil'],
        ['leon','감사합니다, 할머니. 도깨비들이 이렇게 날뛰기 시작한 게 언제부터죠?','bg_saltvil'],
        ['gansu','올봄. 검은 돛을 단 큰 배가 앞바다에 나타난 뒤부터여. 밤에만 왔다 새벽이면 사라져.','bg_saltvil'],
        ['gansu','그 배가 다녀간 날이면 바닷가에 까만 돌이 한 무더기씩 밀려와 있어.','bg_saltvil'],
        ['wolha','배로 돌을 나른다… 소은 님 말씀 그대로네.','bg_saltvil'],
        ['parang','할매! 저기 봐요, 모래밭! 도깨비들이 떼로 올라오고 있어요!','bg_saltvil'],
        ['@aff',{danhwa:1,parang:1}]]},
 a5_3:{mul:M5,name:'바다 도깨비 상륙',map:'m_beach',story:1,node:[470,740],enemyLv:12,count:2,start:'beachW',bgm:'boss',sea:1,
  objective:'모래밭에 상륙한 도깨비 우두머리 「우걱」을 쓰러뜨리세요',win:'boss',
  allies:[PARANG([520,700],['o_fork','o_stone'])],
  groups:[{at:[1150,550],aggro:420,captain:{cls:'s_gob',name:'큰 바다 도깨비 우걱',hp:6,atk:1.3,scale:1.8,mh:'sweep'},units:['s_gob','s_conch','s_conch']},
          {at:[1150,250],aggro:260,units:['s_gob','s_gob','s_eel']},{at:[1080,1000],aggro:260,units:['s_crab','s_eel','s_conch']},
          {at:[1150,250],delay:30,units:['s_jelly','s_jelly','s_gob']},{at:[1080,1000],delay:60,units:['s_gob','s_gob','s_crab','s_eel']}],
  barks:[{at:'start',who:'boss',text:'우걱! 우걱! 뭍을 다 삼킨다!'},{at:'boss66',who:'parang',text:'뿔이야! 저 뿔에 까만 돌이 박혀 있어!'},{at:'boss33',who:'boss',text:'우거어억!!'}],
  pre:[['sys','아침 썰물. 넓게 드러난 모래밭 위로 푸른 도깨비들이 줄지어 기어오른다.','bg_okjeoport'],
       ['parang','저 커다란 놈이 우두머리야. 마을 사람들은 "우걱"이라고 불러. 사람을 한입에…','bg_okjeoport'],
       ['sera','한입에 뭐? 끝까지 말하지 마.','bg_okjeoport'],
       ['seolhwa','모래는 발이 빠진다. 웅덩이 근처에서는 서두르지 마라.','bg_okjeoport'],
       ['leon','우두머리만 쓰러뜨리면 나머지는 흩어질 거야. 길을 열어!','bg_okjeoport'],
       ['sys','중간 보스 — 우걱은 작살로 땅을 내려쳐 물결을 일으켜요. 주변에 몰려 있지 마세요.']],
  post:[['sys','우걱이 모래밭에 쓰러지자, 뿔에 박혀 있던 까만 돌이 빠져 데굴데굴 굴렀다.','bg_okjeoport'],
        ['yeonhwa','(돌을 주워 들며) 흑요석이에요. 누군가 일부러 박아 넣었어요. 짐승을 부리려고요.','bg_okjeoport'],
        ['danhwa','흑요석으로 짐승을 부리는 자… 3막의 흑무당, 4막의 사월. 이번에도 같은 무리인가.','bg_okjeoport'],
        ['sys','멀리 수평선에서 뿔고동 소리가 길게 울린다. 파랑의 얼굴이 환해졌다.','bg_okjeoport'],
        ['parang','고래잡이 배다! 마루치 아저씨가 돌아오는 날이야! 포구로 가자!','bg_okjeoport']]},
 a5_4:{mul:M5,name:'고래잡이 배 지키기',map:'m_harbor',story:1,node:[640,610],enemyLv:12,count:2,start:'harborW',bgm:'seabattle',sea:1,
  objective:'고래잡이 마루치와 함께 포구를 덮친 바다 괴물을 모두 물리치세요',win:'allDead',
  allies:[MARUCHI([800,620],['o_harp','o_harp','o_net','o_bow']),PARANG([620,800],[])],
  groups:[{at:[1150,620],aggro:300,units:['s_gob','s_gob','s_conch']},{at:[950,1050],aggro:280,units:['s_crab','s_eel','s_eel']},
          {at:[850,260],aggro:260,units:['s_conch','s_conch','s_gob']},{at:[1450,640],delay:25,units:['s_gob','s_gob','s_jelly']},
          {at:[1150,300],delay:50,units:['s_eel','s_eel','s_crab','s_conch']},{at:[950,1050],delay:75,units:['s_gob','s_crab','s_jelly','s_jelly']}],
  barks:[{at:2,who:'maruchi',text:'하하하! 손님이 많구나! 이 마루치 작살 맛 좀 봐라!'},{at:27,who:'parang',text:'부두 끝에서 또 올라와요!'},{at:52,who:'hayun',text:'고래 고기 냄새에 다 몰려오나 봐!'}],
  pre:[['sys','고래 뼈로 세운 큰 문 아래, 고래잡이 배 세 척이 커다란 고래를 끌고 포구로 들어온다.','bg_whaleboat'],
       ['maruchi','어이, 파랑아! 그 뒤에 줄줄이 선 건 누구냐? 신랑감이라도 데려왔냐?','bg_whaleboat'],
       ['parang','아저씨!! 그런 거 아니거든요!','bg_whaleboat'],
       ['wolha','어머, 곰 도련님 인기 많네.','bg_whaleboat'],
       ['sera','…그 입 좀 다물어.','bg_whaleboat'],
       ['sys','그때, 고래 피 냄새를 맡은 바다 괴물들이 부두 아래에서 한꺼번에 솟구쳤다.','bg_okjeoport'],
       ['maruchi','하하! 잘됐군. 뭍사람 솜씨 좀 보자! 배 근처로는 한 놈도 못 오게 막아라!','bg_okjeoport'],
       ['sys','마루치는 8초마다 큰 작살을 던져 멀리 있는 적을 꿰뚫어요.']],
  post:[['maruchi','하하하! 내 평생 이렇게 시원한 싸움은 처음이다! 곰 부족 젊은이, 이름이 뭐냐?','bg_okjeoport'],
        ['leon','고주원입니다. 앞바다에 검은 돛 배가 나타난다고 들었어요.','bg_okjeoport'],
        ['maruchi','…봤지. 그놈들, 바다 도깨비한테 먹이를 던져 주더라. 까만 돌을 섞어서.','bg_okjeoport'],
        ['maruchi','쫓아가 보려 했더니 배가 우리 고래잡이배보다 두 배는 빨라. 한나라 배야.','bg_okjeoport'],
        ['sys','그때, 해녀 하나가 숨을 헐떡이며 달려왔다.','bg_okjeoport'],
        ['diver','파랑아! 갯바위에서 물질하던 언니들이… 해파리 떼한테 갇혔어!','bg_okjeoport'],
        ['parang','…! 지금 바로 갈게!','bg_okjeoport'],
        ['maruchi','이거 가져가라, 젊은이. 내 고래 작살이다. 고래 셋을 잡은 놈이지.','bg_okjeoport'],
        ['@aff',{hayun:1,danhwa:1}]]},
 a5_5:{mul:M5,name:'물질하는 해녀들 구출',map:'m_reef',story:1,node:[800,770],enemyLv:12,count:2,start:'reefNW',bgm:'tense',sea:1,
  objective:'파랑과 해녀들을 갯바위 건너편(오른쪽 아래)까지 지켜 주세요',win:'escort',
  escort:{name:'파랑과 해녀들',hp:1700,sheet:'g_parang',path:[[204,300],[300,372],[468,372],[636,372],[804,372],[972,372],[1140,372],[1284,396],[1380,468],[1428,588],[1428,756],[1428,924],[1500,1040]]},
  groups:[{at:[700,800],aggro:240,units:['s_jelly','s_jelly','s_eel']},{at:[1100,300],aggro:240,units:['s_gob','s_conch','s_eel']},
          {at:[450,650],delay:20,units:['s_eel','s_eel','s_jelly']},{at:[1300,1100],delay:40,units:['s_crab','s_gob','s_gob']},
          {at:[1100,300],delay:60,units:['s_jelly','s_eel','s_eel']}],
  barks:[{at:'start',who:'sys',text:'파랑을 따라 갯바위를 건너세요!'},{at:10,who:'parang',text:'얕은 물에선 발이 느려져! 바위 위로 다녀!'},{at:41,who:'maruchi',text:'(멀리서) 오른쪽 아래 바위로 데려와라! 배를 대 놨다!'}],
  pre:[['sys','검은 현무암 갯바위. 맑은 물웅덩이마다 푸른 해파리가 번개를 튀기며 떠 있다.','bg_reef'],
       ['diver','파랑아! 여기야! 해파리 때문에 물에 못 들어가!','bg_reef'],
       ['parang','언니들, 내가 길 낼게! 내 뒤에 바짝 붙어!','bg_reef'],
       ['yul','파랑이 앞장서고, 우리가 둘레를 막자. 해파리 촉수 조심해!','bg_reef'],
       ['sys','호위 전투 — 파랑과 해녀들이 쓰러지면 실패예요. 해파리에 맞으면 잠시 느려져요.']],
  post:[['sys','해녀들이 무사히 배에 올랐다. 파랑은 갯바위 끝에 오래 서서 먼바다를 바라보았다.','bg_reef'],
        ['diver','동굴… 남쪽 갯바위 동굴에 까만 돌이 산더미처럼 쌓여 있었어. 밀물 때면 작은 배가 드나들고.','bg_reef'],
        ['sys','그날 밤, 모래밭 모닥불.','bg_beachfire'],
        ['sera','파랑, 아까 왜 그렇게 바다만 봤어?','bg_beachfire'],
        ['parang','…우리 엄마도 해녀였어. 이 마을에서 숨이 제일 길었지.','bg_beachfire'],
        ['@flash',1],
        ['sys','두 해 전 새벽. 검은 돛이 처음 수평선에 나타났던 날.','bg_pmemory'],
        ['sys','엄마는 물질을 나갔고, 저녁이 되어도 돌아오지 않았다. 갯바위 위에는 빈 망사리와 테왁만 떠밀려 왔다.','bg_pmemory'],
        ['@flash',0],
        ['parang','다들 바다가 데려갔대. 근데… 난 아직 믿기지 않아.','bg_beachfire'],
        ['sera','…기다리는 거, 힘들지. 나도 잘 알아.','bg_beachfire'],
        ['leon','(세라가… 누굴 기다린다는 거지?)','bg_beachfire'],
        ['yul','(피리를 꺼내며) 파랑, 노래 하나 불러 줄게. 바닷바람에 어울리는 걸로.','bg_beachfire'],
        ['@aff',{sera:1,yul:1}]]},
 a5_6:{mul:M5,name:'갯바위 동굴',map:'m_seacave',story:1,node:[760,950],enemyLv:12,count:2,start:'caveC',bgm:'cave',tide:1,
  objective:'흑요석 상자를 지키는 큰 게 「바위집게」를 쓰러뜨리세요',win:'boss',
  allies:[PARANG([640,700],[])],
  groups:[{at:[1000,480],aggro:400,captain:{cls:'s_crab',name:'바위집게',hp:5,atk:1.3,scale:2.0},units:['s_crab','s_eel']},
          {at:[450,600],aggro:240,units:['s_eel','s_eel','s_jelly']},{at:[1250,560],aggro:240,units:['s_crab','s_gob','s_conch']},
          {at:[850,1000],delay:30,units:['s_jelly','s_jelly','s_eel']},{at:[900,380],delay:60,units:['s_gob','s_gob','s_crab','s_conch']}],
  barks:[{at:'start',who:'parang',text:'밀물 시간이야! 물길에 서 있으면 휩쓸려!'},{at:'boss66',who:'danhwa',text:'껍데기를 닫았다. 열릴 때를 노려라!'},{at:'boss33',who:'leon',text:'조금만 더! 집게를 피해!'}],
  pre:[['sys','남쪽 갯바위 동굴. 바닷물이 드나드는 물길을 따라 보랏빛 수정이 돋아 있다.','bg_seacave'],
       ['sys','안쪽 깊은 곳, 나무 상자들이 쌓여 있다. 그 앞을 집채만 한 게 한 마리가 지키고 있다.','bg_seacave'],
       ['parang','"바위집게"야. 어릴 때 엄마가 이 동굴엔 절대 들어가지 말랬어.','bg_seacave'],
       ['hayun','저 상자… 한나라 글자가 찍혀 있어.','bg_seacave'],
       ['sys','중간 보스 — 밀물이 차오르면 물길(푸르게 빛나는 곳)에 선 유닛이 피해를 입고 느려져요. 바위집게는 껍데기를 닫으면 단단해져요.']],
  post:[['sys','바위집게가 뒤집혀 쓰러졌다. 단화가 상자 하나를 극으로 내리쳐 부쉈다.','bg_seacave'],
        ['sys','쏟아진 것은 흑요석 덩어리. 상자 옆면에는 붉은 깃발 문양과 글자가 찍혀 있다.','bg_seacave'],
        ['yeonhwa','"왕지 상단 — 아사달 행"… 왕검성으로 보내는 거예요.','bg_seacave'],
        ['leon','왕지… 여우 구슬을 사 가던 그 상인이 여기서도.','bg_seacave'],
        ['wolha','그 남자, 여우 구슬에 흑요석에… 하는 장사가 전부 사람 목숨 값이네.','bg_seacave'],
        ['parang','검은 돛 배가 오늘 밤 이 상자들을 실으러 올 거야. 밀물이 제일 높은 날이거든.','bg_seacave'],
        ['leon','그럼 우리가 먼저 그 배에 올라탄다.','bg_seacave']]},
 a5_7:{mul:M5,name:'흑요석을 실은 밀수선',map:'m_smugship',tint:'night',story:1,node:[1030,780],enemyLv:13,count:2,start:'shipW',bgm:'boss',
  objective:'밀수선장 검은 갈고리를 쓰러뜨리세요',win:'boss',
  allies:[MARUCHI([450,420],['o_harp','o_harp'])],
  groups:[{at:[1450,850],aggro:450,captain:{cls:'hook',name:'밀수선장 검은 갈고리',hp:6,atk:1.3,sheet:'g_hook',pt:'p_hook',scale:1.3,mh:'sweep'},units:['p_shield','p_xbow','p_fire']},
          {at:[1000,520],aggro:260,units:['p_cut','p_cut','p_spear']},{at:[700,800],aggro:260,units:['p_xbow','p_xbow','p_witch']},
          {at:[1180,520],aggro:260,units:['p_oar','p_cut','p_spear']},{at:[1600,780],delay:35,units:['p_oar','p_shield','p_cut','p_cut']},
          {at:[700,800],delay:60,units:['p_spear','p_spear','p_fire','p_witch']}],
  barks:[{at:'start',who:'boss',text:'곰 냄새 나는 손님이군. 물건 값은 치르고 가라!'},{at:40,who:'sera',text:'…방금, 배 밑에서 사람 우는 소리 들렸어.'},
         {at:'boss66',who:'boss',text:'갈고리에 걸리면 바다 밑까지 끌려간다!'},{at:'boss33',who:'maruchi',text:'저놈 갈고리 사슬을 끊어라!'}],
  pre:[['sys','밀물이 가장 높은 밤. 마루치의 고래잡이배가 소리 없이 검은 돛 배 옆구리에 붙었다.','bg_smugship'],
       ['maruchi','갑판 위로 올라가면 뒤는 없다. 다들 각오됐지?','bg_smugship'],
       ['sys','갑판 위. 보랏빛 흑요석이 가득 든 궤짝 사이로, 오른손에 쇠갈고리를 단 사내가 걸어 나온다.','bg_smugship'],
       ['hook','이야, 귀한 손님들이 직접 배에 올라 주셨네. 내가 검은 갈고리다. 이 바다에서 물건 나르는 일을 하지.','bg_smugship'],
       ['leon','물건? 흑요석 말이야? 그걸로 바다 도깨비를 미치게 만들었잖아!','bg_smugship'],
       ['hook','도깨비가 미치든 마을이 망하든, 난 운임만 받으면 그만이야. 왕지 나리는 값을 후하게 치르거든.','bg_smugship'],
       ['sys','보스 전투 — 검은 갈고리는 쇠사슬 갈고리를 던져 멀리 있는 아군을 끌어당겨요. 뒷줄 아군도 방심하지 마세요.']],
  post:[['sys','검은 갈고리가 갑판에 무릎을 꿇었다. 그때, 배 밑칸에서 쇠사슬 끌리는 소리와 흐느끼는 소리가 새어 나왔다.','bg_smugship'],
        ['sys','밑칸 문을 열자, 어둠 속에 쇠사슬에 묶인 사람들이 웅크리고 있다. 어부, 해녀… 열 살 남짓한 아이들까지.','bg_smugship'],
        ['captive','살려 주세요… 한나라 땅에 팔려 간다고…','bg_smugship'],
        ['leon','……','bg_smugship'],
        ['@flash',1],
        ['sys','열 살의 봄. 하랑 마을 어귀, 들꽃이 핀 바위 위.','bg_dalmemory'],
        ['dallae','주원아, 이거 반으로 쪼개자! 커서 다시 만나면 맞춰 보는 거야. 약속!','bg_dalmemory'],
        ['sys','아버지에게 받은 첫 청동 단검. 바위에 부딪쳐 반으로 쪼갠 그날 — 손잡이 쪽은 달래가, 칼끝 쪽은 주원이 가졌다.','bg_dalmemory'],
        ['sys','그해 가을, 한나라 노예 사냥꾼들이 마을을 덮쳤다. 끌려가던 달래의 울음소리를 끝으로, 그 아이는 돌아오지 않았다.','bg_dalmemory'],
        ['@flash',0],
        ['sera','(…주원 손이 떨리고 있어.)','bg_smugship'],
        ['yeonhwa','주원 님? 괜찮으세요?','bg_smugship'],
        ['leon','…괜찮아. 다 풀어 줘. 한 사람도 남기지 말고.','bg_smugship'],
        ['sera','(…그날, 나는….)','bg_smugship'],
        ['hook','크큭… 착한 척은. 이 바다에서 나는 작은 손일 뿐이야. 물귀 무당이 바다 밑 사당에서 "그분"을 깨우고 있다고.','bg_smugship'],
        ['hook','그리고 내일 밤엔 폭풍이 온다. 내 부하들이 포구를 쓸어버릴 거다.','bg_smugship'],
        ['@choice','a5_7c','검은 갈고리를 어떻게 할까?',[['포로들부터 챙긴다 — 갈고리는 묶어서 갑판에 둔다',{aff:{sera:1,yul:1}}],['갈고리를 끌고 간다 — 옥저 사람들에게 심판받게 한다',{aff:{danhwa:1,hayun:1}}]]],
        ['@if','a5_7c=0',[['sys','포로들을 고래잡이배로 옮기는 사이, 갈고리는 사슬을 풀고 어둠 속 바다로 뛰어들었다.']],[['gansu','(포구에서) 우리 아이들을 팔아먹으려던 놈이구먼. 바다의 법대로 하겄다.']]],
        ['@aff',{sera:1}]]},
 a5_8:{mul:M5b,name:'폭풍 속 포구 방어',map:'m_harbor',tint:'night',story:1,node:[560,560],enemyLv:13,count:2,start:'harborW',bgm:'boss',storm:1,
  objective:'폭풍 속에 몰려온 해적 잔당과 바다 괴물을 모두 물리치세요',win:'allDead',
  allies:[MARUCHI([800,620],['o_harp','o_net','o_bow','o_bell']),PARANG([600,820],['o_fork','o_stone','o_salt'])],
  groups:[{at:[1150,620],aggro:350,units:['p_cut','p_cut','p_xbow','p_fire']},{at:[950,1050],aggro:320,units:['s_gob','s_gob','s_crab']},
          {at:[1450,640],delay:20,units:['p_oar','p_spear','p_witch']},{at:[850,260],delay:40,units:['s_jelly','s_jelly','s_conch','s_eel']},
          {at:[1150,300],delay:60,units:['p_shield','p_shield','p_xbow','p_fire']},{at:[950,1050],delay:85,units:['s_crab','s_gob','s_gob','s_eel','s_eel']},
          {at:[1150,620],delay:105,units:['p_oar','p_oar','p_witch','p_cut']}],
  barks:[{at:3,who:'maruchi',text:'배 묶은 밧줄을 끊게 두지 마라!'},{at:20,who:'sys',text:'번개가 친다! 빛나는 곳에서 비키세요!'},{at:42,who:'parang',text:'괴물들까지 같이 와!'},
         {at:86,who:'wolha',text:'이 비에 여우불이 꺼지겠어…!'},{at:106,who:'leon',text:'마지막이다! 포구를 지켜!'}],
  pre:[['sys','이튿날 밤. 하늘이 찢어질 듯 번개가 치고, 집채만 한 파도가 부두를 덮친다.','bg_stormport'],
       ['maruchi','갈고리 놈 말이 맞았군. 폭풍을 틈타 해적 잔당이 배를 몰고 온다!','bg_stormport'],
       ['gansu','아이들이랑 늙은이들은 소금 가마 뒤로 숨어라! 남은 사람은 다 작살 들어!','bg_stormport'],
       ['parang','바다 괴물들도 같이 오고 있어. 흑요석 냄새를 따라온 거야.','bg_stormport'],
       ['seolhwa','폭풍 속에서는 눈보다 귀를 믿어라. 서로 이름을 불러.','bg_stormport'],
       ['sys','폭풍 전투 — 번개가 땅을 내리쳐요. 바닥이 빛나면 바로 비키세요. 번개는 적에게도 떨어져요.']],
  post:[['sys','새벽. 폭풍이 지나가고, 부서진 해적선 조각들이 포구에 둥둥 떠 있다.','bg_okjeoport'],
        ['maruchi','하하하하! 고래잡이배는 한 척도 안 잃었다! 오늘은 고래 고기로 잔치다!','bg_okjeoport'],
        ['gansu','…다들 고맙구먼. 곰 부족 젊은이들이 아니었으면 이 마을은 지금쯤 바닷속이여.','bg_okjeoport'],
        ['gansu','물귀… 그 무당 얘기를 들었제. 바다 밑 사당은 한 달에 한 번, 물이 가장 많이 빠지는 새벽에만 길이 열린다.','bg_okjeoport'],
        ['parang','그게 바로 내일 새벽이야.','bg_okjeoport'],
        ['maruchi','젊은이, 이거 받아라. 고래 수염으로 깎은 피리다. 바다 위에선 이 소리가 제일 멀리 간다.','bg_okjeoport'],
        ['yul','와… 고래 수염 피리! 소리가 바다처럼 깊어!','bg_okjeoport'],
        ['@aff',{yul:1,seolhwa:1}]]},
 a5_9:{mul:M5,name:'바다 밑 사당',map:'m_seashrine',story:1,node:[1220,860],enemyLv:13,count:2,start:'shrineS',bgm:'boss',
  objective:'흑요석 사교의 바다 무당 물귀를 쓰러뜨리세요',win:'boss',
  allies:[PARANG([780,1000],[])],
  groups:[{at:[860,650],aggro:480,captain:{cls:'mulgwi',name:'바다 무당 물귀',hp:7,atk:1.25,sheet:'g_mulgwi',pt:'p_mulgwi',scale:1.3},units:['p_witch','s_jelly','s_jelly']},
          {at:[400,800],aggro:260,units:['s_eel','s_gob','s_conch']},{at:[1350,800],aggro:260,units:['s_crab','s_gob','s_conch']},
          {at:[300,1100],delay:40,units:['s_jelly','s_eel','s_eel']},{at:[1450,1100],delay:70,units:['p_witch','s_gob','s_gob','s_crab']}],
  barks:[{at:'start',who:'boss',text:'바다가 부른다… 들리지 않느냐?'},{at:'boss66',who:'boss',text:'오라, 바다의 아이들아!',fn:()=>mulgwiCall()},
         {at:'boss33',who:'parang',text:'우리 엄마 이름… 어떻게 알아?! 대답해!',fn:()=>mulgwiCall()}],
  pre:[['sys','물이 가장 많이 빠진 새벽. 바닷속에 잠겨 있던 돌계단이 드러나고, 그 끝에 산호로 뒤덮인 사당이 있다.','bg_seashrine'],
       ['sys','사당 한가운데, 거대한 보랏빛 흑요석 수정이 숨을 쉬듯 빛난다. 그 앞에서 산호 가면을 쓴 여인이 지팡이를 들어 올린다.','bg_seashrine'],
       ['mulgwi','왔구나… 뭍의 아이들. 그리고 너, 파랑.','bg_seashrine'],
       ['parang','…내 이름을 어떻게 알아?','bg_seashrine'],
       ['mulgwi','네 어미도 그렇게 물었지. 두 해 전 바로 여기서, 내 의식을 막겠다고 달려들던 날.','bg_seashrine'],
       ['parang','…!!','bg_seashrine'],
       ['mulgwi','야화 님께서 약속하셨다. 먹물왕이 깨어나면, 바다가 삼킨 이들을 모두 돌려주신다고. 나는… 내 아이를 돌려받을 거야.','bg_seashrine'],
       ['yeonhwa','거짓말이에요! 흑요석은 아무것도 돌려주지 않아요. 빼앗기만 해요!','bg_seashrine'],
       ['sys','보스 전투 — 물귀는 소용돌이를 불러 아군을 느리게 하고, 체력이 줄면 해파리를 불러내요.']],
  post:[['sys','물귀가 쓰러지자, 산호 가면이 반으로 갈라져 떨어졌다. 그 아래는 지치고 늙은 해녀의 얼굴이었다.','bg_seashrine'],
        ['mulgwi','…나도… 해녀였어. 폭풍에 아이를 잃고… 바다를 원망했지.','bg_seashrine'],
        ['parang','우리 엄마는… 엄마는 어떻게 됐어?','bg_seashrine'],
        ['mulgwi','네 어미는… 끝까지 수정을 깨려 했다. 그리고 먹물에 휩쓸려 갔지. 미안하구나… 정말로.','bg_seashrine'],
        ['parang','…(입술을 깨문다)','bg_seashrine'],
        ['sys','갑자기 사당 전체가 흔들린다. 수정의 빛이 꺼지고, 바다 저편에서 무언가 거대한 것이 숨을 들이쉰다.','bg_seashrine'],
        ['mulgwi','늦었어… 먹물왕은 이미 깨어났다. 이걸… 가져가. 야화 님의 바닷길이다. 아사달로 가는 배는… 따로 있어.','bg_seashrine'],
        ['sys','물귀는 젖은 비단 지도를 주원의 손에 쥐여 주고 눈을 감았다.','bg_seashrine'],
        ['maruchi','(밖에서) 다들 나와라! 만이… 바다가 새까매지고 있다!!','bg_seashrine'],
        ['@aff',{yeonhwa:1,parang:1}]]},
 a5_10:{mul:[1.55,1.6],name:'거대 문어 먹물왕',map:'m_inklair',tint:'dusk',story:1,node:[1560,950],enemyLv:13,count:2,start:'inkW',bgm:'inkking',sea:1,
  objective:'만을 집어삼키려는 거대 문어 먹물왕을 쓰러뜨리세요',win:'boss',
  allies:[PARANG([420,480],['o_harp','o_bell']),MARUCHI([420,760],['o_harp','o_net','o_bow'])],
  groups:[{at:[1000,700],aggro:520,captain:{cls:'inkking',name:'거대 문어 먹물왕',hp:3.0,atk:1.05,sheet:'g_inkking',pt:'p_inkking',scale:2.2},units:['s_tent','s_eel','s_eel']},
          {at:[700,350],aggro:260,units:['s_gob','s_conch','s_eel']},{at:[500,900],aggro:260,units:['s_crab','s_jelly','s_gob']},
          {at:[850,300],delay:40,units:['s_eel','s_eel','s_jelly','s_jelly']},{at:[900,1000],delay:85,units:['s_gob','s_gob','s_crab','s_conch']}],
  barks:[{at:'start',who:'maruchi',text:'고래잡이 평생에 이런 놈은 처음이다!'},{at:'boss66',who:'parang',text:'촉수가 땅에서 솟아! 발밑을 봐!'},
         {at:'boss33',who:'leon',text:'먹물에 눈이 가려도 멈추지 마!'},{at:'boss15',who:'parang',text:'엄마… 보고 있어? 이번엔 내가 지킬게!'}],
  pre:[['sys','난파선 조각이 널린 만. 바닷물이 먹물처럼 검게 물들고, 하늘엔 보랏빛 번개가 갈라진다.','bg_inklair'],
       ['sys','물결이 솟구치더니, 가시 돋친 거대한 촉수 여덟 개가 하늘을 향해 펼쳐진다. 그 한가운데, 노란 외눈이 떠올랐다.','bg_inklair'],
       ['inkking','……쿠우우우우……','bg_inklair'],
       ['wolha','저게 문어라고? 산 하나가 바다에서 일어난 거잖아.','bg_inklair'],
       ['maruchi','움직이지는 못한다! 저놈은 만에 박혀 있어. 대신 촉수를 조심해라!','bg_inklair'],
       ['parang','내가 앞장설게. …이 바다는 우리 엄마의 바다야.','bg_inklair'],
       ['leon','모두, 흩어져서 싸워! 한데 몰리면 촉수에 한꺼번에 당한다!','bg_inklair'],
       ['sys','막 보스 — 체력 3줄. 먹물왕은 움직이지 않지만, 가까우면 촉수로 내리치고 멀면 먹물을 뿜어 눈을 가려요. 땅에서 촉수가 솟아오르니 먼저 베어 내세요.']],
  post:[['@aff',{parang:2}],
        ['sys','파랑의 작살이 노란 외눈에 꽂히자, 먹물왕이 길게 울부짖으며 바닷속으로 가라앉았다.','bg_inklair'],
        ['sys','검은 먹물이 천천히 걷히고, 만에 다시 푸른 물빛이 돌아온다. 수평선 위로 해가 떠오른다.','bg_okjeoport'],
        ['parang','…엄마. 바다가 다시 파래졌어.','bg_okjeoport'],
        ['gansu','파랑아… 니 어미가 봤으면 바다가 떠나가라 웃었을 게다.','bg_okjeoport'],
        ['maruchi','하하… 하하하! 오늘은 울어도 된다, 꼬맹이. 고래잡이도 오늘은 운다!','bg_okjeoport'],
        ['sys','파랑은 먹물왕이 남긴 커다란 흑진주를 주원에게 내밀었다.','bg_okjeoport'],
        ['parang','이건 너희가 가져가. 바다의 눈물이래. …그리고 이 비늘 갑옷은 마을 사람들이 밤새 엮은 거야.','bg_okjeoport'],
        ['leon','파랑, 같이 가지 않을래?','bg_okjeoport'],
        ['parang','아니. 바다는 내가 지킬게. 그 대신 언제든 부르면, 고래 타고 갈게!','bg_okjeoport'],
        ['sys','그날 밤, 연화가 물귀의 비단 지도를 모닥불 앞에 펼쳤다.','bg_beachfire'],
        ['yeonhwa','바닷길이 그려져 있어요. 흑요석을 실은 배들이… 모두 대동강을 거슬러 아사달, 왕검성으로 가요.','bg_beachfire'],
        ['danhwa','왕검성. 축제가 열리는 곳이군.','bg_beachfire'],
        ['wolha','흑요석이 왕의 도성으로 모인다… 냄새가 아주 고약하네.','bg_beachfire'],
        ['leon','어차피 가야 할 길이었어. 아사달로 가자.','bg_beachfire'],
        ['sera','(…주원, 밀수선에서 그 아이들을 봤을 때부터 계속 단검을 쥐고 있어.)','bg_beachfire'],
        ['sys','5막 「옥저의 바다」 완료!\n바다의 눈물 진주(전설)와 흑진주 비늘 갑옷을 얻었어요.\n다음 이야기 6막 「아사달 가는 길」은 제작 중이에요. (지도 위 [막 선택])','bg_okjeoport']]},
 /* 5막 보조 전투 */
 s_a5_crab:{mul:M5,name:'갯벌 게 잡이',map:'m_beach',side:1,unlock:'a5_4',node:[340,860],enemyLv:12,count:2,start:'beachW',bgm:'seabattle',sea:1,
  objective:'모래밭을 뒤덮은 갑옷 게와 곰치를 잡으세요',win:'allDead',
  allies:[PARANG([520,700],[],3)],
  groups:[{at:[1150,550],aggro:260,units:['s_crab','s_crab','s_eel']},{at:[1150,250],aggro:260,units:['s_crab','s_eel','s_eel']},{at:[1080,1000],delay:30,units:['s_crab','s_crab','s_jelly']}],
  pre:[['parang','썰물 때 게가 엄청 올라왔어! 잡는 만큼 오늘 저녁 반찬이야!']],post:[['parang','대풍년이다! 이거, 고동 하나 더 줄게. 불면 다들 힘이 날 거야.']]},
 s_a5_pirate:{mul:M5,name:'해적 잔당 소탕',map:'m_smugship',tint:'night',side:1,unlock:'a5_8',node:[1120,640],enemyLv:13,count:2,start:'shipW',bgm:'battle',
  objective:'남은 해적선의 잔당을 소탕하세요',win:'allDead',
  allies:[MARUCHI([450,420],['o_harp'],4)],
  groups:[{at:[1000,520],aggro:260,units:['p_cut','p_spear','p_xbow']},{at:[700,800],aggro:260,units:['p_fire','p_witch','p_cut']},{at:[1600,780],delay:30,units:['p_oar','p_shield','p_xbow']}],
  pre:[['maruchi','검은 돛 배가 한 척 더 앞바다를 맴돈다. 같이 가자, 젊은이!']],post:[['maruchi','하하! 이제 이 바다에 해적은 씨가 말랐다!']]},
});
for(const id in BATTLES)BATTLES[id].id=id;

/* 4막 끝 안내 문구 고치기 */
(function(){const p=BATTLES.a4_10&&BATTLES.a4_10.post;if(p){const l=p[p.length-1];if(l&&/5막/.test(l[1]))l[1]='4막 「구미호의 숲」 완료!\n월하가 동료가 되었어요. 아홉 꼬리 장포와 여우 구슬 목걸이를 얻었어요.\n다음은 5막 「옥저의 바다」 — 소은의 마지막 말을 따라 동쪽 바다로! (지도 위 [막 선택])'}})();

/* ---------- 5막 장(章) ---------- */
CHAPTERS.splice(4,0,{no:5,name:'옥저의 바다',map:'map5',hub:[140,420],
  story:['a5_1','a5_2','a5_3','a5_4','a5_5','a5_6','a5_7','a5_8','a5_9','a5_10'],side:['s_a5_crab','s_a5_pirate']});
if(typeof ACT_BOSS!=='undefined')ACT_BOSS.add('a5_10');
if(typeof RAID!=='undefined')RAID.a5_10={stationary:true,scale:2.4,r:72,rng:130,atk:.5};

/* ---------- 5막 유니크·전설 (icons_z 4x2) ---------- */
(function(){const X=[['x5_spear','weapon','spear','마루치의 고래 작살',{atkPct:9,execute:8,crit:6},'고래 셋을 잡았다는 마루치의 큰 작살. 한 번 꽂히면 빠지지 않는다.',4,[0,0]],
  ['x5_bow','weapon','bow','고래뼈 활',{rangePct:12,acc:10,critDmg:10},'밀수선 선장실에서 나온 고래뼈 활. 시위가 바닷바람처럼 팽팽하다.',4,[1,0]],
  ['x5_fan','weapon','fan','물결 부채',{skillDmg:14,aspd:6,crit:5},'물귀의 사당에 걸려 있던 부채. 펼치면 파도 소리가 난다.',4,[2,0]],
  ['x5_flute','weapon','flute','고래수염 피리',{allAtk:3,skillDmg:8,regen:.4},'마루치가 고래 수염으로 깎은 피리. 바다 위에서 가장 멀리 울린다.',4,[3,0]],
  ['x5_scale','armor','light','흑진주 비늘 갑옷',{hpPct:12,dmgRed:7,spd:4},'옥저 사람들이 밤새 엮은 비늘 갑옷. 흑진주가 박혀 있다.',5,[0,1]],
  ['r5_pearl','acc','amulet','바다의 눈물 진주',{atkPct:9,skillDmg:10,ultCdr:10,regen:.5},'먹물왕이 남긴 커다란 흑진주. 맑게 씻기자 푸른빛이 돈다.',5,[1,1]],
  ['r5_salt','acc','amulet','간수댁 소금 주머니',{hpPct:7,regen:.7,dmgRed:4},'옥저 간수로 구운 소금. 상처에 문지르면 금방 낫는다.',4,[2,1]]];
  for(const [id,slot,type,name,mods,desc,grade,ic] of X){const B=itemBase(slot,type,16);const m={...mods};
    ITEMS[id]={name,slot,type,grade,price:0,mods:{...B.mods,...m},fixed:m,desc,special:true,ilvl:16,icon:['icons_z',ic[0],ic[1]]}}})();
CONS.conch={name:'옥저 뿔고동',price:280,battle:true,desc:'고동을 불어 아군 전체 이동속도 +20%, 공격속도 +15% (10초)'};
const _iconOfA5=iconOf;iconOf=function(id){if(id==='conch')return['icons_z',3,1];return _iconOfA5(id)};
const _iconHTMLA5=iconHTML;iconHTML=function(id,sz=32){const ic=typeof id==='string'?iconOf(id):id;
  if(ic&&ic[0]==='icons_z')return`<i class="ico" style="width:${sz}px;height:${sz}px;image-rendering:auto;background-image:url(assets/icons_z.png);background-position:-${ic[1]*sz}px -${ic[2]*sz}px;background-size:${4*sz}px auto"></i>`;
  return _iconHTMLA5(id,sz)};
const _useConsA5=useCons;useCons=function(id){if(id!=='conch')return _useConsA5(id);
  if(!W||W.over||(S.cons[id]||0)<=0||W.consCd>0)return false;const C=ctrlGen();if(!alive(C))return false;
  sfx('conch');W.fx.push({k:'ring',x:C.x,y:C.y-10,t:0,c:'#9fe8ff',r:320});
  for(const a of W.units)if(!a.dead&&a.team===0){addBuff(a,'spd',20,10,'conch');addBuff(a,'aspd',15,10,'conch')}
  S.cons[id]--;W.consCd=1;saveGame();if(typeof buildHud==='function')updateHud();return true};
const A5_GIFT={a5_2:['r5_salt'],a5_4:['x5_spear'],a5_7:['x5_bow'],a5_8:['x5_flute'],a5_9:['x5_fan'],a5_10:['x5_scale','r5_pearl']};
const A5_CONS={a5_4:{conch:2},s_a5_crab:{conch:1}};
const _battleRewardsA5=battleRewards;battleRewards=function(win){const id=W&&W.bid,first=id&&!isCleared(id);const rep=_battleRewardsA5(win);
  if(win&&first&&A5_GIFT[id]){A5_GIFT[id].forEach(it=>{grantItem(it);rep.drops.push('★ '+ITEMS[it].name)});saveGame()}
  if(win&&A5_CONS[id]&&(first||BATTLES[id].side)){for(const k in A5_CONS[id]){S.cons[k]=(S.cons[k]||0)+A5_CONS[id][k];rep.drops.push(`${CONS[k].name} ×${A5_CONS[id][k]}`)}saveGame()}return rep};

/* ---------- 전투 도중 합류하는 장수 ---------- */
function joinAlly(a){if(!W||W.over)return;const lv=W.enemyLv;const c=a.captain;let [x,y]=a.at;
  if(!walkable(x,y)){const [cx,cy]=nearestWalkCell(Math.floor(x/CELL),Math.floor(y/CELL));x=(cx+.5)*CELL;y=(cy+.5)*CELL}
  const f=troopFinal(c.cls,lv+1,{},{},{});f.hp=Math.round(f.hp*c.hp);f.atk*=c.atk;f.def+=3;
  const u=makeUnit({team:0,cls:c.cls,x,y,squad:-1,stats:f,npcAlly:true});u.npcAlly=true;u.bossName=c.name;u.scale=c.scale||1;u.r=30;u.npcGen=c.key;
  if(c.sheet){u.sheet=c.sheet;u.capSheet=true}W.units.push(u);sfx('splash');W.fx.push({k:'ring',x,y:y-10,t:0,c:'#9fe8ff',r:44});
  if(typeof spFx==='function')spFx('fx_e',0,x,y-20,150,.7,{a:.9})}
function mulgwiCall(){if(!W||!W.boss)return;const B=W.boss;sfx('bubble');
  for(let i=0;i<2;i++){const a=i?2.4:-.8;let x=B.x+Math.cos(a)*110,y=B.y+Math.sin(a)*70;
    if(!walkable(x,y)){const [cx,cy]=nearestWalkCell(Math.floor(x/CELL),Math.floor(y/CELL));x=(cx+.5)*CELL;y=(cy+.5)*CELL}
    const f=troopFinal('s_jelly',W.enemyLv,{},{},{});f.hp=Math.round(f.hp*W.mul[0]*BAL.ehp*BAL.armyHp);f.atk*=W.mul[1]*BAL.eatk*BAL.armyAtk;
    W.units.push(makeUnit({team:1,cls:'s_jelly',x,y,group:B.group,stats:f}));spFx('fx_e',4,x,y-10,140,.8,{a:.85})}}

/* ---------- 전투 준비: 바다 소리 · 밀물 · 폭풍 ---------- */
const _newBattleA5=newBattle;newBattle=function(id){_newBattleA5(id);const def=BATTLES[id];
  W.tide=def.tide?{t:0,high:false,warn:false}:null;
  W.storm=def.storm?{rain:[],boltT:6,bolts:[],flash:0,rainT:0}:null;
  if(W.storm)for(let i=0;i<220;i++)W.storm.rain.push({x:Math.random()*W.w,y:Math.random()*W.h,v:520+Math.random()*260,l:10+Math.random()*12});
  if(def.sea)setTimeout(()=>{sfx('wave');setTimeout(()=>sfx('seagull'),1400)},500);
  if(id==='a5_7'||id==='s_a5_pirate')setTimeout(()=>sfx('shipcreak'),800);
  if(id==='a5_4')setTimeout(()=>sfx('whalecall'),1200);
  if(id==='a5_10')setTimeout(()=>sfx('tentacle'),900)};

/* ---------- 보스 기술 · 함께 싸우는 장수 기술 · 밀물 · 폭풍 ---------- */
function nearWalk(x,y){if(walkable(x,y))return[x,y];const [cx,cy]=nearestWalkCell(Math.floor(x/CELL),Math.floor(y/CELL));return[(cx+.5)*CELL,(cy+.5)*CELL]}
const _updateA5=update;update=function(dt){_updateA5(dt);if(!W||W.over)return;
  /* 밀물: 20초마다 8초 동안 물길에 선 유닛이 피해를 입고 느려짐 */
  if(W.tide){const T=W.tide;T.t+=dt;const cyc=T.t%22;const high=cyc>=14;
    if(!T.warn&&cyc>=11&&cyc<14){T.warn=true;pushText(ctrlGen().x,ctrlGen().y-90,'밀물이 차오른다!','#7ad8ff',1);sfx('wave')}
    if(cyc<11)T.warn=false;
    if(high!==T.high){T.high=high;if(high)sfx('splash')}
    if(high){T.dmgT=(T.dmgT||0)-dt;if(T.dmgT<=0){T.dmgT=.5;for(const u of W.units){if(u.dead||u.boss||!slowAt(u.x,u.y))continue;damage(null,u,u.maxhp*.01,{noBurn:true});addBuff(u,'spd',-35,.8,'tide')}}}}
  /* 폭풍: 번개 */
  if(W.storm){const St=W.storm;St.flash=Math.max(0,St.flash-dt*3);St.rainT-=dt;if(St.rainT<=0){St.rainT=5.5;sfx('rain')}
    for(const r of St.rain){r.y+=r.v*dt;r.x-=r.v*.18*dt;if(r.y>W.h){r.y=-20;r.x=Math.random()*(W.w+200)}}
    St.boltT-=dt;if(St.boltT<=0){St.boltT=7+Math.random()*4;const pool=W.units.filter(u=>!u.dead);if(pool.length){const t=pool[Math.floor(Math.random()*pool.length)];
      St.bolts.push({x:t.x+(Math.random()-.5)*60,y:t.y+(Math.random()-.5)*40,t:1.3})}}
    for(const b of St.bolts){b.t-=dt;if(b.t<=0&&!b.done){b.done=true;St.flash=1;W.shake=.5;sfx('thunder');spFx('fx_e',5,b.x,b.y-70,240,.55,{a:1});
      for(const u of W.units)if(!u.dead&&Math.hypot(u.x-b.x,(u.y-b.y)*1.3)<70+(u.r||12)*.5)damage(null,u,u.maxhp*(u.boss||u.npcGen?.03:.12),{noBurn:true})}}
    St.bolts=St.bolts.filter(b=>!b.done)}
  for(const u of W.units){if(u.dead)continue;
    if(u.lifeT!=null){u.lifeT-=dt;if(u.lifeT<=0){u.dead=true;u.deadT=0;u.hp=0;spFx('fx_e',0,u.x,u.y-10,120,.6,{a:.8});continue}}
    /* 함께 싸우는 장수 */
    if(u.team===0&&u.npcGen==='parang'){u.netT=(u.netT==null?6:u.netT)-dt;if(u.netT<=0){const tg=W.units.filter(e=>!e.dead&&e.team===1&&dist(e,u)<240);
      if(tg.length){u.netT=9;u.skillAnim=.7;const t=tg[Math.floor(Math.random()*tg.length)];sfx('splash');spFx('fx_e',0,t.x,t.y-14,150,.6,{a:.9});
        for(const e of W.units)if(!e.dead&&e.team===1&&Math.hypot(e.x-t.x,e.y-t.y)<90){addBuff(e,'spd',-60,2.5,'net');damage(u,e,atkOf(u)*.8,{skill:true})}}else u.netT=1}}
    if(u.team===0&&u.npcGen==='maruchi'){u.harpT=(u.harpT==null?5:u.harpT)-dt;if(u.harpT<=0){const tg=W.units.filter(e=>!e.dead&&e.team===1&&dist(e,u)<420).sort((a,b)=>dist(b,u)-dist(a,u));
      if(tg.length){u.harpT=8;u.skillAnim=.7;const t=tg[0];sfx('harpoon');W.fx.push({k:'ring',x:t.x,y:t.y-10,t:0,c:'#ffe0a0',r:34});
        W.delayed.push({t:.25,f:()=>{if(!t.dead)damage(u,t,atkOf(u)*2.2,{skill:true})}})}else u.harpT=1}}
    if(u.team!==1||!u.boss)continue;
    if(u.cls==='s_gob'){u.slamT=(u.slamT==null?6:u.slamT)-dt;if(u.slamT<=0&&W.units.some(a=>!a.dead&&a.team===0&&dist(a,u)<170)){u.slamT=7;u.skillAnim=.8;sfx('splash');W.shake=.4;
      spFx('fx_e',0,u.x,u.y-20,300,.8,{a:.95});for(const a of W.units)if(!a.dead&&a.team===0&&dist(a,u)<150+(a.r||12)){damage(u,a,atkOf(u)*1.1,{skill:true});addBuff(a,'spd',-30,2,'wave')}}}
    if(u.cls==='s_crab'){u.shellT=(u.shellT==null?7:u.shellT)-dt;if(u.shellT<=0){u.shellT=9;u.skillAnim=.6;addBuff(u,'dmgRed',40,4,'shell');W.fx.push({k:'aura',x:u.x,y:u.y,t:0,c:'#ffb07a',follow:u,dur:4});pushText(u.x,u.y-90,'껍데기 닫기','#ffb07a',0);
      const t=u.target;if(t&&!t.dead&&dist(t,u)<140){sfx('hit3');damage(u,t,atkOf(u)*1.8,{skill:true})}}}
    if(u.cls==='hook'){u.chainT=(u.chainT==null?6:u.chainT)-dt;if(u.chainT<=0){const tg=W.units.filter(a=>!a.dead&&a.team===0&&!a.escort&&dist(a,u)>130&&dist(a,u)<430);
      if(tg.length){u.chainT=8;u.skillAnim=.7;const t=tg.sort((a,b)=>dist(b,u)-dist(a,u))[0];sfx('chain');
        const ang=Math.atan2(t.y-u.y,t.x-u.x);const [nx,ny]=nearWalk(u.x+Math.cos(ang)*60,u.y+Math.sin(ang)*45);t.x=nx;t.y=ny;t.held=false;
        W.fx.push({k:'ring',x:nx,y:ny-10,t:0,c:'#c8c8d0',r:36});damage(u,t,atkOf(u)*1.0,{skill:true});addBuff(t,'spd',-100,1,'hookstun')}else u.chainT=1}}
    if(u.cls==='mulgwi'){u.vortT=(u.vortT==null?5:u.vortT)-dt;if(u.vortT<=0){const tg=W.units.filter(a=>!a.dead&&a.team===0&&dist(a,u)<420);
      if(tg.length){u.vortT=8;u.skillAnim=.7;const t=tg[Math.floor(Math.random()*tg.length)];sfx('bubble');spFx('fx_e',4,t.x,t.y-6,200,1.1,{a:.9});spFx('fx_e',1,t.x,t.y-40,170,1.1,{a:.85});
        W.delayed.push({t:.5,f:()=>{for(const a of W.units)if(!a.dead&&a.team===0&&Math.hypot(a.x-t.x,a.y-t.y)<100){damage(u,a,atkOf(u)*.95,{skill:true});addBuff(a,'spd',-40,3,'vortex')}}})}else u.vortT=1}}}};

/* 먹물왕: 이무기 레이드 틀을 이어 쓰고 기술만 바꿈 — 촉수 내려치기 · 먹물 뿜기 · 촉수 소환 */
const _raidSkillsA5=raidSkills;raidSkills=function(B,dt){if(B.cls!=='inkking')return _raidSkillsA5(B,dt);
  const sp=B.phase===3?.8:B.phase===2?.9:1;const near=W.units.filter(a=>!a.dead&&a.team===0);
  B.tailT-=dt;B.spitT-=dt;B.summT=(B.summT==null?9:B.summT)-dt;
  if(B.tailWarn>0){B.tailWarn-=dt;if(B.tailWarn<=0){const R=B.r+150;B.skillAnim=.6;W.shake=.6;sfx('tentacle');
      for(let i=0;i<5;i++){const a=i*1.256+Math.random()*.5;spFx('fx_e',3,B.x+Math.cos(a)*R*.6,B.y+Math.sin(a)*R*.45,170,.7,{a:.95})}
      for(const a of near)if(dist(a,B)<R+(a.r||12))damage(B,a,atkOf(B)*1.6,{skill:true})}}
  else if(B.tailT<=0&&near.some(a=>dist(a,B)<B.r+150)){B.tailT=7*sp;B.tailWarn=1;pushText(B.x,B.y-170,'촉수 내려치기','#ffb07a',0);
    W.fx.push({k:'aura',x:B.x,y:B.y,t:0,c:'#b04aff',follow:B,dur:1})}
  if(B.spitT<=0){const far=near.filter(a=>dist(a,B)>B.r+90&&dist(a,B)<620);if(far.length){B.spitT=4.5*sp;const n=B.phase===3?3:B.phase===2?2:1;sfx('ink');
      for(let i=0;i<n&&far.length;i++){const t=far.splice(Math.floor(Math.random()*far.length),1)[0];
        spFx('fx_e',2,t.x,t.y-20,140,.9,{a:.95});damage(B,t,atkOf(B)*1.0,{skill:true});addBuff(t,'acc',-40,4,'ink')}}
    else B.spitT=1}
  if(B.summT<=0){B.summT=15*sp;const alive=W.units.filter(e=>!e.dead&&e.cls==='s_tent').length;const n=Math.min(B.phase||1,6-alive);
    const pool=near.filter(a=>!a.escort&&dist(a,B)<380);let made=0;for(let i=0;i<n&&pool.length;i++){made++;const t=pool.splice(Math.floor(Math.random()*pool.length),1)[0];
      const a=Math.random()*6.28;const [x,y]=nearWalk(t.x+Math.cos(a)*55,t.y+Math.sin(a)*40);
      const f=troopFinal('s_tent',W.enemyLv,{},{},{});f.hp=Math.round(f.hp*W.mul[0]*BAL.ehp*BAL.armyHp*.6);f.atk*=W.mul[1]*BAL.eatk*BAL.armyAtk;
      const tu=makeUnit({team:1,cls:'s_tent',x,y,group:B.gi,stats:f});tu.lifeT=22;W.units.push(tu);spFx('fx_e',3,x,y-20,150,.8,{a:.95})}
    if(!made)B.summT=3;
    if(made){sfx('tentacle');pushText(B.x,B.y-170,'촉수 솟구치기','#c890ff',0)}}};

const _killA5=kill;kill=function(u,src){const r=_killA5(u,src);
  if(u.cls==='inkking')sfx('whalecall');else if(u.cls&&u.cls.slice(0,2)==='s_')sfx('splash');return r};
const _damageA5=damage;damage=function(src,t,amt,opt){const r=_damageA5(src,t,amt,opt);
  if(src&&t&&!t.dead&&!(opt&&opt.skill)){
    if(src.cls==='o_net')addBuff(t,'spd',-45,1.6,'net');
    else if(src.cls==='s_jelly')addBuff(t,'spd',-30,1.2,'shock');
    else if(src.cls==='p_fire'&&Math.random()<.5){t.burnT=Math.max(t.burnT||0,3);t.burnDps=Math.max(t.burnDps||0,8+W.enemyLv)}}return r};

/* ---------- 밀물 · 폭풍 그리기 ---------- */
const _drawSelA5=typeof drawSel==='function'?drawSel:null;
drawSel=function(){if(_drawSelA5)_drawSelA5();if(!W)return;
  if(W.tide){const T=W.tide;const cyc=T.t%22;const a=cyc>=14?.32:cyc>=11?.12+.1*Math.sin(W.time*10):0;
    if(a>0){ctx.save();ctx.fillStyle=`rgba(60,170,255,${a})`;for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)if(GRID[y*GW+x]===3)ctx.fillRect(x*CELL,y*CELL,CELL,CELL);ctx.restore()}}
  if(W.storm){const St=W.storm;ctx.save();
    for(const b of St.bolts){const k=1-b.t/1.3;ctx.strokeStyle=`rgba(200,230,255,${.35+.5*k})`;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(b.x,b.y,70,54,0,0,Math.PI*2);ctx.stroke();
      ctx.fillStyle=`rgba(180,220,255,${.12+.2*k})`;ctx.fill()}
    ctx.strokeStyle='rgba(190,210,240,.38)';ctx.lineWidth=1.2;ctx.beginPath();for(const r of St.rain){ctx.moveTo(r.x,r.y);ctx.lineTo(r.x-r.l*.18,r.y+r.l)}ctx.stroke();
    if(St.flash>0){ctx.fillStyle=`rgba(235,240,255,${St.flash*.45})`;ctx.fillRect(0,0,W.w,W.h)}ctx.restore()}};

BOSS_UNIQ.hook={n:'쇠사슬 갈고리',d:'8초마다 멀리 있는 아군을 갈고리로 끌어당겨 1초 동안 묶어요',g:'🪝'};
BOSS_UNIQ.mulgwi={n:'소용돌이',d:'8초마다 소용돌이로 주변 아군을 느리게 하고, 체력이 줄면 해파리를 불러요',g:'🌀'};
BOSS_UNIQ.inkking={n:'바다의 주인',d:'움직이지 않음 · 가까우면 촉수 내려치기, 멀면 먹물(명중 감소), 주기적으로 촉수 소환',g:'🐙'};
BOSS_UNIQ.s_gob={n:'물결 내려치기',d:'7초마다 작살로 땅을 쳐서 주변을 느리게 해요',g:'🌊'};
BOSS_UNIQ.s_crab={n:'껍데기 닫기',d:'9초마다 4초 동안 받는 피해 40% 감소, 집게로 세게 집어요',g:'🦀'};

/* ---------- 주원 나이별 모습 (청년: 1장 · 전성기: 2~4장 · 장년 왕: 5장) ----------
   장(章)에 age:'prime' / 'king' 을 적으면 그 장부터 전투 시트와 초상화가 바뀜. 지금 있는 막은 모두 1장 → 청년 */
window.STV=Object.assign(window.STV||{},{leon:2,galchi:2});
(function(){const L={g_leon:'png?v=2',p_leon:'jpg?v=2',pl_leon:'jpg?v=2',g_leon_prime:'png',p_leon_prime:'jpg',pl_leon_prime:'jpg',g_leon_king:'png',p_leon_king:'jpg',pl_leon_king:'jpg'};
  for(const k in L){const src=`assets/${k}.${L[k]}`;ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=src}})();
const LEON_AGE={young:{g:'g_leon',p:'p_leon'},prime:{g:'g_leon_prime',p:'p_leon_prime'},king:{g:'g_leon_king',p:'p_leon_king'}};
function leonAge(id){const ch=id?CHAPTERS[chOf(id)]:CHAPTERS[curChapter()];return (id&&BATTLES[id]&&BATTLES[id].age)||(ch&&ch.age)||'young'}
function applyLeonAge(id){const A=LEON_AGE[leonAge(id)]||LEON_AGE.young;if(GEN.leon)GEN.leon.img=A.g;if(SPEAK.leon)SPEAK.leon[1]=A.p}
const _newBattleAge=newBattle;newBattle=function(id){applyLeonAge(id);return _newBattleAge(id)};
const _showMapAge=showMap;showMap=function(...a){try{applyLeonAge(null)}catch(e){}return _showMapAge(...a)};
