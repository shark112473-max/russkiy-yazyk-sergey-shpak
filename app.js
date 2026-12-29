
'use strict';
const $=s=>document.querySelector(s), app=$('#app'), dialog=$('#info'), track=$('#track'), music=$('#music');
const base='https://shark112473-max.github.io/russkiy-yazyk-sergey-shpak/';
const symbols={
  dice:'<rect x="4" y="4" width="16" height="16" rx="4" transform="rotate(-14 12 12)"/><path stroke-width="3" d="M8 9.6h.01M12 12h.01M16 14.4h.01"/>',
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  next:'<path d="m9 5 7 7-7 7"/>',
  link:'<path d="M10 13a4.8 4.8 0 0 0 7 .2l3-3a4.8 4.8 0 0 0-6.8-6.8L11.5 5M14 11a4.8 4.8 0 0 0-7-.2l-3 3a4.8 4.8 0 0 0 6.8 6.8l1.7-1.6"/>',
  search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  tg:'<path fill="currentColor" stroke="none" d="M22.3 4.5c.4-1.8-1-2-2.1-1.5L2 10c-1.3.5-1.4 1.3-.2 1.7l4.8 1.6L18 6.2c.6-.3.8-.1.4.3l-9.1 8.2-.3 5c.6 0 .9-.3 1.2-.6l2.4-2.3 5 3.7c1 .6 1.8.3 2-.9z"/>',
  music:'<path d="M9 17V5l12-2v12M9 9l12-2"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="18" cy="16" rx="3" ry="2.5"/>',
  book:'<path d="M12 6c-2-2-7-2-10-1v14q5-2 10 1 5-3 10-1V5c-3-1-8-1-10 1Zm0 0v14"/>',
  heart:'<path fill="currentColor" d="M12 21C8 18 2 13 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 5-6 10-10 13Z"/>',
  flash:'<path d="M14 2 4 14h7l-1 8 10-13h-7Z"/>',
  ok:'<path d="m4 13 5 5L20 6"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',
  pairs:'<rect x="3" y="3" width="7" height="8" rx="2"/><rect x="14" y="13" width="7" height="8" rx="2"/><path d="M15 6h3v3M6 15v3h3"/>',
  grid:'<path d="M8 2v20m8-20v20M2 8h20M2 16h20M3 3l2 2m0-2L3 5"/><circle cx="12" cy="12" r="1.6"/>',
  cards:'<rect x="8" y="3" width="12" height="17" rx="2" transform="rotate(10 14 11.5)"/><path d="M5 6H4a2 2 0 0 0-2 2l2 12q.3 2 3 1m4-9 2 2 4-5"/>',
  trophy:'<path d="M6 3h12v5q0 7-6 8-6-1-6-8ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 4v5m-4 0h8"/>',
  play:'<path d="M7 4v16l13-8Z" fill="currentColor"/>',
  list:'<path d="M9 5h12M9 12h12M9 19h12M3 5h.3M3 12h.3M3 19h.3"/>',
  restart:'<path d="M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6"/>',
  clock:'<circle cx="12" cy="13" r="8"/><path d="M12 13V9m-2-7h4"/>',
  star:'<path fill="currentColor" d="m12 2 3 6.5 7 1-5 5 1 7-6-3.4-6 3.4 1-7-5-5 7-1Z"/>'
};
function icon(name,size=21){return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">${symbols[name]}</svg>`}
$('.telegram').insertAdjacentHTML('afterbegin',icon('tg',20));
const groups=[
 ['orfografiya','Орфография',n=>n>=9&&n<=15,'9–15'],
 ['punktuatsiya','Пунктуация',n=>n>=16&&n<=21,'16–21'],
 ['normy','Нормы речи',n=>n>=4&&n<=8,'4–8'],
 ['tekst','Работа с текстом',n=>n<4||(n>=23&&n<=26),'1–3, 23–26'],
 ['priyomy','Выразительность',n=>n===22,'22'],
 ['sochinenie','Сочинение',n=>n===27,'27']
].map(([id,title,test,range],i)=>({id,title,range,i,topics:topics.filter(t=>test(t.n))}));
const modes=[
 ['life','Три жизни','heart','Пройди десять вопросов. Каждая ошибка отнимает одну жизнь.'],
 ['swipe','Верю или нет','cards','Проверь предложенный ответ. Смахни карточку вправо, если он верный, или влево, если нет. Можно использовать кнопки.'],
 ['pairs','Найди пару','pairs','Соедини три задания с ответами. Сначала выбери задание, затем подходящий ответ. В игре два раунда.'],
 ['speed','Спринт','flash','Успей ответить на десять вопросов за минуту. Каждый верный ответ добавляет три секунды.'],
 ['grid','Крестики-нолики','grid','Играй за крестики. Выбери клетку и ответь верно, чтобы занять её. После каждого ответа ходит соперник. Собери три крестика в ряд.'],
 ['audit','Лови ошибки','search','Отметь все карточки с ошибочными ответами. В каждом из трёх раундов одна или две ошибки.']
].map(([id,title,icon,desc],i)=>({id,title,icon,desc,i}));
const getGroup=t=>groups.find(g=>g.topics.includes(t));
const topicBy=id=>topics.find(t=>t.id===id);
const modeBy=id=>modes.find(m=>m.id===id);
const path=(t,m)=>`#game/${t.id}/${m.id}`;
const count=(n,w=['тема','темы','тем'])=>`${n} ${w[n%100>=11&&n%100<=14?2:n%10===1?0:[2,3,4].includes(n%10)?1:2]}`;
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function shuffle(items){const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const pick=items=>items[Math.floor(Math.random()*items.length)];
function read(k,f){try{return JSON.parse(localStorage.getItem('revizor.'+k))??f}catch{return f}}
function save(k,v){try{localStorage.setItem('revizor.'+k,JSON.stringify(v));return true}catch{return false}}
let stats=read('progress',{}), game=null, toastId, timer, searchText='',musicWanted=read('music',false);
function toast(txt){const e=$('#toast');e.textContent=txt;e.classList.add('show');clearTimeout(toastId);toastId=setTimeout(()=>e.classList.remove('show'),2600)}
function modal(title,body){dialog.innerHTML=`<div class="row"><h2 id="dialog-title">${esc(title)}</h2><button class="square" data-do="close" aria-label="Закрыть">${icon('close')}</button></div>${body}`;dialog.showModal()}
async function copyLink(hash){
 const url=(location.protocol==='file:'?base:location.href.split('#')[0])+hash;
 try{await navigator.clipboard.writeText(url);toast('Ссылка скопирована')}catch{
 modal('Скопируй ссылку',`<input id="share" aria-label="Ссылка на игру" readonly value="${esc(url)}"><p>Выдели адрес и выбери «Скопировать».</p>`);$('#share').select()}
}
function musicLabel(){
 const on=!track.paused;
 music.setAttribute('aria-pressed',on);music.setAttribute('aria-label',on?'Выключить музыку':'Включить музыку');
 music.innerHTML=icon('music',19)+'<span>Музыка</span><i></i>';
}
musicLabel();track.volume=.32;
track.onplay=track.onpause=musicLabel;
async function playMusic(){
 try{await track.play();musicWanted=true;save('music',true)}
 catch(e){musicLabel();if(e.name!=='AbortError')toast('Музыка недоступна. Попробуй включить ещё раз.')}
}
music.onclick=()=>{if(track.paused)playMusic();else{musicWanted=false;save('music',false);track.pause()}};
function art(g){return `<span aria-hidden="true" class="art art${g.i}"></span>`}
const back=(url,label)=>`<a class="back" href="${url}">${icon('back',18)}${esc(label)}</a>`;
const search=()=>`<label class="search">${icon('search',20)}<input type="search" placeholder="Тема или № задания" aria-label="Поиск по теме или номеру задания" value="${esc(searchText)}"></label>`;
function groupCards(){return `<div class="subjects">${groups.map(g=>`<a href="#section/${g.id}" class="subject c${g.i}">${art(g)}<div><h3>${g.title}</h3><p>${count(g.topics.length)} <b>·</b> № ${g.range}</p></div><span class="go">${icon('arrow',19)}</span></a>`).join('')}</div>`}
function topicRows(list){
 if(!list.length)return `<div class="empty"><h3>Такой темы пока нет</h3><p>Попробуй «ударения», «НЕ» или номер от 1 до 27.</p><button class="btn soft" data-do="resetSearch">Показать все темы</button></div>`;
 return `<div class="topic-list">${list.map(t=>{
 const done=modes.filter(m=>stats[path(t,m)]).length;
 return `<a class="topic" href="#topic/${t.id}"><span class="number c${getGroup(t).i}">№ ${t.n}</span><strong>${esc(t.title)}</strong><small>${done?`Сыграно ${done} из 6`:'6 игр'}</small>${icon('next',17)}</a>`}).join('')}</div>`
}
function filterTopics(){
 let s=searchText.trim().toLowerCase().replace(/ё/g,'е').replace(/^(задание|задания|егэ)?\s*№?\s*/,'');
 if(!s)return topics;
 return topics.filter(t=>/^\d+$/.test(s)?t.n===Number(s):[t.title,getGroup(t).title,t.rule].some(v=>v.toLowerCase().replace(/ё/g,'е').includes(s)))
}
function home(all=false){
 app.innerHTML=`${all?back('#home','К разделам'):`<section class="hero"><div class="copy"><h1>ЕГЭ по русскому<br><em>в формате игр</em></h1><p>Выбирай тему, играй и разбирай ошибки.</p>
 <button data-do="random" class="btn yellow">${icon('dice',23)}Случайная игра</button></div><div class="orbit"></div><img src="assets/cat.webp" class="cat" alt="Кот Ревизор в наушниках с геймпадом" fetchpriority="high"></section>`}
 <section id="catalog" class="${all?'':'under'}"><div class="row catalog-head"><h2>${all?'Все темы':'Разделы ЕГЭ'}</h2>${all?'':`<a href="#all" class="all">${icon('list',17)}Все 47 тем</a>`}${search()}</div><div id="catalog-body"></div></section>`;
 const input=$('.search input');
 function refresh(){$('#catalog-body').innerHTML=all||searchText.trim()?topicRows(filterTopics()):groupCards()}
 input.oninput=()=>{searchText=input.value;refresh()};refresh();
}
function section(g){
 app.innerHTML=`${back('#home','Все разделы')}<div class="banner c${g.i}"><div><h1>${g.title}</h1><p>${count(g.topics.length)} · ЕГЭ № ${g.range}</p></div>${art(g)}</div>
 <div class="row catalog-head"><h2>Выбери тему</h2><button class="light" data-do="random" data-group="${g.id}">${icon('dice',20)}Случайная игра</button></div>${topicRows(g.topics)}`;
}
function rulePanel(t){return `<details class="rule"><summary>${icon('book')}Вспомнить правило ${icon('next',17)}</summary><p>${esc(t.rule)}</p></details>`}
const shareButton=(hash,label='')=>`<button class="share" data-copy="${hash}" title="Скопировать ссылку" aria-label="Скопировать ссылку${label?' на игру «'+esc(label)+'»':''}">${icon('link',20)}<span>Скопировать ссылку</span></button>`;
function topicScreen(t){
 const g=getGroup(t);
 app.innerHTML=`${back('#section/'+g.id,g.title)}<div class="title-line"><span class="number c${g.i}">№ ${t.n}</span><h1>${esc(t.title)}</h1></div>${rulePanel(t)}
 <div class="row catalog-head"><h2>Выбери игру</h2></div>
 <div class="games">${modes.map(m=>{
 const best=stats[path(t,m)];
 return `<article class="mode"><a class="mode-top" href="${path(t,m)}"><span class="mode-icon c${[3,1,5,0,2,4][m.i]}">${icon(m.icon,28)}</span><h3>${m.title}</h3>${best?`<span class="best" title="Лучшая точность">${best.best}%</span>`:''}</a>
 <p>${m.desc}</p><div class="mode-actions"><a href="${path(t,m)}" class="btn small">${icon('play',16)}Играть</a>${shareButton(path(t,m),m.title)}</div></article>`
 }).join('')}</div>`;
}
function teacher(){
 app.innerHTML=`${back('#home','К играм')}<section class="teacher"><div><h1>Сергей Шпак</h1><h2>Репетитор по русскому языку</h2><p>Готовлю к ЕГЭ по русскому языку. На занятиях разбираем сложные правила, тренируем задания первой части и учимся писать сочинение.</p><p>Напиши мне в Telegram, чтобы договориться о занятии. Если в игре возник вопрос, пришли ссылку на неё.</p><a class="btn" href="https://t.me/SergeyShpak" target="_blank" rel="noopener">${icon('tg')}@SergeyShpak</a></div><img src="assets/cat.webp" alt=""></section>`
}
function progress(){
 const history=Object.entries(stats).filter(([k])=>topicBy(k.split('/')[1])&&modeBy(k.split('/')[2])).sort((a,b)=>b[1].time-a[1].time);
 let n=history.reduce((sum,[,s])=>sum+s.total,0),good=history.reduce((sum,[,s])=>sum+s.good,0);
 app.innerHTML=`${back('#home','К играм')}<h1>Мой прогресс</h1><p class="sub">Результаты сохраняются в этом браузере.</p>
 ${history.length?`<div class="summary"><div><strong>${new Set(history.map(([k])=>k.split('/')[1])).size} из 47</strong>Тем начато</div><div><strong>${history.reduce((x,[,s])=>x+s.times,0)}</strong>Партий сыграно</div><div><strong>${n?Math.round(good*100/n):0}%</strong>Верных ответов</div></div>
 <h2>Последние игры</h2><div class="topic-list">${history.map(([k,s])=>{let [,id,mode]=k.split('/'),t=topicBy(id);return `<a class="topic" href="${k}"><span class="number c${getGroup(t).i}">№ ${t.n}</span><div><strong>${t.title}</strong><p>${modeBy(mode).title}</p></div><small>Рекорд ${s.best}%</small>${icon('next')}</a>`}).join('')}</div>`:
 `<div class="empty">${icon('trophy',49)}<h2>Первая игра впереди</h2><p>Заверши любую партию, чтобы увидеть здесь свой результат.</p><a class="btn" href="#all">Выбрать тему ${icon('arrow')}</a></div>`}`
}


function intro(t,m){
 app.innerHTML=`<div class="arena"><div class="toolbar">${back('#topic/'+t.id,'К выбору игры')}${shareButton(path(t,m))}</div>
 <section class="intro panel"><span class="mode-icon c${[3,1,5,0,2,4][m.i]}">${icon(m.icon,38)}</span>
 <h1>${m.title}</h1><strong>№ ${t.n} · ${esc(t.title)}</strong><p>${m.desc}</p>
 <button data-do="start" class="btn">${icon('play',18)}Начать игру</button></section>${rulePanel(t)}</div>`;
}
function start(t,m,review=null){
 clearInterval(timer);
 if(musicWanted||read('music',null)===null){if(track.paused)playMusic()}
 const type=review?'review':m.id;
 game={t,m,type,qs:shuffle(review||t.q),total:0,good:0,miss:new Set(),lives:3,index:0,round:0,locked:false,board:Array(9).fill(''),selected:null,stage:'playing',last:null};
 app.innerHTML=`<div class="arena"><div class="toolbar"><button data-do="leave" class="light">${icon('close',18)}Выйти</button>${shareButton(path(t,m))}</div><div class="game-name"><h2>${review?'Работа над ошибками':m.title}</h2><span>№ ${t.n} · ${esc(t.title)}</span></div><div id="status"></div><div id="field"></div>${type==='speed'?'':rulePanel(t)}</div>`;
 if(type==='speed'){
  game.deadline=Date.now()+60000;
  timer=setInterval(()=>{if(!game||game.stage!=='playing')return;
    if(Date.now()>=game.deadline){finish('Время вышло');return}
    const e=$('#clock');if(e)e.textContent=secs()+' с'
  },120)
 }
 if(type==='pairs')preparePairs();else if(type==='audit')audit();else if(type==='grid')board();else question();
 window.scrollTo(0,0);
}
function secs(){return Math.max(0,Math.ceil((game.deadline-Date.now())/1000))}
function status(){
 const g=game, ty=g.type;
 const max=ty==='pairs'?6:ty==='audit'?9:ty==='grid'?9:g.qs.length;
 let right=`${g.good} из ${g.total} верно`;
 let left=`Вопрос ${Math.min(g.index+1,max)} из ${max}`;
 if(ty==='life')right=[0,1,2].map(i=>`<span style="color:${i<g.lives?'#ea4270':'#d9d5e6'}">${icon('heart',18)}</span>`).join('');
 if(ty==='pairs'||ty==='audit')left=`Раунд ${g.round+1} из ${ty==='pairs'?2:3}`;
 if(ty==='speed')right=`${icon('clock',18)} <span id="clock">${secs()} с</span>`;
 if(ty==='grid')left='Ты играешь за крестики';
 $('#status').innerHTML=`<div class="row"><strong>${left}</strong><span aria-label="${ty==='life'?'Осталось жизней '+g.lives:'Результат'}">${right}</span></div>${ty==='grid'?'':`<div class="bar"><i style="width:${(ty==='pairs'?g.round*3+g.done.size:g.total)*100/max}%"></i></div>`}`;
}
function record(q,ok){
 game.total++;
 if(ok)game.good++;else game.miss.add(q);
}
function question(){
 const g=game,q=g.qs[g.index];if(!q){finish();return}
 g.locked=false;status();
 const bool=g.type==='swipe';
 g.showId=bool?pick([1,2]):0;
 const options=bool?[2,1]:shuffle([1,2]);
 $('#field').innerHTML=`<section class="panel question">
 ${g.type==='grid'?`<div class="target">Ход в клетку ${g.cell+1}</div>`:''}
 ${g.type==='speed'&&g.last?`<div class="speed-last ${g.last[0]?'yes':'no'}">${g.last[0]?'Верно! +3 секунды':'Верный ответ — '+esc(g.last[1])}</div>`:''}
 <div id="prompt" class="${bool?'swipe':''}"><h3>${esc(q[0])}</h3>${bool?`<div class="proposed"><small>Предложенный ответ</small><b>${esc(q[g.showId])}</b></div>`:''}</div>
 <div class="answers ${bool?'verdict':''} ${!bool&&Math.max(q[1].length,q[2].length)>29?'long':''}">${options.map((id,i)=>`<button class="answer" data-answer="${id}">${bool?icon(id===1?'ok':'close',20):`<kbd>${i+1}</kbd>`}<span>${bool?(id===1?'Верю':'Не верю'):esc(q[id])}</span></button>`).join('')}</div><div id="feedback" aria-live="polite"></div></section>`;
 if(bool){
   const el=$('#prompt');let origin=null;
   el.onpointerdown=e=>{if(!g.locked){origin=e.clientX;el.setPointerCapture(e.pointerId)}};
   el.onpointermove=e=>{if(origin!==null)el.style.transform=`translateX(${Math.max(-85,Math.min(85,e.clientX-origin))}px) rotate(${(e.clientX-origin)*.033}deg)`};
   el.onpointercancel=()=>{origin=null;el.style.transform=''};
   el.onpointerup=e=>{if(origin===null)return;const dist=e.clientX-origin;origin=null;el.style.transform='';if(Math.abs(dist)>55)answer(dist>0?1:2)};
 }
}
function feedback(q,ok){return `<div class="feedback ${ok?'yes':'no'}"><strong>${icon(ok?'ok':'close',20)}${ok?'Верно!':'Верный ответ — '+esc(q[1])}</strong><p>${esc(q[3])}</p></div>`}
function nextBtn(last=false){return `<button class="btn small next" data-do="next">${last?'К результату':'Дальше'} ${icon('arrow',19)}</button>`}
function answer(id){
 const g=game;if(!g||g.stage!=='playing'||g.locked)return;
 if(g.type==='speed'&&Date.now()>=g.deadline){finish('Время вышло');return}
 g.locked=true;
 let q=g.qs[g.index],correct=g.showId||1, ok=id===correct;
 record(q,ok);
 if(g.type==='life'&&!ok)g.lives--;
 if(g.type==='speed'){
  if(ok)g.deadline+=3000;g.last=[ok,q[1]];g.index++;
  if(g.index===g.qs.length)finish();else question();return;
 }
 if(g.type==='grid'){if(ok)g.board[g.cell]='X';g.cell=null}
 status();
 for(const a of document.querySelectorAll('[data-answer]')){
   a.disabled=true;
   if(+a.dataset.answer===correct)a.classList.add('correct');
   else if(+a.dataset.answer===id)a.classList.add('wrong')
 }
 const follow=g.type==='grid'?'Вернуться на поле':null;
 $('#feedback').innerHTML=feedback(q,ok)+(follow?`<button class="btn small next" data-do="next">${follow} ${icon('arrow',19)}</button>`:nextBtn(!g.lives||g.index===g.qs.length-1));
 revealNext()
}
function revealNext(){let e=$('.next');if(e&&e.getBoundingClientRect().bottom>innerHeight-12)e.scrollIntoView({block:'nearest'})}
function advance(){
 const g=game;if(!g?.locked||g.stage!=='playing')return;
 if(g.type==='pairs'){g.round++;if(g.round===2)finish();else preparePairs()}
 else if(g.type==='audit'){g.round++;if(g.round===3)finish();else audit()}
 else{
   g.index++;
   if(g.type==='grid'){botMove();return}
   if(!g.lives||g.index>=g.qs.length)finish(!g.lives?'Жизни закончились':null);
   else question()
 }
 if($('#field')?.getBoundingClientRect().top<0)$('#status').scrollIntoView({block:'start'})
}
function preparePairs(){
 const g=game,answers=new Set();g.matches=[];g.locked=false;g.selected=null;g.done=new Set();
 const pool=g.round?[...g.qs.filter(q=>!g.matchesPrev.includes(q)),...g.matchesPrev]:g.qs;
 for(const q of pool){
  if(answers.has(q[1]))continue;
  g.matches.push(q);answers.add(q[1]);if(answers.size===3)break;
 }
 g.matchesPrev=g.matches;g.order=shuffle([0,1,2]);
 status();
 $('#field').innerHTML=`<section class="panel puzzle"><h3>Соедини задания с ответами</h3><div class="paircols"><div>${g.matches.map((q,i)=>`<button data-from="${i}">${esc(q[0])}</button>`).join('')}</div><div>${g.order.map(i=>`<button disabled data-to="${i}">${esc(g.matches[i][1])}</button>`).join('')}</div></div><div id="feedback" aria-live="polite"></div></section>`;
}
function pairClick(btn){
 const g=game;if(!g||g.locked||btn.disabled)return;
 if('from' in btn.dataset){
   g.selected=+btn.dataset.from;
   document.querySelectorAll('[data-from]').forEach(el=>el.classList.toggle('chosen',el===btn));
   document.querySelectorAll('[data-to]').forEach(el=>el.disabled=g.done.has(+el.dataset.to));
   return
 }
 const i=g.selected;if(i===null)return;
 const j=+btn.dataset.to,ok=i===j,q=g.matches[i];
 record(q,ok);
 if(ok)g.done.add(i);
 $('button.chosen').classList.remove('chosen');
 if(ok){const first=$(`[data-from="${i}"]`);first.disabled=true;first.classList.add('correct');btn.classList.add('correct')}
 document.querySelectorAll('[data-to]').forEach(b=>b.disabled=true);
 g.selected=null;g.locked=g.done.size===3;
 $('#feedback').innerHTML=(ok?feedback(q,true):`<div class="feedback no">Пара не совпала. Попробуй ещё раз.</div>`)+(g.locked?nextBtn(g.round===1):'');
 status();if(g.locked)revealNext()
}
function audit(){
 const g=game;g.locked=false;
 g.wrong=shuffle([0,1,2]).slice(0,pick([1,2]));g.batch=g.qs.slice(g.round*3,g.round*3+3);status();
 $('#field').innerHTML=`<section class="panel puzzle"><h3>Где допущены ошибки?</h3><p>Отметь одну или две карточки.</p>
 <div class="checks">${g.batch.map((q,i)=>`<button aria-pressed="false" data-audit="${i}"><i></i><span>${esc(q[0])}<b>Ответ — ${esc(q[g.wrong.includes(i)?2:1])}</b></span></button>`).join('')}</div>
 <div id="feedback" aria-live="polite"><button class="btn small" data-do="check" disabled>Проверить</button></div></section>`
}
function checkAudit(){
 const g=game;if(g.locked)return;g.locked=true;
 let count=0;
 for(const btn of document.querySelectorAll('[data-audit]')){
  const i=+btn.dataset.audit,q=g.batch[i],ok=btn.classList.contains('chosen')===g.wrong.includes(i);
  btn.disabled=true;btn.className=ok?'correct':'wrong';if(ok)count++;record(q,ok);
  btn.insertAdjacentHTML('beforeend',`<small>${ok?'Верно! ':'Неверно. '}${g.wrong.includes(i)?'Нужен ответ «'+esc(q[1])+'». ':'Ошибки нет. '}${esc(q[3])}</small>`)
 }
 $('#feedback').innerHTML=`<p>Верно проверено ${count} из 3</p>`+nextBtn(g.round===2);status();revealNext()
}
const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function won(mark){return lines.find(row=>row.every(i=>game.board[i]===mark))}
function board(result=''){
 const g=game;g.locked=!!result;status();
 const line=won('X')||won('O')||[];
 $('#field').innerHTML=`<section class="panel"><h3>${result||'Выбери свободную клетку'}</h3><div class="board">${g.board.map((v,i)=>`<button data-cell="${i}" class="${v} ${line.includes(i)?'win':''}" ${v||result?'disabled':''} aria-label="Клетка ${i+1}${v?' — '+v:''}">${v==='X'?icon('close',48):v?'<i></i>':i+1}</button>`).join('')}</div>${result?`<button class="btn small" data-do="showResult">К результату ${icon('arrow')}</button>`:'<p>После твоего ответа ходит соперник.</p>'}</section>`;
 if(result){g.boardResult=result;registerResult()}
}
function botMove(){
 const g=game;
 if(won('X')){board('Победа! Три крестика в ряд');return}
 const free=g.board.map((v,i)=>v?null:i).filter(x=>x!==null);
 if(!free.length){board('Ничья');return}
 const threat=s=>lines.find(row=>row.filter(i=>g.board[i]===s).length===2&&row.some(i=>!g.board[i]))?.find(i=>!g.board[i]);
 const move=threat('O')??(Math.random()<.55?threat('X'):null)??pick(free);
 g.board[move]='O';
 board(won('O')?'Соперник выиграл':free.length===1?'Ничья':'');
}
function registerResult(){
 const g=game;if(g.saved||!g.total||g.type==='review')return;
 const key=path(g.t,g.m),x=stats[key]||{times:0,good:0,total:0,best:0};
 stats[key]={times:x.times+1,good:x.good+g.good,total:x.total+g.total,best:Math.max(x.best,Math.round(100*g.good/g.total)),time:Date.now()};
 g.saved=true;if(!save('progress',stats))toast('В этом браузере результаты сохраняются только до закрытия страницы.')
}
function finish(title){
 clearInterval(timer);if(dialog.open)dialog.close();
 const g=game;g.stage='result';g.locked=true;
 registerResult();
 const pct=g.total?Math.round(100*g.good/g.total):0;
 const misses=[...g.miss];const allReview=g.type==='speed'?g.qs.slice(0,g.total):misses;
 const header=title||g.boardResult||(pct===100?'Без ошибок!':pct>=70?'Отличный результат!':'Раунд завершён');
 $('#status').innerHTML='';
 $('#field').innerHTML=`<section class="panel result">${icon('trophy',51)}<h1>${header}</h1><p>${g.total?`Правильных ответов <b>${g.good} из ${g.total}</b> · ${pct}%`:'Не успел ответить? Попробуй ещё раз без таймера.'}</p>
 <div class="result-actions">${misses.length?`<button class="btn" data-do="retry">Повторить ошибки (${misses.length})</button>`:''}<button class="btn ${misses.length?'soft':''}" data-do="start">${icon('restart')}Ещё раз</button><a class="light" href="#topic/${g.t.id}">Другие игры ${icon('arrow',17)}</a></div></section>
 ${allReview.length?`<section class="explanations"><h2>${g.type==='speed'?'Разбор ответов':'Разбор ошибок'}</h2>${allReview.map(q=>`<div class="review"><strong>${esc(q[0])}</strong><b>${esc(q[1])}</b><p>${esc(q[3])}</p></div>`).join('')}</section>`:''}`;
 $('.toolbar button').outerHTML=back('#topic/'+g.t.id,'К выбору игры');
 window.scrollTo(0,0);if(pct>=80&&!g.boardResult?.includes('Соперник'))celebrate()
}
function route(){
 clearInterval(timer);game=null;
 if(dialog.open)dialog.close();
 const [page,id,mode]=location.hash.slice(1).split('/'),t=topicBy(id),m=modeBy(mode),g=groups.find(s=>s.id===id);
 if(!['all','home',''].includes(page))searchText='';
 document.querySelectorAll('[data-nav]').forEach(el=>el.classList.toggle('active',el.dataset.nav===(['progress','teacher'].includes(page)?page:'games')));
 if(page==='game'&&t&&m)intro(t,m);
 else if(page==='topic'&&t)topicScreen(t);
 else if(page==='section'&&g)section(g);
 else if(page==='links')links();
 else if(page==='teacher')teacher();
 else if(page==='progress')progress();
 else home(page==='all');
 document.title=page==='game'&&t&&m?`${m.title} · ${t.title} — Ревизор`:page==='topic'&&t?`${t.title} — Ревизор`:'Ревизор — игры для подготовки к ЕГЭ по русскому языку';
 window.scrollTo(0,0);app.focus({preventScroll:true});
}
addEventListener('hashchange',route);
document.addEventListener('click',e=>{
 const btn=e.target.closest('button,a');if(!btn||btn.disabled)return;
 const d=btn.dataset;
 if(btn.hash==='#home'&&location.hash==='#home'){searchText='';route();return}
 if(d.copy){copyLink(d.copy);return}
 if(d.answer){answer(+d.answer);return}
 if(d.from!=null||d.to!=null){pairClick(btn);return}
 if(d.audit!=null){
   const pressed=btn.classList.toggle('chosen');
   btn.setAttribute('aria-pressed',pressed);
   const n=document.querySelectorAll('[data-audit].chosen').length;
   if(n>2){btn.classList.remove('chosen');btn.setAttribute('aria-pressed',false);toast('В раунде не больше двух ошибок')}
   $('[data-do="check"]').disabled=n===0;return
 }
 if(d.cell!=null&&game&&!game.locked){game.cell=+d.cell;question();return}
 const [,id,mode]=location.hash.split('/');
 switch(d.do){
 case 'close':dialog.close();break;
 case 'copyHome':copyHome();break;
 case 'resetSearch':searchText='';home(location.hash==='#all');break;
 case 'random':location.hash=path(pick(groups.find(g=>g.id===d.group)?.topics||topics),pick(modes));break;
 case 'start':start(topicBy(id),modeBy(mode));break;
 case 'retry':start(game.t,game.m,[...game.miss]);break;
 case 'next':advance();break;
 case 'check':checkAudit();break;
 case 'showResult':finish(game.boardResult);break;
 case 'leave':modal('Выйти из игры?',`<p>Эта партия не сохранится.${game.type==='speed'?' Таймер продолжает идти.':''}</p><div class="result-actions"><button class="btn" data-do="close">Продолжить</button><a class="light" href="#topic/${game.t.id}">Выйти</a></div>`);break
 }
});
document.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||dialog.open||game?.stage!=='playing')return;
 const idx=['1','ArrowLeft'].includes(e.key)?0:['2','ArrowRight'].includes(e.key)?1:null;
 if(idx!=null)document.querySelectorAll('[data-answer]')[idx]?.click();
 if(e.key==='Enter'&&$('.next')&&(!e.target.closest('button,a,summary')||e.target.disabled)){e.preventDefault();$('.next').click()}
});
route();


function links(){
 app.innerHTML=`${back('#home','К разделам')}<h1>Ссылки на игры</h1><p class="sub">Нажми название игры, чтобы скопировать её ссылку для ученика.</p><div class="row" id="dirTop">${search()}<button data-do="copyHome" class="btn soft">${icon('link',17)}Русский язык Сергей Шпак</button></div><div class="directory"></div>`;
 const input=$('#dirTop input');
 function refresh(){
   const list=filterTopics();
   $('.directory').innerHTML=list.length?list.map(t=>`<div class="line"><a class="name" href="#topic/${t.id}"><small>№ ${t.n} </small>${esc(t.title)}</a><div class="links">${modes.map(m=>`<button data-copy="${path(t,m)}" aria-label="Скопировать ссылку — ${esc(t.title)}, ${m.title}">${icon('link',16)}${m.title}</button>`).join('')}</div></div>`).join(''):'<p>Ничего не найдено. Попробуй другой запрос или номер задания.</p>';
 }
 input.oninput=()=>{searchText=input.value;refresh()};refresh()
}
async function copyHome(){
 const title='Русский язык Сергей Шпак';
 try{
   await navigator.clipboard.write([new ClipboardItem({
   'text/html':new Blob([`<a href="${base}">${title}</a>`],{type:'text/html'}),
   'text/plain':new Blob([title+'\n'+base],{type:'text/plain'})
   })]);toast('Ссылка на сайт скопирована')
 }catch{copyLink('')}
}
function celebrate(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const fx=document.createElement('div');fx.className='celebrate';fx.setAttribute('aria-hidden','true');
 for(let i=0;i<54;i++){
  const p=document.createElement('i');
  p.style.cssText=`--dx:${Math.random()*116-58}vw;--dy:${-Math.random()*51-8}vh;--color:${pick(['#6938ee','#f38530','#15aca5','#fd5173','#ffce32'])};animation-delay:${Math.random()*.1}s`;fx.append(p)
 }
 document.body.append(fx);setTimeout(()=>fx.remove(),1800)
}

