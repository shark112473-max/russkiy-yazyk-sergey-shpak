(() => {
'use strict';
function makeRoadGame(api,rail){

 const W=960,H=540,Y=rail?142:170,BASE=rail?449:461,L=rail?224:248;
 let c=api.ctx;
 const {PI,sin,cos,abs,min,max,floor,round}=Math;
 const tau=PI*2, clamp=(x,l,h)=>max(l,min(x,h)), unit=x=>clamp(x,0,1);
 const rand=i=>{const f=sin(i*63.711+17.21)*9876.11;return f-floor(f)};
 function grad(y,h,...stops){
  const g=c.createLinearGradient(0,y,0,h);
  stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g
 }
 function box(x,y,w,h,color,r=0){
  c.fillStyle=color;
  if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
  else c.fillRect(x,y,w,h)
 }
 function oval(x,y,w,h,col){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()
 }
 function poly(col,...pts){
  c.fillStyle=col;c.beginPath();c.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
  c.closePath();c.fill()
 }
 function line(col,w,...pts){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.stroke()
 }
 function glow(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  box(x-r,y-r,r*2,r*2,g)
 }
 function type(s,x,y,size,color='#fff',w=680){
  c.fillStyle=color;c.font=`bold ${size}px Rubik, Arial, sans-serif`;c.textAlign='center';c.textBaseline='middle';
  c.fillText(String(s),x,y,w)
 }
 function save(x,y,sx=1,sy=sx){c.save();c.translate(x,y);c.scale(sx,sy)}
 function sky(phase){
  const dc=document.createElement('canvas');dc.width=1260;dc.height=540;
  const old=c;c=dc.getContext('2d');
  if(!rail){
   box(0,0,1260,178,phase===0?grad(0,176,'#331080','#9d32eb','#ff51af','#ff8b6e','#ffde85'):phase===1?grad(0,176,'#155ed6','#52e5ff','#ffedc9'):grad(0,176,'#1f114b','#431b9f','#b754ec'));
   for(let i=0;i<100;i++)oval(rand(i)*1260,rand(i+128)*104,1,.9,'#fffb');
   glow(707,123,165,'#ff905bba');
   oval(707,129,74,74,phase===0?grad(55,197,'#ffffd8','#ffeb62','#ff9b41'):phase===1?'#fffbd7':'#ffc8ff');
   if(!phase)for(let i=0;i<8;i++){let y=103+i*10;const r=Math.sqrt(74*74-(y-129)**2);box(707-r,y,2*r,1+i*.55,'#ff6693')}
   for(let i=0;i<26;i++){
    let x=rand(2*i+456)*1260,y=85+rand(i+314)*60;
    poly('#ffc8cd80',x,y,x+45,y-2,x+94,y,x+45,y+1)
   }
   for(let i=0;i<2;i++)for(let j=0;j<40;j++){
    let x=j*34-32,y=126+rand(j+i*345)*53+i*22;
    poly(i?'#b64b9e':'#dc6eaa',x-50,189,x,y,x+75,189)
   }
   for(let z=0;z<2;z++)for(let j=0;j<74;j++){
    let x=j*18+rand(99+j)*10;
    if(x>566&&x<784)continue;
    let width=12+rand(j*23)*25,height=(43+rand(j+z*615)*143)*(1-Math.exp(-abs(x-662)/263));
    let top=181-height;
    box(x,top,width,height,z?(phase===1?'#3576ad':'#432777'):'#853c9e');
    if(j%3===1){box(x+width*.35,top-9,width*.48,10,'#572885');box(x+width*.5,top-30,2,26,'#572885');oval(x+width*.5,top-30,1.8,1.9,'#ffbeb8')}
    box(x+width-3,top,3,height,'#ff639a');
    for(let y=top+4;y<176;y+=6)for(let u=x+2;u<x+width-5;u+=5){
     if(rand(y+u*6)<.53)box(u,y,3,2,j%3?'#f9a1db':'#52e7ff')
    }
   }
   box(0,172,1260,370,phase===1?grad(172,430,'#9aebf6','#3279bc'):grad(172,350,'#ffb7ba','#d978dc','#7444bd','#362680'));
  }else{
   box(0,0,1260,189,grad(0,184,'#2084d5','#62dbff','#d8faff'));
   for(let i=0;i<20;i++){
    let x=rand(i*4)*1260,y=42+rand(i)*96;
    oval(x,y,74,13,'#f5feff');oval(x-24,y-6,26,20,'#f5feff');oval(x+14,y-11,28,26,'#f5feff')
   }
   for(let k=0;k<2;k++)for(let i=0;i<14;i++){
    let x=i*103-18;const y=51+rand(i+9*k)*45+44*k;
    poly(k?'#489fba':'#6eb8dd',x-152,168,x,y,x+155,168);
    poly(k?'#6ec7bd':'#9ed6eb',x-100,168,x,y,x-25,136,x+3,168);
    if(!k)poly('#f2fdff',x-37,y+(168-y)*.24,x,y,x+45,y+(168-y)*.29,x+3,y+12,x-12,y+21)
   }
   for(let i=0;i<92;i++){
    let x=i*14,top=121+rand(i)*23,h=158-top;
    box(x,top,14,h,i%2?'#fde1b9':'#fff6dc');poly('#fa7949',x-1,top,x+7,top-5,x+15,top)
   }
   box(0,146,1260,398,grad(146,400,'#37bbe7','#0ec7c9','#137dbf'));
   for(let x of [332,855]){poly('#fff5d8',x,157,x+9,86,x+26,86,x+38,157);box(x+6,107,23,14,'#fa5b49');box(x+7,72,21,16,'#f0523b');box(x+11,75,13,9,'#153d59');poly('#f0523b',x+2,73,x+17,59,x+32,73)}
  }
  for(let i=0;i<360;i++)box(rand(i)*1260,Y+5+rand(i+73)*213,4+rand(i*3)*73,1+rand(i/4)*2,'#fff5');
  c=old;return dc
 }
 const skies=rail?[sky(0)]:[sky(0),sky(1),sky(2)];
 let t=0,travel=0,dist=0,velocity=0,target=1,x=1,lastX=1,lean=0,height=0,vy=0,
     floorH=0,turbo=0,cool=0,stun=0,lift=0,reported=0,done=false,earned=0,events=[],fx=[],turn=0;
 let goal=0,sequence=[],banner=null,bonnet=false;
 const laneColors=['#29edff','#ff92f4','#ffe155'];
 function project(z,offset=0){
   const a=11/(11+z),b=1-a;
   // Keep the car near the centre while the road bends out past the skyline.
   const sway=rail?turn*b*b:turn*b*b*(1.55+.73*b);
   const mid=480-(x-1)*L*((bonnet?.91:.3)*a+.09)+sway;
   return {x:mid+offset*L*a,y:Y+(BASE+lift-Y)*a,s:a}
 }
 function strip(p,q,a,b,col){
  poly(col,p.x+p.s*L*a,p.y,p.x+p.s*L*b,p.y,q.x+q.s*L*b,q.y,q.x+q.s*L*a,q.y)
 }
 function course(){
  const step=rail?1.32:2.4,d=travel%step;
  let q=project(2*step+160);
  const edge=rail?1.82:1.8;
  for(let i=Math.ceil(160/step);i>=-3;i--){
   const z=i*step-d,p=project(z),k=floor(travel/step)+i;
   strip(p,q,-edge,edge,rail?(k%2?'#896765':'#785960'):(k%2?'#392359':'#3c245f'));
   if(rail){
    if(z<73){
     const h=project(z+step*.38);
     strip(p,h,-1.52,1.52,'#bf8b69');
     strip(p,project(z+step*.11),-1.52,1.52,'#825259')
    }
    for(const lane of [-1,0,1])for(const v of [-.29,.29]){
     let u=lane+v;
     strip(p,q,u-.043,u+.043,'#42375c');strip(p,q,u-.024,u+.024,'#d4e7f6');strip(p,q,u-.008,u+.009,'#fff')
    }
   }else{
    for(const u of [-1.49,-.5,.5,1.49]){
     if(abs(u)>1||k%3===0)strip(p,q,u-.014,u+.014,abs(u)>1?'#f859bc':'#d6b7ff');
    }
    for(const side of [-1,1]){
     strip(p,q,side*1.52,side*1.69,k%2?'#f34b99':'#fdbccc');
     strip(p,q,side*1.43,side*1.47,'#ff4da544')
    }
    if(z<55&&k%4===0)strip(p,project(z+.035),-1.47,1.47,'#170d4f84')
   }
   for(let side of [-1,1]){
    let px=p.x+p.s*L*edge*side,qx=q.x+q.s*L*edge*side;
    poly(rail?'#c3ceca':'#292054',px,p.y,px,p.y-42*p.s,qx,q.y-42*q.s,qx,q.y);
    poly(rail?'#fffbdd':(k%2?'#65faff':'#fd59e7'),px,p.y-45*p.s,px,p.y-38*p.s,qx,q.y-38*q.s,qx,q.y-45*q.s)
   }
   q=p
  }
  if(!rail){
   const p=project(0);
   poly(grad(Y,495,'#ff81b582','#dc4e9700'),480+turn*2,Y,p.x+145,540,p.x-147,540)
  }
 }
 function palm(i){
  const pink=i%3===0;
  line('#331159',14,0,0,13,-92,11,-145,0,-199);
  line('#bb449e',4,5,0,19,-92,16,-145,4,-199);
  save(0,-198);
  for(let j=0;j<9;j++){
   c.save();c.rotate(tau*j/9+.07*sin(i+j+t));c.scale(.8+rand(j+i)*.35,1);
   const leaf=pink?'#882983':'#341355';
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(34,-54,103,-8);
   for(let k=6;k>0;k--){let x=k*14,y=-sin(x/100*PI)*8;c.lineTo(x,y);c.lineTo(x-8,y-8);c.lineTo(x-7,y)}
   c.closePath();c.fillStyle=leaf;c.fill();c.restore()
  }
  c.restore()
 }
 function post(i,side){
  if(!rail){
   if(i%2){palm(i);return}
   box(-5,-216,10,216,'#221244');box(-7,-216,4,216,'#ca5acb');
   poly('#392165',-6,-216,76,-246,95,-232,-4,-204);line('#94ffff',5,5,-211,80,-236);
   glow(68,-231,44,'#55e9ff99');
   box(-29,-124,60,80,'#412271',7);line('#ffb8fe',6,-16,-109,16,-84,-16,-59);
   line('#f430df',3,-23,-109,9,-84,-23,-59)
  }else{
   const tall=i%3===0;
   const poleH=tall?446:149;
   box(-5,-poleH,12,poleH,'#294567');box(-6,-poleH,4,poleH,'#9ab8bc');
   if(tall&&side<0){
    save(0,-193);
    box(-10,-262,2*L*1.82+26,15,'#415169');box(-11,-262,2*L*1.82+28,4,'#fff5da');
    for(let j=0;j<3;j++){let start=L*(.82+j);box(start-31,-248,62,16,'#302e53',5);box(start-20,-243,40,6,'#fffcca',4)}
    c.restore()
   }
   box(-18,-130,39,72,'#253357',9);oval(1,-111,11,11,'#723a58');oval(1,-78,11,11,'#74ffa6');
   line('#ffdc62',6,-4,-26,6,-39);line('#ffdc62',6,-4,-49,6,-62)
  }
 }
 function house(i){
   let high=100+rand(i+90)*192;
   box(-80,-high,162,high,['#ffb456','#ffddb4','#f67463','#77dfd2'][abs(i)%4]);
   box(-80,-high,52,high,'#613a613b');box(-87,-high-11,177,17,'#fffcdd');
   for(let j=0;j<3;j++)for(let y=-high+22;y<-21;y+=54){
    let x=-65+j*50;box(x,y,27,33,'#476181');box(x+2,y+2,23,9,'#86cded');box(x-5,y+30,37,5,'#f8f3da')
   }
   box(0,-84,14,85,'#9e6251');oval(7,-97,39,71,'#198964');oval(19,-108,24,56,'#65c64a')
 }
 function scenery(z,i){
  for(let side of [-1,1]){
   if(rail&&(side<0||i%3===0)){
    const p=project(z,2.35*side);
    save(p.x,p.y,p.s);house(i+side);c.restore()
   }
   const p=project(z,1.82*side);save(p.x,p.y,-side*p.s,p.s);post(i,side);c.restore()
  }
 }


 const rooftop=115;
 function train(z,e){
  const off=e.lane-1,near=max(-6.9,z),far=z+e.length,a=project(near,off),b=project(far,off);
  if(far<=near)return;
  const col=e.color,light='#faffff';
  function side(Z,H,B,color,qx=near,qy=far){
   let p=project(qx,off+Z),q=project(qy,off+Z);
   poly(color,p.x,p.y-p.s*H,p.x,p.y-p.s*B,q.x,q.y-q.s*B,q.x,q.y-q.s*H)
  }
  function roof(k,h,z1,z2,color){
   let l=project(z1,off+k),r=project(z1,off+h),m=project(z2,off+k),n=project(z2,off+h);
   poly(color,l.x,l.y-rooftop*l.s,r.x,r.y-rooftop*r.s,n.x,n.y-rooftop*n.s,m.x,m.y-rooftop*m.s)
  }
  for(const d of [-.415,.415]){
   side(d,0,114,'#2e3c60');
   side(d,13,106,col);
   side(d,58,99,'#21415e');
   side(d,26,39,light);
   for(let zz=z+.6;zz+2<far;zz+=2.6){
    if(zz<near)continue;
    side(d,62,96,'#36779e',zz,zz+2.1);
    side(d,92,96,'#b9f7fc',zz,zz+2.1);
    side(d,63,95,'#5cacc7',zz,zz+.75)
   }
  }
  roof(-.415,.415,near,far,'#f4fafa');
  roof(-.39,.39,near,far,'#b4dbe5');
  roof(-.34,.34,near,far,'#e4f2f5');
  for(let zz=z+.9;zz<far-.2;zz+=2){
   if(zz<near)continue;
   roof(-.34,.34,zz,zz+.13,'#79a8c3');
   roof(-.315,-.27,zz,zz+.84,'#ffb84c');
   roof(.27,.315,zz,zz+.84,'#ffb84c')
  }
  if(z<near)return;
  save(a.x,a.y,a.s);
  box(-82,-23,164,24,'#292141',7);box(-93,-115,186,106,'#092945',18);
  box(-91,-114,182,101,grad(-111,-13,'#fff',col,col),15);
  box(-83,-103,166,65,'#17254a',13);
  box(-78,-98,156,53,grad(-99,-45,'#3382b0','#88e1ed','#134a70'),10);
  poly('#ddffff4a',-75,-95,-40,-95,-14,-46,-50,-46);
  line('#17254a',6,0,-99,0,-45);
  box(-33,-104,66,18,'#17254a',5);
  for(let j=-4;j<5;j++)box(j*6,-98,3,6,'#ffe97b',1);
  box(-69,-32,138,9,'#0f3463',4);
  for(let d of [-63,63]){
   box(d-17,-35,34,14,'#fd5458',6);
   box(d-14,-34,28,7,'#fff8cc',4);
   glow(d,-29,26,'#ffb23bd9')
  }
  box(-17,-16,34,6,'#151d36',4);
  line('#fff',4,-35,-62,0,-79,35,-62);
  line('#fff',4,-35,-51,0,-68,35,-51);c.restore()
 }
 function railBarrier(){
  for(let k of [-1,1]){box(k*57-7,-62,14,62,'#263554');box(k*57-9,-72,18,21,'#ff8020',6);glow(k*57,-62,23,'#fff16ab9')}
  box(-83,-58,166,45,'#271744',5);box(-81,-56,162,39,'#ff4f40',4);
  for(let j=-3;j<=2;j++)poly('#fff2ce',j*25-3,-17,j*25+8,-17,j*25+25,-56,j*25+14,-56)
 }
 function medal(x,y,s,j){
  save(x,y,s);
  const pulse=.28+.72*abs(cos(t*4-j*.13));
  glow(0,0,49,'#ffff3c72');
  oval(0,0,25*pulse+2,26,'#ab4908');oval(-1,-2,24*pulse,25,'#ffb310');
  oval(-1,-3,23*pulse,23,grad(-25,20,'#fffbd0','#ffe153','#ffb513'));
  oval(0,-2,18*pulse,19,'#ef8d02');oval(.5,-1,16*pulse,17,'#ffd332');
  save(0,-2,pulse,1);
  poly('#ff9c00',0,-14,5,-4,14,-3,7,4,9,13,0,9,-9,13,-7,4,-14,-3,-5,-4);
  poly('#fff7a2',0,-15,5,-5,14,-4,7,1,0,-2,-9,11,-7,2,-14,-4,-5,-5);
  c.restore();c.restore()
 }
 function gateSign(z){
  const p=project(z),s=p.s;
  save(p.x,p.y,s);
  for(let i=-1;i<=1;i++){
   let x=L*i,color=laneColors[i+1];
   for(let j of [-1,1]){
    let u=x+j*(L*.5-5);box(u-6,-260,12,260,'#1b1649');box(u-3,-260,6,260,color)
   }
   let chosen=target===i+1;
   box(x-L*.5,-260,L,82,'#171538',7);box(x-L*.5+4,-256,L-8,74,color,5);box(x-L*.5+9,-251,L-18,64,chosen?'#302373':'#171538',5);
   const label=api.q.options[i+1];
   type(label.length>14?String(i+2):label,x,-218,34,'#fff',L-30);
   if(chosen){poly(color,x-21,-172,x+21,-172,x,-151);box(x-L*.48,-144,L*.96,144,color+'21')}
  }
  c.restore();
  const a=project(z-1.8),b=project(z);
  for(let j=0;j<18;j++){
    const k=project(z-.9);let x=(j-9)/6;
    strip(a,k,x,x+1/6,j%2?'#151633':'white');strip(k,b,x,x+1/6,j%2?'white':'#151633')
  }
 }
 function GT3(tilt){
  // Local coordinates: +z along the bonnet, +y up. Rotate around the
  // rear axle, then project every vertex through the chase camera.
  const yaw=tilt*.33,roll=-tilt*.048,cs=cos(yaw),sn=sin(yaw),F=689,A=75;
  function proj(x,y,z){
   const Z=A+(z-A)*cs-x*sn,s=F/(F+Z),h=y+x*roll;
   return [(x*cs+(z-A)*sn)*s,(295-h)*s-295]
  }
  function vertices(coords,s){
    let out=[];
    for(let j=0;j<coords.length;j+=3)out.push(...proj(s*coords[j],coords[j+1],coords[j+2]));
    return out
  }
  const faces=(col,...coords)=>poly(col,...vertices(coords,1));
  const edge=(col,w,...coords)=>line(col,w,...vertices(coords,1));
  const sideOrder=tilt>=0?[1,-1]:[-1,1];
  const phase=floor(api.index/2)%3;
  const bright=phase===1?'#e2fcff':'#ffca8d',gleam=phase===2?'#88caff':'#ffe5d6';
  const smoke=grad(-130,0,'#100c31b5','#1b1037e9');
  faces(smoke,-117,0,-10,117,0,-10,132,0,318,-119,0,318);
  glow(0,-32,147,'#ff26243d');
  if(abs(tilt)>.34||turbo>0){
   for(let d of [-1,1])for(let j=0;j<11;j++){
    const life=(t*2.11+j*.113)%1,q=proj(d*93-tilt*life*98,0,25-life*126);
    c.save();c.globalAlpha*=.34*(1-life);
    const D=rand(61*j)*19;
    oval(q[0]+D*d,q[1]-D*life,7+life*24,5+life*22,'#d2e5ff');
    c.restore()
   }
  }
  for(const d of sideOrder){
   const face=(col,...coords)=>poly(col,...vertices(coords,d));
   const stroke=(col,w,...coords)=>line(col,w,...vertices(coords,d));
   face('#15112f',55,7,0,110,7,17,108,7,329,62,7,353);
   face('#30102d',109,9,31,106,42,23,108,68,64,100,60,304,94,24,345,106,10,304);
   face('#ca0933',110,25,42,109,64,34,103,76,117,99,70,295,105,34,290);
   face('#ff253c',109,64,34,103,76,117,99,70,295,107,66,250,111,64,144);
   face('#650d30',109,22,77,110,56,122,104,44,262,106,20,251);
   face('#150e2c',109,25,99,110,51,137,104,42,237,109,34,151);
   stroke('#ff804b',3,110,17,61,109,16,260,106,14,295);
   for(let z of [279,68]){
    const ring=(r,X,a)=>[X,34+r*cos(a),z+r*sin(a)];
    for(let j=0;j<16;j++){
      let a=j*tau/16,b=a+tau/16;
      face(j<7?'#191529':'#090819',...ring(34,75,a),...ring(34,110,a),...ring(34,110,b),...ring(34,75,b))
    }
    for(let [r,col] of [[34,'#100d21'],[26,'#788998'],[23,'#251d3d'],[13,'#a71639']]){
      const vertices=[];
      for(let j=0;j<17;j++)vertices.push(...ring(r,110,j*tau/16));
      face(col,...vertices)
    }
    for(let j=0;j<6;j++){
      let a=j*tau/6+t*15;
      stroke('#96b8d9',2,...ring(2,111,a),...ring(23,111,a+.23))
    }
   }
   face('#cf1030',105,74,47,110,50,104,102,65,203,100,64,291,81,90,250,81,96,137);
   face('#211533',104,78,104,63,116,166,63,111,236,94,76,262);
   face('#534480',100,79,113,64,112,168,65,110,214,76,94,196);
   stroke('#e885a7',2,104,78,104,63,116,166,63,111,236,94,76,262);
   face('#110f24',91,72,202,110,89,205,135,88,206,124,78,204);
   face('#fa1936',103,86,205,115,94,200,135,92,201,136,84,203,123,81,205);
   stroke(bright,2,114,92,199,133,92,199)
  }
  // Glass canopy and the moving reflection of the sky.
  faces(grad(-157,-115,'#ffb06b','#ff3538','#d50c32'),-88,74,280,88,74,280,63,114,237,-63,114,237);
  faces('#120e25',-64,113,236,64,113,236,80,74,263,-80,74,263);
  faces(grad(-157,-106,bright,'#ff403a','#b70b2e'),-65,115,241,65,115,241,68,116,155,-68,116,155);
  edge(gleam,2,-61,116,237,61,116,237);
  faces('#ee0c30',-69,116,157,69,116,157,105,72,56,-105,72,56);
  faces(grad(-154,-67,phase===1?'#b4f5ff':'#ffbfc8','#404887','#151128','#0c0d23'),-59,116,158,59,116,158,74,76,68,-74,76,68);
  const sun=clamp(-19+turn*.165+tilt*18,-42,30);
  faces('#adcaee50',sun-10,116,157,sun+9,116,157,sun-6,76,68,sun-33,76,68);
  edge(gleam,1.7,-60,116,158,60,116,158);
  for(let j=0;j<4;j++){
   let u=12*j;edge('#1c1932',4,-72+2*j,77+.44*u,69+u,72-2*j,77+.44*u,69+u);
   edge('#807caf',1,-72+2*j,79+.44*u,69+u,72-2*j,79+.44*u,69+u)
  }
  for(let d of sideOrder){
   const face=(col,...coords)=>poly(col,...vertices(coords,d));
   const stroke=(col,w,...coords)=>line(col,w,...vertices(coords,d));
   const sunlit=turn*d<0;
   face(grad(-136,-55,sunlit?bright:'#ff6555','#f52f29','#aa0529'),60,116,159,68,116,160,97,87,106,111,79,67,115,64,15,81,69,10,74,76,67);
   face(sunlit?'#ff9664':'#ff5440',94,87,111,111,79,67,114,66,26,99,80,54);
   stroke(sunlit?gleam:'#ff9971',2,66,116,158,89,89,110,102,77,49);
   stroke('#fff0ba',1,74,76,68,60,116,158)
  }
  // Rear apron, air extractors, lamps, spoiler and diffuser.
  faces(grad(-102,-51,'#ff8452','#ff302c','#ce052d'),-99,79,67,99,79,67,115,66,15,105,59,4,-105,59,4,-115,66,15);
  faces('#160b21',-115,66,15,-105,59,4,105,59,4,115,66,15,107,15,9,93,8,-1,-93,8,-1,-107,15,9);
  faces('#340f2e',-96,39,0,96,39,0,93,24,0,42,21,0,30,12,0,-30,12,0,-42,21,0,-93,24,0);
  faces('#141224',-106,33,2,106,33,2,120,9,-7,113,6,-10,-113,6,-10,-120,9,-7);
  faces('#040815',-47,29,-4,47,29,-4,61,5,-8,-61,5,-8);
  edge('#60506b',2,-118,8,-10,-55,9,-9,-40,24,-2,40,24,-2,55,9,-9,118,8,-10);
  for(let j=-3;j<=3;j++){
   const X=14*j;
   faces('#42425b',X,21,-3,X+3,21,-3,X+4,5,-10,X-2,5,-10)
  }
  for(let d of sideOrder){
   const face=(col,...coords)=>poly(col,...vertices(coords,d));
   const stroke=(col,w,...coords)=>line(col,w,...vertices(coords,d));
   face(grad(-80,-12,'#ff782f','#fc1636','#940021'),0,65,4,98,65,4,115,66,15,119,54,16,110,22,0,58,22,0,46,35,1,0,35,1);
   face('#390f29',0,60,2,109,60,4,93,39,1,0,39,1);
   face('#0e1022',0,53,2,63,53,2,76,40,0,0,40,0);
   face('#ff1842',38,60,2,107,60,4,95,44,1,57,44,1);
   stroke('#ff6173',4,0,58,2,103,58,4,94,47,0,64,47,0);
   stroke('#fff9c4',2,44,58,2,104,58,4,94,47,0,63,47,0);
   stroke('#ffdbb4',1.6,57,51,2,95,51,0);
   const [x,y]=proj(d*78,54,0);glow(x,y,37,'#ff0f4e9f');
   face('#810c23',99,64,4,115,66,16,117,56,16,105,22,1,93,17,1,110,57,4);
   face('#130c1e',53,28,-3,108,28,-3,95,10,-6,64,12,-6);
   for(let X of [67,88]){
     let [x,y]=proj(d*X,21,-6);
     oval(x,y,10,10,'#596975');oval(x,y-1,9,9,'#efb1a0');oval(x,y,8,8,'#170f26');
     if(turbo>0){
      let end=proj(d*X,10,-133-53*sin(X+t*33));
      glow(x,y+16,40,'#08d7ffe0');
      poly('#13cdff',x-10,y-5,x+10,y-5,end[0]+4,end[1]-6,end[0],end[1]+12);
      poly('#fff',x-6,y-5,x+6,y-5,end[0]*.74+x*.26,end[1]-9)
     }
   }
   face('#17162d',53,72,44,47,72,14,41,91,18,49,91,40);
   stroke('#c08791',2,52,73,22,45,93,27);
   face('#121426',100,89,20,110,89,21,112,105,17,108,105,51,100,101,48)
  }
  faces('#17162a',-111,97,44,111,97,44,109,93,15,-109,93,15);
  faces('#252540',-109,93,15,109,93,15,102,88,14,-102,88,14);
  edge('#ff5e49',2,-109,94,15,109,94,15);
  const [px,py]=proj(0,33,-3);
  save(px,py);c.rotate(-roll);box(-22,-8,44,16,'#fff9e3',3);type('GT',0,1,14,'#1f1438');c.restore()
 }

 function auto(main,col,tilt){
  const edge=main?'#aa0024':'#263561',shadow=main?'#670d2f':'#151d53';
  const glass=grad(-121,-70,'#ffd9fe','#383573','#15112d'),paint=main?grad(-118,-62,'#ffe58b','#ff451f','#ed052d','#ff292b'):col;
  // steering changes the roof and hood silhouette independently of the rear axle
  const d=tilt*25;
  oval(0,-6,125,21,'#14052e80');
  for(let f of [-1,1]){
   save(91*f,-18,f,1);
   box(-12,-31,29,53,'#040815',6);box(9,-30,5,48,'#313346',4);
   line('#192333',2,-5,2,3,2);c.restore()
  }
  poly(shadow,-110,-58,-87,-103,d-62,-124,d+62,-124,85,-99,110,-58,95,-14,-95,-14);
  poly(paint,-113,-62,-95,-99,d-61,-121,d+60,-121,90,-99,113,-62,101,-22,-98,-22);
  for(let f of [-1,1]){
   save(f*87+d*.35,-85,f,1);
   poly('#130b30',0,0,18,-9,28,-8,24,-1,5,4);
   box(9,-13,21,10,col,5);box(11,-12,16,3,'#ffe3b08a',2);c.restore()
  }
  poly(glass,d-54,-116,d+54,-116,d*.4+73,-91,d*.4-73,-91);
  poly('#7a99dc88',d-50,-115,d-23,-115,d*.4-45,-92,d*.4-67,-92);
  line('#fff6d8',2,d-56,-118,d+56,-118);line('#ffbdbeb8',2,d-56,-116,d*.4-73,-92);
  poly('#212140',d*.4+72,-90,d*.4-72,-90,-53,-70,53,-70);
  for(let j=0;j<4;j++)line('#6668a4',2,-60+j*4+d*.3,-86+4*j,60-j*4+d*.3,-86+4*j);
  for(let f of [-1,1]){
   save(0,0,f,1);
   poly(main?'#ff8d58':'#ffffff62',58+d*f*.38,-86,88,-98,110,-71,95,-73,70,-79);
   line('#ffe899',2,77+d*f*.28,-94,96,-89,107,-74);
   poly(edge,82,-72,108,-74,115,-62,114,-39,98,-22,71,-18);
   c.restore()
  }
  poly('#14152b',-109,-48,109,-48,98,-9,77,-5,-73,-5,-98,-10);
  poly(col,-113,-66,-85,-74,84,-74,113,-66,103,-27,67,-25,54,-38,-54,-38,-68,-25,-103,-27);
  poly('#250d29',-105,-62,0,-59,105,-62,92,-40,-92,-40);
  line(main?'#ff3b38':'#fb5358',5,-98,-58,0,-56,98,-58);
  for(let side of [-1,1]){
   save(0,0,side,1);
   poly('#ff2048',28,-59,102,-61,93,-45,58,-45,46,-54);
   line('#fff3d9',3,33,-56,98,-58,92,-50,65,-50);
   glow(76,-55,25,'#ff1243a0');
   line('#291531',6,44,-72,47,-89);
   line('#faf2ff',2,44,-72,48,-89);
   poly('#0f1025',112,-19,98,-9,120,-10,116,-14);
   for(let x of [65,87]){
    oval(x,-21,11,10,'#d4a1b0');oval(x,-21,9,8,'#180b2b');
    if(main&&turbo>.02){
     let flame=40+21*cos(31*t+x);
     glow(x,-15,33,'#06dfefce');
     poly('#17d6ff',x-10,-21,x+10,-21,x+7,flame-10,x,flame);
     poly('#e6ffff',x-6,-23,x+6,-23,x+2,flame-22)
    }
   }
   c.restore()
  }
  for(let x=-39;x<42;x+=13)poly('#41415c',x,-20,x+3,-21,x+5,-3,x,-4);
  box(-22,-39,44,17,'#fff3ce',4);
  type(main?'GT':'R',0,-30,15,'#28182d');
  poly('#13162c',-107,-94,-98,-87,98,-87,107,-94,94,-97,-94,-97);
  line('#fc7c74',2,-101,-94,101,-94);
  box(-103,-101,8,17,edge,3);box(95,-101,8,17,edge,3)
 }
 function rider(){
  const airborne=height>floorH+6,steps=sin(t*18),squat=airborne?0:abs(cos(t*18))*4;
  save(0,squat);c.rotate(.08*lean);
  // articulated jacket, sleeves, gloves, jumping knees and boot soles
  for(let d of [-1,1]){
   save(d*13,-44,d,1);
   const swing=airborne?-.88:steps*d*.45;
   c.rotate(swing);line('#2a2156',15,0,0,1,16,2,28);
   const rise=airborne?7:max(0,steps*d*15);save(1,29-rise);
   box(-13,-7,28,21,'#231d42',8);box(-12,-9,27,15,'#ff642d',7);
   box(-12,1,26,9,'#fff3dc',5);box(-7,3,18,3,'#e7ac78',3);
   c.restore();c.restore()
  }
  for(let d of [-1,1]){
   save(22*d,-87,d,1);c.rotate(airborne?-.84:-.48+d*steps*.38);
   line('#24214c',19,0,0,-2,22,1,37);line('#04b8ca',15,0,0,-2,20,2,32);line('#f7faff',5,-2,22,1,27);
   oval(2,39,11,12,'#201c48');oval(2,37,8,8,'#ffad35');
   c.restore()
  }
  box(-26,-99,52,65,'#242046',18);box(-24,-97,48,57,grad(-97,-42,'#30ebf4','#00a3cd','#0559a5'),16);
  // two-tone tail
  save(-13,-43);c.rotate(.16*sin(8*t));
  c.beginPath();c.moveTo(0,3);c.bezierCurveTo(-27,34,-76,24,-70,-17);c.bezierCurveTo(-65,12,-15,-26,0,3);c.fillStyle='#9e3823';c.fill();
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-27,29,-76,18,-70,-21);c.bezierCurveTo(-59,5,-17,-29,0,0);c.fillStyle='#ff8924';c.fill();
  poly('#fff3db',-71,-21,-59,-9,-47,-6,-53,-1,-42,1,-53,12,-65,4);
  c.restore();
  box(-18,-85,36,39,'#1c2252',10);box(-15,-83,30,32,grad(-85,-50,'#a386ff','#6b32d7'),9);
  poly('#ffef6f',2,-81,-9,-64,-1,-64,-4,-54,10,-70,2,-70);
  box(-30,-105,60,16,'#f43554',8);poly('#f5344e',-13,-98,-53,-95+6*steps,-76,-84,-49,-83,-12,-92);
  save(3*lean,-127+1.8*steps);
  for(let d of [-1,1]){
   save(d*21,-21,d,1);
   poly('#342147',-19,-3,10,-34,18,4);
   poly('#ff8d27',-12,-4,10,-28,14,4);poly('#ffb461',3,-6,9,-17,11,-4);c.restore()
  }
  oval(0,2,42,35,'#672038');oval(0,-1,41,35,grad(-30,38,'#ffe269','#ff8d1e','#ea5c1b'));
  for(let d of [-1,1]){
   save(d*35,0,d,1);box(-8,-21,17,39,'#17173c',8);
   box(-4,-18,14,31,'#0ebdda',7);box(1,-10,8,17,'#bef9fe',4);c.restore()
  }
  line('#432447',9,-35,-4,-31,-21,-19,-31,0,-34,21,-31,31,-21,35,-4);
  line('#8d66ff',5,-36,-8,-30,-24,-16,-34,0,-35,16,-34,30,-24,36,-8);
  c.restore();c.restore()
 }


 function spawn(){
  const demo=!!api.demo;
  goal=demo?(rail?88:97):144;
  dist=0;done=false;events=[];fx=[];reported=0;sequence=[];banner=null;
  floorH=0;vy=0;height=0;stun=0;turbo=0;cool=0;velocity=18;
  const flip=api.index%2===1,dash=flip?0:2,inLane=x=>flip?2-x:x;
  // Alternate routes shift the trains and traffic within a safe timing window.
  const variant=demo?0:sin(api.index*1.29)*.041;
  const add=(kind,lane,frac,opts={})=>{
    const offset=variant*sin(PI*frac)*sin(6.5*frac);
    events.push({kind,lane:inLane(lane),z:(frac+offset)*goal,...opts})
  };
  const row=(lane,start,end,h=0)=>{
   const n=max(1,round((end-start)*goal/3.15));
   for(let i=0;i<n;i++)add('coin',lane,start+(end-start)*i/n,{h:h+40})
  };
  if(rail){
   add('train',1,.224,{length:goal*.193,color:'#147fda'});
   add('train',0,.071,{length:goal*.19,color:'#ec552d'});
   add('train',0,.43,{length:goal*.25,color:'#865be4'});
   add('train',2,.583,{length:goal*.188,color:'#00acac'});
   add('fence',2,.34);
   add('fence',1,.56);
   add('fence',0,.81);
   row(1,.043,.16);
   row(1,.25,.42,rooftop);
   row(2,.468,.51);
   row(2,.612,.77,rooftop);
   row(0,.463,.66,rooftop);
   for(let j=0;j<3;j++)row(j,.88,.965);
   sequence=[[.224-5.5/goal,'hop'],[.425,dash],[.583-5.5/goal,'hop'],[.79,'answer']]
  }else{
   add('rival',2,.105,{color:'#19b4e7'});add('rival',1,.275,{color:'#ffd316'});
   add('rival',2,.48,{color:'#28c7ff'});add('rival',0,.64,{color:'#b141eb'});
   add('rival',1,.735,{color:'#ffb221'});
   row(1,.034,.08);row(0,.16,.43);row(1,.49,.56);row(2,.636,.79);
   for(let j=0;j<3;j++)row(j,.88,.97);
   sequence=[[.062,2-dash],[.21,'hop'],[.445,1],[.556,dash],[.825,'answer']]
  }
  // Preserve the finish lane between consecutive questions.
  if(api.index===0){target=1;x=1;lean=0}
  if(api.demo){target=1;x=1}
  lift=0
 }
 function next(){spawn()}
 function burst(col,n=9,up=0){
  const p=project(0,x-1);
  for(let j=0;j<n;j++){
   const a=j*tau/n+dist,speed=45+rand(j+t)*140;
   fx.push({x:p.x,y:p.y-50-height+up,u:cos(a)*speed,v:sin(a)*speed-66,life:.58,tint:col})
  }
 }
 function notice(text,color){banner={text,color,time:.64}}
 function bump(){
   if(stun>0)return;
   stun=.77;turbo=0;
   if(earned>0){earned--;api.coin(-1);notice('−1','#ffd8c2')}
   else notice('Удар!','#ffd8c2');
   burst('#ff854c',16)
 }
 function jump(){
  if(height<=floorH+.001&&vy<=0){vy=634;burst('#e4fbff',5,40)}
 }
 function press(key){
  if(done)return;
  if(!rail&&key==='camera')bonnet=!bonnet;
  if(key==='left')target=max(0,target-1);
  if(key==='right')target=min(2,target+1);
  if(key==='up'||key==='action'){
   if(rail)jump();
   else if(cool<=0&&stun<=0){turbo=1.15;cool=3.65;burst('#49ffff',15,21)}
  }
 }
 function tap(px,py){
  if(done)return;
  if(!rail&&py>78&&py<139&&px>865){press('camera');return}
  if(py>=480&&px>=727){press('action');return}
  let lane=clamp(floor(px/320),0,2);
  if(py>=90){
   // Direct taps on a projected gate also count in the final stretch.
   const z=goal-dist,p=project(z);
   if(z<16&&py>=p.y-260*p.s&&py<=p.y-178*p.s&&abs(px-p.x)<L*1.5*p.s)lane=clamp(round(1+(px-p.x)/(p.s*L)),0,2)
  }
  if(target===lane&&rail&&py>80)jump();
  else target=lane
 }
 function position(){
   if(api.report)api.report({lane:target,progress:unit(dist/goal)})
 }
 function relative(e){
  // Traffic also travels forward, meeting our car at its planned checkpoint.
  return (e.z-dist)*(e.kind==='rival'?.73:1)
 }
 function update(dt){
  if(done||!(dt>0))return;
  t+=dt;
  if(api.demo){
   while(sequence.length&&dist>=sequence[0][0]*goal){
    let action=sequence.shift()[1];
    if(action==='hop')press('action');
    else target=action==='answer'?api.q.correct:action
   }
  }
  let v=18*(stun>0?.58:turbo>0?1.49:1);
  velocity+=(v-velocity)*min(1,dt*10);
  const dz=min(goal-dist,dt*velocity);
  travel+=dz;dist+=dz;
  turn=rail?40*sin(travel*.032):132*sin(travel*.05+.5)+42*sin(travel*.023-.41);
  lastX=x;x+=(target-x)*(1-Math.exp(-13*dt));
  lean+=(clamp((x-lastX)/dt*.12,-1,1)-lean)*min(1,dt*13);
  stun=max(0,stun-dt);turbo=max(0,turbo-dt);cool=max(0,cool-dt);
  if(banner){banner.time-=dt;if(banner.time<=0)banner=null}
  if(rail){
   const train=events.find(e=>e.kind==='train'&&dist>=e.z&&dist<e.z+e.length&&abs(e.lane-x)<.47);
   const nextFloor=train?rooftop:0;
   if(train&&floorH===0&&height<rooftop-5){
     // An impact costs a coin and a stretch of speed. Recover on the roof.
     if(!train.clipped){bump();train.clipped=true}
     height=rooftop;vy=119
   }
   floorH=nextFloor;
   vy-=1220*dt;height+=dt*vy;
   if(height<=floorH){height=floorH;vy=0}
   lift+=(max(0,height-78)*.57-lift)*min(1,dt*17)
  }
  for(let e of events){
   if(e.used||e.kind==='train'||abs(x-e.lane)>.46)continue;
   let z=relative(e);
   if(e.kind==='rival'){
    if(z<2.20&&z>-1.25){e.used=true;bump()}
   }else if(e.kind==='fence'){
    if(abs(z)<.84&&height<56){e.used=true;bump()}
   }else if(e.kind==='coin'&&abs(z)<1.25){
    if(!rail||(e.h>=100?height>72:height<87)){
     e.used=true;earned++;api.coin(1);burst('#ffe95b',6);
     notice('+1','#fff080')
    }
   }
  }
  for(const p of fx){p.x+=p.u*dt;p.y+=p.v*dt;p.v+=dt*320;p.life-=dt}
  fx=fx.filter(p=>p.life>0);
  reported+=dt;
  if(reported>.115){reported=0;position()}
  if(dist>=goal-.001){
   done=true;dist=goal;position();api.answer(target)
  }
 }
 function hud(){
  const chosen=target;
  for(let j=0;j<3;j++){
   const k=j===chosen,color=laneColors[j],x=18+310*j;
   box(x,14,303,58,'#17143aa6',17);
   box(x,10,303,58,k?color:'#171539ee',16);
   box(x+9,19,40,40,k?'#211842':color,12);
   type(j+1,x+29,39,25,k?color:'#131334');
   type(api.q.options[j],x+175,40,29,k?'#151333':'white',232);
   if(k)poly(color,x+137,66,x+164,66,x+151,78)
  }
  if(!rail){
   box(871,83,71,47,'#08142acc',10);
   c.save();c.translate(892,106);c.strokeStyle='#fff';c.lineWidth=2.3;c.beginPath();c.roundRect(-9,-7,21,15,3);c.stroke();
   c.beginPath();c.arc(1,.5,4,0,tau);c.stroke();box(-4,-10,10,4,'#fff',2);c.restore();
   type('C',922,108,18,'#fff',18)
  }
  const boost=turbo>0;
  box(12,481,160,47,'#111332e8',14);
  type(rail?`${round(velocity*4.7)} км/ч`:`${round(velocity*11.3)} км/ч`,92,506,25,'#ffffff');
  const right=rail?'ПРЫЖОК':boost?'ТУРБО!':cool>0?'ТУРБО '+Math.ceil(cool):'ТУРБО';
  box(779,481,169,47,'#111332ec',14);
  box(791,516,146*(rail?height<=floorH?1:0:1-cool/3.65),4,'#64fcff',2);
  type(right,863,501,22,boost?'#9afffb':!rail&&cool>0?'#cebfdf':'#fff');
  let players=api.players||[],len=530,x0=215;
  const progress=players.length?(api.index+dist/goal)/api.total:dist/goal;
  box(x0-14,495,len+28,26,'#130c31df',13);box(x0,505,len,6,'#605d84',3);
  if(progress>.001)box(x0,505,progress*len,6,'#ffea78',3);
  for(const [i,p] of players.entries()){
   const u=x0+len*unit(Number(p.progress)||0),h=478-24*(i%3);
   const color=p.color||'#72fcfa';line(color,2,u,508,u,h);
   oval(u,508,7,7,color);box(u-39,h-13,78,24,color,8);type((p.name||String(i+1)).slice(0,8),u,h,15,'#151431',70)
  }
  oval(x0+progress*len,508,9,9,'#fff');oval(x0+progress*len,508,6,6,'#ff744f');
  if(banner){
   let px=project(0,x-1).x+97,py=BASE+lift-height-130;
   const k=unit(banner.time*4);c.globalAlpha=k;
   box(px-40,py-21,80,42,'#18112ebb',16);
   type(banner.text,px,py,29,banner.color,72);c.globalAlpha=1
  }
 }
 function draw(){
  c.save();c.lineJoin='round';c.lineCap='round';
  if(stun>.41){c.translate(cos(t*139)*4-5,sin(t*167)*3-4);c.scale(1.014,1.014)}
  const phase=rail?0:floor((api.index||0)/2)%3;
  c.drawImage(skies[phase],-150-turn*.40-(x-1)*15,0);
  course();
  const things=[];
  for(let i=Math.ceil((travel-(rail?3:4))/12);i*12<travel+94;i++)things.push({kind:'scenery',z:i*12-travel,i});
  things.push({kind:'gate',z:goal-dist});
  for(let e of events)if(!e.used){
   const z=relative(e);
   let order=e.kind==='train'?z+e.length:z;
   if(order>=-3.5)things.push({kind:e.kind,z,order,e})
  }
  things.sort((a,b)=>(b.order??b.z)-(a.order??a.z));
  for(const item of things){
    const {kind,z,i,e}=item;
    if(kind==='scenery'){scenery(z,i);continue}
    if(kind==='gate'){gateSign(z);continue}
    if(kind==='train'){train(z,e);continue}
    const p=project(z,e.lane-1);
    if(kind==='coin'){
      const py=p.y-(e.h+sin(e.z+t*6)*5)*p.s;
      medal(p.x,py,p.s,e.z)
    }else if(kind==='rival'){
      save(p.x,p.y,p.s*.74);auto(false,e.color,0);c.restore()
    }else if(kind==='fence'){
      save(p.x,p.y,p.s);railBarrier();c.restore()
    }
  }
  if(turbo>0){
    c.save();const dx=480+turn*1.24;
    for(let i=0;i<28;i++){
      const a=rand(i)*tau,f=rand(i+118),l=230+((t*640+800*f)%430);
      line(i%2?'#c6f5ffb7':'#fbadffb0',1+f*3,dx+cos(a)*l,Y+sin(a)*l,dx+cos(a)*(l+117),Y+sin(a)*(l+117))
    }c.restore()
  }
  const p=project(0,x-1);
  if(rail)oval(p.x,p.y-floorH,42,11,'#24183666');
  save(p.x,p.y-height,1);
  if(stun>.08&&sin(42*t)>.55)c.globalAlpha=.66;
  if(rail)rider();
  else{
   c.translate(0,sin(travel*2.5)*.9);
   let amount=clamp(lean*.86+turn*.004,-1,1);
   if(bonnet){
     // Bonnet view keeps the lane at screen centre, matching the WebGL controls.
     c.rotate(lean*.035);
     const shade=grad(-20,85,'#ff9c4f','#ff4028','#ce082a','#6d0a2a');
     poly(shade,-501,61,-406,12,-319,-13,-235,-6,-130,-13,126,-13,215,-6,321,-14,413,12,501,61,508,95,-508,95);
     for(let d of [-1,1]){
      save(0,0,d,1);
      poly('#a90937',108,86,212,-5,320,-14,261,-5,208,87);
      line('#ffbf77',3,164,66,214,-5,314,-12);
      poly('#201534',90,10,140,10,127,29,80,29);
      for(let j=0;j<3;j++)line('#635469',2,89-j*3,14+5*j,137-j*3,14+5*j);
      c.restore()
     }
     poly('#101327',-501,92,-310,53,310,53,501,92)
   }else GT3(amount)
  }
  c.restore();
  for(const p of fx){const r=unit(p.life*4);save(p.x,p.y,r);c.rotate(t*13+p.u);box(-3,-3,7,7,p.tint,1);c.restore()}
  if(stun>.55)box(0,0,W,H,'#ff63242f');
  c.restore();c.save();hud();c.restore()
 }
 spawn();
 return {update,draw,next,press,tap}

}
window.ArcGames=window.ArcGames||{};
window.ArcGames.race=api=>makeRoadGame(api,false);
window.ArcGames.rail=api=>makeRoadGame(api,true);
})();

