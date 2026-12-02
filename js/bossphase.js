"use strict";
/* =====================================================================
   보스 단계별 공략 — 모든 보스가 체력 3단계(100~67% · 66~34% · 33% 이하)마다 전혀 다른 패턴을 씀
   - 막 보스(체력 3줄)는 줄이 바뀔 때, 일반 보스는 체력 66% · 33% 에서 단계가 바뀜
   - 기본 기술(각 막 파일의 보스 기술)은 그대로 두고, 단계마다 새 패턴을 얹음
   패턴: guard(호위가 지키는 동안 거의 무적) · charge(돌진선) · zones(원형 장판) · pools(남는 장판) · mark(폭발 표식)
         blink(뒷줄 기습) · aura(가까이 오면 피해) · reflect(근접 반사) · heal(회복 시전 — 몰아쳐 끊기) · summon(졸개 호출)
         berserk(광폭: 세지지만 더 아프게 맞음) · vortex(끌어당긴 뒤 내려치기)
   ===================================================================== */
const BP={
 c1_7:[{n:'보급대 지휘',t:'창을 들고 버텨요'},{n:'호위 방패진',t:'방패수 둘이 지키는 동안 받는 피해 70% 감소 — 방패수부터!',guard:{cls:'heavy',n:2}},
       {n:'불화살 비',t:'7초마다 빛나는 원 3곳에 불화살 — 원 밖으로!',zones:{every:7,n:3,r:85,mul:1.1,col:'#ff7a3a'}}],
 s1_remnant:[{n:'패잔병의 칼',t:'평범하게 싸워요'},{n:'돌진',t:'8초마다 붉은 선을 따라 돌진 — 선 옆으로 비키세요',charge:{every:8,mul:1.4}},
       {n:'최후의 발악',t:'공격·속도가 크게 오르지만 받는 피해 +25% — 몰아쳐 끝내세요',berserk:1,charge:{every:7,mul:1.4}}],
 c1_10:[{n:'흑철 창술',t:'창술 기술을 써요'},{n:'창 돌격',t:'7초마다 일직선으로 창 돌격 — 선 밖으로',charge:{every:7,mul:1.5}},
       {n:'창비',t:'6초마다 원 3곳에 창이 쏟아져요 + 표식이 붙은 아군 곁에서 떨어지세요',zones:{every:6,n:3,r:80,mul:1.1,col:'#ffd24a'},mark:{every:11,n:1,r:95,mul:1.0}}],
 a1_7:[{n:'늑대왕',t:'빠르게 물어뜯어요'},{n:'무리 부르기',t:'12초마다 늑대 둘을 불러요 — 졸개가 쌓이기 전에 정리',summon:{every:12,list:['wolf','wolf'],max:6}},
       {n:'목덜미 사냥',t:'9초마다 뒷줄(궁수·치유사)로 뛰어들어요 — 뒷줄을 지키세요',blink:{every:9,mul:1.3}}],
 a1_10:[{n:'두억의 몽둥이',t:'힘껏 내려쳐요'},{n:'흑요석 방패',t:'도깨비 주술사 둘이 지키는 동안 받는 피해 70% 감소 — 주술사부터!',guard:{cls:'gshaman',n:2}},
       {n:'땅울림',t:'6초마다 빛나는 원 3곳이 무너져요 — 원 밖으로',zones:{every:6,n:3,r:85,mul:1.2,col:'#c88a4a'}}],
 a2_7:[{n:'도끼질',t:'묵직하게 내려찍어요'},{n:'뱃머리 돌진',t:'8초마다 붉은 선을 따라 돌진 — 선 옆으로',charge:{every:8,mul:1.4}},
       {n:'회오리 도끼',t:'도끼를 휘돌려 가까이 있는 적에게 계속 피해 — 원거리로 치고 빠지세요',aura:{r:115,mul:.28}}],
 a2_10:[{n:'늪의 주인',t:'꼬리 휩쓸기 · 독물 뿜기'},{n:'독 늪',t:'9초마다 독 장판 2곳이 8초 동안 남아요 — 장판 밖에서 싸우세요',pools:{every:9,n:2,r:80,dur:8,mul:.22,col:'#7aff4a',slow:30}},
       {n:'늪 소용돌이',t:'14초마다 큰 원 안의 적을 끌어당긴 뒤 내려쳐요 — 원이 보이면 바깥으로!',vortex:{every:14,r:300,mul:1.5}}],
 a3_4:[{n:'범 도끼',t:'정면으로 맞붙어요'},{n:'범의 분노',t:'공격·속도가 크게 오르지만 받는 피해 +25%',berserk:1},
       {n:'도끼 돌진',t:'7초마다 붉은 선을 따라 돌진 — 선 옆으로',charge:{every:7,mul:1.4}}],
 a3_6:[{n:'설인 주먹',t:'느리지만 아파요'},{n:'눈덩이 던지기',t:'7초마다 원 3곳에 눈덩이 — 맞으면 느려져요',zones:{every:7,n:3,r:85,mul:1.0,col:'#bfe8ff',slow:40}},
       {n:'얼어붙는 숨',t:'가까이 있으면 계속 얼어요(피해+느려짐) — 원거리 위주로',aura:{r:125,mul:.22,slow:30}}],
 a3_7:[{n:'재판의 도끼',t:'정면으로 맞붙어요'},{n:'도끼 투척 표식',t:'10초마다 아군 하나에 표식 — 4초 뒤 주변까지 터지니 표식 곁에서 떨어지세요',mark:{every:10,n:1,r:100,mul:1.2}},
       {n:'범의 분노',t:'공격·속도가 크게 오르지만 받는 피해 +25%',berserk:1}],
 a3_9:[{n:'검은 파동',t:'저주 파동을 퍼뜨려요'},{n:'깃털 결계',t:'홀린 장사 둘이 지키는 동안 받는 피해 70% 감소 — 장사부터!',guard:{cls:'h_brute',n:2}},
       {n:'그림자 걸음',t:'9초마다 뒷줄로 순간이동 + 저주 표식 — 뒷줄을 지키고 표식에서 떨어지세요',blink:{every:9,mul:1.1},mark:{every:12,n:1,r:95,mul:1.0}}],
 a3_10:[{n:'산군의 포효',t:'포효로 주변을 느리게 해요'},{n:'산군의 도약',t:'7초마다 일직선으로 도약 — 선 옆으로',charge:{every:7,mul:1.6}},
       {n:'산군의 눈',t:'9초마다 아군 둘에 표식 — 서로 흩어지세요. 가까이 있으면 냉기도 받아요',mark:{every:9,n:2,r:95,mul:1.1},aura:{r:110,mul:.18,slow:25}}],
 a4_4:[{n:'그물 던지기',t:'그물로 한 명을 묶어요'},{n:'덫 깔기',t:'10초마다 덫 3개가 12초 동안 깔려요 — 밟으면 묶이니 돌아가세요',pools:{every:10,n:3,r:55,dur:12,mul:.15,col:'#e8d090',root:1}},
       {n:'사냥개 풀기',t:'10초마다 사냥개 둘을 풀어요 — 졸개를 먼저',summon:{every:10,list:['k_hound','k_hound'],max:6}}],
 a4_7:[{n:'불 항아리',t:'불을 질러요'},{n:'불바다',t:'8초마다 불길 장판 2곳이 10초 동안 남아요 — 불 밖에서',pools:{every:8,n:2,r:85,dur:10,mul:.25,col:'#ff6a1a'}},
       {n:'횃불 돌진',t:'7초마다 붉은 선을 따라 돌진 — 선 옆으로',charge:{every:7,mul:1.4}}],
 a4_9:[{n:'저주 구름',t:'저주 구름을 떨어뜨려요'},{n:'흑요석 기도',t:'사교도 둘이 기도하는 동안 받는 피해 70% 감소 — 사교도부터!',guard:{cls:'c_cult',n:2}},
       {n:'저주 표식',t:'9초마다 아군 둘에 저주 표식 + 뒷줄 기습 — 흩어지고 뒷줄을 지키세요',mark:{every:9,n:2,r:95,mul:1.1},blink:{every:12,mul:1.0}}],
 a4_10:[{n:'아홉 꼬리',t:'꼬리 휩쓸기 · 여우불'},{n:'여우 걸음',t:'8초마다 뒷줄로 순간이동 — 궁수·치유사를 지키세요',blink:{every:8,mul:1.2}},
       {n:'여우불 비',t:'6초마다 원 4곳에 여우불 — 원 밖으로',zones:{every:6,n:4,r:80,mul:1.1,col:'#7ad8ff',fx:['fx_d',0]}}],
 a5_3:[{n:'물결 내려치기',t:'작살로 땅을 쳐요'},{n:'뿔고동',t:'12초마다 바다 도깨비 둘을 불러요 — 졸개를 먼저',summon:{every:12,list:['s_gob','s_conch'],max:6}},
       {n:'우거억!',t:'공격·속도가 크게 오르고 돌진 — 받는 피해 +25%, 몰아치세요',berserk:1,charge:{every:8,mul:1.3}}],
 a5_6:[{n:'집게',t:'껍데기를 닫으며 세게 집어요'},{n:'가시 껍데기',t:'근접 공격의 40%를 되돌려줘요 — 원거리·기술로 공격',reflect:{frac:.4}},
       {n:'껍데기 깨짐',t:'껍데기가 깨져 빨라졌지만 받는 피해 +25% — 지금 몰아치세요',berserk:1,noshell:1}],
 a5_7:[{n:'쇠사슬 갈고리',t:'멀리 있는 아군을 끌어당겨요'},{n:'불항아리 부하',t:'9초마다 불길 장판 2곳 + 해적 둘 호출 — 불 밖에서, 졸개 먼저',pools:{every:9,n:2,r:80,dur:8,mul:.22,col:'#ff6a1a'},summon:{every:14,list:['p_cut','p_fire'],max:5}},
       {n:'쇠사슬 회오리',t:'쇠사슬을 휘돌려 가까이 있는 적에게 계속 피해 — 원거리로 치고 빠지세요',aura:{r:125,mul:.28}}],
 a5_9:[{n:'소용돌이',t:'소용돌이로 느리게 해요'},{n:'수정 공명',t:'바다 무녀 둘이 지키는 동안 받는 피해 70% 감소 — 무녀부터!',guard:{cls:'p_witch',n:2}},
       {n:'바다의 치유',t:'14초마다 3초 동안 크게 회복 — 회복 중에 몰아쳐 끊으세요(끊으면 잠시 기절)',heal:{every:14,dur:3,pct:.14,brk:.06}}],
 a5_10:[{n:'바다의 주인',t:'촉수 내려치기 · 먹물 뿜기'},{n:'먹물 장막',t:'큰 촉수 둘이 남아 있는 동안 받는 피해 70% 감소 — 큰 촉수부터!',guard:{cls:'s_tent',n:2,hp:2.2}},
       {n:'바다 소용돌이',t:'14초마다 큰 원 안의 적을 끌어당긴 뒤 내려쳐요 — 원이 보이면 바깥으로!',vortex:{every:14,r:320,mul:1.6}}],
};
if(typeof SFX_TAG!=='undefined')Object.assign(SFX_TAG,{guard:'호위 결계',bpzerk:'광폭',broken:'회복 저지'});

/* ---------- 도우미 ---------- */
function bpPhase(B){if(B.phased)return B.phase||1;const r=B.hp/B.maxhp;return r<=.34?3:r<=.67?2:1}
function bpNear(x,y){if(walkable(x,y))return[x,y];const [cx,cy]=nearestWalkCell(Math.floor(x/CELL),Math.floor(y/CELL));return[(cx+.5)*CELL,(cy+.5)*CELL]}
function bpAdd(B,cls,x,y,hpMul=1){const [nx,ny]=bpNear(x,y);const f=troopFinal(cls,W.enemyLv,{},{},{});const am=W.def.heroesOnly?[1,1]:[BAL.armyHp,BAL.armyAtk];
  f.hp=Math.round(f.hp*W.mul[0]*BAL.ehp*am[0]*hpMul);f.atk*=W.mul[1]*BAL.eatk*am[1];f.def+=1;
  const u=makeUnit({team:1,cls,x:nx,y:ny,group:B.group!=null?B.group:B.gi,stats:f});W.units.push(u);W.fx.push({k:'ring',x:nx,y:ny-10,t:0,c:'#c060ff',r:30});return u}
const bpFoes=()=>W.units.filter(a=>!a.dead&&a.team===0&&!a.escort);
function bpPick(list,n){const L=[...list],o=[];while(o.length<n&&L.length)o.push(L.splice(Math.floor(Math.random()*L.length),1)[0]);return o}
function bpZone(x,y,r,t,col,o={}){const z=Object.assign({kind:'bp',x,y,r,t,t0:t,team:1,col,fill:o.fill||'rgba(255,60,40,.16)'},o,{alpha:0});W.zones.push(z);return z}
function bpHit(B,x,y,r,mul,o={}){for(const a of bpFoes())if(Math.hypot(a.x-x,(a.y-y)*1.25)<r+(a.r||12)*.5){damage(B,a,atkOf(B)*mul,{skill:true});
  if(o.slow)addBuff(a,'spd',-o.slow,2,'bpslow');if(o.root)addBuff(a,'spd',-100,1.5,'bproot')}}
function segDist(px,py,x0,y0,x1,y1){const dx=x1-x0,dy=y1-y0;const L=dx*dx+dy*dy||1;let t=((px-x0)*dx+(py-y0)*dy)/L;t=Math.max(0,Math.min(1,t));return Math.hypot(px-(x0+dx*t),py-(y0+dy*t))}

/* ---------- 단계 진입 ---------- */
function bpEnter(B,p){const C=BP[W.bid][p-1];if(!C)return;const st=B.bp;st.p=p;st.t={};
  if(p>1){const T=`${p}단계 — ${C.n}`;pushText(B.x,B.y-110-30*(B.scale||1),T,'#ffd24a',1);if(typeof toast==='function')toast(`${T}: ${C.t}`);
    if(!B.phased){addBuff(B,'invul',1,1.2,'phinv');W.shake=.6;W.fx.push({k:'ring',x:B.x,y:B.y-10,t:0,c:'#ffd24a',r:240});sfx('ult')}}
  if(C.guard){st.guards=[];const n=C.guard.n;for(let i=0;i<n;i++){const a=i/n*6.28+.6;const g=bpAdd(B,C.guard.cls,B.x+Math.cos(a)*140,B.y+Math.sin(a)*95,C.guard.hp||1.0);g.bpGuard=B;g.scale=1.25;st.guards.push(g)}}
  else st.guards=null;
  if(C.berserk&&!st.zerk){st.zerk=1;addBuff(B,'atkPct',35,9999,'bpzerk');addBuff(B,'aspd',25,9999,'bpzerk');addBuff(B,'spd',25,9999,'bpzerk');addBuff(B,'vuln',25,9999,'bpzerk');
    W.fx.push({k:'ring',x:B.x,y:B.y-10,t:0,c:'#ff3a2a',r:200})}
  if(C.noshell){B.shellT=9999;B.buffs=B.buffs.filter(b=>b.tag!=='shell')}
  for(const k of ['zones','pools','mark','blink','summon','charge','vortex','heal'])if(C[k])st.t[k]=Math.min(4,C[k].every*.4)}

/* ---------- 매 프레임 ---------- */
const _updateBP=update;update=function(dt){_updateBP(dt);if(!W||W.over||!BP[W.bid])return;const B=W.boss;if(!B||B.dead||!B.boss)return;
  if(!B.bp){B.bp={p:0,t:{},marks:[],lines:[]}}const st=B.bp;const p=bpPhase(B);while(st.p<p)bpEnter(B,st.p+1);
  const C=BP[W.bid][st.p-1]||{};const T=st.t;
  /* 호위: 살아 있는 동안 거의 무적 */
  if(st.guards){const alive=st.guards.filter(g=>!g.dead);if(alive.length)addBuff(B,'dmgRed',70,.35,'guard');else if(st.guards.length){st.guards=[];pushText(B.x,B.y-110,'결계가 깨졌다!','#9fffb0',1);sfx('buff')}}
  /* 돌진 */
  if(C.charge&&!B.stationary){if(st.ch){st.ch.t-=dt;if(st.ch.t<=0){const c=st.ch;st.ch=null;let x=B.x,y=B.y;const n=Math.ceil(c.len/12);
        for(let i=1;i<=n;i++){const nx=c.x0+c.dx*i*12,ny=c.y0+c.dy*i*12;if(!walkable(nx,ny))break;x=nx;y=ny}
        for(const a of bpFoes())if(segDist(a.x,a.y,c.x0,c.y0,x,y)<46+(a.r||12)){damage(B,a,atkOf(B)*C.charge.mul,{skill:true});addBuff(a,'spd',-60,1,'bpknock')}
        B.x=x;B.y=y;B.held=false;W.shake=.5;sfx('hit'+(1+Math.floor(Math.random()*8)));W.fx.push({k:'ring',x,y:y-10,t:0,c:'#ff6a4a',r:90})}}
    else if((T.charge-=dt)<=0){const tg=bpFoes().filter(a=>dist(a,B)<520&&dist(a,B)>60);if(tg.length){T.charge=C.charge.every;const t=tg.sort((a,b)=>dist(b,B)-dist(a,B))[Math.floor(Math.random()*Math.min(3,tg.length))];
        const d=Math.max(1,dist(t,B)),dx=(t.x-B.x)/d,dy=(t.y-B.y)/d;st.ch={t:1.15,x0:B.x,y0:B.y,dx,dy,len:Math.min(560,d+90)};addBuff(B,'spd',-100,1.2,'bpwind');B.skillAnim=1.1;
        pushText(B.x,B.y-90,'돌진!','#ff6a4a',0)}else T.charge=1}}
  /* 원형 장판 */
  if(C.zones&&(T.zones-=dt)<=0){T.zones=C.zones.every;const Z=C.zones;for(const t of bpPick(bpFoes(),Z.n)){const x=t.x,y=t.y;bpZone(x,y,Z.r,1.4,Z.col,{fill:'rgba(255,80,40,.18)'});
      W.delayed.push({t:1.4,f:()=>{if(!W||W.over)return;if(Z.fx)spFx(Z.fx[0],Z.fx[1],x,y-20,Z.r*1.8,.6,{a:.95});W.fx.push({k:'ring',x,y:y-6,t:0,c:Z.col,r:Z.r});bpHit(B,x,y,Z.r,Z.mul,Z)}})}
    if(Z_SFX[W.bid])sfx(Z_SFX[W.bid])}
  /* 남는 장판 */
  if(C.pools&&(T.pools-=dt)<=0){T.pools=C.pools.every;const P=C.pools;for(const t of bpPick(bpFoes(),P.n)){const z=bpZone(t.x,t.y,P.r,P.dur+1,P.col,{fill:P.col+'33',pool:P,src:B,warm:1});}}
  for(const z of W.zones){if(z.kind!=='bp'||!z.pool)continue;if(z.warm>0){z.warm-=dt;continue}z.tk=(z.tk||0)-dt;if(z.tk<=0){z.tk=.5;
      for(const a of bpFoes())if(Math.hypot(a.x-z.x,(a.y-z.y)*1.25)<z.r){damage(z.src,a,atkOf(z.src)*z.pool.mul,{skill:true,dot:true});if(z.pool.slow)addBuff(a,'spd',-z.pool.slow,.6,'bpslow');
        if(z.pool.root&&!a.bpRooted){a.bpRooted=1;addBuff(a,'spd',-100,1.6,'bproot');W.fx.push({k:'ring',x:a.x,y:a.y-8,t:0,c:'#cfc2a0',r:30});setTimeout(()=>{a.bpRooted=0},4000)}}}}
  /* 표식 */
  if(C.mark&&(T.mark-=dt)<=0){T.mark=C.mark.every;const gens=bpFoes().filter(a=>a.isGen||a.npcGen);const pool=gens.length?gens:bpFoes();
    for(const t of bpPick(pool,C.mark.n)){st.marks.push({u:t,t:4,r:C.mark.r,mul:C.mark.mul});pushText(t.x,t.y-70,'표식!','#ff5a5a',0)}sfx('dark')}
  for(const m of st.marks){m.t-=dt;if(m.t<=0&&!m.done){m.done=1;if(!m.u.dead){W.fx.push({k:'ring',x:m.u.x,y:m.u.y-8,t:0,c:'#ff4a4a',r:m.r});W.fx.push({k:'burst',x:m.u.x,y:m.u.y-20,t:0,team:1});
      for(const a of bpFoes())if(Math.hypot(a.x-m.u.x,a.y-m.u.y)<m.r)damage(B,a,atkOf(B)*m.mul*(a===m.u?.6:1),{skill:true});sfx('hit5')}}}
  st.marks=st.marks.filter(m=>!m.done);
  /* 뒷줄 기습 */
  if(C.blink&&!B.stationary&&(T.blink-=dt)<=0){const back=bpFoes().filter(a=>a.kind==='ranged'||a.kind==='healer');const L=(back.length?back:bpFoes()).sort((a,b)=>dist(b,B)-dist(a,B));
    if(L.length&&dist(L[0],B)>160){T.blink=C.blink.every;const t=L[0];spFx('fx_d',2,B.x,B.y-20,150,.6,{a:.9});const a=Math.random()*6.28;const [x,y]=bpNear(t.x+Math.cos(a)*40,t.y+Math.sin(a)*28);
      B.x=x;B.y=y;B.held=false;B.target=t;B.tT=2;spFx('fx_d',2,x,y-20,150,.6,{a:.9});sfx('poof');damage(B,t,atkOf(B)*C.blink.mul,{skill:true});pushText(x,y-90,'기습!','#c890ff',0)}else T.blink=1.5}
  /* 가까우면 피해 */
  if(C.aura){T.aura=(T.aura||0)-dt;if(T.aura<=0){T.aura=.5;for(const a of bpFoes())if(dist(a,B)<C.aura.r+(B.r||24)*.5){damage(B,a,atkOf(B)*C.aura.mul,{skill:true,dot:true});if(C.aura.slow)addBuff(a,'spd',-C.aura.slow,.6,'bpslow')}}}
  /* 졸개 호출 */
  if(C.summon&&(T.summon-=dt)<=0){T.summon=C.summon.every;const S=C.summon;const cnt=W.units.filter(u=>!u.dead&&u.bpSum===B).length;
    if(cnt<S.max){S.list.slice(0,S.max-cnt).forEach((c,i)=>{const a=Math.random()*6.28;const u=bpAdd(B,c,B.x+Math.cos(a)*130,B.y+Math.sin(a)*90);u.bpSum=B});pushText(B.x,B.y-100,'졸개 호출!','#ffb07a',0);sfx('skill')}}
  /* 끌어당기기 → 내려치기 */
  if(C.vortex){if(st.vx){st.vx.t-=dt;if(st.vx.t<=0&&!st.vx.pulled){st.vx.pulled=1;st.vx.t2=.9;sfx('bubble');
          for(const a of bpFoes())if(dist(a,B)<C.vortex.r){const an=Math.atan2(a.y-B.y,a.x-B.x);const [x,y]=bpNear(B.x+Math.cos(an)*(B.r+40),B.y+Math.sin(an)*(B.r+30));a.x=x;a.y=y;a.held=false;addBuff(a,'spd',-100,.9,'bppull')}}
        if(st.vx.pulled){st.vx.t2-=dt;if(st.vx.t2<=0){st.vx=null;W.shake=.8;sfx('tentacle');W.fx.push({k:'ring',x:B.x,y:B.y-10,t:0,c:'#ff4a2a',r:B.r+150});
          for(let i=0;i<6;i++){const an=i*1.047;spFx(W.bid==='a5_10'?'fx_e':'fx_b',W.bid==='a5_10'?3:2,B.x+Math.cos(an)*(B.r+70),B.y+Math.sin(an)*(B.r+50),150,.7,{a:.95})}
          for(const a of bpFoes())if(dist(a,B)<B.r+150)damage(B,a,atkOf(B)*C.vortex.mul,{skill:true})}}}
    else if((T.vortex-=dt)<=0){T.vortex=C.vortex.every;st.vx={t:1.8};bpZone(B.x,B.y,C.vortex.r,1.8,'#7ad8ff',{fill:'rgba(80,160,255,.14)'});pushText(B.x,B.y-180,'소용돌이 — 원 밖으로!','#7ad8ff',1)}}
  /* 회복 시전 */
  if(C.heal){if(st.hl){const h=st.hl;h.t-=dt;B.cdT=Math.max(B.cdT,.3);healUnit(B,B.maxhp*C.heal.pct*dt/C.heal.dur);
      if(h.dmg>=B.maxhp*C.heal.brk){st.hl=null;B.buffs=B.buffs.filter(b=>b.tag!=='bpchan');addBuff(B,'spd',-100,2,'broken');addBuff(B,'vuln',25,5,'broken');B.cdT=2;pushText(B.x,B.y-100,'회복 저지!','#9fffb0',1);sfx('buff')}
      else if(h.t<=0){st.hl=null;B.buffs=B.buffs.filter(b=>b.tag!=='bpchan')}}
    else if((T.heal-=dt)<=0&&B.hp<B.maxhp*.9){T.heal=C.heal.every;st.hl={t:C.heal.dur,dmg:0};addBuff(B,'spd',-100,C.heal.dur,'bpchan');sfx('bubble');pushText(B.x,B.y-100,'회복 시전 — 몰아쳐 끊으세요!','#9fe8ff',1);
      W.fx.push({k:'aura',x:B.x,y:B.y,t:0,c:'#7ad8ff',follow:B,dur:C.heal.dur})}}};
const Z_SFX={a1_10:'hit3',a3_6:'hit2',a4_10:'foxfire',c1_7:'arrowrain',c1_10:'arrowrain'};


/* ---------- 피해: 반사 · 회복 저지 누적 ---------- */
const _damageBP=damage;damage=function(src,t,amt,opt){const before=t&&t.hp;const r=_damageBP(src,t,amt,opt);
  if(t&&W&&t===W.boss&&t.bp){const dealt=Math.max(0,(before||0)-t.hp);if(t.bp.hl)t.bp.hl.dmg+=dealt;
    const C=BP[W.bid]&&BP[W.bid][t.bp.p-1];if(C&&C.reflect&&src&&src.team===0&&!src.dead&&src.kind==='melee'&&!(opt&&(opt.reflect||opt.skill||opt.dot))&&dealt>0){
      _damageBP(t,src,dealt*C.reflect.frac,{reflect:true,skill:true,noBurn:true});if(Math.random()<.3)W.fx.push({k:'ring',x:src.x,y:src.y-10,t:0,c:'#ffb07a',r:20})}}
  return r};

/* ---------- 그리기: 돌진선 · 표식 · 호위 끈 · 가시/회오리 표시 ---------- */
const _drawSelBP=typeof drawSel==='function'?drawSel:null;
function bpDrawZones(){if(!W)return;ctx.save();for(const z of W.zones){if(z.kind!=='bp')continue;const pul=.5+.5*Math.sin(W.time*8);
    if(z.pool){const live=!(z.warm>0);ctx.globalAlpha=live?.55:.3+.3*pul;ctx.fillStyle=z.col;ctx.beginPath();ctx.ellipse(z.x,z.y,z.r,z.r*.6,0,0,7);ctx.fill();
      ctx.globalAlpha=.9;ctx.strokeStyle=z.col;ctx.lineWidth=3;ctx.setLineDash(live?[]:[8,6]);ctx.stroke();ctx.setLineDash([]);
      if(z.pool.root){ctx.strokeStyle='#3a2a18';ctx.lineWidth=3;for(let i=0;i<6;i++){const a=i*1.047;ctx.beginPath();ctx.moveTo(z.x,z.y);ctx.lineTo(z.x+Math.cos(a)*z.r*.8,z.y+Math.sin(a)*z.r*.48);ctx.stroke()}}}
    else{const k=Math.max(0,Math.min(1,1-z.t/(z.t0||1)));ctx.globalAlpha=.25+.2*pul;ctx.fillStyle=z.col;ctx.beginPath();ctx.ellipse(z.x,z.y,z.r,z.r*.6,0,0,7);ctx.fill();
      ctx.globalAlpha=.55;ctx.beginPath();ctx.ellipse(z.x,z.y,z.r*k,z.r*.6*k,0,0,7);ctx.fill();
      ctx.globalAlpha=.95;ctx.strokeStyle=z.col;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(z.x,z.y,z.r,z.r*.6,0,0,7);ctx.stroke()}}ctx.restore()}
drawSel=function(){if(_drawSelBP)_drawSelBP();bpDrawZones();if(!W||!W.boss||!W.boss.bp||W.boss.dead)return;const B=W.boss,st=B.bp;const C=(BP[W.bid]||[])[st.p-1]||{};ctx.save();
  if(st.ch){const c=st.ch;const k=1-c.t/1.15;ctx.translate(c.x0,c.y0);ctx.rotate(Math.atan2(c.dy,c.dx));ctx.fillStyle=`rgba(255,50,30,${.15+.25*k})`;ctx.fillRect(0,-40,c.len,80);
    ctx.strokeStyle=`rgba(255,120,90,${.5+.4*k})`;ctx.lineWidth=2;ctx.strokeRect(0,-40,c.len,80);ctx.setTransform(1,0,0,1,0,0);ctx.restore();ctx.save()}
  for(const m of st.marks){if(m.u.dead)continue;const k=1-m.t/4;ctx.strokeStyle=`rgba(255,60,60,${.5+.4*Math.sin(W.time*12)})`;ctx.lineWidth=3;ctx.setLineDash([8,6]);ctx.beginPath();ctx.ellipse(m.u.x,m.u.y,m.r,m.r*.6,0,0,7);ctx.stroke();
    ctx.setLineDash([]);ctx.fillStyle=`rgba(255,40,40,${.08+.15*k})`;ctx.fill();ctx.fillStyle='#ff6060';ctx.font='bold 18px sans-serif';ctx.textAlign='center';ctx.fillText(Math.ceil(m.t),m.u.x,m.u.y-62)}
  if(st.guards)for(const g of st.guards){if(g.dead)continue;ctx.strokeStyle=`rgba(190,120,255,${.45+.3*Math.sin(W.time*8)})`;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(g.x,g.y-20);ctx.lineTo(B.x,B.y-30);ctx.stroke()}
  if(st.guards&&st.guards.some(g=>!g.dead)){ctx.strokeStyle='rgba(190,120,255,.7)';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(B.x,B.y-10,(B.r||24)+26,((B.r||24)+26)*.65,0,0,7);ctx.stroke()}
  if(C.aura){ctx.strokeStyle=`rgba(255,90,60,${.3+.2*Math.sin(W.time*9)})`;ctx.lineWidth=2;ctx.setLineDash([6,8]);ctx.lineDashOffset=-W.time*40;ctx.beginPath();ctx.ellipse(B.x,B.y,C.aura.r+(B.r||24)*.5,(C.aura.r+(B.r||24)*.5)*.6,0,0,7);ctx.stroke();ctx.setLineDash([])}
  if(C.reflect){ctx.strokeStyle='rgba(255,176,122,.8)';ctx.lineWidth=3;for(let i=0;i<10;i++){const a=i*.628+W.time;const r=(B.r||24)+18;ctx.beginPath();ctx.moveTo(B.x+Math.cos(a)*r,B.y-10+Math.sin(a)*r*.6);ctx.lineTo(B.x+Math.cos(a)*(r+14),B.y-10+Math.sin(a)*(r+14)*.6);ctx.stroke()}}
  if(st.hl){ctx.strokeStyle='#9fe8ff';ctx.lineWidth=5;const pr=st.hl.dmg/(B.maxhp*C.heal.brk);ctx.beginPath();ctx.arc(B.x,B.y-120-20*(B.scale||1),22,-Math.PI/2,-Math.PI/2+Math.min(1,pr)*Math.PI*2);ctx.stroke()}
  ctx.restore()};

/* ---------- 상태 아이콘: 지금 단계 공략 ---------- */
const _statusListBP=statusList;statusList=function(u,sz){const L=_statusListBP(u,sz);
  if(W&&u===W.boss&&u.bp&&BP[W.bid]){const C=BP[W.bid][u.bp.p-1];if(C)L.push({c:'y',n:u.bp.p,ic:'<i class="sg">🎯</i>',tip:`${u.bp.p}단계 「${C.n}」 — ${C.t}`,key:'bphase'})}return L};
