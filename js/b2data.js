"use strict";
/* =====================================================================
   2장 2막 「쫓기는 길」 (b2)
   수배된 몸으로 북쪽 산길 — 현상금 사냥꾼 · 배신한 마을 · 카샤를 향한 의심 · 밀정의 함정 · 무너진 산성
   · 굶주림과 사냥 · 하랑의 연기 · 현상금 사냥꾼 두목 쇠사슬 범
   ===================================================================== */
(function(){const L={map_b2:'jpg',m_hideout:'jpg',m_betrayvil:'jpg',m_ruinfort:'jpg',m_ridge:'jpg',m_chainden:'jpg',
  bg_hideout:'jpg',bg_betrayvil:'jpg',bg_ruinfort:'jpg',bg_haransmoke:'jpg',bg_chainden:'jpg',
  g_soesasul:'png',t_bounty:'png',t_mon_b2:'png',fx_n:'jpg',icons_b2:'png',p_soesasul:'jpg',pl_soesasul:'jpg'};
  for(const k in L){const src=`assets/${k}.${L[k]}`;ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=src}})();

/* ---------- 소리 ---------- */
Object.assign(BGM_FILES,{fugitive:'bgm_b2#3,109.6',bounty:'bgm_b2#112.7,219.3',hunger:'bgm_b2#222.3,323.4',chaintiger:'bgm_b2#326.4,427.4'});
Object.assign(SFXS,{chainrattle:['chainrattle'],chainwhip:['chainwhip'],houndhowl:['houndhowl'],trapsnap:['trapsnap'],bountywhistle:['bountywhistle'],deerbolt:['deerbolt'],tigerchain:['tigerchain'],netthrow:['netthrow']});
if(typeof SFX_GAIN!=='undefined')Object.assign(SFX_GAIN,{chainrattle:.55,chainwhip:.6,houndhowl:.55,trapsnap:.6,bountywhistle:.5,deerbolt:.5,tigerchain:.7,netthrow:.55});

/* ---------- 병종: 현상금 사냥꾼(t_bounty 8×8) · 봄 산짐승(t_mon_b2 9×6) ---------- */
Object.assign(CLS,{
  bh_chain:{name:'사슬낫 사냥꾼',hp:240,atk:20,def:5,rng:48,cd:1.0,spd:80,kind:'melee'},
  bh_net:{name:'그물꾼',hp:220,atk:15,def:4,rng:120,cd:2.2,spd:72,kind:'ranged',proj:'ball'},
  bh_hound:{name:'사냥개 조련사',hp:230,atk:18,def:4,rng:40,cd:1.0,spd:84,kind:'melee'},
  bh_jav:{name:'투창꾼',hp:190,atk:22,def:3,rng:170,cd:1.7,spd:74,kind:'ranged',proj:'arrow'},
  bh_xbow:{name:'쇠뇌 저격수',hp:170,atk:24,def:2,rng:240,cd:2.2,spd:62,kind:'ranged',proj:'arrow'},
  bh_trap:{name:'덫 사냥꾼',hp:260,atk:17,def:6,rng:34,cd:1.3,spd:64,kind:'melee'},
  bh_axe:{name:'큰도끼 사냥꾼',hp:460,atk:26,def:11,rng:42,cd:1.4,spd:56,kind:'melee'},
  mb2_hound:{name:'추적견',hp:150,atk:15,def:2,rng:26,cd:.7,spd:112,kind:'melee'},
  mb2_hawk:{name:'사냥매',hp:120,atk:14,def:1,rng:28,cd:.8,spd:120,kind:'melee'},
  mb2_deer:{name:'큰 뿔사슴',hp:260,atk:6,def:4,rng:30,cd:2,spd:96,kind:'melee'},
  mb2_wolf:{name:'굶주린 늑대',hp:200,atk:18,def:3,rng:28,cd:.8,spd:100,kind:'melee'},
  mb2_bear:{name:'산곰',hp:600,atk:28,def:10,rng:36,cd:1.4,spd:62,kind:'melee'},
  mb2_tiger:{name:'사슬 묶인 범',hp:700,atk:30,def:9,rng:40,cd:1.0,spd:104,kind:'melee'},
  soesasul:{name:'현상금 사냥꾼 두목 쇠사슬 범',hp:380,atk:27,def:9,rng:60,cd:.9,spd:84,kind:'melee'},
});
ROW.bounty={bh_chain:0,bh_net:1,bh_hound:2,bh_jav:3,bh_xbow:4,bh_trap:5,bh_axe:6};
ROW.monb2={mb2_hound:0,mb2_hawk:1,mb2_deer:2,mb2_wolf:3,mb2_bear:4,mb2_tiger:5};
Object.assign(UNIT_R,{bh_axe:23,mb2_bear:26,mb2_tiger:26,mb2_deer:22});
Object.assign(CLS_INFO,{
  bh_chain:{role:'근접',desc:'쇠사슬 낫을 휘두르는 현상금 사냥꾼.'},bh_net:{role:'원거리',desc:'그물을 던져요. 맞으면 잠깐 묶여요.'},
  bh_hound:{role:'근접',desc:'사냥개를 부리는 조련사.'},bh_jav:{role:'원거리',desc:'투창을 던지는 사냥꾼.'},bh_xbow:{role:'원거리',desc:'멀리서 노리는 쇠뇌 저격수. 아파요.'},
  bh_trap:{role:'근접',desc:'쇠덫을 놓는 사냥꾼. 맞으면 느려져요.'},bh_axe:{role:'방어',desc:'큰 도끼를 든 덩치 큰 사냥꾼.'},
  mb2_hound:{role:'근접',desc:'냄새를 쫓는 추적견. 아주 빨라요.'},mb2_hawk:{role:'근접',desc:'한나라 밀정이 부리는 사냥매.'},mb2_deer:{role:'과녁',desc:'큰 뿔사슴. 사람을 보면 달아나요.'},
  mb2_wolf:{role:'근접',desc:'봄 산의 굶주린 늑대.'},mb2_bear:{role:'방어',desc:'겨울잠에서 깬 산곰. 아주 단단해요.'},mb2_tiger:{role:'근접',desc:'쇠사슬 범이 부리는 범. 사납고 빨라요.'},
});
const _makeUnitB2=makeUnit;makeUnit=function(o){const u=_makeUnitB2(o);const c=o.cls;
  if(!o.gen&&c){
    if(ROW.bounty[c]!==undefined){u.sheet='t_bounty';u.row=ROW.bounty[c];u.mon=false}
    else if(ROW.monb2[c]!==undefined){u.sheet='t_mon_b2';u.row=ROW.monb2[c];u.mon=true;if(c==='mb2_deer')u.deer=true}}
  return u};
/* 그물꾼: 맞으면 1.5초 묶임 · 덫 사냥꾼: 맞으면 느려짐 */
const _damageB2=damage;damage=function(src,t,amt,opt){const r=_damageB2(src,t,amt,opt);
  try{if(src&&t&&!t.dead&&!(opt&&opt.dot)&&t.team===0){
    if(src.cls==='bh_net'&&Math.random()<.4){addBuff(t,'spd',-100,1.5,'bhnet');if(IMG.fx_n&&W.fx.length<160)spFx('fx_n',2,t.x,t.y-20,80,.6,{a:.8})}
    else if(src.cls==='bh_trap'&&Math.random()<.35){addBuff(t,'spd',-55,2.5,'bhtrap');if(IMG.fx_n&&W.fx.length<160)spFx('fx_n',3,t.x,t.y-6,60,.5,{a:.8})}}}catch(e){}return r};
/* 큰 뿔사슴: 사람을 보면 달아남 */
const _updateB2d=update;update=function(dt){_updateB2d(dt);try{if(!W||W.over)return;
  for(const u of W.units){if(!u.deer||u.dead)continue;let best=null,bd=1e9;for(const g of W.units)if(!g.dead&&g.team===0){const d=dist(g,u);if(d<bd){bd=d;best=g}}
    u.target=null;u.cdT=Math.max(u.cdT||0,.5);if(best&&bd<300){const d=bd||1;const tx=u.x+(u.x-best.x)/d*140,ty=u.y+(u.y-best.y)/d*140;moveTo(u,tx,ty,dt,1.1);
      if(!u._bolt){u._bolt=1;if(Math.random()<.5)sfx('deerbolt')}}else u._bolt=0}}catch(e){}};

/* ---------- 대화 인물 ---------- */
Object.assign(SPEAK,{soesasul:['현상금 사냥꾼 두목 쇠사슬 범','p_soesasul'],bounty:['현상금 사냥꾼',null],villager2:['산마을 촌장',null],ironvet:['흑철 투항병 출신 백인장',null],hanspy:['한나라 밀정',null]});
ST_KEYS.add('soesasul');

/* ---------- 시작 위치 ---------- */
const SPB2=(x,y)=>[[x,y],[x+48,y-20],[x-48,y+20],[x+62,y+27],[x-14,y-48],[x+103,y],[x-82,y-27],[x+27,y+62],[x-55,y+68],[x+116,y+48]];
Object.assign(START,{hideB2:SPB2(840,1040),vilB2:SPB2(880,1050),ruinB2:SPB2(840,1040),ridgeB2:SPB2(420,880),denB2:SPB2(870,1000)});
const MB2=[2.55,2.6];const AGE2b={age:'prime'};

/* ---------- 2막 전투 ---------- */
Object.assign(BATTLES,{
 b2_1:{...AGE2b,mul:MB2,name:'산속 은신',map:'m_hideout',story:1,node:[450,690],enemyLv:10,count:2,start:'hideB2',bgm:'bounty',
  objective:'은신처를 찾아낸 수색대와 추적견을 물리치세요',win:'allDead',
  groups:[{at:[870,500],aggro:300,units:['mb2_hound','mb2_hound','bh_hound']},{at:[600,420],aggro:280,units:['bh_chain','bh_jav','mb2_hound']},
          {at:[870,1000],delay:25,units:['bh_chain','bh_chain','bh_net','mb2_hound']}],
  barks:[{at:'start',who:'hayun',text:'개 짖는 소리… 냄새를 맡고 왔어!'},{at:25,who:'sera',text:'아래 길로도 올라와! 포위하려나 봐!'}],
  pre:[['sys','대동강을 건넌 지 사흘. 일행은 북쪽 산속, 커다란 바위 밑 굴에 숨어 있었다. 그늘에는 아직 눈이 남아 있다.','bg_hideout'],
       ['danhwa','불은 작게 피워. 연기가 오르면 들켜.','bg_hideout'],
       ['elia','(모닥불을 보며 말이 없다)','bg_hideout'],
       ['sera','…아라, 뭐라도 먹어. 사흘째 아무것도 안 먹었잖아.','bg_hideout'],
       ['sys','그때, 바위 아래 숲에서 사냥개 짖는 소리가 메아리쳤다.','bg_hideout']],
  post:[['sys','수색대가 물러갔다. 쓰러진 사냥꾼의 품에서 나무패 하나가 나왔다. 주원의 얼굴이 새겨져 있다.','bg_hideout'],
        ['yul','이게… 수배 나무패예요. 산마다, 마을마다 붙었대요.','bg_hideout'],
        ['kasha','얼굴을 이렇게 잘 새겼군. 현상금이 꽤 큰가 보다.','bg_hideout'],
        ['leon','…북쪽으로 가자. 하랑에 가면 아버지가 계셔. 숨을 곳도, 싸울 사람도 있어.','bg_hideout'],
        ['@aff',{hayun:1}]]},
 b2_2:{...AGE2b,mul:MB2,name:'현상금 사냥꾼',map:'m_pass',story:1,node:[560,560],enemyLv:10,count:2,start:'passSW',bgm:'bounty',extraGroups:['ch6'],
  objective:'고갯길을 막은 현상금 사냥꾼 무리를 물리치세요 (그물에 맞으면 잠깐 묶여요)',win:'allDead',
  groups:[{at:[700,300],aggro:300,units:['bh_chain','bh_net','bh_net']},{at:[1125,370],aggro:300,units:['bh_jav','bh_jav','bh_trap']},
          {at:[790,560],aggro:280,units:['bh_axe','bh_chain','mb2_hound']},{at:[1460,90],delay:30,units:['bh_xbow','bh_xbow','bh_chain','bh_net']}],
  barks:[{at:'start',who:'bounty',text:'얼굴 그대로네! 저놈 목에 금이 얼마나 걸렸는지 알아?'},{at:20,who:'kasha',text:'그물부터 잘라! 묶이면 끝이다.'},{at:40,who:'wolha',text:'후후, 우리 값이 그렇게 비싸?'}],
  pre:[['sys','북쪽으로 넘어가는 고갯길. 길가 나무에 수배 나무패가 박혀 있다.','bg_betrayvil'],
       ['bounty','멈춰라! 역적 고주원! 산 채로 데려가면 금 백 냥, 죽여서 데려가도 쉰 냥이다!','bg_betrayvil'],
       ['leon','…사람 목숨에 값을 매기다니.','bg_betrayvil']],
  post:[['bounty','(쓰러진 채) 크윽… 두목이… 두목이 가만두지 않을 거다… 쇠사슬 범이…','bg_betrayvil'],
        ['hayun','쇠사슬 범? 산사람들 사이에 소문난 놈이야. 범을 쇠사슬에 묶어 끌고 다닌대.','bg_betrayvil'],
        ['@aff',{wolha:1,kasha:1}]]},
 b2_3:{...AGE2b,mul:MB2,name:'배신한 마을',map:'m_betrayvil',tint:'dusk',story:1,node:[640,450],enemyLv:10,count:2,start:'vilB2',bgm:'bounty',
  objective:'마을로 들이닥친 사냥꾼들을 물리치세요 — 마을 사람은 다치게 하지 마세요',win:'allDead',
  groups:[{at:[870,500],aggro:9999,units:['bh_chain','bh_chain','bh_net','bh_hound']},{at:[540,560],delay:10,units:['bh_jav','bh_trap','mb2_hound','mb2_hound']},
          {at:[1200,750],delay:22,units:['bh_axe','bh_xbow','bh_chain']},{at:[870,300],delay:40,units:['bh_axe','bh_net','bh_jav','bh_xbow']}],
  barks:[{at:'start',who:'villager2',text:'(문 뒤에서) 미, 미안하오! 아이들이 굶고 있소… 금 백 냥이면…'},{at:15,who:'elia',text:'저 사람들을 탓하지 마. 탓할 건 한음이야.'},{at:40,who:'seolhwa',text:'집 안으로는 칼 들이지 마! 사냥꾼만 노려!'}],
  pre:[['sys','해 질 녘, 작은 산마을. 촌장이 일행을 반겨 따뜻한 죽을 내주었다.','bg_betrayvil'],
       ['villager2','어서 드시오. 먼 길 오셨구려. …천천히 드시오. 천천히.','bg_betrayvil'],
       ['yeonhwa','(숟가락을 내려놓으며) …주원. 마을에 개가 한 마리도 안 짖어요. 누가 미리 묶어 뒀어요.','bg_betrayvil'],
       ['sys','그때 마을 어귀에서 뼈피리 소리가 두 번 울렸다.','bg_betrayvil'],
       ['@sfx','bountywhistle']],
  post:[['sys','사냥꾼들이 달아났다. 촌장이 땅바닥에 엎드렸다.','bg_betrayvil'],
        ['villager2','죽여 주시오… 아이들 먹일 쌀이 없어서… 수배 나무패를 보고…','bg_betrayvil'],
        ['leon','…일어나세요. 우리를 판 건 배고픔이지 당신이 아니에요.','bg_betrayvil'],
        ['elia','(품에서 금 장식 하나를 떼어 내밀며) 이걸로 쌀을 사. 그리고 다음엔 팔지 마.','bg_betrayvil'],
        ['villager2','(울면서) …왕녀님… 이 은혜를…','bg_betrayvil'],
        ['@aff',{elia:2}]]},
 b2_4:{...AGE2b,mul:MB2,name:'밤 숲 추격',map:'m_forest9',tint:'night',story:1,node:[960,420],enemyLv:10,count:2,start:'forest9',bgm:'bounty',extraGroups:['ch9'],survive:90,surviveTxt:'추적을 떨치기까지',
  objective:'횃불과 사냥개에 쫓기는 밤 숲 — 90초 동안 버티며 추적을 떨치세요',win:'survive',
  groups:[{at:[1000,250],aggro:9999,units:['mb2_hound','mb2_hound','mb2_hound','bh_hound']},{at:[700,380],delay:12,units:['bh_chain','bh_chain','mb2_hound']},
          {at:[1400,700],delay:24,units:['bh_net','bh_jav','mb2_hound','mb2_hound']},{at:[1000,250],delay:38,units:['bh_axe','bh_chain','bh_hound','mb2_hound']},
          {at:[300,300],delay:52,units:['mb2_hound','mb2_hound','mb2_hound','bh_jav']},{at:[1400,700],delay:66,units:['bh_axe','bh_trap','bh_xbow','mb2_hound']}],
  barks:[{at:'start',who:'hayun',text:'개를 먼저 잡아! 개가 있는 한 냄새로 끝까지 쫓아와!'},{at:30,who:'danhwa',text:'시냇물로 가면 냄새가 끊길 거야!'},{at:70,who:'seolhwa',text:'개 짖는 소리가 줄었어! 조금만!'}],
  pre:[['sys','마을을 떠난 그날 밤. 숲 뒤로 횃불이 줄지어 따라온다. 사냥개 짖는 소리가 가까워진다.','bg_hideout'],
       ['@sfx','houndhowl'],
       ['hayun','몇 놈인지 몰라. 다 싸울 순 없어. 개를 줄이면서 버티자!'],
       ['sys','버티기 — 90초 동안 버티면 추적을 떨쳐요.']],
  post:[['sys','시냇물을 따라 한참 걸었다. 개 짖는 소리가 멀어졌다.','bg_hideout'],
        ['sera','(숨을 고르며) …이상해. 우리가 어디로 갈지 저놈들이 먼저 알고 있는 것 같아.','bg_hideout'],
        ['seolhwa','…누군가 길을 알려 주고 있다면?','bg_hideout'],
        ['sys','모두의 눈길이, 한 사람에게 모였다. 한나라에서 온 장수, 카샤에게.','bg_hideout'],
        ['@aff',{hayun:1,danhwa:1}]]},
 b2_5:{...AGE2b,mul:MB2,name:'카샤를 의심하는 동료들',map:'m_hideout',tint:'dusk',story:1,node:[400,620],enemyLv:10,count:2,start:'hideB2',bgm:'fugitive',
  objective:'카샤를 데리러 온 흑철 요새의 옛 병사들을 물리치세요',win:'allDead',
  groups:[{at:[870,450],aggro:9999,captain:{cls:'h10_heavy',name:'흑철 백인장',hp:3,atk:1.1,scale:1.25},units:['h10_ishield','h10_ishield','h10_spear']},
          {at:[600,420],aggro:300,units:['h10_spear','h10_xbow','h10_xbow']},{at:[1150,700],aggro:300,units:['h10_scout','h10_scout','h10_sarcher']},
          {at:[870,1000],delay:30,units:['h10_heavy','h10_spear','h10_xbow','h10_crew']}],
  barks:[{at:'start',who:'kasha',text:'…내가 직접 하겠다. 너희는 뒤를 맡아.'},{at:20,who:'ironvet',text:'창장님, 왜 오랑캐 편에 서십니까! 양진 장군께서 용서하신다 했습니다!'},
         {at:40,who:'kasha',text:'용서? 패장을 용서하는 제국이 아니다. 너희를 미끼로 쓰는 거다!'}],
  pre:[['sys','해 질 녘, 바위 밑 은신처. 아무도 말하지 않았다.','bg_hideout'],
       ['seolhwa','카샤. 솔직히 말해 줘. 저놈들이 어떻게 우리 길을 알지?','bg_hideout'],
       ['kasha','…나를 의심하는 건가.','bg_hideout'],
       ['sera','의심하고 싶지 않아. 그런데 너는 한나라 사람이잖아.','bg_hideout'],
       ['leon','그만. 카샤는 흑철 요새에서 창을 맡긴 사람이야. 나는—','bg_hideout'],
       ['sys','그때 숲에서 흑철 요새의 찰갑을 입은 병사들이 걸어 나왔다. 앞장선 백인장이 카샤를 향해 무릎을 꿇었다.','bg_hideout'],
       ['ironvet','창장님! 찾았습니다! 양진 장군께서 창장님만은 용서하신다 하셨습니다. 저 역적을 넘기고 돌아가십시오!','bg_hideout'],
       ['kasha','(긴 침묵 끝에 창을 돌려 잡으며) …돌아가라. 지금 돌아가면 쫓지 않겠다.','bg_hideout'],
       ['ironvet','…그럼 어쩔 수 없군요. 모두, 창장님도 함께 모셔라!','bg_hideout']],
  post:[['sys','흑철 병사들이 무너졌다. 카샤는 쓰러진 백인장 곁에 한참 서 있었다.','bg_hideout'],
        ['kasha','…같이 창을 배운 녀석이었다.','bg_hideout'],
        ['seolhwa','카샤. 미안해. 의심해서.','bg_hideout'],
        ['kasha','의심받을 만했다. 하지만 이제 알았겠지. 나는 돌아갈 곳이 없다. …아니, 이제 돌아갈 곳이 여기다.','bg_hideout'],
        ['yeonhwa','(백인장의 품에서 깃털을 꺼내며) 이거 보세요. 매 깃털이에요. 우리 머리 위로 계속 매 한 마리가 날았어요. 길을 알려 준 건 사람이 아니라 매였어요.','bg_hideout'],
        ['hayun','한나라 밀정의 사냥매…! 그놈을 잡아야 해.','bg_hideout'],
        ['@aff',{kasha:2,seolhwa:1,sera:1}]]},
 b2_6:{...AGE2b,mul:MB2,name:'한나라 밀정의 함정',map:'m_gorge',story:1,node:[1190,615],enemyLv:10,count:2,start:'gorgeW',bgm:'bounty',extraGroups:['ch6'],rockfall:1,
  objective:'협곡 매복 — 떨어지는 바위(붉은 원)를 피하며 밀정과 사냥매를 물리치세요',win:'allDead',
  groups:[{at:[1500,450],aggro:9999,captain:{cls:'bh_xbow',name:'한나라 밀정 대장',hp:3.2,atk:1.1,scale:1.25},units:['mb2_hawk','mb2_hawk','bh_xbow']},
          {at:[300,520],aggro:300,units:['bh_chain','bh_net','bh_jav']},{at:[900,300],aggro:300,units:['mb2_hawk','mb2_hawk','bh_jav','bh_xbow']},
          {at:[140,330],delay:30,units:['bh_axe','bh_chain','bh_trap','mb2_hawk']}],
  barks:[{at:'start',who:'hanspy',text:'왔구나, 역적. 이 협곡이 네 무덤이다. 바위를 굴려라!'},{at:20,who:'hayun',text:'매다! 저 매를 떨어뜨려!'},{at:40,who:'kasha',text:'위를 봐! 붉은 원 안에 서 있지 마!'}],
  pre:[['sys','좁은 협곡. 하늘 높이 매 한 마리가 빙빙 돈다.','bg_ruinfort'],
       ['hayun','(활을 겨누며) 저기다. 저 매가 우리 위를 졸졸 따라다녔어.','bg_ruinfort'],
       ['sys','그 순간, 협곡 위에서 바위가 굴러떨어지기 시작했다.','bg_ruinfort'],
       ['sys','함정 — 바닥에 붉은 원이 생기면 잠시 뒤 바위가 떨어져요. 원 밖으로 피하세요.']],
  post:[['sys','밀정 대장이 쓰러지며 손에 쥔 매 장갑을 떨어뜨렸다.','bg_ruinfort'],
        ['hanspy','…큭. 늦었다. 왕지 대인께선 벌써 하랑으로 군사를 보냈다. 너희 고향은… 끝이다.','bg_ruinfort'],
        ['leon','…하랑?','bg_ruinfort'],
        ['danhwa','서두르자, 주원. 산 하나만 넘으면 돼.','bg_ruinfort'],
        ['@aff',{hayun:2,kasha:1}]]},
 b2_7:{...AGE2b,mul:MB2,name:'무너진 산성',map:'m_ruinfort',story:1,node:[1435,315],enemyLv:10,count:2,start:'ruinB2',bgm:'bounty',
  objective:'옛 산성을 먼저 차지한 사냥꾼들을 몰아내세요',win:'allDead',
  groups:[{at:[870,500],aggro:300,units:['bh_axe','bh_chain','bh_chain','bh_net']},{at:[600,400],aggro:280,units:['bh_trap','bh_trap','bh_jav']},
          {at:[1200,450],aggro:280,units:['bh_xbow','bh_xbow','bh_hound','mb2_hound']},{at:[870,250],delay:35,units:['bh_axe','bh_axe','bh_net','bh_jav']}],
  barks:[{at:'start',who:'sera',text:'덫이 깔려 있어! 발밑 조심해!'},{at:30,who:'wolha',text:'성벽 위 쇠뇌가 성가셔. 내가 갈게~'}],
  pre:[['sys','능선 아래, 오래전 버려진 산성. 하루만이라도 쉬어 가려 했지만 성 안에서 연기가 오른다.','bg_ruinfort'],
       ['hayun','사냥꾼들이 먼저 와서 진을 쳤어. 쇠사슬 범의 부하들이야.','bg_ruinfort'],
       ['leon','하랑까지 가려면 여기를 지나야 해. 뚫자.','bg_ruinfort']],
  post:[['sys','산성이 조용해졌다. 무너진 성벽 너머로 노을이 진다.','bg_ruinfort'],
        ['yul','(무너진 성벽에 기대어) …배고파요. 이틀째 나무뿌리만 씹었어요.','bg_ruinfort'],
        ['hayun','내일 아침엔 사냥을 하자. 이 산엔 사슴이 있어. 발자국을 봤어.','bg_ruinfort'],
        ['@aff',{yul:1,wolha:1}]]},
 b2_8:{...AGE2b,mul:MB2,name:'굶주림과 사냥',map:'m_ruinfort',tint:'dawn',story:1,node:[1300,420],enemyLv:10,count:2,start:'ruinB2',bgm:'hunger',
  objective:'달아나는 큰 뿔사슴을 잡고, 냄새를 맡고 몰려드는 굶주린 늑대와 산곰을 물리치세요',win:'allDead',
  groups:[{at:[870,450],aggro:9999,units:['mb2_deer','mb2_deer']},{at:[500,350],aggro:9999,units:['mb2_deer']},{at:[1250,380],aggro:9999,units:['mb2_deer']},
          {at:[870,250],delay:15,units:['mb2_wolf','mb2_wolf','mb2_wolf']},{at:[1250,380],delay:35,units:['mb2_wolf','mb2_wolf','mb2_bear']},{at:[500,350],delay:55,units:['mb2_bear','mb2_wolf','mb2_wolf']}],
  barks:[{at:'start',who:'hayun',text:'쉿… 바람을 등지고. 사슴이 냄새를 맡으면 달아나.'},{at:15,who:'danhwa',text:'늑대다! 저놈들도 굶었나 봐!'},{at:55,who:'leon',text:'곰이야! 고기를 지켜!'}],
  pre:[['sys','이른 새벽, 산성 안뜰. 안개 속에서 커다란 뿔이 움직인다.','bg_ruinfort'],
       ['hayun','큰 뿔사슴이야. 넷… 다섯. 저거면 모두 며칠은 먹을 수 있어.','bg_ruinfort'],
       ['sys','사냥 — 사슴은 가까이 가면 달아나요. 둘러싸서 잡으세요. 냄새를 맡은 짐승들도 몰려와요.']],
  post:[['sys','모닥불 위에서 사슴 고기가 익어 간다. 며칠 만에 일행의 얼굴에 웃음이 돌았다.','bg_hideout'],
        ['yul','(고기를 뜯으며) 살 것 같아요…!','bg_hideout'],
        ['elia','(처음으로 고기를 한 입 먹고) …맛있어. 아바마마가 사냥해 오신 고기 같아.','bg_hideout'],
        ['sera','(어깨를 툭 치며) 그럼 많이 먹어. 왕녀님이 쓰러지면 우리가 업고 다녀야 하니까.','bg_hideout'],
        ['@aff',{elia:1,sera:1,yul:1}]]},
 b2_9:{...AGE2b,mul:MB2,name:'하랑의 연기',map:'m_ridge',story:1,node:[820,260],enemyLv:10,count:2,start:'ridgeB2',bgm:'bounty',
  objective:'능선을 내려가는 길목의 사냥꾼과 한나라 정찰대를 뚫으세요',win:'allDead',
  groups:[{at:[870,500],aggro:300,units:['bh_chain','bh_chain','bh_jav']},{at:[1300,500],aggro:300,units:['h10_scout','h10_scout','h10_sarcher','mb2_hawk']},
          {at:[600,450],aggro:300,units:['bh_axe','bh_net','bh_trap']},{at:[1300,700],delay:30,units:['h10_spear','h10_spear','h10_xbow','bh_xbow']}],
  barks:[{at:'start',who:'leon',text:'비켜! 지금은 너희랑 놀 시간이 없어!'},{at:30,who:'yeonhwa',text:'한나라 척후까지… 정말 하랑으로 간 거예요.'}],
  pre:[['sys','이른 아침, 높은 능선. 바람이 소나무를 휘게 한다.','bg_haransmoke'],
       ['sys','저 멀리 골짜기 너머, 곰을 닮은 산 아래 — 하랑 마을 쪽 하늘로 검은 연기가 오르고 있었다.','bg_haransmoke'],
       ['leon','…아버지.','bg_haransmoke'],
       ['sera','하랑이야… 하랑이 불타고 있어!','bg_haransmoke'],
       ['elia','주원, 가자. 지금 당장!','bg_haransmoke']],
  post:[['sys','길을 막던 자들이 쓰러졌다. 능선 아래로 내려가는 골짜기 입구에 쇠사슬이 쳐져 있다.','bg_chainden'],
        ['hayun','…쇠사슬 범의 소굴이야. 하랑으로 가는 지름길이 저 골짜기를 지나.','bg_chainden'],
        ['leon','그럼 지나가면 되지.','bg_chainden'],['@aff',{sera:1,elia:1}]]},
 b2_10:{...AGE2b,mul:[2.0,2.05],name:'현상금 사냥꾼 두목 쇠사슬 범',map:'m_chainden',tint:'night',story:1,node:[880,110],enemyLv:11,bossLv:13,count:2,start:'denB2',bgm:'chaintiger',
  objective:'현상금 사냥꾼 두목 쇠사슬 범을 쓰러뜨리세요',win:'boss',
  groups:[{at:[870,560],aggro:600,captain:{cls:'soesasul',name:'현상금 사냥꾼 두목 쇠사슬 범',hp:4.8,atk:1.15,sheet:'g_soesasul',pt:'p_soesasul',scale:1.34},units:['bh_axe','bh_axe']},
          {at:[500,700],aggro:280,units:['bh_chain','bh_net','bh_jav']},{at:[1300,800],aggro:280,units:['bh_xbow','bh_trap','bh_hound','mb2_hound']},
          {at:[870,1000],delay:45,units:['bh_chain','bh_chain','mb2_hound','mb2_hound']},{at:[500,700],delay:90,units:['bh_axe','bh_net','bh_xbow','bh_jav']}],
  barks:[{at:'start',who:'soesasul',text:'크하하! 금 백 냥짜리 목이 제 발로 걸어 들어왔구나!'},{at:'boss66',who:'soesasul',text:'이리 와라! 쇠사슬 맛 좀 봐라! 범아, 사냥 시간이다!'},
         {at:'boss33',who:'soesasul',text:'덫을 깔아라! 한 놈도 이 골짜기를 못 나간다!'},{at:'boss15',who:'leon',text:'하랑으로 가는 길이다. 비켜!'}],
  pre:[['sys','밤, 바위 골짜기의 사냥꾼 소굴. 쇠사슬이 기둥마다 걸려 덜그럭거린다.','bg_chainden'],
       ['@sfx','chainrattle'],
       ['soesasul','네가 고주원이냐? 생각보다 어리군. 한음 대감이 왕지의 금으로 네 목을 샀다. 금 백 냥!','bg_chainden'],
       ['leon','하랑을 공격한 것도 너희냐?','bg_chainden'],
       ['soesasul','하랑? 크크. 그건 한나라 군사들 몫이지. 나는 그저 도망치는 토끼를 잡을 뿐이야.','bg_chainden'],
       ['sys','막 보스 — 쇠사슬 범은 체력이 3줄이에요. 2단계엔 멀리 있는 장수를 사슬로 끌어당기고 묶여 있던 범을 풀어요. 3단계엔 덫을 깔아요(붉은 원).']],
  post:[['sys','쇠사슬이 끊어져 바닥에 흩어졌다. 쇠사슬 범이 무릎을 꿇었다.','bg_chainden'],
        ['soesasul','크… 크하… 금 백 냥이 아깝지 않은 놈이군…','bg_chainden'],
        ['leon','하랑에 한나라 군사가 얼마나 갔지?','bg_chainden'],
        ['soesasul','…천 명은 넘지. 이웃 검은 뿔 부족이 길잡이를 섰다더군. 서둘러 봐야… 이미 늦었을 거다.','bg_chainden'],
        ['sys','주원은 대답하지 않고 골짜기를 뛰어 내려갔다. 동료들이 뒤를 따랐다.','bg_chainden'],
        ['@aff',{sera:1,hayun:1,danhwa:1}],
        ['sys','2장 2막 「쫓기는 길」 완료!\n쇠사슬 범을 꺾고 하랑으로 가는 길을 열었습니다.\n3막 「하랑의 불길」은 준비 중이에요. 보조 전투로 계속 장수와 병사를 키울 수 있어요.','bg_chainden']]},
 /* 보조 전투 */
 s_b2_hounds:{...AGE2b,mul:MB2,name:'사냥개 소굴',map:'m_hideout',side:1,unlock:'b2_1',node:[300,760],enemyLv:10,count:2,start:'hideB2',bgm:'bounty',
  objective:'산에 풀린 사냥개와 조련사를 소탕하세요',win:'allDead',
  groups:[{at:[870,500],aggro:300,units:['mb2_hound','mb2_hound','mb2_hound','bh_hound']},{at:[600,420],aggro:280,units:['bh_hound','bh_hound','mb2_hound']},{at:[870,1000],delay:30,units:['mb2_hound','mb2_hound','bh_chain','bh_hound']}],
  pre:[['hayun','개들을 그냥 두면 계속 우리 냄새를 쫓을 거야. 한 번 정리하자.']],post:[['hayun','조용해졌다. 덫 몇 개를 주웠어.']]},
 s_b2_boards:{...AGE2b,mul:MB2,name:'수배령 나무패 부수기',map:'m_pass',side:1,unlock:'b2_2',node:[700,700],enemyLv:10,count:2,start:'passSW',bgm:'bounty',extraGroups:['ch6'],
  objective:'수배 나무패를 지키는 사냥꾼들을 몰아내세요',win:'allDead',
  groups:[{at:[700,300],aggro:300,units:['bh_chain','bh_net','bh_jav','bh_trap']},{at:[1125,370],aggro:300,units:['bh_axe','bh_xbow','bh_jav']},{at:[1460,90],delay:30,units:['bh_axe','bh_chain','bh_net','mb2_hound']}],
  pre:[['wolha','얼굴이 이렇게 많이 붙어 있으니 주원이 유명해졌네~ 다 떼 버리자.']],post:[['wolha','후후, 나무패 하나는 기념으로 가져갈게.']]},
});
const B2_IDS=['b2_1','b2_2','b2_3','b2_4','b2_5','b2_6','b2_7','b2_8','b2_9','b2_10'];
for(const id of [...B2_IDS,'s_b2_hounds','s_b2_boards'])BATTLES[id].id=id;

/* ---------- 2장 2막 ---------- */
CHAPTERS.push({jang:2,no:2,name:'쫓기는 길',map:'map_b2',hub:[600,940],age:'prime',story:B2_IDS.slice(),side:['s_b2_hounds','s_b2_boards'],extraGroups:['ch6','ch9','ch10']});
if(typeof ACT_BOSS!=='undefined')ACT_BOSS.add('b2_10');
(function(){if(typeof lvAtIdx!=='function')return;const base=110;
  B2_IDS.forEach((id,s)=>{BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+s))});BATTLES.b2_10.bossLv=BATTLES.b2_10.enemyLv+2;
  ['s_b2_hounds','s_b2_boards'].forEach(id=>BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+5)-1))})();
/* 1막 끝 안내 */
(function(){const p=BATTLES.b1_10&&BATTLES.b1_10.post;if(p){const l=p[p.length-1];if(l&&/준비 중/.test(l[1]))l[1]=l[1].replace(/2막 「쫓기는 길」은 준비 중이에요\.[^\n]*/,'이어서 2막 「쫓기는 길」로 가요.')}})();
const _showMapB2=showMap;showMap=function(...a){const r=_showMapB2(...a);try{const ch=CHAPTERS[typeof withTierView==='function'?withTierView(()=>curChapter()):curChapter()];
  if(ch&&ch.jang===2&&ch.no===2&&typeof music==='function')music('fugitive')}catch(e){}return r};

/* ---------- 6진도: 떨어지는 바위 ---------- */
const _updateB2r=update;update=function(dt){_updateB2r(dt);try{if(!W||W.over||!W.def.rockfall)return;W._rockT=(W._rockT==null?4:W._rockT)-dt;if(W._rockT>0)return;W._rockT=5.5;
  const L=W.units.filter(u=>!u.dead&&u.team===0&&u.isGen);for(let k=0;k<2&&L.length;k++){const t=L[Math.random()*L.length|0];const x=t.x+(Math.random()-.5)*60,y=t.y+(Math.random()-.5)*40,r=70;
    if(typeof bpZone==='function')bpZone(x,y,r,1.3,'#ff6a4a',{fill:'rgba(255,90,60,.18)'});
    W.delayed.push({t:1.3,f:()=>{if(!W||W.over)return;sfx('rockfall');if(IMG.fx_n)spFx('fx_n',5,x,y-40,150,.7,{a:.95});
      for(const u of W.units)if(!u.dead&&u.team===0&&Math.hypot(u.x-x,(u.y-y)*1.25)<r){const src=W.units.find(e=>!e.dead&&e.team===1)||u;damage(src,u,u.maxhp*.12,{skill:true,noBurn:true});addBuff(u,'spd',-40,1.5,'rock')}}})}}catch(e){}};
/* 6진도 밀정 대장: 체력 30%에 달아남 */
const _updateB2s=update;update=function(dt){_updateB2s(dt);try{if(!W||W.over||W.bid!=='b2_6')return;const B=W.units.find(u=>u.bossName==='한나라 밀정 대장'&&!u.dead);
  if(B&&B.hp<B.maxhp*.3){B.dead=true;B.deadT=7;B.hp=0;pushText(B.x,B.y-90,'달아났다!','#ffd27a',1);W.fx.push({k:'ring',x:B.x,y:B.y-10,t:0,c:'#c0c0c0',r:60});sfx('poof')}}catch(e){}};

/* ---------- 2막 유니크·전설 (icons_b2 4×2) ---------- */
(function(){const X=[['x_b2_chainsickle','weapon','dagger','쇠사슬 범의 사슬낫',{atkPct:12,crit:8,critDmg:16,rangePct:10,execute:6},'쇠사슬 범이 쓰던 사슬낫. 사슬을 풀면 멀리 있는 적까지 닿는다.',5,[0,0]],
  ['x_b2_tigerpelt','armor','light','범 가죽 망토',{hpPct:9,eva:5,atkPct:5,spd:5},'머리째 벗긴 범 가죽. 걸치면 짐승들이 먼저 피한다.',4,[1,0]],
  ['x_b2_bracers','acc','amulet','사슬 감은 팔찌',{def:5,dmgRed:4,atkPct:5},'쇠사슬을 둘둘 감은 가죽 팔찌. 칼날을 막아 낸다.',4,[2,0]],
  ['r_b2_teeth','acc','amulet','범 이빨 목걸이',{crit:7,critDmg:10,spd:3},'범 이빨과 뼈를 꿴 목걸이. 사냥꾼의 자랑.',4,[3,0]],
  ['x_b2_board','acc','amulet','수배 나무패',{goldBonus:12,expBonus:6,eva:3},'주원의 얼굴이 새겨진 수배 나무패. 금 백 냥짜리 얼굴이다.',4,[3,1]]];
  for(const [id,slot,type,name,mods,desc,grade,ic] of X){const B=itemBase(slot,type,11);const m={...mods};
    ITEMS[id]={name,slot,type,grade,price:0,mods:{...B.mods,...m},fixed:m,desc,special:true,ilvl:11,icon:['icons_b2',ic[0],ic[1]]}}})();
CONS.venison={name:'사슴 고기 구이',price:200,battle:true,desc:'아군 전체 체력 20% 회복 · 10초 동안 공격력 +10%'};
CONS.thrownet={name:'던지는 그물',price:230,battle:true,desc:'가까운 적 무리를 그물로 덮어 3초 동안 묶음'};
const _iconOfB2=iconOf;iconOf=function(id){if(id==='venison')return['icons_b2',0,1];if(id==='thrownet')return['icons_b2',1,1];return _iconOfB2(id)};
const _iconHTMLB2=iconHTML;iconHTML=function(id,sz=32){const ic=typeof id==='string'?iconOf(id):id;
  if(ic&&ic[0]==='icons_b2')return`<i class="ico" style="width:${sz}px;height:${sz}px;image-rendering:auto;background-image:url(${ASSET_LIST.icons_b2||'assets/icons_b2.png'});background-position:-${ic[1]*sz}px -${ic[2]*sz}px;background-size:${4*sz}px auto"></i>`;
  return _iconHTMLB2(id,sz)};
const _useConsB2=useCons;useCons=function(id){if(id!=='venison'&&id!=='thrownet')return _useConsB2(id);
  if(!W||W.over||(S.cons[id]||0)<=0||W.consCd>0)return false;const C=ctrlGen();if(!alive(C))return false;
  if(id==='venison'){sfx('heal');W.fx.push({k:'ring',x:C.x,y:C.y-10,t:0,c:'#ffb070',r:320});
    for(const a of W.units)if(!a.dead&&a.team===0){a.hp=Math.min(a.maxhp,a.hp+a.maxhp*.2);addBuff(a,'atkPct',10,10,'venison')}}
  else{const E=W.units.filter(e=>!e.dead&&e.team===1).sort((p,q)=>dist(p,C)-dist(q,C))[0];if(!E)return false;sfx('netthrow');
    if(IMG.fx_n)spFx('fx_n',2,E.x,E.y-30,200,.8,{a:.9});for(const e of W.units)if(!e.dead&&e.team===1&&dist(e,E)<160)addBuff(e,'spd',-100,3,'thrownet')}
  S.cons[id]--;W.consCd=1;saveGame();if(typeof updateHud==='function')updateHud();return true};
const B2_GIFT={b2_2:['x_b2_board'],b2_7:['r_b2_teeth'],b2_10:['x_b2_tigerpelt','x_b2_bracers']};
const B2_CONS={b2_8:{venison:3},b2_3:{thrownet:2},s_b2_hounds:{thrownet:1},s_b2_boards:{venison:1}};
const _battleRewardsB2=battleRewards;battleRewards=function(win){const id=W&&W.bid,first=id&&!isCleared(id);const rep=_battleRewardsB2(win);
  if(win&&first&&B2_GIFT[id]){B2_GIFT[id].forEach(it=>{grantItem(it);rep.drops.push('★ '+ITEMS[it].name)});saveGame()}
  if(win&&B2_CONS[id]&&(first||BATTLES[id].side)){for(const k in B2_CONS[id]){S.cons[k]=(S.cons[k]||0)+B2_CONS[id][k];rep.drops.push(`${CONS[k].name} ×${B2_CONS[id][k]}`)}saveGame()}return rep};
window.addEventListener('load',()=>{try{if(typeof SIG_ITEM!=='undefined')SIG_ITEM.b2_10='x_b2_chainsickle'}catch(e){}});

/* ---------- 보스 단계 패턴 (쇠사슬 범) ---------- */
Object.assign(BP,{
 b2_10:[{n:'사슬 휘두르기',t:'사슬낫으로 멀리서 휩쓸어요'},
        {n:'끌어당기는 사슬 · 범 풀기',t:'7초마다 멀리 있는 장수를 사슬로 끌어당겨요 — 묶여 있던 범이 풀려나요',summon:{every:30,list:['mb2_tiger'],max:1}},
        {n:'덫 골짜기',t:'광폭 — 8초마다 덫이 깔려요. 붉은 원에서 비키세요',berserk:1,zones:{every:8,n:3,r:66,mul:1.2,col:'#ff5a3a',fx:['fx_n',3]}}],
});
if(typeof Z_SFX!=='undefined')Z_SFX.b2_10='trapsnap';
BOSS_UNIQ.soesasul={n:'끌어당기는 사슬',d:'멀리 있는 장수를 쇠사슬로 끌어와 내리쳐요',g:'⛓'};
/* 2단계부터: 7초마다 가장 먼 장수를 끌어당김 */
const _updateB2b=update;update=function(dt){_updateB2b(dt);try{if(!W||W.over||W.bid!=='b2_10')return;const B=W.boss;if(!B||B.dead||!B.bp||(B.bp.p||1)<2)return;
  B._pullT=(B._pullT==null?3:B._pullT)-dt;if(B._pullT>0)return;B._pullT=7;
  const L=W.units.filter(u=>!u.dead&&u.team===0&&u.isGen&&dist(u,B)>140&&dist(u,B)<520).sort((a,b)=>dist(b,B)-dist(a,B));const t=L[0];if(!t)return;
  sfx('chainwhip');const d=dist(t,B)||1;const ang=Math.atan2(t.y-B.y,t.x-B.x);if(IMG.fx_n)spFx('fx_n',1,(B.x+t.x)/2,(B.y+t.y)/2-30,Math.min(420,d*1.1),.6,{rot:ang,a:.95});
  const nx=B.x+(t.x-B.x)/d*70,ny=B.y+(t.y-B.y)/d*50;if(walkable(nx,ny)){t.x=nx;t.y=ny}damage(B,t,atkOf(B)*1.3,{skill:true});addBuff(t,'spd',-100,.8,'chainpull');
  pushText(t.x,t.y-70,'끌려간다!','#ff9a6a',0)}catch(e){}};
/* 대화 중 효과음 줄은 b1data의 '@sfx' 처리를 그대로 씀 */
