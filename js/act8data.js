"use strict";
/* =====================================================================
   8막 「성 안의 그림자」 — 왕검성 안 한나라 첩자망 소탕 · 국경 수비대 임명(거점 왕검성)
   보스: 쥐눈(도둑패) · 붉은 부채(가면 무희) · 흑요석 갑옷 망령 · 그림자 손(첩자 우두머리)
   ===================================================================== */
(function(){const L={map8:'jpg',m_storehouse:'jpg',m_sewer:'jpg',m_hanumhall:'jpg',m_wall:'jpg',m_hanumvault:'jpg',m_spyden:'jpg',m_throne:'jpg',
  bg_storehouse:'jpg',bg_sewer:'jpg',bg_banquet:'jpg',bg_wallnight:'jpg',bg_marketfire:'jpg',bg_hanumvault:'jpg',bg_spyden:'jpg',bg_throne8:'jpg',bg_kingroom:'jpg',bg_appoint:'jpg',
  g_king:'png',g_maro:'png',g_juinun:'png',g_redfan:'png',g_shadowhand:'png',t_spy:'png',t_mon8:'png',fx_i:'jpg',icons_8:'png'};
  for(const k of ['hanum','maro','juinun','redfan','shadowhand']){L['p_'+k]='jpg';L['pl_'+k]='jpg'}
  for(const k in L){const src=`assets/${k}.${L[k]}`;ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=src}})();

/* ---------- 소리 ---------- */
Object.assign(BGM_FILES,{intrigue:'bgm_act8v2#3,149.634',sewer:'bgm_act8v2#152.634,263.277',fire8:'bgm_act8v2#266.277,388.716',shadow:'bgm_act8v2#391.716,571.763'});
Object.assign(SFXS,{ratsqueak:['ratsqueak'],waterdrip:['waterdrip'],coins:['coins'],fireroar:['fireroar'],alarmbell:['alarmbell'],hookthrow:['hookthrow'],doorcreak:['doorcreak'],crowdgasp:['crowdgasp']});
if(typeof SFX_GAIN!=='undefined')Object.assign(SFX_GAIN,{ratsqueak:.5,waterdrip:.45,coins:.55,fireroar:.6,alarmbell:.55,hookthrow:.6,doorcreak:.55,crowdgasp:.5});

/* ---------- 병종 ---------- */
Object.assign(CLS,{
  sp_dagger:{name:'단검 첩자',hp:170,atk:17,def:3,rng:28,cd:.8,spd:78,kind:'melee'},
  sp_xbow:{name:'쇠뇌 첩자',hp:135,atk:17,def:2,rng:180,cd:1.7,spd:64,kind:'ranged',proj:'arrow'},
  sp_needle:{name:'독침 첩자',hp:120,atk:12,def:2,rng:190,cd:1.6,spd:66,kind:'ranged',proj:'arrow'},
  sp_hook:{name:'갈고리 척후',hp:175,atk:14,def:4,rng:80,cd:1.3,spd:70,kind:'melee'},
  sp_spear:{name:'한음 사병 창수',hp:200,atk:16,def:5,rng:44,cd:1.0,spd:62,kind:'melee'},
  sp_shield:{name:'한음 사병 방패수',hp:330,atk:16,def:9,rng:30,cd:1.2,spd:54,kind:'melee'},
  sp_dancer:{name:'가면 무희',hp:135,atk:3,def:2,rng:130,cd:2.2,spd:62,kind:'healer',heal:32},
  m8_rat:{name:'수로 큰 쥐',hp:140,atk:14,def:2,rng:26,cd:.7,spd:84,kind:'melee'},
  m8_centi:{name:'수로 지네',hp:210,atk:17,def:5,rng:34,cd:1.0,spd:62,kind:'melee'},
  m8_moss:{name:'이끼 물귀신',hp:180,atk:15,def:3,rng:60,cd:1.1,spd:58,kind:'melee'},
  m8_bat:{name:'흑요석 박쥐',hp:120,atk:14,def:1,rng:150,cd:1.5,spd:86,kind:'ranged',proj:'orb',splash:18},
  m8_fire:{name:'불 도깨비',hp:130,atk:13,def:2,rng:140,cd:1.8,spd:70,kind:'ranged',proj:'ball',splash:30},
  m8_armor:{name:'흑요석 갑옷 망령',hp:360,atk:20,def:10,rng:44,cd:1.3,spd:50,kind:'melee'},
  maro_t:{name:'수비대장 마로',hp:300,atk:20,def:9,rng:44,cd:1.0,spd:70,kind:'melee'},
  king_t:{name:'부루왕',hp:400,atk:12,def:8,rng:30,cd:1.2,spd:0,kind:'melee'},
  juinun:{name:'도둑패 두목 쥐눈',hp:240,atk:18,def:4,rng:30,cd:.7,spd:86,kind:'melee'},
  redfan:{name:'가면 무희 붉은 부채',hp:280,atk:20,def:5,rng:40,cd:.7,spd:80,kind:'melee'},
  shadowhand:{name:'첩자 우두머리 그림자 손',hp:340,atk:25,def:8,rng:40,cd:.8,spd:80,kind:'melee'},
});
ROW.spy={sp_dagger:0,sp_xbow:1,sp_needle:2,sp_hook:3,sp_spear:4,sp_shield:5,sp_dancer:6};
ROW.mon8={m8_rat:0,m8_centi:1,m8_moss:2,m8_bat:3,m8_fire:4,m8_armor:5};
Object.assign(UNIT_R,{sp_shield:21,m8_armor:23,m8_centi:21,m8_rat:18});
Object.assign(CLS_INFO,{
  sp_dagger:{role:'근접',desc:'회색 복면을 쓴 한나라 첩자. 단검이 빨라요.'},sp_xbow:{role:'원거리',desc:'작은 손 쇠뇌를 쏘는 첩자.'},sp_needle:{role:'원거리',desc:'대롱으로 독침을 쏴요. 맞으면 느려져요.'},
  sp_hook:{role:'근접',desc:'갈고리 밧줄로 끌어당기며 싸우는 척후.'},sp_spear:{role:'근접',desc:'한음 집안 사병. 긴 창을 써요.'},sp_shield:{role:'방어',desc:'큰 나무 방패를 든 한음 집안 사병.'},
  sp_dancer:{role:'치유',desc:'방울을 흔들어 자객들을 치료하는 가면 무희.'},
  m8_rat:{role:'근접',desc:'개만 한 수로 쥐. 떼로 몰려와요.'},m8_centi:{role:'근접',desc:'큰 집게턱을 가진 수로 지네.'},m8_moss:{role:'근접',desc:'이끼 낀 물귀신. 길게 뻗은 팔에 잡히면 느려져요.'},
  m8_bat:{role:'원거리',desc:'흑요석 날개의 박쥐.'},m8_fire:{role:'원거리',desc:'횃불을 든 불 도깨비. 불을 던져요.'},m8_armor:{role:'방어',desc:'보랏빛이 깃든 빈 갑옷. 녹슨 극을 휘둘러요.'},
});
const _makeUnitA8=makeUnit;makeUnit=function(o){const u=_makeUnitA8(o);const c=o.cls;
  if(!o.gen&&c){
    if(ROW.spy[c]!==undefined){u.sheet='t_spy';u.row=ROW.spy[c];u.mon=false}
    else if(ROW.mon8[c]!==undefined){u.sheet='t_mon8';u.row=ROW.mon8[c];u.mon=true}}
  return u};

/* ---------- 대화 인물 ---------- */
Object.assign(SPEAK,{hanum:['대신 한음','p_hanum'],maro:['수비대장 마로','p_maro'],juinun:['도둑패 두목 쥐눈','p_juinun'],redfan:['가면 무희 붉은 부채','p_redfan'],
  shadowhand:['첩자 우두머리 그림자 손','p_shadowhand'],spy:['첩자',null],steward:['창고지기',null],guard8:['수비병',null],citizen:['장터 사람',null]});
['hanum','maro','juinun','redfan','shadowhand'].forEach(k=>ST_KEYS.add(k));

/* ---------- 시작 위치 (1728×1152) ---------- */
const SP8=(x,y)=>[[x,y],[x+48,y-20],[x-48,y+20],[x+62,y+27],[x-14,y-48],[x+103,y],[x-82,y-27],[x+27,y+62],[x-55,y+68],[x+116,y+48]];
Object.assign(START,{storeS:SP8(866,960),sewerS:SP8(740,820),hallS:SP8(840,940),wallW:SP8(260,690),vaultS:SP8(850,960),denSE:SP8(1430,980),throneS:SP8(866,980),
  market8:SP8(866,540),gate8:SP8(866,990)});
const HOOK8=[[300,780],[600,660],[900,560],[1200,450],[1450,330]];

/* ---------- 8막 전투 ---------- */
const M8=[2.25,2.3];
const MARO=(at,hp=4)=>({at,captain:{cls:'maro_t',name:'수비대장 마로',key:'maro',hp,atk:1.2,sheet:'g_maro',scale:1.26},units:['sword','sword','xbow']});
Object.assign(BATTLES,{
 a8_1:{mul:M8,name:'왕궁 창고 도둑',map:'m_storehouse',story:1,node:[1181,337],enemyLv:7,count:2,start:'storeS',bgm:'intrigue',
  objective:'왕궁 창고를 턴 도둑패를 물리치세요 (두목 쥐눈은 체력이 줄면 달아나요)',win:'allDead',
  groups:[{at:[700,500],aggro:9999,captain:{cls:'juinun',name:'도둑패 두목 쥐눈',hp:3,atk:1.0,sheet:'g_juinun',pt:'p_juinun',scale:1.2},units:['sp_dagger','sp_dagger','m8_rat']},
          {at:[400,600],aggro:280,units:['m8_rat','m8_rat','sp_hook']},{at:[1100,560],aggro:280,units:['sp_dagger','sp_xbow','m8_rat']},
          {at:[300,880],delay:25,units:['m8_rat','m8_rat','m8_rat','sp_needle']},{at:[1100,420],delay:50,units:['sp_dagger','sp_dagger','sp_xbow','sp_hook']}],
  barks:[{at:'start',who:'juinun',text:'칫, 들켰다! 얘들아, 쥐구멍으로 튀어!'},{at:20,who:'jin',text:'저 쥐들 좀 봐… 저놈 쥐를 길들였어.'},{at:51,who:'elia',text:'창고 지붕에서 더 내려온다!'}],
  pre:[['sys','결승 다음 날 아침. 상을 받기로 한 날, 일행은 왕궁으로 불려 갔다.','bg_kingroom'],
       ['king','어제는 미안했다, 주원. 대신들의 눈이 많았다. 오늘은 그대 이야기를 끝까지 듣겠다.','bg_kingroom'],
       ['leon','폐하, 큰 신당 제단 밑에 흑요석 무기가 수천 개 있었습니다. 증거로 몇 개를 왕궁 창고에 맡겨 두었고요.','bg_kingroom'],
       ['sys','그때 종이 요란하게 울렸다. 창고지기가 숨을 헐떡이며 뛰어 들어온다.','bg_kingroom'],
       ['steward','폐하! 창고가 털렸습니다! 어젯밤 들인 검은 돌 상자가… 통째로 없어졌습니다!','bg_kingroom'],
       ['sys','왕궁 창고. 부서진 문, 빈 상자, 그리고 바닥의 하수구로 이어진 흙발자국.','bg_storehouse'],
       ['hayun','발자국이 하수구로 가. …아직 다 못 빠져나갔어. 저기!','bg_storehouse'],
       ['sys','도둑패 — 큰 쥐 떼를 부리는 도둑들이에요. 두목 쥐눈은 체력이 줄면 하수구로 달아나요. 나머지를 모두 쓰러뜨리면 이겨요.']],
  post:[['sys','마지막 도둑이 쓰러졌다. 쥐눈은 이미 하수구 철창을 들어 올리고 아래로 사라진 뒤였다.','bg_storehouse'],
        ['jin','쥐구멍으로 쏙. 이름값 하네.','bg_storehouse'],
        ['danhwa','흑요석 증거를 훔쳐 간 건 우연이 아니다. 누군가 우리가 증거를 맡긴 걸 알고 있었다.','bg_storehouse'],
        ['yeonhwa','어젯밤 그 자리에 있던 사람은… 폐하와 우리, 그리고 대신 몇 명.','bg_storehouse'],
        ['leon','쫓자. 수로로 들어간다.','bg_storehouse'],
        ['@aff',{jin:1,hayun:1}]]},
 a8_2:{mul:M8,name:'지하 수로',map:'m_sewer',story:1,node:[709,371],enemyLv:7,count:2,start:'sewerS',bgm:'sewer',
  objective:'지하 수로에 들끓는 괴물을 모두 물리치세요',win:'allDead',
  groups:[{at:[700,640],aggro:300,units:['m8_rat','m8_rat','m8_rat','m8_centi']},{at:[780,290],aggro:300,units:['m8_moss','m8_moss','m8_bat']},
          {at:[250,680],aggro:260,units:['m8_centi','m8_rat','m8_bat']},{at:[1250,680],aggro:260,units:['m8_moss','m8_centi','m8_rat']},
          {at:[780,250],delay:35,units:['m8_rat','m8_rat','m8_centi','m8_bat','m8_bat']},{at:[1300,700],delay:65,units:['m8_moss','m8_moss','m8_centi','m8_centi']}],
  barks:[{at:'start',who:'yul',text:'으… 냄새… 그리고 저 눈, 전부 쥐야?'},{at:20,who:'seolhwa',text:'물속에서 무언가 기어 나온다.'},{at:36,who:'hayun',text:'위쪽 철창에서 또 쏟아져!'}],
  pre:[['sys','왕검성 밑 지하 수로. 횃불 하나가 축축한 돌벽을 비춘다. 어디선가 물방울 떨어지는 소리.','bg_sewer'],
       ['wolha','어머, 곰 도련님. 데이트 장소로는 최악인데?','bg_sewer'],
       ['sera','조용히 해. …뭔가 와.','bg_sewer'],
       ['sys','수로 — 물길은 다리로만 건널 수 있어요. 이끼 물귀신의 팔에 잡히면 느려져요.']],
  post:[['sys','괴물들이 잠잠해졌다. 수로 벽에 칼로 새긴 표시가 줄지어 있다.','bg_sewer'],
        ['yeonhwa','이 표시… 길 안내예요. 학이 소나무를 문 모양. 한음 대감 집안 문양이에요.','bg_sewer'],
        ['jin','도둑이 대감 집 문양을 따라 다닌다? 하하, 숨길 생각도 없네.','bg_sewer'],
        ['sys','표시는 한 저택 아래에서 끊겼다. 위에서 풍악 소리가 들려온다.','bg_sewer'],
        ['danhwa','…오늘 밤, 한음이 왕검성 사람들을 불러 잔치를 연다더군.','bg_sewer'],
        ['@aff',{yul:1,wolha:1}]]},
 a8_3:{mul:M8,name:'대신 한음의 연회',map:'m_hanumhall',story:1,node:[1372,506],enemyLv:7,count:2,start:'hallS',bgm:'intrigue',
  objective:'연회 도중 자객으로 돌변한 가면 무희들과 우두머리 붉은 부채를 쓰러뜨리세요',win:'boss',
  groups:[{at:[866,440],aggro:480,captain:{cls:'redfan',name:'가면 무희 붉은 부채',hp:7,atk:1.2,sheet:'g_redfan',pt:'p_redfan',scale:1.26},units:['sp_dancer','sp_dancer','sp_dagger']},
          {at:[450,560],aggro:300,units:['sp_dagger','sp_dagger','sp_dancer']},{at:[1250,560],aggro:300,units:['sp_spear','sp_spear','sp_xbow']},
          {at:[866,420],delay:35,units:['sp_dagger','sp_needle','sp_dancer','sp_spear']},{at:[300,450],delay:65,units:['sp_shield','sp_spear','sp_xbow','sp_dancer']}],
  barks:[{at:'start',who:'boss',text:'춤은 끝나지 않았어요. 이제부터는 칼춤이랍니다.'},{at:'boss66',who:'boss',text:'붉은 비단이 피에 젖으면 더 예뻐지지요.'},
         {at:'boss33',who:'sera',text:'무희들이 방울로 서로 치료해! 방울 든 쪽부터!'},{at:20,who:'hanum',text:'(멀리서) 이, 이게 무슨 일인가! 내 집에서!'}],
  pre:[['sys','한음 대감의 저택. 은은한 등불 아래 왕검성의 귀족들이 술잔을 기울인다.','bg_banquet'],
       ['hanum','오오, 곰 부족의 영웅들이 오셨군. 어제 일은 오해였네. 화해의 술 한잔 받게나.','bg_banquet'],
       ['danhwa','(낮게) 수로의 표시가 이 집 아래에서 끊겼다. 잔은 받지 마라.','bg_banquet'],
       ['hanum','자, 오늘의 손님들을 위해 특별히 모신 무희들이네. 붉은 부채, 춤을 보여 드려라.','bg_banquet'],
       ['sys','가면을 쓴 무희들이 부채를 펴며 원을 그린다. 장단이 빨라지는 순간— 부챗살 끝에서 쇠가 번쩍였다.','bg_banquet'],
       ['redfan','곰 부족 손님들께 드리는 마지막 춤이에요.','bg_banquet'],
       ['sys','보스 — 붉은 부채는 비단 칼날을 휘돌려요(빛나는 원에서 비키세요). 가면 무희는 자객들을 치료해요. 2단계엔 무희를 더 부르고, 3단계엔 빨라져요.']],
  post:[['sys','붉은 부채가 부채를 떨어뜨리고 쓰러졌다. 가면이 반쯤 벗겨진 얼굴로 그녀가 웃는다.','bg_banquet'],
        ['redfan','…그분이 그러셨지. 곰 부족은 잔치에서 죽게 될 거라고.','bg_banquet'],
        ['leon','그분이 누구지? 한음?','bg_banquet'],
        ['redfan','후후… 그림자에게는… 손이 있어…','bg_banquet'],
        ['sys','그녀는 그대로 정신을 잃었다. 한음이 하인들 뒤에서 얼굴을 내민다.','bg_banquet'],
        ['hanum','이, 이럴 수가! 떠돌이 광대들을 들였더니 자객이었다니! 내 목숨도 위험할 뻔했구먼!','bg_banquet'],
        ['jin','(작게) 연기 한번 끝내주네.','bg_banquet'],
        ['@aff',{danhwa:1,sera:1}]]},
 a8_4:{mul:M8,name:'리아를 노리는 납치범',map:'m_market',tint:'dusk',story:1,node:[855,630],enemyLv:7,count:2,start:'market8',bgm:'tense',focus8:'elia',
  objective:'리아만 노리는 첩자들을 모두 물리치세요 (리아가 출전했다면 쓰러지면 실패)',win:'allDead',
  groups:[{at:[890,250],aggro:9999,units:['sp_hook','sp_hook','sp_dagger']},{at:[270,580],aggro:9999,units:['sp_needle','sp_dagger','sp_dagger']},
          {at:[1480,520],aggro:9999,units:['sp_hook','sp_xbow','sp_needle']},{at:[820,1000],delay:25,units:['sp_dagger','sp_dagger','sp_hook','sp_xbow']},
          {at:[890,250],delay:50,units:['sp_shield','sp_hook','sp_needle','sp_dagger']}],
  barks:[{at:'start',who:'spy',text:'붉은 끈의 여자다! 그 여자만 데려가면 된다!'},{at:12,who:'elia',text:'…나를? 왜 나지?'},{at:26,who:'leon',text:'리아를 가운데로! 둘러싸!'}],
  pre:[['sys','해 질 녘 장터. 일행은 수로에서 주운 표시를 들고 한음 집안과 거래한 상인들을 찾아다녔다.','bg_market7'],
       ['elia','…누가 따라온다. 셋, 아니 넷. 지붕 위에도.','bg_market7'],
       ['sys','골목마다 갈고리 밧줄이 날아왔다. 회색 복면을 쓴 자들이 일행을 둘러싼다. 그런데 그들의 눈은 모두 리아만 보고 있다.','bg_market7'],
       ['sys','리아 지키기 — 적은 리아를 먼저 노려요. 갈고리 척후는 끌어당기고, 독침 첩자에게 맞으면 느려져요.']],
  post:[['sys','첩자들이 물러갔다. 쓰러진 첩자의 품에서 비단 조각이 나왔다. 왕실의 문양이 수놓아져 있다.','bg_market7'],
        ['yeonhwa','이건… 왕실 사람에게만 쓰는 무늬예요. 첩자가 왜 이런 걸…','bg_market7'],
        ['elia','…','bg_market7'],
        ['sera','리아, 너 뭔가 알지?','bg_market7'],
        ['elia','지금은 말할 수 없다. 하지만 약속하지. 때가 오면 주원에게 제일 먼저 말하겠다.','bg_market7'],
        ['leon','…알았어요. 그때까지 기다릴게요.','bg_market7'],
        ['@aff',{elia:2}]]},
 a8_5:{mul:M8,name:'성벽 밤 순찰',map:'m_wall',story:1,node:[225,560],enemyLv:7,count:2,start:'wallW',bgm:'tense',surv8:100,
  objective:'수비대장 마로와 함께 100초 동안 성벽을 지키세요 (갈고리로 성벽을 넘어오는 척후를 막아요)',win:'surv8',
  allies:[MARO([420,600])],
  groups:[{at:[900,420],aggro:400,units:['sp_hook','sp_hook','sp_dagger']},{at:[1300,280],aggro:300,units:['sp_xbow','sp_hook']}],
  barks:[{at:2,who:'maro',text:'갈고리 소리다! 밧줄을 끊어라, 넘어오기 전에!'},{at:30,who:'guard8',text:'동쪽 망루 쪽에서도 올라옵니다!'},
         {at:60,who:'maro',text:'조금만 더! 새벽이 오면 놈들도 물러난다!'},{at:85,who:'hayun',text:'저 멀리 강 건너… 한나라 기병 횃불이야.'}],
  pre:[['sys','그날 밤. 왕은 일행을 왕검성 수비대에 잠시 맡겼다. 성벽 위 순찰.','bg_wallnight'],
       ['maro','왕검성 수비대장 마로요. 폐하께서 그대들을 많이 믿으시더군. …솔직히 나도 기대가 크오.','bg_wallnight'],
       ['maro','요즘 밤마다 성벽에 갈고리가 걸려 있소. 누군가 성을 드나들며 바깥과 연락하는 게요.','bg_wallnight'],
       ['danhwa','안에서 문을 열어 주는 자가 있겠군.','bg_wallnight'],
       ['sys','버티기 — 100초 동안 성벽을 지키면 이겨요. 갈고리 척후가 바깥쪽 성벽에서 계속 올라와요. 마로가 함께 싸워요.']],
  post:[['sys','새벽빛이 성벽을 물들이자 갈고리 소리가 뚝 끊겼다.','bg_wallnight'],
        ['maro','잘 버텼소! 하나 알아낸 게 있소. 쓰러진 척후 놈 입에서 "쥐눈이 성문 쪽 연락책"이라는 말이 나왔소.','bg_wallnight'],
        ['jin','그 쥐 녀석이 또? 이번엔 놓치지 않아.','bg_wallnight'],
        ['maro','오늘 밤 성문 쪽에 잠복하겠소. 함께 갑시다.','bg_wallnight'],
        ['@aff',{hayun:1,danhwa:1}]]},
 a8_6:{mul:M8,name:'첩자 연락책 추격',map:'m_gate',tint:'night',story:1,node:[889,860],enemyLv:7,count:2,start:'gate8',bgm:'tense',tl8:140,
  objective:'연막을 뿌리며 달아나는 쥐눈을 140초 안에 붙잡으세요',win:'boss',
  groups:[{at:[866,450],aggro:900,captain:{cls:'juinun',name:'도둑패 두목 쥐눈',hp:3.3,atk:1.1,sheet:'g_juinun',pt:'p_juinun',scale:1.2},units:['m8_rat','m8_rat']},
          {at:[520,720],aggro:280,units:['sp_dagger','sp_needle','m8_rat']},{at:[1220,720],aggro:280,units:['sp_hook','sp_xbow','m8_rat']},
          {at:[866,420],delay:40,units:['sp_dagger','sp_dagger','sp_hook','m8_rat','m8_rat']}],
  barks:[{at:'start',who:'boss',text:'또 너희야? 지겹다, 지겨워! 잡아 봐라!'},{at:'boss66',who:'boss',text:'에잇, 마름쇠나 먹어라!'},
         {at:'boss33',who:'maro',text:'성문은 닫혔다! 쥐새끼가 갈 곳은 없어!'},{at:110,who:'sys',text:'새벽 성문이 열리기 전에 잡아야 해요!'}],
  pre:[['sys','한밤의 성문 앞 광장. 축제 깃발이 걷힌 자리에 바람만 분다. 성문 그늘에서 작은 그림자가 움직인다.','bg_festgate'],
       ['juinun','(속삭이며) …물건은 내일 밤 채석장으로. 그림자 손 어르신께 전해—','bg_festgate'],
       ['jin','그림자 손이 누구야, 쥐 아저씨?','bg_festgate'],
       ['juinun','히익?! 또 너희냐!','bg_festgate'],
       ['sys','추격 — 쥐눈은 가까이 가면 연막을 뿌리고 멀리 달아나요. 140초 안에 쓰러뜨리세요. 빠른 장수와 궁수·술사로 쫓으세요.']],
  post:[['sys','진의 발이 쥐눈의 등을 눌렀다. 쥐눈이 바닥에서 버둥거린다.','bg_festgate'],
        ['juinun','아이고, 살려 줘! 말할게, 다 말할게! 나는 그냥 심부름꾼이야!','bg_festgate'],
        ['juinun','훔친 검은 돌은 한음 대감 댁 지하로 옮겼어. 대감 댁 밑에 비밀 창고가 있다고!','bg_festgate'],
        ['juinun','그리고… 대감 위에 또 한 사람 있어. 한나라에서 온 그림자 손. 다들 그 사람 말엔 꼼짝 못 해.','bg_festgate'],
        ['maro','…좋소. 이자는 수비대가 지키겠소. 한음 대감 댁은… 왕명 없이는 들어갈 수 없소.','bg_festgate'],
        ['leon','그럼 수로로 들어가요. 표시가 그 집 아래에서 끊겼었잖아요.','bg_festgate'],
        ['@aff',{jin:2}]]},
 a8_7:{mul:M8,name:'시장 방화',map:'m_market',tint:'night',story:1,node:[760,720],enemyLv:7,count:2,start:'market8',bgm:'fire8',surv8:90,fire8:1,
  objective:'불을 지르는 첩자와 불 도깨비를 막으며 90초 동안 장터를 지키세요 (불길 장판이 번져요 — 물동이로 끌 수 있어요)',win:'surv8',
  groups:[{at:[890,250],aggro:9999,units:['m8_fire','m8_fire','sp_dagger']},{at:[270,580],aggro:9999,units:['m8_fire','sp_needle','sp_dagger']},
          {at:[1480,520],aggro:9999,units:['m8_fire','m8_fire','sp_xbow']},{at:[820,1000],delay:30,units:['m8_fire','m8_fire','sp_dagger','sp_hook']},
          {at:[890,250],delay:60,units:['m8_fire','m8_fire','m8_fire','sp_shield']}],
  barks:[{at:'start',who:'citizen',text:'불이야! 장터에 불이야!'},{at:10,who:'yeonhwa',text:'우리가 한음 댁으로 가려는 걸 막으려는 거예요!'},
         {at:45,who:'yul',text:'불길이 번져! 물동이, 물동이!'},{at:75,who:'maro',text:'수비대가 온다! 조금만 더 버텨라!'}],
  pre:[['sys','수로로 내려가려던 그 밤. 장터 쪽 하늘이 붉게 물들었다.','bg_marketfire'],
       ['citizen','불이야! 누가 초가지붕마다 불을 던지고 다녀!','bg_marketfire'],
       ['sera','…일부러 우리 발을 묶으려는 거야.','bg_marketfire'],
       ['leon','알아. 그래도 사람들을 두고 갈 수는 없어.','bg_marketfire'],
       ['sys','버티기 — 90초 동안 버티면 이겨요. 불길 장판이 계속 번지니 피해서 싸우세요. 물동이(소모품)를 쓰면 주변 불길이 꺼져요.']],
  post:[['sys','수비대의 물동이 행렬이 도착하고, 불길은 하나둘 잦아들었다.','bg_marketfire'],
        ['citizen','곰 부족 장사님들 덕에 살았소! 이 물동이라도 가져가시오!','bg_marketfire'],
        ['danhwa','불을 지른 놈들 품에 이게 있었다. 한음 저택 지하 창고 열쇠.','bg_marketfire'],
        ['jin','증거를 숨기려고 불을 질러 놓고, 열쇠는 들고 다녀? 이 동네 악당들은 왜 이렇게 허술해?','bg_marketfire'],
        ['@aff',{yul:1,yeonhwa:1}]]},
 a8_8:{mul:M8,name:'한음 집안의 비밀',map:'m_hanumvault',story:1,node:[1300,580],enemyLv:7,count:2,start:'vaultS',bgm:'sewer',
  objective:'한음 저택 지하 밀실을 지키는 사병과 흑요석 갑옷 망령을 모두 물리치세요',win:'allDead',
  groups:[{at:[800,380],aggro:480,captain:{cls:'m8_armor',name:'흑요석 갑옷 망령',hp:5,atk:1.25,scale:1.7},units:['m8_armor','m8_bat','m8_bat']},
          {at:[500,450],aggro:300,units:['sp_spear','sp_spear','sp_shield']},{at:[1150,450],aggro:300,units:['sp_xbow','sp_xbow','sp_spear']},
          {at:[160,120],delay:30,units:['m8_bat','m8_bat','m8_armor']},{at:[760,900],delay:55,units:['sp_shield','sp_spear','sp_spear','sp_dancer']}],
  barks:[{at:'start',who:'danhwa',text:'갑옷이 저절로 움직인다… 흑요석이 깃들었다.'},{at:'boss66',who:'yeonhwa',text:'갑옷 안의 보랏빛이 심장이에요!'},
         {at:31,who:'hayun',text:'뒤쪽 굴에서 박쥐 떼!'},{at:56,who:'sera',text:'계단으로 사병들이 내려와!'}],
  pre:[['sys','한음 저택 지하. 열쇠를 돌리자 무거운 문이 삐걱 열렸다.','bg_hanumvault'],
       ['sys','등불 아래, 보랏빛으로 빛나는 흑요석 화살촉과 창날이 선반마다 가득하다. 탁자 위에는 붉은 끈으로 묶은 죽간 더미.','bg_hanumvault'],
       ['yeonhwa','(죽간을 펼치며) "왕지에게 — 흑요석 삼천 개는 축제가 끝나면 북쪽 길로 보낸다." 한음의 인장이에요!','bg_hanumvault'],
       ['sys','그때 철창 안에서 사슬 소리가 났다. 묶여 있는 여인 — 검은 비녀다.','bg_hanumvault'],
       ['binyeo','…늦었네, 곰 부족. 날 데려가 문초한다더니, 여기 처박아 두더군.','bg_hanumvault'],
       ['sys','밀실 — 흑요석 갑옷 망령은 단단하고, 한음의 사병들이 계단과 굴에서 몰려와요.']],
  post:[['sys','마지막 갑옷이 무너지며 보랏빛이 흩어졌다. 리아가 철창 자물쇠를 칼로 내리쳤다.','bg_hanumvault'],
        ['binyeo','…살려 준다던 약속, 지키는구나.','bg_hanumvault'],
        ['leon','약속은 약속이에요. 이제 말해 줘요. 그림자 손이 누구예요?','bg_hanumvault'],
        ['binyeo','한나라 황제의 눈과 손. 왕검성 첩자를 모두 부리는 자. 한음도 그자 앞에선 개일 뿐이야.','bg_hanumvault'],
        ['binyeo','놈의 은신처는 성 밖 버려진 채석장. 그리고… 놈의 마지막 일은 왕을 죽이는 거야. 이 죽간이 왕께 닿기 전에.','bg_hanumvault'],
        ['danhwa','서둘러야 한다.','bg_hanumvault'],
        ['@aff',{elia:1,danhwa:1}]]},
 a8_9:{mul:M8,name:'성 밖 첩자 소굴',map:'m_spyden',tint:'dusk',story:1,node:[304,984],enemyLv:7,count:2,start:'denSE',bgm:'tense',
  objective:'채석장 은신처의 한나라 첩자와 병사를 모두 물리치세요',win:'allDead',
  groups:[{at:[700,450],aggro:300,units:['sword','sword','xbow','sp_dagger']},{at:[450,600],aggro:280,units:['sp_xbow','sp_xbow','sp_needle']},
          {at:[1000,500],aggro:280,units:['heavy','sword','priest']},{at:[560,240],delay:30,units:['sp_dagger','sp_dagger','sp_hook','xbow']},
          {at:[1000,300],delay:60,units:['heavy','heavy','sword','xbow','priest']}],
  barks:[{at:'start',who:'spy',text:'곰 부족이다! 그림자 손 어르신께 알려라!'},{at:31,who:'hayun',text:'굴에서 더 나와!'},{at:61,who:'jin',text:'한나라 군복이야. 첩자가 아니라 군대잖아!'}],
  pre:[['sys','성 밖 버려진 채석장. 해 질 녘 하늘 아래, 깎인 바위 절벽과 망루, 짐 상자들.','bg_spyden'],
       ['hayun','망루에 하나, 굴 앞에 넷… 천막 안에도 있어. 수가 많아.','bg_spyden'],
       ['leon','그림자 손은?','bg_spyden'],
       ['binyeo','(뒤에서) 여기 없어. 놈은 지금쯤… 아니, 일단 여기부터 치워.','bg_spyden'],
       ['sys','소굴 습격 — 한나라 병사와 첩자가 섞여 있어요. 치유 무녀를 먼저 노리세요.']],
  post:[['sys','채석장이 조용해졌다. 천막 안에서 불에 타다 만 지도가 나왔다. 왕궁 큰 전각에 붉은 표시.','bg_spyden'],
        ['binyeo','역시. 우리가 여기 오는 동안, 놈은 왕궁으로 갔어.','bg_spyden'],
        ['maro','(헐레벌떡 달려오며) 큰일이오! 왕궁 수비병들이 잠들어 있소! 독이오!','bg_spyden'],
        ['leon','왕궁으로! 전부 달려!','bg_spyden'],
        ['@aff',{seolhwa:1,hayun:1}]]},
 a8_10:{mul:[1.8,1.85],name:'첩자 우두머리 그림자 손',map:'m_throne',story:1,node:[800,165],enemyLv:8,count:2,start:'throneS',bgm:'shadow',
  objective:'왕의 큰 전각을 습격한 그림자 손을 쓰러뜨리세요 — 부루왕이 쓰러지면 실패',win:'boss',
  allies:[{at:[866,300],captain:{cls:'king_t',name:'부루왕',key:'king8',hp:8,atk:.8,sheet:'g_king',scale:1.3},units:['heavy','heavy']}],
  groups:[{at:[866,520],aggro:700,captain:{cls:'shadowhand',name:'첩자 우두머리 그림자 손',hp:3.4,atk:1.1,sheet:'g_shadowhand',pt:'p_shadowhand',scale:1.3},units:['sp_dagger','sp_dagger','sp_needle','sp_xbow']},
          {at:[1450,330],aggro:300,units:['sp_hook','sp_hook','sp_dagger']},{at:[400,600],aggro:300,units:['sp_xbow','sp_needle','sp_dagger']},
          {at:[1450,330],delay:45,units:['sp_dagger','sp_dagger','sp_hook','sp_needle']},{at:[760,900],delay:85,units:['sp_shield','sp_spear','sp_spear','sp_xbow']}],
  barks:[{at:'start',who:'boss',text:'곰 부족. 한음보다 쓸모 있는 적이군. 아깝다.'},{at:'boss66',who:'boss',text:'그림자는 하나가 아니다.'},
         {at:'boss33',who:'boss',text:'이 전각이 너희 무덤이다. 손이여, 잡아라!'},{at:'boss15',who:'king',text:'주원! 짐은 괜찮다, 놈을 쳐라!'}],
  pre:[['sys','한밤의 왕궁 큰 전각. 쓰러진 수비병들 사이로 화로 불빛이 흔들린다. 기둥에 검은 비수가 꽂혀 있다.','bg_throne8'],
       ['sys','옥좌 앞, 검은 옷의 사내가 쇠갈고리 장갑을 낀 손을 들어 올린다. 부루왕은 칼을 뽑고 홀로 서 있다.','bg_throne8'],
       ['shadowhand','부루왕. 당신이 죽어야 왕검성이 조용해진다. 내일 아침이면 "병으로 승하"하셨다고 하겠지.','bg_throne8'],
       ['leon','폐하!','bg_throne8'],
       ['shadowhand','…곰 부족. 쥐눈, 붉은 부채, 비녀까지. 내 손가락을 하나씩 잘라 왔군.','bg_throne8'],
       ['binyeo','이제 손목만 남았어, 그림자 손.','bg_throne8'],
       ['sys','막 보스 — 그림자 손은 체력이 3줄이에요. 1단계엔 그림자 손아귀로 멀리 있는 아군을 끌어당기고, 2단계엔 분신을 부르며, 3단계엔 그림자 속을 오가며 뒷줄을 기습해요. 부루왕이 쓰러지면 실패예요.']],
  post:[['sys','그림자 손이 무릎을 꿇었다. 복면이 찢어지며 창백한 얼굴이 드러난다.','bg_throne8'],
        ['shadowhand','…한나라는… 하나가 아니다. 내가 쓰러져도… 다음 손이 온다.','bg_throne8'],
        ['sys','그림자 손은 품속의 독을 삼키고 쓰러졌다. 전각에 정적이 내려앉는다.','bg_throne8'],
        ['king','…주원. 그대가 아니었다면 짐은 오늘 밤 죽었을 것이다.','bg_throne8'],
        ['leon','폐하, 한음 대감의 죽간과 밀실의 흑요석이 증거입니다. 한음을—','bg_throne8'],
        ['maro','(뛰어 들어오며) 폐하! 한음 대감 댁이 비었습니다! 밀실도 불에 탔고… 대감은 "자객에게 저택을 습격당했다"며 궁으로 피신을 청했습니다!','bg_throne8'],
        ['danhwa','…또 빠져나갔군.','bg_throne8'],
        ['king','(한숨) 대신들 절반이 한음의 사람이다. 증거가 불타 버린 지금, 짐이 그를 벌하면 나라가 둘로 갈라진다. …조금만 시간을 다오.','bg_throne8'],
        ['@flash',1],
        ['sys','며칠 뒤. 맑은 아침, 왕궁 마당에 수비대가 줄지어 섰다.','bg_appoint'],
        ['king','하랑 곰 부족의 고주원과 그 벗들은 들으라. 그대들을 왕검성 국경 수비대로 임명한다. 요동 국경을 지켜 다오.','bg_appoint'],
        ['leon','명을 받듭니다. 폐하.','bg_appoint'],
        ['maro','이제 그대들이 수비대의 깃발이오. 왕검성 병사들도 그대 밑에서 싸울 거요.','bg_appoint'],
        ['@flash',0],
        ['@aff',{elia:1,jin:1}],
        ['sys','8막 「성 안의 그림자」 완료!\n일행이 국경 수비대가 되었어요. 이제 거점은 왕검성, 병사들도 왕검성 수비대 차림으로 바뀌어요.\n다음 이야기 9막 「국경 수비대」는 제작 중이에요. 지금은 10막 「흑철의 그림자」로 이어져요. (지도 위 [막 선택])','bg_appoint']]},
 /* 8막 보조 전투 */
 s_a8_rats:{mul:M8,name:'수로 쥐잡기',map:'m_sewer',side:1,unlock:'a8_2',node:[600,430],enemyLv:7,count:2,start:'sewerS',bgm:'sewer',
  objective:'다시 들끓는 수로 괴물을 소탕하세요',win:'allDead',
  groups:[{at:[700,640],aggro:300,units:['m8_rat','m8_rat','m8_rat','m8_centi']},{at:[780,290],aggro:300,units:['m8_moss','m8_bat','m8_rat']},{at:[1250,680],delay:30,units:['m8_centi','m8_centi','m8_rat','m8_rat']}],
  pre:[['steward','수로에서 쥐가 또 올라온다오. 창고 곡식이 남아나질 않소!']],post:[['steward','허허, 고맙소! 이 물동이라도 가져가시오.']]},
 s_a8_watch:{mul:M8,name:'성벽 야간 경계',map:'m_wall',side:1,unlock:'a8_5',node:[300,720],enemyLv:7,count:2,start:'wallW',bgm:'tense',
  objective:'성벽을 넘어오는 척후를 모두 물리치세요',win:'allDead',
  groups:[{at:[900,420],aggro:300,units:['sp_hook','sp_hook','sp_dagger']},{at:[1300,280],aggro:300,units:['sp_xbow','sp_needle','sp_hook']},{at:[600,560],delay:30,units:['sp_hook','sp_hook','sp_dagger','sp_xbow']}],
  pre:[['maro','오늘 밤도 갈고리 소리가 들리오. 한 바퀴 돌아 주시겠소?']],post:[['maro','수고했소! 이 경종 하나 가져가시오. 위급할 때 울리면 병사들이 힘을 내오.']]},
});
for(const id of ['a8_1','a8_2','a8_3','a8_4','a8_5','a8_6','a8_7','a8_8','a8_9','a8_10','s_a8_rats','s_a8_watch'])BATTLES[id].id=id;

/* 7막 끝 안내 문구 */
(function(){const p=BATTLES.a7_10&&BATTLES.a7_10.post;if(p){const l=p[p.length-1];if(l&&/8막/.test(l[1]))l[1]='7막 「아사달의 축제」 완료!\n리아가 동료가 되었고, 쇠뿔의 쇠칼(전설)과 장원 메달을 얻었어요.\n다음은 8막 「성 안의 그림자」 — 왕검성에 숨은 첩자들을 찾아라! (지도 위 [막 선택])'}})();

/* ---------- 8막 장(章) ---------- */
(function(){const i=CHAPTERS.findIndex(c=>c.no===7);CHAPTERS.splice(i+1,0,{no:8,name:'성 안의 그림자',map:'map8',hub:[1000,1080],
  story:['a8_1','a8_2','a8_3','a8_4','a8_5','a8_6','a8_7','a8_8','a8_9','a8_10'],side:['s_a8_rats','s_a8_watch']})})();
ACT_BOSS.add('a8_10');
(function(){if(typeof lvAtIdx!=='function')return;const base=70;
  ['a8_1','a8_2','a8_3','a8_4','a8_5','a8_6','a8_7','a8_8','a8_9','a8_10'].forEach((id,s)=>{BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+s))});
  ['s_a8_rats','s_a8_watch'].forEach(id=>BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+5)-1))})();

/* ---------- 국경 수비대 임명: 8막 끝에서 거점이 왕검성으로 ---------- */
const _afterStoryA8=afterStory;afterStory=function(id,firstClear,then){
  if(id==='a8_10'&&firstClear&&!S.flags.royal)return _afterStoryA8(id,firstClear,()=>{if(!S.flags.troops)grantMilitia();grantRoyalTroops();S.flags.royal=true;saveGame();then()});
  return _afterStoryA8(id,firstClear,then)};

/* ---------- 8막 유니크·전설 (icons_8 4×2) ---------- */
(function(){const X=[['x8_shadowclaw','weapon','dagger','그림자 손의 쇠갈고리',{atkPct:11,crit:8,critDmg:14,aspd:5},'한나라 첩자 우두머리가 끼던 세 갈래 쇠갈고리 장갑. 붉은 끈으로 손목을 묶는다.',5,[0,0]],
  ['x8_redfans','weapon','fan','붉은 부채 한 쌍',{skillDmg:15,cdr:5,crit:5},'가면 무희 우두머리의 쇠살 부채. 펴면 칼날이 꽃잎처럼 돈다.',4,[1,0]],
  ['x8_marospear','weapon','spear','수비대장의 철창',{atkPct:9,rangePct:5,hpPct:6},'수비대장 마로가 쓰던 붉은 술 철창. 성벽 위에서 수십 번 밤을 지켰다.',4,[2,0]],
  ['x8_ratknife','weapon','dagger','쥐눈의 굽은 칼',{atkPct:7,crit:7,goldBonus:6},'도둑패 두목 쥐눈의 굽은 칼. 손잡이 가죽이 닳아 반들거린다.',4,[3,0]],
  ['r8_cranering','acc','ring','학 소나무 옥가락지',{crit:5,skillDmg:8,cdr:3},'한음 집안 문양이 새겨진 옥가락지. 주인은 비열했지만 옥은 맑다.',5,[0,1]],
  ['x8_guardcloak','armor','light','수비대 망토',{hpPct:10,dmgRed:4,def:5},'왕검성 수비대의 두꺼운 양털 망토. 청동 고리로 여민다.',4,[1,1]]];
  for(const [id,slot,type,name,mods,desc,grade,ic] of X){const B=itemBase(slot,type,8);const m={...mods};
    ITEMS[id]={name,slot,type,grade,price:0,mods:{...B.mods,...m},fixed:m,desc,special:true,ilvl:8,icon:['icons_8',ic[0],ic[1]]}}})();
CONS.waterbucket={name:'물동이',price:160,battle:true,desc:'주변 불길·장판을 끄고 아군 주변 체력 10% 회복'};
CONS.alarmbell={name:'경종',price:240,battle:true,desc:'아군 전체 이동 +20%·공격 속도 +15% (10초)'};
const _iconOfA8=iconOf;iconOf=function(id){if(id==='waterbucket')return['icons_8',2,1];if(id==='alarmbell')return['icons_8',3,1];return _iconOfA8(id)};
const _iconHTMLA8=iconHTML;iconHTML=function(id,sz=32){const ic=typeof id==='string'?iconOf(id):id;
  if(ic&&ic[0]==='icons_8')return`<i class="ico" style="width:${sz}px;height:${sz}px;image-rendering:auto;background-image:url(assets/icons_8.png);background-position:-${ic[1]*sz}px -${ic[2]*sz}px;background-size:${4*sz}px auto"></i>`;
  return _iconHTMLA8(id,sz)};
const _useConsA8=useCons;useCons=function(id){if(id!=='waterbucket'&&id!=='alarmbell')return _useConsA8(id);
  if(!W||W.over||(S.cons[id]||0)<=0||W.consCd>0)return false;const C=ctrlGen();if(!alive(C))return false;
  if(id==='waterbucket'){sfx('splash');spFx('fx_i',2,C.x,C.y-30,220,.7,{a:.9});W.fx.push({k:'ring',x:C.x,y:C.y-10,t:0,c:'#9fdcff',r:260});
    W.zones=W.zones.filter(z=>!(z.team===1&&Math.hypot(z.x-C.x,z.y-C.y)<280));if(W.fires8)W.fires8=W.fires8.filter(f=>Math.hypot(f.x-C.x,f.y-C.y)>=280);
    for(const a of W.units)if(!a.dead&&a.team===0&&dist(a,C)<260)a.hp=Math.min(a.maxhp,a.hp+a.maxhp*.1)}
  else{sfx('alarmbell');W.fx.push({k:'ring',x:C.x,y:C.y-10,t:0,c:'#ffd27a',r:320});for(const a of W.units)if(!a.dead&&a.team===0){addBuff(a,'spd',20,10,'alarm');addBuff(a,'aspd',15,10,'alarm')}}
  S.cons[id]--;W.consCd=1;saveGame();if(typeof updateHud==='function')updateHud();return true};
const A8_GIFT={a8_3:['x8_redfans'],a8_6:['x8_ratknife'],a8_8:['r8_cranering'],a8_10:['x8_shadowclaw','x8_marospear','x8_guardcloak']};
const A8_CONS={a8_7:{waterbucket:3},a8_5:{alarmbell:1},s_a8_rats:{waterbucket:1},s_a8_watch:{alarmbell:1}};
const _battleRewardsA8=battleRewards;battleRewards=function(win){const id=W&&W.bid,first=id&&!isCleared(id);const rep=_battleRewardsA8(win);
  if(win&&first&&A8_GIFT[id]){A8_GIFT[id].forEach(it=>{grantItem(it);rep.drops.push('★ '+ITEMS[it].name)});saveGame()}
  if(win&&A8_CONS[id]&&(first||BATTLES[id].side)){for(const k in A8_CONS[id]){S.cons[k]=(S.cons[k]||0)+A8_CONS[id][k];rep.drops.push(`${CONS[k].name} ×${A8_CONS[id][k]}`)}saveGame()}return rep};

/* ---------- 보스 단계 패턴 ---------- */
Object.assign(BP,{
 a8_3:[{n:'비단 칼날',t:'빛나는 원에 칼날 비단이 돌아요 — 원 밖으로'},{n:'무희 부르기',t:'11초마다 가면 무희 둘 — 치유하는 무희 먼저',summon:{every:11,list:['sp_dancer','sp_dagger'],max:6}},
       {n:'마지막 칼춤',t:'빨라지고 받는 피해 +25% — 몰아치세요',berserk:1}],
 a8_6:[{n:'마름쇠 뿌리기',t:'달아나며 마름쇠를 뿌려요'},{n:'쥐 떼',t:'10초마다 큰 쥐 둘 — 길을 막아요',summon:{every:10,list:['m8_rat','m8_rat'],max:6}},
       {n:'막다른 쥐',t:'궁지에 몰려 빨라져요 — 궁수·술사로 마무리',berserk:1}],
 a8_8:[{n:'녹슨 극',t:'극을 크게 휘둘러요'},{n:'보랏빛 맥동',t:'9초마다 흑요석 저주 2곳 — 원에서 비키세요',zones:{every:9,n:2,r:85,mul:1.0,col:'#b060ff',fx:['fx_g',4]}},
       {n:'빈 갑옷의 분노',t:'가까이 있으면 저주 피해 · 받는 피해 +25%',aura:{r:110,mul:.16,slow:20},berserk:1}],
 a8_10:[{n:'그림자 손아귀',t:'멀리 있는 아군을 그림자 손으로 끌어당겨요 — 끌려가면 빨리 빠져나오세요'},
        {n:'그림자 분신',t:'12초마다 분신 둘 — 분신은 약하지만 아프게 때려요',summon:{every:12,list:['sp_dagger','sp_needle'],max:6}},
        {n:'그림자 걸음',t:'9초마다 뒷줄로 순간 이동 + 광폭 — 뒷줄과 부루왕을 지키세요',blink:{every:9,mul:1.35},berserk:1}],
});
BOSS_UNIQ.juinun={n:'연막 도주',d:'가까이 오면 연막을 뿌리고 달아나요',g:'🐀'};
BOSS_UNIQ.redfan={n:'비단 칼날',d:'8초마다 빛나는 원에 칼날 비단이 돌아요',g:'🪭'};
BOSS_UNIQ.shadowhand={n:'그림자 손아귀',d:'7초마다 먼 아군을 끌어당겨 할퀴어요',g:'🖐'};

/* ---------- 전투 준비 ---------- */
function nearW8(x,y){if(walkable(x,y))return[x,y];const [cx,cy]=nearestWalkCell(Math.floor(x/CELL),Math.floor(y/CELL));return[(cx+.5)*CELL,(cy+.5)*CELL]}
const _newBattleA8=newBattle;newBattle=function(id){_newBattleA8(id);const def=BATTLES[id];if(!W)return;
  for(const u of W.units)if(u.npcGen==='king8'&&!IMG.g_king){u.sheet='t_daol_g';u.row=0;u.capSheet=false;u.mon=false;u.scale=1.35}
  if(def.surv8){W.surv8=def.surv8;W.hookT8=6}
  if(def.tl8)W.tl8=def.tl8;
  if(def.fire8){W.fires8=[];W.fireT8=3}
  if(id==='a8_1'||id==='a8_2'||id==='s_a8_rats')setTimeout(()=>sfx('ratsqueak'),700);
  if(id==='a8_2'||id==='a8_8'||id==='s_a8_rats')setTimeout(()=>sfx('waterdrip'),1500);
  if(id==='a8_5'||id==='s_a8_watch')setTimeout(()=>sfx('hookthrow'),900);
  if(id==='a8_7')setTimeout(()=>{sfx('fireroar');setTimeout(()=>sfx('alarmbell'),900)},500);
  if(id==='a8_8')setTimeout(()=>sfx('doorcreak'),400);
  if(id==='a8_3'||id==='a8_10')setTimeout(()=>sfx('crowdgasp'),900)};
function spawnE8(cls,x,y){const f=troopFinal(cls,W.enemyLv,{},{},{});f.hp=Math.round(f.hp*W.mul[0]*BAL.ehp*BAL.armyHp);f.atk*=W.mul[1]*BAL.eatk*BAL.armyAtk;f.def+=1;
  const [nx,ny]=nearW8(x,y);const u=makeUnit({team:1,cls,x:nx,y:ny,group:0,stats:f});W.units.push(u);return u}
const _checkEndA8=checkEnd;checkEnd=function(){if(!W||W.over)return _checkEndA8();
  const K=W.units.find(u=>u.npcGen==='king8');if(K&&K.dead){pushText(K.x,K.y-60,'부루왕이 쓰러졌다!','#ff6060',1);endBattle(false);return}
  if(BATTLES[W.bid]&&BATTLES[W.bid].focus8&&W.units.some(u=>u.isGen&&u.gen==='elia'&&u.dead)){endBattle(false);return}
  if(W.surv8){if(W.gens.every(g=>g.dead)){endBattle(false);return}
    if(W.time>=W.surv8){W.units.forEach(u=>{if(u.team===1&&!u.dead){u.dead=true;u.deadT=0}});sfx('alarmbell');endBattle(true)}return}
  if(W.tl8&&W.time>=W.tl8&&!(W.boss&&W.boss.dead)){pushText(ctrlGen().x,ctrlGen().y-90,'놓쳤다…!','#ff6060',1);endBattle(false);return}
  return _checkEndA8()};

/* ---------- 매 순간: 갈고리 · 불길 · 리아 집중 · 보스 기술 ---------- */
const _updateA8=update;update=function(dt){_updateA8(dt);if(!W||W.over)return;const def=BATTLES[W.bid]||{};
  if(W.surv8||W.tl8){const lim=W.surv8||W.tl8;const left=Math.ceil(lim-W.time);if(left!==W._left8&&left>=0&&left%10===0){W._left8=left;const C=ctrlGen();
    if(C)pushText(C.x,C.y-100,W.surv8?`버티기 ${left}초`:`성문이 열리기까지 ${left}초`,'#ffe08a',1)}}
  /* 성벽: 갈고리 척후가 계속 올라옴 */
  if(W.surv8&&W.def.map==='m_wall'){W.hookT8-=dt;if(W.hookT8<=0){W.hookT8=Math.max(5,9-W.time/25);const p=HOOK8[Math.floor(Math.random()*HOOK8.length)];
    sfx('hookthrow');spFx('fx_i',3,p[0],p[1]-30,150,.6,{a:.9});W.delayed.push({t:.6,f:()=>{if(!W||W.over)return;spawnE8('sp_hook',p[0],p[1]);if(W.time>40)spawnE8(Math.random()<.5?'sp_dagger':'sp_xbow',p[0]+30,p[1]-10)}})}}
  /* 장터 방화: 불길 장판이 번짐 */
  if(W.fires8){W.fireT8-=dt;if(W.fireT8<=0){W.fireT8=4.5;const src=W.units.filter(u=>!u.dead&&u.cls==='m8_fire');const base=src.length?src[Math.floor(Math.random()*src.length)]:null;
      const [x,y]=base?nearW8(base.x+(Math.random()-.5)*160,base.y+(Math.random()-.5)*110):nearW8(300+Math.random()*1100,300+Math.random()*700);
      if(W.fires8.length<9){W.fires8.push({x,y,t:14});W.zones.push({kind:'inferno',x,y,r:75,t:14,team:1,v:(base?atkOf(base)*.35:14)+8,src:base});sfx('fireroar')}}
    for(const f of W.fires8){f.t-=dt;f.fx=(f.fx||0)-dt;if(f.fx<=0){f.fx=1.1;spFx('fx_i',1,f.x,f.y-30,150,1.2,{a:.75})}}W.fires8=W.fires8.filter(f=>f.t>0)}
  /* 리아 집중 */
  if(def.focus8){const E=W.gens.find(g=>g.gen===def.focus8&&!g.dead);if(E){for(const u of W.units)if(!u.dead&&u.team===1&&!u.boss&&(u.cls==='sp_hook'||u.cls==='sp_dagger')&&!(u.tauntT>0)){u.target=E;u.tT=1}}}
  for(const u of W.units){if(u.dead)continue;
    if(u.team===0&&u.npcGen==='king8'){u.moving=false;u.path=null;if(!u._home)u._home=[u.x,u.y];u.x=u._home[0];u.y=u._home[1]}
    if(u.team===0&&u.npcGen==='maro'){u.guardT=(u.guardT==null?6:u.guardT)-dt;if(u.guardT<=0&&W.units.some(e=>!e.dead&&e.team===1&&dist(e,u)<120)){u.guardT=9;u.skillAnim=.6;sfx('hit5');
      W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#ffd27a',r:160});for(const a of W.units)if(!a.dead&&a.team===0&&dist(a,u)<160)addBuff(a,'dmgRed',15,5,'maro');
      for(const e of W.units)if(!e.dead&&e.team===1&&dist(e,u)<110)damage(u,e,atkOf(u)*1.3,{skill:true})}}
    if(u.team!==1||!u.boss)continue;
    /* 쥐눈: 1진도는 체력이 줄면 하수구로 도망, 6진도는 연막 도주 */
    if(u.cls==='juinun'){
      if(W.bid==='a8_1'&&u.hp/u.maxhp<.4&&!u._fled){u._fled=1;sfx('ratsqueak');spFx('fx_g',2,u.x,u.y-20,200,.9,{a:.9});pushText(u.x,u.y-90,'튀어라!','#d0d0d0',1);u.dead=true;u.deadT=99;u.hp=0;u.fled=true;if(W.boss===u)W.boss=null;continue}
      if(W.bid==='a8_6'){u.fleeT=(u.fleeT==null?3:u.fleeT)-dt;const near=W.units.some(a=>!a.dead&&a.team===0&&dist(a,u)<170);
        if(u.fleeT<=0&&near){u.fleeT=bpPhase(u)>=2?6:7.5;sfx('ratsqueak');spFx('fx_g',2,u.x,u.y-20,200,.9,{a:.9});
          for(const a of W.units)if(!a.dead&&a.team===0&&dist(a,u)<120)addBuff(a,'spd',-40,2,'caltrop');
          const al=W.units.filter(a=>!a.dead&&a.team===0);let best=null,bd=-1;
          for(let i=0;i<14;i++){const an=Math.random()*6.28,r=280+Math.random()*220;const [x,y]=nearW8(u.x+Math.cos(an)*r,u.y+Math.sin(an)*r*.75);
            if(x<80||y<80||x>W.w-80||y>W.h-80)continue;const d=Math.min(...al.map(b=>Math.hypot(b.x-x,b.y-y)));if(d>bd){bd=d;best=[x,y]}}
          if(best){u.x=best[0];u.y=best[1];u.held=false;u.path=null;spFx('fx_g',2,u.x,u.y-20,160,.8,{a:.9});pushText(u.x,u.y-90,'연막!','#d0d0d0',0)}}}}
    if(u.cls==='redfan'){u.fanT=(u.fanT==null?5:u.fanT)-dt;if(u.fanT<=0){const tg=W.units.filter(a=>!a.dead&&a.team===0&&dist(a,u)<380);
      if(tg.length){u.fanT=bpPhase(u)>=3?6:8;u.skillAnim=.6;const t=tg[Math.floor(Math.random()*tg.length)];const tx=t.x,ty=t.y;sfx('knifethrow');
        W.fx.push({k:'ring',x:tx,y:ty-6,t:0,c:'#ff8090',r:100});pushText(u.x,u.y-100,'비단 칼날','#ff8090',0);
        W.delayed.push({t:.85,f:()=>{if(!W||W.over)return;spFx('fx_i',4,tx,ty-30,210,.7,{a:1});
          for(const a of W.units)if(!a.dead&&a.team===0&&Math.hypot(a.x-tx,a.y-ty)<100)damage(u,a,atkOf(u)*1.35,{skill:true})}})}else u.fanT=1}}
    if(u.cls==='shadowhand'){u.grabT=(u.grabT==null?5:u.grabT)-dt;if(u.grabT<=0){const tg=W.units.filter(a=>!a.dead&&a.team===0&&!a.npcAlly&&dist(a,u)>200&&dist(a,u)<600);
      if(tg.length){u.grabT=7;u.skillAnim=.7;const t=tg.sort((a,b)=>(a.isGen?0:1)-(b.isGen?0:1)||dist(b,u)-dist(a,u))[0];
        spFx('fx_i',0,t.x,t.y-20,170,.9,{a:.95});pushText(t.x,t.y-80,'그림자 손아귀!','#c0a0ff',0);sfx('dark');
        W.delayed.push({t:.8,f:()=>{if(!W||W.over||u.dead||t.dead)return;const a=Math.atan2(t.y-u.y,t.x-u.x);const [x,y]=nearW8(u.x+Math.cos(a)*60,u.y+Math.sin(a)*45);
          t.x=x;t.y=y;t.path=null;damage(u,t,atkOf(u)*1.4,{skill:true});addBuff(t,'spd',-50,2,'grab');spFx('fx_i',0,t.x,t.y-20,130,.6,{a:.9})}})}else u.grabT=1.5}}}};

const _killA8=kill;kill=function(u,src){const r=_killA8(u,src);
  if(u.cls&&u.cls.slice(0,3)==='m8_'){if(u.cls==='m8_rat')sfx('ratsqueak');else if(u.cls==='m8_armor'||u.cls==='m8_moss')sfx('ghostwail')}
  else if(u.cls==='shadowhand'||u.cls==='redfan')sfx('crowdgasp');return r};
const _damageA8=damage;damage=function(src,t,amt,opt){const r=_damageA8(src,t,amt,opt);
  if(src&&t&&!t.dead&&!(opt&&opt.skill)&&!(opt&&opt.dot)){
    if(src.cls==='sp_needle')addBuff(t,'spd',-35,1.6,'needle');
    else if(src.cls==='m8_moss'||src.cls==='sp_hook')addBuff(t,'spd',-30,1.4,'moss')}return r};

/* ---------- 지도: 8막 음악 ---------- */
const _showMapA8=showMap;showMap=function(...a){const r=_showMapA8(...a);try{const ch=CHAPTERS[typeof withTierView==='function'?withTierView(()=>curChapter()):curChapter()];
  if(ch&&ch.no===8&&scene!=='battle')music('intrigue')}catch(e){}return r};
