"use strict";
/* =====================================================================
   스킬 개편 v2 (2026-11-29)
   · 필살기 2 (Q) 추가
   · 궁극기: 스킬 트리에서 분리 → 레벨로 해금 (궁극기1 Lv5 · 궁극기2 Lv15 · 궁극기 진 Lv25)
   · 스킬 트리 새로 구성 (5단계 = 계통 완성 특성)
   · 적중 / 회피 도입 (병종 · 종족별 기본값, 특성 · 트리 · 장비 · 숙련으로 상승)
   ===================================================================== */

/* ---------- 적중(acc) · 회피(eva) 기본값 ----------
   명중 확률 = 공격자 적중 − 대상 회피 (25% ~ 98%). 필살기·궁극기·화상은 반드시 맞아요. */
const ACC_EVA={
  // 아군 · 인간 병종
  sword:[86,6],archer:[82,8],xbow:[85,6],mage:[90,3],cav:[85,10],priest:[80,5],heavy:[82,0],banner:[85,5],cannon:[74,0],
  // 1막 몬스터
  gob:[80,10],slime:[84,0],wolf:[85,16],direwolf:[85,12],hobgob:[78,3],bat:[82,30],eye:[86,10],imp:[85,14],skel:[82,5],
  garcher:[78,10],gshaman:[85,8],gspear:[82,8],oneeye:[78,0],gbomb:[74,8],
  // 2막 수적 · 늪
  p_sword:[84,10],p_harpoon:[84,8],p_archer:[80,12],p_net:[80,8],p_axe:[78,3],p_shaman:[80,8],p_hook:[82,10],
  leech:[86,0],ghost:[86,25],toad:[82,3],viper:[88,24],ocrab:[80,0],imugi:[92,5],
};
for(const c in ACC_EVA)if(CLS[c]){CLS[c].acc=ACC_EVA[c][0];CLS[c].eva=ACC_EVA[c][1]}
// 장수: 기본 적중이 높고, 장비로 크게 올릴 수 있어요
const GEN_AE={leon:[94,6],sera:[95,10],yeonhwa:[96,8],hayun:[97,12],yul:[95,8],seolhwa:[95,15],wolha:[96,15],elia:[95,8],kasha:[95,6]};
for(const k in GEN_AE)if(GEN[k]){GEN[k].acc=GEN_AE[k][0];GEN[k].eva=GEN_AE[k][1]}
function hitChance(src,t){
  if(bv(t,'spd')<=-70||t.frozen>0)return 98;                 // 잠들거나 얼거나 묶인 적은 피하지 못해요
  const a=(src.acc||85)+bv(src,'acc'),e=(t.eva||0)+bv(t,'eva');
  return Math.max(25,Math.min(98,a-e));
}
function missFx(src,t){if(!(src.isGen||t.isGen||src.boss||t.boss)&&Math.random()>.35)return;
  pushText(t.x+(Math.random()*16-8),t.y-46,'빗나감','#b8c4d6',0)}

/* ---------- 장비: 적중 · 회피 ---------- */
const W_ACC={gsword:1,sword:2,fan:1,spear:2,polearm:1,bow:3,dagger:3,flute:1,brush:1};
for(const id in ITEMS){const it=ITEMS[id];
  if(it.slot==='weapon'&&W_ACC[it.type]!==undefined){const g=it.grade;
    it.mods.acc=(it.mods.acc||0)+W_ACC[it.type]*Math.min(g,3)+(g>=4?(g===5?8:4)+(it.type==='bow'?2:0):0)}
  if(it.slot==='armor'&&it.type==='leather')it.mods.eva=(it.mods.eva||0)+it.grade;
  if(it.slot==='armor'&&it.type==='light')it.mods.eva=(it.mods.eva||0)+Math.ceil(it.grade/2);
}
Object.assign(ITEMS,{
  r_hawk:{name:'매 깃털 부적',slot:'acc',grade:2,price:900,mods:{acc:8}},
  r_crow:{name:'삼족오 구슬',slot:'acc',grade:3,price:1600,mods:{acc:12,crit:3}},
  r_mist:{name:'안개 비단 띠',slot:'acc',grade:2,price:900,mods:{eva:6}},
  r_moon:{name:'달그림자 노리개',slot:'acc',grade:3,price:1500,mods:{eva:8,spd:4}},
});
Object.assign(MOD_NAME,{acc:'적중',eva:'회피',squadAcc:'부대 적중',squadEva:'부대 회피',allAcc:'모든 아군 적중',
  skill2Dmg:'필살기2 피해 %',ultCdr:'궁극기 재사용 -%',killHeal:'처치 시 체력 회복 %',armorPen:'방어 관통 %',
  burn:'화상 %',splashPct:'폭발 범위 %',execute:'빈사 적 추가 피해 %',counter:'반격 확률 %',lowHpRed:'위기 시 받는 피해 -%',
  squadAtk:'부대 공격력 %',squadHp:'부대 체력 %',squadDef:'부대 방어력 %',squadSpd:'부대 이동속도 %',allAtk:'모든 아군 공격력 %',
  healBonus:'치유량 %',goldBonus:'금화 %',expBonus:'경험치 %',regen:'초당 체력 회복 %',lifesteal:'흡혈 %',rangePct:'사거리 %',
  cdr:'재사용 대기 감소 %',dmgRed:'받는 피해 감소 %',skillDmg:'필살기 피해 %',critDmg:'치명타 피해 %'});

/* ---------- 특성(스탯): 집중 추가 · 민첩에 회피 ---------- */
STATS.find(s=>s.k==='agi').mods={aspd:1,spd:.5,eva:.4};STATS.find(s=>s.k==='agi').desc='공격속도 +1%, 이동속도 +0.5%, 회피 +0.4';
if(!STATS.find(s=>s.k==='foc'))STATS.push({k:'foc',name:'집중',desc:'적중 +1, 치명타 확률 +0.3%',mods:{acc:1,crit:.3}});
if(!STATS.find(s=>s.k==='eye'))STATS.push({k:'eye',name:'눈썰미',desc:'공격 사거리 +1.5% (원거리 장수만)',mods:{rangePct:1.5},ranged:true});

/* ---------- 필살기 2 ---------- */
const SKILL2={
  leon:{k:'bearslam',name:'곰발 내려찍기',cd:12,desc:'앞을 내려찍어 범위 피해 + 1.2초 기절'},
  sera:{k:'dashstab',name:'번개 찌르기',cd:11,desc:'번개처럼 앞으로 돌진하며 길 위의 적을 모두 찌름'},
  yeonhwa:{k:'talisman',name:'여우 부적',cd:13,desc:'적이 몰린 곳에 부적을 붙여 6초간 받는 피해 +20%·감속'},
  hayun:{k:'arrowstorm',name:'화살 폭풍',cd:11,desc:'적이 몰린 곳에 3.5초간 화살 폭풍을 퍼부음'},
  yul:{k:'tempo',name:'북돋움 가락',cd:14,desc:'주변 아군 8초간 공격력 +15%, 적중 +10'},
  seolhwa:{k:'blink',name:'매화 순보',cd:10,desc:'멀리 있는 적 곁으로 순간이동해 주위를 벰'},
  wolha:{k:'scent',name:'홀림 향',cd:14,desc:'가까운 적 3명을 2.5초간 홀려 같은 편을 치게 함'},
  elia:{k:'frostguard',name:'서리 방패',cd:15,desc:'주변 아군 받는 피해 -20%(5초), 가까운 적 얼림 피해·감속'},
  kasha:{k:'spearrush',name:'창 돌진',cd:12,desc:'창을 앞세워 돌진, 길 위의 적에게 피해 + 밀쳐냄'},
};
for(const k in SKILL2)if(GEN[k]){GEN[k].skill2=SKILL2[k].k;GEN[k].skill2Name=SKILL2[k].name;GEN[k].skill2Cd=SKILL2[k].cd}
Object.assign(SICON,{bearslam:SICON.guard,dashstab:SICON.charge,talisman:SICON.maze,pierceshot:SICON.eagle,arrowstorm:SICON.arrowrain,tempo:SICON.anthem,
  frostguard:XICON.royalshield===undefined?SICON.guard:SICON.guard,spearrush:SICON.pierce});
var NICON={bearslam:0,dashstab:1,talisman:2,arrowstorm:3,tempo:4,blink:5,scent:6,frostguard:7,spearrush:8,leon_true:9,sera_true:10,yeonhwa_true:11,hayun_true:12,yul_true:13,seolhwa_true:14,wolha_true:15,elia_true:16,kasha_true:17};
Object.assign(XICON,{blink:XICON.lotus,scent:XICON.decoy,frostguard:XICON.royalshield});
const faceDir=u=>({right:[1,0],left:[-1,0],up:[0,-1],down:[0,1]}[u.face]||[0,1]);
function dirTo(u,t){if(!t)return faceDir(u);const d=dist(u,t)||1;return[(t.x-u.x)/d,(t.y-u.y)/d]}
function dashAlong(u,dx,dy,len){let x=u.x,y=u.y;for(let s=0;s<len;s+=8){const nx=x+dx*8,ny=y+dy*8;if(!walkable(nx,ny))break;x=nx;y=ny}
  const sx=u.x,sy=u.y;u.x=x;u.y=y;return[sx,sy,x,y]}
function onSeg(e,ax,ay,bx,by,w){const vx=bx-ax,vy=by-ay,L=Math.hypot(vx,vy)||1;const t=((e.x-ax)*vx+(e.y-ay)*vy)/(L*L);if(t<-.05||t>1.05)return false;
  const px=ax+vx*t,py=ay+vy*t;return Math.hypot(e.x-px,e.y-py)<w}
function enemiesNearPt(x,y,r,team){let n=0;for(const e of W.units)if(!e.dead&&e.team!==team&&Math.hypot(e.x-x,e.y-y)<r)n++;return n}
function skill2Left(u){return Math.max(0,(u.s2At||0)-W.time)}
function skill2Max(u){const G=GEN[u.gen];return G.skill2Cd*(1-u.cdr/100)}
function spFx(s,row,x,y,sz,dur,o){W.fx.push(Object.assign({k:'sp',s,row,x,y,sz,dur,t:0},o||{}))}
function useSkill2(u){
  if(!u||u.dead||!u.isGen||W.over)return false;const G=GEN[u.gen];if(!G.skill2||skill2Left(u)>0)return false;
  u.s2At=W.time+skill2Max(u);u.skillAnim=.55;sfx('skill');{const f={arrowstorm:'arrowrain',dashstab:'thunder',talisman:'fox',tempo:'buff',scent:'fox',spearrush:'hit'}[G.skill2];if(f)setTimeout(()=>sfx(f),200)}W.shake=.3;
  const sd=(1+.04*(u.lv-1)),m={skill:true,mult:1+(u.skill2Dmg||0)/100};const foes=()=>W.units.filter(e=>!e.dead&&e.team!==u.team);
  pushText(u.x,u.y-92,G.skill2Name+'!','#aef0ff',0);let hit=0;
  switch(G.skill2){
    case'bearslam':{const [dx,dy]=dirTo(u,nearestEnemy(u,140));const cx=u.x+dx*40,cy=u.y+dy*32;
      spFx('fx_a',0,cx,cy-24,200,.45,{a:.6});W.fx.push({k:'ring',x:cx,y:cy,t:0,c:'#d9a066',r:95});
      for(const e of foes())if(Math.hypot(e.x-cx,e.y-cy)<95){damage(u,e,95*sd,m);if(!e.boss){addBuff(e,'spd',-95,1.2,'stun');addBuff(e,'aspd',-95,1.2,'stun')}hit++}break}
    case'dashstab':case'spearrush':{const t=nearestEnemy(u,260);const [dx,dy]=dirTo(u,t);setFace(u,dx,dy);const len=G.skill2==='spearrush'?175:150;
      const [ax,ay,bx,by]=dashAlong(u,dx,dy,len);spFx(G.skill2==='spearrush'?'fx_b':'fx_a',G.skill2==='spearrush'?3:1,(ax+bx)/2,(ay+by)/2-18,Math.max(150,Math.hypot(bx-ax,by-ay)*1.5),.45,{rot:Math.atan2(by-ay,bx-ax)});
      W.fx.push({k:'ring',x:bx,y:by-8,t:0,c:G.skill2==='spearrush'?'#ff7a5a':'#bfe4ff',r:70});
      for(const e of foes())if(onSeg(e,ax,ay,bx,by,40)){damage(u,e,(G.skill2==='spearrush'?100:85)*sd,m);hit++;
        if(G.skill2==='spearrush'&&!e.boss){const nx=e.x+dy*0+dx*30,ny=e.y+dy*30;if(walkable(nx,ny)){e.x=nx;e.y=ny}}}break}
    case'talisman':{const [b]=bestCluster(u,300,110);const cx=b?b.x:u.x+faceDir(u)[0]*120,cy=b?b.y:u.y+faceDir(u)[1]*100;
      spFx('fx_a',2,cx,cy-30,250,.9);W.fx.push({k:'ring',x:cx,y:cy,t:0,c:'#ffd27a',r:120});
      for(const e of foes())if(Math.hypot(e.x-cx,e.y-cy)<115){damage(u,e,40*sd,m);addBuff(e,'vuln',20,6,'talisman');addBuff(e,'spd',-20,6,'talisman');hit++}break}
    case'pierceshot':{const t=nearestEnemy(u,420);const [dx,dy]=dirTo(u,t);setFace(u,dx,dy);const bx=u.x+dx*420,by=u.y+dy*420;
      W.projs.push({x:u.x,y:u.y-24,t:null,tx:bx,ty:by-18,src:u,kind:'arrow',spd:900,dmg:0,fake:true});
      for(const e of foes())if(onSeg(e,u.x,u.y,bx,by,30)){damage(u,e,150*sd,m);hit++}break}
    case'arrowstorm':{const [b]=bestCluster(u,360,110);const t=nearestEnemy(u,380);const cx=b?b.x:(t?t.x:u.x+faceDir(u)[0]*150),cy=b?b.y:(t?t.y:u.y+faceDir(u)[1]*120);
      W.zones.push({kind:'inferno',arrow:true,x:cx,y:cy,r:105,t:3.5,team:u.team,v:atkOf(u)*.8*(1+(u.skill2Dmg||0)/100)*(1+(u.skillDmg||0)/100),src:u});
      spFx('fx_a',3,cx,cy-50,270,3.5,{loop:true});W.fx.push({k:'ring',x:cx,y:cy,t:0,c:'#ffe9a0',r:110});hit=enemiesNearPt(cx,cy,105,u.team);break}
    case'tempo':W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#ffe27a',r:200});
      for(const a of W.units)if(!a.dead&&a.team===u.team&&dist(a,u)<200){addBuff(a,'atkPct',15*(1+(u.skillDmg||0)/200),8,'tempo');addBuff(a,'acc',10,8,'tempo');hit++}break;
    case'blink':{const L=foes().filter(e=>dist(e,u)<250).sort((a,b)=>dist(b,u)-dist(a,u));const t=L[0];
      if(t){const ang=Math.atan2(u.y-t.y,u.x-t.x);let x=t.x+Math.cos(ang)*30,y=t.y+Math.sin(ang)*24;if(!walkable(x,y)){x=t.x;y=t.y}
        spFx('fx_b',0,u.x,u.y-26,120,.45);u.x=x;u.y=y;}
      spFx('fx_b',0,u.x,u.y-26,200,.55);W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#ff9ccf',r:85});
      for(const e of foes())if(dist(e,u)<85){damage(u,e,110*sd,m);hit++}break}
    case'scent':{const L=foes().filter(e=>!e.boss&&dist(e,u)<220).sort((a,b)=>dist(a,u)-dist(b,u)).slice(0,3);
      spFx('fx_b',1,u.x,u.y-14,340,1,{sy:.7,a:.6});
      L.forEach(e=>{e.charmT=2.5+(u.skill2Dmg||0)/40;e.target=null;damage(u,e,30*sd,m);W.fx.push({k:'ring',x:e.x,y:e.y-10,t:0,c:'#ff6ad5',r:30});hit++});break}
    case'frostguard':spFx('fx_b',2,u.x,u.y-26,170,1.1,{follow:u,oy:-26,a:.45});W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#bfeaff',r:160});
      for(const a of W.units)if(!a.dead&&a.team===u.team&&dist(a,u)<160)addBuff(a,'dmgRed',20,5,'fguard');
      for(const e of foes())if(dist(e,u)<120){damage(u,e,50*sd,m);addBuff(e,'spd',-40,3,'chill');hit++}break;
  }
  if(u.team===0)W.maxSkillHit[u.gen]=Math.max(W.maxSkillHit[u.gen]||0,hit);
  return true;
}
function autoSkill2(u){const G=GEN[u.gen];if(!G||!G.skill2||skill2Left(u)>0)return;
  const n=r=>enemiesNear(u,r);let go=false;
  switch(G.skill2){
    case'bearslam':go=n(110)>=2;break;case'dashstab':case'spearrush':go=!!nearestEnemy(u,170)&&n(260)>=2;break;
    case'talisman':go=n(300)>=3;break;case'pierceshot':go=!!nearestEnemy(u,400);break;case'arrowstorm':go=n(360)>=2;break;case'tempo':go=n(260)>=3;break;
    case'blink':go=!!nearestEnemy(u,240)&&u.hp/u.maxhp>.4;break;case'scent':go=n(220)>=3;break;case'frostguard':go=n(130)>=2||(u.hp/u.maxhp<.5&&n(200)>=1);break;}
  if(go)useSkill2(u)}

/* ---------- 궁극기: 레벨 해금 ---------- */
const ULT_UNLOCK=[12,35,60];
const GEN_ULTS={leon:['frenzy','horn','leon_true'],sera:['dance','charge','sera_true'],yeonhwa:['inferno','maze','yeonhwa_true'],
  hayun:['arrowrain','snare','hayun_true'],yul:['anthem','lullaby','yul_true'],seolhwa:['blossom','lotus','seolhwa_true'],
  wolha:['foxnine','decoy','wolha_true'],elia:['crescent','royalshield','elia_true'],kasha:['pierce','ironwall','kasha_true']};
const TRUE_ULT={
  leon_true:{name:'진·웅신 강림',cd:55,parts:[['guard',4],['frenzy',4]],desc:'곰신의 힘이 깃들어 주변 아군을 지키고(피해 -30%, 회복) 자신은 폭주(공격속도·공격력 크게 증가)'},
  sera_true:{name:'진·천둥 수호진',cd:50,parts:[['sanct',4],['dance',4]],desc:'번개 검무로 주변을 베고, 그 자리에 아군 회복 결계를 펼침'},
  yeonhwa_true:{name:'진·천호의 바람',cd:52,parts:[['wind',4],['inferno',4]],desc:'불바다를 일으키고 아군 원거리 공격력·사거리를 크게 올림'},
  hayun_true:{name:'진·매의 눈',cd:50,parts:[['eagle',4],['arrowrain',4]],desc:'화살비를 퍼붓고 자신은 공격속도·치명타 크게 증가'},
  yul_true:{name:'진·메아리 결계',cd:55,parts:[['echo',4],['anthem',4]],desc:'모든 아군 회복·공격속도 증가 + 주변에 회복 결계'},
  seolhwa_true:{name:'진·낙화유수',cd:50,parts:[['petalrain',4],['blossom',4]],desc:'화우 검무 8연참 + 검빛 꽃비'},
  wolha_true:{name:'진·매혹의 달밤',cd:55,parts:[['charm',4],['foxnine',4]],desc:'적 무리를 홀려 서로 싸우게 하고 여우불 9발을 퍼부음'},
  elia_true:{name:'진·빙결 폭풍',cd:52,parts:[['frost',4],['crescent',4]],desc:'적 무리를 얼리고 거대한 초승달 베기'},
  kasha_true:{name:'진·새 깃발의 맹세',cd:52,parts:[['oath',4],['pierce',4]],desc:'모든 아군 공격력 증가·회복 + 일직선 관통'},
};
for(const k in TRUE_ULT){ULT[k]={name:TRUE_ULT[k].name,cd:TRUE_ULT[k].cd};const p=TRUE_ULT[k].parts[0][0];
  if(XICON[p]!==undefined)XICON[k]=XICON[p];else SICON[k]=SICON[p]}
Object.assign(ULT.frenzy,{name:'곰의 분노'});Object.assign(ULT.horn,{name:'하랑의 북소리'});Object.assign(ULT.dance,{name:'뇌광 검무'});
Object.assign(ULT.charge,{name:'질풍 돌격'});Object.assign(ULT.sanct,{name:'수호 결계'});Object.assign(ULT.inferno,{name:'여우불 들판'});
Object.assign(ULT.maze,{name:'부적 미궁'});Object.assign(ULT.wind,{name:'천호의 바람'});Object.assign(ULT.lotus,{name:'매화 결계'});
Object.assign(ULT.oath,{name:'새 깃발의 맹세'});Object.assign(ULT.anthem,{name:'행진의 가락'});
const ULT_DESC={frenzy:'8초간 공격속도 +50%, 공격력 증가',guard:'주변 아군 받는 피해 -30%, 체력 회복',horn:'모든 아군 공격·이동속도 +25% 이상(8초)',
  dance:'주변 적을 5번 연속 벰',sanct:'8초간 주변 아군 매초 회복',charge:'자기 부대 무적 + 이동속도 증가',inferno:'적이 몰린 곳을 6초간 불바다로',
  wind:'아군 원거리 공격력·사거리 증가',maze:'진 안의 적 이동속도 -50%, 받는 피해 증가',arrowrain:'넓은 곳에 5초간 화살비',eagle:'공격속도 +60%, 치명타 +25%',
  snare:'적 무리를 3초간 묶고 피해',echo:'주변 아군 회복 + 받는 피해 -20%',anthem:'모든 아군 10% 회복, 공격속도 증가',lullaby:'넓은 범위 적을 4초간 재움',
  blossom:'주변 적을 8번 연속 벰',lotus:'주변 아군 받는 피해 -30%, 회복',petalrain:'검빛 꽃비 범위 피해',foxnine:'여우불 9발이 차례로 터짐',
  decoy:'분신 2개가 적의 공격을 끌어감',charm:'적 무리가 서로 공격',crescent:'넓은 초승달 베기 + 감속',royalshield:'주변 아군 무적 후 받는 피해 감소',
  frost:'적 무리를 3초간 얼림',pierce:'일직선의 적 모두에게 큰 피해',ironwall:'자기 부대 받는 피해 -40%, 주변 적 감속',oath:'모든 아군 공격력 증가·회복'};
for(const k in TRUE_ULT)ULT_DESC[k]=TRUE_ULT[k].desc;
function ultTier(key,ult){const L=GEN_ULTS[key];return L?L.indexOf(ult):-1}
let FORCE_RANK=0;
function ultsOf(key){return GEN_ULTS[key]||[]}
function ultUnlocked(key,i){return S.gens[key]&&S.gens[key].lv>=ULT_UNLOCK[i]}
function ensureUlt(key){const g=S.gens[key];if(!g)return null;const L=ultsOf(key);let top=-1;L.forEach((u,i)=>{if(ultUnlocked(key,i))top=i});
  if(top<0){g.ult=null;return null}
  if((g.ultSeen??-1)<top){g.ultSeen=top;g.ult=L[top]}            // 새 궁극기가 열리면 자동 장착
  if(!g.ult||L.indexOf(g.ult)<0||!ultUnlocked(key,L.indexOf(g.ult)))g.ult=L[top];
  return g.ult}
function useTrueUlt(u,ult){const T=TRUE_ULT[ult];
  const cd=T.cd*(1-u.cdr/100)*(1-(u.ultCdr||0)/100);
  pushText(u.x,u.y-104,T.name+'!','#ffd24a',1);W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#ffd24a',r:260});W.fx.push({k:'burst',x:u.x,y:u.y-20,t:0,team:0});
  W._quietUlt=true;for(const [p,rk] of T.parts){u._forceUlt=p;FORCE_RANK=rk;u.ultT=0;useUlt(u)}
  W._quietUlt=false;u._forceUlt=null;FORCE_RANK=0;u.ultT=cd;W.shake=.7;return true}

/* ---------- 새 스킬 트리 ----------
   계통 3개 × 5단계. 1~4단계 최대 5랭크, 5단계(계통 완성 특성) 3랭크. 비용·조건은 그대로(1/2/2/3/4pt, 0/5/10/15/20pt). */
const TN=(id,name,mods)=>({id,name,mods,desc:modText(mods)+' (랭크당)'});
const NEW_TREES={
  leon:[{name:'곰의 힘',nodes:[TN('l1a','언월도 단련',{atkPct:3}),TN('l1b','곰발치기',{crit:2}),TN('l1c','칠흑 참격 강화',{skillDmg:8}),TN('l1d','갑옷 부수기',{armorPen:4}),TN('l1e','곰의 분노',{execute:6,killHeal:1.5})]},
        {name:'곰의 가죽',nodes:[TN('l2a','두꺼운 가죽',{hpPct:4}),TN('l2b','버티기',{dmgRed:2}),TN('l2c','곰의 감각',{eva:1.5}),TN('l2d','반격의 앞발',{counter:3,lowHpRed:3}),TN('l2e','불굴의 곰',{regen:.5,dmgRed:3})]},
        {name:'하랑 통솔',nodes:[TN('l3a','선봉 지휘',{squadAtk:3}),TN('l3b','과녁 훈련',{squadAcc:2}),TN('l3c','단련된 전사',{squadHp:4}),TN('l3d','곰 토템의 기치',{allAtk:1.5}),TN('l3e','하랑의 깃발',{allAcc:2,ultCdr:4})]}],
  sera:[{name:'번개 검술',nodes:[TN('s1a','빠른 칼',{aspd:3}),TN('s1b','곧은 칼끝',{acc:2}),TN('s1c','성검 일섬 강화',{skillDmg:8}),TN('s1d','급소 베기',{critDmg:8}),TN('s1e','뇌신의 칼끝',{crit:3,armorPen:5})]},
        {name:'질풍',nodes:[TN('s2a','가벼운 발',{spd:3}),TN('s2b','흘려 피하기',{eva:2}),TN('s2c','번개 찌르기 강화',{skill2Dmg:10}),TN('s2d','숨 고르기',{cdr:2}),TN('s2e','번개 발걸음',{eva:3,aspd:4})]},
        {name:'소꿉친구의 맹세',nodes:[TN('s3a','튼튼한 몸',{hpPct:4}),TN('s3b','생명의 맹세',{lifesteal:1}),TN('s3c','어깨를 나란히',{squadDef:4}),TN('s3d','몸놀림 훈련',{squadEva:2}),TN('s3e','함께 지킨 마을',{squadAtk:4,killHeal:1})]}],
  yeonhwa:[{name:'여우 불꽃',nodes:[TN('y1a','불꽃 부채',{atkPct:3}),TN('y1b','화상',{burn:3}),TN('y1c','홍염 선풍 강화',{skillDmg:8}),TN('y1d','열풍 확산',{splashPct:8}),TN('y1e','천호의 불',{skillDmg:6,armorPen:4})]},
        {name:'부적술',nodes:[TN('y2a','부적 쓰기',{cdr:1.5}),TN('y2b','눈 밝은 부적',{acc:2}),TN('y2c','여우 부적 강화',{skill2Dmg:10}),TN('y2d','멀리 날리기',{rangePct:3}),TN('y2e','결계의 달인',{ultCdr:5,cdr:2})]},
        {name:'무녀의 지혜',nodes:[TN('y3a','책략 훈련',{squadAtk:3}),TN('y3b','약초 지식',{healBonus:5}),TN('y3c','길흉 점치기',{allAcc:1.5}),TN('y3d','병법 교육',{expBonus:3}),TN('y3e','하늘 읽기',{allAtk:2,goldBonus:4})]}],
  hayun:[{name:'명궁',nodes:[TN('h1a','곧은 시위',{atkPct:3}),TN('h1b','과녁 보기',{acc:3}),TN('h1c','급소 노리기',{crit:2}),TN('h1d','깊은 화살촉',{critDmg:10}),TN('h1e','백발백중',{acc:3,armorPen:5})]},
        {name:'사냥꾼',nodes:[TN('h2a','가벼운 발',{spd:3}),TN('h2b','숲의 감각',{rangePct:3}),TN('h2c','빠른 손',{aspd:3}),TN('h2d','숨은 사냥꾼',{eva:2}),TN('h2e','숲의 그림자',{eva:3,aspd:3})]},
        {name:'사냥 무리',nodes:[TN('h3a','몰이 사냥',{squadAtk:3}),TN('h3b','사냥꾼 훈련',{squadAcc:3}),TN('h3c','화살 폭풍 강화',{skill2Dmg:10}),TN('h3d','발 빠른 무리',{squadSpd:4}),TN('h3e','한 몸 같은 무리',{squadAcc:3,squadAtk:3})]}],
  yul:[{name:'치유의 가락',nodes:[TN('u1a','맑은 숨',{healBonus:6}),TN('u1b','긴 숨결',{regen:.3}),TN('u1c','회복의 가락 강화',{skillDmg:8}),TN('u1d','이어 부르기',{cdr:2}),TN('u1e','생명의 노래',{healBonus:8,cdr:2})]},
        {name:'행진',nodes:[TN('u2a','박자',{aspd:3}),TN('u2b','용기의 노래',{allAtk:1}),TN('u2c','눈 맑은 가락',{allAcc:1.5}),TN('u2d','발맞춤',{squadSpd:4}),TN('u2e','승전가',{allAtk:2,ultCdr:5})]},
        {name:'잠의 피리',nodes:[TN('u3a','낮은 음',{hpPct:4}),TN('u3b','흐르는 걸음',{eva:2}),TN('u3c','북돋움 가락 강화',{skill2Dmg:10}),TN('u3d','깊은 숲의 피리',{rangePct:4}),TN('u3e','꿈길',{dmgRed:3,eva:2})]}],
  seolhwa:[{name:'매화 검무',nodes:[TN('w1a','가벼운 검',{aspd:3}),TN('w1b','꽃잎 베기',{atkPct:3}),TN('w1c','화월 검무 강화',{skillDmg:8}),TN('w1d','춤추는 칼끝',{crit:2}),TN('w1e','만개',{critDmg:12,aspd:3})]},
        {name:'눈 위의 발자국',nodes:[TN('w2a','눈 위의 걸음',{eva:2}),TN('w2b','바람 같은 발',{spd:3}),TN('w2c','매화 순보 강화',{skill2Dmg:10}),TN('w2d','고요한 눈',{acc:2}),TN('w2e','설중매',{eva:3,killHeal:1.5})]},
        {name:'떠돌이 검객',nodes:[TN('w3a','단련된 몸',{hpPct:4}),TN('w3b','피의 검',{lifesteal:1}),TN('w3c','함께 베기',{squadAtk:3}),TN('w3d','검객의 가르침',{squadEva:2}),TN('w3e','홀로 선 칼',{dmgRed:3,armorPen:4})]}],
  wolha:[{name:'여우불',nodes:[TN('o1a','푸른 혼',{atkPct:3}),TN('o1b','타오르는 혼',{burn:3}),TN('o1c','여우불 강화',{skillDmg:8}),TN('o1d','불꽃 확산',{splashPct:8}),TN('o1e','구미호의 불',{crit:3,skillDmg:6})]},
        {name:'환영',nodes:[TN('o2a','흐릿한 모습',{eva:2.5}),TN('o2b','여우걸음',{spd:3}),TN('o2c','요호의 생명력',{hpPct:4}),TN('o2d','달빛 회복',{regen:.3}),TN('o2e','천 개의 그림자',{eva:4,dmgRed:2})]},
        {name:'홀림',nodes:[TN('o3a','달콤한 향',{cdr:1.5}),TN('o3b','요호의 눈',{rangePct:3}),TN('o3c','홀림 향 강화',{skill2Dmg:10}),TN('o3d','홀린 무리',{squadAtk:3}),TN('o3e','달빛 매혹',{ultCdr:5,allAcc:1})]}],
  elia:[{name:'청광 검술',nodes:[TN('e1a','왕가의 검술',{atkPct:3}),TN('e1b','맑은 눈',{acc:2}),TN('e1c','청광 일섬 강화',{skillDmg:8}),TN('e1d','얼음 칼날',{critDmg:10}),TN('e1e','왕녀의 일섬',{crit:3,armorPen:4})]},
        {name:'왕가의 수호',nodes:[TN('e2a','왕녀의 갑주',{hpPct:4}),TN('e2b','왕가의 맹세',{dmgRed:2}),TN('e2c','왕녀의 격려',{allAtk:1}),TN('e2d','근위 지휘',{squadDef:4}),TN('e2e','고조선의 이름으로',{allAcc:2,dmgRed:2})]},
        {name:'서리 마력',nodes:[TN('e3a','냉기 수련',{cdr:1.5}),TN('e3b','서리 방패 강화',{skill2Dmg:8}),TN('e3c','서리 확산',{splashPct:8}),TN('e3d','얼어붙은 숨결',{aspd:3}),TN('e3e','얼음 심장',{ultCdr:5,skillDmg:5})]}],
  kasha:[{name:'창술',nodes:[TN('k1a','장창 숙련',{atkPct:3}),TN('k1b','긴 창끝',{rangePct:2}),TN('k1c','회전창 강화',{skillDmg:8}),TN('k1d','꿰뚫기',{armorPen:4}),TN('k1e','관통',{critDmg:12,armorPen:3})]},
        {name:'흑철 갑주',nodes:[TN('k2a','흑철 갑주',{hpPct:4}),TN('k2b','창막이',{dmgRed:2}),TN('k2c','역습',{counter:3}),TN('k2d','전장의 숨결',{regen:.3}),TN('k2e','철벽',{dmgRed:3,lowHpRed:5})]},
        {name:'귀순자',nodes:[TN('k3a','옛 전우',{squadAtk:3}),TN('k3b','창병 훈련',{squadAcc:2}),TN('k3c','창 돌진 강화',{skill2Dmg:10}),TN('k3d','새 동료들',{allAtk:1}),TN('k3e','새 깃발 아래',{allAcc:2,squadHp:4})]}],
};
for(const k in NEW_TREES)TREES[k]=NEW_TREES[k];

/* ---------- 능력치 계산에 적중·회피 등 반영 ---------- */
const _genFinal=genFinal;
genFinal=function(key,lvOverride){const f=_genFinal(key,lvOverride);const G=GEN[key];
  const M=S.gens[key]&&!lvOverride?genMods(key):{};const v=n=>M[n]||0;
  f.acc=(G.acc||94)+.2*(f.lv-1)+v('acc');f.eva=(G.eva||6)+v('eva');
  ['squadAcc','squadEva','allAcc','skill2Dmg','ultCdr','killHeal','armorPen'].forEach(n=>f[n]=v(n));
  f.ultCdr=Math.min(40,f.ultCdr);f.armorPen=Math.min(50,f.armorPen);return f};
const _profMods=profMods;
profMods=function(cls){const M=_profMods(cls);const p=S.prof&&S.prof[cls];if(p)M.acc=(M.acc||0)+(p.lv-1);return M};
const _troopFinal=troopFinal;
troopFinal=function(cls,lv,prof,sq,party,tier){const f=_troopFinal(cls,lv,prof,sq,party,tier);const B=CLS[cls];sq=sq||{};prof=prof||{};
  let allAcc=0;if(party&&typeof W!=='undefined'&&W&&W.gfin)for(const k in W.gfin)allAcc+=W.gfin[k].allAcc||0;
  f.acc=(B.acc||84)+(tier||0)*2+.15*(lv-1)+(prof.acc||0)+(sq.squadAcc||0)+allAcc;f.eva=(B.eva||0)+(sq.squadEva||0);return f};
const _makeUnit=makeUnit;
makeUnit=function(o){const u=_makeUnit(o);const s=o.stats||{};const B=o.gen?GEN[o.gen]:CLS[o.cls]||{};
  u.acc=s.acc!==undefined?s.acc:(B.acc||84);u.eva=s.eva!==undefined?s.eva:(B.eva||0);
  ['skill2Dmg','ultCdr','killHeal','armorPen'].forEach(n=>u[n]=s[n]||0);
  if(u.isGen)u.s2At=(typeof W!=='undefined'&&W?W.time:0)+4;return u};
const _genAuto=genAutoAbilities;
genAutoAbilities=function(u,mode='all'){_genAuto(u,mode);if(mode!=='none'&&u.team===0)autoSkill2(u)};

/* ---------- 저장 데이터 이전: 새 트리로 스킬 포인트 환급 ---------- */
function migrateSkills2(s){if(!s||!s.gens)return s;
  for(const k in s.gens){const g=s.gens[k];if(!g.stats)continue;if(g.stats.foc===undefined)g.stats.foc=0;if(g.stats.eye===undefined)g.stats.eye=0}
  if(!(s.skillVer>=2)){for(const k in s.gens){const g=s.gens[k];g.kp=(g.lv-1)*SKILL_PTS_PER_LV;g.skills={};g.ult=null;g.ultSeen=-1}s.skillVer=2}
  return s}
const _migrate=migrate;migrate=function(s){return migrateSkills2(_migrate(s))};
const _newGenState=newGenState;newGenState=function(w,a){const g=_newGenState(w,a);g.stats.foc=0;g.stats.eye=0;return g};
const _newSave=newSave;newSave=function(){const s=_newSave();s.skillVer=2;for(const k in s.gens)if(s.gens[k].stats){s.gens[k].stats.foc=0;s.gens[k].stats.eye=0}return s};
if(typeof S!=='undefined'&&S){migrateSkills2(S);saveGame()}

/* ---------- 병장기별 여러 적 동시 공격 (기본 공격) ----------
   창: 일직선 관통 — 목표 뒤 적 2명까지 65%
   극(장병기): 정면 부채꼴 — 목표 좌우 적 2명까지 70%
   언월도: 휘두르기 — 목표 곁 적 2명까지 50%
   쌍단검: 한 번 더 찌르기 — 같은 목표에 45%
   병사: 창 도깨비 · 작살잡이는 목표 뒤 1명 50%                                    */
const MH_GEN={spear:'line',polearm:'arc',gsword:'sweep',dagger:'twin'};
const MH_CLS={gspear:'line1',p_harpoon:'line1'};
function multiHit(u,t){const pat=u.mh||(u.isGen?MH_GEN[GEN[u.gen].wtype]:MH_CLS[u.cls]);if(!pat||t.dead&&pat==='twin')return;
  const d=dist(u,t)||1,dx=(t.x-u.x)/d,dy=(t.y-u.y)/d,a=atkOf(u);
  const foes=W.units.filter(e=>!e.dead&&e!==t&&e.team!==u.team);let picks=[],mult=.6;
  if(pat==='line'||pat==='line1'){mult=pat==='line'?.65:.5;
    picks=foes.filter(e=>{const rx=e.x-u.x,ry=e.y-u.y,al=rx*dx+ry*dy,side=Math.abs(-rx*dy+ry*dx);return al>d-12&&al<d+75&&side<24}).sort((p,q)=>dist(u,p)-dist(u,q)).slice(0,pat==='line'?2:1);
    if(picks.length)W.fx.push({k:'swing',x:t.x,y:t.y-18,a:Math.atan2(dy,dx),t:0,team:u.team})}
  else if(pat==='arc'||pat==='sweep'){mult=pat==='arc'?.7:.5;const R=d+(pat==='arc'?34:24),cosL=Math.cos(pat==='arc'?1.0:.8);
    picks=foes.filter(e=>{const ed=dist(u,e)||1;return ed<R&&((e.x-u.x)*dx+(e.y-u.y)*dy)/ed>cosL}).sort((p,q)=>dist(t,p)-dist(t,q)).slice(0,2);
    if(picks.length)W.fx.push({k:'swing',x:u.x,y:u.y-20,a:Math.atan2(dy,dx)+.5,t:0,team:u.team})}
  else if(pat==='twin'){W.delayed.push({t:.12,f:()=>{if(!u.dead&&!t.dead){damage(u,t,a*.45,{melee:true});spark(t.x,t.y-18,u.team)}}});return}
  picks.forEach(e=>{damage(u,e,a*mult,{melee:true});spark(e.x,e.y-18,u.team)})}
