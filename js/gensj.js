"use strict";
/* =====================================================================
   주사위로 모시는 장수 2호: 사자(使者) — 명부의 사자 (원거리 술사 · 통제형)
   바탕: 무속 신화 「차사본풀이」의 저승차사. 먼 훗날 사람처럼 검은 양복·중절모.
   그림: g_saja · p/pl/st_saja · icons_sj(4×2) · fx_sj(4×6) — 그림판 묶음 'gsj'
   소리: sj_call · sj_chain · sj_lantern · sj_step · sj_gate · sj_judge · sj_decree · sj_join
   ===================================================================== */
(function(){const L={g_saja:'png',fx_sj:'jpg',icons_sj:'png',p_saja:'jpg',pl_saja:'jpg'};
  for(const k in L){const src=`assets/${k}.${L[k]}`+(k==='icons_sj'?'?v=1':'');ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=src}})();
Object.assign(SFXS,{sj_call:['sj_call'],sj_chain:['sj_chain'],sj_lantern:['sj_lantern'],sj_step:['sj_step'],sj_gate:['sj_gate'],sj_judge:['sj_judge'],sj_decree:['sj_decree'],sj_join:['sj_join']});
Object.assign(SFX_GAIN,{sj_call:.85,sj_chain:.8,sj_lantern:.7,sj_step:.75,sj_gate:.85,sj_judge:.85,sj_decree:.95,sj_join:.85});

GEN.saja={name:'사자',title:'명부의 사자',img:'g_saja',pt:'p_saja',hp:700,atk:19,def:5,rng:160,cd:1.1,spd:82,kind:'ranged',proj:'orb',splash:0,
  skill:'sjcall',skillName:'명부 호명',skillCd:9,wtype:'fan',atype:'cloth',acc:96,eva:10,crit:6,scale:1.2,hire:1};
SKILL2.saja={k:'sjrope',name:'오랏줄',cd:11,desc:'쇠사슬을 던져 가장 강한 적 하나를 끌어와 1.5초 기절 (보스는 끌려오지 않음)'};
GEN.saja.skill2='sjrope';GEN.saja.skill2Name='오랏줄';GEN.saja.skill2Cd=11;
NSK.saja=[{k:'sjlantern',name:'혼불 등',ico:'sj_lantern',cd:10,desc:'둘레 아군 체력 회복 + 화상·느려짐·묶임 풂'},
          {k:'sjstep',name:'망자의 길',ico:'sj_step',cd:8,desc:'그림자로 사라졌다가 적에게서 먼 쪽에 나타남 · 2초 동안 회피 크게 상승'}];
PASSIVE.saja=[{name:'사자의 걸음',mods:{spd:3,eva:2},d:'이동 속도·회피 상승'},
  {name:'거둔 혼',mods:{killHeal:1},d:'사자가 쓰러뜨린 적의 혼을 거둠 — 하나마다 공격력 +2% (최대 10) · 거둘 때 체력 회복'},
  {name:'왕의 뜻',mods:{acc:2},d:'사자 둘레 180 안 적의 공격력 -5% (랭크당)'}];
SPEAK.saja=['사자','p_saja'];if(typeof DLG_NAMES!=='undefined')DLG_NAMES.saja=['사자','p_saja'];
if(typeof GEN_AE!=='undefined')GEN_AE.saja=[96,10];
if(typeof GEN_GROW!=='undefined')GEN_GROW.saja='caster';
if(typeof GEN_BASE_ST!=='undefined')GEN_BASE_ST.saja={str:1,agi:3,vit:3,wis:6,spi:3,luk:2};
JOIN.saja={w:'w_fan1',a:'a_cloth1',troops:['mage','archer','priest']};
ST_KEYS.add('saja');

ULT.sjgate=Object.assign({},ULT.crescent,{name:'저승 문',cd:34});ULT_DESC.sjgate='적이 모인 곳에 저승 문을 열어 4초 동안 빨아들이며 피해';
ULT.sjjudge=Object.assign({},ULT.crescent,{name:'명부의 심판',cd:40});ULT_DESC.sjjudge='둘레 260 안에서 체력이 적게 남은 적(보스 제외)의 이름을 지워 즉시 쓰러뜨림 · 나머지는 큰 피해';
GEN_ULTS.saja=['sjgate','sjjudge','saja_true'];
TRUE_ULT.saja_true={name:'진·왕명',cd:60,parts:[['sjgate',4]],desc:'전장의 모든 적이 3초 동안 얼어붙고 큰 피해 · 아군 공격력 +20% (10초)'};
ULT.saja_true={name:TRUE_ULT.saja_true.name,cd:60};ULT_DESC.saja_true=TRUE_ULT.saja_true.desc;
ULT_SFX.sjgate='sj_gate';ULT_SFX.sjjudge='sj_judge';

const SJ_ICO={sj_call:[0,0],sjcall:[0,0],sj_rope:[1,0],sjrope:[1,0],sj_lantern:[2,0],sj_step:[3,0],sj_gate:[0,1],sjgate:[0,1],sj_judge:[1,1],sjjudge:[1,1],sj_decree:[2,1],saja_true:[2,1],sj_seal:[3,1]};
const _skillIconSJ=skillIcon;skillIcon=function(k,sz=32){const c=SJ_ICO[k];if(!c)return _skillIconSJ(k,sz);
  return`<i class="ico" style="width:${sz}px;height:${sz}px;image-rendering:auto;border-radius:4px;background-image:url(${ASSET_LIST.icons_sj});background-position:-${c[0]*sz}px -${c[1]*sz}px;background-size:${4*sz}px auto"></i>`};
const _actIconSJ=actIcon;actIcon=function(key,id,sz){if(key==='saja'){if(id==='s1')return skillIcon('sj_call',sz);if(id==='s2')return skillIcon('sj_rope',sz)}return _actIconSJ(key,id,sz)};

const sjFoes=u=>W.units.filter(e=>!e.dead&&e.team!==u.team);
function sjFx(row,x,y,sz,dur,o){spFx('fx_sj',row,x,y,sz,dur,Object.assign({a:.9},o||{}))}

/* 명부 호명 (Space): 적 셋의 이름을 부름 → 검은 손이 솟아 피해 + 묶음 */
const _useSkillSJ=useSkill;useSkill=function(u){if(!u||u.gen!=='saja')return _useSkillSJ(u);
  if(u.dead||u.skillT>0||W.over)return false;const near=sjFoes(u).filter(e=>dist(e,u)<300).sort((a,b)=>dist(a,u)-dist(b,u)).slice(0,3);if(!near.length)return false;
  u.skillT=GEN.saja.skillCd*(1-u.cdr/100);u.skillAnim=.55;sfx('sj_call');const sd=1+.04*(u.lv-1);
  pushText(u.x,u.y-92,'명부 호명','#bcd8ff',0);for(const e of near)pushText(e.x,e.y-60,'호명','#9fc4ff',0);
  W.delayed.push({t:.7,f:()=>{if(!W||W.over||u.dead)return;W.shake=.3;for(const e of near){if(e.dead)continue;sjFx(0,e.x,e.y-30,150,.8);damage(u,e,130*sd,{skill:true});ccStun(e,1.5,'snare')}}});
  return true};

/* 오랏줄 (Q): 가장 강한 적을 끌어와 기절 */
const _useSkill2SJ=useSkill2;useSkill2=function(u){if(!u||u.gen!=='saja')return _useSkill2SJ(u);
  if(u.dead||!u.isGen||W.over||skill2Left(u)>0)return false;const C=sjFoes(u).filter(e=>dist(e,u)<340);if(!C.length)return false;
  const t=C.sort((a,b)=>(b.boss?1e9:b.maxhp)-(a.boss?1e9:a.maxhp)||dist(a,u)-dist(b,u))[0];
  u.s2At=W.time+skill2Max(u);u.skillAnim=.55;sfx('sj_chain');const sd=1+.04*(u.lv-1);const [dx,dy]=dirTo(u,t);setFace(u,dx,dy);
  const d=dist(u,t)||1;sjFx(1,(u.x+t.x)/2,(u.y+t.y)/2-20,Math.max(140,d*1.2),.5,{rot:Math.atan2(t.y-u.y,t.x-u.x)});pushText(u.x,u.y-92,'오랏줄!','#d0e4ff',0);
  W.delayed.push({t:.25,f:()=>{if(!W||W.over||t.dead)return;damage(u,t,95*sd,{skill:true,mult:1+(u.skill2Dmg||0)/100});
    if(!t.boss){const k=Math.max(0,dist(u,t)-48);const nx=t.x+(u.x-t.x)/(dist(u,t)||1)*k,ny=t.y+(u.y-t.y)/(dist(u,t)||1)*k;if(walkable(nx,ny)){t.x=nx;t.y=ny;t.path=null}ccStun(t,1.5)}
    else addBuff(t,'spd',-40,1.5,'snare')}});
  return true};

/* 일반 기술: 혼불 등 · 망자의 길 */
const _useNskSJ=useNsk;useNsk=function(u,i){const s=nskOf(u,i);if(!u||u.gen!=='saja'||!s||(s.k!=='sjlantern'&&s.k!=='sjstep'))return _useNskSJ(u,i);
  if(u.dead||!u.isGen||W.over)return false;if(u.team===0&&!isOpen(u.gen,'n'+(i+1)))return false;if(nskLeft(u,i)>0)return false;
  const rk=u.team===0?actRank(u.gen,'n'+(i+1)):1,P=(1+.1*(rk-1))*(1+.03*(u.lv-1));
  if(s.k==='sjlantern'){sfx('sj_lantern');sjFx(2,u.x,u.y-24,200,.9);
    for(const a of W.units)if(!a.dead&&a.team===u.team&&dist(a,u)<200){healUnit(a,a.maxhp*.05+atkOf(u)*.9*P);a.burnT=0;
      if(a.buffs)for(const b of a.buffs)if(b.v<0&&(b.k==='spd'||b.k==='aspd'))b.t=0;a.frozen=0}}
  else{const e=nearestEnemy(u,400);let ax=0,ay=0;if(e){const d=dist(u,e)||1;ax=(u.x-e.x)/d;ay=(u.y-e.y)/d}else{ax=-(u.face||1);ay=0}
    sfx('sj_step');sjFx(3,u.x,u.y-28,150,.6);let nx=u.x,ny=u.y;for(let s2=150;s2>=40;s2-=22){const tx=u.x+ax*s2,ty=u.y+ay*s2;if(walkable(tx,ty)){nx=tx;ny=ty;break}}
    u.x=nx;u.y=ny;u.path=null;sjFx(3,u.x,u.y-28,130,.5);addBuff(u,'eva',40,2,'sjstep')}
  u.nAt=u.nAt||[0,0];u.nAt[i]=W.time+nskMax(u,i);u.atkAnim=.3;if(u.team===0)pushText(u.x,u.y-80,s.name,'#d8ffd0',0);return true};
const _autoNskSJ=autoNsk;autoNsk=function(u){if(!u||u.gen!=='saja')return _autoNskSJ(u);
  for(let i=0;i<2;i++){const s=nskOf(u,i);if(!s||nskLeft(u,i)>0||!isOpen(u.gen,'n'+(i+1)))continue;
    if(s.k==='sjlantern'){const hurt=W.units.filter(a=>!a.dead&&a.team===u.team&&dist(a,u)<200&&a.hp/a.maxhp<.7).length;if(hurt>=2&&useNsk(u,i))break}
    else if(s.k==='sjstep'){if(enemiesNear(u,70)>=2&&useNsk(u,i))break}}
  const hasT=[0,1].some(i=>{const s=nskOf(u,i);return s&&s.k.slice(0,2)==='T_'});if(hasT)_autoNskSJ(u)};

/* 궁극기: 저승 문 · 명부의 심판 · 진·왕명 */
const _useUltSJ=useUlt;useUlt=function(u){if(!u||u.gen!=='saja'||u._forceUlt||!W)return _useUltSJ(u);
  const ult=genUlt(u);if(!ult||u.dead||u.ultT>0||W.over)return false;
  if(ult!=='sjgate'&&ult!=='sjjudge'&&ult!=='saja_true')return _useUltSJ(u);
  const isT=ult==='saja_true';const rk=isT?4:ultRank('saja',ult);if(rk<=0)return false;
  u.ultT=(isT?TRUE_ULT.saja_true.cd:ULT[ult].cd)*(1-u.cdr/100)*(1-(u.ultCdr||0)/100);u.skillAnim=.6;W.shake=.45;
  pushText(u.x,u.y-100,ULT[ult].name+'!',isT?'#ff6a6a':'#bcd8ff',1);const A=atkOf(u);sfx('ult');
  if(ult==='sjgate'){sfx('sj_gate');const [b]=bestCluster(u,340,170);const c=b||nearestEnemy(u,420)||u;const cx=c.x,cy=c.y;
    sjFx(4,cx,cy-10,330,4,{loop:1,a:.6});
    for(let k=0;k<8;k++)W.delayed.push({t:.25+k*.5,f:()=>{if(!W||W.over||u.dead)return;
      for(const e of sjFoes(u)){const d=Math.hypot(e.x-cx,e.y-cy);if(d>175+(e.r||10))continue;damage(u,e,A*(.38+.06*rk),{skill:true});
        if(!e.boss&&d>30){const nx=e.x+(cx-e.x)/d*16,ny=e.y+(cy-e.y)/d*16;if(walkable(nx,ny)){e.x=nx;e.y=ny;e.path=null}}}}})}
  else if(ult==='sjjudge'){sfx('sj_judge');const th=.22+.03*rk;W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#ff4a4a',r:260});
    W.delayed.push({t:.4,f:()=>{if(!W||W.over||u.dead)return;let n=0;
      for(const e of sjFoes(u)){if(dist(e,u)>260+(e.r||10))continue;
        if(!e.boss&&e.hp/e.maxhp<th){sjFx(5,e.x,e.y-14,120,.7);damage(u,e,e.hp*3+A*2,{skill:true,sure:true});n++}
        else damage(u,e,A*(e.boss?3.2:1.8)*(1+.12*(rk-1)),{skill:true})}
      if(n)pushText(u.x,u.y-80,'이름 지움 ×'+n,'#ff8a8a',1)}})}
  else{sfx('sj_decree');W.shake=.9;sjFx(5,u.x,u.y-20,420,1.3,{a:.95});W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#ff3a3a',r:520});
    W.delayed.push({t:.5,f:()=>{if(!W||W.over||u.dead)return;
      for(const e of sjFoes(u)){damage(u,e,A*3.5,{skill:true});if(!e.boss){addBuff(e,'spd',-100,3,'frz');addBuff(e,'aspd',-100,3,'frz');e.frozen=3}else ccStun(e,1)}
      for(const a of W.units)if(!a.dead&&a.team===u.team)addBuff(a,'atkPct',20,10,'sjdecree')}})}
  return true};

/* 특성 나무 */
(function(){
  const BASE=[{name:'명부',nodes:[TN('sj1a','먹 갈기',{atkPct:3}),TN('sj1b','빠른 붓',{cdr:1}),TN('sj1c','호명 강화',{skillDmg:8}),TN('sj1d','이름의 무게',{armorPen:3}),TN('sj1e','명부의 끝',{atkPct:4,crit:2})]},
    {name:'저승길',nodes:[TN('sj2a','검은 양복',{hpPct:3}),TN('sj2b','발소리 없음',{eva:1}),TN('sj2c','오랏줄 강화',{skill2Dmg:10}),TN('sj2d','저승의 냉기',{dmgRed:1}),TN('sj2e','길잡이',{hpPct:3,regen:.3})]},
    {name:'심판',nodes:[TN('sj3a','눈 맞춤',{acc:2}),TN('sj3b','붉은 먹',{critDmg:6}),TN('sj3c','심판 수련',{cdr:1}),TN('sj3d','명부 대조',{execute:4}),TN('sj3e','왕의 뜻',{crit:3,critDmg:8})]}];
  const EXTRA=[[['먹물 번짐',{atkPct:2}],['겨눔',{acc:2}],['빠른 손',{aspd:2}],['이어 부르기',{skillDmg:4}],['연이은 호명','chain','sj_call',8,{n:4,d:40}]],
    [['중절모',{hpPct:2}],['차가운 숨',{regen:.15}],['그림자 옷깃',{dmgRed:.8}],['돌아오는 길',{lowHpRed:2}],['혼불 무리','barrier','sj_lantern',14,{v:22,t:5,r:180}]],
    [['붓끝 세우기',{critDmg:3}],['틈 읽기',{crit:1}],['발 빼기',{eva:1}],['한 호흡',{cdr:.8}],['이름 지우기','blink','sj_judge',9,{d:70}]]];
  TAL_EXTRA.saja=EXTRA;
  TREES.saja=BASE.map((br,b)=>{const o=br.nodes,E=EXTRA[b],p='sj'+(b+1);const A=E[4];const aid=p+'act';
    TALENT_ACT[aid]={name:A[0],kind:A[1],ico:A[2],cd:A[3],P:A[4],gen:'saja',branch:b};
    const nodes=[TT(o[0].id,o[0].name,o[0].mods,0,5),TT(o[1].id,o[1].name,o[1].mods,0,5),TT(o[2].id,o[2].name,RK(o[2].mods,1.6),1,3),TT(p+'x',E[0][0],E[0][1],1,5),
      TT(o[3].id,o[3].name,RK(o[3].mods,1.6),2,3),TT(p+'y',E[1][0],RK(E[1][1],1.3),2,3,o[2].id),
      Object.assign(TT(aid,'◆ '+A[0],{},3,1),{act:aid,desc:'새 액티브 기술 — 일반스킬 칸(E·F)에 넣어 쓸 수 있음'}),TT(p+'z',E[2][0],E[2][1],3,5),
      TT(p+'w',E[3][0],RK(E[3][1],1.4),4,3,aid),TT(o[4].id,'★ '+o[4].name,RK(o[4].mods,3),5,1,p+'w')];
    return{name:br.name,nodes}});
})();

/* 패시브: 거둔 혼(처치마다 공격 +2%, 최대 10) · 왕의 뜻(둘레 적 공격 -5%/랭크) */
const _damageSJ=damage;damage=function(src,t,base,opt={}){const was=t&&!t.dead;const r=_damageSJ(src,t,base,opt);
  try{if(was&&t.dead&&src&&src.gen==='saja'&&src.team===0&&!src.dead&&passRank('saja',1)>0){src._souls=Math.min(10,(src._souls||0)+1);
    addBuff(src,'atkPct',2*src._souls,9999,'sjsoul');healUnit(src,src.maxhp*.02);if(src._souls===10&&!src._soulMax){src._soulMax=1;pushText(src.x,src.y-80,'거둔 혼 ×10','#9fc4ff',0)}}}catch(e){}
  return r};
const _updateSJ=update;update=function(dt){_updateSJ(dt);try{if(!W||W.over)return;W._sjT=(W._sjT||0)-dt;if(W._sjT>0)return;W._sjT=.5;
  const K=W.units.find(u=>u.team===0&&u.gen==='saja'&&!u.dead);if(!K)return;const r3=passRank('saja',2);
  if(r3>0)for(const e of W.units)if(!e.dead&&e.team!==K.team&&dist(e,K)<180)addBuff(e,'atkPct',-5*r3,.8,'sjking')}catch(e){}};
