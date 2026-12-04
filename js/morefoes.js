"use strict";
/* 1장 3막부터 적 등장 수 조금 상향: 무리마다 병사 수의 30%(최소 1명)를 더 뽑음. 장수만 나오는 전투·보조 없는 대장 무리는 그대로 */
const MF_RATE=0.3;
function mfApplies(bid){try{for(const ch of CHAPTERS){const all=[].concat(ch.story||[],ch.side||[]);if(all.includes(bid)){const j=ch.jang||1;return j>1||(j===1&&ch.no>=3)}}}catch(e){}return false}
const _spawnGroupMF=spawnGroup;spawnGroup=function(gi){const out=_spawnGroupMF(gi);
  try{if(!W||!W.def||W.def.heroesOnly||!mfApplies(W.bid))return out;const g=W.def.groups[gi];if(!g||!g.units||!g.units.length)return out;
    const base=out.filter(u=>!u.boss).length;if(!base)return out;const extra=Math.max(1,Math.round(base*MF_RATE));
    const lv=W.enemyLv,mul=W.mul,pool=g.units.filter(c=>c!=='cannon'&&c!=='mage'&&!(CLS[c]&&CLS[c].once));if(!pool.length)return out;
    for(let k=0;k<extra;k++){const c=pool[k%pool.length];const i=base+k;const a=i*2.39996+gi,r=34+21*Math.sqrt(i);
      let x=g.at[0]+Math.cos(a)*r,y=g.at[1]+Math.sin(a)*r*.7;if(!walkable(x,y)){const [cx,cy]=nearestWalkCell(Math.floor(x/CELL),Math.floor(y/CELL));x=(cx+.5)*CELL;y=(cy+.5)*CELL}
      const f=troopFinal(c,lv,{},{},{});f.hp=Math.round(f.hp*mul[0]*BAL.ehp*BAL.armyHp);f.atk*=mul[1]*BAL.eatk*BAL.armyAtk;f.def+=1;
      const u=makeUnit({team:1,cls:c,x,y,group:gi,stats:f,fac:g.fac});W.units.push(u);out.push(u)}
  }catch(e){console.error(e)}return out};
