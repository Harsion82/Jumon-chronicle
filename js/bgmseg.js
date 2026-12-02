"use strict";
/* 배경음악 구간 재생: BGM_FILES 값이 'file#시작,끝'이면 한 파일 안의 그 구간만 돌려 틂 (막마다 곡을 한 파일로 묶음) */
(function(){
function segOf(name){const v=BGM_FILES[name];if(!v)return null;const m=/^(.*)#([\d.]+),([\d.]+)$/.exec(v);return m?{f:m[1],s:+m[2],e:+m[3]}:{f:v,s:0,e:0}}
function mkSeg(sg){const a=mkAudio(`audio/${sg.f}.mp3`);if(sg.e){a._seg=sg;const go=()=>{try{a.currentTime=sg.s}catch(e){}};if(a.readyState>=1)go();else a.addEventListener('loadedmetadata',go,{once:true})}return a}
music=function(name){
  if(name===BG.cur&&BG.el&&!BG.el.paused)return;
  BG.cur=name;
  const old=BG.el;if(old){fadeTo(old,0,700,()=>{old.pause()});BG.el=null}
  if(BG.loopEl){const o=BG.loopEl;BG.loopEl=null;fadeTo(o,0,500,()=>o.pause())}
  if(!name){chip(null);return}
  const sg=segOf(name);
  if(BG.fail[name]||!sg){chip(name==='title'||name==='castle'||name==='sad'||name==='village'?'map':name==='tense'||name==='boss'||name==='monster'||name==='cave'?'battle':name);return}
  chip(null);
  const a=mkSeg(sg);a.onerror=()=>{BG.fail[name]=true;if(BG.cur===name)chip(name==='battle'||name==='tense'||name==='boss'?'battle':'map')};
  a.ontimeupdate=()=>loopWatch(a,name);BG.el=a;
  const p=a.play();if(p&&p.catch)p.catch(()=>{});fadeTo(a,null,900);
};
loopWatch=function(a,name){if(BG.el!==a||BG.cur!==name||!a.duration)return;
  const sg=a._seg,end=sg?Math.min(sg.e,a.duration):a.duration;
  if(sg&&a.currentTime<sg.s-1&&a.currentTime>.5){try{a.currentTime=sg.s}catch(e){}return}
  if(a.currentTime>end-2.4&&!a._handed){a._handed=true;const b=sg?mkSeg(sg):mkAudio(a.src);b.ontimeupdate=()=>loopWatch(b,name);
    const p=b.play();if(p&&p.catch)p.catch(()=>{});fadeTo(b,null,2200);fadeTo(a,0,2300,()=>a.pause());BG.el=b}
  if(sg&&a.currentTime>sg.e+.3)a.pause()};
})();
