/* 상태 아이콘 — 보스 체력바 아래 · 아군 초상화 아래
   강화(녹색) · 약화/지속피해(붉은색) · 고유효과/아우라(노란색), 중첩은 최대 5회 (왼쪽 아래 숫자) */
const STACK_MAX=5;
const _addBuffS=addBuff;
addBuff=function(u,k,v,t,tag){
  const ex=tag&&u.buffs.find(b=>b.tag===tag&&b.k===k);
  if(!ex){_addBuffS(u,k,v,t,tag);const b=tag&&u.buffs.find(b=>b.tag===tag&&b.k===k);if(b){b.n=1;b.base=v;b.at=W?W.time:0}return}
  const now=W?W.time:0;const cc=Math.abs(v)>=70||k==='invul'||tag==='maze';
  ex.base=Math.abs(v)>Math.abs(ex.base||0)?v:(ex.base||v);ex.t=Math.max(ex.t,t);
  if(!cc&&now-(ex.at||0)>=.8){ex.n=Math.min(STACK_MAX,(ex.n||1)+1);ex.at=now}
  ex.v=cc?ex.base:ex.base*(1+.15*((ex.n||1)-1))};
/* 지속피해(화상) 중첩 */
const _damageS=damage;
damage=function(src,t,amt,opt){const before=t&&t.burnT>0?t.burnT:0;const r=_damageS(src,t,amt,opt);
  if(t&&t.burnT>0&&t.burnT>before+.01){const now=W.time;if(before<=0)t.burnN=1;else if(now-(t.burnAt||0)>=.8)t.burnN=Math.min(STACK_MAX,(t.burnN||1)+1);t.burnAt=now;t.burnDps*=1+.15*((t.burnN||1)-1)}
  return r};

const SFX_TAG={stun:'기절',frz:'빙결',sleep:'잠',snare:'속박',chill:'냉기',ifrost:'서리',maze:'미궁',curse:'저주',horn:'뿔피리',frenzy:'광폭',guard:'수호 결계',iw:'철벽',
  xtaunt:'도발의 함성',xfade:'기척 숨기기',nskr:'곰의 포효',nskv:'약점 노출',nski:'얼음 화살',nskf:'여우불',roar:'백호의 포효',darkpow:'검은 힘',tempo:'박자',anthem:'군가',
  talisman:'부적',eagle:'매의 눈',song:'노래',petal:'꽃잎',lotus:'연꽃',moon:'달빛',echo:'메아리',oath:'맹세',drum:'북소리',wind:'바람',manpa:'만파식적',chg:'돌격',rs:'기세',
  trally:'수호의 함성',tbar:'가시 갑주 세우기',tnova:'회오리',tvol:'일제 사격',fguard:'서리 방패',ishield:'얼음 방패'};
const SFX_K={atkPct:['공격력','⚔'],aspd:['공격속도','⚡'],spd:['이동속도','👟'],dmgRed:['받는 피해 감소','🛡'],defPct:['방어력','🛡'],vuln:['받는 피해 증가','💢'],
  eva:['회피','💨'],acc:['적중','🎯'],crit:['치명타','✷'],rangePct:['사거리','➶'],threatCut:['위협 감소','👁'],invul:['무적','✦']};
const isBad=(k,v)=>k==='vuln'?v>0:v<0;
const BOSS_UNIQ={baekho:{n:'백호의 포효',d:'9초마다 주변을 포효로 때리고 이동을 늦춤',g:'🐯'},feather:{n:'검은 파동',d:'주기적으로 어둠의 파동을 퍼뜨림',g:'🪶'}};
function sfxGlyph(tag,k,v,sz){const s=skillIcon(tag,sz);if(s)return s;
  if(tag==='stun')return'<i class="sg">💫</i>';if(tag==='frz'||tag==='chill'||tag==='ifrost')return'<i class="sg">❄</i>';if(tag==='sleep')return'<i class="sg">💤</i>';
  if(tag==='snare')return'<i class="sg">⛓</i>';if(k==='spd'&&v<0)return'<i class="sg">🐌</i>';return`<i class="sg">${(SFX_K[k]||['','✦'])[1]}</i>`}
function statusList(u,sz=18){const out=[];const by={};
  for(const b of u.buffs){const key=b.tag||('_'+b.k);(by[key]=by[key]||[]).push(b)}
  for(const key in by){const L=by[key];const m=L.reduce((a,b)=>Math.abs(b.v)>Math.abs(a.v)?b:a);const tag=m.tag||'';
    const bad=L.some(b=>isBad(b.k,b.v));const aura=tag==='maze';
    const nm=SFX_TAG[tag]||(typeof ULT!=='undefined'&&ULT[tag]&&ULT[tag].name)||(SFX_K[m.k]||[m.k])[0];
    const det=L.map(b=>{const K=SFX_K[b.k];if(b.k==='invul')return'무적';return(K?K[0]:b.k)+' '+(b.v>0?'+':'')+Math.round(b.v)+'%'}).join(', ');
    out.push({c:aura?'y':bad?'r':'g',n:Math.max(...L.map(b=>b.n||1)),ic:sfxGlyph(tag,m.k,m.v,sz),tip:`${nm} — ${det} (${Math.max(...L.map(b=>b.t)).toFixed(1)}초)`,key:key})}
  if(u.burnT>0)out.push({c:'r',n:u.burnN||1,ic:'<i class="sg">🔥</i>',tip:`화상 — 초당 ${Math.round(u.burnDps)} 피해 (${u.burnT.toFixed(1)}초)`,key:'burn'});
  if(u.tauntT>0&&u.tauntBy)out.push({c:'r',n:1,ic:'<i class="sg">❗</i>',tip:`도발됨 — ${u.tauntBy.isGen?GEN[u.tauntBy.gen].name:'아군'}만 공격 (${u.tauntT.toFixed(1)}초)`,key:'taunt'});
  if(u.isGen&&typeof auraPct==='function'&&W){const a=auraPct(u);if(a>0)out.push({c:'y',n:1,ic:'<i class="sg">🚩</i>',tip:`통솔 아우라 — 공격력 +${a}%`,key:'aurain'})}
  if(u.aura)out.push({c:'y',n:1,ic:'<i class="sg">🚩</i>',tip:'통솔 아우라 — 주변 아군 공격력 증가',key:'auraown'});
  const U=u.boss&&BOSS_UNIQ[u.cls];if(U)out.push({c:'y',n:1,ic:`<i class="sg">${U.g}</i>`,tip:`${U.n} — ${U.d}`,key:'uniq'});
  if(u.boss&&u.hp/u.maxhp<.3&&u.enraged)out.push({c:'y',n:1,ic:'<i class="sg">😡</i>',tip:'격노',key:'enr'});
  const ord={y:0,g:1,r:2};out.sort((a,b)=>ord[a.c]-ord[b.c]);return out}
function statusHTML(u,sz){const L=statusList(u,sz);return L.map(s=>`<span class="sti ${s.c}" title="${esc(s.tip)}">${s.ic}${s.n>1?`<b>${s.n}</b>`:''}</span>`).join('')}
function statusKey(u){return statusList(u).map(s=>s.key+s.c+s.n).join('|')}
function setStatus(el,u,sz){if(!el)return;const k=u&&!u.dead?statusKey(u):'';if(el.dataset.k!==k){el.dataset.k=k;el.innerHTML=k?statusHTML(u,sz):''}
  else if(k&&el.children.length){const L=statusList(u);L.forEach((s,i)=>{const c=el.children[i];if(c)c.title=s.tip})}}

const _updateHudS=updateHud;updateHud=function(){_updateHudS();if(scene!=='battle'||!W)return;
  const e=$('bossBig');if(e&&!e.classList.contains('hidden')&&W.boss){let s=e.querySelector('.bsts');if(!s){s=document.createElement('div');s.className='sts bsts';e.querySelector('.bb').appendChild(s)}setStatus(s,W.boss,24)}
  W.gens.forEach((g,i)=>{const c=$('gc'+i);if(!c)return;const s=c.querySelector('.sts');if(s)s.remove()})};
/* 유닛 체력바 바로 밑에 약화(디버프)만 작은 아이콘으로 — 강화·아우라는 표시 안 함 */
const DB_GLYPH={stun:'💫',frz:'❄',chill:'❄',ifrost:'❄',sleep:'💤',snare:'⛓',maze:'🌀',curse:'☠',psn:'🧪',nskv:'💢',xtaunt:'❗'};
const DB_K={atkPct:'⚔',aspd:'⚡',spd:'🐌',dmgRed:'🛡',defPct:'🛡',vuln:'💢',eva:'💨',acc:'🎯',crit:'✷',rangePct:'➶',invul:'✦'};
function debuffGlyphs(u){const out=[],seen={};
  for(const b of u.buffs){if(!isBad(b.k,b.v))continue;const g=DB_GLYPH[b.tag]||DB_K[b.k]||'▼';const key=b.tag||b.k;if(seen[key])continue;seen[key]=1;out.push([g,b.n||1])}
  if(u.burnT>0)out.push(['🔥',u.burnN||1]);if(u.tauntT>0&&u.tauntBy)out.push(['❗',1]);return out}
function drawDebuffs(){const C=ctx;C.save();C.textAlign='center';C.textBaseline='middle';
  for(const u of W.units){if(u.dead)continue;if(!(u.burnT>0||u.tauntT>0||u.buffs.some(b=>isBad(b.k,b.v))))continue;
    const L=debuffGlyphs(u).slice(0,4);if(!L.length)continue;
    const sz=u.isGen?11:8,y=u.y-(u.isGen?56:46)*(u.scale||1)+(u.isGen?3:2)+2+sz/2+1,x0=u.x-(L.length-1)*(sz+1)/2;
    C.font=`${sz-2}px sans-serif`;
    L.forEach(([g,n],i)=>{const x=x0+i*(sz+1);C.fillStyle='rgba(60,0,0,.85)';C.beginPath();C.arc(x,y,sz/2+.5,0,7);C.fill();
      C.lineWidth=.8;C.strokeStyle='#ff6a5a';C.stroke();C.fillStyle='#fff';C.fillText(g,x,y+.5);
      if(n>1&&u.isGen){C.font='bold 6px sans-serif';C.fillStyle='#ffd27a';C.fillText(n,x+sz/2,y+sz/2);C.font=`${sz-2}px sans-serif`}})}
  C.restore()}
