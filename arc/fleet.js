/* Морской бой. Хост рассчитывает поле и выдаёт каждому игроку свой вид. */
(()=>{
'use strict';
const N=6, COLS='АБВГДЕ', tiles=Array.from({length:N*N},(_,i)=>i);
const xy=i=>COLS[i%N]+(1+Math.floor(i/N)), choose=a=>a[Math.floor(Math.random()*a.length)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const around=(i,diagonal=true)=>tiles.filter(k=>{
 const x=Math.abs(k%N-i%N),y=Math.abs(Math.floor(k/N)-Math.floor(i/N));
 return k!==i&&x<=1&&y<=1&&(diagonal||x+y===1)
});
function arrange(){
 const ships=[],hits=[],water=[],safe=[];
 for(const size of [3,2,2,1]){
  const options=[],blocked=new Set(ships.flat().flatMap(i=>[i,...around(i)]));
  for(const step of [N,1])for(const t of tiles){
   const line=Array.from({length:size},(_,k)=>t+k*step);
   if(step===1&&t%N+size>N||line.some(i=>i>=N*N||blocked.has(i)))continue;
   options.push(line)
  }
  if(!options.length)return arrange();
  ships.push(choose(options))
 }
 return {ships,hits,water,safe}
}
function sunk(b){return b.ships.filter(t=>t.every(i=>b.hits.includes(i)))}
function field(b,reveal=false){
 const wrecks=sunk(b);
 return {ships:reveal?b.ships:wrecks,hits:b.hits,water:b.water,safe:b.safe,left:4-wrecks.length}
}
function free(b,i){return !b.hits.includes(i)&&!b.water.includes(i)&&!b.safe.includes(i)}
function botTarget(board){
 const visible=field(board),wrecks=visible.ships.flat();
 const isolated=visible.hits.filter(i=>!wrecks.includes(i));
 const nearby=isolated.flatMap(i=>around(i,false)).filter(i=>free(visible,i));
 const options=tiles.filter(i=>free(visible,i)),checkers=options.filter(i=>(i%N+Math.floor(i/N))%2===0);
 return choose(nearby.length?nearby:checkers.length?checkers:options)
}
function fire(board,i){
 const target=board.ships.find(t=>t.includes(i));
 if(!target){board.water.push(i);return 'miss'}
 board.hits.push(i);
 if(!target.every(k=>board.hits.includes(k)))return 'hit';
 for(const t of target)for(const k of around(t))if(free(board,k))board.safe.push(k);
 return 'sunk'
}
function oceanTexture(){
 const sea=document.createElement('canvas');
 sea.width=sea.height=560;
 sea.className='rvf-foam';
 const c=sea.getContext('2d'),image=c.createImageData(560,560);
 for(let y=0;y<560;y++){
  const a=Math.sin(.057*y),b=Math.sin(.041*y);
  for(let x=0;x<560;x++){
   const t=4*(y*560+x);
   const u=x+7*a+13*Math.cos(y*.028+x*.017),v=y+5*Math.cos(x*.05)+12*b;
   const wide=Math.sin(u*.033)+Math.cos(v*.057)+.64*Math.cos(.075*u-.026*v);
   const fine=Math.cos(.12*u+.057*v)+.5*Math.sin(.22*v-.081*u);
   const f=Math.max(0,1-Math.abs(wide+.33*fine)*3);
   const base=Math.max(0,1-Math.abs(fine)*4);
   image.data[t]=114;image.data[t+1]=228;image.data[t+2]=255;
   image.data[t+3]=Math.round(9+28*f*f+9*base+5*wide+3*fine)
  }
 }
 c.putImageData(image,0,0);
 return sea
}
function cannon(el,hit){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return ()=>{};
 const now=performance.now(),arena=el.querySelector('.rvf'),mark=el.querySelector('.rvf-impact');
 if(!mark)return ()=>{};
 const scroll=arena.getBoundingClientRect(),tile=mark.getBoundingClientRect();
 const shot=document.createElement('canvas'),g=shot.getContext('2d');
 shot.className='rvf-fx';shot.width=scroll.width*2;shot.height=scroll.height*2;
 arena.append(shot);g.scale(2,2);
 const svg=arena.querySelector('svg.rvf-scenery'),p=svg.createSVGPoint();
 p.x=665;p.y=66;
 const world=p.matrixTransform(svg.getScreenCTM());
 const ox=world.x-scroll.left,oy=world.y-scroll.top,tx=tile.left-scroll.left+tile.width/2,ty=tile.top-scroll.top+tile.height/2;
 const bend=scroll.width*.15,reach=ty-oy;
 const track=k=>[ox+(tx-ox)*k+Math.sin(Math.PI*k)*bend,oy+reach*k*k-56*Math.sin(Math.PI*k)];
 const scale=Math.min(1.18,tile.width/52);
 const v=i=>.5+.5*Math.sin(i*72513.145+11*Math.cos(i*577));
 let frame;
 function stop(){cancelAnimationFrame(frame);shot.remove()}
 function glow(x,y,r,col,bg){
  const radial=g.createRadialGradient(x,y,0,x,y,r);
  radial.addColorStop(0,col);radial.addColorStop(.45,bg);radial.addColorStop(1,'#fff5ae00');
  g.fillStyle=radial;g.fillRect(x-r,y-r,r*2,r*2)
 }
 function disk(x,y,a,b,col,turn=0){
  g.beginPath();g.ellipse(x,y,Math.abs(a),Math.abs(b),turn,0,Math.PI*2);g.fillStyle=col;g.fill()
 }
 function segment(x,y,a,b,col,w){
  g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.stroke()
 }
 function draw(t){
  const elapsed=Math.max(0,(t-now)/1000),travel=.38;
  g.clearRect(0,0,shot.width/2,shot.height/2);
  if(elapsed<.53){
   g.save();g.globalAlpha=Math.max(0,1-elapsed/.53);
   for(let i=0;i<14;i++){
    const dx=(v(i)-.5)*58,dy=-v(i+7)*50;
    disk(ox+dx*elapsed/.57,oy+dy*elapsed/.57,3+11*elapsed,3+12*elapsed,'#eceffa72')
   }
   glow(ox,oy,65,'#fffec0','#ff8c04bf');
   if(elapsed<.25){
    for(let i=0;i<7;i++)segment(ox,oy,ox+35*v(i*44),oy+15-31*v(i),i%2?'#fffac9':'#ffcc58',3)
   }
   const k=Math.min(1,elapsed/travel);
   g.globalAlpha=1;
   for(let i=0;i<21;i++){
    const a=k-i*.009;
    if(a<0)break;
    const [x,y]=track(a),[x0,y0]=track(Math.max(0,a-.011));
    g.globalAlpha=(1-i/22)*Math.max(0,Math.min(1,(.45-elapsed)/.06));
    segment(x,y,x0,y0,'#ffa32c',10-i*.31);
    segment(x,y,x0,y0,'#fffdd3',5-i*.19)
   }
   if(elapsed<travel){
    const [x,y]=track(k);glow(x,y,32,'#ffffe2','#ffab00bc');disk(x,y,6,6,'#fffece')
   }
   g.restore()
  }
  const age=elapsed-travel;
  if(age>=0){
   g.save();g.translate(tx,ty);g.scale(scale,scale);
   for(let i=0;i<3;i++){
    const k=age-.093*i;if(k<=0||k>1)continue;
    g.beginPath();g.ellipse(0,0,17+k*82,8+k*46,0,0,Math.PI*2);
    g.globalAlpha=(1-k)**2;g.lineWidth=2+2*(1-k);g.strokeStyle=i?'#63edff':'#faffff';g.stroke()
   }
   if(hit){
    g.globalAlpha=Math.max(0,1-age*1.9);
    glow(0,-12,112,'#fffed1','#ff9f20ae');
    for(let i=0;i<27;i++){
     const a=i*2.39,r=(40+58*v(i+8))*Math.min(1,.28+age*4);
     segment(Math.cos(a)*7,Math.sin(a)*7,Math.cos(a)*r,Math.sin(a)*r,'#ffe978',2+2*v(i))
    }
    for(let i=0;i<23;i++){
     const k=age-v(i+82)*.18;
     if(k<0||k>1)continue;
     const a=i*2.39,r=10+16*v(i*52)+15*k,x=r*Math.cos(a),y=r*.6*Math.sin(a)-k*(64+46*v(i));
     g.globalAlpha=Math.max(0,1-k)**1.3;
     const size=(8+13*v(i))*(.25+Math.min(1,k*6));
     const puff=g.createRadialGradient(x-size*.3,y-size*.4,0,x,y,size);
     const smoke=k>.25+.23*v(i);
     puff.addColorStop(0,smoke?'#bbb7d1':'#fffbc4');puff.addColorStop(.58,smoke?'#706d9b':'#ffbe28');
     puff.addColorStop(1,smoke?'#312f5c66':'#f64c16bc');
     disk(x,y,size,size,puff)
    }
   }
   for(let i=0;i<52;i++){
    const k=age-.12*v(i*19);
    if(k<0||k>.89)continue;
    const vx=(v(i*3)-.5)*225,vy=-(45+210*v(i*11));
    const x=vx*k,y=vy*k+257*k*k;
    if(y>30)continue;
    g.globalAlpha=Math.min(1,1.3-k*1.46);
    const r=(1+3.5*v(i+48))*(1-k);
    disk(x,y,r,r*1.98,hit?(i%3?'#ff9c21':'#fff9ac'):(i%2?'#cbf7ff':'#5eeaff'),vx*.006);
    disk(x-r*.27,y-r*.7,r*.47,r*.74,hit?'#fffca3':'#ffffff')
   }
   g.restore()
  }
  if(elapsed>1.66){stop();return}
  frame=requestAnimationFrame(draw)
 }
 frame=requestAnimationFrame(draw);return stop
}

const shipArt=`<svg preserveAspectRatio="none" viewBox="0 0 160 46" aria-hidden="true">
<path d="M4 7L109 4Q138 8 157 23Q138 39 109 42L4 39Z" stroke="#081c4e" fill="#d5eeff" stroke-width="4"/>
<path d="M8 11L102 8Q128 10 151 23Q125 37 102 38L8 35Z" fill="#5883bc"/>
<path d="M12 16L117 15L140 23L117 32L12 30Z" fill="#335888"/>
<rect x="52" y="7" width="41" height="32" rx="5" fill="#addeed" stroke="#132550" stroke-width="3"/>
<rect x="57" y="11" width="29" height="25" rx="3" fill="#3f729b"/>
<path d="M68 14H81V32H68" fill="#2e385f"/>
<path d="M116 23H146M24 23H1" stroke="#d6e1ff" stroke-width="5"/>
<g stroke="#20375f" stroke-width="3" fill="#9fc9e9"><circle cx="31" cy="23" r="11"/><circle cx="111" cy="23" r="11"/></g>
<path d="M8 9L99 7Q136 7 154 23M61 30V16H70" fill="none" stroke="#fffde1" stroke-width="2"/>
<path d="M13 33H109L136 30" stroke="#112453" stroke-width="2" stroke-dasharray="2 4"/>
<path d="M46 15V30M96 16V30" stroke="#17304d" stroke-width="3"/>
<path d="M68 4H82M68 42H82" stroke="#d34742" stroke-width="5"/>
<g fill="#224369"><circle cx="31" cy="23" r="5"/><circle cx="111" cy="23" r="5"/></g>
<path d="M26 20H8M26 26H8M116 20H144M116 26H144" stroke="#263a63" stroke-width="4"/>
<path d="M26 20H8M26 26H8M116 20H144M116 26H144" stroke="#d7efff" stroke-width="2"/>
<path d="M89 13V32M55 16V29" stroke="#ffdc60" stroke-width="5"/></svg>`;
function horizon(){
 const rivets=Array.from({length:25},(_,i)=>`<path d="M${392+i*10} 106v1" stroke="#c1d5f6" stroke-width="1.8"/>`).join('');
 const rails=Array.from({length:14},(_,i)=>`<path d="M${389+i*19} 92v-9" stroke="#1e3855" stroke-width="1.3"/>`).join('');
 const spray=Array.from({length:28},(_,i)=>`<ellipse cx="${369+i*11}" cy="${115+2*Math.sin(i*23)}" rx="${5+i%8}" ry="${1.6+i%4}" fill="${i%2?'#e8fffb':'#a3ecff'}" stroke="none"/>`).join('');
 const waves=Array.from({length:45},(_,i)=>`<path stroke="${i%3?'#8bffff':'#ffffff'}" d="M${(i*79)%1160} ${118+(i*31)%23}h${11+(i*7)%76}"/>`).join('');
 return `<svg viewBox="0 0 1160 144" class="rvf-scenery" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <defs>
 <linearGradient id="rvfSun" x2="0" y2="1"><stop stop-color="#6540d6"/><stop offset=".48" stop-color="#f776a4"/><stop offset=".85" stop-color="#ffd98e"/></linearGradient>
 <linearGradient id="rvfBody" x2="0.12" y2="1"><stop stop-color="#aaddee"/><stop offset=".4" stop-color="#5d95c5"/><stop offset="1" stop-color="#263971"/></linearGradient>
 <linearGradient id="rvfSea" x2="0" y2="1"><stop stop-color="#00cedd"/><stop offset=".55" stop-color="#087ec9"/><stop offset="1" stop-color="#083d8c"/></linearGradient>
 <linearGradient id="rvfDeck" x1=".15" y1=".15" x2=".87" y2=".82"><stop stop-color="#e4f4ff"/><stop offset=".5" stop-color="#82b3dc"/><stop offset="1" stop-color="#3f628d"/></linearGradient>
 <pattern id="rvfPaint" patternUnits="userSpaceOnUse" width="24" height="24"><path d="M0 0H24V24H0Z" fill="none" stroke="#152952" stroke-width=".7"/><path d="M3 3H17M22 9V20" stroke="#fbeeff" stroke-width=".6"/></pattern>
 <pattern id="rvfTide" patternUnits="userSpaceOnUse" width="76" height="13"><path d="M-3 5Q12 -1 28 5T75 6L79 1L82 6Q42 17 32 9T-3 8Z" fill="#5ce5ff"/><path d="M11 6Q27 2 44 10" fill="none" stroke="#fff"/></pattern>
 <radialGradient id="rvfGlow"><stop stop-color="#fff9ae"/><stop offset="1" stop-color="#fff6a7" stop-opacity="0"/></radialGradient>
 </defs>
 <path fill="url(#rvfSun)" d="M0 0H1160V144H0Z"/>
 <circle cx="719" cy="77" r="111" fill="url(#rvfGlow)"/><circle cx="719" cy="77" r="48" fill="#fff4a4"/>
 <path fill="#ffd2b6" opacity=".56" d="M150 36H408Q378 22 351 30Q318 1 277 28Q269 16 230 29ZM624 55H757Q732 45 706 50Q689 33 665 47ZM823 20H1030Q996 8 970 12Q941 -5 913 9Q892 -2 867 13Z"/>
 <path fill="#a25898" d="M0 115L128 50L177 72L218 64L283 99L312 82L363 102L472 70L548 98L609 78L688 106L769 96L852 47L927 92L1001 79L1052 93L1160 51V121H0Z"/>
 <path fill="#37367d" d="M0 82L48 68L98 72L152 104L245 78L307 112L366 98L423 112L562 99L640 115L746 110L808 76L881 94L930 70L974 76L1106 31L1160 35V123H0Z"/>
 <path fill="#242756" d="M0 110L84 90L106 96L169 79L261 89L293 119H0ZM783 119L824 94L862 89L913 104L984 65L1022 69L1126 49L1160 59V120Z"/>
 <path fill="#ff6861" d="M829 91L838 31H854L862 92Z"/><path fill="#ffe5c5" d="M832 76L834 63L858 68L860 81ZM836 48L838 37L854 41L857 54Z"/>
 <path stroke="#232860" stroke-width="4" d="M831 33H861M835 18H857V31H835Z" fill="#ffe967"/>
 <path fill="#26316a" d="M830 16L846 4L862 16Z"/><circle cx="846" cy="24" r="21" fill="url(#rvfGlow)" class="rvf-flicker"/>
 <g stroke="#3b305b" stroke-width="2.2" fill="none" stroke-linecap="round"><path d="M343 29q12 -2 15 7q7 -8 15 -6M379 18q6 -1 10 5q6 -6 12 -6M636 29q10 -2 15 5q8 -7 15 -5"/></g>
 <path fill="url(#rvfSea)" d="M0 111H1160V144H0Z"/>
 <g opacity=".43" class="rvf-foamline"><path fill="url(#rvfTide)" d="M-90 115H1250V144H-90Z"/></g>
 <g opacity=".6" fill="#ffeaa5"><path d="M664 114H769L734 118H689ZM691 122H756L716 124ZM678 127H739L697 130ZM690 134H725L712 136Z"/></g>
 <g class="rvf-wake" stroke-width="2" opacity=".6" stroke-linecap="round">${waves}</g>
 <g class="rvf-cruiser" stroke="#131b4c" stroke-width="3" stroke-linejoin="round">
 <g stroke="none" fill="#6c568a"><circle class="rvf-cloud" cx="469" cy="55" r="9"/><circle class="rvf-cloud" style="animation-delay:-.6s" cx="469" cy="55" r="10"/><circle class="rvf-cloud" style="animation-delay:-1.2s" cx="469" cy="55" r="8"/></g>
 <path fill="#3f517d" d="M455 92L464 57H483L490 92Z"/><path fill="#20375e" d="M457 55H486V62H457Z"/>
 <path fill="url(#rvfDeck)" d="M410 101L421 77H496L518 56H567L590 86L633 88L642 104Z"/>
 <path fill="#6889b7" d="M515 79L531 50H557L570 79Z"/>
 <path d="M542 68V10M509 61L542 19L578 63M525 34H560" fill="none"/>
 <path d="M543 12Q533 18 520 12L501 14L509 20L501 26Q514 23 531 29L543 25Z" fill="#ff5145" stroke="#952661" stroke-width="1.6"/>
 <path fill="url(#rvfDeck)" d="M504 42H575L570 59H512Z"/><path d="M508 40H574M512 50H566" stroke-width="5"/><path d="M514 50H566" stroke="#35f6f5" stroke-dasharray="7 4"/>
 <path d="M447 84L386 61M610 85L662 64M615 87L667 69" stroke-width="8"/><path d="M447 83L386 60M610 84L662 63M615 86L667 68" stroke="#82a1c5"/>
 <path fill="url(#rvfDeck)" d="M418 94L429 75H453L465 94ZM593 97L603 79H625L636 99Z"/>
 <g fill="none" stroke-linecap="round">
 <path stroke="#2f445f" stroke-width="1.3" d="M389 83H636M470 64H501L516 52M490 76V31L540 14L613 81M539 31L588 48L607 71M484 86V28M576 45L590 21"/>${rails}
 <path stroke="#cee4ff" stroke-width="1.8" d="M426 81H458M602 84H622M424 78L385 59M620 80L662 63M620 86L667 68"/>
 <path stroke="#354762" stroke-width="2.4" d="M509 61H570M490 69H583M457 69H480M462 60H478"/>
 <path stroke="#f1f9ff" stroke-width="2" d="M510 43H572M516 58H566M526 35H559"/>
 <path stroke="#2d4a70" stroke-dasharray="4 5" stroke-width="4" d="M518 65H565"/>
 <path stroke="#fef1ac" stroke-width="2" d="M518 49H537"/>
 <path stroke="#32516e" stroke-width="4" d="M485 71H499V75"/>
 <ellipse cx="598" cy="64" rx="9" ry="3" fill="#ccdef9" stroke="#35486f" stroke-width="2.2" transform="rotate(-23,598,64)"/>
 </g>
 <path fill="url(#rvfBody)" d="M369 90L524 93L631 89L685 82L656 118H386Z"/>
 <path d="M384 111H663" stroke="#ed524d" stroke-width="8"/><path d="M396 101H614" stroke-width="5" stroke-dasharray="5 10"/><path d="M471 84H558" stroke="#ffe770" stroke-width="5" stroke-dasharray="7 6"/>
 <path d="M378 93L519 96L619 93L677 85L660 109H387Z" fill="url(#rvfPaint)" stroke="none" opacity=".66"/>
 <path fill="#f6f4ff" stroke="none" d="M373 91L515 95L621 91L682 83L678 86L590 95L468 96Z"/>
 <path fill="#071e46" stroke="none" opacity=".45" d="M390 96L427 96L451 111L489 111L482 101L500 97L519 112L543 111L555 96L564 111L609 109L581 96L610 92L632 110L655 110L674 87L655 112H390Z"/>
 <path stroke="#a92858" stroke-width="2.4" d="M392 114H663"/>
 ${rivets}
 <g fill="none" stroke-linecap="round" stroke="#ffffff" stroke-width="1.8"><path d="M639 96H644V103H639ZM648 96H653L650 103"/></g>
 <g class="rvf-wavelets">${spray}</g>
 <path d="M342 120L397 111L437 115L490 112L572 116L639 109L677 118L704 119L654 123L528 120L454 123Z" fill="#c9fdfe" stroke="none"/>
 </g></svg>`
}
window.RV=window.RV||{};
window.RV.fleet=s=>{
 const {el,mode,host,deck,signal}=s,local=mode==='local',online=mode==='duo',me=s.me||0;
 const names=[s.players[0]?.name||'Капитан',s.players[1]?.name||'Адмирал'];
 const state=host?{turn:0,round:0,rev:0,phase:'quiz',fields:[arrange(),arrange()],pick:null,shot:null,result:null}:null;
 const water=oceanTexture();let stopShot=()=>{};
 let shotSound=0,resultSound=0;
 let view=null,own=false,finished=false,delay=0,shotTimer=0,fx=0;
 const send=msg=>{if(online&&!signal.aborted)s.send({type:'rvfleet',...msg})};
 const answer=()=>deck[state.round%deck.length];
 function snapshot(player){
  const {turn,round,rev,phase,pick,shot,result,fields}=state;
  const q=answer(),reveal=phase!=='quiz'&&phase!=='handoff';
  return {turn,round,rev,phase,pick,shot,result,player,
   fields:fields.map((b,i)=>field(b,(player===i&&phase!=='handoff')||phase==='won')),
   q:{prompt:q.prompt,options:q.options,correct:reveal?q.correct:null,explain:phase==='read'?q.explain:''}}
 }
 el.innerHTML=`<section class="rvf" aria-label="Морской бой">
  <div class="rvf-hero">${horizon()}<div class="rvf-score"></div></div>
  <div class="rvf-content"><div class="rvf-passbox">Подключаемся к флоту…</div></div>
 </section>`;
 const main=el.querySelector('.rvf-content'),score=el.querySelector('.rvf-score');
 const flag=(i)=>`<svg viewBox="0 0 37 30" aria-hidden="true"><path d="M4 27V3" stroke="white" stroke-width="2.5" stroke-linecap="round"/><path d="M6 3H34L26 11L34 19H6Z" fill="${i?'#ff7b66':'#40e8ec'}"/></svg>`;
 function meter(v,i){
  const b=v.fields[i],active=v.turn===i&&v.phase!=='handoff';
  return `<div class="rvf-stats ${active?'rvf-active':''}">
   <div>${flag(i)}<b>${esc(names[i])}</b></div>
   <div class="rvf-stamina" aria-label="Целых палуб ${8-b.hits.length} из 8">${Array.from({length:8},(_,j)=>`<i class="${j<8-b.hits.length?'rvf-live':''}"></i>`).join('')}</div>
  </div>`
 }
 function drawBoard(v){
  const target=own?v.player:1-v.player,board=v.fields[target],canShoot=!own&&v.phase==='aim'&&v.turn===v.player;
  const cells=tiles.map(i=>{
   const hit=board.hits.includes(i),miss=board.water.includes(i),blocked=board.safe.includes(i),last=v.shot===i&&target===1-v.turn;
   const status=hit?'попадание':miss?'мимо':blocked?'пусто':board.ships.some(t=>t.includes(i))?'корабль':'туман';
   const cell=hit?'rvf-hit':miss?'rvf-miss':blocked?'rvf-water':'';
   return `<button type="button" class="rvf-cell ${cell}${last?' rvf-impact':''}" aria-label="${xy(i)}, ${status}" data-shot="${i}" ${canShoot&&free(board,i)?'':'disabled'}>
    ${hit?'<i class="rvf-x"></i>':miss||blocked?'<i class="rvf-dot"></i>':''}
    ${last?'<span class="rvf-shot"></span><span class="rvf-burst"></span>':''}</button>`
  }).join('');
  const vessels=board.ships.map(t=>{
   const i=t[0],vertical=t.length>1&&t[1]===i+N,damaged=t.every(k=>board.hits.includes(k));
   return `<i class="rvf-vessel ${damaged?'rvf-sunk':''} ${vertical?'rvf-v':''}" style="--x:${i%N};--y:${Math.floor(i/N)};--n:${t.length}">${shipArt}</i>`
  }).join('');
  return `<section class="rvf-ocean">
   <div class="rvf-tabs">${['Цель','Мой флот'].map((t,i)=>`<button type="button" aria-pressed="${own===!!i}" data-tab="${i}">${t} · ${v.fields[i?v.player:1-v.player].left}</button>`).join('')}</div>
   <div class="rvf-map">
    <div class="rvf-axis">${[...COLS].map(t=>'<span>'+t+'</span>').join('')}</div>
    <div class="rvf-axis rvf-axis-y">${[1,2,3,4,5,6].map(t=>'<span>'+t+'</span>').join('')}</div>
    <div class="rvf-field${canShoot?' rvf-locked':''}">${cells}${vessels}</div>
   </div></section>`
 }
 function drawPanel(v){
  const {q,turn,round,pick,shot,result,phase,player}=v,active=turn===player,wait=!active||phase!=='quiz';
  const success=result==='hit'||result==='sunk';
  const action=phase==='aim'?(active?'Выбери клетку на поле':'Соперник выбирает цель'):phase==='won'?'Бой окончен':local||!active?'Ходит '+names[turn]:'Твой ход';
  const details={miss:'Мимо',hit:'Попадание!',sunk:'Корабль потоплен!',wrong:'Выстрел отменён'};
  const btn=(txt,cmd='pass')=>`<button type="button" data-cmd="${cmd}" class="rvf-pass">${txt}</button>`;
  const qtype=q.options.every(t=>t.length<=8)?'rvf-short':'';
  const options=q.options.map((opt,i)=>{
   const chosen=i===pick,ok=i===q.correct;
   return `<button type="button" class="rvf-opt ${ok?'rvf-good':chosen?'rvf-bad':''}" data-i="${i}" ${wait?'disabled':''}>
    <i>${ok?'✓':chosen?'×':i+1}</i><span>${esc(opt)}</span></button>`
  }).join('');
  let content='';
  if(phase==='quiz'||phase==='aim'){
   content=`<h3>${esc(q.prompt)}</h3><div class="rvf-options ${qtype}">${options}</div>`;
   if(phase==='quiz')content+='<p>Верный ответ даёт выстрел. После попадания ты ходишь снова.</p>';
   else if(active)content+=own?btn('Перейти к цели','target'):'<p>Ответ верный! Выбери свободную клетку на поле соперника.</p>'
  }else{
   const title=phase==='won'?names[turn]+' побеждает!':(shot==null?'':xy(shot)+' · ')+details[result];
   content=`<h3 class="rvf-result ${success?'rvf-yes':''}">${esc(title)}</h3>
    <div class="rvf-verdict"><div>${esc(q.prompt)}</div>
    ${result==='wrong'?'<s>'+esc(q.options[pick])+'</s> ':''}<b>✓ ${esc(q.options[q.correct])}</b>
    <p>${esc(q.explain)}</p></div>`;
   if(phase!=='won'){
    if(active)content+=btn(success?'Следующий вопрос':'Передать ход');
    else content+='<p>Ход соперника</p>'
   }
  }
  return `<section class="rvf-panel" aria-live="polite"><div class="rvf-state"><span>№ ${round+1}</span><strong>${esc(action)}</strong></div>${content}</section>`
 }
 function render(v,tabChange=false){
  if(signal.aborted||finished)return;
  if(!tabChange){
   if(view&&view.rev>=v.rev)return;
   own=v.turn!==v.player;
  }
  stopShot();
  view=v;score.innerHTML=meter(v,0)+meter(v,1);
  if(v.phase==='handoff'){
   main.innerHTML=`<div class="rvf-passbox"><h3>Передай ход</h3>
    <p>Следующий игрок — ${esc(names[v.turn])}. Поля скрыты.</p>
    <button type="button" data-cmd="open" class="rvf-pass">Начать ход</button></div>`;
   return
  }
  main.innerHTML=drawBoard(v)+drawPanel(v);
  main.querySelector('.rvf-field').prepend(water);
  if(!tabChange){
   if(v.phase==='aim')window.RVSfx?.event('correct');
   if(v.result==='wrong')window.RVSfx?.event('wrong')
  }
  if(v.shot!=null&&!tabChange){
   window.RVSfx?.event('shot');clearTimeout(shotSound);
   shotSound=setTimeout(()=>window.RVSfx?.event(v.result==='miss'?'splash':'hit'),380);
   main.classList.add('rvf-firing');
   stopShot=cannon(el,v.result!=='miss');
   clearTimeout(fx);
   fx=setTimeout(()=>main.classList.remove('rvf-firing'),800)
  }
  if(v.phase==='won'&&!tabChange){
   resultSound=setTimeout(()=>window.RVSfx?.event(local||v.turn===me?'win':'lose'),1350);
   shotTimer=setTimeout(()=>{
    if(signal.aborted||finished)return;
    finished=true;
    const scoreLine=[0,1].map(i=>names[i]+' — '+v.fields[1-i].hits.length).join(', ');
    s.finish(names[v.turn]+' побеждает!', 'Попадания. '+scoreLine+'. Вопросов за игру — '+(v.round+1)+'.')
   },2550)
  }
 }
 function sync(){
  if(signal.aborted)return;
  const {turn,phase,rev}=state;
  render(snapshot(local?turn:0));
  if(online)send({event:'view',v:snapshot(1)});
  if(mode==='solo'&&turn===1&&phase!=='won'){
   clearTimeout(delay);
   delay=setTimeout(()=>{
    const q=answer();
    if(phase==='quiz'){
     const index=Math.random()<.73?q.correct:choose(q.options.map((_,i)=>i).filter(i=>i!==q.correct));
     move(1,'guess',index,rev)
    }else if(phase==='aim')move(1,'shoot',botTarget(state.fields[0]),rev);
    else move(1,'pass',0,rev)
   },phase==='read'?1800:phase==='aim'?820:1200)
  }
 }
 function move(player,cmd,index,rev){
  if(signal.aborted||finished||!host||state.turn!==player||state.rev!==rev)return;
  const {phase,turn}=state,q=answer();
  if(cmd==='guess'&&phase==='quiz'&&Number.isInteger(index)&&index>=0&&index<q.options.length){
   state.pick=index;
   if(index===q.correct)state.phase='aim';
   else{state.result='wrong';state.phase='read'}
  }else if(cmd==='shoot'&&phase==='aim'&&tiles.includes(index)&&free(state.fields[1-turn],index)){
   state.shot=index;state.result=fire(state.fields[1-turn],index);
   state.phase=state.fields[1-turn].hits.length===8?'won':'read'
  }else if(cmd==='pass'&&phase==='read'){
   const change=state.result==='miss'||state.result==='wrong';
   if(change)state.turn=1-turn;
   state.round++;state.pick=null;state.result=null;state.shot=null;
   state.phase=local&&change?'handoff':'quiz'
  }else if(cmd==='open'&&phase==='handoff')state.phase='quiz';
  else return;
  state.rev++;sync()
 }
 function click(e){
  window.RVSfx?.wake();
  const v=view,b=e.target.closest('button');
  if(!v||!b||b.disabled||!main.contains(b))return;
  const {i,shot,cmd,tab}=b.dataset;
  if(tab!==undefined||cmd==='target'){own=tab==='1';render(v,true);return}
  if(!local&&v.turn!==me||main.classList.contains('rvf-firing'))return;
  const type=i!==undefined?'guess':shot!==undefined?'shoot':cmd,index=Number(i??shot??0);
  if(host)move(local?v.turn:0,type,index,v.rev);
  else send({event:'cmd',cmd:type,index,rev:v.rev})
 }
 main.addEventListener('click',click,{signal});
 s.ondata=msg=>{
  if(!online||signal.aborted||finished||msg?.type!=='rvfleet')return;
  if(host){
   if(msg.event==='ready')send({event:'view',v:snapshot(1)});
   else if(msg.event==='cmd')move(1,msg.cmd,msg.index,msg.rev)
  }else if(msg.event==='view'&&msg.v)render(msg.v)
 };
 signal.addEventListener('abort',()=>{clearTimeout(delay);clearTimeout(shotTimer);clearTimeout(fx);clearTimeout(shotSound);clearTimeout(resultSound);stopShot();s.ondata=null},{once:true});
 if(host)sync();else send({event:'ready'})
}
})();
