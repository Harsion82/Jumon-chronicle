/* =====================================================================
   전투 중 기술 버튼 설명 — PC: 마우스를 올리면 / 모바일: 길게 누르면
   (터치는 손을 뗄 때 기술이 나가고, 0.45초 넘게 누르면 설명만 보여 줌)
   ===================================================================== */
const TIP_BTN={skillBtn:'s1',skill2Btn:'s2',ultBtn:'u',n1Btn:'n1',n2Btn:'n2'};
function hudTipHTML(bid){const C=typeof ctrlGen==='function'?ctrlGen():null;if(!C||!C.gen)return'';const k=C.gen,id=TIP_BTN[bid],g=S.gens[k];
  if(id==='u'){const u=genUlt(C);if(!u)return`<b>궁극기</b><small>Lv${ULT_UNLOCK[0]}이 되면 첫 궁극기가 열려요</small>`;
    const i=ultsOf(k).indexOf(u);const A=ACT_BY['u'+i];return`<b>${esc(ULT[u].name)}</b><span class="tk">궁극기 [R] · 랭크 ${ultRank(k,u)}${A?'/'+A.max:''} · 재사용 ${ULT[u].cd}초</span><small>${esc(ULT_DESC[u]||'')}</small>`}
  const A=ACT_BY[id];if(!A)return'';const r=actRank(k,id);
  if(id==='s2'&&!GEN[k].skill2)return`<b>필살기 2</b><small>이 장수는 아직 두 번째 필살기가 없어요</small>`;
  const nm=id[0]==='n'?((nskDef(k,nskSlotId(k,+id[1]-1))||{}).name||A.name):actName(k,id);
  return`<b>${esc(nm)}</b><span class="tk">${A.name} [${A.key}] · ${r?`랭크 ${r}/${A.max}`:`🔒 Lv${A.lv}에 열림`}</span><small>${esc(actDescT(k,A))}</small>`}
const tipEl=(()=>{const d=document.createElement('div');d.id='hudTip';d.className='hidden';document.body.appendChild(d);return d})();
function showHudTip(btn){const h=hudTipHTML(btn.id);if(!h)return;tipEl.innerHTML=h;tipEl.classList.remove('hidden');
  const r=btn.getBoundingClientRect(),w=tipEl.offsetWidth,hh=tipEl.offsetHeight;
  let x=r.left+r.width/2-w/2;x=Math.max(6,Math.min(innerWidth-w-6,x));let y=r.top-hh-8;if(y<6)y=r.bottom+8;
  tipEl.style.left=x+'px';tipEl.style.top=y+'px'}
function hideHudTip(){tipEl.classList.add('hidden')}
let tipSyn=false,tipHold=null;
addEventListener('pointerdown',e=>{if(tipSyn)return;const b=e.target.closest&&e.target.closest('#'+Object.keys(TIP_BTN).join(',#'));
  if(!b||(e.pointerType!=='touch'&&e.pointerType!=='pen'))return;
  e.stopPropagation();hideHudTip();
  const st={b,id:e.pointerId,long:false,t:setTimeout(()=>{st.long=true;showHudTip(b);if(navigator.vibrate)navigator.vibrate(15)},450)};tipHold=st},true);
function tipRelease(e,cancel){const st=tipHold;if(!st||e.pointerId!==st.id)return;tipHold=null;clearTimeout(st.t);
  if(st.long){setTimeout(hideHudTip,1500);return}
  if(cancel)return;tipSyn=true;try{st.b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch'}))}finally{tipSyn=false}}
addEventListener('pointerup',e=>tipRelease(e,false),true);
addEventListener('pointercancel',e=>tipRelease(e,true),true);
for(const bid in TIP_BTN){const b=$(bid);if(!b)continue;
  b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')showHudTip(b)});
  b.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')hideHudTip()});
  b.addEventListener('contextmenu',e=>e.preventDefault())}
