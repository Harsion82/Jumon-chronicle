"use strict";
/* =====================================================================
   보조 전투 활용 — ① 오늘의 의뢰 ② 별 3개 도전 ③ 막 특산 유니크 조각
   ① 매일(기기 날짜) 열린 보조 전투 중 3개에 의뢰가 붙음 → 깨면 운수 주사위 2개 + 금화 2배 (하루 한 번씩)
   ② 보조 전투마다 별 3개: ★ 승리 · ★ 장수가 한 명도 안 쓰러짐 · ★ 150초 안에 승리
      한 막의 보조 전투 별을 모두 모으면 운수 주사위 5개 (막마다 한 번)
   ③ 보조 전투를 이기면 그 막 특산 조각(처음 깰 때 확정, 그 뒤 30%, 의뢰면 +1) → 10개로 그 막 유니크 하나를 골라 만듦
   · 지도: 보조 전투 칸에 별·📜 표시, 「📜 의뢰·별」 단추로 한눈에
   ===================================================================== */
const SQ_PAR=150,SQ_PIECE=10;
const sqCh=ci=>{const c=CHAPTERS[ci];return c?`${chJang(c)}장 ${c.no}막`:''};
const SQ=()=>{S.sq=S.sq||{stars:{},starAct:{},pieces:{},bounty:null};const Q=S.sq;Q.stars=Q.stars||{};Q.starAct=Q.starAct||{};Q.pieces=Q.pieces||{};return Q};
const sqToday=()=>{const d=new Date();return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
function sqRand(seed){let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return((h>>>0)%100000)/100000}}
function sqOpenSides(){const out=[];CHAPTERS.forEach((c,i)=>(c.side||[]).forEach(id=>{try{if(BATTLES[id]&&sideOpen(id))out.push([id,i])}catch(e){}}));return out}
function sqBounty(){const Q=SQ();const day=sqToday();if(Q.bounty&&Q.bounty.day===day)return Q.bounty;
  const open=sqOpenSides();if(!open.length)return{day,ids:[],done:{}};
  const maxCh=Math.max(...open.map(x=>x[1]));let cand=open.filter(x=>x[1]>=maxCh-3).map(x=>x[0]);if(cand.length<3)cand=open.map(x=>x[0]);
  const R=sqRand(day+(S.dynN||0)%7);const ids=[];while(ids.length<Math.min(3,cand.length)){const id=cand[Math.floor(R()*cand.length)];if(!ids.includes(id))ids.push(id)}
  Q.bounty={day,ids,done:{}};saveGame();return Q.bounty}
const sqStars=id=>SQ().stars[id]||0;const starN=m=>(m&1)+(m>>1&1)+(m>>2&1);
const starTxt=m=>[1,2,4].map(b=>m&b?'★':'☆').join('');
function sqActStars(ci){const L=CHAPTERS[ci].side||[];let got=0;L.forEach(id=>got+=starN(sqStars(id)));return[got,L.length*3]}
/* 막 특산 유니크 후보: 그 막 이름표(b3·c1 …)가 붙은 유니크(등급 4), 없으면 유니크 목록에서 막마다 정해진 셋 */
function sqActKey(ci){const c=CHAPTERS[ci];const j=chJang(c);return j>1?('bcdef'[j-2]+c.no):null}
function sqUniqOf(ci){const k=sqActKey(ci);let L=[];if(k){const re=new RegExp(`^[xr]_${k}_`);L=Object.keys(ITEMS).filter(id=>re.test(id)&&ITEMS[id].fixed&&ITEMS[id].grade===4)}
  if(!L.length){const P=Object.keys(UNIQUE).filter(id=>ITEMS[id]&&ITEMS[id].grade===4).sort();for(let n=0;n<3&&P.length;n++)L.push(P[(ci*3+n)%P.length])}return L}
/* 이전 저장: 깬 보조 전투는 ★1 */
function sqRetro(){const Q=SQ();if(Q.retro)return;Q.retro=1;CHAPTERS.forEach(c=>(c.side||[]).forEach(id=>{if((S.clears||{})[id])Q.stars[id]=(Q.stars[id]||0)|1}));saveGame()}
/* 전투 결과 */
const _battleRewardsSQ=battleRewards;battleRewards=function(win){const id=W&&W.bid,d=W&&W.def;const first=id&&!isCleared(id);const rep=_battleRewardsSQ(win);
  try{if(win&&d&&d.side&&!W.ev&&!d.event){const Q=SQ();const ci=chOf(id);const lines=[];
    let m=1;if(!Object.keys(W.fallen||{}).length)m|=2;if(W.time<=SQ_PAR)m|=4;const old=Q.stars[id]||0;Q.stars[id]=old|m;
    if((old|m)!==old)lines.push(`⭐ 별 ${starTxt(old|m)} (새 별 ${starN((old|m))-starN(old)}개)`);
    if(ci>=0&&!Q.starAct[ci]){const [g,t]=sqActStars(ci);if(t&&g>=t){Q.starAct[ci]=1;S.dice=(S.dice||0)+5;lines.push(`🌟 ${sqCh(ci)} 보조 전투 별 모두 모음 — 🎲 운수 주사위 +5`)}}
    const B=sqBounty();let piece=first||Math.random()<.3?1:0;
    if(B.ids.includes(id)&&!B.done[id]){B.done[id]=1;S.dice=(S.dice||0)+2;const g=rep.gold||0;S.gold+=g;rep.gold=g*2;piece++;lines.push(`📜 의뢰 완료 — 🎲 +2 · 금화 2배(+${g})`)}
    if(ci>=0&&piece){Q.pieces[ci]=(Q.pieces[ci]||0)+piece;lines.push(`🧩 ${sqCh(ci)} 특산 조각 +${piece} (${Q.pieces[ci]}/${SQ_PIECE})`)}
    if(rep&&rep.drops)rep.drops.push(...lines);saveGame()}}catch(e){console.error(e)}
  return rep};
/* 지도 표시 */
const _showMapSQ=showMap;showMap=function(...a){const r=_showMapSQ(...a);try{sqRetro();const ui=$('mapui');if(!ui||!S.flags.troops)return r;const B=sqBounty();const ci=curChapter();const ch=CHAPTERS[ci];
  ui.querySelectorAll('.node.side').forEach(nd=>{const id=(ch.side||[]).find(s=>BATTLES[s]&&nd.textContent.includes(BATTLES[s].name));if(!id)return;const sm=nd.querySelector('small');
    const tag=`${B.ids.includes(id)?(B.done[id]?' · 📜✔':' · 📜 의뢰'):''} · ${starTxt(sqStars(id))}`;if(sm)sm.insertAdjacentHTML('beforeend',`<span class="sqt">${tag}</span>`)});
  if(!ui.querySelector('#sqBtn')&&sqOpenSides().length){const b=document.createElement('button');b.id='sqBtn';b.className='mapact sqbtn';const left=B.ids.filter(i=>!B.done[i]).length;
    b.textContent=`📜 의뢰·별${left?` (${left})`:''}`;b.onclick=e=>{e.stopPropagation();sfx('click');openSQ()};ui.appendChild(b)}}catch(e){console.error(e)}return r};
/* 창 */
function openSQ(){const box=$('modalBox');const B=sqBounty();const Q=SQ();const ci=curChapter();const ch=CHAPTERS[ci];
  const bl=B.ids.map(id=>{const d=BATTLES[id];const c=CHAPTERS[chOf(id)];return`<div class="sqr"><span><b>${esc(d.name)}</b> <small class="dim">${sqCh(chOf(id))} · 적 Lv${battleLevel(d)}</small></span>
    ${B.done[id]?'<span class="ok">✔ 완료</span>':`<button class="mini go" data-sqgo="${id}">가기</button>`}</div>`}).join('')||'<div class="dim">열린 보조 전투가 없어요</div>';
  const [g,t]=sqActStars(ci);
  const sl=(ch.side||[]).map(id=>{const d=BATTLES[id];let op=false;try{op=sideOpen(id)}catch(e){}const m=sqStars(id);
    return`<div class="sqr ${op?'':'lock'}"><span><b>${esc(d.name)}</b> <span class="sqs">${starTxt(m)}</span></span><small class="dim">${m&1?'✔':'·'} 승리 · ${m&2?'✔':'·'} 장수 안 쓰러짐 · ${m&4?'✔':'·'} ${SQ_PAR}초 안에</small>
      ${op?`<button class="mini" data-sqgo="${id}">가기</button>`:'<span class="dim small">🔒</span>'}</div>`}).join('');
  const n=Q.pieces[ci]||0;const U=sqUniqOf(ci);
  const ul=U.map(id=>{const it=ITEMS[id];return`<button class="squ" data-sqmk="${id}" ${n<SQ_PIECE?'disabled':''}>${iconHTML(id,32)}<span style="color:${GRADE_COLOR[it.grade]}">${esc(it.name)}</span><small>${esc(modText(it.fixed||{}))}</small></button>`}).join('');
  box.innerHTML=`<div class="picker sqm"><h3>📜 보조 전투 — 의뢰 · 별 · 특산 조각</h3>
    <div class="card"><div class="ct">📜 오늘의 의뢰 <span class="dim small">깨면 🎲2 · 금화 2배 · 조각 +1 — 날이 바뀌면 새 의뢰</span></div>${bl}</div>
    <div class="card"><div class="ct">⭐ ${sqCh(ci)} 별 도전 <span class="dim small">${g}/${t} — 모두 모으면 🎲5 ${Q.starAct[ci]?'(받음)':''}</span></div>${sl||'<div class="dim">이 막에는 보조 전투가 없어요</div>'}</div>
    <div class="card"><div class="ct">🧩 ${sqCh(ci)} 특산 조각 <b>${n}/${SQ_PIECE}</b> <span class="dim small">보조 전투를 이기면 얻어요(처음은 확정, 그 뒤 30%) — 10개로 하나를 골라 만들어요</span></div><div class="squl">${ul}</div></div>
    <div class="btnrow"><button id="sqX">닫기</button></div></div>`;
  show('modal');$('sqX').onclick=()=>hide('modal');
  box.querySelectorAll('[data-sqgo]').forEach(b=>b.onclick=()=>{sfx('click');hide('modal');const id=b.dataset.sqgo;const c=chOf(id);if(c>=0&&c!==curChapter()){viewCh=c;showMap()}startStage(id)});
  box.querySelectorAll('[data-sqmk]').forEach(b=>b.onclick=()=>{if((Q.pieces[ci]||0)<SQ_PIECE)return;Q.pieces[ci]-=SQ_PIECE;const nid=registerItem(makeSpecial(b.dataset.sqmk,partyIlvl()));grantItem(nid);saveGame();
    sfx('rev_unique');toast(`🧩 ${ITEMS[nid].name}을(를) 만들었어요!`);openSQ()})}
(function(){const st=document.createElement('style');st.textContent=`
  .sqm{max-width:760px}.sqm .card{margin:6px 0}.sqm .sqr{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;padding:5px 0;border-top:1px solid rgba(255,255,255,.07)}
  .sqm .sqr>span:first-child{flex:1;min-width:180px}.sqm .sqr.lock{opacity:.5}.sqm .sqs{color:#ffd36a;letter-spacing:1px}.sqm .ok{color:#9fffb0}
  .sqm .squl{display:flex;flex-wrap:wrap;gap:6px}.sqm .squ{display:flex;align-items:center;gap:6px;max-width:340px;text-align:left;padding:6px 8px;border-radius:8px}
  .sqm .squ small{display:block;font-size:10px;opacity:.8}.sqm .squ:disabled{opacity:.55}
  .node .sqt{color:#ffd36a}#sqBtn{position:absolute;left:12px;top:150px;z-index:5;padding:6px 12px!important;font-size:14px!important;background:linear-gradient(90deg,#7a5a1a,#4a3410)!important;border-color:#ffd27a!important}
  @media (max-height:500px){#sqBtn{top:146px;font-size:12px!important;padding:4px 10px!important}}`;document.head.appendChild(st)})();
