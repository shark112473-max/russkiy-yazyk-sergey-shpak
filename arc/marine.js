/* Объёмные сцены двух аркад. Симуляция, ввод и проверка ответов общие с sea.js. */
(()=>{
'use strict';
const {PI,sin,cos,abs,min,max,pow}=Math,TAU=PI*2;
const clamp=x=>min(1,max(0,x)),ease=t=>(t=clamp(t),t*t*(3-2*t)),mix=(a,b,w)=>a+(b-a)*w;
function ocean3D(api,evolution){
 const T=window.THREE;
 if(!T||!document.createElement)return;
 const canvas=document.createElement('canvas');
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 const ctx=api.ctx,W=960,H=540,waterline=evolution?85:157,distance=1320;
 const density=api.demo?1:2;
 renderer.setSize(W*density,H*density,false);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(360/PI*Math.atan(H*.5/distance),W/H,2,2650);
 camera.position.z=distance;
 const V=(x,y,z=0)=>new T.Vector3(x,y,z),white='#fffeff',navy='#182145';
 let seed=evolution?873:6712;
 function rng(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 const key=new T.DirectionalLight(0xfff5ce,2.18);
 key.position.set(-150,570,580);
 const rim=new T.DirectionalLight(0x90f9ff,2.65);
 rim.position.set(200,180,-480);
 const hemi=new T.HemisphereLight(0xfff4ff,0x99c2ff,1.66);
 scene.add(key,rim,hemi);
 const sphereGeo=new T.SphereGeometry(1,16,12),smoothGeo=new T.SphereGeometry(1,32,24),
  pebbleGeo=new T.IcosahedronGeometry(1,0),stoneGeo=new T.IcosahedronGeometry(1,2),
  boxGeo=new T.BoxGeometry(1,1,1),cylGeo=new T.CylinderGeometry(1,1,1,12),
  bright=new T.MeshPhongMaterial({vertexColors:true,shininess:48,specular:0x403345}),
  matte=new T.MeshLambertMaterial({vertexColors:true});
 const tempMaterial=new T.MeshBasicMaterial();
 const dispose=new Set([sphereGeo,smoothGeo,pebbleGeo,stoneGeo,boxGeo,cylGeo,bright,matte,tempMaterial]);
 function newGeo(geo){dispose.add(geo);return geo}
 function group(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
 }
 function place(o,x,y,z=0,s=1){
  const k=1-z/distance;
  o.position.set((x-W/2)*k,(H/2-y)*k,z);
  o.scale.setScalar(s*k);
  return o
 }
 function piece(parent,geo,color,x,y,z,a=1,b=1,d=1,rz=0){
  const mesh=new T.Mesh(geo,tempMaterial);
  mesh.userData.tint=new T.Color(color);
  mesh.position.set(x,y,z);mesh.scale.set(a,b,d);mesh.rotation.z=rz;
  parent.add(mesh);return mesh
 }
 const ell=(p,...args)=>piece(p,sphereGeo,...args),ball=(p,...args)=>piece(p,smoothGeo,...args),
  box=(p,...args)=>piece(p,boxGeo,...args),rock=(p,...args)=>piece(p,stoneGeo,...args),
  shard=(p,...args)=>piece(p,pebbleGeo,...args);
 function cyl(p,color,x,y,z,top,base,height,sides=12){
  if(top===base&&sides===12)return piece(p,cylGeo,color,x,y,z,top,height,top);
  return piece(p,newGeo(new T.CylinderGeometry(top,base,height,sides)),color,x,y,z)
 }
 function ring(p,color,x,y,z,r,tube){
  return piece(p,newGeo(new T.TorusGeometry(r,tube,8,24)),color,x,y,z)
 }
 function pipe(p,color,a,b,r){
  const u=V(...a),v=V(...b),d=v.clone().sub(u),m=u.add(v).multiplyScalar(.5);
  const o=piece(p,cylGeo,color,m.x,m.y,m.z,r,d.length(),r);
  o.quaternion.setFromUnitVectors(V(0,1),d.normalize());return o
 }
 function curve(p,color,points,r){
  const path=new T.CatmullRomCurve3(points.map(a=>V(...a)));
  return piece(p,newGeo(new T.TubeGeometry(path,18,r,6,false)),color,0,0,0)
 }
 function slab(p,color,pts,z,depth,round=1){
  const shape=new T.Shape(pts.map(a=>new T.Vector2(a[0],a[1])));
  return piece(p,newGeo(new T.ExtrudeGeometry(shape,{depth,bevelThickness:round,bevelSize:round,bevelSegments:2,bevelEnabled:!!round})),color,0,0,z-depth/2)
 }
 // Сводим неподвижные детали каждой модели в одну геометрию.
 function bake(root,mat=bright){
  const positions=[],normals=[],colors=[],indices=[],v=V(0,0),matrix=new T.Matrix4(),normal=new T.Matrix3();
  root.updateWorldMatrix(true,true);
  const inverse=root.matrixWorld.clone().invert();
  root.traverse(o=>{
   if(!o.isMesh)return;
   const {position:p,normal:n,color:vc}=o.geometry.attributes,base=positions.length/3,ix=o.geometry.index;
   matrix.multiplyMatrices(inverse,o.matrixWorld);normal.getNormalMatrix(matrix);
   const tint=o.userData.tint;
   for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).applyMatrix4(matrix);positions.push(v.x,v.y,v.z);
    v.fromBufferAttribute(n,i).applyNormalMatrix(normal);normals.push(v.x,v.y,v.z);
    if(vc)colors.push(vc.getX(i),vc.getY(i),vc.getZ(i));
    else colors.push(tint.r,tint.g,tint.b)
   }
   if(ix){for(let i=0;i<ix.count;i++)indices.push(base+ix.getX(i))}
   else for(let i=0;i<p.count;i++)indices.push(base+i)
  });
  root.clear();
  const geometry=newGeo(new T.BufferGeometry());
  for(const [key,arr] of [['position',positions],['normal',normals],['color',colors]])geometry.setAttribute(key,new T.Float32BufferAttribute(arr,3));
  geometry.setIndex(indices);
  const mesh=new T.Mesh(geometry,mat);
  root.add(mesh);return root
 }
 const uniforms={clock:{value:0},sea:{value:waterline/H},gold:{value:evolution?.78:.21},boss:{value:0}};
 const shaderVS='varying vec2 pos; void main(){pos=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
 function plane(parent,x,y,z,width,height,fragment){
  const mat=new T.ShaderMaterial({uniforms,vertexShader:shaderVS,fragmentShader:
   'uniform float clock,sea,gold,boss; varying vec2 pos; '+fragment});
  dispose.add(mat);
  const mesh=new T.Mesh(newGeo(new T.PlaneGeometry(width,height)),mat);
  parent.add(mesh);return place(mesh,x,y,z)
 }
 plane(scene,480,270,-1030,974,548,`
  void main(){
   vec2 p=vec2(pos.x,1.0-pos.y);
   float t=clock*0.7;
   float wave=sin(p.x*27.+t*1.5)*.003+cos(p.x*65.-t*1.4)*.002;
   float z=(p.y-sea-wave)/(1.-sea);
   vec3 sky=mix(gold>.5 ? vec3(.36,.29,.84) : vec3(.22,.55,.96),vec3(1.,.59,.55),smoothstep(.0,.62,p.y/sea));
   sky=mix(sky,vec3(1.,.91,.48),smoothstep(.52,1.,p.y/sea));
   float dist=length((p-vec2(gold,sea-.078))*vec2(1.78,1.));
   sky+=vec3(.74,.55,.25)*exp(-dist*7.);
   sky=mix(vec3(1.,1.,.82),sky,smoothstep(.089,.093,dist));
   vec3 abyss=gold>.5 ? vec3(.066,.048,.255) : vec3(.035,.124,.32);
   vec3 water=mix(vec3(.016,.76,.88),gold>.5 ? vec3(.05,.31,.73) : vec3(.025,.4,.76),smoothstep(.0,.67,z));
   water=mix(water,abyss,smoothstep(.27,1.,z));
   water+=vec3(.26,.27,.13)*exp(-7.*max(z,0.));
   float u=(p.x-gold)*1.7/(1.+z*.66)+z*.105;
   float rays=sin(u*23.+sin(u*8.+t)*1.3)+.42*sin(91.*u+t*.6)+.25*sin(191.*u-t*1.1);
   water+=vec3(.18,.23,.16)*smoothstep(.03,1.67,rays)*pow(1.-clamp(z,0.,1.),1.1);
   float grid=sin(43.*p.x+3.*sin(31.*p.y+.8*t)+t)+cos(67.*p.y+2.*sin(23.*p.x+t*1.7))+sin(84.*p.x-25.*p.y+t*.74);
   water+=vec3(.16,.24,.19)*pow(max(0.,1.-abs(grid)*1.5),2.)*exp(-9.*max(z,.0));
   water+=vec3(.36,.35,.23)*boss*max(0.,1.-length((p-vec2(.52,.43))*vec2(1.9,1.33)));
   water*=.87+.13*sin(p.x*3.14159);
   gl_FragColor=vec4(z<0.?sky:water,1.);
  }`);
 plane(scene,480,waterline-5,-337,988,31,`
  void main(){
   float x=pos.x,t=clock;
   float y=pos.y+.042*sin(67.*x+t)+.057*cos(33.*x-2.*t);
   if(y>.91||y<.085)discard;
   float bands=sin(21.*y+4.*sin(39.*x+t)+t)+cos(42.*x-4.*y-t)+cos(y*32.+sin(12.*x));
   vec3 shore=mix(vec3(.09,.85,.86),vec3(.1,.45,.76),smoothstep(.0,1.,y));
   shore+=vec3(.98,.84,.42)*exp(-abs(x-gold)*14.)*(.55+.17*bands);
   shore+=vec3(.77,.93,.96)*(smoothstep(1.73,2.41,bands)+(1.-smoothstep(.09,.21,y))+smoothstep(.85,.96,y)*.45);
   gl_FragColor=vec4(shore,1.);
  }`);

 // Процедурные материалы. Шаг текстур задан в координатах самой модели,
 // поэтому чешуя и рисунок не смещаются при разворотах и увеличении рыб.
 const visibleSurface=(name,code,source=bright)=>{
  const mat=source.clone();
  mat.customProgramCacheKey=()=>name;
  mat.onBeforeCompile=s=>{
   s.uniforms.flow=uniforms.clock;
   s.vertexShader=s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 marinePos;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nmarinePos=position;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
    varying vec3 marinePos;
    uniform float flow;
    float marineHash(vec2 p){
     vec3 f=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
     f+=dot(f,f.yzx+19.19);
     return fract((f.x+f.y)*f.z);
    }
    float nsea(vec2 p){
     vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
     return mix(mix(marineHash(i),marineHash(i+vec2(1.,0.)),f.x),
                mix(marineHash(i+vec2(0.,1.)),marineHash(i+1.),f.x),f.y);
    }
    float ripple(vec2 p){
     float t=flow*.57;
     vec2 q=p+.45*vec2(sin(p.y+t),cos(p.x-.6*t));
     float s=.53*sin(q.x+1.5*q.y+t)+.56*cos(q.x*1.15-.6*q.y-.5*t)+.21*sin(q.y*2.7+t*.5);
     return pow(max(0.,1.-abs(s)*3.),2.);
    }
   `).replace('#include <color_fragment>', '#include <color_fragment>\n'+code+'\n')
  };
  dispose.add(mat);return mat
 };
 const coastMat=visibleSurface('shore',`
  vec2 mv=marinePos.xy+.21*marinePos.z;
  float rough=.62*nsea(mv*.065)+.28*nsea(mv*.22)+.1*nsea(mv*.72);
  diffuseColor.rgb*=.77+.37*rough;
  diffuseColor.rgb+=vec3(.15,.045,.011)*pow(smoothstep(-8.,135.,marinePos.y),2.);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.64,.18,.35),.19*(1.-smoothstep(-74.,-21.,marinePos.z)));
 `,matte);
 const reefMat=visibleSurface('reef',`
  vec2 mv=marinePos.xy+.61*marinePos.z;
  float grit=nsea(mv*.75),soft=nsea(mv*.048),mid=nsea(mv*.19);
  float strata=smoothstep(.72,.89,abs(sin(mv.y*.34+soft*6.+mid*.68)));
  float glints=ripple(mv*.081);
  diffuseColor.rgb*=.72+.32*soft+.23*mid+.23*grit-.075*strata;
  diffuseColor.rgb+=vec3(.2,.33,.39)*glints*(.17+.44*soft);
  diffuseColor.rgb*=.94+.16*sin(mv.x*.048+1.5*sin(flow*.37+mv.y*.041));
  float deep=1.-smoothstep(-44.,80.,marinePos.z);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.05,.21),.48*deep);
  diffuseColor.rgb+=vec3(.08,.05,.025)*smoothstep(.83,.91,grit);
 `,matte);
 const paint=visibleSurface('paint',`
  vec2 mv=marinePos.xy+.42*marinePos.z;
  float scratches=pow(nsea(vec2(mv.x*.19,mv.y*1.15)),5.);
  diffuseColor.rgb*=.86+.18*nsea(mv*1.4)+.19*scratches;
  diffuseColor.rgb+=vec3(.045,.054,.073)*ripple(.12*mv);
 `);
 function paintFish(i){
  const pattern=[
   `float q=min(abs(x+15.-.12*y+2.7*sin(.10*y)),abs(x-8.+.16*y-2.6*cos(.1*y)));
     pigment=mix(pigment,vec3(.59,.029,.014),1.-smoothstep(6.4,7.2,q));
     pigment=mix(pigment,vec3(1.,.94,.79),1.-smoothstep(5.2,5.9,q));`,
   `vec2 even=vec2((x+3.)/15.,y/16.);
     even.x+=.5*mod(floor(even.y),2.);
     float dist=length(fract(even)-.5);
     pigment=mix(pigment,vec3(1.,.65,.07),smoothstep(-10.,4.,y)*(1.-smoothstep(9.,19.,x))*(1.-smoothstep(.2,.26,dist)));`,
   `float dx=abs(mod(x-.18*y+2.,14.)-7.);
     float edge=1.-smoothstep(.3,1.1,dx-.16*y);
     pigment=mix(pigment,mark,edge*smoothstep(.0,7.,y)*(1.-smoothstep(18.,22.,x-.18*y)));`
  ];
  const cols=palettes[i].map(col=>new T.Color(col).toArray().map(v=>v.toFixed(4)).join(','));
  return visibleSurface('scale-pattern-'+i,`
   float x=marinePos.x,y=marinePos.y,z=abs(marinePos.z);
   vec3 mark=vec3(${cols[4]});
   vec3 pigment=mix(vec3(${cols[1]}),vec3(${cols[0]}),smoothstep(-1.,27.,y));
   pigment=mix(pigment,vec3(${cols[2]}),1.-smoothstep(-20.,-4.,y));
   ${pattern[min(i,2)]}
   ${i===3?'pigment=mix(pigment,vec3(1.,.934,.74),1.-smoothstep(-6.,-4.,y+.11*x));':''}
   vec2 unit=vec2((x-.09*y)/6.4,(y-.085*x)/5.);
   float arc=.34*cos(6.283185*unit.y);
   unit.x+=.5*mod(floor(unit.y),2.)+.075*cos(2.*unit.y);
   vec2 cell=fract(unit+vec2(.18*arc,0.));
   float line=abs(cell.x-.54-.25*arc);
   float scales=(1.-smoothstep(7.,25.,x))*smoothstep(-31.,-8.,y)*smoothstep(1.,12.,z);
   float salt=marineHash(floor(unit));
   float facet=(1.-smoothstep(.12,.46,abs(cell.y-.5)));
   float seam=(1.-smoothstep(.019,.099,line))*facet;
   float highlight=(1.-smoothstep(.0,.072,abs(cell.x-.62-.25*arc)))*facet;
   pigment*=1.+scales*(salt*.18-.095-.32*seam);
   pigment+=vec3(.21,.22,.21)*scales*highlight*(.5+salt);
   pigment+=vec3(.22,.24,.2)*ripple(vec2(x,y)*.19+z*.055)*smoothstep(-8.,24.,y);
   pigment+=vec3(.08,.09,.095)*scales*pow(salt,7.);
   diffuseColor.rgb=pigment;
  `)
 }


 const coast=place(group(scene),480,waterline,-663),reef=place(group(scene),480,540,-428);
 function palm(p,x,y,s,angle){
  const g=group(p,x,y,15);g.rotation.z=angle;g.scale.setScalar(s);
  for(let i=0;i<8;i++){
   cyl(g,i%2?'#9d5246':'#b46e4e',i*1.8*Math.sin(i*.14),i*9,0,4-i*.18,5-i*.2,9.5,7)
  }
  for(let i=0;i<10;i++){
   const a=i*TAU/10,b=group(g,11,65,0);b.rotation.y=a;
   const color=['#137856','#00a782','#078ca2','#55bf68'][i%4];
   b.rotation.z=.3*sin(i*4);
   shard(b,color,15,8,0,25,4.3,9,.18);
   shard(b,color,37,4,0,18,4.5,7,-.53);
   shard(b,color,47,-3,0,9,3,5,-.88)
  }
  for(let i=0;i<4;i++)rock(g,'#763944',12+4*cos(i*1.7),62,6*sin(i*1.7),5,5,5)
 }
 for(let i=0;i<10;i++){
  const x=-510+i*116,y=rng()*32;
  for(let j=0;j<3;j++)rock(coast,i%2?'#855fb7':'#7e6bbc',x+j*26,19+y*.11,-80,65+j*10,49+y-j*9,37,rng()*.5-.25)
 }
 for(let i=0;i<6;i++){
  const x=(i*217)%1130-575,y=waterline*(.64+rng()*.44);
  for(let k=-3;k<=3;k++){
   const w=abs(k);
   ell(coast,'#ffd4be',x+k*20,y-4,-20,34,5+rng()*7,13);
   ell(coast,'#fff9e0',x+k*18,y+3+rng()*5,-3,19+rng()*17,4+(3-w)*rng()*7,15)
  }
 }
 for(let k of [-1,1]){
  for(let i=0;i<14;i++){
   const x=k*(310+i*15),y=(i*1.3+16)*rng();
   rock(coast,i%2?'#594280':'#45578f',x,7+y*.3,0,40,19+y,24,rng()*.6);
   rock(coast,i%3?'#19756c':'#77aa49',x,21+y,3,22,9+rng()*12,15)
  }
 }
 if(!evolution){
  palm(coast,391,30,1.12,.19);palm(coast,427,39,1.29,-.2);palm(coast,302,23,.74,-.26);
  palm(coast,-458,37,.98,-.1);
  const light=group(coast,-355,20,11);
  for(let k=0;k<5;k++)cyl(light,k%2?'#fff2d8':'#ff5141',0,8+k*15,0,18-k*1.7,20-k*1.7,15,12);
  cyl(light,'#344368',0,78,0,15,15,7);
  cyl(light,'#ffda39',0,88,0,10,10,15);
  cyl(light,'#ec3938',0,101,0,0,16,15);
  for(let i=-1;i<=1;i++)pipe(light,'#334265',[i*8,79,7],[i*8,97,7],1);
  for(let i=0;i<3;i++)box(light,navy,0,18+i*21,18-i*2.55,6,9,2)
 }
 bake(coast,coastMat);
 const shore=coast.children[0].geometry.attributes.position;
 for(let i=0;i<shore.count;i++)if(shore.getY(i)<13)shore.setY(i,13);
 const gulls=[];
 for(let k=0;k<5;k++){
  const g=group(scene),wing=[];
  for(let j of [-1,1]){
   const a=group(g);curve(a,'#613b78',[[0,0,0],[j*5,5,0],[j*12,6,1]],1.2);
   wing.push(bake(a,matte))
  }
  gulls.push({g,wing})
 }
 function coral(p,x,y,z,s,color){
  const g=group(p,x,y,z);g.scale.setScalar(s);
  const twig=(a,b,r)=>{pipe(g,color,a,b,r);shard(g,'#ffb788',...b,r*1.3,r*1.3,r*1.3)};
  twig([0,-4,0],[0,42,0],5);
  twig([0,42,0],[4,69,2],4);
  for(let k of [-1,1])for(let i=0;i<2;i++){
   const v=11+i*21+(k===1?6:0),w=28-i*9;
   twig([0,v,0],[k*w,v+17,5],4.4-i);
   twig([k*w,v+17,5],[k*(w+3),v+32,4],3.7-i);
   twig([k*w,v+17,5],[k*(w+16),v+26,8],2.8-i*.5)
  }
 }
 for(let i=0;i<24;i++){
  const x=i*45-533,a=x/528;
  const h=rng()*65+34+95*a*a;
  rock(reef,evolution?'#324293':'#175a99',x,0,-55,38+rng()*40,h,45,rng()-.45);
  if(i%3===0)coral(reef,x+14*sin(i),h*.49,-24,.34+.42*rng(),'#298ca0')
 }
 for(let k=-3;k<=3;k++){
  const y=k===0?0:11;
  ell(reef,evolution?'#6556ae':'#f3a674',k*207,-59,55,231,99,85,k*.023)
 }
 for(let i=0;i<60;i++){
  const x=-510+rng()*1020,r=rng()*9+3;
  shard(reef,['#875b92','#634a8a','#533a7c','#b36d93'][i%4],x,rng()*30,98,r,r*.48,r*.64,rng())
 }
 for(let side of [-1,1]){
  for(let i=0;i<5;i++){
   const x=side*(294+i*49),z=52+rng()*20;
   rock(reef,i%2?'#504490':'#38378a',x,11,z,40+rng()*35,41+rng()*38,48,rng()-.5);
   coral(reef,x,21+i*5,z+21,.65+i*.3,['#cc429c','#fa7c42','#f7467f','#5fbfd7','#fe4e71'][i]);
   for(let j=-1;j<=1;j++){
    const anem=cyl(reef,j%2?'#8c51db':'#eb83cb',x+j*15,19+rng()*9,z+61,9,6,24+15*rng(),9);
    anem.rotation.z=-.35*j;
    ell(reef,'#452575',anem.position.x-j*4,anem.position.y+15,z+68,7,2.7,5,-.31*j)
   }
  }
 }
 const chest=group(reef,129,51,87);
 chest.rotation.set(.17,-.35,.11);
 box(chest,'#943f27',0,12,0,63,31,35);
 cyl(chest,'#873022',0,28,0,19,19,62).rotation.z=PI/2;
 for(const x of [-25,23]){
  box(chest,'#ffbb29',x,15,0,6,35,38);
  cyl(chest,'#ffcc27',x,28,0,20,20,6).rotation.z=PI/2
 }
 box(chest,'#ffbe1b',0,24,19,64,5,4);box(chest,'#fff044',0,20,23,12,15,5);ell(chest,navy,0,21,26,2.3,3,1);
 for(let i=0;i<19;i++){
  const t=cyl(reef,'#ffc028',130+rng()*94,27+rng()*12,122,7,7,3);t.rotation.x=rng()*.7
 }
 for(let j=0;j<3;j++){
  const x=-140+j*255,y=45+j*4,color=j===1?'#ea6992':'#ff5124';
  for(let i=0;i<5;i++){
   const a=i*TAU/5+.45;
   ell(reef,color,x+10*cos(a),y+10*sin(a),124,12,5,6,a);
   ell(reef,'#ffbd3f',x+11*cos(a),y+11*sin(a),130,2,2,2)
  }
 }
  // Двустворчатые раковины, жемчуг и скопления морских желудей.
 for(const sign of [-1,1]){
  const shell=group(reef,sign*247,38,122);
  shell.rotation.set(.28,.3*sign,.19*sign);
  for(let j=-3;j<=3;j++){
   const a=j*.32;
   ell(shell,j%2?'#f173b3':'#ff9b92',-16*sin(a),15*cos(a),0,6,19,5,a);
   ell(shell,'#fff5c0',-20*sin(a),22*cos(a),4,1.3,9,2,a)
  }
  ell(shell,'#8d346b',0,1,12,31,7,13);
  ell(shell,'#ffc39f',0,-3,20,30,6,10);
  ell(shell,'#ffe4ee',0,9,14,10,10,10);
  ell(shell,white,-4,14,22,3,3,3);
  for(let j=0;j<17;j++){
   const x=sign*(295+142*rng()),y=42+27*rng(),r=2.8+4*rng();
   ell(reef,j%3?'#ec8645':'#e05c84',x,y,107,r,r*1.4,r,-.2+sin(j)*.24);
   ell(reef,'#963061',x,y+r*.82,113,r*.65,r*.5,r*.4)
  }
 }
 function blade(g,x,h,width,angle,seed,color){
  const curvePath=new T.CatmullRomCurve3(Array.from({length:10},(_,i)=>{
   const t=i/9;
   return V(x+13*sin(5*t+seed)+angle*h*t,t*h,7*cos(t*6+seed))
  }));
  const shape=new T.TubeGeometry(curvePath,14,1,8,false);
  const pos=shape.attributes.position;
  for(let i=0;i<pos.count;i++){
   const t=Math.floor(i/9)/14,center=curvePath.getPointAt(t),r=width*pow(max(0,sin(PI*t)),.74)+.02;
   const q=V(0,0).fromBufferAttribute(pos,i).sub(center).multiply(V(r,r,r*.55)).add(center);
   pos.setXYZ(i,q.x,q.y,q.z)
  }
  shape.computeVertexNormals();piece(g,newGeo(shape),color,0,0,0)
 }


 bake(reef,reefMat);
 const grass=[];
 for(let side of [-1,1]){
  for(let i=0;i<4;i++){
   const g=place(group(scene),480+side*(341+i*44),547,-81,1);
   for(let j=-2;j<=2;j++){
    const h=48+76*rng();
    blade(g,j*10,h,6+rng()*6,j*.25,rng()*6,['#02a298','#43cc84','#00d8ae','#33e3d6','#02859c'][j+2])
   }
   grass.push(bake(g))
  }
 }
 const shoal=group(scene);
 for(let i=0;i<19;i++){
  const x=510*rng()-275,y=102*rng()-42;
  shard(shoal,'#166b9a',x,y,0,12,6,5);
  shard(shoal,'#166b9a',x-11,y,0,4,6,2)
 }
 bake(shoal,matte);
 const bubbles=group(scene);
 for(let i=0;i<64;i++){
  const x=rng()*1040-520,y=188*rng()-228,s=.7+rng()*1.6;
  shard(bubbles,i%3?'#c4fffb':'#8eeffc',x,y,0,s,s,s)
 }
 bake(bubbles,matte);
 const jellyfish=[];
 for(let i=0;i<3;i++){
  const g=group(scene);
  ell(g,'#a68aff',0,4,0,24,22,23);ell(g,'#ff9be4',0,-7,0,25,6,24);
  for(let j=-2;j<=2;j++){
   curve(g,'#e588dc',[[j*7,-7,0],[j*7-4,-19,1],[j*7+4,-29,0],[j*6,-38-4*cos(j),-4]],1.6);
   ell(g,'#ffd8f5',j*9,0,22-j*j*2.5,2.4,2.4,2.4)
  }
  jellyfish.push(bake(g))
 }

 const palettes=[
  ['#ff650b','#ffb214','#ffef98','#f14223','#fffde5'],
  ['#a02ed9','#ff55be','#ffe2fe','#6f35ec','#feee6d'],
  ['#0370cc','#00e2c3','#cafec6','#1383cc','#162779'],
  ['#ff4824','#ffa60b','#fff391','#038bfa','#ce2a1b']
 ];
 function sculptFish(p,i){
  const [top,mid,bottom,,mark]=palettes[i].map(c=>new T.Color(c));
  const pos=[],colors=[],index=[],rings=68,radial=36;
  for(let j=0;j<=rings;j++){
   const u=j/rings,theta=PI*u,f=-cos(theta);
   const x=4+48*f;
   const radius=pow(max(0,sin(theta)),.82)*(.94+.15*f);
   for(let k=0;k<radial;k++){
    const a=k/radial*TAU,ya=sin(a);
    const y=ya*radius*31.5+2*cos(f*3),z=cos(a)*radius*23.5;
    const color=mid.clone().lerp(top,ease(.85*ya+.17)).lerp(bottom,ease(-ya*1.8-.24));
    let stripe=0;
    if(i===0){
     stripe=max(ease((7-abs(x+15+.15*y-3*cos(y*.124)))*.62),ease((7-abs(x-8-.18*y-3*sin(y*.11)))*.62))
    }else if(i===1){
     const distance=min(...[[-27,3,4],[-20,13,3.6],[-12,-3,5],[0,12,5],[-7,22,3.3],[13,20,3.8],[4,0,3.6]].map(([a,b,r])=>Math.hypot(a-x,b-y)-r));
     stripe=ease(.8-distance)
    }else{
     const xe=x-y*.25;
     stripe=max(...[-30,-15,-1,14].map((v,k)=>ease((.22*(y-1)+1.2-abs(v-xe))*.7)*ease((y-1-4*(k%2))*.35)))
    }
    color.lerp(mark,stripe);
    if(i===3)color.lerp(new T.Color('#fff6dc'),ease((-y-5-.11*x)*.38));
    const bite=i===3?ease((x-20)/22)*ease((y+18)/7)*(1-ease((y+10)/7)):0;
    pos.push(x-10*bite,y,z*(1-.2*bite));colors.push(color.r,color.g,color.b);
    if(j<rings){
     const n=j*radial+k,m=j*radial+(k+1)%radial;
     index.push(n,n+radial,m,m,n+radial,m+radial)
    }
   }
  }
  const geo=newGeo(new T.BufferGeometry());
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(index);geo.computeVertexNormals();
  piece(p,geo,white,0,0,0)
 }
 function fishModel(i){
  const pred=i===3,g=group(scene),body=group(g),tail=group(g,-38),fin=group(g),eyes=group(g,24,9),jaw=group(g,18,-5),crown=group(g);
  const [,accent,pale,trim]=palettes[i];
  const skin=group(g);sculptFish(skin,i);bake(skin,paintFish(i));
  const sculpted=new T.Shape();
  sculpted.moveTo(3,0);
  sculpted.bezierCurveTo(-5,6,-35,34,-35,21);
  sculpted.quadraticCurveTo(-36,9,-31,0);
  sculpted.quadraticCurveTo(-36,-9,-35,-20);
  sculpted.bezierCurveTo(-35,-35,-7,-8,3,0);
  piece(tail,newGeo(new T.ExtrudeGeometry(sculpted,{bevelThickness:2.3,bevelSize:2,bevelSegments:4,depth:3.2})),trim,0,0,-1.6);
  for(const side of [-1,1]){
   for(const dir of [-1,1]){
    ell(tail,pred?'#29d2ee':accent,-19,dir*9,side*2.8,16,3.5,2.2,-dir*.55);
    curve(tail,pale,[[-9,4*dir,side*4],[-19,10*dir,side*5],[-30,17*dir,side*4]],.9)
   }
  }
  slab(body,trim,[[-19,12],[-29,31],[-28,35],[-21,38],[-4,39],[12,34],[22,24],[-5,19]],0,6,1.6);
  ell(body,trim,-14,-20,0,15,12,6,.6);
  for(let d of [-1,1]){
   ell(body,pred?'#14dbeb':accent,-9,33,d*3.4,14,3.1,2.3,-.08);
   ball(eyes,'#182349',0,0,17.5*d,13.5,13.8,8.4);
   ball(eyes,'#fbffff',.5,.3,19*d,12.2,12.6,8.6);
   ball(eyes,pred?'#2554b0':'#5833bf',2,.1,24*d,9.4,10.2,4.9);
   ball(eyes,navy,2.3,.3,25.6*d,8.5,9.1,4.5);
   ell(eyes,white,5.6,4.1,29.5*d,3.4,3.3,1.7);
   ell(eyes,'#96f7ff',-.9,-4.4,29*d,1.6,1.6,1.5);
   ell(body,'#fa5962',22,-5.6,20*d,5.8,2.5,2.1,.08);
   ell(fin,trim,-9,-8,d*22,17.2,7.4,4.7,.51);
   ell(fin,pred?'#29daef':accent,-8,-7,d*25,14.7,5.1,3,.46);
   ell(fin,pale,-6,-5.5,27.6*d,8,.85,.5,.46);
   if(!pred){
    curve(body,'#761846',[[33,-3,19*d],[39,-8,15.8*d],[46,-8,11*d],[51,-4,0]],1.45);
    ell(body,'#f1595f',49,-8,4*d,3.3,2.3,3)
   }else{
    curve(body,'#642132',[[13,23,21*d],[26,20,22*d],[32,22,18*d]],2);
    ell(jaw,'#501436',18,-4.4,d*12,13.1,5.8,4.4,-.17);
    curve(jaw,'#56263e',[[6,.2,19*d],[15,-1,17*d],[25,-1.7,13.7*d],[32,-3,6*d]],1.3);
    ell(jaw,'#ff5c65',19,-7,d*15,6,2.2,2,-.19);
    for(let k=0;k<5;k++){
     cyl(body,'#f9fffd',27+k*5,-7.1-k*.55,(21.3-k*2.15)*d,2.8,.1,7.2,8).rotation.z=-.22
    }
   }
  }
  if(pred){
   ell(jaw,'#5d204d',23,-3,0,8,6.5,14);
   ell(jaw,'#ffedb1',17,-10,0,13.5,4.6,14,-.13);
   cyl(crown,'#e18410',0,34,0,17,14,9,16);
   for(let k=0;k<7;k++){
    const a=k*TAU/7,x=16*cos(a),z=16*sin(a);
    const peak=cyl(crown,'#ffce17',x,42,z,.8,7.7,17,6);
    peak.rotation.z=-.19*cos(a);peak.rotation.x=.19*sin(a);
    ell(crown,'#ffdd2a',x*1.13,51,z*1.13,2,2,2);
    ell(crown,k%2?'#00dbef':'#ff3151',x*1.15,37,z*1.15,2.6,3.3,2.6)
   }
   ring(crown,'#ffe549',0,32,0,15,1.9).rotation.x=PI/2;
   crown.rotation.z=.12;
   bake(crown);bake(jaw)
  }
  bake(body);bake(tail);bake(eyes);bake(fin);
  return {g,tail,eyes,fin,jaw,crown}
 }
 const school=[0,1,2].map(fishModel),big=evolution&&fishModel(3);
 function swim(model,x,y,z,s,heading,angle,t,factor=1,gape=0){
  const {g,tail,fin,eyes,jaw,crown}=model;
  g.visible=true;
  place(g,x,y,z,s);
  g.rotation.order='ZXY';
  g.rotation.set(.056*cos(t*.47),heading,angle);
  tail.rotation.y=.46*sin(t);
  tail.rotation.z=.09*cos(t);
  fin.rotation.y=.18*cos(t);fin.rotation.z=.21*sin(t*.84);
  eyes.scale.y=1-.89*ease((sin(t*.346)-.975)/.025);
  if(model===big){
   crown.visible=s>1.53;
   jaw.rotation.z=-.29*gape
  }
 }

 function trawler(){
  const g=group(scene),hull=group(g),pilot=group(g,-10,24),head=group(pilot,-2,54),arm=group(pilot,-9,26,17),rod=group(g,28,44,20);
  slab(hull,'#e4352c',[[-88,19],[-11,14],[48,20],[87,29],[82,16],[65,-5],[45,-9],[-66,-8],[-82,0]],0,43,4);
  for(let side of [-1,1]){
   curve(hull,'#fff6c6',[[-86,10,side*25],[-10,4,side*25],[52,9,side*25],[83,18,side*25]],2.6);
   curve(hull,'#ffd04e',[[-88,22,side*25],[-10,19,side*25],[52,23,side*25],[89,32,side*25]],3.6);
   for(let i=0;i<5;i++)ell(hull,'#84374c',5+i*13,1+i*.96,26*side,1.7,1.7,1.7)
  }
  box(hull,'#334dbc',-86,23,0,20,28,22);
  box(hull,'#ffe052',-86,35,0,23,5,24);
  box(hull,navy,-86,39,0,24,7,26);
  cyl(hull,'#00c7ca',-53,30,0,17,15,22);
  cyl(hull,'#d8fffa',-53,43,0,19,19,5);
  ring(hull,'#ff6425',-47,12,32,12,4.4);
  for(let i=0;i<4;i++){
   const a=PI/4+i*PI/2;ell(hull,white,-47+12*cos(a),12+12*sin(a),32,4.9,4.2,4.9,a)
  }
  const skin='#f7985a',dark='#632538',blue='#0576da';
  ell(pilot,blue,0,17,0,23,24,19);
  ell(pilot,'#183960',14,4,6,26,9,18);
  for(let d of [-1,1]){
   ell(pilot,'#ff7027',0,20,11*d,21,22,10);
   ell(pilot,'#ffb424',3,23,12*d,19,19,10);
   ell(pilot,skin,9,39,0,10,8,10);
   ell(pilot,navy,20,19,7*d,6,2,4);
   ell(pilot,'#ffe64a',14,18,8*d,11,3,4)
  }
  head.rotation.y=.2;
  ball(head,dark,-3,4,0,26,25,24);
  ball(head,skin,8,3,0,24,23,24);
  ell(head,'#eb7745',30,2,0,6.7,5.8,6.5);
  for(let d of [-1,1]){
   ell(head,dark,-4,12,19*d,10,17,6,-.4);
   ell(head,skin,-3,0,23*d,7,8,4);
   ell(head,'#e87349',-2,0,26*d,4,5,2);
   ell(head,navy,23,6,16*d,3.1,5.4,2.7,-.1);
   ell(head,white,24,8,18*d,1.3,1.4,1.2);
   ell(head,'#e85a4d',19,-1,19*d,4,2.2,1.9);
   curve(head,dark,[[17,14,d*16],[21,15,d*16],[25,13,d*12]],1.6);
   curve(head,dark,[[23,-5,d*16],[27,-9,d*10],[29,-7,0]],1.2)
  }
  ell(head,'#ffb116',1,19,0,41,4,33,-.09);
  ell(head,'#ffe148',0,21,0,40,3.6,32,-.09);
  cyl(head,'#ef4629',0,27,0,22,24,9,24);
  ell(head,'#ffca16',0,32,0,22.5,13,21.5);
  ell(arm,blue,8,0,2,16,9,9,-.45);
  pipe(arm,skin,[16,-4,0],[43,-3,0],6.3);
  ell(arm,skin,45,-2,0,8,8,8);
  ell(arm,'#ffb16b',43,2,4,5,3.8,5,.22);
  pipe(pilot,blue,[6,24,-16],[23,17,-16],8);
  pipe(pilot,skin,[24,20,-14],[42,22,-7],6.5);
  ell(pilot,skin,39,23,-7,8,7,7);
  curve(rod,navy,[[-11,-7,0],[17,27,0],[42,54,0],[64,60,0],[78,54,0]],2.8);
  curve(rod,'#ffa531',[[-11,-6,2],[17,28,2],[42,55,2],[64,61,2],[78,55,2]],1.5);
  ring(rod,navy,78,54,1,3,1.1);
  cyl(rod,'#975836',-3,-1,1,3,3,28).rotation.z=-.66;
  ell(rod,navy,-3,-1,5,8,8,6);ell(rod,'#ffa936',-3,-1,9,6,6,3.4);
  bake(head);bake(arm);bake(rod);bake(hull,paint);
  const pilotBody=group(pilot);
  for(const o of [...pilot.children])if(o.isMesh)pilotBody.add(o);
  bake(pilotBody);
  const hook=group(scene),float=group(scene),line=group(scene);
  curve(hook,'#17223f',[[0,1],[0,-12],[4,-20],[10,-21],[16,-16],[16,-7]],3.4);
  curve(hook,'#eeeeff',[[0,1,2],[0,-12,2],[4,-20,2],[10,-21,2],[16,-16,2],[16,-7,2]],1.9);
  cyl(hook,'#f6ec78',15,-9,3,0,3,8,6).rotation.z=.3;
  ring(hook,navy,0,0,0,3,1.5);
  ell(float,'#ff3524',0,0,0,8.2,13,8.2);
  cyl(float,white,0,0,0,8.5,8.5,5);
  cyl(float,'#ffa525',0,12,0,1.9,1.9,10);
  pipe(line,navy,[0,0,0],[0,1,0],2.08);
  pipe(line,white,[0,0,1.6],[0,1,1.6],1.25);
  bake(hook);bake(float);bake(line);
  return function animate({boatX,boatV,time:t,phase,age,hookY}){
   const pull=phase==='haul'?sin(age*3.7):0;
   const sea=waterline+2.6*sin(2*t+boatX*.032);
   place(g,boatX-105,sea,-72,1);
   g.rotation.set(.119,.075+.06*cos(t*.95),.016*sin(t*2.4)+boatV*.00012,'YXZ');
   pilot.rotation.z=.04*sin(t*1.75)+.085*pull;
   head.rotation.z=-.12+.08*sin(t*2.05)-.09*pull;
   head.rotation.y=-.48+.08*sin(t*.89);
   arm.rotation.z=-.07+.085*sin(t*3)+.18*pull;
   rod.rotation.z=.025*sin(t*2.11)+.15*pull;
   g.updateWorldMatrix(true,true);
   const tip=rod.localToWorld(V(78,54,1)),a=V(boatX-480,270-hookY,0);
   const span=tip.clone().sub(a);
   line.position.copy(a);
   line.scale.y=span.length();
   line.quaternion.setFromUnitVectors(V(0,1),span.normalize());
   place(float,boatX,min(hookY-17,sea-2),52);
   place(hook,boatX,hookY,64);
   hook.visible=phase!=='haul'
  }
 }
 function createCruiser(){
  const g=group(scene),h=group(g);
  slab(h,'#38557c',[[-166,18],[-125,21],[-32,19],[90,21],[167,35],[143,-3],[113,-9],[-132,-9],[-155,-5]],0,56,3);
  for(let side of [-1,1]){
   slab(h,'#ed352d',[[-157,3],[150,5],[140,-7],[-147,-7]],side*31,3);
   for(let j=-7;j<=7;j++)ell(h,navy,j*18,13,side*32,3.8,3.8,1.4);
   curve(h,'#bfe9fb',[[-164,21,side*30],[-42,22,side*30],[86,24,side*30],[169,37,side*30]],1.9)
  }
  box(h,'#718db2',-3,36,0,176,24,47);
  box(h,'#264271',-1,51,0,165,7,54);
  for(let i=0;i<10;i++)box(h,i%3?'#ffb726':'#feee9b',-75+i*16,39,24,9,7,2);
  cyl(h,'#426185',-6,58,0,28,41,41,8);
  box(h,'#86b8d3',-5,79,0,75,22,41);
  box(h,'#122446',-5,91,0,84,5,46);
  for(let i=0;i<6;i++)box(h,'#073961',-35+i*12,79,21,9.6,12,3);
  for(let i=0;i<6;i++)box(h,'#09ccd9',-35+i*12,81,23,8.1,6,1.4);
  cyl(h,'#365077',-66,68,0,11,13,32);
  cyl(h,navy,-66,84,0,13,13,7);
  pipe(h,navy,[-7,86,0],[-7,134,0],2.3);
  pipe(h,navy,[-34,104,0],[24,104,0],1.9);
  pipe(h,navy,[-33,87,0],[-7,116,0],1.4);
  pipe(h,navy,[16,88,0],[-7,116,0],1.4);
  slab(h,'#ff3021',[[-9,120],[-26,116],[-49,121],[-54,133],[-29,130],[-9,132]],0,1.5);
  for(const i of [-1,1]){
   const x=i*102;
   cyl(h,'#112e58',x,31,0,23,25,10);
   cyl(h,'#83a4c8',x,42,0,17,24,18,9);
   for(const d of [-1,1]){
    pipe(h,'#375479',[x,44,d*8],[x+i*62,68,d*8],5);
    pipe(h,navy,[x+i*52,64,d*8],[x+i*63,68,d*8],6.2)
   }
  }
  bake(h,paint);
  const smoke=[];
  for(let i=0;i<5;i++){
   const cloud=group(g);
   rock(cloud,'#a7a0ba',0,0,0,1,1,1);
   smoke.push(bake(cloud,matte))
  }
  return function(t,x,y,z,size,turn){
   g.visible=size>.02;if(!g.visible)return;
   place(g,x,y,z,size);
   g.rotation.set(.18,-.18+.08*sin(t),turn);
   smoke.forEach((m,i)=>{
    const age=(t*.67+i*.2)%1;
    m.visible=y<waterline+19;
    m.position.set(-66-age*54,89+40*age,-8);
    m.scale.setScalar(2+11*sin(PI*age));m.rotation.z=age*PI
   })
  }
 }
 const craft=evolution?createCruiser():trawler();
 const foam=group(scene);
 for(let i=0;i<21;i++){
  ell(foam,i%2?'#acfeff':'#eefaff',i*9-95,2.2*cos(i*5),9*cos(i*3),12+rng()*9,2+rng()*3,6)
 }
 bake(foam,matte);

 const point=new T.PointLight(0xffd44c,32000,180,2);
 scene.add(point);
 const particles=[];
 for(let i=0;i<13;i++){
  const g=group(scene);
  ell(g,'#b8ffff',0,0,0,1,1,1);
  particles.push(bake(g))
 }
 function showFinal(state){
  const {age:a,hero,time:t}=state;
  const jump=ease((a-.35)/1.1),eat=ease((a-1.04)/.52),settle=ease((a-1.53)/.7);
  let x=mix(-254,525,jump)-34*settle,y=429-218*jump+61*settle-53*sin(PI*jump);
  let size=mix(1.85,3.46,jump)+.33*settle;
  const angle=.47*sin(PI*jump);
  const sx=mix(698+52*sin(t*.38),x+size*44,eat),sy=mix(waterline,170,ease(a/.89))+76*eat;
  if(a<.35){
   const move=ease(a/.35);
   swim(big,mix(hero.x,-208,move),mix(hero.y,456,move),110,hero.scale,-PI+.23,-.25,t*12)
  }else{
   swim(big,x,y,140,size,-.18-.25*settle,angle-.12*settle,t*11,1,sin(eat*PI))
  }
  craft(t,sx,sy,294,(.56+.35*ease(a/.6))*(1-eat),sin(a*5)*.02-.72*eat);
  foam.visible=false;
  point.visible=false
 }
 function render(state){
  if(renderer.getContext().isContextLost())return false;
  const {time:t,phase,caught,age,hookY,targets,boatX,hero,face,boost,aim}=state;
  const final=phase==='final';
  uniforms.clock.value=t;uniforms.boss.value=final?ease(age*1.37):0;
  gulls.forEach(({g,wing},i)=>{
   place(g,(t*(18+i*5)+i*397)%1035-43,waterline*.29+15*sin(t*.67+i*3.8),-430,.64);
   wing.forEach((o,j)=>o.rotation.z=(j?1:-1)*.4*sin(t*3+i))
  });
  grass.forEach((o,i)=>o.rotation.z=.13*sin(t*1.8+i));
  place(shoal,((245+t*39)%1520)-280,waterline+161+41*cos(t*.72),-249);
  place(bubbles,480+6*sin(t),270-25*sin(t*.8),-294);
  
  jellyfish.forEach((g,i)=>{
   place(g,[66,868,424][i]+17*sin(i*2.8+t*.55),[302,waterline+67,410][i]+16*cos(i+t*.72),-258,[.74,.57,.45][i]);
   g.scale.y*=1+.13*sin(t*2.6+i);g.rotation.z=.2*sin(t+i)
  });
  point.visible=false;
  targets.forEach(({i,x,y,alive},j)=>{
   const model=school[j],theta=t*.91+i*3.6;
   if(!alive||final){model.g.visible=false;return}
   const hauling=phase==='haul'&&i===caught;
   const selected=aim===i||(!evolution&&abs(boatX-x)<48);
   if(selected&&!hauling){
    point.visible=true;
    point.position.set(x-480,320-y,85)
   }
   if(hauling){
    swim(model,boatX+5,hookY+37,36,1-.18*ease(age/.66),-.21,PI*.5+.21*sin(t*12),t*19)
   }else{
    const heading=-PI*.5+1.3*Math.tanh(cos(theta)*5)+.07*sin(t*3+i);
    swim(model,x,y,0,evolution?.91:1.05,heading,.095*sin(t*3+i),t*7+i*2)
   }
  });
  foam.visible=true;
  if(final)showFinal(state);
  else if(evolution){
   const x=695+54*sin(t*.38),y=waterline+2.4*sin(t*2);
   craft(t,x,y,-74,.56,.028*cos(t*1.67));
   place(foam,x+5*cos(t*4),y+5,33,1.04);
   swim(big,hero.x,hero.y+3*sin(t*4),133,hero.scale,face===1?-.21:-PI+.21,-hero.angle,t*(boost>0?21:10),1,phase==='meal'?sin(PI*clamp(age/.47))*.65:0)
  }else{
   craft(state);
   place(foam,boatX-105+3*cos(t*6),waterline+6+2*sin(3*t),33,.86+.07*sin(6*t))
  }
  particles.forEach((g,i)=>{
   const swim=evolution&&Math.hypot(hero.vx,hero.vy)>60,k=(t*(swim?1.8:.65)+i*.54)%1;
   g.visible=!final&&(swim||!evolution&&abs(state.boatV)>70);
   if(!g.visible)return;
   const x=swim?hero.x-face*(68*hero.scale+k*109):boatX-95-87*Math.sign(state.boatV)-state.boatV*k*.23;
   const y=swim?hero.y-hero.vy*k*.23+sin(i*3.8)*15:waterline+3-19*sin(k*PI)*(i%3)*.66;
   place(g,x,y,141,1.4+2.4*sin(PI*k))
  });
  renderer.render(scene,camera);
  ctx.drawImage(canvas,0,0,W,H);
  // Пенные полоски вдоль ватерлинии и пузырьки с ярким отражением солнца.
  ctx.save();
  if(final&&age>.18&&age<1.69){
   ctx.strokeStyle='#c4f9ffca';ctx.fillStyle='#f3fcff';ctx.lineWidth=1.8;
   for(let i=0;i<33;i++){
    const p=(age*1.28+i*.49)%1;
    const radius=(2.3+5.5*sin(i*4)**2)*sin(p*PI);
    const x=740+113*sin(i*.96)+7*cos(8*p);
    const y=153+7*cos(i*3)-p*75;
    ctx.globalAlpha=ease((age-.18)*4)*(1-ease((age-1.11)*2.4));
    ctx.beginPath();ctx.arc(x,y,radius,0,TAU);ctx.stroke();
    ctx.beginPath();ctx.arc(x+.31*radius,y-.36*radius,.32*radius,0,TAU);ctx.fill()
   }
  }
  if(!final){
   for(let i=0;i<58;i++){
    const a=(i*.317+t*.37)%1,drift=(i*291.1+t*13)%1020;
    const x=drift-30,y=waterline+6+2.5*sin(.029*x+t*1.44)+1.7*cos(.071*x-t*1.3);
    const radius=(1+2.2*sin(i*74)**2)*sin(PI*a);
    ctx.fillStyle='rgba(225,255,253,'+(.24+.52*a)+')';
    ctx.beginPath();ctx.ellipse(x,y-3*cos(i*17),radius*2.4,radius,0,0,TAU);ctx.fill()
   }
   ctx.strokeStyle='rgba(195,250,255,.52)';ctx.lineWidth=1.2;
   ctx.fillStyle='#effffd';
   for(let i=0;i<32;i++){
    const a=(t*.096+i*.417)%1,x=28+(i*121.5)%913+12*cos(i*5+6*a);
    const y=H-7-(H-waterline-23)*a,r=(1.9+4.3*sin(i*1.69)**4)*sin(a*PI);
    if(r<.95)continue;
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.stroke();
    ctx.beginPath();ctx.ellipse(x-.28*r,y-.43*r,.36*r,.2*r,-.24,0,TAU);ctx.fill()
   }
  }
  ctx.restore();
  return true
 }
 function destroy(){
  for(const v of dispose)v.dispose();
  renderer.dispose();renderer.forceContextLoss?.();
  canvas.width=canvas.height=1
 }
 return {render,destroy}
}
window.RVMarine=ocean3D
})();
