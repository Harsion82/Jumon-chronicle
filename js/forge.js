"use strict";
/* =====================================================================
   대장간 — 강화 · 재련 · 각인 · 분해를 한곳에서
   · 마을 지도: 「대장간」 건물 (그림 bld_smithy.png가 오면 얹음)
   · 성 탭: 가방 옆 「대장간」
   · 왼쪽 장비 격자에서 고르고, 오른쪽에서 손봄. 대장장이 돌쇠가 한마디씩
   · 그림: bg_smithy / bg_smithy_royal / p_smith / icons_forge / vl_forge — 없으면 임시 그림
   ===================================================================== */
const FG={sel:null,act:null,f:'all',say:null,img:{}};
['bg_smithy:jpg','bg_smithy_royal:jpg','p_smith:jpg','icons_forge:png','bld_smithy:png'].forEach(x=>{const [k,e]=x.split(':');const im=new Image();
  im.onload=()=>{FG.img[k]=im.src;if(k==='bld_smithy')forgeBld();if(CT&&CT.tab==='forge'&&$('castle')&&!$('castle').classList.contains('hidden'))keepScroll(renderCastle)};im.src=`assets/${k}.${e}?v=1`});
const SMITH='돌쇠';
Object.assign(SFXS,{forge_enh:['forge_enh'],forge_ref:['forge_ref'],forge_fuse:['forge_fuse'],forge_dis:['forge_dis']});
const FSAY={enter:['어서 오시오. 쇠는 두드릴수록 단단해지는 법이지.','오늘은 뭘 손봐 드릴까?','불은 지펴 놨소. 가져와 보시오.','전쟁터에서 살아 돌아왔구먼. 칼부터 봅시다.'],
  enh:['땅! 땅! …이만하면 한 단계 올랐소.','좋은 쇠다. 더 버틸 거요.','담금질까지 끝. 날이 서 있소.'],
  ref:['숫돌에 다시 갈아 봤소. 마음에 드시오?','쇠는 거짓말을 안 하지. 이번 결은 이렇소.','다시 갈면 또 달라지오. 운도 실력이지.'],
  fuse:['둘을 녹여 하나로! 쇠의 혼이 깨어났소.','이 정도 물건은 평생 몇 번 못 만지오.','★이 하나 더 박혔소. 귀한 물건이 됐구먼.'],
  dis:['쓸 만한 쇠만 골라냈소. 정련석이오.','아까워 마시오. 다시 태어날 거요.','녹여서 정련석으로 바꿔 놨소.'],
  sel:['흠, 어디 봅시다…','이건 손볼 데가 있겠구먼.','괜찮은 물건이오.']};
function forgeSay(k){const L=FSAY[k]||FSAY.enter;FG.say=L[Math.random()*L.length|0];const e=$('fgSay');if(e)e.textContent=FG.say}
function fIcon(i,sz){return FG.img.icons_forge?`<i class="ico" style="width:${sz}px;height:${sz}px;background-image:url(${FG.img.icons_forge});background-position:-${(i%2)*sz}px -${(i>>1)*sz}px;background-size:${2*sz}px auto;vertical-align:-4px"></i>`:''}
function oreIcon(sz){return FG.img.icons_forge?`<i class="ico" style="width:${sz}px;height:${sz}px;background-image:url(${FG.img.icons_forge});background-position:0 0;background-size:${2*sz}px auto;vertical-align:-3px"></i>`:'🔹'}
function openForge(uid,act){CT.tab='forge';FG.sel=uid==null?FG.sel:uid;FG.act=act||null;if($('castle').classList.contains('hidden'))openCastle('forge');else renderCastle()}

/* ---------- 화면 ---------- */
function forgeList(){return S.inv.filter(i=>{const it=ITEMS[i.id];return it&&it.v3&&(FG.f==='all'||it.slot===FG.f)})
  .sort((a,b)=>{const A=ITEMS[a.id],B=ITEMS[b.id];return B.grade-A.grade||(B.plv||0)-(A.plv||0)||(B.enh||0)-(A.enh||0)})}
function viewForge(){const list=forgeList();const it=FG.sel!=null&&itemOf(FG.sel);if(it===null||it===undefined)FG.sel=null;if(!it)FG.act=null;if(!FG.say)forgeSay('enter');
  const pt=FG.img.p_smith?`<img class="fgPt" src="${FG.img.p_smith}" alt="${SMITH}">`:`<div class="fgPt fgPt0">🔨</div>`;
  const F=[['all','전체'],['weapon','무기'],['armor','방어구'],['acc','장신구']].map(([k,n])=>`<button class="mini${FG.f===k?' on':''}" data-fgf="${k}">${n}</button>`).join('');
  const dup=it&&it.uniq?S.inv.filter(i=>i.uid!==FG.sel&&ITEMS[i.id]&&ITEMS[i.id].uniq===it.uniq&&!equippedBy(i.uid)).length:0;
  const by=it&&equippedBy(FG.sel);
  const panel=!it?`<div class="fgHelp">왼쪽에서 손볼 장비를 고르시오.<br><small class="dim">강화: 기본 능력 +4%씩 (+10까지, 실패 없음) · 재련: 무작위 옵션 다시 굴리기<br>각인: 같은 유니크·전설 합치기 (★ 각성) · 분해: 정련석 얻기</small></div>`
    :`${itemRowHTML(it,by?`<span class="tag">${esc(ownerName(by[0]))} 장착 중</span>`:'',invItem(FG.sel).id)}
      <div class="fgActs"><button data-fg="enh">${fIcon(1,20)||'🔨'} 강화${it.enh?` +${it.enh}`:''}</button><button data-fg="ref">${fIcon(2,20)||'⟳'} 재련</button>
      <button data-fg="fuse" ${it.uniq&&dup?'':'disabled'} title="${it.uniq?'같은 장비가 있어야 해요':'유니크·전설만 각인할 수 있어요'}">${fIcon(3,20)||'✦'} 각인${dup?` (${dup})`:''}</button><button data-fg="dis" ${by?'disabled title="장착 중"':''}>⚒ 분해</button></div>`;
  return`<div class="fg">
   <section class="card fgL"><div class="ct">장비 (${list.length}) <span class="fgF">${F}</span></div>
     <div class="gearGrid fgGrid">${list.map(i=>gearCellHTML(i).replace('class="gcell','class="gcell fcell'+(i.uid===FG.sel?' fsel':''))).join('')||'<div class="dim">손볼 장비가 없어요.</div>'}</div></section>
   <section class="card fgR"><div class="fgSmith">${pt}<div><b>대장장이 ${SMITH}</b><div class="fgSay" id="fgSay">${esc(FG.say)}</div></div></div>
     <div class="fgOre">${oreIcon(18)} 정련석 <b>${S.ore||0}</b> · 💰 ${S.gold.toLocaleString()}</div>
     <div id="fgPanel">${panel}</div>
     <div class="fgBulk"><span class="dim small">한꺼번에 분해 (장착 중은 빼고)</span><button class="mini" data-g3bulk="1">노멀</button><button class="mini" data-g3bulk="2">희귀 이하</button><button class="mini" data-g3bulk="3">레어 이하</button></div></section></div>`}
function bindForge(){const B=$('cBody');
  B.querySelectorAll('[data-fgf]').forEach(b=>b.onclick=e=>{e.stopPropagation();FG.f=b.dataset.fgf;sfx('click');keepScroll(renderCastle)});
  B.querySelectorAll('[data-fg]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(b.disabled)return;sfx('click');FG.act=b.dataset.fg;showForgeAct()});
  if(FG.act&&FG.sel!=null)showForgeAct()}
function showForgeAct(){FG.inShow=true;G3_TGT='fgPanel';try{openG3(FG.act,FG.sel)}finally{G3_TGT=null;FG.inShow=false}}
/* 대장간 안에서 손본 뒤에는 화면 전체를 다시 그림 (왼쪽 격자·정련석 갱신) */
const _openG3F=openG3;openG3=function(kind,uid){if(!FG.inShow&&CT.tab==='forge'&&!$('castle').classList.contains('hidden')){FG.act=kind;FG.sel=uid;keepScroll(renderCastle);return}return _openG3F(kind,uid)};
function g3Hook(box){if(box&&box.id==='fgPanel'){const x=$('g3x');if(x)x.onclick=()=>{FG.act=null;if(!S.inv.some(v=>v.uid===FG.sel))FG.sel=null;keepScroll(renderCastle)}}}
/* 격자 누르면 고르기 (설명 창 대신) */
document.addEventListener('click',e=>{const c=e.target.closest('.fcell');if(!c)return;e.stopPropagation();e.preventDefault();
  FG.sel=+c.dataset.uid;FG.act=null;sfx('click');forgeSay('sel');if(typeof hideGearTip==='function')hideGearTip();keepScroll(renderCastle)},true);
/* 일괄 분해 3단계 (레어 이하) — gear3의 일괄 분해가 grade로 처리 */

/* ---------- 성 탭 ---------- */
(function(){const tabs=document.querySelector('#castle .tabs');if(!tabs)return;const bag=tabs.querySelector('[data-tab="bag"]');
  const b=document.createElement('button');b.dataset.tab='forge';b.textContent='대장간';b.onclick=()=>{CT.tab='forge';FG.act=null;sfx('click');forgeSay('enter');renderCastle()};
  if(bag)bag.after(b);else tabs.appendChild(b)})();
const _renderCastleF=renderCastle;renderCastle=function(...a){if(CT.tab!=='forge')return _renderCastleF(...a);
  CT.tab='bag';try{_renderCastleF(...a)}finally{CT.tab='forge'}
  document.querySelectorAll('#castle .tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab==='forge'));
  const bg=isRoyal()?(FG.img.bg_smithy_royal||FG.img.bg_smithy):FG.img.bg_smithy;
  $('castle').style.setProperty('--cbg',`url(${bg||ASSET_LIST[isRoyal()?'bg_shop':'bg_store']})`);
  const el=$('cBody');el.innerHTML=viewForge();bindForge();
  const t=$('castleTitle');if(t)t.textContent=(typeof VMODE!=='undefined'&&VMODE?'':hubIcon()+' ')+hubName()+' · 대장간'};
const _openCastleF=openCastle;openCastle=function(tab){if(tab==='forge'){FG.act=FG.act||null;forgeSay('enter')}return _openCastleF(tab)};

/* ---------- 마을 지도 ---------- */
function forgeBld(){const vw=document.querySelector('#village .vw');if(!vw||!FG.img.bld_smithy||vw.querySelector('.fgBld'))return;
  const im=document.createElement('img');im.className='fgBld';im.src=FG.img.bld_smithy;vw.insertBefore(im,vw.querySelector('.spot'))}
(function(){if(typeof VILLAGE==='undefined')return;const vw=document.querySelector('#village .vw');if(!vw)return;
  const ex=VILLAGE.spots.find(s=>s.k==='exit');if(ex){ex.r=[42,72,21,24];const i=VILLAGE.spots.indexOf(ex);const sp=vw.querySelector(`.spot[data-i="${i}"]`);if(sp){sp.style.top='72%';sp.style.height='24%'}}
  const s={k:'forge',name:'대장간',sub:'강화·분해',r:[53.5,54,14,16],lb:[60.5,66]};VILLAGE.spots.push(s);const i=VILLAGE.spots.length-1;
  vw.insertAdjacentHTML('beforeend',`<div class="spot" data-i="${i}" style="left:${s.r[0]}%;top:${s.r[1]}%;width:${s.r[2]}%;height:${s.r[3]}%"></div><div class="lbl" data-i="${i}" style="left:${s.lb[0]}%;top:${s.lb[1]}%"><b>${s.name}</b><small>${s.sub}</small></div>`);
  const el=vw.querySelector(`.spot[data-i="${i}"]`),lb=vw.querySelector(`.lbl[data-i="${i}"]`);
  el.addEventListener('pointerenter',()=>lb.classList.add('hot'));el.addEventListener('pointerleave',()=>lb.classList.remove('hot'));el.addEventListener('click',()=>villageGo('forge'));
  const im=new Image();im.onload=()=>{const b=lb.querySelector('b');if(b)b.outerHTML=`<img src="${im.src}" alt="대장간">`};im.src='assets/vl_forge.webp?v=1';forgeBld()})();

(function(){const st=document.createElement('style');st.textContent=`
#village .fgBld{position:absolute;left:54%;top:50%;width:12.5%;height:auto;pointer-events:none;filter:drop-shadow(0 6px 6px rgba(0,0,0,.45))}
#cBody .fg{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,420px);gap:10px;align-items:start}
@media (max-width:820px){#cBody .fg{grid-template-columns:1fr}}
.fg .fgL .ct{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.fgF{display:inline-flex;gap:4px}.fgF .on{background:#5a4214!important;border-color:#ffd27a!important}
.fg .fgGrid{max-height:calc(100vh - 210px);overflow:auto;padding:2px}
.gcell.fsel{box-shadow:0 0 0 3px #fff,0 0 14px var(--gc)!important}
.fg .fgR{position:sticky;top:0}
.fgSmith{display:flex;gap:10px;align-items:center;margin-bottom:6px}.fgSmith b{color:#ffd27a}
.fgPt{width:76px;height:76px;border-radius:50%;object-fit:cover;object-position:50% 18%;border:2px solid #c99a4a;flex:none;background:#2a1a0c}
.fgPt0{display:grid;place-items:center;font-size:36px}
.fgSay{margin-top:3px;font-size:13px;line-height:1.45;background:rgba(0,0,0,.35);border:1px solid rgba(255,210,120,.3);border-radius:10px;padding:6px 9px;color:#f6ead0}
.fgOre{font-size:13px;margin:4px 0 6px;color:#cfe8ff}.fgOre b{color:#fff}
#fgPanel{min-height:120px}#fgPanel .irow{margin:4px 0}.fgHelp{padding:14px 6px;text-align:center;line-height:1.6}
.fgActs{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-top:6px}.fgActs button{padding:8px 4px!important;font-size:13px!important;white-space:nowrap}
#fgPanel .g3m>.dim.small:first-of-type{display:none}#fgPanel .g3m h3{margin:4px 0;font-size:16px}#fgPanel .g3m{padding:0}
.fgBulk{display:flex;gap:5px;align-items:center;flex-wrap:wrap;margin-top:8px;padding-top:6px;border-top:1px solid rgba(255,255,255,.1)}`;document.head.appendChild(st)})();
