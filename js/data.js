"use strict";
/* =====================================================================
   다올 전기 — 게임 데이터 (성장 · 스킬트리 · 아이템 · 이벤트 · 상점)
   ===================================================================== */

/* ---------- 병종 (기본 체력은 이전 데모의 2.5배) ---------- */
const CLS={
  sword:{name:'검병',hp:175,atk:12,def:4,rng:24,cd:.9,spd:62,kind:'melee',cost:150},
  archer:{name:'궁병',hp:112,atk:9,def:2,rng:170,cd:1.4,spd:60,kind:'ranged',proj:'arrow',cost:180},
  xbow:{name:'쇠뇌병',hp:120,atk:11,def:3,rng:175,cd:1.7,spd:58,kind:'ranged',proj:'bolt'},
  mage:{name:'주술사',hp:100,atk:15,def:1,rng:150,cd:2.0,spd:55,kind:'ranged',proj:'orb',splash:32,cost:250},
  cav:{name:'기병',hp:238,atk:15,def:5,rng:28,cd:1.0,spd:95,kind:'melee',vsRanged:1.5,cost:300},
  priest:{name:'무녀',hp:112,atk:3,def:2,rng:130,cd:2.2,spd:55,kind:'healer',heal:32,cost:220},
  heavy:{name:'중갑병',hp:312,atk:10,def:9,rng:28,cd:1.1,spd:45,kind:'melee',cost:260},
  banner:{name:'군고수',hp:175,atk:7,def:4,rng:24,cd:1.0,spd:58,kind:'melee',aura:true,cost:280},
  cannon:{name:'투석병',hp:125,atk:22,def:2,rng:190,cd:3.2,spd:46,kind:'ranged',proj:'ball',splash:42},
};
const ROW={daol:{sword:0,archer:1,mage:2,cav:3,priest:4,heavy:5,banner:6},empire:{sword:0,xbow:1,mage:2,cav:3,priest:4,heavy:5,cannon:6}};
const RECRUIT=['sword','archer','mage','cav','priest','heavy','banner'];
const SQUAD_MAX=10;

/* ---------- 장수 ---------- */
const GEN={
  leon:{name:'고주원',title:'하랑 족장의 아들',img:'g_leon',pt:'p_leon',hp:950,atk:28,def:10,rng:36,cd:.75,spd:84,kind:'melee',
    skill:'cleave',skillName:'칠흑 참격',skillCd:10,wtype:'gsword',atype:'plate'},
  sera:{name:'세라',title:'소꿉친구 검사',img:'g_sera',pt:'p_sera',hp:800,atk:24,def:9,rng:28,cd:.7,spd:84,kind:'melee',
    skill:'slash',skillName:'성검 일섬',skillCd:9,wtype:'sword',atype:'plate'},
  yeonhwa:{name:'연화',title:'여우 무녀 책사',img:'g_yeonhwa',pt:'p_yeonhwa',hp:620,atk:16,def:4,rng:150,cd:1.1,spd:76,kind:'ranged',proj:'wind',splash:26,
    skill:'storm',skillName:'홍염 선풍',skillCd:10,wtype:'fan',atype:'cloth'},
  wolha:{name:'월하',title:'요호족 환술사',img:'g_wolha',pt:'p_wolha',hp:560,atk:17,def:4,rng:155,cd:1.0,spd:80,kind:'ranged',proj:'foxfire',splash:22,
    skill:'foxfire',skillName:'여우불',skillCd:9,wtype:'fan',atype:'cloth'},
  elia:{name:'리아',title:'떠돌이 검객',img:'g_elia',pt:'p_elia',hp:860,atk:24,def:9,rng:30,cd:.75,spd:82,kind:'melee',
    skill:'blueslash',skillName:'청광 일섬',skillCd:9,wtype:'sword',atype:'plate'},
  seolhwa:{name:'설화',title:'꽃의 검객',img:'g_seolhwa',pt:'p_seolhwa',hp:720,atk:21,def:6,rng:28,cd:.55,spd:90,kind:'melee',
    skill:'petal',skillName:'화월 검무',skillCd:8,wtype:'sword',atype:'cloth'},
  kasha:{name:'카샤',title:'흑철의 창',img:'g_kasha',pt:'p_kasha',hp:900,atk:27,def:10,rng:36,cd:.85,spd:78,kind:'melee',
    skill:'spin',skillName:'흑철 회전창',skillCd:8,wtype:'spear',atype:'light'},
};
const BASE_PARTY=['leon','sera','yeonhwa'];
const PARTY=BASE_PARTY.slice();
function syncParty(s){PARTY.length=0;PARTY.push(...BASE_PARTY);
  if(s){if(!s.joined)s.joined=(s.flags&&s.flags.kasha&&s.gens.kasha)?['kasha']:[];s.joined.forEach(k=>{if(s.gens[k]&&GEN[k])PARTY.push(k)})}}
const SPEAK={wolha:['월하','p_wolha'],elia:['리아','p_elia'],seolhwa:['설화','p_seolhwa'],gron:['보급관 공손도','p_supply'],belk:['패잔병 대장 위겸','p_remnant'],king:['부루왕','p_king'],leon:['고주원','p_leon'],sera:['세라','p_sera'],yeonhwa:['연화','p_yeonhwa'],kasha:['카샤','p_kasha'],sys:['안내',null]};

/* ---------- 성장 곡선 ---------- */
const GEN_MAX=120, TROOP_MAX=120, PROF_MAX=20;
const STAT_PTS_PER_LV=2, SKILL_PTS_PER_LV=2;
const genNext=l=>60+25*l+3*l*l;          // 장수 다음 레벨까지 경험치
const troopNext=l=>30+12*l+l*l;          // 병사
const profNext=p=>15+10*p;               // 숙련도
// 장수 레벨 성장: 레벨당 체력 +5%, 공격 +3.5%, 방어 +0.3
// 병사 레벨 성장: 레벨당 체력 +8%, 공격 +6%, 방어 +0.4
// 숙련도: 레벨당 공격 +3%, 방어 +3%, 체력 +2% / 5·10레벨에 병종 특성
const PROF_PERK={
  sword:[['공격속도 +10%',{aspd:10}],['주는 피해 +15%',{atkPct:15}]],
  archer:[['사거리 +15%',{rangePct:15}],['공격속도 +20%',{aspd:20}]],
  mage:[['폭발 범위 +20%',{splashPct:20}],['주는 피해 +20%',{atkPct:20}]],
  cav:[['이동속도 +10%',{spd:10}],['원거리·사제 상대 피해 +30%',{vsRangedAdd:.3}]],
  priest:[['치유량 +20%',{healBonus:20}],['치유량 +40%',{healBonus:40}]],
  heavy:[['받는 피해 -8%',{dmgRed:8}],['받는 피해 -15%',{dmgRed:15}]],
  banner:[['사기 오라 +5%p',{auraAdd:5}],['오라 범위 +40%',{auraRange:40}]],
};

/* ---------- 특성(스탯) : 레벨당 3포인트 ---------- */
const STATS=[
  {k:'str',name:'힘',desc:'공격력 +1.5%',mods:{atkPct:1.5}},
  {k:'vit',name:'체력',desc:'최대 체력 +2.5%',mods:{hpPct:2.5}},
  {k:'gua',name:'방어',desc:'방어력 +0.5',mods:{def:.5}},
  {k:'agi',name:'민첩',desc:'공격속도 +1%, 이동속도 +0.5%',mods:{aspd:1,spd:.5}},
  {k:'wis',name:'지력',desc:'스킬 피해 +2%, 재사용 대기 -0.6%',mods:{skillDmg:2,cdr:.6}},
];

/* ---------- 스킬 트리 : 레벨당 5포인트 ----------
   계통 3개 × 단계 5개. 단계별 최대 랭크 5/5/5/5/3, 랭크당 비용 1/2/2/3/4.
   단계 k를 배우려면 그 계통에 (k-1)×5 포인트 이상 투자. 5단계(궁극기)는 장수 Lv10 이상.
   한 계통 완성에 52포인트, 최대 120포인트 → 두 계통 완성 + 한 계통 일부.          */
const TIER_MAX=[5,5,5,5,3], TIER_COST=[1,2,2,3,4], TIER_REQ=[0,5,10,15,20], ULT_LV=10;
const TREES={
  leon:[
    {name:'파괴',nodes:[
      {id:'la1',name:'언월도 숙련',desc:'공격력 +4%',mods:{atkPct:4}},
      {id:'la2',name:'강타',desc:'치명타 확률 +3%',mods:{crit:3}},
      {id:'la3',name:'칠흑 참격 강화',desc:'스킬 피해 +10%',mods:{skillDmg:10}},
      {id:'la4',name:'처형',desc:'체력 30% 이하 적에게 피해 +8%',mods:{execute:8}},
      {id:'la5',name:'흑염 폭주',ult:'frenzy',desc:'[궁극기] 8초간 공격속도 +50%, 공격력 +20%. 랭크당 공격력 +5%, 지속 +1초'}]},
    {name:'수호',nodes:[
      {id:'lb1',name:'강철 육체',desc:'최대 체력 +5%',mods:{hpPct:5}},
      {id:'lb2',name:'철벽',desc:'받는 피해 -2%',mods:{dmgRed:2}},
      {id:'lb3',name:'반격',desc:'근접 공격을 받으면 6% 확률로 반격',mods:{counter:6}},
      {id:'lb4',name:'불굴',desc:'체력 30% 이하일 때 받는 피해 -6%',mods:{lowHpRed:6}},
      {id:'lb5',name:'수호자의 함성',ult:'guard',desc:'[궁극기] 주변 아군 받는 피해 -30%(6초), 체력 15% 회복. 랭크당 회복 +5%, 지속 +1초'}]},
    {name:'통솔',nodes:[
      {id:'lc1',name:'선봉 지휘',desc:'주원 부대 공격력 +3%',mods:{squadAtk:3}},
      {id:'lc2',name:'단련된 부대',desc:'주원 부대 최대 체력 +4%',mods:{squadHp:4}},
      {id:'lc3',name:'강행군',desc:'주원 부대 이동속도 +3%',mods:{squadSpd:3}},
      {id:'lc4',name:'전군 사기',desc:'모든 아군 공격력 +2%',mods:{allAtk:2}},
      {id:'lc5',name:'돌격 나팔',ult:'horn',desc:'[궁극기] 모든 아군 공격·이동속도 +25%(8초). 랭크당 +5%'}]},
  ],
  sera:[
    {name:'검술',nodes:[
      {id:'sa1',name:'검 숙련',desc:'공격력 +4%',mods:{atkPct:4}},
      {id:'sa2',name:'연속 베기',desc:'공격속도 +4%',mods:{aspd:4}},
      {id:'sa3',name:'성검 일섬 강화',desc:'스킬 피해 +10%',mods:{skillDmg:10}},
      {id:'sa4',name:'급소 찌르기',desc:'치명타 확률 +3%, 치명타 피해 +10%',mods:{crit:3,critDmg:10}},
      {id:'sa5',name:'성광 검무',ult:'dance',desc:'[궁극기] 주변 적을 5번 연속 벤다. 랭크당 피해 +20%'}]},
    {name:'기사도',nodes:[
      {id:'sb1',name:'기사의 체력',desc:'최대 체력 +5%',mods:{hpPct:5}},
      {id:'sb2',name:'방패 막기',desc:'받는 피해 -2%',mods:{dmgRed:2}},
      {id:'sb3',name:'생명의 맹세',desc:'준 피해의 2%만큼 회복',mods:{lifesteal:2}},
      {id:'sb4',name:'재생',desc:'매초 최대 체력의 0.4% 회복',mods:{regen:.4}},
      {id:'sb5',name:'성역',ult:'sanct',desc:'[궁극기] 8초간 주변 아군이 매초 체력 3% 회복. 랭크당 +1%'}]},
    {name:'기병 지휘',nodes:[
      {id:'sc1',name:'기사단 훈련',desc:'세라 부대 방어력 +4%',mods:{squadDef:4}},
      {id:'sc2',name:'기병 돌파',desc:'세라 부대 기병 공격력 +6%',mods:{cavAtk:6}},
      {id:'sc3',name:'전열 유지',desc:'세라 부대 최대 체력 +4%',mods:{squadHp:4}},
      {id:'sc4',name:'야전 치료',desc:'세라 부대가 매초 체력 0.2% 회복',mods:{squadRegen:.2}},
      {id:'sc5',name:'기사단 돌격',ult:'charge',desc:'[궁극기] 세라 부대 3초 무적, 이동속도 +50%. 랭크당 무적 +0.5초'}]},
  ],
  yeonhwa:[
    {name:'화염 책략',nodes:[
      {id:'ya1',name:'화염 부채',desc:'공격력 +4%',mods:{atkPct:4}},
      {id:'ya2',name:'화상',desc:'공격이 3초간 매초 공격력의 4% 화상 피해',mods:{burn:4}},
      {id:'ya3',name:'선풍 강화',desc:'스킬 피해 +10%',mods:{skillDmg:10}},
      {id:'ya4',name:'열풍 확산',desc:'폭발 범위 +10%',mods:{splashPct:10}},
      {id:'ya5',name:'적벽의 불',ult:'inferno',desc:'[궁극기] 적이 몰린 곳을 6초간 불바다로 만든다. 랭크당 피해 +20%'}]},
    {name:'바람 책략',nodes:[
      {id:'yb1',name:'순풍',desc:'공격속도 +4%',mods:{aspd:4}},
      {id:'yb2',name:'천리안',desc:'사거리 +4%',mods:{rangePct:4}},
      {id:'yb3',name:'바람 읽기',desc:'재사용 대기 -4%',mods:{cdr:4}},
      {id:'yb4',name:'바람의 장막',desc:'받는 피해 -3%',mods:{dmgRed:3}},
      {id:'yb5',name:'동남풍',ult:'wind',desc:'[궁극기] 10초간 모든 아군 원거리 공격력 +20%, 사거리 +25%. 랭크당 공격력 +8%'}]},
    {name:'군사 운용',nodes:[
      {id:'yc1',name:'궁병 훈련',desc:'연화 부대 공격력 +3%',mods:{squadAtk:3}},
      {id:'yc2',name:'의술',desc:'모든 아군 사제 치유량 +6%',mods:{healBonus:6}},
      {id:'yc3',name:'전리품 관리',desc:'전투 금화 +4%',mods:{goldBonus:4}},
      {id:'yc4',name:'병법 교육',desc:'전투 경험치 +4%',mods:{expBonus:4}},
      {id:'yc5',name:'팔진도',ult:'maze',desc:'[궁극기] 8초간 진 안의 적 이동속도 -50%, 받는 피해 +10%. 랭크당 받는 피해 +10%'}]},
  ],
};
TREES.kasha=[
    {name:'창술',nodes:[
      {id:'ka1',name:'장창 숙련',desc:'공격력 +4%',mods:{atkPct:4}},
      {id:'ka2',name:'긴 창끝',desc:'사거리 +4%, 치명타 확률 +2%',mods:{rangePct:4,crit:2}},
      {id:'ka3',name:'회전창 강화',desc:'스킬 피해 +10%',mods:{skillDmg:10}},
      {id:'ka4',name:'꿰뚫기',desc:'치명타 피해 +12%',mods:{critDmg:12}},
      {id:'ka5',name:'흑철 관통',ult:'pierce',desc:'[궁극기] 바라보는 방향 일직선의 적 모두에게 큰 피해. 랭크당 피해 +25%'}]},
    {name:'흑철',nodes:[
      {id:'kb1',name:'흑철 갑주',desc:'최대 체력 +5%',mods:{hpPct:5}},
      {id:'kb2',name:'창막이',desc:'받는 피해 -2%',mods:{dmgRed:2}},
      {id:'kb3',name:'역습',desc:'근접 공격을 받으면 6% 확률로 반격',mods:{counter:6}},
      {id:'kb4',name:'전장의 숨결',desc:'매초 최대 체력의 0.4% 회복',mods:{regen:.4}},
      {id:'kb5',name:'철벽 진형',ult:'ironwall',desc:'[궁극기] 카샤 부대 받는 피해 -40%(6초), 주변 적 이동속도 -40%. 랭크당 지속 +1초'}]},
    {name:'귀순자',nodes:[
      {id:'kc1',name:'옛 전우',desc:'카샤 부대 공격력 +3%',mods:{squadAtk:3}},
      {id:'kc2',name:'중갑 훈련',desc:'카샤 부대 방어력 +4%',mods:{squadDef:4}},
      {id:'kc3',name:'제국의 전술',desc:'카샤 부대 최대 체력 +4%',mods:{squadHp:4}},
      {id:'kc4',name:'흑철 교관',desc:'모든 아군 공격력 +2%',mods:{allAtk:2}},
      {id:'kc5',name:'귀순의 맹세',ult:'oath',desc:'[궁극기] 모든 아군 공격력 +20%, 체력 10% 회복(8초). 랭크당 공격력 +5%'}]},
];
TREES.seolhwa=[
    {name:'검무',nodes:[
      {id:'ha1',name:'가벼운 검',desc:'공격속도 +4%',mods:{aspd:4}},
      {id:'ha2',name:'꽃잎 베기',desc:'공격력 +4%',mods:{atkPct:4}},
      {id:'ha3',name:'화월 검무 강화',desc:'스킬 피해 +10%',mods:{skillDmg:10}},
      {id:'ha4',name:'춤추는 칼끝',desc:'치명타 확률 +3%, 이동속도 +2%',mods:{crit:3,spd:2}},
      {id:'ha5',name:'화우 검무',ult:'blossom',desc:'[궁극기] 꽃잎 회오리 속에서 주변 적을 8번 연속 벤다. 랭크당 피해 +20%'}]},
    {name:'꽃의 가호',nodes:[
      {id:'hb1',name:'연꽃 마음',desc:'최대 체력 +5%',mods:{hpPct:5}},
      {id:'hb2',name:'꽃잎 장막',desc:'받는 피해 -2%',mods:{dmgRed:2}},
      {id:'hb3',name:'향기로운 바람',desc:'모든 아군 사제 치유량 +6%',mods:{healBonus:6}},
      {id:'hb4',name:'피어나는 생명',desc:'매초 최대 체력의 0.4% 회복',mods:{regen:.4}},
      {id:'hb5',name:'연화 결계',ult:'lotus',desc:'[궁극기] 6초간 주변 아군 받는 피해 -30%, 매초 체력 2% 회복. 랭크당 회복 +1%'}]},
    {name:'낙화',nodes:[
      {id:'hc1',name:'꽃비',desc:'스킬 피해 +4%',mods:{skillDmg:4}},
      {id:'hc2',name:'바람 읽기',desc:'재사용 대기 -3%',mods:{cdr:3}},
      {id:'hc3',name:'흩날리는 잎',desc:'설화 부대 공격력 +4%',mods:{squadAtk:4}},
      {id:'hc4',name:'꽃 지는 밤',desc:'치명타 피해 +12%',mods:{critDmg:12}},
      {id:'hc5',name:'낙화유수',ult:'petalrain',desc:'[궁극기] 적이 몰린 곳에 5초간 검빛 꽃비를 내린다. 랭크당 피해 +20%'}]},
];
TREES.elia=[
    {name:'청광 검술',nodes:[
      {id:'ea1',name:'왕가의 검술',desc:'공격력 +4%',mods:{atkPct:4}},
      {id:'ea2',name:'날카로운 서리',desc:'치명타 확률 +3%',mods:{crit:3}},
      {id:'ea3',name:'청광 일섬 강화',desc:'스킬 피해 +10%',mods:{skillDmg:10}},
      {id:'ea4',name:'얼음 칼날',desc:'치명타 피해 +12%',mods:{critDmg:12}},
      {id:'ea5',name:'청광 대참',ult:'crescent',desc:'[궁극기] 바라보는 쪽으로 아주 넓은 초승달 베기, 맞은 적 3초 둔화. 랭크당 피해 +25%'}]},
    {name:'왕가의 수호',nodes:[
      {id:'eb1',name:'왕녀의 갑주',desc:'최대 체력 +5%',mods:{hpPct:5}},
      {id:'eb2',name:'기사의 맹세',desc:'받는 피해 -2%',mods:{dmgRed:2}},
      {id:'eb3',name:'왕녀의 격려',desc:'모든 아군 공격력 +2%',mods:{allAtk:2}},
      {id:'eb4',name:'근위 지휘',desc:'리아 부대 방어력 +5%',mods:{squadDef:5}},
      {id:'eb5',name:'왕가의 방패',ult:'royalshield',desc:'[궁극기] 주변 아군 2초 무적 후 6초간 받는 피해 -25%. 랭크당 무적 +0.5초'}]},
    {name:'서리 마력',nodes:[
      {id:'ec1',name:'냉기 수련',desc:'스킬 피해 +4%',mods:{skillDmg:4}},
      {id:'ec2',name:'차가운 집중',desc:'재사용 대기 -3%',mods:{cdr:3}},
      {id:'ec3',name:'서리 확산',desc:'폭발 범위 +10%',mods:{splashPct:10}},
      {id:'ec4',name:'얼어붙은 숨결',desc:'공격속도 +4%',mods:{aspd:4}},
      {id:'ec5',name:'빙결 폭풍',ult:'frost',desc:'[궁극기] 적 무리를 3초간 얼려 멈추고 피해. 랭크당 피해 +20%'}]},
];
TREES.wolha=[
    {name:'여우불',nodes:[
      {id:'wa1',name:'푸른 혼',desc:'공격력 +4%',mods:{atkPct:4}},
      {id:'wa2',name:'타오르는 혼',desc:'공격이 3초간 매초 공격력의 4% 화상 피해',mods:{burn:4}},
      {id:'wa3',name:'여우불 강화',desc:'스킬 피해 +10%',mods:{skillDmg:10}},
      {id:'wa4',name:'불꽃 확산',desc:'폭발 범위 +10%, 치명타 확률 +2%',mods:{splashPct:10,crit:2}},
      {id:'wa5',name:'구미호화',ult:'foxnine',desc:'[궁극기] 여우불 9개가 주변 적에게 차례로 날아가 터진다. 랭크당 피해 +25%'}]},
    {name:'환영',nodes:[
      {id:'wb1',name:'흐릿한 모습',desc:'받는 피해 -2%',mods:{dmgRed:2}},
      {id:'wb2',name:'여우걸음',desc:'이동속도 +3%, 공격속도 +2%',mods:{spd:3,aspd:2}},
      {id:'wb3',name:'요호의 생명력',desc:'최대 체력 +6%',mods:{hpPct:6}},
      {id:'wb4',name:'달빛 회복',desc:'매초 최대 체력의 0.4% 회복',mods:{regen:.4}},
      {id:'wb5',name:'환영 분신',ult:'decoy',desc:'[궁극기] 분신 2개를 만들어 8초간 적의 공격을 끌어간다. 랭크당 분신 체력 +30%'}]},
    {name:'홀림',nodes:[
      {id:'wc1',name:'달콤한 향',desc:'재사용 대기 -3%',mods:{cdr:3}},
      {id:'wc2',name:'요호의 눈',desc:'사거리 +4%',mods:{rangePct:4}},
      {id:'wc3',name:'요술 부채',desc:'스킬 피해 +6%',mods:{skillDmg:6}},
      {id:'wc4',name:'홀린 무리',desc:'월하 부대 공격력 +4%',mods:{squadAtk:4}},
      {id:'wc5',name:'매혹의 부채',ult:'charm',desc:'[궁극기] 범위 안 적이 4초간 서로를 공격한다. 랭크당 지속 +0.5초'}]},
];
const ULT={
  frenzy:{name:'흑염 폭주',cd:30},guard:{name:'수호자의 함성',cd:35},horn:{name:'돌격 나팔',cd:35},
  dance:{name:'성광 검무',cd:25},sanct:{name:'성역',cd:35},charge:{name:'기사단 돌격',cd:35},
  inferno:{name:'적벽의 불',cd:30},pierce:{name:'흑철 관통',cd:25},blossom:{name:'화우 검무',cd:28},crescent:{name:'청광 대참',cd:26},foxnine:{name:'구미호화',cd:28},decoy:{name:'환영 분신',cd:35},charm:{name:'매혹의 부채',cd:38},royalshield:{name:'왕가의 방패',cd:40},frost:{name:'빙결 폭풍',cd:32},lotus:{name:'연화 결계',cd:35},petalrain:{name:'낙화유수',cd:32},ironwall:{name:'철벽 진형',cd:35},oath:{name:'귀순의 맹세',cd:35},wind:{name:'동남풍',cd:35},maze:{name:'팔진도',cd:35},
};

/* ---------- 아이템 ----------
   등급: 1 하급 · 2 중급 · 3 상급 (상점) / 4 유니크 · 5 전설 (이벤트 보상, 1개씩)          */
const GRADE=['','하급','중급','상급','유니크','전설'];
const GRADE_COLOR=['','#c9c9c9','#7fd07f','#6fb0ff','#d38cff','#ffb43a'];
const WTYPES={
  gsword:{name:'언월도',who:'주원 · 중장병',mult:1.2,sub:{crit:2,critDmg:4},names:['철 언월도','강철 언월도','흑철 용두 언월도']},
  sword:{name:'장검',who:'세라 · 홍갑 검장 · 남은/흑적 기사',mult:1.0,sub:{aspd:3},names:['기사의 장검','은빛 장검','미스릴 장검']},
  fan:{name:'부채',who:'연화 · 청포 책사',mult:.8,sub:{skillDmg:5},names:['종이 부채','비단 철선','홍옥 철선']},
  spear:{name:'창',who:'카샤 · 홍갑 창장 · 녹갑 삼지창',mult:1.0,sub:{rangePct:4},names:['보병창','강철 장창','흑금 장창']},
  polearm:{name:'장병기',who:'흑금·남금 극장 · 자색 월도장',mult:1.1,sub:{critDmg:8},names:['철극','언월도','흑철 대극']},
  bow:{name:'활',who:'백은 궁장',mult:.9,sub:{rangePct:5},names:['사냥꾼의 활','각궁','용골 장궁']},
  dagger:{name:'쌍단검',who:'쌍단검 무희 · 자은 쌍검장',mult:.8,sub:{aspd:4,crit:2},names:['쌍단도','쌍비수','암영 쌍검']},
  flute:{name:'피리',who:'녹의 · 홍포 악사',mult:.6,sub:{allAtk:1},names:['대나무 피리','흑단 피리','옥피리']},
  brush:{name:'붓',who:'백포 · 남포 · 백청 서예가',mult:.7,sub:{skillDmg:4,cdr:2},names:['수련자의 붓','학자의 붓','신필']},
};
const ATYPES={
  plate:{name:'판금',who:'주원 · 세라 · 흑금 장수',hp:1.1,def:1.4,sub:{},names:['철판 갑옷','강철 판금','흑철 판금']},
  light:{name:'경갑',who:'카샤 · 창·장병기 장수',hp:1.0,def:1.0,sub:{aspd:2},names:['사슬 갑옷','비늘 갑옷','은린 경갑']},
  cloth:{name:'의복',who:'연화 · 악사 · 서예가',hp:.8,def:.6,sub:{skillDmg:4},names:['무명 도포','비단 도포','운문 도포']},
  leather:{name:'가죽',who:'궁장 · 쌍단검 장수',hp:.9,def:.8,sub:{spd:3,crit:1},names:['가죽 경갑','강화 가죽갑','그림자 가죽갑']},
};
const W_ATK=[0,6,14,26,40,60], A_HP=[0,150,350,650,950,1300], A_DEF=[0,2,4,7,10,14];
const W_PRICE=[0,300,1000,2800], A_PRICE=[0,250,900,2500];
const ITEMS={};
function scaleSub(sub,k){const o={};for(const s in sub)o[s]=Math.round(sub[s]*k*10)/10;return o}
for(const [t,d] of Object.entries(WTYPES))for(let g=1;g<=3;g++)
  ITEMS[`w_${t}${g}`]={name:d.names[g-1],slot:'weapon',type:t,grade:g,price:W_PRICE[g],mods:{atk:Math.round(W_ATK[g]*d.mult),...scaleSub(d.sub,g)}};
for(const [t,d] of Object.entries(ATYPES))for(let g=1;g<=3;g++)
  ITEMS[`a_${t}${g}`]={name:d.names[g-1],slot:'armor',type:t,grade:g,price:A_PRICE[g],mods:{hp:Math.round(A_HP[g]*d.hp),def:Math.round(A_DEF[g]*d.def),...scaleSub(d.sub,g)}};
// 유니크 · 전설 (이벤트 전용)
const SPECIAL=[
  ['w_gsword4','흑요 언월도','weapon','gsword',4,{crit:8,execute:10},'칼날에 맹세를 새긴 흑요석 언월도.'],
  ['w_gsword5','곰신의 청룡 언월도','weapon','gsword',5,{crit:10,atkPct:12,skillDmg:15},'곰신이 하랑의 첫 족장에게 내렸다는 용머리 언월도.'],
  ['w_sword4','푸른 서약','weapon','sword',4,{aspd:10,lifesteal:3},'기사의 서약이 깃든 푸른 장검.'],
  ['w_sword5','성검 루미나','weapon','sword',5,{aspd:12,skillDmg:20,lifesteal:4},'빛의 가호를 받은 성검.'],
  ['w_fan4','봉황선','weapon','fan',4,{skillDmg:15,burn:4},'봉황의 깃털로 엮은 철선.'],
  ['w_fan5','천풍선','weapon','fan',5,{skillDmg:25,cdr:10,splashPct:15},'하늘의 바람을 부리는 부채.'],
  ['w_spear4','흑철의 송곳니','weapon','spear',4,{crit:6,rangePct:8},'흑철 제국 창장들에게 전해지는 창.'],
  ['w_spear5','천둥창 브리온','weapon','spear',5,{crit:10,aspd:10,rangePct:10},'벼락을 부르는 전설의 창.'],
  ['w_polearm4','월하 무정','weapon','polearm',4,{critDmg:20,atkPct:6},'달빛 아래 피어난 언월도.'],
  ['w_polearm5','파천극','weapon','polearm',5,{critDmg:30,atkPct:10,execute:10},'하늘을 가른다는 전설의 극.'],
  ['w_bow4','백은 매','weapon','bow',4,{rangePct:10,crit:6},'매처럼 빠른 은빛 활.'],
  ['w_bow5','천랑궁','weapon','bow',5,{rangePct:15,crit:10,aspd:10},'하늘 늑대의 힘줄로 만든 활.'],
  ['w_dagger4','녹엽 쌍인','weapon','dagger',4,{aspd:12,crit:6},'잎사귀처럼 가벼운 쌍검.'],
  ['w_dagger5','월광 쌍인','weapon','dagger',5,{aspd:18,crit:10,lifesteal:3},'달빛을 벼린 쌍검.'],
  ['w_flute4','청룡적','weapon','flute',4,{allAtk:4,healBonus:10},'청룡의 뼈로 깎은 피리.'],
  ['w_flute5','만파식적','weapon','flute',5,{allAtk:7,healBonus:20,dmgRed:5},'모든 파도를 잠재운다는 전설의 피리.'],
  ['w_brush4','묵룡필','weapon','brush',4,{skillDmg:15,cdr:6},'먹으로 용을 그린다는 붓.'],
  ['w_brush5','천서필','weapon','brush',5,{skillDmg:25,cdr:12},'하늘의 글을 쓴다는 붓.'],
  ['a_plate4','흑철 성채갑','armor','plate',4,{dmgRed:6,counter:5},'흑철 요새의 성벽을 녹여 만든 갑옷.'],
  ['a_plate5','용린 판금','armor','plate',5,{dmgRed:10,hpPct:10,regen:.5},'용의 비늘을 이어 붙인 판금.'],
  ['a_light4','흑금 전갑','armor','light',4,{aspd:6,dmgRed:4},'흑철 제국 장수의 전투복.'],
  ['a_light5','천마 경갑','armor','light',5,{aspd:10,spd:8,dmgRed:6},'천마의 갈기로 짠 경갑.'],
  ['a_cloth4','홍련 도포','armor','cloth',4,{skillDmg:12,cdr:6},'붉은 연꽃을 수놓은 도포.'],
  ['a_cloth5','천의무봉','armor','cloth',5,{skillDmg:20,cdr:10,dmgRed:6},'바느질 자국 하나 없는 하늘의 옷.'],
  ['a_leather4','숲의 망토','armor','leather',4,{spd:8,crit:5},'숲의 정령이 엮은 망토.'],
  ['a_leather5','바람의 외투','armor','leather',5,{spd:12,crit:8,aspd:8},'바람처럼 가벼운 외투.'],
];
for(const [id,name,slot,type,g,extra,desc] of SPECIAL){
  const base=slot==='weapon'?{atk:Math.round(W_ATK[g]*WTYPES[type].mult)}:{hp:Math.round(A_HP[g]*ATYPES[type].hp),def:Math.round(A_DEF[g]*ATYPES[type].def)};
  ITEMS[id]={name,slot,type,grade:g,price:0,mods:{...base,...extra},desc,special:true};
}
// 보조 장비 (2칸)
Object.assign(ITEMS,{
  r_str:{name:'힘의 반지',slot:'acc',grade:2,price:800,mods:{atkPct:6}},
  r_guard:{name:'수호 부적',slot:'acc',grade:2,price:800,mods:{dmgRed:4}},
  r_life:{name:'생명의 목걸이',slot:'acc',grade:2,price:800,mods:{hpPct:8}},
  r_wind:{name:'질풍의 깃털',slot:'acc',grade:2,price:900,mods:{aspd:6,spd:4}},
  r_sage:{name:'현자의 구슬',slot:'acc',grade:3,price:1200,mods:{skillDmg:10,cdr:5}},
  r_fang:{name:'흡혈 송곳니',slot:'acc',grade:3,price:1400,mods:{lifesteal:4}},
  r_cmd:{name:'지휘관의 휘장',slot:'acc',grade:3,price:1600,mods:{squadAtk:6,squadHp:6}},
  r_coin:{name:'행운의 금화',slot:'acc',grade:2,price:1000,mods:{goldBonus:15}},
  r_book:{name:'병법서',slot:'acc',grade:2,price:1000,mods:{expBonus:15}},
  r_note:{name:'지휘관의 수첩',slot:'acc',grade:2,price:1100,mods:{troopExp:20}},
  r_mentor:{name:'스승의 반지',slot:'acc',grade:3,price:1800,mods:{expBonus:25,troopExp:10,atkPct:-8}},
});
// 소비 아이템
const CONS={
  potion_s:{name:'상처약',price:80,battle:true,desc:'조종 중인 장수 체력 30% 회복'},
  potion_l:{name:'고급 상처약',price:220,battle:true,desc:'조종 중인 장수 체력 60% 회복'},
  ration:{name:'군량 꾸러미',price:300,battle:true,desc:'모든 아군 체력 25% 회복'},
  drum:{name:'전투의 북',price:250,battle:true,desc:'20초간 모든 아군 공격력 +25%'},
  firepot:{name:'화염 항아리',price:180,battle:true,desc:'가까운 적 무리에 폭발 피해 300'},
  haste:{name:'신속의 물약',price:200,battle:true,desc:'조종 중인 장수의 스킬 재사용 대기 초기화'},
  tome:{name:'경험의 서',price:350,battle:true,desc:'이번 전투 장수 경험치 +50%'},
  troop_tome:{name:'훈련 교본',price:300,battle:true,desc:'이번 전투 병사 경험치 +50%'},
  prof_flag:{name:'숙련의 깃발',price:400,battle:true,desc:'이번 전투 숙련도 획득 2배'},
  hero_elixir:{name:'영웅의 비약',price:900,battle:false,use:'gen',desc:'거점에서 사용 · 장수 하나가 다음 레벨까지 필요한 경험치의 40%를 얻음'},
  drill:{name:'교관 초빙',price:700,battle:false,use:'squad',desc:'거점에서 사용 · 한 부대(예비대 포함) 병사 전원이 다음 레벨 경험치의 50%를 얻음'},
  reset_stat:{name:'특성 초기화서',price:500,battle:false,desc:'장수 하나의 특성 포인트를 모두 돌려받음'},
  reset_skill:{name:'스킬 초기화서',price:800,battle:false,desc:'장수 하나의 스킬 포인트를 모두 돌려받음'},
};
const MOD_NAME={atk:'공격력',hp:'체력',def:'방어력',atkPct:'공격력 %',hpPct:'체력 %',aspd:'공격속도 %',spd:'이동속도 %',crit:'치명타 확률 %',
  critDmg:'치명타 피해 %',skillDmg:'스킬 피해 %',cdr:'재사용 대기 감소 %',rangePct:'사거리 %',dmgRed:'받는 피해 감소 %',lifesteal:'흡혈 %',
  regen:'초당 회복 %',squadAtk:'부대 공격력 %',squadHp:'부대 체력 %',squadDef:'부대 방어력 %',squadSpd:'부대 이동속도 %',allAtk:'전군 공격력 %',
  healBonus:'치유량 %',goldBonus:'금화 %',expBonus:'장수 경험치 %',troopExp:'병사 경험치 %',execute:'처형 피해 %',counter:'반격 확률 %',lowHpRed:'위기 시 피해 감소 %',
  burn:'화상 %',splashPct:'폭발 범위 %',cavAtk:'부대 기병 공격 %',squadRegen:'부대 초당 회복 %'};
function modText(m){return Object.entries(m).map(([k,v])=>`${MOD_NAME[k]||k} ${v>0?'+':''}${v}`).join(', ')}

/* ---------- 이벤트 (유니크 · 전설 획득 조건) ---------- */
const EVENTS=[
  {id:'ev_gs4',item:'w_gsword4',text:'국경 숲에서 주원이 한 전투에 적 30명 이상 처치'},
  {id:'ev_gs5',item:'w_gsword5',text:'주원 Lv20 이상으로, 장수가 한 명도 쓰러지지 않고 「흑철 잔당 토벌」 클리어'},
  {id:'ev_sw4',item:'w_sword4',text:'세라가 적장이나 적 대장에게 마지막 일격'},
  {id:'ev_sw5',item:'w_sword5',text:'세라 Lv20 이상, 성검 일섬 한 번에 적 6명 이상 적중'},
  {id:'ev_fan4',item:'w_fan4',text:'흑철 요새 맵에서 적 Lv8 이상 전투를 연화 부대 병사가 한 명도 쓰러지지 않고 클리어'},
  {id:'ev_fan5',item:'w_fan5',text:'연화 Lv20 이상, 홍염 선풍 한 번에 적 7명 이상 적중'},
  {id:'ev_pl4',item:'a_plate4',text:'「흑철 잔당 토벌」 3회 클리어'},
  {id:'ev_pl5',item:'a_plate5',text:'누적 적 처치 600명'},
  {id:'ev_cl4',item:'a_cloth4',text:'흑철 요새 맵에서 연화가 한 전투에 적 25명 이상 처치'},
  {id:'ev_cl5',item:'a_cloth5',text:'주원·세라·연화 모두 Lv15 이상'},
  {id:'ev_sp4',item:'w_spear4',text:'다음 장에서 공개',locked:true},{id:'ev_sp5',item:'w_spear5',text:'다음 장에서 공개',locked:true},
  {id:'ev_po4',item:'w_polearm4',text:'다음 장에서 공개',locked:true},{id:'ev_po5',item:'w_polearm5',text:'다음 장에서 공개',locked:true},
  {id:'ev_bo4',item:'w_bow4',text:'다음 장에서 공개',locked:true},{id:'ev_bo5',item:'w_bow5',text:'다음 장에서 공개',locked:true},
  {id:'ev_da4',item:'w_dagger4',text:'다음 장에서 공개',locked:true},{id:'ev_da5',item:'w_dagger5',text:'다음 장에서 공개',locked:true},
  {id:'ev_fl4',item:'w_flute4',text:'다음 장에서 공개',locked:true},{id:'ev_fl5',item:'w_flute5',text:'다음 장에서 공개',locked:true},
  {id:'ev_br4',item:'w_brush4',text:'다음 장에서 공개',locked:true},{id:'ev_br5',item:'w_brush5',text:'다음 장에서 공개',locked:true},
  {id:'ev_li4',item:'a_light4',text:'다음 장에서 공개',locked:true},{id:'ev_li5',item:'a_light5',text:'다음 장에서 공개',locked:true},
  {id:'ev_le4',item:'a_leather4',text:'다음 장에서 공개',locked:true},{id:'ev_le5',item:'a_leather5',text:'다음 장에서 공개',locked:true},
];

/* ---------- 상점 진열 ---------- */
function shopList(cat,done){
  const maxG=done>=5?3:2;
  if(cat==='weapon')return Object.keys(ITEMS).filter(k=>ITEMS[k].slot==='weapon'&&!ITEMS[k].special&&ITEMS[k].grade<=maxG);
  if(cat==='armor')return Object.keys(ITEMS).filter(k=>ITEMS[k].slot==='armor'&&!ITEMS[k].special&&ITEMS[k].grade<=maxG);
  if(cat==='acc')return Object.keys(ITEMS).filter(k=>ITEMS[k].slot==='acc');
  return Object.keys(CONS);
}
const SELL_RATE=.4;

/* ---------- 병사 등급 · 고용 · 성당 ---------- */
const TIERS=[
  {name:'일반',mark:'',hp:1,atk:1,def:0,dmgRed:0,req:null},
  {name:'베테랑',mark:'▲',hp:1.25,atk:1.2,def:2,dmgRed:0,req:{lv:8,prof:3,gold:600}},
  {name:'근위',mark:'♛',hp:1.6,atk:1.5,def:5,dmgRed:5,req:{lv:15,prof:6,gold:2000}},
];
const TROOP_NAMES=['도윤','서준','하린','민재','지호','수아','태오','이안','루카','에릭','한스','리나','카일','브람','토린','마루','다온','시온','노아',
  '유진','레아','하랑','이든','가온','바람','솔','한결','라온','윤슬','다솜','누리','로이','펠릭스','오웬','제이','미르','하나','세린','아론','벤','칼','디노',
  '테오','엘리','로웬','이로','해든','건우','단','준','보람','새벽','별','한울','가람','다인','로나','마일로','니코','올리','피오','라엘','시하','우진','재희'];
const HOLY_NAME='정화수';
const HOLY_PRICE=800;                     // 성당 헌금: 금화 800 → 성수 1
const reviveCost=t=>1+t.tier+Math.floor(t.lv/5);   // 부활에 드는 성수
const RESERVE_MAX=30, HIRE_POOL=6, HIRE_REFRESH=100;

/* ---------- 아이콘 (아틀라스 64px 칸) ---------- */
const WCOL={gsword:0,sword:1,fan:2,spear:3,polearm:4,bow:5,dagger:6,flute:7,brush:8};
const AROW={plate:0,light:1,cloth:2,leather:3};
const CICON={r_str:0,r_guard:1,r_life:2,r_wind:3,r_sage:4,r_fang:5,r_cmd:6,r_coin:7,r_book:8,r_note:9,r_mentor:10,
  potion_s:11,potion_l:12,ration:13,drum:14,firepot:15,haste:16,tome:17,troop_tome:18,prof_flag:19,hero_elixir:20,drill:21,
  reset_stat:22,reset_skill:23,holy:24};
const SICON={pierce:3,ironwall:5,oath:6,cleave:0,slash:1,storm:2,spin:3,frenzy:4,guard:5,horn:6,dance:7,sanct:8,charge:9,inferno:10,wind:11,maze:12,
  follow:13,ord_charge:14,hold:15,retreat:16,switch:17,auto:18,speed:19};
const RICON={r_hawk:0,r_crow:1,r_mist:2,r_moon:3};
function iconOf(id){const it=ITEMS[id];
  if(RICON[id]!==undefined)return['icons_r',RICON[id],0];
  if(it&&it.slot==='weapon')return['icons_w',WCOL[it.type],it.grade-1];
  if(it&&it.slot==='armor')return['icons_a',it.grade-1,AROW[it.type]];
  if(CICON[id]!==undefined)return['icons_c',CICON[id]%5,Math.floor(CICON[id]/5)];return null}
function iconHTML(id,sz=32){const ic=typeof id==='string'?iconOf(id):id;if(!ic)return'';const s=sz/64;
  return`<i class="ico" style="width:${sz}px;height:${sz}px;background-image:url(assets/${ic[0]}.png?v=3);background-position:-${ic[1]*sz}px -${ic[2]*sz}px;background-size:${({icons_w:9,icons_a:5,icons_c:5,icons_s:5,icons_r:4,icons_n:6})[ic[0]]*sz}px auto"></i>`}
const XICON={blossom:0,petal:0,lotus:1,petalrain:2,crescent:3,blueslash:3,royalshield:4,frost:5,foxnine:6,foxfire:6,decoy:7,charm:8};
function skillIcon(k,sz=32){if(typeof NICON!=='undefined'&&NICON[k]!==undefined)return iconHTML(['icons_n',NICON[k]%6,Math.floor(NICON[k]/6)],sz);if(XICON[k]!==undefined){const s=sz/64;return`<i class="ico" style="width:${sz}px;height:${sz}px;background-image:url(assets/icons_x.png);background-position:-${XICON[k]*sz}px 0;background-size:${9*sz}px auto"></i>`}const i=SICON[k];return i===undefined?'':iconHTML(['icons_s',i%5,Math.floor(i/5)],sz)}
