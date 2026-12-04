"use strict";
/* =====================================================================
   인물창 기술 설명 띄우기 — 마우스를 올리면 바로 설명 창이 뜸 (PC)
   · 기술 칸(E·Space·F·Q·R), 바꿔 넣을 기술 후보, 특성 나무 칸·기술 줄기·고유 패시브
   · 브라우저 기본 말풍선(title)은 늦게 뜨고 짧아서, 그 자리에 바로 뜨는 설명 창을 씀
   ===================================================================== */
(function(){
  const fine=()=>{try{return matchMedia('(pointer:fine)').matches}catch(e){return true}};
  const tip=document.createElement('div');tip.id='skTip';tip.className='hidden';document.body.appendChild(tip);
  const st=document.createElement('style');st.textContent=`
  #skTip{position:fixed;z-index:80;max-width:320px;padding:8px 11px;border-radius:9px;background:rgba(18,14,10,.96);border:1px solid #d9b06a;
    box-shadow:0 6px 18px rgba(0,0,0,.6);color:#f3e6c8;font-size:13px;line-height:1.45;pointer-events:none}
  #skTip.hidden{display:none}#skTip b{display:block;color:#ffd88a;font-size:14px;margin-bottom:2px}#skTip .tk{display:block;font-size:11px;color:#9fd0ff;margin-bottom:4px}
  #skTip .ds{display:block}#skTip .lk{display:block;margin-top:4px;color:#ff9a8a;font-size:12px}`;document.head.appendChild(st);
  const k=()=>CT.gen;
  function info(el){const K=k();if(!K||!S.gens[K])return null;
    if(el.classList.contains('skslot')){const I=typeof skSlotInfo==='function'?skSlotInfo(K,el.dataset.s):null;if(!I)return null;
      const key=(SK_SLOTS.find(x=>x[0]===el.dataset.s)||[])[1];return{n:I.name,t:`[${key}] · ${I.open===false?'잠김':`랭크 ${I.rank}/${I.max}`}${I.swap?' · 눌러서 바꾸기':''}`,d:I.desc}}
    if(el.classList.contains('skcand')){const C=(typeof skCands==='function'?skCands(K,el.dataset.s):[]).find(c=>c.v===el.dataset.v);return C?{n:C.name,t:C.tag||'',d:C.desc}:null}
    if(el.classList.contains('tn2')){const t=el.dataset.t;
      if(t==='n'){const n=TREES[K]&&TREES[K][+el.dataset.b]&&TREES[K][+el.dataset.b].nodes[+el.dataset.i];if(!n)return null;const rk=rankOf(K,n.id),mx=n.max||5;
        let st=null;try{st=learnState(K,+el.dataset.b,+el.dataset.i)}catch(e){}
        return{n:n.name.replace(/^[◆★] /,''),t:`${n.act?'◆ 새 기술':n.row===5?'★ 끝 특성':'특성'} · 랭크 ${rk}/${mx}`,d:n.desc||modText(n.mods||{}),l:st&&!st.ok&&!/최대|끝까지|다 배/.test(st.why||'')?st.why:''}}
      if(t==='p'){const P=passOf(K)[+el.dataset.i];if(!P)return null;const r=passRank(K,+el.dataset.i);const s=passUpState(K,+el.dataset.i);
        return{n:P.name,t:`고유 패시브 ${['Ⅰ','Ⅱ','Ⅲ'][+el.dataset.i]||''} · 랭크 ${r}/${PASS_MAX}`,d:`${P.d||''}${P.mods?` · 랭크당 ${modText(P.mods)}`:''}`,l:!s.ok&&!s.done?s.why:''}}
      if(t==='a'){const A=ACT_BY[el.dataset.id];if(!A)return null;const r=actRank(K,A.id);const s=actUpState(K,A.id);
        return{n:actName(K,A.id),t:`${A.name} [${A.key}] · ${r?`랭크 ${r}/${A.max}`:`Lv${A.lv}에 열림`}`,d:actDescT(K,A)+(A.per&&r&&r<A.max?` · 승급마다 ${A.per}`:''),l:!s.ok&&!s.done&&r?s.why:''}}}
    return null}
  let cur=null;
  document.addEventListener('mouseover',e=>{if(!fine())return;const el=e.target.closest&&e.target.closest('#cBody .skslot,#cBody .skcand,#cBody .tn2');
    if(el===cur)return;cur=el;if(!el){tip.classList.add('hidden');return}let I=null;try{I=info(el)}catch(err){}
    if(!I){tip.classList.add('hidden');return}if(el.title){el.dataset.t0=el.title;el.removeAttribute('title')}
    tip.innerHTML=`<b>${esc(I.n)}</b>${I.t?`<span class="tk">${esc(I.t)}</span>`:''}<span class="ds">${esc(I.d||'')}</span>${I.l?`<span class="lk">🔒 ${esc(I.l)}</span>`:''}`;
    tip.classList.remove('hidden');const b=el.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
    let x=b.right+8,y=b.top;if(x+w>innerWidth-6)x=b.left-w-8;if(x<6)x=Math.max(6,Math.min(innerWidth-w-6,b.left));if(y+h>innerHeight-6)y=innerHeight-h-6;if(x===b.left&&y<b.bottom)y=b.bottom+6;if(y+h>innerHeight-6)y=b.top-h-6;
    tip.style.left=x+'px';tip.style.top=Math.max(6,y)+'px'});
  const hideT=()=>{cur=null;tip.classList.add('hidden')};document.addEventListener('mousedown',hideT,true);document.addEventListener('scroll',hideT,true);
})();
