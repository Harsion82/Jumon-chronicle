"use strict";
/* =====================================================================
   스타크래프트식 조작 (PC) + 모바일 버튼
   · 마우스 끌기: 장수·병사 함께 선택 (Shift 더하기) · 아군 클릭: 하나 선택
   · 오른쪽 클릭: 선택한 유닛이 그 자리로 이동만 (싸우지 않음) → 도착하면 다시 자동 전투
   · A 누르고 땅 왼쪽 클릭: 공격 이동 — 가는 길에 사거리 안 적은 치면서 이동 → 도착하면 자동 전투
   · S: 멈춤(이동 명령 취소) · Ctrl+A: 전 부대 선택 · Ctrl+1~9: 분대 지정 · 1~9: 분대 선택 (두 번 누르면 화면 이동)
   · 부대 명령(따라와·돌격·대기·후퇴)은 F1~F4 · 장수 직접 이동은 방향키 (WASD는 A·S와 겹쳐 끔)
   · 모바일(터치)은 예전 조작 그대로 (선택 모드 · 땅 눌러 이동)
   ===================================================================== */
const RTS={atk:false,groups:{},lastNum:null,lastT:0};
const RTS_DESK=!matchMedia('(pointer:coarse)').matches;   /* 모바일(터치)은 예전 조작 그대로 */
function rtsPickable(u){return!u.dead&&u.team===0&&!u.escort&&!u.petOwner&&!(u.npcAlly&&!u.isGen)}
const _selectBoxO=selectBox,_allyAtO=allyAt,_moveSelO=moveSel;
selectBox=function(x0,y0,x1,y1,add){if(!RTS_DESK)return _selectBoxO(x0,y0,x1,y1,add);W.sel=W.sel||new Set();const [ax,ay]=scr2w(Math.min(x0,x1),Math.min(y0,y1)),[bx,by]=scr2w(Math.max(x0,x1),Math.max(y0,y1));
  if(!add)W.sel=new Set();W.units.forEach(u=>{if(rtsPickable(u)&&u.x>=ax&&u.x<=bx&&u.y-16>=ay-10&&u.y-16<=by+10)W.sel.add(u.id)});if(selList().length)sfx('click');selUi()};
allyAt=function(wx,wy){if(!RTS_DESK)return _allyAtO(wx,wy);let best=null,bd=24;for(const u of W.units){if(!rtsPickable(u))continue;const d=Math.hypot(u.x-wx,u.y-18-wy);if(d<bd+(u.isGen?8:0)){bd=d;best=u}}return best};
function rtsOrder(wx,wy,atk,list){const L=list||selList();if(!L.length)return false;if(!walkable(wx,wy)){toast('갈 수 없는 곳이에요');return true}
  L.sort((a,b)=>dist(a,{x:wx,y:wy})-dist(b,{x:wx,y:wy})).forEach((u,i)=>{const o=i?slotOff(i-1):{x:0,y:0};let tx=wx+o.x*.8,ty=wy+o.y*.8;if(!walkable(tx,ty)){tx=wx;ty=wy}
    u.mv={x:tx,y:ty,atk:!!atk,t0:W.time,lim:W.time+Math.hypot(u.x-tx,u.y-ty)/Math.max(30,u.spd||60)*1.8+2.5,bd:1e9,bt:W.time};u.mvArrived=false;u.target=null;u.path=null});
  W.selMark={x:wx,y:wy,t:1.2,atk:!!atk};sfx('order');return true}
moveSel=function(wx,wy){return RTS_DESK?rtsOrder(wx,wy,false):_moveSelO(wx,wy)};
/* 이동 중 행동 (장수·병사 공통) */
function rtsStep(u,dt){const m=u.mv;const d=Math.hypot(u.x-m.x,u.y-m.y);
  if(d<m.bd-6){m.bd=d;m.bt=W.time}
  if(d<=26||W.time>m.lim||(W.time-m.bt>1.5&&d<90)){u.mv=null;u.mvArrived=false;u.moving=false;return false}   // 도착(또는 붐벼서 더 못 감) → 평소 자동 전투로
  if(m.atk){const R=u.kind==='melee'?130:rngOf(u)+40;const t=retarget(u,()=>nearestEnemy(u,R));if(t&&dist(u,t)<R+12){(u.kind==='ranged'||u.kind==='healer'?rangedFight:fight)(u,t,dt);return true}}
  if(u.kind==='healer'){const h=healTarget(u);if(h&&dist(u,h)<=u.rng)doHeal(u,h)}
  moveTo(u,m.x,m.y,dt,1.12);return true}
const _allyTroopRT=allyTroop;allyTroop=function(u,dt){if(u.mv&&u.mv.t0!==undefined&&rtsStep(u,dt))return;return _allyTroopRT(u,dt)};
const _allyGenAIRT=allyGenAI;allyGenAI=function(u,dt){if(u.mv&&u.mv.t0!==undefined&&rtsStep(u,dt))return;return _allyGenAIRT(u,dt)};
const _playerControlRT=playerControl;playerControl=function(u,dt){const k=input.keys,j=input.joyVec;const manual=k.ArrowLeft||k.ArrowRight||k.ArrowUp||k.ArrowDown||(j&&(Math.abs(j.x)>.1||Math.abs(j.y)>.1));
  if(u.mv&&manual)u.mv=null;if(u.mv&&u.mv.t0!==undefined&&rtsStep(u,dt))return;return _playerControlRT(u,dt)};
/* 키보드 */
function rtsSelectAll(){W.sel=new Set(W.units.filter(rtsPickable).map(u=>u.id));sfx('click');selUi()}
function rtsGroupSave(n){const L=selList();if(!L.length){toast('먼저 유닛을 고르세요');return}RTS.groups[n]=L.map(u=>u.id);W.grp=RTS.groups;toast(`분대 ${n} 지정 (${L.length})`);rtsBar()}
function rtsGroupSel(n){const ids=(RTS.groups[n]||[]).filter(id=>W.units.some(u=>u.id===id&&!u.dead));if(!ids.length){toast(`분대 ${n}이 비어 있어요 (Ctrl+${n} 또는 Shift+${n}으로 지정)`);return}
  W.sel=new Set(ids);sfx('click');selUi();const now=performance.now();
  if(RTS.lastNum===n&&now-RTS.lastT<400){const L=selList();W.cam.x=L.reduce((s,u)=>s+u.x,0)/L.length;W.cam.y=L.reduce((s,u)=>s+u.y,0)/L.length}RTS.lastNum=n;RTS.lastT=now}
function rtsAtkMode(on){RTS.atk=on;document.body.classList.toggle('rtsatk',on);rtsBar()}
addEventListener('keydown',e=>{if(!RTS_DESK)return;if(typeof scene==='undefined'||scene!=='battle'||!W||W.over||paused||dialogOpen)return;
  const c=e.code;const dig=/^Digit([1-9])$/.exec(c);
  if(dig){e.stopImmediatePropagation();e.preventDefault();const n=+dig[1];if(e.ctrlKey||e.metaKey||e.shiftKey)rtsGroupSave(n);else rtsGroupSel(n);return}
  if(c==='KeyA'){e.stopImmediatePropagation();e.preventDefault();if(e.ctrlKey||e.metaKey){rtsSelectAll();return}rtsAtkMode(true);return}
  if(c==='KeyS'){e.stopImmediatePropagation();e.preventDefault();selList().forEach(u=>{u.mv=null;u.mvArrived=false});rtsAtkMode(false);return}
  if(c==='KeyW'||c==='KeyD'){e.stopImmediatePropagation();return}
  const F={F1:'follow',F2:'charge',F3:'hold',F4:'retreat'}[c];if(F){e.preventDefault();e.stopImmediatePropagation();setOrder(F);return}
  if(c==='Escape'&&RTS.atk){rtsAtkMode(false);e.stopImmediatePropagation()}},true);
/* 마우스: A 다음 왼쪽 클릭 = 공격 이동 · 왼쪽 클릭으로는 선택만(이동은 오른쪽 클릭) */
const _selTapRT=selTap;selTap=function(cx,cy,e){if(!RTS_DESK)return _selTapRT(cx,cy,e);if(!W||W.over)return false;const [wx,wy]=scr2w(cx,cy);
  if(RTS.atk){const L=selList().length?null:W.units.filter(rtsPickable);rtsOrder(wx,wy,true,L);rtsAtkMode(false);return true}
  const a=allyAt(wx,wy);if(a){W.sel=W.sel||new Set();if(!(e&&e.shiftKey))W.sel=new Set();(e&&e.shiftKey&&W.sel.has(a.id))?W.sel.delete(a.id):W.sel.add(a.id);sfx('click');selUi();return true}
  const touch=e&&e.pointerType&&e.pointerType!=='mouse';if(touch&&selList().length)return rtsOrder(wx,wy,RTS.atkTouch);return false};
/* 선택 줄 (모바일·PC 공통): 전체 · 공격 이동 · 분대 1~3 */
function rtsBar(){const bar=$('selBar');if(!bar||!RTS_DESK)return;let x=bar.querySelector('.rtsx');if(!x){x=document.createElement('span');x.className='rtsx';bar.appendChild(x);
    x.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();const k=b.dataset.r;
      if(k==='all')rtsSelectAll();else if(k==='atk'){RTS.atkTouch=!RTS.atkTouch;rtsBar()}else if(k[0]==='g'){const n=+k[1];b._lp=setTimeout(()=>{b._lp=null;rtsGroupSave(n)},550)}});
    x.addEventListener('pointerup',e=>{const b=e.target.closest('button');if(!b||!b.dataset.r||b.dataset.r[0]!=='g')return;e.stopPropagation();if(b._lp){clearTimeout(b._lp);b._lp=null;rtsGroupSel(+b.dataset.r[1])}})}
  x.innerHTML=`<button data-r="all">전체</button><button data-r="atk" class="${RTS.atkTouch?'on':''}">⚔ 공격 이동${RTS.atkTouch?' 켬':''}</button>`+[1,2,3].map(n=>`<button data-r="g${n}" class="${RTS.groups[n]&&RTS.groups[n].length?'has':''}" title="누르면 선택 · 길게 누르면 지금 선택을 분대로">분대${n}</button>`).join('');
  const t=bar.querySelector('.dim');if(t)t.textContent=matchMedia('(pointer:coarse)').matches?'땅을 눌러 이동 (⚔ 켜면 공격 이동)':'우클릭 이동 · A+클릭 공격 이동 · S 멈춤'}
const _selUiRT=selUi;selUi=function(){_selUiRT();rtsBar()};
/* 전투가 바뀌면 분대·모드 초기화 · 버튼 글자 바꾸기 · 안내 */
const _newBattleRT=newBattle;newBattle=function(id){const r=_newBattleRT(id);RTS.groups={};RTS.atkTouch=false;rtsAtkMode(false);return r};
const _beginBattleRT=beginBattle;beginBattle=function(id){const r=_beginBattleRT(id);
  if(RTS_DESK){document.querySelectorAll('[data-ord] .k').forEach((k,i)=>k.textContent='F'+(i+1));
  hint('끌어서 선택 · 오른쪽 클릭 이동 · A+클릭 공격 이동 · S 멈춤 · Ctrl+A 전체 · Ctrl(또는 Shift)+1~9 분대 · 방향키 장수 이동 · F1~F4 부대 명령 · E·F·Q·Space·R 기술')}
  return r};
/* 그리기: 공격 이동 표시는 붉게 */
const _drawSelRT=drawSel;drawSel=function(){const m=W&&W.selMark;if(m&&m.atk&&m.t>0){ctx.save();ctx.globalAlpha=Math.max(0,m.t);ctx.strokeStyle='#ff6a6a';ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(m.x,m.y,22,11,0,0,7);ctx.stroke();ctx.beginPath();ctx.moveTo(m.x-10,m.y-5);ctx.lineTo(m.x+10,m.y+5);ctx.moveTo(m.x+10,m.y-5);ctx.lineTo(m.x-10,m.y+5);ctx.stroke();ctx.restore()}
  return _drawSelRT()};
(function(){const st=document.createElement('style');st.textContent=`
body.rtsatk #cv{cursor:crosshair!important}
#selBar{max-width:min(900px,96vw)!important;white-space:nowrap}#selBar b{white-space:nowrap}#selBar .dim{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:230px;display:inline-block;vertical-align:middle}#selBar button{white-space:nowrap}
#selBar .rtsx{display:inline-flex;gap:4px;flex-wrap:wrap;margin-left:6px}#selBar .rtsx button{padding:3px 8px!important;font-size:12px!important}
#selBar .rtsx button.on{background:#7a2020!important;border-color:#ff9a9a!important}#selBar .rtsx button.has{border-color:#9fffb0!important}`;document.head.appendChild(st)})();
