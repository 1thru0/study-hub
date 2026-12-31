const elements = [
  [1,'H','수소',1,1,'nonmetal'],[2,'He','헬륨',1,18,'nonmetal'],
  [3,'Li','리튬',2,1,'metal'],[4,'Be','베릴륨',2,2,'metal'],[5,'B','붕소',2,13,'metalloid'],[6,'C','탄소',2,14,'nonmetal'],[7,'N','질소',2,15,'nonmetal'],[8,'O','산소',2,16,'nonmetal'],[9,'F','플루오린',2,17,'nonmetal'],[10,'Ne','네온',2,18,'nonmetal'],
  [11,'Na','나트륨',3,1,'metal'],[12,'Mg','마그네슘',3,2,'metal'],[13,'Al','알루미늄',3,13,'metal'],[14,'Si','규소',3,14,'metalloid'],[15,'P','인',3,15,'nonmetal'],[16,'S','황',3,16,'nonmetal'],[17,'Cl','염소',3,17,'nonmetal'],[18,'Ar','아르곤',3,18,'nonmetal'],
  [19,'K','칼륨',4,1,'metal'],[20,'Ca','칼슘',4,2,'metal']
].map(([n,s,name,period,group,type])=>({n,s,name,period,group,type}));

const storageKey='studyhub-elements-v1';
const $=id=>document.getElementById(id);
const grid=$('periodicGrid');
let state=loadState(), session=[], current=null, selectedType=null, answered=false;

function loadState(){try{return JSON.parse(localStorage.getItem(storageKey))||{cards:{},reviewed:0}}catch{return {cards:{},reviewed:0}}}
function saveState(){try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{} renderStats()}
function renderStats(){const now=Date.now();$('dueCount').textContent=elements.filter(e=>!state.cards[e.n]||state.cards[e.n].due<=now).length;$('reviewedCount').textContent=state.reviewed||0}
function makeTile(e){const tile=document.createElement('button');tile.className=`element ${e.type}`;tile.style.gridColumn=e.group;tile.style.gridRow=e.period;tile.type='button';tile.setAttribute('aria-label',`${e.name} (${e.s}), 원자 번호 ${e.n}, ${e.period}주기 ${e.group}족`);tile.innerHTML=`<span class="el-no">${e.n}</span><span class="el-symbol">${e.s}</span><span class="el-name">${e.name}</span>`;tile.addEventListener('click',()=>showToast(`${e.name} (${e.s}) · ${e.period}주기 · ${e.group}족`));return tile}
elements.forEach(e=>grid.appendChild(makeTile(e)));
renderStats();

function shuffle(items){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function makeQueue(){return shuffle(elements.filter(e=>!state.cards[e.n]||state.cards[e.n].due<=Date.now())).map(element=>({element,type:['position','period','group','type'][Math.floor(Math.random()*4)]}))}
function startReview(){session=makeQueue();if(!session.length)session=shuffle(elements).map(element=>({element,type:['position','period','group','type'][Math.floor(Math.random()*4)]}));$('reviewModal').classList.remove('hidden');nextQuestion()}
function nextQuestion(){if(!session.length){session=makeQueue();if(!session.length)session=shuffle(elements).map(element=>({element,type:['position','period','group','type'][Math.floor(Math.random()*4)]}))}current=session.shift();selectedType=null;answered=false;const e=current.element;const labels={position:'위치 찾기',period:'주기 알아보기',group:'족 알아보기',type:'원소 분류'};const name=`${e.name} (${e.s})`;
  $('questionKind').textContent=labels[current.type];$('promptTitle').textContent=current.type==='position'?`${name}은(는) 어디에 있을까요?`:current.type==='period'?`${name}은(는) 몇 주기일까요?`:current.type==='group'?`${name}은(는) 몇 족일까요?`:`${name}은(는) 어떤 종류일까요?`;
  $('promptSub').textContent=current.type==='position'?'주기율표에서 원소의 위치를 선택하세요.':current.type==='period'?'1부터 4까지 주기를 입력하세요.':current.type==='group'?'1부터 18까지 족을 입력하세요.':'금속, 준금속, 비금속 중에서 선택하세요.';
  $('feedback').className='feedback hidden';$('checkButton').textContent='정답 확인 →';$('checkButton').classList.remove('next-button');$('progressText').textContent=`${(state.reviewed%20)+1} / 20`;$('progressFill').style.width=`${((state.reviewed%20)+1)*5}%`;$('questionCounter').textContent=`원소 ${e.n} / 20`;
  const area=$('answerArea');area.innerHTML='';
  if(current.type==='position'){const answerGrid=document.createElement('div');answerGrid.className='answer-grid';for(let period=1;period<=4;period++)for(let group=1;group<=18;group++){const item=elements.find(x=>x.period===period&&x.group===group);const button=document.createElement('button');button.type='button';button.className='position-blank';button.style.gridColumn=group;button.style.gridRow=period;button.dataset.answer=item?.n||0;button.setAttribute('aria-label',`${period}주기 ${group}족`);button.addEventListener('click',()=>{if(answered)return;answerGrid.querySelectorAll('.selected').forEach(x=>x.classList.remove('selected'));button.classList.add('selected')});answerGrid.appendChild(button)}area.appendChild(answerGrid)}
  else if(current.type==='period'||current.type==='group'){const row=document.createElement('label');row.className='number-entry';const input=document.createElement('input');input.id='numericAnswer';input.type='number';input.min='1';input.max=current.type==='period'?'4':'18';input.step='1';input.inputMode='numeric';input.setAttribute('aria-label',current.type==='period'?'주기 번호':'족 번호');const label=document.createElement('span');label.className='input-label';label.textContent=current.type==='period'?'주기 번호':'족 번호';row.append(input,label);area.appendChild(row);input.addEventListener('keydown',ev=>{if(ev.key==='Enter')checkAnswer()});setTimeout(()=>input.focus(),30)}
  else{const row=document.createElement('div');row.className='type-options';[['metal','금속'],['metalloid','준금속'],['nonmetal','비금속']].forEach(([value,label])=>{const button=document.createElement('button');button.type='button';button.className='type-option';button.textContent=label;button.addEventListener('click',()=>{if(answered)return;selectedType=value;row.querySelectorAll('button').forEach(x=>x.classList.remove('selected'));button.classList.add('selected')});row.appendChild(button)});area.appendChild(row)}
}
function checkAnswer(){if(answered){nextQuestion();return}const e=current.element;let correct=false;
  if(current.type==='position'){const tile=document.querySelector('.answer-grid .selected');if(!tile)return showFeedback('주기율표에서 위치를 선택해 주세요.',false);correct=Number(tile.dataset.answer)===e.n}
  else if(current.type==='period'||current.type==='group'){const input=$('numericAnswer');if(!input||input.value==='')return showFeedback('숫자를 입력해 주세요.',false);correct=Number(input.value)===(current.type==='period'?e.period:e.group)}
  else{if(!selectedType)return showFeedback('원소 종류를 선택해 주세요.',false);correct=selectedType===e.type}
  const answer=current.type==='position'?`${e.period}주기 ${e.group}족`:current.type==='period'?`${e.period}주기`:current.type==='group'?`${e.group}족`:labelType(e.type);showFeedback(`${correct?'정답':'다시 확인해 보세요'} · ${e.name} (${e.s}) · ${answer}`,correct);answered=true;state.reviewed=(state.reviewed||0)+1;scheduleCard(e,correct);saveState();$('checkButton').textContent='다음 카드 →';$('checkButton').classList.add('next-button')
}
function labelType(type){return {metal:'금속',metalloid:'준금속',nonmetal:'비금속'}[type]}
function showFeedback(message,correct){const feedback=$('feedback');feedback.textContent=message;feedback.className=`feedback${correct?' correct':''}`}
function scheduleCard(e,correct){const previous=state.cards[e.n]||{interval:0};if(!correct){state.cards[e.n]={due:Date.now()+5*60*1000,interval:0};return}const interval=Math.min(60,Math.max(1,Math.round(previous.interval?previous.interval*1.8:1)));state.cards[e.n]={due:Date.now()+interval*86400000,interval}}
let toastTimer;function showToast(message){const el=$('toast');el.textContent=message;el.classList.remove('hidden');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.add('hidden'),2200)}
$('startButton').addEventListener('click',startReview);$('checkButton').addEventListener('click',checkAnswer);$('closeReview').addEventListener('click',()=>$('reviewModal').classList.add('hidden'));$('reviewModal').addEventListener('click',event=>{if(event.target.id==='reviewModal')event.currentTarget.classList.add('hidden')});document.addEventListener('keydown',event=>{if(event.key==='Escape')$('reviewModal').classList.add('hidden')});
