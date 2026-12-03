"use strict";
/* =====================================================================
   자유 편성 — 출전 25명(장수만으로도 25명까지), 병사 개별 장비
   + 보스 큰 초상화·긴 체력바 · 무녀 치유 AI · 인물창 기술 표시 · 사용 아이템 6칸
   ===================================================================== */
const ARMY_MAX=25,GEN_DEP_MAX=25;
const fullParty=()=>{const a=BASE_PARTY.slice();(S.joined||[]).forEach(k=>{if(S.gens[k]&&GEN[k]&&!a.includes(k))a.push(k)});return a};
function depGens(){const F=fullParty();if(!S.genDep)S.genDep=F.slice(0,GEN_DEP_MAX);
  let d=F.filter(k=>S.genDep.includes(k));if(!d.includes('leon'))d.unshift('leon');return d.slice(0,GEN_DEP_MAX)}
const troopCap=()=>ARMY_MAX-depGens().length;
const depCount=()=>S.troops.filter(t=>t.squad>=0).length;
function normalizeArmy(){if(!S||!S.troops)return;S.troops.forEach(t=>{if(t.squad>0)t.squad=0;if(!t.eq)t.eq={weapon:null,armor:null,acc:null}});
  let over=depCount()-troopCap();if(over>0){const L=S.troops.filter(t=>t.squad>=0).sort((a,b)=>a.lv-b.lv||a.tier-b.tier);for(let i=0;i<over;i++)L[i].squad=-1}
  while(S.quick.length<6)S.quick.push(null)}
canPlace=function(sq){return sq===-1?reserveCount()<RESERVE_MAX:depCount()<troopCap()};
placeFor=function(){return depCount()<troopCap()?0:reserveCount()<RESERVE_MAX?-1:null};
['joinGen','grantMilitia','grantRoyalTroops','grantStartingTroops','hireFromPool','reviveTroop','recruitNew'].forEach(n=>{
  if(typeof window[n]!=='function')return;const f=window[n];window[n]=function(...a){const before=fullParty().length;const r=f.apply(this,a);
    if(n==='joinGen'){const k=a[0];if(S.genDep&&!S.genDep.includes(k)&&depGens().length<GEN_DEP_MAX)S.genDep.push(k)}
    normalizeArmy();saveGame();return r}});
/* 기존 함수 이름(전역 함수 선언)도 바꿔 끼운다 */
joinGen=window.joinGen;grantMilitia=window.grantMilitia;hireFromPool=window.hireFromPool;reviveTroop=window.reviveTroop;recruitNew=window.recruitNew;
if(typeof grantRoyalTroops==='function')grantRoyalTroops=window.grantRoyalTroops;if(typeof grantStartingTroops==='function')grantStartingTroops=window.grantStartingTroops;
normalizeArmy();

/* ---------- 병사 장비 ---------- */
const CLS_GEAR={sword:{w:['sword','gsword','spear'],a:['plate','light']},archer:{w:['bow'],a:['leather','light']},xbow:{w:['bow'],a:['leather','light']},
  mage:{w:['fan','brush'],a:['cloth']},cav:{w:['spear','polearm','sword'],a:['light','plate']},priest:{w:['flute','fan','brush'],a:['cloth']},
  heavy:{w:['polearm','spear','gsword'],a:['plate']},banner:{w:['flute','sword','polearm'],a:['light','leather']},cannon:{w:['brush','fan'],a:['cloth','leather']}};
const gearOf=c=>CLS_GEAR[c]||CLS_GEAR.sword;
function canEquipTroop(t,id){const it=ITEMS[id];if(!it)return false;const G=gearOf(t.cls);
  if(it.slot==='weapon')return G.w.includes(it.type);if(it.slot==='armor')return G.a.includes(it.type);return it.slot==='acc'}
const troopById=id=>S.troops.find(t=>t.id===id);
equippedBy=function(uid){for(const k of fullParty()){const e=S.gens[k].eq;for(const s in e)if(e[s]===uid)return[k,s]}
  for(const t of S.troops){if(!t.eq)continue;for(const s in t.eq)if(t.eq[s]===uid)return['t:'+t.id,s]}return null};
function ownerName(key){if(String(key).startsWith('t:')){const t=troopById(+key.slice(2));return t?`${t.name}(${CLS[t.cls].name})`:'병사'}return GEN[key]?GEN[key].name:key}
function clearOwner(uid){const cur=equippedBy(uid);if(!cur)return;if(cur[0].startsWith('t:')){const t=troopById(+cur[0].slice(2));if(t)t.eq[cur[1]]=null}else S.gens[cur[0]].eq[cur[1]]=null}
equip=function(key,slot,uid){clearOwner(uid);if(String(key).startsWith('t:')){const t=troopById(+key.slice(2));if(t){if(!t.eq)t.eq={};t.eq[slot]=uid}}else S.gens[key].eq[slot]=uid;saveGame()};
function troopMods(t){const M=Object.assign({},profMods(t.cls));if(!t.eq)return M;const F={atk:0,hp:0,def:0};let any=false;
  for(const s in t.eq){const it=itemOf(t.eq[s]);if(!it)continue;any=true;for(const k in it.mods){const v=it.mods[k];if(k in F)F[k]+=v;else M[k]=(M[k]||0)+v}}
  if(any){M.__flat=F;M.__eq=1}return M}
const _troopFinalA=troopFinal;troopFinal=function(cls,lv,prof,sq,party,tier){const f=_troopFinalA(cls,lv,prof,sq,party,tier);const P=prof||{};
  if(P.__eq){const F=P.__flat;f.atk+=F.atk*.3;f.hp=Math.round(f.hp+F.hp*.4);f.def+=F.def*.4;f.crit=P.crit||0;f.critDmg=150+(P.critDmg||0);
    f.lifesteal=P.lifesteal||0;f.regen=(f.regen||0)+(P.regen||0);f.execute=P.execute||0;f.counter=P.counter||0}return f};

/* ---------- 전투: 출전 장수만, 병사는 장수들에게 고루 나눠 따라다님 ---------- */
const ROLE_ORD={heavy:0,sword:1,cav:2,banner:3,archer:4,xbow:4,mage:5,cannon:5,priest:6};
const _newBattleA=newBattle;newBattle=function(id){normalizeArmy();const dep=depGens();syncParty(S);PARTY.length=0;PARTY.push(...dep);
  const D=S.troops.filter(t=>t.squad>=0).sort((a,b)=>(ROLE_ORD[a.cls]||0)-(ROLE_ORD[b.cls]||0));const n=dep.length;
  D.forEach((t,i)=>t.squad=i%n);try{_newBattleA(id)}finally{D.forEach(t=>t.squad=0)}};
const _showMapA=showMap;showMap=function(...a){syncParty(S);normalizeArmy();return _showMapA(...a)};
if(typeof openCastle==='function'){const _oc=openCastle;openCastle=function(...a){if(!W)syncParty(S);normalizeArmy();return _oc(...a)}}
/* 명령은 전군에 — 고른 유닛이 있으면 고른 유닛은 따로 움직임 */
setOrder=function(o){if(!W||W.over)return;const C=ctrlGen();
  W.squads.forEach((sq,i)=>{sq.order=o;const L=W.gens[i];if(o==='hold')sq.hold={x:(L&&!L.dead?L:C).x,y:(L&&!L.dead?L:C).y}});
  W.units.forEach(u=>{if(u.team===0&&!u.npcAlly){u.tT=0;if(u.mv&&!(W.sel&&W.sel.has(u.id))){u.mv=null;u.mvArrived=false}}});
  pushText(C.x,C.y-70,`전군: ${ORD_NAME[o]}!`,'#ffe27a',1);sfx('order');updateHud()};

/* ---------- 무녀: 체력 낮은 아군을 찾아가 치유 ---------- */
const _healTargetA=healTarget;healTarget=function(u){if(u.team!==0)return _healTargetA(u);
  // 아군 장수·병사·아군 NPC(호위 대상 포함) 모두 치료 · 체력 비율이 낮을수록 최우선, 거리는 약간만 반영
  const ratio=a=>a.hp/a.maxhp;
  const score=a=>{const r=ratio(a);return r*1.6+dist(a,u)/2600-(r<.35?.5:0)-(a.isGen?.05:0)-(a.escort?.06:0)};
  let best=null,bs=1e9;
  for(const a of W.units){if(a.dead||a.team!==0||a.hp>=a.maxhp)continue;const r=ratio(a);if(r>=.92||dist(a,u)>1100)continue;const s=score(a);if(s<bs){bs=s;best=a}}
  const c=u.healTgt;  // 지금 대상은 조금 더 유지(흔들림 방지) — 단, 더 위급한 유닛이 생기면 바로 갈아탐
  if(c&&!c.dead&&ratio(c)<.97&&dist(c,u)<1100&&best&&best!==c&&score(c)-bs<.08&&!(ratio(best)<.35&&ratio(c)>=.35))best=c;
  u.healTgt=best;return best};
/* ---------- 보스 큰 초상화 · 긴 체력바 ---------- */
function bossBigEl(){let e=$('bossBig');if(!e){e=document.createElement('div');e.id='bossBig';e.className='hidden';
  e.innerHTML='<img alt=""><div class="bb"><div class="bn"><b></b><span></span></div><div class="bbar"><i></i><em></em></div></div>';$('hud').appendChild(e)}return e}
const _updateHudA=updateHud;updateHud=function(){_updateHudA();if(scene!=='battle'||!W)return;const B=W.boss;const e=bossBigEl();
  if(!B||B.dead||W.def.win!=='boss'){e.classList.add('hidden');return}
  e.classList.remove('hidden');if(e._b!==B){e._b=B;const G=B.gen?GEN[B.gen]:null;const pt=G?ASSET_LIST[G.pt]:B.bossPt?ASSET_LIST[B.bossPt]:'';
    const im=e.querySelector('img');im.src=pt||'';im.style.display=pt?'':'none';e.querySelector('.bn b').textContent=G?G.name:B.bossName;{const bar=e.querySelector('.bbar');let nm=bar.querySelector('.bbn');if(!nm){nm=document.createElement('b');nm.className='bbn';bar.appendChild(nm)}nm.textContent=(G?G.name:B.bossName)||'';}e.querySelector('.bn span').textContent='Lv'+B.lv}
  const p=Math.max(0,B.hp/B.maxhp);e.querySelector('.bbar i').style.width=(p*100)+'%';e.querySelector('.bbar em').textContent=Math.ceil(p*100)+'%';
  const fc=$('fc'+B.id);if(fc)fc.style.display='none'};

/* ---------- 인물창: 지금 쓰는 기술 ---------- */
function skillsNowHTML(k){const g=S.gens[k];ensureUlt(k);const rows=[];
  trunkList(k).forEach(A=>{const r=actRank(k,A.id);if(!r)return;const ui=A.id[0]==='u'?+A.id[1]:-1;if(ui>=0&&g.ult!==ultsOf(k)[ui])return;
    const nm=A.id[0]==='n'?((nskDef(k,nskSlotId(k,+A.id[1]-1))||{}).name||A.name):actName(k,A.id);
    rows.push(`<div class="sknow">${actIcon(k,A.id,34)}<span><b>${esc(nm)}</b> <span class="rk">[${A.key}] 랭크 ${r}/${A.max}</span><small>${esc(actDescT(k,A))}</small></span></div>`)});
  passOf(k).forEach((P,i)=>{const r=passRank(k,i);if(!r)return;rows.push(`<div class="sknow">${pIconHTML(k,i,34)}<span><b>${esc(P.name)}</b> <span class="rk">패시브 랭크 ${r}/${PASS_MAX}</span><small>${esc(P.d)}</small></span></div>`)});
  return`<section class="card skcard"><div class="ct">지금 쓰는 기술 <span class="dim small">기술 칸을 누르면 바꾸거나 올릴 수 있어요</span></div><div class="sklist">${rows.join('')||'<div class="dim small">아직 열린 기술이 없어요</div>'}</div></section>`}
const _viewGenA=viewGen;viewGen=function(){let h=_viewGenA();if(CT.gview==='skill')return h;const add=skillsNowHTML(CT.gen);let i=h.indexOf('</section>');if(i>0)i+=10;else i=h.indexOf('<nav class="pbar"');
  return i>0?h.slice(0,i)+add+h.slice(i):h+add};

/* ---------- 훈련장: 출전 편성 ---------- */
function eqMini(t){return['weapon','armor','acc'].map(s=>{const it=t.eq&&itemOf(t.eq[s]);return it?iconHTML(t.eq[s]?S.inv.find(i=>i.uid===t.eq[s]).id:'',18):`<i class="eqe">${{weapon:'⚔',armor:'🛡',acc:'◇'}[s]}</i>`}).join('')}
troopRow=function(t){const st=upgradeState(t);const T=TIERS[t.tier];const on=t.squad>=0;
  return`<div class="trow2 trow3"><span class="tn"><b class="tier${t.tier}">${T.mark} ${esc(t.name)}</b> <small>${T.name} ${CLS[t.cls].name}</small></span>
    <span class="tl">Lv${t.lv}<div class="bar"><i style="width:${t.lv>=TROOP_MAX?100:t.exp/troopNext(t.lv)*100}%"></i></div></span>
    <span class="teqs3">${['weapon','armor','acc'].map(sl=>{const uid=t.eq&&t.eq[sl];const it=uid&&itemOf(uid);return`<button class="mini teqb" data-act="tpick" data-id="${t.id}" data-s="${sl}" title="${it?esc(it.name):TSLOT[sl]+' 비어 있음'}">${it?iconHTML(invItem(uid).id,20):`<i class="eqe">${{weapon:'⚔',armor:'🛡',acc:'◇'}[sl]}</i>`}</button>`}).join('')}<button class="mini" data-act="teq" data-id="${t.id}" title="능력치·기술 자세히">ⓘ</button></span>
    <button class="mini ${on?'':'go'}" data-act="tdep" data-id="${t.id}">${on?'예비로':'출전'}</button>
    ${t.tier<2?`<button class="mini ${st.ok?'go':''}" data-act="upg" data-id="${t.id}" title="${esc(st.why||'')}">${TIERS[t.tier+1].mark}승급${st.ok?' '+st.cost:''}</button>`:'<span class="dim small">최고 등급</span>'}
    <button class="mini" data-act="dismiss" data-id="${t.id}">해산</button></div>`};
function troopDetailHTML(t){const M=troopMods(t);const f=troopFinal(t.cls,t.lv,M,{},{},t.tier);const G=gearOf(t.cls);
  const slotRow=s=>{const uid=t.eq[s];const it=uid&&itemOf(uid);const want=s;
    const cand=S.inv.filter(i=>ITEMS[i.id].slot===want&&canEquipTroop(t,i.id)&&!equippedBy(i.uid)).sort((a,b)=>ITEMS[b.id].grade-ITEMS[a.id].grade).slice(0,14);
    return`<div class="tslot"><div class="ct2">${{weapon:'무기',armor:'방어구',acc:'장신구'}[s]} <span class="dim small">${s==='weapon'?G.w.map(x=>WTYPES[x].name).join('·'):s==='armor'?G.a.map(x=>ATYPES[x].name).join('·'):'아무거나'}</span></div>
      ${it?`<div class="irow">${iconHTML(S.inv.find(i=>i.uid===uid).id,28)}<b style="color:${GRADE_COLOR[it.grade]||''}">${esc(it.name)}</b><small>${esc((L=>[L.base,...L.extra].filter(Boolean).join(' · '))(itemLines(it)))}</small><button class="mini" data-act="teqoff" data-id="${t.id}" data-s="${s}">해제</button></div>`:'<div class="dim small">비어 있음</div>'}
      <div class="tcand">${cand.map(i=>`<button class="mini" data-act="teqset" data-id="${t.id}" data-s="${s}" data-u="${i.uid}" title="${esc(ITEMS[i.id].name)}">${iconHTML(i.id,22)} ${esc(ITEMS[i.id].name)}</button>`).join('')||'<span class="dim small">가방에 맞는 장비가 없어요</span>'}</div></div>`};
  return`<div class="card tdetail"><div class="ct">${TIERS[t.tier].mark} ${esc(t.name)} <span class="dim">${TIERS[t.tier].name} ${CLS[t.cls].name} · Lv${t.lv} · ${t.squad>=0?'출전':'예비대'}</span>
    <button class="mini" data-act="tback" style="float:right">◀ 목록으로</button></div>
    <div class="dim small">체력 ${Math.round(f.hp)} · 공격 ${Math.round(f.atk*10)/10} · 방어 ${Math.round(f.def*10)/10} · 사거리 ${Math.round(f.rng)}${f.crit?` · 치명 ${f.crit}%`:''} — 장비 기본 능력(공격·체력·방어)은 병사에게 30~40%만 붙어요</div>
    <div class="tslots">${slotRow('weapon')}${slotRow('armor')}${slotRow('acc')}</div></div>`}
const _viewBarracksA=viewBarracks;viewBarracks=function(){normalizeArmy();let h=_viewBarracksA();
  const dep=depGens(),F=fullParty();const tcap=troopCap();const D=S.troops.filter(t=>t.squad>=0),R=S.troops.filter(t=>t.squad<0);
  const gchips=F.map(k=>{const on=dep.includes(k);return`<button class="mini gdep ${on?'on':''}" data-act="gdep" data-k="${k}" ${k==='leon'?'disabled title="주인공은 늘 출전"':''}><img src="${ASSET_LIST[GEN[k].pt]}">${GEN[k].name} <small>Lv${S.gens[k].lv}</small> ${on?'✔':''}</button>`}).join('');
  const sec=`<div class="card"><div class="ct">출전 편성 <span class="pts">${dep.length+D.length}/${ARMY_MAX}명</span> <span class="dim small">장수 ${dep.length}/${GEN_DEP_MAX} · 병사 ${D.length}/${tcap} — 장수와 병사를 합쳐 ${ARMY_MAX}명까지 출전해요. 병사는 전투에서 장수들 곁에 고루 나뉘어 따라다녀요.</span></div><div class="gdeps">${gchips}</div></div>
   <div class="grid squads"><div class="card"><div class="ct">출전 병사 <span class="dim">${D.length}/${tcap}</span></div>${D.length?D.map(troopRow).join(''):'<div class="dim small">비어 있어요</div>'}</div>
   <div class="card"><div class="ct">예비대 <span class="dim">${R.length}/${RESERVE_MAX}</span> <span class="dim small">전투에 나가지 않는 병사</span></div>${R.length?R.map(troopRow).join(''):'<div class="dim small">비어 있어요</div>'}</div></div>`;
  const a=h.indexOf('<div class="grid squads">'),b=h.indexOf('<div class="card"><div class="ct">병종 안내');if(a>=0&&b>a)h=h.slice(0,a)+sec+h.slice(b);
  const t=CT.troop&&troopById(CT.troop);if(t)h=troopDetailHTML(t)+h;else CT.troop=null;return h};
const _actA=act;act=function(a,d){
  if(a==='gdep'){const k=d.k;if(k==='leon')return;depGens();const i=S.genDep.indexOf(k);
    if(i>=0)S.genDep.splice(i,1);else{if(depGens().length>=GEN_DEP_MAX){toast(`장수는 ${GEN_DEP_MAX}명까지 출전해요`);return}if(depGens().length+depCount()>=ARMY_MAX){toast(`출전 인원이 ${ARMY_MAX}명으로 가득 찼어요. 병사 한 명을 예비대로 빼 주세요`);return}S.genDep.push(k)}
    normalizeArmy();saveGame();sfx('click');renderCastle();return}
  if(a==='tdep'){const t=troopById(+d.id);if(!t)return;if(t.squad>=0){if(reserveCount()>=RESERVE_MAX){toast('예비대가 가득 찼어요');return}t.squad=-1}
    else{if(depCount()>=troopCap()){toast(`출전 인원이 ${ARMY_MAX}명으로 가득 찼어요`);return}t.squad=0}saveGame();sfx('click');renderCastle();return}
  if(a==='teq'){CT.troop=+d.id;sfx('click');renderCastle();const b=$('cBody');if(b)b.scrollTop=0;return}
  if(a==='tback'){CT.troop=null;sfx('click');renderCastle();return}
  if(a==='teqset'){equip('t:'+d.id,d.s,+d.u);sfx('click');renderCastle();return}
  if(a==='teqoff'){const t=troopById(+d.id);if(t&&t.eq)t.eq[d.s]=null;saveGame();sfx('click');renderCastle();return}
  return _actA(a,d)};
