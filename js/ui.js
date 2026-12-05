"use strict";
/* =====================================================================
   화면 · 입력 · 소리 · 지도 · 대화 · 전투 HUD · 결과 · 다올 성(장수/병영/상점/가방/도감)
   ===================================================================== */
const ASSET_LIST={fx_a:'assets/fx_a.jpg',fx_b:'assets/fx_b.jpg',bg_wanggeom:'assets/bg_wanggeom.jpg',p_supply:'assets/p_supply.jpg',pl_supply:'assets/pl_supply.jpg',p_remnant:'assets/p_remnant.jpg',pl_remnant:'assets/pl_remnant.jpg',pl_king:'assets/pl_king.jpg',p_mulgyeol:'assets/p_mulgyeol.jpg',p_wangji:'assets/p_wangji.jpg',p_pchief:'assets/p_pchief.jpg',p_imugi:'assets/p_imugi.jpg',bg_naru:'assets/bg_naru.jpg',bg_hancamp:'assets/bg_hancamp.jpg',bg_swamp:'assets/bg_swamp.jpg',m_swamp2:'assets/m_swamp2.jpg',m_riverbank:'assets/m_riverbank.jpg',m_naru:'assets/m_naru.jpg',m_reeds:'assets/m_reeds.jpg',m_plum:'assets/m_plum.jpg',m_caravan:'assets/m_caravan.jpg',m_islet:'assets/m_islet.jpg',m_swamp:'assets/m_swamp.jpg',m_imugi:'assets/m_imugi.jpg',map2:'assets/map2.jpg',t_pirate:'assets/t_pirate.png',t_mon2:'assets/t_mon2.png',g_piratechief:'assets/g_piratechief.png',g_imugi:'assets/g_imugi.png',g_wangji:'assets/g_wangji.png',pl_seolhwa:'assets/pl_seolhwa.jpg',pl_wolha:'assets/pl_wolha.jpg',pl_elia:'assets/pl_elia.jpg',pl_kasha:'assets/pl_kasha.jpg',pl_leon:'assets/pl_leon.jpg',pl_sera:'assets/pl_sera.jpg',pl_yeonhwa:'assets/pl_yeonhwa.jpg',pl_hayun:'assets/pl_hayun.jpg',pl_yul:'assets/pl_yul.jpg',world:'assets/world.jpg',m_academy:'assets/m_academy.jpg',m_meadow:'assets/m_meadow.jpg',m_farm:'assets/m_farm.jpg',m_hunter:'assets/m_hunter.jpg',m_caveent:'assets/m_caveent.jpg',m_cave:'assets/m_cave.jpg',map1:'assets/map1.jpg',bg_store:'assets/bg_store.jpg',bg_vchapel:'assets/bg_vchapel.jpg',bg_yard:'assets/bg_yard.jpg',bg_cavenight:'assets/bg_cavenight.jpg',bg_tavern:'assets/bg_tavern.jpg',bg_square:'assets/bg_square.jpg',bg_grad:'assets/bg_grad.jpg',bg_village:'assets/bg_village.jpg',bg_inn:'assets/bg_inn.jpg',p_headmaster:'assets/p_headmaster.jpg',p_chief:'assets/p_chief.jpg',p_granny:'assets/p_granny.jpg',p_wolfking:'assets/p_wolfking.jpg',p_gobchief:'assets/p_gobchief.jpg',p_hayun:'assets/p_hayun.jpg',p_yul:'assets/p_yul.jpg',t_militia:'assets/t_militia.png',g_granny:'assets/g_granny.png',t_mon:'assets/t_mon.png',g_gobchief:'assets/g_gobchief.png',g_wolfking:'assets/g_wolfking.png',g_hayun:'assets/g_hayun.png',g_yul:'assets/g_yul.png',worldmap:'assets/worldmap.jpg',forest:'assets/forest.jpg',fortress:'assets/fortress.jpg',ambush:'assets/ambush.jpg',bridge:'assets/bridge.jpg',convoy:'assets/convoy.jpg',throne:'assets/throne.jpg',p_king:'assets/p_king.jpg',g_gron:'assets/g_gron.png',g_seolhwa:'assets/g_seolhwa.png',g_elia:'assets/g_elia.png',g_wolha:'assets/g_wolha.png',p_wolha:'assets/p_wolha.jpg',p_elia:'assets/p_elia.jpg',p_seolhwa:'assets/p_seolhwa.jpg',g_belk:'assets/g_belk.png',p_gron:'assets/p_gron.jpg',p_belk:'assets/p_belk.jpg',bg_patrol:'assets/bg_patrol.jpg',bg_court:'assets/bg_court.jpg',bg_camp:'assets/bg_camp.jpg',bg_ruin:'assets/bg_ruin.jpg',bg_war:'assets/bg_war.jpg',bg_barracks:'assets/bg_barracks.jpg',bg_chapel:'assets/bg_chapel.jpg',bg_shop:'assets/bg_shop.jpg',bg_hall:'assets/bg_hall.jpg',title:'assets/title.jpg',
  t_daol:'assets/t_daol.png',t_empire:'assets/t_empire.png',g_sera:'assets/g_sera.png',g_yeonhwa:'assets/g_yeonhwa.png',
  g_kasha:'assets/g_kasha.png',g_leon:'assets/g_leon.png',p_leon:'assets/p_leon.jpg',p_sera:'assets/p_sera.jpg',p_yeonhwa:'assets/p_yeonhwa.jpg',p_kasha:'assets/p_kasha.jpg'};
const IMG={};
function loadAssets(){return Promise.all(Object.entries(ASSET_LIST).map(([k,src])=>new Promise(res=>{
  const im=new Image();im.onload=()=>{IMG[k]=im;res()};im.onerror=()=>res();im.src=src;})));}
const $=id=>document.getElementById(id);
const show=id=>$(id).classList.remove('hidden'),hide=id=>$(id).classList.add('hidden');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let toastTO;function toast(t){const el=$('toast');el.textContent=t;show('toast');clearTimeout(toastTO);toastTO=setTimeout(()=>hide('toast'),1800)}

/* ---------------- AUDIO ---------------- */
const AU={ctx:null,on:true,track:null,step:0,next:0,timer:null};
function audioInit(){if(AU.ctx)return;try{AU.ctx=new (window.AudioContext||window.webkitAudioContext)();
  AU.master=AU.ctx.createGain();AU.master.gain.value=.7;AU.master.connect(AU.ctx.destination);
  AU.music=AU.ctx.createGain();AU.music.gain.value=.22;AU.music.connect(AU.master);
  AU.sfx=AU.ctx.createGain();AU.sfx.gain.value=.5;AU.sfx.connect(AU.master);
  AU.noise=AU.ctx.createBuffer(1,AU.ctx.sampleRate*.5,AU.ctx.sampleRate);const d=AU.noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  AU.sfx.gain.value=.5*VOL.sfx;loadSfx()}catch(e){AU.ctx=null}}
function tone(f,t,dur,type,vol,dest,slide){const c=AU.ctx;const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
  if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g);g.connect(dest);o.start(t);o.stop(t+dur+.02)}
function noise(t,dur,vol,ftype,freq){const c=AU.ctx;const s=c.createBufferSource();s.buffer=AU.noise;const f=c.createBiquadFilter();f.type=ftype;f.frequency.value=freq;
  const g=c.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(f);f.connect(g);g.connect(AU.sfx);s.start(t);s.stop(t+dur+.02)}
const sfxLast={};
function sfx(name){if(!AU.ctx||!AU.on)return;const now=AU.ctx.currentTime;if(sfxLast[name]&&now-sfxLast[name]<.06)return;sfxLast[name]=now;
  switch(name){
    case'hit':noise(now,.08,.5,'bandpass',1800);tone(180,now,.07,'square',.12,AU.sfx,90);break;
    case'arrow':noise(now,.12,.25,'highpass',3000);break;
    case'magic':tone(660,now,.25,'sine',.18,AU.sfx,1320);tone(990,now+.03,.2,'triangle',.08,AU.sfx,1980);break;
    case'boom':noise(now,.4,.7,'lowpass',500);tone(90,now,.3,'sine',.3,AU.sfx,40);break;
    case'die':tone(330,now,.25,'square',.08,AU.sfx,110);break;
    case'heal':[523,659,784].forEach((f,i)=>tone(f,now+i*.05,.18,'triangle',.12,AU.sfx));break;
    case'skill':noise(now,.5,.5,'bandpass',900);[262,330,392,523].forEach((f,i)=>tone(f,now+i*.04,.5,'sawtooth',.06,AU.sfx));break;
    case'ult':noise(now,.7,.6,'bandpass',600);[196,262,330,392,523,659].forEach((f,i)=>tone(f,now+i*.05,.6,'sawtooth',.06,AU.sfx));break;
    case'click':tone(880,now,.06,'square',.06,AU.sfx);break;
    case'coin':tone(988,now,.08,'square',.07,AU.sfx);tone(1319,now+.08,.15,'square',.07,AU.sfx);break;
    case'lvup':[523,659,784,1047].forEach((f,i)=>tone(f,now+i*.07,.2,'square',.08,AU.sfx));break;
    case'win':[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,now+i*.13,.3,'square',.09,AU.sfx));break;
    case'lose':[392,349,311,262].forEach((f,i)=>tone(f,now+i*.22,.4,'triangle',.12,AU.sfx));break;
    case'order':tone(660,now,.07,'square',.07,AU.sfx);tone(880,now+.07,.08,'square',.07,AU.sfx);break;
  }}

/* ---------------- 효과음 녹음 파일 (audio/sfx) ---------------- */
const SFXS={hit:['hit1','hit2','hit3','hit4','hit5','hit6','hit7','hit8'],arrow:['arrow1','arrow2','arrow3','arrow4','arrow5','arrow6'],
  arrowrain:['arrowrain'],skill:['skill'],ult:['ult'],heal:['heal'],buff:['buff'],fox:['fox'],thunder:['thunder'],
  die:['die'],mdie:['mdie'],lvup:['lvup'],coin:['coin'],click:['click'],order:['order']};
const SFX_GAIN={hit:.42,arrow:.35,arrowrain:.55,skill:.7,ult:.8,heal:.55,buff:.7,fox:.6,thunder:.6,die:.45,mdie:.4,coin:.55,click:.45,order:.6,lvup:.6};
const SFX_GAP={hit:.09,arrow:.08,die:.12,mdie:.15};
const SFXB={};let sfxVoices=0;
function loadSfx(){const all=new Set(Object.values(SFXS).flat());
  all.forEach(k=>fetch(`audio/sfx/${k}.mp3`).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>new Promise((ok,no)=>AU.ctx.decodeAudioData(b,ok,no))).then(buf=>{SFXB[k]=buf}).catch(()=>{}))}
const sfxSynth=sfx;
sfx=function(name){if(!AU.ctx||!AU.on)return;const L=SFXS[name];const ready=L?L.filter(k=>SFXB[k]):[];
  if(!ready.length)return sfxSynth(name);
  const now=AU.ctx.currentTime;if(sfxLast[name]&&now-sfxLast[name]<(SFX_GAP[name]||.06))return;if(sfxVoices>=14)return;sfxLast[name]=now;
  const src=AU.ctx.createBufferSource(),g=AU.ctx.createGain();src.buffer=SFXB[ready[Math.random()*ready.length|0]];
  src.playbackRate.value=name==='hit'||name==='arrow'?.92+Math.random()*.16:1;g.gain.value=SFX_GAIN[name]||.5;
  src.connect(g);g.connect(AU.sfx);sfxVoices++;src.onended=()=>{sfxVoices--};src.start(now)};
const N=n=>440*Math.pow(2,(n-69)/12);
/* ---------------- BGM (mp3, 두 트랙 교차 반복) ---------------- */
const VOL=(()=>{try{return Object.assign({bgm:.7,sfx:.8},JSON.parse(localStorage.getItem('daol_vol')||'{}'))}catch(e){return{bgm:.7,sfx:.8}}})();
const saveVol=()=>{try{localStorage.setItem('daol_vol',JSON.stringify(VOL))}catch(e){}};
const BGM_FILES={title:'bgm_title',map:'bgm_map',castle:'bgm_castle',battle:'bgm_battle',tense:'bgm_tense',boss:'bgm_boss',sad:'bgm_sad',village:'bgm_village',cave:'bgm_cave',monster:'bgm_monster',river:'bgm_river',swamp:'bgm_swamp',imugi:'bgm_imugi',opening:'bgm_opening'};
const BG={cur:null,el:null,els:[],fail:{},unlocked:false,fadeIv:null};
function bgmVol(){return AU.on?VOL.bgm*.8:0}
function mkAudio(src){const a=new Audio(src);a.preload='auto';a.volume=0;return a}
function fadeTo(a,target,ms,done){const st=a.volume,t0=performance.now();const step=()=>{const k=Math.min(1,(performance.now()-t0)/ms);const tg=target===null?bgmVol():target;
  try{a.volume=Math.max(0,Math.min(1,st+(tg-st)*k))}catch(e){}if(k<1)requestAnimationFrame(step);else done&&done()};step()}
function music(name){
  if(name===BG.cur&&BG.el&&!BG.el.paused)return;
  BG.cur=name;
  const old=BG.el;if(old){fadeTo(old,0,700,()=>{old.pause()});BG.el=null}
  if(BG.loopEl){const o=BG.loopEl;BG.loopEl=null;fadeTo(o,0,500,()=>o.pause())}
  if(!name){chip(null);return}
  if(BG.fail[name]||!BGM_FILES[name]){chip(name==='title'||name==='castle'||name==='sad'||name==='village'?'map':name==='tense'||name==='boss'||name==='monster'||name==='cave'?'battle':name);return}
  chip(null);
  const a=mkAudio(`audio/${BGM_FILES[name]}.mp3`);a.onerror=()=>{BG.fail[name]=true;if(BG.cur===name)chip(name==='battle'||name==='tense'||name==='boss'?'battle':'map')};
  a.ontimeupdate=()=>loopWatch(a,name);BG.el=a;
  const p=a.play();if(p&&p.catch)p.catch(()=>{});fadeTo(a,null,900);
}
function loopWatch(a,name){if(BG.el!==a||BG.cur!==name||!a.duration)return;
  if(a.currentTime>a.duration-2.4&&!a._handed){a._handed=true;const b=mkAudio(a.src);b.ontimeupdate=()=>loopWatch(b,name);
    const p=b.play();if(p&&p.catch)p.catch(()=>{});fadeTo(b,null,2200);fadeTo(a,0,2300,()=>a.pause());BG.el=b}}
function jingle(name){if(!AU.on)return;const a=new Audio(`audio/${name}.mp3`);a.volume=Math.min(1,VOL.bgm*.9);const p=a.play();if(p&&p.catch)p.catch(()=>{})}
function applyVol(){if(BG.el)BG.el.volume=bgmVol();if(AU.sfx)AU.sfx.gain.value=.5*VOL.sfx*(AU.on?1:0);if(AU.music)AU.music.gain.value=.22*VOL.bgm}
function volUI(){return`<div class="volrow"><label>배경음악 <input type="range" min="0" max="100" value="${Math.round(VOL.bgm*100)}" data-vol="bgm"></label>
  <label>효과음 <input type="range" min="0" max="100" value="${Math.round(VOL.sfx*100)}" data-vol="sfx"></label></div>`}
document.addEventListener('input',e=>{const r=e.target.closest('[data-vol]');if(!r)return;VOL[r.dataset.vol]=r.value/100;saveVol();applyVol()});
function battleBgm(def){return def.bgm||(def.win==='boss'?'boss':'battle')}

const TRACKS={
  battle:{bpm:148,lead:[69,72,76,81,79,76,74,76,77,76,74,72,71,72,74,76,69,72,76,81,83,81,79,76,77,79,81,77,76,74,71,0],
          bass:[45,45,57,45,45,45,57,45,41,41,53,41,43,43,55,43,45,45,57,45,45,45,57,45,41,41,53,41,40,40,52,40]},
  map:{bpm:92,lead:[64,0,67,0,71,0,69,67,65,0,69,0,72,0,71,69,64,0,67,0,71,0,74,72,71,0,69,0,67,0,64,0],
       bass:[40,52,47,52,40,52,47,52,41,53,48,53,41,53,48,53,43,55,50,55,43,55,50,55,40,52,47,52,40,52,45,52]}};
function chip(name){AU.track=name;AU.step=0;if(AU.timer)clearInterval(AU.timer);if(!AU.ctx||!name)return;AU.next=AU.ctx.currentTime+.1;
  AU.timer=setInterval(()=>{if(!AU.ctx||!AU.track)return;const tr=TRACKS[AU.track];const st=60/tr.bpm/2;
    while(AU.next<AU.ctx.currentTime+.25){const i=AU.step%32;const l=tr.lead[i],b=tr.bass[i];
      if(AU.on){if(l)tone(N(l),AU.next,st*.9,'square',.09,AU.music);if(b)tone(N(b),AU.next,st*.95,'triangle',.22,AU.music);
        if(AU.track==='battle'&&i%4===2)noise(AU.next,.05,.08,'highpass',6000)}AU.next+=st;AU.step++}},60)}

/* ---------------- CANVAS ---------------- */
const cv=$('c'),ctx=cv.getContext('2d');let DPR=1,VW=0,VH=0;
function resize(){DPR=Math.min(window.devicePixelRatio||1,2);VW=innerWidth;VH=innerHeight;cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR)}
addEventListener('resize',()=>{resize();if(scene==='map'&&!$('mapui').classList.contains('hidden'))showMap()});resize();
let scene='title',paused=false,dialogOpen=false;

function render(){
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#0b0a10';ctx.fillRect(0,0,cv.width,cv.height);ctx.imageSmoothingEnabled=false;
  if(scene==='battle'&&W)renderBattle();else drawMapBg();
}
/* ---------------- MAP ---------------- */
function mapImg(){return IMG[CHAPTERS[curChapter()].map]||IMG.worldmap}
function mapView(){const im=mapImg();const s=Math.max(VW/im.width,VH/im.height);return{s,ox:(VW-im.width*s)/2,oy:(VH-im.height*s)/2}}
function drawMapBg(){const im=mapImg();if(!im)return;const v=mapView();ctx.imageSmoothingEnabled=true;
  ctx.drawImage(im,v.ox*DPR,v.oy*DPR,im.width*v.s*DPR,im.height*v.s*DPR);
  if(scene==='map'){ctx.save();ctx.setTransform(DPR,0,0,DPR,0,0);ctx.lineWidth=3;
    const CH=CHAPTERS[curChapter()];const pts=[CH.hub,...CH.story.map(id=>BATTLES[id].node)];
    pts.forEach((p,i)=>{if(!i)return;const a=pts[i-1];const done=i===1||isCleared(CH.story[i-2]);
      ctx.strokeStyle=done?'rgba(255,220,120,.95)':'rgba(255,240,200,.45)';ctx.setLineDash(done?[]:[6,8]);ctx.beginPath();
      ctx.moveTo(v.ox+a[0]*v.s,v.oy+a[1]*v.s);ctx.lineTo(v.ox+p[0]*v.s,v.oy+p[1]*v.s);ctx.stroke()});ctx.restore()}}
function showMap(){
  scene='map';W=null;mmBg=null;hide('hud');hide('title');show('mapui');applyFaction();
  const ci=curChapter();const ch=CHAPTERS[ci];music(ch.no===2?'river':ch.no===3?'snow':ch.no===4?'foxforest':ch.no===5&&BGM_FILES.okjeo?'okjeo':ch.no<5?'village':'map');
  const ui=$('mapui');ui.innerHTML='';const v=mapView();const nx0=nextStory();const nx=nx0&&chOf(nx0)===ci?nx0:null;
  const chDone=ch.story.filter(isCleared).length;const HUB=ch.no<8?'하랑 마을':'왕검성',HI=ch.no<8?'🏡':'🏰';
  const ban=document.createElement('div');ban.className='banner';
  ban.innerHTML=`<b>${ch.no}막 · ${ch.name}</b>${ch.preview?' <span class="dim">(체험판)</span>':''} <span class="dim">${chDone}/${ch.story.length}</span> · <span class="gold">💰 ${S.gold.toLocaleString()}</span> · 💧 ${S.holy}<br><small>${nx?'⚔ 다음: '+BATTLES[nx].name:nx0?'다른 막에 진행할 전투가 있어요':ch.no+'막 완료! 보조 전투로 계속 성장할 수 있어요'}</small>`;ui.appendChild(ban);
  const opened=CHAPTERS.map((c,i)=>i).filter(chUnlocked);
  if(opened.length>1){const sw=document.createElement('button');sw.className='mapact';sw.textContent='📜 막 선택 ('+ch.no+'막)';
    sw.onclick=()=>{sfx('click');const k=opened.indexOf(ci);viewCh=opened[(k+1)%opened.length];showMap()};ui.appendChild(sw)}
  const pos=p=>[v.ox+p[0]*v.s,v.oy+p[1]*v.s];
  const mk=(p,html,cls,fn,title)=>{const b=document.createElement('button');b.className='node '+cls;b.innerHTML=html;if(title)b.title=title;
    const [x,y]=pos(p);b.style.left=x+'px';b.style.top=y+'px';if(fn)b.onclick=()=>{sfx('click');fn()};ui.appendChild(b);return b};
  const castleOpen=!!S.flags.troops;const lockMsg=`「${BATTLES.a1_2.name}」을 끝내면 ${HUB}을 쓸 수 있어요`;
  mk(ch.hub,castleOpen?`${HI} ${HUB}<small>${isRoyal()?'장수 · 병영 · 신당 · 장터':'움집 · 훈련장 · 신당 · 장터'}</small>`:`🔒 ${HUB}<small>「${BATTLES.a1_2.name}」 이후</small>`,castleOpen?'castle':'locked',()=>castleOpen?openCastle():toast(lockMsg));
  ch.story.forEach((id,i)=>{const d=BATTLES[id];const done=isCleared(id);
    if(id===nx)mk(d.node,`⚔ ${i+1}. ${d.name}<small>적 Lv${d.enemyLv}${d.tint==='night'?' · 밤':d.tint==='dusk'?' · 해질녘':''}${d.heroesOnly?' · 장수만':''}</small>`,'next',()=>startStage(id));
    else mk(d.node,done?'✔':'·','sdot '+(done?'done':'locked'),()=>toast(done?`${i+1}. ${d.name} — 완료`:`${i+1}. ${d.name} — 아직 갈 수 없어요`),d.name)});
  ch.side.forEach(id=>{const d=BATTLES[id];if(!sideOpen(id))return;const c=S.clears[id]||0;
    mk(d.node,`♻ ${d.name}<small>보조 · 적 Lv${battleLevel(d)}${c?` · ${c}회`:''}</small>`,'side',()=>startStage(id))});
  const mb=document.createElement('button');mb.className='mapmenu';mb.textContent='☰ 메뉴';mb.onclick=()=>{sfx('click');openMapMenu()};ui.appendChild(mb);
  const cb=document.createElement('button');cb.className='mapcastle';cb.textContent=castleOpen?`${HI} ${HUB}`:`🔒 ${HUB}`;
  cb.onclick=()=>{sfx('click');castleOpen?openCastle():toast(lockMsg)};ui.appendChild(cb);
}

/* ---------------- DIALOG ---------------- */
let dlgQueue=[],dlgDone=null,dlgTyping=null;
const ST_KEYS=new Set(['chief','elia','gobchief','granny','hayun','headmaster','imugi','kasha','king','leon','mulgyeol','pchief','remnant','seolhwa','sera','supply','wangji','wolfking','wolha','yeonhwa','yul']);
const STG={L:null,R:null,last:null,t:{}};
setTimeout(()=>ST_KEYS.forEach(k=>{const i=new Image();i.src=`assets/st_${k}.webp?v=${(window.STV||{})[k]||1}`}),2500);
/* 대화 그림이 바라보는 쪽(그림 기준): L=왼쪽, R=오른쪽, 없으면 정면.
   왼쪽 자리에 선 인물은 오른쪽을, 오른쪽 자리에 선 인물은 왼쪽을 보도록 좌우를 뒤집음 */
const ST_FACE={bangul:'L',danhwa:'L',deotbal:'L',dolgen:'L',hook:'L',huntress:'L',imugi:'L',kkokdu:'L',duchi:'R',gobchief:'R',malttuk:'R'};
function stFlip(key,side){const f=ST_FACE[key];return side==='L'?f==='L':f==='R'}
function stageReset(){STG.L=STG.R=STG.last=null;['stL','stR'].forEach(id=>{const e=$(id);e.classList.remove('in','dim','flip');e.removeAttribute('src')})}
function stageShow(key){
  const el=s=>$(s==='L'?'stL':'stR');
  if(!key||!ST_KEYS.has(key)){['L','R'].forEach(s=>STG[s]&&el(s).classList.add('dim'));$('dialog').classList.remove('staged');return}
  $('dialog').classList.add('staged');show('stage');
  let side=STG.L===key?'L':STG.R===key?'R':null;
  if(!side){side=STG.last==='L'?'R':'L';const e=el(side);const put=()=>{e.src=`assets/st_${key}.webp?v=${(window.STV||{})[key]||1}`;e.classList.toggle('flip',stFlip(key,side));void e.offsetWidth;e.classList.remove('dim');e.classList.add('in')};
    clearTimeout(STG.t[side]);if(STG[side]){e.classList.remove('in');STG.t[side]=setTimeout(put,300)}else put();STG[side]=key}
  else{el(side).classList.remove('dim');if(!el(side).classList.contains('in'))el(side).classList.add('in')}
  const o=side==='L'?'R':'L';if(STG[o])el(o).classList.add('dim');STG.last=side}
function runDialog(lines,done){dlgQueue=lines.slice();dlgDone=done;dialogOpen=true;hide('scenebg');stageReset();show('stage');show('dialog');nextLine()}
function nextLine(){
  if(dlgTyping){clearInterval(dlgTyping.iv);$('dlgTxt').textContent=dlgTyping.full;dlgTyping=null;return}
  if(!dlgQueue.length){hide('dialog');hide('scenebg');stageReset();hide('stage');dialogOpen=false;const f=dlgDone;dlgDone=null;f&&f();return}
  const [who,txt,bg]=dlgQueue.shift();const sp=SPEAK[who];$('dlgWho').textContent=sp[0];
  const sb=$('scenebg');if(bg==='throne'||bg==='bg_wanggeom')music('castle');if(bg==='none')hide('scenebg');else if(bg){sb.style.backgroundImage=`url(${ASSET_LIST[bg]})`;show('scenebg')}
  stageShow(sp[1]?sp[1].slice(2):null);
  const im=$('dlgImg');if(sp[1]){im.src=ASSET_LIST['pl_'+sp[1].slice(2)]||ASSET_LIST[sp[1]];im.classList.remove('hidden')}else im.classList.add('hidden');
  let i=0;$('dlgTxt').textContent='';const full=txt;
  dlgTyping={full,iv:setInterval(()=>{i+=2;$('dlgTxt').textContent=full.slice(0,i);if(i>=full.length){clearInterval(dlgTyping.iv);dlgTyping=null}},28)};sfx('click');
}
$('dialog').addEventListener('pointerdown',e=>{e.stopPropagation();nextLine()});

/* ---------------- BATTLE FLOW ---------------- */
function startStage(id){hide('mapui');const d=BATTLES[id];
  const lines=d.side?[['sys',`보조 전투 「${d.name}」 — 적 Lv${battleLevel(d)}\n${d.objective}\n반복할 수 있어요. 경험치는 스토리 전투의 60%, 레벨 차이가 크면 줄어듭니다.`]]:(d.pre||[]);
  runDialog(lines,()=>beginBattle(id))}
function beginBattle(id){hide('mapui');newBattle(id);W.auto=S.auto;scene='battle';show('hud');buildHud();music(battleBgm(W.def));paused=false;
  hint(matchMedia('(pointer:coarse)').matches?'왼쪽을 끌어 이동 · 땅/적 탭 · 오른쪽 위 [자동]':'WASD 이동 · 클릭 이동/공격 · 1~4 명령 · Tab 교대 · E·F 일반스킬 · G 함성 · Space·Q 필살기 · R 궁극기 · Z X C 소모품')}
function endBattle(win){
  W.over=win?'win':'lose';music(null);jingle(win?'jingle_win':'jingle_lose');const myW=W;
  setTimeout(()=>{if(W!==myW)return;const firstClear=win&&!isCleared(W.bid);const rep=battleRewards(win);showResult(rep,firstClear)},win?1300:1100);
}
/* 계속: 같은 장(막)의 다음 스토리 전투로 바로 이어 감 (막의 마지막·보조 전투면 지도로) */
function nextStoryOf(id){const d=BATTLES[id];if(!d||d.side)return null;for(const C of CHAPTERS){const i=C.story.indexOf(id);if(i>=0){const n=C.story[i+1];return n&&BATTLES[n]?n:null}}return null}
function afterStory(id,firstClear,then){const d=BATTLES[id];
  if(!firstClear||d.side){then();return}
  runDialog(d.post||[],()=>{if(d.after&&JOIN[d.after]){joinGen(d.after);then();return}
    if(d.after&&STORY_EVENTS[d.after]&&!S.flags[d.after]){runDialog(STORY_EVENTS[d.after],()=>{
      if(d.after==='militia')grantMilitia();else if(d.after==='royal'){if(!S.flags.troops)grantMilitia();grantRoyalTroops()}else if(d.after==='troops')grantStartingTroops();
      S.flags[d.after]=true;saveGame();then()})}else then()})}
const fmtT=t=>Math.floor(t/60)+'분 '+String(Math.floor(t%60)).padStart(2,'0')+'초';
function showResult(rep,firstClear){
  const box=$('modalBox');const win=rep.win;
  const alive=W.units.filter(u=>u.team===0&&!u.isGen&&!u.escort&&!u.dead).length;const fallen=(rep.dead||[]).length;const tot=alive+fallen;
  const gens=rep.gens.map(g=>{const G=GEN[g.k],gg=S.gens[g.k];const up=g.to>g.from;const pct=gg.lv>=GEN_MAX?100:gg.exp/genNext(gg.lv)*100;
    return`<div class="vgen ${up?'up':''}"><img src="${ASSET_LIST[G.pt]}"><div class="vg"><div class="vgn"><b>${G.name}</b><span>Lv ${g.to}</span>${up?'<em>▲ 레벨 업</em>':''}</div>
      <div class="vbar"><i data-w="${pct}"></i></div><small>경험치 +${g.exp}${up?` · 특성 +${(g.to-g.from)*STAT_PTS_PER_LV} · 스킬 +${(g.to-g.from)*SKILL_PTS_PER_LV}`:''}</small></div></div>`}).join('');
  const prof=rep.profUps.map(([c,a,b])=>`${CLS[c].name} ${a}→${b}`).join(', ');
  const loot=[];
  if(win)loot.push(`<div class="vloot gold"><span class="vi">💰</span><b>+${rep.gold.toLocaleString()}</b><small>금화${rep.first?' · 첫 승리 보너스':''}</small></div>`);
  if(rep.holy)loot.push(`<div class="vloot"><span class="vi">💧</span><b>+${rep.holy}</b><small>${HOLY_NAME}</small></div>`);
  rep.drops.forEach(d=>loot.push(`<div class="vloot${/\[전설\]/.test(d)?' lg5':/\[유니크\]/.test(d)?' lg4':''}"><span class="vi">🎁</span><b>${esc(d)}</b><small>전리품</small></div>`));
  const ev=rep.events.map(e=>{const it=ITEMS[e.item];return`<div class="vrare" style="--gc:${GRADE_COLOR[it.grade]}">${iconHTML(e.item,44)}<span><small>${GRADE[it.grade]} 장비 획득</small><b>${esc(it.name)}</b><small>${esc(e.text)}</small></span></div>`}).join('');
  box.innerHTML=`<div class="vic ${win?'win':'lose'}">
   <div class="vban"><img src="assets/${win?'ban_victory':'ban_defeat'}.png" alt="" onload="this.parentNode.classList.add('img')" onerror="this.remove()"><span class="vtxt">${win?'승 리':'패 배'}</span></div>
   <div class="vsub">${esc(W.def.name)}${win?'':' — 장수가 모두 쓰러졌습니다'}</div>
   <div class="vrow3"><div><small>쓰러뜨린 적</small><b>${W.kills}</b></div><div><small>전투 시간</small><b>${fmtT(W.time)}</b></div>${tot?`<div><small>살아남은 병사</small><b>${alive}<span>/${tot}</span></b></div>`:`<div><small>버틴 장수</small><b>${W.gens.filter(g=>!g.dead).length}<span>/${W.gens.length}</span></b></div>`}</div>
   ${ev}
   ${loot.length?`<div class="vsec">전리품</div><div class="vloots">${loot.join('')}</div>`:''}
   <div class="vsec">${win?'공을 세운 이들':'얻은 경험'}</div><div class="vgens">${gens}</div>
   <div class="vnote">병사 레벨 업 ${rep.troopUps}회${prof?` · 숙련도 ${prof}`:''}${rep.drafted?` · 마을 자원병 ${rep.drafted}명 합류`:''}</div>
   ${fallen?`<div class="vfallen"><b>✦ 돌아오지 못한 이들 ${fallen}명</b><small>${rep.dead.map(t=>esc(t.name)+'('+CLS[t.cls].name+')').join(' · ')}</small><small class="dim">신당에서 ${HOLY_NAME}로 기도하면 되살릴 수 있어요</small></div>`:''}
   <div class="btnrow">${win?'<button id="mOk" class="primary">계속</button>':''}${!win||rep.side?'<button id="mRetry">'+(win?'한 번 더':'다시 도전')+'</button>':''}${S.flags.troops||W.def.after==='militia'?`<button id="mCastle">${hubName()}${(j=>j>0&&j!==8?'으로':'로')(/[가-힣]/.test(hubName().slice(-1))?(hubName().slice(-1).charCodeAt(0)-0xAC00)%28:0)}</button>`:''}</div></div>`;
  show('modal');requestAnimationFrame(()=>requestAnimationFrame(()=>box.querySelectorAll('.vbar i').forEach(b=>b.style.width=b.dataset.w+'%')));
  if(rep.gens.some(g=>g.to>g.from))setTimeout(()=>sfx('lvup'),400);
  const bid=W.bid;
  if($('mOk'))$('mOk').onclick=()=>{CT.fresh=true;hide('modal');hide('hud');afterStory(bid,firstClear,()=>{const nx=nextStoryOf(bid);if(nx){showMap();startStage(nx)}else showMap()})};
  if($('mRetry'))$('mRetry').onclick=()=>{hide('modal');beginBattle(bid)};
  if($('mCastle'))$('mCastle').onclick=()=>{CT.fresh=true;hide('modal');hide('hud');afterStory(bid,firstClear,()=>{showMap();openCastle()})};
}
let hintTO;function hint(t){$('hint').textContent=t;show('hint');clearTimeout(hintTO);hintTO=setTimeout(()=>hide('hint'),9000)}

/* ---------------- HUD ---------------- */
function buildHud(){
  layoutGens();$('foes').innerHTML='';$('foes').dataset.k='';
  const q=$('quick');q.innerHTML='';
  S.quick.forEach((id,i)=>{const b=document.createElement('button');b.className='qbtn';b.id='q'+i;
    b.addEventListener('pointerdown',e=>{e.stopPropagation();if(id&&useCons(id))updateHud()});q.appendChild(b)});
  mmBg=null;updateHud();
}
const CARD_W=[100,86];
function layoutGens(){if(!W)return;const box=$('gens');box.innerHTML='';
  const avail=VW/2-14;const n1=Math.max(1,Math.floor((avail+4)/(CARD_W[0]+4)));
  const rows=[document.createElement('div'),document.createElement('div')];rows[0].className='grow r1';rows[1].className='grow r2';
  W.gens.forEach((g,i)=>{const G=GEN[g.gen];const d=document.createElement('div');d.className='gcard';d.id='gc'+i;
    d.innerHTML=`<img src="${ASSET_LIST[G.pt]}" title="상태 보기"><div class="gi"><div class="nm">${G.name}<span class="lv">${g.lv}</span></div><div class="bar"><i id="hp${i}"></i></div><div class="ord" id="ord${i}"></div></div>`;
    d.onclick=()=>switchGen(i);d.querySelector('img').onclick=e=>{e.stopPropagation();openGenStatus(i)};rows[i<n1?0:1].appendChild(d)});
  box.appendChild(rows[0]);if(rows[1].children.length)box.appendChild(rows[1]);
  box.style.setProperty('--rows',rows[1].children.length?2:1)}
addEventListener('resize',()=>{if(scene==='battle'&&W){layoutGens();updateHud()}});
function foeList(){return W.units.filter(u=>u.team===1&&(u.isGen||u.bossName)&&!u.dead)}
function updateFoes(){const box=$('foes');const L=foeList();const key=L.map(u=>u.id).join(',');
  if(box.dataset.k!==key){box.dataset.k=key;box.innerHTML=L.map(u=>{const G=u.gen?GEN[u.gen]:null;const pt=G?ASSET_LIST[G.pt]:u.bossPt?ASSET_LIST[u.bossPt]:'';
      const nm=G?G.name:u.bossName.replace(/^.*\s/,'');return`<div class="gcard foe" id="fc${u.id}" title="${esc(G?G.title:u.bossName)}">${pt?`<img src="${pt}">`:'<i class="noimg">⚑</i>'}<div class="gi"><div class="nm">${esc(nm)}<span class="lv">${u.lv}</span></div><div class="bar"><i></i></div><div class="ord">${G?'적장':'적 대장'}</div></div></div>`}).join('')}
  L.forEach(u=>{const c=$('fc'+u.id);if(!c)return;c.querySelector('.bar i').style.width=Math.max(0,u.hp/u.maxhp*100)+'%';c.classList.toggle('alert',!!(W.groups[u.group]&&W.groups[u.group].aggro))})}
function updateHud(){
  if(!W)return;updateFoes();
  W.gens.forEach((g,i)=>{$('hp'+i).style.width=Math.max(0,g.hp/g.maxhp*100)+'%';
    const n=W.units.filter(u=>!u.dead&&u.team===0&&!u.isGen&&u.squad===i).length;
    $('ord'+i).textContent=`${n}명·${ORD_NAME[W.squads[i].order]}`;
    $('gc'+i).classList.toggle('sel',i===W.ctrl);$('gc'+i).classList.toggle('dead',g.dead)});
  const ord=W.squads[W.ctrl].order;document.querySelectorAll('[data-ord]').forEach(b=>b.classList.toggle('on',b.dataset.ord===ord));
  const C=ctrlGen(),G=GEN[C.gen],lo=innerHeight<=430;const sk=C.gen+(lo?1:0);
  if($('skillName').dataset.k!==sk){$('skillName').dataset.k=sk;$('skillName').innerHTML=skillIcon(G.skill,lo?32:48);$('skillNm').textContent=G.skillName}
  if(typeof nskHud==='function')nskHud(C,lo);
  const o1=isOpen(C.gen,'s1'),o2=isOpen(C.gen,'s2');$('skillBtn').classList.toggle('off',!o1);$('skill2Btn').classList.toggle('off',!o2);
  orbCd('skill',Math.max(0,C.skillT),G.skillCd*(1-C.cdr/100),o1);
  if(G.skill2){const k2=C.gen+(lo?1:0);if($('skill2Name').dataset.k!==k2){$('skill2Name').dataset.k=k2;$('skill2Name').innerHTML=skillIcon(G.skill2,lo?22:32);$('skill2Nm').textContent=G.skill2Name}
    orbCd('skill2',skill2Left(C),skill2Max(C),o2)}
  const ult=genUlt(C);const uk=C.gen+(ult||'')+(lo?1:0);if($('ultName').dataset.k!==uk){$('ultName').dataset.k=uk;$('ultName').innerHTML=ult?skillIcon(ult,lo?24:36):'<span style="font-size:'+(lo?16:22)+'px;line-height:1">🔒</span>';$('ultNm').textContent=ult?ULT[ult].name:'궁극기'}$('ultBtn').classList.toggle('off',!ult);
  orbCd('ult',ult?Math.max(0,C.ultT):0,ult?ULT[ult].cd*(1-C.cdr/100):1,!!ult);
  $('autoBtn').classList.toggle('on',!!W.auto);$('autoBtn').textContent=W.auto?'⚔ 자동 켜짐':'⚔ 자동';
  {const m=S.autoSkill||'all',b=$('autoSkBtn');b.classList.toggle('hidden',!W.auto);b.textContent=AUTO_SK[m];b.classList.toggle('on',m==='all');b.classList.toggle('half',m==='skill')}
  $('spdBtn').textContent='▶ ×'+S.speed;
  S.quick.forEach((id,i)=>{const b=$('q'+i);if(!b)return;const n=id?(S.cons[id]||0):0;
    const qk=id+'|'+n+'|'+(innerHeight<=430?1:0);if(b.dataset.k!==qk){b.dataset.k=qk;
    b.innerHTML=id?`${iconHTML(id,innerHeight<=430?18:28)}<span class="qn">${CONS[id].name}</span><span class="qk">${'ZXCVBN'[i]}</span><span class="qc">${n}</span>`:`<span class="qn dim">빈 칸</span><span class="qk">${'ZXCVBN'[i]}</span>`}
    b.classList.toggle('off',!n)});
  const left=W.units.filter(u=>!u.dead&&u.team===1).length;
  $('objtxt').innerHTML=esc(W.st.objective)+`<br><span class="dim">적 Lv${W.enemyLv} · 남은 적 ${left}</span>`;

}
function orbCd(k,t,max,ok){const b=$(k+'Btn'),p=ok&&max>0?Math.min(100,t/max*100):0;$(k+'Cd').style.setProperty('--p',p);
  $(k+'CdT').textContent=ok&&t>0.05?(t<10?Math.ceil(t*10)/10:Math.ceil(t)).toFixed(t<10?1:0):'';
  const rd=ok&&t<=0.05;if(rd&&b.classList.contains('cooling')){b.classList.remove('fired');void b.offsetWidth;b.classList.add('fired')}
  b.classList.toggle('ready',rd);b.classList.toggle('cooling',ok&&!rd)}
['skill','ult'].forEach(k=>{const im=new Image();im.onload=()=>document.body.classList.add(k==='skill'?'hasSkFrame':'hasUlFrame');im.src='assets/frame_'+k+'.png'});
function switchGen(i,auto){if(!W||W.over)return;if(!alive(W.gens[i])||i===W.ctrl)return;W.ctrl=i;clickGoal=null;if(!auto)sfx('order');updateHud()}
function setOrder(o){if(!W||W.over)return;const sq=W.squads[W.ctrl];sq.order=o;const C=ctrlGen();if(o==='hold')sq.hold={x:C.x,y:C.y};
  W.units.forEach(u=>{if(u.team===0&&u.squad===W.ctrl)u.tT=0});pushText(C.x,C.y-70,`${GEN[C.gen].name} 부대: ${ORD_NAME[o]}!`,'#ffe27a',1);sfx('order');updateHud()}
document.querySelectorAll('[data-ord]').forEach(b=>b.addEventListener('pointerdown',e=>{e.stopPropagation();setOrder(b.dataset.ord)}));
$('skillBtn').addEventListener('pointerdown',e=>{e.stopPropagation();if(W&&!W.over)useSkill(ctrlGen())});
$('skill2Btn').addEventListener('pointerdown',e=>{e.stopPropagation();if(!W||W.over)return;useSkill2(ctrlGen())});
$('ultBtn').addEventListener('pointerdown',e=>{e.stopPropagation();if(!W||W.over)return;const C=ctrlGen();if(!genUlt(C))toast(`${GEN[C.gen].name}: Lv${ULT_UNLOCK[0]}이 되면 첫 궁극기가 열려요`);else useUlt(C)});
$('switchBtn').addEventListener('pointerdown',e=>{e.stopPropagation();if(W){const n=nextGen();if(n>=0)switchGen(n)}});
$('pauseBtn').onclick=()=>openMenu();
$('sndBtn').onclick=()=>{AU.on=!AU.on;$('sndBtn').textContent=AU.on?'♪':'♪̸';applyVol()};
const AUTO_SK={all:'✦ 기술 모두 자동',skill:'✦ 필살기만 자동',none:'✦ 기술 수동'};
$('autoSkBtn').onclick=()=>{if(!W)return;const o=['all','skill','none'];S.autoSkill=o[(o.indexOf(S.autoSkill||'all')+1)%3];saveGame();sfx('order');
  toast({all:'자동 전투: 필살기·궁극기를 알아서 써요',skill:'자동 전투: 필살기만 알아서 쓰고, 궁극기는 직접 눌러요',none:'자동 전투: 필살기·궁극기는 직접 눌러요'}[S.autoSkill]);updateHud()};
$('autoBtn').onclick=()=>{if(!W)return;W.auto=!W.auto;S.auto=W.auto;saveGame();sfx('order');updateHud()};
$('spdBtn').onclick=()=>{S.speed=S.speed>=2?1:2;saveGame();sfx('click');updateHud()};
function openMenu(){if(!W||W.over)return;paused=true;const box=$('modalBox');
  box.innerHTML=`<h2>일시정지</h2><div class="help"><b>이동</b> WASD·방향키, 땅 클릭 / 모바일은 화면 왼쪽 끌기·탭<br>
  <b>공격</b> 적에게 다가가면 자동 공격, 적을 클릭(탭)하면 쫓아가 공격<br><b>부대 명령</b> 1 따라와 · 2 돌격 · 3 대기 · 4 후퇴 (지금 고른 장수의 부대)<br>
  <b>장수 교대</b> Tab · <b>필살기</b> Space · <b>필살기2</b> Q · <b>궁극기</b> R · <b>소모품</b> Z X C<br><b>자동 전투</b> 오른쪽 위 [자동] · <b>배속</b> [▶ ×1/×2]<br><b>확대/축소</b> 마우스 휠, + / − 키</div>${volUI()}
  <div class="btnrow"><button id="mRes">계속하기</button><button id="mRe">전투 다시 시작</button><button id="mMap2">지도로 나가기</button></div>`;show('modal');
  $('mRes').onclick=()=>{hide('modal');paused=false};
  const lost=W.fallenTroops.length;
  if(lost)box.querySelector('.help').insertAdjacentHTML('afterend',`<div class="dim small">지금 나가거나 다시 시작해도 이미 쓰러진 병사 ${lost}명은 무덤으로 갑니다.</div>`);
  $('mRe').onclick=()=>{hide('modal');commitDeaths();beginBattle(W.bid)};
  $('mMap2').onclick=()=>{hide('modal');paused=false;commitDeaths();showMap()}}

/* ---------------- MINIMAP ---------------- */
const mm=$('minimap'),mctx=mm.getContext('2d');let mmBg=null;
function drawMini(){if(!W)return;const bgOk=W.bg&&(W.bg.complete===undefined||(W.bg.complete&&W.bg.naturalWidth>0));
  if(!mmBg||mmBg._src!==W.bg||(!mmBg._ok&&bgOk)){mmBg=document.createElement('canvas');mmBg.width=mm.width;mmBg.height=mm.height;mmBg._src=W.bg;mmBg._ok=bgOk;if(bgOk)mmBg.getContext('2d').drawImage(W.bg,0,0,mm.width,mm.height)}
  const sx=mm.width/W.w,sy=mm.height/W.h;mctx.clearRect(0,0,mm.width,mm.height);mctx.drawImage(mmBg,0,0);
  for(const u of W.units){if(u.dead)continue;mctx.fillStyle=u.team===0?(u.isGen?'#ffe27a':'#6fb0ff'):(u.isGen?'#ff2bd6':'#ff4a4a');const s=u.isGen?4:2.5;mctx.fillRect(u.x*sx-s/2,u.y*sy-s/2,s,s)}
  const z=zoom();mctx.strokeStyle='#fff';mctx.lineWidth=1;mctx.strokeRect((W.cam.x-VW/2/z)*sx,(W.cam.y-VH/2/z)*sy,VW/z*sx,VH/z*sy)}

/* =====================================================================
   다올 성
   ===================================================================== */
let CT={tab:'gen',gen:'leon',shop:'weapon'};
function openCastle(tab){if(!tab&&CT.fresh)tab='gen';CT.fresh=false;if(tab)CT.tab=tab;  // 전투 뒤 처음 마을에 오면 인물 탭부터
 show('castle');renderCastle()}
function castleMusic(){music(CT.tab==='church'?'sad':isRoyal()?'castle':'village')}
$('castleClose').onclick=()=>{hide('castle');showMap()};
document.querySelectorAll('#castle .tabs button').forEach(b=>b.onclick=()=>{CT.tab=b.dataset.tab;sfx('click');renderCastle()});
function renderCastle(){
  const locked=!S.flags.troops;if(locked)CT.tab='save';
  document.querySelectorAll('#castle .tabs button').forEach(b=>b.classList.toggle('hidden',locked&&b.dataset.tab!=='save'));
  if(scene!=='battle')castleMusic();
  $('castle').style.setProperty('--cbg',`url(${ASSET_LIST[(isRoyal()?{gen:'bg_war',barracks:'bg_barracks',church:'bg_chapel',shop:'bg_shop',bag:'bg_shop',codex:'bg_hall',save:'bg_hall'}:{gen:'bg_inn',barracks:'bg_yard',church:'bg_vchapel',shop:'bg_store',bag:'bg_store',codex:'bg_square',save:'bg_square'})[CT.tab]]})`);
  $('castleTitle').textContent=hubIcon()+' '+hubName();
  const TN=isRoyal()?{barracks:'병영',church:'신당',shop:'장터'}:{barracks:'훈련장',church:'신당',shop:'장터'};
  document.querySelectorAll('#castle .tabs button').forEach(b=>{if(TN[b.dataset.tab])b.textContent=TN[b.dataset.tab]});
  $('cGold').textContent='💰 '+S.gold.toLocaleString();
  document.querySelectorAll('#castle .tabs button').forEach(b=>{b.classList.toggle('on',b.dataset.tab===CT.tab);
    if(b.dataset.tab==='gen'){const n=PARTY.reduce((a,k)=>a+S.gens[k].sp+S.gens[k].kp,0);b.innerHTML='인물'+(n?' <i class="dot">!</i>':'')}});
  const el=$('cBody');el.innerHTML=({gen:viewGen,barracks:viewBarracks,cls:(typeof viewClass==='function'?viewClass:viewBarracks),shop:viewShop,bag:viewBag,codex:viewCodex,save:viewSave,church:viewChurch}[CT.tab])();
  el.querySelectorAll('[data-act]').forEach(b=>b.onclick=e=>{e.stopPropagation();act(b.dataset.act,b.dataset)});
}
const gname=id=>{const it=ITEMS[id];return`${iconHTML(id,28)}<span style="color:${GRADE_COLOR[it.grade]}">${esc(it.name)}</span>`};
const slotName={weapon:'무기',armor:'방어구',acc1:'보조 1',acc2:'보조 2'};
function statLine(f){
  const rows=[['체력',f.hp],['공격력',f.atk.toFixed(1)],['방어력',f.def],['공격 간격',f.cd.toFixed(2)+'초'],['이동속도',Math.round(f.spd)],['사거리',Math.round(f.rng)],
    ['치명타',f.crit.toFixed(0)+'% · '+f.critDmg+'%'],['적중 · 회피',Math.round(f.acc||0)+' · '+Math.round(f.eva||0)]];
  [['skillDmg','스킬 피해','%'],['cdr','재사용 감소','%'],['dmgRed','받는 피해 감소','%'],['lifesteal','흡혈','%'],['regen','초당 회복','%'],['execute','처형','%'],
   ['counter','반격','%'],['lowHpRed','위기 피해 감소','%'],['burn','화상','%'],['squadAtk','부대 공격','%'],['squadHp','부대 체력','%'],['squadDef','부대 방어','%'],
   ['allAtk','전군 공격','%'],['healBonus','치유량','%'],['goldBonus','금화','%'],['expBonus','경험치','%']].forEach(([k,n,u])=>{if(f[k])rows.push([n,'+'+(Math.round(f[k]*10)/10)+u])});
  return rows.map(([a,b])=>`<div class="kv"><span>${a}</span><b>${b}</b></div>`).join('');
}
/* ---------------- 인물 탭 ---------------- */
const bigPt=k=>ASSET_LIST['pl_'+k]||ASSET_LIST[GEN[k].pt];
const STAT_SHOW=[['hp','체력',v=>Math.round(v)],['atk','공격력',v=>v.toFixed(1)],['def','방어력',v=>Math.round(v)],['spd','이동속도',v=>Math.round(v)],
  ['rng','사거리',v=>Math.round(v)],['cd','공격 간격',v=>v.toFixed(2)+'초'],['crit','치명타',v=>v.toFixed(0)+'%'],['critDmg','치명 피해',v=>Math.round(v)+'%'],['acc','적중',v=>Math.round(v)],['eva','회피',v=>Math.round(v)]];
function viewGen(){
  const k=CT.gen,g=S.gens[k],G=GEN[k],f=genFinal(k);
  const list=PARTY.map((p,i)=>{const gg=S.gens[p];const pts=gg.sp+gg.kp;
    return`<button class="plist ${p===k?'on':''}" data-act="gsel" data-k="${p}"><img src="${ASSET_LIST[GEN[p].pt]}"><span><b>${GEN[p].name}</b><small>Lv ${gg.lv} · ${GEN[p].title}</small></span>${pts?'<i class="dot">!</i>':''}</button>`}).join('');
  const expPct=g.lv>=GEN_MAX?100:g.exp/genNext(g.lv)*100;
  const sq=PARTY.indexOf(k);const troops=S.troops.filter(t=>t.squad===sq);
  const byCls={};troops.forEach(t=>byCls[t.cls]=(byCls[t.cls]||0)+1);
  const stats=STAT_SHOW.map(([key,n,fm])=>`<div class="pst"><span>${n}</span><b>${fm(f[key])}</b></div>`).join('');
  const extra=[['skillDmg','스킬 피해'],['cdr','재사용 감소'],['dmgRed','받는 피해 감소'],['lifesteal','흡혈'],['regen','초당 회복'],['squadAtk','부대 공격'],['squadHp','부대 체력'],['squadDef','부대 방어'],['allAtk','전군 공격'],['healBonus','치유량'],['goldBonus','금화'],['expBonus','경험치']]
    .filter(([x])=>f[x]).map(([x,n])=>`<span class="chip">${n} +${Math.round(f[x]*10)/10}%</span>`).join('');
  const eq=['weapon','armor','acc1','acc2'].map(sl=>{const uid=g.eq[sl];const it=itemOf(uid);
    return`<button class="eqslot ${it?'full':''}" data-act="pick" data-slot="${sl}"><span class="sl">${slotName[sl]}</span>
      ${it?`${iconHTML(invItem(uid).id,40)}<span class="en"><b style="color:${GRADE_COLOR[it.grade]}">${esc(it.name)}</b><small>${esc(modText(it.mods))}</small></span>`:`<span class="empty">＋</span><span class="en dim">비어 있음<small>눌러서 장착</small></span>`}</button>`}).join('');
  const attr=STATS.filter(st=>!st.ranged||G.kind!=='melee').map(st=>`<div class="strow"><b>${st.name}</b><span class="val">${g.stats[st.k]}</span><small>${st.desc}</small>
    <button data-act="stat" data-s="${st.k}" ${g.sp?'':'disabled'}>+1</button><button data-act="stat5" data-s="${st.k}" ${g.sp>=5?'':'disabled'}>+5</button></div>`).join('');
  const tools=Object.keys(CONS).filter(id=>CONS[id].use==='gen'||CONS[id].use==='squad').map(id=>{const n=S.cons[id]||0;const tgt=CONS[id].use==='gen'?k:sq;
    return`<div class="tool ${n?'':'none'}">${iconHTML(id,32)}<span class="en"><b>${esc(CONS[id].name)}</b> <span class="cnt">×${n}</span><small>${esc(CONS[id].desc)}${CONS[id].use==='squad'?' (이 인물의 부대)':''}</small></span>
      <button class="mini" data-act="cuse" data-id="${id}" data-t="${tgt}" ${n?'':'disabled'}>사용</button></div>`}).join('');
  const tree='';
  ensureUlt(k);
  const ultSel=`<div class="ultlist"><div class="dim small">궁극기 [R] — 열린 것 중 하나를 눌러 장착해요</div>${ultsOf(k).map((u2,i)=>{const op=ultUnlocked(k,i);
    return`<button data-act="ult" data-u="${u2}" class="${g.ult===u2?'on':''} ${op?'':'lock'}" ${op?'':'disabled'}>${skillIcon(u2,24)}<span><span class="tier">${['궁극기 1','궁극기 2','궁극기 진','천지 궁극기'][i]} · Lv${ULT_UNLOCK[i]}</span><b>${ULT[u2].name}</b>${op?` <span class="dim small">랭크 ${ultRank(k,u2)} · 재사용 ${ULT[u2].cd}초</span>`:' 🔒'}<small>${esc(ULT_DESC[u2]||'')}</small></span></button>`}).join('')}</div>`;
  const kpN=g.kp;
  if(CT.gview==='skill')return`<div class="pwrap"><nav class="plistcol">${list}</nav><div class="pmain">
  <section class="card skhead"><button class="mini" data-act="gview" data-v="main">◂ 인물로</button><img src="${ASSET_LIST[G.pt]}"><b>${G.name}</b><span class="dim">Lv ${g.lv}</span><span class="pts">남은 스킬 포인트 ${kpN}</span></section>
  <section class="card"><div class="ct">기술 · 특성 나무 <span class="pts">남은 포인트 ${kpN}</span> <span class="dim small skhelp">가운데 줄기 = 기술(레벨로 열림, 승급은 포인트) · 맨 위 Ⅰ·Ⅱ·Ⅲ = 고유 패시브 · 나무 칸은 1포인트 · 아래 줄은 그 계통 포인트 5·10·15·20·25 필요 · ◆ 새 기술 · ★ 끝 특성 · 칸을 누른 뒤 설명 칸의 버튼으로 투자</span></div>
    ${talentTreeHTML(k)}<button class="mini" data-act="rskill">스킬 초기화 (초기화서 ${S.cons.reset_skill||0}개)</button></section>
  <section class="card"><div class="ct">도구</div>${tools}</section>
  </div></div>`;
  return`<div class="pwrap"><nav class="plistcol">${list}</nav><div class="pmain">
  <section class="phead card">
    <div class="pleft"><div class="pbig"><img src="${bigPt(k)}"><div class="plv">Lv ${g.lv}</div></div>
      <button class="skgo ${kpN?'hot':''}" data-act="gview" data-v="skill">⚔ 기술 · 특성 나무${kpN?`<i class="skpt">${kpN}pt</i>`:''}</button></div>
    <div class="pinfo">
      <div class="pname"><b>${G.name}</b><span>${G.title}</span></div>
      <div class="pexp"><div class="vbar"><i style="width:${expPct}%"></i></div><small>경험치 ${g.lv>=GEN_MAX?'MAX':g.exp+' / '+genNext(g.lv)}</small></div>
      <div class="pstats">${stats}</div>${extra?`<div class="chips">${extra}</div>`:''}
      <div class="psq dim small">무기 ${WTYPES[G.wtype].name} · 방어구 ${ATYPES[G.atype].name} · ${depGens().includes(k)?'<b style="color:#9fe09f">출전 중</b>':'<span>대기 중</span>'}</div>
    </div>
  </section>
  <div class="pgrid">
    <section class="card"><div class="ct">장비 <span class="dim small">칸을 누르면 바꿀 수 있어요</span></div><div class="eqgrid">${eq}</div></section>
    <section class="card"><div class="ct">능력치 <span class="pts">남은 포인트 ${g.sp}</span></div>${attr}<button class="mini" data-act="rstat">능력치 초기화 (초기화서 ${S.cons.reset_stat||0}개)</button></section>
  </div>
  </div></div>`;
}
function actRows(k){const G=GEN[k];return`<div class="actlist"><div class="dim small">기술 — 레벨이 되면 저절로 열리고, 스킬 포인트로 승급해요</div>${ACT_OPEN.filter(A=>(A.id!=='s2'||G.skill2)&&(A.id!=='u3'||(typeof GLOBAL_ULT!=='undefined'&&GLOBAL_ULT[k]))&&((A.id!=='n1'&&A.id!=='n2')||(typeof NSK!=='undefined'&&NSK[k]))).map(A=>{
  const r=actRank(k,A.id),st=actUpState(k,A.id);const desc=A.id[0]==='n'?(()=>{const n=nskDef(k,nskSlotId(k,+A.id[1]-1));return`재사용 ${n.cd}초 · ${esc(n.desc)}`})():A.id==='s1'?`재사용 ${G.skillCd}초`:A.id==='s2'?`재사용 ${G.skill2Cd}초 · ${esc(SKILL2[k].desc)}`:esc(ULT_DESC[ultsOf(k)[+A.id[1]]]||'');
  return`<div class="actrow ${r?'':'lock'}">${actIcon(k,A.id,30)}<span class="an"><span class="tier">${A.name} · Lv${A.lv} · [${A.key}]</span><b>${esc(actName(k,A.id))}</b>${r?` <span class="rk">랭크 ${r}/${A.max}</span>`:' <span class="rk">🔒</span>'}<small>${desc}${A.per&&r&&r<A.max?` · 승급마다 ${A.per}`:''}</small></span>
    ${A.id[0]==='n'&&nskChoices(k).length>2?`<button class="mini" data-act="nswap" data-i="${+A.id[1]-1}">바꾸기 ▸</button>`:''}
    ${A.max>1?`<button class="mini" data-act="actup" data-id="${A.id}" ${st.ok?'':'disabled'} title="${esc(st.why||'')}">${st.done?'최고':r?`승급 ${st.cost||A.cost[r-1]}pt`:'잠김'}</button>`:''}</div>`}).join('')}</div>`}
const sqName=s=>s===-1?'예비대':'출전 부대';
function troopRow(t){const st=upgradeState(t);const T=TIERS[t.tier];
  const opts=[...PARTY.map((k,i)=>i),-1].map(s=>`<option value="${s}" ${t.squad===s?'selected':''}>${sqName(s)}</option>`).join('');
  return`<div class="trow2"><span class="tn"><b class="tier${t.tier}">${T.mark} ${esc(t.name)}</b> <small>${T.name} ${CLS[t.cls].name}</small></span>
    <span class="tl">Lv${t.lv}<div class="bar"><i style="width:${t.lv>=TROOP_MAX?100:t.exp/troopNext(t.lv)*100}%"></i></div></span>
    <select data-move="${t.id}">${opts}</select>
    ${t.tier<2?`<button class="mini ${st.ok?'go':''}" data-act="upg" data-id="${t.id}" title="${esc(st.why||'')}">${TIERS[t.tier+1].mark}승급${st.ok?' '+st.cost:''}</button>`:'<span class="dim small">최고 등급</span>'}
    <button class="mini" data-act="dismiss" data-id="${t.id}">해산</button></div>`}
function viewBarracks(){
  const prof=RECRUIT.map(c=>{const p=S.prof[c];const per=PROF_PERK[c];
    return`<div class="prow"><b>${CLS[c].name}</b><span>숙련 ${p.lv}/${PROF_MAX}</span><div class="bar"><i style="width:${p.lv>=PROF_MAX?100:p.exp/profNext(p.lv)*100}%"></i></div>
      <small>공격·방어 +${3*(p.lv-1)}% 체력 +${2*(p.lv-1)}% · <span class="${p.lv>=5?'ok':'dim'}">5: ${per[0][0]}</span> · <span class="${p.lv>=10?'ok':'dim'}">10: ${per[1][0]}</span></small>${ctreeHTML(c)}</div>`}).join('');
  const groups=[...PARTY.map((k,i)=>i),-1].map(s=>{const list=S.troops.filter(t=>t.squad===s);const cap=s===-1?RESERVE_MAX:SQUAD_MAX;
    return`<div class="card"><div class="ct">${sqName(s)} <span class="dim">${list.length}/${cap}</span>${s===-1?' <span class="dim small">전투에 나가지 않는 병사</span>':''}</div>
      ${list.length?list.map(troopRow).join(''):'<div class="dim small">비어 있어요</div>'}</div>`}).join('');
  const pool=S.hirePool.map(h=>`<div class="irow"><b class="tier${h.tier}">${TIERS[h.tier].mark} ${esc(h.name)}</b> <span class="tag">${TIERS[h.tier].name} ${CLS[h.cls].name} Lv${h.lv}</span>
     <button data-act="hire" data-key="${h.key}" ${S.gold<h.price?'disabled':''}>고용 ${h.price.toLocaleString()}</button></div>`).join('')||'<div class="dim small">오늘은 지원자가 더 없어요</div>';
  const tierInfo=TIERS.slice(1).map(t=>`<b>${t.mark} ${t.name}</b>: 체력 ×${t.hp}, 공격 ×${t.atk}, 방어 +${t.def}${t.dmgRed?`, 받는 피해 -${t.dmgRed}%`:''} — 조건 Lv${t.req.lv}, 숙련 ${t.req.prof}, 금화 ${t.req.gold}`).join('<br>');
  return`<div class="grid">
   <div class="card"><div class="ct">고용소 <span class="dim small">전투가 끝날 때마다 새 지원자가 와요</span></div><div class="list">${pool}</div>
     <button class="mini" data-act="rehire" ${S.gold<HIRE_REFRESH?'disabled':''}>지원자 새로 받기 (${HIRE_REFRESH})</button></div>
   <div class="card"><div class="ct">신병 모집 <span class="dim small">Lv1 일반병 · 빈자리가 있는 부대로, 없으면 예비대로</span></div>
     <div class="recruit">${RECRUIT.map(c=>`<button class="mini" data-act="recruit" data-c="${c}" ${S.gold<CLS[c].cost?'disabled':''}>${CLS[c].name} ${CLS[c].cost}</button>`).join('')}</div>
     <div class="dim small" style="margin-top:8px">병사 등급<br>${tierInfo}</div></div>
  </div>
  <div class="grid squads">${groups}</div>
  <div class="card"><div class="ct">병종 안내 <span class="dim small">대형: 근접은 앞줄 · 원거리는 장수 뒤 · 치유사는 맨 뒷줄</span></div><div class="list">${RECRUIT.map(clsCard).join('')}</div></div>
  <div class="card"><div class="ct">병종 숙련도 · 병종 특성 <span class="dim small">1~${PROF_MAX} · 숙련이 오를 때마다 병종 포인트 1 — 끝 특성(★)은 둘 중 하나</span></div>${prof}</div>
  <div class="dim small" style="margin:6px 2px">⚠ 전투에서 쓰러진 병사는 무덤에 묻힙니다. ${isRoyal()?'성당':'신당'}에서 ${HOLY_NAME}로 기도하면 되살릴 수 있어요.</div>`;
}
function viewChurch(){
  const graves=S.graves.map(g=>{const c=reviveCost(g);return`<div class="irow"><b class="tier${g.tier}">✝ ${esc(g.name)}</b> <span class="tag">${TIERS[g.tier].name} ${CLS[g.cls].name} Lv${g.lv}</span>
    <small>${esc(g.diedAt)}에서 전사 (${g.date}) · 처치 ${g.kills||0}</small><button data-act="revive" data-id="${g.id}" ${S.holy<c?'disabled':''}>기도 (${HOLY_NAME} ${c})</button></div>`}).join('');
  return`<div class="grid"><div class="card"><div class="ct">${isRoyal()?'성당':'신당'}</div>
    <div class="kv"><span>${iconHTML('holy',24)} 보유 ${HOLY_NAME}</span><b>${S.holy}</b></div>
    <div class="dim small">${HOLY_NAME}는 전투에서 이기면 얻어요 (국경 숲 2개, 흑철 요새 4개, 첫 클리어 +3). 헌금으로 바꿀 수도 있어요.</div>
    <button class="mini" data-act="donate" ${S.gold<HOLY_PRICE?'disabled':''}>헌금 ${HOLY_PRICE} → ${HOLY_NAME} 1</button>
    <div class="dim small" style="margin-top:8px">부활 비용 = 1 + 등급(베테랑 1, 근위 2) + 레벨÷5. 되살아난 병사는 레벨·등급을 그대로 갖고 빈 부대나 예비대로 돌아와요.</div></div>
   <div class="card"><div class="ct">무덤 <span class="dim">${S.graves.length}명</span></div>${graves?`<div class="list">${graves}</div>`:'<div class="dim small">아직 잠든 병사가 없어요</div>'}</div></div>`;
}
function viewShop(){
  const cats=[['weapon','무기'],['armor','방어구'],['acc','보조 장비'],['cons','소모품'],['sell','판매']];
  const head=`<div class="subtabs">${cats.map(([c,n])=>`<button data-act="shopcat" data-c="${c}" class="${CT.shop===c?'on':''}">${n}</button>`).join('')}</div>`;
  if(CT.shop==='sell'){const list=S.inv.filter(i=>!ITEMS[i.id].special&&!equippedBy(i.uid));
    return head+`<div class="list">${list.length?list.map(i=>{const it=ITEMS[i.id];return itemRowHTML(it,`<button data-act="sell" data-uid="${i.uid}">판매 ${Math.floor(it.price*SELL_RATE)}</button>`,i.id)}).join(''):'<div class="dim">팔 수 있는 장비가 없어요 (장착 중이거나 유니크·전설은 팔 수 없음)</div>'}</div>`}
  if(CT.shop!=='cons'){if(!S.shopStock)refreshShop();const L=S.shopStock.map((d,i)=>[d,i]).filter(([d])=>d.slot===CT.shop);
    return head+`<div class="dim small">물건은 전투에서 이길 때마다 새로 들어와요 · 아이템 레벨 ${shopIlvl()} · 노멀(옵션 1)·희귀(2)·가끔 레어(3)</div><div class="list">${L.length?L.map(([d,i])=>itemRowHTML(d,`<button data-act="buyx" data-i="${i}" ${S.gold<d.price?'disabled':''}>💰 ${d.price.toLocaleString()}</button>`)).join(''):'<div class="dim">다 팔렸어요</div>'}</div>`}
  const ids=shopList(CT.shop,storyDoneCount());
  const note=(CT.shop==='weapon'||CT.shop==='armor')&&storyDoneCount()<5?'<div class="dim small">상급 장비는 스토리 전투를 5개 마치면 들어와요.</div>':'';
  return head+note+`<div class="list${CT.shop==='cons'?' shopc':''}">${ids.map(id=>{
    if(CT.shop==='cons'){const c=CONS[id];return`<div class="irow">${iconHTML(id,28)}<b>${esc(c.name)}</b><small>${esc(c.desc)} · 보유 ${S.cons[id]||0}</small><button class="buyb" data-act="buy" data-id="${id}" data-cons="1" ${S.gold<c.price?'disabled':''}>💰 ${c.price.toLocaleString()}</button></div>`}
    const it=ITEMS[id];const ty=it.slot==='weapon'?WTYPES[it.type]:it.slot==='armor'?ATYPES[it.type]:null;
    const owned=S.inv.filter(i=>i.id===id).length;
    const future=ty&&!PARTY.some(k=>GEN[k][it.slot==='weapon'?'wtype':'atype']===it.type);
    return`<div class="irow">${gname(id)} <span class="tag">${GRADE[it.grade]}${ty?' '+ty.name:''}</span>${future?' <span class="tag">다음 장 장수용</span>':''}<small>${esc(modText(it.mods))}${ty?` · 착용: ${esc(ty.who)}`:''}${owned?` · 보유 ${owned}`:''}</small>
      <button data-act="buy" data-id="${id}" ${S.gold<it.price?'disabled':''}>${it.price.toLocaleString()}</button></div>`}).join('')}</div>`;
}
function itemRowHTML(it,btn,id){const L=itemLines(it);const ty=it.slot==='weapon'?WTYPES[it.type].name:it.slot==='armor'?ATYPES[it.type].name:(ACC_KINDS[it.type]?ACC_KINDS[it.type].name:'장신구');
  const ic=id?iconHTML(id,36):(()=>{const c=it.icon||(it.slot==='weapon'?['icons_w',WCOL[it.type],Math.min(4,it.grade-1)]:it.slot==='armor'?['icons_a',Math.min(4,it.grade-1),AROW[it.type]]:null);return c?iconHTML(c,36):''})();
  return`<div class="irow itemx" style="--gc:${GRADE_COLOR[it.grade]}">${ic}<span class="ix"><b style="color:${GRADE_COLOR[it.grade]}">${esc(it.name)}</b> <span class="tag">${GRADE[it.grade]} ${ty}${it.ilvl?` · iLv${it.ilvl}`:''}</span>
    <small>${esc(L.base)}${it.base&&it.grade>=3?` · ${esc(it.base)}`:''}</small><span class="affs">${L.extra.map(x=>`<i class="${/적중 시|피격 시|랭크/.test(x)?'sk':''}">${esc(x)}</i>`).join('')}</span>${it.desc?`<small class="dim">${esc(it.desc)}</small>`:''}</span>${btn||''}</div>`}
function viewBag(){
  const tgt=id=>CONS[id].use==='gen'?PARTY.map(k=>`<button class="mini" data-act="cuse" data-id="${id}" data-t="${k}" ${(S.cons[id]||0)>0?'':'disabled'}>${GEN[k].name}</button>`).join('')
    :CONS[id].use==='squad'?[0,-1].map(sq=>`<button class="mini" data-act="cuse" data-id="${id}" data-t="${sq}" ${(S.cons[id]||0)>0?'':'disabled'}>${sqName(sq)}</button>`).join(''):'';
  const cons=Object.keys(CONS).map(id=>`<div class="irow">${iconHTML(id,28)}<b>${esc(CONS[id].name)}</b><span class="cnt">${S.cons[id]||0}개</span><small>${esc(CONS[id].desc)}</small>${tgt(id)?`<div class="usebtns">${tgt(id)}</div>`:''}</div>`).join('');
  const battleCons=Object.keys(CONS).filter(id=>CONS[id].battle);
  const quick=S.quick.map((q,i)=>`<label>${'ZXCVBN'[i]} 칸 <select data-q="${i}">${['',...battleCons].map(id=>`<option value="${id}" ${q===id?'selected':''}>${id?CONS[id].name+` (${S.cons[id]||0})`:'비움'}</option>`).join('')}</select></label>`).join('');
  const gear=[...S.inv].sort((a,b)=>ITEMS[b.id].grade-ITEMS[a.id].grade).map(i=>{const it=ITEMS[i.id];const by=equippedBy(i.uid);
    return itemRowHTML(it,by?`<span class="tag">${ownerName(by[0])} 장착 중</span>`:'',i.id)}).join('');
  return`<div class="grid"><div class="card"><div class="ct">전투 단축 칸</div><div class="quickset">${quick}</div><div class="dim small">전투 중 Z·X·C·V·B·N 키나 아래쪽 버튼으로 씁니다. 자동 전투에서는 상처약을 알아서 씁니다.</div></div>
   <div class="card"><div class="ct">소모품</div>${cons}</div></div><div class="card"><div class="ct">장비 (${S.inv.length})</div>${gear}</div>`;
}
function viewCodex(){
  const rows=EVENTS.map(e=>{const it=ITEMS[e.item];const done=S.events[e.id];const ty=it.slot==='weapon'?WTYPES[it.type].name:ATYPES[it.type].name;
    return`<div class="irow ${done?'done':''} ${e.locked?'locked':''}"><span style="color:${GRADE_COLOR[it.grade]}">${done?'★':'☆'} ${esc(it.name)}</span> <span class="tag">${GRADE[it.grade]} ${ty}</span>
      <small>${e.locked?'획득 조건: 다음 장에서 공개':esc(e.text)}${done?' — 획득 완료':''}<br>${esc(it.desc||'')} ${esc(modText(it.mods))}</small></div>`}).join('');
  const tot=EVENTS.filter(e=>S.events[e.id]).length;
  return`<div class="card"><div class="ct">유니크 · 전설 장비 <span class="dim">${tot}/${EVENTS.length}</span></div>
   <div class="dim small">유니크·전설 장비는 상점에서 팔지 않아요. 아래 조건을 달성하면 하나씩 얻습니다.</div>${rows}</div>
   <div class="card"><div class="ct">적 도감 <span class="dim small">1막에서 만나는 적</span></div><div class="list">${['gob','garcher','gshaman','gspear','gbomb','hobgob','oneeye','wolf','direwolf','slime','bat','eye','imp'].map(clsCard).join('')}</div></div>
   <div class="card"><div class="ct">적 도감 <span class="dim small">2막에서 만나는 적</span></div><div class="list">${['p_sword','p_harpoon','p_archer','p_net','p_axe','p_shaman','p_hook','leech','ghost','toad','viper','ocrab'].map(clsCard).join('')}</div></div>
   <div class="card"><div class="ct">기록</div><div class="kv"><span>누적 처치</span><b>${S.kills}</b></div>${CHAPTERS.map(c=>`<div class="kv"><span>${c.no}막 스토리</span><b>${c.story.filter(isCleared).length}/${c.story.length}</b></div>`).join('')}${CHAPTERS.flatMap(c=>c.side).map(id=>`<div class="kv"><span>${BATTLES[id].name}</span><b>${S.clears[id]||0}회</b></div>`).join('')}
   <button class="mini danger" data-act="wipe">저장 데이터 지우고 처음부터</button></div>`;
}
function act(a,d){
  sfx('click');if(a.startsWith('sv')){saveAct(a,d);return}
  const k=CT.gen,g=S.gens[k];
  switch(a){
    case'gsel':CT.gen=d.k;break;
    case'stat':if(g.sp>0){g.sp--;g.stats[d.s]++;saveGame()}break;
    case'stat5':if(g.sp>=5){g.sp-=5;g.stats[d.s]+=5;saveGame()}break;
    case'ctl':{const st=ctLearn(d.c,+d.i);if(st.ok)sfx('lvup');else toast(st.why);break}
    case'ctr':{ctReset(d.c);break}
    case'gview':{CT.gview=d.v;break}
    case'nswap':{cycleNsk(k,+d.i);break}
    case'passup':{const st=passUp(k,+d.i);if(st.ok)sfx('lvup');else toast(st.why);break}
    case'actup':{const st=actUp(k,d.id);if(st.ok)sfx('lvup');else toast(st.why);break}
    case'learn':{const b=+d.b,t=+d.t;const was=CT.tsel&&CT.tsel.k===k&&CT.tsel.b===b&&CT.tsel.i===t;CT.tsel={k,b,i:t};if(!was&&!learnState(k,b,t).ok)break;const ls=learnState(k,b,t);if(ls.ok){learn(k,b,t);sfx('lvup')}else toast(ls.why);break}
    case'ult':g.ult=d.u;saveGame();break;
    case'rstat':if((S.cons.reset_stat||0)>0){S.cons.reset_stat--;resetStats(k);toast('특성을 초기화했어요')}else toast('특성 초기화서가 없어요 (상점 소모품)');break;
    case'rskill':if((S.cons.reset_skill||0)>0){S.cons.reset_skill--;resetSkills(k);toast('스킬을 초기화했어요')}else toast('스킬 초기화서가 없어요 (상점 소모품)');break;
    case'pick':openPicker(k,d.slot);return;
    case'shopcat':CT.shop=d.c;break;
    case'cuse':{const r=useCastleItem(d.id,d.t);toast(r);if(/레벨 업|완료/.test(r))sfx('lvup');break}
    case'buy':if(buy(d.id,!!d.cons)){sfx('coin');toast('구매했어요')}else toast('금화가 부족해요');break;
    case'buyx':if(buyStock(+d.i)){sfx('coin');toast('구매했어요')}else toast('금화가 부족해요');break;
    case'sell':if(sellItem(+d.uid)){sfx('coin');toast('판매했어요')}break;
    case'recruit':{const sq=placeFor();if(sq===null){toast('부대와 예비대가 모두 가득 찼어요');break}const e=recruitNew(d.c,sq);toast(e||`${CLS[d.c].name}을(를) ${sqName(sq)}에 배치했어요`);if(!e)sfx('coin');break}
    case'hire':{const e=hireFromPool(d.key);toast(e||'고용했어요');if(!e)sfx('coin');break}
    case'rehire':if(S.gold>=HIRE_REFRESH){S.gold-=HIRE_REFRESH;refreshHire(S);saveGame()}break;
    case'upg':{const e=upgradeTroop(+d.id);if(e)toast(e);else{sfx('lvup');toast('승급했어요!')}break}
    case'dismiss':{if($('cBody').dataset.dm!==d.id){$('cBody').dataset.dm=d.id;toast('한 번 더 누르면 해산합니다 (되돌릴 수 없음)');return}
      $('cBody').dataset.dm='';S.troops=S.troops.filter(t=>t.id!==+d.id);saveGame();break}
    case'revive':{const e=reviveTroop(+d.id);if(e)toast(e);else{sfx('heal');toast('기도가 닿았어요. 병사가 돌아왔습니다')}break}
    case'donate':{const e=donate();toast(e||`${HOLY_NAME}를 받았어요`);break}
    case'wipe':if($('cBody').dataset.wipe==='1'){try{localStorage.removeItem(SAVE_KEY)}catch(e){}S=newSave();saveGame();toast('처음부터 시작합니다');hide('castle');showMap();return}
      $('cBody').dataset.wipe='1';toast('한 번 더 누르면 저장 데이터를 지웁니다');return;
  }
  renderCastle();
}
$('cBody').addEventListener('change',e=>{const mv=e.target.closest('select[data-move]');if(mv){const er=moveTroop(+mv.dataset.move,+mv.value);if(er)toast(er);renderCastle();return}
  const s=e.target.closest('select[data-q]');if(s){S.quick[+s.dataset.q]=s.value||null;saveGame();toast('단축 칸을 바꿨어요')}});
function eqDiff(k,slot,uid){const g=S.gens[k];const old=g.eq[slot];const a=genFinal(k);g.eq[slot]=uid;const b=genFinal(k);g.eq[slot]=old;
  return[['hp','체력',0],['atk','공격',1],['def','방어',0],['spd','속도',0],['crit','치명',0],['rng','사거리',0]].map(([x,n,d])=>{const v=b[x]-a[x];if(Math.abs(v)<.05)return'';
    return`<span class="${v>0?'up':'down'}">${n} ${v>0?'+':''}${v.toFixed(d)}</span>`}).join(' ')}
function openPicker(k,slot){
  const want=slot.startsWith('acc')?'acc':slot;const cur=S.gens[k].eq[slot];
  const list=S.inv.filter(i=>ITEMS[i.id].slot===want&&canEquip(k,i.id)&&!equippedBy(i.uid))
    .sort((a,b)=>ITEMS[b.id].grade-ITEMS[a.id].grade);
  const box=$('modalBox');
  const curIt=itemOf(cur);
  box.innerHTML=`<div class="picker"><h3>${GEN[k].name} — ${slotName[slot]}</h3>
   ${curIt?`<div class="pkcur">${iconHTML(invItem(cur).id,36)}<span><small>지금 착용 · Lv${curIt.req||curIt.ilvl||1}</small><b style="color:${GRADE_COLOR[curIt.grade]}">${esc(curIt.name)}</b><small>${esc(modText(curIt.mods))}</small></span></div>`:''}
   <div class="list">${list.length?list.map(i=>{const it=ITEMS[i.id];
    return`<button class="pkrow" data-uid="${i.uid}">${iconHTML(i.id,36)}<span><b style="color:${GRADE_COLOR[it.grade]}">${esc(it.name)}</b> <span class="tag">${GRADE[it.grade]} · Lv${it.req||it.ilvl||1}</span>
      <small>${esc(modText(it.mods))}</small><small class="diff">${eqDiff(k,slot,i.uid)}</small></span></button>`}).join(''):'<div class="dim">착용할 수 있는 남는 장비가 없어요. 장터에서 사거나 다른 인물의 장비를 먼저 해제하세요.</div>'}</div>
   <div class="btnrow">${cur?'<button id="pkNone">해제</button>':''}<button id="pkClose">닫기</button></div></div>`;
  show('modal');
  box.querySelectorAll('.pkrow').forEach(b=>b.onclick=()=>{equip(k,slot,+b.dataset.uid);hide('modal');sfx('click');renderCastle()});
  if($('pkNone'))$('pkNone').onclick=()=>{unequip(k,slot);hide('modal');renderCastle()};$('pkClose').onclick=()=>hide('modal');
}

/* ---------------- INPUT ---------------- */
addEventListener('keydown',e=>{audioInit();input.keys[e.code]=true;
  if(dialogOpen&&(e.code==='Enter'||e.code==='Space')){nextLine();e.preventDefault();return}
  if(scene!=='battle'||!W)return;
  if(e.code==='Escape'){paused?($('mRes')&&$('mRes').click()):openMenu()}
  if(paused)return;
  const m={Digit1:'follow',Digit2:'charge',Digit3:'hold',Digit4:'retreat'};if(m[e.code])setOrder(m[e.code]);
  if(e.code==='Tab'){const n=nextGen();if(n>=0)switchGen(n);e.preventDefault()}
  if(e.code==='Space'){useSkill(ctrlGen());e.preventDefault()}
  if(e.code==='KeyR')$('ultBtn').dispatchEvent(new Event('pointerdown'));
  if(e.code==='KeyQ'){useSkill2(ctrlGen());e.preventDefault()}
  const qi={KeyZ:0,KeyX:1,KeyC:2,KeyV:3,KeyB:4,KeyN:5}[e.code];if(qi!==undefined&&S.quick[qi]){useCons(S.quick[qi]);updateHud()}
  if(e.code==='KeyT')$('autoBtn').click();
  if(e.code==='KeyY'&&W&&W.auto)$('autoSkBtn').click();
  if(e.code==='Equal'||e.code==='NumpadAdd')zoomMul=Math.min(1.7,zoomMul+.1);if(e.code==='Minus'||e.code==='NumpadSubtract')zoomMul=Math.max(.7,zoomMul-.1);
});
addEventListener('keyup',e=>{input.keys[e.code]=false});addEventListener('blur',()=>{input.keys={}});
addEventListener('wheel',e=>{if(scene==='battle')zoomMul=Math.max(.7,Math.min(1.7,zoomMul-Math.sign(e.deltaY)*.08))},{passive:true});
const ptrs={};
cv.addEventListener('pointerdown',e=>{audioInit();if(AU.ctx&&AU.ctx.state==='suspended')AU.ctx.resume();
  if(scene!=='battle'||!W||paused||dialogOpen)return;const touch=e.pointerType!=='mouse';
  if(e.button===2)return;ptrs[e.pointerId]={x0:e.clientX,y0:e.clientY,t0:performance.now(),joy:touch&&e.clientX<VW*.42&&!selMode,box:!touch||selMode,shift:e.shiftKey};
  if(ptrs[e.pointerId].joy){input.joy={id:e.pointerId,x:e.clientX,y:e.clientY};const j=$('joy');j.style.left=e.clientX+'px';j.style.top=e.clientY+'px';show('joy')}
  cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{const p=ptrs[e.pointerId];if(!p)return;
  if(p.box&&!p.joy){if(p.drag||Math.hypot(e.clientX-p.x0,e.clientY-p.y0)>14){p.drag=true;W.selBox={x0:p.x0,y0:p.y0,x1:e.clientX,y1:e.clientY}}return}
  if(p.joy&&input.joy&&input.joy.id===e.pointerId){let dx=e.clientX-input.joy.x,dy=e.clientY-input.joy.y;const d=Math.hypot(dx,dy),R=50;
    if(d>R){dx*=R/d;dy*=R/d}input.joyVec={x:dx/R,y:dy/R};$('joy').firstChild.style.transform=`translate(${dx}px,${dy}px)`}});
function ptrEnd(e){const p=ptrs[e.pointerId];if(!p)return;delete ptrs[e.pointerId];
  if(p.drag){W.selBox=null;selectBox(p.x0,p.y0,e.clientX,e.clientY,p.shift);return}
  if(p.joy){const moved=Math.hypot(e.clientX-p.x0,e.clientY-p.y0);input.joy=null;input.joyVec={x:0,y:0};hide('joy');$('joy').firstChild.style.transform='';
    if(moved<10&&performance.now()-p.t0<300){if(!selTap(e.clientX,e.clientY,e))worldTap(e.clientX,e.clientY)}return}
  if(Math.hypot(e.clientX-p.x0,e.clientY-p.y0)<14){if(!selTap(e.clientX,e.clientY,e))worldTap(e.clientX,e.clientY)}}
cv.addEventListener('pointerup',ptrEnd);cv.addEventListener('pointercancel',e=>{delete ptrs[e.pointerId];input.joy=null;input.joyVec={x:0,y:0};hide('joy')});
function worldTap(cx,cy){if(!W||W.over)return;const z=zoom();const wx=W.cam.x+(cx-VW/2)/z,wy=W.cam.y+(cy-VH/2)/z;
  let en=null,bd=26;for(const u of W.units){if(u.dead||u.team!==1)continue;const d=Math.hypot(u.x-wx,u.y-20-wy);if(d<bd){bd=d;en=u}}
  if(en){clickGoal={enemy:en};W.fx.push({k:'heal',x:en.x,y:en.y-4,t:.2})}else if(walkable(wx,wy))clickGoal={x:wx,y:wy}}

/* ---------------- LOOP / BOOT ---------------- */
let last=performance.now(),hudT=0;
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;
  if(scene==='battle'&&W&&!paused&&!dialogOpen){for(let i=0;i<S.speed;i++)if(W&&!W.over||i===0)update(dt)}
  render();hudT-=dt;if(scene==='battle'&&W&&hudT<=0){updateHud();drawMini();hudT=.1}
  requestAnimationFrame(frame)}
document.querySelectorAll('.ci').forEach(e=>{const i=SICON[e.dataset.s];e.style.cssText=`background-image:url(assets/icons_s.png);background-size:90px auto;background-position:-${(i%5)*18}px -${Math.floor(i/5)*18}px`});
document.getElementById('title').style.backgroundImage=`linear-gradient(rgba(10,8,16,.15),rgba(10,8,16,.65)),url(${ASSET_LIST.title})`;
window.addEventListener('pointerdown',function tm(){if(scene==='title'&&!BG.cur)music('title');window.removeEventListener('pointerdown',tm)},{capture:true});
window.addEventListener('keydown',function tk(){if(scene==='title'&&!BG.cur)music('title');window.removeEventListener('keydown',tk)},{capture:true});
$('startBtn').onclick=()=>{audioInit();if(AU.ctx&&AU.ctx.state==='suspended')AU.ctx.resume();sfx('click');hide('title');showMap()};
$('loadBtn').onclick=()=>{audioInit();sfx('click');hide('title');showMap();openCastle('save')};
$('rotOk').onclick=()=>$('rotate').classList.remove('ask');
function refreshTitle(){const prog=hasSave()&&Object.keys(S.clears).length>0;$('startBtn').textContent=prog?'이어하기':'시작하기';
  const nb=$('newBtn');nb.classList.toggle('hidden',!prog);nb.dataset.c='';nb.textContent='새로 시작하기';nb.classList.remove('warn')}
$('newBtn').onclick=()=>{audioInit();if(AU.ctx&&AU.ctx.state==='suspended')AU.ctx.resume();const b=$('newBtn');
  if(b.dataset.c!=='1'){sfx('click');b.dataset.c='1';b.classList.add('warn');b.textContent='⚠ 한 번 더 누르면 진행이 모두 지워져요';return}
  sfx('click');try{localStorage.removeItem(SAVE_KEY)}catch(e){}S=newSave();saveGame();hide('title');toast('새 게임을 시작합니다');showMap();startStage(nextStory())};
refreshTitle();
loadAssets().then(()=>{$('rotate').classList.add('ask');requestAnimationFrame(frame)});

/* test hooks (headless checks only) */
window.__T={startBattle(i){hide('title');hide('mapui');beginBattle(i)},
  sim(sec,ord,auto){if(!W)return null;if(ord)W.squads.forEach(s=>s.order=ord);if(auto!==undefined)W.auto=auto;const n=Math.round(sec/.033);
    for(let i=0;i<n&&!W.over;i++){const C=ctrlGen();if(!W.auto&&alive(C)&&!clickGoal){const e=nearestEnemy(C);if(e)clickGoal={enemy:e}}
      if(!W.auto&&C.skillT<=0&&nearestEnemy(C,90))useSkill(C);update(.033)}return this.state()},
  state(){return{over:W.over,t:+W.time.toFixed(1),ally:W.units.filter(u=>u.team===0&&!u.dead).length,enemy:W.units.filter(u=>u.team===1&&!u.dead).length,
    gens:W.gens.map(g=>Math.round(g.hp)),boss:W.boss?Math.round(W.boss.hp):null,kills:W.kills}},
  rewards(win){return battleRewards(win)},S:()=>S,setS(o){Object.assign(S,o)},reset(){S=newSave();saveGame()}};

/* ---------------- 전투 중 장수 상태 ---------------- */
const BUFF_NAME={atkPct:'공격력',aspd:'공격속도',spd:'이동속도',dmgRed:'받는 피해 감소',invul:'무적',rangePct:'사거리',vuln:'받는 피해 증가'};
function openGenStatus(i){if(!W)return;const u=W.gens[i];const G=GEN[u.gen];const wasPaused=paused;paused=true;
  const g=S.gens[u.gen];const sq=W.units.filter(x=>x.team===0&&!x.isGen&&x.squad===i);const alive2=sq.filter(x=>!x.dead).length;
  const ult=genUlt(u);const cdTxt=(t,max)=>t>0?`${Math.ceil(t)}초 남음`:'사용 가능';
  const buffs={};u.buffs.forEach(b=>{buffs[b.k]=buffs[b.k]||{v:0,t:0};buffs[b.k].v+=b.v;buffs[b.k].t=Math.max(buffs[b.k].t,b.t)});
  const bl=Object.entries(buffs).map(([k,b])=>`<span class="tag">${BUFF_NAME[k]||k} ${k==='invul'?'':(b.v>0?'+':'')+Math.round(b.v)+'%'} · ${Math.ceil(b.t)}초</span>`).join(' ')||'<span class="dim">없음</span>';
  const eq=['weapon','armor','acc1','acc2'].map(s=>{const it=itemOf(g.eq[s]);return`<div class="kv"><span>${slotName[s]}</span><b>${it?gname(invItem(g.eq[s]).id):'<span class="dim">없음</span>'}</b></div>`}).join('');
  const row=(a,b)=>`<div class="kv"><span>${a}</span><b>${b}</b></div>`;
  const box=$('modalBox');
  box.innerHTML=`<div class="ch" style="justify-content:center"><img class="pt" src="${ASSET_LIST[G.pt]}"><div style="text-align:left"><b style="font-size:18px">${G.name}</b> <span class="dim">${G.title}</span><br>
    Lv ${u.lv} · ${u.dead?'<span style="color:#ff7a6a">쓰러짐</span>':`체력 ${Math.ceil(u.hp)} / ${u.maxhp}`}
    <div class="bar wide" style="width:180px"><i style="width:${Math.max(0,u.hp/u.maxhp*100)}%"></i></div></div></div>
   <div class="kvs" style="text-align:left">
    ${row('공격력',atkOf(u).toFixed(1))}${row('방어력',u.def.toFixed(1))}${row('공격 간격',cdOf(u).toFixed(2)+'초')}${row('이동속도',Math.round(spdOf(u)))}
    ${row('사거리',Math.round(rngOf(u)))}${row('치명타',Math.round(u.crit)+'% · '+Math.round(u.critDmg)+'%')}
    ${row('받는 피해 감소',Math.round(u.dmgRed+bv(u,'dmgRed'))+'%')}${row('이번 전투 처치',W.genKills[u.gen]||0)}
    ${row(skillIcon(G.skill,18)+' '+G.skillName,cdTxt(u.skillT))}${G.skill2?row(skillIcon(G.skill2,18)+' '+G.skill2Name,cdTxt(skill2Left(u))):''}${row(ult?skillIcon(ult,18)+' '+ULT[ult].name:'궁극기',ult?cdTxt(u.ultT):'<span class="dim">미습득</span>')}
    ${row('부대',`${alive2} / ${sq.length}명 · ${ORD_NAME[W.squads[i].order]}`)}
   </div>
   <div style="text-align:left"><div class="ct" style="margin:6px 0 2px">효과</div>${bl}</div>
   <div class="kvs" style="text-align:left;margin-top:6px">${eq}</div>
   <div class="btnrow">${!u.dead&&i!==W.ctrl?'<button id="gsCtrl">이 장수 조종하기</button>':''}<button id="gsClose">닫기</button></div>`;
  box.classList.add('wide');show('modal');sfx('click');
  const close=()=>{hide('modal');box.classList.remove('wide');paused=wasPaused};
  $('gsClose').onclick=close;if($('gsCtrl'))$('gsCtrl').onclick=()=>{close();switchGen(i)};
}
/* ---------------- 지도 메뉴 ---------------- */
function openMapMenu(){
  const box=$('modalBox');const nx=nextStory();
  box.innerHTML=`<h2>메뉴</h2>
   <div class="dim small">스토리 ${storyDoneCount()}/${storyIds().length} · 💰 ${S.gold.toLocaleString()} · ${PARTY.map(k=>GEN[k].name+' Lv'+S.gens[k].lv).join(' · ')}</div>
   <div class="menucol">
    ${nx?`<button id="mmNext">⚔ 다음 전투: ${esc(BATTLES[nx].name)}</button>`:''}
    <button id="mmCastle" ${S.flags.troops?'':'disabled'}>${hubIcon()} ${hubName()}${S.flags.troops?'':' (「'+BATTLES.a1_2.name+'」 이후)'}</button>
    <button id="mmSave">💾 저장 · 불러오기</button>
    <button id="mmHelp">❔ 조작법</button>
    <button id="mmTitle">🏠 타이틀로</button>
    <button id="mmNew" class="danger">↺ 새 게임</button>
    <button id="mmQuit">🚪 끝내기</button>
   </div>
   <div class="card" style="text-align:left"><div class="ct">소리</div>${volUI()}</div>
   <div class="btnrow"><button id="mmClose">닫기</button></div>`;
  show('modal');
  const close=()=>hide('modal');
  if($('mmNext'))$('mmNext').onclick=()=>{close();startStage(nx)};
  $('mmCastle').onclick=()=>{close();openCastle()};
  $('mmSave').onclick=()=>{close();openCastle('save')};
  $('mmHelp').onclick=()=>{box.innerHTML=`<h2>조작법</h2><div class="help"><b>이동</b> PC: WASD·방향키, 땅 클릭 / 모바일: 화면 왼쪽을 끌기, 땅 탭<br>
    <b>공격</b> 적 가까이 가면 자동 공격, 적을 클릭(탭)하면 쫓아가 공격<br><b>부대 명령</b> 1 따라와 · 2 돌격 · 3 대기 · 4 후퇴<br>
    <b>장수 교대</b> Tab 또는 왼쪽 위 카드 · <b>장수 상태</b> 카드의 초상화를 누르기<br><b>필살기</b> Space · <b>궁극기</b> R · <b>소모품</b> Z X C<br>
    <b>자동 전투</b> T 또는 오른쪽 위 [자동] · 자동일 때 옆 버튼(Y)으로 필살기·궁극기 자동/수동 선택 · <b>배속</b> [▶ ×1/×2] · <b>확대/축소</b> 휠, + / −<br><b>관리자</b> Ctrl+Shift+D (모바일: 로고 5번 탭)</div>
    <div class="btnrow"><button id="hlBack">뒤로</button></div>`;$('hlBack').onclick=openMapMenu};
  $('mmTitle').onclick=()=>{close();hide('mapui');scene='title';refreshTitle();show('title');music('title')};
  $('mmNew').onclick=()=>{const b=$('mmNew');if(b.dataset.c!=='1'){b.dataset.c='1';b.textContent='⚠ 한 번 더 누르면 진행이 모두 지워집니다';return}
    try{localStorage.removeItem(SAVE_KEY)}catch(e){}S=newSave();saveGame();close();toast('새 게임을 시작합니다');showMap();startStage(nextStory())};
  $('mmQuit').onclick=()=>{const b=$('mmQuit');if(b.dataset.c!=='1'){b.dataset.c='1';b.textContent='🚪 한 번 더 누르면 저장하고 끝냅니다';return}
    saveGame();close();quitGame()};
  $('mmClose').onclick=close;
}
/* 끝내기 — 저장 후 창 닫기 시도, 닫히지 않으면(브라우저가 막는 경우) 종료 화면 */
function quitGame(){music(null);hide('mapui');hide('hud');hide('castle');scene='quit';W=null;
  try{window.close()}catch(e){}
  setTimeout(()=>{const box=$('modalBox');box.innerHTML=`<h2>수고하셨습니다!</h2>
    <div class="stats">진행 상황을 저장했어요.<br>이제 창이나 탭을 닫아도 됩니다.</div>
    <div class="dim small">${esc(PARTY.map(k=>GEN[k].name+' Lv'+S.gens[k].lv).join(' · '))} · 💰 ${S.gold.toLocaleString()}</div>
    <div class="btnrow"><button id="qtBack">타이틀로 돌아가기</button></div>`;show('modal');
    $('qtBack').onclick=()=>{hide('modal');scene='title';show('title');music('title')}},200)}
