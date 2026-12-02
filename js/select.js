/* =====================================================================
   유닛 골라 움직이기 — 드래그로 영역 선택 · 병사 클릭으로 하나 선택
   선택한 뒤 땅을 누르면(PC는 오른쪽 클릭도) 그 병사들만 그곳으로 이동해 자리를 지킨다
   다치 병사를 뒤로 빼는 조작용. 부대 명령(1~4)을 내리면 그 부대의 따로 움직이던 병사는 다시 대열로.
   ===================================================================== */
let selMode=false;
function selList(){return W&&W.sel?W.units.filter(u=>W.sel.has(u.id)&&!u.dead):[]}
function selClear(){if(W)W.sel=new Set();selUi()}
function selUi(){const n=selList().length;const b=$('selBtn');if(b){b.classList.toggle('on',selMode);b.textContent=selMode?'▢ 선택 중':'▢ 선택'}
  const c=$('selBar');if(c){c.classList.toggle('hidden',!n);c.querySelector('b').textContent=`${n}명 선택`}}
function scr2w(cx,cy){const z=zoom();return[W.cam.x+(cx-VW/2)/z,W.cam.y+(cy-VH/2)/z]}
function selectBox(x0,y0,x1,y1,add){W.sel=W.sel||new Set();const [ax,ay]=scr2w(Math.min(x0,x1),Math.min(y0,y1)),[bx,by]=scr2w(Math.max(x0,x1),Math.max(y0,y1));
  if(!add)W.sel=new Set();W.units.forEach(u=>{if(!u.dead&&u.team===0&&!u.isGen&&u.x>=ax&&u.x<=bx&&u.y-16>=ay-10&&u.y-16<=by+10)W.sel.add(u.id)});
  if(selList().length)sfx('click');selUi()}
function allyAt(wx,wy){let best=null,bd=22;for(const u of W.units){if(u.dead||u.team!==0||u.isGen)continue;const d=Math.hypot(u.x-wx,u.y-18-wy);if(d<bd){bd=d;best=u}}return best}
function moveSel(wx,wy){const L=selList();if(!L.length)return false;if(!walkable(wx,wy)){toast('갈 수 없는 곳이에요');return true}
  L.sort((a,b)=>dist(a,{x:wx,y:wy})-dist(b,{x:wx,y:wy})).forEach((u,i)=>{const o=i?slotOff(i-1):{x:0,y:0};let tx=wx+o.x*.7,ty=wy+o.y*.7;if(!walkable(tx,ty)){tx=wx;ty=wy}u.mv={x:tx,y:ty};u.target=null;u.path=null});
  W.selMark={x:wx,y:wy,t:1.2};sfx('order');return true}
/* 클릭·탭 처리 — true면 여기서 처리함 */
function selTap(cx,cy,e){if(!W||W.over)return false;W.sel=W.sel||new Set();const [wx,wy]=scr2w(cx,cy);const a=allyAt(wx,wy);
  if(a){if(!(e&&e.shiftKey))W.sel=new Set();W.sel.has(a.id)&&e&&e.shiftKey?W.sel.delete(a.id):W.sel.add(a.id);sfx('click');selUi();return true}
  if(selList().length)return moveSel(wx,wy);return false}
/* 선택된 병사의 행동: 목적지로 곧장 이동(싸우지 않음) → 도착하면 그 자리를 지키며 사거리 안 적만 상대 */
const _allyTroopS=allyTroop;allyTroop=function(u,dt){if(!u.mv)return _allyTroopS(u,dt);
  const d=Math.hypot(u.x-u.mv.x,u.y-u.mv.y);
  if(!u.mvArrived&&d>10){moveTo(u,u.mv.x,u.mv.y,dt,1.1);if(u.kind==='healer'){const h=healTarget(u);if(h&&dist(u,h)<=u.rng)doHeal(u,h)}return}
  if(!u.mvArrived)u.mvT=W.time;u.mvArrived=true;
  if(W.auto&&W.time-(u.mvT||0)>5){u.mv=null;u.mvArrived=false;if(W.sel)W.sel.delete(u.id);return _allyTroopS(u,dt)}
  if(u.kind==='healer'){const h=healTarget(u);if(h&&dist(u,h)<=u.rng+20){doHeal(u,h);u.moving=false;return}}
  const R=u.kind==='melee'?70:rngOf(u)+20;const t=retarget(u,()=>nearestEnemy(u,R));
  if(t&&dist(u,t)<R+10){(u.kind==='ranged'?rangedFight:fight)(u,t,dt);return}
  if(d>12)moveTo(u,u.mv.x,u.mv.y,dt);else u.moving=false};
const _setOrderS=setOrder;setOrder=function(o){if(W){W.units.forEach(u=>{if(u.team===0&&u.squad===W.ctrl&&u.mv){u.mv=null;u.mvArrived=false}})}return _setOrderS(o)};
let selN=-1;function drawSel(){if(!W)return;W.sel=W.sel||new Set();const L=selList();if(L.length!==selN){selN=L.length;selUi()}ctx.save();
  L.forEach(u=>{ctx.strokeStyle='#7fffa0';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(u.x,u.y-2,u.r*.9,u.r*.45,0,0,7);ctx.stroke()});
  W.units.forEach(u=>{if(u.mv&&!u.dead&&u.team===0&&!W.sel.has(u.id)){ctx.strokeStyle='rgba(127,255,160,.35)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(u.x,u.y-2,u.r*.8,u.r*.4,0,0,7);ctx.stroke()}});
  if(W.selMark&&W.selMark.t>0){const m=W.selMark;m.t-=1/60;ctx.globalAlpha=Math.max(0,m.t);ctx.strokeStyle='#7fffa0';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(m.x,m.y,18*(1.4-m.t*.4),9*(1.4-m.t*.4),0,0,7);ctx.stroke();
    ctx.beginPath();ctx.moveTo(m.x,m.y);ctx.lineTo(m.x,m.y-30);ctx.stroke();ctx.fillStyle='#7fffa0';ctx.fillRect(m.x,m.y-30,14,9);ctx.globalAlpha=1}
  if(W.selBox){const b=W.selBox;const [ax,ay]=scr2w(Math.min(b.x0,b.x1),Math.min(b.y0,b.y1)),[bx,by]=scr2w(Math.max(b.x0,b.x1),Math.max(b.y0,b.y1));
    ctx.fillStyle='rgba(127,255,160,.12)';ctx.fillRect(ax,ay,bx-ax,by-ay);ctx.strokeStyle='#7fffa0';ctx.lineWidth=1.5;ctx.setLineDash([6,4]);ctx.strokeRect(ax,ay,bx-ax,by-ay);ctx.setLineDash([])}
  ctx.restore()}
addEventListener('keydown',e=>{if(e.code==='Escape'&&W&&W.sel&&W.sel.size){selClear();e.stopImmediatePropagation()}},true);
cv.addEventListener('contextmenu',e=>{if(scene==='battle')e.preventDefault()});
cv.addEventListener('pointerdown',e=>{if(scene!=='battle'||!W||W.over||e.button!==2)return;const [wx,wy]=scr2w(e.clientX,e.clientY);if(!moveSel(wx,wy))worldTap(e.clientX,e.clientY)});
(function(){const tb=document.querySelector('#hud .topbtns');if(!tb)return;const b=document.createElement('button');b.id='selBtn';b.title='드래그로 병사를 골라 움직이기 (PC는 마우스 끌기로 바로 가능)';b.textContent='▢ 선택';
  b.addEventListener('pointerdown',e=>{e.stopPropagation();selMode=!selMode;selUi()});tb.insertBefore(b,tb.firstChild);
  const bar=document.createElement('div');bar.id='selBar';bar.className='hidden';bar.innerHTML='<b>0명 선택</b><span class="dim small">땅을 눌러 이동 · PC 오른쪽 클릭</span><button>선택 해제 (Esc)</button><button class="back">대열로</button>';
  bar.querySelector('button').addEventListener('pointerdown',e=>{e.stopPropagation();selClear()});
  bar.querySelector('.back').addEventListener('pointerdown',e=>{e.stopPropagation();selList().forEach(u=>{u.mv=null;u.mvArrived=false});selClear()});
  document.getElementById('hud').appendChild(bar)})();
