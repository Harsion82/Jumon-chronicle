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
 a3_10:{sk:'산군의 포효',g:'rhythm',pen:'seal'},
 a4_10:{sk:'홀림 여우불',g:'simon',pen:'poison'},
 c1_10:{sk:'흑철 창진 돌격',g:'swipe',pen:'crush'},
 a5_10:{sk:'먹물 해일',g:'target',pen:'poison'},
 a6_10:{sk:'연막 칼바람',g:'simon',pen:'crush'},
 a7_10:{sk:'쇠뿔 돌진',g:'rhythm',pen:'crush'},
 a8_10:{sk:'그림자 결박',g:'stroke',pen:'petrify'},
 a9_10:{sk:'철갑 기병 돌격',g:'swipe',pen:'crush'},
 b1_10:{sk:'검은 바람 창술',g:'target',pen:'seal'},
 b2_10:{sk:'사슬 결박',g:'target',pen:'petrify'},
 b3_10:{sk:'소뿔 나팔',g:'rhythm',pen:'seal'},
 b4_10:{sk:'가면 검무',g:'simon',pen:'crush'},
 b5_10:{sk:'독화살 비',g:'target',pen:'poison'},
 b6_10:{sk:'흑마 포위 돌격',g:'swipe',pen:'crush'},
 b7_10:{sk:'불화살 일제 사격',g:'rhythm',pen:'poison'},
 b8_10:{sk:'흑요석 저주',g:'stroke',pen:'petrify'},
};
const BQ_GAME={
 stroke:{n:'획순 긋기',ic:'✍',d:'빛나는 점을 1 → 2 → 3… 순서대로 손가락으로 이어 그어요'},
 rhythm:{n:'세마치장단',ic:'🥁',d:'덩·따·쿵이 가운데 원에 닿을 때 장단에 맞춰 화면을 두드려요'},
 simon:{n:'부적 순서 기억',ic:'🧿',d:'부적이 빛나는 순서를 잘 보고, 똑같이 눌러요'},
 swipe:{n:'방향 베기',ic:'⚔',d:'화살표 방향대로 화면을 빠르게 그어요'},
 target:{n:'약점 찌르기',ic:'🎯',d:'나타나는 붉은 약점을 사라지기 전에 눌러요'},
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
    u.qDone=1;W.qMidCd=W.time+20;bqStart(u,bqMidSkill(u),bqMidLv(),true);return}
  const C=BQ[W.bid];if(!C)return;const B=W.boss;if(!B||B.dead||!B.boss)return;
  const q=W.qte||(W.qte={n:0,wait:0});const p=(B.bp&&B.bp.p)||1;
  let want=0;if(q.n===0&&B.hp<=B.maxhp*.88)want=1;else if(q.n===1&&p>=2)want=2;else if(q.n===2&&p>=3)want=3;
  if(!want){q.wait=0;return}
  q.wait+=dt;if(q.wait<(want===1?.2:1.6))return;   // 단계 알림이 먼저 보이게
  q.n=want;q.wait=0;bqStart(B,C,want)}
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
  const tick=()=>{if(c>0){cnt.textContent=c;sfx('click');c--;setTimeout(tick,520)}else{BQ_RUN[C.g](ov,lv,ok=>bqResult(ov,B,C,ok))}};setTimeout(tick,700)}
function bqResult(ov,B,C,ok){sfx(ok?'lvup':'hit');
  ov.innerHTML=`<div class="bq-in"><div class="bq-res ${ok?'ok':'no'}">${ok?'✨ 회피 성공!':'💥 실패…'}</div><div class="bq-d">${ok?`「${esc(C.sk)}」을(를) 피했어요`:`${BQ_PEN[C.pen].n} — ${bqPenTxt(C)}`}</div></div>`;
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
const BQ_RUN={
 /* 1) 획순 긋기 */
 stroke(ov,lv,cb){const T=bqPanel(ov,'✍ 획순 긋기 — 순서대로 이어 그어요',lv,6.5-lv*.5),{g,sz}=T;const N=3+lv,R=sz*.075;
  const pts=[];let tries=0;while(pts.length<N&&tries++<500){const p={x:sz*(.14+Math.random()*.72),y:sz*(.14+Math.random()*.72)};if(pts.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>sz*.24))pts.push(p)}
  T.pts=pts;let k=0,cur=null,trail=[];const fin=ok=>{if(T.done)return;T.done=true;cb(ok)};
  const hitNext=p=>{if(k<pts.length&&Math.hypot(p.x-pts[k].x,p.y-pts[k].y)<R*1.25){k++;sfx('click');if(k>=pts.length)setTimeout(()=>fin(true),150)}};
  T.cv.onpointerdown=e=>{e.preventDefault();const p=T.pos(e);cur=p;trail.push([p]);hitNext(p);try{T.cv.setPointerCapture(e.pointerId)}catch(_){}};
  T.cv.onpointermove=e=>{if(!cur)return;const p=T.pos(e);cur=p;trail[trail.length-1].push(p);hitNext(p)};
  T.cv.onpointerup=T.cv.onpointercancel=()=>{cur=null};
  bqLoop(T,()=>{g.clearRect(0,0,sz,sz);g.fillStyle='rgba(20,16,30,.92)';g.fillRect(0,0,sz,sz);
    g.lineCap='round';g.lineJoin='round';g.strokeStyle='rgba(255,210,74,.9)';g.lineWidth=R*.55;g.beginPath();for(let i=0;i<k;i++){const p=pts[i];i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)}g.stroke();
    g.strokeStyle='rgba(140,200,255,.5)';g.lineWidth=4;for(const tr of trail){g.beginPath();tr.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke()}
    if(k<pts.length&&k>0){g.setLineDash([8,8]);g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=3;g.beginPath();g.moveTo(pts[k-1].x,pts[k-1].y);g.lineTo(pts[k].x,pts[k].y);g.stroke();g.setLineDash([])}
    pts.forEach((p,i)=>{const done=i<k,nx=i===k;g.beginPath();g.arc(p.x,p.y,R*(nx?1+.12*Math.sin(performance.now()/120):1),0,7);g.fillStyle=done?'#ffd24a':nx?'#ff7a4a':'#3a3450';g.fill();
      g.lineWidth=3;g.strokeStyle=done?'#fff3b0':'#fff';g.stroke();g.fillStyle=done?'#3a2400':'#fff';g.font=`bold ${R*.95}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(i+1,p.x,p.y+1)})},()=>cb(false))},
 /* 2) 세마치장단 — 한 장단 9소박: 덩 · · 덩 · 따 쿵 따 · */
 rhythm(ov,lv,cb){const beat=[.21,.19,.17][lv-1],bars=lv===1?2:3,lead=9*beat;const PAT=[[0,'덩'],[3,'덩'],[5,'따'],[6,'쿵'],[7,'따']];
  const notes=[];for(let b=0;b<bars;b++)for(const [i,l] of PAT)notes.push({t:lead+(b*9+i)*beat,l,hit:0});
  const total=lead+bars*9*beat+.6;const T=bqPanel(ov,'🥁 세마치장단 — 원에 닿을 때 두드려요',lv,total/(qEasy()?1.5:1)),{g,sz}=T;const win=qEasy()?.2:.14;let stray=0,good=0;
  const now=()=>(performance.now()-T.t0)/1000;const need=Math.ceil(notes.length*.7);T.notes=notes;
  T.cv.onpointerdown=e=>{e.preventDefault();const t=now();let best=null,bd=9;for(const n of notes){if(n.hit)continue;const d=Math.abs(n.t-t);if(d<bd){bd=d;best=n}}
    if(best&&bd<=win){best.hit=1;good++;sfx(best.l==='따'?'click':'janggu');T.flash={t:performance.now(),ok:1}}else{stray++;T.flash={t:performance.now(),ok:0}}};
  let metro=-1;
  bqLoop(T,()=>{const t=now();g.clearRect(0,0,sz,sz);g.fillStyle='rgba(30,18,14,.94)';g.fillRect(0,0,sz,sz);
    const hx=sz*.22,ly=sz*.5,spd=sz*.62;
    /* 앞 장단: 박 표시 */
    const bi=Math.floor(t/beat);if(t<lead&&bi!==metro&&bi%3===0){metro=bi;sfx('click')}
    g.strokeStyle='rgba(255,220,160,.25)';g.lineWidth=2;g.beginPath();g.moveTo(0,ly);g.lineTo(sz,ly);g.stroke();
    for(let s=0;s<bars*9+9;s++){const x=hx+((s*beat)-t+lead*0)*spd;if(x<0||x>sz)continue;g.fillStyle=s%3===0?'rgba(255,220,160,.5)':'rgba(255,220,160,.18)';g.fillRect(x-1,ly-(s%9===0?34:s%3===0?20:10),2,(s%9===0?68:s%3===0?40:20))}
    const fl=T.flash&&performance.now()-T.flash.t<160;g.beginPath();g.arc(hx,ly,sz*.075,0,7);g.lineWidth=6;g.strokeStyle=fl?(T.flash.ok?'#8affc0':'#ff5a4a'):'#ffd24a';g.stroke();
    for(const n of notes){const x=hx+(n.t-t)*spd;if(x<-40||x>sz+40)continue;if(n.hit)continue;const r=sz*(n.l==='따'?.045:.06);
      g.beginPath();g.arc(x,ly,r,0,7);g.fillStyle=n.l==='덩'?'#e04a3a':n.l==='쿵'?'#3a6ae0':'#e0c040';g.fill();g.lineWidth=3;g.strokeStyle='#fff';g.stroke();
      g.fillStyle='#fff';g.font=`bold ${r*.95}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(n.l,x,ly+1);if(t>n.t+win&&!n.miss){n.miss=1}}
    g.fillStyle='#ffe6b0';g.font=`bold ${sz*.05}px sans-serif`;g.textAlign='center';g.fillText(t<lead?'세마치 — 덩 ‥ 덩 ‥ 따 쿵 따 ‥':`맞힘 ${good} / ${need}`,sz/2,sz*.2);
    g.font=`${sz*.035}px sans-serif`;g.fillStyle='rgba(255,230,180,.7)';g.fillText('덩(빨강) · 따(노랑) · 쿵(파랑) — 어느 것이든 화면을 톡',sz/2,sz*.82);
    if(t>total-.5&&!T.done){T.done=true;setTimeout(()=>cb(good>=need&&stray<=notes.length),50)}},()=>cb(good>=need&&stray<=notes.length))},
 /* 3) 부적 순서 기억 */
 simon(ov,lv,cb){const T=bqPanel(ov,'🧿 부적 순서 기억 — 빛난 순서대로 눌러요',lv,7+lv),{g,sz}=T;const N=3+lv,SY=['☀','☾','★','◆','♨','⚡','✿','☯','♣'];
  const seq=[];for(let i=0;i<N;i++){let c;do c=Math.floor(Math.random()*9);while(seq.length&&c===seq[seq.length-1]);seq.push(c)}
  const step=qEasy()?.75:.58,showEnd=.6+N*step;T.seq=seq;T.showEnd=showEnd;let k=0,flash=null;const now=()=>(performance.now()-T.t0)/1000;const cell=sz/3;
  T.cv.onpointerdown=e=>{e.preventDefault();if(now()<showEnd||T.done)return;const p=T.pos(e);const c=Math.floor(p.y/cell)*3+Math.floor(p.x/cell);
    flash={c,t:performance.now(),ok:c===seq[k]};if(c===seq[k]){k++;sfx('click');if(k>=N){T.done=true;setTimeout(()=>cb(true),200)}}else{T.done=true;sfx('hit');setTimeout(()=>cb(false),350)}};
  let lastShow=-1;
  bqLoop(T,()=>{const t=now();g.clearRect(0,0,sz,sz);g.fillStyle='rgba(16,20,30,.94)';g.fillRect(0,0,sz,sz);
    let lit=-1;if(t<showEnd&&t>.6){const i=Math.floor((t-.6)/step);if((t-.6)%step<step*.72){lit=seq[i];if(i!==lastShow){lastShow=i;sfx('handbell')}}}
    for(let c=0;c<9;c++){const x=(c%3)*cell,y=Math.floor(c/3)*cell;const f=flash&&flash.c===c&&performance.now()-flash.t<220;const on=lit===c||f;
      g.fillStyle=on?(f&&!flash.ok?'#ff5a4a':'#ffd24a'):'#2a2840';g.beginPath();g.roundRect?g.roundRect(x+6,y+6,cell-12,cell-12,14):g.rect(x+6,y+6,cell-12,cell-12);g.fill();
      g.lineWidth=3;g.strokeStyle='rgba(255,255,255,.35)';g.stroke();g.fillStyle=on?'#3a2400':'#d8d0ff';g.font=`${cell*.42}px serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(SY[c],x+cell/2,y+cell/2+2)}
    T.msg.textContent=t<showEnd?'잘 보세요…':`눌러요! ${k} / ${N}`},()=>cb(false))},
 /* 4) 방향 베기 */
 swipe(ov,lv,cb){const T=bqPanel(ov,'⚔ 방향 베기 — 화살표대로 그어요',lv,5.2+lv*.3),{g,sz}=T;const N=3+lv,DIR=[['→',1,0],['←',-1,0],['↑',0,-1],['↓',0,1],['↗',.7,-.7],['↙',-.7,.7],['↖',-.7,-.7],['↘',.7,.7]];
  const pool=lv===1?DIR.slice(0,4):DIR;const seq=[];for(let i=0;i<N;i++)seq.push(pool[Math.floor(Math.random()*pool.length)]);let k=0,lives=qEasy()?2:1,st=null,slash=null;T.seq=seq;
  T.cv.onpointerdown=e=>{e.preventDefault();st=T.pos(e);try{T.cv.setPointerCapture(e.pointerId)}catch(_){}};
  T.cv.onpointerup=e=>{if(!st||T.done)return;const p=T.pos(e);const dx=p.x-st.x,dy=p.y-st.y,L=Math.hypot(dx,dy);const s0=st;st=null;if(L<sz*.12)return;
    const D=seq[k];const ok=(dx*D[1]+dy*D[2])/L>(D[1]&&D[2]?.8:.78);slash={a:s0,b:p,t:performance.now(),ok};
    if(ok){k++;sfx('hit');if(k>=N){T.done=true;setTimeout(()=>cb(true),200)}}else{lives--;sfx('hit');if(lives<=0){T.done=true;setTimeout(()=>cb(false),300)}}};
  bqLoop(T,()=>{g.clearRect(0,0,sz,sz);g.fillStyle='rgba(28,14,14,.94)';g.fillRect(0,0,sz,sz);
    const w=sz/(N+1);seq.forEach((D,i)=>{const x=w*(i+1),y=sz*.2;g.fillStyle=i<k?'rgba(138,255,192,.35)':i===k?'#ffd24a':'rgba(255,255,255,.4)';g.font=`bold ${Math.min(w*.8,sz*.12)}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(D[0],x,y)});
    if(k<N){const D=seq[k];g.save();g.translate(sz/2,sz*.58);g.rotate(Math.atan2(D[2],D[1]));g.fillStyle='rgba(255,210,74,.18)';g.beginPath();g.moveTo(sz*.3,0);g.lineTo(sz*.05,-sz*.15);g.lineTo(sz*.05,-sz*.06);g.lineTo(-sz*.3,-sz*.06);g.lineTo(-sz*.3,sz*.06);g.lineTo(sz*.05,sz*.06);g.lineTo(sz*.05,sz*.15);g.closePath();g.fill();g.restore()}
    if(slash&&performance.now()-slash.t<300){g.strokeStyle=slash.ok?'#fff':'#ff5a4a';g.lineWidth=8;g.lineCap='round';g.beginPath();g.moveTo(slash.a.x,slash.a.y);g.lineTo(slash.b.x,slash.b.y);g.stroke()}
    T.msg.textContent=`${k} / ${N}${lives>1?' · 실수 '+(lives-1)+'번 더 괜찮아요':''}`},()=>cb(false))},
 /* 5) 약점 찌르기 */
 target(ov,lv,cb){const T=bqPanel(ov,'🎯 약점 찌르기 — 붉은 약점을 눌러요',lv,6+lv*.5),{g,sz}=T;const N=5+lv*2,life=(qEasy()?1.5:1.15)-lv*.08;let k=0,miss=0,tg=null,pops=[];
  const spawn=()=>{tg=T.tg={x:sz*(.12+Math.random()*.76),y:sz*(.14+Math.random()*.72),t:performance.now(),r:sz*(.085-lv*.008)}};spawn();
  T.cv.onpointerdown=e=>{e.preventDefault();if(T.done)return;const p=T.pos(e);if(tg&&Math.hypot(p.x-tg.x,p.y-tg.y)<tg.r*1.3){k++;sfx('hit');pops.push({x:tg.x,y:tg.y,t:performance.now()});if(k>=N){T.done=true;setTimeout(()=>cb(true),150);return}spawn()}else miss++};
  bqLoop(T,()=>{g.clearRect(0,0,sz,sz);g.fillStyle='rgba(14,18,26,.94)';g.fillRect(0,0,sz,sz);
    if(tg&&(performance.now()-tg.t)/1000>life)spawn();
    if(tg){const a=1-(performance.now()-tg.t)/1000/life;g.beginPath();g.arc(tg.x,tg.y,tg.r,0,7);g.fillStyle='#d8303a';g.fill();g.lineWidth=4;g.strokeStyle='#fff';g.stroke();
      g.beginPath();g.arc(tg.x,tg.y,tg.r*(1+a*.9),0,7);g.strokeStyle=`rgba(255,200,80,${a})`;g.lineWidth=3;g.stroke();g.beginPath();g.arc(tg.x,tg.y,tg.r*.35,0,7);g.fillStyle='#fff';g.fill()}
    pops=pops.filter(p=>performance.now()-p.t<300);for(const p of pops){const a=1-(performance.now()-p.t)/300;g.strokeStyle=`rgba(255,240,180,${a})`;g.lineWidth=5;g.beginPath();g.arc(p.x,p.y,sz*.1*(2-a),0,7);g.stroke()}
    T.msg.textContent=`${k} / ${N}`},()=>cb(false))},
};

/* ---------- 설정: 보스 미니게임 난도 ---------- */
if(typeof openSettings==='function'){const _osBQ=openSettings;openSettings=function(){_osBQ();try{const box=$('modalBox');const last=box.querySelector('.btnrow:last-of-type');if(!last||box.querySelector('#stQte'))return;
  const d=document.createElement('div');d.className='card setc';d.innerHTML=`<div class="ct">보스 미니게임 <span class="dim small">보스가 필살기를 쓸 때 나오는 회피 놀이</span></div>
    <div class="btnrow" style="justify-content:flex-start" id="stQte"><button data-q="0" class="${!qEasy()?'on':''}">보통</button><button data-q="1" class="${qEasy()?'on':''}">쉬움 — 시간 1.5배 · 벌칙 절반</button></div>`;
  last.parentNode.insertBefore(d,last);d.querySelectorAll('button').forEach(b=>b.onclick=()=>{S.qte=+b.dataset.q;saveGame();sfx('click');openSettings()})}catch(e){}}}

(function(){const s=document.createElement('style');s.textContent=`
#bqte{position:fixed;inset:0;z-index:9000;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.62);backdrop-filter:blur(2px);touch-action:none;user-select:none;-webkit-user-select:none}
#bqte.on{display:flex}
#bqte .bq-in{max-width:min(92vw,560px);text-align:center;padding:20px 22px;border-radius:16px;background:rgba(24,18,14,.95);border:2px solid #ffd24a;box-shadow:0 0 40px rgba(255,120,40,.4);color:#f5e6c8}
#bqte .bq-warn{color:#ff7a5a;font-weight:700;letter-spacing:.05em}
#bqte .bq-sk{font-size:clamp(22px,5vw,34px);font-weight:900;color:#ffd24a;margin:4px 0 10px;text-shadow:0 2px 0 #000}
#bqte .bq-g{font-size:18px;font-weight:700}#bqte .bq-g span{font-size:12px;opacity:.7;margin-left:6px}
#bqte .bq-d{margin:6px 0;opacity:.9}#bqte .bq-pen{font-size:13px;margin-top:8px}
#bqte .bq-cnt{font-size:42px;font-weight:900;margin-top:8px;color:#fff}
#bqte .bq-res{font-size:34px;font-weight:900}#bqte .bq-res.ok{color:#8affc0}#bqte .bq-res.no{color:#ff5a4a}
#bqte .bq-play{display:flex;flex-direction:column;align-items:center;gap:6px}
#bqte .bq-top{color:#ffe6b0;font-size:15px;display:flex;gap:10px;align-items:center}#bqte .bq-lv{font-size:12px;opacity:.7}
#bqte .bq-bar{width:min(92vw,560px);height:8px;border-radius:4px;background:rgba(255,255,255,.15);overflow:hidden}#bqte .bq-bar i{display:block;height:100%;width:100%;background:#ffd24a}
#bqte .bq-cv{position:static!important;inset:auto!important;display:block;border-radius:14px;border:2px solid rgba(255,210,74,.6);touch-action:none}
#bqte .bq-msg{color:#ffe6b0;font-weight:700;min-height:1.2em}
#stQte button.on{border-color:#ffd24a;background:rgba(255,210,74,.18)}`;document.head.appendChild(s)})();
