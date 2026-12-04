"use strict";
/* =====================================================================
   업적 — 보상은 운수 주사위. 도감 맨 위 「🏆 업적」, 받을 게 있으면 도감 탭에 빨간 점
   · 단계형(1·2·3단계), 숨은 업적은 달성 전까지 ??? 로
   · 지금 상태로 알 수 있는 것(레벨·합류·클리어·가진 장비)은 기존 저장도 바로 달성
   · 세는 것(처치·판매·대장간 등)은 이 업데이트부터
   · 그림: icons_ach (4×2) — 전투·성장·도전·이벤트 / 장사·대장간·수집·메달
   ===================================================================== */
const ACH_CAT={bt:['⚔ 전투',[0,0]],gr:['📈 성장',[1,0]],ch:['🏔 도전',[2,0]],ev:['🎪 이벤트',[3,0]],tr:['💰 장사',[0,1]],fg:['🔨 대장간',[1,1]],co:['💎 수집',[2,1]],lk:['🎲 운수',[3,1]]};
const AC=()=>{S.ach=S.ach||{c:{},got:{},note:{},seenU:{},seenL:{}};const A=S.ach;A.c=A.c||{};A.got=A.got||{};A.note=A.note||{};A.seenU=A.seenU||{};A.seenL=A.seenL||{};return A};
const acC=k=>AC().c[k]||0;
function acAdd(k,n){const A=AC();A.c[k]=(A.c[k]||0)+(n||1);acPing()}
const sumDiff=i=>{let s=0;for(const id in (S.clearsD||{}))s+=(S.clearsD[id][i]||0);return s};
const sideSum=()=>{let s=0;CHAPTERS.forEach(c=>(c.side||[]).forEach(id=>s+=(S.clears[id]||0)));return s};
const sideMax=()=>{let m=0;CHAPTERS.forEach(c=>(c.side||[]).forEach(id=>m=Math.max(m,S.clears[id]||0)));return m};
function acTierJang(t){if(typeof jangStory!=='function')return 0;for(let j=1;j<=5;j++){const L=jangStory(j);if(L.length&&jangDone(j,t)===L.length)return 1}return 0}
function acCapstone(){for(const k in S.gens){if(!TREES[k])continue;for(const br of TREES[k])for(const n of br.nodes)if(n.row===5&&rankOf(k,n.id)>0)return 1}return 0}
function acCollect(){const A=AC();S.inv.forEach(i=>{const it=ITEMS[i.id];if(!it||!it.uniq)return;if(it.grade===4)A.seenU[it.uniq]=1;if(it.grade>=5)A.seenL[it.uniq]=1})}
const ACH=[
  {id:'kill',cat:'bt',n:'적 처치',t:[[1000,3],[5000,5],[20000,10],[50000,15]],v:()=>acC('kill')},
  {id:'genkill',cat:'bt',n:'적 장수·대장 처치',t:[[50,3],[200,5],[500,10]],v:()=>acC('genkill')},
  {id:'boss',cat:'bt',n:'막 보스 처치',t:[[5,5],[20,10],[50,15]],v:()=>acC('boss')},
  {id:'qte',cat:'bt',n:'필살기 미니게임 성공',t:[[10,3],[50,5]],v:()=>acC('qte')},
  {id:'multi',cat:'bt',n:'기술 한 번으로 10명 이상 처치',t:[[1,3]],v:()=>acC('multi')},
  {id:'flawless',cat:'bt',n:'장수가 한 명도 안 쓰러진 막 보스전 승리',t:[[10,5]],v:()=>acC('flawless')},
  {id:'wproc',cat:'bt',n:'고유 발동 기술 터뜨리기',t:[[100,3],[500,5]],v:()=>acC('wproc')},
  {id:'lv',cat:'gr',n:'주원 레벨',t:[[10,3],[30,5],[60,10],[90,10],[120,20]],v:()=>(S.gens.leon||{}).lv||1},
  {id:'join',cat:'gr',n:'함께하는 장수',t:[[5,3],[10,5],[15,10]],v:()=>Object.keys(S.gens).filter(k=>k!=='leon_bow').length},
  {id:'prof',cat:'gr',n:'병종 숙련 10',t:[[1,3],[5,5]],v:()=>Object.values(S.prof||{}).filter(p=>p.lv>=10).length},
  {id:'guard',cat:'gr',n:'첫 근위 승급',t:[[1,5]],v:()=>(S.troops||[]).some(t=>t.tier>=2)?1:0},
  {id:'cap',cat:'gr',n:'특성 나무 ★ 끝 특성 배우기',t:[[1,3]],v:acCapstone},
  {id:'hard',cat:'ch',n:'하드 클리어',t:[[10,3],[50,5]],v:()=>sumDiff(1)},
  {id:'hell',cat:'ch',n:'지옥 클리어',t:[[10,5],[50,10]],v:()=>sumDiff(2)},
  {id:'tier1',cat:'ch',n:'숙련자로 한 장 끝내기',t:[[1,10]],v:()=>acTierJang(1)},
  {id:'tier2',cat:'ch',n:'마스터로 한 장 끝내기',t:[[1,20]],v:()=>acTierJang(2)},
  {id:'side',cat:'ch',n:'보조 전투 클리어',t:[[50,3],[200,5]],v:sideSum},
  {id:'pig10',cat:'ev',n:'돼지우리 10웨이브 버티기',t:[[1,5]],v:()=>acC('pig10')},
  {id:'gob100',cat:'ev',n:'도깨비 수련터 연속 처치 100',t:[[1,5]],v:()=>acC('gob100')},
  {id:'golden',cat:'ev',n:'황금 도깨비·황금 돼지 잡기',t:[[10,3]],v:()=>acC('golden')},
  {id:'sa1',cat:'tr',n:'노멀 방어구 팔기',t:[[100,5]],v:()=>acC('sell_armor_1')},
  {id:'sw1',cat:'tr',n:'노멀 무기 팔기',t:[[100,5]],v:()=>acC('sell_weapon_1')},
  {id:'sc1',cat:'tr',n:'노멀 장신구 팔기',t:[[100,5]],v:()=>acC('sell_acc_1')},
  {id:'s2',cat:'tr',n:'희귀 장비 팔기',t:[[100,5]],v:()=>acC('sell_g2')},
  {id:'s3',cat:'tr',n:'레어 장비 팔기',t:[[50,5]],v:()=>acC('sell_g3')},
  {id:'gold',cat:'tr',n:'모은 금화(누적)',t:[[100000,3],[1000000,10]],v:()=>acC('goldEarn')},
  {id:'enh',cat:'fg',n:'강화 성공',t:[[10,3],[50,5],[200,10]],v:()=>acC('enh')},
  {id:'dis',cat:'fg',n:'분해',t:[[100,3],[500,5]],v:()=>acC('dis')},
  {id:'fuse',cat:'fg',n:'첫 각인',t:[[1,2]],v:()=>acC('fuse')},
  {id:'ref',cat:'fg',n:'첫 재련',t:[[1,2]],v:()=>acC('ref')},
  {id:'uniq',cat:'co',n:'유니크 종류 모으기',t:[[1,3],[10,5],[20,10]],v:()=>{acCollect();return Object.keys(AC().seenU).length}},
  {id:'leg',cat:'co',n:'전설 종류 모으기',t:[[1,5],[10,10],[20,20]],v:()=>{acCollect();return Object.keys(AC().seenL).length}},
  {id:'setfull',cat:'co',n:'해돋이 세트 4부위 함께 입기',t:[[1,3]],v:()=>typeof setCount==='function'&&(setCount('leon')>=4||setCount('leon_bow')>=4)?1:0},
  {id:'potion',cat:'co',n:'상처약 쓰기',t:[[100,3]],v:()=>acC('potion')},
  {id:'rolls',cat:'lk',n:'운수 주사위 굴리기',t:[[100,5],[500,10]],v:()=>(S.gstat&&S.gstat.rolls)||0},
  {id:'triple',cat:'lk',n:'10번 뽑기에서 유니크 이상 3개',t:[[1,5]],v:()=>acC('triple')},
  {id:'side30',cat:'ch',n:'같은 보조 전투 30번',t:[[30,3]],v:sideMax,hid:1},
  {id:'lone',cat:'ch',n:'지옥 막 보스를 장수 혼자서',t:[[1,10]],v:()=>acC('lone'),hid:1}];
function acState(a){const got=AC().got[a.id]||0;const v=a.v();const next=a.t[got];return{got,v,next,ready:!!(next&&v>=next[0]),done:got>=a.t.length}}
function acReadyN(){let n=0;for(const a of ACH){try{if(acState(a).ready)n++}catch(e){}}return n}
let acPingT=0;function acPing(){const now=Date.now();if(now-acPingT<800)return;acPingT=now;setTimeout(acNotify,50)}
function acNotify(){if(!S)return;const A=AC();for(const a of ACH){let s;try{s=acState(a)}catch(e){continue}
  if(s.ready&&(A.note[a.id]||0)<=s.got){A.note[a.id]=s.got+1;sfx('ach_unlock');toast(`🏆 업적 달성 — ${a.n}${a.t.length>1?` ${s.got+1}단계`:''} (🎲${s.next[1]}) · 도감에서 받기`);break}}}
function acClaim(id){const a=ACH.find(x=>x.id===id);if(!a)return;const s=acState(a);if(!s.ready)return;AC().got[id]=s.got+1;S.dice=(S.dice||0)+s.next[1];saveGame();sfx('ach_unlock');
  toast(`🏆 ${a.n} — 운수 주사위 +${s.next[1]}`)}
/* 다른 파일에서 부르는 길 */
function achHook(k,o){if(k==='wproc')acAdd('wproc');else if(k==='gacha'&&o&&o.n>=10&&o.res.filter(r=>r.g>=4).length>=3)acAdd('triple');else acPing()}

/* ---------- 세기 ---------- */
const _killACH=kill;kill=function(u,src){const was=u&&!u.dead;const r=_killACH(u,src);
  try{if(was&&W&&u.team!==0){acAdd('kill');if(u.isGen||u.gen||u.captain)acAdd('genkill');
    if(W.boss===u&&typeof ACT_BOSS!=='undefined'&&ACT_BOSS.has(W.bid))acAdd('boss');if(u.goldpig||u.golden)acAdd('golden');
    if(src&&src.team===0){const T=W._acMk=W._acMk||{};const k=src.uid||src.gen||'x';const e=T[k]&&W.time-T[k].t<.35?T[k]:(T[k]={t:W.time,n:0});e.n++;if(e.n===10)acAdd('multi')}}}catch(e){}
  return r};
const _battleRewardsACH=battleRewards;battleRewards=function(win){const r=_battleRewardsACH(win);
  try{if(win&&W){const boss=typeof ACT_BOSS!=='undefined'&&ACT_BOSS.has(W.bid);
    if(boss&&!Object.keys(W.fallen||{}).length)acAdd('flawless');
    if(boss&&W.diff===2&&(W.gens||[]).length===1)acAdd('lone');}
    if(W&&W.ev){const E=W.ev;if(E.kind==='pig'&&E.wave>=10)acAdd('pig10');if(E.kind==='gob'&&E.best>=100)acAdd('gob100')}
    acPing()}catch(e){console.error(e)}return r};
if(typeof bqEnd==='function'){const _bqEndACH=bqEnd;bqEnd=function(B,C,ok){if(ok)try{acAdd('qte')}catch(e){}return _bqEndACH(B,C,ok)}}
const _sellItemACH=sellItem;sellItem=function(uid){const it=itemOf(uid);const r=_sellItemACH(uid);
  try{if(r&&it){if(it.grade===1)acAdd('sell_'+it.slot+'_1');else if(it.grade===2)acAdd('sell_g2');else if(it.grade===3)acAdd('sell_g3')}}catch(e){}return r};
if(typeof fsfx==='function'){const _fsfxACH=fsfx;fsfx=function(k,fb){try{if(k==='enh')acAdd('enh');else if(k==='fuse')acAdd('fuse');else if(k==='ref')acAdd('ref')}catch(e){}return _fsfxACH(k,fb)}}
if(typeof removeItem==='function'){const _removeItemACH=removeItem;removeItem=function(uid){const it=itemOf(uid);
  if(it&&typeof SET_PIECES!=='undefined'){const i=invItem(uid);if(i&&SET_PIECES[i.id]){toast('해돋이 세트는 없앨 수 없어요');return}}
  const r=_removeItemACH(uid);try{if(it&&typeof FG!=='undefined')acAdd('dis')}catch(e){}return r}}
const _useConsACH=useCons;useCons=function(id){const r=_useConsACH(id);try{if(r!==false&&(id==='potion_s'||id==='potion_l'))acAdd('potion')}catch(e){}return r};
/* 모은 금화: 저장할 때 늘어난 만큼 */
const _saveGameACH=saveGame;saveGame=function(){try{if(S){const A=AC();if(A.lastGold==null)A.lastGold=S.gold;else if(S.gold>A.lastGold){A.c.goldEarn=(A.c.goldEarn||0)+(S.gold-A.lastGold)}A.lastGold=S.gold}}catch(e){}return _saveGameACH()};

/* ---------- 화면 ---------- */
function achHTML(){const open=CT.achOpen;const n=acReadyN();
  if(!open)return`<div class="card achc"><div class="ct">🏆 업적 <span class="dim small">${n?`받을 보상 ${n}개`:'달성하면 운수 주사위를 받아요'}</span><button class="mini ${n?'go':''}" data-act="achtog" style="margin-left:auto">${n?'🎲 받으러 가기':'열기'}</button></div></div>`;
  const rows=Object.entries(ACH_CAT).map(([c,[nm,ic]])=>{const L=ACH.filter(a=>a.cat===c);if(!L.length)return'';
    return`<div class="achcat"><div class="achh">${iconHTML(['icons_ach',ic[0],ic[1]],32)}<b>${nm}</b></div>${L.map(a=>{let s;try{s=acState(a)}catch(e){return''}
      if(a.hid&&!s.ready&&!s.got)return`<div class="achr hid"><span>??? 숨은 업적</span></div>`;
      const nx=s.next||a.t[a.t.length-1];const p=Math.min(1,s.v/nx[0]);
      return`<div class="achr ${s.done?'done':''}"><span class="an">${esc(a.n)}${a.t.length>1?` <small>${Math.min(s.got+1,a.t.length)}/${a.t.length}단계</small>`:''}</span>
        <span class="ab"><i style="width:${Math.round(p*100)}%"></i><em>${Math.min(s.v,nx[0]).toLocaleString()} / ${nx[0].toLocaleString()}</em></span>
        ${s.done?'<span class="ok">✔ 완료</span>':s.ready?`<button class="mini go" data-act="achget" data-id="${a.id}">받기 🎲${nx[1]}</button>`:`<span class="dim small">🎲${nx[1]}</span>`}</div>`}).join('')}</div>`}).join('');
  return`<div class="card achc"><div class="ct">${iconHTML(['icons_ach',3,1],28)} 업적 <span class="dim small">받을 보상 ${n}개 · 운수 주사위 ${S.dice||0}개</span><button class="mini" data-act="achtog" style="margin-left:auto">접기</button></div><div class="achgrid">${rows}</div></div>`}
const _viewCodexACH=viewCodex;viewCodex=function(){return achHTML()+_viewCodexACH()};
const _actACH=act;act=function(a,d){if(a==='achtog'){CT.achOpen=!CT.achOpen;sfx('click');renderCastle();return}
  if(a==='achget'){acClaim(d.id);renderCastle();return}return _actACH(a,d)};
const _renderCastleACH=renderCastle;renderCastle=function(...a){const r=_renderCastleACH(...a);try{const b=document.querySelector('#castle .tabs button[data-tab=codex]');
  if(b){const n=acReadyN()+(typeof tipPendingN==='function'?tipPendingN():0);b.querySelector('.dot')&&b.querySelector('.dot').remove();if(n)b.insertAdjacentHTML('beforeend',' <i class="dot">!</i>')}}catch(e){}return r};
(function(){const st=document.createElement('style');st.textContent=`
  .achc .achgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px;margin-top:6px}
  .achcat{background:rgba(0,0,0,.25);border-radius:8px;padding:6px 8px}.achh{display:flex;align-items:center;gap:6px;margin-bottom:4px}
  .achr{display:grid;grid-template-columns:1fr 110px auto;align-items:center;gap:6px;padding:3px 0;border-top:1px solid rgba(255,255,255,.06);font-size:13px}
  .achr.hid{grid-template-columns:1fr;opacity:.6}.achr.done{opacity:.6}.achr .ok{color:#9fffb0;font-size:12px}
  .achr .ab{position:relative;height:16px;border-radius:8px;background:rgba(255,255,255,.1);overflow:hidden}
  .achr .ab i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#b8862e,#ffd36a)}
  .achr .ab em{position:relative;font-style:normal;font-size:10px;display:block;text-align:center;line-height:16px;text-shadow:0 1px 2px #000}`;document.head.appendChild(st)})();
setTimeout(()=>{try{if(S)acPing()}catch(e){}},3000);
