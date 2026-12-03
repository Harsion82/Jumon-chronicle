"use strict";
/* =====================================================================
   2장 4막 「금와의 궁」 (b4)
   부여 국경 · 순라군과의 오해 · 금와왕 알현 · 유화와의 재회 · 마구간의 오이 · 대소의 냉대
   · 일곱 왕자의 시험 · 궁 안의 한나라 사신 · 왕지의 그림자 · ★대소의 친위 무사 '쇠가면'
   ===================================================================== */
(function(){const L={map_b4:'jpg',m_buyeoborder:'jpg',m_buyeocourt:'jpg',m_buyeogarden:'jpg',m_stable:'jpg',
  bg_buyeoborder:'jpg',bg_geumwahall:'jpg',bg_yuhwameet:'jpg',bg_stable:'jpg',bg_daesohall:'jpg',
  g_soegamyeon:'png',g_oi:'png',t_buyeo:'png',fx_p:'jpg',icons_b4:'png'};
  for(const k in L){const src=`assets/${k}.${L[k]}`;ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=src}})();

/* ---------- 소리 ---------- */
Object.assign(BGM_FILES,{buyeo:'bgm_b4#3,106.7',yuhwa:'bgm_b4#109.8,216.4',court:'bgm_b4#219.5,330.2',soegamyeonbgm:'bgm_b4#333.2,433.2'});
Object.assign(SFXS,{hornbuyeo:['hornbuyeo'],horseneigh:['horseneigh'],stabledoor:['stabledoor'],swordring:['swordring'],maskclang:['maskclang'],courtgong:['courtgong'],whipcrack:['whipcrack'],arrowvolley:['arrowvolley']});
if(typeof SFX_GAIN!=='undefined')Object.assign(SFX_GAIN,{hornbuyeo:.6,horseneigh:.55,stabledoor:.5,swordring:.6,maskclang:.7,courtgong:.6,whipcrack:.55,arrowvolley:.5});

/* ---------- 병종: 부여군(t_buyeo 8×8) · 장수 ---------- */
Object.assign(CLS,{
  bu_sword:{name:'부여 궁성 검수',hp:270,atk:22,def:7,rng:40,cd:1.0,spd:78,kind:'melee'},
  bu_archer:{name:'부여 궁수',hp:190,atk:21,def:3,rng:220,cd:1.6,spd:70,kind:'ranged',proj:'arrow'},
  bu_spear:{name:'부여 순라 창병',hp:280,atk:21,def:8,rng:58,cd:1.2,spd:72,kind:'melee'},
  bu_shaman:{name:'백마 무당',hp:210,atk:15,def:4,rng:150,cd:2.0,spd:64,kind:'healer'},
  bu_cav:{name:'부여 경기병',hp:360,atk:26,def:6,rng:52,cd:1.1,spd:118,kind:'melee'},
  bu_heavy:{name:'부여 근위 중장병',hp:560,atk:29,def:13,rng:46,cd:1.5,spd:52,kind:'melee'},
  bu_drum:{name:'부여 군고수',hp:220,atk:10,def:5,rng:60,cd:2.2,spd:66,kind:'melee',aura:true},
  soegamyeon:{name:'대소의 친위 무사 쇠가면',hp:440,atk:33,def:10,rng:48,cd:.7,spd:92,kind:'melee'},
  oi_t:{name:'마구간지기 오이',hp:420,atk:27,def:9,rng:50,cd:1.1,spd:74,kind:'melee'},
});
ROW.buyeo={bu_sword:0,bu_archer:1,bu_spear:2,bu_shaman:3,bu_cav:4,bu_heavy:5,bu_drum:6};
Object.assign(UNIT_R,{bu_heavy:24,bu_cav:24,soegamyeon:22,oi_t:26});
Object.assign(CLS_INFO,{
  bu_sword:{role:'근접',desc:'흰 찰갑 조끼에 털모자를 쓴 부여 궁성 검수.'},bu_archer:{role:'원거리',desc:'짧은 각궁을 쓰는 부여 궁수.'},
  bu_spear:{role:'근접',desc:'국경을 도는 순라 창병.'},bu_shaman:{role:'치유',desc:'백마 털을 단 지팡이로 제 편을 치료해요. 먼저 잡으세요.'},
  bu_cav:{role:'기병',desc:'흰 말을 탄 부여 경기병. 아주 빨라요.'},bu_heavy:{role:'방어',desc:'긴 찰갑에 쇠투구. 대소의 근위 중장병.'},
  bu_drum:{role:'지원',desc:'북을 쳐 제 편의 사기를 올려요.'},
});
const _makeUnitB4=makeUnit;makeUnit=function(o){const u=_makeUnitB4(o);const c=o.cls;
  if(!o.gen&&c&&ROW.buyeo[c]!==undefined){u.sheet='t_buyeo';u.row=ROW.buyeo[c];u.mon=false}return u};

/* ---------- 대화 인물 ---------- */
Object.assign(SPEAK,{busoldier:['부여 순라군',null],bucaptain:['부여 순라 대장',null],princes:['부여 왕자들',null],hanenvoy:['한나라 사신',null],spy:['왕지 상단 밀정',null],stablehand:['마구간 일꾼',null]});
if(SPEAK.oi)SPEAK.oi[0]='마구간지기 오이';if(SPEAK.soegamyeon)SPEAK.soegamyeon[0]='쇠가면';

/* ---------- 시작 위치 ---------- */
const SPB4=(x,y)=>[[x,y],[x+48,y-20],[x-48,y+20],[x+62,y+27],[x-14,y-48],[x+103,y],[x-82,y-27],[x+27,y+62],[x-55,y+68],[x+116,y+48]];
Object.assign(START,{borderB4:SPB4(620,960),courtB4:SPB4(860,920),gardenB4:SPB4(700,940),stableB4:SPB4(860,900)});
const MB4=[2.85,2.9];const AGE2d={age:'prime'};
const OI=(at,hp,atk)=>({at,captain:{cls:'oi_t',name:'마구간지기 오이',key:'oi',hp:hp||8,atk:atk||1.2,sheet:'g_oi',pt:'p_oi',scale:1.3},units:[]});

/* ---------- 4막 전투 ---------- */
Object.assign(BATTLES,{
 b4_1:{...AGE2d,mul:MB4,name:'부여 국경',map:'m_buyeoborder',story:1,node:[220,900],enemyLv:13,count:2,start:'borderB4',bgm:'buyeo',
  objective:'부여 국경 길목을 막은 국경 도적과 한나라 척후를 물리치세요',win:'allDead',extraGroups:['chb2','ch9'],
  groups:[{at:[640,330],aggro:300,units:['bh_axe','bh_axe','bh_xbow']},{at:[1000,560],aggro:300,units:['h9_lancer','h9_harcher','bh_net']},
          {at:[1300,400],delay:20,units:['bh_jav','bh_xbow','bh_xbow','h9_lancer']},{at:[400,560],delay:36,captain:{cls:'bh_axe',name:'국경 도적 두목',hp:3,atk:1.15,scale:1.2},units:['bh_axe','bh_net','h9_harcher']}],
  barks:[{at:'start',who:'kasha',text:'국경 도적이야. 부여 쪽 목책은 멀쩡한데 길목만 막았군.'},{at:20,who:'hayun',text:'한나라 척후도 섞여 있어! 여기까지 따라붙은 거야.'},{at:40,who:'leon',text:'국경을 넘기 전에 다 떨쳐 낸다!'}],
  pre:[['sys','하랑을 떠나 북으로 보름. 풀 바다 끝에 말 머리를 깎아 세운 나무 문이 보였다. 부여 국경이다.','bg_buyeoborder'],
       ['headmaster','(떠나며) 부여는 흰 옷을 입고 말을 타는 나라다. 금와왕은 어진 이라 들었다. 하지만 왕자들은… 다르다는 말도 있지.','bg_buyeoborder'],
       ['leon','스승님은 하랑을 부탁드려요. 어머니를 뵙고 돌아올게요.','bg_buyeoborder'],
       ['sys','국경 문 앞, 풀숲에서 도적들이 튀어나왔다. 그 뒤에 한나라 척후 기병의 깃발도 보인다.','bg_buyeoborder'],
       ['yeonhwa','길목을 노리는 도적… 그런데 한나라 척후가 왜 여기에?','bg_buyeoborder']],
  post:[['sys','도적을 몰아내자, 국경 문이 삐걱 열리며 흰 옷의 기병이 쏟아져 나왔다.','bg_buyeoborder'],
        ['@sfx','hornbuyeo'],
        ['bucaptain','멈춰라! 국경에서 칼을 뽑은 자들이다! 누구냐!','bg_buyeoborder'],
        ['leon','우리는 도적을—','bg_buyeoborder'],
        ['bucaptain','도적이든 아니든 피 묻은 칼을 든 채 부여 땅을 밟을 수는 없다. 무기를 버려라!','bg_buyeoborder'],
        ['@aff',{kasha:1,hayun:1}]]},
 b4_2:{...AGE2d,mul:MB4,name:'부여 순라군과의 오해',map:'m_buyeoborder',tint:'dusk',story:1,node:[300,760],enemyLv:13,count:2,start:'borderB4',bgm:'buyeo',survive:60,surviveTxt:'금와왕의 전령이 오기까지',
  objective:'죽이지 않고 버티세요 — 60초 동안 순라군을 막아 내면 왕궁 전령이 와요',win:'survive',
  groups:[{at:[640,330],aggro:9999,units:['bu_spear','bu_spear','bu_sword','bu_archer']},{at:[1000,560],aggro:9999,units:['bu_cav','bu_cav','bu_drum']},
          {at:[1300,400],delay:18,units:['bu_sword','bu_sword','bu_archer','bu_shaman']},{at:[400,560],delay:34,units:['bu_cav','bu_spear','bu_spear','bu_heavy']},
          {at:[1000,300],delay:48,units:['bu_heavy','bu_archer','bu_archer']}],
  barks:[{at:'start',who:'leon',text:'죽이지 마! 막기만 해! 이들은 적이 아니야!'},{at:20,who:'bucaptain',text:'말재주 좋은 도적이군! 잡아라!'},{at:40,who:'sera',text:'한 번만 더 말로 해 봐… 아니다, 저쪽은 들을 생각이 없어!'},{at:55,who:'busoldier',text:'(멀리서) 왕궁 전령이다! 모두 멈춰라!'}],
  pre:[['sys','설득은 통하지 않았다. 순라 대장이 창을 겨누고, 기병이 양옆으로 벌려 섰다.','bg_buyeoborder'],
       ['leon','…칼등으로. 아무도 죽이지 마. 여긴 어머니의 나라야.','bg_buyeoborder'],
       ['sys','버티기 — 60초 동안 막아 내면 왕궁의 전령이 도착해요.']],
  post:[['sys','흰 말을 탄 전령이 국경 문을 달려 들어왔다. 손에 든 것은 금빛 말이 그려진 왕의 패.','bg_buyeoborder'],
        ['busoldier','왕명이오! 하랑의 고주원 일행을 해치지 말고 궁으로 모시라 하셨소!','bg_buyeoborder'],
        ['bucaptain','…왕명? 대체 어떻게 왕께서 이자들을—','bg_buyeoborder'],
        ['hayun','(작게) 왕검성 무예대회. 금와왕이 그때 주원 얼굴을 봤잖아. 소문이 먼저 도착한 거야.','bg_buyeoborder'],
        ['leon','…금와왕께서 저를 기억하신다고요.'],
        ['@aff',{sera:1,yeonhwa:1}]]},
 b4_3:{...AGE2d,mul:MB4,name:'금와왕 알현',map:'m_buyeocourt',story:1,node:[740,460],enemyLv:13,count:2,start:'courtB4',bgm:'court',
  objective:'금와왕 앞에서 대소의 근위병과 시험 겨루기 — 모두 쓰러뜨리세요',win:'allDead',
  groups:[{at:[640,420],aggro:9999,captain:{cls:'bu_heavy',name:'근위 대장',hp:3.4,atk:1.15,scale:1.25},units:['bu_sword','bu_sword','bu_spear']},
          {at:[1120,420],aggro:9999,units:['bu_archer','bu_archer','bu_shaman']},{at:[880,500],delay:22,units:['bu_heavy','bu_sword','bu_spear','bu_spear']},
          {at:[880,500],delay:40,units:['bu_cav','bu_cav','bu_drum','bu_archer']}],
  barks:[{at:'start',who:'daeso',text:'왕검성에서 왕을 죽이고 도망친 자라 들었다. 그 솜씨, 여기서 보여 봐라.'},{at:20,who:'geumwa',text:'대소야, 시험이지 처형이 아니다. 근위대는 물러서도 좋다.'},{at:21,who:'daeso',text:'아버님, 저자가 역적이 아니라면 이 정도는 이겨야지요.'},{at:45,who:'leon',text:'…역적이 아니라는 걸, 칼로 보여 드리죠.'}],
  pre:[['sys','부여 왕궁의 큰 집. 흰 천이 드리운 기둥 사이, 흰 털을 깐 자리에 금와왕이 앉아 있다. 그 옆에 활을 든 왕자 대소.','bg_geumwahall'],
       ['geumwa','고주원. 왕검성 들판에서 너를 보았다. 그 눈을 잊지 않았지. …부루왕의 일은 들었다. 네가 한 짓이라 믿지 않는다.','bg_geumwahall'],
       ['leon','전하…','bg_geumwahall'],
       ['daeso','아버님은 사람을 너무 쉽게 믿으십니다. 왕을 죽인 역적을 궁에 들이시다니. 하다못해 시험이라도 하시지요.','bg_geumwahall'],
       ['geumwa','…좋다. 대소의 근위병과 겨뤄 보아라. 다치게는 말고.','bg_geumwahall'],
       ['@sfx','courtgong']],
  post:[['geumwa','(웃으며) 됐다. 저것이 역적의 칼이냐, 대소야.','bg_geumwahall'],
        ['daeso','……','bg_geumwahall'],
        ['geumwa','고주원. 네가 부여에 온 까닭이 따로 있겠지. 말해 보아라.','bg_geumwahall'],
        ['leon','…양아버지의 유언이 있었습니다. "네 어미는 부여에 있다. 이름은 유화." 전하, 혹시—','bg_geumwahall'],
        ['sys','금와왕의 얼굴이 굳었다. 긴 침묵 뒤, 왕이 천천히 일어섰다.','bg_geumwahall'],
        ['geumwa','…스물두 해다. 그이가 강가에 아이를 두고 왔다는 말을 할 때마다 울었던 세월이. 따라오너라. 별궁으로.','bg_geumwahall'],
        ['@aff',{seolhwa:1,danhwa:1}]]},
 b4_4:{...AGE2d,mul:MB4,name:'유화와의 재회',map:'m_buyeogarden',story:1,node:[1000,520],enemyLv:13,count:2,start:'gardenB4',bgm:'yuhwa',extraGroups:['ch7'],
  objective:'별궁 뜰에 숨어든 자객을 모두 물리치고 어머니를 지키세요',win:'allDead',
  groups:[{at:[560,300],aggro:9999,units:['as_blade','as_blade','as_knife','as_smoke']},{at:[1150,320],aggro:9999,units:['as_blow','as_blow','as_knife']},
          {at:[300,650],delay:16,units:['as_chain','as_blade','as_poison','as_knife']},{at:[1300,700],delay:30,captain:{cls:'as_chain',name:'그림자 자객 우두머리',hp:3.2,atk:1.2,scale:1.2},units:['as_blade','as_blade','as_smoke']}],
  barks:[{at:'start',who:'leon',text:'어머니는 정자 안에! 아무도 가까이 못 가게 해!'},{at:18,who:'yeonhwa',text:'대롱 자객이에요. 독침이 날아와요!'},{at:35,who:'sera',text:'누가 보낸 거야… 이 궁 안에서!'}],
  pre:[['sys','별궁의 작은 뜰. 버들가지 아래 연못가 정자에 흰 옷의 여인이 등을 보이고 앉아 있었다.','bg_yuhwameet'],
       ['geumwa','유화. …손님이 왔소.','bg_yuhwameet'],
       ['sys','여인이 천천히 돌아보았다. 주원의 발이 멈췄다. 얼굴을 보는 순간, 설명할 수 없는 것이 가슴에서 올라왔다.','bg_yuhwameet'],
       ['yuhwa','…….','bg_yuhwameet'],
       ['leon','…저는, 하랑의 고주원이라고 합니다. 강가에서… 곰 부족 족장이 저를 주워 키웠습니다.','bg_yuhwameet'],
       ['yuhwa','(떨리는 손으로 주원의 뺨을 감싸며) 웅신산 아래… 버들 바구니… 해 무늬 알껍질…','bg_yuhwameet'],
       ['yuhwa','…주원아. 내 아들아.','bg_yuhwameet'],
       ['sys','주원은 무릎을 꿇었다. 스물두 해 만의 품이었다.','bg_yuhwameet'],
       ['sys','그때 버들가지 사이에서 검은 그림자들이 튀어나왔다. 독침이 정자 기둥에 박혔다.','bg_yuhwameet'],
       ['leon','어머니, 안으로!']],
  post:[['sys','자객들이 쓰러졌다. 우두머리의 품에서 나온 것은 흑요석 조각과 대소 왕자의 활 깃.','bg_yuhwameet'],
        ['kasha','…대소다. 아니면 대소를 끌어들이려는 놈이거나.','bg_yuhwameet'],
        ['yuhwa','(주원의 손을 잡으며) 주원아. 이 궁은 네게 안전하지 않다. 금와왕은 어지시지만, 왕자들은 너를 두려워할 거야. 네 아버지가 누구인지 알면 더욱.','bg_yuhwameet'],
        ['leon','제 아버지가… 누구입니까.','bg_yuhwameet'],
        ['yuhwa','…때가 되면 말해 주마. 지금은 살아남는 것이 먼저다. (버들잎 옥비녀를 쥐여 주며) 이걸 지니거라. 내 어머니의 것이다.','bg_yuhwameet'],
        ['@aff',{sera:1,yeonhwa:1,hayun:1}]]},
 b4_5:{...AGE2d,mul:MB4,name:'마구간에 숨다',map:'m_stable',story:1,node:[1380,560],enemyLv:13,count:2,start:'stableB4',bgm:'buyeo',extraGroups:['chb2'],
  objective:'마구간지기 오이와 함께 말 도둑과 대소의 수하를 물리치세요 (오이가 쓰러지면 져요)',win:'allDead',protectKey:'oi',
  allies:[OI([860,470])],
  groups:[{at:[560,330],aggro:9999,units:['bh_axe','bh_net','bh_net','bh_xbow']},{at:[1200,330],aggro:9999,units:['bu_sword','bu_sword','bu_spear']},
          {at:[400,650],delay:16,units:['bh_jav','bh_axe','bh_xbow','bu_archer']},{at:[1300,700],delay:30,captain:{cls:'bu_heavy',name:'대소의 수하 대장',hp:3.4,atk:1.15,scale:1.25},units:['bu_heavy','bu_sword','bu_shaman']}],
  barks:[{at:'start',who:'oi',text:'하하! 손님이 많구먼! 내 말들 건드리면 도리깨 맛을 보여 주지!'},{at:18,who:'oi',text:'말 도둑 놈들! 백설이 꼬리털 하나라도 뽑으면 죽는다!'},{at:35,who:'danhwa',text:'저 아저씨… 혼자서 넷을 날려 버렸어.'},{at:36,who:'oi',text:'아저씨 아니다, 오이다! 오이!'}],
  pre:[['sys','금와왕의 배려로 일행은 궁 밖 왕실 마구간에 머물게 되었다. 대소의 눈을 피하기 위해서다.','bg_stable'],
       ['@sfx','stabledoor'],
       ['oi','(건초 더미에서 일어나며) 어이쿠, 손님이네. 마구간지기 오이다. 왕께서 말씀하셨지. 곰 부족 손님들, 말똥 냄새는 참으라고.','bg_stable'],
       ['leon','고주원입니다. 신세를—','bg_stable'],
       ['oi','신세는 무슨. 그보다… (코를 킁킁) 밖에 쥐새끼 냄새가 난다. 말 도둑이야. 요즘 들어 부쩍 늘었는데, 이상하게 궁 사람 옷을 입은 놈들이 섞여 있단 말이지.','bg_stable'],
       ['@sfx','horseneigh']],
  post:[['oi','(도리깨를 어깨에 메며) 후우. 역시 궁 사람 옷이야. 대소 왕자 쪽 놈들이 말 도둑하고 한패라니.','bg_stable'],
        ['leon','오이 님, 왜 저희를 도우시는 겁니까. 대소 왕자에게 미움을 살 텐데.','bg_stable'],
        ['oi','…유화 마님이 옛날에 내 목숨을 구해 주셨거든. 열병으로 죽어 가던 마구간 꼬마를 사흘 밤낮 간호하셨지. 그 마님 아들이면 내 아우다.','bg_stable'],
        ['oi','그리고 말이지, 이 마구간엔 백설이라고 부여 제일가는 말이 있어. 언젠가 네게 필요할 날이 올 거다.','bg_stable'],
        ['@aff',{danhwa:1,yul:1}]]},
 b4_6:{...AGE2d,mul:MB4,name:'대소의 냉대',map:'m_buyeocourt',tint:'dusk',story:1,node:[640,560],enemyLv:13,count:2,start:'courtB4',bgm:'court',extraGroups:['ch7'],
  objective:'"훈련"이라는 이름의 습격 — 대소의 친위대를 물리치세요 (대소는 체력 40%에 물러나요)',win:'allDead',
  groups:[{at:[880,330],aggro:9999,captain:{cls:'daeso',name:'부여 왕자 대소',hp:4.5,atk:1.2,sheet:'g_daeso',pt:'p_daeso',scale:1.25},units:['bu_heavy','bu_heavy']},
          {at:[560,420],aggro:9999,units:['bu_sword','bu_sword','bu_spear','bu_shaman']},{at:[1200,420],aggro:9999,units:['bu_archer','bu_archer','bu_cav']},
          {at:[880,620],delay:22,units:['bu_cav','bu_cav','bu_drum','bu_sword']},{at:[400,700],delay:38,units:['bu_heavy','bu_spear','bu_spear','bu_archer']}],
  barks:[{at:'start',who:'daeso',text:'훈련이다. 부여의 군사는 손님에게도 훈련을 청하지. 거절은 무례다.'},{at:20,who:'daeso',text:'죽어도 훈련 중 사고일 뿐. 아버님도 어쩌지 못하신다.'},{at:40,who:'leon',text:'왕자님, 당신의 활은 나를 노리고 있지 않습니다. 겁내는 겁니다.'}],
  pre:[['sys','해 질 녘 궁 뜰. 대소가 친위대를 거느리고 길을 막았다. 활에 화살이 메겨져 있다.','bg_daesohall'],
       ['daeso','곰 부족의 고주원. 아니, 유화 마님의 아들이라지. 궁 안이 온통 그 얘기다.','bg_daesohall'],
       ['daeso','아버님이 너를 아끼시는 것도, 유화 마님이 너를 품으시는 것도… 나는 참을 수 없다. 이 궁의 왕자는 일곱이고, 맏이는 나다.','bg_daesohall'],
       ['leon','저는 왕자 자리에 뜻이 없습니다. 어머니를 뵈러 왔을 뿐.','bg_daesohall'],
       ['daeso','그 말을 믿을 만큼 내가 어리석어 보이느냐. …친위대, 훈련 시작.']],
  post:[['daeso','(물러서며) …오늘은 여기까지다. 하지만 기억해라. 부여에서 네가 숨 쉴 자리는 마구간뿐이다.','bg_daesohall'],
        ['sys','대소가 친위대를 거두고 사라졌다. 쓰러진 병사들 사이에서 세라가 화살 하나를 주웠다.','bg_daesohall'],
        ['sera','주원, 이 화살… 깃이 검어. 자객 우두머리한테서 나온 그 깃이야.','bg_daesohall'],
        ['yeonhwa','대소가 자객을 보낸 걸까요, 아니면 누가 대소의 화살을 흉내 낸 걸까요.','bg_daesohall'],
        ['@aff',{sera:1}]]},
 b4_7:{...AGE2d,mul:MB4,name:'일곱 왕자의 시험',map:'m_buyeocourt',story:1,node:[880,380],enemyLv:14,count:2,start:'courtB4',bgm:'court',
  objective:'일곱 왕자가 차례로 보내는 일곱 무리를 모두 이기세요 (쉬는 틈 없이 이어져요)',win:'allDead',
  groups:[{at:[880,330],aggro:9999,captain:{cls:'bu_sword',name:'둘째 왕자의 검수장',hp:2.8,atk:1.1,scale:1.2},units:['bu_sword','bu_sword','bu_sword']},
          {at:[560,420],delay:14,captain:{cls:'bu_archer',name:'셋째 왕자의 궁수장',hp:2.6,atk:1.15,scale:1.2},units:['bu_archer','bu_archer','bu_archer']},
          {at:[1200,420],delay:28,captain:{cls:'bu_spear',name:'넷째 왕자의 창수장',hp:2.8,atk:1.1,scale:1.2},units:['bu_spear','bu_spear','bu_spear']},
          {at:[880,330],delay:42,captain:{cls:'bu_cav',name:'다섯째 왕자의 기병장',hp:3,atk:1.15,scale:1.2},units:['bu_cav','bu_cav','bu_cav']},
          {at:[560,650],delay:56,captain:{cls:'bu_shaman',name:'여섯째 왕자의 무당',hp:2.6,atk:1.1,scale:1.2},units:['bu_shaman','bu_sword','bu_archer','bu_drum']},
          {at:[1200,650],delay:70,captain:{cls:'bu_heavy',name:'일곱째 왕자의 중장병장',hp:3.2,atk:1.15,scale:1.25},units:['bu_heavy','bu_heavy','bu_spear']},
          {at:[880,330],delay:86,captain:{cls:'bu_heavy',name:'맏왕자 대소의 근위장',hp:3.8,atk:1.25,scale:1.3},units:['bu_heavy','bu_cav','bu_cav','bu_archer','bu_shaman']}],
  barks:[{at:'start',who:'princes',text:'일곱 왕자의 시험이다! 하나라도 못 넘기면 부여를 떠나라!'},{at:28,who:'geumwa',text:'(단 위에서) 셋째까지 넘었구나. 아이들아, 너무 몰아붙이지 마라.'},{at:56,who:'yul',text:'여섯 번째… 숨 쉴 틈이 없어요!'},{at:86,who:'daeso',text:'마지막은 내 근위대다. 여기서 끝내라.'}],
  pre:[['sys','이튿날 아침, 궁 뜰에 일곱 왕자가 늘어섰다. 금와왕은 높은 단 위에 앉아 말이 없다.','bg_geumwahall'],
       ['princes','아버님께서 저자를 아끼신다면, 부여의 법대로 일곱 왕자의 시험을 치르게 하시지요. 왕자가 아닌 자가 궁에 머물려면 치르는 시험입니다.','bg_geumwahall'],
       ['geumwa','…그 법은 백 년 동안 쓰인 적이 없다.','bg_geumwahall'],
       ['daeso','그러니 오늘 쓰지요. 일곱 무리, 쉬는 틈 없이.','bg_geumwahall'],
       ['leon','받겠습니다. 어머니 곁에 머물 수만 있다면.','bg_geumwahall'],
       ['@sfx','courtgong']],
  post:[['sys','일곱 번째 무리가 쓰러졌다. 뜰에 침묵이 내렸다. 금와왕이 천천히 손뼉을 쳤다.','bg_geumwahall'],
        ['geumwa','…백 년 만에 시험을 통과한 자가 나왔다. 고주원은 오늘부터 부여 궁의 손님이 아니라 식구다.','bg_geumwahall'],
        ['princes','……','bg_geumwahall'],
        ['daeso','(이를 갈며) 식구… 좋습니다, 아버님. 식구라면 식구답게 대하지요.','bg_geumwahall'],
        ['oi','(멀리서 큰 소리로) 아우! 잘했다! 오늘 밤은 마구간에서 잔치다!','bg_geumwahall'],
        ['@aff',{yul:1,wolha:1,seolhwa:1}]]},
 b4_8:{...AGE2d,mul:MB4,name:'궁 안의 한나라 사신',map:'m_buyeogarden',tint:'night',story:1,node:[1080,340],enemyLv:14,count:2,start:'gardenB4',bgm:'court',extraGroups:['ch9'],
  objective:'밤의 별궁 — 어머니를 노리는 한나라 사신의 호위병을 모두 물리치세요',win:'allDead',
  groups:[{at:[560,300],aggro:9999,units:['h9_shield','h9_shield','h9_xbow','h9_xbow']},{at:[1150,320],aggro:9999,units:['h9_lancer','h9_lancer','h9_harcher']},
          {at:[300,650],delay:18,units:['h9_guard','h9_xbow','h9_xbow','h9_firearch']},{at:[1300,700],delay:34,captain:{cls:'h9_guard',name:'한나라 사신 호위장',hp:3.4,atk:1.2,scale:1.25},units:['h9_guard','h9_guard','h9_shield']}],
  barks:[{at:'start',who:'hanenvoy',text:'(멀리서) 유화라는 여인을 데려오라. 왕검성의 역적이 그 아들이라면 어미는 인질로 쓸모가 있다!'},{at:20,who:'leon',text:'부여 궁 안에서 한나라 병사가 칼을 뽑다니!'},{at:40,who:'kasha',text:'사신이 아니라 포획대다. 누가 길을 열어 줬어!'}],
  pre:[['sys','그날 밤, 한나라 사신 일행이 궁에 들었다. 금와왕에게 "왕검성의 역적을 넘기라"는 황제의 서신을 가져온 것이다.','bg_daesohall'],
       ['hanenvoy','금와왕이시여. 황제 폐하께서는 부여와의 우호를 바라십니다. 역적 고주원 하나만 넘기시면 됩니다.','bg_daesohall'],
       ['geumwa','부여는 손님을 팔지 않는다. 돌아가서 그리 전하라.','bg_daesohall'],
       ['sys','사신은 물러갔다. 그러나 한밤중, 별궁 쪽에서 비명이 들렸다.','bg_yuhwameet'],
       ['leon','어머니!']],
  post:[['sys','호위장이 쓰러졌다. 유화는 정자 안에서 무사했다. 그러나 별궁 쪽문이 안에서 열려 있었다.','bg_yuhwameet'],
        ['yuhwa','…주원아. 쪽문 열쇠는 왕자들만 가지고 있다.','bg_yuhwameet'],
        ['hayun','대소… 아니, 아직 몰라. 일곱 왕자 중 누구라도 가능해.','bg_yuhwameet'],
        ['kasha','호위장 품에서 이게 나왔다. (비단 조각을 내민다) 왕지 상단의 문양이야. 왕검성에서 봤던 그 문양.','bg_yuhwameet'],
        ['leon','…왕지. 부여까지 손을 뻗었군.','bg_yuhwameet'],
        ['@aff',{kasha:1,hayun:1}]]},
 b4_9:{...AGE2d,mul:MB4,name:'왕지의 그림자',map:'m_stable',tint:'night',story:1,node:[1480,660],enemyLv:14,count:2,start:'stableB4',bgm:'court',extraGroups:['ch8'],
  objective:'마구간에 숨어든 왕지 상단 밀정과 대소의 수하를 모두 잡으세요 — 밀정 대장은 달아나려 해요',win:'allDead',
  allies:[OI([860,470],7,1.1)],
  groups:[{at:[560,330],aggro:9999,captain:{cls:'sp_dagger',name:'왕지 상단 밀정 대장',hp:3.2,atk:1.15,scale:1.2},units:['sp_dagger','sp_xbow','sp_needle']},
          {at:[1200,330],aggro:9999,units:['bu_sword','bu_sword','bu_spear','bu_archer']},{at:[400,650],delay:16,units:['sp_hook','sp_xbow','sp_xbow','sp_needle']},
          {at:[1300,700],delay:30,units:['bu_heavy','bu_heavy','bu_shaman','sp_dagger']}],
  barks:[{at:'start',who:'spy',text:'마구간에 불을 질러라! 말과 함께 태워 버려!'},{at:1,who:'oi',text:'내 말들한테 손대면… 다 죽는다!!'},{at:20,who:'wolha',text:'밀정 대장이 뒤로 빠지려 해! 잡아!'},{at:38,who:'seolhwa',text:'대소의 중장병까지… 둘이 한통속인 게 분명해.'}],
  pre:[['sys','밤의 마구간. 횃불 든 그림자들이 건초 더미로 다가온다. 그 뒤에 궁 사람 옷을 입은 중장병들.','bg_stable'],
       ['spy','(속삭이며) 왕지 어른의 명이다. 유화의 아들을 오늘 밤 끝낸다. 대소 왕자께서 뒷문을 열어 두셨다.','bg_stable'],
       ['@sfx','whipcrack'],
       ['oi','(어둠 속에서) …다 들었다, 쥐새끼들.','bg_stable']],
  post:[['sys','밀정 대장이 쓰러지며 품에서 두루마리가 떨어졌다. 왕지가 대소에게 보낸 밀서다.','bg_stable'],
        ['yeonhwa','"부여의 맏왕자여, 고주원을 없애면 한나라는 그대를 부여의 다음 왕으로 받들 것이다." …왕지의 글씨예요.','bg_stable'],
        ['leon','…대소는 왕지에게 넘어간 거야. 왕지는 부여까지 한나라 손에 넣으려는 거고.','bg_stable'],
        ['oi','아우. 이 밀서를 왕께 보여 드려야 해. 하지만 대소가 먼저 움직일 거다. 그놈한테는 쇠가면이 있어.','bg_stable'],
        ['leon','쇠가면?','bg_stable'],
        ['oi','대소의 친위 무사. 얼굴을 본 사람이 없고, 말을 하는 걸 들은 사람도 없어. 다만 그 칼에 죽은 사람은 많지.','bg_stable'],
        ['@aff',{wolha:1,seolhwa:1,yeonhwa:1}]]},
 b4_10:{...AGE2d,mul:[2.2,2.25],name:'대소의 친위 무사 쇠가면',map:'m_buyeocourt',tint:'night',story:1,node:[900,620],enemyLv:14,bossLv:16,count:2,start:'courtB4',bgm:'soegamyeonbgm',
  objective:'쇠가면을 쓰러뜨리세요 — ① 가면 검무(부채꼴 연속 베기) ② 친위대 소환 + 반격 자세(중장병이 지키는 동안 피해 감소) ③ 가면이 벗겨지며 광폭 돌진',win:'bossDead',
  groups:[{at:[880,330],aggro:600,captain:{cls:'soegamyeon',name:'대소의 친위 무사 쇠가면',hp:5.2,atk:1.2,sheet:'g_soegamyeon',pt:'p_soegamyeon',scale:1.3},units:['bu_heavy','bu_heavy']},
          {at:[560,420],aggro:300,units:['bu_sword','bu_sword','bu_shaman']},{at:[1200,420],aggro:300,units:['bu_archer','bu_archer','bu_cav']},
          {at:[400,750],delay:30,units:['bu_cav','bu_cav','bu_spear']},{at:[1350,750],delay:30,units:['bu_heavy','bu_archer','bu_drum']}],
  barks:[{at:'start',who:'daeso',text:'밀서를 가져왔겠지. 아버님께는 닿지 못한다. 쇠가면.'},{at:'boss66',who:'daeso',text:'친위대! 쇠가면을 지켜라!'},
         {at:'boss33',who:'sys',text:'쇠가면의 가면에 금이 갔다 — 가면 아래에서 낮은 숨소리가 새어 나온다.'},{at:'boss15',who:'leon',text:'…네가 누구든, 이 궁에서 어머니를 노리는 자는 용서 못 한다!'}],
  pre:[['sys','한밤의 궁 뜰. 횃불이 둥글게 켜지고, 대소 곁에 쇠가면이 섰다. 가면 뒤의 눈은 보이지 않는다.','bg_daesohall'],
       ['daeso','밀서는 여기서 재가 된다. 너도 함께. 아버님께는 "역적이 밤에 궁을 어지럽혀 베었다" 하면 그만이지.','bg_daesohall'],
       ['leon','대소 왕자. 왕지는 당신을 왕으로 만들어 주지 않습니다. 부여를 한나라 손에 넘기는 데 당신을 쓰는 것뿐.','bg_daesohall'],
       ['daeso','닥쳐라. …쇠가면. 베어라.','bg_daesohall'],
       ['sys','쇠가면이 말없이 칼을 뽑았다. 칼날이 횃불을 받아 하얗게 울었다.','bg_daesohall'],
       ['@sfx','swordring']],
  post:[['sys','쇠가면이 무릎을 꿇었다. 금이 간 가면이 돌바닥에 떨어졌다. 그 아래 얼굴은— 아무도 모르는 얼굴이었다. 입가에 혀가 잘린 흉터.','bg_daesohall'],
        ['soegamyeon','……(말없이 주원을 올려다본다)','bg_daesohall'],
        ['daeso','(활을 내리며) …쇠가면이 졌다고. 쇠가면이.','bg_daesohall'],
        ['sys','그때 궁 뜰에 횃불이 쏟아져 들어왔다. 금와왕과 오이, 그리고 부여 근위대다. 오이가 밀서를 왕에게 바쳤다.','bg_daesohall'],
        ['geumwa','(밀서를 읽고) …대소. 내 아들아. 네가 한나라 장사치의 글에 부여를 팔았느냐.','bg_daesohall'],
        ['daeso','아버님, 그것은—','bg_daesohall'],
        ['geumwa','물러가라. 오늘 밤 일은 내가 생각해 보겠다. 고주원은 내 손님이다. 손끝 하나 대지 마라.','bg_daesohall'],
        ['sys','대소가 이를 갈며 물러갔다. 쇠가면은 끌려가며 끝까지 주원을 돌아보았다.','bg_daesohall'],
        ['yuhwa','(주원의 손을 잡으며) 주원아. 오늘은 이겼지만, 대소는 멈추지 않을 거다. …이 궁에서 너를 지킬 방법을 찾아야 해.','bg_yuhwameet'],
        ['oi','마님, 방법이 있습지요. 아우를 마구간에 두십시오. 말을 돌보게 하면 왕자들 눈 밖이면서도 궁 안이니까요.','bg_yuhwameet'],
        ['leon','…마구간의 왕자라. 나쁘지 않네요, 오이 형님.','bg_yuhwameet'],
        ['oi','형님! 들었지, 마님! 아우가 형님이랬어!','bg_yuhwameet'],
        ['sys','2장 4막 「금와의 궁」 완료!\n어머니 유화와 재회한 주원은 부여 궁의 마구간에 몸을 숨깁니다. 대소와 왕지의 그림자는 걷히지 않았습니다.\n5막 「마구간의 왕자」는 준비 중이에요. 보조 전투로 계속 장수와 병사를 키울 수 있어요.','bg_yuhwameet']]},
 s_b4_bandits:{...AGE2d,mul:MB4,name:'국경 도적 소탕',map:'m_buyeoborder',side:1,unlock:'b4_2',node:[160,620],enemyLv:13,count:2,start:'borderB4',bgm:'buyeo',extraGroups:['chb2'],
  objective:'국경 풀밭에 숨은 도적 무리를 모두 잡으세요',win:'allDead',
  groups:[{at:[640,330],aggro:300,units:['bh_axe','bh_axe','bh_xbow','bh_net']},{at:[1000,560],aggro:300,units:['bh_jav','bh_xbow','bh_net']},
          {at:[1300,400],delay:20,units:['bh_axe','bh_axe','bh_jav','bh_xbow']}],
  pre:[['sys','순라 대장의 부탁. 국경 풀밭의 도적을 쓸어 달라고 한다.']],post:[['sys','도적을 모두 잡았다. 순라 대장이 머쓱하게 고개를 숙였다.']]},
 s_b4_thieves:{...AGE2d,mul:MB4,name:'마구간 말 도둑',map:'m_stable',tint:'night',side:1,unlock:'b4_5',node:[1500,780],enemyLv:13,count:2,start:'stableB4',bgm:'buyeo',extraGroups:['chb2'],
  objective:'밤마다 드는 말 도둑을 오이와 함께 잡으세요',win:'allDead',
  allies:[OI([860,470],7,1.1)],
  groups:[{at:[560,330],aggro:280,units:['bh_net','bh_net','bh_jav']},{at:[1200,330],aggro:280,units:['bh_axe','bh_xbow','bh_xbow']},
          {at:[400,650],delay:18,units:['bh_jav','bh_axe','bh_net','bh_xbow']}],
  pre:[['sys','오이가 투덜댄다. "또 왔다, 쥐새끼들."']],post:[['sys','말 도둑을 쫓아냈다. 오이가 말린 고기를 한 아름 안겨 준다.']]},
});
const B4_IDS=['b4_1','b4_2','b4_3','b4_4','b4_5','b4_6','b4_7','b4_8','b4_9','b4_10'];
B4_IDS.forEach(id=>{BATTLES[id].story=1});
['s_b4_bandits','s_b4_thieves'].forEach(id=>{BATTLES[id].side=true});
CHAPTERS.push({jang:2,no:4,name:'금와의 궁',map:'map_b4',hub:[560,980],age:'prime',story:B4_IDS.slice(),side:['s_b4_bandits','s_b4_thieves'],extraGroups:['chb2','ch7','ch8','ch9']});
if(typeof ACT_BOSS!=='undefined')ACT_BOSS.add('b4_10');
(function(){if(typeof lvAtIdx!=='function')return;const base=130;
  B4_IDS.forEach((id,s)=>{BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+s))});BATTLES.b4_10.bossLv=BATTLES.b4_10.enemyLv+2;
  ['s_b4_bandits','s_b4_thieves'].forEach(id=>BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+5)-1))})();
/* 3막 끝 안내 */
(function(){const p=BATTLES.b3_10&&BATTLES.b3_10.post;if(p){const l=p[p.length-1];if(l&&/준비 중/.test(l[1]))l[1]=l[1].replace(/4막 「금와의 궁」은 준비 중이에요\.[^\n]*/,'이어서 4막 「금와의 궁」으로 가요.')}})();
const _showMapB4=showMap;showMap=function(...a){const r=_showMapB4(...a);try{const ch=CHAPTERS[typeof withTierView==='function'?withTierView(()=>curChapter()):curChapter()];
  if(ch&&ch.jang===2&&ch.no===4&&typeof music==='function')music('buyeo')}catch(e){}return r};

/* ---------- 아군 오이: 쓰러지면 패배(3막 protectKey 공용) · 6초마다 도리깨 내려찍기 ---------- */
const _newBattleB4=newBattle;newBattle=function(id){_newBattleB4(id);const def=BATTLES[id];if(!W||!def)return;
  if(def.allies)def.allies.forEach(a=>{const c=a.captain;if(!c||!c.key)return;const u=W.units.find(x=>x.npcAlly&&x.bossName===c.name);if(u){u.npcGen=c.key;u.r=24}});
  if(id==='b4_1'||id==='b4_2')setTimeout(()=>sfx('hornbuyeo'),800);
  if(id==='b4_3'||id==='b4_7')setTimeout(()=>sfx('courtgong'),700);
  if(id==='b4_5'||id==='b4_9'||id==='s_b4_thieves')setTimeout(()=>sfx('horseneigh'),900);
  if(id==='b4_10')setTimeout(()=>sfx('swordring'),700)};
const _updateB4=update;update=function(dt){_updateB4(dt);try{if(!W||W.over)return;
  for(const u of W.units){if(u.dead||!u.npcAlly||u.npcGen!=='oi')continue;
    u.flT=(u.flT==null?4:u.flT)-dt;if(u.flT<=0&&W.units.some(e=>!e.dead&&e.team===1&&dist(e,u)<80)){u.flT=6;u.skillAnim=.6;sfx('hit5');
      if(IMG.fx_p)spFx('fx_p',1,u.x,u.y-20,160,.6,{a:.9});for(const e of W.units)if(!e.dead&&e.team===1&&dist(e,u)<90)damage(u,e,atkOf(u)*1.7)}}
  /* 6진도 대소: 체력 40%에 물러남 */
  if(W.bid==='b4_6'){const B=W.units.find(u=>u.bossName==='부여 왕자 대소'&&!u.dead);
    if(B&&B.hp<B.maxhp*.4){B.dead=true;B.deadT=7;B.hp=0;pushText(B.x,B.y-90,'물러났다!','#ffd27a',1);W.fx.push({k:'ring',x:B.x,y:B.y-10,t:0,c:'#e0e0ff',r:60});sfx('poof')}}
  /* 2진도: 순라군은 쓰러져도 '기절' 표시 */
  if(W.bid==='b4_2'){for(const u of W.units)if(u.team===1&&u.dead&&!u._kt){u._kt=1;pushText(u.x,u.y-40,'기절','#cfd8e0',.8)}}
}catch(e){}};

/* ---------- 아이템 ---------- */
(function(){const X=[['x_b4_ringsword','weapon','sword','쇠가면의 고리 칼',{atkPct:14,aspd:12,crit:8,critDmg:14,armorPen:6},'쇠가면이 쓰던 고리 자루 쇠칼. 말이 없는 주인처럼 소리 없이 벤다.',5,[1,0]],
  ['x_b4_ironmask','armor','plate','쇠가면',{hpPct:9,def:7,dmgRed:5,counter:6},'눈구멍 둘만 뚫린 검은 쇠가면. 쓰면 표정이 사라지고 적의 눈길이 쏠린다.',4,[0,0]],
  ['x_b4_furcape','armor','cloth','부여 왕실 흰 털 망토',{hpPct:10,regen:8,dmgRed:3,spd:3},'금빛 말 고리로 여미는 흰 털 망토. 금와왕이 식구에게 내리는 것.',5,[2,0]],
  ['x_b4_horsebrush','acc','bracelet','오이의 말솔과 밧줄',{hpPct:7,def:4,allAtk:2},'마구간지기 오이가 쓰던 말솔과 밧줄 뭉치. 손에 쥐면 든든하다.',4,[3,0]],
  ['r_b4_jadehairpin','acc','norigae','유화의 버들잎 옥비녀',{hpPct:8,regen:10,dmgRed:4,allAtk:3,lifesteal:3},'버들잎 모양 옥비녀. 유화가 어머니에게서 받아 아들에게 준 것.',5,[0,1]],
  ['x_b4_whisk','weapon','fan','백마 꼬리 불자',{atkPct:11,squadAtk:8,rangePct:8,crit:5},'청동 자루에 백마 꼬리털을 묶은 불자. 부여 무당이 바람을 부르는 데 쓴다.',4,[1,1]],
  ['r_b4_horsependant','acc','amulet','금빛 말 머리 목걸이',{spd:6,eva:5,atkPct:6},'흰 끈에 꿴 금빛 말 머리. 부여 사람들은 이걸 걸면 말이 알아본다고 믿는다.',4,[3,1]]];
  for(const [id,slot,type,name,mods,desc,grade,ic] of X){const B=itemBase(slot,type,13);const m={...mods};
    ITEMS[id]={name,slot,type,grade,price:0,mods:{...B.mods,...m},fixed:m,desc,special:true,ilvl:13,icon:['icons_b4',ic[0],ic[1]]}}})();
CONS.herbpouch={name:'약초 주머니',price:200,battle:true,desc:'아군 전체 체력 25% 회복 · 독·화상을 풀어요'};
const _iconOfB4=iconOf;iconOf=function(id){if(id==='herbpouch')return['icons_b4',2,1];return _iconOfB4(id)};
const _useConsB4=useCons;useCons=function(id){if(id!=='herbpouch')return _useConsB4(id);
  if(!W||W.over||(S.cons[id]||0)<=0||W.consCd>0)return false;const C=ctrlGen();if(!alive(C))return false;sfx('heal');
  W.fx.push({k:'ring',x:C.x,y:C.y-10,t:0,c:'#ffffff',r:320});if(IMG.fx_p)spFx('fx_p',5,C.x,C.y-30,200,.8,{a:.8});
  for(const a of W.units)if(!a.dead&&a.team===0){a.hp=Math.min(a.maxhp,a.hp+a.maxhp*.25);a.burnT=0;a.poisonT=0;a.poison=0}
  S.cons[id]--;W.consCd=1.2;saveGame();return true};
const B4_GIFT={b4_4:['r_b4_jadehairpin'],b4_5:['x_b4_horsebrush'],b4_7:['x_b4_furcape'],b4_8:['x_b4_whisk'],b4_10:['x_b4_ironmask']};
const B4_CONS={b4_4:{herbpouch:3},b4_9:{herbpouch:2},s_b4_bandits:{herbpouch:1},s_b4_thieves:{herbpouch:1}};
const _battleRewardsB4=battleRewards;battleRewards=function(win){const id=W&&W.bid,first=id&&!isCleared(id);const rep=_battleRewardsB4(win);
  if(win&&first&&B4_GIFT[id]){B4_GIFT[id].forEach(it=>{grantItem(it);rep.drops.push('★ '+ITEMS[it].name)});saveGame()}
  if(win&&B4_CONS[id]&&(first||BATTLES[id].side)){for(const k in B4_CONS[id]){S.cons[k]=(S.cons[k]||0)+B4_CONS[id][k];rep.drops.push(`${CONS[k].name} ×${B4_CONS[id][k]}`)}saveGame()}return rep};
window.addEventListener('load',()=>{try{if(typeof SIG_ITEM!=='undefined')SIG_ITEM.b4_10='x_b4_ringsword'}catch(e){}});

/* ---------- 보스 단계 ---------- */
Object.assign(BP,{
 b4_10:[{n:'가면 검무',t:'5초마다 부채꼴로 세 번 베어요 — 붉은 부채꼴에서 비키세요',zones:{every:5,n:3,r:70,mul:1.5,col:'#e8e8ff',fx:['fx_p',0]}},
        {n:'친위대 · 반격 자세',t:'18초마다 친위대를 불러요 — 근위 중장병 둘이 지키는 동안 받는 피해 70% 감소. 중장병부터!',summon:{every:18,list:['bu_sword','bu_cav','bu_shaman'],max:4},guard:{cls:'bu_heavy',n:2}},
        {n:'벗겨진 가면 · 광폭',t:'가면이 벗겨졌어요 — 6초마다 일직선 돌진(붉은 선) + 검무가 계속돼요',berserk:1,charge:{every:6,mul:1.8},zones:{every:6,n:2,r:70,mul:1.3,col:'#e8e8ff',fx:['fx_p',0]}}],
});
if(typeof Z_SFX!=='undefined')Z_SFX.b4_10='swordring';
BOSS_UNIQ.soegamyeon={n:'무언의 돌진',d:'소리 없이 일직선으로 달려들어 베어요',g:'🎭'};
const _updateB4b=update;update=function(dt){_updateB4b(dt);try{if(!W||W.over||W.bid!=='b4_10')return;const B=W.boss;if(!B||B.dead)return;
  if(B.bp&&B.bp.ch&&!B.bp.ch._fx){B.bp.ch._fx=1;sfx('maskclang');if(IMG.fx_p)spFx('fx_p',4,B.x,B.y-24,170,.6,{a:.9})}
  if(B.bp&&(B.bp.p||1)===3&&!B._unmask){B._unmask=1;sfx('maskclang');pushText(B.x,B.y-100,'가면이 벗겨졌다!','#ffd27a',1.2)}}catch(e){}};
