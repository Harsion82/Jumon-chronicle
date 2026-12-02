"use strict";
/* 모바일(터치) 성능 — 그리기에서 비싼 것들을 줄임
   · 캔버스 그림자 번짐(shadowBlur) 끔: 치명타 숫자·베기·빔 이펙트의 번짐이 폰에서 매우 느림
   · 화면 해상도 배율을 1.5까지로 (픽셀 그림이라 차이가 거의 안 보임)
   · 한꺼번에 뜨는 치명타 숫자·피해 글자 수 제한 */
const PERF_MOB=matchMedia('(pointer:coarse)').matches;
if(PERF_MOB){
  try{Object.defineProperty(ctx,'shadowBlur',{get(){return 0},set(){},configurable:true})}catch(e){}
  const _resizeP=resize;resize=function(){_resizeP();const d=Math.min(window.devicePixelRatio||1,1.5);if(d<DPR){DPR=d;cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR)}};
  resize();
  const _updateP=update;update=function(dt){const r=_updateP(dt);if(W){if(W.crits&&W.crits.length>10)W.crits.splice(0,W.crits.length-10);if(W.texts&&W.texts.length>24)W.texts.splice(0,W.texts.length-24)}return r};
}
/* 성능 표시: 전투 화면 오른쪽 위 「몇 장 몇 막」 글자를 누르면 켜짐/꺼짐 — 초당 장면 수, 계산·그리기 시간, 가장 느렸던 장면 */
const PERF={on:false,u:0,r:0,n:0,worst:0,last:0,t0:0};
(function(){const _u=update;update=function(dt){if(!PERF.on)return _u(dt);const t=performance.now();const r=_u(dt);PERF.u+=performance.now()-t;return r};
  const _r=render;render=function(){if(!PERF.on)return _r();const t=performance.now();const r=_r();const n=performance.now();PERF.r+=n-t;PERF.n++;
    if(PERF.last){PERF.worst=Math.max(PERF.worst,n-PERF.last)}PERF.last=n;
    if(n-PERF.t0>1000){let d=document.getElementById('perfbox');if(!d){d=document.createElement('div');d.id='perfbox';d.style.cssText='position:fixed;left:50%;bottom:4px;transform:translateX(-50%);z-index:200;background:rgba(0,0,0,.75);color:#9fffb0;font:12px monospace;padding:3px 8px;border-radius:6px;pointer-events:none';document.body.appendChild(d)}
      const fx=typeof W!=='undefined'&&W?W.fx.length:0,un=typeof W!=='undefined'&&W?W.units.filter(x=>!x.dead).length:0;
      d.textContent=`${PERF.n}fps · 계산 ${(PERF.u/PERF.n).toFixed(1)} · 그리기 ${(PERF.r/PERF.n).toFixed(1)} · 최악 ${Math.round(PERF.worst)}ms · 유닛 ${un} · 효과 ${fx} · 배율 ${DPR}`;
      PERF.u=PERF.r=PERF.n=PERF.worst=0;PERF.t0=n}return r};
  document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('#objtxt')){PERF.on=!PERF.on;const d=document.getElementById('perfbox');if(d)d.style.display=PERF.on?'':'none';if(typeof toast==='function')toast(PERF.on?'성능 표시 켬':'성능 표시 끔')}},true)})();
/* ── 큰 그림판에서 바로 그리지 않기 ──
   전투 그림(병사·장수·이펙트)은 4000px짜리 큰 그림판 여러 장에 흩어져 있음. 폰은 그림판 한 장(약 60MB)을 그래픽 메모리에 올리는 데
   시간이 걸리고 메모리가 모자라면 올렸다 내렸다를 반복해서, 평소 안 쓰던 그림판(기술 이펙트)을 그리는 순간마다 멈칫함.
   → 쓰는 그림만 작은 조각으로 한 번 잘라 두고 그 조각으로 그림. 전투가 바뀌면 안 쓰는 조각은 버림. */
const CUTS={m:new WeakMap(),list:[],gen:0};
(function(){const A=CanvasRenderingContext2D.prototype.drawImage;
  function cutOf(img){let c=CUTS.m.get(img);if(c){c.g=CUTS.gen;return c.cv}const v=img.__v;if(v[3]>2400||v[4]>2400||v[3]*v[4]<1)return null;
    const S=window.ATLAS&&window.ATLAS[v[0]];if(!S||!ATL.loaded([S.g]))return null;
    const cv=document.createElement('canvas');cv.width=v[3];cv.height=v[4];A.call(cv.getContext('2d'),img,0,0);c={cv,g:CUTS.gen,img,v0:v};CUTS.m.set(img,c);CUTS.list.push(c);return cv}
  CanvasRenderingContext2D.prototype.drawImage=function(img,...r){if(img&&img.__v){const c=CUTS.m.get(img);if(c&&c.v0!==img.__v){CUTS.m.delete(img);c.cv.width=0;CUTS.list=CUTS.list.filter(x=>x!==c)}
      const cv=cutOf(img);if(cv)return A.call(this,cv,...r)}return A.call(this,img,...r)};
  window.cutWarm=function(keys){for(const k of keys){const im=IMG[k];if(im&&im.__v)try{cutOf(im)}catch(e){}}};
  const _nb=newBattle;newBattle=function(id){const r=_nb(id);try{CUTS.gen++;const old=CUTS.list.filter(c=>c.g<CUTS.gen-1);old.forEach(c=>{CUTS.m.delete(c.img);c.cv.width=0;c.cv.height=0});CUTS.list=CUTS.list.filter(c=>c.g>=CUTS.gen-1);
      const ks=new Set(Object.keys(IMG).filter(k=>/^fx_/.test(k)));W.units.forEach(u=>u.sheet&&ks.add(u.sheet));cutWarm(ks)}catch(e){console.error(e)}return r};
  /* 화면 밖 유닛은 그리지 않음 */
  const _ds=drawSprite;drawSprite=function(u,a){if(W&&W.cam){const z=zoom()*DPR,hw=cv.width/(2*z)+110,hh=cv.height/(2*z)+130;if(Math.abs(u.x-W.cam.x)>hw||Math.abs(u.y-40-W.cam.y)>hh)return}return _ds(u,a)}})();

/* 효과는 실제 시간으로 사라지게: 화면이 느려지면(초당 장면 수가 20 아래) 게임 시간이 천천히 가서 구름·빛 효과가 오래 남던 문제.
   게임 계산은 그대로 두고, 늦어진 만큼 효과(W.fx) 나이만 더 먹임 */
(function(){let last=0;const _r=render;render=function(){const now=performance.now();
  try{if(last&&scene==='battle'&&W&&!paused&&!dialogOpen&&W.fx){const real=(now-last)/1000,gap=Math.min(.5,real-Math.min(.05,real));if(gap>0)for(const f of W.fx)f.t+=gap*(S.speed||1)}}catch(e){}
  last=now;return _r()}})();
