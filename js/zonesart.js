"use strict";
/* =====================================================================
   바닥 장판 그림 (zones_a · zones_b, 4프레임 반복) + 독 상태 + 장판 효과음
   zones_a: 독늪 · 불바닥 · 얼음 · 흑요석 저주진 · 소용돌이 · 진흙
   zones_b: 경고 원 · 치유 원 · 깃발 오라 · 공포 그림자 · 가시 함정 · 하백의 축복
   ===================================================================== */
(function(){for(const k of ['zones_a','zones_b']){const src=`assets/${k}.png?v=1`;ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=src}})();
Object.assign(SFXS,{zpoison:['zpoison'],zfire:['zfire'],zice:['zice'],zcurse:['zcurse'],zwhirl:['zwhirl'],zmud:['zmud'],zspike:['zspike'],zheal:['zheal']});
if(typeof SFX_GAIN!=='undefined')Object.assign(SFX_GAIN,{zpoison:.45,zfire:.45,zice:.45,zcurse:.45,zwhirl:.45,zmud:.45,zspike:.5,zheal:.45});
/* 칸 안 장판 타원의 [가운데 x, 가운데 y, 너비] (128칸 기준, build_zones.py가 잰 값) */
const ZMETA={a:[[64.0,72.7,118.0],[64.0,69.7,118.0],[63.5,68.4,119.0],[63.5,68.9,117.0],[63.5,69.4,119.0],[63.5,68.4,119.0]],
             b:[[63.5,68.6,114.0],[63.5,72.9,119.0],[63.8,71.7,109.5],[64.2,72.1,120.5],[63.2,73.2,111.5],[63.2,69.0,112.5]]};
const ZART={poison:['a',0],fire:['a',1],ice:['a',2],curse:['a',3],whirl:['a',4],mud:['a',5],warn:['b',0],heal:['b',1],banner:['b',2],fear:['b',3],spike:['b',4],bless:['b',5]};
const ZSFX={poison:'zpoison',fire:'zfire',ice:'zice',curse:'zcurse',whirl:'zwhirl',mud:'zmud',spike:'zspike',fear:'zcurse',heal:'zheal',bless:'zheal'};
function drawZoneArt(type,x,y,r,alpha,ph){const A=ZART[type];if(!A)return false;const im=IMG['zones_'+A[0]];if(!im||!W)return false;const m=ZMETA[A[0]][A[1]];
  const f=Math.floor(W.time*5+(ph||0))%4;const sx=2*r/m[2],sy=sx*1.3;ctx.save();ctx.globalAlpha=Math.max(0,Math.min(1,alpha));
  ctx.drawImage(im,f*128,A[1]*128,128,128,x-m[0]*sx,y-m[1]*sy,128*sx,128*sy);ctx.restore();return true}
function zType(col,pool){if(!col||col[0]!=='#'||col.length<7)return pool?'poison':'warn';const R=parseInt(col.slice(1,3),16)/255,G=parseInt(col.slice(3,5),16)/255,B=parseInt(col.slice(5,7),16)/255;
  const mx=Math.max(R,G,B),mn=Math.min(R,G,B),v=mx,s=mx?1-mn/mx:0;let h=0;const d=mx-mn;
  if(d>0){if(mx===R)h=60*(((G-B)/d)%6);else if(mx===G)h=60*((B-R)/d+2);else h=60*((R-G)/d+4)}if(h<0)h+=360;
  if(s<.18)return v>.85&&B>=R?'ice':'warn';
  if(h>=70&&h<=165)return 'poison';
  if(h>=250&&h<=320)return 'curse';
  if(h>=175&&h<250)return (v>.9&&s<.35)?'ice':'whirl';
  if(h>=25&&h<58&&s<.6)return pool?'mud':'spike';
  return pool?'fire':'warn'}
let zSfxT=0;function zSound(t){if(!W||W.time<zSfxT||!ZSFX[t])return;zSfxT=W.time+.6;sfx(ZSFX[t])}

/* ---------- 잠깐 깔리는 장판(아군 기술 등) ---------- */
function zoneFx(type,x,y,r,dur,follow){if(!W)return;(W.zdec||(W.zdec=[])).push({type,x,y,r,t:dur||1.2,dur:dur||1.2,follow,ph:Math.random()*4});zSound(type)}

/* ---------- 보스 장판: 종류 정하기 ---------- */
const _bpZoneZA=bpZone;bpZone=function(x,y,r,t,col,o){const z=_bpZoneZA(x,y,r,t,col,o);try{const B=W.boss;const C=B&&B.bp&&BP[W.bid]&&BP[W.bid][B.bp.p-1];
    if(C&&C.zones&&r===C.zones.r&&!z.pool){if(C.zones.fear)z.art='fear';else if(C.zones.poison)z.art='poison';else if(C.zones.art)z.art=C.zones.art}
    if(C&&C.pools&&z.pool&&C.pools.art)z.art=C.pools.art;
    z.art=z.art||zType(col,!!z.pool);z.ph=Math.random()*4;zSound(z.art)}catch(e){}return z};
const _bpDrawZonesZA=bpDrawZones;
/* 그림이 있으면 장판은 유닛 아래(drawGround)에서 그리고, 원래 자리(유닛 위)에서는 그리지 않음 */
bpDrawZones=function(){if(!IMG.zones_a||!IMG.zones_b)return _bpDrawZonesZA()};
function drawBpZonesArt(){for(const z of W.zones){if(z.kind!=='bp')continue;const t=z.art||(z.art=zType(z.col,!!z.pool));const pul=.5+.5*Math.sin(W.time*8);
    if(z.pool){const live=!(z.warm>0);drawZoneArt(t,z.x,z.y,z.r,live?.95:.4+.25*pul,z.ph);
      if(!live){ctx.save();ctx.globalAlpha=.8;ctx.strokeStyle=z.col;ctx.lineWidth=2;ctx.setLineDash([8,6]);ctx.beginPath();ctx.ellipse(z.x,z.y,z.r,z.r*.6,0,0,7);ctx.stroke();ctx.restore()}}
    else{const k=Math.max(0,Math.min(1,1-z.t/(z.t0||1)));drawZoneArt(t,z.x,z.y,z.r,.35+.55*k,z.ph);
      ctx.save();ctx.globalAlpha=.28;ctx.fillStyle=z.col;ctx.beginPath();ctx.ellipse(z.x,z.y,z.r*k,z.r*.6*k,0,0,7);ctx.fill();ctx.restore();
      if(t!=='warn')drawZoneArt('warn',z.x,z.y,z.r*1.04,.35+.4*pul,z.ph)}}}

/* ---------- 독: 지속 피해 + 둔화 ---------- */
function addPoison(a,src,dps,dur){if(!a||a.dead)return;const had=a.psn;a.psn={src,dps:Math.max(dps,had?had.dps:0),t:Math.max(dur,had?had.t:0),tk:had?had.tk:.5};
  addBuff(a,'spd',-20,dur,'psn');if(!had)pushText(a.x,a.y-64,'중독','#8cff6a',0)}
const _bpHitZA=bpHit;bpHit=function(B,x,y,r,mul,o){_bpHitZA(B,x,y,r,mul,o);try{if(o&&o.poison)for(const a of bpFoes())if(Math.hypot(a.x-x,(a.y-y)*1.25)<r+(a.r||12)*.5)addPoison(a,B,atkOf(B)*.08,4)}catch(e){}};
const _updateZA=update;update=function(dt){_updateZA(dt);try{if(!W||W.over)return;
  /* 독늪(남는 장판) 위에 있으면 중독 */
  for(const z of W.zones){if(z.kind!=='bp'||!z.pool||z.art!=='poison'||z.warm>0)continue;
    for(const a of bpFoes())if(Math.hypot(a.x-z.x,(a.y-z.y)*1.25)<z.r)addPoison(a,z.src,atkOf(z.src||a)*.1,3)}
  for(const a of W.units){const p=a.psn;if(!p)continue;if(a.dead){a.psn=null;continue}p.t-=dt;p.tk-=dt;
    if(p.tk<=0){p.tk=.5;damage(p.src&&!p.src.dead?p.src:null,a,p.dps*.5,{dot:true,skill:true,noBurn:true});if(Math.random()<.35)pushText(a.x+(Math.random()-.5)*20,a.y-50,'☠','#8cff6a',0)}
    if(p.t<=0)a.psn=null}
  if(W.zdec){for(const d of W.zdec){d.t-=dt;if(d.follow&&!d.follow.dead){d.x=d.follow.x;d.y=d.follow.y}}W.zdec=W.zdec.filter(d=>d.t>0)}
}catch(e){}};

/* ---------- 그리기(유닛 아래 바닥 층): 보스 장판 · 함정 · 축복 · 중독 · 잠깐 장판 ---------- */
function drawGround(){if(!W||!IMG.zones_a||!IMG.zones_b)return;
  drawBpZonesArt();
  if(W.traps5)for(const t of W.traps5)if(t.armed)drawZoneArt('spike',t.x,t.y,t.r*1.15,.85,t.x%4);
  if(W.traps6)for(const t of W.traps6)if(t.armed)drawZoneArt('spike',t.x,t.y,t.r*1.1,.55,t.y%4);
  if(W.bless6!==undefined)for(const a of W.units)if(!a.dead&&a.team===0&&(a.isGen||a.gen))drawZoneArt('bless',a.x,a.y,34,.6,a.x%4);
  for(const a of W.units)if(a.psn&&!a.dead)drawZoneArt('poison',a.x,a.y+2,16,.75,a.y%4);
  if(W.zdec)for(const d of W.zdec){const k=d.t/d.dur;drawZoneArt(d.type,d.x,d.y,d.r,Math.min(1,k*2.2)*.9,d.ph)}}
