/* 이야기 연출 확장 — 회상(세피아) · 선택지 · 편지 · 호감도 · 전투 중 말풍선 · 조건 대사
   대사 줄 형식 (pre/post 배열 안):
   ['@flash',1|0]                               회상 화면 켜기/끄기
   ['@choice','키','질문',[['보기',{flag:'이름',aff:{gen:n}}],...]]   선택지 (S.flags[키]=고른 번호)
   ['@letter','보낸 사람','본문']                 편지 화면
   ['@aff',{gen:n}]                              호감도 조용히 올리기
   ['@if','키=값' 또는 '플래그',[줄...] ,[그렇지 않을 때 줄...]]   조건 대사 */
(function(){for(const k of ['ui_bubble','ui_letter','ui_choice','ui_aff0','ui_aff1','ui_aff2']){const src=`assets/${k}.png`;ASSET_LIST[k]=src;const im=new Image();im.onload=()=>{IMG[k]=im};im.src=src}})();

function affOf(k){return (S.aff&&S.aff[k])||0}
function addAff(o){if(!S.aff)S.aff={};for(const k in o)S.aff[k]=Math.max(0,Math.min(20,(S.aff[k]||0)+o[k]));saveGame()}
function affLv(k){const a=affOf(k);return a>=8?2:a>=3?1:0}
function affIcon(k,h=26){return`<img class="affi" src="assets/ui_aff${affLv(k)}.png" style="height:${h}px" alt="">`}
const AFF_NAME=['서먹함','가까움','깊은 신뢰'];

function flagTest(e){if(!e)return true;if(e[0]==='!')return !flagTest(e.slice(1));const m=e.split('=');return m.length>1?String(S.flags[m[0]])===m[1]:!!S.flags[e]}

const _nextLineS=nextLine;
nextLine=function(){if(!$("choiceBox").classList.contains("hidden")||!$("letterBox").classList.contains("hidden"))return;
  if(dlgTyping)return _nextLineS();
  while(dlgQueue.length&&typeof dlgQueue[0][0]==='string'&&dlgQueue[0][0][0]==='@'){
    const L=dlgQueue.shift();const k=L[0];
    if(k==='@flash'){document.body.classList.toggle('sepia',!!L[1]);continue}
    if(k==='@aff'){addAff(L[1]);continue}
    if(k==='@if'){const ok=flagTest(L[1]);const ins=(ok?L[2]:L[3])||[];dlgQueue.unshift(...ins);continue}
    if(k==='@choice'){showChoice(L[1],L[2],L[3]);return}
    if(k==='@letter'){showLetter(L[1],L[2]);return}
  }
  if(!dlgQueue.length)document.body.classList.remove('sepia');
  return _nextLineS()};

function showChoice(key,q,opts){
  const box=$('choiceBox');box.innerHTML=`<div class="chq">${esc(q)}</div>`+opts.map((o,i)=>`<button class="chopt" data-i="${i}">${esc(o[0])}</button>`).join('');
  box.classList.remove('hidden');$('dlgTxt').textContent=q;
  box.querySelectorAll('.chopt').forEach(b=>b.onclick=ev=>{ev.stopPropagation();const o=opts[+b.dataset.i];S.flags[key]=+b.dataset.i;
    const e=o[1]||{};if(e.flag)S.flags[e.flag]=true;if(e.aff)addAff(e.aff);saveGame();sfx('click');box.classList.add('hidden');nextLine()})}
function showLetter(from,txt){
  const box=$('letterBox');box.innerHTML=`<div class="lpaper"><div class="lfrom">${esc(from)}</div><div class="ltxt">${esc(txt).replace(/\n/g,'<br>')}</div><div class="lmore">▼ 터치</div></div>`;
  box.classList.remove('hidden');sfx('click');
  box.onclick=ev=>{ev.stopPropagation();box.classList.add('hidden');nextLine()}}
$('choiceBox').addEventListener('pointerdown',e=>e.stopPropagation());
$('letterBox').addEventListener('pointerdown',e=>e.stopPropagation());

/* ---------- 전투 중 말풍선 ---------- */
function bark(u,text,dur=3.4){if(!W||!u||u.dead)return;W.barks=W.barks||[];W.barks=W.barks.filter(b=>b.u!==u);W.barks.push({u,text,t:0,dur})}
function barkGen(k,text,dur){if(!W)return;const u=W.units.find(x=>x.isGen&&x.gen===k&&!x.dead)||W.units.find(x=>x.npcGen===k&&!x.dead);if(u)bark(u,text,dur)}
const _updateBk=update;update=function(dt){_updateBk(dt);if(!W||!W.def)return;
  if(W.barks)W.barks=W.barks.filter(b=>(b.t+=dt)<b.dur&&!b.u.dead);
  const BK=W.def.barks;if(!BK)return;W.bkDone=W.bkDone||{};const B=W.boss;
  BK.forEach((b,i)=>{if(W.bkDone[i])return;let go=false;
    if(b.at==='start')go=W.time>1.2;else if(typeof b.at==='number')go=W.time>=b.at;
    else if(b.at==='boss66')go=B&&!B.dead&&B.hp/B.maxhp<=.66;else if(b.at==='boss33')go=B&&!B.dead&&B.hp/B.maxhp<=.33;
    else if(b.at==='boss15')go=B&&!B.dead&&B.hp/B.maxhp<=.15;
    if(!go)return;W.bkDone[i]=1;
    if(b.who==='boss'){if(B)bark(B,b.text,b.dur)}else if(b.who==='sys')pushText(ctrlGen().x,ctrlGen().y-110,b.text,'#ffe7a0',1);
    else barkGen(b.who,b.text,b.dur);if(b.fn)b.fn()})};
const _drawSelBk=typeof drawSel==='function'?drawSel:null;
drawSel=function(){if(_drawSelBk)_drawSelBk();if(!W||!W.barks||!W.barks.length)return;const im=IMG.ui_bubble;
  ctx.save();ctx.font='bold 11px "Noto Sans KR",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  for(const b of W.barks){const u=b.u;const a=Math.min(1,b.t*6,(b.dur-b.t)*4);ctx.globalAlpha=Math.max(0,a);
    const lines=wrapTxt(b.text,15);const w=Math.max(70,Math.min(170,Math.max(...lines.map(l=>ctx.measureText(l).width))+22)),h=14*lines.length+16;
    const x=u.x-w/2,y=u.y-(u.isGen?78:62)*(u.scale||1)-h-6;
    if(im)ctx.drawImage(im,x,y,w,h+8);else{ctx.fillStyle='#f0e0c0';ctx.fillRect(x,y,w,h)}
    ctx.fillStyle='#3a2418';lines.forEach((l,i)=>ctx.fillText(l,u.x,y+10+i*14+3))}
  ctx.restore()};
function wrapTxt(t,n){const out=[];let cur='';for(const w of t.split(' ')){if((cur+' '+w).trim().length>n&&cur){out.push(cur);cur=w}else cur=(cur+' '+w).trim()}if(cur)out.push(cur);return out.slice(0,3)}

/* ---------- 인물창: 호감도 ---------- */
const _skillsNowS=skillsNowHTML;skillsNowHTML=function(k){const s=_skillsNowS(k);if(k==='leon')return s;
  return`<div class="affrow">${affIcon(k,30)}<span><b>주원과의 사이: ${AFF_NAME[affLv(k)]}</b><small>함께 지낸 이야기와 선택으로 깊어져요 (${affOf(k)}점)</small></span></div>`+s};
