"use strict";
/* =====================================================================
   장비 v3 — 착용 레벨 · 옵션 범위/품질 · 난도 접두어 · 유니크/전설 개편 · 각성 · 지정 드랍 · 분해/강화/재련/각인
   · 아이템 레벨 = 떨어뜨린 전투의 적 레벨 (최대 120). 장수/병사 레벨이 착용 레벨보다 낮으면 못 낌
   · 「가벼운」 옵션: 착용 레벨 -2~-12 (아이템 레벨의 20%까지)
   · 옵션 값 = 능력 레벨에 비례하는 상한 × 품질(60~100%)
   · 난도 접두어: 숙련자 「정령의」(능력 +15레벨) · 마스터 「단군의」(+30) / 「정령의」. 착용 레벨은 그대로
   · 옵션 개수: 노멀 1~2 · 희귀 3~4 · 레어 4~5 (모두 무작위) · 유니크 6 (고유 3 + 무작위 3) · 전설 7 (고유 4 + 무작위 3) + 고유 효과
   · 레어 기본 수치: 무기 공격력·방어구 방어력의 기본 수치가 100~150%로 굴려짐 (높을수록 드묾) — 유니크·전설의 기본 수치는 100%
   · 각인: 같은 유니크/전설을 합쳐 좋은 값만 남기고 각성 ★+1 (★마다 고유 옵션 +4%, ★5에 고유 효과 강화)
   · 분해 → 정련석 · 강화 +1~+10 (기본 능력 +4%씩) · 재련 (무작위 옵션 수치/종류 다시)
   ===================================================================== */
const ILV_MAX=120,PLV_MAX=150;
const PRE=[null,{n:'정령의',add:15,c:'#7fd6ff'},{n:'단군의',add:30,c:'#ffd54a'}];
const clampI=l=>Math.max(1,Math.min(ILV_MAX,Math.round(l||1)));
MOD_NAME.reqDown='착용 레벨 -';
AFF_BY.reqDown=['reqDown','wac',0,0,0,'가벼운','깃털'];
const rollQ=lo=>lo+(1-lo)*Math.random();
function affMax(k,plv){const A=AFF_BY[k];return A?A[2]+A[3]*plv:0}
function lightCap(ilvl){return Math.min(12,Math.max(2,Math.round(ilvl*.2)))}
function decOf(k,V){const A=AFF_BY[k];if(A&&k!=='reqDown')return A[4];if(V===undefined)return 0;return V<1?2:Number.isInteger(V)?0:1}
function rnd_(v,d){const p=Math.pow(10,d);return Math.max(d?1/p:1,Math.round(v*p)/p)}
function randVal(k,q,plv,ilvl){if(k==='reqDown')return Math.max(1,Math.round(lightCap(ilvl)*q));return rnd_(affMax(k,plv)*q,decOf(k))}
const GEN_S=l=>1+.03*l;
const DAMP=/^(rangePct|spd|eva|dmgRed|cdr|ultCdr|aspd|lowHpRed|proc|squadSpd|threatDn|defPct)/;
function fixScale(k,plv){if(/Rank$/.test(k))return 1;const A=AFF_BY[k];const r=A&&A[3]>0?(A[2]+A[3]*plv)/(A[2]+A[3]*30):GEN_S(plv)/GEN_S(30);return DAMP.test(k)?Math.sqrt(r):r}
function fixVal(k,V,q,plv,star){if(/Rank$/.test(k))return V;return rnd_(V*fixScale(k,plv)*q*(1+.04*(star||0)),decOf(k,V))}
function sigKeys(T){const ks=Object.keys(T.fixed);if(T.grade>=5){const r=ks.filter(k=>/Rank$/.test(k)).slice(0,1),o=ks.filter(k=>!/Rank$/.test(k));return o.slice(0,4-r.length).concat(r)}return ks.slice(0,3)}
function slotCh(slot){return slot==='weapon'?'w':slot==='armor'?'a':'c'}
function affPool(slot,type,ilvl,grade,ex){const s=slotCh(slot);
  return AFFIX.filter(a=>a[1].includes(s)&&(a[0]!=='rangePct'||slot!=='weapon'||RANGED_W[type])&&(!/Rank$/.test(a[0])||(ilvl>=6&&grade>=2))&&!ex.includes(a[0]))}
function rollRand(slot,type,n,ilvl,grade,ex){ex=ex||[];let pool=affPool(slot,type,ilvl,grade,ex);const out=[];let light=ex.includes('reqDown');
  for(let i=0;i<n;i++){if(!light&&ilvl>=8&&Math.random()<.1){out.push(['reqDown',rollQ(.6)]);light=true;continue}
    if(!pool.length)break;const A=rnd(pool);out.push([A[0],rollQ(.6)]);pool=pool.filter(x=>x!==A)}return out}

/* ---------- 전설 고유 효과 ---------- */
const LFX={
  sun:{n:'해의 불꽃',d:s=>`일반 공격 6번마다 주변에 화염 폭발 (공격력 ${s?180:120}%)`},
  thunder:{n:'하늘 벼락',d:s=>`치명타 때 ${s?40:25}% 확률로 벼락 — 대상과 주변 2명에게 공격력 150%`},
  frost:{n:'서리꽃',d:s=>`일반 공격 8번마다 주변 적을 ${s?2.5:1.5}초 얼림`},
  behead:{n:'참수',d:s=>`체력 30% 아래 적을 칠 때 ${s?22:15}% 확률로 즉사 (보스는 추가 피해)`},
  gale:{n:'질풍',d:s=>`적을 쓰러뜨리면 4초 동안 공격 속도 +${s?45:30}% · 이동 +20%`},
  spirit:{n:'영력 폭발',d:s=>`필살기를 쓰면 주변 적에게 공격력 ${s?375:250}% 폭발`},
  song:{n:'천상의 가락',d:s=>`15초마다 주변 아군 체력 ${s?12:8}% 회복 · 4초 공격 +10%`},
  unyield:{n:'불굴',d:s=>`쓰러질 피해를 한 번 버티고 체력 ${s?45:30}% 회복 (90초에 한 번)`},
  wind:{n:'바람걸음',d:s=>`공격을 피하면 2초 동안 이동·공격 속도 +${s?40:25}%`},
  ward:{n:'영기 보호막',d:s=>`필살기를 쓰면 6초 동안 받는 피해 -${s?45:30}%`},
  crow:{n:'삼족오의 축복',d:s=>`필살기를 쓰면 5초 동안 공격력 +${s?38:25}%`},
  spring:{n:'생명의 샘',d:s=>`체력이 40% 아래로 떨어지면 체력 ${s?45:30}% 회복 (60초에 한 번)`},
  mark:{n:'사냥꾼의 표식',d:s=>`치명타를 맞힌 적은 4초 동안 받는 피해 +${s?18:12}%`}};
function lfxFor(T){const f=T.fixed;
  if(T.slot==='weapon'){if(f.procFire)return'sun';if(f.procLight)return'thunder';if(f.procFrost)return'frost';if(T.type==='flute'||f.healBonus||(f.allAtk||0)>=3)return'song';
    if((f.skillDmg||0)>=15||T.type==='fan'||T.type==='brush')return'spirit';if(f.execute||(f.critDmg||0)>=20)return'behead';return'gale'}
  if(T.slot==='armor'){if(T.type==='cloth')return'ward';if((f.eva||0)>=6||(f.spd||0)>=8)return'wind';return'unyield'}
  if(f.ultCdr||f.allRank)return'crow';if(f.crit||f.critDmg||f.atkPct)return'mark';return'spring'}

/* ---------- 만들기 · 다시 계산 ---------- */
const optN=g=>g===1?1+(Math.random()<.5?1:0):g===2?3+(Math.random()<.5?1:0):g===3?4+(Math.random()<.5?1:0):0;
const rollBq=()=>{const r=Math.random();return Math.round((1+.5*r*r)*100)/100};
const bqKey=d=>d.slot==='weapon'?'atk':d.slot==='armor'?'def':null;
function recalc(d){d.plv=Math.min(PLV_MAX,d.ilvl+(PRE[d.pre]?PRE[d.pre].add:0));
  const B=itemBase(d.slot,d.type,d.plv);const em=1+.04*(d.enh||0);const mods={};
  const bk=d.bq>1?bqKey(d):null;for(const k in B.mods)mods[k]=d.slot==='acc'?Math.round(B.mods[k]*em*10)/10:Math.round(B.mods[k]*em*(k===bk?d.bq:1));
  if(d.uniq&&ITEMS[d.uniq]){const T=ITEMS[d.uniq];for(const k in d.fq)if(T.fixed[k]!==undefined)addMod(mods,k,fixVal(k,T.fixed[k],d.fq[k],d.plv,d.star))}
  let light=0;for(const [k,q] of d.ra){const v=randVal(k,q,d.plv,d.ilvl);if(k==='reqDown')light+=v;else addMod(mods,k,v)}
  d.mods=mods;d.req=Math.max(1,d.ilvl-light);d.base=B.name;
  let core;const a=d.ra.map(x=>x[0]);
  if(d.uniq&&ITEMS[d.uniq])core=ITEMS[d.uniq].name;else if(d.grade>=3)core=d.core||B.name;
  else if(d.grade===2&&a.length>1)core=`${AFF_BY[a[1]][6]}의 ${AFF_BY[a[0]][5]} ${B.name}`;else if(a.length)core=`${AFF_BY[a[0]][5]} ${B.name}`;else core=B.name;
  d.name=(PRE[d.pre]?PRE[d.pre].n+' ':'')+core+(d.enh?` +${d.enh}`:'');d.aff=a;
  if(d.slot==='acc'&&!d.uniq&&ACC_KINDS[d.type])d.icon=ACC_KINDS[d.type].icon;return d}
makeItem=function(slot,type,grade,ilvl){ilvl=clampI(ilvl);
  const d={v3:1,slot,type,grade,ilvl,pre:0,star:0,enh:0,ra:rollRand(slot,type,optN(grade),ilvl,grade),dyn:true,price:Math.round((40+18*ilvl)*[0,1,2,4,8,12][grade]/10)*10};
  if(grade>=3)d.core=`${rnd(RARE_A)} ${rnd(RARE_B[slot])}`;if(grade===3&&slot!=='acc')d.bq=rollBq();return recalc(d)};
makeSpecial=function(id,ilvl){const T=ITEMS[id];ilvl=clampI(ilvl);const fq={};sigKeys(T).forEach(k=>fq[k]=rollQ(.85));
  const d={v3:1,slot:T.slot,type:T.type,grade:T.grade,ilvl,pre:0,star:0,enh:0,fq,ra:rollRand(T.slot,T.type,3,Math.max(ilvl,8),T.grade,Object.keys(fq)),o7:1,
    uniq:id,special:true,dyn:true,price:0,desc:T.desc,icon:T.icon};
  if(T.grade>=5)d.lfx=lfxFor(T);return recalc(d)};
function applyPre(d){const t=(typeof W!=='undefined'&&W&&W.tier)||0;const r=Math.random();
  if(t===1&&r<.25)d.pre=1;else if(t===2)d.pre=r<.2?2:r<.5?1:0;if(d.pre)recalc(d);return d}
function saveDef(id){if(S.dyn)S.dyn[id]=ITEMS[id]}

/* ---------- 저장 데이터 옮기기 ---------- */
function mig3(d){if(!d||d.v3)return d;try{
  if(d.uniq&&ITEMS[d.uniq]&&ITEMS[d.uniq].fixed)return makeSpecial(d.uniq,d.ilvl||10);
  if(d.special)return d;
  const ilvl=clampI(d.ilvl);const B=itemBase(d.slot,d.type,ilvl);
  const ra=(d.aff||[]).filter(k=>AFF_BY[k]).map(k=>{const m=affMax(k,ilvl);const v=(d.mods[k]||0)-(B.mods[k]||0);return[k,Math.max(.6,Math.min(1,m?v/m:.8))]});
  const n={v3:1,slot:d.slot,type:d.type,grade:d.grade,ilvl,pre:0,star:0,enh:0,ra,dyn:true,price:d.price||0};if(d.grade>=3)n.core=d.name;return recalc(n)}catch(e){console.error(e);return d}}
(function(){if(typeof S==='undefined'||!S)return;S.ore=S.ore||0;
  if(S.dyn)for(const id in S.dyn){const n=mig3(S.dyn[id]);S.dyn[id]=n;ITEMS[id]=n;
    /* 예전 유니크·전설(무작위 2개)에 무작위 옵션 하나 더 */
    try{if(n&&n.v3&&n.uniq&&!n.o7){n.o7=1;if(n.ra.length<3){const ex=n.ra.map(x=>x[0]).concat(Object.keys(n.fq||{}));const r=rollRand(n.slot,n.type,1,Math.max(n.ilvl,8),n.grade,ex);if(r.length){n.ra.push(r[0]);recalc(n)}}}}catch(e){console.error(e)}}
  S.inv.forEach(i=>{const T=ITEMS[i.id];if(T&&T.fixed&&!T.dyn){const nid=registerItem(makeSpecial(i.id,partyIlvl()));i.id=nid}});
  if(!S.shopStock||S.shopStock.some(d=>!d.v3))refreshShop();saveGame()})();

/* ---------- 떨어뜨리기: 보스 0~3레벨 높게 · 난도 접두어 · 지정 드랍 ---------- */
const _rollDropG3=rollDrop;rollDrop=function(ilvl,boss){if(boss)ilvl+=Math.random()*4|0;const id=_rollDropG3(clampI(ilvl),boss);const d=ITEMS[id];
  if(d&&d.v3){applyPre(d);saveDef(id)}return id};
function hashS(s){let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h}
/* 보스 지정 드랍: 보스와 어울리는 아이템을 손으로 짝지음 (표에 없는 보스 전투는 자동 배정) */
const SIG_ITEM={a1_7:'a_leather4',a1_10:'w_gsword5',a2_7:'w_spear6',a2_10:'a_cloth8',a3_4:'x_tbow',a3_6:'x_frost',a3_7:'r_tclaw',a3_9:'x_tarmor',a3_10:'r_sangun',
  a4_4:'x4_bow',a4_7:'x4_fan',a4_9:'r4_bell',a4_10:'x4_robe',a5_3:'x5_spear',a5_6:'x5_bow',a5_7:'x5_fan',a5_9:'x5_flute',a5_10:'x5_scale',
  a6_5:'x6_bronze',a6_6:'x6_boarclub',a6_7:'x6_maskfan',a6_10:'x6_galsword',a7_4:'x7_satba',a7_6:'x7_hairpin',a7_7:'x7_buyeocoat',a7_8:'r_mirror',a7_9:'x7_daesobow',a7_10:'x7_ironhorn',
  a8_3:'x8_redfans',a8_6:'x8_ratknife',a8_10:'x8_shadowclaw',a9_10:'x9_ironji',c1_10:'x10_ironhelm',s1_remnant:'x10_whitecloak'};
function sigOf(bid){const d=BATTLES[bid];if(!d||d.win!=='boss')return null;const leg=typeof ACT_BOSS!=='undefined'&&ACT_BOSS.has(bid);
  if(SIG_ITEM[bid]&&ITEMS[SIG_ITEM[bid]])return{id:SIG_ITEM[bid],p:ITEMS[SIG_ITEM[bid]].grade>=5?.06:.12};
  const pool=Object.keys(ITEMS).filter(k=>ITEMS[k].fixed&&!ITEMS[k].dyn&&ITEMS[k].grade===(leg?5:4)).sort();if(!pool.length)return null;
  return{id:pool[hashS(bid)%pool.length],p:leg?.06:.12}}
/* 지정 드랍이 나오면: 그 전투에 나간 장수 한 명이 쓸 수 있는 같은 등급 무기·방어구도 하나 함께 */
function sigCompanion(grade,not){const G=(W&&W.gens?W.gens.map(u=>u.gen):PARTY.slice()).filter(k=>GEN[k]).sort(()=>Math.random()-.5);
  for(const k of G){const g=GEN[k];const pool=Object.keys(ITEMS).filter(id=>{const it=ITEMS[id];return it.fixed&&!it.dyn&&it.grade===grade&&id!==not&&
      ((it.slot==='weapon'&&(it.type===g.wtype||it.type===g.wtype2))||(it.slot==='armor'&&it.type===g.atype))});if(pool.length)return{id:rnd(pool),who:k}}return null}
const _rollLootG3=rollLoot;rollLoot=function(rep,lv,first,side,boss){_rollLootG3(rep,lv,first,side,boss);
  try{const sg=W&&sigOf(W.bid);if(sg&&Math.random()<sg.p){const d=applyPre(makeSpecial(sg.id,lv+(Math.random()*4|0)));const id=registerItem(d);_grantItemL(id);
    rep.drops.push(`★지정 드랍 [${GRADE[d.grade]}] ${d.name}`);(rep.loot=rep.loot||[]).push(id);
    const c=sigCompanion(d.grade,sg.id);if(c){const d2=applyPre(makeSpecial(c.id,lv+(Math.random()*4|0)));const id2=registerItem(d2);_grantItemL(id2);
      rep.drops.push(`★함께 드랍 [${GRADE[d2.grade]}] ${d2.name} (${GEN[c.who].name}용)`);rep.loot.push(id2)}}}catch(e){console.error(e)}};
const _updateHudG3=updateHud;updateHud=function(...a){const r=_updateHudG3(...a);try{const sg=W&&sigOf(W.bid);const o=$('objtxt');
  if(sg&&o&&!o.querySelector('.sigd'))o.insertAdjacentHTML('beforeend',`<br><span class="sigd" style="color:${GRADE_COLOR[ITEMS[sg.id].grade]}">지정 드랍: ${esc(ITEMS[sg.id].name)} (${Math.round(sg.p*100)}%)</span>`)}catch(e){}return r};

/* ---------- 착용 레벨 ---------- */
const canEquipLvT=canEquip;canEquip=function(key,id){if(!canEquipLvT(key,id))return false;const it=ITEMS[id],g=S.gens[key];return!(it&&it.req&&g&&g.lv<it.req)};
const canEquipTroopLvT=canEquipTroop;canEquipTroop=function(t,id){if(!canEquipTroopLvT(t,id))return false;const it=ITEMS[id];return!(it&&it.req&&t.lv<it.req)};
function lockRows(list,lv){return list.map(i=>{const it=ITEMS[i.id];return`<button class="pkrow g3lock" disabled>${iconHTML(i.id,36)}<span><b style="color:${GRADE_COLOR[it.grade]}">${esc(it.name)}</b>
  <span class="tag" style="color:#ff8080">Lv${it.req} 필요 (지금 ${lv})</span><small>${esc(modText(it.mods))}</small></span></button>`}).join('')}
function addLocked(rows){if(!rows)return;const L=$('modalBox').querySelector('.list');if(!L)return;L.insertAdjacentHTML('beforeend',`<div class="dim small" style="margin:6px 0 2px">레벨이 모자란 장비</div>`+rows)}
const _openPickerG3=openPicker;openPicker=function(k,slot){_openPickerG3(k,slot);try{const want=slot.startsWith('acc')?'acc':slot;const g=S.gens[k];
  const l=S.inv.filter(i=>{const it=ITEMS[i.id];return it&&it.slot===want&&canEquipLvT(k,i.id)&&!canEquip(k,i.id)&&!equippedBy(i.uid)});addLocked(l.length&&lockRows(l,g.lv))}catch(e){console.error(e)}};
const _openTroopPickerG3=openTroopPicker;openTroopPicker=function(t,slot){_openTroopPickerG3(t,slot);try{
  const l=S.inv.filter(i=>{const it=ITEMS[i.id];return it&&it.slot===slot&&canEquipTroopLvT(t,i.id)&&!canEquipTroop(t,i.id)&&!equippedBy(i.uid)});addLocked(l.length&&lockRows(l,t.lv))}catch(e){console.error(e)}};

/* ---------- 설명 (범위 · 품질) ---------- */
function qInfo(q,lo){const z=(q-lo)/(1-lo);return z>=.95?['✦완벽','#ffd54a']:z>=.75?['최상','#ff9f5a']:z>=.5?['상','#8fd0ff']:z>=.25?['중','#cfcfcf']:['하','#8a8a8a']}
function affLine(k,v,lo,hi,q,qlo,mark){const [ql,qc]=qInfo(q,qlo);const nm=MOD_NAME[k]||k;
  const txt=k==='reqDown'?`착용 레벨 -${v}`:`${nm} +${v}`;
  return`<i class="g3a${/적중 시|피격 시|랭크/.test(nm)?' sk':''}">${mark}${esc(txt)} <em>(${lo}~${hi})</em> <b style="color:${qc}">${ql}</b></i>`}
function itemBody3(it){const T=it.uniq&&ITEMS[it.uniq];const out=[];
  if(T)for(const k in it.fq){const V=T.fixed[k];if(V===undefined)continue;const v=fixVal(k,V,it.fq[k],it.plv,it.star);
    if(/Rank$/.test(k)){out.push(`<i class="g3a sk">◆ ${esc((MOD_NAME[k]||k)+' +'+v)}</i>`);continue}
    out.push(affLine(k,v,fixVal(k,V,.85,it.plv,it.star),fixVal(k,V,1,it.plv,it.star),it.fq[k],.85,'◆ '))}
  for(const [k,q] of it.ra){const v=randVal(k,q,it.plv,it.ilvl);if(/Rank$/.test(k)){out.push(`<i class="g3a sk">• ${esc((MOD_NAME[k]||k)+' +'+v)}</i>`);continue}
    out.push(affLine(k,v,randVal(k,.6,it.plv,it.ilvl),randVal(k,1,it.plv,it.ilvl),q,.6,'• '))}
  if(it.lfx&&LFX[it.lfx]){const s=(it.star||0)>=5;out.push(`<i class="g3fx">✸ ${LFX[it.lfx].n}${s?' (각성)':''} — ${esc(LFX[it.lfx].d(s))}</i>`)}
  return out.join('')}
const _itemRowG3=itemRowHTML;itemRowHTML=function(it,btn,id){if(!it||!it.v3)return _itemRowG3(it,btn,id);
  const ty=it.slot==='weapon'?WTYPES[it.type].name:it.slot==='armor'?ATYPES[it.type].name:(ACC_KINDS[it.type]?ACC_KINDS[it.type].name:'장신구');
  const ic=id?iconHTML(id,36):(()=>{const c=it.icon||(it.slot==='weapon'?['icons_w',WCOL[it.type],Math.min(4,it.grade-1)]:it.slot==='armor'?['icons_a',Math.min(4,it.grade-1),AROW[it.type]]:null);return c?iconHTML(c,36):''})();
  const P=PRE[it.pre];const nm=P?`<span style="color:${P.c};text-shadow:0 0 6px ${P.c}">${P.n}</span> ${esc(it.name.slice(P.n.length+1))}`:esc(it.name);
  const base=['atk','hp','def'].filter(k=>it.mods[k]!==undefined&&!(it.fq&&it.fq[k]!==undefined)).map(k=>`${MOD_NAME[k]} ${it.mods[k]}`);
  if(it.slot==='acc'){const K=ACC_KINDS[it.type];if(K&&it.mods[K.imp[0]]!==undefined&&!(it.fq&&it.fq[K.imp[0]]!==undefined))base.push(`${MOD_NAME[K.imp[0]]} +${itemBase('acc',it.type,it.plv).mods[K.imp[0]]}`)}
  const stars=it.uniq?`<span class="g3st">${'★'.repeat(it.star||0)}${'☆'.repeat(5-(it.star||0))}</span>`:'';
  return`<div class="irow itemx" style="--gc:${GRADE_COLOR[it.grade]}">${ic}<span class="ix"><b style="color:${GRADE_COLOR[it.grade]}">${nm}</b> ${stars}
    <span class="tag">${GRADE[it.grade]} ${ty} · 착용 Lv${it.req}${it.req<it.ilvl?` (원래 ${it.ilvl})`:''}${it.pre?` · 능력 Lv${it.plv}`:''}</span>
    <small>${esc(base.join(' · '))}${it.enh?` <span style="color:#9fffb0">(강화 +${it.enh})</span>`:''}${it.bq>1.005?` <b style="color:${it.bq>=1.35?'#ffb43a':it.bq>=1.2?'#9fffb0':'#cfd8e0'}">기본 수치 ${Math.round(it.bq*100)}%</b>`:''}${it.grade>=3&&!it.uniq?` · ${esc(it.base)}`:''}</small><span class="affs g3affs">${itemBody3(it)}</span>${it.desc?`<small class="dim">${esc(it.desc)}</small>`:''}</span>${btn||''}</div>`};
gearCellHTML=function(i){const it=ITEMS[i.id];if(!it)return'';const by=equippedBy(i.uid);const P=it.v3&&PRE[it.pre];
  return`<button class="gcell${P?' g3pre':''}" data-uid="${i.uid}" style="--gc:${GRADE_COLOR[it.grade]};${P?`--pc:${P.c}`:''}" aria-label="${esc(it.name)}">${iconHTML(i.id,40)}
    ${it.ilvl?`<i class="gl">${it.req||it.ilvl}</i>`:''}${it.enh?`<i class="genh">+${it.enh}</i>`:''}${it.star?`<i class="gst">★${it.star}</i>`:''}${by?`<i class="ge" title="${esc(ownerName(by[0]))}">E</i>`:''}</button>`};

/* ---------- 정련석 · 분해 · 강화 · 재련 · 각인 ---------- */
const ORE_G=[0,1,2,4,10,20];
function fsfx(k,fb){try{sfx(typeof SFXS!=='undefined'&&SFXS['forge_'+k]?'forge_'+k:fb)}catch(e){}if(typeof forgeSay==='function')forgeSay(k)}
function enhCost(it){const n=it.enh||0;return{gold:Math.round((30+8*it.ilvl)*(n+1)*[1,1,1.2,1.5,2,2.5][it.grade]/10)*10,ore:Math.ceil((n+1)*(1+it.grade*.5))}}
function disOre(it){let o=Math.round(ORE_G[it.grade]*(1+it.ilvl/40));for(let n=0;n<(it.enh||0);n++)o+=Math.floor(Math.ceil((n+1)*(1+it.grade*.5))/2);return Math.max(1,o)}
function refCost(it,kind){return kind==='kind'?{gold:Math.round((40+10*it.ilvl)/10)*10,ore:4+2*it.grade}:{gold:Math.round((20+5*it.ilvl)/10)*10,ore:2+it.grade}}
function fuseCost(it){return{gold:Math.round((200+20*it.ilvl)/10)*10,ore:0}}
const canPay=c=>S.gold>=c.gold&&(S.ore||0)>=c.ore;
function pay(c){S.gold-=c.gold;S.ore=(S.ore||0)-c.ore}
const costTxt=c=>`💰${c.gold}${c.ore?` · 🔹${c.ore}`:''}`;
function removeItem(uid){const i=S.inv.find(x=>x.uid===uid);if(!i)return;S.inv=S.inv.filter(x=>x.uid!==uid);if(S.dyn&&S.dyn[i.id]&&!S.inv.some(x=>x.id===i.id)){delete S.dyn[i.id]}}
let G3_TGT=null;
function g3Close(){if(G3_TGT){if(typeof FG!=='undefined'){FG.act=null;if(!S.inv.some(x=>x.uid===FG.sel))FG.sel=null}keepScroll(renderCastle);return}hide('modal');if(scene!=='battle'&&typeof renderCastle==='function')keepScroll(renderCastle)}
let G3_BOX=null;
function g3Modal(title,body,uid){const box=G3_BOX=G3_TGT?$(G3_TGT):$('modalBox');const i=S.inv.find(x=>x.uid===uid);const it=i&&ITEMS[i.id];
  box.innerHTML=`<div class="picker g3m"><h3>${title}</h3><div class="dim small">보유: 💰${S.gold} · 🔹정련석 ${S.ore||0}</div>${it?itemRowHTML(it,'',i.id):''}${body}<div class="btnrow"><button id="g3x">${G3_TGT?'← 뒤로':'닫기'}</button></div></div>`;
  if(!G3_TGT)show('modal');$('g3x').onclick=g3Close;if(typeof g3Hook==='function')g3Hook(box)}
function openG3(kind,uid){const i=S.inv.find(x=>x.uid===uid);if(!i)return;const it=ITEMS[i.id];if(!it||!it.v3)return;
  if(kind==='dis'){const o=disOre(it);g3Modal('분해',`<div class="g3txt">부수면 <b>🔹정련석 ${o}개</b>를 얻어요.${it.grade>=4?' <b style="color:#ff8080">되돌릴 수 없는 '+GRADE[it.grade]+' 장비예요.</b>':''}</div><div class="btnrow"><button id="g3go" class="g3main">분해하기</button></div>`,uid);
    $('g3go').onclick=()=>{if(equippedBy(uid))return;removeItem(uid);S.ore=(S.ore||0)+o;fsfx('dis','axechop');saveGame();toast(`🔹정련석 +${o}`);g3Close()};return}
  if(kind==='enh'){const c=enhCost(it);const max=(it.enh||0)>=10;
    const nx=max?null:recalc({...it,ra:it.ra,fq:it.fq,enh:(it.enh||0)+1});
    const diff=nx?['atk','hp','def'].concat(it.slot==='acc'?[ACC_KINDS[it.type].imp[0]]:[]).filter(k=>it.mods[k]!==undefined).map(k=>`${MOD_NAME[k]} ${it.mods[k]} → <b style="color:#9fffb0">${nx.mods[k]}</b>`).join(' · '):'';
    g3Modal(`강화 +${it.enh||0} → +${Math.min(10,(it.enh||0)+1)}`,`<div class="g3txt">${max?'최고 강화(+10)예요.':`기본 능력이 4%씩 올라요. 실패는 없어요.<br>${diff}<br>비용 ${costTxt(c)}`}</div>
      <div class="btnrow"><button id="g3go" class="g3main" ${max||!canPay(c)?'disabled':''}>강화하기</button></div>`,uid);
    if(!max)$('g3go').onclick=()=>{if(!canPay(c))return;pay(c);it.enh=(it.enh||0)+1;recalc(it);saveDef(i.id);saveGame();fsfx('enh','armorclank');openG3('enh',uid)};return}
  if(kind==='ref'){const cv=refCost(it,'val'),ck=refCost(it,'kind');
    const rows=it.ra.map(([k,q],n)=>{const v=randVal(k,q,it.plv,it.ilvl);const [ql,qc]=qInfo(q,.6);const nm=k==='reqDown'?`착용 레벨 -${v}`:`${MOD_NAME[k]||k} +${v}`;
      return`<div class="g3ref"><span>${esc(nm)} <b style="color:${qc}">${ql}</b></span><button data-r="val" data-n="${n}" ${canPay(cv)&&!/Rank$/.test(k)?'':'disabled'}>⟳ 수치 ${costTxt(cv)}</button><button data-r="kind" data-n="${n}" ${canPay(ck)?'':'disabled'}>🎲 종류 ${costTxt(ck)}</button></div>`}).join('');
    g3Modal('재련',`<div class="g3txt">무작위 옵션 하나를 다시 굴려요. <b>수치</b>는 같은 옵션의 값만, <b>종류</b>는 옵션 자체를 바꿔요. 값이 내려갈 수도 있어요.${it.uniq?'<br>◆ 고유 옵션은 재련할 수 없어요 (각인으로 올려요).':''}</div>${rows||'<div class="dim">무작위 옵션이 없어요.</div>'}`,uid);
    G3_BOX.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const kind=b.dataset.r,n=+b.dataset.n;const c=refCost(it,kind);if(!canPay(c))return;pay(c);
      if(kind==='val')it.ra[n]=[it.ra[n][0],rollQ(.6)];
      else{const ex=it.ra.filter((_,j)=>j!==n).map(x=>x[0]).concat(Object.keys(it.fq||{}),[it.ra[n][0]]);const r=rollRand(it.slot,it.type,1,Math.max(it.ilvl,8),it.grade,ex);if(r.length)it.ra[n]=r[0]}
      recalc(it);saveDef(i.id);saveGame();fsfx('ref','bell');openG3('ref',uid)});return}
  if(kind==='fuse'){const mats=S.inv.filter(x=>x.uid!==uid&&ITEMS[x.id]&&ITEMS[x.id].uniq===it.uniq&&!equippedBy(x.uid));const c=fuseCost(it);
    const opts=mats.map(x=>{const m=ITEMS[x.id];return`<label class="g3mat"><input type="radio" name="g3m" value="${x.uid}">${itemRowHTML(m,'',x.id)}</label>`}).join('');
    g3Modal('각인',`<div class="g3txt">같은 장비를 재료로 먹여요.<br>· 능력 레벨이 높은 쪽의 레벨·접두어를 남겨요<br>· ◆ 고유 옵션은 하나씩 비교해 좋은 값만 남겨요<br>· 재료의 무작위 옵션 하나를 옮겨 붙일 수 있어요<br>· 각성 ★ +1 (최대 ★5, ★마다 고유 옵션 +4%${it.lfx?', ★5에 고유 효과 강화':''})<br>비용 ${costTxt(c)}</div>
      ${opts?`<div class="list">${opts}</div><div class="g3txt" id="g3tr"></div><div class="btnrow"><button id="g3go" class="g3main" disabled>각인하기</button></div>`:'<div class="dim">재료로 쓸 같은 장비가 없어요 (장착 중인 것은 빼야 해요).</div>'}`,uid);
    const box=G3_BOX;let mu=null;
    const showTr=()=>{const m=mu&&ITEMS[(S.inv.find(x=>x.uid===mu)||{}).id];if(!m){$('g3tr').innerHTML='';return}
      const nm=([k,q])=>k==='reqDown'?`착용 레벨 -${randVal(k,q,m.plv,m.ilvl)}`:`${MOD_NAME[k]||k} +${randVal(k,q,m.plv,m.ilvl)}`;
      const nt=([k,q])=>k==='reqDown'?`착용 레벨 -${randVal(k,q,it.plv,it.ilvl)}`:`${MOD_NAME[k]||k} +${randVal(k,q,it.plv,it.ilvl)}`;
      $('g3tr').innerHTML=`옮겨 붙일 옵션: <select id="g3from"><option value="-1">옮기지 않음</option>${m.ra.map((r,n)=>`<option value="${n}">${esc(nm(r))}</option>`).join('')}</select>
        → 바꿀 자리: <select id="g3to">${it.ra.map((r,n)=>`<option value="${n}">${esc(nt(r))}</option>`).join('')}</select>`;
      $('g3go').disabled=!canPay(c)};
    box.querySelectorAll('input[name=g3m]').forEach(r=>r.onchange=()=>{mu=+r.value;showTr()});
    if($('g3go'))$('g3go').onclick=()=>{const mi=S.inv.find(x=>x.uid===mu);const m=mi&&ITEMS[mi.id];if(!m||!canPay(c))return;pay(c);
      const from=+($('g3from')||{}).value,to=+($('g3to')||{}).value;
      if(m.plv>it.plv){it.ilvl=m.ilvl;it.pre=m.pre}
      for(const k in it.fq)if(m.fq&&m.fq[k]!==undefined)it.fq[k]=Math.max(it.fq[k],m.fq[k]);
      if(from>=0&&m.ra[from]&&it.ra[to]){const k=m.ra[from][0];const dupAt=it.ra.findIndex((r,j)=>j!==to&&r[0]===k);if(dupAt<0&&!(it.fq&&it.fq[k]!==undefined))it.ra[to]=[k,m.ra[from][1]]}
      it.star=Math.min(5,(it.star||0)+1);it.enh=Math.max(it.enh||0,m.enh||0);
      removeItem(mu);recalc(it);saveDef(i.id);saveGame();fsfx('fuse','lvup');toast(`각인 완료 — ★${it.star}`);openG3('fuse',uid)};return}}
const _gearTipG3=gearTip;gearTip=function(uid,anchor,pinned){_gearTipG3(uid,anchor,pinned);const t=$('gtip');if(!pinned||!t)return;
  const inv=S.inv.find(i=>i.uid===uid);const it=inv&&ITEMS[inv.id];if(!it||!it.v3)return;
  const dup=it.uniq?S.inv.filter(i=>i.uid!==uid&&ITEMS[i.id]&&ITEMS[i.id].uniq===it.uniq&&!equippedBy(i.uid)).length:0;
  t.insertAdjacentHTML('beforeend',`<div class="g3act"><button data-g3="enh">강화${it.enh?` +${it.enh}`:''}</button><button data-g3="ref">재련</button>${it.uniq?`<button data-g3="fuse" ${dup?'':'disabled'}>각인${dup?` (${dup})`:''}</button>`:''}<button data-g3="dis" ${equippedBy(uid)?'disabled':''}>분해</button></div>`);
  t.querySelectorAll('[data-g3]').forEach(b=>b.onclick=e=>{e.stopPropagation();hideGearTip();if(typeof openForge==='function')openForge(uid,b.dataset.g3);else openG3(b.dataset.g3,uid)});
  const r=t.getBoundingClientRect();if(r.bottom>innerHeight-6)t.style.top=Math.max(6,innerHeight-r.height-6)+'px'};
/* 가방 머리: 정련석 · 일괄 분해 */
const _viewBagG3=viewBag;viewBag=function(){const h=_viewBagG3();
  return h.replace(/<div class="ct">장비 \((\d+)\)/,(m,n)=>`<div class="ct">장비 (${n}) <span class="g3ore">🔹정련석 ${S.ore||0}</span> <button class="mini" data-g3bulk="1">노멀 일괄 분해</button> <button class="mini" data-g3bulk="2">희귀 이하 일괄 분해</button>`)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-g3bulk]');if(!b)return;e.stopPropagation();const g=+b.dataset.g3bulk;
  const L=S.inv.filter(i=>{const it=ITEMS[i.id];return it&&it.v3&&it.grade<=g&&!equippedBy(i.uid)});if(!L.length){toast('분해할 장비가 없어요');return}
  let o=0;L.forEach(i=>{o+=disOre(ITEMS[i.id]);removeItem(i.uid)});S.ore=(S.ore||0)+o;fsfx('dis','axechop');saveGame();toast(`${L.length}개 분해 — 🔹정련석 +${o}`);keepScroll(renderCastle)},true);

/* ---------- 전설 고유 효과: 전투 ---------- */
function lfxOfUnit(u){if(!u||!u.isGen||u.team!==0)return null;if(u._lk===u.gen)return u._lf;u._lk=u.gen;u._lc=u._lc||{};const g=S.gens[u.gen];const F={};
  if(g&&g.eq)for(const s in g.eq){const it=itemOf(g.eq[s]);if(it&&it.lfx)F[it.lfx]=Math.max(F[it.lfx]||0,(it.star||0)>=5?2:1)}
  u._lf=Object.keys(F).length?F:null;return u._lf}
const foesNear=(src,p,r)=>W.units.filter(e=>!e.dead&&e.team!==src.team&&Math.hypot(e.x-p.x,e.y-p.y)<r);
const LOPT={lfx:true,proc:true,sure:true};
const _damageG3=damage;damage=function(src,t,amt,opt){opt=opt||{};const n0=W&&W.fx?W.fx.length:0;const r=_damageG3(src,t,amt,opt);
  if(!W||opt.lfx||!t)return r;
  try{const F=src&&lfxOfUnit(src);
    if(F&&r>0&&src.team!==t.team){const s2=k=>F[k]===2;const A=atkOf(src);const plain=!opt.skill&&!opt.dot&&!opt.proc;
      const crit=!opt.dot&&W.fx.slice(n0).some(f=>f.k==='crit'&&f.x===t.x&&f.y===t.y-24);
      if(plain){src._lc.h=(src._lc.h||0)+1;
        if(F.sun&&src._lc.h%6===0){W.fx.push({k:'boom',x:t.x,y:t.y-10,t:0});foesNear(src,t,70).forEach(e=>damage(src,e,A*(s2('sun')?1.8:1.2),LOPT))}
        if(F.frost&&src._lc.h%8===0){const d=s2('frost')?2.5:1.5;W.fx.push({k:'ring',x:t.x,y:t.y-10,t:0,c:'#bfeaff',r:70});foesNear(src,t,70).forEach(e=>{addBuff(e,'spd',-90,d,'lfrost');addBuff(e,'aspd',-60,d,'lfrost')})}
        if(F.behead&&!t.dead&&t.hp/t.maxhp<.3){if(t.boss){if(Math.random()<.15)damage(src,t,A,LOPT)}
          else if(Math.random()<(s2('behead')?.22:.15)){damage(src,t,t.maxhp*30+A*5,LOPT);pushText(t.x,t.y-40,'참수!','#ff6a6a')}}}
      if(crit){if(F.thunder&&!(src._lc.tc>W.time)&&Math.random()<(s2('thunder')?.4:.25)){src._lc.tc=W.time+1.5;
          [t,...foesNear(src,t,130).filter(e=>e!==t).slice(0,2)].forEach(e=>{if(!e.dead)damage(src,e,A*1.5,LOPT)});W.fx.push({k:'ring',x:t.x,y:t.y-10,t:0,c:'#cfe8ff',r:70});sfx('thunder')}
        if(F.mark&&!t.dead)addBuff(t,'vuln',s2('mark')?18:12,4,'lmark')}}
    const FT=lfxOfUnit(t);
    if(FT&&FT.spring&&!t.dead&&t.hp/t.maxhp<.4&&!(t._lc.sp>W.time)){t._lc.sp=W.time+60;healUnit(t,t.maxhp*(FT.spring===2?.45:.3));W.fx.push({k:'ring',x:t.x,y:t.y-14,t:0,c:'#9fffb0',r:40});pushText(t.x,t.y-40,'생명의 샘','#9fffb0')}
  }catch(e){console.error(e)}return r};
const _killG3=kill;kill=function(u,src){const F=lfxOfUnit(u);
  if(F&&F.unyield&&W&&!(u._lc.uy>W.time)){u._lc.uy=W.time+90;u.dead=false;u.hp=u.maxhp*(F.unyield===2?.45:.3);addBuff(u,'invul',1,1.5,'luy');
    pushText(u.x,u.y-50,'불굴!','#ffd27a',1);W.fx.push({k:'ring',x:u.x,y:u.y-14,t:0,c:'#ffd27a',r:50});return}
  const r=_killG3(u,src);try{const FS=lfxOfUnit(src);if(FS&&FS.gale&&u.team!==src.team&&!src.dead){addBuff(src,'aspd',FS.gale===2?45:30,4,'lgale');addBuff(src,'spd',20,4,'lgale')}}catch(e){}return r};
const _missFxG3=missFx;missFx=function(src,t){const r=_missFxG3(src,t);try{const F=lfxOfUnit(t);if(F&&F.wind){const v=F.wind===2?40:25;addBuff(t,'spd',v,2,'lwind');addBuff(t,'aspd',v,2,'lwind')}}catch(e){}return r};
const _useUltG3=useUlt;useUlt=function(u,...a){const b=u&&u.ultT;const r=_useUltG3(u,...a);
  try{const F=lfxOfUnit(u);if(F&&W&&u.ultT>(b||0)+.5){const s2=k=>F[k]===2;
    if(F.spirit){W.fx.push({k:'boom',x:u.x,y:u.y-10,t:0});W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#c9a0ff',r:140});foesNear(u,u,140).forEach(e=>damage(u,e,atkOf(u)*(s2('spirit')?3.75:2.5),LOPT))}
    if(F.ward)addBuff(u,'dmgRed',s2('ward')?45:30,6,'lward');
    if(F.crow)addBuff(u,'atkPct',s2('crow')?38:25,5,'lcrow')}}catch(e){console.error(e)}return r};
const _updateG3=update;update=function(dt){_updateG3(dt);if(!W||W.over)return;
  for(const u of W.units){if(u.dead||!u.isGen||u.team!==0)continue;const F=lfxOfUnit(u);if(!F||!F.song)continue;u._lc.sg=(u._lc.sg||0)+dt;
    if(u._lc.sg>=15){u._lc.sg=0;const p=F.song===2?.12:.08;for(const a of W.units)if(!a.dead&&a.team===0&&Math.hypot(a.x-u.x,a.y-u.y)<220){healUnit(a,a.maxhp*p);addBuff(a,'atkPct',10,4,'lsong')}
      W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#9fffb0',r:220})}}};

(function(){const st=document.createElement('style');st.textContent=`
.g3affs{display:flex;flex-direction:column;gap:1px}.g3a{font-style:normal;font-size:12px}.g3a em{font-style:normal;color:#8a8a8a;font-size:11px}.g3a b{font-size:11px}
.g3fx{font-style:normal;font-size:12px;color:#ffb070;margin-top:2px}.g3st{color:#ffd54a;font-size:11px;letter-spacing:-1px}
.g3act{display:flex;gap:4px;padding:4px 6px 6px;flex-wrap:wrap}.g3act button{flex:1;padding:5px 6px!important;font-size:12px!important;white-space:nowrap}
.gcell .genh{position:absolute;left:2px;top:1px;font-style:normal;font-size:10px;font-weight:bold;color:#9fffb0;text-shadow:0 0 2px #000,0 0 2px #000}
.gcell .gst{position:absolute;right:2px;bottom:1px;font-style:normal;font-size:9px;color:#ffd54a;text-shadow:0 0 2px #000}
.gcell.g3pre{box-shadow:inset 0 0 8px var(--pc),0 0 6px var(--pc)}
.g3m .g3txt{margin:6px 0;font-size:13px;line-height:1.5}.g3m .g3main{font-weight:bold}
.g3ref{display:flex;gap:4px;align-items:center;flex-wrap:wrap;margin:4px 0;padding:4px;border:1px solid rgba(255,255,255,.12);border-radius:6px}.g3ref span{flex:1 1 140px;font-size:13px}
.g3ref button{font-size:11px!important;padding:4px 6px!important;white-space:nowrap}
.g3mat{display:flex;align-items:center;gap:4px}.g3mat .irow{flex:1;margin:2px 0}.g3m select{max-width:100%;font-size:12px}
.g3ore{font-size:12px;color:#8fd0ff;margin-left:6px}.pkrow.g3lock{opacity:.5}`;document.head.appendChild(st)})();
