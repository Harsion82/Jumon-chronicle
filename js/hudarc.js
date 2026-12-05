"use strict";
/* 전투 버튼 배치 — 명령 4개(따라와·돌격·대기·후퇴)와 장수 교대는 왼쪽 아래,
   기술 버튼은 큰 필살기(Space)를 가운데 두고 둥글게(안쪽 고리 Q·R, 바깥 고리 E·F·G) */
(function(){const st=document.createElement('style');st.textContent=`
#hud .cmds.arc{display:block!important;position:fixed!important;width:0!important;height:0!important;padding:0!important;gap:0!important;background:none!important;border:none!important}
#hud .cmds.arc>*{position:absolute!important;margin:0!important;grid-area:auto!important}
#hud .cmds.arc>button[data-ord],#hud .cmds.arc>#switchBtn{position:fixed!important}
#hud .cmds.arc>#switchBtn{width:auto!important;padding:3px 14px!important}
#minimap.mmside{position:fixed!important;z-index:5}
`;document.head.appendChild(st)})();
function hudArc(){const c=document.querySelector('#hud .cmds');if(!c)return;c.classList.add('arc');
  const small=innerHeight<500||innerWidth<760,k=small?.72:1;
  const pad=small?8:14,big=$('skillBtn')?$('skillBtn').offsetWidth||88*k:88*k;
  const sr=Math.max(8,parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sar'))||0);
  const ax=pad+big*.62+(small?6:12),ay=pad+big*.62+(small?14:22);   /* 큰 버튼 중심 = 화면 오른쪽 아래에서 떨어진 거리 */
  c.style.right=ax+'px';c.style.bottom=ay+'px';c.style.left='auto';c.style.top='auto';
  const R1=118*k,R2=200*k,rad=a=>a*Math.PI/180;
  const P={skillBtn:[0,0],skill2Btn:[R1,168],ultBtn:[R1,100],n1Btn:[R2,180],n2Btn:[R2,135],n3Btn:[R2,90]};
  const place=()=>{for(const id in P){const b=$(id);if(!b)continue;const [r,a]=P[id];const x=id==='skillBtn'?0:Math.cos(rad(a))*r,y=id==='skillBtn'?0:-Math.sin(rad(a))*r;
    const w=b.offsetWidth,h=b.offsetHeight;b.style.left=(x-w/2)+'px';b.style.top=(y-h/2)+'px'}};place();
  /* 기술 고리가 미니맵과 겹치면(낮은 화면) 미니맵을 왼쪽 위 장수 카드 아래로 옮김 */
  const mmEl=$('minimap');if(mmEl){mmEl.classList.remove('mmside');mmEl.style.top=mmEl.style.left='';
    const m=mmEl.getBoundingClientRect(),cx=innerWidth-ax,cy=innerHeight-ay,hw=(($('n2Btn')||{}).offsetWidth||40)/2+4;
    const hit=m.width&&['n1Btn','n2Btn','n3Btn','ultBtn','skill2Btn'].some(id=>{const [r,a]=P[id];const x=cx+Math.cos(rad(a))*r,y=cy-Math.sin(rad(a))*r;
      return x+hw>m.left&&x-hw<m.right&&y+hw+12>m.top&&y-hw<m.bottom});
    if(hit){const g=$('gens').getBoundingClientRect();mmEl.classList.add('mmside');mmEl.style.left=Math.max(8,g.left)+'px';mmEl.style.top=Math.round(g.bottom+6)+'px'}
    const bb=$('bijbar');if(bb)bb.style.top=hit&&matchMedia('(max-height:520px)').matches?Math.round(mmEl.getBoundingClientRect().bottom+6)+'px':''}
  /* 왼쪽 아래: 로고 옆으로 명령 4개, 그 위에 장수 교대 */
  const L=small?54:64,B=small?8:12;let x=L;
  c.querySelectorAll('button[data-ord]').forEach(b=>{b.style.left=x+'px';b.style.bottom=B+'px';b.style.top='auto';b.style.right='auto';x+=b.offsetWidth+(small?5:7)});
  const sw=$('switchBtn');if(sw){sw.style.left=L+'px';sw.style.bottom=(B+(c.querySelector('button[data-ord]')||{offsetHeight:44}).offsetHeight+(small?6:8))+'px';sw.style.top='auto';sw.style.right='auto'}}
addEventListener('resize',()=>setTimeout(hudArc,50));
const _newBattleHA=newBattle;newBattle=function(...a){const r=_newBattleHA(...a);setTimeout(hudArc,30);setTimeout(hudArc,400);return r};
setTimeout(hudArc,500);
