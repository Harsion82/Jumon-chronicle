"use strict";
/* =====================================================================
   특성 나무 자동 찍기 — 공격형 · 밸런스형 · 부대보조형 · 방어형 · 유틸리티형
   남은 스킬 포인트를 성향에 맞춰 한 칸씩 찍음(미리보기 → [확정]해야 저장)
   · 칸 점수 = 능력치 성향 가중치 + 그 계통 전체가 성향에 맞는 정도(위 줄을 열기 위해)
   · 고유 패시브·기술 승급도 같은 기준으로 비교, 포인트 대비 점수가 가장 높은 것부터
   ===================================================================== */
const AT_STYLES=[
  ['atk','공격형','⚔'],['bal','밸런스형','⚖'],['sq','부대보조형','🚩'],['def','방어형','🛡'],['util','유틸리티형','✦']];
const AT_W={
  atk:{atkPct:3,crit:2.6,critDmg:2.6,aspd:2.6,armorPen:2.4,execute:2.2,skillDmg:2.2,skill2Dmg:1.8,splashPct:2,burn:1.6,acc:1.2,killHeal:1,lifesteal:1,rangePct:1},
  bal:{atkPct:1.6,crit:1.3,critDmg:1.3,aspd:1.4,armorPen:1.2,skillDmg:1.3,hpPct:1.6,dmgRed:1.5,eva:1.2,def:1.3,regen:1.2,squadAtk:1.2,squadHp:1.2,allAtk:1.3,cdr:1.3,ultCdr:1.2,lifesteal:1.2},
  sq:{squadAtk:3,squadHp:3,squadDef:3,allAtk:3,squadAcc:2.4,allAcc:2.4,squadSpd:2.2,squadEva:2.4,squadRegen:3,healBonus:2.6,regen:1.4,cdr:1.2,ultCdr:1.4},
  def:{hpPct:3,dmgRed:3,def:3,eva:2.2,lowHpRed:2.6,regen:2.2,counter:2,lifesteal:1.8,killHeal:1.6,squadDef:1.4,threatUp:1.6,squadHp:1},
  util:{cdr:3,ultCdr:3,spd:2.6,squadSpd:2.2,rangePct:2.2,acc:1.8,allAcc:1.6,eva:1.4,goldBonus:2,expBonus:2,healBonus:1.4,skill2Dmg:1.2,skillDmg:1.2}};
/* 기술 줄기 승급 가중치 — 성향별 */
const AT_ACT={atk:{s1:3,s2:2.6,u0:2.6,u1:2.6,n1:2,n2:2},bal:{s1:2.2,s2:2,u0:2,u1:2,n1:1.6,n2:1.6},sq:{s1:1.4,s2:1.4,u0:2,u1:2,n1:1.2,n2:1.2},
  def:{s1:1.2,s2:1.4,u0:1.6,u1:1.6,n1:1,n2:1},util:{s1:1.6,s2:1.8,u0:2.6,u1:2.6,n1:2.2,n2:2.2}};
function atModScore(st,mods){const W=AT_W[st];let s=0,n=0;for(const m in (mods||{})){s+=(W[m]||.25);n++}return n?s/Math.sqrt(n):0}
function atNodeBase(st,k,n){if(n.act)return{atk:3,bal:2.6,sq:2,def:1.8,util:3.2}[st];if(n.row===5)return 4+atModScore(st,n.mods);return atModScore(st,n.mods)}
function atBranchFit(st,k,b){const L=TREES[k][b].nodes;let s=0;L.forEach(n=>s+=atNodeBase(st,k,n)*(n.max||5));
  const P=passOf(k)[pbIdx(k,b)];if(P)s+=atModScore(st,P.mods)*4;return s/Math.max(1,L.length*3)}
function atCands(st,k){const out=[];const g=S.gens[k];
  const fit=TREES[k].map((br,b)=>atBranchFit(st,k,b));const fmax=Math.max(...fit,.01);
  TREES[k].forEach((br,b)=>{const sp=branchSpent(k,b);const spread=st==='bal'?1/(1+sp/12):1;
    br.nodes.forEach((n,i)=>{if(!learnState(k,b,i).ok)return;
      const v=(atNodeBase(st,k,n)+1.2*fit[b]/fmax)*spread;out.push({v,c:1,go:()=>learn(k,b,i)})});
    const pi=pbIdx(k,b),P=passOf(k)[pi];if(P){const ps=passUpState(k,pi);if(ps.ok)out.push({v:(2.2+atModScore(st,P.mods)+fit[b]/fmax)*ps.cost*.8*spread,c:ps.cost,go:()=>passUp(k,pi)})}});
  for(const A of trunkList(k)){const w=(AT_ACT[st]||{})[A.id];if(!w)continue;const s=actUpState(k,A.id);if(!s.ok)continue;
    out.push({v:w*s.cost*.75,c:s.cost,go:()=>actUp(k,A.id)})}
  return out}
function autoTalent(k,st){const g=S.gens[k];let n=0,guard=0;
  while(g.kp>0&&guard++<600){const C=atCands(st,k).filter(c=>c.c<=g.kp);if(!C.length)break;
    C.sort((a,b)=>b.v/b.c-a.v/a.c);const before=g.kp;C[0].go();if(g.kp>=before)break;n++}
  return n}
/* 화면: 미리보기 막대 아래 자동 찍기 버튼 줄 */
const _treeAT=talentTreeHTML;talentTreeHTML=function(k){const h=_treeAT(k);const kp=S.gens[k]?S.gens[k].kp:0;
  const row=`<div class="atrow"><b>자동 찍기</b><span class="dim small">남은 ${kp}pt를 성향에 맞게 · 찍은 뒤 [확정]</span>${AT_STYLES.map(([id,nm,ic])=>`<button class="mini at-${id}" data-act="autotal" data-v="${id}" ${kp?'':'disabled'}>${ic} ${nm}</button>`).join('')}</div>`;
  const i=h.indexOf('<div class="tabs2">');return i<0?row+h:h.slice(0,i)+row+h.slice(i)};
const _actAT=act;act=function(a,d){
  if(a==='autotal'){const k=CT.gen;const st=AT_STYLES.find(x=>x[0]===d.v);if(!st||!S.gens[k])return;
    if(S.gens[k].kp<1){toast('남은 스킬 포인트가 없어요');return}
    const n=autoTalent(k,d.v);sfx(n?'lvup':'click');toast(n?`${st[1]}으로 ${n}번 찍었어요 — 마음에 들면 [✔ 확정]`:'지금 찍을 수 있는 칸이 없어요');renderCastle();return}
  return _actAT(a,d)};
(function(){const s=document.createElement('style');s.textContent=`
  .atrow{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 8px;padding:6px 10px;border-radius:8px;background:rgba(30,40,60,.55);border:1px solid rgba(140,180,255,.25)}
  .atrow b{color:#bcd6ff;margin-right:2px}.atrow .small{margin-right:auto}
  .atrow .mini{border-width:1px}.atrow .at-atk{border-color:#ff8a6a}.atrow .at-bal{border-color:#e6d27a}.atrow .at-sq{border-color:#7ad08a}.atrow .at-def{border-color:#7ab4ff}.atrow .at-util{border-color:#c79aff}
  @media (max-height:500px){.atrow{padding:3px 6px;margin-bottom:4px}.atrow .small{display:none}}`;document.head.appendChild(s)})();
