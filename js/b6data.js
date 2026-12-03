"use strict";
/* =====================================================================
   2장 6막 「엄리대수」 (b6)
   밤의 탈출 · 부여 기병 추격 · 숲길 매복 · 해련이 열어 준 길 · 협보의 계략 · 다리 없는 강
   · 물고기와 자라의 다리(하백의 피 첫 각성) · 강 건너 추격대 · 남쪽 들판 · ★추격대장 '흑마두'
   끝나면 오이·마리 정식 합류(genom.js), 협보는 동행.
   ===================================================================== */
(function(){const L={map_b6:'jpg',m_nightroad:'jpg',m_riverbank:'jpg',m_fishbridge:'jpg',m_southplain:'jpg',
  bg_nightflight:'jpg',bg_eomri:'jpg',bg_fishbridge:'jpg',bg_awaken:'jpg',bg_southplain:'jpg',
  g_heukmadu:'png',t_pursuit:'png',fx_r:'jpg',icons_b6:'png'};
  for(const k in L){const src=`assets/${k}.${L[k]}`;ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=src}})();

/* ---------- 소리 ---------- */
Object.assign(BGM_FILES,{flight:'bgm_b6#3,133.6',eomri:'bgm_b6#136.6,239.1',miracle:'bgm_b6#242.2,358.9',heukmadubgm:'bgm_b6#362,469.5'});
Object.assign(SFXS,{riverrush:['riverrush'],turtlecall:['turtlecall'],fishsplash:['fishsplash'],hoofbeats:['hoofbeats'],horncharge:['horncharge'],waterrise:['waterrise'],nightwind:['nightwind'],battlecry:['battlecry']});
if(typeof SFX_GAIN!=='undefined')Object.assign(SFX_GAIN,{riverrush:.5,turtlecall:.6,fishsplash:.55,hoofbeats:.55,horncharge:.6,waterrise:.65,nightwind:.4,battlecry:.6});

/* ---------- 병종: 대소의 추격대(t_pursuit 1~4줄) · 장수 ---------- */
Object.assign(CLS,{
  pu_lancer:{name:'흑마 창기병',hp:400,atk:28,def:7,rng:56,cd:1.1,spd:124,kind:'melee'},
  pu_horsearch:{name:'흑마 기마궁수',hp:300,atk:24,def:5,rng:210,cd:1.5,spd:116,kind:'ranged',proj:'arrow'},
  pu_hound:{name:'사냥개 몰이꾼',hp:300,atk:24,def:6,rng:52,cd:1.0,spd:96,kind:'melee'},
  pu_archer:{name:'추격대 궁수',hp:220,atk:24,def:4,rng:225,cd:1.5,spd:74,kind:'ranged',proj:'arrow'},
  heukmadu:{name:'추격대장 흑마두',hp:460,atk:34,def:11,rng:56,cd:.9,spd:92,kind:'melee'},
});
ROW.pursuit={pu_lancer:0,pu_horsearch:1,pu_hound:2,pu_archer:3};
Object.assign(UNIT_R,{pu_lancer:24,pu_horsearch:24,heukmadu:24});
Object.assign(CLS_INFO,{
  pu_lancer:{role:'기병',desc:'검은 말을 탄 추격대 창기병. 아주 빠르고 돌격이 아파요.'},pu_horsearch:{role:'원거리',desc:'말 위에서 활을 쏘며 따라붙어요.'},
  pu_hound:{role:'근접',desc:'검은 사냥개를 데리고 냄새로 쫓아와요.'},pu_archer:{role:'원거리',desc:'검은 털모자의 추격대 궁수.'},
});
const _makeUnitB6=makeUnit;makeUnit=function(o){const u=_makeUnitB6(o);const c=o.cls;
  if(!o.gen&&c&&ROW.pursuit[c]!==undefined){u.sheet='t_pursuit';u.row=ROW.pursuit[c];u.mon=false}return u};

/* ---------- 대화 인물 ---------- */
Object.assign(SPEAK,{pursuer:['추격대',null],river:['엄리대수',null]});
if(SPEAK.heukmadu)SPEAK.heukmadu[0]='추격대장 흑마두';

/* ---------- 시작 위치 ---------- */
const SPB6=(x,y)=>[[x,y],[x+48,y-20],[x-48,y+20],[x+62,y+27],[x-14,y-48],[x+103,y],[x-82,y-27],[x+27,y+62],[x-55,y+68],[x+116,y+48]];
Object.assign(START,{roadB6:SPB6(1300,900),bankB6:SPB6(860,560),bridgeB6:SPB6(860,240),plainB6:SPB6(860,520)});
const MB6=[3.05,3.1];const AGE2f={age:'prime'};
/* 합류 전에는 아군 대장, 관리자 모드 등으로 이미 합류했으면 빼기 */
const NOT_J=k=>!(typeof S!=='undefined'&&S&&S.joined&&S.joined.includes(k));
const OI6=(at)=>({at,captain:{cls:'oi_t',name:'마구간지기 오이',key:'oi',hp:8,atk:1.2,sheet:'g_oi',pt:'p_oi',scale:1.3},units:[],_k:'oi'});
const MARI6=(at)=>({at,captain:{cls:'mari_t',name:'척후 마리',key:'mari',hp:7,atk:1.25,sheet:'g_mari',pt:'p_mari',scale:1.15},units:[],_k:'mari'});
const HYEOPBO6=(at)=>({at,captain:{cls:'hyeopbo_t',name:'서기 협보',key:'hyeopbo',hp:6,atk:1.2,sheet:'g_hyeopbo',pt:'p_hyeopbo',scale:1.15},units:[],_k:'hyeopbo'});
const HAERYEON6=(at)=>({at,captain:{cls:'bu_heavy',name:'해련 공주',key:'haeryeon',hp:7,atk:1.2,pt:'p_haeryeon',scale:1.2},units:['bu_sword','bu_sword','bu_archer'],_k:'haeryeon'});
const TRIO=(a,b,c)=>[OI6(a),MARI6(b),HYEOPBO6(c)];

/* ---------- 6막 전투 ---------- */
Object.assign(BATTLES,{
 b6_1:{...AGE2f,mul:MB6,name:'밤의 탈출',map:'m_nightroad',tint:'night',story:1,node:[320,300],enemyLv:17,count:2,start:'roadB6',bgm:'flight',extraGroups:['chb4'],
  objective:'달빛 들길 — 쫓아온 부여 순찰 기병을 모두 떨쳐 내세요',win:'allDead',allies:TRIO([1200,860],[1240,820],[1160,900]),
  groups:[{at:[640,330],aggro:9999,units:['bu_cav','bu_cav','bu_archer']},{at:[400,560],aggro:9999,units:['pu_hound','pu_hound','bu_spear']},
          {at:[300,300],delay:18,units:['bu_cav','bu_cav','bu_cav','pu_archer']},{at:[640,620],delay:34,captain:{cls:'bu_cav',name:'순찰 기병 대장',hp:3.2,atk:1.15,scale:1.25},units:['bu_cav','pu_lancer','pu_archer']}],
  barks:[{at:'start',who:'mari',text:'개 짖는 소리… 사냥개다. 냄새로 쫓아와.'},{at:18,who:'oi',text:'말 소리가 늘었다! 아우, 백설을 믿어라!'},{at:34,who:'hyeopbo',text:'순찰 기병 대장입니다. 저자만 쓰러뜨리면 나머지는 흩어집니다!'}],
  pre:[['sys','달 밝은 밤. 부여 궁을 빠져나온 일행이 들길을 달린다. 백설이 앞장서고 말 여섯이 뒤따른다.','bg_nightflight'],
       ['@sfx','nightwind'],
       ['hyeopbo','엄리대수까지 남쪽으로 이틀. 대소 왕자의 추격대는 날이 밝으면 떠난다 했으니, 오늘 밤은—','bg_nightflight'],
       ['mari','(뒤를 돌아보며) …오늘 밤부터야. 저기, 횃불.','bg_nightflight'],
       ['sys','들길 끝, 횃불 줄이 뱀처럼 따라오고 있었다.','bg_nightflight'],
       ['leon','순찰 기병이다. 추격대 본대보다 먼저 왔어. 여기서 떨쳐 낸다!']],
  post:[['sys','순찰 기병이 흩어졌다. 하지만 멀리 들길 끝에 더 큰 횃불 무리가 보인다.','bg_nightflight'],
        ['oi','쳇, 저건 순찰이 아니야. 흑마두다. 대소 왕자의 사냥개지.','bg_nightflight'],
        ['leon','흑마두?','bg_nightflight'],
        ['oi','부여에서 말 제일 잘 타는 놈. 서역에서 흘러온 금발 기병인데, 쫓는 건 한 번도 놓친 적이 없다더라.','bg_nightflight'],
        ['@aff',{hayun:1,kasha:1}]]},
 b6_2:{...AGE2f,mul:MB6,name:'부여 기병 추격',map:'m_nightroad',tint:'night',story:1,node:[430,440],enemyLv:17,count:2,start:'roadB6',bgm:'flight',survive:90,surviveTxt:'짐말이 숲에 닿기까지',
  objective:'90초 동안 버티세요 — 짐말이 숲에 닿을 때까지 오이와 마리를 지키세요 (오이·마리가 쓰러지면 져요)',win:'survive',protectKey:'oi',allies:TRIO([1200,860],[1240,820],[1160,900]),
  groups:[{at:[300,300],aggro:9999,units:['pu_lancer','pu_lancer','pu_horsearch']},{at:[400,560],aggro:9999,units:['pu_hound','pu_hound','pu_archer']},
          {at:[300,300],delay:18,units:['pu_lancer','pu_horsearch','pu_horsearch','bu_cav']},{at:[640,620],delay:36,units:['pu_lancer','pu_lancer','pu_hound','pu_hound']},
          {at:[300,300],delay:54,units:['pu_horsearch','pu_horsearch','pu_archer','pu_archer']},{at:[640,330],delay:72,units:['pu_lancer','pu_lancer','pu_lancer','bu_cav']}],
  barks:[{at:'start',who:'oi',text:'짐말이 느려! 숲까지만 버텨, 아우!'},{at:30,who:'hayun',text:'기마궁수예요! 말 위에서 쏘면서 따라붙어요!'},{at:60,who:'mari',text:'숲이 보여! 조금만 더!'},{at:85,who:'pursuer',text:'숲으로 들어갔다! 말을 내려라, 걸어서 쫓는다!'}],
  pre:[['sys','추격대 선봉이 따라붙었다. 검은 말에 검은 털모자, 하얀 찰갑 위로 검은 털 망토.','bg_nightflight'],
       ['@sfx','hoofbeats'],
       ['pursuer','주몽을 잡아라! 산 채로 잡으면 금 백 냥, 목을 가져가면 오십 냥!','bg_nightflight'],
       ['danhwa','목값이 반이라니, 산 채로 잡고 싶은가 보지.','bg_nightflight'],
       ['sys','버티기 — 90초 동안 오이와 마리를 지키세요. 짐말이 숲에 닿으면 이겨요.']],
  post:[['sys','숲 그늘에 들자 기병들이 말을 세웠다. 나무 사이로는 말이 달릴 수 없다.','bg_nightflight'],
        ['mari','숲은 내 집이야. 여기선 저놈들이 사냥감이지.','bg_nightflight'],
        ['hyeopbo','하지만 숲길 끝에 반드시 매복이 있을 겁니다. 흑마두라면 길을 둘로 나눠 앞을 막았겠지요.','bg_nightflight'],
        ['@aff',{danhwa:1,yul:1}]]},
 b6_3:{...AGE2f,mul:MB6,name:'숲길 매복',map:'m_royalhunt',tint:'night',story:1,node:[330,760],enemyLv:17,count:2,start:'huntB5',bgm:'flight',extraGroups:['chb5'],
  objective:'숲길에 숨은 매복 — 검은 활 잔당과 추격대를 모두 물리치세요',win:'allDead',allies:TRIO([760,560],[800,520],[720,600]),
  groups:[{at:[560,330],aggro:9999,units:['bb_archer','bb_archer','bb_poison','pu_archer']},{at:[1050,420],aggro:9999,units:['pu_hound','pu_hound','bb_hook','bb_sword']},
          {at:[400,650],delay:16,units:['bb_sword','bb_sword','bb_smoke','pu_hound']},{at:[1100,750],delay:32,captain:{cls:'bb_heavy',name:'추격대 숲길 대장',hp:3.4,atk:1.2,scale:1.25},units:['bb_heavy','pu_archer','pu_archer']}],
  barks:[{at:'start',who:'mari',text:'위에 셋, 덤불에 넷! 협보 말이 맞았어!'},{at:16,who:'hyeopbo',text:'검은 활의 잔당이 섞였습니다. 두목이 사라졌어도 돈은 받았겠지요.'},{at:32,who:'oi',text:'우두머리다! 도리깨 맛 좀 봐라!'}],
  pre:[['sys','밤 숲. 협보의 말대로, 숲길 끝 나무 위에서 검은 깃 화살이 겨눠져 있었다.','bg_nightflight'],
       ['hyeopbo','적이 우리를 쫓는 게 아니라 기다린다면, 우리가 먼저 칩니다. 병법에서 매복을 깨는 길은 하나뿐입니다 — 먼저 밟는 것.','bg_nightflight'],
       ['leon','좋아. 먼저 밟는다.']],
  post:[['sys','매복을 깼다. 쓰러진 대장의 품에서 흑마두의 글이 나왔다.','bg_nightflight'],
        ['hyeopbo','"주몽은 숲을 나와 동쪽 샛길로 갈 것이다. 샛길 끝을 막아라." …흑마두는 우리 길을 다 읽고 있습니다.','bg_nightflight'],
        ['leon','그럼 샛길로는 못 가겠군.','bg_nightflight'],
        ['mari','아니. 샛길이 하나 더 있어. 왕실 사냥터 사람만 아는 길. …그런데 거긴 부여 국경 초소를 지나야 해.','bg_nightflight'],
        ['@aff',{hayun:1}]]},
 b6_4:{...AGE2f,mul:MB6,name:'해련이 열어 준 길',map:'m_nightroad',tint:'dusk',story:1,node:[600,560],enemyLv:17,count:2,start:'roadB6',bgm:'flight',extraGroups:['chb4'],
  objective:'국경 초소의 샛길 — 해련의 호위대와 함께 길을 막은 추격대를 뚫으세요 (해련이 쓰러지면 져요)',win:'allDead',protectKey:'haeryeon',
  allies:[HAERYEON6([1100,820]),...TRIO([1200,860],[1240,820],[1160,900])],
  groups:[{at:[640,330],aggro:9999,units:['pu_lancer','pu_lancer','pu_hound','pu_archer']},{at:[300,300],aggro:9999,units:['bu_heavy','bu_sword','bu_sword']},
          {at:[400,560],delay:18,units:['pu_horsearch','pu_horsearch','pu_hound','pu_hound']},{at:[640,620],delay:34,captain:{cls:'bu_heavy',name:'국경 초소장',hp:3.4,atk:1.15,scale:1.25},units:['bu_heavy','bu_archer','bu_archer']}],
  barks:[{at:'start',who:'haeryeon',text:'초소장! 왕의 딸이 지나간다. 길을 열어라!'},{at:1,who:'pursuer',text:'공주님이라도 대소 왕자님 명이 먼저입니다!'},{at:34,who:'haeryeon',text:'…그렇다면 칼로 열겠어요. 주몽, 오른쪽을!'}],
  pre:[['sys','새벽 어스름. 국경 초소 앞에 흰 갑옷의 기마대가 서 있었다. 맨 앞에 해련 공주.','bg_nightflight'],
       ['haeryeon','오라버니가 초소마다 사람을 보냈다는 걸 알고 쫓아왔어요. 이 초소는… 제가 열게요.','bg_nightflight'],
       ['leon','공주님, 이번엔 정말 돌아가실 수 없게 됩니다.','bg_nightflight'],
       ['haeryeon','돌아가요. 아버님 곁으로. 다만 오늘 아침만은 주몽의 편이에요.']],
  post:[['sys','초소가 열렸다. 남쪽으로 내려가는 길 끝에서 강물 소리가 들려온다.','bg_eomri'],
        ['haeryeon','이 길로 반나절이면 엄리대수예요. 그런데… 다리가 없어요. 배도 오라버니가 다 불태웠다고 들었어요.','bg_eomri'],
        ['leon','…그래도 갑니다. 공주님, 어머니께 전해 주세요. 살아서 강을 건넜다고.','bg_eomri'],
        ['haeryeon','꼭 건너세요. 그래야 제가 거짓말을 안 하게 되니까요.','bg_eomri'],
        ['@aff',{sera:1,seolhwa:1}]]},
 b6_5:{...AGE2f,mul:MB6,name:'협보의 계략',map:'m_royalhunt',story:1,node:[820,560],enemyLv:18,count:2,start:'huntB5',bgm:'flight',extraGroups:['chb5'],trap6:1,
  objective:'협보가 깔아 둔 덫(파란 원)으로 적을 끌어들여 추격대를 나눠 격파하세요 — 덫은 적만 묶어요',win:'allDead',allies:TRIO([760,560],[800,520],[720,600]),
  groups:[{at:[560,330],aggro:9999,units:['pu_lancer','pu_lancer','pu_hound','pu_hound']},{at:[1050,420],aggro:9999,units:['pu_horsearch','pu_horsearch','pu_archer']},
          {at:[400,650],delay:18,units:['pu_lancer','pu_lancer','pu_archer','pu_archer']},{at:[1100,750],delay:34,captain:{cls:'pu_lancer',name:'흑마두의 부관',hp:3.6,atk:1.2,scale:1.3},units:['pu_lancer','pu_hound','pu_hound']}],
  barks:[{at:'start',who:'hyeopbo',text:'덫은 여섯. 기병은 덫을 못 봅니다. 저 파란 자리로 끌어들이세요!'},{at:18,who:'yeonhwa',text:'(작게) …병법가 맞네요. 말이 많을 뿐.'},{at:19,who:'hyeopbo',text:'들렸습니다, 무녀님.'},{at:34,who:'mari',text:'부관이다! 저놈이 흑마두한테 길을 알려 주는 놈이야!'}],
  pre:[['sys','강으로 가는 길목 숲. 추격대 본대가 반나절 뒤까지 따라붙었다.','bg_nightflight'],
       ['hyeopbo','본대와 정면으로 싸우면 이길 수 없습니다. 그러나 기병은 숲에서 길게 늘어집니다. 덫으로 앞과 뒤를 끊고, 하나씩 먹지요.','bg_nightflight'],
       ['leon','덫은 언제 깔았어?','bg_nightflight'],
       ['hyeopbo','어젯밤, 주몽님이 주무실 때. 서기는 잠이 적습니다.']],
  post:[['sys','부관이 쓰러졌다. 추격대 본대가 숲 어귀에서 멈칫한다.','bg_nightflight'],
        ['hyeopbo','이걸로 반나절은 벌었습니다. …다만 흑마두 본인은 아직 움직이지 않았습니다.','bg_nightflight'],
        ['oi','(협보 어깨를 툭 치며) 서기! 책만 읽는 줄 알았더니 쓸 만하구먼!','bg_nightflight'],
        ['hyeopbo','(휘청이며) 그… 어깨가… 고맙습니다.','bg_nightflight'],
        ['@aff',{yeonhwa:1,wolha:1}]]},
 b6_6:{...AGE2f,mul:MB6,name:'다리 없는 강',map:'m_riverbank',story:1,node:[760,780],enemyLv:18,count:2,start:'bankB6',bgm:'eomri',survive:120,surviveTxt:'강이 응답하기까지',
  objective:'다리 없는 강가에 몰렸어요 — 120초 동안 버티세요',win:'survive',allies:TRIO([820,560],[900,520],[860,600]),
  groups:[{at:[400,760],aggro:9999,units:['pu_lancer','pu_lancer','pu_hound','pu_hound']},{at:[1300,760],aggro:9999,units:['pu_horsearch','pu_horsearch','pu_archer']},
          {at:[860,800],delay:20,units:['pu_lancer','pu_lancer','pu_lancer','bu_cav']},{at:[400,760],delay:40,units:['bu_heavy','bu_heavy','pu_archer','pu_archer']},
          {at:[1300,760],delay:60,units:['pu_hound','pu_hound','pu_lancer','pu_lancer']},{at:[860,800],delay:80,units:['pu_horsearch','pu_horsearch','bu_cav','bu_cav']},
          {at:[400,760],delay:100,units:['pu_lancer','pu_lancer','bu_heavy','pu_archer','pu_archer']}],
  barks:[{at:'start',who:'pursuer',text:'강이다! 놈들은 독 안에 든 쥐다!'},{at:40,who:'sera',text:'주원, 뒤는 강이야! 더는 못 물러나!'},{at:80,who:'oi',text:'아우… 끝까지 같이 간다!'},{at:110,who:'sys',text:'강물이 이상하게 울린다…'}],
  pre:[['sys','엄리대수. 검은 강물이 흰 거품을 물고 흘러간다. 다리도, 배도 없다. 건너편 기슭은 안개에 묻혀 보이지 않는다.','bg_eomri'],
       ['@sfx','riverrush'],
       ['sera','…다리가 없어. 정말로.','bg_eomri'],
       ['mari','배도 다 불탔어. 대소가 미리 손을 쓴 거야.','bg_eomri'],
       ['@sfx','horncharge'],
       ['sys','뒤쪽 들판에서 나팔 소리. 추격대 본대가 강가를 반달 모양으로 에워싸기 시작한다.','bg_eomri'],
       ['leon','…여기서 버틴다. 어떻게든.'],
       ['sys','버티기 — 120초 동안 버티세요.']],
  post:[['sys','추격대가 숨을 고르며 다시 대열을 짠다. 일행은 모두 피투성이다. 주원이 홀로 강가로 걸어 나갔다.','bg_eomri'],
        ['leon','(물가에 무릎을 꿇으며) …어머니는 물의 딸이라 하셨어. 하백의 딸이라고.','bg_eomri'],
        ['yeonhwa','주원…?','bg_eomri'],
        ['@aff',{sera:1,yeonhwa:1,hayun:1,yul:1,danhwa:1}]]},
 b6_7:{...AGE2f,mul:MB6,name:'물고기와 자라의 다리',map:'m_fishbridge',story:1,node:[890,720],enemyLv:18,count:2,start:'bridgeB6',bgm:'miracle',survive:90,surviveTxt:'모두 다리를 건너기까지',
  objective:'물고기와 자라의 다리 — 90초 동안 뒤에서 오는 추격대를 막으며 건너세요 (하백의 피: 아군 체력 회복·공격력 증가)',win:'survive',riverBless:1,allies:TRIO([860,300],[900,260],[820,340]),
  groups:[{at:[860,1080],aggro:9999,units:['pu_lancer','pu_lancer','pu_hound']},{at:[860,1080],delay:15,units:['pu_hound','pu_hound','pu_archer','pu_archer']},
          {at:[860,1080],delay:30,units:['bu_heavy','bu_heavy','pu_lancer']},{at:[860,1080],delay:45,units:['pu_lancer','pu_lancer','pu_hound','pu_hound']},
          {at:[860,1080],delay:60,units:['bu_heavy','pu_archer','pu_archer','pu_lancer']},{at:[860,1080],delay:75,units:['pu_lancer','pu_lancer','pu_lancer','pu_hound']}],
  barks:[{at:'start',who:'leon',text:'건너라! 모두! 다리가 버티는 동안!'},{at:20,who:'oi',text:'자라 등을 밟는 날이 올 줄이야! 백설아, 겁내지 마라!'},{at:45,who:'pursuer',text:'저, 저게 뭐냐! 물고기가… 놈들을 태웠다!'},{at:75,who:'hyeopbo',text:'다리가 가라앉기 시작합니다! 서두르십시오!'}],
  pre:[['sys','주원이 강물에 손을 담갔다. 차가운 물이 손목을 감고, 가슴 속 어딘가에서 무언가가 깨어났다.','bg_awaken'],
       ['@sfx','waterrise'],
       ['leon','(일어서며, 강을 향해) 나는 하늘의 아들이요, 하백의 외손이다!','bg_awaken'],
       ['leon','오늘 쫓기어 여기에 이르렀으니— 강이여, 길을 열어라!','bg_awaken'],
       ['sys','강물이 대답했다. 깊은 곳에서 울음 같은 소리가 올라오고, 물고기와 자라가 떼 지어 떠올랐다.','bg_fishbridge'],
       ['@sfx','turtlecall'],
       ['@sfx','fishsplash'],
       ['sys','은빛 비늘과 검은 등딱지가 줄지어 맞붙어, 강을 가로지르는 다리가 되었다.','bg_fishbridge'],
       ['mari','…이게, 사람이 할 수 있는 일이야?','bg_fishbridge'],
       ['yeonhwa','사람이 아니에요. 하늘과 강의 피예요. 주원… 아니, 주몽.','bg_fishbridge'],
       ['sys','하백의 피 — 이 전투 동안 아군이 계속 회복하고 공격력이 올라요. 버티기 90초.']],
  post:[['sys','마지막 일행이 건너편 기슭에 발을 디디자, 물고기와 자라가 흩어지며 다리가 사라졌다. 추격대 선두가 강물에 휩쓸렸다.','bg_fishbridge'],
        ['@sfx','fishsplash'],
        ['sys','건너편 강가. 흑마두가 말 위에서 홀로 이쪽을 바라보고 있었다.','bg_eomri'],
        ['heukmadu','(외치며) 하늘의 아들, 하백의 외손이라. …재밌군. 강이 길을 열었다면, 나는 헤엄쳐 가지.','bg_eomri'],
        ['leon','(작게) …저놈은 포기를 모르는구나.','bg_eomri'],
        ['@aff',{sera:1,yeonhwa:1,seolhwa:1,wolha:1}]]},
 b6_8:{...AGE2f,mul:MB6,name:'강 건너 추격대',map:'m_riverbank',tint:'dawn',story:1,node:[1010,880],enemyLv:18,count:2,start:'bankB6',bgm:'flight',
  objective:'헤엄쳐 건너온 추격대 선봉을 강가에서 모두 물리치세요',win:'allDead',allies:TRIO([820,560],[900,520],[860,600]),
  groups:[{at:[400,420],aggro:9999,units:['pu_lancer','pu_lancer','pu_hound']},{at:[1300,420],aggro:9999,units:['pu_horsearch','pu_horsearch','pu_archer']},
          {at:[860,420],delay:18,units:['pu_lancer','pu_lancer','pu_lancer','pu_hound']},{at:[400,420],delay:34,captain:{cls:'pu_lancer',name:'추격대 헤엄 선봉장',hp:3.4,atk:1.2,scale:1.3},units:['pu_lancer','pu_archer','pu_archer']}],
  barks:[{at:'start',who:'kasha',text:'말을 타고 강을 건넜다고? 미친놈들이군.'},{at:18,who:'oi',text:'젖은 말은 느리다! 지금이 기회야!'},{at:34,who:'hayun',text:'선봉장이에요! 흑마두는 아직 건너편에 있어요!'}],
  pre:[['sys','아침 안개. 강가 아래쪽 여울에서 말 수십 마리가 강물을 헤치고 올라오고 있었다.','bg_eomri'],
       ['hyeopbo','여울목이 있었군요. 흑마두는 말을 아는 자입니다. 다리가 없어도 길을 찾지요.','bg_eomri'],
       ['leon','젖은 몸으로 올라오는 지금 친다!']],
  post:[['sys','선봉이 무너졌다. 강 건너에서 흑마두가 남은 본대를 이끌고 여울로 들어서는 것이 보인다.','bg_southplain'],
        ['mari','남쪽 들판까지 반나절. 들판에선 기병이 날개를 펴. 흑마두랑 거기서 붙게 될 거야.','bg_southplain'],
        ['oi','좋다! 들판이면 나도 말 위에서 싸울 수 있지!','bg_southplain'],
        ['@aff',{kasha:1,hayun:1}]]},
 b6_9:{...AGE2f,mul:MB6,name:'남쪽 들판',map:'m_southplain',story:1,node:[1250,880],enemyLv:19,count:2,start:'plainB6',bgm:'flight',
  objective:'남쪽 들판에서 추격대 본대를 모두 물리치세요 (오이·마리·협보와 함께)',win:'allDead',allies:TRIO([820,560],[900,520],[860,600]),
  groups:[{at:[400,400],aggro:9999,units:['pu_lancer','pu_lancer','pu_lancer','pu_hound']},{at:[1300,400],aggro:9999,units:['pu_horsearch','pu_horsearch','pu_archer','pu_archer']},
          {at:[860,350],delay:18,units:['bu_heavy','bu_heavy','pu_hound','pu_hound']},{at:[1300,700],delay:32,units:['pu_lancer','pu_lancer','pu_horsearch','pu_horsearch']},
          {at:[400,700],delay:46,captain:{cls:'pu_lancer',name:'흑마 기병 백인장',hp:3.6,atk:1.2,scale:1.3},units:['pu_lancer','pu_lancer','pu_archer','pu_archer']}],
  barks:[{at:'start',who:'oi',text:'와라, 검은 말들! 부여 마구간지기가 말 다루는 법을 보여 주마!'},{at:18,who:'hyeopbo',text:'중장병이 가운데를 막고 기병이 양쪽을 돕니다. 날개를 먼저 꺾으십시오!'},{at:46,who:'mari',text:'백인장이다! 저놈 다음은 흑마두야!'}],
  pre:[['sys','남쪽 들판. 꽃이 핀 초원 끝에 검은 깃발이 늘어섰다. 추격대 본대다.','bg_southplain'],
       ['@sfx','horncharge'],
       ['leon','여기까지 왔다. 더는 도망치지 않는다.','bg_southplain'],
       ['oi','그 말 기다렸다, 아우!','bg_southplain'],
       ['@sfx','battlecry']],
  post:[['sys','본대가 무너졌다. 들판 한가운데, 금발의 기병이 말에서 내려 언월도를 땅에 꽂았다.','bg_southplain'],
        ['heukmadu','부하를 다 잃었다. 쫓는 일로 진 적은 처음이다. …그래도 대소 왕자님께 빈손으로 돌아갈 수는 없지.','bg_southplain'],
        ['heukmadu','말에서 내렸다. 일대일이다, 주몽. 아니, 네 동무들도 다 덤벼라. 흑마두는 숫자를 세지 않는다.','bg_southplain'],
        ['@aff',{danhwa:1,yul:1}]]},
 b6_10:{...AGE2f,mul:[2.35,2.4],name:'대소의 추격대장 흑마두',map:'m_southplain',story:1,node:[1450,940],enemyLv:19,bossLv:21,count:2,start:'plainB6',bgm:'heukmadubgm',
  objective:'흑마두를 쓰러뜨리세요 — ① 언월도 돌격(붉은 선) ② 흑마 기병 소환·포위(창기병이 지키는 동안 피해 감소) ③ 광폭 — 말 울음(공포)과 돌격이 이어져요',win:'bossDead',
  allies:TRIO([820,560],[900,520],[860,600]),
  groups:[{at:[860,300],aggro:600,captain:{cls:'heukmadu',name:'대소의 추격대장 흑마두',hp:5.4,atk:1.2,sheet:'g_heukmadu',pt:'p_heukmadu',scale:1.32},units:['pu_lancer','pu_lancer']},
          {at:[400,400],aggro:300,units:['pu_horsearch','pu_horsearch','pu_hound']},{at:[1300,400],aggro:300,units:['pu_archer','pu_archer','pu_hound']},
          {at:[400,700],delay:30,units:['pu_lancer','pu_lancer','pu_hound']},{at:[1300,700],delay:30,units:['pu_horsearch','pu_archer','pu_lancer']}],
  barks:[{at:'start',who:'heukmadu',text:'언월도 맛을 봐라, 하백의 외손!'},{at:'boss66',who:'heukmadu',text:'흑마들아! 포위해라!'},
         {at:'boss33',who:'heukmadu',text:'크하하! 이런 싸움은 처음이다! 피가 끓는다!'},{at:'boss15',who:'leon',text:'흑마두! 너 같은 기병이 대소 밑에 있는 게 아깝다!'}],
  pre:[['sys','바람이 멎었다. 흑마두가 언월도를 비스듬히 들고 걸어온다. 붉은 술이 바람에 흔들린다.','bg_southplain'],
       ['heukmadu','나는 서쪽 초원에서 왔다. 부여에 팔려 와 말을 길들이다가 대소 왕자의 눈에 들었지. 쫓는 게 내 일이다. 그거 하나로 살아왔다.','bg_southplain'],
       ['leon','그럼 오늘이 처음으로 놓치는 날이다.','bg_southplain'],
       ['heukmadu','(씩 웃으며) 좋은 대답이다.','bg_southplain'],
       ['@sfx','horncharge']],
  post:[['sys','흑마두가 무릎을 꿇었다. 언월도가 손에서 미끄러져 풀밭에 떨어졌다.','bg_southplain'],
        ['heukmadu','…졌다. 쫓는 놈이 쫓기는 놈한테. (웃으며) 이상하게 기분이 나쁘지 않군.','bg_southplain'],
        ['leon','돌아가라. 대소에게 전해라. 주몽은 강을 건넜다고. 그리고 하늘이 길을 열었다고.','bg_southplain'],
        ['heukmadu','(일어서며) …전하지. 대소 왕자님 얼굴이 볼만하겠어. 다음에 만날 때는, 쫓는 사람으로 만나지 않길 바란다.','bg_southplain'],
        ['sys','흑마두가 말에 올라 북쪽으로 사라졌다. 들판에 고요가 내렸다.','bg_southplain'],
        ['oi','(도리깨를 내려놓으며) 아우. 이제 부여는 끝이다. 나는 돌아갈 데가 없어. 그러니… 네 형님으로 따라가마. 싫다고 해도 따라간다.','bg_southplain'],
        ['mari','사냥터 척후는 사냥감을 따라가는 거야. 근데 이번엔 사냥감이 사냥꾼보다 재밌네. 같이 갈게, 주몽.','bg_southplain'],
        ['hyeopbo','병법을 쓸 곳이 생겼습니다. 다만 저는 아직 칼보다 붓이 손에 익으니, 한동안은 뒤에서 돕겠습니다.','bg_southplain'],
        ['@choice','b6_trio','세 사람에게 뭐라고 할까?',[['세 사람 다 환영이다',{aff:{oi:1,mari:1}}],['형님부터 모시지요',{aff:{oi:2}}]]],
        ['leon','…좋다. 오늘부터 우리는 부여 사람도, 고조선 사람도 아니다. 새 땅을 찾아가는 사람들이다.','bg_southplain'],
        ['sys','오이와 마리가 동료로 합류했어요! (협보는 책사로 일행과 함께 다녀요)','bg_southplain'],
        ['sys','2장 6막 「엄리대수」 완료!\n하백의 피가 깨어난 주몽은 오이·마리·협보와 함께 강을 건너 남쪽으로 내려갑니다. 졸본의 골짜기가 기다립니다.\n7막 「비류수의 산채」는 준비 중이에요. 보조 전투로 계속 장수와 병사를 키울 수 있어요.','bg_southplain']]},
 s_b6_patrol:{...AGE2f,mul:MB6,name:'밤길 순찰대',map:'m_nightroad',tint:'night',side:1,unlock:'b6_2',node:[190,520],enemyLv:17,count:2,start:'roadB6',bgm:'flight',
  objective:'밤길을 도는 추격대 순찰을 모두 잡으세요',win:'allDead',
  groups:[{at:[640,330],aggro:300,units:['pu_lancer','pu_hound','pu_hound']},{at:[400,560],aggro:300,units:['pu_archer','pu_archer','pu_horsearch']},
          {at:[300,300],delay:18,units:['pu_lancer','pu_lancer','pu_hound','pu_archer']}],
  pre:[['sys','밤길에 추격대 순찰이 남아 있다.']],post:[['sys','순찰을 모두 잡았다.']]},
 s_b6_bank:{...AGE2f,mul:MB6,name:'강가 사냥',map:'m_riverbank',side:1,unlock:'b6_8',node:[1560,720],enemyLv:18,count:2,start:'bankB6',bgm:'eomri',extraGroups:['chb2'],
  objective:'강가 갈대밭의 짐승을 사냥하세요',win:'allDead',
  groups:[{at:[400,700],aggro:280,units:['mb2_wolf','mb2_wolf','mb2_wolf']},{at:[1300,700],aggro:280,units:['mb2_deer','mb2_deer','mb2_hawk','mb2_hawk']},
          {at:[860,780],delay:18,units:['mb2_bear','mb2_wolf','mb2_wolf']}],
  pre:[['sys','마리가 갈대밭을 가리킨다. "저녁거리 정도는 잡아야지."']],post:[['sys','사냥을 마쳤다. 오이가 모닥불에 고기를 굽는다.']]},
});
const B6_IDS=['b6_1','b6_2','b6_3','b6_4','b6_5','b6_6','b6_7','b6_8','b6_9','b6_10'];
B6_IDS.forEach(id=>{BATTLES[id].story=1});
['s_b6_patrol','s_b6_bank'].forEach(id=>{BATTLES[id].side=true});
/* 합류한 장수는 아군 대장으로 다시 나오지 않게 */
for(const id of B6_IDS){const d=BATTLES[id];if(!d.allies)continue;const all=d.allies;Object.defineProperty(d,'allies',{get(){return all.filter(a=>!a._k||a._k==='haeryeon'||NOT_J(a._k))},configurable:true})}
CHAPTERS.push({jang:2,no:6,name:'엄리대수',map:'map_b6',hub:[230,190],age:'prime',story:B6_IDS.slice(),side:['s_b6_patrol','s_b6_bank'],extraGroups:['chb2','chb4','chb5']});
if(typeof ACT_BOSS!=='undefined')ACT_BOSS.add('b6_10');
(function(){if(typeof lvAtIdx!=='function')return;const base=150;
  B6_IDS.forEach((id,s)=>{BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+s))});BATTLES.b6_10.bossLv=BATTLES.b6_10.enemyLv+2;
  ['s_b6_patrol','s_b6_bank'].forEach(id=>BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+5)-1))})();
(function(){const p=BATTLES.b5_10&&BATTLES.b5_10.post;if(p){const l=p[p.length-1];if(l&&/준비 중/.test(l[1]))l[1]=l[1].replace(/6막 「엄리대수」는 준비 중이에요\.[^\n]*/,'이어서 6막 「엄리대수」로 가요.')}})();
const _showMapB6=showMap;showMap=function(...a){const r=_showMapB6(...a);try{const ch=CHAPTERS[typeof withTierView==='function'?withTierView(()=>curChapter()):curChapter()];
  if(ch&&ch.jang===2&&ch.no===6&&typeof music==='function')music('eomri')}catch(e){}return r};

/* ---------- 10진도 승리 시 오이·마리 합류 ---------- */
(function(){const _br=battleRewards;battleRewards=function(win){const id=W&&W.bid;const r=_br(win);
  if(win&&id==='b6_10'){for(const k of ['oi','mari'])try{if(JOIN[k]&&!(S.joined&&S.joined.includes(k)))joinGen(k)}catch(e){console.error(e)}}return r}})();

/* ---------- 아군 대장 연결 · 덫 · 하백의 피 ---------- */
const _newBattleB6=newBattle;newBattle=function(id){_newBattleB6(id);const def=BATTLES[id];if(!W||!def)return;
  for(const u of W.units){if(!u.npcAlly)continue;const n=u.bossName;if(n==='마구간지기 오이')u.npcGen='oi';else if(n==='척후 마리')u.npcGen='mari';else if(n==='서기 협보')u.npcGen='hyeopbo';else if(n==='해련 공주')u.npcGen='haeryeon'}
  if(def.trap6){W.traps6=[[560,420],[700,560],[1000,480],[1150,620],[480,700],[860,700]].map(([x,y])=>({x,y,r:40,armed:true}))}
  if(def.riverBless)W.bless6=0;
  if(id==='b6_1')setTimeout(()=>sfx('nightwind'),700);if(id==='b6_2'||id==='b6_9')setTimeout(()=>sfx('hoofbeats'),700);
  if(id==='b6_6')setTimeout(()=>sfx('riverrush'),700);if(id==='b6_7')setTimeout(()=>sfx('turtlecall'),700);if(id==='b6_10')setTimeout(()=>sfx('horncharge'),700)};
/* 2진도: 마리도 지켜야 함 */
const _checkEndB6=checkEnd;checkEnd=function(){if(W&&!W.over&&W.bid==='b6_2'){const K=W.units.find(u=>u.npcGen==='mari');if(K&&K.dead){pushText(K.x,K.y-60,'마리가 쓰러졌다!','#ff6060',1);endBattle(false);return}}return _checkEndB6()};
const _updateB6=update;update=function(dt){_updateB6(dt);try{if(!W||W.over)return;
  /* 협보의 덫: 적만 묶음 */
  if(W.traps6){for(const t of W.traps6){if(!t.armed)continue;for(const u of W.units){if(u.dead||u.team!==1||dist(u,t)>t.r)continue;t.armed=false;sfx('trapclank');
      W.fx.push({k:'ring',x:t.x,y:t.y,t:0,c:'#6ad0ff',r:t.r+30});for(const e of W.units)if(!e.dead&&e.team===1&&dist(e,t)<t.r+40){damage(null,e,e.maxhp*.15,{dot:true});addBuff(e,'spd',-80,3,'trap6')}break}}}
  /* 하백의 피: 2초마다 아군 3% 회복, 공격력 +15% */
  if(W.bless6!==undefined){W.bless6-=dt;if(W.bless6<=0){W.bless6=2;for(const a of W.units)if(!a.dead&&a.team===0){a.hp=Math.min(a.maxhp,a.hp+a.maxhp*.03);addBuff(a,'atkPct',15,2.5,'hab')}
      const L=W.units.find(u=>u.team===0&&u.gen==='leon'&&!u.dead);if(L&&IMG.fx_r&&Math.random()<.4)spFx('fx_r',2,L.x,L.y-30,130,.7,{a:.75})}}
  /* 아군 대장 기술 (5막과 같음) */
  for(const u of W.units){if(u.dead||!u.npcAlly)continue;
    if(u.npcGen==='mari'){u.knT=(u.knT==null?3:u.knT)-dt;if(u.knT<=0){const ts=W.units.filter(e=>!e.dead&&e.team===1&&dist(e,u)<170).sort((a,b)=>dist(a,u)-dist(b,u)).slice(0,3);
      if(ts.length){u.knT=5;u.skillAnim=.5;sfx('swordhit');if(IMG.fx_q)spFx('fx_q',1,u.x+30,u.y-20,150,.4,{a:.9});ts.forEach(t=>damage(u,t,atkOf(u)*1.4))}}}
    if(u.npcGen==='hyeopbo'){u.sgT=(u.sgT==null?6:u.sgT)-dt;if(u.sgT<=0){u.sgT=12;u.skillAnim=.5;sfx('heal');if(IMG.fx_q)spFx('fx_q',5,u.x,u.y-40,160,.7,{a:.8});
      for(const a of W.units)if(!a.dead&&a.team===0&&dist(a,u)<260)addBuff(a,'atkPct',12,8,'hyeopbo')}}}
}catch(e){}};
const _drawSelB6=drawSel;drawSel=function(){if(_drawSelB6)_drawSelB6();try{if(!W||!W.traps6||IMG.zones_b)return;ctx.save();for(const t of W.traps6){if(!t.armed)continue;ctx.beginPath();ctx.ellipse(t.x,t.y,t.r,t.r*.6,0,0,7);ctx.fillStyle='rgba(80,180,255,.16)';ctx.fill();ctx.setLineDash([5,4]);ctx.strokeStyle='rgba(120,200,255,.75)';ctx.lineWidth=2;ctx.stroke();ctx.setLineDash([])}ctx.restore()}catch(e){}};

/* ---------- 아이템 ---------- */
(function(){const X=[['x_b6_glaive','weapon','polearm','흑마두의 언월도',{atkPct:15,critDmg:18,armorPen:7,spd:4},'흑마두의 붉은 술 언월도. 말 위에서도 땅 위에서도 길게 벤다.',5,[0,0]],
  ['x_b6_furhat','armor','light','흑마두의 말머리 털모자',{hpPct:8,eva:6,spd:5,dmgRed:3},'청동 말머리 장식에 검은 말총을 꽂은 털모자.',4,[1,0]],
  ['x_b6_turtleshield','armor','plate','자라 등딱지 방패',{hpPct:12,def:8,dmgRed:5,counter:4},'강을 건네준 자라가 남기고 간 등딱지. 단단하고 이상하게 따뜻하다.',5,[2,0]],
  ['r_b6_fishscale','acc','amulet','은빛 물고기 비늘',{hpPct:6,regen:6,eva:4},'다리가 되어 준 물고기의 비늘. 희미하게 푸른 빛이 돈다.',4,[3,0]],
  ['r_b6_wavejade','acc','norigae','하백의 물결 옥',{hpPct:9,regen:10,allAtk:3,dmgRed:4,lifesteal:3},'물결 모양 옥 장식. 주몽의 피 속 하백의 기운이 맺혔다.',5,[0,1]],
  ['x_b6_whip','acc','bracelet','검은 말총 채찍',{spd:6,squadAtk:6,atkPct:5},'추격대 기병의 검은 말총 채찍. 부대를 몰아칠 때 쓴다.',4,[1,1]]];
  for(const [id,slot,type,name,mods,desc,grade,ic] of X){const B=itemBase(slot,type,17);const m={...mods};
    ITEMS[id]={name,slot,type,grade,price:0,mods:{...B.mods,...m},fixed:m,desc,special:true,ilvl:17,icon:['icons_b6',ic[0],ic[1]]}}})();
CONS.riverjar={name:'엄리대수의 물',price:0,battle:true,desc:'아군 전체 체력 35% 회복 · 8초 동안 공격력 +15% (하백의 피)'};
CONS.ropenet={name:'추격대 그물',price:220,battle:true,desc:'가까운 적 무리를 3초 동안 묶고 피해'};
const _iconOfB6=iconOf;iconOf=function(id){if(id==='riverjar')return['icons_b6',3,1];if(id==='ropenet')return['icons_b6',2,1];return _iconOfB6(id)};
const _useConsB6=useCons;useCons=function(id){if(id!=='riverjar'&&id!=='ropenet')return _useConsB6(id);
  if(!W||W.over||(S.cons[id]||0)<=0||W.consCd>0)return false;const C=ctrlGen();if(!alive(C))return false;
  if(id==='riverjar'){sfx('heal');W.fx.push({k:'ring',x:C.x,y:C.y-10,t:0,c:'#8fd8ff',r:340});if(IMG.fx_r)spFx('fx_r',2,C.x,C.y-30,200,.9,{a:.8});
    for(const a of W.units)if(!a.dead&&a.team===0){a.hp=Math.min(a.maxhp,a.hp+a.maxhp*.35);addBuff(a,'atkPct',15,8,'river')}}
  else{sfx('trapclank');const ts=W.units.filter(e=>!e.dead&&e.team===1&&dist(e,C)<240);if(!ts.length)return false;
    W.fx.push({k:'ring',x:C.x,y:C.y-10,t:0,c:'#d8c090',r:240});for(const e of ts){damage(C,e,atkOf(C)*1.2);addBuff(e,'spd',-90,3,'net')}}
  S.cons[id]--;W.consCd=1.2;saveGame();return true};
const B6_GIFT={b6_4:['x_b6_furhat'],b6_7:['r_b6_wavejade','x_b6_turtleshield'],b6_8:['r_b6_fishscale'],b6_10:['x_b6_whip']};
const B6_CONS={b6_5:{ropenet:3},b6_7:{riverjar:3},s_b6_patrol:{ropenet:1},s_b6_bank:{herbpouch:1}};
const _battleRewardsB6=battleRewards;battleRewards=function(win){const id=W&&W.bid,first=id&&!isCleared(id);const rep=_battleRewardsB6(win);
  if(win&&first&&B6_GIFT[id]){B6_GIFT[id].forEach(it=>{grantItem(it);rep.drops.push('★ '+ITEMS[it].name)});saveGame()}
  if(win&&B6_CONS[id]&&(first||BATTLES[id].side)){for(const k in B6_CONS[id]){S.cons[k]=(S.cons[k]||0)+B6_CONS[id][k];rep.drops.push(`${CONS[k].name} ×${B6_CONS[id][k]}`)}saveGame()}return rep};
window.addEventListener('load',()=>{try{if(typeof SIG_ITEM!=='undefined')SIG_ITEM.b6_10='x_b6_glaive'}catch(e){}});

/* ---------- 보스 단계 ---------- */
Object.assign(BP,{
 b6_10:[{n:'언월도 돌격',t:'6초마다 일직선으로 돌격하며 벱니다(붉은 선) — 옆으로 비키세요',charge:{every:6,mul:1.6}},
        {n:'흑마 기병 · 포위',t:'16초마다 흑마 기병을 불러요 — 창기병 둘이 지키는 동안 받는 피해 70% 감소. 창기병부터!',summon:{every:16,list:['pu_lancer','pu_horsearch','pu_hound'],max:4},guard:{cls:'pu_lancer',n:2}},
        {n:'광폭 · 말 울음',t:'광폭 — 8초마다 말 울음(보라 원 안 아군 2초 공포) + 돌격이 계속돼요',berserk:1,charge:{every:5,mul:1.7},zones:{every:8,n:1,r:120,mul:.8,col:'#b08cff',fx:['fx_r',4],onBoss:1,fear:1}}],
});
if(typeof Z_SFX!=='undefined')Z_SFX.b6_10='horncharge';
BOSS_UNIQ.heukmadu={n:'언월도 돌격',d:'말처럼 달려들며 언월도로 크게 벱니다',g:'🐎'};
const _updateB6b=update;update=function(dt){_updateB6b(dt);try{if(!W||W.over||W.bid!=='b6_10')return;const B=W.boss;if(!B||B.dead)return;
  if(B.bp&&B.bp.ch&&!B.bp.ch._fx){B.bp.ch._fx=1;sfx('hoofbeats');if(IMG.fx_r)spFx('fx_r',0,B.x,B.y-24,190,.6,{a:.9})}
  for(const z of W.zones||[]){if(z.team!==1||!z.fear)continue;if(!z._mv){z._mv=1;z.x=B.x;z.y=B.y}
    if(z.t<.15&&!z._done){z._done=1;for(const u of W.units)if(!u.dead&&u.team===0&&dist(u,z)<z.r){addBuff(u,'spd',-60,2,'fear');addBuff(u,'atkPct',-30,2,'fear')}}}
}catch(e){}};
