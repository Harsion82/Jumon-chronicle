/* 막 보스 페이즈(3단계 · 체력 ×3) · 이무기 레이드(움직이지 않는 거대 보스) · 필살기 ×2 / 궁극기 ×3 재사용 대기시간 */

/* ---------- 재사용 대기시간: 필살기 ×2, 궁극기 ×3 ---------- */
(function(){for(const k in GEN)if(GEN[k].skillCd&&!GEN[k]._cdx){GEN[k].skillCd*=2;GEN[k]._cdx=1}
  for(const k in ULT)if(ULT[k].cd&&!ULT[k]._cdx){ULT[k].cd*=3;ULT[k]._cdx=1}
  for(const k in TRUE_ULT)if(TRUE_ULT[k].cd&&!TRUE_ULT[k]._cdx){TRUE_ULT[k].cd*=3;TRUE_ULT[k]._cdx=1}})();

/* ---------- 막 보스 = 각 장의 마지막 이야기 전투 ---------- */
const ACT_BOSS=new Set(CHAPTERS.map(c=>c.story[c.story.length-1]).filter(id=>BATTLES[id]&&BATTLES[id].win==='boss'));
const PHASES=3;
const RAID={a2_10:{stationary:true,scale:3.2,r:70,rng:120,atk:.5}};
Object.assign(SFX_TAG,{ph2:'2단계 — 분노',ph3:'3단계 — 광란',phinv:'단계 전환 (무적)',ispit:'독물'});
BOSS_UNIQ.imugi={n:'늪의 주인',d:'늪에서 움직이지 않음 · 7초마다 꼬리 휩쓸기, 멀리 있는 적에게 독물 뿜기',g:'🐍'};
BOSS_UNIQ._phase={n:'막 보스',d:'체력 3줄 · 한 줄이 끝날 때마다 더 강해지고 졸개를 부름',g:'👑'};

const _spawnGroupR=spawnGroup;
spawnGroup=function(gi){const out=_spawnGroupR(gi);const B=W.boss;
  if(B&&out.includes(B)&&!B._raidInit){B._raidInit=true;B.gi=gi;
    if(ACT_BOSS.has(W.bid)){B.maxhp*=PHASES;B.hp=B.maxhp;B.phase=1;B.phased=true}
    const R=RAID[W.bid];if(R&&R.stationary){const g=W.def.groups[gi];B.x=g.at[0];B.y=g.at[1];B.stationary=true;B.homeX=B.x;B.homeY=B.y;
      B.scale=R.scale;B.r=R.r;if(R.atk)B.atk*=R.atk;B.rng=R.rng;B.spd=0;B.tailT=6;B.spitT=3.5}}
  return out};

/* 움직이지 않는 보스: 손이 닿는 적만 노림 */
const _retargetR=retarget;retarget=function(u,fn){if(!u.stationary)return _retargetR(u,fn);
  const reach=rngOf(u)*MELEE_REACH+4+u.r+16;const inR=a=>a&&!a.dead&&a.team===0&&dist(a,u)<=reach+(a.r||12);
  if(u.tauntT>0&&inR(u.tauntBy)){u.target=u.tauntBy;return u.target}
  if(u.tT>0&&inR(u.target))return u.target;
  let best=null,bt=-1;for(const a of W.units){if(!inR(a))continue;const th=(u.threat&&u.threat.get(a.id)||0)+1/(1+dist(a,u));if(th>bt){bt=th;best=a}}
  u.target=best;u.tT=.4;return best};

function phaseAdds(B){const g=W.def.groups[B.gi]||W.def.groups[0];const lv=W.enemyLv,mul=W.mul;const L=(g.units||[]).slice(0,4);
  L.forEach((c,i)=>{const a=i*1.7+Math.random(),r=(B.r||30)+40+20*i;let x=B.x+Math.cos(a)*r,y=B.y+Math.sin(a)*r*.7;
    if(!walkable(x,y)){const [cx,cy]=nearestWalkCell(Math.floor(x/CELL),Math.floor(y/CELL));x=(cx+.5)*CELL;y=(cy+.5)*CELL}
    const f=troopFinal(c,lv,{},{},{});const am=W.def.heroesOnly?[1,1]:[BAL.armyHp,BAL.armyAtk];f.hp=Math.round(f.hp*mul[0]*BAL.ehp*am[0]);f.atk*=mul[1]*BAL.eatk*am[1];f.def+=1;
    const u=makeUnit({team:1,cls:c,x,y,group:B.gi,stats:f,fac:g.fac});W.units.push(u);W.fx.push({k:'ring',x,y:y-10,t:0,c:'#c060ff',r:30})})}
function enterPhase(B,p){B.phase=p;const nm=p===2?'분노':'광란';
  pushText(B.x,B.y-60-40*(B.scale||1),`${p}단계 — ${nm}!`,'#ff6a4a',1);W.shake=.9;sfx(typeof SFXB!=='undefined'&&SFXB.roar?'roar':'ult');
  W.fx.push({k:'ring',x:B.x,y:B.y-10,t:0,c:'#ff4a2a',r:300});W.fx.push({k:'burst',x:B.x,y:B.y-20,t:0,team:1});
  addBuff(B,'atkPct',p===2?12:25,9999,'ph'+p);addBuff(B,'aspd',p===2?10:20,9999,'ph'+p);if(p===3)addBuff(B,'dmgRed',10,9999,'ph3');
  addBuff(B,'invul',1,1.5,'phinv');B.buffs=B.buffs.filter(b=>!(b.v<0||b.k==='vuln'&&b.v>0));B.burnT=0;
  phaseAdds(B)}

const _updateR=update;update=function(dt){
  const B=W&&W.boss;if(B&&B.stationary&&!B.dead){B.x=B.homeX;B.y=B.homeY}
  _updateR(dt);if(!W||W.over||!B||B.dead)return;
  if(B.stationary){B.x=B.homeX;B.y=B.homeY;B.moving=false;raidSkills(B,dt)}
  if(B.phased){const p=B.hp<=B.maxhp/3?3:B.hp<=B.maxhp*2/3?2:1;while(B.phase<p)enterPhase(B,B.phase+1)}};

/* 이무기 고유 기술: 꼬리 휩쓸기(가까운 적) · 독물 뿜기(먼 적) */
function raidSkills(B,dt){const sp=B.phase===3?.8:B.phase===2?.9:1;const near=W.units.filter(a=>!a.dead&&a.team===0);
  B.tailT-=dt;B.spitT-=dt;
  if(B.tailWarn>0){B.tailWarn-=dt;if(B.tailWarn<=0){const R=B.r+150;B.skillAnim=.6;W.shake=.6;sfx('hit'+(1+Math.floor(Math.random()*8)));
      W.fx.push({k:'ring',x:B.x,y:B.y-10,t:0,c:'#ff4a2a',r:R});for(const a of near)if(dist(a,B)<R+(a.r||12))damage(B,a,atkOf(B)*1.6,{skill:true})}}
  else if(B.tailT<=0&&near.some(a=>dist(a,B)<B.r+150)){B.tailT=7*sp;B.tailWarn=1;pushText(B.x,B.y-150,'꼬리 휩쓸기','#ffb07a',0);
    W.fx.push({k:'aura',x:B.x,y:B.y,t:0,c:'#ff4a2a',follow:B,dur:1})}
  if(B.spitT<=0){const far=near.filter(a=>dist(a,B)>B.r+90&&dist(a,B)<560);if(far.length){B.spitT=4.5*sp;const n=B.phase===3?3:B.phase===2?2:1;
      for(let i=0;i<n&&far.length;i++){const t=far.splice(Math.floor(Math.random()*far.length),1)[0];
        W.fx.push({k:'ring',x:t.x,y:t.y-10,t:0,c:'#7aff4a',r:46});if(typeof spFx==='function')spFx('fx_b',2,t.x,t.y-20,90,.6,{a:.85});
        damage(B,t,atkOf(B)*1.0,{skill:true});addBuff(t,'spd',-30,2.5,'ispit')}}
    else B.spitT=1}}

/* ---------- 큰 체력바: 줄(×3) 표시 · 퍼센트는 지금 줄 기준 ---------- */
const BAR_COL=['linear-gradient(90deg,#b8180e,#ff4a2a 60%,#ffa05a)','linear-gradient(90deg,#8a1aa8,#c04aff 60%,#ff8ae0)','linear-gradient(90deg,#b86a0e,#ffb02a 60%,#ffe07a)'];
const _updateHudR=updateHud;updateHud=function(){_updateHudR();if(scene!=='battle'||!W)return;const B=W.boss;const e=$('bossBig');if(!e||e.classList.contains('hidden')||!B)return;
  const bar=e.querySelector('.bbar');let m=e.querySelector('.bmul');if(!m){m=document.createElement('span');m.className='bmul';bar.parentNode.insertBefore(m,bar);m.parentNode.classList.add('hasmul')}
  if(!B.phased){m.style.display='none';bar.style.background='';bar.querySelector('i').style.background='';return}
  const per=B.maxhp/PHASES;const left=Math.max(0,B.hp);const lines=Math.max(1,Math.ceil(left/per-1e-9));const frac=left<=0?0:(left-(lines-1)*per)/per;
  m.style.display='';m.textContent='×'+lines;bar.querySelector('i').style.width=(frac*100)+'%';bar.querySelector('i').style.background=BAR_COL[lines-1]||BAR_COL[0];
  bar.style.background=lines>1?'linear-gradient(rgba(0,0,0,.45),rgba(0,0,0,.45)),'+BAR_COL[lines-2]:'';bar.querySelector('em').textContent=Math.ceil(frac*100)+'%'};

/* 상태 아이콘에 '막 보스' 표시 */
const _statusListR=statusList;statusList=function(u,sz){const L=_statusListR(u,sz);
  if(u.phased){const U=BOSS_UNIQ._phase;L.unshift({c:'y',n:u.phase||1,ic:`<i class="sg">${U.g}</i>`,tip:`${U.n} ${u.phase||1}단계 — ${U.d}`,key:'phase'})}return L};

/* 보스 패널 아래에 유닛이 들어오거나 마우스를 올리면 반투명 */
let BB_MOUSE=null;addEventListener('mousemove',ev=>{BB_MOUSE=[ev.clientX,ev.clientY]});
const _updateHudF=updateHud;updateHud=function(){_updateHudF();if(scene!=='battle'||!W)return;const e=$('bossBig');if(!e||e.classList.contains('hidden'))return;
  const r=e.getBoundingClientRect();const z=zoom();let hit=false;
  if(BB_MOUSE&&BB_MOUSE[0]>=r.left&&BB_MOUSE[0]<=r.right&&BB_MOUSE[1]>=r.top&&BB_MOUSE[1]<=r.bottom)hit=true;
  if(!hit)for(const u of W.units){if(u.dead||u.decoy)continue;const x=(u.x-W.cam.x)*z+VW/2,y=(u.y-W.cam.y)*z+VH/2;const h=(u.isGen?56:46)*(u.scale||1)*z;
    if(x+12>=r.left&&x-12<=r.right&&y>=r.top-4&&y-h<=r.bottom+4){hit=true;break}}
  e.classList.toggle('fade',hit)};
