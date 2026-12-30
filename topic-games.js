'use strict'
const topicGames=(()=>{
 const sample=!!document.querySelector('[data-revizor]')
 const names={en:'Английский язык',ru:'Русский язык',math:'Математика',physics:'Физика',social:'Обществознание',history:'История',cs:'Информатика',zh:'Китайский язык'}
 const short={...names,en:'Английский',ru:'Русский',zh:'Китайский'}
 const modes={
"life":"Три жизни","truth":"Верю или нет","speed":"Спринт","grid":"Крестики-нолики","tower":"Башня знаний","safe":"Код сейфа","practice":"Точный счёт",
"fleet":"Карта сокровищ","four":"Три фишки","maze":"Лабиринт","memory":"Найди пару","lights":"Светлячки","puzzle":"Собери картинку","mines":"Сапёр","stones":"Последний камень","reversi":"Переворот","boxes":"Квадраты","snake":"Змейка","sum":"Ровно 21","master":"Цветовой шифр","hanoi":"Пирамида","bridge":"Трубопровод","queens":"Четыре ферзя","paint":"Витраж","sudoku":"Мини-судоку","word":"Рассыпанные буквы","laser":"Луч и зеркала","duel":"Дуэль","risk":"Банк очков","target":"Попади в цель"
}
 const h=x=>String(x??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'})[c])
 const norm=x=>String(x||'').trim().toLocaleLowerCase('ru').replaceAll('ё','е')
 const mm=x=>{const n=Math.max(0,Math.ceil(x));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
 const fmt=n=>Number(n).toLocaleString('ru')
 const pct=n=>(n/100).toLocaleString('ru',{maximumFractionDigits:2})+'%'
 const words=(n,one,few,many)=>fmt(n)+' '+(n%100>10&&n%100<15?many:n%10===1?one:n%10>=2&&n%10<=4?few:many)
 const coins=n=>words(n,'монета','монеты','монет')
 const fmtLevel=x=>/^\d+$/.test(x)?x+' класс':x
 const clock=()=>Math.floor(Date.now()/1000)+clockOffset
 const btn=(a,text,k='',cl='',attrs='')=>`<button type="button" class="tgBtn ${cl}" data-tg="${a}" data-value="${h(k)}" ${attrs}>${text}</button>`
 const pill=(a,text,k,active,cl='')=>btn(a,text,k,cl+(active?' isOn':''),'aria-pressed="'+!!active+'"')
 const option=(k,t,v)=>'<option value="'+h(k)+'" '+(String(k)===String(v)?'selected':'')+'>'+h(t)+'</option>'
 const op=(action,data={})=>api('action',{op:'topic_'+action,...data})
 const mutate=(action,data={})=>send({op:'topic_'+action,ticket:crypto.randomUUID(),...data})
 const enabled=()=>sample||(!demoMode&&!S?.showcase&&!S?.teachingView&&!me?.personal&&!S?.guest&&!S?.accessOnly&&!schoolPreview.enabled)
 const learner=()=>!sample&&me?.role==='pupil'
 const admin=()=>!sample&&['admin','owner'].includes(me?.role)
 const staff=()=>!sample&&(admin()||me?.role==='teacher')
 const legacy=()=>staff()&&tab==='author'
 const main=()=>document.querySelector('[data-tg-main]')
 const val=k=>room.querySelector('[data-'+k+']')?.value
 const inputNumber=k=>room.querySelector('[data-'+k+']').valueAsNumber
 const takeNumber=k=>{const n=inputNumber(k);if(!Number.isInteger(n))throw Error('Введите целое число.');return n}
 const topic=key=>lookup.get((key||'').split('~')[0])
 const mode=key=>(key||'').split('~')[1]
 const label=key=>(modes[mode(key)]||'')+' · '+(topic(key)?.title||'')
 const price=k=>data.offers?.[k]||data.offers?.[topic(k)?.id]||data.default
 const activePromo=k=>data.promos?.[k]?.ends>clock()?data.promos[k]:null
 const multiplier=k=>Math.max(price(k)?.mult||1,activePromo(k)?.mult||1,activePromo('*')?.mult||1)
 const lessons=k=>data.links?.filter(l=>l.game===k&&l.end>clock())||[]
 const owned=k=>data.allGames||data.rights?.[k]?.until===0
 const rented=k=>data.rights?.[k]?.until>clock()
 const unlocked=k=>owned(k)||rented(k)||lessons(k).some(l=>l.start<=clock())
 const permit=t=>data.allTopics||perms.has(t.id)
 let boundaryTimer=0
 function left(k){
    const now=clock(),d=data.day
    const access=lessons(k).filter(a=>a.start<=now)
    const selected=access.find(x=>x.job&&x.open&&x.job===pendingJob)
    const right=Math.max(owned(k)?d.reset:0,data.rights?.[k]?.until||0,...access.map(x=>x.end))
    return Math.max(0,Math.min(1800-(data.time?.[k]?.used||0),d.budget-d.used,d.reset-now,(selected?.end??right)-now))
 }
 function scheduleBoundary(){
    clearTimeout(boundaryTimer)
    if(!learner()||!data.day)return
    const now=clock()
    let end=data.day.reset
    for(const records of [data.links||[],Object.values(data.rights||{}),Object.values(data.promos||{})]){
       for(const r of records)for(const dt of [r.start,r.end,r.until,r.ends])if(dt>now&&dt<end)end=dt
    }
    boundaryTimer=setTimeout(async()=>{
       if(!enabled()||!learner()||run||!main()?.isConnected)return
       const current=room?.querySelector('[data-tg-detail]')
       await refresh()
       if(!run&&current?.isConnected&&room?.open)details(current.dataset.unit)
    },Math.max(1000,(end-now)*1000)+150)
 }
 const boards={}
 const cell=(key,html,label,classes='',disabled=false)=>btn('cell',html,key,'tgCell '+classes,'aria-label="'+h(label)+'" '+(disabled?'disabled':''))
 const board=(cols,html,classes='')=>'<div class="tgBoard c'+cols+' '+classes+'">'+html+'</div>'
 const saved=(key,fallback='')=>{try{return sessionStorage.getItem('topic2.'+key)||fallback}catch{return fallback}}
 const save=(key,value)=>{try{if(value==null)sessionStorage.removeItem('topic2.'+key);else sessionStorage.setItem('topic2.'+key,value)}catch{}}
 const prefKey=t=>'difficulty.'+(sample?'preview':me.uid)+'.'+t.id
 function pref(t){
    try{const v=localStorage.getItem(prefKey(t));if(t.difficulty?.includes(v)||v==='')return v}catch{}
    return t.difficulty?.includes(t.cefr)?t.cefr:''
 }
 let tab='all',schoolSubject='',level='',section='',query='',limit=16,selected='',pending='',pendingJob='',focusSlot=null
 let epoch=0,clockOffset=0,data,lookup=new Map(),perms=new Set(),available=new Set(),route='',room,run,bag=[],assigning=[],who='',scopeInfo,limitInfo,tokenIndex=0,focusY=0
 let savedPair='',savedDeadline='',dialogOrigin=null,lastCard='',rewardRefreshed=0


// English illustrations for the shared school game UI. No external files, ids, or answer data.
const englishArt = (()=>{
 const ink='#291d51', white='#fffefa', yellow='#ffda54', blue='#63cdfd', pink='#ff7198', green='#7be5b6', grape='#a88aff', apricot='#ffae73'
 const colours=[yellow,green,pink,blue,grape,apricot]
 const safe=v=>String(v||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
 function hash(x){let n=0;for(const c of String(x))n=(n*31+c.codePointAt(0))>>>0;return n}
 const p=(d,f='none',s=ink,w=3.5)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>'
 const box=(x,y,w,h,r,f,s=ink)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" stroke="'+s+'"/>'
 const dot=(x,y,r,f,s=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'"/>'
 const group=(v,x,y,r=0,z=1,cl='')=>'<g class="'+cl+'" transform="translate('+x+' '+y+') rotate('+r+') scale('+z+')">'+v+'</g>'
 const ticks=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const symbol=(x,y,c,h=23,f=ink)=>'<text x="'+x+'" y="'+y+'" font-weight="800" font-size="'+h+'" text-anchor="middle" fill="'+f+'" stroke="none">'+safe(c)+'</text>'
 const shine=(x,y,k,f)=>group(p('M0 -12Q2 -2 11 0Q2 2 0 12Q-2 2 -11 0Q-2 -2 0 -12Z',f,ink,2.5),x,y,0,k)
 const face=(x,y)=>group(dot(-11,-2,2.8,ink,'none')+dot(11,-2,2.8,ink,'none')+p('M-5 5Q0 11 5 5','none',ink,2.6),x,y)
 const thing={
 bowl:(a,b)=>p('M53 57L77 12Q81 6 87 14L66 55Z',white)+p('M13 49Q19 29 33 36Q43 22 53 37Q70 30 86 49Z','#ffe5ac')+p('M7 48H93Q88 84 50 84Q12 84 7 48Z',a)+p('M14 61H86M28 86H72M23 24Q15 17 24 9M43 22Q35 15 44 7'),
 truck:(a,b)=>box(4,18,53,54,6,a)+p('M57 35H79L95 54V73H57Z',b)+p('M65 41H76L87 55H65Z',white)+dot(25,74,12,ink)+dot(25,74,5,white)+dot(75,74,12,ink)+dot(75,74,5,white)+p('M14 30H35M14 40H25','none',white,4),
 glasses:(a,b)=>p('M7 55L16 23H29M93 55L84 23H71M39 49Q50 42 61 49')+dot(27,56,20,a)+dot(73,56,20,a)+p('M16 56L26 46M62 56L72 46','none',white,5),
 moon:(a,b)=>p('M60 8C22 5 -5 59 32 84Q67 105 91 63Q51 74 47 39Q45 20 60 8Z',yellow)+shine(75,34,1,white)+shine(60,47,.58,white),
 fish:(a,b)=>p('M69 48L93 29 89 68Z',a)+p('M31 28Q44 5 59 28L58 70Q47 87 35 69Z',b)+p('M7 52Q30 5 76 49Q36 92 7 52Z',a)+dot(25,45,4,ink)+p('M37 32Q51 50 37 68M49 47l12 4-12 6Z',b)+dot(13,26,5,white),
 bread:(a,b)=>p('M18 47Q-1 36 12 21Q24 7 50 9Q80 7 90 22Q101 40 82 47V87H18Z',apricot)+p('M26 42Q1 21 49 17Q98 21 74 42V79H26Z','#fff2c7')+face(50,49),
 basket:(a,b)=>dot(50,49,42,'#ffa458')+p('M8 49H92M50 7V91M18 22Q53 51 18 76M82 22Q47 51 82 76'),
 shoes:(a,b)=>p('M12 42V24H32L53 44Q64 55 84 55Q95 55 92 76H8Z',a)+box(7,71,86,11,4,white)+p('M31 25Q35 46 11 40M43 36l-9 7m18 1l-9 7m18 0l-8 7'),
 book:(a,b)=>p('M5 21Q26 12 50 24Q74 12 95 21V84Q69 77 50 89Q29 77 5 84Z',a)+p('M9 14Q32 9 50 21Q69 9 91 14V76Q69 70 50 81Q31 70 9 76Z',white)+p('M50 21V81M20 33l18 3m-18 10l18 3m-18 9l12 2M61 36l18-3m-18 16l18-3')+p('M67 14v17l6-5 6 3V12Z',b),
 pencil:(a,b)=>group(p('M37 21Q37 11 44 11H56Q63 11 63 21V71L50 92 37 71Z',a)+p('M37 71H63L50 92Z',white)+p('M45 84h10l-5 8Z',ink)+box(36,23,28,10,3,b)+p('M47 39v25','none',white,5),50,-18,38),
 lens:(a,b)=>p('M55 68L79 93Q90 98 92 85L68 59Z',a)+dot(42,40,33,b)+dot(42,40,24,white)+p('M27 38Q28 29 38 26','none',blue,5),
 blocks:(a,b)=>group(box(30,9,40,40,7,white)+symbol(50,38,'A',27)+box(10,50,40,40,7,a)+symbol(30,79,'B',27)+box(50,50,40,40,7,b)+symbol(70,79,'C',27),0,0),
 wave:(a,b)=>ticks(7,i=>{const h=[16,48,24,77,43,60,24][i];return box(6+13*i,50-h/2,10,h,5,[a,b,white][i%3])}),
 phones:(a,b)=>p('M12 61V43C12 -2 88 -2 88 43V61H79V44C79 11 21 11 21 44V61Z',a)+box(8,47,21,36,10,b)+box(71,47,21,36,10,b)+box(21,44,12,42,6,white)+box(67,44,12,42,6,white)+p('M42 54v13m8-19v25m8-22v18'),
 mic:(a,b)=>p('M18 43C18 89 82 89 82 43M50 76V89M29 91H71')+box(28,6,44,57,22,a)+p('M30 25h10m-11 11h11m20-11h10m-10 11h11')+dot(50,50,4,white),
 chat:(a,b)=>p('M10 43Q10 21 30 21H70Q90 21 90 43V55Q90 74 70 74H49L26 90 29 74Q10 74 10 55Z',a)+ticks(3,i=>dot(32+i*18,48,5,i===1?b:white)),
 quiz:(a,b)=>p('M6 40Q6 10 49 10Q91 10 91 43Q91 74 49 74H43L22 91 24 71Q6 64 6 40Z',a)+p('M37 33C37 18 65 18 65 33Q65 40 52 45L50 50','none',ink,7)+dot(50,61,3.8,ink,'none'),
 die:(a,b)=>p('M11 26L48 8 89 26V73L50 93 11 73Z',a)+p('M11 26L48 8 89 26 50 44Z',white)+p('M50 44L89 26V73L50 93Z',b)+[[50,26],[23,42],[31,55],[39,68],[62,52],[77,45],[62,75],[77,68]].map(([x,y])=>dot(x,y,4,ink,'none')).join(''),
 toy:(a,b)=>dot(20,23,14,a)+dot(80,23,14,a)+box(25,46,50,44,19,b)+dot(22,77,14,a)+dot(78,77,14,a)+dot(50,39,32,a)+dot(50,50,14,white)+face(50,43)+p('M46 46h8l-4 4Z',ink),
 cat:(a,b)=>p('M12 43L11 12 35 26Q50 21 65 26L89 12 88 43Q98 91 50 91Q2 91 12 43Z',a)+p('M13 43l12 3m-14 7l12 2m64-12l-12 3m14 7l-12 2M45 63h10l-5 5Z',pink)+dot(34,54,4,ink,'none')+dot(66,54,4,ink,'none')+p('M50 68q-6 10 -13 3m13 -3q6 10 13 3M8 65l17 1M8 77l15 -4M92 65l-17 1M92 77l-15 -4')+p('M44 25l6 10 6-10',b),
 dog:(a,b)=>box(16,14,68,76,30,a)+p('M28 16C12 3 -4 69 15 63Q30 56 28 16ZM72 16C88 3 104 69 85 63Q70 56 72 16Z',b)+dot(50,64,18,white)+dot(50,60,6,ink)+p('M43 70v9a7 7 0 0 0 14 0v-9Z',pink)+dot(36,45,4,ink,'none')+dot(64,45,4,ink,'none'),
 ball:(a,b)=>dot(50,50,42,white)+p('M50 30L68 45 61 65H39L32 45ZM36 11L50 18 64 11M9 42l10 2-4 18-6 1M91 42l-10 2 4 18 6 1M25 83l11-5 8 12m31-7l-11-5-8 12',a)+p('M50 18V30M19 44l13 1m36 0l13-1M36 78l3-13m25 13l-3-13'),
 cup:(a,b)=>p('M74 39H84C103 39 91 70 73 68',white)+p('M11 32H77V55Q77 84 44 84Q11 84 11 55Z',a)+face(44,54)+p('M11 85H90M33 22c-9-6 6-9 0-15m21 15c-9-6 6-9 0-15'),
 food:(a,b)=>p('M9 50Q16 6 50 10Q84 6 91 50Z',yellow)+box(10,69,80,18,9,yellow)+box(7,57,86,15,8,'#bc775d')+p('M11 51L20 59 30 51 40 59 50 51 60 59 70 51 80 59 90 51Z',green)+p('M29 32l3 -3m13-7h4m11 13l3 2m9-9l-3 -3','none',white,5),
 fruit:(a,b)=>p('M49 32C4 8 2 66 30 89Q39 96 50 90Q64 97 73 87C99 60 91 10 49 32Z',pink)+p('M49 33Q52 16 41 9M51 23Q59 2 82 10Q73 31 51 23Z',green)+p('M23 54q0-12 9-13','none',white,5)+face(53,60),
 cake:(a,b)=>box(12,43,76,40,9,a)+p('M12 53V44Q12 33 23 33H77Q88 33 88 44V53Q84 66 73 57Q64 51 59 60Q50 72 40 60Q33 51 24 58Q15 62 12 53Z',white)+p('M9 86H91M13 72H87')+ticks(3,i=>group(box(-4,20,8,13,1,b)+p('M0 6C-11 17 7 25 4 14Z',yellow),30+20*i,0)),
 gift:(a,b)=>p('M50 34C-12 20 35 -9 50 34C65 -9 112 20 50 34Z',b)+box(15,34,70,55,5,a)+box(9,31,82,18,5,a)+box(42,31,16,58,2,b),
 paint:(a,b)=>p('M8 57C-2 13 65 -7 85 28Q95 46 79 49C57 52 84 73 58 85C35 96 13 79 8 57Z',white)+dot(52,63,7,'#d8edff')+[[24,41,green],[42,25,yellow],[65,31,pink],[26,66,blue]].map(([x,y,f])=>dot(x,y,8,f)).join('')+p('M63 76L89 41 96 46 74 84Z',apricot)+p('M63 76Q48 76 46 94Q75 94 74 84Z',grape),
 shirt:(a,b)=>p('M8 30L30 11H39Q50 27 61 11H70L92 30 80 48 70 41V89H30V41L20 48Z',a)+p('M32 67H68M32 77H68','none',white,6)+shine(50,44,1,b),
 bag:(a,b)=>p('M33 22V13Q50 1 67 13V22')+box(9,51,82,36,9,b)+box(18,17,64,74,19,a)+box(26,53,48,31,8,white)+p('M28 64H72M60 65v6M33 37H67')+dot(39,37,3,ink),
 home:(a,b)=>box(19,38,62,50,4,white)+p('M8 43L50 8 92 43 85 50 50 21 15 50Z',a)+box(30,57,19,31,3,b)+box(57,54,15,15,1,blue)+dot(43,74,1,ink)+p('M10 88H90'),
 town:(a,b)=>box(10,34,35,54,3,white)+box(37,10,33,78,3,a)+box(63,50,28,38,3,b)+ticks(6,i=>p('M'+(i<2?19:i<5?46:72)+' '+[46,61,23,37,51,63][i]+'h2m8 0h2','none',ink,5))+p('M6 89H95M48 87V71H58V87',white),
 tree:(a,b)=>p('M46 56H56L60 93H40Z',apricot)+p('M28 71C3 73 3 39 21 36C14 -3 79 -1 74 35C103 43 89 80 66 71Z',green)+p('M50 84V35M50 62L34 48M50 53L62 40')+dot(33,33,5,pink)+dot(70,56,5,yellow),
 sun:(a,b)=>ticks(8,i=>group(p('M0 -33V-43','none',ink,4),50,50,i*45))+dot(50,50,26,yellow)+face(50,50),
 rain:(a,b)=>p('M21 61C-1 59 5 29 26 30C33 -5 78 3 76 31C104 32 95 64 79 61Z',white)+ticks(4,i=>p('M'+(30+16*i)+' '+(70+i%2*6)+'l-6 12','none','#3276ce',6)),
 mountain:(a,b)=>dot(68,29,17,yellow)+p('M3 87L38 17 75 87Z',a)+p('M23 47L38 17 54 47 44 43 38 50 32 43Z',white)+p('M47 87L73 39 97 87Z',green)+p('M65 54L73 39 82 54 73 51Z',white),
 plane:(a,b)=>group(p('M42 40L43 20Q50 -3 57 20L58 40 91 59V68L58 58 56 76 68 84V92L50 87 32 92V84L44 76 42 58 9 68V59Z',white)+p('M44 32Q50 27 56 32M50 74V83','none',ink,4)+p('M12 60l10-5m56 0l10 5','none',b,5),41,-19,32),
 ticket:(a,b)=>p('M7 22H93V40C80 40 80 59 93 59V78H7V59C21 59 21 40 7 40Z',a)+p('M69 25v7m0 9v7m0 9v7m0 9v3')+shine(42,49,1.8,white),
 train:(a,b)=>p('M33 72L13 96M67 72L87 96M25 91H75')+box(17,7,66,72,16,a)+box(24,25,52,26,5,white)+p('M42 16H58M50 27V50M29 45l9-10m20 8l6-7')+dot(33,65,6,yellow)+dot(67,65,6,yellow),
 bike:(a,b)=>dot(22,67,18,white)+dot(78,67,18,white)+p('M22 67L37 37 53 67H22M34 30L53 67 67 41H37M78 67L63 20H77M26 30H40','none',ink,4.5)+dot(53,67,5,a),
 boat:(a,b)=>p('M50 9V65H10L50 13Z',white)+p('M57 21L87 65H57Z',a)+p('M5 70H95L79 88H21Z',b)+p('M6 89q10-6 18 0t18 0t18 0t18 0t18 0','none','#3276ce',4),
 map:(a,b)=>p('M7 24L35 12 65 24 93 12V76L65 88 35 76 7 88Z',green)+p('M35 12V76L65 88V24Z',white)+p('M11 65L29 49 46 62 75 36','none','#3276ce',5)+p('M67 55C63 49 47 34 47 23A20 20 0 0 1 87 23C87 33 70 52 67 55Z',pink)+dot(67,24,8,white),
 globe:(a,b)=>dot(50,49,41,blue)+p('M12 35Q24 8 48 9L57 18 49 29 34 33 28 45 39 51 35 60 13 48Z M37 54L57 57 63 65 52 73 47 86 41 67 34 64Z M78 21L64 33 72 49 85 51 89 35Z',green)+p('M14 88Q63 95 86 64Q99 48 93 41M9 81Q1 74 11 62','none',ink,2.5),
 clock:(a,b)=>p('M30 79L21 92M70 79L79 92M14 32Q0 17 19 9Q28 5 34 15ZM66 15Q72 5 81 9Q100 17 86 32Z',b)+dot(50,51,37,a)+dot(50,51,29,white)+p('M50 31V51L65 58','none',ink,5)+dot(50,51,4,pink),
 date:(a,b)=>box(11,17,78,72,10,white)+p('M11 38V27Q11 17 21 17H79Q89 17 89 27V38Z',a)+p('M29 10V26M71 10V26','none',ink,6)+ticks(6,i=>box(23+i%3*20,48+Math.floor(i/3)*19,12,12,3,i===4?b:i===5?white:a)),
 mail:(a,b)=>box(6,19,88,64,8,white)+p('M10 79L51 43 90 79M8 24L51 60 92 24',a)+dot(51,56,8,b),
 phone:(a,b)=>box(22,5,56,90,10,a)+box(28,14,44,65,4,white)+p('M44 87H56')+p('M34 37Q34 30 41 30H59Q66 30 66 37V47Q66 54 59 54H51L42 63V54Q34 54 34 47Z',b),
 screen:(a,b)=>box(10,13,80,62,7,a)+box(17,20,66,46,3,white)+p('M4 75H96L89 87H11Z',b)+dot(50,37,9,apricot)+p('M33 65Q35 42 51 47Q67 47 67 65Z',a),
 photo:(a,b)=>box(6,15,88,72,4,white)+box(13,22,74,51,1,blue)+dot(67,37,9,yellow)+p('M13 67L38 36 58 59 68 49 87 66V73H13Z',green),
 key:(a,b)=>p('M35 42A25 25 0 1 1 53 61L44 71 33 70 34 82 25 82 25 92H8V75Z',yellow)+dot(70,28,7,white),
 light:(a,b)=>p('M36 72C36 53 19 58 19 34A31 30 0 1 1 81 34C81 57 64 55 64 72Z',yellow)+box(34,70,32,13,5,white)+p('M39 83h22Q50 100 39 83ZM45 69L39 37 50 46 61 37 55 69'),
 music:(a,b)=>p('M32 71V22L83 9V58H74V27L42 35V70Z',a)+dot(28,73,14,b)+dot(70,62,14,b),
 trophy:(a,b)=>p('M26 27H7Q8 59 35 56M74 27H93Q92 59 65 56M46 59V80H54V59Z',yellow)+p('M23 13H77Q76 64 50 64Q24 64 23 13Z',yellow)+shine(50,35,1.3,white)+box(27,77,46,13,4,b),
 heart:(a,b)=>p('M50 89C-43 28 36 -13 50 29C64 -13 143 28 50 89Z',pink)+face(50,50)+p('M23 36q-1 -10 9-11','none',white,5),
 friends:(a,b)=>p('M2 87Q3 49 31 51Q60 51 60 87Z',a)+dot(31,35,21,'#ffcca1')+p('M11 32Q9 9 34 12Q52 15 52 31Q29 32 26 22Q23 29 11 32Z','#905444')+group(face(0,0),31,39,0,.7)+p('M42 87Q44 50 71 51Q97 52 98 87Z',b)+dot(71,37,21,'#c98761')+p('M50 35Q43 10 63 14Q78 -2 87 18Q97 17 92 35L75 26Q72 37 50 35Z',ink)+group(face(0,0),71,42,0,.7),
 tooth:(a,b)=>p('M50 17C9 -6 3 30 19 56Q24 92 35 90C44 90 39 55 50 55C61 55 56 90 65 90Q76 92 81 56C97 30 91 -6 50 17Z',white)+face(50,37)+shine(86,15,.9,yellow),
 coins:(a,b)=>ticks(4,i=>box(7,73-13*i,50,14,6,yellow))+dot(66,58,28,yellow)+dot(66,58,20,'#ffe698')+shine(66,58,1.25,white),
 graph:(a,b)=>box(6,13,88,74,7,white)+box(18,54,15,20,2,a)+box(43,44,15,30,2,b)+box(68,30,15,44,2,green)+p('M17 74H84'),
 pie:(a,b)=>p('M46 14A38 38 0 1 0 84 52H46Z',a)+p('M54 6A39 39 0 0 1 93 45H54Z',b)+p('M46 52L73 79A38 38 0 0 1 19 79Z',white),
 report:(a,b)=>box(16,11,68,82,6,a)+box(23,20,54,66,3,white)+box(34,6,32,17,6,b)+ticks(3,i=>p('M30 '+(37+i*18)+'l4 4 7-9m8 5h18')),
 paper:(a,b)=>p('M15 9H69L86 26V91H15Z',white)+p('M69 9V26H86Z',a)+box(24,23,30,22,3,b)+p('M24 55H73M24 66H73M24 77H53'),
 lab:(a,b)=>p('M36 9H64V19H61V41L88 78Q94 91 79 91H21Q6 91 12 78L39 41V19H36Z',white)+p('M24 62Q39 54 49 60T74 59L88 78Q94 91 79 91H21Q6 91 12 78Z',a)+dot(39,73,6,white)+dot(58,80,4,b)+dot(52,49,4,blue),
 museum:(a,b)=>box(9,78,82,11,3,a)+ticks(4,i=>box(16+19*i,39,11,39,1,white))+p('M5 38L50 10 95 38Z',a)+dot(50,27,5,b),
 case:(a,b)=>p('M36 26V12H64V26')+box(8,23,84,62,9,b)+p('M8 34Q8 23 21 23H79Q92 23 92 34V54H8Z',a)+box(41,46,18,16,4,white),
 brush:(a,b)=>p('M38 61L79 9Q87 1 93 12L50 70Z',apricot)+p('M19 52Q41 57 45 43L71 64Q64 69 67 84L64 94Q32 94 4 70Z',a)+p('M15 77l9-9m5 17l7-11m7 16l4-9M32 51L67 78'),
 tent:(a,b)=>p('M6 87L47 13 94 87Z',a)+p('M24 87L48 46 72 87Z',white)+p('M40 8L57 30M55 8L40 30M47 47V87M5 87H95'),
 ring:(a,b)=>p('M27 39C18 12 55 6 64 28L72 46Q78 69 55 68L43 47Q36 31 28 40Z',a)+p('M68 59C81 84 42 97 31 73L21 52Q14 32 34 31L47 56Q57 70 68 59Z',b)+p('M44 34L57 65','none',white,5),
 puzzle:(a,b)=>p('M9 20H36C26 -3 68 -3 57 20H80V45C104 33 104 77 80 66V89H54C67 63 24 63 37 89H9V64C32 76 32 35 9 46Z',a)+face(49,46),
 number:(a,b)=>box(10,11,80,78,10,a)+box(19,20,62,22,4,white)+symbol(50,38,'123',19)+ticks(6,i=>box(21+i%3*22,51+Math.floor(i/3)*16,14,10,2,i===5?b:white)),
 flag:(a,b)=>p('M21 91V10')+p('M22 12Q45 3 56 14Q68 24 90 15V57Q72 66 55 55Q42 47 22 56Z',a)+shine(52,33,.9,white)+p('M7 91H39'),
 sign:(a,b)=>box(44,6,12,88,4,white)+p('M10 14H75L91 29 75 44H10Z',a)+p('M90 51H25L9 66 25 81H90Z',b)+p('M33 29h32l-7-7m7 7l-7 7M66 66H34l7-7m-7 7l7 7'),
 sofa:(a,b)=>box(11,25,78,50,15,a)+box(20,34,30,27,6,white)+box(50,34,30,27,6,white)+p('M17 75V85M83 75V85','none',ink,6)+p('M6 75V54Q6 41 21 50V60H79V50Q94 41 94 54V75Z',b),
 wrench:(a,b)=>p('M44 45C39 24 54 6 74 11L61 25 74 38 89 24C96 46 74 61 57 58L26 89Q10 96 9 76Z',a)+dot(23,77,5,white)
 }
 const pairs={}
 const assign=(ids,x,y)=>ids.split(' ').forEach(id=>pairs['en-extra-'+id]=[x,y])
 const plan=`
blocks cat round
blocks friends heads
sun blocks tails
blocks ball double
number blocks howlong
fish wave start
die flag playtime
tree lens hiding
mic pencil lips
wave phones nasal
puzzle blocks blend
book blocks ends
blocks flag fronts
mic wave voiced
cat dog rhymecat
wave chat wvh
home cup party
paint pencil art-club
toy die toy-trade
bread cup lunch
book home families
wave boat oa-ee
blocks mic vowel-r
moon book oo-two
blocks quiz y
wave blocks sibilant
moon wave rhymenight
basket ball games
bowl cup snack
shirt glasses wear
quiz book repair
bag lens lost
flag friends team
screen chat video-call
sun wave voice-pair
mic quiz th
toy sun oi-ou
tent blocks clusters
wave sun vowel-w
town blocks c-rule
boat chat long-short
bike plane ride
home cup make-bed
quiz coins questions
toy bag position
light music light
date clock meet
dog heart pet-sitting
mountain sign trail
book cup ea
blocks wave verb-s
music sun vowel-u
blocks pencil g-j
lens tree look
train map transport
sun gift time-greetings
book friends library
sun clock time-parts
phones mic verb-music
chat mic tell
clock mail wait
tooth heart tooth
ticket museum ticket
cup quiz wrong-order
mail cake invite
wave lens unstressed
book mic silent-gh
coins shoes cost
map sign reach
map plane travel
truck train board
food home eat-out
bag clock lose
lab heart adjs
phone clock phone
cup phone orders
clock sign how
bag sign fetch
home mic lost-sounds
clock sun wake
home friends guest
lens blocks ough
mic lens stress-end
plane case tourist
paint heart ing-interest
sign heart worth
trophy ball win
rain sun weather
number pencil make-do
book heart say-learn
friends heart make-friends
date flag deadline
chat heart fault
train clock timetable
map train pick
brush sofa tidy
shirt coins try
friends report workgroup
mic book stress-prefix
mail pencil noun-form
graph light effect
clock paper late
flag trophy hard
sign puzzle despite
light ring reason
puzzle light verbs-prep
trophy chat adj-prep
sign wrench control
paper case news
paint globe made
lens light secret
report pencil school-work
ball flag sport
plane ticket travel-off
heart chat empathy
graph paper rise
sofa cat lie
chat gift compliment
clock coins waste
light chat suggest
date light remind
paper screen newsverbs
ring puzzle noun-prep
clock train time-idiom
case sign work
friends chat get-relations
music light turns
date sign postpone
wrench light break
chat friends negotiation
bike clock keep
light lens come
case light put
screen key online
paper mic bring
coins graph economic
shoes shirt fit
puzzle friends as-like
chat trophy adv-intensifiers
heart lens confuse
mail case formal-request
pie graph comparison
mic case interview
bag mail complaint
mail date apology
mail chat register
puzzle friends idiom-work
trophy graph rank
report lens plan
music mic run
case mail set
key mail assure
museum book historic
screen key access
lens report claim
ring paper prep-adj
book number plural
paper lens correlation
graph quiz hedge
mic friends moderator
pencil chat peer-review
sign die idiom-decision
lab report trial
book lens archive
pie friends share
mic paper read-ed
chat bike oge-doing
bag mic oge-school
town mic oge-place
mail friends oge-mail-etiquette
date plane oge-date
cat book oge-pet
date clock oge-habit
ball report oge-training
gift coins oge-fair
book key oge-library
sign quiz oge-choice
tree book oge-garden
cake gift oge-birthday
tent clock oge-camp
mic phones oge-podcast
bike flag oge-cycle
mic lab academic-stress
quiz blocks ege-direct
photo lab ege-project
light report ege-solution
friends quiz ege-friend
pie paper ege-poll
graph lens ege-limit
pencil paper ege-revision
report trophy ege-policy
museum lens ege-museum
town tree ege-cities
book paper ege-writing
lab lens ege-evidence
light museum ege-history
graph number gap
pie number ratio
graph date shift
pie pencil fraction`
 for(const line of plan.trim().split('\n')){const [x,y,...ids]=line.split(' ');assign(ids.join(' '),x,y)}
 const lex=[
 [/\b(bowls?|porridge|rice|soup)\b|каша|миска/,'bowl'],[/\b(truck|lorry|van|car|cab|taxi)\b|грузовик|автомобил/,'truck'],
 [/\b(glasses|sunglasses)\b|очк[иа]/,'glasses'],[/\b(moon|night|stars?)\b|ночь|луна/,'moon'],
 [/\b(fish|fishing)\b|рыб/,'fish'],[/\b(bread|toast|sandwich)\b|хлеб/,'bread'],
 [/\b(basketball)\b|баскетбол/,'basket'],[/\b(boots?|shoes?|trainers)\b|обув/,'shoes'],
 [/\b(cat|cats|kitten|kittens)\b|котён|кошк|котят/,'cat'],[/\b(dogs?|pupp(y|ies)|pets?)\b|собак|питомц|животн|зоопарк/,'dog'],
 [/\b(bikes?|cycling|bicycle|cycle)\b|велосипед/,'bike'],[/\b(trains?|buses|bus|station|railway|tram)\b|транспорт|поезд |метро/,'train'],
 [/\b(ticket|tickets|fare)\b|билет/,'ticket'],[/\b(plane|planes|flight|airport)\b|самолёт|полёт|за рубеж/,'plane'],
 [/\b(ships?|boat|sail|sea|ocean)\b|кораб|морск/,'boat'],[/\b(camp|camping|tent)\b|лагер|палатк/,'tent'],
 [/\b(garden|trees?|forest|parks?|plants?)\b|природ|эколог|растен|окружающ/,'tree'],
 [/\b(sun|sunny|sunshine)\b|солнц/,'sun'],[/\b(rain|umbrella|snow|rainy|cloud|storm)\b|погод|климат|дожд/,'rain'],
 [/\b(art|paint|artist|drawing|colour|color|colours)\b|рисова|цвет[аыу]|красок|искусств/,'paint'],
 [/\b(gift|presents?|surprise)\b|подар|праздник/,'gift'],[/\b(birthday|cakes?|party)\b|день рождения|праздн/,'cake'],
 [/\b(toys?|teddy|doll|bear)\b|игруш/,'toy'],[/\b(apple|apples|fruits?|berries|oranges?)\b|фрукт|ягод|овощ/,'fruit'],
 [/\b(cup|tea|milk|coffee|water|drink|juice|cups)\b|напитк|чашк/,'cup'],[/\b(cafe|dinner|lunch|food|burger|bread|meal|restaurant|breakfast|kitchen)\b|питани|продукт|кухн|ед[ау] |блюд|пищев/,'food'],
 [/\b(match|tennis|sport|sports|ball|football|chess|team|basketball|games?)\b|спорт|соревн|подвижн|движен/,'ball'],
 [/\b(prize|winner|medal|award|race|won)\b|побед|выдающ|достижен/,'trophy'],
 [/\b(clothes|dress|wear|jeans|coat|shirt|skirt|shoes|hat|jacket|boots?)\b|мод[аые]|одежд|обув|стил[ьяе]/,'shirt'],
 [/\b(money|cost|price|pay|paid|pounds?|cash|shop|shopping|bought)\b|покуп|деньги|расход|магазин|эконом/,'coins'],
 [/\b(phones?|call|mobile)\b|телефон/,'phone'],[/\b(key|keys|lock)\b|безопасност/,'key'],
 [/\b(computer|screen|tablet|internet|online|web|laptop)\b|технолог|технич|сети|сетях|интернет|цифров/,'screen'],
 [/\b(music|songs?|piano|concert|guitar)\b|музык|концерт/,'music'],[/\b(camera|photos?|pictures?|film|video)\b|фотог|кадр|кино|фильм/,'photo'],
 [/\b(friends?|mum|dad|mother|father|parents|brother|sister|family|grandma)\b|семь|семей|дру[жзг]|близк|внешност|портрет|сверстник|ссор|родствен|отношени[яй]|поведен/,'friends'],
 [/\b(hearts?|love)\b|самочувств|здоров|чувств|эмоци|врач|тел[ао] |пяток/,'heart'],
 [/\b(library|books?|stories|novel|author)\b|книг|писател|чтени[еяю] |литератур/,'book'],
 [/\b(museum|exhibition|castle|monument|history)\b|музе|истори|прошло[гме]|обыча[ия]|культур/,'museum'],
 [/\b(science|scientist|experiment|lab)\b|наук|науч|опыт|открыти/,'lab'],
 [/\b(school|classroom|pupils?|bag|bags|classmate)\b|школ[аеуыь]|учеб|образован/,'bag'],
 [/\b(home|house|bedroom|flat|living room|room)\b|жиль|комнат|дом[аеуы ]|квартир/,'home'],
 [/\b(city|cities|town|village|street|bridge)\b|город|сел[аь]|столиц|улиц/,'town'],
 [/\b(countries|country|world|planet|earth)\b|стран[ыа]|географ|росси|вселен|обществ|иностран|язык[аи]/,'globe'],
 [/\b(hike|mountains?|hill)\b|каникул|поход|горн/,'mountain'],[/\b(travel|map|holiday|tour|trip|journey)\b|путешеств|тури[зс]|отдых|маршрут|поездк|направлен/,'map'],
 [/\b(job|work|career|interview|office)\b|професс|работ[аеуы]|делова|трудо/,'case'],
 [/\b(message|letter|post|email)\b|письм|переписк|сообщени|адресат/,'mail'],
 [/\b(news|article|newspaper)\b|новост|пресс|газет|сми|текста|заголов/,'paper'],
 [/\b(microphone|radio|podcast|talk|interview)\b|устн|интервью|доклад|радио|монолог/,'mic'],
 [/\b(chart|figures|percent|survey)\b|данны|опрос|диаграмм|сравнен/,'graph'],
 [/\b(time|clock|late|hour|hours|minutes|morning|night)\b|врем|час[ыао]|режим дня|распорядок/,'clock'],
 [/\b(date|monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|yesterday)\b|дат[ауеы]|недел|календар|месяц|план[уы]/,'date']
 ]
 const grammar=[
 [/вопрос|\?|расспрос/,'quiz'],[/словообраз|сложн.*слов|суффикс|приставк|част[ьи] реч/,'puzzle'],
 [/зву|фонет|рифм|произно|ударен|вслух|чтени[еяю] оконч/,'wave'],[/букв|алфавит|окончани/,'blocks'],
 [/письмо|текст|переписк/,'paper'],[/говорени|речь|реплик|диалог|ответ/,'chat'],
 [/связ|союз|сочет|условн|косвенн/,'ring'],[/числ|сч[её]т|единиц|количеств|many|much|few/,'number'],
 [/времен|будущ|настоящ|прошед|past|future|present|continuous|perfect|simple|момент/,'clock'],
 [/календар|срок|событи|частот|обычн/,'date'],[/направлен|места|предлог|путь|движен/,'sign'],
 [/местоимени|себя|лицо|свой|свои|умения/,'friends'],[/прилагательн|степен|сравн/,'graph'],
 [/глагол|модальн|повелит|побужд|действи/,'flag'],[/ошибк|значени|порядок/,'lens'],
 [/артикл|существит|определител/,'blocks'],[/герунди|инфинитив|причасти|формы/,'pencil']]
 const hits=(rules,s)=>rules.filter(([test])=>test.test(s)).map(x=>x[1])
 function choose(t){
   const key=String(t.id).split('~')[0]
   if(pairs[key])return pairs[key]
   const s=String(t.title||'').toLowerCase(),sec=String(t.section||'').toLowerCase()
   const g=hits(grammar,s),l=hits(lex,s)
   const options=sec.startsWith('грамматик')?[...g,...l]:[...l,...g]
   if(sec.includes('аудирование'))options.unshift('phones')
   const fallback=sec.includes('лексик')?['book','chat','lens','globe','paper']:['puzzle','book','pencil','blocks','light']
   options.push(...hits(grammar,sec),fallback[hash(key)%5],...fallback)
   return [...new Set(options)].slice(0,2)
 }
 function caption(raw){
    const text=String(raw||'').trim()
    const width=Array.from(text).reduce((n,ch)=>n+(/[. ,!'li]/.test(ch)?.37:/[ШЩМЖWmw]/.test(ch)?.96:.67),0)
    const size=Math.max(11,Math.min(20,Math.floor(264/Math.max(width,1))))
    return box(14,112,292,38,13,white)+symbol(160,131+Math.round(size*.35),text,size).replace('<text ',width*size>263?'<text textLength="262" lengthAdjust="spacingAndGlyphs" ':'<text ')
 }
 // Use only the numbers printed in the question. Position and colour do not encode correctness.
 function survey(t,prompt){
    const [heading,series]=String(prompt).split('\n')
    if(!series)return ''
    const items=series.split(' · ').map(r=>r.match(/^([a-z ]{1,18}) (\d{1,3})%(?: → (\d{1,3})%)?$/i))
    if(items.length!==3||!items.every(Boolean))return ''
    const compare=!!items[0][3]
    if(!items.every(m=>!!m[3]===compare)||items.reduce((a,m)=>a+Number(m[2]),0)!==100||compare&&items.reduce((a,m)=>a+Number(m[3]),0)!==100)return ''
    const max=100, scale=1.46, fills=[blue,green,yellow],x=119
    const bar=(v,y,c,h)=>box(x,y,scale*max,h,4,'#edeaff','none')+box(x,y,scale*Number(v),h,Math.min(4,Number(v)*.7),c,ink)+symbol(291,y+h/2+5,v+'%',15)
    let body=box(0,0,320,160,0,'#e7efff','none')+box(4,4,312,152,11,white,'none')
    body+=compare?dot(109,19,6,blue)+symbol(137,24,'May',15)+dot(188,19,6,yellow)+symbol(217,24,'June',15):symbol(160,24,heading.split(' · ')[1],16)
    for(let i=0;i<3;i++){
       const [,name,m,n]=items[i],y=51+40*i
       body+=symbol(59,y+5,name,name.length>11?13:15)
       body+=compare?bar(m,y-16,blue,13)+bar(n,y+2,yellow,13):bar(m,y-10,fills[i],20)
    }
    return '<svg class="tgPic" viewBox="0 0 320 160" role="img" aria-label="'+safe(heading+'. '+series)+'" xmlns="http://www.w3.org/2000/svg"><g stroke="'+ink+'" stroke-width="1.5">'+body+'</g></svg>'
 }
 return function englishArt(t,prompt='',listening=false,done=0){
    if(!listening&&prompt&&/^en-extra-(rank|share|gap|ratio|shift|fraction)$/.test(t.id)){
       const chart=survey(t,prompt)
       if(chart)return chart
    }
    const ask=!!(prompt||listening), parts=choose(t)
    const visible=ask&&!listening?String(prompt).toLowerCase().slice(0,750):''
    const seed=hash(t.id+'|'+visible+'|'+Number(done||0)),A=colours[seed%6],B=colours[(seed%6+2+((seed>>5)&1))%6]
    const found=visible?hits(lex,visible):[]
    let [lead,other]=parts
    if(listening){other=lead==='phones'?'wave':lead;lead='phones'}
    else if(found.length){lead=found[0];other=found.find(x=>x!==lead)||parts.find(x=>x!==lead)||'book'}
    const bg=['#d8edff','#e5e5ff','#dcf6f6','#dcedff'][seed%4]
    const offset=(seed%9)-4, y=ask?78:55
    const art=(key,x,y,z,r,fill,accent)=>{
       let v=thing[key](fill,accent)
       if(ask && key==='blocks')v=v.replace(/<text [^>]*>[^<]*<\/text>/g,'')+dot(50,29,9,fill)+p('M31 60L40 79H20Z',white)+box(62,62,16,16,3,white)
       if(ask && key==='number')v=v.replace(/<text [^>]*>[^<]*<\/text>/g,'')+p('M28 30h44')
       return group(group(v,-50,-50),x,y,r,z)
    }
    const decor=box(0,0,320,160,0,bg,'none')+
      p('M-8 16Q40 -14 91 9T209 11T337 15V-10H-8Z',white,'none')+
      p('M-10 128Q61 93 140 126T333 111V169H-10Z','#b6dfff','none')+
      dot(160,y,ask?69:52,white,'none')+
      shine(32,y-26,.84,A)+shine(282,y+25,1.06,B)+dot(38,y+25,4,B)+dot(272,y-33,4,A)
    const subject=art(lead,109+offset,y,ask?1.25:1.06,offset-4,A,B)+
      art(other,215+offset,y+3,ask?1.02:.88,offset+6,B,A)
    // No answer key or excerpt from an audio script is passed to this function.
    const foot=ask?'':caption(t.art||t.title)
    const label=(listening?'Аудирование. ':ask?'Иллюстрация к заданию. ':'')+t.title+(!ask&&t.art?' · '+t.art:'')
    return '<svg class="tgPic" viewBox="0 0 320 160" role="img" aria-label="'+safe(label)+'" xmlns="http://www.w3.org/2000/svg"><g stroke="'+ink+'" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">'+decor+subject+foot+'</g></svg>'
 }
})()

// Diagrams are also the actual tiles in the picture puzzle. No shared SVG ids.
 const ink='#291d51',sun='#ffda54',rose='#ff7198',sky='#63cdfd',mint='#7be5b6',violet='#8361fa',white='#fffefa'
 const palette={
   en:['#d8edff',sky],ru:['#ffdfdf',rose],zh:['#ffe7c5','#ff935e'],math:['#e6e0ff','#b69afa'],
   cs:['#dcf3fe',sky],social:['#d4f5ea','#48d3ac'],history:['#fff0bf',sun],physics:['#d4efff','#66c5ef']
 }
 const catWord={en:'Aa',ru:'Я',math:'∑',physics:'λ',social:'\u00a7',history:'IX',cs:'01',zh:'汉'}
 const circle=(x,y,r,f,c='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" class="${c}"/>`
 const rect=(x,y,w,d,f,r=6,c='')=>`<rect x="${x}" y="${y}" width="${w}" height="${d}" rx="${r}" fill="${f}" class="${c}"/>`
 const path=(d,f='none',c='',stroke=ink,sw=3)=>`<path d="${d}" fill="${f}" stroke="${stroke}" stroke-width="${sw}" class="${c}"/>`
 const txt=(x,y,s,size=18,w=240,f=ink,c='')=>{
    const estimate=Array.from(String(s)).reduce((n,t)=>n+(/[\u3000-\u9fff]/.test(t)?1.03:/[.,:;! ʼiIl|1]/.test(t)?.38:/[MWФШЫЮЩЖ]/.test(t)?.92:.65),0)
    const sz=Math.max(10,Math.min(size,w/Math.max(estimate,.1))).toFixed(1)
    return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" stroke="none" fill="${f}" font-size="${sz}" font-weight="760" class="${c}" ${estimate*10>w?'textLength="'+w+'" lengthAdjust="spacingAndGlyphs"':''}>${h(s)}</text>`
 }
 const group=(html,cl='',tf='')=>'<g class="'+cl+'" transform="'+tf+'">'+html+'</g>'
 const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const star=(x,y,r=1,f=sun)=>group(path('M0 -10L3 -3L10 -2L5 3L6 10L0 7L-6 10L-5 3L-10 -2L-3 -3Z',f),'','translate('+x+' '+y+') scale('+r+')')
 function picture(t,visible=""){
    if(t.subject==="en")return englishArt(t)
    const advanced=diagram(t,visible)
    if(advanced)return advanced
    const k=t.subject,[paper,accent]=palette[k],s=norm(t.title+' '+t.section)
    const has=re=>re.test(s)
    const text=t.art||t.title
    const cap=(v=text)=>rect(16,111,288,38,white,12)+txt(160,130,v,21,266)
    const wave=(f=rose)=>path('M36 61C56 12 78 12 98 61S140 110 160 61S202 12 222 61S264 110 284 61','none','tgTrace',f,6)
    const bob=(x,y,figure)=>group(group(figure,'tgBob'),'','translate('+x+' '+y+')')
    const base=rect(0,0,320,160,paper,0)+group(circle(44,25,65,white)+circle(295,169,102,accent),'tgWater')
    const spark=group(path('M24 28h12m-6-6v12M285 79h10m-5-5v10')+circle(276,21,3,ink)+circle(53,86,2,ink),'tgSpark')
    let body=''
    if(k==='math'){
       if(has(/арифметическ.*прогресси|разност.*прогресси|член арифметич|геометрическ.*прогресси/)){
          const geo=has(/геометрическ.*прогресси/)
          body=each(4,i=>rect(32+i*66,102-i*23,56,38+i*23,[white,mint,sun,accent][i],9)+txt(60+i*66,122-i*23,geo?2**(i+1):2+3*i,22)+
            (i<3?group(path('M'+(58+i*66)+' '+(92-i*23)+'q10 -35 53 -22l-7 -9m7 9l-12 4')+txt(75+i*66,54-i*23+(i===2?6:0),geo?'×2':'+3',17),'tgPop tgD'+i):''))
       }else if(has(/треуг|катет|пифагор|синус|косинус|тангенс|высот.*пирамид|биссектрис/)){
          body=path('M81 94V18L233 94Z',white)+path('M81 78h16v16M201 94Q199 84 205 80L233 94Z',sun)+txt(66,54,'a')+txt(168,87,'b')+txt(170,41,'c')+circle(81,18,5,rose,'tgPop')+cap()
       }else if(has(/окруж|сектор|круг|дуг|радиус|цилиндр|шар /)){
          body=circle(151,56,43,white)+path('M151 13A43 43 0 0 1 194 56H151Z',sun,'tgPop')+circle(151,56,3,ink)+txt(171,44,'r')+path('M108 56h43')+cap()
       }else if(has(/вероят|случайн|перебор|статистик|комбинатор|событи|размах/)){
          body=each(3,i=>group(rect(0,0,58,58,[white,sun,mint][i],13)+[[[29,29]],[[15,15],[43,43],[29,29]],[[15,15],[43,43],[15,43],[43,15],[29,29]]][i].map(p=>circle(...p,4,ink)).join(''),'','translate('+(48+79*i)+' '+(32-7*i)+') rotate('+(i*12-13)+' 29 29)'))+cap()
       }else if(has(/функци|парабол|график|координат|производн|прямая|уравнени.*граф|пропорциональност/)){
          const parab=has(/квадрат|парабол|степенн/), trig=has(/тригоном|синус|косинус/)
          body=path('M40 72H277l-8 -6m8 6l-8 6M137 100V12l-6 8m6 -8l6 8')+
          path(parab?'M66 14Q152 164 238 14':trig?'M43 72Q89 110 137 72T230 72T276 72':has(/линейн|прям/)?'M63 94L252 16':'M58 95C103 22 137 101 176 60S228 10 253 27','none','tgTrace',violet,6)+txt(286,62,'x',15)+txt(151,15,'y',15)+cap()
       }else if(has(/дроб|дол[ияе]|процент|часть целого/)){
          body=each(4,i=>rect(50+55*i,22,49,45,i<3?[sun,mint,accent][i]:white,6,'tgPop tgD'+i))+txt(160,87,'3 / 4 = 75 %',21)+cap()
       }else if(has(/площад|периметр|прямоугол|параллело|трапец|четырёхуг|квадрат со|куб|объем|вектор|призм|гранник|граней/)){
          body=path('M110 39L156 16H238L193 39Z',sun)+path('M193 39L238 16V75L193 97Z',accent)+path('M110 39H193V97H110Z',white)+path('M127 52h50v33h-50Z',mint,'tgPop')+cap()
       }else{
          body=rect(65,14,190,85,white,13)+path('M66 43H255',sun)+each(6,i=>rect(77+29*i,55,21,30,[sky,rose,mint,accent,sun,white][i],5,'tgPop tgD'+i%3)+txt(87+29*i,70,'123+-='[i],14))+txt(159,29,'×   ÷   +   −   =',19)+cap()
       }
    }else if(k==='physics'){
       if(has(/ток|напряжен|сопротив|ом[а ]|цеп|электр|заряд|конденсатор/)){
         body=path('M80 91V34H240V91H80Z',white)+circle(161,34,23,sun,'tgGlow')+path('M146 19l30 30m-30 0l30 -30')+rect(63,44,34,33,accent)+rect(133,80,54,20,rose,3)+circle(219,34,5,rose,'tgRide')+cap()
       }else if(has(/свет|линз|оптик|прелом|зеркал/)){
         body=path('M160 11Q129 60 160 102Q191 60 160 11Z',accent)+path('M29 56H295')+path('M41 24H160L283 83M41 89H160L283 28','none','tgTrace','#ef507a',4)+circle(222,56,4,sun)+cap()
       }else if(has(/ядр|атом|частиц|квант|изотоп|протон/)){
         body=each(3,i=>'<ellipse cx="160" cy="56" rx="82" ry="22" transform="rotate('+(i*31-31)+' 160 56)" fill="none"/>')+circle(160,56,13,rose)+circle(238,56,6,sun,'tgPop')+circle(94,18,6,mint)+cap()
       }else if(has(/волн|колеб|частот|звук|маятник/)){
         body=path('M30 61H290')+wave(violet)+circle(160,61,6,sun)+cap()
       }else if(has(/тепл|температур|энерг.*газ|давлен|жидкост|нагрев|влажн/)){
         body=rect(95,20,91,80,white,8)+path('M95 57q20 -12 45 0t46 0v34q0 9 -8 9h-75q-8 0 -8 -9Z',sky)+rect(208,14,17,69,white,9)+circle(216,84,14,rose)+path('M216 83V38','none','tgTrace',rose,7)+circle(131,75,6,white,'tgBob')+cap()
       }else{
         body=path('M53 96h224')+rect(86,46,82,39,sun)+circle(106,86,10,white)+circle(148,86,10,white)+path('M168 66H258l-12 -10m12 10l-12 10','none','tgTrace',ink,4)+txt(218,43,'F',23)+path('M48 57h23m-35 12h35')+cap()
       }
    }else if(k==='social'){
       if(has(/потреб|труд|эконом|бюджет|финанс|банк|цен[ыау]|рынок|заработ|собственн|налог|деньги|товар|предприним|доход/)){
          body=each(3,i=>each(i+2,j=>rect(70+46*i,84-14*j,42,14,j%2?sun:'#ffd48b',6)))+bob(225,40,circle(0,0,26,sun)+txt(0,1,'₽',28))+cap()
       }else if(has(/права|право|правов|суд|преступ|наказан|юридич|обязанност/)){
          body=path('M160 23V94M130 96H190M74 32H246M91 32L61 73H121ZM229 32L199 73H259Z',white)+path('M61 73A32 27 0 0 0 121 73ZM199 73A32 27 0 0 0 259 73Z',sun)+circle(160,30,10,rose,'tgPop')+cap()
       }else if(has(/государ|полити|партии|выбор|власт|федерац|парламент|гражданств|конституц/)){
          body=each(4,i=>rect(94+i*39,42,15,45,white,1))+rect(80,86,160,12,accent,3)+path('M66 41L160 10L254 41Z',sun)+star(160,29,.75,white)+cap()
       }else{
          body=path('M83 49L161 26L237 49')+each(3,i=>group(path('M-30 38q2 -34 30 -34t30 34Z',[mint,sun,rose][i])+circle(0,-3,18,white)+path('M-7 -4h1m12 0h1m-11 7q4 5 8 0'),'','translate('+(81+i*79)+' '+(i===1?37:59)+')'))+cap()
       }
    }else if(k==='history'){
       body=path('M32 92H289l-9 -6m9 6l-9 6')+each(5,i=>circle(47+i*55,92,i===2?8:4,i===2?sun:white,i===2?'tgPop':''))+
        (has(/войн|фронт|поход|битв|сраж|завоева|оборон|армия/)?path('M160 12L202 22Q204 63 160 80Q116 63 118 22Z',accent)+path('M160 17V72M122 39H198')+star(160,38,1.2,rose):
        has(/культур|искусст|письмен|наук|книг|договор|реформ|образован/)?path('M74 19Q119 8 160 26Q201 8 246 19V71Q200 60 160 77Q117 60 74 71Z',white)+path('M160 26V77M96 33l41 4m-41 10l41 4m44-14l44-4m-44 18l44-4'):
        path('M87 72V27H100V40H115V27H128V49H147V20H174V49H193V27H206V40H221V27H234V72Z',accent)+path('M148 72V63A12 12 0 0 1 172 63V72Z',white)+path('M147 20L161 6L174 20Z',rose))+cap()
    }else if(k==='cs'){
       if(has(/граф|сет[ьи]|дерев|таблиц.*связ|маршрут|путь/)){
          body=path('M73 50L149 19L245 51L157 89L73 50H245M149 19L157 89')+[[73,50],[149,19],[245,51],[157,89]].map(([x,y],i)=>circle(x,y,16,[white,rose,mint,sun][i],'tgPop tgD'+i)+txt(x,y,'АБВГ'[i],15)).join('')+cap()
       }else{
          body=rect(75,10,170,80,ink,11)+path('M135 100h50M160 90v8')+txt(160,39,has(/алгорит|программ|цикл|код на|python/)?'{  …  }':has(/логик|истин|булев/)?'A ∧ B':'0 1 0 1',27,140,mint)+path('M98 65h79m8 0h31','none','tgTrace',sun,6)+cap()
       }
    }else if(k==='zh'){
       const literal=text.match(/[\u3400-\u9fff]+/u)?.[0]||'汉字'
       const han=[...literal].slice(0,3)
       body=han.map((c,i)=>group(rect(-39,-39,78,78,white,9)+path('M-35 -35L35 35M-35 35L35 -35M0 -39V39M-39 0H39','none','','#ffcfb9',1.5)+txt(0,2,c,50,60,ink,'tgPop tgD'+i),'','translate('+(160+(i-(han.length-1)/2)*90)+' 57)')).join('')+cap()
    }else{
       const pairs=text.split(/\s*(?:→| · | — )\s*/u)
       const clip=pairs.length>1&&pairs[0].length<=25
       const phrase=clip?pairs[0]:text
       const hasWide=phrase.length>21
       const lead=hasWide?phrase.slice(0,21).lastIndexOf(' '):-1
       const face=lead>=6?txt(155,52,phrase.slice(0,lead),24,245)+txt(155,79,phrase.slice(lead+1),23,245):txt(155,64,phrase,31,235)
       body=path('M40 21H276Q294 21 294 39V87Q294 104 276 104H118L77 131L81 104H40Q23 104 23 86V39Q23 21 40 21Z',white)+face+
         (clip?rect(113,112,190,37,accent,12)+txt(208,131,pairs.slice(1).join(' · '),19,172):path('M122 126q27 -20 53 -3t55 -4','none','tgTrace',ink,4))+
         bob(267,25,star(0,0,1.6))
    }
    return `<svg class="tgPic" viewBox="0 0 320 160" role="img" aria-label="${h(t.title+' · '+text)}" xmlns="http://www.w3.org/2000/svg"><g stroke="none">${base}</g><g stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${spark+body}</g></svg>`
 }


// STEM drawings. Keyed by catalogue topic, never by the solution or the choices.
// "g" = geometry, "m" = mechanics, "e" = electricity, "r" = optics, "t" = thermal.
// Namespaced short IDs are stable across levels and correspond to authored templates.
 const stemDrawingKey={"dba2c62b":"p2","049cd58c":"p4","ad9fd646":"p5","3639080f":"p7","6beeff55":"p9","8519d463":"p13","c6192e04":"p14","511e0420":"p16","f0c03aec":"p17","9927634d":"p19","f860e292":"p22","bf834bed":"p24","3d413bb0":"p26","b65b9c25":"p28","a401dd95":"p30","184441d7":"p31","e93fe249":"p32","77ceb9f4":"p35","c5053990":"p38","bd81a5d3":"p40","6da7b089":"p41","8876b21f":"p43","eab77538":"p45","925c503d":"p46","91ccce38":"p47","e9375338":"p48","71a6677a":"p49","43389a5f":"p50","eb5aed44":"p51","f0d7c333":"p53","0f976122":"p55","0c33e725":"p57","88327dc0":"p59","85833aff":"p60","f4eaf5b9":"p62","0a63fffb":"p65","9f0501a3":"p66","c108bf02":"p69","255efdeb":"p70","e6b81b3c":"p72","3420d865":"p74","729dcc58":"p75","bbcc546b":"p77","052bd8c1":"p78","f01be84a":"p80","692cf35d":"p81","a07601ad":"p82","a2c2cdff":"p84","024a6d6d":"p86","d3cf56ab":"p87","cc9ea5c5":"p88","186c5fe7":"p89","e948f59e":"p90","4da6a9d1":"p93","f2c7228a":"p94","de8c1359":"p96","41897ff6":"p97","6398600c":"p98","444c4ef1":"p100","b410a747":"p101","04747b08":"p102","e05b8c41":"p103","cbf31bf2":"p104","9bba55b0":"p106","e9d5629b":"p107","3e22e374":"p109","6e46e371":"p110","3b1e41a8":"p111","2cd4437a":"p113","dfc5de8f":"p115","cc2e318e":"p116","4a48ac94":"p117","8584af28":"p118","a5d75b2d":"p119","5fffdb3f":"p120","da2391bc":"p121","4c14343e":"p122","492db6cb":"p123","3d407650":"p124","dc5d28dc":"p126","b352ffe2":"p127","41ed4da6":"p128","985f902a":"p129","a7ff9d3a":"p130","1d1698bd":"p132","5dd517cb":"p134","dcf9166a":"p135","41d4afef":"p137","0b2471cb":"p138","25a54a33":"p139","879b1150":"p140","132b3bd3":"p142","65da93f6":"p143","e964aaa9":"p144","9e3a1096":"d2","205a24e7":"d4","b7ebd2bb":"d5","afb5e555":"d7","9d0a71aa":"d8","0a3ffcec":"d10","190a2428":"d12","c2c558be":"d14","f5a67cc5":"d16","55f5c817":"d18","32e88b84":"d19","173fd1e1":"d23","6d6fba76":"d27","3f87a595":"d28","2bca0164":"d30","989f5b89":"d32","1f6f4da5":"d33","2356b47c":"d35","6fa834a4":"d36","dee17ddc":"d37","41430684":"d38","e0e5d879":"d39","8532dcfc":"d40","4f640159":"d42","6b317f1e":"d43","1c45fefc":"d44","c13d6b16":"d45","9013b0e8":"d46","93b01647":"d47","b89514b4":"d49","3941c7cd":"d50","81c7225c":"d51","61b41ee0":"d52","3fdaaee8":"d53","54540cf3":"d54","72283786":"d55","191c3c2f":"d56","64bc9227":"d57","ad16e6e3":"d58","05ad9c7b":"d59","728f1120":"d60","cf30a372":"d62","c31a87ef":"d63","cfe675b5":"d64","3b601331":"d65","fc76af13":"d66","f22b24fd":"d67","8652ac61":"d68","e7a534ee":"d69","1688eca6":"d71","46b0193e":"d72","c2acf5fd":"d73","882b8607":"d74","0efd8cc3":"d75","0574c00a":"d76","88eeaff2":"d77","8b92db4e":"d78","7af0e245":"d79","a0ae6490":"d80","1be0451e":"d81","d185a955":"d82","e1dd4972":"d83","56cd5331":"d84","1cdc4a80":"d85","1972a273":"d86","e76c4b48":"d87","52e675f7":"d88","a18ebb22":"d89","64ae7a33":"d90","91fdefa0":"d91","da16b9f0":"d92","f0d5e7b3":"d93","3a32195f":"d94","0c37a790":"d95","b1691e9c":"d96","f1730302":"d97","eed4c48b":"d98","ad6cd1ab":"n2","4c511d05":"n3","c0f74164":"n4","29216bd3":"n5","7ba86e73":"n6","a38e0b5b":"n7","53b7ff90":"n8","f8f40c11":"n9","e4681bd0":"n10","58cbeade":"n11","fffbfbfc":"n12","4ce3e221":"n13","ef1dce93":"n14","6567d866":"n15","8b078be6":"n16","8b473feb":"n18","9300f37d":"n19","211e08c5":"n20","984b6e11":"n22","aafee2c5":"n23","fd72761e":"n24","ed8ef3e6":"n25","c6bac8cf":"n27","f3362d54":"n28","3244de0a":"n29","c56ba4bf":"n30","50011e81":"n31","4c7b4a50":"n33","d69e627d":"n34","d6af1950":"n35","1aa600a2":"n36","286868d8":"n37","830b9dd8":"n38","597617dd":"n39","bd96ee00":"n40","56aeab37":"n41","fc45a59a":"n42","9c739411":"n43","c11c107a":"n45","0fa978af":"n46","f4a2301c":"n47","ad4eca11":"n49","66d668af":"n50","e56ebeb1":"n52","179c0f08":"n53","ca23eb18":"n54","a2957b0d":"n55","d3069eab":"n56","9f7ef019":"n57","48ddb5c9":"n59","f9c49707":"n60","f751e73e":"n61","bb117bfa":"n62","6c34f097":"n63","c6e4a25c":"n64","19f590d2":"n65","41c34973":"n66","570c7b7b":"n67","4790174f":"n70","c400a8be":"n71","bf247598":"n72","61e0d1e7":"n73","0f1244e5":"n74","64002120":"n75","f1093455":"n76","82623e4c":"n77","743d77e9":"n78","dda79fed":"n79","fa63cd7b":"n80","73cba6e9":"a2","f10f2d63":"a3","1190127b":"a4","69059865":"a5","0b6042e0":"a6","c2394dad":"a7","f8ecb097":"a10","91febe42":"a11","7ff089c9":"a12","c829df76":"a13","1e28b8c6":"a14","f3be40ca":"a15","8ac0b4c9":"a17","dfd1455e":"a18","b200344f":"a19","f45ed04f":"a20","861af7eb":"a21","9d7b2f3c":"a23","42925a23":"a24","5696145f":"a25","2589124a":"a26","556149a1":"a27","49942324":"a28","3a79c3ff":"a29","7ac9d89f":"a30","04c40603":"a33","fac9973c":"a34","137a21b1":"a35","210d0077":"a36","93579fb1":"a38","81f723da":"a39","f2252b7e":"a40","7d04f8a0":"a41","15d7a623":"a42","4ed44aba":"a43","b88fb174":"a44","0948b803":"a46","b554a3e1":"a47","69e9f901":"a48","e13a96ac":"a50","84e34d10":"a51","b223a0e9":"a52","05de087d":"a53","81e2dc16":"a55","dd5af87a":"a56","b13128ba":"a57","53e1c39b":"a59","5b603bcb":"a60","799e557c":"a61","5ee642d0":"a63","d9bb31dd":"a64","78e202cc":"a65","ee85dd44":"a67","64b3a140":"a68","569ea2c7":"a69","127f1d0a":"a70","343e626b":"a71","b00fb248":"a73","865bf461":"a74","41c0827d":"a75","1fb607f0":"a76","fa7c12e1":"a77","d3ffa67e":"a78","cf0653eb":"a79","090f5ba4":"a80","356ab153":"a82","82344a4e":"a83","adcd2d8e":"a84","945ea3af":"a85","90d8212e":"a86","d0b58502":"a87","21adba90":"a88","82c4bd9d":"a89","cf42f285":"a91","dc729b3c":"a92","4ea5beba":"a93","44075a45":"a94","be1356fc":"a95","543cd58c":"a96","e507ff62":"g2","5cf1394a":"g3","c556e96e":"g4","8989a477":"g5","b3352d0d":"g6","171e415e":"g7","d5421034":"g8","ef128594":"g9","6d5a956c":"g10","8c034211":"g11","39805cba":"g12","51e08be9":"g13","a07e9354":"g14","ed3b0fe6":"g15","1f4748f5":"g16","b3a3e52a":"g17","5d9d0761":"g19","647d2878":"g20","b8396aea":"g21","59ecc7d5":"g22","78aaab82":"g23","0034ad79":"g24","e1df047c":"g26","f118cd39":"g27","55a042e7":"g28","565bfed9":"g29","27f2a861":"g30","6591ff0f":"g31","e9bafa02":"g32","6740b158":"g33","0604342c":"g34","79943b9b":"g35","243c1619":"g36","c412545a":"g37","390272e5":"g39","580cfe72":"g40","4be78ffd":"g41","26795ff3":"g42","23f02991":"g43","ecc45fcb":"g44","bcafe991":"g45","61f40d6a":"g46","14d913cf":"g47","3f4c024b":"g48","abf71032":"g49","b5ffb859":"g50","320140dc":"g51","e23c09ad":"g53","702f8481":"g54","5a3cb41d":"g55","462159c4":"g56","ba532a32":"g57","196c3233":"g58","8ba9664e":"g59","ff54c75d":"g60","d2d8caa5":"g61","da484a4c":"g62","fd44bcf6":"g63","0cc60f42":"g65","b04dc993":"g67","f8f135ba":"g68","6c68a775":"g69","ea63cbb6":"g70","a70f5d02":"g71","c73b14cd":"g72","d72120bb":"g73","62f4a55c":"g74","b462d164":"g76","5df7e6c0":"g77","1f2453fd":"g78","be38fa48":"g79","972e8a5e":"g80","23e87776":"g81","44a55611":"g82","9483ff87":"g83","98677c8d":"g84","850d59d7":"g85","a9ead0dc":"g86","dc529e2a":"g88","ff33bfad":"g89","ecf2e63a":"g90","54d2c0d6":"g91","4e7d835c":"g93","44a7dc2d":"g94","b9c653e5":"g95","b6c0c15c":"g96","3238a000":"g97","6d45f3ea":"g98","b8057cc4":"g99","28b7a8f2":"g101","1b82a358":"g102","621fdae2":"g103","1e0ee4e2":"g104","e35213ff":"g105","8e8f69cc":"g106","0a69bc4f":"g107","d6d9181c":"g108","cb954eba":"g109","88106be5":"g111","ac3bf0fa":"g112","c9cc0914":"g113","226d8511":"g114","57edb1ba":"g115","d297c631":"g116","bff05469":"g117","0fcf50da":"g118","6ec9ab0d":"g120","e3f8f935":"g121","7bcad09c":"g122","4a4db4b0":"g123","2686f344":"g124","23d81a9a":"g125","3cf3bc11":"g127","7f3d76ff":"g128","373ced7f":"g129","59eddcc0":"g130","23432beb":"g131","e455bec3":"g132","55134bc4":"g133","21e26e76":"g135","0706817d":"g136","3c012a52":"g137","f7d4dd0e":"g138","12bbd0a0":"g139","cd099aa7":"g140","c2566c28":"g141","673e93bb":"g143","d0417bc3":"g144","a683e771":"g145","ff2806cb":"g146","3f1d49f7":"g148","cdd51a3f":"g149","67b3cf6d":"g151","7475fdd3":"g152","6e3137ba":"g153","a825ce5b":"g154","6e2bc439":"g155","6d9e72ea":"g156","ce277669":"g157","14ddaac0":"g159","7880b8a9":"g160","9b7fa8b9":"c2","74a3631b":"c3","f16aba36":"c4","049d3b54":"c5","30a68c22":"c7","e3f34bbe":"c8","01d9c822":"c9","f0b34ae7":"c10","b51471ff":"c11","301ff1f3":"c12","6ad3b3e3":"c13","4a288cf6":"c14","7dd719d6":"c15","50da46e1":"c16","6903003f":"c17","5f171176":"c18","e7578b23":"c19","0769f285":"c21","c94b75ad":"c22","29d01cc6":"c23","30a5763d":"c24","7bfe668c":"c26","a36b9682":"c27","b3032eef":"c28","3fb542d0":"c29","0af061b8":"c30","b8475fb6":"c32","ac9c87a6":"c33","1ebb4ebe":"c34","fca12491":"c35","d1e67f74":"c36","b6c24743":"c38","c2276e85":"c39","72f62629":"c40","4678b619":"c41","cc88675d":"c42","53b4c798":"c43","9d05890e":"c44","a05f5b8e":"c45","d6f089e1":"c46","a29d77bf":"c47","1cc2bc5d":"c48","479e8349":"c49","4e5172e7":"c50","3c2873c4":"c51","d5222b79":"c53","c53c80b8":"c54","03e073a3":"c55","549c5726":"c56","e1477831":"c57","141a51da":"c58","af388086":"c59","6bc24a4b":"c60","9992702e":"c62","51d48547":"c63","bab60d5e":"c64","2ee806f2":"c66","638fb951":"c67","780f5edb":"c68","d208435c":"c70","5a08b3e8":"c71","6eb09fc8":"i2","1492445d":"i3","4ffe6c53":"i4","28060361":"i5","cfd0ae66":"i6","ccb11ec3":"i7","19d65fed":"i9","57b90c61":"i10","dc7476cb":"i11","a7c35eca":"i12","43598021":"i13","9d6e869d":"i14","f5e74dfd":"i16","ad896c13":"i17","1ea2a671":"i18","155a2195":"i19","9e05188b":"i21","f313ca34":"i22","30436481":"i24","5d2c9568":"i25","7eaa3ebc":"i26","9a7a3416":"i27","6c3a9517":"i28","59f7a6a0":"i30","8d1982ef":"i31","788e9322":"i32","bd35ffcf":"i34","2ef7f660":"i35","918f5d48":"i36","264d00f9":"i38","75991ba7":"i40","ce828a78":"i42","f84d7a01":"i43","c0a9f1c7":"i45","e6714f2c":"i46","35989fbd":"i47","216668a0":"i48","732bcf60":"i49","81123939":"i50","7c03aa82":"i52","5c769bc8":"i53","94744372":"i54","04351e4b":"i55","1b8b3d7b":"i56","ff29d318":"i57","de647b07":"i58","d0d071b4":"i59","868643d7":"i60","0d988e55":"i61","10179607":"i62","fb8ccb4f":"i63","a90d756a":"i64","4385172f":"i65","54b36e15":"i67","09af2227":"i68","9a785401":"i69","2d720e93":"i70","dfd4f774":"i71","bec31ba5":"i72","9eb9e1d3":"i74","f0688399":"i75","ac0e0fe1":"i76","adba1104":"i77","12b1cda0":"i78","6a5d9ea7":"f2","65679203":"f3","fe42ef72":"f4","80b1925f":"f5","416504af":"f6","321c134a":"f7","ac04b92a":"f8","1dcff867":"f9","ab823acb":"f10","d75fc935":"f11","4c363918":"f12","4c80b31e":"f13","6eb7e852":"f14","a4b705e5":"f15","497ee1db":"f16","885f18c0":"f17","f0c2bf42":"f18","17c674aa":"f20","325c4d37":"f21","2866687b":"f22","8ae748d8":"f23","dd364988":"f24","3a17b07b":"f25","cfa384d2":"f26","5fd9a94c":"f27","f365e970":"f28","702989dc":"f29","4bf9bdc6":"f30","9839360d":"f31","884bca99":"f33","64d71dcb":"f34","283c5a58":"f35","d89407c3":"f36","cf9f1f91":"f37","252fa531":"f38","5d8e9577":"f39","0ba1684c":"f40","ed738b6d":"f41","155184b4":"f42","114441ac":"m2","c4e0cf42":"m3","372bb514":"m4","97601a35":"m5","74b986f2":"m6","a54ae669":"m7","1d7fba1a":"m8","6c30f904":"m10","39ed2256":"m11","f0820329":"m12","1a7dd093":"m14","5a988b4f":"m15","cda899ef":"m16","25b54382":"m17","5a07e62e":"m19","09be8829":"m20","cc0d8735":"m21","2edb7d2b":"m22","2637ddd9":"m23","01f062a7":"m24","6f65967a":"m25","3b1c92fc":"m26","e512a9ed":"m27","640853b6":"m28","57769b29":"m29","5889233f":"m30","36c0a6cd":"m31","035d650d":"m32","e5b4d71a":"m33","3bf3935d":"m34","89c4440d":"m35","abfb3a72":"m36","094430fd":"m38","efd32a7a":"m39","00a411c4":"m40","8255a877":"m41","3b07b88e":"m42","07c6aabc":"m43","5e70678e":"m44","0b2131b6":"m45","b7c92fad":"m46","9785e783":"m47","b9e0e755":"m48","227dc63a":"m49","11fad0c0":"m51","25938942":"m52","b2f82a7c":"m53","5df70baa":"m54","ae10ce05":"m55","4d4f3e49":"m56","a7215401":"m57","2c19034e":"m58","f3f0961f":"m59","edc84a16":"m60","dcffcb30":"m61","b061071e":"m63","27fe3a36":"m64","ad81a44b":"m65","5bebd55b":"m66","d4b6e638":"m67","f863c726":"m68","4e28e92a":"m69","6aef1856":"m70","a2b5a78f":"m71","d3f9bdad":"m72","942dca2e":"m73","8f9d7b08":"m74","8c222f7c":"m76","d879047d":"m77","cca21268":"m78","09b7970d":"m79","a9a0b8d1":"m80","67d3b77a":"m81","00a418bc":"m82","d2d2671e":"m83","5800b875":"m84","e4299d57":"m85","2352f23d":"m86","b81be465":"m87","12541d09":"m88","18a93049":"m89","4b3b1adc":"m90","5ecc25ea":"m91","ac77f3f6":"m92","51eb6ef9":"m93","ef5ed6c6":"m94","73568e4e":"m96","6829e4e1":"m97","1b4b6630":"m98","48eb0038":"m100","f421c8bf":"m101","efeb5139":"m103","260f3586":"m104","8d4a168e":"m105","cd8b41eb":"m106","0fdcd5a5":"m107","ae4b4201":"m109","49364981":"m110","05406f5a":"m111","0faac7b3":"m112","beba95e4":"m113","29531924":"m115","6f329f37":"m116","8b9d5bce":"t2","3a9fafa8":"t3","0fad4c5f":"t4","3216c3d4":"t5","f60acf0c":"t6","f4dc57ef":"t7","14e21e56":"t8","47f36971":"t9","1260b3c9":"t10","2bd8c2d9":"t11","34bdb771":"t12","5296de0f":"t13","c021d7e0":"t14","0bc8822e":"t15","97bccc46":"t16","37f2b315":"t17","1e0abb80":"t18","d2cca8d3":"t19","04e86fa3":"t21","c7cfcbc6":"t22","7b657ad0":"t23","8f7c3dc9":"t24","79e30960":"t25","116a8d47":"t26","eb80d4f7":"t27","0ed7b285":"t28","46764174":"t29","3a39c9fe":"t30","5c7a0faf":"t31","110cb55f":"t32","d37ad302":"t33","4cf2bad8":"t34","eab23109":"t35","a469a263":"t36","58802ad5":"t37","e06454a1":"t38","226e5ca3":"t40","e51780e5":"t41","ff780771":"t42","49ad3fce":"t43","e3bc2fd6":"t44","6387929b":"t45","3ff55576":"t46","c64a2bca":"t47","0e5c26c2":"t49","8733df72":"t50","ab765f3c":"t51","29e97dcd":"t52","b3e06931":"t53","333e0d28":"t54","65d1e678":"t55","afe9efd0":"t56","093c6f97":"t57","5e4e191d":"t58","5664507d":"t59","b462c952":"e2","9e714266":"e3","050b2fb4":"e4","3bd2b301":"e5","aa541c2b":"e6","ab03ea0c":"e7","87091d3b":"e8","575867ea":"e9","48ddfae5":"e10","054ca91c":"e11","9c30469e":"e12","64ca01ad":"e13","d38f20b7":"e14","2c1b678c":"e15","13b44f75":"e17","1035a059":"e18","4a697cf4":"e19","9d2b30bd":"e20","b48ee045":"e21","a0f25057":"e22","b21b74df":"e23","baf4cfd0":"e24","23739e78":"e25","0e0f8971":"e26","3068f1f8":"e27","06a1b352":"e28","7f16a61b":"e29","b19b9130":"e30","90b890d2":"e31","0c7f865f":"e32","2e776225":"e33","cabf7be6":"e34","eab6c400":"e35","2d248417":"e37","3abaee06":"e38","cba5fa77":"e39","3c855be9":"e40","cfe0ca1a":"e41","fb93e662":"e42","a7dff3b2":"e44","b9b05e1f":"e45","195176ff":"e46","bf8091f3":"e47","3159a841":"e48","71bdb6be":"e49","3acb70b5":"e50","21e46e33":"e51","73c28fdf":"e53","6aea8e1b":"e54","c7521397":"e55","1a81f8d3":"e56","1da4a81f":"e57","56c38b7e":"e58","a415432a":"e60","30363dbb":"e61","12ec44a3":"e62","3b56ba52":"e63","eff08262":"e64","e4e287a2":"e65","be825af1":"e66","4cc0ea22":"e67","fd49e1e4":"e69","a124c788":"e70","c082e3d4":"e71","7954902f":"e73","ac065ce9":"e74","e2c25337":"e75","f2a2db94":"e76","1895414b":"e77","8661de4c":"e78","e5d932e0":"e79","3ce6ff83":"e81","5daea511":"e82","0bedab22":"e84","21482722":"e85","3675baac":"e87","cd48ce17":"e88","adfa2135":"e89","f2333896":"e90","77bd9e5d":"e92","1572d1eb":"e93","27f46cad":"e94","666f97a5":"e96","6993f719":"e97","18d649bb":"e98","15e92969":"e99","142122c5":"e100","69cbb23a":"e101","b9615273":"e102","456e57a5":"e103","01993ffb":"r2","810fa58d":"r3","9e6ed824":"r4","29b46ab7":"r5","983df46f":"r6","0dcfc841":"r7","f6ce15c9":"r8","efeed566":"r9","f29b8253":"r10","c56da615":"r11","81f36cde":"r12","1ef39d6f":"r13","279bdde3":"r14","89660240":"r15","800f42cd":"r16","4a924679":"r18","a83f2255":"r19","38518d79":"r20","09a5dc11":"r21","9db43341":"r22","d8d0a4f7":"r23","82199b13":"r24","6cf0eaed":"r25","c08b87d6":"r26","f10f2396":"r27","1a9157e9":"r28","2d79f5e0":"r30","a1502a4f":"r31","b98f37ad":"r32","5950d1d7":"r33","b0c3239b":"r34","5c770181":"r35","c498ec2a":"r37","e621d74b":"r38","cb1c4512":"r39","2b6bcd59":"r40","dbb57553":"r41","bc6dd025":"r42","002b2f82":"r43","a5f7fa0e":"r44","e7f2c8d2":"r45","ef7ceb4b":"r47","e79cae58":"r48","6b0fcc81":"r49","f40d1062":"r50","b5642c12":"r51","0b1706f6":"r52","a6ee4022":"r53","47ff013f":"r54","de5d0e47":"r55","5abc0fc5":"r56","849c37b8":"r57","f29668b7":"r58","53cdac71":"r60","acff779d":"r61","d1afed3b":"r62","9e300829":"r63","b46499b9":"r64","b4be5500":"r65","c8993116":"r66","6d76c2f4":"r68","fc389a9e":"r69","582dbe48":"r70","2fa1cf57":"r71","a27bef0c":"r72","02f4e63d":"r73","4ddc8cfa":"r74","2c5a1ec0":"r75","35745347":"r77","ac1c0da2":"r78","713a4071":"r79","aecf02e1":"r80","cf94cc9f":"r81","6017b49d":"r82","f19976aa":"r84","53a659f7":"r85","8438d625":"r86","324c4c3f":"r87","c31d5fd9":"r88","1ebfea2a":"r89","3c8a7141":"r90","5d0056c1":"r92","bfbfa863":"r93","03fed6fe":"r94","05dfb960":"r96","7217167d":"r97","1d35d5bd":"r98","8dcf4558":"r99","8a6b97f4":"r100","68049678":"r102","1fed787a":"r103","266d8575":"r104","510c26d9":"r106","dd25e639":"r107","2603c7c1":"r108","e0693ed9":"r109","b75002ec":"r110","5b082dec":"r111","3452acd7":"r112","9e21dd6c":"r113","3b712622":"r114","b0e65233":"v02","3a960e66":"v03","05f63c4b":"v06","ea4d4dc1":"v10","02473a0e":"v11","665fddc7":"v12","2b83bc0d":"v13","c659b3be":"v14","8c518159":"v15","c33df03c":"v16","ddb27a50":"v17","b3792f68":"v20","fbce075c":"v21","e396f6b4":"v22","9af64b74":"v25","07208049":"v26","7deef4ad":"v27","0ba3ea36":"v29","f360ce17":"v31","a8a453c5":"v32","fe15cfa3":"v34","3be338ca":"v36","9206c8b0":"v37","b916211f":"v38","732f51a3":"v40","f6c9f4b8":"v41","4db57ab4":"v45","d894a609":"v46","9d9ac122":"v47","079d9677":"v48","c98c1ede":"v49","d8f62562":"v50","d6425b6f":"v52","1ccb3e47":"v54","7f5ff911":"v55","694fadff":"v56","89efa24a":"v58","e540b1c6":"v61","02fc8fdd":"v62","3957ba4b":"v63","cd2de7ef":"v65","bd5ddedc":"v67","894c3232":"v68","583b9f57":"v69","0a400e45":"v71","f1e72139":"v72","c0f01e52":"v73"}
 function stemDiagram(t,visible=''){
    if(!t||!(t.subject==='math'||t.subject==='physics'))return ''
    const baseId=String(t.id||'').split('~')[0]
    const key=stemDrawingKey[baseId.split('-').at(-1)]||''
    const row=tag=>key[0]===tag?+key.slice(1):0
    const m=row('m'),r=row('r'),e=row('e'),th=row('t'),g=row('g'),c=row('c'),a=row('a'),i=row('i'),p=row('p'),u=row('d')
    const s=String(visible||''),ask=!!s,name=String(t.title||'').replace(/^(База|Профиль) · /,'')
    const values=s.match(/−?\d+(?:[,.]\d+)?/g)||[]
    const nums=values.map(v=>Number(v.replace('−','-').replace(',','.')))
    const [A,B,C,D]=nums
    const [paper,accent]=palette[t.subject]
    const color='#b62c60',indigo='#5932ba',deep='#05678c',teal='#147458'
    const line=(x,y,X,Y,col=ink,w=2.5,cl='')=>path('M'+x+' '+y+'L'+X+' '+Y,'none',cl,col,w)
    const arrow=(x,y,X,Y,col=ink,w=3,cl='')=>{
       const angle=Math.atan2(Y-y,X-x),unit=Math.min(9,Math.hypot(X-x,Y-y)*.32)
       const wing=a=>[X-unit*Math.cos(angle+a),Y-unit*Math.sin(angle+a)].join(' ')
       return line(x,y,X,Y,col,w,cl)+path('M'+wing(.58)+'L'+X+' '+Y+'L'+wing(-.58),'none','',col,w)
    }
    const dash=(x,y,X,Y,col=ink,w=2)=>'<path d="M'+x+' '+y+'L'+X+' '+Y+'" stroke="'+col+'" fill="none" stroke-width="'+w+'" stroke-dasharray="5 5"/>'
    const text=(x,y,val,width=88,col=ink,sz=16)=>txt(x,y,val,sz,width,col)
    const dot=(x,y,fill=sun)=>circle(x,y,4.5,fill,'tgPop')
    const ellipse=(x,y,rx,ry,fill=white)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'"/>'
    const label=(n,fallback,unit='')=>values[n]!==undefined?values[n]+unit:fallback
    const block=(x,y,val,w=60,f=white)=>rect(x-w/2,y-15,w,30,f,7)+text(x,y,val,w-9)
    const frame=(body,caption='',hint='')=>{
       // In questions only show givens, symbolic labels or the topic. Do not reuse t.art.
       const compact=ask?(caption||name):(t.art||caption||name)
       const badge=ask&&compact.length<=27
       const footer=badge?rect(13,113,73,35,ink,11)+text(49,131,'Схема',56,white,14)+rect(91,113,216,35,white,11)+text(199,131,compact,200,ink,18):
         rect(13,113,294,35,white,11)+text(160,131,compact,274,ink,18)
       const bg=rect(0,0,320,160,paper,0)+group(circle(10,8,75,white)+circle(305,172,83,accent),'tgWater')
       const title='Схема · '+name+(hint?' · '+hint:'')+(compact!==name?' · '+compact:'')
       return '<svg class="tgPic" viewBox="0 0 320 160" role="img" aria-label="'+h(title)+'" xmlns="http://www.w3.org/2000/svg"><g stroke="none">'+bg+'</g><g stroke="'+ink+'" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">'+body+footer+'</g></svg>'
    }
    const axes=(yy='y',xx='x',x=63,y=94)=>arrow(x,y,280,y)+arrow(x,y,x,12)+text(x-19,22,yy,32)+text(293,y-5,xx,30)
    const track=(x,y,X,Y)=>line(x,y,X,Y,indigo,4,'tgTrace')+dot(x,y)+dot(X,Y,rose)
    const cart=(x,y,tag,fill=sun)=>rect(x-34,y-19,68,35,fill,7)+circle(x-20,y+19,7,white)+circle(x+20,y+19,7,white)+text(x,y-2,tag,59)
    const pair=(one,two,head)=>frame(block(81,57,one,106,mint)+arrow(141,57,179,57)+block(239,57,two,106,sun),head)
    if(row('v'))return probabilityDiagram(row('v'),{s,nums,line,arrow,dash,text,dot,ellipse,block,frame,axes,color,indigo,deep,teal})
// Light. A schematic ray never provides the unknown angle, focus or image height.
    if(r===18){
       return frame(line(30,94,292,94)+rect(42,15,24,79,sun,2)+line(66,15,187,94,color,3,'tgTrace')+line(66,94,187,94,indigo,5)+
          line(220,60,220,94,ink,5)+line(220,60,272,94,color,3,'tgTrace')+line(220,94,272,94,indigo,5)+text(40,56,'?',21)+text(200,71,'h',23),'Параллельные лучи')
    }
    if(r===19||r===22||r===23){
       const glass=r!==19,critical=r===23
       const mat1=critical?accent:white,mat2=critical?white:sky
       const ground=glass?rect(28,8,264,47,mat1,0)+rect(28,55,264,48,mat2,0):
          rect(28,83,264,9,accent,2)+each(18,j=>line(38+14*j,92,31+14*j,100,ink,1.7))
       const y=glass?55:83, startX=glass?103:77
       const layers=glass?text(62,27,'n₁',38)+text(62,83,'n₂',38):''
       const ray=arrow(startX,12,160,y,color,3.5,'tgTrace')+arrow(160,y,glass?(critical?268:184):243,glass?(critical?55:98):12,color,3.5,'tgTrace')
       return frame(ground+layers+dash(160,8,160,glass?102:82)+ray,
          critical?'Предельный угол':glass?'Преломление света':'Отражение света','Пунктир — нормаль')
    }
    if(r===20){
       return frame(rect(155,11,10,92,accent,2)+line(155,10,155,103)+circle(62,57,15,sun)+arrow(84,57,126,57,color)+
          dash(166,57,269,57)+text(252,38,'?',40)+text(61,87,'Мяч',65),'Плоское зеркало')
    }
    if([24,25,26,27,28,84,85].includes(r)){
       const lens=(x,diverge=false)=>group(path(diverge?'M-16 13Q3 56 -16 100H16Q-3 56 16 13Z':'M0 13Q-30 56 0 100Q30 56 0 13Z',sky),'','translate('+x+' 0)')
       const axis=dash(21,56,299,56)
       if(r===27){
          return frame(axis+lens(145)+lens(176,B<0)+text(91,32,'D₁',53)+text(231,32,'D₂',53),'Две тонкие линзы')
       }
       if(r===28)return frame(axis+lens(77)+lens(235)+text(130,29,'Объектив',76)+text(195,83,'Окуляр',60),'Телескоп Кеплера')
       if(r===24){
          const neg=A<0
          const rays=[-1,1].map(j=>arrow(28,56+j*16,160,56+j*16,color,3,'tgTrace')+
              arrow(160,56+j*16,270,56+j*(neg?41:-9),color,3,'tgTrace')+
              (neg?dash(90,56,160,56+j*16,color):'')).join('')
          const focal=neg?89.6:230.4
          return frame(axis+lens(160,neg)+rays+dot(focal,56)+text(focal,82,'F',36),'Фокус и оптическая ось')
       }
       return frame(axis+lens(164)+arrow(59,56,59,22,teal,4)+text(62,82,'d',25)+text(157,56,'O',26)+
           dash(261,14,261,98)+text(273,27,'?',20)+text(249,80,'f',20),'Предмет и экран')
    }
    if(r===60)return frame(circle(61,56,29,sky)+text(61,56,'Земля',54,ink,14)+rect(233,43,33,26,sun,3)+rect(189,44,42,24,white,1)+rect(268,44,41,24,white,1)+arrow(176,56,100,56,color),'Сигнал до Земли')
    if(r===107||r===108||r===62){
       const focus=160-Math.sqrt(88*88-44*44)
       return frame(ellipse(160,56,88,44)+dash(72,56,248,56)+circle(focus,56,6,sun,'tgGlow')+text(focus+9,36,'F',32)+
          dot(72,56,rose)+dot(248,56,sky)+text(46,56,'P',22)+text(274,56,'A',22),'Звезда в фокусе F')
    }
    if(r===68)return pair('φ₀','φ(t)','Фаза колебаний')
    if(r===6){
       return frame(line(83,14,237,14,ink,4)+dash(160,14,160,98)+line(160,14,202,83)+circle(202,83,11,sun)+
          path('M118 83A81 81 0 0 0 202 83','none','tgTrace',indigo,2)+text(198,43,'ℓ',29),'Математический маятник')
    }
    if([2,3,4,5,10,11,68,69,71,72].includes(r)||baseId==='physics-wavelength'){
       const space=[10,11,71,72].includes(r)||baseId==='physics-wavelength'
       const damp=r===69
       // Coordinates are theoretical, with no invented readings or period count.
       const wave=Array.from({length:121},(_,j)=>[44+j*1.9,64-30*Math.sin(j*Math.PI/30+([4,71].includes(r)?Math.PI/2:0))*(damp?Math.exp(-j/80):1)].join(' ')).join('L')
       return frame(axes(space?'y':'x',space?'x':'t',44,64)+path('M'+wave,'none','tgTrace',indigo,3.5)+
          (damp||[4,71].includes(r)?'':dash(72.5,34,72.5,16)+dash(186.5,34,186.5,16)+line(72.5,17,116,17)+line(143,17,186.5,17)+text(129.5,16,space?'λ':'T',29,color,18)),
          damp?'Затухающие колебания':space?'Расстояние между гребнями':'Период колебаний')
    }
    if([12,14,15].includes(r)){
       return frame(rect(248,12,19,88,accent,4)+rect(43,31,28,54,sun)+arrow(77,38,244,38,color,3,'tgTrace')+
          arrow(244,76,77,76,deep,3,'tgTrace')+text(159,21,'Туда',85)+text(159,92,'Обратно',108),'Отражённый сигнал')
    }
    if(r===44||r===99){
       const levels=Array.from(s.matchAll(/n\s*=\s*(\d+)/g),m=>'n = '+m[1])
       const top=r===44?label(0,'Eᵢ',' эВ'):levels[0]||'nᵢ'
       const bottom=r===44?label(1,'E𝒇',' эВ'):levels[1]||'n𝒇'
       return frame(line(134,23,258,23,indigo,3)+line(134,90,258,90,indigo,3)+
          text(73,23,top,111)+text(73,90,bottom,111)+arrow(176,25,176,86,color,4,'tgTrace')+
          text(224,57,'hν',55,color,21),'Излучение фотона')
    }
    if(r>=47&&r<=55||baseId==='physics-atom'){
       return frame(rect(44,15,101,84,white,9)+text(75,36,'A',30,color,22)+text(75,79,'Z',30,deep,22)+text(115,57,'X',41,ink,42)+text(216,31,'A — нуклоны',126,color)+text(216,77,'Z — протоны',126,deep),'Обозначение ядра')
    }
// Idealised plots. Variables, units and point coordinates come from the prompt.
    if(th===58){
       const state=(y,j)=>text(35,y,j?'II':'I',24)+[0,1,2].map(k=>block(89+85*k,y,label(k+j*3,['p','V','T'][k]),73,j?mint:white)).join('')
       return frame(text(89,16,'p, кПа',78)+text(174,16,'V, л',78)+text(259,16,'T, К',78)+state(48,0)+state(86,1),'Начало и конец процесса')
    }
    if([29,30,31,41,44,45].includes(th)){
       const therm=th===29||th===44,vertical=th===31,loop=th===45
       const curve=Array.from({length:61},(_,j)=>[90+2.8*j,96-2000/(30+2.8*j)].join(' ')).join('L')
       const draw=therm?path('M'+curve,'none','tgTrace',indigo,4)+dot(90,96-2000/30)+dot(258,96-2000/198,rose):
           loop?path('M104 75V28H230V75Z',sun)+arrow(125,28,182,28,indigo)+arrow(230,34,230,62,indigo)+arrow(206,75,148,75,indigo)+arrow(104,69,104,40,indigo):
           vertical?track(156,78,156,23):track(100,50,238,50)
       const title=therm?'T = const':loop?'Цикл по часовой стрелке':vertical?'V = const':'p = const'
       return frame(axes('p','V',60,96)+draw,title)
    }
    if(th===15||th===50){
       return frame(axes('T','t',43,96)+path('M55 85L110 44H219','none','tgTrace',indigo,4)+dot(110,44)+dot(219,44)+
          dash(110,47,110,96)+dash(219,47,219,96)+text(110,26,label(0,'t₁'),60)+text(219,26,label(1,'t₂'),60),
          (th===15?'Кипение · время в с':'Плавление · время в мин'))
    }
    if(th===53){
       const thermometer=(x,v,n,k,f,j)=>rect(x-8,13,16,73,white,8)+line(x,84,x,v,f,7)+circle(x,86,11,f)+
          each(6,j=>line(x+10,24+j*10,x+14,24+j*10,ink,1.7))+text(x+61,35,n,84)+text(x+61,67,label(j,k,' °C'),84,ink,19)
       return frame(thermometer(34,29,'Сухой','t₁',rose,0)+thermometer(184,49,'Влажный','t₂',sky,1),'Два термометра')
    }
    if([18,46,47].includes(th)){
       const cooling=th===47
       const flow=(y,Y)=>cooling?arrow(118,Y,118,y,indigo):arrow(118,y,118,Y,indigo)
       return frame(rect(49,7,138,20,rose,5)+text(118,17,'Горячее тело',116,ink,14)+rect(49,86,138,20,sky,5)+text(118,96,'Холодное тело',122,ink,14)+
           rect(71,44,94,26,sun,5)+text(118,57,'Цикл',80,ink,15)+flow(27,44)+flow(70,86)+
           (cooling?arrow(265,56,165,56,teal):arrow(165,56,265,56,teal))+text(226,37,'Работа',86),
           cooling?'Холодильная машина':'Тепловая машина')
    }
    // Individual electrical elements, drawn as sections unless the circuit is closed.
    const resistor=(x,y,title,w=56)=>rect(x-w/2,y-11,w,22,white,1)+text(x,y,title,w-6,ink,15)
    const cell=(x,y)=>line(x-6,y-18,x-6,y+18)+line(x+6,y-10,x+6,y+10,ink,5)
    const plates=(x,y)=>line(x-7,y-21,x-7,y+21,indigo,4)+line(x+7,y-21,x+7,y+21,indigo,4)
    const parallel=(l,b,top,bottom)=>path('M'+l+' '+top+'H'+b+'V'+bottom+'H'+l+'Z')+dot(l,(top+bottom)/2)+dot(b,(top+bottom)/2)
    if([19,22,23,24,25,26,78,79].includes(e)||baseId==='physics-ohm'){
       const unit=' Ом',res=(j,k)=>label(j,k,unit)
       if(e===19){
          return frame(line(22,33,297,33)+circle(69,33,18,sun)+text(69,33,'A',27)+
             path('M122 33V81H255V33')+circle(188,81,18,mint)+text(188,81,'V',27)+resistor(188,33,'R')+dot(122,33)+dot(255,33),'Амперметр и вольтметр')
       }
       if(e===25){
          return frame(arrow(30,56,140,56)+arrow(154,56,260,22)+arrow(154,56,260,90)+dot(154,56)+line(140,56,154,56)+
              text(79,36,label(0,'I',' А'),99)+text(201,21,label(1,'I₁',' А'),78)+text(201,93,'I₂',48),'Узел электрической цепи')
       }
       if(e===23||e===24){
          const mix=e===24,l=mix?124:76,b=254,x=(l+b)/2
          return frame(line(19,56,l,56)+parallel(l,b,28,84)+line(b,56,301,56)+resistor(x,28,res(0,'R₁'),85)+resistor(x,84,mix?res(0,'R₁'):res(1,'R₂'),85)+
             (mix?resistor(70,56,res(1,'R₂'),73):''),mix?'Смешанное соединение':'Параллельные ветви')
       }
       if(e===78){
          return frame(line(24,76,294,76)+resistor(80,76,res(1,'R₁'),72)+resistor(220,76,res(2,'R₂'),72)+
             path('M159 76V31H277V76','none','tgTrace',teal,4)+dot(159,76)+dot(277,76)+text(218,16,'Перемычка',112,teal,14),'Второй резистор обойдён')
       }
       if(e===79){
          return frame(line(21,56,57,56)+parallel(57,263,20,92)+line(263,56,299,56)+
             line(57,56,91,56)+line(91,56,134,38)+line(134,56,263,56)+dot(91,56)+dot(134,56)+
             resistor(182,56,'R₂',64)+resistor(182,20,'R₁',64)+resistor(182,92,'R₃',64),'Вторая ветвь разомкнута')
       }
       const count=e===22?3:e===26?2:1
       const rs=each(count,j=>resistor(24+272*(j+.5)/count,55,e?res(j,['R₁','R₂','R₃'][j]):'R',74))
       return frame(line(24,55,296,55)+rs+dot(24,55)+dot(296,55)+arrow(24,26,78,26,teal)+text(97,25,'I',22,teal)+
          text(160,90,e===26?label(2,'U',' В'):'U',104),count===1?'Участок цепи':'Последовательная цепочка')
    }
    if(e===14){
       return frame(line(24,56,94,56)+plates(101,56)+line(108,56,212,56)+plates(219,56)+line(226,56,296,56)+
          text(101,19,label(0,'C₁',' мкФ'),95)+text(219,19,label(1,'C₂',' мкФ'),95),'Последовательное соединение')
    }
    if([9,11,12,13,15].includes(e)){
       return frame(rect(91,12,14,90,rose,2)+rect(215,12,14,90,sky,2)+each(3,j=>arrow(110,28+29*j,210,28+29*j,indigo,2.8,'tgTrace'))+
           text(70,55,'+',36,color,25)+text(250,55,'−',36,deep,25),'Поле между пластинами')
    }
    if([5,69].includes(e)){
       return frame(circle(74,47,25,sun)+circle(246,47,25,white)+text(74,47,'q₁',38)+text(246,47,'q₂',38)+dash(74,72,74,99)+dash(246,72,246,99)+
          line(74,88,141,88)+line(179,88,246,88)+text(160,88,'r',27),'Точечные заряды')
    }
    if([32,33,34,35].includes(e)){
       return frame(path('M102 31H51V84H270V31H114')+cell(108,31)+resistor(211,31,'r')+resistor(160,84,'R')+text(80,16,'+',20)+text(139,16,'−',20),'Источник и нагрузка')
    }
    if(e===60||e===61||e===96){
       return frame(path('M153 33H56V86H112M208 86H264V33H167')+plates(160,33)+path('M112 86'+each(4,()=> 'a12 12 0 0 1 24 0'))+
          text(195,16,'C',28)+text(160,94,'L',34),'Колебательный контур')
    }
    if(e===76){
       return frame(axes('I','U')+path('M63 94L249 15','none','tgTrace',indigo,4), 'Ток и напряжение')
    }
if(m===22||key==='n80'){
       const coords=(j,k)=>values[j]!==undefined?'('+values[j]+'; '+values[j+1]+')':k
       return frame(axes('s','t',45,92)+track(76,69,229,34)+text(112,33,coords(0,'A'),114)+text(219,65,coords(2,'B'),116),'Две точки графика пути')
    }
    if(m===25||m===28||m===29){
       const first=m===25?B:A,last=m===25?C:m===28?0:B
       const lo=Math.min(0,first??0,last??0),hi=Math.max(0,first??4,last??8)
       const y=v=>Math.round(92-66*(v-lo)/(hi-lo||1))
       const y0=y(0),y1=y(first??4),y2=y(last??8)
       const area=m===29?path('M65 '+y0+'V'+y1+'L243 '+y2+'V'+y0+'Z',sun,'',ink,1.8):''
       return frame(area+arrow(64,y0,280,y0)+arrow(65,100,65,10)+text(40,17,m===28?'v':'vₓ',38)+text(294,y0,'t',22)+track(65,y1,243,y2)+
          text(94,y1+(y1<=y2?22:-22),m===28?'v₀':'v₁',35)+text(263,y2+(y2>y1?-18:18),m===28?'':'v₂',37),
          m===29?'Площадь под графиком':'Изменение скорости')
    }
    if(m===23||m===24){
       const run=(x,y,v,tag)=>cart(x,y,tag)+(!v?text(x,y-34,'v = 0',57):
          arrow(x+(v<0?-34:34),y,x+(v<0?-68:68),y,color))
       return frame(arrow(26,88,285,88)+text(297,87,'x',17)+
          (m===23?run(85,57,A??1,'v₁')+run(235,57,B??1,'v₂'):run(153,57,B??1,'v')),'Положительное направление x')
    }
    if(m===32||m===33){
       const raised=m===32
       const ground=line(24,96,296,96)
       return frame(ground+(raised?rect(27,24,42,72,accent,3)+text(48,61,'h',30)+
          path('M69 24Q171 24 273 96','none','tgTrace',indigo,3)+arrow(69,24,140,24,color)+dot(69,24)+text(111,11,'v₀',35):
          path('M44 96Q160 -61 276 96','none','tgTrace',indigo,3)+arrow(44,96,88.4,36,color)+dot(44,96)+text(64,31,'v₀',32))+
          arrow(253,17,253,56,deep)+text(273,34,'g',23),'Траектория без сопротивления')
    }
    if(m===34||m===35||m===36||m===60||m===56||r===61){
       return frame(circle(148,58,42,white)+dot(148,58)+line(148,58,190,58)+text(168,42,'r',25)+
          arrow(190,58,190,12,teal)+text(208,24,'v',25,teal)+circle(190,58,7,sun)+
          ([35,60].includes(m)?arrow(188,58,151,58,color)+text(170,76,'a',21,color):''),'Движение по окружности')
    }
    if(m===45||m===87||r===7||r===8){
       return frame(line(37,21,37,95,ink,5)+path('M37 57H57'+each(5,()=> 'l7 -17l14 34l7 -17')+'H208')+
          rect(208,34,58,46,sun,6)+text(237,57,'m',35)+arrow(208,86,266,86,teal)+arrow(208,86,150,86,teal),'Растяжение и сжатие')
    }
    if(m===44||m===46||m===57||m===105){
       if(m===46)return frame(rect(75,34,78,37,sun)+rect(164,34,78,37,mint)+text(114,52,'m₁')+text(203,52,'m₂')+
         rect(40,71,240,8,accent)+arrow(114,71,114,103,color)+arrow(203,71,203,103,color),'Силы на опору')
       if(m===57)return frame(path('M80 20V94H204V20')+rect(108,38,66,45,sun)+rect(100,83,82,11,mint)+arrow(240,20,240,89,color)+text(261,54,'a',25),'Лифт движется с ускорением')
       return frame(circle(152,35,23,sun)+text(137,34,'m',15,ink,14)+dot(152,35)+arrow(152,35,152,97,color,4)+text(184,76,'mg',47,color),'Сила тяжести')
    }
    if([47,48,49,51,52].includes(m)||baseId==='physics-newton'){
       const third=m===47||m===51,slide=m===48,net=baseId==='physics-newton'
       const middle=m===52||net?label(0,'m',' кг'):''
       let force=line(23,87,297,87)+rect(117,39,86,48,sun,5)+text(160,62,middle,75)
       if(!net)force+=arrow(116,63,27,63,color)+text(72,45,m===47?label(2,'F₃',' Н'):m===52?label(2,'Fс',' Н'):m===51?'Fс':'Fтр',80,color)
       if(third)force+=arrow(203,44,282,44,teal)+arrow(203,78,282,78,teal)+text(247,27,label(0,'F₁',' Н'),80,teal)+text(247,95,label(1,'F₂',' Н'),80,teal)
       else force+=arrow(203,63,292,63,teal)+text(247,45,m===52?label(1,'F',' Н'):slide?'v':net?'Fрез':'F',78,teal)
       return frame(force,slide?'Скольжение и сила трения':net?'Равнодействующая':'Направления сил')
    }
    if(m===53||m===59){
       const two=m===53
       return frame(line(22,91,298,91)+cart(77,65,two?'I':'m₂',mint)+cart(213,65,two?'II':'m₁')+
          (two?arrow(111,28,52,28,color)+arrow(179,28,238,28,color)+text(145,26,'F',35,color):
            line(111,63,179,63)+text(145,43,'T',26)+arrow(247,65,294,65,color)+text(269,42,'F',28,color)),two?'Взаимодействие тел':'Натяжение нити')
    }
    if(m===58){
       return frame(path('M59 20L266 96H59Z',white)+path('M59 82H73V96')+group(rect(-21,-24,42,24,sun,3),'','translate(147 52.31) rotate(20.168)')+
          arrow(178,49,245,73.6,color)+text(225,47,'a',26,color)+text(35,61,'h',35)+text(139,72,'ℓ',30),'Гладкая наклонная плоскость')
    }
    if(m===66||m===71||m===72||m===113){
       const floating=m===72,x=155
       const body=path('M61 40H257V100H61Z',sky)+path('M61 14V100H257V14')
       const item=m===66?line(150,40,150,83)+dot(150,83)+text(170,63,'h',30):
          rect(x-30,floating?18:57,60,38,sun,3)+(floating?line(x-30,40,x+30,40,deep,3):arrow(x,74,x,24,color)+text(x+31,31,'Fₐ',36,color))
       return frame(body+item,floating?'Частичное погружение':m===66?'Глубина под поверхностью':'Выталкивающая сила')
    }
    if(m===70){
       return frame(path('M56 49V99H269V49H172V77H108V49Z',sky)+rect(55,42,54,8,white,1)+rect(171,42,99,8,white,1)+
          arrow(82,10,82,40,color)+arrow(220,41,220,11,teal)+text(107,22,'F₁',34,color)+text(246,22,'F₂',34,teal)+
          text(82,63,'S₁',36)+text(220,63,'S₂',42),'Гидравлический пресс')
    }
    if(m===79||m===80){
       const left=m===80
       return frame(line(left?45:128,64,275,64,ink,5)+path('M128 66L107 97H149Z',mint)+dot(128,64)+arrow(253,21,253,63,color)+
          text(273,26,left?'F₂':'F',35,color)+text(192,48,left?'ℓ₂':'ℓ',31)+
          (left?arrow(54,20,54,63,color)+text(33,24,'F₁',33,color)+text(89,48,'ℓ₁',32):''),'Плечо и направление силы')
    }
if(t.subject!=='math')return ''
    const named=(x,y,tag)=>text(x,y,tag,26)
    const dataCells=(labels,caption,show=true)=>{
       const width=Math.min(90,282/labels.length)
       return frame(labels.map((v,j)=>{
          const x=160+width*(j-(labels.length-1)/2)
          return text(x,30,v,width-8)+block(x,67,show?label(j,'?'):'?',width-5,j%2?mint:white)
       }).join(''),caption)
    }
    // When the question is to classify an angle, triangle or intersection the shape
    // cannot be drawn to scale without doing the exercise. List only the givens.
    if(g===4)return dataCells(['Угол α','Угол β'],'Части одного угла')
    if(g===34)return dataCells(['∠A','∠B','∠C'],'Углы треугольника')
    if(g===37)return dataCells(['AB','r₁','r₂'],'Отрезок и радиусы')
    if(g===54||u===56)return dataCells(['a','b','c'],'Стороны треугольника')
    if(u===88)return dataCells(['Угол α','Угол β'],'Известные углы')
    if(g===67)return dataCells(['d','r'],'Расстояние и радиус')
    if(g===146)return dataCells(['d','OP'],'Диаметр и расстояние')
    if(g===151)return dataCells(['r₁','r₂','O₁O₂'],'Радиусы и расстояние')
    if([2,19].includes(g)){
       const midpoint=g===19
       return frame(line(28,54,292,54)+dot(45,54)+dot(275,54)+(midpoint?'':dot(174,54,rose))+
          named(45,30,'A')+named(275,30,midpoint?'B':'C')+(midpoint?text(45,82,label(0,'x₁'),73)+text(275,82,label(1,'x₂'),73):
           named(174,30,'B')+text(112,81,'?',45)+text(224,81,'BC',49)),'Отрезок на прямой')
    }
    if(g===12||g===22||g===23||g===24){
       const straight=g===12||g===22
       return frame(line(40,29,280,29,deep)+line(40,85,280,85,deep)+line(straight?160:98,102,straight?160:221,12)+
          (straight?path('M160 42H173V29M160 72H173V85')+(g===22?dot(160,53)+named(143,53,'A'):''):''),
          straight?'Перпендикуляр':'Параллельные и секущая')
    }
    if(g===13||g===14||g===144||g===145||g===97||g===98||g===99||g>=76&&g<=86||g>=120&&g<=125){
       if(g===98)return frame(line(68,61,145,61)+line(145,61,145,98)+axes('y','x',145,61)+arrow(145,61,209,43,color)+path('M187 49A44 44 0 0 0 163 21l11 -2m-11 2l6 10','none','tgTrace',teal,3),'Против часовой стрелки')
       if(g===13||g===144||g===14||g===145){
          const axis=g===13||g===144
          return frame((axis?(g===13?line(48,56,272,56,deep):line(160,8,160,103,deep)):'')+
            (g===13?dash(121,19,121,93)+dot(121,19)+dot(121,93,rose)+named(98,19,'M')+named(97,93,'M′')+named(278,42,'x'):
             axis?dash(68,56,252,56)+dot(68,56)+dot(252,56,rose)+named(68,32,'M')+named(252,32,'M′'):
             dash(69,90,251,22)+dot(69,90)+dot(251,22,rose)+dot(160,56,white)+named(160,34,'O')+named(48,90,'M')+named(275,22,'M′')),
             axis?'Симметрия относительно оси':'Центральная симметрия')
       }
       if(g===83)return frame(circle(153,56,43,white)+dot(153,56)+line(153,56,187.4,30.2)+text(180,55,'R',21)+text(135,79,'O',22),'Центр и радиус')
       if(g===79||g===86){
          const perp=g===86
          return frame(arrow(74,83,211,83,teal,4)+text(236,83,'u',26,teal)+
             (perp?arrow(74,83,74,17,color,4)+path('M74 69H88V83')+text(99,22,'v',26,color):arrow(112,35,261,35,color,4)+text(280,35,'v',26,color)),
             perp?'Перпендикулярные векторы':'Параллельные прямые')
       }
       if(g>=120)return frame(arrow(112,65,112,11)+arrow(112,65,261,65)+arrow(112,65,55,99)+named(97,15,'z')+named(282,65,'y')+named(38,99,'x')+named(99,52,'O'),'Координаты в пространстве')
       return frame(line(58,78,243,29,indigo,3)+dot(58,78)+dot(243,29,rose)+named(36,78,'A')+named(265,29,'B')+
          ([76,77,78,80,85].includes(g)?arrow(58,78,236,31,indigo,4):''),[76,77,78,80,85].includes(g)?'Направленный отрезок':'Две точки плоскости')
    }
    if([26,27,28,55,56,57,58].includes(g)){
       const scaled=g>50
       const tri=(x,k,lbl)=>group(path('M0 0L40 -65H40L95 0Z',white)+named(-14,0,lbl[1])+named(40,-79,lbl[0])+named(107,0,lbl[2]),
          '','translate('+x+' 92) scale('+k+')')
       return frame(tri(35,scaled ? .78 : 1,'ABC')+tri(186,1,'DEF'),scaled?'Подобные треугольники':'Равные треугольники')
    }
    if(g===29||g===60||g===61||g===149||g===48||g===30||g===148){
       const median=g===29||g===60,alt=g===48||g===148,iso=g===30||g===148
       const peak=iso?160:124,base=alt?peak:median?160:65+190*Math.hypot(peak-65,72)/(Math.hypot(peak-65,72)+Math.hypot(255-peak,72))
       return frame(path('M65 91L'+peak+' 19L255 91Z',white)+named(peak-19,15,'A')+named(45,91,'B')+named(275,91,'C')+
          (g===30?'':line(peak,19,base,91,indigo,3,'tgTrace')+text(base+18,80,alt?'H':median?'M':'D',23))+
          (alt?path('M'+(base-12)+' 91v-12h12'):'')+
          (median?path('M108 86l7 10M203 86l7 10'):'')+
          (g===60?dot(148,67,rose)+named(125,64,'G'):''),
          iso?'Равнобедренный треугольник':alt?'Высота':median?'Медиана':'Биссектриса')
    }
    if(g===35||g===53||g>=62&&g<=65||g===74){
       const high=g===62
       if(high)return frame(path('M61 96L125 16L225 96Z',white)+line(125,16,125,96,indigo,3)+path('M113 96V84H125M115.4 28L127.4 37.6L137 25.6')+
          text(144,62,'h',25),'Высота к гипотенузе')
       const end=g===35?80+74*Math.sqrt(3):223
       return frame(path('M80 22V96H'+end+'Z',white)+path('M80 82H94V96',sun)+
          text(60,60,'a',25)+text(119,83,'b',22)+text(169,38,'c',24)+
          (g===53||g===74?'':text(end-52,84,g===35?'30°':'α',34,color,15)),'Прямоугольный треугольник')
    }
    if([31,32,33,36,59,73,88,89,90,91].includes(g)){
       if([88,89,90].includes(g))return dataCells(g===88?['a','b']:['a','b','∠'],g===88?'Известные стороны':'Стороны и угол между ними')
       return frame(path('M73 91L138 18L235 91Z',white)+named(55,95,'B')+named(119,14,'A')+named(234,72,'C')+
         (g===32?line(235,91,286,91):g===59?line(105.5,54.5,186.5,54.5,indigo,4):''),g===32?'Внешний угол':g===59?'Средняя линия':'Треугольник ABC')
    }
    if([41,42,43,44,45,46,47,49,50,51].includes(g)||p===70||p===142||u===39||u===40||g===6||baseId==='math-rectangle'){
       const square=g===47||u===40,diamond=g===46||g===50,trap=[43,44,51].includes(g),para=[41,42,49].includes(g)
       const corners=diamond?[[56,57],[151,13],[246,57],[151,101]]:
           square?[[120,15],[199,15],[199,94],[120,94]]:trap?[[111,25],[209,25],[267,90],[53,90]]:
           para?[[99,22],[256,22],[214,89],[57,89]]:[[72,21],[248,21],[248,90],[72,90]]
       const [P,Q,R,S]=corners
       const mid=(P,Q)=>[(P[0]+Q[0])/2,(P[1]+Q[1])/2]
       const diag=([42,45,46,47,50].includes(g)?line(...P,...R,color):'')+([42,45,50].includes(g)?line(...Q,...S,indigo)+named(mid(P,R)[0],mid(P,R)[1]+19,'O'):'')
       const marks=corners.map(([x,y],j)=>named(x+(diamond?(j===0?-19:j===2?19:31):(j===0||j===3?-17:17)),y,'ABCD'[j])).join('')
       const height=g===49||g===51?dash(P[0],P[1],P[0],S[1])+path('M'+P[0]+' '+(S[1]-12)+'h12v12')+text(P[0]+14,55,'h',21):''
       return frame(path('M'+corners.join('L')+'Z',white)+diag+marks+height,diamond?'Ромб':square?'Квадрат':trap?'Трапеция':para?'Параллелограмм':'Прямоугольник')
    }
if([94,95].includes(g)||c===4||p===144){
       const radius=43,x=114,y=57
       const slices=p===144&&Number.isInteger(B)&&B>=3&&B<=12?B:0
       const deg=slices?360*C/B:(B>0&&B<360?B:120)
       const end=d=>[x+radius*Math.sin(d*Math.PI/180),y-radius*Math.cos(d*Math.PI/180)]
       const wedge='M'+x+' '+y+'V'+(y-radius)+'A43 43 0 '+(deg>180?1:0)+' 1 '+end(deg).join(' ')+'Z'
       return frame(circle(x,y,radius,white)+path(wedge,p===144?sky:sun)+each(slices,j=>line(x,y,...end(360*j/slices),ink,1.7))+dot(x,y,ink)+
         text(222,54,slices?'':B&&B<360?B+'°':'α',74,indigo,23),g===94?'Дуга и центральный угол':'Сектор круга')
    }
    if(g===68||g===96){
       const offset=44*Math.sqrt(1-(44/110)**2),x=184-44*44/110
       return frame(circle(184,56,44,white)+line(74,56,x,56-offset,color)+dot(74,56)+named(56,56,'P')+
           (g===68?line(74,56,x,56+offset,color)+named(146,14,'A')+named(146,97,'B'):
           line(74,56,249,56,indigo)+named(145,13,'T')+dot(140,56)+named(129,74,'A')+dot(228,56)+named(238,74,'B')),
           g===68?'Две касательные':'Касательная и секущая')
    }
    if(g===70||g===69||g===71){
       const pos=d=>[157+45*Math.cos(d*Math.PI/180),56+45*Math.sin(d*Math.PI/180)]
       const pts=[pos(-150),pos(30),pos(-30),pos(150)]
       const [P,Q,R,S]=pts
       if(g===70){
          const target=pos(62),z=(x,y)=>x[0]*y[1]-x[1]*y[0],sub=(x,y)=>[x[0]-y[0],x[1]-y[1]]
          const d=sub(target,P),share=z(sub(S,P),sub(R,S))/z(d,sub(R,S))
          const M=[P[0]+share*d[0],P[1]+share*d[1]]
          return frame(circle(157,56,45,white)+line(...P,...target,indigo)+line(...R,...S,color)+dot(...M,white)+named(99,30,'A')+named(196,96,'B')+
            named(213,30,'C')+named(99,81,'D')+text(M[0]+24,M[1]+2,'M',21),'Пересекающиеся хорды')
       }
       if(g===71)return frame(circle(157,56,45,white)+path('M'+[P,R,pos(68),S].join('L')+'Z',sun)+named(99,30,'A')+named(213,30,'B')+
            named(193,98,'C')+named(99,81,'D'),'Вписанный четырёхугольник')
       return frame(circle(157,56,45,white)+line(...S,...R)+line(...S,...P)+path('M'+P+'A45 45 0 0 1 '+R,'none','tgTrace',color,4),'Вписанный угол и дуга')
    }
    if(g===16)return frame(circle(160,56,45,sun)+circle(160,56,22,white)+line(160,56,205,56)+line(160,56,160,34)+dot(160,56),'Кольцо')
    if(g===11||g===15||p===102)return frame(circle(154,56,44,white)+line(110,56,198,56)+line(154,56,154,12,indigo)+dot(154,56)+named(170,32,'r')+named(155,79,'d'),'Диаметр и радиус')
    if([17,132,133,141].includes(g)||u===85){
       const x=u===85?219:157
       return frame(circle(x,57,44,white)+ellipse(x,57,44,12,'none')+line(x,57,x+44,57,indigo)+dot(x,57)+named(x+21,34,'r')+
         (u===85?path('M66 25V87A30 10 0 0 0 126 87V25Z',mint)+ellipse(96,25,30,10):''),u===85?'Цилиндр и шар':'Шар и радиус')
    }
    if([127,128,129,130,131,138,139].includes(g)){
       const cyl=g===127||g===128||g===138,cut=g===131
       const half=cyl?60:cut?28:0
       return frame(path('M100 87L'+(160-half)+' 24H'+(160+half)+'L220 87A60 13 0 0 1 100 87Z',cyl?mint:sun)+ellipse(160,87,60,13,'none')+
         (half?ellipse(160,24,half,11,white):'')+dash(160,24,160,87)+line(160,87,220,87,indigo)+named(146,57,'h')+named(195,61,'r'),
         cyl?'Цилиндр':cut?'Усечённый конус':'Конус')
    }
    if(g===9||g===114)return frame(path('M96 36L134 12H202L164 36Z',sun)+path('M164 36L202 12V80L164 104Z',mint)+path('M96 36H164V104H96Z',white)+dash(96,104,134,80)+dash(134,80,202,80)+dash(134,80,134,12),'Куб')
    if([7,8,113,115,135].includes(g)){
       return frame(path('M75 39L116 15H241L200 39Z',sun)+path('M200 39L241 15V73L200 97Z',accent)+
         path('M75 39H200V97H75Z',white)+dash(116,15,116,73)+dash(116,73,75,97)+dash(116,73,241,73)+
         (g===113?line(75,97,241,15,color,3,'tgTrace'):''),'Прямоугольный параллелепипед')
    }
    if([116,117,118,136,137].includes(g)){
       const cut=g===118||g===137
       const form=cut?'M82 94L123 32H192L219 94Z':'M82 94L160 12L219 94Z'
       return frame(path(cut?'M192 32L207 19L245 71L219 94Z':'M160 12L245 71L219 94Z',accent)+path(form,white)+
         (cut?path('M123 32L137 19H207L192 32Z',sun):g===117?path('M121 53H189.5L202.5 41.5H134Z',sun):'')+
         dash(82,94,108,71)+dash(108,71,245,71)+dash(108,71,cut?137:160,cut?19:12),cut?'Усечённая пирамида':'Пирамида')
    }
    if(g===155)return frame(ellipse(160,56,91,43)+dot(160-Math.sqrt(91**2-43**2),56)+dot(160+Math.sqrt(91**2-43**2),56)+
       line(160-Math.sqrt(91**2-43**2),56,160,13)+line(160+Math.sqrt(91**2-43**2),56,160,13),'Фокусы эллипса')
    if(g===157)return frame(path('M82 13Q160 111 238 13','none','tgTrace',indigo,4)+line(65,93,255,93)+text(160,80,'Директриса',100,ink,12),'Парабола')
if(a>=93&&a<=96||baseId==='math-progression'||/прогресси[яиюй]/i.test(name)){
       const geo=a>=94||/геометрическ/i.test(name),lead=geo?'b':'a'
       const known=Array.from(s.matchAll(/член №\s*(\d+) равен ([−-]?\d+)/gi))
       const first=s.match(/(?:первый член(?: прогрессии)?(?: равен)?|начинается с|[ab]₁\s*=)\s*([−-]?\d+)/i)?.[1]
       const delta=s.match(/(?:разность(?: равна)?|d\s*=|знаменатель(?: равен)?)\s*([−-]?\d+(?:\/\d+)?)/i)?.[1]
       if(known.length===2){
          return frame(block(70,65,known[0][2],71,mint)+block(250,65,known[1][2],71,sun)+text(160,59,'…',39,ink,26)+
          text(70,29,'№ '+known[0][1],75)+text(250,29,'№ '+known[1][1],75),'Известные члены')
       }
       const seq=s.match(/прогрессии ([−-]?\d+), ([−-]?\d+), ([−-]?\d+), …/)
       const terms=seq?seq.slice(1):[first||lead+'₁',lead+'₂',lead+'₃']
       const op=(geo?'× ':'+ ')+(delta?delta.startsWith('−')?'('+delta+')':delta:geo?'q':'d')
       return frame(terms.map((v,j)=>block(54+j*106,69,v,64,[mint,white,sun][j])+
          (j===2?'':arrow(91+106*j,69,123+106*j,69)+text(107+106*j,35,op,81,indigo,18))).join(''),
          geo?'Геометрическая прогрессия':'Арифметическая прогрессия')
    }
    if(c===3){
       const mx=Math.max(1,A||0,B||0)
       return frame(line(50,94,270,94)+[100,220].map((x,j)=>{
          const y=nums[j]!==undefined?94-56*nums[j]/mx:55
          return rect(x-43,y,86,94-y,j?sun:mint,1)+text(x,y-17,label(j,'?'),77)+text(x,103,j?'Июль':'Июнь',65,ink,12)
       }).join(''),'Высота в делениях')
    }
    if(c===5||c===7||c===9||c===10||c===12||c===15){
       const count=c===9?5:[7,5].includes(c)?3:4
       const data=Array.from({length:count},(_,j)=>label(j,'x'+('₁₂₃₄₅'[j])))
       return frame(data.map((v,j)=>block(160+(j-(count-1)/2)*57,56,v,52,j%2?mint:white)).join(''),c===5?'Температура, °C':'Исходный ряд')
    }
    if(c===17){
       return frame(axes('h','x',56,88)+rect(111,29,111,59,mint,0)+text(110,101,label(0,'a'),54,ink,14)+text(222,101,label(1,'b'),54,ink,14)+
         text(166,57,'h',40),'Интервал гистограммы')
    }
    if([21,22,42,44].includes(c))return frame(circle(129,56,43,white)+circle(191,56,43,'none')+named(119,56,'A')+named(201,56,'B'),'Множества и пересечение')
    if(c===26||c===27||c===28||c===29||c===30||[62,63,64].includes(c)){
       const tree=[29,64].includes(c)
       return frame(path('M66 56L152 18L240 56L152 93'+(tree?'':'Z')+(c===26?'M66 56H240M152 18V93':''))+
         [[66,56],[152,18],[240,56],[152,93]].map(([x,y],j)=>circle(x,y,9,[white,sun,sky,rose][j],'tgPop')).join(''),tree?'Пример дерева':'Пример графа')
    }
    if(a===11||a===44||a===53||i===77||i===78){
       const neg=Number.isFinite(B)&&A*B<0
       if(a===53)return frame(axes()+path('M63 94Q63 56.5 248 19','none','tgTrace',indigo,4),'График y = √x')
       if(i===77)return frame(axes()+path('M63 78Q150 78 237 21V78Z',sun)+line(63,78,261,78,teal),'Площадь между графиками')
       if(i===78)return frame(axes()+path('M63 94L227 19V94Z',mint),'Область под прямой')
       if(a===11)return frame(line(34,58,152,58)+line(152,58,152,102)+axes('y','x',152,58)+line(49,58+(neg?-38:38),255,58+(neg?38:-38),indigo,4,'tgTrace'),'Прямая через начало координат')
       const hyper=[-1,1].map(sign=>'M'+Array.from({length:29},(_,j)=>{
          const x=15+j*3.4
          return [151+sign*x,58-sign*(neg?-1:1)*625/x].join(' ')
       }).join('L')).join('')
       return frame(arrow(35,58,274,58)+arrow(151,102,151,9)+named(287,54,'x')+named(neg?172:129,12,'y')+path(hyper,'none','tgTrace',indigo,3.5),'Две ветви гиперболы')
    }
    if([75,76,77].includes(a)||i===70){
       const up=a===75||a===76
       return frame(path(up?'M51 15Q160 169 269 15':'M51 97Q160 -57 269 97','none','tgTrace',indigo,4)+dash(160,15,160,98)+dot(160,up?92:20),
           up?'Ветви направлены вверх':'Ветви направлены вниз')
    }
    if(i>=30&&i<=50||baseId==='math-trig'||baseId==='math-angles'){
       if(i===45||i===46||i===47||i===48||i===50){
          const cosine=i===46||i===48
          const wave=Array.from({length:101},(_,j)=>[55+j*2.15,61-32*(cosine?Math.cos:Math.sin)(j*Math.PI/35)].join(' ')).join('L')
          return frame(axes('y','t',55,61)+path('M'+wave,'none','tgTrace',indigo,3.5),cosine?'Базовый график y = cos t':'Базовый график y = sin t')
       }
       return frame(circle(160,56,42,white)+arrow(69,56,265,56)+arrow(160,104,160,8)+text(293,56,'cos',41)+text(135,13,'sin',38)+
          line(160,56,193.6,30.8,indigo,3)+dot(193.6,30.8)+dash(193.6,30.8,193.6,56),'Единичная окружность')
    }
    if(i===65||baseId==='math-slope')return frame(path('M60 94Q160 -34 260 94','none','tgTrace',indigo,4)+line(160,14,284,93.36,color,3)+dot(210,46),'Касательная к графику')
    if(a===10||a===78||i===54||i===57||i===58||i===59||i===60||i===61||i===62||i===63||i===68||i===69||i===71)
       return pair('x','f(x)','Аргумент и значение')
    if([12,13,14,15].includes(a)){
       if(a===12)return dataCells(['x₁','y₁','x₂','y₂'],'Координаты двух точек')
       return frame(line(69,88,257,20,indigo,4,'tgTrace')+(a===15?line(109,101,297,33,teal,4):a===14?line(104,100,197,11,color,4):dot(163,54)),'Линейная зависимость')
    }
    if([67,68,69,70,71,85,86,88].includes(a)||[13,19,27].includes(i)||baseId==='math-algebra'){
       return frame(block(81,53,'<',62,sun)+block(160,53,'≤',62,mint)+block(239,53,'>',62,white),'Знаки сравнения')
    }
if(i===22)return pair('logₐ x','logₐ y','Логарифмы с одним основанием')
    if(a===17||a===48||i===11||p===90||u===63)return pair('a : b','?','Деление')
    if([6,39,40,41,42,43].includes(a)){
       return frame(text(160,31,'P(x)',100,indigo,24)+line(90,57,230,57)+text(160,82,'Q(x)',100,ink,24),'Знаменатель отличен от нуля')
    }
    if(key==='n57')return frame(text(85,52,'a,',51,indigo,34)+rect(112,26,118,54,sun,9)+text(171,53,'(bc)',94,ink,29),'Период в скобках')
    if(u===86||key[0]==='n'&&row('n')>=45&&row('n')<=56){
       return frame(block(86,55,'1',59,white)+block(160,55,'0,1',59,sun)+block(234,55,'0,01',59,mint),'Десятичные разряды')
    }
    if([22,55,97,98,139,140].includes(p)||[79,81].includes(u)||key==='f14'||/процент|часть целого/i.test(name)){
       const fraction=s.match(/(\d+)\/(\d+)/)
       if(fraction&&+fraction[1]<=+fraction[2]&&+fraction[2]<=20){
          const n=+fraction[2],w=252/n
          return frame(each(n,j=>rect(34+w*j,28,w,54,j<+fraction[1]?sun:white,0)),fraction[1]+' / '+fraction[2])
       }
       return frame(rect(37,29,246,51,white,6)+path('M37 29H131V80H37Z',mint)+text(84,54,'Часть',77)+text(203,54,'Часть',124),'Части одного целого')
    }
    if(key==='n29')return pair('a : b','a/b','Дробь и деление')
    if((key||baseId==='math-fractions')&&/дроб|знаменател|числител/i.test(name)){
       const fracs=Array.from(s.matchAll(/(\d+)\/(\d+|x)/g)).slice(0,3)
       const count=fracs.length||1
       const symbol=(x,a,b)=>text(x,31,a,72,indigo,19)+line(x-33,55,x+33,55)+text(x,80,b,72,ink,19)
       if(!fracs.length)return frame(symbol(160,'a','b'),'Числитель и знаменатель')
       return frame(fracs.map((v,j)=>symbol(160+93*(j-(count-1)/2),v[1],v[2])).join(''),count>1?'Дроби из условия':'Дробь из условия')
    }
    return ''
 }

// The two volumes of probability and statistics use paragraph numbers, not
// the answers, to choose the illustration. Every numeric label is a given.
 function probabilityDiagram(k,{s,nums,line,arrow,dash,text,dot,ellipse,block,frame,axes,color,indigo,deep,teal}){
    const v=s.match(/−?\d+(?:,\d+)?(?:\/\d+)?/g)||[]
    const n=(i,f='?')=>v[i]??f
    const [A,B,C,D,E,F]=nums
    const first=re=>!s||re.test(s)
    const point=(x,y,ch,f=sun,r=15)=>circle(x,y,r,f,'tgPop')+text(x,y,ch,1.75*r,ink,15)
    const cloud=(x,y,f)=>line(x-20,y+16,x+21,y+10)+line(x-20,y+16,x,y-20)+line(x,y-20,x+21,y+10)+dot(x-20,y+16,f)+dot(x+21,y+10,f)+dot(x,y-20,f)
    const chip=(x,y,label,f=white,w=69)=>rect(x-w/2,y-13,w,26,f,7)+text(x,y,label,w-7,ink,15)
    const spinner=(x,y,r,parts,active=0,sectorShare=null)=>{
       let html=circle(x,y,r,white)
       const end=i=>{
          const share=sectorShare===null||!i?i/parts:sectorShare+(1-sectorShare)*(i-1)/(parts-1)
          return [x+r*Math.sin(2*Math.PI*share),y-r*Math.cos(2*Math.PI*share)].join(' ')
       }
       if(active)html+=path('M'+x+' '+y+'L'+end(0)+'A'+r+' '+r+' 0 '+((sectorShare??(active/parts))>.5?1:0)+' 1 '+end(active)+'Z',rose)
       if(parts<=28)html+=each(parts,i=>path('M'+x+' '+y+'L'+end(i),'none','',ink,parts>13?1:1.6))
       return html+circle(x,y,4.5,sun,'tgPop')+path('M'+(x-8)+' '+(y-r-5)+'h16l-8 13Z',mint)
    }
    const interval=(x,X,y,left,right,f,closed=true,closeRight=true)=>{
       return line(x,y,X,y,f,5,'tgTrace')+circle(x,y,6,closed?f:white)+circle(X,y,6,closeRight?f:white)+text(x,y+18,left,48,ink,14)+text(X,y+18,right,48,ink,14)
    }
    const table=(labels,cells)=>{
       const w=270/labels.length
       return each(labels.length,i=>rect(25+w*i,17,w,34,i%2?sky:mint,3)+text(25+w*(i+.5),34,labels[i],w-8)+rect(25+w*i,51,w,40,cells[i]==='?'?sun:white,3)+text(25+w*(i+.5),71,cells[i],w-8))
    }
    if(k===2){
       if(first(/^В таблице/))return frame(each(4,j=>chip(46+j*76,29,n(j,'x'+['₁','₂','₃','₄'][j]),white,53)+chip(46+j*76,84,j===1?'?':'·',j===1?sun:mint,53))+arrow(40,56,274,56,indigo,3,'tgTrace'),'По возрастанию')
       return frame(chip(68,54,'выше · '+n(0),sky,87)+arrow(117,54,129,54)+point(160,54,'Лена',sun,25)+arrow(191,54,203,54)+chip(252,54,'ниже · '+n(1),mint,87),'Результаты по убыванию')
    }
    if(k===3){
       if(!first(/^В таблице/))return frame(table(['I','II','III','Всего'],[n(1),'?',n(2),n(0)]),'Смены и итог дня')
       return frame(each(3,r=>each(3,c=>rect(28+88*c,10+r*30,88,30,!r?sky:!c?mint:white,2)+text(72+88*c,25+r*30,[['Время','Сб','Вс'],['Утро',n(0,'a'),n(1,'b')],['Вечер',n(2,'c'),n(3,'d')]][r][c],80,ink,15))),'Таблица посещений')
    }
    if(k===6){
       const scale=111/Math.max(A||7,B||9)
       return frame(text(91,13,'М',50,indigo,15)+text(230,13,'Ж',50,color,15)+each(4,j=>{
         const left=[35,63,(A||7)*scale,85][j],right=[41,72,(B||9)*scale,78][j],y=25+j*20
         return rect(158-left,y,left,17,j===2?sky:white,2)+rect(162,y,right,17,j===2?rose:white,2)
       })+line(160,21,160,105)+text(29,74,n(0,'a'),28)+text(293,74,n(1,'b'),28),s?'Шаг · '+n(2)+' чел.':'Возрастная группа')
    }
    if(k===10){
       const begin=first(/^Среднее/)
       return frame(block(54,56,begin?n(0,'x̄'):'?',59,sky)+arrow(90,56,119,56)+block(159,56,begin?'× '+n(1,'a'):'− '+n(0),66,mint)+arrow(199,56,228,56)+block(265,56,begin?' + '+n(2,'b'):'× 2',60,sun)+text(54,20,'Исходное',84)+text(263,94,begin?'ȳ = ?':'ȳ = '+n(1),96),'Преобразование ряда')
    }
    if(k===11){
       const data=nums.length?nums:[4,8,12,6,13,20]
       const lo=Math.min(...data),hi=Math.max(...data)
       const sample=(j,y)=>line(47,y,295,y,deep,2)+each(3,i=>point(47+(data[j*3+i]-lo)*248/(hi-lo||1),y,'',j?rose:sky,7))
       return frame(sample(0,data.length===3?56:32)+(data.length===3?'':sample(1,79))+text(26,data.length===3?56:32,'A',24)+(data.length===3?'':text(26,79,'Б',24)),'Повторные наблюдения')
    }
    if(k===12){
       const ruler=rect(27,59,266,40,sun,6)+each(25,i=>line(40+10*i,60,40+10*i,i%4?70:81,ink,1.7))
       if(!first(/^Эталон/))return frame(rect(29,38,255,30,white,13)+rect(30,44,147,18,rose,9)+circle(40,53,20,rose)+each(12,i=>line(70+17*i,38,70+17*i,48,ink,1.7))+text(180,19,n(0)+' °C',86)+chip(178,90,'± '+n(1)+' °C',mint,98),'Термометр и погрешность')
       return frame(ruler+each(2,i=>{
          const j=A>B?1-i:i
          return line(98+i*127,39,98+i*127,57,color,3)+chip(98+i*127,24,n(j,j?'x':'a')+' мм',j?mint:sky,98)
       }),'Эталон и показание')
    }
    if(k===13){
       const growth=first(/^По модели/)
       const y=growth?35:68,start=growth?77:25
       const actual=nums.length?B+(growth?1:-1)*A*C:0
       const top=!nums.length||D>actual
       return frame(axes('y','t',53,97)+line(59,start,230,y,indigo,4,'tgTrace')+dash(230,y,230,y+(top?-17:17),color)+dot(230,y+(top?-17:17),rose)+chip(116,growth?23:82,(growth?'+':'−')+n(0,'Δ'),mint,75)+text(267,y+(top?-17:17),n(3,'y'),46,deep),'Модель и наблюдение')
    }
    if(k===14){
       if(!first(/^В таблице/))return frame(table(['Записи','Доля','Частота'],[n(0),n(1)+'%','?']),'Погода · ясно')
       const y=nums.length?nums:[28,42,19],m=Math.max(...y)
       return frame(each(3,i=>rect(50+i*83,95-58*y[i]/m,53,58*y[i]/m,[mint,sun,sky][i],4)+text(76+i*83,80-58*y[i]/m,n(i,['a','b','c'][i]),52))+line(32,96,285,96),'Размеры обуви')
    }
    if(k===15){
       if(first(/^Есть/))return frame(arrow(29,58,291,58)+interval(89,233,58,n(6,'a'),n(7,'b'),indigo,true,false)+text(160,22,'Интервал',140),'Границы столбца')
       const heights=[E,F].map(t=>61*t/Math.max(E,F))
       return frame(each(2,i=>rect(61+98*i,82-heights[i],98,heights[i],i?sky:mint,1)+text(110+98*i,70-heights[i],n(4+i),62))+line(32,82,279,82)+each(3,i=>text(61+i*98,97,n([0,1,3][i]),60)),'Соседние интервалы')
    }
    if(k===16||k===17){
       const sampling=k===16
       const field=rect(22,11,125,86,white,13)+each(24,i=>circle(36+19*(i%6),25+19*Math.floor(i/6),5.6,[5,8,13,16,20].includes(i)?rose:sky))
       const zoom=circle(246,49,35,mint)+line(269,75,293,98,ink,9)+each(5,i=>circle(246+19*Math.cos(1.26*i),49+19*Math.sin(1.26*i),6,i%2?rose:sky))
       if(k===17&&!first(/^Объём/))return frame(each(3,i=>circle(68+92*i,53,31,[mint,sky,sun][i])+text(68+92*i,53,n(i)+'%',51,ink,18)),'Доли в трёх выборках')
       return frame(field+zoom+(sampling?arrow(155,51,201,51,indigo,4):arrow(201,51,155,51,indigo,4)),sampling?'Отбор в выборку':'Оценка по выборке')
    }
    if(k===20)return frame(each(3,i=>cloud(61+99*i,54,[mint,sky,sun][i]))+dash(85,63,137,70,deep)+dash(184,63,237,70,deep),'Компоненты и новые связи')
    if(k===21){
       return frame(rect(19,12,281,85,sky,21)+ellipse(85,54,52,33,mint)+ellipse(233,54,52,33,mint)+each(2,i=>rect(111,31+32*i,96,15,sun,4)+each(7,j=>line(120+j*13,33+32*i,120+j*13,44+32*i,ink,1.5)))+point(73,54,'A')+point(245,54,'Б'),'Острова и мосты')
    }
    if(k===22||k===49){
       const x=k===49?111:165
       return frame(block(55,27,'A',61,sky)+block(55,82,'B',61,mint)+line(87,27,x,27)+line(87,82,x,82)+line(x,27,x,82)+arrow(x,55,194,55)+block(246,55,'?',81,sun)+(k===49?text(153,27,'И',50)+text(153,83,'ИЛИ',53):''),k===22?'Проверка высказываний':'Логические союзы')
    }
    if(k===25)return frame(point(65,56,'A',sky,26)+point(254,56,'B',mint,26)+arrow(99,43,220,43,indigo,3,'tgTrace')+arrow(220,68,99,68,color)+text(159,20,'Прямое',110)+text(159,92,'Обратное',110),'Два направления')
    if(k===26&&!first(/^Число коробок/))return frame(each(3,i=>rect(26+92*i,20,79,70,i===1?mint:sun,8)+dash(30+92*i,66,100+92*i,66)+star(65+92*i,45,1.35,white)+text(65+92*i,79,'?',46)),'Продажи билетов по дням')
    if(k===26)return frame(each(3,i=>rect(25+96*i,40,74,59,white,7)+each(3,j=>rect(36+96*i+j*20,19,12,47,[sky,mint,rose][j],3))+text(62+96*i,82,'?',46)),'Предположение и предел')
    if(k===27){
       if(first(/^Из коробки/))return frame(arrow(27,50,292,50)+interval(74,245,50,n(0,'a'),n(1,'b'),indigo)+text(159,22,'Номера',123)+text(159,92,'Порог · '+n(2,'x'),152),'Возможные исходы')
       return frame(spinner(88,56,37,B)+spinner(231,56,37,B)+text(160,55,'+',34,ink,25),'Сумма двух результатов')
    }
    if(k===29)return frame(circle(89,56,40,sun)+circle(89,56,30,white)+star(89,56,2,mint)+rect(190,19,74,74,white,13)+each(5,i=>circle(227+(i===4?0:i%2?18:-18),56+(i===4?0:i<2?-18:18),6,indigo)),'Два вида опыта')
    if(k===31){
       return frame(point(44,55,'✉',mint,21)+point(277,55,'✉',sky,21)+each(2,j=>{
         const y=25+60*j
         return line(63,55,99,y)+line(99,y,120,y)+chip(159,y,n(j,j?'q':'p')+'%',j?sun:rose)+line(196,y,217,y)+arrow(217,y,258,55,ink,3,'tgTrace')
       }),'Риски потери копий')
    }
    if(k===32)return frame(ellipse(160,56,123,46,sky)+ellipse(191,56,77,34,mint)+text(82,56,'A',32)+text(158,55,'B',32)+each(3,i=>dot(189+20*i,48+15*(i%2),sun)),'Подмножество')
    if(k===34||k===54){
       const pg=k===34,f=first(pg?/^Сколько/:/^Равновероятно/)
       if(pg&&f)return frame(arrow(24,51,298,51)+interval(55,266,51,n(0,'a'),n(1,'b'),indigo,false,true)+chip(162,21,'x ≥ '+n(2,'c'),mint,90),'Система неравенств')
       if(!pg&&!f)return frame(arrow(22,56,297,56)+interval(53,256,56,n(0),n(1),deep)+text(160,19,'Пороги  '+n(2)+' · '+n(3),160),'Координатная прямая')
       const i=pg?0:2
       return frame(interval(47,195,26,n(i,'a'),n(i+1,'b'),indigo,true,!pg)+interval(124,273,75,n(i+2,'c'),n(i+3,'d'),teal)+dash(124,16,124,64)+dash(195,56,195,66),'Два промежутка')
    }
    if(k===36){
       return frame(each(3,i=>each(3,j=>circle(163+47*j,23+31*i,12,[mint,sky,sun][(i+j)%3])))+block(65,54,'(a, b)',86,white)+arrow(116,54,140,54),'Пары результатов')
    }
    if(k===37||k===58){
       if(k===58&&!first(/^Волчок/))return frame(each(2,i=>{
          const x=31+150*i
          return rect(x,19,109,56,i?sun:mint,11)+rect(x+9,28,91,22,white,5)+text(x+55,39,n(i),73)+each(2,j=>circle(x+20+69*j,77,10,ink))
       })+line(17,89,298,89),'Опоздания автобусов')
       if(k===37&&!first(/^У волчка/))return frame(table(['Особый','Обычный','Число'],[n(0),n(1),'?']),'Вероятности исходов')
       const sides=k===58?A||10:(B||7)+1
       return frame(spinner(86,56,40,sides,k===58?B||3:1,k===37?(A||25)/100:null)+block(221,30,k===58?'Всего · '+n(0,'n'):'Особый · '+n(0,'p')+'%',132,rose)+block(221,78,k===58?'Красных · '+n(1,'k'):'Других · '+n(1,'n'),132,white),k===58?'Новый запуск':'Секторы волчка')
    }
    if(k===38)return frame(each(4,i=>rect(33+66*i,23,54,64,i===2?sun:white,8)+text(60+66*i,55,[n(0,'a'),'…','?',n(1,'b')][i],48,ink,21)),'Исходы по номерам')
    if(k===40)return frame(spinner(71,56,37,B||8)+spinner(249,56,37,B||8)+text(160,56,first(/^Два/)?'x + y':'x − y',88,indigo,21),'Номера секторов')
    if(k===41){
       return frame(each(5,i=>circle(54+53*i,30,13,i%2?sky:mint))+each(2,i=>arrow(107+106*i,48,131+58*i,69,indigo))+rect(102,68,116,34,white,12)+point(136,85,'?',sun,12)+point(183,85,'?',sun,12),'Выбор без учёта порядка')
    }
    if(k===45){
       const firstTask=first(/^На диаграмме/)
       let points
       if(firstTask){
          points=nums.length?[[A,B],[C,D],[E,F],[nums[6],nums[7]]]:[[0,12],[3,30],[4,23],[12,41]]
          const low=Math.min(...points.map(p=>p[1])),diff=Math.max(...points.map(p=>p[1]))-low
          return frame(axes()+points.map(([x,y])=>point(82+174*(x-points[0][0])/(points[3][0]-points[0][0]||1),diff?82-(y-low)*60/diff:52,'',rose,7)).join(''),'Пары наблюдений')
       }
       return frame(axes()+line(74,84,251,39,deep,4,'tgTrace')+dash(193,19,193,91,color)+dot(193,19,rose)+text(238,19,'('+n(2)+'; '+n(3)+')',74)+text(117,37,'y = '+n(0)+'x + '+n(1),102),'Точка и линия тенденции')
    }
    if(k===46||k===47){
       const pts=[[60,73],[104,35],[159,68],[213,25],[259,73],[104,92],[193,94]]
       const edges=[[0,1],[1,2],[2,3],[3,4],[1,5],[2,6]]
       return frame(edges.map(([a,b])=>line(...pts[a],...pts[b],indigo,3)).join('')+
          (k===46&&first(/^В связном/)?dash(104,35,213,25,color,3):'')+
          pts.map(([x,y],j)=>circle(x,y,9,k===47&&[0,4,5,6].includes(j)?rose:mint,'tgPop')).join(''),k===47?'Листья и развилки':'Связи вершин')
    }
    if(k===48||k===56){
       const prob=k===56
       const branches=prob||first(/^У дерева опыта две/)
       const x0=38,x1=128,x2=263
       let picture=''
       for(let i=0;i<2;i++){
          const y=28+52*i
          picture+=line(x0,54,x1,y,indigo,3)+point(x1,y,i?'Б':'А',i?sky:mint,11)
          if(!i||branches){
             for(let j=0;j<2;j++){
                const yy=y-14+28*j
                picture+=line(x1+11,y,x2,yy,deep,2.5)+dot(x2,yy,j?sun:rose)
             }
          }
       }
       picture+=dot(x0,54)
       if(prob){
          picture+=chip(72,24,n(0,'p'),white,56)+chip(195,19,n(1,'q'),mint,62)
          if(first(/^Сначала/))picture+=chip(195,72,n(2,'r'),sky,62)
       }
       return frame(picture,prob?'Вероятности по ветвям':'Пути до листьев')
    }
    if(k===50){
       const or=first(/^Выбери/)
       return frame(rect(44,19,254,68,white,15)+text(25,52,'¬',29,color,29)+chip(95,53,(or?'x < ':'x ≥ ')+n(0,'a'),sky,82)+text(171,53,or?'или':'и',50)+chip(248,53,(or?'x ≥ ':'x ≤ ')+n(1,'b'),mint,82),'Отрицание высказывания')
    }
    if(k===52){
       return frame(ellipse(116,54,73,45,sky)+ellipse(204,54,73,45,mint)+path('M160 18C197 35 197 73 160 90C123 73 123 35 160 18Z',sun)+text(93,54,'A',42)+text(227,54,'B',42)+text(160,54,'∩',35,indigo,21),'События A и B')
    }
    if(k===55){
       const round=first(/^На турнир/)
       return frame(block(52,54,'Старт',68,white)+arrow(91,54,119,54)+point(150,54,'A',sky,24)+arrow(178,54,214,54)+block(259,54,'A ∩ B',80,mint)+text(105,16,n(0,'p')+(round?'%':''),78)+text(round?208:257,93,n(1,'q')+(round?'%':''),95),'Два этапа')
    }
    if(k===61){
       if(!first(/^В треугольнике/))return frame(table(['Все','Без Лены','С Леной'],[n(2),n(3),'?']),'Подсчёт команд')
       return frame(arrow(105,44,143,68)+arrow(216,44,177,68)+block(95,27,n(3,'a'),109,mint)+block(225,27,n(4,'b'),109,sky)+block(160,84,'?',100,sun),'Строки треугольника')
    }
    if(k===62){
       if(!first(/^На прямоугольной/))return frame(circle(121,55,45,mint)+circle(121,55,45*B/A,white)+line(121,55,121,10)+line(121,55,121+45*B/A,55,color,3)+dot(121,55)+text(230,36,'R = '+n(0),108)+text(230,76,'r = '+n(1),108),'Пояс между окружностями')
       const m=76/(B||22),w=(A||32)*m,d=(C||11)*m
       return frame(rect(152-w/2,13,w,76,white,1)+rect(152-d/2,51-d/2,d,d,sun,1)+line(152+d/2,51,240,51,indigo,1.8)+text(262,51,n(2,'c'),39)+text(152,101,n(0,'a'),72)+text(129-w/2,51,n(1,'b'),39),'Площадь мишени')
    }
    if(k===63){
       const arc=(a,b,col)=>{
          const p=x=>[91+39*Math.sin(x*Math.PI/180),55-39*Math.cos(x*Math.PI/180)].join(' ')
          return path('M'+p(a)+'A39 39 0 '+(b-a>180?1:0)+' 1 '+p(b),'none','tgTrace',col,8)
       }
       const single=first(/^Точку/),x=A||260,y=B||60
       return frame(circle(91,55,39,white)+arc(0,x,indigo)+arc(single?(x-y)/2:(360+x-y)/2,single?(x+y)/2:(360+x+y)/2,color)+dot(91,55)+text(218,30,n(0,'α')+'°',94,indigo,19)+text(218,78,n(1,'β')+'°',94,color,19),single?'Часть дуги':'Две дуги окружности')
    }
    if(k===65){
       const ordered=first(/^В серии Бернулли/)
       const count=ordered?(B||3)+(C||2):A,step=254/(count-1)
       return frame(line(33,55,287,55)+each(count,j=>{
          const win=ordered?j<(B||3):j+1!==C
          return point(33+j*step,55,win?'+':'−',win?mint:rose,15)
       })+text(159,94,s?'p = '+n(ordered?0:1):'Вероятность успеха p',218),'Порядок испытаний')
    }
    if(k===67)return frame(each(5,i=>block(46+57*i,56,['0','1','2','…',n(0,'n')][i],46,[sky,mint,sun,white,white][i]))+text(160,17,'Число успехов',236)+text(160,94,s?'p = '+n(1):'Вероятность успеха p',212),'Возможные значения')
    if(k===68)return frame(each(3,i=>point(62,22+i*33,'ω'+['₁','₂','₃'][i],sky,14)+arrow(81,22+i*33,204,40+(i===2?32:0),indigo))+point(231,40,'x',mint,15)+point(231,73,'y',sun,15)+text(148,92,'X',42),'Исход и значение')
    if(k===69){
       if(first(/^У X/))return frame(table(['x₁','x₂','x₃'],[n(0,'p₁'),'?',n(1,'p₃')]),'Строка вероятностей')
       return frame(table(v.slice(0,4),v.slice(4,8)),'Значения и вероятности')
    }
    if(k===71){
       if(!first(/^Случайная/))return frame(table(['E(X)','E(X²)','σ'],[n(0),n(1),'?']),'Моменты величины')
       return frame(line(31,55,288,55)+each(3,i=>dot(54+106*i,55,[sky,sun,sky][i]))+text(54,81,n(0,'a'),70)+text(266,81,n(1,'b'),70)+text(160,24,'E(X)',75)+dash(160,37,160,92,indigo),'Отклонения от среднего')
    }
    if(k===72){
       const count=/Среднее число успехов/.test(s)
       return frame(block(78,56,'X',88,mint)+arrow(132,56,189,56,indigo)+block(243,56,'X / n',88,sun)+text(78,18,'Число',118)+text(243,18,'Частота',119)+text(159,93,s?'n = '+n(0)+'   '+(count?'E(X)':'p')+' = '+n(1):'n испытаний, вероятность p',255),'Серия Бернулли')
    }
    if(k===73)return frame(axes('ν','n',48,95)+dash(49,52,275,52,color,2)+path('M50 22L67 85L86 36L106 73L125 43L145 60L169 41L185 59L207 49L226 57L245 48L260 55L274 51','none','tgTrace',deep,3)+text(196,21,s?'p = '+n(0):'Вероятность p',153),'Частота при росте серии')
    return ''
 }

// Original vector vignettes for the history catalogue and picture puzzles.
// Selection is stable across all questions of a topic. No choices, dates, or
// answers are inferred from the exercise. Its text is only used as a mode flag.
 function historyDiagram(t,visible=''){
    if(t?.subject!=='history')return ''
    const id=String(t.id||'').split('~')[0],name=norm(t.title),section=norm(t.section)
    const era=id.match(/-(?:[wrxy])(\d+)-/)?.[1]||t.level
    const grade=+era||0
    const clay='#ef925a',bronze='#ce7849',sand='#ffda99',lilac='#baa7ff',blue='#82caff',teal='#72d2bc',plum='#563688',paper='#fff9e7'
    const draw=(d,fill='none',color=ink,w=2.6)=>path(d,fill,'',color,w)
    const fine=(d,col=ink)=>draw(d,'none',col,1.9)
    const mark=(d,col=plum)=>path(d,'none','tgTrace',col,2.5)
    const put=(x,y,art,scale=1,deg=0)=>group(art,'','translate('+x+' '+y+') rotate('+deg+') scale('+scale+')')
    const oval=(x,y,w,h,f=white)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+f+'"/>'
    const pearl=(x,y,f=white,r=3)=>circle(x,y,r,f)
    const rays=(x,y,f=clay)=>put(x,y,circle(0,0,12,f,'tgGlow')+each(8,j=>put(0,0,fine('M0 -17V-22'),1,j*45)))
    const water=mark('M38 99q10 -7 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0','#1a7394')
    const ground=fine('M45 98H275M56 103H112M223 103H258')
    const compass=put(0,0,circle(0,0,24,white)+fine('M0 -24V24M-24 0H24')+draw('M10 -17L5 3L-10 17L-5 -3Z',rose)+draw('M-10 17L-5 -3L5 3Z',sun)+pearl(0,0))
    const feather=draw('M-5 14Q-17 -15 10 -34L24 -38L22 -15L14 -16L19 -10Q12 4 -5 14Z',white)+fine('M-14 32Q-3 0 16 -26M3 -8L2 -18M4 -9L11 -11')
    const seal=draw('M-9 0L-10 25L0 18L10 25L9 0',rose)+circle(0,0,14,sun)+star(0,0,.7,clay)
    const gear=circle(0,0,24,sun)+each(8,j=>put(0,0,draw('M-4 -23V-30H4V-23',sun),1,j*45))+circle(0,0,10,paper)
    const wheel=r=>circle(0,0,r,white)+each(4,j=>put(0,0,fine('M0 -'+r+'V'+r),1,j*45))+circle(0,0,4,clay)
    const bolt=draw('M-2 -20L-15 4H-4L-8 21L16 -6H5L11 -20Z',sun)
    const planet=circle(0,0,37,blue)+draw('M-30 -21L-13 -30L-3 -25L-12 -12L-3 -6L-10 5L-21 2L-28 -10Z',teal)+
       draw('M14 -30L26 -21L33 -9L21 -7L13 6L0 -4L5 -21ZM-9 7L9 12L-2 30L-10 21Z',teal)+fine('M-35 0H35M0 -36Q-32 0 0 36Q32 0 0 -36')
    const windows=(x,y,n,dx,c=white)=>each(n,j=>rect(x+j*dx,y,10,15,c,1))
    const wheat=draw('M0 23V-14M0 -11Q-9 -20 0 -30Q9 -20 0 -11Z',sun)+each(3,j=>put(0,j*9-7,draw('M0 6Q-13 3 -13 -8Q-2 -6 0 6Q13 3 13 -8Q2 -6 0 6Z',sun)))
    const cup=(f=clay)=>draw('M-20 -27Q-50 -43 -36 -9L-21 8M20 -27Q50 -43 36 -9L21 8','none',ink,4)+
       draw('M-16 -34H16V-25C45 -17 26 20 13 24L21 35H-21L-13 24C-26 20 -45 -17 -16 -25Z',f)+draw('M-27 -12H27L22 7H-22Z',sand)+
       fine('M-20 -7L-13 3L-6 -7L1 3L8 -7L15 3L21 -7M-21 -35H21M-13 24H13')
    const reel=circle(0,0,25,plum)+each(5,j=>put(0,0,circle(0,-15,5.3,white),1,j*72))+pearl(0,0,sun)
    const helmet=draw('M-31 4Q-30 -22 0 -30Q30 -22 31 4L33 10H-33Z',blue)+draw('M-4 -27L0 -43L4 -27L6 7H-6Z',sun)+
       draw('M-31 10H31L25 34L9 40L7 17H-7L-9 40L-25 34Z',sand)+fine('M-29 2H-6M6 2H29')
    const shield=draw('M-26 -27Q0 -38 26 -27V0Q24 22 0 32Q-24 22 -26 0Z',rose)+
       draw('M-20 -21Q0 -28 20 -21V0Q16 16 0 24Q-16 16 -20 0Z',sun)+star(0,-2,1.2,white)
    const crown=draw('M-36 23L-44 -21L-19 -4L0 -31L19 -4L44 -21L36 23Z',sun)+
       rect(-37,14,74,14,clay,4)+pearl(-44,-21,rose,4)+pearl(44,-21,rose,4)+pearl(0,-31,rose,4)+draw('M-8 1L0 -10L8 1L0 11Z',blue)+fine('M-27 21H27')
    const arch=(x,y,w,f)=>put(x,y,draw('M-18 0V-26Q0 -50 18 -26V0Z',f)+draw('M-9 0V-21Q0 -35 9 -21V0Z',white),w)
    const tower=rect(-16,-37,32,63,sand,1)+draw('M-22 -37L0 -70L22 -37Z',teal)+draw('M-7 26V12Q0 1 7 12V26Z',bronze)+fine('M0 -27V-14')
    const scroll=draw('M-57 -32H57Q43 0 57 32H-57Q-43 0 -57 -32Z',paper)+rect(-61,-40,122,11,sand,5)+rect(-61,29,122,11,sand,5)+
       fine('M-37 -15H29M-37 -4H32M-37 7H14M-37 18H-7')+put(33,15,seal,.75)
    const bookcase=draw('M-50 -27H47V24H-50Z',white)+each(6,j=>rect(-46+15*j,-21+(j%2)*6,13,43-(j%2)*6,[sky,rose,sun][j%3],1)+fine('M'+(-44+15*j)+' 14h9'))+rect(-55,22,110,8,bronze,2)
    const brush=draw('M-3 24V-20H3V24L0 35Z',clay)+draw('M-3 -20Q-11 -27 0 -42Q12 -27 3 -20Z',plum)+fine('M-3 -14H3')
    const has=re=>re.test(name)
    let body='',caption='',kind=''
    const scene=(tag,label,figure)=>{kind=tag;caption=label;body=figure}
    if(section==='хронология'||has(/линия времени|счет лет|лента времени|последовательность событ|в датах|время и век/)){
       const idx=Number(id.match(/-yr(\d+)$/)?.[1]||0)
       const icon=idx===1?cup():idx===2?helmet:idx===3||idx===4?crown:idx===5||idx===6?feather:idx===7||idx===8?gear:idx===9||idx===10?reel:idx===11||idx===12?planet:compass
       const hourglass=draw('M-18 -24H18Q18 -8 4 0Q18 8 18 24H-18Q-18 8 -4 0Q-18 -8 -18 -24Z',white)+
          draw('M-12 -15H12L0 -1ZM-14 21L0 8L14 21Z',sun)+fine('M-23 -25H23M-23 25H23M0 0V7')
       scene('chronology','Линия времени',put(77,43,hourglass,.95)+put(224,45,icon,.8)+
          mark('M27 88H292L282 81M292 88L282 95')+each(5,j=>circle(57+50*j,88,6,j===2?sun:white))+
          txt(154,45,'…',31,46))
    }else if(section==='историческая карта'||has(/карт[аыуе]|описанию маршрута|ориентир|географичес|землепроход|путешеств|кругосвет|экспедиц|исследование тихого|восточные границ/)){
       scene('route','Историческая карта',draw('M49 25L107 12L166 28L222 14V84L166 98L107 83L49 97Z',white)+fine('M107 12V83M166 28V98')+
         draw('M51 60L76 48L87 65L123 77L139 65L151 80L163 95L107 83L51 96Z',teal)+mark('M66 40C88 19 107 76 140 45S159 82 197 48')+pearl(66,40,rose,5)+pearl(197,48,rose,5)+put(243,66,compass,1.27))
    }else if(has(/археолог|древние поселения|первобытные технолог|первые люди|охотники|ранние земледельцы/)){
       scene('excavation','Следы прошлого',draw('M52 41L242 41L274 62L83 62Z',sand)+draw('M52 41L83 62V97L52 75Z',bronze)+rect(83,62,191,35,clay,1)+
          fine('M84 76q42 9 96 0t94 4')+put(113,42,has(/первые люди|охотники|первобытные технолог/)?draw('M-26 14L-7 -41L23 -11L30 14L8 29L-15 27Z',blue)+fine('M-7 -40L1 6L30 14M1 6L-16 25'):cup(),.64,-17)+put(212,38,brush,1.02,56)+pearl(157,86,white,4))
    }else if(has(/пещер|наскальн/)){
       scene('cave','Пещерная живопись',draw('M52 90L65 39L113 14L198 10L242 29L269 84L208 99L91 94Z',sand)+
          draw('M109 54Q132 26 163 43L184 49L191 33L202 39L208 50L196 53L182 65L183 82L174 81L166 64H126L117 82H108L114 57L100 72Z',bronze)+fine('M192 35L181 24M194 34L201 21M80 55L93 32'))
    }else if(!has(/перелом|военн|войн|фронт/)&&has(/древнегреческий театр|театр(?!.*(?:военн|действ|войн|фронт))|драматург/)){
       const mask=(f,smile)=>draw('M-29 -26Q0 -38 29 -26L25 8Q0 51 -25 8Z',f)+draw('M-19 -12Q-14 -5 -6 -10Q-12 -15 -19 -12M19 -12Q14 -5 6 -10Q12 -15 19 -12Z',ink)+
          draw(smile?'M-12 5Q0 25 12 5Q0 10 -12 5Z':'M-12 16Q0 -3 12 16Q0 10 -12 16Z',white)
       scene('stage','Театральные маски',put(118,55,mask(sun,true),1.24,-11)+put(198,55,mask(lilac,false),1.2,13))
    }else if(has(/греческ.*учен|учен.*эллад|наук.*исламск|научные открытия|научн.*революц|просвещ.*открыт|исследовател|астроном/)){
       const scope=draw('M-52 -8H-16V8H-52ZM-16 -12H32V12H-16Z',sun)+rect(32,-16,14,32,teal,3)+rect(-59,-10,9,20,white,2)+fine('M-6 -10V10')
       if(grade===5||grade===6){
          scene('astronomy','Наблюдения и расчёты',put(137,56,circle(0,0,43,sun)+circle(0,0,35,paper)+each(16,j=>put(0,0,fine('M0 -31V-35'),1,j*22.5))+oval(0,0,30,17,'none')+draw('M-28 27L28 -27','none',clay,5)+pearl(0,0))+star(220,29,1.1,sun)+star(237,65,.72,white))
       }else scene('telescope','Научные наблюдения',ground+draw('M120 97L155 47L188 97M155 47V97')+put(155,48,scope,1.15,-21)+star(255,18,.8,sun)+star(271,44,.58,white)+star(77,23,.78,blue))
    }
if(!body){
       if(has(/космос|космическ|орбитальн|спутник/)){
          const sat=draw('M6 6L40 60M1 11L19 67M12 0L60 42M-5 11L2 68')+circle(0,0,19,white)+draw('M-19 0Q2 16 19 0',blue)+pearl(-8,-10,sun)
          scene('space','Космическая эпоха',put(97,61,planet,1.07)+put(205,37,sat,.98,-12)+star(163,23,.75)+star(271,15,.57,white)+mark('M43 80Q53 15 171 17'))
       }else if(has(/физика.*медиа|кинематогр|(?:^| )кино|фильм|новые медиа/)){
          scene('film','Кино и культура',draw('M143 75L102 100M143 75L184 100M143 75V100')+draw('M198 52L244 35V89L198 74Z',teal)+
             put(114,32,reel,.93)+put(171,32,reel,.93)+rect(83,48,120,37,clay,6)+rect(99,58,56,15,white,5)+pearl(183,65,sun,6))
       }else if(has(/наук|открытия.*xix|ученые|изобретател|исследовани|технологи|техническ/i)&&grade>=8){
          const flask=draw('M-9 -33H9V-6L31 25Q33 31 25 31H-25Q-33 31 -31 25L-9 -6Z',white)+draw('M-14 2Q-2 9 14 2L29 24L26 28H-26L-29 24Z',teal)+fine('M-13 -33H13')+pearl(0,-6,blue)+pearl(-7,11,sun)
          scene('laboratory','Лаборатория',put(104,61,flask,1.17)+rect(177,21,8,76,plum,2)+rect(161,91,102,9,bronze,3)+
             each(3,j=>put(203+j*20,51,draw('M-7 -26V22Q0 34 7 22V-26Z',white)+draw('M-7 -1V22Q0 34 7 22V-1Z',[rose,sun,sky][j])+fine('M-9 -26H9')))+rect(180,38,78,7,sand,3))
       }else if(has(/картины|сюжеты картин|передвижник|реализм|живопис|художник|импрессионизм|портретист|возрождени|искусство|художеств/)){
          scene('art','Изобразительное искусство',draw('M83 77Q60 33 114 16Q174 -2 195 42Q213 81 176 75Q149 68 144 91Q111 107 83 77Z',sand)+
             oval(123,72,11,8,white)+[rose,plum,teal,sky].map((f,j)=>circle(99+j*25,[48,31,29,45][j],9,f,'tgPop tgD'+j)).join('')+put(235,54,brush,1.2,27))
       }else if(has(/поэз|поэты|литератур|золотой век|серебряный век|журнал|публицист|печат|(?:^| )образовани(?!е (?:ссср|государства|империи))|школа|книжная культура|просветител|университет/)){
          scene('writing','Образование и словесность',put(114,61,bookcase,1.15)+put(222,49,feather,1.14,13)+
             draw('M199 78H223L231 99H191Z',plum)+rect(197,73,28,7,sun,1))
       }else if(has(/скульптур|памятник|архитектур|зодчие|город.*рим|римский город|готика|византи/)){
          if(/рим/.test(section)||has(/римск/)){
             scene('arcade','Аркады античного города',ground+draw('M49 98V28Q157 -4 271 28V98Z',sand)+
               each(6,j=>arch(70+j*36,98,.82,clay)+arch(70+j*36,59,.77,sand))+fine('M49 60H271'))
          }else if(has(/готика|византи/)){
             scene('arch','Архитектура',ground+arch(160,98,2.07,sand)+arch(90,98,1.51,white)+arch(230,98,1.51,white)+circle(160,38,7,blue)+fine('M160 68V98'))
          }else scene('facade','Архитектурный ансамбль',ground+draw('M69 37L160 11L251 37Z',sand)+rect(74,37,172,9,clay,1)+
             each(5,j=>rect(87+j*33,46,14,43,white,1)+rect(83+j*33,46,22,6,sand,1))+rect(67,89,187,8,clay,2)+circle(160,27,5,sun))
       }else if(has(/транспорт|железн.*дорог|индустриальн|модернизаци|фабричн|промышленный переворот|индустриализаци|механизаци|промышленная революция/)){
          scene('engine','Машинная эпоха',draw('M34 98H286M53 104H267')+rect(75,41,50,40,teal,2)+rect(84,48,28,19,white,2)+rect(66,35,68,8,bronze,3)+
             rect(120,56,106,27,clay,7)+draw('M188 56L181 34H211L205 56Z',plum)+rect(176,29,40,7,white,2)+draw('M211 81L244 90H214Z',bronze)+
             put(99,80,wheel(17))+put(148,84,wheel(13))+put(195,84,wheel(13))+mark('M99 80L148 84H195')+
             each(3,j=>circle(183-j*18,17-j*2,5+j,white,'tgBob')))
       }else if(has(/эвакуац|завод|энергетик|экономик|пятилетк|военного коммунизма|военный коммунизм|производств|труд в .*тылу|труд в тылу|хозяйственные преобразования/)&&grade>=9){
          scene('factory','Производство',ground+rect(75,25,23,66,clay,1)+rect(110,13,23,66,clay,1)+draw('M58 98V48L104 66V48L148 66V48L194 66V98Z',sand)+windows(70,74,5,23)+put(228,70,gear,.96))
       }else if(has(/производящему хозяйству|заселени|аграрн|земледел|хлеб|сельск|крестьян|целин|коллективизац|средневековая деревня/)){
          scene('harvest','Земля и урожай',ground+put(81,65,wheat,1.28,-18)+put(115,60,wheat,1.5)+put(150,66,wheat,1.28,18)+
             draw('M177 98V52L214 25L252 52V98Z',clay)+rect(201,67,26,31,sand,2)+draw('M167 58L214 17L262 58L253 61L214 29L177 61Z',teal))
       }else if(has(/финики|викинг|мореплав|морск|корабл|флот|навигац|океанск|экспедици|водным|кругосвет|торговы.*пут|океан и страны/)){
          if(grade<=6&&grade>0){
             scene('oar','Путь по воде',draw('M50 65Q54 79 74 79H217Q260 82 254 45Q278 52 256 82Q242 95 176 95H109Q63 95 50 65Z',bronze)+
               draw('M156 11V78M102 19H211')+draw('M110 20Q129 44 110 63H202Q218 39 202 20Z',paper)+fine('M134 20Q150 38 135 63M164 20Q180 38 165 63')+
               each(5,j=>draw('M'+(102+j*28)+' 78l-15 21','none',ink,3))+water)
          }else scene('sail','Морские пути',draw('M65 74H247L222 95H91Z',bronze)+draw('M146 12V74M81 70L137 22V70ZM155 18L221 70H155Z',paper)+
             draw('M146 10L176 17L146 26Z',rose)+each(5,j=>pearl(107+j*24,83,sun))+water+put(258,38,compass,.85))
       }else if(!has(/после .*войн|холодн.*войн|разрядка|межвоенн|между .*войн|холодной войны|до .*войны|перед .*войн|проекты мира|военного коммунизма|военный коммунизм/)&&has(/войн|битв|1812 года|военн|сражен|борьба|завоев|полковод|поход|оружи|армия|фронт|оборона|войск|перелом|курская|штурм|победа|вторжени|операци|наступлени/)){
          if(grade===5||grade===6){
             scene('arms','Вооружение эпохи',put(116,54,helmet,1.03)+draw('M181 99L230 14M210 45L219 12L237 7L236 26Z',white)+put(202,63,shield,1.16,10))
          }else if(grade>=7&&grade<=9){
             scene('artillery','Полевая артиллерия',ground+draw('M56 93L114 59L135 70L67 98Z',bronze)+put(166,50,draw('M-65 -14L63 -10V10L-65 14Q-86 0 -65 -14Z',teal)+rect(59,-15,12,30,bronze,1)+fine('M-44 -13V13M-38 -13V13'),1,-19)+put(132,71,wheel(26)))
          }else if(grade>=10){
             scene('front','Фронтовая почта',put(126,54,draw('M-72 42L0 -42L72 42Z',paper)+fine('M-72 42L28 -9M72 42L-28 -9M-34 17H6M-45 28H-4')+pearl(29,26,rose,8),1,-5)+
               put(226,54,rect(-22,-41,44,81,teal,6)+rect(-18,-47,9,8,white,1)+rect(5,-47,9,8,white,1)+rect(-15,-29,30,22,paper,3)+
                 fine('M-11 -23H10M1 -23L9 -10')+each(4,j=>fine('M-13 '+(2+j*7)+'h26')),1,7))
          }else scene('defence','Военная история',put(159,55,shield,1.44)+put(91,51,compass,.85))
       }
    }
if(!body){
       if(has(/награды|памятные знаки|медал/)){
          scene('medal','Памятный знак',draw('M127 9H193V42L160 62L127 42Z',blue)+draw('M150 9H170V56L160 62L150 56Z',sand)+
             pearl(160,57,white,6)+circle(160,80,23,sun)+star(160,80,1.38,white))
       }else if(has(/геральдик|монеты|денежн|финанс|банк|налог|рынок|торговл|экономическ|предпринимател|депресси/)){
          const coin=put(0,0,circle(0,0,27,sun)+circle(0,0,20,sand)+put(0,0,wheat,.51))
          scene('commerce','Обмен и расчёты',ground+each(4,j=>rect(52,83-j*11,75,14,j%2?sand:sun,6))+put(118,67,coin,1.08)+
            draw('M188 15H251L235 38Q290 93 240 98H196Q147 93 201 38Z',clay)+fine('M193 35H243M198 40H239M203 35Q216 58 188 67M212 35Q215 55 204 70')+put(224,73,coin,.67))
       }else if(has(/источни|договор|закон|уложени|соглашен|документ|манифест|указ|декрет|конституци|декларац|архив|грамот|реформ|права и обязанност|отмена крепост|(?:^| )акт[аы]|летопис|свидетельств/)){
          if(grade===5&&has(/вавилон|хаммурапи|междуреч/)){
             scene('tablet','Письменный памятник',put(141,56,rect(-52,-43,104,86,clay,12)+each(4,j=>each(7,k=>put(-39+k*13,-30+j*18,draw('M-4 -3H4L0 6Z',sand),1,(j+k)%2?90:0))))+draw('M211 82L238 16L252 22L225 89L208 98Z',sand))
          }else if(grade>=10){
             scene('press','Документы эпохи',put(117,53,rect(-55,-42,110,84,white,4)+rect(-44,-31,88,9,blue,1)+
               each(6,j=>fine('M-44 '+(-14+j*8)+'h38M6 '+(-14+j*8)+'h38')),1,-6)+put(223,62,circle(0,0,27,'#c3eafa')+
                  fine('M-16 2A17 17 0 0 1 -3 -16')+draw('M17 23L36 46','none',ink,8),.93,-11))
          }else scene('charter','Письменный источник',put(137,55,scroll,1.09,-3)+put(236,53,feather,1.16,6))
       }else if(has(/корол|монарх|император|воцарен|правление|первые романовы|карла великого|укрепление корон|людовика|царств|царь|царя|царей|цари |престол|самодержав|династи|дворцов|княз[ья]|регентств/)&&grade!==5&&grade!==10&&grade!==11){
          scene('sovereign','Символы власти',put(144,52,crown,1.32)+rect(74,92,142,10,rose,4)+put(235,57,draw('M-4 41V-14H4V41Z',sand)+circle(0,-22,15,sun)+star(0,-22,.88,rose),1,11))
       }else if(has(/сеньор|рыцари|константинопол|княжеский город|земли руси|кремл|московск|город.*руси|смут|средневеков|древн.*рус|славян|древней руси|рубежи|крепост[ьи]|собирание земель|культура края/)||[6,7].includes(grade)&&/^history-(?:[oe]g-)?r/.test(id)){
          scene('citadel','Город и укрепления',ground+rect(79,55,157,42,sand,2)+each(7,j=>rect(85+j*22,46,10,11,sand,1))+
             put(79,72,tower,.94)+put(237,72,tower,.94)+put(158,71,tower,1.03)+draw('M139 98V79Q158 52 177 79V98Z',bronze)+fine('M151 71V98M164 71V98'))
       }else if(grade===5&&(has(/рим|итал|цезар|пуничес|республик|карфаген/)||section==='древний рим')){
          scene('rome','Городские аркады',ground+draw('M55 95V36L95 13H224L265 36V95Z',sand)+rect(52,31,216,10,clay,1)+each(5,j=>arch(78+41*j,95,1.18,bronze)))
       }else if(grade===5&&(has(/эллад|афин|эпос|эллини|олимпий|греческ|спарт|греци|троян/)||section==='эллада')){
          scene('ceramics','Древняя керамика',ground+put(125,56,cup(),1.12)+put(218,67,cup(sun),.83))
       }else if(grade===5&&has(/кита|инди|учения|древн.*восток|персидск/)){
          scene('trade','Материальная культура',ground+put(110,60,cup(teal),1.03)+put(200,68,scroll,.69,8))
       }else if(has(/международ|дипломат|колониал|сотрудничеств|холодной войны|мира после|государств.*ази|европ.*интеграц|народы империи|территориальн|деколонизац|регион|политика после|страны мира|систем.*союз|внешняя политика|мировая политика|сверхдержав|разрядка/)){
          scene('globe','Мир и связи',put(155,56,planet,1.16)+mark('M49 71C34 14 216 6 264 48Q276 64 258 76')+
             mark('M49 71Q87 105 209 90Q244 82 258 76')+pearl(49,71,sun,6)+pearl(264,48,rose,6))
       }else if(has(/преобразован|новые черты культур|культурн.*обмен|культура и|духовенств|сослови|программ.*движени|идейные|общественн|политические идеи|понятия|тезис|учебн.*таблиц|статистик/)){
          scene('library','Изучение эпохи',put(113,61,bookcase,1.22)+put(223,52,circle(0,0,24,'#c3eafa')+fine('M-14 0Q-12 -13 0 -14')+draw('M17 18L39 40','none',ink,8)))
       }
    }
if(kind==='front'&&has(/москву|курск|сталинград|берлин|освобождени|второй фронт|наступательн|перелом/)){
       const plane=draw('M-72 -3L-54 -7L-44 -25L-36 -25L-35 -8L17 -8Q34 -22 46 -9L65 -6Q80 0 65 6H36L0 25H-13L-3 6H-55Z',teal)+
         draw('M-5 -8L-18 -23H-4L25 -8Z',blue)+draw('M63 -16V16')+star(-39,-1,.54,rose)
       scene('air','Военные годы',put(161,56,plane,1.26,-11)+mark('M28 49H77M44 56H81M213 84H275M231 91H267'))
    }else if(!body){
       if(grade===5&&has(/егип|фараон|нил /)){
          scene('nile','У берегов Нила',rays(233,31)+draw('M55 91L123 15L186 91Z',sun)+draw('M123 15L138 91H186Z',clay)+
             draw('M150 91L198 37L253 91Z',sand)+draw('M198 37L209 91H253Z',clay)+water)
       }else if(has(/междуреч|шумер|персов|вавилон/)){
          scene('ziggurat','Древние города',ground+rect(53,75,216,22,bronze,2)+rect(77,52,168,23,clay,2)+rect(105,32,112,20,sand,1)+rect(134,12,54,20,white,2)+
            draw('M137 97L151 32H171L186 97Z',paper)+each(6,j=>fine('M'+(151-2*j)+' '+(40+10*j)+'h'+(20+4*j)))+rays(255,29))
       }else if(has(/фабрика|паровая машина|механизаци|технич|рабочее движение/)){
          scene('machine','Новые механизмы',ground+put(105,56,gear,1.29)+put(161,76,gear,.69)+
            rect(211,18,26,74,bronze,4)+rect(203,80,43,17,sand,4)+rect(202,15,44,8,sun,4)+put(224,50,bolt,.66))
       }else if(has(/перестройк|оттепель|самиздат|гласност|телевизор|позднесоветск|медиа|повседневная жизнь|восстановление страны|быт 1930|от официальной|реклам/)){
          if(grade===10){
             scene('broadcast','Радиовещание',ground+rect(68,33,184,60,bronze,8)+rect(81,44,90,39,sand,5)+each(5,j=>fine('M90 '+(49+j*7)+'h73'))+pearl(212,65,white,19)+fine('M212 65L218 54M102 32L71 12M102 32L144 11'))
          }else scene('television','Голоса эпохи',draw('M132 90L115 101M178 90L195 101M151 32L118 8M151 32L190 9')+
             rect(76,30,170,64,bronze,8)+rect(85,38,117,48,blue,12)+pearl(225,49,sun,7)+pearl(225,74,white,7)+mark('M99 73L124 52L140 66L160 46L187 76'))
       }else if(has(/парламент|партии|государственн.*дум|избирательн|орган.*власт|государственное устройство|демократизац|демократи[ия]|институты|политическая система/)){
          scene('assembly','Государственные институты',ground+draw('M67 96V52H253V96Z',sand)+windows(76,64,9,19)+
             draw('M122 48Q160 -9 198 48Z',teal)+rect(119,46,82,10,white,2)+rect(62,51,196,9,clay,2)+rect(140,65,40,31,white,2)+fine('M160 21V9M160 66V95'))
       }else if(grade>=10&&has(/194[0-5]|1939|оккупаци|партизан|вислы|побед|антанте|1914/)){
          scene('records','Свидетельства эпохи',put(121,57,draw('M-71 -39H71V39H-71Z',paper)+fine('M-71 -39L0 10L71 -39M-71 39L-8 5M71 39L8 5')+put(0,13,seal,.62),1,-4)+put(228,51,compass,1.17))
       }else if(has(/1990|современн|200[0-9]|цифров|новое тысячелетие|[xх]{2}i век/)){
          scene('digital','Цифровая эпоха',rect(78,13,163,74,plum,7)+rect(86,21,147,57,white,3)+put(159,49,planet,.68)+draw('M145 88L140 99H180L175 88Z',sand)+fine('M118 100H202'))
       }else if(has(/революци|восстани|волнени|стачки|переворот|якобинц|декабрист|бастили|директори|борьба за/)){
          scene('public','Общественные перемены',put(122,53,scroll,1.03,-4)+draw('M218 100V15Q249 9 276 25L259 38L270 50Q246 37 218 47Z',rose)+draw('M218 46V100')+pearl(218,14,sun,5))
       }
    }
    if(!body)return ''
    const face=visible?caption:(t.art||caption)
    const bg=rect(0,0,320,160,palette.history[0],0)+group(circle(36,14,70,white)+circle(285,153,84,sun),'tgWater')
    const panel=rect(12,112,296,37,white,11)+txt(160,130,face,19,272)
    return '<svg class="tgPic" data-history-scene="'+kind+'" viewBox="0 0 320 160" role="img" aria-label="'+h(t.title+' · '+face)+'" xmlns="http://www.w3.org/2000/svg"><g stroke="none">'+bg+'</g><g stroke="'+ink+'" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">'+body+panel+'</g></svg>'
 }

// The topic selects an illustration. An exercise can contribute only the
// literal givens in its prompt. No choices, solutions, rules or example tags.
 function socialDiagram(t,visible=''){
    if(!t||t.subject!=='social')return ''
    const id=String(t.id||'').split('~')[0],calc=id.startsWith('soc-m-')
    const k=calc?id.split('-')[2]:id.startsWith('social-')?id.slice(7).split('-')[0]:''
    const q=String(visible||''),ask=!!q,name=String(t.title||'')
    const is=keys=>keys.split(' ').includes(k)
    const [paper,accent]=palette.social,blue='#1957a5',berry='#ba2755',green='#08765e'
    const at=(x,y,z,d,angle=0)=>group(d,'','translate('+x+' '+y+') rotate('+angle+') scale('+z+')')
    const label=(x,y,s,w=80,sz=16,col=ink)=>txt(x,y,s,sz,w,col)
    const line=(d,col=ink,w=2.6,fx='')=>path(d,'none',fx,col,w)
    const dotted=d=>'<path d="'+d+'" stroke="'+ink+'" stroke-width="2" fill="none" stroke-dasharray="4 5"/>'
    const frame=(body,heading,stage='')=>{
       const caption=ask?stage||heading:(t.prior||!t.art?name||heading:t.art)
       const bg=rect(0,0,320,160,paper,0)+group(circle(14,5,77,white)+circle(302,167,85,accent),'tgWater')
       const bar=rect(13,113,294,35,white,10)+label(160,131,caption,272,19)
       const title=ask?caption:name+' · '+heading
       return '<svg class="tgPic" viewBox="0 0 320 160" role="img" aria-label="'+h(title)+'" xmlns="http://www.w3.org/2000/svg"><g stroke="none">'+bg+'</g><g stroke="'+ink+'" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">'+body+bar+'</g></svg>'
    }
    const face=(x,y,color,z=1)=>at(x,y,z,path('M-23 25Q-20 1 0 1T23 25Z',color)+circle(0,-9,14,white)+line('M-5 -10h.4m9.5 0h.4M-4 -4q4 4 8 0',ink,2))
    const page=(color=white)=>rect(-28,-35,56,70,color,5)+line('M-17 -8H17M-17 3H13M-17 14H6')+rect(-17,-25,19,8,mint,3)
    const book=path('M-57 -27Q-25 -35 0 -19Q25 -35 57 -27V27Q27 20 0 35Q-27 20 -57 27Z',white)+line('M0 -19V35M-46 -14l31 5M-46 -3l31 5M-46 8l23 4M46 -14l-31 5M46 -3l-31 5M46 8l-23 4')
    const home=path('M-25 0L0 -21L25 0V22H-25Z',white)+path('M-31 2L0 -25L31 2L25 7L0 -14L-25 7Z',rose)+rect(-6,6,12,16,sun,1)
    const factory=path('M-33 22V-18H-20V-3L1 -15V-3L27 -17V22Z',sky)+rect(-23,6,10,9,white,1)+rect(-5,6,10,9,white,1)+rect(13,6,8,9,white,1)
    const bank=path('M-49 -14L0 -36L49 -14Z',sun)+circle(0,-22,5,white)+each(4,i=>rect(-37+i*21,-13,11,39,white,2))+rect(-46,26,92,9,mint,2)
    const coin=(x,y,z=1)=>at(x,y,z,circle(0,0,20,sun)+circle(0,0,15,'none')+label(0,1,'₽',25,20))
    const shield=path('M0 -32L29 -21Q29 20 0 34Q-29 20 -29 -21Z',mint)+line('M-13 -2l10 10l17 -20',ink,5,'tgTrace')
    const globe=circle(0,0,36,sky)+line('M-36 0H36M-30 -18H30M-30 18H30M0 -36C-24 -21 -24 21 0 36C24 21 24 -21 0 -36Z')
    const note=(x,y,width,txtValue,color=white)=>rect(x-width/2,y-13,width,26,color,8)+label(x,y,txtValue,width-8,15)
    const spark=(x,y)=>line('M'+(x-6)+' '+y+'h12m-6 -6v12',ink,2.7,'tgPop')
    const arrow=(x,y,w)=>line('M'+x+' '+y+'h'+w+'l-8 -7m8 7l-8 7')
    // Static reference only. Never draw a predicted shift, relative shortage,
    // equilibrium price, or a labelled solution point.
    if(is('equilibrium prices balance demand supply elasticity elastic surplus')||/равновеси|спрос и предложение/i.test(name)){
       const axes=line('M51 98V13l-5 7m5 -7l5 7M51 98H274l-8 -5m8 5l-8 5')+label(33,20,'P',22)+label(291,97,'Q',23)
       const grid=each(4,i=>line('M'+(90+i*48)+' 14v82','#aadace',1.3))+each(3,i=>line('M53 '+(34+i*21)+'h205','#aadace',1.3))
       const curves=line('M76 20L242 90',blue,4.8,'tgTrace')+line('M76 90L242 20',berry,4.8,'tgTrace')
       const flags=label(258,18,'S',20,19,berry)+label(258,84,'D',20,19,blue)
       const guide=ask?'':dotted('M51 55H159V98')+circle(159,55,6,sun,'tgPop')
       const eq=q.match(/объём спроса равен (\d+ − \d+P), объём предложения равен (\d+ \+ \d+P)/i)
       const qty=q.match(/величина спроса — (\d+ шт\.), предложения — (\d+ шт\.)/i)
       const pct=q.match(/цена выросла на ([\d,]+%), а величина спроса упала на ([\d,]+%)/i)
       const given=eq?'D  '+eq[1]+'     S  '+eq[2]:qty?'D  '+qty[1]+'     S  '+qty[2]:pct?'Цена  '+pct[1]+'    Спрос  '+pct[2]:'Схема рынка'
       return frame(grid+axes+curves+flags+guide,'Спрос и предложение',given)
    }
    if(is('poll weighted polls')){
       const pct=q.match(/одобрили (\d+)% старшеклассников и (\d+)% родителей/)
       const share=q.match(/Из (\d+) опрошенных (\d+)% выбрали/)
       if(pct){
          const bar=(y,tag,v,c)=>label(72,y,tag,111,13)+rect(135,y-10,125,20,white,5)+rect(135,y-10,1.25*Number(v),20,c,4,'tgPop')+label(284,y,v+'%',39,15)
          return frame(bar(35,'Старшеклассники',pct[1],sky)+bar(79,'Родители',pct[2],sun),'Опрос','Доли ответивших')
       }
       if(share){
          const gap=Number(share[2])+' '+(100-Number(share[2]))
          const ring='<circle cx="97" cy="56" r="32" fill="none" stroke="'+blue+'" stroke-width="14" pathLength="100" stroke-dasharray="'+gap+'" stroke-linecap="butt" transform="rotate(-90 97 56)"/>'
          return frame(circle(97,56,39,white)+ring+label(97,56,share[2]+'%',44,17)+note(220,35,102,share[1],sun)+label(220,68,'опрошенных',125,15),'Опрос','Поездка в музей')
       }
       return frame(rect(64,20,72,83,white,8)+rect(81,12,38,16,sun,6)+each(3,i=>rect(74,38+20*i,10,10,mint,3)+line('M93 '+(43+20*i)+'h30'))+line('M163 29H263M163 29l6 -6m-6 6l6 6M263 29l-6 -6m6 6l-6 6')+each(3,i=>face(176+37*i,70,[rose,sky,sun][i],.73)),'Данные опроса')
    }
    // Original order, equal card sizes, no derived variables or calculations.
    if(calc&&ask){
       const slots={
          left:['Зарплата','Подработка','Жильё','Продукты'],goal:['Покупка','Отложили','За месяц'],
          each:['А','Б','В'],rate:['Срок','Вклад','Ставка'],real:['Было','Стало'],
          revenue:['Блокноты','Цена','На блокнот','Аренда'],average:['Детали','Постоянные','Переменные'],
          output:['Время','Бригада','Выпуск'],unemployment:['Занятые','Безработные','Вне рабочей силы'],
          gdp:['Потребление','Инвестиции','Закупки','Экспорт','Импорт'],public:['Доходы','Расходы'],
          trade:['Страна А','Страна Б']
       }[k]
       const nums=q.match(/\d+(?:[,.]\d+)?(?:%| ₽| мес\.| тыс\.| шт\.)?/g)||[]
       const values=k==='each'?Array.from(q.matchAll(/(\d+ шт\.) за (\d+ ₽)/g),m=>m[1]+' · '+m[2]):
         k==='trade'&&nums.length===4?[nums[0]+' / '+nums[1],nums[2]+' / '+nums[3]]:k==='rate'?nums.slice(0,3):nums
       if(slots&&slots.length===values.length){
          const n=slots.length,step=Math.min(130,298/n)
          const cells=slots.map((tag,i)=>{
             const x=160+(i-(n-1)/2)*step,w=step-6
             return group(rect(x-w/2,21,w,73,white,8)+rect(x-w/2,21,w,31,[mint,sun,sky,rose,mint][i],7)+label(x,37,tag,w-9,14)+label(x,73,values[i],w-10,19),'tgPop tgD'+i%4)
          }).join('')
          return frame(cells,k==='trade'?'Лодки / телеги':k==='public'?'Млн рублей':k==='gdp'?'Млрд рублей':'Данные задачи')
       }
    }
    if(is('family types marriage spouses child age')){
       const tree=line('M123 25H197M160 25V57M79 57H241M79 57V79M160 57V79M241 57V79')
       return frame(tree+face(110,25,sky,.8)+face(210,25,rose,.8)+face(79,82,sun,.74)+face(160,82,mint,.74)+face(241,82,white,.74)+circle(160,25,6,sun),'Связи в семье')
    }
    if(k==='status'&&id!=='social-status'||is('socialization youth jobs')){
       const nodes=line('M160 60L80 34M160 60L241 33M160 60L249 86')
       const work=rect(-23,-13,46,30,sun,4)+line('M-9 -13V-20H9V-13M-23 0H23')+rect(-4,-4,8,8,white,1)
       return frame(nodes+at(66,34,.78,home)+at(249,32,.48,book)+at(254,85,.88,work)+circle(155,60,39,white)+face(155,60,violet,1.16),'Один человек в разных ситуациях')
    }
    if(is('strata mobility ineq status')){
       const ladder=each(3,i=>rect(52+i*72,85-i*26,72,16+26*i,[mint,sky,sun][i],4)+face(88+i*72,66-i*26,[white,rose,white][i],.56))
       return frame(ladder+dotted('M42 92V36H136'),'Социальная структура')
    }
    if(is('group small groups society spheres system institutes people friends nations')){
       const venn=each(2,i=>circle(125+i*70,56,46,i?'#ffe58f':'#a7dcff'))+path('M160 26.15A46 46 0 0 0 160 85.85A46 46 0 0 0 160 26.15Z',mint)
       return frame(venn+face(115,55,white,.72)+face(160,55,rose,.55)+face(205,55,white,.72),'Связи в обществе')
    }
    if(is('conflict conflict2 cooperation relations contacts etiquette')){
       const bubble=path('M-32 -14H32V10H-13L-24 20V10H-32Z',white)+each(3,i=>circle(i*12-12,-2,2,ink))
       return frame(face(76,75,sky,1.1)+face(244,75,rose,1.1)+at(115,30,1,bubble)+at(205,30,1,group(bubble,'','scale(-1 1)'))+rect(116,74,88,21,sun,8)+line('M128 95v8M192 95v8'),'Общение')
    }
    if(is('courts trial civilprocess aprocess cprocess cprinciples specialcourt lawhelp liability crime punish offence')){
       const beam=line('M160 19V90M116 26H204M116 26L96 60H136L116 26M204 26L184 60H224L204 26')
       return frame(beam+path('M96 60Q116 94 136 60ZM184 60Q204 94 224 60Z',sun)+rect(131,89,58,11,mint,4)+circle(160,25,8,rose)+face(60,75,sky,.93)+face(260,75,white,.93),'Правосудие')
    }
    if(is('right moralright structurelaw sources lawmaking brancheslaw lawdivision relationlaw behavior constitution citizen rights duties service civilright minors businesslaw protect labourlaw discipline teenwork taxlaw edulaw adminlaw naturelaw rules norms sanctions deviation')){
       return frame(at(124,55,1.19,page(),-8)+at(185,60,1.23,shield,8)+spark(238,29)+spark(66,73),'Нормы и права')
    }
    if(is('politics participation politcult party election electionrf regime')){
       const slip=at(169,33,.88,rect(-29,-27,58,58,white,4)+rect(-18,-15,14,14,mint,1)+line('M-15 -11l5 5l10 -13M7 -8h12M-17 11h32'),10)
       const urn=path('M91 66L105 45H213L227 66V101H91Z',sky)+path('M91 66H227V101H91Z',mint)
       return frame(urn+slip+line('M119 60h80')+star(160,84,1.19)+spark(250,42)+spark(73,22),'Участие граждан')
    }
    if(is('power legit political signs functions government territory civil federation responsibility president parliament cabinet management anticorruption ideology elite sovereignty safetyorg defense')){
       return frame(at(160,33,.69,bank)+line('M160 58V72M62 72H258M62 72V85M160 72V85M258 72V85')+each(3,i=>rect(32+98*i,82,60,20,[sun,rose,sky][i],6,'tgPop tgD'+i)),'Государство и общество')
    }
    if(is('religion religions faith views conscience')){
       const flame=path('M0 -35Q-21 -42 0 -65Q21 -42 0 -35Z',sun)+line('M0 -41v16')
       return frame(at(136,64,1.05,book)+at(225,86,1,rect(-14,-26,28,39,white,4)+flame)+spark(193,20)+spark(252,37),'Духовная жизнь')
    }
    if(is('science branches scientific research knowing methods logic knowledge truth cognition')){
       const flask=path('M-13 -36H13V-8L38 28Q42 37 31 37H-31Q-42 37 -38 28L-13 -8Z',white)+path('M-24 10Q-10 3 0 9T27 13L38 28Q42 37 31 37H-31Q-42 37 -38 28Z',mint)+rect(-17,-42,34,9,sky,3)+circle(-4,21,5,white,'tgBob')+circle(10,27,3,white)
       const lens=line('M12 12l30 30',ink,10)+circle(0,0,24,sky)+line('M-14 -2q2 -11 12 -13',white,5)
       return frame(at(106,58,1.08,flask)+at(202,49,1.07,lens)+spark(250,22),'Познание')
    }
    if(is('education study educrole library culture heritage forms policy civilization history')){
       const cap=path('M-41 0L0 -18L41 0L0 17Z',violet)+path('M-24 10V26Q0 38 24 26V10L0 17Z',sky)+line('M0 0H32V28')+circle(32,29,4,sun)
       return frame(at(126,63,1.06,book,-6)+at(215,32,1.02,cap,7)+spark(256,81),'Знания и культура')
    }
    if(is('world trade gdp international orders un ties global balanceouter migration')){
       return frame(at(160,54,1.16,globe)+line('M35 32H99l-9 -7m9 7l-9 7M285 77H221l9 -7m-9 7l9 7',ink,3,'tgTrace')+at(72,74,.77,factory)+at(251,34,.77,home),'Международные связи')
    }
    if(is('cycle growth inflation progress demography')){
       const curve=k==='cycle'?'M65 68Q88 3 124 51T189 51T249 48':'M65 78L105 62L141 71L199 30L248 24'
       return frame(line('M50 13V96H270l-7 -6m7 6l-7 6')+line(curve,blue,4,'tgTrace')+at(249,63,.55,lensIcon()),'Динамика · схема')
    }
    function lensIcon(){return line('M12 12l30 30',ink,10)+circle(0,0,24,white)+line('M-14 -2q2 -11 12 -13',blue,5)}
    if(is('safety digitalmoney insurance')){
       return frame(at(131,53,1,rect(-60,-33,120,66,sky,9)+rect(-60,-18,120,10,ink,1)+rect(-47,6,21,15,sun,4)+line('M-13 14H22'),-9)+at(209,63,1.12,shield)+spark(252,25),'Защита средств')
    }
    if(is('cash banks cb securities services taxes levels fiscal taxlaw publicmoney stateeco public rate')){
       return frame(at(115,56,1.15,bank)+arrow(179,53,31)+coin(243,53,1.26)+spark(222,20),'Финансы')
    }
    if(is('budget familyincome goal left real consumer each choice poor')){
       const wallet=rect(95,40,125,60,rose,11)+rect(176,56,47,24,sun,7)+circle(187,68,4,ink)
       return frame(coin(136,30,.96)+wallet+arrow(47,66,36)+arrow(238,66,36)+spark(239,23),'Личные финансы')
    }
    if(is('economy markets structures antitrust production specialty labour jobless employment factors financefirm costs firm startup formsfirm ownership institutions systems agents sustain failures revenue average output unemployment moralbiz marketing')){
       return frame(at(75,59,1.14,factory)+at(249,56,1.12,home)+arrow(127,36,68)+at(161,79,1,arrow(-34,0,68),180)+coin(161,59,.64),'Экономические связи')
    }
    if(is('nature person teen self need')){
       const lens=line('M15 12l25 25',ink,9)+circle(0,0,28,sky)+line('M-17 0q1 -15 16 -17',white,4)
       return frame(at(119,54,1.45,lens)+face(119,54,sun,1.04)+at(225,41,.66,home)+star(225,82,1.42,rose),'Человек и окружение')
    }
    if(is('activity purpose goals freedom values morals moralchoice')){
       const fork=line('M111 86Q132 86 151 56T203 26l-9 -8m9 8l-9 8M151 56Q164 86 203 86l-9 -8m9 8l-9 8')
       return frame(face(76,63,sky,1.33)+fork+star(236,28,1.8)+circle(236,85,16,rose),'Ситуация выбора')
    }
    if(is('support inclusion safesoc publicsafety')){
       const heart=path('M0 18C-8 9 -29 -4 -18 -16Q-10 -24 0 -13Q10 -24 18 -16C29 -4 8 9 0 18Z',rose)
       return frame(at(160,33,1.17,heart)+line('M96 59L160 91L224 59')+face(71,60,sky,1.05)+face(160,85,sun,.76)+face(249,60,mint,1.05),'Люди и общество')
    }
    if(is('arts museums theatre music artwork artfunctions cinema')){
       const canvas=rect(69,15,118,77,sun,6)+rect(77,23,102,61,white,2)+circle(151,40,10,rose)+path('M78 80L106 45L128 69L149 58L177 80V83H78Z',mint)
       const brush=rect(-6,-24,12,54,sky,5)+path('M-6 -23Q-15 -34 0 -49Q16 -33 6 -23Z',violet)+line('M-6 -16H6')
       return frame(canvas+at(219,63,1.13,brush,24)+spark(263,70),'Мир культуры')
    }
    if(is('digital media press')){
       const screen=rect(63,13,135,78,white,10)+rect(72,22,117,60,sky,5)+line('M129 91v10m-26 0h52')
       const news=rect(103,32,56,40,white,5)+rect(111,40,13,12,sun,2)+line('M131 41h18m-18 9h13m-33 11h38')
       return frame(screen+news+at(224,61,.96,page(),9)+spark(260,28),'Работа с информацией')
    }
    if(is('models change sustainable')){
       return frame(at(79,58,.84,home)+arrow(114,58,26)+at(181,57,1,factory)+at(245,32,.66,globe)+spark(110,21),'Человек и мир')
    }
    return ''
 }

// Chinese visual vocabulary. All drawings are local SVG primitives from art.js.
// Activities do not read the example, the prompt contents, hints or answers.
function chineseDiagram(t,visible=''){
 if(!t || t.subject!=='zh' || !String(t.id||'').startsWith('zh-'))return ''
 const live=!!visible, id=String(t.id||''),legacy=id.replace(/^zh-/,'')
 const parsed=id.match(/^zh-(?:k\d+|eg)-(lex|gr|domain|form|num|sy|practice|read)-(.+)$/)
 let family=parsed?.[1], key=parsed?.[2]||legacy
 const domains={
  '1-1':'chores','1-2':'bonds','2-1':'traits','3-1':'habits','3-2':'nutrition','4-1':'school','4-2':'exchange','4-3':'finals',
  '5-1':'jobs','5-2':'education','6-1':'lang','7-1':'ties','7-2':'volunteer','7-3':'creative','8-1':'olympic','8-2':'extreme',
  '9-1':'presentation','9-2':'penpal','11-1':'trip','11-2':'ecotravel','12-1':'space','12-2':'ecology','12-3':'village',
  '13-1':'press','13-2':'social','14-1':'technology','14-2':'security','15-1':'society','16-1':'geography','16-2':'capital',
  '16-3':'schoolmedia','16-4':'festivals','16-5':'history','17-1':'figures','17-2':'celeb'
 }
 if(family==='domain'&&domains[key]){key=domains[key];family='lex'}
 if(family==='form'&&Number(key)>0){
  key=('question shi indirect location personal exclaim and passive repeat ability advice quantity verb-count total from compare more aspect ongoing de again often result potential directions duration order ba choice negative retq speech reason condition unexpected later though aslong both focus imagined register reason2').split(' ')[Number(key)-1]
  if(key)family='gr'
 }
 if(!family){
   if(/^zh-k\d+-pinyin\d+$/.test(id)||key==='tones'){family='sy';key='tones'}
   else if(['numbers','calendar'].includes(key))family='num'
   else if(['questions','negation','direction','prep','measure','aspect','connectors','results','ege-order','ege-function'].includes(key))family='gr'
   else if(['ege-detail','ege-inference','ege-lexis'].includes(key))family='practice'
   else family='lex'
 }
 const [paper,accent]=palette.zh
 const orange='#f78a52',red='#ff695b',deep='#5f3fba',blue='#1773aa'
 const tr=(x,y,size,body,angle=0,cl='')=>group(body,cl,'translate('+x+' '+y+') rotate('+angle+') scale('+size+')')
 const ln=(d,col=ink,w=3,cl='')=>path(d,'none',cl,col,w)
 const poly=(d,fill)=>path(d,fill,'',ink,2.7)
 const round=(x,y,r,c)=>circle(x,y,r,c)
 const bar=(x,y,w,h,c,r=4)=>rect(x,y,w,h,c,r)
 const petal=(x,y,f)=>tr(x,y,.55,poly('M0 0Q-30 -4 -24 -24Q-3 -24 0 0Z',f))
 const oval=(x,y,a,b,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+f+'"/>'
 const grid=(ch='')=>bar(-30,-30,60,60,white,5)+ln('M-27 -27L27 27M-27 27L27 -27M-30 0H30M0 -30V30','#efb39d',1.6)+(ch?txt(0,1,ch,40,48):'')
 const lines=()=>ln('M-16 -9H13M-16 1H7M-16 11H10',deep,3)
 const globe=()=>round(0,0,26,sky)+oval(0,0,12,26,'none')+ln('M-25 0H25M-20 -15Q0 -8 20 -15M-20 15Q0 8 20 15')
 const heart=()=>poly('M0 24L-22 2C-40 -22 -10 -35 0 -15C11 -35 39 -22 22 2Z',rose)
 const speech=()=>poly('M-28 -12Q-28 -23 -17 -23H17Q28 -23 28 -12V5Q28 15 17 15H0L-13 27V15H-17Q-28 15 -28 5Z',white)+each(3,i=>round(-12+i*12,-4,2.5,deep))
 const person=(f)=>poly('M-22 25Q-22 4 0 4T22 25Z',f)+round(0,-10,16,white)+ln('M-7 -12h1M6 -12h1M-5 -5q5 5 10 0')
 const brush=()=>poly('M-6 -29H6V11L0 28L-6 11Z',sun)+ln('M-6 -19H6M-6 10H6M0 21V27')
 const book=()=>poly('M-31 -20Q-18 -27 0 -18Q18 -27 31 -20V21Q13 15 0 24Q-13 15 -31 21Z',white)+ln('M0 -18V24M-24 -10l16 3M-24 0l16 3M-24 10l16 3M8 -7l16 -3M8 3l16 -3M8 13l16 -3',deep,2.5)
 const leaf=()=>poly('M-19 20Q-37 -21 25 -26Q26 23 -19 20Z',mint)+ln('M-26 28L12 -12M-8 7V-8M-2 1H11')
 const dots=()=>each(3,i=>round(i*12-12,0,2.3,deep))
 const frame=(body,category)=>{
   // A compact cover line keeps the Chinese sample or the pinyin. Omit its translation.
   let label=category
   if(!live){
     const sample=String(t.art||'').split(/[　\n]/u)[0].trim().replace(/\s*(?:[·—→]|-)\s*(?=[^·—→]*[а-яё0-9]).*$/iu,'').trim()
     if(sample.length<=36 && !/[а-яё]/iu.test(sample) && /[\u3400-\u9fffāáǎàīíǐìūúǔùóǒōòüēéěè]/u.test(sample))label=sample
   }
   const bg=rect(0,0,320,160,paper,0)+group(circle(18,14,90,white)+circle(302,159,100,accent),'tgWater')+
            ln('M-4 93Q16 71 36 93T76 93T116 93T156 93T196 93T236 93T276 93T316 93T356 93','#fac89d',2)
   const caption=rect(13,112,294,37,white,11)+txt(160,130,label,20,272)
   return '<svg class="tgPic" viewBox="0 0 320 160" role="img" aria-label="'+h('Китайский язык · '+category+(label!==category?' · '+label:''))+'" xmlns="http://www.w3.org/2000/svg"><g stroke="none">'+bg+'</g><g stroke="'+ink+'" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round">'+body+caption+'</g></svg>'
 }
 // All icons share a local box of about 60 × 60, centred on the origin.
 const motif=n=>{
   switch(n){
   case 'face':return round(0,0,24,sun)+ln('M-10 -5h1M9 -5h1M-10 6q10 12 20 0',ink,4)
   case 'team':return tr(-13,4,.72,person(rose))+tr(13,4,.72,person(mint))+tr(0,-8,.78,person(sun))
   case 'love':return heart()
   case 'chat':return speech()
   case 'house':return bar(-21,-3,42,27,white)+poly('M-29 -2L0 -26L29 -2Z',red)+bar(-6,6,12,18,sun,2)+ln('M-13 8v6M13 8v6')
   case 'city':return bar(-24,-10,21,35,sky,2)+bar(-8,-26,24,51,white,2)+bar(10,3,16,22,sun,2)+each(4,i=>ln('M-1 '+(-16+i*10)+'h1m6 0h1',ink,3.5))+ln('M-17 0v1m0 8v1')
   case 'temple':return bar(-19,-5,38,29,red,2)+bar(-8,8,16,16,sun,3)+poly('M-29 -6Q-7 -9 0 -26Q7 -9 29 -6L23 1H-23Z',orange)+ln('M0 -27v-4M-25 25H25M-14 4V20M14 4V20')
   case 'tree':return bar(-5,6,10,21,orange,2)+poly('M0 -28L-20 -5H-12L-27 12H27L12 -5H20Z',mint)
   case 'sun':return round(0,0,15,sun)+each(8,i=>tr(0,0,1,ln('M0 -22V-29',orange,4),i*45))
   case 'cloud':return round(8,-12,16,sun)+poly('M-17 16C-34 16 -33 -5 -17 -5Q-8 -28 10 -7C30 -12 35 15 16 16Z',white)+ln('M-12 22l-3 5M1 22l-3 5M14 22l-3 5',blue,3.3)
   case 'mount':return round(15,-15,11,sun)+poly('M-29 21L-4 -23L21 21Z',sky)+poly('M-15 -4L-4 -23L7 -4L-3 -8Z',white)+poly('M-3 21L14 -6L30 21Z',mint)
   case 'globe':return globe()
   case 'leaf':return leaf()
   case 'path':return poly('M-29 -18L-12 -24L11 -18L29 -24V17L12 24L-11 18L-29 24Z',white)+ln('M-11 -24V18M11 -18V24','#baa7ed',2)+ln('M-20 12L-6 -4L8 7L20 -9',deep,3,'tgTrace')+round(-20,12,4,mint)+round(20,-9,4,rose)
   case 'train':return bar(-23,-25,46,44,orange,11)+bar(-17,-18,34,17,white,4)+round(-12,9,4,sun)+round(12,9,4,sun)+ln('M-12 19L-22 29M12 19L22 29M-17 25H17')
   case 'bag':return bar(-11,-26,22,12,white)+bar(-26,-16,52,39,sun,8)+ln('M-15 -15V22M15 -15V22M-17 26h4M13 26h4')+tr(0,4,.72,star(0,0,1,rose))
   case 'cup':return poly('M-24 -8H14V12Q14 25 -5 25Q-24 25 -24 12Z',white)+ln('M14 -4Q36 -5 24 10Q20 15 14 14M-14 -14q-7 -5 0 -12M3 -14q-7 -5 0 -12')
   case 'meal':return poly('M-27 -1H27Q23 21 0 21Q-23 21 -27 -1Z',white)+bar(-11,20,22,5,red,1)+ln('M3 -2L18 -28M14 -2L28 -24M-11 -8q-9 -6 -1 -13M-25 6H25')
   case 'fruit':return poly('M0 -15C-29 -32 -35 13 -9 24L0 21L9 24C35 13 29 -32 0 -15Z',red)+petal(0,-14,mint)+ln('M0 -15l6 -13M-14 -7l-3 6',ink,2.6)
   case 'basket':return poly('M-27 -5H27L20 23H-20Z',sun)+ln('M-18 -5Q0 -41 18 -5M-12 3L-10 15M0 3V15M12 3L10 15')
   case 'ball':return round(0,0,25,orange)+ln('M-25 0H25M0 -25V25M-17 -17Q-2 0 -17 17M17 -17Q2 0 17 17')
   case 'medal':return poly('M-21 -26H-7L5 1L-5 6Z',sky)+poly('M7 -26H22L5 6L-6 1Z',rose)+round(0,10,17,sun)+star(0,9,.92,white)
   case 'coat':return poly('M-10 -23Q0 -9 10 -23L28 -10L20 3L14 -1V24H-14V-1L-20 3L-28 -10Z',sky)+star(0,5,.83,sun)
   case 'health':return bar(-24,-24,48,48,white,13)+poly('M-6 -16H6V-6H16V6H6V16H-6V6H-16V-6H-6Z',red)
   case 'music':return ln('M-11 14V-14L20 -23V6M-11 -6L20 -15',ink,4)+oval(-18,16,9,7,rose)+oval(13,9,9,7,mint)
   case 'mic':return bar(-13,-28,26,37,orange,13)+ln('M-21 -2Q-21 16 0 16T21 -2M0 16V26M-12 26H12M-10 -13h7M10 -13h-7M-10 -4h7M10 -4h-7')
   case 'image':return bar(-28,-21,56,42,white)+round(12,-8,6,sun)+poly('M-22 14L-7 -6L5 8L11 2L21 14Z',mint)
   case 'film':return bar(-26,-12,52,37,deep,4)+tr(-2,-16,1,bar(-26,-7,52,12,white,3)+ln('M-17 4l7 -10M-2 4l7 -10M13 4l7 -10'),-11)+poly('M-5 -3L10 6L-5 16Z',white)
   case 'book':return book()
   case 'pen':return tr(0,0,1,brush(),30)
   case 'paper':return bar(-22,-26,44,53,white,5)+lines()+ln('M-15 -18h16',red,4)
   case 'mail':return bar(-28,-19,56,38,sun)+poly('M-27 -16L0 5L27 -16Q27 -19 24 -19H-24Q-27 -19 -27 -16Z',white)+ln('M-26 16L-9 0M26 16L9 0')
   case 'screen':return bar(-28,-23,56,38,white)+bar(-21,-16,42,23,sky,3)+ln('M0 15V24M-13 25H13')+ln('M-12 -9h13M-12 -1h22',ink,2)
   case 'phone':return bar(-16,-28,32,56,white)+bar(-11,-21,22,33,mint,3)+ln('M-2 20h4')
   case 'lock':return ln('M-13 -6V-13C-13 -32 13 -32 13 -13V-6',ink,5)+bar(-22,-6,44,32,sun,7)+round(0,7,4,white)+ln('M0 9V16')
   case 'paws':return poly('M-20 17Q-22 9 -7 -4Q0 -9 7 -4Q22 9 20 17Q17 24 0 20Q-17 24 -20 17Z',orange)+[[-21,-8],[-8,-19],[8,-19],[21,-8]].map(([x,y])=>oval(x,y,5,7,orange)).join('')
   case 'money':return round(-8,2,19,sun)+round(9,-5,19,sun)+bar(3,-11,12,12,white,1)
   case 'time':return round(0,0,25,white)+each(4,i=>tr(0,0,1,ln('M0 -20V-17',deep,3.2),i*90))+ln('M0 -12V0L10 7',ink,3.5)+round(0,0,3.7,rose)
   case 'date':return bar(-25,-20,50,44,white,5)+bar(-25,-20,50,12,red,4)+ln('M-13 -26V-16M13 -26V-16')+each(6,i=>bar(-16+i%3*13,-2+Math.floor(i/3)*12,6,6,i===4?sun:mint,1))
   case 'lamp':return oval(0,-1,23,22,red)+oval(0,-1,11,22,orange)+bar(-12,-26,24,7,sun,2)+bar(-12,17,24,6,sun,2)+ln('M0 24v6M-6 23v5M6 23v5')
   case 'search':return round(-6,-6,18,sky)+ln('M7 8L23 24',ink,8)+ln('M-15 -8q1 -6 8 -8',white,4)
   case 'space':return round(0,0,20,violet)+tr(0,0,1,oval(0,0,32,8,'none'),-26)+tr(19,-23,.6,star(0,0))
   case 'lab':return poly('M-10 -24H10L7 -20V-9L24 20Q25 25 18 25H-18Q-25 25 -24 20L-7 -9V-20Z',white)+poly('M-13 5H13L22 21H-22Z',mint)+round(1,12,3,white)
   case 'scales':return ln('M0 -24V24M-12 25H12M-22 -17H22M-19 -17L-29 4H-9ZM19 -17L9 4H29Z')+round(0,-17,4,sun)+poly('M-29 4Q-19 22 -9 4Z',mint)+poly('M9 4Q19 22 29 4Z',rose)
   case 'gift':return bar(-21,-6,42,31,rose)+bar(-25,-13,50,11,sun)+ln('M0 -13V24M0 -13C-25 -16 -14 -38 0 -13C25 -16 14 -38 0 -13')
   // Reading scenes, grade 4. The numbers and sample diagrams here are
   // decorative and are used only on topic covers.
   case 'cake':return bar(-24,-5,48,26,rose,6)+bar(-3,-21,6,16,mint,2)+poly('M0 -31Q-10 -17 0 -17Q9 -17 0 -31Z',sun)+poly('M-24 -4Q-24 -8 -19 -8H19Q24 -8 24 -4V5Q16 12 10 5Q3 14 -5 5Q-12 12 -17 5Q-20 9 -24 5Z',white)+ln('M-29 23H29')
   case 'kite':return ln('M0 17Q18 18 21 10T28 9',deep,2.5,'tgTrace')+poly('M-22 -7L0 -27L22 -7L0 19Z',sun)+poly('M-22 -7H0V19Z',rose)+poly('M0 -27V-7H22Z',sky)+ln('M0 19v7m-6 -4l12 6m-12 0l12 -6',ink,2)
   case 'cat':return poly('M-23 -3L-25 -26L-9 -15Q0 -18 9 -15L25 -26L23 -3Q34 23 0 24Q-34 23 -23 -3Z',orange)+ln('M-11 -2V1M11 -2V1M-17 8l-12 -2m12 8l-10 2M17 8l12 -2M17 14l10 2')+poly('M-4 6H4L0 10Z',rose)+ln('M-7 14Q-2 16 0 11Q3 16 7 14',ink,2)
   case 'tent':return poly('M-30 22L-5 -24H10L30 22Z',orange)+poly('M-30 22L-5 -24L17 22Z',sun)+poly('M-16 22L-5 -3L6 22Z',white)+ln('M-5 -24L-10 -30M-5 -24L0 -30')
   case 'desk':return bar(-26,-3,52,10,sun,3)+bar(6,7,17,18,sky,2)+ln('M-22 7V25M6 16H23M12 11h5M12 21h5M-12 -4V-17L-4 -23')+poly('M-4 -19L3 -27L13 -14H-3Z',rose)+ln('M-18 -5h12')
   case 'shoe':return poly('M-24 -18H-7Q-3 -6 18 -3Q27 -1 27 12H-26Z',sky)+bar(-27,10,55,9,white,4)+ln('M-5 -13l-6 7M2 -8l-5 6M9 -5l-4 5M-23 -10h5')
   case 'flake':return each(6,i=>tr(0,0,1,ln('M0 -2V-28M-8 -22L0 -15L8 -22',blue,3.7),60*i))+round(0,0,6,white)
   case 'letter':return bar(-21,-26,42,51,white,5)+ln('M-14 4H12M-14 12H6',deep,2.7)+tr(0,-11,.34,heart())
   case 'penbox':return tr(-8,-3,.84,brush(),-12)+tr(10,-4,.84,brush(),17)+poly('M-20 0H20L15 25H-15Z',mint)+star(0,12,.79,sun)
   case 'survey':return bar(-23,-24,46,52,white,6)+bar(-10,-28,20,8,sun,3)+each(3,i=>tr(-16,-13+i*13,1,round(3,4,3,[rose,mint,sky][i])+ln('M13 4H32',deep,2.4)))
   case 'pin':return poly('M0 27Q-22 2 -22 -7A22 22 0 1 1 22 -7Q22 2 0 27Z',rose)+round(0,-8,9,white)
   case 'paint':return poly('M16 21Q-15 34 -26 9C-35 -14 -7 -31 12 -24Q37 -15 23 2Q16 8 10 6Q-1 8 16 21Z',white)+[[-16,6,orange],[-14,-9,rose],[-1,-16,sky],[14,-10,mint]].map(([x,y,c])=>round(x,y,4.7,c)).join('')
   case 'colors':return round(-12,8,14,rose)+round(12,8,14,sky)+round(0,-11,14,sun)
   case 'shapes':return bar(-25,-18,27,27,sky,4)+round(10,9,14,sun)+poly('M10 -26L25 -1H-5Z',rose)
   case 'count':return bar(-28,-24,56,48,white,6)+each(3,i=>ln('M-28 '+(i*13-13)+'h56',deep,2)+each(3,j=>round([-21,-9,5][i]+j*8,i*13-13,4.2,[sun,rose,mint][i])))
   case 'ear':return poly('M-20 0C-30 -34 22 -37 21 -9Q21 0 11 8Q7 12 4 20C-3 35 -23 23 -15 11',white)+ln('M-10 -6Q-8 -22 7 -15Q18 -6 5 1Q-3 6 -3 12')
   case 'ask':return round(0,0,25,white)+ln('M-10 -8Q-9 -19 2 -16C18 -11 4 0 0 2V5',deep,5)+round(0,14,2,deep)
   case 'balance':return bar(-24,-16,12,38,sky,4)+bar(-6,-25,12,47,rose,4)+bar(12,-6,12,28,mint,4)+ln('M-28 23H28')
   case 'order':return each(3,i=>bar(-27,-23+i*17,12,12,[sky,sun,mint][i],3)+ln('M-6 '+(-17+i*17)+'H24'))
   case 'link':return tr(0,0,1,bar(-30,-11,36,22,mint,11)+bar(-6,-11,36,22,white,11)+ln('M-13 0H13',deep,4),-30)
   case 'repeat':return ln('M-23 -4A23 23 0 0 1 19 -12L24 -5M24 -17V-5H12M23 4A23 23 0 0 1 -19 12L-24 5M-24 17V5H-12',deep,4,'tgTrace')+round(0,0,6,sun)
   default:return ''
   }
 }
 // Use both concrete pictures on covers, a field of study on the exercise itself.
 // The field is constant across topics in a vocabulary set, regardless of the word asked.
 const duo=(pair,caption)=>{
   if(!pair)return ''
   const [a,b]=pair.split(' ').map(motif)
   if(!a||!b)return ''
   const card=(x,g,r,c)=>tr(x,55,1,bar(-42,-36,84,77,'#eeb789',13)+bar(-42,-39,84,76,white,13)+tr(0,-1,1.04,g),r,c)
   return frame(card(92,a,-4,'tgPop')+tr(160,54,1,dots())+card(228,b,4,'tgPop tgD1')+star(34,30,.86)+star(285,81,.8,mint),caption)
 }
 const matches=list=>list.split(' ').includes(key)
 if(family==='read'&&id.startsWith('zh-k4-read-')){
   // Pairs identify the topic. During a question use generic learning tools
   // instead of a picture of an object, action, time or survey outcome.
   const scenes={
    kinship:'team image',manners:'chat face',birthday:'cake gift',toys:'kite ball',palette:'paint pen',
    pets:'cat love',weekend:'tree sun',holiday:'tent mount',furniture:'desk house',village:'tree city',
    travel:'train bag',animals:'paws mount',seasons:'leaf flake',purchases:'basket shoe',uniform:'coat penbox',
    russia:'flake tree',china:'lamp temple',atlas:'globe pin',message:'letter mail',folk:'ask book',
    heroes:'book temple',survey:'survey balance',friend:'face survey',day:'time sun',compare:'mail globe'
   }
   if(!Object.prototype.hasOwnProperty.call(scenes,key))return ''
   const [tools,caption]=matches('folk heroes')?['book search','Читаем подсказки']:
      matches('survey day')?['survey pen','Работа с данными']:
      matches('compare message friend')?['letter penbox','Читаем сообщения']:
      matches('manners kinship birthday toys pets uniform')?['chat book','Общение']:
      matches('atlas china russia village travel')?['book globe','Мир вокруг нас']:
      ['book penbox','Слова в контексте']
   return duo(live?tools:scenes[key],caption)
 }
 if(family==='lex'){
   const pairs={
    family:'house team',move:'ball path',face:'face health',fruit:'fruit basket',shape:'shapes colors',sky:'sun cloud',
    house:'house tree',birthday:'gift lamp',toys:'ball shapes',beach:'bag sun',breakfast:'cup fruit',people:'team chat',
    class:'book chat',circus:'ball music',land:'globe city',winter:'tree gift',relatives:'team tree',school:'book pen',
    favourites:'house music',outside:'tree ball',farm:'house paws',things:'house lamp',day:'time sun',seasons:'leaf cloud',
    months:'date leaf',trip:'bag train',story:'book image',looks:'image face',traits:'face love',jobs:'team city',
    chores:'house order',menu:'meal paper',sports:'ball medal',lessons:'date book',shop:'coat basket',zoo:'paws tree',
    memory:'date pen',tale:'book lamp',landmarks:'temple image',intro:'face paper',polite:'chat love',penpal:'mail globe',
    subjects:'coat book',rooms:'city house',ties:'team image',habitat:'mount paws',meal:'time meal',special:'gift mail',
    reading:'book pen',modern:'city film',transport:'train path',vacation:'sun mount',schedule:'time book',village:'house city',
    road:'path city',events:'lamp gift',eating:'meal cup',fashion:'coat colors',forecast:'cloud coat',doctor:'health chat',
    fitness:'ball coat',past:'date city',theatre:'lamp music',figures:'book lab',rules:'city order',holiday:'bag house',
    groceries:'basket fruit',life:'time team',profiles:'face medal',press:'paper globe',future:'city space',fun:'sun face',
    screen:'screen film',music:'music mic',shopping:'basket repeat',museum:'temple search',library:'book search',housework:'house screen',
    celeb:'face medal',schoolmedia:'book phone',social:'face chat',nutrition:'fruit meal',money:'money balance',science:'lab search',
    style:'coat image',disaster:'cloud mount',species:'leaf paws',exchange:'book globe',education:'paper book',sound:'mic ear',
    mobility:'train time',leisure:'ball music',care:'health house',geography:'globe mount',conserve:'leaf city',festivals:'lamp globe',
    housing:'house bag',mystery:'search ask',gadgets:'phone screen',creative:'image colors',books:'book chat',volunteer:'love city',
    safety:'bag lock',conflict:'team ask',career:'path medal',games:'screen chat',competition:'medal mount',youth:'team music',
    habits:'health love',socnet:'phone chat',bonds:'team love',spending:'basket money',choice:'path book',work:'paper city',
    threats:'globe cloud',capital:'temple city',cuisine:'meal book',balance:'health book',film:'film pen',technology:'screen lab',
    rights:'scales book',lang:'globe chat',region:'path mount',media:'paper search',virtual:'screen globe',presentation:'mic paper',
    relations:'team link',challenges:'mount love',citizen:'team scales',extreme:'mount ball',olympic:'medal globe',identity:'team globe',
    communication:'mail chat',security:'phone lock',finals:'pen paper',path:'book path',ecotravel:'bag leaf',space:'space search',
    progress:'lab globe',heritage:'globe temple',government:'scales city',society:'globe ask',history:'temple book',
    hello:'face chat',pets:'paws love',animals:'paws leaf',colors:'colors pen',food:'cup meal',clothes:'coat sun',home:'house love',
    weather:'cloud sun',town:'city train',hobbies:'music ball',ecology:'globe leaf',health:'health fruit',web:'screen link',
    debate:'chat scales',research:'search lab'
   }
   if(!Object.prototype.hasOwnProperty.call(pairs,key))return ''
   if(!live)return duo(pairs[key],'Слова и выражения')
   const theme=[
    ['family people relatives intro polite ties social conflict bonds relations identity hello traits face looks profiles','chat team','Люди и общение'],
    ['fruit breakfast menu meal eating groceries nutrition cuisine food','book basket','Еда и напитки'],
    ['pets animals zoo farm habitat species ecology threats conserve seasons sky weather forecast disaster','book leaf','Мир природы'],
    ['school subjects lessons class penpal reading story tale library books education exchange choice lang finals memory rules','book chat','Учёба и чтение'],
    ['sports fitness leisure doctor habits care health balance competition olympic extreme move','book medal','Спорт и здоровье'],
    ['beach land trip landmarks transport vacation village road holiday town mobility geography capital region virtual ecotravel','book globe','Города и путешествия'],
    ['shop shopping money spending fashion clothes style','book shapes','Вещи и покупки'],
    ['music film theatre modern museum heritage festivals events winter circus birthday special celeb creative','book lamp','Культура и досуг'],
    ['virtual technology gadgets press schoolmedia screen media socnet web sound games security','book link','Технологии и медиа'],
    ['science progress research space figures future','book search','Наука и открытия'],
    ['house things home rooms housework chores housing time life months schedule day','book house','Повседневная жизнь'],
    ['government citizen rights work jobs path career society debate volunteer history communication youth','book team','Общество и общение']
   ].find(([keys])=>matches(keys))
   return theme?duo(theme[1],theme[2]):duo('book chat','Слова и выражения')
 }
 if(family==='practice'){
   const pairs={gist:'chat search',detail:'paper search',interview:'mic chat',header:'paper order',gap:'paper link',
     truth:'paper scales',mail:'mail pen',letter:'mail ask',discussion:'chat scales',problem:'paper ask',question:'chat ask',
     compare:'image image',picture:'image chat','ege-detail':'book search','ege-inference':'book scales','ege-lexis':'book link'}
   return Object.prototype.hasOwnProperty.call(pairs,key)?duo(pairs[key],'Практика по тексту'):''
 }
 if(family==='num'){
   if(matches('calendar time'))return duo(live?'date pen':'date time','Календарь и время')
   if(matches('twenty hundred ordinal thousands wan numbers ranks'))return duo(matches('ranks ordinal')?'count order':'count pen','Числа и счёт')
 }
 if(family==='sy'){
   if(matches('idiom figurative idioms chunks'))return duo(matches('idiom idioms')?'book chat':'book link','Выражения и смысл')
   if(matches('initial final aspiration marks neutral combined tone3 sandhi polyphones homophones tones')){
     const wave=[6,12,19,9,23,15,7,13,18,6,11]
     return frame(tr(60,56,1.2,motif('mic'),-9,'tgPop')+bar(98,24,124,64,white,18)+
       wave.map((r,i)=>ln('M'+(110+10*i)+' '+(56-r)+'v'+(2*r),[orange,deep,blue][i%3],5,'tgTrace')).join('')+
       tr(260,56,1.2,motif('ear'),8,'tgPop tgD1'),'Пиньинь и звучание')
   }
   if(matches('basic strokes groups sides radicals food-keys easy split components sign')){
     const glyphs=live?[]:String(t.art||'').match(/[\u3400-\u9fff]/gu)||[]
     const tiles=each(2,i=>tr(87+i*81,55,1.16,grid(glyphs[i]),0,'tgPop tgD'+i))
     return frame(tiles+tr(250,55,1.33,brush(),28,'tgPop tgD2')+star(29,39)+star(280,86,.78,mint),'Иероглифы и черты')
   }
 }
 if(family==='gr'){
   // Several school years reuse a code for different constructions.
   key=({'zh-k8-gr-repeat':'verb-count','zh-k11-gr-process':'register','zh-k10-gr-contrast':'focus','zh-k5-gr-more':'again','zh-k5-gr-family':'quantity','zh-k4-gr-ba':'advice'})[id]||key
   const forms=[
     ['question questions alt ma ne why retq exclaim imperative advice call greeting speech comments qing ask choice part rang','chat','Реплики и вопросы'],
     ['from location zai local direction directions direction-place distance live bring complement dynamic there','path','Место и направление'],
     ['ability hui want potential obligation must perhaps imagined plan manage','ask','Значение действия'],
     ['aspect time clock duration early recent soon often experience already ongoing process le later after length again short and coexist class','date','Время и ход действия'],
     ['compare comparison compare-degree equal more quality almost growth amount little hen','scales','Признак и степень'],
     ['ge two money ord quantity portions total objects measure verb-count estimate some score','count','Количество и счёт'],
     ['repeat conversion separable','repeat','Строение слова'],
     ['personal you men de whose name this kin family address love food weather interest feeling','team','Слова в предложении'],
     ['reason reason2 condition if conditional he ye nor with paired contrast though purpose unless both clause parallel ifnot dual concede even aslong connectors universal parts counter register preploc prep discipline instead','link','Связи в предложении'],
     ['result results explain conclusion inductive turn unexpected benefit','search','Смысл высказывания'],
     ['neg negative negation no except only dou focus caps inevitable finals extra style','pen','Грамматика в контексте']
   ].find(([keys])=>matches(keys))
   const [,symbol,category]=forms||['','order','Строение фразы']
   const words=()=>{
     if(symbol==='scales')return tr(153,53,.91,bar(-25,-14,50,28,sky,8)+dots())+tr(237,53,.91,bar(-25,-14,50,28,mint,8)+dots())+ln('M132 77h126M195 34v38',deep,2.5)
     if(symbol==='path')return tr(194,54,.92,ln('M-62 13Q-48 -23 -22 0T21 -5T63 -13',deep,3,'tgTrace')+round(-62,13,7,rose)+round(63,-13,7,mint))
     if(symbol==='chat')return tr(161,53,.88,speech(),-5,'tgPop')+tr(232,57,.85,speech(),4,'tgPop tgD1')
     if(symbol==='link')return tr(146,55,.83,bar(-25,-18,50,36,sky,8)+dots())+tr(195,55,.72,motif('link'))+tr(244,55,.83,bar(-25,-18,50,36,sun,8)+dots())
     if(symbol==='date')return ln('M129 56H259',deep,3,'tgTrace')+each(3,i=>round(146+49*i,56,9,[sun,mint,sky][i]))
     return each(3,i=>tr(146+i*49,55,1,bar(-21,-19,42,38,[mint,sun,sky][i],8)+ln('M-11 -5H11M-11 5H5',ink,2.5),0,'tgPop tgD'+i))
   }
   return frame(star(23,25,.85)+tr(68,55,1.14,motif(symbol),-6,'tgPop')+bar(109,19,173,73,white,15)+words()+star(295,86,.72,rose),category)
 }
 return ''
}

// Small didactic drawings. An exercise drawing is derived from the visible prompt
// only and deliberately avoids the suggested answer or the explanation.
 function diagram(topic,visible=''){
    const precise=stemDiagram(topic,visible)||historyDiagram(topic,visible)||socialDiagram(topic,visible)||chineseDiagram(topic,visible)
    if(precise)return precise
    const sub=topic.subject
    const [paper,accent]=palette[sub],name=norm(topic.title),s=norm(topic.title+' '+topic.section)
    const test=re=>re.test(s)
    const ask=!!visible
    const ex=topic.art||topic.title
    const lines=visible.split('\n'),quotes=[...visible.matchAll(/«([^»\r\n]{1,24})»/gu)].map(x=>x[1])
    const nums=[...visible.matchAll(/(?<![\p{L}\d])(?:[−-]?\d+(?:[.,]\d+)?)(?:[%°])?(?![\p{L}\d])/gu)].map(x=>x[0])
    const frame=(body,label='')=>{
       const raw=rect(0,0,320,160,paper,0)+group(circle(10,16,80,white)+circle(295,162,92,accent),'tgWater')
       return `<svg class="tgPic" viewBox="0 0 320 160" role="img" aria-label="${h((ask?'К заданию · ':'')+topic.title+(label?' · '+label:''))}" xmlns="http://www.w3.org/2000/svg"><g stroke="none">${raw}</g><g stroke="${ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}${label?rect(13,112,294,37,white,10)+txt(160,130,label,20,272):''}</g></svg>`
    }
    const S=(x,y,z,body,deg=0)=>group(body,'','translate('+x+' '+y+') rotate('+deg+') scale('+z+')')
    const card=(x,y,w,label,c=white,r=0)=>S(x,y,1,rect(-w/2,-20,w,40,c,9)+txt(0,1,label,20,w-12),r)
    const book=path('M-73 -31Q-39 -44 0 -24Q37 -44 73 -31V33Q37 23 0 38Q-37 23 -73 33Z',white)+path('M0 -24V38M-60 -17l44 5m-44 9l44 5m-44 9l44 5M16 -12l44 -5M16 2l44 -5M16 16l44 -5')
    const people=each(3,i=>S(-54+54*i,i===1?-14:6,.85,path('M-26 34Q-23 3 0 3T26 34Z',[mint,rose,sun][i])+circle(0,-9,17,white)+path('M-7 -10h1m12 0h1M-5 -3q5 5 10 0')))
    const signs=path('M62 96V22H258M122 96H268')+each(4,i=>rect(74+52*i,78-i*15,28,18+i*15,[sun,mint,rose,sky][i],3,'tgPop tgD'+i))
    const pen=path('M-7 -31H7V19L0 34L-7 19Z',sun)+path('M-7 16H7M-7 -20H7M0 25V32')
    const banner=path('M-40 35V-43L43 -15L-40 9Z',rose)
    const caption=ask?topic.title.length<36?topic.title:topic.section.split(' · ').at(-1):ex
    if(sub==='math'){
       if(ask&&test(/прогресси/)){
          const geo=test(/геометрическ/),tag=geo?'b':'a'
          const last=visible.match(/член №\s*(\d+) равен ([−\d]+)/ig)
          const values=last?.map(x=>x.match(/\d+/g))
          const diff=visible.match(/(?:разность равна |d\s*=\s*|знаменатель )([−-]?\d+)/i)?.[1]
          const base=visible.match(/(?:первый член прогрессии равен |[ab]₁\s*=\s*|первый член )([−-]?\d+)/i)?.[1]
          const slots=values?[values[0][1],'…','…',values.at(-1)[1]]:[base||tag+'₁',tag+'₂','…',tag+'ₙ']
          const step=geo?'× '+(diff||'q'):'+ '+(diff||'d')
          return frame(each(4,i=>card(46+76*i,78,61,slots[i],[white,sun,mint,white][i])+(i<3?path('M'+(47+i*76)+' 53q37 -35 70 0l-1 -12m1 12h-12')+txt(80+76*i,23,step,20,63):'')),values?'a₁    →    a'+values.at(-1)[0]:geo?'bₙ₊₁ = bₙ · q':'aₙ₊₁ = aₙ + d')
       }
       if(/гистограмм|диаграмм|статистик|среднее|частот/.test(name)||/медиан/.test(name)&&/статисти/.test(s)){
          const num=nums.map(Number).filter(v=>Number.isFinite(v)&&v>0).slice(0,5)
          if(!ask||num.length<2)return frame(signs,caption)
          const max=Math.max(...num)
          return frame(path('M24 98H296')+each(num.length,i=>{
             const x=36+249/num.length*(i+.5),v=Math.max(3,64*num[i]/max)
             return rect(x-15,98-v,30,v,[sky,sun,rose,mint,violet][i],4,'tgPop tgD'+i%3)+txt(x,84-v,num[i],17,44)
          }),'Числа из условия')
       }
       if(/ось|координатн.*прям|модуль числа|отрицательные|сравнение чисел|положительные/.test(name)){
          return frame(path('M26 61H298l-10 -9m10 9l-10 9')+each(7,i=>path('M'+(46+38*i)+' 52v18')+txt(46+38*i,87,i-3,17))+circle(84,61,7,rose,'tgPop')+circle(236,61,7,mint,'tgPop'),caption)
       }
       if(/симметр|поворот|перенос на плоскости/.test(name)){
          return frame(path('M160 12V102M141 29L78 74L141 94Z',sun)+path('M179 29L242 74L179 94Z',accent)+path('M84 40q76 -50 152 0l-10 -16m10 16h-16','none','tgTrace'),caption)
       }
       if(/час(?:ы|ов|а|у|ам|[., ]|$)|времен|сутки|минут/.test(name)){
          const time=visible.match(/\b(\d{1,2}):([0-5]\d)\b/)
          const hval=+(time?.[1]||10),min=+(time?.[2]||10)
          return frame(circle(126,58,45,white)+each(12,i=>S(126,58,1,path('M0 -40v4'),i*30))+S(126,58,1,path('M0 0V-21','none','',ink,5),hval*30+min*.5)+S(126,58,1,path('M0 0V-32','none','',rose,4),min*6)+circle(126,58,4,ink)+txt(226,57,hval+':'+String(min).padStart(2,'0'),25,86),caption)
       }
       if(/дроб|процент|дол[ияе]/.test(name)&&ask){
          const f=visible.match(/(?:^|[ (])(\d+)\/(\d+)(?=[)\s.,;?!]|$)/)
          if(f&&+f[2]&&+f[2]<=16&&+f[1]<=+f[2]){
             const n=+f[2],w=262/n
             return frame(each(n,i=>rect(29+w*i,32,w-3,48,i<+f[1]?sun:white,4,'tgPop tgD'+i%3)),f[1]+' / '+f[2])
          }
       }
       if(/уравнени|равенств|неизвестн/.test(name)&&!test(/график|неравенств/)){
          return frame(path('M68 54H252M160 55L126 99H194Z',sun)+card(111,32,70,'x + a',accent)+card(209,32,66,'b',mint)+txt(161,32,'=',23),caption)
       }
       if(/покуп|деньги|цен[ыау]|рубл|стоимост/.test(name))return frame(each(3,i=>circle(102+58*i,57,29,[sun,white,mint][i],'tgPop tgD'+i)+txt(102+58*i,57,'₽',28)),caption)
    }
    if(sub==='physics'){
       if(/ньютон|сил[аы] и ускорение/.test(name)){
          const mass=visible.match(/(\d+(?:[.,]\d+)?)\s*кг/)?.[1],force=visible.match(/(\d+(?:[.,]\d+)?)\s*Н/)?.[1]
          const a=visible.match(/(\d+(?:[.,]\d+)?)\s*м\/с²/)?.[1]
          return frame(path('M35 87H285')+rect(53,33,111,52,sun,7)+txt(108,58,mass?mass+' кг':'m',21,98)+path('M164 61H280l-11 -10m11 10l-11 10','none','tgTrace',ink,5)+txt(220,39,force?force+' Н':'F',20,100),a?'a = '+a+' м/с²':'F = ma')
       }
       if(/пружин|упругост|гука|динамометр/.test(name)){
          return frame(path('M40 22V96M40 60h20l9 -24l14 48l14 -48l14 48l14 -48l14 48l14 -48l14 48l9 -24h21')+rect(197,38,47,47,sun)+path('M245 61h43l-9 -8m9 8l-9 8'),caption)
       }
       if(/прелом|границ.*сред|полно.*отражен/.test(name)){
          return frame(rect(40,55,240,45,sky,4)+path('M160 12V104M48 55H272')+path('M76 10L160 55L187 99','none','tgTrace','#bc2852',5)+path('M114 28l14 10l-15 2'),caption)
       }
       if(/потенциальн.*энерг|высота|свободное падение|вертикал|тяжест/.test(name)){
          return frame(path('M52 96H268M100 18V96M95 23l5 -5l5 5M95 90l5 5l5 -5')+txt(78,56,'h')+circle(175,27,18,sun,'tgBob')+path('M175 49V88l-10 -12m10 12l10 -12')+txt(209,65,'mg',18),caption)
       }
       if(/планет|космо|орбит|тяготени|спутник|астрон|солнечной/.test(name)){
          return frame('<ellipse cx="160" cy="56" rx="111" ry="30" fill="none"/>'+circle(138,53,31,sun,'tgGlow')+circle(262,43,16,sky,'tgBob')+star(58,21,1)+star(212,84,.6),caption)
       }
       if(/магнит|ампер[а ]|лоренц|электромагнитн.*индукц/.test(name)){
          return frame(rect(53,36,107,46,rose,3)+rect(160,36,107,46,sky,3)+txt(107,59,'N',28)+txt(215,59,'S',28)+path('M86 36C85 6 235 6 234 36M86 82C85 108 235 108 234 82','none','tgTrace'),caption)
       }
       if(/рычаг|момент сил|равновеси/.test(name))return frame(path('M40 35H275M135 36L116 83H154Z',mint)+path('M54 35v29M253 35v29')+rect(34,64,40,33,rose)+rect(239,64,28,22,sun),caption)
    }
    if(sub==='ru'){
       const stress=/ударени|ударный слог|орфоэпи/.test(name)
       const exs=Array.from(visible.matchAll(/\([123]\)\s*([А-Яа-яЁё-]{2,19})/gu),m=>m[1])
       const items=[...new Set(exs.concat(quotes))].filter(x=>x.length>1&&/[\p{L}]/u.test(x))
       if(stress){
          const values=(items.length?items:[ask?'ударный':'каталОг',ask?'слог':'договОр']).slice(0,2)
          const primary=values[0].replace(/[.,!?]+$/,'')
          const N=Array.from(primary).filter(c=>/[аеёиоуыэюя]/i.test(c)).length
          return frame(card(160,49,239,primary,white,-3)+each(Math.min(8,N),i=>circle(160+23*(i-(Math.min(8,N)-1)/2),91,7,ask?accent:i===N-1?sun:accent,'tgPop tgD'+i%3))+star(43,28,1.3),values[1]||'Найди ударный слог')
       }
       if(test(/пунктуац|запят|двоеточ|тире|знак[аи]|прямая речь|однородн/)){
          const marks=/тире/.test(name)?['—',',','—']:/двоеточ/.test(name)?['«',':','»']:['?',' , ','!']
          return frame(each(3,i=>card(80+80*i,55,66,marks[i],[white,sun,mint][i],(i-1)*8)),ask&&items.length?items[0]:caption)
       }
       if(/част[ьи] слова|морфем|состав слова|пристав|корень|суффикс|окончани|словообразован/.test(name)){
          return frame(card(77,66,66,'по',white)+card(148,66,73,'ход',mint)+card(223,66,69,'ка',sun)+path('M51 40V24H97M119 39Q147 10 178 39M195 39l13 -14l13 14M232 44H253V84H232Z'),ask?'Части слова':ex)
       }
       if(test(/текст|смысл|сочинени|изложени|абзац|основная мысль|изобразительн|стили реч/)){
          return frame(S(145,54,1.06,book,-4)+S(227,54,1.16,pen,23),caption)
       }
       if(test(/звуки|букв|слог|фонетик|звуков/)){
          const term=items[0]||(!ask&&ex.length<16?ex:'А · Б · В')
          return frame(card(160,47,191,term,white,-2)+each(16,i=>{const v=5+Math.round(Math.abs(Math.sin(i*4))*21);return rect(74+i*11,88-v/2,5,v,i%2?accent:sun,2,'tgPop tgD'+i%3)}),caption)
       }
       if(ask&&items.length>=2)return frame(card(111,51,181,items[0],white,-4)+card(207,95,181,items[1],sun,4)+star(247,34,1.5)+star(65,115,1), '')
    }
    if(sub==='history'){
       if(test(/первобыт|древнейш|неолит|палеолит|оруди[еяй]|охотник/)){
          return frame(S(125,58,.85,rect(-7,-45,14,100,'#d9a571',4)+path('M-39 -44L-6 -55L22 -52L37 -33L19 -20L-34 -17Z',white)+path('M-26 -39L3 -31L20 -46M-7 -18L6 -7'),34)+path('M177 92Q195 72 181 55Q207 64 211 26Q245 57 229 92Z',rose)+path('M196 92Q205 72 215 63L219 92Z',sun),caption)
       }
       if(test(/егип|пирамид|фараон|древнего мира|древний восток/))return frame(circle(237,35,25,sun)+path('M37 93L123 14L213 93Z',sun)+path('M123 14L156 93H213Z','#eba24f')+path('M171 93L228 39L284 93Z',white)+path('M27 95H296'),caption)
       if(test(/эллад|греци|афин|рим|античн|древнегреч/))return frame(path('M55 36L160 8L265 36Z',white)+each(5,i=>rect(79+i*37,36,15,54,white,2))+rect(65,89,191,10,accent,3),caption)
       if(test(/открыти[яй]|колон|мореплав|морск|флот|торговы[ей]|плавани|географич/))return frame(path('M52 72H261L228 95H86Z',sun)+path('M146 15V72M137 17L83 61H137ZM156 15L235 62H156Z',white)+path('M36 101q21 -14 42 0t42 0t42 0t42 0t42 0t42 0','none','tgTrace','#3b8ec4'),caption)
       if(test(/фронт|войн|сраж|оборона|армия|поход|революц/))return frame(S(119,62,.94,banner,-8)+path('M177 27L237 17V65Q231 88 200 97Q174 87 168 66V29Z',white)+star(203,53,1.9,rose),caption)
       if(test(/индустри|фабри|промышлен|транспорт|город|хозяйств|экономик/))return frame(path('M60 96V45L112 69V40L175 67V43L215 64V18H243V96Z',sun)+each(5,i=>rect(71+34*i,72,22,16,white,2))+circle(237,9,6,white,'tgBob'),caption)
    }
    if(sub==='social'){
       if(/культур|знани|наук|образован|творчеств|позна|информац|мировоззр|духовн/.test(name))return frame(S(154,57,1.02,book,-5)+S(239,50,1.11,pen,24)+star(60,31),caption)
       if(/природ|эколог|земл|глобал|ресурс[аы]|мировое сообществ/.test(name))return frame(circle(160,57,43,sky)+path('M136 24l24 6l6 12l-13 12l-4 16l-19 -9l-8 -18ZM190 31l-10 16l-1 13l-16 8l5 24l19 -4l12 -20l2 -14Z',mint)+path('M59 38Q102 36 93 71Q60 77 59 38Z',mint)+path('M71 52l28 32'),caption)
       if(/опрос|процент|статистик|диаграм|график|рост|инфляц/.test(name))return frame(signs,caption)
       if(/выбор|голосован|референдум/.test(name))return frame(rect(89,49,142,52,sky,5)+path('M106 64h108')+S(157,32,.95,rect(-32,-22,64,48,white,3)+path('M-17 0l12 10l20 -21'),7),caption)
       if(/семь[иьяю]|семейн|брак/.test(name))return frame(path('M54 54L160 7L266 54M84 40V98H236V40',white)+S(160,67,.72,people),caption)
    }
    if(sub==='cs'){
       if(test(/информац.*чувств|глаз|звук|орган[ыа]|восприяти/))return frame(path('M52 57Q152 -30 268 57Q155 147 52 57Z',white)+circle(160,57,36,sky)+circle(160,56,19,ink)+circle(146,47,9,white),caption)
       if(test(/устройств|компьютер|процессор|памят[ьи] компьютера|системного блок/))return frame(rect(82,8,156,77,white,7)+rect(93,17,134,58,ink,3)+txt(160,45,'01',31,120,mint)+path('M160 85V98M124 98H196')+rect(248,71,22,28,accent),caption)
       if(test(/таблиц|ячейк|сортиров|диапазон|реляцион/))return frame(rect(61,12,198,87,white,5)+rect(61,12,198,28,sky,2)+rect(127,40,66,29,sun,1)+path('M127 12V99M193 12V99M61 40H259M61 69H259')+each(3,i=>txt(94+i*66,26,'ABC'[i],17)),caption)
       if(test(/кодир|байт|бит|систем[ыа] счисл/))return frame(each(8,i=>rect(25+i*34,32,31,43,i%3?white:mint,4,'tgPop tgD'+i%3)+txt(40+i*34,53,i%3?0:1,19))+txt(160,91,'8 бит = 1 байт',17),caption)
    }
    return ''
 }

 function activityArt(t,q){
    if(en(t))return englishArt(t,q.prompt,!!q.speech?.length,q.done)
    const terms=(q.prompt.match(/«([^»\n]{1,24})»/gu)||[]).filter(v=>/\p{L}/u.test(v))
    const numbers=q.prompt.match(/(?:^|[\s=])[-−+]?\d+(?:[.,]\d+)?(?:[%°])?/g)||[]
    const cjk=q.prompt.match(/[\u3400-\u9fff]{1,7}/gu)||[]
    const art=(t.subject==='zh'?cjk.slice(0,2).join(' · '):terms.length?terms.slice(0,2).join(' · '):'')
    const subjectLabel=t.title.length<=36?t.title:t.section.split(' · ').at(-1)
    return picture({...t,art:art&&art.length<=36?art:subjectLabel},q.prompt)
 }

 const emblemShape={
 life:path('M24 40L7 22C0 5 17 2 24 13C31 2 48 5 41 22Z',rose),
 truth:circle(22,22,16,mint)+path('M12 21l8 8l15 -18'),
 speed:circle(24,26,16,white)+path('M24 10V4m-5 0h10M24 26l9 -8M24 16v1M9 13l-3 3'),
 grid:path('M18 4v40M31 4v40M4 18h40M4 31h40M6 6l8 8M14 6l-8 8')+circle(24,24,4,rose),
 tower:rect(7,30,34,12,sky,3)+rect(11,18,26,12,sun,3)+rect(15,6,18,12,rose,3),
 safe:rect(5,5,38,38,sky)+circle(24,24,12,white)+path('M24 12v5M12 24h5m14 0h5M24 31v5'),
 practice:rect(8,4,32,40,white)+path('M14 14h18M14 22h15M16 31l5 5l11 -10'),
 fleet:path('M4 18Q24 -4 44 18V40H4Z',sun)+path('M4 22h40M13 13v27M35 13v27')+rect(20,18,8,12,white,2),
 four:each(4,i=>circle(13+22*(i%2),13+22*(i>>1),9,i===2?sky:rose)),
 maze:path('M5 25V5H43V43H5V33H23V16H13M33 24H43M33 33v10'),
 memory:rect(7,4,24,32,white,4)+rect(16,11,24,32,rose,4)+star(28,27,.78,sun),
 lights:circle(24,18,14,sun)+path('M17 34h14m-12 6h10M21 30V19h6v11'),
 puzzle:path('M6 7H20a6 6 0 1 1 10 0H42V21a6 6 0 1 0 0 10V42H6V29a6 6 0 1 0 0 -10Z',mint),
 mines:path('M24 4v40M4 24h40M9 9l30 30M9 39L39 9')+circle(24,24,15,violet)+circle(19,18,4,white),
 stones:circle(14,32,10,white)+circle(34,32,10,sky)+circle(24,14,10,sun),
 reversi:circle(17,19,14,ink)+circle(31,29,14,white),
 boxes:rect(9,9,30,30,mint,1)+each(4,i=>circle(9+30*(i%2),9+30*(i>>1),4,white)),
 snake:path('M8 38h32V24H8V10h19','none','',ink,8)+circle(34,10,7,mint)+circle(36,8,1,ink),
 sum:circle(24,24,20,sun)+txt(24,25,21,21),
 master:circle(15,16,10,rose)+circle(33,16,10,sky)+circle(24,32,10,sun),
 hanoi:path('M24 4V43M4 43H44')+each(3,i=>rect(16-5*i,11+10*i,16+10*i,10,[rose,sun,sky][i],4)),
 bridge:path('M6 9H28V28H42V40H16V21H6Z',sky)+path('M8 5V25M40 23V44'),
 queens:path('M6 11L16 23L24 7L32 23L42 11L37 35H11Z',sun)+path('M12 41H36'),
 paint:path('M24 3L44 24L24 45L4 24Z',rose)+path('M24 3V45L4 24Z',mint)+path('M4 24H44'),
 sudoku:rect(5,5,38,38,white,5)+path('M24 5V43M5 24H43')+txt(14,14,1,15)+txt(34,34,3,15),
 word:rect(4,5,27,27,sky,5)+txt(17,18,'Б',19)+rect(21,19,23,24,sun,5)+txt(33,31,'А',18),
 laser:path('M7 39L25 9L38 34','none','',rose,5)+path('M15 5H35M29 39H44M5 30V43'),
 duel:path('M8 6L15 8L40 38L36 42L9 13ZM40 6L33 8L8 38L12 42L39 13Z',white)+path('M7 29L19 39M41 29L29 39'),
 risk:circle(24,24,18,sun)+star(24,24,.95,white),
 target:circle(24,24,19,rose)+circle(24,24,13,white)+circle(24,24,6,rose)+path('M24 24L43 5M43 12V5h-7')
 }
 const icon=k=>'<svg class="tgIco" aria-hidden="true" viewBox="0 0 48 48" stroke="'+ink+'" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" fill="none">'+emblemShape[k]+'</svg>'
 const seqHits=s=>s.history.map(x=>'<span class="'+(x?'tgRight':'tgMiss')+'">'+(x?'✓':'×')+'</span>').join('')+each(10-s.history.length,i=>'<span>'+(i+s.history.length+1)+'</span>')
 const dots=(n,c)=>'<div class="tgDots">'+each(n,i=>'<i class="'+(i<c?'tgRight':'')+'"></i>')+'</div>'
 const simple=msg=>({moves:0,history:[],msg,passive:true})
 boards.life={
   goal:'Сохрани три сердца до финиша.',
   how:'Ошибка забирает сердце. Три верных ответа подряд возвращают одно из трёх сердец. Продержись до десятого вопроса хотя бы с одним сердцем.',
   create:()=>({...simple('У тебя три жизни.'),hp:3,chain:0}),
   answer(s,hit,n){
     if(s.lost)return
     s.chain=hit?s.chain+1:0
     if(!hit)s.hp--
     if(s.chain===3){s.hp=Math.min(3,s.hp+1);s.chain=0}
     s.lost=!s.hp;s.won=n===10&&!s.lost
     s.msg=s.lost?'Сердца закончились. Закончи раунд для расчёта монет.':s.won?'Ты на финише!':'До восстановления сердца ещё '+(3-s.chain)+'.'
   },
   view:s=>'<div class="tgHearts">'+each(3,i=>'<span class="'+(i>=s.hp?'tgGone':'')+'">'+icon('life')+'</span>')+'</div>'+dots(3,s.chain)
 }
 boards.truth={
   goal:'Распознай пять ответов подряд.',
   how:'Проверь предложенный ответ. Если он подходит к вопросу, нажми «Верю». Иначе нажми «Не верю». Собери серию из пяти точных решений.',
   create:()=>({...simple('Начни серию.'),chain:0,best:0}),
   answer(s,hit){s.chain=hit?s.chain+1:0;s.best=Math.max(s.chain,s.best);s.won=s.best>=5;s.msg=(s.won?'Серия собрана! ':'')+'Лучший результат подряд — '+s.best+'.'},
   view:s=>dots(5,s.chain)+'<strong class="tgHuge">'+s.chain+' / 5</strong>'
 }
 boards.speed={
   goal:'Успей за две минуты.',
   how:'У тебя 120 секунд. За каждый верный ответ получишь ещё 5 секунд. Дай хотя бы 7 правильных ответов и закончи все 10 вовремя. Таймер идёт и во время разбора. Даже если время спринта вышло, заверши раунд.',
   create:()=>({...simple('Пять дополнительных секунд за верный ответ.'),deadline:Date.now()+120000,hits:0}),
   answer(s,hit,n){
      if(Date.now()>s.deadline)s.lost=true
      if(hit&&!s.lost){s.deadline+=5000;s.hits++}
      if(n===10){s.won=!s.lost&&s.hits>=7;s.lost=!s.won;s.remaining=Math.max(0,(s.deadline-Date.now())/1000)}
      s.msg=s.won?'Успели!':s.lost?'Спринт завершён. Монеты зависят от точности ответов.':'Верно и вовремя — '+s.hits+'.'
   },
   view:s=>'<strong class="tgHuge" data-tg-speed>'+mm(s.remaining??(s.deadline-Date.now())/1000)+'</strong>'+dots(7,s.hits)
 }
 const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]
 const lineWin=(a,v)=>lines.some(row=>row.every(i=>a[i]===v))
 boards.grid={
   goal:'Собери три крестика в ряд.',
   how:'Верный ответ даёт ход. Нажми на свободную клетку, чтобы поставить крестик. Компьютер сразу ставит нолик. Собери линию по горизонтали, вертикали или диагонали.',
   create:()=>({moves:0,tiles:Array(9).fill(''),msg:'Заработай ход верным ответом.'}),
   answer(s,hit){if(!s.won&&!s.lost&&hit){s.moves++;s.msg='Твой ход. Поставь крестик.'}},
   view:s=>board(3,s.tiles.map((x,i)=>cell(i,x,x||'Клетка '+(i+1),x==='×'?'sun':x?'sky':'',!!x||s.won||s.lost||!s.moves)).join('')),
   move(s,key){
     if(s.won||s.lost||!s.moves||s.tiles[key]!==''||!/^[0-8]$/.test(key))return false
     s.moves--;s.tiles[key]='×'
     const open=[4,0,2,6,8,1,3,5,7].filter(i=>!s.tiles[i])
     const win=v=>open.find(i=>lineWin(s.tiles.map((k,j)=>j===i?v:k),v))
     if(lineWin(s.tiles,'×')){s.won=true;s.msg='Три крестика на одной линии!'}
     else if(!open.length){s.lost=true;s.msg='Ничья. Поле заполнено.'}
     else{
        s.tiles[win('○')??(Math.random()<.55?win('×'):null)??open[Math.floor(Math.random()*open.length)]]='○'
        s.lost=lineWin(s.tiles,'○')
        s.msg=s.lost?'Три нолика у соперника.':s.moves?'Твой ход.':'Верный ответ даст ещё один ход.'
     }
     return true
   }
 }
 boards.tower={
   goal:'Построй башню из пяти этажей.',
   how:'Верный ответ поднимает башню на один этаж. При ошибке верхний этаж исчезает. Построй пять этажей и водрузи флаг до конца раунда.',
   create:()=>({...simple('Начни с фундамента.'),floors:0}),
   answer(s,hit){if(s.won)return;s.floors=Math.max(0,s.floors+(hit?1:-1));s.won=s.floors===5;s.msg=s.won?'Флаг на крыше!':'Осталось построить '+(5-s.floors)+'.'},
   view:s=>'<svg viewBox="0 0 220 180" class="tgTower" stroke="'+ink+'" stroke-width="3" stroke-linejoin="round">'+path('M23 164H197')+each(5,i=>rect(41+6*i,138-26*i,138-12*i,26,i<s.floors?[sky,mint,sun,rose,violet][i]:white,5,i<s.floors?'tgPop':'tgGone')+(i<s.floors?each(3,j=>rect(75+j*30,145-26*i,12,12,white,2)):''))+(s.won?path('M110 33V4L145 16L110 23',rose):'')+'</svg>'
 }
 boards.safe={
   goal:'Запомни четыре цифры и открой замок.',
   how:'За первые четыре верных ответа запоминай по одной цифре слева направо. Цифра видна до следующего вопроса. После четвёртой нажми «Ввести код» и набери комбинацию. Две попытки.',
   create:()=>({moves:0,code:each(4,()=>String(Math.floor(Math.random()*10))),seen:0,show:false,enter:false,typed:'',msg:'Получи первую цифру.',attempt:0}),
   answer(s,hit){
     if(s.seen>=4||!hit)return
     s.seen++;s.show=true;s.msg='Запомни цифру номер '+s.seen+'.'
     if(s.seen===4)s.moves=2
   },
   view(s){
     const code=s.won||s.lost?s.code:s.enter?s.typed.padEnd(4,'_'):each(4,i=>s.show&&i===s.seen-1?s.code[i]:i<s.seen?'•':'_')
     return '<strong class="tgHuge tgSafe">'+h(code)+'</strong>'+(s.won||s.lost||s.seen<4?'':!s.enter?cell('enter','Ввести код','Ввести код','sun tiny tgWideKey'):board(5,each(10,i=>cell(i,String(i),'Цифра '+i)),'wide')+btn('cell','Стереть цифру','undo','tgSmall'))
   },
   move(s,k){
     if(s.won||s.lost||!s.moves)return false
     if(k==='enter'&&!s.enter){s.enter=true;s.msg='Введи четыре цифры.';return true}
     if(!s.enter)return false
     if(k==='undo'){s.typed=s.typed.slice(0,-1);return true}
     if(!/^\d$/.test(k))return false
     s.typed+=k
     if(s.typed.length===4){
        s.moves--;s.won=s.typed===s.code;s.lost=!s.won&&!s.moves
        s.msg=s.won?'Сейф открыт!':s.lost?'Верный код на экране.':'Попробуй ещё раз.'
        s.typed=''
     }
     return true
   }
 }
 boards.practice={
   goal:'Оцени уверенность в своих знаниях.',
   how:'Перед ответом выбери «Уверен» или «Сомневаюсь». За точный уверенный ответ получишь 2 очка, за ошибку потеряешь 1. Если сомневаешься, верный ответ даст 1 очко без риска. Цель — 12 очков. Монеты зависят только от верных ответов.',
   create:()=>({...simple('Выбери степень уверенности.'),risk:false,score:0}),
   answer(s,hit,n){s.score+=hit?(s.risk?2:1):s.risk?-1:0;s.risk=false;s.won=n===10&&s.score>=12;s.msg=s.won?'Точный расчёт!':'Цель — 12 очков за раунд.'},
   move(s,k){s.risk=k==='yes';return true},
   view:s=>'<strong class="tgHuge">'+s.score+' / 12</strong>'+(run?.feedback?'':pill('cell','Уверен','yes',s.risk,'tgSmall')+' '+pill('cell','Сомневаюсь','no',!s.risk,'tgSmall'))
 }


{
  // A board never awards points or advances the school question queue.
  const seq = n => Array.from({length:n}, (_,i) => i)
  const range = n => Math.floor(Math.random() * n)
  const choose = a => a[range(a.length)]
  const shuffled = a => {
    const b = a.slice()
    for (let i = b.length - 1; i > 0; i--) {
      const j = range(i+1), x = b[j]
      b[j] = b[i]; b[i] = x
    }
    return b
  }
  const filled = (n, x=0) => Array(n).fill(x)
  const coord = (i,n) => 'АБВГДЕЖ'[i%n] + (1+Math.floor(i/n))
  const apart = (i,j,n) => Math.abs(i%n-j%n) + Math.abs(Math.floor(i/n)-Math.floor(j/n))
  const dirs = [[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[-1,-1],[1,-1]]
  function step(i,[dx,dy],n) {
    const x=i%n+dx, y=Math.floor(i/n)+dy
    return x<0 || y<0 || x>=n || y>=n ? -1 : x+n*y
  }
  const around = (i,n,corners=false) => dirs.slice(0,corners?8:4).map(d=>step(i,d,n)).filter(x=>x>=0)
  const disabled = s => s.moves<=0 || s.lost || s.won
  const label = txt => '<p><b>'+h(txt)+'</b></p>'
  const hint = txt => '<p><small>'+h(txt)+'</small></p>'
  const square = (s,n,index,inner,description,kind,canPlay=false) =>
    cell(String(index),inner,coord(index,n)+'. '+description,kind,disabled(s)||!canPlay)
  const panel = (width, count, draw, kind='') => board(width,seq(count).map(draw).join(''),kind)
  const finish = (s,success,txt) => {
    if(success) s.won=true
    else s.lost=true
    s.msg=txt
  }
  function game(name,reward,def) {
    boards[name]={
      goal:def.goal,
      how:def.how,
      create(){return Object.assign({moves:0,won:false,lost:false},def.create())},
      answer(s,hit){if(hit && !s.won && !s.lost) s.moves+=reward},
      view:def.view,
      move(s,key){
        if(disabled(s) || typeof key!=='string' || !/^(?:0|[1-9][0-9]?)$/.test(key)) return false
        return def.play(s,Number(key))===true
      }
    }
  }

  const marks = {
    chest:'<rect x="3" y="7" width="22" height="16" rx="3" fill="#FFC766"/><path d="M3 14h22 M8 7v16 M20 7v16 M13 14v3h2v-3"/>',
    wave:'<path d="M3 11q3-4 6 0t6 0t6 0t4 0 M3 17q3-4 6 0t6 0t6 0t4 0"/>',
    flag:'<path d="M7 24V4m0 1h14l-4 5 4 5H7" fill="#FF806B"/><path d="M4 24h7"/>',
    pawn:'<circle cx="14" cy="9" r="5" fill="#fff"/><path d="M10 14h8l4 10H6z" fill="#FFE392"/>',
    gate:'<path d="M4 24V12a10 10 0 0 1 20 0v12H4" fill="#FFE392"/><path d="M9 24V13a5 5 0 0 1 10 0v11" fill="#536392"/>',
    bulb:'<path d="M10 20v-3a8 8 0 1 1 8 0v3z" fill="#FFF6AD"/><path d="M11 23h6 M13 26h2 M11 11l3 3 3-3"/>',
    off:'<path d="M10 20v-3a8 8 0 1 1 8 0v3z M11 23h6 M13 26h2"/>',
    mine:'<path d="M14 3v22 M3 14h22 M6 6l16 16 M6 22L22 6"/><circle cx="14" cy="14" r="7" fill="#563855"/><circle cx="12" cy="12" r="1.5" fill="#fff" stroke="none"/>',
    stone:'<path d="M3 17l5-9 11-3 6 10-3 7H7z" fill="#98B5DC"/><path d="M3 17l12-2 4-10 M15 15l7 7"/>',
    apple:'<path d="M14 10C0 2 2 25 12 24h4c10 1 12-22-2-14" fill="#FF666B"/><path d="M14 10q0-4-4-7 M15 7Q15 2 22 3Q21 8 15 7" fill="#75DDA1"/><path d="M8 14l1-1" stroke="white"/>',
    head:'<rect x="3" y="4" width="22" height="20" rx="8" fill="#86E6A0"/><path d="M9 11v1 M19 11v1 M10 16q4 5 8 0"/>',
    ring:'<circle cx="14" cy="14" r="10" fill="#FFF"/><circle cx="14" cy="14" r="5" fill="#C1DDFF"/>',
    solid:'<circle cx="14" cy="14" r="10" fill="#4B386F"/><path d="M9 10q2-3 6-3" stroke="#A89BD3"/>'
  }
  const icon = key => '<svg aria-hidden="true" width="68%" height="68%" viewBox="0 0 28 28" stroke="#29304E" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" fill="none">'+marks[key]+'</svg>'

  game('fleet',1,{
    goal:'Отыщи сундук по подсказкам о расстоянии.',
    how:'За верный ответ открой одну клетку. Число в ней показывает расстояние до сундука по горизонтали и вертикали вместе. Сравни подсказки из разных мест.',
    create(){return {target:range(16),map:filled(16,-1),msg:'Начни поиск с любого угла карты.'}},
    view(s){
      return panel(4,16,i=>{
        const d=s.map[i]
        return square(s,4,i,d<0?icon('wave'):d===0?icon('chest'):String(d),
          d<0?'Искать здесь':d===0?'Сундук':'Расстояние '+d,d<0?'sky':d===0?'sun on':d<3?'lime':'',d<0)
      })
    },
    play(s,i){
      if(s.map[i]!==-1) return false
      const d=apart(i,s.target,4)
      s.map[i]=d; s.moves--
      if(d===0) finish(s,true,'Сундук найден в клетке '+coord(i,4)+'!')
      else s.msg='От '+coord(i,4)+' до сундука '+d+(d===1?' шаг. Проверь соседей.':d<5?' шага.':' шагов.')
      return true
    }
  })

  function dropSlot(g,col){
    for(let i=col+15;i>=0;i-=5) if(g[i]===0) return i
    return -1
  }
  function line(g,color){
    for(let i=0;i<20;i++) if(g[i]===color){
      for(const d of [1,5,4,6]){
        if(i+2*d>=20 || (d===4 && i%5<2) || ((d===6||d===1) && i%5>2)) continue
        if(g[i+d]===color && g[i+2*d]===color) return [i,i+d,i+2*d]
      }
    }
    return []
  }
  game('four',1,{
    goal:'Поставь три фишки в ряд раньше соперника.',
    how:'Верный ответ даёт один бросок. Нажми на столбец, и твоя светлая фишка упадёт в нём вниз. Компьютер ответит тёмной фишкой. Соедини три своих по горизонтали, вертикали или диагонали.',
    create(){return {g:filled(20),line:[],last:-1,msg:'Твой ход. Выбери столбец для светлой фишки.'}},
    view(s){
      return panel(5,20,i=>{
        const col=i%5,p=s.g[i]
        return cell(String(col),p?icon(p===1?'ring':'solid'):i<5?'↓':'',
          'Столбец '+(col+1)+', ряд '+(1+Math.floor(i/5))+'. '+['Свободно','Твоя фишка','Фишка компьютера'][p],
          (s.line.includes(i)?'sun':p===1?'sky':p===2?'rose':'')+(i===s.last?' on':''),
          disabled(s)||dropSlot(s.g,col)===-1)
      })
    },
    play(s,col){
      if(col>=5) return false
      const pos=dropSlot(s.g,col)
      if(pos<0) return false
      s.moves--; s.g[pos]=1; s.last=pos
      s.line=line(s.g,1)
      if(s.line.length){finish(s,true,'Три светлые фишки подряд. Победа!'); return true}
      const options=seq(5).map(j=>dropSlot(s.g,j)).filter(j=>j>=0)
      if(!options.length){finish(s,false,'Поле заполнено. Ничья.');return true}
      const strategy=color=>options.filter(i=>{
        const test=s.g.slice()
        test[i]=color
        return line(test,color).length>0
      })
      const response=choose(strategy(2))??choose(strategy(1))??choose(options)
      s.g[response]=2; s.last=response
      s.line=line(s.g,2)
      if(s.line.length) finish(s,false,'У соперника три в ряд. Попробуй перекрыть его линию в следующей партии.')
      else if(!s.g.includes(0)) finish(s,false,'Поле заполнено. Ничья.')
      else s.msg='Тёмная фишка упала в столбец '+(response%5+1)+'. Твой ход.'
      return true
    }
  })

  function mazeMap(){
    const floor=filled(25)
    function carve(p){
      floor[p]=1
      for(const d of shuffled(dirs.slice(0,4))){
        const middle=step(p,d,5), end=middle<0?-1:step(middle,d,5)
        if(end>=0 && !floor[end]){floor[middle]=1;carve(end)}
      }
    }
    carve(0)
    return floor
  }
  game('maze',2,{
    goal:'Проведи фигурку через лабиринт к арке.',
    how:'Верный ответ даёт два шага. Нажми соседнюю открытую клетку, чтобы перейти на неё. К арке в правом нижнем углу всегда есть путь.',
    create(){return {floor:mazeMap(),p:0,trail:[0],msg:'Начни с подсвеченной дорожки к арке.'}},
    view(s){
      return panel(5,25,i=>{
        const can=s.floor[i] && apart(s.p,i,5)===1
        return square(s,5,i,i===s.p?icon('pawn'):i===24?icon('gate'):can?'•':s.trail.includes(i)?'·':'',
          i===s.p?'Твоя фигурка':i===24?'Выход':!s.floor[i]?'Стена':can?'Перейти сюда':'Коридор',
          i===s.p?'sky on':i===24?'sun':!s.floor[i]?'wall':can?'lime':s.trail.includes(i)?'sky':'',can)
      },'tight')
    },
    play(s,i){
      if(!s.floor[i] || apart(s.p,i,5)!==1) return false
      s.moves--; s.p=i
      if(!s.trail.includes(i)) s.trail.push(i)
      if(i===24) finish(s,true,'Выход найден. Лабиринт пройден!')
      else s.msg='Фигурка на '+coord(i,5)+'. Зелёные точки показывают доступные шаги.'
      return true
    }
  })

  const symbols=['★','◆','●','▲','☀','♥','☂','✿']
  const symNames=['звезда','ромб','круг','треугольник','солнце','сердце','зонт','цветок']
  game('memory',2,{
    goal:'Вспомни расположение восьми пар.',
    how:'За один верный ответ можно проверить две пары. Открой две карточки подряд. Разные рисунки останутся видимыми до выбора следующей карточки. Собери восемь пар.',
    create(){return {cards:shuffled(seq(16).map(i=>i%8)),closed:filled(16,true),shown:[],pairs:0,msg:'Открой две карточки. Запоминай их места.'}},
    view(s){
      return label('Пары · '+s.pairs+' из 8')+panel(4,16,i=>{
        const open=!s.closed[i] || s.shown.includes(i)
        return square(s,4,i,open?symbols[s.cards[i]]:'?',
          open?symNames[s.cards[i]]:'Открыть карточку',
          !s.closed[i]?'lime':open?(s.shown.length===2?'rose':'sun on'):'sky',
          s.closed[i] && !(s.shown.length===1 && s.shown[0]===i))
      })
    },
    play(s,i){
      if(!s.closed[i] || (s.shown.length===1 && s.shown[0]===i)) return false
      if(s.shown.length===2) s.shown=[]
      s.shown.push(i)
      if(s.shown.length===1) s.msg='Найди вторую карточку с таким же рисунком.'
      else {
        const first=s.shown[0]
        s.moves--
        if(s.cards[first]===s.cards[i]){
          s.closed[first]=s.closed[i]=false
          s.shown=[]; s.pairs++
          if(s.pairs===8) finish(s,true,'Все восемь пар на месте!')
          else s.msg='Есть пара! Осталось найти '+(8-s.pairs)+'.'
        } else s.msg='Разные карточки. Запомни их и начинай следующую пару.'
      }
      return true
    }
  })

  const flipLamp=(lamps,i)=>{for(const j of [i,...around(i,3)]) lamps[j]=!lamps[j]}
  game('lights',2,{
    goal:'Погаси все огоньки на поле 3 × 3.',
    how:'Верный ответ даёт два нажатия. При нажатии меняются выбранная лампа и её соседи по вертикали и горизонтали. Каждый выключатель достаточно использовать только один раз. Если запутаешься, нажми на подсказку.',
    create(){
      const lights=filled(9,false),plan=shuffled(seq(9)).slice(0,5+range(3))
      for(const i of plan) flipLamp(lights,i)
      return {lights,plan,suggest:-1,msg:'Соседние лампочки переключаются вместе.'}
    },
    view(s){
      return panel(3,9,i=>square(s,3,i,icon(s.lights[i]?'bulb':'off'),
        (s.lights[i]?'Горит':'Погашена')+(s.suggest===i?'. Подсказка':''),
        (s.lights[i]?'sun':'sky')+(s.suggest===i?' on':''),true))+
        board(1,cell('9','Подсказка','Показать одно полезное нажатие','tiny',disabled(s)||s.suggest>=0),'wide')
    },
    play(s,i){
      if(i===9 && s.suggest<0){
        s.suggest=s.plan[0]
        s.msg='Попробуй '+coord(s.suggest,3)+'. Нажатия можно делать в любом порядке.'
        return true
      }
      if(i>=9) return false
      s.suggest=-1; s.moves--
      flipLamp(s.lights,i)
      if(s.plan.includes(i)) s.plan.splice(s.plan.indexOf(i),1)
      else s.plan.push(i)
      if(!s.lights.some(Boolean)) finish(s,true,'Все огоньки погасли!')
      else s.msg='Сейчас горит лампочек — '+s.lights.filter(Boolean).length+'.'
      return true
    }
  })
// Mines are placed before play. Keep layouts solvable by local deductions.
  const nearMine=i=>around(i,5,true)
  function openArea(g,seen,i,flags=[]){
    if(seen[i] || g[i]<0 || flags[i]) return
    seen[i]=true
    if(!g[i]) for(const j of nearMine(i)) openArea(g,seen,j,flags)
  }
  function clearable(g,initial){
    const open=initial.slice(), marked=filled(25,false)
    let changed=true
    while(changed){
      changed=false
      for(let i=0;i<25;i++) if(open[i]){
        const next=nearMine(i)
        const hidden=next.filter(j=>!open[j] && !marked[j])
        if(!hidden.length) continue
        const need=g[i]-next.filter(j=>marked[j]).length
        if(need===hidden.length) {
          for(const j of hidden) marked[j]=true
          changed=true
        } else if(need===0) {
          for(const j of hidden) openArea(g,open,j)
          changed=true
        }
      }
    }
    return g.every((x,i)=>x<0 || open[i])
  }
  function safeStart(){
    const slots=seq(25).filter(i=>i!==0 && !nearMine(0).includes(i))
    for(let t=0;;t++){
      const mines=t<100?shuffled(slots).slice(0,4):[3,4,9,17]
      const g=seq(25).map(i=>mines.includes(i)?-1:nearMine(i).filter(j=>mines.includes(j)).length)
      const seen=filled(25,false)
      openArea(g,seen,0)
      const n=seen.filter(Boolean).length
      if(t>=100 || (n>=7 && n<=15 && clearable(g,seen))) return {g,seen}
    }
  }
  game('mines',2,{
    goal:'Открой все клетки без мин.',
    how:'За верный ответ можно открыть две клетки. Цифра показывает число мин среди восьми соседей, включая диагонали. Включи флажки, чтобы отметить подозрительные места или снять отметки без расхода хода. Открой все безопасные клетки.',
    create(){
      return {...safeStart(),flags:filled(25,false),flagMode:false,hit:-1,msg:'На поле четыре мины. Начальная зона проверена.'}
    },
    view(s){
      const count=s.flags.filter(Boolean).length
      return panel(5,25,i=>{
        const flag=s.flags[i], known=s.seen[i], bomb=s.g[i]<0 && (s.lost||s.won)
        const can=!known && (s.flagMode?(flag||count<4):!flag)
        const text=bomb?icon('mine'):known?(s.g[i]?String(s.g[i]):'·'):flag?icon('flag'):''
        const desc=bomb?'Мина':known?'Рядом мин '+s.g[i]:flag?'Флажок':s.flagMode?'Поставить флажок':'Открыть клетку'
        return square(s,5,i,text,desc,bomb?(s.hit===i?'rose on':'rose'):known?(s.g[i]?'':'fade'):flag?'sun':'sky',can)
      },'tight')+board(2,
        cell('25','Открыть','Открывать клетки','tiny'+(!s.flagMode?' lime on':''),disabled(s)||!s.flagMode)+
        cell('26','Флаги '+count+'/4','Отмечать и снимать флаги','tiny'+(s.flagMode?' sun on':''),disabled(s)||s.flagMode),'wide')
    },
    play(s,i){
      if(i===25 || i===26){
        const next=i===26
        if(next===s.flagMode) return false
        s.flagMode=next
        s.msg=next?'Флажки включены. Нажми на закрытую клетку.':'Выбери безопасную клетку для открытия.'
        return true
      }
      if(i>=25 || s.seen[i]) return false
      if(s.flagMode){
        if(!s.flags[i] && s.flags.filter(Boolean).length>=4) return false
        s.flags[i]=!s.flags[i]
        s.msg=s.flags[i]?'Флажок поставлен. Чтобы продолжить, выбери «Открыть».':'Флажок снят.'
        return true
      }
      if(s.flags[i]) return false
      s.moves--
      if(s.g[i]<0){
        s.hit=i
        finish(s,false,'Под клеткой '+coord(i,5)+' была мина. В следующей партии проверь числа по соседству.')
      } else {
        openArea(s.g,s.seen,i,s.flags)
        const remaining=21-s.seen.filter(Boolean).length
        if(!remaining) finish(s,true,'Все безопасные клетки открыты!')
        else s.msg='Осталось безопасных клеток — '+remaining+'.'
      }
      return true
    }
  })

  game('stones',1,{
    goal:'Забери последний камень.',
    how:'За верный ответ получи один ход. Забери один, два или три камня, затем очередь перейдёт к сопернику. Побеждает тот, кто забрал последний камень.',
    create(){return {count:4*(4+range(2))+1+range(3),msg:'Ты начинаешь. Подумай, сколько хочешь оставить сопернику.'}},
    view(s){
      return label('В куче · '+s.count)+panel(6,s.count,i=>cell('9',icon('stone'),'Камень '+(i+1),'gap',true),'tight')+
        panel(3,3,i=>cell(String(i+1),'−'+(i+1),'Забрать камней '+(i+1),'sky',disabled(s)||s.count<=i),'wide')
    },
    play(s,i){
      if(i<1 || i>3 || i>s.count) return false
      s.moves--; s.count-=i
      if(s.count===0) finish(s,true,'Последний камень у тебя!')
      else {
        const other=s.count<=3?s.count:(s.count%4 || 1+range(3))
        s.count-=other
        if(!s.count) finish(s,false,'Соперник забрал последние камни. Попробуй оставлять ему число, кратное четырём.')
        else s.msg='Ты берёшь '+i+', соперник — '+other+'. Теперь твоя очередь.'
      }
      return true
    }
  })

  function capture(g,i,who){
    if(g[i]!==0) return []
    const change=[]
    for(const d of dirs){
      const ray=[]
      let p=step(i,d,4)
      while(p>=0 && g[p]===3-who){ray.push(p);p=step(p,d,4)}
      if(p>=0 && g[p]===who) change.push(...ray)
    }
    return change
  }
  const legalDisks=(g,who)=>seq(16).filter(i=>capture(g,i,who).length)
  const disks=(g,who)=>g.filter(v=>v===who).length
  function putDisk(s,i,who){
    const flip=capture(s.g,i,who)
    if(!flip.length) return false
    for(const j of [i,...flip]) s.g[j]=who
    s.last=i
    return true
  }
  game('reversi',1,{
    goal:'Заверши партию с большинством светлых дисков.',
    how:'За верный ответ получи один ход светлыми. Окружи линию тёмных дисков двумя своими по любой прямой, включая диагональ. Окружённые диски перевернутся. При отсутствии хода очередь перейдёт к сопернику.',
    create(){return {g:[0,0,0,0,0,1,2,0,0,2,1,0,0,0,0,0],last:-1,msg:'Поставь светлый диск на клетку с точкой.'}},
    view(s){
      return label('Ты · '+disks(s.g,1)+'  /  Соперник · '+disks(s.g,2))+
        panel(4,16,i=>{
          const n=capture(s.g,i,1).length
          return square(s,4,i,s.g[i]?icon(s.g[i]===1?'ring':'solid'):n?'•':'',
            s.g[i]===1?'Светлый диск':s.g[i]===2?'Тёмный диск':n?'Перевернуть дисков '+n:'Пусто',
            (n?'lime':'sky')+(s.last===i?' on':''),n>0)
        })
    },
    play(s,i){
      if(!putDisk(s,i,1)) return false
      s.moves--
      const history=[]
      while(true){
        const options=legalDisks(s.g,2)
        if(options.length){
          const corners=options.filter(v=>[0,3,12,15].includes(v))
          const pos=choose(corners.length && range(2)?corners:options)
          putDisk(s,pos,2); history.push(coord(pos,4))
        }
        if(legalDisks(s.g,1).length) break
        if(!options.length || !legalDisks(s.g,2).length){
          const a=disks(s.g,1), b=disks(s.g,2)
          finish(s,a>b,(a===b?'Ничья.':a>b?'Победа!':'У соперника больше дисков.')+' Светлых '+a+', тёмных '+b+'.')
          return true
        }
      }
      s.msg=history.length?'Соперник ходит на '+history.join(', ')+'. Твоя очередь.':'Соперник пропускает. Снова твой ход.'
      return true
    }
  })

  // The centre of each small box is at an odd row and odd column.
  const centres=[6,8,16,18]
  const border=i=>[i-5,i+1,i+5,i-1]
  const isEdge=i=>i>=0 && i<25 && i%2===1
  const edges=s=>seq(25).filter(i=>isEdge(i) && !s.g[i])
  function boxesCompleted(s,i){
    return centres.filter(c=>!s.g[c] && border(c).includes(i) && border(c).every(j=>s.g[j] || j===i))
  }
  function drawEdge(s,i,who){
    const done=boxesCompleted(s,i)
    s.g[i]=who; s.last=i
    for(const c of done) s.g[c]=who
    return done.length
  }
  const countBoxes=(s,who)=>centres.filter(c=>s.g[c]===who).length
  game('boxes',1,{
    goal:'Замкни больше квадратов, чем соперник.',
    how:'Верный ответ даёт один ход. Выбери промежуток между точками, чтобы провести линию. Четвёртая сторона приносит квадрат и сразу ещё один ход. Компьютер играет по тем же правилам.',
    create(){return {g:filled(25),last:-1,msg:'Выбирай перемычки между точками. Ты играешь за зелёных.'}},
    view(s){
      return label('Ты · '+countBoxes(s,1)+'  /  Соперник · '+countBoxes(s,2))+
        panel(5,25,i=>{
          const v=s.g[i], color=v===1?'lime':'rose'
          if(centres.includes(i)) return square(s,5,i,v===1?'Я':v===2?'К':'',v===1?'Твой квадрат':v===2?'Квадрат компьютера':'Пустой квадрат',v?color:'gap')
          if(!isEdge(i)) return square(s,5,i,'•','Точка','dot')
          const vertical=Math.floor(i/5)%2===1
          return square(s,5,i,v?(vertical?'┃':'━'):(vertical?'┊':'┄'),
            v?(v===1?'Твоя линия':'Линия компьютера'):(vertical?'Провести вертикаль':'Провести горизонталь'),
            (v?color:'sky')+(s.last===i?' on':''),!v)
        },'tight')
    },
    play(s,i){
      if(!isEdge(i) || s.g[i]) return false
      s.moves--
      const score=drawEdge(s,i,1)
      let botScore=0
      if(!score){
        while(edges(s).length){
          const options=edges(s)
          const close=options.filter(j=>boxesCompleted(s,j).length)
          const added=drawEdge(s,choose(close.length?close:options),2)
          botScore+=added
          if(!added) break
        }
      }
      if(!edges(s).length){
        const a=countBoxes(s,1), b=countBoxes(s,2)
        finish(s,a>b,(a===b?'Ничья.':a>b?'Твоя победа!':'У компьютера больше квадратов.')+' Твои квадраты — '+a+', у компьютера — '+b+'.')
      } else if(score) {
        s.moves++
        s.msg='Замкнуто квадратов — '+score+'. Поставь ещё одну линию бесплатно.'
      } else s.msg=botScore?'Компьютер получил квадратов — '+botScore+'. Твоя очередь.':'Компьютер провёл линию. Твой ход.'
      return true
    }
  })
// Place apples only on reachable cells. The path can avoid the entire current body.
  function nextApple(body){
    const queue=[body[0]], distance=filled(25,-1)
    distance[body[0]]=0
    for(let p=0;p<queue.length;p++){
      const v=queue[p]
      for(const i of around(v,5)){
        if(body.includes(i) || distance[i]>=0) continue
        distance[i]=distance[v]+1
        queue.push(i)
      }
    }
    const good=queue.filter(i=>distance[i]>=3 && distance[i]<=5)
    return choose(good.length?good:queue.slice(1))??-1
  }
  function snakeCan(s,d){
    if(d<0 || d>3) return false
    const dest=step(s.body[0],dirs[d],5)
    // The last cell is vacated on a normal move.
    return dest>=0 && !s.body.slice(0,-1).includes(dest)
  }
  const arrows=['→','↓','←','↑']
  const commands=['Вправо','Вниз','Влево','Вверх']
  game('snake',3,{
    goal:'Собери три яблока и сохрани хвост.',
    how:'Один верный ответ даёт три шага. Нажимай стрелки или соседние клетки, чтобы вести змейку к яблоку. После каждого яблока хвост вырастет. Не загоняй змейку в тупик.',
    create(){
      const body=[12,11,10]
      return {body,fruit:nextApple(body),eaten:0,msg:'Доберись до первого яблока.'}
    },
    view(s){
      const head=s.body[0]
      return label('Яблоки · '+s.eaten+' из 3')+
        panel(5,25,i=>{
          const key=dirs.slice(0,4).findIndex(d=>step(head,d,5)===i)
          const can=snakeCan(s,key), apple=s.fruit===i, tail=s.body.includes(i)
          const txt=head===i?icon('head'):apple?icon('apple'):tail?'●':can?'·':''
          return cell(String(can?key:9),txt,coord(i,5)+'. '+(head===i?'Голова змейки':apple?'Яблоко':tail?'Хвост':can?commands[key]:'Пусто'),
            head===i?'lime on':apple?'sun':tail?'lime':can?'sky':'',disabled(s)||!can)
        },'tight')+
        board(4,[2,3,1,0].map(d=>cell(String(d),arrows[d],commands[d],'sky',disabled(s)||!snakeCan(s,d))).join(''),'wide')
    },
    play(s,d){
      if(!snakeCan(s,d)) return false
      const dest=step(s.body[0],dirs[d],5)
      s.moves--; s.body.unshift(dest)
      if(dest===s.fruit){
        s.eaten++
        if(s.eaten===3){
          s.fruit=-1
          finish(s,true,'Три яблока собраны. Змейка сыта!')
          return true
        }
        s.fruit=nextApple(s.body)
        s.msg='Яблоко съедено! Следующее в клетке '+(s.fruit>=0?coord(s.fruit,5):'')+'.'
      } else {
        s.body.pop()
        s.msg='Змейка в клетке '+coord(dest,5)+'. Яблоко в клетке '+coord(s.fruit,5)+'.'
      }
      if(s.fruit<0 || !seq(4).some(i=>snakeCan(s,i))) finish(s,false,'Змейка замкнула путь. В следующий раз оставь ей выход.')
      return true
    }
  })

  function makeSum(){
    // A random symmetry of a snake path contains a guaranteed six-cell route.
    let path=[0,1,2,3,7,6,5,4,8,9,10,11,15,14,13,12]
    for(let turns=range(4);turns;turns--) path=path.map(i=>4*(i%4)+3-Math.floor(i/4))
    if(range(2)) path=path.map(i=>4*Math.floor(i/4)+3-i%4)
    const start=range(11)
    const values=seq(16).map(()=>1+range(6))
    const sum=shuffled(seq(3).flatMap(()=>{const v=1+range(6);return [v,7-v]}))
    for(let i=0;i<6;i++) values[path[start+i]]=sum[i]
    return values
  }
  const sumNow=s=>s.path.reduce((total,i)=>total+s.values[i],0)
  function sumCan(s,i){
    const last=s.path[s.path.length-1]
    if(i>=16) return false
    if(last===i || last===undefined) return true
    return !s.path.includes(i) && apart(i,last,4)===1 && s.path.length<6
  }
  game('sum',2,{
    goal:'Собери ровно 21 из шести соседних чисел.',
    how:'Верный ответ даёт два шага. Начни с любого числа, затем выбирай соседей по стороне без повторов. Сумма шести чисел должна быть ровно 21. Нажми последнюю клетку ещё раз, чтобы вернуться назад.',
    create(){return {values:makeSum(),path:[],msg:'Найди цепочку из шести клеток на сумму 21.'}},
    view(s){
      return label('Сумма · '+sumNow(s)+' из 21   /   Клетки · '+s.path.length+' из 6')+
        panel(4,16,i=>{
          const index=s.path.indexOf(i), last=index>=0 && index===s.path.length-1
          return square(s,4,i,String(s.values[i]),'Число '+s.values[i]+(last?'. Убрать последний шаг':index>=0?'. Шаг '+(index+1):''),
            last?'sun on':index>=0?'lime':sumCan(s,i)?'sky':'fade',sumCan(s,i))
        })+hint(s.path.length?s.path.map(i=>s.values[i]).join(' + ')+' = '+sumNow(s):'Начало может быть в любой клетке.')
    },
    play(s,i){
      if(!sumCan(s,i)) return false
      if(s.path[s.path.length-1]===i){
        s.path.pop()
        s.msg='Шаг отменён. Выбери другой путь.'
        return true
      }
      s.moves--; s.path.push(i)
      const needed=21-sumNow(s), left=6-s.path.length
      if(!left && needed===0) finish(s,true,'Шесть клеток дают ровно 21. Готово!')
      else if(needed<left || needed>6*left || !around(i,4).some(j=>sumCan(s,j))) {
        s.msg='Этот путь не даёт 21. Нажми последнюю клетку, чтобы отступить.'
      } else s.msg='Осталось набрать '+needed+'. Свободных мест в цепочке — '+left+'.'
      return true
    }
  })

  const colorClass=['sky','sun','plum','rose','lime']
  const colorName=['голубой','жёлтый','фиолетовый','красный','зелёный']
  const chips = [1,2,3,4,5]
  function clue(code,guess){
    const exact=guess.filter((x,i)=>code[i]===x).length
    const other=guess.filter(x=>code.includes(x)).length-exact
    return {exact,other}
  }
  game('master',1,{
    goal:'Разгадай порядок трёх разных цветов.',
    how:'Верный ответ открывает одну попытку. Выбери три разные цифры в нужном порядке для автоматической проверки. Первое число подсказки показывает точные места, второе — угаданные цвета на чужих местах. Пока ряд не готов, нажми выбранную цифру ещё раз, чтобы снять её.',
    create(){return {code:shuffled(chips).slice(0,3),row:[],tried:[],msg:'Выбери три цифры от 1 до 5 без повторов.'}},
    view(s){
      const blocked=x=>s.row.length===2 && s.tried.some(t=>t.guess.join('')===s.row.join('')+x)
      return label('Комбинация · '+[0,1,2].map(i=>s.row[i]||'—').join('  '))+
        panel(5,5,i=>cell(String(i+1),String(i+1),String(i+1)+', '+colorName[i]+(s.row.includes(i+1)?', выбрано':''),
          colorClass[i]+(s.row.includes(i+1)?' on':''),disabled(s)||blocked(i+1)))+
        (s.tried.length?hint('Комбинация · На месте · В другом месте')+
        s.tried.slice().reverse().map(t=>'<div><b>'+h(t.guess.join(' '))+'</b>　 ·　'+t.exact+'　 ·　'+t.other+'</div>').join(''):'')
    },
    play(s,x){
      if(!chips.includes(x)) return false
      if(s.row.includes(x)){
        s.row.splice(s.row.indexOf(x),1)
        s.msg='Выбор снят. Дополни комбинацию.'
        return true
      }
      const guess=s.row.concat(x)
      if(guess.length<3){
        s.row=guess
        s.msg='Выбери ещё '+(3-guess.length)+(guess.length===1?' цифры.':' цифру. Проверенные ряды исключены.')
        return true
      }
      if(s.tried.some(t=>t.guess.join('')===guess.join(''))) return false
      const {exact,other}=clue(s.code,guess)
      s.moves--; s.tried.push({guess,exact,other}); s.row=[]
      if(exact===3){
        s.row=guess
        finish(s,true,'Порядок угадан. Код '+guess.join(' ')+'.')
      } else s.msg='На своих местах — '+exact+'. На других местах — '+other+'.'
      return true
    }
  })
}

{
  // A round's school questions grant turns. The game state holds no account data.
  const seq = n => Array.from({length:n}, (_,i) => i)
  const rnd = n => Math.floor(Math.random()*n)
  const pick = a => a[rnd(a.length)]
  const fill = (n,v=0) => Array(n).fill(v)
  const shuffled = (input,cycle=false) => {
    const a=input.slice()
    for(let i=a.length-1; i>0; i--){
      const j=rnd(cycle ? i : i+1), x=a[i]
      a[i]=a[j]; a[j]=x
    }
    return a
  }
  const symbol = (i,n) => 'АБВГД'[i%n]+(1+Math.floor(i/n))
  const frozen = s => s.won || s.lost || s.moves<=0
  const button = (s,i,html,label,cl='',disabled=false) => cell(String(i),html,label,cl,disabled||frozen(s))
  const panel = (n,items,draw,cl='') => board(n,items.map(draw).join(''),cl)
  const hint = text => '<p class="tgb-caption">'+h(text)+'</p>'
  const svg = (w,b,body,cl='tgb-symbol') => '<svg aria-hidden="true" class="'+cl+'" viewBox="0 0 '+w+' '+b+'" xmlns="http://www.w3.org/2000/svg" fill="none" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg>'
  const ink='#2d244c', blue='#1899dc', gold='#ffd65a', berry='#ff487f'
  const line = (path,color,width) => '<path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"/>'
  const dot = (x,y,r,color) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>'
  function finish(s,won,text){
    s.won=won
    s.lost=!won
    s.msg=text
  }
  function checkEnd(s){
    if(!s.won && !s.lost && s.last && !s.moves)
      finish(s,false,'Ходы закончились. '+s.result)
  }
  function register(name,turns,def){
    const game={
      goal:def.goal,how:def.how,
      create(topic){
        return Object.assign({moves:0,won:false,lost:false,last:false,result:'Попробуй снова в следующей партии.'},def.init(topic||{}))
      },
      answer(s,hit,n){
        if(s.lost||s.won||s.last)return
        if(hit)s.moves+=turns
        if(n===10)s.last=true
        checkEnd(s)
      },
      view:def.view,
      move(s,key,elapsedMs){
        if(frozen(s)||typeof key!=='string'||!/^(?:0|[1-9]\d?)$/.test(key))return false
        if(def.play(s,Number(key),elapsedMs)!==true)return false
        checkEnd(s)
        return true
      }
    }
    if(def.position)game.position=def.position
    boards[name]=game
  }

  // Sattolo's shuffle gives a single cycle of length 8, hence exactly seven optimal swaps.
  function puzzleProgress(a){
    return a.reduce((n,x,i)=>n+Number(i===x),0)
  }
  register('puzzle',1,{
    goal:'Восстанови рисунок своей темы.',
    how:'Верный ответ даёт один обмен. Выбери два фрагмента подряд, чтобы поменять их местами. Сравнивай с образцом сверху. Фрагменты на своих местах закрепляются.',
    init(topic){
      const image=picture(topic)
      return {image,pieces:shuffled(seq(8),true),sel:-1,msg:'Выбери фрагмент, потом укажи его место.',result:'Чтобы успеть за семь обменов, каждый раз ставь один фрагмент на место.'}
    },
    view(s){
      if(s.won)return '<div class="tgb-finished">'+s.image+'</div>'
      const preview='<div class="tgb-preview">'+s.image+'</div>'
      const html=panel(4,s.pieces,(p,i)=>{
        const fixed=p===i
        const box=(p%4*80)+' '+(p<4?0:80)+' 80 80'
        // Keep all coordinates in the supplied topic artwork. Only change the viewport.
        const image=s.image.replace(/^<svg\b[^>]*>/i,'<svg class="tgb-piece" aria-hidden="true" viewBox="'+box+'" xmlns="http://www.w3.org/2000/svg">')
        const title='Место '+symbol(i,4)+'. Фрагмент для '+symbol(p,4)+(fixed?', закреплён':s.sel===i?', выбран':'')
        const cls=fixed?'tgb-fixed':s.sel===i?'on tgb-picked':''
        return button(s,i,image,title,cls,fixed)
      },'tight tgb-puzzle')
      return preview+html+hint('На месте '+puzzleProgress(s.pieces)+' из 8')
    },
    play(s,i){
      if(i>=8||i===s.pieces[i])return false
      const j=s.sel
      if(j===i||j<0){
        s.sel=j===i?-1:i
        s.msg=s.sel<0?'Выбор отменён.':'Теперь выбери второй фрагмент.'
        return true
      }
      const held=s.pieces[j]
      s.pieces[j]=s.pieces[i];s.pieces[i]=held
      s.moves--;s.sel=-1
      const correct=puzzleProgress(s.pieces)
      if(correct===8)finish(s,true,'Все восемь фрагментов на месте!')
      else s.msg=correct?'Закреплено фрагментов — '+correct+' из 8.':'Попробуй совместить края рисунка с образцом.'
      return true
    }
  })

  // Disks are stored from bottom to top on each peg.
  const canStack = (s,i) => {
    if(s.sel===i)return true
    const a=s.pegs[i]
    if(s.sel<0)return !!a.length
    const from=s.pegs[s.sel]
    return !a.length || a[a.length-1]>from[from.length-1]
  }
  register('hanoi',1,{
    goal:'Перенеси пирамиду на третью стойку.',
    how:'За верный ответ перенеси один верхний диск. Нажми сначала на стойку с диском, затем на свободное место или на больший диск. Всю пирамиду можно перенести за семь ходов.',
    init(){
      return {pegs:[[3,2,1],[],[]],sel:-1,steps:0,msg:'Цель — стойка 3. Начни с малого диска.',result:'Попробуй сначала перенести малый диск на третью стойку.'}
    },
    view(s){
      return panel(3,s.pegs,(a,i)=>{
        const selected=i===s.sel
        const stack=a.map((d,j)=>{
          const y=63-17*j-(selected&&j===a.length-1?8:0)
          const w=17+d*19
          return '<rect x="'+(45-w/2)+'" y="'+y+'" width="'+w+'" height="15" rx="7" stroke="'+ink+'" stroke-width="2" fill="'+[null,gold,'#6bd7fe',berry][d]+'"/><text x="45" y="'+(y+12)+'" text-anchor="middle" font-weight="800" font-size="13" fill="'+ink+'">'+d+'</text>'
        }).join('')
        const graphic=svg(90,90,line('M45 79V14','#9b91b1',6)+line('M7 81H83',ink,5)+stack)
        const label='Стойка '+(i+1)+(a.length?', диски снизу вверх '+a.join(', '):', свободна')+(selected?', выбрана':'')
        return button(s,i,graphic,label,selected?'on sun':i===2?'lime':'',!canStack(s,i))
      },'tgb-hanoi')+hint('1  →  2  →  3  ·  Переносов '+s.steps)
    },
    play(s,i){
      if(i>2||!canStack(s,i))return false
      if(s.sel===i||s.sel<0){
        s.sel=s.sel===i?-1:i
        s.msg=s.sel<0?'Выбери стойку.':'Выбери, куда перенести верхний диск.'
        return true
      }
      const disk=s.pegs[s.sel].pop()
      s.pegs[i].push(disk);s.moves--;s.steps++;s.sel=-1
      if(s.pegs[2].length===3)finish(s,true,'Пирамида собрана. Переносов — '+s.steps+'!')
      else s.msg='Диск '+disk+' теперь на стойке '+(i+1)+'.'
      return true
    }
  })
// Port order is east, south, west, north. The same geometry drives both tracing and painting.
  const exits=[[60,30],[30,60],[0,30],[30,0]]
  const ports=['вправо','вниз','влево','вверх']
  const turn = mask => ((mask<<1)&15)|(mask>>3)
  function direction(a,b,n){
    if(a%n===b%n)return b>a?1:3
    return b>a?0:2
  }
  function stepFrom(i,d,n){
    if((d===0&&i%n===n-1)||(d===2&&i%n===0))return -1
    return i+[1,n,-1,-n][d]
  }
  function mirrorRoute(input,n){
    let a=input.slice()
    if(rnd(2))a=a.map(i=>(n-1-Math.floor(i/n))*n+i%n)
    if(rnd(2))a=a.map(i=>i+n-1-2*(i%n)).reverse()
    return a
  }
  function fields(route,n){
    return {start:Math.floor(route[0]/n)*n,end:Math.floor(route[route.length-1]/n)*n+n-1}
  }
  function atBends(route,n,fn){
    route.forEach((i,j)=>{
      const enter=j?direction(route[j-1],i,n):0
      const leave=j+1<route.length?direction(i,route[j+1],n):0
      fn(i,enter,leave)
    })
  }
  function trace(s,n,laser){
    let i=s.start,d=0,count=0
    const path=fill(n*n), seen=fill(n*n)
    while(i>=0&&i<n*n){
      const inBit=1<<(d^2)
      if(seen[i]&inBit)break
      seen[i]|=inBit
      const tile=s.tiles[i]
      if(laser){
        if(tile){
          if(!path[i])count++
          d^=tile
        }
      }else{
        if(!(tile&inBit))break
        count++
        d=seq(4).find(j=>tile&(1<<j)&&((1<<j)!==inBit))
      }
      path[i]|=inBit|(1<<d)
      if(i===s.end&&d===0)return {path,count,connected:true}
      i=stepFrom(i,d,n)
    }
    return {path,count,connected:false}
  }
  const legs = bits => exits.map(([x,y],j)=>bits&(1<<j)?'M30 30L'+x+' '+y:'').join('')
  function portSigns(s,i){
    const start=i===s.start, end=i===s.end
    if(!start&&!end)return ''
    return '<path d="'+(start?'M1 19L15 30 1 41Z':'M44 19L58 30 44 41Z')+'" fill="'+(start?blue:gold)+'" stroke="'+ink+'" stroke-width="2.5"/>'
  }
  const edgeName = (s,i) => i===s.start?', вход слева':i===s.end?', выход справа':''
  const origin = (s,n) => 'Вход слева у '+symbol(s.start,n)+' · Выход справа у '+symbol(s.end,n)
  register('bridge',1,{
    goal:'Проведи воду через все девять труб.',
    how:'Верный ответ даёт один поворот трубы по часовой стрелке. Начни у синей стрелки слева и соедини все трубы в единый путь до жёлтой стрелки справа. Вода подсветит уже пройденный участок.',
    init(){
      const route=mirrorRoute(pick([[0,1,2,5,4,3,6,7,8],[0,3,6,7,4,1,2,5,8],[0,1,4,3,6,7,8,5,2],[0,3,6,7,8,5,4,1,2]]),3)
      const tiles=fill(9), bag=[]
      atBends(route,3,(i,enter,leave)=>{
        tiles[i]=(1<<(enter^2))|(1<<leave)
        bag.push(i)
        if(enter!==leave)bag.push(i,i)
      })
      for(const i of shuffled(bag).slice(0,7+rnd(3)))tiles[i]=turn(turn(turn(tiles[i])))
      return {...fields(route,3),tiles,msg:'Нажми на трубу, чтобы повернуть её.',result:'В следующий раз оставь вход и выход открытыми наружу.'}
    },
    view(s){
      const t=trace(s,3,false)
      const tiles=panel(3,s.tiles,(mask,i)=>{
        const wet=!!t.path[i], d=legs(mask)
        const pipe=line(d,ink,25)+line(d,wet?'#7cdcff':'#f6f2e6',18)+line(d,wet?blue:'#d3cbe2',6)+
          dot(30,30,7,wet?blue:'#c5bfd6')+portSigns(s,i)
        const desc=ports.filter((_,j)=>mask&(1<<j)).join(' и ')
        return button(s,i,svg(60,60,pipe),symbol(i,3)+'. Труба '+desc+edgeName(s,i)+(wet?', с водой':''),wet?'sky':'')
      },'tight tgb-track')
      return hint(origin(s,3))+tiles+hint('Вода в трубах · '+t.count+' из 9')
    },
    play(s,i){
      if(i>=9)return false
      s.tiles[i]=turn(s.tiles[i]);s.moves--
      const t=trace(s,3,false)
      if(t.connected&&t.count===9)finish(s,true,'Все девять труб соединены. Вода дошла до выхода!')
      else if(t.connected)s.msg='Вода у выхода. Включи в путь и оставшиеся трубы.'
      else if(t.count===9)s.msg='Осталось направить последнюю трубу вправо.'
      else s.msg=t.count?'Вода прошла труб — '+t.count+' из 9.':'Проверь вход у синей стрелки.'
      return true
    }
  })
  register('laser',1,{
    goal:'Направь луч через все зеркала к приёмнику.',
    how:'За верный ответ поверни одно зеркало. Луч входит слева по синей стрелке и отражается под прямым углом. Зажги все зеркала одновременно и выведи луч к жёлтой стрелке справа.',
    init(){
      // Each polyline is reversible. Empty cells may carry two perpendicular rays.
      const route=mirrorRoute(pick([[5,15,17,2,4,14],[11,21,24,9,7,2,3,18],[0,20,22,12,11,6,9,19],[16,6,8,23,20,0,4,14]]),5)
      const tiles=fill(25)
      atBends(route,5,(i,enter,leave)=>{tiles[i]=enter^leave})
      for(const i of shuffled(route).slice(0,6+rnd(route.length-5)))tiles[i]^=2
      return {...fields(route,5),tiles,total:route.length,msg:'Проверь, куда смотрит первое зеркало.',result:'Проследи путь от входа и от выхода навстречу.'}
    },
    view(s){
      const t=trace(s,5,true)
      const tiles=panel(5,s.tiles,(m,i)=>{
        const beam=legs(t.path[i]), mirror=m===1?'M11 11L49 49':'M11 49L49 11'
        const body=(beam?line(beam,'#fff0a0',11)+line(beam,berry,5):dot(30,30,3,'#b1a7cb'))+
          (m?line(mirror,ink,11)+line(mirror,'#e5fcff',5):'')+portSigns(s,i)
        const desc=m===1?'Зеркало сверху слева вниз направо':m?'Зеркало снизу слева вверх направо':'Свободная клетка'
        return button(s,i,svg(60,60,body),symbol(i,5)+'. '+desc+edgeName(s,i)+(beam?', луч проходит':''),m?(beam?'lime':'sky'):'fade',!m)
      },'tight tgb-track')
      return hint(origin(s,5))+tiles+hint('Зеркала на пути луча · '+t.count+' из '+s.total)
    },
    play(s,i){
      if(!s.tiles[i])return false
      s.tiles[i]^=2;s.moves--
      const t=trace(s,5,true)
      if(t.connected&&t.count===s.total)finish(s,true,'Луч отразился от всех зеркал и попал в приёмник!')
      else s.msg=t.connected?'Приёмник горит. Осталось включить все зеркала в маршрут.':t.count===s.total?'Все зеркала светятся. Проверь направление у выхода.':'На пути луча зеркал — '+t.count+' из '+s.total+'.'
      return true
    }
  })
// The same cell check controls legality and the visible coverage dots.
  function threat(a,i){
    return a.some((v,j)=>v && (i%4===j%4 || (i>>2)===(j>>2) || Math.abs((i>>2)-(j>>2))===Math.abs(i%4-j%4)))
  }
  const queen = svg(54,54,
    '<path d="M11 16L19 25L27 10L35 25L43 16L38 37H16Z" fill="'+gold+'" stroke="'+ink+'" stroke-width="3"/>'+
    line('M16 38H38M13 44H41',ink,4)+dot(11,15,4,ink)+dot(27,9,4,ink)+dot(43,15,4,ink)+dot(27,29,3,berry))
  register('queens',1,{
    goal:'Поставь четырёх ферзей без взаимных атак.',
    how:'Верный ответ даёт одну установку ферзя. Ферзь атакует свой ряд, столбец и обе диагонали. Точки показывают занятые линии. Нажми на ферзя ещё раз, чтобы снять его без траты хода.',
    init(){
      return {queens:fill(16),msg:'Выбери свободное поле.',result:'Попробуй начать с одной из двух средних клеток верхнего ряда.'}
    },
    view(s){
      const count=s.queens.filter(Boolean).length
      return panel(4,s.queens,(q,i)=>{
        const attacked=!q && threat(s.queens,i)
        const cls=q?'sun':((i%4+(i>>2))%2===0?'':'sky')
        return button(s,i,q?queen:attacked?svg(54,54,dot(27,27,5,'#8878ae')):'',
          symbol(i,4)+'. '+(q?'Снять ферзя':attacked?'Под атакой':'Поставить ферзя'),cls,attacked)
      },'tight tgb-queens')+hint('Ферзей на поле · '+count+' из 4')
    },
    play(s,i){
      if(i>=16)return false
      if(s.queens[i]){
        s.queens[i]=0;s.msg='Ферзь снят. Попробуй другую клетку.'
        return true
      }
      if(threat(s.queens,i))return false
      s.moves--;s.queens[i]=1
      const count=s.queens.filter(Boolean).length
      if(count===4)finish(s,true,'Четыре ферзя на доске, ни один не атакует другого!')
      else s.msg=s.queens.some((v,j)=>!v&&!threat(s.queens,j))?'Свободны клетки без точек.':'Все клетки под атакой. Сними одного из ферзей.'
      return true
    }
  })

  const paintColors=['','#65ccff','#ffbd45','#ef88bd']
  const paintNames=['','Голубой круг','Жёлтый ромб','Розовый квадрат']
  function glass(color,locked,collision){
    const f=color?paintColors[color]:'#f6f3ff'
    const outline='<path d="M5 22L22 5H38L55 22V38L38 55H22L5 38Z" fill="'+f+'" stroke="'+ink+'" stroke-width="2"/>'
    const facets=line('M5 22L16 24 22 5M38 5L44 24 55 22M5 38L16 36 22 55M55 38L44 36 38 55',ink,1.5)
    const mark=color===1?dot(30,30,13,'white'):color===2?'<path d="M30 11L49 30 30 49 11 30Z" fill="white"/>':color===3?'<rect x="16" y="16" width="28" height="28" rx="3" fill="white"/>':''
    const value=color?'<text x="30" y="37" font-size="20" fill="'+ink+'" font-weight="850" text-anchor="middle">'+color+'</text>':''
    const lock=locked?dot(48,47,10,ink)+line('M44 47V44a4 4 0 0 1 8 0v3','white',2)+'<rect x="43" y="46" width="10" height="7" fill="white" rx="2"/>':''
    const error=collision?dot(49,11,10,'#b3203e')+line('M49 6v5M49 15v.2','white',3):''
    return svg(60,60,outline+facets+mark+value+lock+error)
  }
  const clashes = (a,i) => !!a[i]&&seq(4).some(d=>a[stepFrom(i,d,3)]===a[i])
  const paletteKeys = (s,n,draw,desc) => panel(n,seq(n),(i)=>{
    const k=i+1
    return button(s,20+k,draw(k),desc(k)+(s.color===k?', выбран':''),s.color===k?'sun on':'',s.color===k)
  },'wide tgb-tools')
  register('paint',1,{
    goal:'Собери витраж без соседей одного цвета.',
    how:'Верный ответ даёт одну покраску. Выбери цвет, затем стёклышко без замка. У соседей с общей стороной цвета должны различаться, а по диагонали могут совпадать. Повторная покраска стоит ход.',
    init(){
      const order=shuffled([1,2,3]), down=1+rnd(2)
      const solution=seq(9).map(i=>order[(Math.floor(i/3)*down+i%3)%3])
      const fixed=shuffled(seq(9)).slice(0,2)
      return {a:solution.map((v,i)=>fixed.includes(i)?v:0),fixed,color:order[0],msg:'Замок отмечает готовые стёкла. Выбери цвет снизу.',result:'Для проверки смотри только вверх, вниз, влево и вправо.'}
    },
    view(s){
      const html=panel(3,s.a,(v,i)=>{
        const bad=clashes(s.a,i), locked=s.fixed.includes(i)
        return button(s,i,glass(v,locked,bad),symbol(i,3)+'. '+(v?paintNames[v]:'Без цвета')+(locked?', закреплено':'')+(bad?', конфликт':''),
          bad?'rose':'',locked||s.color===v)
      },'tight tgb-paint')
      return html+paletteKeys(s,3,k=>glass(k,false,false),k=>paintNames[k])+hint('Выбрано · '+paintNames[s.color])
    },
    play(s,i){
      if(i>=21&&i<=23){
        if(s.color===i-20)return false
        s.color=i-20;s.msg='Теперь выбери стёклышко.'
        return true
      }
      if(i>=9||s.fixed.includes(i)||s.a[i]===s.color)return false
      s.moves--;s.a[i]=s.color
      const bad=s.a.some((_,j)=>clashes(s.a,j))
      if(!bad&&s.a.every(Boolean))finish(s,true,'Витраж готов. Все соседние стёкла разных цветов!')
      else s.msg=bad?'Соседние цвета совпали. Посмотри на значки с восклицательным знаком.':'Закрашено стёкол — '+s.a.filter(Boolean).length+' из 9.'
      return true
    }
  })

  // The solver is used only during creation to reject underdetermined clue sets.
  function sudokuPeer(i,j){
    return i%4===j%4 || (i>>2)===(j>>2) || (i&10)===(j&10)
  }
  function repeats(a,i,k){
    return a.some((v,j)=>i!==j&&v===k&&sudokuPeer(i,j))
  }
  function solutions(a){
    const i=a.indexOf(0)
    if(i<0)return 1
    let count=0
    for(let n=1;n<=4&&count<2;n++){
      if(repeats(a,i,n))continue
      a[i]=n;count+=solutions(a);a[i]=0
    }
    return count
  }
  function sudokuStart(){
    const permute=()=>shuffled([0,2]).flatMap(i=>shuffled([i,i+1]))
    const rows=permute(), cols=permute(), digits=shuffled([1,2,3,4])
    const clues=seq(16).map(i=>{
      const y=rows[i>>2],x=cols[i%4]
      return digits[(2*y+(y>>1)+x)%4]
    })
    for(const i of shuffled(seq(16))){
      if(clues.filter(Boolean).length===8)break
      const prev=clues[i];clues[i]=0
      if(solutions(clues)!==1)clues[i]=prev
    }
    return clues
  }
  register('sudoku',1,{
    goal:'Собери в каждой строке, столбце и блоке числа 1–4.',
    how:'Верный ответ даёт одну запись. Выбери цифру под полем и поставь её в светлую клетку. В строке, столбце и квадрате 2 × 2 цифры не повторяются. Своё число можно заменить за ход.',
    init(){
      const clues=sudokuStart()
      return {clues,a:clues.slice(),color:1,msg:'Начни со строки или блока с одним пропуском.',result:'Проверь строки, столбцы и отдельные квадраты 2 × 2.'}
    },
    view(s){
      const html=panel(4,s.a,(v,i)=>{
        const fixed=!!s.clues[i], bad=!!v && repeats(s.a,i,v)
        const cl=(bad?'rose':fixed?'plum':v?'lime':'')+(i%4===1?' tgb-divider-v':'')+((i>>2)===1?' tgb-divider-h':'')
        return button(s,i,v?h(v):'',symbol(i,4)+'. '+(v||'Пусто')+(fixed?', дано':'')+(bad?', повтор':''),
          cl,fixed||s.color===v)
      },'tight tgb-sudoku')
      return html+paletteKeys(s,4,k=>h(k),k=>'Цифра '+k)+hint('Выбрана цифра '+s.color)
    },
    play(s,i){
      if(i>=21&&i<=24){
        if(s.color===i-20)return false
        s.color=i-20;s.msg='Выбери поле для цифры '+s.color+'.'
        return true
      }
      if(i>=16||s.clues[i]||s.a[i]===s.color)return false
      s.a[i]=s.color;s.moves--
      const bad=s.a.some((v,j)=>v&&repeats(s.a,j,v))
      if(!bad&&s.a.every(Boolean))finish(s,true,'В каждом ряду, столбце и блоке есть все четыре цифры!')
      else s.msg=bad?'Есть повтор. Проверь выделенные поля.':'Осталось пустых клеток — '+s.a.filter(v=>!v).length+'.'
      return true
    }
  })
// Pick full words. A subject name covers formula-only titles and excessively long words.
  function topicWord(topic){
    const excluded=['профиль','база','уровень','огэ','егэ','для','или','the','with','and','как','что','число','при','формула','через']
    const subjects={math:'МАТЕМАТИКА',physics:'ФИЗИКА',cs:'ИНФОРМАТИКА',ru:'РУССКИЙ',en:'ENGLISH',zh:'КИТАЙСКИЙ',social:'ОБЩЕСТВО',history:'ИСТОРИЯ'}
    for(const src of [topic.title,topic.art]){
      const words=(String(src||'').normalize('NFC').match(/\p{L}+/gu)||[])
        .filter(w=>!excluded.includes(w.toLowerCase()))
        .map(w=>w.toUpperCase()).filter(w=>Array.from(w).length>=3&&Array.from(w).length<=12&&new Set(w).size>=2)
      if(words.length){
        const longer=words.filter(w=>Array.from(w).length>=5)
        return {word:pick(longer.length?longer:words),source:src===topic.title?'заголовка':'иллюстрации'}
      }
    }
    return {word:subjects[topic.subject]||'УРОК',source:'названия предмета'}
  }
  register('word',2,{
    goal:'Верни буквы слова в правильном порядке.',
    how:'За верный ответ выбери две буквы по очереди. Собирай слово темы слева направо. Ошибка расходует один выбор, но буква остаётся в наборе.',
    init(topic){
      const {word,source}=topicWord(topic)
      const letters=shuffled(Array.from(word))
      if(letters.join('')===word){
        const j=letters.findIndex(x=>x!==letters[0]),tmp=letters[0]
        letters[0]=letters[j];letters[j]=tmp
      }
      return {word,source,letters,done:[],misses:0,msg:'Найди первую букву слова из '+source+'.',result:'Загаданное слово — '+word+'.'}
    },
    view(s){
      const target=Array.from(s.word)
      const output=target.map((letter,i)=>'<span class="'+(s.done.length>i?'tgb-found':'')+'">'+(s.done.length>i?h(letter):'·')+'</span>').join('')
      const keys=panel(s.letters.length<=6?Math.max(3,s.letters.length):Math.ceil(s.letters.length/2),s.letters,(letter,i)=>{
        const used=s.done.includes(i)
        return button(s,i,used?'✓':h(letter),used?'Уже выбрана':'Буква '+letter,used?'fade':'sky',used)
      },'tight tgb-letters')
      return hint('Слово из '+s.source)+'<div class="tgb-output">'+output+'</div>'+keys
    },
    play(s,i){
      if(i>=s.letters.length||s.done.includes(i))return false
      const letter=s.letters[i], needed=Array.from(s.word)[s.done.length]
      s.moves--
      if(letter!==needed){
        s.misses++
        s.msg=s.misses>=2?'Подсказка — ищи «'+needed+'».':'Не эта буква. Она ещё пригодится.'
      }else{
        s.done.push(i);s.misses=0
        if(s.done.length===s.letters.length)finish(s,true,'Слово собрано — «'+s.word+'»!')
        else s.msg='Верная буква. Выбери следующую.'
      }
      return true
    }
  })

  const hearts = (hp,max,color) => seq(max).map(i=>'<span class="'+(i<hp?color:'')+'"></span>').join('')
  const health = (name,hp,max,color) => '<div class="tgb-hp"><b>'+h(name)+' '+hp+'/'+max+'</b><div>'+hearts(hp,max,color)+'</div></div>'
  function fighter(x,face,color,strike){
    const body='<g transform="translate('+x+' 0) scale('+face+' 1)">'+
      line('M-13 55L-17 69M12 54L14 69',ink,8)+
      '<rect x="-25" y="26" width="50" height="34" rx="15" fill="'+color+'" stroke="'+ink+'" stroke-width="3"/>'+
      '<rect x="-28" y="8" width="56" height="35" rx="16" fill="#fffef7" stroke="'+ink+'" stroke-width="3"/>'+
      '<rect x="-15" y="17" width="38" height="18" rx="8" fill="'+ink+'"/>'+dot(-3,26,3.5,gold)+dot(13,26,3.5,gold)
    const hand=strike?line('M22 47L42 36',ink,9)+dot(48,33,13,ink)+dot(48,33,10,color):
      '<path d="M18 30L47 30V47L32 61L18 47Z" stroke="'+ink+'" stroke-width="3" fill="'+gold+'"/>'+line('M27 43L31 47L38 38',ink,3)
    return body+hand+'</g>'
  }
  register('duel',1,{
    goal:'Выиграй встречу роботов, сохранив заряд.',
    how:'Верный ответ даёт один ход. Пока робот заряжается, атака снимает у него две единицы. Если робот атакует, щит отражает удар и снимает у него одну единицу. При встречных атаках оба теряют по две.',
    init(){
      const pattern=seq(4).flatMap(()=>shuffled([0,1,1]))
      return {you:5,bot:10,pattern,turn:0,action:-1,msg:'Смотри, что робот готовит для следующего хода.',result:'Удар во время подзарядки робота снимает две единицы без потерь.'}
    },
    view(s){
      const attack=s.pattern[s.turn]===1
      const status='<div class="tgb-health">'+health('Ты',s.you,5,'tgb-blue')+health('Робот',s.bot,10,'tgb-pink')+'</div>'
      const scene=svg(280,78,line('M12 73H268','#b7abcd',4)+fighter(58,1,'#64caff',s.action===0)+fighter(222,-1,'#ff79a2',attack)+
        (attack?line('M147 24L136 42H147L137 58',berry,5):line('M129 39H151M140 28V50','#159773',6)),'tgb-scene')
      const keys=panel(2,['Атака','Щит'],(text,i)=>button(s,i,text,text,i?'sky tiny':'sun tiny'),'wide')
      return status+scene+(s.won||s.lost?'':hint(attack?'Робот готовит атаку':'Робот заряжается'))+keys
    },
    play(s,i){
      if(i>1)return false
      const attack=s.pattern[s.turn++]===1
      s.moves--;s.action=i
      if(i===1){
        if(attack)s.bot--
        s.msg=attack?'Щит отразил атаку. Робот потерял одну единицу.':'Оба сохранили заряд.'
      }else{
        s.bot-=2
        if(attack)s.you-=2
        s.msg=attack?'Встречная атака. Каждый потерял две единицы.':'Точный удар. У робота на две единицы меньше.'
      }
      s.bot=Math.max(s.bot,0);s.you=Math.max(s.you,0)
      if(!s.you)finish(s,false,'Твой заряд закончился. Встреть следующую атаку щитом.')
      else if(!s.bot)finish(s,true,'У робота закончился заряд. Победа!')
      return true
    }
  })

  // A capacity puzzle. Packet order and sizes are visible, independent of classroom rewards.
  function energyBar(score,total,color){
    return '<div class="tgb-gauge">'+hearts(score,total,color)+'</div>'
  }
  register('risk',1,{
    goal:'Перенеси 18 игровых очков в банк.',
    how:'Верный ответ даёт один ход. Добавь пакет в накопитель или перенеси все собранные очки в банк. Накопитель вмещает 12 очков, при переполнении он очистится, а банк сохранится. Игровые очки не меняют баланс монет.',
    init(){
      // Each group of three sums to 9–12, so two groups and two saves always suffice.
      const packs=seq(4).flatMap(()=>shuffled([2+rnd(2),3+rnd(2),4+rnd(2)]))
      return {packs,bank:0,carry:0,msg:'Собери первую порцию и реши, когда сохранить её.',result:'В банк попадают только сохранённые игровые очки.'}
    },
    view(s){
      const large=s.carry+s.packs[0]>12
      const queue='<div class="tgb-queue">'+s.packs.slice(0,4).map((n,i)=>'<span class="'+(i===0?'tgb-next':'')+'">+'+n+'</span>').join('')+'</div>'
      const meters=hint('Банк · '+s.bank+' из 18')+energyBar(s.bank,18,'tgb-blue')+
        hint('Накопитель · '+s.carry+' из 12')+energyBar(s.carry,12,'tgb-gold')
      const keys=board(2,button(s,0,'Взять +'+s.packs[0],'Взять ещё '+s.packs[0],large?'rose tiny':'sun tiny')+
        button(s,1,'В банк','Перенести накопленное в банк','sky tiny',s.carry===0),'wide')
      return meters+queue+hint(large?'Следующий пакет не поместится':'Пакеты идут слева направо')+keys
    },
    play(s,i){
      if(i>1||(i===1&&!s.carry))return false
      s.moves--
      if(i===1){
        s.bank+=s.carry;s.msg='Сохранено игровых очков — '+s.carry+'.';s.carry=0
        if(s.bank>=18)finish(s,true,'Цель достигнута. В банке игровых очков — '+s.bank+'!')
      }else{
        s.carry+=s.packs.shift()
        if(s.carry>12){
          s.carry=0;s.msg='Переполнение. Банк сохранился, накопитель пуст.'
        }else if(s.carry+s.bank>=18)s.msg='Очков хватит на победу. Перенеси их в банк.'
        else s.msg='Свободное место — '+(12-s.carry)+' из 12. Сверь со следующим пакетом.'
      }
      return true
    }
  })

  // elapsedMs comes from the round clock. Rendering never uses a second independent clock.
  function position(s,elapsedMs){
    if(s.won||s.lost)return s.finalX
    const ms=Number.isFinite(elapsedMs)&&elapsedMs>=0?elapsedMs:0
    const phase=((ms+s.phase)%5200)/2600
    return 8+284*(1-Math.abs(1-phase))
  }
  register('target',1,{
    goal:'Поймай мишень шесть раз.',
    how:'За верный ответ получи одну попытку. Нажми «Лови», когда вертикальная метка окажется между краями мишени. После каждого попадания мишень сдвигается. Торопиться не нужно, метка вернётся.',
    position,
    init(){
      return {center:52+rnd(197),radius:34,phase:rnd(5200),hits:0,tries:0,finalX:8,msg:'Подожди, пока метка войдёт в круг.',result:'Нужно шесть попаданий за партию.'}
    },
    view(s){
      const zone=s.center,r=s.radius
      const track='<rect x="7" y="36" width="286" height="28" rx="14" fill="#eadfff" stroke="'+ink+'" stroke-width="2"/>'+
        line('M12 50H288','#8d7bb8',2)+
        dot(zone,50,r,ink)+dot(zone,50,r-2,'#70e3bf')+dot(zone,50,r-10,'#fffbee')+dot(zone,50,r-17,'#43b7a1')+dot(zone,50,8,ink)+
        (s.tries?dot(s.finalX,50,5,berry):'')+
        '<g class="tgb-pointer" transform="translate('+position(s,0)+' 0)">'+
        line('M0 11V89','white',7)+line('M0 11V89',ink,3)+
        '<path d="M-7 5H7L0 19ZM-7 95H7L0 81Z" fill="'+gold+'" stroke="'+ink+'" stroke-width="2"/></g>'
      return hint('Попадания · '+s.hits+' из 6')+svg(300,100,track,'tgb-scene tgb-target')+
        board(1,button(s,0,'Лови','Остановить метку в пределах мишени','sun'),'wide')+
        hint('Попыток использовано · '+s.tries)
    },
    play(s,i,time){
      if(i!==0||!Number.isFinite(time)||time<0)return false
      const x=position(s,time)
      s.finalX=x;s.tries++;s.moves--
      if(Math.abs(x-s.center)<=s.radius){
        s.hits++
        if(s.hits===6)finish(s,true,'Все шесть попаданий на месте!')
        else{
          s.center=pick(seq(197).map(k=>52+k).filter(k=>Math.abs(k-s.center)>68))
          s.msg='Попадание! Лови метку на новом месте.'
        }
      }else s.msg=x<s.center?'Метка была левее круга. Дождись следующего прохода.':'Метка была правее круга. Попробуй ещё раз.'
      return true
    }
  })
}

 const levels=Array.from({length:11},(_,i)=>String(i+1)).concat(['ОГЭ','ЕГЭ'])
 const skills={grammar:'Грамматика',vocabulary:'Лексика',listening:'Аудирование',exam:'Экзаменационные задания',reading:'Чтение и фонетика',speaking:'Общение',writing:'Письмо',data:'Работа с данными'}
 let skill='',extra=false,difficulty='',listen=false,filter='all',lastError='',scrollTopic=0
 const skillSet=t=>t.skills||[]
 const extraTopic=t=>t.id.startsWith('en-extra-')
 const en=t=>t.subject==='en'
 const gradeKey=t=>fmtLevel(t.level)+(en(t)&&t.cefr?' · '+t.cefr:'')
 const subjectBadge=k=>'<span class="tgSymbol tgS-'+k+'" aria-hidden="true">'+catWord[k]+'</span>'
 const levelBadge=t=>'<span class="tgKey">'+h(gradeKey(t))+'</span>'
 const countLabel=n=>words(n,'тема','темы','тем')
 const gameCount=n=>words(n,'игра','игры','игр')
 const primary=n=>'<span class="tgCount">'+fmt(n)+'</span>'
 const currency=(n,star=false)=>'<span class="tgSum"><i aria-hidden="true" class="'+(star?'tgStar':'tgCoin')+'">'+(star?'★':'●')+'</i>'+fmt(n)+'<span class="tgSR">'+(star?' звёзд':' монет')+'</span></span>'
 function portals(id=''){
    if(!id){
       if(schoolSubject==='en')id=extra?'english200':['grammar','vocabulary','listening','exam'].includes(skill)?'english-'+skill:'english'
       if(schoolSubject==='social'&&['ОГЭ','ЕГЭ'].includes(level))id=level==='ЕГЭ'?'social-ege':'social-oge'
    }
    const go=id?'='+encodeURIComponent(id).replaceAll('%7E','~'):''
    return `<div class="tgRow tgPortals"><a class="tgBtn tgMain" href="https://school.tokacrm.ru/#games${go}">Новая школа ↗</a><a class="tgBtn" href="https://linguatoria.ru/#games${go}">Лингватория ↗</a></div>`
 }
 const scaleInfo=()=>`<div class="tgTable" aria-label="Базовые монеты за раунд">${(data?.scale?.amounts||[1,1,1,1,1,1,2,3,4,5,5]).map((n,i)=>'<div><span>'+i*10+'%</span><b>'+n+'</b></div>').join('')}</div>`
 function ruleBook(){
   return `<details class="tgGuide"><summary>Как открыть игру, заработать монеты и получить звёзды</summary>
   <p><b>Повторы.</b> Все 30 игр одной темы используют общую очередь вопросов. Сначала идут новые задания. Когда ты переходишь в другой класс или на экзамен, школа учитывает последние 512 вопросов по предмету. После исчерпания набора задания могут вернуться.</p>
   <p><b>Первый выбор.</b> Один раз за всё время можно бесплатно открыть одну игру в любой теме. Выбери внимательно. Остальные игры открываются отдельно. Доступ к уроку и ДЗ оставляет первый выбор за тобой.</p>
   <p><b>Покупки.</b> Пройди тему на уроке или попроси преподавателя, администратора или руководителя открыть её. После этого можно купить игру навсегда, взять за монеты на 7 дней или обменять 1 звезду на постоянный доступ. Открывает игру и подарок от школы.</p>
   <p><b>Уроки и задания.</b> Прикреплённая игра бесплатна во время урока или до срока сдачи ДЗ. Пройди раунд в каждой игре и нажми «Сдать результат» до дедлайна. Если ДЗ вернули на доработку, пройди новый раунд в каждой игре. Покупка игры не продлевает срок сдачи.</p>
   <p><b>Личная ставка.</b> За принятое ДЗ и посещение урока школа начисляет монеты. За пропуск без уважительной причины и подтверждённый перенос по твоей просьбе снимает их. Баланс может стать отрицательным. Суммы указаны в истории монет. При ставке 0 баланс не меняется.</p>
   <p><b>Звёзды и подарки.</b> За хорошую работу на уроке или выполненное ДЗ учитель может подарить одну или несколько звёзд. Они не сгорают и тратятся только на игры. Подарки покупай за монеты. Значок «Золотая звезда» можно скачать для коллекции. Баланс звёзд при этом сохраняется.</p>
   <p><b>Аудирование.</b> В английском выбери «Аудирование», открой тему и нажми «На слух». Слушать можно несколько раз, в том числе медленнее. После ответа откроется текст. Британская озвучка создана голосом Alice в <a href="https://elevenlabs.io/" target="_blank" rel="noopener noreferrer">ElevenLabs</a>.</p>
   <p><b>Раунд из 10 вопросов.</b> Выбери один ответ на каждый вопрос. Разбор появится сразу. Монеты начисляются один раз после десятого ответа. Монеты зависят от точности ответов. Результат на игровом поле учитывается отдельно.</p>
   <p><b>${sample?'Пример базовой шкалы. Текущие суммы смотри в своей школе.':'Базовые монеты за точность'}</b></p>${scaleInfo()}
   <p><b>До 50 базовых монет за сеанс.</b> Сеанс — 30 минут игры суммарно по всем играм. При исчерпании лимита до следующего сеанса начисление ограничено остатком. В новом сеансе лимит снова 50, ставка снижается на 5–10% от предыдущей. Чем больше верных ответов, тем больше снижение. Доли монет складываются в течение игрового дня.</p>
   <p><b>Акции ×2 и ×3.</b> Сначала действует остаток лимита, затем ставка и наибольший множитель на момент десятого ответа по времени сервера. Акции между собой не перемножаются.</p>
   <p><b>Время.</b> В каждую игру можно играть до 30 минут в день. Время вышло — выбери другую открытую игру, даже по той же теме. Число сеансов не ограничено. Школа может назначить персональный общий лимит. Новый игровой день начинается в 18:00 по Москве.</p>
   ${staff()?'<p><b>Для сотрудников.</b> Привяжите тему к уроку или прикрепите игру. Покупки станут доступны после проведённого занятия с отметкой о присутствии. Для ручного доступа выберите тему и нажмите «Доступ к теме». Задание на дом открывает игру до дедлайна. От одного преподавателя у ученика может быть до семи одновременно действующих игр по ДЗ.</p>':''}
   </details>`
 }
 function dailyInfo(){
    if(!learner()||!data.day)return ''
    const d=data.day,bank=Math.max(0,50-d.units)
    return `<div class="tgWallet"><div><strong>${currency(data.balance)} ${currency(data.stars,true)}</strong><small>На счету</small></div>
      <div><strong>Сеанс ${d.part} · ${pct(d.rate)}</strong><small>До нового сеанса ${mm(1800*d.part-d.used)} игры</small></div><div><strong>${bank} из 50</strong><small>${bank?'Остаток базовых монет':'Лимит награды исчерпан'}</small></div>
      <div><strong>${d.ceiling<0?'30 минут на игру':mm(d.budget-d.used)+' на все игры'}</strong><small>Обновление в 18:00 мск</small></div></div>`
 }
 function view(){
   if(!enabled())return '<section data-tk-home class="tkPage tgSchool"><div class="tgWrap"><h2>Игры школы</h2><p>Игры доступны ученикам после входа в основной школьный кабинет. Для запуска откройте игру или получите задание от преподавателя.</p>'+ruleBook()+'</div></section>'
   return '<section data-tk-home class="tkPage tgSchool">'+hub()+'</section>'
 }
 function hub(){
   if(!enabled())return ''
   const author=staff()&&(admin()||me?.subjects?.some(k=>k==='en'||/^английский \(|^общий английский$/i.test(subject(k))))
   const tabs=sample?'':`<div class="tgTabs">${pill('tab','Каталог','all',tab==='all')}${learner()?pill('tab','Мои игры','open',tab==='open'):''}
   ${me.role==='admin'?'':pill('tab',learner()?'Кошелёк и подарки':teacher?'Подарить звёзды':'Магазин и начисления','wallet',tab==='wallet')}
   ${admin()?btn('access','Доступ ученика')+btn('rates','Монеты и акции'):''}
   ${staff()?btn('time','Время ученика'):''}${author?pill('tab','Карточки и конструктор','author',legacy()):''}
   ${!author&&teacher?btn('library','Мои разработки')+btn('create','Создать карточки'):''}</div>`
   return '<div class="tgWrap">'+tabs+'<div data-tg-main></div></div>'+(tab==='wallet'?schoolRewards.shop():'')
 }
 function reset(){
   clearTimeout(boundaryTimer);epoch++;stop(false);if(room){room.close();room.remove();room=null}
   data=null;lookup=new Map();available.clear();perms.clear();tab='all';pending=pendingJob=who=route=lastCard=savedPair=savedDeadline=''
   clockOffset=0;focusSlot=null;bag=[];assigning=[];scopeInfo=limitInfo=null;clearFilters()
 }
 function links(kind,id){
   if(!enabled())return ''
   const entries=(S.topicLinks||[]).filter(a=>a[kind]===id)
   const buttons=entries.map(x=>btn('link','▶ '+h(x.title)+(x.tries?' · '+x.hits+' из '+x.tries:''),x.game,'tgMain','data-job="'+h(x.job||'')+'"')).join('')
   const s=kind==='slot'&&S.slots.find(x=>x.id===id)
   const p=pair((s||S.jobs.find(j=>j.id===id))?.pair)
   const ok=p&&!p.personal&&!usr(p.pupil)?.guest
   const give=teacher&&ok?btn('starGift','Подарить звезду',p.pupil,'','data-kind="'+(s?'lesson':'homework')+'"'):''
   return '<div class="tgWrap tgTask">'+buttons+give+(s&&s.status==='booked'&&!s.needsMove&&ok&&staff()?btn('slot',s.at+s.duration*60>now()?'Тема и игры урока':'Указать пройденную тему',id):'')+'</div>'
 }
 if(!sample)document.addEventListener('click',e=>{
    const el=e.target.closest?.('.tgTask button[data-tg]')
    if(!el)return
    const {tg,value,kind,job}=el.dataset
    focusSlot=null;pending=pendingJob='';clearFilters();tab='all'
    if(tg==='starGift'){schoolRewards.suggest(value,kind);tab='wallet'}
    else if(tg==='slot'){focusSlot=S.slots.find(s=>s.id===value);who=pair(focusSlot?.pair)?.pupil||''}
    else{pending=value;pendingJob=job||''}
    dlg.close();go('games')
 })
 function routeKey(){
    let x=''
    try{x=decodeURIComponent(location.hash.slice(1))}catch{return ''}
    if(x.startsWith('games=')){
       const name=x.slice(6)
       if(['english','english200','english-listening','english-grammar','english-vocabulary','english-exam','social-ege','social-oge'].includes(name)){
          const key=name.startsWith('english')?'en':'social'
          if(data.subjects[key]){
             clearFilters();focusSlot=null;schoolSubject=key;tab='all'
             if(key==='en'){extra=name==='english200';skill=name.split('-')[1]||''}
             else level=name.endsWith('ege')?'ЕГЭ':'ОГЭ'
             return ''
          }
       }
       return name
    }
    if(!sample)return ''
    if(/^(topic|game)\//.test(x)){
       const k=x.split('/')[1]
       return topic(k)?k:'ru-ex-'+k
    }
    if(x==='english200'){clearFilters();schoolSubject='en';extra=true}
    if(x==='english'){clearFilters();schoolSubject='en'}
    if(x==='russian'){clearFilters();schoolSubject='ru';level='ЕГЭ'}
    if(x==='home')clearFilters()
    return ''
 }
 function ingest(incoming){
   if(!incoming.topics)incoming.topics=data.topics
   if(incoming.topics!==data?.topics){
     lookup=new Map(incoming.topics.map(t=>[t.id,t]))
     for(const t of incoming.topics)t.needle=norm([t.title,t.section,t.art,t.code,names[t.subject],fmtLevel(t.level)].join(' '))
   }
   data=incoming
   if(data.now)clockOffset=data.now-Math.floor(Date.now()/1000)
   perms=new Set([...(data.approved||[]),...(data.passed||[])])
   available=new Set([...Object.keys(data.rights||{}).filter(unlocked),...(data.links||[]).filter(x=>x.start<=clock()&&x.end>clock()).map(x=>x.game)])
 }
 async function load(host){
   const root=host?.querySelector('[data-tg-main]')
   if(!root||!enabled())return
   const rev=++epoch
   if(legacy()){root.innerHTML='<p>Карточки для преподавателя. В каталоге можно выбрать игру по теме и выдать ученику.</p>';return}
   if(!data)root.innerHTML='<p role="status">Открываем каталог…</p>'
   try{
      const version=data?.version
      let incoming=sample?{...window.topicDirectory,subjects:names,default:{mult:1},offers:{}}:await op('catalog',{version,packed:'DecompressionStream' in window})
      if(incoming.packed){
         try{
           const stream=new Blob([Uint8Array.from(atob(incoming.packed),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate'))
           incoming.topics=await new Response(stream).json();delete incoming.packed
         }catch{incoming=await op('catalog')}
      }
      if(!root.isConnected||rev!==epoch)return
      if(!incoming.topics&&!data)throw Error('Обновите каталог.')
      ingest(incoming);scheduleBoundary()
      if(tab==='wallet'){root.innerHTML=ruleBook();return}
      if(focusSlot)schoolSubject=data.codes?.[pair(focusSlot.pair)?.subject]||'none'
      if(!focusSlot&&!data.subjects[schoolSubject])schoolSubject=''
      if(Object.keys(data.subjects).length===1&&!focusSlot)schoolSubject=Object.keys(data.subjects)[0]
      const direct=!pending&&route!==location.hash
      const key=pending||(direct?routeKey():'')
      route=location.hash;pending=''
      if(key&&topic(key)){const t=topic(key);schoolSubject=t.subject;selected=t.id;level=t.level;listen=skillSet(t).includes('listening')&&t.section.startsWith('Аудирование');tab='all'}
      if(!topic(selected))selected=''
      draw(root)
      if(direct&&schoolSubject&&!key&&/^#(?:games=|english|russian)/.test(location.hash)){
         requestAnimationFrame(()=>{
           if(root.isConnected&&rev===epoch&&!room?.open)root.querySelector('.tgFilters')?.scrollIntoView({block:'start'})
         })
      }
      if(key){if(!topic(key))notice('Тема недоступна в этом кабинете.');else if(mode(key)&&Object.hasOwn(modes,mode(key)))details(key)}
   }catch(err){if(root.isConnected&&rev===epoch)root.innerHTML='<p role="alert">'+h(err.message)+'</p>'+btn('refresh','Повторить')}
 }
 function mount(host){
    if(!enabled())return
    if(!host.dataset.tgWired){
       host.dataset.tgWired='1';host.addEventListener('click',click);host.addEventListener('change',change)
       host.addEventListener('input',e=>{
          if(e.target.matches('[data-tg-search]')){
             query=e.target.value;limit=16
             const root=host.querySelector('[data-tg-main]')
             if(root)updateList(root,true)
          }
       })
    }
    return load(host)
 }
 async function refresh(){
    const host=document.querySelector('[data-tk-home]')
    if(host)await load(host)
 }
 function clearFilters(keepSubject=false){
    if(!keepSubject)schoolSubject=''
    query=level=selected=section=skill=difficulty='';limit=16;extra=false;filter='all'
 }
 function welcome(){
   const count=schoolSubject?data.topics.filter(t=>t.subject===schoolSubject&&(!extra||extraTopic(t))).length:data.topics.length
   const subtitle=sample?'Выбери предмет, класс или экзамен. Зайди в свою школу, чтобы открыть игру.':staff()?'Выберите тему. Откройте покупки, прикрепите игру к уроку или задайте до семи игр на дом.':data.allGames?'Школа открыла тебе все игры бесплатно. Выбери тему и начни раунд из 10 вопросов.':data.free?'Выбери одну игру в любой теме бесплатно и навсегда. Другие можно купить после урока или разрешения школы.':'Выбирай игру в открытой теме. В каждом раунде 10 вопросов, награда зависит от точности.'
   return `<div class="tgHero"><div class="tgIntro"><span class="tgKicker">${countLabel(count)} <i></i> 30 игр в каждой</span>
   <h1>${schoolSubject?h(short[schoolSubject]):sample?'Играй и <em>учись!</em>':staff()?'Игры <em>по темам</em>':'Выбирай <em>игру</em>'}</h1><p>${subtitle}</p>
   ${sample?portals():''}</div><div class="tgMascot" aria-hidden="true"></div></div>`
 }
 function libraryTop(){
    const promo=activePromo('*')
    let info=promo&&!sample?'<p class="tgAlert">Награда ×'+promo.mult+' во всех играх до '+when(promo.ends)+' мск. Действует наибольший множитель.</p>':''
    if(focusSlot){
      const p=pair(focusSlot.pair)
      info+='<div class="tgNote"><b>'+h(titlePair(p))+' · '+h(when(focusSlot.at))+'</b><p>Выберите тему и укажите её для этого урока. Время доступа к прикреплённой игре совпадает со временем занятия.</p>'+btn('unfocus','Отменить выбор урока','','tgSmall')+'</div>'
    }
    if(bag.length&&staff())info+='<div class="tgNote tgRow"><b>В домашнем задании '+bag.length+' из 7</b>'+btn('bag','Выдать ДЗ',bag[0],'tgMain tgSmall')+btn('emptyBag','Очистить','','tgSmall')+'</div>'
    if(learner()){
      info+=dailyInfo()
      const hw=data.links?.filter(x=>x.end>clock()&&x.job&&x.open)||[]
      if(hw.length){
         info+='<div class="tgNote"><b>Игры по домашнему заданию</b><div class="tgRow">'+hw.sort((x,y)=>x.end-y.end).map(x=>btn('detail',h(label(x.game))+' · '+Math.min(x.tries-x.sent,x.legacy?5:10)+'/'+(x.legacy?5:10)+' · до '+when(x.end),x.game,'tgSmall','data-job="'+h(x.job)+'"')).join('')+'</div></div>'
      }
    }
    return info
 }
 function directory(){
    return `<div class="tgRow tgBetween"><h2>Предметы</h2>
    ${!focusSlot&&Object.keys(data.subjects).length>1?pill('subject','Все предметы','',!schoolSubject,'tgSmall'):''}</div>
    <div class="tgSubjects">${Object.keys(data.subjects).map(k=>{
       if(focusSlot&&k!==schoolSubject)return ''
       const total=data.topics.filter(t=>t.subject===k).length
       return pill('subject',subjectBadge(k)+'<span>'+h(short[k])+'<small>'+countLabel(total)+'</small></span>',k,schoolSubject===k,'tgSubject')
    }).join('')}</div>`
 }
 function match(t){
    return (!schoolSubject||t.subject===schoolSubject)&&(!level||t.level===level)&&(!section||t.section===section)&&
    (tab!=='open'||data.allGames||openTopics.has(t.id))&&(!extra||extraTopic(t))&&
    (filter==='all'||filter==='approved'&&permit(t)||filter==='passed'&&data.passed?.includes(t.id))&&
    (!difficulty||t.difficulty?.includes(difficulty))&&norm(query).split(/\s+/).every(w=>t.needle.includes(w))
 }
 let openTopics=new Set()
 function englishPanel(){
    if(schoolSubject!=='en')return ''
    return `<div class="tgEnglish"><div class="tgRow tgBetween"><h3>${extra?'Английский · 200 новых тем':'Английский по навыкам'}</h3>
       ${pill('extra','200 дополнительных', '',extra,'tgAccent tgSmall')}</div>
       <div class="tgRow tgSkill" data-skills></div><div class="tgRow tgGrades"><b>Сложность в теме</b>
       ${['','A1','A2','B1','B2'].map(v=>pill('difficulty',v||'По рекомендации',v,difficulty===v,'tgSmall')).join('')}</div>
       <small>${skill==='listening'?'Задания на слух с повтором и замедлением. Расшифровка откроется после ответа.':'Уровень на карточке — рекомендуемый. В каждой теме есть задания от A1 до B2. Направления могут пересекаться.'}</small></div>`
 }
 function makeFilters(){
    const selectedTopics=data.topics.filter(t=>!schoolSubject||t.subject===schoolSubject)
    const classes=new Set(selectedTopics.map(t=>t.level))
    const sections=[...new Set(selectedTopics.filter(t=>(!level||level===t.level)&&(!skill||skillSet(t).includes(skill))&&(!extra||extraTopic(t))).map(t=>t.section))].sort((a,b)=>a.localeCompare(b,'ru'))
    if(section&&!sections.includes(section))section=''
    return `<div class="tgFilters">
     ${englishPanel()}
     <div class="tgRow tgGrades" role="group" aria-label="Класс или экзамен">
       ${['',...levels.filter(v=>classes.has(v))].map(x=>pill('level',x||'Все классы',x,x===level,'tgSmall '+(!x?'':isNaN(+x)?'tgExam':'tgNum'))).join('')}
     </div>
     <div class="tgFind"><label><span class="tgSR">Поиск по названию, разделу или коду</span><input type="search" data-tg-search value="${h(query)}" placeholder="Поиск по теме, формуле или коду" maxlength="95"></label>
     ${schoolSubject?'<label><span class="tgSR">Раздел</span><select data-tg-section>'+option('','Все разделы',section)+sections.map(v=>option(v,v,section)).join('')+'</select></label>':''}
     ${learner()&&tab!=='open'?'<label><span class="tgSR">Доступ к покупке</span><select data-tg-filter>'+[['all','Все темы'],['approved','Можно купить'],['passed','Пройдены на уроке']].map(v=>option(...v,filter)).join('')+'</select></label>':''}
     ${btn('clear','Сбросить','','tgSmall')}</div></div>`
 }
 function topicCard(t){
    const count=data.allGames?30:openTopics.has(t.id)?Object.keys(modes).filter(m=>unlocked(t.id+'~'+m)).length:0
    const hint=learner()?(count?'Открыто '+count+' из 30':permit(t)?'Можно купить':data.free?'Можно выбрать бесплатно':'После урока или разрешения'):'30 игр'
    return btn('theme',`<span class="tgArt">${picture(t)}</span>
      <span class="tgCardContent"><span class="tgMeta">${h(short[t.subject])} · ${h(gradeKey(t))}</span><strong>${h(t.title)}</strong>
      <span class="tgSub">${h(t.section)}${t.code?' · '+h(t.code):''}</span><span class="tgCardFoot"><span>${hint}</span><span aria-hidden="true">→</span></span></span>`,t.id,'tgCard')
 }
 function updateList(root,keep=false){
    if(!root)return
    openTopics=new Set([...available].map(k=>k.split('~')[0]))
    let topics=data.topics.filter(match)
    if(schoolSubject==='en'){
       const rows={'':'Все темы',...skills}
       const counts=Object.fromEntries(Object.keys(rows).map(k=>[k,k?topics.filter(t=>skillSet(t).includes(k)).length:topics.length]))
       root.querySelector('[data-skills]').innerHTML=Object.entries(rows).filter(([k])=>['','grammar','vocabulary','listening','exam',skill].includes(k)||counts[k]).map(([k,v])=>pill('skill',v+primary(counts[k]),k,skill===k,'tgSmall')).join('')
       if(skill)topics=topics.filter(t=>skillSet(t).includes(skill))
    }
    if(!schoolSubject){
       const groups=Object.keys(data.subjects).map(k=>topics.filter(t=>t.subject===k))
       const showcase=['math-progression','en-extra-long-short','ru-ex-udarenie-imena','physics-newton','history-ancient','cs-devices']
       groups.forEach(a=>a.sort((a,b)=>Number(showcase.includes(b.id))-Number(showcase.includes(a.id))))
       topics=[]
       for(let i=0;i<Math.max(...groups.map(a=>a.length));i++)for(const a of groups)if(a[i])topics.push(a[i])
    }
    const title=[tab==='open'?'Мои игры':names[schoolSubject]||'Все темы',extra?'Новые темы':'',fmtLevel(level),skill?skills[skill]:''].filter(Boolean).join(' · ')
    const count=topics.length
    const pages=Math.ceil(count/limit)
    root.querySelector('[data-tg-results]').innerHTML=`<div class="tgRow tgBetween"><h2>${h(title)}</h2><span class="tgMeta" role="status">${countLabel(count)}</span></div>
      ${count?'<div class="tgCards">'+topics.slice(0,limit).map(topicCard).join('')+'</div>':'<div class="tgNote"><b>'+(tab==='open'&&!available.size&&!data.allGames?'Пока нет открытых игр':'Подходящих тем не нашлось')+'</b><p>'+(tab==='open'?'Выбери игру в каталоге или проверь задания учителя.':'Попробуйте другой класс, направление или запрос.')+'</p>'+btn('clear','Показать все темы')+'</div>'}
      ${pages>1?'<div class="tgCenter">'+btn('more','Ещё '+countLabel(Math.min(24,count-limit)),'','tgMain')+'<small>Показано '+fmt(limit)+' из '+fmt(count)+'</small></div>':''}`
 }
 function draw(root=main()){
   if(!root||!data||tab==='wallet'||legacy())return
   const t=topic(selected)
   root.innerHTML=`<div class="tgStack">
     ${!t&&tab!=='open'&&!focusSlot?welcome():''}${libraryTop()}
     ${t?themeView(t):directory()+makeFilters()+'<section class="tgStack" data-tg-results></section>'}
     ${ruleBook()}</div>`
   if(!t)updateList(root)
 }


 function openDialog(html,wide=false){
    if(!room){
       const d=room=document.createElement('dialog')
       d.className='tgDialog'
       d.setAttribute('aria-label','Игры по темам')
       document.body.append(d)
       d.addEventListener('close',()=>{
          if(room===d){room=null;stop(true);pendingJob='';if(sample&&route===location.hash&&route.includes('~'))publicHash(selected);if(dialogOrigin?.isConnected)dialogOrigin.focus({preventScroll:true})}
          d.remove()
       })
       d.addEventListener('click',click)
       d.addEventListener('change',change)
       d.addEventListener('cancel',e=>{e.preventDefault();d.close()})
    }
    room.classList.toggle('tgWide',!!wide)
    room.innerHTML=`<div class="tgWrap"><div class="tgClose">${btn('close','×','','','aria-label="Закрыть"')}</div>
       <div class="tgInside">${html}</div><div class="tgError" role="alert"></div></div>`
    if(!room.open)room.showModal()
    room.scrollTop=0
    const first=room.querySelector('h2,h3,[role=heading]')
    if(first){first.tabIndex=-1;first.focus({preventScroll:true})}
 }
 function notice(msg){
   const el=room?.open&&room.querySelector('.tgError')
   if(el){el.textContent=msg;el.scrollIntoView({block:'nearest'});return}
   const root=main()
   if(root){
      let bar=root.querySelector('.tgError')
      if(!bar){bar=document.createElement('div');bar.className='tgError';bar.setAttribute('role','alert');root.prepend(bar)}
      bar.textContent=msg;bar.scrollIntoView({block:'nearest'})
   }
 }
 function publicHash(k){
    if(!sample)return
    const target=k?'#games='+k:schoolSubject==='en'?(extra?'#english200':'#english'):schoolSubject==='ru'&&level==='ЕГЭ'?'#russian':'#home'
    if(location.hash!==target)history.replaceState(null,'',target)
    route=location.hash
 }
 function gameStatus(key){
    if(sample)return 'В кабинет школы'
    if(staff())return bag.includes(key)?'В списке ДЗ':currency(price(key).price)
    if(unlocked(key)){
       if(left(key)<=0)return 'Время вышло'
       const grant=lessons(key).find(x=>x.start<=clock())
       return (grant?(grant.job?'ДЗ':'Урок'):owned(key)?'Открыта':'Аренда')+' · '+mm(left(key))
    }
    if(lessons(key).length)return 'На уроке'
    return data.free?'Можно бесплатно':permit(topic(key))?currency(price(key).price):'После урока'
 }
 function gameCard(t,m,pic){
    const k=t.id+'~'+m,boost=multiplier(k)
    const done=learner()&&unlocked(k)&&left(k)>0&&data.rounds?.find(x=>x.game===k)?.tries
    return btn('detail',`<span class="tgArt">${pic}${boost>1?'<span class="tgBoost">×'+boost+'</span>':''}</span>
       <span class="tgCardContent"><span class="tgModeTitle">${icon(m)}<strong>${h(modes[m])}</strong></span>
       <span class="tgSub">${h(boards[m].goal)}</span><span class="tgCardFoot">
       <span>${done?'Продолжить · '+done+'/10':gameStatus(k)}</span><span aria-hidden="true">→</span></span></span>`,k,'tgCard tgGame'+(learner()&&unlocked(k)?' tgUnlocked':''))
 }
 function levelControls(t,key=''){
   if(!en(t))return ''
   const df=difficulty||pref(t)
   return `<div class="tgEnglish"><div class="tgRow"><b>Сложность</b>
     ${[...t.difficulty,''].map(v=>pill('cefr',v||'Смешанная',v,df===v,'tgSmall')).join('')}</div>
     <small>Рекомендуемый уровень ${h(t.cefr)}. Выбор запоминается для этой темы на устройстве.</small>
     ${skillSet(t).includes('listening')?'<div class="tgRow">'+pill('listen','На слух','yes',listen,'tgSmall')+pill('listen','С текстом','no',!listen,'tgSmall')+'<small>В режиме на слух включите звук. Можно слушать медленнее.</small></div>':''}</div>`
 }
 function themeView(t){
    const pic=picture(t),total=Object.keys(modes).filter(m=>unlocked(t.id+'~'+m)).length
    const shown=Object.keys(modes).filter(m=>tab!=='open'||unlocked(t.id+'~'+m))
    const reason=learner()?data.allGames?'Все игры открыты школой бесплатно.':data.passed.includes(t.id)?'Тема пройдена на уроке.':permit(t)?'Покупки разрешены.':'Для покупки нужно пройти тему на уроке или получить разрешение.':''
    return `<div class="tgRow tgBetween">${btn('back','← Темы','','tgSmall')}<span class="tgMeta">${h(names[t.subject])} · ${h(fmtLevel(t.level))}</span></div>
      <div class="tgTopicHead"><div class="tgStack"><span class="tgMeta">${h(t.section)}${t.code?' · '+h(t.code):''}</span><h2>${h(t.title)}</h2>
      ${t.rule?'<p>'+h(t.rule)+'</p>':''}
      <p>${words(t.count,'задание','задания','заданий')} на тему · 10 в раунде</p>
      ${learner()?'<p><b>Открыто '+total+' из 30.</b> '+reason+(data.free&&!data.allGames?' Одну игру можно выбрать бесплатно.':'')+'</p>':''}
      ${staff()?'<div class="tgRow">'+btn('topicAccess','Доступ к теме',t.id+'~life','tgMain')+(focusSlot?btn('lessonTopic','Указать для урока',t.id+'~life'):'')+'</div>':''}
      ${sample?portals(t.id):''}</div><div class="tgIllustration">${pic}</div></div>
      ${levelControls(t)}<div class="tgRow tgBetween"><h2>${gameCount(shown.length)}</h2>
      ${tab==='open'?btn('showTopic','Все игры темы',t.id,'tgSmall'):'<span class="tgMeta">У каждой игры свой доступ и время</span>'}</div>
      <div class="tgCards">${shown.map(m=>gameCard(t,m,pic)).join('')}</div>`
 }
 function chooseTheme(k){
    const t=topic(k)
    if(!t)return
    scrollTopic=window.scrollY
    selected=t.id;pendingJob='';listen=skillSet(t).includes('listening')&&(skill==='listening'||t.section.startsWith('Аудирование'))
    publicHash(t.id)
    draw();main()?.scrollIntoView({block:'start'})
 }
 function panel(k,body,title=''){
    const t=topic(k)
    openDialog(`<div data-unit="${h(k)}" class="tgStack">${t?'<div>'+btn('detail','← К игре',k,'tgSmall')+'</div>':''}
       <h2>${h(title||label(k))}</h2>${body}</div>`)
 }
 function homework(k){
    const tasks=lessons(k).filter(x=>x.job&&x.open)
    if(!tasks.length)return ''
    const all=tasks.sort((x,y)=>x.end-y.end)
    if(!all.some(x=>x.job===pendingJob))pendingJob=all[0].job
    return all.map((x,i)=>{
      const team=x.legacy?[x]:data.links.filter(a=>a.job===x.job&&a.open&&a.end>clock())
      const goal=x.legacy?5:10,completed=team.filter(a=>a.tries-a.sent>=goal)
      const ready=completed.length===team.length
      return `<div class="tgNote"><strong>ДЗ ${all.length>1?i+1+' ':''}до ${when(x.end)} мск · готово ${completed.length}/${team.length}</strong>
      <div class="tgStack tgParts">${team.map(a=>btn('detail',h(label(a.game))+' · '+Math.min(a.tries-a.sent,goal)+'/'+goal,a.game,'tgSmall '+(a.game===k?'isOn':''),'data-job="'+h(a.job)+'"')).join('')}</div>
      ${ready?btn('submit','Сдать результат',x.job,'tgMain'):all.length>1?pill('job',pendingJob===x.job?'Выбранное задание':'Выбрать задание',x.job,pendingJob===x.job,'tgSmall'):'<small>Для сдачи закончи '+(x.legacy?'5 ответов в этой игре.':'по раунду в каждой игре.')+'</small>'}</div>`
    }).join('')
 }
 function payButtons(k){
    if(owned(k))return ''
    const t=topic(k),p=price(k),active=rented(k)
    return `<div class="tgNote tgStack"><b>Открыть лично для себя</b>
      ${data.free?btn('buy','Выбрать бесплатно навсегда','free','tgYellow')+'<small>Один такой выбор на аккаунт. Задания учителя его не расходуют.</small>':''}
      ${permit(t)?'<div class="tgRow">'+btn('buy','Навсегда · '+currency(p.price),'buy','tgMain',data.balance<p.price?'disabled':'')+
      btn('buy','Навсегда · '+currency(1,true),'star','',data.stars<1?'disabled':'')+
      (active?'':btn('buy','На 7 дней · '+currency(p.rent),'rent','',data.balance<p.rent?'disabled':''))+'</div><small>Твой баланс '+coins(data.balance)+', '+words(data.stars,'звезда','звезды','звёзд')+'. Для покупки нужен достаточный остаток.</small>':
      '<p>Покупка, аренда и обмен звезды откроются после прохождения темы на уроке или разрешения преподавателя, администратора или руководителя.</p><small>Цена навсегда — '+coins(p.price)+' или 1 ★, аренда на 7 дней — '+coins(p.rent)+'.</small>'}</div>`
 }
 function studentDetail(k){
    const d=data.day,ls=lessons(k)
    const enrolled=ls.filter(x=>x.start<=clock())
    const reason=owned(k)?data.allGames?'Школа открыла все игры':data.rights[k]?.method==='staff'?'Подарок школы навсегда':'Игра открыта навсегда':rented(k)?'Аренда до '+when(data.rights[k].until)+' мск':enrolled.length?'Бесплатно до '+when(Math.max(...enrolled.map(a=>a.end)))+' мск':ls.length?'Доступ откроется с началом урока '+when(ls[0].start)+' мск':'Игра пока закрыта'
    const passed=homework(k)
    const progress=data.rounds.find(x=>x.game===k&&x.job===(ls.find(a=>a.open&&a.job===pendingJob)?.job||''))
    return `<div class="tgStack"><h3>${h(reason)}</h3>${passed}
      ${unlocked(k)?left(k)>0?btn('start',(progress?'Продолжить · '+progress.tries+'/10':'Начать раунд')+' · '+mm(left(k)),k,'tgMain tgFull'):'<p class="tgAlert">'+(d.used>=d.budget?'Общее время на сегодня закончилось.':'В этой игре время вышло. Выбери другую открытую игру.')+' Обновление в 18:00 мск.</p>':''}
      <p class="tgMeta">${payLimit(d.part,d.rate,50-d.units,d.used)}</p>
      ${payButtons(k)}</div>`
 }
 function payLimit(part,rate,bank,used){
    const span=mm(part*1800-used)
    return bank>0?'Ставка '+pct(rate)+' · осталось '+bank+' из 50 базовых монет. До обновления '+span+' игры.':
      '50 из 50 базовых монет уже получены. До нового сеанса выплата за раунд будет 0. Осталось '+span+' игрового времени.'
 }
 function staffDetail(k){
    const p=price(k)
    return `<div class="tgStack"><h3>Выдать бесплатно</h3><div class="tgRow">
      ${btn('issue','На урок','class','tgMain')+btn('issue','Задать на дом','job')+btn('pick',bag.includes(k)?'Убрать из ДЗ':'Добавить в ДЗ · '+bag.length+'/7',k)}
      ${bag.length?btn('bag','Выдать список · '+bag.length,bag[0],'tgYellow'):''}</div>
      <small>Урок открывает игру на время занятия. В ДЗ доступ действует до срока сдачи. Для одного ученика максимум семь действующих игр от одного преподавателя.</small>
      <div class="tgRow">${btn('topicAccess','Доступ к теме',k)}${admin()?btn('access','Подарить игру',k):''}${focusSlot?btn('lessonTopic','Указать для урока',k):''}</div>
      <p>Навсегда — ${coins(p.price)} или 1 ★. На неделю — ${coins(p.rent)}.</p>
      ${admin()?'<div class="tgRow">'+btn('price','Изменить цену',k)+btn('promotion','Акция на игру',k)+'</div>':''}</div>`
 }
 function details(k){
    const t=topic(k),m=mode(k)
    if(!t||!Object.hasOwn(boards,m))return notice('Эта игра недоступна в каталоге.')
    if(selected!==t.id&&lastCard!==k)listen=skillSet(t).includes('listening')&&(skill==='listening'||t.section.startsWith('Аудирование'))
    lastCard=k;publicHash(k)
    const booster=multiplier(k)
    const promo=[activePromo('*'),activePromo(k)].filter(a=>a&&a.mult===booster).sort((x,y)=>y.ends-x.ends)[0]
    openDialog(`<div class="tgStack" data-tg-detail data-unit="${h(k)}">
     <span class="tgMeta">${h(short[t.subject])} · ${h(fmtLevel(t.level))}</span>
     <div class="tgLead"><div class="tgStack"><h2>${icon(m)} ${h(modes[m])}</h2><h3>${h(t.title)}</h3></div><div class="tgIllustration">${picture(t)}</div></div>
     <div><h3>Как играть</h3><p>${h(boards[m].how)}</p></div>
     <p>Ответь на 10 вопросов. Награда за точность начисляется один раз в конце раунда. На каждую игру даётся до 30 минут в день. Лимит обновляется в 18:00 по Москве.</p>
     ${booster>1?'<div class="tgAlert">Награда ×'+booster+(promo&&price(k).mult<booster?' до '+when(promo.ends)+' мск':'')+'. Учитывается лучший множитель в момент завершения раунда.</div>':''}
     ${levelControls(t,k)}
     ${sample?'<p>Для запуска открой игру в своей школе.</p>'+portals(k):learner()?studentDetail(k):staffDetail(k)}
     ${!sample?'<details class="tgGuide"><summary>Сколько монет за раунд</summary>'+scaleInfo()+'<p>Шкала до учёта остатка, ставки сеанса и акций. При исчерпании 50 базовых монет выплата до начала следующего сеанса равна нулю.</p></details>':''}
     ${ruleBook()}</div>`)
 }
 function confirmBuy(k,method){
    const p=price(k)
    const cost=method==='star'?'1 ★':method==='free'?'бесплатно':coins(method==='rent'?p.rent:p.price)
    panel(k,`<h3>${method==='rent'?'Аренда на 7 дней':'Открыть навсегда'}</h3><p>Откроется только эта игра в теме «${h(topic(k).title)}». ${method==='free'?'Бесплатный выбор можно использовать один раз.':'Со счёта спишется '+cost+'.'} Время игры ограничено 30 минутами в день.</p>${btn('confirm','Подтвердить · '+cost,method,'tgMain')}`)
 }


 function teacherPairs(t){
   return [...new Map([...(S.pairs||[]),...(S.homePairs||[])].map(p=>[p.id,p])).values()]
    .filter(p=>p.active!==0&&!p.personal&&(!t||data.codes[p.subject]===t.subject)&&(!teacher||p.teacher===me.uid)&&!usr(p.pupil)?.guest)
 }
 function people(t){
   const eligible=teacher?new Set(teacherPairs(t).map(x=>x.pupil)):null
   return members('pupil').filter(x=>!x.personal&&!x.guest&&(!eligible||eligible.has(x.uid))).sort((a,b)=>nameOf(a.uid).localeCompare(nameOf(b.uid),'ru'))
 }
 function peoplePicker(t){
    const rows=people(t)
    if(!rows.length)return '<p>Нет доступных учеников'+(t?' по этому предмету':'')+'.</p>'
    if(!rows.some(p=>p.uid===who))who=rows[0].uid
    return '<label>Ученик<select data-person>'+rows.map(x=>option(x.uid,nameOf(x.uid),who)).join('')+'</select></label>'
 }
 function lessonSelect(t,p){
    const ps=new Set(teacherPairs(t).filter(x=>x.pupil===p).map(x=>x.id))
    return S.slots.filter(s=>ps.has(s.pair)&&s.status==='booked'&&!s.needsMove&&!['absent','excused'].includes(s.attendance))
      .sort((a,b)=>b.at-a.at)
 }
 async function access(k,kind=''){
    if(!staff()||!admin()&&kind==='global')return
    const global=kind==='global',t=global?null:topic(k)
    const body='<div data-access-box data-kind="'+kind+'" class="tgStack">'+peoplePicker(t)+'<section class="tgStack" data-grants></section></div>'
    if(global)openDialog('<div class="tgStack" data-unit="'+h(k)+'"><h2>Доступ ученика</h2><p>Здесь можно разрешить покупки по всем темам или открыть все игры бесплатно. Для одной игры выберите её в каталоге и нажмите «Подарить игру».</p>'+body+'</div>')
    else panel(k,body,kind==='game'?label(k):'Доступ к теме «'+t.title+'»')
    if(room.querySelector('[data-person]'))await showAccess()
 }
 async function showAccess(){
    const target=room.querySelector('[data-grants]'),kind=room.querySelector('[data-access-box]').dataset.kind
    const k=room.querySelector('[data-unit]').dataset.unit,t=topic(k),p=who=val('person')
    const id=++tokenIndex
    scopeInfo=null;target.textContent='Проверяем доступ…'
    const a=await op('access',{game:k,pupil:p})
    if(id!==tokenIndex||!target.isConnected||p!==val('person'))return
    scopeInfo=a
    const row=(title,hint,scope,on,frozen=false)=>`<div class="tgNote tgStack"><b>${title}</b><p>${hint}</p>${frozen?'':btn('grant',on?'Отменить разрешение':scope==='game'?'Подарить навсегда':scope==='games'?'Открыть все игры бесплатно':scope==='topics'?'Открыть все темы':'Разрешить покупку',scope,on?'':'tgMain','data-enable="'+(!on?1:0)+'"')}</div>`
    let info=''
    if(kind!=='global'){
       if(kind==='game'&&admin())info+=row('Одна игра · '+h(modes[mode(k)]),a.owned?'Уже открыта навсегда.':'Откроется навсегда без оплаты. Подарок не расходует звёзды, монеты и первый бесплатный выбор.','game',a.owned,a.owned)
       const label=a.passed?'Тема пройдена на уроке. Ученик может покупать игры.':a.allTopics?'Покупки по всем темам уже разрешены.':a.approved?'Покупки разрешены вручную.':'Ученик сможет купить или арендовать любую из 30 игр этой темы. За одну звезду открывается одна игра.'
       info+=row('Покупки по теме «'+h(t.title)+'»',label,'topic',a.approved,a.passed||a.allTopics||!admin()&&a.approved&&!a.mine)
       const choices=lessonSelect(t,p)
       if(choices.length){
          const chosen=choices.find(s=>s.id===focusSlot?.id)||choices.find(s=>s.at<=clock())||choices[0]
          info+='<div class="tgNote tgStack"><b>Урок по этой теме</b><label>Занятие<select data-taught>'+choices.map(s=>option(s.id,(a.lessons?.includes(s.id)?'✓ ':'')+when(s.at)+' · '+subject(pair(s.pair)?.subject),chosen.id)).join('')+'</select></label><small>Когда урок закончится, понадобится отметить проведение и присутствие. Снять связь можно здесь же. Если на уроке была прикреплена игра по этой теме, её связь останется.</small><div data-taught-btn></div></div>'
       }
    }
    if(admin())info+=row('Все темы',a.allTopics?'Ученик может покупать игры по любой теме.':'Разрешает покупку и аренду по всем предметам. Игры оплачивает ученик.','topics',a.allTopics)+
        row('Все игры бесплатно',a.allGames?'Открыты все игры. При отмене сохранятся покупки, отдельные подарки, аренда и задания.':'Доступ ко всему каталогу без оплаты, включая новые игры. Можно отключить в любой момент.','games',a.allGames)
    target.innerHTML=info;drawTaught()
 }
 function drawTaught(){
    const el=room?.querySelector('[data-taught-btn]')
    if(el){const on=scopeInfo.lessons?.includes(val('taught'));el.innerHTML=scopeInfo.fixedLessons?.includes(val('taught'))?'<p>Тема прикреплена. Изменить её может администрация.</p>':btn('grant',on?'Убрать связь с уроком':'Связать тему с уроком','lesson',on?'':'tgMain','data-enable="'+(on?0:1)+'"')}
 }
 function wantGrant(k,scope,on){
    const kind=room.querySelector('[data-access-box]').dataset.kind
    const p=val('person'),slot=scope==='lesson'?val('taught'):''
    const words={game:'Подарить игру «'+label(k)+'» навсегда',topic:(on?'Разрешить покупки':'Убрать ручное разрешение на покупки')+' по теме «'+topic(k).title+'»',topics:on?'Разрешить покупки по всем темам':'Отменить общее разрешение на покупки',games:on?'Открыть бесплатно все игры по всем предметам':'Отключить бесплатный доступ ко всему каталогу',lesson:(on?'Указать тему':'Убрать тему')+' «'+topic(k).title+'» · '+(slot?when(by(S.slots,slot).at):'')}
    openDialog(`<div class="tgStack" data-unit="${h(k)}"><h2>${h(nameOf(p))}</h2><p>${h(words[scope])}?</p>
    ${scope==='game'?'<p>Подарок останется у ученика навсегда.</p>':''}
    <div class="tgRow">${btn('doGrant','Подтвердить',scope,'tgMain','data-enable="'+(on?1:0)+'" data-kind="'+kind+'" data-person-key="'+h(p)+'" data-slot="'+h(slot)+'"')}
    ${btn('cancelGrant','Назад',kind)}</div></div>`)
 }
 function issue(list,hw){
    const k=list[0],rows=teacherPairs(topic(k))
    assigning=list.slice()
    const slots=S.slots.filter(s=>s.pair&&s.status==='booked'&&!s.needsMove&&s.at+s.duration*60>now()&&rows.some(p=>p.id===s.pair)).sort((a,b)=>a.at-b.at)
    const first=focusSlot?.pair||savedPair||rows.find(p=>p.pupil===who)?.id
    const target=hw?rows.map(p=>option(p.id,titlePair(p),first)):slots.map(s=>option(s.id,when(s.at)+' · '+titlePair(pair(s.pair)),focusSlot?.id))
    const listText=list.map(x=>'<li>'+h(label(x))+(hw&&list.length>1?' '+btn('removePart','Убрать',x,'tgSmall'):'')+'</li>').join('')
    const date=savedDeadline&&parse(savedDeadline)>clock()?savedDeadline:dt(clock()+3*DAY)
    panel(k,`<ol class="tgGameList">${listText}</ol>
    ${hw&&list.length<7?btn('append','Добавить ещё игры · '+list.length+'/7'):''}
    ${target.length?'<label>'+(hw?'Выберите ученика':'Урок и ученик')+'<select data-issue>'+target.join('')+'</select></label>'+
       (hw?'<p data-quota role="status">Проверяем число действующих игр…</p><label>Срок сдачи по Москве<input type="datetime-local" data-due required min="'+dt(clock()+60)+'" value="'+h(date)+'"></label><p>Доступ бесплатный до срока сдачи. Для сдачи нужен один полный раунд в каждой игре. За принятую работу начисление одно.</p>':'<p>Игра доступна бесплатно от начала до конца занятия. После проведённого урока с отметкой о присутствии откроется покупка игр по этой теме.</p>')+
       btn('assign',hw?'Выдать задание':'Прикрепить игру',hw?'job':'slot','tgMain',hw?'disabled':''):
       '<p>Нет подходящих '+(hw?'учеников по этому предмету.':'занятий в расписании.')+'</p>'}`,hw?'Домашние игры':'Игра на уроке')
    if(hw&&target.length)return quota()
 }
 async function quota(){
    const out=room.querySelector('[data-quota]'),confirm=room.querySelector('[data-tg="assign"]')
    const pair=val('issue')
    confirm.disabled=true;out.textContent='Проверяем число действующих игр…'
    const x=await op('quota',{pair})
    if(!out.isConnected||pair!==val('issue'))return
    const remain=Math.max(0,x.max-x.taken)
    const free=remain-assigning.length
    out.textContent='Уже выдано '+x.taken+' из '+x.max+'. Выбрано для этого задания '+assigning.length+'. '+
       (free===0?'После выдачи все семь мест будут заняты.':free>0? 'После выдачи '+(free===1?'останется одно свободное место':'останутся свободными '+words(free,'место','места','мест'))+'.':
          'Лимит превышен. Уберите из списка '+words(-free,'игру','игры','игр')+' или дождитесь срока сдачи прежних заданий.')
    confirm.disabled=free<0
 }
 function rememberAssignment(){
    savedPair=val('issue')||'';savedDeadline=val('due')||''
 }
 function addGame(k){
    if(bag.includes(k)){bag=bag.filter(v=>v!==k);return}
    if(bag.length>=7)throw Error('В списке уже семь игр. Сначала выдайте его или уберите одну игру.')
    if(bag.length&&topic(bag[0]).subject!==topic(k).subject)throw Error('Соберите одно задание по одному предмету. Сначала выдайте или очистите текущий список.')
    bag.push(k)
 }
 async function timeSettings(){
    openDialog('<div class="tgStack"><h2>Время ученика</h2>'+peoplePicker(null)+'<div class="tgStack" data-budget></div></div>')
    if(room.querySelector('[data-person]'))await budget()
 }
 const num=(k,n,min,max)=>`<input type="number" inputmode="numeric" data-${k} min="${min}" max="${max}" step="1" required value="${n}">`
 async function budget(){
    const p=who=val('person'),node=room.querySelector('[data-budget]'),seq=++tokenIndex
    limitInfo=null;node.textContent='Проверяем время…'
    const d=await op('time',{pupil:p})
    if(seq!==tokenIndex||!node.isConnected||p!==val('person'))return
    limitInfo=d
    const limited=d.ceiling>=0
    node.innerHTML=`<div class="tgNote"><b>${limited?'Осталось '+mm(d.budget-d.used)+' из '+mm(d.budget):'Общего ограничения нет'}</b>
       <p>Сыграно сегодня ${mm(d.used)}. В каждую игру можно играть до 30 минут. Время обновляется в 18:00 по Москве.</p>
       ${limited?'<p>Лимит '+d.ceiling/60+' мин '+(d.today?'на сегодня':'ежедневно')+(d.extra?' и дополнительно '+d.extra/60+' мин сегодня':'')+'.</p>':''}</div>
       ${d.canEdit?'<label>Общее время в день, минут'+num('minutes',limited?d.ceiling/60:60,0,1440)+'</label>'+
       '<label>Срок действия<select data-length>'+option('today','До ближайших 18:00 мск',d.today||!limited?'today':'')+option('always','Ежедневно',limited&&!d.today?'always':'')+'</select></label>'+
       '<small>Новый лимит заменит прежний и прибавки на сегодня. Ноль приостанавливает игру. Без ограничения можно переходить из игры в игру весь день.</small>'+
       '<div class="tgRow">'+btn('limit','Сохранить лимит','set','tgMain')+(limited?btn('limit','Снять ограничение','clear'):'')+'</div>'+
       (limited?'<h3>Добавить время на сегодня</h3><div class="tgTwins"><label>Сеансы по 30 минут'+num('sessions',1,0,48)+'</label><label>Плюс минут'+num('extra',0,0,1440)+'</label></div><small>Увеличивается только общее время. Дневной лимит одной игры сохраняется.</small>'+btn('extend','Добавить время'):''):'<p>Этот лимит установил другой сотрудник. Изменить его может администратор.</p>'}`
 }
 function rates(){
    const promos=Object.entries(data.promos).filter(([k])=>activePromo(k))
    openDialog(`<div class="tgStack"><h2>Монеты и акции</h2><p>Шкала на всю школу. Выберите количество базовых монет за 10 ответов, от 0 до 50 для каждого результата.</p>
      <div class="tgRates">${data.scale.amounts.map((n,i)=>'<label>'+i*10+'%'+num('rate-'+i,n,0,50)+'</label>').join('')}</div>
      <p>В сумме за 30 минут ученик может заработать до 50 базовых монет. Выплата учитывает остаток, ставку и наибольший множитель при завершении раунда.</p>
      <div class="tgRow">${btn('saveRates','Сохранить шкалу',data.scale.revision,'tgMain')+btn('standard','Подставить исходные значения')}</div>
      <h3>Временные акции</h3>${btn('promotion','Для всех игр','*','tgYellow')}
      <p>Для отдельной игры откройте её карточку и нажмите «Акция на игру».</p>
      ${promos.map(([k,a])=>btn('promotion',(k==='*'?'Все игры':h(label(k)))+' · ×'+a.mult+' до '+when(a.ends)+' мск',k)).join('')}</div>`)
 }
 function promotion(k){
    const p=activePromo(k)
    openDialog(`<div class="tgStack" data-unit="${h(k)}"><h2>${k==='*'?'Акция на все игры':h(label(k))}</h2>
       ${p?'<p class="tgAlert">Сейчас ×'+p.mult+' до '+when(p.ends)+' мск</p>':''}
       <label>Множитель<select data-promo>${[2,3].map(n=>option(n,'×'+n,p?.mult||2)).join('')}</select></label><label>Длительность в минутах${num('length',60,1,525600)}</label>
       <p>Отсчёт начнётся после сохранения. Если акции пересекаются, сработает самый большой множитель на момент десятого ответа по времени сервера.</p>
       ${btn('savePromo',p?'Заменить акцию':'Запустить акцию',data.promos[k]?.rev||0,'tgMain')}
       ${p?btn('stopPromo','Остановить акцию',p.rev):''}${btn('rates','К настройкам монет')}</div>`)
 }
 function editPrice(k){
    const p=price(k)
    panel(k,`<label>Навсегда, монеты${num('price',p.price,2,1000000)}</label><label>Аренда на неделю, монеты${num('rent',p.rent,1,999999)}</label>
     <label>Постоянный множитель<select data-mult>${[1,2,3].map(n=>option(n,'×'+n,p.mult)).join('')}</select></label>
     <small>Аренда должна стоить дешевле покупки. Открытие за звезду всегда стоит 1 ★. Для временного увеличения используйте «Акция на игру».</small>
     ${btn('savePrice','Сохранить',p.rev,'tgMain')}`)
 }


 let speechSeq=0,audioEngine
 function quiet(){
   speechSeq++
   for(const source of run?.sources||[]){try{source.stop();source.disconnect()}catch{}}
   if(run)run.sources=[]
 }
 // Overlap-add time stretching. Align waveforms instead of lowering the pitch.
 function slower(ctx,src){
    const samples=src.getChannelData(0),sr=src.sampleRate
    const half=Math.round(sr*.031),range=Math.round(sr*.012)
    const result=ctx.createBuffer(1,Math.ceil(samples.length/.76)+half,sr)
    const buf=result.getChannelData(0)
    buf.set(samples.subarray(0,2*half))
    let used=0
    for(let at=half;at+2*half<buf.length;at+=half){
       const mark=Math.round(at*.76)
       if(mark+half*2>=samples.length)break
       let pos=mark,score=-Infinity
       const lo=Math.max(used+1,mark-range),hi=Math.min(mark+range,samples.length-half*2)
       for(let start=lo;start<=hi;start+=3){
          let cross=0,mag=.0001
          for(let j=0;j<half;j+=9){const v=samples[start+j];cross+=buf[at+j]*v;mag+=v*v}
          const weight=cross/Math.sqrt(mag)-Math.abs(start-mark)*.000005
          if(weight>score){score=weight;pos=start}
       }
       used=pos
       for(let j=0;j<half;j++)buf[at+j]+=(samples[pos+j]-buf[at+j])*j/half
       buf.set(samples.subarray(pos+half,pos+half*2),at+half)
    }
    return result
 }
 async function say(rate){
   const r=run
   if(!r||!r.q.speech?.length||r.feedback)return
   const el=room.querySelector('[data-audio-state]'),q=r.q
   quiet()
   const seq=speechSeq
   el.textContent='Включаем звук…'
   try{
     audioEngine??=new (window.AudioContext||window.webkitAudioContext)()
     const ctx=audioEngine
     await ctx.resume()
     if(ctx.state!=='running')throw Error()
     if(!q.decoded)q.decoded=await Promise.all(q.speech.map(clip=>ctx.decodeAudioData(Uint8Array.from(atob(clip),c=>c.charCodeAt(0)).buffer)))
     if(r!==run||seq!==speechSeq)return
     if(rate<1&&!q.slow)q.slow=q.decoded.map(v=>slower(ctx,v))
     const clips=rate<1?q.slow:q.decoded
     let offset=ctx.currentTime+.03
     el.textContent=(rate<1?'Замедленное воспроизведение':'Слушаем')+' · 1/'+clips.length
     r.sources=clips.map((buffer,i)=>{
        const source=ctx.createBufferSource()
        source.buffer=buffer;source.connect(ctx.destination)
        source.onended=()=>{
          source.disconnect()
          if(r!==run||seq!==speechSeq)return
          el.textContent=i+1===clips.length?'Можно прослушать ещё раз.':'Следующая реплика · '+(i+2)+'/'+clips.length
        }
        source.start(offset);offset+=buffer.duration+.32
        return source
     })
   }catch(err){if(seq===speechSeq)el.textContent='Не удалось включить звук. Разреши аудио в браузере и повтори. Можно выбрать режим с текстом.'}
 }

 const elapsed=r=>Math.max(0,performance.now()-r.started)
 function remember(r){
    if(r.complete){save(r.cache,null);return}
    save(r.cache,JSON.stringify({key:r.key,n:r.q.done,state:r.m==='puzzle'?{...r.state,image:undefined}:r.state,history:r.history,elapsed:elapsed(r)}))
 }
 function rebase(r,x){r.budget=x;r.real=performance.now()}
 async function start(k){
    if(!learner()||!unlocked(k))throw Error('Сначала открой игру.')
    if(run||!room?.open)return
    const here=room,m=mode(k),t=topic(k)
    const job=lessons(k).find(x=>x.job===pendingJob&&x.open)?.job||''
    const q=await op('start',{game:k,job,difficulty:en(t)?difficulty||pref(t):'',listen:skillSet(t).includes('listening')&&listen})
    if(here!==room||!here.open){if(q.token)op('stop',{game:k,token:q.token}).catch(()=>{});return}
    if(q.ended){notice(q.reason);return}
    const cache='board.'+q.roundId
    let old
    try{old=JSON.parse(saved(cache));if(old?.key!==k||old?.n!==q.done)old=null}catch{}
    const game=boards[m]
    const r=run={key:k,topic:t,m,q,cache,job:q.job,game,started:performance.now()-(old?.elapsed||0),state:old?.state||game.create(t),
       history:old?.history||Array(q.done).fill(null),busy:false,complete:false,feedback:null,pulseAt:performance.now()+8000}
    if(m==='puzzle')r.state.image=activityArt(t,q)
    if(!old&&q.done){
       // Only the answered count and hits are authoritative across devices.
       // The fresh board can use the earlier earned moves, never award coins.
       for(let i=1;i<=q.done;i++)game.answer(r.state,i<=q.correct,i)
       if(!r.state.won&&!r.state.lost)r.state.msg='Раунд продолжен. Уже отвечено '+q.done+' из 10.'
    }
    rebase(r,q);remember(r);paint()
    r.ticker=setInterval(()=>tick(r),250)
    if(r.m==='target')movePointer(r)
 }
 function movePointer(r){
    if(run!==r||!room?.open)return
    if(!r.state.won&&!r.state.lost){
      const pointer=room.querySelector('.tgb-pointer')
      if(pointer)pointer.setAttribute('transform','translate('+r.game.position(r.state,elapsed(r))+' 0)')
      r.frame=requestAnimationFrame(()=>movePointer(r))
    }
 }
 async function stop(reload=true){
    const r=run
    if(!r)return
    quiet();run=null;clearInterval(r.ticker);cancelAnimationFrame(r.frame);remember(r)
    if(!r.complete&&r.q.token&&reload)try{await op('stop',{game:r.key,token:r.q.token})}catch{}
    if(reload&&enabled()&&learner()&&!run){if(r.reloaded)await r.reloaded;else await refresh();schoolRewards.refresh()}
 }
 async function interrupted(r,msg){
    if(run!==r)return
    const d=room
    const wait=stop(true)
    if(d&&room===d&&d.open)openDialog('<div class="tgStack"><h2>Игра приостановлена</h2><p>'+h(msg)+'</p><p>Сервер сохраняет учтённые ответы. Открой игру снова, чтобы проверить прогресс и доступ.</p>'+btn('detail','К игре',r.key,'tgMain')+btn('close','В каталог')+'</div>')
    await wait
 }
 function tick(r){
    if(run!==r||r.complete||!room?.open)return
    const cur=performance.now()
    const time=r.budget.left-(cur-r.real)/1000
    const el=room.querySelector('[data-clock]')
    if(el)el.textContent=mm(time)
    const speed=room.querySelector('[data-tg-speed]')
    if(speed)speed.textContent=mm((r.state.deadline-Date.now())/1000)
    if(r.busy||r.pulsing)return
    if(time<=0){interrupted(r,'Время этой игры, задания или игрового дня закончилось.');return}
    if(cur>=r.pulseAt&&!document.hidden){
       r.pulseAt=cur+8000
       const pre=r.q.qid
       r.pulsing=op('pulse',{game:r.key,token:r.q.token}).then(x=>{
          if(run!==r||r.complete||pre!==r.q.qid)return
          if(x.ended)return interrupted(r,x.reason)
          rebase(r,x)
          const note=room.querySelector('[data-pay]')
          if(note)note.textContent=payLimit(x.part,x.rate,x.room,x.used)+(x.mult>1?' ×'+x.mult:'')
       }).catch(e=>{if(!r.busy&&run===r&&!r.complete)interrupted(r,e.message)}).finally(()=>r.pulsing=null)
    }
 }
 function roundProgress(r){
    return '<div class="tgDots" aria-label="Ответов '+r.history.length+' из 10">'+each(10,i=>'<i class="'+(i<r.history.length?(r.history[i]===null?'tgPast':r.history[i]?'tgRight':'tgMiss'):i===r.history.length?'tgNext':'')+'"></i>')+'</div>'
 }
 function drawBoard(r){
    const s=r.state
    const head=s.won?'Победа!':s.lost?'Партия окончена':s.passive?'':r.m==='safe'?'Попыток '+s.moves:'Ходов '+s.moves
    return `<div class="tgBoardHead"><b>${h(modes[r.m])}</b><span>${head}</span></div>
        <div class="tgPlayArea">${r.game.view(s)}</div>
        <p role="status" class="tgHint">${h(s.msg||'')}</p>
        ${r.complete&&s.moves&&!s.won&&!s.lost&&!s.passive?'<small>Можно доиграть заработанные ходы. Награда за раунд уже рассчитана.</small>':''}`
 }
 function playBoard(key){
    const r=run
    if(!r||!room?.open||r.busy||!r.game.move||r.state.won||r.state.lost)return
    if(!r.game.move(r.state,String(key),elapsed(r)))return
    remember(r)
    const box=room.querySelector('[data-board]')
    box.innerHTML=drawBoard(r)
    const btn=[...box.querySelectorAll('button[data-tg="cell"]:not(:disabled)')].find(b=>b.dataset.value===key)
    if(btn)btn.focus({preventScroll:true})
 }
 function optionsFor(r){
    const q=r.q
    const opts=r.m==='truth'?['Верю','Не верю']:q.options
    return (r.m==='truth'?'<div class="tgProposal"><small>Предложенный ответ</small><b>'+h(q.options[0])+'</b></div>':'')+
    '<div class="tgChoices">'+opts.map((v,i)=>btn('answer','<span aria-hidden="true">'+('АБВ'[i])+'</span><span>'+h(v)+'</span>',i,'tgChoice')).join('')+'</div>'
 }
 function outcome(x){
    const reduced=x.capped?'<p class="tgAlert">Лимит сеанса учитывает только '+x.counted+' из '+x.full+' базовых монет. До следующего сеанса остаётся '+mm(x.part*1800-x.used)+' игры.</p>':''
    const carry=x.fraction?'<small>Остаток '+(x.fraction/10000).toLocaleString('ru',{maximumFractionDigits:4})+' монеты сохранён до 18:00 мск.</small>':''
    return `<div class="tgOutcome"><span>Раунд завершён</span><strong>${x.correct}/10 · ${x.correct*10}%</strong><b>+${coins(x.gain)}</b></div>
     ${reduced}<small>По шкале ${x.full} · учтено ${x.counted} · ставка ${pct(x.rate)} · ×${x.mult}. ${!x.full?'Школа установила нулевую награду для этого результата.':''}</small>${carry}`
 }
 function feedbackView(r){
    const x=r.feedback
    return `<div class="tgStack tgFeedback" role="status">
       ${x.complete?outcome(x):''}
       <h3 class="${x.hit?'good':'bad'}">${x.hit?'Верно!':'Правильный ответ'} · ${h(x.answer)}</h3>
       ${x.transcript?.length?'<details class="tgGuide"><summary>Расшифровка записи</summary><p lang="en">'+h(x.transcript.join('\n'))+'</p></details>':''}
       <p>${h(x.explain)}</p>
       <div class="tgRow">${btn('next',x.complete?'Итоги и ДЗ':'Дальше →','','tgMain')}
       ${x.complete?btn('again','Ещё раунд',r.key):''}</div></div>`
 }
 function paint(){
    const r=run
    if(!r||!room?.open)return
    const shown=r.shown||r.q,x=r.budget
    const audio=shown.speech?.length&&!r.feedback
    openDialog(`<div class="tgStack tgSession" data-unit="${h(r.key)}">
      <div class="tgRow tgBetween"><span class="tgMeta">${h(modes[r.m])} · ${h(gradeKey(r.topic).split(' · ')[0])}${shown.difficulty?' · '+h(shown.difficulty):''}</span>
       ${r.complete?'':btn('end','Приостановить','','tgSmall')}</div>
      <h2>${h(r.topic.title)}</h2>
      <div class="tgRow tgBetween"><b>${r.complete?'10 из 10':'Вопрос '+(shown.done+1)+' из 10'}</b>
       <span class="tgMeta">Верно ${r.q.correct}</span>${r.complete?'':'<b data-clock>'+mm(x.left-(performance.now()-r.real)/1000)+'</b>'}</div>
      ${roundProgress(r)}<small data-pay>${payLimit(x.part,x.rate,x.room,x.used)}${x.mult>1?' ×'+x.mult:''}</small>
      <div class="tgArena">
        <section class="tgStack tgQuiz">
        <div class="tgQuestionArt">${activityArt(r.topic,shown)}</div>
        <div class="tgPrompt">${h(shown.prompt)}</div>
        ${audio?'<div class="tgSound"><div class="tgRow">'+btn('say','▶ Слушать','1','tgMain')+btn('say','Медленнее','0.73')+btn('silence','Стоп')+'</div><small role="status" data-audio-state>Английская речь. Повторяй сколько нужно.</small></div>':''}
        ${r.feedback?feedbackView(r):optionsFor(r)}</section>
        <section class="tgStack tgSide"><div data-board class="tgStack">${drawBoard(r)}</div>
        <details class="tgGuide"><summary>Как играть</summary><p>${h(r.game.how)}</p><p>Ответь на все 10 вопросов. Награда по шкале зависит от ответов, ставки и доступного остатка. Игровые ходы не меняют выплату.</p>${scaleInfo()}</details></section>
      </div></div>`,true)
    if(r.complete)room.querySelector('.tgOutcome')?.scrollIntoView({block:'nearest'})
 }
 async function answer(choice){
    const r=run
    if(!r||r.busy||r.feedback||r.complete)return
    r.busy=true;quiet()
    for(const e of room.querySelectorAll('[data-tg="answer"]')){e.disabled=true;e.classList.toggle('isOn',Number(e.dataset.value)===choice)}
    try{
      if(r.pulsing)await r.pulsing
      if(run!==r)return
      const x=await op('answer',{game:r.key,token:r.q.token,qid:r.q.qid,choice})
      if(run!==r)return
      if(x.ended)return interrupted(r,x.reason)
      r.shown=r.q;r.feedback=x;r.q=x;r.complete=x.complete;r.history.push(x.hit)
      rebase(r,x);r.pulseAt=performance.now()+8000
      if(x.complete){clearInterval(r.ticker);data.balance+=x.gain;pendingJob=x.job}
      r.game.answer(r.state,x.hit,x.done)
      remember(r);paint()
      if(x.complete){r.reloaded=refresh();await r.reloaded}
    }catch(e){if(run===r)await interrupted(r,e.message)}
    finally{r.busy=false}
 }
 async function finish(again=false){
    const r=run
    if(!r||(r.busy&&!r.complete))return
    const k=r.key,previous=room
    const x=r.feedback
    r.busy=true
    await stop(true)
    if(room!==previous||!room?.open)return
    if(again&&unlocked(k)&&left(k)>0){await start(k);return}
    if(!r.complete){details(k);return}
    openDialog(`<div class="tgStack" data-unit="${h(k)}"><h2>${h(modes[r.m])}</h2><p>${h(r.topic.title)}</p>
    ${outcome(x)}<p>Баланс после раунда · <b>${coins(data.balance)}</b></p>
    ${homework(k)}<div class="tgRow">${btn('detail','К игре',k,'tgMain')+btn('close','В каталог')}</div>${ruleBook()}</div>`)
 }


 function followFilters(){
    limit=16;draw()
    const sr=main()?.querySelector('.tgFilters')
    if(sr&&(sr.getBoundingClientRect().top>innerHeight*.66||sr.getBoundingClientRect().top<0))sr.scrollIntoView({block:'start'})
 }
 async function change(e){
   const el=e.target
   try{
     if(el.matches('[data-tg-section]')){section=el.value;followFilters()}
     if(el.matches('[data-tg-filter]')){filter=el.value;followFilters()}
     if(el.matches('[data-person]')&&room?.open){if(room.querySelector('[data-budget]'))await budget();else await showAccess()}
     if(el.matches('[data-taught]'))drawTaught()
     if(el.matches('[data-issue]')&&room?.querySelector('[data-quota]'))await quota()
   }catch(err){notice(err.message)}
 }
 function redrawLevel(k){
    draw();if(room?.open&&k)details(k)
 }
 function notifyPanel(msg,body=''){
   openDialog('<div class="tgStack"><h2>'+h(msg)+'</h2>'+body+btn('close','Готово','','tgMain')+'</div>')
 }
 function statusLine(message){
    if(!room?.open)return
    const node=document.createElement('div')
    node.className='tgAlert';node.setAttribute('role','status');node.textContent=message
    room.querySelector('.tgInside').prepend(node);room.scrollTop=0
 }
 async function click(e){
    const b=e.target.closest?.('button[data-tg]')
    if(!b||!b.closest('.tgWrap')||b.disabled||b.dataset.busy||b.closest('.tgTask'))return
    const a=b.dataset.tg,key=b.dataset.value,k=b.closest('[data-unit]')?.dataset.unit
    e.preventDefault()
    b.dataset.busy='1'
    if(!room?.open)dialogOrigin=b
    const saving=['saveRates','savePromo','stopPromo','savePrice','limit','extend','doGrant','confirm','assign','submit'].includes(a)
    const pane=saving?b.closest('.tgInside'):null
    const previous=pane?b.innerHTML:null
    const controls=pane?[...pane.querySelectorAll('button:enabled,select:enabled,input:enabled')]:[]
    if(pane){
       pane.querySelector(':scope > .tgAlert[role=status]')?.remove()
       const stale=room.querySelector('.tgError')
       if(stale)stale.textContent=''
       pane.setAttribute('aria-busy','true')
       controls.forEach(el=>el.disabled=true)
       b.textContent='Сохраняем…'
    }
    try{
       if(a==='close')return room?.close()
       if(a==='refresh')return await refresh()
       if(a==='tab'){
          tab=key;pending='';pendingJob='';focusSlot=null;clearFilters()
          if(!sample)render()
          return
       }
       if(!data)throw Error('Подождите загрузки каталога.')
       if(a==='library')return playLibrary.open()
       if(a==='create')return playAuthor.create({})
       if(a==='unfocus'){focusSlot=null;clearFilters();draw();return}
       if(a==='subject'){clearFilters();schoolSubject=key;publicHash('');followFilters();return}
       if(a==='level'){level=key;section='';followFilters();return}
       if(a==='skill'){skill=key;section='';followFilters();return}
       if(a==='extra'){extra=!extra;section='';publicHash('');followFilters();return}
       if(a==='difficulty'){difficulty=key;followFilters();return}
       if(a==='cefr'){
          const t=topic(k||selected)
          try{localStorage.setItem(prefKey(t),key)}catch{}
          difficulty='';redrawLevel(k);return
       }
       if(a==='listen'){listen=key==='yes';redrawLevel(k);return}
       if(a==='clear'){
          if(tab==='open'){tab='all';clearFilters();render();return}
          clearFilters(!!schoolSubject);publicHash('');draw();return
       }
       if(a==='more'){
          const pos=limit
          limit+=24;updateList(main())
          main().querySelectorAll('.tgCard')[pos]?.focus({preventScroll:true})
          return
       }
       if(a==='theme'){chooseTheme(key);return}
       if(a==='showTopic'){tab='all';selected=key;render();return}
       if(a==='back'){
          const before=selected;selected='';publicHash('');draw()
          const el=[...main().querySelectorAll('[data-tg="theme"]')].find(el=>el.dataset.value===before)
          if(el){window.scrollTo(0,scrollTopic);el.focus({preventScroll:true})}
          else main()?.querySelector('.tgFilters')?.scrollIntoView({block:'start'})
          return
       }
       if(a==='detail'){
          if(run)return
          pendingJob=b.dataset.job||''
          details(key);return
       }
       if(a==='job'){pendingJob=key;details(k);return}
       if(sample)return
       if(a==='buy'){confirmBuy(k,key);return}
       if(a==='confirm'){
          const p=price(k)
          await mutate('buy',{game:k,method:key,amount:key==='rent'?p.rent:p.price,rev:p.rev})
          await refresh()
          if(room?.open&&b.isConnected){details(k);statusLine(key==='rent'?'Игра доступна 7 дней.':'Игра открыта навсегда.')}
          schoolRewards.refresh();return
       }
       if(a==='start')return await start(key)
       if(a==='answer')return await answer(+key)
       if(a==='cell')return playBoard(key)
       if(a==='say')return say(+key)
       if(a==='silence'){quiet();const msg=room.querySelector('[data-audio-state]');if(msg)msg.textContent='Остановлено.';return}
       if(a==='end')return await finish()
       if(a==='next'){
          if(!run||!run.feedback)return
          if(run.complete)return await finish()
          if(run.m==='safe')run.state.show=false
          run.shown=run.feedback=null;remember(run);paint();return
       }
       if(a==='again')return await finish(true)
       if(a==='submit'){
          await mutate('send',{game:k,job:key});pendingJob=''
          await refresh()
          if(room?.open&&b.isConnected)notifyPanel('Результат у преподавателя','<p>После принятия ДЗ школа начислит награду по твоей ставке. Проверь её в разделе «Кошелёк и подарки → История монет».</p>')
          return
       }
       if(!staff())return
       if(a==='rates'){rates();return}
       if(a==='standard'){
          room.querySelector('.tgInside > .tgAlert[role=status]')?.remove()
          ;[1,1,1,1,1,1,2,3,4,5,5].forEach((n,i)=>room.querySelector('[data-rate-'+i+']').value=n)
          return
       }
       if(a==='saveRates'){
          const amounts=Array.from({length:11},(_,i)=>takeNumber('rate-'+i))
          await mutate('scale',{amounts,revision:+key});await refresh()
          if(room?.open&&b.isConnected){rates();statusLine('Шкала сохранена для всех игр школы.')}
          return
       }
       if(a==='promotion'){promotion(key);return}
       if(a==='savePromo'||a==='stopPromo'){
          const target=k==='*'?{all:true}:{game:k}
          await mutate('promo',{...target,rev:+key,mult:a==='stopPromo'?1:+val('promo'),minutes:a==='stopPromo'?0:takeNumber('length')})
          await refresh()
          if(room?.open&&b.isConnected){if(k==='*')rates();else details(k);statusLine(a==='stopPromo'?'Акция остановлена.':'Акция запущена.')}
          return
       }
       if(a==='price'){editPrice(key);return}
       if(a==='savePrice'){
          await mutate('price',{game:k,rev:+key,price:takeNumber('price'),rent:takeNumber('rent'),mult:+val('mult')})
          await refresh();if(room?.open&&b.isConnected){details(k);statusLine('Цена и множитель сохранены.')}return
       }
       if(a==='access'||a==='topicAccess'||a==='lessonTopic'){
          if(a==='lessonTopic'&&focusSlot)who=pair(focusSlot.pair)?.pupil
          return await access(key||data.topics[0].id+'~life',!key?'global':a==='access'?'game':'topic')
       }
       if(a==='grant'){wantGrant(k,key,b.dataset.enable==='1');return}
       if(a==='cancelGrant')return await access(k,key)
       if(a==='doGrant'){
          const {personKey,kind,enable,slot}=b.dataset
          const extra=key==='lesson'?{slot,pair:by(S.slots,slot)?.pair}:{}
          await mutate('grant',{pupil:personKey,game:k,scope:key,enable:enable==='1',...extra})
          if(room?.open&&b.isConnected){
             await access(k,kind)
             statusLine((key==='game'?'Игра подарена. ':key==='lesson'?'Связь с уроком обновлена. ':'Доступ обновлён. ')+nameOf(personKey))
          }
          return
       }
       if(a==='time')return await timeSettings()
       if(a==='limit'||a==='extend'){
          if(!limitInfo?.canEdit)return
          const x={pupil:val('person'),revision:limitInfo.revision}
          if(a==='limit')await mutate('limit',{...x,minutes:key==='clear'?-1:takeNumber('minutes'),today:val('length')==='today'})
          else await mutate('extend',{...x,minutes:takeNumber('extra'),sessions:takeNumber('sessions')})
          if(room?.open&&b.isConnected){await timeSettings();statusLine('Настройки времени сохранены.')}
          return
       }
       if(a==='issue')return await issue([k],key==='job')
       if(a==='bag')return await issue(bag,true)
       if(a==='pick'){addGame(key);draw();details(key);statusLine(bag.includes(key)?'Игра добавлена в список ДЗ. Выберите ещё игры или выдайте список.':'Игра убрана из списка.');return}
       if(a==='append'){
          rememberAssignment()
          for(const unit of assigning)if(!bag.includes(unit))addGame(unit)
          schoolSubject=topic(bag[0]).subject
          if(selected&&topic(selected).subject!==schoolSubject)selected=''
          if(!selected)selected=topic(bag[0]).id
          room.close();draw();return
       }
       if(a==='removePart'){
          rememberAssignment()
          bag=bag.filter(v=>v!==key);return await issue(assigning.filter(v=>v!==key),true)
       }
       if(a==='emptyBag'){bag=[];savedPair=savedDeadline='';draw();return}
       if(a==='assign'){
          const hw=key==='job'
          const date=hw?parse(val('due')):0
          if(hw&&(!date||date<=clock()))throw Error('Укажите будущий срок сдачи по Москве.')
          const target=hw?{pair:val('issue'),due:date,games:assigning.slice()}:{slot:val('issue'),pair:by(S.slots,val('issue'))?.pair}
          const out=await mutate('issue',{game:k,...target})
          if(hw){bag=bag.filter(x=>!target.games.includes(x));savedPair=target.pair;savedDeadline=''}
          focusSlot=null;await refresh()
          if(room?.open&&b.isConnected)notifyPanel(out.job?'Задание выдано':'Игра прикреплена','<p>'+h(titlePair(pair(target.pair)))+'</p><p>'+h(hw?gameCount(out.count)+' · до '+when(date)+' мск':label(k))+'</p>')
          return
       }
    }catch(err){notice(err.message||'Попробуйте ещё раз.')}
    finally{
       if(pane?.isConnected){
          pane.removeAttribute('aria-busy')
          controls.forEach(el=>el.disabled=false)
          b.innerHTML=previous
       }
       delete b.dataset.busy
    }
 }
 if(sample){
    const host=document.querySelector('[data-tk-home]')
    host.innerHTML=hub();mount(host)
    window.addEventListener('hashchange',()=>{if(room?.open){const old=room;room=null;old.close()}load(host)})
    document.querySelectorAll('[data-revizor] a[href^="#"]').forEach(el=>el.addEventListener('click',()=>{
       if(location.hash===el.hash){route='';load(host)}
    }))
 }else{
    document.addEventListener('visibilitychange',()=>{
       if(document.hidden)quiet()
       else if(run)tick(run)
       else if(learner()&&data?.day?.reset<=clock()&&main()?.isConnected)refresh()
    })
    window.addEventListener('pagehide',()=>{if(run)stop(true)})
 }
 return {enabled,view,hub,legacy,mount,reset,links}
})()

