"use strict";
/* =====================================================================
   전투 MVP — 이기면 주원을 뺀 장수 중에서
   · ⚔ 공격 1위(준 피해) · 💚 치유 1위(회복량) · 🛡 버팀 1위(받은 피해)
   · 세 부문은 서로 다른 장수(이미 뽑힌 장수는 건너뛰고 다음 순위) — 뽑힌 3명은 그 전투 경험치 +10%
   · 결과창에 MVP 칸, 장수 줄에 🏅 표시
   ===================================================================== */
const MVP_SKIP={leon:1,leon_bow:1};
const MVP_CAT=[['dmg','⚔ 공격 1위','준 피해'],['heal','💚 치유 1위','회복량'],['tank','🛡 버팀 1위','받은 피해']];
function mvpRec(u){if(!W||!u||u.team!==0||!u.isGen||!u.gen||MVP_SKIP[u.gen]||!S.gens[u.gen])return null;W.mvp=W.mvp||{};return W.mvp[u.gen]||(W.mvp[u.gen]={dmg:0,heal:0,tank:0})}
const _damageMVP=damage;damage=function(src,t,amt,opt){const r=_damageMVP(src,t,amt,opt);
  try{if(r>0&&W&&src&&t&&src.team!==t.team){const a=mvpRec(src);if(a)a.dmg+=r;const b=mvpRec(t);if(b)b.tank+=r}}catch(e){}return r};
const _healUnitMVP=healUnit;healUnit=function(t,amt){const b=t&&!t.dead?t.hp:0;const r=_healUnitMVP(t,amt);
  try{const h=t?t.hp-b:0;if(h>0&&typeof HEALER!=='undefined'&&HEALER){const a=mvpRec(HEALER);if(a)a.heal+=h}}catch(e){}return r};
/* 세 부문을 서로 다른 장수로: 이미 뽑힌 장수는 건너뛰고 다음 순위 */
function mvpPick(ok){const M=(W&&W.mvp)||{};const out=[],used={};for(const [c,nm,lab] of MVP_CAT){let best=null,bv=0;for(const k in M)if(!used[k]&&(!ok||ok(k))&&M[k][c]>bv){bv=M[k][c];best=k}
    if(best){used[best]=1;out.push({c,nm,lab,k:best,v:Math.round(bv)})}}return out}
const _battleRewardsMVP=battleRewards;battleRewards=function(win){const rep=_battleRewardsMVP(win);
  try{if(win&&rep){const L=mvpPick(k=>(rep.gens||[]).some(x=>x.k===k));rep.mvp=L;const done={};
    for(const m of L){if(done[m.k])continue;done[m.k]=1;const x=rep.gens.find(g=>g.k===m.k);const e=Math.max(1,Math.round((x.exp||0)*.1));addGenExp(m.k,e);x.exp+=e;x.to=S.gens[m.k].lv;x.mvp=1}
    saveGame()}}catch(e){console.error(e)}return rep};
const _showResultMVP=showResult;showResult=function(rep,first){const r=_showResultMVP(rep,first);
  try{if(rep&&rep.mvp&&rep.mvp.length){const box=$('modalBox');const g0=box.querySelector('.vgen');
    const html=`<div class="vmvp"><b class="vmt">🏅 MVP <small>경험치 +10%</small></b>${rep.mvp.map(m=>{const G=GEN[m.k];return`<span class="vm"><img src="${ASSET_LIST[G.pt]}" alt=""><span><small>${m.nm}</small><b>${esc(G.name)}</b><small>${m.lab} ${m.v.toLocaleString()}</small></span></span>`}).join('')}</div>`;
    if(g0&&g0.parentNode)g0.parentNode.insertAdjacentHTML('beforebegin',html);else{const v=box.querySelector('.vic');if(v)v.insertAdjacentHTML('beforeend',html)}
    box.querySelectorAll('.vgen').forEach(el=>{const nm=(el.querySelector('.vgn b')||{}).textContent;const m=rep.mvp.find(x=>GEN[x.k].name===nm);if(m){const b=el.querySelector('.vgn b');if(b&&!b.querySelector('.mvpb'))b.insertAdjacentHTML('beforeend',' <i class="mvpb">🏅MVP</i>')}})}}catch(e){console.error(e)}return r};
(function(){const st=document.createElement('style');st.textContent=`
  .vmvp{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:6px 0;padding:6px 10px;border-radius:10px;background:linear-gradient(90deg,rgba(120,90,20,.45),rgba(40,30,10,.3));border:1px solid #d9b06a}
  .vmvp .vmt{color:#ffd88a;margin-right:4px}.vmvp .vmt small{font-weight:normal;color:#9fffb0;font-size:11px;margin-left:4px}
  .vmvp .vm{display:flex;align-items:center;gap:6px;padding:3px 8px 3px 3px;border-radius:20px;background:rgba(0,0,0,.35)}
  .vmvp .vm img{width:34px;height:34px;border-radius:50%;object-fit:cover;border:2px solid #d9b06a}.vmvp .vm span{display:flex;flex-direction:column;line-height:1.15}
  .vmvp .vm small{font-size:10px;opacity:.85}.vmvp .vm b{font-size:13px}.mvpb{font-style:normal;font-size:10px;color:#ffd36a;margin-left:4px}
  @media (max-height:500px){.vmvp{padding:3px 6px;gap:5px}.vmvp .vm img{width:26px;height:26px}}`;document.head.appendChild(st)})();
