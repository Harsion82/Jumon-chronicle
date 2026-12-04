"use strict";
/* =====================================================================
   이벤트 전장 — 지도 「🎪 이벤트 전장」에서 들어감 (1막 「도깨비 대장 두억」을 깨면 열림)
   🐷 비밀의 돼지우리 (ev_pig): 아이템 파밍. 웨이브 10번 × 5무리, 5웨이브 흑돼지 대장 · 10웨이브 돼지왕
      - 아이템 약 3배: 웨이브마다 1개 확정(5웨이브 +1, 10웨이브 +2 유니크 이상) + 처치마다 0.8%
      - 모든 아이템이 나올 수 있음 (모든 종류·유니크·전설·각 막 선물 장비), 경험치 50%
   👹 도깨비 방망이 수련터 (ev_gob): 경험치 파밍. 150초 동안 도깨비 떼, 연속 처치 콤보(최대 ×3)
      - 30초마다 황금 도깨비(도망침): 잡으면 경험치·골드 크게 · 아이템 없음 · 골드 조금
   · 공통: 적 레벨 = 부대 최고 레벨 · 죽어도 무덤에 가지 않음 · 「🏳 철수」로 언제든 나감(얻은 것은 가짐)
   · 그림: m_pigpen·m_gobfield·t_pig·t_goldgob이 오기 전에는 기존 맵·몬스터 그림을 빌려 씀
   ===================================================================== */
(function(){const L={m_pigpen:'jpg',m_gobfield:'jpg',t_pig:'png',t_goldgob:'png'};
  for(const k in L){const src=`assets/${k}.${L[k]}?v=1`;const im=new Image();im.onload=()=>{IMG[k]=im;ASSET_LIST[k]=src};im.src=src}})();
Object.assign(CLS,{
  pig_hal:{name:'할버드 돼지',hp:260,atk:17,def:5,rng:38,cd:1.15,spd:70,kind:'melee'},
  pig_boar:{name:'흑돼지 중갑병',hp:420,atk:21,def:9,rng:40,cd:1.3,spd:60,kind:'melee'},
  pig_shaman:{name:'돼지 무당',hp:200,atk:10,def:3,rng:140,cd:1.6,spd:58,kind:'healer',heal:16},
  pig_king:{name:'돼지왕',hp:600,atk:26,def:10,rng:46,cd:1.4,spd:56,kind:'melee'},
  gob_gold:{name:'황금 도깨비',hp:150,atk:1,def:3,rng:20,cd:2,spd:118,kind:'melee'},
  gob_wrest:{name:'도깨비 장사',hp:360,atk:18,def:7,rng:32,cd:1.2,spd:52,kind:'melee'}});
const EV_ROW={pig_hal:['t_pig',0],pig_boar:['t_pig',1],pig_shaman:['t_pig',2],pig_king:['t_pig',3],gob_gold:['t_goldgob',0],gob_wrest:['t_goldgob',1]};
const EV_FALL={pig_hal:['m9_boar',''],pig_boar:['m10_boar','brightness(.6)'],pig_shaman:['m9_boar','sepia(.6) saturate(1.6) hue-rotate(250deg)'],
  pig_king:['m10_boar','sepia(1) saturate(3) brightness(1.15)'],gob_gold:['gob','sepia(1) saturate(4) brightness(1.35)'],gob_wrest:['hobgob','saturate(1.5) hue-rotate(-20deg)']};
const _makeUnitEV=makeUnit;makeUnit=function(o){if(o.gen||!EV_ROW[o.cls])return _makeUnitEV(o);const [sh,row]=EV_ROW[o.cls];
  if(IMG[sh]){const u=_makeUnitEV(o);u.sheet=sh;u.row=row;u.mon=true;return u}
  const [fc,filt]=EV_FALL[o.cls];const u=_makeUnitEV(Object.assign({},o,{cls:fc}));u.cls=o.cls;u.kind=CLS[o.cls].kind;u.proj=CLS[o.cls].proj;if(filt)u.filt=filt;return u};
if(typeof CLS_INFO!=='undefined')Object.assign(CLS_INFO,{pig_hal:{role:'근접',desc:'두 발로 서서 할버드를 휘두르는 돼지.'},pig_boar:{role:'방어',desc:'엄니 난 흑돼지. 단단하다.'},
  pig_shaman:{role:'치유',desc:'뼈 방울로 돼지들을 고친다. 먼저 잡자.'},pig_king:{role:'보스',desc:'돼지우리의 왕. 황금 할버드.'},
  gob_gold:{role:'보물',desc:'금 자루를 메고 도망치는 도깨비. 잡으면 대박.'},gob_wrest:{role:'근접',desc:'방망이를 든 도깨비 장사.'}});

Object.assign(SFXS,{pig_grunt:['pig_grunt'],pig_die:['pig_die'],coinburst:['coinburst'],combo:['combo'],gob_laugh:['gob_laugh']});
Object.assign(BGM_FILES,{pigpen:'bgm_pigpen',gobfield:'bgm_gobfield'});
(function(){const f=(cx,cy)=>{const o=[];for(let i=0;i<10;i++){const r=i?28+22*Math.sqrt(i):0,a=i*2.4;o.push([Math.round(cx+Math.cos(a)*r),Math.round(cy+Math.sin(a)*r*.7)])}return o};
  START.pigpen=f(871,880);START.gobfield=f(861,880)})();
const EVMAP={pig:()=>IMG.m_pigpen&&GRIDS.m_pigpen?['m_pigpen','pigpen']:['m_farm','farmGate'],gob:()=>IMG.m_gobfield&&GRIDS.m_gobfield?['m_gobfield','gobfield']:['m_caveent','caveentSW']};
BATTLES.ev_pig={name:'비밀의 돼지우리',map:'m_farm',start:'farmGate',enemyLv:1,side:true,event:'pig',groups:[],win:'event',objective:'',gold:1,bgm:'battle'};
BATTLES.ev_gob={name:'도깨비 방망이 수련터',map:'m_caveent',start:'caveentSW',enemyLv:1,side:true,event:'gob',groups:[],win:'event',objective:'',gold:1,bgm:'battle'};
/* 이벤트 던전 열림 — 어느 게임 난도에서 깼든
   · 도깨비 방망이 수련터(경험치): 1장 1막 3전투 「약초 할머니 호위」(a1_3)
   · 비밀의 돼지우리(장비·금화): 2장을 끝내면(b10_10) — 가챠가 생겨서 장비 이벤트는 늦게 */
const EV_OPEN_ID='a1_3',EV_PIG_ID='b10_10';
function evCleared(id){if(!S)return false;const real=(typeof TV_REAL!=='undefined'&&TV_REAL)||S.clears||{};if(real[id])return true;
  const J=S.jtc||{};for(const j in J)for(const t in J[j])if(J[j][t]&&J[j][t][id])return true;return false}
function evUnlocked(){return evCleared(EV_OPEN_ID)}
function evPigOpen(){return evCleared(EV_PIG_ID)}
function evLv(){let m=1;PARTY.forEach(k=>m=Math.max(m,S.gens[k].lv));return Math.min(120,m)}

/* ---------- 들어가기 ---------- */
function startEvent(kind){const id='ev_'+kind;const d=BATTLES[id];const [mp,st]=EVMAP[kind]();d.map=mp;d.start=st;d.enemyLv=evLv();d.bgm=kind==='pig'?'pigpen':'gobfield';
hide('mapui');hide('modal');beginBattle(id)}
function openEventPick(){const box=$('modalBox');
  box.innerHTML=`<div class="picker evpick"><h3>🎪 이벤트 전장</h3><div class="dim small">적 레벨은 지금 부대의 최고 레벨(Lv${evLv()})에 맞춰져요. 여기서는 쓰러져도 무덤에 가지 않고, 나오면 모두 원래대로 돌아와요.</div>
    <div class="evcards"><button class="evc ${evPigOpen()?'':'evlock'}" data-ev="pig" ${evPigOpen()?'':'disabled'}><b>🐷 비밀의 돼지우리</b><small>할버드 돼지 떼 · 10웨이브 · 돼지왕</small><span>${evPigOpen()?'아이템 약 3배 · 모든 장비가 나옴<br>✨ 드물게 황금돼지 (유니크 이상 확정)<br>경험치는 적게':'🔒 2장을 끝내면 열려요'}</span></button>
    <button class="evc" data-ev="gob"><b>👹 도깨비 방망이 수련터</b><small>150초 · 연속 처치 콤보 · 황금 도깨비</small><span>경험치 많이 (이야기 전투 약 4배) · 골드 조금<br>아이템은 안 나옴</span></button></div>
    <div class="btnrow"><button id="evx">닫기</button></div></div>`;show('modal');$('evx').onclick=()=>hide('modal');
  box.querySelectorAll('[data-ev]').forEach(b=>b.onclick=()=>{if(b.dataset.ev==='pig'&&!evPigOpen()){toast('비밀의 돼지우리는 2장을 끝내면 열려요');return}sfx('click');startEvent(b.dataset.ev)})}
const _showMapEV=showMap;showMap=function(...a){const r=_showMapEV(...a);try{if(evUnlocked()&&S.flags&&!S.flags.evOpenMsg){S.flags.evOpenMsg=1;saveGame();setTimeout(()=>toast('🎪 이벤트 던전 「도깨비 방망이 수련터」가 열렸어요! 경험치를 많이 받아요'),700)}else if(evPigOpen()&&S.flags&&!S.flags.evPigMsg){S.flags.evPigMsg=1;saveGame();setTimeout(()=>toast('🐷 이벤트 던전 「비밀의 돼지우리」가 열렸어요! 장비가 많이 나와요'),700)}const M=$('mapui');if(M&&evUnlocked()&&!M.querySelector('#evBtn')){const b=document.createElement('button');b.id='evBtn';b.textContent='🎪 이벤트 전장';
  b.onclick=e=>{e.stopPropagation();sfx('click');openEventPick()};M.appendChild(b)}}catch(e){console.error(e)}return r};

/* ---------- 전투 시작 ---------- */
const _newBattleEV=newBattle;newBattle=function(id){const r=_newBattleEV(id);const d=BATTLES[id];if(!d||!d.event){return r}
  W.ev={kind:d.event,wave:0,spawned:0,next:2,exp:0,gold:0,loot:0,combo:0,comboT:0,best:0,kills:0,goldT:28,timeLeft:150,done:false};
  if(d.event==='pig'){W.expMul*=.5;W.troopExpMul*=.5;W.profMul*=.5}else{W.expMul*=.5;W.troopExpMul*=3;W.profMul*=2}
  evObjective();return r};
function evObjective(){const E=W.ev,d=W.def;if(E.kind==='pig')d.objective=E.wave?`웨이브 ${E.wave}/10 — 돼지 떼를 쓸어버리세요 · 전리품 ${E.loot}개`:'돼지들이 몰려옵니다…';
  else d.objective=`남은 시간 ${Math.max(0,Math.ceil(E.timeLeft))}초 · 처치 ${E.kills} · 콤보 ×${evComboMul().toFixed(1)} (최고 ${E.best})`}
function evSpawnPos(){const G=W.gens.filter(g=>!g.dead);const cx=G.length?G.reduce((s,g)=>s+g.x,0)/G.length:W.w/2,cy=G.length?G.reduce((s,g)=>s+g.y,0)/G.length:W.h/2;
  let best=null,bd=-1;for(let k=0;k<40;k++){const x=80+Math.random()*(W.w-160),y=80+Math.random()*(W.h-160);if(!walkable(x,y))continue;const d=Math.hypot(x-cx,y-cy);
    if(d>380&&d<900){return[x,y]}if(d>bd){bd=d;best=[x,y]}}return best||[W.w/2,80]}
function evSpawn(list,pos,o){o=o||{};const lv=W.enemyLv,out=[];W.groups.push({aggro:true,r:9999,at:pos});const gi=W.groups.length-1;
  list.forEach((c,i)=>{const a=i*2.4,rr=i?28+16*Math.sqrt(i):0;let x=pos[0]+Math.cos(a)*rr,y=pos[1]+Math.sin(a)*rr*.7;
    if(!walkable(x,y)){const [gx,gy]=nearestWalkCell(Math.floor(x/CELL),Math.floor(y/CELL));x=(gx+.5)*CELL;y=(gy+.5)*CELL}
    const f=troopFinal(c,lv,{},{},{});const cap=o.cap&&i===0;f.hp=Math.round(f.hp*W.mul[0]*BAL.ehp*BAL.armyHp*(o.hp||1)*(cap?o.capHp||3:1));f.atk*=W.mul[1]*BAL.eatk*BAL.armyAtk*(o.atk||1)*(cap?1.4:1);
    const u=makeUnit({team:1,cls:c,x,y,group:gi,stats:f});if(cap){u.boss=true;u.bossName=o.capName||CLS[c].name;u.scale=o.scale||1.5;u.r=30;if(o.isBoss)W.boss=u}
    if(o.each)o.each(u);W.units.push(u);out.push(u)});
  W.fx.push({k:'ring',x:pos[0],y:pos[1]-10,t:0,c:'#ff9a6a',r:70});return out}

/* ---------- 돼지우리: 웨이브 ---------- */
function pigWave(n){const m=1+.06*(n-1);const pts=[];for(let i=0;i<5;i++)pts.push(evSpawnPos());
  pts.forEach((p,gi)=>{const k=3+Math.floor(n/3);const L=[];
    if(n===10&&gi===0){evSpawn(['pig_king','pig_boar','pig_boar','pig_shaman'],p,{hp:m,atk:m,cap:true,capHp:9,capName:'돼지왕',scale:2,isBoss:true});return}
    if(n===5&&gi<2){L.push('pig_boar')}
    for(let i=0;i<k;i++)L.push(n>=3&&i%3===2?'pig_boar':'pig_hal');if(n>=4&&gi%2===0)L.push('pig_shaman');
    evSpawn(L,p,{hp:m,atk:m,cap:n===5&&gi<2,capHp:3,capName:'흑돼지 대장',scale:1.5})});
  W.ev.wave=n;sfx('pig_grunt');evBanner(n===10?'🐷 웨이브 10 — 돼지왕 등장!':`🐷 웨이브 ${n} / 10`);evObjective()}
function evBanner(t,c){let b=document.getElementById('evban');if(!b){b=document.createElement('div');b.id='evban';(document.getElementById('hud')||document.body).appendChild(b)}
  b.style.borderColor=c||'#ffd27a';b.textContent=t;b.classList.remove('go');void b.offsetWidth;b.classList.add('go')}
/* 모든 장비가 나오는 돼지우리 전리품 */
function pigDrop(lv,minG,exact){const r=Math.random()*100;let g=r<4?5:r<13?4:r<38?3:r<70?2:1;if(minG)g=exact?minG:Math.max(g,minG);let d;
  if(g>=4){const pool=Object.keys(ITEMS).filter(k=>ITEMS[k].fixed&&!ITEMS[k].dyn&&ITEMS[k].grade===g);d=makeSpecial(rnd(pool),lv+(Math.random()*3|0))}
  else{const s=Math.random();const slot=s<.45?'weapon':s<.8?'armor':'acc';const type=rnd(Object.keys(slot==='weapon'?WTYPES:slot==='armor'?ATYPES:ACC_KINDS));d=makeItem(slot,type,g,lv+(Math.random()*3|0))}
  const id=registerItem(d);_grantItemL(id);W.ev.loot++;(W.ev.lootList=W.ev.lootList||[]).push(`[${GRADE[d.grade]}] ${d.name}`);
  pushText(W.gens[W.ctrl].x,W.gens[W.ctrl].y-90,`🎁 ${GRADE[d.grade]} ${d.name}`,GRADE_COLOR[d.grade],d.grade>=4?1:0);if(d.grade>=4)sfx('coins');saveGame();return id}

/* ---------- 수련터: 도깨비 떼 · 콤보 · 황금 도깨비 ---------- */
function evComboMul(){return Math.min(3,1+W.ev.combo*.05)}
function gobPack(){const n=2+(Math.random()*3|0);const L=[];for(let i=0;i<n;i++)L.push(rnd(['gob','gob','gspear','garcher','gbomb','hobgob']));if(Math.random()<.25)L.push('gob_wrest');
  evSpawn(L,evSpawnPos(),{hp:.6,atk:.8})}
function gobGolden(){const u=evSpawn(['gob_gold'],evSpawnPos(),{hp:2.2,atk:0,each:x=>{x.golden=true;x.goldEnd=W.time+24;x.bossName='황금 도깨비';x.scale=1.25}})[0];
  evBanner('💰 황금 도깨비가 나타났다! 도망치기 전에 잡으세요!','#ffd54a');sfx(SFXS.gob_laugh?'gob_laugh':'coins');if(u)W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#ffd54a',r:90})}
const _enemyAIEV=enemyAI;enemyAI=function(u,dt){if(!u.golden)return _enemyAIEV(u,dt);
  if(W.time>=u.goldEnd){u.dead=true;u.hp=0;u.deadT=0;pushText(u.x,u.y-40,'황금 도깨비가 도망쳤다…','#ffd54a',1);return}
  if(!u.fleeT||W.time>u.fleeT||Math.hypot(u.x-u.fx,u.y-u.fy)<30){const G=W.gens.filter(g=>!g.dead);let best=[u.x,u.y],bd=-1;
    for(let k=0;k<16;k++){const x=60+Math.random()*(W.w-120),y=60+Math.random()*(W.h-120);if(!walkable(x,y))continue;const d=Math.min(...G.map(g=>Math.hypot(g.x-x,g.y-y)));if(d>bd){bd=d;best=[x,y]}}
    u.fx=best[0];u.fy=best[1];u.fleeT=W.time+2.5}
  moveTo(u,u.fx,u.fy,dt,1);if(Math.random()<dt*3)W.fx.push({k:'crit',x:u.x,y:u.y-10,t:0})};

/* ---------- 매 프레임 ---------- */
const _updateEV=update;update=function(dt){_updateEV(dt);const E=W&&W.ev;if(!E||W.over)return;
  if(E.endAt){if(W.time>=E.endAt){E.endAt=0;endBattle(true)}return}
  if(E.kind==='pig'){const alive=W.units.some(u=>!u.dead&&u.team===1);
    if(E.wave===0||(!alive&&!E.wait)){if(E.wave>0&&!E.wait){E.wait=W.time+3.5;const n=E.wave;pigDrop(W.enemyLv);if(n===5)pigDrop(W.enemyLv);if(n===10){pigDrop(W.enemyLv,4);pigDrop(W.enemyLv,3)}
        evBanner(n===10?'🏆 돼지우리 정복!':`웨이브 ${n} 돌파! 전리품 지금까지 ${E.loot}개`,'#9fffb0');evObjective();if(n===10){E.done=true;E.endAt=W.time+1.8}}
      else if(E.wave===0&&W.time>=E.next)pigWave(1)}
    else if(E.wait&&W.time>=E.wait&&E.wave<10){E.wait=0;pigWave(E.wave+1)}}
  else{E.timeLeft-=dt;if(E.combo&&W.time>E.comboT){E.combo=0}
    E.spT=(E.spT||0)-dt;const alive=W.units.filter(u=>!u.dead&&u.team===1).length;if(E.spT<=0&&alive<42){E.spT=1.1;gobPack()}
    if(W.time>=E.goldT){E.goldT+=30;gobGolden()}
    if(E.timeLeft<=0&&!E.done){E.done=true;W.units.forEach(u=>{if(u.team===1&&!u.dead){u.dead=true;u.deadT=0}});evBanner('⏱ 수련 끝!','#9fffb0');E.endAt=W.time+1.2}
    E.oT=(E.oT||0)-dt;if(E.oT<=0){E.oT=.25;evObjective()}}};
const _checkEndEV=checkEnd;checkEnd=function(){if(!W||!W.ev)return _checkEndEV();if(W.over)return;if(W.gens.every(g=>g.dead))endBattle(false)};
const _killEV=kill;kill=function(u,src){const E=W&&W.ev;const r=_killEV(u,src);if(!E||!u||u.team!==1||u.petOwner)return r;
  if(E.kind==='pig'){if(Math.random()<.008)pigDrop(W.enemyLv);if(SFXS.pig_die&&Math.random()<.35)sfx('pig_die')}
  else{E.kills++;E.combo=W.time<=E.comboT||!E.combo?E.combo+1:1;E.comboT=W.time+3;E.best=Math.max(E.best,E.combo);const lv=W.enemyLv;const cm=evComboMul();
    let ex=genBattleExp(lv)*.0041*cm,gd=Math.round((2+lv)*.25);
    if(u.golden){ex=genBattleExp(lv)*.11;gd=Math.round((150+110*lv)*.12);evBanner(`💰 황금 도깨비 잡았다! 골드 +${gd}`,'#ffd54a');sfx(SFXS.coinburst?'coinburst':'coins');W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#ffd54a',r:120})}
    E.exp+=ex;E.gold+=gd;if(E.combo%10===0){pushText(u.x,u.y-50,`${E.combo} 콤보! ×${cm.toFixed(1)}`,'#ffe27a',1);if(SFXS.combo)sfx('combo')}}
  return r};

/* ---------- 결과: 무덤 없음 · 아이템 없음(수련터) · 보너스 경험치·골드 ---------- */
const _commitDeathsEV=commitDeaths;commitDeaths=function(){if(W&&W.ev){W.deathsDone=true;return[]}return _commitDeathsEV()};
const _rollLootEV=rollLoot;rollLoot=function(rep,...a){if(W&&W.ev)return;return _rollLootEV(rep,...a)};
const _battleRewardsEV=battleRewards;battleRewards=function(win){const E=W&&W.ev;if(!E)return _battleRewardsEV(win);
  const cons=JSON.stringify(S.cons);const inv0=new Set(S.inv.map(i=>i.uid));const rep=_battleRewardsEV(true);rep.win=win||E.done||E.retreat;
  if(E.kind==='gob'){S.cons=JSON.parse(cons);rep.drops=[];const keep=new Set((rep.events||[]).map(e=>e.item));
    S.inv=S.inv.filter(i=>inv0.has(i.uid)||(ITEMS[i.id]&&keep.has(ITEMS[i.id].uniq||i.id)));
    rep.gens.forEach(g=>{const e=Math.round(E.exp*(1+(W.gfin[g.k]?W.gfin[g.k].expBonus:0)/100));addGenExp(g.k,e);g.exp+=e;g.to=S.gens[g.k].lv});
    S.gold+=E.gold;rep.gold=(rep.gold||0)+E.gold;rep.drops.push(`처치 ${E.kills} · 최고 콤보 ${E.best}`)}
  else rep.drops=(E.lootList||[]).concat(rep.drops.filter(x=>!/^\[/.test(x)));
  saveGame();return rep};
/* 철수 버튼 */
const _buildHudEV=buildHud;buildHud=function(...a){const r=_buildHudEV(...a);let b=document.getElementById('evRetreat');
  if(W&&W.ev){if(!b){b=document.createElement('button');b.id='evRetreat';b.textContent='🏳 철수';(document.getElementById('hud')||document.body).appendChild(b);
      b.addEventListener('pointerdown',e=>{e.stopPropagation();if(!W||!W.ev||W.over)return;W.ev.retreat=true;W.units.forEach(u=>{if(u.team===1&&!u.dead){u.dead=true;u.deadT=0}});endBattle(true)})}b.style.display=''}
  else if(b)b.style.display='none';return r};

(function(){const st=document.createElement('style');st.textContent=`
#evBtn{position:absolute;left:12px;top:108px;z-index:5;padding:6px 12px!important;font-size:14px!important;background:linear-gradient(90deg,#6a2a7a,#3a1a4a)!important;border-color:#ffd27a!important}
.evpick .evcards{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0}@media (max-width:600px){.evpick .evcards{grid-template-columns:1fr}}
.evpick .evc{display:flex;flex-direction:column;gap:4px;padding:14px!important;text-align:left;border-radius:12px!important}.evpick .evc b{font-size:17px;color:#ffd27a}.evpick .evc span{font-size:13px;color:#cfe8cf;line-height:1.45}
#evRetreat{position:fixed;left:8px;top:150px;z-index:30;padding:5px 12px!important;font-size:13px!important;background:rgba(60,20,20,.85)!important;border-color:#ff9a9a!important}
@media (max-height:520px){#evRetreat{top:118px}}
#evban{position:fixed;left:50%;top:190px;transform:translateX(-50%);z-index:31;pointer-events:none;display:none;padding:8px 20px;border-radius:22px;border:2px solid #ffd27a;
  background:rgba(30,18,40,.92);color:#fff3c8;font-size:17px;font-weight:bold;white-space:nowrap;box-shadow:0 4px 16px rgba(0,0,0,.5)}
#evban.go{display:block;animation:intrIn 3s forwards}`;document.head.appendChild(st)})();


/* ---------- 황금돼지: 돼지가 나올 때마다 0.1% — 잡으면 유니크 90% · 전설 10% ---------- */
let GOLDPIG_IMG=null;(function(){const im=new Image();im.onload=()=>{GOLDPIG_IMG=im;IMG.t_goldpig=im};im.src='assets/t_goldpig.png?v=1'})();
const _evSpawnGP=evSpawn;evSpawn=function(list,pos,o){const out=_evSpawnGP(list,pos,o);
  if(W&&W.ev&&W.ev.kind==='pig')out.forEach(u=>{if(u.cls==='pig_king'||u.boss||Math.random()>=.001)return;
    u.goldpig=true;u.bossName='황금돼지';u.maxhp=u.hp=Math.round(u.hp*2.5);u.scale=(u.scale||1)*1.5;u.r=28;
    if(IMG.t_goldpig){u.sheet='t_goldpig';u.row=0}else u.filt='sepia(1) saturate(4) brightness(1.3) drop-shadow(0 0 4px #ffd54a)';
    evBanner('✨ 황금돼지 출현! 잡으면 유니크 이상 확정!','#ffd54a');sfx(SFXS.coinburst?'coinburst':'coins');W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#ffd54a',r:110})});return out};
const _killGP=kill;kill=function(u,src){const r=_killGP(u,src);try{if(u&&u.goldpig&&W&&W.ev&&!u._gpDone){u._gpDone=1;pigDrop(W.enemyLv,Math.random()<.1?5:4,true);evBanner('💰 황금돼지를 잡았다!','#ffd54a');W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#ffd54a',r:140})}}catch(e){console.error(e)}return r};
const _updGP=update;update=function(dt){_updGP(dt);if(!W||!W.ev||W.over)return;for(const u of W.units)if(u.goldpig&&!u.dead&&Math.random()<dt*4)W.fx.push({k:'crit',x:u.x+(Math.random()-.5)*20,y:u.y-20-Math.random()*20,t:0})};
/* ---------- 수련 기운: 수련터 입장 제한 ----------
   · 최대 3칸. 수련터 1번 = 1칸
   · 이야기·보조 전투를 이기면 1칸, 그리고 실제 시간 1시간마다 1칸 차오름 (게임을 꺼 둬도 참) */
const GOB_MAX=3,GOB_HOUR=3600e3;
function gobTk(){const now=Date.now();let T=S.gobTk;if(!T){T=S.gobTk={n:GOB_MAX,t:now}}
  if(T.n>=GOB_MAX)T.t=now;else{const k=Math.floor((now-T.t)/GOB_HOUR);if(k>0){T.n=Math.min(GOB_MAX,T.n+k);T.t=T.n>=GOB_MAX?now:T.t+k*GOB_HOUR}}return T}
function gobTkText(){const T=gobTk();if(T.n>=GOB_MAX)return`수련 기운 ${T.n}/${GOB_MAX}`;const m=Math.ceil((GOB_HOUR-(Date.now()-T.t))/60000);return`수련 기운 ${T.n}/${GOB_MAX} · 다음 1칸까지 ${m>=60?Math.floor(m/60)+'시간 ':''}${m%60}분`}
const _startEventTK=startEvent;startEvent=function(kind){if(kind==='gob'){const T=gobTk();if(T.n<=0){toast('수련 기운이 없어요 — 이야기·보조 전투를 이기거나 시간이 지나면 차올라요');return}
  if(T.n>=GOB_MAX)T.t=Date.now();T.n--;saveGame()}return _startEventTK(kind)};
const _openEventPickTK=openEventPick;openEventPick=function(){_openEventPickTK();const b=document.querySelector('.evc[data-ev="gob"] span');const T=gobTk();
  if(b)b.insertAdjacentHTML('beforeend',`<br><b class="gobtk" style="color:${T.n?'#9fe7ff':'#ff9a9a'}">⚡ ${gobTkText()}</b><br><small class="dim">이야기·보조 전투 승리 +1 · 1시간마다 +1 · 최대 ${GOB_MAX}</small>`);
  const c=document.querySelector('.evc[data-ev="gob"]');if(c&&!T.n)c.style.opacity=.55};
const _battleRewardsTK=battleRewards;battleRewards=function(win){const rep=_battleRewardsTK(win);try{if(win&&W&&!W.ev){const T=gobTk();if(T.n<GOB_MAX){T.n++;if(T.n>=GOB_MAX)T.t=Date.now();rep.drops.push('⚡ 수련 기운 +1 ('+T.n+'/'+GOB_MAX+')');saveGame()}}}catch(e){}return rep};

(function(){const st=document.createElement('style');st.textContent='.evc.evlock{opacity:.5;filter:grayscale(.7);cursor:not-allowed}';document.head.appendChild(st)})();
