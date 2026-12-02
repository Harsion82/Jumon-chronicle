/* ---------- 오프닝 「해의 아이」 ----------
   첫 실행 때 타이틀 앞에서 자동 재생 · 타이틀의 '오프닝 보기'로 다시 보기
   그림은 천천히 확대·이동, 영상은 소리 없이 재생, 장면 전환은 겹쳐 사라지기 */
const OP_KEY='jw_op_seen';
const OP_SCENES=[
  {img:'op_1',d:9,sfx:'op_heaven',kb:'in',t:['아주 먼 옛날, 하늘의 아들 환웅이 바람과 비와 구름을 거느리고\n태백산 신단수 아래로 내려왔다.']},
  {img:'op_2',d:9,kb:'right',t:['사람이 되기를 빌던 곰과 범이 있었다.','범은 참지 못하고 산으로 돌아갔고,\n곰은 끝내 견뎌 사람이 되었다.']},
  {img:'op_3',d:8,kb:'left',t:['곰에게서 난 아들 단군왕검은\n아사달에 첫 나라, 조선을 세웠다.']},
  {vid:'opv_4',poster:'op_4',d:10,t:['그러나 땅 깊은 곳에는 빛을 미워하는 것이 잠들어 있었다.','검은 돌의 거인이 눈을 뜨자,\n숲은 시들고 짐승들은 미쳐 날뛰었다.']},
  {vid:'opv_5',poster:'op_5',d:15,t:['해 속에 사는 세 발 까마귀, 삼족오가 날아올랐다.','다섯 부족이 빛을 모으자,\n삼족오는 거인을 백두의 못 아래 가두었다.','그리고 약속했다.\n거인이 다시 깨어나는 날, 해의 아이를 땅에 보내겠노라고.']},
  {img:'op_6',d:10,kb:'in',t:['천 년이 흐른 어느 날, 다섯 용이 끄는 수레를 타고\n하늘의 아들 해모수가 내려왔다.','압록강 가에서 그는 강의 신 하백의 딸, 유화를 만났다.']},
  {img:'op_7',d:10,sfx:'op_egg',sfxAt:4,kb:'in',t:['해모수는 하늘로 돌아가고, 하백은 딸을 내쫓았다.','홀로 남은 유화를 햇빛이 따라다녔고,\n그 빛 속에서 알 하나가 태어났다.']},
  {img:'op_8',d:11,kb:'out',t:['비 내리던 밤, 곰 신의 산 아래 강가.\n유화는 작은 부족의 족장에게 아이를 맡겼다.','"이 아이를 곰의 아들로 키워 주세요."\n그리고 강물 속으로 사라졌다.']},
  {img:'op_9',d:10,kb:'right',t:['세월이 흘러, 서쪽에서는 한나라가 군대를 모으고,\n어디선가 검은 돌이 다시 나타나기 시작했다.','백두의 못 아래에서 무언가가 꿈틀거렸다.']},
  {img:'op_10',d:11,kb:'left',t:['대동강 가, 곰을 섬기는 작은 부족 하랑.\n오늘은 족장의 아들 고주원이 어른이 되는 날이다.','아이는 자기가 누구인지 몰랐다.\n그러나 해는 알고 있었다.']},
  {img:'op_11',d:10,kb:'out',end:true,t:['훗날 사람들은 그를 주몽이라 불렀다.','이것은 그가 그 이름을 얻기 전의 이야기다.']}];
const OP={on:false,i:-1,timer:null,tt:[],layer:0,done:null,first:false};
function opEl(){let e=$('opening');if(e)return e;e=document.createElement('div');e.id='opening';e.className='hidden';
  e.innerHTML=`<div class="opl"></div><div class="opl"></div><div class="opdisc"></div><div class="opcap"><p></p></div>
    <button class="opskip">건너뛰기 ▶▶</button><div class="oplogo"><img src="assets/daol_mark.png" alt="DAOL ACADEMY"></div>`;
  document.body.appendChild(e);
  e.querySelector('.opskip').addEventListener('pointerdown',ev=>{ev.stopPropagation();opEnd()});
  e.addEventListener('pointerdown',()=>{OP.tapped=true;opWake();if(OP.i<0&&OP.gate)opGo()});
  return e}
function opWake(){try{if(typeof audioInit==='function')audioInit();if(AU.ctx&&AU.ctx.state==='suspended')AU.ctx.resume()}catch(e){}
  if(!BG.el||BG.el.paused){BG.cur=null;music(BGM_FILES.opening?'opening':'title')}}
function opSfx(name){if(typeof AU!=='undefined'&&!AU.on)return;try{const a=new Audio(`audio/sfx/${name}.mp3`);a.volume=Math.min(1,(VOL.sfx||.8)*.9);const p=a.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function opClear(){clearTimeout(OP.timer);OP.tt.forEach(clearTimeout);OP.tt=[]}
function playOpening(done,first){
  const e=opEl();opClear();OP.on=true;OP.i=-1;OP.done=done||null;OP.first=!!first;OP.gate=false;OP.tapped=!first;
  e.querySelectorAll('.opl').forEach(l=>{l.innerHTML='';l.className='opl'});e.querySelector('.opcap').classList.remove('on');
  const dsc=e.querySelector('.opdisc');
  dsc.innerHTML=`<p>이 이야기는 『삼국유사』의 단군 신화와 주몽 신화를 바탕으로 한 작가의 상상입니다.<br>등장하는 인물·사건·지명은 실제 역사와 다를 수 있습니다.</p>
    <img class="opmark" src="assets/daol_mark.png" alt="DAOL ACADEMY"><em class="optap">화면을 누르면 시작합니다</em>`;
  dsc.classList.add('on');e.classList.remove('hidden');e.querySelector('.opskip').classList.toggle('hidden',OP.first);
  const t0=performance.now();
  // 첫 실행: 면책 문구 4초 + 화면 한 번 누르기(소리 켜기) → 시작. 다시 보기: 4초 뒤 자동 시작
  OP.tt.push(setTimeout(()=>{if(!OP.on)return;if(!OP.first||OP.tapped){opGo();return}OP.gate=true;dsc.querySelector('.optap').classList.add('show');
    e.querySelector('.opskip').classList.remove('hidden')},4000));
  if(!OP.first)opWake()}
function opGo(){if(!OP.on||OP.i>=0)return;OP.gate=false;const e=opEl();e.querySelector('.opdisc').classList.remove('on');OP.tt.push(setTimeout(()=>opNext(),900))}
function opNext(){
  if(!OP.on)return;OP.i++;const S_=OP_SCENES[OP.i];if(!S_){opEnd();return}
  const e=opEl();const ls=e.querySelectorAll('.opl');const L=ls[OP.layer],P=ls[1-OP.layer];OP.layer=1-OP.layer;
  let dur=S_.d||10;
  if(S_.vid){L.innerHTML=`<video muted playsinline preload="auto" poster="assets/op/${S_.poster}.jpg?v=2" src="assets/op/${S_.vid}.mp4?v=2"></video>`;
    const v=L.querySelector('video');v.muted=true;const p=v.play();if(p&&p.catch)p.catch(()=>{});dur=S_.d||10;
    v.addEventListener('loadedmetadata',()=>{},{once:true})}
  else{L.innerHTML=`<img src="assets/op/${S_.img}.jpg?v=2" alt="">`;L.querySelector('img').className='kb-'+(S_.kb||'in');L.querySelector('img').style.animationDuration=(dur+1.5)+'s'}
  L.className='opl on';P.className='opl';setTimeout(()=>{if(!P.classList.contains('on'))P.innerHTML=''},1300);
  if(S_.sfx)OP.tt.push(setTimeout(()=>opSfx(S_.sfx),(S_.sfxAt||0)*1000+200));
  // 자막: 문장 묶음을 장면 길이에 나눠 차례로
  const cap=e.querySelector('.opcap'),cp=cap.querySelector('p');cap.classList.remove('on');
  const n=S_.t.length,slot=(dur-.8)/n;
  S_.t.forEach((tx,k)=>{OP.tt.push(setTimeout(()=>{if(!OP.on)return;cap.classList.remove('on');
    OP.tt.push(setTimeout(()=>{cp.innerHTML=tx.replace(/\n/g,'<br>');cap.classList.add('on')},k?380:0))},(.7+k*slot)*1000))});
  OP.tt.push(setTimeout(()=>cap.classList.remove('on'),(dur-.5)*1000));
  OP.timer=setTimeout(()=>{if(S_.end){opEnd(true);return}opNext()},dur*1000)}
function opEnd(natural){
  if(!OP.on)return;OP.on=false;opClear();try{localStorage.setItem(OP_KEY,'1')}catch(e){}
  const e=opEl();e.classList.add('fadeout');
  setTimeout(()=>{e.classList.add('hidden');e.classList.remove('fadeout');e.querySelectorAll('.opl').forEach(l=>{l.innerHTML='';l.className='opl'});
    if(scene==='title'){music('title')}const d=OP.done;OP.done=null;d&&d()},natural?1600:700)}
function opSeen(){try{return localStorage.getItem(OP_KEY)==='1'}catch(e){return true}}
/* 타이틀에 '오프닝 보기' 버튼 */
(function(){const b=document.createElement('button');b.id='opBtn';b.textContent='오프닝 보기';
  const box=document.querySelector('#title .btns');if(box)box.appendChild(b);
  b.onclick=()=>{try{audioInit()}catch(e){}sfx('click');playOpening(null,false)}})();
/* 첫 실행이면 그림을 다 불러온 뒤 자동 재생 */
const _frameOpWait=setInterval(()=>{if(typeof scene==='undefined'||scene!=='title')return;clearInterval(_frameOpWait);
  if(!opSeen()&&!window.__NO_OP&&!navigator.webdriver)playOpening(null,true)},300);
