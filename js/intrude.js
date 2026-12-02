"use strict";
/* =====================================================================
   난입 — 이야기 분기에 따라 전투 중 아군 지원군 / 적 증원이 끼어듦
   INTRUDE[전투] = [{ when, if, side, from, name, units, captain, say, ... }]
   · when: {t:초} · {boss:0.5}(보스 체력 비율 이하) · {kills:N}(적 처치 수)
   · if  : 'a4_4c=0' 같은 선택지 조건 · 'aff:wolha>=8' 호감도 · 없으면 늘
   · side: 'ally' 지원군 / 'enemy' 적 난입 — 3초 전에 배너와 표시가 뜸
   · from: 나타나는 자리 [x,y] (전투 맵 좌표) · 'rear' 아군 뒤쪽 가장자리 · 'edge' 가장 가까운 가장자리
   · units: 병종 목록 · captain: {cls,name,hp,atk} · say: [말하는 사람 키(초상), 말]
   · lv: 적 레벨 보정 · mul: 체력·공격 배율 (기본 1)
   ===================================================================== */
const INTRUDE={
  /* ── 아군 지원 ── */
  a4_9:[{when:{t:35},if:'a4_3c=0',side:'ally',from:'edge',name:'붉은 여우 무리',icon:'🦊',
    units:['m_fox','m_fox','m_fox','m_fox','m_fox','m_fox'],say:['hayun','그때 풀어 준 여우들이야! 우릴 도우러 왔어!']}],
  a4_10:[{when:{boss:.6},if:'a4_4c=1',side:'ally',from:'edge',name:'요호족 전사단',icon:'🦊',
    captain:{cls:'f_heavy',name:'꼬리 수호자',hp:3,atk:1.5},units:['f_sword','f_sword','f_spear','f_archer','f_archer','f_maiden'],
    say:['wolha','덫발을 숲의 법에 맡겨 준 걸 요호족은 잊지 않아. 다 같이 싸운다!']}],
  a6_10:[{when:{boss:.6},if:'a4_4c=0',side:'ally',from:'edge',name:'덫발의 사냥꾼들',icon:'🏹',
    captain:{cls:'deotbal',name:'사냥꾼 두목 덫발',hp:3,atk:1.4},units:['k_archer','k_archer','k_archer','k_spear','k_spear','k_hound','k_hound'],
    say:['hayun','덫발?! …그때 살려 보낸 빚을 갚으러 왔다고?']},
   {when:{t:50},if:'a4_4c=1',side:'enemy',from:'rear',name:'덫발 일당의 복수',icon:'⚠',
    captain:{cls:'deotbal',name:'복수에 눈먼 덫발',hp:3.5,atk:1.4},units:['k_archer','k_archer','k_net','k_spear','k_spear','k_hound','k_hound'],
    say:['hayun','덫발이다! 요호족 손에서 도망쳐 나온 거야… 뒤를 조심해!']}],
  a5_10:[{when:{boss:.55},if:'a5_7c=0',side:'ally',from:'edge',name:'옥저 어부들',icon:'⛵',
    units:['o_fork','o_fork','o_harp','o_harp','o_net','o_bow','o_bow','o_bell'],say:['sera','구해 준 포로들이 배를 몰고 왔어!']},
   {when:{t:45},if:'a5_7c=1',side:'enemy',from:'rear',name:'갈고리 잔당',icon:'⚠',
    units:['p_cut','p_cut','p_spear','p_xbow','p_xbow','p_fire','p_shield'],say:['yul','검은 갈고리의 부하들이야! 두목을 빼앗겼다고 이를 갈고 왔어!']}],
  a9_10:[{when:{boss:.5},if:'a6_2c=0',side:'ally',from:'edge',name:'초원 기마대',icon:'🐎',
    units:['cav','cav','cav','cav','cav','cav'],say:['jin','초원 형제들이 왔어! 진의 친구라면 우리 친구래!']},
   {when:{boss:.4},side:'enemy',from:'rear',name:'한나라 기병 증원',icon:'⚠',
    units:['h9_lancer','h9_lancer','h9_harcher','h9_harcher','h9_lancer'],say:['seolhwa','뒤쪽! 한나라 기병이 돌아 들어와요!']}],
  /* ── 적 난입 ── */
  a8_10:[{when:{boss:.5},side:'enemy',from:'rear',name:'그림자 손의 친위 자객',icon:'⚠',
    units:['as_blade','as_blade','as_knife','as_knife','as_smoke','as_poison'],say:['elia','자객들이 뒤로 돌았어요! 궁수들을 지켜요!']}],
  c1_10:[{when:{t:80},side:'enemy',from:'rear',name:'한나라 원군',icon:'⚠',
    units:['h10_spear','h10_spear','h10_xbow','h10_xbow','h10_heavy','h10_ishield'],say:['kasha','요동에서 원군이 왔다! 뒤를 막아!']},
   {when:{boss:.5},if:'aff:wolha>=8',side:'ally',from:'edge',name:'요호족 지원군',icon:'🦊',
    captain:{cls:'f_heavy',name:'꼬리 수호자',hp:3,atk:1.5},units:['f_sword','f_sword','f_archer','f_archer','f_illus','f_maiden'],
    say:['wolha','숲에서 친구들이 왔어. 주원, 이번엔 우리가 등을 지킬게.']}]};

function intrTest(e){if(!e)return true;if(e.startsWith('aff:')){const m=e.slice(4).match(/^(\w+)>=(\d+)$/);return m?((S.aff&&S.aff[m[1]])||0)>=+m[2]:false}
  return typeof flagTest==='function'?flagTest(e):!!S.flags[e]}
function intrPos(ev){const G=W.gens.filter(g=>!g.dead);const cx=G.length?G.reduce((s,g)=>s+g.x,0)/G.length:W.w/2,cy=G.length?G.reduce((s,g)=>s+g.y,0)/G.length:W.h/2;
  if(Array.isArray(ev.from))return ev.from;
  const E=W.units.filter(e=>!e.dead&&e.team===1);const ex=E.length?E.reduce((s,e)=>s+e.x,0)/E.length:W.w-cx,ey=E.length?E.reduce((s,e)=>s+e.y,0)/E.length:W.h-cy;
  let dx,dy;if(ev.from==='rear'){dx=cx-ex;dy=cy-ey}else{dx=ex-cx;dy=ey-cy;const t=dx;dx=-dy;dy=t}   /* edge: 옆구리 */
  const L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;let x=cx,y=cy;for(let s=0;s<60;s++){const nx=x+dx*25,ny=y+dy*25;if(nx<60||ny<60||nx>W.w-60||ny>W.h-60)break;x=nx;y=ny}
  if(!walkable(x,y)){const [gx,gy]=nearestWalkCell(Math.floor(x/CELL),Math.floor(y/CELL));x=(gx+.5)*CELL;y=(gy+.5)*CELL}return[x,y]}
function intrBanner(ev,soon){let b=document.getElementById('intrban');if(!b){b=document.createElement('div');b.id='intrban';(document.getElementById('hud')||document.body).appendChild(b)}
  const ally=ev.side==='ally';b.className=ally?'ally':'enemy';
  b.innerHTML=`<span class="ic">${ev.icon||(ally?'🚩':'⚠')}</span><b>${esc(ev.name)}</b> <small>${soon?(ally?'지원군이 오고 있어요!':'난입이 다가와요!'):(ally?'도착!':'난입!')}</small>`;
  b.classList.remove('go');void b.offsetWidth;b.classList.add('go')}
function intrSpawn(ev,pos){const lv=W.enemyLv+(ev.lv||0),mul=ev.mul||1,out=[];const ally=ev.side==='ally';let gi=-1;
  if(!ally){W.groups.push({aggro:true,r:9999,at:pos});gi=W.groups.length-1}
  const put=(c,i)=>{const o=typeof slotOff==='function'?slotOff(i):{x:(i%4)*26-39,y:Math.floor(i/4)*26};let x=pos[0]+o.x,y=pos[1]+o.y;
    if(!walkable(x,y)){const [cx,cy]=nearestWalkCell(Math.floor(x/CELL),Math.floor(y/CELL));x=(cx+.5)*CELL;y=(cy+.5)*CELL}return[x,y]};
  if(ev.captain){const c=ev.captain;const f=troopFinal(c.cls,lv+1,{},{},{});f.hp=Math.round(f.hp*(c.hp||2)*mul*(ally?1:W.mul[0]));f.atk*=(c.atk||1.3)*mul*(ally?1:W.mul[1]);f.def+=3;
    const u=makeUnit(ally?{team:0,cls:c.cls,x:pos[0],y:pos[1],squad:-1,stats:f,npcAlly:true}:{team:1,cls:c.cls,x:pos[0],y:pos[1],group:gi,stats:f});
    if(ally)u.npcAlly=true;u.bossName=c.name;u.r=28;u.scale=c.scale||1.15;u.intr=1;W.units.push(u);out.push(u)}
  ev.units.forEach((c,i)=>{const [x,y]=put(c,i+1);const f=troopFinal(c,lv,{},{},{});
    if(!ally){f.hp=Math.round(f.hp*W.mul[0]*BAL.ehp*BAL.armyHp*mul);f.atk*=W.mul[1]*BAL.eatk*BAL.armyAtk*mul}else{f.hp=Math.round(f.hp*1.2*mul);f.atk*=1.1*mul}
    const u=makeUnit(ally?{team:0,cls:c,x,y,squad:-1,stats:f,npcAlly:true}:{team:1,cls:c,x,y,group:gi,stats:f});if(ally)u.npcAlly=true;u.intr=1;W.units.push(u);out.push(u)});
  if(!ally)aggroGroup(gi);
  W.fx.push({k:'ring',x:pos[0],y:pos[1]-10,t:0,c:ally?'#9fffb0':'#ff6a6a',r:120});sfx(ally?'huntinghorn':'alarmbell');
  if(ev.say){const k=ev.say[0];const sp=W.units.find(x=>x.isGen&&x.gen===k&&!x.dead)||ctrlGen();if(sp&&typeof bark==='function')bark(sp,ev.say[1],4.5)}
  return out}
const _newBattleIN=newBattle;newBattle=function(id){const r=_newBattleIN(id);try{W.intr=(INTRUDE[id]||[]).filter(ev=>intrTest(ev.if)).map(ev=>({ev,st:0}))}catch(e){W.intr=[]}return r};
const _updateIN=update;update=function(dt){_updateIN(dt);if(!W||W.over||!W.intr||!W.intr.length)return;
  for(const I of W.intr){if(I.st===2)continue;const w=I.ev.when;
    if(I.st===0){const B=W.boss;let go=false;if(w.t!==undefined)go=W.time>=w.t;else if(w.boss!==undefined)go=!!(B&&!B.dead&&B.hp/B.maxhp<=w.boss);else if(w.kills!==undefined)go=W.kills>=w.kills;
      if(go){I.st=1;I.at=W.time+3;I.pos=intrPos(I.ev);intrBanner(I.ev,true);W.fx.push({k:'ring',x:I.pos[0],y:I.pos[1]-10,t:0,c:I.ev.side==='ally'?'#9fffb0':'#ff6a6a',r:90});
        if(typeof pushText==='function')pushText(I.pos[0],I.pos[1]-40,I.ev.side==='ally'?'▼ 지원군':'▼ 난입','#ffe27a',1)}}
    else if(I.st===1&&W.time>=I.at){I.st=2;intrSpawn(I.ev,I.pos);intrBanner(I.ev,false)}}};

(function(){const st=document.createElement('style');st.textContent=`
#intrban{position:fixed;left:50%;top:142px;transform:translateX(-50%);z-index:31;pointer-events:none;display:none;align-items:center;gap:8px;padding:7px 18px;border-radius:22px;
  font-size:15px;color:#fff;white-space:nowrap;box-shadow:0 4px 16px rgba(0,0,0,.5)}
#intrban.go{display:flex;animation:intrIn 3.6s forwards}#intrban .ic{font-size:20px}#intrban small{font-size:12px;opacity:.9}
#intrban.ally{background:linear-gradient(90deg,rgba(30,110,50,.95),rgba(20,70,35,.9));border:2px solid #9fffb0}
#intrban.enemy{background:linear-gradient(90deg,rgba(150,25,25,.95),rgba(90,15,15,.9));border:2px solid #ff8a8a}
@keyframes intrIn{0%{opacity:0;transform:translate(-50%,-14px)}10%,80%{opacity:1;transform:translate(-50%,0)}100%{opacity:0}}`;document.head.appendChild(st)})();
