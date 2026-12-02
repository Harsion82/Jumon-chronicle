"use strict";
/* 치명타가 뜬 경우에만 피해 수치를 보여 줌 — 머리에서 작고 흐리게 시작해 위로 오르며 또렷해졌다가 사라짐 */
const _damageCN=damage;damage=function(src,t,base,opt){const n=W&&W.fx?W.fx.length:0;const r=_damageCN(src,t,base,opt);
  if(W&&r>0&&t){for(let i=n;i<W.fx.length;i++)if(W.fx[i].k==='crit'){W.crits=W.crits||[];if(W.crits.length<30)
    W.crits.push({u:t,x:t.x,y:t.y,v:Math.max(1,Math.round(r)),t:0,dx:(Math.random()-.5)*14,h:(t.isGen||t.boss?62:46)*(t.scale||1)});break}}
  return r};
const _updateCN=update;update=function(dt){const r=_updateCN(dt);if(W&&W.crits){for(const c of W.crits){c.t+=dt;if(c.u&&!c.u.dead){c.x=c.u.x;c.y=c.u.y}}W.crits=W.crits.filter(c=>c.t<1.1)}return r};
const _drawSelCN=drawSel;drawSel=function(){_drawSelCN();if(!W||!W.crits||!W.crits.length)return;ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
  for(const c of W.crits){const p=c.t/1.1;                     /* 0 → 1 */
    const rise=p<.7?Math.pow(p/.7,.6)*30:30+(p-.7)/.3*10;        /* 머리 위로 오름 */
    const sc=p<.3?.45+p/.3*.75:p<.45?1.2-(p-.3)/.15*.2:1;          /* 작게 → 살짝 크게 → 1 */
    const al=p<.3?.25+p/.3*.75:p<.7?1:Math.max(0,1-(p-.7)/.3);   /* 흐리게 → 또렷 → 사라짐 */
    const x=c.x+c.dx*p,y=c.y-c.h-rise;ctx.save();ctx.globalAlpha=al;ctx.translate(x,y);ctx.scale(sc,sc);
    ctx.font='italic 900 19px "Black Han Sans","Noto Sans KR",sans-serif';const s=String(c.v);
    ctx.lineJoin='round';ctx.lineWidth=5;ctx.strokeStyle='rgba(40,0,0,.9)';ctx.strokeText(s,0,0);
    const g=ctx.createLinearGradient(0,-10,0,10);g.addColorStop(0,'#fff1d6');g.addColorStop(.35,'#ff7a5a');g.addColorStop(1,'#d4141c');
    ctx.shadowColor='rgba(255,60,40,.8)';ctx.shadowBlur=8;ctx.fillStyle=g;ctx.fillText(s,0,0);ctx.shadowBlur=0;
    ctx.lineWidth=1;ctx.strokeStyle='rgba(255,230,200,.55)';ctx.strokeText(s,0,0);ctx.restore()}
  ctx.restore()};
