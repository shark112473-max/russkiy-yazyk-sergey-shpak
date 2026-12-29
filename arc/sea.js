
/* Рыболовная бухта и океан. Координаты мира 960 x 540. */
(()=>{
'use strict';
const PI=Math.PI,TAU=PI*2,{sin,cos,abs,min,max}=Math,limit=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,x)=>a+(b-a)*x,
smooth=t=>(t=limit(t),t*t*(3-2*t)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),seed=i=>.5+.5*sin(i*31.79+cos(37*i)*71.92);
const swatches=[
 ['#ffeca3','#ff9d24','#ec4251','#9b3868','#fff0ae'],
 ['#ffe3fc','#f479e5','#7731ca','#46389b','#ffd958'],
 ['#ccfff7','#2bedc5','#118fc1','#1151ab','#fff083']
];
const pathCache=new Map();
function ocean(api,shark){
 let c=api.ctx;
 const W=960,H=540,Y=shark?85:157,white='#fff',ink='#131c50';
 const line=(stroke,width=2)=>{if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}};
 function paint(color,edge,w){if(color){c.fillStyle=color;c.fill()}line(edge,w)}
 function path(d,color,edge,w=2){
  if(!pathCache.has(d))pathCache.set(d,new Path2D(d));
  let p=pathCache.get(d);
  if(color){c.fillStyle=color;c.fill(p)}if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke(p)}
 }
 function rect(x,y,w,h,col,r=0,edge,lw){
  if(r){c.beginPath();c.roundRect(x,y,w,h,r);paint(col,edge,lw)}
  else{c.fillStyle=col;c.fillRect(x,y,w,h)}
 }
 function oval(x,y,w,h,col,rot=0,edge,lw){
  c.beginPath();c.ellipse(x,y,max(0,w),max(0,h),rot,0,TAU);paint(col,edge,lw)
 }
 function stroke(x,y,u,v,col,w=2){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);line(col,w)}
 function grad(top,bottom,...cols){let g=c.createLinearGradient(0,top,0,bottom);cols.forEach((a,i)=>g.addColorStop(i/(cols.length-1),a));return g}
 function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#ffffff00');oval(x,y,r,r,g)}
 function star(x,y,r,col,a=0){
  at(x,y,r,a);
  path('M0 -1 Q.12 -.12 .8 0 Q.12 .12 0 1 Q-.12 .12 -.8 0 Q-.12 -.12 0 -1',col);
  pop()
 }
 function at(x,y,scale=1,a=0,sy=scale){c.save();c.translate(x,y);c.rotate(a);c.scale(scale,sy)}
 const pop=()=>c.restore();
 function text(s,x,y,size,color=white,maxWidth=850,w=750){
  c.font=w+' '+size+'px Rubik,system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y,maxWidth)
 }
 let time=0,elapsed=0,phase='play',age=0,pending=false,totalGrowth=api.index||0,attempt=null,
 aim=null,caught=-1,targets=[],sparks=[],boatX=440,hookY=Y,boatV=0,hero,goal,boost=0,cool=0,face=1,lastMealX=0,fishHit=0;
 const surface=x=>Y+sin(x/53-time*1.8)*3+sin(x/19+2*time)*1.5;

 function islet(x,y,s,near){
  at(x,y,s);
  const base=near?'#473775':'#9966a6';
  path('M-130 3 Q-100 -17 -84 -16 L-58 -54 Q-36 -75 -18 -49 L-2 -41 Q22 -44 47 -27 L76 -35 L114 1Z',base);
  path('M-95 -14 L-58 -54 Q-36 -75 -18 -49 L0 -39 L-40 -50 L-43 -35 L-76 -12Z',near?'#8b5394':'#cd789d');
  for(let i=0;i<12;i++)oval(-99+i*16,-9,24,5+seed(i)*12,near?'#454078':'#935b93');
  pop()
 }
 function palm(x,y,s){
  at(x,y,s);
  path('M-6 0 Q17 -53 1 -91 L10 -90 Q32 -36 11 0Z','#443367');
  for(let i=0;i<7;i++){
   at(6,-87,i<4?1:-1,(i<4?i:i-4)*.56-.92,1);
   path('M0 0 Q42 -31 66 17 Q48 3 40 6 L37 -3 L35 5 L18 2 L16 -4 L13 1Z',i%2?'#28446c':'#4a3e76');
   pop()
  }
  pop()
 }
 function sky(){
  rect(0,0,W,Y+9,shark?grad(0,Y,'#6048ca','#e46cbc','#ffbd88'):grad(0,Y,'#ff7f83','#ffb267','#fff7a8'));
  const sx=shark?701:216;
  glow(sx,Y-48,135,'#ffff78ef');
  oval(sx,Y-48,shark?34:46,shark?34:46,'#fffcb7');
  for(let i=0;i<11;i++){
   const x=seed(i)*1020-20,y=(Y-22)*seed(36+i)-12;
   at(x,y,seed(i+51)*.6+.4);
   path('M-108 8 Q-92 -6 -58 0 Q-35 -34 -5 -14 Q32 -62 68 -8 Q106 -8 114 8Z',grad(-33,9,'#fff2cbdd','#ffb6b480'));
   stroke(-96,15,6,15,'#fff5cc96',3);pop()
  }
  for(let i=0;i<7;i++)islet(i*172-25,Y,seed(i+63)*.63+.63,false);
  islet(925,Y,1.3,true);islet(13,Y,.98,true);
  if(!shark){
   palm(893,Y-21,1.03);palm(805,Y,.74);palm(97,Y,.58);
   at(123,Y-12,.75);
   path('M-17 0 L-10 -62 L10 -62 L17 0Z','#ed5864');
   path('M-14 -16 L-12 -30 H12 L14 -16Z M-11 -46 L-10 -57 H10 L11 -46Z','#ffedc2');
   rect(-16,-65,32,6,ink);rect(-11,-83,22,18,ink);rect(-8,-80,15,12,'#ffdf6d');glow(-1,-75,21,'#ffffa9');
   path('M-17 -83 L0 -98 L17 -83Z','#792958');pop()
  }
  rect(0,Y-6,W,11,'#ffe5ba')
 }
 function coral(x,y,s,color,lean){
  at(x,y,s,lean);
  const d='M0 2 L3 -37 L-8 -64 L-7 -92 M1 -21 L-21 -36 L-24 -65 M0 -49 L20 -68 L19 -93 M-8 -68 L-30 -83 L-34 -101 M21 -76 L36 -87 L39 -109 M-23 -49 L-40 -57 L-42 -72 M3 -19 L32 -36 L38 -58';
  path(d,null,color,9);path(d,null,'#fff2cc4f',3);
  for(const [a,b] of [[-7,-92],[-34,-101],[-42,-72],[39,-109],[19,-93],[38,-58]])oval(a,b,5,5,'#ffeaba8c');
  pop()
 }
 function reef(){
  rect(0,Y,W,H-Y,shark?grad(Y,H,'#52efec','#1595db','#2f3baa','#321657'):grad(Y,H,'#8ffff0','#22c7d3','#087cb6','#0b3775'));
  for(let i=0;i<9;i++){
   at(seed(i)*1200,Y,1,.27);
   rect(-50,0,70+seed(i+15)*34,420,grad(0,420,'#e7ffff34','#efffff00'));
   rect(-75,0,17,240,grad(0,240,'#fff6de21','#efffff00'));
   pop()
  }
  const cliff=shark?'#2b207476':'#09598773';
  for(let i=0;i<13;i++){
   let x=seed(137+i)*1020-30;
   oval(x,H,45+60*seed(50+i),85+seed(i)*68,cliff);
   coral(x,H-34,.54+seed(92+i)*.76,cliff,.35*sin(i))
  }
  path('M0 459 Q126 448 236 500 Q435 449 689 482 Q809 526 960 449 V560 H0Z',shark?'#272078':'#0a5e94');
  path('M0 492 Q215 556 475 488 Q560 477 664 494 Q818 517 960 484 V560 H0Z',shark?grad(478,550,'#7852bc','#401b78'):grad(478,550,'#dda496','#866997'));
  for(let i=0;i<27;i++){
   const x=20+seed(56+i)*903,y=501+seed(i)*48,r=seed(i+91)*12+3;
   oval(x,y,r*1.2,r*.47,'#39296163');oval(x,y-3,r,r*.48,i%2?'#5c5096':'#6e529b')
  }
  for(let side=0;side<2;side++){
   at(side?960:0,540,side?-1:1,0,1);
   for(let i=0;i<8;i++){
    const x=i*24-8,y=-10+sin(i)*15;
    oval(x,y,34,38+seed(i)*25,grad(-74,0,'#446ead','#22165d'))
   }
   coral(59,-30,1.2,side?'#e9498d':'#fc6e5d',.07);coral(143,-10,.72,side?'#ffaf56':'#ed6daa',.3);
   for(let i=0;i<8;i++){
    const x=i*30-6,y=-3-sin(i)*4;
    oval(x,y,28,22+seed(i)*15,grad(-35,8,'#3d5997','#261950'))
   }
   pop()
  }
  at(358,518,1,.32);
  path('M0 -18 L6 -7 L22 -6 L10 3 L13 18 L0 10 L-14 17 L-10 3 L-21 -6 L-6 -7Z','#ff885c','#bb487b');oval(0,0,4,4,'#ffe366');pop();
  at(590,511,1,-.16);
  oval(0,7,43,7,'#33216360');rect(-32,-23,64,31,'#8c3e57',4,'#51255e',3);
  rect(-31,-38,62,21,'#ce7442',7,'#45275e',3);rect(-32,-19,64,5,'#ffcb51');
  for(let x of [-24,17])rect(x,-36,8,43,'#fba746',3);
  rect(-6,-21,12,13,'#ffeb63',3);oval(0,-16,2,3,'#722459');pop()
 }

 // Преломление света у поверхности, блики и медузы на дальнем плане.
 function ripples(){
  for(let i=0;i<12;i++){
   const x=i*94-28+sin(time*1.14+i)*15;
   const y=Y+8+sin(time*1.68+i*7)*5;
   at(x,y,1+.23*cos(time*.7+i),.02+.035*cos(time*1.29+i),.76+.41*sin(time*1.41+i*3));
   path('M-64 3 Q-29 7 0 1 Q23 -3 67 4 Q24 -1 14 18 Q-2 9 -24 13 Q-38 4 -64 3Z M3 30 Q24 16 47 18 Q31 20 25 27 Q9 26 3 30Z','#e1fff966');
   path('M-44 6 C-18 7 -27 25 -1 24 Q8 43 39 35 Q19 19 62 9 M-12 10 Q3 17 -1 24 L-26 41 Q-38 23 -68 20 M43 20 Q48 32 71 31',null,'#d3fff73a',1.8);
   pop()
  }
  const sunrise=shark?701:216;
  for(let i=0;i<13;i++){
   const x=sunrise+sin(i*23+time*.57)*(20+seed(i)*43),y=Y+4+i*2+cos(time*1.3+i*1.45)*2;
   oval(x,y,2+5*seed(i)+8*(1+cos(time*2+i)),1.4,'#fffcbbc5');
   if(i%3===0)star(x,y,4+4*sin(time*3.5+i*3),'#fffbce')
  }
 }
 function jelly(x,y,s,k){
  const t=time*2.8+k;
  at(x+17*sin(t*.38+k),y+8*cos(t*.49)+4*sin(t),s);
  c.globalAlpha=.5;
  for(let i=-2;i<=2;i++){
   at(i*6,0,1,.15*sin(t+i));
   c.beginPath();c.moveTo(0,0);
   for(let j=1;j<=9;j++){
    let w=j/9;c.lineTo(5*w*sin(w*9+t*1.4+i),w*(45-abs(i)*5))
   }
   line('#eeacff',3);pop()
  }
  at(0,0,1+.13*sin(t),0,1-.16*sin(t));
  path('M-25 2 C-25 -39 25 -39 25 2 Q20 10 15 3 Q10 11 5 2 Q0 12 -5 3 Q-11 11 -15 3 Q-20 11 -25 2Z',grad(-26,5,'#e9dfff','#fd85f6','#9178ff'),'#e4ceff',2.1);
  oval(-9,-19,9,3,'#fff5ff',-.51);oval(4,-21,3,2,'#fff5ff');
  pop();pop()
 }
 function shell(x,y,s,k){
  at(x,y,s,0);oval(0,2,36,6,'#2618467b');
  const a=.65+.28*cos(time*1.7+k);
  at(0,0,1,0,a);
  path('M0 0 C-57 -13 -39 -50 -23 -41 Q-18 -54 -8 -48 Q0 -62 9 -48 Q20 -54 24 -39 C44 -49 51 -9 0 0Z',grad(-56,4,'#ffa7dc','#d34897','#8b3f9f'),'#682976',2.6);
  for(let j=-2;j<=2;j++)stroke(0,-3,j*12,-47+abs(j)*5,'#ffb2d688',3);
  pop();
  oval(0,-6,34,10,'#70235c');
  const pearlY=-7-9*a;
  glow(0,pearlY,24,'#fffca4');oval(0,pearlY,11,11,grad(pearlY-10,pearlY+10,'#fffde9','#cafffe','#ac80e9'));
  oval(-3,pearlY-5,3.8,2.4,white,-.5);star(7,pearlY-9,6+6*sin(k+time*3.5),'#fffc9d');
  path('M-33 -7 Q3 2 33 -7 Q25 13 -1 9 Q-21 13 -33 -7Z',grad(-7,11,'#f880c4','#a63b97'),'#6c2c79',2.5);
  path('M-29 -6 Q4 1 30 -6',null,'#ffcad8',3);
  pop()
 }
 let bg;
 function backdrop(){
  if(!bg&&typeof document!=='undefined'){
   bg=document.createElement('canvas');bg.width=W;bg.height=H;
   let orig=c;c=bg.getContext('2d');c.lineCap='round';c.lineJoin='round';sky();reef();c=orig
  }
  if(bg)c.drawImage(bg,0,0);else{sky();reef()}
  ripples();
  jelly(66,shark?231:309,.73,0);jelly(887,shark?174:233,.55,4);
  jelly(426,402,.42,1);
  shell(211,525,.78,.5);shell(795,506,.89,2.6);
  for(let i=0;i<5;i++){
   at((((time*(i%2?-25:24)+seed(i)*940)%1020)+1020)%1020-25,Y*(.2+i*.06),.63,sin(i)*.22);
   const lift=-4-9*sin(time*3+i);
   c.beginPath();c.moveTo(-15,lift);c.quadraticCurveTo(-8,-6,0,1);c.quadraticCurveTo(8,-6,15,lift);line('#793c70',2.6);pop()
  }
  for(let i=0;i<17;i++){
   at(((time*31+seed(i)*1100)%1100)-65,350+63*sin(i*39+.4*time),.3+seed(i+80)*.31);
   path('M-26 -12 L-12 -5 Q8 -20 23 -1 Q12 12 -12 6 L-26 12Z','#0937824f');pop()
  }
  for(let i=0;i<28;i++){
   let x=seed(i+170)*W+sin(i+time)*16,y=H-((time*(12+seed(i)*12)+seed(i+80)*460)%(H-Y)),r=seed(i)*4+2;
   oval(x,y,r,r,'#caefff13',0,'#dcffff66',1.3);oval(x-1,y-r*.45,1,1,'#e6ffffb3')
  }
  for(let i=0;i<34;i++){
   let x=(seed(i+56)*W+time*15+i*12)%(W+110)-70,y=Y+6+22*seed(i+65);
   stroke(x,y,x+seed(2*i)*65,y,'#dcfff994',1+2*seed(i))
  }
  for(let i=0;i<2;i++){
   c.beginPath();
   for(let x=0;x<=W;x+=4)c.lineTo(x,surface(x+i*50)+i*5);
   line(i?'#e2ffff82':'#fffcd0',i?2:5)
  }
  for(let i=0;i<12;i++){
   at(i<6?i*18:W-(i-6)*16,536,1,.5*sin(i)+.09*sin(1.9*time+i),.66+seed(i+73));
   path('M0 8 Q-26 -25 1 -61 Q14 -74 1 -99 Q29 -84 14 -47 Q8 -26 15 -1Z',i%2?'#12bd9f':'#1f90ae');
   path('M5 4 Q-6 -37 4 -55 Q14 -74 5 -90',null,'#4ef1be88',2);pop()
  }
  star(625,477,4+4*sin(4*time),'#fff190');star(591,495,4+3*cos(6*time),'#fffcd6')
 }


 function eye(x,y,r,blink){
  if(blink){stroke(x-r*.73,y,x+r*.73,y,ink,r*.25);return}
  oval(x,y,r,r*1.06,white,0,'#302254',1.65);
  oval(x+r*.2,y+r*.07,r*.74,r*.85,'#122051');
  oval(x+r*.25,y+r*.21,r*.68,r*.56,'#0e1240');
  oval(x+r*.39,y-r*.35,r*.32,r*.28,white);
  oval(x,y+r*.41,r*.16,r*.14,'#71eaff')
 }
 const body='M-40 0 C-20 -34 37 -45 49 -4 Q54 17 29 26 Q-5 40 -40 0Z';
 function fish(x,y,s,i,flip,tilt){
  const [pale,light,deep,edge,hot]=swatches[i],t=time*7+i*2;
  at(x,y,s*flip,tilt,s);
  const bubble=(time*.62+i/3)%1;
  c.save();c.globalAlpha=sin(bubble*PI);
  const bx=53+9*sin(bubble*4),by=6-59*bubble;
  oval(bx,by,3+4*bubble,3+4*bubble,'#afffff3a',0,'#ebffffbf',1.4);
  oval(bx-2,by-2,1.6,1.2,'#ffffffd8');pop();
  at(-29,0,.92+.13*cos(t),sin(t)*.16,.92+.1*sin(t));
  path('M0 0 Q-30 -28 -46 -24 Q-49 -15 -41 -1 Q-49 15 -44 26 Q-15 17 0 0Z',grad(-25,24,hot,light,deep),edge,2);
  for(let k=-1;k<=1;k++)stroke(-11,0,-37,k*14,'#fff9bd80',2);
  pop();
  path('M-21 -12 Q-29 -28 -33 -33 Q-17 -49 16 -28 L12 -12Z',grad(-43,-13,hot,deep),edge,2);
  path('M-19 11 Q-26 39 -10 32 L16 21Z',light,edge,2);
  path(body,grad(-31,31,pale,light,deep),edge,2.6);
  c.save();c.clip(pathCache.get(body));
  if(i===0){
   for(let k=0;k<2;k++){
    at(-19+30*k,0);path('M-8 -37 Q-15 -8 -9 40 H6 Q-5 4 8 -37Z','#fffcdaea',edge,2);pop()
   }
  }else if(i===1){
   for(let k=-2;k<5;k++)oval(-21+8*k,-7+12*cos(1.4*k),3.9,4,hot)
  }else{
   for(let k=-2;k<4;k++)oval(-12+12*k,-23,4,13,'#06648999',-.32)
  }
  path('M-48 0 Q16 38 57 0L50 37 H-26Z','#fff8c6a0');
  oval(3,-19,18,4,'#ffffff7f',-.19);
  for(let j=-2;j<=1;j++)for(let m=0;m<2;m++){
   at(-5+j*8-4*m,2+m*7);
   path('M-1 -4 Q6 0 -1 4',null,'#fffbc467',1.8);pop()
  }
  const shine=((time*.45+i*.3)%1)*180-90;
  at(shine,0,1,.35);rect(-7,-62,12,124,'#ffffff32');rect(9,-62,4,124,'#fffcd82c');pop();pop();
  at(2,7,1,sin(t)*.24);
  path('M3 -3 Q-10 -8 -27 12 Q-3 22 3 -3Z',grad(-3,15,hot,light),edge,1.9);
  pop();
  eye(29,-6,12,sin(time*3+i*2)>.998);
  oval(24,8,5,2.5,'#ff6e86');
  path('M34 10 Q39 18 48 9',null,'#702f56',2.3);
  pop()
 }
 function predator(x,y,scale,angle,flip,gape=0){
  const t=time*(boost>0?21:10),edge='#442860',fin=grad(-16,32,'#15e9e4','#0781de','#6545ae');
  at(x,y,scale*flip,angle,scale);
  at(-35,0,1+sin(t)*.1,.15*cos(t),.9+.16*sin(t));
  path('M6 1 Q-23 -5 -43 -29 Q-46 -8 -38 1 Q-45 11 -42 30 Q-14 8 6 1Z',fin,edge,2.5);
  path('M-9 1 L-34 -11 M-9 1 L-36 13',null,'#9ceeffaa',2);pop();
  path('M-33 -16 Q-19 -37 -37 -43 Q-6 -45 7 -22Z',grad(-42,-16,'#a9fcff','#20b3ed','#4c43bc'),edge,2.1);
  path('M-30 8 Q-29 36 -10 37 L-9 23Z',fin,edge,2);
  path('M-45 0 C-22 -35 21 -43 47 -20 Q57 -12 56 0 Q53 30 14 31 Q-20 30 -45 0Z',grad(-32,30,'#fff48a','#ffc126','#ff6325','#ef3b35'),edge,2.5);
  path('M-27 11 Q-1 15 24 3 L53 0 Q52 25 19 30 Q-8 32 -27 11Z','#fff4cc');
  path('M-27 -16 L-17 -3 L-15 -21 M-11 -23 L-2 -8 L1 -28 M6 -28L13 -16 L16 -30',grad(-32,-8,'#ff7e2c','#ec3731'));
  oval(0,-23,15,3,'#fffcb592',-.26);
  for(let i=0;i<5;i++){
   oval(-19+i*7,-1+2*sin(i*4),1.6,1.9,'#fff099b0');
   oval(-17+i*6,-8+2*cos(i*7),1.2,1.2,'#fff6a4a0')
  }
  at(-4,6,1,sin(t)*.25);
  path('M4 -4 Q-20 -6 -28 17 Q-9 21 4 -4Z',fin,edge,1.8);
  path('M-3 0 L-18 10',null,'#97faff',1.5);
  pop();
  eye(26,-11,11,sin(3*time)>.998&&gape<.1);
  path('M16 -23 L31 -22',null,edge,2.9);
  oval(16,1,5,2,'#ff6891');
  at(40,8,1,-.15,1+gape*1.45);
  path('M-19 -3 Q-7 0 15 -5 Q8 21 -19 -3Z','#572043','#472557',1.6);
  path('M-10 0 L-7 4 L-4 0 L0 5 L4 -1 L8 3 L11 -4Z',white);
  oval(1,7,6,1.9,'#ff6378');pop();
  if(scale>1.55){
   at(3,-39,.9,.14);
   path('M-16 6 L-22 -12 L-10 -5 L-1 -19 L8 -6 L21 -11 L16 7Z',grad(-18,7,'#fff67d','#ffb719'),'#bd5337',1.5);
   oval(0,-3,4,5,'#ff3e6a');rect(-16,3,32,4,'#fff59a',2);
   for(const k of [-1,1])oval(11*k,-1,1.7,2,'#4afffa');
   oval(-1,-4,1.3,1.6,'#fff3f0');star(-13,-5,3+3*sin(time*5),'#fffecd');pop()
  }
  pop()
 }
 function ship(x,y,s,tilt){
  at(x,y,s,tilt);
  oval(0,7,187,9,'#09518477');
  for(let i=0;i<6;i++){
   const k=(time*.76+i/6)%1;
   oval(-40-66*k,-50-48*k,8+24*k,7+9*k,'rgba(112,104,148,'+(.5-.5*k)+')')
  }
  rect(-53,-56,24,44,'#435475',3);rect(-56,-56,30,8,'#202944',2);
  stroke(9,-54,9,-119,'#1f315e',5);stroke(-11,-83,31,-83,'#1d345d',5);
  path('M-11 -36L9 -105L30 -42',null,'#223359',3);
  path('M9 -117 Q0 -122 -20 -117 L-39 -119 L-31 -110 L-38 -100 Q-9 -104 9 -100Z','#ff5842','#bc3857',2);
  oval(10,-90,12,4,'#e8f3fc',-.36,'#263965');
  path('M-75 -16 L-62 -35 H-28 L-12 -75 H39 L51 -45 L85 -35 L86 -12Z',grad(-88,-7,'#e4f4fe','#708cb0','#43567a'),ink,3);
  rect(-22,-76,68,23,'#a4c4df',3,ink,3);rect(-28,-80,79,7,'#445b83',3);
  for(let i=0;i<5;i++)rect(-17+12*i,-71,8,11,grad(-72,-58,'#35f0ff','#016bbe'),1,ink,1.5);
  for(let i=0;i<7;i++)rect(-46+i*16,-33,10,7,'#ffe27e',1,'#3a4c6b');
  for(let i of [-1,1]){
   at(105*i,-23,i,0,1);
   stroke(8,-11,56,-29,'#10294d',11);stroke(8,-13,56,-30,'#789ebc',5);
   path('M-22 6L-14 -19H13L25 -6V9Z',grad(-20,8,'#b1c9dc','#496487'),ink,3);
   rect(-25,0,54,10,'#34496a',2);pop()
  }
  path('M-166 -24 L65 -24 L184 -40 L156 -2 L122 8 H-143Z',grad(-40,8,'#c7d9e7','#506686','#303e67'),ink,3);
  path('M-159 -8 L160 -11 L145 1 H-151Z','#ff5a5c');
  for(let i=0;i<11;i++)oval(-128+i*24,-17,4,4,'#1b324f');
  text('07',145,-23,17,'#edf5ff',35);
  for(let i=0;i<25;i++)oval(-165+13*i,6+sin(i+time*5)*2,16,2+seed(i)*4,'#d4ffffc5');
  pop()
 }
 function boat(){
  const y=surface(boatX-103),pull=phase==='haul'?sin(age*4.8):0;
  at(boatX-105,y,1,-boatV*.00011+sin(time*2)*.025);
  oval(-5,11,107,12,'#006c93a9');
  rect(-90,-32,25,34,'#574789',5,'#372b51',2);
  rect(-96,-40,33,19,'#424277',6,ink,2);
  rect(-92,-35,22,4,'#ffac2d',2);
  rect(-74,-39,34,33,'#079699',5,ink,2);rect(-78,-42,42,9,'#eefff9',3,ink,2);
  at(-6,-26,1,-.15*pull);
  path('M-24 3 L-22 -35 Q0 -51 18 -35 L26 6Z','#238fc4',ink,3);
  path('M-16 -40 Q-3 -49 2 -37 L9 -5 L-21 -5Z',grad(-39,0,'#ffe84b','#ff5f24'),ink,2);
  path('M3 -41L14 -40L21 -32L24 -3L13 -4Z','#ffad2a',ink,2);
  stroke(-30,5,31,-4,'#17294d',12);
  at(0,-60,1,.1+.08*sin(4*time)-.14*pull);
  oval(0,0,25,25,'#773455',0,'#372347',2);
  oval(9,1,21,23,grad(-20,23,'#ffdb91','#ff8f66'),0,'#653148',2);
  oval(28,4,6,5,'#ff9c67');oval(-8,5,6,7,'#ffb770');
  oval(20,0,2.8,sin(time*4)>.96?1:4.8,ink);
  if(sin(time*4)<=.96)oval(21,-2,1,1,white);
  oval(12,7,5,2.3,'#f072688a');
  path('M14 11 Q19 16 25 10',null,'#782d4d',2.4);
  path('M-20 -12 Q-13 6 -6 4 L3 -9 L12 -10 L20 -17Z','#532847');
  path('M-27 -14 L-22 -30 Q-16 -42 6 -40 Q19 -38 23 -12Z',grad(-42,-11,'#fff183','#ff9b2b'),'#7b3d44',2.4);
  rect(-25,-22,48,11,'#ef5845',3);
  oval(2,-15,40,7,'#ffda52',-.05,'#7c4149',2);
  stroke(-20,-17,24,-19,'#fff8a7',3);pop();
  stroke(9,-32,31,-23,'#9c483b',14);stroke(9,-32,31,-23,'#ffae78',10);
  stroke(-12,-24,9,-12,ink,17);stroke(-12,-24,9,-12,'#1a9ace',12);stroke(9,-12,32,-19,'#ffc185',10);
  oval(34,-21,8,9,'#ffbc86',0,'#743653',2);pop();
  path('M-92 -23 Q5 -13 87 -33 L72 -5 Q65 9 50 10 L-65 10 Q-79 6 -92 -23Z',grad(-33,11,'#ff9e51','#f04544','#a32f63'),ink,3);
  path('M-91 -22 Q12 -13 88 -33',null,'#602d4c',11);
  path('M-91 -24 Q12 -15 88 -35',null,'#ffe293',6);
  path('M-84 -10 Q0 0 80 -19',null,'#fff1c0',5);
  oval(-49,-10,15,15,'#f65d41',0,ink,3);oval(-49,-10,7.5,7.5,'#60334a',0,'#fff7d5',5);
  for(const p of [-1,1])for(let side of [-1,1]){
   at(-49,-10,1,PI*(p*.5+(side===1?.25:-.25)));
   rect(-3,-13,6,5,'#fff2cd',1);pop()
  }
  for(let i=0;i<7;i++)oval(-80+24*i,8+2*sin(time*4+i),19,3+3*seed(i),'#e6fffeec');
  for(let i=0;i<5;i++)oval(i*18-20,-7-i*1.2,1.7,1.7,'#ffb067');pop();
  const base=boatX-79,tipY=y-98-pull*13+sin(4*time)*4;
  c.beginPath();c.moveTo(base-8,y-38);c.quadraticCurveTo(base+49,tipY-32,boatX,tipY);
  line('#472652',6);line('#d98e43',2);
  oval(base,y-45,7,7,'#fab224',0,ink,2);
  stroke(boatX,tipY,boatX,hookY,'#263458b3',3.6);
  stroke(boatX,tipY,boatX,hookY,'#fffded',1.7);
  at(boatX,min(hookY-20,y-2));
  oval(0,0,8,11,'#ff5740',0,ink,2);rect(-7,-3,14,6,white);pop();
  if(phase!=='haul'){
   at(boatX,hookY);
   path('M0 0 V6 Q1 24 12 16 Q18 13 15 5',null,'#112956',6);
   path('M0 0 V6 Q1 24 12 16 Q18 13 15 5',null,'#ffffce',3.4);
   pop()
  }
 }


 function targetAt(t){
  const k=t.i,i=(k+api.index)%3;
  t.x=(shark?[306,562,814]:[190,480,766])[k]+(shark?32:60)*sin(time*.91+k*3.6);
  t.y=(shark?[192,331,240]:[257,351,287])[i]+13*sin(time*1.8+k*4.3);
  t.w=min(shark?223:254,max(119,54+String(api.q.options[k]).length*16));
  // Оставляем зазор между длинными ответами, даже когда рыбы сближаются.
  const mid=(shark?554:480)+(k-1)*(shark?233:276),space=(shark?225:268)-t.w;
  t.labelX=limit(t.x,mid-space*.5,mid+space*.5)
 }
 function badge(t){
  const w=t.w,x=t.labelX,y=t.y+66,hi=t.i===aim||(!shark&&Math.abs(t.x-boatX)<48),selected=phase==='haul'&&t.i===caught;
  const edge=selected?(t.i===api.q.correct?'#71ffd1':'#ff7087'):hi?'#ffe862':'#c4fcff';
  at(x,y);
  rect(-w/2,-24,w,53,'#09245755',17);
  rect(-w/2,-27,w,50,grad(-20,18,hi?'#413585':'#1d447b','#101d4b'),16,edge,hi?4:2.75);
  text(String(api.q.options[t.i]),0,-1,31,hi?'#ffec84':white,w-16);
  pop()
 }
 function burst(x,y,coin=false,n=15,color='#acffff'){
  for(let j=0;j<n;j++){
   const a=(seed(j+time*7)*.86+.07)*PI,
    v=(75+seed(50+j)*215)*(coin?1.14:1),life=.38+.37*seed(j+42);
   sparks.push({x,y,vx:cos(a)*v,vy:-sin(a)*v,life,age:0,coin:coin&&j%4===0,color,sz:2+6*seed(27+j)})
  }
 }
 function particles(){
  for(const p of sparks){
   c.save();c.globalAlpha=limit(2.5*(1-p.age/p.life));
   if(p.coin){
    at(p.x,p.y,1,0);
    c.scale(.25+.75*abs(cos(p.age*11)),1);
    oval(0,0,12,13,'#ffca25',0,'#ff9335',2);
    oval(0,0,9,10,null,0,'#fff39a',2);
    star(0,0,9,'#fff4ad');pop()
   }else if(p.color==='#acffff'){
    oval(p.x,p.y,p.sz*.7,p.sz,p.color,p.age*3);oval(p.x,p.y-2,p.sz*.4,p.sz*.4,white)
   }else star(p.x,p.y,p.sz*1.8,p.color,p.age*2);
   pop()
  }
 }
 function plaque(message,x,y,w){
  rect(x-w/2,y-22,w,44,'#162453e8',17,'#fff5a2',2);
  text(message,x,y+1,24,'#fff9c2',w-15)
 }
 function hud(){
  if(shark){
   const count=totalGrowth;
   rect(16,17,255,51,'#201946d9',18,'#abbeff',2);
   text('Рост',64,43,24,'#fff',75);
   for(let i=0;i<10;i++){
    rect(104+15*i,31,10,24,i<count?'#ffcf38':'#4b5198',5);
    if(i<count)rect(106+15*i,33,6,4,'#fffaa1',2)
   }
   if(fishHit>0)plaque('Ещё попытка! Найди верный ответ.',480,485,500);
   if(api.index===0&&phase==='play'&&hero.x<205&&hero.y>180){
    c.save();
    const y=hero.y-66+3*sin(4*time);
    c.globalAlpha=limit((205-hero.x)/44);
    rect(hero.x-31,y-16,62,31,'#11295c',13,'#73ffff',2.4);
    text('Ты',hero.x,y,21,'#b6ffff',51);
    at(hero.x,y+17);
    path('M-9 -1H9L0 8Z','#73ffff');pop();pop()
   }
  }else if(phase==='play'){
   const f=targets.find(t=>abs(t.x-boatX)<48),end=f?f.y-52:Y+238;
   c.save();c.setLineDash([6,11]);stroke(boatX,hookY+31,boatX,end,f?'#fff794':'#ffffff9c',3.5);pop();
   at(boatX,end+2+3*sin(time*6));path('M-9 -7 L0 3 L9 -7',null,f?'#fff794':'#ffffffcc',4);pop();
   if(fishHit>0)plaque('Мимо! Попробуй ещё раз',480,480,360)
  }
 }
 function victory(){
  const jump=smooth((age-.35)/1.1),swallow=smooth((age-1.04)/.52),settle=smooth((age-1.53)/.7);
  const x=mix(-270,541,jump)-50*settle,y=444-248*jump+81*settle-69*sin(PI*jump);
  const scale=mix(1.85,3.55,jump)+.65*settle;
  const angle=-.9*sin(PI*jump)*.52;
  const startX=695+54*sin(time*.38);
  const sx=mix(startX,x+scale*41,swallow),sy=mix(Y,165,smooth(age/.85))+71*swallow;
  glow(565,200,460,'#fbff7ed9');
  if(age<.35){
   const move=smooth(age/.35);
   predator(mix(hero.x,-220,move),mix(hero.y,456,move),hero.scale,.25,-1)
  }
  if(age>.34)predator(x,y,scale,angle,1,limit(sin(swallow*PI))*.6);
  if(swallow<1)ship(sx,sy,(.57+.38*smooth(age/.62))*(1-swallow),sin(age*5)*.02+.8*swallow);
  if(age>1.48)celebrate()
 }
 function celebrate(){
   for(let i=0;i<12;i++){
    const a=i*TAU/12+time*.85;
    star(466+322*cos(a),257+205*sin(a),11+5*sin(time*12+i),'#ffec8d',a)
   }
   at(480,436,smooth((age-1.48)/.36));plaque('Крейсер проглочен!',0,0,320);pop()
 }
 let scene3D;
 try{scene3D=window.RVMarine?.(api,shark)}catch(e){console.warn('Доступна версия 2D.',e)}
 function destroy(){scene3D?.destroy();scene3D=null}
 function draw(){
  c.save();c.lineCap='round';c.lineJoin='round';
  if(scene3D){
   let ok;
   try{ok=scene3D.render({time,phase,age,boatX,boatV,hookY,caught,aim,targets,hero,face,boost})}
   catch(e){console.warn('Переключаемся на 2D.',e)}
   if(ok){
    if(phase==='final'){
     if(age>1.48)celebrate()
    }else{
     for(const t of targets)if(t.alive)badge(t);
     hud()
    }
    particles();c.restore();return
   }
   destroy()
  }
  backdrop();
  if(phase==='final'){victory();particles();c.restore();return}
  if(shark)ship(695+54*sin(time*.38),Y+3*sin(time*2),.57,.02*cos(1.67*time));
  else boat();
  for(const t of targets){
   if(!t.alive)continue;
   const busy=t.i===caught&&(phase==='haul'||phase==='meal');
   const facing=cos(time*.91+t.i*3.6)<0?-1:1;
   if(busy){
    if(phase==='haul'){
     const s=limit(age/.66);
     fish(boatX+4,hookY+35,1-.2*s,t.i,1,-PI*.5+.24*sin(time*12));
    }
    continue
   }
   if(aim===t.i||(!shark&&abs(boatX-t.x)<48))glow(t.x,t.y,81,'#fffe9fa8');
   fish(t.x,t.y,shark?.9:1.11,t.i,facing,.09*sin(time*3.5+t.i));
  }
  if(shark){
   if(phase==='play'&&Math.hypot(hero.vx,hero.vy)>75){
    for(let i=0;i<9;i++){
     const h=(time*1.6+i/9)%1, r=1.5+4*(1-h);
     const x=hero.x-face*(65*hero.scale+107*h),y=hero.y-hero.vy*.15*h+sin(15*i)*14;
     oval(x,y,r,r,'#d8fffd50',0,'#adfaffcc',1.4)
    }
   }
   if(boost>0){
    for(let i=0;i<3;i++){
     const x=hero.x-face*(49*hero.scale+i*9),y=hero.y+15*(i-1);
     stroke(x,y,x-face*60,y,'#acfffdd9',4)
    }
   }
   predator(hero.x,hero.y+3*sin(time*4),hero.scale,hero.angle,face,phase==='meal'?.32*sin(PI*limit(age/.47)):0)
  }
  for(const t of targets)if(t.alive)badge(t);
  hud();particles();c.restore()
 }
 function sound(name){if(!api.demo)window.RVSfx?.event(name)}
 function transition(to){
  phase=to;age=0;
  if(to==='cast')sound('cast');
  if(to==='haul'||to==='return')sound('reel');
  if(to==='meal')sound('bite')
 }
 function finish(index){
  if(pending)return;
  pending=true;api.answer(index)
 }
 function next(){
  attempt=null;caught=-1;elapsed=0;pending=false;fishHit=0;aim=null;goal=null;boost=0;cool=0;face=1;boatV=0;
  transition('play');
  hero={x:119,y:284,scale:baseScale(),angle:0,vx:0,vy:0};
  hookY=Y+8;
  targets=[0,1,2].map(i=>({i,alive:true}));
  targets.forEach(targetAt)
 }
 function baseScale(){return .75+min(10,totalGrowth)*.133}
 function steerBoat(dt){
  const left=api.held.has('left'),right=api.held.has('right'),dir=Number(right)-Number(left);
  if(phase==='play'){
   hookY=surface(boatX)+9;
   if(api.demo&&age>.42&&aim==null)aim=api.q.correct;
   if(aim!=null){
    const dest=targets[aim];
    const targetX=limit(dest.x,149,892),dx=targetX-boatX;
    boatV=limit(dx*10,-420,420);
    if(abs(dx)<9){
     boatX=targetX;boatV=0;transition('cast');burst(boatX,Y,false,6)
    }
   }else if(goal!=null){
    boatV=limit((goal.x-boatX)*10,-420,420);
    if(abs(boatX-goal.x)<5){goal=null;boatV=0}
   }else boatV+=(dir*340-boatV)*min(1,dt*13);
   if(Math.abs(boatV)>100&&Math.floor(time*19)!==Math.floor((time-dt)*19))burst(boatX-(boatV>0?177:35),Y+14,false,2)
  }
  if(phase==='cast'){
   if(aim!=null)boatV=limit((targets[aim].x-boatX)*15,-125,125);
   else boatV=dir*100;
   hookY+=dt*329;
   const t=targets.find(t=>abs(t.x-boatX)<53&&abs(t.y-hookY-10)<33);
   if(t){
    caught=t.i;boatV=0;aim=null;hookY=t.y-35;lastMealX=hookY;
    transition('haul');
    const ok=caught===api.q.correct;
    burst(t.x,t.y,ok,14,ok?'#ffe770':'#ffafae');
    if(ok)api.coin(1)
   }else if(hookY>H-63){aim=null;transition('return');fishHit=1.3}
  }else if(phase==='return'){
   hookY-=dt*550;boatV=0;
   if(hookY<Y+9){hookY=Y+9;transition('play')}
  }else if(phase==='haul'){
   const old=hookY;hookY=mix(lastMealX,Y-71,smooth(age/.66));
   if(old>Y&&hookY<=Y){burst(boatX,Y,false,17);sound('splash')}
   if(age>.9){finish(caught);return}
  }
  boatX=limit(boatX+boatV*dt,149,892)
 }
 function munch(t){
  caught=t.i;t.alive=false;
  const ok=t.i===api.q.correct;
  if(ok){if(attempt===null)api.coin(1);totalGrowth++}
  else if(attempt===null)attempt=t.i;
  aim=null;goal=null;hero.vx=0;hero.vy=0;boost=0;
  burst(t.x,t.y,ok,19,ok?'#ffeb63':'#ff989f');
  transition('meal')
 }
 function swim(dt){
  if(phase==='final'){
   if(age>=1.43&&age-dt<1.43){
    sound('swallow');burst(674,174,true,34,'#fffa79');burst(632,179,false,32);
    burst(431,314,true,24,'#ffd650')
   }
   if(age>=2.52)finish(attempt??caught);
   return
  }
  if(phase==='meal'){
   hero.scale=mix(hero.scale,baseScale(),limit(dt*9));
   hero.angle*=.87;
   if(age<.47)return;
   if((api.index||0)>=api.total-1){
    if(caught===api.q.correct)transition('final');
    else{transition('play');fishHit=2.1;caught=-1}
   }else finish(caught);
   return
  }
  cool=max(0,cool-dt);boost=max(0,boost-dt);
  const axis=k=>api.held.has(k)?1:0;
  let dx=axis('right')-axis('left'),dy=axis('down')-axis('up');
  if(api.demo&&elapsed>.36&&aim==null)aim=api.q.correct;
  const tgt=aim==null?goal:targets[aim];
  if(tgt){
   dx=tgt.x-hero.x;dy=tgt.y-hero.y;
   if(aim==null&&Math.hypot(dx,dy)<12){dx=0;dy=0;goal=null}
   if(api.demo&&elapsed>.65&&cool===0){boost=.21;cool=2}
  }
  if(!dx&&!dy&&!tgt&&boost>0)dx=face;
  const speed=(api.demo?357:279)*(boost>0?1.91:1),length=max(1,Math.hypot(dx,dy));
  const steering=min(1,dt*14);
  hero.vx+=((dx/length)*speed-hero.vx)*steering;
  hero.vy+=((dy/length)*speed-hero.vy)*steering;
  if(abs(hero.vx)>9)face=Math.sign(hero.vx);
  hero.x=limit(hero.x+dt*hero.vx,48,918);
  hero.y=limit(hero.y+dt*hero.vy,Y+45,H-54);
  hero.angle+=(hero.vy/speed*.58*face-hero.angle)*steering;
  const snout={x:hero.x+face*hero.scale*32*cos(hero.angle),y:hero.y+face*hero.scale*32*sin(hero.angle)};
  if(dx||dy||boost>0){
   for(const t of targets){
    if(!t.alive||(aim!=null&&t.i!==aim))continue;
    if(dist(t,snout)<37+hero.scale*9||dist(t,hero)<36){munch(t);return}
   }
  }
 }
 function update(dt){
  if(pending)return;
  dt=limit(dt,0,.05);time+=dt;elapsed+=dt;age+=dt;
  fishHit=max(0,fishHit-dt);
  targets.forEach(targetAt);
  for(const p of sparks){p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=670*dt}
  sparks=sparks.filter(p=>p.age<p.life);
  if(shark)swim(dt);else steerBoat(dt)
 }
 function press(key){
  if(pending)return;
  if(shark){
   if(phase!=='play')return;
   if(key==='action'){if(cool<=0){cool=.72;boost=.21;burst(hero.x-30*face,hero.y,false,5)}}
   else if(['up','down','left','right'].includes(key)){
    aim=null;goal=null;
    if(key==='left'||key==='right'){face=key==='left'?-1:1;hero.vx=face*166}
    else hero.vy=key==='up'?-166:166
   }
  }else{
   if((key==='down'||key==='action')&&phase==='play'){
    aim=null;goal=null;transition('cast');burst(boatX,Y,false,6)
   }else if((key==='up'||key==='action')&&phase==='cast'){
    aim=null;transition('return')
   }else if(['left','right'].includes(key)&&(phase==='cast'||phase==='play')){
    aim=null;goal=null;boatV=(key==='right'?1:-1)*260
   }
  }
 }
 function tap(x,y){
  if(pending||phase!=='play')return;
  const t=targets.find(t=>t.alive&&((Math.abs(x-t.labelX)<t.w*.5+4&&abs(y-t.y-66)<35)||(abs(x-t.x)<83&&abs(y-t.y)<51)));
  if(t){aim=t.i;goal=null;return}
  aim=null;
  if(!shark&&abs(x-boatX)<48&&y>Y){press('action');return}
  goal=shark?{x:limit(x,48,918),y:limit(y,Y+45,H-54)}:{x:limit(x,149,892)}
 }
 next();
 return {draw,update,press,tap,next,destroy}
}
window.ArcGames=window.ArcGames||{};
window.ArcGames.boat=api=>ocean(api,false);
window.ArcGames.evolution=api=>ocean(api,true)
})();

