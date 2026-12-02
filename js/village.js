"use strict";
/* =====================================================================
   마을 지도: 마을에 들어오면 하랑 마을 그림이 뜨고, 건물을 누르면 그 메뉴가 열림.
   (왕검성 거점은 아직 그림이 없어서 예전 탭 화면 그대로)
   자리 값은 그림(1672×941) 기준 % — [왼쪽, 위, 너비, 높이]
   ===================================================================== */
const VILLAGE={img:'assets/village_harang.jpg?v=1',w:1672,h:941,spots:[
  {k:'gen',   name:'촌장의 집',    sub:'인물',     r:[30.5,3,38,33],  lb:[51,30]},
  {k:'codex', name:'이야기꾼의 집', sub:'도감',     r:[10,14,18.5,18], lb:[17.5,28]},
  {k:'barracks',name:'훈련소',     sub:'병영',     r:[3,32,31,27],    lb:[19,50]},
  {k:'cls',   name:'훈련장',       sub:'병종',     r:[11,57,30,21],   lb:[25,72]},
  {k:'church',name:'신당',         sub:'신당',     r:[70,2,29,29],    lb:[83,25]},
  {k:'shop',  name:'장터',         sub:'상점',     r:[66.5,41,32.5,34],lb:[81,70]},
  {k:'bag',   name:'곳간',         sub:'가방',     r:[61,30,16,26],   lb:[70.5,52]},
  {k:'save',  name:'선돌',         sub:'저장',     r:[47.3,37,8,24],  lb:[51.3,60]},
  {k:'exit',  name:'마을 정문',     sub:'지도로',   r:[42,67,21,29],   lb:[52.5,88]}]};
(function(){const st=document.createElement('style');st.textContent=`
#village{position:fixed;inset:0;z-index:39;background:#120e0a;overflow:hidden;user-select:none;-webkit-user-select:none}
#village.hidden{display:none}
#village .vw{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:max(100vw,calc(100vh*1672/941));height:max(100vh,calc(100vw*941/1672))}
#village .vw img.bg{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
#village .spot{position:absolute;border-radius:40%;cursor:pointer;background:radial-gradient(ellipse at center,rgba(255,220,120,0) 40%,rgba(255,220,120,0) 70%);transition:background .25s;-webkit-tap-highlight-color:transparent}
#village .spot:hover,#village .spot.hot{background:radial-gradient(ellipse at center,rgba(255,226,140,.28) 0%,rgba(255,200,90,.12) 55%,rgba(255,200,90,0) 72%)}
#village .lbl{position:absolute;transform:translate(-50%,-50%);pointer-events:none;text-align:center;white-space:nowrap;transition:transform .2s}
#village .lbl b{display:block;font:900 clamp(13px,1.55vw,22px)/1.1 'Noto Sans KR',sans-serif;color:#ffe27a;-webkit-text-stroke:1px #3a1606;
  text-shadow:0 2px 0 #3a1606,0 0 10px rgba(0,0,0,.8),0 0 4px rgba(0,0,0,.9);letter-spacing:.03em}
#village .lbl small{display:inline-block;margin-top:2px;font:700 clamp(10px,1vw,13px)/1 'Noto Sans KR',sans-serif;color:#fff;background:rgba(30,16,6,.72);border:1px solid rgba(255,210,120,.55);border-radius:9px;padding:2px 7px}
#village .lbl img{display:block;height:clamp(26px,3.6vw,52px);width:auto;margin:0 auto;filter:drop-shadow(0 2px 3px rgba(0,0,0,.7))}
#village .lbl.hot{transform:translate(-50%,-50%) scale(1.15)}
#village .vtop{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;gap:10px;padding:8px 12px;background:linear-gradient(rgba(10,6,2,.75),rgba(10,6,2,0));z-index:2;pointer-events:none}
#village .vtop h2{margin:0;font-size:clamp(15px,1.8vw,22px);color:#ffe9b0;text-shadow:0 2px 4px #000}
#village .vtop .g{color:var(--gold,#ffd24a);font-weight:700;text-shadow:0 1px 3px #000}
#village .vtop .sp{flex:1}
#village .vtop button{pointer-events:auto}
#village .vhint{position:absolute;left:50%;bottom:6px;transform:translateX(-50%);z-index:2;font-size:12px;color:#f3e6c8;background:rgba(0,0,0,.45);padding:3px 10px;border-radius:10px;pointer-events:none}
@media (max-height:520px){#village .vhint{display:none}}`;document.head.appendChild(st);
  const d=document.createElement('div');d.id='village';d.className='hidden';
  d.innerHTML=`<div class="vw"><img class="bg" src="${VILLAGE.img}" alt="">${VILLAGE.spots.map((s,i)=>`<div class="spot" data-i="${i}" style="left:${s.r[0]}%;top:${s.r[1]}%;width:${s.r[2]}%;height:${s.r[3]}%"></div>`).join('')}
    ${VILLAGE.spots.map((s,i)=>`<div class="lbl" data-i="${i}" style="left:${s.lb[0]}%;top:${s.lb[1]}%">${VLABEL(s)}<small>${s.sub}</small></div>`).join('')}</div>
    <div class="vtop"><h2>🏡 하랑 마을</h2><span class="g" id="vGold"></span><span class="sp"></span><button id="vMap">✕ 지도로</button></div>
    <div class="vhint">건물을 누르면 들어가요</div>`;
  document.body.appendChild(d);
  d.querySelectorAll('.spot').forEach(el=>{const i=+el.dataset.i,lb=d.querySelector(`.lbl[data-i="${i}"]`);
    el.addEventListener('pointerenter',()=>lb.classList.add('hot'));el.addEventListener('pointerleave',()=>lb.classList.remove('hot'));
    el.addEventListener('click',()=>villageGo(VILLAGE.spots[i].k))});
  d.querySelector('#vMap').onclick=()=>villageGo('exit')})();
/* 장소 이름: 그림 글자(assets/vl_<k>.webp)가 있으면 그림, 없으면 글자 */
function VLABEL(s){return`<b>${s.name}</b>`}
(function(){for(const s of VILLAGE.spots){const im=new Image();im.onload=()=>{const l=document.querySelector(`#village .lbl[data-i="${VILLAGE.spots.indexOf(s)}"]`);
  if(l){const b=l.querySelector('b');if(b)b.outerHTML=`<img src="${im.src}" alt="${s.name}">`}};im.src=`assets/vl_${s.k}.webp?v=1`}})();

let VMODE=false;
function villageOK(){return !(typeof isRoyal==='function'&&isRoyal())}
function showVillage(){VMODE=true;hide('castle');const v=document.getElementById('village');v.classList.remove('hidden');
  const g=document.getElementById('vGold');if(g)g.textContent='💰 '+(S.gold||0);try{CT.tab='gen';castleMusic()}catch(e){}}
function hideVillage(){document.getElementById('village').classList.add('hidden')}
function villageGo(k){sfx('click');if(k==='exit'){VMODE=false;hideVillage();showMap();return}
  hideVillage();_openCastleV(k);const c=document.getElementById('castleClose');if(c)c.textContent='← 마을'}
const _openCastleV=openCastle;openCastle=function(tab){
  if(!tab&&villageOK()){CT.fresh=false;showVillage();return}
  VMODE=false;hideVillage();const c=document.getElementById('castleClose');if(c)c.textContent='✕ 지도로';return _openCastleV(tab)};
document.getElementById('castleClose').onclick=()=>{sfx('click');hide('castle');if(VMODE&&villageOK())showVillage();else showMap()};
const _showMapV=showMap;showMap=function(...a){VMODE=false;hideVillage();return _showMapV(...a)};
/* 마을에서 들어간 창: 위쪽 장소 탭은 숨기고, 배경은 그 장소 그림(bgv_<탭>.jpg, 있으면) */
(function(){const st=document.createElement('style');st.textContent=`
#castle.vmode .tabs{display:none!important}
#castle.vmode #cBody .card{background:rgba(16,11,8,.74)!important;backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px)}
#castle.vmode #cBody{text-shadow:0 1px 2px rgba(0,0,0,.85)}
#castle.vmode{background:linear-gradient(rgba(12,10,18,.5),rgba(12,10,18,.78)),var(--cbg,none) center/cover no-repeat!important}`;document.head.appendChild(st)})();
const BGV={};['gen','codex','barracks','cls','church','shop','bag','save'].forEach(k=>{const im=new Image();im.onload=()=>{BGV[k]=im.src};im.src=`assets/bgv_${k}.jpg?v=1`});
const _renderCastleV=renderCastle;renderCastle=function(...a){const r=_renderCastleV(...a);try{const c=document.getElementById('castle');c.classList.toggle('vmode',!!VMODE);
  if(VMODE&&BGV[CT.tab])c.style.setProperty('--cbg',`url(${BGV[CT.tab]})`);
  if(VMODE){const sp=VILLAGE.spots.find(x=>x.k===CT.tab);const t=document.getElementById('castleTitle');if(sp&&t)t.textContent=hubName()+' · '+sp.name}}catch(e){}return r};
