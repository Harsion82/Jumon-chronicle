"use strict";
/* =====================================================================
   특성 나무 설계 — 칸 분류 · 처음부터 다시 설계 · 설계도 저장 · 지난번 성향 기억
   · 칸마다 성향(공격·밸런스·부대보조·방어·유틸리티)을 정해 색 점으로 표시, 성향별로 골라 보기
   · 「처음부터」: 찍은 칸·패시브·기술 승급을 모두 돌려받고 그 성향으로 다시 찍기(미리보기 → 확정)
   · 설계도 1~3: 지금 트리를 저장했다가 언제든 다시 불러오기(미리보기 → 확정)
   · 자동 찍기 버튼으로 찍은 기록(성향별 포인트)을 장수마다 남겨 「지난번」으로 보여 줌
   ===================================================================== */
const TB_CAT={atk:['공격','#ff8a6a'],bal:['밸런스','#e6d27a'],sq:['부대','#7ad08a'],def:['방어','#7ab4ff'],util:['유틸','#c79aff']};
const TB_KEY={};[['atk','atkPct crit critDmg aspd armorPen execute skillDmg skill2Dmg splashPct burn'],['def','hpPct dmgRed eva def counter lowHpRed regen lifesteal killHeal threatUp'],
  ['sq','squadAtk squadHp squadDef squadAcc squadSpd squadEva squadRegen allAtk allAcc healBonus'],['util','cdr ultCdr spd acc rangePct goldBonus expBonus']].forEach(([c,l])=>l.split(' ').forEach(k=>TB_KEY[k]=c));
function tbModCat(m){const w={};for(const k in (m||{})){const c=TB_KEY[k]||'util';w[c]=(w[c]||0)+1}const e=Object.entries(w).sort((a,b)=>b[1]-a[1]);
  if(!e.length)return null;if(e.length>1&&e[1][1]>=e[0][1]*.5)return'bal';return e[0][0]}
const TB_CC={};
function tbCat(n,k,b){if(!n)return'bal';const c=tbModCat(n.mods);if(c)return c;
  /* 새 기술 칸: 그 계통에서 가장 많은 성향을 따름 */
  if(k&&TREES[k]&&TREES[k][b]){const key=k+'|'+b;if(TB_CC[key])return TB_CC[key];const w={};TREES[k][b].nodes.forEach(x=>{const q=tbModCat(x.mods);if(q)w[q]=(w[q]||0)+(x.max||1)});
    const e=Object.entries(w).sort((a,b)=>b[1]-a[1]);return TB_CC[key]=e.length?e[0][0]:'bal'}return'bal'}
/* 쓴 포인트 계산 (칸 · 기술 승급 · 패시브) */
function tbSpent(k){const g=S.gens[k];let s=0;(TREES[k]||[]).forEach(br=>br.nodes.forEach(n=>s+=rankOf(k,n.id)));return s+actSpent(k)+passSpent(k)}
function tbEnsurePrev(k){if(CT.tprev&&CT.tprev.k!==k)talRevert(true);if(!CT.tprev)CT.tprev=talSnap(k);return CT.tprev}
function tbRefundAll(k){const g=S.gens[k];g.kp+=tbSpent(k);g.skills={};g.ar={};g.pr={};g.nsl=null}
function tbLog(k){const g=S.gens[k];return g.tstyle||null}
function tbLogText(L){if(!L||!L.pts)return'';const e=Object.entries(L.pts).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);if(!e.length)return'';
  return e.map(([s,p])=>{if(s==='hand')return`✋ 직접 ${p}pt`;const st=AT_STYLES.find(x=>x[0]===s);return st?`${st[2]} ${st[1]} ${p}pt`:''}).filter(Boolean).join(' · ')}
/* 자동 찍기 기록: 미리보기에 성향별 포인트를 모아 두었다가 [확정] 때 장수에 저장 */
const _actTB=act;act=function(a,d){const k=CT.gen;
  if(a==='autotal'&&S.gens[k]){const before=S.gens[k].kp;const r=_actTB(a,d);const used=before-S.gens[k].kp;
    if(used>0&&CT.tprev&&CT.tprev.k===k){CT.tprev.sty=CT.tprev.sty||{};CT.tprev.sty[d.v]=(CT.tprev.sty[d.v]||0)+used}return r}
  if(a==='tbnew'&&S.gens[k]){const st=AT_STYLES.find(x=>x[0]===d.v);if(!st)return;const P=tbEnsurePrev(k);tbRefundAll(k);P.fresh=1;P.sty={};
    const before=S.gens[k].kp;const n=autoTalent(k,d.v);const used=before-S.gens[k].kp;P.n+=1;if(used>0)P.sty[d.v]=used;
    sfx('lvup');toast(`처음부터 ${st[1]}으로 다시 찍었어요 (${used}pt) — 마음에 들면 [✔ 확정]`);renderCastle();return}
  if(a==='tbsave'&&S.gens[k]){const i=+d.i;const g=S.gens[k];S.tbuild=S.tbuild||{};const B=S.tbuild[k]=S.tbuild[k]||[null,null,null];
    const L=CT.tprev&&CT.tprev.k===k&&CT.tprev.sty?{pts:CT.tprev.sty}:tbLog(k);const top=L&&L.pts?Object.entries(L.pts).filter(x=>x[0]!=='hand').sort((a,b)=>b[1]-a[1])[0]:null;const st=top?AT_STYLES.find(x=>x[0]===top[0]):null;
    B[i]={name:st?`${st[2]} ${st[1]}`:'✋ 직접',lv:g.lv,spent:tbSpent(k),skills:{...(g.skills||{})},ar:{...(g.ar||{})},pr:{...(g.pr||{})},nsl:g.nsl?[...g.nsl]:null,log:L?JSON.parse(JSON.stringify(L)):null,at:Date.now()};
    if(CT.tprev&&CT.tprev.k===k)talConfirm();else saveGame();sfx('click');toast(`설계도 ${i+1}에 저장했어요`);renderCastle();return}
  if(a==='tbload'&&S.gens[k]){const i=+d.i;const B=(S.tbuild&&S.tbuild[k])||[];const s=B[i];if(!s){toast('비어 있는 설계도예요');return}
    const g=S.gens[k];const total=g.kp+tbSpent(k);if(s.spent>total){toast(`포인트가 모자라요 (필요 ${s.spent} · 지금 ${total})`);return}
    const P=tbEnsurePrev(k);g.skills={...s.skills};g.ar={...s.ar};g.pr={...s.pr};if(s.nsl)g.nsl=[...s.nsl];g.kp=total-s.spent;P.n+=1;P.fresh=1;P.sty=s.log&&s.log.pts?{...s.log.pts}:{};
    sfx('lvup');toast(`설계도 ${i+1}(${s.name})을 불러왔어요 — [✔ 확정]해야 적용돼요`);renderCastle();return}
  if(a==='tbcat'){CT.tcat=CT.tcat===d.v?null:d.v;sfx('click');renderCastle();return}
  return _actTB(a,d)};
const _talConfirmTB=talConfirm;talConfirm=function(){const P=CT.tprev;if(P){const g=S.gens[P.k];if(g){
    const L=g.tstyle=P.fresh?{pts:{}}:(g.tstyle||{pts:{}});L.pts=L.pts||{};let auto=0;
    for(const s in (P.sty||{})){L.pts[s]=(L.pts[s]||0)+P.sty[s];auto+=P.sty[s]}
    const used=P.fresh?tbSpent(P.k):P.kp-g.kp;const hand=used-auto;if(hand>0)L.pts.hand=(L.pts.hand||0)+hand;
    const top=Object.entries(P.sty||{}).sort((a,b)=>b[1]-a[1])[0];if(top)L.last=top[0];L.at=Date.now()}}
  return _talConfirmTB()};
/* 직접 「초기화」: 칸·기술 승급·패시브를 한 번씩만 돌려받고(패시브 이중 환급 버그 수정) 기록도 지움 */
resetSkills=function(key){if(typeof talRevert==='function')talRevert(false);const g=S.gens[key];if(!g)return;g.kp+=tbSpent(key);g.skills={};g.ar={};g.pr={};g.nsl=null;delete g.tstyle;saveGame()};

/* ---------- 화면 ---------- */
const _treeTB=talentTreeHTML;talentTreeHTML=function(k){let h=_treeTB(k);const g=S.gens[k];if(!g)return h;
  /* 칸마다 성향 표시 */
  h=h.replace(/data-t="n" data-b="(\d+)" data-i="(\d+)"/g,(m,b,i)=>{const n=TREES[k]&&TREES[k][+b]&&TREES[k][+b].nodes[+i];return`${m} data-cat="${tbCat(n,k,+b)}"`});
  /* 자동 찍기 줄: 지난번 성향 */
  const L=tbLog(k);const lt=tbLogText(L);
  if(lt)h=h.replace('<div class="atrow"><b>자동 찍기</b>',`<div class="atrow"><b>자동 찍기</b><span class="tblast">지난번: ${lt}</span>`);
  if(L&&L.last)h=h.replace(`class="mini at-${L.last}"`,`class="mini at-${L.last} tbwas"`);
  /* 설계 줄 */
  const B=(S.tbuild&&S.tbuild[k])||[null,null,null];
  const row=`<div class="tbrow"><span class="tbl"><b>처음부터</b>${AT_STYLES.map(([id,nm,ic])=>`<button class="mini at-${id}" data-act="tbnew" data-v="${id}" title="찍은 것을 모두 돌려받고 ${nm}으로 다시">${ic}</button>`).join('')}</span>
    <span class="tbl"><b>설계도</b>${B.map((s,i)=>`<span class="tbslot">${s?`<button class="mini" data-act="tbload" data-i="${i}" title="Lv${s.lv} · ${s.spent}pt">${i+1}. ${esc(s.name)} <small>Lv${s.lv}</small></button>`:`<span class="dim small">${i+1}. 비어 있음</span>`}<button class="mini sv" data-act="tbsave" data-i="${i}" title="지금 트리를 설계도 ${i+1}에 저장">💾</button></span>`).join('')}</span>
    <span class="tbl tbcats"><b>보기</b>${Object.entries(TB_CAT).map(([c,[nm,col]])=>`<button class="mini ${CT.tcat===c?'on':''}" data-act="tbcat" data-v="${c}" style="--cc:${col}"><i></i>${nm}</button>`).join('')}</span></div>`;
  const i=h.indexOf('<div class="tabs2">');h=i<0?row+h:h.slice(0,i)+row+h.slice(i);
  return CT.tcat?`<div class="tbfilt" data-f="${CT.tcat}">${h}</div>`:h};
(function(){const s=document.createElement('style');s.textContent=`
  .tn2[data-cat]::after{content:'';position:absolute;right:2px;top:2px;width:8px;height:8px;border-radius:50%;border:1px solid rgba(0,0,0,.6);pointer-events:none}
  .tn2[data-cat=atk]::after{background:#ff8a6a}.tn2[data-cat=bal]::after{background:#e6d27a}.tn2[data-cat=sq]::after{background:#7ad08a}.tn2[data-cat=def]::after{background:#7ab4ff}.tn2[data-cat=util]::after{background:#c79aff}
  .tbfilt[data-f=atk] .tn2[data-cat]:not([data-cat=atk]),.tbfilt[data-f=bal] .tn2[data-cat]:not([data-cat=bal]),.tbfilt[data-f=sq] .tn2[data-cat]:not([data-cat=sq]),
  .tbfilt[data-f=def] .tn2[data-cat]:not([data-cat=def]),.tbfilt[data-f=util] .tn2[data-cat]:not([data-cat=util]){opacity:.22;filter:grayscale(.8)}
  .tbrow{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;margin:0 0 8px;padding:5px 10px;border-radius:8px;background:rgba(40,32,20,.55);border:1px solid rgba(220,180,110,.25)}
  .tbrow .tbl{display:flex;flex-wrap:wrap;align-items:center;gap:4px}.tbrow b{color:#ffe0a8;margin-right:2px;font-size:12px}
  .tbrow .tbslot{display:inline-flex;gap:2px;align-items:center}.tbrow .tbslot .sv{padding:2px 5px}
  .tbrow .tbcats button{display:inline-flex;align-items:center;gap:3px}.tbrow .tbcats i{width:8px;height:8px;border-radius:50%;background:var(--cc);display:inline-block}
  .tbrow .tbcats button.on{border-color:var(--cc);background:rgba(255,255,255,.1)}
  .atrow .tblast{font-size:11px;color:#ffe08a;padding:2px 6px;border-radius:6px;background:rgba(255,220,120,.12);margin-right:4px}
  .atrow .tbwas{box-shadow:0 0 0 2px #ffe08a inset}
  @media (max-height:500px){.tbrow{padding:3px 6px;margin-bottom:4px;gap:4px 8px}.tbrow b{font-size:11px}}`;document.head.appendChild(s)})();
