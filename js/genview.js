"use strict";
/* =====================================================================
   인물창 새 배치 + 장비마다 「누가 찰 수 있는지」 표시
   ① 위: 초상화 | 이름·태그·경험치 | 전투 능력(공격·방어·치명/기타 세 묶음)
   ② 가운데: 장비(2×2) | 능력치 6종
   ③ 아래: 기술 칸
   ===================================================================== */
/* ---------- 누가 찰 수 있나 ---------- */
function wearers(slot,type){
  if(slot!=='weapon'&&slot!=='armor')return{all:true,gens:[],cls:[]};
  const key=slot==='weapon'?'wtype':'atype',gk=slot==='weapon'?'w':'a';
  const party=typeof fullParty==='function'?fullParty():PARTY;
  const gens=party.filter(k=>GEN[k]&&GEN[k][key]===type).map(k=>GEN[k].name);
  const cls=(typeof CLS_GEAR!=='undefined'?Object.keys(CLS_GEAR):[]).filter(c=>CLS[c]&&CLS_GEAR[c][gk].includes(type)).map(c=>CLS[c].name);
  return{all:false,gens,cls}}
function wearersText(slot,type){const W_=wearers(slot,type);if(W_.all)return'누구나';
  return[W_.gens.length?'장수 '+W_.gens.join('·'):'',W_.cls.length?'병사 '+W_.cls.join('·'):''].filter(Boolean).join(' / ')||'아직 없음'}
function wearersHTML(it){if(!it)return'';const W_=wearers(it.slot,it.type);
  if(W_.all)return`<span class="who"><i class="wa">누구나</i></span>`;
  return`<span class="who">${W_.gens.map(n=>`<i class="wg">${esc(n)}</i>`).join('')}${W_.cls.map(n=>`<i class="wc">${esc(n)}</i>`).join('')}${!W_.gens.length&&!W_.cls.length?'<i>아직 없음</i>':''}</span>`}
/* 장터의 「착용:」 글귀도 지금 동료 기준으로 */
for(const t in WTYPES)Object.defineProperty(WTYPES[t],'who',{get(){return wearersText('weapon',t)},configurable:true});
for(const t in ATYPES)Object.defineProperty(ATYPES[t],'who',{get(){return wearersText('armor',t)},configurable:true});
/* 가방·판매 줄 */
const _itemRowHTMLGV=itemRowHTML;itemRowHTML=function(it,btn,id){const h=_itemRowHTMLGV(it,btn,id);if(!it||(it.slot!=='weapon'&&it.slot!=='armor'&&it.slot!=='acc'))return h;
  const w=wearersHTML(it);const j=btn?h.lastIndexOf(btn):h.lastIndexOf('</div>');const i=h.lastIndexOf('</span>',j);return i>0?h.slice(0,i)+w+h.slice(i):h};

/* ---------- 인물창 ---------- */
const GV_GROUP=f=>{const sp=f.spirit;const r1=v=>Math.round((v||0)*10)/10;
  return[
  {n:'공격',c:'#ffb27a',rows:[[sp?'정령력':'물리공격력',r1(sp?f.matk:f.patk),1],[sp?'물리공격력':'정령력',r1(sp?f.patk:f.matk),-1],['공격 간격',f.cd.toFixed(2)+'초'],['적중',Math.round(f.acc||0)],['사거리',Math.round(f.rng)]]},
  {n:'방어',c:'#8fd0ff',rows:[['체력',Math.round(f.hp),1],['물리방어력',r1(f.def)],['정령방어력',r1(f.mdef)],['회피',Math.round(f.eva||0)],['치명타 저항',r1(f.critRes)+'%']]},
  {n:'치명 · 기타',c:'#ffe07a',rows:[['치명타율',(f.crit||0).toFixed(1)+'%'],['치명타 피해',Math.round(f.critDmg)+'%'],['재사용 감소',r1(f.cdr)+'%'],['이동속도',Math.round(f.spd)]]}]};
function gvEqSlot(k,sl){const g=S.gens[k];const uid=g.eq[sl];const it=itemOf(uid);
  return`<button class="eqslot gvslot ${it?'full':''}" data-act="pick" data-slot="${sl}" ${it?`style="--gc:${GRADE_COLOR[it.grade]}"`:''}><span class="sl">${slotName[sl]}${it?` <i class="eqlv">Lv${it.req||it.ilvl||1}${it.enh?` · +${it.enh}`:""}</i>`:""}</span>
    ${it?`${iconHTML(invItem(uid).id,40)}<span class="en"><b style="color:${GRADE_COLOR[it.grade]}">${esc(it.name)}</b><small>${esc(modText(it.mods))}</small></span>`
      :`<span class="empty">＋</span><span class="en dim">비어 있음<small>눌러서 장착</small></span>`}</button>`}
function gvEqSum(k){const g=S.gens[k],M={};for(const s in g.eq){const it=itemOf(g.eq[s]);if(it)addMods(M,it.mods)}
  const ch=Object.entries(M).filter(([,v])=>v).map(([n,v])=>`<span class="chip gvq">${esc(MOD_NAME[n]||n)} +${Math.round(v*10)/10}</span>`).join('');
  return`<div class="gvsum"><div class="gvgh2">장비로 얻는 능력</div>${ch?`<div class="chips">${ch}</div>`:'<div class="dim small">장비가 없어요</div>'}
    <div class="gvbtns">${autoEqBtns(['one','gens','all'])}<button class="mini" data-act="gvtab" data-t="bag">가방 열기 ▸</button></div></div>`}
function gvView(){
  const k=CT.gen,g=S.gens[k],G=GEN[k];syncStats(k);const f=genFinal(k);const R=growOf(k);
  const kpN=g.kp;const expPct=g.lv>=GEN_MAX?100:g.exp/genNext(g.lv)*100;const dep=depGens().includes(k);
  const groups=GV_GROUP(f).map(gr=>`<div class="gvgrp" style="--gcl:${gr.c}"><div class="gvgh">${gr.n}</div>${gr.rows.map(([n,v,m])=>`<div class="gvst ${m===1?'main':m===-1?'sub':''}"><span>${n}</span><b>${v}</b></div>`).join('')}</div>`).join('');
  const extra=[['skillDmg',(f.spirit?'정령':'물리')+' 스킬 피해'],['dmgRed','받는 피해 감소'],['lifesteal','흡혈'],['regen','초당 회복'],['execute','처형'],['counter','반격'],['armorPen','방어 관통'],
    ['squadAtk','부대 공격'],['squadHp','부대 체력'],['squadDef','부대 방어'],['allAtk','전군 공격'],['healBonus','치유량'],['goldBonus','금화'],['expBonus','경험치']]
    .filter(([x])=>f[x]).map(([x,n])=>`<span class="chip">${n} +${Math.round(f[x]*10)/10}%</span>`).join('');
  const mx=Math.max(1,...STATS.map(s=>g.stats[s.k]||0));
  const attr=STATS.map(st=>{const v=g.stats[st.k]||0;const w=R.w[st.k]||0;
    return`<div class="gvattr ${w>=.2?'hi':''}"><b class="an">${st.name}</b><span class="av">${v}</span><span class="ab"><i style="width:${v/mx*100}%"></i></span><small>${st.desc}</small></div>`}).join('');
  return`<div class="pwrap pwrap2"><div class="pmain gvmain">
  <section class="card gvhero">
    <div class="gvpl"><div class="pbig"><img src="${bigPt(k)}"><div class="plv">Lv ${g.lv}</div></div>
      <button class="skgo ${kpN?'hot':''}" data-act="gview" data-v="skill">⚔ 기술 · 특성 나무${kpN?`<i class="skpt">${kpN}pt</i>`:''}</button></div>
    <div class="gvinfo">
      <div class="gvname"><b>${G.name}</b><span>${G.title}</span></div>
      <div class="gvtags"><i class="${dep?'on':''}">${dep?'출전 중':'대기 중'}</i><i>${R.n}</i><i class="${f.spirit?'sp':'ph'}">${f.spirit?'정령력으로 싸움':'물리공격력으로 싸움'}</i><i>무기 ${WTYPES[G.wtype].name}</i><i>방어구 ${ATYPES[G.atype].name}</i></div>
      <div class="gvexp"><div class="vbar"><i style="width:${expPct}%"></i></div><small>경험치 ${g.lv>=GEN_MAX?'MAX':g.exp.toLocaleString()+' / '+genNext(g.lv).toLocaleString()}</small></div>
      <div class="gvgroups">${groups}</div>
      ${extra?`<div class="chips gvchips">${extra}</div>`:''}
    </div>
  </section>
  <div class="gvmid">
    <section class="card gveq"><div class="ct">장비 <span class="dim small">칸을 누르면 바꿀 수 있어요</span></div><div class="eqgrid">${['weapon','armor','acc1','acc2'].map(sl=>gvEqSlot(k,sl)).join('')}</div>${gvEqSum(k)}</section>
    <section class="card gvat"><div class="ct">능력치 <span class="dim small">${R.d}</span></div>${attr}</section>
  </div>
  ${skillsNowHTML(k)}
  </div>${pbarHTML()}</div>`}
const _viewGenGV=viewGen;viewGen=function(){if(CT.gview==='skill')return _viewGenGV();return gvView()};

(function(){const st=document.createElement('style');st.textContent=`
.gvmain{display:flex;flex-direction:column;gap:8px}.gvmain>.card{margin:0}
.gvhero{display:flex;gap:16px;align-items:stretch;padding:12px}
.gvpl{display:flex;flex-direction:column;gap:8px;flex:none}
.gvinfo{flex:1;min-width:0;display:flex;flex-direction:column;gap:8px}
.gvname{display:flex;align-items:baseline;gap:10px}.gvname b{font-size:26px;color:var(--gold)}.gvname span{opacity:.75}
.gvtags{display:flex;flex-wrap:wrap;gap:5px}.gvtags i{font-style:normal;font-size:12px;padding:2px 9px;border-radius:11px;border:1px solid rgba(255,255,255,.18);background:rgba(0,0,0,.25)}
.gvtags i.on{border-color:#7fd27f;color:#a8f0a8}.gvtags i.sp{border-color:#b89aff;color:#d2c2ff}.gvtags i.ph{border-color:#ffb27a;color:#ffd0aa}
.gvexp .vbar{height:6px}.gvexp small{opacity:.6;font-size:11px}
.gvgroups{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.gvgrp{background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.08);border-top:3px solid var(--gcl);border-radius:9px;padding:6px 10px}
.gvgh{font-size:12px;color:var(--gcl);font-weight:bold;margin-bottom:3px;letter-spacing:.05em}
.gvst{display:flex;justify-content:space-between;align-items:baseline;padding:2px 0;border-bottom:1px dotted rgba(255,255,255,.08);font-size:13px}
.gvst:last-child{border-bottom:none}.gvst span{opacity:.7}.gvst b{font-size:14px}
.gvst.main b{font-size:18px;color:var(--gcl)}.gvst.main span{opacity:1}.gvst.sub{opacity:.5}
.gvchips{margin-top:auto}
.gvmid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;align-items:stretch}.gvmid>.card{margin:0}
.gveq .eqgrid{grid-template-columns:repeat(2,minmax(0,1fr))}.gvslot.full{border-left:4px solid var(--gc)!important}
.gvattr{display:grid;grid-template-columns:24px 28px minmax(70px,.7fr) 1.3fr;column-gap:8px;align-items:center;padding:4px 0;border-bottom:1px dotted rgba(255,255,255,.08)}
.gvattr:last-child{border-bottom:none}
.gvattr .an{font-size:16px;color:#ddd}.gvattr.hi .an{color:var(--gold)}.gvattr .av{font-weight:bold;text-align:right}
.gvattr .ab{height:6px;background:rgba(255,255,255,.08);border-radius:3px;overflow:hidden}.gvattr .ab i{display:block;height:100%;background:linear-gradient(90deg,#8a6a2a,#ffd24a)}
.gvattr small{font-size:11px;opacity:.65;line-height:1.3}
.gveq{display:flex;flex-direction:column}.gvslot .eqlv{font-style:normal;font-size:11px;padding:1px 6px;margin-left:4px;border-radius:8px;background:rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.25);color:#ffe9a8}.gvsum{margin-top:8px;padding-top:8px;border-top:1px dashed rgba(255,255,255,.12);display:flex;flex-direction:column;gap:6px;flex:1}
.gvgh2{font-size:12px;opacity:.7}.chip.gvq{background:rgba(232,196,106,.14);color:#ffe3a0}.gvbtns{display:flex;flex-wrap:wrap;gap:6px;margin-top:auto;justify-content:flex-end}
.who{display:flex;flex-wrap:wrap;gap:3px;margin-top:3px}.who i{font-style:normal;font-size:10.5px;padding:0 6px;border-radius:8px;line-height:17px}
.who .wg{background:rgba(232,196,106,.18);color:#ffe3a0;border:1px solid rgba(232,196,106,.45)}
.who .wc{background:rgba(140,180,255,.12);color:#bcd4ff;border:1px solid rgba(140,180,255,.3)}
.who .wa{background:rgba(150,230,150,.12);color:#b8f0b8;border:1px solid rgba(150,230,150,.3)}
.gvattr{padding:6px 0}
@media (max-width:1000px){.gvattr{grid-template-columns:24px 28px 1fr;padding:3px 0}.gvattr small{grid-column:3}.gvhero{gap:10px;padding:8px}.gvname b{font-size:21px}.gvgroups{gap:5px}.gvgrp{padding:4px 7px}.gvst{font-size:12px}.gvst b{font-size:13px}.gvst.main b{font-size:15px}
  .gvpl .pbig{width:130px}.gvpl .skgo{font-size:12px!important}}
@media (max-width:640px){.gvhero{flex-direction:column}.gvpl{flex-direction:row;align-items:flex-end}.gvgroups{grid-template-columns:1fr}.gvmid{grid-template-columns:1fr}}
`;document.head.appendChild(st)})();
const _actGV=act;act=function(a,d){if(a==='gvtab'){CT.tab=d.t;sfx('click');renderCastle();return}return _actGV(a,d)};
