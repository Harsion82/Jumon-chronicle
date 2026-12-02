"use strict";
/* =====================================================================
   공격 이펙트를 게임이 직접 그림 — 캐릭터 시트의 공격 칸은 자세만, 궤적·베기선은 무기 종류별로 코드가 그림
   · 장수: 장착한 무기 종류(언월도·검·쌍단검·창·활·부채·피리·붓)와 등급 색
   · 병사·괴물: 이름으로 무기를 짐작(창·도끼·칼·발톱)
   · 공격할 때 몸이 대상 쪽으로 살짝 튀어나감
   ===================================================================== */
const WFX_GEN={gsword:'crescent',polearm:'crescent',sword:'slash',dagger:'twin',spear:'thrust',bow:'bow',fan:'fan',brush:'fan',flute:'note'};
function wfxStyle(u){
  if(u.isGen){const G=GEN[u.gen];return WFX_GEN[G&&G.wtype]||'slash'}
  if(u.capSheet&&u.boss)return u.kind==='melee'?(/창|작살/.test(u.bossName||'')?'thrust':'crescent'):null;
  if(u.kind!=='melee')return null;
  const n=(CLS[u.cls]&&CLS[u.cls].name)||'';
  if(/창|작살|삼지창/.test(n))return 'thrust';
  if(/도끼|노잡이|장사|몽둥이|방패|가래|이무기|촉수|설인/.test(n))return 'chop';
  if(u.mon||/늑대|여우|곰|게|곰치|박쥐|도마뱀|사냥개|거머리|독사|두꺼비|정령|백호|슬라임/.test(n))return 'claw';
  return 'slash'}
function wfxColor(u){if(u.team!==0)return '#ffcf8a';
  if(u.isGen&&typeof S!=='undefined'&&S.gens&&S.gens[u.gen]){const it=itemOf(S.gens[u.gen].eq.weapon);if(it&&it.grade>=2)return GRADE_COLOR[it.grade]}
  return '#d8ecff'}

/* 공격 순간 잡기 */
const _tryAttackFX=tryAttack;tryAttack=function(u,t){const before=u.cdT;const r=_tryAttackFX(u,t);
  if(W&&t&&u.cdT>before){const d=dist(u,t)||1;u.atkDir=[(t.x-u.x)/d,(t.y-u.y)/d];const st=wfxStyle(u);
    if(st)W.fx.push({k:'wfx',st,x:u.x,y:u.y,tx:t.x,ty:t.y,a:Math.atan2(t.y-u.y,t.x-u.x),t:0,dur:st==='crescent'?.34:st==='note'?.6:.24,
      c:wfxColor(u),big:u.isGen||u.boss,sc:(u.scale||1)*(u.isGen?1:.8),r:u.r||20,flip:Math.random()<.5})}
  return r};

/* 몸이 대상 쪽으로 살짝 튀어나감 */
const _drawSpriteFX=drawSprite;drawSprite=function(u,a=1){
  if(!u.dead&&u.atkAnim>0&&u.atkDir){const p=1-u.atkAnim/.28;const k=Math.sin(Math.max(0,Math.min(1,p))*Math.PI)*(u.isGen?7:4);
    const ox=u.atkDir[0]*k,oy=u.atkDir[1]*k*.7;u.x+=ox;u.y+=oy;try{_drawSpriteFX(u,a)}finally{u.x-=ox;u.y-=oy}return}
  return _drawSpriteFX(u,a)};

/* 그리기 */
function wfxArc(cx,cy,R,a0,a1,w,col,alpha){ctx.save();ctx.translate(cx,cy);ctx.scale(1,.62);ctx.globalAlpha=alpha;ctx.lineCap='round';
  ctx.strokeStyle=col;ctx.lineWidth=w*2.2;ctx.globalAlpha=alpha*.35;ctx.beginPath();ctx.arc(0,0,R,a0,a1);ctx.stroke();
  ctx.globalAlpha=alpha;ctx.lineWidth=w;ctx.strokeStyle='#ffffff';ctx.beginPath();ctx.arc(0,0,R,a0,a1);ctx.stroke();
  ctx.lineWidth=w*.45;ctx.strokeStyle=col;ctx.beginPath();ctx.arc(0,0,R-w*.6,a0,a1);ctx.stroke();ctx.restore()}
function wfxLine(x0,y0,x1,y1,w,col,alpha){ctx.save();ctx.globalAlpha=alpha;ctx.lineCap='round';ctx.strokeStyle=col;ctx.lineWidth=w*2;ctx.globalAlpha=alpha*.35;
  ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();ctx.globalAlpha=alpha;ctx.strokeStyle='#fff';ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();ctx.restore()}
function drawWfx(f){const p=f.t/f.dur;if(p>=1)return;const fade=p<.5?1:1-(p-.5)/.5;const s=f.sc;const c=f.c;const dx=Math.cos(f.a),dy=Math.sin(f.a);
  switch(f.st){
    case 'crescent':{/* 언월도·장병기: 넓은 반달 베기 — 휘두르는 만큼 궤적이 자람 */
      const R=(f.r+30)*s,sw=Math.min(1,p/.45),dir=f.flip?-1:1;const a0=f.a-1.35*dir,a1=a0+2.7*dir*sw;
      wfxArc(f.x,f.y-16*s,R,Math.min(a0,a1),Math.max(a0,a1),(f.big?7:5)*s*(1-p*.5),c,fade);
      if(p>.3&&p<.6){ctx.save();ctx.globalAlpha=.5*fade;glow(f.tx,f.ty-18,22*s,c);ctx.restore()}break}
    case 'slash':{/* 검: 대상 위에 X자 두 줄 */
      const L=18*s,cx=f.tx,cy=f.ty-20*s,k=Math.min(1,p/.35);
      wfxLine(cx-L,cy-L*.8,cx-L+2*L*k,cy-L*.8+1.6*L*k,3*s,c,fade);
      if(p>.15){const k2=Math.min(1,(p-.15)/.35);wfxLine(cx+L,cy-L*.8,cx+L-2*L*k2,cy-L*.8+1.6*L*k2,3*s,c,fade)}break}
    case 'twin':{/* 쌍단검: 빠른 세 번 긋기 */
      const L=13*s,cx=f.tx,cy=f.ty-20*s;for(let i=0;i<3;i++){const q=(p-i*.12)/.3;if(q<=0)continue;const k=Math.min(1,q);const oy=(i-1)*7*s;
        wfxLine(cx-L,cy+oy-L*.4,cx-L+2*L*k,cy+oy-L*.4+.8*L*k,2.2*s,c,fade)}break}
    case 'thrust':{/* 창: 대상 쪽으로 곧게 뻗는 찌르기 */
      const k=Math.min(1,p/.3);const x0=f.x+dx*10*s,y0=f.y-18*s+dy*7*s;const len=Math.hypot(f.tx-f.x,f.ty-f.y)+18*s;const x1=x0+dx*len*k,y1=y0+dy*len*k*.85;
      ctx.save();ctx.globalAlpha=fade;ctx.fillStyle=c;const px=-dy,py=dx;ctx.beginPath();ctx.moveTo(x0+px*5*s,y0+py*3*s);ctx.lineTo(x1,y1);ctx.lineTo(x0-px*5*s,y0-py*3*s);ctx.closePath();ctx.globalAlpha=fade*.45;ctx.fill();ctx.restore();
      wfxLine(x0,y0,x1,y1,2.2*s,c,fade);if(p>.25){ctx.save();ctx.globalAlpha=fade*.8;glow(x1,y1,10*s,c);ctx.restore()}break}
    case 'chop':{/* 도끼·몽둥이: 위에서 아래로 내려찍기 + 먼지 */
      const k=Math.min(1,p/.35);const cx=f.tx-dx*10,cy=f.ty-34*s;wfxArc(cx,cy,24*s,-Math.PI*.9,-Math.PI*.9+Math.PI*.95*k,4*s,c,fade);
      if(p>.3){ctx.save();ctx.globalAlpha=(1-p)*.8;ctx.strokeStyle='#d8c8a8';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(f.tx,f.ty,8+30*(p-.3)*s,(8+30*(p-.3)*s)*.4,0,0,7);ctx.stroke();ctx.restore()}break}
    case 'claw':{/* 짐승: 세 줄 할퀴기 */
      const L=14*s,cx=f.tx,cy=f.ty-18*s,k=Math.min(1,p/.3);const col=f.c==='#ffcf8a'?'#ff8a6a':c;
      for(let i=-1;i<=1;i++){const ox=i*6*s;wfxLine(cx+ox-L*.5,cy-L*.7,cx+ox-L*.5+L*k,cy-L*.7+1.4*L*k,1.8*s,col,fade)}break}
    case 'bow':{/* 활: 시위를 놓는 순간의 반짝임 */
      const x=f.x+dx*14*s,y=f.y-22*s+dy*8*s;ctx.save();ctx.globalAlpha=fade;glow(x,y,9*s,c);ctx.restore();wfxLine(x,y,x+dx*22*s*(.3+p),y+dy*14*s*(.3+p),1.6*s,c,fade);break}
    case 'fan':{/* 부채·붓: 대상 쪽으로 퍼지는 바람결 */
      for(let i=0;i<3;i++){const q=p-i*.1;if(q<=0)continue;const R=(14+i*10+q*30)*s;wfxArc(f.x+dx*8,f.y-22*s+dy*5,R,f.a-.5,f.a+.5,1.8*s,c,fade*(1-i*.25))}break}
    case 'note':{/* 피리: 떠오르는 음표 */
      ctx.save();ctx.globalAlpha=fade;ctx.fillStyle=c;ctx.font=`bold ${Math.round(13*s)}px sans-serif`;ctx.textAlign='center';
      ctx.fillText('♪',f.x+dx*14*s+Math.sin(p*9)*4,f.y-34*s-p*22);ctx.restore();break}
  }}
const _drawSelFX=typeof drawSel==='function'?drawSel:null;
drawSel=function(){if(_drawSelFX)_drawSelFX();if(!W)return;ctx.save();for(const f of W.fx)if(f.k==='wfx')drawWfx(f);ctx.restore()};
