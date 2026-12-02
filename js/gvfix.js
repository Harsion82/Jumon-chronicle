"use strict";
/* =====================================================================
   인물창 정리
   · 비전(예전 천지 궁극기)이 궁극기 목록에서 빠지면서 기술 나무가 안 열리던 문제 고침 (u3 = 비전)
   · 「기술 칸」(기술 바꿔 넣기)을 기술·특성 나무 화면 맨 위로 옮겨 한곳에서 보이게
   · 포인트가 남은 인물: 「!」 대신 남은 포인트 수 (특성+스킬)
   ===================================================================== */
const _actNameGF=actName;actName=function(key,id){if(id==='u3'&&typeof BIJ!=='undefined'&&BIJ[key])return ULT[BIJ[key]].name;try{return _actNameGF(key,id)}catch(e){return ACT_BY[id]?ACT_BY[id].name:id}};
const _actIconGF=actIcon;actIcon=function(key,id,sz){if(id==='u3'&&typeof BIJ!=='undefined'&&BIJ[key])return skillIcon(BIJ[key],sz);try{return _actIconGF(key,id,sz)}catch(e){return''}};
if(typeof actDescT==='function'){const _adGF=actDescT;actDescT=function(k,A){if(A&&A.id==='u3'&&typeof BIJ!=='undefined'&&BIJ[k])return ULT_DESC[BIJ[k]]+' · 전투마다 한 번 (B 키 · 오른쪽 비전 버튼)';try{return _adGF(k,A)}catch(e){return''}}}
function ptsBadge(h){return h.replace(/(data-act="gsel" data-k="([a-z_]+)"(?:(?!<\/button>)[\s\S])*?)<i class="dot">!<\/i>/g,(m,a,k)=>{const g=S.gens[k];const n=g?g.sp+g.kp:0;
  return`${a}<i class="dot pnum" title="특성 포인트 ${g?g.sp:0} · 스킬 포인트 ${g?g.kp:0}">${n}</i>`})}
const _viewGenGF=viewGen;viewGen=function(){let h=_viewGenGF();
  const a=h.indexOf('<section class="card skcard">');let card='';
  if(a>=0){const b=h.indexOf('</section>',a);card=h.slice(a,b+10);h=h.slice(0,a)+h.slice(b+10)}
  if(CT.gview==='skill'){if(!card)card=skillsNowHTML(CT.gen);const i=h.indexOf('</section>',h.indexOf('class="card skhead"'));
    if(i>0){const t0=i+10;const t1=h.indexOf('</section>',h.indexOf('기술 · 특성 나무',t0))+10;
      if(t1>t0)h=h.slice(0,t0)+`<div class="sktwin">${card}${h.slice(t0,t1)}</div>`+h.slice(t1);else h=h.slice(0,t0)+card+h.slice(t0)}}
  else h=h.replace('⚔ 기술 · 특성 나무','⚔ 기술 칸 · 특성 나무');
  /* 주원 무기 바: 맨 위 줄 대신 정보 카드 안에 한 줄로 (다른 장수와 같은 높이 → 탭 나뉨 없이 한 화면) */
  if(CT.gview!=='skill'){const a=h.indexOf('<div class="lbbar">');const g=h.indexOf('<div class="gvinfo">');
    if(a>=0&&g>a){const b=h.indexOf('</div>',h.indexOf('</small>',a))+6;let bar=h.slice(a,b).replace(/<small class="dim">[\s\S]*?<\/small>/,'').replace('<div class="lbbar">','<div class="lbbar lbin" title="전투 중 ⇄ 버튼(V)으로 바꿔요 · 레벨·갑옷·장신구는 같이, 무기·트리·기술은 따로">');
      h=h.slice(0,a)+h.slice(b);const g2=h.indexOf('<div class="gvinfo">')+20;h=h.slice(0,g2)+bar+h.slice(g2)}}
  return ptsBadge(h)};
const _renderCastleGF=renderCastle;renderCastle=function(...a){const r=_renderCastleGF(...a);try{const b=document.querySelector('#castle .tabs [data-tab="gen"] .dot');
  if(b){const n=PARTY.reduce((s,k)=>s+S.gens[k].sp+S.gens[k].kp,0);b.textContent=n;b.classList.add('pnum')}
  }catch(e){}return r};
(function(){const st=document.createElement('style');st.textContent=`
.sktwin>section{min-width:0}
@media (min-width:1100px){
  .sktwin{display:flex;gap:8px;align-items:flex-start}
  .sktwin>.skcard{flex:0 0 240px;position:sticky;top:0;max-height:calc(100vh - 150px);overflow:auto}
  .sktwin>section:last-child{flex:1}
  .sktwin .skcard .ct .dim{display:block;margin-top:2px}
  .sktwin .skslots{flex-direction:column;flex-wrap:nowrap}
  .sktwin .skslot{width:auto;display:grid;grid-template-columns:40px 38px 1fr;grid-template-rows:auto auto;align-items:center;column-gap:6px;padding:5px 24px 5px 8px;text-align:left}
  .sktwin .skslot .kk{position:static;grid-row:1/3;grid-column:1}.sktwin .skslot>:nth-child(2){grid-row:1/3;grid-column:2}
  .sktwin .skslot b{grid-column:3;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px}.sktwin .skslot small{grid-column:3}
  .sktwin .skslot em{top:50%;transform:translateY(-50%)}
  .sktwin .sklist{display:flex;flex-direction:column;gap:4px}.sktwin .sklist .sknow{width:auto!important}
}
.lbbar.lbin{margin:0 0 4px;padding:3px 6px;gap:4px}.lbbar.lbin .mini{padding:2px 7px!important;font-size:12px!important}.lbbar.lbin .lbt{font-size:12px}.lbbar.lbin .lbs{font-size:12px}
.dot.pnum{width:auto!important;min-width:18px;padding:0 5px!important;border-radius:9px!important;font-style:normal;font-size:11px!important;font-weight:bold;line-height:18px!important;text-align:center}`;document.head.appendChild(st)})();
/* 인물 정보 화면: PC·태블릿에서는 작은 탭(정보·장비·능력치)으로 나누지 않고 모든 장수를 한 화면에 (넘치면 스크롤) — 폰 가로(높이 500 미만)만 나눔 */
const _stGroupsGF=stGroups;stGroups=function(tab,B){if(tab==='gen'&&innerHeight>=500)return null;return _stGroupsGF(tab,B)};
/* 전투 화면: 목표 칸 맨 위에 「몇 장 몇 막 · 몇 번째 전투 이름」 (보조 전투·이벤트 전장도) */
function stageLabel(id){const d=BATTLES[id];if(!d)return'';if(d.event)return`🎪 이벤트 전장 · ${d.name}`;
  for(const C of CHAPTERS){const j=C.jang||1;const i=C.story.indexOf(id);if(i>=0)return`${j}장 ${C.no}막 · ${i+1}/${C.story.length} ${d.name}`;
    if((C.side||[]).includes(id))return`${j}장 ${C.no}막 · 보조 · ${d.name}`}return d.name||''}
const _updateHudSL=updateHud;updateHud=function(...a){const r=_updateHudSL(...a);try{const o=$('objtxt');if(o&&W&&!o.querySelector('.stg')){
  const T=typeof TIER!=='undefined'&&W.tier?TIER[W.tier]:null;
  o.insertAdjacentHTML('afterbegin',`<span class="stg">${esc(stageLabel(W.bid))}${T?` <em style="color:${T.c}">${T.ic} ${T.n}</em>`:''}</span><br>`)}}catch(e){}return r};
(function(){const st=document.createElement('style');st.textContent=`#objtxt .stg{display:inline-block;font-weight:bold;color:#ffd27a;font-size:13px;margin-bottom:2px}#objtxt .stg em{font-style:normal;font-size:12px;margin-left:4px}`;document.head.appendChild(st)})();
/* 장비 정렬: 누른 순서를 기억해서, 새로 누른 기준이 1순위 · 그 전에 누른 기준이 2순위·3순위
   예) 등급 → 종류 를 누르면 「종류별로 묶고, 그 안에서 등급 순」 */
function gearHist(){S.flags=S.flags||{};S.flags.sort=S.flags.sort||{};const H=S.flags.sort.gearHist||(S.flags.sort.gearHist=[S.flags.sort.gear||'grade']);return H}
const _setSortPrefGF=setSortPref;setSortPref=function(k,v){if(k==='gear'){const H=gearHist();const i=H.indexOf(v);if(i>=0)H.splice(i,1);H.unshift(v);H.length=Math.min(H.length,4)}return _setSortPrefGF(k,v)};
const GEAR_KEY={grade:(A,B)=>(B.it.grade||0)-(A.it.grade||0),ilvl:(A,B)=>(B.it.ilvl||0)-(A.it.ilvl||0),
  type:(A,B)=>A.ty-B.ty,eq:(A,B)=>(B.eq?1:0)-(A.eq?1:0)};
const _gearCmpGF=gearCmp;gearCmp=function(mode){const H=gearHist();const keys=[mode,...H.filter(k=>k!==mode&&GEAR_KEY[k]),'grade','ilvl','type'].filter((k,i,a)=>GEAR_KEY[k]&&a.indexOf(k)===i);
  const TL={weapon:Object.keys(WTYPES),armor:Object.keys(ATYPES),acc:Object.keys(ACC_KINDS)};const ty=x=>{const it=ITEMS[x.id]||{};return(SLOT_ORDER[it.slot]??3)*100+Math.max(0,(TL[it.slot]||[]).indexOf(it.type))};
  const M=new Map();const W_=x=>{let v=M.get(x);if(!v){v={it:ITEMS[x.id]||{},ty:ty(x),eq:!!equippedBy(x.uid)};M.set(x,v)}return v};
  return(a,b)=>{const A=W_(a),B=W_(b);for(const k of keys){const d=GEAR_KEY[k](A,B);if(d)return d}return 0}};
/* 정렬 줄에 2순위 표시 */
const _sortBarGF=sortBar;sortBar=function(kind,cur,act,label){const h=_sortBarGF(kind,cur,act,label);if(kind!=='gear')return h;const H=gearHist();const second=H.find(k=>k!==cur);
  const nm=(SORTS.gear.find(x=>x[0]===second)||[])[1];return nm?h.replace(/<\/div>$/,`<span class="dim small" style="margin-left:6px">그 안에서: ${nm} 순</span></div>`):h};
/* 활 주원 초상화 */
/* 주원 초상화: 나이(청년·장년·왕) × 무기(언월도·활) 6장 — 나이가 바뀌면 작은·큰 초상화가 함께 바뀜 */
(function(){for(const a of ['leon','leon_prime','leon_king'])for(const pre of ['p_','pl_']){const f=pre+a+'_bow',k=(pre==='pl_'&&a==='leon')?'pl_leon_young_bow':f;const src=`assets/${f}.jpg?v=2`;
    const im=new Image();im.onload=()=>{IMG[k]=im;ASSET_LIST[k]=src;try{applyLeonAge(typeof scene!=='undefined'&&scene==='battle'&&W?W.bid:null)}catch(e){}};im.src=src}})();
const _applyLeonAgeGV=applyLeonAge;applyLeonAge=function(id){_applyLeonAgeGV(id);try{const A=LEON_AGE[leonAge(id)]||LEON_AGE.young,a=A.p.slice(2);
    if(GEN.leon&&ASSET_LIST[A.p])GEN.leon.pt=A.p;
    if(GEN.leon_bow){const pb='p_'+a+'_bow';GEN.leon_bow.pt=IMG[pb]?pb:(IMG.p_leon_bow?'p_leon_bow':A.p);if(typeof SPEAK!=='undefined'&&SPEAK.leon_bow&&SPEAK.leon_bow!==SPEAK.leon)SPEAK.leon_bow[1]=GEN.leon_bow.pt}
    if(ASSET_LIST.pl_leon_young===undefined&&ASSET_LIST.pl_leon)ASSET_LIST.pl_leon_young=ASSET_LIST.pl_leon;
    const pl=a==='leon'?ASSET_LIST.pl_leon_young:ASSET_LIST['pl_'+a];if(pl)ASSET_LIST.pl_leon=pl;
    const plb=ASSET_LIST[a==='leon'?'pl_leon_young_bow':'pl_'+a+'_bow']||ASSET_LIST.pl_leon_young_bow;if(plb)ASSET_LIST.pl_leon_bow=plb}catch(e){console.error(e)}};
/* 새 아이콘 (icons_bs 4×1): 사냥 까마귀 · 늑대 동무 · 늑대 무리의 사냥 · 갈래 화살 */
let BS_OK=false;(function(){const im=new Image();im.onload=()=>{BS_OK=true};im.src='assets/icons_bs.png?v=1'})();
const BS_ICON={hy_crows:[0,'hold'],hy_wolf:[1,'auto'],wolfpack:[2,'wolfpack'],multishot:[3,'auto']};
const _skillIconBS=skillIcon;skillIcon=function(k,sz=32){const b=BS_ICON[k];if(!b)return _skillIconBS(k,sz);
  if(BS_OK)return`<i class="ico" style="width:${sz}px;height:${sz}px;image-rendering:auto;border-radius:4px;background-image:url(assets/icons_bs.png?v=1);background-position:-${b[0]*sz}px 0;background-size:${4*sz}px auto"></i>`;
  return _skillIconBS(b[1],sz)};
try{if(NSK.hayun&&NSK.hayun[1]&&NSK.hayun[1].k==='crows')NSK.hayun[1].ico='hy_crows'}catch(e){}
const _nodeIconBS=nodeIcon;nodeIcon=function(k,n,sz){return n&&n.multi?skillIcon('multishot',sz):_nodeIconBS(k,n,sz)};
/* 프롤로그(오프닝): 화면을 3초 동안 누르고 있으면 건너뜀 — 누르는 동안 가운데에 차오르는 고리 */
(function(){let t=null,ring=null;
  const stop=()=>{clearTimeout(t);t=null;if(ring){ring.remove();ring=null}};
  document.addEventListener('pointerdown',e=>{if(typeof OP==='undefined'||!OP.on)return;const o=document.getElementById('opening');if(!o||o.classList.contains('hidden')||!o.contains(e.target)||e.target.closest('.opskip'))return;
    stop();ring=document.createElement('div');ring.className='opHold';ring.innerHTML='<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="27"/><circle class="p" cx="32" cy="32" r="27"/></svg><span>건너뛰기</span>';document.body.appendChild(ring);
    t=setTimeout(()=>{stop();try{if(typeof AU!=='undefined'&&AU.ctx&&AU.ctx.state==='suspended')AU.ctx.resume()}catch(_){}opEnd()},3000)},true);
  ['pointerup','pointercancel','pointerleave'].forEach(n=>document.addEventListener(n,stop,true));
  const st=document.createElement('style');st.textContent=`
.opHold{position:fixed;left:50%;bottom:12%;transform:translateX(-50%);z-index:300;pointer-events:none;display:flex;flex-direction:column;align-items:center;gap:4px;color:#fff;font-size:13px;text-shadow:0 1px 3px #000;opacity:0;animation:opHoldIn .2s .35s forwards}
.opHold svg{width:56px;height:56px;transform:rotate(-90deg)}.opHold circle{fill:rgba(0,0,0,.35);stroke:rgba(255,255,255,.25);stroke-width:5}
.opHold circle.p{fill:none;stroke:#ffd27a;stroke-linecap:round;stroke-dasharray:170;stroke-dashoffset:170;animation:opHoldFill 3s linear forwards}
@keyframes opHoldFill{to{stroke-dashoffset:0}}@keyframes opHoldIn{to{opacity:1}}`;document.head.appendChild(st)})();
/* 활 「갈래 화살」(패시브, 3단계): 기본 공격 때 단계마다 주변 적 1명에게 화살을 한 발 더 (피해 60%)
   · 주원(활) 「신궁」 가지 · 하윤 「명궁」 가지의 셋째 줄 마디 */
MOD_NAME.multiShot='갈래 화살 +';
(function(){const put=(k,id)=>{const T=TREES[k];if(!T)return;for(const br of T){const n=br.nodes.find(x=>x.id===id);if(n){n.name='갈래 화살';n.mods={};n.max=3;n.multi=true;
      n.desc='기본 공격 때 주변의 다른 적에게 화살을 한 발 더 쏨 — 단계마다 +1명 (최대 3명, 추가 화살 피해 60%)'}}};
  put('leon_bow','lb1y');put('hayun','h1y')})();
const MS_NODE={leon_bow:'lb1y',hayun:'h1y'};
const _tryAttackMS=tryAttack;tryAttack=function(u,t){const r=_tryAttackMS(u,t);
  try{if(r!==false&&u.isGen&&u.team===0&&u.kind==='ranged'&&MS_NODE[u.gen]&&t){const n=rankOf(u.gen,MS_NODE[u.gen]);if(n>0){const R=rngOf(u)+u.r+30;
    const L=W.units.filter(e=>!e.dead&&e!==t&&e.team!==u.team&&dist(u,e)<=R).sort((a,b)=>dist(t,a)-dist(t,b)).slice(0,n);const a=atkOf(u)*.6;
    L.forEach((e,i)=>W.delayed.push({t:.05*(i+1),f:()=>{if(u.dead||e.dead)return;W.projs.push({x:u.x,y:u.y-24,t:e,tx:e.x,ty:e.y-18,src:u,kind:u.proj||'arrow',spd:420,dmg:a})}}))}}}catch(e){console.error(e)}
  return r};
/* 대화창 전신 그림: 나이 든 주원(청년·왕)·승급한 세라/연화도 전신 그림으로 (예전엔 이름이 달라 초상 칸만 뜸) */
['leon_prime','leon_king'].forEach(k=>ST_KEYS.add(k));
const ST_ALIAS={sera_2:'sera',yeonhwa_2:'yeonhwa',leon_bow:'leon',leon_prime_bow:'leon_prime',leon_king_bow:'leon_king'};
const _stageShowGV=stageShow;stageShow=function(key){return _stageShowGV(key&&ST_ALIAS[key]||key)};
