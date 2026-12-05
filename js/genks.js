"use strict";
/* =====================================================================
   주사위로 모시는 장수 1호: 김신 — 고려의 장수, 홀로 성문을 지킨 칼잡이 (근접)
   별님의 뼈 주사위가 시간을 건너 불러옴 → 시대 고증 예외(가챠 장수).
   그림: g_kimsin · p/pl/st_kimsin · icons_ks(4×2) · fx_ks(4×6) — 그림판 묶음 'gks'
   소리: ks_dash · ks_whirl · ks_draw · ks_parry · ks_rain · ks_gate · ks_ult · ks_join
   기술은 모두 전용 구현(fx_ks 효과).
   ===================================================================== */
(function(){const L={g_kimsin:'png',fx_ks:'jpg',icons_ks:'png',p_kimsin:'jpg',pl_kimsin:'jpg'};
  for(const k in L){const src=`assets/${k}.${L[k]}`+(k==='icons_ks'?'?v=1':'');ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=src}})();
Object.assign(SFXS,{ks_dash:['ks_dash'],ks_whirl:['ks_whirl'],ks_draw:['ks_draw'],ks_parry:['ks_parry'],ks_rain:['ks_rain'],ks_gate:['ks_gate'],ks_ult:['ks_ult'],ks_join:['ks_join']});
Object.assign(SFX_GAIN,{ks_dash:.8,ks_whirl:.8,ks_draw:.8,ks_parry:.75,ks_rain:.85,ks_gate:.8,ks_ult:.95,ks_join:.85});

/* ---------- 장수 정의 ---------- */
GEN.kimsin={name:'김신',title:'홀로 성문을 지킨 칼잡이',img:'g_kimsin',pt:'p_kimsin',hp:900,atk:27,def:9,rng:36,cd:.7,spd:86,kind:'melee',
  skill:'ksflash',skillName:'일섬',skillCd:7,wtype:'sword',atype:'plate',acc:96,eva:8,crit:8,scale:1.26,hire:1};
SKILL2.kimsin={k:'kswhirl',name:'검기 회오리',cd:9,desc:'제자리에서 칼을 휘둘러 둘레의 적을 세 번 벰 — 마지막 한 번은 넘어뜨림'};
GEN.kimsin.skill2='kswhirl';GEN.kimsin.skill2Name='검기 회오리';GEN.kimsin.skill2Cd=9;
NSK.kimsin=[{k:'ksdraw',name:'발도',ico:'ks_draw',cd:5,desc:'칼을 번개처럼 뽑아 앞의 적 하나에 큰 피해 (체력 절반 아래 적에게 더 큰 피해)'},
            {k:'ksparry',name:'칼막기',ico:'ks_parry',cd:9,desc:'3초 동안 받는 피해 -40% · 막을 때마다 되받아침'}];
PASSIVE.kimsin=[{name:'수백 번의 전장',mods:{lowHpRed:3,regen:.2},d:'체력 30% 아래로 떨어지면 초당 체력 2%씩 회복'},
  {name:'검의 길',mods:{crit:3,critDmg:10},d:'치명타 확률 +3% · 치명타 피해 +10% (랭크당)'},
  {name:'등 뒤의 사람',mods:{squadDef:2},d:'김신에게서 200 안의 아군 받는 피해 -4% (랭크당)'}];
SPEAK.kimsin=['김신','p_kimsin'];if(typeof DLG_NAMES!=='undefined')DLG_NAMES.kimsin=['김신','p_kimsin'];
if(typeof GEN_AE!=='undefined')GEN_AE.kimsin=[96,8];
if(typeof GEN_GROW!=='undefined')GEN_GROW.kimsin='bruiser';
if(typeof GEN_BASE_ST!=='undefined')GEN_BASE_ST.kimsin={str:6,agi:4,vit:4,wis:0,spi:1,luk:2};
JOIN.kimsin={w:'w_sword1',a:'a_plate1',troops:['sword','sword','heavy']};
ST_KEYS.add('kimsin');

/* ---------- 궁극기 ---------- */
ULT.ksrain=Object.assign({},ULT.crescent,{name:'천검',cd:30,_cdx:1});ULT_DESC.ksrain='적이 모인 곳에 하늘에서 칼비가 네 번 쏟아짐 — 넓은 범위 큰 피해';
ULT.ksgate=Object.assign({},ULT.ironwall,{name:'홀로 선 성문',cd:36,_cdx:1});ULT_DESC.ksgate='주변 적을 모두 끌어모아 도발한 뒤 칼바람으로 벰 · 받는 피해 -60% · 공격력 +30% (8초+랭크)';
GEN_ULTS.kimsin=['ksrain','ksgate','kimsin_true'];
TRUE_ULT.kimsin_true={name:'진·만검귀일',cd:54,parts:[['ksrain',4]],desc:'수많은 칼이 한 자루로 모여 내리꽂힘 — 아주 넓은 범위에 엄청난 피해 + 3초 기절'};
ULT.kimsin_true={name:TRUE_ULT.kimsin_true.name,cd:54};ULT_DESC.kimsin_true=TRUE_ULT.kimsin_true.desc;
ULT_SFX.ksrain='ks_rain';ULT_SFX.ksgate='ks_gate';

/* ---------- 아이콘 (icons_ks 4×2) ---------- */
const KS_ICO={ks_flash:[0,0],ksflash:[0,0],ks_whirl:[1,0],kswhirl:[1,0],ks_draw:[2,0],ks_parry:[3,0],ks_rain:[0,1],ksrain:[0,1],ks_gate:[1,1],ksgate:[1,1],ks_ult:[2,1],kimsin_true:[2,1],ks_seal:[3,1]};
const _skillIconKS=skillIcon;skillIcon=function(k,sz=32){const c=KS_ICO[k];if(!c)return _skillIconKS(k,sz);
  return`<i class="ico" style="width:${sz}px;height:${sz}px;image-rendering:auto;border-radius:4px;background-image:url(${ASSET_LIST.icons_ks});background-position:-${c[0]*sz}px -${c[1]*sz}px;background-size:${4*sz}px auto"></i>`};
const _actIconKS=actIcon;actIcon=function(key,id,sz){if(key==='kimsin'){if(id==='s1')return skillIcon('ks_flash',sz);if(id==='s2')return skillIcon('ks_whirl',sz)}return _actIconKS(key,id,sz)};

/* ---------- 효과 도우미 ---------- */
function ccStun(e,s,tag){if(!e||e.dead||e.boss)return;tag=tag||'stun';addBuff(e,'spd',-95,s,tag);if(tag!=='snare')addBuff(e,'aspd',-95,s,tag)}
const ksFoes=u=>W.units.filter(e=>!e.dead&&e.team!==u.team);
function ksFx(row,x,y,sz,dur,o){spFx('fx_ks',row,x,y,sz,dur,Object.assign({a:.95},o||{}))}

/* 일섬 (Space): 짧게 돌진하며 한 줄 베기 */
const _useSkillKS=useSkill;useSkill=function(u){if(!u||u.gen!=='kimsin')return _useSkillKS(u);
  if(u.dead||u.skillT>0||W.over)return false;const G=GEN.kimsin;
  u.skillT=G.skillCd*(1-u.cdr/100);u.skillAnim=.55;sfx('ks_dash');W.shake=.35;const sd=1+.04*(u.lv-1);
  const t=nearestEnemy(u,240);const [dx,dy]=dirTo(u,t);setFace(u,dx,dy);const ax=u.x,ay=u.y;const [,,bx,by]=dashAlong(u,dx,dy,190);
  const L=Math.max(120,Math.hypot(bx-ax,by-ay));ksFx(0,(ax+bx)/2,(ay+by)/2-18,L*1.35,.45,{rot:Math.atan2(by-ay,bx-ax)});
  let hit=0;for(const e of ksFoes(u))if(onSeg(e,ax,ay,bx,by,52)){damage(u,e,150*sd,{skill:true});W.fx.push({k:'crit',x:e.x,y:e.y-18,t:0});hit++}
  if(t&&!hit&&dist(u,t)<80){damage(u,t,150*sd,{skill:true});hit++}
  pushText(u.x,u.y-92,'일섬!','#e8f0ff',0);return true};

/* 검기 회오리 (Q): 제자리에서 두 번 휘둘러 둘레를 벰 */
const _useSkill2KS=useSkill2;useSkill2=function(u){if(!u||u.gen!=='kimsin')return _useSkill2KS(u);
  if(u.dead||!u.isGen||W.over||skill2Left(u)>0)return false;
  u.s2At=W.time+skill2Max(u);u.skillAnim=.55;sfx('ks_whirl');W.shake=.3;const sd=1+.04*(u.lv-1),m={skill:true,mult:1+(u.skill2Dmg||0)/100};
  pushText(u.x,u.y-92,'검기 회오리!','#aef0ff',0);ksFx(1,u.x,u.y-10,290,1.0,{follow:u,oy:-10});
  const cut=last=>{if(u.dead||!W||W.over)return;for(const e of ksFoes(u))if(dist(e,u)<125+(e.r||10)){damage(u,e,(last?90:68)*sd,m);if(last)ccStun(e,.8)}};
  cut();W.delayed.push({t:.3,f:()=>cut()});W.delayed.push({t:.6,f:()=>{cut(1);W.shake=.35}});return true};

/* 일반 기술 E·F: 발도 · 칼막기 */
const _useNskKS=useNsk;useNsk=function(u,i){const s=nskOf(u,i);if(!u||u.gen!=='kimsin'||!s||(s.k!=='ksdraw'&&s.k!=='ksparry'))return _useNskKS(u,i);
  if(u.dead||!u.isGen||W.over)return false;if(u.team===0&&!isOpen(u.gen,'n'+(i+1)))return false;if(nskLeft(u,i)>0)return false;
  const rk=u.team===0?actRank(u.gen,'n'+(i+1)):1,P=(1+.1*(rk-1))*(1+.03*(u.lv-1));
  if(s.k==='ksdraw'){const t=nearestEnemy(u,110);if(!t)return false;const [dx,dy]=dirTo(u,t);setFace(u,dx,dy);
    sfx('ks_draw');ksFx(2,t.x,t.y-26,180,.5);damage(u,t,(t.hp/t.maxhp<.5?150:110)*P,{skill:true});W.fx.push({k:'crit',x:t.x,y:t.y-18,t:0})}
  else{sfx('ks_parry');addBuff(u,'dmgRed',Math.min(60,40*Math.min(1.5,P)),3,'ksparry');u._parryT=W.time+3;u._parryP=P;ksFx(3,u.x,u.y-26,130,3,{follow:u,oy:-26,loop:1,a:.45})}
  u.nAt=u.nAt||[0,0];u.nAt[i]=W.time+nskMax(u,i);u.atkAnim=.3;if(u.team===0)pushText(u.x,u.y-80,s.name,'#d8ffd0',0);return true};
const _autoNskKS=autoNsk;autoNsk=function(u){if(!u||u.gen!=='kimsin')return _autoNskKS(u);
  for(let i=0;i<2;i++){const s=nskOf(u,i);if(!s||nskLeft(u,i)>0||!isOpen(u.gen,'n'+(i+1)))continue;
    if(s.k==='ksdraw'){if(enemiesNear(u,100)>=1&&useNsk(u,i))break}
    else if(s.k==='ksparry'){if((enemiesNear(u,90)>=3||u.hp/u.maxhp<.5&&enemiesNear(u,90)>=1)&&useNsk(u,i))break}
  }
  /* 특성 기술(T_) 칸은 원래 규칙으로 */
  const hasT=[0,1].some(i=>{const s=nskOf(u,i);return s&&s.k.slice(0,2)==='T_'});if(hasT)_autoNskKS(u)};

/* 칼막기 되받아치기 */
const _damageKS=damage;damage=function(src,t,base,opt={}){const r=_damageKS(src,t,base,opt);
  try{if(r>0&&t&&t.gen==='kimsin'&&!t.dead&&t._parryT>W.time&&src&&!src.dead&&src.team!==t.team&&!opt.dot&&!opt.counter&&dist(src,t)<120&&(t._parryCd||0)<W.time){
    t._parryCd=W.time+.25;sfx('swordclash');W.fx.push({k:'slash',x:src.x,y:src.y-14,t:0});_damageKS(t,src,atkOf(t)*.55*(t._parryP||1),{skill:true,counter:true,sure:true})}}catch(e){}
  return r};

/* 궁극기: 천검 · 홀로 선 성문 · 진·만검귀일 */
const _useUltKS=useUlt;useUlt=function(u){if(!u||u.gen!=='kimsin'||u._forceUlt||!W)return _useUltKS(u);
  const ult=genUlt(u);if(!ult||u.dead||u.ultT>0||W.over)return false;
  if(ult!=='ksrain'&&ult!=='ksgate'&&ult!=='kimsin_true')return _useUltKS(u);
  const isT=ult==='kimsin_true';const rk=isT?4:ultRank('kimsin',ult);if(rk<=0)return false;
  u.ultT=(isT?TRUE_ULT.kimsin_true.cd:ULT[ult].cd)*(1-u.cdr/100)*(1-(u.ultCdr||0)/100);u.skillAnim=.6;W.shake=.45;
  pushText(u.x,u.y-100,ULT[ult].name+'!',isT?'#ffd24a':'#ffe27a',1);
  const A=atkOf(u);
  if(ult==='ksrain'){sfx('ult');sfx('ks_rain');const [b]=bestCluster(u,320,150);const c=b||nearestEnemy(u,400)||u;const cx=c.x,cy=c.y;
    for(let w=0;w<4;w++)W.delayed.push({t:.15+w*.4,f:()=>{if(!W||W.over||u.dead)return;ksFx(4,cx+((w%3)-1)*22,cy-40,370,.7);W.shake=.35;
      for(const e of ksFoes(u))if(Math.hypot(e.x-cx,e.y-cy)<175+(e.r||10))damage(u,e,A*(1.1+.2*rk),{skill:true})}})}
  else if(ult==='ksgate'){sfx('ult');sfx('ks_gate');W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#c8d6ff',r:300});
    addBuff(u,'dmgRed',60,8+rk,'ksgate');addBuff(u,'atkPct',30,8+rk,'ksgate');ksFx(3,u.x,u.y-28,150,8+rk,{follow:u,oy:-28,loop:1,a:.3});W.fx.push({k:'aura',x:u.x,y:u.y,t:0,c:'#c8d6ff',follow:u,dur:8+rk});
    let n=0;for(const e of ksFoes(u))if(dist(e,u)<300){if(typeof taunt==='function')taunt(u,e,4+rk*.5);
      if(!e.boss){const d=dist(e,u)||1,k=Math.min(80,d-40);if(k>0){const nx=e.x+(u.x-e.x)/d*k,ny=e.y+(u.y-e.y)/d*k;if(walkable(nx,ny)){e.x=nx;e.y=ny;e.path=null}}}n++}
    if(n)pushText(u.x,u.y-70,'도발 ×'+n,'#ffb07a',0);W.delayed.push({t:.35,f:()=>{if(!W||W.over||u.dead)return;W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#e8f0ff',r:120});for(const e of ksFoes(u))if(dist(e,u)<130)damage(u,e,A*1.3,{skill:true})}})}
  else{sfx('ult');sfx('ks_ult');W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#ffd24a',r:260});const [b]=bestCluster(u,360,200);const c=b||nearestEnemy(u,420)||u;const cx=c.x,cy=c.y;
    ksFx(4,cx,cy-40,380,1.0);
    W.delayed.push({t:.9,f:()=>{if(!W||W.over||u.dead)return;ksFx(5,cx,cy-120,400,1.2);W.shake=.9;W.fx.push({k:'ring',x:cx,y:cy,t:0,c:'#e8f0ff',r:260});
      for(const e of ksFoes(u))if(Math.hypot(e.x-cx,e.y-cy)<260+(e.r||10)){damage(u,e,A*7,{skill:true});ccStun(e,3)}}})}
  return true};

/* ---------- 특성 트리 ---------- */
(function(){
  const BASE=[{name:'검술',nodes:[TN('ks1a','칼 갈기',{atkPct:3}),TN('ks1b','빠른 손목',{aspd:3}),TN('ks1c','일섬 강화',{skillDmg:8}),TN('ks1d','찰갑의 틈',{armorPen:3}),TN('ks1e','검의 끝',{atkPct:4,crit:2})]},
    {name:'수호',nodes:[TN('ks2a','찰갑 끈 조이기',{hpPct:3}),TN('ks2b','버티는 발',{dmgRed:1}),TN('ks2c','회오리 강화',{skill2Dmg:10}),TN('ks2d','성문지기',{lowHpRed:3}),TN('ks2e','홀로 선 자',{hpPct:4,regen:.3})]},
    {name:'결투',nodes:[TN('ks3a','눈 맞추기',{acc:2}),TN('ks3b','칼끝 보기',{critDmg:6}),TN('ks3c','발도 수련',{cdr:1}),TN('ks3d','끝장',{execute:4}),TN('ks3e','단 한 번',{crit:3,critDmg:8})]}];
  const EXTRA=[[['칼날 닦기',{atkPct:2}],['겨눔',{acc:2}],['가벼운 발',{aspd:2}],['베기 잇기',{skillDmg:4}],['연속 베기','chain','ks_flash',8,{n:4,d:42}]],
    [['늑대 털옷',{hpPct:2}],['숨 고르기',{regen:.15}],['굳은 어깨',{dmgRed:.8}],['물러서지 않음',{lowHpRed:2}],['칼벽','barrier','ks_parry',14,{v:25,t:5,r:170}]],
    [['칼끝 세우기',{critDmg:3}],['틈 노리기',{crit:1}],['발 빼기',{eva:1}],['한 호흡',{cdr:.8}],['목숨 건 일격','blink','ks_draw',9,{d:72}]]];
  TAL_EXTRA.kimsin=EXTRA;
  TREES.kimsin=BASE.map((br,b)=>{const o=br.nodes,E=EXTRA[b],p='ks'+(b+1);const A=E[4];const aid=p+'act';
    TALENT_ACT[aid]={name:A[0],kind:A[1],ico:A[2],cd:A[3],P:A[4],gen:'kimsin',branch:b};
    const nodes=[TT(o[0].id,o[0].name,o[0].mods,0,5),TT(o[1].id,o[1].name,o[1].mods,0,5),TT(o[2].id,o[2].name,RK(o[2].mods,1.6),1,3),TT(p+'x',E[0][0],E[0][1],1,5),
      TT(o[3].id,o[3].name,RK(o[3].mods,1.6),2,3),TT(p+'y',E[1][0],RK(E[1][1],1.3),2,3,o[2].id),
      Object.assign(TT(aid,'◆ '+A[0],{},3,1),{act:aid,desc:'새 액티브 기술 — 일반스킬 칸(E·F)에 넣어 쓸 수 있음'}),TT(p+'z',E[2][0],E[2][1],3,5),
      TT(p+'w',E[3][0],RK(E[3][1],1.4),4,3,aid),TT(o[4].id,'★ '+o[4].name,RK(o[4].mods,3),5,1,p+'w')];
    return{name:br.name,nodes}});
})();

/* ---------- 패시브: 수백 번의 전장(30% 아래 초당 2%) · 등 뒤의 사람(200 안 아군 -4%/랭크) ---------- */
const _updateKS=update;update=function(dt){_updateKS(dt);try{if(!W||W.over)return;W._ksT=(W._ksT||0)-dt;if(W._ksT>0)return;W._ksT=.5;
  const K=W.units.find(u=>u.team===0&&u.gen==='kimsin'&&!u.dead);if(!K)return;
  if(typeof passRank==='function'){const r1=passRank('kimsin',0),r3=passRank('kimsin',2);
    if(r1>0&&K.hp/K.maxhp<.3){healUnit(K,K.maxhp*.01);if(!K._ksLowT||K._ksLowT<W.time){K._ksLowT=W.time+4;pushText(K.x,K.y-70,'수백 번의 전장','#ffd0a0',0)}}
    if(r3>0)for(const a of W.units)if(!a.dead&&a.team===0&&a!==K&&dist(a,K)<200)addBuff(a,'dmgRed',4*r3,.8,'ksback')}}catch(e){}};

