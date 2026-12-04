"use strict";
/* =====================================================================
   2장 9막 「아라의 결심」 (b9)
   산채의 자객 · 옛 왕족 충신 · 왕의 검 · 산안개 속 사절단(하늬 등장) · 한나라 기병 · 거짓 소문 밀정
   · 깃발 아래 모이는 사람들 · 첫 연합 회의 · 연합 약속 · ★한음의 친위대장 '두 얼굴' — 하늬 합류
   다시 쓰는 그림: m_sanchae · m_snowforest · m_burialhill · m_plain9 · m_market, t_assassin · t_spy · t_rguard · t_caravan · t_han9
   ===================================================================== */
(function(){const L={map_b9:'jpg',m_mistpass:'jpg',m_council:'jpg',m_twoface:'jpg',
  bg_mistpass:'jpg',bg_loyalist:'jpg',bg_kingsword:'jpg',bg_council:'jpg',bg_oath:'jpg',
  g_twoface:'png',p_twoface:'jpg',pl_twoface:'jpg',st_twoface:'webp',t_hanumguard:'png',fx_u:'jpg',icons_b9:'png'};
  for(const k in L){const src=`assets/${k}.${L[k]}`;ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=src}})();

/* ---------- 소리 ---------- */
Object.assign(BGM_FILES,{arabanner:'bgm_b9#3,103.45',mistpass:'bgm_b9#106.45,205.436',union:'bgm_b9#208.436,309.35',twofacebgm:'bgm_b9#312.35,409.595'});
Object.assign(SFXS,{swordring:['swordring'],bannerwind:['bannerwind'],councilmurmur:['councilmurmur'],oathdrum:['oathdrum'],maskcrack:['maskcrack'],mistchime:['mistchime'],footsteps:['footsteps'],cavalrycharge:['cavalrycharge']});
if(typeof SFX_GAIN!=='undefined')Object.assign(SFX_GAIN,{swordring:.5,bannerwind:.4,councilmurmur:.35,oathdrum:.55,maskcrack:.55,mistchime:.35,footsteps:.4,cavalrycharge:.5});

/* ---------- 병종 ---------- */
Object.assign(CLS,{
  /* 한음이 보낸 자객 (t_assassin) */
  ak_blade:{name:'검은 칼 자객',hp:300,atk:25,def:5,rng:36,cd:.8,spd:90,kind:'melee'},
  ak_knife:{name:'비수 던지는 자객',hp:220,atk:23,def:3,rng:190,cd:1.4,spd:80,kind:'ranged',proj:'arrow'},
  ak_blow:{name:'독침 자객',hp:200,atk:21,def:3,rng:215,cd:1.7,spd:74,kind:'ranged',proj:'arrow'},
  ak_chain:{name:'쇠사슬 자객',hp:330,atk:24,def:6,rng:80,cd:1.2,spd:78,kind:'melee'},
  ak_smoke:{name:'연막 자객',hp:230,atk:21,def:3,rng:170,cd:1.9,spd:72,kind:'ranged',proj:'ball',splash:30},
  /* 거짓 소문을 퍼뜨리는 밀정 (t_spy) */
  mj_dagger:{name:'단검 밀정',hp:300,atk:25,def:5,rng:34,cd:.8,spd:92,kind:'melee'},
  mj_xbow:{name:'쇠뇌 밀정',hp:230,atk:24,def:3,rng:210,cd:1.6,spd:74,kind:'ranged',proj:'bolt'},
  mj_hook:{name:'갈고리 밀정',hp:330,atk:24,def:6,rng:84,cd:1.2,spd:78,kind:'melee'},
  mj_dancer:{name:'가면 무희',hp:230,atk:5,def:3,rng:150,cd:2.2,spd:70,kind:'healer',heal:50},
  /* 한음 친위대 (t_hanumguard) */
  hg_sword:{name:'친위대 가면 검사',hp:400,atk:26,def:10,rng:50,cd:1.0,spd:78,kind:'melee'},
  hg_halberd:{name:'친위대 극병',hp:380,atk:27,def:8,rng:64,cd:1.15,spd:74,kind:'melee'},
  hg_xbow:{name:'친위대 쇠뇌수',hp:240,atk:25,def:4,rng:235,cd:1.7,spd:66,kind:'ranged',proj:'bolt'},
  hg_knife:{name:'친위대 비수 자객',hp:280,atk:26,def:4,rng:40,cd:.75,spd:98,kind:'melee'},
  hg_smoke:{name:'친위대 연기 술사',hp:240,atk:22,def:3,rng:190,cd:1.9,spd:64,kind:'ranged',proj:'orb',splash:34},
  hg_heavy:{name:'친위대 철갑 장사',hp:640,atk:30,def:15,rng:52,cd:1.3,spd:60,kind:'melee'},
  hg_rider:{name:'친위대 기병',hp:380,atk:26,def:9,rng:58,cd:1.1,spd:118,kind:'melee'},
  /* 이름 있는 이들 */
  oldguard:{name:'옛 근위장 무진',hp:520,atk:28,def:14,rng:56,cd:1.1,spd:70,kind:'melee'},
  hn_npc:{name:'산바람 척후 하늬',hp:480,atk:32,def:9,rng:46,cd:.7,spd:112,kind:'melee'},
  twoface:{name:'한음의 친위대장 두 얼굴',hp:500,atk:37,def:13,rng:58,cd:.75,spd:98,kind:'melee'},
  tf_clone:{name:'두 얼굴의 분신',hp:300,atk:26,def:8,rng:56,cd:.9,spd:96,kind:'melee'},
});
ROW.ak9={ak_blade:0,ak_knife:1,ak_blow:2,ak_chain:3,ak_smoke:5};
ROW.mj9={mj_dagger:0,mj_xbow:1,mj_hook:3,mj_dancer:6};
ROW.hanumg={hg_sword:0,hg_halberd:1,hg_xbow:2,hg_knife:3,hg_smoke:4,hg_heavy:5,hg_rider:6,twoface:0};
Object.assign(UNIT_R,{hg_heavy:24,hg_rider:24,oldguard:23,twoface:24,tf_clone:22,hn_npc:20});
Object.assign(CLS_INFO,{
  ak_blade:{role:'근접',desc:'밤에 숨어드는 검은 옷 자객. 빨라요.'},ak_knife:{role:'원거리',desc:'멀리서 비수를 던져요.'},ak_blow:{role:'원거리',desc:'대롱으로 독침을 불어요.'},
  ak_chain:{role:'근접',desc:'쇠사슬로 멀리서 휘감아요.'},ak_smoke:{role:'원거리',desc:'연막탄을 던져 범위로 때려요.'},
  mj_dagger:{role:'근접',desc:'장꾼 옷을 입은 한음의 밀정.'},mj_xbow:{role:'원거리',desc:'소매 속에 작은 쇠뇌를 숨겼어요.'},mj_hook:{role:'근접',desc:'갈고리 줄로 끌어당겨요.'},mj_dancer:{role:'치유',desc:'가면 무희. 밀정들을 치료해요 — 먼저 노리세요.'},
  hg_sword:{role:'근접',desc:'반은 웃고 반은 성난 청동 가면을 쓴 한음의 친위대.'},hg_halberd:{role:'근접',desc:'한나라 쇠 극으로 한 걸음 밖에서 찔러요.'},hg_xbow:{role:'원거리',desc:'한나라 청동 쇠뇌. 멀리서 아파요.'},
  hg_knife:{role:'근접',desc:'두건을 쓴 비수 자객. 아주 빨라요.'},hg_smoke:{role:'원거리',desc:'방울 지팡이와 향로로 회색 연기 구슬을 던져요.'},hg_heavy:{role:'돌격',desc:'검은 철갑을 두른 장사. 아주 질겨요.'},hg_rider:{role:'기병',desc:'검은 말을 탄 친위대 기병. 돌격이 빨라요.'},
  twoface:{role:'보스',desc:'고조선 청동 검과 한나라 쇠칼을 함께 쓰는 한음의 친위대장.'},tf_clone:{role:'근접',desc:'가면술로 만든 두 얼굴의 분신. 분신이 있는 동안 본체가 단단해져요.'},
});
const _makeUnitB9=makeUnit;makeUnit=function(o){const u=_makeUnitB9(o);const c=o.cls;
  if(!o.gen&&c){
    if(ROW.ak9[c]!==undefined){u.sheet='t_assassin';u.row=ROW.ak9[c];u.mon=false}
    else if(ROW.mj9[c]!==undefined){u.sheet='t_spy';u.row=ROW.mj9[c];u.mon=false}
    else if(ROW.hanumg[c]!==undefined){u.sheet='t_hanumguard';u.row=ROW.hanumg[c];u.mon=false}
    else if(c==='oldguard'){u.sheet='t_rguard';u.row=6;u.mon=false}
    else if(c==='tf_clone'){u.sheet='g_twoface';u.capSheet=true;u.mon=false;u.filt='opacity(.7) brightness(1.2) saturate(.6)'}}
  return u};

/* ---------- 대화 인물 ---------- */
Object.assign(SPEAK,{twoface:['두 얼굴','p_twoface'],mujin:['옛 근위장 무진',null],envoy_ye:['예맥 사절',null],envoy_dong:['동예 사절',null],envoy_ok:['옥저 사절',null],
  assassin9:['자객',null],hguard:['한음 친위대',null],spy9:['한음의 밀정',null],hanrider:['현도군 기병',null],refugee9:['피란민',null],elder9:['피란민 촌장 늙은소',null],chief9:['예맥 족장',null]});
['twoface'].forEach(k=>ST_KEYS.add(k));

/* ---------- 시작 위치 ---------- */
const SPB9=(x,y)=>[[x,y],[x+48,y-20],[x-48,y+20],[x+62,y+27],[x-14,y-48],[x+103,y],[x-82,y-27],[x+27,y+62],[x-55,y+68],[x+116,y+48]];
Object.assign(START,{mistB9:SPB9(820,1040),councilB9:SPB9(875,1000),twofaceB9:SPB9(560,960)});
const MB9=[3.0,3.05];const AGE9={age:'prime'};
const HANUI9=(at,units)=>({at,captain:{cls:'hn_npc',name:'산바람 척후 하늬',key:'hanui',hp:6.5,atk:1.15,sheet:'g_hanui',pt:'p_hanui',scale:1.14},units:units||['tg_archer','tg_spear'],_k:'hanui'});

/* ---------- 9막 전투 ---------- */
Object.assign(BATTLES,{
 b9_1:{...AGE9,mul:MB9,name:'왕녀를 노리는 자객',map:'m_sanchae',tint:'night',story:1,node:[250,930],enemyLv:23,count:2,start:'sanchaeB7',bgm:'union',extraGroups:['chb7'],
  objective:'산채에 숨어든 자객들을 모두 물리치세요 — 자객들은 아라를 노려요',win:'allDead',
  groups:[{at:[860,330],aggro:9999,units:['ak_blade','ak_blade','ak_knife']},{at:[1300,560],aggro:9999,units:['ak_blow','ak_blow','ak_chain']},
          {at:[500,820],delay:16,units:['ak_blade','ak_smoke','ak_chain']},{at:[950,950],delay:30,units:['ak_knife','ak_knife','ak_blade','ak_blade']},
          {at:[860,330],delay:44,captain:{cls:'ak_chain',name:'한음의 자객 우두머리 그림자뱀',hp:3.6,atk:1.2,scale:1.3},units:['ak_blade','ak_smoke','ak_blow']}],
  barks:[{at:'start',who:'assassin9',text:'왕녀만 데려가면 된다! 나머지는 베어라!'},{at:16,who:'kasha',text:'저 칼 쓰는 법… 왕검성 근위대의 칼이다. 한음이 보냈어!'},
         {at:30,who:'elia',text:'(활을 당기며) 나 때문에 산채 사람들이 다치게 둘 순 없어요!'},{at:44,who:'assassin9',text:'그림자뱀 님이다! 왕녀의 목을!'}],
  pre:[['sys','범 부족과 동맹을 맺고 산채로 돌아온 밤. 골짜기에는 아직 눈이 남아 있었지만, 바람은 조금 부드러워져 있었다.','bg_sanchae'],
       ['sosono','(장부를 덮으며) 범 부족의 깃발까지 걸었으니, 이제 졸본 상인들도 산채를 무시하지 못하겠군요.','bg_sanchae'],
       ['elia','(멀리 망루를 보며) …주몽. 저 망루에 불이 꺼졌어요. 방금까지 켜져 있었는데.','bg_sanchae'],
       ['@sfx','footsteps'],
       ['mari','(지붕 위에서 뛰어내리며) 목책을 넘어온 놈들이 있어! 검은 옷, 소리 없는 발. 자객이야!','bg_sanchae'],
       ['leon','아라, 내 뒤에 있어!','bg_sanchae'],
       ['elia','(활을 집어 들며) 아니요. 이번엔 숨지 않을 거예요.']],
  post:[['sys','그림자뱀이 쓰러졌다. 그의 품에서 청동 패 하나가 굴러 나왔다. 반은 희고 반은 검은 둥근 무늬.','bg_sanchae'],
        ['kasha','(패를 집어 들며) 한음 집안의 친위대 패다. 왕검성에서 본 적이 있어.','bg_sanchae'],
        ['hyeopbo','한음이 왕녀님이 살아 계신 걸 안다는 뜻입니다. 숨어 있어도 언젠가는 찾아올 겁니다.','bg_sanchae'],
        ['elia','(한참 말이 없다가) …그럼 더는 숨지 않겠어요.','bg_sanchae'],
        ['leon','아라?','bg_sanchae'],
        ['elia','도망치는 왕녀가 아니라, 흩어진 사람들을 모으는 깃발이 되겠어요. 한음이 무서워하는 건 내 목숨이 아니라, 내 이름 아래 사람들이 모이는 거니까요.','bg_sanchae'],
        ['@sfx','bannerwind'],
        ['@aff',{elia:2,kasha:1,mari:1}]]},
 b9_2:{...AGE9,mul:MB9,name:'옛 왕족 충신 찾기',map:'m_snowforest',snow:1,story:1,node:[420,700],enemyLv:23,count:2,start:'snowf10',bgm:'arabanner',extraGroups:['ch10'],
  objective:'숲속에 숨어 사는 옛 근위장 무진을 한음의 추적대로부터 지키세요 (무진이 쓰러지면 져요)',win:'allDead',protectKey:'mujin',
  allies:[{at:[760,900],captain:{cls:'oldguard',name:'옛 근위장 무진',key:'mujin',hp:12,atk:1.0,scale:1.3},units:['rg_spear','rg_archer'],_k:'mujin'}],
  groups:[{at:[400,300],aggro:9999,units:['hg_sword','hg_sword','hg_xbow']},{at:[1200,350],aggro:9999,units:['hg_halberd','hg_knife','hg_xbow']},
          {at:[700,450],delay:16,units:['hg_knife','hg_knife','hg_smoke']},{at:[1500,700],delay:30,units:['hg_sword','hg_halberd','hg_xbow']},
          {at:[400,300],delay:44,captain:{cls:'hg_heavy',name:'한음 추적대장 쇠눈',hp:3.4,atk:1.15,scale:1.3},units:['hg_xbow','hg_smoke','hg_sword']}],
  barks:[{at:'start',who:'mujin',text:'(창을 휘두르며) 늙은이 하나 잡겠다고 이리 많이 왔느냐! 부루왕의 근위장은 아직 녹슬지 않았다!'},{at:16,who:'hguard',text:'늙은 근위장을 잡아라! 왕녀가 어디 있는지 불게 해!'},
         {at:30,who:'danhwa',text:'(극을 들고 무진 앞을 막으며) 할아버지는 뒤로! 여긴 내가 막는다.'},{at:44,who:'mujin',text:'쇠눈이냐! 왕궁 마구간을 쓸던 놈이 한음의 개가 되었구나!'}],
  pre:[['sys','이튿날. 아라가 기억해 낸 이름이 있었다. 부루왕의 근위장이었던 노장 무진. 왕검성이 한음 손에 넘어간 뒤 눈 덮인 숲으로 숨었다고 했다.','bg_snowforest'],
       ['elia','무진 할아버지는 어릴 때 나한테 활을 처음 쥐여 준 분이에요. 아버지… 부루왕의 가장 오랜 칼이었고요.','bg_snowforest'],
       ['hyeopbo','옛 왕족의 충신이 왕녀님 곁에 서면, 부족장들이 귀를 기울일 겁니다. 깃발에는 증인이 필요하니까요.','bg_snowforest'],
       ['hayun','(눈밭을 살피며) 발자국이 많아요. 우리보다 먼저 온 사람들이 있어요. 신발 바닥이… 왕검성 군화예요.','bg_snowforest'],
       ['leon','한음이 먼저 찾았다. 서두르자!']],
  post:[['sys','추적대가 물러갔다. 오두막 앞, 흰 수염의 노인이 창을 짚고 숨을 몰아쉬었다.','bg_loyalist'],
        ['mujin','(아라를 오래 바라보다가 무릎을 꿇으며) …아라 공주님. 살아 계셨군요. 이 늙은이가 눈을 감기 전에 다시 뵙다니.','bg_loyalist'],
        ['elia','(무진의 손을 잡으며) 일어나세요, 할아버지. 이제 공주가 아니라… 도와달라고 온 사람이에요.','bg_loyalist'],
        ['mujin','(벽에 걸린 낡은 갑옷을 돌아보며) 부루왕께서 쓰러지시던 밤, 왕의 검을 옛 왕족 돌무덤에 숨겼습니다. 한음이 가장 먼저 찾던 물건이지요.','bg_loyalist'],
        ['mujin','왕의 검을 쥔 사람이 왕검성의 주인이라는 게 옛 법입니다. 한음 손에 들어가기 전에, 공주님이 가져가셔야 합니다.','bg_loyalist'],
        ['@aff',{elia:1,danhwa:1,hayun:1}]]},
 b9_3:{...AGE9,mul:MB9,name:'왕의 검 회수',map:'m_burialhill',story:1,node:[640,440],enemyLv:23,count:2,start:'hillB3',bgm:'arabanner',extraGroups:['chb3'],
  objective:'옛 왕족 돌무덤을 파헤치는 도굴꾼과 한음 친위대를 물리치고 왕의 검을 지키세요',win:'allDead',
  groups:[{at:[560,250],aggro:9999,units:['wm_sabre','wm_sabre','wm_xbow']},{at:[1140,250],aggro:9999,units:['hg_sword','hg_xbow','hg_xbow']},
          {at:[300,700],delay:16,units:['wm_brute','wm_fire','wm_sabre']},{at:[1200,760],delay:30,units:['hg_halberd','hg_heavy','hg_smoke']},
          {at:[560,250],delay:44,captain:{cls:'wm_brute',name:'도굴꾼 우두머리 두꺼비',hp:3.8,atk:1.15,scale:1.3},units:['wm_brute','hg_xbow','hg_knife']}],
  barks:[{at:'start',who:'merc',text:'돌무덤 안에 왕의 칼이 있단다! 먼저 찾는 놈한테 은 백 냥!'},{at:16,who:'yeonhwa',text:'무덤을 파헤치다니… 조상님들이 노하세요!'},
         {at:30,who:'mujin',text:'(멀리서) 무덤 안쪽 돌 상을 건드리게 두지 마시오!'},{at:44,who:'merc',text:'두꺼비 형님! 무덤 문이 열렸소!'}],
  pre:[['sys','옛 왕족의 돌무덤. 고인돌 둘레로 흙이 파헤쳐져 있었다. 누군가 먼저 와 있었다.','bg_dolmen'],
       ['mujin','(분노로 떨며) 도굴꾼이…! 한음이 왕지 상단의 도굴꾼까지 풀었구려.','bg_dolmen'],
       ['oi','(쇠도리깨를 어깨에 메며) 남의 할아버지 무덤을 파는 놈들은 부여에서도 매질감이야.','bg_dolmen'],
       ['elia','무덤 안의 분들은 내 조상이에요. 제가 앞장설게요.']],
  post:[['sys','도굴꾼들이 달아났다. 무진의 안내로 일행은 돌무덤 안으로 들어갔다. 횃불 하나가 돌방을 비추었다.','bg_kingsword'],
        ['sys','돌 널 위, 옥 손잡이를 단 가느다란 청동 검이 놓여 있었다. 먼지 속에서도 은은하게 빛났다.','bg_kingsword'],
        ['@sfx','swordring'],
        ['elia','(검을 들어 올리며) …아버지가 제사 때마다 허리에 차던 검이에요. 이렇게 가벼운 줄 몰랐어요.','bg_kingsword'],
        ['mujin','가벼워 보여도 왕검성 천 년의 무게입니다. 이제 공주님의 것입니다.','bg_kingsword'],
        ['elia','(고개를 저으며) 아니요. 이 검은 내 것이 아니라, 이 검 아래 모일 사람들의 것이에요. 주몽, 부족마다 사절을 보내요. 예맥, 동예, 옥저에.','bg_kingsword'],
        ['leon','좋아. 왕녀의 이름으로 부르면, 다들 산을 넘어올 거다.','bg_kingsword'],
        ['@aff',{elia:2,oi:1,yeonhwa:1}]]},
 b9_4:{...AGE9,mul:MB9,name:'산안개 속 사절단',map:'m_mistpass',mist:1,story:1,node:[840,300],enemyLv:23,count:2,start:'mistB9',bgm:'mistpass',extraGroups:[],
  objective:'짙은 산안개 속에서 사절단을 노리는 한나라 척후와 늑대를 물리치세요 — 안개 때문에 가까이만 보여요. 쌍검의 척후가 길을 안내해요',win:'allDead',
  allies:[HANUI9([760,720])],
  groups:[{at:[848,280],aggro:9999,units:['sn_wolf','sn_wolf','sn_wolf']},{at:[765,560],aggro:600,units:['hy_xbow','hy_harcher','hg_knife']},
          {at:[888,656],delay:16,units:['sn_wolf','sn_wolf','sn_yeti']},{at:[492,711],delay:30,units:['hy_xbow','hy_xbow','hg_knife','hg_knife']},
          {at:[848,280],delay:44,captain:{cls:'hy_guard',name:'현도군 산악 척후장',hp:3.8,atk:1.15,scale:1.3},units:['hy_harcher','hy_xbow','sn_wolf']}],
  barks:[{at:'start',who:'hanui',text:'안개 속에선 귀로 싸워. 바스락 소리가 나면 그쪽이 적이야.'},{at:16,who:'mari',text:'(쌍비수를 고쳐 쥐며) 흥, 척후라면 나도 척후야. 누가 먼저 찾나 보자!'},
         {at:30,who:'hanui',text:'왼쪽 바위 뒤에 넷! …봐, 내 말이 맞지?'},{at:44,who:'hanrider',text:'사절단을 산 밖으로 내보내지 마라!'}],
  pre:[['sys','예맥과 동예, 옥저로 가는 사절단이 산채를 떠났다. 이틀째 되는 날, 산길이 하얀 안개 속에 잠겼다.','bg_mistpass'],
       ['@sfx','mistchime'],
       ['envoy_ye','(지팡이로 앞을 더듬으며) 이 안개라면 사흘은 걷혀지지 않소. 길을 잃으면 벼랑이오.','bg_mistpass'],
       ['hayun','바위 위에… 누가 서 있어요.','bg_mistpass'],
       ['sys','안개 너머 바위 위. 은빛 쌍검을 허리에 찬 여자가 붉은 천을 맨 막대를 뽑아 들었다.','bg_mistpass'],
       ['hanui','사절단이지? 그 길로 가면 낭떠러지야. 붉은 천을 따라와. …그리고 서둘러. 안개 속에 너희만 있는 게 아니거든.','bg_mistpass'],
       ['leon','넌 누구냐?','bg_mistpass'],
       ['hanui','(웃으며) 하늬. 이 산길을 오가는 척후. 이름은 나중에 더 물어봐. 지금은 칼부터!']],
  post:[['sys','안개 속의 척후장이 쓰러졌다. 하늬가 쌍검을 털며 바위에서 뛰어내렸다.','bg_mistpass'],
        ['hanui','현도군이 이 산길까지 척후를 박아 놨어. 부족 사절이 오가는 길을 끊으려는 거지.','bg_mistpass'],
        ['mari','(팔짱을 끼며) …발 빠르네. 나만큼은 아니지만.','bg_mistpass'],
        ['hanui','(마리를 위아래로 보며) 부여 왕실 사냥터 척후? 그 동네는 평지잖아. 산에선 내가 빨라.','bg_mistpass'],
        ['elia','하늬, 왜 우리를 도와줬어요?','bg_mistpass'],
        ['hanui','(잠시 아라를 보다가) …길잡이는 길 잃은 사람을 그냥 못 지나쳐. 그게 다야. 산 밖 들판까지만 데려다줄게.','bg_mistpass'],
        ['@aff',{mari:1,hayun:1,elia:1}]]},
 b9_5:{...AGE9,mul:MB9,name:'사절을 노리는 한나라 기병',map:'m_plain9',story:1,node:[980,860],enemyLv:24,count:2,start:'plain9',bgm:'union',extraGroups:['ch9'],
  objective:'들판에서 옥저 사절의 수레를 한나라 기병으로부터 지키세요 (사절이 쓰러지면 져요)',win:'allDead',protectKey:'envoy9',
  allies:[{at:[560,700],captain:{cls:'cv_porter',name:'옥저 사절',key:'envoy9',hp:6,atk:.6,scale:1.2},units:['cv_spear','cv_spear'],_k:'envoy9'},HANUI9([700,760])],
  groups:[{at:[1300,300],aggro:9999,units:['hy_lancer','hy_lancer','hy_harcher']},{at:[1450,700],aggro:9999,units:['hg_rider','hg_rider','hy_harcher']},
          {at:[1000,150],delay:16,units:['hy_lancer','hy_lancer','hg_rider']},{at:[1500,300],delay:30,units:['hy_harcher','hy_harcher','hy_firearch','hg_rider']},
          {at:[1300,300],delay:44,captain:{cls:'hy_lancer',name:'현도군 기병대장 붉은갈기',hp:3.8,atk:1.2,scale:1.35},units:['hy_lancer','hg_rider','hy_harcher']}],
  barks:[{at:'start',who:'hanrider',text:'사절 수레다! 서신을 빼앗고 불태워라!'},{at:16,who:'kasha',text:'창기병은 옆구리가 비어! 정면으로 받지 말고 비켜서 찔러!'},
         {at:30,who:'hanui',text:'(달리며) 들판은 내 길이 아닌데… 뭐, 바람은 어디나 불지!'},{at:44,who:'hanrider',text:'붉은갈기 님이 오신다! 길을 열어라!'}],
  pre:[['sys','안개를 빠져나오자 너른 들판이 펼쳐졌다. 동예와 예맥 사절은 각자 길로 떠나고, 옥저 사절의 수레만 남았다.','bg_plain9'],
       ['@sfx','cavalrycharge'],
       ['envoy_ok','(수레 위에서 뒤를 돌아보며) 말발굽 소리요! 한나라 기병이 쫓아오고 있소!','bg_plain9'],
       ['hanui','(쌍검을 뽑으며) 산 밖까지만 데려다준다고 했는데… 여기서 두고 가면 길잡이 체면이 안 서지.','bg_plain9'],
       ['leon','수레를 가운데 두고 둘러선다! 사절은 반드시 옥저에 닿아야 해!']],
  post:[['sys','붉은갈기가 말에서 떨어지자 기병들이 흩어졌다. 옥저 사절이 수레에서 내려 주몽의 손을 잡았다.','bg_plain9'],
        ['envoy_ok','옥저는 바다의 사람들이오. 은혜를 잊지 않소. 왕녀님의 깃발이 서는 날, 옥저의 배와 소금이 함께할 것이오.','bg_plain9'],
        ['hanui','(쌍검을 칼집에 꽂으며) …자, 이제 진짜 헤어질 시간.','bg_plain9'],
        ['elia','하늬, 산채에 같이 가요. 길을 아는 사람이 필요해요.','bg_plain9'],
        ['hanui','(고개를 저으며) 난 한곳에 오래 머무는 사람이 아니야. …그래도 산채까진 가 볼게. 오는 길에 이상한 발자국을 봤거든. 너희 산채 쪽으로 가는.','bg_plain9'],
        ['@aff',{kasha:1,elia:1,sera:1}]]},
 b9_6:{...AGE9,mul:MB9,name:'거짓 소문 퍼뜨리는 밀정',map:'m_market',story:1,node:[1330,700],enemyLv:24,count:2,start:'market8',bgm:'mistpass',extraGroups:[],
  objective:'졸본 장터에 거짓 소문을 퍼뜨린 밀정 우두머리를 붙잡으세요 — 하늬가 발자국을 쫓아요 (우두머리를 쓰러뜨리면 이겨요)',win:'boss',
  allies:[HANUI9([980,700])],
  groups:[{at:[890,260],aggro:9999,units:['mj_dagger','mj_dagger','mj_xbow']},{at:[1480,520],aggro:9999,units:['mj_hook','mj_xbow','mj_dancer']},
          {at:[270,580],delay:14,units:['mj_dagger','mj_hook','hg_knife']},{at:[820,1000],delay:28,units:['mj_xbow','mj_xbow','mj_dancer','hg_knife']},
          {at:[1120,500],delay:10,aggro:9999,captain:{cls:'mj_hook',name:'밀정 우두머리 두더지',hp:4.2,atk:1.1,scale:1.3},units:['mj_dagger','mj_dancer']}],
  barks:[{at:'start',who:'spy9',text:'(장꾼 틈에서) 들었소? 산채의 왕녀는 가짜래요! 진짜 공주는 왕검성에서 죽었대!'},{at:14,who:'hanui',text:'왼발을 조금 끄는 발자국. 저놈이야! 두더지!'},
         {at:28,who:'sosono',text:'(장부를 쥐고) 내 장터에서 거짓말을 판 값은 비쌀 거예요.'},{at:40,who:'spy9',text:'두더지 님, 들켰습니다! 흩어져요!'}],
  pre:[['sys','산채 아래 졸본 장터. 며칠 사이 이상한 소문이 돌았다. "산채의 왕녀는 가짜다." "주몽이 가짜 공주를 내세워 부족들을 속인다."','bg_market7'],
       ['@sfx','councilmurmur'],
       ['sosono','(얼굴이 굳은 채) 오늘 아침에만 상단 셋이 거래를 끊었어요. 예맥 족장이 보낸 답장도 "생각해 보겠다"뿐이고요.','bg_market7'],
       ['elia','(주먹을 쥐며) …내가 진짜라는 걸 어떻게 증명하죠? 왕의 검을 보여 줘도, 훔쳤다고 하면 그만이에요.','bg_market7'],
       ['hanui','(쪼그려 앉아 땅을 보며) 증명은 나중에. 먼저 거짓말한 놈을 잡자. 이 발자국 봐. 장꾼 신발인데 뒤꿈치가 군화처럼 닳았어. 그리고 왼발을 끌어.','bg_market7'],
       ['@sfx','footsteps'],
       ['hanui','이 발자국, 산채 앞에서 본 거랑 같아. 따라와!']],
  post:[['sys','두더지가 쓰러졌다. 하늬가 그의 소매를 뒤집자 한음 친위대의 흑백 패가 나왔다.','bg_market7'],
        ['spy9','(이를 악물며) …소문은 이미 퍼졌다. 부족장들은 이제 아무도 너희를 믿지 않아.','bg_market7'],
        ['sosono','(장터 사람들을 향해 크게) 다들 봤지요? 왕녀가 가짜라고 떠들던 자가 한음의 패를 품고 있었어요!','bg_market7'],
        ['@sfx','councilmurmur'],
        ['hyeopbo','(미소 지으며) 거짓 소문을 잡는 가장 좋은 방법은, 거짓말쟁이를 모두 앞에 세우는 겁니다. 이제 소문은 거꾸로 퍼질 겁니다. "한음이 왕녀를 무서워한다"고.','bg_market7'],
        ['mari','(하늬를 흘끗 보며) …발자국 보는 눈은 인정. 산에서만 빠른 게 아니네.','bg_market7'],
        ['hanui','(씩 웃으며) 칭찬이지? 고마워, 평지 척후.','bg_market7'],
        ['@aff',{sosono:1,hyeopbo:1,mari:1}]]},
 b9_7:{...AGE9,mul:MB9,name:'깃발 아래 모이는 사람들',map:'m_sanchae',story:1,node:[170,1000],enemyLv:24,count:2,start:'sanchaeB7',bgm:'union',survive:100,surviveTxt:'피란민이 모두 목책 안에 들 때까지',extraGroups:['chb7'],
  objective:'100초 동안 버티세요 — 왕녀의 깃발을 보고 모여든 피란민들이 목책 안에 들어올 때까지 촌장을 지켜요 (촌장이 쓰러지면 져요)',win:'survive',protectKey:'elder9',
  allies:[{at:[860,520],captain:{cls:'cv_porter',name:'피란민 촌장 늙은소',key:'elder9',hp:6.5,atk:.6,scale:1.2},units:['cv_spear','cv_archer'],_k:'elder9'}],
  groups:[{at:[1300,560],aggro:9999,units:['hy_lancer','hy_lancer','hy_harcher']},{at:[500,820],aggro:9999,units:['hg_sword','hg_sword','hg_xbow']},
          {at:[1300,560],delay:20,units:['hg_rider','hg_rider','hy_harcher']},{at:[950,950],delay:40,units:['hg_halberd','hg_knife','hg_smoke','hy_xbow']},
          {at:[1300,560],delay:60,units:['hy_lancer','hg_rider','hg_heavy']},{at:[500,820],delay:78,captain:{cls:'hg_heavy',name:'한음 친위대 쇠몽둥이',hp:3.6,atk:1.15,scale:1.35},units:['hg_sword','hg_xbow','hg_smoke']}],
  barks:[{at:'start',who:'refugee9',text:'왕녀님의 깃발이다! 저기까지만 가면 살 수 있어!'},{at:20,who:'oi',text:'(피란민 수레를 밀며) 아이들 먼저! 짐은 내가 들 테니!'},
         {at:40,who:'yeonhwa',text:'다친 사람들이 많아요! 조금만 더 버텨 주세요!'},{at:78,who:'hguard',text:'깃발을 꺾어라! 모여드는 놈들 앞에서 꺾어야 한다!'}],
  pre:[['sys','열흘 뒤. 산채 망루에 흰 깃발이 올랐다. 가운데 금빛 해가 그려진, 왕녀 아라의 깃발이었다.','bg_sanchae'],
       ['@sfx','bannerwind'],
       ['sys','그날부터 골짜기 아래로 사람들이 모여들었다. 한나라에 땅을 빼앗긴 농부, 왕검성에서 도망친 장인, 부모를 잃은 아이들.','bg_sanchae'],
       ['elia','(목책 위에서 내려다보며) …이렇게 많을 줄 몰랐어요.','bg_sanchae'],
       ['sosono','깃발은 바람에만 날리는 게 아니에요. 사람들 마음에도 날리죠. (장부를 펼치며) 다만 이 사람들을 먹이려면 셈을 다시 해야겠네요.','bg_sanchae'],
       ['@sfx','cavalrycharge'],
       ['mari','(망루에서 외치며) 기병이다! 한음 친위대랑 현도군이 피란민 줄을 노리고 있어!'],
       ['leon','피란민이 다 들어올 때까지 목책 밖에서 막는다!']],
  post:[['sys','마지막 피란민 수레가 목책 문을 넘었다. 문이 닫히고, 망루의 깃발 아래서 누군가 울음을 터뜨렸다.','bg_sanchae'],
        ['elder9','(아라 앞에 엎드리며) 왕녀님… 왕검성이 넘어간 뒤로, 우리를 지켜 준 깃발은 처음입니다.','bg_sanchae'],
        ['elia','(촌장을 일으키며) 엎드리지 마세요. 이 깃발은 여러분이 지켜 준 거예요. 오늘 목책 밖에 선 사람들 중엔 여러분의 아들딸도 있었어요.','bg_sanchae'],
        ['@sfx','councilmurmur'],
        ['hyeopbo','(서신 묶음을 들고 달려오며) 주몽 님! 예맥, 동예, 옥저에서 답장이 왔습니다. 그믐날, 큰 돌 둘레에서 만나자고요!','bg_sanchae'],
        ['@aff',{elia:1,oi:1,yeonhwa:1,sosono:1}]]},
 b9_8:{...AGE9,mul:MB9,name:'첫 연합 회의',map:'m_council',story:1,node:[1330,440],enemyLv:24,count:2,start:'councilB9',bgm:'union',extraGroups:[],
  objective:'첫 연합 회의를 습격한 한음 친위대를 물리치세요 — 부족 사절들과 함께 싸워요',win:'allDead',
  allies:[{at:[600,640],captain:{cls:'tg_archer',name:'예맥 족장 큰활',key:'chief9',hp:5.5,atk:1.1,scale:1.25},units:['tg_archer','tg_spear','tg_axe'],_k:'chief9'},HANUI9([1100,700])],
  groups:[{at:[410,547],aggro:9999,units:['hg_sword','hg_sword','hg_halberd']},{at:[1299,547],aggro:9999,units:['hg_xbow','hg_xbow','hg_smoke']},
          {at:[342,820],delay:16,units:['hg_knife','hg_knife','hg_knife']},{at:[1435,848],delay:30,units:['hg_heavy','hg_halberd','hg_smoke']},
          {at:[875,465],delay:44,captain:{cls:'hg_halberd',name:'한음 친위대 부대장 쌍극',hp:3.8,atk:1.2,scale:1.3},units:['hg_sword','hg_heavy','hg_xbow']}],
  barks:[{at:'start',who:'hguard',text:'부족장들을 하나도 살려 보내지 마라! 연합이 생기기 전에 끝낸다!'},{at:16,who:'chief9',text:'(활을 당기며) 예맥 사람을 겁주려면 화살이 더 많아야 할 거다!'},
         {at:30,who:'gangho',text:'(도끼를 휘두르며) 범 부족도 여기 있다! 회의 자리를 더럽힌 값을 치러라!'},{at:44,who:'hanui',text:'뒤쪽 돌 사이로 하나 더 와! 극 두 자루 든 놈!'}],
  pre:[['sys','그믐날 밤. 골짜기의 큰 돌 둘레에 횃불이 타올랐다. 빨강·파랑·하양·초록, 부족마다 깃발을 세웠다.','bg_council'],
       ['@sfx','councilmurmur'],
       ['chief9','(팔짱을 끼고) 예맥은 왕검성에 세금을 바치던 부족이오. 왕녀가 돌아오면, 또 바쳐야 하오?','bg_council'],
       ['envoy_dong','동예는 바닷가 사람들이오. 한나라와 싸우면 배와 그물을 잃소. 이길 수 있다는 증거가 있소?','bg_council'],
       ['elia','(일어서며) 세금을 받으러 온 게 아니에요. 함께 지키자고 왔어요. 왕검성은 다시 찾겠지만, 옛날 그대로 돌아가지는 않을 거예요.','bg_council'],
       ['leon','증거는 범 부족이다. 개마고원의 범 부족이 우리와 함께 섰다.','bg_council'],
       ['gangho','(도끼를 땅에 꽂으며) 맞다. 범 부족은 말로 믿지 않는다. 도끼를 맞대 보고 믿었지.','bg_council'],
       ['@sfx','swordring'],
       ['hanui','(돌 위에서 뛰어내리며) 말은 이따 해! 돌 바깥에 가면 쓴 놈들이 둘러쌌어!']],
  post:[['sys','친위대 부대장이 쓰러지자 남은 친위대가 어둠 속으로 물러갔다. 부족 사람들이 숨을 고르며 서로를 바라보았다.','bg_council'],
        ['chief9','(활을 내리며) …왕녀가 직접 활을 쏘는 걸 봤소. 예맥 사람을 지키려고.','bg_council'],
        ['envoy_dong','한음이 이렇게까지 막으려는 걸 보니, 이 회의가 정말 무서운 모양이오.','bg_council'],
        ['elia','내일 해가 뜨면, 이 돌 앞에서 약속해요. 누구도 누구에게 세금을 바치지 않는 연합. 한나라를 몰아낼 때까지.','bg_council'],
        ['chief9','(잠시 침묵하다 고개를 끄덕이며) …새벽에 오겠소. 예맥의 활을 가지고.','bg_council'],
        ['@aff',{elia:1,gangho:1,hyeopbo:1}]]},
 b9_9:{...AGE9,mul:MB9,name:'연합 약속',map:'m_council',story:1,node:[1440,560],enemyLv:24,count:2,start:'councilB9',bgm:'arabanner',survive:120,surviveTxt:'맹세 의식이 끝날 때까지',extraGroups:[],
  objective:'120초 동안 버티세요 — 큰 돌 앞에서 맹세 의식을 이끄는 무녀를 지켜요 (무녀가 쓰러지면 져요)',win:'survive',protectKey:'oathm',
  allies:[{at:[875,560],captain:{cls:'tg_shaman',name:'맹세를 이끄는 무녀',key:'oathm',hp:7,atk:.8,scale:1.25},units:['tg_shaman','tg_spear'],_k:'oathm'},
          {at:[600,640],captain:{cls:'tg_archer',name:'예맥 족장 큰활',key:'chief9',hp:5.5,atk:1.1,scale:1.25},units:['tg_archer','tg_archer'],_k:'chief9'},HANUI9([1100,700])],
  groups:[{at:[410,547],aggro:9999,units:['hg_sword','hg_sword','hg_xbow']},{at:[1299,547],aggro:9999,units:['hg_halberd','hg_smoke','hg_xbow']},
          {at:[342,820],delay:20,units:['hy_lancer','hy_lancer','hg_rider']},{at:[1435,848],delay:40,units:['hg_heavy','hg_knife','hg_knife','hg_smoke']},
          {at:[410,547],delay:60,units:['hg_rider','hg_rider','hy_harcher','hy_harcher']},{at:[1299,547],delay:80,units:['hg_heavy','hg_halberd','hg_sword','hg_smoke']},
          {at:[875,465],delay:100,captain:{cls:'hg_heavy',name:'한음 친위대 깃발꺾개',hp:3.6,atk:1.2,scale:1.35},units:['hg_knife','hg_knife','hg_xbow']}],
  barks:[{at:'start',who:'hguard',text:'맹세 따위 끝나게 두지 마라! 무녀를 베어라!'},{at:20,who:'seolhwa',text:'(눈을 감고) 무녀님의 노래가 들려요… 조금만 더요!'},
         {at:60,who:'hanui',text:'(숨을 몰아쉬며) 산에서 혼자 다닐 땐 몰랐는데… 지킬 게 있으니까 칼이 무거워지네.'},{at:100,who:'hguard',text:'깃발꺾개 님이다! 깃발부터 꺾어!'}],
  pre:[['sys','새벽. 안개가 걷히며 큰 돌 둘레에 금빛 햇살이 들었다. 부족마다 사람들이 창을 들고 모여 있었다.','bg_oath'],
       ['@sfx','oathdrum'],
       ['sys','큰 고인돌 앞에 아라의 흰 깃발이 섰다. 무녀가 정화수 그릇을 들고 맹세의 노래를 시작했다.','bg_oath'],
       ['elia','(왕의 검을 고인돌 위에 내려놓으며) 이 검은 내가 쥐지 않아요. 여기 모인 모두의 것이에요.','bg_oath'],
       ['@sfx','cavalrycharge'],
       ['mari','(돌 위에서) 또 왔어! 이번엔 더 많아. 친위대랑 현도군 기병까지!'],
       ['leon','맹세가 끝날 때까지 무녀를 지킨다! 아무도 돌 안으로 들이지 마!']],
  post:[['sys','무녀의 노래가 끝났다. 부족장들이 하나씩 앞으로 나와 정화수에 손을 담갔다.','bg_oath'],
        ['@sfx','oathdrum'],
        ['chief9','예맥의 활은 왕녀의 깃발 아래.','bg_oath'],
        ['envoy_dong','동예의 배는 왕녀의 깃발 아래.','bg_oath'],
        ['envoy_ok','옥저의 소금과 그물은 왕녀의 깃발 아래.','bg_oath'],
        ['gangho','범 부족의 도끼는… 아, 이미 와 있었지. (웃음)','bg_oath'],
        ['elia','(깃발을 올려다보며) 고마워요. 이제 우리는 흩어진 부족이 아니에요.','bg_oath'],
        ['hanui','(멀리서 깃발을 바라보다가 혼잣말로) …길잡이가 길을 잃었네. 이 깃발 앞에서.','bg_oath'],
        ['@sfx','maskcrack'],
        ['sys','그때, 골짜기 아래에서 무언가 부서지는 소리가 울렸다. 망을 보던 무진이 피를 흘리며 달려왔다.','bg_oath'],
        ['mujin','(숨을 몰아쉬며) 공주님…! 옛 왕족 사당 쪽에서… 한음의 친위대장이 왔습니다. 가면을 쓴 자… "두 얼굴"입니다!','bg_oath'],
        ['@aff',{elia:1,seolhwa:1,gangho:1}]]},
 b9_10:{...AGE9,mul:[2.45,2.5],name:'한음의 친위대장 두 얼굴',map:'m_twoface',story:1,node:[1560,180],enemyLv:24,bossLv:26,count:2,start:'twofaceB9',bgm:'twofacebgm',extraGroups:[],
  objective:'두 얼굴을 쓰러뜨리세요 — ① 흑백 엇베기(붉은 선) ② 가면 분신(분신이 있는 동안 본체 피해 70% 감소 — 분신부터!) ③ 깨진 가면 광폭',win:'bossDead',
  allies:[HANUI9([760,860],['tg_archer','tg_archer','tg_axe'])],
  groups:[{at:[875,560],aggro:700,captain:{cls:'twoface',name:'한음의 친위대장 두 얼굴',hp:4.3,atk:1.2,sheet:'g_twoface',pt:'p_twoface',scale:1.3},units:['hg_heavy']},
          {at:[520,683],aggro:300,units:['hg_sword','hg_sword','hg_smoke']},{at:[1162,765],aggro:300,units:['hg_halberd','hg_xbow','hg_xbow']},
          {at:[520,683],delay:30,units:['hg_knife','hg_knife','hg_smoke']},{at:[1162,765],delay:30,units:['hg_heavy','hg_xbow','hg_halberd']}],
  barks:[{at:'start',who:'twoface',text:'(웃는 얼굴 쪽으로) 왕녀님, 오랜만입니다. (성난 얼굴 쪽으로) …이번엔 놓치지 않는다.'},{at:'boss66',who:'twoface',text:'어느 쪽이 진짜 나일까? 웃는 쪽? 우는 쪽? 맞혀 보시지!'},
         {at:'boss33',who:'twoface',text:'(가면에 금이 가며) 크윽… 이 가면 아래를 본 놈은 살려 두지 않는다!'},{at:'boss15',who:'hanui',text:'산길에서 길을 잃는 건 안개 때문이 아니야. 가면 때문이지. 이제 끝내!'}],
  pre:[['sys','옛 왕족의 사당. 무너진 돌 기단 아래, 웃는 석상과 성난 석상이 서로를 바라보고 있었다. 그 사이에 한 남자가 서 있었다.','bg_oath'],
       ['@sfx','swordring'],
       ['sys','반은 희고 웃는, 반은 검고 성난 청동 가면. 왼손에는 고조선 청동 검, 오른손에는 한나라 쇠칼.','bg_oath'],
       ['twoface','(정중하게 고개를 숙이며) 아라 공주님. 왕검성 근위대에서 공주님 활 수업을 지켜보던 사람을 기억하십니까?','bg_oath'],
       ['elia','(얼굴이 하얘지며) …근위대 부장 소랑. 아버지가 가장 아끼던—','bg_oath'],
       ['twoface','(가면의 검은 쪽을 돌리며) 그 이름은 부루왕과 함께 묻었소. 지금은 한음 대신의 칼, "두 얼굴"이오. 고조선의 칼로 고조선을 베고, 한나라의 칼로 한나라에 바치지.','bg_oath'],
       ['hanui','(쌍검을 뽑으며) 두 갈래 길을 동시에 걷는 놈은 결국 낭떠러지로 가. 내가 길잡이라 잘 알지.','bg_oath'],
       ['leon','아라는 우리가 지킨다. 그리고 너는 여기서 끝이다!'],
       ['@sfx','maskcrack']],
  post:[['sys','두 얼굴이 무릎을 꿇었다. 청동 가면이 반으로 갈라져 돌 위에 떨어졌다. 그 아래에는 지친 중년 사내의 얼굴이 있었다.','bg_oath'],
        ['@sfx','maskcrack'],
        ['twoface','(쓴웃음을 지으며) …공주님 활은 여전히 왼쪽으로 조금 휘는군요. 제가 가르친 대로.','bg_oath'],
        ['elia','(활을 내리며) 왜 그랬어요, 소랑.','bg_oath'],
        ['twoface','(눈을 감으며) 한음은 왕검성이 무너질 거라 했소. 무너질 쪽에 서는 건 바보라고. …그런데 오늘 보니, 무너지지 않을 쪽도 있었군요. 그 깃발 말이오.','bg_oath'],
        ['sys','소랑은 더 말하지 않았다. 무진이 그를 묶어 산채로 데려갔다. 한음의 비밀을 아는 자였다.','bg_oath'],
        ['hanui','(갈라진 가면을 발끝으로 뒤집으며) …주몽. 아라.','bg_oath'],
        ['leon','하늬?','bg_oath'],
        ['hanui','나는 길잡이야. 산길도, 들판도, 안개 속도 다 알아. 그런데 이 깃발이 어디로 가는지는 모르겠어. (씩 웃으며) 그래서 따라가 보려고.','bg_oath'],
        ['hanui','길은 내가 안다. 이제 너희 길도.','bg_oath'],
        ['@sfx','bannerwind'],
        ['sys','하늬가 동료로 합류했어요!','bg_oath'],
        ['@choice','b9_join','하늬를 맞이하며 뭐라고 할까?',[['길잡이, 잘 부탁한다',{aff:{elia:1,hayun:1}}],['마리랑 누가 빠른지 겨뤄 봐',{aff:{mari:2}}]]],
        ['sys','2장 9막 「아라의 결심」 완료!\n왕녀 아라의 깃발 아래 예맥·동예·옥저와 범 부족이 연합을 맺었어요. 한음의 친위대장 두 얼굴을 쓰러뜨리고, 하늬가 동료가 되었어요.\n10막 「왕검성 함락」은 준비 중이에요. 보조 전투로 계속 장수와 병사를 키울 수 있어요.','bg_oath']]},
 s_b9_mist:{...AGE9,mul:MB9,name:'산안개 순찰',map:'m_mistpass',mist:1,side:1,unlock:'b9_4',node:[760,560],enemyLv:23,count:2,start:'mistB9',bgm:'mistpass',extraGroups:[],
  objective:'안개 낀 산길에 숨어든 척후와 늑대를 몰아내세요',win:'allDead',
  groups:[{at:[848,280],aggro:300,units:['sn_wolf','sn_wolf','sn_wolf']},{at:[765,560],aggro:300,units:['hy_xbow','hg_knife','hg_knife']},
          {at:[492,711],delay:18,units:['hy_harcher','hy_xbow','sn_yeti']}],
  pre:[['hanui','안개 낀 날엔 꼭 누가 숨어들어. 한 바퀴 돌자.']],post:[['hanui','깨끗해. 사절 길은 오늘도 열려 있어.']]},
 s_b9_escort:{...AGE9,mul:MB9,name:'사절 호위',map:'m_plain9',side:1,unlock:'b9_5',node:[1100,960],enemyLv:24,count:2,start:'plain9',bgm:'union',extraGroups:['ch9'],
  objective:'부족 사이를 오가는 사절 수레를 노리는 기병을 물리치세요',win:'allDead',
  groups:[{at:[1300,300],aggro:300,units:['hy_lancer','hy_lancer','hy_harcher']},{at:[1450,700],aggro:300,units:['hg_rider','hg_rider','hg_xbow']},
          {at:[1000,150],delay:18,units:['hy_lancer','hg_rider','hy_firearch']}],
  pre:[['elia','연합의 서신이 오가는 길이에요. 지켜 줘요.']],post:[['elia','서신이 무사히 닿았어요. 고마워요.']]},
});
const B9_IDS=['b9_1','b9_2','b9_3','b9_4','b9_5','b9_6','b9_7','b9_8','b9_9','b9_10'];
B9_IDS.forEach(id=>{BATTLES[id].story=1});
['s_b9_mist','s_b9_escort'].forEach(id=>{BATTLES[id].side=true});
CHAPTERS.push({jang:2,no:9,name:'아라의 결심',map:'map_b9',hub:[120,1080],age:'prime',story:B9_IDS.slice(),side:['s_b9_mist','s_b9_escort'],extraGroups:['chb7','ch10','chb3','ch9']});
if(typeof ACT_BOSS!=='undefined')ACT_BOSS.add('b9_10');
(function(){if(typeof lvAtIdx!=='function')return;const base=180;
  B9_IDS.forEach((id,s)=>{BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+s))});BATTLES.b9_10.bossLv=BATTLES.b9_10.enemyLv+2;
  ['s_b9_mist','s_b9_escort'].forEach(id=>BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+5)-1))})();
(function(){const p=BATTLES.b8_10&&BATTLES.b8_10.post;if(p){const l=p[p.length-1];if(l&&/준비 중/.test(l[1]))l[1]=l[1].replace(/9막 「아라의 결심」은 준비 중이에요\.[^\n]*/,'이어서 9막 「아라의 결심」으로 가요.')}})();
const _showMapB9=showMap;showMap=function(...a){const r=_showMapB9(...a);try{const ch=CHAPTERS[typeof withTierView==='function'?withTierView(()=>curChapter()):curChapter()];
  if(ch&&ch.jang===2&&ch.no===9&&typeof music==='function')music('arabanner')}catch(e){}return r};

/* ---------- 산안개: 아군 장수 둘레만 보임 ---------- */
let MIST_CV=null;
const _renderBattleB9=renderBattle;renderBattle=function(){_renderBattleB9();try{if(!W||!W.def||!W.def.mist||!cv)return;
  const k=4,w=Math.max(1,Math.ceil(cv.width/k)),h=Math.max(1,Math.ceil(cv.height/k));if(!MIST_CV)MIST_CV=document.createElement('canvas');
  if(MIST_CV.width!==w||MIST_CV.height!==h){MIST_CV.width=w;MIST_CV.height=h}
  const m=MIST_CV.getContext('2d'),z=zoom()*DPR,t=W.time||0;m.globalCompositeOperation='source-over';m.clearRect(0,0,w,h);
  m.fillStyle=`rgba(214,220,226,${.8+.04*Math.sin(t*.6)})`;m.fillRect(0,0,w,h);
  m.globalCompositeOperation='destination-out';
  for(const u of W.units){if(u.dead||u.team!==0||!(u.isGen||(u.npcAlly&&u.bossName)))continue;
    const sx=(cv.width/2+(u.x-W.cam.x)*z)/k,sy=(cv.height/2+(u.y-24-W.cam.y)*z)/k,R=(u===ctrlGen()?250:190)*z/k;
    const g=m.createRadialGradient(sx,sy,R*.35,sx,sy,R);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');m.fillStyle=g;m.fillRect(sx-R,sy-R,R*2,R*2)}
  m.globalCompositeOperation='source-over';m.globalAlpha=.18;m.fillStyle='#f4f6f8';
  for(let i=0;i<5;i++){const x=((t*6+i*230)%(w+200))-100,y=h*(.15+.17*i);m.beginPath();m.ellipse(x,y,w*.22,h*.05,0,0,7);m.fill()}m.globalAlpha=1;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(MIST_CV,0,0,cv.width,cv.height);ctx.restore()}catch(e){}};

/* ---------- 아군 대장 연결 · 하늬 ---------- */
const _newBattleB9=newBattle;newBattle=function(id){_newBattleB9(id);const def=BATTLES[id];if(!W||!def)return;
  for(const u of W.units){if(!u.npcAlly)continue;if(u.bossName==='산바람 척후 하늬')u.npcGen='hanui'}
  if(id==='b9_4'||id==='s_b9_mist')setTimeout(()=>sfx('mistchime'),600);if(id==='b9_5'||id==='b9_7'||id==='s_b9_escort')setTimeout(()=>sfx('cavalrycharge'),700);
  if(id==='b9_8')setTimeout(()=>sfx('councilmurmur'),600);if(id==='b9_9')setTimeout(()=>sfx('oathdrum'),600);if(id==='b9_10')setTimeout(()=>sfx('swordring'),700)};
const _updateB9=update;update=function(dt){_updateB9(dt);try{if(!W||W.over)return;
  for(const u of W.units){if(u.dead||!u.npcAlly||u.npcGen!=='hanui')continue;
    /* 아군 하늬: 8초마다 쌍검 회오리 — 둘레 적에게 공격력 140% 피해, 아군 이동속도 +10% */
    u.hnT=(u.hnT==null?3:u.hnT)-dt;if(u.hnT<=0){const es=W.units.filter(e=>!e.dead&&e.team===1&&dist(e,u)<120);if(!es.length){u.hnT=1;continue}
      u.hnT=8;u.skillAnim=.5;sfx('hit');if(IMG.fx_u)spFx('fx_u',3,u.x,u.y-26,170,.6,{a:.9});
      for(const e of es)damage(u,e,u.atk*1.4);
      for(const a of W.units)if(!a.dead&&a.team===0&&dist(a,u)<240)addBuff(a,'spd',10,6,'hnwind')}}
}catch(e){}};
/* 합류: 10진도 승리 · 이미 깬 저장은 불러올 때 */
(function(){const _br=battleRewards;battleRewards=function(win){const id=W&&W.bid;const r=_br(win);
    if(win&&id==='b9_10'&&JOIN.hanui&&!(S.joined&&S.joined.includes('hanui')))try{joinGen('hanui')}catch(e){console.error(e)}return r};
  window.addEventListener('load',()=>setTimeout(()=>{try{if(typeof isCleared==='function'&&isCleared('b9_10')&&JOIN.hanui&&!(S.joined&&S.joined.includes('hanui')))joinGen('hanui')}catch(e){}},750));})();

/* ---------- 아이템 ---------- */
(function(){const X=[['x_b9_kingsword','weapon','sword','부루왕의 청동 검',{atkPct:13,crit:5,critDmg:10,allAtk:2},'옥 손잡이를 단 가느다란 세형동검. 옛 왕검성 제사 때 왕이 허리에 차던 검.',5,[0,0],'icons_b9'],
  ['r_b9_banner','acc','amulet','왕녀의 깃발',{squadAtk:6,allAtk:3,hpPct:4},'금빛 해를 그린 흰 깃발. 이 깃발 아래 흩어진 부족들이 모였다.',5,[1,0],'icons_b9'],
  ['x_b9_twin','weapon','dagger','은빛 쌍검',{atkPct:12,aspd:8,crit:4,eva:3},'하늬가 산길에서 쓰던 여벌 쌍검. 가볍고 빠르다.',4,[2,0],'icons_b9'],
  ['x_b9_cloak','armor','leather','산안개 망토',{hpPct:9,def:5,eva:6,spd:3},'털 깃을 단 회색 두건 망토. 안개 속에서는 모습이 흐려진다.',4,[3,0],'icons_b9'],
  ['r_b9_tally','acc','norigae','사절의 옥 부절',{hpPct:6,dmgRed:4,regen:4},'반으로 쪼갠 옥 부절. 두 쪽을 맞추면 사절이 진짜임을 안다.',4,[0,1],'icons_b9'],
  ['r_b9_boots','acc','bracelet','추적꾼 가죽신',{spd:6,eva:4,acc:4},'털을 덧댄 부드러운 가죽신. 발자국이 거의 남지 않는다.',4,[1,1],'icons_b9'],
  ['r_b9_mask','acc','amulet','두 얼굴의 가면',{atkPct:10,crit:6,counter:4,hpPct:-5},'반은 웃고 반은 성난 청동 가면. 반으로 갈라진 자국이 있다.',5,[2,1],'icons_b9'],
  ['r_b9_knot','acc','norigae','네 빛깔 연합 매듭',{allAtk:2,squadAtk:4,dmgRed:3},'빨강·파랑·하양·초록 네 부족의 실을 꼬아 맺은 매듭.',4,[3,1],'icons_b9']];
  for(const [id,slot,type,name,mods,desc,grade,ic,sh] of X){const B=itemBase(slot,type,20);const m={...mods};
    ITEMS[id]={name,slot,type,grade,price:0,mods:{...B.mods,...m},fixed:m,desc,special:true,ilvl:20,icon:[sh,ic[0],ic[1]]}}})();
const B9_GIFT={b9_2:['x_b9_cloak'],b9_3:['x_b9_kingsword'],b9_4:['x_b9_twin'],b9_5:['r_b9_tally'],b9_6:['r_b9_boots'],b9_8:['r_b9_knot'],b9_9:['r_b9_banner']};
const B9_CONS={b9_1:{antidote:2},b9_4:{ginseng:1},b9_7:{jerky:2},b9_9:{snaretrap:2},s_b9_mist:{jerky:1},s_b9_escort:{ginseng:1}};
const _battleRewardsB9=battleRewards;battleRewards=function(win){const id=W&&W.bid,first=id&&!isCleared(id);const rep=_battleRewardsB9(win);
  if(win&&first&&B9_GIFT[id]){B9_GIFT[id].forEach(it=>{grantItem(it);rep.drops.push('★ '+ITEMS[it].name)});saveGame()}
  if(win&&B9_CONS[id]&&(first||BATTLES[id].side)){for(const k in B9_CONS[id]){if(!CONS[k])continue;S.cons[k]=(S.cons[k]||0)+B9_CONS[id][k];rep.drops.push(`${CONS[k].name} ×${B9_CONS[id][k]}`)}saveGame()}return rep};
window.addEventListener('load',()=>{try{if(typeof SIG_ITEM!=='undefined')SIG_ITEM.b9_10='r_b9_mask'}catch(e){}});

/* ---------- 보스 단계 ---------- */
Object.assign(BP,{
 b9_10:[{n:'흑백 엇베기',t:'6초마다 두 칼로 엇갈려 베며 파고들어요(붉은 선) — 옆으로 비키세요',charge:{every:6,mul:1.5}},
        {n:'가면 분신',t:'분신 둘이 남아 있는 동안 받는 피해 70% 감소 — 분신부터! 14초마다 친위대를 불러요',guard:{cls:'tf_clone',n:2,hp:1.3},summon:{every:14,list:['hg_knife','hg_sword'],max:4},charge:{every:7,mul:1.3}},
        {n:'깨진 가면',t:'광폭 — 돌격이 빨라지고, 7초마다 흑백 칼자국이 떨어져요(붉은 원)',berserk:1,charge:{every:4.5,mul:1.7},zones:{every:7,n:3,r:92,mul:1.0,col:'#e0303a',fx:['fx_u',0]}}],
});
if(typeof Z_SFX!=='undefined')Z_SFX.b9_10='maskcrack';
BOSS_UNIQ.twoface={n:'흑백 엇베기',d:'청동 검과 쇠칼로 동시에 엇갈려 베요',g:'🎭'};
const _updateB9b=update;update=function(dt){_updateB9b(dt);try{if(!W||W.over||W.bid!=='b9_10')return;const B=W.boss;if(!B||B.dead)return;
  if(B.bp&&B.bp.ch&&!B.bp.ch._fx){B.bp.ch._fx=1;sfx('hit');if(IMG.fx_u)spFx('fx_u',0,B.x,B.y-24,190,.6,{a:.9})}
  const ph=B.bp?B.bp.p:0;if(ph!==B._b9ph){const was=B._b9ph;B._b9ph=ph;if(was!=null){sfx('maskcrack');if(IMG.fx_u)spFx('fx_u',ph>=3?5:1,B.x,B.y-40,220,.8,{a:.95})}}
}catch(e){}};
