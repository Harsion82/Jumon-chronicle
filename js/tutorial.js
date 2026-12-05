"use strict";
/* =====================================================================
   첫 튜토리얼 「하랑의 첫걸음」 — 안내역 족장 고한
   · 1부 전투(1장 1막 「성년식 시험」 시작 직후) · 2부 마을(마을이 처음 열릴 때)
   · "해 보세요" 단계는 그 행동을 하면 저절로 넘어감 (언제든 [다음]으로도 넘어감)
   · 끝까지 보면 선물: 해돋이 언월도·맥궁·찰갑 + 운수 주사위 50개 (한 번만) — 건너뛰면 선물 없음 (가락지·곡옥은 따로 얻음)
   · 설정 ⚙ → 「튜토리얼 다시 보기」: 카드로 다시 보고, 선물을 못 받았으면 받음
   · 이미 마을을 쓰던 저장 파일은 다음 마을 방문 때 2부부터(선물 포함)
   ===================================================================== */
const TUT={on:false,part:0,i:0,f:{},chk:0,ring:null,box:null,start:null};
const TS=()=>{S.tut=S.tut||{};return S.tut};
const TUT_P1=[
  {t:'주원아, 오늘은 성년식 시험이다. 아비가 하나씩 일러 주마. 위에는 우리 장수들, 오른쪽 위에는 할 일과 남은 적, 작은 지도가 있다.',hl:['#gens','#objtxt','#minimap']},
  {t:()=>TP_TOUCH()?'움직여 보거라. 화면 왼쪽을 누른 채 끌면 그쪽으로 걷는다.':'움직여 보거라. WASD 키나, 땅을 누르면 그리로 걷는다.',hl:['#joy'],act:'move',go:1},
  {t:'적을 누르면 달려가 친다. 가까이 있으면 저절로 싸우기도 하지. 하나를 쓰러뜨려 보거라.',act:'kill',go:1},
  {t:()=>`큰 원 단추(${TP_TOUCH()?'오른쪽 아래':'Space'})가 필살기다. 한 번 써 보거라.`,hl:['#skillBtn'],act:'skill',go:1},
  {t:()=>`너는 언월도와 활을 함께 쓴다. ⇄ 단추(${TP_TOUCH()?'오른쪽':'V'})로 바꿔 보거라. 레벨·갑옷·장신구는 같이 쓰고, 기술 나무는 따로란다.`,hl:['#lbSwap'],act:'swap',go:1,need:()=>!!document.getElementById('lbSwap')},
  {t:()=>`다른 장수를 직접 부리려면 ${TP_TOUCH()?'위쪽 장수 카드를 누르면':'Tab 키나 위쪽 장수 카드로'} 바꾼다.`,hl:['#gens','#switchBtn'],act:'ctrl',go:1,need:()=>W&&W.gens&&W.gens.filter(g=>!g.dead).length>1},
  {t:'오른쪽 위 단추들: [자동]은 알아서 싸우기, 배속은 빠르게, ❚❚는 잠시 멈추기다. 급할 땐 맡겨도 된다.',hl:['#autoBtn','#spdBtn','#pauseBtn']},
  {t:'아래 소모품 칸(Z·X·C)에 상처약이 있다. 체력이 모자라면 써라. 장터에서 더 살 수 있다.',hl:['#quick']},
  {t:'이제 남은 적을 모두 쓰러뜨려라. 이기면 경험치와 장비를 얻는다. 아비가 지켜보마.'}];
const TUT_P2=[
  {t:'여기가 하랑 마을이다. 건물을 누르면 그곳으로 들어간다 — 촌장의 집(인물)·훈련소·신당·장터·대장간·곳간(가방)…',hl:['#castle .tabs','#village .vspot']},
  {t:'「촌장의 집」(인물)에서 장수를 고르고 장비 칸을 누르면 갑옷과 무기를 입힐 수 있다. 바뀌는 능력치도 같이 보여 준다.',hl:['#castle .tabs button[data-tab=gen]']},
  {t:'레벨이 오르면 특성 포인트(힘·체력…)와 스킬 포인트(특성 나무·기술)가 생긴다. 「자동 찍기」로 성향을 골라도 되고, 마음에 들면 [확정]을 눌러라.'},
  {t:'「훈련소」에서 병사를 고용하고, 전투 중 F1~F4로 부대에 명령을 내린다. 병사가 많을수록 든든하다.',hl:['#castle .tabs button[data-tab=barracks]']},
  {t:'잘 따라왔다, 주원아. 아비가 준비한 선물이다 — 해를 새긴 「해돋이」 언월도와 맥궁, 찰갑, 그리고 운수 주사위 쉰 개. 장비는 너와 함께 자란다. 가락지와 곡옥은… 네 길 위에서 스스로 찾게 될 게다.',gift:1},
  {t:'주사위는 신당의 「점복 천막」에서 굴린다. 무녀 별님이 장비를 점지해 줄 게다. 한번 굴려 보거라!',hl:['#castle .tabs button[data-tab=church]'],gacha:1}];
/* ---------- 상자 ---------- */
function tutBox(){if(TUT.box)return TUT.box;const b=document.createElement('div');b.id='tutBox';b.className='hidden';
  b.innerHTML=`<img src="assets/p_chief.jpg" alt=""><div class="tt"><b>족장 고한</b><span class="tx"></span><em class="hint"></em></div><div class="tb"><button class="mini tskip">건너뛰기</button><button class="mini go tnext">다음 ▶</button></div>`;
  document.body.appendChild(b);TUT.box=b;const r=document.createElement('div');r.id='tutRing';document.body.appendChild(r);TUT.ring=r;
  b.querySelector('.tnext').onclick=e=>{e.stopPropagation();sfx('tut_tick');tutNext()};
  b.querySelector('.tskip').onclick=e=>{e.stopPropagation();tutSkip()};
  const st=document.createElement('style');st.textContent=`
  #tutBox{position:fixed;left:50%;top:64px;transform:translateX(-50%);width:min(640px,92vw);z-index:70;display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:12px;
    background:rgba(24,18,10,.94);border:2px solid #d9b06a;box-shadow:0 6px 24px rgba(0,0,0,.6);color:#f6ead0}
  #tutBox.hidden,#tutRing.hidden{display:none}#tutBox img{width:56px;height:56px;border-radius:50%;object-fit:cover;border:2px solid #d9b06a;flex:none}
  #tutBox .tt{flex:1;display:flex;flex-direction:column;gap:3px;font-size:14px;line-height:1.45}#tutBox .tt b{color:#ffd88a;font-size:13px}
  #tutBox .hint{font-style:normal;font-size:12px;color:#9fffb0}#tutBox .tb{display:flex;flex-direction:column;gap:6px}
  #tutBox.low{top:auto;bottom:12px}
  #tutRing{position:fixed;z-index:69;pointer-events:none;border:3px solid #ffd36a;border-radius:12px;box-shadow:0 0 0 4px rgba(255,211,106,.3),0 0 22px #ffd36a;animation:tutPulse 1s infinite alternate}
  @keyframes tutPulse{from{opacity:.55}to{opacity:1}}
  @media (max-height:500px){#tutBox{top:44px;padding:6px 8px}#tutBox img{width:40px;height:40px}#tutBox .tt{font-size:12px}}`;document.head.appendChild(st);return b}
const tutSteps=()=>TUT.part===1?TUT_P1:TUT_P2;
function tutRingAt(sels){const r=TUT.ring;if(!r)return;let box=null;for(const s of (sels||[])){document.querySelectorAll(s).forEach(el=>{const b=el.getBoundingClientRect();if(!b.width||!b.height||el.offsetParent===null&&getComputedStyle(el).position!=='fixed')return;
    box=box?{l:Math.min(box.l,b.left),t:Math.min(box.t,b.top),r:Math.max(box.r,b.right),b:Math.max(box.b,b.bottom)}:{l:b.left,t:b.top,r:b.right,b:b.bottom}})}
  if(!box){r.classList.add('hidden');return}r.classList.remove('hidden');Object.assign(r.style,{left:box.l-6+'px',top:box.t-6+'px',width:box.r-box.l+12+'px',height:box.b-box.t+12+'px'})}
function tutShow(){const L=tutSteps();while(TUT.i<L.length&&L[TUT.i].need&&!L[TUT.i].need())TUT.i++;
  if(TUT.i>=L.length){tutEndPart();return}const s=L[TUT.i];const b=tutBox();b.classList.remove('hidden');
  b.querySelector('.tx').textContent=typeof s.t==='function'?s.t():s.t;b.querySelector('.hint').textContent=s.act?'👉 직접 해 보세요 — 하면 저절로 넘어가요':'';
  b.querySelector('.tnext').textContent=s.gift?'🎁 선물 받기':s.gacha?'🔮 천막으로':TUT.i===L.length-1?'알겠어요':'다음 ▶';
  TUT.start={x:0,y:0,kills:0,gen:null};if(TUT.part===1&&W){const C=ctrlGen();if(C){TUT.start={x:C.x,y:C.y,gen:C.gen}};TUT.start.kills=W.units.filter(u=>u.team!==0&&u.dead).length}
  TUT.f={};if(TUT.part===1&&typeof paused!=='undefined')paused=!s.go;tutRingAt(s.hl);sfx('tut_tick')}
function tutTick(){if(!TUT.on)return;const s=tutSteps()[TUT.i];if(!s)return;tutRingAt(s.hl);
  if(TUT.part===1){if(!W||W.over){if(W&&W.over)tutPause1();return}const C=ctrlGen();let ok=false;
    if(s.act==='move'&&C&&Math.hypot(C.x-TUT.start.x,C.y-TUT.start.y)>90)ok=true;
    if(s.act==='kill'&&W.units.filter(u=>u.team!==0&&u.dead).length>TUT.start.kills)ok=true;
    if(s.act==='skill'&&TUT.f.skill)ok=true;if(s.act==='swap'&&TUT.f.swap)ok=true;
    if(s.act==='ctrl'&&C&&TUT.start.gen&&C.gen!==TUT.start.gen&&!(C.gen.startsWith('leon')&&TUT.start.gen.startsWith('leon')))ok=true;
    if(ok&&!TUT.f.done){TUT.f.done=1;setTimeout(()=>{if(TUT.on)tutNext()},500)}}}
function tutNext(){const L=tutSteps();const s=L[TUT.i];
  if(s&&s.gift){tutGift();}
  if(s&&s.gacha){TUT.i++;tutHide();TUT.waitGacha=1;try{CT.tab='church';renderCastle()}catch(e){}openGacha();return}
  TUT.i++;if(TUT.i>=L.length){tutEndPart();return}tutShow()}
function tutHide(){if(TUT.box)TUT.box.classList.add('hidden');if(TUT.ring)TUT.ring.classList.add('hidden')}
function tutPause1(){/* 1부 마지막: 전투가 끝나면 상자를 닫고 1부 완료 */if(TUT.part===1){TS().p1=1;saveGame();tutStop()}}
function tutEndPart(){const T=TS();if(TUT.part===1){T.p1=1}else if(TUT.part===2){T.p2=1}saveGame();tutStop();
  if(TUT.part===2||T.p2)toast('🎓 튜토리얼 끝! 막을 깰 때마다, 기능이 열릴 때마다 주사위를 더 받아요')}
function tutStop(){TUT.on=false;tutHide();clearInterval(TUT.chk);TUT.chk=0;if(typeof paused!=='undefined'&&scene==='battle'&&W&&!W.over)paused=false}
function tutSkip(){const T=TS();if(TUT.part===1)T.p1skip=1;else T.p2skip=1;saveGame();tutStop();
  toast('튜토리얼을 건너뛰었어요 — 설정 ⚙ → 「튜토리얼 다시 보기」로 다시 보고 선물을 받을 수 있어요')}
function tutGift(){const T=TS();if(T.gift)return;T.gift=1;try{if(typeof lbLink==='function')lbLink()}catch(e){}const got=setGrantSome(TUT_GIFT_IDS);S.dice=(S.dice||0)+TUT_GIFT_DICE;T.gift50=1;saveGame();sfx('ach_unlock');
  try{const L=S.gens.leon;if(L){const by=id=>{const i=S.inv.find(x=>x.id===id);return i&&i.uid};
    [['weapon','set_glaive'],['armor','set_armor']].forEach(([s,id])=>{const u=by(id);if(u&&canEquip('leon',id))equip('leon',s,u)});
    if(S.gens.leon_bow){const u=by('set_bow');if(u)S.gens.leon_bow.eq.weapon=u}saveGame()}}catch(e){console.error(e)}
  toast('🎁 해돋이 언월도·맥궁·찰갑을 주원에게 입혔어요 · 🎲 운수 주사위 +'+TUT_GIFT_DICE)}
const TUT_GIFT_IDS=['set_glaive','set_bow','set_armor'],TUT_GIFT_DICE=50;
function setGrantSome(ids){setRefresh();const got=[];for(const id of ids)if(SET_PIECES[id]&&!setOwned(id)){grantItem(id);got.push(id)}saveGame();return got}
/* 예전에 주사위 30개만 받은 저장: 20개 더 */
window.addEventListener('load',()=>setTimeout(()=>{try{const T=TS();if(T.gift&&!T.gift50){T.gift50=1;S.dice=(S.dice||0)+20;saveGame();toast('🎲 튜토리얼 선물이 주사위 50개로 늘었어요 — 20개를 더 드려요')}}catch(e){}},2500));
function tutStart(part){if(TUT.on)return;TUT.on=true;TUT.part=part;TUT.i=0;tutBox();tutShow();clearInterval(TUT.chk);TUT.chk=setInterval(tutTick,200)}
/* 행동 알아채기 */
if(typeof useSkill==='function'){const _usTUT=useSkill;useSkill=function(u){const r=_usTUT(u);try{if(TUT.on&&u&&u.team===0)TUT.f.skill=1}catch(e){}return r}}
if(typeof leonSwap==='function'){const _lsTUT=leonSwap;leonSwap=function(u,q){const r=_lsTUT(u,q);try{if(TUT.on&&!q)TUT.f.swap=1}catch(e){}return r}}
/* 시작 때 */
const _beginBattleTUT=beginBattle;beginBattle=function(id){const r=_beginBattleTUT(id);
  try{const T=TS();if(id==='a1_1'&&!T.p1&&!T.p1skip&&!(S.clears||{}).a1_1)setTimeout(()=>{if(W&&W.bid==='a1_1'&&!W.over)tutStart(1)},900)}catch(e){console.error(e)}return r};
function tutTry2(){try{const T=TS();if(S.flags.troops&&!T.p2&&!T.p2skip&&!T.gift&&!TUT.on&&scene!=='battle')setTimeout(()=>{const v=document.getElementById('village');
    if(!TUT.on&&!TS().p2&&scene!=='battle'&&(!$('castle').classList.contains('hidden')||(v&&!v.classList.contains('hidden'))))tutStart(2)},500)}catch(e){}}
const _renderCastleTUT=renderCastle;renderCastle=function(...a){const r=_renderCastleTUT(...a);tutTry2();return r};
if(typeof showVillage==='function'){const _svTUT=showVillage;showVillage=function(...a){const r=_svTUT(...a);tutTry2();return r}}
function tutHook(k){if(k==='gachaClose'&&TUT.waitGacha){TUT.waitGacha=0;TUT.part=2;TS().p2=1;saveGame();TUT.on=false;toast('🎓 튜토리얼 끝! 막을 깰 때마다, 기능이 열릴 때마다 주사위를 더 받아요')}}
/* 결과창·지도로 가면 1부 닫기 */
const _showResultTUT=showResult;showResult=function(...a){if(TUT.on&&TUT.part===1)tutPause1();return _showResultTUT(...a)};
/* ---------- 다시 보기 (카드) ---------- */
function tutReplay(){const all=[...TUT_P1,...TUT_P2].map(s=>typeof s.t==='function'?s.t():s.t);let i=0;const box=$('modalBox');
  const draw=()=>{box.innerHTML=`<div class="picker tutrp"><h3>🎓 하랑의 첫걸음 <span class="dim small">${i+1}/${all.length}</span></h3>
    <div class="tutrow"><img src="assets/p_chief.jpg" alt=""><div>${esc(all[i])}</div></div>
    <div class="btnrow"><button id="trPrev" ${i?'':'disabled'}>◀</button><button id="trX">닫기</button><button id="trNext" class="go">${i===all.length-1?(TS().gift?'끝':'🎁 끝 — 선물 받기'):'다음 ▶'}</button></div></div>`;
    show('modal');$('trPrev').onclick=()=>{i--;sfx('tut_tick');draw()};$('trX').onclick=()=>hide('modal');
    $('trNext').onclick=()=>{sfx('tut_tick');if(i<all.length-1){i++;draw();return}const T=TS();T.p1=T.p1||1;T.p2=1;if(!T.gift)tutGift();saveGame();hide('modal')}};draw()}
if(typeof openSettings==='function'){const _osTUT=openSettings;openSettings=function(){_osTUT();try{const box=$('modalBox');if(box.querySelector('#stTut'))return;const last=[...box.children].filter(e=>e.classList.contains('btnrow')).pop();
  const d=document.createElement('div');d.className='card setc';d.id='stTut';d.innerHTML=`<div class="ct">🎓 튜토리얼 <span class="dim small">${TS().gift?'다시 보기':'끝까지 보면 해돋이 언월도·맥궁·찰갑 + 운수 주사위 50개'}</span></div><div class="btnrow" style="justify-content:flex-start"><button id="stTutGo">튜토리얼 다시 보기</button></div>`;
  if(last&&last.parentNode)last.parentNode.insertBefore(d,last);else box.appendChild(d);$('stTutGo').onclick=()=>{sfx('click');tutReplay()};
  if(typeof tipMark==='function')tipMark('settings')}catch(e){console.error(e)}}}
(function(){const st=document.createElement('style');st.textContent=`.tutrp .tutrow{display:flex;gap:12px;align-items:center;max-width:560px;font-size:15px;line-height:1.5}.tutrp img{width:72px;height:72px;border-radius:50%;object-fit:cover;border:2px solid #d9b06a;flex:none}`;document.head.appendChild(st)})();
