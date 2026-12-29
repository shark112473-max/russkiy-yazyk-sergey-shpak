/* Звёздный маршрут • Orbital gates */
'use strict';
(function(){
const {sin,cos,max,min,hypot,abs,PI}=Math,turn=2*PI;
const clamp=(x,a,b)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const rng=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const rings=['#3cf6ff','#ff69c6','#ffd769'];
function rockMesh(random){
 const points=[],faces=[],n=9,layers=6;
 for(let j=0;j<=layers;j++){
  const row=[];
  for(let i=0;i<n;i++){
   const lat=(j===0||j===layers?j:j+random()*.33-.16)*PI/layers;
   let th=(i+(j%2)*.48+random()*.24)*turn/n,r=(j===0||j===layers)?1:.76+.36*random();
   row.push([sin(lat)*cos(th)*r*1.09,cos(lat)*r*.87,sin(lat)*sin(th)*r])
  }
  points.push(row)
 }
 for(let j=0;j<layers;j++){
  let a=points[j],b=points[j+1];
  for(let i=0;i<n;i++){
   let k=(i+1)%n;
   if(j)faces.push([a[i],b[i],a[k],random()]);
   if(j!==layers-1)faces.push([a[k],b[i],b[k],random()]);
  }
 }
 return faces
}
const games=window.ArcGames=window.ArcGames||{};
games.space=api=>{
 let c=api.ctx;
 let t,travel,speed,index,lane,x,y,vx,vy,lean,shield,recharge,slow,shake,pulses,stuff,stars,drift,warp,done,sky,clock,hold,boost;
 const cx=480,cy=188;
 const grad=(x,y,X,Y,...cols)=>{
  let g=c.createLinearGradient(x,y,X,Y);
  cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g
 };
 function paint(f,s,w){
  if(f){c.fillStyle=f;c.fill()}
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
 }
 function path(a,f,s,w=1,close=true){
  c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
  if(close)c.closePath();paint(f,s,w)
 }
 const line=(a,s,w=1)=>path(a,null,s,w,false);
 function oval(x,y,a,b,col,s,w=1,rot=0){
  c.beginPath();c.ellipse(x,y,a,b,rot,0,turn);paint(col,s,w)
 }
 const dot=(x,y,r,col,s,w=1)=>oval(x,y,r,r,col,s,w);
 function box(x,y,w,h,r,col,s,l=1){
  c.beginPath();c.roundRect(x,y,w,h,r);paint(col,s,l)
 }
 function glow(x,y,r,color){
  let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');dot(x,y,r,g)
 }
 function sparkle(x,y,r,col){
  path([x-r*.78,y,x-r*.12,y-r*.12,x,y-r,x+r*.13,y-r*.12,x+r*.78,y,x+r*.13,y+r*.12,x,y+r,x-r*.12,y+r*.12],col)
 }
 function text(str,x,y,size,col,width){
  c.fillStyle=col;c.font='800 '+size+'px Rubik,system-ui,sans-serif';c.textBaseline='middle';c.textAlign='center';c.fillText(str,x,y,width)
 }
 function planet(x,y,r,withRing,random,colors){
  c.save();c.translate(x,y);c.rotate(-.29);
  glow(0,0,r*1.53,colors[0]+'ad');
  function disk(front){
   for(let i=0;i<42;i++){
    let rr=r*(1.19+i*.022);
    c.beginPath();c.ellipse(0,0,rr,rr*.20,0,front?0:PI,front?PI:turn);
    c.strokeStyle=(i>29&&i<35||i===10)?'#1a165966':i%4===1?'#fff5da77':i%4===2?colors[0]+'cf':colors[1]+'97';
    c.lineWidth=max(1,r*.018);c.stroke()
   }
   for(let m of [1.44,1.89,2.17]){
    c.beginPath();c.ellipse(0,0,r*m,r*.2*m,0,front?0:PI,front?PI:turn);c.strokeStyle='#ffedcbdf';c.lineWidth=1.2;c.stroke()
   }
  }
  if(withRing)disk(false);
  dot(0,0,r,grad(0,-r,0,r,...colors),colors[0],2);c.save();c.clip();
  for(let i=0;i<190;i++){
   let yy=(random()*2-1)*r;
   c.beginPath();c.moveTo(-r,yy);c.bezierCurveTo(-r*.22,yy+r*.27,r*.28,yy+r*.2+(random()-.5)*r*.09,r,yy);
   c.lineWidth=1+random()**4*r*.15;c.strokeStyle=colors[i%colors.length]+(i%3?'39':'69');c.stroke()
  }
  let dark=c.createRadialGradient(r*.85,-r*.39,r*.08,r*.68,-r*.75,r*1.78);
  dark.addColorStop(0,'#fffbeabb');dark.addColorStop(.17,'#fff1db11');dark.addColorStop(.46,'#47065e30');dark.addColorStop(.78,'#0f0c45e8');dark.addColorStop(1,'#103174d8');
  dot(0,0,r,dark);
  dot(0,0,r-1,null,'#ffe9e69e',2);c.restore();
  if(withRing)disk(true);
  c.restore()
 }
 function background(){
  const random=rng(348+index%3);
  const pal=[['#ffe9ab','#ff995a','#812ca5'],['#bdfffc','#1abfee','#6269dd'],['#ffddf7','#f754bd','#6442ae']][index%3];
  c.fillStyle=grad(0,0,180,610,'#0a0d36','#272478','#331765','#0b123a','#040821');c.fillRect(-45,-15,1050,580);
  c.save();c.globalCompositeOperation='lighter';
  glow(903,117,363,'#1053ba99');glow(176,257,379,'#62157fb4');
  for(let j=0;j<105;j++){
   let u=random()*1040-40,v=345-u*.22+47*sin(u*.012)+(random()-.5)*115;
   glow(u,v,random()*100+23,j%3?'#4537c22d':'#b125732a')
  }
  for(let i=0;i<1880;i++){
   let x=random()*1040-40,y=random()*565-15;
   let r=.25+random()**7*1.18;
   c.globalAlpha=.24+.75*random();
   dot(x,y,r,i%4===0?'#67dfff':i%2?'#fff6de':'#cdb2ff');
   if(r>1.25&&i%2===1){glow(x,y,11,'#5787ffb9');sparkle(x,y,5.8,'#c1faff')}
  }
  c.restore();
  if(!stage){
  planet(29,229,143,true,random,pal);
  planet(895,298,57,false,random,['#b3f5ff','#3485c2','#5344bc']);
  planet(827,327,17,false,random,['#f8f5df','#bfa7ad','#7c417d']);
  }
  glow(788,110,112,'#ff96816e');glow(788,110,63,'#ffdc7cd4');
  oval(788,110,120,1.3,'#ffedbcb3');sparkle(788,110,23,'#ffffda');dot(788,110,9,'#fffeea');
  for(let i=0;i<5;i++)dot(788-58*i,110+20*i,[8,15,9,33,6][i],'#ffadaa1c')
 }
 function reset(){
  t=travel=vx=vy=lean=shield=recharge=slow=shake=clock=hold=boost=0;index=api.index||0;
  lane=1;x=cx;y=394;done=false;warp=0;
  speed=api.demo?1/4.32:1/(8-min(index,9)*.23);
  let random=rng(287+index);pulses=[];drift=[];stuff=[];
  function obstacle(at,lane,gem=false,hi=0){
   stuff.push({at,lane,hi,gem,mesh:gem?null:rockMesh(random),spin:random()*turn})
  }
  const d=api.demo?api.q.correct===0?2:0:index%2===0?0:2;
  obstacle(.13,1,true);obstacle(.21,2-d);obstacle(.26,d,true);
  obstacle(.34,1);obstacle(.395,d,true);obstacle(.47,d,false);
  obstacle(.565,1,true);obstacle(.60,2-d);obstacle(.645,1,true);
  obstacle(.738,d,true);obstacle(.74,1);obstacle(.741,2-d,true);
  obstacle(.846,1,true);obstacle(.847,2,true);obstacle(.845,0,true);
  stars=Array.from({length:142},()=>({a:random()*turn,seed:random(),speed:1+random()*.5}));
  for(let i=0;i<23;i++)drift.push({dx:(i%2?-1:1)*(530+random()*420),dy:random()*610-225,r:9+random()*50,z:random(),mesh:rockMesh(random)});
  if(typeof document!=='undefined'){
   sky=document.createElement('canvas');sky.width=1040;sky.height=565;
   c=sky.getContext('2d');c.translate(40,12);background();c=api.ctx
  }
 }
 function asteroid(o,px,py,r,back=false){
  let a=t*(back?.53:1.04)+(o.spin||o.z||0),b=a*.61;
  const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b);
  const rot=([X,Y,Z])=>{
   let h=ca*X+sa*Z,z=-sa*X+ca*Z;
   return [h,Y*cb-z*sb,Y*sb+z*cb]
  };
  c.save();c.translate(px,py);c.scale(r,r);
  if(!back){
   glow(0,0,1.64,'#ff5737a5');
   path([-.8,.18,-.35,-2.6,-.12,-1.52,.15,-2.94,.38,-1.42,.78,.14],grad(0,-2.4,0,.12,'#ff774700','#ffa53275','#ff612694'))
  }
  for(const f of o.mesh){
   let a=rot(f[0]),b=rot(f[1]),d=rot(f[2]);
   let u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],p=d[0]-a[0],q=d[1]-a[1],s=d[2]-a[2];
   let nx=v*s-w*q,ny=w*p-u*s,nz=u*q-v*p;
   if(nz>=0)continue;nx=-nx;ny=-ny;nz=-nz;
   let len=hypot(nx,ny,nz),light=clamp((nx*.69-ny*.75+nz*.26)/len,0,1);
   let l=light*.85+f[3]*.15,lit=nz/len<.48;
   let col=back?'rgb('+(24+l*105)+','+(24+l*107)+','+(65+l*116)+')':
    'rgb('+(40+l*149+(lit?66:0))+','+(31+l*104+(lit?32:0))+','+(61+l*82)+')';
   path([a[0],a[1],b[0],b[1],d[0],d[1]],col,col,.024)
  }
  c.restore()
 }
 function star(px,py,r){
  c.save();c.translate(px,py);c.rotate(.28*sin(4*t+px));c.scale(r,r);
  glow(0,0,2.4,'#ffbe3cce');
  let coords=[];
  for(let i=0;i<10;i++){
   const a=turn*i/10;let h=i%2?.52:1;coords.push(sin(a)*h,-cos(a)*h)
  }
  path(coords,grad(0,-1,0,1,'#ffffdb','#ffef45','#ff8e1e'),'#fff08e',.109);
  for(let i=0;i<10;i+=2){
   path([0,0,coords[2*i],coords[2*i+1],coords[2*i+2],coords[2*i+3]],'#fffde989')
  }
  sparkle(-.19,-.24,.41,'#fff');c.restore()
 }
 function model3d({T,scene,camera,group,mesh,box,tube,slab,ball,ring,flare,bake,add,keep,fast,surface,grain}){
  let focal=270/Math.tan(camera.fov*PI/360);
  function place(m,xx,yy,r,z){
   let scale=z/focal;
   m.position.set((xx-cx)*scale,(270-yy)*scale,-z);
   m.scale.setScalar(scale*r)
  }
  const random=rng(839);
  // A volume of moving, depth-tested stars. The front half streams past the wings.
  const count=fast?2450:980,dust=new T.BufferGeometry();
  const seeds=new Float32Array(count*3),hues=new Float32Array(count*3);
  for(let i=0;i<count;i++){
   let a=turn*random(),r=69+random()**1.35*890;
   seeds[i*3]=cos(a)*r;seeds[i*3+1]=sin(a)*r*.68;seeds[i*3+2]=random()*1680;
   let tone=new T.Color(['#feefe6','#71f8ff','#fa9dde','#92c5ff'][i%4]);
   hues.set([tone.r,tone.g,tone.b],i*3)
  }
  dust.setAttribute('position',new T.BufferAttribute(seeds,3));dust.setAttribute('color',new T.BufferAttribute(hues,3));
  const breeze=new T.Points(keep(dust),keep(new T.ShaderMaterial({
    vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{distance:{value:0},dpr:{value:fast?1.6:1}},
    vertexShader:`uniform float distance;uniform float dpr;varying vec3 shade;
     void main(){float d=mod(position.z-distance,1680.)+30.;vec4 v=modelViewMatrix*vec4(position.xy,-d,1.);
      shade=color*(.63+.26*sin(position.x*.94+distance*.008));gl_Position=projectionMatrix*v;gl_PointSize=dpr*clamp(1210./d,.66,8.);
     }`,
    fragmentShader:`varying vec3 shade;
     void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(shade,1.-smoothstep(.08,.49,d));}`
  })));
  breeze.frustumCulled=false;scene.add(breeze);
  const stream=group(scene);
  for(let j=0;j<2;j++){
   let array=[];
   for(let i=0;i<90;i++){
    let angle=random()*turn,d=130+random()*270;
    let dx=cos(angle)*d,dy=sin(angle)*d*.64,z=-random()*1340;
    array.push(dx,dy,z,dx,dy,z-25-random()*68)
   }
   const paths=keep(new T.BufferGeometry());paths.setAttribute('position',new T.Float32BufferAttribute(array,3));
   const strokes=keep(new T.LineBasicMaterial({color:j?0xb3e8ff:0xffc2ec,transparent:true,depthWrite:false,opacity:.58,blending:T.AdditiveBlending}));
   for(let i=0;i<2;i++){const st=new T.LineSegments(paths,strokes);st.position.z=-1340*i;stream.add(st)}
  }
  function planet3d(x,y,r,ringed){
   const node=group(scene);place(node,x,y,r,1820);node.rotation.z=.36;
   let sphere=mesh(node,new T.SphereGeometry(1,54,44),new T.ShaderMaterial({
    uniforms:{clock:{value:0},base:{value:new T.Color(ringed?0xff7e38:0x369eef)},light:{value:new T.Color(ringed?0xffecb4:0xb2f7ff)}},
    vertexShader:`
    varying vec3 n;varying vec3 pos;
    void main(){pos=position;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
    varying vec3 n;varying vec3 pos;
    uniform vec3 base;uniform vec3 light;uniform float clock;
    float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.x+q.y)*q.z);}
    float noise(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);}
    void main(){
     vec3 N=normalize(n);float longi=pos.x+clock*.017;
     vec2 coord=vec2(longi,pos.y);
     float turbulence=.52*noise(coord*12.)+.24*noise(coord*30.)+.13*noise(coord*68.)+.11*noise(coord*160.);
     float h=pos.y*11.+(turbulence-.5)*.62;
     float bands=.61*noise(vec2(h*2.,1.))+.23*noise(vec2(h*8.,1.))+.16*noise(vec2(h*52.,1.));
     vec3 color=mix(base*.33,light*1.4,smoothstep(.08,.91,bands));
     color*=.71+.47*turbulence;
     float F=clamp(dot(N,normalize(vec3(.86,.5,.19)))+.15,0.,1.);
     color=mix(vec3(.031,.014,.11)+base*.028,color,F);
     color+=mix(vec3(.18,.26,.94),light,F)*pow(1.-abs(N.z),3.)*.68;
     gl_FragColor=vec4(color,1.);
     #include <colorspace_fragment>
    }
    `
   }));
   if(ringed){
    const disk=group(node);disk.rotation.x=1.35;
    const tex=document.createElement('canvas');tex.width=tex.height=512;
    const a=tex.getContext('2d');
    for(let i=0;i<115;i++){
     a.strokeStyle=i%5===0?'#ffcdaa':'#ffe59a';a.globalAlpha=i>74&&i<84?.03:random()*.69+.16;
     a.lineWidth=1+random()*.7;a.beginPath();a.arc(256,256,138+i,0,turn);a.stroke()
    }
    const map=keep(new T.CanvasTexture(tex));map.colorSpace=T.SRGBColorSpace;
    mesh(disk,new T.PlaneGeometry(4.58,4.58),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide}))
   }
   return {node,sphere}
  }
  const planets=[planet3d(25,229,136,true),planet3d(887,311,51,false),planet3d(817,343,14,false)];
  function meteor(i){
   let geom=new T.IcosahedronGeometry(1,i<3?11:fast?5:3),p=geom.attributes.position,colors=[];
   for(let n=0;n<p.count;n++){
    let u=p.getX(n),v=p.getY(n),w=p.getZ(n);
    const ridge=sin(u*4+i)*cos(w*6-v*5)+.53*sin(w*11+u*10)*cos(v*12+i);
    const h=1+ridge*.146+.06*sin(w*28+v*15+u*12)+.035*cos(v*71-u*11+w*37);
    p.setXYZ(n,u*h*1.07,v*h*.89,w*h);
    let lum=(.32+h*.68)*(.67+random()*.42),hot=i<3&&ridge<-.48;
    colors.push(hot?.97:lum*.19,hot?.12:lum*.14,hot?.02:lum*.24)
   }
   geom.computeVertexNormals();geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   const m=mesh(group(scene),geom,new T.MeshPhongMaterial({vertexColors:true,flatShading:true,specular:0x43324e,shininess:8,map:grain,bumpMap:grain,bumpScale:.51}));
   if(i<3){
    for(let j=0;j<8;j++){
     let p=mesh(m.parent,new T.IcosahedronGeometry(.046+random()*.071,0),j%3?'#675470':'!#ff9731');
     p.position.set(1.32*sin(j),1.2*cos(j),random()-.5)
    }
    flare(m.parent,0,0,-.55,3.8,3.8,'#fe5621')
   }
   return m.parent
  }
  const rocks=Array.from({length:3},(_,i)=>meteor(i)),decor=drift.map((_,i)=>meteor(i+3));
  function arch(i){
   let col=rings[i],outer=group(scene),bearing=group(outer),inner=group(outer);
   ring(bearing,0,0,0,1,.117,'#474470',64);
   ring(inner,0,0,.017,.901,.036,'!'+col,65);
   ring(inner,0,0,.03,.844,.011,'!#e5ffff',66);
   ring(bearing,0,0,.052,1.119,.012,'!'+col,72);
   for(let j=0;j<12;j++){
    let p=group(bearing);p.rotation.z=turn*j/12;
    const height=j%3===0?.34:.22;
    box(p,0,1,.063,.265,height,.24,'#77799f');
    box(p,0,1,.188,.208,height*.7,.06,'#242d54');
    box(p,0,1,.223,.142,.047,.026,'!'+col);
    if(j%3===0){
     box(p,0,1.205,0,.123,.17,.2,'#b5d7df');
     flare(p,0,1.18,.18,.85,.85,col)
    }
   }
   bake(bearing);
   for(let j=0;j<5;j++){
    let g=group(inner);g.rotation.z=turn*j/5;
    let band=mesh(g,new T.TorusGeometry(.71,.012,4,20,.79), '!'+col);band.position.z=-.1
   }
   const portal=mesh(outer,new T.CircleGeometry(.915,64),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{stamp:{value:0},tone:{value:new T.Color(col)}},
    vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform float stamp;uniform vec3 tone;
     void main(){float r=length(v);float a=atan(v.y,v.x);float b=sin(7.*a+32.*r-stamp*5.+sin(6.*a+r*7.+stamp*2.));
      vec3 g=vec3(.004,.006,.04)+tone*(pow(r,3.)*(.57+.28*b)+.14*pow(max(0.,b),6.));
      gl_FragColor=vec4(g,.79+.23*r);
      #include <colorspace_fragment>
     }`
   }),0,0,-.16);
   return {outer,bearing,inner,portal}
  }
  const portals=rings.map((_,i)=>arch(i));
  let glider=group(scene),jets=[];
  // Twin vector engines, swept winglets, intake vanes and a raised canopy.
  const silver='#cde1ee',ink='#11204a',orange='#ff5c13';
  slab(glider,[-7,44,-12,-12,-8,-31,8,-31,12,-12,7,44,0,68],-1,11,ink,2);
  slab(glider,[-5,48,-9,1,0,-8,9,1,5,48,0,70],5,7,silver,1.2);
  slab(glider,[-1,21,-2,47,0,69,2,47,1,21],9,1.4,orange);
  for(let side of [-1,1]){
   let wing=group(glider);
   // Reflection is explicit on the outline, keeping face winding and highlights correct.
   let swept=(coords,z,d,color,b=.56)=>slab(wing,coords.map((v,i)=>i%2?v:side*v),z,d,color,b);
   swept([5,28,24,13,39,-4,98,-30,94,-36,65,-32,61,-23,25,-24,5,-19],-2,6,ink);
   swept([8,29,21,18,39,-2,95,-31,65,-27,40,-19,11,-22],2,3.6,silver);
   swept([17,15,42,-7,65,-19,58,-20,36,-14,17,-7],4,1,orange);
   swept([50,-13,88,-29,68,-26],4,1.4,ink);
   swept([15,21,26,16,33,-6,27,-34,10,-25],6,6,orange,1.2);
   swept([17,24,22,17,28,-7,21,-26,14,-22,11,4],9,3.2,silver);
   swept([11,-6,14,-9,19,-30,15,-33],12,2,ink);
   let tail=group(wing,side*26,-22,6);tail.rotation.y=side*.55;
   const fin=slab(tail,[0,15,3,9,3,-12,0,-15],6,13,ink,.93);
   box(tail,1,-4,14,3,17,1.7,orange);
   let engine=group(glider,side*25,-17,-1);engine.rotation.x=PI/2;
   tube(engine,0,0,0,9,34,ink,11);tube(engine,0,0,9,11,4,'#8da4bd');
   for(let j=0;j<3;j++)ring(engine,0,0,11+j*2,10.7,.85,'#414c6b');
   tube(engine,0,0,19,10,6,'#293654',8.5);
   ring(engine,0,0,22,7.2,1,'!#75fcff');
   let jet=group(engine,0,0,22);
   tube(jet,0,0,19,6.3,38,'!#22bdff',.01);tube(jet,0,0,9.5,6.8,20,'!#e3fffc',.1);
   flare(jet,0,0,5,60,60,'#00edff');jets.push(jet);
   for(let j=0;j<3;j++){
    swept([21+j*3,-5-j,30+j*3,-11-j,30+j*3,-13-j,21+j*3,-7-j],8.2,.27,'#536c85',.061)
   }
   for(let j=0;j<5;j++)tube(wing,side*(47+j*6),-13-j*3,4.8,.78,.95,'#ff7f12',.7,7);
   for(let j=0;j<6;j++)box(wing,side*21,8-j*3.25,11,4.8,1.55,.8,'#2d3f6e');
   box(wing,side*41,-16,-1,3,21,3,'#314164');
   let tip=group(wing,side*83,-25,1);tip.rotation.y=side*.33;
   box(tip,0,0,2,4,14,7,'#29324e');box(tip,0,1,6,3,9,1,'!#00ffff');
   let lance=group(wing,side*48,-17,-3);lance.rotation.x=PI/2;
   tube(lance,0,0,0,2.2,29,ink,2.9);tube(lance,0,0,-17,1.3,18,'#bec9d7');
   for(let k=0;k<10;k++){
    const v=group(engine);v.rotation.z=k*turn/10;
    box(v,0,8.4,18,3.3,2.9,8,k%2?'#465470':'#586e89')
   }
   flare(jet,0,0,32,20,65,'#17beff');flare(jet,0,0,12,35,35,'#bbfeff');
   for(let j=0;j<3;j++)box(wing,side*(43+4*j),-14-j*2,4.8,2,5,1.2,ink);
   flare(wing,side*91,-31,2,19,20,side===1?'#fc5d38':'#00ebff');
  }
  ball(glider,0,9,10,10,24,8,ink,24);
  ball(glider,0,11,12,8.2,19,8,new T.MeshPhongMaterial({color:0x126ce3,specular:0xd3fffe,shininess:8}),28);
  slab(glider,[-6,-1,-9,-26,0,-34,9,-26,6,-1],9,7,silver,1);
  for(let j=0;j<5;j++)box(glider,0,-8-j*4,13,11-j*.76,2.3,1.2,j===4?'!#00ffff':ink);
  for(let j=0;j<3;j++){
   let a=ring(glider,0,23-10*j,13,8+.33*j,.8,'#273a59',28);
   a.rotation.x=PI/2;a.scale.y=.79
  }
  box(glider,0,-28,10,12,5,6,'#172048');box(glider,0,-31,10,10,2,2,'!#5effff');
  for(let d of [-1,1]){
   let tail=group(glider,d*25,-23,10);tail.rotation.y=.37*d;
   slab(tail,[-1.4,-11,-1.4,14,1.7,14,1.7,-11],8,9,'#74849e',.37);
   box(tail,0,-4,13.5,4,13,2,'#ff631c');
   box(tail,0,-10,10,3,5,6,'#232e46')
  }
  bake(glider);
  let bubble=group(scene);
  mesh(bubble,new T.IcosahedronGeometry(1,2),new T.MeshBasicMaterial({color:0x8ff8ff,transparent:true,opacity:.24,wireframe:true,depthWrite:false}));
  mesh(bubble,new T.SphereGeometry(1,32,24),new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 n;void main(){gl_FragColor=vec4(.21,.91,1.,.08+.79*pow(1.-abs(n.z),3.));}`
  }));
  return (list,gates)=>{
   // Match the ship's bank, then coast back to a level horizon.
   breeze.material.uniforms.distance.value=travel*2430+warp*670;
   const bank=-lean*.089;
   camera.rotation.z=bank;
   breeze.position.x=-(x-cx)*.16;
   stream.position.z=(travel*3500+warp*910)%1340;
   stream.position.x=-(x-cx)*.24;
   stream.rotation.z=.057*t;
   for(let j=0;j<planets.length;j++){
    let p=planets[j];p.sphere.material.uniforms.clock.value=t;
    
    p.node.rotation.z=.36+.022*sin(t*.4+j);p.node.position.y+=(sin(t*.61+j)-sin((p.lastTime??t)*.61+j))*21;p.lastTime=t
   }
   for(let j=0;j<drift.length;j++){
    let o=drift[j],node=decor[j],z=(o.z+travel*.91)%1,sc=.18+z*z*1.22;
    place(node,cx+o.dx*sc-(x-cx)*.08,cy+o.dy*sc,o.r*sc,1190-950*z);node.rotation.set(t*.31,j+t*.41,t*.15+j)
   }
   portals.forEach((g,i)=>{
    let {xx,yy,r}=gates[i];
    place(g.outer,xx,yy,r,900-724*travel);
    g.outer.lookAt(0,0,0);g.inner.rotation.z=t*1.31;g.bearing.rotation.z=-t*.34;
    g.portal.material.uniforms.stamp.value=t
   });
   rocks.forEach(m=>m.visible=false);
   let count=0;
   for(let p of list)if(!p.o.gem&&count<rocks.length){
    let m=rocks[count++];m.visible=true;
    place(m,p.xx,p.yy,p.r,160+max(0,p.o.at-travel)*578);m.rotation.set(t,p.o.spin+t*1.4,t*.46)
   }
   let scale=(1-warp*.97)*1.32;
   place(glider,viewX(x),y,scale,132+warp*32);
   glider.lookAt(0,0,0);glider.rotateX(-1.19+sin(t*3)*.053+vy*.00064);
   glider.rotateY(-lean*.93);glider.rotateZ(-lean*.24);
   jets.forEach((n,j)=>n.scale.z=1.32+sin(t*35+j)*.18+boost*.72);
   bubble.visible=shield>0;
   if(bubble.visible){
    place(bubble,viewX(x),y,136+4*sin(t*7),132);bubble.rotation.y=t*.73
   }
  }
 }
 let stage,assigned;
 const viewX=(v)=>v-(stage?(x-cx)*.285:0);
 function gates(){
  const h=travel**3.8,xx=250+58*h;
  return rings.map((col,i)=>({col,xx:viewX(cx+(i-1)*xx),yy:cy+h*206,r:55+h*66}))
 }
 function particles(px,py,color,count){
  for(let i=0;i<count;i++){
   const a=Math.random()*turn,v=40+Math.random()*235;
   pulses.push({x:px,y:py,vx:v*cos(a),vy:v*sin(a),color,f:1,s:1.3+Math.random()*1.5})
  }
 }
 function objects(){
  let list=[];
  for(const o of stuff){
   let d=o.at-travel;
   if(o.gone||d>.38||d<-.118)continue;
   const k=1/(1+5.1*d),proximity=clamp((.38-d)*6,.14,1);
   list.push({o,xx:viewX(cx+(o.lane-1)*308*k),yy:cy+(206+o.hi)*k,r:(o.gem?29:52)*k*proximity,k})
  }
  return list.reverse()
 }
 function press(key){
  if(api.demo||done||warp)return;
  if(key==='action'){arm();return}
  if(key==='left'||key==='right'){lane=clamp(lane+(key==='left'?-1:1),0,2);hold=.32}
 }
 function tap(xx,yy){
  if(api.demo||done||warp)return;
  if(xx<184&&yy>456)arm();else{lane=clamp(Math.round((xx-viewX(cx))/280)+1,0,2);hold=0}
 }
 function arm(){
  if(recharge>0)return;
  shield=1.54;recharge=2.8;particles(x,y,'#68ffff',19)
 }
 function update(dt){
  if(done)return;
  t+=dt;shield=max(0,shield-dt);recharge=max(0,recharge-dt);
  slow=max(0,slow-dt);shake=max(0,shake-dt*18);boost=max(0,boost-dt*3.5);
  pulses=pulses.filter(p=>{p.f-=p.s*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;return p.f>0});
  if(warp>0){
   warp=min(1,warp+dt*2.37);
   x=mix(x,cx+308*(assigned-1),dt*12);y=mix(y,394,dt*12);
   if(warp>=1){done=true;api.answer(assigned)}return
  }
  let steer=Number(api.held.has('right'))-Number(api.held.has('left'));
  hold-=dt;
  if(api.demo){
   let l=api.q.correct===0?2:0;
   lane=travel<.121?1:travel<.49?l:travel<.66?1:api.q.correct;
   if(travel>.421&&travel<.46)arm()
  }else if(steer&&hold<=0){lane=clamp(lane+steer,0,2);hold=.33}
  let lift=travel>.87||api.demo?0:Number(api.held.has('down'))-Number(api.held.has('up'));
  // Critically damped lateral flight with roll, then level out for docking.
  const targetX=cx+(lane-1)*308,targetY=394+lift*91+4*sin(t*4);
  vx+=((targetX-x)*200-vx*26)*dt;vy+=((targetY-y)*135-vy*22)*dt;
  x+=vx*dt;y+=vy*dt;lean=mix(lean,clamp(vx/1040,-1,1),min(1,dt*12));
  travel=min(1,travel+speed*dt*(slow>0?.41:1));
  for(const o of stuff){
   if(o.gone||travel<o.at)continue;
   if(travel-o.at>.042){o.gone=true;continue}
   const dist=hypot(cx+(o.lane-1)*308-x,394+o.hi-y);
   if(dist>(o.gem?76:85))continue;
   o.gone=true;
   if(o.gem||shield>0){
    particles(x,y,o.gem?'#ffdf56':'#68ffff',o.gem?19:31);
    boost=1;api.coin(1)
   }else{slow=.59;shake=7;particles(x,y,'#ff783c',29)}
  }
  if((clock+=dt)>.16){clock=0;api.report?.({lane,progress:travel})}
  if(travel>=1){
   assigned=clamp(Math.round((x-cx)/308)+1,0,2);
   warp=.001;particles(x,y,rings[assigned],43)
  }
 }
 function fallback(list,doors){
  for(const o of drift){
   let z=(o.z+travel*.91)%1,sc=.18+z*z*1.22;
   asteroid(o,cx+o.dx*sc,cy+o.dy*sc,o.r*sc,true)
  }
  for(const {xx,yy,r,col} of doors){
   c.save();c.translate(xx,yy);c.rotate(t*.53);c.scale(r,r);
   glow(0,0,1.4,col+'8c');dot(0,0,1,'#161151d6','#b3cae7',.21);
   dot(0,0,.93,null,col,.086);dot(0,0,.77,null,col,.019);
   for(let j=0;j<12;j++){
    c.rotate(turn/12);box(-.12,.90,.24,.22,.025,'#252355','#132342',.03);box(-.08,.98,.16,.05,.012,col)
   }
   c.restore()
  }
  for(const p of list)if(!p.o.gem)asteroid(p.o,p.xx,p.yy,p.r);
  c.save();c.translate(x,y);c.rotate(lean*.48);
  c.scale(1-warp*.94,1-warp*.94);
  if(shield)dot(0,0,99,'#19eeff30','#88ffff',4);
  for(let side of [-1,1]){
   c.save();c.scale(side,1);
   glow(25,32,53,'#05ddffbe');
   path([17,17,25,76+sin(t*29)*11,34,17],'#57edff');
   path([19,17,25,52+sin(t*29)*7,31,17],'#ffffff');
   path([0,-47,13,-24,29,-17,44,2,96,28,75,28,31,15,31,27,13,29,0,21],grad(-13,-44,33,12,'#fff','#9ddbff','#6187c9'),'#142756',3);
   path([15,-22,23,-19,38,6,88,24,20,14],'#ff7316');
   path([33,18,59,27,29,-9,24,-6],'#354573');
   box(13,14,23,16,4,'#193761','#212549',3);box(16,25,17,4,1,'#76feff');
   c.restore()
  }
  oval(0,-13,13,29,grad(0,-44,0,16,'#b3fffb','#2699f1','#1b2b74'),'#1a2156',4);
  c.restore()
 }
 function draw(){
  c.save();c.lineCap='round';c.lineJoin='round';
  if(shake)c.translate(shake*cos(t*65),shake*sin(t*77));
  c.save();c.translate(-(x-cx)*.043,2*sin(t));
  if(sky)c.drawImage(sky,-40,-12);else background();
  c.restore();
  for(const a of stars){
   let u=(a.seed+travel*1.72*a.speed+warp*.4)%1,h=38+u*u*610;
   let dx=cos(a.a),dy=sin(a.a),m=h-(6+12*boost+92*warp)*u;
   line([cx+dx*h,cy+dy*h,cx+dx*m,cy+dy*m],'#c7eeff88',.5+u*.92)
  }
  let list=objects(),doors=gates();
  if(!stage?.draw(c,list,doors))fallback(list,doors);
  for(const p of list)if(p.o.gem){
   const pickup=1-clamp(hypot(p.xx-viewX(x),p.yy-y)/63,0,1);
   c.globalAlpha=1-pickup*.84;
   star(p.xx,p.yy-62*pickup,p.r*(1-pickup*.51));c.globalAlpha=1
  }
  for(let p of pulses){
   c.globalAlpha=clamp(p.f*1.5,0,1);
   line([viewX(p.x),p.y,viewX(p.x)+p.vx*.06,p.y+p.vy*.06],p.color,1+p.f*2);
   sparkle(viewX(p.x),p.y,p.f*5,'#fff')
  }
  c.globalAlpha=1;
  if(slow>0){c.fillStyle='#ef2a3250';c.globalAlpha=slow*.8;c.fillRect(0,0,960,540);c.globalAlpha=1}
  if(warp>0)glow(viewX(x),y,90+warp*509,'#e7ffffdf');
  for(let i=0;i<3;i++){
   let {xx,yy,r,col}=doors[i],hot=lane===i;
   const v=yy-r*1.15-41;
   c.save();c.translate(clamp(xx,123,837),v);
   if(hot){glow(0,3,105,col+'88');path([-12,27,0,39,12,27],col)}
   box(-118,-25,236,50,15,grad(0,-25,0,25,'#292e68','#0b1036'),hot?'#fffff4':col,hot?3:2);
   dot(-95,0,15,col);text(i+1,-95,0,20,'#081336',24);
   text(api.q.options[i],13,0,29,'#ffffff',188);
   c.restore()
  }
  box(17,473,150,49,14,'#10143cd9','#5ce9ff',1.6);
  path([30,484,41,481,52,484,51,500,41,508,31,500],shield?'#48ecff':'#233a65','#6bf3ff',2);
  text(shield>0?'Щит включён':recharge>0?'Щит · '+Math.ceil(recharge)+' с':'Щит',107,494,17,'#dcfaff',99);
  box(62,507,92*(1-recharge/2.8),4,2,'#5cf6ff');
  box(784,474,156,48,14,'#10143cd9','#5171bd',1.4);
  text(Math.ceil((1-travel)*1270)+' м',862,497,22,'#fff',129);
  c.restore()
 }
 reset();
 stage=window.ArcStudio?.(model3d,'space',api.ctx);
 if(stage)reset();
 return {draw,update,next:reset,press,tap,destroy(){stage?.destroy()}}
};
})();
