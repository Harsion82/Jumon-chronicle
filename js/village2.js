"use strict";
/* 왕검성 마을 지도 (v1): 왕검성 거점(flags.royal)일 때 하랑 대신 이 그림·자리 사용 */
const VILLAGE_ROYAL={img:'assets/village_wanggeom.jpg?v=1',w:1672,h:941,spots:[
  {k:'gen',   name:'왕의 큰 집',   sub:'인물',   r:[35,3,30,30],    lb:[50,30]},
  {k:'codex', name:'기록 창고',    sub:'도감',   r:[15,17,18,18],   lb:[24,33]},
  {k:'barracks',name:'근위대 병영',sub:'병영',   r:[6,34,29,21],    lb:[20,53]},
  {k:'cls',   name:'연무장',       sub:'병종',   r:[9,57,25,22],    lb:[21,76]},
  {k:'church',name:'신당',         sub:'신당',   r:[66,8,27,25],    lb:[80,30]},
  {k:'shop',  name:'저잣거리',     sub:'상점',   r:[72,30,27,45],   lb:[87,60]},
  {k:'bag',   name:'곳간',         sub:'가방',   r:[59,28,17,24],   lb:[68,52]},
  {k:'save',  name:'해 선돌',      sub:'저장',   r:[45,35,10,26],   lb:[50,63]},
  {k:'exit',  name:'왕검성 정문',  sub:'지도로', r:[33,61,33,29],   lb:[49,90]}]};
/* 비류수 산채 마을 지도: 2장 7막 4진도 뒤(flags.sanchae) */
const VILLAGE_SANCHAE={img:'assets/village_sanchae.jpg?v=1',w:1672,h:941,spots:[
  {k:'gen',   name:'우두머리 큰 집',sub:'인물',   r:[34,3,31,23],    lb:[50,24]},
  {k:'codex', name:'기록 창고',    sub:'도감',   r:[13,10,12,17],   lb:[19,26]},
  {k:'barracks',name:'산채 병영',  sub:'병영',   r:[5,29,24,24],    lb:[17,52]},
  {k:'cls',   name:'훈련장',       sub:'병종',   r:[9,55,23,20],    lb:[20,72]},
  {k:'church',name:'신당',         sub:'신당',   r:[70,0,23,28],    lb:[82,26]},
  {k:'shop',  name:'장터',         sub:'상점',   r:[69,29,27,22],   lb:[83,49]},
  {k:'bag',   name:'다락 곳간',    sub:'가방',   r:[55.6,23,12,23], lb:[62,46]},
  {k:'save',  name:'해 선돌',      sub:'저장',   r:[41,33,10,19],   lb:[46,52]},
  {k:'exit',  name:'산채 정문',    sub:'지도로', r:[33,60,32,28],   lb:[49,85]}]};
(function(){
  const d=document.getElementById('village');if(!d)return;const vw=d.querySelector('.vw');const bg=vw.querySelector('img.bg');
  const H=VILLAGE.img;let cur='h';
  function apply(){const san=typeof isSanchae==='function'&&isSanchae();const royal=!san&&typeof isRoyal==='function'&&isRoyal();
    const V=san?VILLAGE_SANCHAE:royal?VILLAGE_ROYAL:VILLAGE;const key=san?'s':royal?'r':'h';if(key===cur)return;cur=key;
    bg.src=V.img;const h2=d.querySelector('.vtop h2');if(h2)h2.textContent=(san?'⛺ ':royal?'🏰 ':'🏡 ')+(typeof hubName==='function'?hubName():V===VILLAGE?'하랑 마을':'왕검성');
    V.spots.forEach((s,i)=>{const sp=vw.querySelector(`.spot[data-i="${i}"]`),lb=vw.querySelector(`.lbl[data-i="${i}"]`);if(!sp||!lb)return;
      sp.style.left=s.r[0]+'%';sp.style.top=s.r[1]+'%';sp.style.width=s.r[2]+'%';sp.style.height=s.r[3]+'%';lb.style.left=s.lb[0]+'%';lb.style.top=s.lb[1]+'%';
      const old=lb.querySelector('b,img');if(san&&['gen','codex','exit'].includes(s.k)){if(old)old.outerHTML=`<b>${s.name}</b>`;return}const t=new Image();t.onload=()=>{const o=lb.querySelector('b,img');if(o)o.outerHTML=`<img src="${t.src}" alt="${s.name}">`};t.onerror=()=>{const o=lb.querySelector('b,img');if(o)o.outerHTML=`<b>${s.name}</b>`};t.src=`assets/${royal?'vlr':'vl'}_${s.k}.webp?v=1`});
    d.dataset.san=san?'1':'';
    /* 대장간 건물·자리 */
    const fb=vw.querySelector('.fgBld');if(fb){fb.style.display=san?'none':'';fb.style.left=royal?'58%':'54%';fb.style.top=royal?'53%':'50%';fb.style.width=royal?'11%':'12.5%'}
    const fi=V===VILLAGE?VILLAGE.spots.findIndex(x=>x.k==='forge'):VILLAGE.spots.findIndex(x=>x.k==='forge');
    if(fi>=0){const sp=vw.querySelector(`.spot[data-i="${fi}"]`),lb=vw.querySelector(`.lbl[data-i="${fi}"]`);const r=san?[68,51,21,21]:royal?[57,54,13,16]:[53.5,54,14,16],l=san?[78,70]:royal?[63.5,69]:[60.5,66];
      if(sp){sp.style.left=r[0]+'%';sp.style.top=r[1]+'%';sp.style.width=r[2]+'%';sp.style.height=r[3]+'%'}if(lb){lb.style.left=l[0]+'%';lb.style.top=l[1]+'%';
        const t=new Image();t.onload=()=>{const o=lb.querySelector('b,img');if(o)o.outerHTML=`<img src="${t.src}" alt="대장간">`};t.onerror=()=>{const o=lb.querySelector('b,img');if(o)o.outerHTML=`<b>대장간</b>`};t.src=`assets/${royal?'vlr':'vl'}_forge.webp?v=1`}}}
  /* 왕검성에서도 마을 지도 쓰기 */
  {const st=document.createElement('style');st.textContent='#village[data-san="1"] .fgBld{display:none!important}';document.head.appendChild(st)}
  villageOK=function(){return true};
  const _showV=showVillage;showVillage=function(){apply();return _showV()};
})();
