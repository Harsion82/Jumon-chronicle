/* =====================================================================
   병종 특성 (간단한 나무) — 병종 숙련도가 오를 때마다 그 병종 포인트 1
   1줄(0pt)·2줄(3pt): 칸마다 3랭크 · 3줄(6pt): 둘 중 하나만 고르는 끝 특성
   효과는 그 병종 병사 모두에게 적용
   ===================================================================== */
const CTREE={
  sword: [['단련된 팔',{atkPct:3}],['방패술',{defPct:4}],['전열 유지',{hpPct:4}],['빠른 칼',{aspd:3}],['돌파 검수',{atkPct:10,aspd:5}],['철벽 검수',{dmgRed:8,hpPct:8}]],
  archer:[['강궁',{atkPct:3}],['정조준',{acc:2}],['먼 화살',{rangePct:3}],['속사',{aspd:3}],['명궁대',{atkPct:12}],['매의 사수',{rangePct:10,acc:5}]],
  mage:  [['주력',{atkPct:3}],['넓은 폭발',{splashPct:5}],['정신 집중',{acc:2}],['빠른 주문',{aspd:3}],['대주술',{atkPct:12}],['폭풍 주술',{splashPct:20}]],
  cav:   [['돌격',{atkPct:3}],['말갑옷',{hpPct:3}],['기동',{spd:3}],['뒷줄 노리기',{vsRangedAdd:.06}],['철기 돌격',{atkPct:10,spd:6}],['중장기병',{hpPct:10,dmgRed:6}]],
  priest:[['정화수',{healBonus:5}],['무녀의 옷',{hpPct:3}],['긴 기도',{healBonus:4}],['빠른 손길',{aspd:3}],['큰무당',{healBonus:20}],['수호 무녀',{hpPct:10,dmgRed:8}]],
  heavy: [['두꺼운 방패',{defPct:4}],['버티기',{dmgRed:2}],['통나무 팔',{hpPct:4}],['방패 치기',{atkPct:4}],['움직이는 성벽',{dmgRed:10,hpPct:6}],['방패 돌격',{atkPct:12,spd:5}]],
  banner:[['큰 북',{auraAdd:1}],['북채 단련',{atkPct:3}],['먼 북소리',{auraRange:6}],['북잡이 갑옷',{hpPct:4}],['전군 고취',{auraAdd:5}],['울려 퍼지는 북',{auraRange:30}]],
};
const CT_MAX=[3,3,3,3,1,1],CT_ROWREQ=[0,0,3,3,6,6];
function ctOf(c){S.ctree=S.ctree||{};S.ctree[c]=S.ctree[c]||[0,0,0,0,0,0];return S.ctree[c]}
function ctSpent(c){return ctOf(c).reduce((a,b)=>a+b,0)}
function ctPts(c){const p=S.prof[c];return p?(p.lv-1)-ctSpent(c):0}
function ctState(c,i){const r=ctOf(c);if(r[i]>=CT_MAX[i])return{ok:false,why:'최고'};
  if(ctSpent(c)<CT_ROWREQ[i])return{ok:false,why:`이 병종에 ${CT_ROWREQ[i]}포인트 필요`};
  if(i>=4&&r[i===4?5:4]>0)return{ok:false,why:'끝 특성은 하나만 고를 수 있어요'};
  if(ctPts(c)<1)return{ok:false,why:'숙련도를 올려 포인트를 얻으세요'};return{ok:true}}
function ctLearn(c,i){const st=ctState(c,i);if(!st.ok)return st;ctOf(c)[i]++;saveGame();return st}
function ctReset(c){S.ctree[c]=[0,0,0,0,0,0];saveGame()}
const _profModsC=profMods;profMods=function(cls){const M=_profModsC(cls);const T=CTREE[cls];if(T&&S.prof&&S.prof[cls]){const r=ctOf(cls);T.forEach((n,i)=>{if(r[i])addMods(M,n[1],r[i])})}return M};
function ctreeHTML(c){const T=CTREE[c];if(!T)return'';const r=ctOf(c);
  return`<div class="ctree"><span class="ctp">병종 포인트 ${ctPts(c)}</span>${T.map((n,i)=>{const st=ctState(c,i);
    return`<button class="ctn ${r[i]?'has':''} ${st.ok?'can':''} ${i>=4?'cap':''}" data-act="ctl" data-c="${c}" data-i="${i}" title="${esc(st.why||'')}"><b>${i>=4?'★ ':''}${esc(n[0])}</b><span class="rk">${r[i]}/${CT_MAX[i]}</span><small>${esc(modText(n[1]))}${CT_MAX[i]>1?' (랭크당)':''}</small></button>`}).join('')}
    ${ctSpent(c)?`<button class="mini" data-act="ctr" data-c="${c}">되돌리기</button>`:''}</div>`}
Object.assign(MOD_NAME,{defPct:'방어력 %',vsRangedAdd:'원거리·무녀 상대 피해 배율',auraAdd:'사기 오라 %p',auraRange:'오라 범위 %'});
