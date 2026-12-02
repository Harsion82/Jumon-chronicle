"use strict";
/* 적을 클릭(탭)하면 그 적을 일점사 — 근처 아군(대기·후퇴 명령 부대 제외)이 모두 그 적을 노림.
   땅을 클릭하거나 그 적이 쓰러지면 풀림 */
const _updateFO=update;update=function(dt){
  if(W&&!W.over){
    if(clickGoal&&clickGoal.enemy&&clickGoal.enemy.team===1&&!clickGoal.enemy.dead&&clickGoal.enemy!==W.focus){W.focus=clickGoal.enemy;W.focusT=0;pushText(W.focus.x,W.focus.y-70,'집중 공격!','#ff8a6a',1)}
    else if(clickGoal&&clickGoal.x!=null&&W.focus)W.focus=null;
    if(W.focus&&W.focus.dead)W.focus=null;
    const F=W.focus;
    if(F)for(const u of W.units){if(u.dead||u.team!==0||u.kind==='healer'||u.npc)continue;
      const sq=W.squads&&W.squads[u.squad];if(sq&&(sq.order==='hold'||sq.order==='retreat')&&dist(u,F)>(u.rng||40)+40)continue;
      if(u.squad!==W.ctrl&&dist(u,F)>560)continue;u.target=F;u.tT=.4}}
  return _updateFO(dt)};
const _drawSelFO=drawSel;drawSel=function(){_drawSelFO();const F=W&&W.focus;if(!F||F.dead)return;W.focusT=(W.focusT||0)+.016;
  const t=W.focusT,r=(F.r||20)+12+Math.sin(t*6)*2;ctx.save();ctx.strokeStyle='rgba(255,90,60,.9)';ctx.lineWidth=2.5;
  ctx.beginPath();ctx.ellipse(F.x,F.y-2,r,r*.5,0,0,7);ctx.stroke();
  for(let i=0;i<4;i++){const a=t*1.5+i*Math.PI/2;const x=F.x+Math.cos(a)*(r+8),y=F.y-2+Math.sin(a)*(r+8)*.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(F.x+Math.cos(a)*(r-2),F.y-2+Math.sin(a)*(r-2)*.5);ctx.stroke()}
  ctx.fillStyle='#ff8a6a';ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.fillText('집중',F.x,F.y-(F.isGen||F.boss?92:64)*(F.scale||1));ctx.restore()};
