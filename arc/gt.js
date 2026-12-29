(()=>{
'use strict';
 const T=window.THREE, fallback=window.ArcGames.race;
 if(!T)return;
 window.ArcGames.race=api=>{
   const canvas=document.createElement('canvas');
   const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true});
   if(!gl)return fallback(api);
   let renderer;
   try{
    renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,preserveDrawingBuffer:true});
    const retina=api.ctx.canvas.width>=1800&&!api.demo;
    const fast=!/SwiftShader|llvmpipe/i.test(gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL??gl.RENDERER));
    const hd=retina&&fast;
    renderer.setSize(hd?1920:960,hd?1080:540,false);renderer.outputColorSpace=T.SRGBColorSpace;
    return game(api,renderer)
   }catch(error){
    console.warn('GT WebGL',error);
    renderer?.dispose();renderer?.forceContextLoss();
    return fallback(api)
   }
 };
 function game(api,renderer){
 const {PI,min,max,abs,floor,round,sin,cos,sqrt,exp,atan2,hypot}=Math;
 const TAU=2*PI,lanes=3.93,totalWidth=6.95;
 const clamp=(v,a,b)=>max(a,min(v,b)),sat=v=>clamp(v,0,1),blend=(a,b,k)=>a+(b-a)*k;
 const ease=(a,b,s,dt)=>blend(a,b,1-exp(-s*dt));
 let seed=18907;
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const rand=k=>{const a=sin(k*4513.1617+6.71)*76213.725;return a-floor(a)};
 const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(51,16/9,.09,1450);
 const ctx=api.ctx,texSet=new Set(),materials=new Set(),geoSet=new Set();
 function own(g){geoSet.add(g);return g}
 function basic(color,opts={}){
  const m=new T.MeshBasicMaterial({color,...opts});materials.add(m);return m
 }
 function phong(color,opts={}){
  const m=new T.MeshPhongMaterial({color,shininess:27,specular:0x141823,...opts});materials.add(m);return m
 }
 function mesh(root,geo,mat,x=0,y=0,z=0){
   const m=new T.Mesh(own(geo),mat);root.add(m);m.position.set(x,y,z);return m
 }
 function canvasTexture(w,h,paint){
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
   paint(canvas.getContext('2d'),w,h);
   const tex=new T.CanvasTexture(canvas);texSet.add(tex);tex.colorSpace=T.SRGBColorSpace;
   tex.anisotropy=min(4,renderer.capabilities.getMaxAnisotropy());return tex
 }
 const colorMap=new Map();
 function rgba(hex){
   if(!colorMap.has(hex))colorMap.set(hex,new T.Color(hex));return colorMap.get(hex)
 }
 // Static surfaces are batched by material, including railings, lamps and trees.
 function buffer(){
   const positions=[],colors=[],uv=[];
   function tri(A,B,C,tone,U,V,W){
    positions.push(A.x,A.y,A.z,B.x,B.y,B.z,C.x,C.y,C.z);
    if(tone){
     if(Array.isArray(tone)){for(const col of tone)colors.push(col.r,col.g,col.b)}
     else{const col=rgba(tone);for(let i=0;i<3;i++)colors.push(col.r,col.g,col.b)}
    }
    if(U)uv.push(...U,...V,...W)
   }
   function quad(A,B,C,D,tone){tri(A,B,C,tone);tri(A,C,D,tone)}
   function beam(A,B,width,height,color){
    const axis=B.clone().sub(A).normalize();
    const u=(abs(axis.y)>.95?vec(0,0,1):vec(0,1,0)).cross(axis).normalize();
    const v=axis.clone().cross(u).normalize().multiplyScalar(height*.5);
    u.multiplyScalar(width*.5);
    const points=[];
    for(const p of [A,B])for(let i=0;i<4;i++)points.push(p.clone().addScaledVector(u,i===0||i===3?-1:1).addScaledVector(v,i<2?-1:1));
    for(let i=0;i<4;i++){const j=(i+1)%4;quad(points[i],points[j],points[4+j],points[4+i],color)}
    quad(points[0],points[3],points[2],points[1],color);quad(points[4],points[5],points[6],points[7],color)
   }
   function finish(root,material){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    if(colors.length)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();return mesh(root,g,material)
   }
   return {tri,quad,beam,finish}
 }
 // Shared course frames keep the asphalt, props, suspension and steering in sync.
 const path=s=>28*sin(s*.018+.23)+11*sin(s*.034-1.08);
 const grade=s=>2.1*sin(s*.028-1.13)+3.1*sin(s*.012);
 function frame(s){
  const dx=.504*cos(s*.018+.23)+.374*cos(s*.034-1.08),l=hypot(1,dx);
  const y=grade(s),x=path(s),pitch=.0588*cos(s*.028-1.13)+.0372*cos(s*.012);
  const bank=.046*sin(s*.018+.23)+.022*sin(s*.034-1.08);
  return {angle:-Math.atan(dx),bank,pitch:pitch/l,
    p:(offset=0,h=0)=>vec(x+offset/l,y+h+bank*offset,-s+offset*dx/l)}
 }
 function place(obj,s,x,y=0,yaw=0){
  const f=frame(s);obj.position.copy(f.p(x,y));obj.rotation.set(f.pitch,f.angle+yaw,f.bank,'YXZ')
 }
 const lighting=[
  {top:'#2b3b83',mid:'#936d95',horizon:'#ffa858',sun:'#ffcf65',fog:0xe19170,key:0xffd0a0,water:0x448391},
  {top:'#144c98',mid:'#439ee1',horizon:'#dff7ff',sun:'#fffdeb',fog:0xb6d8ea,key:0xfff8df,water:0x208bb2},
  {top:'#140f3c',mid:'#602e79',horizon:'#fa6f81',sun:'#fff6c6',fog:0xd77190,key:0xff8a67,water:0x523380}
 ];
 let phase=0;
 const sunLight=new T.DirectionalLight(0xffdfab,2);
 const ambient=new T.HemisphereLight(0xe4ebff,0x8a6575,1.58),rim=new T.DirectionalLight(0xbbe0ff,1.05);
 sunLight.position.set(-.65,.73,-.87);rim.position.set(.53,.38,1);
 scene.add(sunLight,ambient,rim);
 const sunDir=vec(-.205,.143,-1).normalize();
 scene.fog=new T.FogExp2(0xffbf80,.0062);
 function backdrop(P){
  const m=new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,depthTest:false,
   uniforms:{upper:{value:new T.Color(P.top)},lower:{value:new T.Color(P.mid)},horizon:{value:new T.Color(P.horizon)},sun:{value:sunDir},sunCol:{value:new T.Color(P.sun)}},
   vertexShader:`varying vec3 dir;
   void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
   fragmentShader:`varying vec3 dir;
   uniform vec3 upper,lower,horizon,sun,sunCol;
   float hash(vec2 p) {return fract(sin(dot(p,vec2(41.,289.)))*34125.3149);}
   float noise(vec2 p) {
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
   }
   void main(){
    vec3 d=normalize(dir);float h=max(d.y,0.);
    vec3 c=mix(horizon,lower,smoothstep(.04,.27,h));
    c=mix(c,upper,smoothstep(.17,.48,h));
    float l=length(d-sun);
    vec2 p=d.xz*vec2(2.9,9.)/(h+.125);
    float n=.55*noise(p)+.25*noise(2.1*p)+.13*noise(p*4.24)+.07*noise(p*8.51);
    c=mix(c,mix(horizon,vec3(1.),.71),smoothstep(.51,.72,n)*.51*smoothstep(.01,.29,h));
    c+=sunCol*(.47*exp(-5.1*l)+1.3*exp(-19.*l)+5.9*(1.-smoothstep(.032,.035,l)));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
  });materials.add(m);return m
 }
 const skies=lighting.map(backdrop);
 const sky=mesh(scene,new T.SphereGeometry(920,36,18),skies[0]);sky.renderOrder=-1000;
 const distant=new T.Group();scene.add(distant);
 // Painted cube environment keeps the reflective clear coat inexpensive on mobile.
 const cube=new T.CubeTexture(Array.from({length:6},(_,i)=>{
    const cx=document.createElement('canvas');cx.width=256;cx.height=256;
    const c=cx.getContext('2d');
    const g=c.createLinearGradient(0,0,0,256);
    g.addColorStop(0,'#7cace5');g.addColorStop(.35,'#ffebde');g.addColorStop(.49,'#ffdae0');
    g.addColorStop(.5,'#4c5b74');g.addColorStop(.7,'#293952');g.addColorStop(1,'#202439');
    c.fillStyle=i===2?'#9fb3df':i===3?'#263444':g;c.fillRect(0,0,256,256);
    if(i!==2&&i!==3)for(let j=0;j<100;j++){
      let x=random()*256,h=random()*36;
      c.fillStyle=`rgba(21,24,58,${random()*.7})`;c.fillRect(x,126-h,random()*21,h);
      if(j%8===2){c.fillStyle='#ffecd3';c.fillRect(x,119,1,7)}
    }
    return cx
 }));
 cube.colorSpace=T.SRGBColorSpace;cube.needsUpdate=true;texSet.add(cube);

 // A layered, seamless noise field shared by shale, asphalt and embankments.
 function textureGrain(w,h,scales){
  const grain=document.createElement('canvas');grain.width=w;grain.height=h;
  const c=grain.getContext('2d');
  c.fillStyle='#888';c.fillRect(0,0,w,h);
  for(const [sx,sy,alpha] of scales){
   const sample=document.createElement('canvas');
   const nw=Math.ceil(w/sx),nh=Math.ceil(h/sy);
   sample.width=nw+1;sample.height=nh+1;
   const p=sample.getContext('2d'),im=p.createImageData(nw+1,nh+1);
   for(let j=0;j<=nh;j++)for(let i=0;i<=nw;i++){
     const k=(j*(nw+1)+i)*4,r=i===nw?im.data[k-i*4]:j===nh?im.data[i*4]:random()*255;
     im.data[k]=im.data[k+1]=im.data[k+2]=r;im.data[k+3]=255
   }
   p.putImageData(im,0,0);
   c.globalAlpha=alpha;
   c.drawImage(sample,-w/(2*nw),-h/(2*nh),w+w/nw,h+h/nh)
  }
  return grain
 }
 const asphalt=canvasTexture(2048,4096,(c,w,h)=>{
  const grain=textureGrain(768,1536,[[117,96,.82],[54,42,.54],[15,32,.34],[3,7,.39],[1,1,.28]]);
  c.drawImage(grain,0,0,w,h);
  const image=c.getImageData(0,0,w,h),pixels=image.data;
  const streak=Array.from({length:w},(_,i)=>random()*6+9*cos(i/20));
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const k=(j*w+i)*4,offset=(i-w/2)*2*totalWidth/w;
   const rut=cos((abs(offset)%lanes-1)*3.22)*4;
   const noise=(pixels[k]-127)*.38+(random()-.5)*58;
   const lum=69-rut+noise+streak[i]*.36+5*(i<155||i>w-155);
   pixels[k]=lum;pixels[k+1]=lum+4;pixels[k+2]=lum+10
  }
  c.putImageData(image,0,0);
  c.lineCap='round';c.lineJoin='round';
  function path(points){
    c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i])
  }
  function crack(x,y,angle,len,width,depth){
   const points=[[x,y]];
   let a=angle;
   for(let u=0;u<len;){
    const step=4+random()*17;
    a=blend(a,angle,.23)+random()*1.23-.615;
    x+=step*cos(a);y+=step*sin(a);u+=step;
    points.push([x,y]);
    if(depth>0&&random()<.072)crack(x,y,a+(random()>.5?.8:-.8),len*(.06+random()*.22),width*.63,depth-1)
   }
   c.save();
   c.translate(1.7,1.6);path(points);c.lineWidth=width+1.2;c.strokeStyle='#e2d2bd3d';c.stroke();
   c.translate(-1.7,-1.6);path(points);c.lineWidth=width*2.6;c.strokeStyle='#15111e3a';c.stroke();
   c.strokeStyle='#0b0c19b5';c.lineWidth=width;c.stroke();c.restore()
  }
  // Isolated repairs with a narrow bitumen edge.
  for(let j=0;j<19;j++){
    const x=75+random()*(w-250),y=140+random()*(h-340),u=90+random()*254,v=u*(.4+random());
    let pts=[];
    for(let i=0;i<15;i++)pts.push([x+u*i/15,y+random()*8]);
    pts.push([x+u+3,y+v],[x+u-8,y+v+random()*10],[x-4,y+v+7]);
    path(pts);c.closePath();
    c.fillStyle=random()>.5?'#9597a324':'#131b302a';c.fill();
    c.lineWidth=2+random()*2;c.strokeStyle='#1f202c59';c.stroke();
    if(j%3===1)crack(x,y,.88,.7*u,2.4,1)
  }
  for(let j=0;j<39;j++){
    const y=56+random()*(h-112);
    crack(random()*w,y,random()*TAU,120+random()*345,1.8+random()*2.8,2)
  }
  for(let j=0;j<8;j++){
    const y=j*h/8+88;
    crack(12,y,.03,w*.93,3.1+random()*2,2)
  }
  for(let i=0;i<12000;i++){
    c.fillStyle=i%2?'#d8d4e33a':'#1114263c';c.fillRect(random()*w,random()*h,random()*5,random()*4)
  }
  // Weathered paint, rubber traces and reflective glass beads.
  for(let x of [-6.13,-lanes/2,lanes/2,6.13]){
    const a=w/2+x*w/(2*totalWidth);
    const edge=abs(x)>5;
    for(let j=0;j<4;j++){
      const y=h*j/4,dy=h/4*(edge?1:.45);
      c.fillStyle='#fff7e6e8';c.fillRect(a-11,y,22,dy);
      if(edge){c.fillStyle='#ffebcd';c.fillRect(a+(x>0?22:-31),y,9,dy)}
      for(let k=0;k<dy*.67;k++){
       c.fillStyle='#42404b69';c.fillRect(a-13+random()*25,y+random()*dy,1+random()*4,1+random()*11)
      }
    }
  }
  for(let j=0;j<14;j++){
    const x=300+random()*(w-660),y=random()*(h-560),len=380+random()*810,offset=random()*207-104;
    for(let k of [0,208]){
     const center=x+k;
     for(let u=-15;u<15;u+=2){
      c.lineWidth=1.8+random()*1.21;c.strokeStyle=random()>.27?'#10111f43':'#0b111d12';
      c.beginPath();c.moveTo(center+u,y);
      c.quadraticCurveTo(center+u+offset*.12,y+len*.51,center+u+offset,y+len);c.stroke()
     }
    }
  }
 });
 asphalt.wrapT=T.RepeatWrapping;
 const rock=canvasTexture(1024,1024,(c,w,h)=>{
   const coarse=textureGrain(w,h,[[121,170,.91],[62,92,.55],[16,41,.52],[8,15,.49],[2,7,.39],[1,2,.33]]);
   c.drawImage(coarse,0,0);const im=c.getImageData(0,0,w,h);
   for(let i=0;i<im.data.length;i+=4){
    const q=im.data[i],v=clamp(105+q*.52+32*sin(q/14)+random()*25,52,255);
    im.data[i]=v;im.data[i+1]=v*.97;im.data[i+2]=v*.93
   }
   c.putImageData(im,0,0);
   for(let j=0;j<500;j++){
     let x=random()*w,y=random()*h;c.strokeStyle=random()>.5?'#2b1f283d':'#fff6d73f';c.lineWidth=random()*4;
     c.beginPath();c.moveTo(x,y);
     for(let k=0;k<5;k++){x+=random()*9-6;y+=random()*21;c.lineTo(x,y)}c.stroke()
   }
 });
 rock.wrapS=rock.wrapT=T.RepeatWrapping;
 const earth=canvasTexture(512,512,(c,w,h)=>{
   c.drawImage(textureGrain(w,h,[[123,153,.87],[35,55,.71],[10,10,.61],[3,3,.48],[1,1,.59]]),0,0);
   for(let k=0;k<25000;k++){
    c.fillStyle=k%3?'#f9edc035':'#271a3937';
    c.fillRect(random()*w,random()*h,random()*4,random()*7)
   }
 });
 earth.wrapS=earth.wrapT=T.RepeatWrapping;
 const tar=phong(0xffffff,{map:asphalt,side:T.DoubleSide,shininess:57,specular:0x403a42,bumpMap:asphalt,bumpScale:.084});
 const cliffs=phong(0xffffff,{map:rock,vertexColors:true,side:T.DoubleSide,shininess:3,specular:0x090909});
 const embankment=phong(0xffffff,{map:earth,vertexColors:true,side:T.DoubleSide,specular:0});


 // Hand-built spruce silhouettes: each bough carries shoots, drooping twigs,
 // deep foliage and an illuminated fringe. Two intersecting crown layers give
 // every pine a solid profile from the road and a different one on the bend.
 const pineMap=canvasTexture(1536,1024,(c,w,h)=>{
  for(let n=0;n<3;n++){
    c.save();c.translate(n*512+256,0);
    c.beginPath();c.rect(-256,0,512,1024);c.clip();
    const bark=c.createLinearGradient(-12,0,12,0);
    bark.addColorStop(0,'#c28b59');bark.addColorStop(.25,'#603831');bark.addColorStop(1,'#301827');
    c.fillStyle=bark;c.beginPath();c.moveTo(-15,1024);c.lineTo(0,5);c.lineTo(15,1024);c.fill();
    function stroke(points,color,size){
     c.beginPath();c.moveTo(points[0],points[1]);
     for(let j=2;j<points.length;j+=2)c.lineTo(points[j],points[j+1]);
     c.strokeStyle=color;c.lineWidth=size;c.stroke()
    }
    const tones=[['#0c2831','#18463d','#235841','#3b6e47','#6c9956','#edbc69'],['#19343b','#174449','#266054','#417158','#7b9a66','#ffd58b'],['#0b2324','#174030','#305333','#527840','#98ae58','#ffff9b']][n];
    for(let row=0;row<175;row++){
      const f=1-row/175,y=f*(785+n*40)+17;
      const d=row%2===1?1:-1;
      const width=(7+216*Math.pow(f,1.2))*(.47+random()*.58)*(1-.15*sin(row*.47));
      const rise=(.09+random()*.31)*width;
      const end=y+rise;
      const crown=x=>blend(y,end,x)+width*.14*sin(x*PI);
      stroke([0,y,d*width*.57,crown(.57),d*width,end],tones[0],1+f*6);
      for(let i=0;i<19;i++){
        const a=.07+i*.048,b=width*a,x=b*d,v=crown(a);
        const L=(12+random()*32)*(1.3-a*.4)*(.22+.78*f);
        const u=x+d*L*.67,j=v+L*(random()-.19);
        stroke([x,v,u,j],tones[1+floor(random()*2)],L*.21);
        const k1=2+floor(random()*2),k2=random()>.94&&d<0?5:4;
        for(let t=0;t<5;t++){
         const k=t/5,r=blend(x,u,k),s=blend(v,j,k),l=(.3+random()*.7)*L*.7;
         stroke([r,s,r+l*d*.7,s+l],tones[k1],1+random()*4);
         stroke([r,s-1,r+l*d,s-l*(random()*.65)],tones[random()>.91?k2:k1],1+random()*3)
        }
      }
    }
    c.restore()
  }
 });
 const trees=basic(0xf2ffea,{map:pineMap,side:T.DoubleSide,alphaTest:.38,alphaToCoverage:true});
 const alpine=basic(0xffffff,{map:rock,vertexColors:true,side:T.DoubleSide,fog:false});
 // Multiple ridge lines, with a serrated crest, rock strata, snow and talus.
 for(let layer=0;layer<3;layer++){
  const b=buffer(),rings=[],N=560;
  for(let j=0;j<N;j++){
    const a=j*TAU/N,r=412-layer*103+18*sin(a*16)+9*cos(a*6);
    let h=(.24+.069*cos(a*15)+.035*sin(31*a)+.18*(.5+.5*sin(a*6.3))+.018*rand(j+17)+.026*sin(a*93)+.009*cos(208*a))*(1-layer*.26);
    h*=(.20+.32*min(1,abs(sin(a+.22))*2))*(1-.09*layer);
    const pt=(rr,y,da=0)=>vec(rr*sin(a+da),r*y,-rr*cos(a+da));
    rings.push([pt(r,h),pt(r-17,h*(.76+rand(j+12)*.21),.007),pt(r-43,h*(.34+rand(j+13)*.32),.018),pt(r-66,h*.127,.046),pt(r-77,-.116,.06)])
  }
  const low=[0xd6b29a,0x987386,0x58516e],high=[0xffc8ae,0xffb784,0xba8192];
  const shades=rings.map((cols,i)=>cols.map((point,k)=>{
   const next=rings[(i+1)%N][k],prev=rings[(N+i-1)%N][k];
   const sunlit=sat(.62+(next.y-prev.y)*.07+sin(i*.07)*.15);
   const snow=sat((point.y-48)/12);
   return new T.Color(low[layer]).lerp(new T.Color(high[layer]),sat(point.y/(52-14*layer)))
    .lerp(new T.Color(0xfff5d5),snow).multiplyScalar(.71+sunlit*.6)
  }));
  for(let j=0;j<N;j++){
   const A=rings[j],B=rings[(j+1)%N];
   for(let k=0;k<4;k++){
     const p=A[k],q=B[k],d=A[k+1],e=B[k+1],snow=layer===0&&p.y>62+k*22;
     const U=[j/16,k*.88],V=[(j+1)/16,k*.88],W=[(j+1)/16,(k+1)*.88],Z=[j/16,(k+1)*.88];
     const A1=shades[j],B1=shades[(j+1)%N];
     b.tri(p,q,e,[A1[k],B1[k],B1[k+1]],U,V,W);
     b.tri(p,e,d,[A1[k],B1[k+1],A1[k+1]],U,W,Z)
   }
  }
  b.finish(distant,alpine)
 }
 const shimmer=canvasTexture(512,512,(c,w,h)=>{
   c.drawImage(textureGrain(w,h,[[39,6,.51],[23,2,.67],[8,1,.47]]),0,0);
   for(let j=0;j<1000;j++){c.fillStyle='#ffffff43';c.fillRect(random()*w,random()*h,4+random()*20,1)}
 });
 shimmer.wrapS=shimmer.wrapT=T.RepeatWrapping;shimmer.repeat.set(14,14);
 const water=mesh(scene,new T.PlaneGeometry(999,999),phong(0x318bb0,{map:shimmer,bumpMap:shimmer,bumpScale:.1,shininess:64,specular:0xffcca3}),0,-14);
 water.rotation.x=-PI/2;

 const props=phong(0xffffff,{vertexColors:true,side:T.DoubleSide,specular:0x050711});
 const signs=basic(0xffffff,{vertexColors:true,side:T.DoubleSide});
 const shadows=basic(0x192442,{transparent:true,opacity:.36,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1});
 const world=new T.Group();scene.add(world);
 
 function chunk(start,end){
   const road=buffer(),b=buffer(),lights=buffer(),shade=buffer(),foliage=buffer(),grass=buffer(),stone=buffer();
   function cable(a,q,r,col){
     const dir=q.clone().sub(a).normalize(),u=vec(1,0,0).cross(dir).normalize();
     const v=dir.clone().cross(u).normalize(),ring=[];
     for(let i=0;i<7;i++){
      const d=u.clone().multiplyScalar(cos(i*TAU/7)*r).addScaledVector(v,sin(i*TAU/7)*r);
      ring.push([a.clone().add(d),q.clone().add(d)])
     }
     for(let i=0;i<7;i++){
       const c=ring[i],d=ring[(i+1)%7];b.quad(c[0],d[0],d[1],c[1],col)
     }
   }
   const root=new T.Group();world.add(root);
   const bridge=s=>Math.floor((s+26)/225)%2===0;
   const pt=(s,x,y)=>frame(s).p(x,y);
   function pine(s,x,y,h){
   const variant=floor(rand(s+x)*3),u=(variant+.001)/3,v=(variant+.999)/3;
   const center=pt(s,x,y-1.02),span=h*(.24+.14*rand(s*x));
   for(let j=0;j<3;j++){
    const a=j*PI/3+rand(s),dx=span*cos(a),dz=span*sin(a);
    const A=center.clone().add(vec(-dx,0,-dz)),B=center.clone().add(vec(dx,0,dz));
    const C=B.clone().add(vec(0,h+1.02,0)),D=A.clone().add(vec(0,h+1.02,0));
    foliage.tri(A,B,C,null,[u,0],[v,0],[v,.999]);foliage.tri(A,C,D,null,[u,0],[v,.999],[u,.999])
   }
   b.beam(center.clone().add(vec(0,-.86,0)),center.clone().add(vec(0,.4*h,0)),.2,.21,0x674435)
 }
function tower(s){
    const steel=0xae312d,orange=0xdf5541;
    for(let d of [-1,1]){
      const x=8.7*d;
      b.beam(pt(s,x,-16),pt(s,x,19.8),1.5,1.65,steel);
      for(let k=0;k<6;k++){
        const y=1.6+k*3;
        b.beam(pt(s,x,y),pt(s,x,y+.15),1.835,1.99,0x751f2b);
        b.beam(pt(s,x,y+.16),pt(s,x,y+.21),1.85,2.0,0xc64b35)
      }
      for(let side of [-1,1]){
        const offset=x+side*.718;
        b.beam(pt(s-.82,offset,.31),pt(s-.82,offset,19.63),.19,.16,0xb53521);
        for(let j=0;j<14;j++){
         const y=1.4+j*1.35;
         b.beam(pt(s-1,offset,y),pt(s-.87,offset,y),.1,.1,0xfe9279)
        }
      }
      b.beam(pt(s,x,1),pt(s,d*8.25,20.2),1.36,1.2,orange);
      b.beam(pt(s,x,19.6),pt(s,x,20.6),1.9,1.9,steel);
      lights.beam(pt(s,x,20.45),pt(s,x,20.67),1.95,1.95,0xffd27b);
      b.beam(pt(s,x,9.6),pt(s,0,15),.62,.54,steel);
      b.beam(pt(s,x,15),pt(s,0,9.6),.56,.55,orange);
      for(let j=0;j<4;j++){
       const y=1.7+j*.78;
       lights.beam(pt(s-1,d*9.1,y),pt(s-1,d*7.9,y+.68),.27,.31,0xffd777)
      }
    }
    for(let y of [9.6,15,18.7])b.beam(pt(s,-8.6,y),pt(s,8.6,y),1.4,1.12,orange);
    shade.quad(pt(s-3,-6.9,.035),pt(s-3,6.9,.035),pt(s+1,6.9,.035),pt(s+1,-6.9,.035))
   }
   for(let s=start;s<end;s+=3){
     const t=s+3,A=frame(s),B=frame(t),a=A.p(-totalWidth),b0=A.p(totalWidth),c=B.p(totalWidth),d=B.p(-totalWidth);
     road.tri(a,b0,c,null,[0,s/48],[1,s/48],[1,t/48]);road.tri(a,c,d,null,[0,s/48],[1,t/48],[0,t/48]);
     let on=bridge(s),offset=((s+45000)%450);
     if([36,141].includes(offset))tower(s);
     for(let side of [-1,1]){
      const p=(f,x,h=0)=>f.p(side*x,h);
      b.quad(p(A,6.9,-.02),p(A,7.35,.11),p(B,7.35,.11),p(B,6.9,-.02),0x938383);
      b.quad(p(A,7.35,.07),p(A,7.35,-2),p(B,7.35,-2),p(B,7.35,.07),0x4a4856);
      const kerb=s%6===0?0xef542d:0xfffded;
      b.quad(p(A,6.38,.032),p(A,6.91,.032),p(B,6.91,.032),p(B,6.38,.032),kerb);
      b.beam(p(A,7,0),p(A,7,.94),.12,.16,0x464752);
      if(side<0){
        shade.quad(p(A,6.86,.038),p(A,5.9,.038),p(B,5.9,.038),p(B,6.86,.038));
        if(s%12===0){
         shade.quad(p(A,6.92,.038),p(A,6.41,.038),p(B,2.31,.038),p(B,2.82,.038))
        }
        if(!on&&s%9===0){
         const a=pt(s,-6.89,.044),z=pt(s+6,3.8,.044);
         shade.tri(a,z,pt(s+1,-6.89,.044));
         for(let k=0;k<4;k++){
          const q=.17+.152*k;
          shade.tri(pt(s+6*q+1.9,-6.89+(q+.33)*10.69,.044),pt(s+6*q-1.6,-6.89+q*10.69,.044),pt(s+6*q+1.6,-6.89+q*10.69,.044));
         }
        }
      }
      for(let u of [.47,.86]){
       b.beam(p(A,7,u),p(B,7,u),.135,.19,0x98a8af);
       b.beam(p(A,6.933,u+.044),p(B,6.933,u+.044),.077,.059,0xf0ede0);
       b.beam(p(A,6.906,u-.01),p(A,6.906,u+.024),.062,.078,0x3b414f)
      }
      if(s%12===0)lights.beam(p(A,6.91,.76),p(A,6.91,.97),.3,.27,side<0?0xffe98f:0xff5843);
      if(on){
       const wire=v=>v<36?max(1.4,18+(v-36)*.31):v>141?max(1.4,18-(v-141)*.31):3.6+14.4*((v-88.5)/52.5)**2;
       const y=wire(offset);
       cable(p(A,8.32,y),p(B,8.32,wire(offset+3)),.143,0xce4330);
       b.beam(p(A,8.32,y+.087),p(A,8.32,y-.13),.29,.32,0x982b1b);
       b.beam(p(A,8.32,0),p(A,8.32,y),.084,.084,0xffab77);
       if(s%15===0)b.beam(p(A,7,-.62),p(A,8.49,.08),.5,.45,0xae2529)
      }else{
       const ground=(s,f,k)=>{
        let x=[7,10,20,38,65][k],h=[-.27,-.86,3,9,20][k];
        if(k>=2)h+=rand(s+k)*k*3.4+5*sin(s*.07);
        if(side<0&&k>1)h*=-.55;
        if(k>1)h*=sat((min(((s+27)%450)-225,450-((s+27)%450)))/30);
        return p(f,x,h)
       };
       for(let k=0;k<4;k++){
        const tone=[0xc4d67a,0xb4bd72,0xb7ad8b,0xa58b81][k];
        const a1=ground(s,A,k),a2=ground(t,B,k),a3=ground(t,B,k+1),a4=ground(s,A,k+1);
        const m=k<2?grass:stone;
        m.tri(a1,a2,a3,tone,[s/12,k],[t/12,k],[t/12,k+1]);
        m.tri(a1,a3,a4,tone,[s/12,k],[t/12,k+1],[s/12,k+1]);
        if(bridge(s-3)!==on||bridge(t)!==on){
          const last=bridge(t)!==on;
          const l=ground(last?t:s,last?B:A,k),r=ground(last?t:s,last?B:A,k+1);
          const A1=vec(r.x,-18,r.z),B1=vec(l.x,-18,l.z);
          stone.tri(l,r,A1,0xa08279,[0,0],[1,0],[1,1]);
          stone.tri(l,A1,B1,0x927668,[0,0],[1,1],[0,1])
        }
       }
       if(rand(s*11+side)>.25)pine(s,side*(11+rand(s+side)*3),-1,5+rand(s+side)*10);
       for(let i=0;i<26;i++){
         const x=side*(7.56+rand(i*side+s)*2.6),ds=s+rand(i*13+s)*3;
         const height=.21+rand(i+s)*.82;
         const base=pt(ds,x,-.5);
         b.tri(base,base.clone().add(vec(.08,.12,.07)),base.clone().add(vec(.11,height,.14)),i%3?0x758a3a:0xc3a343)
       }
       if(s%6===0)pine(s+1.55,side*9.1,-.72,1.6+rand(8*s)*2.1);
       if(side===1&&s%6===0)pine(s,17+rand(s)*5,1,12+rand(2*s)*7)
      }
      if(s%36===0){
        const steel=0x485467;
        cable(p(A,7.43,0),p(A,7.43,7),.103,steel);
        cable(p(A,7.43,0),p(A,7.43,1.3),.155,0x313645);
        cable(p(A,7.43,7),p(A,5.45,7.76),.075,steel);
        b.beam(p(A,7.43,6.63),p(A,5.77,7.65),.06,.068,steel);
        b.beam(p(A,5.5,7.78),p(A,4.52,7.78),.5,.2,steel);
        lights.beam(p(A,5.45,7.63),p(A,4.55,7.63),.4,.1,0xfff2b2)
      }
      if(s%18===0&&A.bank*side>.011){
        b.beam(p(A,7.4,.3),p(A,7.4,2.85),.09,.09,0x524b61);
        b.beam(p(A,6.66,2.28),p(A,8.15,2.28),.16,1.56,0x14131b);
        const f=frame(s-.1);
        lights.beam(p(f,7.78,1.7),p(f,7.05,2.3),.19,.29,0xffd349);
        lights.beam(p(f,7.78,2.87),p(f,7.05,2.3),.19,.29,0xffd349)
      }
     }
   }
   road.finish(root,tar);b.finish(root,props);lights.finish(root,signs);shade.finish(root,shadows);
   foliage.finish(root,trees);grass.finish(root,embankment);stone.finish(root,cliffs)
   root.userData={start,end}
 }
 let extent=-90;
 function extend(s){
   while(extent<s+342){chunk(extent,extent+90);extent+=90}
   for(const group of [...world.children])if(group.userData.end<s-45){
    group.traverse(obj=>{if(obj.geometry){obj.geometry.dispose();geoSet.delete(obj.geometry)}});
    world.remove(group)
   }
 }


 const dark=phong(0x0b121d,{specular:0x393f57,side:T.DoubleSide});
 const glass=phong(0x050b18,{envMap:cube,combine:T.MixOperation,reflectivity:.19,shininess:82,specular:0xa8cee9,side:T.DoubleSide});
 const rubber=phong(0x11121a,{specular:0x161219});
 const metal=phong(0xb3b4c0,{envMap:cube,combine:T.MixOperation,reflectivity:.54,specular:0x7e8080});
 const well=basic(0x070813);
 const texShadow=canvasTexture(128,256,(c,w,h)=>{
  const g=c.createRadialGradient(64,64,0,64,64,64);
  c.scale(1,2);g.addColorStop(0,'#0b0512');g.addColorStop(.57,'#090414d8');g.addColorStop(1,'#0d061100');
  c.fillStyle=g;c.fillRect(0,0,w,w)
 });
 const contact=basic(0xffffff,{map:texShadow,transparent:true,depthWrite:false,side:T.DoubleSide});
 const glowMap=canvasTexture(128,128,c=>{
  let g=c.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'#fff');g.addColorStop(.2,'#ffffff77');g.addColorStop(.5,'#ffffff21');g.addColorStop(1,'#ffffff00');
  c.fillStyle=g;c.fillRect(0,0,128,128)
 });
 function halo(root,x,y,z,width,hue){
  const m=new T.SpriteMaterial({map:glowMap,color:hue,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  materials.add(m);
  const s=new T.Sprite(m);s.scale.setScalar(width);s.position.set(x,y,z);root.add(s);return s
 }
 const boxGeo=own(new T.BoxGeometry()),rearRubber=own(new T.CylinderGeometry(.371,.371,.323,28));
 const rimGeo=own(new T.CylinderGeometry(.253,.253,.026,24));
 const spokeGeo=own(new T.CylinderGeometry(.225,.225,.032,24));
 const pipeGeo=own(new T.CylinderGeometry(.081,.081,.137,20));
 const blackPipe=own(new T.CylinderGeometry(.067,.067,.145,20));
 function cuboid(root,m,w,h,d,x,y,z,rot=0){
  const obj=mesh(root,boxGeo,m,x,y,z);obj.scale.set(w,h,d);obj.rotation.x=rot;return obj
 }
 const airGrid=phong(0xffffff,{map:canvasTexture(512,96,(c,w,h)=>{
   c.fillStyle='#090912';c.fillRect(0,0,w,h);
   c.lineWidth=1.55;c.strokeStyle='#404151';
   for(let i=0;i<44;i++)for(let j=0;j<9;j++){
    c.beginPath();for(let k=0;k<=6;k++){
     const a=TAU*k/6;c.lineTo(i*12+8*cos(a),j*13.86+6.93*(i%2)+8*sin(a))
    }
    c.stroke()
   }
 })});
 const lensGeo=own(new T.SphereGeometry(1,22,14));
 function curved(root,mat,x,y,z,w,h,d){
    const m=mesh(root,lensGeo,mat,x,y,z);m.scale.set(w,h,d);return m
 }
 const plate=basic(0xffffff,{map:canvasTexture(256,80,(c,w,h)=>{
  c.fillStyle='#fff7da';c.fillRect(0,0,w,h);c.fillStyle='#15152b';
  c.font='900 italic 65px Arial';c.textAlign='center';c.fillText('GT 47',128,65)
 })});
 const tail=basic(0xff1c27),tLED=basic(0xfff4cc),turboBlue=basic(0xa3faff);
 // Lofts through successive body cross-sections give the coupe its haunches,
 // overhangs, wheel clearance and continuously shaded bonnet.
 function shell(root,profiles,material,smooth=true){
   const vertices=[],idx=[];
   if(smooth){
      // Refine both the transverse and longitudinal sections before building
      // the indexed shell. Crease the roof edges and roll the wheel arches.
      const cut=(ring,k=.20)=>ring.flatMap((p,j)=>{
       const q=ring[(j+1)%ring.length];
       return [p.clone().lerp(q,k),q.clone().lerp(p,k)]
      });
      profiles=profiles.map(ring=>cut(ring,ring.length>8?.18:.11));
      const refined=[];
      for(let j=0;j<profiles.length-1;j++){
        const current=profiles[j],next=profiles[j+1];
        if(!j)refined.push(current);
        refined.push(current.map((p,k)=>p.clone().lerp(next[k],.23)),next.map((p,k)=>p.clone().lerp(current[k],.23)))
      }
      refined.push(profiles.at(-1));profiles=refined
   }
   const n=profiles[0].length;
   for(let j=0;j<profiles.length;j++){
    for(let i=0;i<n;i++){
     const p=profiles[j][i];vertices.push(p.x,p.y,p.z);
     if(!j)continue;
     const a=j*n+i,b=j*n+(i+1)%n;
     idx.push(a-n,b-n,b,a-n,b,a)
    }
   }
   for(let i=1;i<n-1;i++){
    const j=(profiles.length-1)*n;
    idx.push(0,i+1,i,j,j+i,j+i+1)
   }
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(idx);
   if(!smooth)g=g.toNonIndexed();
   g.computeVertexNormals();return mesh(root,g,material)
 }
 function vehicle(col,hero=false){
  const car=new T.Group();scene.add(car);
  const body=new T.Group();car.add(body);
  const paint=phong(col,{envMap:cube,combine:T.AddOperation,reflectivity:.078,shininess:84,specular:0xfda88d,side:T.DoubleSide});
  // Graphite twin stripes on painted panels follow the actual body contours.
  if(hero){
   paint.customProgramCacheKey=()=> 'gt-paint-v2';
   paint.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 gtLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n gtLocal=position;');
    shader.fragmentShader='varying vec3 gtLocal;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float center=abs(gtLocal.x);
      float stripe=smoothstep(.015,.022,center)*(1.-smoothstep(.122,.129,center));
      float edge=smoothstep(.143,.149,center)*(1.-smoothstep(.162,.168,center));
      if(gtLocal.y>.445 && gtLocal.z<2.242){
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.014,.026),stripe);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.63,.31,.18),edge);
      }
      diffuseColor.rgb*=.91+.09*sin(56.*gtLocal.x+.6)*sin(26.*gtLocal.z);`)
   }
  }
  const wheels=[],nitro=[];
  const aero=buffer(),trim=buffer(),led=buffer();
  const shadow=mesh(car,new T.PlaneGeometry(3.48,6.62),contact,0,.039,.03);shadow.rotation.x=-PI/2;
  const panels=[
   [-2.38,.85,.45,.19],[-2.2,1.0,.58,.16],[-1.69,1.07,.74,.18],[-1.37,1.075,.77,.19],
   [-.78,1.011,.755,.2],[-.26,.985,.78,.2],[.47,1.04,.8,.195],[1.06,1.09,.86,.19],
   [1.42,1.142,.916,.2],[1.77,1.135,.891,.21],[2.08,1.104,.817,.22],[2.205,1.047,.806,.223],[2.245,.985,.736,.237]
  ].map(([z,w,h,l])=>[
    vec(-w*.85,l,z),vec(w*.85,l,z),vec(w*.985,l+.108,z),vec(w,h-.12,z),
    vec(w*.937,h-.025,z),vec(w*.782,h+.016,z),vec(.608*w,h-.026,z),
    vec(.25*w,h-.019,z),vec(-.25*w,h-.019,z),vec(-.608*w,h-.026,z),
    vec(-w*.782,h+.016,z),vec(-w*.937,h-.025,z),vec(-w,h-.12,z),vec(-w*.985,l+.108,z)
  ]);
  shell(body,panels,paint);
  // Blacked out glass, roof skin and A/C pillars.
  const roof=[[-1.23,.7,.852],[-.96,.866,.822],[-.35,1.194,.726],[-.21,1.245,.705],[.42,1.264,.72],[.7,1.22,.737],[1.46,.84,.856]];
  shell(body,roof.map(([z,h,w])=>[vec(-.91,.69,z),vec(.91,.69,z),vec(w,h-.019,z),vec(w*.82,h,z),vec(-w*.82,h,z),vec(-w,h-.019,z)]),glass);
  shell(body,[[-.34,1.21,.714],[-.195,1.268,.716],[.391,1.297,.724],[.73,1.228,.744]].map(([z,h,w])=>[
   vec(-w,h-.05,z),vec(w,h-.05,z),vec(w*.89,h-.012,z),vec(w*.7,h,z),vec(-w*.7,h,z),vec(-w*.89,h-.012,z)
  ]),paint);
  for(let d of [-1,1]){
   const P=(x,y,z)=>vec(d*x,y,z);
   for(let i=0;i<roof.length-1;i++){
    const [z,h,w]=roof[i],[u,b,r]=roof[i+1];
    const width=i<3?.06:.095;trim.beam(P(w,h-.013,z),P(r,b-.013,u),width,.053,col)
   }
   trim.beam(P(.722,1.229,.60),P(.955,.793,1.52),.212,.132,col);
   aero.beam(P(.915,.76,-.81),P(1.156,.932,-.76),.055,.074,0x10111d);
   curved(body,paint,d*1.145,.951,-.774,.137,.064,.098);
   curved(body,glass,d*1.145,.946,-.712,.114,.049,.045);
   aero.beam(P(.981,.179,-1.87),P(1.076,.185,1.88),.105,.108,0x111326);
   aero.quad(P(1.021,.271,-.54),P(1.06,.69,.82),P(1.062,.521,.89),P(1.055,.24,.66),0x121221);
   trim.beam(P(1.025,.302,-.35),P(1.07,.64,.76),.034,.054,col);
   if(hero)for(let j=0;j<4;j++){
     aero.beam(P(.843,.875,1.42+j*.102),P(.956,.851,1.42+j*.102),.067,.022,0x101221)
   }
   for(let z of [-1.49,1.47]){
    const wheel=new T.Group();wheel.position.set(d*(z>0?.964:.933),.372,z);car.add(wheel);wheels.push(wheel);
    mesh(wheel,rearRubber,rubber).rotation.z=PI/2;
    mesh(wheel,rimGeo,metal,d*.166).rotation.z=PI/2;
    mesh(wheel,spokeGeo,dark,d*.177).rotation.z=PI/2;
    if(hero){
      for(let i=0;i<5;i++){
       const a=i*PI/5;
       cuboid(wheel,metal,.02,.035,.462,d*.199,0,0,a)
      }
      mesh(wheel,pipeGeo,paint,d*.17).rotation.z=PI/2
    }
   }
  }
  for(let k=0;k<5;k++){
   const y=1.164-.069*k;
   aero.beam(vec(-.648,y,.847+k*.154),vec(.648,y,.847+k*.154),.08,.026,0x151a28)
  }
  // Lightbar, grille, diffuser fins, exhaust rings and wing.
  cuboid(body,dark,1.92,.158,.06,0,.622,2.245);
  for(let d of [-1,1])curved(body,dark,d*.93,.622,2.246,.091,.077,.042);
  if(hero){
    mesh(body,new T.PlaneGeometry(1.76,.143),airGrid,0,.609,2.277);
    mesh(body,new T.PlaneGeometry(.911,.184),airGrid,0,.331,2.303);
    curved(body,metal,0,.601,2.298,.068,.044,.013);
    curved(body,dark,0,.601,2.309,.053,.03,.012);
    const badge=buffer();badge.beam(vec(-.022,.589,2.326),vec(.009,.616,2.326),.01,.011,0xffbc41);badge.beam(vec(.001,.589,2.326),vec(.031,.616,2.326),.01,.011,0xff4141);badge.finish(body,signs)
  }
  cuboid(body,tail,1.934,.028,.073,0,.659,2.25);
  cuboid(body,dark,1.836,.181,.105,0,.258,2.241);
  for(let d of [-1,1])curved(body,dark,d*.907,.258,2.241,.092,.091,.055);
  cuboid(body,well,1.41,.159,.104,0,.376,2.216);
  for(let d of [-1,1]){
   const P=(x,y,z)=>vec(d*x,y,z);
   led.beam(P(.47,.661,2.287),P(.961,.661,2.287),.016,.023,0xfff4d2);
   led.beam(P(.964,.661,2.287),P(.83,.568,2.287),.02,.038,0xff2222);
   led.beam(P(.834,.573,2.287),P(.601,.573,2.287),.019,.027,0xff9988);
   led.beam(P(.564,.617,2.296),P(.903,.617,2.296),.02,.021,0xff4343);
   led.beam(P(.64,.531,-2.18),P(.921,.584,-2.16),.042,.051,0xffefba);
   if(hero){
     const spill=mesh(body,new T.PlaneGeometry(1.18,2.73),basic(0xff2715,{transparent:true,opacity:.34,map:glowMap,depthWrite:false,blending:T.AdditiveBlending}),d*.752,.062,2.39);
     spill.rotation.x=-PI/2;
     halo(body,d*.767,.633,2.318,.7,0xff1405);
     halo(body,d*.9,.641,2.32,.43,0xff2704)
   }
   aero.beam(P(.89,.254,2.31),P(1.109,.132,2.31),.116,.063,0x080d19);
   aero.beam(P(.404,.23,2.314),P(.62,.149,2.314),.12,.094,0x080d14);
   aero.beam(P(.42,.823,1.862),P(.42,1.072,2.15),.064,.081,0x111324);
   if(hero){
    const rim=buffer();
    rim.beam(P(.418,.839,1.866),P(.418,1.072,2.17),.015,.093,0xdfdbed);
    rim.beam(P(.718,.869,1.641),P(.691,.777,2.139),.018,.019,0xffb077);
    for(let j=0;j<3;j++)rim.beam(P(.759+j*.057,.802,2.196),P(.803+j*.057,.808,2.166),.022,.018,0x191625);
    rim.finish(body,props)
   }
   aero.beam(P(1.06,1.055,1.939),P(1.097,1.115,2.238),.038,.147,0x111223);
   trim.beam(P(1.06,1.128,1.942),P(1.097,1.187,2.238),.043,.013,col);
   for(let x of [.632,.811]){
    mesh(body,pipeGeo,metal,d*x,.287,2.292).rotation.x=PI/2;
    mesh(body,blackPipe,well,d*x,.287,2.297).rotation.x=PI/2;
    if(hero){
     const jet=new T.Group();body.add(jet);jet.position.set(d*x,.287,2.381);nitro.push(jet);
     const core=mesh(jet,new T.ConeGeometry(.069,.65,12),turboBlue,0,0,.325);core.rotation.x=PI/2;
     halo(jet,0,0,.18,.87,0x11c8ff);halo(jet,0,0,.4,.51,0x6997ff);
     jet.visible=false
    }
   }
  }
  for(let i=-3;i<=3;i++){
    aero.beam(vec(i*.118,.147,2.032),vec(i*.118,.179,2.401),.029,.13,0x19192c)
  }
  aero.beam(vec(-1.044,.136,2.335),vec(1.044,.136,2.335),.122,.045,0x0b0e1b);
  curved(body,dark,0,1.069,2.084,1.161,.048,.174);
  aero.beam(vec(-1.078,1.071,2.084),vec(1.078,1.071,2.084),.235,.045,0x1a182b);
  trim.beam(vec(-1.078,1.102,2.187),vec(1.078,1.102,2.187),.038,.024,col);
  aero.finish(body,props);trim.finish(body,props);led.finish(body,signs);
  mesh(body,new T.PlaneGeometry(.428,.133),plate,0,.409,2.312);
  return {car,body,wheels,nitro}
 }
 const local=vehicle(0xff0802,true);
 const traffic=[0x027cff,0xffad11,0x37c8f3,0x7b2d99,0xf3dc14].map(c=>vehicle(c));
 const neon=[0x20daff,0xff7fde,0xffd342];
 const portal=new T.Group();scene.add(portal);
 const boards=[];
 for(let i=0;i<3;i++){
   const tex=canvasTexture(1024,288,()=>{}),x=(i-1)*lanes;
   boards.push(tex);
   mesh(portal,new T.PlaneGeometry(3.87,1.08),basic(0xffffff,{map:tex}),x,4.3,.18);
   cuboid(portal,dark,3.92,1.15,.31,x,4.3,0);
   const m=basic(neon[i]);
   for(let d of [-1,1]){
    const a=x+d*(lanes/2-.057);
    cuboid(portal,dark,.103,3.91,.26,a,1.93,0);cuboid(portal,m,.059,3.81,.046,a,1.9,.14)
   }
   const finish=buffer();
   for(let j=0;j<8;j++)for(let k=0;k<2;k++){
    const left=x-lanes/2+j*lanes/8,z=k*.43;
    finish.quad(vec(left,.04,z),vec(left+lanes/8,.04,z),vec(left+lanes/8,.04,z+.43),vec(left,.04,z+.43),(j+k)%2?0xffffff:0x090a12)
   }
   finish.finish(portal,signs)
 }
 function writeSigns(){
  boards.forEach((tex,i)=>{
    let c=tex.image.getContext('2d');c.setTransform(2,0,0,2,0,0);c.fillStyle='#'+neon[i].toString(16);c.fillRect(0,0,512,144);
    c.fillStyle='#051427';c.fillRect(6,6,500,132);
    c.font='900 66px Arial';c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';
    c.fillText(api.q.options[i],256,76,464);tex.needsUpdate=true
  })
 }
 const coinTexture=canvasTexture(128,128,c=>{
   let g=c.createLinearGradient(0,0,0,128);
   g.addColorStop(0,'#fff7ac');g.addColorStop(.51,'#ffdc29');g.addColorStop(1,'#ff920a');
   c.fillStyle=g;c.fillRect(0,0,128,128);
   c.strokeStyle='#ffa527';c.lineWidth=9;c.beginPath();c.arc(64,64,50,0,TAU);c.stroke();
   c.fillStyle='#fffce8';c.font='bold 80px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('★',64,68)
 });
 const coinMat=basic(0xffffff,{map:coinTexture});
 const coinGeo=own(new T.CylinderGeometry(.37,.37,.11,24));coinGeo.rotateX(PI/2);
 const coins=new T.InstancedMesh(coinGeo,coinMat,48);coins.frustumCulled=false;scene.add(coins);
 const coinTransform=new T.Object3D();


 let travel=0,roundStart=0,goal=0,t=0,speed=44,turbo=0,cool=0,stun=0,reported=0;
 let x=0,target=0,dx=0,steer=0,heldDir=0,heldFor=0,lane=1;
 let actionList=[],drops=[],earned=0,fx=[],notice=null,done=false,destroyed=false;
 let hood=false,cameraX=0,bank=0,zoom=0;
 function start(){
   done=false;goal=api.demo?242:348;roundStart=travel;
   turbo=0;cool=0;stun=0;reported=0;speed=44;notice=null;fx=[];drops=[];
   if(!api.index||api.demo)x=target=cameraX=dx=steer=0;
   heldFor=0;heldDir=0;lane=clamp(1+round(x/lanes),0,2);
   phase=floor(api.index/2)%lighting.length;
   const p=lighting[phase];
   alpine.color.setHex([0xfffaff,0x86ccff,0xaa85dd][phase]);
   sky.material=skies[phase];sunLight.color.setHex(p.key);scene.fog.color.setHex(p.fog);
   ambient.intensity=[1.45,1.77,.85][phase];water.material.color.setHex(p.water);
   sunDir.y=[.133,.31,.119][phase];
   extend(travel);
   place(portal,roundStart+goal,0);writeSigns();
   const flip=api.index%2?-1:1;
   const shift=api.demo?0:sin(api.index*3.51)*.039;
   traffic.forEach((a,i)=>{
    a.at=goal*([.111,.254,.464,.608,.715][i]+shift);
    a.x=flip*[1,0,1,-1,0][i]*lanes;
    a.hit=false;a.car.visible=true
   });
   function line(u,a,b){
    const n=round((b-a)*goal/6);
    for(let j=0;j<n;j++)drops.push({s:roundStart+goal*(a+(b-a)*j/n),x:u*lanes*flip})
   }
   line(0,.045,.108);line(-1,.171,.42);line(0,.486,.547);line(1,.62,.788);
   for(let d of [-1,0,1])line(d,.864,.967);
   actionList=[[.084,-flip],[.219,'boost'],[.42,0],[.55,flip],[.811,'gate']]
 }
 function press(key){
   if(done)return;
   if(key==='camera')hood=!hood;
   if(key==='left'||key==='right'){
    heldDir=key==='left'?-1:1;heldFor=0;
    target=clamp(round(target/lanes)+heldDir,-1,1)*lanes
   }
   if((key==='action'||key==='up')&&cool<=0&&stun<=0){turbo=1.33;cool=3.56}
 }
 function tap(px,py){
   if(done)return;
   if(py>473&&px>760){press('action');return}
   if(py>78&&py<139&&px>865){press('camera');return}
   target=(clamp(floor(px/320),0,2)-1)*lanes
 }
 function collect(amount){
   if(amount<0&&earned<=0)amount=0;
   if(amount){earned+=amount;api.coin(amount)}
   notice={time:.57,text:amount===1?'+1':amount<0?'−1':'Удар!'};
   for(let i=0;i<10;i++){
     const a=i*TAU/10;
     fx.push({x:480+70*cos(a),y:368+28*sin(a),u:cos(a)*(140+100*rand(i+t)),v:-78+sin(a)*113,life:.47,col:amount===1?'#ffdb45':'#ff6b4c'})
   }
 }
 function progress(){return travel>=roundStart+goal-.00001?1:sat((travel-roundStart)/goal)}
 function update(dt){
   if(done||destroyed||!(dt>0))return;
   t+=dt;
   if(api.demo){
    while(actionList.length&&progress()>=actionList[0][0]){
     const key=actionList.shift()[1];
     if(key==='boost')press('action');else target=lanes*(key==='gate'?api.q.correct-1:key)
    }
   }else if(api.held){
    const dir=Number(api.held.has('right'))-Number(api.held.has('left'));
    if(dir&&dir===heldDir){
     heldFor+=dt;
     if(heldFor>.195)target=clamp(target+dir*dt*9.5,-5.13,5.13)
    }else{
     if(heldFor>.195)target=clamp(target,-4.93,4.93);
     heldFor=0;heldDir=dir
    }
   }
   const prev=x;
   dx=ease(dx,clamp((target-x)*11,-19,19),16,dt);
   x=clamp(x+dx*dt,-5.22,5.22);
   lane=clamp(1+round(x/lanes),0,2);
   steer=ease(steer,(x-prev)/dt*.044,13,dt);
   speed=ease(speed,44*(stun>0?.6:turbo>0?1.49:1),9,dt);
   travel=min(roundStart+goal,travel+dt*speed);
   extend(travel);
   const s=travel-roundStart;
   turbo=max(0,turbo-dt);stun=max(0,stun-dt);cool=max(0,cool-dt);
   for(const a of traffic){
    if(!a.hit&&abs(a.x-x)<1.94&&abs(a.at-s)*.67<4.2){
     a.hit=true;
     if(stun<=0){stun=.74;turbo=0;collect(-1)}
    }
   }
   for(const coin of drops){
    if(!coin.used&&abs(x-coin.x)<1.49&&abs(coin.s-travel)<2.13){coin.used=true;collect(1)}
   }
   if(notice){notice.time-=dt;if(notice.time<=0)notice=null}
   for(let p of fx){p.x+=p.u*dt;p.y+=p.v*dt;p.v+=442*dt;p.life-=dt}
   fx=fx.filter(p=>p.life>0);
   cameraX=ease(cameraX,x*.79,10,dt);
   bank=ease(bank,steer*.024+frame(travel).bank*.58,6,dt);
   zoom=ease(zoom,turbo>0?1:0,6,dt);
   reported+=dt;
   if(reported>.11||progress()>=1){
     reported=0;api.report?.({lane,progress:progress()})
   }
   if(travel>=roundStart+goal-.00001){done=true;api.answer(lane)}
 }
 function aim(){
   const P=frame(travel),bump=.009*sin(travel*1.87)+(stun>.3?.11*sin(t*94):0);
   const back=hood?-.48:7.01+zoom*.46;
   const y=hood?1.313:2.39+zoom*.17;
   const eye=P.p(hood?x:cameraX,y+bump);
   eye.addScaledVector(vec(sin(P.angle),-P.pitch,cos(P.angle)),back);
   camera.position.copy(eye);
   const f=frame(travel+(hood?16:7.58));
   const aim=f.p(hood?x*.9:x*.81,hood?.63:.30);
   camera.lookAt(aim);camera.rotateZ(bank);
   camera.fov=(hood?64:50)+zoom*7;camera.updateProjectionMatrix();
   shimmer.offset.x=t*.026;
   sky.position.copy(eye);water.position.z=eye.z;distant.position.z=eye.z;
   camera.updateMatrixWorld()
 }
 function view(){
   aim();
   const f=frame(travel);
   place(local.car,travel,x,.01,-steer*.21+f.bank*.8);
   local.body.rotation.z=-steer*.064;
   local.body.rotation.x=zoom*.014+.003*sin(travel*1.21);
   local.car.visible=true;
   for(const [j,jet] of local.nitro.entries()){
    jet.visible=turbo>0;jet.scale.z=1+.27*cos(t*37+2*j)
   }
   for(const wheel of local.wheels)wheel.rotation.x=-travel/.36;
   for(const a of traffic){
    const ds=(a.at-(travel-roundStart))*.67;
    a.car.visible=!a.hit&&ds>-9&&ds<163;
    if(a.car.visible){
      place(a.car,travel+ds,a.x,.01);
      for(const w of a.wheels)w.rotation.x=-travel*.33/.36
    }
   }
   let j=0;
   for(const coin of drops){
    if(coin.used||coin.s<travel-2.5||coin.s>travel+136)continue;
    place(coinTransform,coin.s,coin.x,.88+.075*sin(t*6+coin.s),sin(t*5+coin.s*.04)*1.1);
    coinTransform.updateMatrix();coins.setMatrixAt(j++,coinTransform.matrix)
   }
   coins.count=j;coins.instanceMatrix.needsUpdate=true;
   renderer.render(scene,camera);
   ctx.drawImage(renderer.domElement,0,0,960,540)
 }
 function box(x,y,w,h,r,color){
   ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=color;ctx.fill()
 }
 function type(text,x,y,size,color,w,align='center'){
   ctx.fillStyle=color;ctx.font=`900 ${size}px Arial,sans-serif`;
   ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(String(text),x,y,w)
 }
 function hud(){
  const c=ctx,cols=neon.map(h=>'#'+h.toString(16));
  const sun=vec().copy(camera.position).addScaledVector(sunDir,100).project(camera);
  if(abs(sun.x)<1.43&&abs(sun.y)<1.37&&sun.z<1){
   const sx=480+sun.x*480,sy=270-sun.y*270;
   c.save();c.globalCompositeOperation='screen';
   const glow=(x,y,r,col)=>{
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(1,'#ffac5c00');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
   };
   c.globalAlpha=phase===2?.51:1;
   glow(sx,sy,180,'#ffaa4259');
   for(let j of [.34,.83,1.46]){
     glow(blend(sx,480,j),blend(sy,270,j),26*j,'#ffd1a42e')
   }
   c.restore()
  }
  const vignette=c.createRadialGradient(480,256,257,480,256,576);
  vignette.addColorStop(0,'#12182700');vignette.addColorStop(1,stun>.4?'#ff360b9a':'#02052563');
  c.fillStyle=vignette;c.fillRect(0,0,960,540);
  if(turbo>0){
   c.save();c.lineWidth=1.4;
   for(let j=0;j<46;j++){
    const a=TAU*rand(j+22),r=240+(t*880+433*rand(j))%340;
    c.strokeStyle=j%3?'#e0f4ff77':'#55e6ffbd';c.beginPath();
    c.moveTo(480+cos(a)*r,234+sin(a)*r*.68);c.lineTo(480+cos(a)*(r+117),234+sin(a)*(r+117)*.68);c.stroke()
   }c.restore()
  }
  for(const p of fx){
   c.save();c.translate(p.x,p.y);c.rotate(t*12+p.u);
   c.globalAlpha=sat(p.life*4);box(-3,-3,7,7,2,p.col);c.restore()
  }
  for(let i=0;i<3;i++){
    const x=18+i*310,k=lane===i,col=cols[i];
    box(x,13,303,53,10,'#060e20dd');
    box(x+9,22,35,35,8,col);type(i+1,x+26.5,40,23,'#071326',28);
    type(api.q.options[i],x+170,41,27,k?col:'#fff',236);
    if(k)box(x+3,62,297,4,2,col)
  }
  box(871,83,71,47,10,'#08142acc');
  c.save();c.translate(892,106);
  c.strokeStyle='#fff';c.lineWidth=2.3;c.beginPath();c.roundRect(-9,-7,21,15,3);c.stroke();
  c.beginPath();c.arc(1,.5,4,0,TAU);c.stroke();box(-4,-10,10,4,2,'#fff');c.restore();
  type('C',922,108,18,'#fff',18);
  if(notice){box(554,286,78,39,10,'#06162bcc');type(notice.text,593,306,26,'#ffdb64',70)}
  box(15,464,176,59,10,'#061225db');
  type(round(speed*3.6),33,490,37,'#fff',90,'left');type('КМ/Ч',142,494,17,'#d4e2f1',51);
  for(let i=0;i<19;i++)box(28+i*8,510,6,5,1,i<speed/3.51?(i<14?'#fff2ca':'#ff5047'):'#405372');
  box(769,464,177,59,10,'#061225db');
  type(turbo>0?'ТУРБО!':cool>0?'ТУРБО '+Math.ceil(cool):'ТУРБО',857,491,23,cool>0&&!turbo?'#a9bbc3':'#bcfcff',142);
  box(781,510,152,5,2,'#36547a');if(cool<3.56)box(781,510,152*sat(1-cool/3.56),5,2,'#38edff');
  const opponents=api.players||[],u0=215,len=530;
  const pct=opponents.length?(api.index+progress())/api.total:progress();
  box(u0-12,494,len+24,23,13,'#051226ce');box(u0,503,len,5,2,'#506282');
  if(pct>0)box(u0,503,len*pct,5,2,'#ffda55');box(u0+pct*len-7,498,14,14,7,'#fff');
  opponents.forEach((p,i)=>{
    const px=u0+len*sat(Number(p.progress)||0),h=477-24*(i%3),col=p.color||'#cff8ff';
    box(px-1,h,2,507-h,0,col);box(px-5,500,10,10,5,col);
    box(px-37,h-12,74,24,8,col);type((p.name||String(i+1)).slice(0,8),px,h,15,'#0b1633',68)
  })
 }
 function draw(){
  if(destroyed)return;
  ctx.save();view();hud();ctx.restore()
 }
 function destroy(){
   if(destroyed)return;destroyed=true;
   coins.dispose();
   for(const group of [materials,geoSet,texSet]){for(let res of group)res.dispose();group.clear()}
   scene.clear();renderer.dispose();renderer.forceContextLoss()
 }
 start();return {update,draw,tap,press,next:start,destroy}
 }
})();
