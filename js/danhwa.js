"use strict";
/* =====================================================================
   새 탱커 장수: 단화 — 붉은 극(戟)을 든 떠돌이 여장수. 3막 「얼음 동굴 피신」 뒤 합류
   (전투 그림 g_danhwa.png가 오기 전까지는 카샤 그림을 빌려 씀)
   ===================================================================== */
(function(){for(const [k,f] of [['p_danhwa','jpg'],['pl_danhwa','jpg']]){const s=`assets/${k}.${f}`;ASSET_LIST[k]=s;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=s}
  const g=new Image();g.onload=()=>{IMG.g_danhwa=g;ASSET_LIST.g_danhwa='assets/g_danhwa.png';GEN.danhwa.img='g_danhwa'};g.src='assets/g_danhwa.png'})();

GEN.danhwa={name:'단화',title:'붉은 극의 수호자',img:'g_kasha',pt:'p_danhwa',hp:1100,atk:24,def:13,rng:40,cd:.95,spd:74,kind:'melee',
  skill:'spin',skillName:'붉은 극 회전베기',skillCd:9,wtype:'polearm',atype:'plate',acc:94,eva:6};
SKILL2.danhwa={k:'spearrush',name:'극 돌진',cd:12,desc:'극을 앞세워 돌진, 길 위의 적에게 피해 + 밀쳐냄'};
GEN.danhwa.skill2='spearrush';GEN.danhwa.skill2Name='극 돌진';GEN.danhwa.skill2Cd=12;
NSK.danhwa=[{k:'sweep',name:'극 휘두르기',ico:'spin',cd:6,desc:'주변 적을 극의 날로 크게 쓸어 침'},
            {k:'thrust',name:'초승달 찌르기',ico:'pierce',cd:4,desc:'극으로 앞의 적 둘을 꿰뚫음'}];
PASSIVE.danhwa=[{name:'가시 갑주',mods:{dmgRed:1,counter:3},d:'가시 돋친 붉은 갑주가 때린 자를 되찌른다'},
  {name:'붉은 기세',mods:{threatUp:15,hpPct:2},d:'적의 눈길을 모조리 자기에게 끌어온다 (위협 증가)'},
  {name:'물러서지 않는 발',mods:{lowHpRed:4,regen:.3},d:'쓰러지기 전까지 한 발도 물러서지 않는다'}];
SPEAK.danhwa=['단화','p_danhwa'];ST_KEYS.add('danhwa');

/* 궁극기: 철벽 → 수호 결계 → 진·붉은 성벽 */
GEN_ULTS.danhwa=['ironwall','guard','danhwa_true'];
TRUE_ULT.danhwa_true={name:'진·붉은 성벽',cd:52,parts:[['ironwall',4],['guard',4]],desc:'주변 적을 묶어 두고 자기 부대 받는 피해 -40%, 주변 아군 피해 -30%·회복'};
ULT.danhwa_true={name:'진·붉은 성벽',cd:52};ULT_DESC.danhwa_true=TRUE_ULT.danhwa_true.desc;
if(XICON.ironwall!==undefined)XICON.danhwa_true=XICON.ironwall;else SICON.danhwa_true=SICON.ironwall;

/* 특성 나무 (3계통 × 10칸) */
const DH_BASE=[{name:'붉은 극',nodes:[TN('d1a','극 단련',{atkPct:3}),TN('d1b','초승달 날',{critDmg:8}),TN('d1c','회전베기 강화',{skillDmg:8}),TN('d1d','갈고리 날',{armorPen:4}),TN('d1e','붉은 초승달',{critDmg:12,atkPct:3})]},
  {name:'가시 갑주',nodes:[TN('d2a','두꺼운 갑주',{hpPct:4}),TN('d2b','버텨 서기',{dmgRed:2}),TN('d2c','가시 되찌르기',{counter:3}),TN('d2d','숨 고르기',{regen:.3}),TN('d2e','붉은 성벽',{dmgRed:3,lowHpRed:5})]},
  {name:'수호자의 맹세',nodes:[TN('d3a','앞장서기',{squadDef:3}),TN('d3b','도발하는 눈빛',{threatUp:8}),TN('d3c','돌진 강화',{skill2Dmg:10}),TN('d3d','등 뒤를 지킴',{allAtk:1}),TN('d3e','맹세의 깃발',{squadHp:4,allAcc:2})]}];
TAL_EXTRA.danhwa=[[['극 다루기',{atkPct:2}],['날 세우기',{crit:1}],['빠른 손목',{aspd:2}],['무예의 길',{skillDmg:4}],['붉은 회오리','nova','spin',8,{r:110,d:55}]],
  [['갑주 손질',{hpPct:2}],['맞받기',{counter:2}],['몸으로 막기',{dmgRed:1}],['깊은 숨',{regen:.2}],['가시 갑주 세우기','barrier','guard',15,{v:30,t:6}]],
  [['수호 대열',{squadDef:3}],['위협하는 외침',{threatUp:6}],['함께 버티기',{squadHp:3}],['한 깃발',{allAtk:1}],['수호의 함성','rally','horn',16,{a:10,acc:6,r:220}]]];
(function(){const k='danhwa';TREES[k]=DH_BASE.map((br,b)=>{const o=br.nodes,E=TAL_EXTRA[k][b],p='d'+(b+1);const A=E[4];const aid=p+'act';
  TALENT_ACT[aid]={name:A[0],kind:A[1],ico:`t:${k}:${b}:6`,cd:A[3],P:A[4],gen:k,branch:b};
  const nodes=[TT(o[0].id,o[0].name,o[0].mods,0,5),TT(o[1].id,o[1].name,o[1].mods,0,5),TT(o[2].id,o[2].name,RK(o[2].mods,1.6),1,3),TT(p+'x',E[0][0],E[0][1],1,5),
    TT(o[3].id,o[3].name,RK(o[3].mods,1.6),2,3),TT(p+'y',E[1][0],RK(E[1][1],1.3),2,3,o[2].id),
    Object.assign(TT(aid,'◆ '+A[0],{},3,1),{act:aid,desc:'새 액티브 기술 — 일반스킬 칸(E·F)에 넣어 쓸 수 있어요'}),TT(p+'z',E[2][0],E[2][1],3,5),
    TT(p+'w',E[3][0],RK(E[3][1],1.4),4,3,aid),TT(o[4].id,'★ '+o[4].name,RK(o[4].mods,3),5,1,p+'w')];
  return{name:br.name,nodes}})})();
PBR_FIX.danhwa=[1,2,0];

/* 합류 · 탱커 */
JOIN.danhwa={w:'w_polearm1',a:'a_plate1',troops:['heavy','heavy','sword']};
TANK_GENS.add('danhwa');
(function(){const B=BATTLES.a3_5;if(!B)return;B.after='danhwa';
  B.pre.splice(B.pre.length-1,0,['sys','동굴 깊은 곳에서 쇳소리가 울린다. 붉은 갑주의 여인이 홀로 얼음 정령 떼를 막아 서 있다.','bg_icecave'],
    ['danhwa','…물러서. 이 굴의 괴물들은 내가 붙잡아 두고 있다. 길을 잃은 거라면 내 뒤로 와.'],
    ['leon','혼자서 저 많은 걸? 같이 싸워요!']);
  B.post.push(['danhwa','…제법이군. 나는 단화. 정해진 부족 없이 떠도는 몸이다.','bg_icecave'],
    ['danhwa','흑요석을 쫓는다고? 내 고향 마을도 그 검은 돌에 홀린 짐승들에게 짓밟혔다. 그 돌의 끝을 보고 싶다.','bg_icecave'],
    ['danhwa','앞은 내가 막겠다. 너희는 내 등 뒤에서 마음껏 싸워라.','bg_icecave'],
    ['sys','단화가 동료가 되었습니다! 방패수들이 함께해요.\n단화는 적의 공격을 끌어오는 탱커예요. 「도발의 함성」을 일반스킬 칸에 넣어 보세요.','bg_icecave'])})();
