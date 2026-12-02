"use strict";
/* =====================================================================
   어그로(위협) 시스템
   · 적은 자기에게 가장 큰 위협을 준 아군을 노린다 (피해 1 = 위협 1, 치유 1 = 위협 0.5)
   · 노리던 아군이 멀리 빠지면 가장 가까운 아군을 친다
   · 탱커: 위협 배율이 높고, 도발(패시브·액티브)로 적을 끌어온다
   · 공격수·치유사: '기척 숨기기' 기술과 '위협 감소' 장비 옵션으로 관리
   ===================================================================== */
const TANK_GENS=new Set(['leon','kasha','elia']);
const TAUNT_CLS=new Set(['heavy']);
Object.assign(MOD_NAME,{threatUp:'위협 증가 %',threatDn:'위협 감소 %'});
AFFIX.push(['threatDn','wc',5,.2,0,'고요한','그림자'],['threatUp','a',8,.3,0,'도발하는','범의 기세']);AFFIX.slice(-2).forEach(a=>AFF_BY[a[0]]=a);

/* ---------- 위협 배율 ---------- */
const _genFinalG=genFinal;genFinal=function(key,lv){const f=_genFinalG(key,lv);if(!lv&&S.gens[key]){const M=genMods(key);f.threatUp=M.threatUp||0;f.threatDn=M.threatDn||0}return f};
const _troopFinalG=troopFinal;troopFinal=function(cls,lv,prof,sq,party,tier){const f=_troopFinalG(cls,lv,prof,sq,party,tier);const P=prof||{};f.threatUp=P.threatUp||0;f.threatDn=P.threatDn||0;return f};
const _makeUnitG=makeUnit;makeUnit=function(o){const u=_makeUnitG(o);const s=o.stats||{};
  const base=o.gen?(TANK_GENS.has(o.gen)?1.6:1):TAUNT_CLS.has(o.cls)?2.2:o.cls==='sword'||o.cls==='cav'?1.1:1;
  u.threatMul=base*Math.max(.3,1+((s.threatUp||0)-(s.threatDn||0))/100);u.tank=!!(o.gen?TANK_GENS.has(o.gen):TAUNT_CLS.has(o.cls));return u};
const thMul=a=>(a.threatMul||1)*(1-Math.max(0,bv(a,'threatCut'))/100);
function addThreat(e,a,v){if(!e||e.team!==1||e.dead||!a||a.team!==0)return;const T=e.threat||(e.threat=new Map());T.set(a.id,(T.get(a.id)||0)+v*thMul(a))}
const threatOf=(e,a)=>e.threat?(e.threat.get(a.id)||0):0;

/* 피해 → 위협 (방어력 % 버프도 여기서) */
const _damageG=damage;damage=function(src,t,base,opt){opt=opt||{};let r;const dp=t?bv(t,'defPct'):0;
  if(dp){const d0=t.def;t.def=d0*(1+dp/100);try{r=_damageG(src,t,base,opt)}finally{t.def=d0}}else r=_damageG(src,t,base,opt);
  if(r>0&&W&&src&&src.team===0&&t.team===1)addThreat(t,src,r*(opt.dot?.7:1));return r};
/* 치유 → 근처에서 싸우는 모든 적에게 위협 */
let HEALER=null;
function healThreat(h,amt){if(!W||!h||amt<=0)return;for(const e of W.units)if(!e.dead&&e.team===1&&dist(e,h)<420&&(e.target||W.groups[e.group]&&W.groups[e.group].aggro))addThreat(e,h,amt*.5)}
const _healUnitG=healUnit;healUnit=function(t,amt){const b=t&&!t.dead?t.hp:0;_healUnitG(t,amt);if(HEALER&&t&&t.team===0)healThreat(HEALER,t.hp-b)};
const _doHealG=doHeal;doHeal=function(u,t){const p=HEALER;HEALER=u.team===0?u:null;try{_doHealG(u,t)}finally{HEALER=p}};
['useSkill','useSkill2','useUlt','useNsk'].forEach(n=>{const f=window[n];if(typeof f!=='function')return;window[n]=function(u,...a){const p=HEALER;HEALER=u&&u.team===0?u:null;try{return f(u,...a)}finally{HEALER=p}}});
useSkill=window.useSkill;useSkill2=window.useSkill2;useUlt=window.useUlt;useNsk=window.useNsk;

/* ---------- 적의 목표 고르기 ---------- */
function pickTarget(u,fb){
  if(u.tauntT>0&&alive(u.tauntBy))return u.tauntBy;
  const leash=Math.max(380,rngOf(u)+200);let best=null,bt=0;
  if(u.threat)for(const a of W.units){if(a.dead||a.team!==0||a.escort)continue;const th=threatOf(u,a);if(th<=0)continue;if(dist(a,u)>leash)continue;if(th>bt){bt=th;best=a}}
  const cur=u.target;if(alive(cur)&&cur.team===0&&best&&best!==cur&&threatOf(u,cur)*1.15>=bt&&dist(cur,u)<=leash)best=cur;
  if(!best)return fb();
  /* 노리던 아군이 뒤로 빠지면 → 가장 가까운 아군 */
  const reach=u.kind==='melee'?150:rngOf(u)+90;
  if(dist(best,u)>reach){const n=nearestEnemy(u,u.kind==='melee'?110:rngOf(u)+20);if(n&&n!==best){u.threat.set(best.id,threatOf(u,best)*.6);return n}}
  return best}
const _retargetG=retarget;retarget=function(u,fn){
  if(u.team!==1||u.charmT>0)return _retargetG(u,fn);
  if(u.tauntT>0&&alive(u.tauntBy)){if(u.target!==u.tauntBy){u.target=u.tauntBy;u.tT=.3}return u.target}
  if(u.tT<=0||!alive(u.target)){u.target=pickTarget(u,fn);u.tT=.35+Math.random()*.25}return u.target};

/* ---------- 도발 ---------- */
function taunt(src,e,t){if(e.dead||e.team===src.team)return;const k=e.boss?.55:1;e.tauntBy=src;e.tauntT=Math.max(e.tauntT||0,t*k);e.target=src;e.tT=0;
  addThreat(e,src,Math.max(40,(e.threat?Math.max(0,...e.threat.values()):0)*1.1-threatOf(e,src)));W.fx.push({k:'ring',x:e.x,y:e.y-26,t:0,c:'#ff7a4a',r:12})}
/* 패시브: 중갑병은 8초마다 근처 적 3명을 끌어온다 */
const _updateG=update;update=function(dt){_updateG(dt);if(!W||W.over)return;
  for(const e of W.units){if(e.dead||e.team!==1)continue;if(e.tauntT>0){e.tauntT-=dt;if(e.tauntT<=0||!alive(e.tauntBy)){e.tauntT=0;e.tauntBy=null}}
    if(e.threat&&W.time-(e._thD||0)>1){e._thD=W.time;for(const [k,v] of e.threat){const nv=v*.95;if(nv<1)e.threat.delete(k);else e.threat.set(k,nv)}}}
  for(const a of W.units){if(a.dead||a.team!==0||a.isGen||!TAUNT_CLS.has(a.cls))continue;a.ptT=(a.ptT==null?3+Math.random()*4:a.ptT)-dt;if(a.ptT>0)continue;
    const L=W.units.filter(e=>!e.dead&&e.team===1&&dist(e,a)<140&&e.target!==a).sort((x,y)=>dist(x,a)-dist(y,a)).slice(0,3);
    if(!L.length){a.ptT=1;continue}a.ptT=8;L.forEach(e=>taunt(a,e,3));W.fx.push({k:'ring',x:a.x,y:a.y-10,t:0,c:'#ff9a5a',r:60});if(Math.random()<.5)pushText(a.x,a.y-48,'도발','#ffb07a',0)}};

/* 액티브: 탱커 장수 '도발의 함성' · 그 밖의 장수 '기척 숨기기' (일반스킬 칸에서 골라 넣기) */
const XSK={xtaunt:{k:'X_taunt',name:'도발의 함성',ico:'t:leon:2:6',cd:15,desc:'주변(190) 적이 4초 동안 나만 공격 · 그동안 방어력 +40%'},
  xfade:{k:'X_fade',name:'기척 숨기기',ico:'t:hayun:1:4',cd:18,desc:'모든 적에게 쌓인 내 위협 -60% · 6초 동안 새 위협 -50%'}};
const _nskChoicesG=nskChoices;nskChoices=function(key){const L=_nskChoicesG(key);L.push(TANK_GENS.has(key)?'xtaunt':'xfade');return L};
const _nskDefG=nskDef;nskDef=function(key,sid){if(XSK[sid]){const r=Object.assign({},XSK[sid]);return r}return _nskDefG(key,sid)};
let NO_X=false;
const _useNskG=useNsk;useNsk=function(u,i){const s=nskOf(u,i);if(!s||s.k.slice(0,2)!=='X_')return _useNskG(u,i);if(NO_X)return false;
  if(!u||u.dead||!u.isGen||W.over)return false;if(u.team===0&&!isOpen(u.gen,'n'+(i+1)))return false;if(nskLeft(u,i)>0)return false;
  const rk=u.team===0?actRank(u.gen,'n'+(i+1)):1;
  if(s.k==='X_taunt'){const L=W.units.filter(e=>!e.dead&&e.team===1&&dist(e,u)<190+10*rk);if(!L.length)return false;const T=4+.4*(rk-1);
    L.forEach(e=>taunt(u,e,T));addBuff(u,'defPct',40+5*(rk-1),T,'xtaunt');W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#ff7a3a',r:190});
    W.fx.push({k:'aura',x:u.x,y:u.y,t:0,c:'#ff9a5a',follow:u,dur:T});sfx(typeof SFXB!=='undefined'&&SFXB.roar?'roar':'buff');W.shake=.25}
  else{let had=false;for(const e of W.units)if(e.threat&&e.threat.has(u.id)){had=true;e.threat.set(u.id,e.threat.get(u.id)*.4);if(e.target===u&&!(e.tauntT>0))e.tT=0}
    addBuff(u,'threatCut',50,6,'xfade');W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#9fb0d0',r:40});u.fadeT=W.time+.6}
  u.nAt=u.nAt||[0,0];u.nAt[i]=W.time+s.cd*(1-u.cdr/100);u.atkAnim=.3;if(u.team===0)pushText(u.x,u.y-80,s.name,'#d8ffd0',0);return true};
useNsk=window.useNsk=useNsk;
const _autoNskG=autoNsk;autoNsk=function(u){if(u.team!==0)return;for(let i=0;i<2;i++){const s=nskOf(u,i);if(!s||s.k.slice(0,2)!=='X_'||nskLeft(u,i)>0||!isOpen(u.gen,'n'+(i+1)))continue;
    let go=false;if(s.k==='X_taunt'){const L=W.units.filter(e=>!e.dead&&e.team===1&&dist(e,u)<190);go=L.filter(e=>e.target&&e.target!==u).length>=2||L.some(e=>e.boss&&e.target!==u)}
    else{const on=W.units.filter(e=>!e.dead&&e.team===1&&e.target===u&&!(e.tauntT>0));go=on.length>=2&&u.hp/u.maxhp<.7||on.some(e=>e.boss)&&u.hp/u.maxhp<.8}
    if(go&&useNsk(u,i))return}
  NO_X=true;try{_autoNskG(u)}finally{NO_X=false}};
/* 도발 중인 적 머리 위 표시 · 보스가 노리는 대상 */
const _drawSelG=drawSel;drawSel=function(){_drawSelG();if(!W)return;ctx.save();
  for(const e of W.units){if(e.dead||e.team!==1)continue;if(e.tauntT>0){ctx.fillStyle='#ff8a4a';ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.fillText('!',e.x,e.y-(e.boss?70:44))}}
  const B=W.boss;if(B&&!B.dead&&alive(B.target)&&B.target.team===0){ctx.strokeStyle='rgba(255,80,60,.55)';ctx.setLineDash([6,6]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(B.x,B.y-20);ctx.lineTo(B.target.x,B.target.y-20);ctx.stroke();ctx.setLineDash([])}
  ctx.restore()};
const _updateHudG=updateHud;updateHud=function(){_updateHudG();const e=document.getElementById('bossBig');if(!e||!W||!W.boss)return;const B=W.boss;let s=e.querySelector('.btg');
  if(!s){s=document.createElement('div');s.className='btg';e.querySelector('.bb').appendChild(s)}
  const t=B.target;s.textContent=alive(t)&&t.team===0?`노리는 대상: ${t.isGen?GEN[t.gen].name:t.troopRef?t.troopRef.name:CLS[t.cls]?CLS[t.cls].name:'아군'}${B.tauntT>0?' (도발됨)':''}`:''};
