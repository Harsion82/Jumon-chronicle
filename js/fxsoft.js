"use strict";
/* 율의 기술·궁극기 효과는 흐리게 (병사를 가리지 않도록) */
const SOFT_FX={yul:.35};
function softWrap(fn){return function(u,...a){const n=W&&W.fx?W.fx.length:0;const r=fn.call(this,u,...a);
  const k=u&&u.gen&&SOFT_FX[u.gen];if(k&&W&&W.fx)for(let i=n;i<W.fx.length;i++){const f=W.fx[i];if(f.k==='ring'||f.k==='spin'||f.k==='sp'||f.k==='aura'||f.k==='heal')f.soft=k}return r}}
useNsk=window.useNsk=softWrap(useNsk);useUlt=softWrap(useUlt);if(typeof useSkill2==='function')useSkill2=softWrap(useSkill2);
