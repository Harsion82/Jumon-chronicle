/* =====================================================================
   장수 고유 특성 나무 (가지치기식, 계통 3개 × 6줄)
   · 한 칸에 1포인트(랭크마다). 아래 줄은 그 계통에 5·10·15·20·25포인트를 써야 열린다.
   · 화살표(선행)가 있는 칸은 위 칸을 끝까지 찍어야 배울 수 있다.
   · 4째 줄의 ◆칸은 "기술 습득" — 배우면 일반스킬 칸(E·F)에 골라 넣을 수 있는 새 액티브 기술
   ===================================================================== */
const TAL_EXTRA={ // 계통마다 [새칸X(2줄), 새칸Y(3줄,선행c), 새칸Z(4줄), 새칸W(5줄,선행◆), ◆기술습득]
  leon:[[['참격 연마',{atkPct:2}],['무거운 일격',{critDmg:6}],['곰의 숨',{aspd:2}],['분쇄',{skillDmg:4}],['곰발 찍기','nova','cleave',8,{r:100,d:55}]],
        [['굳은살',{def:1,hpPct:2}],['곰의 인내',{lowHpRed:3}],['털가죽 망토',{eva:1}],['겨울잠',{regen:.3}],['버티는 곰','barrier','guard',14,{v:40,t:4,r:0}]],
        [['함께 사냥',{squadAtk:2}],['토템 기둥',{squadHp:3}],['북 장단',{squadSpd:3}],['족장의 위엄',{allAtk:1}],['하랑의 함성','rally','horn',16,{h:8,a:12,r:200}]]],
  sera:[[['칼날 다듬기',{atkPct:2}],['뇌격',{crit:1.5}],['번개 손목',{aspd:2}],['일섬',{skillDmg:4}],['번개 연격','chain','storm',8,{n:4,d:38}]],
        [['바람 타기',{spd:2,eva:1}],['번개 찌르기 숙련',{skill2Dmg:6}],['맑은 눈',{acc:2}],['숨 돌리기',{cdr:1.5}],['질풍 보법','blink','charge',9,{d:60}]],
        [['다정한 손',{healBonus:3}],['어깨 걸기',{squadDef:3}],['마을의 기억',{squadHp:3}],['맹세의 칼',{allAtk:1}],['맹세의 방패','barrier','ironwall',15,{v:25,t:5,r:140}]]],
  yeonhwa:[[['불씨 모으기',{atkPct:2}],['불길 번지기',{burn:2}],['열기',{aspd:2}],['홍염',{skillDmg:4}],['여우불 회오리','nova','foxfire',9,{r:110,d:45,burn:1}]],
        [['부적 손질',{cdr:1}],['부적 세례 준비',{skill2Dmg:6}],['먼 부적',{rangePct:2}],['결계 이해',{ultCdr:2}],['부적 세례','volley','maze',8,{n:3,d:40,p:'orb'}]],
        [['점괘',{allAcc:1}],['약초 달이기',{healBonus:4}],['병법',{squadAtk:2}],['천기',{allAtk:1}],['길흉 점','rally','wind',16,{h:0,a:10,acc:10,r:220}]]],
  hayun:[[['시위 당기기',{atkPct:2}],['깊은 상처',{critDmg:6}],['빠른 장전',{aspd:2}],['급소',{crit:2}],['세 갈래 화살','volley','eagle',6,{n:3,d:45,p:'arrow'}]],
        [['숲길',{spd:2}],['바람 읽기',{rangePct:2}],['나무 그늘',{eva:2}],['사냥꾼의 끈기',{cdr:1.5}],['그림자 도약','blink','decoy',10,{d:50,back:1}]],
        [['몰이꾼',{squadAtk:2}],['사냥 신호 연습',{squadAcc:2}],['함께 달리기',{squadSpd:3}],['무리의 눈',{allAcc:1}],['사냥 신호','rally','follow',15,{h:0,a:10,acc:15,r:220}]]],
  yul:[[['숨 고르기',{healBonus:3}],['긴 가락',{regen:.2}],['가락 잇기',{cdr:1}],['울림',{skillDmg:4}],['생명의 선율','rally','sanct',14,{h:14,a:0,r:220}]],
        [['장단',{aspd:2}],['진군 가락',{allAtk:.8}],['발 구르기',{squadSpd:3}],['승전 가락',{ultCdr:2}],['행진곡','rally','anthem',16,{h:0,a:8,spd:20,r:260}]],
        [['낮은 음',{hpPct:2}],['꿈결',{eva:1.5}],['먼 피리',{rangePct:2}],['깊은 잠',{skill2Dmg:6}],['자장가','nova','lullaby',12,{r:130,d:15,slow:80,t:2.5}]]],
  seolhwa:[[['칼끝 세우기',{atkPct:2}],['붉은 꽃잎',{crit:1.5}],['연무',{aspd:2}],['꽃비',{skillDmg:4}],['낙화','nova','blossom',8,{r:95,d:50}]],
        [['눈길',{spd:2}],['순보 숙련',{skill2Dmg:6}],['차가운 눈',{acc:2}],['그림자 걸음',{eva:2}],['설풍 일섬','blink','crescent',9,{d:65}]],
        [['떠돌이 몸',{hpPct:2}],['피 맛',{lifesteal:.6}],['동행',{squadAtk:2}],['검객의 눈',{squadAcc:2}],['검객의 기개','barrier','lotus',14,{v:30,t:5,r:0,eva:20}]]],
  wolha:[[['혼불',{atkPct:2}],['혼불 번짐',{burn:2}],['불꽃 꼬리',{aspd:2}],['구미호의 숨',{skillDmg:4}],['여우불 연쇄','chain','foxnine',8,{n:5,d:34}]],
        [['안개 걸음',{eva:1.5}],['요호의 피',{regen:.2}],['꼬리 감추기',{dmgRed:1}],['환영 다루기',{cdr:1.5}],['환영 분신','barrier','decoy',14,{v:15,t:5,r:0,eva:40}]],
        [['달콤한 숨',{cdr:1}],['홀림 숙련',{skill2Dmg:6}],['달빛 눈',{rangePct:2}],['요호의 무리',{squadAtk:2}],['달빛 치유','rally','charm',15,{h:10,a:0,r:200}]]],
  elia:[[['검 쥐는 법',{atkPct:2}],['차가운 칼날',{critDmg:6}],['왕가의 발검',{aspd:2}],['청광',{skillDmg:4}],['서리 폭발','nova','frost',9,{r:110,d:45,slow:40,t:2}]],
        [['왕녀의 갑주 손질',{hpPct:2}],['근위의 맹세',{squadDef:3}],['위엄',{allAtk:.8}],['고조선의 방패',{dmgRed:1}],['왕녀의 호령','rally','oath',16,{h:6,a:12,r:240}]],
        [['냉기 모으기',{cdr:1}],['서리 방패 숙련',{skill2Dmg:6}],['얼음 결정',{splashPct:4}],['겨울 마력',{ultCdr:2}],['얼음 창 세 발','volley','royalshield',7,{n:3,d:42,p:'orb',slow:30}]]],
  kasha:[[['창 다루기',{atkPct:2}],['꿰뚫는 끝',{armorPen:2}],['빠른 찌르기',{aspd:2}],['창의 길',{skillDmg:4}],['창 회오리','nova','spin',8,{r:100,d:52}]],
        [['흑철 손질',{hpPct:2}],['받아치기',{counter:2}],['창대 막기',{dmgRed:1}],['숨 고르기',{regen:.2}],['돌격 찌르기','blink','pierce',9,{d:62}]],
        [['옛 군율',{squadAtk:2}],['창병 대열',{squadDef:3}],['새 전우',{squadHp:3}],['한 깃발',{allAtk:1}],['군율 진형','barrier','hold',16,{v:25,t:6,r:180}]]],
};
const RK=(m,k)=>{const o={};for(const x in m)o[x]=Math.round(m[x]*k*10)/10;return o};
const TT=(id,name,mods,row,max,req)=>({id,name,mods,row,max,req,desc:modText(mods)+(max>1?' (랭크당)':'')});
const TALENT_ACT={};   // 기술 습득 칸 id → 액티브 기술 정의
function buildTalents(){
  for(const k in TAL_EXTRA){const old=NEW_TREES[k];if(!old)continue;
    TREES[k]=old.map((br,b)=>{const o=br.nodes,E=TAL_EXTRA[k][b],p=k[0]+(b+1);const A=E[4];const aid=p+'act';
      TALENT_ACT[aid]={name:A[0],kind:A[1],ico:A[2],cd:A[3],P:A[4],gen:k,branch:b};
      const nodes=[
        TT(o[0].id,o[0].name,o[0].mods,0,5),TT(o[1].id,o[1].name,o[1].mods,0,5),
        TT(o[2].id,o[2].name,RK(o[2].mods,1.6),1,3),TT(p+'x',E[0][0],E[0][1],1,5),
        TT(o[3].id,o[3].name,RK(o[3].mods,1.6),2,3),TT(p+'y',E[1][0],RK(E[1][1],1.3),2,3,o[2].id),
        Object.assign(TT(aid,'◆ '+A[0],{},3,1),{act:aid,desc:'새 액티브 기술 — 일반스킬 칸(E·F)에 넣어 쓸 수 있어요'}),TT(p+'z',E[2][0],E[2][1],3,5),
        TT(p+'w',E[3][0],RK(E[3][1],1.4),4,3,aid),
        TT(o[4].id,'★ '+o[4].name,RK(o[4].mods,3),5,1,p+'w')];
      return{name:br.name,nodes}})}}
buildTalents();
const ROW_REQ=[0,5,10,15,20,25];
function nodeAt(key,b,i){return TREES[key][b].nodes[i]}
function nodeById(key,id){for(const br of TREES[key])for(const n of br.nodes)if(n.id===id)return n;return null}
branchSpent=function(key,b){let s=0;TREES[key][b].nodes.forEach(n=>s+=rankOf(key,n.id));return s};
function treeSpent(key){let s=0;TREES[key].forEach((br,b)=>s+=branchSpent(key,b));return s}
learnState=function(key,b,i){const g=S.gens[key],n=nodeAt(key,b,i);if(!n)return{ok:false,why:''};const r=rankOf(key,n.id),max=n.max||5;
  if(r>=max)return{ok:false,why:'최고 랭크'};
  if(branchSpent(key,b)<ROW_REQ[n.row])return{ok:false,why:`이 계통에 ${ROW_REQ[n.row]}포인트 필요`};
  if(n.req){const q=nodeById(key,n.req);if(rankOf(key,n.req)<(q.max||5))return{ok:false,why:`「${q.name.replace(/^[◆★] /,'')}」 끝까지 필요`}}
  if(g.kp<1)return{ok:false,why:'스킬 포인트 1 필요'};return{ok:true}};
learn=function(key,b,i){if(!learnState(key,b,i).ok)return false;const g=S.gens[key],n=nodeAt(key,b,i);g.kp-=1;g.skills[n.id]=(g.skills[n.id]||0)+1;saveGame();return true};
resetSkills=function(key){const g=S.gens[key];g.kp+=treeSpent(key)+actSpent(key)+passSpent(key);g.skills={};g.ar={};g.pr={};g.nsl=null;saveGame()};

/* ---------- 일반스킬 칸: 기본 2개 + 특성 나무에서 배운 기술 중 골라 넣기 ---------- */
function nskChoices(key){const L=[];(NSK[key]||[]).forEach((s,i)=>L.push('b'+i));for(const id in TALENT_ACT)if(TALENT_ACT[id].gen===key&&rankOf(key,id)>0)L.push(id);return L}
function nskSlotId(key,i){const g=S.gens[key];const L=nskChoices(key);const v=g&&g.nsl&&g.nsl[i];return v&&L.includes(v)?v:'b'+i}
function nskDef(key,sid){if(sid[0]==='b')return NSK[key]&&NSK[key][+sid[1]];const T=TALENT_ACT[sid];return T&&Object.assign({k:'T_'+T.kind,name:T.name,ico:T.ico,cd:T.cd,P:T.P,desc:talActDesc(T)},{})}
function talActDesc(T){const P=T.P;return({nova:`주변(${P.r}) 적에게 피해${P.slow?'·감속':''}${P.burn?'·화상':''}`,chain:`적 ${P.n}명에게 번개처럼 튀는 피해`,volley:`적 ${P.n}명에게 동시에 쏨`,
  blink:P.back?'뒤로 물러나며 가까운 적에게 사격':'먼 적 곁으로 순간 이동해 벤다',barrier:`${P.r?'주변 아군':'자신'} 받는 피해 -${P.v}%${P.eva?` · 회피 +${P.eva}`:''} (${P.t}초)`,
  rally:`주변 아군${P.h?` 체력 ${P.h}% 회복`:''}${P.a?` 공격 +${P.a}%`:''}${P.acc?` 적중 +${P.acc}`:''}${P.spd?` 이동 +${P.spd}%`:''}`})[T.kind]||''}
function cycleNsk(key,i){const g=S.gens[key];const L=nskChoices(key);const other=nskSlotId(key,1-i);const cur=nskSlotId(key,i);
  let j=L.indexOf(cur);for(let t=0;t<L.length;t++){j=(j+1)%L.length;if(L[j]!==other)break}g.nsl=g.nsl||[null,null];g.nsl[i]=L[j];saveGame()}
nskOf=function(u,i){return u.team===0&&S.gens[u.gen]?nskDef(u.gen,nskSlotId(u.gen,i)):(NSK[u.gen]&&NSK[u.gen][i])};
const _actNameT=actName;actName=function(key,id){if(id==='n1'||id==='n2'){const d=nskDef(key,nskSlotId(key,+id[1]-1));return d?d.name:'-'}return _actNameT(key,id)};
const _actIconT=actIcon;actIcon=function(key,id,sz){if(id==='n1'||id==='n2'){const d=nskDef(key,nskSlotId(key,+id[1]-1));return d?skillIcon(d.ico,sz):''}return _actIconT(key,id,sz)};

/* 특성 기술의 효과 (useNsk 안에서 T_ 로 시작하는 종류) */
const _useNskT=useNsk;useNsk=function(u,i){const s=nskOf(u,i);if(!s||s.k.slice(0,2)!=='T_')return _useNskT(u,i);
  if(!u||u.dead||!u.isGen||W.over)return false;if(u.team===0&&!isOpen(u.gen,'n'+(i+1)))return false;if(nskLeft(u,i)>0)return false;
  const rk=u.team===0?actRank(u.gen,'n'+(i+1)):1,K=(1+.1*(rk-1))*(1+.03*(u.lv-1)),P=s.P,m={skill:true};
  const foes=()=>W.units.filter(e=>!e.dead&&e.team!==u.team),allies=()=>W.units.filter(a=>!a.dead&&a.team===u.team);let ok=true;
  switch(s.k){
    case'T_nova':{let n=0;if(!foes().some(e=>dist(e,u)<P.r)){ok=false;break}W.fx.push({k:'ring',x:u.x,y:u.y,t:0,c:'#ffd27a',r:P.r});W.fx.push({k:'spin',x:u.x,y:u.y-16,t:0,c:P.slow?'#bfeaff':null});
      foes().forEach(e=>{if(dist(e,u)<P.r){damage(u,e,P.d*K,m);n++;if(P.slow)addBuff(e,'spd',-P.slow,P.t||2,'tnova');if(P.burn){e.burnT=3;e.burnDps=u.atk*.15*K;e.burnSrc=u}}});ok=n>0;break}
    case'T_chain':{let t=nearestEnemy(u,260);if(!t){ok=false;break}const hit=new Set();let px=u.x,py=u.y-20;
      for(let j=0;j<P.n&&t;j++){hit.add(t);damage(u,t,P.d*K*(1-.1*j),m);W.fx.push({k:'slash',x:(px+t.x)/2,y:(py+t.y-18)/2,t:0});W.fx.push({k:'crit',x:t.x,y:t.y-18,t:0});px=t.x;py=t.y-18;
        const nx=foes().filter(e=>!hit.has(e)&&Math.hypot(e.x-t.x,e.y-t.y)<140).sort((a,b)=>dist(a,t)-dist(b,t))[0];t=nx}sfx('thunder');break}
    case'T_volley':{const L=foes().filter(e=>dist(e,u)<340).sort((a,b)=>dist(a,u)-dist(b,u)).slice(0,P.n);if(!L.length){ok=false;break}
      L.forEach((t,j)=>{W.projs.push({x:u.x,y:u.y-24,t:null,tx:t.x,ty:t.y-18,src:u,kind:P.p,spd:720,dmg:0,fake:true});
        W.delayed.push({t:Math.min(.5,dist(u,t)/720)+j*.05,f:()=>{if(t.dead)return;damage(u,t,P.d*K,m);if(P.slow)addBuff(t,'spd',-P.slow,2,'tvol')}})});break}
    case'T_blink':{if(P.back){const t=nearestEnemy(u,220);if(!t){ok=false;break}const [dx,dy]=dirTo(u,t);dashAlong(u,-dx,-dy,90);
        W.projs.push({x:u.x,y:u.y-24,t:null,tx:t.x,ty:t.y-18,src:u,kind:'arrow',spd:800,dmg:0,fake:true});W.delayed.push({t:.25,f:()=>{if(!t.dead)damage(u,t,P.d*K,m)}});break}
      const t=foes().filter(e=>dist(e,u)<280).sort((a,b)=>dist(b,u)-dist(a,u))[0];if(!t){ok=false;break}
      W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#cfe8ff',r:40});const a=Math.atan2(u.y-t.y,u.x-t.x);let x=t.x+Math.cos(a)*28,y=t.y+Math.sin(a)*22;if(!walkable(x,y)){x=t.x;y=t.y}u.x=x;u.y=y;
      damage(u,t,P.d*K,m);W.fx.push({k:'slash',x:t.x,y:t.y-14,t:0});break}
    case'T_barrier':{const L=P.r?allies().filter(a=>dist(a,u)<P.r):[u];L.forEach(a=>{addBuff(a,'dmgRed',P.v,P.t,'tbar');if(P.eva)addBuff(a,'eva',P.eva,P.t,'tbar')});
      W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#bfe4ff',r:P.r||50});W.fx.push({k:'aura',x:u.x,y:u.y,t:0,c:'#9fd0ff',follow:u,dur:P.t});break}
    case'T_rally':{const L=allies().filter(a=>dist(a,u)<P.r);L.forEach(a=>{if(P.h){healUnit(a,a.maxhp*P.h/100*Math.min(1.5,K));W.fx.push({k:'heal',x:a.x,y:a.y-20,t:0})}
        if(P.a)addBuff(a,'atkPct',P.a*Math.min(1.6,K),8,'trally');if(P.acc)addBuff(a,'acc',P.acc,8,'trally');if(P.spd)addBuff(a,'spd',P.spd,8,'trally')});
      W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:P.h?'#8dff9a':'#ffd27a',r:P.r});sfx(P.h?'heal':'buff');break}
  }
  if(!ok)return false;u.nAt=u.nAt||[0,0];u.nAt[i]=W.time+s.cd*(1-u.cdr/100);u.atkAnim=.3;if(u.team===0)pushText(u.x,u.y-80,s.name,'#d8ffd0',0);return true};
const _autoNskT=autoNsk;autoNsk=function(u){if(u.team!==0)return;for(let i=0;i<2;i++){const s=nskOf(u,i);if(!s||s.k.slice(0,2)!=='T_'||nskLeft(u,i)>0||!isOpen(u.gen,'n'+(i+1)))continue;
    const n=r=>enemiesNear(u,r);let go=false;switch(s.k){case'T_nova':go=W.units.filter(e=>!e.dead&&e.team!==u.team&&dist(e,u)<s.P.r).length>=2;break;case'T_chain':case'T_volley':go=n(300)>=2;break;case'T_blink':go=n(260)>=1;break;
      case'T_barrier':go=n(200)>=3||u.hp/u.maxhp<.5;break;case'T_rally':go=s.P.h?W.units.some(a=>!a.dead&&a.team===0&&dist(a,u)<s.P.r&&a.hp/a.maxhp<.7):n(260)>=3;break}
    if(go&&useNsk(u,i))return}
  _autoNskT(u)};
nskMax=function(u,i){const s=nskOf(u,i);return s?s.cd*(1-u.cdr/100):1};

/* ---------- 저장 데이터 이전: 새 특성 나무 ---------- */
function migrateTalents(s){if(!s||!s.gens)return s;if(s.talVer!==1){for(const k in s.gens){const g=s.gens[k];if(!g.stats)continue;
    const spentA=(()=>{let t=0;for(const id in (g.ar||{}))for(let j=0;j<g.ar[id];j++)t+=(ACT_BY[id]&&ACT_BY[id].cost[j])||0;return t})();
    const spentP=(()=>{let t=0;for(const i in (g.pr||{}))for(let j=0;j<g.pr[i];j++)t+=PASS_COST[j];return t})();
    g.skills={};g.nsl=null;g.kp=Math.max(0,(g.lv-1)*SKILL_PTS_PER_LV-spentA-spentP)}s.talVer=1}return s}
const _migrateT=migrate;migrate=function(s){return migrateTalents(_migrateT(s))};
const _newSaveT=newSave;newSave=function(){const s=_newSaveT();s.talVer=1;return s};
if(typeof S!=='undefined'&&S){migrateTalents(S);saveGame()}

/* ---------- 화면: 특성 나무 ---------- */
function talentTreeHTML(k){
  return`<div class="ttree">${TREES[k].map((br,b)=>{const sp=branchSpent(k,b);let rows='';
    for(let row=0;row<6;row++){const cells=br.nodes.map((n,i)=>[n,i]).filter(([n])=>n.row===row);
      rows+=`<div class="trow ${sp>=ROW_REQ[row]?'':'locked'}"><span class="treq">${ROW_REQ[row]}</span>${cells.map(([n,i])=>{const r=rankOf(k,n.id),ls=learnState(k,b,i);
        const q=n.req?nodeById(k,n.req):null;
        return`<button class="tnode ${r?'has':''} ${r>=(n.max||5)?'full':''} ${ls.ok?'can':''} ${n.act?'act':''} ${n.row===5?'cap':''}" data-act="learn" data-b="${b}" data-t="${i}" title="${esc(ls.why||'')}">
          ${n.act?skillIcon(TALENT_ACT[n.act].ico,26):''}<b>${esc(n.name)}</b><span class="rk">${r}/${n.max||5}</span>
          <small>${n.act?esc(talActDesc(TALENT_ACT[n.act]))+` · 재사용 ${TALENT_ACT[n.act].cd}초`:esc(n.desc)}</small>${q?`<em>↑ ${esc(q.name.replace(/^[◆★] /,''))}</em>`:''}</button>`}).join('')}</div>`}
    return`<div class="tbranch"><div class="bh">${esc(br.name)} <small>${sp}pt</small></div>${rows}</div>`}).join('')}</div>`}

/* ---------- 나무 모양 화면 (와우식: 맨 위부터 아래로 가지치기) ---------- */
const TPOS=[[0,1],[0,2],[1,0],[1,3],[2,2],[2,0],[3,1],[3,3],[4,1],[5,1]]; // 칸 순서 i → [줄, 열]
const MOD_ICO={atkPct:'cleave',atk:'cleave',crit:'slash',critDmg:'blueslash',aspd:'frenzy',acc:'eagle',armorPen:'pierce',lifesteal:'lotus',execute:'crescent',
  skillDmg:'storm',skill2Dmg:'dance',burn:'inferno',splashPct:'foxfire',rangePct:'wind',hp:'guard',hpPct:'guard',def:'ironwall',dmgRed:'royalshield',eva:'decoy',
  regen:'sanct',counter:'spin',lowHpRed:'hold',spd:'speed',cdr:'maze',ultCdr:'horn',squadAtk:'ord_charge',squadHp:'oath',squadDef:'ironwall',squadAcc:'follow',
  squadEva:'retreat',squadSpd:'retreat',allAtk:'anthem',allAcc:'eagle',healBonus:'song',killHeal:'petal',expBonus:'auto',goldBonus:'auto',squadRegen:'sanct'};
const CAP_ICO=k=>k+'_true';
function nodeIcon(k,n,sz){if(n.act)return skillIcon(TALENT_ACT[n.act].ico,sz);if(n.row===5)return skillIcon(CAP_ICO(k),sz);const key=Object.keys(n.mods||{})[0];return skillIcon(MOD_ICO[key]||'auto',sz)}
talentTreeHTML=function(k){const S2=58,IC=44;const sel=CT.tsel&&CT.tsel.k===k?CT.tsel:null;
  const branches=TREES[k].map((br,b)=>{const sp=branchSpent(k,b);let cells='',arrows='';
    br.nodes.forEach((n,i)=>{const [r,c]=TPOS[i]||[n.row,0];const rk=rankOf(k,n.id),mx=n.max||5,ls=learnState(k,b,i);
      const st=rk>=mx?'full':rk?'has':ls.ok?'can':(sp>=ROW_REQ[n.row]&&!n.req)||(n.req&&ls.ok)?'open':'lock';
      cells+=`<button class="tn2 ${st} ${n.act?'act':''} ${n.row===5?'cap':''} ${sel&&sel.b===b&&sel.i===i?'sel':''}" style="left:${c*S2}px;top:${r*S2}px" data-act="learn" data-b="${b}" data-t="${i}" title="${esc(n.name.replace(/^[◆★] /,''))} ${rk}/${mx}">${nodeIcon(k,n,IC-6)}<span class="rb">${rk}/${mx}</span></button>`;
      if(n.req){const pi=br.nodes.findIndex(x=>x.id===n.req);const [pr,pc]=TPOS[pi];const pq=br.nodes[pi];const on=rankOf(k,pq.id)>=(pq.max||5);
        arrows+=`<i class="tarw ${on?'on':''}" style="left:${pc*S2+IC/2-3}px;top:${pr*S2+IC}px;height:${(r-pr)*S2-IC}px"></i>`}});
    return`<div class="tbr2"><div class="bh"><b>${esc(br.name)}</b> <span>${sp}pt</span></div><div class="tgrid" style="width:${4*S2-14}px;height:${6*S2-14}px">${arrows}${cells}</div></div>`}).join('');
  let info='<div class="tinfo dim small">칸을 누르면 배우고, 설명이 여기에 나와요. 노란 칸 = 지금 배울 수 있음</div>';
  if(sel){const n=nodeAt(k,sel.b,sel.i);if(n){const rk=rankOf(k,n.id),mx=n.max||5,ls=learnState(k,sel.b,sel.i),q=n.req?nodeById(k,n.req):null;
    info=`<div class="tinfo">${nodeIcon(k,n,40)}<span><b>${esc(n.name)}</b> <span class="rk">랭크 ${rk}/${mx}</span> <span class="dim small">${TREES[k][sel.b].name} · ${n.row+1}째 줄${ROW_REQ[n.row]?` (계통 ${ROW_REQ[n.row]}pt 필요)`:''}${q?` · 선행: ${esc(q.name.replace(/^[◆★] /,''))}`:''}</span>
      <small>${n.act?esc(talActDesc(TALENT_ACT[n.act]))+` · 재사용 ${TALENT_ACT[n.act].cd}초 · 배우면 일반스킬 칸(E·F)에 넣을 수 있어요`:esc(n.desc)}</small>${!ls.ok&&rk<mx?`<em>${esc(ls.why)}</em>`:''}</span>
      ${rk<mx?`<button class="mini ${ls.ok?'go':''}" data-act="learn" data-b="${sel.b}" data-t="${sel.i}" ${ls.ok?'':'disabled'}>배우기 (1pt)</button>`:''}</div>`}}
  return`<div class="ttree2">${branches}</div>${info}`};
