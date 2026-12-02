/* =====================================================================
   하나로 합친 나무 — 가운데 "기술 줄기" + 계통마다 "패시브 뿌리"
   · 줄기: 일반스킬·필살기·궁극기. 레벨이 되면 저절로 열리고, 포인트로 승급(비용은 기존대로)
   · 뿌리: 고유 패시브 3개를 성격 맞는 계통 맨 위에. 뿌리에 쓴 포인트는 그 계통 포인트로 친다
   ===================================================================== */
const PBR_FIX={elia:[1,2,0]};const PBR={};
function passBr(k){if(PBR[k])return PBR[k];if(PBR_FIX[k])return PBR[k]=PBR_FIX[k];const L=passOf(k);if(!L.length||!TREES[k])return PBR[k]=[0,1,2];
  const keys=TREES[k].map(br=>{const s={};br.nodes.forEach(n=>Object.keys(n.mods||{}).forEach(m=>s[m]=(s[m]||0)+1));return s});
  const P=a=>a.length<=1?[a]:a.flatMap((x,i)=>P([...a.slice(0,i),...a.slice(i+1)]).map(r=>[x,...r]));let best=[0,1,2],bs=-1;
  for(const p of P([0,1,2])){let sc=0;L.forEach((q,i)=>Object.keys(q.mods).forEach(m=>sc+=keys[p[i]][m]||0));if(sc>bs){bs=sc;best=p}}return PBR[k]=best}
function pbIdx(k,b){return passBr(k).indexOf(b)}
function pbSpent(k,b){const g=S.gens[k],i=pbIdx(k,b);if(i<0||!g)return 0;const n=(g.pr&&g.pr[i])||0;let s=0;for(let j=0;j<n;j++)s+=PASS_COST[j];return s}
const _bsT2=branchSpent;branchSpent=function(k,b){return _bsT2(k,b)+pbSpent(k,b)};
treeSpent=function(k){let s=0;TREES[k].forEach((br,b)=>s+=_bsT2(k,b));return s}; // 초기화 환급은 나무 칸만(패시브는 따로 환급)

function trunkList(k){const G=GEN[k];return ACT_OPEN.map((A,o)=>[A,o]).sort((x,y)=>x[0].lv-y[0].lv||x[1]-y[1]).map(x=>x[0]).filter(A=>(A.id!=='s2'||G.skill2)&&(A.id!=='u3'||(typeof GLOBAL_ULT!=='undefined'&&GLOBAL_ULT[k]))&&((A.id!=='n1'&&A.id!=='n2')||(typeof NSK!=='undefined'&&NSK[k])))}
function actDescT(k,A){const G=GEN[k];return A.id[0]==='n'?(()=>{const n=nskDef(k,nskSlotId(k,+A.id[1]-1));return n?`재사용 ${n.cd}초 · ${n.desc}`:''})():A.id==='s1'?`재사용 ${G.skillCd}초${S1_DESC[G.skill]?' · '+S1_DESC[G.skill]:''}`:A.id==='s2'?`재사용 ${G.skill2Cd}초 · ${SKILL2[k].desc}`:(()=>{const u=ultsOf(k)[+A.id[1]];return u?`재사용 ${ULT[u].cd}초 · ${ULT_DESC[u]||''}`:''})()}
const S1_DESC={slash:'앞쪽을 크게 베어 주변 적에게 피해(위력 100)',storm:'적이 가장 많이 모인 곳에 불꽃 회오리 — 범위 피해(위력 75)·적을 밀어냄',
  cleave:'몸을 돌려 주변 적 모두에게 피해(위력 110)',foxfire:'가까운 적 3명에게 여우불 — 범위 피해(위력 70)·공격속도 -30% 3초',
  blueslash:'앞을 베어 피해(위력 95)·이동속도 -35% 2초',petal:'주변 적에게 피해(위력 80) 뒤 자신 공격속도 +30% 4초',
  volley:'부채꼴로 화살 7발 — 맞은 적마다 피해(위력 60)',song:'주변 아군 체력 8% 회복·공격속도 +15% 4초, 가까운 적에게 약한 피해',spin:'창을 휘둘러 주변 적에게 피해(위력 85)'};
const ROMAN=['Ⅰ','Ⅱ','Ⅲ'];
function pIconHTML(k,i,sz){const gi=TICON_ORD.indexOf(k);if(gi<0)return`<span class="pr">${ROMAN[i]}</span>`;return`<i class="ico" style="width:${sz}px;height:${sz}px;image-rendering:auto;border-radius:50%;margin:0;background-image:url(assets/icons_p.jpg?v=3);background-size:${3*sz}px ${12*sz}px;background-position:-${i*sz}px -${gi*sz}px"></i>`}

talentTreeHTML=function(k){const S2=58,IC=44,g=S.gens[k];ensureUlt(k);
  const sel=CT.tsel&&CT.tsel.k===k?CT.tsel:null;const tab=Math.min(2,CT.tbr||0);
  const isSel=(o)=>sel&&Object.keys(o).every(x=>sel[x]===o[x]);
  const branch=(br,b)=>{const sp=branchSpent(k,b);let cells='',arrows='';const OY=S2;
    // 뿌리(고유 패시브)
    const pi=pbIdx(k,b),P=passOf(k)[pi];
    if(P){const r=passRank(k,pi),st=passUpState(k,pi);const cls=r>=PASS_MAX?'full':r?(st.ok?'has can':'has'):'lock';
      const cx=(4*S2-14-IC)/2;
      cells+=`<button class="tn2 pas ${cls} ${isSel({p:pi})?'sel':''}" style="left:${cx}px;top:0" data-act="tsel2" data-t="p" data-i="${pi}" title="${esc(P.name)}">${pIconHTML(k,pi,IC-6)}<span class="pn">${ROMAN[pi]}</span><span class="rb">${r?r+'/'+PASS_MAX:'Lv'+PASS_LV[pi]}</span></button>`;
      const on=r>0;arrows+=`<i class="tlk ${on?'on':''}" style="left:${cx+IC/2-2}px;top:${IC}px;height:${OY-IC-8}px;width:4px"></i><i class="tlk ${on?'on':''}" style="left:${S2+IC/2}px;top:${OY-10}px;width:${S2}px;height:4px"></i>`}
    br.nodes.forEach((n,i)=>{const [r,c]=TPOS[i]||[n.row,0];const rk=rankOf(k,n.id),mx=n.max||5,ls=learnState(k,b,i);
      const st=rk>=mx?'full':rk?'has':ls.ok?'can':(sp>=ROW_REQ[n.row]&&!n.req)||(n.req&&ls.ok)?'open':'lock';
      cells+=`<button class="tn2 ${st} ${n.act?'act':''} ${n.row===5?'cap':''} ${isSel({b,i})?'sel':''}" style="left:${c*S2}px;top:${OY+r*S2}px" data-act="tsel2" data-t="n" data-b="${b}" data-i="${i}" title="${esc(n.name.replace(/^[◆★] /,''))} ${rk}/${mx}">${nodeIcon(k,n,IC-6)}<span class="rb">${rk}/${mx}</span></button>`;
      if(n.req){const pi2=br.nodes.findIndex(x=>x.id===n.req);const [pr,pc]=TPOS[pi2];const pq=br.nodes[pi2];const on=rankOf(k,pq.id)>=(pq.max||5);
        arrows+=`<i class="tarw ${on?'on':''}" style="left:${pc*S2+IC/2-3}px;top:${OY+pr*S2+IC}px;height:${(r-pr)*S2-IC}px"></i>`}});
    return`<div class="tbr2 ${b===tab?'on':''}"><div class="bh"><b>${esc(br.name)}</b> <span>${sp}pt</span></div><div class="tgrid" style="width:${4*S2-14}px;height:${7*S2-14}px">${arrows}${cells}</div></div>`};
  // 줄기(기술)
  const TL=trunkList(k);let tc='';
  TL.forEach((A,j)=>{const r=actRank(k,A.id),st=actUpState(k,A.id);const ui=A.id[0]==='u'?+A.id[1]:-1;const eq=ui>=0&&r&&g.ult===ultsOf(k)[ui];
    const cls=!r?'lock':r>=A.max?'full':st.ok?'has can':'has';
    tc+=`<span class="tlv ${r?'':'off'}" style="top:${j*S2+6}px">Lv${A.lv}<br><b>${A.key}</b></span><button class="tn2 tk ${cls} ${eq?'eq':''} ${A.id[0]==='u'?'act':''} ${isSel({a:A.id})?'sel':''}" style="left:40px;top:${j*S2}px" data-act="tsel2" data-t="a" data-id="${A.id}" title="${esc(actName(k,A.id))}">${actIcon(k,A.id,IC-6)}<span class="rb">${r?r+'/'+A.max:'🔒'}</span>${eq?'<span class="eqm">R</span>':''}</button>`});
  const trunk=`<div class="tbr2 trunk"><div class="bh"><b>기술 줄기</b> <span>레벨로 열림</span></div><div class="tgrid" style="width:${40+IC+8}px;height:${TL.length*S2-14}px"><i class="tline" style="left:${40+IC/2-2}px;top:${IC/2}px;height:${(TL.length-1)*S2}px"></i>${tc}</div></div>`;
  const B=TREES[k].map(branch);
  // 설명 칸
  let info='<div class="tinfo dim small">칸을 누르면 설명이 나오고, 아래 버튼을 눌러야 포인트가 들어가요. 초록 테두리 = 지금 올릴 수 있음 · 가운데 줄기 = 기술(레벨이 되면 열림) · 계통 맨 위 Ⅰ·Ⅱ·Ⅲ = 고유 패시브(뿌리에 쓴 포인트도 그 계통 포인트로 쳐요)</div>';
  if(sel&&sel.a){const A=ACT_BY[sel.a];const r=actRank(k,A.id),st=actUpState(k,A.id);const ui=A.id[0]==='u'?+A.id[1]:-1;const u2=ui>=0?ultsOf(k)[ui]:null;
    info=`<div class="tinfo">${actIcon(k,A.id,40)}<span><b>${esc(actName(k,A.id))}</b> <span class="rk">${r?`랭크 ${r}/${A.max}`:'🔒 잠김'}</span> <span class="dim small">${A.name} · Lv${A.lv} · [${A.key}]</span>
      <small>${esc(actDescT(k,A))}${A.per&&r&&r<A.max?` · 승급마다 ${A.per}`:''}</small>${!r?`<em>Lv${A.lv}이 되면 저절로 열려요</em>`:!st.ok&&!st.done&&A.max>1?`<em>${esc(st.why||'')}</em>`:''}</span>
      <span class="tbtns">${A.id[0]==='n'&&nskChoices(k).length>2?`<button class="mini" data-act="nswap" data-i="${+A.id[1]-1}">바꾸기 ▸</button>`:''}
      ${u2&&r?(g.ult===u2?'<button class="mini" disabled>R 장착됨</button>':`<button class="mini go" data-act="ult" data-u="${u2}">R에 장착</button>`):''}
      ${A.max>1&&r&&r<A.max?`<button class="mini ${st.ok?'go':''}" data-act="actup" data-id="${A.id}" ${st.ok?'':'disabled'}>승급 (${st.cost||A.cost[r-1]}pt)</button>`:''}</span></div>`}
  else if(sel&&sel.p!==undefined){const i=sel.p,P=passOf(k)[i];if(P){const r=passRank(k,i),st=passUpState(k,i);
    info=`<div class="tinfo">${pIconHTML(k,i,40)}<span><b>${esc(P.name)}</b> <span class="rk">${r?`랭크 ${r}/${PASS_MAX}`:'🔒 잠김'}</span> <span class="dim small">고유 패시브 ${i+1} · Lv${PASS_LV[i]} · ${esc(TREES[k][passBr(k)[i]].name)} 뿌리</span>
      <small>${esc(P.d)} · 랭크당 ${esc(modText(P.mods))}${r?` (지금 ×${r})`:''}</small>${!r?`<em>Lv${PASS_LV[i]}이 되면 저절로 열려요</em>`:''}</span>
      ${r&&r<PASS_MAX?`<button class="mini ${st.ok?'go':''}" data-act="passup" data-i="${i}" ${st.ok?'':'disabled'}>승급 (${st.cost||PASS_COST[r-1]}pt)</button>`:''}</div>`}}
  else if(sel&&sel.b!==undefined){const n=nodeAt(k,sel.b,sel.i);if(n){const rk=rankOf(k,n.id),mx=n.max||5,ls=learnState(k,sel.b,sel.i),q=n.req?nodeById(k,n.req):null;
    info=`<div class="tinfo">${nodeIcon(k,n,40)}<span><b>${esc(n.name)}</b> <span class="rk">랭크 ${rk}/${mx}</span> <span class="dim small">${TREES[k][sel.b].name} · ${n.row+1}째 줄${ROW_REQ[n.row]?` (계통 ${ROW_REQ[n.row]}pt 필요)`:''}${q?` · 선행: ${esc(q.name.replace(/^[◆★] /,''))}`:''}</span>
      <small>${n.act?esc(talActDesc(TALENT_ACT[n.act]))+` · 재사용 ${TALENT_ACT[n.act].cd}초 · 배우면 일반스킬 칸(E·F)에 넣을 수 있어요`:esc(n.desc)}</small>${!ls.ok&&rk<mx?`<em>${esc(ls.why)}</em>`:''}</span>
      ${rk<mx?`<button class="mini ${ls.ok?'go':''}" data-act="learn" data-b="${sel.b}" data-t="${sel.i}" ${ls.ok?'':'disabled'}>배우기 (1pt)</button>`:''}</div>`}}
  const tabs=`<div class="tabs2">${TREES[k].map((br,b)=>`<button class="mini ${b===tab?'on':''}" data-act="tbr" data-v="${b}">${esc(br.name)} <small>${branchSpent(k,b)}pt</small></button>`).join('')}</div>`;
  return`${tabs}<div class="ttree2 t3">${B[0]}${trunk}${B[1]}${B[2]}</div>${info}`};

const _actT2=act;
act=function(a,d){
  if(a==='tsel2'){const k=CT.gen;CT.tsel=d.t==='p'?{k,p:+d.i}:d.t==='n'?{k,b:+d.b,i:+d.i}:{k,a:d.id};sfx('click');renderCastle();return} // 누르면 설명만, 투자는 설명 칸 버튼으로
  if(a==='tbr'){CT.tbr=+d.v;sfx('click');renderCastle();return}
  return _actT2(a,d)};
