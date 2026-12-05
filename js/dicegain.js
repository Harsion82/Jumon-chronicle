"use strict";
/* =====================================================================
   운수 주사위를 반복해서 얻는 길 (짱쌤 결정: 전부 넣기)
   ① 오늘의 의뢰 3개를 모두 끝내면 +5
   ② 주간 도전 (월요일마다 바뀜) — 보스 전투 5번 승리 / 하드 이상 10번 승리 / 적 1,000 처치 · 하나에 +10, 셋 다 +10
   ③ 주사위 조각 — 레어(상급) 이상 장비를 팔거나 분해하면 조각(레어 1 · 유니크 3 · 전설 10), 10개 = 주사위 1 (자동)
   ④ 별님 출석 — 하루 첫 신당 방문 +2, 7번째 날마다 +10 (연속 아니어도 됨)
   ⑤ 높은 난도 첫 클리어 — 전투마다 하드 첫 클리어 +1, 지옥 첫 클리어 +2 (게임 난도별)
   ⑥ 이벤트 던전 — 황금 도깨비·황금돼지를 잡으면 25% 확률로 +1
   ===================================================================== */
const DG={bountyAll:5,wk:[{id:'boss',n:'보스 전투 승리',goal:5},{id:'hard',n:'하드 이상 승리',goal:10},{id:'kill',n:'적 처치',goal:1000}],wkEach:10,wkAll:10,
  shard:{3:1,4:3,5:10},shardPer:10,att:2,att7:10,diffFirst:[0,1,2],golden:.25};
function dgDay(){const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function dgWeek(){const d=new Date();const k=(d.getDay()+6)%7;d.setDate(d.getDate()-k);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function DGS(){S.dg=S.dg||{};const G=S.dg;if(!G.wk||G.wk.key!==dgWeek())G.wk={key:dgWeek(),c:{},got:{},all:0};G.diff=G.diff||{};G.shard=G.shard||0;G.att=G.att||{last:'',n:0};return G}
function dgGive(n,why,rep){S.dice=(S.dice||0)+n;if(rep&&rep.drops)rep.drops.push(`🎲 운수 주사위 +${n} — ${why}`);else toast(`🎲 운수 주사위 +${n} — ${why}`);try{if(typeof achHook==='function')achHook('dice',{n})}catch(e){}}

/* ② 주간 도전 진행 */
function dgWkAdd(id,n,rep){const G=DGS(),W2=G.wk;W2.c[id]=(W2.c[id]||0)+n;const T=DG.wk.find(x=>x.id===id);
  if(T&&!W2.got[id]&&W2.c[id]>=T.goal){W2.got[id]=1;dgGive(DG.wkEach,'주간 도전 「'+T.n+'」',rep)}
  if(!W2.all&&DG.wk.every(x=>W2.got[x.id])){W2.all=1;dgGive(DG.wkAll,'주간 도전 모두 완료',rep)}}

/* 전투 결과: ① 의뢰 보너스 · ② 보스/하드 승리 · ⑤ 높은 난도 첫 클리어 */
const _battleRewardsDG=battleRewards;battleRewards=function(win){const id=W&&W.bid,dif=W&&W.diff||0,boss=typeof rollIsBoss==='function'&&rollIsBoss(),ev=W&&W.ev;
  const rep=_battleRewardsDG(win);
  try{if(win&&id){const G=DGS();
    const B=typeof sqBounty==='function'?sqBounty():null;
    if(B&&B.ids.length&&B.ids.every(x=>B.done[x])&&!B.allDone){B.allDone=1;dgGive(DG.bountyAll,'오늘의 의뢰 모두 완료',rep)}
    if(!ev){if(boss)dgWkAdd('boss',1,rep);if(dif>=1)dgWkAdd('hard',1,rep);
      if(dif>=1){const t=typeof tierOf==='function'?tierOf(id):0;const key=t+':'+id+':'+dif;if(!G.diff[key]){G.diff[key]=1;dgGive(DG.diffFirst[dif],(dif>=2?'지옥':'하드')+' 첫 클리어',rep)}}}
    saveGame()}}catch(e){console.error(e)}
  return rep};

/* ② 적 처치 수 · ⑥ 황금 도깨비·황금돼지 */
const _killDG=kill;kill=function(u,src){const was=u&&!u._dgK;const r=_killDG(u,src);
  try{if(was&&u&&u.team===1&&W){u._dgK=1;const G=DGS();G.wk.c.kill=(G.wk.c.kill||0)+1;
      const T=DG.wk.find(x=>x.id==='kill');if(G.wk.c.kill>=T.goal&&!G.wk.got.kill){dgWkAdd('kill',0)}
      if((u.golden||u.goldpig)&&!u._dgG){u._dgG=1;if(Math.random()<DG.golden){S.dice=(S.dice||0)+1;pushText(u.x,u.y-70,'🎲 +1','#ffe27a',1);toast('🎲 운수 주사위 +1 — '+(u.goldpig?'황금돼지':'황금 도깨비'))}}}}catch(e){}
  return r};

/* ③ 주사위 조각: 팔기 · 분해 */
function dgShard(grade){const v=DG.shard[grade]||0;if(!v)return;const G=DGS();G.shard+=v;let n=0;while(G.shard>=DG.shardPer){G.shard-=DG.shardPer;n++}
  if(n){S.dice=(S.dice||0)+n;toast(`🎲 주사위 조각 ${DG.shardPer}개 → 운수 주사위 +${n}`)}return v}
const _sellItemDG=sellItem;sellItem=function(uid){const it=itemOf(uid);const g=it&&it.grade;const r=_sellItemDG(uid);if(r&&g>=3)dgShard(g);return r};
let DG_PEND=[],DG_ORE=null;
const _removeItemDG=removeItem;removeItem=function(uid){const i=S.inv.find(x=>x.uid===uid);const g=i&&ITEMS[i.id]&&ITEMS[i.id].grade;
  if(g>=3){if(DG_ORE===null){DG_ORE=S.ore||0;setTimeout(()=>{const gain=(S.ore||0)>DG_ORE;const P=DG_PEND;DG_PEND=[];DG_ORE=null;if(gain){let s=0;for(const x of P)s+=dgShard(x)||0;if(s)saveGame()}},0)}DG_PEND.push(g)}
  return _removeItemDG(uid)};

/* ④ 별님 출석: 하루 첫 신당 방문 */
function dgAttend(){const G=DGS(),A=G.att,d=dgDay();if(A.last===d)return;A.last=d;A.n=(A.n||0)+1;const big=A.n%7===0;
  S.dice=(S.dice||0)+(big?DG.att7:DG.att);saveGame();setTimeout(()=>toast(`🌙 별님 출석 ${A.n}일째 — 🎲 운수 주사위 +${big?DG.att7:DG.att}${big?' (7번째 날)':''}`),300)}
const _viewChurchDG=viewChurch;viewChurch=function(){try{dgAttend()}catch(e){}return _viewChurchDG()};

/* 보조 전투 창에 주간 도전 · 주사위 얻는 길 */
const _openSQDG=openSQ;openSQ=function(){_openSQDG();try{const G=DGS(),W2=G.wk,box=$('modalBox');const B=sqBounty();
  const ct=box.querySelector('.sqm .card .ct .dim');if(ct)ct.textContent=`깨면 🎲2 · 금화 2배 · 조각 +1 · 셋 다 끝내면 🎲+${DG.bountyAll}${B.allDone?' (받음)':''} — 날이 바뀌면 새 의뢰`;
  const rows=DG.wk.map(T=>{const c=Math.min(T.goal,W2.c[T.id]||0);return`<div class="sqr"><span><b>${T.n}</b> <small class="dim">${c.toLocaleString()} / ${T.goal.toLocaleString()}</small></span>${W2.got[T.id]?'<span class="ok">✔ 🎲'+DG.wkEach+'</span>':'<span class="dim small">🎲'+DG.wkEach+'</span>'}</div>`}).join('');
  const html=`<div class="card"><div class="ct">🗓 주간 도전 <span class="dim small">월요일마다 바뀜 · 셋 다 끝내면 🎲+${DG.wkAll}${W2.all?' (받음)':''}</span></div>${rows}</div>
    <div class="card"><div class="ct">🎲 주사위 조각 <b>${G.shard}/${DG.shardPer}</b> <span class="dim small">레어 이상 장비를 팔거나 분해하면 획득 (레어 1 · 유니크 3 · 전설 10) · 10개 모이면 주사위 1</span></div>
      <div class="dim small">🌙 별님 출석 ${G.att.n||0}일 — 하루 첫 신당 방문 🎲${DG.att}, 7번째 날마다 🎲${DG.att7} · ⚔ 하드 첫 클리어 🎲1 · 지옥 첫 클리어 🎲2 · 👹🐷 황금 도깨비·황금돼지 25% 🎲1</div></div>`;
  const br=box.querySelector('.sqm .btnrow');if(br)br.insertAdjacentHTML('beforebegin',html)}catch(e){console.error(e)}};
