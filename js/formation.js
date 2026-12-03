"use strict";
/* =====================================================================
   진형 이동 — 전체를 고른 상태에서 이동 명령을 내리면 진형을 짜서 그 모양대로 움직임
   추행(삼각형) · 방원(가운데 빈 원) · 학익(U자) · 장사(긴 한 줄) · 팔랑크스(직사각형) · 자유(예전처럼)
   앞줄: 탱커·근접 → 뒷줄: 원거리 → 맨 뒤: 술사·무당·치유사
   상단 「⛉ 진형」 버튼(또는 H키)으로 고르면 전체가 선택되고, 땅을 누르면(PC 우클릭) 진형 이동.
   ===================================================================== */
const FORMS=[['free','자유','예전처럼 흩어져 이동'],['wedge','추행','삼각형 — 꼭짓점으로 적진을 뚫음'],['ring','방원','가운데를 비운 원 — 사방을 막음'],
  ['crane','학익','U자 — 양 날개로 적을 감쌈'],['snake','장사','길게 한 줄 — 좁은 길'],['phalanx','팔랑크스','직사각형 — 두꺼운 벽']];
const FSP=58,FROW=52;   // 옆 간격 · 줄 간격
function formKind(){return(S&&S.formation)||'free'}
function formRank(u){if(u.isGen){const g=(typeof GEN_GROW!=='undefined'&&GEN_GROW[u.gen])||'';
    return g==='tank'?0:g==='bruiser'?1:g==='atk'?(u.kind==='melee'?1.2:2):g==='archer'?2:g==='caster'?3:g==='healer'?4:(u.kind==='melee'?1:2.5)}
  if(u.cls==='heavy')return 0;if(u.kind==='healer'||u.cls==='priest')return 4;if(u.cls==='mage')return 3;if(u.cls==='banner')return 2.6;if(u.kind==='ranged')return 2;return u.cls==='cav'?.8:1}
/* 진형 자리(옆 s, 앞 f — 앞쪽이 +) */
function formSlots(kind,N){const P=[];
  if(kind==='wedge'){for(let k=0;P.length<N;k++)for(let j=0;j<=k&&P.length<N;j++)P.push([(j-k/2)*FSP,-k*FROW])}
  else if(kind==='ring'){const ring=(n,R)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2;P.push([Math.sin(a)*R,Math.cos(a)*R])}};
    if(N<=14)ring(N,Math.max(70,N*FSP/(2*Math.PI)));else{const n1=Math.ceil(N*.62),R1=Math.max(110,n1*FSP/(2*Math.PI));ring(n1,R1);ring(N-n1,Math.max(55,R1-FROW*1.1))}}
  else if(kind==='crane'){const arc=(n,R)=>{for(let i=0;i<n;i++){const p=n>1?-1.75+3.5*i/(n-1):0;P.push([Math.sin(p)*R,-Math.cos(p)*R])}};
    const n1=Math.ceil(N*.56),R=Math.max(90,n1*FSP/3.5);arc(n1,R);if(N-n1>0)arc(N-n1,Math.max(40,R-FROW*1.1))}
  else if(kind==='snake'){const w=1;for(let i=0;P.length<N;i++)for(let c=0;c<w&&P.length<N;c++)P.push([w>1?(c-.5)*FSP*.9:0,-i*FROW*.85])}
  else{const cols=Math.max(3,Math.ceil(Math.sqrt(N*2.2))),rows=Math.ceil(N/cols);let k=0;for(let r=0;r<rows;r++){const n=Math.min(cols,N-k);for(let c=0;c<n;c++,k++)P.push([(c-(n-1)/2)*FSP,-r*FROW])}}
  const mx=P.reduce((a,p)=>a+p[0],0)/P.length,my=P.reduce((a,p)=>a+p[1],0)/P.length;
  return P.map(p=>[p[0]-mx,p[1]-my]).sort((a,b)=>b[1]-a[1]||Math.abs(a[0])-Math.abs(b[0]))}
function formPickable(){return W.units.filter(u=>typeof rtsPickable==='function'?rtsPickable(u):(!u.dead&&u.team===0&&!u.escort))}
function formActive(L){if(!W||formKind()==='free'||!L||L.length<4)return false;return L.length>=formPickable().length*.8}
function formWorld(F,o){const h=F.h,sx=-h.y,sy=h.x;let x=F.ax+o[0]*sx+o[1]*h.x,y=F.ay+(o[0]*sy+o[1]*h.y)*.82;
  if(!walkable(x,y)){x=F.ax+(x-F.ax)*.5;y=F.ay+(y-F.ay)*.5;if(!walkable(x,y)){x=F.ax;y=F.ay}}return[x,y]}
function formOrder(wx,wy,atk,L){if(!walkable(wx,wy)){toast('갈 수 없는 곳이에요');return true}
  L=L.filter(u=>!u.dead);const N=L.length;const cx=L.reduce((a,u)=>a+u.x,0)/N,cy=L.reduce((a,u)=>a+u.y,0)/N;
  let dx=wx-cx,dy=wy-cy,d=Math.hypot(dx,dy);if(d<20){dx=0;dy=-1;d=1}
  const path=(findPath(cx,cy,wx,wy)||[]).map(p=>({x:p.x,y:p.y}));path.push({x:wx,y:wy});
  const sp=Math.max(36,Math.min(...L.map(u=>u.spd||60))*.85);
  const F={kind:formKind(),ax:cx,ay:cy,h:{x:dx/d,y:dy/d},path,pi:0,sp,tx:wx,ty:wy,t0:W.time,gather:true,done:false,atk:!!atk};
  const slots=formSlots(F.kind,N);const U=[...L].sort((a,b)=>formRank(a)-formRank(b)||(b.isGen?1:0)-(a.isGen?1:0));
  U.forEach((u,i)=>{u.mv={x:u.x,y:u.y,atk:!!atk,t0:W.time,lim:W.time+999,bd:1e9,bt:W.time,form:F,slot:slots[i]};u.mvArrived=false;u.target=null;u.path=null});
  F.units=U;W.form=F;W.selMark={x:wx,y:wy,t:1.2,atk:!!atk};sfx('order');
  const nm=(FORMS.find(f=>f[0]===F.kind)||[])[1];pushText(cx,cy-80,nm+' 진형!','#ffe08a',1);return true}
/* 진형 이동 중 한 유닛 */
function formStep(u,dt){const m=u.mv,F=m.form;if(!F||F!==W.form){u.mv=null;return false}
  const [x,y]=formWorld(F,m.slot);m.x=x;m.y=y;const d=Math.hypot(u.x-x,u.y-y);
  if(F.done&&(d<=24||W.time-F.doneT>4)){u.mv=null;u.mvArrived=false;u.moving=false;return false}
  if(m.atk){const R=u.kind==='melee'?120:rngOf(u)+30;const t=retarget(u,()=>nearestEnemy(u,R));if(t&&dist(u,t)<R+12){(u.kind==='ranged'||u.kind==='healer'?rangedFight:fight)(u,t,dt);return true}}
  if(u.kind==='healer'){const h=healTarget(u);if(h&&dist(u,h)<=u.rng)doHeal(u,h)}
  if(d<5){u.moving=false;return true}
  moveTo(u,x,y,dt,Math.max(.55,Math.min(1.25,.5+d/70)));return true}
if(typeof rtsStep==='function'){const _rtsStepF=rtsStep;rtsStep=function(u,dt){if(u.mv&&u.mv.form)return formStep(u,dt);return _rtsStepF(u,dt)}}
/* 진형 앞세우기: 다 모이면(또는 3초) 출발 → 길을 따라 가장 느린 유닛 속도로 */
const _updateForm=update;update=function(dt){_updateForm(dt);try{const F=W&&W.form;if(!F||W.over)return;
  const L=F.units.filter(u=>!u.dead&&u.mv&&u.mv.form===F);if(!L.length){W.form=null;return}
  if(F.gather){let near=0;for(const u of L){const [x,y]=formWorld(F,u.mv.slot);if(Math.hypot(u.x-x,u.y-y)<45)near++}
    if(near>=L.length*.7||W.time-F.t0>3)F.gather=false;return}
  if(F.done){if(W.time-F.doneT>5)W.form=null;return}
  let lag=0;for(const u of L){const [x,y]=formWorld(F,u.mv.slot);lag+=Math.hypot(u.x-x,u.y-y)}lag/=L.length;
  let step=F.sp*dt*(lag>90?.35:lag>55?.7:1);
  while(step>0&&F.pi<F.path.length){const p=F.path[F.pi];const dx=p.x-F.ax,dy=p.y-F.ay,d=Math.hypot(dx,dy);
    if(d<=step){F.ax=p.x;F.ay=p.y;step-=d;F.pi++;continue}
    F.ax+=dx/d*step;F.ay+=dy/d*step;const k=Math.min(1,dt*2.2);const hx=F.h.x+(dx/d-F.h.x)*k,hy=F.h.y+(dy/d-F.h.y)*k,hl=Math.hypot(hx,hy)||1;F.h={x:hx/hl,y:hy/hl};step=0}
  if(F.pi>=F.path.length){F.done=true;F.doneT=W.time}
}catch(e){}};
/* 명령 가로채기: 전체 선택 + 진형이 정해져 있으면 진형 이동 */
if(typeof rtsOrder==='function'){const _rtsOrderF=rtsOrder;rtsOrder=function(wx,wy,atk,list){const L=list||selList();if(formActive(L))return formOrder(wx,wy,atk,L);return _rtsOrderF(wx,wy,atk,list)}}
{const _moveSelF=moveSel;moveSel=function(wx,wy){const L=selList();if(formActive(L))return formOrder(wx,wy,typeof RTS!=='undefined'&&RTS.atkTouch,L);return _moveSelF(wx,wy)}}
const _setOrderF=setOrder;setOrder=function(o){if(W)W.form=null;return _setOrderF(o)};
/* 진형 고르기 */
function formSelectAll(){if(!W)return;W.sel=new Set(formPickable().map(u=>u.id));selUi()}
function formSet(k){S.formation=k;saveGame();const f=FORMS.find(x=>x[0]===k);formBtn();
  if(scene==='battle'&&W&&!W.over){if(k!=='free'){formSelectAll();toast(`${f[1]} 진형 — 전체 선택됨. 땅을 누르면(PC 우클릭) 진형으로 이동해요`)}else toast('자유 이동')}}
function formBtn(){const b=$('formBtn');if(b){const f=FORMS.find(x=>x[0]===formKind());b.textContent='⛉ '+(f?f[1]:'진형');b.classList.toggle('on',formKind()!=='free')}}
(function(){const tb=document.querySelector('#hud .topbtns');if(!tb)return;const b=document.createElement('button');b.id='formBtn';b.title='진형 고르기 (H) — 전체를 골라 진형으로 이동';
  const menu=document.createElement('div');menu.id='formMenu';menu.className='hidden';
  menu.innerHTML=FORMS.map(f=>`<button data-k="${f[0]}"><b>${f[1]}</b><span>${f[2]}</span></button>`).join('');
  menu.addEventListener('pointerdown',e=>{const x=e.target.closest('button');if(!x)return;e.stopPropagation();menu.classList.add('hidden');sfx('click');formSet(x.dataset.k)});
  b.addEventListener('pointerdown',e=>{e.stopPropagation();sfx('click');menu.classList.toggle('hidden');[...menu.children].forEach(c=>c.classList.toggle('on',c.dataset.k===formKind()))});
  tb.insertBefore(b,tb.firstChild);document.getElementById('hud').appendChild(menu);
  const st=document.createElement('style');st.textContent=`#formBtn.on{background:#5a4012!important;border-color:#ffd27a!important;color:#ffe9b8!important}
#formMenu{position:absolute;top:52px;right:12px;z-index:30;display:flex;flex-direction:column;gap:4px;background:rgba(20,14,8,.94);border:1px solid rgba(255,210,120,.5);border-radius:10px;padding:6px;min-width:230px}
#formMenu.hidden{display:none}#formMenu button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;padding:6px 10px;border-radius:8px;background:rgba(60,40,20,.7);border:1px solid rgba(255,210,120,.25);color:#f3e6c8;cursor:pointer}
#formMenu button b{font-size:14px}#formMenu button span{font-size:11px;opacity:.75}#formMenu button.on{border-color:#ffd27a;background:rgba(110,70,20,.85)}`;document.head.appendChild(st)})();
addEventListener('keydown',e=>{if(e.code!=='KeyH'||typeof scene==='undefined'||scene!=='battle'||!W||W.over)return;e.preventDefault();e.stopImmediatePropagation();
  const i=FORMS.findIndex(f=>f[0]===formKind());formSet(FORMS[(i+1)%FORMS.length][0])},true);
const _newBattleF=newBattle;newBattle=function(id){const r=_newBattleF(id);try{W.form=null;formBtn()}catch(e){}return r};
/* 그리기: 모이는 동안 진형 자리 표시 */
const _drawSelF=drawSel;drawSel=function(){_drawSelF();try{const F=W&&W.form;if(!F||F.done)return;ctx.save();ctx.globalAlpha=F.gather?.75:.3;
  for(const u of F.units){if(u.dead||!u.mv||u.mv.form!==F)continue;const [x,y]=formWorld(F,u.mv.slot);const r=formRank(u);
    ctx.strokeStyle=r<1?'#ffb060':r<2?'#ffe08a':r<3?'#9fd8ff':'#9fffb0';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,9,4.5,0,0,7);ctx.stroke()}
  ctx.restore()}catch(e){}};
