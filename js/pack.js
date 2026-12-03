"use strict";
/* =====================================================================
   그림 묶음(pak/pN.png — 1×1 PNG의 'paKd' 청크 안에 그림들을 이어 붙임) 불러오기 — 파일 수 한도 때문에 그림 수백 장을 몇 개 파일로 묶음.
   색인(js/packidx.js)의 경로를 쓰는 곳은 모두 묶음 안의 그림으로 바꿔 줌:
   ① new Image()/img.src  ② HTML 안의 <img src>  ③ style 속 url(...)  ④ ASSET_LIST
   (이 파일은 다른 스크립트보다 먼저 불러야 함)
   ===================================================================== */
(function(){
  const LIST=window.PACK_LIST||[];const IDX={};LIST.forEach((p,i)=>{for(const k in p.files)IDX[k]=i});
  const URLS={};let ready=false;const queue=[];
  const norm=v=>{if(typeof v!=='string')return null;let s=v.split('?')[0].split('#')[0];
    const i=s.indexOf('assets/');if(i<0)return null;s=s.slice(i);return IDX[s]!==undefined?s:null};
  window.PACK={IDX,URLS,get ready(){return ready},map(v){const k=norm(v);return k&&URLS[k]?URLS[k]:v},
    has(v){return !!norm(v)}};
  /* ① img.src */
  const D=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
  Object.defineProperty(HTMLImageElement.prototype,'src',{configurable:true,enumerable:true,get(){return D.get.call(this)},
    set(v){const k=norm(v);if(!k)return D.set.call(this,v);if(URLS[k])return D.set.call(this,URLS[k]);queue.push([this,k])}});
  /* ③ style 속 url(...) */
  const fixStyle=s=>s.replace(/url\((['"]?)([^)'"]*assets\/[^)'"]+)\1\)/g,(m,q,u)=>{const k=norm(u);return k&&URLS[k]?`url(${URLS[k]})`:m});
  const fixEl=el=>{if(el.nodeType!==1)return;
    if(el.tagName==='IMG'){const a=el.getAttribute('src');const k=norm(a);if(k){if(URLS[k])D.set.call(el,URLS[k]);else queue.push([el,k])}}
    const st=el.getAttribute&&el.getAttribute('style');if(st&&st.indexOf('assets/')>=0&&ready){const n=fixStyle(st);if(n!==st)el.setAttribute('style',n)}};
  const scan=root=>{fixEl(root);if(root.querySelectorAll)root.querySelectorAll('img,[style*="assets/"]').forEach(fixEl)};
  new MutationObserver(ms=>{for(const m of ms){if(m.type==='childList')m.addedNodes.forEach(n=>{if(n.nodeType===1)scan(n)});else fixEl(m.target)}})
    .observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src','style']});
  /* 묶음 받기 */
  const bar=()=>{let d=document.getElementById('packLoad');if(!d&&document.body){d=document.createElement('div');d.id='packLoad';
      d.style.cssText='position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:999;color:#f3e6c8;font:13px sans-serif;background:rgba(0,0,0,.55);padding:4px 12px;border-radius:10px;pointer-events:none';document.body.appendChild(d)}return d};
  let got=0;const total=LIST.reduce((a,p)=>a+p.n,0)||1;
  const one=p=>fetch(p.f+'?v='+(p.v||1)).then(r=>{if(!r.ok)throw new Error(p.f);
      if(!r.body||!r.body.getReader)return r.arrayBuffer().then(b=>{got+=b.byteLength;return b});
      const rd=r.body.getReader(),parts=[];let n=0;
      const pump=()=>rd.read().then(({done,value})=>{if(done){const b=new Uint8Array(n);let o=0;for(const c of parts){b.set(c,o);o+=c.length}return b.buffer}
        parts.push(value);n+=value.length;got+=value.length;const d=bar();if(d)d.textContent=`그림 불러오는 중… ${Math.round(got/total*100)}%`;return pump()});return pump()})
    .then(buf=>{for(const k in p.files){const [o,l,t]=p.files[k];URLS[k]=URL.createObjectURL(new Blob([new Uint8Array(buf,(p.d||0)+o,l)],{type:t}))}});
  window.PACK.loaded=Promise.all(LIST.map(p=>one(p).catch(e=>{console.warn('pack',e)}))).then(()=>{ready=true;
    if(typeof ASSET_LIST!=='undefined')for(const k in ASSET_LIST){const u=window.PACK.map(ASSET_LIST[k]);if(u!==ASSET_LIST[k])ASSET_LIST[k]=u}
    for(const [el,k] of queue.splice(0))D.set.call(el,URLS[k]||k);
    scan(document.documentElement);const d=document.getElementById('packLoad');if(d)d.remove()});
})();
