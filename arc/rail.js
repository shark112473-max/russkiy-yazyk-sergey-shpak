
(()=>{
'use strict';
const original=ArcGames.rail;
ArcGames.rail=api=>{
const {ctx:c}=api,{sin,cos,abs,min,max,PI}=Math;
const length=api.demo?5.95:9.8,speed=api.demo?24:20,goal=length*speed;
let x=0,lane=1,y=0,vy=0,t=0,ground=true,train=[],money=[],hits=0,stun=0,combo=0,ended=false,flip=0,flash=0;
const wrap=(n,range)=>(n%range+range)%range,clamp=(v,a,b)=>max(a,min(b,v)),col=i=>(i-1)*3.65;
function reset(){
 t=0;x=0;lane=1;y=vy=hits=combo=flash=flip=stun=0;ground=true;ended=false;
 train=[];money=[];
 for(let i=0;i<3;i++){
   let d=api.demo?[25,65,105][i]:[32,83,139][i];
   let k=(1+i+api.index)%3;
   train.push({k,d,sz:api.demo?19:24,collided:false});
   if(i===1)train.push({k:(k+2)%3,d:d+7,sz:16,collided:false});
   for(let j=0;j<7;j++)money.push({k,d:d-6+j*4.1,y:j===0?1.7:3.6});
   for(let j=0;j<4;j++)money.push({k:(k+1)%3,d:d+2+j*5,y:1});
 }
}
function jump(){if(ground||(!ground&&y<.5&&vy<0)){if(!api.demo)window.RVSfx?.event('jump');vy=13.2;ground=false;flip=.5}}
function press(k){if(k==='left')lane=max(0,lane-1);if(k==='right')lane=min(2,lane+1);if(k==='up'||k==='action')jump();if(k==='down')vy=-18}
function tap(u,v){const j=clamp(Math.floor(u/320),0,2);if(j===lane)jump();else lane=j}
function update(dt){
 if(ended)return;
 t+=dt;const d=t*speed;
 if(api.demo){
   const a=train[0],b=train[1],e=train.at(-1);
   lane=d<47?a.k:d<87?b.k:d<129?e.k:api.q.correct;
   if([a,b,e].some(z=>z.d-d>4.1&&z.d-d<10.2))jump()
 }
 flash=max(0,flash-dt);flip=max(0,flip-dt);stun=max(0,stun-dt);
 x+=(col(lane)-x)*(1-Math.exp(-13*dt));
 const prevY=y;vy-=23*dt;y+=vy*dt;
 let floor=0;
 for(const z of train){
  if(abs(x-col(z.k))<1.42&&d>=z.d-.35&&d<=z.d+z.sz+.3){
   if(prevY<2.29&&!z.collided){
    hits++;api.coin(-2);z.collided=true;stun=.44;y=2.5;vy=4;combo=0
   }
   floor=2.45
  }
 }
 if(y<=floor&&vy<=0){ground=true;vy=0;y=floor}else ground=false;
 for(const m of money)if(!m.got&&abs(m.d-d)<1.15&&abs(col(m.k)-x)<1.18&&abs(m.y-y-1)<1.8){
  m.got=true;combo++;flash=.23;api.coin()
 }
 api.report({progress:min(1,t/length),lane});
 if(t>=length){ended=true;api.answer(clamp(Math.round(x/3.65)+1,0,2))}
}
reset();
const engine=ArcStudio(({T,scene,renderer,camera,hemi,sun,group,mesh,ball,box,tube,ring,flare,bake,keep,fast})=>{
 camera.near=.1;camera.far=340;camera.fov=58;camera.updateProjectionMatrix();
 scene.fog=new T.FogExp2(0xffbfa8,.0136);hemi.color.set('#e0edff');hemi.groundColor.set('#d4989c');hemi.intensity=1.58;sun.position.set(-22,50,-32);sun.intensity=2.0;
 const tile=(a,b,w,h,d,l,m,col)=>box(a,b,w,h,d,l,m,col);
 const dark='#192339',metal='#7586ad',teal='#00e9ed',gold='#ffac27',cream='#ffedcf';
 const sky=keep(new T.CanvasTexture(Object.assign(document.createElement('canvas'),{width:16,height:512})));
 const sc=sky.image.getContext('2d'),gr=sc.createLinearGradient(0,0,0,512);
 [[0,'#434391'],[.25,'#b873ca'],[.35,'#ff9694'],[.48,'#ffdb8b'],[.54,'#f79180'],[1,'#56456e']].forEach(([p,k])=>gr.addColorStop(p,k));
 sc.fillStyle=gr;sc.fillRect(0,0,16,512);sky.colorSpace=T.SRGBColorSpace;scene.background=sky;
 const disc=ball(scene,26,16,-116,11,11,11,new T.MeshBasicMaterial({color:0xfff7cb,fog:false}),32);
 let seed=426;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function cyl(o,x,y,z,r,h,m,end=r,n=16){const a=tube(o,x,y,z,r,h,m,end,n);a.rotation.x=-PI/2;return a}
 function beam(o,a,b,width,mat){const from=new T.Vector3(...a),to=new T.Vector3(...b),mid=to.clone().add(from).multiplyScalar(.5);let ob=box(o,mid.x,mid.y,mid.z,width,width,from.distanceTo(to),mat);ob.lookAt(to);return ob}

  // Procedural albedo and relief textures: individual sleepers, gravel, facade and painted roof seams.
  function texture(w,h,paint,noise=12){
   const el=document.createElement('canvas');el.width=w;el.height=h;
   const a=el.getContext('2d');paint(a,w,h);
   const d=a.getImageData(0,0,w,h);for(let i=0;i<d.data.length;i+=4){let q=(rnd()+rnd()-1)*noise;for(let j=0;j<3;j++)d.data[i+j]+=q}
   a.putImageData(d,0,0);const map=keep(new T.CanvasTexture(el));map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
   return map
  }
  function felt(map,relief=.02){return keep(new T.MeshPhongMaterial({map,bumpMap:map,bumpScale:relief,shininess:8}))}
  const gravel=texture(512,1024,(a,w,h)=>{
   a.fillStyle='#473849';a.fillRect(0,0,w,h);
   for(let i=0;i<20700;i++){
    let r=rnd()*5+1,u=rnd()*w,v=rnd()*h;a.fillStyle=['#836975','#9a878c','#af9c91','#64586a','#5b515c','#756d75'][i%6];
    a.beginPath();a.moveTo(u,v);a.lineTo(u+r*1.43,v-r);a.lineTo(u+r*2,v+r*.4);a.lineTo(u+r,v+r);a.fill()
   }
   for(let i=0;i<3;i++){a.fillStyle='#251d3066';a.fillRect(i*170+15,0,135,h)}
  },24);
  const panels=texture(512,1024,(a,w,h)=>{
   const g=a.createLinearGradient(0,0,w,0);
   ['#777d94','#aeb8c8','#e5e7eb','#a3adb9','#737d9e'].forEach((c,i)=>g.addColorStop(i/4,c));a.fillStyle=g;a.fillRect(0,0,w,h);
   for(let i=0;i<4;i++){
    let y=i*256;a.fillStyle='#565370';a.fillRect(0,y,w,5);a.fillStyle='#ffffffc8';a.fillRect(0,y+5,w,3);
    for(let j=0;j<16;j++){const x=13+j*32;a.fillStyle='#434354';a.beginPath();a.arc(x,y+15,3.4,0,6.29);a.fill();a.fillStyle='#e4f3ff';a.fillRect(x-1,y+13,3,3)}
    for(let s of [50,385]){a.fillStyle='#49546a';a.fillRect(s,y+52,75,126);for(let j=0;j<13;j++){a.fillStyle='#9aaac1';a.fillRect(s,y+54+j*9,75,4)}}
    for(let j=0;j<65;j++){a.fillStyle='#725d6018';a.fillRect(rnd()*w,rnd()*h,1+rnd()*4,rnd()*70)}
   }
  },11);
  const windows=Array.from({length:5},(_,k)=>felt(texture(512,1024,(a,w,h)=>{
   const g=a.createLinearGradient(0,0,0,h);g.addColorStop(0,['#b57289','#7979a0','#ce8899','#5d6195','#85afcc'][k]);g.addColorStop(1,'#292544');a.fillStyle=g;a.fillRect(0,0,w,h);
   for(let j=0;j<10;j++)for(let i=0;i<6;i++){
    let x=i*85+6,y=j*102+9;
    a.fillStyle='#21143480';a.fillRect(x-3,y-5,76,80);
    let grad=a.createLinearGradient(x,y,x+72,y+73);
    const lit=rnd()>.78;
    grad.addColorStop(0,lit?'#fff194':'#9488b5');grad.addColorStop(.37,lit?'#ffb864':'#425480');grad.addColorStop(1,lit?'#ed8161':'#222e57');
    a.fillStyle=grad;a.fillRect(x,y,70,68);
    a.fillStyle='#d8ddf863';a.fillRect(x+35,y,3,70);a.fillRect(x,y+16,72,2);
    a.fillStyle='#dddcee86';a.fillRect(x-4,y+70,80,3);a.fillStyle='#12132b77';a.fillRect(x,y+73,76,6)
   }
  })));
  const led=texture(256,64,(a,w,h)=>{a.fillStyle='#101628';a.fillRect(0,0,w,h);a.font='bold 42px monospace';a.textAlign='center';a.fillStyle='#ffe69e';a.fillText('R-47',128,48);for(let i=0;i<w;i+=4){a.fillStyle='#18245266';a.fillRect(i,0,1,h)}});
  const curved=(parent,x,y,z,w,h,d,col,r=.12)=>{
   const geo=new T.BoxGeometry(w,h,d,6,6,6),v=geo.attributes.position,base=new T.Vector3(),tmp=new T.Vector3();
   r=min(r,w/2,h/2,d/2);
   for(let i=0;i<v.count;i++){
    tmp.fromBufferAttribute(v,i);base.set(clamp(tmp.x,r-w/2,w/2-r),clamp(tmp.y,r-h/2,h/2-r),clamp(tmp.z,r-d/2,d/2-r));
    tmp.sub(base).normalize().multiplyScalar(r).add(base);v.setXYZ(i,tmp.x,tmp.y,tmp.z)
   }
   geo.computeVertexNormals();return mesh(parent,geo,col,x,y,z)
  };
  const bed=box(scene,0,-.078,-75,11.4,.12,182,felt(gravel,.085));gravel.repeat.set(1,182/15);
  sun.intensity=2.53;
  const key=new T.DirectionalLight(0xffd579,1.8);key.position.set(26,8,-70);scene.add(key);
  const rim=new T.DirectionalLight(0xadaaff,1.1);rim.position.set(-6,4,3);scene.add(rim);


 const strip=group(scene);
 for(let i=0;i<3;i++){
  const u=col(i);box(strip,u,-.16,-70,3.72,.23,190,'#666682');
  for(let j=0;j<17;j++){
   box(strip,u,.004,-j*.9,2.6,.1,.32,'#4e3949');
   for(const k of [-1,1])box(strip,u+k*.82,.047,-j*.9,.4,.13,.29,metal)
  }
  for(const k of [-1,1]){
    box(scene,u+k*.82,.065,-70,.13,.18,180,metal);box(scene,u+k*.82,.156,-70,.14,.015,180,'#b3d0ff')
  }
 }
 strip.children.slice(0).filter(o=>o.scale.z>50).forEach(o=>scene.attach(o));bake(strip);
 const sleepers=Array.from({length:9},(_,i)=>{let a=i?strip.clone():strip;scene.add(a);return a});
 const roofs=group(scene);
 for(const sign of [-1,1]){
  const u=sign*5.9;
  box(scene,u,.2,-70,.7,1,180,dark);box(scene,u,.72,-70,.8,.06,180,cream);
  box(scene,u,1.5,-70,.13,.13,180,metal);box(scene,u,1,-70,.12,.12,180,'#fd7029');
  for(let j=0;j<8;j++)box(roofs,u,1,-j*3,.17,1.5,.17,metal);
  box(roofs,u,3.55,0,.32,7.3,.32,dark);
  box(roofs,u,5,0,.44,1.48,.52,metal);
  beam(roofs,[u,4.9,0],[u*.57,7,0],.18,metal);
  for(let j=0;j<3;j++)box(roofs,u,1.8+j*.45,.19,.36,.25,.04,'#ffffa8');
  box(scene,sign*7,-4,-74,1.5,8,190,'#3e4267');
  box(scene,sign*5,11.7,-74,.023,.023,190,dark)
 }
 box(roofs,0,7,0,12,.25,.3,metal);box(roofs,0,7.65,0,12,.14,.2,metal);
 for(let j=-6;j<6;j++)beam(roofs,[j,7,0],[j+1,7.65,0],.08,dark);
 for(let j=0;j<3;j++){
  box(roofs,col(j),6.57,0,1.2,.58,.45,dark);
  for(let k=-1;k<=1;k++)ball(roofs,col(j)+k*.32,6.54,.24,.13,.14,.08,k===1?'#00eec5':'#142534',8)
 }
 roofs.scale.y=1.72;bake(roofs);const poles=Array.from({length:7},(_,i)=>{let ob=i?roofs.clone():roofs;scene.add(ob);return ob});
 const skylines=[];
 for(let i=0;i<12;i++){
  const block=group(scene);skylines.push(block);
  for(const side of [-1,1]){
   const height=3+14*rnd(),p=side*(12+5*rnd()),m=['#425173','#8a6983','#52699a','#9894aa','#546391'][i%5];
   box(block,p,height/2-3.7,0,7,height+8,8,windows[i%5]);
   box(block,p,height+.36,0,7.2,.25,8.3,dark);
   box(block,p,height+1,0,3.7,1.6,3.4,metal);
   const far=9+rnd()*24;box(block,side*25,far/2-2,0,10,far+6,11,'#836289');
   for(let j=0;j<height/2;j+=4){
    const y=height-1.1-j*2,col=rnd()>.5?'#f2bb82':'#364169';
    box(block,p,y,4.01,7,.23,.29,m);
    box(block,p-side*3.51,y,0,.26,.27,8,m);
    for(let l=-2;l<=2;l++)box(block,p-side*3.55,y,l*1.2,.08,1.03,.11,m)
   }
   if(i%2===0){
    const tree=group(block,side*8.35,-3,-2),h=7+3*rnd();
    tree.scale.set(.73,1,.73);cyl(tree,0,h*.45,0,.31,h,'#733b25',.21,11);
    for(let l=0;l<11;l++){
     let frond=group(tree,0,h*.93,0);frond.rotation.y=l*2.4;
     ball(frond,1,0,0,1.5,.2,.52,l%2?'#109488':'#0e696a',8).rotation.z=sin(l)*.38;
     ball(frond,2.5,-.34+sin(l)*.55,0,1,.12,.35,'#176d6b',8).rotation.z=-.65
    }
   }
   if(i%3===0){box(block,p-side*3.81,5,4,.64,6,1.1,dark);for(let j=0;j<4;j++)box(block,p-side*3.81,3.1+j*1.3,4.58,.44,.88,.05,j%2?gold:teal)}
  }bake(block)
 }
 function express(i){
  const m=['#de2145','#11aecc','#f29b11','#604ddd'][i],o=group(scene);
  curved(o,0,1.26,-12,2.94,2.39,24,'#d5ddea',.34);curved(o,0,1.21,-11.99,2.98,1.83,24,m,.3);
  box(o,0,.42,-12,2.72,.63,24,dark);curved(o,0,2.25,-12,2.91,.37,23.63,metal,.17);
  const steel=felt(panels);
  for(let j=0;j<3;j++)box(o,0,2.466,-4.12-7.89*j,2.55,.022,7.84,steel);
  curved(o,0,1.56,.028,2.53,.93,.2,'#131d42',.1);box(o,0,1.58,.13,.07,1,.1,m);
  box(o,0,2.17,.02,1.26,.23,.1,dark);
  box(o,0,2.17,.08,1.13,.22,.045,new T.MeshBasicMaterial({map:led}));
  for(let j=0;j<7;j++)box(o,0,.27+j*.063,.049,1.06,.024,.14,metal);
  for(let s of [-1,1]){
   for(let k=0;k<5;k++){box(o,s*1.497,1.12,-2.5-k*4.67,.024,1.79,1.1,'#c7cfe4');box(o,s*1.52,1.54,-2.5-k*4.67,.034,.76,.82,'#383d6b');box(o,s*1.55,1.12,-2.5-k*4.67,.02,1.7,.04,dark)}
   beam(o,[s*.19,1.25,.18],[s*.76,1.61,.18],.027,'#050715');beam(o,[s*.44,1.27,.18],[s*.96,1.89,.18],.047,dark);
   box(o,s*.69,1.93,.134,1.01,.04,.015,metal);box(o,0,.965,.095,2.48,.051,.054,cream)
   for(let j=0;j<3;j++){ball(o,s*(.77+j*.18),.73,.195,.076,.09,.05,'!#fff1a8',10)}
   flare(o,s*.95,.73,.23,1.9,1.64,0xffb647);
  }
  
  for(let j of [-1,1]){
   box(o,j*1,.74,.04,.54,.23,.14,'#fff1ad');
   box(o,j*1.35,2.42,-12,.09,.08,23,'#fff1ad');
   for(let k=0;k<12;k++)box(o,j*1.5,1.52,-1.1-k*1.95,.06,.82,1.55,k%3?'#182649':'#2d4166')
  }
  for(let j=0;j<6;j++)box(o,0,2.495,-2-j*4,1.15,.03,1.04,'#a3aec4');
  bake(o);return o
 }
 const cars=[0,1,2,3].map(express);
 const runner=group(scene),body=group(runner,0,.83,0),fur='#ff7826',navy='#19204f',red='#ed2246';
 ball(body,0,.36,0,.38,.5,.28,teal,18);ball(body,0,.7,0,.44,.21,.3,navy,18);
 curved(body,0,.33,.29,.57,.63,.24,navy,.1);curved(body,0,.29,.41,.45,.33,.085,red,.04);
 const coinMark=ring(body,0,.24,.456,.067,.012,cream);coinMark.scale.setScalar(.9);box(body,0,.36,.445,.34,.046,.02,cream);
 const head=group(body,0,1.08,-.07);ball(head,0,0,0,.58,.54,.52,fur,36);
 for(let j=0;j<3;j++)ball(head,-.14+j*.14,.22,.452,.04,.108,.023,'#c04f24',16).rotation.x=-.39;
 for(let j of [-1,1]){ball(head,j*.36,-.255,.205,.18,.152,.245,cream);const cheek=ball(head,j*.42,-.12,.27,.172,.055,.16,fur);cheek.rotation.z=j*.37;
 ball(body,j*.18,.4,.293,.039,.24,.068,gold,12);
 for(let k=0;k<3;k++)ball(head,j*.48,.035+k*.06,.31,.037,.03,.071,cream,10)}
 
 ball(head,0,-.18,-.35,.42,.26,.33,cream,16);ball(head,0,-.12,-.65,.12,.1,.08,dark);
 const parts=[];
 for(let side of [-1,1]){
  const ear=cyl(head,side*.36,.39,0,.24,.64,fur,.012,6);ear.rotation.z=-side*.31;
  cyl(head,side*.44,.65,0,.085,.19,dark,.01,6).rotation.z=-side*.31;
  ball(head,side*.21,.05,-.5,.06,.11,.04,dark);
  ball(head,side*.56,0,0,.115,.275,.26,navy,16);ball(head,side*.645,0,0,.065,.2,.2,'#ffbe1b',16);
  const arm=group(body,side*.4,.55,0);ball(arm,0,-.2,0,.14,.31,.15,teal);ball(arm,0,-.48,-.07,.145,.17,.17,cream);
  const leg=group(runner,side*.19,.88,0);ball(leg,0,-.32,0,.16,.41,.17,navy);
  ball(leg,0,-.65,-.04,.17,.22,.27,red);ball(leg,0,-.76,-.04,.185,.1,.29,cream);
  parts.push({arm,leg,side})
 }
 ring(head,0,0,0,.54,.067,navy,30);
 const tail=group(body,0,.08,.16);ball(tail,0,0,.49,.22,.22,.54,fur,14);ball(tail,0,.05,.91,.174,.17,.27,cream,14);
 const scarf=group(body,-.19,.67,.24);ball(scarf,0,.01,.46,.12,.036,.58,red);
 const shadow=flare(scene,0,.17,0,1.93,1.72,0x170d35,true);shadow.rotation.x=-PI/2;
 let sparkle=group(scene);for(let i=0;i<18;i++)ball(sparkle,sin(i*5)*.68,rnd()*1.2,cos(i*5)*.7,.036,.1,.036,'!#fff486',6);
 const tokens=Array.from({length:money.length},()=>{
  const o=group(scene);tube(o,0,0,0,.285,.096,'#ffae00',.285,16);ring(o,0,0,.052,.24,.04,'!#ffed6a',18);box(o,0,0,.07,.09,.32,.033,'!#fff4b3');return o
 });
 const gates=group(scene);
 for(let i=0;i<3;i++){
  const gx=col(i),co=['#47ecff','#ff58b1','#ffbd14'][i];
  for(let sign of [-1,1])box(gates,gx+1.68*sign,2.1,0,.16,4.4,.36,'!'+co);
  box(gates,gx,4.15,0,3.5,.94,.28,dark);
  box(gates,gx,4.63,0,3.5,.12,.36,'!'+co);
  for(let k=0;k<=i;k++)ball(gates,gx+(k-i*.5)*.54,4.15,.21,.2,.2,.07,'!'+co)
 }
 return ()=>{
  gravel.offset.y=t*speed/15;const d=t*speed,bob=ground?sin(t*22)*.055:0;
  shadow.position.set(x,y>=2.4&&train.some(a=>abs(col(a.k)-x)<1.4&&d>=a.d&&d<a.d+a.sz)?2.52:.18,0);
  runner.position.set(x,y+.16+bob,0);runner.rotation.y=(x-col(lane))*.18;runner.rotation.z=stun*sin(t*48)*.52+(x-col(lane))*.065;body.rotation.x=-.18;
  for(const {arm,leg,side}of parts){arm.rotation.x=side*(ground?sin(t*14)*.98:1.2);leg.rotation.x=-side*(ground?sin(t*14)*.89:.65);arm.rotation.z=side*(ground?.16:.79)}
  tail.rotation.y=sin(t*8)*.65+.5;tail.rotation.x=-.36;scarf.rotation.x=-.3+sin(t*18)*.22;scarf.rotation.y=-.48;
  sparkle.position.copy(runner.position);sparkle.rotation.y=t*15;sparkle.visible=flash>0;sparkle.scale.setScalar(1.4-flash*2);
  sleepers.forEach((o,i)=>o.position.z=14+wrap(d,15.3)-15.3*i);
  poles.forEach((o,i)=>o.position.z=14-wrap(14+i*24-d,168));
  skylines.forEach((o,i)=>o.position.z=22-wrap(i*11-d,132));
  cars.forEach((o,i)=>{const a=train[i];o.position.set(col(a.k),.05,d-a.d);o.scale.z=a.sz/24;o.visible=o.position.z<37});
  tokens.forEach((o,i)=>{const a=money[i];o.position.set(col(a.k),a.y+.16*sin(t*5+i),d-a.d);o.rotation.y=sin(t*5+i*.5)*1.28;o.visible=!a.got&&o.position.z<5});
  gates.position.z=d-goal;
  camera.position.set(x*.57+.1*sin(t*3),4.26+y*.71+bob*.5,6.03+stun*.85);
  camera.lookAt(x*.51,1.71+y*.73,-5.42);camera.rotateZ((x-col(lane))*.014);
 }
},'space',api.ctx);
if(!engine)return original(api);
function draw(){
 engine.draw(c);c.save();
 let light=c.createRadialGradient(549,122,10,549,122,420);light.addColorStop(0,'#ffd37a42');light.addColorStop(.65,'#f2aaff07');light.addColorStop(1,'#35157a29');c.fillStyle=light;c.fillRect(0,0,960,540);
 for(let i=0;i<32;i++){let q=(i*.413+t*.58)%1,ang=i*19.32;c.fillStyle=i%3?'#fff2ae9b':'#ffb9edcc';c.beginPath();c.ellipse(480+cos(ang)*q*640,149+q*(sin(ang)+.2)*440,q*3.7,q*1.42,i+t*4,0,PI*2);c.fill()}
 c.textAlign='center';c.textBaseline='middle';c.lineWidth=3;
 for(let i=0;i<3;i++){
  const m=['#47ecff','#ff74cb','#ffcc36'][i],u=10+i*317;
  c.fillStyle=lane===i?m:'#131337ed';c.strokeStyle=m;c.beginPath();c.roundRect(u,10,305,56,17);c.fill();c.stroke();
  c.fillStyle=i===lane?'#171430':'#fff';c.font='bold 28px Rubik,sans-serif';c.fillText(api.q.options[i],u+167,38,250);
  c.fillStyle=i===lane?'#171430':m;for(let k=0;k<=i;k++){c.beginPath();c.arc(u+27,38+(k-i*.5)*13,5,0,2*PI);c.fill()}
 }
 c.fillStyle='#121132cf';c.beginPath();c.roundRect(16,481,178,45,15);c.fill();c.font='bold 23px Rubik,sans-serif';c.fillStyle='#ffdb60';c.fillText(stun>0?'−2 монеты':Math.ceil(max(0,goal-t*speed))+' м',105,504,160);
 if(flash>0||stun>0){c.lineWidth=14;c.strokeStyle=stun>0?'#ff4560a6':'#ffdf5270';c.strokeRect(0,0,960,540)}
 c.restore()
}
return{update,draw,tap,press,next:reset,destroy:()=>engine.destroy()}
}
})();

