/* =====================================================================
   천지 궁극기 — 전장 전체에 영향을 주는 궁극기 (일부 장수만, Lv80에 열림)
   궁극기 목록의 네 번째 칸. 장착해서 [R]로 쓴다. 재사용이 길다.
   ===================================================================== */
const GLOBAL_ULT={yeonhwa:'g_foxrain',hayun:'g_skyarrow',yul:'g_manpa',wolha:'g_moonveil',elia:'g_frostland'};
Object.assign(ULT,{
  g_foxrain:  {name:'여우비',        cd:110},
  g_skyarrow: {name:'하늘 화살비',   cd:110},
  g_manpa:    {name:'만파식적',      cd:120},
  g_moonveil: {name:'달 가림',       cd:120},
  g_frostland:{name:'얼어붙은 대지', cd:120}});
Object.assign(ULT_DESC,{
  g_foxrain:'4초 동안 전장 곳곳의 적에게 여우불이 비처럼 쏟아짐',
  g_skyarrow:'전장의 모든 적에게 하늘에서 화살 세 줄기가 꽂힘',
  g_manpa:'전장의 모든 아군 체력 35% 회복, 10초간 받는 피해 -20%·공격력 +15%',
  g_moonveil:'달이 가려져 우두머리가 아닌 모든 적이 4초간 홀려 서로 싸움, 아군 회피 +25 (8초)',
  g_frostland:'전장의 모든 적이 얼어붙어 피해를 입고 3초간 멈춤(우두머리는 1.5초)'});
Object.assign(NICON,{g_foxrain:11,g_skyarrow:12,g_manpa:13,g_moonveil:15,g_frostland:16});
for(const k in GLOBAL_ULT)if(GEN_ULTS[k]&&GEN_ULTS[k].length===3)GEN_ULTS[k].push(GLOBAL_ULT[k]);
ULT_UNLOCK[3]=80;
ACT_OPEN.push({id:'u3',name:'천지 궁극기',key:'R',lv:80,max:1,cost:[],per:''});ACT_BY.u3=ACT_OPEN[ACT_OPEN.length-1];
const _isOpenG=isOpen;isOpen=function(key,id){if(id==='u3'){const g=S.gens[key];return !!(g&&GLOBAL_ULT[key]&&g.lv>=ACT_BY.u3.lv)}return _isOpenG(key,id)};
ultRank=(f=>function(key,ult){const i=ultsOf(key).indexOf(ult);if(i===3)return ultUnlocked(key,3)?4:0;return f(key,ult)})(ultRank);

function mapFlash(color,ms=900){let d=document.getElementById('mapflash');if(!d){d=document.createElement('div');d.id='mapflash';document.body.appendChild(d)}
  d.style.background=color;d.classList.remove('go');void d.offsetWidth;d.style.animationDuration=ms+'ms';d.classList.add('go')}
const _useUltG=useUlt;useUlt=function(u){
  const ult=genUlt(u);if(!ult||!GLOBAL_ULT[u.gen]||GLOBAL_ULT[u.gen]!==ult)return _useUltG(u);
  if(!u||u.dead||u.ultT>0||W.over)return false;
  u.ultT=ULT[ult].cd*(1-u.cdr/100)*(1-(u.ultCdr||0)/100);u.skillAnim=.7;sfx('ult');W.shake=.7;
  pushText(u.x,u.y-100,ULT[ult].name+'!!','#fff1a8',1);
  const foes=()=>W.units.filter(e=>!e.dead&&e.team!==u.team),allies=()=>W.units.filter(a=>!a.dead&&a.team===u.team),A=atkOf(u),m={skill:true};
  switch(ult){
    case'g_foxrain':mapFlash('radial-gradient(circle,rgba(255,140,60,.0),rgba(255,110,40,.45))',1400);setTimeout(()=>sfx('fox'),200);
      for(let k=0;k<16;k++)W.delayed.push({t:k*.25,f:()=>{if(u.dead)return;const L=foes();for(let j=0;j<3&&L.length;j++){const e=L[Math.random()*L.length|0];
        W.fx.push({k:'boom',x:e.x,y:e.y-10,t:0});foes().forEach(o=>{if(Math.hypot(o.x-e.x,o.y-e.y)<50)damage(u,o,A*.9,m)})}}});break;
    case'g_skyarrow':mapFlash('linear-gradient(rgba(255,230,150,.45),rgba(255,230,150,0))',1200);setTimeout(()=>sfx('arrowrain'),150);
      for(let k=0;k<3;k++)W.delayed.push({t:.4+k*.8,f:()=>{if(u.dead)return;foes().forEach(e=>{damage(u,e,A*1.1,m);if(k===0)spFx('fx_a',3,e.x,e.y-40,110,2.4,{loop:true,a:.7})})}});break;
    case'g_manpa':mapFlash('radial-gradient(circle,rgba(140,255,170,0) 55%,rgba(120,255,160,.22))',900);setTimeout(()=>sfx('heal'),150);setTimeout(()=>sfx('buff'),500);
      allies().forEach(a=>{healUnit(a,a.maxhp*.35);addBuff(a,'dmgRed',20,10,'manpa');addBuff(a,'atkPct',15,10,'manpa')});W.fx.push({k:'ring',x:u.x,y:u.y-10,t:0,c:'#9fffb0',r:300});break;
    case'g_moonveil':mapFlash('radial-gradient(circle,rgba(40,0,70,.2),rgba(20,0,40,.7))',2200);setTimeout(()=>sfx('fox'),200);
      foes().forEach(e=>{if(!e.boss){e.charmT=4;e.target=null}});allies().forEach(a=>addBuff(a,'eva',25,8,'moon'));break;
    case'g_frostland':mapFlash('radial-gradient(circle,rgba(200,240,255,.1),rgba(170,225,255,.6))',1600);setTimeout(()=>sfx('thunder'),150);
      foes().forEach(e=>{damage(u,e,A*1.4,m);const t=e.boss?1.5:3;addBuff(e,'spd',-95,t,'frz');addBuff(e,'aspd',-95,t,'frz');spFx('fx_b',2,e.x,e.y-20,70,t,{a:.4,follow:e,oy:-20})});break;
  }
  return true};
