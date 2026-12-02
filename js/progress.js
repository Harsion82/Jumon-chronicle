/* =====================================================================
   성장 재설계 (v3) — 5장 50막 500진도에 맞춘 성장
   · 장수 최고 레벨 99, 병사 최고 레벨 50 · 레벨마다 특성 2 · 스킬 2 포인트
   · 필살기·궁극기는 정해진 레벨이 되면 자동으로 열린다
   · 열린 기술(액티브)과 스킬 트리(패시브)는 스킬 포인트로 승급한다
   ===================================================================== */
const ACT_OPEN=[
  {id:'s1',name:'필살기 1', key:'Space',lv:1, max:5,cost:[2,3,4,5], per:'필살기 피해 +12%'},
  {id:'s2',name:'필살기 2', key:'Q',    lv:4, max:5,cost:[2,3,4,5], per:'필살기 2 피해 +15%'},
  {id:'u0',name:'궁극기 1', key:'R',    lv:6, max:3,cost:[4,6],     per:'궁극기 랭크 +1'},
  {id:'u1',name:'궁극기 2', key:'R',    lv:30,max:3,cost:[6,8],     per:'궁극기 랭크 +1'},
  {id:'u2',name:'궁극기 진',key:'R',    lv:60,max:1,cost:[],        per:''},
];
const ACT_BY={};ACT_OPEN.forEach(a=>ACT_BY[a.id]=a);
ULT_UNLOCK[0]=ACT_BY.u0.lv;ULT_UNLOCK[1]=ACT_BY.u1.lv;ULT_UNLOCK[2]=ACT_BY.u2.lv;
function isOpen(key,id){const g=S.gens[key];return !!(g&&g.lv>=ACT_BY[id].lv&&(id!=='s2'||GEN[key].skill2))}
function actRank(key,id){const g=S.gens[key];return isOpen(key,id)?1+((g.ar&&g.ar[id])||0):0}
function actUpState(key,id){const g=S.gens[key],A=ACT_BY[id],r=actRank(key,id);
  if(!r)return{ok:false,why:`Lv${A.lv}에 열림`};if(r>=A.max)return{ok:false,why:'최고 랭크',done:true};
  const c=A.cost[r-1];if(g.kp<c)return{ok:false,why:`스킬 포인트 ${c} 필요`,cost:c};return{ok:true,cost:c}}
function actUp(key,id){const st=actUpState(key,id);if(!st.ok)return st;const g=S.gens[key];g.kp-=st.cost;g.ar=g.ar||{};g.ar[id]=(g.ar[id]||0)+1;saveGame();return st}
function actSpent(key){const g=S.gens[key];let s=0;for(const id in (g.ar||{}))for(let i=0;i<g.ar[id];i++)s+=ACT_BY[id].cost[i];return s}

/* 열림·랭크를 전투에 반영 */
ultUnlocked=function(key,i){const g=S.gens[key];return !!(g&&g.lv>=ULT_UNLOCK[i])};
ultRank=function(key,ult){const i=ultsOf(key).indexOf(ult);if(i<0||!ultUnlocked(key,i))return 0;if(i===2)return 4;return actRank(key,'u'+i)};
const _genFinal3=genFinal;genFinal=function(key,lvOverride){const f=_genFinal3(key,lvOverride);
  if(!lvOverride&&S.gens[key]){const ar=S.gens[key].ar||{};f.skillDmg=(f.skillDmg||0)+12*(ar.s1||0);f.skill2Dmg=(f.skill2Dmg||0)+15*(ar.s2||0)}return f};
const _useSkill=useSkill;useSkill=function(u){if(u&&u.team===0&&u.isGen&&!isOpen(u.gen,'s1')){if(u===ctrlGen()&&!W.auto&&!u._lockMsg){u._lockMsg=1;toast(`필살기는 Lv${ACT_BY.s1.lv}에 열려요`)}return false}return _useSkill(u)};
const _useSkill2=useSkill2;useSkill2=function(u){if(u&&u.team===0&&u.isGen&&!isOpen(u.gen,'s2')){if(u===ctrlGen()&&!W.auto&&!u._lockMsg2){u._lockMsg2=1;toast(`필살기 2는 Lv${ACT_BY.s2.lv}에 열려요`)}return false}return _useSkill2(u)};

/* 레벨이 올라 새 기술이 열리면 알려 준다 */
const _addGenExp3=addGenExp;addGenExp=function(key,n){const before=S.gens[key].lv;const ups=_addGenExp3(key,n);const after=S.gens[key].lv;
  ACT_OPEN.forEach(A=>{if(before<A.lv&&after>=A.lv&&(A.id!=='s2'||GEN[key].skill2)){(S.newOpen=S.newOpen||[]).push(`${GEN[key].name}: ${A.name} 「${actName(key,A.id)}」 열림!`)}});return ups};
function flushNewOpen(){if(S.newOpen&&S.newOpen.length){const m=S.newOpen.join('\n');S.newOpen=[];setTimeout(()=>toast(m),600)}}
function actName(key,id){const G=GEN[key];return id==='s1'?G.skillName:id==='s2'?G.skill2Name:ULT[ultsOf(key)[+id[1]]].name}
function actIcon(key,id,sz){const G=GEN[key];return skillIcon(id==='s1'?G.skill:id==='s2'?G.skill2:ultsOf(key)[+id[1]],sz)}

/* 저장 데이터 이전: 포인트를 새 기준으로 모두 돌려준다 */
function migrateProgress(s){if(!s||!s.gens)return s;
  if(!(s.skillVer>=3)){for(const k in s.gens){const g=s.gens[k];if(!g.stats)continue;
      g.lv=Math.min(g.lv,GEN_MAX);g.kp=(g.lv-1)*SKILL_PTS_PER_LV;g.sp=(g.lv-1)*STAT_PTS_PER_LV;
      for(const st in g.stats)g.stats[st]=0;g.skills={};g.ar={};g.ult=null;g.ultSeen=-1}
    s.skillVer=3}
  for(const k in s.gens)if(s.gens[k].stats&&!s.gens[k].ar)s.gens[k].ar={};
  return s}
const _migrate3=migrate;migrate=function(s){return migrateProgress(_migrate3(s))};
const _newSave3=newSave;newSave=function(){const s=_newSave3();s.skillVer=3;for(const k in s.gens)if(s.gens[k].stats)s.gens[k].ar={};return s};
const _newGenState3=newGenState;newGenState=function(w,a){const g=_newGenState3(w,a);g.ar={};return g};
if(typeof S!=='undefined'&&S){migrateProgress(S);saveGame()}
const _resetSkills3=resetSkills;resetSkills=function(key){const g=S.gens[key];g.kp+=actSpent(key);g.ar={};_resetSkills3(key)};
const _battleRewards3=battleRewards;battleRewards=function(win){const r=_battleRewards3(win);flushNewOpen();return r};

/* ---------- 장수 고유 패시브 3개: 레벨이 되면 열리고, 포인트로 승급 ---------- */
const PASS_LV=[2,10,25],PASS_MAX=5,PASS_COST=[1,2,3,4];
const PASSIVE={
  leon:   [{name:'곰 가죽',      mods:{hpPct:4,dmgRed:1},      d:'곰 토템의 두꺼운 가죽'},
           {name:'하랑의 기백',  mods:{squadAtk:3,squadHp:2},  d:'족장 아들의 호령이 부대를 북돋운다'},
           {name:'곰신의 피',    mods:{lowHpRed:4,lifesteal:1},d:'쓰러질수록 거세지는 곰의 피'}],
  sera:   [{name:'바람 발걸음',  mods:{eva:2,spd:2},           d:'가볍게 피하고 빠르게 파고든다'},
           {name:'연속 베기',    mods:{aspd:3},                d:'끊이지 않는 칼놀림'},
           {name:'급소 찌르기',  mods:{crit:2,critDmg:5},      d:'틈을 놓치지 않는 한 수'}],
  yeonhwa:[{name:'여우불',       mods:{burn:2,skillDmg:2},     d:'부채 바람에 여우불이 실린다'},
           {name:'무녀의 지혜',  mods:{cdr:1.5,skillDmg:2},    d:'신당에서 배운 주술의 이치'},
           {name:'바람 읽기',    mods:{splashPct:5,acc:1},     d:'바람길을 읽어 넓게 퍼뜨린다'}],
  hayun:  [{name:'매의 눈',      mods:{acc:2,rangePct:2},      d:'멀리 있는 과녁도 놓치지 않는다'},
           {name:'사냥꾼의 일격',mods:{critDmg:6,execute:2},   d:'다친 짐승을 끝내는 화살'},
           {name:'숲의 숨결',    mods:{eva:2,squadAcc:2},      d:'숲에서 익힌 몸놀림을 부대에 가르친다'}],
  yul:    [{name:'위로의 가락',  mods:{healBonus:6},           d:'다친 마음과 몸을 달래는 피리'},
           {name:'전진의 장단',  mods:{allAtk:1.5},            d:'온 군대의 발을 맞추는 장단'},
           {name:'맑은 소리',    mods:{cdr:2,squadRegen:.3},   d:'맑은 소리가 숨을 고르게 한다'}],
  seolhwa:[{name:'매화 칼날',    mods:{crit:2,armorPen:3},     d:'꽃잎처럼 갑옷 틈을 파고든다'},
           {name:'꽃잎 걸음',    mods:{eva:3},                 d:'흩날리는 꽃잎처럼 피한다'},
           {name:'피어나는 검기',mods:{killHeal:1,execute:3},  d:'적을 벨 때마다 검기가 피어난다'}],
  wolha:  [{name:'홀림의 눈',    mods:{skillDmg:3,acc:1},      d:'눈을 마주친 적은 헤어나지 못한다'},
           {name:'아홉 꼬리',    mods:{hpPct:3,eva:2},         d:'구미호의 질긴 목숨'},
           {name:'달빛 흡수',    mods:{lifesteal:1.5,regen:.2},d:'달빛과 생기를 빨아들인다'}],
  elia:   [{name:'왕녀의 위엄',  mods:{squadDef:2,squadHp:3},  d:'왕녀 곁의 병사는 물러서지 않는다'},
           {name:'서리 기운',    mods:{skillDmg:3,dmgRed:1},   d:'몸을 감싼 차가운 기운'},
           {name:'왕가의 피',    mods:{allAcc:1,allAtk:1},     d:'고조선 왕가의 깃발 아래 모인 힘'}],
  kasha:  [{name:'철창술',       mods:{armorPen:4,acc:1},      d:'한나라 창술로 갑옷을 꿰뚫는다'},
           {name:'군율',         mods:{squadAtk:2,squadAcc:2}, d:'엄한 군율로 부대를 다잡는다'},
           {name:'꺾이지 않는 창',mods:{lowHpRed:3,counter:3}, d:'궁지에 몰려도 창끝은 흔들리지 않는다'}],
};
function passOf(key){return PASSIVE[key]||[]}
function passRank(key,i){const g=S.gens[key];if(!g||g.lv<PASS_LV[i]||!passOf(key)[i])return 0;return 1+((g.pr&&g.pr[i])||0)}
function passUpState(key,i){const g=S.gens[key],r=passRank(key,i);if(!r)return{ok:false,why:`Lv${PASS_LV[i]}에 열림`};
  if(r>=PASS_MAX)return{ok:false,why:'최고 랭크',done:true};const c=PASS_COST[r-1];if(g.kp<c)return{ok:false,why:`스킬 포인트 ${c} 필요`,cost:c};return{ok:true,cost:c}}
function passUp(key,i){const st=passUpState(key,i);if(!st.ok)return st;const g=S.gens[key];g.kp-=st.cost;g.pr=g.pr||{};g.pr[i]=(g.pr[i]||0)+1;saveGame();return st}
function passSpent(key){const g=S.gens[key];let s=0;for(const i in (g.pr||{}))for(let j=0;j<g.pr[i];j++)s+=PASS_COST[j];return s}
const _genMods3=genMods;genMods=function(key){const M=_genMods3(key);passOf(key).forEach((p,i)=>{const r=passRank(key,i);if(r)addMods(M,p.mods,r)});return M};
const _resetSkills4=resetSkills;resetSkills=function(key){const g=S.gens[key];g.kp+=passSpent(key);g.pr={};_resetSkills4(key)};
const _addGenExp4=addGenExp;addGenExp=function(key,n){const before=S.gens[key].lv;const ups=_addGenExp4(key,n);const after=S.gens[key].lv;
  passOf(key).forEach((p,i)=>{if(before<PASS_LV[i]&&after>=PASS_LV[i])(S.newOpen=S.newOpen||[]).push(`${GEN[key].name}: 패시브 「${p.name}」 열림!`)});return ups};
function passRows(k){const L=passOf(k);if(!L.length)return'';return`<div class="actlist"><div class="dim small">고유 패시브 — 레벨이 되면 열리고, 스킬 포인트로 승급해요 (랭크마다 효과가 더해져요)</div>${L.map((p,i)=>{
  const r=passRank(k,i),st=passUpState(k,i);const eff=modText(p.mods);
  return`<div class="actrow ${r?'':'lock'}"><span class="pico">${['Ⅰ','Ⅱ','Ⅲ'][i]}</span><span class="an"><span class="tier">패시브 ${i+1} · Lv${PASS_LV[i]}</span><b>${esc(p.name)}</b>${r?` <span class="rk">랭크 ${r}/${PASS_MAX}</span>`:' <span class="rk">🔒</span>'}<small>${esc(p.d)} · 랭크당 ${esc(eff)}${r?` (지금 ×${r})`:''}</small></span>
    <button class="mini" data-act="passup" data-i="${i}" ${st.ok?'':'disabled'} title="${esc(st.why||'')}">${st.done?'최고':r?`승급 ${st.cost||PASS_COST[r-1]}pt`:'잠김'}</button></div>`}).join('')}</div>`}
