
(()=>{
const {esc,$,notify}=RV;
let fx=true;
function wake(){window.RVSfx?.wake()}
function effect(ok,coin=false){window.RVSfx?.event(coin?'coin':ok?'correct':'wrong')}
RV.play=s=>{
 const {el,g,players,host,me,signal,deck,mode}=s,online=mode!=='solo',myself=players.find(p=>p.id===me);
 let raf,prev=0,game,score=0,coins=0,streak=0,correct=0,history=[],phase='init',lastUpdate=0,auto=0,pressed=new Map(),startTime=0;
 const opts={signal};
 el.innerHTML=`<section class="rv-console"><div class="rv-hud"><b id="rv-round"></b><span id="rv-points">0 очков</span><span class="rv-coin">◉ <b id="rv-coins">0</b></span><button id="rv-sound" aria-label="Звуковые эффекты"></button><button id="rv-enlarge" title="На весь экран" aria-label="На весь экран">⛶</button>${g.id==='race'?'<button id="rv-camera" aria-label="Камера">Камера</button>':''}${!online?'<button id="rv-pause">Пауза</button>':''}</div>
 <div id="rv-question"></div><div class="rv-field"><div><canvas width="960" height="540" id="rv-canvas" aria-label="${g.title}"></canvas><div id="rv-overlay"></div></div>
 <div class="rv-controls"><div class="rv-dpad">${['left','up','down','right'].filter(k=>!['race','rail','peak'].includes(g.id)||['left','right'].includes(k)).map(k=>`<button data-key="${k}" aria-label="${({left:'Влево',up:'Вверх',down:'Вниз',right:'Вправо'})[k]}">${({left:'←',up:'↑',down:'↓',right:'→'})[k]}</button>`).join('')}</div><button data-key="action">${g.action}</button></div></div><div id="rv-players"></div></section><p class="rv-instruct">${g.help}</p>`;
 const can=$('#rv-canvas'),overlay=$('#rv-overlay'),held=new Set(),api={
  ctx:can.getContext('2d'),w:960,h:540,index:0,total:deck.length,players:players.filter(p=>p.id!==me),held,answer,demo:false,
  coin(n=1){if(phase!=='running')return;coins=Math.max(0,coins+n);$('#rv-coins').textContent=coins;if(n>0)effect(true,true)},
  report({lane,progress}){myself.lane=lane;myself.progress=(api.index+progress)/deck.length}
 };
 function ui(){
   const q=deck[api.index],long=q.options.some(w=>w.length>13);
   api.q={...q,options:long?['А','Б','В']:q.options};
   $('#rv-round').textContent=`${api.index+1} / ${deck.length}`;
   $('#rv-points').textContent=`${score} очк.`;
   $('#rv-question').innerHTML=`<b>${esc(q.prompt)}</b>${long||innerWidth<700?`<div>${q.options.map((o,i)=>`<span><i>${long?'АБВ'[i]:i+1}</i> ${esc(o)}</span>`).join('')}</div>`:''}`;
 }
 function sound(){fx=window.RVSfx?.enabled??fx;const b=$('#rv-sound');b.textContent=fx?'Звук ✓':'Звук ×';b.setAttribute('aria-pressed',fx)}
 sound();$('#rv-sound').onclick=()=>{fx=!fx;window.RVSfx?.enable(fx);wake();sound()};
 function focus(){
   document.body.classList.toggle('cinema');scrollTo(0,0);
   $('#rv-enlarge').title=document.body.classList.contains('cinema')?'Свернуть':'На весь экран'
 }
 $('#rv-enlarge').onclick=focus;
 function table(){
  if(!online)return '';
  return `<div class="rv-league">${players.slice().sort((a,b)=>b.score-a.score).map(p=>`<div><b style="color:${p.color}">${p.name}${p.id===me?' · ты':''}</b> ${p.score} ${p.left?'вышел':p.done?'✓':''}<div style="background:${p.color};width:${Math.max(0,Math.min(100,p.progress*100))}%"></div></div>`).join('')}</div>`
 }
 function send(){
  if(!online)return;
  myself.score=score;
  if(host)s.send({type:'rank',pilots:players.map(({id,lane,progress,score,done,left})=>({id,lane,progress,score,done,left}))});
  else s.send({type:'step',score,lane:myself.lane,progress:myself.progress,done:myself.done});
  ranks()
 }
 function ranks(){
   if(!online||signal.aborted)return;
   const l=$('#rv-players');if(l)l.innerHTML=table();
   if(myself.done&&players.every(p=>p.done||p.left)){
    const note=$('#rv-rank-note');if(note)note.textContent='Финиш · '+(1+players.filter(p=>p.score>score&&!p.left).length)+' место';
    s.ended=true
   }
 }
 function apply(p,o){
   if(!p||!o)return;
   for(const key of ['progress','lane','score'])if(Number.isFinite(o[key]))p[key]=Math.max(0,Math.min(key==='progress'?1:key==='lane'?2:50000,o[key]));
   if(o.done===true)p.done=true
 }
 s.ondata=(o,id)=>{
   if(host&&o.type==='step'){apply(players.find(p=>p.id===id),o);if(myself.done)send()}
   if(!host&&o.type==='rank'&&Array.isArray(o.pilots)){
    players.forEach(p=>{const t=o.pilots.find(z=>z?.id===p.id);if(p.id!==me&&t){apply(p,t);p.left=!!t.left}});ranks()
   }
 };
 s.onleave=id=>{const p=players.find(t=>t.id===id);if(p)p.left=true;send()};
 function update(t){
  if(signal.aborted||phase==='end')return;
  if(phase==='running'){
   const dt=Math.min(.05,(t-prev)/1000);
   if(!['race','rail','peak','armor','space'].includes(g.id))myself.progress=(api.index+Math.min(.9,(t-startTime)/15000))/deck.length;
   const steps=Math.max(1,Math.ceil(dt*60));for(let i=0;i<steps&&phase==='running';i++)game.update(dt/steps);
   game.draw();window.RVSfx?.tick({index:api.index,progress:myself.progress,lane:myself.lane,keys:[...held],t:t/1000})
  }
  if(online&&t-lastUpdate>160){send();lastUpdate=t}
  prev=t;raf=requestAnimationFrame(update)
 }
 function run(){
   if(signal.aborted)return;
   wake();window.RVSfx?.event('resume');phase='running';prev=startTime=performance.now();overlay.hidden=true;overlay.replaceChildren();can.focus({preventScroll:true})
 }
 function ready(){
   phase='ready';overlay.hidden=false;let n=online?3:2;
   function tick(){if(!n)return run();overlay.innerHTML=`<button class="rv-count" aria-label="Старт">${n--}</button>`;if(!online)overlay.firstChild.onclick=()=>{clearTimeout(auto);run()};auto=setTimeout(tick,online?950:410)}
   tick()
 }
 function answer(i){
   if(phase!=='running')return;phase='review';held.clear();
   const q=deck[api.index],ok=i===q.correct;
   const add=ok?800+Math.min(200,50*streak)+Math.max(0,150-Math.floor((performance.now()-startTime)/100)):0;
   if(ok){correct++;streak++}else streak=0;
   score+=add;myself.progress=(api.index+1)/deck.length;
   history.push({q,ok,i});effect(ok);send();
   $('#rv-points').textContent=score+' очк.';
   overlay.hidden=false;
   overlay.innerHTML=`<div class="rv-answer ${ok?'rv-ok':''}"><strong>${ok?'Верно! +'+add:'Правильный ответ'} · ${esc(q.options[q.correct])}</strong><p>${esc(q.explain)}</p><button id="rv-next" class="btn small">${api.index+1===deck.length?'К итогам':'Дальше →'}</button></div>`;
   $('#rv-next').onclick=advance;
   if(online)auto=setTimeout(advance,5000)
 }
 function advance(){
   if(signal.aborted||phase!=='review')return;
   clearTimeout(auto);
   if(++api.index===deck.length)return finish();
   ui();game.next();run()
 }
 function finish(){
   phase='end';window.RVSfx?.event('win');cancelAnimationFrame(raf);game.destroy?.();game=null;document.body.classList.remove('cinema');
   myself.done=true;score+=coins*5;myself.progress=1;send();
   const key=`revizor.best.${g.id}.${s.config.pack}`;let best=score;
   try{best=Math.max(+localStorage.getItem(key)||0,score);localStorage.setItem(key,best)}catch{}
   el.innerHTML=`<div class="rv-panel rv-results"><h1 id="rv-rank-note">${online?'Ждём остальных участников':'Финиш!'}</h1><h2>${score} очков</h2><p>Верно ${correct} из ${deck.length} · Монеты ${coins} × 5 · Рекорд ${best}</p><div id="rv-players"></div><a class="btn" href="#arcade">К играм</a> <button class="btn soft" id="rv-replay">${online?'Выйти из комнаты':'Ещё раз'}</button></div><div class="rv-review">${history.map(({q,ok,i})=>`<article><b>${ok?'✓':'×'} ${esc(q.prompt)}</b><p>${ok?'':'Твой ответ — '+esc(q.options[i]??'пропуск')+'. '}Верно — ${esc(q.options[q.correct])}</p><p>${esc(q.explain)}</p></article>`).join('')}</div>`;
   $('#rv-replay').onclick=()=>RV.go('#play/'+g.id+'/'+mode+'/'+s.config.pack);ranks();scrollTo(0,0)
 }
 function pause(){
   if(online)return;
   if(phase==='paused')return run();if(phase!=='running')return;
   phase='paused';window.RVSfx?.event('pause');held.clear();overlay.hidden=false;overlay.innerHTML='<button class="btn yellow">Продолжить</button>';overlay.firstChild.onclick=run
 }
 function press(k){wake();if(phase==='running'&&!held.has(k)){held.add(k);if(['race','evolution','space'].includes(g.id)&&['up','action'].includes(k))window.RVSfx?.event('action');game.press?.(k)}}
 if($('#rv-pause'))$('#rv-pause').onclick=pause;
 if($('#rv-camera'))$('#rv-camera').onclick=()=>game?.press?.('camera');
 const key=e=>({KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down',Space:'action',ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyC:'camera'})[e.code];
 addEventListener('keydown',e=>{
   if(phase==='end'||e.metaKey||e.ctrlKey||e.altKey)return;
   if(e.code==='Escape'){if(document.body.classList.contains('cinema'))focus();else pause();return}
   if(e.code==='Enter'&&phase==='review'){e.preventDefault();advance();return}
   const k=key(e);if(!k||phase!=='running')return;e.preventDefault();press(k)
 },opts);
 addEventListener('keyup',e=>held.delete(key(e)),opts);
 addEventListener('blur',()=>{held.clear();if(phase==='running')pause()},opts);
 for(const b of el.querySelectorAll('[data-key]')){
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(b.dataset.key);b.classList.add('rv-pressed')};
  b.onlostpointercapture=()=>{held.delete(b.dataset.key);b.classList.remove('rv-pressed')};
  b.onclick=e=>{if(e.detail===0){press(b.dataset.key);held.delete(b.dataset.key)}}
 }
 can.tabIndex=0;
 can.onpointerdown=e=>{e.preventDefault();wake();can.setPointerCapture(e.pointerId);pressed.set(e.pointerId,[e.clientX,e.clientY])};
 can.onpointerup=e=>{
   const p=pressed.get(e.pointerId);pressed.delete(e.pointerId);if(!p||phase!=='running')return;
   const [x,y]=p,dx=e.clientX-x,dy=e.clientY-y,b=can.getBoundingClientRect();
   if(Math.max(Math.abs(dx),Math.abs(dy))>24&&['race','rail'].includes(g.id))game.press(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy<0?'action':'down');
   else {game.tap?.((e.clientX-b.left)*960/b.width,(e.clientY-b.top)*540/b.height)}
 };
 signal.addEventListener('abort',()=>{cancelAnimationFrame(raf);clearTimeout(auto);game?.destroy?.()},{once:true});
 const scale=devicePixelRatio>1.1||innerWidth>=1100?2:1.5;can.width=960*scale;can.height=540*scale;api.ctx.scale(scale,scale);
 ui();game=ArcGames[g.id](api);game.draw();ranks();ready();raf=requestAnimationFrame(update);
};
})();

