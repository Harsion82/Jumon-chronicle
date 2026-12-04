"use strict";
/* =====================================================================
   2장 8막 「범의 결투」 (b8)
   첫눈 내린 개마고원 · 범 부족의 냉대 · 족장 자리 다툼 · 강호와 결투(주원 혼자) · 사냥 시합
   · 한나라 상단의 매수 · 흑요석 술 · 범 부족 내전 · 산군 사당 지키기 · ★타락한 족장 '피발톱' — 강호 합류
   1장 3막의 눈 덮인 범 부족 그림(t_tiger·m_tvillage·m_hunt·m_summit·m_snowcamp)을 다시 씀.
   ===================================================================== */
(function(){const L={map_b8:'jpg',m_gaemaup:'jpg',m_tigerring:'jpg',m_tvfire:'jpg',m_redden:'jpg',
  bg_gaemaup:'jpg',bg_tigerring:'jpg',bg_obsidianfeast:'jpg',bg_tvfire:'jpg',bg_redden:'jpg',
  g_pibaltop:'png',t_redclaw:'png',fx_t:'jpg',icons_b8:'png',icons_pf:'png'};
  for(const k in L){const src=`assets/${k}.${L[k]}`;ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=src}})();

/* ---------- 소리 ---------- */
Object.assign(BGM_FILES,{gaema:'bgm_b8#3,103.635',duel:'bgm_b8#106.635,213.586',tigerwar:'bgm_b8#216.586,322.098',pibaltopbgm:'bgm_b8#325.098,431.585'});
Object.assign(SFXS,{tigerroar:['tigerroar'],axeclash:['axeclash'],tigerhorn:['tigerhorn'],arenachant:['arenachant'],winepour:['winepour'],villagefire:['villagefire'],plateauwind:['plateauwind'],obsidiancrack:['obsidiancrack']});if(!SFXS.chainrattle)SFXS.chainrattle=['chainrattle'];
if(typeof SFX_GAIN!=='undefined')Object.assign(SFX_GAIN,{tigerroar:.6,axeclash:.55,tigerhorn:.55,arenachant:.4,winepour:.5,villagefire:.4,plateauwind:.35,obsidiancrack:.5});

/* ---------- 병종 ---------- */
Object.assign(CLS,{
  /* 범 부족 (t_tiger) */
  tg_axe:{name:'범 도끼전사',hp:380,atk:25,def:8,rng:50,cd:1.0,spd:76,kind:'melee'},
  tg_spear:{name:'범 창잡이',hp:340,atk:25,def:6,rng:58,cd:1.1,spd:74,kind:'melee'},
  tg_archer:{name:'범 사냥꾼',hp:230,atk:23,def:3,rng:220,cd:1.5,spd:72,kind:'ranged',proj:'arrow'},
  tg_sling:{name:'범 돌팔매꾼',hp:240,atk:21,def:3,rng:190,cd:1.6,spd:70,kind:'ranged',proj:'ball',splash:30},
  tg_brute:{name:'범 장사',hp:520,atk:28,def:10,rng:50,cd:1.3,spd:62,kind:'melee'},
  tg_shaman:{name:'범 무녀',hp:230,atk:6,def:3,rng:170,cd:2.2,spd:66,kind:'healer',heal:55},
  tg_tamer:{name:'범 조련사',hp:300,atk:24,def:5,rng:62,cd:1.2,spd:72,kind:'melee'},
  /* 흑요석 술에 취한 범 전사 (t_tiger + 보라 빛) */
  ho_axe:{name:'술에 취한 도끼전사',hp:380,atk:25,def:8,rng:50,cd:.95,spd:80,kind:'melee'},
  ho_spear:{name:'술에 취한 창잡이',hp:340,atk:25,def:6,rng:58,cd:1.05,spd:78,kind:'melee'},
  ho_archer:{name:'술에 취한 사냥꾼',hp:230,atk:23,def:3,rng:220,cd:1.45,spd:72,kind:'ranged',proj:'arrow'},
  ho_brute:{name:'술에 취한 장사',hp:520,atk:27,def:10,rng:50,cd:1.25,spd:64,kind:'melee'},
  /* 설원 짐승 (t_mon3) */
  sn_wolf:{name:'고원 눈늑대',hp:300,atk:24,def:5,rng:44,cd:.85,spd:108,kind:'melee'},
  sn_yeti:{name:'눈 도깨비',hp:440,atk:27,def:8,rng:48,cd:1.15,spd:66,kind:'melee'},
  sn_bear:{name:'고원 큰곰',hp:760,atk:31,def:11,rng:52,cd:1.4,spd:60,kind:'melee'},
  /* 피발톱 무리 (t_redclaw) */
  rc_axe:{name:'피칠 쌍도끼 전사',hp:400,atk:27,def:8,rng:50,cd:.9,spd:80,kind:'melee'},
  rc_spear:{name:'흑요석 창잡이',hp:360,atk:26,def:7,rng:60,cd:1.05,spd:76,kind:'melee'},
  rc_archer:{name:'독화살 사냥꾼',hp:240,atk:24,def:3,rng:225,cd:1.5,spd:72,kind:'ranged',proj:'arrow'},
  rc_berserk:{name:'범 가면 광전사',hp:620,atk:31,def:10,rng:52,cd:1.25,spd:68,kind:'melee'},
  rc_shaman:{name:'흑요석 무당',hp:230,atk:21,def:3,rng:190,cd:1.9,spd:64,kind:'ranged',proj:'orb',splash:34},
  rc_tiger:{name:'길들인 흑범',hp:540,atk:30,def:8,rng:48,cd:.95,spd:112,kind:'melee'},
  rc_chain:{name:'쇠사슬 몰이꾼',hp:380,atk:25,def:6,rng:84,cd:1.2,spd:74,kind:'melee'},
  /* 이름 있는 이들 */
  gh_duel:{name:'범 부족 전사 강호',hp:480,atk:33,def:12,rng:56,cd:.95,spd:90,kind:'melee'},
  pibaltop:{name:'타락한 족장 피발톱',hp:480,atk:36,def:12,rng:58,cd:.8,spd:96,kind:'melee'},
});
ROW.tiger8={tg_axe:0,tg_spear:1,tg_archer:2,tg_sling:3,tg_brute:4,tg_shaman:5,tg_tamer:6,ho_axe:0,ho_spear:1,ho_archer:2,ho_brute:4,gh_duel:0};
ROW.snow8={sn_wolf:0,sn_yeti:1,sn_bear:3};
ROW.redclaw={rc_axe:0,rc_spear:1,rc_archer:2,rc_berserk:3,rc_shaman:4,rc_tiger:5,rc_chain:6,pibaltop:3};
Object.assign(UNIT_R,{tg_brute:23,ho_brute:24,sn_bear:26,sn_yeti:22,sn_wolf:19,rc_berserk:24,rc_tiger:26,gh_duel:24,pibaltop:24});
Object.assign(CLS_INFO,{
  tg_axe:{role:'근접',desc:'손도끼와 가죽 방패를 든 범 부족 전사.'},tg_spear:{role:'근접',desc:'긴 창으로 한 걸음 밖에서 찔러요.'},tg_archer:{role:'원거리',desc:'눈밭에서 짐승을 쫓던 범 부족 사냥꾼.'},
  tg_sling:{role:'원거리',desc:'가죽 끈으로 돌을 던져 범위로 때려요.'},tg_brute:{role:'돌격',desc:'범 머리 가죽을 쓴 장사.'},tg_shaman:{role:'치유',desc:'방울을 흔들어 전사들을 치료해요. 먼저 노리세요.'},tg_tamer:{role:'근접',desc:'채찍으로 짐승을 부리는 조련사.'},
  ho_axe:{role:'근접',desc:'흑요석 술에 취해 아픔도 모르고 달려드는 범 전사.'},ho_spear:{role:'근접',desc:'흑요석 술에 취한 창잡이.'},ho_archer:{role:'원거리',desc:'흑요석 술에 취한 사냥꾼.'},ho_brute:{role:'돌격',desc:'흑요석 술에 취한 장사. 아주 질겨요.'},
  sn_wolf:{role:'근접',desc:'무리 지어 달려드는 고원의 눈늑대.'},sn_yeti:{role:'근접',desc:'털북숭이 눈 도깨비.'},sn_bear:{role:'돌격',desc:'고원의 큰곰. 사냥 시합 최고의 짐승.'},
  rc_axe:{role:'근접',desc:'얼굴에 피 발톱 자국을 칠한 쌍도끼 전사.'},rc_spear:{role:'근접',desc:'흑요석 창날이 보랏빛으로 빛나요.'},rc_archer:{role:'원거리',desc:'보라 독을 바른 화살을 쏴요.'},
  rc_berserk:{role:'돌격',desc:'나무 범 가면을 쓴 거한. 가시 몽둥이가 무거워요.'},rc_shaman:{role:'원거리',desc:'흑요석 지팡이로 보라 독 구슬을 던져요. 먼저 노리세요.'},
  rc_tiger:{role:'기병',desc:'피발톱이 길들인 검은 범. 아주 빨라요.'},rc_chain:{role:'근접',desc:'쇠사슬 채찍으로 멀리서 후려쳐요.'},
});
const _makeUnitB8=makeUnit;makeUnit=function(o){const u=_makeUnitB8(o);const c=o.cls;
  if(!o.gen&&c){
    if(ROW.tiger8[c]!==undefined){u.sheet='t_tiger';u.row=ROW.tiger8[c];u.mon=false;if(c.slice(0,3)==='ho_'&&typeof HOLD_FILT!=='undefined')u.filt=HOLD_FILT}
    else if(ROW.snow8[c]!==undefined){u.sheet='t_mon3';u.row=ROW.snow8[c];u.mon=true}
    else if(ROW.redclaw[c]!==undefined){u.sheet='t_redclaw';u.row=ROW.redclaw[c];u.mon=false}}
  return u};

/* ---------- 대화 인물 ---------- */
Object.assign(SPEAK,{gangho:['범 부족 전사 강호','p_gangho'],tchief:['범 부족 족장 한범','p_tchief'],tshaman:['범 부족 큰무녀','p_tshaman'],huntress:['범 부족 사냥꾼 다래','p_huntress'],
  pibaltop:['피발톱','p_pibaltop'],tiger8:['범 부족 전사',null],drunk8:['술에 취한 범 전사',null],redclaw:['피발톱 무리',null],hanscout:['한나라 정찰병',null]});
['gangho','tchief','tshaman','huntress','pibaltop'].forEach(k=>ST_KEYS.add(k));

/* ---------- 시작 위치 ---------- */
const SPB8=(x,y)=>[[x,y],[x+48,y-20],[x-48,y+20],[x+62,y+27],[x-14,y-48],[x+103,y],[x-82,y-27],[x+27,y+62],[x-55,y+68],[x+116,y+48]];
Object.assign(START,{gaemaB8:SPB8(720,1030),ringB8:SPB8(860,1020),tvfireB8:SPB8(560,950),reddenB8:SPB8(860,1050)});
const MB8=[2.95,3.0];const AGE8={age:'prime'};
const GANGHO8=(at,units)=>({at,captain:{cls:'gh_duel',name:'범 부족 전사 강호',key:'gangho',hp:7,atk:1.2,sheet:'g_gangho',pt:'p_gangho',scale:1.25},units:units||['tg_axe','tg_axe','tg_archer'],_k:'gangho'});

/* ---------- 8막 전투 ---------- */
Object.assign(BATTLES,{
 b8_1:{...AGE8,mul:MB8,name:'개마고원 다시 오르기',map:'m_gaemaup',snow:1,story:1,node:[260,820],enemyLv:21,count:2,start:'gaemaB8',bgm:'gaema',extraGroups:['ch3'],
  objective:'고원으로 오르는 산길의 한나라 정찰대와 눈늑대를 모두 물리치세요',win:'allDead',
  groups:[{at:[620,640],aggro:9999,units:['sn_wolf','sn_wolf','sn_wolf']},{at:[820,220],aggro:9999,units:['hy_xbow','hy_xbow','hy_shield']},
          {at:[1250,230],delay:16,units:['hy_lancer','hy_lancer','hy_harcher']},{at:[560,420],delay:30,units:['sn_wolf','sn_wolf','sn_yeti']},
          {at:[900,180],delay:44,captain:{cls:'hy_guard',name:'현도군 산길 정찰대장',hp:3.4,atk:1.15,scale:1.3},units:['hy_guard','hy_xbow','hy_harcher']}],
  barks:[{at:'start',who:'hayun',text:'눈늑대 발자국이에요. 첫눈이 오면 배가 고파져서 사람한테도 덤벼요.'},{at:16,who:'kasha',text:'현도군 기병! 고원까지 길을 내고 있었군.'},
         {at:30,who:'oi',text:'(숨을 몰아쉬며) 아우, 부여 들판에서 큰 놈이 산길은 처음이다!'},{at:44,who:'hanscout',text:'역적 주몽이다! 범 부족에 닿기 전에 막아라!'}],
  pre:[['sys','산채가 자리를 잡은 지 석 달. 골짜기에 첫눈이 내린 아침, 주몽 일행은 북쪽 산길을 올랐다.','bg_gaemaup'],
       ['@sfx','plateauwind'],
       ['hyeopbo','엄수가 말한 "다음엔 오천"이 허풍이 아니라면, 산채 하나로는 못 막습니다. 동맹이 필요합니다.','bg_gaemaup'],
       ['leon','개마고원의 범 부족. 설산에서 함께 백호를 만났던 사람들이야. 강호라면 들어 줄 거다.','bg_gaemaup'],
       ['yeonhwa','(고원 쪽을 보며) …그런데 바람이 이상해요. 고원 쪽에서 보랏빛 냄새가 나요. 설산에서 맡았던 그 냄새.','bg_gaemaup'],
       ['sera','흑요석?','bg_gaemaup'],
       ['mari','(앞서 달려가며) 길목에 누가 있어! 짐승이랑… 붉은 갑옷!']],
  post:[['sys','정찰대가 무너졌다. 쓰러진 정찰병 품에서 한나라 상단의 통행패가 나왔다.','bg_gaemaup'],
        ['kasha','(통행패를 뒤집으며) 군인이 상단 통행패를? 이건 왕지의 상단 표식이야.','bg_gaemaup'],
        ['leon','왕지가 먼저 범 부족에 닿았다는 뜻이군. 서두르자.','bg_gaemaup'],
        ['@aff',{hayun:1,kasha:1,oi:1}]]},
 b8_2:{...AGE8,mul:MB8,name:'범 부족의 냉대',map:'m_tvillage',snow:1,story:1,node:[930,700],enemyLv:21,count:2,start:'plazaW',bgm:'gaema',extraGroups:['ch3'],
  objective:'범 전사들의 「손님 시험」을 받으세요 — 전사들을 모두 쓰러뜨리면 돼요 (죽이지 않고 항복을 받아요)',win:'allDead',
  groups:[{at:[1025,602],aggro:9999,units:['tg_axe','tg_axe','tg_spear']},{at:[1196,786],aggro:9999,units:['tg_archer','tg_archer','tg_sling']},
          {at:[889,786],delay:16,units:['tg_brute','tg_axe','tg_shaman']},{at:[1196,786],delay:32,captain:{cls:'tg_brute',name:'범 부족 문지기 큰바위',hp:3.4,atk:1.15,scale:1.3},units:['tg_spear','tg_spear','tg_archer']}],
  barks:[{at:'start',who:'tiger8',text:'곰 부족이 왜 이제 와! 설산에서 형제라던 놈들이 석 달 동안 소식 한 번 없더니!'},{at:16,who:'seolhwa',text:'화난 게 아니라… 서운한 거예요. 칼이 무겁지 않아요.'},
         {at:32,who:'tiger8',text:'큰바위 형님이다! 이 문은 형님을 넘어야 열린다!'}],
  pre:[['sys','범 부족 마을. 목책 문은 닫혀 있었고, 망루의 전사들이 활을 겨누고 있었다.','bg_tigervil'],
       ['leon','곰 부족 고주원이다! 강호를 만나러 왔다!','bg_tigervil'],
       ['tiger8','고주원? (웃음) 왕검성에서 왕을 죽인 역적 말이냐? 한나라 장사꾼이 그러던데.','bg_tigervil'],
       ['sera','그건 거짓말이야! 주원은—','bg_tigervil'],
       ['tiger8','범 부족은 말을 믿지 않는다. 도끼를 믿지. 들어오고 싶으면 손님 시험을 치러라!','bg_tigervil'],
       ['danhwa','(극을 거꾸로 쥐며) …칼등으로 치자. 저 사람들은 적이 아니야.']],
  post:[['sys','마지막 전사가 눈 위에 주저앉았다. 목책 문이 삐걱 열렸다.','bg_tigervil'],
        ['huntress','(활을 내리며) …시험은 통과야. 나 기억해? 설산에서 같이 백호를 쫓던 다래.','bg_tigervil'],
        ['leon','다래! 강호는? 한범 족장님은?','bg_tigervil'],
        ['huntress','(얼굴이 굳으며) 족장님은 누워 계셔. 한나라 상단이 바친 술을 드시고부터. …그리고 지금 마을은 족장 자리를 두고 둘로 갈라졌어.','bg_tigervil'],
        ['@aff',{danhwa:1,seolhwa:1,sera:1}]]},
 b8_3:{...AGE8,mul:MB8,name:'족장 자리 다툼',map:'m_tigerring',snow:1,story:1,node:[1150,720],enemyLv:21,count:2,start:'ringB8',bgm:'duel',extraGroups:['ch3'],
  objective:'「피의 마당」에서 피발톱 무리를 물리치세요 — 앓는 족장 한범을 지켜요 (한범이 쓰러지면 져요)',win:'allDead',protectKey:'tchief',
  allies:[{at:[860,330],captain:{cls:'tg_brute',name:'범 부족 족장 한범',key:'tchief',hp:6.5,atk:.9,pt:'p_tchief',scale:1.35},units:['tg_shaman','tg_axe'],_k:'tchief'}],
  groups:[{at:[420,700],aggro:9999,units:['rc_axe','rc_axe','rc_spear']},{at:[1320,700],aggro:9999,units:['rc_archer','rc_archer','rc_chain']},
          {at:[420,700],delay:18,units:['rc_berserk','rc_axe','rc_shaman']},{at:[1320,700],delay:34,units:['rc_chain','rc_spear','rc_spear','rc_archer']},
          {at:[860,980],delay:48,captain:{cls:'rc_berserk',name:'피발톱의 오른팔 돌주먹',hp:3.8,atk:1.2,scale:1.3},units:['rc_berserk','rc_shaman','rc_axe']}],
  barks:[{at:'start',who:'pibaltop',text:'(멀리서) 병든 범은 무리를 이끌 수 없다! 피의 마당이 새 족장을 정한다!'},{at:18,who:'tchief',text:'(기침하며) 아우야… 이게 네가 원한 범 부족이냐…'},
         {at:34,who:'yeonhwa',text:'저 사람들 눈… 보라색이에요. 흑요석이 몸에 들어갔어요!'},{at:48,who:'redclaw',text:'돌주먹 형님이다! 늙은 범의 목을 꺾어라!'}],
  pre:[['sys','마을 한가운데 둥근 마당. 범 가죽이 걸린 말뚝 울타리 안에, 두 무리가 서로 노려보고 있었다.','bg_tigerring'],
       ['@sfx','arenachant'],
       ['sys','한쪽에는 부축을 받는 늙은 족장 한범. 다른 쪽에는 얼굴에 붉은 발톱 자국을 그린 남자. 눈이 보랏빛으로 번뜩인다.','bg_tigerring'],
       ['pibaltop','형님은 한나라 술 한 잔에 쓰러졌소. 그런 범을 누가 따르겠소? 피의 마당의 법대로, 족장 자리를 내놓으시오!','bg_tigerring'],
       ['tchief','(숨을 몰아쉬며) …피발톱. 그 술을 가져온 게 누구였는지, 범 부족이 모를 줄 아느냐.','bg_tigerring'],
       ['pibaltop','(웃으며) 증거는? …곰 부족 손님들도 왔군. 마침 잘됐다. 손님들까지 피의 마당에 세워라!','bg_tigerring'],
       ['leon','족장님은 우리가 지킨다. 피발톱, 네 상대는 우리다!']],
  post:[['sys','돌주먹이 쓰러지자 피발톱 무리가 마당 밖으로 물러났다. 피발톱이 멀리서 이를 드러냈다.','bg_tigerring'],
        ['pibaltop','오늘은 물러나지. 하지만 피의 마당은 끝나지 않았다, 형님.','bg_tigerring'],
        ['sys','그때, 울타리 위로 한 남자가 뛰어내렸다. 범 무늬 머리띠, 어깨에 걸친 범 가죽, 손에는 청동 도끼.','bg_tigerring'],
        ['gangho','…늦었다. 사냥터에서 연기를 보고 달려왔는데. (주원을 보고) 곰 꼬마.','bg_tigerring'],
        ['leon','강호!','bg_tigerring'],
        ['gangho','(도끼를 들어 주원을 가리키며) 석 달 동안 소식 한 번 없더니, 왕을 죽인 역적이 됐다고? 범 부족은 말로 믿지 않는다. 내일 아침, 이 마당에서 나와 겨뤄라. 혼자서.','bg_tigerring'],
        ['@aff',{yeonhwa:1,elia:1}]]},
 b8_4:{...AGE8,mul:[1.6,1.7],name:'강호와 결투',map:'m_tigerring',snow:1,story:1,node:[1280,640],enemyLv:21,count:1,start:'ringB8',bgm:'duel',extraGroups:['ch3'],heroesOnly:true,soloLeon:true,
  objective:'주원 혼자 강호와 겨루세요 — 동료와 병사는 울타리 밖에서 지켜봐요',win:'boss',
  groups:[{at:[860,520],aggro:9999,captain:{cls:'gh_duel',name:'범 부족 전사 강호',hp:3.6,atk:.72,sheet:'g_gangho',pt:'p_gangho',scale:1.3,mh:'sweep'},units:[]}],
  barks:[{at:'start',who:'gangho',text:'봐주지 마라, 곰 꼬마! 봐주면 그걸로 너를 못 믿는다!'},{at:'boss66',who:'gangho',text:'범의 포효다! 버텨 봐라!'},
         {at:'boss33',who:'gangho',text:'크하하! 이거다! 설산의 그 곰이다!'}],
  pre:[['sys','이튿날 아침. 피의 마당 울타리 밖에 범 부족 사람들이 빙 둘러섰다. 북소리가 울린다.','bg_tigerring'],
       ['@sfx','arenachant'],
       ['sera','(울타리 밖에서) 정말 혼자 갈 거야?','bg_tigerring'],
       ['leon','범 부족의 법이야. 그리고… 강호한테는 말보다 이게 빨라.','bg_tigerring'],
       ['gangho','(도끼를 어깨에 메고) 왕을 죽였냐고 묻지 않겠다. 도끼를 맞대 보면 안다. 거짓말하는 놈의 손은 떨리거든.','bg_tigerring'],
       ['leon','(언월도를 고쳐 쥐며) 그럼 끝까지 떨지 않으마.'],
       ['sys','결투 — 주원 혼자 출전해요. 동료와 병사는 이번 전투에 나가지 않아요.']],
  post:[['sys','강호의 도끼가 눈 위에 떨어졌다. 강호가 무릎을 꿇은 채 크게 웃었다.','bg_tigerring'],
        ['gangho','하하하! 손이 안 떨려. 처음부터 끝까지. …역적의 손이 아니다.','bg_tigerring'],
        ['leon','(손을 내밀며) 부루왕을 죽인 건 한음과 왕지다. 그리고 왕지가 여기까지 왔어.','bg_tigerring'],
        ['gangho','(손을 잡고 일어서며) 알아. 그 술도 왕지 상단이 가져왔지. 증거가 없어서 피발톱 놈을 못 쳤을 뿐이야.','bg_tigerring'],
        ['gangho','곰 꼬마, 아니 주몽이라 했나. 범 부족의 마음을 얻고 싶으면 하나 더 해라. 내일 겨울 사냥 시합이 있다. 거기서 범 부족 사냥꾼들보다 큰 짐승을 잡아 봐.','bg_tigerring'],
        ['@sfx','tigerroar'],
        ['@choice','b8_duel','강호에게 뭐라고 할까?',[['형제의 도끼, 다시 믿겠다',{aff:{oi:1,danhwa:1}}],['사냥이라면 우리 하윤이 있지',{aff:{hayun:2}}]]]]},
 b8_5:{...AGE8,mul:MB8,name:'범 부족 사냥',map:'m_hunt',snow:1,story:1,node:[560,900],enemyLv:21,count:2,start:'huntSW',bgm:'gaema',extraGroups:['ch3'],
  objective:'겨울 사냥 시합 — 범 부족 사냥꾼들과 함께 고원의 짐승을 모두 사냥하세요 (마지막에 큰곰이 나와요)',win:'allDead',
  allies:[{at:[400,900],captain:{cls:'tg_archer',name:'범 부족 사냥꾼 다래',key:'huntress',hp:5,atk:1.1,pt:'p_huntress',scale:1.2},units:['tg_archer','tg_archer','tg_spear'],_k:'huntress'}],
  groups:[{at:[615,479],aggro:9999,units:['sn_wolf','sn_wolf','sn_wolf','sn_wolf']},{at:[1367,383],aggro:9999,units:['sn_yeti','sn_wolf','sn_wolf']},
          {at:[889,752],delay:16,units:['sn_yeti','sn_yeti','sn_wolf']},{at:[752,239],delay:30,units:['sn_wolf','sn_wolf','sn_bear']},
          {at:[1367,383],delay:44,captain:{cls:'sn_bear',name:'개마고원의 외눈 큰곰',hp:4.4,atk:1.2,scale:1.45},units:['sn_wolf','sn_wolf']}],
  barks:[{at:'start',who:'huntress',text:'규칙은 하나! 큰 짐승을 잡은 쪽이 이긴다. 곰 부족, 질 생각 하지 마!'},{at:16,who:'hayun',text:'(활시위를 당기며) 눈 도깨비는 겨드랑이가 약해요!'},
         {at:30,who:'gangho',text:'큰곰 발자국이다! 저건 범 부족 사냥꾼도 셋이 붙어야 잡는다!'},{at:44,who:'huntress',text:'외눈 큰곰이야! 십 년 동안 아무도 못 잡은 놈!'}],
  pre:[['sys','겨울 사냥 시합 날. 범 부족 사냥꾼들과 주몽 일행이 눈 덮인 사냥터에 나란히 섰다.','bg_gaemaup'],
       ['@sfx','tigerhorn'],
       ['gangho','사냥 시합은 범 부족의 잔치다. 큰 짐승을 잡아 오는 자의 말을 부족이 듣는다. 족장 자리도 원래 이렇게 정했지.','bg_gaemaup'],
       ['hayun','(눈을 반짝이며) 사냥이라면 자신 있어요. 하랑에서도 제가 제일 먼저 멧돼지를 잡았거든요.','bg_gaemaup'],
       ['huntress','하랑 꼬마 사냥꾼? 좋아, 붙어 보자!']],
  post:[['sys','외눈 큰곰이 쓰러졌다. 범 부족 사람들이 함성을 지르며 큰곰 둘레로 몰려왔다.','bg_gaemaup'],
        ['huntress','(숨을 몰아쉬며) …졌다. 외눈 큰곰을 잡은 건 곰 부족이야.','bg_gaemaup'],
        ['gangho','(큰곰 이빨 하나를 뽑아 주원에게 건네며) 범 부족의 법이다. 큰 짐승을 잡은 자의 말을 듣는다. …말해 봐. 무엇을 원하나.','bg_gaemaup'],
        ['leon','동맹. 한나라를 막을 때까지, 범 부족과 곰 부족이 다시 한 깃발 아래 서는 것.','bg_gaemaup'],
        ['gangho','(고개를 끄덕이며) 내 마음은 정했다. 하지만 부족을 움직이려면 족장님이 일어나셔야 해. 그리고 그 술의 정체를 밝혀야지.','bg_gaemaup'],
        ['@aff',{hayun:2,mari:1}]]},
 b8_6:{...AGE8,mul:MB8,name:'한나라 상단의 매수',map:'m_snowcamp',tint:'night',snow:1,story:1,node:[1360,540],enemyLv:22,count:2,start:'campC',bgm:'tigerwar',extraGroups:['ch3'],
  objective:'밤에 왕지 상단의 야영지를 덮쳐 매수 현장을 잡으세요 — 상단 우두머리를 쓰러뜨리면 이겨요',win:'allDead',
  groups:[{at:[1196,649],aggro:9999,units:['wm_sabre','wm_sabre','wm_xbow']},{at:[410,889],aggro:9999,units:['wm_brute','wm_fire','rc_spear']},
          {at:[1299,219],delay:16,units:['wm_xbow','wm_xbow','rc_archer']},{at:[855,1012],delay:30,units:['rc_axe','rc_axe','wm_brute','wm_fire']},
          {at:[1196,649],delay:44,captain:{cls:'wm_brute',name:'왕지 상단 고원 우두머리',hp:3.8,atk:1.2,scale:1.3},units:['wm_brute','wm_xbow','rc_shaman']}],
  barks:[{at:'start',who:'merc',text:'범 놈들 손님이다! 술 상자부터 지켜!'},{at:16,who:'mari',text:'(상자를 열며) 이거야! 보라색 술! 상자마다 흑요석 조각이 들었어!'},
         {at:30,who:'gangho',text:'피발톱 놈 무리가 상단을 지키고 있다고? …이제 증거는 충분하다.'},{at:44,who:'merc',text:'우두머리님! 저것들이 장부를 봤습니다!'}],
  pre:[['sys','그날 밤. 마리와 강호가 고원 아래 한나라 상단 야영지를 살피고 돌아왔다.','bg_snowcamp'],
       ['mari','천막 여섯 개. 낮엔 소금이랑 비단을 팔고, 밤엔 술 상자를 마을로 날라. 받는 사람은… 피발톱 무리야.','bg_snowcamp'],
       ['gangho','(이를 갈며) 형님한테 바친 술도 저 천막에서 나왔겠지.','bg_snowcamp'],
       ['hyeopbo','매수 장부가 있을 겁니다. 장사꾼은 뇌물도 장부에 적지요. 소서노 마님 말씀처럼, 셈은 정확하니까.','bg_snowcamp'],
       ['leon','장부와 술 상자. 둘 다 가지고 돌아간다.']],
  post:[['sys','야영지가 조용해졌다. 우두머리의 천막에서 죽간 장부와 보라빛 술 상자가 나왔다.','bg_snowcamp'],
        ['@sfx','winepour'],
        ['hyeopbo','(장부를 읽으며) "범 부족 피발톱에게 흑요석 술 서른 독, 은 백 냥. 대가는 족장 자리를 얻은 뒤 고원 길을 열어 줄 것." …도장은 왕지 상단입니다.','bg_snowcamp'],
        ['gangho','(장부를 움켜쥐며) 고원 길… 한나라 군대가 개마고원을 넘는 길이다. 피발톱 이놈, 부족을 팔았어!','bg_snowcamp'],
        ['yeonhwa','(술 냄새를 맡고 얼굴을 찡그리며) 이 술… 마시면 처음엔 힘이 솟고, 오래 마시면 정신이 흑요석에 먹혀요. 족장님이 쓰러지신 이유예요.','bg_snowcamp'],
        ['@aff',{mari:1,hyeopbo:1,yeonhwa:1}]]},
 b8_7:{...AGE8,mul:MB8,name:'흑요석 술',map:'m_tvillage',tint:'night',snow:1,story:1,node:[860,520],enemyLv:22,count:2,start:'vgate',bgm:'tigerwar',extraGroups:['ch3'],
  objective:'흑요석 술에 취해 날뛰는 범 전사들을 제압하세요 — 흑요석 무당을 먼저!',win:'allDead',
  groups:[{at:[786,355],aggro:9999,units:['ho_axe','ho_axe','ho_spear']},{at:[1025,752],aggro:9999,units:['ho_archer','ho_archer','rc_shaman']},
          {at:[615,649],delay:16,units:['ho_brute','ho_axe','ho_spear']},{at:[1230,479],delay:30,units:['rc_shaman','ho_axe','ho_archer']},
          {at:[889,991],delay:44,captain:{cls:'ho_brute',name:'술에 먹힌 장사 왕발',hp:3.4,atk:1.1,scale:1.35},units:['ho_brute','ho_spear']}],
  barks:[{at:'start',who:'drunk8',text:'(비틀거리며) 더… 더 줘… 피발톱 님의 술을…!'},{at:16,who:'elia',text:'다치게 하지 말아요! 저 사람들, 자기 뜻이 아니에요!'},
         {at:30,who:'yeonhwa',text:'흑요석 무당이 북을 쳐서 술기운을 부추기고 있어요! 무당부터!'},{at:44,who:'gangho',text:'왕발! 정신 차려라! 나다, 강호다!'}],
  pre:[['sys','마을로 돌아온 밤. 큰 집에서 잔치가 벌어지고 있었다. 피발톱이 공짜 술을 돌린 것이다.','bg_obsidianfeast'],
       ['@sfx','winepour'],
       ['sys','갑자기 술잔이 깨지는 소리. 술을 마신 전사들의 눈이 하나둘 보랏빛으로 물든다.','bg_obsidianfeast'],
       ['drunk8','(으르렁거리며) 곰 부족… 피발톱 님이 그랬다… 곰 부족이 족장님을 독살했다고…','bg_obsidianfeast'],
       ['gangho','(술독을 걷어차며) 정신 차려! 이 술이 독이야!','bg_obsidianfeast'],
       ['leon','죽이지 마라! 쓰러뜨리기만 해. 술이 깨면 돌아온다!']],
  post:[['sys','쓰러진 전사들이 눈 위에서 끙끙 앓는다. 보랏빛이 눈에서 천천히 빠져나간다.','bg_tigervil'],
        ['elia','(전사의 이마에 손을 얹으며) 열이 내려요. 흑요석 기운이 빠져나가고 있어요.','bg_tigervil'],
        ['tshaman','(지팡이를 짚고 다가오며) 산군 사당의 정화수라면 족장님도 깨어나실 수 있소. 하지만 피발톱이… 사당으로 갔소.','bg_tigervil'],
        ['gangho','사당을 더럽히면 정화수도 끝이다. 그 전에—','bg_tigervil'],
        ['@sfx','villagefire'],
        ['huntress','(달려오며) 마을에 불이야! 피발톱 무리가 집집마다 불을 지르고 있어!','bg_tigervil'],
        ['@aff',{elia:1,yeonhwa:1}]]},
 b8_8:{...AGE8,mul:MB8,name:'범 부족 내전',map:'m_tvfire',snow:1,story:1,node:[760,430],enemyLv:22,count:2,start:'tvfireB8',bgm:'tigerwar',extraGroups:['ch3'],
  objective:'불타는 마을에서 피발톱 친위대를 물리치세요 — 강호와 함께 싸워요',win:'allDead',
  allies:[GANGHO8([700,820],['tg_axe','tg_axe','tg_spear','tg_archer'])],
  groups:[{at:[820,546],aggro:9999,units:['rc_axe','rc_axe','rc_spear','rc_chain']},{at:[1250,620],aggro:9999,units:['rc_archer','rc_archer','rc_shaman']},
          {at:[700,260],delay:16,units:['rc_tiger','rc_tiger','rc_berserk']},{at:[420,700],delay:30,units:['rc_axe','rc_chain','rc_shaman','ho_brute']},
          {at:[820,546],delay:44,captain:{cls:'rc_tiger',name:'피발톱의 흑범 잿빛이',hp:4,atk:1.2,scale:1.4},units:['rc_tiger','rc_berserk','rc_archer']}],
  barks:[{at:'start',who:'gangho',text:'범 부족끼리 도끼를 맞대게 될 줄은… 하지만 오늘은 해야 한다!'},{at:16,who:'kasha',text:'검은 범이다! 기병처럼 빨라, 옆구리를 조심해!'},
         {at:30,who:'sera',text:'불 속에 아이들이 있어! 마리, 오른쪽 집!'},{at:44,who:'redclaw',text:'잿빛이가 풀렸다! 다 물어뜯어라!'}],
  pre:[['sys','범 부족 마을이 불타고 있었다. 눈 내리는 밤하늘로 불티가 솟구친다.','bg_tvfire'],
       ['@sfx','villagefire'],
       ['pibaltop','(멀리 지붕 위에서) 늙은 범을 따르는 자는 집도 없다! 피발톱을 따르는 자만 이 겨울을 넘긴다!','bg_tvfire'],
       ['gangho','(도끼를 쥔 손이 떨리며) …숙부. 당신이 내게 처음 도끼를 쥐여 줬잖아.','bg_tvfire'],
       ['leon','(강호 곁에 서며) 강호. 숙부가 아니라 흑요석이 하는 짓이다. 우리가 같이 간다.','bg_tvfire'],
       ['gangho','(고개를 들며) …그래. 범 부족 전사들아, 강호를 따르라! 마을을 지킨다!']],
  post:[['sys','흑범 잿빛이가 쓰러지자 피발톱 친위대가 흩어졌다. 불길이 잦아든다.','bg_tvfire'],
        ['huntress','아이들은 모두 무사해. 집은 다시 지으면 돼.','bg_tvfire'],
        ['tshaman','(산 위를 가리키며) 사당 쪽에 보랏빛 연기가! 피발톱의 무당들이 산군의 제단을 더럽히고 있소!','bg_tvfire'],
        ['gangho','정화수가 더럽혀지면 형님은 영영 못 일어나신다. 주몽, 사당으로!','bg_tvfire'],
        ['@aff',{sera:1,kasha:1,mari:1}]]},
 b8_9:{...AGE8,mul:MB8,name:'산군 사당 지키기',map:'m_summit',snow:1,story:1,node:[890,190],enemyLv:22,count:2,start:'summitS',bgm:'tigerwar',survive:120,surviveTxt:'정화수를 길어 낼 때까지',extraGroups:['ch3'],
  objective:'120초 동안 버티세요 — 큰무녀가 산군 사당에서 정화수를 길어 낼 때까지 지켜요 (큰무녀가 쓰러지면 져요)',win:'survive',protectKey:'tshaman',
  allies:[{at:[1150,420],captain:{cls:'tg_shaman',name:'범 부족 큰무녀',key:'tshaman',hp:7,atk:.8,pt:'p_tshaman',scale:1.25},units:['tg_shaman','tg_spear'],_k:'tshaman'},GANGHO8([980,560],['tg_axe','tg_archer'])],
  groups:[{at:[420,560],aggro:9999,units:['rc_shaman','rc_shaman','rc_axe']},{at:[860,880],aggro:9999,units:['rc_spear','rc_spear','rc_archer']},
          {at:[420,560],delay:20,units:['rc_tiger','rc_axe','rc_shaman']},{at:[860,880],delay:40,units:['rc_berserk','rc_chain','rc_archer','rc_archer']},
          {at:[420,560],delay:60,units:['rc_shaman','rc_shaman','rc_tiger','rc_tiger']},{at:[860,880],delay:80,units:['rc_berserk','rc_axe','rc_axe','rc_shaman']},
          {at:[600,700],delay:100,captain:{cls:'rc_shaman',name:'흑요석 큰무당 검은방울',hp:3.6,atk:1.2,scale:1.35},units:['rc_shaman','rc_berserk','rc_tiger']}],
  barks:[{at:'start',who:'tshaman',text:'산군이시여… 더러워진 물을 다시 맑게 하소서…'},{at:20,who:'yeonhwa',text:'흑요석 무당들이 사당 쪽으로 독 구슬을 던져요! 막아요!'},
         {at:60,who:'gangho',text:'(도끼를 휘두르며) 산군의 사당이다! 한 걸음도 못 들어온다!'},{at:100,who:'redclaw',text:'검은방울 님이다! 정화수 그릇을 깨뜨려라!'}],
  pre:[['sys','설산 꼭대기. 고인돌처럼 선 산군의 사당 앞에, 보랏빛 연기가 피어오르고 있었다.','bg_baekho'],
       ['@sfx','obsidiancrack'],
       ['tshaman','정화수는 사당 바위 틈에서 한 방울씩 솟소. 그릇이 찰 때까지 시간이 걸리오.','bg_baekho'],
       ['leon','(사당을 올려다보며) …설산에서 백호를 만난 곳이다. 여기서 또 싸우게 될 줄은.','bg_baekho'],
       ['gangho','산군께서 보고 계신다. 범 부족과 곰 부족이 함께 사당을 지키는 걸.','bg_baekho'],
       ['sys','버티기 — 120초 동안 큰무녀를 지키세요.']],
  post:[['sys','큰무녀의 그릇에 맑은 물이 가득 찼다. 그 순간, 사당 위에서 하얀 범의 그림자가 스쳐 지나갔다.','bg_baekho'],
        ['@sfx','tigerroar'],
        ['tshaman','(눈물을 흘리며) 산군께서 답하셨소…!','bg_baekho'],
        ['gangho','(사당 뒤 절벽 동굴을 노려보며) 피발톱은 저 동굴로 갔다. 흑요석 제단이 있는 곳.','bg_baekho'],
        ['leon','끝을 내자. 정화수는 큰무녀님께 맡기고.','bg_baekho'],
        ['@aff',{yeonhwa:1,wolha:1,elia:1}]]},
 b8_10:{...AGE8,mul:[2.4,2.45],name:'타락한 족장 피발톱',map:'m_redden',snow:1,story:1,node:[1440,250],enemyLv:22,bossLv:24,count:2,start:'reddenB8',bgm:'pibaltopbgm',extraGroups:['ch3'],
  objective:'피발톱을 쓰러뜨리세요 — ① 쌍발톱 연격(붉은 선) ② 흑범 소환·독안개(보라 원 피하기, 흑요석 무당이 지키는 동안 피해 감소) ③ 흑요석 광폭 — 피 발톱 회오리',win:'bossDead',
  allies:[GANGHO8([1000,960],['tg_axe','tg_axe','tg_archer','tg_spear'])],
  groups:[{at:[860,560],aggro:700,captain:{cls:'pibaltop',name:'타락한 족장 피발톱',hp:4.9,atk:1.2,sheet:'g_pibaltop',pt:'p_pibaltop',scale:1.32},units:['rc_berserk']},
          {at:[480,620],aggro:300,units:['rc_axe','rc_axe','rc_shaman']},{at:[1260,620],aggro:300,units:['rc_tiger','rc_archer','rc_archer']},
          {at:[480,620],delay:30,units:['rc_shaman','rc_chain','rc_spear']},{at:[1260,620],delay:30,units:['rc_tiger','rc_berserk','rc_archer']}],
  barks:[{at:'start',who:'pibaltop',text:'흑요석이 말해 주더군. 범 부족의 왕은 곰도 늙은 범도 아닌, 피발톱이라고!'},{at:'boss66',who:'pibaltop',text:'나와라, 잿빛이의 형제들아! 보라 안개 속에서 물어뜯어라!'},
         {at:'boss33',who:'pibaltop',text:'크아아…! 흑요석이… 더 달라고 한다…!'},{at:'boss15',who:'gangho',text:'숙부! 이제 그만 쉬시오!'}],
  pre:[['sys','절벽 아래 동굴 앞. 검은 흑요석 바위로 쌓은 제단이 보랏빛으로 맥박치고 있었다. 범 해골이 꽂힌 말뚝들 사이로 피발톱이 돌아섰다.','bg_redden'],
       ['@sfx','obsidiancrack'],
       ['pibaltop','(양손의 쇠발톱을 비비며) 강호. 네게 처음 도끼를 쥐여 준 게 누구였지? 그런데 곰 새끼 편에 서서 숙부에게 도끼를 겨눠?','bg_redden'],
       ['gangho','그 도끼로 범 부족을 지키라고 했지. 한나라에 팔라고는 안 했어!','bg_redden'],
       ['pibaltop','팔다니? 한나라는 힘이다. 흑요석은 더 큰 힘이고. 늙은 형님은 그걸 몰랐다. (눈이 번쩍이며) 너희도 곧 알게 될 거다!','bg_redden'],
       ['leon','강호, 같이 간다. 네 숙부를 흑요석에게서 데려오자.','bg_redden'],
       ['@sfx','tigerroar']],
  post:[['sys','피발톱이 무릎을 꿇었다. 쇠발톱이 눈 위에 떨어지고, 목에 건 흑요석 조각들이 하나둘 금이 가며 부서진다.','bg_redden'],
        ['@sfx','obsidiancrack'],
        ['pibaltop','(보랏빛이 빠진 눈으로) …강호야. 형님은… 형님은 살아 계시냐.','bg_redden'],
        ['gangho','(숙부를 부축하며) 살아 계시오. 정화수가 있소. …숙부도 살아서 갚으시오.','bg_redden'],
        ['sys','사흘 뒤. 정화수를 마신 족장 한범이 자리에서 일어났다.','bg_tigerhall'],
        ['tchief','(범 가죽 의자에 앉아) 범 부족은 은혜를 잊지 않는다. 곰 부족의 아들 주몽, 범 부족은 한나라를 막을 때까지 너와 한 깃발 아래 서겠다.','bg_tigerhall'],
        ['leon','고맙습니다, 족장님. 산채로 돌아가면 범의 깃발도 함께 걸겠습니다.','bg_tigerhall'],
        ['tchief','그리고 하나 더. (강호를 돌아보며) 이 녀석을 데려가라. 범 부족 최고의 도끼다. 네 곁에서 한나라 놈들 목을 직접 세어 오라고 해라.','bg_tigerhall'],
        ['gangho','(도끼를 어깨에 메고 씩 웃으며) 들었지, 주몽? 오늘부터 네 도끼다. 대신 사냥 시합은 다시 한다. 다음엔 내가 이긴다.','bg_tigerhall'],
        ['@sfx','tigerhorn'],
        ['sys','강호가 동료로 합류했어요!','bg_tigerhall'],
        ['@choice','b8_join','강호를 맞이하며 뭐라고 할까?',[['범의 도끼, 반갑다 형제여',{aff:{oi:1,danhwa:1}}],['다음 사냥도 우리가 이긴다',{aff:{hayun:1,mari:1}}]]],
        ['sys','2장 8막 「범의 결투」 완료!\n범 부족과 다시 손을 잡고, 흑요석에 물든 피발톱을 쓰러뜨렸습니다. 강호가 동료가 되었어요.\n9막 「아라의 결심」은 준비 중이에요. 보조 전투로 계속 장수와 병사를 키울 수 있어요.','bg_tigerhall']]},
 s_b8_hunt:{...AGE8,mul:MB8,name:'설원 사냥',map:'m_hunt',snow:1,side:1,unlock:'b8_5',node:[400,1000],enemyLv:21,count:2,start:'huntSW',bgm:'gaema',extraGroups:['ch3'],
  objective:'고원의 짐승을 사냥해 겨울 양식을 모으세요',win:'allDead',
  groups:[{at:[615,479],aggro:280,units:['sn_wolf','sn_wolf','sn_wolf']},{at:[1367,383],aggro:280,units:['sn_yeti','sn_yeti','sn_wolf']},
          {at:[889,752],delay:18,units:['sn_bear','sn_wolf','sn_wolf']}],
  pre:[['gangho','범 부족은 겨울에 사냥으로 산다. 같이 가자, 곰 꼬마.']],post:[['sys','사냥을 마쳤다. 범 부족 마을에 고기 굽는 냄새가 퍼진다.']]},
 s_b8_patrol:{...AGE8,mul:MB8,name:'산길 순찰',map:'m_gaemaup',snow:1,side:1,unlock:'b8_6',node:[330,560],enemyLv:22,count:2,start:'gaemaB8',bgm:'gaema',extraGroups:['ch3'],
  objective:'고원 산길로 숨어드는 한나라 상단 용병과 피발톱 잔당을 몰아내세요',win:'allDead',
  groups:[{at:[620,640],aggro:300,units:['wm_sabre','wm_sabre','rc_archer']},{at:[820,220],aggro:300,units:['rc_axe','rc_spear','wm_xbow']},
          {at:[1250,230],delay:18,units:['rc_tiger','wm_brute','rc_shaman']}],
  pre:[['huntress','산길에 낯선 발자국이 또 생겼어. 순찰을 돌자.']],post:[['huntress','깨끗해졌어. 이제 고원 길은 범 부족이 지킨다.']]},
});
const B8_IDS=['b8_1','b8_2','b8_3','b8_4','b8_5','b8_6','b8_7','b8_8','b8_9','b8_10'];
B8_IDS.forEach(id=>{BATTLES[id].story=1});
['s_b8_hunt','s_b8_patrol'].forEach(id=>{BATTLES[id].side=true});
CHAPTERS.push({jang:2,no:8,name:'범의 결투',map:'map_b8',hub:[130,1060],age:'prime',story:B8_IDS.slice(),side:['s_b8_hunt','s_b8_patrol'],extraGroups:['ch3']});
if(typeof ACT_BOSS!=='undefined')ACT_BOSS.add('b8_10');
(function(){if(typeof lvAtIdx!=='function')return;const base=170;
  B8_IDS.forEach((id,s)=>{BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+s))});BATTLES.b8_10.bossLv=BATTLES.b8_10.enemyLv+2;
  ['s_b8_hunt','s_b8_patrol'].forEach(id=>BATTLES[id].enemyLv=Math.max(1,lvAtIdx(base+5)-1))})();
(function(){const p=BATTLES.b7_10&&BATTLES.b7_10.post;if(p){const l=p[p.length-1];if(l&&/준비 중/.test(l[1]))l[1]=l[1].replace(/8막 「범의 결투」는 준비 중이에요\.[^\n]*/,'이어서 8막 「범의 결투」로 가요.')}})();
const _showMapB8=showMap;showMap=function(...a){const r=_showMapB8(...a);try{const ch=CHAPTERS[typeof withTierView==='function'?withTierView(()=>curChapter()):curChapter()];
  if(ch&&ch.jang===2&&ch.no===8&&typeof music==='function')music('gaema')}catch(e){}return r};

/* ---------- 결투: 주원 혼자 (soloLeon) ---------- */
let B8_SOLO=false;
if(typeof depGens==='function'){const _dg=depGens;depGens=function(...a){if(B8_SOLO)return['leon'];return _dg(...a)}}

/* ---------- 아군 대장 연결 · 강호 ---------- */
const _newBattleB8=newBattle;newBattle=function(id){const def=BATTLES[id];B8_SOLO=!!(def&&def.soloLeon);try{_newBattleB8(id)}finally{B8_SOLO=false}if(!W||!def)return;
  for(const u of W.units){if(!u.npcAlly)continue;if(u.bossName==='범 부족 전사 강호')u.npcGen='gangho'}
  if(id==='b8_1'||id==='s_b8_patrol')setTimeout(()=>sfx('plateauwind'),600);if(id==='b8_3'||id==='b8_4')setTimeout(()=>sfx('arenachant'),600);
  if(id==='b8_5')setTimeout(()=>sfx('tigerhorn'),600);if(id==='b8_8')setTimeout(()=>sfx('villagefire'),600);if(id==='b8_10')setTimeout(()=>sfx('tigerroar'),700)};
const _updateB8=update;update=function(dt){_updateB8(dt);try{if(!W||W.over)return;
  for(const u of W.units){if(u.dead||!u.npcAlly||u.npcGen!=='gangho')continue;
    /* 아군 강호: 10초마다 범의 포효 — 주변 적 2.5초 도발, 아군 공격력 +10% */
    u.ghT=(u.ghT==null?4:u.ghT)-dt;if(u.ghT<=0){u.ghT=10;u.skillAnim=.5;sfx('tigerroar');if(IMG.fx_t)spFx('fx_t',1,u.x,u.y-34,170,.7,{a:.85});
      for(const e of W.units)if(!e.dead&&e.team===1&&dist(e,u)<190&&!e.boss){e.tauntT=2.5;e.tauntBy=u}
      for(const a of W.units)if(!a.dead&&a.team===0&&dist(a,u)<240)addBuff(a,'atkPct',10,8,'ghroar')}}
}catch(e){}};
/* 장수 강호의 「범의 포효」(기술2): 주변 적 3초 도발 */
const _useSkill2B8=useSkill2;useSkill2=function(u){const r=_useSkill2B8(u);try{if(r&&u&&u.gen==='gangho'&&W){sfx('tigerroar');if(IMG.fx_t)spFx('fx_t',1,u.x,u.y-34,180,.7,{a:.9});
  for(const e of W.units)if(!e.dead&&e.team!==u.team&&dist(e,u)<200){e.tauntT=3;e.tauntBy=u}}}catch(e){}return r};
/* 합류: 10진도 승리 · 이미 깬 저장은 불러올 때 */
(function(){const _br=battleRewards;battleRewards=function(win){const id=W&&W.bid;const r=_br(win);
    if(win&&id==='b8_10'&&JOIN.gangho&&!(S.joined&&S.joined.includes('gangho')))try{joinGen('gangho')}catch(e){console.error(e)}return r};
  window.addEventListener('load',()=>setTimeout(()=>{try{if(typeof isCleared==='function'&&isCleared('b8_10')&&JOIN.gangho&&!(S.joined&&S.joined.includes('gangho')))joinGen('gangho')}catch(e){}},700));})();

/* ---------- 아이템 ---------- */
(function(){const X=[['x_b8_axe','weapon','sword','범 무늬 청동 도끼',{atkPct:14,armorPen:8,critDmg:8,lifesteal:2},'자루에 범 무늬 천을 감은 청동 도끼. 범 부족 최고의 도끼가 쓰던 것과 같은 틀.',5,[0,0],'icons_b8'],
  ['x_b8_pelt','armor','leather','범 가죽 조끼',{hpPct:11,def:6,eva:3,lowHpRed:5},'범 가죽을 덧댄 가죽 찰갑. 눈보라 속에서도 따뜻하다.',4,[1,0],'icons_b8'],
  ['r_b8_fang','acc','amulet','범 이빨 목걸이',{atkPct:6,crit:4,critDmg:6},'범 부족 사냥꾼이 큰 짐승을 잡을 때마다 하나씩 꿰는 이빨 목걸이.',4,[2,0],'icons_b8'],
  ['r_b8_whisker','acc','norigae','백호 수염 부적',{hpPct:6,dmgRed:4,regen:5},'산군 사당에서 받은 하얀 수염 한 가닥. 붉은 실로 묶었다.',5,[3,0],'icons_b8'],
  ['r_b8_cup','acc','bracelet','흑요석 술잔',{atkPct:12,aspd:6,hpPct:-8},'왕지 상단의 흑요석 술잔. 힘은 솟지만 몸이 상한다.',4,[0,1],'icons_b8'],
  ['x_b8_claw','weapon','dagger','피발톱의 쇠발톱',{atkPct:16,aspd:8,crit:5,lifesteal:3},'세 갈래 칼날이 달린 쇠발톱 장갑. 흑요석 기운은 빠졌지만 날은 여전하다.',5,[1,1],'icons_b8'],
  ['r_b8_horn','acc','amulet','범 부족 사냥 뿔피리',{squadAtk:7,allAtk:2,spd:3},'사냥 시합 날 부는 쇠뿔 피리. 범 부족 사냥꾼들이 따라온다.',4,[2,1],'icons_b8'],
  ['r_b8_claw','acc','norigae','범 발톱 부적',{crit:4,eva:4,counter:3},'가죽 끈에 꿴 범 발톱 하나. 사냥꾼을 지켜 준다.',4,[2,1],'icons_pf']];
  for(const [id,slot,type,name,mods,desc,grade,ic,sh] of X){const B=itemBase(slot,type,19);const m={...mods};
    ITEMS[id]={name,slot,type,grade,price:0,mods:{...B.mods,...m},fixed:m,desc,special:true,ilvl:19,icon:[sh,ic[0],ic[1]]}}})();
CONS.jerky={name:'범 부족 육포',price:200,battle:true,desc:'아군 전체 체력 20% 회복 · 8초 동안 공격속도 +10%'};
CONS.ginseng={name:'고원 산삼',price:320,battle:true,desc:'조종 중인 장수 체력 60% 회복 · 10초 동안 받는 피해 -15%'};
CONS.antidote={name:'해독 약초 다발',price:220,battle:true,desc:'아군 전체 약화(독·저주·감속 등) 풀기 · 체력 10% 회복'};
CONS.snaretrap={name:'쇠 올가미 덫',price:240,battle:true,desc:'가까운 적 무리를 3초 동안 묶고 받는 피해 +10%'};
const B8_CONS_ICO={jerky:['icons_b8',3,1],ginseng:['icons_pf',0,1],antidote:['icons_pf',1,1],snaretrap:['icons_pf',3,1]};
const _iconOfB8=iconOf;iconOf=function(id){return B8_CONS_ICO[id]||_iconOfB8(id)};
const _useConsB8=useCons;useCons=function(id){if(!B8_CONS_ICO[id])return _useConsB8(id);
  if(!W||W.over||(S.cons[id]||0)<=0||W.consCd>0)return false;const C=ctrlGen();if(!alive(C))return false;
  if(id==='jerky'){sfx('heal');if(typeof zoneFx==='function')zoneFx('heal',C.x,C.y,220,1.4,C);
    for(const a of W.units)if(!a.dead&&a.team===0){a.hp=Math.min(a.maxhp,a.hp+a.maxhp*.2);addBuff(a,'aspd',10,8,'jerky')}}
  else if(id==='ginseng'){sfx('heal');W.fx.push({k:'ring',x:C.x,y:C.y-10,t:0,c:'#ffd860',r:160});C.hp=Math.min(C.maxhp,C.hp+C.maxhp*.6);addBuff(C,'dmgRed',15,10,'ginseng')}
  else if(id==='antidote'){sfx('heal');if(typeof zoneFx==='function')zoneFx('heal',C.x,C.y,260,1.4,C);W.fx.push({k:'ring',x:C.x,y:C.y-10,t:0,c:'#e8fff0',r:340});
    for(const a of W.units)if(!a.dead&&a.team===0){a.buffs=a.buffs.filter(b=>!(typeof isBad==='function'&&isBad(b.k,b.v)));a.burnT=0;a.psnT=0;a.poisonT=0;a.hp=Math.min(a.maxhp,a.hp+a.maxhp*.1)}}
  else{const ts=W.units.filter(e=>!e.dead&&e.team===1&&dist(e,C)<240);if(!ts.length)return false;sfx('chainrattle');if(typeof zoneFx==='function')zoneFx('mud',C.x,C.y,200,1.2);
    W.fx.push({k:'ring',x:C.x,y:C.y-10,t:0,c:'#b8b8b8',r:240});for(const e of ts){addBuff(e,'spd',-95,3,'snare8');addBuff(e,'vuln',10,3,'snare8v')}}
  S.cons[id]--;W.consCd=1.2;saveGame();return true};
const B8_GIFT={b8_2:['r_b8_claw'],b8_4:['x_b8_axe'],b8_5:['r_b8_fang','r_b8_horn'],b8_6:['r_b8_cup'],b8_9:['r_b8_whisker'],b8_10:['x_b8_pelt']};
const B8_CONS={b8_1:{jerky:2},b8_5:{jerky:2,snaretrap:2},b8_7:{antidote:3},b8_8:{ginseng:2},s_b8_hunt:{jerky:1},s_b8_patrol:{antidote:1,snaretrap:1}};
const _battleRewardsB8=battleRewards;battleRewards=function(win){const id=W&&W.bid,first=id&&!isCleared(id);const rep=_battleRewardsB8(win);
  if(win&&first&&B8_GIFT[id]){B8_GIFT[id].forEach(it=>{grantItem(it);rep.drops.push('★ '+ITEMS[it].name)});saveGame()}
  if(win&&B8_CONS[id]&&(first||BATTLES[id].side)){for(const k in B8_CONS[id]){S.cons[k]=(S.cons[k]||0)+B8_CONS[id][k];rep.drops.push(`${CONS[k].name} ×${B8_CONS[id][k]}`)}saveGame()}return rep};
window.addEventListener('load',()=>{try{if(typeof SIG_ITEM!=='undefined')SIG_ITEM.b8_10='x_b8_claw'}catch(e){}});

/* ---------- 보스 단계 ---------- */
Object.assign(BP,{
 b8_4:[{n:'범 발톱 도끼질',t:'6초마다 도끼를 크게 휘두르며 달려들어요(붉은 선) — 옆으로 비키세요',charge:{every:6,mul:1.3}},
       {n:'범의 포효',t:'포효와 함께 발밑이 흔들려요(주황 원) — 원 밖으로',charge:{every:5,mul:1.35},zones:{every:7,n:2,r:90,mul:.9,col:'#ff9a3a',fx:['fx_t',1]}},
       {n:'백호의 도끼',t:'끝까지 간다 — 돌격이 빨라지고 6초마다 도끼 회오리(주황 원 2곳)',berserk:1,charge:{every:4.5,mul:1.4},zones:{every:6,n:2,r:95,mul:.95,col:'#ffb04a',fx:['fx_t',0]}}],
 b8_10:[{n:'쌍발톱 연격',t:'6초마다 두 손의 쇠발톱으로 파고들며 할퀴어요(붉은 선) — 옆으로 비키세요',charge:{every:6,mul:1.5}},
        {n:'흑범 · 독안개',t:'흑요석 무당 둘이 지키는 동안 받는 피해 70% 감소 — 무당부터! 8초마다 보라 독안개 3곳(밟으면 중독)',summon:{every:15,list:['rc_tiger','rc_shaman','rc_axe'],max:4},guard:{cls:'rc_shaman',n:2},zones:{every:8,n:3,r:88,mul:1.0,col:'#9a4ad8',poison:1,fx:['fx_t',3]}},
        {n:'흑요석 광폭',t:'광폭 — 돌격이 빨라지고, 7초마다 발밑에 피 발톱 자국이 생겨요(붉은 원)',berserk:1,charge:{every:5,mul:1.7},zones:{every:7,n:3,r:92,mul:1.0,col:'#e0303a',fx:['fx_t',4]}}],
});
if(typeof Z_SFX!=='undefined'){Z_SFX.b8_10='obsidiancrack';Z_SFX.b8_4='tigerroar'}
BOSS_UNIQ.pibaltop={n:'쌍발톱 연격',d:'흑요석에 물든 쇠발톱으로 눈 깜짝할 새 할퀴어요',g:'🐾'};
const _updateB8b=update;update=function(dt){_updateB8b(dt);try{if(!W||W.over||(W.bid!=='b8_10'&&W.bid!=='b8_4'))return;const B=W.boss;if(!B||B.dead)return;
  if(B.bp&&B.bp.ch&&!B.bp.ch._fx){B.bp.ch._fx=1;sfx(W.bid==='b8_10'?'hit':'axeclash');if(IMG.fx_t)spFx('fx_t',W.bid==='b8_10'?4:0,B.x,B.y-24,190,.6,{a:.9})}
}catch(e){}};
