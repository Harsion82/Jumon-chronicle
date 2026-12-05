"use strict";
/* =====================================================================
   7막 「아사달의 축제」 — 왕검성 제천 축제 · 무예대회 · 리아 합류
   보스: 씨름 장사 바위 · 자객 검은 비녀 · 범 전사 강호 · 흑요석 수호령 · 부여 장사 쇠뿔
   (맨 끝에 불러옴: 적 레벨은 leveling.js의 lvAtIdx로 직접 정함)
   ===================================================================== */
(function(){const L={map7:'jpg',m_gate:'jpg',m_arena:'jpg',m_range:'jpg',m_market:'jpg',m_palace:'jpg',m_shrine7:'jpg',
  bg_festgate:'jpg',bg_arena:'jpg',bg_range:'jpg',bg_wrestle:'jpg',bg_market7:'jpg',bg_lantern:'jpg',bg_shrine7:'jpg',bg_guesthouse:'jpg',bg_royalbox:'jpg',bg_finalnight:'jpg',
  g_daeso:'png',g_bawi:'png',g_binyeo:'png',g_soeppul:'png',t_contest:'png',t_assassin:'png',t_mon7:'png',t_target:'png',fx_g:'jpg',icons_7:'png'};
  for(const k of ['geumwa','daeso','bawi','binyeo','soeppul']){L['p_'+k]='jpg';L['pl_'+k]='jpg'}
  for(const k in L){const src=`assets/${k}.${L[k]}`;ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=src}})();

/* ---------- 소리 (배경음악 4곡은 bgm_act7.mp3 한 파일 안의 구간) ---------- */
Object.assign(BGM_FILES,{festival:'bgm_act7v3#3,102.31',arena:'bgm_act7v3#105.31,206.363',night7:'bgm_act7v3#209.363,387.994',final:'bgm_act7v3#390.994,550.144'});
Object.assign(SFXS,{cheer:['cheer'],boo:['boo'],targethit:['targethit'],bodyslam:['bodyslam'],drumroll:['drumroll'],poison:['poison'],knifethrow:['knifethrow'],hornopen:['hornopen']});
if(typeof SFX_GAIN!=='undefined')Object.assign(SFX_GAIN,{cheer:.45,boo:.45,targethit:.7,bodyslam:.8,drumroll:.55,poison:.6,knifethrow:.65,hornopen:.6});

/* ---------- 병종 ---------- */
Object.assign(CLS,{
  ct_sword:{name:'칼잡이 장사',hp:180,atk:15,def:4,rng:28,cd:.95,spd:66,kind:'melee'},
  ct_spear:{name:'창 장사',hp:175,atk:15,def:3,rng:44,cd:1.0,spd:64,kind:'melee'},
  ct_fist:{name:'맨주먹 장사',hp:170,atk:12,def:3,rng:24,cd:.6,spd:76,kind:'melee'},
  ct_archer:{name:'궁수 장사',hp:130,atk:15,def:2,rng:175,cd:1.6,spd:62,kind:'ranged',proj:'arrow'},
  ct_wrestler:{name:'씨름꾼',hp:320,atk:19,def:7,rng:30,cd:1.3,spd:54,kind:'melee'},
  ct_buyeo:{name:'부여 무사',hp:240,atk:17,def:8,rng:30,cd:1.0,spd:60,kind:'melee'},
  ct_staff:{name:'봉술가',hp:180,atk:14,def:4,rng:46,cd:1.0,spd:66,kind:'melee'},
  ct_target:{name:'짚 과녁',hp:90,atk:0,def:2,rng:1,cd:99,spd:0,kind:'melee'},
  as_blade:{name:'칼 자객',hp:170,atk:17,def:3,rng:28,cd:.8,spd:76,kind:'melee'},
  as_knife:{name:'비수 자객',hp:130,atk:15,def:2,rng:165,cd:1.4,spd:70,kind:'ranged',proj:'arrow'},
  as_blow:{name:'대롱 자객',hp:120,atk:12,def:2,rng:190,cd:1.8,spd:64,kind:'ranged',proj:'arrow'},
  as_chain:{name:'쇠사슬 자객',hp:180,atk:14,def:4,rng:70,cd:1.3,spd:64,kind:'melee'},
  as_thug:{name:'몽둥이 장정',hp:320,atk:19,def:7,rng:32,cd:1.3,spd:54,kind:'melee'},
  as_smoke:{name:'연막 자객',hp:140,atk:13,def:2,rng:140,cd:2.0,spd:66,kind:'ranged',proj:'ball',splash:30},
  as_poison:{name:'독 시녀',hp:130,atk:3,def:2,rng:130,cd:2.2,spd:58,kind:'healer',heal:30},
  m7_ghost:{name:'신당지기 원혼',hp:150,atk:3,def:2,rng:130,cd:2.2,spd:56,kind:'healer',heal:30},
  m7_bird:{name:'솟대 새',hp:140,atk:15,def:2,rng:30,cd:.8,spd:86,kind:'melee'},
  m7_golem:{name:'흑요석 돌거인',hp:360,atk:17,def:11,rng:32,cd:1.4,spd:46,kind:'melee'},
  m7_cloth:{name:'헝겊 귀신',hp:180,atk:14,def:3,rng:70,cd:1.1,spd:62,kind:'melee'},
  m7_wisp:{name:'보랏빛 도깨비불',hp:120,atk:14,def:1,rng:150,cd:1.6,spd:70,kind:'ranged',proj:'orb',splash:22},
  m7_root:{name:'뿌리 짐승',hp:300,atk:20,def:7,rng:34,cd:1.2,spd:60,kind:'melee'},
  daeso:{name:'부여 왕자 대소',hp:240,atk:20,def:4,rng:200,cd:1.0,spd:70,kind:'ranged',proj:'arrow'},
  elia_t:{name:'떠돌이 검객 리아',hp:280,atk:20,def:7,rng:30,cd:.75,spd:82,kind:'melee'},
  bawi:{name:'씨름 장사 바위',hp:400,atk:24,def:10,rng:36,cd:1.3,spd:58,kind:'melee'},
  binyeo:{name:'자객 검은 비녀',hp:240,atk:20,def:4,rng:30,cd:.6,spd:84,kind:'melee'},
  soeppul:{name:'부여 장사 쇠뿔',hp:360,atk:26,def:10,rng:42,cd:1.1,spd:64,kind:'melee'},
});
ROW.contest={ct_sword:0,ct_spear:1,ct_fist:2,ct_archer:3,ct_wrestler:4,ct_buyeo:5,ct_staff:6};
ROW.assassin={as_blade:0,as_knife:1,as_blow:2,as_chain:3,as_thug:4,as_smoke:5,as_poison:6};
ROW.mon7={m7_ghost:0,m7_bird:1,m7_golem:2,m7_cloth:3,m7_wisp:4,m7_root:5};
ROW.tgt7={ct_target:0};
Object.assign(UNIT_R,{ct_wrestler:21,as_thug:21,m7_golem:23,m7_root:22,ct_target:20});
Object.assign(CLS_INFO,{
  ct_sword:{role:'근접',desc:'청동검을 든 대회 참가자. 붉은 머리띠.'},ct_spear:{role:'근접',desc:'긴 창을 두 손으로 쥔 참가자.'},ct_fist:{role:'근접',desc:'천을 감은 주먹으로 빠르게 때림.'},
  ct_archer:{role:'원거리',desc:'나무활을 쏘는 참가자.'},ct_wrestler:{role:'방어',desc:'흰 샅바를 맨 씨름꾼. 힘이 셈.'},ct_buyeo:{role:'근접',desc:'흰 털옷에 쇠칼과 둥근 방패를 든 부여 무사.'},
  ct_staff:{role:'근접',desc:'긴 나무 봉을 휘두르는 봉술가.'},ct_target:{role:'과녁',desc:'활쏘기 대회 짚 과녁. 먼저 많이 맞히는 쪽이 이김.'},
  as_blade:{role:'근접',desc:'짧은 칼을 든 검은 옷 자객.'},as_knife:{role:'원거리',desc:'비수 세 자루를 부채처럼 던짐.'},as_blow:{role:'원거리',desc:'대나무 대롱으로 독침을 불어 쏨. 맞으면 느려짐.'},
  as_chain:{role:'근접',desc:'추 달린 쇠사슬을 휘둘러 발을 묶음.'},as_thug:{role:'방어',desc:'큰 몽둥이를 든 덩치 큰 장정.'},as_smoke:{role:'원거리',desc:'흙 연막탄을 던져 넓게 터뜨림.'},
  as_poison:{role:'치유',desc:'호리병 약으로 자객들을 치료하는 독 시녀.'},
  m7_ghost:{role:'치유',desc:'청동 방울 지팡이를 든 옛 신당지기의 원혼. 원혼들을 달램.'},m7_bird:{role:'근접',desc:'흑요석 기운에 깨어난 솟대 나무새. 빠르게 쪼아댐.'},
  m7_golem:{role:'방어',desc:'흑요석 조각이 뭉쳐 걷는 돌거인.'},m7_cloth:{role:'근접',desc:'신목에 매단 헝겊이 엉킨 귀신. 길게 휘감음.'},
  m7_wisp:{role:'원거리',desc:'우는 얼굴의 보랏빛 도깨비불.'},m7_root:{role:'근접',desc:'썩은 신목 뿌리가 짐승이 됨.'},
});
const _makeUnitA7=makeUnit;makeUnit=function(o){const u=_makeUnitA7(o);const c=o.cls;
  if(!o.gen&&c){
    if(ROW.contest[c]!==undefined){u.sheet='t_contest';u.row=ROW.contest[c];u.mon=false}
    else if(ROW.assassin[c]!==undefined){u.sheet='t_assassin';u.row=ROW.assassin[c];u.mon=false}
    else if(ROW.mon7[c]!==undefined){u.sheet='t_mon7';u.row=ROW.mon7[c];u.mon=true}
    else if(c==='ct_target'){u.sheet='t_target';u.row=0;u.mon=true;u.target7=true}}
  return u};

/* ---------- 대화 인물 ---------- */
Object.assign(SPEAK,{geumwa:['부여 왕 금와','p_geumwa'],daeso:['부여 왕자 대소','p_daeso'],bawi:['씨름 장사 바위','p_bawi'],binyeo:['자객 검은 비녀','p_binyeo'],
  soeppul:['부여 장사 쇠뿔','p_soeppul'],hanum:['대신 한음',null],herald:['대회 진행관',null],crowd:['구경꾼',null],thug:['장사패',null],
  assassin:['자객',null],servant:['궁궐 하인',null],shaman7:['신당 무당',null],buyeo:['부여 무사',null]});
['geumwa','daeso','bawi','binyeo','soeppul'].forEach(k=>ST_KEYS.add(k));

/* ---------- 시작 위치 (1728×1152) ---------- */
const SP7=(x,y)=>[[x,y],[x+48,y-20],[x-48,y+20],[x+62,y+27],[x-14,y-48],[x+103,y],[x-82,y-27],[x+27,y+62],[x-55,y+68],[x+116,y+48]];
Object.assign(START,{gateS:SP7(866,990),arenaS:SP7(866,900),rangeW:SP7(400,700),marketC:SP7(866,540),palaceS:SP7(866,930),shrineS:SP7(866,1000)});
const TGT7=[[820,430],[1010,560],[1200,420],[1380,640],[930,820],[1170,890],[1470,440],[1520,880]];

/* ---------- 7막 전투 ---------- */
const M7=[2.15,2.2];
const ELIA=(at,hp=3)=>({at,captain:{cls:'elia_t',name:'떠돌이 검객 리아',key:'elia7',hp,atk:1.2,sheet:'g_elia',scale:1.26},units:[]});
Object.assign(BATTLES,{
 a7_1:{mul:M7,name:'성문 앞 소란',map:'m_gate',story:1,node:[1360,910],enemyLv:6,count:2,start:'gateS',bgm:'festival',
  objective:'축제 인파 속에서 난동 부리는 장사패와 소매치기를 모두 붙잡으세요',win:'allDead',
  groups:[{at:[866,560],aggro:300,units:['ct_fist','ct_fist','ct_sword','ct_staff']},{at:[520,720],aggro:260,units:['as_blade','as_knife','as_blade']},
          {at:[1220,720],aggro:260,units:['ct_wrestler','ct_spear','ct_archer']},{at:[866,420],delay:30,units:['ct_sword','ct_staff','ct_fist','as_poison']},
          {at:[1240,900],delay:55,units:['ct_wrestler','ct_wrestler','ct_spear','ct_archer']}],
  barks:[{at:'start',who:'thug',text:'축제는 술이지! 술값은 너희가 내!'},{at:15,who:'crowd',text:'꺄악! 내 주머니! 소매치기야!'},{at:31,who:'sera',text:'성문 쪽에서 또 몰려온다!'},{at:56,who:'jin',text:'저 덩치들, 씨름판에서 쫓겨난 놈들이네.'}],
  pre:[['sys','장마가 걷힌 아침. 왕검성 성문이 활짝 열리고, 하늘에 제사를 올리는 제천 축제의 북소리가 성 안을 가득 채운다.','bg_festgate'],
       ['yul','우와아… 사람 봐! 깃발 봐! 저기 떡! 저기 엿!','bg_festgate'],
       ['yeonhwa','제천 축제는 사흘 밤낮 이어져요. 마지막 날엔 무예대회 결승이 열리고, 이긴 사람은 왕을 직접 뵐 수 있어요.','bg_festgate'],
       ['leon','왕을 직접… 그럼 그 죽간을 바칠 수 있겠네.','bg_festgate'],
       ['danhwa','성 안에 한음의 눈이 깔려 있다. 정면으로 찾아가면 죽간은 왕께 닿기 전에 사라질 거다.','bg_festgate'],
       ['crowd','저리 비켜! 장사패가 또 행패야!','bg_festgate'],
       ['sys','성문 앞 광장 — 술 취한 장사패가 노점을 엎고, 그 틈에 소매치기들이 사람들 주머니를 턴다.'],
       ['sys','진압 — 장사패는 맷집이 세고, 검은 옷 소매치기는 빨라요. 독 시녀가 보이면 먼저 쓰러뜨리세요.']],
  post:[['sys','마지막 장사패가 엎어진 국수 솥에 얼굴을 박았다. 구경꾼들 사이에서 박수가 터진다.','bg_festgate'],
        ['crowd','잘한다! 어느 부족 장사들이오?','bg_festgate'],
        ['herald','허허, 솜씨 좋구먼. 그 솜씨면 무예대회에 나가 보시오. 예선은 오늘 낮, 큰 씨름터에서 열리오.','bg_festgate'],
        ['leon','무예대회… 나갈게요. 이겨서 왕을 뵐 거예요.','bg_festgate'],
        ['jin','근데 이상하지 않아? 소매치기들 옷이 다 똑같이 검었어. 그냥 좀도둑이 아니야.','bg_festgate'],
        ['hayun','…한 놈은 우릴 끝까지 보고 있다가 사라졌어. 우리 얼굴을 외우는 눈이었어.','bg_festgate'],
        ['sys','상인들이 고맙다며 축제 북 노리개를 쥐여 주었다.','bg_festgate'],
        ['@aff',{yul:1,jin:1}]]},
 a7_2:{mul:M7,name:'무예대회 예선',map:'m_arena',story:1,node:[800,470],enemyLv:6,count:2,start:'arenaS',bgm:'arena',
  objective:'여러 부족 장사들이 한꺼번에 붙는 난전 — 끝까지 서 있으세요 (모두 쓰러뜨리면 통과)',win:'allDead',
  groups:[{at:[866,460],aggro:9999,units:['ct_sword','ct_spear','ct_fist','ct_archer']},{at:[380,640],aggro:9999,units:['ct_staff','ct_staff','ct_fist']},
          {at:[1350,640],aggro:9999,units:['ct_wrestler','ct_spear','ct_archer']},{at:[600,420],delay:25,units:['ct_buyeo','ct_buyeo','ct_archer']},
          {at:[1130,420],delay:45,units:['ct_wrestler','ct_sword','ct_sword','ct_staff']},{at:[866,420],delay:70,units:['ct_buyeo','ct_buyeo','ct_wrestler','ct_archer','ct_spear']}],
  barks:[{at:'start',who:'herald',text:'예선 시작! 마지막까지 서 있는 무리만 본선에 오른다!'},{at:26,who:'buyeo',text:'부여 장사들 나가신다! 곰 부족은 길을 비켜라!'},
         {at:46,who:'crowd',text:'우와! 곰 부족 녀석들 아직 서 있다!'},{at:71,who:'herald',text:'마지막 무리가 들어간다!'}],
  pre:[['sys','큰 씨름터. 모래가 깔린 둥근 판을 나무 관중석이 빙 둘러싸고, 네 귀퉁이 북이 둥둥 울린다.','bg_arena'],
       ['herald','예선은 간단하오! 모두 한꺼번에 판에 올라 싸우다가, 마지막까지 서 있는 무리만 본선에 오르오. 죽이면 탈락이오!','bg_arena'],
       ['wolha','어머, 죽이면 안 된대. 곰 도련님, 살살 해.','bg_arena'],
       ['seolhwa','칼등으로 치면 된다. 어렵지 않다.','bg_arena'],
       ['sys','관중석 맨 위, 흰 털옷을 입은 사절단이 내려다본다. 그 가운데 금관을 쓴 사내가 판을 유심히 본다.','bg_arena'],
       ['yeonhwa','저 흰 털옷… 부여 사절단이에요. 이번 축제에 부여 왕이 직접 왔대요.','bg_arena'],
       ['sys','난전 — 적이 사방에서 몰려와요. 뒤로 갈수록 부여 무사와 씨름꾼이 늘어요. 원을 지어 서로 등을 지키세요.']],
  post:[['herald','그만! 서 있는 무리는… 하랑 곰 부족! 본선 진출이오!','bg_arena'],
        ['crowd','곰 부족! 곰 부족!','bg_arena'],
        ['sys','관중석에서 흰 털옷을 입은 젊은이가 내려와 판 가장자리에 선다. 등에 금박 무늬 활을 멨다.','bg_arena'],
        ['daeso','곰 부족이라. 산골 촌놈들치고 칼은 제법 쓰는군.','bg_arena'],
        ['daeso','난 부여의 왕자 대소. 내일 활쏘기 대회에 나온다면… 진짜 실력이 뭔지 보여 주지.','bg_arena'],
        ['hayun','…활이라면 나도 자신 있어.','bg_arena'],
        ['leon','나갈게요. 활쏘기든 뭐든.','bg_arena'],
        ['@aff',{hayun:1,seolhwa:1}]]},
 a7_3:{mul:M7,name:'활쏘기 대회',map:'m_range',story:1,node:[1380,300],enemyLv:6,count:2,start:'rangeW',bgm:'festival',race:20,
  objective:'과녁 맞히기 경주 — 부여 왕자 대소보다 먼저 과녁 20개를 쓰러뜨리세요 (방해꾼도 와요)',win:'race',
  allies:[{at:[330,520],captain:{cls:'daeso',name:'부여 왕자 대소',key:'daeso',hp:6,atk:1.0,sheet:'g_daeso',scale:1.26},units:[]}],
  groups:[{at:[1010,560],aggro:200,units:['ct_target']},{at:[1380,640],aggro:200,units:['ct_target']},
          {at:[1200,420],aggro:200,units:['ct_target']},{at:[930,820],aggro:200,units:['ct_target']},
          {at:[1470,300],delay:20,units:['ct_buyeo','ct_buyeo','ct_archer']},{at:[1600,900],delay:45,units:['ct_buyeo','ct_spear','ct_archer','ct_archer']},
          {at:[1600,560],delay:70,units:['ct_buyeo','ct_buyeo','ct_wrestler','ct_archer']}],
  barks:[{at:'start',who:'daeso',text:'과녁은 많다. 누가 먼저 스무 개를 쓰러뜨리나 보자!'},{at:21,who:'buyeo',text:'왕자님 길을 막아라! 곰 부족 녀석들을 밀어내!'},
         {at:22,who:'hayun',text:'부여 무사들이 우릴 막아! 반칙이야!'},{at:46,who:'crowd',text:'우우! 부여 놈들 반칙이다!'}],
  pre:[['sys','이튿날 아침. 긴 풀밭에 짚 과녁이 줄줄이 서 있다. 바퀴 달린 썰매 과녁도 보인다.','bg_range'],
       ['herald','활쏘기 대회는 겨루기요! 판 위의 과녁을 먼저 스무 개 쓰러뜨리는 쪽이 이기오. 칼로 베든 활로 쏘든 상관없소!','bg_range'],
       ['daeso','난 혼자 쏜다. 너흰 몇 명이든 데려와. 그래도 내가 이겨.','bg_range'],
       ['jin','자신만만하네. …저런 녀석일수록 꼭 뒤에 꿍꿍이가 있어.','bg_range'],
       ['yul','형, 우리 활 잘 쏘는 사람 다 앞으로!','bg_range'],
       ['sys','경주 — 과녁(짚 과녁)을 쓰러뜨리면 점수예요. 과녁은 쓰러지면 다른 자리에 다시 서요. 대소는 몇 초마다 과녁 하나를 정확히 꿰뚫어요.'],
       ['sys','궁수·술사로 먼 과녁을, 빠른 장수로 가까운 과녁을 치세요. 대소가 먼저 20개를 맞히면 져요.']],
  post:[['herald','스물! 이긴 쪽은… 하랑 곰 부족!','bg_range'],
        ['crowd','와아아아!','bg_range'],
        ['daeso','……','bg_range'],
        ['daeso','부여 무사들이 길을 막지만 않았어도… 아니, 됐다. 변명은 안 해.','bg_range'],
        ['daeso','(낮게) …고주원이라 했나. 이 이름, 잊지 않겠다.','bg_range'],
        ['sys','대소가 활을 거칠게 메고 돌아선다. 관중석 위에서 금관을 쓴 부여 왕이 고개를 천천히 끄덕였다.','bg_range'],
        ['hayun','쟤 눈… 지는 걸 처음 겪어 본 눈이야.','bg_range'],
        ['herald','장원 상품이오! 금박 각궁 한 자루!','bg_range'],
        ['@aff',{hayun:2}]]},
 a7_4:{mul:M7,name:'씨름판의 거인',map:'m_arena',story:1,node:[1040,470],enemyLv:6,count:2,start:'arenaS',bgm:'arena',
  objective:'본선 둘째 판 — 씨름 장사 바위를 쓰러뜨리세요',win:'boss',
  groups:[{at:[866,500],aggro:420,captain:{cls:'bawi',name:'씨름 장사 바위',hp:6,atk:1.25,sheet:'g_bawi',pt:'p_bawi',scale:1.4},units:['ct_wrestler','ct_wrestler','ct_fist']},
          {at:[420,600],aggro:260,units:['ct_wrestler','ct_fist','ct_fist']},{at:[1310,600],aggro:260,units:['ct_wrestler','ct_staff','ct_archer']},
          {at:[866,420],delay:40,units:['ct_wrestler','ct_wrestler','ct_fist','ct_fist']}],
  barks:[{at:'start',who:'boss',text:'으하하! 오랜만에 씨름할 맛 나는 녀석들이 왔구나!'},{at:'boss66',who:'boss',text:'제자들아! 샅바 매고 올라와라!'},
         {at:'boss33',who:'boss',text:'좋다, 좋아! 이제 진짜 힘을 보여 주마!'},{at:20,who:'danhwa',text:'저 몸에 부딪히면 튕겨 나간다. 거리를 둬라!'}],
  pre:[['sys','본선 둘째 판. 판 한가운데, 바위처럼 커다란 사내가 샅바를 고쳐 매며 웃고 있다.','bg_wrestle'],
       ['bawi','내 이름은 바위! 이 씨름판에서 십 년 동안 한 번도 안 넘어졌지!','bg_wrestle'],
       ['bawi','칼이고 창이고 다 가져와. 바위는 안 깨진다!','bg_wrestle'],
       ['yul','…형, 저 아저씨 팔뚝이 내 허리보다 굵어.','bg_wrestle'],
       ['sera','덩치가 크면 느려. 옆으로 돌아서 베면 돼.','bg_wrestle'],
       ['sys','보스 — 바위는 몸통 박치기로 주변 아군을 멀리 튕겨 내요. 2단계엔 제자들을 부르고, 3단계엔 땅울림으로 넓게 느려지게 해요.']],
  post:[['sys','쿵— 바위가 모래판에 큰대자로 뻗었다. 관중석이 한순간 조용해졌다가, 함성이 터진다.','bg_wrestle'],
        ['bawi','…크하하하! 넘어졌다! 십 년 만에 넘어졌어!','bg_wrestle'],
        ['bawi','젊은이, 기분 좋게 졌다. 이거 받아. 내 샅바다. 이걸 매면 아무도 너를 못 넘어뜨려.','bg_wrestle'],
        ['bawi','그리고… 조심해. 어젯밤 검은 옷 입은 자들이 와서, 곰 부족을 팔 하나 부러뜨려 놓으면 금을 준다더군. 난 거절했지만.','bg_wrestle'],
        ['danhwa','검은 옷… 성문 앞 소매치기들과 같은 자들이다.','bg_wrestle'],
        ['jin','돈 주는 놈이 한음이란 거, 거의 확실하네.','bg_wrestle'],
        ['@aff',{sera:1,danhwa:1}]]},
 a7_5:{mul:M7,name:'떠돌이 검객 리아',map:'m_market',story:1,node:[1400,640],enemyLv:6,count:2,start:'marketC',bgm:'tense',after:'elia',
  objective:'시장 골목에서 자객들에게 둘러싸인 떠돌이 검객 리아를 도와 자객들을 모두 물리치세요 (리아가 쓰러지면 실패)',win:'allDead',
  allies:[ELIA([1010,470],4)],
  groups:[{at:[1120,500],aggro:9999,units:['as_blade','as_blade','as_chain']},{at:[890,250],aggro:300,units:['as_knife','as_blow','as_blade']},
          {at:[1480,520],aggro:260,units:['as_thug','as_blade','as_poison']},{at:[270,580],delay:25,units:['as_blade','as_chain','as_knife','as_blow']},
          {at:[820,1000],delay:50,units:['as_thug','as_thug','as_blade','as_poison']}],
  barks:[{at:'start',who:'elia',text:'…누구지? 비켜. 이건 내 싸움이야.'},{at:6,who:'leon',text:'혼자서 열 명은 무리야! 같이 싸워!'},
         {at:26,who:'hayun',text:'왼쪽 골목에서 더 와!'},{at:51,who:'elia',text:'뒤쪽이다. …고맙다, 곰 부족.'}],
  pre:[['sys','셋째 날 낮. 축제 장터 골목. 생선 말리는 냄새와 사람들 소리로 북적인다.','bg_market7'],
       ['yul','형, 저기 꿀떡! 하나만, 딱 하나만!','bg_market7'],
       ['sys','그때 골목 끝에서 비명이 터졌다. 사람들이 갈라지고, 검은 옷 무리가 한 여인을 둘러싼다.','bg_market7'],
       ['sys','붉은 끈으로 머리를 묶은 여검객이 장검 한 자루로 그들을 막아 서 있다. 옷자락에 피가 배어 있다.','bg_market7'],
       ['assassin','그 죽간 내놔라, 떠돌이. 그럼 목숨은 붙여 주지.','bg_market7'],
       ['elia','…죽간이라면 내가 갖고 있지 않아. 몇 번을 말해야 알아듣지?','bg_market7'],
       ['jin','죽간? 우리 죽간을 찾는 놈들이 사람을 잘못 짚었나 본데.','bg_market7'],
       ['sys','합류 전투 — 리아(떠돌이 검객)가 쓰러지면 실패예요. 리아는 함께 싸워요. 쇠사슬 자객과 대롱 자객에게 맞으면 느려져요.']],
  post:[['sys','마지막 자객이 연막을 터뜨리고 지붕 위로 달아났다. 여검객이 칼을 거두고 숨을 고른다.','bg_market7'],
        ['elia','…리아다. 떠돌이 검객. 고맙다.','bg_market7'],
        ['leon','고주원이에요. 하랑 곰 부족. 저 자들이 찾는 죽간, 사실은 우리가 갖고 있어요.','bg_market7'],
        ['elia','그렇군. 붉은 끈 묶은 여자가 죽간을 들고 다닌다는 헛소문이 돌았나 보다. 덕분에 사흘째 쫓기는 중이었지.','bg_market7'],
        ['sera','…헛소문을 누가 퍼뜨렸을까. 진짜 죽간 가진 사람을 숨기려고?','bg_market7'],
        ['elia','아니. 진짜 가진 사람을 찾으려고. 이런 소문이 돌면, 진짜 주인은 반드시 움직이거든.','bg_market7'],
        ['danhwa','…우리가 방금 움직였군.','bg_market7'],
        ['elia','그래. 이제 놈들은 너희를 안다. 그러니 내가 같이 가 주지. 빚은 칼로 갚는 게 내 방식이다.','bg_market7'],
        ['@choice','a7_5c','주원은 리아에게 뭐라고 할까?',[['든든해요. 같이 가요, 리아.',{aff:{elia:2}}],['위험해질 거예요. 그래도 괜찮아요?',{aff:{elia:1,danhwa:1}}]]],
        ['sys','리아가 동료가 되었습니다! 기병과 검병, 깃발병이 함께해요.\n리아는 두꺼운 갑옷을 입고 앞에서 버티는 검객이에요.','bg_market7']]},
 a7_6:{mul:M7,name:'등불 축제 밤의 자객',map:'m_market',tint:'night',story:1,node:[1300,760],enemyLv:6,count:2,start:'marketC',bgm:'night7',
  objective:'등불 축제 밤, 일행을 덮친 자객단의 우두머리 검은 비녀를 쓰러뜨리세요',win:'boss',
  groups:[{at:[890,260],aggro:520,captain:{cls:'binyeo',name:'자객 검은 비녀',hp:7,atk:1.2,sheet:'g_binyeo',pt:'p_binyeo',scale:1.26},units:['as_blade','as_knife','as_poison']},
          {at:[270,580],aggro:300,units:['as_blade','as_chain','as_blow']},{at:[1480,520],aggro:300,units:['as_thug','as_smoke','as_knife']},
          {at:[820,1000],delay:30,units:['as_blade','as_blade','as_smoke','as_blow']},{at:[1480,520],delay:60,units:['as_thug','as_chain','as_knife','as_poison']}],
  barks:[{at:'start',who:'boss',text:'등불이 예쁘지? 너희 무덤에도 하나씩 달아 주마.'},{at:'boss66',who:'boss',text:'연기 속에서 춤을 춰 볼까.'},
         {at:'boss33',who:'elia',text:'비녀가 뒷줄을 노린다! 술사들을 지켜!'},{at:15,who:'hayun',text:'지붕 위에 대롱 든 놈들이 있어!'}],
  pre:[['sys','셋째 날 밤. 장터 골목마다 등불이 걸리고, 사람들이 소원을 적은 천을 줄에 매단다.','bg_lantern'],
       ['wolha','등불이 별처럼 예쁘네. …곰 도련님은 무슨 소원 빌었어?','bg_lantern'],
       ['leon','…내일 결승에서 이기는 거.','bg_lantern'],
       ['sera','멋없기는.','bg_lantern'],
       ['sys','그 순간, 등불 하나가 툭 끊어져 떨어졌다. 줄을 끊은 것은 비수였다.','bg_lantern'],
       ['binyeo','좋은 밤이야, 곰 부족. 죽간을 내놓고 결승을 포기하면… 내일 아침 해를 보게 해 주지.','bg_lantern'],
       ['elia','검은 비녀. 한음 대감이 부리는 자객 우두머리다. 머리에 꽂은 비녀가 칼이야.','bg_lantern'],
       ['sys','보스 — 검은 비녀는 연막 속에서 비녀 칼을 흩뿌려요(빛나는 원에서 비키세요). 2단계엔 연막 장판, 3단계엔 뒷줄로 순간 이동해 기습해요.']],
  post:[['sys','비녀가 무릎을 꿇는 순간, 검은 연기가 확 피어올랐다. 연기가 걷히자 그 자리엔 부러진 쇠비녀 하나만 남았다.','bg_lantern'],
        ['jin','도망쳤어! …이 비녀, 진짜 칼이네. 끝이 바늘처럼 뾰족해.','bg_lantern'],
        ['elia','비녀는 반드시 다시 온다. 일을 끝내지 못한 자객은 돌아갈 곳이 없으니까.','bg_lantern'],
        ['yeonhwa','(쓰러진 자객의 품에서) 이거 보세요. 신당 출입 패예요. 이 자들, 신당을 드나들었어요.','bg_lantern'],
        ['danhwa','축제 제사를 올리는 큰 신당이다. 자객이 왜 신당을…','bg_lantern'],
        ['sys','그날 밤, 객사로 돌아온 일행. 리아가 조용히 칼을 닦는다.','bg_guesthouse'],
        ['elia','…주원. 너는 왜 싸우지? 왕한테 잘 보여서 벼슬이라도 얻으려고?','bg_guesthouse'],
        ['leon','아니요. 하랑 마을 사람들이 흑요석 때문에 다치는 게 싫어서요. 그거 하나예요.','bg_guesthouse'],
        ['elia','……그래. 그럼 됐다.','bg_guesthouse'],
        ['@aff',{elia:1,wolha:1}]]},
 a7_7:{mul:M7,name:'준결승 — 범 부족 강호',map:'m_arena',story:1,node:[920,590],enemyLv:6,count:2,start:'arenaS',bgm:'arena',
  objective:'준결승 — 범 부족 전사 강호와 범 전사들을 정정당당하게 이기세요',win:'boss',
  groups:[{at:[866,470],aggro:460,captain:{cls:'t_axe',name:'범 부족 전사 강호',hp:6.5,atk:1.3,sheet:'g_gangho',pt:'p_gangho',scale:1.3,mh:'sweep'},units:['t_axe','t_brute','t_shaman']},
          {at:[420,600],aggro:280,units:['t_spear','t_spear','t_archer']},{at:[1310,600],aggro:280,units:['t_axe','t_sling','t_archer']},
          {at:[866,420],delay:40,units:['t_brute','t_tamer','t_spear','t_archer']}],
  barks:[{at:'start',who:'gangho',text:'오랜만이다, 곰 부족! 이번엔 봐주지 않는다!'},{at:'boss66',who:'gangho',text:'범 부족 전사들아, 함성을 질러라!'},
         {at:'boss33',who:'gangho',text:'크… 역시 너희다. 끝까지 간다!'}],
  pre:[['sys','넷째 날 아침, 준결승. 반대편 출입구에서 범 가죽을 두른 전사들이 들어선다.','bg_arena'],
       ['gangho','곰 부족! 설산에서 함께 싸운 뒤로 한 번은 제대로 겨뤄 보고 싶었다!','bg_arena'],
       ['leon','강호 형! 범 부족도 대회에 나왔어요?','bg_arena'],
       ['gangho','족장님이 보내셨지. 범 부족의 이름을 왕검성에 알리라고. 그러니 정정당당하게, 온 힘으로 오너라!','bg_arena'],
       ['sera','…좋아. 봐주는 건 실례야.','bg_arena'],
       ['sys','준결승 — 강호는 도끼를 크게 휘둘러 주변을 베요. 범 부족 무당은 전사들을 치료하니 먼저 노리세요.']],
  post:[['sys','강호가 도끼를 내려놓고 모래판에 털썩 주저앉았다. 그리고 크게 웃었다.','bg_arena'],
        ['gangho','하하하! 졌다! 곰 부족, 정말 강해졌구나!','bg_arena'],
        ['gangho','결승 상대는 부여의 쇠뿔이다. 쇠칼 한 자루로 장정 다섯을 한 번에 넘긴다더군. 대소 왕자가 직접 데려온 장사야.','bg_arena'],
        ['gangho','그리고… 어젯밤 신당 쪽에서 보랏빛이 번쩍이는 걸 봤다. 설산에서 본 그 빛이었어.','bg_arena'],
        ['yeonhwa','신당… 자객들이 드나들던 곳이에요. 결승 전에 가 봐야 해요.','bg_arena'],
        ['@aff',{sera:1,yul:1}]]},
 a7_8:{mul:M7,name:'신당의 흑요석',map:'m_shrine7',tint:'dusk',story:1,node:[280,220],enemyLv:6,count:2,start:'shrineS',bgm:'night7',
  objective:'큰 신당 제단 아래에서 깨어난 흑요석 수호령을 쓰러뜨리세요',win:'boss',
  groups:[{at:[868,430],aggro:520,captain:{cls:'m7_golem',name:'흑요석 수호령',hp:5.5,atk:1.3,scale:1.75},units:['m7_ghost','m7_wisp','m7_wisp']},
          {at:[520,330],aggro:280,units:['m7_bird','m7_bird','m7_cloth']},{at:[1200,330],aggro:280,units:['m7_cloth','m7_ghost','m7_wisp']},
          {at:[300,760],aggro:260,units:['m7_root','m7_bird','m7_wisp']},{at:[1430,760],delay:30,units:['m7_root','m7_cloth','m7_bird']},
          {at:[520,330],delay:60,units:['m7_golem','m7_root','m7_ghost','m7_wisp']}],
  barks:[{at:'start',who:'shaman7',text:'어서 달아나시오! 제단이… 제단이 깨졌소!'},{at:'boss66',who:'yeonhwa',text:'제단 틈으로 보랏빛이 더 새어 나와요!'},
         {at:'boss33',who:'danhwa',text:'저 돌덩이 가슴의 빛이 심장이다. 몰아쳐라!'},{at:20,who:'yul',text:'솟대 새가 살아 움직여!'}],
  pre:[['sys','해 질 녘, 왕검성 큰 신당. 오래된 신목에 오색 천이 펄럭이고, 솟대 끝 나무새들이 하늘을 본다.','bg_shrine7'],
       ['shaman7','누구시오? 축제 제사 전날엔 아무도 못 들어오오.','bg_shrine7'],
       ['yeonhwa','제단 아래… 여기서 흑요석 기운이 느껴져요. 아주 많이, 아주 깊이.','bg_shrine7'],
       ['shaman7','그럴 리가! 이 제단은… 한음 대감 댁에서 지난봄 새로 쌓아 주신 것인데…','bg_shrine7'],
       ['sys','쩌억— 제단 돌판이 갈라지며 보랏빛이 솟구친다. 신목 뿌리가 꿈틀거리고 솟대 새들이 눈을 뜬다.','bg_shrine7'],
       ['sys','보스 — 흑요석 수호령은 흑요석 조각을 터뜨려요(빛나는 원에서 비키세요). 2단계엔 도깨비불을 부르고, 3단계엔 가까이 있으면 저주로 피해를 입어요. 원혼 신당지기는 괴물들을 치료해요.']],
  post:[['sys','수호령의 몸이 무너지며 흑요석 조각이 우수수 쏟아졌다. 제단 아래, 깊은 구덩이 안에 흑요석이 산처럼 쌓여 있다.','bg_shrine7'],
        ['yeonhwa','…이건 그냥 흑요석이 아니에요. 다듬어서 화살촉과 창날로 만든 거예요. 수천 개나.','bg_shrine7'],
        ['danhwa','신당 제단 밑에 무기 창고라… 제사 때는 아무도 제단을 안 건드리니, 숨기기엔 딱 좋지.','bg_shrine7'],
        ['jin','한나라 상단이 실어 나르던 상자, 다 여기로 왔네.','bg_shrine7'],
        ['elia','이걸 왕께 보이면 한음은 끝이다. …그래서 놈들이 그렇게 급했던 거군.','bg_shrine7'],
        ['leon','내일 결승에서 이기고, 왕 앞에서 다 말할 거야. 죽간도, 신당도.','bg_shrine7'],
        ['@aff',{yeonhwa:1,elia:1}]]},
 a7_9:{mul:M7,name:'결승 전야의 독',map:'m_palace',tint:'night',story:1,node:[820,110],enemyLv:6,count:2,start:'palaceS',bgm:'night7',
  objective:'술잔에 독을 탄 자객 검은 비녀를 150초 안에 붙잡으세요 (연막을 타고 달아나요)',win:'boss',
  groups:[{at:[866,430],aggro:900,captain:{cls:'binyeo',name:'자객 검은 비녀',hp:4,atk:1.1,sheet:'g_binyeo',pt:'p_binyeo',scale:1.26},units:['as_poison','as_blade']},
          {at:[420,600],aggro:300,units:['as_blade','as_chain','as_blow']},{at:[1300,600],aggro:300,units:['as_thug','as_knife','as_smoke']},
          {at:[866,980],delay:35,units:['as_blade','as_blade','as_knife','as_poison']},{at:[420,450],delay:70,units:['as_thug','as_chain','as_smoke','as_blow']}],
  barks:[{at:'start',who:'boss',text:'아쉽네. 한 모금만 마셨으면 편했을 텐데.'},{at:'boss66',who:'boss',text:'잡아 봐. 연기 속의 비녀를!'},
         {at:'boss33',who:'elia',text:'독 안개다! 한곳에 몰려 있지 마!'},{at:100,who:'sys',text:'새벽이 다가온다! 날이 밝으면 비녀가 성 밖으로 빠져나가요!'}],
  pre:[['sys','결승 전날 밤. 왕궁 뜰에서 본선 장사들을 위한 잔치가 열렸다. 횃불 아래 고기 굽는 냄새가 퍼진다.','bg_finalnight'],
       ['servant','곰 부족 장사님, 왕께서 내리신 술이옵니다. 한 잔 드시지요.','bg_finalnight'],
       ['leon','고맙습니다. 그럼…','bg_finalnight'],
       ['hayun','잠깐! 주원, 마시지 마. 저 하인… 아까 술잔에 뭘 털어 넣었어.','bg_finalnight'],
       ['sys','리아가 술잔을 쳐서 떨어뜨린다. 바닥에 쏟아진 술이 지글지글 끓으며 초록 연기를 피운다.','bg_finalnight'],
       ['servant','…눈썰미 좋은 계집이 있었네.','bg_finalnight'],
       ['sys','하인이 얼굴을 쓸어내리자 가면이 벗겨진다. 부러진 비녀 대신 새 쇠비녀를 꽂은— 검은 비녀다.','bg_finalnight'],
       ['sys','추격 — 비녀는 가까이 가면 연막을 터뜨려 멀리 달아나요. 날이 밝기 전(150초)에 쓰러뜨리세요. 독 안개 원 안에선 피해를 입어요.']],
  post:[['sys','진이 비녀의 발목을 걸고, 리아의 칼등이 비녀의 손목을 쳤다. 쇠비녀가 땅에 떨어진다.','bg_finalnight'],
        ['binyeo','……큭. 한음 대감은 날 버리겠지. 일을 두 번이나 그르쳤으니.','bg_finalnight'],
        ['elia','그럼 말해. 누가 시켰는지 왕 앞에서.','bg_finalnight'],
        ['binyeo','말하면… 살려 줄 건가?','bg_finalnight'],
        ['leon','살려 줄게요. 대신 다 말해요.','bg_finalnight'],
        ['sys','그때, 횃불을 든 궁궐 수비대가 뜰로 몰려들었다. 그 앞에 비단옷을 입은 늙은 대신이 서 있다.','bg_finalnight'],
        ['hanum','이 밤에 무슨 소란인가. …그 자객은 우리가 데려가 문초하겠다.','bg_finalnight'],
        ['danhwa','(낮게) 한음이다. 증인을 데려가 입을 막으려는 거다.','bg_finalnight'],
        ['hanum','곰 부족은 내일 결승이나 준비하게. 축제의 흥을 깨지 말고.','bg_finalnight'],
        ['sys','비녀는 수비대에 끌려갔다. 일행은 아무 말도 하지 못하고 그 뒷모습을 바라보았다.','bg_finalnight'],
        ['@aff',{hayun:1,jin:1}]]},
 a7_10:{mul:[1.7,1.75],name:'무예대회 결승 — 쇠뿔',map:'m_arena',story:1,node:[920,410],enemyLv:7,count:2,start:'arenaS',bgm:'final',
  objective:'무예대회 결승 — 부여 장사 쇠뿔을 쓰러뜨리세요',win:'boss',
  groups:[{at:[866,470],aggro:520,captain:{cls:'soeppul',name:'부여 장사 쇠뿔',hp:3.3,atk:1.1,sheet:'g_soeppul',pt:'p_soeppul',scale:1.45},units:['ct_buyeo','ct_buyeo','ct_archer','ct_staff']},
          {at:[380,640],aggro:280,units:['ct_buyeo','ct_spear','ct_archer']},{at:[1350,640],aggro:280,units:['ct_buyeo','ct_wrestler','ct_archer']},
          {at:[420,500],delay:45,units:['ct_buyeo','ct_buyeo','ct_spear']},{at:[1310,500],delay:85,units:['ct_buyeo','ct_wrestler','ct_archer','ct_archer']}],
  barks:[{at:'start',who:'boss',text:'곰 부족 꼬마들. 쇠뿔의 칼은 뿔처럼 들이받는다!'},{at:'boss66',who:'boss',text:'부여 무사들아, 올라와라! 왕자님 앞에서 한 놈도 남기지 마!'},
         {at:'boss33',who:'boss',text:'뿔피리를 불어라! 이제부터는 끝장이다!'},{at:'boss15',who:'daeso',text:'(관중석에서) 쇠뿔! 지면 부여로 돌아오지 마라!'}],
  pre:[['sys','다섯째 날, 결승. 관중석이 꽉 찼다. 맨 위 왕의 자리에는 왕검성의 부루왕과, 그 곁에 부여의 금와왕이 앉아 있다.','bg_royalbox'],
       ['geumwa','…저 곰 부족 젊은이가 대소를 이겼다는 아이인가.','bg_royalbox'],
       ['daeso','운이 좋았을 뿐입니다, 아버님. 오늘은 쇠뿔이 저 녀석의 뿔을 꺾을 겁니다.','bg_royalbox'],
       ['geumwa','……','bg_royalbox'],
       ['sys','금와왕은 대답 없이 판 위의 주원을 오래 바라보았다. 마치 잊고 있던 누군가를 떠올리는 얼굴로.','bg_royalbox'],
       ['soeppul','네가 고주원이냐. 왕자님 체면을 구긴 값, 오늘 받아 간다.','bg_arena'],
       ['leon','받아 가 봐요. 난 오늘 꼭 이겨야 하니까.','bg_arena'],
       ['sys','막 보스 — 쇠뿔은 체력이 3줄이에요. 쇠칼로 앞을 크게 베고(빛나는 원에서 비키세요), 2단계엔 돌진과 부하 호출, 3단계엔 뿔피리로 광폭해져 더 빨리 베요.']],
  post:[['@aff',{elia:1}],
        ['sys','쇠뿔의 쇠칼이 두 동강 나며 모래판에 꽂혔다. 거구가 천천히 무릎을 꿇는다.','bg_arena'],
        ['herald','결승 승자— 하랑 곰 부족, 고주원!','bg_arena'],
        ['crowd','고주원! 고주원! 고주원!','bg_arena'],
        ['soeppul','…졌다. 쇠뿔이 졌어. 곰 부족, 네 칼은 무겁구나.','bg_arena'],
        ['sys','관중석 위에서 대소가 이를 악물고 자리를 박차고 나간다. 금와왕은 끝까지 주원에게서 눈을 떼지 않았다.','bg_royalbox'],
        ['geumwa','(혼잣말) …그 눈. 그 활 솜씨. 설마… 그 아이의 아들인가.','bg_royalbox'],
        ['sys','진행관이 주원을 왕의 자리 앞으로 이끈다. 주원이 품에서 죽간을 꺼내 두 손으로 받쳐 든다.','bg_royalbox'],
        ['leon','왕이시여, 아뢸 말씀이 있습니다. 이 죽간과, 큰 신당 제단 밑에—','bg_royalbox'],
        ['hanum','멈추어라!','bg_royalbox'],
        ['hanum','오늘은 하늘에 제사를 올리는 날이다. 촌구석 아이의 투정으로 축제의 흥을 깨지 마라. 상은 내일 내리시리라.','bg_royalbox'],
        ['king','……한음 대감의 말이 옳다. 주원, 상은 내일 주겠다. 오늘은 물러가 쉬어라.','bg_royalbox'],
        ['sys','주원의 손에 든 죽간이 떨렸다. 그날 밤 축제의 마지막 불꽃이 하늘로 올랐지만, 일행 중 누구도 웃지 않았다.','bg_lantern'],
        ['sys','7막 「아사달의 축제」 완료!\n리아가 동료가 되었고, 쇠뿔의 쇠칼(전설)과 장원 메달을 얻었어요.\n다음 이야기 8막 「성 안의 그림자」는 제작 중이에요. 지금은 10막 「흑철의 그림자」로 이어져요. (지도 위 [막 선택])','bg_lantern']]},
 /* 7막 보조 전투 */
 s_a7_gamble:{mul:M7,name:'축제 노름판 소동',map:'m_gate',side:1,unlock:'a7_3',node:[1180,800],enemyLv:6,count:2,start:'gateS',bgm:'festival',
  objective:'노름판에서 시비를 건 장사패와 소매치기를 정리하세요',win:'allDead',
  groups:[{at:[866,560],aggro:280,units:['ct_fist','ct_wrestler','as_blade']},{at:[520,720],aggro:260,units:['as_knife','as_blade','ct_staff']},{at:[1220,720],delay:30,units:['ct_wrestler','ct_spear','as_poison','ct_archer']}],
  pre:[['crowd','노름판에서 장사패가 판을 엎었소! 좀 말려 주시오!']],post:[['crowd','허허, 고맙소! 이거 축제 북 노리개요. 흥이 절로 날 거요!']]},
 s_a7_night:{mul:M7,name:'신당 밤 순찰',map:'m_shrine7',tint:'night',side:1,unlock:'a7_8',node:[440,340],enemyLv:6,count:2,start:'shrineS',bgm:'night7',
  objective:'아직 신당을 떠도는 흑요석 원혼들을 잠재우세요',win:'allDead',
  groups:[{at:[520,330],aggro:260,units:['m7_bird','m7_cloth','m7_wisp']},{at:[1200,330],aggro:260,units:['m7_golem','m7_ghost','m7_wisp']},{at:[868,430],delay:30,units:['m7_root','m7_cloth','m7_bird','m7_wisp']}],
  pre:[['shaman7','밤마다 제단 쪽에서 우는 소리가 나오… 한 번만 더 살펴 주시오.']],post:[['shaman7','이제야 신목이 편히 숨을 쉬는구려. 이 해독초 잔을 가져가시오.']]},
});
for(const id of ['a7_1','a7_2','a7_3','a7_4','a7_5','a7_6','a7_7','a7_8','a7_9','a7_10','s_a7_gamble','s_a7_night'])BATTLES[id].id=id;

/* 6막 끝 안내 문구 */
(function(){const p=BATTLES.a6_10&&BATTLES.a6_10.post;if(p){const l=p[p.length-1];if(l&&/7막/.test(l[1]))l[1]='6막 「아사달 가는 길」 완료!\n진이 동료가 되었고, 갈치의 쌍검(전설)와 외눈 가리개를 얻었어요.\n다음은 7막 「아사달의 축제」 — 왕검성 제천 축제와 무예대회! (지도 위 [막 선택])'}})();

/* ---------- 7막 장(章) ---------- */
(function(){const i=CHAPTERS.findIndex(c=>c.no===6);CHAPTERS.splice(i+1,0,{no:7,name:'아사달의 축제',map:'map7',hub:[1400,1080],
  story:['a7_1','a7_2','a7_3','a7_4','a7_5','a7_6','a7_7','a7_8','a7_9','a7_10'],side:['s_a7_gamble','s_a7_night']})})();
ACT_BOSS.add('a7_10');
/* 레벨 템포(leveling.js): 1장 7막 = 진도 60~69 */
(function(){if(typeof lvAtIdx!=='function')return;const base=60;
  ['a7_1','a7_2','a7_3','a7_4','a7_5','a7_6','a7_7','a7_8','a7_9','a7_10'].forEach((id,s)=>{BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+s))});
  ['s_a7_gamble','s_a7_night'].forEach(id=>BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+5)-1))})();

/* ---------- 7막 유니크·전설 (icons_7 4×2) ---------- */
(function(){const X=[['x7_ironhorn','weapon','gsword','쇠뿔의 쇠칼',{atkPct:11,critDmg:14,armorPen:6,hpPct:4},'부여 장사 쇠뿔이 쓰던 묵직한 쇠칼. 소뿔 모양 코등이가 달렸다.',5,[0,0]],
  ['x7_daesobow','weapon','bow','금박 각궁',{atkPct:8,rangePct:8,crit:5,acc:6},'활쏘기 대회 장원 상품. 금박으로 사슴 무늬를 새긴 각궁.',4,[1,0]],
  ['x7_satba','acc','norigae','바위의 샅바',{hpPct:8,dmgRed:5,def:4},'씨름 장사 바위가 십 년 동안 맨 흰 샅바. 매면 발이 땅에 붙는다.',4,[2,0]],
  ['x7_hairpin','weapon','dagger','검은 비녀',{atkPct:8,crit:8,critDmg:10,aspd:4},'자객 검은 비녀가 꽂던 쇠비녀. 끝이 바늘처럼 뾰족하다.',4,[3,0]],
  ['r7_medal','acc','amulet','무예대회 장원 메달',{atkPct:5,hpPct:6,crit:3,allAtk:1},'해와 새가 새겨진 청동 메달. 제천 축제 무예대회의 장원만 받는다.',5,[0,1]],
  ['x7_buyeocoat','armor','leather','부여의 흰 털옷',{hpPct:10,eva:4,dmgRed:3},'금와왕이 보낸 흰 털옷. 털 안감이 따뜻하고 가볍다.',4,[1,1]]];
  for(const [id,slot,type,name,mods,desc,grade,ic] of X){const B=itemBase(slot,type,7);const m={...mods};
    ITEMS[id]={name,slot,type,grade,price:0,mods:{...B.mods,...m},fixed:m,desc,special:true,ilvl:7,icon:['icons_7',ic[0],ic[1]]}}})();
CONS.antidote={name:'해독초 잔',price:200,battle:true,desc:'아군 전체의 나쁜 효과를 풀고 체력 15% 회복'};
CONS.drumcharm={name:'축제 북 노리개',price:240,battle:true,desc:'아군 전체 공격력 +15%·공격 속도 +15% (10초)'};
const _iconOfA7=iconOf;iconOf=function(id){if(id==='antidote')return['icons_7',2,1];if(id==='drumcharm')return['icons_7',3,1];return _iconOfA7(id)};
const _iconHTMLA7=iconHTML;iconHTML=function(id,sz=32){const ic=typeof id==='string'?iconOf(id):id;
  if(ic&&ic[0]==='icons_7')return`<i class="ico" style="width:${sz}px;height:${sz}px;image-rendering:auto;background-image:url(assets/icons_7.png);background-position:-${ic[1]*sz}px -${ic[2]*sz}px;background-size:${4*sz}px auto"></i>`;
  return _iconHTMLA7(id,sz)};
const _useConsA7=useCons;useCons=function(id){if(id!=='antidote'&&id!=='drumcharm')return _useConsA7(id);
  if(!W||W.over||(S.cons[id]||0)<=0||W.consCd>0)return false;const C=ctrlGen();if(!alive(C))return false;
  if(id==='antidote'){sfx('heal');W.fx.push({k:'ring',x:C.x,y:C.y-10,t:0,c:'#a8f0a0',r:320});
    for(const a of W.units)if(!a.dead&&a.team===0){a.buffs=a.buffs.filter(b=>!(b.v<0));a.hp=Math.min(a.maxhp,a.hp+a.maxhp*.15)}}
  else{sfx('drumroll');W.fx.push({k:'ring',x:C.x,y:C.y-10,t:0,c:'#ffb060',r:320});
    for(const a of W.units)if(!a.dead&&a.team===0){addBuff(a,'atkPct',15,10,'drumcharm');addBuff(a,'aspd',15,10,'drumcharm')}}
  S.cons[id]--;W.consCd=1;saveGame();if(typeof updateHud==='function')updateHud();return true};
const A7_GIFT={a7_3:['x7_daesobow'],a7_4:['x7_satba'],a7_6:['x7_hairpin'],a7_10:['x7_ironhorn','r7_medal','x7_buyeocoat']};
const A7_CONS={a7_1:{drumcharm:2},a7_9:{antidote:2},s_a7_gamble:{drumcharm:1},s_a7_night:{antidote:1}};
const _battleRewardsA7=battleRewards;battleRewards=function(win){const id=W&&W.bid,first=id&&!isCleared(id);const rep=_battleRewardsA7(win);
  if(win&&first&&A7_GIFT[id]){A7_GIFT[id].forEach(it=>{grantItem(it);rep.drops.push('★ '+ITEMS[it].name)});saveGame()}
  if(win&&A7_CONS[id]&&(first||BATTLES[id].side)){for(const k in A7_CONS[id]){S.cons[k]=(S.cons[k]||0)+A7_CONS[id][k];rep.drops.push(`${CONS[k].name} ×${A7_CONS[id][k]}`)}saveGame()}return rep};

/* ---------- 보스 단계 패턴 ---------- */
Object.assign(BP,{
 a7_4:[{n:'몸통 박치기',t:'가까운 아군을 멀리 튕겨 냄 — 붙어 있지 말 것'},{n:'제자들 올라와라',t:'12초마다 씨름꾼 둘을 부름 — 졸개 먼저',summon:{every:12,list:['ct_wrestler','ct_fist'],max:6}},
       {n:'땅울림',t:'세지지만 받는 피해 +25% · 가까이 있으면 느려짐 — 몰아치기',berserk:1,aura:{r:120,mul:.15,slow:30}}],
 a7_6:[{n:'비녀 칼 흩뿌리기',t:'빛나는 원에 비녀 칼이 쏟아짐 — 원 밖으로'},{n:'연막 장판',t:'8초마다 연막 3곳 — 원 안에서 피해를 입음',zones:{every:8,n:3,r:80,mul:.9,col:'#b0a0c8',fx:['fx_g',2]}},
       {n:'그림자 기습',t:'9초마다 뒷줄로 순간 이동해 기습 — 뒷줄을 지키기',blink:{every:9,mul:1.3}}],
 a7_7:[{n:'범 도끼',t:'도끼를 크게 휘두름'},{n:'범 부족 함성',t:'12초마다 범 전사 둘이 뛰어듦 — 졸개 먼저',summon:{every:12,list:['t_axe','t_spear'],max:6}},
       {n:'끝장 승부',t:'세지지만 받는 피해 +25% — 몰아치기',berserk:1}],
 a7_8:[{n:'흑요석 파편',t:'흑요석 조각이 터짐 — 빛나는 원에서 비키기',zones:{every:9,n:2,r:85,mul:1.0,col:'#b060ff',fx:['fx_g',4]}},
       {n:'도깨비불 부르기',t:'11초마다 도깨비불과 솟대 새를 부름 — 졸개 먼저',summon:{every:11,list:['m7_wisp','m7_bird'],max:6},zones:{every:8,n:3,r:85,mul:1.0,col:'#b060ff',fx:['fx_g',4]}},
       {n:'저주의 심장',t:'가까이 있으면 저주 피해 · 9초마다 아군 둘에 표식 — 흩어지기',aura:{r:110,mul:.18,slow:20},mark:{every:9,n:2,r:95,mul:1.1}}],
 a7_9:[{n:'독 비녀',t:'비녀를 던지며 달아남'},{n:'독 안개',t:'8초마다 독 안개 3곳 — 원 안에서 피해를 입음',zones:{every:8,n:3,r:80,mul:.9,col:'#90e060',fx:['fx_g',3]}},
       {n:'독 표식',t:'9초마다 아군 둘에 독 표식 — 흩어지기',mark:{every:9,n:2,r:90,mul:1.0},zones:{every:7,n:3,r:80,mul:.9,col:'#90e060',fx:['fx_g',3]}}],
 a7_10:[{n:'쇠칼 내려치기',t:'앞쪽을 크게 벰 — 빛나는 원이 보이면 비키기'},{n:'부여의 돌진',t:'7초마다 붉은 선을 따라 돌진 + 12초마다 부여 무사 호출 — 선 옆으로, 졸개 먼저',charge:{every:7,mul:1.5},summon:{every:12,list:['ct_buyeo','ct_buyeo'],max:6}},
       {n:'뿔피리',t:'광폭 — 더 빨리 베고 받는 피해 +25% — 몰아치기',berserk:1,charge:{every:8,mul:1.5}}],
});
BOSS_UNIQ.bawi={n:'몸통 박치기',d:'6초마다 가까운 아군을 멀리 튕겨 냄',g:'💥'};
BOSS_UNIQ.binyeo={n:'비녀 칼',d:'8초마다 빛나는 원에 비녀 칼을 흩뿌림',g:'🗡'};
BOSS_UNIQ.soeppul={n:'쇠칼 내려치기',d:'7초마다 앞쪽 원을 크게 벰',g:'⚔'};

/* ---------- 전투 준비 ---------- */
function nearW7(x,y){if(walkable(x,y))return[x,y];const [cx,cy]=nearestWalkCell(Math.floor(x/CELL),Math.floor(y/CELL));return[(cx+.5)*CELL,(cy+.5)*CELL]}
const ARENA7=new Set(['a7_2','a7_4','a7_7','a7_10']);
const _newBattleA7=newBattle;newBattle=function(id){_newBattleA7(id);const def=BATTLES[id];if(!W)return;
  if(def.race){W.race={need:def.race,p:0,d:0,q:[]};const used=new Set();
    for(const u of W.units)if(u.target7){u.slot7=TGT7.findIndex((p,i)=>!used.has(i)&&Math.hypot(p[0]-u.x,p[1]-u.y)<80);if(u.slot7<0)u.slot7=TGT7.findIndex((p,i)=>!used.has(i));if(u.slot7<0){u.extra7=1;continue}used.add(u.slot7);[u.x,u.y]=nearW7(...TGT7[u.slot7])}
    W.units=W.units.filter(u=>!u.extra7);   /* 적 규모 설정으로 과녁이 자리(8곳)보다 많이 생기면 남는 과녁은 뺌 */
    for(let i=0;i<TGT7.length;i++)if(!used.has(i))W.race.q.push({t:.5+i*.3,slot:i})}
  if(id==='a7_9'){W.tl7=150}
  if(ARENA7.has(id))setTimeout(()=>{sfx('drumroll');setTimeout(()=>sfx('cheer'),1600)},500);
  else if(id==='a7_3')setTimeout(()=>sfx('cheer'),700);
  else if(id==='a7_6')setTimeout(()=>sfx('knifethrow'),900);
  else if(id==='a7_9')setTimeout(()=>sfx('poison'),900);
  else if(id==='a7_8'||id==='s_a7_night')setTimeout(()=>sfx('ghostwail'),900);
  if(id==='a7_10')setTimeout(()=>sfx('hornopen'),2600)};
function spawnTarget7(slot){const [x,y]=nearW7(...TGT7[slot]);const f=troopFinal('ct_target',W.enemyLv,{},{},{});f.hp=Math.round(f.hp*W.mul[0]);f.atk=0;
  const u=makeUnit({team:1,cls:'ct_target',x,y,group:0,stats:f});u.slot7=slot;W.units.push(u);spFx('fx_g',0,x,y-30,90,.4,{a:.6})}
function raceMsg(){const C=ctrlGen();if(C&&W.race)pushText(C.x,C.y-100,`과녁  곰 부족 ${W.race.p} : ${W.race.d} 대소`,'#ffe08a',1)}
/* 경주 · 시간 제한 */
const _checkEndA7=checkEnd;checkEnd=function(){if(!W||W.over)return _checkEndA7();
  if(W.race){if(W.gens.every(g=>g.dead)){endBattle(false);return}
    if(W.race.p>=W.race.need){W.units.forEach(u=>{if(u.team===1&&!u.dead){u.dead=true;u.deadT=0}});sfx('cheer');endBattle(true);return}
    if(W.race.d>=W.race.need){pushText(ctrlGen().x,ctrlGen().y-90,'대소가 먼저 스무 개!','#ff6060',1);sfx('boo');endBattle(false);return}return}
  if(W.bid==='a7_5'){const R=W.units.find(u=>u.npcGen==='elia7');if(R&&R.dead){pushText(R.x,R.y-60,'리아가 쓰러졌다!','#ff6060',1);endBattle(false);return}}
  if(W.tl7&&W.time>=W.tl7&&!(W.boss&&W.boss.dead)){pushText(ctrlGen().x,ctrlGen().y-90,'놓쳤다…!','#ff6060',1);endBattle(false);return}
  return _checkEndA7()};

/* ---------- 보스 기술 · 대소 · 리아 ---------- */
const _updateA7=update;update=function(dt){_updateA7(dt);if(!W||W.over)return;
  if(W.race){for(const q of W.race.q)q.t-=dt;const ready=W.race.q.filter(q=>q.t<=0);W.race.q=W.race.q.filter(q=>q.t>0);ready.forEach(q=>spawnTarget7(q.slot));
    for(const u of W.units)if(u.target7&&!u.dead){u.moving=false;u.path=null;if(u.slot7!=null){const p=nearW7(...TGT7[u.slot7]);u.x=p[0];u.y=p[1]}}}
  if(W.tl7){const left=Math.ceil(W.tl7-W.time);if(left!==W._left7&&left>=0&&left%10===0){W._left7=left;const C=ctrlGen();if(C)pushText(C.x,C.y-100,`날 밝기까지 ${left}초`,'#ffe08a',1)}}
  for(const u of W.units){if(u.dead)continue;
    /* 대소: 몇 초마다 과녁 하나를 꿰뚫음 (뒤처질수록 빨라짐) */
    if(u.npcGen==='daeso'&&W.race){u.snipeT=(u.snipeT==null?3:u.snipeT)-dt;if(u.snipeT<=0){const tg=W.units.filter(e=>!e.dead&&e.target7);
      if(tg.length){const gap=W.race.p-W.race.d;u.snipeT=Math.max(2.2,3.2-gap*.12);u.atkAnim=.4;u.skillAnim=.4;const t=tg.sort((a,b)=>dist(a,u)-dist(b,u))[Math.floor(Math.random()*Math.min(3,tg.length))];
        W.fx.push({k:'ring',x:t.x,y:t.y-30,t:0,c:'#ffd27a',r:40});sfx('targethit');spFx('fx_g',0,t.x,t.y-34,120,.5,{a:1});damage(u,t,t.hp+9999,{skill:true,noBurn:true})}else u.snipeT=.5}}
    /* 리아(합류 전) */
    if(u.team===0&&u.npcGen==='elia7'){u.guardT=(u.guardT==null?6:u.guardT)-dt;if(u.guardT<=0&&W.units.some(e=>!e.dead&&e.team===1&&dist(e,u)<120)){u.guardT=8;u.skillAnim=.6;sfx('hit5');
      spFx('fx_g',5,u.x,u.y-30,200,.6,{a:.9});for(const e of W.units)if(!e.dead&&e.team===1&&dist(e,u)<120)damage(u,e,atkOf(u)*1.4,{skill:true})}}
    if(u.team!==1||!u.boss)continue;
    if(u.cls==='bawi'){u.shoveT=(u.shoveT==null?5:u.shoveT)-dt;if(u.shoveT<=0&&W.units.some(a=>!a.dead&&a.team===0&&dist(a,u)<160)){u.shoveT=6;u.skillAnim=.8;sfx('bodyslam');W.shake=.6;
      spFx('fx_g',1,u.x,u.y-10,280,.8,{a:.95});pushText(u.x,u.y-120,'박치기!','#ffd090',0);
      for(const a of W.units)if(!a.dead&&a.team===0&&dist(a,u)<150+(a.r||12)){damage(u,a,atkOf(u)*1.3,{skill:true});const d=Math.max(1,dist(a,u));
        const [nx,ny]=nearW7(a.x+(a.x-u.x)/d*110,a.y+(a.y-u.y)/d*80);a.x=nx;a.y=ny;a.path=null;if(bpPhase(u)>=3)addBuff(a,'spd',-35,2.5,'stomp')}}}
    if(u.cls==='binyeo'){u.pinT=(u.pinT==null?5:u.pinT)-dt;if(u.pinT<=0){const tg=W.units.filter(a=>!a.dead&&a.team===0&&dist(a,u)<420);
      if(tg.length){u.pinT=8;u.skillAnim=.6;const t=tg[Math.floor(Math.random()*tg.length)];const tx=t.x,ty=t.y;sfx('knifethrow');
        W.fx.push({k:'ring',x:tx,y:ty-6,t:0,c:'#d0c0ff',r:95});pushText(u.x,u.y-100,'비녀 칼','#d0c0ff',0);
        W.delayed.push({t:.9,f:()=>{if(!W||W.over)return;spFx('fx_g',2,tx,ty-30,200,.7,{a:1});
          for(const a of W.units)if(!a.dead&&a.team===0&&Math.hypot(a.x-tx,a.y-ty)<95){damage(u,a,atkOf(u)*1.3,{skill:true});addBuff(a,'spd',-30,2,'pin')}}})}else u.pinT=1}
      if(W.bid==='a7_9'){u.fleeT=(u.fleeT==null?3:u.fleeT)-dt;const near=W.units.some(a=>!a.dead&&a.team===0&&dist(a,u)<170);
        if(u.fleeT<=0&&near){u.fleeT=bpPhase(u)>=2?6:8;sfx('smoke');spFx('fx_g',2,u.x,u.y-20,200,.9,{a:.95});
          const al=W.units.filter(a=>!a.dead&&a.team===0);let best=null,bd=-1;
          for(let i=0;i<14;i++){const a=Math.random()*6.28,r=300+Math.random()*200;const [x,y]=nearW7(u.x+Math.cos(a)*r,u.y+Math.sin(a)*r*.75);
            if(x<80||y<80||x>W.w-80||y>W.h-80)continue;const d=Math.min(...al.map(b=>Math.hypot(b.x-x,b.y-y)));if(d>bd){bd=d;best=[x,y]}}
          if(best){u.x=best[0];u.y=best[1];u.held=false;u.path=null;spFx('fx_g',2,u.x,u.y-20,160,.8,{a:.9});pushText(u.x,u.y-90,'연막!','#d0d0d0',0)}}}}
    if(u.cls==='soeppul'){u.cleaveT=(u.cleaveT==null?5:u.cleaveT)-dt;if(u.cleaveT<=0){const tg=W.units.filter(a=>!a.dead&&a.team===0&&dist(a,u)<220);
      if(tg.length){u.cleaveT=7*(bpPhase(u)>=3?.7:1);u.skillAnim=.8;const t=tg.sort((a,b)=>dist(a,u)-dist(b,u))[0];const d=Math.max(1,dist(t,u));
        const cx=u.x+(t.x-u.x)/d*80,cy=u.y+(t.y-u.y)/d*60;W.fx.push({k:'ring',x:cx,y:cy-6,t:0,c:'#ffb070',r:130});pushText(u.x,u.y-120,'쇠칼 내려치기','#ffb070',0);
        W.delayed.push({t:.75,f:()=>{if(!W||W.over||u.dead)return;sfx('axechop');W.shake=.5;spFx('fx_g',5,cx,cy-30,300,.7,{a:1});
          for(const a of W.units)if(!a.dead&&a.team===0&&Math.hypot(a.x-cx,a.y-cy)<130+(a.r||12))damage(u,a,atkOf(u)*1.6,{skill:true})}})}else u.cleaveT=1}
      if(bpPhase(u)>=3&&!u._horn){u._horn=1;sfx('hornopen');pushText(u.x,u.y-130,'뿔피리!','#ff9050',1)}}}};

const _killA7=kill;kill=function(u,src){const was=u&&!u.dead;const r=_killA7(u,src);
  if(was&&u.target7&&W&&W.race){if(src&&src.npcGen==='daeso')W.race.d++;else{W.race.p++;sfx('targethit')}
    W.race.q.push({t:2.2,slot:u.slot7});raceMsg()}
  else if(u.cls&&u.cls.slice(0,3)==='m7_')sfx('ghostwail');
  else if(u.cls==='bawi'||u.cls==='soeppul'){sfx('bodyslam');setTimeout(()=>sfx('cheer'),500)}
  else if(u.cls==='ct_wrestler'&&Math.random()<.3)sfx('bodyslam');return r};
const _damageA7=damage;damage=function(src,t,amt,opt){
  if(t&&t.target7&&src&&src.team===1)return 0;
  const r=_damageA7(src,t,amt,opt);
  if(src&&t&&!t.dead&&!(opt&&opt.skill)){
    if(src.cls==='as_blow'){addBuff(t,'spd',-35,1.6,'blow')}
    else if(src.cls==='as_chain'||src.cls==='m7_cloth')addBuff(t,'spd',-30,1.4,'chain');}return r};

/* ---------- 지도: 7막 음악 ---------- */
const _showMapA7=showMap;showMap=function(...a){const r=_showMapA7(...a);try{const ch=CHAPTERS[typeof withTierView==='function'?withTierView(()=>curChapter()):curChapter()];
  if(ch&&ch.no===7&&scene!=='battle')music('festival')}catch(e){}return r};
