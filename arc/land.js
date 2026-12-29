/* Shared 3D stage. The original 2D renderers remain available on older devices. */
'use strict';
window.ArcStudio=function(create,mode='space',target){
 const T=window.THREE;
 if(!T||typeof document==='undefined')return null;
 let renderer;
 try{
  const canvas=document.createElement('canvas');
  const opts={alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'};
  const context=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts);
  if(!context)return null;
  renderer=new T.WebGLRenderer({...opts,canvas,context});
  const space=mode==='space',arena=mode==='armor';
  const software=context.getExtension('WEBGL_debug_renderer_info');
  const fast=!software||!/(SwiftShader|llvmpipe)/i.test(context.getParameter(software.UNMASKED_RENDERER_WEBGL));
  const high=fast&&target?.canvas?.width>=1920;
  renderer.setSize(high?1920:fast?1344:960,high?1080:fast?756:540,false);
  renderer.setClearColor(0,0);
  const scene=new T.Scene(),camera=space?new T.PerspectiveCamera(49,16/9,.4,3800):arena?new T.PerspectiveCamera(2*Math.atan(270/1034)*180/Math.PI,16/9,.1,3900):new T.OrthographicCamera(-480,480,270,-270,.1,3900);
  const elev=arena?.575:.21;
  if(!space){
   const radius=arena?1090:1660;camera.position.set(0,-Math.cos(elev)*radius,Math.sin(elev)*radius);camera.up.set(0,0,1);camera.lookAt(0,0,0);if(arena)camera.setViewOffset(960,540,0,48,960,540);
   renderer.shadowMap.enabled=fast;renderer.shadowMap.type=T.PCFSoftShadowMap;
  }
  const hemi=new T.HemisphereLight(space?0x9eeaff:0xe6f8ff,space?0x6b2e95:0xd39abb,space?.92:1.43);
  if(!space)hemi.position.set(0,0,1);
  scene.add(hemi);
  function sunlight(x,y,z,color,power){
   let sun=new T.DirectionalLight(color,power);sun.position.set(x,y,z);scene.add(sun);return sun
  }
  const sun=space?sunlight(700,470,-180,0xffdbb4,3.25):sunlight(-395,-280,642,0xffeace,2.2);
  if(!space){
   sun.castShadow=fast;Object.assign(sun.shadow.camera,{left:-696,right:696,bottom:-620,top:620,near:50,far:2140});
   sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1536,1536);
   sun.shadow.normalBias=.42;sun.shadow.bias=-.00023;
   sunlight(135,300,130,0x8fffe9,.86)
  }else{
   sunlight(-2,1,-2,0x52caff,3.1);sunlight(1,2,4,0xd9c9ff,1.87)
  }
  const all=new Set(),materials=new Map(),geos=new Map(),keep=o=>(all.add(o),o);
  function material(color){
   if(color&&color.isMaterial)return keep(color);
   if(!materials.has(color)){
    const bright=typeof color==='string'&&color.startsWith('!');
    materials.set(color,keep(bright?new T.MeshBasicMaterial({color:color.slice(1)}):new T.MeshPhongMaterial({color,specular:0x343a47,shininess:41})))
   }
   return materials.get(color)
  }
  function geo(key,build){if(!geos.has(key))geos.set(key,keep(build()));return geos.get(key)}
  function add(parent,node,x=0,y=0,z=0){
   node.position.set(x,y,z);parent.add(node);return node
  }
  const group=(parent,...a)=>add(parent,new T.Group(),...a);
  function mesh(parent,geometry,col,...args){
   const m=add(parent,new T.Mesh(keep(geometry),material(col)),...args);
   m.castShadow=m.receiveShadow=!space&&!m.material.transparent&&!m.material.isMeshBasicMaterial;return m
  }
  function box(parent,x,y,z,w,d,h,col){
   let radius=Math.min(w,d,h)*.21;
   if(radius<=.72){const unit=mesh(parent,geo('b',()=>new T.BoxGeometry()),col,x,y,z);unit.scale.set(w,d,h);return unit}
   const geometry=geo(['rounded',w,d,h].join(),()=>{
    const g=new T.BoxGeometry(w,d,h,3,3,3),p=g.attributes.position,n=g.attributes.normal;
    let point=new T.Vector3(),delta=point.clone(),inner=new T.Vector3(w/2-radius,d/2-radius,h/2-radius);
    for(let i=0;i<p.count;i++){
     point.fromBufferAttribute(p,i);delta.set(0,0,0);
     for(const key of ['x','y','z']){
      const sign=Math.sign(point[key]);if(Math.abs(point[key])>inner[key])delta[key]=sign;
      point[key]=Math.sign(point[key])*inner[key]
     }
     delta.normalize();point.addScaledVector(delta,radius);
     p.setXYZ(i,point.x,point.y,point.z);n.setXYZ(i,delta.x,delta.y,delta.z)
    }
    return g
   });
   return mesh(parent,geometry,col,x,y,z)
  }
  function ball(parent,x,y,z,w,d,h,col,n=12){
   const m=mesh(parent,geo('s'+n,()=>new T.SphereGeometry(1,n,Math.max(n/2,6))),col,x,y,z);m.scale.set(w,d,h);return m
  }
  function tube(parent,x,y,z,r,h,col,top=r,n=16){
   const key=['t',r,h,top,n].join();
   return mesh(parent,geo(key,()=>new T.CylinderGeometry(top,r,h,n).rotateX(Math.PI/2)),col,x,y,z)
  }
  function ring(parent,x,y,z,r,d,col,n=44){
   return mesh(parent,geo(['r',r,d,n].join(),()=>new T.TorusGeometry(r,d,6,n)),col,x,y,z)
  }
  function slab(parent,pts,z,h,col,b=.5){
   const key=['p',...pts,h,b].join();
   const shape=geo(key,()=>{
    let shape=new T.Shape();shape.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)shape.lineTo(pts[i],pts[i+1]);
    shape.closePath();
    return new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:2})
   });
   return mesh(parent,shape,col,0,0,z-h*.5)
  }
  const flashes=new Map();
  function flare(parent,x,y,z,w,h,col,shadow=false){
   const key=[col,shadow].join();
   if(!flashes.has(key)){
    let el=document.createElement('canvas');el.width=el.height=128;
    let a=el.getContext('2d'),f=a.createRadialGradient(64,64,0,64,64,64);
    f.addColorStop(0,shadow?'#ffffffd4':'#ffffffff');f.addColorStop(.28,shadow?'#ffffffaa':'#ffffff96');f.addColorStop(.66,'#ffffff2e');f.addColorStop(1,'#ffffff00');
    a.fillStyle=f;a.fillRect(0,0,128,128);
    const map=keep(new T.CanvasTexture(el));
    let args={color:col,map,transparent:true,depthWrite:false,blending:shadow?T.NormalBlending:T.AdditiveBlending};
    flashes.set(key,keep(shadow?new T.MeshBasicMaterial(args):new T.SpriteMaterial(args)))
   }
   let flash=shadow?mesh(parent,geo('plane',()=>new T.PlaneGeometry()),flashes.get(key),x,y,z):add(parent,new T.Sprite(flashes.get(key)),x,y,z);
   flash.scale.set(w,h,1);return flash
  }
  // Seeded tiling surface grain. Multiple scales supply both flecks and broad relief.
  function surface(seed,size=256,sand=false){
   const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   const field=new Float32Array(size*size);
   for(let n=4;n<=size;n*=2){
    const grid=Float32Array.from({length:n*n},()=>random()-.5);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
     const u=x*n/size,v=y*n/size,X=u|0,Y=v|0,a=u-X,b=v-Y;
     const row=Y*n,row2=((Y+1)%n)*n,k=(X+1)%n;
     field[y*size+x]+=((grid[row+X]*(1-a)+grid[row+k]*a)*(1-b)+(grid[row2+X]*(1-a)+grid[row2+k]*a)*b)*(n===4?34:n>=64?40:28)
    }
   }
   const el=document.createElement('canvas');el.width=el.height=size;
   const ctx=el.getContext('2d'),img=ctx.createImageData(size,size);
   for(let p=0;p<field.length;p++){
    let f=field[p];
    if(sand)f+=12*Math.sin(p%size*.19+Math.sin((p/size|0)*.19)*2+.02*f);
    const v=Math.min(255,220+f*.79+(random()-.5)*25);
    img.data[p*4]=img.data[p*4+1]=img.data[p*4+2]=v;img.data[p*4+3]=255
   }
   ctx.putImageData(img,0,0);
   const map=keep(new T.CanvasTexture(el));map.wrapS=map.wrapT=T.RepeatWrapping;
   map.anisotropy=fast?4:1;
   return map
  }
  const grain=surface(247);
  // Collapse fixed multi-part models to a single draw call with per-vertex colours.
  function bake(parent){
   parent.updateWorldMatrix(true,true);
   const inv=parent.matrixWorld.clone().invert(),coords=[],normals=[],colors=[],drop=[];
   parent.traverse(o=>{
    if(!o.isMesh||!o.material.isMeshPhongMaterial||o.material.transparent||o.material.map||o.material.vertexColors)return;
    const geom=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone());
    geom.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
    let p=geom.attributes.position,n=geom.attributes.normal,m=o.material.color;
    for(let i=0;i<p.count;i++){
     coords.push(p.getX(i),p.getY(i),p.getZ(i));normals.push(n.getX(i),n.getY(i),n.getZ(i));colors.push(m.r,m.g,m.b)
    }
    drop.push(o);geom.dispose()
   });
   drop.forEach(o=>o.removeFromParent());
   if(!coords.length)return;
   const geometry=new T.BufferGeometry(),tex=[];
   for(let i=0;i<coords.length;i+=3){
    const x=coords[i],y=coords[i+1],z=coords[i+2];tex.push((x+.42*z)/54,(y-.72*z)/54)
   }
   geometry.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
   for(let [name,array] of [['position',coords],['normal',normals],['color',colors]])geometry.setAttribute(name,new T.Float32BufferAttribute(array,3));
   return mesh(parent,geometry,new T.MeshPhongMaterial({vertexColors:true,specular:0x293644,shininess:36,map:grain,bumpMap:grain,bumpScale:arena?.45:.32}))
  }
  const draw=create({T,scene,camera,sun,hemi,renderer,group,mesh,box,tube,slab,ball,ring,flare,bake,add,keep,fast,elev,surface,grain});
  function destroy(){
   if(!renderer)return;
   all.forEach(o=>o.dispose());sun.shadow.dispose();renderer.dispose();renderer.forceContextLoss();renderer=null;
  }
  return {available(){return renderer&&!context.isContextLost()},draw(ctx,...args){
   if(!renderer||context.isContextLost())return false;
   draw(...args);renderer.render(scene,camera);ctx.drawImage(canvas,0,0,960,540);return true
  },destroy}
 }catch(err){
  console.warn('3D stage unavailable',err);
  if(renderer){renderer.dispose();renderer.forceContextLoss()}
  return null
 }
};

/* The Amber Islands and the Copper Outpost. Original canvas art, no image dependencies. */
'use strict';
(function(){
 const PI=Math.PI, tau=PI*2, {sin,cos,abs,min,max,hypot}=Math;
 const bound=(v,a,b)=>max(a,min(v,b));
 const lerp=(a,b,r)=>a+(b-a)*r;
 const rng=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function brushes(api){
  let c=api.ctx;
  function grad(x,y,X,Y,...colors){
   let g=c.createLinearGradient(x,y,X,Y);colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
  }
  function fill(f,s,width){
   if(f){c.fillStyle=f;c.fill()}
   if(s){c.strokeStyle=s;c.lineWidth=width||1;c.stroke()}
  }
  function box(x,y,w,h,r,f,s,l){
   c.beginPath();
   if(r)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);
   fill(f,s,l)
  }
  function oval(x,y,rx,ry,f,s,l,rot=0){
   c.beginPath();c.ellipse(x,y,rx,ry,rot,0,tau);fill(f,s,l)
  }
  const dot=(x,y,r,f,s,l)=>oval(x,y,r,r,f,s,l);
  function path(coords,f,s,l,close=true){
   c.beginPath();c.moveTo(coords[0],coords[1]);
   for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
   if(close)c.closePath();
   fill(f,s,l)
  }
  const line=(coords,s,l)=>path(coords,null,s,l,false);
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function glow(x,y,r,col){
   const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');dot(x,y,r,g)
  }
  function text(v,x,y,size,col,limit){
   c.font=`750 ${size}px Rubik, system-ui, sans-serif`;c.textAlign='center';c.textBaseline='middle';
   c.fillStyle=col;c.fillText(String(v),x,y,limit||900)
  }
  function shine(x,y,r,col='#fffbd7'){
   path([x-r*.7,y,x-r*.15,y-r*.14,x,y-r,x+r*.16,y-r*.15,x+r*.7,y,x+r*.16,y+r*.14,x,y+r,x-r*.15,y+r*.14],col)
  }
  function coin(x,y,t,r=13){
   let sc=.25+.75*abs(cos(t*3+x*.018));
   glow(x,y,r*1.65,'#ffe45c88');c.save();c.translate(x,y);c.scale(sc,1);
   dot(2,1,r,'#e77c10','#954111',2);
   dot(0,0,r,grad(-r,-r,r,r,'#fffdd5','#ffdb31','#ff9209'),'#fff0a1',2);
   dot(0,0,r*.73,grad(0,-r,0,r,'#e87d06','#ffbf02','#ffe945'),'#ffab02');
   shine(0,0,r*.68);c.restore()
  }
  function plank(x,y,w,i,active=false){
   const label=api.q.options[i],h=48,col=['#58edff','#ff8ac7','#ffdb53'][i];
   x=bound(x,w/2+6,954-w/2);
   c.save();c.translate(x,y);
   box(-w/2,5-h/2,w,h,14,'#11133460');
   box(-w/2,-h/2,w,h,14,grad(0,-24,0,24,active?'#684389':'#333674','#191741'),col,active?4:2.5);
   box(6-w/2,5-h/2,w-12,12,9,'#ffffff12');
   dot(24-w/2,0,15,col);
   text(i+1,24-w/2,1,20,'#1c1c50');
   text(label,18,1,29,'white',w-59);
   c.restore()
  }
  function cache(draw){
   if(typeof document==='undefined')return ()=>draw(c);
   const prev=c;
   const layer=document.createElement('canvas');layer.width=960;layer.height=540;
   c=layer.getContext('2d');c.lineJoin='round';c.lineCap='round';draw(c);c=prev;
   return ()=>c.drawImage(layer,0,0)
  }
  const effects=[];
  function spray(x,y,n,cols,speed=130,g=220,r=4){
   for(let i=0;i<n;i++){
    let theta=Math.random()*tau,vel=(Math.random()*.82+.18)*speed;
    effects.push({x,y,vx:cos(theta)*vel,vy:sin(theta)*vel-speed*.48,g,life:1,k:1.1+Math.random()*1.8,r:r*(Math.random()+.32),col:cols[i%cols.length]})
   }
  }
  function tick(dt){
   for(let i=effects.length-1;i>=0;i--){
    const e=effects[i];e.life-=dt*e.k;
    if(e.life<=0)effects.splice(i,1);
    else {e.x+=e.vx*dt;e.y+=e.vy*dt;e.vy+=e.g*dt}
   }
  }
  function fx(project=null){
   for(let e of effects){
    c.globalAlpha=Math.sqrt(e.life);
    if(project){const [x,y,k]=project(e.x,e.y);dot(x,y,e.r*e.life*k,e.col)}else dot(e.x,e.y,e.r*e.life,e.col)
   }
   c.globalAlpha=1
  }
  return {fill,grad,box,oval,dot,path,line,rect,glow,text,shine,coin,plank,cache,spray,tick,fx,effects}
 }
 const gold=['#fffa91','#ffb10a','#fff','#fff7ae'];
 const games=window.ArcGames=window.ArcGames||{};
 games.peak=api=>{
  const c=api.ctx,{fill,grad,box,oval,dot,path,line,rect,glow,text,shine,coin,plank,cache,spray,tick,fx,effects}=brushes(api);
  let t=0,totalT=0,islands=[],coins=[],back,terrain,colors,hero,goal,done,wish,jumpDelay,stamp,finish;
  const stage=window.ArcStudio(window.ArcStudio.peak,'peak',api.ctx);
  const jewelColors=['#77fff1','#ff63b7','#ffd968'];
  const palettes=[
   ['#2246bc','#39bff7','#95ecf5','#fff8bb','#5ea9de','#6682cb','#4064b8','#18579f'],
   ['#643ea1','#c777df','#ffac94','#ffeea4','#e493ad','#aa71a7','#85539a','#453573'],
   ['#190f53','#3359b3','#249fb8','#5df5d6','#407da2','#3a699c','#2a497d','#222e67']
  ];
  function bg(ctx){
   const rand=rng(1456+api.index%3*399);
   rect(0,0,960,540,grad(0,0,0,450,...colors.slice(0,4)));
   let sx=api.index%3===2?234:183,sy=100;
   glow(sx,sy,177,'#ffef9388');
   dot(sx,sy,59,'#fffddd21');dot(sx,sy,46,'#fffeee55');dot(sx,sy,41,'#fffde4');
   if(api.index%3===2){
    for(let i=0;i<70;i++)dot(rand()*960,rand()*244,.5+rand(),'#efffffbc')
   }
   for(let l=0;l<2;l++){
    for(let x=-180;x<1110;x+=140+rand()*100){
     let h=(l?183:290)*(rand()*.42+.58),y=l?410:397,center=x+rand()*72;
     if(center>60&&center<280)h*=.74;
     let w=164+rand()*72;
     path([x-w,y,center-42,y-h*.74,center,y-h,center+23,y-h*.84,center+49,y-h*.79,x+w,y],grad(x,y-h,x,y,colors[4+l],colors[2]));
     path([center,y-h,center+23,y-h*.84,center+49,y-h*.79,x+w,y,center+21,y-h*.42,center+43,y-h*.33,center-2,y-h*.62,center+5,y-h*.71,center-12,y-h*.77],'#1f338224');
     if(!l){
      path([center-68,y-h*.64,center-42,y-h*.74,center,y-h,center+23,y-h*.84,center+49,y-h*.79,center+67,y-h*.7,center+34,y-h*.73,center+31,y-h*.67,center+3,y-h*.8,center-7,y-h*.75,center-11,y-h*.81,center-43,y-h*.67,center-39,y-h*.73],'#f2ffffb9')
     }
    }
   }
   rect(0,384,960,156,grad(0,384,0,540,'#5edbea','#238dd8','#2151bd'));
   rect(0,383,960,2,'#ffffff9c');
   for(let i=0;i<180;i++){
    const y=386+rand()*119;rect(rand()*960,y,2+rand()*42,1.6,'#cbfcff59')
   }
   const haze=grad(0,382,0,457,'#ffefc261','#cdefff38','#96deff00');
   rect(0,382,960,75,haze);
   for(let i=0;i<130;i++){
    const y=383+rand()*114,xx=sx+(rand()-.5)*(53+(y-380)*1.5);
    rect(xx,y,rand()*19+2,rand()*1.6+.44,'#fff6bc73')
   }
   for(let layer=0;layer<2;layer++){
    for(let i=0;i<15;i++){
     const x=i*86-65+rand()*23,y=(layer?468:384)-(i%4===0||i>9?120:45)*rand(),w=rand()*65+33;
     if(i>2&&i<11&&rand()<.76)continue;
     const f=colors[6+layer];
     path([x-16,y+3,x+w*.85,y,x+w,y+28,x+w+12,y+86,x-25,y+86,x-12,y+54],f);
     for(let n=0;n<10;n++)dot(x+n*w*.08,y+rand()*10,8+rand()*14,f);
     path([x+3,y+9,x+12,y+19,x+6,y+65,x-2,y+54],'#ffffff12')
    }
   }
   for(let i=0;i<7;i++){
    let x=rand()*1100;
    path([x,0,x+rand()*52+6,0,x-204,456,x-261,456],'#ffffff0e')
   }
   for(let i=0;i<68;i++){
    const x=i*15,y=536+sin(i*.48)*10+rand()*14;
    dot(x,y,20+rand()*20,'#163574');
    dot(x,y+11,16+rand()*15,'#0b2c54')
   }
  }
  function cloud(x,y,sc){
   c.save();c.translate(x,y);c.scale(sc,sc);
   const f='#fff';
   oval(0,2,108,10,f);oval(-46,-4,42,15,f);oval(-8,-13,38,31,f);oval(35,-4,33,18,f);
   oval(78,0,22,6,f);oval(-58,21,38,3,'#ffffff81');c.restore()
  }
  function plant(x,y,size,q){
   const rand=rng(q);
   for(let i=0;i<6;i++){
    const side=(i%2?-1:1),r=size*(.23+rand()*.43),off=(i-2.5)*r*.35;
    oval(x+off,y-r*.47,r*.27,r*.74,['#147b59','#288857','#44b744','#3dbe62','#8cd244','#bcf257'][i],null,0,-(i-2.5)*-.45)
   }
   if(q%3===0){
    const r=size*.11+2;
    for(let a=0;a<6;a++)dot(x+r*cos(a*PI/3),y-size*.4+r*sin(a*PI/3),r*.83,q%2?'#ff5483':'#fff');
    dot(x,y-size*.4,r*.77,'#ffce37')
   }
  }
  function rock(P,j){
   let {x,y,w}=P,L=x-w*.5,R=x+w*.5,rand=rng(417+j*19);
   const d=93+rand()*36;
   const outline=[L+3,y+8,R-2,y+8,R-3,y+40,R-22,y+59,R-28,y+85,R-57,y+83,x+27,y+d-11,x+8,y+d+7,x-9,y+d-1,x-37,y+81,L+25,y+69,L+8,y+37];
   path(outline,grad(x,y,x,y+d,'#ba6742','#914057','#412466'),'#462354',4);
   path([L+9,y+32,L+59,y+19,L+29,y+55,L+25,y+68,L+9,y+41],'#ffac4e');
   path([L+34,y+44,x+10,y+28,x-29,y+84],'#d97736');
   path([x+2,y+42,x+38,y+48,x+20,y+d-5,x+8,y+d+6],'#5b2a68');
   path([x+23,y+28,R-8,y+22,R-20,y+50,R-32,y+32,R-55,y+79],'#763454');
   path([R-22,y+49,R-7,y+37,R-27,y+83,R-40,y+79],'#46255f');
   for(let i=0;i<17;i++){
    const xx=L+14+rand()*(w-32),yy=y+18+rand()*28;
    path([xx,yy,xx+9,yy-4,xx+16,yy+2,xx+4,yy+4],i%2?'#ee7e3c':'#aa5051')
   }
   for(let i=0;i<5;i++){
    const xx=L+rand()*(w-28)+14;
    for(let k=0;k<rand()*4+3;k++)oval(xx+sin(k*2)*4,y+13+k*9,4,7,k%2?'#29a957':'#1e8153',null,null,cos(k)*.7)
   }
   box(L-3,y-3,w+6,28,10,grad(0,y,0,y+26,'#7ffe5b','#16a365','#135550'),'#163e50',3);
   for(let x=L+3;x<R-8;x+=10)dot(x+2,y+14,6+rand()*6,rand()<.5?'#32b746':'#249f55');
   box(L-4,y-5,w+8,17,9,grad(0,y-6,0,y+11,'#eaff90','#a8ef38','#4bcf34'));
   line([L+4,y-4,R-5,y-4],'#e9fc70',3);
   for(let i=0;i<19;i++)rect(L+rand()*(w-8),y+rand()*6,4+rand()*5,2,'#f9ff8d9d');
   plant(L+15,y+1,25,j+7);plant(R-21,y,24,j+6);
   if(!j){plant(L+40,y,75,3);plant(L+55,y,37,5)}
  }
  function reset(){
   t=0;goal=-1;done=false;finish=null;stamp=0;wish=null;jumpDelay=0;effects.length=0;
   const variation=api.index%4;
   const heights=[[440,366,310,245],[431,356,281,335],[442,370,308,360],[425,356,334,263]][variation];
   islands=heights.map((y,i)=>({x:[48,303,560,818][i],w:[223,182,183,192][i],y}));
   coins=[];
   islands.slice(1).forEach(({x,y},i)=>{
    const from=islands[i],xa=from.x+55;
    for(const u of [.24,.51,.8])coins.push({x:lerp(xa,x,u),y:lerp(from.y,y,u)-30-85*4*u*(1-u),taken:false})
   });
   colors=palettes[api.index%3];hero={x:61,y:heights[0],vx:0,vy:0,f:1,land:0,safe:0,air:0,coyote:.11,walk:0,blip:0};
   back=cache(bg);terrain=cache(()=>islands.forEach(rock))
  }
  function jump(){
   let p=hero;
   if(p.land<0&&p.coyote<=0&&p.air>=2)return false;
   if(!api.demo)window.RVSfx?.event('jump');
   if(p.land>=0||p.coyote>0)p.air=1;else p.air=2;
   p.vy=p.air===1?-617:-565;p.land=-1;p.coyote=0;
   spray(p.x,p.y-1,12,p.air===1?['#fffeb9','#75f398','#ffd85e']:['#faffff','#76ebff'],128,170,6);
   return true
  }
  function press(k){
   if(done||finish||api.demo)return;
   wish=null;
   if(k==='up'||k==='action')jump()
  }
  function tap(x,y){
   if(done||finish||api.demo)return;
   let i=bound(Math.round((x-48)/257),0,3);
   if(i===0){wish=null;jump()}else{wish=i;jumpDelay=0}
  }
  function update(dt){
   t+=dt;totalT+=dt;tick(dt);
   if(done)return;
   if(finish){
    finish.left-=dt;
    if(finish.left<=0){done=true;api.answer(goal)}
    return
   }
   const p=hero;
   if(api.demo)wish=api.q.correct+1;
   const auto=wish!==null;
   let dir=Number(api.held.has('right'))-Number(api.held.has('left'));
   let vel=dir*308;
   if(auto){
    const target=islands[wish],mode=api.demo;
    const dest=p.land===-1?islands[p.go??p.safe]:islands[p.land];
    if(p.land>=0){
     const sign=Math.sign(wish-p.land);
     const edge=dest.x+sign*64,delta=edge-p.x;
     if(sign===0){
      vel=bound(delta*16,-247,247);if(abs(delta)<6&&(!mode||t>=3.64)){vel=0;jump();p.go=wish}
     }else{
      vel=sign*(mode?219:259);
      if(delta*sign<=2){p.go=p.land+sign;jump()}
     }
    }
    if(p.land===-1){
     const next=islands[p.go??p.safe];
     const d=next.x-p.x;
     vel=bound(d*8,-306,306);
     if(abs(d)<2)vel=0
    }
   }
   p.vx+=bound(vel-p.vx,-dt*2240,dt*2240);
   if(abs(p.vx)>16)p.f=Math.sign(p.vx);
   p.walk+=abs(p.vx)*dt*.048;p.x=bound(p.x+dt*p.vx,24,936);
   p.blip=max(0,p.blip-dt);
   if(p.land>=0&&abs(p.x-islands[p.land].x)>islands[p.land].w/2+4){p.land=-1;p.air=1}
   if(p.land===-1){
    p.coyote=max(0,p.coyote-dt);const yy=p.y;
    p.vy+=1510*dt;p.y+=p.vy*dt;
    if(p.vy>0){
     for(let i=0;i<islands.length;i++){
      let z=islands[i];
      if(yy<=z.y+.005&&p.y>=z.y&&abs(p.x-z.x)<=z.w*.5+8){
       p.y=z.y;p.vy=0;p.land=p.safe=i;p.air=0;p.go=null;p.coyote=.105;p.blip=.12;
       spray(p.x,p.y,9,['#e9ffa9','#bbdf6d','#a2f8e0'],93,165,4);break
      }
     }
    }
    if(p.y>520){
     spray(p.x,509,22,['#92faec','#45f8ff','#fff'],170,170,7);
     p.land=p.safe;p.x=islands[p.land].x;p.y=islands[p.land].y;
     p.vy=p.vx=p.air=0;p.blip=.15;p.go=null;
    }
   }
   for(const a of coins){
    if(!a.taken&&hypot(p.x-a.x,p.y-32-a.y)<47){
     a.taken=true;api.coin(1);spray(a.x,a.y,15,gold,140,170,4)
    }
   }
   for(let j=1;j<=3;j++){
    const z=islands[j];
    if((!auto || p.safe===j) && abs(p.x-z.x)<42&&abs(p.y-36-(z.y-150))<35&&(!auto||j===wish)){
     goal=j-1;finish={left:.39};spray(z.x,z.y-150,44,[...gold,jewelColors[goal]],202,250,7);break
    }
   }
   if((stamp+=dt)>.16){stamp=0;api.report?.({lane:bound(p.safe-1,0,2),progress:Math.min(.91,p.x/960)})}
  }
  function fox(p){
   const run=p.land>=0?bound(abs(p.vx)/150,0,1):0;
   const step=sin(p.walk)*run,air=p.land<0,sw=sin(totalT*5);
   c.save();c.translate(p.x,p.y-3-max(0,abs(step)*4));c.scale(p.f,1-p.blip*.85);
   c.rotate(p.vx*.00027);
   // Cream-tipped brush, fluttering scarf, leather boots and brass flight goggles.
   c.save();c.translate(-7,-18);c.rotate(air?-.22:sw*.12+step*.19);
   c.beginPath();c.moveTo(1,6);c.bezierCurveTo(-30,19,-46,1,-43,-23);c.bezierCurveTo(-34,-14,-6,-22,1,6);fill(grad(-40,-19,-20,13,'#ffcc4f','#ff8a14','#d8500c'),'#512449',2.8);
   path([-42,-20,-35,-16,-26,-14,-31,-10,-24,-8,-32,-4,-36,2,-41,-9],'#fff2d1');c.restore();
   for(let side of [-1,1]){
    let x=side*(7+step*8),y=(air?side===1?-11:-3:min(0,side*step*10));
    line([x*.32,-17,x,y-4],'#38264a',9);box(x-6,y-8,16,9,4,'#293068','#181734',2);
    box(x-4,y-3,14,4,2,'#4fffff');
   }
   oval(0,-23,14,17,grad(-12,-23,14,-16,'#1deff5','#1476e9','#4334ac'),'#252159',3);
   oval(5,-22,7,10,'#fff5d3');
   oval(-11+step*9,-24-(air?7:0),6,9,'#eb631e','#442245',2,-.5);
   dot(-12+step*10,-19-(air?7:0),5,'#43315a');
   path([-2,-37,-21,-39-4*sw,-44,-35+4*sw,-37,-28+4*sw,-14,-32-4*sw,1,-27],'#ef294f','#812653',2);
   box(-16,-38,32,8,4,'#f7394d');
   c.translate(2,-49+(air?-.7:sw*1.2));
   path([-19,-3,-23,-24,-9,-18,-4,-11,8,-12,18,-23,20,-4,23,5,16,13,5,16,-11,13,-24,5],grad(-4,-16,4,14,'#ffe55c','#ff8a19','#ff5b17'),'#512449',3);
   path([-18,-7,-20,-19,-9,-11],'#923644');path([11,-10,16,-19,17,-9],'#923644');
   oval(6,7,15,8,'#fff4d0');
   box(-21,-10,43,14,7,'#24274e','#412252',2);
   for(let x of [-5,13]){
    dot(x,-4,9,'#2e3148','#ffcb3b',2.3);
    dot(x,-4,6.8,grad(0,-10,0,4,'#34f5fe','#278ce6','#254593'));
    oval(x+1,-5,4,1.5,'white',null,0,-.68)
   }
   dot(20,4,3,'#392449');line([10,8,13,10,17,8],'#512249',1.8);
   c.restore()
  }
  function draw(){
   c.save();c.lineJoin='round';c.lineCap='round';back();
   c.globalAlpha=.71;
   for(let i=0;i<7;i++)cloud((i*191+totalT*(6+i%4*3))%1290-159,57+i*26+.7*sin(totalT+i),.42+i%3*.22);
   c.globalAlpha=1;
   for(let i=0;i<7;i++){
    let x=(i*135+totalT*31)%1060-50,y=56+i%4*36+6*sin(totalT+i),w=5*sin(totalT*4+i);
    line([x-9,y+w,x,y+3,x+9,y+w],'#20326790',2.2)
   }
   const raised=stage?.available();
   if(!raised)terrain();
   for(let i=0;i<30;i++){
    let x=(i*471+totalT*27)%982-10,y=259+104*sin(i*216+totalT*.42);
    oval(x,y,4,1.7,i%3?'#ffffc2a6':'#baf365aa',null,0,sin(totalT*1.8+i)*2)
   }
   for(let i=0;i<3;i++){
    let z=islands[i+1],x=z.x,y=z.y-148+sin(totalT*3.4+i)*4;
    const hot=hero.land===i+1||wish===i;
    const col=jewelColors[i];
    const rad=goal===i?1.6-finish.left*1.1:1;
    path([x-27,z.y,x-8,y,x+8,y,x+27,z.y],grad(0,y,0,z.y,col+'8c',col+'10'));
    if(!raised){
    oval(x,z.y-3,27,5,'#2530716e','#fff5cb',2);
    c.save();c.translate(x,y);c.scale(rad,rad);
    glow(0,0,hot?64:43,col);
    path([0,-25,18,-4,0,23,-18,-4],col,'#fff',2.5);
    path([-18,-4,0,-25,-4,-4],'#ffffffcb');path([-17,-3,-4,-4,0,23],'#6a49ad66');
    path([18,-4,0,23,-4,-4],'#6433ad8c');shine(3,-6,9);c.restore();
    }
    if(hot)for(let k=0;k<2;k++){
     const yy=z.y-39-k*16+sin(totalT*6)*4;
     line([x-10,yy,x,yy-7,x+10,yy],'#ffffffdd',4)
    }
    if(!raised)plank(x,z.y-207,244,i,hot)
   }
   if(raised){
    stage.draw(c,hero,islands,totalT,goal,wish,finish,coins,api.index);
    for(let j=0;j<3;j++){
     let z=islands[j+1];plank(z.x,z.y-207,244,j,hero.land===j+1||wish===j+1)
    }
   }else{
   for(let k of coins)if(!k.taken)coin(k.x,k.y+4*sin(totalT*3+k.x),totalT);
   for(let i=0;i<4;i++){
    const z=islands[i];
    if(abs(hero.x-z.x)<z.w/2&&hero.y<=z.y){
     oval(hero.x,z.y-2,20/(1+(z.y-hero.y)/240),5,'#1f285d59');break
    }
   }
   fox(hero);
   }
   fx();
   for(let i=0;i<3;i++){
    let y=505+i*13;
    c.beginPath();c.moveTo(-20,550);
    for(let x=-20;x<1000;x+=8)c.lineTo(x,y+sin(x*.045+totalT*(2+i))*4+sin(x*.025)*7);
    c.lineTo(1000,550);c.closePath();fill(['#60e9ff','#17abee','#216de3'][i],['#bcfffa','#6fe8ff','#67beff'][i],2)
   }
   c.restore()
  }
  reset();
  return {update,draw,next:reset,press,tap,destroy(){stage?.destroy()}}
 };

 games.armor=api=>{
  let c=api.ctx;const {fill,grad,box,oval,dot,path,line,rect,glow,text,shine,coin,plank,cache,spray,tick,fx,effects}=brushes(api);
  const targets=[162,480,798],ty=103;
  const stage=window.ArcStudio(window.ArcStudio.armor,'armor',api.ctx);
  let t=0,hero,enemies,blocks,bullets,back,tracks,boom,loot,smoke,delay,done,stamp,answer,shake,aimClock;
  const aim=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
  const turn=(a,b,lim)=>a+bound(Math.atan2(sin(b-a),cos(b-a)),-lim,lim);
  const near=(x)=>x<321?0:x<639?1:2;
  const over=(o,x,y,r=0)=>abs(x-o.x)<o.w/2+r&&abs(y-o.y)<o.h/2+r;
  const target=i=>({x:targets[i],y:ty,id:i});
  function muzzle(tank){
   const r=tank===hero?42:32;
   return {x:tank.x+r*cos(tank.turret),y:tank.y+r*sin(tank.turret)}
  }
  function stone(x,y,s,col='#d87845'){
   oval(x+3,y+3,s,s*.91,'#60292942');
   path([x-s,y-s*.38,x-s*.32,y-s*.85,x+s*.74,y-s*.7,x+s,y+s*.21,x+s*.3,y+s*.82,x-s*.64,y+s*.67],col);
   path([x-s,y-s*.38,x-s*.32,y-s*.85,x+s*.74,y-s*.7,x+s*.4,y-.1*s,x-s*.38,y+.11*s],'#fff2a962');
   path([x+s*.4,y-.1*s,x+s*.74,y-s*.7,x+s,y+s*.21,x+s*.3,y+s*.82],'#71344e65');
   line([x-s*.83,y-.35*s,x-.23*s,y-.8*s,x+.31*s,y-.72*s],'#fffbc769',1.6)
  }
  function palm(x,y,r,theta){
   c.save();c.translate(x,y);c.rotate(theta);
   for(let z=0;z<2;z++){
    c.save();
    if(!z)c.translate(6,10);
    for(let i=0;i<9;i++){
     c.rotate(PI*2/9);
     let len=r*(i%3===1?.75:1),h=len*.22;
     path([0,0,len*.23,-h*.76,len*.5,-h*.92,len*.48,-h*.52,len*.57,-h*.87,len*.76,-h*.56,len*.66,-.2*h,len*.81,-.43*h,len,h*.35,len*.65,h*.22,len*.46,h*.52,len*.34,h*.11,len*.4,.66*h],!z?'#733c3555':i%2?'#398e45':'#24a452');
     if(z){
      path([0,0,len*.23,-h*.76,len*.5,-h*.92,len*.48,-h*.52,len*.57,-h*.87,len*.76,-h*.56,len*.66,-.2*h,len*.81,-.43*h,len,h*.35,len*.62,-.18*h],i%2?'#a0dd45':'#61c64c');
      line([len*.05,0,len*.51,-h*.14,len*.82,-h*.06],'#c5f67e',1)
     }
    }
    c.restore()
   }
   dot(0,0,4,'#dde959');c.restore()
  }
  function desert(ctx){
   const rand=rng(771+api.index%4);
   rect(0,0,960,540,grad(0,0,0,540,'#d78650','#ffcc79','#eaa35e'));
   for(let i=0;i<100;i++){
    const x=rand()*960,y=rand()*540;
    oval(x,y,20+rand()*71,1+rand()*19,i%2?'#ffefad21':'#d2743e16',null,0,rand()*.24-.12)
   }
   // Narrow sandstone canyons with a stream on either side.
   for(const d of [-1,1]){
    c.save();c.translate(d<0?960:0,0);c.scale(d,1);
    for(let n=0;n<4;n++){
     c.beginPath();c.moveTo(-30,-20);
     for(let y=-20;y<=566;y+=14)c.lineTo(48-7*n+8*cos(.034*y)+12*sin(.014*y+d*4)+rand()*3,y);
     c.lineTo(-30,566);c.closePath();fill(['#ffdfa0','#d08750','#8ce9cf','#28bbcf'][n]);
    }
    for(let y=0;y<555;y+=8){
     if(rand()<.55)line([rand()*5,y,rand()*10+11,y-4],'#a5faffbe',1.7);
     if(rand()<.25)stone(rand()*22+36,y,rand()*9+5)
    }
    c.restore()
   }
   for(let k=0;k<420;k++){
    const x=rand()*858+51,y=rand()*540;
    if(k%4===0)stone(x,y,rand()*3+.7,'#e49a56');
    else oval(x,y,rand()*4+1,rand()*2+.4,k%5?'#aa552e47':'#ffeeaa')
   }
   for(let k=0;k<5;k++){
    c.save();c.translate(rand()*865+54,rand()*520);c.rotate(rand()*tau);
    for(let n=0;n<44;n++)for(let side of [-1,1])rect(side*18,n*6,10,3,'#ac61352c');
    c.restore()
   }
   // Target bunkers.
   for(const x of targets){
    box(x-80,7,160,126,30,'#9e50315e');
    box(x-80,3,160,124,30,grad(0,66,0,127,'#c98151','#ddac73'),'#ab6d45',2);
    for(let i=0;i<5;i++){
     c.save();c.translate(x-72+i*33,112);c.transform(1,0,-.43,1,0,0);
     rect(0,0,18,10,'#fff0a794');c.restore()
    }
    dot(x,ty,45,'#f8e69877','#fffbc7a5',2);
    for(let yy=159;yy<454;yy+=34)rect(x-2,yy,4,16,'#fff7bc49')
   }
   for(let i=0;i<39;i++){
    let x=(i%2?903:57)+rand()*23-12,y=rand()*540;
    stone(x,y,5+rand()*14)
   }
   for(let j=0;j<2;j++){
    let x=j?916:45;
    for(let i=0;i<5;i++){
     let y=i*130+31+rand()*48;stone(x,y,36,'#c46338');stone(x+20,y+12,19);
     if(i!==2)palm(x,y-12,43+rand()*15,rand()*tau)
    }
   }
   palm(277,123,32,.2);palm(683,130,38,1.9);
   for(let i=0;i<6;i++)stone(374+rand()*205,530+rand()*16,9+rand()*15);
   for(let i=0;i<8;i++){
    const x=i%2?277:695,y=219+rand()*14;
    stone(x+rand()*28,y,rand()*6+3)
   }
  }
  function block({x,y,w,h,crate,hp}){
   c.save();c.translate(x-w/2,y-h/2);
   box(5,8,w+4,h+4,8,'#63301d4c');
   if(crate){
    box(0,3,w,h,5,'#954635','#622c25',2);
    box(0,-5,w,h,5,grad(0,-5,0,h,'#ffd469','#d78034'),'#8b4223',2);
    box(6,1,w-12,h-12,2,'#b7682c','#853e24',2);
    for(let i=1;i<4;i++)line([w/4*i,1,w/4*i,h-11],'#8c4825',2);
    for(let i of [0,1]){
     const pts=i?[5,h-11,w-6,0]:[5,0,w-5,h-11];
     line(pts,'#7f4122',10);line(pts,'#ffbd56',6)
    }
    for(let x0 of [5,w-5])for(let y0 of [0,h-10])dot(x0,y0,2,'#534133');
    if(hp===1)line([w*.52,-5,w*.34,h*.23,w*.51,h*.36,w*.42,h*.66,w*.63,h-7],'#62212b',3)
   }else{
    const n=Math.round(w/32);
    box(0,2,w,h+2,6,'#514156','#423748',2);
    box(0,-6,w,h,6,grad(0,-7,0,h,'#bdcbd6','#8a9db6'),'#5e6077',2);
    for(let i=0;i<n;i++){
     const a=w/n,u=i*a;
     box(u+2,-5,a-4,h-3,5,grad(0,-5,0,h,'#c5d8dc','#82889b'),'#576078',1.5);
     line([u+4,h-14,u+4,0,u+a-6,0],'#f8f8eb',1.6);
     for(let yy of [5,h-16])for(let xx of [7,a-8])dot(u+xx,yy,1.6,'#4c5060');
     for(let j=0;j<2;j++)rect(u+7,h*.4+j*4,a-14,2,'#65768a');
    }
    for(let j=0;j<n*2;j++)path([5+j*15,h-5,12+j*15,h-5,9+j*15,h+1,2+j*15,h+1],j%2?'#ffc647':'#292234')
   }
   c.restore()
  }
  function turret(x,y,j){
   const hot=hero.lock===j,col=['#58edff','#ff8ac7','#ffdb53'][j];
   c.save();c.translate(x,y);
   oval(4,9,35,31,'#89422595');
   for(let k=0;k<12;k++){
    c.rotate(PI/6);box(-6,22,12,13,3,'#404056','#242039',1.6)
   }
   dot(0,0,29,'#232647','#141837',2.4);
   dot(0,0,25,'#43587d',col,3);dot(0,0,18,hot?'#ec7946':'#24abae','#122e52',2);dot(0,0,11,'#142746',col,2);dot(0,0,6,col);
   glow(0,0,21,col+'9c');
   c.rotate(t*1.5);
   for(let i=0;i<4;i++){
    c.rotate(PI/2);path([0,31,-5,40,5,40],col,'#3c394b',1)
   }
   c.restore();plank(x,34,262,j,hot)
  }
  function tank(u,friend){
   const pal=friend?['#1bffe0','#03bfa9','#01637a','#023351','#afffff']:['#ff8179','#ed3850','#8a1d46','#4c1d39','#ffe4a1'];
   c.save();c.translate(u.x,u.y);
   if(friend&&hero.immunity>.2&&sin(t*36)>.35)c.globalAlpha=.65;
   if(!friend)c.scale(.84,.84);
   oval(5,8,34,31,'#5d2d2a59');
   c.save();c.rotate(u.dir+PI/2);
   for(let a of [-1,1]){
    const x=a*20;
    box(x-7,-26,14,56,6,'#17172c','#19132a',2);
    for(let i=0;i<8;i++){
     const y=i*6.2-23+u.phase%4;
     box(x-6,y,12,5,1,'#454c66','#242137',1);
     rect(x-5,y,9,1.25,'#788c9b')
    }
   }
   box(-18,-25,36,54,7,pal[2],pal[3],2.7);
   box(-18,-26,36,44,6,grad(-16,-22,12,24,pal[0],pal[1],pal[2]),pal[3],1.5);
   for(let a of [-1,1]){
    box(a*17-6,-23,12,37,4,pal[1],pal[3],2);
    line([a*17-3,-20,a*17+3,-20],pal[4],2.3);
    box(a*15-4,-26,8,5,2,'#fff4a6',pal[2],1.6);
    box(a*14-4,22,8,4,2,'#ff7034',pal[3],1.5)
   }
   for(let i=0;i<3;i++)box(-8,14+3*i,16,2,1,pal[3]);
   c.restore();
   c.save();c.rotate(u.turret+PI/2);
   const y=-43+u.kick*65;
   box(-6,y,12,-y-4,2,'#343a52','#141731',2.6);
   rect(-3,y,3,-y-6,'#b4d2dc');
   box(-9,y-3,18,13,3,pal[1],pal[3],2);rect(-5,y-2,4,10,pal[4]);
   box(-8,y-6,16,5,2,'#2b3651','#202133',1.6);
   dot(0,1,19,pal[2],pal[3],2.7);
   box(-17,-16,34,31,11,grad(0,-16,0,18,pal[0],pal[1],pal[2]),pal[3],2);
   line([-13,-9,-8,-13,8,-13,12,-9],pal[4],1.8);
   dot(0,0,11,pal[2],pal[3],2);
   path([-6,4,0,-6,6,4,0,1],pal[4]);
   if(u.kick>.035){
    glow(0,y-8,29,'#ffdc77');path([-8,y-7,-6,y-16,-13,y-25,-2,y-21,1,y-35,6,y-17,13,y-21,8,y-7],'#fff79d')
   }
   c.restore();
   if(friend){
    if(hero.immunity>0)dot(0,0,37,'#17d8e620','#edffffba',2);
    box(-22,33,44,10,5,'#1f263e');
    for(let i=0;i<3;i++)box(-19+i*13,35,12,6,2,i<hero.hp?'#5bffd1':'#7c4763')
   }
   c.restore()
  }
  function reset(){
   t=0;answer=-1;done=false;delay=shake=stamp=aimClock=0;effects.length=0;
   hero={x:480,y:435,dir:-PI/2,turret:-PI/2,hp:3,immunity:.75,kick:0,phase:0,lock:1,heat:0,vx:0,vy:0,fire:0};
   tracks=[];bullets=[];smoke=[];boom=[];
   blocks=[
     {x:310,y:188,w:96,h:56},{x:650,y:188,w:96,h:56},
     {x:249,y:312,w:96,h:50},{x:711,y:312,w:96,h:50},
     {x:375,y:324,w:52,h:46,crate:true,hp:2},{x:585,y:324,w:52,h:46,crate:true,hp:2},
     {x:480,y:221,w:54,h:50,crate:true,hp:2}
   ];
   if(api.index%2)blocks.push({x:162,y:220,w:54,h:50,crate:true,hp:2},{x:798,y:220,w:54,h:50,crate:true,hp:2});
   loot=[{x:161,y:410},{x:796,y:410},{x:307,y:438},{x:653,y:438},{x:480,y:366}];
   enemies=[{x:128,y:258,dir:0,turret:1.48,phase:0,hp:1,side:1,heat:1.26,kick:0},
            {x:845,y:388,dir:PI,turret:2.55,phase:0,hp:1,side:-1,heat:.91,kick:0}];
   back=cache(ctx=>{c=ctx;desert(ctx);if(!stage)blocks.filter(b=>!b.crate).forEach(block);c=api.ctx})
  }
  function shoot(unit,friend){
   if(unit.heat>0)return;
   if(!api.demo)window.RVSfx?.event(friend?'shot':'distant');
   const x=unit.x,y=unit.y,v=friend?620:203,dir=unit.turret;
   bullets.push({x:x+cos(dir)*23,y:y+sin(dir)*23,dx:cos(dir)*v,dy:sin(dir)*v,friend});
   const tip=muzzle(unit);
   spray(tip.x,tip.y,8,gold,90,100,3.5);
   smoke.push({x:tip.x,y:tip.y,f:1,r:12});
   unit.heat=friend?.27:2.32;unit.kick=.095
  }
  function explode(x,y,r){
   boom.push({x,y,r,f:1});shake=max(shake,r*.13);
   for(let i=0;i<6;i++)smoke.push({x:x+sin(i)*r*.4,y:y+cos(i)*r*.5,f:1,r:r*.49});
   spray(x,y,26,['#ffcc55','#ff6934','#fff891','#fffae2','#703127'],205,136,5)
  }
  function damage(){
   if(hero.immunity>0)return;
   hero.hp-=1;hero.immunity=1;
   if(hero.hp<=0){
    explode(hero.x,hero.y,51);
    Object.assign(hero,{x:480,y:435,hp:3,immunity:1.6,vx:0,vy:0})
   }else explode(hero.x,hero.y,23)
  }
  function steer(dx,dy,dt){
   let p=hero,mag=max(1,hypot(dx,dy));
   dx/=mag;dy/=mag;
   const speed=245;
   p.vx+=bound(dx*speed-p.vx,-dt*1670,dt*1670);p.vy+=bound(dy*speed-p.vy,-dt*1670,dt*1670);
   let x=bound(p.x+p.vx*dt,86,874),y=bound(p.y+p.vy*dt,174,452);
   if(!blocks.some(b=>over(b,x,p.y,25)))p.x=x;
   if(!blocks.some(b=>over(b,p.x,y,25)))p.y=y;
   if(hypot(p.vx,p.vy)>32){
    let dir=Math.atan2(p.vy,p.vx);p.dir=turn(p.dir,dir,dt*8);p.phase+=dt*88;
    if(!tracks.length||t-tracks[tracks.length-1].time>.03){
     tracks.push({x:p.x-14*cos(p.dir),y:p.y-14*sin(p.dir),dir:p.dir,time:t});
     spray(p.x-20*cos(p.dir),p.y-20*sin(p.dir),2,['#ffe6a977','#f8ce81c9'],35,-17,8)
    }
   }
  }
  function press(key){
   if(api.demo||done||answer!==-1)return;
   if(key==='action'){
    hero.point=null;hero.pilot=null;hero.lock=near(hero.x);hero.fire=.31;aimClock=0
   }
  }
  // Screen/ground conversion follows the displaced chase camera, including its optical centre.
  const cot=Math.cos(.575)/Math.sin(.575),focus=()=>(hero.x-480)*.31;
  function project(x,y){
   if(!stage?.available())return [x,y,1];
   const k=1034/(1090+cot*(270-y));
   return [480+(x-480-focus())*k,222-(270-y)*k,k]
  }
  function tap(x,y){
   if(api.demo||done||answer!==-1)return;
   if(stage?.available()&&y<=65){
    const labelCenters=targets.map(tx=>lerp(tx,project(tx,ty)[0],.36));
    x=targets[labelCenters.reduce((best,tx,i)=>abs(tx-x)<abs(labelCenters[best]-x)?i:best,0)]
   }else if(stage?.available()){
    let d=(222-y)*1090/(1034-(222-y)*cot);
    x=480+focus()+(x-480)*(1090+d*cot)/1034;y=270-d
   }
   const p=hero;
   if(y<143){
    p.lock=near(x);p.point=null;aimClock=1.25;
    if(p.y>=371){p.pilot=p.lock;p.fire=0}else p.fire=1.24
   }else{
    p.pilot=null;p.point={x,y};p.lock=-1;aimClock=.65;p.fire=.34
   }
  }
  function hit(b){
   const {x,y}=b;
   if(x<54||x>906||y<42||y>526)return true;
   for(const h of blocks){
    if(!over(h,x,y,5))continue;
    if(h.crate&&--h.hp===0){explode(h.x,h.y,34);blocks.splice(blocks.indexOf(h),1)}
    else spray(x,y,13,['#fffec3','#ffd725','#784235'],118,83,4);
    return true
   }
   if(!b.friend){
    if(hypot(x-hero.x,y-hero.y)<28){damage();return true}
    return false
   }
   for(const bot of enemies)if(bot.hp>0&&hypot(x-bot.x,y-bot.y)<26){
    bot.hp=0;bot.wake=4.6;explode(bot.x,bot.y,41);
    if(!bot.rewarded){bot.rewarded=true;api.coin(1);loot.push({x:bot.x,y:bot.y})}return true
   }
   for(let i=0;i<3;i++)if(hypot(x-targets[i],y-ty)<36){
    answer=i;delay=.45;explode(targets[i],ty,70);return true
   }
   return false
  }
  function update(dt){
   t+=dt;tick(dt);
   const p=hero;
   for(let a of [p,...enemies]){a.heat-=dt;a.kick=max(0,a.kick-dt)}
   shake=max(0,shake-29*dt);
   while(tracks.length&&t-tracks[0].time>3.2)tracks.shift();
   smoke=smoke.filter(s=>{s.f-=dt*1.43;s.y-=29*dt;s.x+=14*dt;return s.f>0});
   boom=boom.filter(b=>{b.f-=dt*2.15;return b.f>0});
   if(done)return;
   if(answer!==-1){delay-=dt;if(delay<=0){done=true;api.answer(answer)}return}
   aimClock-=dt;p.immunity-=dt;
   const held=key=>Number(api.held.has(key));
   let dx=held('right')-held('left'),dy=held('down')-held('up'),fire=held('action');
   if(api.demo){
    const i=api.q.correct,xx=t<1.07?(i===2?304:656):targets[i];
    dx=bound((xx-p.x)/24,-1,1);dy=bound(((t<1?408:431+18*sin(t*3))-p.y)/24,-1,1);
    p.immunity=.01;
    if(t<1.18){
     const e=enemies[1];p.point={x:e.x-17,y:e.y};p.lock=-1;fire=t>.33&&e.hp>0
    }else{p.point=null;p.lock=i;fire=t>2.87}
   }else{
    if(dx||dy||fire){p.pilot=null;aimClock=0}
    if(p.pilot!=null){
     const delta=targets[p.pilot]-p.x;
     dx=bound(delta/30,-1,1);aimClock=1.6;
     if(abs(delta)<9){p.pilot=null;p.fire=1.27}
    }else if(aimClock<=0){p.point=null;p.lock=near(p.x)}
   }
   steer(dx,dy,dt);
   const point=p.point||target(p.lock);
   p.turret=turn(p.turret,aim(p,point),dt*10);
   if((p.fire>0||fire)&&abs(turn(p.turret,aim(p,point),1)-p.turret)<.116){
    shoot(p,true);p.fire=max(0,p.fire-dt)
   }
   for(let j=0;j<enemies.length;j++){
    const e=enemies[j];if(!e.hp){
     e.wake-=dt;
     if(e.wake<0){e.hp=1;e.x=e.side<0?859:102;e.heat=1.1}
     continue
    }
    e.x+=dt*(j===0?121:93)*e.side;
    if(e.x>868||e.x<92){e.side*=-1;e.dir=e.side===1?0:PI}
    e.phase+=dt*78;e.turret=turn(e.turret,aim(e,p),dt*2.7);
    if(hypot(e.x-p.x,e.y-p.y)<39){
     damage();e.hp=0;e.wake=3.5;explode(e.x,e.y,32)
    }else if(e.heat<=0)shoot(e,false)
   }
   for(let i=bullets.length-1;i>=0;i--){
    const b=bullets[i];
    const n=Math.ceil(dt*48);
    for(let k=0;k<n;k++){
     b.x+=b.dx*dt/n;b.y+=b.dy*dt/n;
     if(hit(b)){bullets.splice(i,1);break}
    }
    if(answer!==-1)break
   }
   for(let i=loot.length-1;i>=0;i--){
    const k=loot[i];
    if(hypot(k.x-p.x,k.y-p.y)<36){
     api.coin(1);spray(k.x,k.y,14,gold,145,190,4);loot.splice(i,1)
    }
   }
   if((stamp+=dt)>.2){stamp=0;api.report?.({lane:near(p.x),progress:Math.min(.89,t*.078+(.14*enemies.filter(e=>!e.hp).length))})}
  }
  function draw(){
   const raised=stage?.available(),[hx,hy,hk]=project(hero.x,hero.y);
   c.save();c.lineJoin='round';c.lineCap='round';if(!raised)back();
   if(shake>.02)c.translate(sin(t*90)*shake,cos(t*101)*shake*.65);
   if(raised)stage.draw(c,hero,enemies,blocks,t);
   for(let e of tracks){
    const [x,y,k]=project(e.x,e.y);if(raised&&hypot(x-hx,y-hy)<44)continue;
    c.save();c.translate(x,y);c.scale(k,k);c.rotate(e.dir);c.globalAlpha=bound(1-(t-e.time)/3.2,0,1);
    for(let d of [-1,1])rect(-2,19*d-4,4,9,'#7036224a');
    c.restore()
   }
   if(!raised)for(let h of blocks)if(h.crate||stage)block(h);
   for(const p of loot){const [xx,yy,k]=project(p.x,p.y);coin(xx,yy+sin(t*3+p.x)*4,t,12*k)}
   if(!raised)for(let i=0;i<3;i++)turret(targets[i],ty,i);
   const point=hero.point||target(hero.lock);
   if(answer===-1){
    const length=hypot(point.x-hero.x,point.y-hero.y);
    let x=point.x,y=point.y,blocked=false;
    for(let d=29;d<length;d+=6){
     let xx=lerp(hero.x,point.x,d/length),yy=lerp(hero.y,point.y,d/length);
     if(blocks.some(h=>over(h,xx,yy,4))){x=xx;y=yy;blocked=true;break}
    }
    c.save();c.setLineDash([8,11]);c.lineDashOffset=t*48;
    [x,y]=project(x,y);
    const dist=max(2,hypot(x-hx,y-hy)),skip=raised?min(1,44*hk/dist):0;
    line([lerp(hx,x,skip),lerp(hy,y,skip),x,y],blocked?'#9c1b36b5':'#075c7799',3);
    c.restore();
    if(aimClock>0||blocked){dot(x,y,14,null,blocked?'#cb1c37':'white',2);dot(x,y,3,blocked?'#cb1c37':'white')}
   }
   if(raised){
    for(let i=0;i<3;i++){
     const [xx,yy]=project(targets[i],ty);
     const placard=lerp(targets[i],xx,.36);
     line([placard,44,xx,yy-11],'#192443',5);line([placard,44,xx,yy-11],i===hero.lock?'#ffe783':'#65fbff',2.3);
     plank(placard,31,244,i,i===hero.lock)
    }
    if(hero.immunity>0)oval(hx,hy-6,48*hk,41*hk,'#17d8e620','#edffffba',2);
    const yy=min(526,hy+36*hk);
    box(hx-22,yy,44,10,5,'#1f263e');
    for(let i=0;i<3;i++)box(hx-19+i*13,yy+2,12,6,2,i<hero.hp?'#5bffd1':'#7c4763')
   }
   for(let e of enemies){
    if(!e.hp)continue;if(!raised)tank(e,false);
    if(e.heat>0&&e.heat<.4){
     const m=muzzle(e),[x,y]=project(m.x,m.y);glow(x,y,18,'#ff270ac0');dot(x,y,5,'#fff6a8')
    }
   }
   if(!raised)tank(hero,true);
   for(let s of smoke){
    const [x,y,k]=project(s.x,s.y);c.globalAlpha=s.f*.58;dot(x,y,s.r*k*(1.45-s.f),s.r>15?'#473b56':'#fbefcc')
   }
   c.globalAlpha=1;
   for(let b of bullets){
    const col=b.friend?'#80ffff':'#ff2626';
    const [x,y,k]=project(b.x,b.y),[X,Y]=project(b.x-b.dx*.055,b.y-b.dy*.055);
    line([X,Y,x,y],b.friend?'#159aa8aa':'#b22228c9',7);
    glow(x,y,21*k,col);dot(x,y,7*k,col,b.friend?'#135672':'#973342',2);dot(x,y,4*k,'#fffae6')
   }
   for(let raw of boom){
    const [x,y,k]=project(raw.x,raw.y),e={...raw,x,y,r:raw.r*k};
    c.globalAlpha=Math.sqrt(e.f);
    const r=e.r*(1.08-e.f*.7);
    glow(e.x,e.y,r*1.8,'#ff801d');
    dot(e.x,e.y,r,null,'#ffed8a',5*e.f+.2);
    for(let i=0;i<8;i++){
     let xx=e.x+sin(i*1.7)*r*.5,yy=e.y+cos(i*1.7)*r*.5;
     dot(xx,yy,r*e.f*.78,'#ff7221');
     dot(xx,yy,r*e.f*.57,'#ffd73d')
    }
    shine(e.x,e.y,r*e.f*1.8)
   }
   c.globalAlpha=1;fx(project);c.restore()
  }
  reset();
  return {update,draw,next:reset,press,tap,destroy(){stage?.destroy()}}
 };
})();

// Scene objects use the same ground coordinates as the collision model.
window.ArcStudio.armor=function({T,scene,camera,group,box,mesh,tube,slab,ball,ring,flare,bake,elev,fast,keep,surface,grain}){
 const {sin,cos,PI}=Math,sy=sin(elev),turn=PI*2;
 const ground=(node,x,y,z=0)=>node.position.set(x-480,(270-y)/sy,z);
 let seed=1864;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const steel='#25304a',tread='#111528',brass='#ffb036';
 const outcrop=group(scene);
 // Displaced sand with wind ripples, granular roughness, clay seams and worn paths.
 function sandscape(){
  const plate=document.createElement('canvas');plate.width=plate.height=2048;
  let c=plate.getContext('2d');const n=plate.width;
  c.fillStyle='#ebb66f';c.fillRect(0,0,n,n);
  c.save();c.translate(1024,1024);c.scale(1.21,1.21/sy);
  const clay=c.createLinearGradient(0,-398,0,388);clay.addColorStop(0,'#b4623a');clay.addColorStop(.43,'#e6a761');clay.addColorStop(.58,'#fabf6d');clay.addColorStop(.94,'#dc8853');
  c.fillStyle=clay;c.fillRect(-862,-672,1724,1344);
  function blob(x,y,r,s,color,theta=0){c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,s,theta,0,turn);c.fill()}
  function stroke(x1,y1,x2,y2,w,col){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
  for(let j=0;j<1380;j++){
   let x=rand()*1650-825,y=rand()*902-451,r=rand()*75;
   blob(x,y,r,r*(.06+rand()*.26),j%2?'#ffde9321':'#9d473219',.18*sin(y*.32))
  }
  for(let j=0;j<155;j++){
   const x=rand()*1200-600,y=rand()*739-369;
   for(let k=0;k<5;k++){
    c.beginPath();c.moveTo(x,y+k*4);c.quadraticCurveTo(x+33,y+10+k*4,x+42+rand()*29,y-1+k*4);
    c.strokeStyle=k%2?'#cf713a3c':'#fff2bf47';c.lineWidth=1.73;c.stroke()
   }
  }
  function split(x,y,angle,len,depth){
   const steps=6;
   for(let j=0;j<steps;j++){
    angle+=(rand()-.5)*1.67;
    let dx=cos(angle)*len/steps,dy=sin(angle)*len/steps;
    stroke(x,y+1.2,x+dx,y+dy+1.2,1.55,'#ffdea667');
    stroke(x,y,x+dx,y+dy,1.4*depth/2,'#6f3a215f');
    x+=dx;y+=dy;
    if(depth>1&&rand()<.35)split(x,y,angle+(rand()>.5?1:-1)*1.17,len*.55,depth-1)
   }
  }
  for(let j=0;j<93;j++)split(1200*rand()-600,740*rand()-370,rand()*turn,rand()*59+13,3);
  for(let j=0;j<20700;j++){
   const x=rand()*1450-725,y=rand()*794-397,r=rand()**5*2.9+.34;
   blob(x+.8,y+.61,r,r*.66,'#77301c6f');blob(x,y,r,r*.65,j%3?'#f3be7c':'#ffdeac')
  }
  for(let j=0;j<5;j++){
   c.save();c.translate(rand()*1040-520,rand()*560-280);c.rotate(rand()*turn);
   for(let i=0;i<72;i++)for(let d of [-1,1]){
    let x=d*23+sin(i*.051)*64,y=(i-42)*6;
    c.fillStyle='#8f451c35';c.fillRect(x,y,13,4);
    c.fillStyle='#ffd2904e';c.fillRect(x,y+4,13,1.72)
   }
   c.restore()
  }
  // Defense perimeter cast into the sand.
  for(let xx of [-318,0,318]){
   for(let j=0;j<10;j++){
    c.beginPath();c.arc(xx,-157,51+j*.5,0,turn);
    c.strokeStyle=j%2?'#714527':'#ce793f';c.lineWidth=1;c.stroke()
   }
   for(let j=0;j<12;j++){
    c.save();c.translate(xx,-157);c.rotate(turn*j/12);
    c.fillStyle='#ffd696c9';c.fillRect(-6,60,12,4);c.restore()
   }
  }
  for(let a of [-1,1]){
   c.save();c.scale(a,1);
   for(let row=0;row<5;row++){
    c.beginPath();c.moveTo(438,-554);
    for(let y=-554;y<=565;y+=5)c.lineTo(428+12*row+7*cos(.03*y)+10*sin(.0094*y+2.43)+rand()*5,y);
    c.lineTo(820,565);c.lineTo(820,-565);c.closePath();
    c.fillStyle=['#b86745','#ffdd9c','#9cbf91','#5dd5ce','#258cad'][row];c.fill()
   }
   for(let j=0;j<500;j++){
    let x=474+rand()*330,y=754*rand()-377;
    stroke(x,y,x+rand()*29+2,y-1.7,.9+rand()*2.1,'#bdf3f36f')
   }
   c.restore()
  }
  c.restore();
  c.globalCompositeOperation='multiply';c.globalAlpha=.67;
  const relief=surface(37211,256,true);relief.repeat.set(8,8);
  for(let j=0;j<8;j++)for(let i=0;i<8;i++)c.drawImage(relief.image,i*256,j*256);
  const map=keep(new T.CanvasTexture(plate));map.colorSpace=T.SRGBColorSpace;map.anisotropy=fast?8:1;
  let width=2048/1.21,geom=new T.PlaneGeometry(width,width,142,142),pos=geom.attributes.position;
  for(let i=0;i<pos.count;i++){
   let x=pos.getX(i),y=pos.getY(i);
   let h=sin(x*.021+y*.015)*cos(y*.032)+sin(x*.075+y*.056)*.26;
   pos.setZ(i,Math.abs(x)<420?-1.3+1.22*h:-6+2.7*h)
  }
  geom.computeVertexNormals();
  const land=mesh(scene,geom,new T.MeshPhongMaterial({map,bumpMap:relief,bumpScale:3.1,specular:0x180b07,shininess:9}));
  land.castShadow=false;land.receiveShadow=true
 }
 sandscape();
 function boulder(xx,yy,s,i){
  const base=group(outcrop);ground(base,xx,yy,-s*.16);base.rotation.z=rand()*turn;
  const n=5+Math.floor(rand()*4),rows=3;
  function layer(z,r){let points=[];
   for(let j=0;j<n;j++){
    const a=j*turn/n,k=(rand()*.19+.9)*r;
    points.push([cos(a)*k,sin(a)*k*.85,z+(rand()-.5)*.13*s])
   }
   return points
  }
  const parts=[layer(0,s),layer(.52*s,.91*s),layer(s*.84,s*.71)],coords=[],colors=[];
  function face(A,B,C,col){
   coords.push(...A,...B,...C);let color=new T.Color(col).multiplyScalar(.69+rand()*.41);
   for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b)
  }
  const pal=[['#8a392a','#c66631','#e89140'],['#a1492f','#de8744','#ffc074'],['#813b35','#b65631','#e69044']][i%3];
  for(let j=0;j<n;j++){
   let k=(j+1)%n;
   for(let h=0;h<rows-1;h++){
    let a=parts[h],b=parts[h+1];face(a[j],a[k],b[j],pal[h]);face(b[j],a[k],b[k],pal[h])
   }
   face(parts[2][j],parts[2][k],[0,0,.89*s],pal[2])
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geom.computeVertexNormals();
  mesh(base,geom,new T.MeshPhongMaterial({vertexColors:true,shininess:4,specular:0x211207}));
 }
 function palm(xx,yy,size){
  let plant=group(outcrop);ground(plant,xx,yy);
  plant.scale.setScalar(size);plant.rotation.z=rand()*turn;
  for(let j=0;j<10;j++){
   let t=tube(plant,.12*j*j,0,5*j,6-.18*j,6,j%2?'#7c3c21':'#a8582e',4-.1*j,7);t.rotation.y=.04*j
  }
  const crown=group(plant,10,0,48);
  for(let j=0;j<12;j++){
   let branch=group(crown);branch.rotation.z=j*turn/12;branch.rotation.y=(j%2)*.34-rand()*.28;
   let col=['#5fc113','#188731','#58ac19','#9bd51f'][j%4];
   const profile=[0,-1,8,-6,23,-10,20,-6,28,-9,36,-6,32,-2,39,-4,50,2,38,1,28,4,24,2,22,6,11,4,0,2];
   let leaf=slab(branch,profile,.5,1.15,col,.17);leaf.rotation.x=.33;
   box(branch,18,0,1,32,1.7,1.1,'#9bdb21')
  }
  for(let i=0;i<4;i++)ball(crown,cos(i*1.7)*4,sin(i*1.7)*4,5,3,3,4,'#c46720',7)
 }
 function cactus(xx,yy,s){
  let q=group(outcrop);ground(q,xx,yy);q.scale.setScalar(s);q.rotation.z=(rand()-.5)*1.2;
  for(let a of [-1,0,1]){
   let ht=a?13+5*a:36,lo=a?15:0,x=a*11;
   if(a)box(q,x*.5,0,lo,11,7,7,'#629d2e');
   tube(q,x,0,lo+ht*.5,4.6,ht,'#4e9e32',4.5,9);
   ball(q,x,0,lo+ht,4.6,4.6,5,'#88c82b',8);
   for(let k=-1;k<2;k++)box(q,x+k*2.5,-4+.74*Math.abs(k),lo+ht*.5,.93,1,ht,'#abde42')
  }
  ball(q,0,0,42,3.1,3.1,3,'#f74a64',7)
 }
 for(let d of [-1,1]){
  let x=d===1?917:43;
  for(let i=0;i<24;i++){
   let y=i*33-107;
   boulder(x+(rand()-.5)*29,y,17+rand()*23,i);
   if(i%3===0)boulder(x-11*d,y+7,14,i+1);
   if(i%4===1)palm(x+d*5,y+13,.79+rand()*.53);
   if(i%4===3)cactus(x-d*4,y+22,.78+rand()*.5)
  }
  palm(480+d*204,144,.88);cactus(480+d*175,152,.76);
  for(let j=0;j<7;j++)boulder(480+d*(82+j*29),541+rand()*18,21+rand()*24,j);
  cactus(480+d*199,542,.74)
 }
 for(let d of [-1,1]){
  for(let i=0;i<23;i++){
   const yy=(rand()*712)-84,xx=480+d*(563+rand()*190);
   boulder(xx,yy,30+rand()*104,i);
   if(i%3===1)palm(xx,yy+14,.83+1.4*rand())
  }
 }
 for(let j=0;j<22;j++){
  const x=j*55-94;
  boulder(x,-50,33+rand()*49,j);if(j%5===0)palm(x,-27,1.56)
 }
 bake(outcrop);
 function crate(w,d){
  let m=group(scene),wood='#a34b22',edge='#ef942f';
  flare(m,5,3,.3,w*1.9,d*1.9,'#6a2f10',true);box(m,0,0,18,w,d,36,wood);
  for(let i=0;i<4;i++)box(m,(i-1.5)*w*.235,0,36,w*.21,d-4,3,'#bf6724');
  for(let i of [-1,1]){
   box(m,i*(w/2-2.6),0,38,4.9,d,6,edge);
   box(m,0,i*(d/2-2.5),38,w,5,6,edge);
   for(let j of [-1,1]){
    box(m,i*(w/2-3),j*(d/2-3),19,7,7,38,edge);
    tube(m,i*(w/2-3),j*(d/2-3),41,1.8,1.4,steel,1.7,7)
   }
   box(m,0,0,39,6,Math.hypot(w-9,d-9),3.5,edge).rotation.z=i*Math.atan((w-9)/(d-9));
   box(m,0,-d*.5,18,6,4,Math.hypot(w-8,28),edge).rotation.y=i*Math.atan((w-8)/28)
  }
  bake(m);return m
 }
 function barrier(w,d){
  let m=group(scene);
  flare(m,3,3,.3,w*1.87,d*1.71,'#672d17',true);box(m,0,0,7,w,d,14,steel);
  box(m,0,-d*.5,5,w,3,7,tread);
  for(let j=0;j<7;j++)box(m,(j-3)*13,-d*.5-2,6,7,1,8,brass).rotation.y=.45;
  for(let j=-1;j<=1;j++){
   let u=group(m,j*31,0,0);
   const pts=[-11,-d/2,11,-d/2,14,-d/2+5,14,d/2-6,10,d/2,-10,d/2,-14,d/2-6,-14,-d/2+5];
   slab(u,pts,21,22,'#647390',1.2);
   box(u,0,0,32,25,d-8,3,'#a4b1c2');
   box(u,0,0,34,20,d*.6,2,'#6b7f92');
   for(let k=-1;k<=1;k++)box(u,0,k*6,35,16,2.7,1.3,'#2e3245');
   for(let xx of [-9,9])for(let yy of [-d*.37,d*.37])tube(u,xx,yy,35,1.73,2.6,'#414359',1.4,6);
   box(u,0,-d*.5,21,18,3,7,'#394463')
  }
  bake(m);return m
 }
 function target(x){
  const accent=x===162?'#58edff':x===480?'#ff80c7':'#ffda54';
  let o=group(scene);ground(o,x,113);
  flare(o,2,1,.3,126,126,'#502215',true);
  tube(o,0,0,5,44,11,steel,41,12);
  tube(o,0,0,13,38,6,'#435778',35,16);
  let ringlets=group(o,0,0,12);
  for(let j=0;j<12;j++){
   let f=group(ringlets);f.rotation.z=j*turn/12;
   box(f,0,36,3,14,11,8,j%3?'#7b8999':brass)
  }
  bake(ringlets);
  tube(o,0,0,17,32,4,'#131a2e',29,48);
  let neon=ring(o,0,0,19,27,2.5,'!#3afafa');
  ring(o,0,0,20,16,2,'!#ffeeca');
  let core=ball(o,0,0,20,10,10,7,'!'+accent,18);
  let light=flare(o,0,0,26,69,69,accent);
  return (hot,t)=>{
   if(!neon.userData.owned){neon.material=keep(neon.material.clone());neon.userData.owned=true}
   neon.material.color.set(accent);
   core.scale.setScalar(hot?11+sin(7*t):8);
   light.visible=hot;ringlets.rotation.z=t*.76
  }
 }
 function sentinel(friendly){
  let o=group(scene),body=group(o),turret=group(o,0,0,21),barrel=group(turret);
  const main=friendly?'#00bdbc':'#eb2336',edge=friendly?'#4ffff2':'#fe7345',dark=friendly?'#005e77':'#9d0a26',light=friendly?'!#aaffff':'!#ffb767';
  const tracks=[];
  const hull=group(body);
  box(hull,0,0,9,39,62,15,dark);
  for(let d of [-1,1]){
   const x=d*25;
   box(hull,x,0,10,15,62,18,tread);
   let strip=group(body,x,0,0);
   for(let k=-6;k<=6;k++){
    box(strip,0,k*4.6,19,15,3.4,3,'#465264');
    box(strip,d*6.4,k*4.6,18,3,3,6,'#5b6777')
   }
   bake(strip);tracks.push(strip);
   for(let k=-2;k<=2;k++){
    tube(hull,d*33,k*11,11,5.6,2,'#556079',5.6,10).rotation.y=PI/2;
    tube(hull,d*34,k*11,11,3,2,tread,3,8).rotation.y=PI/2;
    tube(hull,d*35,k*11,11,1.56,1.2,'#acb9b9',1.46,8).rotation.y=PI/2
   }
   box(hull,x,0,22,12,45,4,main);
   for(let i=0;i<12;i++)box(hull,d*33.9,(i-5.5)*4.85,18,2.2,4,3,i%3?'#354351':'#5a6c76');
   box(hull,x+6*d,0,24,1.8,44,2,edge);
   box(hull,x,13,25,9,15,3,edge);
   for(let j=-1;j<2;j++)box(hull,x,-11+3*j,24,9,1.4,2,steel);
   box(hull,x,29,14,8,4,5,light);
   box(hull,x,-31,12,10,3,5,'!#ff3f18');
   flare(body,x,32,15,19,19,friendly?'#65ffff':'#ff7340')
  }
  slab(hull,[-18,-25,-13,-31,13,-31,18,-25,19,24,12,30,-12,30,-19,24],17,13,main,1.6);
  box(hull,0,-28,23,24,10,3,dark);
  for(let i=0;i<3;i++)box(hull,0,-29+i*3.3,25,20,1.7,2,steel);
  tube(hull,0,0,23,19,5,steel,17,14);
  bake(hull);
  let head=group(turret);
  slab(head,[-17,-12,-12,-18,12,-18,17,-12,17,9,11,16,-11,16,-17,9],11,13,dark,2);
  slab(head,[-15,-8,-11,-15,11,-15,15,-8,14,9,10,14,-10,14,-14,9],16,7,main,1.8);
  for(let d of [-1,1]){
   box(head,15*d,3,17,4,16,8,edge);
   box(head,10*d,-9,19,4,9,3,steel)
  }
  tube(head,0,-1,21,10,3,steel,10,16);
  tube(head,0,-1,23,8,2,dark,8,16);
  slab(head,[-6,-5,0,5,6,-5,0,-2],25,1,edge,.2);
  box(head,10,10,21,7,6,3,steel);
  box(head,10,12,23,6,2,1,'!#ecfdff');
  for(let d of [-1,1]){
   box(head,d*17,-1,8,3,18,8,main);
   for(let j=-1;j<2;j++)tube(head,d*18.7,j*5.1,8,1.05,1.8,'#eefae5',.86,7).rotation.y=PI/2;
   for(let k=0;k<4;k++)box(head,d*16,6-k*4,18,2.7,2.5,2,steel);
   box(head,d*9,-17,12,7.8,2,4.4,steel);box(head,d*9,-18.4,12,6.4,1.2,2.8,light)
  }
  tube(head,-11,-11,29,.57,24,steel,.34,8).rotation.y=.07;
  ball(head,-10,-11,41,1.4,1.4,1.4,edge);
  ring(head,0,-1,23.5,9,.91,'#92afad');
  bake(head);
  for(const [y0,r,h0,col] of [[21,6,22,tread],[29,4.5,23,'#95adba'],[37,5.5,7,steel],[44,7,10,main],[48,6,4,steel]]){
   tube(barrel,0,y0,12,r,h0,col,r,10).rotation.x=PI/2
  }
  for(let j of [21,25,33,42,46])ring(barrel,0,j,12,j>40?7.11:5.12,.96,j===42?edge:steel,16).rotation.x=PI/2;
  tube(barrel,0,50,12,4.6,1.8,tread,4.6,12).rotation.x=PI/2;
  bake(barrel);
  const shot=flare(barrel,0,51,13,63,63,'#ffcc65');
  flare(o,0,0,.2,118,118,'#602810',true);
  o.scale.setScalar(friendly?1.21:.95);
  return (a,t)=>{
   o.visible=a.hp>0;
   if(!o.visible)return;
   ground(o,a.x,a.y+(friendly?23:16));
   const dir=u=>Math.atan2(-sin(u)/sy,cos(u))-PI/2;
   body.rotation.z=dir(a.dir);turret.rotation.z=dir(a.turret);
   tracks.forEach(strip=>strip.position.y=(a.phase%4.6)-2.3);
   barrel.position.y=-a.kick*82;shot.visible=a.kick>.018;
   shot.scale.setScalar(34+a.kick*415)
  }
 }
 let me=sentinel(true),bots=[sentinel(false),sentinel(false)],marks=[162,480,798].map(target);
 const solid=[[310,188,96,56],[650,188,96,56],[249,312,96,50],[711,312,96,50]];
 for(let [x,y,w,h] of solid)ground(barrier(w,h/sy),x,y+8);
 let boxes=Array.from({length:5},()=>crate(50,51));
 return (hero,enemies,blocks,t)=>{
  camera.position.x=(hero.x-480)*.31;
  let k=0;for(let b of blocks)if(b.crate){
   let object=boxes[k++];object.visible=true;ground(object,b.x,b.y+9);object.rotation.z=b.hp===1?.045:0
  }
  while(k<boxes.length)boxes[k++].visible=false;
  marks.forEach((fn,i)=>fn(hero.lock===i,t));
  bots.forEach((fn,i)=>fn(enemies[i],t));me(hero,t)
 }
};

// Amber Islands. The camera looks slightly down on a strip of floating gardens.
window.ArcStudio.peak=function({T,scene,group,box,mesh,tube,slab,ball,ring,flare,bake,elev,keep,fast,sun,hemi,grain}){
 const {sin,cos,PI,abs,max,min}=Math,sy=sin(elev),sz=cos(elev),turn=2*PI;
 const locate=(o,xx,yy,depth=0)=>o.position.set(xx-480,depth,(270-yy-depth*sy)/sz);
 let seed=20129;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const meadow=['#165843','#1f8f53','#32a52d','#59bc19','#88dc26','#bde83c'];
 const amber='#ff8119',ginger='#f24a0e',butter='#fff3d1',ink='#242238',plum='#582130',blue='#0077e1',red='#ff1946',sky='#46e4ed';
 const gems=['#41ffe6','#ff398e','#ffbd24'];
 function pill(o,x,y,z,r,h,color){
  return mesh(o,new T.CapsuleGeometry(r,h,5,12).rotateX(PI/2),color,x,y,z)
 }
 function fox(){
  // Hinges for the legs, sleeves, scarf, head and ears are independent.
  const root=group(scene),rider=group(root),body=group(rider),torso=group(body,0,0,26);
  const belt=group(torso);
  ball(belt,0,0,-4,14,10,13,'#146dc2',20);
  ball(belt,0,0,4,15,11,16,blue,18);
  ball(belt,0,-7,5,9,4.6,12,butter,14);
  tube(belt,0,0,-8,14,5,'#492239',14,18).scale.y=.78;
  box(belt,0,-11,-8,9,3,6,'#ffaa1b');
  box(belt,0,-13,-8,4,1,3,'#792d17');
  tube(belt,0,0,16,14,9,red,16,16);
  ring(belt,0,0,14,14,2.5,'#eb1041');
  for(let j of [-1,1]){
   let strap=box(belt,j*8,-7,3,4,4,19,'#005495');strap.rotation.y=.19*j;
   box(belt,j*8,-10,4,4,2,3,'#ffba1e')
  }
  bake(belt);
  const face=group(torso,0,0,34),cheeks=group(face);
  let eyes=[],ears=[],arms=[],legs=[];
  ball(cheeks,0,0,0,23,19,21,amber,28);
  ball(cheeks,0,-4,-7,22,17,14,butter,24);
  ball(cheeks,0,-17,-7,12,10,8,butter,20);
  ball(cheeks,0,-26,-4,5.3,3.7,3.3,ink,16);
  ball(cheeks,-1,-29,-2,1.35,.65,.59,'#ffffff',9);
  ball(cheeks,0,-23.8,-10.4,4,1.32,2.1,'#5c2429');
  ball(cheeks,0,-24,-11.1,2.96,1.35,1.3,'#fb596a');
  const strap=ring(cheeks,0,0,8,21,3.8,'#4c2433');strap.scale.y=.83;
  for(let side of [-1,1]){
   let ear=group(face,side*15,0,13);
   let cone=tube(ear,0,1,9,11.5,24,ginger,.8,4);cone.scale.y=.74;
   let inner=tube(ear,0,-3.2,8,8.2,19,'#7b2441',.42,4);inner.scale.y=.73;
   tube(ear,0,-6,5,5,11,'#fc8d79',1,4);
   bake(ear);ears.push(ear);
   ball(cheeks,side*16,-10,-5,10,10,8,butter,13);
   ball(cheeks,side*18,-13,-4,5.8,3.6,2.9,'#ff9c64',13);
   let tuft=tube(cheeks,side*22,-8,-3,6,16,butter,.4,7);tuft.rotation.y=side*1.29;
   let eye=group(face,side*10,-18,1);
   ball(eye,0,0,0,4.1,3.2,6.1,ink,19);
   ball(eye,side*.1,-2.8,2.5,1.73,1,2.09,'#ffffff',12);
   ball(eye,-.85,-3,-1.76,1.03,.51,.84,sky,11);
   eyes.push(eye);
   let brow=ball(cheeks,side*10,-16,8,4.6,2.2,1.58,plum,10);brow.rotation.y=.25*side;
   let glass=group(cheeks,side*10.8,-11,15);glass.rotation.z=.35*side;glass.rotation.x=-.4;
   tube(glass,0,0,0,10,5,'#392537',9.5,18).rotation.x=PI/2;
   ring(glass,0,-3.1,0,8.1,1.45,'#ffad29',28).rotation.x=PI/2;
   ball(glass,0,-3,0,7.4,3,7.5,'#13408a',16);
   ball(glass,0,-4.3,.85,6.1,2.2,5.3,'#0ed2ed',16);
   ball(glass,2,-6.11,3,3.34,.68,1.3,'#d9fcff',11).rotation.y=-.6;
   let leg=group(body,side*7.6,0,17);
   pill(leg,0,0,-4,5.8,7,'#1f3254');
   ball(leg,0,-2,-12,7.2,10.6,6.7,'#552336');
   ball(leg,0,-6,-13,7.4,9,5.3,'#3c2545');
   ball(leg,0,-4,-16,7.9,12.9,2.2,sky);
   tube(leg,0,0,-8,7.3,4,'#ff6d16',7.3,12);
   bake(leg);legs.push(leg);
   let arm=group(torso,15*side,0,9);
   pill(arm,0,0,-4,5.5,10,blue);tube(arm,0,0,-10,6.5,4,sky);
   ball(arm,0,-1,-15,6.3,6.7,6.9,'#482339');ball(arm,-side*4,-4,-13,3.1,4,4,plum);
   bake(arm);arms.push(arm)
  }
  box(cheeks,0,-15,15,8,3,3,'#f2b32f');bake(cheeks);
  const tail=group(body,0,7,20);
  const tailShape=[[-1,0,5],[4,-2,9],[12,-5,11],[21,-4,13],[28,1,12],[34,7,9],[39,14,5],[41,22,.36]];
  const vertices=[],colors=[];
  for(let j=0;j<tailShape.length-1;j++){
   const v=(j,i)=>{
    const [u,z,r]=tailShape[j],th=i*turn/14,a=j/7*1.52-.34;
    return [cos(th)*r,u-sin(a)*sin(th)*r,z+cos(a)*sin(th)*r]
   };
   for(let k=0;k<14;k++){
    let p=v(j,k),q=v(j,k+1),s=v(j+1,k+1),d=v(j+1,k);
    vertices.push(...p,...d,...s,...p,...s,...q);
    for(let a=0;a<6;a++){
     let col=new T.Color(j>4||j===4&&k%2===1&&a>2?butter:j<2?ginger:amber);
     colors.push(col.r,col.g,col.b)
    }
   }
  }
  const fluffy=new T.BufferGeometry();
  fluffy.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  fluffy.setAttribute('color',new T.Float32BufferAttribute(colors,3));fluffy.computeVertexNormals();
  mesh(tail,fluffy,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide}));
  let scarf=group(body,0,8,42),strips=[];
  for(let j=0;j<4;j++){
   let s=group(scarf,0,j*9,0);box(s,0,4,0,3,11,8,j%2?red:'#f21734');strips.push(s)
  }
  return (p,t)=>{
   const air=p.land===-1,u=air?0:min(1,abs(p.vx)/153),step=sin(p.walk)*u;
   const breath=sin(t*5.1),motion=step*step*4;
   locate(root,p.x,p.y+4-motion,-10);
   root.rotation.z=p.f*(.93+u*.18);root.scale.set(1.02,1.02,1-p.blip*1.04);
   rider.rotation.x=(air?.1:-u*.16);face.rotation.z=-p.f*(.36+.14*breath);
   face.rotation.x=.12+.06*breath;face.rotation.y=.056*sin(3*t);torso.position.z=26+breath;
   for(let i=0;i<2;i++){
    const d=i===0?-1:1;
    ears[i].rotation.y=d*(.31+.09*sin(9*t+i));eyes[i].scale.z=Math.abs((t+.4)%3.21-1.5)<.06?.07:1;
    legs[i].rotation.x=air?(d===1?1:-.81):step*d*1.13;
    arms[i].rotation.y=d*(air?.97:.2+.11*breath);arms[i].rotation.x=air?d*1.2:step*d*1.18;
   }
   tail.rotation.x=(air?.38:.16+sin(t*6)*.16+step*.17);tail.rotation.z=.18*sin(t*4);
   strips.forEach((s,j)=>{s.position.z=sin(j*1.83-t*10)*2.6-j*.6;s.rotation.x=cos(j*1.83-t*10)*.21})
  }
 }
 const foxMotion=fox();
 function crystal(parent,x,y,z,size,col){
  const g=group(parent,x,y,z);
  const base=tube(g,0,0,-.36*size,.01,size*1.35,col,size*.61,6);
  tube(g,0,0,.62*size,size*.61,.63*size,col,.06*size,6);
  base.rotation.z=PI/3;
  return g
 }
 // Moss grows in irregular patches, fading to sunlit tips on the outer edge.
 const turf=document.createElement('canvas');turf.width=512;turf.height=320;
 const pen=turf.getContext('2d');
 pen.scale(2.64,2.64);pen.translate(97,60);
 pen.beginPath();pen.ellipse(0,0,96,55,0,0,turn);pen.clip();
 let color=pen.createRadialGradient(0,0,8,0,0,87);
 color.addColorStop(0,'#c3e953');color.addColorStop(.67,'#91cf35');color.addColorStop(1,'#69ad27');
 pen.fillStyle=color;pen.fillRect(-98,-61,197,123);
 for(let i=0;i<2450;i++){
  let x=194*rand()-97,y=118*rand()-59;
  pen.fillStyle=i%4===0?'#ffffc17e':i%3===0?'#458322af':'#638e1a66';
  pen.beginPath();pen.ellipse(x,y,.6+rand()*2,.41+rand()*1.73,rand(),0,turn);pen.fill()
 }
 for(let i=0;i<136;i++){
  let x=210*rand()-105,y=138*rand()-69;
  pen.fillStyle=i%2?'#225d243c':'#ffffaa41';
  pen.beginPath();pen.ellipse(x,y,5+rand()*12,rand()*7,rand(),0,turn);pen.fill()
 }
 const mossMap=keep(new T.CanvasTexture(turf));mossMap.colorSpace=T.SRGBColorSpace;mossMap.anisotropy=6;
 const moss=keep(new T.MeshPhongMaterial({map:mossMap,bumpMap:mossMap,bumpScale:.2,alphaTest:.43,specular:0x172811,shininess:9}));
 const needles=keep(new T.MeshPhongMaterial({color:0x339832,bumpMap:grain,bumpScale:1.46,map:grain}));
 const bark=keep(new T.MeshPhongMaterial({color:0x935430,bumpMap:grain,bumpScale:2.5,map:grain}));
 function evergreen(o,x,y,s){
  const trunk=group(o,x,y,3);trunk.scale.setScalar(s);
  tube(trunk,0,0,12,5,39,bark,3.6,9);
  for(let j=0;j<10;j++){
   const a=j*turn/10;
   let twig=tube(trunk,4.2*cos(a),4.2*sin(a),8,1.12,17,j%2?'#74502c':'#c48541',.4,5);
   twig.rotation.y=.14*cos(a)
  }
  for(let j=0;j<4;j++){
   let height=25+j*10;
   tube(trunk,0,0,height,18-j*3,26,needles,1.8,10);
   for(let m=0;m<8;m++){
    let arm=group(trunk,0,0,height-1);arm.rotation.z=m*turn/8+j;
    const col=['#0b5a47','#138251','#39ad36','#78c72c'][j];
    let b=ball(arm,9-j*1.5,0,1,15-j*1.84,4.4,5.1,col,9);
    b.rotation.y=.43+.13*rand();
    for(let k=0;k<3;k++){
     let tuft=ball(arm,14-j*1.9,3*k-3,0,8.42-j,1.26,1.66,['#369642','#47b13b','#66ce3a','#98e539'][j],7);
     tuft.rotation.y=.53;tuft.rotation.z=(k-1)*.39
    }
   }
  }
 }
 function garden(i){
  const island=group(scene),soil=group(island);
  const palettes=['#ab4f2e','#9c4c38','#823447','#5b3051','#432470'];
  for(let j=0;j<21;j++){
   let a=turn*j/21,h=28+rand()*28,w=14+rand()*17,xx=70*sin(a),yy=34*cos(a);
   const peak=tube(soil,xx,yy,-h*.69,w*.65,h,palettes[j%3],w,7);
   peak.rotation.y=.32*sin(a);peak.rotation.x=-.33*cos(a)
  }
  for(let j=0;j<48;j++){
   let xx=rand()*146-73,yy=-46+11*abs(xx/73),zz=-8-rand()*(84-abs(xx)*.51);
   let r=2+rand()*4.6;
   ball(soil,xx,yy,zz,r,3,r*.84,palettes[j%5],7)
  }
  for(let j=0;j<13;j++){
   let a=j*2.4,r=42*rand(),d=53+rand()*49;
   const stone=tube(soil,cos(a)*r,sin(a)*r*.61,-32-d*.42,4+rand()*12,d,palettes[2+j%3],29,6);
   stone.rotation.y=cos(a)*.38;stone.rotation.x=-sin(a)*.49
  }
  const edge=[-94,-21,-82,-39,-58,-51,-21,-56,43,-52,80,-39,94,-22,94,17,79,38,39,51,-40,51,-77,38,-94,19];
  slab(soil,edge,-17,15,'#347337',3.8);slab(soil,edge,-7,6,'#89d52d',4);
  mesh(soil,new T.PlaneGeometry(194,120),moss,0,0,.72);
  for(let k=0;k<29;k++){
   let xx=-89+k*6.35,yy=-50+16*(xx/90)**2;
   const factor=rand();
   let h=4+rand()*7;
   ball(soil,xx,yy,-8,h,5,h,meadow[k%4+1],9);
   for(let j=0;j<4;j++){
    const d=5+rand()*12;
    let leaf=tube(soil,xx+j,yy-2,1.1,1.25,d,meadow[2+(j+k)%4],.08,4);
    leaf.rotation.y=(j-1.5)*.37+factor*.36
   }
  }
  for(let j=0;j<72;j++){
   let a=turn*j/72,h=7+rand()*7;
   ball(soil,90*sin(a),51*cos(a),-11,11,h,h,meadow[1+j%4],7)
  }
  for(let j=0;j<64;j++){
   let xx=(rand()-.5)*162,yy=(rand()-.5)*64;
   if(abs(xx)<32&&abs(yy)<19)continue;
   let tuft=group(soil,xx,yy,-1);
   for(let d of [-1,0,1]){
    let size=4+rand()*6;
    tube(tuft,d*2,0,size*.42,1.36,size,meadow[2+j%4],.04,4).rotation.y=d*.53
   }
  }
  for(let j=0;j<11;j++){
   let xx=(j%2?1:-1)*(40+rand()*39),yy=rand()*42-10,h=9+rand()*16;
   if(!i&&j%2!==1)continue;
   let plant=group(soil,xx,yy,0);
   tube(plant,0,0,h*.42,.84,h,'#429926',1,5);
   for(let side of [-1,1])ball(plant,side*4,0,h*.41,7,3,2,'#59b925',8).rotation.y=-side*.51;
   for(let k=0;k<5;k++)ball(plant,cos(k*turn/5)*4,-1,h+sin(k*turn/5)*4,3,2.4,3,['#ff4368','#fffde1','#ffa621'][j%3],7);
   ball(plant,0,-3,h,3.2,2.3,3.2,'#ffcd28',8)
  }
  for(let j=0;j<5;j++){
   let xx=[-70,-39,5,49,73][j],count=Math.ceil(rand()*5)+2;
   for(let k=0;k<count;k++){
    ball(soil,xx+sin(k*2)*4,-49+abs(xx)*.089,-13-k*8,5,4,8,meadow[1+k%2],8).rotation.y=k%2?.44:-.44
   }
   if(j%2===0)crystal(soil,xx,-46+abs(xx)*.14,-34-j*3,9,'#00bcb3')
  }
  if(i===0||i===2){
   evergreen(soil,-66,22,i===0?1.13:.94);
   evergreen(soil,-42,26,.48)
  }
  if(i===3){
   littleFlag(soil,65,21)
  }
  if(i){
   tube(soil,0,0,2,26,4,'#6a6684',25,24);
   tube(soil,0,0,5,23,3,'#214669',24,24);
   ring(soil,0,0,6.7,20,2,'!'+gems[i-1]);
  }
  bake(soil);
  const shade=flare(island,0,-6,7.6,71,44,'#17332e',true);
  let stream=[],stage,cryst,halo;
  if(i===1||i===3){
   let color=new T.MeshPhongMaterial({color:0x58ecff,opacity:.81,transparent:true,specular:0xffffff,depthWrite:false});
   for(let n=0;n<5;n++){
    const front=-54+n%2*1.5;
    let xx=i===1?-33:47;
    let waterfall=tube(island,xx+n*3,front,-130,3,260,color,3.6,10);
    stream.push(waterfall)
   }
  }
  if(i){
   stage=group(island,0,0,152);cryst=crystal(stage,0,0,0,24,gems[i-1]);
   halo=flare(stage,0,0,0,140,140,gems[i-1]);
   ring(stage,0,0,0,28,1.39,'!#ffeec8').rotation.x=.22;
  }
  return (pt,p,t,focus,finish)=>{
   locate(island,pt.x,pt.y);
   island.scale.x=pt.w/190;
   const xx=(p.x-pt.x)/island.scale.x;
   shade.visible=abs(xx)<93&&p.y<=pt.y;
   shade.position.x=xx;
   shade.scale.set(68/(1+max(0,pt.y-p.y)/180),43,1);
   if(i){
    stage.position.z=153+4*sin(t*4+i);stage.scale.setScalar(finish?1.69-finish.left:1);
    stage.rotation.z=t*.8;cryst.rotation.z=t*1.8;
    halo.scale.setScalar((focus?151:101)+18*sin(t*4))
   }
   stream.forEach((a,j)=>{a.scale.z=1+.017*sin(t*7+j);a.position.z=-134+1.8*sin(t*8+j)})
  }
 }
 function littleFlag(o,x,y){
  tube(o,x,y,27,1.5,56,'#ebdbbf',1.1,7);
  ball(o,x,y,56,2.4,2.4,2.4,'#f79b27');
  box(o,x+10,y,47,20,1,11,'#fa2040');
  box(o,x+8,y-1,47,3,1,8,'#ffffff');box(o,x+8,y-1,47,8,1,3,'#ffffff')
 }
 const islands=Array.from({length:4},(_,i)=>garden(i));
 let coins=Array.from({length:9},()=>{
  let disc=group(scene);tube(disc,0,0,0,14,4,'#fea609',14,24);
  ring(disc,0,0,2,12,1.6,'#ffe572');ring(disc,0,0,-2,12,1.6,'#fff565');
  for(let d of [-1,1]){
   slab(disc,[0,9,2,2,7,0,2,-2,0,-9,-2,-2,-7,0,-2,2],d*2.4,.83,'#fff3b2',.1)
  }
  bake(disc);flare(disc,0,0,0,48,48,'#ffaf19');return disc
 });
 const distant=[];
 for(let i=0;i<8;i++){
  let layer=group(scene);
  tube(layer,0,0,-24,4,46,'#6276ae',40,7);
  tube(layer,0,0,1,41,5,'#4fa1ae',42,10);
  for(let j=0;j<4;j++){
   let x=j*14-21,h=rand()*49+15;tube(layer,x,0,h*.5,12,h,j%2?'#268e9f':'#39819a',.43,7)
  }
  bake(layer);distant.push(layer)
 }
 return (p,pts,t,goal,wish,finish,items,index)=>{
  hemi.color.set([0xe9f5ff,0xffdccd,0xa4cdff][index%3]);
  sun.color.set([0xffecd7,0xffcb8c,0xa7deff][index%3]);sun.intensity=index%3===2?1.73:2.33;
  foxMotion(p,t);
  distant.forEach((layer,j)=>{
   let x=-40+((j*171+15+t*(j%3+1)*2)%1120);
   locate(layer,x,192+j%3*67+sin(t+j)*7,306+j*8);layer.scale.setScalar(.29+(j%5)*.088)
  });
  islands.forEach((fn,i)=>fn(pts[i],p,t,p.land===i||wish===i,goal===i-1?finish:null));
  items.forEach((o,i)=>{
   let coin=coins[i];coin.visible=!o.taken;
   locate(coin,o.x,o.y+4*sin(t*3+o.x),-2);coin.rotation.set(PI*.5+.14,0,0);
   coin.rotateY(t*3+i*.89)
  })
 }
};
