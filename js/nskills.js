/* =====================================================================
   일반스킬 1·2 — 짧은 재사용, 약한 위력의 누르는 기술 (단축키 E · F)
   레벨이 되면 열리고, 스킬 포인트로 승급(랭크마다 피해·효과 +10%)
   ===================================================================== */
const NSK={
  leon:   [{k:'claw',  name:'곰 할퀴기',   ico:'cleave', cd:5, desc:'주변 적을 할퀴어 작은 범위 피해'},
           {k:'roar',  name:'곰의 포효',   ico:'horn',   cd:9, desc:'주변 아군 공격력 +10% (6초) · 주변(160) 적을 도발해 3초 동안 나만 공격하게 함'}],
  sera:   [{k:'jab',   name:'빠른 찌르기', ico:'slash',  cd:4, desc:'가까운 적 하나를 빠르게 찌름'},
           {k:'gust',  name:'바람 베기',   ico:'charge', cd:7, desc:'앞으로 짧게 파고들며 벤다'}],
  yeonhwa:[{k:'orb',   name:'여우불 구슬', ico:'foxfire',cd:5, desc:'적 하나에 여우불 — 피해와 화상'},
           {k:'fanw',  name:'부채 바람',   ico:'wind',   cd:8, desc:'적이 모인 곳에 작은 바람 — 피해와 감속'}],
  hayun:  [{k:'aim',   name:'겨눔 사격',   ico:'pierce', cd:5, desc:'먼 적 하나를 겨눠 쏜다'},
           {k:'trap',  name:'덫 놓기',     ico:'hold',   cd:9, desc:'가까운 적들 발을 묶음 — 피해와 감속'}],
  yul:    [{k:'mend',  name:'치유의 음',   ico:'sanct',  cd:7, desc:'주변 아군 체력 6% 회복'},
           {k:'sharp', name:'날카로운 음', ico:'echo',   cd:6, desc:'적 하나에 소리 칼날 — 받는 피해 증가'}],
  seolhwa:[{k:'petalc',name:'꽃잎 베기',   ico:'petal',  cd:5, desc:'주변 적을 꽃잎처럼 벤다'},
           {k:'plumj', name:'매화 찌르기', ico:'crescent',cd:4, desc:'가까운 적 하나를 깊게 찌름'}],
  wolha:  [{k:'fclaw', name:'여우 손톱',   ico:'decoy',  cd:4, desc:'적 하나를 할퀴고 체력을 조금 빨아들임'},
           {k:'wink',  name:'유혹의 눈짓', ico:'charm',  cd:9, desc:'적 하나를 1.5초 홀림'}],
  elia:   [{k:'icea',  name:'얼음 화살',   ico:'frost',  cd:5, desc:'적 하나에 얼음 — 피해와 감속'},
           {k:'fward', name:'서리 결계',   ico:'royalshield',cd:9, desc:'주변 아군 받는 피해 -15% (4초)'}],
  kasha:  [{k:'thrust',name:'찌르기',      ico:'pierce', cd:4, desc:'창으로 앞의 적 둘을 꿰뚫음'},
           {k:'sweep', name:'창 휘두르기', ico:'spin',   cd:6, desc:'주변 적을 창대로 쓸어 침'}],
};
ACT_OPEN.unshift({id:'n1',name:'일반스킬 1',key:'E',lv:1,max:5,cost:[1,2,3,4],per:'피해·효과 +10%'},
                 {id:'n2',name:'일반스킬 2',key:'F',lv:3,max:5,cost:[1,2,3,4],per:'피해·효과 +10%'});
ACT_OPEN.forEach(a=>ACT_BY[a.id]=a);
const _isOpenN=isOpen;isOpen=function(key,id){if(id==='n1'||id==='n2'){const g=S.gens[key];return !!(g&&NSK[key]&&g.lv>=ACT_BY[id].lv)}return _isOpenN(key,id)};
const _actNameN=actName;actName=function(key,id){if(id==='n1'||id==='n2')return NSK[key]?NSK[key][+id[1]-1].name:'-';return _actNameN(key,id)};
const _actIconN=actIcon;actIcon=function(key,id,sz){if(id==='n1'||id==='n2')return NSK[key]?skillIcon(NSK[key][+id[1]-1].ico,sz):'';return _actIconN(key,id,sz)};
const _actRowsN=actRows;actRows=function(k){return _actRowsN(k).replace(/재사용 undefined초/g,'')};
function nskOf(u,i){return NSK[u.gen]&&NSK[u.gen][i]}
function nskLeft(u,i){return Math.max(0,((u.nAt&&u.nAt[i])||0)-W.time)}
function nskMax(u,i){const s=nskOf(u,i);return s?s.cd*(1-u.cdr/100):1}
function useNsk(u,i){
  if(!u||u.dead||!u.isGen||W.over)return false;const s=nskOf(u,i);if(!s)return false;
  if(u.team===0&&!isOpen(u.gen,'n'+(i+1))){if(u===ctrlGen())toast(`${ACT_BY['n'+(i+1)].name}은 Lv${ACT_BY['n'+(i+1)].lv}에 열려요`);return false}
  if(nskLeft(u,i)>0)return false;
  const rk=u.team===0?actRank(u.gen,'n'+(i+1)):1,P=(1+.1*(rk-1))*(1+.03*(u.lv-1)),m={skill:true};
  const foes=()=>W.units.filter(e=>!e.dead&&e.team!==u.team),allies=()=>W.units.filter(a=>!a.dead&&a.team===u.team);
  const near=r=>nearestEnemy(u,r);let done=true;
  const hit1=(t,d)=>{damage(u,t,d*P,m);W.fx.push({k:'crit',x:t.x,y:t.y-18,t:0})};
  const ring=(x,y,r,c)=>W.fx.push({k:'ring',x,y,t:0,c,r});
  switch(s.k){
    case'claw':case'petalc':case'sweep':{const R=s.k==='sweep'?80:72;ring(u.x,u.y,R,s.k==='petalc'?'#ff9ccf':'#e8c48a');W.fx.push({k:'swing',x:u.x,y:u.y-18,a:0,t:0,team:u.team});
      let n=0;foes().forEach(e=>{if(dist(e,u)<R){damage(u,e,(s.k==='claw'?40:34)*P,m);n++}});done=n>0;break}
    case'jab':case'plumj':case'fclaw':{const t=near(s.k==='jab'?90:80);if(!t){done=false;break}hit1(t,s.k==='plumj'?62:s.k==='jab'?55:45);if(s.k==='fclaw')healUnit(u,u.maxhp*.03*P);break}
    case'gust':case'thrust':{const t=near(200);if(!t){done=false;break}const [dx,dy]=dirTo(u,t);setFace(u,dx,dy);
      const ax=u.x,ay=u.y;let bx=ax+dx*(s.k==='gust'?90:110),by=ay+dy*(s.k==='gust'?90:110);
      if(s.k==='gust'){const r=dashAlong(u,dx,dy,90);bx=r[2];by=r[3]}
      W.fx.push({k:'slash',x:(ax+bx)/2,y:(ay+by)/2-14,t:0});let n=0;foes().forEach(e=>{if(n<(s.k==='thrust'?2:4)&&onSeg(e,ax,ay,bx,by,32)){damage(u,e,(s.k==='gust'?40:48)*P,m);n++}});break}
    case'orb':case'aim':case'sharp':case'icea':{const t=near(s.k==='aim'?400:300);if(!t){done=false;break}
      W.projs.push({x:u.x,y:u.y-24,t:null,tx:t.x,ty:t.y-18,src:u,kind:s.k==='aim'?'arrow':'orb',spd:700,dmg:0,fake:true});
      W.delayed.push({t:Math.min(.5,dist(u,t)/700),f:()=>{if(t.dead)return;hit1(t,s.k==='aim'?60:s.k==='sharp'?36:44);
        if(s.k==='orb'){t.burnT=3;t.burnDps=u.atk*.15*P;t.burnSrc=u}if(s.k==='icea')addBuff(t,'spd',-30,2.5,'nski');if(s.k==='sharp')addBuff(t,'vuln',10*P,4,'nskv')}});break}
    case'fanw':case'trap':{const [b]=s.k==='fanw'?bestCluster(u,280,80):[near(160)];const t=b||near(280);if(!t){done=false;break}ring(t.x,t.y,80,s.k==='fanw'?'#ffe28a':'#c9a26a');
      foes().forEach(e=>{if(dist(e,t)<80){damage(u,e,(s.k==='fanw'?28:24)*P,m);addBuff(e,'spd',-35,s.k==='trap'?3:2,'nsks')}});break}
    case'roar':ring(u.x,u.y-10,160,'#ffb05a');allies().forEach(a=>{if(dist(a,u)<160)addBuff(a,'atkPct',10*P,6,'nskr')});if(typeof taunt==='function'&&u.team===0){let n=0;for(const e of W.units)if(!e.dead&&e.team===1&&dist(e,u)<160){taunt(u,e,3);n++}if(n)pushText(u.x,u.y-62,'도발','#ffb07a',0)}break;
    case'mend':ring(u.x,u.y-10,150,'#8dff9a');allies().forEach(a=>{if(dist(a,u)<150){healUnit(a,a.maxhp*.06*P);W.fx.push({k:'heal',x:a.x,y:a.y-20,t:0})}});sfx('heal');break;
    case'fward':ring(u.x,u.y-10,150,'#bfeaff');allies().forEach(a=>{if(dist(a,u)<150)addBuff(a,'dmgRed',15*Math.min(1.6,P),4,'nskf')});break;
    case'wink':{const t=foes().filter(e=>!e.boss&&dist(e,u)<220).sort((a,b)=>dist(a,u)-dist(b,u))[0];if(!t){done=false;break}t.charmT=1.5*Math.min(1.5,P);t.target=null;ring(t.x,t.y-10,30,'#ff6ad5');break}
  }
  if(!done)return false;u.nAt=u.nAt||[0,0];u.nAt[i]=W.time+nskMax(u,i);u.atkAnim=.3;sfx('hit');
  if(u.team===0)pushText(u.x,u.y-80,s.name,'#d8ffd0',0);return true}
function autoNsk(u){if(u.team!==0)return;for(let i=0;i<2;i++){const s=nskOf(u,i);if(!s||nskLeft(u,i)>0||!isOpen(u.gen,'n'+(i+1)))continue;if(s.k.slice(0,2)==='T_')continue;
  const n=r=>enemiesNear(u,r);let go=false;
  switch(s.k){case'claw':case'petalc':case'sweep':go=n(75)>=1;break;case'roar':case'fward':go=n(180)>=2;break;
    case'mend':go=W.units.some(a=>!a.dead&&a.team===0&&dist(a,u)<150&&a.hp/a.maxhp<.8);break;case'wink':go=n(200)>=2;break;
    default:go=n(s.k==='aim'?380:280)>=1}
  if(go&&useNsk(u,i))break}}
const _genAutoN=genAutoAbilities;genAutoAbilities=function(u,mode='all'){_genAutoN(u,mode);if(mode!=='none'&&u.team===0)autoNsk(u)};

/* HUD: 일반스킬 버튼 (E · F) */
function nskHud(C,lo){for(let i=0;i<2;i++){const id='n'+(i+1),s=nskOf(C,i),b=$(id+'Btn');if(!b)continue;b.classList.toggle('hidden',!s);if(!s)continue;
  const key=C.gen+(lo?1:0);if($(id+'Name').dataset.k!==key){$(id+'Name').dataset.k=key;$(id+'Name').innerHTML=skillIcon(s.ico,lo?18:24);$(id+'Nm').textContent=s.name}
  const op=isOpen(C.gen,id);b.classList.toggle('off',!op);orbCd(id,nskLeft(C,i),nskMax(C,i),op)}}
['n1','n2'].forEach((id,i)=>{const b=$(id+'Btn');if(b)b.addEventListener('pointerdown',e=>{e.stopPropagation();if(!W||W.over)return;useNsk(ctrlGen(),i)})});
addEventListener('keydown',e=>{if(typeof dialogOpen!=='undefined'&&dialogOpen)return;if(typeof scene!=='undefined'&&scene!=='battle')return;if(!W||W.over)return;
  if(e.code==='KeyE'){useNsk(ctrlGen(),0);e.preventDefault()}if(e.code==='KeyF'){useNsk(ctrlGen(),1);e.preventDefault()}});
