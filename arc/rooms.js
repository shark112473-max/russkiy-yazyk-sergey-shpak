
(()=>{
const r=RV, {app,esc,$,live,seed,main,quiz,find}=r;
const aliases=['Лис','Ястреб','Панда','Рысь','Кит','Барс','Сова','Енот','Дельфин','Орёл','Ирбис','Тигр','Феникс'];
const player=id=>({id,name:aliases[id],score:0,lane:1,progress:0,color:['#39f0c3','#fab53c','#df72fc','#66d4ff','#ff7764','#a6a2ff'][id%6]});
const prefix='revizor-'+(live?'q':'a')+'-5-';
const home=live?'#home':'#arcade';
const bar=(title)=>`<div class="rv-crumb"><a href="${home}">← Выйти</a><b>${esc(title)}</b></div>`;
function screen(title,text,task=''){
 app.innerHTML=bar(live?'Квиз':'Аркады')+`<section class="rv-panel"><h2>${esc(title)}</h2><p>${esc(text)}</p>${task}</section>`;scrollTo(0,0)
}
let load3d;
function prepare(g){
 if(g.quiz||g.id==='fleet')return Promise.resolve();
 if(!load3d)load3d=(async()=>{
 for(const src of ['three.min','gt','rail','marine']){
 await new Promise(resolve=>{const script=document.createElement('script');script.onload=script.onerror=resolve;script.src='arc/'+src+'.js?v=5';document.head.append(script)})
 }
 })();return load3d
}
function match(s){
 const {g,config,signal}=s;
 if(signal.aborted)return;
 s.deck=r.deck(config.pack,config.seed,g.id==='fleet'?160:10);
 document.body.classList.add('in-match');window.RVSfx?.start(g.id);
 app.innerHTML=bar(g.title)+`<div class="rv-match"></div>`;s.el=$('.rv-match');scrollTo(0,0);
 if(g.quiz||g.id==='fleet'){
  const fx=document.createElement('button');const enabled=window.RVSfx?.enabled!==false;fx.textContent=enabled?'Звук ✓':'Звук ×';fx.className='rv-fx';fx.setAttribute('aria-pressed',String(enabled));
  fx.onclick=()=>{const on=fx.getAttribute('aria-pressed')!=='true';fx.setAttribute('aria-pressed',String(on));fx.textContent=on?'Звук ✓':'Звук ×';window.RVSfx?.wake();window.RVSfx?.enable(on)};
  $('.rv-crumb').append(fx);
 }
 s.finish=(title,desc='')=>{s.ended=true;
 if(signal.aborted)return;
 s.el.innerHTML=`<div class="rv-panel"><h2>${esc(title)}</h2><p>${esc(desc)}</p><button class="btn" id="rv-again">Ещё раз</button></div>`;
 $('#rv-again').onclick=()=>r.go('#play/'+g.id+'/'+s.mode+'/'+config.pack);scrollTo(0,0)
 };
 if(g.quiz)r.quizGame(s);else if(g.id==='fleet')r.fleet(s);else r.play(s)
}
function start(config){
 window.RVSfx?.wake();
 const {mode,id}=config,g=find(id),signal=r.signal;
 if(!['solo','local','practice'].includes(mode))return connect(config);
 const players=id==='fleet'?[{...player(0),name:'Капитан 1'},{...player(1),name:mode==='solo'?'Бот':'Капитан 2'}]:[player(0)];
 screen('Готовим игру','Загружаем сцену…');
 prepare(g).then(()=>match({config,g,players,host:true,mode,me:0,signal,send(){}}))
}
function connect(config,pin=String(1000000+seed()%9000000),attempt=0){
 const host=!!config, signal=r.signal;
 let peer,upstream,started=false,ready=false,closed=false,s=null,index=1;
 const clients=new Map();
 let people=host&&!live?[player(0)]:[];
 const leave=()=>{if(!closed&&!host&&upstream?.open)tell(upstream,{k:'leave'})};
 const pageExit=e=>{if(!e.persisted)leave()};
 window.addEventListener('pagehide',pageExit);
 const monitor=setInterval(()=>{
   if(closed)return;
   if(!host&&upstream?.open)tell(upstream,{k:'ping'});
   if(host)for(const c of clients.values())if(performance.now()-c.lastSeen>23000){c.drop?.();c.close()}
 },2400);
 const cleanup=()=>{
   if(closed)return;
   const flush=!host&&upstream?.open;
   leave();closed=true;clearTimeout(deadline);clearInterval(monitor);
   window.removeEventListener('pagehide',pageExit);
   if(flush)setTimeout(()=>peer?.destroy(),140);else peer?.destroy()
 };
 const deadline=setTimeout(()=>{
   if(closed||signal.aborted)return;
   if(!host&&attempt<3&&!config){cleanup();connect(null,pin,attempt+1);return}
   fail('Не удалось подключиться. Проверь сеть и повтори попытку.')
 },host?18500:[6300,7200,9000,12000][attempt]);
 signal.addEventListener('abort',cleanup,{once:true});
 function fail(msg){
   if(closed)return;cleanup();r.clear();
   screen('Комната недоступна',msg,`<button class="btn" id="rv-retry">Повторить</button>${r.joinForm()}`);$('#rv-retry').onclick=()=>host?r.start(config):connect(null,pin)
 }
 function tell(conn,obj){if(!closed&&conn?.open)conn.send(obj)}
 function send(obj,who){
  const data={k:'m',obj};if(host){clients.forEach((c,id)=>{if(who==null||id===who)tell(c,data)})}else tell(upstream,data)
 }
 function create(me){
 const g=find(config.id);s={host,g,config,mode:config.mode,me,players:people.map(p=>({...p})),signal,send,pin};
 const pending=[];s.ondata=(o,id)=>pending.push([o,id]);const previous=s.ondata;
 prepare(g).then(()=>{if(closed)return;match(s);if(s.ondata!==previous)for(const [data,n]of pending)s.ondata(data,n)})
 }
 function valid(cfg){
   return cfg&&find(cfg.id)?.quiz===live&&Number.isInteger(cfg.seed)&&typeof cfg.pack==='string'&&(Object.hasOwn(ArenaData.packTitles,cfg.pack)||topics.some(t=>t.id===cfg.pack))&&(live?cfg.mode==='host':['duo','group'].includes(cfg.mode))
 }
 function broadcast(){clients.forEach((c,id)=>tell(c,{k:'list',ids:people.map(p=>p.id),id,config}));lobby(0)}
 function lobby(me){
   const g=find(config.id),limit=live?12:config.mode==='duo'?2:6,min=live&&g.id!=='team'?1:2;
   const link=(live?quiz:main)+'#join/'+pin,qr=qrcode(0,'M');qr.addData(link);qr.make();
   app.innerHTML=bar(g.title)+`<section class="rv-lobby"><div><div class="rv-label">${host?'КОД КОМНАТЫ':'ТЫ В КОМНАТЕ'}</div><h1 id="rv-pin">${pin}</h1>${host?`<button class="btn yellow" id="rv-invite">Скопировать приглашение</button>`:`<p>Твой позывной — ${aliases[me]}. Ждём старта.</p>`}</div>${host?qr.createSvgTag(5,18):''}</section>
   <section class="rv-panel"><h2>${live?'Ученики':'Игроки'} · ${people.length} из ${limit}</h2><div class="rv-pilots">${people.map((p,i)=>`<span>${p.name}${g.id==='team'?(i%2?' · Оранжевые':' · Синие'):''}${p.id===me?' (ты)':''}</span>`).join('')||'Пригласи участников'}</div>
   ${host?`<button class="btn" id="rv-launch" ${people.length<min||!ready?'disabled':''}>${ready?'Начать игру':'Готовим сцену…'}</button><p>Минимум ${min} ${min===1?'участник':'участника'}. Оставь вкладку открытой до конца игры. Отправляй приглашение только своим ученикам.</p>`:''}
   <small>Устройства связываются через WebRTC. В некоторых сетях соединение может быть ограничено.</small></section>`;
   if(host){
    $('#rv-invite').onclick=()=>r.copy(link);
    $('#rv-launch').onclick=()=>{
     if(people.length<min||started||!ready)return;started=true;
     clients.forEach(c=>tell(c,{k:'start'}));create(0)
    }
   }
 }
 screen('Подключаемся',host?'Создаём комнату…':attempt?'Повторяем подключение · '+(attempt+1)+' из 4':'Ищем комнату '+pin+'…');
 try{peer=new Peer(host?prefix+pin:prefix+'player-'+seed().toString(36)+'-'+seed().toString(36))}catch{return fail('Нет связи с сервером комнат.')}
 peer.on('error',e=>{if(closed)return;if(started&&e.type==='network')return;if(host&&e.type==='peer-unavailable')return;
   fail(e.type==='peer-unavailable'?'Проверь код и убедись, что ведущий открыл комнату.':'Проверь подключение или попробуй другую сеть.')});
 if(host){
   peer.on('open',()=>{if(closed)return;clearTimeout(deadline);lobby(0);prepare(find(config.id)).then(()=>{ready=true;if(!closed&&!started)lobby(0)})});
   peer.on('connection',c=>{
     let id;
     c.on('open',()=>{
       if(closed)return;
       const max=live?12:config.mode==='duo'?1:5;
       if(started||clients.size>=max){tell(c,{k:'full'});setTimeout(()=>c.close(),500);return}
       id=1;while(clients.has(id))id++;
       people.push(player(id));c.lastSeen=performance.now();clients.set(id,c);broadcast()
     });
     c.on('data',d=>{
       if(closed||clients.get(id)!==c)return;
       c.lastSeen=performance.now();
       if(d?.k==='leave'){c.drop();c.close();return}
       if(started&&d?.k==='m'&&d.obj&&typeof d.obj==='object')s?.ondata?.(d.obj,id)
     });
     c.drop=()=>{
       if(closed||clients.get(id)!==c)return;
       clients.delete(id);people=people.filter(p=>p.id!==id);
       if(!started)broadcast();else{if(config.id==='fleet'&&!s?.ended)return fail('Второй игрок покинул бой.');r.notify(aliases[id]+' вышел из игры');s?.onleave?.(id)}
     };
     c.on('close',c.drop)
   })
 }else{
   let me;
   peer.on('open',()=>{
    if(closed)return;upstream=peer.connect(prefix+pin,{reliable:true,serialization:'json'});
    upstream.on('data',d=>{
     if(closed||!d)return;
     if(d.k==='full')return fail('Игра уже началась или свободных мест нет.');
     if(d.k==='list'&&!started&&valid(d.config)&&Array.isArray(d.ids)&&d.ids.length<=12&&d.ids.every(id=>Number.isInteger(id)&&id>=0&&id<=12)&&d.ids.includes(d.id)){
       clearTimeout(deadline);me=d.id;people=d.ids.map(player);config=d.config;prepare(find(config.id));lobby(me)
     }else if(d.k==='start'&&!started&&config){started=true;create(me)}
     else if(d.k==='m'&&started&&d.obj&&typeof d.obj==='object')s?.ondata?.(d.obj,0)
    });
    upstream.on('close',()=>{if(closed)return;if(s?.ended){r.notify('Ведущий закрыл комнату');return}fail('Ведущий закрыл комнату или связь прервалась.')})
   })
 }
}
r.start=start;r.join=pin=>connect(null,pin)
})();

