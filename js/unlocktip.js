"use strict";
/* =====================================================================
   기능이 열릴 때 짧은 안내 (카드 1~3장) — 끝까지 보면 운수 주사위 5개 (안내마다 한 번)
   · 전투 중에 열린 안내는 전투가 끝난 뒤(지도·마을에서) 보여 줌
   · 본 안내·못 본 안내는 도감 → 「📖 도움말」에서 다시 보고, 못 받은 주사위도 거기서 받음
   · 이 기능이 생기기 전에 이미 열린 안내는 한꺼번에 띄우지 않고 도움말에 쌓아 둠(알림 한 번)
   · S.tips[id]: 1 = 열림(아직 안 봄) · 2 = 보고 주사위 받음
   ===================================================================== */
const anyLv=n=>Object.keys(S.gens).some(k=>S.gens[k].lv>=n);
const TIPS=[
  {id:'pass1',n:'고유 패시브 Ⅰ',c:()=>anyLv(2),p:['장수마다 고유 패시브가 셋 있어요. Lv2에 첫째(Ⅰ)가 열려요.','인물 → 기술·특성 나무 맨 위 Ⅰ·Ⅱ·Ⅲ 칸에 스킬 포인트를 넣으면 랭크가 올라요(최대 5).']},
  {id:'s2',n:'필살기 2 (Q)',c:()=>anyLv(4),p:['Lv4에 두 번째 필살기가 열려요. 전투에서 Q(모바일은 작은 원 단추)로 써요.','필살기는 스킬 포인트로 승급하면 더 세져요.']},
  {id:'ult',n:'궁극기 (R)',c:()=>anyLv(6),p:['Lv6에 궁극기가 열려요! 전투에서 R(모바일은 오른쪽 아래 큰 단추)로 써요.','재사용이 길지만 판을 뒤집어요. 장수 화면의 기술 칸에서 어떤 궁극기를 쓸지 고를 수 있어요.']},
  {id:'pass2',n:'고유 패시브 Ⅱ',c:()=>anyLv(10),p:['Lv10에 두 번째 고유 패시브(Ⅱ)가 열렸어요. 나무 맨 위 Ⅱ 칸을 확인해 보세요.']},
  {id:'nslot',n:'일반스킬 칸 E·F',c:()=>{for(const k in S.gens){if(!TREES[k])continue;for(const br of TREES[k])for(const n of br.nodes)if(n.act&&rankOf(k,n.id)>0)return true}return false},
    p:['특성 나무의 ◆ 칸을 배우면 새 기술이 생겨요.','장수 화면 「기술 칸」의 ⇄ 표시를 눌러 E·F 칸에 넣으면 전투에서 E·F 키(모바일은 작은 단추)로 써요.']},
  {id:'pass3',n:'고유 패시브 Ⅲ',c:()=>anyLv(25),p:['Lv25에 마지막 고유 패시브(Ⅲ)가 열렸어요. 장수의 개성이 가장 크게 드러나는 칸이에요.']},
  {id:'u1',n:'궁극기 2',c:()=>anyLv(30),p:['Lv30에 두 번째 궁극기가 열려요. 기술 칸의 R에서 둘 중 하나를 골라 써요.']},
  {id:'cap',n:'★ 끝 특성',c:()=>anyLv(35),p:['Lv35에 특성 나무 마지막 줄(★)이 열려요. 한 계통에 포인트를 많이 넣어야 닿아요.','강력한 효과가 있으니 어느 계통을 끝까지 올릴지 정해 보세요. 설계도로 여러 트리를 저장해 둘 수 있어요.']},
  {id:'bijeon',n:'비전 (B)',c:()=>anyLv(40),p:['Lv40에 비전이 열려요. 전투 화면 오른쪽 「비전」 단추나 B 키로 써요.','궁극기와 따로 쓰는 장수만의 큰 기술이에요.']},
  {id:'u2',n:'궁극기 진',c:()=>anyLv(60),p:['Lv60에 궁극기의 진짜 모습 「궁극기 진」이 열려요. R 칸에서 골라 보세요.']},
  {id:'gult',n:'천지 궁극기',c:()=>anyLv(80)&&typeof GLOBAL_ULT!=='undefined'&&Object.keys(S.gens).some(k=>GLOBAL_ULT[k]&&S.gens[k].lv>=80),p:['Lv80, 일부 장수에게 전장 전체를 뒤흔드는 「천지 궁극기」가 열려요.']},
  {id:'join',n:'새 장수 합류',c:()=>Object.keys(S.gens).filter(k=>k!=='leon_bow').length>=3,p:['새 장수가 함께해요! 마을 「인물」에서 장비와 특성을 챙겨 주세요.','전투 중에는 Tab이나 위쪽 장수 카드로 직접 부릴 장수를 바꿔요. 출전할 장수는 인물 화면에서 고를 수 있어요.']},
  {id:'prof',n:'병종 숙련',c:()=>Object.values(S.prof||{}).some(p=>p.lv>=5),p:['병종 숙련이 5가 되었어요. 숙련 5·10에 그 병종 모두에게 특성이 붙어요.','훈련장(병영) → 병종에서 확인해 보세요.']},
  {id:'promo',n:'병사 승급',c:()=>(S.troops||[]).some(t=>t.tier>=1),p:['병사가 베테랑으로 승급했어요! 등급이 오르면 능력치와 생김새가 바뀌어요.','더 키우면 근위까지 올라가요.']},
  {id:'side',n:'보조 전투',c:()=>CHAPTERS.some(c=>(c.side||[]).some(id=>{try{return sideOpen(id)}catch(e){return false}})),p:['지도에 ♻ 보조 전투가 생겼어요. 몇 번이고 다시 할 수 있어요.','경험치는 이야기 전투의 60%이고, 깰 때마다 적이 조금씩 세져요. 레벨과 장비를 모을 때 좋아요.']},
  {id:'diff',n:'전투 난도 하드·지옥',c:()=>Object.keys(S.clears||{}).length>=2,p:['깬 전투는 지도에서 다시 눌러 난도를 고를 수 있어요.','일반을 깨면 하드, 하드를 깨면 지옥이 열려요. 어려울수록 금화·경험치·장비가 좋아요.']},
  {id:'boss',n:'막 보스',c:()=>{try{const n=nextStory();return typeof ACT_BOSS!=='undefined'&&(ACT_BOSS.has(n)||Object.keys(S.clears).some(id=>ACT_BOSS.has(id)))}catch(e){return false}},
    p:['막의 마지막 전투에는 막 보스가 있어요. 체력 막대가 세 개이고, 단계마다 공략이 달라요.','보스가 큰 필살기를 쓰려 하면 미니게임이 떠요. 성공하면 막아 내요(설정에서 끌 수 있어요).']},
  {id:'royal',n:'왕검성 수비대',c:()=>!!S.flags.royal,p:['국경 수비대로 임명되었어요! 마을이 왕검성으로 바뀌고 병사들이 수비대 옷을 입어요.']},
  {id:'sanchae',n:'유랑 산채',c:()=>!!(S.flags.sanchae||S.flags.wander),p:['떠도는 산채가 새 거점이에요. 병사들도 산채 무리의 모습으로 바뀌어요.']},
  {id:'tier',n:'게임 난도 숙련자·마스터',c:()=>{try{return tierUnlocked(1,1)}catch(e){return false}},p:['한 장을 다 깼어요! 설정 ⚙에서 그 장을 숙련자로 다시 할 수 있어요.','레벨·장비는 그대로, 적은 더 세고 보상은 더 좋아요. 숙련자를 깨면 마스터가 열려요.']},
  {id:'evgob',n:'이벤트 던전 — 도깨비 수련터',c:()=>{try{return evUnlocked()}catch(e){return false}},p:['지도에 🎪 이벤트 버튼이 생겼어요. 「도깨비 방망이 수련터」에서는 150초 동안 경험치를 많이 벌어요.','적 레벨은 출전 장수 평균에 맞춰져요. 연속 처치 콤보를 이어 가면 더 많이 받아요.']},
  {id:'evpig',n:'이벤트 던전 — 비밀의 돼지우리',c:()=>{try{return evPigOpen()}catch(e){return false}},p:['「비밀의 돼지우리」가 열렸어요! 10웨이브를 버티면 장비가 쏟아져요. 드물게 황금돼지가 나와요.']},
  {id:'dice',n:'운수 주사위',c:()=>!!(S.diceAct&&Object.keys(S.diceAct).length),p:['막을 처음 깨면 운수 주사위 10개를 받아요(게임 난도마다 따로).','신당 → 🔮 점복 천막에서 무녀 별님에게 장비를 점지받아요. 업적과 도움말로도 받을 수 있어요.']},
  {id:'settings',n:'설정',c:()=>!!(S.tipf&&S.tipf.settings),p:['설정에서 적 규모(1~5단계)를 바꿀 수 있어요. 단계가 높을수록 적이 많고 보상도 좋아요.','필살기 미니게임 켜고 끄기, 튜토리얼 다시 보기도 설정에 있어요.']},
  {id:'talent',n:'특성 나무 도우미',c:()=>!!(S.tipf&&S.tipf.talent),p:['칸마다 색 점은 성향이에요 — 빨강 공격 · 노랑 밸런스 · 초록 부대 · 파랑 방어 · 보라 유틸.','「자동 찍기」·「처음부터」로 성향대로 찍고, 「설계도」에 저장해 두었다가 바꿔 쓸 수 있어요. 찍은 것은 [확정]해야 저장돼요.']}];
const TP=()=>{S.tips=S.tips||{};return S.tips};
function tipMark(k){S.tipf=S.tipf||{};if(!S.tipf[k]){S.tipf[k]=1;saveGame();setTimeout(tipCheck,300)}}
function tipPendingN(){const T=TP();return TIPS.filter(t=>T[t.id]===1).length}
let TIP_OPEN=false;
function tipScan(){if(!S||!S.gens)return[];const T=TP();const fresh=[];for(const t of TIPS){if(T[t.id])continue;let ok=false;try{ok=t.c()}catch(e){}if(ok){T[t.id]=1;fresh.push(t)}}return fresh}
function tipCheck(){if(!S||!S.gens)return;const T=TP();
  if(!S.tipInit){S.tipInit=1;const f=tipScan();saveGame();if(f.length)setTimeout(()=>toast(`📖 도감 → 도움말에 안내 ${f.length}개가 있어요 — 볼 때마다 운수 주사위 5개`),1500);return}
  const f=tipScan();if(f.length)saveGame();
  if(TIP_OPEN||scene==='battle'||(typeof TUT!=='undefined'&&TUT.on)||!$('modal').classList.contains('hidden')||(document.getElementById('gacha')&&!document.getElementById('gacha').classList.contains('hidden')))return;
  const t=f[0];if(t)tipOpen(t.id)}
function tipOpen(id){const t=TIPS.find(x=>x.id===id);if(!t)return;TIP_OPEN=true;let i=0;const box=$('modalBox');const T=TP();
  const draw=()=>{const last=i===t.p.length-1;box.innerHTML=`<div class="picker tipm"><h3>📖 ${esc(t.n)} <span class="dim small">${i+1}/${t.p.length}</span></h3>
    <div class="tiprow"><img src="assets/p_chief.jpg" alt=""><div>${esc(t.p[i])}</div></div>
    <div class="btnrow"><button id="tpX">나중에</button><button id="tpGo" class="go">${last?(T[id]===2?'알겠어요':'알겠어요 · 🎲+5'):'다음 ▶'}</button></div></div>`;show('modal');
    $('tpX').onclick=()=>{TIP_OPEN=false;hide('modal');if(typeof renderCastle==='function'&&!$('castle').classList.contains('hidden'))renderCastle()};
    $('tpGo').onclick=()=>{sfx('tut_tick');if(!last){i++;draw();return}TIP_OPEN=false;hide('modal');
      if(T[id]!==2){T[id]=2;S.dice=(S.dice||0)+5;saveGame();toast(`🎲 운수 주사위 +5 — 「${t.n}」 안내`)}
      if(!$('castle').classList.contains('hidden'))renderCastle();setTimeout(tipCheck,400)}};draw()}
/* 알아보는 때: 지도·마을·결과창 다음 */
const _showMapTIP=showMap;showMap=function(...a){const r=_showMapTIP(...a);setTimeout(tipCheck,700);return r};
const _renderCastleTIP=renderCastle;renderCastle=function(...a){const r=_renderCastleTIP(...a);
  try{if(CT.tab==='gen'&&CT.gview==='skill')tipMark('talent')}catch(e){}if(!TIP_OPEN)setTimeout(tipCheck,600);return r};
/* 도감: 도움말 */
function tipHTML(){const T=TP();const open=CT.tipOpen;const n=tipPendingN();
  const head=`<div class="ct">📖 도움말 <span class="dim small">${n?`안 본 안내 ${n}개 — 볼 때마다 🎲5`:'열린 기능 안내를 다시 볼 수 있어요'}</span><button class="mini ${n?'go':''}" data-act="tiptog" style="margin-left:auto">${open?'접기':'열기'}</button></div>`;
  if(!open)return`<div class="card tipc">${head}</div>`;
  return`<div class="card tipc">${head}<div class="tipl">${TIPS.map(t=>{const s=T[t.id]||0;return s?`<button class="mini ${s===1?'go':''}" data-act="tipsee" data-id="${t.id}">${s===1?'🆕 ':''}${esc(t.n)}${s===1?' · 🎲5':''}</button>`:`<span class="mini lock">🔒 ???</span>`}).join('')}</div></div>`}
const _viewCodexTIP=viewCodex;viewCodex=function(){return tipHTML()+_viewCodexTIP()};
const _actTIP=act;act=function(a,d){if(a==='tiptog'){CT.tipOpen=!CT.tipOpen;sfx('click');renderCastle();return}if(a==='tipsee'){sfx('click');tipOpen(d.id);return}return _actTIP(a,d)};
(function(){const st=document.createElement('style');st.textContent=`.tipm .tiprow{display:flex;gap:12px;align-items:center;max-width:540px;font-size:15px;line-height:1.5}.tipm img{width:64px;height:64px;border-radius:50%;object-fit:cover;border:2px solid #d9b06a;flex:none}
  .tipc .tipl{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.tipc .lock{opacity:.45;padding:4px 8px;border-radius:6px;border:1px dashed rgba(255,255,255,.2)}`;document.head.appendChild(st)})();
