"use strict";
/* =====================================================================
   능력치 6종 — 힘 · 민 · 체 · 지 · 정 · 운  (레벨이 오르면 장수 유형별 비율로 나뉘어 붙음)
   · 힘: 물리공격력 · 물리방어력 · 물리 스킬 피해     · 민: 치명타율 · 치명타 피해 · 회피
   · 체: 체력 · 물리방어력 · 정령방어력               · 지: 정령력(술사 공격력) · 정령방어력 · 정령 스킬 피해
   · 정: 적중 · 재사용 대기 감소                      · 운: 확률로 돌아가는 것 — 치명타율 · 회피 · 치명타 받을 확률 감소
   ===================================================================== */
STATS.splice(0,STATS.length,
  {k:'str',name:'힘',desc:'물리공격력 +1.5% · 물리방어력 +0.2 · 물리 스킬 피해 +1%',mods:{patkPct:1.5,def:.2,pskill:1}},
  {k:'agi',name:'민',desc:'치명타율 +0.2% · 치명타 피해 +1% · 회피 +0.3',mods:{crit:.2,critDmg:1,eva:.3}},
  {k:'vit',name:'체',desc:'체력 +2.5% · 물리방어력 +0.25 · 정령방어력 +0.25',mods:{hpPct:2.5,def:.25,mdef:.25}},
  {k:'wis',name:'지',desc:'정령력 +1.5% · 정령방어력 +0.3 · 정령 스킬 피해 +1%',mods:{matkPct:1.5,mdef:.3,mskill:1}},
  {k:'spi',name:'정',desc:'적중 +1 · 재사용 대기 -0.5%',mods:{acc:1,cdr:.5}},
  {k:'luk',name:'운',desc:'치명타율 +0.15% · 회피 +0.2 · 적의 치명타 받을 확률 -0.1%',mods:{crit:.15,eva:.2,critRes:.1}});
if(typeof MOD_NAME!=='undefined')Object.assign(MOD_NAME,{patkPct:'물리공격력 %',matkPct:'정령력 %',mdef:'정령방어력',pskill:'물리 스킬 피해 %',mskill:'정령 스킬 피해 %',critRes:'치명타 저항 %'});
/* 정령력으로 싸우는 장수 · 투사체 */
const SPIRIT_GEN={yeonhwa:1,wolha:1,yul:1};
const SPIRIT_PROJ={orb:1,foxfire:1,note:1,wind:1,magic:1};
function isSpiritGen(k){return !!SPIRIT_GEN[k]}
const GROW={
  tank:   {n:'탱커형',d:'체 위주 · 힘 다음',w:{vit:.40,str:.22,wis:.10,spi:.10,agi:.09,luk:.09}},
  bruiser:{n:'전사형',d:'힘·체 위주',w:{str:.32,vit:.26,agi:.14,spi:.12,luk:.09,wis:.07}},
  atk:    {n:'공격형',d:'힘·민 위주',w:{str:.36,agi:.24,spi:.14,luk:.12,vit:.09,wis:.05}},
  archer: {n:'궁수형',d:'힘·민·정 위주',w:{str:.34,agi:.22,spi:.18,luk:.12,vit:.09,wis:.05}},
  caster: {n:'술사형',d:'지·정 위주',w:{wis:.38,spi:.18,vit:.14,agi:.12,luk:.10,str:.08}},
  healer: {n:'치유형',d:'지·체·정 위주',w:{wis:.34,vit:.20,spi:.18,luk:.10,agi:.10,str:.08}},
};
const GEN_GROW={leon:'bruiser',danhwa:'tank',kasha:'tank',sera:'atk',seolhwa:'atk',elia:'atk',hayun:'archer',yeonhwa:'caster',wolha:'caster',yul:'healer'};
/* 처음 능력치(Lv1) — 주원 합 15, 다른 장수 10~15 */
const GEN_BASE_ST={
  leon:   {str:4,agi:2,vit:4,wis:1,spi:2,luk:2},   /* 15 */
  sera:   {str:4,agi:4,vit:1,wis:1,spi:2,luk:1},   /* 13 */
  yeonhwa:{str:1,agi:2,vit:1,wis:5,spi:3,luk:1},   /* 13 */
  hayun:  {str:3,agi:3,vit:1,wis:0,spi:3,luk:2},   /* 12 */
  yul:    {str:0,agi:1,vit:3,wis:4,spi:3,luk:1},   /* 12 */
  seolhwa:{str:4,agi:5,vit:1,wis:0,spi:1,luk:2},   /* 13 */
  danhwa: {str:4,agi:1,vit:6,wis:2,spi:1,luk:0},   /* 14 */
  wolha:  {str:0,agi:3,vit:1,wis:5,spi:2,luk:3},   /* 14 */
  elia:   {str:4,agi:3,vit:2,wis:3,spi:2,luk:0},   /* 14 */
  kasha:  {str:5,agi:2,vit:5,wis:0,spi:2,luk:1},   /* 15 */
};
function growOf(k){return GROW[GEN_GROW[k]||(isSpiritGen(k)?'caster':'atk')]}
function syncStats(k){const g=S.gens[k];if(!g||!g.stats)return;const T=Math.max(0,(g.lv-1)*STAT_PTS_PER_LV);const W_=growOf(k).w;
  const keys=STATS.map(s=>s.k);const raw=keys.map(s=>(W_[s]||0)*T);const fl=raw.map(Math.floor);let left=T-fl.reduce((a,b)=>a+b,0);
  raw.map((v,i)=>[v-fl[i],i]).sort((a,b)=>b[0]-a[0]).forEach(([r,i])=>{if(left>0&&W_[keys[i]]){fl[i]++;left--}});
  const B0=GEN_BASE_ST[k]||{};g.stats={};keys.forEach((s,i)=>g.stats[s]=fl[i]+(B0[s]||0));g.sp=0}
function syncAllStats(){if(!S||!S.gens)return;for(const k in S.gens)if(S.gens[k].stats)syncStats(k)}
const _genModsG=genMods;genMods=function(key){syncStats(key);return _genModsG(key)};
const _addGenExpG=addGenExp;addGenExp=function(key,n){const r=_addGenExpG(key,n);syncStats(key);return r};
const _joinGenG=joinGen;joinGen=function(key){const r=_joinGenG(key);syncStats(key);return r};
resetStats=function(){};
/* 물리/정령 공격력·방어력 나누기 */
const _genFinalEL=genFinal;genFinal=function(key,lvOverride){const f=_genFinalEL(key,lvOverride);
  const M=S.gens[key]&&!lvOverride?genMods(key):{};const v=n=>M[n]||0;const g=S.gens[key];
  const SM={};if(g&&!lvOverride)STATS.forEach(st=>addMods(SM,st.mods,g.stats[st.k]||0));
  const ap=1+v('atkPct')/100,base=f.atk/ap;
  f.patk=Math.round(base*(1+(v('atkPct')+v('patkPct'))/100)*10)/10;f.matk=Math.round(base*(1+(v('atkPct')+v('matkPct'))/100)*10)/10;
  f.spirit=isSpiritGen(key);f.atk=f.spirit?f.matk:f.patk;
  f.skillDmg=(f.skillDmg||0)+(f.spirit?v('mskill'):v('pskill'));
  const B=GEN[key];const itemDef=v('def')-(SM.def||0);
  f.mdef=Math.round((B.def+.3*(f.lv-1)+.6*itemDef+v('mdef'))*10)/10;f.critRes=Math.min(30,v('critRes'));return f};
const MDEF_F=c=>{const B=CLS[c];if(!B)return 1;if(SPIRIT_PROJ[B.proj]||B.heal)return 1.4;if(B.def>=6)return .7;return 1};
const _makeUnitEL=makeUnit;makeUnit=function(o){const u=_makeUnitEL(o);const s=o.stats||{};
  u.spirit=o.gen?(o.team===0?isSpiritGen(o.gen):(isSpiritGen(o.gen)||!!SPIRIT_PROJ[u.proj])):!!(SPIRIT_PROJ[u.proj]||(CLS[o.cls]&&CLS[o.cls].heal));
  u.mdef=s.mdef!==undefined?s.mdef:Math.round(u.def*(o.cls?MDEF_F(o.cls):1)*10)/10;u.critRes=s.critRes||0;return u};
/* 정령 공격은 정령방어력으로 막고, 운(치명타 저항)은 상대 치명타율을 깎음 */
const _damageEL=damage;damage=function(src,t,base,opt){if(!t||!src)return _damageEL(src,t,base,opt);
  const sw=src.spirit&&t.mdef!==undefined,d0=t.def,c0=src.crit;
  if(sw)t.def=t.mdef;if(t.critRes)src.crit=c0-t.critRes;
  try{return _damageEL(src,t,base,opt)}finally{if(sw)t.def=d0;if(t.critRes)src.crit=c0}};
/* 저장 데이터 정리 */
(function(){if(typeof S!=='undefined'&&S){if(S.cons&&S.cons.reset_stat){S.gold+=500*S.cons.reset_stat;S.cons.reset_stat=0}syncAllStats();saveGame()}
  if(CONS.reset_stat)delete CONS.reset_stat})();
/* 인물창: 전투 능력치 표시 */
(function(){const fm1=v=>(Math.round((v||0)*10)/10).toString();
  STAT_SHOW.splice(0,STAT_SHOW.length,['hp','체력',v=>Math.round(v)],['patk','물리공격력',fm1],['matk','정령력',fm1],['def','물리방어력',fm1],['mdef','정령방어력',fm1],
    ['cd','공격 간격',v=>v.toFixed(2)+'초'],['crit','치명타율',v=>v.toFixed(1)+'%'],['critDmg','치명타 피해',v=>Math.round(v)+'%'],['acc','적중',v=>Math.round(v)],['eva','회피',v=>Math.round(v)],
    ['cdr','재사용 감소',v=>fm1(v)+'%'],['spd','이동속도',v=>Math.round(v)],['rng','사거리',v=>Math.round(v)])})();
const _viewGenG=viewGen;viewGen=function(){const k=CT.gen;syncStats(k);let h=_viewGenG();const a=h.indexOf('<section class="card"><div class="ct">능력치');
  if(a<0)return h;const b=h.indexOf('</section>',a)+10;const g=S.gens[k],R=growOf(k);
  const rows=STATS.map(st=>`<div class="strow"><b>${st.name}</b><span class="val">${g.stats[st.k]||0}</span><small>${st.desc}</small><i class="gw" style="width:${Math.round((R.w[st.k]||0)*100)}%"></i></div>`).join('');
  const atkName=isSpiritGen(k)?'정령력으로 싸워요':'물리공격력으로 싸워요';
  h=h.replace(/>스킬 피해 \+/g,'>'+(isSpiritGen(k)?'정령':'물리')+' 스킬 피해 +');return h.slice(0,a)+`<section class="card"><div class="ct">능력치 <span class="pts">${R.n}</span> <span class="dim small">${R.d} · ${atkName}</span></div>${rows}</section>`+h.slice(b)};
(function(){const st=document.createElement('style');st.textContent=`.strow{position:relative}.strow .gw{position:absolute;left:0;bottom:0;height:2px;background:linear-gradient(90deg,#ffd24a,transparent);opacity:.7}`;document.head.appendChild(st)})();
/* 우리 편 병사(훈련장 병사) 체력·공격 ×0.7 — 장수는 그대로 */
const ALLY_TROOP_MUL=.7;
const _troopModsAT=troopMods;troopMods=function(t){const M=_troopModsAT(t);M.__ally=1;return M};
const _troopFinalAT=troopFinal;troopFinal=function(cls,lv,prof,sq,party,tier){const f=_troopFinalAT(cls,lv,prof,sq,party,tier);
  if(prof&&prof.__ally){f.hp=Math.round(f.hp*ALLY_TROOP_MUL);f.atk*=ALLY_TROOP_MUL;if(f.heal)f.heal*=ALLY_TROOP_MUL}return f};
