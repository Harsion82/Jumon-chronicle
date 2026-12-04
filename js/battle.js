"use strict";
/* =====================================================================
   전투 엔진 — 길찾기 · 유닛 · AI · 전투 · 스킬 · 궁극기 · 소모품 · 자동전투
   ===================================================================== */
const FR=96,AX=48,AY=86;
const ORD_NAME={follow:'따라와',charge:'돌격',hold:'대기',retreat:'후퇴'};
let W=null;
const input={keys:{},joy:null,joyVec:{x:0,y:0}};
let clickGoal=null;

/* ---------------- GRID / PATH ---------------- */
let GRID=null,GW=0,GH=0,CELL=24;
function setGrid(name){const rows=GRIDS[name];CELL=GRIDS.cell;GH=rows.length;GW=rows[0].length;
  GRID=new Uint8Array(GW*GH);rows.forEach((r,y)=>{for(let x=0;x<GW;x++)GRID[y*GW+x]=+r[x]});}
function cellV(cx,cy){if(cx<0||cy<0||cx>=GW||cy>=GH)return 1;return GRID[cy*GW+cx];}
function walkable(x,y){return cellV(Math.floor(x/CELL),Math.floor(y/CELL))!==1;}
function slowAt(x,y){return cellV(Math.floor(x/CELL),Math.floor(y/CELL))===3;}
function los(x0,y0,x1,y1,w=0){const d=Math.hypot(x1-x0,y1-y0);const n=Math.ceil(d/(CELL*.4));
  const px=d?-(y1-y0)/d*w:0,py=d?(x1-x0)/d*w:0;
  for(let i=1;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t;if(!walkable(x,y))return false;if(w&&(!walkable(x+px,y+py)||!walkable(x-px,y-py)))return false}return true;}
function nearestWalkCell(cx,cy){if(cellV(cx,cy)!==1)return[cx,cy];
  for(let r=1;r<8;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;
    if(cellV(cx+dx,cy+dy)!==1)return[cx+dx,cy+dy]}return[cx,cy];}
function findPath(x0,y0,x1,y1){
  let [sx,sy]=nearestWalkCell(Math.floor(x0/CELL),Math.floor(y0/CELL));
  let [tx,ty]=nearestWalkCell(Math.floor(x1/CELL),Math.floor(y1/CELL));
  const Sn=sy*GW+sx,T=ty*GW+tx;if(Sn===T)return[{x:x1,y:y1}];
  const g=new Float32Array(GW*GH).fill(1e9),came=new Int32Array(GW*GH).fill(-1),closed=new Uint8Array(GW*GH);
  const heap=[];const push=(n,f)=>{heap.push([f,n]);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}};
  const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;
    if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return top};
  const h=n=>{const x=n%GW,y=(n/GW)|0;const dx=Math.abs(x-tx),dy=Math.abs(y-ty);return Math.max(dx,dy)+.41*Math.min(dx,dy)};
  g[Sn]=0;push(Sn,h(Sn));let found=false,iter=0;
  while(heap.length&&iter++<6000){const [,n]=pop();if(closed[n])continue;closed[n]=1;if(n===T){found=true;break}
    const x=n%GW,y=(n/GW)|0;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy;const v=cellV(nx,ny);if(v===1)continue;
      if(dx&&dy&&(cellV(x+dx,y)===1||cellV(x,y+dy)===1))continue;
      const m=ny*GW+nx;const c=g[n]+(dx&&dy?1.414:1)*(v===3?2:1);if(c<g[m]){g[m]=c;came[m]=n;push(m,c+h(m))}}}
  if(!found)return null;
  const path=[];let n=T;while(n!==-1&&n!==Sn){path.push({x:(n%GW+.5)*CELL,y:(((n/GW)|0)+.5)*CELL});n=came[n]}
  path.reverse();if(path.length)path[path.length-1]={x:x1,y:y1};return path;
}

/* ---------------- UNITS ---------------- */
let UID=1;
/* 전투 밸런스 */
/* BAL: 전투 밸런스 (관리자 치트 bal 로 실시간 조정 가능)
   dmg  모든 피해 배율 · K 방어 계수(피해 = 공격 × K/(K+방어)) · heal 회복 배율
   ehp/eatk 적 병사 체력·공격 배율 (1 = 같은 레벨 아군 병사와 같음)
   armyHp/armyAtk 부대 전투(장수만 나가는 전투 제외)에서 적 병사 추가 배율 */
var BAL={dmg:.32,K:30,heal:.45,ehp:1.24,eatk:1.28,armyHp:1.1,armyAtk:1.2};
const HEAL_SCALE=1;
/* 유닛 반지름(몸집) — 한 대상 주위에 근접 유닛이 6명 정도만 붙을 수 있게 */
const UNIT_R={cav:24,heavy:22,wolf:21,direwolf:25,hobgob:23,slime:18,bat:17,eye:17,gob:18,garcher:18,gspear:18,gbomb:18,gshaman:18,oneeye:21};
const SEP_Y=.8; // 세로로 더 띄워서 키 큰 스프라이트끼리 덜 겹치게
const SEP_ALLY=14; // 같은 편끼리 더 띄우는 개인 영역(px)
const MELEE_REACH=.35,MAX_ENGAGE=6;
const ENEMY_COUNT=3;       // 적 수 배율
const KILL_SHARE=1/ENEMY_COUNT; // 처치당 보상 배율
function makeUnit(o){
  const s=o.stats;const base=o.gen?GEN[o.gen]:CLS[o.cls];
  const u={id:UID++,team:o.team,cls:o.cls||null,gen:o.gen||null,isGen:!!o.gen,x:o.x,y:o.y,
    hp:s.hp,maxhp:s.hp,atk:s.atk,def:s.def,rng:s.rng,cd:s.cd,spd:s.spd,kind:base.kind,proj:base.proj,
    splash:(base.splash||0)*(1+(s.splashPct||0)/100),heal:s.heal||0,aura:!!base.aura,auraAdd:s.auraAdd||0,auraRange:s.auraRange||0,
    vsRanged:(base.vsRanged||1)+(s.vsRangedAdd||0),crit:s.crit||0,critDmg:s.critDmg||150,skillDmg:s.skillDmg||0,cdr:s.cdr||0,
    dmgRed:s.dmgRed||0,lifesteal:s.lifesteal||0,regen:s.regen||0,execute:s.execute||0,counter:s.counter||0,lowHpRed:s.lowHpRed||0,
    burnPct:s.burn||0,lv:s.lv||1,tier:o.troopRef?o.troopRef.tier:0,
    cdT:Math.random()*.5,atkAnim:0,hurtT:0,skillT:o.gen?3:0,ultT:o.gen?6:0,skillAnim:0,dead:false,deadT:0,
    face:'down',lastH:'right',moving:false,animT:Math.random(),target:null,tT:0,path:null,pathT:0,pathGoal:null,
    squad:o.squad,group:o.group,slot:o.slot||0,home:{x:o.x,y:o.y},r:o.gen?25:(UNIT_R[o.cls]||20),eng:0,engN:0,buffs:[],kills:0,troopRef:o.troopRef||null};
  if(o.gen){u.sheet=GEN[o.gen].img;u.scale=GEN[o.gen].scale||1.3;}else if(ROW.mon[o.cls]!==undefined){u.sheet='t_mon';u.row=ROW.mon[o.cls];u.mon=true}
  else if(ROW.mon2&&ROW.mon2[o.cls]!==undefined){u.sheet='t_mon2';u.row=ROW.mon2[o.cls];u.mon=true}
  else if(ROW.pirate&&ROW.pirate[o.cls]!==undefined){u.sheet='t_pirate';u.row=ROW.pirate[o.cls]}
  else if(o.team===0||o.fac==='militia'){u.sheet=o.team===0?allySheet():'t_militia';u.row=ROW.daol[o.cls]}else{u.sheet='t_empire';u.row=ROW.empire[o.cls]}
  return u;
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function slotOff(i){const a=i*2.39996+.6,r=58+29*Math.sqrt(i);return{x:Math.cos(a)*r,y:Math.sin(a)*r*.75}}
const ctrlGen=()=>W.gens[W.ctrl];
const alive=u=>u&&!u.dead;

function newBattle(id){
  const def=BATTLES[id];setGrid(def.map);UID=1;
  const lv=battleLevel(def);const mul=def.mul||[1,1];
  W={bid:id,def,st:def,bg:IMG[def.map],w:IMG[def.map].width,h:IMG[def.map].height,units:[],projs:[],fx:[],texts:[],zones:[],time:0,
     cam:{x:0,y:0},shake:0,over:null,kills:0,ctrl:0,groups:[],delayed:[],squads:[],gens:[],gfin:{},pending:[],
     genKills:{},maxSkillHit:{},fallenTroops:[],fallen:{},squadLoss:PARTY.map(()=>0),bossKiller:null,expMul:1,troopExpMul:1,profMul:1,consCd:0,autoPotT:0,
     enemyLv:lv,mul,boss:null};
  const party={allAtk:0,healBonus:0};
  PARTY.forEach(k=>{const f=genFinal(k);W.gfin[k]=f;party.allAtk+=f.allAtk;party.healBonus+=f.healBonus});
  const st=START[def.start];
  PARTY.forEach((k,i)=>{let [x,y]=st[i]||(()=>{const j=i-st.length;return[st[0][0]+((j%5)-2)*86,st[0][1]+96+Math.floor(j/5)*78]})();if(!walkable(x,y)){const [cx,cy]=nearestWalkCell(Math.floor(x/CELL),Math.floor(y/CELL));x=(cx+.5)*CELL;y=(cy+.5)*CELL}const u=makeUnit({team:0,gen:k,x,y,squad:i,stats:W.gfin[k]});
    W.gens.push(u);W.units.push(u);W.squads.push({order:'follow',hold:null});W.genKills[k]=0;W.maxSkillHit[k]=0});
  W.hadTroops=!def.heroesOnly&&S.troops.some(t=>t.squad>=0);
  if(!def.heroesOnly)for(let s=0;s<PARTY.length;s++){const L=W.gens[s];const gf=W.gfin[PARTY[s]];
    S.troops.filter(t=>t.squad===s).forEach((t,i)=>{const o=slotOff(i);
      W.units.push(makeUnit({team:0,cls:t.cls,x:L.x+o.x,y:L.y+o.y,squad:s,slot:i,troopRef:t,
        stats:troopFinal(t.cls,t.lv,troopMods(t),gf,party,t.tier)}))});
    assignRoles(W.units.filter(u=>u.team===0&&!u.isGen&&u.squad===s))}
  if(def.escort){const E=def.escort;const p0=E.path[0];W.escort={i:1,path:E.path,name:E.name};
    const e=makeUnit({team:0,cls:'priest',x:p0[0],y:p0[1],squad:-1,stats:{hp:E.hp,atk:0,def:3,rng:10,cd:9,spd:44,lv:1}});
    const esh=E.sheet||'g_granny';if(IMG[esh]){e.sheet=esh;e.capSheet=true;e.winCol=esh==='g_wangji'?1:0}else{e.sheet='t_militia';e.row=ROW.daol.priest;e.filt='sepia(.55) saturate(.8) brightness(.92)'}
    e.escort=true;e.bossName=E.name;W.units.push(e);W.escortU=e}
  def.groups.forEach((g,gi)=>{W.groups.push({aggro:!!g.delay||g.aggro>=9999,r:g.aggro||9999,at:g.at});
    if(g.delay)W.pending.push({t:g.delay,gi});else spawnGroup(gi)});
  W.units.forEach(u=>{if(!walkable(u.x,u.y)){const [cx,cy]=nearestWalkCell(Math.floor(u.x/CELL),Math.floor(u.y/CELL));u.x=(cx+.5)*CELL;u.y=(cy+.5)*CELL}});
  W.cam.x=W.gens[0].x;W.cam.y=W.gens[0].y;clickGoal=null;
}
function spawnGroup(gi){
  const g=W.def.groups[gi],lv=W.enemyLv,mul=W.mul,out=[];
  if(g.boss){const f=genFinal(g.boss,(W.def.bossLv||lv+2)+(W.enemyLv-W.def.enemyLv));f.hp=Math.round(f.hp*(g.bossHp||1.6));
    const b=makeUnit({team:1,gen:g.boss,x:g.at[0],y:g.at[1],group:gi,stats:f});b.boss=true;W.units.push(b);W.boss=b;out.push(b)}
  if(g.captain){const c=g.captain;const f=troopFinal(c.cls,lv+1,{},{},{});f.hp=Math.round(f.hp*mul[0]*c.hp);f.atk*=mul[1]*c.atk;f.def+=3;
    const u=makeUnit({team:1,cls:c.cls,x:g.at[0],y:g.at[1],group:gi,stats:f});u.boss=true;u.bossName=c.name;u.r=c.scale?(c.scale>=1.8?36:30):24;u.scale=c.scale||1;if(c.sheet){u.sheet=c.sheet;u.capSheet=true;u.bossPt=c.pt}if(c.mh)u.mh=c.mh;W.units.push(u);W.boss=u;out.push(u)}
  const cnt=W.def.count||(W.def.heroesOnly?2:ENEMY_COUNT);const list=[];for(let k=0;k<cnt;k++)list.push(...g.units.filter(c=>k===0||(c!=='cannon'&&c!=='mage'&&!(CLS[c]&&CLS[c].once))));
  list.forEach((c,i)=>{const a=i*2.39996+gi,r=34+21*Math.sqrt(i);
    let x=g.at[0]+Math.cos(a)*r,y=g.at[1]+Math.sin(a)*r*.7;if(!walkable(x,y)){const [cx,cy]=nearestWalkCell(Math.floor(x/CELL),Math.floor(y/CELL));x=(cx+.5)*CELL;y=(cy+.5)*CELL}
    const f=troopFinal(c,lv,{},{},{});const am=W.def.heroesOnly?[1,1]:[BAL.armyHp,BAL.armyAtk];f.hp=Math.round(f.hp*mul[0]*BAL.ehp*am[0]);f.atk*=mul[1]*BAL.eatk*am[1];f.def+=1;
    const u=makeUnit({team:1,cls:c,x,y,group:gi,stats:f,fac:g.fac});W.units.push(u);out.push(u)});
  out.forEach(u=>{if(!walkable(u.x,u.y)){const [cx,cy]=nearestWalkCell(Math.floor(u.x/CELL),Math.floor(u.y/CELL));u.x=(cx+.5)*CELL;u.y=(cy+.5)*CELL}});
  return out;
}

/* ---------------- BUFFS ---------------- */
function addBuff(u,k,v,t,tag){const ex=tag&&u.buffs.find(b=>b.tag===tag&&b.k===k);if(ex){ex.v=Math.max(ex.v,v);ex.t=Math.max(ex.t,t);return}u.buffs.push({k,v,t,tag})}
function bv(u,k){let s=0;for(const b of u.buffs)if(b.k===k)s+=b.v;return s}
function auraPct(u){let best=0;for(const b of W.units){if(b.dead||b.team!==u.team||!b.aura||b===u)continue;
  if(dist(b,u)<100*(1+b.auraRange/100))best=Math.max(best,20+b.auraAdd)}return best}
const atkOf=u=>u.atk*(1+(bv(u,'atkPct')+auraPct(u))/100);
const cdOf=u=>u.cd/Math.max(.3,1+bv(u,'aspd')/100);
const spdOf=u=>bv(u,'spd')<=-100?0:u.spd*Math.max(.3,1+bv(u,'spd')/100);
const rngOf=u=>u.kind==='melee'?u.rng:u.rng*(1+bv(u,'rangePct')/100);

/* ---------------- MOVEMENT ---------------- */
function moveTo(u,tx,ty,dt,mul=1){
  let gx=tx,gy=ty;
  if(!los(u.x,u.y,tx,ty,9)){
    u.pathT-=dt;
    if(!u.path||u.pathT<=0||!u.pathGoal||Math.hypot(u.pathGoal.x-tx,u.pathGoal.y-ty)>CELL*2){
      u.path=findPath(u.x,u.y,tx,ty)||[];u.pathGoal={x:tx,y:ty};u.pathT=.7+Math.random()*.5;}
    while(u.path.length>1&&los(u.x,u.y,u.path[1].x,u.path[1].y,9))u.path.shift();
    if(u.path.length){gx=u.path[0].x;gy=u.path[0].y;if(Math.hypot(gx-u.x,gy-u.y)<6&&u.path.length>1){u.path.shift();gx=u.path[0].x;gy=u.path[0].y}}
  }else u.path=null;
  const dx=gx-u.x,dy=gy-u.y,d=Math.hypot(dx,dy);
  if(d<2){u.moving=false;return true}
  stepDir(u,dx/d,dy/d,dt,mul,d);return false;
}
function stepDir(u,nx,ny,dt,mul,maxd=1e9){
  let v=spdOf(u)*mul*dt*(slowAt(u.x,u.y)?.5:1);if(v>maxd)v=maxd;
  const x2=u.x+nx*v,y2=u.y+ny*v;
  if(walkable(x2,y2)){u.x=x2;u.y=y2}else if(walkable(x2,u.y)){u.x=x2}else if(walkable(u.x,y2)){u.y=y2}
  u.moving=true;setFace(u,nx,ny);
}
function setFace(u,nx,ny){if(Math.abs(nx)>Math.abs(ny)*.6){u.face=nx>0?'right':'left';u.lastH=u.face}else u.face=ny>0?'down':'up'}
function separate(){
  const L=W.units.filter(u=>!u.dead);const C=ctrlGen();const B=92;
  for(const u of L){u.eng=u.engN;u.engN=0}
  for(let pass=0;pass<3;pass++){
    const grid=new Map();
    for(const u of L){const k=Math.floor(u.x/B)+','+Math.floor(u.y/B);let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(u)}
    for(const a of L){const gx=Math.floor(a.x/B),gy=Math.floor(a.y/B);
      for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const cell=grid.get((gx+dx)+','+(gy+dy));if(!cell)continue;
        for(const b of cell){if(b.id<=a.id)continue;
          const ddx=b.x-a.x,ddy=(b.y-a.y)*SEP_Y,rr=a.r+b.r+(a.team===b.team?SEP_ALLY:0);if(Math.abs(ddx)>rr||Math.abs(ddy)>rr)continue;
          const d=Math.hypot(ddx,ddy)||.01;if(d>=rr)continue;
          const p=(rr-d)/2,nx=ddx/d,ny=ddy/d/SEP_Y;
          const wa=a===C||a.escort?.25:a.isGen&&!b.isGen?.5:1,wb=b===C||b.escort?.25:b.isGen&&!a.isGen?.5:1;
          const ax=a.x-nx*p*wa,ay=a.y-ny*p*wa,bx=b.x+nx*p*wb,by=b.y+ny*p*wb;
          if(walkable(ax,ay)){a.x=ax;a.y=ay}if(walkable(bx,by)){b.x=bx;b.y=by}}}}}
}

/* ---------------- COMBAT ---------------- */
function nearestEnemy(u,maxd=1e9,from=u){let best=null,bd=maxd;const mel=u.kind==='melee';
  for(const e of W.units){if(e.dead||e.team===u.team)continue;const d0=dist(from,e);if(d0>maxd)continue;
    const d=mel&&e!==u.target?d0+(e.eng>=MAX_ENGAGE?400:e.eng*10):d0;if(d<bd){bd=d;best=e}}return best;}
const inRange=(u,t)=>dist(u,t)<=(u.kind==='melee'?rngOf(u)*MELEE_REACH+4:rngOf(u))+u.r+t.r;
function tryAttack(u,t){
  if(u.cdT>0||!t||t.dead)return false;
  u.cdT=cdOf(u)*(.9+Math.random()*.2);u.atkAnim=.28;const d=dist(u,t)||1;setFace(u,(t.x-u.x)/d,(t.y-u.y)/d);
  if(u.kind==='melee'){damage(u,t,atkOf(u),{melee:true});spark(t.x,t.y-18,u.team);sfx('hit');multiHit(u,t);}
  else if(u.kind==='ranged'){W.projs.push({x:u.x,y:u.y-24,t,tx:t.x,ty:t.y-18,src:u,kind:u.proj,spd:u.proj==='ball'?230:u.proj==='orb'||u.proj==='wind'||u.proj==='note'?280:420,splash:u.splash});
    sfx(u.proj==='arrow'||u.proj==='bolt'?'arrow':u.proj==='ball'?'boom':'magic')}
  return true;
}
let textBudget=0;
function damage(src,t,base,opt={}){
  if(!t||t.dead)return 0;
  if(CHEAT.god&&t.team===0)return 0;
  if(bv(t,'invul')>0)return 0;
  if(src&&!opt.dot&&!opt.skill&&!opt.sure&&src.team!==t.team&&Math.random()*100>=hitChance(src,t)){missFx(src,t);return 0}
  let mult=opt.mult||1,crit=false;
  if(src&&!opt.dot){
    if(Math.random()*100<src.crit+bv(src,'crit')){mult*=src.critDmg/100;crit=true}
    if(src.execute&&t.hp/t.maxhp<.3)mult*=1+src.execute/100;
    if(src.vsRanged>1&&(t.kind==='ranged'||t.kind==='healer'))mult*=src.vsRanged;
    if(opt.skill)mult*=1+src.skillDmg/100;
  }
  let dmg=Math.max(.5,base*BAL.K/(BAL.K+Math.max(0,t.def*(1-((src&&src.armorPen)||0)/100))))*(opt.dot?1:(.85+Math.random()*.3))*mult;
  let red=t.dmgRed+bv(t,'dmgRed')+(t.hp/t.maxhp<.3?t.lowHpRed:0);red=Math.min(75,red);
  dmg*=(1-red/100)*(1+bv(t,'vuln')/100)*BAL.dmg;
  if(CHEAT.onehit&&src&&src.team===0)dmg=Math.max(dmg,t.hp+1);
  t.hp-=dmg;if(!opt.dot){if(t.boss){if(!(t.hurtCd>W.time)){t.hurtT=.3;t.hurtCd=W.time+5}}else t.hurtT=.22}  // 보스·중간보스: 피격 모션·번쩍임은 5초에 한 번
  if(src&&src.lifesteal&&!src.dead)src.hp=Math.min(src.maxhp,src.hp+dmg*src.lifesteal/100);
  if(crit&&!opt.dot)W.fx.push({k:'crit',x:t.x,y:t.y-24,t:0});
  if(t.team===1)aggroGroup(t.group);
  if(src&&src.burnPct&&!opt.dot&&!opt.noBurn){t.burnT=3;t.burnDps=src.atk*src.burnPct/100;t.burnSrc=src}
  if(opt.melee&&src&&t.counter&&!t.dead&&Math.random()*100<t.counter){damage(t,src,atkOf(t)*.6,{noCounter:true});W.fx.push({k:'swing',x:t.x,y:t.y-20,a:Math.atan2(src.y-t.y,src.x-t.x),t:0,team:t.team})}
  if(t.hp<=0)kill(t,src);
  return dmg;
}
function pushText(x,y,v,c,big){if(W.texts.length>60)return;W.texts.push({x,y,v,t:0,c,big})}
function kill(u,src){u.dead=true;u.hp=0;u.deadT=0;sfx(u.mon?'mdie':'die');
  if(src&&src.killHeal&&!src.dead&&u.team!==src.team)healUnit(src,src.maxhp*src.killHeal/100);
  if(u.team===1&&src&&src.team===0){W.kills++;src.kills++;if(src.isGen)W.genKills[src.gen]++}
  if(u.boss&&src)W.bossKiller=src.gen||'troop';
  if(u.boss&&W.st.win==='boss'&&!u.isGen)pushText(u.x,u.y-60,u.bossName+' 쓰러짐!','#ffd27a',1);
  if(u.team===0&&!u.isGen&&!u.decoy){W.squadLoss[u.squad]++;if(u.troopRef)W.fallenTroops.push(u)}
  if(u.isGen&&u.team===0){W.fallen[u.gen]=true;pushText(u.x,u.y-60,GEN[u.gen].name+' 쓰러짐!','#ff6060',1);
    if(u===ctrlGen()){const n=nextGen();if(n>=0)switchGen(n,true)}}}
function nextGen(){for(let k=1;k<W.gens.length;k++){const i=(W.ctrl+k)%W.gens.length;if(alive(W.gens[i]))return i}return -1}
function aggroGroup(gi){const g=W.groups[gi];if(g)g.aggro=true}
function healTarget(u){let best=null,br=.88;
  for(const a of W.units){if(a.dead||a.team!==u.team)continue;const r=a.hp/a.maxhp;if(r<br&&dist(a,u)<260){br=r;best=a}}return best}
function doHeal(u,t){if(u.cdT>0)return;u.cdT=cdOf(u)*.75;u.atkAnim=.35;const before=t.hp;healUnit(t,u.heal*1.25);
  W.fx.push({k:'beam',x:u.x,y:u.y-30,x2:t.x,y2:t.y-22,t:0,dur:.6});W.fx.push({k:'ring',x:t.x,y:t.y-6,t:0,c:'#7dff9a',r:26});
  const o=W.units.find(a=>a!==t&&!a.dead&&a.team===u.team&&a.hp<a.maxhp*.95&&Math.hypot(a.x-t.x,a.y-t.y)<70);if(o)healUnit(o,u.heal*.35);
  const h=Math.round((t.hp-before));if(h>0)pushText(t.x,t.y-44,'+'+h,'#7dff9a',0);if(Math.random()<.3)sfx('heal')}
function healUnit(t,amt){if(t.dead)return;const h=Math.min(t.maxhp-t.hp,amt*BAL.heal);t.hp+=h;
  const now=W.time||0;if(h>0&&now-(t._hring||-9)>1.4){t._hring=now;W.fx.push({k:'heal',x:t.x,y:t.y-2,t:0})}}
function spark(x,y,team){W.fx.push({k:'spark',x,y,t:0,c:team===0?'#bfe0ff':'#ffd27a'})}
function enemiesNear(u,r,x=u.x,y=u.y){let n=0;for(const e of W.units)if(!e.dead&&e.team!==u.team&&Math.hypot(e.x-x,e.y-y)<r)n++;return n}
function bestCluster(u,range,r){let best=null,bn=0;
  for(const e of W.units){if(e.dead||e.team===u.team||dist(e,u)>range)continue;const n=enemiesNear(u,r,e.x,e.y);if(n>bn){bn=n;best=e}}return[best,bn]}

/* ---------------- SKILLS ---------------- */
function useSkill(u){
  if(!u||u.dead||u.skillT>0||W.over)return false;const G=GEN[u.gen];
  u.skillT=G.skillCd*(1-u.cdr/100);u.skillAnim=.55;sfx('skill');W.shake=.35;let hit=0;
  const sd=(1+.04*(u.lv-1));
  if(G.skill==='slash'){
    const dir={right:[1,0],left:[-1,0],up:[0,-1],down:[0,1]}[u.face];const cx=u.x+dir[0]*28,cy=u.y+dir[1]*22-10;
    W.fx.push({k:'slash',x:cx,y:cy,t:0});
    for(const e of W.units)if(!e.dead&&e.team!==u.team&&Math.hypot(e.x-cx,e.y-cy)<88){damage(u,e,100*sd,{skill:true});hit++}
  }else if(G.skill==='storm'){
    const [best]=bestCluster(u,280,95);
    const cx=best?best.x:u.x+({right:120,left:-120}[u.face]||0),cy=best?best.y:u.y+({down:100,up:-100}[u.face]||0);
    W.fx.push({k:'storm',x:cx,y:cy,t:0});
    const R=100*(1+(u.splashPct||0)/100);
    W.delayed.push({t:.35,f:()=>{let h=0;for(const e of W.units)if(!e.dead&&e.team!==u.team){const d=Math.hypot(e.x-cx,e.y-cy);
      if(d<R){damage(u,e,75*sd,{skill:true});h++;const k=(R-d)/R*28/(d||1);const nx=e.x+(e.x-cx)*k,ny=e.y+(e.y-cy)*k;if(walkable(nx,ny)){e.x=nx;e.y=ny}}}
      W.maxSkillHit[u.gen]=Math.max(W.maxSkillHit[u.gen]||0,h)}});
  }else if(G.skill==='cleave'){
    W.fx.push({k:'spin',x:u.x,y:u.y-16,t:0,c:'#c9d6ff'});W.fx.push({k:'slash',x:u.x,y:u.y-14,t:.05});
    for(const e of W.units)if(!e.dead&&e.team!==u.team&&dist(e,u)<96){damage(u,e,110*sd,{skill:true});hit++}
  }else if(G.skill==='foxfire'){
    const tg=W.units.filter(e=>!e.dead&&e.team!==u.team&&dist(e,u)<280).sort((a,b)=>dist(a,u)-dist(b,u)).slice(0,3);
    tg.forEach((t,k)=>W.delayed.push({t:k*.12,f:()=>{if(u.dead)return;W.projs.push({x:u.x,y:u.y-28,t,tx:t.x,ty:t.y-18,src:u,kind:'foxfire',spd:300,splash:72,dmg:70*sd,skill:true,debuff:['aspd',-30,3]})}}));
    hit=tg.length;
  }else if(G.skill==='blueslash'){
    const dir={right:[1,0],left:[-1,0],up:[0,-1],down:[0,1]}[u.face];const cx=u.x+dir[0]*30,cy=u.y+dir[1]*24-10;
    W.fx.push({k:'slash',x:cx,y:cy,t:0});W.fx.push({k:'ring',x:cx,y:cy+10,t:0,c:'#8fd8ff',r:90});
    for(const e of W.units)if(!e.dead&&e.team!==u.team&&Math.hypot(e.x-cx,e.y-cy)<90){damage(u,e,95*sd,{skill:true});addBuff(e,'spd',-35,2,'chill');hit++}
  }else if(G.skill==='petal'){
    W.fx.push({k:'spin',x:u.x,y:u.y-16,t:0,c:'#ffb3d9'});W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#ff9ccf',r:90});
    for(const e of W.units)if(!e.dead&&e.team!==u.team&&dist(e,u)<85){damage(u,e,80*sd,{skill:true});hit++}
    addBuff(u,'aspd',30,4,'petal');
  }else if(G.skill==='volley'){
    const t0=retarget(u,()=>nearestEnemy(u,300))||nearestEnemy(u,300);const ang=t0?Math.atan2(t0.y-u.y,t0.x-u.x):({right:0,left:Math.PI,up:-Math.PI/2,down:Math.PI/2}[u.face]);
    for(let k=-3;k<=3;k++){const a=ang+k*.16;const tx=u.x+Math.cos(a)*300,ty=u.y+Math.sin(a)*300;
      for(const e of W.units)if(!e.dead&&e.team!==u.team){const rx=e.x-u.x,ry=e.y-u.y;const al=rx*Math.cos(a)+ry*Math.sin(a);const sd2=Math.abs(-rx*Math.sin(a)+ry*Math.cos(a));
        if(al>0&&al<300&&sd2<16&&!e._vh){e._vh=1;damage(u,e,60*sd,{skill:true});hit++}}
      W.projs.push({x:u.x,y:u.y-24,t:null,tx,ty:ty-18,src:u,kind:'arrow',spd:620,dmg:0,fake:true})}
    W.units.forEach(e=>delete e._vh);
  }else if(G.skill==='song'){
    W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#9fffb0',r:170});
    for(const a of W.units)if(!a.dead&&a.team===u.team&&dist(a,u)<170){healUnit(a,a.maxhp*.08*(1+(u.skillDmg||0)/100));addBuff(a,'aspd',15,4,'song');hit++}
    for(const e of W.units)if(!e.dead&&e.team!==u.team&&dist(e,u)<110)damage(u,e,30*sd,{skill:true});
  }else if(G.skill==='spin'){
    W.fx.push({k:'spin',x:u.x,y:u.y-16,t:0});
    for(const e of W.units)if(!e.dead&&e.team!==u.team&&dist(e,u)<88){damage(u,e,85*sd,{skill:true});hit++}
  }
  if(u.team===0&&G.skill!=='storm')W.maxSkillHit[u.gen]=Math.max(W.maxSkillHit[u.gen]||0,hit);
  return true;
}
const ULT_SFX={horn:'buff',anthem:'buff',oath:'buff',wind:'buff',echo:'buff',foxnine:'fox',inferno:'fox',maze:'fox',charm:'fox',dance:'thunder',arrowrain:'arrowrain',petalrain:'arrowrain',frost:'thunder',heal:'heal',sanct:'heal'};
function genUlt(u){if(u.team!==0)return null;if(u._forceUlt)return u._forceUlt;return ensureUlt(u.gen)}
function useUlt(u){
  const ult=genUlt(u);if(!ult||!u||u.dead||u.ultT>0||W.over)return false;
  if(TRUE_ULT[ult]&&!u._forceUlt)return useTrueUlt(u,ult);
  const rk=FORCE_RANK||ultRank(u.gen,ult);if(rk<=0)return false;
  u.ultT=ULT[ult].cd*(1-u.cdr/100)*(1-(u.ultCdr||0)/100);u.skillAnim=.6;sfx('ult');if(ULT_SFX[ult])setTimeout(()=>sfx(ULT_SFX[ult]),250);W.shake=.45;
  if(!W._quietUlt)pushText(u.x,u.y-96,ULT[ult].name+'!','#ffe27a',1);
  const allies=W.units.filter(a=>!a.dead&&a.team===u.team);
  switch(ult){
    case'frenzy':addBuff(u,'aspd',50,7+rk,'frenzy');addBuff(u,'atkPct',15+5*rk,7+rk,'frenzy');W.fx.push({k:'aura',x:u.x,y:u.y,t:0,c:'#ff5a3a',follow:u,dur:7+rk});break;
    case'guard':allies.filter(a=>dist(a,u)<220).forEach(a=>{addBuff(a,'dmgRed',30,5+rk,'guard');healUnit(a,a.maxhp*(.10+.05*rk))});
      W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#8fd0ff',r:220});break;
    case'horn':allies.forEach(a=>{addBuff(a,'aspd',20+5*rk,8,'horn');addBuff(a,'spd',20+5*rk,8,'horn')});W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#ffd24a',r:300});break;
    case'dance':{let n=0;const iv=()=>{if(u.dead||n>=5)return;n++;W.fx.push({k:'spin',x:u.x,y:u.y-16,t:0,c:'#fff6c0'});
      for(const e of W.units)if(!e.dead&&e.team!==u.team&&dist(e,u)<95)damage(u,e,atkOf(u)*(1+.2*rk),{skill:true});
      if(n<5)W.delayed.push({t:.18,f:iv})};iv();break}
    case'sanct':W.zones.push({kind:'sanct',x:u.x,y:u.y,r:130,t:8,team:u.team,v:2+rk,follow:u});break;
    case'charge':allies.filter(a=>a.squad===u.squad&&a.team===0).forEach(a=>{addBuff(a,'invul',1,2.5+.5*rk,'chg');addBuff(a,'spd',50,4,'chg')});
      W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#ffffff',r:160});break;
    case'inferno':{const [b]=bestCluster(u,320,110);const cx=b?b.x:u.x,cy=b?b.y:u.y;W.zones.push({kind:'inferno',x:cx,y:cy,r:120,t:6,team:u.team,v:atkOf(u)*(.8+.2*rk),src:u});break}
    case'wind':allies.filter(a=>a.kind==='ranged').forEach(a=>{addBuff(a,'atkPct',12+8*rk,10,'wind');addBuff(a,'rangePct',25,10,'wind')});W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#b8ffd0',r:320});break;
    case'foxnine':{for(let k=0;k<9;k++)W.delayed.push({t:k*.14,f:()=>{if(u.dead)return;const L=W.units.filter(e=>!e.dead&&e.team!==u.team&&dist(e,u)<320);if(!L.length)return;
        const t=L[Math.floor(Math.random()*L.length)];W.projs.push({x:u.x,y:u.y-30,t,tx:t.x,ty:t.y-18,src:u,kind:'foxfire',spd:320,splash:52,dmg:atkOf(u)*(1.3+.25*rk),skill:true})}});
      W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#ff8fd6',r:120});break}
    case'decoy':{for(const s of[-1,1]){let x=u.x+s*55,y=u.y+10;if(!walkable(x,y)){x=u.x;y=u.y}
        const d=makeUnit({team:0,cls:'sword',x,y,squad:-9,stats:{hp:Math.round(u.maxhp*(.5+.3*rk)),atk:0,def:u.def,rng:20,cd:9,spd:0,lv:u.lv}});
        d.sheet=u.sheet;d.capSheet=true;d.decoy=true;d.decoyT=8;d.face=u.face;d.r=25;d.scale=u.scale;W.units.push(d)}
      W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#ffc6ea',r:110});break}
    case'charm':{const [b]=bestCluster(u,320,130);const cx=b?b.x:u.x,cy=b?b.y:u.y;spFx('fx_b',1,cx,cy-14,360,1.1,{sy:.7,a:.6});
      for(const e of W.units)if(!e.dead&&e.team!==u.team&&!e.boss&&Math.hypot(e.x-cx,e.y-cy)<140){e.charmT=4+.5*rk;e.target=null}
      W.fx.push({k:'ring',x:cx,y:cy,t:0,c:'#ff6ad5',r:160});W.fx.push({k:'ring',x:cx,y:cy,t:.2,c:'#ffb3e6',r:110});break}
    case'arrowrain':{const [b]=bestCluster(u,340,120);const cx=b?b.x:u.x,cy=b?b.y:u.y;
      spFx('fx_a',3,cx,cy-55,320,5,{loop:true});W.zones.push({kind:'inferno',arrow:true,x:cx,y:cy,r:130,t:5,team:u.team,v:atkOf(u)*(.9+.2*rk),src:u});break}
    case'eagle':addBuff(u,'aspd',60,7+rk,'eagle');addBuff(u,'crit',25,7+rk,'eagle');W.fx.push({k:'aura',x:u.x,y:u.y,t:0,c:'#ffe9a0',follow:u,dur:7+rk});break;
    case'snare':{const [b]=bestCluster(u,320,120);const cx=b?b.x:u.x,cy=b?b.y:u.y;
      for(const e of W.units)if(!e.dead&&e.team!==u.team&&Math.hypot(e.x-cx,e.y-cy)<130){damage(u,e,atkOf(u)*(1.4+.2*rk),{skill:true});addBuff(e,'spd',-100,3,'snare')}
      W.fx.push({k:'ring',x:cx,y:cy,t:0,c:'#c8a060',r:140});break}
    case'echo':allies.filter(a=>dist(a,u)<200).forEach(a=>addBuff(a,'dmgRed',20,8,'echo'));
      W.zones.push({kind:'sanct',x:u.x,y:u.y,r:200,t:8,team:u.team,v:1.5+rk,follow:u});W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#9fffb0',r:200});break;
    case'anthem':allies.forEach(a=>{healUnit(a,a.maxhp*.10);addBuff(a,'aspd',20+5*rk,10,'anthem')});W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#ffe27a',r:320});break;
    case'lullaby':{const [b]=bestCluster(u,320,140);const cx=b?b.x:u.x,cy=b?b.y:u.y;
      for(const e of W.units)if(!e.dead&&e.team!==u.team&&Math.hypot(e.x-cx,e.y-cy)<150){const d=e.boss?1.5:4+.5*rk;addBuff(e,'spd',-80,d,'sleep');addBuff(e,'aspd',-70,d,'sleep')}
      W.fx.push({k:'ring',x:cx,y:cy,t:0,c:'#c6b8ff',r:160});W.fx.push({k:'ring',x:cx,y:cy,t:.2,c:'#e8e0ff',r:110});break}
    case'crescent':{const dir={right:[1,0],left:[-1,0],up:[0,-1],down:[0,1]}[u.face];
      for(const e of W.units)if(!e.dead&&e.team!==u.team){const rx=e.x-u.x,ry=e.y-u.y;const along=rx*dir[0]+ry*dir[1];const side=Math.abs(rx*dir[1]-ry*dir[0]);
        if(along>-10&&along<220&&side<140){damage(u,e,atkOf(u)*(2+.5*rk),{skill:true});addBuff(e,'spd',-45,3,'chill');addBuff(e,'aspd',-25,3,'chill')}}
      W.fx.push({k:'slash',x:u.x+dir[0]*60,y:u.y+dir[1]*45-14,t:0});W.fx.push({k:'ring',x:u.x+dir[0]*90,y:u.y+dir[1]*70,t:0,c:'#8fd8ff',r:180});break}
    case'royalshield':allies.filter(a=>dist(a,u)<220).forEach(a=>{addBuff(a,'invul',1,1.5+.5*rk,'rs');addBuff(a,'dmgRed',25,8,'rs')});
      W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#ffe27a',r:220});break;
    case'frost':{const [b]=bestCluster(u,320,120);const cx=b?b.x:u.x,cy=b?b.y:u.y;spFx('fx_b',2,cx,cy-30,210,1,{a:.5});
      for(const e of W.units)if(!e.dead&&e.team!==u.team&&Math.hypot(e.x-cx,e.y-cy)<130){damage(u,e,atkOf(u)*(1.6+.4*rk),{skill:true});addBuff(e,'spd',-100,3,'frz');addBuff(e,'aspd',-70,3,'frz');e.frozen=3}
      W.fx.push({k:'ring',x:cx,y:cy,t:0,c:'#bfeaff',r:150});W.fx.push({k:'burst',x:cx,y:cy-10,t:0,team:0});break}
    case'blossom':{let n=0;const iv=()=>{if(u.dead||n>=8)return;n++;W.fx.push({k:'spin',x:u.x,y:u.y-16,t:0,c:'#ffb3d9'});
      for(const e of W.units)if(!e.dead&&e.team!==u.team&&dist(e,u)<110)damage(u,e,atkOf(u)*(.9+.2*rk),{skill:true});
      if(n<8)W.delayed.push({t:.15,f:iv})};iv();break}
    case'lotus':allies.filter(a=>dist(a,u)<200).forEach(a=>addBuff(a,'dmgRed',30,6,'lotus'));
      W.zones.push({kind:'sanct',x:u.x,y:u.y,r:200,t:6,team:u.team,v:1+rk,follow:u});W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#ffffff',r:200});break;
    case'petalrain':{const [b]=bestCluster(u,340,120);const cx=b?b.x:u.x,cy=b?b.y:u.y;
      W.zones.push({kind:'inferno',petal:true,x:cx,y:cy,r:120,t:5,team:u.team,v:atkOf(u)*(.9+.2*rk),src:u});break}
    case'pierce':{const dir={right:[1,0],left:[-1,0],up:[0,-1],down:[0,1]}[u.face];
      for(const e of W.units)if(!e.dead&&e.team!==u.team){const rx=e.x-u.x,ry=e.y-u.y;const along=rx*dir[0]+ry*dir[1];const side=Math.abs(rx*dir[1]-ry*dir[0]);
        if(along>0&&along<300&&side<34)damage(u,e,atkOf(u)*(2.2+.55*rk),{skill:true})}
      W.fx.push({k:'slash',x:u.x+dir[0]*120,y:u.y+dir[1]*90-14,t:0});break}
    case'ironwall':allies.filter(a=>a.squad===u.squad).forEach(a=>addBuff(a,'dmgRed',40,5+rk,'iw'));
      W.zones.push({kind:'maze',x:u.x,y:u.y,r:150,t:5+rk,team:u.team,v:0,follow:u});W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#c9a0ff',r:180});break;
    case'oath':allies.forEach(a=>{addBuff(a,'atkPct',15+5*rk,8,'oath');healUnit(a,a.maxhp*.1)});W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#ffd27a',r:320});break;
    case'maze':{const [b]=bestCluster(u,320,140);const cx=b?b.x:u.x,cy=b?b.y:u.y;spFx('fx_a',2,cx,cy-30,270,1);W.zones.push({kind:'maze',x:cx,y:cy,r:140,t:8,team:u.team,v:10*rk});break}
  }
  return true;
}

/* ---------------- CONSUMABLES ---------------- */
function useCons(id){
  if(!W||W.over||!CONS[id]||!CONS[id].battle||(S.cons[id]||0)<=0||W.consCd>0)return false;
  const C=ctrlGen();if(!alive(C))return false;
  const allies=W.units.filter(a=>!a.dead&&a.team===0);
  switch(id){
    case'potion_s':healUnit(C,C.maxhp*.3);break;
    case'potion_l':healUnit(C,C.maxhp*.6);break;
    case'ration':allies.forEach(a=>healUnit(a,a.maxhp*.25));break;
    case'drum':allies.forEach(a=>addBuff(a,'atkPct',25,20,'drum'));W.fx.push({k:'ring',x:C.x,y:C.y-10,t:0,c:'#ffb05a',r:300});break;
    case'firepot':{const [b]=bestCluster(C,320,100);if(!b)return false;W.fx.push({k:'boom',x:b.x,y:b.y-10,t:0});
      for(const e of W.units)if(!e.dead&&e.team===1&&dist(e,b)<100)damage(null,e,600,{noBurn:true});sfx('boom');break}
    case'haste':C.skillT=0;C.ultT=0;break;
    case'tome':if(W.expMul>1)return false;W.expMul=1.5;break;
    case'troop_tome':if(W.troopExpMul>1)return false;W.troopExpMul=1.5;break;
    case'prof_flag':if(W.profMul>1)return false;W.profMul=2;break;
  }
  S.cons[id]--;W.consCd=.6;pushText(C.x,C.y-70,CONS[id].name,'#9fe0ff',1);sfx('heal');return true;
}

/* ---------------- AI ---------------- */
function fight(u,t,dt,mul=1){
  if(!t)return;
  if(inRange(u,t)){u.moving=false;if(u.kind==='melee')t.engN++;tryAttack(u,t);const d=dist(u,t)||1;if(u.atkAnim<=0)setFace(u,(t.x-u.x)/d,(t.y-u.y)/d)}
  else moveTo(u,t.x,t.y,dt,mul);
}
/* 원거리 교전: 사거리 밖이면 사거리 끝까지만 다가가고, 근접 적이 붙으면 한 걸음 물러나며 계속 쏜다 */
function rangedFight(u,t,dt){if(!t)return;const d=dist(u,t)||1;
  if(t.kind==='melee'&&d<u.r+t.r+26){const nx=(u.x-t.x)/d,ny=(u.y-t.y)/d;const bx=u.x+nx*30,by=u.y+ny*30;
    if(walkable(bx,by)){stepDir(u,nx,ny,dt,.85);if(inRange(u,t))tryAttack(u,t);return}}
  fight(u,t,dt)}
function retarget(u,fn){if(u.tT<=0||!alive(u.target)){u.target=fn();u.tT=.35+Math.random()*.25}return u.target}
/* 역할별 대형: 근접은 앞줄, 원거리는 장수 뒤, 치유사는 원거리 뒤(맨 뒷줄). 앞쪽 = 가까운 적 방향(없으면 장수가 보는 방향) */
const roleOf=u=>u.kind==='healer'?2:u.kind==='ranged'?1:0;
function frontDir(a){if(a._fdT>0&&a._fd){return a._fd}a._fdT=.5;const e=nearestEnemy(a,450);
  let fx,fy;if(e){const d=dist(a,e)||1;fx=(e.x-a.x)/d;fy=(e.y-a.y)/d}else if(a._fd&&!a.moving){return a._fd}else{const f=a.face;fx=f==='right'?1:f==='left'?-1:0;fy=f==='down'?1:f==='up'?-1:0;if(!fx&&!fy)fy=1}
  a._fd={x:fx,y:fy};return a._fd}
function assignRoles(list){const by=[[],[],[]];list.forEach(u=>by[roleOf(u)].push(u));
  by.forEach((g,r)=>g.forEach((u,i)=>{u.role=r;u.ri=i;u.rn=g.length}));const rows=n=>Math.ceil(n/5);
  list.forEach(u=>{u.rangedRows=rows(by[1].length)})}
function roleOff(u,anchor){if(u.role===undefined)return slotOff(u.slot);const f=frontDir(anchor),l={x:-f.y,y:f.x};
  const row=Math.floor(u.ri/5),inRow=Math.min(5,u.rn-row*5),col=(u.ri%5)-(inRow-1)/2;
  const dep=u.role===0?64+row*58:u.role===1?-(64+row*58):-(64+(u.rangedRows||0)*58+40+row*58);
  return{x:f.x*dep+l.x*col*52,y:f.y*dep+l.y*col*52}}
function formation(u,anchor,dt,mul=1){const o=roleOff(u,anchor);let tx=anchor.x+o.x,ty=anchor.y+o.y;
  /* 장수를 가로질러야 하면 옆으로 돌아서 간다 (장수와 서로 밀어 멈추는 것 방지) */
  {const vx=tx-u.x,vy=ty-u.y,L2=vx*vx+vy*vy;if(L2>400){const k=Math.max(0,Math.min(1,((anchor.x-u.x)*vx+(anchor.y-u.y)*vy)/L2));
    const px=u.x+vx*k,py=u.y+vy*k;if(k>0&&k<1&&Math.hypot(anchor.x-px,anchor.y-py)<u.r+anchor.r+14){const n=Math.sqrt(L2);let sx=-vy/n,sy=vx/n;
      if((u.x-anchor.x)*sx+(u.y-anchor.y)*sy<0){sx=-sx;sy=-sy}tx=anchor.x+sx*(u.r+anchor.r+30);ty=anchor.y+sy*(u.r+anchor.r+30)}}}
  const d=Math.hypot(u.x-tx,u.y-ty);if(d>10)moveTo(u,tx,ty,dt,mul*(d>120?1.25:1));else u.moving=false}
function moveNear(u,a,r,dt,mul=1){const d=dist(u,a);if(d>r)moveTo(u,a.x-(a.x-u.x)/d*r*.8,a.y-(a.y-u.y)/d*r*.8,dt,mul*(d>200?1.3:1));else u.moving=false}

function allyTroop(u,dt){
  const sq=W.squads[u.squad];const L=W.gens[u.squad];const C=ctrlGen();
  const anchor=alive(L)?L:(alive(C)?C:null);const ord=sq.order;
  if(u.kind==='healer'){const h=healTarget(u);
    if(h&&ord!=='retreat'){if(dist(u,h)<=u.rng)doHeal(u,h),u.moving=false;else moveTo(u,h.x,h.y,dt,h.hp/h.maxhp<.35?1.35:1.15);return}
    if(ord!=='hold'){if(anchor)formation(u,anchor,dt);return}}
  if(ord==='retreat'){if(anchor)formation(u,anchor,dt,1.15);return}
  if(ord==='hold'){const hp=sq.hold||{x:u.x,y:u.y};const o=slotOff(u.slot);
    const t=retarget(u,()=>nearestEnemy(u,u.kind==='melee'?80:rngOf(u)+30));
    if(t&&dist(u,t)<(u.kind==='melee'?90:rngOf(u)+40))fight(u,t,dt);
    else if(Math.hypot(u.x-(hp.x+o.x),u.y-(hp.y+o.y))>8)moveTo(u,hp.x+o.x,hp.y+o.y,dt);else u.moving=false;return}
  if(ord==='charge'){const t=retarget(u,()=>nearestEnemy(u));if(t)(u.kind==='ranged'?rangedFight:fight)(u,t,dt);else if(anchor)formation(u,anchor,dt);return}
  if(!anchor){u.moving=false;return}
  if(u.kind==='ranged'){/* 원거리: 사거리 안 적 → 없으면 장수 근처 교전 중인 적까지 다가가 사거리 유지하며 사격 */
    const R=rngOf(u);const t=retarget(u,()=>nearestEnemy(u,R+40)||nearestEnemy(u,R+220,anchor));
    if(t&&dist(t,anchor)<R+260){rangedFight(u,t,dt);return}u.target=null;formation(u,anchor,dt);return}
  const t=retarget(u,()=>nearestEnemy(u,150)||nearestEnemy(u,170,anchor));
  if(t&&dist(t,anchor)<260)fight(u,t,dt);else{u.target=null;formation(u,anchor,dt)}
}
function genAutoAbilities(u,mode='all'){
  const G=GEN[u.gen];if(mode==='none')return;
  const nearR=G.skill==='storm'?240:G.skill==='slash'?80:90;
  if(G.skill==='song'){if(u.skillT<=0&&(W.units.some(a=>!a.dead&&a.team===u.team&&dist(a,u)<170&&a.hp/a.maxhp<.7)||enemiesNear(u,110)>=3))useSkill(u)}
  else if(G.skill==='volley'){if(u.skillT<=0&&enemiesNear(u,280)>=3)useSkill(u)}
  else if(u.skillT<=0&&enemiesNear(u,nearR)>=(G.skill==='storm'?3:2))useSkill(u);
  const ult=mode==='skill'?null:genUlt(u);if(ult&&u.ultT<=0){
    const n=enemiesNear(u,ult==='inferno'||ult==='maze'||ult==='arrowrain'||ult==='snare'||ult==='lullaby'||ult==='anthem'||ult==='eagle'?320:160);
    const lowHp=u.hp/u.maxhp<.45;
    if((ult==='guard'||ult==='sanct'||ult==='echo'||ult==='lotus'||ult==='ironwall'||ult==='royalshield'||ult==='decoy')?(lowHp&&n>0)||n>=6:n>=4)useUlt(u);}
}
function allyGenAI(u,dt){
  const sq=W.squads[u.squad];const C=ctrlGen();genAutoAbilities(u);
  const ord=sq.order;
  if(ord==='retreat'){if(alive(C))moveNear(u,C,46,dt,1.15);return}
  if(ord==='hold'){const hp=sq.hold||u;const t=retarget(u,()=>nearestEnemy(u,rngOf(u)+60));
    if(t)fight(u,t,dt);else if(Math.hypot(u.x-hp.x,u.y-hp.y)>8)moveTo(u,hp.x,hp.y,dt);else u.moving=false;return}
  if(ord==='charge'){const t=retarget(u,()=>nearestEnemy(u));if(t)fight(u,t,dt);return}
  if(u.kind==='ranged'){const R=rngOf(u);const t=retarget(u,()=>nearestEnemy(u,R+40)||(alive(C)?nearestEnemy(u,R+220,C):null));
    if(t&&alive(C)&&dist(t,C)<R+260){rangedFight(u,t,dt);return}if(alive(C))moveNear(u,C,54,dt);return}
  const t=retarget(u,()=>nearestEnemy(u,150));
  if(t&&alive(C)&&dist(t,C)<280)fight(u,t,dt);else if(alive(C))moveNear(u,C,54,dt);
}
function autoGen(u,dt){
  genAutoAbilities(u,S.autoSkill||'all');
  W.autoPotT-=dt;
  if(u.hp/u.maxhp<.35&&W.autoPotT<=0){for(const id of ['potion_l','potion_s'])if(S.quick.includes(id)&&(S.cons[id]||0)>0){useCons(id);W.autoPotT=6;break}}
  let t=retarget(u,()=>nearestEnemy(u));
  if(u.kind==='ranged'&&t&&dist(u,t)<70&&!(t.locked&&t.target!==u)&&!u.held){const nx=(u.x-t.x)/(dist(u,t)||1),ny=(u.y-t.y)/(dist(u,t)||1);stepDir(u,nx,ny,dt,1);if(inRange(u,t))tryAttack(u,t);return}
  if(t)fight(u,t,dt);else u.moving=false;
}
function enemyAI(u,dt){
  if(u.charmT>0){u.charmT-=dt;let t=null,bd=1e9;for(const e of W.units){if(e.dead||e===u||e.team!==1||e.boss)continue;const d=dist(e,u);if(d<bd){bd=d;t=e}}
    if(t)fight(u,t,dt);else u.moving=false;return}
  const g=W.groups[u.group];
  if(!g.aggro){for(const a of W.units)if(!a.dead&&a.team===0&&Math.hypot(a.x-g.at[0],a.y-g.at[1])<g.r){g.aggro=true;break}}
  if(u.boss&&u.isGen&&u.skillT<=0&&enemiesNear(u,80)>=2)useSkill(u);
  if(!g.aggro){u.moving=false;if(Math.hypot(u.x-u.home.x,u.y-u.home.y)>10)moveTo(u,u.home.x,u.home.y,dt);return}
  if(u.kind==='healer'){const h=healTarget(u);if(h){if(dist(u,h)<=u.rng)doHeal(u,h),u.moving=false;else moveTo(u,h.x,h.y,dt);return}
    const buddy=W.units.find(a=>!a.dead&&a.team===1&&a.group===u.group&&a!==u&&a.kind==='ranged')||W.units.find(a=>!a.dead&&a.team===1&&a.group===u.group&&a!==u&&a.kind!=='healer');if(buddy)moveNear(u,buddy,40,dt);else u.moving=false;return}
  const t=retarget(u,()=>nearestEnemy(u));if(t)fight(u,t,dt,.95);else u.moving=false;
}
function playerControl(u,dt){
  let mx=0,my=0;const k=input.keys;
  if(k.ArrowLeft||k.KeyA)mx-=1;if(k.ArrowRight||k.KeyD)mx+=1;if(k.ArrowUp||k.KeyW)my-=1;if(k.ArrowDown||k.KeyS)my+=1;
  if(input.joy){mx+=input.joyVec.x;my+=input.joyVec.y}
  const m=Math.hypot(mx,my);
  if(W.auto&&m<=.15&&!clickGoal){autoGen(u,dt);return}
  let target=null;
  if(m>.15){clickGoal=null;stepDir(u,mx/m,my/m,dt,Math.min(1,m));}
  else if(clickGoal){
    if(clickGoal.enemy){if(!alive(clickGoal.enemy))clickGoal=null;else{target=clickGoal.enemy;if(!inRange(u,target))moveTo(u,target.x,target.y,dt);else u.moving=false}}
    else if(moveTo(u,clickGoal.x,clickGoal.y,dt))clickGoal=null;
  }else u.moving=false;
  if(!target)target=nearestEnemy(u,rngOf(u)+u.r+14);
  if(target&&inRange(u,target))tryAttack(u,target);
}

/* ---------------- UPDATE ---------------- */
let tick1=0;
function update(dt){
  W.time+=dt;W.consCd-=dt;
  if(W.pending.length){for(const p of W.pending)p.t-=dt;const now=W.pending.filter(p=>p.t<=0);W.pending=W.pending.filter(p=>p.t>0);
    now.forEach(p=>{const us=spawnGroup(p.gi);if(us[0])pushText(us[0].x,us[0].y-60,'적 증원!','#ff9a8a',1);sfx('order')})}
  for(const d of W.delayed)d.t-=dt;const due=W.delayed.filter(d=>d.t<=0);W.delayed=W.delayed.filter(d=>d.t>0);due.forEach(d=>d.f());
  tick1+=dt;const sec=tick1>=1;if(sec)tick1-=1;
  for(const u of W.units){
    if(u.dead){u.deadT+=dt;continue}
    u.cdT-=dt;u.atkAnim-=dt;if(u._fdT)u._fdT-=dt;u.hurtT-=dt;u.tT-=dt;if(!u.isGen&&u.skillAnim>0)u.skillAnim-=dt;if(u.isGen){u.skillT-=dt;u.ultT-=dt;u.skillAnim-=dt;if(CHEAT.nocd&&u.team===0){u.skillT=Math.min(u.skillT,0);u.ultT=Math.min(u.ultT,0)}}
    u.animT+=dt;
    for(const b of u.buffs)b.t-=dt;if(u.buffs.length)u.buffs=u.buffs.filter(b=>b.t>0);
    if(u.burnT>0){u.burnT-=dt;if(sec)damage(u.burnSrc,u,u.burnDps,{dot:true})}
    if(sec&&u.regen&&u.hp<u.maxhp)u.hp=Math.min(u.maxhp,u.hp+u.maxhp*u.regen/100);
    if(u.decoy){u.decoyT-=dt;u.moving=false;if(u.decoyT<=0){u.dead=true;u.deadT=7.5}continue}
    if(u.dead||W.over)continue;
    if(u.escort){escortAI(u,dt);continue}
    if(u.team===0){if(u.isGen){if(u===ctrlGen())playerControl(u,dt);else allyGenAI(u,dt)}else allyTroop(u,dt)}
    else enemyAI(u,dt);
  }
  // zones
  for(const z of W.zones){z.t-=dt;if(z.follow&&alive(z.follow)){z.x=z.follow.x;z.y=z.follow.y}
    if(z.kind==='maze')for(const e of W.units)if(!e.dead&&e.team!==z.team&&Math.hypot(e.x-z.x,e.y-z.y)<z.r){addBuff(e,'spd',-50,.3,'maze');addBuff(e,'aspd',-30,.3,'maze');if(z.v)addBuff(e,'vuln',z.v,.3,'maze')}
    if(sec){if(z.kind==='inferno')for(const e of W.units)if(!e.dead&&e.team!==z.team&&Math.hypot(e.x-z.x,e.y-z.y)<z.r)damage(z.src,e,z.v,{dot:true});
      if(z.kind==='sanct')for(const a of W.units)if(!a.dead&&a.team===z.team&&Math.hypot(a.x-z.x,a.y-z.y)<z.r)healUnit(a,a.maxhp*z.v/100)}}
  W.zones=W.zones.filter(z=>z.t>0);
  separate();
  for(const p of W.projs){
    if(alive(p.t)){p.tx=p.t.x;p.ty=p.t.y-18}
    const dx=p.tx-p.x,dy=p.ty-p.y,d=Math.hypot(dx,dy);const s=p.spd*dt;
    if(d<=s+4){p.done=true;const a=p.dmg||atkOf(p.src);const po=p.skill?{skill:true}:{};
      if(p.splash){W.fx.push({k:p.kind==='ball'?'boom':'burst',x:p.tx,y:p.ty,t:0,team:p.src.team});
        for(const e of W.units)if(!e.dead&&e.team!==p.src.team&&Math.hypot(e.x-p.tx,e.y-18-p.ty)<p.splash){damage(p.src,e,a,{...po,mult:e===p.t?1:.6});if(p.debuff)addBuff(e,p.debuff[0],p.debuff[1],p.debuff[2],'pdb')}
        if(p.kind==='ball'){sfx('boom');W.shake=Math.max(W.shake,.12)}}
      else if(alive(p.t)){damage(p.src,p.t,a,po);spark(p.tx,p.ty,p.src.team)}}
    else{p.x+=dx/d*s;p.y+=dy/d*s;p.a=Math.atan2(dy,dx)}
  }
  W.projs=W.projs.filter(p=>!p.done);
  W.fx.forEach(f=>f.t+=dt);W.fx=W.fx.filter(f=>f.t<(f.dur||(f.k==='storm'?.9:f.k==='slash'||f.k==='spin'?.5:f.k==='swing'?.25:f.k==='ring'?.6:.45)));
  W.texts.forEach(t=>t.t+=dt);W.texts=W.texts.filter(t=>t.t<(t.big?1.6:.9));
  W.units=W.units.filter(u=>!u.dead||u.deadT<8||u.isGen);
  W.shake=Math.max(0,W.shake-dt);
  const C=ctrlGen();const z=zoom();const hw=VW/2/z,hh=VH/2/z;
  W.cam.x+=(C.x-W.cam.x)*Math.min(1,dt*6);W.cam.y+=(C.y-W.cam.y)*Math.min(1,dt*6);
  W.cam.x=Math.max(hw,Math.min(W.w-hw,W.cam.x));W.cam.y=Math.max(hh,Math.min(W.h-hh,W.cam.y));
  if(W.w<hw*2)W.cam.x=W.w/2;if(W.h<hh*2)W.cam.y=W.h/2;
  checkEnd();
}
function escortAI(u,dt){const E=W.escort;const wp=E.path[E.i];if(!wp){u.moving=false;return}
  if(W.units.some(e=>!e.dead&&e.team===1&&dist(e,u)<120)){u.moving=false;u.atkAnim=.12;u.fear=(u.fear||0)+dt;return}u.fear=0;
  if(Math.hypot(u.x-wp[0],u.y-wp[1])<44){E.i++;return}moveTo(u,wp[0],wp[1],dt)}
function checkEnd(){
  if(W.over)return;
  if(W.gens.every(g=>g.dead)){endBattle(false);return}
  if(W.escortU){if(W.escortU.dead){pushText(W.escortU.x,W.escortU.y-60,W.escort.name+' 쓰러짐!','#ff6060',1);endBattle(false);return}
    if(W.escort.i>=W.escort.path.length){W.units.forEach(u=>{if(u.team===1&&!u.dead){u.dead=true;u.deadT=0}});endBattle(true);return}}
  if(W.st.win==='allDead'){if(!W.pending.length&&!W.units.some(u=>!u.dead&&u.team===1))endBattle(true)}
  else if(W.boss&&W.boss.dead){W.units.forEach(u=>{if(u.team===1&&!u.dead){u.dead=true;u.deadT=0}});endBattle(true)}
}

/* ---------------- RENDER ---------------- */
let zoomMul=1;
function zoom(){return Math.max(.8,Math.min(VW/1100,VH/620))*zoomMul}
function drawSprite(u,a=1){
  const img=IMG[u.sheet];if(!img)return;let row,col,flip=false;
  const wf=[1,0,2,0][Math.floor(u.animT*7)%4];
  if(u.isGen||u.capSheet){
    if(u.dead){row=3;col=3}
    else if(W.over==='win'&&u.team===0){row=3;col=u.winCol!==undefined?u.winCol:1}
    else if(u.skillAnim>0){const sf=u.gen&&GEN[u.gen].skillFrame;if(sf){row=sf[0];col=sf[1]}else{row=3;col=0}}
    else{const f=u.face;row=f==='down'?0:f==='up'?2:1;flip=f==='left';col=u.atkAnim>0?3:u.moving?wf:0;
      if(u.hurtT>.05&&!u.moving&&u.atkAnim<=0){row=3;col=2;flip=false}}
  }else if(u.mon){
    row=u.row;if(u.dead)col=8;else{let f=u.face;if(f==='up')f=u.lastH;const base=f==='down'?0:4;flip=f==='left';col=base+(u.atkAnim>0?3:u.moving?wf:0)}
  }else{
    if(u.dead){row=7;col=u.row}
    else{row=u.row;let f=u.face;if(f==='up')f=u.lastH;const base=f==='down'?0:4;flip=f==='left';col=base+(u.atkAnim>0?3:u.moving?wf:0)}
  }
  ctx.save();ctx.globalAlpha=a;
  if(u.decoy)ctx.globalAlpha=a*.55;
  let tf=u.filt||'';
  if(u.scale&&u.scale!==1){ctx.translate(Math.round(u.x),Math.round(u.y));ctx.scale(u.scale,u.scale);ctx.translate(-Math.round(u.x),-Math.round(u.y))}
  let flash=false;if(u.hurtT>0&&!u.dead){flash=true;tf=''}else if(!u.dead&&u.charmT>0)tf='hue-rotate(-60deg) saturate(1.6) brightness(1.2)';else if(!u.dead&&bv(u,'spd')<=-90)tf='hue-rotate(170deg) saturate(.6) brightness(1.4)';else if(bv(u,'invul')>0)tf='brightness(1.5) saturate(.4)';
  /* 색 효과(filter)는 매 프레임 그리면 모바일에서 매우 느림 → 프레임별로 한 번만 만들어 두고 재사용 */
  const src=tf?tintFrame(img,col,row,FR,tf):null;
  if(src){if(flip){ctx.translate(Math.round(u.x),0);ctx.scale(-1,1);ctx.drawImage(src,-AX,Math.round(u.y)-AY)}else ctx.drawImage(src,Math.round(u.x)-AX,Math.round(u.y)-AY)}
  else if(flip){ctx.translate(Math.round(u.x),0);ctx.scale(-1,1);ctx.drawImage(img,col*FR,row*FR,FR,FR,-AX,Math.round(u.y)-AY,FR,FR)}
  else ctx.drawImage(img,col*FR,row*FR,FR,FR,Math.round(u.x)-AX,Math.round(u.y)-AY,FR,FR);
  /* 맞았을 때 번쩍임: 색 필터 대신 같은 그림을 밝게 한 번 더 겹쳐 그림 (폰에서도 가벼움) */
  if(flash){ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=.7;if(flip)ctx.drawImage(img,col*FR,row*FR,FR,FR,-AX,Math.round(u.y)-AY,FR,FR);else ctx.drawImage(img,col*FR,row*FR,FR,FR,Math.round(u.x)-AX,Math.round(u.y)-AY,FR,FR)}
  ctx.restore();
}
const TINT={maps:[],n:0,wm:new WeakMap()};
function tintFrame(img,col,row,FR,f){let m=TINT.wm.get(img);if(!m){m=new Map();TINT.wm.set(img,m);TINT.maps.push(m)}const k=col+'|'+row+'|'+FR+'|'+f;let c=m.get(k);if(c)return c;
  if(TINT.n>900){TINT.maps.forEach(x=>x.clear());TINT.n=0}
  c=document.createElement('canvas');c.width=c.height=FR;const x=c.getContext('2d');x.filter=f;x.drawImage(img,col*FR,row*FR,FR,FR,0,0,FR,FR);m.set(k,c);TINT.n++;return c}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.3,c);g.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
function renderBattle(){
  const z=zoom()*DPR;let sx=0,sy=0;if(W.shake>0){sx=(Math.random()-.5)*8*W.shake;sy=(Math.random()-.5)*8*W.shake}
  ctx.setTransform(z,0,0,z,Math.round(cv.width/2-(W.cam.x+sx)*z),Math.round(cv.height/2-(W.cam.y+sy)*z));
  ctx.drawImage(W.bg,0,0);
  for(const zn of W.zones){ctx.save();const a=Math.min(1,zn.t)*.5;
    if(zn.kind==='inferno'&&zn.arrow){ctx.globalAlpha=Math.min(1,zn.t)*.9;ctx.strokeStyle='#e8dcc0';ctx.lineWidth=1.5;ctx.beginPath();for(let i=0;i<22;i++){const ph=(W.time*3+i*.29)%1;const ox=Math.sin(i*12.9)*zn.r*.9,oy=Math.cos(i*7.3)*zn.r*.5;
      const yy=zn.y+oy-90*(1-ph);ctx.moveTo(zn.x+ox-3,yy-12);ctx.lineTo(zn.x+ox,yy)}ctx.stroke();ctx.globalAlpha=.18;glow(zn.x,zn.y,zn.r*.8,'#c8b080')}
    else if(zn.kind==='inferno'&&zn.petal){ctx.globalAlpha=Math.min(1,zn.t)*.9;ctx.strokeStyle='#ffc6e6';ctx.lineWidth=2;for(let i=0;i<18;i++){const ph=(W.time*2.2+i*.37)%1;const ox=Math.sin(i*12.9)*zn.r*.9,oy=Math.cos(i*7.3)*zn.r*.5;
      const yy=zn.y+oy-80*(1-ph);ctx.beginPath();ctx.moveTo(zn.x+ox,yy-14);ctx.lineTo(zn.x+ox,yy);ctx.stroke()}ctx.globalAlpha=.25;glow(zn.x,zn.y,zn.r*.8,'#ff9ccf')}
    else if(zn.kind==='inferno'){ctx.globalAlpha=a;glow(zn.x,zn.y,zn.r,'#ff6a1a');for(let i=0;i<6;i++){const an=W.time*3+i;glow(zn.x+Math.cos(an)*zn.r*.6,zn.y+Math.sin(an*1.3)*zn.r*.4,20,'#ffcf5a')}}
    else{ctx.globalAlpha=zn.alpha!=null?zn.alpha:a;ctx.strokeStyle=zn.col||(zn.kind==='sanct'?'#9fffb0':'#b89cff');ctx.lineWidth=3;ctx.setLineDash([10,6]);
      ctx.beginPath();ctx.ellipse(zn.x,zn.y,zn.r,zn.r*.6,0,0,7);ctx.stroke();ctx.fillStyle=zn.fill||(zn.kind==='sanct'?'rgba(120,255,150,.12)':'rgba(140,100,255,.14)');ctx.fill()}
    ctx.restore()}
  if(typeof drawGround==='function')try{drawGround()}catch(e){}
  const C=ctrlGen();
  for(const u of W.units){if(u.dead)continue;
    ctx.beginPath();ctx.ellipse(u.x,u.y-1,u.isGen?19:10,u.isGen?8:4.5,0,0,Math.PI*2);
    ctx.fillStyle=u.team===0?'rgba(70,140,255,.38)':'rgba(255,60,60,.38)';ctx.fill();
    if(u.isGen){ctx.lineWidth=1.5;ctx.strokeStyle=u===C?`rgba(255,220,120,${.6+.4*Math.sin(W.time*6)})`:'rgba(255,220,120,.5)';ctx.stroke()}}
  if(clickGoal&&!clickGoal.enemy){ctx.strokeStyle='rgba(255,230,150,.8)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(clickGoal.x,clickGoal.y,8,4,0,0,Math.PI*2);ctx.stroke()}
  const sorted=[...W.units].sort((a,b)=>(a.dead?-1e4:0)+a.y-((b.dead?-1e4:0)+b.y));
  for(const u of sorted)drawSprite(u,u.dead?Math.max(0,Math.min(1,(8-u.deadT)/2))*(u.isGen?1:.9):1);
  if(W.def.tint){ctx.save();ctx.globalCompositeOperation='multiply';ctx.fillStyle=W.def.tint==='night'?'rgb(70,85,150)':'rgb(255,190,140)';ctx.fillRect(0,0,W.w,W.h);
    ctx.globalCompositeOperation='source-over';if(W.def.tint==='night'){for(const u of W.units)if(!u.dead&&u.team===0&&u.isGen){const g=ctx.createRadialGradient(u.x,u.y-20,0,u.x,u.y-20,140);
      g.addColorStop(0,'rgba(255,220,150,.18)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(u.x-140,u.y-160,280,280)}}ctx.restore()}
  ctx.textAlign='center';
  for(const u of W.units){if(u.dead)continue;if(!u.isGen&&!u.boss&&!u.escort&&u.hp>=u.maxhp)continue;
    const w=u.isGen?32:20,hgt=u.isGen?3:2,y=u.y-(u.isGen?56:46)*(u.scale||1),r=Math.max(0,u.hp)/u.maxhp;ctx.fillStyle='rgba(0,0,0,.75)';ctx.fillRect(u.x-w/2-1,y-1,w+2,hgt+2);
    ctx.fillStyle='rgba(120,20,20,.9)';ctx.fillRect(u.x-w/2,y,w,hgt);
    ctx.fillStyle=u.team===0?(r>.5?'#5be37a':r>.25?'#e6d24a':'#ff7a4a'):'#ff5a4a';ctx.fillRect(u.x-w/2,y,w*r,hgt);
    if(u.isGen){ctx.font='bold 8px sans-serif';ctx.fillStyle=u.team===1?'#ffd27a':'#cfe3ff';
      ctx.fillText((u.team===1?'적장 ':'')+GEN[u.gen].name+' Lv'+u.lv,u.x,y-4)}
    else if(u.bossName){ctx.font='bold 8px sans-serif';ctx.fillStyle='#ffd27a';ctx.fillText(u.bossName,u.x,y-4)}}
  if(typeof drawDebuffs==='function')try{drawDebuffs()}catch(e){}
  ctx.font='bold 9px sans-serif';
  for(const u of W.units){if(u.dead||u.isGen||!u.tier)continue;ctx.fillStyle=u.tier===2?'#ffd24a':'#d8e4ff';ctx.strokeStyle='#000';ctx.lineWidth=2;
    const m=TIERS[u.tier].mark;ctx.strokeText(m,u.x,u.y-50);ctx.fillText(m,u.x,u.y-50)}
  for(const p of W.projs){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a||0);
    if(p.kind==='arrow'||p.kind==='bolt'){ctx.strokeStyle=p.kind==='bolt'?'#2b2b2b':'#e8dcc0';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-8,0);ctx.lineTo(4,0);ctx.stroke();ctx.fillStyle='#ddd';ctx.fillRect(3,-1,3,2)}
    else if(p.kind==='foxfire'){glow(0,0,9,'#ff6ad5');ctx.fillStyle='#fff0fa';ctx.beginPath();ctx.arc(0,0,2.5,0,7);ctx.fill()}
    else if(p.kind==='note'){glow(0,0,6,'#9fffb0');ctx.fillStyle='#eafff0';ctx.font='bold 10px sans-serif';ctx.fillText('♪',-3,4)}
    else if(p.kind==='orb')glow(0,0,7,p.src.team===0?'#7fc4ff':'#ffd24a');
    else if(p.kind==='ball'){ctx.fillStyle='#222';ctx.beginPath();ctx.arc(0,0,4,0,7);ctx.fill()}
    else if(p.kind==='wind'){ctx.strokeStyle='#ffe28a';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(-4,0,7,-1.1,1.1);ctx.stroke()}
    ctx.restore()}
  for(const f of W.fx){const t=f.t;ctx.save();
    if(f.k==='spark'){ctx.strokeStyle=f.c;ctx.lineWidth=1.5;ctx.globalAlpha=1-t/.45;for(let i=0;i<5;i++){const a=i*1.26+f.x;const r1=3+t*30,r2=8+t*40;
      ctx.beginPath();ctx.moveTo(f.x+Math.cos(a)*r1,f.y+Math.sin(a)*r1);ctx.lineTo(f.x+Math.cos(a)*r2,f.y+Math.sin(a)*r2);ctx.stroke()}}
    else if(f.k==='crit'){ctx.globalAlpha=1-t/.45;ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<8;i++){const a=i*.785;const r=i%2?6:12+t*20;ctx.lineTo(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r)}ctx.closePath();ctx.stroke()}
    else if(f.k==='heal'){ctx.globalAlpha=.3*(1-t/.45);ctx.strokeStyle='#8dff9a';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(f.x,f.y,8+t*34,(8+t*34)*.4,0,0,7);ctx.stroke()}
    else if(f.k==='burst'){ctx.globalAlpha=1-t/.45;glow(f.x,f.y,8+t*50,f.team===0?'#7fc4ff':'#ffd24a')}
    else if(f.k==='boom'){ctx.globalAlpha=1-t/.45;glow(f.x,f.y,10+t*70,'#ff9a3a');ctx.fillStyle='rgba(60,50,40,.6)';ctx.beginPath();ctx.arc(f.x,f.y,6+t*40,0,7);ctx.fill()}
    else if(f.k==='slash'){ctx.globalAlpha=1-t/.5;ctx.strokeStyle='#fff';ctx.lineWidth=6*(1-t/.5)+1;ctx.shadowColor='#bfe0ff';ctx.shadowBlur=14;ctx.beginPath();ctx.arc(f.x,f.y,30+t*140,-2.4,.8);ctx.stroke()}
    else if(f.k==='storm'){const a=1-t/.9;ctx.globalAlpha=a;for(let i=0;i<3;i++){ctx.strokeStyle=['#ffcf5a','#ff7a3a','#fff0a0'][i];ctx.lineWidth=4;
      ctx.beginPath();ctx.arc(f.x,f.y,30+i*22+t*40,t*12+i*2,t*12+i*2+3.6);ctx.stroke()}glow(f.x,f.y,40*a+10,'#ff9a3a')}
    else if(f.k==='swing'){ctx.globalAlpha=1-t/.25;ctx.strokeStyle=f.team===0?'#eef4ff':'#ffd9a0';ctx.lineWidth=3;ctx.beginPath();ctx.arc(f.x,f.y,20+t*40,f.a-1.1,f.a+1.1);ctx.stroke()}
    else if(f.k==='spin'){ctx.globalAlpha=(1-t/.5)*(f.soft||1);ctx.strokeStyle=f.c||'#ffd27a';ctx.lineWidth=5;ctx.shadowColor=f.c?'#6af':'#f50';ctx.shadowBlur=12;ctx.beginPath();ctx.arc(f.x,f.y,20+t*150,0,7);ctx.stroke()}
    else if(f.k==='beam'){const a=1-t/(f.dur||.6);ctx.globalAlpha=a;ctx.strokeStyle='#7dff9a';ctx.lineWidth=4;ctx.shadowColor='#3dff7a';ctx.shadowBlur=12;ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo(f.x2,f.y2);ctx.stroke();
      ctx.lineWidth=1.5;ctx.strokeStyle='#eafff0';ctx.stroke();ctx.fillStyle='#b8ffc8';ctx.font='bold 14px sans-serif';ctx.fillText('✚',f.x2-5,f.y2-6-t*30)}
    else if(f.k==='ring'){ctx.globalAlpha=(1-t/.6)*(f.soft||1);ctx.strokeStyle=f.c;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(f.x,f.y,f.r*t/.6,f.r*.6*t/.6,0,0,7);ctx.stroke()}
    else if(f.k==='sp'&&IMG[f.s]){const d=f.dur,fr=f.loop?(t<.25?0:t>d-.35?3:1+(Math.floor(t*7)%2)):Math.min(3,Math.floor(t/d*4));
      const x=f.follow&&!f.follow.dead?f.follow.x:f.x,y=f.follow&&!f.follow.dead?f.follow.y+(f.oy||0):f.y;
      ctx.globalCompositeOperation='lighter';const A=(f.a||.85)*(f.soft||1);ctx.globalAlpha=fr===3?Math.max(0,1-(t-d*.75)/(d*.25))*A:A;ctx.translate(x,y);if(f.rot)ctx.rotate(f.rot);
      const w=f.sz,h=f.sz*(f.sy||1);ctx.drawImage(IMG[f.s],(fr%4)*192,f.row*192,192,192,-w/2,-h/2,w,h)}
    else if(f.k==='aura'&&f.follow&&!f.follow.dead){ctx.globalAlpha=.35+.15*Math.sin(t*10);glow(f.follow.x,f.follow.y-24,30,f.c)}
    ctx.restore()}
  if(typeof drawSel==='function')drawSel();
  for(const t of W.texts){const a=1-t.t/(t.big?1.6:.9);if(a<=0)continue;ctx.globalAlpha=a;
    ctx.font=(t.big?'bold 13px ':'bold 10px ')+'sans-serif';ctx.lineWidth=3;ctx.strokeStyle='#000';
    ctx.strokeText(t.v,t.x,t.y-t.t*22);ctx.fillStyle=t.c;ctx.fillText(t.v,t.x,t.y-t.t*22)}
  ctx.globalAlpha=1;
}

/* ---------------- REWARDS ---------------- */
function battleRewards(win){
  const def=W.def,id=W.bid,lv=W.enemyLv,side=!!def.side;const mods={expBonus:0,goldBonus:0,troopExp:0};
  PARTY.forEach(k=>{const f=W.gfin[k];mods.expBonus+=f.expBonus;mods.goldBonus+=f.goldBonus;
    const g=S.gens[k];for(const s in g.eq){const it=itemOf(g.eq[s]);if(it&&it.mods.troopExp)mods.troopExp+=it.mods.troopExp}});
  const base=(win?1:.3)*(side?.6:1);
  const rep={win,gens:[],troopUps:0,profUps:[],gold:0,drops:[],events:[],side};
  PARTY.forEach((k,i)=>{const u=W.gens[i];const g=S.gens[k];
    const e=Math.round((genBattleExp(lv)+W.genKills[k]*KILL_SHARE*Math.max(1,Math.round(genNext(lv)*.012)))*base*W.expMul*(1+mods.expBonus/100)*gapMul(g.lv-lv)*(u.dead?.5:1));
    const before=g.lv;addGenExp(k,e);rep.gens.push({k,exp:e,from:before,to:g.lv})});
  const profGain={};const tl=troopTargetLv(lv);
  W.units.filter(u=>u.team===0&&!u.isGen&&u.troopRef&&!u.dead).forEach(u=>{const t=u.troopRef;
    const e=Math.round((troopBattleExp(lv)+u.kills*2*KILL_SHARE)*base*W.troopExpMul*(1+mods.troopExp/100)*gapMul(t.lv-tl));rep.troopUps+=addTroopExp(t,e);
    profGain[u.cls]=(profGain[u.cls]||0)+((win?3:1)+u.kills*KILL_SHARE)*W.profMul});
  for(const c in profGain){const before=S.prof[c].lv;if(addProfExp(c,Math.round(profGain[c])))rep.profUps.push([c,before,S.prof[c].lv])}
  S.kills+=W.kills;
  rep.dead=commitDeaths();rep.holy=0;
  if(win){
    const first=!isCleared(id);rep.first=first;
    const g0=def.gold||(150+110*lv);
    rep.gold=Math.round((side?g0*.4:first?g0:g0*.3)+W.kills*KILL_SHARE*(2+lv))*(1+mods.goldBonus/100);rep.gold=Math.round(rep.gold);
    S.gold+=rep.gold;S.clears[id]=(S.clears[id]||0)+1;
    rep.holy=side?(Math.random()<.6?1:0)+(lv>=4?1:0):(first?2:1)+(lv>=4?1:0);S.holy+=rep.holy;
    const pool=['potion_s','potion_s','potion_l','ration','drum','firepot','haste','tome','troop_tome','prof_flag'];
    const n=(Math.random()<.6?1:0)+(lv>=4?1:0)+(first&&!side?1:0);for(let i=0;i<n;i++){const it=pool[Math.floor(Math.random()*pool.length)];S.cons[it]=(S.cons[it]||0)+1;rep.drops.push(CONS[it].name)}
    if(Math.random()<.04*lv)rep.drops.push(CONS[side?'hero_elixir':'drill'].name),S.cons[side?'hero_elixir':'drill']=(S.cons[side?'hero_elixir':'drill']||0)+1;
    rollLoot(rep,lv,first,side,def.win==='boss');
  }
  const summary={win,id,map:def.map,enemyLv:lv,genKills:W.genKills,maxSkillHit:W.maxSkillHit,gensFallen:Object.keys(W.fallen).length,fallen:W.fallen,squadLoss:W.squadLoss,bossKiller:W.bossKiller,hadTroops:W.hadTroops};
  rep.events=checkEvents(summary);
  refreshHire(S);
  rep.drafted=0;if(S.flags.troops)while(S.troops.filter(t=>t.squad>=0).length<6){const sq=placeFor();if(sq===null||sq===-1)break;S.troops.push(newTroop(S,'sword',sq,1,0));rep.drafted++}
  saveGame();return rep;
}
/* 전투 중 쓰러진 병사를 무덤에 등록 (결과 처리·중도 포기 때 한 번만) */
function commitDeaths(){if(!W||W.deathsDone)return[];W.deathsDone=true;
  const dead=W.fallenTroops.map(u=>{u.troopRef.kills+=u.kills;return u.troopRef});
  W.units.filter(u=>u.team===0&&!u.isGen&&!u.dead&&u.troopRef).forEach(u=>u.troopRef.kills+=u.kills);
  buryTroops(dead,W.st.name);saveGame();return dead}
