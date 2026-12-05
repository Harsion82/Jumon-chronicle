/* 상단 길(m_caravan) 손질
   - b7 때 이 맵 길 칸을 새로 짜면서, a2_5(왕지 호위)·a6_4(광대패 호위)의 길·적 위치가 절벽 속 막힌 칸에 남아 있었음
     → 호위 길이 절벽으로 이어져 왕지가 멈추고, 늦게 나오는 적이 오른쪽 절벽 위(바위 틈)로 끼어듦
   - a2_5는 '적을 모두 물리치면 승리'로 바꿈(왕지가 쓰러지면 패배는 그대로) */
(function(){
  const PATH=[[290,900],[300,640],[700,560],[1000,470],[1100,300],[1100,90]];   // 왼쪽 아래 → 위쪽 숲길
  const MV={'1613,109':[1080,60],'273,246':[60,420]};                         // 절벽 속 → 위쪽 길 / 왼쪽 길
  if(typeof START!=='undefined')START.caravanCamp=[[300,900],[260,860],[300,820],[260,780],[300,740]];
  ['a2_5','a6_4'].forEach(id=>{const b=BATTLES[id];if(!b)return;
    if(b.escort)b.escort.path=PATH.map(p=>p.slice());
    (b.groups||[]).forEach(g=>{const k=g.at.join(',');if(MV[k])g.at=MV[k].slice()})});
  const a=BATTLES.a2_5;
  if(a){a.win='allDead';a.objective='적을 모두 물리치세요 (왕지가 쓰러지면 패배)';
    a.pre=a.pre.map(l=>l[0]==='sys'&&/^호위 전투/.test(l[1])?['sys','호위 전투 — 왕지는 길을 따라 걷고, 적이 가까우면 멈춰 숨어요. 적을 모두 물리치면 이겨요. 왕지가 쓰러지면 패배예요.']:l)}
  const b=BATTLES.a6_4;if(b)b.objective='꼭두와 광대패 수레를 위쪽 숲길 끝까지 지켜 주세요';
  // 오른쪽 절벽 밑 회색 바위 줄기를 막음 (유닛이 바위 위로 올라가지 않게)
  const G=GRIDS.m_caravan;
  if(G){const set=(c0,c1,r0,r1)=>{for(let r=r0;r<=r1;r++){const a=G[r].split('');for(let c=c0;c<=c1;c++)a[c]='1';G[r]=a.join('')}};
    set(57,64,8,13);set(63,64,14,25);set(61,64,26,38)}
  // 적을 모두 물리치는 호위 전투: 길 끝에 닿아도 끝나지 않고 그 자리에서 기다림
  const _ce=checkEnd;checkEnd=function(){
    if(W&&!W.over&&W.st&&W.st.win==='allDead'&&W.escort&&W.escort.i>=W.escort.path.length)W.escort.i=W.escort.path.length-1;
    return _ce.apply(this,arguments)};
})();
