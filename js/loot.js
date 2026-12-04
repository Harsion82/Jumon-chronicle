/* =====================================================================
   아이템 시스템 v2 — 디아블로식 무작위 옵션
   · 기본 아이템: 무기 공격력 / 방어구 체력·방어 / 장신구 고유 능력 1개 — 아이템 레벨(전투 적 레벨)로 정해짐
   · 등급별 추가 옵션 수: 노멀 1 · 희귀 2 · 레어 3 (생성할 때 무작위) · 유니크 4 · 전설 5 (고정)
   · 옵션에는 능력치와 "스킬"(적중 시 번개·화염·서리, 피격 시 보호막, 기술 랭크 +1)이 섞여 나온다
   ===================================================================== */
GRADE.splice(0,GRADE.length,'','노멀','희귀','레어','유니크','전설');
GRADE_COLOR.splice(0,GRADE_COLOR.length,'','#e2e2e2','#6fa8ff','#ffe066','#d6a35a','#ff8a2a');
const AFFIX_N=[0,1,2,3,4,5];
Object.assign(MOD_NAME,{procLight:'적중 시 번개 확률 %',procFire:'적중 시 화염 폭발 확률 %',procFrost:'적중 시 서리 확률 %',procShield:'피격 시 보호막 확률 %',
  n1Rank:'일반스킬 1 랭크',n2Rank:'일반스킬 2 랭크',s1Rank:'필살기 1 랭크',s2Rank:'필살기 2 랭크',allRank:'모든 기술 랭크',killHeal:'처치 시 체력 회복 %',armorPen:'방어 관통 %'});
/* [키, 붙는 곳(w무기 a방어구 c장신구), 기본값, 레벨당, 소수자리, 꾸밈말, 이름말] */
const AFFIX=[
  ['atkPct','wc',3,.12,0,'날카로운','칼날'],['crit','wc',1.5,.05,1,'예리한','매'],['critDmg','w',6,.25,0,'잔혹한','송곳니'],
  ['aspd','wc',2.5,.08,1,'날랜','바람'],['acc','wc',2,.08,0,'정확한','눈'],['armorPen','w',3,.1,0,'꿰뚫는','송곳'],
  ['lifesteal','wc',.8,.03,1,'피 마시는','거머리'],['execute','w',4,.15,0,'끝장내는','사냥꾼'],['skillDmg','wac',4,.15,0,'주술의','무녀'],
  ['skill2Dmg','wc',5,.18,0,'기술의','장인'],['burn','w',2,.08,0,'그을린','숯불'],['splashPct','w',5,.2,0,'퍼지는','파도'],
  ['rangePct','wc',2,.06,0,'멀리 닿는','매의 눈'],['hp','ac',40,12,0,'튼튼한','곰'],['hpPct','ac',3,.12,0,'굳건한','바위'],
  ['def','a',1,.3,0,'단단한','거북'],['dmgRed','ac',1.5,.05,1,'버티는','산'],['eva','ac',1.5,.06,1,'날쌘','여우'],
  ['regen','ac',.15,.006,2,'살아나는','샘물'],['counter','a',2,.08,0,'되받는','고슴도치'],['lowHpRed','a',3,.1,0,'불굴의','곰가죽'],
  ['spd','ac',2,.06,0,'빠른','사슴'],['cdr','wac',1.5,.05,1,'서두르는','물시계'],['ultCdr','ac',2,.06,0,'하늘의','삼족오'],
  ['squadAtk','wc',2,.08,0,'이끄는','깃발'],['squadHp','ac',3,.1,0,'감싸는','방패'],['allAtk','c',1,.04,1,'군왕의','왕관'],
  ['goldBonus','c',5,.15,0,'부유한','금괴'],['expBonus','c',5,.15,0,'현명한','죽간'],['killHeal','wc',1,.04,1,'피를 먹는','늑대'],
  ['procLight','wc',4,.08,0,'번개 깃든','번개'],['procFire','w',4,.08,0,'불꽃 깃든','불새'],['procFrost','wa',4,.08,0,'서리 깃든','서리'],
  ['procShield','ac',5,.1,0,'수호하는','거북 등껍질'],['n1Rank','ac',1,0,0,'숙련된','스승'],['s1Rank','w',1,0,0,'필살의','검귀'],
];
const AFF_BY={};AFFIX.forEach(a=>AFF_BY[a[0]]=a);
const RANGED_W={bow:1,fan:1,flute:1,brush:1};
const MAT=[[1,'청동'],[16,'쇠'],[36,'강철'],[61,'흑철'],[86,'운철']];
const matOf=l=>{let m=MAT[0][1];MAT.forEach(([lv,n])=>{if(l>=lv)m=n});return m};
const ACC_KINDS={ring:{name:'가락지',imp:['crit',1,.04],icon:['icons_c',0,0]},amulet:{name:'목걸이',imp:['hpPct',2,.08],icon:['icons_c',2,0]},
  norigae:{name:'노리개',imp:['eva',1,.05],icon:['icons_c',3,0]},bracelet:{name:'팔찌',imp:['acc',1,.05],icon:['icons_c',1,0]}};
const RARE_A=['핏빛','북풍','달그림자','천둥','서리꽃','잿빛','검은 솔','붉은 노을','늑대','은빛 안개','범의','용오름','고요한','해 뜨는','별똥','흑요'];
const RARE_B={weapon:['송곳니','울음','칼바람','벼락','이빨','심판','노래','불씨'],armor:['껍데기','성벽','비늘','숨결','외투','장막','갑주','등딱지'],acc:['눈물','맹세','부적','구슬','기억','매듭','방울','징표']};
const rnd=a=>a[Math.random()*a.length|0];
function affixVal(key,ilvl,q){const A=AFF_BY[key];const v=(A[2]+A[3]*ilvl)*(q===undefined?(.6+.4*Math.random()):q);const p=Math.pow(10,A[4]);return Math.max(A[4]?1/p:1,Math.round(v*p)/p)}
function itemBase(slot,type,ilvl){
  if(slot==='weapon'){const d=WTYPES[type];return{name:`${matOf(ilvl)} ${d.name}`,mods:{atk:Math.round((5+2.2*ilvl)*d.mult)}}}
  if(slot==='armor'){const d=ATYPES[type];return{name:`${matOf(ilvl)} ${d.name}`,mods:{hp:Math.round((120+45*ilvl)*d.hp),def:Math.round((1.5+.6*ilvl)*d.def)}}}
  const K=ACC_KINDS[type];const [ik,a,b]=K.imp;const v=Math.round((a+b*ilvl)*10)/10;return{name:K.name,mods:{[ik]:v}}}
function rollAffixes(slot,type,n,ilvl,grade){const s=slot==='weapon'?'w':slot==='armor'?'a':'c';
  let pool=AFFIX.filter(a=>a[1].includes(s)&&(a[0]!=='rangePct'||slot!=='weapon'||RANGED_W[type])&&(!/Rank$/.test(a[0])||(ilvl>=6&&grade>=2)));
  const out=[];for(let i=0;i<n&&pool.length;i++){const A=rnd(pool);out.push([A[0],affixVal(A[0],ilvl)]);pool=pool.filter(x=>x!==A)}return out}
function dynId(){S.dynN=(S.dynN||0)+1;return'x'+S.dynN}
function addMod(m,k,v){m[k]=Math.round(((m[k]||0)+v)*100)/100}
function makeItem(slot,type,grade,ilvl){ilvl=Math.max(1,Math.min(99,Math.round(ilvl)));
  const B=itemBase(slot,type,ilvl);const aff=rollAffixes(slot,type,AFFIX_N[grade],ilvl,grade);const mods={...B.mods};aff.forEach(([k,v])=>addMod(mods,k,v));
  let name;if(grade===1)name=`${AFF_BY[aff[0][0]][5]} ${B.name}`;else if(grade===2)name=`${AFF_BY[aff[1][0]][6]}의 ${AFF_BY[aff[0][0]][5]} ${B.name}`;
  else name=`${rnd(RARE_A)} ${rnd(RARE_B[slot])}`;
  const price=Math.round((40+18*ilvl)*[0,1,2,4,8,12][grade]/10)*10;
  const def={name,slot,type,grade,ilvl,price,mods,base:B.name,aff:aff.map(a=>a[0]),dyn:true};
  if(slot==='acc')def.icon=ACC_KINDS[type].icon;return def}
function registerItem(def){const id=dynId();ITEMS[id]=def;S.dyn=S.dyn||{};S.dyn[id]=def;return id}
function grantDef(def){return grantItem(registerItem(def))}

/* ---------- 유니크·전설: 정해진 대로 (기본 능력만 아이템 레벨로) ---------- */
const UNIQUE={
  w_gsword4:['흑요 언월도',{critDmg:20,execute:10,procFire:8,hpPct:5},'칼날에 흑요석 맹세를 새긴 언월도.'],
  w_gsword5:['곰신의 청룡 언월도',{atkPct:15,crit:6,killHeal:3,s1Rank:1,allAtk:2},'곰신이 하랑의 첫 족장에게 내렸다는 용머리 언월도.'],
  w_sword4:['푸른 서약',{aspd:10,lifesteal:3,acc:6,procLight:6},'소꿉친구의 맹세가 깃든 푸른 장검.'],
  w_sword5:['청광검',{aspd:12,skillDmg:15,procLight:12,crit:5,s1Rank:1},'번개를 머금은 왕가의 보검.'],
  w_fan4:['봉황선',{skillDmg:15,burn:5,procFire:10,cdr:4},'봉황의 깃털로 엮은 철선.'],
  w_fan5:['천호선',{skillDmg:25,cdr:8,splashPct:15,procFire:12,n1Rank:1},'하늘 여우가 쓰던 부채.'],
  w_spear4:['송곳니 장창',{crit:6,armorPen:10,rangePct:6,counter:5},'요동 창장들에게 전해지는 장창.'],
  w_spear5:['천둥창',{crit:8,aspd:10,procLight:12,armorPen:12,s1Rank:1},'벼락을 부르는 전설의 창.'],
  w_polearm4:['월하 언월도',{critDmg:20,atkPct:6,procFrost:8,dmgRed:3},'달빛 아래 벼린 언월도.'],
  w_polearm5:['파천극',{critDmg:30,atkPct:10,execute:10,armorPen:10,allRank:1},'하늘을 가른다는 전설의 극.'],
  w_bow4:['백은 매',{rangePct:10,crit:6,acc:8,procFrost:8},'매처럼 빠른 은빛 활.'],
  w_bow5:['천랑궁',{rangePct:15,crit:10,aspd:10,procLight:10,n1Rank:1},'하늘 늑대의 힘줄로 만든 활.'],
  w_dagger4:['녹엽 쌍인',{aspd:12,crit:6,eva:5,lifesteal:2},'잎사귀처럼 가벼운 쌍검.'],
  w_dagger5:['월광 쌍인',{aspd:18,crit:10,lifesteal:4,procFrost:10,killHeal:2},'달빛을 벼린 쌍검.'],
  w_flute4:['청룡적',{allAtk:3,healBonus:12,cdr:4,procShield:8},'청룡의 뼈로 깎은 피리.'],
  w_flute5:['만파식적',{allAtk:6,healBonus:20,dmgRed:5,ultCdr:10,allRank:1},'모든 파도를 잠재운다는 전설의 피리.'],
  w_brush4:['묵룡필',{skillDmg:15,cdr:6,procFire:8,acc:5},'먹으로 용을 그린다는 붓.'],
  w_brush5:['천서필',{skillDmg:25,cdr:12,skill2Dmg:15,procLight:10,n1Rank:1},'하늘의 글을 쓴다는 붓.'],
  a_plate4:['토성 갑주',{dmgRed:6,counter:5,hpPct:6,procShield:10},'흙 성벽처럼 두꺼운 갑주.'],
  a_plate5:['곰가죽 왕갑',{dmgRed:10,hpPct:10,regen:.5,lowHpRed:8,procShield:12},'곰신의 가죽을 덧댄 왕의 갑옷.'],
  a_light4:['흑철 찰갑',{aspd:6,dmgRed:4,eva:4,armorPen:4},'한나라 장수에게서 빼앗은 찰갑.'],
  a_light5:['천마 찰갑',{aspd:10,spd:8,dmgRed:6,eva:6,procFrost:8},'천마의 갈기로 엮은 찰갑.'],
  a_cloth4:['홍련 도포',{skillDmg:12,cdr:6,regen:.3,procFire:6},'붉은 연꽃을 수놓은 도포.'],
  a_cloth5:['천의무봉',{skillDmg:20,cdr:10,dmgRed:6,ultCdr:8,n1Rank:1},'바느질 자국 하나 없는 하늘의 옷.'],
  a_leather4:['숲의 망토',{spd:8,crit:5,eva:5,acc:5},'숲의 정령이 엮은 망토.'],
  a_leather5:['바람의 외투',{spd:12,crit:8,aspd:8,eva:8,procLight:8},'바람처럼 가벼운 외투.'],
  r_hawk:['매 깃털 부적',{acc:10,crit:3,rangePct:5,procLight:5},'명궁의 매가 남긴 깃털.','ring'],
  r_mist:['안개 비단 띠',{eva:8,dmgRed:3,spd:5,procShield:8},'안개처럼 몸을 감추는 비단.','norigae'],
  r_moon:['달그림자 노리개',{eva:8,spd:4,lifesteal:2,procFrost:6},'요호족이 달밤에 엮은 노리개.','norigae'],
  r_crow:['삼족오 구슬',{acc:12,crit:5,allAtk:3,ultCdr:10,allRank:1},'해를 품은 세 발 까마귀의 구슬.','amulet',5],
  r_bear:['웅녀의 목걸이',{hpPct:12,regen:.6,dmgRed:5,squadHp:8,procShield:15},'곰에서 사람이 된 웅녀가 남긴 목걸이.','amulet',5],
};
const UICON={r_hawk:['icons_r',0,0],r_crow:['icons_r',1,0],r_mist:['icons_r',2,0],r_moon:['icons_r',3,0],r_bear:['icons_c',2,0]};
for(const id in UNIQUE){const [name,mods,desc,acc,gr]=UNIQUE[id];const old=ITEMS[id]||{};const slot=acc?'acc':old.slot,type=acc||old.type,grade=gr||(acc?4:old.grade);
  const B=itemBase(slot,type,10);ITEMS[id]={name,slot,type,grade,price:0,mods:{...B.mods,...mods},fixed:mods,desc,special:true,ilvl:10,icon:UICON[id]};}
function makeSpecial(id,ilvl){const T=ITEMS[id];const B=itemBase(T.slot,T.type,ilvl);
  return{name:T.name,slot:T.slot,type:T.type,grade:T.grade,ilvl,price:0,mods:{...B.mods,...T.fixed},desc:T.desc,special:true,base:B.name,icon:T.icon,uniq:id}}
function partyIlvl(){let m=1;PARTY.forEach(k=>m=Math.max(m,S.gens[k].lv));return m}
const _grantItemL=grantItem;grantItem=function(id){const T=ITEMS[id];if(T&&T.fixed)return _grantItemL(registerItem(makeSpecial(id,partyIlvl())));return _grantItemL(id)};

/* ---------- 아이콘 ---------- */
const _iconOfL=iconOf;iconOf=function(id){const it=ITEMS[id];if(it&&it.icon)return it.icon;if(it&&it.dyn&&it.slot==='weapon')return['icons_w',WCOL[it.type],Math.min(4,it.grade-1)];
  if(it&&it.dyn&&it.slot==='armor')return['icons_a',Math.min(4,it.grade-1),AROW[it.type]];return _iconOfL(id)};

/* ---------- 떨어뜨리기 ---------- */
/* 드랍 등급 (2026-12-05 짱쌤): 일반 전투 전설 0.01% · 유니크 0.1% · 레어 15% · 희귀 35% · 노멀 나머지
   막 보스·중간 보스 전투(보스 무리가 있는 전투): 전설 1% · 유니크 3% · 레어 15% · 희귀 36% · 노멀 나머지
   (전투 난도·적 규모·게임 난도는 여러 번 굴려 높은 것을 고르는 방식으로 그 위에 더해짐) */
function rollIsBoss(boss){try{return !!(boss||(W&&W.def&&(W.def.win==='boss'||(typeof ACT_BOSS!=='undefined'&&ACT_BOSS.has(W.bid))||(W.def.groups||[]).some(g=>g.boss))))}catch(e){return !!boss}}
/* 고등급 발견(magicFind, js/mfind.js): 출전 장수 평균(장수마다 최대 100)을 0~100으로 보고 그만큼 최대치 쪽으로 올림
   일반: 전설 0.01→0.5% · 유니크 0.1→1% / 보스: 전설 1→5% · 유니크 3→10% (최대치를 넘지 않음) */
function rollGrade(boss){const r=Math.random()*100;const t=typeof partyMF==='function'?Math.max(0,Math.min(1,partyMF()/100)):0;
  if(rollIsBoss(boss)){const L=1+4*t,U=3+7*t;if(r<L)return 5;if(r<L+U)return 4;if(r<L+U+15)return 3;if(r<L+U+51)return 2;return 1}
  const L=.01+.49*t,U=.1+.9*t;if(r<L)return 5;if(r<L+U)return 4;if(r<L+U+15)return 3;if(r<L+U+50)return 2;return 1}
function randomSlotType(){const r=Math.random();const own=Math.random()<.75;
  if(r<.45){const t=own?GEN[rnd(PARTY)].wtype:rnd(Object.keys(WTYPES));return['weapon',t]}
  if(r<.8){const t=own?GEN[rnd(PARTY)].atype:rnd(Object.keys(ATYPES));return['armor',t]}
  return['acc',rnd(Object.keys(ACC_KINDS))]}
function rollDrop(ilvl,boss){const g=rollGrade(boss);
  if(g>=4){const pool=Object.keys(UNIQUE).filter(id=>ITEMS[id].grade===g);const id=rnd(pool);return registerItem(makeSpecial(id,ilvl))}
  const [slot,type]=randomSlotType();return registerItem(makeItem(slot,type,g,ilvl))}
function rollLoot(rep,lv,first,side,boss){
  let n=(Math.random()<.35+.02*lv?1:0)+(first&&!side?1:0)+(boss&&first?1:0);
  for(let i=0;i<n;i++){const id=rollDrop(lv+(Math.random()<.3?1:0),boss);_grantItemL(id);const it=ITEMS[id];
    rep.drops.push(`[${GRADE[it.grade]}] ${it.name}`);(rep.loot=rep.loot||[]).push(id)}}

/* ---------- 상점: 무작위 물건 (전투가 끝날 때마다 바뀜) ---------- */
function shopIlvl(){return Math.max(1,Math.min(99,partyIlvl()))}
function refreshShop(){const L=shopIlvl();const st=[];
  PARTY.forEach(k=>{st.push(makeItem('weapon',GEN[k].wtype,Math.random()<.3?2:1,L))});
  const at=[...new Set(PARTY.map(k=>GEN[k].atype))];at.forEach(t=>st.push(makeItem('armor',t,Math.random()<.3?2:1,L)));
  for(let i=0;i<3;i++)st.push(makeItem('acc',rnd(Object.keys(ACC_KINDS)),Math.random()<.25?2:1,L));
  if(Math.random()<.35){const [s,t]=randomSlotType();const d=makeItem(s,t,3,L);d.price*=1.5;st.push(d)}
  S.shopStock=st}
function buyStock(i){const d=S.shopStock&&S.shopStock[i];if(!d||S.gold<d.price)return false;S.gold-=d.price;grantDef(d);S.shopStock.splice(i,1);saveGame();return true}
const _battleRewardsL=battleRewards;battleRewards=function(win){const r=_battleRewardsL(win);if(win){refreshShop();saveGame()}return r};

/* ---------- 전투: 아이템 스킬(번개·화염·서리·보호막) ---------- */
const PROC_KEYS=['procLight','procFire','procFrost','procShield'];
function eqMods(key){const g=S.gens[key],M={};if(!g)return M;for(const s in g.eq){const it=itemOf(g.eq[s]);if(it)for(const k in it.mods)M[k]=(M[k]||0)+it.mods[k]}return M}
const _genFinalL=genFinal;genFinal=function(key,lv){const f=_genFinalL(key,lv);if(!lv&&S.gens[key]){const M=eqMods(key);f.procs={};PROC_KEYS.forEach(k=>{if(M[k])f.procs[k]=M[k]})}return f};
const _makeUnitL=makeUnit;makeUnit=function(o){const u=_makeUnitL(o);if(o.gen&&o.stats&&o.stats.procs)u.procs=o.stats.procs;return u};
let procT=0;
const _damageL=damage;damage=function(src,t,amt,opt){opt=opt||{};const r=_damageL(src,t,amt,opt);
  if(!W||opt.proc||opt.dot||!(r>0))return r;
  if(src&&src.procs&&!t.dead&&src.team!==t.team){const P=src.procs,A=atkOf(src);
    if(P.procLight&&Math.random()*100<P.procLight){let n=0;W.units.filter(e=>!e.dead&&e.team!==src.team&&Math.hypot(e.x-t.x,e.y-t.y)<130).slice(0,3).forEach(e=>{damage(src,e,A*.6,{proc:true,sure:true});W.fx.push({k:'crit',x:e.x,y:e.y-20,t:0});n++});
      W.fx.push({k:'ring',x:t.x,y:t.y-10,t:0,c:'#cfe8ff',r:60});if(W.time-procT>.4){procT=W.time;sfx('thunder')}}
    if(P.procFire&&Math.random()*100<P.procFire){W.fx.push({k:'boom',x:t.x,y:t.y-10,t:0});W.units.filter(e=>!e.dead&&e.team!==src.team&&Math.hypot(e.x-t.x,e.y-t.y)<60).forEach(e=>damage(src,e,A*.7,{proc:true,sure:true}))}
    if(P.procFrost&&Math.random()*100<P.procFrost&&!t.dead){addBuff(t,'spd',-50,2,'ifrost');addBuff(t,'aspd',-30,2,'ifrost');damage(src,t,A*.3,{proc:true,sure:true});W.fx.push({k:'ring',x:t.x,y:t.y-10,t:0,c:'#bfeaff',r:30})}}
  if(t&&t.procs&&t.procs.procShield&&!t.dead&&src&&src.team!==t.team&&Math.random()*100<t.procs.procShield&&!(t.buffs||[]).some(b=>b.tag==='ishield')){
    addBuff(t,'dmgRed',30,3,'ishield');W.fx.push({k:'ring',x:t.x,y:t.y-14,t:0,c:'#ffe9a0',r:36})}
  return r};

/* ---------- 기술 랭크 옵션 ---------- */
const _actRankL=actRank;actRank=function(key,id){const r=_actRankL(key,id);if(!r)return 0;const M=eqMods(key);return r+(M[id+'Rank']||0)+(M.allRank||0)};

/* ---------- 저장 데이터: 무작위 아이템 정의 다시 등록 ---------- */
if(typeof S!=='undefined'&&S){if(S.dyn)for(const id in S.dyn)ITEMS[id]=S.dyn[id];if(!S.shopStock)refreshShop();saveGame()}
const _loadL=typeof loadSave==='function'?loadSave:null;
function itemLines(it){const fx=it.fixed||{};const base=['atk','hp','def'];const B=Object.entries(it.mods).filter(([k])=>base.includes(k)&&!fx[k]);
  const ex=Object.entries(it.mods).filter(([k])=>!base.includes(k)||fx[k]);
  return{base:B.map(([k,v])=>`${MOD_NAME[k]} ${v}`).join(' · '),extra:ex.map(([k,v])=>`${MOD_NAME[k]||k} +${v}`)}}

/* ---------- 처음 장비·합류 장비도 새 방식으로 ---------- */
const STATIC_BASE=/^[wa]_[a-z]+[123]$/;
function convertStatic(s,inv){const it=ITEMS[inv.id];if(!it||!STATIC_BASE.test(inv.id))return;const def=makeItem(it.slot,it.type,1,1);
  s.dynN=(s.dynN||0)+1;const id='x'+s.dynN;s.dyn=s.dyn||{};s.dyn[id]=def;ITEMS[id]=def;inv.id=id}
const _newSaveL=newSave;newSave=function(){const s=_newSaveL();s.inv.forEach(i=>convertStatic(s,i));return s};
const _grantItemL2=grantItem;grantItem=function(id){if(STATIC_BASE.test(id)&&ITEMS[id]){const it=ITEMS[id];return _grantItemL2(registerItem(makeItem(it.slot,it.type,it.grade,partyIlvl())))}return _grantItemL2(id)};

/* ---------- 새 아이콘: 장신구 기본(icons_k) · 유니크/전설(icons_u) ---------- */
['ring','amulet','norigae','bracelet'].forEach((t,i)=>ACC_KINDS[t].icon=['icons_k',i,0]);
['w_gsword4','w_gsword5','w_sword4','w_sword5','w_fan4','w_fan5','w_spear4','w_spear5','w_polearm4','w_polearm5','w_bow4','w_bow5',
 'w_dagger4','w_dagger5','w_flute4','w_flute5','w_brush4','w_brush5','a_plate4','a_plate5','a_light4','a_light5','a_cloth4','a_cloth5',
 'a_leather4','a_leather5','r_bear'].forEach((id,i)=>{if(ITEMS[id])ITEMS[id].icon=['icons_u',i%6,Math.floor(i/6)]});
for(const id in ITEMS){const it=ITEMS[id];if(it&&it.dyn&&it.slot==='acc'&&ACC_KINDS[it.type])it.icon=ACC_KINDS[it.type].icon}
const _iconOfU=iconOf;iconOf=function(id){const it=ITEMS[id];if(it&&it.uniq&&ITEMS[it.uniq]&&ITEMS[it.uniq].icon)return ITEMS[it.uniq].icon;if(it&&it.dyn&&it.slot==='acc'&&ACC_KINDS[it.type])return ACC_KINDS[it.type].icon;return _iconOfU(id)};
const _iconHTMLU=iconHTML;iconHTML=function(id,sz=32){const ic=typeof id==='string'?iconOf(id):id;if(ic&&(ic[0]==='icons_u'||ic[0]==='icons_k')){const n=ic[0]==='icons_u'?6:4;
  return`<i class="ico" style="width:${sz}px;height:${sz}px;background-image:url(assets/${ic[0]}.png?v=3);background-position:-${ic[1]*sz}px -${ic[2]*sz}px;background-size:${n*sz}px auto"></i>`}return _iconHTMLU(id,sz)};
