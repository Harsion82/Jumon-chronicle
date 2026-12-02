"use strict";
/* =====================================================================
   병종 탭(병종별 스킬 나무) · 병사 기술 아이콘(마우스 올리기/터치로 설명) · 병사 장비 팝업
   ===================================================================== */
const CLS_SKILL={
  sword:{name:'검과 방패',ico:'t:sera:0:0',d:'근접 기본병. 앞줄에서 적을 막아 서요.'},
  archer:{name:'사격',ico:'t:hayun:0:0',d:'멀리서 화살을 쏴요. 사거리가 길어요.'},
  mage:{name:'폭발 주술',ico:'t:yeonhwa:0:0',d:'맞은 자리 주변의 적까지 함께 피해를 줘요.'},
  cav:{name:'돌격',ico:'t:kasha:0:2',d:'원거리·무녀를 상대로 피해 ×1.5. 이동이 빨라요.'},
  priest:{name:'치유',ico:'t:yul:0:0',d:'체력이 낮은 아군을 찾아가 치료해요. 치유하면 적의 어그로가 쌓여요.'},
  heavy:{name:'도발',ico:'t:leon:2:6',d:'8초마다 근처 적 3명을 3초 동안 자기에게 끌어와요. 위협 2.2배.'},
  banner:{name:'사기 오라',ico:'t:leon:2:7',d:'주변 아군의 공격력이 +20% 올라요.'},
};
const CICO={atkPct:'t:leon:0:0',defPct:'t:elia:1:0',hpPct:'t:leon:1:0',dmgRed:'t:leon:1:3',aspd:'t:sera:1:6',spd:'t:sera:1:0',acc:'t:hayun:0:1',rangePct:'t:hayun:0:3',
  splashPct:'t:yeonhwa:0:8',vsRangedAdd:'t:kasha:0:4',healBonus:'t:yul:0:6',auraAdd:'t:leon:2:7',auraRange:'t:leon:2:9',crit:'t:sera:0:1'};
const modIco=m=>CICO[Object.keys(m||{})[0]]||MOD_ICO[Object.keys(m||{})[0]]||'t:leon:0:0';
function troopSkills(t){const c=t.cls,L=[],p=S.prof[c];const I=CLS_SKILL[c];if(I)L.push({ico:I.ico,name:I.name,d:I.d,tag:'고유 기술'});
  const P=PROF_PERK[c];if(P&&p){P.forEach((x,i)=>{if(p.lv>=(i?10:5))L.push({ico:modIco(x[1]),name:x[0],d:`${CLS[c].name} 숙련 ${i?10:5} 보너스 — ${x[0]}`,tag:'숙련 보너스'})})}
  const T=CTREE[c];if(T){const r=ctOf(c);T.forEach((n,i)=>{if(r[i])L.push({ico:modIco(n[1]),name:n[0]+(CT_MAX[i]>1?` ${r[i]}`:''),d:`${modText(n[1])}${CT_MAX[i]>1?` × ${r[i]}랭크`:''}`,tag:i>=4?'끝 특성':'병종 특성'})})}
  return L}
const tipAttr=(n,d,tag)=>`data-tn="${esc(n)}" data-td="${esc(d)}" data-tt="${esc(tag||'')}"`;
function skTipIcon(s,sz=20){return`<span class="sktip" ${tipAttr(s.name,s.d,s.tag)}>${skillIcon(s.ico,sz)}</span>`}

/* ---------- 설명 띄우기: PC 마우스 올리기 · 모바일 터치 ---------- */
function showTipFor(el){const n=el.dataset.tn;if(!n)return;tipEl.innerHTML=`<b>${esc(n)}</b>${el.dataset.tt?`<span class="tk">${esc(el.dataset.tt)}</span>`:''}<small>${esc(el.dataset.td||'')}</small>`;
  tipEl.classList.remove('hidden');const r=el.getBoundingClientRect(),w=tipEl.offsetWidth,h=tipEl.offsetHeight;
  let x=r.left+r.width/2-w/2;x=Math.max(6,Math.min(innerWidth-w-6,x));let y=r.top-h-8;if(y<6)y=r.bottom+8;tipEl.style.left=x+'px';tipEl.style.top=y+'px'}
let tipTO=null;
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const el=e.target.closest&&e.target.closest('.sktip');if(el)showTipFor(el)});
document.addEventListener('pointerout',e=>{if(e.pointerType!=='mouse')return;const el=e.target.closest&&e.target.closest('.sktip');if(el&&!el.contains(e.relatedTarget))hideHudTip()});
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('.sktip');if(!el)return;e.stopPropagation();e.preventDefault();showTipFor(el);clearTimeout(tipTO);tipTO=setTimeout(hideHudTip,2800)},true);

/* ---------- 훈련장 병사 줄: 기술 아이콘 ---------- */
const _renderCastleC=renderCastle;renderCastle=function(...a){hideHudTip();return _renderCastleC(...a)};
const _troopRowC=troopRow;troopRow=function(t){const h=_troopRowC(t);const ic=troopSkills(t).map(s=>skTipIcon(s,20)).join('');
  return h.replace('</small></span>',`</small><span class="tsk">${ic}</span></span>`)};

/* ---------- 병사 장비: 장수처럼 칸을 누르면 팝업 ---------- */
const TSLOT={weapon:'무기',armor:'방어구',acc:'장신구'};
function troopStat(t){return troopFinal(t.cls,t.lv,troopMods(t),{},{},t.tier)}
function troopDiff(t,slot,uid){const old=t.eq[slot];const a=troopStat(t);t.eq[slot]=uid;const b=troopStat(t);t.eq[slot]=old;
  return[['hp','체력',0],['atk','공격',1],['def','방어',1],['crit','치명',0]].map(([x,n,d])=>{const v=(b[x]||0)-(a[x]||0);if(Math.abs(v)<.05)return'';return`<span class="${v>0?'up':'down'}">${n} ${v>0?'+':''}${v.toFixed(d)}</span>`}).join(' ')}
function keepScroll(f){const b=$('cBody');const y=b?b.scrollTop:0;f();const b2=$('cBody');if(b2)b2.scrollTop=y}
function openTroopPicker(t,slot){const G=gearOf(t.cls);const cur=t.eq[slot];const curIt=itemOf(cur);
  const list=S.inv.filter(i=>ITEMS[i.id].slot===slot&&canEquipTroop(t,i.id)&&!equippedBy(i.uid)).sort((a,b)=>ITEMS[b.id].grade-ITEMS[a.id].grade);
  const box=$('modalBox');
  box.innerHTML=`<div class="picker"><h3>${esc(t.name)} (${CLS[t.cls].name}) — ${TSLOT[slot]}</h3>
   <div class="dim small" style="margin-bottom:6px">${slot==='weapon'?'쓸 수 있는 무기: '+G.w.map(x=>WTYPES[x].name).join('·'):slot==='armor'?'입을 수 있는 방어구: '+G.a.map(x=>ATYPES[x].name).join('·'):'장신구는 아무거나'} · 기본 능력(공격·체력·방어)은 병사에게 30~40%만 붙어요</div>
   ${curIt?`<div class="pkcur">${iconHTML(invItem(cur).id,36)}<span><small>지금 착용</small><b style="color:${GRADE_COLOR[curIt.grade]}">${esc(curIt.name)}</b><small>${esc(modText(curIt.mods))}</small></span></div>`:''}
   <div class="list">${list.length?list.map(i=>{const it=ITEMS[i.id];
    return`<button class="pkrow" data-uid="${i.uid}">${iconHTML(i.id,36)}<span><b style="color:${GRADE_COLOR[it.grade]}">${esc(it.name)}</b> <span class="tag">${GRADE[it.grade]||''}</span>
      <small>${esc(modText(it.mods))}</small><small class="diff">${troopDiff(t,slot,i.uid)}</small></span></button>`}).join(''):'<div class="dim">맞는 남는 장비가 없어요. 장터에서 사거나 다른 인물의 장비를 먼저 해제하세요.</div>'}</div>
   <div class="btnrow">${cur?'<button id="pkNone">해제</button>':''}<button id="pkClose">닫기</button></div></div>`;
  show('modal');
  box.querySelectorAll('.pkrow').forEach(b=>b.onclick=()=>{equip('t:'+t.id,slot,+b.dataset.uid);hide('modal');sfx('click');keepScroll(renderCastle)});
  if($('pkNone'))$('pkNone').onclick=()=>{t.eq[slot]=null;saveGame();hide('modal');keepScroll(renderCastle)};$('pkClose').onclick=()=>hide('modal')}
troopDetailHTML=function(t){const f=troopStat(t);const sk=troopSkills(t);
  const eq=['weapon','armor','acc'].map(sl=>{const uid=t.eq[sl];const it=itemOf(uid);
    return`<button class="eqslot ${it?'full':''}" data-act="tpick" data-id="${t.id}" data-s="${sl}"><span class="sl">${TSLOT[sl]}</span>
      ${it?`${iconHTML(invItem(uid).id,40)}<span class="en"><b style="color:${GRADE_COLOR[it.grade]}">${esc(it.name)}</b><small>${esc(modText(it.mods))}</small></span>`:`<span class="empty">＋</span><span class="en dim">비어 있음<small>눌러서 장착</small></span>`}</button>`}).join('');
  return`<div class="card tdetail"><div class="ct">${TIERS[t.tier].mark} ${esc(t.name)} <span class="dim">${TIERS[t.tier].name} ${CLS[t.cls].name} · Lv${t.lv} · ${t.squad>=0?'출전':'예비대'}</span>
    <button class="mini" data-act="tback" style="float:right">◀ 목록으로</button></div>
    <div class="tdgrid"><div><div class="pstats tps"><div class="pst"><span>체력</span><b>${Math.round(f.hp)}</b></div><div class="pst"><span>공격</span><b>${Math.round(f.atk*10)/10}</b></div>
      <div class="pst"><span>방어</span><b>${Math.round(f.def*10)/10}</b></div><div class="pst"><span>사거리</span><b>${Math.round(f.rng)}</b></div>${f.crit?`<div class="pst"><span>치명</span><b>${f.crit}%</b></div>`:''}</div>
      <div class="teqs">${eq}</div></div>
      <div><div class="ct2">기술 <span class="dim small">아이콘에 마우스를 올리거나 눌러 보세요</span></div><div class="tsklist">${sk.map(s=>`<div class="sknow">${skTipIcon(s,30)}<span><b>${esc(s.name)}</b> <span class="rk">${esc(s.tag)}</span><small>${esc(s.d)}</small></span></div>`).join('')}</div></div></div></div>`};

/* ---------- 훈련장에서 병종 안내·숙련 칸 빼기 (병종 탭으로 이동) ---------- */
const _viewBarracksC=viewBarracks;viewBarracks=function(){let h=_viewBarracksC();const a=h.indexOf('<div class="card"><div class="ct">병종 안내'),b=h.indexOf('<div class="dim small" style="margin:6px 2px">⚠');
  if(a>=0&&b>a)h=h.slice(0,a)+`<div class="dim small" style="margin:6px 2px">병종 설명과 병종 스킬 나무는 위쪽 <b>병종</b> 탭으로 옮겼어요.</div>`+h.slice(b);return h};

/* ---------- 병종 탭 ---------- */
function clsSprite(c,sz=48){const sh=allySheet();const row=ROW.daol[c]||0;const k=sz/96;
  return`<i class="clsspr" style="width:${sz}px;height:${sz}px;background-image:url(${ASSET_LIST[sh]});background-size:${768*k}px auto;background-position:0 -${row*sz}px"></i>`}
function viewClass(){const c=CT.ccls&&RECRUIT.includes(CT.ccls)?CT.ccls:(CT.ccls=RECRUIT[0]);const p=S.prof[c],B=CLS[c],I=CLS_SKILL[c],P=PROF_PERK[c],T=CTREE[c],r=ctOf(c);
  const left=RECRUIT.map(x=>{const n=S.troops.filter(t=>t.cls===x).length;const pts=ctPts(x);
    return`<button class="clsbtn ${x===c?'on':''}" data-act="ccls" data-c="${x}">${clsSprite(x,40)}<span><b>${CLS[x].name}</b><small>숙련 ${S.prof[x].lv} · ${n}명</small></span>${pts>0?'<i class="dot">!</i>':''}</button>`}).join('');
  const info=CLS_INFO[c]||{};const sel=CT.csel;
  const node=(i)=>{const n=T[i];const st=ctState(c,i);const cls=r[i]>=CT_MAX[i]?'full':r[i]?'has':st.ok?'can':ctSpent(c)>=CT_ROWREQ[i]?'open':'lock';
    return`<button class="cnode ${cls} ${i>=4?'cap':''} ${sel===i?'sel':''}" data-act="csel" data-i="${i}">${skillIcon(modIco(n[1]),40)}<span class="rb">${r[i]}/${CT_MAX[i]}</span></button>`};
  const perk=(i)=>{const on=p.lv>=(i?10:5);return`<div class="cperk ${on?'on':''}">${skTipIcon({ico:modIco(P[i][1]),name:P[i][0],d:`숙련 ${i?10:5}이 되면 이 병종 모두에게`,tag:'숙련 보너스'},32)}<span><b>숙련 ${i?10:5}</b><small>${esc(P[i][0])}</small></span>${on?'<em>✔</em>':'<em class="dim">🔒</em>'}</div>`};
  let inf='<div class="tinfo dim small">칸을 누르면 설명이 나와요. 아래 버튼으로 포인트를 넣어요.</div>';
  if(sel!=null&&T[sel]){const n=T[sel],st=ctState(c,sel);inf=`<div class="tinfo">${skillIcon(modIco(n[1]),40)}<span><b>${sel>=4?'★ ':''}${esc(n[0])}</b> <span class="rk">랭크 ${r[sel]}/${CT_MAX[sel]}</span>
    <small>${esc(modText(n[1]))}${CT_MAX[sel]>1?' (랭크당)':''}${sel>=4?' · 끝 특성은 둘 중 하나만':''}</small>${!st.ok&&r[sel]<CT_MAX[sel]?`<em>${esc(st.why)}</em>`:''}</span>
    ${r[sel]<CT_MAX[sel]?`<button class="mini ${st.ok?'go':''}" data-act="clearn" data-i="${sel}" ${st.ok?'':'disabled'}>배우기 (1pt)</button>`:''}</div>`}
  return`<div class="clswrap"><nav class="clslist">${left}</nav><div class="clsmain">
   <div class="card"><div class="clshead">${clsSprite(c,72)}<div><div class="ct" style="margin:0">${B.name} <span class="tag">${info.role||''}</span></div><div class="dim small">${esc(info.desc||'')}</div>
     <div class="clsstat">체력 ${B.hp} · 공격 ${B.atk} · 방어 ${B.def} · 사거리 ${B.rng} · 이동 ${B.spd}${B.cost?` · 모집 ${B.cost}`:''}</div>
     <div class="clsprof">숙련 <b>${p.lv}</b>/${PROF_MAX}<div class="bar"><i style="width:${p.lv>=PROF_MAX?100:p.exp/profNext(p.lv)*100}%"></i></div><small>숙련마다 공격·방어 +3% · 체력 +2% (지금 +${3*(p.lv-1)}% / +${2*(p.lv-1)}%)</small></div></div></div></div>
   <div class="card"><div class="ct">기술</div><div class="cskills"><div class="cperk on">${skTipIcon({ico:I.ico,name:I.name,d:I.d,tag:'고유 기술'},32)}<span><b>${I.name}</b><small>${esc(I.d)}</small></span><em>고유</em></div>${perk(0)}${perk(1)}</div></div>
   <div class="card"><div class="ct">${B.name} 스킬 나무 <span class="pts">포인트 ${ctPts(c)}</span> <span class="dim small">숙련이 오를 때마다 1포인트 · 이 병종 병사 모두에게 적용</span></div>
     <div class="ctree2"><div class="crow"><span class="creq">처음부터</span>${node(0)}${node(1)}</div><i class="cline"></i>
       <div class="crow"><span class="creq">3pt 이후</span>${node(2)}${node(3)}</div><i class="cline"></i>
       <div class="crow"><span class="creq">6pt · 하나만</span>${node(4)}<span class="cor">또는</span>${node(5)}</div></div>${inf}
     ${ctSpent(c)?`<button class="mini" data-act="creset" style="margin-top:6px">포인트 되돌리기</button>`:''}</div>
  </div></div>`}
const _actC=act;act=function(a,d){
  if(a==='tpick'){const t=troopById(+d.id);if(t)openTroopPicker(t,d.s);return}
  if(a==='ccls'){CT.ccls=d.c;CT.csel=null;sfx('click');renderCastle();return}
  if(a==='csel'){CT.csel=+d.i;sfx('click');renderCastle();return}
  if(a==='clearn'){const st=ctLearn(CT.ccls,+d.i);if(st.ok)sfx('lvup');else toast(st.why);renderCastle();return}
  if(a==='creset'){ctReset(CT.ccls);sfx('click');renderCastle();return}
  return _actC(a,d)};
