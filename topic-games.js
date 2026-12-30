'use strict'
const topicGames=(()=>{
 const sample=Array.isArray(window.schoolSamples)
 const names={en:'Английский язык',ru:'Русский язык',math:'Математика',physics:'Физика',social:'Обществознание',history:'История',cs:'Информатика',zh:'Китайский язык'}
 const symbols={en:'Aa',ru:'Я',math:'π',physics:'λ',social:'§',history:'XI',cs:'01',zh:'汉'}
 const modes={
   life:['Три жизни','У тебя три сердца. Ошибка забирает одно, три верных ответа подряд возвращают сердце. Продержись восемь вопросов.',0],
   truth:['Верю или нет','Прочитай задание и предложенный ответ. Если ответ подходит, нажми «Верю», иначе выбери «Не верю». Собери восемь решений.',1],
   speed:['Спринт','Ответь на восемь вопросов за 120 секунд. За каждый верный ответ получишь ещё пять секунд. Таймер идёт и во время разбора.',3],
   grid:['Крестики-нолики','Выбери клетку. Верный ответ поставит крестик, ошибка отдаст ход сопернику. Собери три крестика в ряд раньше него.',4],
   tower:['Башня знаний','Построй башню из пяти этажей за десять ходов. Верный ответ добавляет этаж, ошибка убирает верхний этаж.',2],
   safe:['Код сейфа','Открой четыре замка. Верный ответ покажет очередную цифру. Запомни код слева направо и введи его в конце. У тебя восемь вопросов.',5],
   practice:['Без спешки','Выбери один из трёх ответов. После каждого хода прочитай объяснение и нажми «Дальше». В партии восемь вопросов.',0]
 }
 const levels=Array.from({length:11},(_,i)=>String(i+1)).concat(['ОГЭ','ЕГЭ'])
 const esc=x=>String(x??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[s])
 const price=x=>Number(x).toLocaleString('ru-RU')+' 🪙'
 const fmtLevel=x=>isNaN(+x)?x:x+' класс'
 const mm=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
 const button=(a,text,k='',cl='',attrs='')=>'<button type="button" class="tgBtn '+cl+'" data-tg="'+a+'" data-value="'+esc(k)+'" '+attrs+'>'+text+'</button>'
 const option=(k,t,v)=>'<option value="'+esc(k)+'" '+(k===v?'selected':'')+'>'+esc(t)+'</option>'
 const op=(action,data={})=>api('action',{op:'topic_'+action,...data})
 const mutate=(action,data={})=>send({op:'topic_'+action,ticket:crypto.randomUUID(),...data})
 const enabled=()=>sample||(!demoMode&&!S?.showcase&&!S?.teachingView&&!me?.personal&&!S?.guest&&!S?.accessOnly&&!schoolPreview.enabled)
 const isStudent=()=>!sample&&me?.role==='pupil'
 const isAdmin=()=>!sample&&['admin','owner'].includes(me?.role)
 let tab='all',subjectKey='',level='',searchTerm='',more=18,current,room,runState,pending='',selectedMode='life',stamp=0,route='',focusSlot=null
 const legacy=()=>tab==='author'
 const help=()=>`<details class="tgGuide"><summary>Как заработать монеты и получить звезду</summary>
 <p><b>Монеты.</b> Приходи на уроки, сдавай домашние задания и отвечай правильно в играх. Монеты за ДЗ начисляются, когда преподаватель принимает работу. Твои суммы указаны в кошельке. За неуважительный пропуск и подтверждённый перенос по твоей просьбе монеты списываются. Баланс может уйти в минус.</p>
 <p><b>Игры.</b> Одна тема — одна игра. Все её режимы открываются вместе. Выданную игру можно проходить бесплатно во время урока или до срока сдачи ДЗ. Потом можно взять тему на 7 дней или купить навсегда. Монеты можно тратить и на подарки в магазине.</p>
 <p><b>Звёзды.</b> Учитель дарит их за работу на уроке и выполненное ДЗ. Одна звезда открывает любую тему навсегда. Подарки и аренда оплачиваются только монетами.</p>
 <p><b>Время.</b> В начале дня есть три сеанса по 30 минут. Время во всех темах суммируется. На одну тему отводится максимум 30 минут в день, даже после покупки. В полночь по Москве лимиты обновляются. Школа может добавить время на другие темы.</p>
 <p><b>Выигрыш.</b> За верный ответ — до одной базовой монеты. Первую можно заработать сразу, затем каждые 36 секунд открывается возможность получить ещё одну. За первые 30 минут — до 50 монет. На темах с ×2 и ×3 награда удваивается или утраивается. В следующем сеансе ставка снижается на 5–10% от предыдущей. Чем выше точность, тем больше снижение. Доли монеты складываются в течение сеанса.</p></details>`
 const portals=id=>`<div class="tgPortals"><strong>Войти в свою школу</strong><a href="https://school.tokacrm.ru/#games${id?'='+id:''}">Новая школа ↗</a><a href="https://linguatoria.ru/#games${id?'='+id:''}">Лингватория ↗</a></div>`
 const view=()=>'<section data-tk-home class="tkPage tgSchool">'+hub()+'</section>'
 function hub(){
   if(!enabled())return schoolRewards.shop()
   const author=!sample&&!pupil&&(manager||me?.subjects?.some(k=>k==='en'||/^английский \(|^общий английский$/i.test(subject(k))))
   return '<div class="tgWrap"><div class="tgTabs">'+button('tab','По предметам','all',tab==='all'?'on':'')+
     (isStudent()?button('tab','Мои игры','open',tab==='open'?'on':''):'')+
     (sample||me.role==='admin'?'':button('tab',isStudent()?'Кошелёк и подарки':teacher?'Подарить звёзды':'Магазин и начисления','wallet',tab==='wallet'?'on':''))+
     (isAdmin()?button('extend','Время ученика'):'')+(author?button('tab','Карточки и конструктор','author',legacy()?'on':''):'')+
     (!sample&&teacher&&!author?button('library','Мои разработки')+button('create','Создать карточки'):'')+
     '</div><div data-tg-main></div></div>'+(tab==='wallet'?schoolRewards.shop():'')
 }
 function reset(){
    previewQueue.clear();stamp++;tab='all';current=null;pending=searchTerm=level=subjectKey=route='';focusSlot=null
    if(room){room.close();room.remove();room=null}
    stop(false)
 }
 function links(kind,id){
    if(!enabled())return ''
    const entries=(S.topicLinks||[]).filter(a=>a[kind]===id)
    const buttons=entries.map(x=>button('link','▶ '+esc(x.title)+(x.tries?' · '+x.hits+' из '+x.tries:''),x.game,'tgMain')).join('')
    const s=kind==='slot'&&S.slots.find(x=>x.id===id)
    const person=teacher&&pair((s||S.jobs.find(j=>j.id===id))?.pair)
    const give=person&&!person.personal&&!usr(person.pupil)?.guest?button('starGift','Подарить звезду',person.pupil,'','data-kind="'+(s?'lesson':'homework')+'"'):''
    return '<div class="tgWrap tgTask">'+buttons+give+(s&&!pupil&&s.at+s.duration*60>now()?button('slot','Прикрепить игру к уроку',id):'')+'</div>'
 }
 document.addEventListener('click',e=>{
   const target=e.target.closest?.('.tgTask button')
   if(!target)return
   if(target.dataset.tg==='starGift'){
     schoolRewards.suggest(target.dataset.value,target.dataset.kind)
     tab='wallet';focusSlot=null;dlg.close();go('games');return
   }
   if(target.dataset.tg==='slot'){
     focusSlot=S.slots.find(s=>s.id===target.dataset.value)
     pending=''
   }else{pending=target.dataset.value;focusSlot=null}
   tab='all';level=searchTerm='';dlg.close();go('games')
 })
 function popupGame(markup){
    if(!room){
       const d=room=document.createElement('dialog')
       d.className='tgDialog'
       document.body.append(d)
       d.addEventListener('close',()=>{if(room===d){room=null;stop(true)}d.remove()})
       d.addEventListener('click',click)
       d.addEventListener('change',change)
       d.addEventListener('cancel',e=>{e.preventDefault();d.close()})
    }
    room.innerHTML='<div class="tgWrap"><div class="tgClose">'+button('close','×','','','aria-label="Закрыть"')+'</div><div class="tgInside">'+markup+'</div><div class="tgError" role="alert"></div></div>'
    if(!room.open)room.showModal()
    room.scrollTop=0
 }
 const currentGame=id=>current.games.find(x=>x.id===id)
 const validLinks=g=>current.links?.filter(x=>x.game===g.id&&x.start<=current.now&&current.now<x.end)||[]
 const free=g=>current.rights?.[g.id]||validLinks(g).length
 function status(g){
   const r=current.rights?.[g.id],a=validLinks(g)[0]
   if(!isStudent())return sample?'Пробная игра':'Вопросов · '+g.count
   if(r&&!r.until)return 'Открыто навсегда'
   if(a)return (a.job?'ДЗ':'Урок')+(a.end<250000000000?' до '+when(a.end):' без срока')
   if(r)return 'Аренда до '+when(r.until)
   const later=current.links.find(x=>x.game===g.id&&x.start>current.now)
   if(later)return 'На уроке '+when(later.start)
   return price(g.price)+' или 1 ★'
 }
 const canOpen=g=>!isStudent()||free(g)
 const timeLeft=g=>Math.max(0,1800-(current.time?.[g.id]?.used||0))
 const clockText=g=>!timeLeft(g)?'Завтра снова 30 мин':mm(timeLeft(g))+' на тему'
 const routeId=()=>location.hash.startsWith('#games=')?location.hash.slice(7):''
 async function load(host){
    const root=host?.querySelector('[data-tg-main]')
    if(!root||!enabled())return
    if(legacy()){root.innerHTML='<p>Карточки для уроков английского языка. Для игр с наградами перейдите в «По предметам».</p>';return}
    if(tab==='wallet'){root.innerHTML=help();return}
    const rev=++stamp
    if(!current)root.textContent='Загружаем темы…'
    try{
       const data=sample?{subjects:names,games:window.schoolSamples}:await op('catalog')
       if(!root.isConnected||rev!==stamp)return
       current=data
       if(focusSlot){const p=pair(focusSlot.pair);subjectKey=data.codes?.[p?.subject]||'none'}
       if(!focusSlot&&!data.subjects[subjectKey])subjectKey=''
       const id=pending||(route!==location.hash?routeId():'')
       route=location.hash;pending=''
       if(id&&currentGame(id)){subjectKey=currentGame(id).subject;level=currentGame(id).level;tab='all'}
       draw(root)
       if(id){if(currentGame(id))details(currentGame(id));else notice('Тема недоступна в этом кабинете.')}
    }catch(err){root.innerHTML=esc(err.message)+' '+button('refresh','Повторить')}
 }
 function mount(host){
   if(!enabled())return
   host.addEventListener('click',click)
   host.addEventListener('change',change)
   host.addEventListener('input',e=>{
     if(e.target.dataset.tgSearch!==undefined){searchTerm=e.target.value;more=18;list(host.querySelector('[data-tg-main]'))}
   })
   load(host)
 }
 function refresh(){
   const host=document.querySelector('[data-tk-home]')
   if(host)return load(host)
 }
 function draw(root){
   const d=current,keys=Object.keys(d.subjects),who=isStudent(),rem=d.day
   const count=k=>d.games.filter(g=>g.subject===k&&(tab!=='open'||free(g))).length
   root.innerHTML=`<section class="tgHero"><div class="tgIntro"><div class="tgKicker">${sample?'Ревизор · школьные игры':who?'Сеанс '+rem.part+' · '+mm(Math.max(0,rem.budget-rem.used))+' осталось сегодня':'Игры для занятий'}</div>
      <h1>${who?'Играй и копи <em>монеты</em>':sample?'Игры по <em>предметам</em>':'Выберите тему <em>для игры</em>'}</h1>
      ${who?button('tab',price(d.balance)+'　'+d.stars+' ★','wallet','tgYellow')+'<small>Сегодня в играх +'+d.day.earned+' 🪙</small>':sample?'<p>Попробуй два вопроса по теме. Полная игра и награды доступны в кабинете школы.</p>':'<p>Урок или домашнее задание открывает тему ученику бесплатно до конца занятия или срока сдачи.</p>'}</div></section>
      ${sample?portals(''):''}${help()}
      ${focusSlot?'<div class="tgBand">Урок '+esc(when(focusSlot.at))+' · '+esc(nameOf(pair(focusSlot.pair)?.pupil))+button('clearSlot','Отменить выбор')+'</div>':''}
      ${who&&d.links.length&&tab!=='open'?'<h2>От преподавателя</h2><div class="tgAssigned">'+d.links.map(x=>button('detail',esc(currentGame(x.game)?.title)+' · '+(x.job?'ДЗ':'Урок')+(x.start>d.now?' с '+when(x.start):x.end<250000000000?' до '+when(x.end):''),x.game)).join('')+'</div>':''}
      <div class="tgHeading"><h2>${tab==='open'?'Мои игры':'Предметы'}</h2>${subjectKey&&!focusSlot?button('subject','Все предметы','','tgSmall'):''}</div>
      <div class="tgSubjects">${keys.filter(k=>!focusSlot||subjectKey===k).map(k=>button('subject','<span class="tgGlyph">'+symbols[k]+'</span><span>'+esc(d.subjects[k])+'<small>Тем · '+count(k)+'</small></span>',k,'tgSubject tg-'+k+(k===subjectKey?' picked':''),'aria-pressed="'+(k===subjectKey)+'"')).join('')}</div>
      <div class="tgFilters"><label>Уровень<select data-tg-level aria-label="Уровень"></select></label>
      <label>Поиск<input type="search" data-tg-search placeholder="Найти тему" value="${esc(searchTerm)}"></label></div>
      <div class="tgList"></div>`
   const avail=levels.filter(l=>d.games.some(g=>g.level===l&&(!subjectKey||g.subject===subjectKey)))
   if(!avail.includes(level))level=''
   root.querySelector('[data-tg-level]').innerHTML=option('','Все классы и экзамены',level)+avail.map(l=>option(l,fmtLevel(l),level)).join('')
   list(root)
 }
 function list(root){
    const groups=current.games.filter(g=>(!subjectKey||g.subject===subjectKey)&&(!level||g.level===level)&&
      (tab!=='open'||free(g))&&(g.title+' '+current.subjects[g.subject]+' '+fmtLevel(g.level)).toLowerCase().includes(searchTerm.trim().toLowerCase()))
    if(!subjectKey)groups.sort((a,b)=>levels.indexOf(a.level)-levels.indexOf(b.level))
    root.querySelector('.tgList').innerHTML='<div class="tgHeading"><h2>'+esc(current.subjects[subjectKey]||'Все темы')+'</h2><span>'+groups.length+'</span></div>'+
    (!groups.length?'<p class="tgBand">'+(tab==='open'?'Открытые и выданные темы появятся здесь.':'По выбранным условиям нет тем.')+'</p>':'')+
    '<div class="tgCards">'+groups.slice(0,more).map(g=>button('detail',
     '<span class="tgMeta">'+esc(current.subjects[g.subject])+' · '+fmtLevel(g.level)+'</span><strong>'+esc(g.title)+'</strong>'+
     '<span class="tgBottom"><span>'+esc(status(g))+(isStudent()&&canOpen(g)?'<small>'+clockText(g)+'</small>':'')+'</span>'+
     (g.mult>1?'<b>×'+g.mult+'</b>':'')+'<i>→</i></span>',g.id,'tgCard tg-'+g.subject)).join('')+'</div>'+
     (groups.length>more?button('more','Показать ещё · '+(groups.length-more),'','tgMore'):'')
 }
 function details(g){
   const r=current.rights?.[g.id],who=isStudent()
   const can=canOpen(g)&&(!who||timeLeft(g)>0&&current.day.used<current.day.budget)
   const staff=!sample&&!who
   const buys=who&&(!r||r.until)?'<div class="tgBuy"><p>Открой все режимы этой темы. На счету '+price(current.balance)+' и '+current.stars+' ★.</p><div class="tgRow">'+
     button('buy','Навсегда · 1 ★','star','tgYellow',current.stars<1?'disabled':'')+
     button('buy','Навсегда · '+price(g.price),'buy','',current.balance<g.price?'disabled':'')+
     (!r?button('buy','7 дней · '+price(g.rent),'rent','',current.balance<g.rent?'disabled':''):'')+'</div>'+
     (!canOpen(g)?'<small>Можно также получить бесплатный доступ от преподавателя на время урока или ДЗ.</small>':'')+'</div>':''
   const senders=validLinks(g).filter(a=>a.job&&S.jobs.some(j=>j.id===a.job&&['assigned','returned'].includes(j.status)))
   popupGame(`<div data-game="${g.id}"><span class="tgMeta">${esc(current.subjects[g.subject])} · ${fmtLevel(g.level)} ${g.mult>1?'· Монеты ×'+g.mult:''}</span>
   <h2>${esc(g.title)}</h2><p>${esc(status(g))}${who?' · '+clockText(g):''}</p>
   ${staff?'<div class="tgRow">'+button('issue','На урок','slot','tgMain')+button('issue','Задать на дом','job')+(isAdmin()?button('price','Цены и ×'+g.mult):'')+'</div>':''}
   ${senders.length>1?'<label>В какое задание записать ответы<select data-job>'+senders.map((x,i)=>option(x.job,'ДЗ '+(i+1)+' · до '+when(x.end)+' · ответов '+(x.tries-x.sent))).join('')+'</select></label>':''}
   ${senders.map((x,i)=>'<div class="tgBand">ДЗ '+(i+1)+' · до '+when(x.end)+' · ответов за попытку — '+(x.tries-x.sent)+', нужно хотя бы 5 '+button('submit','Сдать результат',x.job,'tgMain',x.tries-x.sent<5?'disabled':'')+'</div>').join('')}
   ${who&&canOpen(g)&&!can?'<p class="tgBand">Лимит на сегодня исчерпан. Возвращайся после полуночи по Москве.</p>':''}
   ${buys}
   ${g.rule?'<details class="tgGuide"><summary>Вспомнить правило</summary><p>'+esc(g.rule)+'</p></details>':''}
   <h3>Как играть</h3><div class="tgModes">${Object.entries(modes).map(([key,m])=>button('mode','<i class="tgArt tgArt'+m[2]+'"></i><span>'+m[0]+'</span>',key,'tgMode'+(key===selectedMode?' selected':''),'aria-pressed="'+(key===selectedMode)+'"')).join('')}</div>
   <p class="tgHow">${esc(modes[selectedMode][1])}</p>
   ${sample?'<small>В пробной партии два вопроса. Полная партия проходит в школьном кабинете.</small>':''}
   ${can?button('start',staff?'Попробовать без наград':sample?'Пробная игра':'Начать игру',g.id,'tgMain tgFull'):''}
   ${sample?portals(g.id):''}${help()}</div>`)
 }
 function panel(g,body){popupGame('<div data-game="'+g.id+'">'+button('detail','← Назад',g.id,'tgSmall')+'<h2>'+esc(g.title)+'</h2>'+body+'</div>')}
 function issue(g,kind){
    const rows=[...new Map([...(S.pairs||[]),...(S.homePairs||[])].map(p=>[p.id,p])).values()]
      .filter(p=>p.active!==0&&!p.personal&&current.codes[p.subject]===g.subject&&(!teacher||p.teacher===me.uid)&&!usr(p.pupil)?.guest)
    const slots=S.slots.filter(s=>s.pair&&s.status==='booked'&&!s.needsMove&&s.at+s.duration*60>now()&&rows.some(p=>p.id===s.pair)).sort((a,b)=>a.at-b.at)
    const hw=kind==='job'
    const target=hw?rows.map(p=>option(p.id,titlePair(p),focusSlot?.pair)):slots.map(s=>option(s.id,when(s.at)+' · '+titlePair(pair(s.pair)),focusSlot?.id))
    panel(g,'<h3>'+(hw?'Задать бесплатно на дом':'Бесплатно на время урока')+'</h3>'+(target.length?
     '<label>'+(hw?'Ученик':'Урок и ученик')+'<select data-issue>'+target.join('')+'</select></label>'+
     (hw?'<label>Срок сдачи по Москве<input type="datetime-local" data-due value="'+dt(now()+3*DAY)+'"></label><p>После пяти ответов ученик сможет сдать результат на проверку.</p>':'<p>Игра появится в занятии. Доступ откроется с началом урока и закроется в конце.</p>')+
     button('assign',hw?'Выдать задание':'Прикрепить к уроку',kind,'tgMain'):'<p>Нет подходящих '+(hw?'учеников по этому предмету.':'занятий по этому предмету в расписании.')+'</p>'))
 }
 function extend(){
   const rows=members('pupil').filter(x=>!x.personal&&!x.guest).sort((a,b)=>nameOf(a.uid).localeCompare(nameOf(b.uid),'ru'))
   popupGame('<h2>Дополнительное время</h2>'+(rows.length?'<label>Ученик<select data-person>'+rows.map(x=>option(x.uid,nameOf(x.uid))).join('')+'</select></label><div data-budget></div><label>Новые сеансы по 30 минут<input type="number" data-sessions min="0" max="24" value="1"></label><label>Дополнительные минуты<input type="number" data-minutes min="0" max="1440" value="0"></label><p>Время действует до полуночи по Москве. Лимит одной темы остаётся 30 минут.</p>'+button('giveTime','Начислить время','','tgMain'):'<p>Нет доступных учеников.</p>'))
   if(rows.length)return budget()
 }
 async function budget(){
   const sel=room.querySelector('[data-person]'),p=sel.value,node=room.querySelector('[data-budget]')
   const x=await op('time',{pupil:p})
   if(sel.value===p)node.textContent='Сегодня осталось '+mm(x.budget-x.used)+' из '+mm(x.budget)
 }
 function notice(s){
   if(room?.open){const n=room.querySelector('.tgError');n.textContent=s;n.scrollIntoView({block:'nearest'})}
   else if(!sample)notify(s)
 }
 function change(e){
   const q=e.target
   if(q.matches('[data-tg-level]')){level=q.value;more=18;list(q.closest('[data-tg-main]'))}
   if(q.matches('[data-person]'))budget().catch(err=>notice(err.message))
 }
 async function click(e){
   const b=e.target.closest('button[data-tg]')
   if(!b||b.disabled||b.dataset.busy)return
   const key=b.dataset.value,a=b.dataset.tg,container=b.closest('[data-tg-main]')
   const inner=room?.querySelector('[data-game]'),g=inner&&currentGame(inner.dataset.game)
   const val=k=>room.querySelector('[data-'+k+']').value
   b.dataset.busy='1'
   try{
    if(a==='close'){room.close();return}
    if(a==='tab'){tab=key;level=subjectKey=searchTerm='';focusSlot=null;more=18;render();return}
    if(a==='refresh')return await refresh()
    if(a==='library')return playLibrary.open()
    if(a==='create')return playAuthor.create({})
    if(a==='clearSlot'||a==='subject'){
       if(a==='clearSlot')focusSlot=null
       if(!focusSlot)subjectKey=key
       level=searchTerm='';more=18;draw(container)
       container.querySelector('.tgFilters').scrollIntoView({block:'nearest'});return
    }
    if(a==='more'){more+=24;list(container);return}
    if(a==='detail'){details(currentGame(key));return}
    if(a==='mode'){
       selectedMode=key
       for(const z of room.querySelectorAll('.tgMode')){z.classList.toggle('selected',z===b);z.setAttribute('aria-pressed',String(z===b))}
       room.querySelector('.tgHow').textContent=modes[key][1];return
    }
    if(a==='buy'){
       const cost=key==='star'?'1 ★':price(key==='buy'?g.price:g.rent)
       panel(g,'<h3>'+(key==='rent'?'Арендовать на 7 дней':'Открыть навсегда')+'</h3><p>Со счёта спишется '+cost+'. Лимит на тему — 30 минут в день.</p>'+button('confirm','Подтвердить · '+cost,key,'tgMain'));return
    }
    if(a==='confirm'){
       await mutate('buy',{game:g.id,method:key,rev:g.rev,amount:key==='rent'?g.rent:g.price})
       await refresh();if(room)details(currentGame(g.id));schoolRewards.refresh();return
    }
    if(a==='extend')return await extend()
    if(a==='giveTime'){
       const x=await mutate('extend',{pupil:val('person'),minutes:+val('minutes'),sessions:+val('sessions')})
       popupGame('<h2>Время начислено</h2><p>На сегодня осталось '+mm(x.budget-x.used)+'.</p>'+button('close','Готово','','tgMain'));return
    }
    if(a==='price'){
       panel(g,'<label>Цена навсегда, монеты<input type="number" min="2" data-price value="'+g.price+'"></label><label>Аренда на 7 дней, монеты<input type="number" min="1" data-rent value="'+g.rent+'"></label><label>Монеты за правильные ответы<select data-mult>'+[1,2,3].map(n=>option(n,'×'+n,g.mult)).join('')+'</select></label><p>Цена аренды должна быть ниже цены покупки. Открытие за звезду всегда стоит 1 ★.</p>'+button('save','Сохранить','','tgMain'));return
    }
    if(a==='save'){
       await mutate('price',{game:g.id,price:+val('price'),rent:+val('rent'),mult:+val('mult'),rev:g.rev})
       await refresh();if(room)details(currentGame(g.id));return
    }
    if(a==='issue'){issue(g,key);return}
    if(a==='assign'){
       const data=key==='job'?{pair:val('issue'),due:parse(val('due'))}:{slot:val('issue'),pair:by(S.slots,val('issue'))?.pair}
       const out=await mutate('issue',{game:g.id,...data})
       focusSlot=null
       popupGame('<h2>'+(out.job?'Задание выдано':'Игра прикреплена')+'</h2><p>'+esc(g.title)+' · '+esc(titlePair(pair(data.pair)))+'</p>'+button('close','Готово','','tgMain'))
       await refresh();return
    }
    if(a==='submit'){
       await mutate('send',{game:g.id,job:key})
       popupGame('<h2>Результат у преподавателя</h2><p>Когда преподаватель примет работу, в кошелёк поступят монеты за ДЗ.</p>'+button('close','Готово','','tgMain'));return
    }
    if(a==='start'){await start(currentGame(key));return}
    if(!runState)return
    const r=runState
    if(a==='cell'&&r.turn===null&&!r.board[+key]&&!r.feedback){r.turn=+key;paint();return}
    if(a==='answer')return await answer(+key)
    if(a==='next'){
       if(r.mode==='safe'&&r.code.length===4){r.test=true;paint();return}
       if(r.finished)return finish(r.finished)
       r.feedback=null;r.question=r.next;r.turn=null;paint();return
    }
    if(a==='unlock')return finish(val('pin')===r.code?'Сейф открыт!':'Код не подошёл. Правильный код — '+r.code+'.')
    if(a==='end')return finish('Партия завершена')
   }catch(err){notice(err.message)}
   finally{delete b.dataset.busy}
 }
 const previewQueue=new Map()
 function previewDeck(g,rows){
    let prev=previewQueue.get(g.id)
    if(!prev||prev.length<10){prev=shuffle(rows);previewQueue.set(g.id,prev)}
    return prev.splice(-10)
 }
 const shuffle=items=>{
   const a=items.slice()
   for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
   return a
 }
 function localQuestion(r){
   const row=r.deck.pop()
   if(!row)return null
   const options=r.mode==='truth'?[row[Math.random()<.5?1:2]]:shuffle(row.slice(1,4))
   return {options,prompt:row[0],answer:row[1],explain:row[4]}
 }
 async function start(g){
   const r={g,mode:selectedMode,n:0,hits:0,earned:0,lives:3,combo:0,floors:0,code:'',board:Array(9).fill(''),turn:null,
            speed:Date.now()+120000,remote:isStudent(),stamp:Date.now(),nextBeat:0,pending:false}
   const d=room
   if(r.remote){
     const x=await op('start',{game:g.id,mode:r.mode,job:d.querySelector('[data-job]')?.value||''})
     r.job=x.job
     if(x.ended){await refresh();return notice(x.reason)}
     r.token=x.token;r.question=x;r.until=Date.now()+x.left*1000;r.nextBeat=Date.now()+9000
   }else{
     r.deck=sample?shuffle(g.questions):previewDeck(g,(await op('preview',{game:g.id})).questions)
     r.question=localQuestion(r)
   }
   if(!d?.open||room!==d||runState){if(r.remote)op('stop',{game:g.id,token:r.token}).catch(()=>{});return}
   runState=r
   r.clock=setInterval(()=>tick(r),400)
   paint()
 }
 async function tick(r){
   if(r!==runState)return
   const time=Date.now(),speed=r.mode==='speed'
   const left=Math.ceil((Math.min(speed?r.speed:Infinity,r.until||Infinity)-time)/1000)
   const clock=room?.querySelector('[data-counter]')
   if(clock)clock.textContent=isFinite(left)?mm(Math.max(0,left)):''
   if(r.pending)return
   if(left<=0||document.hidden&&r.remote)return finish(left<=0?'Время вышло':'Игра остановлена, пока вкладка скрыта')
   if(r.remote&&r.nextBeat<=time){
     r.nextBeat=time+9000
     try{
       const x=await op('pulse',{game:r.g.id,token:r.token})
       if(runState!==r)return
       if(x.ended)return finish(x.reason)
       r.until=Date.now()+1000*x.left
     }catch(err){if(runState===r)finish(err.message)}
   }
 }
 function stop(sync){
   const r=runState
   if(!r)return
   runState=null;clearInterval(r.clock)
   if(r.remote&&sync)return op('stop',{game:r.g.id,token:r.token}).catch(()=>{}).then(refresh)
 }
 function steps(r){
    const line='<b>'+r.hits+' из '+r.n+'</b>'
    switch(r.mode){
    case 'life':return '<b class="tgHeart">'+'♥ '.repeat(r.lives)+'♡ '.repeat(3-r.lives)+'</b>'+line
    case 'tower':return '<div class="tgTower">'+[5,4,3,2,1].map(i=>'<i class="'+(r.floors>=i?'built':'')+'"></i>').join('')+'</div>'+r.floors+' из 5 этажей'
    case 'safe':return '<b class="tgSafe">'+r.code.padEnd(4,'•').split('').join(' ')+'</b>'
    case 'grid':return line+'<span>Ты — ×</span>'
    default:return line
    }
 }
 function paint(){
   const r=runState,q=r.question,f=r.feedback,grid=r.mode==='grid',truth=r.mode==='truth'
   const where=grid&&r.turn===null&&!f
   const board=grid?'<div class="tgBoard">'+r.board.map((cell,i)=>button('cell',cell||'·',String(i),cell==='×'?'tgMain':'',(cell||!where?'disabled ':'')+'aria-label="Клетка '+(i+1)+'"')).join('')+'</div>':''
   const opts=truth?['Верю','Не верю']:q.options
   const task=where?'<h3>Выбери свободную клетку</h3>':'<div class="tgQuestion">'+esc(q.prompt)+'</div>'+
     (truth?'<div class="tgProposed">Предложенный ответ<br><b>'+esc(q.options[0])+'</b></div>':'')+
     (f?'<div role="status" class="tgReview '+(f.hit?'correct':'')+'"><strong>'+(f.hit?'Верно!'+(f.gain?' +'+price(f.gain):''):'Верный ответ · '+esc(f.answer))+'</strong><p>'+esc(f.explain)+'</p></div>'+button('next',r.mode==='safe'&&r.code.length===4?'Ввести код':r.finished?'Итоги':'Дальше','','tgMain tgFull'):
      '<div class="tgAnswers">'+opts.map((v,i)=>button('answer','<span>'+(i+1)+'</span><b>'+esc(v)+'</b>',String(i))).join('')+'</div>')
   popupGame('<div class="tgRun"><small>'+esc(r.g.title)+'</small><h2>'+modes[r.mode][0]+'</h2>'+
    '<div class="tgScore">'+(r.test?'':steps(r))+'<b data-counter></b>'+(r.remote?'<span>+'+price(r.earned)+'</span>':'')+'</div>'+
    (r.test?'<label>Введи четыре цифры в том же порядке<input data-pin inputmode="numeric" maxlength="4" autocomplete="off"></label>'+button('unlock','Открыть сейф','','tgMain'):board+task)+
    '<div class="tgTools">'+button('end','Завершить','','tgSmall')+'<details><summary>Как играть</summary><p>'+esc(modes[r.mode][1])+'</p></details></div></div>')
   tick(r)
 }
 function won(board,mark){return [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].some(a=>a.every(i=>board[i]===mark))}
 async function answer(i){
   const r=runState,q=r.question
   if(r.pending||r.feedback||r.test)return
   r.pending=true
   try{
    let result
    if(r.remote){
       result=await op('answer',{token:r.token,qid:q.qid,choice:i,game:r.g.id})
       if(r!==runState)return
       if(result.ended)return finish(result.reason)
       r.until=Date.now()+result.left*1000;r.nextBeat=Date.now()+9000
       r.next=result
    }else{
       result={answer:q.answer,explain:q.explain,gain:0,hit:r.mode==='truth'?(i===0)===(q.options[0]===q.answer):q.options[i]===q.answer}
       r.next=localQuestion(r)
    }
    const ok=result.hit
    r.feedback=result;r.n++;r.hits+=Number(ok);r.earned+=result.gain;r.combo=ok?r.combo+1:0
    if(r.mode==='life'){
      if(!ok)r.lives--
      if(ok&&r.combo%3===0)r.lives=Math.min(3,r.lives+1)
      if(!r.lives)r.finished='Сердца закончились'
    }
    if(r.mode==='speed'&&ok)r.speed+=5000
    if(r.mode==='tower'){
      r.floors=Math.max(0,r.floors+(ok?1:-1))
      if(r.floors===5)r.finished='Башня достроена!'
    }
    if(r.mode==='safe'&&ok)r.code+=String(Math.floor(Math.random()*10))
    if(r.mode==='grid'){
       if(ok)r.board[r.turn]='×'
       const choices=r.board.flatMap((x,i)=>x?[]:[i])
       if(won(r.board,'×'))r.finished='Три в ряд! Победа!'
       else if(choices.length){
          r.board[shuffle(choices)[0]]='○'
          if(won(r.board,'○'))r.finished='Соперник собрал линию'
       }
       if(!r.finished&&r.board.every(Boolean))r.finished='Ничья'
    }
    if(!r.finished&&(sample&&r.n>=2||!r.next||r.mode!=='grid'&&r.n>=(r.mode==='tower'?10:8)))r.finished=sample?'Пробная партия завершена':'Раунд завершён'
    paint()
   }catch(err){if(r===runState)finish(err.message)}
   finally{r.pending=false}
 }
 async function finish(label){
   const r=runState
   if(!r)return
   const target=room,done=stop(true)
   const heading='<h2>'+esc(label)+'</h2><div class="tgBand"><b>Верно '+r.hits+' из '+r.n+'</b><b>'+(r.n?Math.round(100*r.hits/r.n):0)+'%</b>'+(r.remote?'<b>+'+price(r.earned)+'</b>':'')+'</div>'
   popupGame(heading+'<p>Подводим итоги…</p>')
   await done
   if(room!==target||!room?.open)return
   const g=currentGame(r.g.id)
   if(!g){room.close();return}
   const submit=validLinks(g).find(l=>l.job&&l.job===r.job&&l.tries-l.sent>=5&&S.jobs.some(j=>j.id===l.job&&['assigned','returned'].includes(j.status)))
   popupGame('<div data-game="'+g.id+'">'+heading+'<p>'+esc(g.title)+'</p>'+
     (submit?button('submit','Сдать результат',submit.job,'tgMain tgFull'):'')+
     (sample?portals(g.id):'')+button('detail','К игре',g.id,'tgMain')+' '+button('close','Все темы')+help()+'</div>')
 }
 if(sample)mount(document.querySelector('[data-tk-home]'))
 return {enabled,view,hub,legacy,mount,reset,links}
})()
