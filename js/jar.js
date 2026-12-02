"use strict";
/* =====================================================================
   미송리 단지 — 고조선의 대표 토기 「미송리식 토기」(두 귀 달린 단지)에서 이름을 딴 보조 가방
   · 같은 부위(무기끼리 · 방어구끼리 · 장신구끼리) 장비를 2~4개 넣고 흔들면 새 장비 하나로 바뀜
   · 기준 등급 = 넣은 것 중 가장 낮은 등급 · 결과 아이템 레벨 = 넣은 것 중 가장 높은 레벨
   · 한 등급 위: 2개 40% · 3개 55% · 4개 70% / 나머지는 같은 등급 : 아래 : 깨짐 = 50 : 10 : 5
     (전설은 위가 없어 35%도 전설 · 노멀은 아래가 없어 10%도 노멀) · 종류는 같은 부위 안에서 무작위
   · 넣은 장비는 가방에서 빠져 단지에 보관 (칸을 누르면 꺼냄). 장착 중인 장비는 못 넣음
   · 그림 assets/misong_jar.png 가 있으면 씀, 없으면 🏺
   ===================================================================== */
const JAR_MAX=4,JAR_UP={2:40,3:55,4:70};
/* 넣은 개수에 따라 상승 확률 40/55/70%, 나머지는 같은 등급 : 하락 : 깨짐 = 50 : 10 : 5 비율로 나눔 */
function jarOdds(n){const up=JAR_UP[Math.min(4,Math.max(2,n))],r=100-up;return[[up,1],[r*50/65,0],[r*10/65,-1],[r*5/65,null]]}
let JAR_IMG=null;(function(){const im=new Image();im.onload=()=>{JAR_IMG=im.src};im.src='assets/misong_jar.png?v=2'})();
function jarList(){S.jar=S.jar||[];return S.jar}
function jarIcon(sz){return JAR_IMG?`<img src="${JAR_IMG}" style="width:${sz}px;height:${sz}px;object-fit:contain;vertical-align:middle">`:`<span style="font-size:${Math.round(sz*.8)}px">🏺</span>`}
function jarPut(uid){const J=jarList();if(J.length>=JAR_MAX){toast(`단지에는 ${JAR_MAX}개까지 넣을 수 있어요`);return false}
  const i=S.inv.find(x=>x.uid===uid);if(!i||!ITEMS[i.id])return false;if(equippedBy(uid)){toast('장착 중인 장비는 넣을 수 없어요');return false}
  const it=ITEMS[i.id];if(J.length&&ITEMS[J[0].id]&&ITEMS[J[0].id].slot!==it.slot){toast('같은 부위 장비끼리만 넣을 수 있어요 (무기끼리 · 방어구끼리 · 장신구끼리)');return false}
  S.inv=S.inv.filter(x=>x.uid!==uid);J.push(i);saveGame();sfx('click');return true}
function jarTake(k){const J=jarList();const i=J[k];if(!i)return;J.splice(k,1);S.inv.push(i);saveGame();sfx('click')}
function jarInfo(){const J=jarList();if(J.length<2)return null;const L=J.map(i=>ITEMS[i.id]).filter(Boolean);
  return{slot:L[0].slot,g:Math.min(...L.map(x=>x.grade)),lv:Math.max(...L.map(x=>x.ilvl||1))}}
function jarShake(){const J=jarList(),f=jarInfo();if(!f)return;let r=Math.random()*100,d;for(const [p,v] of jarOdds(J.length)){if(r<p){d=v;break}r-=p}
  J.forEach(i=>{if(S.dyn&&S.dyn[i.id]&&!S.inv.some(x=>x.id===i.id))delete S.dyn[i.id]});S.jar=[];
  if(d===null){saveGame();sfx(SFXS.forge_dis?'forge_dis':'die');jarResult(null,'깨짐',f);return}
  const g=Math.max(1,Math.min(5,f.g+d));let def;
  if(g>=4){const pool=Object.keys(ITEMS).filter(k=>ITEMS[k].fixed&&!ITEMS[k].dyn&&ITEMS[k].grade===g&&ITEMS[k].slot===f.slot);def=makeSpecial(rnd(pool),f.lv)}
  else{const T=Object.keys(f.slot==='weapon'?WTYPES:f.slot==='armor'?ATYPES:ACC_KINDS);def=makeItem(f.slot,rnd(T),g,f.lv)}
  const id=registerItem(def);_grantItemL(id);saveGame();sfx(g>f.g?(SFXS.forge_fuse?'forge_fuse':'lvup'):'coins');
  jarResult(id,g>f.g?'등급 상승!':g<f.g?'등급 하락…':'같은 등급',f)}
function jarResult(id,tag,f){const box=$('modalBox');const it=id&&ITEMS[id];
  box.innerHTML=`<div class="picker jarres"><h3>${jarIcon(40)} 미송리 단지</h3><div class="jartag ${!it?'bad':tag==='등급 상승!'?'up':tag==='등급 하락…'?'down':''}">${tag}</div>
    ${it?itemRowHTML(it,'',id):'<div class="dim" style="text-align:center;padding:16px">단지 속 장비가 모두 깨져 버렸어요…</div>'}
    <div class="btnrow"><button id="jarok">확인</button></div></div>`;show('modal');$('jarok').onclick=()=>{hide('modal');keepScroll(renderCastle)}}
/* ---------- 가방 화면: 단지 카드 ---------- */
function jarCardHTML(){const J=jarList(),f=jarInfo();const slots=[];for(let k=0;k<JAR_MAX;k++){const i=J[k];
    slots.push(i&&ITEMS[i.id]?`<button class="jslot" data-jt="${k}" style="--gc:${GRADE_COLOR[ITEMS[i.id].grade]}" title="눌러서 꺼내기">${iconHTML(i.id,34)}<i>${ITEMS[i.id].ilvl||''}</i></button>`:`<div class="jslot empty"></div>`)}
  const sn=f?{weapon:'무기',armor:'방어구',acc:'장신구'}[f.slot]:'';
  return`<div class="jarcard"><div class="jarh">${jarIcon(30)} <b>미송리 단지</b> <small class="dim">고조선 두 귀 단지 — 같은 부위 장비 2~4개를 넣고 흔들면 새 장비 하나</small></div>
    <div class="jarrow"><div class="jslots">${slots.join('')}</div>
      <div class="jarside">${f?`<small>기준: <b style="color:${GRADE_COLOR[f.g]}">${GRADE[f.g]}</b> ${sn} · Lv${f.lv}</small>`:'<small class="dim">장비를 두 번 누르거나 단지로 끌어다 놓으세요 (폰은 길게 눌러 끌기)</small>'}
        <small class="jodds">${(()=>{const n=Math.max(2,J.length),o=jarOdds(n);return`${J.length<2?'2개 기준 ':n+'개 · '}⬆ ${o[0][0]}% · = ${Math.round(o[1][0])}% · ⬇ ${Math.round(o[2][0])}% · 💥 ${Math.round(o[3][0])}%`})()}<br><span class="dim">많이 넣을수록 ⬆: 2개 40% · 3개 55% · 4개 70%</span></small>
        <span><button class="mini${S.jarMode?' on':''}" id="jarMode">넣기 모드 ${S.jarMode?'켬':'끔'}</button> <button class="mini" id="jarGo" ${f?'':'disabled'}>🏺 흔들기</button></span></div></div></div>`}
const _viewBagJ=viewBag;viewBag=function(){const h=_viewBagJ();const k='<div class="gearGrid">';const i=h.indexOf(k);return i<0?h:h.slice(0,i)+jarCardHTML()+h.slice(i)};
document.addEventListener('click',e=>{const t=e.target;
  const js=t.closest&&t.closest('.jslot[data-jt]');if(js){e.stopPropagation();jarTake(+js.dataset.jt);keepScroll(renderCastle);return}
  if(t.id==='jarMode'){e.stopPropagation();S.jarMode=!S.jarMode;keepScroll(renderCastle);return}
  if(t.id==='jarGo'){e.stopPropagation();jarShake();return}
  if(S.jarMode&&CT.tab==='bag'){const c=t.closest&&t.closest('.gcell:not(.fcell)');if(c&&$('cBody').contains(c)){e.stopPropagation();e.preventDefault();if(typeof hideGearTip==='function')hideGearTip();if(jarPut(+c.dataset.uid))keepScroll(renderCastle)}}},true);
/* 설명 창(고정)에 「단지에」 버튼 */
const _gearTipJ=gearTip;gearTip=function(uid,anchor,pinned){_gearTipJ(uid,anchor,pinned);const t=$('gtip');if(!pinned||!t||CT.tab!=='bag')return;
  const bar=t.querySelector('.g3act')||(()=>{t.insertAdjacentHTML('beforeend','<div class="g3act"></div>');return t.querySelector('.g3act')})();
  const b=document.createElement('button');b.textContent='🏺 단지에';if(equippedBy(uid))b.disabled=true;b.onclick=e=>{e.stopPropagation();hideGearTip();if(jarPut(uid))keepScroll(renderCastle)};bar.appendChild(b)};
(function(){const st=document.createElement('style');st.textContent=`
#cBody .jarcard{grid-column:1/-1;border:1px solid rgba(200,150,80,.5);border-radius:10px;padding:6px 8px;background:linear-gradient(90deg,rgba(90,55,25,.35),rgba(40,25,15,.25));margin-bottom:6px}
.jarh{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.jarh b{color:#ffd27a}
.jarrow{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:4px}.jslots{display:flex;gap:5px}
.jslot{position:relative;width:46px;height:46px;padding:0!important;display:grid;place-items:center;border:2px solid var(--gc,#7a5a3a)!important;border-radius:8px!important;background:rgba(0,0,0,.35)!important}
.jslot.empty{border:2px dashed rgba(200,150,80,.45);background:rgba(0,0,0,.2)}.jslot i{position:absolute;left:2px;bottom:0;font-style:normal;font-size:9px;color:#ddd;text-shadow:0 0 2px #000}
.jarside{display:flex;flex-direction:column;gap:3px;font-size:12px}.jodds{color:#cfe8cf}.jarside .on{background:#5a4214!important;border-color:#ffd27a!important}
.jarres .jartag{text-align:center;font-size:22px;font-weight:900;margin:6px 0;color:#ffe9b0}.jartag.up{color:#9fffb0}.jartag.down{color:#ffb07a}.jartag.bad{color:#ff7a7a}`;document.head.appendChild(st)})();
/* ---------- 끌어서 넣기: 가방 장비 칸을 단지로 끌어다 놓기 ----------
   · 마우스: 누른 채 움직이면 바로 끌기 · 터치: 0.3초 길게 누르면 끌기(짧게 밀면 평소처럼 화면이 내려감) */
(function(){let D=null,justDragged=0;
  const end=()=>{if(D){if(D.ghost)D.ghost.remove();document.querySelectorAll('.jarcard.over').forEach(e=>e.classList.remove('over'));clearTimeout(D.t)}D=null};
  const startDrag=()=>{if(!D||D.on)return;D.on=true;const it=ITEMS[(S.inv.find(i=>i.uid===D.uid)||{}).id];if(!it){end();return}
    const g=document.createElement('div');g.className='jghost';g.innerHTML=iconHTML(S.inv.find(i=>i.uid===D.uid).id,44);g.style.borderColor=GRADE_COLOR[it.grade];document.body.appendChild(g);D.ghost=g;
    if(typeof hideGearTip==='function')hideGearTip();move(D.x,D.y);if(navigator.vibrate)try{navigator.vibrate(15)}catch(e){}};
  const over=(x,y)=>{const el=document.elementFromPoint(x,y);return el&&el.closest&&el.closest('.jarcard')};
  const move=(x,y)=>{if(!D||!D.ghost)return;D.ghost.style.left=(x-26)+'px';D.ghost.style.top=(y-26)+'px';const j=document.querySelector('.jarcard');if(j)j.classList.toggle('over',!!over(x,y))};
  document.addEventListener('pointerdown',e=>{if(CT.tab!=='bag'||e.button>0)return;const c=e.target.closest&&e.target.closest('#cBody .gcell:not(.fcell)');if(!c)return;
    D={uid:+c.dataset.uid,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,touch:e.pointerType!=='mouse',on:false};
    if(D.touch)D.t=setTimeout(startDrag,300)},true);
  document.addEventListener('pointermove',e=>{if(!D)return;D.x=e.clientX;D.y=e.clientY;const d=Math.hypot(D.x-D.sx,D.y-D.sy);
    if(!D.on){if(D.touch){if(d>10){clearTimeout(D.t);D=null}return}if(d>6)startDrag();else return}
    e.preventDefault();move(D.x,D.y)},{capture:true,passive:false});
  document.addEventListener('touchmove',e=>{if(D&&D.on)e.preventDefault()},{capture:true,passive:false});
  document.addEventListener('pointerup',e=>{if(!D)return;const was=D.on,uid=D.uid,x=e.clientX,y=e.clientY;end();if(!was)return;justDragged=Date.now();
    if(over(x,y)){if(jarPut(uid))keepScroll(renderCastle)}},true);
  document.addEventListener('pointercancel',end,true);
  document.addEventListener('click',e=>{if(Date.now()-justDragged<350){e.stopPropagation();e.preventDefault()}},true);
  document.addEventListener('contextmenu',e=>{if(D&&D.touch)e.preventDefault()},true);
  const st=document.createElement('style');st.textContent=`
.jghost{position:fixed;z-index:200;width:52px;height:52px;display:grid;place-items:center;border:2px solid #ffd27a;border-radius:10px;background:rgba(20,14,8,.85);pointer-events:none;box-shadow:0 6px 18px rgba(0,0,0,.6);transform:scale(1.08)}
#cBody .jarcard.over{outline:3px dashed #ffd27a;outline-offset:2px;background:linear-gradient(90deg,rgba(140,90,30,.55),rgba(60,35,15,.4))}
#cBody .gcell{-webkit-touch-callout:none;user-select:none}`;document.head.appendChild(st)})();
/* 두 번 눌러 넣기 (더블클릭 · 폰은 두 번 톡톡) */
(function(){let last={uid:null,t:0};
  document.addEventListener('click',e=>{if(CT.tab!=='bag')return;const c=e.target.closest&&e.target.closest('#cBody .gcell:not(.fcell)');if(!c)return;const uid=+c.dataset.uid,now=Date.now();
    if(last.uid===uid&&now-last.t<350){last={uid:null,t:0};e.stopPropagation();e.preventDefault();if(typeof hideGearTip==='function')hideGearTip();if(jarPut(uid))keepScroll(renderCastle);return}
    last={uid,t:now}},true)})();
