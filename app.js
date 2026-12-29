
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
 ['life','Три жизни','heart','Отвечай без ошибок и восстанавливай жизни.','Каждая ошибка отнимает жизнь. Три верных ответа подряд возвращают одну потерянную жизнь. Продержись десять вопросов.'],
 ['swipe','Верю или нет','cards','Проверь готовый ответ одним движением.','Смахни карточку вправо, если согласен с ответом, влево — если заметил ошибку. Можно нажимать кнопки или стрелки на клавиатуре.'],
 ['pairs','Найди пару','pairs','Собери три пары за раунд.','Выбери задание, затем подходящий ответ. У каждого задания своя пара. Два раунда по три пары. Каждая попытка влияет на точность.'],
 ['speed','Спринт','flash','Гонка на время с бонусными секундами.','Успей ответить на десять вопросов. Верный ответ добавляет пять секунд. После финиша сможешь разобрать каждый ответ.'],
 ['grid','Крестики-нолики','grid','Выиграй клетку и собери линию.','Выбери свободную клетку. Верный ответ ставит крестик, при ошибке пропускаешь ход. Затем играет соперник. Три крестика в ряд приносят победу.'],
 ['audit','Лови ошибки','search','Найди ловушки в чужих решениях.','Проверь по три карточки в каждом из трёх раундов. Отметь одну или две с неверным ответом. Разбор покажет, где именно допущена ошибка.']
].map(([id,title,icon,short,desc],i)=>({id,title,icon,short,desc,i}));
const speedLimit=t=>t.n===27?210:t.n>=16||t.n<=3||t.n===8?150:100;
const brief=(t,m)=>m.id==='speed'?'На старте '+speedLimit(t)+' секунд. '+m.desc:m.desc;
const quiet=matchMedia('(prefers-reduced-motion: reduce)');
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
let stats=read('progress',{}), game=null, toastId, timer, searchText='',fxEnabled=read('dice',true);
function toast(txt){const e=$('#toast');e.textContent=txt;e.classList.add('show');clearTimeout(toastId);toastId=setTimeout(()=>e.classList.remove('show'),2600)}
function modal(title,body){dialog.innerHTML=`<div class="row"><h2 id="dialog-title">${esc(title)}</h2><button class="square" data-do="close" aria-label="Закрыть">${icon('close')}</button></div>${body}`;dialog.showModal()}
async function copyValue(value,label='Ссылка скопирована'){
 try{await navigator.clipboard.writeText(value);toast(label);return true}
 catch{modal('Скопируй вручную',`<textarea id="share" aria-label="Ссылки" readonly rows="5">${esc(value)}</textarea><p>Выдели текст и выбери «Скопировать».</p>`);$('#share').select();return false}
}
function copyLink(hash){return copyValue(base+hash)}
function musicLabel(){
 const on=!track.paused;
 document.body.classList.toggle('music-on',on);
 music.setAttribute('aria-checked',String(on));music.title=on?'Выключить музыку':'Включить музыку';
 if(!music.querySelector('svg'))music.innerHTML=icon('music',21)+'<span>Музыка</span><i></i>';
}
musicLabel();track.volume=.32;
track.onplay=track.onpause=musicLabel;
music.onclick=async()=>{
 if(!track.paused){track.pause();return}
 try{await track.play()}catch(e){musicLabel();if(e.name!=='AbortError')toast('Не удалось включить музыку. Попробуй ещё раз.')}
};
const topButton=$('#top');
topButton.innerHTML=icon('arrow',23);
function checkTop(){topButton.hidden=scrollY<690||!!game}
addEventListener('scroll',checkTop,{passive:true});
topButton.onclick=()=>window.scrollTo({top:0,behavior:quiet.matches?'instant':'smooth'});
function art(g){return `<span aria-hidden="true" class="art art${g.i}"></span>`}
const back=(url,label)=>`<a class="back" href="${url}">${icon('back',18)}${esc(label)}</a>`;
const search=()=>`<label class="search">${icon('search',20)}<input type="search" placeholder="Тема или № задания" aria-label="Поиск по теме или номеру задания" value="${esc(searchText)}"></label>`;

const captions={
 'root-check':'Примирить соперников или примерить костюм?', 'root-shift':'Расти, выращивать, подросли','prefix-meaning':'Придать форму · предать огласке','prefix-letters':'Расчёт · сверхинтересный · объём','suffix-noun':'Милостивый · сиреневый','suffix-verb':'Заведовать · настаивать','verb-endings':'Спряжение и исключения','participle-vowels':'Видящий · выгоревший','ne-words':'Слитно или раздельно?','ne-ni':'Отрицание и усиление','joined-unions':'Тоже или то же?','joined-hyphen':'По-новому или по новому?','nn-adjectives':'Ветреный · безветренный','nn-participles':'Жареная рыба · жаренная на углях',
 'odnorodnye':'Повторяющиеся и двойные союзы','slozhnosochinennoe':'Общий член или две независимые части?','opredeleniya':'Границы причастных оборотов','obstoyatelstva':'Деепричастия и уточняющие члены','vvodnye':'Когда «кажется» входит в сказуемое?','obrashcheniya':'Границы обращения','pridatochnye':'Последовательное и однородное подчинение','styk-soyuzov':'Что делать с «что если»?','tire-dvoetochie':'Сопоставление двух конструкций','analiz-zapyatyh':'Один знак, разные правила',
 'udarenie-imena':'Как меняется ударение при склонении?','udarenie-glagoly':'Прошедшее время и причастия','paronimy':'Подбор слова по контексту','leksika':'Сочетаемость и избыточность','chislitelnye':'Склонение сложных и составных числительных','formy':'Ловушки в окончаниях','oboroty':'Кто выполняет действие?','soglasovanie':'Число и род сказуемого','upravlenie':'Выбор падежа и предлога',
 svyaz:'Логика перехода от фразы к фразе',znachenie:'Оттенки значений многозначного слова',stil:'Цель автора и языковые признаки','smysl-teksta':'Факты, выводы и домыслы','tipy-rechi':'Роль фрагмента в рассуждении','leksika-teksta':'Синонимы и контекстные антонимы',frazeologiya:'Переносный смысл и границы оборота','sredstva-svyazi':'Повтор или формы слова?',
 tropy:'Метафора, метонимия и другие переносы',figury:'Повтор, контраст и построение фразы','pozitsiya-avtora':'Как отделить взгляд автора от слов героя?','primery-i-poyasneniya':'Роль детали в комментарии','svyaz-primerov':'Как объяснить связь двух эпизодов?','svoya-pozitsiya':'Точность тезиса и сила довода'
};
function normalize(s){return s.toLowerCase().replace(/ё/g,'е').replace(/[.,?!«»]/g,' ').trim()}
function filterTopics(){
 const s=normalize(searchText).replace(/^(задание|задания|егэ)?\s*№?\s*/,'');
 if(!s)return topics;
 if(/^\d+$/.test(s))return topics.filter(t=>t.n===Number(s));
 const test=v=>s.split(/\s+/).every(w=>normalize(v).split(/[\s\-–—]+/).some(k=>k.startsWith(w.length>=7?w.slice(0,-1):w)));
 const list=topics.filter(t=>test([t.title,getGroup(t).title,captions[t.id]].join(' ')));
 return list.length?list:topics.filter(t=>test(t.rule))
}
function mascot(){
 return `<div class="cat" role="img" aria-label="Кот Ревизор играет в наушниках">
 <svg viewBox="0 0 1536 1024" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
 <defs>
  <image id="kitten" href="assets/cat.webp" width="1536" height="1024"/>
  <clipPath id="bodyClip"><path d="M316 745L427 720Q546 642 698 735L733 703L813 697L841 728L888 728Q931 683 1012 670L1068 690L1102 636L1235 648L1340 747V1024H300Z"/></clipPath>
  <clipPath id="headClip"><path d="M241 0H1276V630L1117 632Q1051 675 1006 680Q945 690 897 755L837 767Q789 678 695 749Q550 647 419 726L340 727L241 676Z"/></clipPath>
  <clipPath id="pawL"><path d="M658 854Q715 701 781 709Q830 714 834 749Q835 778 793 786Q765 791 761 811Q856 822 863 875Q853 935 767 911L690 943Z"/></clipPath>
  <clipPath id="pawR"><path d="M1240 713Q1187 691 1157 739Q1119 801 1164 822Q1202 844 1253 775L1284 754Z"/></clipPath>
  <clipPath id="sticks"><path d="M828 774L832 732H896L903 780Q856 806 828 774Z"/></clipPath>
  <clipPath id="questionMark"><path d="M1280 369H1536V715H1322L1265 670Z"/></clipPath>
  <clipPath id="bangMark"><path d="M0 234H238V640H0Z"/></clipPath>
  <clipPath id="sparks"><path d="M0 680H282V906H0ZM1213 122H1421V316H1250L1213 264Z"/></clipPath>
 </defs>
 <g class="halo-star"><use href="#kitten" clip-path="url(#sparks)"/></g>
 <g class="bang"><use href="#kitten" clip-path="url(#bangMark)"/></g>
 <g class="query"><use href="#kitten" clip-path="url(#questionMark)"/></g>
 <g class="head-bob"><use href="#kitten" clip-path="url(#headClip)"/>
 <g class="wave-ring" fill="none" stroke="#baffff" stroke-width="8"><ellipse cx="308" cy="595" rx="49" ry="78" transform="rotate(-14 308 595)"/><ellipse cx="1244" cy="434" rx="21" ry="67" transform="rotate(-12 1244 434)"/></g></g>
 <use href="#kitten" clip-path="url(#bodyClip)"/>
 <g class="analog"><use href="#kitten" clip-path="url(#sticks)"/></g>
 <ellipse class="lit" cx="1117" cy="783" rx="17" ry="10" fill="#85ffff"/>
 <ellipse class="lit second" cx="1101" cy="761" rx="16" ry="9" fill="#ffcbc9"/>
 <path class="pad-flash" d="M969 872L1044 860" stroke-linecap="round" stroke="#95ffff" stroke-width="12"/>
 <g class="left-thumb"><use href="#kitten" clip-path="url(#pawL)"/></g>
 <g class="right-thumb"><use href="#kitten" clip-path="url(#pawR)"/></g>
 </svg>
 ${[0,1,2].map(i=>`<b class="sound-note note${i}">${icon('music',26)}</b>`).join('')}</div>`
}
function featureRow(){
 const featured=[['udarenie-imena','pulse'],['root-check','shelves'],['formy','five'],['tropy','pairs']];
 return '<section class="popular4"><div class="row"><h2>Попробуй в игре</h2><a class="light" href="#catalog">Все 16 игр '+icon('arrow',17)+'</a></div><div class="spot4">'+featured.map(([id,mi])=>{
  const t=topicBy(id),m=modeBy(mi);
  return '<a href="'+path(t,m)+'">'+cover(m)+'<div><small>№ '+t.n+' · '+({4:'Ударения',7:'Формы слов',9:'Корни',22:'Тропы'})[t.n]+'</small><h3>'+m.title+'</h3></div></a>'
 }).join('')+'</div></section>'
}
function groupCards(){return `<div class="subjects">${groups.map(g=>`<a href="#section/${g.id}" class="subject c${g.i}">${art(g)}<div><h3>${g.title}</h3><p>${count(g.topics.length)} <b>·</b> № ${g.range}</p></div><span class="go">${icon('arrow',19)}</span></a>`).join('')}</div>`}
function topicCards(g,list,mode){
 return `<div class="tiles ${list.length%2?"odd":""}">${list.map((t,i)=>{
 const available=preferred(t).length,done=modes.filter(m=>stats[path(t,m)]).length;
 const wide=(list.length%3===1&&list.length>1&&(i===0||i===list.length-1))||(list.length%3===2&&i===0);
 return `<a class="topic tile c${g.i} ${wide?'span2':''}" href="${mode?path(t,mode):'#topic/'+t.id}"><span class="number">№ ${t.n}</span>
 <h3>${esc(t.title)}</h3><p>${esc(captions[t.id]||'')}</p>
 <span class="entry">${mode?'Играть':done?`Сыграно ${done} из ${available}`:count(available,['игра','игры','игр'])} ${icon('arrow',17)}</span></a>`
 }).join('')}</div>`
}
function shelves(list,mode=null){
 const html=groups.map(g=>{
 const subset=g.topics.filter(t=>list.includes(t)&&(!mode||fits(t,mode)));if(!subset.length)return '';
 return `<section class="shelf c${g.i}" id="s-${g.id}"><div class="band">${art(g)}<div><h2>${g.title}</h2><p>${count(subset.length)} · ЕГЭ № ${g.range}</p></div>
 ${mode?'':`<button class="light" data-do="random" data-group="${g.id}">${icon('dice',21)}<span>Случайная игра</span></button>`}</div>
 ${topicCards(g,subset,mode)}</section>`}).join('');
 return html||`<div class="empty"><h3>Такой темы пока нет</h3><p>Попробуй «ударения», «НЕ» или номер от 1 до 27.</p><button class="btn soft" data-do="resetSearch">Сбросить поиск</button></div>`
}
const revealObserver=new IntersectionObserver(entries=>{
 for(const x of entries)if(x.isIntersecting){x.target.classList.add('entered');revealObserver.unobserve(x.target)}
},{rootMargin:'0px 0px 35px 0px'});
function reveal(){
 revealObserver.disconnect();
 if(quiet.matches)return;
 document.querySelectorAll('.tile,.band,.mode,.gamecover,.line').forEach((el,i)=>{
  el.style.setProperty('--delay',(i%3)*50+'ms');revealObserver.observe(el)
 })
}
function home(){
 app.innerHTML=`<section class="hero"><div class="copy"><h1>ЕГЭ по русскому<br><em>в формате игр</em></h1><p>Выбирай тему, играй и разбирай ошибки.</p>
 <button data-do="random" class="btn yellow">${icon('dice',23)}Случайная игра</button><button id="effects" role="switch" aria-label="Звук кубиков"></button></div><div class="orbit"></div>${mascot()}</section>
 <section class="under"><div class="row catalog-head"><h2>Разделы ЕГЭ</h2><span class="topic-count">47 тем</span>${search()}</div><div id="catalog-body"></div></section>`;
 effectState();
 const input=$('.search input');
 function refresh(){
   $('#catalog-body').innerHTML=(searchText.trim()?'':groupCards()+featureRow())+`<div class="shelves">${shelves(filterTopics())}</div>`;reveal()
 }
 input.oninput=()=>{searchText=input.value;refresh()};refresh()
}

function rulePanel(t){return `<details class="rule"><summary>${icon('book')}Вспомнить правило ${icon('next',17)}</summary><p>${esc(t.rule)}</p></details>`}
const shareButton=(hash,label='')=>`<button class="share" data-copy="${hash}" title="Скопировать ссылку" aria-label="Скопировать ссылку${label?' на игру «'+esc(label)+'»':''}">${icon('link',20)}<span>Скопировать ссылку</span></button>`;

function cover(m){return `<div class="cover cover-${m.i} ${m.i>=6?'arcCover':''}"  aria-hidden="true"><div class="view"></div><b></b><i></i></div>`}
function gameShelf(t){
 return `<div class="games">${(t?preferred(t):lineup).map(m=>{
 const eligible=topics.filter(row=>fits(row,m));
 const where=t?path(t,m):eligible.length===1?path(eligible[0],m):'#catalog/'+m.id;
 const best=t&&stats[where];
 return `<article class="mode mode-${m.id}"><a class="mode-top" href="${where}">${cover(m)}<div><h3>${m.title}</h3>${best?`<span class="best">Рекорд ${best.best}%</span>`:''}</div></a>
 <p>${t?playNote(t,m):m.short}</p>${!t?'<div class="for4">'+(eligible.length===47?'Все 47 тем':'ЕГЭ № '+[...new Set(eligible.map(u=>u.n))].join(', '))+'</div>':''}<div class="mode-actions"><a href="${where}" class="btn small">${icon('play',16)}${t||eligible.length===1?'Играть':'Выбрать тему'}</a>${shareButton(where,m.title)}</div></article>`
 }).join('')}</div>`;
}
function topicScreen(t){
 const g=getGroup(t);
 app.innerHTML=`${back('#section/'+g.id,g.title)}<div class="title-line"><span class="number c${g.i}">№ ${t.n}</span><h1>${esc(t.title)}</h1></div>${rulePanel(t)}
 <div class="row catalog-head"><h2>Выбери игру</h2>${shareButton('#topic/'+t.id,t.title)}</div>${gameShelf(t)}`;reveal()
}
function catalog(m){
 if(!m){app.innerHTML=`<div class="row catalogue-title"><h1>Каталог игр</h1><a href="#links" class="btn soft small">${icon('link',18)}Все ссылки</a></div><p class="sub">16 игр для подготовки к ЕГЭ. Под каждой игрой указаны подходящие задания.</p>${gameShelf()}`;reveal();return}
 app.innerHTML=`${back('#catalog','Все игры')}<div class="chosen-mode">${cover(m)}<div><h1>${m.title}</h1><p>${m.desc}</p></div></div>
 <div class="row catalog-head"><h2>Выбери тему</h2>${search()}</div><div id="shelf-filter"></div>`;
 const input=$('.search input');
 input.oninput=()=>{searchText=input.value;$('#shelf-filter').innerHTML=shelves(filterTopics(),m);reveal()};input.oninput()
}
function links(){
 app.innerHTML=`<div class="row catalogue-title"><h1>Ссылки на игры</h1><button data-do="copyHome" class="btn soft small">${icon('link',18)}Русский язык Сергей Шпак</button></div>
 <p class="sub">Нажмите на игру, чтобы скопировать ссылку для ученика.</p>
 <div class="dir-tools">${search()}<select aria-label="Отфильтровать по разделу" id="groupFilter"><option value="">Все разделы</option>${groups.map(g=>`<option value="${g.id}">${g.title}</option>`).join('')}</select>
 <select aria-label="Отфильтровать по игре" id="gameFilter"><option value="">Все игры</option>${lineup.map(m=>`<option value="${m.id}">${m.title}</option>`).join('')}</select>
 <button data-do="copyAll" class="btn small">${icon('link',18)}<span>Скопировать всё</span></button></div>
 <div class="directory"></div>`;
 const input=$('.search input'), group=$('#groupFilter'), mode=$('#gameFilter');
 function refresh(){
   searchText=input.value;
   const ms=lineup.filter(m=>!mode.value||m.id===mode.value);
   const list=filterTopics().filter(t=>(!group.value||getGroup(t).id===group.value)&&ms.some(m=>fits(t,m)));
   const choices=t=>preferred(t).filter(m=>ms.includes(m));
   $('[data-do="copyAll"]').disabled=!list.length;
   $('[data-do="copyAll"] span').textContent=`Скопировать всё (${list.reduce((n,t)=>n+choices(t).length,0)})`;
   $('.directory').innerHTML=list.length?list.map(t=>`<article class="line c${getGroup(t).i}">
    <div class="line-heading"><a class="name" href="#topic/${t.id}"><span class="number">№ ${t.n}</span><h3>${esc(t.title)}</h3></a><button data-copy="#topic/${t.id}" class="light">${icon('link',17)}На тему</button></div>
    <div class="links">${choices(t).map(m=>`<button data-copy="${path(t,m)}" aria-label="Скопировать ссылку — ${esc(t.title)}, ${m.title}">${cover(m)}<span>${icon('link',15)}${m.title}</span></button>`).join('')}</div></article>`).join(''):'<div class="empty"><h3>По этим условиям ничего не найдено</h3><p>Попробуйте другой запрос или выберите все разделы.</p><button class="btn soft small" data-do="resetSearch">Сбросить фильтры</button></div>';
   reveal();
 }
 input.oninput=group.onchange=mode.onchange=refresh;refresh()
}
function copyAll(){
 const items=[...document.querySelectorAll('.links [data-copy]')];
 const result=items.map(btn=>{const [,id,mode]=btn.dataset.copy.split('/'),t=topicBy(id);return `№ ${t.n} · ${t.title} — ${modeBy(mode).title}\n${base+btn.dataset.copy}`}).join('\n\n');
 copyValue(result,`Скопировано ${count(items.length,['ссылка','ссылки','ссылок'])}`)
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
 const hint=t.q.some(q=>canPlace(t,q))&&['grid','life'].includes(m.id)?'<p class="hint">Нажимай на номера в тексте, затем проверяй ответ.</p>':'';
 app.innerHTML=`<div class="arena"><div class="toolbar">${back('#topic/'+t.id,'К выбору игры')}${shareButton(roundLink(t,m))}</div>
 <section class="intro panel">${cover(m)}<h1>${m.title}</h1><strong>№ ${t.n} · ${esc(t.title)}</strong><p>${playNote(t,m,true)}</p>${hint}${deckPicker(t,m)}
 <button data-do="start" class="btn">${icon('play',18)}Начать игру</button></section>${rulePanel(t)}</div>`;
}

function start(t,m,review=null){
 if(custom(t,m)){launch(t,m,review);return}
 clearInterval(timer);

 const type=review?'review':m.id;
 game={t,m,type,qs:shuffle(review||t.q),total:0,good:0,miss:new Set(),lives:3,index:0,round:0,locked:false,board:Array(9).fill(''),selected:null,stage:'playing',last:null};
 app.innerHTML=`<div class="arena playing play-${m.id}"><div class="toolbar"><button data-do="leave" class="light">${icon('close',18)}Выйти</button>${shareButton(path(t,m))}</div><div class="game-name"><h2>${review?'Работа над ошибками':m.title}</h2><span>№ ${t.n} · ${esc(t.title)}</span></div><div id="status"></div><div id="field"></div>${type==='speed'?'':rulePanel(t)}</div>`;
 if(type==='speed'){
  game.deadline=Date.now()+speedLimit(t)*1000;
  timer=setInterval(()=>{if(!game||game.stage!=='playing')return;
    if(Date.now()>=game.deadline){finish('Время вышло');return}
    const e=$('#clock');if(e)e.textContent=secs()+' с'
  },120)
 }
 if(type==='pairs')preparePairs();else if(type==='audit')audit();else if(type==='grid')board();else question();
 window.scrollTo(0,0);
}
function secs(){return Math.max(0,Math.ceil((game.deadline-Date.now())/1000))}
function race(){
 return `<div class="speedway" aria-hidden="true"><svg viewBox="0 0 86 40" class="racer" width="64" height="30">
 <path d="M4 23H19M10 16H22M15 29H21" stroke="#ff8743" stroke-width="3" stroke-linecap="round"/>
 <path d="M22 29L20 17L29 15L38 7Q49 3 60 7L69 16Q82 18 83 25L82 30Q48 36 22 29Z" fill="#ec3947" stroke="#ab2442" stroke-width="2.5"/>
 <path d="M34 16L41 9L49 8V16ZM52 8L59 10L65 16H52Z" fill="#c1f2ff" stroke="#3a2c5e" stroke-width="1.7"/>
 <path d="M45 25H59" stroke="white" stroke-width="3"/><path d="M75 20H80V23H75Z" fill="yellow"/>
 <g fill="#f5f2ff" stroke="#2b2148" stroke-width="4.5"><circle cx="33" cy="31" r="6"/><circle cx="70" cy="31" r="6"/></g>
 </svg></div>`
}
function status(){
 const g=game,ty=g.type;
 const max=ty==='pairs'?6:ty==='audit'?9:ty==='grid'?9:g.qs.length;
 const done=ty==='pairs'?g.round*3+g.done.size:g.total;
 const percent=done*100/max;
 const start=g.percent||0;g.percent=percent;
 let right=`${g.good} из ${g.total} верно`;
 let left=`Вопрос ${Math.min(g.index+1,max)} из ${max}`;
 if(ty==='life'){
   right=[0,1,2].map(i=>`<span class="${g.lives<i+1?'empty-heart':'life-heart'} ${g.shownLives!=null&&i===Math.min(g.shownLives,g.lives)&&g.shownLives!==g.lives?'changed':''}">${icon('heart',20)}</span>`).join('');
   g.shownLives=g.lives
 }
 if(ty==='pairs'||ty==='audit')left='Раунд '+(g.round+1)+' из '+(ty==='pairs'?2:3);
 if(ty==='speed')right=`${icon('clock',18)} <span id="clock">${secs()} с</span>`;
 if(ty==='grid')left='Ты играешь за крестики';
 $('#status').innerHTML=`<div class="row"><strong>${left}</strong><span aria-label="${ty==='life'?'Осталось жизней '+g.lives:'Результат'}">${right}</span></div>
 ${ty==='grid'?'':`<div class="distance" style="--start:${start}%;--end:${percent}%">${ty==='speed'?race():''}<div class="bar"><i></i></div></div>`}`
}
function record(q,ok){
 game.total++;game.streak=ok?(game.streak||0)+1:0;
 if(ok)game.good++;else game.miss.add(q);
}
function question(){
 const g=game,q=g.qs[g.index];if(!q){finish();return}
 g.locked=false;status();
 const bool=g.type==='swipe';
 g.showId=bool?pick([1,1,2,4]):0;
 if(!bool && g.type!=='speed' && canPlace(g.t,q)){place(q);return}
 const options=bool?[2,1]:shuffle([1,2,4]);
 $('#field').innerHTML=`<section class="panel question">
 ${g.type==='grid'?`<div class="target">Ход в клетку ${g.cell+1}</div>`:''}
 ${g.type==='speed'&&g.last?`<div class="speed-last ${g.last[0]?'yes':'no'}">${g.last[0]?'Верно! +5 секунд':'Верный ответ — '+esc(g.last[1])}</div>`:''}
 <div id="prompt" class="${bool?'swipe':''}"><h3>${esc(q[0])}</h3>${bool?`<div class="proposed"><small>Предложенный ответ</small><b>${esc(q[g.showId])}</b></div>`:''}</div>
 <div class="answers ${bool?'verdict':''} ${!bool&&Math.max(q[1].length,q[2].length,q[4].length)>17?'long':''}">${options.map((id,i)=>`<button class="answer" data-answer="${id}">${bool?icon(id===1?'ok':'close',20):`<kbd>${i+1}</kbd>`}<span>${bool?(id===1?'Верю':'Не верю'):esc(q[id])}</span></button>`).join('')}</div><div id="feedback" aria-live="polite"></div></section>`;
 if(bool){
   const el=$('#prompt');let origin=null;
   el.onpointerdown=e=>{if(!g.locked){origin=e.clientX;el.setPointerCapture(e.pointerId)}};
   el.onpointermove=e=>{if(origin!==null){el.classList.toggle('right',e.clientX-origin>40);el.classList.toggle('left',e.clientX-origin<-40);el.style.transform=`translateX(${Math.max(-85,Math.min(85,e.clientX-origin))}px) rotate(${(e.clientX-origin)*.033}deg)`}};
   el.onpointercancel=()=>{origin=null;el.classList.remove('right','left');el.style.transform=''};
   el.onpointerup=e=>{if(origin===null)return;const dist=e.clientX-origin;origin=null;el.classList.remove('right','left');el.style.transform='';if(Math.abs(dist)>55)answer(dist>0?1:2)};
 }
}
function feedback(q,ok){return `<div class="feedback ${ok?'yes':'no'}"><strong>${icon(ok?'ok':'close',20)}${ok?'Верно!':'Верный ответ — '+esc(q[1])}</strong><p>${esc(q[3])}</p></div>`}
function nextBtn(last=false){return `<button class="btn small next" data-do="next">${last?'К результату':'Дальше'} ${icon('arrow',19)}</button>`}
function answer(id){
 const g=game;if(!g||g.stage!=='playing'||g.locked)return;
 if(g.type==='speed'&&Date.now()>=g.deadline){finish('Время вышло');return}
 g.locked=true;
 let q=g.qs[g.index],correct=g.showId>1?2:1, ok=id===correct;
 record(q,ok);
 if(g.type==='life'&&!ok)g.lives--;
 if(g.type==='life'&&ok&&g.streak===3&&g.lives<3){g.lives++;g.streak=0;toast('Три подряд! Жизнь восстановлена')}
 if(g.type==='speed'){
  if(ok)g.deadline+=5000;g.last=[ok,q[1]];g.index++;if($('#field').getBoundingClientRect().top<$('header').offsetHeight+90){const y=$('.game-name').getBoundingClientRect().bottom;window.scrollBy(0,y-$('header').offsetHeight+4)}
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
 if($('#field')?.getBoundingClientRect().top<$('header').offsetHeight+14)$('#status').scrollIntoView({block:'start'})
}
function preparePairs(){
 const g=game,answers=new Set();g.matches=[];g.locked=false;g.selected=null;g.done=new Set();
 const pool=g.round?[...g.qs.filter(q=>!g.matchesPrev.includes(q)),...g.matchesPrev]:g.qs;
 for(const q of pool){
  if(answers.has(q[1]))continue;
  g.matches.push(q);answers.add(q[1]);if(answers.size===3)break;
 }
 g.matchesPrev=g.matches;do{g.order=shuffle([0,1,2])}while(g.order.every((x,i)=>x===i));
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
 if(ok){const first=$(`[data-from="${i}"]`);first.disabled=true;first.dataset.match=btn.dataset.match=g.done.size;first.classList.add('correct');btn.classList.add('correct')}
 document.querySelectorAll('[data-to]').forEach(b=>b.disabled=true);
 g.selected=null;g.locked=g.done.size===3;
 $('#feedback').innerHTML=(ok?feedback(q,true):`<div class="feedback no">Пара не совпала. Попробуй ещё раз.</div>`)+(g.locked?nextBtn(g.round===1):'');
 status();if(g.locked)revealNext()
}
function audit(){
 const g=game;g.locked=false;
 g.wrong=shuffle([0,1,2]).slice(0,pick([1,2]));g.batch=g.qs.slice(g.round*3,g.round*3+3);status();
 $('#field').innerHTML=`<section class="panel puzzle"><h3>Где допущены ошибки?</h3><p>Отметь одну или две карточки.</p>
 <div class="checks">${g.batch.map((q,i)=>`<button aria-pressed="false" data-audit="${i}"><i></i><span>${esc(q[0])}<b>Ответ — ${esc(q[g.wrong.includes(i)?pick([2,4]):1])}</b></span></button>`).join('')}</div>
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
 $('#feedback').innerHTML=`<p>Верно проверено ${count} из 3</p>`+nextBtn(g.round===2);status();$('.puzzle').scrollIntoView({block:'start'})
}
const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function won(mark){return lines.find(row=>row.every(i=>game.board[i]===mark))}
function board(result=''){
 const g=game;g.locked=!!result;status();
 const line=won('X')||won('O')||[];if($('#status').getBoundingClientRect().top<0)$('#status').scrollIntoView();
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
 // Resolve only legacy invitations and game bookmarks from before the split.
 const legacy=location.hash;
 if (/^#(?:arcade|duo|group)$/.test(legacy) ||
     /^#play\/(?:race|rail|peak|boat|evolution|fleet|armor|space|live|quick|team)(?:\/[a-z0-9-]+){0,2}\/?$/i.test(legacy) ||
     /^#join\/\d{7}$/.test(legacy)) {
   location.replace('https://shark112473-max.github.io/revizor-live/'+legacy+(legacy.startsWith('#join/')?'/legacy':''));
   return
 }
 clearTimeout(toastId);$('#toast').classList.remove('show');
 clearInterval(timer);game=null;stopRoll();revealObserver.disconnect();
 if(dialog.open)dialog.close();
 let [page,id,mode]=location.hash.slice(1).split('/');
 if(page==='teacher'){history.replaceState(null,'','#contact');page='contact'}
 const t=topicBy(id),m=modeBy(mode),g=groups.find(s=>s.id===id);
 searchText='';
 const active=['progress','links','catalog'].includes(page)?page:page==='game'?'catalog':'games';
 document.querySelectorAll('[data-nav]').forEach(el=>{const match=el.dataset.nav===active;el.classList.toggle('active',match);if(match)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')});
 if(page==='game'&&t&&m&&fits(t,m))intro(t,m);
 else if(page==='game'&&m)catalog(m);
 else if(page==='topic'&&t)topicScreen(t);
 else if(page==='links')links();
 else if(page==='catalog')catalog(modeBy(id));
 else if(page==='progress')progress();
 else home();
 document.title=page==='game'&&t&&m?`${m.title} · ${t.title} — Ревизор`:page==='topic'&&t?`${t.title} — Ревизор`:page==='links'?'Ссылки на игры — Ревизор':page==='catalog'?'Каталог игр — Ревизор':'Ревизор — игры для подготовки к ЕГЭ по русскому языку';
 app.focus({preventScroll:true});
 const target=page==='section'&&g?$('#s-'+g.id):page==='all'?$('.shelves'):page==='contact'?$('#contact'):null;
 if(target)target.scrollIntoView({behavior:quiet.matches?'instant':'smooth',block:'start'});
 else window.scrollTo(0,0);
 checkTop()
}
addEventListener('hashchange',route);
if('scrollRestoration'in history)history.scrollRestoration='manual';
document.addEventListener('click',async e=>{
 const btn=e.target.closest('button,a');if(!btn||btn.disabled)return;
 const d=btn.dataset;
 if(btn.id==='effects'){fxEnabled=!fxEnabled;save('dice',fxEnabled);effectState();toast(fxEnabled?'Звук кубиков включён':'Звук кубиков выключен');return}
 if(btn.hash&&btn.hash===location.hash&&btn.origin===location.origin){e.preventDefault();route();return}
 if(d.copy){if(await copyLink(d.copy)){btn.classList.add('copied');setTimeout(()=>btn.classList.remove('copied'),1400)}return}
 if(d.arc){act4(d.arc,+d.k);return}
 if(d.pos){togglePos(btn);return}
 if(d.answer){answer(+d.answer);return}
 if(d.from!=null||d.to!=null){pairClick(btn);return}
 if(d.audit!=null){
   const pressed=btn.classList.toggle('chosen');
   btn.setAttribute('aria-pressed',pressed);
   const n=document.querySelectorAll('[data-audit].chosen').length;
   if(n>2){btn.classList.remove('chosen');btn.setAttribute('aria-pressed',false);toast('В раунде не больше двух ошибок')}
   $('[data-do="check"]').disabled=n===0;return
 }
 if(d.cell!=null&&game&&!game.locked){game.cell=+d.cell;question();if($('#status').getBoundingClientRect().top<85)$('#status').scrollIntoView();return}
 const [,id,mode]=location.hash.split('/');
 switch(d.do){
 case 'close':dialog.close();break;
 case 'copyHome':copyHome();break;
 case 'copyAll':copyAll();break;
 case 'submitSlots':submitSlots();break;
 case 'resetSearch':if($('#groupFilter')){$('#groupFilter').value='';$('#gameFilter').value=''}$('.search input').value='';$('.search input').oninput();break;
 case 'random':throwDice(d.group);break;
 case 'start':start(topicBy(id),modeBy(mode));checkTop();break;
 case 'retry':start(game.t,game.m,[...game.miss]);break;
 case 'next':advance();break;
 case 'check':checkAudit();break;
 case 'showResult':finish(game.boardResult);break;
 case 'leave':if(game.saved){location.hash='#topic/'+game.t.id;break}modal('Выйти из игры?',`<p>Эта партия не сохранится.${game.type==='speed'?' Таймер продолжает идти.':''}</p><div class="result-actions"><button class="btn" data-do="close">Продолжить</button><a class="light" href="#topic/${game.t.id}">Выйти</a></div>`);break
 }
});
document.addEventListener('keydown',e=>{
 if(game?.arcade||e.repeat||e.ctrlKey||e.metaKey||e.altKey||dialog.open||game?.stage!=='playing')return;
 if(/^[1-9]$/.test(e.key)&&$('[data-pos]')){togglePos($(`[data-pos="${e.key}"]`));return}
 const idx=['1','ArrowLeft'].includes(e.key)?0:['2','ArrowRight'].includes(e.key)?1:e.key==='3'?2:null;
 if(idx!=null)document.querySelectorAll('[data-answer]')[idx]?.click();
 if(e.key==='Enter'&&$('.next')&&(!e.target.closest('button,a,summary')||e.target.disabled)){e.preventDefault();$('.next').click()}
});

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



const toss=$('#toss'),clatter=$('#clatter');
let roll=null,landing,travel;
function effectState(){
 const effect=$('#effects');if(!effect)return;
 effect.setAttribute('aria-checked',String(fxEnabled));
 effect.title=fxEnabled?'Выключить звук кубиков':'Включить звук кубиков';
 effect.innerHTML=`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" aria-hidden="true"><path d="M3 9h4l5-5v16l-5-5H3Z"/>${fxEnabled?'<path d="M16 8q4 4 0 8M19 4q7 8 0 16"/>':'<path d="m16 9 6 6m0-6-6 6"/>'}</svg>`
}
function die(face,side){
 const faceRot=[[0,0],[0,90],[90,0],[-90,0],[0,-90],[0,180]],dots=[[5],[1,9],[1,5,9],[1,3,7,9],[1,3,5,7,9],[1,3,4,6,7,9]];
 const [rx,ry]=faceRot[face-1];
 return `<div class="run die${side}" role="img" aria-label="Выпало ${face}"><div class="shade"></div><div class="impact"></div><div class="vault"><div class="turn"><div class="cube" style="--rx:${-rx}deg;--ry:${-ry}deg">
 ${faceRot.map(([x,y],i)=>`<div class="core" style="transform:rotateX(${x}deg) rotateY(${y}deg) translateZ(calc(var(--edge) * .45))"></div><div class="face" style="transform:rotateX(${x}deg) rotateY(${y}deg) translateZ(calc(var(--edge) * .5))">${dots[i].map(n=>`<i style="grid-column:${(n-1)%3+1};grid-row:${Math.ceil(n/3)}"></i>`).join('')}</div>`).join('')}</div></div></div></div>`
}
function stopRoll(){
 clearTimeout(landing);clearTimeout(travel);roll=null;
 if(toss.open)toss.close();
 clatter.pause();clatter.currentTime=0;
}
function revealRoll(){
 if(!roll)return;
 toss.classList.add('landed');$('#pick-title').textContent=roll.m.title;
 $('#pick-topic').textContent=`${roll.g.title} · № ${roll.t.n} · ${roll.t.title}`;
 $('#skip').textContent='К игре';
}
function goRoll(){
 if(!roll)return;
 const next=path(roll.t,roll.m);stopRoll();location.hash=next
}
function throwDice(id){
 if(roll)return;
 const g=groups.find(g=>g.id===id)||pick(groups);
 const pool=id?g.topics.filter(t=>filterTopics().includes(t)):g.topics;
 const t=pick(pool.length?pool:g.topics),deck=sample(preferred(t),6),slot=Math.floor(Math.random()*6),m=deck[slot];
 roll={g,m,t};
 toss.className='toss';
 toss.innerHTML=`<button class="x-roll" aria-label="Отменить бросок">${icon('close')}</button>
 <div class="glints" aria-hidden="true">${Array.from({length:10},(_,i)=>`<i style="--theta:${i*36}deg;--dt:${i%3*65}ms"></i>`).join('')}</div><div class="table">${die(g.i+1,0)}${die(slot+1,1)}</div>
 <div class="pick-info" aria-live="polite"><h2 id="pick-title">Бросаем кубики…</h2><p id="pick-topic">Первый кубик — раздел, второй — игра</p></div>
 <button id="skip">${quiet.matches?'К игре':'Пропустить анимацию'}</button>`;
 toss.showModal();$('#skip').onclick=goRoll;$('.x-roll').onclick=stopRoll;
 if(fxEnabled){clatter.currentTime=0;clatter.volume=.65;clatter.play().catch(()=>toast('Не удалось воспроизвести звук кубиков'))}
 if(quiet.matches)revealRoll();else landing=setTimeout(revealRoll,1320);
 travel=setTimeout(goRoll,quiet.matches?1300:2750)
}
toss.addEventListener('cancel',stopRoll);



function canPlace(t,q){
 if(!q||t.n<9||t.n>20||!/^\d+(, \d+)*$/.test(q[1]))return false;
 const marks=Array.from(q[0].matchAll(/\((\d+)\)/g),m=>m[1]);
 return marks.length>=3&&q[1].split(', ').every(n=>marks.includes(n))
}
function place(q){
 const g=game,punct=g.t.n>=16;
 const body=esc(q[0]).replace(/\((\d+)\)/g,(_,n)=>`<button data-pos="${n}" aria-label="Позиция ${n}" aria-pressed="false"><i>${n}</i></button>`);
 $('#field').innerHTML=`<section class="panel question"><div class="slot-tip">${g.type==='grid'?`Клетка ${g.cell+1} · `:''}${punct?'Нажми на номера, чтобы поставить запятые':'Отметь все подходящие номера'}</div>
 <div id="prompt" class="slots ${punct?'commas':''}">${body}</div>
 <div class="slot-actions"><span id="selection" aria-live="polite">Варианты не выбраны</span><button data-do="submitSlots" disabled class="btn small">Проверить ${icon('ok',18)}</button></div><div id="feedback" aria-live="polite"></div></section>`
}
function picked(){return Array.from(document.querySelectorAll('[data-pos][aria-pressed="true"]'),x=>x.dataset.pos).sort((a,b)=>a-b).join(', ')}
function togglePos(btn){
 if(!btn||!game||game.locked||btn.disabled)return;
 btn.setAttribute('aria-pressed',btn.getAttribute('aria-pressed')==='true'?'false':'true');
 const choices=picked();$('#selection').textContent=choices?'Выбрано — '+choices:'Варианты не выбраны';
 $('[data-do="submitSlots"]').disabled=!choices
}
function submitSlots(){
 const g=game;if(!g||g.locked||!picked())return;
 const q=g.qs[g.index],key=q[1],given=picked();
 for(const btn of document.querySelectorAll('[data-pos]')){
  btn.disabled=true;
  const required=key.split(', ').includes(btn.dataset.pos);
  if(required)btn.classList.add('correct');
  else if(btn.getAttribute('aria-pressed')==='true')btn.classList.add('wrong');
 }
 $('[data-do="submitSlots"]').disabled=true;
 answer(key===given?1:2)
}




const packs={
 'root-check':['ao','А','О'],'root-shift':['alternating','А','О'],
 'prefix-meaning':['prefix','ПРЕ','ПРИ'],'prefix-letters':['zs','З','С'],
 'suffix-noun':['suffix','Е','И'],'suffix-verb':['verb','О','Ы'],
 'verb-endings':['ending','Е','И'],'participle-vowels':['participle','У / Ю','А / Я'],
 'ne-words':['neg','Слитно','Раздельно'],'ne-ni':['particles','НЕ','НИ'],
 'joined-unions':['together','Слитно','Раздельно'],'joined-hyphen':['hyphen','Через дефис','Раздельно'],
 'nn-adjectives':['nn','Н','НН'],'nn-participles':['nnVerb','Н','НН']
};
const extras=[
 ['pulse','Ударная волна','Выбери ударную гласную в слове.','Коснись гласной, на которую падает ударение. За каждый точный ответ загорается деление звуковой волны. Собери серию из десяти попаданий.',t=>t.n===4],
 ['shelves','По полочкам','Разложи слова по трём типам корней.','Распредели шесть карточек по типу выделенной гласной. Перетащи слово на полку или нажми на слово и на нужную полку. До проверки слово можно вернуть.',t=>t.n===9],
 ['drift','Буквенный дрифт','Отправляй слова на нужную полосу.','Посмотри на пропуск и выбери одну из двух полос. Проведи карточку влево или вправо, нажми на кнопку либо используй стрелки. Сколько слов подряд получится написать верно?',t=>!!packs[t.id]],
 ['five','Одна из пяти','Найди ошибку и впиши верную форму.','В каждом раунде пять строк. Только в одной неверно образована выделенная форма. Нажми на неё и напиши исправленное слово без остальной фразы.',t=>t.n===7],
 ['press','Печать редактора','Проверь шесть форм и поставь печати.','Выбери печать «Норма» или «Ошибка» и отметь все подходящие карточки. Сменить печать можно в любой момент. Проверь весь лист, чтобы увидеть исправления.',t=>t.n===7],
 ['comma','Мастер запятых','Расставь запятые без подсказок и номеров.','Нажимай на слова, после которых нужна запятая. Повторное нажатие убирает знак. Проверка покажет лишние и пропущенные запятые.',t=>t.n>=16&&t.n<=20],
 ['memo','Двойники','Запомни карты и открой пары по смыслу.','Открывай по две карты. Найди термин для каждого примера. При промахе посмотри на обе карты и закрой их. В зачёт идут пары, открытые без промаха. После игры можно повторить сложные раунды.',t=>t.n===22],
 ['vault','Код сейфа','Подбери трёхзначный код по заданиям.','Три замка, три задания. Номер ответа становится цифрой кода. Переключайся между замками и меняй цифры до проверки. На каждый сейф есть две попытки. В зачёт идёт первая.',()=>true],
 ['odd','Лишний кристалл','Вычисли слово, которое пишется иначе.','У трёх кристаллов одно написание, у четвёртого — другое. Найди исключение из ряда и укажи, что нужно на месте пропуска.',t=>!!packs[t.id]],
 ['tower','Башня знаний','Строй башню и выбирай, когда закрепить этажи.','Верный ответ даёт этаж. После каждого успеха можно закрепить этажи или продолжить серию с растущим бонусом. Ошибка сносит все незакреплённые этажи. Построй как можно выше за десять ходов.',()=>true]
].map(([id,title,short,desc,allows],i)=>({id,title,short,desc,allows,i:i+6}));
modes.push(...extras);
const fits=(t,m)=>!m.allows||m.allows(t);
const specialPair=(t,m)=>m.id==='pairs'&&(t.n===4||t.n===22);
const custom=(t,m)=>m.i>=6||specialPair(t,m);
const preferred=t=>[...extras.filter(m=>fits(t,m)&&m.i!==13&&m.i!==15),...modes.slice(0,6),modeBy('vault'),modeBy('tower')].sort((a,b)=>Number(specialPair(t,b)&&t.n===22)-Number(specialPair(t,a)&&t.n===22));
const lineup=[...extras,...modes.slice(0,6)];
function deckOption(t,m){
 const opt=location.hash.split('/')[3];
 return t.id==='root-shift'&&['drift','odd'].includes(m.id)&&['ao','ei'].includes(opt)?opt:''
}
function roundLink(t,m){
 const opt=deckOption(t,m);
 return path(t,m)+(opt?'/'+opt:'')
}
function deckPicker(t,m){
 if(t.id!=='root-shift'||!['drift','odd'].includes(m.id))return '';
 const choice=deckOption(t,m);
 return '<div class="options4" aria-label="Чередование гласных">'+[['ao','А или О'],['ei','Е или И'],['','Вперемешку']].map(([key,label])=>'<a href="'+path(t,m)+(key?'/'+key:'')+'" '+(key===choice?'aria-current="true"':'')+'>'+label+'</a>').join('')+'</div>'
}
function pairNote(t,full=false){
 return t.n===22?(full?'Соедини каждый термин слева с подходящим примером справа. Чтобы изменить пару, снова выбери термин и укажи другой пример. Сверь все три пары одновременно.':'Соедини приём с примером его употребления.'):(full?'На какую по счёту гласную падает ударение? Соедини каждое слово с номером ударного слога. Считай от начала слова.':'Соедини слово с номером ударного слога.')
}
function playNote(t,m,full=false){
 if(specialPair(t,m))return pairNote(t,full);
 if(m.id==='drift'||m.id==='odd'){
  const [,a,b]=packs[t.id];return (t.id==='root-shift'?({ao:'А или О',ei:'Е или И'}[deckOption(t,m)]||'А или О, Е или И'):a+' или '+(b.length>3?b.toLowerCase():b))+'? '+(full?m.desc:m.short)
 }
 return full?brief(t,m):m.short
}




const sample=(a,n)=>shuffle(a).slice(0,n);
const groupByN=(arr,n)=>Array.from({length:Math.floor(arr.length/n)},(_,i)=>arr.slice(i*n,i*n+n));
const letterVowel=/[аеёиоуыэюя]/i;
const accented=/[АЕИОУЫЭЮЯ]/;
const cleanWord=s=>s.replace(/[\[\]]/g,'');
const markWord=s=>esc(s).replace(/\[([^\]]+)\]/g,'<b>$1</b>');
const correction=(row,wrong)=>wrong?row[0]:row[0].replace(/\[[^\]]+\]/,`[${row[1]}]`);
const eqWord=s=>s.trim().toLowerCase().replace(/ё/g,'е').normalize('NFC');
const rootNames=['Проверяемая','Непроверяемая','Чередование'];
function masked(text,key){
 return text.replace(/\[([^\]]+)\]/,(_,a)=>{
  if(key==='neg')return '(не)';
  if(key==='together'){
   const full=a.replace(/\s/g,'');
   const first=/^что/i.test(full)?3:/^при/i.test(full)?3:/^и/i.test(full)?1:/^так/i.test(full)?3:2;
   return '('+full.slice(0,first)+')'+full.slice(first)
  }
  return '…'
 })
}
function soundGroups(t){
 const list=lessonData.stress[t.id].filter(([s])=>s.match(/[аеёиоуыэюя]/gi).length>=3);
 const bins=[1,2,3].map(n=>shuffle(list.filter(([s])=>s.match(/[аеёиоуыэюя]/gi).findIndex(c=>accented.test(c))===n-1)));
 const seen=new Set();
 return Array.from({length:3},()=>bins.map((pool,i)=>{
   const [s,why]=pool.find(item=>!seen.has(item))||pick(pool);seen.add(pool.find(p=>p[0]===s));
   return [s.toLowerCase(),`${i+1}-й слог`,s+'. '+why]
 }))
}
function wordsFor(t,odd){
 const group=deckOption(t,modeBy(odd?'odd':'drift'));
 const list=t.id==='root-shift'?[packs[t.id],['ei','Е','И']].filter((_,i)=>!group||i===Number(group==='ei')):[packs[t.id]];
 return shuffle(list.flatMap(([key,a,b])=>{
  const deck=lessonData.ortho[key],labels=[a,b];
  if(!odd)return sample(deck,12/list.length).map(row=>({key,row,labels}));
  const sets=[0,1].map(i=>shuffle(deck.filter(row=>row[1]===i)));
  return shuffle([0,1,0,1]).slice(0,4/list.length).map(out=>{
   const rows=shuffle([sets[out].pop(),...sets[1-out].splice(0,3)]);
   return {key,rows,labels,out,answer:rows.findIndex(v=>v[1]===out)}
  })
 }))
}
function formsFor(t,stamp){
 const deck=lessonData.forms.filter(x=>t.id==='chislitelnye'?[2,3].includes(x[3]):true);
 if(stamp)return groupByN(sample(deck,18),6).map(rows=>{
  const bad=sample([0,1,2,3,4,5],pick([2,3,4]));
  return {rows,bad:rows.map((_,i)=>+bad.includes(i))}
 });
 const wrong=t.id==='chislitelnye'?sample(deck,5):shuffle([0,1,2,3,4].map(i=>pick(deck.filter(x=>x[3]===i))));
 const unused=shuffle(deck.filter(x=>!wrong.includes(x)));
 return wrong.map(item=>{
   if(unused.length<4)unused.push(...shuffle(deck.filter(x=>!wrong.includes(x)&&!unused.includes(x))));
   const rows=shuffle([item,...unused.splice(0,4)]);
   return {rows,answer:rows.indexOf(item)}
 })
}
function commaTask(q){
 const tokens=q[0].replace(/^Где нужны запятые\?\s*/,'').split(/\s+/);
 const words=[],places=[];
 for(const x of tokens){
  const match=x.match(/^\((\d+)\)$/);
  if(match){if(q[1].split(', ').includes(match[1]))places.push(words.length-1)}
  else words.push(x)
 }
 return {q,words,places}
}
function roundsFor(t,m){
 switch(m.id){
  case 'pulse':return sample(lessonData.stress[t.id],10).map(([word,why])=>({word,why,answer:word.search(accented)}));
  case 'shelves':{
   const bins=rootNames.map((_,i)=>sample(lessonData.ortho.roots.filter(r=>r[1]===i),6));
   return [0,1,2].map(i=>({rows:shuffle(bins.flatMap(b=>b.slice(i*2,i*2+2)))}))
  }
  case 'drift':case 'odd':return wordsFor(t,m.id==='odd');
  case 'five':case 'press':return formsFor(t,m.id==='press');
  case 'comma':return sample(t.q,6).map(commaTask);
  case 'pairs':case 'memo':{
   const source=lessonData.tropes[t.id];
   const data=t.n===4?soundGroups(t):m.id==='pairs'&&t.id==='tropy'&&!stats[path(t,m)]?[source[0],...sample(source.slice(1),2)]:sample(source,3);
   return data.map(rows=>({rows:shuffle(rows)}))
  }
  case 'vault':return groupByN(sample(t.q,9),3).map(rows=>({rows,opts:rows.map(()=>shuffle([1,2,4]))}));
  case 'tower':return shuffle(t.q).map(q=>({q,opts:shuffle([1,2,4])}))
 }
}
function launch(t,m,rounds){
 clearInterval(timer);
 game={t,m,type:rounds?'review':m.id,arcade:true,stage:'playing',rounds:rounds||roundsFor(t,m),index:0,good:0,total:0,tries:0,miss:new Set(),log:[],streak:0,secured:0,loose:0,mult:1};
 app.innerHTML=`<div class="arena playing arcade arc-${m.id}"><div class="toolbar"><button data-do="leave" class="light">${icon('close',18)}Выйти</button>${shareButton(roundLink(t,m))}</div>
 <div class="game-name"><h2>${rounds?'Работа над ошибками':m.title}</h2><span>№ ${t.n} · ${esc(t.title)}</span></div>
 <div id="status"></div><section id="field"></section>${rulePanel(t)}</div>`;
 beginRound();window.scrollTo(0,0)
}
function beginRound(){
 const g=game;
 if(g.index>=g.rounds.length){finishArcade();return}
 const r=g.rounds[g.index];g.round=r;g.locked=false;
 const s=g.state={pick:null,side:null,marks:[],chosen:new Set(),open:[],won:new Set(),wrong:new Set(),index:0,pass:0};
 if(g.m.id==='memo')s.deck=shuffle([0,1,2,3,4,5]);
 if(g.m.id==='pairs'){
   s.order=shuffle([0,1,2]);if(s.order.every((v,i)=>i===v))s.order=[2,0,1]
 }
 if(g.m.id==='press')s.pick=0;
 if(g.m.id==='shelves')s.pick=0;
 $('#field').innerHTML='<div class="panel activity"><div id="board4"></div><div id="verdict" aria-live="polite"></div></div>';
 meter();renderBoard();
 if($('#status').getBoundingClientRect().top<$('header').offsetHeight)$('#status').scrollIntoView({block:'start'})
}
function meter(){
 const g=game;
 const progress=g.index+Number(g.locked);
 $('#status').innerHTML=`<div class="row"><strong>Раунд ${g.index+1} из ${g.rounds.length}</strong><span>${g.m.id==='memo'?`Ходов ${g.tries} · `:''}${g.total?`${g.good} из ${g.total} верно`:'Вперёд!'}</span></div><div class="bar"><i style="--start:${g.index*100/g.rounds.length}%;--end:${progress*100/g.rounds.length}%"></i></div>`
}
const choice=(key,i,label,sel=false,cls='',attrs='')=>`<button type="button" class="pick4 ${cls}" data-arc="${key}" data-k="${i}" aria-pressed="${sel}" ${attrs}>${label}</button>`;
const cmd=(key,txt,disabled=false,cls='')=>`<button type="button" class="btn small ${cls}" data-arc="${key}" ${disabled?'disabled':''}>${txt}</button>`;
const row4=(ok,label,answer,why)=>({ok:!!ok,label,answer,why});
const how=text=>`<p class="how">${text}</p>`;
function complete(lines,customNext=''){
 const g=game;if(g.locked)return;
 g.locked=true;
 const hits=lines.filter(x=>x.ok).length;
 g.total+=lines.length;g.good+=hits;g.log.push(...lines);
 const ok=hits===lines.length;
 if(!ok)g.miss.add(g.round);
 g.streak=ok?g.streak+1:0;
 const map={shelves:'back4',pairs:'left',press:'stamp'};
 if(map[g.m.id])lines.forEach((v,i)=>{
  const el=$('[data-arc="'+map[g.m.id]+'"][data-k="'+i+'"]');
  el?.classList.add(v.ok?'correct':'wrong');
 });
 meter();$('#board4').querySelectorAll('button,input').forEach(x=>x.disabled=true);
 $('#verdict').innerHTML=`<div class="feedback ${ok?'yes':'no'}"><strong>${icon(ok?'ok':'close',20)}${g.m.id==='memo'&&lines.length>1?'Без промаха — '+hits+' из '+lines.length:lines.length>1?`Верно ${hits} из ${lines.length}`:ok?'Верно!':"Разберём ошибку"}${ok&&g.streak>1?' · Серия '+g.streak:''}</strong>
 ${lines.map(x=>`<div class="reason ${x.ok?'hit':'miss'}">${lines.length>1?icon(x.ok?'ok':'close',16):''}<div><b>${esc(x.answer)}</b><p>${esc(x.why)}</p></div></div>`).join('')}</div>
 <div class="next4">${customNext||cmd('proceed',g.index===g.rounds.length-1?'К результату':'Дальше '+icon('arrow',18))}</div>`;
 const v=$('#verdict');if(v.getBoundingClientRect().bottom>innerHeight-4){
  if(v.offsetHeight>innerHeight-$('header').offsetHeight-30)v.scrollIntoView({block:'start'});
  else v.scrollIntoView({block:'nearest'})
 }
}
function finishArcade(){
 const g=game;g.stage='result';g.locked=true;registerResult();
 const pct=Math.round(100*g.good/g.total);
 const subtitle=g.m.id==='tower'?`Высота башни — ${count(g.secured+g.loose,['этаж','этажа','этажей'])}`:g.m.id==='memo'?`Все пары собраны за ${count(g.tries,['ход','хода','ходов'])}`:g.m.id==='vault'?`Открыто сейфов — ${g.tries} из ${g.rounds.length}`:'';
 const wrong=g.log.filter(x=>!x.ok);
 $('#status').innerHTML='';
 $('#field').innerHTML=`<section class="panel result">${icon('trophy',50)}<h1>${pct===100?'Без ошибок!':pct>=70?'Отличный результат!':'Игра завершена'}</h1><p>Верно <b>${g.good} из ${g.total}</b> · ${pct}%${subtitle?'<br>'+subtitle:''}</p>
 <div class="result-actions">${wrong.length?cmd('review4',`Повторить раунды с ошибками (${g.miss.size})`):''}${cmd('again4','Ещё раз',false,wrong.length?'soft':'')}<a class="light" href="#topic/${g.t.id}">Другие игры ${icon('arrow',17)}</a></div></section>
 ${wrong.length?`<section class="explanations"><h2>Разбор ошибок</h2>${wrong.map(x=>`<div class="review"><strong>${esc(x.label)}</strong><b>${esc(x.answer)}</b><p>${esc(x.why)}</p></div>`).join('')}</section>`:''}`;
 $('.toolbar button').outerHTML=back('#topic/'+g.t.id,'К выбору игры');window.scrollTo(0,0);
 if(pct>=80)celebrate()
}




function stageArt(m){return `<div class="scene4">${cover(m)}</div>`}
const confirm4=(ready=true,text='Проверить')=>cmd('confirm',text,!ready);
const allMarked=(rows,s)=>rows.every((_,i)=>s.marks[i]!=null);
const choose4=(key,opts,selected,cls='')=>`<div class="lanes4 ${cls}">${opts.map((v,i)=>choice(key,i,v,selected===i)).join('')}</div>`;
const compact=n=>['А','Б','В'][n];
const answers4=(row,opts,id)=>`<div class="answers4">${opts.map((key,i)=>choice('option',i,`<kbd>${i+1}</kbd><span>${esc(row[key])}</span>`,i===id)).join('')}</div>`;
function renderBoard(){
 const g=game,s=g.state,r=g.round,m=g.m.id,el=$('#board4');
 const faces=()=>r.rows.map((item,i)=>choice('row',i,`<i>${i+1}</i><span>${markWord(correction(item,i===r.answer))}</span>`,s.pick===i)).join('');
 const sorter=()=>`<div class="tray4">${r.rows.map(([text],i)=>s.marks[i]==null?choice('grab',i,markWord(text),s.pick===i,'word4',`draggable="true"`):'').join('')||'<span>Все слова на полках</span>'}</div>
 <div class="bins4">${rootNames.map((title,i)=>`<div class="bin4" data-bin="${i}">${choice('bin',i,title,false,'binhead')}
 ${r.rows.map(([text],k)=>s.marks[k]===i?choice('back4',k,markWord(text)+' ×',false,'word4'):'').join('')}</div>`).join('')}</div>`;
 switch(m){
 case 'pulse':
  el.innerHTML=`<div class="wave4">${Array.from({length:10},(_,i)=>`<i class="${g.log[i]?.ok?'lit4':g.log[i]?'dim4':''}" style="--h:${[21,34,48,27,51,40,62,36,27,19][i]}px;--n:${i}"></i>`).join('')}</div>${how('Нажми на ударную гласную')}
   <div class="voice4" style="--letters:${r.word.length}">${[...r.word.toLowerCase()].map((c,i)=>letterVowel.test(c)?choice('vowel',i,c,false,'',`aria-label="${c}, буква ${i+1}"`):`<span>${c}</span>`).join('')}</div>`;
  break;
 case 'shelves':
  el.innerHTML=how('Выбери слово, затем полку для выделенной гласной')+sorter()+confirm4(allMarked(r.rows,s));
  bindBins(el);break;
 case 'drift':
  el.innerHTML=`${how('Смахни карточку или нажми на нужную полосу')}
   <div class="road4">${stageArt(g.m)}<div class="slide4">${esc(masked(r.row[0],r.key)).replace('…','<i>…</i>')}</div></div>
   ${choose4('lane',['← '+r.labels[0],r.labels[1]+' →'],s.side,'drive4')}`;
  bindSwipe($('.slide4'));break;
 case 'odd':
  el.innerHTML=how(`Найди кристалл с другим написанием. Варианты — ${r.labels.map(v=>v.length>3?v.toLowerCase():v).join(' или ')}`)+`<div class="gems4">${r.rows.map(([word],i)=>choice('gem',i,`<i></i><span>${esc(masked(word,r.key))}</span>`,s.pick===i)).join('')}</div>`+
  (s.pick===null?'<p class="notice4">Сначала выбери один кристалл</p>':`<p class="notice4">Что подходит к выбранному слову?</p>${choose4('odd',r.labels,s.side)}`);
  break;
 case 'five':
  el.innerHTML=how('Выбери строку с ошибкой и исправь выделенное слово')+`<div class="five4">${faces()}</div>
   <form id="correct4" autocomplete="off"><label for="newword">Правильная форма</label><div><input type="text" autocapitalize="off" spellcheck="false" autocorrect="off" placeholder="Одно слово" maxlength="46" id="newword" value="${esc(s.text||'')}">${confirm4(s.pick!==null&&!!s.text?.trim())}</div></form>`;
  $('#newword').oninput=e=>{s.text=e.target.value;$('[data-arc=confirm]').disabled=s.pick===null||!s.text.trim()};
  $('#correct4').onsubmit=e=>{e.preventDefault();if(!g.locked&&!$('[data-arc=confirm]').disabled)act4('confirm')};
  break;
 case 'press':
  el.innerHTML=how('Выбери печать и проставь её на подходящих карточках')+choose4('seal',['✓ Норма','× Ошибка'],s.pick,'seals4')+
  `<div class="paper4">${r.rows.map((item,i)=>choice('stamp',i,`<span>${markWord(correction(item,r.bad[i]))}</span><i>${['Норма','Ошибка'][s.marks[i]]||'···'}</i>`,false,'seal'+(s.marks[i]??'X'))).join('')}</div>`+confirm4(allMarked(r.rows,s),'Проверить лист');
  break;
 case 'comma':
  el.innerHTML=how('Нажми на слово, после которого нужна запятая')+
   `<div class="sentence4">${r.words.map((w,i)=>i<r.words.length-1?choice('comma',i,esc(w)+'<i></i>',s.chosen.has(i)):esc(w)).join(' ')}</div>
    <div class="line4"><span>Запятых поставлено <b>${s.chosen.size}</b></span>${confirm4()}</div>`;
  break;
 case 'pairs':
  el.innerHTML=how(g.t.n===4?'Соедини слово с номером ударного слога':'Соедини приём слева с примером справа')+
  `<div class="bridge4"><div>${r.rows.map(([term],i)=>choice('left',i,`<span>${esc(term)}</span><b>${compact(i)}</b>`,s.pick===i,s.marks[i]!=null?'paired4 link'+i:'')).join('')}</div>
  <svg aria-hidden="true"></svg><div>${s.order.map(i=>{const j=s.marks.indexOf(i);return choice('right',i,`<b>${j===-1?'·':compact(j)}</b><span>${markWord(r.rows[i][1])}</span>`,false,j===-1?'':'paired4 link'+j)}).join('')}</div></div>
  ${confirm4(allMarked(r.rows,s),'Сверить пары')}`;drawLinks();break;
 case 'memo':
  el.innerHTML=how('Открой термин и соответствующий ему пример')+
  `<div class="mem4">${s.deck.map((v,i)=>{
   const found=s.won.has(v%3),open=found||s.open.includes(i);
   return choice('flip',i,open?`<span>${markWord(r.rows[v%3][v<3?0:1])}</span>`:`${icon('star',28)}<small>${i+1}</small>`,open,found?'revealed4':open?'flipped4':'hidden4',open?'disabled':`aria-label="Открыть карту ${i+1}"`)
  }).join('')}</div><div class="memline4">${s.open.length===2?cmd('hide4','Не пара · Закрыть карты'):s.hint?esc(s.hint):`Собрано ${s.won.size} из 3`}</div>`;
  break;
 case 'vault':{
  const i=s.index,q=r.rows[i];
  el.innerHTML=`<div class="lock4">${stageArt(g.m)}<div>${r.rows.map((_,j)=>choice('dial',j,s.marks[j]==null?'·':s.marks[j]+1,j===i,s.fixed?.includes(j)?'fixed4':'',`aria-label="Замок ${j+1}"`)).join('')}</div></div>
  ${how((s.pass?'Последняя попытка. Зелёные замки открыты. ':'')+'Замок '+(i+1)+' из 3')}
  <h3>${esc(q[0])}</h3>${answers4(q,r.opts[i],s.marks[i])}
  <div class="line4">${cmd('other','К другому замку',false,'soft')}${confirm4(allMarked(r.rows,s),'Открыть сейф')}</div>`;
  if(s.fixed?.includes(i))el.querySelectorAll('[data-arc=option]').forEach(b=>b.disabled=true);
  break}
 case 'tower':
  el.innerHTML=`<div class="summit4">${stageArt(g.m)}<div class="blocks4" aria-hidden="true">${Array.from({length:g.secured+g.loose},(_,i)=>`<i class="${i<g.secured?'solid':''}"></i>`).join('')}</div></div>
  <div class="meters4"><span>Закреплено <b>${g.secured}</b></span><span>Под риском <b>${g.loose}</b></span><span>Ход <b>+${g.mult}</b></span></div>
  <h3>${esc(r.q[0])}</h3>${answers4(r.q,r.opts,s.pick)}`;
  break
 }
}
function drawLinks(){
 const board=$('.bridge4');if(!board)return;
 const root=board.getBoundingClientRect(),svg=board.querySelector('svg');
 svg.innerHTML=game.state.marks.map((to,from)=>{
  if(to==null)return '';
  const a=$(`[data-arc=left][data-k="${from}"]`).getBoundingClientRect(),b=$(`[data-arc=right][data-k="${to}"]`).getBoundingClientRect();
  const x=a.right-root.left,y=a.top+a.height/2-root.top,z=b.left-root.left,h=b.top+b.height/2-root.top,mid=(x+z)/2;
  return `<path class="link${from}" d="M${x} ${y} C${mid} ${y},${mid} ${h},${z} ${h}"/>`
 }).join('')
}
addEventListener('resize',drawLinks);
document.fonts.ready.then(drawLinks);
function bindSwipe(card){
 let x;
 card.onpointerdown=e=>{if(!game?.locked){x=e.clientX;card.setPointerCapture(e.pointerId)}};
 card.onpointermove=e=>{if(x==null)return;const dx=Math.max(-105,Math.min(105,e.clientX-x));card.style.transform=`translateX(${dx}px) rotate(${dx/10}deg)`;card.dataset.turn=dx>32?'right':dx<-32?'left':''};
 card.onpointercancel=()=>{x=null;card.style.transform='';card.dataset.turn=''};
 card.onpointerup=e=>{if(x==null)return;const d=e.clientX-x;card.onpointercancel();if(Math.abs(d)>40)act4('lane',Number(d>0))}
}
function bindBins(el){
 let drag;
 el.querySelectorAll('.word4[data-arc=grab]').forEach(b=>{
  b.ondragstart=e=>{drag=+b.dataset.k;e.dataTransfer.setData('text/plain',String(drag))};
  b.ondragend=()=>{drag=null};
 });
 el.querySelectorAll('[data-bin]').forEach(bin=>{
  bin.ondragover=e=>{if(drag!=null)e.preventDefault()};
  bin.ondrop=e=>{e.preventDefault();if(drag!=null&&!game.locked){game.state.pick=drag;act4('bin',+bin.dataset.bin)}};
  bin.onclick=e=>{if(!e.target.closest('button'))act4('bin',+bin.dataset.bin)}
 })
}




function act4(action,k){
 const g=game;if(!g?.arcade)return;
 const r=g.round,s=g.state,m=g.m.id;
 if(action==='review4'&&g.stage==='result'){launch(g.t,g.m,[...g.miss]);return}
 if(action==='again4'&&g.stage==='result'){launch(g.t,g.m);return}
 if(g.stage!=='playing')return;
 if(g.locked){
  if(['proceed','secure','risk'].includes(action)){
   if(action==='secure'){g.secured+=g.loose;g.loose=0;g.mult=1}
   if(action==='risk')g.mult=Math.min(g.mult+1,4);
   g.index++;beginRound()
  }
  return
 }
 const paint=(name,i,ok)=>{const b=$(`[data-arc="${name}"][data-k="${i}"]`);if(b)b.classList.add(ok?'correct':'wrong')};
 switch(action){
 case 'vowel':
  paint(action,k,k===r.answer);paint(action,r.answer,true);
  $('.wave4').children[g.index].classList.add(k===r.answer?'lit4':'dim4');
  complete([row4(k===r.answer,r.word.toLowerCase(),r.word,r.why)]);return;
 case 'grab':case 'seal':case 'gem':case 'row':case 'left':s.pick=k;break;
 case 'bin':if(s.pick==null)return;s.marks[s.pick]=k;s.pick=r.rows.findIndex((_,i)=>s.marks[i]==null);if(s.pick<0)s.pick=null;break;
 case 'back4':s.marks[k]=null;s.pick=k;break;
 case 'stamp':s.marks[k]=s.pick;break;
 case 'lane':{
  const [text,id,why]=r.row,ok=id===k;paint('lane',k,ok);paint('lane',id,true);
  $('.slide4').classList.add(k?'sentright':'sentleft');$('.slide4').innerHTML=markWord(text);
  complete([row4(ok,masked(text,r.key),cleanWord(text),why)]);return}
 case 'odd':{
  const [text,id,why]=r.rows[r.answer];
  paint('gem',s.pick,s.pick===r.answer);paint('gem',r.answer,true);paint('odd',k,k===id);paint('odd',id,true);
  complete([row4(s.pick===r.answer&&k===id,r.rows.map(v=>masked(v[0],r.key)).join(' · '),`${cleanWord(text)} — ${r.labels[id]}`,why+' Остальные примеры — '+r.rows.filter(x=>x[1]!==r.out).map(x=>cleanWord(x[0])).join(', ')+'.')]);return}
 case 'comma':{
  if(s.chosen.has(k))s.chosen.delete(k);else s.chosen.add(k);
  $(`[data-arc=comma][data-k="${k}"]`).setAttribute('aria-pressed',String(s.chosen.has(k)));
  $('.line4 b').textContent=s.chosen.size;return}
 case 'right':{
  if(s.pick==null){toast('Сначала выбери карточку слева');return}
  const prev=s.marks.indexOf(k);if(prev!==-1)s.marks[prev]=null;
  s.marks[s.pick]=k;s.pick=null;break}
 case 'flip':{
  if(s.open.length===2||s.open.includes(k)||s.won.has(s.deck[k]%3))return;
  s.open.push(k);s.hint='';
  if(s.open.length===2){
   g.tries++;const [a,b]=s.open.map(i=>s.deck[i]%3);
   if(a===b){s.won.add(a);s.open=[];s.hint=r.rows[a][2]}
   else{s.wrong.add(a);s.wrong.add(b)}
  }
  renderBoard();
  if(s.won.size===3)complete(r.rows.map(([term,text,why],i)=>row4(!s.wrong.has(i),cleanWord(text),term+' — '+cleanWord(text),why)));
  return}
 case 'hide4':s.open=[];break;
 case 'dial':s.index=k;break;
 case 'other':s.index=(s.index+1)%3;break;
 case 'option':{
  if(m==='vault'){
   if(s.fixed?.includes(s.index))return;
   s.marks[s.index]=k;
   const next=r.rows.findIndex((_,i)=>s.marks[i]==null);if(next>=0)s.index=next;break
  }
  const ok=r.opts[k]===1,prior=g.loose;
  if(ok)g.loose+=g.mult;else{g.loose=0;g.mult=1}
  s.pick=k;renderBoard();paint('option',k,ok);paint('option',r.opts.indexOf(1),true);
  const again=ok&&g.index<g.rounds.length-1;
  const note=ok?`+${g.mult} ${count(g.mult,['этаж','этажа','этажей']).split(' ')[1]}. `:prior?`Потеряно этажей — ${prior}. `:'';
  complete([row4(ok,r.q[0],r.q[1],note+r.q[3])],again?cmd('secure','Закрепить '+g.loose,false,'soft')+cmd('risk','Рискнуть · +'+Math.min(4,g.mult+1)):'');return}
 case 'confirm':check4();return;
 default:return
 }
 renderBoard();
 if(action==='row')$('#newword').focus();
 if(m==='vault'&&$('#board4').getBoundingClientRect().top<0)$('#board4').scrollIntoView({block:'start'})
}
function check4(){
 const g=game,s=g.state,r=g.round,m=g.m.id;
 if(m==='five'){
  const [original,fix,why]=r.rows[r.answer],ok=r.answer===s.pick&&eqWord(s.text)===eqWord(fix);
  const list=document.querySelectorAll('[data-arc=row]');
  list[r.answer].classList.add('correct');if(s.pick!==r.answer)list[s.pick].classList.add('wrong');
  $('#newword').classList.add(ok?'valid4':'invalid4');
  const selected=r.rows[s.pick];
  const extra=s.pick===r.answer?'':`«${cleanWord(correction(selected,false))}» — верная форма. `;
  complete([row4(ok,cleanWord(original),`${cleanWord(original)} → ${cleanWord(correction(r.rows[r.answer],false))}`,extra+why)]);return
 }
 if(m==='comma'){
  const correct=new Set(r.places);let extra=0,missing=0;
  document.querySelectorAll('[data-arc=comma]').forEach((el,i)=>{
   const has=s.chosen.has(i),need=correct.has(i);
   if(has&&!need){el.classList.add('superfluous');extra++}
   if(need&&!has){el.classList.add('missing');missing++}
   if(need&&has)el.classList.add('placed');
  });
  const answer=r.words.map((w,i)=>w+(correct.has(i)?',':'')).join(' ');
  complete([row4(!extra&&!missing,r.words.join(' '),answer,(extra?`Лишних запятых — ${extra}. `:'')+(missing?`Пропущено — ${missing}. `:'')+r.q[3])]);return
 }
 if(!allMarked(r.rows,s))return;
 if(m==='shelves')complete(r.rows.map(([text,index,why],i)=>row4(index===s.marks[i],cleanWord(text),cleanWord(text)+' — '+rootNames[index].toLowerCase(),why)));
 if(m==='press')complete(r.rows.map((row,i)=>{
   const text=cleanWord(correction(row,r.bad[i]));return row4(s.marks[i]===r.bad[i],text,r.bad[i]?text+' → '+cleanWord(correction(row,false)):text+' — норма',row[2])
 }));
 if(m==='pairs')complete(r.rows.map(([a,b,why],i)=>row4(s.marks[i]===i,a,a+' — '+cleanWord(b),why)));
 if(m==='vault'){
  const passed=r.rows.map((q,i)=>r.opts[i][s.marks[i]]===1);
  if(!s.pass){
   s.first=passed;s.fixed=[0,1,2].filter(i=>passed[i]);
   if(!passed.every(Boolean)){s.pass=1;s.index=passed.indexOf(false);renderBoard();$('#board4').scrollIntoView({block:'start'});return}
  }
  const success=passed.every(Boolean);if(success)g.tries++;
  const code=r.opts.map(arr=>arr.indexOf(1)+1).join('');
  $('.lock4').innerHTML=stageArt(g.m)+`<strong>${success?'Сейф открыт':'Код'} · ${code}</strong>`;
  complete(r.rows.map((q,i)=>row4(s.first[i],q[0],(i+1)+'. '+q[1],q[3])));
 }
}
document.addEventListener('keydown',e=>{
 if(!game?.arcade||dialog.open||e.repeat||e.altKey||e.metaKey||e.ctrlKey||e.target.closest('input,textarea,select')||game.stage!=='playing')return;
 const g=game;
 if(g.locked){if(e.key==='Enter'&&$('[data-arc=proceed]')&&!e.target.closest('a,button')){e.preventDefault();act4('proceed')}return}
 if(g.m.id==='drift'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();act4('lane',Number(e.key==='ArrowRight'))}
 if(['vault','tower'].includes(g.m.id)&&/^[123]$/.test(e.key)){e.preventDefault();act4('option',Number(e.key)-1)}
})



route();
