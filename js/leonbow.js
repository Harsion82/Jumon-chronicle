"use strict";
/* =====================================================================
   주원의 두 무기: 언월도 모드(leon) ⇄ 활 모드(leon_bow)
   - 활 모드는 따로 된 '그림자 장수' leon_bow: 스킬트리·기술·무기 칸이 따로, 레벨·경험치·갑옷·장신구는 주원과 같이 씀
   - 레벨업 때 받는 스킬 포인트는 두 트리가 똑같이 따로 받음
   - 전투는 '출전 무기'(S.gens.leon.mode)로 시작, 전투 중 ⇄ 버튼(V)으로만 바뀜(자동 전투도 바꾸지 않음)
   ===================================================================== */
(function(){const L={g_leon_bow:'png',g_leon_prime_bow:'png',g_leon_king_bow:'png',icons_lb:'png',fx_j:'jpg'};
  for(const k in L){const src=`assets/${k}.${L[k]}`;ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.onerror=()=>{};im.src=src}})();

/* ---------- 활 모드 장수 정의 ---------- */
GEN.leon_bow={name:'고주원',title:'활의 주몽',img:'g_leon',pt:'p_leon',hp:860,atk:25,def:8,rng:210,cd:.9,spd:86,kind:'ranged',proj:'arrow',
  skill:'lb_pierce',skillName:'꿰뚫는 화살',skillCd:10,wtype:'bow',atype:'plate',scale:(GEN.leon&&GEN.leon.scale)||1.26};
SKILL2.leon_bow={k:'arrowstorm',name:'화살 폭풍',cd:11,desc:'적이 몰린 곳에 3.5초간 화살 폭풍을 퍼부음'};
NSK.leon_bow=[{k:'aim',name:'조준 사격',ico:'lb_aim',cd:5,desc:'먼 적 하나를 겨눠 쏜다'},
              {k:'lb_back',name:'물러서며 쏘기',ico:'lb_back',cd:8,desc:'가까운 적에게서 훌쩍 물러서며 화살 세 발을 쏜다'}];
PASSIVE.leon_bow=[{name:'명궁의 눈',mods:{acc:3,crit:2},d:'바람의 결까지 읽는 눈'},
  {name:'삼족오의 피',mods:{critDmg:6,skillDmg:4},d:'해의 아들에게 흐르는 뜨거운 피'},
  {name:'사냥꾼의 발',mods:{spd:3,eva:2},d:'쏘고, 물러서고, 다시 쏜다'}];
GEN.leon_bow.skill2='arrowstorm';GEN.leon_bow.skill2Name='화살 폭풍';GEN.leon_bow.skill2Cd=11;
if(typeof GEN_GROW!=='undefined')GEN_GROW.leon_bow='archer';
if(typeof GEN_BASE_ST!=='undefined'&&GEN_BASE_ST.leon)GEN_BASE_ST.leon_bow={...GEN_BASE_ST.leon};
if(typeof GEN_AE!=='undefined')GEN_AE.leon_bow=[97,10];
GEN_ULTS.leon_bow=['lb_sunrain','lb_crow','lb_true'];
Object.assign(ULT,{lb_sunrain:{name:'해의 화살비',cd:36},lb_crow:{name:'삼족오 화살',cd:40},lb_true:{name:'진·일월 천궁',cd:60,_cdx:1}});
Object.assign(ULT_DESC,{lb_sunrain:'적이 몰린 곳에 5초간 불붙은 해의 화살이 쏟아짐 (화상)',lb_crow:'불타는 거대한 삼족오 화살이 일직선의 적을 모두 꿰뚫음 (화상)',
  lb_true:'삼족오 화살을 쏜 뒤 해의 화살비를 퍼부음 — 해와 달이 함께 뜬다'});
TRUE_ULT.lb_true={name:'진·일월 천궁',cd:60,_cdx:1,parts:[['lb_crow',4],['lb_sunrain',4]],desc:ULT_DESC.lb_true};
SPEAK.leon_bow=SPEAK.leon;

/* ---------- 활 스킬트리 「주몽의 활」 ---------- */
const LB_BASE=[{name:'신궁',nodes:[TN('lb1a','시위 단련',{atkPct:3}),TN('lb1b','겨눔',{crit:2}),TN('lb1c','꿰뚫는 화살 강화',{skillDmg:8}),TN('lb1d','갑옷 뚫기',{armorPen:4}),TN('lb1e','백발백중',{critDmg:12,acc:4})]},
  {name:'삼족오',nodes:[TN('lb2a','불화살',{burn:4}),TN('lb2b','해의 기운',{atkPct:2}),TN('lb2c','화살 폭풍 강화',{skill2Dmg:10}),TN('lb2d','타오르는 깃',{splashPct:6}),TN('lb2e','해의 아들',{skillDmg:10,critDmg:8})]},
  {name:'사냥꾼',nodes:[TN('lb3a','가벼운 발',{spd:3}),TN('lb3b','연사',{aspd:3}),TN('lb3c','먼 과녁',{rangePct:5}),TN('lb3d','몸 비틀기',{eva:2}),TN('lb3e','사냥의 왕',{aspd:5,execute:6})]}];
TAL_EXTRA.leon_bow=[[['시위 당기기',{atkPct:2}],['바람 읽기',{acc:2}],['한 발 한 발',{crit:1}],['명중의 기쁨',{critDmg:4}],['꿰뚫는 연사','volley','lb_aim',8,{n:3,d:48,p:'arrow'}]],
  [['불씨',{burn:2}],['해 바라기',{skillDmg:3}],['뜨거운 깃',{atkPct:1.5}],['노을',{critDmg:4}],['삼족오 날개','nova','lb_crow',10,{r:110,d:55,burn:1}]],
  [['날랜 걸음',{spd:2}],['빠른 손',{aspd:2}],['멀리 보기',{rangePct:2}],['숨 고르기',{regen:.2}],['뒤로 뛰며 쏘기','blink','lb_back',9,{back:1,d:70}]]];
(function(){const k='leon_bow';TREES[k]=LB_BASE.map((br,b)=>{const o=br.nodes,E=TAL_EXTRA[k][b],p='lb'+(b+1);const A=E[4];const aid=p+'act';
  TALENT_ACT[aid]={name:A[0],kind:A[1],ico:A[2],cd:A[3],P:A[4],gen:k,branch:b};
  const nodes=[TT(o[0].id,o[0].name,o[0].mods,0,5),TT(o[1].id,o[1].name,o[1].mods,0,5),TT(o[2].id,o[2].name,RK(o[2].mods,1.6),1,3),TT(p+'x',E[0][0],E[0][1],1,5),
    TT(o[3].id,o[3].name,RK(o[3].mods,1.6),2,3),TT(p+'y',E[1][0],RK(E[1][1],1.3),2,3,o[2].id),
    Object.assign(TT(aid,'◆ '+A[0],{},3,1),{act:aid,desc:'새 액티브 기술 — 일반스킬 칸(E·F)에 넣어 쓸 수 있어요'}),TT(p+'z',E[2][0],E[2][1],3,5),
    TT(p+'w',E[3][0],RK(E[3][1],1.4),4,3,aid),TT(o[4].id,'★ '+o[4].name,RK(o[4].mods,3),5,1,p+'w')];
  return{name:br.name,nodes}})})();
/* 특성 아이콘 (icons_t 34~36줄) */
if(!TICON_ORD.includes('leon_bow')){TICON_ORD.push('leon_bow');for(const aid in TALENT_ACT){const T=TALENT_ACT[aid];if(T.gen==='leon_bow')T.ico=`t:leon_bow:${T.branch}:6`}}
Object.assign(SFX_GAIN,{lbswap:.6,lbdraw:.5,lbshot:.45,lbpierce:.6,lbrain:.55,lbcrow:.7,lbwhoosh:.55,lbtrue:.75});

/* ---------- 아이콘 (icons_lb 4×2) ---------- */
const LB_ICO={lb_glaive:[0,0],lb_bowmode:[1,0],lb_aim:[2,0],lb_back:[3,0],lb_pierce:[0,1],lb_sunrain:[1,1],lb_crow:[2,1],lb_true:[3,1]};
const _skillIconLB=skillIcon;skillIcon=function(k,sz=32){const c=LB_ICO[k];
  if(c){if(ASSET_LIST.icons_lb)return`<i class="ico" style="width:${sz}px;height:${sz}px;image-rendering:auto;background-image:url(${ASSET_LIST.icons_lb});background-position:-${c[0]*sz}px -${c[1]*sz}px;background-size:${4*sz}px auto"></i>`;
    return _skillIconLB({lb_glaive:'cleave',lb_bowmode:'eagle',lb_aim:'pierce',lb_back:'charge',lb_pierce:'pierceshot',lb_sunrain:'arrowrain',lb_crow:'eagle',lb_true:'arrowrain'}[k],sz)}
  return _skillIconLB(k,sz)};

/* ---------- 상태: 활 모드 저장 칸 (레벨·경험치·갑옷·장신구는 주원 것을 그대로 씀) ---------- */
function lbLink(){if(!S||!S.gens||!S.gens.leon)return;const L=S.gens.leon;if(!L.mode)L.mode='glaive';
  let g=S.gens.leon_bow;
  if(!g){const w=grantItem('w_bow1');g=newGenState(w,null);g.kp=(L.lv-1)*SKILL_PTS_PER_LV;g.sp=0;S.gens.leon_bow=g}
  if(g._linked)return;
  const own=g.eq&&g.eq.weapon||null;const eq={weapon:own};
  for(const s of ['armor','acc1','acc2'])Object.defineProperty(eq,s,{enumerable:true,get:()=>S.gens.leon.eq[s],set:v=>{S.gens.leon.eq[s]=v}});
  g.eq=eq;
  for(const p of ['lv','exp'])Object.defineProperty(g,p,{enumerable:true,configurable:true,get:()=>S.gens.leon[p],set:()=>{}});
  Object.defineProperty(g,'_linked',{value:true,enumerable:false,configurable:true})}
const _addGenExpLB=addGenExp;addGenExp=function(key,n){const L=S.gens.leon;const k0=key==='leon'&&L?L.kp:0;const r=_addGenExpLB(key,n);
  if(key==='leon'&&L&&S.gens.leon_bow){lbLink();S.gens.leon_bow.kp+=Math.max(0,L.kp-k0)}return r};
const _migrateLB=migrate;migrate=function(s){const r=_migrateLB(s);try{if(s&&s.gens&&s.gens.leon_bow){delete s.gens.leon_bow._linked}}catch(e){}return r};
setInterval(()=>{try{lbLink()}catch(e){}},1500);
/* 활(무기)도 '착용 중'으로 셈 */
const _equippedByLB=equippedBy;equippedBy=function(uid){const r=_equippedByLB(uid);if(r)return r;const g=S&&S.gens&&S.gens.leon_bow;
  if(uid&&g&&g.eq&&g.eq.weapon===uid)return['leon_bow','weapon'];return r};

/* ---------- 나이별 그림 ---------- */
const _applyLeonAgeLB=applyLeonAge;applyLeonAge=function(id){_applyLeonAgeLB(id);const A=LEON_AGE[leonAge(id)]||LEON_AGE.young;const b=A.g+'_bow';
  GEN.leon_bow.img=(IMG[b]||ATL&&ATL.has&&ATL.has(ASSET_LIST[b]))?b:A.g;GEN.leon_bow.pt=A.p};

/* ---------- 전투: 모드 바꾸기 ---------- */
const LB_KEEP=new Set(['id','team','x','y','squad','slot','home','buffs','dead','deadT','face','lastH','moving','animT','target','tT','path','pathT','pathGoal','kills','eng','engN','hp','troopRef','group','held','isGen','gen','maxhp']);
const LB_CDS=['skillT','ultT','s2At','nAt','skillAnim','atkAnim','cdT'];
function lbUnit(){return W&&W.gens.find(g=>g.gen==='leon'||g.gen==='leon_bow')}
function leonSwap(u,force){if(!W||!u||u.dead)return false;const to=u.gen==='leon'?'leon_bow':'leon';if(!force&&(u.lbSwapT||0)>W.time)return false;
  lbLink();applyLeonAge(W.bid);const f=genFinal(to);W.gfin[to]=f;
  const tmp=makeUnit({team:0,gen:to,x:u.x,y:u.y,squad:u.squad,stats:f});
  u._cds=u._cds||{};u._cds[u.gen]={};for(const c of LB_CDS)u._cds[u.gen][c]=u[c]&&typeof u[c]==='object'?[...u[c]]:u[c];
  const ratio=u.hp/u.maxhp;
  for(const k in tmp)if(!LB_KEEP.has(k))u[k]=tmp[k];
  u.gen=to;u.maxhp=f.hp;u.hp=Math.max(1,Math.round(f.hp*ratio));
  const back=u._cds[to];if(back)for(const c of LB_CDS)u[c]=back[c];else{u.skillT=Math.max(u.skillT||0,3);u.ultT=Math.max(u.ultT||0,6)}
  if(W.genKills[to]==null)W.genKills[to]=0;if(W.maxSkillHit[to]==null)W.maxSkillHit[to]=0;
  u.lbSwapT=W.time+2;u.atkAnim=0;u.skillAnim=.4;sfx('lbswap');
  if(IMG.fx_j)spFx('fx_j',0,u.x,u.y-30,170,.5,{a:.9,follow:u,oy:-30});else W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#ffd27a',r:70});
  pushText(u.x,u.y-90,to==='leon_bow'?'활 모드!':'언월도 모드!','#ffe08a',1);
  if(typeof updateHud==='function')try{updateHud()}catch(e){}lbBtn();lbPos();return true}
const _newBattleLB=newBattle;newBattle=function(id){_newBattleLB(id);if(!W)return;try{lbLink();const u=lbUnit();if(u&&S.gens.leon.mode==='bow')leonSwap(u,true);if(u)u.lbSwapT=0}catch(e){console.error(e)}lbBtn();setTimeout(lbPos,450)};
/* 결과 집계: 활 모드로 잡은 수도 주원 것으로 */
const _battleRewardsLB=battleRewards;battleRewards=function(win){if(W&&W.genKills&&W.genKills.leon_bow){W.genKills.leon=(W.genKills.leon||0)+W.genKills.leon_bow;W.genKills.leon_bow=0}
  if(W&&W.maxSkillHit&&W.maxSkillHit.leon_bow)W.maxSkillHit.leon=Math.max(W.maxSkillHit.leon||0,W.maxSkillHit.leon_bow);return _battleRewardsLB(win)};

/* ---------- 버튼 (⇄, V 키) ---------- */
function lbBtn(){let b=document.getElementById('lbSwap');const sw=document.getElementById('switchBtn');if(!sw)return;
  if(!b){b=document.createElement('button');b.id='lbSwap';sw.after(b);
    b.addEventListener('pointerdown',e=>{e.stopPropagation();if(!W||W.over)return;leonSwap(lbUnit())});
    const st=document.createElement('style');st.textContent=`#hud .cmds.arc>#lbSwap{position:fixed!important;width:auto!important;padding:3px 14px!important;white-space:nowrap}#lbSwap{display:inline-flex;align-items:center;gap:4px}#lbSwap .ico{vertical-align:middle}#lbSwap.cool{opacity:.5}`;document.head.appendChild(st)}
  const u=lbUnit();b.style.display=u?'':'none';if(!u)return;const toBow=u.gen==='leon';
  b.innerHTML=`${skillIcon(toBow?'lb_bowmode':'lb_glaive',22)} ${toBow?'활로':'언월도로'} <span class="k" style="display:inline">V</span>`}
function lbPos(){const b=document.getElementById('lbSwap'),sw=document.getElementById('switchBtn');if(!b||!sw)return;
  b.style.left=(sw.offsetLeft+sw.offsetWidth+8)+'px';b.style.bottom=sw.style.bottom;b.style.top='auto';b.style.right='auto';b.style.height=sw.offsetHeight+'px'}
if(typeof hudArc==='function'){const _hudArcLB=hudArc;hudArc=function(){_hudArcLB();lbPos()}}
setInterval(()=>{const b=document.getElementById('lbSwap'),u=W&&lbUnit();if(b&&u)b.classList.toggle('cool',(u.lbSwapT||0)>W.time)},300);
document.addEventListener('keydown',e=>{if(e.code==='KeyV'&&W&&!W.over&&typeof scene!=='undefined'&&scene==='battle'&&!(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))){leonSwap(lbUnit());e.preventDefault()}});

/* ---------- 활 기술 ---------- */
function lbLine(u,tx,ty,len,w,cb){const a=Math.atan2(ty-u.y,tx-u.x),ca=Math.cos(a),sa=Math.sin(a);const hit=[];
  for(const e of W.units){if(e.dead||e.team===u.team)continue;const dx=e.x-u.x,dy=e.y-u.y;const along=dx*ca+dy*sa,side=Math.abs(-dx*sa+dy*ca);
    if(along>0&&along<len&&side<w+(e.r||12))hit.push(e)}hit.forEach(cb);return{a,hit}}
function lbFxLine(u,a,len,row,sz){const mx=u.x+Math.cos(a)*len/2,my=u.y-24+Math.sin(a)*len/2;
  if(IMG.fx_j)spFx('fx_j',row,mx,my,sz,.6,{a:1,rot:a});else W.fx.push({k:'slash',x:mx,y:my,t:0})}
const _useSkillLB=useSkill;useSkill=function(u){if(!u||GEN[u.gen]?.skill!=='lb_pierce')return _useSkillLB(u);
  if(u.dead||u.skillT>0||W.over)return false;const G=GEN[u.gen];u.skillT=G.skillCd*(1-u.cdr/100);u.skillAnim=.55;sfx('lbpierce');W.shake=.25;
  const sd=(1+.04*(u.lv-1));const t=nearestEnemy(u,480);const tx=t?t.x:u.x+faceDir(u)[0]*300,ty=t?t.y:u.y+faceDir(u)[1]*300;
  const r=lbLine(u,tx,ty,520,34,e=>{damage(u,e,130*sd,{skill:true});if(IMG.fx_j)spFx('fx_j',2,e.x,e.y-24,90,.4,{a:.9})});
  lbFxLine(u,r.a,520,1,260);W.maxSkillHit[u.gen]=Math.max(W.maxSkillHit[u.gen]||0,r.hit.length);return true};
const _useNskLB=useNsk;useNsk=window.useNsk=function(u,i){const s=u&&nskOf(u,i);if(!s||s.k!=='lb_back')return _useNskLB(u,i);
  if(!u||u.dead||W.over||nskLeft(u,i)>0)return false;const t=nearestEnemy(u,260);if(!t)return false;
  const a=Math.atan2(u.y-t.y,u.x-t.x);let x=u.x+Math.cos(a)*110,y=u.y+Math.sin(a)*80;if(!walkable(x,y)){x=u.x;y=u.y}u.x=x;u.y=y;u.path=null;
  const P=1+.1*((actRank(u.gen,'n'+(i+1))||1)-1);const L=W.units.filter(e=>!e.dead&&e.team!==u.team&&dist(e,u)<360).sort((p,q)=>dist(p,u)-dist(q,u)).slice(0,3);
  L.forEach((e,j)=>{W.projs.push({x:u.x,y:u.y-24,t:null,tx:e.x,ty:e.y-18,src:u,kind:'arrow',spd:760,dmg:0,fake:true});
    W.delayed.push({t:.15+j*.08,f:()=>{if(!e.dead)damage(u,e,45*P*(1+.04*(u.lv-1)),{skill:true})}})});
  W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#ffe9a0',r:50});sfx('lbshot');
  u.nAt=u.nAt||[0,0];u.nAt[i]=W.time+nskMax(u,i);u.atkAnim=.3;pushText(u.x,u.y-80,s.name,'#d8ffd0',0);return true};
const _useUltLB=useUlt;useUlt=function(u){const ult=u&&genUlt(u);if(!ult||!/^lb_/.test(ult)||ult==='lb_true')return _useUltLB(u);
  if(u.dead||u.ultT>0||W.over)return false;const rk=FORCE_RANK||ultRank(u.gen,ult)||1;
  if(!u._forceUlt)u.ultT=ULT[ult].cd*(1-u.cdr/100)*(1-(u.ultCdr||0)/100);u.skillAnim=.7;sfx('ult');W.shake=.5;
  if(!W._quietUlt)pushText(u.x,u.y-96,ULT[ult].name+'!','#ffe27a',1);const A=atkOf(u);
  if(ult==='lb_sunrain'){const [b]=bestCluster(u,380,120);const cx=b?b.x:u.x,cy=b?b.y:u.y;sfx('lbdraw');setTimeout(()=>sfx('lbrain'),350);
    if(IMG.fx_j)spFx('fx_j',3,cx,cy-40,330,5,{loop:true,a:.85});else spFx('fx_a',3,cx,cy-55,320,5,{loop:true});
    W.zones.push({kind:'inferno',arrow:true,x:cx,y:cy,r:135,t:5,team:u.team,v:A*(1+.2*rk),src:u});
    for(const e of W.units)if(!e.dead&&e.team!==u.team&&Math.hypot(e.x-cx,e.y-cy)<135){e.burnT=4;e.burnDps=A*.25;e.burnSrc=u}}
  else if(ult==='lb_crow'){const t=nearestEnemy(u,600);const [b]=bestCluster(u,500,90);const T=b||t;const tx=T?T.x:u.x+faceDir(u)[0]*400,ty=T?T.y:u.y+faceDir(u)[1]*400;
    W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#ff9a3a',r:90});sfx('lbdraw');setTimeout(()=>sfx('lbcrow'),150);
    W.delayed.push({t:.35,f:()=>{if(!W||W.over||u.dead)return;const r=lbLine(u,tx,ty,760,60,e=>{damage(u,e,A*(3+.6*rk),{skill:true});e.burnT=4;e.burnDps=A*.3;e.burnSrc=u});
      lbFxLine(u,r.a,760,4,380);W.shake=.6;W.maxSkillHit[u.gen]=Math.max(W.maxSkillHit[u.gen]||0,r.hit.length)}})}
  return true};
/* 진 궁극기 연출: 해와 달 */
const _useTrueUltLB=typeof useTrueUlt==='function'?useTrueUlt:null;
if(_useTrueUltLB)useTrueUlt=function(u,ult){const r=_useTrueUltLB(u,ult);if(r&&ult==='lb_true'){setTimeout(()=>sfx('lbtrue'),100);
  if(IMG.fx_j)spFx('fx_j',5,u.x,u.y-120,360,1.2,{a:.95})}return r};

/* ---------- 인물 화면: 언월도 ⇄ 활 보기, 출전 무기 ---------- */
const _viewGenLB=viewGen;viewGen=function(){lbLink();if(CT.gen==='leon_bow'&&!S.gens.leon_bow)CT.gen='leon';const h=_viewGenLB();
  if(CT.gen!=='leon'&&CT.gen!=='leon_bow')return h;const L=S.gens.leon,isB=CT.gen==='leon_bow';
  const bar=`<div class="lbbar"><span class="lbt">주원의 무기</span>
    <button class="mini ${!isB?'on':''}" data-act="lbview" data-k="leon">${skillIcon('lb_glaive',20)} 언월도 트리·기술</button>
    <button class="mini ${isB?'on':''}" data-act="lbview" data-k="leon_bow">${skillIcon('lb_bowmode',20)} 활 트리·기술</button>
    <span class="lbs">출전 무기: <b>${L.mode==='bow'?'활':'언월도'}</b></span>
    <button class="mini go" data-act="lbstart" data-m="${isB?'bow':'glaive'}" ${(L.mode==='bow')===isB?'disabled':''}>이 무기로 출전</button>
    <small class="dim">전투 중 ⇄ 버튼(V)으로 바꿔요 · 레벨·갑옷·장신구는 같이, 무기·트리·기술은 따로</small></div>`;
  return bar+(isB?h.replace('class="plist " data-act="gsel" data-k="leon"','class="plist on" data-act="gsel" data-k="leon"'):h)};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act="lbview"],[data-act="lbstart"]');if(!b)return;e.stopPropagation();
  if(b.dataset.act==='lbview'){lbLink();CT.gen=b.dataset.k}else{S.gens.leon.mode=b.dataset.m;saveGame()}renderCastle()},true);
(function(){const st=document.createElement('style');st.textContent=`.lbbar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 6px;padding:6px 8px;border-radius:8px;background:rgba(255,210,120,.08);border:1px solid rgba(255,210,120,.3)}
.lbbar .lbt{font-weight:700;color:var(--gold,#ffd27a)}.lbbar .mini.on{outline:2px solid #ffd27a}.lbbar .lbs{margin-left:auto}.lbbar small{flex-basis:100%}`;document.head.appendChild(st)})();
