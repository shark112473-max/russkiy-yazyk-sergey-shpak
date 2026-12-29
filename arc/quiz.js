
RV.quizGame=s=>{
 const {el,deck,players,host,g,me,mode,signal}=s,{esc,$}=RV,training=mode==='practice',team=g.id==='team',quick=g.id==='quick',limit=quick?12:30;
 let state=null,remaining=0,start=0,timer,answer=-1;
 signal.addEventListener('abort',()=>clearInterval(timer));
 function sync(){if(!training)s.send({type:'round',data:state});show()}
 function next(){
   clearInterval(timer);
   const index=state?state.index+1:0;
   players.forEach((p,i)=>{p.team=i%2;p.choice=-1;p.bonus=0});
   state={index,players,phase:index===deck.length?'finished':'ask',count:0};
   sync()
 }
 function reveal(){
   if(state.phase!=='ask')return;clearInterval(timer);
   for(const p of players)if(p.choice!==deck[state.index].correct)p.streak=0;
   state.phase='review';sync()
 }
 function teams(){
  if(!team)return '';
  const points=[0,1].map(k=>{const ps=state.players.filter(p=>p.team===k);return Math.round(ps.reduce((a,p)=>a+p.score,0)/Math.max(1,ps.length))});
  return `<div class="rv-teams"><b>Синие &nbsp; ${points[0]}</b><b>Оранжевые &nbsp; ${points[1]}</b></div>${state.phase==='finished'?`<h2>${points[0]===points[1]?'Ничья':points[0]>points[1]?'Победили синие':'Победили оранжевые'}</h2>`:''}`
 }
 function ranks(){return teams()+`<div class="rv-ranks">${state.players.slice().sort((a,b)=>b.score-a.score).map((p,i)=>`<div ${p.id===me?'class="rv-me"':''}><i>${i+1}</i><strong>${esc(p.name)}${team?(p.team?' 🟠':' 🔵'):''}${p.left?' · вышел':''}</strong><span>${p.bonus?'+'+Number(p.bonus):''}</span><b>${Number(p.score)}</b></div>`).join('')}</div>`}
 function show(){
   if(signal.aborted)return;
   clearInterval(timer);
   const {index,phase}=state,q=deck[index],judge=host&&!training,p=state.players.find(p=>p.id===me),review=phase==='review';
   if(phase==='finished'){
    s.ended=true;window.RVSfx?.event('win');
    el.innerHTML=`<div class="rv-panel rv-results"><div class="rv-label">${g.title}</div><h1>Финиш!</h1>${ranks()}<a class="btn" href="#home">К викторинам</a></div>`;scrollTo(0,0);return
   }
   if(!q)return;scrollTo(0,0);
   if(!review){start=performance.now();remaining=limit;answer=-1}
   el.innerHTML=`<section class="rv-quiz rv-${g.id}"><div class="rv-qt"><b>${index+1} / ${deck.length}</b><span>${judge?`<i id="rv-voted">${state.count}</i> ответили`:`${esc(p?.name)}${team?(p?.team?' · Оранжевые':' · Синие'):''} · ${Number(p?.score)} очк.`}</span><b id="rv-time">${review?'Разбор':limit+' с'}</b></div><div class="rv-meter"><div></div></div>
   <h2>${esc(q.prompt)}</h2><div class="rv-responses">${q.options.map((text,i)=>`<button type="button" data-q="${i}" ${review||judge?'disabled':''} class="${review?(q.correct===i?'rv-yes':p?.choice===i?'rv-no':'rv-fade'):''}"><b>${'▲◆●'[i]}</b><span>${esc(text)}</span>${review?`<small>${q.correct===i?'✓ ':''}${state.players.filter(t=>t.choice===i).length} ${judge?'гол.':''}</small>`:''}</button>`).join('')}</div>
   ${review?`<div class="rv-explain"><strong>${judge?'Правильный ответ':p?.choice===q.correct?'Верно! +'+Number(p.bonus):p?.choice<0?'Время вышло':'Разбор'} · ${esc(q.options[q.correct])}</strong><p>${esc(q.explain)}</p></div>`:`<p id="rv-wait">${judge?'Ответы поступают с устройств участников':'Выбери вариант на экране'}</p>`}
   ${host&&(review||!training)?`<button class="btn yellow" id="rv-next">${review?(index+1===deck.length?'Итоги':'Следующий вопрос →'):'Показать ответ'}</button>`:''}</section>${review?`<section class="rv-panel">${ranks()}</section>`:''}`;
   if($('#rv-next'))$('#rv-next').onclick=review?next:reveal;
   if(review){window.RVSfx?.event(judge||p?.choice===q.correct?'correct':'wrong');return;}
   el.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{
    window.RVSfx?.wake();if(answer>=0||judge||remaining<=0)return;answer=+b.dataset.q;window.RVSfx?.event('lock');
    el.querySelectorAll('[data-q]').forEach(x=>{x.disabled=true;x.classList.toggle('rv-fade',x!==b)});
    $('#rv-wait').textContent='Ответ принят. Ждём разбора.';
    const o={type:'vote',index,choice:answer};if(training)s.ondata(o,me);else s.send(o)
   });
   timer=setInterval(()=>{
    remaining=Math.max(0,limit-(performance.now()-start)/1000);
    if(remaining>0&&remaining<=3&&$('#rv-time').textContent!==Math.ceil(remaining)+' с')window.RVSfx?.event('count');
    $('#rv-time').textContent=Math.ceil(remaining)+' с';$('.rv-meter div').style.width=100*remaining/limit+'%';
    if(!remaining){clearInterval(timer);if(host)reveal();else $('#rv-wait').textContent='Время вышло. Ждём разбора.'}
   },100)
 }
 s.ondata=(o,id)=>{
   if(signal.aborted)return;
   if(!host){
     if(o.type==='round'&&o.data&&Array.isArray(o.data.players)&&o.data.players.length<=12&&Number.isInteger(o.data.index)&&o.data.index>=0&&o.data.index<=deck.length){state=o.data;show()}return
   }
   if(o.type!=='vote'||state.phase!=='ask'||o.index!==state.index||![0,1,2].includes(o.choice))return;
   const p=players.find(t=>t.id===id);if(!p||p.left||p.choice>=0)return;
   p.choice=o.choice;state.count++;
   if(p.choice===deck[state.index].correct){
    p.bonus=800+Math.round(200*Math.max(0,1-(performance.now()-start)/(1000*limit)))+(quick?Math.min(400,100*(p.streak||0)):0);
    p.score+=p.bonus;p.streak=(p.streak||0)+1
   }
   if($('#rv-voted'))$('#rv-voted').textContent=state.count;
   if(players.every(t=>t.left||t.choice>=0))reveal()
 };
 s.onleave=id=>{const p=players.find(p=>p.id===id);if(p)p.left=true;if(players.every(t=>t.left||t.choice>=0))reveal()};
 if(host)next();else el.innerHTML='<div class="rv-panel">Ведущий запускает игру…</div>'
};

