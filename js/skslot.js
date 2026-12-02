"use strict";
/* =====================================================================
   인물창 기술 칸 — E·Space·F·Q·R 칸을 한 줄로 보여 주고,
   바꿀 수 있는 칸(E·F 일반스킬, R 궁극기)을 누르면 후보 목록이 펼쳐져 눌러서 바로 바꿔 넣음
   ===================================================================== */
const SK_SLOTS=[['n1','E'],['s1','Space'],['n2','F'],['s2','Q'],['r','R']];
function skSlotInfo(k,slot){const g=S.gens[k];
  if(slot==='r'){ensureUlt(k);const i=ultsOf(k).indexOf(g.ult);if(i<0)return null;const id='u'+i;const A=trunkList(k).find(a=>a.id===id);
    return{id,ico:actIcon(k,id,40),name:actName(k,id),desc:A?actDescT(k,A):'',rank:actRank(k,id),max:A?A.max:3,swap:learnedUlts(k).length>1}}
  const A=trunkList(k).find(a=>a.id===slot);if(!A)return null;const r=actRank(k,slot);
  if(slot[0]==='n'){const d=nskDef(k,nskSlotId(k,+slot[1]-1));return{id:slot,ico:actIcon(k,slot,40),name:d?d.name:A.name,desc:actDescT(k,A),rank:r,max:A.max,open:r>0,swap:nskChoices(k).length>2}}
  return{id:slot,ico:actIcon(k,slot,40),name:actName(k,slot),desc:actDescT(k,A),rank:r,max:A.max,open:r>0,swap:false}}
function skCands(k,slot){const g=S.gens[k];
  if(slot==='r')return ultsOf(k).map((u,i)=>[u,i]).filter(([u,i])=>ultUnlocked(k,i)).map(([u,i])=>{const id='u'+i;const A=trunkList(k).find(a=>a.id===id);
    return{v:u,ico:actIcon(k,id,34),name:actName(k,id),desc:A?actDescT(k,A):'',on:g.ult===u,tag:`랭크 ${actRank(k,id)}`}});
  const i=+slot[1]-1,cur=nskSlotId(k,i),other=nskSlotId(k,1-i);
  return nskChoices(k).map(sid=>{const d=nskDef(k,sid);if(!d)return null;
    return{v:sid,ico:skillIcon(d.ico,34),name:d.name,desc:`재사용 ${d.cd}초 · ${d.desc||''}`,on:sid===cur,tag:sid===other?`지금 ${i?'E':'F'} 칸 — 고르면 서로 맞바꿈`:sid[0]==='b'?'기본 기술':'특성 기술'}}).filter(Boolean)}
skillsNowHTML=function(k){const g=S.gens[k];const pick=CT.skpick&&CT.skpick.k===k?CT.skpick.slot:null;
  const slots=SK_SLOTS.map(([s,key])=>{const I=skSlotInfo(k,s);if(!I)return'';const lock=I.open===false;
    return`<button class="skslot ${I.swap&&!lock?'sw':''} ${pick===s?'on':''} ${lock?'lock':''}" data-act="skslot" data-s="${s}" title="${esc(I.name+' — '+I.desc)}">
      <i class="kk">${key}</i>${I.ico}<b>${esc(I.name)}</b><small>${lock?'잠김':`랭크 ${I.rank}/${I.max}`}</small>${I.swap&&!lock?'<em>⇄</em>':''}</button>`}).join('');
  let panel='';if(pick){const C=skCands(k,pick);const key=(SK_SLOTS.find(x=>x[0]===pick)||[])[1];
    panel=`<div class="skpick"><div class="ct2">[${key}] 칸에 넣을 기술 <button class="mini" data-act="skslot" data-s="${pick}" style="float:right">닫기</button></div>
      ${C.map(c=>`<button class="skcand ${c.on?'on':''}" data-act="skset" data-s="${pick}" data-v="${c.v}">${c.ico}<span><b>${esc(c.name)}</b> <span class="tag">${c.on?'지금 사용 중':esc(c.tag)}</span><small>${esc(c.desc)}</small></span></button>`).join('')}
      ${pick!=='r'?'<div class="dim small">특성 나무의 ◆ 기술 칸을 배우면 여기에 후보가 늘어나요</div>':'<div class="dim small">궁극기는 Lv5·15·25에 하나씩 열려요</div>'}</div>`}
  const pass=passOf(k).map((P,i)=>{const r=passRank(k,i);if(!r)return'';return`<div class="sknow">${pIconHTML(k,i,30)}<span><b>${esc(P.name)}</b> <span class="rk">패시브 ${r}/${PASS_MAX}</span><small>${esc(P.d)}</small></span></div>`}).join('');
  return`<section class="card skcard"><div class="ct">기술 칸 <span class="dim small">⇄ 표시 칸을 누르면 다른 기술로 바꿔 넣을 수 있어요</span></div><div class="skslots">${slots}</div>${panel}${pass?`<div class="sklist">${pass}</div>`:''}</section>`};
const _actSK=act;act=function(a,d){
  if(a==='skslot'){const k=CT.gen;const I=skSlotInfo(k,d.s);if(!I||I.open===false){toast('아직 열리지 않은 칸이에요');return}
    if(!I.swap){toast(d.s==='r'?'궁극기가 하나뿐이에요 (Lv15에 두 번째가 열려요)':d.s[0]==='n'?'바꿔 넣을 기술이 아직 없어요 — 특성 나무의 ◆ 기술을 배워 보세요':'이 칸은 바꿀 수 없어요');return}
    CT.skpick=CT.skpick&&CT.skpick.k===k&&CT.skpick.slot===d.s?null:{k,slot:d.s};sfx('click');renderCastle();return}
  if(a==='skset'){const k=CT.gen,g=S.gens[k];
    if(d.s==='r'){g.ult=d.v}
    else{const i=+d.s[1]-1;const cur=[nskSlotId(k,0),nskSlotId(k,1)];if(cur[1-i]===d.v)cur[1-i]=cur[i];cur[i]=d.v;g.nsl=cur}
    saveGame();sfx('buff');CT.skpick=null;renderCastle();return}
  if(a==='gsel')CT.skpick=null;
  return _actSK(a,d)};
(function(){const st=document.createElement('style');st.textContent=`
.skslots{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}
.skslot{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;width:92px;padding:6px 4px;border-radius:10px;border:1px solid rgba(255,255,255,.15);background:rgba(20,16,10,.7);color:#eee;cursor:pointer}
.skslot b{font-size:12px;line-height:1.15;text-align:center}.skslot small{font-size:10px;opacity:.7}
.skslot .kk{position:absolute;top:3px;left:5px;font-style:normal;font-size:10px;color:#ffd27a;font-weight:bold}
.skslot em{position:absolute;top:2px;right:5px;font-style:normal;color:#9fe8ff;font-weight:bold}
.skslot.sw{border-color:rgba(120,200,255,.55)}.skslot.sw:hover{background:rgba(40,60,80,.8)}
.skslot.on{border:2px solid #ffd24a;background:rgba(90,70,20,.85)}.skslot.lock{opacity:.45}
.skpick{margin:6px 0;padding:8px;border-radius:10px;border:1px solid rgba(255,210,74,.5);background:rgba(30,24,12,.85)}
.skcand{display:flex;gap:8px;align-items:center;width:100%;text-align:left;margin:4px 0;padding:6px;border-radius:8px;border:1px solid rgba(255,255,255,.12);background:rgba(0,0,0,.25);color:#eee;cursor:pointer}
.skcand:hover{background:rgba(60,50,20,.6)}.skcand.on{border-color:#7fd07f;background:rgba(30,60,30,.5)}.skcand small{display:block;opacity:.75}
`;document.head.appendChild(st)})();
