"use strict";
/* =====================================================================
   하윤 개편 — 「짐승 부리기」: 까마귀·늑대를 불러 부리는 사냥꾼
   · 일반기술 2 「사냥 까마귀」(덫 놓기 자리): 까마귀 3마리 15초 — 쪼인 적은 받는 피해 +10%
   · 패시브 「늑대 동무」(Lv10, 예전 사냥꾼의 일격 자리): 늑대 2마리가 늘 따라다님. 쓰러지면 30초 뒤 다시 옴
   · 궁극기 「늑대 무리의 사냥」(사냥 그물 자리): 늑대 6마리 20초
   · 소환수는 하윤의 공격력·체력을 따라 강해짐. 경험치·전사 처리 없음. 하윤 한 명당 최대 9마리
   · 그림: 전용 그림(t_summon)이 오기 전에는 늑대 = 회색 늑대(wolf), 까마귀 = 솟대 새(m7_bird)를 빌려 씀
   · 나중에 에픽 장수 소환도 summonPet()으로 만듦
   ===================================================================== */
NSK.hayun[1]={k:'crows',name:'사냥 까마귀',ico:'hold',cd:10,desc:'까마귀 3마리를 불러 15초 동안 적을 쪼게 함 — 쪼인 적은 받는 피해 +10%'};
GEN_ULTS.hayun=GEN_ULTS.hayun.map(x=>x==='snare'?'wolfpack':x);
ULT.wolfpack={name:'늑대 무리의 사냥',cd:96};ULT_DESC.wolfpack='늑대 6마리를 불러 20초 동안 함께 사냥 (랭크마다 늑대가 더 세짐)';
if(typeof SICON!=='undefined'&&SICON.snare!==undefined)SICON.wolfpack=SICON.snare;
if(typeof ULT_SFX!=='undefined')ULT_SFX.wolfpack='howl';
(function(){const im=new Image();im.onload=()=>{IMG.t_summon=im};im.src='assets/t_summon.png?v=1';ASSET_LIST.t_summon='assets/t_summon.png?v=1'})();
CLS.pet_wolf=Object.assign({},CLS.wolf,{name:'회색 늑대'});CLS.pet_crow=Object.assign({},CLS.m7_bird||CLS.bat,{name:'까마귀'});
const PET_ROW={pet_crow:0,pet_wolf:1};
const _makeUnitPET=makeUnit;makeUnit=function(o){const u=_makeUnitPET(o);if(!o.gen&&PET_ROW[o.cls]!==undefined){if(IMG.t_summon){u.sheet='t_summon';u.row=PET_ROW[o.cls];u.mon=true}}return u};
const PET={wolf:{cls:'pet_wolf',hp:.35,atk:.32,name:'회색 늑대'},crow:{cls:'pet_crow',hp:.12,atk:.18,name:'까마귀',fly:true}};
const PET_MAX=9;
function petsOf(o){return W.units.filter(p=>!p.dead&&p.petOwner===o)}
function summonPet(o,kind,life,mul){if(!W||!o||o.dead)return null;if(petsOf(o).length>=PET_MAX){const old=petsOf(o).sort((a,b)=>(a.petEnd||1e9)-(b.petEnd||1e9))[0];if(old)petGone(old)}
  const P=PET[kind];const a=Math.random()*6.28,r=30+Math.random()*30;let x=o.x+Math.cos(a)*r,y=o.y+Math.sin(a)*r*.7;
  if(!walkable(x,y)){x=o.x;y=o.y}
  const f=troopFinal(P.cls,o.lv||W.enemyLv,{},{},{});f.hp=Math.round(o.maxhp*P.hp*(mul||1));f.atk=atkOf(o)*P.atk*(mul||1);f.def=Math.round((o.def||5)*.6);
  const u=makeUnit({team:0,cls:P.cls,x,y,squad:-1,stats:f,npcAlly:true});u.npcAlly=true;u.petOwner=o;u.petKind=kind;u.bossName=P.name;
  if(life)u.petEnd=W.time+life;if(P.fly)u.fly=true;W.units.push(u);W.fx.push({k:'ring',x,y:y-8,t:0,c:kind==='crow'?'#8a8aa0':'#cfcfcf',r:26});return u}
function petGone(p){p.dead=true;p.hp=0;p.deadT=0;p.petGoneFx=1;W.fx.push({k:'ring',x:p.x,y:p.y-8,t:0,c:'#aaaaaa',r:20})}
/* 일반기술: 사냥 까마귀 */
const _useNskH=useNsk;useNsk=function(u,i){const s=nskOf(u,i);if(!s||s.k!=='crows')return _useNskH(u,i);
  if(!u||u.dead||!u.isGen||W.over)return false;if(u.team===0&&!isOpen(u.gen,'n'+(i+1)))return _useNskH(u,i);if(nskLeft(u,i)>0)return false;
  if(!nearestEnemy(u,420))return false;const rk=u.team===0?actRank(u.gen,'n'+(i+1)):1;
  for(let k=0;k<3;k++)summonPet(u,'crow',15,1+.1*(rk-1));
  u.nAt=u.nAt||[0,0];u.nAt[i]=W.time+nskMax(u,i);u.atkAnim=.3;sfx('hawkcry');if(u.team===0)pushText(u.x,u.y-80,s.name,'#d8ffd0',0);return true};
/* 궁극기: 늑대 무리의 사냥 */
const _useUltH=useUlt;useUlt=function(u,...a){const ult=u&&u.team===0&&genUlt(u);const r=_useUltH(u,...a);
  if(r&&ult==='wolfpack'&&!u._forceUlt){const rk=ultRank(u.gen,'wolfpack')||1;for(let k=0;k<6;k++)summonPet(u,'wolf',20,1+.15*(rk-1));setTimeout(()=>sfx('howl'),300)}return r};
/* 패시브: 회색 늑대 둘 */
const hyWolfRk=()=>typeof passRank==='function'?passRank('hayun',1):0;
const _updateHY=update;update=function(dt){_updateHY(dt);if(!W||W.over)return;
  for(const p of W.units)if(p.petOwner&&!p.dead&&((p.petEnd&&W.time>=p.petEnd)||p.petOwner.dead))petGone(p);
  for(const o of W.gens){if(o.dead||o.gen!=='hayun'||o.team!==0)continue;const wr=hyWolfRk();if(!wr)continue;const wm=1+.15*(wr-1);o._wolfR=o._wolfR||[];
    const have=petsOf(o).filter(p=>p.petKind==='wolf'&&!p.petEnd).length;
    if(!o._wolfInit){o._wolfInit=1;for(let k=0;k<2;k++)summonPet(o,'wolf',0,wm)}
    else if(have+o._wolfR.length<2)o._wolfR.push(W.time+30);
    o._wolfR=o._wolfR.filter(t=>{if(W.time>=t){summonPet(o,'wolf',0,wm);pushText(o.x,o.y-70,'회색 늑대 복귀','#cfcfcf',0);return false}return true})}};
/* 소환수 움직임: 주인 곁을 지키며 가까운 적을 침 · 까마귀는 쪼인 적에 표식 */
const _allyTroopHY=allyTroop;allyTroop=function(u,dt){if(!u.petOwner)return _allyTroopHY(u,dt);const o=u.petOwner;
  const t=retarget(u,()=>{const e=nearestEnemy(u,u.petKind==='crow'?420:300);return e&&dist(e,o)<480?e:null});
  if(t)fight(u,t,dt);else moveNear(u,o,60,dt)};
const _damageHY=damage;damage=function(src,t,amt,opt){const r=_damageHY(src,t,amt,opt);
  if(r>0&&src&&src.petKind==='crow'&&t&&!t.dead)addBuff(t,'vuln',10,4,'crowmark');return r};
/* 소환수는 전사자·병사 손실로 세지 않음 */
const _killHY=kill;kill=function(u,src){if(u&&u.petOwner){u.dead=true;u.hp=0;u.deadT=0;sfx(u.mon?'mdie':'die');if(src&&src.team===1&&src.kills!==undefined){}return}return _killHY(u,src)};
/* 패시브 2칸(Lv10) 「사냥꾼의 일격」 → 「늑대 동무」: 능력치는 그대로 + 회색 늑대 */
PASSIVE.hayun[1]={name:'늑대 동무',mods:{critDmg:6,execute:2},d:'회색 늑대 2마리가 늘 따라다님 (쓰러지면 30초 뒤 다시 옴) · 랭크마다 늑대가 세짐'};
