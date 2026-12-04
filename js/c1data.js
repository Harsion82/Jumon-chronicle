"use strict";
/* =====================================================================
   3장 「신단수 아래」 1막 「여우 마을의 부탁」 (c1)
   피란민 천막(초아) · 요호족 전령 · 시든 숲 · 여우불이 꺼진 마을 · 오염된 샘 · 사교도의 의식
   · 월하의 옛 정인 청운 · 정화 의식 호위 · 숲 깊은 곳 사당 · ★흑무녀 야화의 분신 — 초아 합류
   다시 쓰는 그림: m_birch · m_foxvillage · m_foxpen · m_altar · m_sanctum (1장 4막), g_yahwa · g_choa, t_fox · t_mon4
   사교도·숲 짐승 시트(t_cult · t_monc1)가 오기 전까지는 있던 시트를 보랏빛으로 물들여 씀 → C1_SHEET 표만 바꾸면 됨
   ===================================================================== */
(function(){const L={map_c1:'jpg',m_refcamp:'jpg',m_witherwood:'jpg',m_foulspring:'jpg',m_blackgrove:'jpg',
  bg_refcamp:'jpg',bg_witherwood:'jpg',bg_foxdark:'jpg',bg_foulspring:'jpg',bg_blackgrove:'jpg',
  g_cheongun:'png',p_cheongun:'jpg',pl_cheongun:'jpg',st_cheongun:'webp',fx_w:'jpg',icons_c1:'png'};
  for(const k in L){const src=`assets/${k}.${L[k]}`;ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=src}})();

/* ---------- 소리 ---------- */
Object.assign(BGM_FILES,{refcamp:'bgm_c1#3,103.45',witherwoodbgm:'bgm_c1#106.45,213.563',foxsorrow:'bgm_c1#216.563,318.104',yahwabgm:'bgm_c1#321.104,419.696'});
Object.assign(SFXS,{foxcry:['foxcry'],witherwood:['witherwood'],foulspring:['foulspring'],cultchant:['cultchant'],jadechime:['jadechime'],wispwhoosh:['wispwhoosh'],crowflock:['crowflock'],purifybell:['purifybell']});
if(typeof SFX_GAIN!=='undefined')Object.assign(SFX_GAIN,{foxcry:.45,witherwood:.45,foulspring:.4,cultchant:.4,jadechime:.45,wispwhoosh:.4,crowflock:.4,purifybell:.5});

/* ---------- 병종 ---------- */
Object.assign(CLS,{
  /* 흑요석 사교도 */
  cu_zealot:{name:'흑요석 광신도',hp:320,atk:26,def:6,rng:40,cd:.85,spd:88,kind:'melee'},
  cu_priest:{name:'사교 무녀',hp:260,atk:24,def:4,rng:200,cd:1.8,spd:66,kind:'ranged',proj:'orb',splash:34},
  cu_archer:{name:'사교 궁수',hp:250,atk:24,def:4,rng:225,cd:1.5,spd:72,kind:'ranged',proj:'arrow'},
  cu_brute:{name:'쇠사슬 장사',hp:560,atk:29,def:11,rng:70,cd:1.25,spd:66,kind:'melee'},
  cu_hunter:{name:'노예 사냥꾼',hp:380,atk:25,def:8,rng:52,cd:1.1,spd:80,kind:'melee'},
  cu_drum:{name:'사교 북잡이',hp:300,atk:6,def:5,rng:170,cd:2.2,spd:62,kind:'healer',heal:52},
  cu_guard:{name:'흑요석 수호자',hp:560,atk:27,def:13,rng:56,cd:1.3,spd:62,kind:'melee'},
  /* 오염된 숲 짐승 */
  mc_fox:{name:'흑요석 여우',hp:300,atk:25,def:5,rng:42,cd:.8,spd:112,kind:'melee'},
  mc_tree:{name:'시든 나무 정령',hp:520,atk:25,def:11,rng:60,cd:1.4,spd:50,kind:'melee'},
  mc_wisp:{name:'보라 도깨비불',hp:210,atk:21,def:3,rng:190,cd:1.6,spd:90,kind:'ranged',proj:'orb',splash:28},
  mc_crow:{name:'흑요석 까마귀',hp:220,atk:22,def:3,rng:44,cd:.8,spd:120,kind:'melee'},
  mc_toad:{name:'독 두꺼비',hp:420,atk:24,def:8,rng:160,cd:1.8,spd:56,kind:'ranged',proj:'ball',splash:36},
  mc_boar:{name:'흑요석 멧돼지',hp:560,atk:29,def:12,rng:46,cd:1.2,spd:96,kind:'melee'},
  /* 홀린 요호족 */
  hf_sword:{name:'홀린 요호족 무사',hp:340,atk:26,def:8,rng:46,cd:.9,spd:86,kind:'melee'},
  hf_archer:{name:'홀린 요호족 궁수',hp:250,atk:24,def:4,rng:220,cd:1.5,spd:76,kind:'ranged',proj:'arrow'},
  hf_illus:{name:'홀린 환술사',hp:240,atk:24,def:3,rng:190,cd:1.8,spd:72,kind:'ranged',proj:'orb',splash:30},
  hf_spear:{name:'홀린 요호족 창잡이',hp:330,atk:26,def:7,rng:60,cd:1.05,spd:80,kind:'melee'},
  /* 이름 있는 이들 */
  cheongun:{name:'홀린 수호 무사 청운',hp:520,atk:36,def:12,rng:52,cd:.75,spd:104,kind:'melee'},
  yahwa_sh:{name:'흑무녀 야화의 분신',hp:520,atk:38,def:12,rng:220,cd:1.3,spd:80,kind:'ranged',proj:'orb',splash:46},
});
/* 시트 표: [시트, 줄, 몬스터 시트인지, 보랏빛 물들이기] */
const C1_SHEET={
  cu_zealot:['t_fox',6,0,1],cu_priest:['t_redclaw',4,0,0],cu_archer:['t_redclaw',2,0,0],cu_brute:['t_redclaw',3,0,0],cu_hunter:['t_hunter',2,0,1],cu_drum:['t_tiger',5,0,1],cu_guard:['t_redclaw',6,0,1],
  mc_fox:['t_mon4',1,1,0],mc_tree:['t_mon4',2,1,1],mc_wisp:['t_mon4',0,1,1],mc_crow:['t_mon3',2,1,1],mc_toad:['t_mon2',2,1,1],mc_boar:['t_mon3',3,1,1],
  hf_sword:['t_fox',0,0,1],hf_archer:['t_fox',1,0,1],hf_illus:['t_fox',2,0,1],hf_spear:['t_fox',5,0,1]};
/* 새 시트가 들어오면: t_cult 0~6, t_monc1 0~5 */
(function(){const N={t_cult:['cu_zealot','cu_priest','cu_archer','cu_brute','cu_hunter','cu_drum','cu_guard'],t_monc1:['mc_fox','mc_tree','mc_wisp','mc_crow','mc_toad','mc_boar']};
  for(const sh in N){const im=new Image();im.onload=()=>{IMG[sh]=im;ASSET_LIST[sh]=`assets/${sh}.png`;N[sh].forEach((c,i)=>{C1_SHEET[c]=[sh,i,sh==='t_monc1'?1:0,0]})};im.src=`assets/${sh}.png?v=1`}})();
Object.assign(UNIT_R,{cu_brute:23,cu_guard:24,mc_tree:26,mc_boar:24,mc_toad:23,cheongun:22,yahwa_sh:24});
Object.assign(CLS_INFO,{
  cu_zealot:{role:'근접',desc:'흑요석 단검을 든 광신도.'},cu_priest:{role:'원거리',desc:'흑요석 지팡이로 저주 구슬을 던져요.'},cu_archer:{role:'원거리',desc:'보라 독화살을 쏴요.'},
  cu_brute:{role:'돌격',desc:'주먹에 쇠사슬을 감은 장사.'},cu_hunter:{role:'근접',desc:'그물과 몽둥이를 든 노예 사냥꾼.'},cu_drum:{role:'치유',desc:'북을 쳐 사교도들을 일으켜요 — 먼저 노리세요.'},cu_guard:{role:'돌격',desc:'흑요석 갑옷의 수호자. 아주 단단해요.'},
  mc_fox:{role:'근접',desc:'흑요석에 물든 여우. 빨라요.'},mc_tree:{role:'돌격',desc:'시든 자작나무 정령. 느리지만 질겨요.'},mc_wisp:{role:'원거리',desc:'보랏빛 도깨비불.'},
  mc_crow:{role:'근접',desc:'흑요석 깃털의 까마귀 떼.'},mc_toad:{role:'원거리',desc:'보라 독침을 뱉는 두꺼비.'},mc_boar:{role:'돌격',desc:'흑요석 엄니의 멧돼지. 돌진이 아파요.'},
  hf_sword:{role:'근접',desc:'흑요석에 홀린 요호족. 쓰러뜨리면 깨어나요.'},hf_archer:{role:'원거리',desc:'홀린 요호족 궁수.'},hf_illus:{role:'원거리',desc:'홀린 요호족 환술사.'},hf_spear:{role:'근접',desc:'홀린 요호족 창잡이.'},
  cheongun:{role:'보스',desc:'흑요석에 홀린 요호족 수호 무사. 월하의 옛 정인.'},yahwa_sh:{role:'보스',desc:'흑무녀 야화가 남긴 그림자.'},
});
const _makeUnitC1=makeUnit;makeUnit=function(o){const u=_makeUnitC1(o);const c=o.cls;
  if(!o.gen&&c&&C1_SHEET[c]){const [sh,row,mon,f]=C1_SHEET[c];u.sheet=sh;u.row=row;u.mon=!!mon;if(f&&typeof HOLD_FILT!=='undefined')u.filt=HOLD_FILT;else delete u.filt}
  return u};

/* ---------- 대화 인물 ---------- */
Object.assign(SPEAK,{cheongun:['청운','p_cheongun'],foxchild:['요호족 전령 꼬마 여우',null],foxelder:['요호족 촌장',null],cultist:['흑요석 사교도',null],refugee:['피란민',null]});
ST_KEYS.add('cheongun');

/* ---------- 시작 위치 ---------- */
const SPC1=(x,y)=>[[x,y],[x+48,y-20],[x-48,y+20],[x+62,y+27],[x-14,y-48],[x+103,y],[x-82,y-27],[x+27,y+62],[x-55,y+68],[x+116,y+48]];
const P4=(x,y)=>[Math.round(x*.6836),Math.round(y*.6836)];
Object.assign(START,{refcampC1:SPC1(889,830),witherC1:SPC1(861,1030),springC1:SPC1(848,1030),groveC1:SPC1(875,990)});
const MC1=[2.9,2.95];const AGEC1={age:'prime'};
const CHOA_C1=(at,units,hp)=>({at,captain:{cls:'choa_npc',name:'의원 초아',key:'choa1',hp:hp||6.5,atk:1,sheet:'g_choa',pt:'p_choa',scale:1.12},units:units||['cv_spear','cv_archer'],_k:'choa1'});

/* ---------- 3장 1막 전투 ---------- */
Object.assign(BATTLES,{
 k1_1:{...AGEC1,mul:MC1,name:'부상병 돌보기',map:'m_refcamp',story:1,node:[233,900],enemyLv:27,count:2,start:'refcampC1',bgm:'refcamp',extraGroups:[],
  objective:'피란민 천막을 덮친 한나라 추격대를 물리치세요 — 다친 사람을 돌보는 초아를 지켜요 (초아가 쓰러지면 져요)',win:'allDead',protectKey:'choa1',
  allies:[CHOA_C1([889,700])],
  groups:[{at:[861,205],aggro:9999,units:['hy_lancer','hy_lancer','hy_harcher']},{at:[1162,765],aggro:9999,units:['ha_halberd','hy_xbow','hy_xbow']},
          {at:[861,205],delay:16,units:['ha_cav','ha_cav','hy_harcher']},{at:[600,250],delay:30,units:['cu_hunter','cu_hunter','cu_zealot']},
          {at:[861,205],delay:44,captain:{cls:'ha_cav',name:'한나라 추격대장 매발톱',hp:3.4,atk:1.15,scale:1.3},units:['ha_halberd','hy_harcher','cu_hunter']}],
  barks:[{at:'start',who:'choa',text:'(부상병의 상처를 누르며) 저는 여기서 못 움직여요! 이 사람 피가 멈추지 않아요!'},{at:16,who:'kasha',text:'한나라 기병이다. 강을 건너서까지 쫓아오다니!'},
         {at:30,who:'mari',text:'노예 사냥꾼까지 섞였어! 피란민을 잡아가려는 거야!'},{at:44,who:'hansoldier',text:'역적 무리를 쓸어 버려라! 계집 의원도 끌고 가!'}],
  pre:[['@video','vid_c1_open'],
       ['sys','3장 「신단수 아래」\n\n왕검성이 무너진 지 열흘. 대동강을 건넌 피란민들은 산채로 가는 숲가에 천막을 쳤다. 진달래가 피기 시작한 숲이었다.','bg_refcamp'],
       ['@sfx','jadechime'],
       ['sys','천막마다 다친 사람이 누워 있었다. 그 사이를 초록 옥을 단 지팡이를 든 의원이 쉬지 않고 오갔다.','bg_refcamp'],
       ['choa','다음 분! 화살이 박힌 사람은 저쪽으로, 열이 나는 아이는 이쪽으로요.','bg_refcamp'],
       ['yeonhwa','(약초 바구니를 내려놓으며) 사흘째 한숨도 안 주무셨대요.','bg_refcamp'],
       ['choa','(웃으며) 의원은 다친 사람이 다 나으면 자요. …아, 그 사람도 이리로. 한나라 병사지만 다리가 부러졌어요.','bg_refcamp'],
       ['kasha','(얼굴을 굳히며) 그 병사가 어제 누구를 찔렀는지 알아? 왕검성 성문 앞에서.','bg_refcamp'],
       ['choa','(눈도 들지 않고) 알아요. 그래도 의원은 갑옷 색을 보고 치료하지 않아요.','bg_refcamp'],
       ['@sfx','cavalrycharge'],
       ['hanui','(망루 대신 나무 위에서 외치며) 말발굽 소리! 강 쪽에서 기병이 와!'],
       ['leon','천막을 지킨다! 초아를 지켜!']],
  post:[['sys','추격대가 물러갔다. 천막 사이로 다시 약초 달이는 냄새가 퍼졌다.','bg_refcamp'],
        ['kasha','(포로가 된 한나라 병사를 내려다보며) …이 녀석, 아까 초아를 지키겠다고 몸으로 막았어. 자기 편 화살을.','bg_refcamp'],
        ['choa','치료받은 사람은 은혜를 잊지 않아요. 갑옷 색이 달라도.','bg_refcamp'],
        ['kasha','(한참 침묵하다) …나도 한나라 갑옷을 입었던 사람이지. 네 말, 기억해 두마.','bg_refcamp'],
        ['@sfx','foxcry'],
        ['sys','그때, 숲 쪽에서 작은 여우 한 마리가 비틀거리며 뛰어왔다. 꼬리 끝에 피가 묻어 있었다. 여우는 월하의 발치에 쓰러지더니 작은 아이의 모습으로 변했다.','bg_refcamp'],
        ['foxchild','(숨을 몰아쉬며) 월하 언니…! 숲이… 숲이 시들어요. 여우불이 하나씩 꺼지고 있어요…!','bg_refcamp'],
        ['wolha','(아이를 끌어안으며, 웃음기 없는 얼굴로) …곰 도련님. 이번엔 내가 부탁할게.','bg_refcamp'],
        ['@aff',{kasha:1,yeonhwa:1,wolha:1}]]},
 k1_2:{...AGEC1,mul:MC1,name:'요호족 전령',map:'m_birch',story:1,node:[440,770],enemyLv:27,count:2,start:'birchSW',bgm:'witherwoodbgm',extraGroups:['ch4'],
  objective:'전령 꼬마 여우를 쫓아온 사교도와 흑요석 짐승을 물리치세요',win:'allDead',
  groups:[{at:P4(1250,850),aggro:9999,units:['mc_fox','mc_fox','mc_fox']},{at:P4(1900,420),aggro:9999,units:['cu_zealot','cu_zealot','cu_archer']},
          {at:P4(1350,1280),delay:16,units:['mc_crow','mc_crow','mc_crow']},{at:P4(2250,120),delay:30,units:['cu_hunter','cu_hunter','cu_priest']},
          {at:P4(1900,420),delay:44,captain:{cls:'cu_brute',name:'사교 사냥꾼 쇠손',hp:3.4,atk:1.15,scale:1.3},units:['mc_fox','cu_archer','cu_zealot']}],
  barks:[{at:'start',who:'wolha',text:'(눈이 금빛으로 변하며) 여우를 사냥하던 놈들 냄새야. 또 왔구나.'},{at:16,who:'hayun',text:'까마귀 떼예요! 눈에 보랏빛이… 저것도 흑요석이에요!'},
         {at:30,who:'cultist',text:'꼬리 달린 년들을 잡아라! 흑무녀님께 바칠 제물이다!'},{at:44,who:'foxchild',text:'저 사람이에요! 우리 오빠들을 끌고 간 사람!'}],
  pre:[['sys','자작나무 숲. 1장에서 월하를 처음 만났던 곳이었다. 그런데 나무 사이로 낯선 발자국과 검은 깃털이 흩어져 있었다.','bg_birch'],
       ['@sfx','crowflock'],
       ['foxchild','(월하의 치맛자락을 붙잡고) 검은 옷 사람들이 샘에 돌을 넣었어요. 그 뒤로 숲이 시들고, 어른들이 이상해졌어요.','bg_birch'],
       ['wolha','이상해졌다니?','bg_birch'],
       ['foxchild','눈이 보라색이 되고… 서로 싸워요. 청운 오빠도…','bg_birch'],
       ['wolha','(얼굴이 하얘지며) …청운이?','bg_birch'],
       ['sera','(작게) 청운이 누군데?','bg_birch'],
       ['wolha','(대답 대신 앞으로 걸어 나가며) …가자. 쫓아온 놈들부터.']],
  post:[['sys','쇠손이 쓰러지자 사교도들이 흩어졌다. 그의 품에서 흑요석 조각이 든 주머니가 나왔다.','bg_birch'],
        ['yeonhwa','(조각을 살피며) 설산과 범 부족에서 본 것과 같은 흑요석이에요. 왕지의 사교가 여기까지…','bg_birch'],
        ['leon','월하. 청운이라는 사람, 말해 줄 수 있어?','bg_birch'],
        ['wolha','(한참 숲을 바라보다가) …요호족 수호 무사. 어릴 때부터 날 지켜 주던 오라버니. 그리고… 내가 숲을 떠나기 전에 혼인을 약속했던 사람.','bg_birch'],
        ['sera','(놀라서 입을 막으며) 혼인…!','bg_birch'],
        ['wolha','(억지로 웃으며) 놀랐지? 여우도 사랑은 해. …그러니 서두르자, 곰 도련님.','bg_birch'],
        ['@aff',{wolha:2,hayun:1}]]},
 k1_3:{...AGEC1,mul:MC1,name:'시든 숲',map:'m_witherwood',story:1,node:[650,720],enemyLv:27,count:2,start:'witherC1',bgm:'witherwoodbgm',extraGroups:[],
  objective:'흑요석에 시든 숲을 지나세요 — 나무 정령과 도깨비불을 모두 물리쳐요',win:'allDead',
  groups:[{at:[861,314],aggro:9999,units:['mc_tree','mc_wisp','mc_wisp']},{at:[478,615],aggro:9999,units:['mc_fox','mc_fox','mc_wisp']},
          {at:[1230,547],delay:16,units:['mc_tree','mc_tree','mc_crow','mc_crow']},{at:[861,314],delay:30,units:['mc_wisp','mc_wisp','mc_wisp','mc_boar']},
          {at:[478,615],delay:44,captain:{cls:'mc_tree',name:'시든 고목 정령',hp:3.4,atk:1.15,scale:1.5},units:['mc_tree','mc_wisp','mc_fox']}],
  barks:[{at:'start',who:'yeonhwa',text:'땅속에 보라색 핏줄이… 숲 전체가 앓고 있어요.'},{at:16,who:'seolhwa',text:'(칼을 털며) 나무가 걸어와요! 베어도 금방 다시 일어나요!'},
         {at:30,who:'wolha',text:'도깨비불이 보라색이야… 원래는 파랗게 우리 길을 비춰 주던 불인데.'},{at:44,who:'leon',text:'저 큰 고목이 숲의 숨통을 쥐고 있다!'}],
  pre:[['sys','숲 깊이 들어갈수록 나무들이 하얗게 죽어 있었다. 땅 위로 보랏빛 핏줄 같은 것이 기어가고 있었다.','bg_witherwood'],
       ['@sfx','witherwood'],
       ['choa','(따라오며) 저도 갈게요. 사람이 다치는 곳에는 의원이 있어야 하니까요.','bg_witherwood'],
       ['kasha','…다치지 마라. 네가 다치면 고칠 사람이 없어.','bg_witherwood'],
       ['choa','(살짝 웃으며) 걱정해 주시는 거예요?','bg_witherwood'],
       ['kasha','(고개를 돌리며) 계산이다.']],
  post:[['sys','고목 정령이 무너지자 땅속 보랏빛이 조금 흐려졌다. 그 자리에서 작은 새싹 하나가 고개를 들었다.','bg_witherwood'],
        ['choa','(새싹을 살피며) 살아날 수 있어요. 독의 뿌리만 찾으면.','bg_witherwood'],
        ['foxchild','마을이 바로 저 앞이에요. 그런데… 밤인데 불이 하나도 안 보여요.','bg_witherwood'],
        ['@aff',{choa:1,kasha:1,seolhwa:1}]]},
 k1_4:{...AGEC1,mul:MC1,name:'여우불이 꺼진 마을',map:'m_foxvillage',tint:'night',story:1,node:[834,615],enemyLv:27,count:2,start:'foxvC',bgm:'foxsorrow',extraGroups:['ch4'],
  objective:'흑요석에 홀린 요호족을 쓰러뜨려 깨우세요 — 죽이지 않고 쓰러뜨리면 정신을 차려요',win:'allDead',
  groups:[{at:P4(1260,1620),aggro:9999,units:['hf_sword','hf_sword','hf_archer']},{at:P4(2500,800),aggro:9999,units:['hf_spear','hf_spear','hf_illus']},
          {at:P4(800,950),delay:16,units:['hf_illus','hf_illus','mc_wisp','mc_wisp']},{at:P4(1260,1620),delay:30,units:['hf_sword','hf_spear','cu_priest']},
          {at:P4(2500,800),delay:44,captain:{cls:'hf_sword',name:'홀린 요호족 촌장 백발',hp:3.6,atk:1.1,scale:1.3},units:['hf_archer','hf_illus','cu_drum']}],
  barks:[{at:'start',who:'wolha',text:'(목소리가 떨리며) 다들… 나야, 월하야! 나 몰라?'},{at:16,who:'elia',text:'(활을 내리며) 쏘기 싫어요… 저 사람들 눈이 울고 있어요.'},
         {at:30,who:'yeonhwa',text:'사교 무녀가 뒤에서 주문을 걸고 있어요! 무녀부터!'},{at:44,who:'foxelder',text:'(보라 눈으로) 꼬리를… 바쳐라… 흑무녀님께…'}],
  pre:[['sys','요호족 마을. 집집마다 걸려 있던 등불이 모두 꺼져 있었다. 길 한가운데 여우 장승만 우두커니 서 있었다.','bg_foxdark'],
       ['@sfx','foxcry'],
       ['sys','어둠 속에서 보랏빛 눈들이 하나둘 떠올랐다. 꼬리 달린 사람들이 칼과 활을 들고 천천히 다가왔다.','bg_foxdark'],
       ['wolha','(한 걸음 나서며) …촌장님. 저예요. 월하. 다들 왜 이래요…','bg_foxdark'],
       ['foxelder','(무표정하게) …숲의 주인은… 흑무녀님이시다…','bg_foxdark'],
       ['leon','죽이지 마라. 쓰러뜨리기만 해. 흑요석 기운이 빠지면 돌아온다. 범 부족 때처럼.'],
       ['wolha','(눈물을 훔치며 손에 여우불을 피워 올리며) …미안해요, 촌장님. 조금만 아프게 할게요.']],
  post:[['sys','마지막 요호족이 쓰러지자 마을 곳곳에서 작은 파란 불빛이 하나둘 되살아났다.','bg_foxdark'],
        ['@sfx','jadechime'],
        ['foxelder','(머리를 감싸 쥐며) …월하냐? 내가… 무슨 짓을…','bg_foxdark'],
        ['wolha','(촌장을 안으며) 괜찮아요. 다 꿈이에요. 나쁜 꿈.','bg_foxdark'],
        ['foxelder','(떨리는 손으로 숲속을 가리키며) 샘이다… 신령한 샘물을 마신 날부터 머리가 흐려졌어. 그리고 청운이… 청운이 사교도들을 막겠다고 혼자 샘으로 갔다가… 돌아오지 않았다.','bg_foxdark'],
        ['@aff',{wolha:1,elia:1,yeonhwa:1}]]},
 k1_5:{...AGEC1,mul:MC1,name:'오염된 샘',map:'m_foulspring',story:1,node:[1031,562],enemyLv:28,count:2,start:'springC1',bgm:'witherwoodbgm',extraGroups:[],
  objective:'신령한 샘에 흑요석을 넣는 사교도들을 물리치세요 — 초아가 샘물을 살펴요 (초아가 쓰러지면 져요)',win:'allDead',protectKey:'choa1',
  allies:[CHOA_C1([848,960],null,11)],
  groups:[{at:[848,520],aggro:9999,units:['cu_priest','cu_priest','cu_zealot']},{at:[410,615],aggro:9999,units:['cu_archer','cu_archer','mc_toad']},
          {at:[1367,615],delay:16,units:['cu_zealot','cu_zealot','mc_toad','cu_drum']},{at:[410,615],delay:30,units:['cu_brute','cu_hunter','cu_archer']},
          {at:[848,520],delay:44,captain:{cls:'cu_priest',name:'샘을 더럽힌 사교 무녀 독방울',hp:3.6,atk:1.15,scale:1.3},units:['cu_guard','cu_priest','mc_toad']}],
  barks:[{at:'start',who:'cultist',text:'흑무녀님의 돌을 더 넣어라! 숲이 다 시들 때까지!'},{at:16,who:'choa',text:'(샘물을 손에 떠서 냄새를 맡으며) …이건 그냥 흑요석이 아니에요. 갈아서 풀어 놓은 독이에요!'},
         {at:30,who:'hyeopbo',text:'두꺼비가 독을 뱉습니다! 줄을 넓게 서세요!'},{at:44,who:'cultist',text:'독방울 님이시다! 의원 계집을 막아!'}],
  pre:[['sys','숲 한가운데 신령한 샘. 원래는 하늘빛으로 맑던 물이 보랏빛으로 탁해져 있었다. 물속에 검은 돌들이 박혀 있었다.','bg_foulspring'],
       ['@sfx','foulspring'],
       ['wolha','(샘가에 무릎을 꿇으며) …요호족이 처음 태어났다는 샘이야. 어릴 때 청운이랑 여기서 물장구를 쳤는데.','bg_foulspring'],
       ['choa','(지팡이를 샘가에 기대 놓고) 물을 좀 볼게요. 시간이 필요해요. 저를 지켜 주세요.','bg_foulspring'],
       ['@sfx','cultchant'],
       ['sera','(칼을 뽑으며) 주문 소리! 나무 뒤에서 사교도들이 와!']],
  post:[['sys','샘을 지키던 사교도들이 쓰러졌다. 초아가 물 한 바가지를 떠서 햇빛에 비춰 보았다.','bg_foulspring'],
        ['choa','(진지하게) 흑요석을 곱게 갈아서 물에 풀었어요. 마시면 처음엔 머리가 맑아지는 것 같다가, 점점 다른 사람 목소리가 들려요. 흑무녀의 목소리겠죠.','bg_foulspring'],
        ['yeonhwa','범 부족의 흑요석 술이랑 같은 수법이에요. 고칠 수 있어요?','bg_foulspring'],
        ['choa','(옥지팡이를 쥐며) 정화 의식을 하면 돼요. 맑은 물을 부르는 노래를 백을 셀 동안 끊지 않고 불러야 해요. 그런데… 의식을 하는 동안 저는 아무것도 못 해요.','bg_foulspring'],
        ['leon','지켜 줄게. 그 전에, 사교도들이 이 독을 어디서 가져오는지부터 막자.','bg_foulspring'],
        ['foxchild','(숲 저쪽을 가리키며) 저쪽 돌 제단이에요! 밤마다 검은 옷 사람들이 거기 모여서 노래해요!','bg_foulspring'],
        ['@aff',{choa:2,yeonhwa:1,sera:1}]]},
 k1_6:{...AGEC1,mul:MC1,name:'사교도의 의식',map:'m_altar',tint:'night',story:1,node:[1215,487],enemyLv:28,count:2,start:'altarS',bgm:'witherwoodbgm',extraGroups:['ch4'],
  objective:'제단에서 흑요석 독을 만드는 사교도의 의식을 깨뜨리세요 — 사교 무녀와 북잡이를 먼저!',win:'allDead',
  groups:[{at:P4(1250,700),aggro:9999,units:['cu_priest','cu_priest','cu_drum']},{at:P4(600,1100),aggro:9999,units:['cu_zealot','cu_zealot','cu_archer']},
          {at:P4(1950,1000),delay:16,units:['cu_brute','cu_guard','cu_archer']},{at:P4(1250,950),delay:30,units:['cu_zealot','cu_zealot','cu_drum','mc_wisp']},
          {at:P4(1250,700),delay:44,captain:{cls:'cu_guard',name:'제단 지기 검은바위',hp:3.8,atk:1.15,scale:1.35},units:['cu_priest','cu_brute','cu_drum']}],
  barks:[{at:'start',who:'cultist',text:'의식을 멈추지 마라! 흑무녀님의 그림자가 오신다!'},{at:16,who:'gangho',text:'(도끼를 들며) 범 부족을 망친 그 노래다. 듣기만 해도 화가 난다!'},
         {at:30,who:'choa',text:'북소리가 독을 불러요! 북잡이를 먼저 쓰러뜨려요!'},{at:44,who:'cultist',text:'검은바위 님! 제단을 지키소서!'}],
  pre:[['sys','숲속 돌 제단. 보랏빛 불꽃 둘레로 검은 옷의 사교도들이 북을 치며 노래하고 있었다. 제단 위 맷돌에서 흑요석 가루가 흘러내렸다.','bg_altar'],
       ['@sfx','cultchant'],
       ['hyeopbo','(낮게) 독을 만드는 맷돌입니다. 저걸 부수면 샘에 더는 독이 들어가지 않습니다.','bg_altar'],
       ['gangho','범 부족에서 본 놈들이랑 똑같군. 이번엔 숲까지 팔아먹으려고.','bg_altar'],
       ['leon','의식을 깨뜨린다. 북부터!']],
  post:[['sys','강호가 맷돌을 내리쳐 두 동강을 냈다. 보랏빛 불꽃이 꺼지자 숲 전체가 한숨을 쉬듯 바람이 불었다.','bg_altar'],
        ['@sfx','obsidiancrack'],
        ['cultist','(쓰러진 채 웃으며) 늦었다… 청운은 이미 흑무녀님의 칼이 되었다. 여우 우리에서… 너희를 기다리고 있지…','bg_altar'],
        ['wolha','(사교도의 멱살을 잡으며) …뭐라고?','bg_altar'],
        ['@aff',{gangho:1,hyeopbo:1}]]},
 k1_7:{...AGEC1,mul:MC1,name:'월하의 옛 정인',map:'m_foxpen',tint:'night',story:1,node:[930,660],enemyLv:28,count:2,start:'penS',bgm:'foxsorrow',extraGroups:['ch4'],
  objective:'흑요석에 홀린 청운을 쓰러뜨려 깨우세요 — 청운이 쓰러지면 이겨요',win:'boss',
  groups:[{at:P4(1250,700),aggro:600,captain:{cls:'cheongun',name:'홀린 수호 무사 청운',hp:5.2,atk:1.05,sheet:'g_cheongun',pt:'p_cheongun',scale:1.15},units:['hf_sword','hf_sword']},
          {at:P4(600,600),aggro:9999,units:['cu_zealot','cu_zealot','cu_archer']},{at:P4(1950,620),aggro:9999,units:['cu_priest','mc_fox','mc_fox']},
          {at:P4(1250,400),delay:25,units:['hf_spear','hf_illus','cu_drum']}],
  barks:[{at:'start',who:'cheongun',text:'(보라 눈으로) …월하. 돌아왔구나. 곰 냄새를 묻히고.'},{at:'boss66',who:'wolha',text:'청운! 나야! 샘에서 같이 물장구치던 월하라고!'},
         {at:'boss33',who:'cheongun',text:'(머리를 감싸며) 그만… 그 목소리… 머릿속에서 누가 울어…'},{at:25,who:'seolhwa',text:'(칼끝을 낮추며) 저 사람 검, 자꾸 일부러 빗나가요… 아직 안에 있어요!'}],
  pre:[['sys','1장에서 월하가 갇혀 있던 여우 우리. 부서진 우리 앞에 은빛 꼬리의 남자가 서 있었다. 목덜미에 보랏빛 핏줄이 뻗어 있었다.','bg_foxpen'],
       ['@sfx','foxcry'],
       ['wolha','(한 걸음씩 다가가며) …청운.','bg_foxpen'],
       ['cheongun','(칼을 들며) 왜 이제 왔지. 숲이 시들 때, 마을이 꺼질 때, 너는 곰 부족 사내 곁에 있었잖아.','bg_foxpen'],
       ['wolha','(멈춰 서며) …그건 흑무녀가 하는 말이야. 당신 목소리가 아니야.','bg_foxpen'],
       ['cheongun','(웃으며) 흑무녀님은 거짓말을 안 해. 버려진 자의 마음을 알아주시지.','bg_foxpen'],
       ['leon','(월하 앞으로 나서며) 월하는 너를 버린 적 없다. 버리지 않았으니 여기 온 거다.'],
       ['wolha','(여우불을 피워 올리며) 곰 도련님, 비켜. …이건 내가 깨워야 해.']],
  post:[['sys','청운의 칼이 땅에 떨어졌다. 목에 걸린 흑요석 조각에 금이 가더니 부서져 내렸다. 보랏빛이 그의 눈에서 천천히 빠져나갔다.','bg_foxpen'],
        ['@sfx','obsidiancrack'],
        ['cheongun','(무릎을 꿇은 채 월하를 올려다보며) …월하. 미안해. 나는… 너를 기다리다가, 그 목소리를 믿어 버렸어.','bg_foxpen'],
        ['wolha','(청운의 머리를 끌어안으며) 바보. 기다리라고 한 적 없잖아. …그래도 살아 있어서 다행이야.','bg_foxpen'],
        ['sera','(작게 주원에게) …주원, 괜찮아?','bg_foxpen'],
        ['leon','(어리둥절해하며) 뭐가?','bg_foxpen'],
        ['sera','(한숨) …아니야.','bg_foxpen'],
        ['cheongun','(일어서며) 흑무녀의 그림자가 숲 깊은 곳 큰 신목에 있다. 샘의 독도, 마을의 저주도 거기서 나와. 하지만 먼저 샘을 맑게 해야 해. 그래야 우리 사람들이 깨어나.','bg_foxpen'],
        ['@aff',{wolha:2,seolhwa:1,sera:1}]]},
 k1_8:{...AGEC1,mul:MC1,name:'정화 의식 호위',map:'m_foulspring',story:1,node:[1080,640],enemyLv:28,count:2,start:'springC1',bgm:'foxsorrow',survive:120,surviveTxt:'정화 의식이 끝날 때까지',extraGroups:[],
  objective:'120초 동안 버티세요 — 샘가에서 정화 의식을 하는 초아를 지켜요 (초아가 쓰러지면 져요)',win:'survive',protectKey:'choa1',
  allies:[CHOA_C1([848,900],['cv_spear','cv_spear'],15),{at:[700,760],units:['f_sword','f_archer','f_illus']}],
  groups:[{at:[410,615],aggro:9999,units:['cu_zealot','cu_zealot','cu_archer']},{at:[1367,615],aggro:9999,units:['mc_fox','mc_fox','mc_wisp']},
          {at:[410,615],delay:20,units:['mc_toad','mc_toad','cu_priest']},{at:[1367,615],delay:40,units:['cu_brute','cu_hunter','cu_drum']},
          {at:[410,615],delay:60,units:['mc_boar','mc_boar','mc_wisp','mc_wisp']},{at:[1367,615],delay:80,units:['cu_guard','cu_zealot','cu_zealot','cu_priest']},
          {at:[848,520],delay:100,captain:{cls:'mc_boar',name:'흑요석 대멧돼지',hp:4,atk:1.15,scale:1.5},units:['mc_boar','mc_fox','mc_fox']}],
  barks:[{at:'start',who:'choa',text:'(눈을 감고 지팡이를 들며) 하늘 물이여, 땅 물이여… 노래가 끊기면 처음부터예요. 부탁해요!'},{at:20,who:'cheongun',text:'(칼을 들고 샘가에 서며) 이번엔 지킨다. 요호족 수호 무사로서.'},
         {at:60,who:'kasha',text:'(창을 휘두르며) 의원한테 한 발짝도 못 간다!'},{at:100,who:'wolha',text:'큰 멧돼지야! 저것만 막으면 돼!'}],
  pre:[['sys','다시 신령한 샘. 초아가 샘가에 무릎을 꿇고 옥지팡이를 물에 담갔다. 깨어난 요호족 무사들과 청운이 샘을 둘러섰다.','bg_foulspring'],
       ['@sfx','purifybell'],
       ['choa','의식을 시작하면 저는 눈을 뜰 수 없어요. 백을 셀 동안… 아니, 넉넉히 백스물. 그동안만.','bg_foulspring'],
       ['kasha','(초아 앞에 창을 세우며) 걱정 마라. 계산은 내가 한다.','bg_foulspring'],
       ['choa','(살짝 웃으며 눈을 감고) …네.'],
       ['sys','버티기 — 120초 동안 초아를 지키세요.']],
  post:[['sys','노래가 끝났다. 초아의 지팡이 끝 옥이 환하게 빛나더니, 샘 가운데서 맑은 물기둥이 솟아올랐다.','bg_foulspring'],
        ['@sfx','purifybell'],
        ['sys','보랏빛이 씻겨 내려갔다. 샘가의 시든 진달래가 하나둘 고개를 들었다.','bg_foulspring'],
        ['choa','(지쳐 주저앉으며) …됐어요. 이제 이 물을 마시면, 홀린 사람들도 깨어날 거예요.','bg_foulspring'],
        ['kasha','(말없이 물을 떠서 초아에게 건넨다)','bg_foulspring'],
        ['choa','(놀라서) …고마워요.','bg_foulspring'],
        ['cheongun','샘은 맑아졌지만 뿌리가 남아 있다. 숲 깊은 곳 사당 너머, 큰 신목. 그 길은 흑요석 수호자들이 지키고 있어.','bg_foulspring'],
        ['@aff',{choa:2,kasha:2}]]},
 k1_9:{...AGEC1,mul:MC1,name:'숲 깊은 곳 사당',map:'m_sanctum',tint:'night',story:1,node:[1227,390],enemyLv:28,count:2,start:'sanctS',bgm:'witherwoodbgm',extraGroups:['ch4'],
  objective:'신목으로 가는 사당 길을 막은 흑요석 수호자들을 물리치세요',win:'allDead',
  allies:[{at:P4(1260,1300),captain:{cls:'cheongun',name:'요호족 수호 무사 청운',key:'cheongun1',hp:6,atk:1,sheet:'g_cheongun',pt:'p_cheongun',scale:1.15},units:['f_sword','f_archer']}],
  groups:[{at:P4(1260,820),aggro:9999,units:['cu_guard','cu_guard','cu_priest']},{at:P4(700,1000),aggro:9999,units:['mc_tree','mc_wisp','mc_wisp']},
          {at:P4(1850,1000),delay:16,units:['cu_brute','cu_zealot','cu_zealot']},{at:P4(900,1450),delay:30,units:['mc_crow','mc_crow','mc_crow','cu_archer']},
          {at:P4(1260,820),delay:44,captain:{cls:'cu_guard',name:'흑요석 수호자 우두머리',hp:3.4,atk:1.15,scale:1.4},units:['cu_guard','cu_priest','cu_drum']}],
  barks:[{at:'start',who:'cheongun',text:'(앞장서며) 사당 길은 내가 안다. 따라와!'},{at:16,who:'wolha',text:'청운, 너무 앞에 나가지 마! 또 잃고 싶지 않아!'},
         {at:30,who:'danhwa',text:'(극으로 수호자를 밀어내며) 돌 갑옷이다! 무거운 걸로 때려!'},{at:44,who:'cultist',text:'신목을 지켜라! 흑무녀님의 그림자가 깨어나신다!'}],
  pre:[['sys','숲 깊은 곳, 요호족의 옛 사당. 돌기둥 사이로 보랏빛 안개가 흘러나왔다. 그 너머 어둠 속에 거대한 신목의 그림자가 보였다.','bg_sanctum'],
       ['@sfx','wispwhoosh'],
       ['yeonhwa','(사당 돌에 새겨진 그림을 보며) …이 무늬, 어머니 약초 장부에 있던 그림이랑 같아요.','bg_sanctum'],
       ['choa','약초 장부요?','bg_sanctum'],
       ['yeonhwa','어머니… 연이는 약초를 캐러 이 숲에 자주 왔대요. 저 어릴 때.','bg_sanctum'],
       ['leon','이야기는 나중에. 길을 연다!']],
  post:[['sys','수호자들이 무너지자 사당 너머 길이 열렸다. 보랏빛으로 갈라진 거대한 고목이 어둠 속에서 맥박치고 있었다.','bg_blackgrove'],
        ['@sfx','cultchant'],
        ['cheongun','(칼을 쥔 손이 떨리며) …저기다. 흑무녀의 목소리가 저 나무에서 나왔어.','bg_blackgrove'],
        ['@aff',{yeonhwa:1,danhwa:1,wolha:1}]]},
 k1_10:{...AGEC1,mul:[2.5,2.55],name:'흑무녀 야화의 분신',map:'m_blackgrove',story:1,node:[1460,190],enemyLv:28,bossLv:30,count:2,start:'groveC1',bgm:'yahwabgm',extraGroups:['gfem'],
  objective:'흑무녀 야화의 분신을 쓰러뜨리세요 — ① 저주 구슬(보라 원) ② 시든 가지(나무 정령 둘이 지키는 동안 피해 70% 감소 — 정령부터!) ③ 흑무녀의 춤(광폭)',win:'bossDead',
  allies:[CHOA_C1([875,900],['f_sword','f_archer']),{at:[700,920],captain:{cls:'cheongun',name:'요호족 수호 무사 청운',key:'cheongun1',hp:6,atk:1,sheet:'g_cheongun',pt:'p_cheongun',scale:1.15},units:['f_illus','f_sword']}],
  groups:[{at:[875,640],aggro:700,captain:{cls:'yahwa_sh',name:'흑무녀 야화의 분신',hp:4.0,atk:1.15,sheet:'g_yahwa',pt:'p_yahwa',scale:1.3},units:['cu_priest','cu_priest']},
          {at:[451,615],aggro:300,units:['cu_zealot','cu_zealot','mc_wisp']},{at:[1299,615],aggro:300,units:['cu_guard','mc_fox','mc_fox']},
          {at:[451,615],delay:30,units:['mc_tree','mc_wisp','cu_drum']},{at:[1299,615],delay:30,units:['cu_brute','cu_archer','cu_archer']}],
  barks:[{at:'start',who:'yahwa',text:'(나무 그림자 속에서 웃으며) 곰 부족의 아들… 왕검성은 잘 타던가? 다음은 너희가 숨은 숲이다.'},{at:'boss66',who:'yahwa',text:'시든 가지들아, 나를 감싸라.'},
         {at:'boss33',who:'yahwa',text:'춤을 추자… 이 숲이 다 시들 때까지!'},{at:'boss15',who:'choa',text:'(지팡이를 높이 들며) 맑은 물이여… 이 그림자를 씻어 내소서!'}],
  pre:[['sys','큰 신목 아래. 갈라진 나무껍질 틈으로 보랏빛이 흘러나왔다. 흑요석 제단 위에서 검은 옷의 여자가 천천히 일어섰다. 몸이 연기처럼 흔들렸다.','bg_blackgrove'],
       ['@sfx','cultchant'],
       ['yahwa','반가워라. 연이의 딸도 왔구나.','bg_blackgrove'],
       ['yeonhwa','(얼굴이 굳으며) …우리 어머니를 알아요?','bg_blackgrove'],
       ['yahwa','알다마다. 이 숲의 약초를 가장 잘 알던 여자. 내게 흑요석을 녹이는 약초를 가르쳐 주지 않았지. 그래서—','bg_blackgrove'],
       ['yeonhwa','그래서… 뭐요?','bg_blackgrove'],
       ['yahwa','(웃으며 사라지듯 흔들리며) 궁금하면 내 진짜 몸을 찾아오렴. 이건 그림자일 뿐이니.','bg_blackgrove'],
       ['leon','그림자라도 이 숲에서는 끝이다!'],
       ['@sfx','wispwhoosh']],
  post:[['sys','야화의 분신이 비명과 함께 보랏빛 연기로 흩어졌다. 큰 신목의 갈라진 틈에서 보랏빛이 빠져나가고, 그 자리에 파란 여우불이 하나둘 피어올랐다.','bg_blackgrove'],
        ['@sfx','purifybell'],
        ['sys','제단 아래에서 낡은 나무 죽간 한 묶음이 나왔다. 붉은 끈으로 묶이고, 마른 진달래꽃 한 송이가 끼워져 있었다.','bg_blackgrove'],
        ['choa','(죽간을 펼쳐 보더니 손이 멈추며) …이 글씨. 이 약초 그림. 우리 아버지 의서에 똑같은 게 있어요. 아버지가 늘 말했어요. 아사달에서 약초를 가장 잘 알던 사람은 숲에서 온 "연이"라는 여인이었다고.','bg_blackgrove'],
        ['yeonhwa','(떨리는 손으로 죽간을 받으며) …어머니 글씨예요. 연이. 우리 어머니.','bg_blackgrove'],
        ['choa','(연화의 손을 잡으며) 연화 님. 이 장부, 같이 읽어요. 흑요석을 녹이는 약초가 여기 있을지도 몰라요. 야화가 그토록 숨기고 싶어 했던 것.','bg_blackgrove'],
        ['leon','초아. 우리와 함께 가 줘. 다친 사람은 앞으로 더 많아질 거다.','bg_blackgrove'],
        ['choa','(옥지팡이를 쥐고 웃으며) 의원은 다친 사람이 있는 곳에 있어야죠. …그리고 카샤 님 상처도 아직 다 안 나았고요.','bg_blackgrove'],
        ['kasha','(헛기침) …계산이 맞는군.','bg_blackgrove'],
        ['@sfx','jadechime'],
        ['sys','초아가 동료로 합류했어요!','bg_blackgrove'],
        ['@choice','c1_join','초아를 맞이하며 뭐라고 할까?',[['의원님, 잘 부탁해요',{aff:{choa:1,yul:1}}],['카샤 상처는 맡겼다',{aff:{kasha:1,choa:1}}]]],
        ['wolha','(청운과 나란히 서서) 곰 도련님. 요호족은 은혜를 잊지 않아. 청운과 요호족 무사들이 너희 깃발 아래 설 거야.','bg_blackgrove'],
        ['sys','3장 1막 「여우 마을의 부탁」 완료!\n요호족의 숲을 되살리고, 흑무녀 야화의 그림자를 쓰러뜨렸어요. 초아가 동료가 되고, 연화 어머니의 약초 장부를 찾았어요.\n2막 「예맥의 초원」은 준비 중이에요. 보조 전투로 계속 장수와 병사를 키울 수 있어요.','bg_blackgrove']]},
 s_k1_herb:{...AGEC1,mul:MC1,name:'약초 캐기',map:'m_refcamp',side:1,unlock:'k1_1',node:[330,980],enemyLv:27,count:2,start:'refcampC1',bgm:'refcamp',extraGroups:[],
  objective:'약초를 캐러 간 사람들을 노리는 짐승과 노예 사냥꾼을 물리치세요',win:'allDead',
  groups:[{at:[861,205],aggro:300,units:['mc_fox','mc_fox','cu_hunter']},{at:[1162,765],aggro:300,units:['cu_hunter','cu_hunter','cu_archer']},
          {at:[600,250],delay:18,units:['mc_boar','mc_fox','mc_crow']}],
  pre:[['choa','약초가 모자라요. 같이 가 줄래요?']],post:[['choa','이 정도면 사흘은 버텨요. 고마워요.']]},
 s_k1_purify:{...AGEC1,mul:MC1,name:'숲 정화',map:'m_witherwood',side:1,unlock:'k1_3',node:[1180,780],enemyLv:28,count:2,start:'witherC1',bgm:'witherwoodbgm',extraGroups:[],
  objective:'아직 시든 숲에 남은 정령과 도깨비불을 몰아내세요',win:'allDead',
  groups:[{at:[861,314],aggro:300,units:['mc_tree','mc_wisp','mc_wisp']},{at:[478,615],aggro:300,units:['mc_fox','mc_fox','mc_crow']},
          {at:[1230,547],delay:18,units:['mc_tree','mc_boar','mc_wisp']}],
  pre:[['wolha','숲이 다 나으려면 아직 멀었어. 한 바퀴 돌자.']],post:[['wolha','파란 여우불이 또 하나 켜졌어. 고마워, 곰 도련님.']]},
});
const C1_IDS=['k1_1','k1_2','k1_3','k1_4','k1_5','k1_6','k1_7','k1_8','k1_9','k1_10'];
C1_IDS.forEach(id=>{BATTLES[id].story=1});
['s_k1_herb','s_k1_purify'].forEach(id=>{BATTLES[id].side=true});
CHAPTERS.push({jang:3,no:1,name:'여우 마을의 부탁',map:'map_c1',hub:[120,1080],age:'prime',story:C1_IDS.slice(),side:['s_k1_herb','s_k1_purify'],extraGroups:['ch4','gfem']});
if(typeof ACT_BOSS!=='undefined')ACT_BOSS.add('k1_10');
(function(){if(typeof lvAtIdx!=='function')return;const base=200;
  C1_IDS.forEach((id,s)=>{BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+s))});BATTLES.k1_10.bossLv=BATTLES.k1_10.enemyLv+2;
  ['s_k1_herb','s_k1_purify'].forEach(id=>BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+5)-1))})();
(function(){const p=BATTLES.b10_10&&BATTLES.b10_10.post;if(p){const l=p[p.length-1];if(l&&/준비 중/.test(l[1]))l[1]=l[1].replace(/3장 1막 「여우 마을의 부탁」은 준비 중이에요\.[^\n]*/,'이어서 3장 1막 「여우 마을의 부탁」으로 가요.')}})();
const _showMapC1=showMap;showMap=function(...a){const r=_showMapC1(...a);try{const ch=CHAPTERS[typeof withTierView==='function'?withTierView(()=>curChapter()):curChapter()];
  if(ch&&ch.jang===3&&ch.no===1&&typeof music==='function')music('refcamp')}catch(e){}return r};

/* ---------- 전투 시작 소리 · 아군 청운 · 초아 ---------- */
const _newBattleC1=newBattle;newBattle=function(id){_newBattleC1(id);if(!W)return;
  for(const u of W.units){if(u.npcAlly&&/청운/.test(u.bossName||''))u.npcGen2='cheongun'}
  if(id==='k1_2')setTimeout(()=>sfx('crowflock'),600);if(id==='k1_3'||id==='s_k1_purify')setTimeout(()=>sfx('witherwood'),600);if(id==='k1_4')setTimeout(()=>sfx('foxcry'),600);
  if(id==='k1_5'||id==='k1_6')setTimeout(()=>sfx('cultchant'),600);if(id==='k1_8')setTimeout(()=>sfx('purifybell'),600);if(id==='k1_10')setTimeout(()=>sfx('wispwhoosh'),700)};
const _updateC1=update;update=function(dt){_updateC1(dt);try{if(!W||W.over)return;
  for(const u of W.units){if(u.dead||!u.npcAlly)continue;
    /* 아군 초아: 6초마다 옥빛 치유 파동 — 둘레 아군 체력 8% */
    if(u.npcGen==='choa1'){u.caT=(u.caT==null?3:u.caT)-dt;if(u.caT<=0){u.caT=6;sfx('jadechime');if(IMG.fx_w)spFx('fx_w',0,u.x,u.y-20,200,.7,{a:.85});
      for(const a of W.units)if(!a.dead&&a.team===0&&dist(a,u)<220)a.hp=Math.min(a.maxhp,a.hp+a.maxhp*.08)}}
    /* 아군 청운: 7초마다 여우불 베기 */
    if(u.npcGen2==='cheongun'){u.cgT=(u.cgT==null?3:u.cgT)-dt;if(u.cgT<=0){const es=W.units.filter(e=>!e.dead&&e.team===1&&dist(e,u)<130);if(!es.length){u.cgT=1;continue}
      u.cgT=7;u.skillAnim=.5;sfx('hit');if(IMG.fx_w)spFx('fx_w',3,u.x,u.y-24,170,.6,{a:.9});for(const e of es)damage(u,e,u.atk*1.3)}}}
  /* 보스 단계 연출 */
  if(W.bid==='k1_10'&&W.boss&&!W.boss.dead){const B=W.boss;const ph=B.bp?B.bp.p:0;if(ph!==B._c1ph){const was=B._c1ph;B._c1ph=ph;if(was!=null){sfx('wispwhoosh');if(IMG.fx_w)spFx('fx_w',ph>=3?1:5,B.x,B.y-40,230,.8,{a:.95})}}}
}catch(e){}};
/* 합류: 10진도 승리 · 이미 깬 저장은 불러올 때 */
(function(){const _br=battleRewards;battleRewards=function(win){const id=W&&W.bid;const r=_br(win);
    if(win&&id==='k1_10'&&JOIN.choa&&!(S.joined&&S.joined.includes('choa')))try{joinGen('choa')}catch(e){console.error(e)}return r};
  window.addEventListener('load',()=>setTimeout(()=>{try{if(typeof isCleared==='function'&&isCleared('k1_10')&&JOIN.choa&&!(S.joined&&S.joined.includes('choa')))joinGen('choa')}catch(e){}},800));})();

/* ---------- 보스 단계 ---------- */
Object.assign(BP,{
 k1_10:[{n:'흑요석 저주 구슬',t:'7초마다 보라 저주 구슬 3개가 떨어져요(보라 원, 밟으면 중독) — 원 밖으로',zones:{every:7,n:3,r:88,mul:.95,col:'#9a4ad8',poison:1,fx:['fx_w',1]}},
        {n:'시든 가지',t:'나무 정령 둘이 지키는 동안 받는 피해 70% 감소 — 정령부터! 12초마다 도깨비불을 불러요',guard:{cls:'mc_tree',n:2,hp:.9},summon:{every:12,list:['mc_wisp','mc_wisp'],max:4},zones:{every:8,n:2,r:90,mul:.9,col:'#7a5a3a',fx:['fx_w',5]}},
        {n:'흑무녀의 춤',t:'광폭 — 6초마다 저주 구슬 4개, 춤추듯 파고들어요(붉은 선)',berserk:1,charge:{every:5,mul:1.5},zones:{every:6,n:4,r:90,mul:1.0,col:'#b04ae8',poison:1,fx:['fx_w',1]}}],
});
if(typeof Z_SFX!=='undefined')Z_SFX.k1_10='wispwhoosh';
BOSS_UNIQ.yahwa_sh={n:'흑요석 저주 구슬',d:'보랏빛 저주 구슬을 흩뿌려요',g:'🔮'};

/* ---------- 아이템 ---------- */
(function(){const X=[['r_c1_ledger','acc','norigae','연이의 약초 장부',{regen:8,hpPct:6,healPct:8},'붉은 끈으로 묶은 낡은 죽간. 마른 진달래꽃이 끼워져 있다.',5,[0,0],'icons_c1'],
  ['x_c1_foxsword','weapon','sword','여우 꼬리 술 장검',{atkPct:13,crit:5,eva:3,critDmg:6},'은빛 여우 꼬리 술을 단 요호족 수호 무사의 장검.',5,[1,0],'icons_c1'],
  ['r_c1_jade','acc','amulet','곡옥 목걸이',{hpPct:7,dmgRed:4,skillDmg:4},'초록 곡옥을 꿴 요호족의 목걸이.',4,[2,0],'icons_c1'],
  ['r_c1_jar','acc','bracelet','옥마개 약단지',{regen:6,lowHpRed:5,hpPct:4},'옥 마개로 봉한 작은 약단지. 초아가 늘 허리에 찬다.',4,[3,0],'icons_c1'],
  ['r_c1_azalea','acc','norigae','진달래 꽃다발',{spd:4,eva:4,allAtk:2},'흰 끈으로 묶은 진달래 다발. 되살아난 숲에서 꺾었다.',4,[0,1],'icons_c1'],
  ['r_c1_foxfire','acc','ring','여우불 등잔',{atkPct:8,skillDmg:6,crit:3},'작은 흙 등잔에 담긴 파란 여우불. 꺼지지 않는다.',4,[1,1],'icons_c1'],
  ['r_c1_bell','acc','amulet','정화의 방울',{dmgRed:5,hpPct:5,regen:4},'흰 띠를 맨 청동 방울. 흑요석 기운을 씻는다.',5,[2,1],'icons_c1'],
  ['r_c1_bowl','acc','bracelet','맑은 샘물 옥그릇',{hpPct:8,healPct:6,def:3},'되살아난 샘물을 떠 둔 옥그릇.',4,[3,1],'icons_c1']];
  for(const [id,slot,type,name,mods,desc,grade,ic,sh] of X){const B=itemBase(slot,type,22);const m={...mods};
    ITEMS[id]={name,slot,type,grade,price:0,mods:{...B.mods,...m},fixed:m,desc,special:true,ilvl:22,icon:[sh,ic[0],ic[1]]}}})();
const C1_GIFT={k1_1:['r_c1_jar'],k1_3:['r_c1_azalea'],k1_4:['r_c1_foxfire'],k1_5:['r_c1_bowl'],k1_7:['x_c1_foxsword'],k1_8:['r_c1_bell'],k1_9:['r_c1_jade']};
const C1_CONS={k1_1:{jerky:2,ginseng:1},k1_5:{antidote:3},k1_8:{ginseng:2},k1_10:{antidote:2,jerky:2},s_k1_herb:{ginseng:1},s_k1_purify:{antidote:1}};
const _battleRewardsC1=battleRewards;battleRewards=function(win){const id=W&&W.bid,first=id&&!isCleared(id);const rep=_battleRewardsC1(win);
  if(win&&first&&C1_GIFT[id]){C1_GIFT[id].forEach(it=>{grantItem(it);rep.drops.push('★ '+ITEMS[it].name)});saveGame()}
  if(win&&C1_CONS[id]&&(first||BATTLES[id].side)){for(const k in C1_CONS[id]){if(!CONS[k])continue;S.cons[k]=(S.cons[k]||0)+C1_CONS[id][k];rep.drops.push(`${CONS[k].name} ×${C1_CONS[id][k]}`)}saveGame()}return rep};
window.addEventListener('load',()=>{try{if(typeof SIG_ITEM!=='undefined')SIG_ITEM.k1_10='r_c1_ledger'}catch(e){}});
