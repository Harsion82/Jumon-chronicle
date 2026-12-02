"use strict";
/* =====================================================================
   그림판(아틀라스) — 같은 크기 그림 수십 장을 큰 그림 한 장(atlas/*.jpg·png·webp)에 모아 둠.
   게임이 예전 경로(assets/p_jin.jpg 등)를 쓰면, 그림판에서 그 칸만 잘라 내 쓰게 바꿔 줌:
   ① new Image()/img.src  ② HTML 안의 <img src>  ③ style 속 url(...)  ④ ASSET_LIST
   (색인: js/atlasidx.js · 이 파일은 다른 스크립트보다 먼저 불러야 함)
   ===================================================================== */
(function(){
  const SH=window.ATLAS||[];const IDX={};SH.forEach((s,i)=>{for(const k in s.items)IDX[k]=i});
  const URLS={},PEND={},SHEET={},LOADED={};
  const norm=v=>{if(typeof v!=='string')return null;const j=v.indexOf('#atl=');if(j>=0)v=v.slice(j+5);else if(v.startsWith('blob:')||v.startsWith('data:'))return null;let s=v.split('?')[0].split('#')[0];
    const i=s.indexOf('assets/');if(i<0)return null;s=s.slice(i);return IDX[s]!==undefined?s:null};
  const D=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
  const sheet=i=>SHEET[i]||(SHEET[i]=new Promise((ok,no)=>{const im=new Image();im.onload=()=>{LOADED[i]=im;ok(im)};im.onerror=()=>no(new Error(SH[i].f));D.set.call(im,SH[i].f+'?v='+(SH[i].v||1));im.decoding='async'}));
  const typeOf=k=>k.endsWith('.png')?['image/png']:k.endsWith('.webp')?['image/webp',.95]:['image/jpeg',.93];
  function ensure(k){if(URLS[k])return Promise.resolve(URLS[k]);if(PEND[k])return PEND[k];
    const i=IDX[k],it=SH[i].items[k];
    return PEND[k]=sheet(i).then(im=>new Promise(ok=>{const c=document.createElement('canvas');c.width=it[2];c.height=it[3];
      c.getContext('2d').drawImage(im,it[0],it[1],it[2],it[3],0,0,it[2],it[3]);const [t,q]=typeOf(k);
      c.toBlob(b=>{URLS[k]=URL.createObjectURL(b);try{for(const a in ASSET_LIST)if(norm(ASSET_LIST[a])===k)ASSET_LIST[a]=URLS[k]}catch(e){}ok(URLS[k])},t,q)})).catch(e=>{console.warn('atlas',k,e);return k})}
  const groupIdx=g=>SH.map((x,i)=>x.g===g?i:-1).filter(i=>i>=0);
  const loaded=g=>groupIdx(g).every(i=>LOADED[i]);
  const loadGroups=gs=>Promise.all(gs.flatMap(groupIdx).map(i=>sheet(i).catch(()=>null)));
  window.ATL={tag:v=>{const k=norm(v);return k?(URLS[k]||TINY0+'#atl='+k):v},IDX,URLS,ensure,loaded:gs=>gs.every(loaded),loadGroups,loadAll:()=>Promise.all(SH.map((x,i)=>sheet(i).catch(()=>null))),has:v=>!!norm(v),map:v=>{const k=norm(v);return k&&URLS[k]?URLS[k]:v},
    preload:list=>Promise.all(list.map(v=>{const k=norm(v);return k?ensure(k):null}))};
  /* ① img.src */
  /* 화면에 붙지 않은 그림(new Image — 전투 그림판·지도 등 캔버스용)은 잘라 내지 않고 '가상 그림'으로:
     크기만 그 칸 크기로 보이게 하고, 캔버스에 그릴 때 그림판의 그 칸에서 바로 그림(빠름) */
  const TINY='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  function virt(img,k,v){const i=IDX[k],it=SH[i].items[k];img.__vp=v;img.__atl=k;const w=it[2],h=it[3];
    for(const p of ['width','naturalWidth'])Object.defineProperty(img,p,{configurable:true,get:()=>w,set(){}});
    for(const p of ['height','naturalHeight'])Object.defineProperty(img,p,{configurable:true,get:()=>h,set(){}});
    img.__v=[i,it[0],it[1],w,h];D.set.call(img,TINY)}
  Object.defineProperty(HTMLImageElement.prototype,'src',{configurable:true,enumerable:true,get(){return this.__vp||D.get.call(this)},
    set(v){const k=norm(v);this.__vp=null;this.__v=null;if(!k){this.__atl=null;return D.set.call(this,v)}
      if(!this.isConnected)return virt(this,k,v);
      if(URLS[k])return D.set.call(this,URLS[k]);
      this.__atl=k;ensure(k).then(u=>{if(this.__atl===k)D.set.call(this,u)})}});
  const DI=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(img,a,b,c,d,e,f,g,h){const v=img&&img.__v;if(!v)return DI.apply(this,arguments);
    const s=LOADED[v[0]];if(!s){sheet(v[0]).catch(()=>{});return}
    const x=v[1],y=v[2],w=v[3],hh=v[4],n=arguments.length;
    if(n===3)return DI.call(this,s,x,y,w,hh,a,b,w,hh);
    if(n===5)return DI.call(this,s,x,y,w,hh,a,b,c,d);
    const sx=Math.max(0,a),sy=Math.max(0,b),sw=Math.min(c,w-sx),sh=Math.min(d,hh-sy);if(sw<=0||sh<=0)return;
    return DI.call(this,s,x+sx,y+sy,sw,sh,e+(sx-a)*g/c,f+(sy-b)*h/d,g*sw/c,h*sh/d)};
  const TINY0='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  /* HTML 문자열을 넣을 때: 이미 잘라 둔 그림은 바로 바꿔 넣어 헛걸음(없는 파일 요청)을 줄임 */
  const RX=/(?:data:image\/gif;base64,[A-Za-z0-9+\/=]+#atl=)?assets\/[A-Za-z0-9_]+\.(?:jpg|png|webp)(?:\?v=\d+)?/g;
  const rew=h=>typeof h==='string'&&h.indexOf('assets/')>=0?h.replace(RX,m=>{const k=norm(m);return !k?m:URLS[k]?URLS[k]:(ensure(k),TINY0+'#atl='+k)}):h;
  for(const [o,n] of [[Element.prototype,'innerHTML'],[Element.prototype,'outerHTML']]){const d=Object.getOwnPropertyDescriptor(o,n);
    Object.defineProperty(o,n,{configurable:true,enumerable:d.enumerable,get(){return d.get.call(this)},set(v){d.set.call(this,rew(v))}})}
  const _iah=Element.prototype.insertAdjacentHTML;Element.prototype.insertAdjacentHTML=function(w,h){return _iah.call(this,w,rew(h))};
  /* 한가할 때 작은 그림(초상화·대화 그림)부터 미리 잘라 둠 */
  const warm=()=>{const ks=Object.keys(IDX).filter(k=>SH[IDX[k]].g==='c'&&/assets\/(p|pl)_/.test(k));let i=0;
    const step=()=>{const t=performance.now();while(i<ks.length&&performance.now()-t<12)ensure(ks[i++]);if(i<ks.length)setTimeout(step,60)};setTimeout(step,1500)};
  const boot=()=>{loadGroups(['c']);warm()};if(document.readyState==='complete')boot();else addEventListener('load',boot);
  const URLRX=/url\((['"]?)([^)'"]*assets\/[^)'"]+)\1\)/g;
  const fixCss=v=>typeof v==='string'&&v.indexOf('assets/')>=0?v.replace(URLRX,(m,q,u)=>{const k=norm(u);return !k?m:URLS[k]?`url(${URLS[k]})`:(ensure(k),`url(${TINY0}#atl=${k})`)}):v;
  const SP=CSSStyleDeclaration.prototype.setProperty;CSSStyleDeclaration.prototype.setProperty=function(n,v,p){return SP.call(this,n,fixCss(v),p)};
  for(const n of ['backgroundImage','background']){const d=Object.getOwnPropertyDescriptor(CSSStyleDeclaration.prototype,n);if(d&&d.set)
    Object.defineProperty(CSSStyleDeclaration.prototype,n,{configurable:true,enumerable:d.enumerable,get(){return d.get.call(this)},set(v){d.set.call(this,fixCss(v))}})}
  /* ② ③ HTML 속 그림과 style */
  const fixEl=el=>{if(el.nodeType!==1)return;
    if(el.tagName==='IMG'){const k=norm(el.getAttribute('src'));if(k){el.__atl=k;if(URLS[k])D.set.call(el,URLS[k]);else ensure(k).then(u=>{if(el.__atl===k)D.set.call(el,u)})}}
    const st=el.getAttribute('style');if(st&&st.indexOf('assets/')>=0){const ks=[];st.replace(/url\((['"]?)([^)'"]*assets\/[^)'"]+)\1\)/g,(m,q,u)=>{const k=norm(u);if(k)ks.push(k);return m});
      if(ks.length)Promise.all(ks.map(ensure)).then(()=>{const cur=el.getAttribute('style');if(!cur)return;
        const n=cur.replace(/url\((['"]?)([^)'"]*assets\/[^)'"]+)\1\)/g,(m,q,u)=>{const k=norm(u);return k&&URLS[k]?`url(${URLS[k]})`:m});if(n!==cur)el.setAttribute('style',n)})}};
  const scan=root=>{fixEl(root);if(root.querySelectorAll)root.querySelectorAll('img,[style*="assets/"]').forEach(fixEl)};
  new MutationObserver(ms=>{for(const m of ms){if(m.type==='childList')m.addedNodes.forEach(n=>{if(n.nodeType===1)scan(n)});else fixEl(m.target)}})
    .observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src','style']});
})();
