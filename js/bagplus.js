"use strict";
/* =====================================================================
   가방 정리
   ① 가방이 가득 찬 채로 장비가 더 들어오면 자동으로 팔지 않고 잠시 넘치게 둠(최대 +100칸, 그 위로만 예전처럼 자동 판매)
      → 승리창에 「가방이 가득 참」 줄 + [🎒 가방 정리] 버튼, 마을에서도 알림 → 가방이 「골라서 분해」 상태로 열림
   ② 등급 이하 일괄 분해: [노멀/희귀/레어] 이하 고르기 → 개수·정련석 미리 보고 [분해]
   ③ 골라서 분해: 아이콘을 눌러 여러 개 고르고 한꺼번에 분해 (옛 장비는 팔기)
   · 장착 중·전용 장비(해돋이 세트·영입 장수 무기)·유니크/전설 중 고르지 않은 것은 건드리지 않음
   ===================================================================== */
const BAG_OVER=100;
const BS={on:false,pick:new Set(),g:1,ask:false};
function bagOver(){return Math.max(0,bagUsed()-bagCap())}
function bsExcl(i){const it=ITEMS[i.id];if(!it||equippedBy(i.uid))return true;if(typeof exclOwners==='function'&&exclOwners(i.id))return true;
  if(typeof SET_PIECES!=='undefined'&&SET_PIECES[i.id])return true;return false}
function bsCanDo(i){if(bsExcl(i))return false;const it=ITEMS[i.id];return !!(it.v3||!it.special)}
function bsGain(list){let ore=0,gold=0,nd=0,ns=0;for(const i of list){const it=ITEMS[i.id];if(!it)continue;if(it.v3){ore+=disOre(it);nd++}else{gold+=Math.floor((it.price||0)*SELL_RATE);ns++}}return{ore,gold,nd,ns}}
function bsRun(list){const G=bsGain(list);for(const i of list){const it=ITEMS[i.id];if(!it)continue;if(it.v3)removeItem(i.uid);else{S.inv=S.inv.filter(v=>v.uid!==i.uid)}}
  S.ore=(S.ore||0)+G.ore;S.gold+=G.gold;fsfx('dis','axechop');saveGame();
  toast(`${G.nd?`${G.nd}개 분해 — 🔹정련석 +${G.ore}`:''}${G.nd&&G.ns?' · ':''}${G.ns?`${G.ns}개 판매 — 💰+${G.gold.toLocaleString()}`:''}${bagOver()?` · 아직 ${bagOver()}칸 넘침`:''}`);return G}
function bsBulkList(g){return S.inv.filter(i=>{const it=ITEMS[i.id];return it&&it.grade<=g&&it.grade<=3&&bsCanDo(i)})}

/* ① 넘쳐도 바로 팔지 않음 */
bagEnforce=function(quiet){if(!S||!S.inv)return 0;const over=bagUsed()-bagCap()-BAG_OVER;if(over<=0)return 0;
  const cand=S.inv.map((i,ix)=>({i,ix,it:ITEMS[i.id]})).filter(x=>x.it&&!equippedBy(x.i.uid)&&!x.it.special&&!x.it.setItem&&x.it.grade<=3)
    .sort((a,b)=>a.it.grade-b.it.grade||b.ix-a.ix).slice(0,over);
  let g=0;cand.forEach(x=>{g+=Math.floor((x.it.price||0)*SELL_RATE);S.inv=S.inv.filter(v=>v.uid!==x.i.uid);if(S.dyn&&S.dyn[x.i.id]&&!S.inv.some(v=>v.id===x.i.id))delete S.dyn[x.i.id]});
  if(cand.length){S.gold+=g;saveGame();if(!quiet)toast(`🎒 가방이 너무 많이 넘쳐 낮은 등급 장비 ${cand.length}개를 팔았어요 (+${g.toLocaleString()})`)}return cand.length};
const _battleRewardsBP=battleRewards;battleRewards=function(win){const rep=_battleRewardsBP(win);
  try{const o=bagOver();if(o&&rep&&rep.drops)rep.drops.push(`🎒 가방이 가득 참 — ${o}칸 넘침 · 아래 [🎒 가방 정리]에서 분해할 장비 고르기`)}catch(e){}return rep};
const _showResultBP=showResult;showResult=function(rep,firstClear){const r=_showResultBP(rep,firstClear);
  try{if(bagOver()&&$('mCastle')&&!$('mBag')){const bid=W.bid;const b=document.createElement('button');b.id='mBag';b.className='warn';b.textContent=`🎒 가방 정리 (${bagOver()}칸 넘침)`;
    $('mCastle').before(b);b.onclick=()=>{CT.fresh=false;hide('modal');hide('hud');afterStory(bid,firstClear,()=>{showMap();BS.on=true;BS.pick.clear();openCastle('bag')})}}}catch(e){console.error(e)}
  return r};
let BS_NOTE=0;
const _renderCastleBP=renderCastle;renderCastle=function(...a){const r=_renderCastleBP(...a);
  try{const o=bagOver();if(o&&scene!=='battle'&&Date.now()-BS_NOTE>20000){BS_NOTE=Date.now();setTimeout(()=>toast(`🎒 가방이 가득 찼어요 (${bagUsed()}/${bagCap()}칸) — 곳간에서 분해할 장비를 골라 주세요`),400)}}catch(e){}
  return r};
/* 넘친 상태로 곳간에 들어가면 바로 「골라서 분해」 */
const _openCastleBP=openCastle;openCastle=function(tab){if(tab==='bag'&&bagOver()){BS.on=true}return _openCastleBP(tab)};

/* ②③ 가방 머리 */
const _viewBagBP=viewBag;viewBag=function(){let h=_viewBagBP();
  h=h.replace(/<button class="mini" data-g3bulk="\d">[^<]*<\/button>\s*/g,'').replace('가득 차면 낮은 등급부터 자동 판매','가득 차면 분해할 장비를 고르게 알려 줌');
  const o=bagOver();const L=bsBulkList(BS.g);const G=bsGain(L);
  const bulk=BS.ask?`<span class="bsask">${['','노멀','희귀','레어'][BS.g]} 이하 <b>${L.length}개</b> 정리 — 🔹+${G.ore}${G.gold?` · 💰+${G.gold.toLocaleString()}`:''}
      <button class="mini go" data-bs="bulkgo" ${L.length?'':'disabled'}>분해</button><button class="mini" data-bs="bulkno">취소</button></span>`
    :`<span class="bsbulk"><select id="bsG">${[1,2,3].map(g=>`<option value="${g}" ${BS.g===g?'selected':''}>${['','노멀','희귀','레어'][g]} 이하</option>`).join('')}</select><button class="mini" data-bs="bulk">일괄 분해</button></span>`;
  const sel=BS.on?(()=>{const P=[...BS.pick].map(u=>S.inv.find(i=>i.uid===u)).filter(Boolean);const g=bsGain(P);
      return`<div class="bsbar"><b>☑ 골라서 분해</b> <span>${P.length}개 고름${P.length?` · 🔹+${g.ore}${g.gold?` · 💰+${g.gold.toLocaleString()}`:''}`:''}</span>
        <button class="mini go" data-bs="pickgo" ${P.length?'':'disabled'}>분해</button><button class="mini" data-bs="pickclr">모두 해제</button><button class="mini" data-bs="pickoff">끝내기</button>
        <span class="dim small">아이콘을 누르면 고르기 · 장착 중·전용 장비는 고를 수 없음</span></div>`})()
    :`<button class="mini" data-bs="pickon">☑ 골라서 분해</button>`;
  const warn=o?`<div class="bsfull">🎒 가방이 가득 참 — <b>${o}칸</b> 넘침. 분해하거나 장터에서 가방을 넓혀 주세요</div>`:'';
  h=h.replace(/(<span class="g3ore">[^<]*<\/span>)/,`$1 ${bulk} ${BS.on?'':sel}`);
  if(BS.on||o){const k='<div class="gearGrid">';const i=h.indexOf(k);if(i>=0)h=h.slice(0,i)+warn+(BS.on?sel:'')+h.slice(i)}
  if(BS.on)h=h.replace(/<button class="gcell" data-uid="(\d+)"/g,(m,u)=>{const it=S.inv.find(x=>x.uid===+u);const cls=!it||!bsCanDo(it)?' bsno':BS.pick.has(+u)?' bspk':'';return`<button class="gcell${cls}" data-uid="${u}"`});
  return h};
document.addEventListener('click',e=>{const b=e.target.closest('[data-bs]');
  if(b){e.stopPropagation();const k=b.dataset.bs;sfx('click');
    if(k==='bulk'){BS.ask=true}else if(k==='bulkno'){BS.ask=false}
    else if(k==='bulkgo'){const L=bsBulkList(BS.g);BS.ask=false;if(L.length){bsRun(L);L.forEach(i=>BS.pick.delete(i.uid))}}
    else if(k==='pickon'){BS.on=true;BS.pick.clear()}else if(k==='pickoff'){BS.on=false;BS.pick.clear()}else if(k==='pickclr'){BS.pick.clear()}
    else if(k==='pickgo'){const P=[...BS.pick].map(u=>S.inv.find(i=>i.uid===u)).filter(i=>i&&bsCanDo(i));BS.pick.clear();if(P.length)bsRun(P);if(!bagOver())BS.on=false}
    keepScroll(renderCastle);return}
  if(!BS.on||CT.tab!=='bag')return;const c=e.target.closest('.gcell');if(!c||!$('cBody').contains(c))return;
  e.stopPropagation();e.preventDefault();const uid=+c.dataset.uid;const it=S.inv.find(i=>i.uid===uid);if(!it||!bsCanDo(it)){toast('장착 중이거나 전용 장비라 고를 수 없어요');return}
  if(BS.pick.has(uid))BS.pick.delete(uid);else BS.pick.add(uid);sfx('click');c.classList.toggle('bspk',BS.pick.has(uid));
  const P=[...BS.pick].map(u=>S.inv.find(i=>i.uid===u)).filter(Boolean);const g=bsGain(P);const bar=document.querySelector('.bsbar span');
  if(bar)bar.textContent=`${P.length}개 고름${P.length?` · 🔹+${g.ore}${g.gold?` · 💰+${g.gold.toLocaleString()}`:''}`:''}`;const go=document.querySelector('[data-bs="pickgo"]');if(go)go.disabled=!P.length},true);
document.addEventListener('change',e=>{if(e.target.id==='bsG'){BS.g=+e.target.value;BS.ask=false}});
(function(){const st=document.createElement('style');st.textContent=`
.bsbulk,.bsask{display:inline-flex;align-items:center;gap:4px;margin-left:6px;font-size:12px;font-weight:normal}
.bsbulk select{font-size:12px;padding:2px 4px;background:#1c1410;color:#ffe9b0;border:1px solid #c99a4a;border-radius:6px}
.bsask{background:rgba(120,40,20,.45);padding:2px 6px;border-radius:8px;border:1px solid #e0915a}
.bsbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0;padding:6px 10px;border-radius:10px;background:rgba(40,60,30,.55);border:1px solid #9fd07a;font-size:13px}
.bsfull{margin:6px 0;padding:6px 10px;border-radius:10px;background:rgba(140,30,20,.55);border:1px solid #ff8a7a;color:#ffe0d8;font-size:13px}
.gcell.bspk{outline:3px solid #9fff7a;outline-offset:-3px;position:relative}
.gcell.bspk::after{content:'✔';position:absolute;right:2px;top:0;font-size:14px;color:#9fff7a;text-shadow:0 0 3px #000}
.gcell.bsno{opacity:.35}
#mBag.warn{background:linear-gradient(#a0461e,#6a2a10);color:#ffe9d0;border:1px solid #ffb07a}`;document.head.appendChild(st)})();
