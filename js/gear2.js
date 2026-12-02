"use strict";
/* =====================================================================
   유니크·전설 추가 (무기 26 · 방어구 12 · 장신구 7)
   - 그림: icons_u2.png (6칸×8줄, 칸 128px). 오기 전에는 같은 종류의 기존 아이콘을 빌려 씀
   - 떨어뜨리기: 유니크·전설이 나오면 70%는 지금 부대가 쓸 수 있는 종류에서 고름
   ===================================================================== */
const UNIQUE2=[
 /* 언월도 (주원) */
 ['w_gsword6','흑곰 발톱도',{critDmg:18,lifesteal:3,counter:6,hpPct:5},'곰 발톱처럼 휘어진 칼날의 언월도.'],
 ['w_gsword7','하랑 족장도',{atkPct:8,squadAtk:6,crit:5,execute:8},'하랑 족장들이 대대로 물려 쓴 언월도.'],
 ['w_gsword8','삼족오 해날 언월도',{atkPct:12,critDmg:25,procFire:12,ultCdr:8,allRank:1},'해의 불로 담금질한 왕의 언월도.',5],
 /* 활 (하윤 · 주원 활 모드) */
 ['w_bow6','박달 단궁',{crit:6,aspd:8,acc:8,armorPen:6},'박달나무로 만든 고조선의 활.'],
 ['w_bow7','맥궁',{rangePct:10,critDmg:15,execute:8,spd:4},'맥족 사냥꾼들의 짧고 센 활.'],
 ['w_bow8','주몽의 신궁',{crit:10,critDmg:25,rangePct:12,procFire:10,s1Rank:1},'해의 아들이 쏘았다는 활. 화살마다 해가 깃든다.',5],
 /* 장검 (세라 · 리아 · 설화) */
 ['w_sword6','세형동검',{crit:6,armorPen:8,aspd:6,acc:6},'가늘고 날랜 청동 검.'],
 ['w_sword7','꽃잎 검',{aspd:10,eva:5,crit:5,procFrost:6},'휘두르면 꽃잎처럼 흩날리는 검.'],
 ['w_sword8','은빛 맹세',{lifesteal:3,dmgRed:4,counter:6,acc:6},'지키겠다는 맹세를 새긴 검.'],
 ['w_sword9','비파형 왕검',{atkPct:10,crit:8,skillDmg:15,procLight:10,s1Rank:1},'비파 모양 날을 지닌 고조선 임금의 검.',5],
 ['w_sword10','백련 설검',{aspd:15,crit:10,critDmg:20,procFrost:12,n1Rank:1},'눈처럼 흰 연꽃이 새겨진 검.',5],
 /* 부채 (연화 · 월하) */
 ['w_fan6','학깃 부채',{skillDmg:12,cdr:6,eva:4,procFrost:6},'두루미 깃으로 엮은 부채.'],
 ['w_fan7','여우불 부채',{skillDmg:12,burn:6,splashPct:10,procFire:6},'부칠 때마다 푸른 여우불이 이는 부채.'],
 ['w_fan8','구미 월선',{skillDmg:22,cdr:10,ultCdr:10,procFire:10,allRank:1},'아홉 꼬리 여우의 달빛을 담은 부채.',5],
 /* 창 (카샤) */
 ['w_spear6','삼지 장창',{crit:6,splashPct:8,counter:5,rangePct:5},'세 갈래 날이 달린 긴 창.'],
 ['w_spear7','청동 꺾창',{armorPen:12,execute:8,acc:6,crit:4},'갈고리 날로 갑옷을 걸어 찢는 꺾창.'],
 ['w_spear8','해모수 천창',{crit:8,critDmg:25,rangePct:10,procLight:12,s1Rank:1},'하늘에서 내려온 해모수가 들었다는 창.',5],
 /* 장병기 (단화) */
 ['w_polearm6','붉은 매듭 극',{critDmg:18,aspd:6,lifesteal:2,procFire:6},'붉은 매듭을 단 극.'],
 ['w_polearm7','철기 대극',{atkPct:8,armorPen:10,dmgRed:3,counter:5},'철기병을 말에서 떨구던 큰 극.'],
 ['w_polearm8','홍룡 파진극',{atkPct:12,critDmg:30,splashPct:12,procFire:12,allRank:1},'붉은 용이 진을 깨뜨린다는 극.',5],
 /* 쌍단검 (진) */
 ['w_dagger6','초원 비수',{aspd:12,spd:6,crit:5,acc:6},'말 위에서 던지고 찌르던 초원의 비수.'],
 ['w_dagger7','그림자 쌍인',{crit:8,eva:6,execute:8,procFrost:6},'빛을 먹는 검은 쌍검.'],
 ['w_dagger8','흑풍 쌍비수',{aspd:18,crit:12,critDmg:20,lifesteal:3,n1Rank:1},'검은 바람처럼 지나가는 쌍비수.',5],
 /* 피리 (율) */
 ['w_flute6','갈대 피리',{healBonus:12,regen:.3,cdr:5,procShield:8},'강가 갈대로 만든 맑은 피리.'],
 ['w_flute7','뼈 피리',{allAtk:4,squadAtk:5,ultCdr:6,acc:5},'전장의 북소리처럼 울리는 피리.'],
 ['w_flute8','신단수 옥적',{allAtk:6,healBonus:22,squadHp:8,procShield:12,allRank:1},'신단수 가지로 깎은 옥피리.',5],
 /* 판금 */
 ['a_plate6','곰발 미늘갑',{dmgRed:5,counter:6,hpPct:6,lifesteal:2},'곰 가죽 위에 쇠미늘을 꿰맨 갑옷.'],
 ['a_plate7','청동 거울 흉갑',{defPct:8,dmgRed:4,regen:.3,procShield:8},'거울처럼 닦은 청동판을 단 흉갑.'],
 ['a_plate8','단군 천신갑',{dmgRed:10,hpPct:12,lowHpRed:10,squadHp:8,allRank:1},'하늘에 제사 지내던 임금의 갑옷.',5],
 /* 경갑 */
 ['a_light6','비늘 찰갑',{aspd:6,eva:5,dmgRed:3,crit:3},'물고기 비늘처럼 겹친 찰갑.'],
 ['a_light7','기마 찰갑',{spd:8,squadSpd:6,aspd:5,counter:4},'말 위에서 싸우는 이들의 가벼운 찰갑.'],
 ['a_light8','풍백 운갑',{aspd:12,spd:10,eva:8,procLight:10,s1Rank:1},'바람을 다스리는 풍백의 갑옷.',5],
 /* 의복 */
 ['a_cloth6','무녀 방울옷',{healBonus:12,cdr:6,regen:.3,procShield:6},'방울 소리로 신을 부르는 무녀의 옷.'],
 ['a_cloth7','여우 비단 도포',{skillDmg:12,eva:5,burn:4,cdr:4},'여우 털 무늬를 짜 넣은 비단 도포.'],
 ['a_cloth8','우사 비구름 도포',{skillDmg:22,cdr:10,healBonus:15,procFrost:10,ultCdr:8},'비를 부르는 우사의 도포.',5],
 /* 가죽 */
 ['a_leather6','사슴가죽 사냥옷',{spd:8,acc:8,crit:4,rangePct:4},'사냥꾼이 직접 무두질한 사슴 가죽옷.'],
 ['a_leather7','밤그림자 가죽옷',{eva:8,crit:5,execute:6,threatDn:20},'밤에 숨어 다니는 이들의 검은 가죽옷.'],
 ['a_leather8','운사 구름 가죽갑',{spd:12,eva:10,crit:8,aspd:8,n1Rank:1},'구름을 부리는 운사의 가죽갑.',5],
 /* 장신구 */
 ['r_jade','옥 가락지',{cdr:5,skillDmg:8,acc:5,procFrost:5},'푸른 옥을 깎은 가락지.','ring'],
 ['r_sunring','해무늬 금가락지',{crit:8,critDmg:20,atkPct:6,procFire:8,s1Rank:1},'해 무늬를 새긴 왕가의 금가락지.','ring',5],
 ['r_bronzeb','청동 팔찌',{defPct:6,dmgRed:3,counter:5,hpPct:4},'두툼한 청동 팔찌.','bracelet'],
 ['r_beadb','곡옥 팔찌',{regen:.4,healBonus:10,lifesteal:2,spd:3},'곱은옥을 꿴 팔찌.','bracelet'],
 ['r_tigerb','백호 발톱 팔찌',{aspd:10,crit:6,execute:10,lifesteal:3,n1Rank:1},'흰 범의 발톱을 꿴 팔찌.','bracelet',5],
 ['r_moonnor','월궁 노리개',{eva:10,spd:6,ultCdr:10,procShield:12,n1Rank:1},'달의 궁전에서 내려왔다는 노리개.','norigae',5],
 ['r_mirror','청동 신경',{dmgRed:4,acc:6,squadDef:6,procLight:6},'하늘을 비추던 제사장의 청동 거울.','amulet'],
];
/* 아이콘: 기존 같은 종류 칸 (icons_u2가 없을 때) */
const U2_FALL={};
UNIQUE2.forEach(([id,name,mods,desc,a,b],i)=>{
  const acc=typeof a==='string'?a:null,gr=acc?(b||4):(a||4);
  let slot,type;if(acc){slot='acc';type=acc}else{slot=id[0]==='w'?'weapon':'armor';type=id.slice(2).replace(/\d+$/,'')}
  const B=itemBase(slot,type,10);
  const fb=acc?(ACC_KINDS[acc]&&ACC_KINDS[acc].icon):(ITEMS[`${id[0]}_${type}${gr}`]&&ITEMS[`${id[0]}_${type}${gr}`].icon);
  U2_FALL[id]=fb;
  UNIQUE[id]=acc?[name,mods,desc,acc,gr]:[name,mods,desc];
  ITEMS[id]={name,slot,type,grade:gr,price:0,mods:{...B.mods,...mods},fixed:mods,desc,special:true,ilvl:10,icon:['icons_u2',i%6,Math.floor(i/6)]};
});
let U2_OK=false;(function(){const im=new Image();im.onload=()=>{U2_OK=true};im.src='assets/icons_u2.png?v=1';ASSET_LIST.icons_u2='assets/icons_u2.png?v=1'})();
U2_OK=true;
const _iconHTMLU2=iconHTML;iconHTML=function(id,sz=32){let ic=typeof id==='string'?iconOf(id):id;
  if(ic&&ic[0]==='icons_u2'){if(U2_OK)return`<i class="ico" style="width:${sz}px;height:${sz}px;background-image:url(assets/icons_u2.png?v=1);background-position:-${ic[1]*sz}px -${ic[2]*sz}px;background-size:${6*sz}px auto"></i>`;
    const it=typeof id==='string'?ITEMS[id]:null;const key=it&&(it.uniq||id);const fb=U2_FALL[key];
    if(fb)return _iconHTMLU2(fb,sz);
    for(const k in U2_FALL){const T=ITEMS[k].icon;if(T&&T[1]===ic[1]&&T[2]===ic[2])return _iconHTMLU2(U2_FALL[k],sz)}}
  return _iconHTMLU2(id,sz)};

/* ---------- 떨어뜨리기: 부대가 쓸 수 있는 종류를 더 자주 ---------- */
function partyGearTypes(){const w=new Set(),a=new Set();for(const k of PARTY){const G=GEN[k];if(!G)continue;w.add(G.wtype);a.add(G.atype);if(k==='leon'&&GEN.leon_bow)w.add('bow')}return{w,a}}
const _rollDropU2=rollDrop;rollDrop=function(ilvl,boss){const r=_rollDropU2(ilvl,boss);try{const it=ITEMS[r];if(!it||!it.uniq||Math.random()>=.7)return r;
    const T=partyGearTypes();const ok=id=>{const x=ITEMS[id];return x.slot==='acc'||(x.slot==='weapon'?T.w.has(x.type):T.a.has(x.type))};
    if(ok(it.uniq))return r;const pool=Object.keys(UNIQUE).filter(id=>ITEMS[id].grade===it.grade&&ok(id));if(!pool.length)return r;
    const nid=rnd(pool);const def=makeSpecial(nid,it.ilvl);ITEMS[r]=def;if(S.dyn)S.dyn[r]=def}catch(e){console.error(e)}return r};
