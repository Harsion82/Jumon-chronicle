"use strict";
/* =====================================================================
   2장 「무너지는 왕검성」 1막 「승전의 밤」 (b1)
   개선 행렬 → 잔치 → 부루왕 독살 → 누명 → 지하 수로·성벽 탈출 → 추격 기병 → 대동강 나루 → 근위대장 흑풍
   · 2장 첫 막: CHAPTERS에 jang:2, no:1로 추가. 주원은 2장 내내 장년(age:'prime')
   · 1막 끝: 리아가 왕녀 아라였음이 드러나 이름이 '아라'로 바뀜
   ===================================================================== */
(function(){const L={map_b1:'jpg',m_parade:'jpg',m_banquethall:'jpg',m_nightfield:'jpg',m_ferrynight:'jpg',
  bg_parade:'jpg',bg_poisoncup:'jpg',bg_kingdeath:'jpg',bg_ropewall:'jpg',bg_ferryfire:'jpg',
  g_heukpung:'png',t_rguard:'png',fx_m:'jpg',icons_b1:'png',p_heukpung:'jpg',pl_heukpung:'jpg'};
  for(const k in L){const src=`assets/${k}.${L[k]}`;ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=src}})();

/* ---------- 소리 ---------- */
Object.assign(BGM_FILES,{triumph:'bgm_b1v3#3,107.072',betrayal:'bgm_b1v3#110.072,220.343',flightb1:'bgm_b1v3#223.343,343.669',heukpungbgm:'bgm_b1v3#346.669,529.016'});
Object.assign(SFXS,{triumphcheer:['triumphcheer'],cupbreak:['cupbreak'],deathbell:['deathbell'],alarmhorn:['alarmhorn'],ropecreak:['ropecreak'],gallop:['gallop'],oarsplash:['oarsplash'],blackwind:['blackwind']});
if(typeof SFX_GAIN!=='undefined')Object.assign(SFX_GAIN,{triumphcheer:.5,cupbreak:.6,deathbell:.7,alarmhorn:.6,ropecreak:.55,gallop:.55,oarsplash:.55,blackwind:.6});

/* ---------- 병종: 한음에게 넘어간 왕검성 근위대 (t_rguard 8×8) ---------- */
Object.assign(CLS,{
  rg_spear:{name:'근위 창병',hp:250,atk:19,def:6,rng:46,cd:1.05,spd:64,kind:'melee'},
  rg_archer:{name:'근위 궁수',hp:170,atk:18,def:2,rng:200,cd:1.5,spd:70,kind:'ranged',proj:'arrow'},
  rg_sword:{name:'근위 검방패병',hp:300,atk:19,def:9,rng:32,cd:1.0,spd:66,kind:'melee'},
  rg_assassin:{name:'궁궐 자객',hp:180,atk:22,def:2,rng:30,cd:.7,spd:98,kind:'melee'},
  rg_torch:{name:'횃불 추적병',hp:220,atk:18,def:4,rng:34,cd:1.0,spd:84,kind:'melee'},
  rg_shaman:{name:'한음의 흑요석 무당',hp:190,atk:20,def:3,rng:190,cd:1.8,spd:60,kind:'ranged',proj:'orb'},
  rg_heavy:{name:'근위 도끼창병',hp:460,atk:25,def:13,rng:44,cd:1.35,spd:52,kind:'melee'},
  rg_cav:{name:'근위 기병',hp:320,atk:22,def:7,rng:40,cd:1.0,spd:118,kind:'melee'},
  heukpung:{name:'근위대장 흑풍',hp:340,atk:26,def:9,rng:56,cd:.8,spd:92,kind:'melee'},
  buru_t:{name:'부루왕',hp:400,atk:16,def:10,rng:36,cd:1.2,spd:0,kind:'melee'},
});
ROW.rguard={rg_spear:0,rg_archer:1,rg_sword:2,rg_assassin:3,rg_torch:4,rg_shaman:5,rg_heavy:6};
Object.assign(UNIT_R,{rg_heavy:23,rg_cav:22});
Object.assign(CLS_INFO,{
  rg_spear:{role:'근접',desc:'검은 찰갑을 입은 왕검성 근위 창병. 한음의 명을 따라요.'},rg_archer:{role:'원거리',desc:'검은 두건을 쓴 근위 궁수.'},
  rg_sword:{role:'방어',desc:'검과 검은 둥근 방패를 든 근위병.'},rg_assassin:{role:'근접',desc:'얼굴을 가린 궁궐 자객. 아주 빨라요.'},
  rg_torch:{role:'근접',desc:'횃불과 몽둥이를 든 추적병. 맞으면 불이 붙어요.'},rg_shaman:{role:'원거리',desc:'한음이 거둔 흑요석 무당. 저주를 던져요.'},
  rg_heavy:{role:'방어',desc:'무릎까지 오는 검은 찰갑에 도끼창을 든 근위병.'},rg_cav:{role:'근접',desc:'말을 탄 근위 기병. 아주 빨라요.'},
});
const _makeUnitB1=makeUnit;makeUnit=function(o){const u=_makeUnitB1(o);const c=o.cls;
  if(!o.gen&&c){
    if(ROW.rguard[c]!==undefined){u.sheet='t_rguard';u.row=ROW.rguard[c];u.mon=false}
    else if(c==='rg_cav'&&ROW.daol&&ROW.daol.cav!==undefined){u.filt='brightness(.55) saturate(.6) hue-rotate(230deg)'}}
  return u};
/* 횃불 추적병: 맞으면 화상 */
const _damageB1=damage;damage=function(src,t,amt,opt){const r=_damageB1(src,t,amt,opt);
  try{if(src&&src.cls==='rg_torch'&&t&&!t.dead&&!(opt&&opt.dot)&&Math.random()<.35){t.burnT=Math.max(t.burnT||0,3);t.burnDps=Math.max(t.burnDps||0,atkOf(src)*.25);t.burnSrc=src}}catch(e){}return r};

/* ---------- 대화 인물 ---------- */
Object.assign(SPEAK,{heukpung:['근위대장 흑풍','p_heukpung'],rguard:['근위병',null],crowd:['백성',null],herald:['전령',null],ferryman:['뱃사공',null]});
ST_KEYS.add('heukpung');

/* ---------- 시작 위치 (1728×1152) ---------- */
const SPB=(x,y)=>[[x,y],[x+48,y-20],[x-48,y+20],[x+62,y+27],[x-14,y-48],[x+103,y],[x-82,y-27],[x+27,y+62],[x-55,y+68],[x+116,y+48]];
Object.assign(START,{paradeS:SPB(870,1050),hallB1:SPB(870,900),fieldB1:SPB(420,960),ferryB1:SPB(900,1020)});
const MB1=[2.5,2.55];
const KING_ALLY=(at)=>({at,captain:{cls:'buru_t',name:'부루왕',key:'king',hp:60,atk:.4,sheet:'g_king',scale:1.25},units:[]});
const AGE2={age:'prime'};

/* ---------- 1막 전투 ---------- */
Object.assign(BATTLES,{
 b1_1:{...AGE2,mul:MB1,name:'개선 행렬',map:'m_parade',story:1,node:[615,520],enemyLv:9,count:2,start:'paradeS',bgm:'triumph',
  objective:'개선 행렬에 섞여 든 자객과 흑요석 무당을 물리치세요',win:'allDead',
  groups:[{at:[870,620],aggro:260,units:['rg_assassin','rg_assassin','rg_shaman']},{at:[620,760],aggro:240,units:['rg_assassin','rg_torch']},
          {at:[1100,700],aggro:240,units:['rg_assassin','rg_shaman','rg_torch']},{at:[870,380],delay:30,units:['rg_assassin','rg_assassin','rg_shaman','rg_torch']}],
  barks:[{at:'start',who:'sera',text:'꽃잎 사이로 칼날이 보여! 백성들 사이에 숨었어!'},{at:12,who:'yeonhwa',text:'저 검은 옷… 흑요석 냄새가 나요.'},{at:31,who:'kasha',text:'성문 쪽에서 더 온다. 이건 우연이 아니야.'}],
  pre:[['sys','2장 「무너지는 왕검성」\n\n흑철 요새를 무너뜨린 국경 수비대가 왕검성으로 돌아왔다.','bg_parade'],
       ['sys','큰길마다 꽃잎이 날리고, 곰 발바닥 깃발과 삼족오 깃발이 나란히 펄럭인다.','bg_parade'],
       ['crowd','주원 장군이다! 흑철 요새를 무너뜨린 하랑의 곰이다!','bg_parade'],
       ['leon','(…장군이라니. 아버지가 들으시면 웃으시겠다.)','bg_parade'],
       ['kasha','적의 장수였던 나를 이렇게 맞아 주다니. 이 나라 사람들은 이상하군.','bg_parade'],
       ['elia','이상한 게 아니라 고마운 거야. 오늘 하루는 다들 웃어도 돼.','bg_parade'],
       ['yeonhwa','……. 잠깐. 저쪽 사람들, 손뼉을 치지 않아요.','bg_parade'],
       ['sys','개선 행렬 — 군중 속에 숨은 자객과 흑요석 무당이 튀어나와요. 백성들 쪽으로 번지기 전에 막으세요.']],
  post:[['sys','마지막 자객이 쓰러졌다. 품에서 흑요석 조각과, 보라색 매듭 끈이 나왔다.','bg_parade'],
        ['hayun','보라색 매듭… 이거 궁궐 근위대가 쓰는 매듭이잖아.','bg_parade'],
        ['elia','(창백해지며) …근위대는 아바… 아니, 왕의 사람들이야. 그럴 리가 없어.','bg_parade'],
        ['leon','리아? 괜찮아?','bg_parade'],
        ['elia','응. 괜찮아. 오늘 밤 잔치에 가 보면 알겠지.','bg_parade'],
        ['@aff',{elia:1,yeonhwa:1}]]},
 b1_2:{...AGE2,mul:MB1,name:'잔치 준비',map:'m_storehouse',story:1,node:[451,380],enemyLv:9,count:2,start:'storeS',bgm:'triumph',
  objective:'술 항아리를 빼돌리는 일꾼들과 한음 집안 무사들을 물리치세요',win:'allDead',
  groups:[{at:[700,500],aggro:280,units:['rg_sword','rg_sword','rg_archer']},{at:[400,600],aggro:260,units:['rg_assassin','rg_assassin']},
          {at:[1100,560],aggro:260,units:['rg_spear','rg_archer','rg_shaman']},{at:[866,250],delay:35,units:['rg_heavy','rg_sword','rg_archer']}],
  barks:[{at:'start',who:'hayun',text:'항아리 하나만 따로 옮기고 있어. 저거야!'},{at:20,who:'danhwa',text:'방패 든 놈들은 내가 붙잡을게.'}],
  pre:[['sys','잔치 준비로 북적이는 왕궁 창고. 이상하게도 술 항아리 하나에만 무사 넷이 붙어 있다.','bg_banquet'],
       ['seolhwa','왕의 술은 왕궁 술 빚는 집에서 오지. 저건 한음 대감 댁 문양이야.','bg_banquet'],
       ['leon','물어보면 되겠지. 그 항아리, 어디로 가는 거요?','bg_banquet'],
       ['rguard','물러서라! 대감께서 왕께 올리는 선물이다!','bg_banquet']],
  post:[['sys','무사들은 쓰러졌지만, 항아리는 이미 연회장으로 들어간 뒤였다.','bg_banquet'],
        ['seolhwa','깨진 잔 하나에서 쓴 냄새가 나. 이건… 약초가 아니라 독이야.','bg_banquet'],
        ['leon','왕께 알려야 해. 지금 당장.','bg_banquet'],
        ['@aff',{seolhwa:1,hayun:1}]]},
 b1_3:{...AGE2,mul:MB1,name:'독이 든 술잔',map:'m_banquethall',tint:'night',story:1,node:[765,330],enemyLv:9,count:2,start:'hallB1',bgm:'betrayal',
  objective:'잔치에 들이닥친 자객들로부터 부루왕을 지키세요',win:'allDead',
  allies:[KING_ALLY([870,300])],
  groups:[{at:[600,520],aggro:9999,units:['rg_assassin','rg_assassin','rg_assassin']},{at:[1140,520],aggro:9999,units:['rg_assassin','rg_assassin','rg_shaman']},
          {at:[870,700],delay:20,units:['rg_assassin','rg_torch','rg_shaman']},{at:[600,350],delay:40,units:['rg_assassin','rg_assassin','rg_sword']}],
  barks:[{at:'start',who:'king',text:'짐은 괜찮다! 주원, 저들을 막아라!'},{at:15,who:'kasha',text:'자객치고 너무 시끄러워. 이건 눈속임이다!'},{at:35,who:'leon',text:'왕의 잔을 지켜! 아무도 술에 손대지 못하게!'}],
  pre:[['sys','그날 밤, 왕궁 큰 전각. 횃불과 등잔 아래 긴 상마다 음식이 가득하다.','bg_banquet'],
       ['king','국경 수비대장 고주원! 그대가 흑철 요새를 꺾었다지. 오늘은 마음껏 마시게.','bg_banquet'],
       ['hanum','폐하, 소신이 특별히 마련한 술을 올리겠사옵니다.','bg_banquet'],
       ['leon','폐하, 그 술은—!','bg_banquet'],
       ['sys','그 순간 기둥 뒤에서 검은 옷의 자객들이 뛰어나왔다.','bg_banquet'],
       ['sys','호위 — 부루왕 곁을 지키며 자객을 모두 물리치세요.']],
  post:[['sys','자객들이 쓰러지고, 연회장에 겨우 숨소리가 돌아왔다.','bg_poisoncup'],
        ['hanum','폐하, 놀라셨사옵니다. 목을 축이시지요.','bg_poisoncup'],
        ['sys','소란 틈에 다시 채워진 잔. 왕이 잔을 기울였다.','bg_poisoncup'],
        ['king','……컥.','bg_poisoncup'],
        ['sys','청동 잔이 바닥에 떨어져 굴렀다. 검붉은 술이 상 위로 번진다.','bg_poisoncup'],
        ['@aff',{kasha:1}]]},
 b1_4:{...AGE2,mul:MB1,name:'왕의 죽음',map:'m_throne',tint:'night',story:1,node:[360,260],enemyLv:9,count:2,start:'throneS',bgm:'betrayal',
  objective:'쓰러진 부루왕 곁을 지키며 몰려드는 자객을 막으세요',win:'allDead',
  allies:[KING_ALLY([866,330])],
  groups:[{at:[500,520],aggro:9999,units:['rg_assassin','rg_assassin','rg_torch']},{at:[1250,520],aggro:9999,units:['rg_assassin','rg_shaman','rg_shaman']},
          {at:[866,700],delay:18,units:['rg_assassin','rg_assassin','rg_sword']},{at:[500,300],delay:36,units:['rg_assassin','rg_torch','rg_shaman']},{at:[1250,300],delay:50,units:['rg_assassin','rg_assassin']}],
  barks:[{at:'start',who:'yul',text:'어의를! 누가 어의를 불러 와!'},{at:20,who:'seolhwa',text:'해독초가 듣질 않아… 버텨요, 폐하!'},{at:45,who:'sera',text:'끝이 없어! 누가 문을 열어 주고 있어!'}],
  pre:[['sys','왕의 침전. 부루왕을 눕혔지만, 독은 이미 온몸에 퍼졌다.','bg_kingroom'],
       ['seolhwa','숨이 점점 얕아지고 있어. 누군가 시간을 벌어 줘야 해!','bg_kingroom'],
       ['sys','문밖에서 발소리가 몰려온다. 왕의 숨통을 끊으려는 자들이다.']],
  post:[['@sfx','deathbell'],
        ['sys','자객들이 물러간 침전. 부루왕이 주원의 손을 붙잡았다. 다른 이들은 잠시 문밖으로 물러났다.','bg_kingdeath'],
        ['king','…주원. 가까이 오게.','bg_kingdeath'],
        ['leon','폐하, 말씀하지 마십시오. 곧 어의가—','bg_kingdeath'],
        ['king','짐은… 이상하게도 그대를 처음 본 날부터… 오래 알던 아우를 만난 것 같았네.','bg_kingdeath'],
        ['leon','…….','bg_kingdeath'],
        ['king','아라를… 부탁하네. 그리고 이 나라를. 한음을… 믿지 말게.','bg_kingdeath'],
        ['sys','부루왕의 손이 힘없이 떨어졌다. 멀리서 커다란 청동 종이 한 번, 길게 울렸다.','bg_kingdeath'],
        ['sys','(둘은 끝내 알지 못했다. 한 사람은 단군의 핏줄, 한 사람은 해모수의 아들 — 어머니가 다른 형제였다는 것을.)','bg_kingdeath'],
        ['@aff',{elia:2}]]},
 b1_5:{...AGE2,mul:MB1,name:'누명',map:'m_banquethall',tint:'night',story:1,node:[820,420],enemyLv:9,count:2,start:'hallB1',bgm:'flightb1',survive:60,surviveTxt:'뒷문이 열리기까지',
  objective:'"왕을 죽인 역적!" — 근위대에 포위됐어요. 리아가 뒷문을 여는 동안 60초 버티세요',win:'survive',
  groups:[{at:[870,330],aggro:9999,units:['rg_spear','rg_spear','rg_sword','rg_archer']},{at:[600,560],delay:8,units:['rg_sword','rg_spear','rg_archer']},
          {at:[1140,560],delay:16,units:['rg_heavy','rg_spear','rg_archer']},{at:[870,330],delay:26,units:['rg_heavy','rg_sword','rg_sword','rg_shaman']},
          {at:[600,560],delay:38,units:['rg_spear','rg_spear','rg_archer','rg_archer']},{at:[1140,560],delay:48,units:['rg_heavy','rg_heavy','rg_shaman']}],
  barks:[{at:'start',who:'heukpung',text:'역적 고주원을 잡아라! 산 채로 잡든 죽여서 잡든 상관없다!'},{at:20,who:'elia',text:'뒷문 빗장이 녹슬었어… 조금만!'},
         {at:40,who:'kasha',text:'적국의 장수였던 내가 역적의 편이라니. 재미있군!'},{at:55,who:'elia',text:'열렸어! 모두 이쪽으로!'}],
  pre:[['sys','침전 문을 나서자, 연회장 가득 근위대가 창끝을 겨누고 있었다.','bg_kingdeath'],
       ['hanum','저자다! 국경의 오랑캐 놈이 폐하께 독을 탔다! 흑철 요새의 적장까지 끌고 들어와서!','bg_kingdeath'],
       ['leon','한음…! 독은 당신 집안 항아리에서 나왔어!','bg_kingdeath'],
       ['hanum','들었느냐? 죄를 남에게 덮어씌우는 저 혀를! 근위대장, 무엇을 하는가!','bg_kingdeath'],
       ['heukpung','…명을 받들지요, 대감.','bg_kingdeath'],
       ['elia','주원, 싸우면 안 돼. 근위대를 죽이면 정말 역적이 돼. 뒷문으로 가자 — 내가 열게!','bg_kingdeath'],
       ['sys','버티기 — 리아가 뒷문을 여는 동안 60초 버티세요. 근위대가 계속 몰려와요.']],
  post:[['sys','뒷문이 열리고, 일행은 어둠 속 계단으로 뛰어들었다.','bg_kingdeath'],
        ['danhwa','리아, 왕궁 뒷문은 어떻게 알았어?','bg_kingdeath'],
        ['elia','……어릴 때부터 여기서 놀았으니까. 지하 수로로 가자. 거기라면 길을 알아.','bg_kingdeath'],
        ['@aff',{elia:1,danhwa:1}]]},
 b1_6:{...AGE2,mul:MB1,name:'왕궁 탈출',map:'m_sewer',story:1,node:[410,640],enemyLv:9,count:2,start:'sewerS',bgm:'flightb1',
  objective:'지하 수로를 따라 쫓아오는 횃불 추적대를 물리치세요',win:'allDead',
  groups:[{at:[700,640],aggro:280,units:['rg_torch','rg_torch','rg_archer']},{at:[780,290],aggro:280,units:['rg_torch','rg_spear','rg_shaman']},
          {at:[250,680],aggro:260,units:['rg_assassin','rg_assassin','rg_torch']},{at:[1250,680],aggro:260,units:['rg_torch','rg_torch','rg_sword']},
          {at:[780,290],delay:40,units:['rg_heavy','rg_torch','rg_torch','rg_archer']}],
  barks:[{at:'start',who:'hayun',text:'횃불이다! 물 쪽으로 붙어!'},{at:20,who:'yul',text:'불붙으면 물에 뛰어들어요!'}],
  pre:[['sys','8막에 첩자를 쫓던 바로 그 지하 수로. 이번엔 쫓기는 쪽이 우리다.','bg_banquet'],
       ['elia','이 수로는 성 동쪽 벽 아래로 이어져. 거기서 성벽으로 올라갈 수 있어.','bg_banquet'],
       ['sera','저 뒤에 횃불이 줄지어 와. 꽤 많아.','bg_banquet']],
  post:[['sys','추적대의 횃불이 물에 떨어져 꺼졌다. 수로 끝에 성벽으로 오르는 돌계단이 보인다.','bg_banquet'],
        ['wolha','후후, 이 정도면 여우도 지칠 거야. 그런데 공주님, 길을 너무 잘 아시네?','bg_banquet'],
        ['elia','…….','bg_banquet'],['@aff',{wolha:1}]]},
 b1_7:{...AGE2,mul:MB1,name:'리아를 데리고 성벽 넘기',map:'m_wall',tint:'night',story:1,node:[820,780],enemyLv:9,count:2,start:'wallW',bgm:'flightb1',
  objective:'성벽 위 순찰대를 물리치고 밧줄을 내릴 자리를 확보하세요',win:'allDead',
  groups:[{at:[900,420],aggro:300,units:['rg_spear','rg_spear','rg_archer','rg_archer']},{at:[1300,280],aggro:300,units:['rg_heavy','rg_sword','rg_archer']},
          {at:[600,600],delay:25,units:['rg_torch','rg_torch','rg_assassin']},{at:[1300,280],delay:45,units:['rg_heavy','rg_spear','rg_shaman','rg_archer']}],
  barks:[{at:'start',who:'kasha',text:'성벽 위에선 궁수부터. 떨어지면 끝이다.'},{at:25,who:'leon',text:'리아, 내 뒤에 있어!'},{at:45,who:'rguard',text:'저기다! 아라 공주님을 데려가는 역적이다!'}],
  pre:[['sys','달 밝은 밤, 왕검성 동쪽 성벽. 순찰병의 횃불이 줄지어 오간다.','bg_ropewall'],
       ['sera','밧줄은 내가 묶을게. 성벽 위 놈들만 치워 줘.','bg_ropewall'],
       ['sys','성벽 위 순찰대를 물리치고 밧줄 내릴 자리를 확보하세요.']],
  post:[['@sfx','ropecreak'],
        ['sys','밧줄이 성벽 아래로 풀려 내려갔다. 그때, 쓰러진 근위병 하나가 리아를 보고 무릎을 꿇었다.','bg_ropewall'],
        ['rguard','아라… 공주님. 공주님만은… 살아서 나가십시오.','bg_ropewall'],
        ['leon','…공주님?','bg_ropewall'],
        ['elia','(한참 말이 없다가) …맞아. 내 이름은 아라. 부루왕의 딸이야. 리아는 궁 밖에 나올 때 쓰던 이름이었어.','bg_ropewall'],
        ['sera','왕녀님이… 우리랑 같이 진흙탕을 굴렀다고?','bg_ropewall'],
        ['elia','속여서 미안해. 아바마마가… 너희 같은 사람들이 이 나라를 지킨다고, 직접 보고 오라고 하셨어.','bg_ropewall'],
        ['elia','그런데 이제 아바마마는 안 계셔. …주원, 나는 울지 않을 거야. 한음을 잡을 때까지는.','bg_ropewall'],
        ['leon','…그래. 같이 가자, 아라.','bg_ropewall'],
        ['sys','리아의 진짜 이름은 아라 — 고조선의 왕녀였습니다. 이제부터 「아라」로 불러요.','bg_ropewall'],
        ['@aff',{elia:2,sera:1}]]},
 b1_8:{...AGE2,mul:MB1,name:'추격 기병',map:'m_nightfield',tint:'night',story:1,node:[1100,700],enemyLv:9,count:2,start:'fieldB1',bgm:'flightb1',survive:75,surviveTxt:'강가로 빠지기까지',
  objective:'성 밖 들판 — 쫓아오는 근위 기병대를 75초 동안 막아 내세요',win:'survive',
  groups:[{at:[1500,500],aggro:9999,units:['rg_cav','rg_cav','rg_cav']},{at:[900,250],delay:10,units:['rg_cav','rg_cav','rg_archer']},
          {at:[1500,900],delay:22,units:['rg_cav','rg_cav','rg_spear']},{at:[900,250],delay:34,units:['rg_cav','rg_cav','rg_cav','rg_archer']},
          {at:[1500,500],delay:48,units:['rg_heavy','rg_cav','rg_cav','rg_torch']},{at:[1200,250],delay:60,units:['rg_cav','rg_cav','rg_cav','rg_cav']}],
  barks:[{at:'start',who:'hayun',text:'말발굽 소리! 들판 한가운데선 못 버텨, 고인돌 쪽으로!'},{at:30,who:'danhwa',text:'말은 방패로 막는 거야. 내 뒤로!'},{at:60,who:'elia',text:'저기 강이 보여! 조금만 더!'}],
  pre:[['sys','성벽을 내려온 일행 뒤로, 성문이 열리는 소리가 들렸다. 말발굽이 땅을 울린다.','bg_ropewall'],
       ['kasha','기병이다. 들판에서 기병을 등지고 달리면 다 죽는다. 버텨서 떼어 놓는 수밖에.','bg_ropewall'],
       ['@sfx','gallop'],
       ['sys','버티기 — 75초 동안 기병대를 막아 내면 강가로 빠져나가요.']],
  post:[['sys','기병대의 말들이 흩어지고, 어둠 속에서 강물 소리가 들려온다.','bg_ferryfire'],
        ['yul','대동강 나루예요! 배만 있으면 건널 수 있어요.','bg_ferryfire'],['@aff',{danhwa:1,hayun:1}]]},
 b1_9:{...AGE2,mul:MB1,name:'대동강 나루 탈출',map:'m_ferrynight',tint:'night',story:1,node:[1299,380],enemyLv:9,count:2,start:'ferryB1',bgm:'flightb1',
  objective:'나루를 지키던 근위대를 물리치고 배를 확보하세요',win:'allDead',
  groups:[{at:[1000,480],aggro:300,units:['rg_spear','rg_spear','rg_archer']},{at:[500,450],aggro:280,units:['rg_sword','rg_sword','rg_torch']},
          {at:[1400,650],aggro:280,units:['rg_heavy','rg_archer','rg_shaman']},{at:[870,1000],delay:30,units:['rg_cav','rg_cav','rg_torch','rg_torch']}],
  barks:[{at:'start',who:'sera',text:'나루까지 근위대가 먼저 왔어!'},{at:30,who:'kasha',text:'뒤에서 기병이 또 붙었다! 앞을 빨리 뚫어!'}],
  pre:[['sys','대동강 나루. 배 세 척이 묶여 있지만, 나루에는 이미 근위대가 진을 치고 있었다.','bg_ferryfire'],
       ['ferryman','(떨면서) 근위대장님이 배를 다 묶어 두라 하셨소… 나는 아무것도 모르오.','bg_ferryfire'],
       ['leon','배는 우리가 쓰겠소. 당신은 숨어 있어요.','bg_ferryfire']],
  post:[['sys','나루의 근위대가 무너졌다. 그때 강가 어둠 속에서 검은 바람 같은 그림자가 걸어 나왔다.','bg_ferryfire'],
        ['heukpung','여기까지 올 줄 알았다. 그래서 내가 직접 왔지.','bg_ferryfire'],
        ['@aff',{sera:1}]]},
 b1_10:{...AGE2,mul:[1.95,2.0],name:'근위대장 흑풍',map:'m_ferrynight',tint:'night',story:1,node:[1367,250],enemyLv:10,bossLv:12,count:2,start:'ferryB1',bgm:'heukpungbgm',
  objective:'근위대장 흑풍을 쓰러뜨리고 배를 타세요',win:'boss',
  groups:[{at:[1000,450],aggro:600,captain:{cls:'heukpung',name:'근위대장 흑풍',hp:4.6,atk:1.15,sheet:'g_heukpung',pt:'p_heukpung',scale:1.3},units:['rg_heavy','rg_heavy']},
          {at:[500,450],aggro:280,units:['rg_sword','rg_spear','rg_archer']},{at:[1400,650],aggro:280,units:['rg_spear','rg_spear','rg_shaman']},
          {at:[870,1000],delay:40,units:['rg_cav','rg_cav','rg_torch']},{at:[500,450],delay:80,units:['rg_heavy','rg_sword','rg_archer','rg_shaman']}],
  barks:[{at:'start',who:'heukpung',text:'흑풍의 창은 바람보다 빠르다. 따라올 수 있으면 따라와 봐라.'},{at:'boss66',who:'heukpung',text:'근위대, 방패를 세워라!'},
         {at:'boss33',who:'heukpung',text:'배에 불을 놓아라! 한 놈도 강을 건너게 두지 마라!'},{at:'boss15',who:'elia',text:'흑풍! 아바마마께 충성하던 당신이 왜!'}],
  pre:[['heukpung','공주님. 돌아가십시오. 대감께서 공주님만은 살려 두라 하셨습니다.','bg_ferryfire'],
       ['elia','살려 둔다고? 아바마마를 죽인 자가?','bg_ferryfire'],
       ['heukpung','…왕은 죽었습니다. 이제 이 나라는 한나라와 손잡는 자가 다스릴 겁니다. 그게 살아남는 길이오.','bg_ferryfire'],
       ['leon','그게 당신이 말하는 충성이야?','bg_ferryfire'],
       ['heukpung','바람은 주인을 고르지 않는다. 다만 더 센 쪽으로 분다.','bg_ferryfire'],
       ['sys','막 보스 — 흑풍은 체력이 3줄이에요. 1단계는 검은 바람 찌르기, 2단계는 일직선 돌격과 방패진, 3단계엔 배에 불을 놓아 불화살이 쏟아져요(불길 원에서 비키세요).']],
  post:[['sys','검은 창이 강물에 떨어졌다. 흑풍이 한쪽 무릎을 꿇은 채 웃는다.','bg_ferryfire'],
        ['heukpung','…하랑의 곰이라더니. 오늘은 바람이 졌군. 가라. 다음엔 내가 아니라 한나라 대군이 너희를 쫓을 거다.','bg_ferryfire'],
        ['sys','불붙은 배가 강물 위에서 타오른다. 일행은 남은 배 한 척에 올라 어둠 속으로 노를 저었다.','bg_ferryfire'],
        ['@sfx','oarsplash'],
        ['elia','(멀어지는 왕검성 불빛을 보며) 아바마마. 반드시 돌아올게요.','bg_ferryfire'],
        ['leon','…아라. 우리 모두 돌아올 거야. 그날은 한음이 무릎 꿇는 날이야.','bg_ferryfire'],
        ['kasha','어제는 적, 오늘은 역적. 너희를 따라다니면 심심할 틈이 없군.','bg_ferryfire'],
        ['@aff',{elia:1,kasha:1,sera:1}],
        ['sys','2장 1막 「승전의 밤」 완료!\n부루왕이 시해되고, 주원 일행은 역적의 누명을 쓴 채 왕검성을 떠났습니다.\n2막 「쫓기는 길」은 준비 중이에요. 보조 전투로 계속 장수와 병사를 키울 수 있어요.','bg_ferryfire']]},
 /* 보조 전투 */
 s_b1_alley:{...AGE2,mul:MB1,name:'왕검성 뒷골목',map:'m_parade',tint:'night',side:1,unlock:'b1_1',node:[560,700],enemyLv:9,count:2,start:'paradeS',bgm:'flightb1',
  objective:'밤거리에 숨어든 자객 무리를 소탕하세요',win:'allDead',
  groups:[{at:[870,620],aggro:280,units:['rg_assassin','rg_assassin','rg_torch','rg_shaman']},{at:[620,760],aggro:260,units:['rg_assassin','rg_torch','rg_torch']},
          {at:[870,380],delay:30,units:['rg_assassin','rg_assassin','rg_sword','rg_shaman']}],
  pre:[['hayun','개선 행렬 때 놓친 놈들이 뒷골목에 숨어 있대. 한 번 쓸어 두자.']],post:[['hayun','깨끗해졌어. 이 해독초 주머니, 자객들이 가지고 있던 거야.']]},
 s_b1_river:{...AGE2,mul:MB1,name:'강변 패잔 자객',map:'m_nightfield',tint:'night',side:1,unlock:'b1_8',node:[1200,950],enemyLv:9,count:2,start:'fieldB1',bgm:'flightb1',
  objective:'강변 들판에 남은 근위 기병과 자객을 물리치세요',win:'allDead',
  groups:[{at:[1400,600],aggro:300,units:['rg_cav','rg_cav','rg_assassin','rg_archer']},{at:[1000,300],aggro:280,units:['rg_torch','rg_torch','rg_shaman']},
          {at:[1400,900],delay:30,units:['rg_cav','rg_cav','rg_heavy','rg_archer']}],
  pre:[['kasha','쫓아오는 놈들은 떼어 놓을 수 있을 때 떼어 놓는 게 좋다.']],post:[['kasha','이 연막 단지, 쓸 만하겠군. 가져가자.']]},
});
const B1_IDS=['b1_1','b1_2','b1_3','b1_4','b1_5','b1_6','b1_7','b1_8','b1_9','b1_10'];
for(const id of [...B1_IDS,'s_b1_alley','s_b1_river'])BATTLES[id].id=id;

/* ---------- 2장 1막 (장 jang:2, 막 no:1) ---------- */
CHAPTERS.push({jang:2,no:1,name:'승전의 밤',map:'map_b1',hub:[330,240],age:'prime',story:B1_IDS.slice(),side:['s_b1_alley','s_b1_river'],extraGroups:['ch8']});
if(typeof ACT_BOSS!=='undefined')ACT_BOSS.add('b1_10');
(function(){if(typeof lvAtIdx!=='function')return;const base=100;
  B1_IDS.forEach((id,s)=>{BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+s))});BATTLES.b1_10.bossLv=BATTLES.b1_10.enemyLv+2;
  ['s_b1_alley','s_b1_river'].forEach(id=>BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+5)-1))})();
/* 1장 끝 안내 문구 */
(function(){const p=BATTLES.c1_10&&BATTLES.c1_10.post;if(p){const l=p[p.length-1];if(l&&/준비 중/.test(l[1]))l[1]=l[1].replace(/2장 「무너지는 왕검성」은 준비 중이에요\.[^\n]*/,'이제 2장 「무너지는 왕검성」이 열렸어요. 지도에서 막 선택 → 2장으로 넘어가세요.')}})();

/* ---------- 리아 → 아라 (b1_7 뒤) ---------- */
function araName(){try{if(!(typeof isCleared==='function'&&isCleared('b1_7')))return;if(GEN.elia){GEN.elia.name='아라';if(/떠돌이/.test(GEN.elia.title||''))GEN.elia.title='고조선의 왕녀'}if(SPEAK.elia)SPEAK.elia[0]='아라'}catch(e){}}
araName();
const _battleRewardsB1=battleRewards;battleRewards=function(win){const rep=_battleRewardsB1(win);try{araName()}catch(e){}return rep};
const _showMapB1=showMap;showMap=function(...a){araName();const r=_showMapB1(...a);try{const ch=CHAPTERS[typeof withTierView==='function'?withTierView(()=>curChapter()):curChapter()];
  if(ch&&ch.jang===2&&ch.no===1&&typeof music==='function')music('betrayal')}catch(e){}return r};

/* ---------- 1막 유니크·전설 (icons_b1 4×2) ---------- */
(function(){const X=[['x_b1_spear','weapon','spear','흑풍의 검은 창',{atkPct:12,crit:6,critDmg:15,aspd:6,spd:5},'근위대장 흑풍의 검은 창. 검은 말총 술이 바람처럼 흩날린다.',5,[0,0]],
  ['x_b1_armor','armor','plate','흑풍 근위 찰갑',{hpPct:10,def:6,dmgRed:5,eva:3},'검게 옻칠한 가죽 찰갑. 보라색 끈으로 엮었다.',4,[1,0]],
  ['x_b1_helm','armor','plate','근위대장 투구',{hpPct:8,def:5,lowHpRed:6,threatDn:4},'검은 깃털을 단 청동 투구. 왕검성 근위대장의 표식.',4,[2,0]],
  ['r_b1_mirror','acc','amulet','부루왕의 청동 거울',{hpPct:6,dmgRed:4,allAtk:2,healBonus:6},'부루왕이 남긴 청동 거울. 뒷면의 잔무늬가 해처럼 퍼진다.',4,[3,0]],
  ['x_b1_cup','acc','amulet','독이 든 술잔',{atkPct:10,critDmg:12,hpPct:-6},'부루왕을 쓰러뜨린 청동 잔. 아직 쓴 냄새가 난다. 힘을 주지만 몸을 갉아먹는다.',4,[0,1]],
  ['r_b1_hairpin','acc','amulet','왕녀의 비녀',{atkPct:6,crit:6,spd:4,eva:3},'아라가 궁을 떠나며 지닌 금·옥 비녀.',4,[3,1]]];
  for(const [id,slot,type,name,mods,desc,grade,ic] of X){const B=itemBase(slot,type,10);const m={...mods};
    ITEMS[id]={name,slot,type,grade,price:0,mods:{...B.mods,...m},fixed:m,desc,special:true,ilvl:10,icon:['icons_b1',ic[0],ic[1]]}}})();
CONS.antidote2={name:'해독 약초 주머니',price:200,battle:true,desc:'아군 전체의 화상·독·나쁜 효과를 풀고 체력 10% 회복'};
CONS.smokepot={name:'연막 단지',price:240,battle:true,desc:'가까운 적 무리를 연막으로 감쌈 — 적 명중 크게 감소 (6초)'};
const _iconOfB1=iconOf;iconOf=function(id){if(id==='antidote2')return['icons_b1',1,1];if(id==='smokepot')return['icons_b1',2,1];return _iconOfB1(id)};
const _iconHTMLB1=iconHTML;iconHTML=function(id,sz=32){const ic=typeof id==='string'?iconOf(id):id;
  if(ic&&ic[0]==='icons_b1')return`<i class="ico" style="width:${sz}px;height:${sz}px;image-rendering:auto;background-image:url(${ASSET_LIST.icons_b1||'assets/icons_b1.png'});background-position:-${ic[1]*sz}px -${ic[2]*sz}px;background-size:${4*sz}px auto"></i>`;
  return _iconHTMLB1(id,sz)};
const _useConsB1=useCons;useCons=function(id){if(id!=='antidote2'&&id!=='smokepot')return _useConsB1(id);
  if(!W||W.over||(S.cons[id]||0)<=0||W.consCd>0)return false;const C=ctrlGen();if(!alive(C))return false;
  if(id==='antidote2'){sfx('heal');W.fx.push({k:'ring',x:C.x,y:C.y-10,t:0,c:'#9fffb0',r:320});
    for(const a of W.units)if(!a.dead&&a.team===0){a.hp=Math.min(a.maxhp,a.hp+a.maxhp*.10);a.burnT=0;a.buffs=a.buffs.filter(b=>!(b.v<0&&b.k!=='vuln')&&!(b.k==='vuln'&&b.v>0))}}
  else{const E=W.units.filter(e=>!e.dead&&e.team===1).sort((p,q)=>dist(p,C)-dist(q,C))[0];if(!E)return false;sfx('smoke');
    if(IMG.fx_m)spFx('fx_m',3,E.x,E.y-30,220,.8,{a:.7});for(const e of W.units)if(!e.dead&&e.team===1&&dist(e,E)<180){addBuff(e,'acc',-60,6,'smokepot');addBuff(e,'aspd',-20,6,'smokepot')}}
  S.cons[id]--;W.consCd=1;saveGame();if(typeof updateHud==='function')updateHud();return true};
const B1_GIFT={b1_3:['x_b1_cup'],b1_4:['r_b1_mirror'],b1_7:['r_b1_hairpin'],b1_10:['x_b1_armor','x_b1_helm']};
const B1_CONS={b1_2:{antidote2:2},b1_8:{smokepot:2},s_b1_alley:{antidote2:1},s_b1_river:{smokepot:1}};
const _battleRewardsB1g=battleRewards;battleRewards=function(win){const id=W&&W.bid,first=id&&!isCleared(id);const rep=_battleRewardsB1g(win);
  if(win&&first&&B1_GIFT[id]){B1_GIFT[id].forEach(it=>{grantItem(it);rep.drops.push('★ '+ITEMS[it].name)});saveGame()}
  if(win&&B1_CONS[id]&&(first||BATTLES[id].side)){for(const k in B1_CONS[id]){S.cons[k]=(S.cons[k]||0)+B1_CONS[id][k];rep.drops.push(`${CONS[k].name} ×${B1_CONS[id][k]}`)}saveGame()}return rep};
window.addEventListener('load',()=>{try{if(typeof SIG_ITEM!=='undefined')SIG_ITEM.b1_10='x_b1_spear'}catch(e){}});

/* ---------- 보스 단계 패턴 (흑풍) ---------- */
Object.assign(BP,{
 b1_10:[{n:'검은 바람 창술',t:'긴 창으로 멀리서 찔러요'},
        {n:'근위 방패진',t:'7초마다 일직선 돌격(붉은 선) + 도끼창병 둘이 지키는 동안 받는 피해 70% 감소 — 도끼창병부터!',charge:{every:7,mul:1.5},guard:{cls:'rg_heavy',n:2}},
        {n:'불타는 나루',t:'광폭 — 8초마다 불화살이 쏟아져요. 불길 원에서 비키세요',berserk:1,charge:{every:6,mul:1.6},zones:{every:8,n:3,r:72,mul:1.2,col:'#ff7a3a',fx:['fx_m',2]}}],
});
if(typeof Z_SFX!=='undefined')Z_SFX.b1_10='fireroar';
BOSS_UNIQ.heukpung={n:'검은 바람',d:'돌격할 때 검은 바람을 두르고 일직선으로 꿰뚫어요',g:'🌪'};
/* 흑풍 돌격에 검은 바람 효과 */
const _updateB1=update;update=function(dt){_updateB1(dt);try{if(W&&W.bid==='b1_10'&&W.boss&&!W.boss.dead&&W.boss.bp&&W.boss.bp.ch&&!W.boss.bp.ch._fx){W.boss.bp.ch._fx=1;sfx('blackwind');
  if(IMG.fx_m){const c=W.boss.bp.ch;spFx('fx_m',1,W.boss.x+c.dx*120,W.boss.y-30+c.dy*80,260,.9,{rot:Math.atan2(c.dy,c.dx),a:.85})}}}catch(e){}};

/* 대화 중 효과음 줄: ['@sfx','이름'] */
const _nextLineB1=nextLine;nextLine=function(){while(typeof dlgTyping!=='undefined'&&!dlgTyping&&dlgQueue.length&&dlgQueue[0][0]==='@sfx'){const L=dlgQueue.shift();try{sfx(L[1])}catch(e){}}return _nextLineB1()};
