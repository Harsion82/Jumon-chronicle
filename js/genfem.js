"use strict";
/* =====================================================================
   여성 장수 5명: 해련 · 솔 · 물결 · 달래 · 소이  (v1, 2026-12-04)
   이야기 합류는 3장(해련 4막 · 솔 5막 · 물결 6막 · 달래 10막) · 4장 2막(소이).
   그전에는 관리자 모드 「장수 영입」으로 데려올 수 있음.
   기술 아이콘 icons_<접두>(4×2): 1줄 기술1·기술2·궁극A·궁극B / 2줄 일반1·일반2·진궁극·특성
   그림이 오기 전에는 비슷한 기존 아이콘으로 보임.
   ===================================================================== */
const FEM={
 haeryeon:{p:'hr',gen:{name:'해련',title:'부여의 방패 왕녀',hp:1250,atk:22,def:16,rng:52,cd:1.1,spd:72,kind:'melee',skill:'cleave',skillName:'방패 내려치기',skillCd:9,wtype:'polearm',atype:'plate',acc:95,eva:4,scale:1.16},
  s2:{k:'frostguard',name:'금빛 방패막',cd:14,desc:'주변 아군 받는 피해 -20%(5초) — 호랑이 방패로 금빛 결계를 펼침'},
  nsk:[{k:'thrust',name:'붉은 술 찌르기',desc:'창으로 앞의 적을 깊게 찌름'},{k:'roar',name:'왕녀의 호령',desc:'적의 기세를 꺾고 주변 적을 끌어당김'}],
  pas:[{name:'왕녀의 방패',mods:{def:3,hpPct:3},d:'해련에게서 180 안의 아군 받는 피해 -6%'},{name:'부여의 피',mods:{dmgRed:2,counter:2},d:'흰 털 찰갑 — 버티는 힘이 남다르다'},{name:'남매의 칼날',mods:{atkPct:2},d:'대소와 맞서는 전투에서 공격력이 오른다'}],
  ae:[95,4],grow:'tank',st:{str:3,agi:1,vit:6,wis:2,spi:3,luk:1},join:{w:'w_polearm1',a:'a_plate1',troops:['heavy','heavy','sword','banner']},
  alias:{hrshield:['royalshield','금와의 방패','모든 아군에게 큰 보호막 — 부여 왕가의 호랑이 방패'],hrwall:['ironwall','부여 방패벽','방패를 겹쳐 세워 주변 아군 받는 피해를 크게 줄임']},
  tru:{name:'진·호랑이 방패 왕녀',cd:58,parts:[['royalshield',4],['oath',4]],desc:'왕가의 방패로 모두를 감싸고, 깃발 아래 맹세 — 아군 보호막 + 공격력 증가·회복'},
  fall:{s1:'cleave',s2:'frostguard',uA:'royalshield',uB:'ironwall',n1:'thrust',n2:'roar',tr:'royalshield',ex:'guard'},
  aura:{r:180,k:'dmgRed',v:6},
  tree:[['방패술',[['방패 손잡이',{def:2}],['찰갑 손질',{hpPct:3}],['내려치기 강화',{skillDmg:8}],['단단한 발',{dmgRed:2}],['부여의 성벽',{hpPct:4,def:3}]],[['방패 들기',{def:1}],['버팀',{hpPct:2}],['반격 자세',{counter:2}],['굳건함',{dmgRed:1}],['호랑이 방벽','barrier','ex',15,{v:28,t:6,r:190}]]],
        ['창술',[['창끝 벼리기',{atkPct:3}],['붉은 술',{crit:2}],['깊게 찌르기',{armorPen:3}],['찌르기 연습',{aspd:2}],['왕녀의 창',{atkPct:4,armorPen:3}]],[['겨눔',{acc:2}],['빠른 손',{aspd:1}],['꿰뚫기',{armorPen:2}],['기세',{critDmg:3}],['창 회오리','nova','s1',8,{r:110,d:54}]]],
        ['왕녀',[['부여의 이름',{squadDef:3}],['백성의 신뢰',{squadHp:3}],['방패막 강화',{skill2Dmg:10}],['왕가의 위엄',{ultCdr:2}],['금와의 딸',{squadDef:4,squadHp:4}]],[['깃발 아래',{squadDef:2}],['보살핌',{squadHp:2}],['함께 선다',{allAtk:.6}],['기다림',{ultCdr:1}],['왕녀의 맹세','rally','uA',16,{h:8,a:8,r:260}]]]]},
 sol:{p:'sl',gen:{name:'솔',title:'동해의 단궁 사수',hp:760,atk:31,def:5,rng:270,cd:1.25,spd:86,kind:'ranged',proj:'arrow',skill:'lb_pierce',skillName:'단궁 관통사',skillCd:8,wtype:'bow',atype:'leather',acc:100,eva:8,scale:1.14},
  s2:{k:'arrowstorm',name:'박달 화살 폭풍',cd:11,desc:'적이 몰린 곳에 3.5초간 단궁 화살을 퍼부음'},
  nsk:[{k:'aim',name:'과녁 꿰기',desc:'멀리 있는 적 하나를 정확히 꿰뚫음'},{k:'sharp',name:'바닷바람 살',desc:'바람을 타고 휘어 날아가는 화살'}],
  pas:[{name:'단궁',mods:{rangePct:4,crit:3},d:'동예의 박달나무 활 — 사거리와 치명타가 오른다'},{name:'파도 읽기',mods:{eva:3,acc:3},d:'솔에게서 260 안의 원거리 아군 공격력 +6%'},{name:'무천의 춤',mods:{aspd:3},d:'하늘에 제사 지내는 춤처럼 쉬지 않고 쏜다'}],
  ae:[100,8],grow:'archer',st:{str:1,agi:6,vit:1,wis:2,spi:2,luk:3},join:{w:'w_bow1',a:'a_leather1',troops:['archer','archer','archer','cav']},
  alias:{slrain:['arrowrain','무천의 화살비','넓은 곳에 화살비를 쏟아 부음'],slpierce:['pierce','단궁 일섬','일직선의 적을 모두 꿰뚫는 한 발']},
  tru:{name:'진·동해 일출',cd:52,parts:[['pierce',4],['arrowrain',4]],desc:'해 뜨는 바다처럼 — 일직선 관통 한 발에 이어 넓은 화살비'},
  fall:{s1:'lb_pierce',s2:'arrowstorm',uA:'arrowrain',uB:'pierce',n1:'aim',n2:'sharp',tr:'arrowrain',ex:'volley'},
  aura:{r:260,k:'atk',v:6,ranged:1},
  tree:[['단궁술',[['활시위',{atkPct:3}],['박달 활대',{rangePct:3}],['관통사 강화',{skillDmg:8}],['쇠 화살촉',{armorPen:3}],['단궁의 달인',{atkPct:4,crit:3}]],[['손끝',{acc:2}],['빠른 살',{aspd:2}],['과녁',{crit:1}],['연사',{skillDmg:4}],['다섯 갈래 살','volley','ex',7,{n:5,d:44,p:'arrow'}]]],
        ['바다',[['바닷바람',{eva:2}],['파도',{critDmg:5}],['폭풍 강화',{skill2Dmg:10}],['물때',{ultCdr:2}],['동해의 딸',{critDmg:8,ultCdr:3}]],[['물새',{eva:1}],['물보라',{critDmg:3}],['갯바위',{def:1}],['밀물',{ultCdr:1}],['물보라 화살','chain','n2',8,{n:4,d:36}]]],
        ['사냥',[['사냥감 냄새',{goldBonus:3}],['과하마',{spd:2}],['큰 짐승',{execute:3}],['사냥 동료',{squadAtk:3}],['동예의 사냥꾼',{execute:5,squadAtk:4}]],[['발자국',{goldBonus:2}],['들판 달리기',{spd:1}],['급소',{crit:1}],['몰이',{squadAtk:2}],['사냥 신호','rally','uA',16,{h:4,a:12,r:260}]]]]},
 mulgyeol:{p:'mg',gen:{name:'물결',title:'나루의 부족장',hp:1000,atk:27,def:10,rng:74,cd:1.2,spd:76,kind:'melee',skill:'storm',skillName:'작살 소용돌이',skillCd:9,wtype:'polearm',atype:'leather',acc:96,eva:5,scale:1.16},
  s2:{k:'spearrush',name:'물살 작살',cd:12,desc:'작살을 던지듯 물살을 타고 돌진 — 길 위의 적에게 피해 + 밀쳐냄'},
  nsk:[{k:'sweep',name:'노 휘두르기',desc:'긴 작살대로 둘레의 적을 쓸어 냄'},{k:'thrust',name:'작살 찌르기',desc:'갈고리 작살로 찔러 끌어당김'}],
  pas:[{name:'강가의 숨',mods:{regen:4,hpPct:3},d:'물결에게서 200 안의 아군 2초마다 체력 1.5% 회복'},{name:'나루지기',mods:{def:2,squadHp:2},d:'배를 지키던 손 — 병사들이 더 오래 버틴다'},{name:'물때를 안다',mods:{cdr:1},d:'밀물과 썰물처럼 기술이 돌아온다'}],
  ae:[96,5],grow:'bruiser',st:{str:4,agi:2,vit:4,wis:2,spi:3,luk:1},join:{w:'w_polearm1',a:'a_leather1',troops:['sword','sword','archer','priest']},
  alias:{mgnet:['snare','나루 그물','넓게 그물을 던져 적을 묶음'],mgflood:['frost','강물 묶기','차가운 강물로 적을 얼려 묶음']},
  tru:{name:'진·강물이 붉다',cd:55,parts:[['frost',4],['snare',4]],desc:'강물을 일으켜 얼리고, 그물로 거둬들인다 — 넓은 빙결 + 그물 속박'},
  fall:{s1:'storm',s2:'spearrush',uA:'snare',uB:'frost',n1:'sweep',n2:'thrust',tr:'frost',ex:'storm'},
  aura:{r:200,k:'heal',v:1.5},
  tree:[['작살',[['갈고리',{atkPct:3}],['긴 자루',{rangePct:3}],['소용돌이 강화',{skillDmg:8}],['미늘',{armorPen:3}],['작살 사냥꾼',{atkPct:4,armorPen:3}]],[['손목',{aspd:1}],['겨눔',{acc:2}],['끌어당김',{crit:1}],['물살',{skillDmg:4}],['물보라 회오리','nova','s1',8,{r:115,d:52}]]],
        ['강',[['강가의 숨',{regen:3}],['물풀 이불',{hpPct:3}],['물살 강화',{skill2Dmg:10}],['물때',{ultCdr:2}],['강의 어머니',{regen:5,hpPct:4}]],[['젖은 옷',{def:1}],['헤엄',{spd:1}],['물안개',{eva:1}],['밀물',{ultCdr:1}],['강물 장막','barrier','uB',15,{v:24,t:6,r:200}]]],
        ['부족장',[['나루 사람들',{squadHp:3}],['노 젓기',{squadAtk:3}],['배 짓기',{squadDef:3}],['부족의 목소리',{allAtk:.8}],['나루의 주인',{squadHp:4,squadAtk:4}]],[['그물 손질',{squadDef:2}],['고기잡이',{goldBonus:2}],['큰 배',{squadHp:2}],['한 노',{allAtk:.5}],['그물 펼치기','chain','uA',8,{n:4,d:34}]]]]},
 dallae:{p:'dr',gen:{name:'달래',title:'반쪽 단검의 검투사',hp:900,atk:33,def:8,rng:48,cd:.85,spd:98,kind:'melee',skill:'spin',skillName:'검투장 회전베기',skillCd:7,wtype:'sword',atype:'light',acc:98,eva:10,scale:1.14},
  s2:{k:'dashstab',name:'가면 벗은 일격',cd:10,desc:'번개처럼 앞으로 돌진하며 길 위의 적을 모두 벰'},
  nsk:[{k:'jab',name:'환두 찌르기',desc:'고리 손잡이 칼로 빠르게 찌름'},{k:'fclaw',name:'반쪽 단검',desc:'허리의 반쪽 청동 단검으로 급소를 노림'}],
  pas:[{name:'검투장의 피',mods:{lifesteal:3,crit:3},d:'체력이 절반 아래면 공격력 +15%'},{name:'가면 검객',mods:{eva:3,aspd:3},d:'한나라 검투장에서 살아남은 몸놀림'},{name:'맞물린 약속',mods:{critDmg:6},d:'주원 곁(240 안)에 있으면 치명타 피해가 더 오른다'}],
  ae:[98,10],grow:'atk',st:{str:5,agi:5,vit:2,wis:1,spi:1,luk:2},join:{w:'w_sword1',a:'a_light1',troops:['sword','sword','cav']},
  alias:{drfury:['frenzy','검투장의 광기','공격속도·공격력이 크게 오르는 광폭'],drmoon:['crescent','반달 베기','앞쪽 넓게 큰 반달 참격']},
  tru:{name:'진·맞물린 단검',cd:50,parts:[['frenzy',4],['crescent',4]],desc:'열 살의 약속을 다시 맞춘 칼 — 광폭 뒤 거대한 반달 참격'},
  fall:{s1:'spin',s2:'dashstab',uA:'frenzy',uB:'crescent',n1:'jab',n2:'fclaw',tr:'crescent',ex:'spin'},
  aura:{lowHp:15},
  tree:[['환두대도',[['칼날 벼리기',{atkPct:3}],['고리 손잡이',{aspd:2}],['회전베기 강화',{skillDmg:8}],['검투사의 급소',{critDmg:6}],['검투장의 여왕',{atkPct:4,critDmg:6}]],[['손목',{aspd:1}],['발놀림',{eva:1}],['피 냄새',{lifesteal:1}],['연속 베기',{skillDmg:4}],['칼바람 회오리','nova','s1',8,{r:105,d:58}]]],
        ['가면',[['그림자',{eva:2}],['한 걸음',{spd:2}],['일격 강화',{skill2Dmg:10}],['숨죽임',{crit:3}],['가면 검객',{eva:4,crit:4}]],[['숨기',{eva:1}],['파고들기',{spd:1}],['노림',{crit:1}],['끝내기',{execute:2}],['그림자 파고들기','blink','s2',9,{d:60}]]],
        ['약속',[['하랑의 기억',{hpPct:3}],['열 살의 단검',{critDmg:4}],['버티는 마음',{lowHpRed:5}],['돌아온 자리',{ultCdr:2}],['다시 맞춘 칼',{hpPct:4,lowHpRed:6}]],[['손잡이 반쪽',{critDmg:2}],['세라에게',{hpPct:2}],['다시 서기',{lowHpRed:2}],['기다림',{ultCdr:1}],['약속의 칼','rally','tr',16,{h:6,a:10,r:220}]]]]},
 soi:{p:'so',gen:{name:'소이',title:'소도의 천군',hp:700,atk:22,def:6,rng:210,cd:1.4,spd:80,kind:'ranged',proj:'note',skill:'song',skillName:'방울 가락',skillCd:9,wtype:'flute',atype:'cloth',acc:95,eva:8,scale:1.14},
  s2:{k:'tempo',name:'팔주령 울림',cd:13,desc:'여덟 방울을 흔들어 주변 아군 8초간 공격력 +15%, 적중 +10'},
  nsk:[{k:'mend',name:'정화수',desc:'다친 아군 하나를 맑은 물로 치료'},{k:'orb',name:'청동 거울 빛',desc:'가슴의 청동 거울로 빛을 쏘아 적을 침'}],
  pas:[{name:'천군',mods:{regen:3},d:'소이에게서 220 안의 아군 2초마다 체력 2% 회복'},{name:'솟대의 새',mods:{eva:3,cdr:1},d:'하늘과 땅을 잇는 새가 지켜 준다'},{name:'소도의 법',mods:{dmgRed:2},d:'들어가선 안 될 땅 — 소이 곁의 적은 기세가 꺾인다'}],
  ae:[95,8],grow:'healer',st:{str:0,agi:2,vit:3,wis:4,spi:5,luk:1},join:{w:'w_flute1',a:'a_cloth1',troops:['priest','priest','archer','sword']},
  alias:{sosanct:['sanct','소도의 결계','넓은 결계로 아군을 지키고 치유함'],solull:['lullaby','방울 자장가','방울 소리로 적을 잠재움']},
  tru:{name:'진·천군의 방울',cd:56,parts:[['sanct',4],['anthem',4]],desc:'하늘에 제사를 올린다 — 결계로 감싸고 행진의 가락으로 북돋움'},
  fall:{s1:'song',s2:'tempo',uA:'sanct',uB:'lullaby',n1:'mend',n2:'orb',tr:'anthem',ex:'song'},
  aura:{r:220,k:'heal',v:2},
  tree:[['방울',[['방울 손질',{atkPct:3}],['맑은 소리',{rangePct:3}],['가락 강화',{skillDmg:8}],['울림',{critDmg:5}],['팔주령의 주인',{atkPct:4,skillDmg:6}]],[['흔들기',{aspd:1}],['소리 겨눔',{acc:2}],['여운',{crit:1}],['큰 울림',{skillDmg:4}],['방울 울림','nova','s2',8,{r:120,d:46}]]],
        ['제사',[['정화수',{regen:3}],['솟대',{eva:2}],['울림 강화',{skill2Dmg:10}],['하늘 제사',{ultCdr:2}],['천군의 몸',{regen:5,ultCdr:3}]],[['맑은 물',{regen:1}],['새의 눈',{eva:1}],['향',{hpPct:2}],['기다림',{ultCdr:1}],['거울 결계','barrier','n2',15,{v:22,t:6,r:200}]]],
        ['소도',[['방울 소리',{squadHp:3}],['신성한 땅',{squadDef:3}],['죄인의 쉼터',{lowHpRed:4}],['모두의 노래',{allAtk:.8}],['소도의 천군',{squadHp:4,squadDef:4}]],[['쉼터',{squadHp:2}],['울타리',{squadDef:2}],['보살핌',{lowHpRed:2}],['한 노래',{allAtk:.5}],['치유의 가락','rally','uA',16,{h:10,a:4,r:260}]]]]},
 choa:{p:'ca',gen:{name:'초아',title:'옥지팡이의 의원',hp:740,atk:20,def:6,rng:210,cd:1.35,spd:80,kind:'ranged',proj:'orb',skill:'song',skillName:'옥빛 치유 파동',skillCd:8,wtype:'flute',atype:'cloth',acc:95,eva:7,scale:1.14},
  s2:{k:'frostguard',name:'약초 연기',cd:13,desc:'약초 연기를 넓게 피워 주변 아군 받는 피해 -20% + 260 안 아군 체력 8% 회복'},
  nsk:[{k:'mend',name:'옥빛 숨결',desc:'주변 아군 체력 6% 회복'},{k:'orb',name:'옥 구슬',desc:'옥빛 구슬로 적을 침'}],
  pas:[{name:'단비',mods:{healBonus:10,regen:3},d:'초아에게서 280 안의 아군 2초마다 체력 2.5% 회복 — 가장 넓은 치유 오라'},{name:'옥의 의원',mods:{healBonus:8},d:'치유량이 크게 오르고, 기술마다 넓은 곳을 한꺼번에 치료한다'},{name:'해의 새',mods:{cdr:1,eva:2},d:'삼족오 머리장식 — 궁극기가 더 자주 돌아온다'}],
  ae:[95,7],grow:'healer',st:{str:0,agi:2,vit:3,wis:4,spi:6,luk:1},join:{w:'w_flute1',a:'a_cloth1',troops:['priest','priest','priest','archer']},
  alias:{carain:['anthem','해의 단비','모든 아군 체력 10% 회복 + 공격속도 증가 — 넓은 땅에 단비가 내림'],cajade:['sanct','옥의 결계','8초간 주변 아군을 매초 회복하는 옥빛 결계']},
  tru:{name:'진·삼족오의 빛',cd:60,parts:[['anthem',4],['echo',4]],desc:'해의 새가 날아올라 — 모든 아군 회복 + 받는 피해 감소 결계'},
  fall:{s1:'song',s2:'frostguard',uA:'anthem',uB:'sanct',n1:'mend',n2:'orb',tr:'anthem',ex:'song'},
  aura:{r:280,k:'heal',v:2.5},
  tree:[['옥빛',[['옥 손질',{healBonus:4}],['맑은 빛',{rangePct:3}],['파동 강화',{skillDmg:8}],['옥의 결',{healBonus:5}],['옥지팡이의 주인',{healBonus:8,skillDmg:6}]],[['손끝',{acc:2}],['숨',{regen:1}],['여운',{healBonus:2}],['큰 파동',{skillDmg:4}],['옥빛 단비','rally','uA',14,{h:14,a:0,r:320}]]],
        ['약초',[['약초 주머니',{regen:3}],['쑥 연기',{hpPct:3}],['연기 강화',{skill2Dmg:10}],['해독',{dmgRed:2}],['아사달의 의술',{regen:5,healBonus:6}]],[['말린 풀',{regen:1}],['향',{hpPct:2}],['붕대',{lowHpRed:2}],['달임',{ultCdr:1}],['약초 장막','barrier','s2',14,{v:24,t:6,r:240}]]],
        ['해의 새',[['새벽',{ultCdr:2}],['햇살',{squadHp:3}],['날갯짓',{eva:2}],['해의 뜻',{allAtk:.6}],['삼족오의 빛',{ultCdr:4,squadHp:4}]],[['아침',{ultCdr:1}],['볕',{squadHp:2}],['깃',{eva:1}],['한낮',{allAtk:.4}],['해 비추기','rally','tr',18,{h:10,a:6,r:300}]]]]},
 hanui:{p:'hn',gen:{name:'하늬',title:'산바람 척후',hp:880,atk:30,def:8,rng:46,cd:.8,spd:112,kind:'melee',skill:'petal',skillName:'쌍검 엇베기',skillCd:7,wtype:'dagger',atype:'leather',acc:98,eva:12,scale:1.14},
  s2:{k:'blink',name:'산바람 걸음',cd:10,desc:'가장 먼 적 뒤로 바람처럼 파고들어 첫 타 치명'},
  nsk:[{k:'gust',name:'바람 베기',desc:'앞으로 짧게 파고들며 벤다'},{k:'petalc',name:'쌍검 휘두르기',desc:'주변 적을 두 칼로 벤다'}],
  pas:[{name:'산바람',mods:{spd:4,eva:3},d:'전투가 시작되면 20초 동안 모든 아군 이동속도 +10%'},{name:'길잡이',mods:{acc:3,crit:2},d:'산길에서 길을 잃는 법이 없다'},{name:'쌍검',mods:{aspd:4},d:'두 칼이 쉬지 않는다'}],
  ae:[98,12],grow:'atk',st:{str:3,agi:7,vit:2,wis:1,spi:1,luk:2},join:{w:'w_dagger1',a:'a_leather1',troops:['cav','cav','archer','sword']},
  alias:{hnstorm:['blossom','칼바람 회오리','주변 적을 8번 연속 벰 — 쌍검의 회오리'],hnmist:['decoy','산안개','안개 속 분신 2개가 적의 공격을 끌어감']},
  tru:{name:'진·하늬바람',cd:52,parts:[['blossom',4],['dance',4]],desc:'서쪽에서 부는 돌풍 — 쌍검 회오리에 이어 번개 같은 검무'},
  fall:{s1:'petal',s2:'blink',uA:'blossom',uB:'decoy',n1:'gust',n2:'petalc',tr:'dance',ex:'blink'},
  aura:{start:{k:'spd',v:10,t:20}},
  tree:[['쌍검',[['칼날 벼리기',{atkPct:3}],['두 손',{aspd:2}],['엇베기 강화',{skillDmg:8}],['급소',{critDmg:6}],['쌍검의 바람',{atkPct:4,aspd:3}]],[['손목',{aspd:1}],['발놀림',{eva:1}],['노림',{crit:1}],['연속 베기',{skillDmg:4}],['칼바람','nova','s1',8,{r:105,d:56}]]],
        ['산바람',[['가벼운 발',{spd:2}],['안개',{eva:2}],['걸음 강화',{skill2Dmg:10}],['숨기',{crit:3}],['하늬바람',{spd:4,eva:4}]],[['바람결',{spd:1}],['그림자',{eva:1}],['파고들기',{crit:1}],['끝내기',{execute:2}],['바람 걸음','blink','s2',9,{d:58}]]],
        ['척후',[['길 찾기',{acc:2}],['발자국',{goldBonus:3}],['매복 읽기',{dmgRed:2}],['척후대',{squadAtk:3}],['산의 눈',{acc:3,squadAtk:4}]],[['나무 타기',{eva:1}],['산나물',{regen:1}],['낌새',{dmgRed:1}],['신호',{squadAtk:2}],['산안개 장막','barrier','uB',15,{v:20,t:5,r:0,eva:20}]]]]},
 /* 강호 — 2장 8막 「범의 결투」 합류 (이름은 FEM이지만 같은 틀을 씀) */
 gangho:{p:'gh',gen:{name:'강호',title:'범 부족의 도끼',hp:1150,atk:31,def:11,rng:50,cd:1.0,spd:86,kind:'melee',skill:'cleave',skillName:'범 발톱 도끼질',skillCd:8,wtype:'sword',atype:'leather',acc:96,eva:7,scale:1.18},
  s2:{k:'tempo',name:'범의 포효',cd:13,desc:'포효로 주변 적을 3초 도발하고, 주변 아군 8초간 공격력 +15%'},
  nsk:[{k:'thrust',name:'박치기 돌진',desc:'머리를 숙이고 들이받아 앞의 적을 꿰뚫음'},{k:'roar',name:'범 가죽 두르기',desc:'범 가죽을 두르고 으르렁 — 주변 적의 눈길을 끌어옴'}],
  pas:[{name:'범의 피',mods:{lifesteal:3,atkPct:2},d:'체력이 절반 아래면 공격력 +15%'},{name:'사냥꾼의 눈',mods:{crit:3,critDmg:4},d:'눈밭에서 짐승의 숨결까지 읽는다'},{name:'형제의 맹세',mods:{hpPct:3,dmgRed:2},d:'곰 부족과 범 부족 — 도끼와 언월도의 맹세'}],
  ae:[96,7],grow:'bruiser',st:{str:6,agi:3,vit:4,wis:1,spi:1,luk:1},join:{w:'w_sword1',a:'a_leather1',troops:['sword','sword','heavy','archer']},
  alias:{ghfury:['frenzy','산군의 분노','산군의 혼이 깃들어 공격속도·공격력이 크게 오름'],ghaxe:['pierce','돌아오는 도끼','던진 도끼가 한 줄의 적을 꿰뚫고 돌아옴']},
  tru:{name:'진·백호의 도끼',cd:54,parts:[['charge',4],['crescent',4]],desc:'백호의 혼과 함께 뛰어들어 — 돌격에 이어 하늘에서 내려찍는 거대한 참격'},
  fall:{s1:'cleave',s2:'horn',uA:'frenzy',uB:'pierce',n1:'thrust',n2:'roar',tr:'crescent',ex:'cleave'},
  aura:{lowHp:15},
  tree:[['도끼',[['도끼날 벼리기',{atkPct:3}],['무거운 손',{armorPen:3}],['도끼질 강화',{skillDmg:8}],['범 발톱',{critDmg:6}],['범 부족의 도끼',{atkPct:4,armorPen:4}]],[['손목',{aspd:1}],['어깨',{atkPct:1}],['급소',{crit:1}],['연속 도끼질',{skillDmg:4}],['도끼 회오리','nova','s1',8,{r:110,d:60}]]],
        ['범의 피',[['두꺼운 가죽',{hpPct:3}],['버티기',{lowHpRed:5}],['포효 강화',{skill2Dmg:10}],['피 냄새',{lifesteal:1.5}],['산군의 피',{hpPct:4,lifesteal:2}]],[['털가죽',{def:1}],['숨 고르기',{regen:1}],['물러서지 않음',{lowHpRed:2}],['되갚기',{counter:2}],['범 가죽 장막','barrier','n2',15,{v:22,t:5,r:0,eva:10}]]],
        ['사냥',[['눈밭 걸음',{spd:2}],['사냥꾼의 눈',{crit:2}],['몰이',{squadAtk:3}],['기다림',{ultCdr:2}],['범 부족 사냥대',{squadAtk:4,crit:3}]],[['발자국',{goldBonus:3}],['몰이꾼',{squadAtk:2}],['덫',{acc:1}],['큰 짐승',{execute:2}],['범의 포효','rally','s2',16,{h:5,a:12,r:240}]]]]},
};
(function(){for(const k of Object.keys(FEM)){const L={['g_'+k]:'png',['p_'+k]:'jpg',['pl_'+k]:'jpg',['st_'+k]:'webp'};for(const n in L){if(ASSET_LIST[n])continue;ASSET_LIST[n]=`assets/${n}.${L[n]}`;const im=new Image();im.onload=()=>{IMG[n]=im};im.src=ASSET_LIST[n]}}})();
(function(){for(const g in FEM){const P=FEM[g];const k='icons_'+P.p;ASSET_LIST[k]=`assets/${k}.png?v=1`;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=ASSET_LIST[k]}})();
const FEM_ICO=[['s1',0,0],['s2',1,0],['uA',2,0],['uB',3,0],['n1',0,1],['n2',1,1],['tr',2,1],['ex',3,1]];
const FEM_ICOMAP={},FEM_FALL={},FEM_ALIAS={};
for(const g in FEM){const P=FEM[g],p=P.p;
  GEN[g]=Object.assign({img:'g_'+g,pt:'p_'+g},P.gen,{skill2:P.s2.k,skill2Name:P.s2.name,skill2Cd:P.s2.cd});
  SKILL2[g]=P.s2;
  NSK[g]=P.nsk.map((n,i)=>({k:n.k,name:n.name,ico:p+'_n'+(i+1),cd:i?8:5,desc:n.desc}));
  PASSIVE[g]=P.pas;
  if(!SPEAK[g])SPEAK[g]=[P.gen.name,'p_'+g];
  if(typeof GEN_AE!=='undefined')GEN_AE[g]=P.ae;
  if(typeof GEN_GROW!=='undefined')GEN_GROW[g]=P.grow;
  if(typeof GEN_BASE_ST!=='undefined')GEN_BASE_ST[g]=P.st;
  JOIN[g]=P.join;ST_KEYS.add(g);
  /* 궁극기 별칭 */
  const keys=Object.keys(P.alias);FEM_ALIAS[g]={};
  for(const a of keys){const [base,nm,ds]=P.alias[a];FEM_ALIAS[g][a]=base;ULT[a]=Object.assign({},ULT[base],{_cdx:1,name:nm});ULT_DESC[a]=ds;if(ULT_SFX[base])ULT_SFX[a]=ULT_SFX[base]}
  GEN_ULTS[g]=[keys[0],keys[1],g+'_true'];
  TRUE_ULT[g+'_true']=P.tru;ULT[g+'_true']={name:P.tru.name,cd:P.tru.cd};ULT_DESC[g+'_true']=P.tru.desc;
  /* 아이콘 칸 */
  const slot={s1:p+'_s1',s2:p+'_s2',uA:keys[0],uB:keys[1],n1:p+'_n1',n2:p+'_n2',tr:g+'_true',ex:p+'_ex'};
  for(const [s,c,r] of FEM_ICO){FEM_ICOMAP[slot[s]]=['icons_'+p,c,r];FEM_FALL[slot[s]]=P.fall[s]}
  P.slot=slot;
}
const _skillIconFEM=skillIcon;skillIcon=function(k,sz=32){const c=FEM_ICOMAP[k];if(!c)return _skillIconFEM(k,sz);
  if(ASSET_LIST[c[0]])return`<i class="ico" style="width:${sz}px;height:${sz}px;image-rendering:auto;border-radius:4px;background-image:url(${ASSET_LIST[c[0]]});background-position:-${c[1]*sz}px -${c[2]*sz}px;background-size:${4*sz}px auto"></i>`;
  return _skillIconFEM(FEM_FALL[k],sz)};
const _actIconFEM=actIcon;actIcon=function(key,id,sz){const P=FEM[key];if(P){if(id==='s1')return skillIcon(P.slot.s1,sz);if(id==='s2')return skillIcon(P.slot.s2,sz)}return _actIconFEM(key,id,sz)};
(function(){const _useUltFEM=useUlt;useUlt=function(u){const A=u&&FEM_ALIAS[u.gen];
  if(A&&!u._forceUlt){const s=S&&S.gens&&S.gens[u.gen];if(s){for(const a in A)if(s.ult===A[a])s.ult=a}const k=genUlt(u);
    if(A[k]){if(u.ultT>0||u.dead||!W||W.over)return false;const rk=ultRank(u.gen,k);if(rk<=0)return false;u._forceUlt=A[k];FORCE_RANK=rk;let r;try{r=_useUltFEM(u)}finally{u._forceUlt=null;FORCE_RANK=0}return r}}
  return _useUltFEM(u)}})();

/* ---------- 특성 트리 ---------- */
for(const g in FEM){const P=FEM[g],p=P.p;
  const EXTRA=P.tree.map(br=>{const E=br[2].slice(0,4);const A=br[2][4];return E.concat([[A[0],A[1],P.slot[A[2]]||A[2],A[3],A[4]]])});
  TAL_EXTRA[g]=EXTRA;
  TREES[g]=P.tree.map((br,b)=>{const o=br[1].map((n,i)=>TN(p+(b+1)+'abcde'[i],n[0],n[1]));const E=EXTRA[b],q=p+(b+1);const A=E[4];const aid=q+'act';
    TALENT_ACT[aid]={name:A[0],kind:A[1],ico:A[2],cd:A[3],P:A[4],gen:g,branch:b};
    const nodes=[TT(o[0].id,o[0].name,o[0].mods,0,5),TT(o[1].id,o[1].name,o[1].mods,0,5),TT(o[2].id,o[2].name,RK(o[2].mods,1.6),1,3),TT(q+'x',E[0][0],E[0][1],1,5),
      TT(o[3].id,o[3].name,RK(o[3].mods,1.6),2,3),TT(q+'y',E[1][0],RK(E[1][1],1.3),2,3,o[2].id),
      Object.assign(TT(aid,'◆ '+A[0],{},3,1),{act:aid,desc:'새 액티브 기술 — 일반스킬 칸(E·F)에 넣어 쓸 수 있어요'}),TT(q+'z',E[2][0],E[2][1],3,5),
      TT(q+'w',E[3][0],RK(E[3][1],1.4),4,3,aid),TT(o[4].id,'★ '+o[4].name,RK(o[4].mods,3),5,1,q+'w')];
    return{name:br[0],nodes}})}

/* ---------- 패시브 효과(오라) ---------- */
const _updateFEM=update;update=function(dt){_updateFEM(dt);try{if(!W||W.over)return;W._femT=(W._femT||0)-dt;if(W._femT>0)return;W._femT=.5;W._femH=(W._femH||0)+1;
  for(const u of W.units){if(u.dead||u.team!==0||!FEM[u.gen])continue;const A=FEM[u.gen].aura;if(!A||(!A.r&&!A.lowHp))continue;
    if(A.lowHp){if(u.hp<u.maxhp*.5)addBuff(u,'atkPct',A.lowHp,.8,'femlow');const L=W.units.find(x=>x.gen==='leon'&&!x.dead);if(L&&dist(L,u)<240)addBuff(u,'crit',8,.8,'femprom');continue}
    for(const a of W.units){if(a.dead||a.team!==0||dist(a,u)>A.r)continue;
      if(A.k==='dmgRed')addBuff(a,'dmgRed',A.v,.8,'fem_'+u.gen);
      else if(A.k==='atk'){if(!A.ranged||a.kind==='ranged')addBuff(a,'atkPct',A.v,.8,'fem_'+u.gen)}
      else if(A.k==='heal'&&W._femH%4===0)a.hp=Math.min(a.maxhp,a.hp+a.maxhp*A.v/100)}}
}catch(e){}};

const _newBattleFEM=newBattle;newBattle=function(id){_newBattleFEM(id);try{if(!W)return;for(const u of W.units){if(u.dead||u.team!==0||!FEM[u.gen])continue;const A=FEM[u.gen].aura;if(!A||!A.start)continue;
  for(const a of W.units)if(!a.dead&&a.team===0)addBuff(a,A.start.k,A.start.v,A.start.t,'fem_start_'+u.gen);pushText(u.x,u.y-70,FEM[u.gen].pas[0].name+'!','#bfe8ff',1)}}catch(e){}};
const _useSkill2FEM=useSkill2;useSkill2=function(u){const r=_useSkill2FEM(u);try{if(r!==false&&u&&u.gen==='choa'&&W&&!W.over){const hb=1+((W.gfin&&W.gfin.choa&&W.gfin.choa.healBonus)||0)/100;
  for(const a of W.units)if(!a.dead&&a.team===0&&dist(a,u)<260)a.hp=Math.min(a.maxhp,a.hp+a.maxhp*.08*hb);if(typeof zoneFx==='function')zoneFx('heal',u.x,u.y,260,1.6,u);W.fx.push({k:'ring',x:u.x,y:u.y-8,t:0,c:'#9fffb0',r:260})}}catch(e){}return r};
