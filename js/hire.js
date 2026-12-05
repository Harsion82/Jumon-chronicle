"use strict";
/* =====================================================================
   장수 모시기 — 점복 천막의 두 번째 탭. 운수 주사위 100개로 장수를 사서 모심(한 번씩).
   목록 HIRE에 한 줄씩 더하면 됨(장수 파일 genXX.js + 그림판 묶음 하나).
   모신 장수의 레벨 = 지금 출전 장수 평균.
   ===================================================================== */
const HIRE=[
  {k:'kimsin',price:100,vid:'vid_ks_join',sfx:'ks_join',grp:'gks',role:'근접 칼잡이 · 장검 · 판금',
   blurb:'고려의 성문 앞에서 홀로 끝까지 버틴 칼잡이. 말수는 적고 덤덤하지만, 등 뒤의 사람은 끝까지 지킨다.',
   line:'…여기가 어디든 상관없소. 등 뒤에 지킬 사람이 있다면, 칼을 들겠소.'},
  {k:'saja',price:100,vid:'vid_sj_join',sfx:'sj_join',grp:'gsj',role:'원거리 술사 · 쇠사슬 · 묶고 끌어오고 거둠',
   blurb:'명부의 왕이 내린 뜻을 전하는 저승차사. 늘 공손하고 담담하지만, 한 번 부른 이름은 놓치지 않는다.',
   line:'왕명을 받들고 왔습니다. …당신의 이름은, 아직 명부에 없군요.'}];
const HIRE_TALK=['주사위가 시간 너머를 더듬고 있어요. 인연이 닿은 장수가 보여요.','이 장수들은 우리 시대 사람이 아니에요. 그래도 칼끝은 같은 곳을 향하죠.','주사위 백 개면… 먼 세상의 영웅 한 분을 모셔 올 수 있어요.'];
function hireOwned(k){return !!(S.joined&&S.joined.includes(k))}
function hireGrpLoad(){try{const gs=HIRE.map(h=>h.grp).filter(Boolean);if(window.ATL&&gs.length)ATL.loadGroups(gs)}catch(e){}}

/* 영입 장수 보너스: 일반 장수보다 약 20% 강하게 + 기술 피해 크게 */
const HIRE_BONUS={stat:1.2,skillDmg:25,cdr:5,crit:3};
const _genFinalH=genFinal;genFinal=function(key,lv){const f=_genFinalH(key,lv);const G=GEN[key];if(!G||!G.hire)return f;const B=HIRE_BONUS;
  f.hp=Math.round(f.hp*B.stat);f.atk=Math.round(f.atk*B.stat*10)/10;f.def=Math.round(f.def*B.stat*10)/10;
  f.skillDmg=(f.skillDmg||0)+B.skillDmg;f.cdr=Math.min(40,(f.cdr||0)+B.cdr);f.crit=(f.crit||0)+B.crit;f.hireBonus=1;return f};

/* 전투 그림판: 모신 장수 묶음도 함께 */
(function(){if(typeof needGroups!=='function')return;const _ng=needGroups;needGroups=function(id){const g=_ng(id);
  try{for(const h of HIRE)if(h.grp&&hireOwned(h.k)&&!g.includes(h.grp))g.push(h.grp)}catch(e){}return g}})();
window.addEventListener('load',()=>setTimeout(()=>{try{if(S&&HIRE.some(h=>hireOwned(h.k)))hireGrpLoad()}catch(e){}},1500));

/* ---------- 탭 ---------- */
GA.tab='item';GA.hireAsk=null;
function hireTabs(){const d=gaBuild();let t=d.querySelector('.gtabs');if(!t){t=document.createElement('div');t.className='gtabs';d.querySelector('.ghead b').after(t);
    const st=document.createElement('style');st.textContent=`
    #gacha .gtabs{display:flex;gap:6px}
    #gacha .gtabs button{padding:5px 12px;border-radius:16px;border:1px solid #c9a35a;background:rgba(0,0,0,.5);color:#f3e6c8;font-weight:bold}
    #gacha .gtabs button.on{background:linear-gradient(#8a5a24,#5a3a14);color:#ffe9b8;box-shadow:0 0 10px rgba(255,190,90,.45)}
    #gacha .ghire{flex:none;align-self:flex-start;width:min(600px,100%);display:flex;gap:12px;padding:10px;border-radius:12px;background:rgba(18,12,8,.78);border:1px solid rgba(220,180,110,.45);max-width:560px;align-items:stretch}
    #gacha .ghire img{width:180px;height:240px;object-fit:cover;border-radius:8px;border:2px solid #c9a35a;flex:none}
    #gacha .ghire .hi{display:flex;flex-direction:column;gap:6px;min-width:0}
    #gacha .ghire h4{margin:0;font-size:20px;color:#ffe2a0}#gacha .ghire h4 small{font-size:12px;color:#e8d2a8;margin-left:6px;font-weight:normal}
    #gacha .ghire .role{font-size:12px;color:#aee0ff}#gacha .ghire p{margin:0;font-size:13px;line-height:1.45;opacity:.92}
    #gacha .ghire .sk{display:flex;gap:4px;flex-wrap:wrap}
    #gacha .ghire .hb{margin-top:auto;display:flex;gap:6px;align-items:center;flex-wrap:wrap}
    #gacha .ghire button{min-width:110px;padding:8px 12px;border-radius:8px;border:1px solid #c9a35a;background:linear-gradient(#5a3a1c,#3a2410);color:#ffe9b8;font-weight:bold}
    #gacha .ghire button.yes{background:linear-gradient(#a8701c,#6a4210)}#gacha .ghire button:disabled{opacity:.45}
    #gacha .ghire .hbn{font-size:12px;color:#ffd27a;font-weight:bold}#gacha .ghire .own{color:#9dff9a;font-weight:bold}
    #gacha .hrev{display:flex;gap:18px;align-items:flex-end;max-width:94%}
    #gacha .hrev img{height:min(70vh,520px);filter:drop-shadow(0 0 24px rgba(255,200,120,.55));animation:hrin .8s ease-out}
    #gacha .hrev .hq{max-width:360px;padding:14px 16px;border-radius:10px;background:rgba(20,14,10,.85);border:1px solid #c9a35a;margin-bottom:30px}
    #gacha .hrev .hq b{display:block;font-size:22px;color:#ffe2a0;margin-bottom:6px}#gacha .hrev .hq i{display:block;margin-top:8px;font-size:12px;color:#9dff9a;font-style:normal}
    @keyframes hrin{from{opacity:0;transform:translateY(30px) scale(.96)}to{opacity:1;transform:none}}
    @media (max-height:500px){#gacha .ghire img{width:96px;height:128px}#gacha .ghire p{font-size:11px}#gacha .ghire h4{font-size:16px}#gacha .gtabs button{padding:3px 8px;font-size:12px}
      #gacha .hrev img{height:62vh}#gacha .hrev .hq{font-size:12px;margin-bottom:10px}}`;document.head.appendChild(st)}
  t.innerHTML=`<button data-gt="item" class="${GA.tab==='item'?'on':''}">🎲 장비 점</button><button data-gt="gen" class="${GA.tab==='gen'?'on':''}">⚔️ 장수 모시기</button>`;
  t.querySelectorAll('[data-gt]').forEach(b=>b.onclick=()=>{if(GA.busy)return;sfx('click');GA.tab=b.dataset.gt;GA.hireAsk=null;if(GA.tab==='gen'){hireGrpLoad();gaSayL(HIRE_TALK)}else gaSay('open');gaDraw()})}
function josa(w,a,b){const c=w.charCodeAt(w.length-1)-0xAC00;return c>=0&&c<11172&&c%28?a:b}
function gaSayL(L){const el=GA.el&&GA.el.querySelector('.gtalk span');if(el)el.textContent=rnd(L)}

const _gaDrawH=gaDraw;gaDraw=function(){_gaDrawH();hireTabs();const d=GA.el;const prob=d.querySelector('.gprob');
  if(GA.tab!=='gen'){prob.textContent='전설 3% · 유니크 10% · 레어 35% · 희귀 52% · 10번 뽑기는 레어 이상 1개 보장 · 같은 점 60번째는 전설 확정';return}
  prob.textContent='운수 주사위 100개로 한 분씩, 한 번만 모실 수 있음 · 모신 장수는 출전 장수 평균 레벨로 합류';
  d.querySelector('.gpools').innerHTML=HIRE.map(h=>{const G=GEN[h.k];if(!G)return'';const own=hireOwned(h.k);const ask=GA.hireAsk===h.k;
    const sk=[skillIcon(G.skill,26),skillIcon(G.skill2,26),...(NSK[h.k]||[]).map(s=>skillIcon(s.ico,26)),...(GEN_ULTS[h.k]||[]).map(u=>skillIcon(u,26))].join('');
    const btn=own?`<span class="own">✓ 모심 — 출전 명단에 넣을 수 있음</span>`
      :ask?`<span>주사위 ${h.price}개를 바칠까요?</span><button class="yes" data-hy="${h.k}">모시기</button><button data-hn="1">그만두기</button>`
      :`<button data-hk="${h.k}" ${diceN()<h.price||GA.busy?'disabled':''}>모시기 · 🎲${h.price}</button>${diceN()<h.price?`<small class="dim">${h.price-diceN()}개 더 필요</small>`:''}`;
    return`<div class="ghire"><img src="assets/pl_${h.k}.jpg" alt=""><div class="hi"><h4>${G.name}<small>${esc(G.title)}</small></h4><span class="role">${h.role}</span>
      <p>${esc(h.blurb)}</p>${(()=>{const w=typeof HIRE_WPN!=='undefined'&&Object.entries(HIRE_WPN).find(([i,x])=>x.gen===h.k);return w?`<span class="hbn">✦ 전용 전설 무기 「${w[1].name}」(${WPROC[w[1].proc].n})를 들고 옴</span>`:''})()}<div class="sk">${sk}</div><div class="hb">${btn}</div></div></div>`}).join('');
  d.querySelectorAll('[data-hk]').forEach(b=>b.onclick=()=>{sfx('click');GA.hireAsk=b.dataset.hk;gaDraw()});
  d.querySelectorAll('[data-hn]').forEach(b=>b.onclick=()=>{sfx('click');GA.hireAsk=null;gaDraw()});
  d.querySelectorAll('[data-hy]').forEach(b=>b.onclick=()=>hireGo(b.dataset.hy))};
const _openGachaH=openGacha;openGacha=function(tab){GA.tab=tab==='gen'?'gen':'item';GA.hireAsk=null;_openGachaH();if(GA.tab==='gen'){hireGrpLoad();gaSayL(HIRE_TALK)}};

function hireVideo(name){return new Promise(ok=>{const box=GA.el.querySelector('.gvid'),v=box.querySelector('video');let done=false;
  const end=()=>{if(done)return;done=true;try{v.pause()}catch(e){}box.classList.add('hidden');box.onclick=null;ok()};
  v.src=`assets/vid/${name}.mp4`;box.classList.remove('hidden');box.onclick=end;v.onended=end;v.onerror=end;
  const p=v.play();if(p&&p.catch)p.catch(end);setTimeout(end,8000)})}
function hireJoin(k){const lv=Math.max(1,typeof lvAvgDep==='function'?lvAvgDep():1);joinGen(k);const g=S.gens[k];if(!g)return;
  g.lv=lv;g.sp=(lv-1)*STAT_PTS_PER_LV;g.kp=(lv-1)*SKILL_PTS_PER_LV;g.exp=0;
  try{const sq=PARTY.indexOf(k);for(const t of S.troops)if(t.sq===sq||t.squad===sq)t.lv=Math.max(t.lv||1,lv-1)}catch(e){}
  S.hireLog=S.hireLog||{};S.hireLog[k]=Date.now();saveGame()}
async function hireGo(k){const h=HIRE.find(x=>x.k===k);if(!h||GA.busy||hireOwned(k))return;
  if(diceN()<h.price){toast(`운수 주사위가 모자라요 (${diceN()}/${h.price})`);return}
  GA.busy=true;GA.hireAsk=null;S.dice-=h.price;hireJoin(k);gaDraw();gaSayL(['주사위가 시간의 강을 건너요… 붙잡아요!','저 너머에서 누군가 대답했어요.']);
  sfx('dice_rattle');gaFx(0,1.2,.62,.5,.45,true);await gaWait(1100);sfx('dice_land');gaFx(4,1.3,.62,.5,.8);await gaWait(700);
  if(h.vid)await hireVideo(h.vid);
  const G=GEN[k];const box=GA.el.querySelector('.gres'),cards=box.querySelector('.gcards');
  cards.innerHTML=`<div class="hrev"><img src="assets/st_${k}.webp" alt=""><div class="hq"><b>${G.name}</b><span>${esc(h.line)}</span><i>✓ ${G.name} 합류${(()=>{const w=typeof HIRE_WPN!=='undefined'&&Object.values(HIRE_WPN).find(x=>x.gen===k);return w?` · ✦ ${w.name} 착용`:''})()} · Lv ${S.gens[k].lv} — 인물 탭 · 출전 명단에서 확인</i></div></div>`;
  box.classList.remove('hidden');if(h.sfx)sfx(h.sfx);gaFx(5,1.4,.5,.5,.9);gaSayL(['인연이 이어졌어요. 이분은 이제 당신의 사람이에요.']);
  try{if(typeof achHook==='function')achHook('hire',{k})}catch(e){}}

/* 신당 입구 문구 */
const _viewChurchH=viewChurch;viewChurch=function(){return _viewChurchH().replace('무기 점 · 방어구 점 · 장신구 점</div>','무기 점 · 방어구 점 · 장신구 점 · <b>⚔️ 장수 모시기</b></div>')};
