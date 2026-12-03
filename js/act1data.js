"use strict";
/* =====================================================================
   1막 「하랑의 새싹」 데이터 — 몬스터 병종 · 자경단 외형 · 새 장수(하윤 · 율)
   ===================================================================== */

/* ---------- 몬스터 (t_mon 시트: 9칸 = 행동 8 + 쓰러짐 1) ---------- */
Object.assign(CLS,{
  gob:{name:'도깨비',hp:140,atk:10,def:3,rng:22,cd:.9,spd:64,kind:'melee'},
  slime:{name:'슬라임',hp:190,atk:8,def:2,rng:20,cd:1.2,spd:40,kind:'melee'},
  wolf:{name:'늑대',hp:120,atk:11,def:2,rng:22,cd:.8,spd:100,kind:'melee'},
  direwolf:{name:'큰늑대',hp:230,atk:15,def:4,rng:26,cd:.9,spd:95,kind:'melee'},
  hobgob:{name:'큰 도깨비',hp:300,atk:14,def:8,rng:26,cd:1.1,spd:48,kind:'melee'},
  bat:{name:'동굴 박쥐',hp:80,atk:8,def:1,rng:20,cd:.7,spd:110,kind:'melee'},
  eye:{name:'어둠눈',hp:110,atk:13,def:1,rng:150,cd:2.0,spd:50,kind:'ranged',proj:'orb',splash:26},
  imp:{name:'불꽃 임프',hp:120,atk:14,def:2,rng:140,cd:1.8,spd:60,kind:'ranged',proj:'orb'},
  skel:{name:'해골 병사',hp:160,atk:12,def:5,rng:24,cd:1.0,spd:55,kind:'melee'},
  garcher:{name:'도깨비 궁수',hp:100,atk:10,def:2,rng:160,cd:1.5,spd:60,kind:'ranged',proj:'arrow'},
  gshaman:{name:'도깨비 주술사',hp:110,atk:13,def:1,rng:145,cd:2.0,spd:55,kind:'ranged',proj:'orb',splash:28},
  gspear:{name:'창 도깨비',hp:150,atk:12,def:3,rng:34,cd:1.0,spd:60,kind:'melee'},
  oneeye:{name:'외눈 도깨비',hp:260,atk:16,def:6,rng:28,cd:1.0,spd:55,kind:'melee'},
  gbomb:{name:'불단지 도깨비',hp:100,atk:17,def:1,rng:150,cd:3.0,spd:58,kind:'ranged',proj:'ball',splash:40},
});
ROW.mon={gob:0,slime:1,wolf:2,direwolf:3,hobgob:4,bat:5,eye:6,imp:7,skel:8,garcher:9,gshaman:10,gspear:11,gbomb:12,oneeye:13};
const MON_CLS=Object.keys(ROW.mon);

/* ---------- 1~4막: 하랑 자경단 (왕국군 합류 전 병사 외형 · 이름) ---------- */
const ROYAL_NAME={};RECRUIT.forEach(c=>ROYAL_NAME[c]=CLS[c].name);
const MIL_NAME={sword:'부족 전사',archer:'사냥꾼',mage:'견습 무당',cav:'조랑말 기수',priest:'치유 무녀',heavy:'곰가죽 방패수',banner:'북잡이'};
const isRoyal=()=>!!(typeof S!=='undefined'&&S&&S.flags&&S.flags.royal);
function applyFaction(){const r=isRoyal();RECRUIT.forEach(c=>CLS[c].name=r?ROYAL_NAME[c]:MIL_NAME[c])}
const allySheet=()=>isRoyal()?'t_daol':'t_militia';
const isSanchae=()=>!!(typeof S!=='undefined'&&S&&S.flags&&S.flags.sanchae);
const hubName=()=>isSanchae()?'비류수 산채':isRoyal()?'왕검성':'하랑 마을';
const hubIcon=()=>isSanchae()?'⛺':isRoyal()?'🏰':'🏡';

/* ---------- 새 장수 ---------- */
Object.assign(GEN,{
  hayun:{name:'하윤',title:'사냥꾼 마을의 궁수',img:'g_hayun',pt:'p_hayun',hp:600,atk:17,def:5,rng:175,cd:1.05,spd:84,kind:'ranged',proj:'arrow',
    skill:'volley',skillName:'부채꼴 연사',skillCd:9,wtype:'bow',atype:'leather'},
  yul:{name:'율',title:'떠돌이 피리 악사',img:'g_yul',pt:'p_yul',hp:560,atk:12,def:4,rng:140,cd:1.2,spd:80,kind:'ranged',proj:'note',
    skill:'song',skillName:'회복의 가락',skillCd:11,wtype:'flute',atype:'cloth'},
});
Object.assign(SPEAK,{hayun:['하윤','p_hayun'],yul:['율','p_yul'],headmaster:['스승 무결','p_headmaster'],chief:['족장 고한','p_chief'],
  granny:['마루 할머니','p_granny'],wolfking:['늑대왕 은갈기','p_wolfking'],gobchief:['도깨비 대장 두억','p_gobchief'],villager:['마을 사람',null],hunter:['사냥꾼',null]});
TREES.hayun=[
  {name:'명궁',nodes:[
    {id:'ha1',name:'곧은 시위',desc:'공격력 +4%',mods:{atkPct:4}},
    {id:'ha2',name:'급소 노리기',desc:'치명타 확률 +3%',mods:{crit:3}},
    {id:'ha3',name:'연사 강화',desc:'스킬 피해 +10%',mods:{skillDmg:10}},
    {id:'ha4',name:'관통 화살촉',desc:'치명타 피해 +15%, 공격력 +3%',mods:{critDmg:15,atkPct:3}},
    {id:'ha5',name:'화살비',ult:'arrowrain',desc:'[궁극기] 넓은 곳에 5초 동안 화살이 쏟아진다. 랭크당 피해 +20%'}]},
  {name:'사냥꾼',nodes:[
    {id:'hb1',name:'가벼운 발',desc:'이동속도 +3%',mods:{spd:3}},
    {id:'hb2',name:'숲의 감각',desc:'사거리 +4%',mods:{rangePct:4}},
    {id:'hb3',name:'질긴 몸',desc:'최대 체력 +6%',mods:{hpPct:6}},
    {id:'hb4',name:'빠른 손',desc:'공격속도 +5%',mods:{aspd:5}},
    {id:'hb5',name:'매의 눈',ult:'eagle',desc:'[궁극기] 8초 동안 공격속도 +60%, 치명타 확률 +25%. 랭크당 지속 +1초'}]},
  {name:'덫',nodes:[
    {id:'hc1',name:'덫 놓기',desc:'재사용 대기 -3%',mods:{cdr:3}},
    {id:'hc2',name:'몰이 사냥',desc:'하윤 부대 공격력 +4%',mods:{squadAtk:4}},
    {id:'hc3',name:'올가미',desc:'스킬 피해 +6%',mods:{skillDmg:6}},
    {id:'hc4',name:'사냥개 훈련',desc:'하윤 부대 이동속도 +6%',mods:{squadSpd:6}},
    {id:'hc5',name:'사냥 그물',ult:'snare',desc:'[궁극기] 적 무리를 3초간 묶고 피해. 랭크당 피해 +20%'}]},
];
TREES.yul=[
  {name:'치유',nodes:[
    {id:'ya1',name:'맑은 숨',desc:'치유량 +6%',mods:{healBonus:6}},
    {id:'ya2',name:'긴 가락',desc:'재사용 대기 -3%',mods:{cdr:3}},
    {id:'ya3',name:'따뜻한 음',desc:'치유량 +10%',mods:{healBonus:10}},
    {id:'ya4',name:'숨결 고르기',desc:'율 부대 매초 체력 0.5% 회복',mods:{squadRegen:.5}},
    {id:'ya5',name:'메아리 결계',ult:'echo',desc:'[궁극기] 8초 동안 주변 아군을 감싸 회복하고 받는 피해 -20%. 랭크당 회복 +1%p'}]},
  {name:'행진',nodes:[
    {id:'yb1',name:'박자',desc:'공격속도 +3%',mods:{aspd:3}},
    {id:'yb2',name:'발맞춤',desc:'율 부대 이동속도 +5%',mods:{squadSpd:5}},
    {id:'yb3',name:'용기의 노래',desc:'모든 아군 공격력 +2%',mods:{allAtk:2}},
    {id:'yb4',name:'함께 부르는 노래',desc:'율 부대 공격력 +5%',mods:{squadAtk:5}},
    {id:'yb5',name:'승리의 행진곡',ult:'anthem',desc:'[궁극기] 모든 아군 10% 회복, 10초간 공격속도 +25%. 랭크당 공격속도 +5%'}]},
  {name:'잠',nodes:[
    {id:'yc1',name:'낮은 음',desc:'최대 체력 +5%',mods:{hpPct:5}},
    {id:'yc2',name:'나른한 가락',desc:'스킬 피해 +6%',mods:{skillDmg:6}},
    {id:'yc3',name:'꿈결',desc:'받는 피해 -3%',mods:{dmgRed:3}},
    {id:'yc4',name:'깊은 숲의 피리',desc:'사거리 +6%',mods:{rangePct:6}},
    {id:'yc5',name:'잠의 가락',ult:'lullaby',desc:'[궁극기] 넓은 범위 적을 4초 동안 잠재운다(이동·공격 크게 느려짐). 랭크당 지속 +0.5초'}]},
];
Object.assign(ULT,{arrowrain:{name:'화살비',cd:30},eagle:{name:'매의 눈',cd:30},snare:{name:'사냥 그물',cd:32},
  echo:{name:'메아리 결계',cd:35},anthem:{name:'승리의 행진곡',cd:38},lullaby:{name:'잠의 가락',cd:36}});
Object.assign(SICON,{volley:3,arrowrain:10,eagle:4,snare:12,song:8,echo:5,anthem:6,lullaby:11});

/* 장수 크기 — 시트마다 그림 크기가 달라서 장수 키가 일반 병사의 1.2~1.3배(약 68px)가 되도록 맞춤 */
const GEN_SCALE={leon:1.26,sera:1.26,yeonhwa:1.3,kasha:1.55,seolhwa:1.26,elia:1.26,wolha:1.3,hayun:1.5,yul:1.55};
for(const k in GEN)GEN[k].scale=GEN_SCALE[k]||1.3;

/* ---------- 병종 설명 ---------- */
const CLS_INFO={
  sword:{role:'근접 · 앞줄',desc:'체력과 공격이 고르고 값이 싸서 부대의 뼈대가 됩니다. 앞줄에서 적을 붙잡아 뒷줄을 지켜요.'},
  archer:{role:'원거리 · 뒷줄',desc:'사거리가 길어 멀리서 꾸준히 피해를 줍니다. 체력이 낮으니 앞줄 뒤에 두세요. 숙련 5에 사거리, 10에 공격속도가 올라요.'},
  mage:{role:'원거리 범위 · 뒷줄',desc:'터지는 구슬로 뭉친 적을 한꺼번에 때립니다. 공격 간격이 길고 가장 약하니 꼭 보호해 주세요.'},
  cav:{role:'돌격 · 기동',desc:'가장 빠르고 체력이 높습니다. 궁수·마법사·치유사 같은 뒷줄 적에게 1.5배 피해를 줘요. 값이 비싸요.'},
  priest:{role:'치유 · 맨 뒷줄',desc:'공격은 약하지만 가장 다친 아군을 치료합니다. 원거리 병종보다 한 줄 뒤에 서서 부대를 돌봐요.'},
  heavy:{role:'방패 · 앞줄',desc:'방어와 체력이 가장 높고 느립니다. 적의 공격을 받아내는 벽. 숙련이 오르면 받는 피해가 줄어요.'},
  banner:{role:'지원 · 앞줄',desc:'북을 울려 주변 아군의 공격력을 20% 올리는 오라를 퍼뜨립니다. 숙련이 오르면 오라가 세지고 넓어져요.'},
  gob:{role:'근접',desc:'방망이를 휘두르는 흔한 도깨비. 약하지만 떼로 몰려와요.'},
  garcher:{role:'원거리',desc:'멀리서 화살을 쏘는 도깨비. 기병이나 돌격으로 먼저 잡으세요.'},
  gshaman:{role:'원거리 범위',desc:'푸른 도깨비불을 던져 주변까지 태웁니다. 뭉쳐 있으면 위험해요.'},
  hobgob:{role:'근접 · 단단함',desc:'커다란 통나무 방망이를 든 큰 도깨비. 체력과 방어가 높아요.'},
  gspear:{role:'근접',desc:'긴 창으로 조금 떨어진 곳까지 찌르는 도깨비.'},
  gbomb:{role:'원거리 폭발',desc:'불단지를 던져 큰 폭발을 일으킵니다. 느리니 가까이 붙어 잡으세요.'},
  oneeye:{role:'정예 근접',desc:'방패와 청동 방망이를 든 외눈 도깨비. 체력·방어·공격이 모두 높은 정예병.'},
  wolf:{role:'근접 · 빠름',desc:'빠르게 달려들어 물어뜯습니다. 체력은 낮아요.'},
  direwolf:{role:'근접 · 빠름',desc:'덩치 큰 늑대. 빠르고 세게 물어요.'},
  slime:{role:'근접 · 느림',desc:'느리지만 질긴 젤리. 공격은 약해요.'},
  bat:{role:'근접 · 매우 빠름',desc:'동굴 박쥐. 아주 빠르지만 금방 쓰러져요.'},
  eye:{role:'원거리 범위',desc:'떠다니는 눈. 멀리서 보랏빛 구슬을 쏩니다.'},
  imp:{role:'원거리',desc:'흑요석이 불러낸 불꽃 정령. 멀리서 불덩이를 던져요.'},
  skel:{role:'근접',desc:'오래된 무덤에서 일어난 해골 병사.'},
};
function clsCard(c){const B=CLS[c],I=CLS_INFO[c]||{};return`<div class="irow"><b>${B.name}</b> <span class="tag">${I.role||''}</span>
  <small>${I.desc||''}<br>체력 ${B.hp} · 공격 ${B.atk} · 방어 ${B.def} · 적중 ${B.acc||'-'} · 회피 ${B.eva||0} · 사거리 ${B.rng} · 속도 ${B.spd}${B.heal?' · 치유 '+B.heal:''}</small></div>`}
