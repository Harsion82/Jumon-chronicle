"use strict";
/* =====================================================================
   운수 주사위 (가챠) — 신당 안 「점복 천막」, 점복 무녀 별님
   · 무기 점 · 방어구 점 · 장신구 점 — 1번 = 주사위 1개, 10번 = 10개(레어 이상 1개 보장)
   · 확률: 전설 3% · 유니크 10% · 레어 35% · 희귀 52% (노멀 없음)
   · 천장: 같은 점에서 60번 안에 전설이 없으면 60번째는 전설
   · 아이템 레벨 = 우리 편 최고 레벨, 레어 이하 75%는 우리 장수가 쓰는 무기·갑옷 종류
   · 주사위: 첫 튜토리얼 30 · 기능 안내 5 · 막 첫 클리어 10(게임 난도마다) · 업적
   · 그림: bg_gacha · st_seer · p_seer · ui_gacha(카드 3×2) · fx_gacha(4×6) · icons_set · vid_gacha_leg
   ===================================================================== */
(function(){const L={bg_gacha:'jpg',st_seer:'webp',p_seer:'jpg',pl_seer:'jpg',fx_gacha:'jpg',fx_proc:'jpg'};
  for(const k in L){const src=`assets/${k}.${L[k]}`;ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=src}})();
Object.assign(BGM_FILES,{gacha:'bgm_gacha'});
Object.assign(SFXS,{dice_rattle:['dice_rattle'],dice_land:['dice_land'],rev_common:['rev_common'],rev_rare:['rev_rare'],rev_unique:['rev_unique'],rev_legend:['rev_legend'],
  tut_tick:['tut_tick'],ach_unlock:['ach_unlock'],pr_cleave:['pr_cleave'],pr_pierce:['pr_pierce'],pr_thunder:['pr_thunder'],pr_firebird:['pr_firebird'],pr_frost:['pr_frost'],
  pr_bear:['pr_bear'],pr_arrowrain:['pr_arrowrain'],pr_execute:['pr_execute']});
Object.assign(SFX_GAIN,{dice_rattle:.8,dice_land:.8,rev_common:.6,rev_rare:.7,rev_unique:.8,rev_legend:.9,tut_tick:.6,ach_unlock:.75,
  pr_cleave:.6,pr_pierce:.55,pr_thunder:.55,pr_firebird:.55,pr_frost:.55,pr_bear:.6,pr_arrowrain:.5,pr_execute:.6});
if(typeof DLG_NAMES!=='undefined')DLG_NAMES.seer=['점복 무녀 별님','p_seer'];
if(typeof SPEAK!=='undefined')SPEAK.seer=['점복 무녀 별님','p_seer'];

const GA_POOLS={w:{n:'무기 점',slot:'weapon',ic:[0,0]},a:{n:'방어구 점',slot:'armor',ic:[2,0]},c:{n:'장신구 점',slot:'acc',ic:[3,0]}};
const GA_RATE=[[5,3],[4,10],[3,35],[2,52]];const GA_PITY=60;
const GA_NAME={2:'희귀',3:'레어',4:'유니크',5:'전설'};
function diceN(){return S.dice||0}
function diceAdd(n,why){S.dice=(S.dice||0)+n;saveGame();if(why)toast(`🎲 운수 주사위 +${n} — ${why}`);try{if(typeof achHook==='function')achHook('dice')}catch(e){}}
function gaGrade(pool,forceRare){const P=S.gpity=S.gpity||{};P[pool]=(P[pool]||0)+1;
  if(P[pool]>=GA_PITY){P[pool]=0;return 5}
  let r=Math.random()*100,g=2;for(const [gg,p] of GA_RATE){if(r<p){g=gg;break}r-=p}
  if(forceRare&&g<3)g=3;if(g===5)P[pool]=0;return g}
function gaItem(pool,g){const slot=GA_POOLS[pool].slot,lv=partyIlvl();
  if(g>=4){const ids=Object.keys(UNIQUE).filter(id=>ITEMS[id]&&ITEMS[id].grade===g&&ITEMS[id].slot===slot);
    if(ids.length)return registerItem(makeSpecial(rnd(ids),lv))}
  let type;const own=Math.random()<.75;
  if(slot==='weapon')type=own?GEN[rnd(PARTY)].wtype:rnd(Object.keys(WTYPES));
  else if(slot==='armor')type=own?GEN[rnd(PARTY)].atype:rnd(Object.keys(ATYPES));
  else type=rnd(Object.keys(ACC_KINDS));
  if(slot==='weapon'&&!WTYPES[type])type=rnd(Object.keys(WTYPES));if(slot==='armor'&&!ATYPES[type])type=rnd(Object.keys(ATYPES));
  return registerItem(makeItem(slot,type,Math.min(g,3),lv))}
function gaRoll(pool,n){if(diceN()<n){toast(`운수 주사위가 모자라요 (${diceN()}/${n})`);return null}
  S.dice-=n;const out=[];let hasRare=false;
  for(let i=0;i<n;i++){const last=n>=10&&i===n-1&&!hasRare;const g=gaGrade(pool,last);if(g>=3)hasRare=true;const id=gaItem(pool,g);const uid=grantItem(id);out.push({id,uid,g:ITEMS[id].grade})}
  S.gstat=S.gstat||{rolls:0};S.gstat.rolls=(S.gstat.rolls||0)+n;saveGame();
  try{if(typeof achHook==='function')achHook('gacha',{n,res:out})}catch(e){}
  return out}

/* ---------- 화면 ---------- */
const GA_TALK={open:['뼈 주사위가 오늘은 따뜻하네요. 운이 오고 있어요.','하늘이 무엇을 내려 줄지… 굴려 볼까요?','주사위는 거짓말을 하지 않아요. 다만 가끔 장난을 치죠.'],
  roll:['구른다, 구른다… 해님이 보고 계세요.','숨을 고르세요. 주사위가 길을 찾고 있어요.'],
  leg:['어머나… 삼족오가 날아올랐어요! 이건 하늘의 뜻이에요.','해가 떴어요! 오늘 당신의 운수는 대길(大吉)!'],
  low:['나쁘지 않아요. 작은 복도 모이면 큰 복이 돼요.','다음엔 더 큰 해가 뜰 거예요.'],none:['주사위가 없네요. 막을 깨고 다시 오세요. 기다릴게요.']};
const GA={el:null,busy:false,res:null,prevMusic:null,raf:0,fx:[]};
function gaBuild(){if(GA.el)return GA.el;const d=document.createElement('div');d.id='gacha';d.className='hidden';
  d.innerHTML=`<img class="gbg" src="assets/bg_gacha.jpg" alt=""><img class="gseer" src="assets/st_seer.webp" alt="">
    <canvas class="gfx"></canvas>
    <div class="ghead"><b>🔮 점복 천막</b><span class="gdice"></span><button class="mini gx">✖ 닫기</button></div>
    <div class="gtalk"><b>별님</b><span></span></div>
    <div class="gpools"></div>
    <div class="gprob">전설 3% · 유니크 10% · 레어 35% · 희귀 52% · 10번 뽑기는 레어 이상 1개 보장 · 같은 점 60번째는 전설 확정</div>
    <div class="gres hidden"><div class="gcards"></div><div class="btnrow"><button class="go gok">확인</button></div></div>
    <div class="gvid hidden"><video muted playsinline preload="none"></video><small>화면을 누르면 넘어가요</small></div>`;
  document.body.appendChild(d);GA.el=d;
  d.querySelector('.gx').onclick=()=>{sfx('click');gaClose()};
  d.querySelector('.gok').onclick=()=>{sfx('click');d.querySelector('.gres').classList.add('hidden');GA.busy=false;gaDraw()};
  const st=document.createElement('style');st.textContent=`
  #gacha{position:fixed;inset:0;z-index:60;background:#0b0a08;overflow:hidden;color:#f3e6c8;font-family:inherit}
  #gacha.hidden{display:none}
  #gacha .gbg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.95}
  #gacha .gseer{position:absolute;left:-1%;bottom:0;height:92%;max-width:46%;object-fit:contain;object-position:left bottom;filter:drop-shadow(0 0 18px rgba(0,0,0,.7));pointer-events:none}
  #gacha .gfx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}
  #gacha .ghead{position:absolute;top:10px;left:12px;right:12px;display:flex;align-items:center;gap:12px;z-index:4}
  #gacha .ghead b{font-size:20px;color:#ffe2a0;text-shadow:0 2px 6px #000}
  #gacha .gdice{margin-left:auto;padding:4px 12px;border-radius:20px;background:rgba(0,0,0,.55);border:1px solid #c9a35a;font-weight:bold;display:flex;align-items:center;gap:6px}
  #gacha .gtalk{position:absolute;left:31%;right:3%;top:58px;padding:10px 14px;border-radius:10px;background:rgba(20,14,10,.78);border:1px solid rgba(220,180,110,.45);z-index:4;font-size:15px}
  #gacha .gtalk b{color:#ffb6c8;margin-right:8px}
  #gacha .gpools{position:absolute;left:31%;right:3%;top:120px;bottom:48px;display:flex;gap:12px;align-items:stretch;z-index:4}
  #gacha .gpool{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:12px;border-radius:12px;background:rgba(18,12,8,.72);border:1px solid rgba(220,180,110,.4)}
  #gacha .gpool h4{margin:0;font-size:18px;color:#ffe2a0}
  #gacha .gpool .pity{font-size:12px;opacity:.8}
  #gacha .gpool .btns{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
  #gacha .gpool button{min-width:96px;padding:8px 10px;border-radius:8px;border:1px solid #c9a35a;background:linear-gradient(#5a3a1c,#3a2410);color:#ffe9b8;font-weight:bold}
  #gacha .gpool button:disabled{opacity:.45}
  #gacha .gprob{position:absolute;left:31%;right:3%;bottom:12px;font-size:12px;opacity:.85;z-index:4;text-align:center}
  #gacha .gres{position:absolute;inset:0;z-index:5;background:rgba(0,0,0,.55);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}
  #gacha .gres.hidden,#gacha .gvid.hidden{display:none}
  #gacha .gcards{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;max-width:96%}
  #gacha .gcard{width:118px;height:157px;perspective:600px}
  #gacha .gcard .in{position:relative;width:100%;height:100%;transition:transform .45s;transform-style:preserve-3d}
  #gacha .gcard.flip .in{transform:rotateY(180deg)}
  #gacha .gcard .f,#gacha .gcard .b{position:absolute;inset:0;backface-visibility:hidden;background-image:url(assets/ui_gacha.webp);background-size:300% 200%;border-radius:8px}
  #gacha .gcard .b{background-position:0 0}
  #gacha .gcard .f{transform:rotateY(180deg);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:16px 10px;text-align:center}
  #gacha .gcard .f b{font-size:12px;line-height:1.2}#gacha .gcard .f small{font-size:10px;opacity:.85}
  #gacha .gcard.g5{filter:drop-shadow(0 0 14px #ff9a2a)}#gacha .gcard.g4{filter:drop-shadow(0 0 10px #d6a35a)}
  #gacha .gvid{position:absolute;inset:0;z-index:6;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center}
  #gacha .gvid video{max-width:100%;max-height:92%}#gacha .gvid small{opacity:.6;margin-top:6px}
  @media (max-height:500px){#gacha .gtalk{top:46px;font-size:13px;padding:6px 10px}#gacha .gpools{top:92px;bottom:34px;gap:8px}
    #gacha .gpool{padding:6px;gap:4px}#gacha .gpool h4{font-size:15px}#gacha .gpool button{min-width:80px;padding:5px 6px;font-size:12px}
    #gacha .gcard{width:84px;height:112px}#gacha .gcard .f{padding:10px 6px}#gacha .gcard .f b{font-size:10px}#gacha .gcard .f small{display:none}
    #gacha .ghead b{font-size:16px}#gacha .gprob{font-size:10px;bottom:6px}}`;
  document.head.appendChild(st);return d}
const GA_FACE={2:[2,0],3:[0,1],4:[1,1],5:[2,1]};
function gaSay(kind){const L=GA_TALK[kind]||GA_TALK.open;const el=GA.el&&GA.el.querySelector('.gtalk span');if(el)el.textContent=rnd(L)}
function gaDraw(){const d=gaBuild();d.querySelector('.gdice').innerHTML=`${iconHTML(['icons_set',1,1],24)} 운수 주사위 ${diceN()}개`;
  const P=S.gpity||{};
  d.querySelector('.gpools').innerHTML=Object.entries(GA_POOLS).map(([k,p])=>`<div class="gpool">${iconHTML(['icons_set',p.ic[0],p.ic[1]],56)}<h4>${p.n}</h4>
    <span class="pity">전설 확정까지 ${GA_PITY-(P[k]||0)}번</span>
    <div class="btns"><button data-gp="${k}" data-n="1" ${diceN()<1||GA.busy?'disabled':''}>1번 · 🎲1</button><button data-gp="${k}" data-n="10" ${diceN()<10||GA.busy?'disabled':''}>10번 · 🎲10</button></div></div>`).join('');
  d.querySelectorAll('[data-gp]').forEach(b=>b.onclick=()=>gaGo(b.dataset.gp,+b.dataset.n))}
function openGacha(){const d=gaBuild();d.classList.remove('hidden');GA.busy=false;GA.prevMusic=typeof BG!=='undefined'?BG.cur:null;music('gacha');gaSay(diceN()?'open':'none');gaDraw();gaFxStart()}
function gaClose(){if(!GA.el)return;GA.el.classList.add('hidden');cancelAnimationFrame(GA.raf);GA.raf=0;
  if(scene!=='battle'){if(!$('castle').classList.contains('hidden')){castleMusic();renderCastle()}else if(typeof villageMusic==='function')villageMusic();else castleMusic()}
  try{if(typeof tutHook==='function')tutHook('gachaClose')}catch(e){}}
/* 효과 그리기 (fx_gacha 4×6, 칸 192) */
function gaFxStart(){const c=GA.el.querySelector('.gfx');const ctx=c.getContext('2d');let last=performance.now();
  const loop=now=>{const dt=Math.min(.05,(now-last)/1000);last=now;const W2=c.clientWidth,H2=c.clientHeight;if(c.width!==W2||c.height!==H2){c.width=W2;c.height=H2}
    ctx.clearRect(0,0,c.width,c.height);GA.fx=GA.fx.filter(f=>(f.t+=dt)<f.dur);
    for(const f of GA.fx){if(!IMG.fx_gacha)break;const fr=f.loop?Math.floor(f.t*10)%4:Math.min(3,Math.floor(f.t/f.dur*4));const a=fr===3&&!f.loop?Math.max(0,1-(f.t-f.dur*.75)/(f.dur*.25)):1;
      ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;const sz=f.sz*Math.min(c.width,c.height);ctx.drawImage(IMG.fx_gacha,fr*192,f.row*192,192,192,f.x*c.width-sz/2,f.y*c.height-sz/2,sz,sz)}
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';GA.raf=requestAnimationFrame(loop)};
  cancelAnimationFrame(GA.raf);GA.raf=requestAnimationFrame(loop)}
function gaFx(row,dur,x,y,sz,loop){GA.fx.push({row,dur,x:x||.62,y:y||.55,sz:sz||.55,t:0,loop})}
const gaWait=ms=>new Promise(r=>setTimeout(r,ms));
function gaVideo(){return new Promise(ok=>{const box=GA.el.querySelector('.gvid'),v=box.querySelector('video');let done=false;
  const end=()=>{if(done)return;done=true;try{v.pause()}catch(e){}box.classList.add('hidden');box.onclick=null;ok()};
  v.src='assets/vid/vid_gacha_leg.mp4';box.classList.remove('hidden');box.onclick=end;v.onended=end;v.onerror=end;
  const p=v.play();if(p&&p.catch)p.catch(end);setTimeout(end,7000)})}
async function gaGo(pool,n){if(GA.busy)return;const res=gaRoll(pool,n);if(!res){gaSay('none');return}GA.busy=true;gaDraw();gaSay('roll');
  sfx('dice_rattle');gaFx(0,1.1,.62,.5,.42,true);await gaWait(1000);sfx('dice_land');
  const best=Math.max(...res.map(r=>r.g));gaFx(best>=5?4:best>=4?3:best>=3?2:1,1.3,.62,.5,best>=5?.8:.6);
  await gaWait(best>=5?700:500);if(best>=5)await gaVideo();
  const box=GA.el.querySelector('.gres'),cards=box.querySelector('.gcards');
  cards.innerHTML=res.map((r,i)=>{const it=ITEMS[r.id];const fc=GA_FACE[it.grade]||GA_FACE[2];const m=Object.entries(it.mods).slice(0,2).map(([k,v])=>`${MOD_NAME[k]||k} +${v}`).join(' · ');
    return`<div class="gcard g${it.grade}" data-i="${i}"><div class="in"><div class="b"></div><div class="f" style="background-position:${fc[0]*50}% ${fc[1]*100}%">${iconHTML(r.id,44)}<b style="color:${GRADE_COLOR[it.grade]}">${esc(it.name)}</b><small>${GRADE[it.grade]}${it.wproc?' · ◆ 고유 발동':''}</small><small>${esc(m)}</small></div></div></div>`}).join('');
  box.classList.remove('hidden');
  const els=[...cards.querySelectorAll('.gcard')];for(let i=0;i<els.length;i++){await gaWait(n>1?140:300);els[i].classList.add('flip');const g=res[i].g;
    sfx(g>=5?'rev_legend':g>=4?'rev_unique':g>=3?'rev_rare':'rev_common');if(g>=5)gaFx(5,1.4,.5,.5,.9)}
  gaSay(best>=5?'leg':'low');gaDraw()}
/* 마을 헤더에 주사위 수 */
const _renderCastleGA=renderCastle;renderCastle=function(...a){const r=_renderCastleGA(...a);try{const g=$('cGold');if(g&&S.flags.troops)g.innerHTML=`💰 ${S.gold.toLocaleString()} · 🎲 ${diceN()}`}catch(e){}return r};
/* 신당에 점복 천막 입구 */
const _viewChurchGA=viewChurch;viewChurch=function(){const h=_viewChurchGA();
  const card=`<div class="card gentry"><div class="ct">🔮 점복 천막 <span class="dim small">점복 무녀 별님이 뼈 주사위로 장비를 점지해 줘요</span></div>
    <div class="gerow"><img src="assets/p_seer.jpg" alt="" class="geimg"><div><div>운수 주사위 <b>${diceN()}</b>개 · 무기 점 · 방어구 점 · 장신구 점</div><small class="dim">전설 3% · 유니크 10% · 레어 35% · 희귀 52%</small></div>
    <button class="go" data-act="gacha">🎲 천막 들어가기</button></div></div>`;return card+h};
const _actGA=act;act=function(a,d){if(a==='gacha'){sfx('click');openGacha();return}return _actGA(a,d)};
(function(){const st=document.createElement('style');st.textContent=`.gentry .gerow{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.gentry .geimg{width:64px;height:64px;border-radius:50%;object-fit:cover;border:2px solid #c9a35a}.gentry .go{margin-left:auto}`;document.head.appendChild(st)})();

/* ---------- 막 첫 클리어 = 주사위 10 (게임 난도마다) ---------- */
function actLastOf(id){const i=chOf(id);if(i<0)return null;const ch=CHAPTERS[i];return ch.story&&ch.story.length&&ch.story[ch.story.length-1]===id?i:null}
const _battleRewardsGA=battleRewards;battleRewards=function(win){const id=W&&W.bid;const rep=_battleRewardsGA(win);
  try{if(win&&id&&!W.ev){const ci=actLastOf(id);if(ci!=null){const t=typeof tierOf==='function'?tierOf(id):0;const key=t+':'+ci;S.diceAct=S.diceAct||{};
    if(!S.diceAct[key]){S.diceAct[key]=1;S.dice=(S.dice||0)+10;saveGame();if(rep&&rep.drops)rep.drops.push('🎲 운수 주사위 +10 (막 첫 클리어)')}}}}catch(e){console.error(e)}
  return rep};
/* 이미 깬 막은 한 번에 소급 */
function diceRetro(){if(!S||S.flags.diceRetro)return;S.flags.diceRetro=1;S.diceAct=S.diceAct||{};let n=0;
  CHAPTERS.forEach((ch,i)=>{if(!ch.story||!ch.story.length)return;const last=ch.story[ch.story.length-1];
    const tiers=[0,1,2];for(const t of tiers){const key=t+':'+i;if(S.diceAct[key])continue;let done=false;
      if(t===0)done=!!(S.clears||{})[last];else{const j=typeof chJang==='function'?chJang(ch):1;done=!!(S.jtc&&S.jtc[j]&&S.jtc[j][t]&&S.jtc[j][t][last])}
      if(done){S.diceAct[key]=1;n++}}});
  if(n){S.dice=(S.dice||0)+n*10;saveGame();setTimeout(()=>toast(`🎲 지금까지 깬 막 ${n}개 — 운수 주사위 ${n*10}개를 받았어요 (신당 → 점복 천막)`),900)}else saveGame()}
const _showMapGA=showMap;showMap=function(...a){const r=_showMapGA(...a);try{diceRetro()}catch(e){console.error(e)}return r};
