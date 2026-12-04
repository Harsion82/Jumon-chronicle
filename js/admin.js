"use strict";
/* =====================================================================
   관리자 치트 · 저장 슬롯 · 저장 코드
   열기: PC는 Ctrl+Shift+D (또는 ` 키) / 모바일은 왼쪽 아래 로고를 1.5초 안에 5번 탭
   관리자 비밀번호: ADMIN_PW (아래에서 바꿀 수 있음)
   ===================================================================== */
const ADMIN_PW='daol';
const CHEAT={god:false,onehit:false,nocd:false,unlocked:false};

/* ---------------- 저장 슬롯 / 코드 ---------------- */
const SLOT_KEY=i=>'daol_slot_'+i;
function slotInfo(i){try{const t=localStorage.getItem(SLOT_KEY(i));if(!t)return null;const o=JSON.parse(t);return o}catch(e){return null}}
function saveSummary(s){const done=Object.keys(s.clears||{}).filter(k=>/^(c|a)\d/.test(k)).length;return`${BASE_PARTY.map(k=>GEN[k].name+' Lv'+s.gens[k].lv).join(' · ')} · 💰${s.gold.toLocaleString()} · 스토리 ${done}/${storyIds().length}`}
function saveToSlot(i){try{localStorage.setItem(SLOT_KEY(i),JSON.stringify({at:Date.now(),data:S}));return true}catch(e){return false}}
function loadFromSlot(i){const o=slotInfo(i);if(!o||!o.data||o.data.v!==3)return false;S=migrate(o.data);saveGame();return true}
function deleteSlot(i){try{localStorage.removeItem(SLOT_KEY(i))}catch(e){}}
function exportCode(){const j=JSON.stringify(S);let h=0;for(let i=0;i<j.length;i++)h=(h*31+j.charCodeAt(i))|0;
  return'DAOL2.'+btoa(unescape(encodeURIComponent(j)))+'.'+(h>>>0).toString(36)}
function importCode(code){try{code=code.trim();const p=code.split('.');if(p[0]!=='DAOL2'||p.length!==3)return'코드 형식이 달라요';
  const j=decodeURIComponent(escape(atob(p[1])));let h=0;for(let i=0;i<j.length;i++)h=(h*31+j.charCodeAt(i))|0;
  if((h>>>0).toString(36)!==p[2])return'코드가 손상됐어요 (일부가 빠졌을 수 있어요)';
  const o=JSON.parse(j);if(!o||o.v!==3||!o.gens)return'이 게임(현재 버전)의 저장 코드가 아니에요';
  S=migrate(o);saveGame();return null}catch(e){return'코드를 읽을 수 없어요'}}
const fmtDate=t=>{const d=new Date(t);return`${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};

function viewSave(){
  const slots=[1,2,3].map(i=>{const o=slotInfo(i);
    return`<div class="irow"><b>슬롯 ${i}</b><small>${o?`${fmtDate(o.at)} 저장 · ${esc(saveSummary(o.data))}`:'비어 있음'}</small>
      <button data-act="svSave" data-i="${i}">저장</button>${o?`<button data-act="svLoad" data-i="${i}">불러오기</button><button data-act="svDel" data-i="${i}">지우기</button>`:''}</div>`}).join('');
  return`<div class="card"><div class="ct">소리 설정</div>${volUI()}</div>
   <div class="card"><div class="ct">자동 저장</div><div class="dim small">전투가 끝날 때, 성에서 무언가를 바꿀 때마다 이 기기·브라우저에 자동으로 저장돼요. 전투 도중 상태는 저장하지 않습니다.</div>
    <div class="kv"><span>현재 진행</span><b>${esc(saveSummary(S))}</b></div></div>
   <div class="card"><div class="ct">저장 슬롯</div><div class="list">${slots}</div>
    <div class="dim small">슬롯도 이 기기·브라우저 안에만 남아요. 다른 기기로 옮기려면 아래 저장 코드를 쓰세요.</div></div>
   <div class="card"><div class="ct">저장 코드 (다른 기기로 옮기기)</div>
    <div class="btnrow" style="justify-content:flex-start"><button data-act="svExport">현재 진행을 코드로 만들기</button><button data-act="svCopy">코드 복사</button></div>
    <textarea id="svCode" rows="4" spellcheck="false" placeholder="저장 코드를 여기에 붙여 넣고 [코드로 불러오기]를 누르세요"></textarea>
    <div class="btnrow" style="justify-content:flex-start"><button data-act="svImport">코드로 불러오기</button></div></div>`;
}
function saveAct(a,d){
  switch(a){
    case'svSave':{const ex=slotInfo(+d.i);if(ex&&$('cBody').dataset.ow!==d.i){$('cBody').dataset.ow=d.i;toast(`슬롯 ${d.i}에 덮어쓰려면 한 번 더 누르세요`);return true}
      $('cBody').dataset.ow='';toast(saveToSlot(+d.i)?`슬롯 ${d.i}에 저장했어요`:'저장하지 못했어요 (브라우저 저장소를 쓸 수 없음)');break}
    case'svLoad':if($('cBody').dataset.ld!==d.i){$('cBody').dataset.ld=d.i;toast('지금 진행이 바뀝니다. 한 번 더 누르면 불러와요');return true}
      $('cBody').dataset.ld='';toast(loadFromSlot(+d.i)?`슬롯 ${d.i}을 불러왔어요`:'불러오지 못했어요');break;
    case'svDel':deleteSlot(+d.i);toast(`슬롯 ${d.i}을 지웠어요`);break;
    case'svExport':$('svCode').value=exportCode();toast('코드를 만들었어요. [코드 복사]로 복사하세요');return true;
    case'svCopy':{const t=$('svCode');if(!t.value)t.value=exportCode();
      const ok=()=>toast('복사했어요'),fail=()=>{t.focus();t.select();toast('자동 복사가 막혔어요. 선택된 코드를 직접 복사하세요')};
      try{navigator.clipboard.writeText(t.value).then(ok,fail)}catch(e){fail()}return true}
    case'svImport':{const err=importCode($('svCode').value);toast(err||'저장 코드를 불러왔어요');if(err)return true;break}
    default:return false;
  }
  renderCastle();return true;
}

/* ---------------- 관리자 패널 ---------------- */
const CHEAT_HELP=[
  ['gold 99999','금화 지정'],['lv leon 25','장수 레벨 (leon·sera·yeonhwa·all)'],['sp 30 / kp 50','현재 탭 장수에 특성·스킬 포인트 추가 (all 가능)'],
  ['maxall','장수 25·병사 15·숙련 10 전부 최대'],['troop 15','모든 병사 레벨'],['prof 10','모든 숙련도'],
  ['item w_gsword5','아이템 지급 (아이템 ID)'],['allgear','상점 장비 전부 1개씩'],['unique','유니크·전설 전부 지급(이벤트 완료 처리)'],
  ['cons 99','소모품 전부 99개'],['holy 99','성수 지정'],['tier 2','모든 병사 등급 (0 일반·1 베테랑·2 근위)'],['unlock','모든 막 스토리 전부 클리어'],['story 5','스토리 진행도 지정 (0~20, 1막 10 + 5막 10)'],['troops','자경단 6명 지급'],['royal','왕국군 합류(5막 수비대·왕국군 외형)'],['hayun','하윤 합류'],['yul','율 합류'],['kasha','카샤 합류'],['bal dmg 0.6','전투 밸런스 실시간 조정 (dmg K heal ehp eatk)'],['seolhwa','설화 합류 (테스트용)'],['elia','엘리아 합류 (테스트용)'],['wolha','월하 합류 (테스트용)'],['clears 6','보조 전투 클리어 횟수(적 레벨 +) 지정'],
  ['god','아군 무적 켜기/끄기'],['onehit','한 방 처치 켜기/끄기'],['nocd','스킬·궁극기 쿨타임 없음'],
  ['killall','전투 중 적 전멸'],['win / lose','전투 즉시 승리·패배'],['heal','전투 중 아군 전원 회복'],['speed 4','전투 배속 1~4'],
  ['ids','아이템 ID 목록 보기'],['reset','저장 데이터 초기화'],
];
function openAdmin(){
  const p=$('admin');show('admin');
  if(!CHEAT.unlocked){p.innerHTML=`<div class="box"><h3>관리자 모드</h3><input id="adPw" type="password" placeholder="비밀번호" autocomplete="off">
    <div class="btnrow"><button id="adOk">확인</button><button id="adX">닫기</button></div></div>`;
    const go=()=>{if($('adPw').value===ADMIN_PW){CHEAT.unlocked=true;openAdmin()}else toast('비밀번호가 달라요')};
    $('adOk').onclick=go;$('adPw').onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')go()};$('adX').onclick=()=>hide('admin');setTimeout(()=>$('adPw').focus(),50);return}
  const flag=k=>CHEAT[k]?'on':'';
  p.innerHTML=`<div class="box wide"><h3>관리자 치트 <span class="dim small">${scene==='battle'?'전투 중':'전투 밖'}</span></h3>
   <div class="btnrow" style="justify-content:flex-start">
    <button data-c="gold 99999">금화 99999</button><button data-c="maxall">전부 최대</button><button id="adUniq">유니크·전설</button><button id="adGens">장수 영입</button>
    <button data-c="allgear">장비 전부</button><button data-c="cons 99">소모품 99</button><button data-c="unlock">전투 해금</button>
    <button data-c="god" class="${flag('god')}">무적</button><button data-c="onehit" class="${flag('onehit')}">한 방</button><button data-c="nocd" class="${flag('nocd')}">쿨타임 없음</button>
    <button data-c="killall">적 전멸</button><button data-c="win">즉시 승리</button><button data-c="heal">아군 회복</button></div>
   <div class="adrow"><input id="adCmd" placeholder="치트 코드 입력 (예: lv all 20)" autocomplete="off" spellcheck="false"><button id="adRun">실행</button></div>
   <pre id="adLog"></pre>
   <details><summary>코드 목록</summary><div class="adhelp">${CHEAT_HELP.map(([c,d])=>`<div><code>${c}</code> ${d}</div>`).join('')}</div></details>
   <div class="btnrow"><button id="adX">닫기</button></div></div>`;
  p.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{runCheat(b.dataset.c);openAdmin()});
  const run=()=>{const v=$('adCmd').value;if(v){runCheat(v);$('adCmd').value=''}};
  $('adUniq').onclick=()=>openUniqPick();$('adGens').onclick=()=>openGenPick();$('adRun').onclick=run;$('adCmd').onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')run()};$('adX').onclick=()=>hide('admin');
  $('adLog').textContent=adLog.slice(-8).join('\n');
}
const adLog=[];
function log(t){adLog.push(t);const el=$('adLog');if(el)el.textContent=adLog.slice(-8).join('\n')}
function setGenLv(k,lv){const g=S.gens[k];lv=Math.max(1,Math.min(GEN_MAX,lv));const d=lv-g.lv;g.lv=lv;g.exp=0;
  if(d>0){g.sp+=d*STAT_PTS_PER_LV;g.kp+=d*SKILL_PTS_PER_LV}}
function runCheat(cmd){
  const a=cmd.trim().toLowerCase().split(/\s+/),c=a[0],n=parseInt(a[a.length-1]);
  const gens=x=>x==='all'||!x?PARTY:PARTY.includes(x)?[x]:[];
  const inBattle=scene==='battle'&&W&&!W.over;
  switch(c){
    case'gold':S.gold=isNaN(n)?99999:n;log('금화 = '+S.gold);break;
    case'lv':{const ks=gens(a[1]);ks.forEach(k=>setGenLv(k,isNaN(n)?25:n));log(ks.map(k=>GEN[k].name).join(',')+' 레벨 '+(isNaN(n)?25:n));break}
    case'sp':case'kp':{const ks=a.length>2?gens(a[1]):[CT.gen];ks.forEach(k=>S.gens[k][c]+=isNaN(n)?10:n);log(`${c==='sp'?'특성':'스킬'} 포인트 +${isNaN(n)?10:n}`);break}
    case'troop':S.troops.forEach(t=>{t.lv=Math.min(TROOP_MAX,isNaN(n)?TROOP_MAX:n);t.exp=0});log('병사 레벨 '+(isNaN(n)?TROOP_MAX:n));break;
    case'prof':for(const k in S.prof){S.prof[k].lv=Math.min(PROF_MAX,isNaN(n)?PROF_MAX:n);S.prof[k].exp=0}log('숙련도 '+(isNaN(n)?PROF_MAX:n));break;
    case'maxall':PARTY.forEach(k=>setGenLv(k,GEN_MAX));runCheat('troop');runCheat('prof');log('전부 최대');break;
    case'item':{const id=cmd.trim().split(/\s+/)[1];if(ITEMS[id]){grantItem(id);log('지급: '+ITEMS[id].name)}else if(CONS[id]){S.cons[id]=(S.cons[id]||0)+1;log('지급: '+CONS[id].name)}else log('없는 ID: '+id);break}
    case'allgear':Object.keys(ITEMS).filter(k=>!ITEMS[k].special).forEach(grantItem);log('상점 장비 전부 지급');break;
    case'unique':{const lv=(S.gens.leon&&S.gens.leon.lv)||partyIlvl();const _pi=partyIlvl;partyIlvl=()=>lv;let n=0;try{EVENTS.forEach(e=>{S.events[e.id]=true});for(const id of Object.keys(ITEMS)){const it=ITEMS[id];if(it&&!it.dyn&&it.fixed&&it.grade>=4){grantItem(id);n++}}}finally{partyIlvl=_pi}saveGame();log(`유니크·전설 ${n}개 지급 (주원 Lv${lv} 기준)`)}break;
    case'cons':Object.keys(CONS).forEach(k=>S.cons[k]=isNaN(n)?99:n);log('소모품 '+(isNaN(n)?99:n)+'개');break;
    case'holy':S.holy=isNaN(n)?99:n;log('성수 = '+S.holy);break;
    case'tier':S.troops.forEach(t=>t.tier=Math.max(0,Math.min(2,isNaN(n)?2:n)));log('병사 등급 '+TIERS[Math.max(0,Math.min(2,isNaN(n)?2:n))].name);break;
    case'unlock':storyIds().forEach(id=>{if(!S.clears[id])S.clears[id]=1});if(typeof tierClears==='function'){[...new Set(CHAPTERS.map(c=>chJang(c)))].forEach(j=>{for(const t of [1,2]){const C=tierClears(j,t);jangStory(j).forEach(id=>{if(!C[id])C[id]=1})}})}if(!S.flags.troops)grantMilitia();['hayun','yul'].forEach(k=>joinGen(k));if(!S.flags.royal)grantRoyalTroops();log('모든 스토리 클리어 처리 (초보·숙련자·마스터 모두)');break;
    case'story':{const N=storyIds().length;const k=Math.max(0,Math.min(N,isNaN(n)?0:n));storyIds().forEach((id,i)=>{if(i<k)S.clears[id]=S.clears[id]||1;else delete S.clears[id]});
      if(k>=2&&!S.flags.troops)grantMilitia();if(k>=6)joinGen('hayun');if(k>=8)joinGen('yul');if(k>=12&&!S.flags.royal)grantRoyalTroops();viewCh=null;log('스토리 진행 = '+k+'/'+N);break}
    case'clears':CHAPTERS.flatMap(c=>c.side).forEach(id=>S.clears[id]=isNaN(n)?0:n);log('보조 전투 클리어 횟수 = '+n);break;
    case'wolha':if(!(S.joined||[]).includes('wolha')){joinGen('wolha');log('월하 합류')}else log('이미 합류했어요');break;
    case'elia':if(!(S.joined||[]).includes('elia')){joinGen('elia');log('리아 합류')}else log('이미 합류했어요');break;
    case'seolhwa':if(!(S.joined||[]).includes('seolhwa')){joinGen('seolhwa');log('설화 합류')}else log('이미 합류했어요');break;
    case'bal':{const k=cmd.trim().split(/\s+/)[1];if(k&&k in BAL&&!isNaN(n)){BAL[k]=n;log(`BAL.${k} = ${n}`)}else log('BAL '+JSON.stringify(BAL));break}
    case'kasha':if(!S.flags.kasha){joinKasha();log('카샤 합류')}else log('이미 합류했어요');break;
    case'troops':if(!S.flags.troops){grantMilitia();log('자경단 6명 지급')}else log('이미 받았어요');break;
    case'royal':if(!S.flags.royal){log('왕국군 합류 — 병사 '+grantRoyalTroops()+'명 추가')}else log('이미 합류했어요');break;
    case'hayun':case'yul':if(!(S.joined||[]).includes(c)){joinGen(c);log(GEN[c].name+' 합류')}else log('이미 합류했어요');break;
    case'god':case'onehit':case'nocd':CHEAT[c]=!CHEAT[c];log(c+' '+(CHEAT[c]?'켜짐':'꺼짐'));break;
    case'killall':if(!inBattle){log('전투 중에만 쓸 수 있어요');break}W.units.forEach(u=>{if(u.team===1&&!u.dead)kill(u,ctrlGen())});log('적 전멸');break;
    case'win':if(!inBattle){log('전투 중에만');break}if(W.escort)W.escort.i=W.escort.path.length;if(W.boss&&!W.boss.dead)kill(W.boss,ctrlGen());W.units.forEach(u=>{if(u.team===1&&!u.dead)kill(u,ctrlGen())});log('승리 처리');break;
    case'lose':if(!inBattle){log('전투 중에만');break}W.gens.forEach(g=>{if(!g.dead)kill(g,null)});log('패배 처리');break;
    case'heal':if(!inBattle){log('전투 중에만');break}W.units.forEach(u=>{if(u.team===0&&!u.dead)u.hp=u.maxhp});log('아군 회복');break;
    case'speed':S.speed=Math.max(1,Math.min(4,isNaN(n)?2:n));log('배속 ×'+S.speed);break;
    case'ids':log(Object.keys(ITEMS).join(' '));log(Object.keys(CONS).join(' '));break;
    case'reset':S=newSave();saveGame();log('저장 데이터 초기화');break;
    default:log('알 수 없는 코드: '+cmd);return;
  }
  saveGame();if(!$('castle').classList.contains('hidden'))renderCastle();if(scene==='map')showMap();if(inBattle)updateHud();
}
/* 단축키 · 로고 5번 탭 */
addEventListener('keydown',e=>{if((e.ctrlKey&&e.shiftKey&&e.code==='KeyD')||e.code==='Backquote'){e.preventDefault();$('admin').classList.contains('hidden')?openAdmin():hide('admin')}},true);
let logoTaps=[];
$('logoTap').addEventListener('pointerdown',e=>{e.stopPropagation();const now=performance.now();logoTaps=logoTaps.filter(t=>now-t<1500);logoTaps.push(now);if(logoTaps.length>=5){logoTaps=[];openAdmin()}});

/* ---------- 유니크·전설 고르기 창 ---------- */
const GRADE_TXT={4:'유니크',5:'전설'};
function adGive(ids,lv){const _pi=partyIlvl;partyIlvl=()=>lv;let n=0;try{EVENTS.forEach(e=>{S.events[e.id]=true});ids.forEach(id=>{if(ITEMS[id]){grantItem(id);n++}})}finally{partyIlvl=_pi}saveGame();return n}
function openUniqPick(){
  const p=$('admin');const lv=(S.gens.leon&&S.gens.leon.lv)||partyIlvl();
  const all=Object.keys(ITEMS).filter(id=>{const it=ITEMS[id];return it&&!it.dyn&&it.fixed&&it.grade>=4});
  const cat=id=>{const it=ITEMS[id];return it.slot==='weapon'?'무기':it.slot==='armor'?'방어구':'장신구'};
  const cats={'무기':[],'방어구':[],'장신구':[]};all.forEach(id=>cats[cat(id)].push(id));
  const row=id=>{const it=ITEMS[id];const ic=typeof iconHTML==='function'?iconHTML(id,28):'';
    return `<button class="adpick g${it.grade}" data-id="${id}" title="${(it.desc||'').replace(/"/g,'')}">${ic}<span>${it.name}</span><small>${GRADE_TXT[it.grade]} · ${it.type||''}</small></button>`};
  p.innerHTML=`<div class="box wide"><h3>유니크·전설 고르기 <span class="dim small">주원 Lv${lv} 기준으로 만들어요 · ${all.length}개</span></h3>
   <style>.adpick{display:inline-flex;align-items:center;gap:6px;margin:3px;padding:4px 8px;font-size:12px;max-width:100%}.adpick small{opacity:.65;font-size:10px}.adpick.g5 span{color:#ffd36a}.adpick.g4 span{color:#d9a6ff}
   .adgrid{max-height:52vh;overflow:auto;text-align:left}.adgrid h4{margin:8px 0 2px;font-size:13px;opacity:.8}</style>
   <div class="btnrow" style="justify-content:flex-start"><button id="adAllW">무기 전부</button><button id="adAllA">방어구 전부</button><button id="adAllC">장신구 전부</button><button id="adAll5">전설만 전부</button><button id="adAllU">전부 (${all.length}개)</button></div>
   <div class="adgrid">${Object.keys(cats).map(k=>`<h4>${k} (${cats[k].length})</h4>${cats[k].map(row).join('')}`).join('')}</div>
   <pre id="adLog"></pre><div class="btnrow"><button id="adBack">치트로 돌아가기</button><button id="adX">닫기</button></div></div>`;
  p.querySelectorAll('.adpick').forEach(b=>b.onclick=()=>{adGive([b.dataset.id],lv);log(`${ITEMS[b.dataset.id].name} 지급 (Lv${lv})`);toast(`${ITEMS[b.dataset.id].name} 받았어요`)});
  $('adAllW').onclick=()=>{log(`무기 ${adGive(cats['무기'],lv)}개 지급`)};$('adAllA').onclick=()=>{log(`방어구 ${adGive(cats['방어구'],lv)}개 지급`)};$('adAllC').onclick=()=>{log(`장신구 ${adGive(cats['장신구'],lv)}개 지급`)};
  $('adAll5').onclick=()=>{log(`전설 ${adGive(all.filter(id=>ITEMS[id].grade===5),lv)}개 지급`)};$('adAllU').onclick=()=>{log(`유니크·전설 ${adGive(all,lv)}개 지급`)};
  $('adBack').onclick=openAdmin;$('adX').onclick=()=>hide('admin');$('adLog').textContent=adLog.slice(-8).join('\n')}

/* ---------- 장수 영입 창 ---------- */
function openGenPick(){
  const p=$('admin');const keys=Object.keys(JOIN).filter(k=>GEN[k]);
  const card=k=>{const g=GEN[k];const has=!!S.gens[k];const pt=g.img?('assets/p_'+(g.img.replace(/^g_/,''))+'.jpg'):'';
    const im=typeof ATL!=='undefined'&&ATL.has(pt)?`<img src="${ATL.tag(pt)}" style="width:40px;height:40px;object-fit:cover;border-radius:6px">`:'';
    return `<button class="adgen${has?' on':''}" data-k="${k}" ${has?'disabled':''}>${im}<span><b>${g.name}</b><small>${g.hire?'🎲 모시는 장수 · ':''}${g.title||''}${has?' · 이미 합류':''}</small></span></button>`};
  p.innerHTML=`<div class="box wide"><h3>장수 영입 <span class="dim small">누르면 바로 합류해요 (레벨은 주원·세라·연화 평균)</span></h3>
   <style>.adgen{display:inline-flex;align-items:center;gap:8px;margin:4px;padding:5px 10px;font-size:13px;text-align:left}.adgen span{display:flex;flex-direction:column}.adgen small{opacity:.65;font-size:10px}.adgen.on{opacity:.45}</style>
   <div class="btnrow" style="justify-content:flex-start"><button id="adGenAll">아직 안 온 장수 전부</button></div>
   <div style="text-align:left;max-height:52vh;overflow:auto">${keys.map(card).join('')}</div>
   <pre id="adLog"></pre><div class="btnrow"><button id="adBack">치트로 돌아가기</button><button id="adX">닫기</button></div></div>`;
  const join=k=>{if(S.gens[k])return false;joinGen(k);log(`${GEN[k].name} 합류`);return true};
  p.querySelectorAll('.adgen').forEach(b=>b.onclick=()=>{if(join(b.dataset.k)){toast(`${GEN[b.dataset.k].name} 합류!`);openGenPick()}});
  $('adGenAll').onclick=()=>{let n=0;keys.forEach(k=>{if(join(k))n++});log(`장수 ${n}명 합류`);openGenPick()};
  $('adBack').onclick=openAdmin;$('adX').onclick=()=>hide('admin');$('adLog').textContent=adLog.slice(-8).join('\n')}
