/* 자연스러운 이동: 장수는 아군 병사 사이를 비집고 지나감 · 아군끼리는 부드럽게 비켜섬 · 한 번에 밀리는 양 제한(떨림 줄이기) */
separate=function(){
  const L=W.units.filter(u=>!u.dead);const C=ctrlGen();const B=72;
  for(const u of L){u.eng=u.engN;u.engN=0;
    u.pierce=isPiercer(u);const t=u.target;u.anch=!u.moving&&t&&!t.dead&&t.team!==u.team&&dist(u,t)<(u.r+t.r+(u.kind==='melee'?40:rngOf(u)+10))}
  for(let pass=0;pass<3;pass++){
    const grid=new Map();
    for(const u of L){const k=Math.floor(u.x/B)+','+Math.floor(u.y/B);let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(u)}
    for(const a of L){const gx=Math.floor(a.x/B),gy=Math.floor(a.y/B);
      for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const cell=grid.get((gx+dx)+','+(gy+dy));if(!cell)continue;
        for(const b of cell){if(b.id<=a.id)continue;
          let rr=a.r+b.r;let wa,wb;const same=a.team===b.team;
          if(same){
            const pa=a.isGen&&!b.isGen&&a.moving,pb=b.isGen&&!a.isGen&&b.moving;   // 움직이는 장수 ↔ 병사: 장수는 그대로, 병사가 비켜섬
            if(pa||pb){rr*=.5;wa=pa?0:1.6;wb=pb?0:1.6}
            else{rr*=.82;wa=a.moving&&!b.moving?.5:!a.moving&&b.moving?1.4:1;wb=b.moving&&!a.moving?.5:!b.moving&&a.moving?1.4:1;
              if(a===C||a.escort)wa*=.25;if(b===C||b.escort)wb*=.25;
              if(a.anch&&!b.anch){wa*=.15}else if(b.anch&&!a.anch){wb*=.15}}}
          else{ // 적과 맞붙음: 전선 유지 — 밀고 들어오는 쪽이 되밀림, 버티는 쪽은 안 밀림
            const fa=frontW(a,b),fb=frontW(b,a);
            if(fa+fb===0){wa=wb=.5}else{wa=fa/(fa+fb);wb=fb/(fa+fb)}
            if(a.stationary)wa=0;if(b.stationary)wb=0}
          if(a.held)wa=0;if(b.held)wb=0;if(!wa&&!wb)continue;
          const ddx=b.x-a.x,ddy=(b.y-a.y)*SEP_Y;if(Math.abs(ddx)>rr||Math.abs(ddy)>rr)continue;
          const d=Math.hypot(ddx,ddy)||.01;if(d>=rr)continue;
          let p=(rr-d)/2;if(same)p=Math.min(p,(a.moving||b.moving)?1.6:.7);else if(!a.pierce&&!b.pierce)p=Math.min(p,3);const nx=ddx/d,ny=ddy/d/SEP_Y;
          // 장수가 지나갈 때 병사는 진행 방향 옆으로 비켜섬
          let sx=nx,sy=ny;const G=same&&(wa===0?a:wb===0?b:null);
          if(G&&G.lastStep){const [mx,my]=G.lastStep;const side=(nx*my-ny*mx)>0?1:-1;const px=-my*side,py=mx*side;sx=nx*.4+px*.6;sy=ny*.4+py*.6;const n=Math.hypot(sx,sy)||1;sx/=n;sy/=n}
          const ax=a.x-(G===b?sx:nx)*p*wa,ay=a.y-(G===b?sy:ny)*p*wa,bx=b.x+(G===a?sx:nx)*p*wb,by=b.y+(G===a?sy:ny)*p*wb;
          if(wa&&walkable(ax,ay)){a.x=ax;a.y=ay}if(wb&&walkable(bx,by)){b.x=bx;b.y=by}}}}}};
const _stepDirM=stepDir;stepDir=function(u,nx,ny,dt,mul,maxd){u.lastStep=[nx,ny];return _stepDirM(u,nx,ny,dt,mul,maxd)};

/* ---------- 전선 유지 ---------- */
// 뚫고 지나가는 유닛: 돌격(chg) 버프 · 돌진기 직후 · 거대 보스
function isPiercer(u){return (u.pierceT>0&&W.time<u.pierceT)||u.buffs.some(b=>b.tag==='chg'&&b.t>0)||(u.boss&&(u.scale||1)>=1.8)}
// a가 b와 겹쳤을 때 a가 얼마나 밀려나야 하는지(클수록 많이 밀림)
function frontW(a,b){
  if(a.pierce&&!b.pierce)return 0;if(b.pierce&&!a.pierce)return 1;
  let into=0;if(a.moving&&a.lastStep){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;into=(a.lastStep[0]*dx+a.lastStep[1]*dy)/d}
  if(into>.2)return 1;                // b 쪽으로 밀고 들어오는 중 → 내가 되밀림
  if(a.anch)return .05;                // 자리 잡고 싸우는 중 → 거의 안 밀림
  return a.moving?.6:.3}
// 돌진기를 쓰면 잠깐 동안 적을 뚫고 지나갈 수 있음
if(typeof dashAlong==='function'){const _dA=dashAlong;dashAlong=function(u,dx,dy,len){u.pierceT=W.time+.7;return _dA(u,dx,dy,len)}}

/* ---------- 대치 고정 v2 ----------
   ① 맞닿음(고정): 적과 붙으면 그 자리에 박힘 — 적도 아군도 밀 수 없음
   ② 대기열: 바로 앞 아군이 이미 적과 붙어 있으면, 뒤에서 비집지 않고 그 자리에서 기다림
   풀리는 경우: 이동 명령(선택 이동 · 후퇴 · 직접 조종 장수) · 돌진/돌격 · 기술 넉백 · 앞의 아군이 쓰러짐 */
const LOCK_GAP=16,KNOCK=7;
function lockFree(u){
  if(u.pierce||u.stationary)return true;
  if(u.mv&&!u.mvArrived)return true;
  if(u.team===0&&u.squad>=0&&W.squads[u.squad]&&W.squads[u.squad].order==='retreat')return true;
  if(u.team===0&&u===ctrlGen()&&playerMoving())return true;               // 방향키·조이스틱·땅 클릭으로 직접 움직일 때만
  return false}
function playerMoving(){const k=input.keys;
  if(k.ArrowLeft||k.KeyA||k.ArrowRight||k.KeyD||k.ArrowUp||k.KeyW||k.ArrowDown||k.KeyS)return true;
  if(input.joy&&Math.hypot(input.joyVec.x,input.joyVec.y)>.15)return true;
  return !!(typeof clickGoal!=='undefined'&&clickGoal&&!clickGoal.enemy)}
function contactFoe(u){let best=null,bd=1e9;
  for(const e of W.units){if(e.dead||e.team===u.team||e.pierce)continue;const d=dist(u,e);if(d<u.r+e.r+LOCK_GAP&&d<bd&&(u.kind!=='melee'||inRange(u,e))){bd=d;best=e}}return best}  // 근접 유닛은 실제로 칠 수 있는 거리여야 고정
function queuedBehind(u){ // 근접 유닛: 가장 가까운 적 쪽 바로 앞에 고정된 아군이 있으면 대기
  if(u.kind!=='melee')return false;
  let e=null,ed=150;for(const x of W.units){if(x.dead||x.team===u.team)continue;const d=dist(u,x);if(d<ed){ed=d;e=x}}
  if(!e)return false;const dx=(e.x-u.x)/ed,dy=(e.y-u.y)/ed;
  for(const a of W.units){if(a===u||a.dead||a.team!==u.team||!a.pinned)continue;const ax=a.x-u.x,ay=a.y-u.y,ad=Math.hypot(ax,ay);
    if(ad<u.r+a.r+10&&ad>0&&(ax*dx+ay*dy)/ad>.45)return true}
  return false}
const _sepHold=separate;separate=function(){
  for(const u of W.units){if(!u.held)continue;
    if(u.dead||u.pierce||lockFree(u)||Math.hypot(u.x-u.hx,u.y-u.hy)>KNOCK){u.held=false;continue}  // 기술·명령·넉백 → 풀림
    u.x=u.hx;u.y=u.hy;u.moving=false}
  _sepHold();
  for(const u of W.units)if(u.held){u.x=u.hx;u.y=u.hy}};
const _updLock=update;update=function(dt){
  if(!W||W.over)return _updLock(dt);
  const L=W.units.filter(u=>!u.dead);
  for(const u of L){u.pierce=isPiercer(u);u.pinned=false;u.held=false;u.queued=false}
  for(const u of L){if(lockFree(u))continue;const e=contactFoe(u);if(!e)continue;u.pinned=true;
    if(!u.target||u.target.dead||u.target.team===u.team||!inRange(u,u.target)){u.target=e;u.tT=Math.max(u.tT||0,.25)}}
  for(const u of L){if(u.pinned||lockFree(u)){u.flank=null;continue}
    if(u.flank&&(u.flank.e.dead||W.time>u.flank.until))u.flank=null;
    if(queuedBehind(u)){if(!u.flank)u.flank=findFlank(u);if(!u.flank)u.queued=true}   // 막혔으면 우회할 빈자리를 찾고, 없을 때만 대기
    else if(u.flank&&dist(u,u.flank.e)>260)u.flank=null}
  for(const u of L)if(u.pinned||u.queued){u.held=true;u.hx=u.x;u.hy=u.y}
  for(const u of L)u.locked=u.pinned;
  _updLock(dt);
  for(const u of L)if(u.held&&!u.dead)u.moving=false};

/* ---------- 우회: 앞이 막힌 근접 유닛은 적 옆·뒤의 빈자리로 돌아가서 붙음 ---------- */
function findFlank(u){
  const foes=W.units.filter(e=>!e.dead&&e.team!==u.team&&!e.pierce&&dist(u,e)<300).sort((a,b)=>dist(u,a)-dist(u,b)).slice(0,6);
  let best=null,bc=1e9;
  for(const e of foes){const R=u.r+e.r+6;
    for(let k=0;k<16;k++){const a=k/16*Math.PI*2,x=e.x+Math.cos(a)*R,y=e.y+Math.sin(a)*R/SEP_Y;
      if(!walkable(x,y))continue;if(u.flBad&&u.flBad.some(b=>W.time<b.t&&Math.hypot(b.x-x,b.y-y)<30))continue;let occ=false;
      for(const o of W.units){if(o===u||o.dead)continue;if(Math.hypot(o.x-x,(o.y-y)*SEP_Y)<(o.r+u.r)*.85){occ=true;break}}
      if(occ)continue;
      // 가는 길에 고정된 유닛이 많으면 비용 증가
      let block=0;const dx=x-u.x,dy=y-u.y,L=Math.hypot(dx,dy)||1;
      for(const o of W.units){if(o===u||o.dead||!o.pinned)continue;const t=((o.x-u.x)*dx+(o.y-u.y)*dy)/(L*L);if(t<=0||t>=1)continue;
        const px=u.x+dx*t,py=u.y+dy*t;if(Math.hypot(o.x-px,o.y-py)<o.r+u.r)block++}
      const c=L+block*70+(e.eng||0)*25;if(c<bc){bc=c;best={x,y,e}}}}
  if(best)best.until=W.time+2.5;return best}
// 우회 경로: 곧장 가면 고정된 유닛에 막힐 때 옆으로 비켜 가는 중간 지점
function flankStep(u,f){const dx=f.x-u.x,dy=f.y-u.y,L=Math.hypot(dx,dy)||1;
  for(const o of W.units){if(o===u||o.dead||!(o.pinned||o.team!==u.team))continue;const t=((o.x-u.x)*dx+(o.y-u.y)*dy)/(L*L);if(t<=0||t>=1)continue;
    const px=u.x+dx*t,py=u.y+dy*t,dd=Math.hypot(o.x-px,o.y-py);if(dd<o.r+u.r&&Math.hypot(o.x-u.x,o.y-u.y)<o.r+u.r+40){
      const nx=-dy/L,ny=dx/L,side=((o.x-u.x)*nx+(o.y-u.y)*ny)>0?-1:1;return[o.x+nx*side*(o.r+u.r+8),o.y+ny*side*(o.r+u.r+8)]}}
  return[f.x,f.y]}
const _fightFl=fight;fight=function(u,t,dt,m){
  const f=u.flank;if(f&&!f.e.dead&&!u.pinned){
    if(inRange(u,f.e)){u.flank=null;return _fightFl(u,f.e,dt,m)}
    if(t&&!t.dead&&inRange(u,t)){u.flank=null;return _fightFl(u,t,dt,m)}
    // 끼어서 못 움직이면 그 자리는 포기하고 다른 빈자리를 찾음
    const px=u.x,py=u.y;u.target=f.e;u.tT=Math.max(u.tT||0,.3);const [x,y]=flankStep(u,f);moveTo(u,x,y,dt,(m||1)*1.05);
    if(u._flp&&Math.hypot(u.x-u._flp[0],u.y-u._flp[1])<4){u.flStuck=(u.flStuck||0)+dt}else{u.flStuck=0;u._flp=[u.x,u.y]}
    if(u.flStuck>.8){u.flStuck=0;u._flp=null;(u.flBad=(u.flBad||[]).filter(b=>W.time<b.t)).push({x:f.x,y:f.y,t:W.time+4});u.flank=findFlank(u);
      if(!u.flank){const e=f.e;if(e&&!e.dead)return _fightFl(u,e,dt,m)}}
    return}
  return _fightFl(u,t,dt,m)};
