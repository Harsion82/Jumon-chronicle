/* ---------- 지도 드래그 ----------
   지도가 화면보다 커서 일부가 잘려 보일 때, 빈 곳을 누른 채 끌면 지도가 움직임.
   처음 열 때는 다음 전투 지점이 화면 가운데 오도록 맞춤. 지도마다 위치를 기억함. */
const MAPPAN={key:null,x:0,y:0,by:{}};
function mapBase(){const im=mapImg();const s=Math.max(VW/im.width,VH/im.height);return{s,w:im.width*s,h:im.height*s,cx:(VW-im.width*s)/2,cy:(VH-im.height*s)/2}}
function mapClamp(){const b=mapBase();
  // ox = cx + x 는 [VW-w, 0] 안에 있어야 지도 바깥이 안 보임
  MAPPAN.x=Math.max(VW-b.w-b.cx,Math.min(-b.cx,MAPPAN.x));MAPPAN.y=Math.max(VH-b.h-b.cy,Math.min(-b.cy,MAPPAN.y))}
mapView=function(){const im=mapImg();const b=mapBase();
  const key=(CHAPTERS[curChapter()]||{}).map||'worldmap';
  if(MAPPAN.key!==key){if(MAPPAN.key)MAPPAN.by[MAPPAN.key]=[MAPPAN.x,MAPPAN.y];MAPPAN.key=key;
    const sv=MAPPAN.by[key];if(sv){MAPPAN.x=sv[0];MAPPAN.y=sv[1]}else{MAPPAN.x=0;MAPPAN.y=0;mapFocusNext(b)}}
  mapClamp();return{s:b.s,ox:b.cx+MAPPAN.x,oy:b.cy+MAPPAN.y}};
function mapFocusNext(b){try{const ch=CHAPTERS[curChapter()];const nx=nextStory();const p=nx&&BATTLES[nx]&&ch.story.includes(nx)?BATTLES[nx].node:ch.hub;
  if(p){MAPPAN.x=VW/2-(b.cx+p[0]*b.s);MAPPAN.y=VH/2-(b.cy+p[1]*b.s)}}catch(e){}}
function mapCanPan(){const b=mapBase();return b.w>VW+2||b.h>VH+2}
// 지도 위 지점 버튼들의 지도 좌표를 기억해 두고, 끌 때 같이 옮김
const _showMapD=showMap;showMap=function(){_showMapD.apply(this,arguments);mapTagNodes()};
function mapTagNodes(){const v=mapView();document.querySelectorAll('#mapui .node').forEach(b=>{if(b.dataset.mx)return;
  const x=parseFloat(b.style.left),y=parseFloat(b.style.top);if(isNaN(x)||isNaN(y))return;b.dataset.mx=(x-v.ox)/v.s;b.dataset.my=(y-v.oy)/v.s})}
function mapMoveNodes(){const v=mapView();mapTagNodes();document.querySelectorAll('#mapui .node').forEach(b=>{if(!b.dataset.mx)return;
  b.style.left=(v.ox+b.dataset.mx*v.s)+'px';b.style.top=(v.oy+b.dataset.my*v.s)+'px'})}
(function(){let drag=null,moved=false;
  const isFree=t=>!(t.closest&&t.closest('button,.panel,.modal,#dialog,#castle,input,select,a'));
  addEventListener('pointerdown',e=>{if(scene!=='map'||dialogOpen||!mapCanPan()||!isFree(e.target))return;
    drag={x:e.clientX,y:e.clientY,px:MAPPAN.x,py:MAPPAN.y,id:e.pointerId};moved=false},true);
  addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!moved&&Math.hypot(dx,dy)<6)return;moved=true;document.body.classList.add('mapdragging');
    MAPPAN.x=drag.px+dx;MAPPAN.y=drag.py+dy;mapClamp();mapMoveNodes()},true);
  const up=()=>{if(!drag)return;drag=null;document.body.classList.remove('mapdragging');
    if(moved){MAPPAN.by[MAPPAN.key]=[MAPPAN.x,MAPPAN.y];setTimeout(()=>moved=false,0)}};
  addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);
  addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault()}},true);
  // 화면 크기가 바뀌면 다시 맞춤
  addEventListener('resize',()=>{if(MAPPAN.key)MAPPAN.by[MAPPAN.key]=null});
})();
