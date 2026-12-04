"use strict";
/* =====================================================================
   보스 필살기 미니게임 (막 보스 18명)
   보스가 필살기를 준비하면 전투가 멈추고 미니게임이 나옴 — 성공하면 회피, 실패하면 큰 벌칙
   · 언제: ① 보스 체력 88% 아래 ② 2단계 들어설 때 ③ 3단계 들어설 때 (한 전투에 3번, 갈수록 어려움)
   · 미니게임 5가지: 획순 긋기 · 세마치장단 · 부적 순서 기억 · 방향 베기 · 약점 찌르기
   · 벌칙 4가지: 일격(부대 체력 80%) · 석화(10초 굳음 + 지속 피해 + 받는 피해 증가) · 맹독 · 봉인
   · 설정 ⚙ 에서 「쉬움」: 시간 1.5배, 벌칙 절반
   ===================================================================== */
const BQ={
 a1_10:{sk:'도깨비 방망이 내려찍기',g:'swipe',pen:'crush'},
 a2_10:{sk:'이무기의 석화 눈빛',g:'stroke',pen:'petrify'},
 a3_10:{sk:'산군의 포효',g:'rhythm',pen:'seal',jang:'gutgeori'},
 a4_10:{sk:'홀림 여우불',g:'simon',pen:'poison'},
 c1_10:{sk:'흑철 창진 돌격',g:'swipe',pen:'crush'},
 a5_10:{sk:'먹물 해일',g:'target',pen:'poison'},
 a6_10:{sk:'연막 칼바람',g:'simon',pen:'crush'},
 a7_10:{sk:'쇠뿔 돌진',g:'rhythm',pen:'crush',jang:'jajin'},
 a8_10:{sk:'그림자 결박',g:'stroke',pen:'petrify'},
 a9_10:{sk:'철갑 기병 돌격',g:'swipe',pen:'crush'},
 b1_10:{sk:'검은 바람 창술',g:'target',pen:'seal'},
 b2_10:{sk:'사슬 결박',g:'target',pen:'petrify'},
 b3_10:{sk:'소뿔 나팔',g:'rhythm',pen:'seal',jang:'eotmori'},
 b4_10:{sk:'가면 검무',g:'simon',pen:'crush'},
 b5_10:{sk:'독화살 비',g:'target',pen:'poison'},
 b6_10:{sk:'흑마 포위 돌격',g:'swipe',pen:'crush'},
 b7_10:{sk:'불화살 일제 사격',g:'rhythm',pen:'poison',jang:'hwimori'},
 b8_10:{sk:'흑요석 저주',g:'stroke',pen:'petrify'},
 b9_10:{sk:'두 얼굴의 가면술',g:'pairs',pen:'seal'},
 b10_10:{sk:'천군만마의 진',g:'br31',pen:'crush'},
 k1_10:{sk:'흑요석 저주의 춤',g:'simon',pen:'poison'},
};
const BQ_GAME={
 stroke:{n:'획순 긋기',ic:'✍',d:'빛나는 점을 1 → 2 → 3… 순서대로 손가락으로 이어 그어요'},
 rhythm:{n:'세마치장단',ic:'🥁',d:'덩·따·쿵이 가운데 원에 닿을 때 장단에 맞춰 화면을 두드려요'},
 simon:{n:'부적 순서 기억',ic:'🧿',d:'부적이 빛나는 순서를 잘 보고, 똑같이 눌러요'},
 swipe:{n:'방향 베기',ic:'⚔',d:'화살표 방향대로 화면을 그어요. 긋기 어려우면 가운데에서 그 방향 쪽을 톡 눌러도 돼요'},
 target:{n:'약점 찌르기',ic:'🎯',d:'나타나는 붉은 약점을 사라지기 전에 눌러요'},
 pairs:{n:'짝 맞추기',ic:'🃏',d:'카드 그림을 외운 뒤, 뒤집힌 카드에서 같은 그림 두 장씩 찾아요'},
 math:{n:'셈하기',ic:'➕',d:'두 자리 수 덧셈·뺄셈의 답을 숫자판으로 넣어요'},
 mul:{n:'곱셈',ic:'✖',d:'두 수의 곱을 숫자판으로 넣어요'},
 blackjack:{n:'블랙잭',ic:'🂡',d:'보스와 카드 대결 — 21을 넘지 않게, 보스보다 크면(비겨도) 회피'},
 coins:{n:'동전 가져가기',ic:'🪙',d:'보스와 번갈아 동전을 가져가요 — 마지막 동전을 가져가면 져요'},
 br31:{n:'숫자 부르기',ic:'🔢',d:'보스와 번갈아 수를 이어 불러요 — 마지막 수를 부르면 져요'},
};
const BQ_PEN={
 crush:{n:'일격',d:'부대 전체가 체력의 80% 피해',c:'#ff5040'},
 petrify:{n:'석화',d:'10초 동안 굳어 움직이지 못하고, 지속 피해 + 받는 피해 30% 증가',c:'#b8b8b8'},
 poison:{n:'맹독',d:'12초 동안 매초 체력 4%씩 깎임',c:'#7ad04a'},
 seal:{n:'봉인',d:'12초 동안 기술 봉인 · 공격력 50% 감소',c:'#b07aff'},
};
const qEasy=()=>!!(S&&S.qte===1);
function bqPenTxt(C){const h=(qEasy()?.5:1)*(C.mid?.5:1),tm=(qEasy()?.6:1)*(C.mid?.5:1),r=x=>Math.round(x*10)/10;
  return {crush:`부대 전체가 체력의 ${Math.round(80*h)}% 피해`,petrify:`${r(10*tm)}초 동안 굳어 움직이지 못하고, 지속 피해 + 받는 피해 ${Math.round(30*h)}% 증가`,
    poison:`${r(12*tm)}초 동안 매초 체력 ${r(4*h)}%씩 깎임`,seal:`${r(12*tm)}초 동안 기술 봉인 · 공격력 ${Math.round(50*h)}% 감소`}[C.pen]}
/* 중간 대장 기술: 병종 성격에 따라 */
const BQ_MID={melee:[{sk:'맹렬한 내려치기',g:'swipe',pen:'crush'},{sk:'회오리 베기',g:'rhythm',pen:'crush'}],cav:[{sk:'돌격',g:'swipe',pen:'crush'},{sk:'짓밟기',g:'target',pen:'crush'}],
  ranged:[{sk:'집중 사격',g:'target',pen:'poison'},{sk:'독화살 세례',g:'rhythm',pen:'poison'}],caster:[{sk:'저주 주문',g:'stroke',pen:'petrify'},{sk:'홀림 주술',g:'simon',pen:'seal'}],
  healer:[{sk:'홀림 주술',g:'simon',pen:'seal'},{sk:'결박 부적',g:'stroke',pen:'petrify'}],mon:[{sk:'광폭',g:'rhythm',pen:'crush'},{sk:'사나운 포효',g:'simon',pen:'seal'}]};
function bqMidSkill(u){const c=CLS[u.cls]||{};let k=u.mon?'mon':c.kind==='healer'?'healer':c.kind==='ranged'?((c.proj==='orb'||c.proj==='fire')?'caster':'ranged'):(c.spd>=100?'cav':'melee');
  if(u.gen)k='melee';const L=BQ_MID[k];let h=0;for(const ch of String(u.bossName||u.cls))h=(h*31+ch.charCodeAt(0))|0;return L[Math.abs(h)%L.length]}
function bqMidLv(){const id=W&&W.bid;const ch=CHAPTERS.find(c=>(c.story||[]).includes(id)||(c.side||[]).includes(id));return ch&&ch.jang>=2?2:1}

/* ---------- 언제 나오나 ---------- */
const _updateBQ=update;update=function(dt){_updateBQ(dt);try{bqTick(dt)}catch(e){console.error(e)}};
function bqTick(dt){if(!W||W.over)return;
  /* 벌칙 지속 효과 */
  for(const u of W.units){if(u.dead||u.team!==0)continue;
    if(u.qPetT>0){u.qPetT-=dt;u.hp-=u.maxhp*.025*(u.qHalf||1)*dt;if(u.qPetT<=0){u.filt=u.qFilt0;u.qFilt0=undefined}}
    if(u.qPsnT>0){u.qPsnT-=dt;u.hp-=u.maxhp*.04*(u.qHalf||1)*dt;if(Math.random()<dt*3)W.fx.push({k:'heal',x:u.x+(Math.random()-.5)*20,y:u.y-20,t:.1,c:'#7ad04a'})}
    if(u.qSealT>0)u.qSealT-=dt;
    if((u.qPetT>0||u.qPsnT>0)&&u.hp<=0){if(u.gen)u.hp=1;else kill(u,W.boss)}else if(u.gen&&u.hp<1&&(u.qPetT>0||u.qPsnT>0))u.hp=1}
  if(W.qteOn)return;
  /* 중간 대장(적 대장): 체력 60% 아래에서 한 번 — 효과는 막 보스의 절반 */
  if(W.time>=(W.qMidCd||0))for(const u of W.units){if(u.dead||u.team!==1||!u.boss||u.qDone||u.hp>u.maxhp*.6)continue;if(BQ[W.bid]&&u===W.boss)continue;
    u.qDone=1;W.qMidCd=W.time+20;const MS=bqMidSkill(u);bqStart(u,Math.random()<.5?MS:Object.assign({},MS,{g:qPick(BQ_POOL)}),bqMidLv(),true);return}
  const C=BQ[W.bid];if(!C)return;const B=W.boss;if(!B||B.dead||!B.boss)return;
  const q=W.qte||(W.qte={n:0,wait:0});const p=(B.bp&&B.bp.p)||1;
  let want=0;if(q.n===0&&B.hp<=B.maxhp*.88)want=1;else if(q.n===1&&p>=2)want=2;else if(q.n===2&&p>=3)want=3;
  if(!want){q.wait=0;return}
  q.wait+=dt;if(q.wait<(want===1?.2:1.6))return;   // 단계 알림이 먼저 보이게
  q.n=want;q.wait=0;q.used=q.used||[C.g];let C2=C;
  if(want>1){const g=qPick(BQ_POOL.filter(x=>!q.used.includes(x)));q.used.push(g);C2=Object.assign({},C,{g,jang:undefined})}
  bqStart(B,C2,want)}
const BQ_POOL=['stroke','rhythm','simon','swipe','target','pairs','math','mul','blackjack','coins','br31'];
/* 미니게임 중에는 아군 기술 봉인·석화 처리 */
for(const fn of ['useSkill','useSkill2','useUlt']){if(typeof window[fn]!=='function')continue;const o=window[fn];
  window[fn]=function(u,...a){if(u&&u.team===0&&(u.qSealT>0||u.qPetT>0))return false;return o.call(this,u,...a)}}

/* ---------- 시작 · 결과 ---------- */
function bqStart(B,C,lv,mid){if(mid)C=Object.assign({},C,{mid:1});W.qteOn=true;const G=BQ_GAME[C.g],P=BQ_PEN[C.pen];
  pushText(B.x,B.y-130,`⚠ ${C.sk}`,'#ff6a4a',1);W.shake=.5;sfx('ult');
  /* 시험(자동 전투) 중에는 바로 결과 */
  if(window.__QTE_AUTO){bqEnd(B,C,window.__QTE_AUTO==='win');return}
  paused=true;const ov=bqOverlay();
  const bn=(B.bossName||B.name||'보스');
  ov.innerHTML=`<div class="bq-in"><div class="bq-warn">⚠ ${C.mid?'적 대장 ':''}${esc(bn)}의 ${C.mid?'대장 기술':'필살기'}</div><div class="bq-sk">「${esc(C.sk)}」</div>
    <div class="bq-g">${G.ic} ${G.n} <span>${C.mid?'대장 · 벌칙 절반':lv+'/3'}</span></div><div class="bq-d">${G.d}</div>
    <div class="bq-pen" style="color:${P.c}">실패하면 <b>${P.n}</b> — ${bqPenTxt(C)}</div><div class="bq-cnt">준비</div></div>`;
  ov.classList.add('on');let c=3;const cnt=ov.querySelector('.bq-cnt');
  const tick=()=>{if(c>0){cnt.textContent=c;sfx('click');c--;setTimeout(tick,520)}else{BQ_RUN[C.g](ov,lv,ok=>bqResult(ov,B,C,ok),C)}};setTimeout(tick,700)}
function bqResult(ov,B,C,ok){sfx(ok?'lvup':'hit');
  const r2=Q2R[ok?14:15];ov.innerHTML=`<div class="bq-in"><i class="bq-stamp" style="width:${r2[2]*.7}px;height:${r2[3]*.7}px;background-position:-${r2[0]*.7}px -${r2[1]*.7}px"></i><div class="bq-res ${ok?'ok':'no'}">${ok?'회피 성공!':'실패…'}</div><div class="bq-d">${ok?`「${esc(C.sk)}」을(를) 피했어요`:`${BQ_PEN[C.pen].n} — ${bqPenTxt(C)}`}</div></div>`;
  setTimeout(()=>{ov.classList.remove('on');ov.innerHTML='';paused=false;bqEnd(B,C,ok)},900)}
function bqEnd(B,C,ok){W.qteOn=false;window.__bqLast=ok;if(!W||W.over)return;const allies=W.units.filter(u=>!u.dead&&u.team===0);const half=(qEasy()?.5:1)*(C.mid?.5:1),tm=(qEasy()?.6:1)*(C.mid?.5:1);
  if(ok){pushText(B.x,B.y-120,'회피!','#8affc0',1);for(const u of allies)if(u.gen)W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#8affc0',r:60});return}
  const P=C.pen;W.shake=1;W.fx.push({k:'ring',x:B.x,y:B.y-10,t:0,c:BQ_PEN[P].c,r:420});pushText(B.x,B.y-120,`${BQ_PEN[P].n}!`,BQ_PEN[P].c,1);
  if(P==='crush'){sfx('hit');for(const u of allies){const d=u.maxhp*.8*half;u.hp-=d;W.texts.length<60&&pushText(u.x,u.y-30,Math.round(d),'#ff5040');if(u.hp<=0){if(u.gen)u.hp=1;else kill(u,B)}else u.hurtT=.3}}
  else if(P==='petrify'){const t=10*tm;for(const u of allies){u.qPetT=t;u.qHalf=half;if(u.qFilt0===undefined)u.qFilt0=u.filt;u.filt='grayscale(1) brightness(.85) contrast(1.1)';
    addBuff(u,'spd',-100,t,'petrify');addBuff(u,'aspd',-100,t,'petrify');addBuff(u,'vuln',30*half,t,'petrifyv')}}
  else if(P==='poison'){const t=12*tm;for(const u of allies){u.qPsnT=t;u.qHalf=half;addBuff(u,'spd',-15,t,'psn')}}
  else if(P==='seal'){const t=12*tm;for(const u of allies){u.qSealT=t;addBuff(u,'atkPct',-50*half,t,'qseal')}}}
if(typeof DB_GLYPH!=='undefined')Object.assign(DB_GLYPH,{petrify:'🗿',petrifyv:'🗿',qseal:'🔒',psn:'🧪'});
const _isBadBQ=typeof isBad==='function'?isBad:null;

function bqOverlay(){let o=document.getElementById('bqte');if(!o){o=document.createElement('div');o.id='bqte';document.body.appendChild(o)}return o}
(function(){const st=document.createElement('style');st.textContent='html,body{overscroll-behavior:none}';document.head.appendChild(st);
  const stop=e=>{const o=document.getElementById('bqte');if(o&&o.classList.contains('on')&&e.cancelable)e.preventDefault()};
  document.addEventListener('touchmove',stop,{passive:false});document.addEventListener('touchstart',e=>{const o=document.getElementById('bqte');if(o&&o.classList.contains('on')&&e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false})})();
function bqPanel(ov,title,lv,secs){const sz=Math.round(Math.min(innerWidth*.92,innerHeight*.74,560));
  ov.innerHTML=`<div class="bq-play"><div class="bq-top"><b>${title}</b><span class="bq-lv">${lv}/3</span></div><div class="bq-bar"><i></i></div>
    <canvas class="bq-cv" width="${sz*2}" height="${sz*2}" style="width:${sz}px;height:${sz}px"></canvas><div class="bq-msg"></div></div>`;
  const cv=ov.querySelector('canvas'),g=cv.getContext('2d');g.scale(2,2);const bar=ov.querySelector('.bq-bar i');
  const T=window.__bq={sz,cv,g,bar,msg:ov.querySelector('.bq-msg'),t0:performance.now(),dur:secs*1000*(qEasy()?1.5:1),done:false};
  T.left=()=>Math.max(0,1-(performance.now()-T.t0)/T.dur);
  T.pos=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*sz,y:(e.clientY-r.top)/r.height*sz}};
  return T}
function bqLoop(T,draw,finish){const f=()=>{if(T.done)return;const l=T.left();T.bar.style.width=(l*100)+'%';T.bar.style.background=l<.3?'#ff5a4a':'#ffd24a';draw();if(T.done)return;
  if(l<=0){T.done=true;finish(false);return}requestAnimationFrame(f)};requestAnimationFrame(f)}

/* ---------- 미니게임 ---------- */
/* ---------- 그림 ---------- */
const QI={};(function(){const L={qbg_stroke:'jpg',qbg_rhythm:'jpg',qbg_simon:'jpg',qbg_swipe:'jpg',qbg_target:'jpg',qbg_math:'jpg',qbg_count:'jpg',qbg_cards:'jpg',ui_qte:'png',ui_bujeok:'png',ui_qframe:'png',ui_qte2:'png',ui_qfaces:'jpg'};
  for(const k in L){const src=`assets/${k}.${L[k]}?v=1`;ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{QI[k]=im};im.src=src}})();
/* ui_qte 칸: 0 덩(빨강) 1 따(노랑) 2 쿵(파랑) 3 맞힘 원 · 4 옥구슬 5 빛나는 구슬 6 약점 7 붓 화살표 · 8 금가루 9 붉은 불꽃 10 베기 11 삼족오 · 12 북채 13 장구 14 매듭 15 거울 */
function qSpr(g,i,x,y,s,rot,a){const im=QI.ui_qte;if(!im)return false;g.save();g.globalAlpha=a==null?1:a;g.translate(x,y);if(rot)g.rotate(rot);g.drawImage(im,(i%4)*128,Math.floor(i/4)*128,128,128,-s/2,-s/2,s,s);g.restore();return true}
const QTINT={};function qTint(i,col){const k=i+col;if(QTINT[k])return QTINT[k];if(!QI.ui_qte)return null;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
  x.drawImage(QI.ui_qte,(i%4)*128,Math.floor(i/4)*128,128,128,0,0,128,128);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,128,128);return QTINT[k]=c}
function qTintDraw(g,i,col,x,y,s,rot,a){const c=qTint(i,col);if(!c)return;g.save();g.globalAlpha=a==null?1:a;g.translate(x,y);if(rot)g.rotate(rot);g.drawImage(c,-s/2,-s/2,s,s);g.restore()}
function qBg(g,sz,k,dim){const im=QI[k];if(im)g.drawImage(im,0,0,sz,sz);else{g.fillStyle='#1a1420';g.fillRect(0,0,sz,sz)}if(dim){g.fillStyle=`rgba(0,0,0,${dim})`;g.fillRect(0,0,sz,sz)}}
function qText(g,t,x,y,px,col){g.font=`bold ${px}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=Math.max(3,px*.22);const dk=/^#[0-5]/.test(col||'');g.strokeStyle=dk?'rgba(255,244,220,.9)':'rgba(0,0,0,.85)';g.strokeText(t,x,y);g.fillStyle=col||'#fff';g.fillText(t,x,y)}
/* 장단: s = 한 장단 소박 수, grp = 박 나눔, pat = [소박, 장구면(0 빨강 양손·1 노랑 채·2 파랑 손바닥)], beat = 단계별 소박 길이(초) */
const JANG={
 semachi:{n:'세마치',s:9,grp:[3,3,3],pat:[[0,0],[3,0],[5,1],[6,2],[7,1]],beat:[.21,.19,.17]},
 gutgeori:{n:'굿거리',s:12,grp:[3,3,3,3],pat:[[0,0],[2,1],[3,2],[6,0],[8,1],[9,2]],beat:[.2,.18,.165]},
 jajin:{n:'자진모리',s:12,grp:[3,3,3,3],pat:[[0,0],[2,1],[3,2],[5,1],[6,2],[9,0],[11,1]],beat:[.165,.155,.145]},
 eotmori:{n:'엇모리',s:10,grp:[3,2,3,2],pat:[[0,0],[3,2],[5,0],[8,2],[9,1]],beat:[.19,.175,.16]},
 hwimori:{n:'휘모리',s:8,grp:[2,2,2,2],pat:[[0,0],[2,1],[4,2],[5,1],[6,2]],beat:[.17,.155,.14]}};
const JANG_LV=[['semachi','gutgeori'],['semachi','gutgeori','jajin','eotmori'],['jajin','eotmori','hwimori','gutgeori']];
/* 획순 모양 (0~1 좌표, 그리는 순서) */
const STROKE_SHAPES={
 star:n=>n!==5?null:[0,2,4,1,3].map(i=>[.5+.38*Math.cos(-Math.PI/2+i*2*Math.PI/5),.53+.38*Math.sin(-Math.PI/2+i*2*Math.PI/5)]),
 ring:n=>{const a0=Math.random()*7;return Array.from({length:n},(_,i)=>[.5+.36*Math.cos(a0+i*2*Math.PI/n),.5+.36*Math.sin(a0+i*2*Math.PI/n)])},
 zig:n=>Array.from({length:n},(_,i)=>[.14+.72*i/(n-1),i%2?.74:.26]),
 bolt:n=>Array.from({length:n},(_,i)=>[i%2?.66:.34,.12+.76*i/(n-1)]),
 snake:n=>{const c=Math.ceil(n/2);return Array.from({length:n},(_,i)=>{const r=Math.floor(i/c),k=i%c;return[.18+.64*(r?c-1-k:k)/Math.max(1,c-1),r?.72:.3]})},
 cross:n=>n<4?null:[[.5,.14],[.5,.86],[.14,.5],[.86,.5],[.25,.25],[.75,.75]].slice(0,n)};
const BQ_RUN={
 /* 1) 획순 긋기 — 부적 종이 위 옥구슬 잇기 */
 stroke(ov,lv,cb){const T=bqPanel(ov,'✍ 획순 긋기 — 순서대로 이어 그어요',lv,6.5-lv*.5),{g,sz}=T;const N=3+lv,R=sz*.075;
  let pts=null;const shp=Object.keys(STROKE_SHAPES).sort(()=>Math.random()-.5);
  for(const k of shp){if(Math.random()<.25)continue;const L=STROKE_SHAPES[k](N);if(L){const fx=Math.random()<.5,fy=Math.random()<.5;pts=L.map(([x,y])=>({x:sz*(fx?1-x:x)+(Math.random()-.5)*sz*.03,y:sz*(fy?1-y:y)+(Math.random()-.5)*sz*.03}));T.shape=k;break}}
  if(!pts){pts=[];let tries=0;while(pts.length<N&&tries++<500){const p={x:sz*(.16+Math.random()*.68),y:sz*(.16+Math.random()*.68)};if(pts.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>sz*.24))pts.push(p)}T.shape='free'}
  const memo=lv>=3&&Math.random()<.5;T.memo=memo;
  T.pts=pts;let k=0,cur=null,trail=[],pops=[];const fin=ok=>{if(T.done)return;T.done=true;cb(ok)};
  const hitNext=p=>{if(k<pts.length&&Math.hypot(p.x-pts[k].x,p.y-pts[k].y)<R*1.25){pops.push({x:pts[k].x,y:pts[k].y,t:performance.now()});k++;sfx('click');if(k>=pts.length)setTimeout(()=>fin(true),200)}};
  T.cv.onpointerdown=e=>{e.preventDefault();const p=T.pos(e);cur=p;trail.push([p]);hitNext(p);try{T.cv.setPointerCapture(e.pointerId)}catch(_){}};
  T.cv.onpointermove=e=>{if(!cur)return;const p=T.pos(e);cur=p;trail[trail.length-1].push(p);hitNext(p)};
  T.cv.onpointerup=T.cv.onpointercancel=()=>{cur=null};
  bqLoop(T,()=>{const now=performance.now();g.clearRect(0,0,sz,sz);qBg(g,sz,'qbg_stroke');
    g.lineCap='round';g.lineJoin='round';
    /* 이은 획: 붉은 주사(朱砂) 붓선 */
    g.strokeStyle='rgba(150,20,10,.85)';g.lineWidth=R*.5;g.beginPath();for(let i=0;i<k;i++){const p=pts[i];i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)}g.stroke();
    g.strokeStyle='rgba(60,30,10,.35)';g.lineWidth=3;for(const tr of trail){g.beginPath();tr.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke()}
    if(k<pts.length&&k>0){g.setLineDash([6,10]);g.strokeStyle='rgba(120,40,10,.45)';g.lineWidth=3;g.beginPath();g.moveTo(pts[k-1].x,pts[k-1].y);g.lineTo(pts[k].x,pts[k].y);g.stroke();g.setLineDash([])}
    pts.forEach((p,i)=>{const done=i<k,nx=i===k;const s=R*2.3*(nx?1+.1*Math.sin(now/120):1);
      if(nx){g.beginPath();g.arc(p.x,p.y,R*1.35,0,7);g.fillStyle='rgba(255,220,120,.35)';g.fill()}
      if(!qSpr(g,done?5:4,p.x,p.y,s)){g.beginPath();g.arc(p.x,p.y,R,0,7);g.fillStyle=done?'#ffd24a':'#3a9a6a';g.fill()}
      const hideN=memo&&(now-T.t0)>1700&&!done;if(!hideN)qText(g,i+1,p.x+R*.95,p.y-R*.95,R*.75,done?'#ffe9a0':'#fff')});
    if(memo)qText(g,(now-T.t0)>1700?'숫자가 사라졌어요 — 기억해서 그어요!':'순서를 기억하세요…',sz/2,sz*.93,sz*.04,'#ffe6b0');
    pops=pops.filter(p=>now-p.t<350);for(const p of pops)qSpr(g,8,p.x,p.y,R*3.2,0,1-(now-p.t)/350)},()=>cb(false))},
 /* 2) 세마치장단 — 한 장단 9소박: ● · · ● · ○ ◎ ○ · (글자 없이 장구면 색으로) */
 rhythm(ov,lv,cb,C){const jk=(C&&C.jang)||JANG_LV[lv-1][Math.floor(Math.random()*JANG_LV[lv-1].length)],J=JANG[jk];const S9=J.s,beat=J.beat[lv-1],bars=(lv===1?2:3)+(S9<=8?1:0),lead=S9*beat;const PAT=J.pat;
  const notes=[];for(let b=0;b<bars;b++)for(const [i,c] of PAT)notes.push({t:lead+(b*S9+i)*beat,c,hit:0});const gl=[];{let a=0;for(const x of J.grp){gl.push(a);a+=x}}
  const total=lead+bars*S9*beat+.6;const T=bqPanel(ov,`🥁 ${J.n}장단 — 장구면이 금빛 원에 닿을 때 두드려요`,lv,total/(qEasy()?1.5:1)),{g,sz}=T;const win=qEasy()?.2:.14;let stray=0,good=0,pops=[];
  const now=()=>(performance.now()-T.t0)/1000;const need=Math.ceil(notes.length*.7);T.notes=notes;T.jang=jk;
  T.cv.onpointerdown=e=>{e.preventDefault();const t=now();let best=null,bd=9;for(const n of notes){if(n.hit)continue;const d=Math.abs(n.t-t);if(d<bd){bd=d;best=n}}
    if(best&&bd<=win){best.hit=1;good++;sfx(best.c===1?'click':'janggu');pops.push({ok:1,t:performance.now()})}else{stray++;pops.push({ok:0,t:performance.now()})}};
  let metro=-1;
  bqLoop(T,()=>{const t=now(),pn=performance.now();g.clearRect(0,0,sz,sz);qBg(g,sz,'qbg_rhythm');
    const hx=sz*.2,ly=sz*.5,spd=sz*.62,ring=sz*.2;
    const bi=Math.floor(t/beat);if(t<lead&&bi!==metro&&gl.includes(bi%S9)){metro=bi;sfx('click')}
    /* 나무 길 */
    g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,ly-ring*.62,sz,ring*1.24);g.strokeStyle='rgba(255,200,120,.25)';g.lineWidth=2;g.strokeRect(-2,ly-ring*.62,sz+4,ring*1.24);
    for(let s=0;s<bars*S9+S9;s++){const x=hx+(s*beat-t)*spd;if(x<0||x>sz)continue;const big=s%S9===0,mid=gl.includes(s%S9);
      g.fillStyle=big?'rgba(255,215,140,.75)':mid?'rgba(255,215,140,.45)':'rgba(255,215,140,.18)';const h=big?ring*1.1:mid?ring*.7:ring*.3;g.fillRect(x-1.5,ly-h/2,3,h)}
    qSpr(g,13,sz*.07,ly,ring*.9,0,.9);
    const pop=pops.length&&pn-pops[pops.length-1].t<170?pops[pops.length-1]:null;
    for(const n of notes){if(n.hit)continue;const x=hx+(n.t-t)*spd;if(x<-60||x>sz+60)continue;const s=ring*(n.c===1?.62:.84);qSpr(g,n.c,x,ly,s)||(g.beginPath(),g.arc(x,ly,s/2,0,7),g.fillStyle=['#c02030','#e0c040','#2040a0'][n.c],g.fill())}
    if(!qSpr(g,3,hx,ly,ring*(pop?1.12:1))){g.beginPath();g.arc(hx,ly,ring/2,0,7);g.lineWidth=6;g.strokeStyle='#ffd24a';g.stroke()}
    if(pop&&!pop.ok)qTintDraw(g,3,'#ff4a3a',hx,ly,ring*1.12,0,.7);
    pops=pops.filter(p=>pn-p.t<380);for(const p of pops)qSpr(g,p.ok?8:9,hx,ly-ring*.1,ring*1.6*(1+(pn-p.t)/600),0,1-(pn-p.t)/380);
    /* 장단 길잡이: 9소박 점 */
    const by=sz*.22,bw=Math.min(sz*.07,sz*.86/S9);for(let i=0;i<S9;i++){const pi=PAT.find(p=>p[0]===i);const cur=t>=lead?Math.floor((t-lead)/beat)%S9===i:false;const x=sz/2+(i-(S9-1)/2)*bw;
      if(pi)qSpr(g,pi[1],x,by,bw*(pi[1]===1?.6:.82)*(cur?1.25:1),0,cur?1:.55);else{g.beginPath();g.arc(x,by,bw*.12,0,7);g.fillStyle=cur?'#fff':'rgba(255,230,180,.45)';g.fill()}
      if(gl.includes(i+1)){g.fillStyle='rgba(255,230,180,.35)';g.fillRect(x+bw/2-1,by-bw*.4,2,bw*.8)}}
    qText(g,t<lead?`${J.n}장단 — 박을 느껴요`:`${good} / ${need}`,sz/2,sz*.78,sz*.05,t<lead?'#ffe6b0':good>=need?'#8affc0':'#ffe6b0');
    if(t>total-.5&&!T.done){T.done=true;setTimeout(()=>cb(good>=need&&stray<=notes.length),50)}},()=>cb(good>=need&&stray<=notes.length))},
 /* 3) 부적 순서 기억 */
 simon(ov,lv,cb){const T=bqPanel(ov,'🧿 부적 순서 기억 — 빛난 순서대로 눌러요',lv,7+lv),{g,sz}=T;const N=3+lv;
  const seq=[];for(let i=0;i<N;i++){let c;do c=Math.floor(Math.random()*9);while(seq.length&&c===seq[seq.length-1]);seq.push(c)}
  const step=qEasy()?.75:.58,showEnd=.6+N*step;T.seq=seq;T.showEnd=showEnd;let k=0,flash=null;
  const r=Math.random(),mode=lv===1?'basic':lv===2?(r<.5?'basic':'reverse'):(r<.34?'basic':r<.67?'reverse':'shuffle');T.mode=mode;
  let lay=[0,1,2,3,4,5,6,7,8],shuffled=false;T.lay=lay;const want=()=>mode==='reverse'?seq[N-1-k]:seq[k];const now=()=>(performance.now()-T.t0)/1000;const pad=sz*.06,cell=(sz-pad*2)/3;
  T.cv.onpointerdown=e=>{e.preventDefault();if(now()<showEnd||T.done)return;const p=T.pos(e);const cx=Math.floor((p.x-pad)/cell),cy=Math.floor((p.y-pad)/cell);if(cx<0||cy<0||cx>2||cy>2)return;const c=cy*3+cx;
    const sym=lay[c];flash={c,t:performance.now(),ok:sym===want()};if(sym===want()){k++;sfx('handbell');if(k>=N){T.done=true;setTimeout(()=>cb(true),250)}}else{T.done=true;sfx('hit');setTimeout(()=>cb(false),400)}};
  let lastShow=-1;
  bqLoop(T,()=>{const t=now(),pn=performance.now();g.clearRect(0,0,sz,sz);qBg(g,sz,'qbg_simon');
    let lit=-1;if(t<showEnd&&t>.6){const i=Math.floor((t-.6)/step);if((t-.6)%step<step*.72){lit=seq[i];if(i!==lastShow){lastShow=i;sfx('handbell')}}}
    if(t>=showEnd&&mode==='shuffle'&&!shuffled){shuffled=true;lay=lay.slice().sort(()=>Math.random()-.5);T.lay=lay;T.shufT=pn;sfx('obsidiancrack')}
    for(let c=0;c<9;c++){const x=pad+(c%3)*cell+cell/2,y=pad+Math.floor(c/3)*cell+cell/2;const f=flash&&flash.c===c&&pn-flash.t<260;const on=lit===c||f;const bad=f&&!flash.ok;
      const s=cell*.86*(on?1.08:1);
      if(on){g.save();g.shadowColor=bad?'#ff3a2a':'#ffd24a';g.shadowBlur=cell*.35;g.fillStyle=bad?'rgba(255,60,40,.5)':'rgba(255,220,100,.5)';g.fillRect(x-s/2,y-s/2,s,s);g.restore()}
      const sy=lay[c];const shk=T.shufT&&pn-T.shufT<400?Math.sin((pn-T.shufT)/30)*cell*.04:0;
      if(QI.ui_bujeok){g.save();g.globalAlpha=on?1:(t<showEnd?.55:.88);g.drawImage(QI.ui_bujeok,(sy%3)*128,Math.floor(sy/3)*128,128,128,x-s/2+shk,y-s/2,s,s);g.restore()}
      else{g.fillStyle=on?'#ffd24a':'#2a2840';g.fillRect(x-s/2,y-s/2,s,s)}
      if(bad){g.fillStyle='rgba(255,40,30,.35)';g.fillRect(x-s/2,y-s/2,s,s)}}
    T.msg.textContent=t<showEnd?(mode==='reverse'?'잘 보세요… 누를 때는 거꾸로!':mode==='shuffle'?'잘 보세요… 그림을 기억해요!':'잘 보세요…'):`${mode==='reverse'?'거꾸로 ':''}${mode==='shuffle'?'섞였어요! 같은 그림을 ':''}눌러요! ${k} / ${N}`},()=>cb(false))},
 /* 4) 방향 베기 — 먹물 붓 화살표 */
 swipe(ov,lv,cb){const T=bqPanel(ov,'⚔ 방향 베기 — 붓 화살표 방향대로 그어요',lv,5.2+lv*.3),{g,sz}=T;const N=3+lv,DIR=[[1,0],[-1,0],[0,-1],[0,1],[.7,-.7],[-.7,.7],[-.7,-.7],[.7,.7]];
  const pool=lv===1?DIR.slice(0,4):DIR;const seq=[];for(let i=0;i<N;i++){const d=pool[Math.floor(Math.random()*pool.length)];seq.push([d[0],d[1],lv>=2&&i>0&&Math.random()<.35])}let k=0,lives=qEasy()?2:1,st=null,slash=null;T.seq=seq.map(d=>[d[2]?1:0,d[0],d[1]]);
  const hasOpp=seq.some(d=>d[2]);
  T.cv.onpointerdown=e=>{e.preventDefault();st=T.pos(e);try{T.cv.setPointerCapture(e.pointerId)}catch(_){}};
  T.cv.onpointerup=e=>{if(!st||T.done)return;const p=T.pos(e);let dx=p.x-st.x,dy=p.y-st.y,L=Math.hypot(dx,dy);let s0=st;st=null;
    if(L<sz*.06){const cx=sz/2,cy=sz*.58;dx=p.x-cx;dy=p.y-cy;L=Math.hypot(dx,dy);if(L<sz*.13)return;s0={x:cx+dx*.25,y:cy+dy*.25}}else if(L<sz*.09)return;
    const D=seq[k],sg=D[2]?-1:1;const ok=sg*(dx*D[0]+dy*D[1])/L>(D[0]&&D[1]?.8:.78);slash={a:s0,b:p,t:performance.now(),ok};
    if(ok){k++;sfx('hit');if(k>=N){T.done=true;setTimeout(()=>cb(true),220)}}else{lives--;sfx('hit');if(lives<=0){T.done=true;setTimeout(()=>cb(false),320)}}};
  bqLoop(T,()=>{const pn=performance.now();g.clearRect(0,0,sz,sz);qBg(g,sz,'qbg_swipe');
    const w=sz/(N+1),ay=sz*.17,as=Math.min(w*.9,sz*.16);
    seq.forEach((D,i)=>{const a=Math.atan2(D[1],D[0]);if(i<k)qTintDraw(g,7,'#7affb0',w*(i+1),ay,as,a,.45);else if(i===k){qTintDraw(g,7,D[2]?'#ff5a4a':'#ffd24a',w*(i+1),ay,as*1.15,a)}else qTintDraw(g,7,D[2]?'#e06a5a':'#e8e2d8',w*(i+1),ay,as,a,.7)});
    if(k<N){const D=seq[k],a=Math.atan2(D[1],D[0]);const wob=1+.05*Math.sin(pn/140);qTintDraw(g,7,'#000000',sz/2+3,sz*.58+4,sz*.62*wob,a,.5);qTintDraw(g,7,D[2]?'#ff5040':'#f2ecdf',sz/2,sz*.58,sz*.62*wob,a,.95);
      if(D[2])qText(g,'반대로!',sz/2,sz*.86,sz*.06,'#ffb0a0')}
    if(slash&&pn-slash.t<320){const a=Math.atan2(slash.b.y-slash.a.y,slash.b.x-slash.a.x),L=Math.hypot(slash.b.x-slash.a.x,slash.b.y-slash.a.y),mx=(slash.a.x+slash.b.x)/2,my=(slash.a.y+slash.b.y)/2;
      const al=1-(pn-slash.t)/320;if(slash.ok)qSpr(g,10,mx,my,L*1.25,a+.6,al)||0;else qTintDraw(g,10,'#ff4a3a',mx,my,L*1.25,a+.6,al)}
    T.msg.textContent=`${k} / ${N} · 긋거나, 가운데서 그 방향 쪽을 톡${hasOpp?' · 붉은 화살표는 반대로!':''}${lives>1?' · 실수 '+(lives-1)+'번 더 괜찮아요':''}`},()=>cb(false))},
 /* 5) 약점 찌르기 */
 target(ov,lv,cb){const T=bqPanel(ov,'🎯 약점 찌르기 — 붉은 약점을 눌러요',lv,6+lv*.5),{g,sz}=T;const N=5+lv*2,life=(qEasy()?1.5:1.15)-lv*.08;let k=0,miss=0,tg=null,pops=[];
  let decoy=null;const mov=lv>=3;
  const spawn=()=>{tg=T.tg={x:sz*(.14+Math.random()*.72),y:sz*(.16+Math.random()*.68),t:performance.now(),r:sz*(.085-lv*.008),vx:mov?(Math.random()-.5)*sz*.5:0,vy:mov?(Math.random()-.5)*sz*.5:0};
    decoy=T.decoy=lv>=2&&Math.random()<.55?(()=>{let d;do d={x:sz*(.14+Math.random()*.72),y:sz*(.16+Math.random()*.68)};while(Math.hypot(d.x-tg.x,d.y-tg.y)<sz*.25);d.r=tg.r;return d})():null};spawn();
  T.cv.onpointerdown=e=>{e.preventDefault();if(T.done)return;const p=T.pos(e);if(decoy&&Math.hypot(p.x-decoy.x,p.y-decoy.y)<decoy.r*1.2){k=Math.max(0,k-1);sfx('hit');pops.push({x:p.x,y:p.y,t:performance.now(),ok:0});decoy=T.decoy=null;return}if(tg&&Math.hypot(p.x-tg.x,p.y-tg.y)<tg.r*1.3){k++;sfx('hit');pops.push({x:tg.x,y:tg.y,t:performance.now(),ok:1});if(k>=N){T.done=true;setTimeout(()=>cb(true),180);return}spawn()}else{miss++;pops.push({x:p.x,y:p.y,t:performance.now(),ok:0})}};
  bqLoop(T,()=>{const pn=performance.now();g.clearRect(0,0,sz,sz);qBg(g,sz,'qbg_target');
    if(tg&&(pn-tg.t)/1000>life)spawn();
    if(tg&&mov){const dt=1/60;tg.x+=tg.vx*dt;tg.y+=tg.vy*dt;if(tg.x<sz*.1||tg.x>sz*.9)tg.vx*=-1;if(tg.y<sz*.12||tg.y>sz*.88)tg.vy*=-1}
    if(decoy){g.save();g.globalAlpha=.95;qSpr(g,15,decoy.x,decoy.y,decoy.r*2.3);g.restore();qText(g,'✕',decoy.x+decoy.r,decoy.y-decoy.r,decoy.r*.6,'#9ad0ff')}
    if(tg){const a=1-(pn-tg.t)/1000/life,s=tg.r*2.3*(1+.06*Math.sin(pn/90));g.beginPath();g.arc(tg.x,tg.y,tg.r*(1.15+a*.9),0,7);g.strokeStyle=`rgba(255,120,60,${a*.9})`;g.lineWidth=3;g.stroke();
      g.save();g.shadowColor='#ff3020';g.shadowBlur=tg.r;qSpr(g,6,tg.x,tg.y,s)||(g.beginPath(),g.arc(tg.x,tg.y,tg.r,0,7),g.fillStyle='#d8303a',g.fill());g.restore()}
    pops=pops.filter(p=>pn-p.t<360);for(const p of pops)qSpr(g,p.ok?8:9,p.x,p.y,sz*(p.ok?.26:.14)*(1+(pn-p.t)/700),0,1-(pn-p.t)/360);
    T.msg.textContent=`${k} / ${N}${lv>=2?' · 청동 거울은 누르지 마세요!':''}`},()=>cb(false))},
};

/* ---------- 버튼 · 카드 그리기 도우미 (ui_qte2) ----------
   0 카드 뒷면 1 카드 앞면 2 엽전 3 엽전 더미 · 4 나무 단추 5 눌린 단추 6 옥 단추 7 붉은 칠 단추 · 8 해 9 달 10 범 11 용 · 12 향로 13 주판 14 붉은 인장 15 깨진 접시 */
const Q2R=[[29,3,101,154],[187,3,106,154],[324,3,152,154],[483,8,154,143],[3,165,154,150],[163,165,154,150],[323,205,154,70],[483,205,154,70],[3,323,153,154],[166,323,147,154],[323,328,154,144],[485,323,149,154],[15,483,130,154],[163,502,154,116],[323,483,154,153],[483,493,154,134]];
function q2(g,i,x,y,w,h,a){const im=QI.ui_qte2;if(!im)return false;const r=Q2R[i];g.save();g.globalAlpha=a==null?1:a;g.drawImage(im,r[0],r[1],r[2],r[3],x,y,w,h);g.restore();return true}
function q2c(g,i,cx,cy,s,a){const r=Q2R[i],k=s/Math.max(r[2],r[3]);return q2(g,i,cx-r[2]*k/2,cy-r[3]*k/2,r[2]*k,r[3]*k,a)}
function q9(g,i,x,y,w,h,c,a){const im=QI.ui_qte2;if(!im)return false;const [sx,sy,sw,sh]=Q2R[i];const d=Math.min(h*.42,w*.42,c*1.1);g.save();g.globalAlpha=a==null?1:a;
  const X=[sx,sx+c,sx+sw-c,sx+sw],Y=[sy,sy+c,sy+sh-c,sy+sh],DX=[x,x+d,x+w-d,x+w],DY=[y,y+d,y+h-d,y+h];
  for(let a1=0;a1<3;a1++)for(let b1=0;b1<3;b1++){const sw2=X[a1+1]-X[a1],sh2=Y[b1+1]-Y[b1],dw=DX[a1+1]-DX[a1],dh=DY[b1+1]-DY[b1];if(sw2>0&&sh2>0&&dw>0&&dh>0)g.drawImage(im,X[a1],Y[b1],sw2,sh2,DX[a1],DY[b1],dw,dh)}
  g.restore();return true}
function qBtn(g,T,id,label,x,y,w,h,on,col){(T.btns=T.btns||[]).push({id,x,y,w,h,on});const pr=T.press&&T.press.id===id&&performance.now()-T.press.t<140;
  const kind=col==='#3a4a18'?6:col==='#4a2a18'?7:(pr?5:4);
  g.save();g.globalAlpha=on?1:.4;const ok=QI.ui_qte2?q9(g,kind===6||kind===7?kind:(pr?5:4),x,y,w,h,kind>=6?32:34):false;
  if(!ok){g.fillStyle=pr?'#5a3a18':(col||'#3a2814');g.strokeStyle='#d8b060';g.lineWidth=2;g.beginPath();g.roundRect?g.roundRect(x,y,w,h,h*.22):g.rect(x,y,w,h);g.fill();g.stroke()}
  if(kind>=6&&pr){g.fillStyle='rgba(255,230,150,.25)';g.fillRect(x+4,y+4,w-8,h-8)}
  qText(g,label,x+w/2,y+h/2+1,Math.min(h*.42,w*.3),'#ffe6b0');g.restore()}
function qBtnHit(T,p){for(const b of (T.btns||[]))if(b.on&&p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h){T.press={id:b.id,t:performance.now()};return b.id}return null}
function qCard(g,x,y,w,h,face,txt,sym,red,suit){g.save();
  if(QI.ui_qte2){q2(g,face?1:0,x,y,w,h)}
  else{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,w*.1):g.rect(x,y,w,h);g.fillStyle=face?'#f3e2b8':'#5a1a14';g.fill();g.strokeStyle=face?'#8a5a20':'#d8b060';g.lineWidth=3;g.stroke();if(!face)qSpr(g,11,x+w/2,y+h/2,Math.min(w,h)*.55,0,.85)}
  if(face&&sym!=null&&sym>=100&&QI.ui_qfaces){const k=sym-100,mx=w*.1,my=h*.075,px=x+mx,py=y+my,pw=w-mx*2,ph=h-my*2;
      let sw=240,sh=320;if(pw/ph>sw/sh)sh=sw*ph/pw;else sw=sh*pw/ph;
      g.drawImage(QI.ui_qfaces,(k%5)*240+(240-sw)/2,Math.floor(k/5)*320+(320-sh)*.3,sw,sh,px,py,pw,ph);
      g.strokeStyle='#6a1a10';g.lineWidth=Math.max(1.5,w*.025);g.strokeRect(px,py,pw,ph);sym=null}
    if(face){if(sym!=null&&QI.ui_bujeok){const s=Math.min(w,h)*.78;g.drawImage(QI.ui_bujeok,(sym%3)*128,Math.floor(sym/3)*128,128,128,x+(w-s)/2,y+(h-s)/2,s,s)}
    if(suit!=null){q2c(g,8+suit,x+w/2,y+h*.62,Math.min(w,h)*.55,.35);q2c(g,8+suit,x+w*.24,y+h*.84,w*.26)}
    if(txt!=null)qText(g,txt,x+w/2,y+h*(suit!=null?.36:.5)+2,Math.min(w*.5,h*.38),red?'#a01818':'#2a1a0a')}
  g.restore()}
function qCoin(g,x,y,r,a){if(q2c(g,2,x,y,r*2.1,a))return;g.save();g.globalAlpha=a==null?1:a;g.beginPath();g.arc(x,y,r,0,7);g.fillStyle='#c8a040';g.fill();g.lineWidth=2;g.strokeStyle='#6a4a10';g.stroke();
  g.fillStyle='#2a1a08';g.fillRect(x-r*.26,y-r*.26,r*.52,r*.52);g.restore()}
const qPick=a=>a[Math.floor(Math.random()*a.length)];
Object.assign(BQ_RUN,{
 /* 6) 그림 카드 짝 맞추기 */
 pairs(ov,lv,cb){const P=[3,4,6][lv-1],cols=P<=3?3:4,rows=Math.ceil(P*2/cols);const T=bqPanel(ov,'🃏 짝 맞추기 — 그림을 외우고 같은 그림 두 장을 뒤집어요',lv,[9,12,17][lv-1]),{g,sz}=T;
  const syms=(QI.ui_qfaces?[100,101,102,103,104,105,106,107,108,109]:[0,1,2,3,4,5,6,7,8]).sort(()=>Math.random()-.5).slice(0,P);const cards=syms.concat(syms).sort(()=>Math.random()-.5).map(s=>({s,open:0,done:0}));T.cards=cards;
  const peek=(qEasy()?2.6:1.9)+lv*.4+(QI.ui_qfaces?.4:0);let sel=[],lock=0;const gap=sz*.03,cw=(sz-gap*(cols+1))/cols,ch=Math.min(cw*1.3,(sz*.86-gap*(rows+1))/rows),top=sz*.1+(sz*.86-(ch*rows+gap*(rows+1)))/2;
  const pos=i=>({x:gap+(i%cols)*(cw+gap),y:top+gap+Math.floor(i/cols)*(ch+gap)});T.cardPos=i=>{const p=pos(i);return[p.x+cw/2,p.y+ch/2]};T.peek=peek;
  T.cv.onpointerdown=e=>{e.preventDefault();if(T.done||lock||(performance.now()-T.t0)/1000<peek)return;const p=T.pos(e);
    const i=cards.findIndex((c,j)=>{const q=pos(j);return p.x>=q.x&&p.x<=q.x+cw&&p.y>=q.y&&p.y<=q.y+ch});if(i<0)return;const c=cards[i];if(c.open||c.done)return;c.open=1;sel.push(i);sfx('click');
    if(sel.length===2){const [a,b]=sel;sel=[];if(cards[a].s===cards[b].s){cards[a].done=cards[b].done=1;sfx('handbell');if(cards.every(c=>c.done)){T.done=true;setTimeout(()=>cb(true),300)}}
      else{lock=1;setTimeout(()=>{cards[a].open=cards[b].open=0;lock=0},550)}}};
  bqLoop(T,()=>{const t=(performance.now()-T.t0)/1000;g.clearRect(0,0,sz,sz);qBg(g,sz,'qbg_cards');
    cards.forEach((c,i)=>{const p=pos(i);qCard(g,p.x,p.y,cw,ch,t<peek||c.open||c.done,null,c.s);if(c.done){g.fillStyle='rgba(120,255,170,.18)';g.fillRect(p.x,p.y,cw,ch)}});
    T.msg.textContent=t<peek?`외우세요… ${Math.ceil(peek-t)}`:`짝 ${cards.filter(c=>c.done).length/2} / ${P}`},()=>cb(false))},
 /* 7) 두 자리 수 덧셈·뺄셈  8) 곱셈 — 숫자판 */
 math(ov,lv,cb){bqCalc(ov,lv,cb,'math')},
 mul(ov,lv,cb){bqCalc(ov,lv,cb,'mul')},
 /* 9) 블랙잭 */
 blackjack(ov,lv,cb){const T=bqPanel(ov,'🂡 블랙잭 — 21에 가깝게, 넘으면 져요 (비기면 회피 성공)',lv,22),{g,sz}=T;
  const deck=[];for(let s=0;s<4;s++)for(let v=1;v<=13;v++)deck.push(v);deck.sort(()=>Math.random()-.5);const draw=()=>deck.pop();
  const val=h=>{let s=0,a=0;for(const v of h){const x=Math.min(10,v);s+=x===1?11:x;if(x===1)a++}while(s>21&&a){s-=10;a--}return s};const nm=v=>v===1?'A':v===11?'J':v===12?'Q':v===13?'K':String(v);
  const me=[draw(),draw()],bo=[draw(),draw()];let phase='me',res=null;T.bj={me,bo,val};
  const finish=()=>{phase='boss';const step=()=>{if(val(bo)<17&&val(me)<=21){bo.push(draw());sfx('click');setTimeout(step,450)}else{phase='end';const a=val(me),b=val(bo);res=a>21?0:b>21?1:a>=b?1:0;T.bjRes=res;setTimeout(()=>{if(!T.done){T.done=true;cb(!!res)}},1100)}};setTimeout(step,500)};
  T.onBtn=id=>{if(phase!=='me')return;if(id==='hit'){me.push(draw());sfx('click');if(val(me)>21){phase='end';res=0;T.bjRes=0;setTimeout(()=>{if(!T.done){T.done=true;cb(false)}},1000)}else if(val(me)===21)finish()}else if(id==='stand')finish()};
  T.cv.onpointerdown=e=>{e.preventDefault();const id=qBtnHit(T,T.pos(e));if(id&&T.onBtn)T.onBtn(id)};
  bqLoop(T,()=>{g.clearRect(0,0,sz,sz);qBg(g,sz,'qbg_cards');T.btns=[];const cw=sz*.14,chh=cw*1.5;
    const row=(h,y,hide,o)=>h.forEach((v,i)=>{const x=sz/2-(h.length*(cw+8)-8)/2+i*(cw+8);qCard(g,x,y,cw,chh,!(hide&&i===1),nm(v),null,v===1||v>10,(v*7+i*3+o)%4)});
    qText(g,`보스 ${phase==='me'?'?':val(bo)}`,sz/2,sz*.09,sz*.05,'#ffb0a0');row(bo,sz*.13,phase==='me',1);
    qText(g,`나 ${val(me)}`,sz/2,sz*.5,sz*.055,val(me)>21?'#ff6a5a':'#ffe6b0');row(me,sz*.54,false,2);
    if(phase==='me'){qBtn(g,T,'hit','한 장 더',sz*.1,sz*.84,sz*.36,sz*.11,true,'#3a4a18');qBtn(g,T,'stand','멈춤',sz*.54,sz*.84,sz*.36,sz*.11,true,'#4a2a18')}
    else if(phase==='end')qText(g,res?'이겼다!':'졌다…',sz/2,sz*.9,sz*.08,res?'#8affc0':'#ff6a5a');
    T.msg.textContent=phase==='me'?'한 장 더 받거나 멈춰요':phase==='boss'?'보스가 카드를 받아요…':''},()=>cb(false))},
 /* 10) 동전 가져가기 — 마지막 동전을 가져가면 짐 */
 coins(ov,lv,cb){const K=lv>=3?4:3;let N;do N=13+Math.floor(Math.random()*9);while(N%(K+1)===1);
  const T=bqPanel(ov,`🪙 동전 가져가기 — 한 번에 1~${K}개, 마지막 동전을 가져가면 져요`,lv,[30,34,38][lv-1]),{g,sz}=T;const smart=[.45,.75,1][lv-1];
  let left=N,turn='me',log=[],end=null;T.coins={get left(){return left},K,get turn(){return turn}};
  const bossMove=()=>{let m;const want=(left-1)%(K+1);m=(Math.random()<smart&&want>=1)?want:1+Math.floor(Math.random()*Math.min(K,left));m=Math.min(m,left);left-=m;log.push(`보스 ${m}`);sfx('coinpour');
    if(left===0){end=1;T.done=true;setTimeout(()=>cb(true),900)}else turn='me'};
  T.onBtn=id=>{if(turn!=='me'||end!==null)return;const m=+id;if(m>left)return;left-=m;log.push(`나 ${m}`);sfx('coinpour');if(left===0){end=0;T.done=true;setTimeout(()=>cb(false),900);return}turn='boss';setTimeout(bossMove,750)};
  T.cv.onpointerdown=e=>{e.preventDefault();const id=qBtnHit(T,T.pos(e));if(id&&T.onBtn)T.onBtn(id)};
  bqLoop(T,()=>{g.clearRect(0,0,sz,sz);qBg(g,sz,'qbg_count');T.btns=[];const per=6,r=sz*.026;
    for(let i=0;i<left;i++){const cx=sz*.475+((i%per)-(per-1)/2)*r*2.35,cy=sz*.405+Math.floor(i/per)*r*2.35;qCoin(g,cx,cy,r)}
    qText(g,`남은 동전 ${left}`,sz/2,sz*.1,sz*.06,'#ffe6b0');qText(g,log.slice(-4).join('  ·  '),sz/2,sz*.17,sz*.035,'#f0d8a8');
    const bw=(sz*.8-(K-1)*sz*.03)/K;for(let m=1;m<=K;m++)qBtn(g,T,String(m),`${m}개`,sz*.1+(m-1)*(bw+sz*.03),sz*.78,bw,sz*.12,turn==='me'&&m<=left&&end===null);
    T.msg.textContent=end!==null?(end?'보스가 마지막 동전을 가져갔어요!':'마지막 동전을 가져갔어요…'):turn==='me'?'내 차례 — 몇 개 가져갈까요?':'보스 차례…'},()=>cb(false))},
 /* 11) 베스킨라빈스 — 마지막 수를 부르면 짐 */
 br31(ov,lv,cb){let M,L;do{M=3+Math.floor(Math.random()*3);L=25+Math.floor(Math.random()*26)}while((L-1)%(M+1)===0);
  const T=bqPanel(ov,`🔢 ${L} 부르면 지기 — 한 번에 1~${M}개씩 이어서 불러요`,lv,[34,38,42][lv-1]),{g,sz}=T;const smart=[.45,.75,1][lv-1];
  let cur=0,turn='me',said=[],end=null;T.br={M,L,get cur(){return cur},get turn(){return turn}};
  const say=(who,m)=>{const a=[];for(let i=0;i<m&&cur<L;i++){cur++;a.push(cur)}said.push([who,a]);sfx(who==='me'?'click':'handbell');return cur>=L};
  const bossMove=()=>{const want=(L-1-cur)%(M+1);const m=(Math.random()<smart&&want>=1)?want:1+Math.floor(Math.random()*M);if(say('boss',Math.min(m,L-cur))){end=1;T.done=true;setTimeout(()=>cb(true),900)}else turn='me'};
  T.onBtn=id=>{if(turn!=='me'||end!==null)return;if(say('me',+id)){end=0;T.done=true;setTimeout(()=>cb(false),900);return}turn='boss';setTimeout(bossMove,800)};
  T.cv.onpointerdown=e=>{e.preventDefault();const id=qBtnHit(T,T.pos(e));if(id&&T.onBtn)T.onBtn(id)};
  bqLoop(T,()=>{g.clearRect(0,0,sz,sz);qBg(g,sz,'qbg_math');T.btns=[];
    qText(g,`${L}을(를) 부르는 쪽이 져요`,sz/2,sz*.34,sz*.04,'#7a1a10');qText(g,String(cur),sz/2,sz*.46,sz*.13,cur>=L?'#b01818':'#2a1a0a');
    said.slice(-3).forEach(([w,a],i)=>qText(g,`${w==='me'?'나':'보스'}: ${a.join(', ')}`,sz/2,sz*.58+i*sz*.05,sz*.034,w==='me'?'#1a3a6a':'#7a1a10'));
    const bw=(sz*.84-(M-1)*sz*.025)/M;for(let m=1;m<=M;m++){const nums=[];for(let i=1;i<=m;i++)if(cur+i<=L)nums.push(cur+i);
      qBtn(g,T,String(m),nums.length?(nums.length>2?`${nums[0]}~${nums[nums.length-1]}`:nums.join(',')):'-',sz*.08+(m-1)*(bw+sz*.025),sz*.86,bw,sz*.11,turn==='me'&&end===null&&cur+m<=L)}
    T.msg.textContent=end!==null?(end?`보스가 ${L}을 불렀어요!`:`${L}을 불렀어요…`):turn==='me'?`내 차례 — 1~${M}개를 이어서 불러요`:'보스 차례…'},()=>cb(false))},
});
function bqCalc(ov,lv,cb,kind){const r=(a,b)=>a+Math.floor(Math.random()*(b-a+1));const probs=[];
  if(kind==='math'){const n=lv===1?1:2;for(let i=0;i<n;i++){let a=r(lv===3?30:12,99),b=r(11,lv===3?99:69);if(Math.random()<.5){if(b>a)[a,b]=[b,a];probs.push([`${a} − ${b}`,a-b])}else{if(lv<3&&a+b>=150)b=r(11,40);probs.push([`${a} + ${b}`,a+b])}}}
  else{let a,b;if(lv===1){a=r(3,9);b=r(12,49)}else if(lv===2){a=r(11,19);b=r(11,19)}else{a=r(12,49);b=r(12,29)}probs.push([`${a} × ${b}`,a*b])}
  const secs=kind==='math'?[11,17,20][lv-1]:[14,20,30][lv-1];const T=bqPanel(ov,kind==='math'?'➕ 셈하기 — 답을 숫자판으로 넣어요':'✖ 곱셈 — 답을 숫자판으로 넣어요',lv,secs),{g,sz}=T;
  let k=0,inp='',wrong=0,flash=null;T.probs=probs;
  T.onBtn=id=>{if(T.done)return;if(id==='del')inp=inp.slice(0,-1);else if(id==='ok'){if(!inp)return;if(+inp===probs[k][1]){k++;inp='';sfx('handbell');flash={ok:1,t:performance.now()};if(k>=probs.length){T.done=true;setTimeout(()=>cb(true),300)}}
      else{wrong++;inp='';sfx('hit');flash={ok:0,t:performance.now()};if(wrong>=(qEasy()?3:2)){T.done=true;setTimeout(()=>cb(false),400)}}}else if(inp.length<5){inp+=id;sfx('click')}};
  T.cv.onpointerdown=e=>{e.preventDefault();const id=qBtnHit(T,T.pos(e));if(id)T.onBtn(id)};
  bqLoop(T,()=>{g.clearRect(0,0,sz,sz);qBg(g,sz,'qbg_math');T.btns=[];const fl=flash&&performance.now()-flash.t<300;
    q2c(g,12,sz*.86,sz*.86,sz*.1);
    qText(g,k<probs.length?`${probs[k][0]} = ?`:'',sz/2,sz*.3,sz*.075,'#2a1a0a');
    g.fillStyle=fl?(flash.ok?'rgba(120,220,150,.55)':'rgba(230,80,60,.5)'):'rgba(255,252,240,.65)';g.fillRect(sz*.3,sz*.355,sz*.4,sz*.085);g.strokeStyle='#8a5a20';g.lineWidth=2;g.strokeRect(sz*.3,sz*.355,sz*.4,sz*.085);
    qText(g,inp||' ',sz/2,sz*.4,sz*.06,'#2a1a0a');
    const keys=['1','2','3','4','5','6','7','8','9','del','0','ok'],kw=sz*.145,kh=sz*.075,gp=sz*.012,x0=sz/2-kw*1.5-gp;
    keys.forEach((c,i)=>qBtn(g,T,c,c==='del'?'←':c==='ok'?'확인':c,x0+(i%3)*(kw+gp),sz*.46+Math.floor(i/3)*(kh+gp),kw,kh,true,c==='ok'?'#3a4a18':c==='del'?'#4a2a18':null));
    T.msg.textContent=`${probs.length>1?`문제 ${Math.min(k+1,probs.length)} / ${probs.length} · `:''}${wrong?`틀림 ${wrong}번 (${qEasy()?3:2}번 틀리면 실패)`:''}`},()=>cb(false))}

/* ---------- 설정: 보스 미니게임 난도 ---------- */
if(typeof openSettings==='function'){const _osBQ=openSettings;openSettings=function(){_osBQ();try{const box=$('modalBox');const last=[...box.children].filter(e=>e.classList.contains('btnrow')).pop();if(!last||box.querySelector('#stQte'))return;
  const d=document.createElement('div');d.className='card setc';d.innerHTML=`<div class="ct">보스 미니게임 <span class="dim small">보스가 필살기를 쓸 때 나오는 회피 놀이</span></div>
    <div class="btnrow" style="justify-content:flex-start" id="stQte"><button data-q="0" class="${!qEasy()?'on':''}">보통</button><button data-q="1" class="${qEasy()?'on':''}">쉬움 — 시간 1.5배 · 벌칙 절반</button></div>`;
  last.parentNode.insertBefore(d,last);d.querySelectorAll('button').forEach(b=>b.onclick=()=>{S.qte=+b.dataset.q;saveGame();sfx('click');openSettings()})}catch(e){}}}

(function(){const s=document.createElement('style');s.textContent=`
#bqte{overscroll-behavior:none;position:fixed;inset:0;z-index:9000;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.62);backdrop-filter:blur(2px);touch-action:none;user-select:none;-webkit-user-select:none}
#bqte.on{display:flex}
#bqte .bq-in{max-width:min(94vw,600px);min-width:min(88vw,420px);text-align:center;padding:6px 14px;border-style:solid;border-width:30px 38px;border-image:url(assets/ui_qframe.png?v=1) 62 78 fill / 30px 38px stretch;background:none;filter:drop-shadow(0 0 26px rgba(255,120,40,.35));color:#f5e6c8}
#bqte .bq-in::before{content:'';display:block;width:42px;height:42px;margin:-4px auto 2px;background:url(assets/ui_qte.png?v=1) -126px -84px/168px 168px no-repeat}
#bqte .bq-warn{color:#ff7a5a;font-weight:700;letter-spacing:.05em}
#bqte .bq-sk{font-size:clamp(22px,5vw,34px);font-weight:900;color:#ffd24a;margin:4px 0 10px;text-shadow:0 2px 0 #000}
#bqte .bq-g{font-size:18px;font-weight:700}#bqte .bq-g span{font-size:12px;opacity:.7;margin-left:6px}
#bqte .bq-d{margin:6px 0;opacity:.9}#bqte .bq-pen{font-size:13px;margin-top:8px}
#bqte .bq-cnt{font-size:42px;font-weight:900;margin-top:8px;color:#fff}
#bqte .bq-res{font-size:34px;font-weight:900}#bqte .bq-res.ok{color:#8affc0}#bqte .bq-res.no{color:#ff5a4a}
#bqte .bq-play{display:flex;flex-direction:column;align-items:center;gap:6px}
#bqte .bq-top{color:#ffe6b0;font-size:15px;text-shadow:0 2px 0 #000;display:flex;gap:10px;align-items:center}#bqte .bq-lv{font-size:12px;opacity:.7}
#bqte .bq-bar{width:min(92vw,560px);height:10px;border-radius:5px;border:1px solid #8a6a30;background:rgba(0,0,0,.5);overflow:hidden}#bqte .bq-bar i{display:block;height:100%;width:100%;background:#ffd24a}
#bqte .bq-cv{position:static!important;inset:auto!important;display:block;border-radius:10px;border:4px solid #6a4a22;outline:2px solid #d8b060;outline-offset:-1px;box-shadow:0 0 0 2px #1a1008,0 10px 40px rgba(0,0,0,.6),0 0 30px rgba(255,170,60,.25);touch-action:none}
#bqte .bq-msg{color:#ffe6b0;font-weight:700;min-height:1.2em;text-shadow:0 2px 0 #000}
#bqte .bq-stamp{display:block;margin:0 auto 4px;background-image:url(assets/ui_qte2.png?v=1);background-size:448px 448px;animation:bqStamp .35s ease-out}
@keyframes bqStamp{0%{transform:scale(2.2) rotate(-12deg);opacity:0}100%{transform:scale(1) rotate(0);opacity:1}}
#stQte button.on{border-color:#ffd24a;background:rgba(255,210,74,.18)}`;document.head.appendChild(s)})();
