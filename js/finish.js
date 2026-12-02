"use strict";
/* =====================================================================
   승리 마무리 연출: 마지막 적이 쓰러질 때
   ① 느린 화면 + 그 유닛 쪽으로 확대 → ② 'FINISH!' 글자가 내려꽂힘
   → ③ 다시 원래 속도·원래 크기로 → ④ 승리 상자
   (전체 약 5초. 화면을 누르면 바로 넘어감)
   ===================================================================== */
(function(){const st=document.createElement('style');st.textContent=`
#finish{position:fixed;inset:0;z-index:60;pointer-events:none;display:flex;align-items:center;justify-content:center;overflow:hidden}
#finish.hidden{display:none}
#finish .vig{position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 38%,rgba(0,0,0,.55));opacity:0;transition:opacity .5s}
#finish.on .vig{opacity:1}
#finish .flash{position:absolute;inset:0;background:#fff;opacity:0}
#finish .flash.go{animation:finFlash .45s ease-out}
@keyframes finFlash{0%{opacity:.75}100%{opacity:0}}
#finish .word{position:relative;width:min(78vw,760px)}
#finish .word img{display:block;width:100%;height:auto;opacity:0;filter:drop-shadow(0 8px 0 rgba(40,14,2,.55)) drop-shadow(0 0 22px rgba(255,200,40,.55))}
#finish.go .word img{animation:finSlam .55s cubic-bezier(.2,1.5,.35,1) forwards}
@keyframes finSlam{0%{opacity:0;transform:scale(2.4) rotate(-9deg);clip-path:inset(0 100% 0 0)}35%{opacity:1;clip-path:inset(0 0 0 0)}100%{opacity:1;transform:none;clip-path:inset(0 0 0 0)}}
#finish.go .word{animation:finWob 1.6s ease-in-out .55s infinite}
@keyframes finWob{0%,100%{transform:rotate(-1.5deg) scale(1)}50%{transform:rotate(1.5deg) scale(1.03)}}
#finish .slash{position:absolute;left:-10%;right:-10%;top:50%;height:10px;margin-top:-5px;background:linear-gradient(90deg,transparent,#fff 30%,#ffe9a0 70%,transparent);
  transform:scaleX(0) rotate(-6deg);opacity:0;box-shadow:0 0 24px #ffd24a}
#finish.go .slash{animation:finSlash .45s ease-out .2s forwards}
@keyframes finSlash{0%{opacity:1;transform:scaleX(0) rotate(-6deg)}40%{opacity:1;transform:scaleX(1) rotate(-6deg)}100%{opacity:0;transform:scaleX(1.05) rotate(-6deg) scaleY(.2)}}
#finish.out .word{animation:finOut .45s ease-in forwards}
@keyframes finOut{to{opacity:0;transform:scale(1.25);filter:blur(6px)}}
#hud.finHide{opacity:0;transition:opacity .35s;pointer-events:none}`;document.head.appendChild(st);
  const d=document.createElement('div');d.id='finish';d.className='hidden';
  d.innerHTML='<div class="vig"></div><div class="slash"></div><div class="word"><img src="assets/finish.webp?v=1" alt="Finish!!"></div><div class="flash"></div>';
  document.body.appendChild(d)})();

/* 시간표(ms) */
const FIN={zin:750,word:950,slowEnd:2500,zout:[2500,3400],wordOut:3300,end:3700,zMax:1.85,ts:.18};
const ease=t=>t<0?0:t>1?1:1-Math.pow(1-t,3),easeIO=t=>t<0?0:t>1?1:t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

const _killFin=kill;kill=function(u,src){if(W&&u&&u.team===1&&!W.fin)W._lastKill=u;return _killFin(u,src)};

function finStart(){const tgt=W._lastKill||W.boss||W.escortU||ctrlGen();
  W.fin={rt:0,u:tgt,x:tgt.x,y:tgt.y-28,zm:1,ts:FIN.ts,cx:W.cam.x,cy:W.cam.y,stage:0};
  const el=document.getElementById('finish');el.className='on';const fl=el.querySelector('.flash');fl.classList.remove('go');void fl.offsetWidth;fl.classList.add('go');
  const hud=document.getElementById('hud');if(hud)hud.classList.add('finHide');
  sfx('hit5');W.shake=.6;clickGoal=null}
function finStep(dt){const F=W.fin;if(!F)return;F.rt+=dt*1000/Math.max(1,S.speed||1);const t=F.rt;
  /* 속도 */
  F.ts=t<FIN.slowEnd?FIN.ts:Math.min(1,FIN.ts+(1-FIN.ts)*(t-FIN.slowEnd)/700);
  /* 확대 */
  const zi=ease(t/FIN.zin),zo=easeIO((t-FIN.zout[0])/(FIN.zout[1]-FIN.zout[0]));
  F.zm=1+(FIN.zMax-1)*zi*(1-zo);
  /* 글자 */
  const el=document.getElementById('finish');
  if(F.stage===0&&t>=FIN.word){F.stage=1;el.classList.add('go');sfx('gong');setTimeout(()=>sfx('hit3'),380);W.shake=.9}
  if(F.stage===1&&t>=FIN.wordOut){F.stage=2;el.classList.add('out');el.classList.remove('on')}
  if(F.stage<3&&t>=FIN.end)finEnd()}
function finEnd(){const F=W&&W.fin;if(!F||F.stage===3)return;F.stage=3;F.zm=1;F.ts=1;
  const el=document.getElementById('finish');el.className='hidden';const hud=document.getElementById('hud');if(hud)hud.classList.remove('finHide');
  W.finDone=true;W.fin=null;endBattle(true)}

const _endBattleFin=endBattle;endBattle=function(win){
  if(win&&W&&!W.over&&!W.finDone&&!W.fin&&scene==='battle'){finStart();return}
  if(W&&W.fin&&!win)return;
  return _endBattleFin(win)};
const _checkEndFin=checkEnd;checkEnd=function(){if(W&&W.fin)return;return _checkEndFin()};
const _zoomFin=zoom;zoom=function(){return _zoomFin()*(W&&W.fin?W.fin.zm:1)};
const _updateFin=update;update=function(dt){if(!W||!W.fin)return _updateFin(dt);
  finStep(dt);if(!W.fin)return _updateFin(dt);const F=W.fin;_updateFin(dt*F.ts);if(!W||!W.fin)return;
  /* 카메라: 쓰러지는 유닛 쪽으로 다가갔다가 돌아옴 */
  const t=F.rt,k=ease(t/FIN.zin)*(1-easeIO((t-FIN.zout[0])/(FIN.zout[1]-FIN.zout[0])));
  const C=ctrlGen()||F;const bx=C.x,by=C.y;W.cam.x=bx+(F.x-bx)*k;W.cam.y=by+(F.y-by)*k;
  const z=zoom(),hw=VW/2/z,hh=VH/2/z;W.cam.x=Math.max(hw,Math.min(W.w-hw,W.cam.x));W.cam.y=Math.max(hh,Math.min(W.h-hh,W.cam.y))};
/* 누르면 건너뛰기 */
addEventListener('pointerdown',()=>{if(W&&W.fin&&W.fin.rt>500)finEnd()},true);
addEventListener('keydown',e=>{if(W&&W.fin&&(e.code==='Space'||e.code==='Enter'||e.code==='Escape'))finEnd()},true);
