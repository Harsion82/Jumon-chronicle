"use strict";
/* =====================================================================
   비전(秘傳) — 전장 전체에 미치는 장수 고유 기술. 대기시간 없이 전투마다 한 번.
   · 예전 「천지 궁극기」(R칸, Lv80, 재사용 110~120초)를 합쳐서 더 세게 바꿈
   · Lv40에 열림. 궁극기 칸(R)에서는 빠지고, 화면 오른쪽 「비전」 버튼 / B 키로 씀
   · 자동 전투: 상황이 맞을 때 알아서 씀 (적이 많을 때 · 아군 체력이 낮을 때 · 보스가 있을 때)
   · 나중에 영입되는 에픽 장수에게도 이 틀로 추가 (BIJ에 한 줄 + castBij에 한 갈래)
   ===================================================================== */
const BIJ={yeonhwa:'g_foxrain',hayun:'g_skyarrow',yul:'g_manpa',wolha:'g_moonveil',elia:'g_frostland'};
const BIJ_KIND={g_foxrain:'atk',g_skyarrow:'atk',g_manpa:'heal',g_moonveil:'ctl',g_frostland:'ctl'};
const BIJ_LV=40;
const BIJ_FXMAX=matchMedia('(pointer:coarse)').matches?8:24;   /* 적마다 붙는 이펙트 수 제한 (모바일은 적게) */
Object.assign(ULT_DESC,{
  g_foxrain:'[비전] 6초 동안 전장 곳곳의 적에게 여우불이 비처럼 쏟아짐 (한 줄기 공격력 120%)',
  g_skyarrow:'[비전] 하늘에서 화살 네 줄기가 전장의 모든 적에게 꽂힘 (한 줄기 공격력 150%)',
  g_manpa:'[비전] 전장의 모든 아군 체력 50% 회복 · 나쁜 효과 풀림 · 15초간 받는 피해 -25%, 공격력 +20%',
  g_moonveil:'[비전] 달이 가려져 우두머리가 아닌 모든 적이 6초간 홀려 서로 싸움 · 우두머리는 받는 피해 +25% · 아군 회피 +30 (10초)',
  g_frostland:'[비전] 전장의 모든 적이 얼어붙어 공격력 200% 피해 · 4초간 멈춤 (우두머리는 2초)'});
/* 궁극기 칸에서 빼기 */
for(const k in BIJ)if(GEN_ULTS[k])GEN_ULTS[k]=GEN_ULTS[k].filter(x=>x!==BIJ[k]);
if(ACT_BY.u3){ACT_BY.u3.name='비전';ACT_BY.u3.key='B';ACT_BY.u3.lv=BIJ_LV}
ULT_UNLOCK[3]=BIJ_LV;
function bijOpen(k){const g=S.gens[k];return!!(BIJ[k]&&g&&g.lv>=BIJ_LV)}
function bijReady(u){return u&&!u.dead&&u.isGen&&u.team===0&&bijOpen(u.gen)&&W&&!W.over&&!(W.bijUsed&&W.bijUsed[u.gen])}

/* ---------- 연출: 화면 왼쪽 아래에 전신 그림이 작게 들어왔다 나감 ---------- */
function bijCutin(k,name){let d=document.getElementById('bijcut');if(!d){d=document.createElement('div');d.id='bijcut';d.innerHTML='<img alt=""><b></b>';document.body.appendChild(d)}
  const im=d.querySelector('img');im.src=`assets/st_${k}.webp?v=${(window.STV||{})[k]||1}`;d.querySelector('b').textContent=name;
  d.classList.remove('go');void d.offsetWidth;d.classList.add('go')}

/* ---------- 쓰기 ---------- */
function castBij(u){if(!bijReady(u))return false;const ult=BIJ[u.gen];W.bijUsed=W.bijUsed||{};W.bijUsed[u.gen]=1;
  const foes=()=>W.units.filter(e=>!e.dead&&e.team!==u.team),allies=()=>W.units.filter(a=>!a.dead&&a.team===u.team),A=atkOf(u),m={skill:true};
  bijCutin(u.gen,ULT[ult].name);sfx('ult');W.shake=.8;u.skillAnim=.7;pushText(u.x,u.y-100,'비전 · '+ULT[ult].name+'!!','#fff1a8',1);
  switch(ult){
    case'g_foxrain':mapFlash('radial-gradient(circle,rgba(255,140,60,.0),rgba(255,110,40,.5))',2000);setTimeout(()=>sfx('fox'),200);
      for(let k=0;k<24;k++)W.delayed.push({t:.3+k*.25,f:()=>{const L=foes();for(let j=0;j<3&&L.length;j++){const e=L[Math.random()*L.length|0];
        W.fx.push({k:'boom',x:e.x,y:e.y-10,t:0});foes().forEach(o=>{if(Math.hypot(o.x-e.x,o.y-e.y)<55)damage(u,o,A*1.2,m)})}}});break;
    case'g_skyarrow':mapFlash('linear-gradient(rgba(255,230,150,.5),rgba(255,230,150,0))',1500);setTimeout(()=>sfx('arrowrain'),150);
      for(let k=0;k<4;k++)W.delayed.push({t:.4+k*.7,f:()=>{foes().forEach((e,i)=>{damage(u,e,A*1.5,m);if(k===0&&i<BIJ_FXMAX)spFx('fx_a',3,e.x,e.y-40,110,2.8,{loop:true,a:.7})})}});break;
    case'g_manpa':mapFlash('radial-gradient(circle,rgba(140,255,170,0) 50%,rgba(120,255,160,.3))',1200);setTimeout(()=>sfx('heal'),150);setTimeout(()=>sfx('buff'),500);
      allies().forEach(a=>{healUnit(a,a.maxhp*.5);a.buffs=a.buffs.filter(b=>!(b.v<0&&(b.k==='spd'||b.k==='aspd'))&&b.k!=='vuln');a.burnT=0;
        addBuff(a,'dmgRed',25,15,'manpa');addBuff(a,'atkPct',20,15,'manpa');W.fx.push({k:'heal',x:a.x,y:a.y-20,t:0})});W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#9fffb0',r:400});break;
    case'g_moonveil':mapFlash('radial-gradient(circle,rgba(40,0,70,.25),rgba(20,0,40,.75))',2600);setTimeout(()=>sfx('fox'),200);
      foes().forEach(e=>{if(!e.boss){e.charmT=6;e.target=null}else addBuff(e,'vuln',25,6,'moon')});allies().forEach(a=>addBuff(a,'eva',30,10,'moon'));break;
    case'g_frostland':mapFlash('radial-gradient(circle,rgba(200,240,255,.1),rgba(170,225,255,.65))',1800);setTimeout(()=>sfx('thunder'),150);
      foes().forEach((e,i)=>{damage(u,e,A*2,m);const t=e.boss?2:4;addBuff(e,'spd',-95,t,'frz');addBuff(e,'aspd',-95,t,'frz');if(i<BIJ_FXMAX||e.boss)spFx('fx_b',2,e.x,e.y-20,70,t,{a:.4,follow:e,oy:-20})});break;
  }
  bijHud();return true}

/* ---------- 자동 전투 ---------- */
function bijAutoWant(u){const ult=BIJ[u.gen],kind=BIJ_KIND[ult];const F=W.units.filter(e=>!e.dead&&e.team===1);if(!F.length)return false;
  if(kind==='heal'){const A=W.units.filter(a=>!a.dead&&a.team===0);const avg=A.reduce((s,a)=>s+a.hp/a.maxhp,0)/Math.max(1,A.length);return avg<.5||W.gens.some(g=>!g.dead&&g.hp/g.maxhp<.25)}
  const B=W.boss&&!W.boss.dead?W.boss:null;
  if(kind==='ctl')return F.length>=12||(B&&B.hp/B.maxhp<.6&&F.length>=5);
  return F.length>=14||(B&&B.hp/B.maxhp<.75)||(W.time>90&&F.length>=6)}
const _updateBJ=update;update=function(dt){_updateBJ(dt);if(!W||W.over)return;W.bijT=(W.bijT||0)+dt;if(W.bijT<.5)return;W.bijT=0;
  if(W.auto&&!(W.bijLast>W.time-4))for(const u of W.gens)if(bijReady(u)&&bijAutoWant(u)){castBij(u);W.bijLast=W.time;break}
  bijHud()};

/* ---------- 화면: 오른쪽 비전 버튼 줄 ---------- */
function bijHud(){let bar=document.getElementById('bijbar');if(!bar){bar=document.createElement('div');bar.id='bijbar';const h=document.getElementById('hud');(h||document.body).appendChild(bar);
    bar.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-bij]');if(!b)return;e.stopPropagation();const u=W&&W.gens.find(g=>g.gen===b.dataset.bij);if(u&&castBij(u))sfx('click')})}
  if(!W||!W.gens){bar.innerHTML='';return}
  const L=W.gens.filter(u=>bijOpen(u.gen));const key=L.map(u=>u.gen+(bijReady(u)?1:0)).join(',');if(bar.dataset.k===key)return;bar.dataset.k=key;
  bar.innerHTML=L.map(u=>{const ok=bijReady(u);const ult=BIJ[u.gen];return`<button class="bijb${ok?'':' used'}" data-bij="${u.gen}" title="${esc(ULT[ult].name+' — '+ULT_DESC[ult])}">
    <img src="assets/p_${u.gen}.jpg" alt=""><span>${esc(ULT[ult].name)}</span>${ok?'':'<i>사용함</i>'}</button>`}).join('')}
const _buildHudBJ=buildHud;buildHud=function(...a){const r=_buildHudBJ(...a);try{W.gens.forEach(g=>{if(bijOpen(g.gen)){const im=new Image();im.src=`assets/st_${g.gen}.webp?v=${(window.STV||{})[g.gen]||1}`;if(im.decode)im.decode().catch(()=>{})}})}catch(e){}const bar=document.getElementById('bijbar');if(bar)bar.dataset.k='';bijHud();return r};
addEventListener('keydown',e=>{if(e.code!=='KeyB'||!W||W.over||typeof scene!=='undefined'&&scene!=='battle')return;const C=ctrlGen();
  const u=bijReady(C)?C:W.gens.find(g=>bijReady(g));if(u){castBij(u);e.preventDefault()}});

(function(){const st=document.createElement('style');st.textContent=`
#bijbar{position:fixed;right:8px;top:190px;z-index:30;display:flex;flex-direction:column;gap:6px;pointer-events:none}
#bijbar .bijb{pointer-events:auto;position:relative;display:flex;align-items:center;gap:6px;padding:3px 10px 3px 3px!important;border-radius:26px!important;
  background:linear-gradient(90deg,rgba(90,40,120,.92),rgba(40,20,60,.85))!important;border:2px solid #ffd27a!important;color:#fff3c8;font-size:12px!important;font-weight:bold;
  box-shadow:0 0 12px rgba(255,200,90,.55);animation:bijPulse 1.6s infinite}
#bijbar .bijb img{width:34px;height:34px;border-radius:50%;object-fit:cover;object-position:50% 15%;border:1px solid #ffd27a}
#bijbar .bijb.used{filter:grayscale(1) brightness(.6);animation:none;box-shadow:none}
#bijbar .bijb i{position:absolute;right:6px;bottom:-2px;font-style:normal;font-size:9px;color:#ccc}
@keyframes bijPulse{50%{box-shadow:0 0 20px rgba(255,220,120,.95)}}
@media (max-height:520px){#bijbar{top:142px;right:auto;left:8px;flex-direction:row;gap:4px}#bijbar .bijb span{display:none}#bijbar .bijb{padding:2px!important}#bijbar .bijb img{width:30px;height:30px}#bijbar .bijb i{display:none}}
#bijcut{position:fixed;left:0;bottom:92px;width:min(40vw,400px);height:42vh;z-index:60;pointer-events:none;display:none;overflow:hidden;opacity:0;will-change:opacity}
#bijcut::before{content:'';position:absolute;left:0;right:0;bottom:0;height:70%;background:radial-gradient(ellipse at 30% 100%,rgba(255,200,90,.45),rgba(60,20,90,.25) 45%,transparent 72%)}
#bijcut.go{display:block;animation:bijBg 1.6s forwards}
#bijcut img{position:absolute;bottom:0;left:4%;height:100%;will-change:transform;filter:drop-shadow(0 0 10px rgba(255,210,120,.55));animation:bijSlide 1.6s forwards}
#bijcut b{position:absolute;left:10px;bottom:6px;white-space:nowrap;font:900 clamp(16px,2.2vw,26px)/1 'Noto Sans KR',sans-serif;color:#fff1a8;
  text-shadow:2px 2px 0 #3a1606,-2px -2px 0 #3a1606,2px -2px 0 #3a1606,-2px 2px 0 #3a1606;will-change:transform;transform-origin:left bottom;animation:bijTxt 1.6s forwards}
@media (max-height:520px){#bijcut{bottom:78px;height:46vh;width:min(36vw,300px)}}
@keyframes bijBg{0%{opacity:0}12%,75%{opacity:1}100%{opacity:0}}
@keyframes bijSlide{0%{transform:translateX(-90%)}18%{transform:translateX(0)}75%{transform:translateX(4%)}100%{transform:translateX(-30%)}}
@keyframes bijTxt{0%,12%{transform:scale(1.5)}28%,100%{transform:scale(1)}}`;document.head.appendChild(st)})();
