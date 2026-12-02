"use strict";
/* =====================================================================
   진행 상태 · 저장 · 능력치 계산 · 경험치 · 보상 · 이벤트
   ===================================================================== */
const CASTLE_NODE=[420,720];

/* ---------------- SAVE ---------------- */
const SAVE_KEY='daol_demo_v3';
function newGenState(w,a){return{lv:1,exp:0,sp:0,kp:0,stats:{str:0,vit:0,gua:0,agi:0,wis:0},skills:{},ult:null,eq:{weapon:w,armor:a,acc1:null,acc2:null}}}
function newTroop(s,cls,squad,lv,tier){return{id:s.tid++,name:TROOP_NAMES[Math.floor(Math.random()*TROOP_NAMES.length)],cls,squad,lv:lv||1,exp:0,tier:tier||0,kills:0}}
function migrate(s){
  if(!s.flags)s.flags={};
  if(!s.graves)s.graves=[];if(s.holy===undefined)s.holy=2;if(!s.hirePool)s.hirePool=[];
  s.troops.forEach(t=>{if(!t.name)t.name=TROOP_NAMES[t.id%TROOP_NAMES.length];if(t.tier===undefined)t.tier=0;if(t.kills===undefined)t.kills=0});
  if(s.clears&&s.clears.c1_2&&s.flags.troops)s.flags.royal=true;
  if(!s.hirePool.length)refreshHire(s);syncParty(s);return s}
function refreshHire(s){
  const done=Object.keys(s.clears||{}).filter(k=>k.startsWith('c')||k.startsWith('a')).length;const top=Math.min(8,2+Math.floor(done/2));s.hirePool=[];
  for(let i=0;i<HIRE_POOL;i++){const cls=RECRUIT[Math.floor(Math.random()*RECRUIT.length)];const lv=1+Math.floor(Math.random()*top);
    const tier=lv>=8&&Math.random()<.25?1:0;
    s.hirePool.push({key:Math.random().toString(36).slice(2,8),name:TROOP_NAMES[Math.floor(Math.random()*TROOP_NAMES.length)],cls,lv,tier,
      price:Math.round(CLS[cls].cost*(1+.35*(lv-1))*(tier?2.2:1)/10)*10})}}
function newSave(){
  const S={v:3,gold:600,clears:{},flags:{},kills:0,auto:false,speed:1,inv:[],nextUid:1,
    cons:{potion_s:3,ration:1,drum:1},quick:['potion_s','ration','drum'],events:{},gens:{},troops:[],prof:{},tid:1};
  const give=id=>{const uid=S.nextUid++;S.inv.push({uid,id});return uid};
  S.gens.leon=newGenState(give('w_gsword1'),give('a_plate1'));
  S.gens.sera=newGenState(give('w_sword1'),give('a_plate1'));
  S.gens.yeonhwa=newGenState(give('w_fan1'),give('a_cloth1'));
  RECRUIT.forEach(c=>S.prof[c]={lv:1,exp:0});
  migrate(S);return S;
}
let S;
function loadSave(){try{const t=localStorage.getItem(SAVE_KEY);if(t){const s=JSON.parse(t);if(s&&s.v===3)return migrate(s)}}catch(e){}return newSave()}
function saveGame(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(S))}catch(e){}}
S=loadSave();applyFaction();
const hasSave=()=>{try{return !!localStorage.getItem(SAVE_KEY)}catch(e){return false}};

/* ---------------- 아이템 / 인벤토리 ---------------- */
const invItem=uid=>S.inv.find(i=>i.uid===uid);
const itemOf=uid=>{const i=invItem(uid);return i?ITEMS[i.id]:null};
function grantItem(id){const uid=S.nextUid++;S.inv.push({uid,id});return uid}
function equippedBy(uid){for(const k of PARTY){const e=S.gens[k].eq;for(const s in e)if(e[s]===uid)return[k,s]}return null}
function canEquip(key,id){const it=ITEMS[id],G=GEN[key];if(!it)return false;
  if(it.slot==='weapon')return it.type===G.wtype;if(it.slot==='armor')return it.type===G.atype;return it.slot==='acc'}
function equip(key,slot,uid){const cur=equippedBy(uid);if(cur)S.gens[cur[0]].eq[cur[1]]=null;S.gens[key].eq[slot]=uid;saveGame()}
function unequip(key,slot){S.gens[key].eq[slot]=null;saveGame()}
function sellItem(uid){const it=itemOf(uid);if(!it||it.special||equippedBy(uid))return false;
  S.gold+=Math.floor(it.price*SELL_RATE);S.inv=S.inv.filter(i=>i.uid!==uid);saveGame();return true}
function buy(id,isCons){const p=isCons?CONS[id].price:ITEMS[id].price;if(S.gold<p)return false;S.gold-=p;
  if(isCons)S.cons[id]=(S.cons[id]||0)+1;else grantItem(id);saveGame();return true}

/* ---------------- 스킬 트리 ---------------- */
const rankOf=(key,id)=>S.gens[key].skills[id]||0;
function branchSpent(key,b){let s=0;TREES[key][b].nodes.forEach((n,t)=>s+=rankOf(key,n.id)*TIER_COST[t]);return s}
function learnState(key,b,t){
  const g=S.gens[key],n=TREES[key][b].nodes[t],r=rankOf(key,n.id);
  if(r>=TIER_MAX[t])return{ok:false,why:'최고 랭크'};
  if(branchSpent(key,b)<TIER_REQ[t])return{ok:false,why:`이 계통에 ${TIER_REQ[t]}포인트 필요`};
  if(g.kp<TIER_COST[t])return{ok:false,why:`스킬 포인트 ${TIER_COST[t]} 필요`};
  return{ok:true};
}
function learn(key,b,t){if(!learnState(key,b,t).ok)return false;const g=S.gens[key],n=TREES[key][b].nodes[t];
  g.kp-=TIER_COST[t];g.skills[n.id]=(g.skills[n.id]||0)+1;saveGame();return true}
/* 궁극기는 레벨로 해금: 궁극기1 Lv5 · 궁극기2 Lv15 · 궁극기 진 Lv25 (skills2.js) */
function learnedUlts(key){return ultsOf(key).filter((u,i)=>ultUnlocked(key,i))}
function ultRank(key,ult){const i=ultsOf(key).indexOf(ult);if(i<0||!ultUnlocked(key,i))return 0;const lv=S.gens[key].lv;
  return i===0?1+(lv>=30)+(lv>=55):i===1?1+(lv>=55)+(lv>=80):4}
function resetSkills(key){const g=S.gens[key];let back=0;for(const br of TREES[key])br.nodes.forEach((n,t)=>back+=rankOf(key,n.id)*TIER_COST[t]);
  g.skills={};g.kp+=back;saveGame()}
function resetStats(key){const g=S.gens[key];let back=0;for(const k in g.stats){back+=g.stats[k];g.stats[k]=0}g.sp+=back;saveGame()}

/* ---------------- 능력치 계산 ---------------- */
function addMods(t,m,k=1){for(const s in m)t[s]=(t[s]||0)+m[s]*k}
function genMods(key){
  const g=S.gens[key],M={};
  STATS.forEach(st=>addMods(M,st.mods,g.stats[st.k]));
  TREES[key].forEach(br=>br.nodes.forEach(n=>{if(n.mods)addMods(M,n.mods,rankOf(key,n.id))}));
  for(const s in g.eq){const it=itemOf(g.eq[s]);if(it)addMods(M,it.mods)}
  return M;
}
function genFinal(key,lvOverride){
  const B=GEN[key];const lv=lvOverride||(S.gens[key]?S.gens[key].lv:1);const M=S.gens[key]&&!lvOverride?genMods(key):{};
  const f=n=>M[n]||0;
  const hp=Math.round((B.hp*(1+.05*(lv-1))+f('hp'))*(1+f('hpPct')/100));
  const atk=(B.atk*(1+.035*(lv-1))+f('atk'))*(1+f('atkPct')/100);
  return{lv,hp,atk:Math.round(atk*10)/10,def:Math.round((B.def+.3*(lv-1)+f('def'))*10)/10,
    cd:B.cd/(1+f('aspd')/100),spd:B.spd*(1+f('spd')/100),rng:B.rng*(1+f('rangePct')/100),
    crit:5+f('crit'),critDmg:150+f('critDmg'),skillDmg:f('skillDmg'),cdr:Math.min(40,f('cdr')),
    dmgRed:Math.min(60,f('dmgRed')),lifesteal:f('lifesteal'),regen:f('regen'),execute:f('execute'),counter:f('counter'),
    lowHpRed:f('lowHpRed'),burn:f('burn'),splashPct:f('splashPct'),
    squadAtk:f('squadAtk'),squadHp:f('squadHp'),squadDef:f('squadDef'),squadSpd:f('squadSpd'),cavAtk:f('cavAtk'),squadRegen:f('squadRegen'),
    allAtk:f('allAtk'),healBonus:f('healBonus'),goldBonus:f('goldBonus'),expBonus:f('expBonus')};
}
function profMods(cls){const p=S.prof[cls];if(!p)return{};const l=p.lv;const M={atkPct:3*(l-1),defPct:3*(l-1),hpPct:2*(l-1)};
  const perk=PROF_PERK[cls];if(perk){if(l>=5)addMods(M,perk[0][1]);if(l>=10)addMods(M,perk[1][1])}return M}
function troopFinal(cls,lv,prof,sq,party,tier){
  const B=CLS[cls];const T=TIERS[tier||0];const M=prof||{};const f=n=>M[n]||0;sq=sq||{};party=party||{};
  const hp=Math.round(B.hp*T.hp*(1+.08*(lv-1))*(1+f('hpPct')/100+(sq.squadHp||0)/100));
  let atkPct=f('atkPct')+(sq.squadAtk||0)+(party.allAtk||0);if(cls==='cav')atkPct+=(sq.cavAtk||0);
  const atk=B.atk*T.atk*(1+.06*(lv-1))*(1+atkPct/100);
  const def=(B.def+T.def+.4*(lv-1))*(1+f('defPct')/100+(sq.squadDef||0)/100);
  return{lv,hp,atk,def,cd:B.cd/(1+f('aspd')/100),spd:B.spd*(1+f('spd')/100+(sq.squadSpd||0)/100),rng:B.rng*(1+f('rangePct')/100),
    dmgRed:f('dmgRed')+T.dmgRed,splashPct:f('splashPct'),vsRangedAdd:f('vsRangedAdd'),
    heal:B.heal?B.heal*(1+.08*(lv-1))*(1+(f('healBonus')+(party.healBonus||0))/100):0,
    auraAdd:f('auraAdd'),auraRange:f('auraRange'),regen:sq.squadRegen||0};
}

/* ---------------- 경험치 / 레벨 ---------------- */
function addGenExp(key,n){const g=S.gens[key];const ups=[];if(g.lv>=GEN_MAX)return ups;g.exp+=n;
  while(g.lv<GEN_MAX&&g.exp>=genNext(g.lv)){g.exp-=genNext(g.lv);g.lv++;g.sp+=STAT_PTS_PER_LV;g.kp+=SKILL_PTS_PER_LV;ups.push(g.lv)}
  if(g.lv>=GEN_MAX)g.exp=0;return ups}
function addTroopExp(t,n){let up=0;if(t.lv>=TROOP_MAX)return 0;t.exp+=n;
  while(t.lv<TROOP_MAX&&t.exp>=troopNext(t.lv)){t.exp-=troopNext(t.lv);t.lv++;up++}if(t.lv>=TROOP_MAX)t.exp=0;return up}
function addProfExp(cls,n){const p=S.prof[cls];if(!p||p.lv>=PROF_MAX)return 0;let up=0;p.exp+=n;
  while(p.lv<PROF_MAX&&p.exp>=profNext(p.lv)){p.exp-=profNext(p.lv);p.lv++;up++}if(p.lv>=PROF_MAX)p.exp=0;return up}

/* ---------------- 이벤트 ---------------- */
function tryEvent(id,cond,out){if(cond&&!S.events[id]){const ev=EVENTS.find(e=>e.id===id);S.events[id]=true;grantItem(ev.item);out.push(ev)}}
function checkEvents(B){ // B: battle summary or null (level-only checks)
  const out=[];const L=k=>S.gens[k].lv;
  if(B&&B.win){
    tryEvent('ev_gs4',B.map==='forest'&&B.genKills.leon>=30,out);
    tryEvent('ev_gs5',B.id==='s1_remnant'&&L('leon')>=20&&B.gensFallen===0,out);
    tryEvent('ev_sw4',B.bossKiller==='sera',out);
    tryEvent('ev_fan4',B.map==='fortress'&&B.enemyLv>=8&&B.squadLoss[2]===0&&B.hadTroops,out);
    tryEvent('ev_cl4',B.map==='fortress'&&B.genKills.yeonhwa>=25,out);
  }
  if(B){
    tryEvent('ev_sw5',L('sera')>=20&&B.maxSkillHit.sera>=6,out);
    tryEvent('ev_fan5',L('yeonhwa')>=20&&B.maxSkillHit.yeonhwa>=7,out);
  }
  tryEvent('ev_pl4',(S.clears.s1_remnant||0)>=3,out);
  tryEvent('ev_pl5',S.kills>=600,out);
  tryEvent('ev_cl5',BASE_PARTY.every(k=>L(k)>=15),out);
  return out;
}

/* ---------------- 병영 · 무덤 · 성당 ---------------- */
const squadCount=sq=>S.troops.filter(t=>t.squad===sq).length;
const reserveCount=()=>squadCount(-1);
function canPlace(sq){return sq===-1?reserveCount()<RESERVE_MAX:squadCount(sq)<SQUAD_MAX}
function placeFor(){for(let s=0;s<PARTY.length;s++)if(squadCount(s)<SQUAD_MAX)return s;return reserveCount()<RESERVE_MAX?-1:null}
function hireFromPool(key){const c=S.hirePool.find(h=>h.key===key);if(!c)return'이미 고용된 병사예요';if(S.gold<c.price)return'금화가 부족해요';
  const sq=placeFor();if(sq===null)return'부대와 예비대가 모두 가득 찼어요';
  S.gold-=c.price;const t=newTroop(S,c.cls,sq,c.lv,c.tier);t.name=c.name;S.troops.push(t);S.hirePool=S.hirePool.filter(h=>h!==c);saveGame();return null}
function recruitNew(cls,sq){if(!canPlace(sq))return'자리가 없어요';if(S.gold<CLS[cls].cost)return'금화가 부족해요';
  S.gold-=CLS[cls].cost;S.troops.push(newTroop(S,cls,sq,1,0));saveGame();return null}
function moveTroop(id,sq){const t=S.troops.find(x=>x.id===id);if(!t||t.squad===sq)return null;if(!canPlace(sq))return'그 부대는 가득 찼어요';t.squad=sq;saveGame();return null}
function upgradeState(t){const nx=TIERS[t.tier+1];if(!nx)return{ok:false,why:'최고 등급'};const r=nx.req;
  if(t.lv<r.lv)return{ok:false,why:`Lv${r.lv} 필요`};if(S.prof[t.cls].lv<r.prof)return{ok:false,why:`${CLS[t.cls].name} 숙련 ${r.prof} 필요`};
  if(S.gold<r.gold)return{ok:false,why:`금화 ${r.gold} 필요`};return{ok:true,cost:r.gold}}
function upgradeTroop(id){const t=S.troops.find(x=>x.id===id);if(!t)return'없는 병사';const st=upgradeState(t);if(!st.ok)return st.why;
  S.gold-=st.cost;t.tier++;saveGame();return null}
function buryTroops(list,where){const day=new Date();list.forEach(t=>{S.troops=S.troops.filter(x=>x!==t);
  S.graves.unshift({...t,diedAt:where,date:`${day.getMonth()+1}/${day.getDate()}`})});if(S.graves.length>200)S.graves.length=200}
function reviveTroop(id){const g=S.graves.find(x=>x.id===id);if(!g)return'없는 병사';const c=reviveCost(g);if(S.holy<c)return`${HOLY_NAME} ${c}개가 필요해요`;
  const sq=placeFor();if(sq===null)return'부대와 예비대가 모두 가득 찼어요';
  S.holy-=c;S.graves=S.graves.filter(x=>x!==g);const t={id:g.id,name:g.name,cls:g.cls,squad:sq,lv:g.lv,exp:0,tier:g.tier,kills:g.kills};S.troops.push(t);saveGame();return null}
function donate(){if(S.gold<HOLY_PRICE)return'금화가 부족해요';S.gold-=HOLY_PRICE;S.holy++;saveGame();return null}

/* 1막: 하랑 자경단 6명 (치유사 둘) */
function grantMilitia(){
  const sq=[['sword','heavy'],['sword','priest'],['archer','priest']];
  sq.forEach((l,i)=>l.forEach(c=>S.troops.push(newTroop(S,c,i,1,0))));S.flags.troops=true;applyFaction();refreshHire(S);saveGame()}
/* 5막: 왕국군 합류 — 수비대 지급, 병사 외형이 왕국군으로 바뀜 */
function grantRoyalTroops(){
  const add=['sword','sword','sword','heavy','heavy','cav','cav','banner','sword','sword','heavy','priest','archer','archer','mage','mage','priest'];let n=0;
  S.flags.royal=true;applyFaction();
  add.forEach(c=>{const sq=placeFor();if(sq===null)return;S.troops.push(newTroop(S,c,sq,Math.max(1,Math.round(S.gens.leon.lv*.5)),0));n++});
  S.flags.troops=true;refreshHire(S);saveGame();return n}
function grantStartingTroops(){
  const sq=[['sword','sword','sword','heavy','heavy','cav','cav','banner'],
            ['sword','sword','sword','heavy','heavy','heavy','cav','priest'],
            ['archer','archer','archer','archer','mage','mage','mage','priest','priest']];
  sq.forEach((l,i)=>l.forEach(c=>S.troops.push(newTroop(S,c,i,1,0))));S.flags.troops=true;refreshHire(S);saveGame()}
/* 성에서 쓰는 소모품 */
function useCastleItem(id,target){if((S.cons[id]||0)<=0)return'아이템이 없어요';
  if(id==='hero_elixir'){const g=S.gens[target];if(!g)return'장수를 골라 주세요';if(g.lv>=GEN_MAX)return'이미 최고 레벨이에요';
    const ups=addGenExp(target,Math.ceil(genNext(g.lv)*.4));S.cons[id]--;saveGame();return ups.length?`${GEN[target].name} 레벨 업! Lv${g.lv}`:`${GEN[target].name} 경험치 상승`}
  if(id==='drill'){const sq=+target;const list=S.troops.filter(t=>t.squad===sq);if(!list.length)return'그 부대에 병사가 없어요';
    let ups=0;list.forEach(t=>{if(t.lv<TROOP_MAX)ups+=addTroopExp(t,Math.ceil(troopNext(t.lv)*.5))});S.cons[id]--;saveGame();return`훈련 완료! 레벨 업 ${ups}회`}
  return'성에서 쓸 수 없는 아이템이에요'}

const JOIN={hayun:{w:'w_bow1',a:'a_leather1',troops:['archer','archer','sword']},
  yul:{w:'w_flute1',a:'a_cloth1',troops:['priest','banner','archer']},
  kasha:{w:'w_spear1',a:'a_light1',troops:['heavy','heavy','heavy','sword','sword']},
  wolha:{w:'w_fan1',a:'a_cloth1',troops:['archer','archer','mage','mage','priest']},
  elia:{w:'w_sword1',a:'a_plate1',troops:['cav','cav','sword','sword','banner']},
  seolhwa:{w:'w_sword1',a:'a_cloth1',troops:['sword','sword','archer','archer','priest']}};
function joinGen(key){if(S.joined&&S.joined.includes(key))return;const J=JOIN[key];
  const lv=Math.max(1,Math.round(BASE_PARTY.reduce((a,k)=>a+S.gens[k].lv,0)/3));
  S.gens[key]=newGenState(grantItem(J.w),grantItem(J.a));const g=S.gens[key];g.lv=lv;g.sp=(lv-1)*STAT_PTS_PER_LV;g.kp=(lv-1)*SKILL_PTS_PER_LV;
  S.flags[key]=true;if(!S.joined)S.joined=[];S.joined.push(key);syncParty(S);const sq=PARTY.indexOf(key);
  J.troops.forEach(c=>{if(squadCount(sq)<SQUAD_MAX)S.troops.push(newTroop(S,c,sq,Math.max(1,lv-1),0))});saveGame()}
function joinKasha(){joinGen('kasha')}
