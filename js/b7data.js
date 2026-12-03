"use strict";
/* =====================================================================
   2장 7막 「비류수의 산채」 (b7)
   졸본 골짜기 · 소서노의 상단(소서노 첫 등장) · 산채 터 고르기 · 목책 세우기 · 피란민 받아들이기
   · 왕지 상단과의 장사 싸움 · 식량 습격 · 대장간 열기 · 첫 병사 모집 · ★현도군 토벌대장 '엄수'
   4진도를 깨면 산채가 생기고(flags.sanchae), 9진도를 깨면 아군 병사가 '유랑 산채' 모습으로 바뀜(flags.wander).
   ===================================================================== */
(function(){const L={map_b7:'jpg',m_jolbon:'jpg',m_caravan:'jpg',m_sanchae:'jpg',m_sanfort:'jpg',
  bg_jolbon:'jpg',bg_caravan:'jpg',bg_sosonotent:'jpg',bg_sanchae:'jpg',bg_sanforge:'jpg',
  g_eomsu:'png',g_sosono:'png',t_caravan:'png',fx_s:'jpg',icons_b7:'png'};
  for(const k in L){const src=`assets/${k}.${L[k]}`;ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=src}})();

/* ---------- 소리 ---------- */
Object.assign(BGM_FILES,{jolbon:'bgm_b7#3,106.004',sosono:'bgm_b7#109.004,209.082',sanchae:'bgm_b7#212.082,327.903',eomsubgm:'bgm_b7#330.903,446.445'});
Object.assign(SFXS,{hammerwood:['hammerwood'],logdrive:['logdrive'],coinpour:['coinpour'],cartwheel:['cartwheel'],bellows:['bellows'],recruitdrum:['recruitdrum'],spearthrust:['spearthrust'],marketmurmur:['marketmurmur']});
if(typeof SFX_GAIN!=='undefined')Object.assign(SFX_GAIN,{hammerwood:.5,logdrive:.6,coinpour:.5,cartwheel:.45,bellows:.5,recruitdrum:.6,spearthrust:.6,marketmurmur:.35});

/* ---------- 병종 ---------- */
Object.assign(CLS,{
  /* 소서노 상단 (t_caravan 1~3줄) */
  cv_spear:{name:'상단 창 호위',hp:380,atk:24,def:8,rng:52,cd:1.1,spd:72,kind:'melee'},
  cv_archer:{name:'상단 궁수',hp:240,atk:23,def:4,rng:220,cd:1.5,spd:70,kind:'ranged',proj:'arrow'},
  cv_porter:{name:'짐말 몰이꾼',hp:460,atk:26,def:7,rng:50,cd:1.2,spd:66,kind:'melee'},
  /* 왕지 상단 용병 (t_caravan 4~7줄) */
  wm_sabre:{name:'왕지의 환도 용병',hp:320,atk:25,def:7,rng:50,cd:1.0,spd:80,kind:'melee'},
  wm_xbow:{name:'왕지의 쇠뇌 용병',hp:230,atk:23,def:4,rng:235,cd:1.7,spd:66,kind:'ranged',proj:'bolt'},
  wm_brute:{name:'방패 장사',hp:480,atk:25,def:13,rng:50,cd:1.3,spd:60,kind:'melee'},
  wm_fire:{name:'불항아리 투척꾼',hp:240,atk:21,def:4,rng:190,cd:2.0,spd:64,kind:'ranged',proj:'ball'},
  /* 졸본 산적 (t_bandit) */
  jb_thug:{name:'졸본 산적 칼잡이',hp:320,atk:25,def:6,rng:48,cd:1.0,spd:80,kind:'melee'},
  jb_spear:{name:'졸본 산적 창잡이',hp:300,atk:25,def:5,rng:56,cd:1.1,spd:76,kind:'melee'},
  jb_archer:{name:'졸본 산적 궁수',hp:210,atk:23,def:3,rng:215,cd:1.5,spd:70,kind:'ranged',proj:'arrow'},
  jb_axe:{name:'졸본 산적 도끼 장사',hp:430,atk:27,def:8,rng:50,cd:1.3,spd:68,kind:'melee'},
  /* 한나라 현도군 토벌대 (t_han9) */
  hy_harcher:{name:'현도군 기마 궁수',hp:270,atk:22,def:5,rng:215,cd:1.5,spd:112,kind:'ranged',proj:'arrow'},
  hy_lancer:{name:'현도군 창기병',hp:340,atk:24,def:8,rng:56,cd:1.1,spd:118,kind:'melee'},
  hy_xbow:{name:'현도군 쇠뇌병',hp:220,atk:21,def:5,rng:240,cd:1.7,spd:64,kind:'ranged',proj:'bolt'},
  hy_shield:{name:'현도군 방패병',hp:480,atk:23,def:15,rng:48,cd:1.2,spd:60,kind:'melee'},
  hy_firearch:{name:'현도군 불화살병',hp:220,atk:20,def:4,rng:210,cd:1.8,spd:62,kind:'ranged',proj:'arrow'},
  hy_guard:{name:'현도군 철갑 친위병',hp:460,atk:25,def:16,rng:50,cd:1.1,spd:64,kind:'melee'},
  /* 장수 */
  sosono_t:{name:'상단 여주인 소서노',hp:420,atk:27,def:8,rng:58,cd:1.0,spd:76,kind:'melee'},
  eomsu:{name:'현도군 토벌대장 엄수',hp:470,atk:35,def:12,rng:62,cd:.9,spd:90,kind:'melee'},
});
ROW.caravan={cv_spear:0,cv_archer:1,cv_porter:2,wm_sabre:3,wm_xbow:4,wm_brute:5,wm_fire:6};
ROW.jbandit={jb_thug:0,jb_spear:1,jb_archer:2,jb_axe:4};
ROW.hyeondo={hy_harcher:0,hy_lancer:1,hy_xbow:3,hy_shield:4,hy_firearch:5,hy_guard:6};
Object.assign(UNIT_R,{wm_brute:22,hy_lancer:24,hy_harcher:24,hy_guard:22,sosono_t:22,eomsu:24});
Object.assign(CLS_INFO,{
  cv_spear:{role:'근접',desc:'붉은 머리띠의 졸본 상단 창 호위.'},cv_archer:{role:'원거리',desc:'짐수레 위에서 활을 쏘는 상단 궁수.'},cv_porter:{role:'근접',desc:'몽둥이를 든 덩치 큰 짐말 몰이꾼.'},
  wm_sabre:{role:'근접',desc:'왕지가 돈으로 산 환도 용병.'},wm_xbow:{role:'원거리',desc:'청동 쇠뇌를 쓰는 용병. 한 발이 아파요.'},
  wm_brute:{role:'근접',desc:'큰 나무 방패를 든 장사. 아주 단단해요.'},wm_fire:{role:'원거리',desc:'불붙은 항아리를 던져요. 먼저 잡으세요.'},
  jb_thug:{role:'근접',desc:'졸본 골짜기 길목을 막은 산적.'},jb_spear:{role:'근접',desc:'긴 창을 든 산적.'},jb_archer:{role:'원거리',desc:'바위 위에서 쏘는 산적 궁수.'},jb_axe:{role:'근접',desc:'큰 도끼를 휘두르는 산적 장사.'},
  hy_harcher:{role:'원거리',desc:'말 위에서 활을 쏘는 현도군.'},hy_lancer:{role:'기병',desc:'현도군 창기병. 돌격이 빨라요.'},hy_xbow:{role:'원거리',desc:'현도군 쇠뇌병.'},
  hy_shield:{role:'방어',desc:'현도군 방패병. 방패진을 짜요.'},hy_firearch:{role:'원거리',desc:'목책에 불화살을 쏘는 현도군.'},hy_guard:{role:'방어',desc:'엄수를 지키는 철갑 친위병.'},
});
const _makeUnitB7=makeUnit;makeUnit=function(o){const u=_makeUnitB7(o);const c=o.cls;
  if(!o.gen&&c){
    if(ROW.caravan[c]!==undefined){u.sheet='t_caravan';u.row=ROW.caravan[c];u.mon=false}
    else if(ROW.jbandit[c]!==undefined){u.sheet='t_bandit';u.row=ROW.jbandit[c];u.mon=false}
    else if(ROW.hyeondo[c]!==undefined){u.sheet='t_han9';u.row=ROW.hyeondo[c];u.mon=false}}
  return u};

/* ---------- 대화 인물 ---------- */
Object.assign(SPEAK,{sosono:['소서노','p_sosono'],carpenter:['목수 우두머리 도치',null],smith:['떠돌이 대장장이 쇠부리','p_smith'],refugee:['피란민',null],
  merc:['왕지의 용병',null],punitive:['현도군 토벌대',null],recruit:['산채 지원병',null],bandit7:['졸본 산적',null]});
if(SPEAK.eomsu)SPEAK.eomsu[0]='현도군 토벌대장 엄수';

/* ---------- 시작 위치 ---------- */
const SPB7=(x,y)=>[[x,y],[x+48,y-20],[x-48,y+20],[x+62,y+27],[x-14,y-48],[x+103,y],[x-82,y-27],[x+27,y+62],[x-55,y+68],[x+116,y+48]];
Object.assign(START,{jolbonB7:SPB7(860,900),caravanB7:SPB7(860,600),sanchaeB7:SPB7(860,640),fortB7:SPB7(1140,520)});
const MB7=[3.0,3.05];const AGE2g={age:'prime'};
const SOSONO7=(at,units)=>({at,captain:{cls:'sosono_t',name:'상단 여주인 소서노',key:'sosono',hp:7.5,atk:1.2,sheet:'g_sosono',pt:'p_sosono',scale:1.18},units:units||['cv_spear','cv_spear','cv_archer','cv_porter'],_k:'sosono'});

/* ---------- 7막 전투 ---------- */
Object.assign(BATTLES,{
 b7_1:{...AGE2g,mul:MB7,name:'졸본 골짜기',map:'m_jolbon',story:1,node:[540,190],enemyLv:19,count:2,start:'jolbonB7',bgm:'jolbon',extraGroups:['ch6'],
  objective:'골짜기 길목을 막은 산적을 모두 물리치세요',win:'allDead',
  groups:[{at:[560,560],aggro:9999,units:['jb_thug','jb_thug','jb_spear']},{at:[1200,460],aggro:9999,units:['jb_archer','jb_archer','jb_spear']},
          {at:[860,300],delay:16,units:['jb_thug','jb_thug','jb_axe','jb_archer']},{at:[1350,760],delay:30,captain:{cls:'jb_axe',name:'길목 산적 두목',hp:3.2,atk:1.15,scale:1.25},units:['jb_axe','jb_spear','jb_archer']}],
  barks:[{at:'start',who:'bandit7',text:'길세를 내라! 졸본 골짜기를 지나려면 말 한 필씩이다!'},{at:16,who:'mari',text:'바위 위에 활잡이! 저기, 소나무 옆!'},{at:30,who:'oi',text:'두목 나왔다! 아우, 저건 내 거다!'}],
  pre:[['sys','엄리대수를 건너고 닷새. 남쪽으로 내려온 일행 앞에 깊은 초록 골짜기가 열렸다. 맑은 강이 산 사이를 굽이쳐 흐른다.','bg_jolbon'],
       ['hyeopbo','졸본입니다. 산이 높고 물이 맑아, 지키기 좋고 쳐들어오기 어려운 땅이지요. 부여도 한나라도 손이 잘 닿지 않습니다.','bg_jolbon'],
       ['sera','(숨을 크게 들이쉬며) …공기가 달라. 쫓기는 냄새가 안 나.','bg_jolbon'],
       ['leon','(강 굽이 위 평평한 언덕을 바라보며) 저 언덕… 강이 세 번 감아 도는 자리. 저기라면.','bg_jolbon'],
       ['@sfx','hammerwood'],
       ['mari','잠깐. 길목에 사람이 있어. 칼 든 놈들이야.']],
  post:[['sys','산적이 흩어졌다. 쓰러진 두목이 숨을 몰아쉬며 골짜기 아래를 가리킨다.','bg_jolbon'],
        ['bandit7','우리만 있는 게 아니다… 아래 갈림길에 큰 상단이 묶여 있어. 우리 형님들이 지금쯤 털고 있을 거다.','bg_jolbon'],
        ['elia','상단이라면 사람이 많을 거예요. 장사꾼, 짐꾼, 아이들까지.','bg_jolbon'],
        ['leon','가자. 이 골짜기에서 살 거라면, 이 골짜기 사람들 얼굴부터 알아야지.','bg_jolbon'],
        ['@aff',{sera:1,mari:1}]]},
 b7_2:{...AGE2g,mul:MB7,name:'소서노의 상단',map:'m_caravan',story:1,node:[860,760],enemyLv:19,count:2,start:'caravanB7',bgm:'sosono',extraGroups:['ch6'],
  objective:'산적에게 둘러싸인 상단을 구하세요 (소서노가 쓰러지면 져요)',win:'allDead',protectKey:'sosono',allies:[SOSONO7([900,560])],
  groups:[{at:[500,480],aggro:9999,units:['jb_thug','jb_thug','jb_spear','jb_spear']},{at:[1150,560],aggro:9999,units:['jb_archer','jb_archer','jb_axe']},
          {at:[860,420],delay:16,units:['jb_thug','jb_thug','jb_axe','jb_archer']},          {at:[1150,560],delay:42,captain:{cls:'jb_axe',name:'졸본 산적 큰형님',hp:3.6,atk:1.2,scale:1.3},units:['jb_axe','jb_thug','jb_thug']}],
  barks:[{at:'start',who:'sosono',text:'수레는 버려도 사람은 버리지 마라! 짐꾼부터 뒤로!'},{at:16,who:'sosono',text:'거기, 언월도 든 젊은이! 왼쪽을 맡아 주면 값은 후하게 치르지!'},
         {at:30,who:'yeonhwa',text:'…저 여자, 싸우면서 셈을 하고 있어요.'},{at:42,who:'sosono',text:'큰형님 납시었네. 저놈 목엔 내가 상금을 걸지!'}],
  pre:[['sys','갈림길. 짐수레 여섯 대가 원을 그려 서 있고, 그 안에서 붉은 옷의 호위들이 산적 떼를 막고 있었다.','bg_caravan'],
       ['@sfx','cartwheel'],
       ['sys','수레 위에 한 여인이 서 있었다. 붉은 비단 저고리, 어깨에 여우 털, 손에는 해 무늬 깃발이 달린 창.','bg_caravan'],
       ['sosono','(창으로 산적을 가리키며) 은 한 냥 받고 끝낼 일을 목숨으로 셈하겠다니. 장사를 할 줄 모르는 놈들이구나!','bg_caravan'],
       ['hyeopbo','(작게) 졸본 상단의 깃발입니다. 이 골짜기에서 소금과 철과 비단을 쥔 사람이지요.','bg_caravan'],
       ['leon','누구든 상관없어. 저 안에 아이들이 있어. 들어간다!']],
  post:[['sys','산적이 도망쳤다. 상단 사람들이 하나둘 수레 밖으로 나온다. 깃발창의 여인이 주원 앞에 섰다.','bg_caravan'],
        ['sosono','졸본 상단의 소서노요. (위아래로 훑어보며) 북쪽 말씨에, 부여 말을 탄 사람들이라. 쫓기는 몸이지?','bg_caravan'],
        ['leon','…주몽이라 하오. 부여에서 내려왔소.','bg_caravan'],
        ['sosono','(눈을 가늘게 뜨며) 활 잘 쏘는 사람을 부여에선 주몽이라 부른다지. 이름값을 하는 사람인지는 두고 보면 알겠고.','bg_caravan'],
        ['sosono','장사꾼은 빚을 지면 잠을 못 자요. 오늘 빚은 꼭 갚지. 어디로 가는 길이오?','bg_caravan'],
        ['leon','(강 굽이의 언덕을 가리키며) 저기. 저 언덕에 살 자리를 만들 생각이오.','bg_caravan'],
        ['sosono','…허. (웃으며) 맨손으로 산채를 짓겠다? 재미있네. 목재와 연장은 내가 대지. 대신 셈은 정확히 할 거요.','bg_caravan'],
        ['@choice','b7_sosono','소서노에게 뭐라고 할까?',[['빚은 꼭 갚겠소',{aff:{hyeopbo:1,elia:1}}],['장사꾼끼리 셈은 정확히 합시다',{aff:{mari:1,oi:1}}]]],
        ['sera','(작게, 연화에게) …저 사람, 주원 보는 눈빛이 좀 이상하지 않아?','bg_caravan'],
        ['yeonhwa','(작게) 셈하는 눈빛이에요. …아마도.','bg_caravan']]},
 b7_3:{...AGE2g,mul:MB7,name:'산채 터 고르기',map:'m_sanchae',story:1,node:[1180,640],enemyLv:19,count:2,start:'sanchaeB7',bgm:'jolbon',extraGroups:['ch6','chb2'],
  objective:'언덕 위 산채 터를 차지한 짐승과 산적을 모두 몰아내세요',win:'allDead',
  groups:[{at:[860,330],aggro:9999,units:['mb2_wolf','mb2_wolf','mb2_wolf']},{at:[1300,560],aggro:9999,units:['jb_thug','jb_spear','jb_archer']},
          {at:[500,820],delay:16,units:['mb2_wolf','mb2_wolf','mb2_bear']},{at:[860,330],delay:30,units:['jb_axe','jb_thug','jb_thug','jb_archer']},
          {at:[950,950],delay:44,captain:{cls:'mb2_bear',name:'언덕의 늙은 곰',hp:4,atk:1.2,scale:1.35},units:['mb2_wolf','mb2_wolf']}],
  barks:[{at:'start',who:'hayun',text:'늑대 굴이 있어요. 이 언덕 주인 행세를 하던 놈들이에요.'},{at:30,who:'danhwa',text:'산적까지 숨어 있었군. 이 언덕, 다들 탐내는 자리야.'},{at:44,who:'oi',text:'큰 곰이다! 저놈 가죽이면 겨울 이불 세 채는 나온다!'}],
  pre:[['sys','강이 세 번 감아 도는 언덕 위. 반쯤 무너진 옛 목책과 버려진 오두막이 남아 있었다.','bg_jolbon'],
       ['hyeopbo','(땅을 짚어 보며) 물은 가깝고, 세 면이 낭떠러지, 오르는 길은 하나. …옛사람도 여기에 성을 쌓으려 했던 모양입니다.','bg_jolbon'],
       ['wolha','그리고 그 옛사람을 쫓아낸 게 뭔지도 곧 알겠네. 냄새가 나.','bg_jolbon'],
       ['@sfx','nightwind'],
       ['leon','오늘부터 이 언덕은 우리 거다. 주인 행세하는 놈들을 내보내자.']],
  post:[['sys','늙은 곰이 쓰러지고 산적이 언덕 아래로 굴러 떨어졌다. 언덕 꼭대기에서 비류수가 한눈에 내려다보인다.','bg_jolbon'],
        ['leon','(강을 내려다보며) …비류수. 여기 이름은 이제 비류수 산채다.','bg_jolbon'],
        ['kasha','한나라 군에선 이런 자리를 "하늘이 준 성"이라고 해. 지키는 쪽이 열 배 유리하지.','bg_jolbon'],
        ['@aff',{hayun:1,wolha:1,kasha:1}]]},
 b7_4:{...AGE2g,mul:MB7,name:'목책 세우기',map:'m_sanchae',story:1,node:[1330,420],enemyLv:19,count:2,start:'sanchaeB7',bgm:'sanchae',survive:120,surviveTxt:'목책이 다 서기까지',extraGroups:['ch6','chb2'],
  objective:'120초 동안 버티세요 — 목수 우두머리 도치가 목책을 다 세울 때까지 지키세요 (도치가 쓰러지면 져요)',win:'survive',protectKey:'carpenter',
  allies:[{at:[860,520],captain:{cls:'cv_porter',name:'목수 우두머리 도치',key:'carpenter',hp:6,atk:1.0,scale:1.25},units:['cv_porter','cv_porter','cv_spear']},SOSONO7([960,600],['cv_spear','cv_archer','cv_archer'])],
  groups:[{at:[860,300],aggro:9999,units:['jb_thug','jb_thug','jb_spear']},{at:[1300,560],aggro:9999,units:['mb2_wolf','mb2_wolf','mb2_wolf']},
          {at:[500,820],delay:20,units:['jb_spear','jb_spear','jb_archer','jb_archer']},{at:[860,300],delay:40,units:['jb_axe','jb_axe','jb_thug']},
          {at:[1300,560],delay:60,units:['mb2_bear','mb2_wolf','mb2_wolf']},{at:[500,820],delay:80,units:['jb_thug','jb_thug','jb_archer','jb_archer']},
          {at:[860,300],delay:100,captain:{cls:'jb_axe',name:'앙심 품은 산적 큰형님',hp:3.6,atk:1.2,scale:1.3},units:['jb_axe','jb_spear','jb_spear']}],
  barks:[{at:'start',who:'carpenter',text:'말뚝 박는 소리 끊기면 안 됩니다! 한 번 끊기면 목책이 기울어요!'},{at:30,who:'sosono',text:'목재 값은 이미 치렀어. 하나라도 불타면 그 값은 너희 몫이다!'},
         {at:60,who:'oi',text:'(통나무를 어깨에 메고) 아우! 싸우면서 나르는 건 처음이다!'},{at:100,who:'bandit7',text:'큰형님이 돌아오셨다! 목책을 무너뜨려라!'}],
  pre:[['sys','다음 날 아침. 소서노의 수레가 통나무와 연장을 싣고 언덕을 올라왔다.','bg_sanchae'],
       ['@sfx','logdrive'],
       ['carpenter','상단 목수 도치올시다. 목책 한 바퀴, 해 지기 전에 세워 드리지요. 다만 망치질하는 동안 누가 저희를 지켜 줘야 합니다.','bg_sanchae'],
       ['sosono','어젯밤 쫓겨난 산적들이 앙갚음하러 올 거요. 내가 장사꾼이면 그렇게 하지.','bg_sanchae'],
       ['leon','그럼 우리가 목책이 되지. 도치, 망치를 멈추지 마시오.'],
       ['sys','버티기 — 120초 동안 목수 우두머리 도치를 지키세요.']],
  post:[['sys','마지막 말뚝이 박혔다. 언덕 꼭대기를 둥글게 감싼 통나무 목책이 저녁 해에 붉게 빛났다.','bg_sanchae'],
        ['@sfx','hammerwood'],
        ['carpenter','(땀을 닦으며) 다 됐습니다! 문 하나, 망루 둘. 비류수 산채올시다!','bg_sanchae'],
        ['sera','(목책을 손으로 두드리며) …우리 집이야. 하랑을 떠나고 처음으로.','bg_sanchae'],
        ['leon','(조용히) 아버지. 여기서 다시 시작합니다.','bg_sanchae'],
        ['sys','비류수 산채가 세워졌어요! 이제 이 언덕이 일행의 거점이에요.','bg_sanchae'],
        ['@aff',{sera:1,danhwa:1,oi:1}]]},
 b7_5:{...AGE2g,mul:MB7,name:'피란민 받아들이기',map:'m_jolbon',story:1,node:[700,470],enemyLv:20,count:2,start:'jolbonB7',bgm:'jolbon',survive:100,surviveTxt:'피란민이 산채에 닿기까지',extraGroups:['ch6','ch9'],
  objective:'100초 동안 버티세요 — 북쪽에서 내려온 피란민 행렬을 지키세요 (피란민 우두머리가 쓰러지면 져요)',win:'survive',protectKey:'refugee',
  allies:[{at:[860,820],captain:{cls:'cv_porter',name:'피란민 우두머리 할아범',key:'refugee',hp:6,atk:.8,pt:'p_granny',scale:1.15},units:['cv_porter','cv_spear']}],
  groups:[{at:[560,420],aggro:9999,units:['hy_harcher','hy_harcher','hy_lancer']},{at:[1200,460],aggro:9999,units:['jb_thug','jb_thug','jb_archer']},
          {at:[860,300],delay:20,units:['hy_lancer','hy_lancer','hy_harcher']},{at:[560,420],delay:40,units:['jb_spear','jb_spear','jb_axe','jb_archer']},
          {at:[1200,460],delay:60,units:['hy_lancer','hy_lancer','hy_harcher','hy_harcher']},{at:[860,300],delay:80,captain:{cls:'hy_lancer',name:'현도군 척후 기병장',hp:3.4,atk:1.2,scale:1.3},units:['hy_lancer','hy_harcher']}],
  barks:[{at:'start',who:'refugee',text:'왕검성에서… 하랑에서… 부여에서도 왔소. 갈 데가 없소!'},{at:20,who:'hayun',text:'저 기병, 한나라 깃발이에요! 피란민을 쫓아온 거예요!'},
         {at:60,who:'elia',text:'(피란민 아이를 안아 올리며) 괜찮아. 저 언덕까지만 가면 돼.'},{at:80,who:'punitive',text:'역적의 무리에 붙는 자는 모두 역적이다! 베어라!'}],
  pre:[['sys','산채가 선 지 사흘. 골짜기 아래에서 긴 행렬이 올라오고 있었다. 짐을 진 사람들, 아이를 업은 여인들, 다친 노인들.','bg_jolbon'],
       ['mari','왕검성 사람들이야. 부여 말씨도 섞였어. …하랑 말씨도.','bg_jolbon'],
       ['sera','하랑…?','bg_jolbon'],
       ['refugee','(무릎을 꿇으며) 곰 부족 도련님… 맞지요? 고한 족장님 아드님. 산 위에 깃발이 섰다는 소문을 듣고 왔소.','bg_jolbon'],
       ['hyeopbo','주몽님, 사람이 늘면 먹을 것도 늘어야 합니다. 그리고 사람이 모이면… 한나라가 알게 됩니다.','bg_jolbon'],
       ['leon','알게 되라지. 쫓겨 온 사람을 쫓아 보내는 산채라면, 처음부터 짓지 않았어.'],
       ['sys','버티기 — 100초 동안 피란민 행렬을 지키세요.']],
  post:[['sys','행렬의 마지막 사람이 목책 문을 지났다. 산채 안이 금세 사람 소리로 가득 찼다.','bg_sanchae'],
        ['refugee','(눈물을 훔치며) 하랑이 불타고… 다들 흩어졌는데. 도련님이 살아 계셨구려.','bg_sanchae'],
        ['leon','이제 여기가 하랑이오. 누구든 받아들이겠소.','bg_sanchae'],
        ['kasha','(쓰러진 기병의 깃발을 집으며) …현도군이야. 한나라가 졸본 북쪽에 세운 군현. 척후가 돌아가지 못했으니, 다음엔 토벌대가 온다.','bg_sanchae'],
        ['@aff',{elia:1,sera:1,kasha:1}]]},
 b7_6:{...AGE2g,mul:MB7,name:'왕지 상단과의 장사 싸움',map:'m_caravan',story:1,node:[960,880],enemyLv:20,count:2,start:'caravanB7',bgm:'sosono',
  objective:'왕지의 용병을 물리치고 소서노의 상단을 지키세요 — 불항아리 투척꾼을 먼저! (소서노가 쓰러지면 져요)',win:'allDead',protectKey:'sosono',allies:[SOSONO7([900,560])],
  groups:[{at:[500,480],aggro:9999,units:['wm_sabre','wm_sabre','wm_fire']},{at:[1150,560],aggro:9999,units:['wm_xbow','wm_xbow','wm_brute']},
          {at:[860,420],delay:16,units:['wm_brute','wm_sabre','wm_fire']},{at:[300,480],delay:30,units:['wm_xbow','wm_xbow','wm_sabre','wm_sabre']},
          {at:[1150,560],delay:44,captain:{cls:'wm_brute',name:'왕지의 용병 대장',hp:3.8,atk:1.2,scale:1.3},units:['wm_brute','wm_fire','wm_xbow']}],
  barks:[{at:'start',who:'merc',text:'수레에 불을 질러라! 소금 한 줌 남기지 마라!'},{at:16,who:'sosono',text:'불항아리부터! 소금은 타도 되지만 사람은 안 돼!'},
         {at:30,who:'mari',text:'쇠뇌 든 놈들이 수레 뒤에 숨었어! 내가 돌아 들어갈게!'},{at:44,who:'merc',text:'대장님이다! 왕지 어른께서 두 배를 주신댔다!'}],
  pre:[['sys','열흘 뒤. 갈림길 장터. 소서노의 수레 앞에 낯선 상단이 맞은편에 판을 벌이고 있었다.','bg_caravan'],
       ['@sfx','marketmurmur'],
       ['wangji','(부채를 부치며) 소금 한 섬에 조 두 말. 졸본 상단 값의 반이오. 자, 자, 싼 게 좋지 않소?','bg_caravan'],
       ['leon','(굳은 얼굴로) …왕지.','bg_caravan'],
       ['wangji','오호, 왕검성의 역적님께서 이런 산골에 계셨구려. 부루왕 폐하는 편히 잠드셨는지?','bg_caravan'],
       ['sosono','(앞으로 나서며) 남의 장터에 와서 반값 장사라. 밑지는 장사를 하는 건 뒤에 다른 셈이 있다는 뜻이지. 이 골짜기 장사를 끊고, 굶겨서 몰아내겠다?','bg_caravan'],
       ['wangji','(웃으며) 장사를 아는 분이구려. 그럼 말이 통하겠군. …손을 떼시오. 저 역적과 엮이면 졸본 상단도 끝이오.','bg_caravan'],
       ['sosono','졸본 상단은 셈이 맞는 쪽에 걸지. 그리고 난 오늘, 당신이 틀렸다는 데 걸겠어.','bg_caravan'],
       ['wangji','(부채를 접으며) …그렇다면 장사 말고 다른 걸로 셈합시다. 얘들아!']],
  post:[['sys','용병들이 흩어졌다. 왕지의 수레는 이미 골짜기 아래로 사라진 뒤였다.','bg_caravan'],
        ['sosono','(불탄 소금 자루를 걷어차며) 소금 서른 섬. 비싸게 먹혔네. …그래도 장터는 지켰어.','bg_caravan'],
        ['leon','왕지는 부루왕을 죽인 자의 뒤에 있소. 당신까지 노릴 거요.','bg_caravan'],
        ['sosono','이미 노렸지. (주원을 똑바로 보며) 주몽. 내 상단의 길과 재물을 당신 산채에 걸겠어. 장사꾼이 판돈을 거는 건, 이길 쪽을 알아봤을 때뿐이야.','bg_caravan'],
        ['@sfx','coinpour'],
        ['hyeopbo','(작게) …큰손이 들어왔습니다. 병법보다 무서운 게 돈의 길이지요.','bg_caravan'],
        ['@aff',{hyeopbo:1,mari:1,yeonhwa:1}]]},
 b7_7:{...AGE2g,mul:MB7,name:'식량 습격',map:'m_caravan',tint:'night',story:1,node:[330,900],enemyLv:20,count:2,start:'caravanB7',bgm:'sanchae',extraGroups:['ch9'],
  objective:'밤에 현도군 토벌대 선발대의 군량 창고를 덮치세요 — 군량 감독관을 쓰러뜨리면 이겨요',win:'allDead',
  groups:[{at:[500,480],aggro:9999,units:['hy_shield','hy_xbow','hy_xbow']},{at:[1150,560],aggro:9999,units:['hy_lancer','hy_firearch']},
          {at:[860,420],delay:16,units:['hy_shield','hy_firearch','hy_firearch']},{at:[300,480],delay:30,units:['hy_harcher','hy_lancer']},
          {at:[1150,560],delay:44,captain:{cls:'hy_guard',name:'현도군 군량 감독관',hp:3.4,atk:1.15,scale:1.3},units:['hy_guard','hy_xbow']}],
  barks:[{at:'start',who:'hyeopbo',text:'군량만 빼앗으면 토벌대는 열흘을 못 버팁니다. 횃불부터 끄십시오!'},{at:16,who:'punitive',text:'야습이다! 방패를 세워라!'},
         {at:30,who:'mari',text:'(그림자 속에서) 쉿. 뒤쪽 수레는 벌써 내가 풀어 놨어.'},{at:44,who:'oi',text:'감독관이다! 저놈 장부부터 빼앗아!'}],
  pre:[['sys','달 없는 밤. 골짜기 아래 갈림길에 한나라 깃발을 단 수레가 줄지어 있었다. 현도군 토벌대 선발대의 군량이다.','bg_caravan'],
       ['kasha','토벌대 본대는 이틀 뒤에 온다. 선발대가 먼저 길목에 군량을 쌓아 두는 게 한나라 군의 방식이야.','bg_caravan'],
       ['hyeopbo','그 군량이 우리 피란민 백 명의 한 달 양식입니다. 적의 것을 빼앗아 나를 먹이는 것, 병법의 으뜸이지요.','bg_caravan'],
       ['leon','조용히 들어가서, 크게 나온다. 가자.']],
  post:[['sys','군량 수레 스무 대가 산채로 올라갔다. 쓰러진 감독관의 품에서 죽간이 나왔다.','bg_sanchae'],
        ['hyeopbo','(죽간을 읽으며) "토벌대장 엄수, 현도군 창병 오백. 졸본 산채를 불태우고 역적 주몽의 목을 거둘 것." …오백입니다.','bg_sanchae'],
        ['danhwa','우리 쪽은 백도 안 되는데.','bg_sanchae'],
        ['leon','그럼 백이 오백을 막을 목책과, 칼과, 사람이 필요하겠군.','bg_sanchae'],
        ['@aff',{hyeopbo:1,kasha:1,mari:1}]]},
 b7_8:{...AGE2g,mul:MB7,name:'대장간 열기',map:'m_sanchae',story:1,node:[1560,300],enemyLv:20,count:2,start:'sanchaeB7',bgm:'sanchae',survive:100,surviveTxt:'첫 쇳물이 나오기까지',extraGroups:['ch9'],
  objective:'100초 동안 버티세요 — 떠돌이 대장장이 쇠부리가 첫 쇳물을 뽑을 때까지 지키세요 (쇠부리가 쓰러지면 져요)',win:'survive',protectKey:'smith',
  allies:[{at:[860,560],captain:{cls:'cv_porter',name:'떠돌이 대장장이 쇠부리',key:'smith',hp:8,atk:1.1,pt:'p_smith',scale:1.25},units:['cv_porter','cv_porter']},SOSONO7([960,620],['cv_spear','cv_archer'])],
  groups:[{at:[860,300],aggro:9999,units:['hy_lancer','hy_lancer','hy_harcher']},{at:[1300,560],aggro:9999,units:['hy_xbow','hy_xbow','hy_shield']},
          {at:[500,820],delay:20,units:['hy_firearch','hy_firearch','hy_shield','hy_shield']},{at:[860,300],delay:40,units:['hy_lancer','hy_lancer','hy_harcher']},
          {at:[1300,560],delay:60,units:['hy_guard','hy_xbow','hy_firearch']},{at:[500,820],delay:80,captain:{cls:'hy_guard',name:'현도군 백인장',hp:3.6,atk:1.2,scale:1.3},units:['hy_guard','hy_shield','hy_firearch']}],
  barks:[{at:'start',who:'smith',text:'풀무질 멈추면 쇳물이 굳소! 쇳물이 굳으면 창이 안 나와!'},{at:20,who:'hayun',text:'불화살이에요! 대장간 지붕을 노려요!'},
         {at:60,who:'sosono',text:'철 덩이 열 개 값이 이 대장간에 들었어. 지붕 하나 못 지키면 계약 파기다!'},{at:90,who:'smith',text:'나온다… 나온다! 첫 쇳물이다!'}],
  pre:[['sys','산채 한쪽에 진흙 가마가 섰다. 소서노가 데려온 떠돌이 대장장이가 가마에 불을 넣는다.','bg_sanforge'],
       ['@sfx','bellows'],
       ['smith','쇠부리올시다. 마한에서 부여까지 안 가 본 대장간이 없지요. 소서노 마님이 철 덩이를 대 주신다니, 창 백 자루쯤이야.','bg_sanforge'],
       ['sosono','철은 대 주지. 대신 첫 창은 내 호위들 몫이야. 셈은 정확히.','bg_sanforge'],
       ['mari','(망루에서 외치며) 북쪽 능선에 기병! 현도군 척후 본대야! 연기를 봤나 봐!','bg_sanforge'],
       ['leon','불을 끄면 창이 없고, 불을 켜 두면 적이 온다. …켜 둬. 우리가 막는다.'],
       ['sys','버티기 — 100초 동안 쇠부리를 지키세요.']],
  post:[['sys','가마에서 붉은 쇳물이 흘러나왔다. 쇠부리의 망치가 첫 창날을 두드린다.','bg_sanforge'],
        ['@sfx','hammerwood'],
        ['smith','(창날을 들어 보이며) 졸본 쇠, 첫 창이오! 단단하고 날이 섰소!','bg_sanforge'],
        ['oi','(창을 받아 휘둘러 보며) 허, 부여 궁 창보다 낫구먼!','bg_sanforge'],
        ['sys','산채 대장간이 열렸어요!','bg_sanforge'],
        ['@aff',{oi:1,danhwa:1,hayun:1}]]},
 b7_9:{...AGE2g,mul:MB7,name:'첫 병사 모집',map:'m_sanchae',story:1,node:[1230,300],enemyLv:20,count:2,start:'sanchaeB7',bgm:'sanchae',extraGroups:['ch9'],
  objective:'새로 모은 산채 지원병과 함께 현도군 정찰대를 물리치세요',win:'allDead',
  allies:[{at:[960,600],captain:{cls:'cv_spear',name:'산채 지원병 우두머리',key:'recruit',hp:5,atk:1.1,scale:1.2},units:['sword','sword','archer','archer','heavy'],_k:'recruit'}],
  groups:[{at:[860,300],aggro:9999,units:['hy_shield','hy_xbow','hy_xbow']},{at:[1300,560],aggro:9999,units:['hy_lancer','hy_lancer','hy_harcher']},
          {at:[500,820],delay:18,units:['hy_firearch','hy_shield','hy_lancer']},{at:[860,300],delay:34,units:['hy_harcher','hy_lancer','hy_lancer']},
          {at:[1300,560],delay:48,captain:{cls:'hy_guard',name:'현도군 정찰대장',hp:3.4,atk:1.15,scale:1.3},units:['hy_guard','hy_xbow']}],
  barks:[{at:'start',who:'recruit',text:'(창을 꽉 쥐며) 처, 처음입니다! 하지만 도망 안 칩니다!'},{at:18,who:'leon',text:'옆 사람 어깨를 봐라! 대열이 너희 방패다!'},
         {at:34,who:'kasha',text:'제법이군. 사흘 훈련치곤 한나라 신병보다 낫다.'},{at:48,who:'recruit',text:'우리 산채다! 물러서지 마라!'}],
  pre:[['sys','산채 마당. 큰 북이 울리자 피란민 가운데 젊은이들이 하나둘 앞으로 나왔다.','bg_sanchae'],
       ['@sfx','recruitdrum'],
       ['leon','강요는 안 한다. 집을 지키고 싶은 사람만 창을 들어라. 대신 든 창은 끝까지 놓지 마라.','bg_sanchae'],
       ['recruit','하랑에서 왔습니다. 아버지가 곰 부족 민병이었지요. …이번엔 제가 지키겠습니다.','bg_sanchae'],
       ['kasha','(팔짱을 끼고) 창 쥐는 법부터 다시 배워야겠군. 사흘 줘라.','bg_sanchae'],
       ['sys','사흘 뒤. 산채 아래 능선에서 현도군 정찰대가 모습을 드러냈다.','bg_sanchae'],
       ['leon','훈련은 끝났다. 오늘이 첫 싸움이다.']],
  post:[['sys','정찰대가 무너졌다. 지원병들이 서로 어깨를 두드리며 함성을 지른다.','bg_sanchae'],
        ['@sfx','battlecry'],
        ['recruit','이겼다… 우리가 이겼어!','bg_sanchae'],
        ['kasha','(작게, 주원에게) 저 녀석들 눈빛이 달라졌어. 이제 병사다.','bg_sanchae'],
        ['sys','산채 병사가 생겼어요! 이제 아군 병사가 「유랑 산채」 모습으로 바뀌어요.','bg_sanchae'],
        ['sys','그날 밤, 북쪽 골짜기 끝에 횃불이 강물처럼 이어졌다. 현도군 토벌대 오백.','bg_sanchae'],
        ['@aff',{kasha:1,sera:1,elia:1}]]},
 b7_10:{...AGE2g,mul:[2.35,2.4],name:'현도군 토벌대장 엄수',map:'m_sanfort',story:1,node:[1400,250],enemyLv:20,bossLv:22,count:2,start:'fortB7',bgm:'eomsubgm',extraGroups:['ch9'],
  objective:'엄수를 쓰러뜨리세요 — ① 삼연 창격(붉은 선) ② 방패진·불화살(방패병 둘이 지키는 동안 피해 감소, 불화살 원 피하기) ③ 광폭 — 목책 돌파',win:'bossDead',
  allies:[SOSONO7([1000,500],['cv_spear','cv_spear','cv_archer','cv_archer']),{at:[1280,500],captain:{cls:'cv_spear',name:'산채 지원병 우두머리',key:'recruit',hp:5,atk:1.1,scale:1.2},units:['sword','sword','archer','heavy'],_k:'recruit'}],
  groups:[{at:[900,950],aggro:700,captain:{cls:'eomsu',name:'현도군 토벌대장 엄수',hp:4.8,atk:1.2,sheet:'g_eomsu',pt:'p_eomsu',scale:1.32},units:['hy_guard']},
          {at:[500,900],aggro:300,units:['hy_shield','hy_shield','hy_xbow']},{at:[1350,900],aggro:300,units:['hy_lancer','hy_lancer','hy_firearch']},
          {at:[500,900],delay:30,units:['hy_firearch','hy_firearch','hy_shield']},{at:[1350,900],delay:30,units:['hy_lancer','hy_harcher','hy_harcher']}],
  barks:[{at:'start',who:'eomsu',text:'목책 하나로 현도군을 막겠다? 창 끝을 보아라!'},{at:'boss66',who:'eomsu',text:'방패진! 불화살 준비 — 목책을 태워라!'},
         {at:'boss33',who:'eomsu',text:'…이 산채, 보통 놈들이 아니군. 내가 직접 목책을 넘는다!'},{at:'boss15',who:'sosono',text:'주몽! 지금이야, 끝을 내!'}],
  pre:[['sys','새벽. 산채 목책 아래 비탈에 붉은 갑옷의 군대가 늘어섰다. 맨 앞에 붉은 술 달린 긴 창을 든 장수.','bg_sanchae'],
       ['@sfx','horncharge'],
       ['eomsu','현도군 토벌대장 엄수다! 왕검성의 역적 주몽, 그리고 역적을 숨긴 졸본 것들! 목책 문을 열고 나와 무릎을 꿇어라. 그러면 아이들은 살려 주마!','bg_sanchae'],
       ['leon','(목책 위에서) 이 산채는 쫓겨 온 사람들이 세웠다. 쫓아내러 온 사람에게 열어 줄 문은 없다.','bg_sanchae'],
       ['sosono','(깃발창을 세우며) 덧붙여, 이 산채엔 졸본 상단의 판돈이 걸려 있어. 판을 엎으려면 값을 치르고 가.','bg_sanchae'],
       ['eomsu','장사꾼 계집까지… 좋다. 오늘 졸본은 불탄다!','bg_sanchae'],
       ['@sfx','spearthrust']],
  post:[['sys','엄수가 무릎을 꿇었다. 부러진 창이 비탈을 굴러 내려간다. 남은 토벌대가 깃발을 버리고 골짜기 아래로 달아났다.','bg_sanchae'],
        ['eomsu','(피를 뱉으며) 오백이… 백에게. 현도 태수께 뭐라 아뢰나.','bg_sanchae'],
        ['leon','있는 그대로 아뢰시오. 졸본에 산채가 섰고, 쫓겨 온 사람들이 그 산채를 지켰다고.','bg_sanchae'],
        ['eomsu','(쓴웃음) …한나라는 이걸로 끝내지 않는다. 다음엔 오천이다.','bg_sanchae'],
        ['sys','엄수가 부하들의 부축을 받아 물러났다. 산채 안에서 함성이 터졌다.','bg_sanchae'],
        ['@sfx','battlecry'],
        ['sosono','(주원 곁에 서서) 판돈을 건 보람이 있네. …주몽, 다음 판은 더 크게 걸어도 되겠어?','bg_sosonotent'],
        ['leon','다음 판이라니?','bg_sosonotent'],
        ['sosono','(웃으며) 산채로 끝낼 생각은 아니잖아. 졸본에는 부족이 많아. 그 부족들을 묶으면, 산채가 아니라 나라가 되지.','bg_sosonotent'],
        ['@choice','b7_dream','소서노의 말에 뭐라고 대답할까?',[['…나라라. 같이 걸어 봅시다',{aff:{yeonhwa:1,hyeopbo:1}}],['우선 이 사람들부터 지키겠소',{aff:{sera:1,elia:1}}]]],
        ['yeonhwa','(멀리서 둘을 보며, 작게) …셈하는 눈빛이 아니었네요.','bg_sanchae'],
        ['sys','2장 7막 「비류수의 산채」 완료!\n졸본 골짜기에 비류수 산채를 세운 주몽 일행은 소서노와 손을 잡고 토벌대를 물리쳤습니다.\n8막 「범의 결투」는 준비 중이에요. 보조 전투로 계속 장수와 병사를 키울 수 있어요.','bg_sanchae']]},
 s_b7_hunt:{...AGE2g,mul:MB7,name:'골짜기 사냥',map:'m_jolbon',side:1,unlock:'b7_3',node:[420,560],enemyLv:19,count:2,start:'jolbonB7',bgm:'jolbon',extraGroups:['chb2'],
  objective:'골짜기의 짐승을 사냥해 산채 식량을 모으세요',win:'allDead',
  groups:[{at:[560,560],aggro:280,units:['mb2_wolf','mb2_wolf','mb2_wolf']},{at:[1200,460],aggro:280,units:['mb2_deer','mb2_deer','mb2_hawk','mb2_hawk']},
          {at:[860,300],delay:18,units:['mb2_bear','mb2_wolf','mb2_wolf']}],
  pre:[['sys','마리가 골짜기 위쪽을 가리킨다. "피란민이 늘었어. 고기가 필요해."']],post:[['sys','사냥을 마쳤다. 산채 부엌에서 연기가 오른다.']]},
 s_b7_escort:{...AGE2g,mul:MB7,name:'상단 길 호위',map:'m_caravan',side:1,unlock:'b7_6',node:[1100,980],enemyLv:20,count:2,start:'caravanB7',bgm:'sosono',extraGroups:['ch6'],
  objective:'소서노 상단의 수레를 노리는 산적과 용병을 모두 물리치세요',win:'allDead',allies:[SOSONO7([900,560])],
  groups:[{at:[500,480],aggro:300,units:['jb_thug','jb_thug','wm_fire']},{at:[1150,560],aggro:300,units:['wm_xbow','wm_sabre','jb_archer']},
          {at:[860,420],delay:18,units:['wm_brute','wm_sabre','jb_axe','jb_spear']}],
  pre:[['sosono','수레 여섯 대, 남쪽 장터까지. 호위비는 넉넉히 치르지.']],post:[['sosono','셈은 정확히. 수고했어.']]},
});
const B7_IDS=['b7_1','b7_2','b7_3','b7_4','b7_5','b7_6','b7_7','b7_8','b7_9','b7_10'];
B7_IDS.forEach(id=>{BATTLES[id].story=1});
['s_b7_hunt','s_b7_escort'].forEach(id=>{BATTLES[id].side=true});
CHAPTERS.push({jang:2,no:7,name:'비류수의 산채',map:'map_b7',hub:[1480,140],age:'prime',story:B7_IDS.slice(),side:['s_b7_hunt','s_b7_escort'],extraGroups:['ch6','ch9','chb2']});
if(typeof ACT_BOSS!=='undefined')ACT_BOSS.add('b7_10');
(function(){if(typeof lvAtIdx!=='function')return;const base=160;
  B7_IDS.forEach((id,s)=>{BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+s))});BATTLES.b7_10.bossLv=BATTLES.b7_10.enemyLv+2;
  ['s_b7_hunt','s_b7_escort'].forEach(id=>BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+5)-1))})();
(function(){const p=BATTLES.b6_10&&BATTLES.b6_10.post;if(p){const l=p[p.length-1];if(l&&/준비 중/.test(l[1]))l[1]=l[1].replace(/7막 「비류수의 산채」는 준비 중이에요\.[^\n]*/,'이어서 7막 「비류수의 산채」로 가요.')}})();
const _showMapB7=showMap;showMap=function(...a){const r=_showMapB7(...a);try{const ch=CHAPTERS[typeof withTierView==='function'?withTierView(()=>curChapter()):curChapter()];
  if(ch&&ch.jang===2&&ch.no===7&&typeof music==='function')music('jolbon')}catch(e){}return r};

/* ---------- 산채 세우기(4진도) · 산채 병사(9진도) ---------- */
function b7Flags(){try{if(!S||!S.flags)return;if(isCleared('b7_4'))S.flags.sanchae=1;if(isCleared('b7_9'))S.flags.wander=1}catch(e){}}
(function(){const _br=battleRewards;battleRewards=function(win){const id=W&&W.bid;const r=_br(win);
  if(win&&(id==='b7_4'||id==='b7_9')){if(id==='b7_4')S.flags.sanchae=1;else S.flags.wander=1;saveGame()}return r}})();
window.addEventListener('load',()=>setTimeout(b7Flags,600));

/* ---------- 아군 대장 연결 · 소서노의 깃발 · 지원병 모습 ---------- */
const _newBattleB7=newBattle;newBattle=function(id){_newBattleB7(id);const def=BATTLES[id];if(!W||!def)return;
  for(const u of W.units){if(!u.npcAlly)continue;const n=u.bossName;if(n==='상단 여주인 소서노')u.npcGen='sosono'}
  if(id==='b7_9'||id==='b7_10'){for(const u of W.units)if(u.team===0&&!u.gen&&!u.bossName&&u.npcAlly&&ROW.daol[u.cls]!==undefined&&IMG.t_wander)u.sheet='t_wander'}
  if(id==='b7_2'||id==='b7_6')setTimeout(()=>sfx('cartwheel'),700);if(id==='b7_4')setTimeout(()=>sfx('logdrive'),700);
  if(id==='b7_8')setTimeout(()=>sfx('bellows'),700);if(id==='b7_9')setTimeout(()=>sfx('recruitdrum'),700);if(id==='b7_10')setTimeout(()=>sfx('horncharge'),700)};
const _updateB7=update;update=function(dt){_updateB7(dt);try{if(!W||W.over)return;
  for(const u of W.units){if(u.dead||!u.npcAlly||u.npcGen!=='sosono')continue;
    /* 소서노: 12초마다 깃발 — 주변 아군 공격력 +10%, 체력 4% 회복 */
    u.bnT=(u.bnT==null?5:u.bnT)-dt;if(u.bnT<=0){u.bnT=12;u.skillAnim=.5;sfx('buff');if(typeof zoneFx==='function')zoneFx('banner',u.x,u.y,150,1.8,u);if(IMG.fx_s)spFx('fx_s',3,u.x,u.y-40,170,.7,{a:.85});
      for(const a of W.units)if(!a.dead&&a.team===0&&dist(a,u)<260){addBuff(a,'atkPct',10,8,'sosono');a.hp=Math.min(a.maxhp,a.hp+a.maxhp*.04)}}}
}catch(e){}};

/* ---------- 아이템 ---------- */
(function(){const X=[['x_b7_spear','weapon','polearm','엄수의 붉은 술 창',{atkPct:15,armorPen:9,crit:4,aspd:4},'현도군 토벌대장의 긴 창. 세 번 찌르는 데 숨 한 번이면 된다.',5,[0,0]],
  ['x_b7_helm','armor','plate','현도군 청동 투구',{hpPct:10,def:7,dmgRed:4,counter:3},'볼 가리개가 달린 청동 투구. 꼭지에 구멍 난 자리가 있다.',4,[1,0]],
  ['x_b7_banner','weapon','polearm','졸본 상단 깃발창',{atkPct:10,squadAtk:7,goldBonus:6,allAtk:2},'해 무늬 붉은 깃발을 단 창. 상단 호위대장에게 주는 것이다.',4,[2,0]],
  ['r_b7_scale','acc','amulet','소서노의 청동 저울',{goldBonus:10,acc:4,crit:3},'셈이 맞지 않으면 기울어진다는 작은 청동 저울.',4,[3,0]],
  ['r_b7_jade','acc','norigae','곡옥 꿰미',{hpPct:7,regen:7,lifesteal:2},'소서노가 빚 갚음으로 건넨 초록 옥구슬과 곡옥.',4,[0,1]],
  ['r_b7_iron','acc','bracelet','졸본 첫 쇳물 철괴',{def:6,dmgRed:4,lowHpRed:6},'산채 대장간에서 처음 뽑은 쇳물로 만든 손목 철괴.',5,[2,1]]];
  for(const [id,slot,type,name,mods,desc,grade,ic] of X){const B=itemBase(slot,type,18);const m={...mods};
    ITEMS[id]={name,slot,type,grade,price:0,mods:{...B.mods,...m},fixed:m,desc,special:true,ilvl:18,icon:['icons_b7',ic[0],ic[1]]}}})();
CONS.saltbag={name:'졸본 소금 자루',price:180,battle:true,desc:'아군 전체 체력 25% 회복 · 10초 동안 받는 피해 -10%'};
CONS.stakewall={name:'목책 말뚝 묶음',price:240,battle:true,desc:'가까운 적 무리 발밑에 말뚝이 솟아 피해 · 2.5초 동안 묶음'};
const _iconOfB7=iconOf;iconOf=function(id){if(id==='saltbag')return['icons_b7',1,1];if(id==='stakewall')return['icons_b7',3,1];return _iconOfB7(id)};
const _useConsB7=useCons;useCons=function(id){if(id!=='saltbag'&&id!=='stakewall')return _useConsB7(id);
  if(!W||W.over||(S.cons[id]||0)<=0||W.consCd>0)return false;const C=ctrlGen();if(!alive(C))return false;
  if(id==='saltbag'){sfx('heal');if(typeof zoneFx==='function')zoneFx('heal',C.x,C.y,220,1.6,C);W.fx.push({k:'ring',x:C.x,y:C.y-10,t:0,c:'#f4f0e0',r:340});
    for(const a of W.units)if(!a.dead&&a.team===0){a.hp=Math.min(a.maxhp,a.hp+a.maxhp*.25);addBuff(a,'dmgRed',10,10,'salt')}}
  else{const ts=W.units.filter(e=>!e.dead&&e.team===1&&dist(e,C)<250);if(!ts.length)return false;sfx('logdrive');if(typeof zoneFx==='function')zoneFx('spike',C.x,C.y,200,1.3);
    if(IMG.fx_s)spFx('fx_s',1,C.x,C.y-20,230,.7,{a:.9});W.fx.push({k:'ring',x:C.x,y:C.y-10,t:0,c:'#c8a070',r:250});
    for(const e of ts){damage(C,e,atkOf(C)*1.3);addBuff(e,'spd',-95,2.5,'stake')}}
  S.cons[id]--;W.consCd=1.2;saveGame();return true};
const B7_GIFT={b7_2:['r_b7_jade'],b7_6:['r_b7_scale','x_b7_banner'],b7_8:['r_b7_iron'],b7_10:['x_b7_helm']};
const B7_CONS={b7_4:{stakewall:3},b7_6:{saltbag:3},b7_7:{saltbag:2},s_b7_hunt:{saltbag:1},s_b7_escort:{stakewall:1}};
const _battleRewardsB7=battleRewards;battleRewards=function(win){const id=W&&W.bid,first=id&&!isCleared(id);const rep=_battleRewardsB7(win);
  if(win&&first&&B7_GIFT[id]){B7_GIFT[id].forEach(it=>{grantItem(it);rep.drops.push('★ '+ITEMS[it].name)});saveGame()}
  if(win&&B7_CONS[id]&&(first||BATTLES[id].side)){for(const k in B7_CONS[id]){S.cons[k]=(S.cons[k]||0)+B7_CONS[id][k];rep.drops.push(`${CONS[k].name} ×${B7_CONS[id][k]}`)}saveGame()}return rep};
window.addEventListener('load',()=>{try{if(typeof SIG_ITEM!=='undefined')SIG_ITEM.b7_10='x_b7_spear'}catch(e){}});

/* ---------- 보스 단계 ---------- */
Object.assign(BP,{
 b7_10:[{n:'삼연 창격',t:'6초마다 일직선으로 파고들며 세 번 찌릅니다(붉은 선) — 옆으로 비키세요',charge:{every:6,mul:1.5}},
        {n:'방패진 · 불화살',t:'방패병 둘이 지키는 동안 받는 피해 70% 감소 — 방패병부터! 8초마다 불화살 원 3곳',summon:{every:16,list:['hy_shield','hy_firearch','hy_xbow'],max:4},guard:{cls:'hy_shield',n:2},zones:{every:8,n:3,r:85,mul:1.05,col:'#ff7a3a',fx:['fx_s',4]}},
        {n:'광폭 · 목책 돌파',t:'광폭 — 돌격이 빨라지고, 7초마다 발밑에서 말뚝이 솟아요(갈색 원)',berserk:1,charge:{every:5,mul:1.7},zones:{every:7,n:2,r:95,mul:.95,col:'#c8a070',fx:['fx_s',1]}}],
});
if(typeof Z_SFX!=='undefined')Z_SFX.b7_10='spearthrust';
BOSS_UNIQ.eomsu={n:'삼연 창격',d:'붉은 술 창으로 눈 깜짝할 새 세 번 찌릅니다',g:'🔱'};
const _updateB7b=update;update=function(dt){_updateB7b(dt);try{if(!W||W.over||W.bid!=='b7_10')return;const B=W.boss;if(!B||B.dead)return;
  if(B.bp&&B.bp.ch&&!B.bp.ch._fx){B.bp.ch._fx=1;sfx('spearthrust');if(IMG.fx_s)spFx('fx_s',0,B.x,B.y-24,190,.6,{a:.9})}
}catch(e){}};
