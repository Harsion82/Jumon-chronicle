"use strict";
/* =====================================================================
   2장 5막 「마구간의 왕자」 (b5)
   말 기르기 · 백설 고르기 · 왕실 사냥터(마리) · 사냥대회('주몽') · 대소의 함정 · 협보의 밀고
   · 유화의 당부 · 해련의 도움 · 탈출 준비 · ★대소가 보낸 자객 '검은 활'
   ===================================================================== */
(function(){const L={map_b5:'jpg',m_pasture:'jpg',m_royalhunt:'jpg',m_huntfield:'jpg',
  bg_pasture:'jpg',bg_baekseol:'jpg',bg_huntcontest:'jpg',bg_yuhwafarewell:'jpg',bg_nightescape:'jpg',
  g_geomhwal:'png',g_mari:'png',g_hyeopbo:'png',t_blackbow:'png',fx_q:'jpg',icons_b5:'png'};
  for(const k in L){const src=`assets/${k}.${L[k]}`;ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=src}})();

/* ---------- 소리 ---------- */
Object.assign(BGM_FILES,{pasture:'bgm_b5#3,104',hunt:'bgm_b5#107,208.8',farewell:'bgm_b5#211.9,318.5',blackbowbgm:'bgm_b5#321.5,436.7'});
Object.assign(SFXS,{horsegallop:['horsegallop'],bowdraw:['bowdraw'],crowdcheer:['crowdcheer'],deercall:['deercall'],trapclank:['trapclank'],nightowl:['nightowl'],gatecreak:['gatecreak'],arrowhit:['arrowhit']});
if(typeof SFX_GAIN!=='undefined')Object.assign(SFX_GAIN,{horsegallop:.55,bowdraw:.6,crowdcheer:.55,deercall:.5,trapclank:.6,nightowl:.45,gatecreak:.5,arrowhit:.6});

/* ---------- 병종: 검은 활 자객단(t_blackbow 8×8) · 장수 ---------- */
Object.assign(CLS,{
  bb_archer:{name:'검은 궁수',hp:200,atk:24,def:3,rng:230,cd:1.5,spd:76,kind:'ranged',proj:'arrow'},
  bb_poison:{name:'독화살 궁수',hp:190,atk:20,def:3,rng:220,cd:1.7,spd:72,kind:'ranged',proj:'arrow',burnPct:25},
  bb_knife:{name:'비수 던지기꾼',hp:230,atk:22,def:4,rng:160,cd:1.1,spd:92,kind:'ranged',proj:'bolt'},
  bb_smoke:{name:'연막꾼',hp:210,atk:12,def:4,rng:140,cd:2.4,spd:70,kind:'ranged',proj:'ball'},
  bb_hook:{name:'갈고리 척후',hp:290,atk:23,def:7,rng:60,cd:1.2,spd:84,kind:'melee'},
  bb_sword:{name:'그림자 검객',hp:300,atk:27,def:6,rng:40,cd:.9,spd:96,kind:'melee'},
  bb_heavy:{name:'검은 방패 호위',hp:540,atk:26,def:13,rng:42,cd:1.5,spd:54,kind:'melee'},
  geomhwal:{name:'자객 검은 활',hp:400,atk:36,def:8,rng:260,cd:.9,spd:88,kind:'ranged',proj:'arrow'},
  mari_t:{name:'척후 마리',hp:330,atk:28,def:7,rng:150,cd:.8,spd:104,kind:'ranged',proj:'bolt'},
  hyeopbo_t:{name:'서기 협보',hp:300,atk:26,def:6,rng:220,cd:1.3,spd:76,kind:'ranged',proj:'bolt'},
});
ROW.blackbow={bb_archer:0,bb_poison:1,bb_knife:2,bb_smoke:3,bb_hook:4,bb_sword:5,bb_heavy:6};
Object.assign(UNIT_R,{bb_heavy:24,geomhwal:22,mari_t:22,hyeopbo_t:22});
Object.assign(CLS_INFO,{
  bb_archer:{role:'원거리',desc:'검은 두건을 쓴 자객단 궁수.'},bb_poison:{role:'원거리',desc:'푸른 독을 바른 화살. 맞으면 독이 올라요.'},
  bb_knife:{role:'원거리',desc:'비수를 연달아 던져요. 빠르고 가까워요.'},bb_smoke:{role:'지원',desc:'연막 단지를 던져 제 편을 숨겨요.'},
  bb_hook:{role:'근접',desc:'갈고리 창으로 끌어당기는 척후.'},bb_sword:{role:'근접',desc:'검은 망토의 검객. 빠르고 아파요.'},bb_heavy:{role:'방어',desc:'검은 방패와 철퇴. 궁수를 지켜요.'},
});
const _makeUnitB5=makeUnit;makeUnit=function(o){const u=_makeUnitB5(o);const c=o.cls;
  if(!o.gen&&c&&ROW.blackbow[c]!==undefined){u.sheet='t_blackbow';u.row=ROW.blackbow[c];u.mon=false}return u};

/* ---------- 대화 인물 ---------- */
Object.assign(SPEAK,{judge:['사냥대회 심판',null],crowd:['구경꾼들',null],daesoman:['대소의 수하',null],blackbowman:['검은 활 자객',null]});
if(SPEAK.mari)SPEAK.mari[0]='척후 마리';if(SPEAK.hyeopbo)SPEAK.hyeopbo[0]='서기 협보';if(SPEAK.geomhwal)SPEAK.geomhwal[0]='자객 검은 활';if(SPEAK.haeryeon)SPEAK.haeryeon[0]='해련 공주';

/* ---------- 시작 위치 ---------- */
const SPB5=(x,y)=>[[x,y],[x+48,y-20],[x-48,y+20],[x+62,y+27],[x-14,y-48],[x+103,y],[x-82,y-27],[x+27,y+62],[x-55,y+68],[x+116,y+48]];
Object.assign(START,{pastureB5:SPB5(860,980),huntB5:SPB5(760,900),fieldB5:SPB5(860,760)});
const MB5=[2.95,3.0];const AGE2e={age:'prime'};
const OI5=(at,hp,atk)=>({at,captain:{cls:'oi_t',name:'마구간지기 오이',key:'oi',hp:hp||8,atk:atk||1.2,sheet:'g_oi',pt:'p_oi',scale:1.3},units:[]});
const MARI=(at)=>({at,captain:{cls:'mari_t',name:'척후 마리',key:'mari',hp:7,atk:1.25,sheet:'g_mari',pt:'p_mari',scale:1.15},units:[]});
const HYEOPBO=(at)=>({at,captain:{cls:'hyeopbo_t',name:'서기 협보',key:'hyeopbo',hp:6,atk:1.2,sheet:'g_hyeopbo',pt:'p_hyeopbo',scale:1.15},units:[]});
const HAERYEON=(at)=>({at,captain:{cls:'bu_heavy',name:'해련 공주',key:'haeryeon',hp:7,atk:1.2,pt:'p_haeryeon',scale:1.2},units:['bu_sword','bu_sword']});

/* ---------- 5막 전투 ---------- */
Object.assign(BATTLES,{
 b5_1:{...AGE2e,mul:MB5,name:'말 기르기',map:'m_pasture',story:1,node:[230,900],enemyLv:15,count:2,start:'pastureB5',bgm:'pasture',extraGroups:['chb2'],
  objective:'목장을 노리는 늑대 떼와 사냥매를 모두 쫓으세요',win:'allDead',
  groups:[{at:[560,330],aggro:300,units:['mb2_wolf','mb2_wolf','mb2_wolf','mb2_hawk']},{at:[1150,420],aggro:300,units:['mb2_wolf','mb2_wolf','mb2_hawk','mb2_hawk']},
          {at:[300,650],delay:20,units:['mb2_wolf','mb2_wolf','mb2_bear']},{at:[1300,700],delay:36,captain:{cls:'mb2_wolf',name:'흰 갈기 늑대왕',hp:3.4,atk:1.2,scale:1.35},units:['mb2_wolf','mb2_wolf','mb2_wolf']}],
  barks:[{at:'start',who:'oi',text:'늑대다! 망아지들 먼저 울타리 안으로!'},{at:20,who:'hayun',text:'매도 와요. 망아지 눈을 노려요!'},{at:40,who:'oi',text:'흰 갈기! 저놈이 우두머리다, 아우!'}],
  pre:[['sys','마구간에 몸을 숨긴 지 한 달. 주원은 오이와 함께 매일 새벽 목장에 나가 말을 돌봤다.','bg_pasture'],
       ['oi','말은 말이지, 아우. 사람보다 낫다. 거짓말을 안 해. 네가 겁나면 말도 겁내고, 네가 믿으면 말도 믿지.','bg_pasture'],
       ['leon','형님은 말을 사람처럼 말하네요.','bg_pasture'],
       ['oi','사람을 말처럼 봐야 산다, 이 궁에선. …어? 저거 봐라. 늑대다.','bg_pasture'],
       ['@sfx','horsegallop']],
  post:[['oi','후우. 늑대왕까지 왔다는 건 산에 먹을 게 없다는 거야. 올여름은 사냥이 늘겠군.','bg_pasture'],
        ['sera','주원, 아까 그 망아지… 네 뒤만 졸졸 따라다니던 흰 녀석.','bg_pasture'],
        ['oi','(씩 웃으며) 봤냐? 백설이 새끼다. 그놈이 사람을 따르는 건 처음 봤어.','bg_pasture'],
        ['@aff',{hayun:1,sera:1}]]},
 b5_2:{...AGE2e,mul:MB5,name:'가장 좋은 말 고르기',map:'m_pasture',tint:'dusk',story:1,node:[420,790],enemyLv:15,count:2,start:'pastureB5',bgm:'pasture',
  objective:'백설을 끌고 가려는 대소의 수하를 막으세요 (오이가 쓰러지면 져요)',win:'allDead',protectKey:'oi',
  allies:[OI5([860,500])],
  groups:[{at:[560,330],aggro:9999,units:['bu_cav','bu_cav','bu_sword','bu_spear']},{at:[1150,420],aggro:9999,units:['bu_archer','bu_archer','bu_shaman']},
          {at:[300,650],delay:18,units:['bu_heavy','bu_sword','bu_sword','bu_cav']},{at:[1300,700],delay:34,captain:{cls:'bu_cav',name:'대소의 말 담당',hp:3.4,atk:1.2,scale:1.25},units:['bu_cav','bu_cav','bu_archer']}],
  barks:[{at:'start',who:'daesoman',text:'왕자님 명이다! 백설은 오늘부터 왕자님 말이다!'},{at:1,who:'oi',text:'백설은 임자가 고르는 거다, 사람이 고르는 게 아니라!'},{at:30,who:'yeonhwa',text:'기병이 울타리를 돌아요! 말들 쪽으로!'}],
  pre:[['sys','해 질 녘 목장. 오이가 주원을 데리고 말 떼 한가운데로 들어갔다.','bg_baekseol'],
       ['oi','아우. 네 말을 골라라. 부여에서 말을 고르는 법을 알려 주지. 가장 살찐 놈도, 가장 큰 놈도 아니다.','bg_baekseol'],
       ['oi','혀에 바늘을 꽂아 먹이를 못 먹게 한 뒤 비쩍 마른 놈 — 그래도 눈이 죽지 않은 놈. 그놈이 천리마다.','bg_baekseol'],
       ['sys','주원은 말 떼 뒤편, 혼자 서 있는 흰 말에게 다가갔다. 말이 먼저 코를 내밀었다.','bg_baekseol'],
       ['leon','…백설.','bg_baekseol'],
       ['oi','(놀라며) 백설이 네게 갔다고? 저놈은 내게도 코를 안 내미는데… 아우, 네 말이다.','bg_baekseol'],
       ['sys','그때 울타리 문이 열리며 흰 말 기병들이 들이닥쳤다.','bg_baekseol']],
  post:[['oi','백설은 지켰다. 대소가 말까지 뺏으려 들 줄이야.','bg_baekseol'],
        ['leon','형님. 이 말, 제가 타도 되는 겁니까.','bg_baekseol'],
        ['oi','말이 널 골랐어. 사람이 뭐라 하든 상관없다. …다만, 대소 귀에 들어갔으니 조심해라. 백설을 타는 자는 부여에서 왕의 사위 아니면 왕자뿐이었으니까.','bg_baekseol'],
        ['@aff',{yeonhwa:1,seolhwa:1}]]},
 b5_3:{...AGE2e,mul:MB5,name:'왕실 사냥터',map:'m_royalhunt',story:1,node:[300,300],enemyLv:15,count:2,start:'huntB5',bgm:'hunt',extraGroups:['chb2'],
  objective:'왕실 사냥터의 사냥감을 잡고, 척후 마리와 함께 산곰을 쓰러뜨리세요',win:'allDead',
  allies:[MARI([760,560])],
  groups:[{at:[560,330],aggro:300,units:['mb2_deer','mb2_deer','mb2_deer']},{at:[1050,420],aggro:300,units:['mb2_wolf','mb2_wolf','mb2_hawk']},
          {at:[400,650],delay:16,units:['mb2_deer','mb2_deer','mb2_wolf','mb2_wolf']},{at:[1100,750],delay:30,captain:{cls:'mb2_bear',name:'외눈 산곰',hp:3.6,atk:1.25,scale:1.4},units:['mb2_wolf','mb2_wolf']}],
  barks:[{at:'start',who:'mari',text:'(나무 위에서) 어이, 마구간! 사슴은 왼쪽, 늑대는 오른쪽. 곰은… 내가 먼저 봤으니 내 거야.'},{at:16,who:'mari',text:'비수 셋, 간다!'},{at:30,who:'mari',text:'외눈 곰이다! 저놈 왼쪽 눈이 안 보여. 왼쪽으로 돌아!'}],
  pre:[['sys','금와왕이 사냥터 출입을 허락했다. 깊은 숲, 사슴 발자국이 개울로 이어진다.','bg_pasture'],
       ['@sfx','deercall'],
       ['sys','나무 위에서 휘파람 소리. 흰 머리띠를 한 젊은이가 거꾸로 매달린 채 내려다보고 있었다.','bg_pasture'],
       ['mari','네가 마구간의 그 곰 부족이지? 마리야. 사냥터 척후. 유화 마님이 네 얼굴 좀 보고 오라셨어.','bg_pasture'],
       ['leon','어머니가?','bg_pasture'],
       ['mari','마님한테 목숨 빚이 있거든. 열두 살 때 늑대한테 물린 걸 마님이 꿰매 주셨지. …말은 나중에. 사슴이 간다!']],
  post:[['mari','(곰 가죽을 발로 차며) 외눈 산곰. 사냥터 척후 삼 년 만에 처음 잡았다. 네 덕이야, 마구간.','bg_pasture'],
        ['leon','주원이라고 불러.','bg_pasture'],
        ['mari','주원. 좋아. 사흘 뒤 사냥대회가 열려. 왕자들이 다 나오지. 대소가 올해도 일등이겠지만… 네가 나가면 재밌겠는데?','bg_pasture'],
        ['hayun','사냥대회? 활이라면 주원이 하랑에서—','bg_pasture'],
        ['leon','…나가지. 어머니가 보신다면.','bg_pasture'],
        ['@aff',{hayun:1,wolha:1}]]},
 b5_4:{...AGE2e,mul:MB5,name:'사냥대회',map:'m_huntfield',story:1,node:[1300,240],enemyLv:15,count:2,start:'fieldB5',bgm:'hunt',extraGroups:['chb2'],survive:100,surviveTxt:'대회가 끝나기까지',
  objective:'사냥대회 — 100초 동안 풀어놓은 사냥감을 최대한 많이 잡으세요 (끝나면 점수를 매겨요)',win:'survive',hunt5:1,
  groups:[{at:[560,330],aggro:9999,units:['mb2_deer','mb2_deer','mb2_deer','mb2_hawk']},{at:[1150,420],aggro:9999,units:['mb2_deer','mb2_deer','mb2_wolf','mb2_wolf']},
          {at:[560,330],delay:20,units:['mb2_deer','mb2_deer','mb2_deer','mb2_hawk','mb2_hawk']},{at:[1150,420],delay:40,units:['mb2_wolf','mb2_wolf','mb2_deer','mb2_deer']},
          {at:[860,330],delay:60,units:['mb2_bear','mb2_deer','mb2_deer','mb2_hawk']},{at:[560,330],delay:80,units:['mb2_deer','mb2_deer','mb2_deer','mb2_wolf','mb2_wolf']}],
  barks:[{at:'start',who:'judge',text:'사냥감을 풀어라! 북이 멎을 때까지 가장 많이 잡은 자가 으뜸이다!'},{at:30,who:'crowd',text:'곰 부족이다! 저 활 좀 봐!'},{at:60,who:'daeso',text:'(멀리서) …저 활은 뭐냐. 한 발도 안 빗나가다니.'},{at:90,who:'crowd',text:'주몽! 주몽! 활 잘 쏘는 이!'}],
  pre:[['sys','사냥대회 날. 넓은 벌판에 흰 깃발이 펄럭이고, 심판대 위에 금와왕과 왕자들, 그리고 흰 옷의 유화가 앉았다.','bg_huntcontest'],
       ['@sfx','crowdcheer'],
       ['daeso','마구간 놈이 백설을 타고 나왔군. 아버님, 저것은 왕자의 말입니다.','bg_huntcontest'],
       ['geumwa','말이 저 아이를 골랐다 들었다. 오늘 활로 증명하게 두어라.','bg_huntcontest'],
       ['leon','(활을 쥐며) …어머니가 보고 계셔.','bg_huntcontest'],
       ['@sfx','bowdraw']],
  post:[['sys','북이 멎었다. 심판이 사냥감을 세었다. 주원의 몫이 왕자 일곱의 몫을 합친 것보다 많았다.','bg_huntcontest'],
        ['@sfx','crowdcheer'],
        ['judge','으뜸은… 하랑의 고주원!','bg_huntcontest'],
        ['crowd','주몽! 주몽! 활 잘 쏘는 이, 주몽!','bg_huntcontest'],
        ['sys','부여 말로 활 잘 쏘는 이를 "주몽"이라 부른다. 그날부터 궁 사람들은 주원을 주몽이라 불렀다.','bg_huntcontest'],
        ['yuhwa','(단 위에서 눈물을 닦으며) …주몽. 해모수의 아들답구나.','bg_huntcontest'],
        ['daeso','(이를 갈며) 주몽… 백성이 저놈 이름을 외친다. 저놈을 살려 두면 부여가 저놈 것이 된다.','bg_huntcontest'],
        ['@aff',{sera:1,yeonhwa:1,hayun:1,yul:1}]]},
 b5_5:{...AGE2e,mul:MB5,name:'대소의 함정',map:'m_royalhunt',tint:'night',story:1,node:[540,450],enemyLv:15,count:2,start:'huntB5',bgm:'blackbowbgm',
  objective:'밤 사냥터의 함정 — 숨어 있던 자객단을 모두 잡으세요 (덫 장판을 피하세요)',win:'allDead',trap5:1,
  allies:[MARI([760,560])],
  groups:[{at:[560,330],aggro:9999,units:['bb_archer','bb_archer','bb_poison','bb_knife']},{at:[1050,420],aggro:9999,units:['bb_hook','bb_hook','bb_smoke']},
          {at:[400,650],delay:16,units:['bb_sword','bb_sword','bb_knife','bb_poison']},{at:[1100,750],delay:32,captain:{cls:'bb_heavy',name:'자객단 부두목',hp:3.4,atk:1.2,scale:1.25},units:['bb_heavy','bb_archer','bb_archer']}],
  barks:[{at:'start',who:'blackbowman',text:'주몽이 왔다! 덫 안으로 몰아라!'},{at:1,who:'mari',text:'덫이야! 발밑 붉은 자리 밟지 마!'},{at:30,who:'mari',text:'이놈들 대소 사람이 아니야. 돈 받고 사람 죽이는 놈들이다.'}],
  pre:[['sys','대회 이튿날 밤, 대소가 사람을 보냈다. "사냥터에 큰 범이 나왔다. 주몽이 잡아 오라."','bg_pasture'],
       ['mari','(어둠 속에서 나타나며) 가지 마. 범은 없어. 사냥터 척후가 모르는 범이 어디 있어.','bg_pasture'],
       ['leon','…가야 해. 안 가면 왕명을 어긴 게 되니까.','bg_pasture'],
       ['mari','그럼 같이 가. 덫 놓인 자리는 내가 다 알아.','bg_pasture'],
       ['@sfx','trapclank']],
  post:[['sys','자객단 부두목의 품에서 검은 깃 화살이 나왔다. 그리고 금덩이 한 자루.','bg_pasture'],
        ['mari','검은 활. 부여에서 제일 비싼 자객이야. 대소가 재산을 털었군.','bg_pasture'],
        ['kasha','검은 활이라는 자는 어디 있지? 부두목만 왔어.','bg_pasture'],
        ['mari','…그놈은 사냥감이 지칠 때 온다. 오늘은 간 보기였어.','bg_pasture'],
        ['@aff',{kasha:1}]]},
 b5_6:{...AGE2e,mul:MB5,name:'협보의 밀고',map:'m_buyeocourt',tint:'dusk',story:1,node:[780,560],enemyLv:16,count:2,start:'courtB4',bgm:'court',extraGroups:['chb4'],
  objective:'밀고로 들이닥친 대소의 친위대를 물리치세요',win:'allDead',
  groups:[{at:[640,420],aggro:9999,captain:{cls:'bu_heavy',name:'대소의 친위대장',hp:3.6,atk:1.2,scale:1.25},units:['bu_heavy','bu_sword','bu_sword']},
          {at:[1120,420],aggro:9999,units:['bu_archer','bu_archer','bu_shaman','bu_cav']},{at:[880,620],delay:20,units:['bu_cav','bu_cav','bu_spear','bu_spear']},
          {at:[400,700],delay:36,units:['bu_heavy','bu_sword','bu_archer','bu_drum']}],
  barks:[{at:'start',who:'daeso',text:'서기 협보가 다 고했다! 네놈이 백설을 타고 부여를 떠나려 한다지. 왕의 말을 훔쳐 달아나는 도적이다!'},{at:20,who:'hyeopbo',text:'(구석에서) …왕자님, 소인은 떠나려 한다 했지 훔친다 하진—'},{at:21,who:'daeso',text:'닥쳐라, 서기!'},{at:40,who:'leon',text:'협보! 네 눈으로 봐라. 이게 네가 섬기는 왕자다!'}],
  pre:[['sys','마구간에서 오이와 떠날 채비를 의논하던 밤, 그 말을 들은 이가 있었다. 대소의 서기 협보.','bg_daesohall'],
       ['hyeopbo','(혼잣말) …주몽이 떠나면 왕자님 마음이 편해지실 것이다. 알려 드리면 아무도 피 흘리지 않을 테고.','bg_daesohall'],
       ['sys','협보는 대소에게 고했다. 그러나 대소는 "떠나게 두라"가 아니라 "도적으로 잡아 죽여라"라 명했다.','bg_daesohall'],
       ['hyeopbo','왕자님, 그건— 소인이 고한 뜻은—','bg_daesohall'],
       ['daeso','친위대! 궁 뜰로!']],
  post:[['sys','친위대가 물러갔다. 구석에서 협보가 쇠뇌를 안은 채 하얗게 질려 있었다.','bg_daesohall'],
        ['hyeopbo','…소인이 잘못 생각했습니다. 피 없이 끝내려 했는데… 왕자님은 처음부터 당신을 죽이려 하셨군요.','bg_daesohall'],
        ['leon','그걸 이제 알았나, 서기.','bg_daesohall'],
        ['hyeopbo','(무릎을 꿇으며) 병법을 삼천 권 읽었어도 사람 하나를 못 읽었습니다. …갚게 해 주십시오. 대소 왕자의 친위대 배치, 순찰 시각, 쪽문 열쇠. 다 압니다.','bg_daesohall'],
        ['yeonhwa','(작게) 책사가 하나 더 생겼네요. 말은 많겠지만.','bg_daesohall'],
        ['@aff',{yeonhwa:1,danhwa:1}]]},
 b5_7:{...AGE2e,mul:MB5,name:'유화의 당부',map:'m_buyeogarden',tint:'dusk',story:1,node:[1000,720],enemyLv:16,count:2,start:'gardenB4',bgm:'farewell',extraGroups:['chb4'],survive:90,surviveTxt:'해련의 호위가 오기까지',
  objective:'별궁을 에워싼 대소 사병을 90초 동안 막아 내세요 — 어머니와의 마지막 시간을 지키세요',win:'survive',
  groups:[{at:[560,300],aggro:9999,units:['bu_sword','bu_sword','bu_spear','bu_archer']},{at:[1150,320],aggro:9999,units:['bu_cav','bu_cav','bu_shaman']},
          {at:[300,650],delay:18,units:['bu_heavy','bu_sword','bu_archer','bu_archer']},{at:[1300,700],delay:36,units:['bu_cav','bu_cav','bu_spear','bu_heavy']},
          {at:[560,300],delay:54,units:['bb_archer','bb_archer','bb_sword','bu_shaman']},{at:[1150,320],delay:72,units:['bu_heavy','bu_heavy','bb_knife','bb_knife']}],
  barks:[{at:'start',who:'leon',text:'어머니는 정자에! 아무도 못 지나가게 해!'},{at:30,who:'yuhwa',text:'(정자에서) 주몽아… 싸우지 말고 들어라. 시간이 없다.'},{at:60,who:'sera',text:'해련 공주의 호위가 온대! 조금만 더!'},{at:85,who:'haeryeon',text:'(멀리서) 모두 물러서라! 금와왕의 딸 해련이다!'}],
  pre:[['sys','저녁 별궁. 유화가 흰 보따리와 가죽 장화를 돌 의자에 놓아 두었다. 씨앗 주머니 하나가 리본으로 묶여 있다.','bg_yuhwafarewell'],
       ['yuhwa','주몽아. 이 궁은 이제 네게 칼이다. 대소는 멈추지 않고, 금와왕도 아들을 영영 막지는 못한다.','bg_yuhwafarewell'],
       ['yuhwa','멀리 가거라. 남쪽으로. 졸본이라는 땅에 강이 있고 들이 있다 들었다. 거기서 네 뜻을 이루어라.','bg_yuhwafarewell'],
       ['leon','어머니를 두고는 못 갑니다.','bg_yuhwafarewell'],
       ['yuhwa','(씨앗 주머니를 쥐여 주며) 다섯 가지 곡식 씨앗이다. 네가 뿌릴 땅에서 자라게 하거라. 나는… 여기서 네 소식을 기다리마. 어미는 아들의 날개가 아니라 뿌리란다.','bg_yuhwafarewell'],
       ['sys','그때 별궁 담 너머로 횃불이 늘어섰다. 대소의 사병이다.','bg_yuhwafarewell'],
       ['yuhwa','…가라. 말은 다 했다.']],
  post:[['sys','흰 갑옷의 여인이 근위병을 이끌고 별궁 문으로 들어섰다. 대소의 사병들이 창을 내렸다.','bg_yuhwafarewell'],
        ['haeryeon','오라버니의 사병이 아버님의 별궁에 칼을 들이다니. 모두 물러가라. 내 이름으로 명한다.','bg_yuhwafarewell'],
        ['haeryeon','(주원에게) 주몽. 아버님은 오라버니를 끝까지 벌하지 못하실 거예요. 그러니 오늘 밤 떠나세요. 쪽문은 제가 엽니다.','bg_yuhwafarewell'],
        ['leon','공주님이 왜…','bg_yuhwafarewell'],
        ['haeryeon','유화 마님은 제 어머니나 다름없어요. 그리고… 오라버니가 사람을 죽이는 걸 더는 못 보겠어요.','bg_yuhwafarewell'],
        ['yuhwa','(주원을 안으며) …살아라, 주몽. 그게 어미의 마지막 당부다.','bg_yuhwafarewell'],
        ['@aff',{sera:1,yeonhwa:1,hayun:1,seolhwa:1,danhwa:1}]]},
 b5_8:{...AGE2e,mul:MB5,name:'해련의 도움',map:'m_buyeocourt',tint:'night',story:1,node:[900,870],enemyLv:16,count:2,start:'courtB4',bgm:'court',extraGroups:['chb4'],
  objective:'해련과 협보와 함께 궁 뜰을 가로질러 쪽문까지 뚫으세요 (해련·협보가 쓰러지면 져요)',win:'allDead',protectKey:'haeryeon',
  allies:[HAERYEON([880,560]),HYEOPBO([800,620])],
  groups:[{at:[640,420],aggro:9999,units:['bu_sword','bu_sword','bu_spear','bu_archer']},{at:[1120,420],aggro:9999,units:['bb_archer','bb_archer','bb_knife','bb_smoke']},
          {at:[880,330],delay:18,captain:{cls:'bu_heavy',name:'야간 순찰대장',hp:3.4,atk:1.2,scale:1.25},units:['bu_heavy','bu_cav','bu_cav']},{at:[400,700],delay:34,units:['bb_sword','bb_sword','bb_hook','bb_poison']}],
  barks:[{at:'start',who:'hyeopbo',text:'순찰은 북을 세 번 친 뒤 바뀝니다. 지금이 틈입니다!'},{at:18,who:'haeryeon',text:'순찰대장은 내가 맡겠어요. 아버님의 딸이 길을 막는 걸 보여 주지요.'},{at:34,who:'hyeopbo',text:'검은 활 자객들이 섞여 있습니다! 대소 왕자가 벌써…'}],
  pre:[['sys','한밤의 궁 뜰. 해련이 흰 갑옷 위에 검은 망토를 두르고, 협보가 쪽문 열쇠를 품에 안았다.','bg_nightescape'],
       ['@sfx','nightowl'],
       ['hyeopbo','쪽문은 동쪽 담 끝. 순찰은 셋, 자객단이 어디 숨었는지는… 모릅니다. 그건 책에 없어서.','bg_nightescape'],
       ['haeryeon','가요. 오늘 밤이 지나면 오라버니가 쪽문부터 막을 거예요.']],
  post:[['sys','쪽문이 보였다. 협보가 열쇠를 꽂자 문이 삐걱 열렸다.','bg_nightescape'],
        ['@sfx','gatecreak'],
        ['haeryeon','여기까지예요. 저는 궁에 남아야 해요. 아버님과… 유화 마님 곁에.','bg_nightescape'],
        ['leon','공주님. 이 빚은—','bg_nightescape'],
        ['haeryeon','갚을 날이 와요. 부여가 당신을 필요로 할 날이. 그때 오세요, 주몽.','bg_nightescape'],
        ['hyeopbo','저는… 따라가겠습니다. 밀고한 서기를 대소 왕자가 살려 둘 리 없으니까요. 그리고 병법을 써 볼 곳이 생긴 것 같습니다.','bg_nightescape'],
        ['@aff',{wolha:1,yul:1}]]},
 b5_9:{...AGE2e,mul:MB5,name:'탈출 준비',map:'m_stable',tint:'night',story:1,node:[1450,880],enemyLv:16,count:2,start:'stableB4',bgm:'blackbowbgm',extraGroups:['chb4'],survive:120,surviveTxt:'말에 짐을 다 싣기까지',
  objective:'마구간을 지키며 120초 동안 오이가 말에 짐을 싣는 시간을 벌어 주세요 (오이·마리가 쓰러지면 져요)',win:'survive',protectKey:'oi',
  allies:[OI5([860,470],9,1.1),MARI([760,560])],
  groups:[{at:[560,330],aggro:9999,units:['bb_archer','bb_archer','bb_knife','bb_hook']},{at:[1200,330],aggro:9999,units:['bu_cav','bu_cav','bu_sword','bu_spear']},
          {at:[400,650],delay:20,units:['bb_sword','bb_sword','bb_poison','bb_smoke']},{at:[1300,700],delay:40,units:['bu_heavy','bu_heavy','bu_archer','bb_archer']},
          {at:[560,330],delay:60,captain:{cls:'bb_heavy',name:'자객단 두목',hp:3.6,atk:1.2,scale:1.25},units:['bb_heavy','bb_hook','bb_hook']},{at:[1200,330],delay:80,units:['bu_cav','bu_cav','bu_cav','bb_knife']},
          {at:[400,650],delay:100,units:['bb_sword','bb_sword','bb_archer','bb_archer','bb_poison']}],
  barks:[{at:'start',who:'oi',text:'백설이랑 말 여섯! 짐 싣는 데 시간 좀 걸린다, 아우! 버텨!'},{at:40,who:'mari',text:'자객단이 지붕 위에! 활 조심!'},{at:80,who:'oi',text:'거의 다 됐다! 안장 하나만!'},{at:110,who:'hyeopbo',text:'다 실었습니다! 쪽문으로!'}],
  pre:[['sys','마구간. 오이가 말 여섯 마리에 짐을 싣고, 마리가 지붕 위에서 사방을 살핀다.','bg_stable'],
       ['oi','아우. 나도 간다. 마구간지기가 말 여섯을 내주면 목이 달아나. 그러니 말이랑 같이 가는 수밖에.','bg_stable'],
       ['mari','나도. 사냥터 척후가 범 없는 밤에 주몽을 데리고 나갔다는 건 다 알려졌어. 여기 남으면 대소가 나부터 벨 거야.','bg_stable'],
       ['leon','…형님, 마리. 고맙다는 말은 강을 건너서 하지.','bg_stable'],
       ['@sfx','horseneigh']],
  post:[['sys','짐을 다 실었다. 백설이 앞발로 땅을 긁었다. 그때, 마구간 문 너머 어둠 속에서 활시위 소리가 울렸다.','bg_stable'],
        ['@sfx','bowdraw'],
        ['mari','…왔다. 검은 활이다.','bg_stable'],
        ['@aff',{danhwa:1,yul:1}]]},
 b5_10:{...AGE2e,mul:[2.3,2.35],name:'대소가 보낸 자객 검은 활',map:'m_huntfield',tint:'night',story:1,node:[1520,380],enemyLv:16,bossLv:18,count:2,start:'fieldB5',bgm:'blackbowbgm',
  objective:'검은 활을 쓰러뜨리세요 — ① 독화살 비(붉은 원) ② 그림자 궁수 소환 + 연막 ③ 광폭 — 관통 화살 줄기(붉은 선)가 계속돼요',win:'bossDead',
  groups:[{at:[880,300],aggro:600,captain:{cls:'geomhwal',name:'자객 검은 활',hp:5.0,atk:1.2,sheet:'g_geomhwal',pt:'p_geomhwal',scale:1.3},units:['bb_heavy','bb_heavy']},
          {at:[500,350],aggro:300,units:['bb_archer','bb_archer','bb_poison']},{at:[1250,350],aggro:300,units:['bb_knife','bb_knife','bb_smoke']},
          {at:[400,600],delay:30,units:['bb_sword','bb_sword','bb_hook']},{at:[1350,600],delay:30,units:['bb_hook','bb_archer','bb_poison']}],
  barks:[{at:'start',who:'geomhwal',text:'주몽. 활 잘 쏘는 이라 했나. 어디 활로 활을 이겨 봐라.'},{at:'boss66',who:'geomhwal',text:'연막! 그림자들, 나와라.'},
         {at:'boss33',who:'geomhwal',text:'…좋다. 자객 노릇은 그만두지. 궁수 대 궁수다.'},{at:'boss15',who:'leon',text:'네 활은 사람을 사냥하고, 내 활은 사람을 지킨다. 그 차이다!'}],
  pre:[['sys','사냥대회가 열렸던 벌판. 달빛 아래 흰 깃발이 검게 펄럭이고, 심판대 위에 검은 옷의 궁수가 홀로 서 있다.','bg_huntcontest'],
       ['geomhwal','대소 왕자가 금 천 냥을 걸었다. 주몽의 목에. …하지만 금 때문만은 아니다.','bg_huntcontest'],
       ['geomhwal','부여에서 활로 나를 이긴 자는 없다. 네가 "주몽"이라 불리는 걸 듣고 잠이 안 왔지.','bg_huntcontest'],
       ['leon','나는 이름을 얻으려 쏜 게 아니다. 어머니가 보셨기 때문에 쐈을 뿐.','bg_huntcontest'],
       ['geomhwal','(시위를 당기며) 그럼 오늘은 어머니 없이 쏴 봐라.','bg_huntcontest'],
       ['@sfx','bowdraw']],
  post:[['sys','검은 활이 무릎을 꿇었다. 부러진 활이 발밑에 떨어졌다.','bg_huntcontest'],
        ['geomhwal','…졌다. 활로 졌다. 처음이다.','bg_huntcontest'],
        ['leon','가라. 대소에게 전해라. 주몽은 부여를 떠난다고. 다시 오는 날은 적으로가 아닐 거라고.','bg_huntcontest'],
        ['geomhwal','(일어서며) …적으로 오지 않는다면, 그때는 내가 네 활 옆에 서지. 자객 검은 활은 오늘 죽었다.','bg_huntcontest'],
        ['sys','검은 활이 어둠 속으로 사라졌다. 벌판 끝에서 오이가 말 여섯을 끌고 왔다. 마리와 협보가 그 뒤를 따랐다.','bg_nightescape'],
        ['oi','아우! 백설이 널 기다린다! 남쪽이다!','bg_nightescape'],
        ['hyeopbo','대소 왕자의 추격대는 새벽에 떠납니다. 엄리대수까지 이틀. 강만 건너면 부여 땅이 아닙니다.','bg_nightescape'],
        ['leon','(백설에 오르며) …어머니. 다녀오겠습니다.','bg_nightescape'],
        ['sys','2장 5막 「마구간의 왕자」 완료!\n"주몽"이라는 이름을 얻은 주원은 오이·마리·협보와 함께 밤의 부여를 빠져나갑니다. 다음은 엄리대수.\n6막 「엄리대수」는 준비 중이에요. 보조 전투로 계속 장수와 병사를 키울 수 있어요.','bg_nightescape']]},
 s_b5_wolves:{...AGE2e,mul:MB5,name:'늑대 사냥',map:'m_pasture',side:1,unlock:'b5_1',node:[130,700],enemyLv:15,count:2,start:'pastureB5',bgm:'pasture',extraGroups:['chb2'],
  objective:'목장 둘레의 늑대 떼를 모두 잡으세요',win:'allDead',
  groups:[{at:[560,330],aggro:300,units:['mb2_wolf','mb2_wolf','mb2_wolf','mb2_hawk']},{at:[1150,420],aggro:300,units:['mb2_wolf','mb2_wolf','mb2_bear']},
          {at:[300,650],delay:20,units:['mb2_wolf','mb2_wolf','mb2_wolf','mb2_hawk']}],
  pre:[['sys','오이의 부탁. 목장 둘레의 늑대를 쓸어 달라고 한다.']],post:[['sys','늑대를 모두 잡았다. 오이가 말린 고기를 안겨 준다.']]},
 s_b5_beasts:{...AGE2e,mul:MB5,name:'사냥터 짐승',map:'m_royalhunt',side:1,unlock:'b5_3',node:[150,170],enemyLv:15,count:2,start:'huntB5',bgm:'hunt',extraGroups:['chb2'],
  objective:'왕실 사냥터의 짐승을 사냥하세요',win:'allDead',
  allies:[MARI([760,560])],
  groups:[{at:[560,330],aggro:280,units:['mb2_deer','mb2_deer','mb2_deer']},{at:[1050,420],aggro:280,units:['mb2_wolf','mb2_wolf','mb2_hawk']},
          {at:[1100,750],delay:18,units:['mb2_bear','mb2_wolf','mb2_deer','mb2_deer']}],
  pre:[['sys','마리가 휘파람을 분다. "사냥 가자, 주몽."']],post:[['sys','사냥을 마쳤다. 마리가 가죽을 나눠 준다.']]},
});
const B5_IDS=['b5_1','b5_2','b5_3','b5_4','b5_5','b5_6','b5_7','b5_8','b5_9','b5_10'];
B5_IDS.forEach(id=>{BATTLES[id].story=1});
['s_b5_wolves','s_b5_beasts'].forEach(id=>{BATTLES[id].side=true});
CHAPTERS.push({jang:2,no:5,name:'마구간의 왕자',map:'map_b5',hub:[560,980],age:'prime',story:B5_IDS.slice(),side:['s_b5_wolves','s_b5_beasts'],extraGroups:['chb2','chb4']});
if(typeof ACT_BOSS!=='undefined')ACT_BOSS.add('b5_10');
(function(){if(typeof lvAtIdx!=='function')return;const base=140;
  B5_IDS.forEach((id,s)=>{BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+s))});BATTLES.b5_10.bossLv=BATTLES.b5_10.enemyLv+2;
  ['s_b5_wolves','s_b5_beasts'].forEach(id=>BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+5)-1))})();
(function(){const p=BATTLES.b4_10&&BATTLES.b4_10.post;if(p){const l=p[p.length-1];if(l&&/준비 중/.test(l[1]))l[1]=l[1].replace(/5막 「마구간의 왕자」는 준비 중이에요\.[^\n]*/,'이어서 5막 「마구간의 왕자」로 가요.')}})();
const _showMapB5=showMap;showMap=function(...a){const r=_showMapB5(...a);try{const ch=CHAPTERS[typeof withTierView==='function'?withTierView(()=>curChapter()):curChapter()];
  if(ch&&ch.jang===2&&ch.no===5&&typeof music==='function')music('pasture')}catch(e){}return r};

/* ---------- 아군 마리·협보·해련 · 덫 장판 · 사냥대회 점수 ---------- */
const _newBattleB5=newBattle;newBattle=function(id){_newBattleB5(id);const def=BATTLES[id];if(!W||!def)return;
  if(def.allies)def.allies.forEach(a=>{const c=a.captain;if(!c||!c.key)return;const u=W.units.find(x=>x.npcAlly&&x.bossName===c.name);if(u){u.npcGen=c.key;u.r=22}});
  if(def.trap5){W.traps5=[];for(let i=0;i<10;i++){let x=350+Math.random()*1000,y=300+Math.random()*450;if(walkable(x,y))W.traps5.push({x,y,r:34,armed:true})}}
  if(def.hunt5){W.hunt5=0}
  if(id==='b5_4')setTimeout(()=>sfx('crowdcheer'),800);if(id==='b5_3'||id==='s_b5_beasts')setTimeout(()=>sfx('deercall'),900);
  if(id==='b5_8')setTimeout(()=>sfx('nightowl'),800);if(id==='b5_10')setTimeout(()=>sfx('bowdraw'),700)};
/* 8진도: 해련뿐 아니라 협보도 지켜야 함 */
const _checkEndB5=checkEnd;checkEnd=function(){if(W&&!W.over&&W.bid==='b5_8'){const K=W.units.find(u=>u.npcGen==='hyeopbo');if(K&&K.dead){pushText(K.x,K.y-60,'협보가 쓰러졌다!','#ff6060',1);endBattle(false);return}}
  if(W&&!W.over&&W.bid==='b5_9'){const K=W.units.find(u=>u.npcGen==='mari');if(K&&K.dead){pushText(K.x,K.y-60,'마리가 쓰러졌다!','#ff6060',1);endBattle(false);return}}return _checkEndB5()};
const _updateB5=update;update=function(dt){_updateB5(dt);try{if(!W||W.over)return;
  for(const u of W.units){if(u.dead||!u.npcAlly)continue;
    if(u.npcGen==='mari'){u.knT=(u.knT==null?3:u.knT)-dt;if(u.knT<=0){const ts=W.units.filter(e=>!e.dead&&e.team===1&&dist(e,u)<170).sort((a,b)=>dist(a,u)-dist(b,u)).slice(0,3);
      if(ts.length){u.knT=5;u.skillAnim=.5;sfx('swordhit');if(IMG.fx_q)spFx('fx_q',1,u.x+30,u.y-20,150,.4,{a:.9});ts.forEach(t=>damage(u,t,atkOf(u)*1.4))}}}
    if(u.npcGen==='hyeopbo'){u.sgT=(u.sgT==null?6:u.sgT)-dt;if(u.sgT<=0){u.sgT=12;u.skillAnim=.5;sfx('heal');if(IMG.fx_q)spFx('fx_q',5,u.x,u.y-40,160,.7,{a:.8});
      for(const a of W.units)if(!a.dead&&a.team===0&&dist(a,u)<260)addBuff(a,'atkPct',12,8,'hyeopbo')}}}
  /* 덫 장판 */
  if(W.traps5){for(const t of W.traps5){if(!t.armed)continue;for(const u of W.units){if(u.dead||u.team!==0||dist(u,t)>t.r)continue;t.armed=false;sfx('trapclank');
      W.fx.push({k:'ring',x:t.x,y:t.y,t:0,c:'#ff6a3a',r:t.r+10});damage(null,u,u.maxhp*.18,{dot:true});addBuff(u,'spd',-50,3,'trap');break}}}
  /* 사냥대회 점수 */
  if(W.hunt5!==undefined){let n=0;for(const u of W.units)if(u.team===1&&u.dead)n++;if(n!==W.hunt5){W.hunt5=n}}
}catch(e){}};
const _drawSelB5=drawSel;drawSel=function(){if(_drawSelB5)_drawSelB5();try{if(!W||!W.traps5||IMG.zones_b)return;ctx.save();for(const t of W.traps5){if(!t.armed)continue;ctx.beginPath();ctx.ellipse(t.x,t.y,t.r,t.r*.6,0,0,7);ctx.fillStyle='rgba(255,80,40,.18)';ctx.fill();ctx.setLineDash([4,4]);ctx.strokeStyle='rgba(255,120,60,.7)';ctx.lineWidth=2;ctx.stroke();ctx.setLineDash([])}ctx.restore()}catch(e){}};
/* 사냥대회 결과 표시 */
const _endBattleB5=endBattle;endBattle=function(win){if(W&&W.bid==='b5_4'&&W.hunt5!==undefined&&win){const n=W.hunt5;setTimeout(()=>toast(`사냥감 ${n}마리! ${n>=20?'으뜸 — 주몽!':n>=12?'잘 쐈어요':'다음엔 더 많이'}`),300)}return _endBattleB5(win)};

/* ---------- 아이템 ---------- */
(function(){const X=[['x_b5_blackbow','weapon','bow','검은 활',{atkPct:15,rangePct:12,crit:9,critDmg:16,armorPen:6},'자객 검은 활의 검은 각궁. 소리 없이 멀리 간다.',5,[0,0]],
  ['x_b5_poisonarrow','acc','ring','독깃 화살촉 가락지',{atkPct:7,crit:6,execute:5},'검은 깃 화살촉을 갈아 만든 가락지. 푸른 독 기운이 남아 있다.',4,[1,0]],
  ['x_b5_saddle','acc','bracelet','백설의 흰 안장',{spd:8,eva:5,hpPct:6,dmgRed:3},'백설에게 얹었던 흰 가죽 안장. 금빛 말 머리 장식이 붙어 있다.',5,[2,0]],
  ['x_b5_daggers','weapon','dagger','마리의 쌍비수',{atkPct:12,aspd:12,crit:8,spd:5},'척후 마리가 던지던 쌍비수와 가죽 띠. 던지면 돌아오지 않지만 늘 하나 더 있다.',4,[3,0]],
  ['x_b5_crossbow','weapon','bow','협보의 쇠뇌',{atkPct:11,rangePct:10,squadAtk:8,acc:6},'서기 협보의 청동 방아쇠 쇠뇌. 책에서 본 대로 만들었는데 잘 맞는다.',4,[0,1]],
  ['r_b5_goldarrow','acc','amulet','사냥대회 금 화살촉',{atkPct:9,crit:7,critDmg:12,expBonus:5},'사냥대회 으뜸에게 주는 금 화살촉 목걸이. "주몽"이라는 이름의 증표.',5,[1,1]],
  ['x_b5_ridingcloak','armor','cloth','흰 털 두건 망토',{hpPct:9,eva:6,spd:4,regen:6},'해련이 건넨 흰 털 두건 망토. 밤길에 얼굴을 가린다.',4,[3,1]]];
  for(const [id,slot,type,name,mods,desc,grade,ic] of X){const B=itemBase(slot,type,15);const m={...mods};
    ITEMS[id]={name,slot,type,grade,price:0,mods:{...B.mods,...m},fixed:m,desc,special:true,ilvl:15,icon:['icons_b5',ic[0],ic[1]]}}})();
CONS.seedbag={name:'유화의 씨앗 주머니',price:0,battle:true,desc:'아군 전체 체력 30% 회복 · 10초 동안 받는 피해 20% 감소 (어머니의 당부)'};
const _iconOfB5=iconOf;iconOf=function(id){if(id==='seedbag')return['icons_b5',2,1];return _iconOfB5(id)};
const _useConsB5=useCons;useCons=function(id){if(id!=='seedbag')return _useConsB5(id);
  if(!W||W.over||(S.cons[id]||0)<=0||W.consCd>0)return false;const C=ctrlGen();if(!alive(C))return false;sfx('heal');
  W.fx.push({k:'ring',x:C.x,y:C.y-10,t:0,c:'#fff3c0',r:340});if(IMG.fx_p)spFx('fx_p',5,C.x,C.y-30,220,.9,{a:.8});
  for(const a of W.units)if(!a.dead&&a.team===0){a.hp=Math.min(a.maxhp,a.hp+a.maxhp*.3);addBuff(a,'dmgRed',20,10,'seed')}
  S.cons[id]--;W.consCd=1.5;saveGame();return true};
const B5_GIFT={b5_2:['x_b5_saddle'],b5_4:['r_b5_goldarrow'],b5_6:['x_b5_crossbow'],b5_8:['x_b5_ridingcloak'],b5_9:['x_b5_daggers'],b5_10:['x_b5_poisonarrow']};
const B5_CONS={b5_7:{seedbag:3},b5_9:{seedbag:1},s_b5_wolves:{herbpouch:1},s_b5_beasts:{herbpouch:1}};
const _battleRewardsB5=battleRewards;battleRewards=function(win){const id=W&&W.bid,first=id&&!isCleared(id);const rep=_battleRewardsB5(win);
  if(win&&first&&B5_GIFT[id]){B5_GIFT[id].forEach(it=>{grantItem(it);rep.drops.push('★ '+ITEMS[it].name)});saveGame()}
  if(win&&B5_CONS[id]&&(first||BATTLES[id].side)){for(const k in B5_CONS[id]){S.cons[k]=(S.cons[k]||0)+B5_CONS[id][k];rep.drops.push(`${CONS[k].name} ×${B5_CONS[id][k]}`)}saveGame()}return rep};
window.addEventListener('load',()=>{try{if(typeof SIG_ITEM!=='undefined')SIG_ITEM.b5_10='x_b5_blackbow'}catch(e){}});
/* 사냥대회 뒤 칭호 '주몽' */
(function(){function title(){try{if(typeof isCleared==='function'&&isCleared('b5_4')&&GEN.leon&&!/주몽/.test(GEN.leon.title||''))GEN.leon.title='주몽 · 하랑의 족장'}catch(e){}}
  window.addEventListener('load',title);const _br=battleRewards;battleRewards=function(win){const r=_br(win);title();return r}})();

/* ---------- 보스 단계 ---------- */
Object.assign(BP,{
 b5_10:[{n:'독화살 비',t:'5초마다 독화살이 쏟아져요 — 붉은 원에서 비키세요 (맞으면 독)',zones:{every:5,n:3,r:80,mul:1.3,col:'#8cff6a',fx:['fx_q',0],poison:1}},
        {n:'그림자 궁수 · 연막',t:'16초마다 그림자 궁수를 불러요 — 연막 속 검은 활은 받는 피해 60% 감소. 연막꾼부터!',summon:{every:16,list:['bb_archer','bb_knife','bb_poison'],max:4},guard:{cls:'bb_smoke',n:2}},
        {n:'광폭 · 관통 사격',t:'광폭 — 6초마다 일직선 관통 화살(붉은 선) + 독화살 비가 계속돼요',berserk:1,charge:{every:6,mul:1.7},zones:{every:7,n:2,r:80,mul:1.2,col:'#8cff6a',fx:['fx_q',0]}}],
});
if(typeof Z_SFX!=='undefined')Z_SFX.b5_10='arrowhit';
BOSS_UNIQ.geomhwal={n:'관통 사격',d:'일직선으로 꿰뚫는 검은 화살',g:'🏹'};
const _updateB5b=update;update=function(dt){_updateB5b(dt);try{if(!W||W.over||W.bid!=='b5_10')return;const B=W.boss;if(!B||B.dead)return;
  if(B.bp&&B.bp.ch&&!B.bp.ch._fx){B.bp.ch._fx=1;sfx('arrowhit');if(IMG.fx_q)spFx('fx_q',3,B.x,B.y-24,200,.5,{a:.9})}
  /* 독 장판: 안에 있는 아군에 독 */
  for(const z of W.zones||[]){if(z.team!==1||!z.poison)continue;for(const u of W.units)if(!u.dead&&u.team===0&&dist(u,z)<z.r&&z.t>(z.delay||1.2)){u.burnT=Math.max(u.burnT||0,3);u.burnDps=Math.max(u.burnDps||0,atkOf(B)*.12);u.burnSrc=B}}
}catch(e){}};
