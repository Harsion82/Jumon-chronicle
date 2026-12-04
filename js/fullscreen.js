"use strict";
/* 전체화면 버튼 — 지도(메뉴 옆) · 전투(위쪽 버튼 줄) · 첫 화면 */
const FS_EL=document.documentElement;
const fsCan=()=>!!(FS_EL.requestFullscreen||FS_EL.webkitRequestFullscreen);
const fsOn=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
let fsWant=false;
function toggleFS(){try{if(fsOn()){fsWant=false;(document.exitFullscreen||document.webkitExitFullscreen).call(document)}
  else{fsWant=true;const p=(FS_EL.requestFullscreen||FS_EL.webkitRequestFullscreen).call(FS_EL,{navigationUI:'hide'});
    const lock=()=>{try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})}catch(e){}};
    if(p&&p.then)p.then(lock).catch(()=>toast('이 브라우저에서는 전체화면을 쓸 수 없어요'));else lock()}}catch(e){toast('이 브라우저에서는 전체화면을 쓸 수 없어요')}}
function fsLabel(){document.querySelectorAll('.fsbtn').forEach(b=>{const on=fsOn();b.textContent=b.dataset.short?(on?'🗗':'⛶'):(on?'🗗 창 모드':'⛶ 전체화면');b.title=on?'전체화면 끄기':'전체화면'})}
function fsBtn(cls,short){const b=document.createElement('button');b.className='fsbtn '+(cls||'');if(short)b.dataset.short=1;
  b.onclick=e=>{e.stopPropagation();if(typeof sfx==='function')sfx('click');toggleFS()};return b}
document.addEventListener('fullscreenchange',fsLabel);document.addEventListener('webkitfullscreenchange',fsLabel);
if(fsCan()){
  /* 전투 */
  const snd=document.getElementById('sndBtn');if(snd){const b=fsBtn('',1);snd.parentNode.insertBefore(b,snd)}
  /* 첫 화면 */
  const t=document.getElementById('title');if(t){t.appendChild(fsBtn('fstitle'))}
  /* 지도 */
  const _showMapFS=showMap;showMap=function(...a){const r=_showMapFS(...a);const ui=document.getElementById('mapui');if(ui&&!ui.querySelector('.fsbtn'))ui.appendChild(fsBtn('mapfs'));fsLabel();return r};
  fsLabel();
  const st=document.createElement('style');st.textContent=`
.mapfs{position:fixed;left:calc(max(12px,env(safe-area-inset-left)) + 98px);top:max(12px,env(safe-area-inset-top));font-size:15px;padding:8px 12px}
.fstitle{position:absolute;right:max(14px,env(safe-area-inset-right));top:max(14px,env(safe-area-inset-top));font-size:14px;padding:7px 12px;z-index:5}`;document.head.appendChild(st)}

/* 손가락으로 아래로 쓸다가 전체화면이 풀리면 — 다음에 화면을 누를 때 다시 켬 */
function fsBack(){if(!fsWant||fsOn())return;try{const p=(FS_EL.requestFullscreen||FS_EL.webkitRequestFullscreen).call(FS_EL,{navigationUI:'hide'});
  const lock=()=>{try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})}catch(e){}};if(p&&p.then)p.then(lock).catch(()=>{});else lock()}catch(e){}}
['fullscreenchange','webkitfullscreenchange'].forEach(ev=>document.addEventListener(ev,()=>{if(!fsOn()&&fsWant&&typeof toast==='function')toast('화면을 누르면 다시 전체화면이 돼요')}));
['pointerup','click','touchend'].forEach(ev=>document.addEventListener(ev,fsBack,true));
