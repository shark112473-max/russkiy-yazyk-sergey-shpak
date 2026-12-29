/* Звуковые эффекты аркад. Весь звук синтезируется в браузере, отдельно от музыки. */
(()=>{
'use strict';
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
const quiz=new Set(['live','quick','team']);
const action={
 race:'turbo',rail:'jump',peak:'jump',boat:'cast',evolution:'dash',
 fleet:'shot',armor:'shot',space:'shield',live:'lock',team:'lock',quick:'lock'
};
const cooldown={coin:.074,shot:.21,distant:.33,hit:.13,bite:.18,cast:.4,correct:.2,wrong:.19,
 win:1.3,lose:1.1,jump:.14,turbo:.6,shield:.4,dash:.45,count:.38,start:.33,lock:.08};
let ctx,noiseBuffer,master,compressor,rumbleFilter,motorWave;
let id='',enabled=true,paused=false,stopped=true,quiet=false,bed=null;
let tickAt=-1,trackStart=-1,laneBefore,stepAt=0,breathAt=0,turboUntil=0,lastIndex=-1;
let last=Object.create(null);
const voices=new Set();
const pick=(a,b)=>a+Math.random()*(b-a);
const now=()=>ctx?.currentTime||0;
const set=(param,goal,d=.04)=>{
 const t=now();
 param.cancelScheduledValues(t);
 param.setTargetAtTime(goal,t,d)
};
function applyVolume(instant=false){
 if(!ctx)return;
 const k=master.gain,t=now();
 const volume=enabled&&!document.hidden&&!paused ? .74 : 0;
 k.cancelScheduledValues(t);
 if(instant){k.setValueAtTime(volume,t);return}
 k.setValueAtTime(k.value,t);
 k.linearRampToValueAtTime(volume,t+.022)
}
function wake(){
 if(!enabled)return;
 try{
  if(!ctx||ctx.state==='closed'){
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio)return;
   ctx=new Audio({latencyHint:'interactive'});
   const size=Math.floor(ctx.sampleRate*2.68);
   noiseBuffer=ctx.createBuffer(1,size,ctx.sampleRate);
   const noise=noiseBuffer.getChannelData(0);
   for(let i=0;i<noise.length;i++)noise[i]=pick(-1,1);
   noise[size-1]=noise[0];
   motorWave=ctx.createPeriodicWave(
    new Float32Array([0,0,.07,0,.04,0,.012,.06,.03,0,.01,0,.005,0,0,.008]),
    new Float32Array([0,.49,.32,.11,.27,.2,.1,.13,.06,.09,.07,.06,.03,.03,.015,.013])
   );
   rumbleFilter=ctx.createBiquadFilter();
   rumbleFilter.type='highpass';rumbleFilter.frequency.value=31;rumbleFilter.Q.value=.53;
   compressor=ctx.createDynamicsCompressor();
   compressor.threshold.value=-15;compressor.knee.value=9;compressor.ratio.value=7;
   compressor.attack.value=.002;compressor.release.value=.13;
   master=ctx.createGain();
   rumbleFilter.connect(compressor);compressor.connect(master);master.connect(ctx.destination);
   applyVolume(true)
  }
  if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume()?.catch(()=>{});
  if(id&&!stopped&&!paused&&!bed)ambient()
 }catch(err){
  if(ctx&&!master){ctx.close?.().catch(()=>{});ctx=null}
 }
}
function enable(value){
 enabled=!!value;
 if(!enabled){applyVolume();release();return}
 wake();applyVolume()
}
function sourceNoise(loop=false){
 const voice=ctx.createBufferSource();
 voice.buffer=noiseBuffer;voice.loop=loop;return voice
}
function osc(type='sine'){
 const o=ctx.createOscillator();
 if(type==='engine')o.setPeriodicWave(motorWave);
 else o.type=type;
 return o
}
function path(source,filter,pan,destination=rumbleFilter){
 const gain=ctx.createGain(),nodes=[source];
 if(filter){source.connect(filter);filter.connect(gain);nodes.push(filter)}
 else source.connect(gain);
 nodes.push(gain);
 if(pan&&ctx.createStereoPanner){
  const p=ctx.createStereoPanner();p.pan.value=clamp(pan,-.9,.9);
  gain.connect(p);p.connect(destination);nodes.push(p)
 }else gain.connect(destination);
 const entry={source,gain:gain.gain};
 source.onended=()=>{
  voices.delete(entry);
  for(const n of nodes)n.disconnect()
 };
 voices.add(entry);return entry
}
function release(){
 const t=now();
 if(voices.size){
  for(const v of voices){
   try{
    v.gain.cancelScheduledValues(t);v.gain.setValueAtTime(v.gain.value,t);
    v.gain.linearRampToValueAtTime(0,t+.024);v.source.stop(t+.032)
   }catch{}
  }
  voices.clear()
 }
 if(bed){
  const b=bed;bed=null;
  // После затухания обрываем и выходной узел старой сцены.
  setTimeout(()=>b.output.disconnect(),85)
 }
}
function filter(type,f,q){
 const n=ctx.createBiquadFilter();
 n.type=type;n.frequency.value=f;n.Q.value=q;
 return n
}
function ambient(){
 if(!ctx||!enabled||paused||!id||bed||quiz.has(id))return;
 const output=ctx.createGain();
 output.gain.value=.0001;
 output.connect(rumbleFilter);
 bed={output};set(output.gain,quiet ? .15 : 1,.24);
 function layer(name,kind,level,base,cut,q=.65){
  const src=kind==='noise'?sourceNoise(true):osc(kind);
  const eq=filter(kind==='noise'?'bandpass':'lowpass',cut,q);
  const voice=path(src,eq,0,output);
  const param=kind==='noise'?eq.frequency:src.frequency;
  param.value=base;
  voice.gain.value=level;
  if(kind==='noise')src.start(0,pick(.02,1.8));else src.start();
  bed[name]={freq:param,gain:voice.gain,eq}
 }
 switch(id){
  case 'race':
   layer('motor','engine',.076,62,960);
   layer('twin','engine',.03,63,660);
   layer('air','noise',.04,760,760,.54);
   layer('asphalt','noise',.07,154,154,.89);break;
  case 'armor':
   layer('motor','engine',.067,45,440);
   layer('twin','engine',.032,54,475);
   layer('air','noise',.036,280,280,.6);break;
  case 'rail':
   layer('air','noise',.062,425,425,.8);
   layer('motor','engine',.026,49,421);
   layer('wheel','noise',.013,1640,1640,2.7);break;
  case 'boat':case 'fleet':
   layer('surf','noise',.05,550,550,.41);
   layer('tide','noise',.038,155,155,.88);
   if(id==='boat')layer('motor','engine',.01,52,460);
   break;
  case 'evolution':
   layer('tide','noise',.09,162,162,.73);
   layer('air','noise',.034,470,470,1.4);break;
  case 'peak':
   layer('air','noise',.045,690,690,.57);
   layer('whistle','noise',.01,1870,1870,5.3);break;
  case 'space':
   layer('motor','engine',.038,54,190);
   layer('air','noise',.028,580,580,1.5);
   layer('twin','sine',.012,109,300);break;
 }
}
function duck(v){
 quiet=v;
 if(bed)set(bed.output.gain,v?0:1,v ? .043 : .16)
}
function start(gameId){
 release();id=gameId;paused=false;quiet=false;stopped=false;
 tickAt=-1;trackStart=-1;stepAt=now()+.4;breathAt=now()+1.33;turboUntil=0;laneBefore=null;
 last=Object.create(null);lastIndex=-1;
 if(ctx&&enabled){applyVolume();ambient()}
}
function stop(){
 stopped=true;paused=false;quiet=false;
 release();id='';last=Object.create(null)
}
// Короткая огибающая с независимым затуханием для каждого слоя эффекта.
function hit(src,eq,at,duration,level,pan,attack){
 const voice=path(src,eq,pan),param=voice.gain;
 param.value=.00001;
 param.setValueAtTime(.00001,at);
 param.linearRampToValueAtTime(level,at+attack);
 param.exponentialRampToValueAtTime(.00002,at+duration);
 param.linearRampToValueAtTime(0,at+duration+.005);
 if(eq)src.start(at,pick(.001,1));else src.start(at);
 src.stop(at+duration+.011)
}
function chirp(from,to,len,level,delay=0,type='sine',pan=0,attack=.006){
 const src=osc(type),at=now()+delay;
 src.frequency.setValueAtTime(from,at);src.frequency.exponentialRampToValueAtTime(to,at+len);
 hit(src,null,at,len,level,pan,attack)
}
function hiss(from,to,len,level,delay=0,q=.6,pan=0,attack=.004){
 const src=sourceNoise(),eq=filter('bandpass',from,q),at=now()+delay;
 eq.frequency.setValueAtTime(from,at);eq.frequency.exponentialRampToValueAtTime(to,at+len);
 hit(src,eq,at,len,level,pan,attack)
}
function bubbles(count,scale=1,delay=0,pan=0){
 for(let i=0;i<count;i++){
  const hz=pick(280,790),offset=delay+.067*i+pick(.001,.023);
  chirp(hz,hz*pick(1.7,2.2),pick(.073,.147),scale*pick(.015,.044),offset,'sine',pan+pick(-.3,.3),.014)
 }
}
function spray(level=1,delay=0){
 hiss(333,1580,.44,.16*level,delay,.42,-.2,.023);
 hiss(2240,520,.59,.095*level,delay+.043,.85,.2,.032);
 chirp(202,77,.13,.07*level,delay);
 bubbles(5,level*.71,delay+.06)
}
function explosion(intensity=1,pan=0){
 hiss(1880,195,.186,.23*intensity,0,.5,pan);
 chirp(154,36,.52,.211*intensity,0,'sine',pan,.004);
 hiss(317,71,.9,.43*intensity,.012,.67,pan,.021);
 hiss(823,190,.76,.15*intensity,.082,1.04,-pan,.046);
 for(let j=0;j<4;j++)hiss(pick(770,3180),331,.17,.044*intensity,.034+pick(.01,.41),1.8,pick(-.5,.5))
}
function jet(){
 hiss(450,2650,.44,.12,.001,.68,-.28,.039);
 hiss(2190,370,.62,.08,.087,.84,.26,.07)
}
function chime(freq,level=.09,d=.3,delay=0){
 chirp(freq,freq*.986,d,level,delay);
 chirp(freq*2.73,freq*2.7,d*.56,level*.32,delay);
 chirp(freq*4.07,freq*4.01,d*.20,level*.20,delay)
}

function event(name){
 if(!id||stopped)return;
 if(name==='pause'){
  paused=true;applyVolume();release();return
 }
 if(name==='resume'){
  paused=false;quiet=false;wake();applyVolume();duck(false);return
 }
 if(paused||!enabled||document.hidden)return;
 if(!ctx)wake();
 if(!ctx||ctx.state==='closed')return;
 if(name==='action')name=action[id];
 if(!name)return;
 const t=now();
 if(t-(last[name]??-10)<(cooldown[name]??.1))return;
 last[name]=t;
 switch(name){
  case 'start':
   chirp(365,835,.24,.047,0,'triangle');hiss(600,1400,.18,.054);break;
  case 'lock':
   chirp(530,394,.068,.047);hiss(3250,2010,.036,.033);break;
  case 'count':
   chirp(820,770,.081,.046);break;
  case 'turbo':
   turboUntil=t+1.23;jet();
   chirp(260,1165,.51,.023,.026,'triangle',.15,.112);break;
  case 'jump':
   chirp(id==='peak'?248:170,id==='peak'?901:612,.29,.067,.005,'sine',.05,.019);
   hiss(255,1590,.18,.083,.004,.67,-.22,.01);
   hiss(1480,320,.23,.051,.075,.59,.2,.035);break;
  case 'land':
   chirp(144,60,.19,.07);hiss(516,244,.27,.113);break;
  case 'cast':
   hiss(900,3770,.26,.072,.01,.8,.12,.041);
   for(let i=0;i<6;i++)hiss(2190-i*128,710,.04,.075,.018+i*.022,2.1,-.13);
   spray(.53,.2);break;
  case 'reel':
   for(let i=0;i<8;i++)hiss(725+i*90,2360,.049,.066,i*.038,1.49,.14);
   break;
  case 'splash':
   spray();break;
  case 'dash':
   hiss(186,1450,.32,.168,0,.71,-.16,.038);
   hiss(1740,316,.44,.079,.06,.94,.17,.061);
   bubbles(4,.83,.05);break;
  case 'bite':
   hiss(1500,280,.097,.135);chirp(182,61,.145,.117,.012);
   bubbles(2,1.1,.046);break;
  case 'swallow':
   spray(1.24);
   chirp(147,39,.83,.145,.013,'triangle',-.1,.039);
   hiss(300,76,.81,.34,.025,.72,.12,.043);
   bubbles(8,1.15,.154);break;
  case 'shot':
   explosion(id==='fleet'?.97:.78,-.12);
   chirp(720,236,.191,.031,.023,'triangle',.19);break;
  case 'distant':
   explosion(.29,pick(-.65,.65));break;
  case 'hit':
   explosion(id==='fleet'?.74:.56,.15);
   for(let i=0;i<4;i++)chirp(pick(680,1560),116,.14,.023,.08*i,'triangle',pick(-.54,.54));break;
  case 'shield':
   chirp(208,979,.48,.042,0,'sine',-.26,.04);
   chirp(214,1002,.44,.033,.03,'sine',.29,.049);
   hiss(3500,660,.45,.087,.01,2.7,.08,.05);break;
  case 'coin':
   chime(pick(1073,1094),.069,.19);
   chirp(1498,1530,.28,.055,.042,'sine',.05);break;
  case 'correct':
   if(!quiz.has(id)&&id!=='fleet')duck(true);
   chirp(540,950,.21,.074,.001,'sine',0,.01);
   chime(1273,.066,.31,.086);break;
  case 'wrong':
   if(!quiz.has(id)&&id!=='fleet')duck(true);
   chirp(247,115,.325,.086,.002,'triangle',-.05,.024);
   chirp(253,112,.315,.038,.008,'triangle',.08,.016);
   hiss(382,218,.315,.048,.018,1.05);break;
  case 'win':
   duck(true);
   // Россыпь коротких металлических бликов и воздушный выброс конфетти.
   hiss(931,3510,.91,.093,.01,.47,-.19,.107);
   hiss(5810,970,.89,.071,.054,.76,.19,.137);
   chirp(298,848,.42,.057,.006,'sine',0,.048);
   for(let i=0;i<13;i++){
    const offset=.084+pick(0,.55),hz=pick(1320,2950);
    chirp(hz,hz*.964,pick(.16,.42),pick(.012,.034),offset,'sine',pick(-.66,.66))
   }
   break;
  case 'lose':
   duck(true);
   chirp(333,95,.56,.079,.008,'triangle',.035,.02);
   hiss(990,167,.53,.08);break;
 }
}
function tick({index=0,progress=0,lane=1,keys=[],t=0}={}){
 if(!enabled||paused||!ctx||stopped||document.hidden||!bed)return;
 const n=now();if(n-tickAt<.031)return;
 tickAt=n;
 if(lastIndex!==index){if(lastIndex>=0)duck(false);lastIndex=index}
 const moving=keys.some(k=>k==='left'||k==='right'||k==='up'||k==='down');
 const speed=clamp(Number(progress)||0);
 const drive=keys.includes('action');
 if(laneBefore!=null&&laneBefore!==lane&&(id==='race'||id==='rail')){
  hiss(id==='race'?1470:762,394,.24,.046,.002,1.87,lane>laneBefore?.32:-.32,.022)
 }
 laneBefore=lane;
 if(id==='race'){
  const boost=n<turboUntil?1:drive ? .38 : 0,gear=(speed*15)%1;
  if(trackStart<0)trackStart=t;
  const rpm=58+34*(1-Math.exp(-Math.max(0,t-trackStart)*.8))+39*gear+boost*44+2*sinLfo(.68,n);
  set(bed.motor.freq,rpm,.092);set(bed.twin.freq,rpm*1.012+.6,.106);
  set(bed.motor.gain,.069+boost*.017+gear*.011,.097);
  set(bed.motor.eq.frequency,660+gear*446+boost*715,.13);
  set(bed.air.freq,640+gear*164+boost*587,.24);
  set(bed.air.gain,.04+.024*boost,.16);
  set(bed.asphalt.freq,141+gear*36+boost*22,.13)
 }else if(id==='rail'){
  set(bed.air.freq,467+58*sinLfo(.62,n)+78*speed,.21);
  set(bed.motor.freq,47+3*sinLfo(.94,n)+8*speed,.25);
  if(n>stepAt){
   stepAt=n+.39-.08*speed;
   for(const d of [0,.075]){
    hiss(640,180,.102,.098,d,.83,d?.1:-.12);
    chirp(144,81,.085,.044,d,'triangle')
   }
  }
 }else if(id==='armor'){
  const low=moving?69:43;
  set(bed.motor.freq,low+3*sinLfo(1.27,n),.108);
  set(bed.twin.freq,low*1.47+4*sinLfo(.57,n),.152);
  set(bed.air.gain,moving?.075:.026,.21);
  if(moving&&n>stepAt){
   stepAt=n+.14;hiss(1413,280,.11,.074,.003,1.64,pick(-.22,.22));
   chirp(297,73,.09,.033,.007,'triangle')
  }
 }else if(id==='boat'||id==='fleet'){
  set(bed.surf.freq,560+193*sinLfo(.16,n),.44);
  set(bed.surf.gain,.044+.017*sinLfo(.136,n),.42);
  set(bed.tide.freq,168+28*sinLfo(.093,n),.53);
  if(bed.motor){
   set(bed.motor.gain,moving?.048:.007,.16);
   set(bed.motor.freq,moving?91:49,.21)
  }
 }else if(id==='evolution'){
  set(bed.tide.gain,.084+.017*sinLfo(.11,n),.38);
  set(bed.air.freq,468+120*sinLfo(.35,n),.35);
  if(n>=breathAt){
   breathAt=n+pick(1.18,3.2);bubbles(3,.42,0,pick(-.46,.46))
  }
 }else if(id==='peak'){
  set(bed.air.freq,537+192*sinLfo(.27,n),.36);
  set(bed.whistle.freq,1530+432*sinLfo(.12,n),.26)
 }else if(id==='space'){
  const hz=54+speed*9+sinLfo(.77,n)*4+(moving?14:0);
  set(bed.motor.freq,hz,.14);set(bed.twin.freq,hz*1.97,.16);
  set(bed.air.freq,moving?960:549,.24);set(bed.air.gain,moving?.046:.023,.19)
 }
}
function sinLfo(hz,t){return Math.sin(Math.PI*2*t*hz)}
document.addEventListener('visibilitychange',()=>applyVolume());
window.RVSfx={wake,enable,start,tick,event,stop,get enabled(){return enabled}};
})();
