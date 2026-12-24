/* The 3D version of Leo's little map. index.html owns the game (which flags are lit, where the car is);
   this file only draws it. If WebGL is not available it stops quietly and the flat map stays. */
(()=>{
const map=$('map'),canvas=document.createElement('canvas');
let gl;
try{gl=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true})}catch(e){return}
canvas.className='gl';map.prepend(canvas);
let on3d=localStorage.getItem('leoMapMode')!=='2d'; // 3D unless flat was chosen last time
map.classList.toggle('is3d',on3d);
gl.setPixelRatio(Math.min(devicePixelRatio,2));
gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFShadowMap;

const V=(x,y,z)=>new THREE.Vector3(x,y,z),U=40,TOP=.42; // 40 map units = 1 world unit; TOP = height of the land
const wx=x=>(x-200)/U,wz=y=>(y-280)/U;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(22,1,.1,100);
scene.add(new THREE.HemisphereLight(0xffffff,0x9fc7a0,2.1));
const sun=new THREE.DirectionalLight(0xfff1d6,2.2);
sun.position.set(-6,12,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;
Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:30});scene.add(sun);

const mats={},mat=c=>mats[c]||(mats[c]=new THREE.MeshLambertMaterial({color:c}));
const G={}; // shared geometries
const geo=(k,f)=>G[k]||(G[k]=f());
function add(to,g,c,x=0,y=0,z=0,s){const m=new THREE.Mesh(g,typeof c==='object'?c:mat(c));m.position.set(x,y,z);if(s)m.scale.set(...s);m.castShadow=true;m.receiveShadow=true;to.add(m);return m}
const box=(to,c,x,y,z,w,h,d)=>add(to,geo('box',()=>new THREE.BoxGeometry(1,1,1)),c,x,y,z,[w,h,d]);
const ball=(to,c,x,y,z,r,sy=r,sz=r)=>add(to,geo('ball',()=>new THREE.SphereGeometry(1,20,14)),c,x,y,z,[r,sy,sz]);
const tube=(to,c,x,y,z,r,h)=>add(to,geo('tube',()=>new THREE.CylinderGeometry(1,1,1,18)),c,x,y,z,[r,h,r]);
const cone=(to,c,x,y,z,r,h)=>add(to,geo('cone',()=>new THREE.ConeGeometry(1,1,18)),c,x,y,z,[r,h,r]);

/* sea and land. The coastlines are the same paths the flat map draws. */
const world=new THREE.Group();scene.add(world);
box(world,0x3f7fc4,0,-.42,0,10.4,.6,14.4);
const seaGeo=new THREE.PlaneGeometry(10.36,14.36,22,30).rotateX(-Math.PI/2);
const sea=new THREE.Mesh(seaGeo,new THREE.MeshPhongMaterial({color:0x55bdec,flatShading:true,shininess:60,specular:0x557788}));
sea.receiveShadow=true;world.add(sea);
document.querySelectorAll('#map>svg path[data-land]').forEach(p=>{
  const n=140,L=p.getTotalLength(),pts=[];
  for(let i=0;i<n;i++){const q=p.getPointAtLength(L*i/n);pts.push(new THREE.Vector2(wx(q.x),-wz(q.y)))}
  const slab=(grow,h,y,c)=>{const g=new THREE.ExtrudeGeometry(new THREE.Shape(pts),{depth:h,bevelEnabled:true,bevelSize:grow,bevelThickness:.05,bevelSegments:2,curveSegments:1});
    const m=new THREE.Mesh(g.rotateX(-Math.PI/2),mat(c));m.position.y=y;m.receiveShadow=true;m.castShadow=true;world.add(m)};
  slab(.12,.18,-.1,0xf6dfa4);slab(-.02,TOP-.1,.05,p.getAttribute('fill'));
});

/* scenery */
const tree=(x,y,s=1)=>{const g=new THREE.Group();tube(g,0x9a6b43,0,.12,0,.05,.24);cone(g,0x4da65a,0,.42,0,.24,.44);cone(g,0x63bd6b,0,.66,0,.18,.36);g.position.set(wx(x),TOP,wz(y));g.scale.setScalar(s);world.add(g)};
[[28,130],[60,110],[95,150],[30,215],[215,120],[190,330],[170,390],[205,300],[60,410],[30,440],[150,440],[55,470],[185,455],[35,385],[120,95],[262,160]].forEach(([x,y],i)=>tree(x,y,.8+(i%3)*.16));
[[50,50,1],[88,38,.75],[22,80,.8],[24,335,.6]].forEach(([x,y,s])=>{const g=new THREE.Group();cone(g,0x8fa3a0,0,.6,0,.72,1.2);cone(g,0xffffff,0,1.015,0,.235,.39);g.position.set(wx(x),TOP,wz(y));g.scale.setScalar(s);world.add(g)});
const clouds=[[120,12,2.2],[330,40,2.4],[290,500,2.2]].map(([x,y,h])=>{const g=new THREE.Group(),m=new THREE.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.88});
  [[0,0,.3],[.32,-.03,.22],[-.32,-.04,.2],[.1,.14,.22]].forEach(a=>ball(g,m,a[0],a[1],0,a[2],a[2]*.75));g.traverse(o=>{o.castShadow=false});g.scale.setScalar(.85);g.position.set(wx(x),h,wz(y));world.add(g);return g});
const boat=new THREE.Group();box(boat,0xd9583f,0,.08,0,.5,.14,.22);tube(boat,0x7a5230,0,.4,0,.02,.6);add(boat,geo('sail',()=>new THREE.ConeGeometry(.26,.46,3)),0xffffff,.02,.44,0,[1,1,.15]);boat.position.set(wx(302),0,wz(128));world.add(boat);
const whale=new THREE.Group();ball(whale,0x3f6fb0,0,.05,0,.38,.24,.25);ball(whale,0x3f6fb0,-.42,.2,.09,.14,.04,.09);ball(whale,0x3f6fb0,-.42,.2,-.09,.14,.04,.09);ball(whale,0x1d2a44,.24,.13,.18,.03);ball(whale,0xffffff,.05,.38,0,.05);ball(whale,0xffffff,.12,.48,0,.04);whale.position.set(wx(340),0,wz(455));world.add(whale);

/* one little landmark per stop; it pops up when the flag is lit. A stop without one here gets a star. */
const spin=[]; // parts that keep turning
const MARKS={
  lingang:g=>{ball(g,0xff9d3c,0,.42,0,.26,.2,.12);const t=cone(g,0xff9d3c,-.32,.42,0,.17,.2);t.rotation.z=-Math.PI/2;ball(g,0xffffff,.05,.42,.02,.05,.2,.125);ball(g,0x1d2a44,.17,.47,.1,.03);tube(g,0x8fd6ff,0,.09,0,.3,.18)},
  huzhou:g=>{const r=add(g,geo('ring',()=>new THREE.TorusGeometry(.26,.1,10,24)),0xff6f91,0,.14,0);r.rotation.x=Math.PI/2;tube(g,0x55c7ee,0,.06,0,.42,.1);ball(g,0xffd34d,.2,.3,.16,.09)},
  hangzhou:g=>{ball(g,0xf2b84b,0,.42,0,.25,.15,.13);[[-.15,.07],[.15,.07],[-.15,-.07],[.15,-.07]].forEach(a=>tube(g,0xf2b84b,a[0],.16,a[1],.035,.34));const n=tube(g,0xf2b84b,.25,.72,0,.055,.6);n.rotation.z=-.18;ball(g,0xf2b84b,.36,1.04,0,.13,.08,.08);[[-.08,.5,.1],[.08,.42,.12],[.24,.7,.05],[.27,.86,.05]].forEach(a=>ball(g,0x9a5b2a,a[0],a[1],a[2],.045,.045,.03));ball(g,0x1d2a44,.38,1.07,.07,.02)},
  zhuhai:g=>{tube(g,0xe6f6ff,0,.06,0,.36,.12);ball(g,0x26334d,0,.4,0,.2,.29,.18);ball(g,0xffffff,0,.38,.06,.145,.23,.14);ball(g,0x26334d,0,.7,0,.15);ball(g,0xffffff,.05,.74,.125,.035);ball(g,0xffffff,-.05,.74,.125,.035);ball(g,0x111111,.05,.74,.155,.016);ball(g,0x111111,-.05,.74,.155,.016);const b=cone(g,0xff9d2e,0,.67,.19,.04,.12);b.rotation.x=Math.PI/2},
  macau:g=>{const c=0xe2c391;box(g,c,0,.14,0,.8,.28,.12);box(g,c,0,.42,0,.8,.26,.12);box(g,c,0,.67,0,.54,.22,.12);const t=add(g,geo('tri',()=>new THREE.CylinderGeometry(1,1,1,3)),c,0,.86,0,[.24,.12,.24]);t.rotation.x=Math.PI/2;t.rotation.y=Math.PI;[-.25,0,.25].forEach(x=>{box(g,0x7c5f3d,x,.12,.055,.12,.22,.03);box(g,0x7c5f3d,x,.42,.055,.1,.14,.03)});box(g,0x7c5f3d,0,.67,.055,.1,.13,.03)},
  disney:g=>{const w=0xffe3ee,r=0x5b7fe0;box(g,w,0,.22,0,.6,.44,.34);[[-.33,.36],[.33,.36],[-.15,.55],[.15,.55]].forEach(a=>{tube(g,w,a[0],a[1],0,.09,a[1]*2);cone(g,r,a[0],a[1]*2+.13,0,.13,.28)});tube(g,w,0,.72,-.04,.11,.7);cone(g,0xff86b3,0,1.27,-.04,.16,.42);box(g,0x9a5b7a,0,.13,.17,.16,.26,.02)},
  suzhou:g=>{tube(g,0x55c7ee,0,.04,0,.44,.07);ball(g,0x9a6b43,0,.15,0,.38,.11,.15);box(g,0x5b4636,0,.42,0,.36,.05,.26);[[-.14,.09],[.14,.09],[-.14,-.09],[.14,-.09]].forEach(a=>tube(g,0x5b4636,a[0],.29,a[1],.015,.26));ball(g,0xe6483d,.24,.32,.06,.06)},
  zhoushan:g=>{const u=new THREE.Group();tube(u,0xffffff,0,.34,0,.02,.68);for(let i=0;i<8;i++){const m=add(u,geo('wedge',()=>new THREE.ConeGeometry(.42,.22,3,1,true,0,Math.PI/4)),i%2?new THREE.MeshLambertMaterial({color:0xffffff,side:2}):new THREE.MeshLambertMaterial({color:0xff5a68,side:2}),0,.7,0);m.rotation.y=i*Math.PI/4}u.rotation.z=.2;g.add(u);ball(g,0xffd34d,.26,.09,.18,.09)},
  jiande:g=>{ball(g,0x55c7ee,0,.03,0,.42,.05,.26);[[-.28,.1,.12],[.26,.1,.13],[.05,.07,.09]].forEach(a=>ball(g,0x9aa7ad,a[0],a[1],-.1,a[2]));box(g,0x37c26f,0,.44,.02,.4,.13,.1);box(g,0x37c26f,-.12,.32,.02,.1,.2,.09);box(g,0xffc93c,.25,.44,.02,.12,.07,.07);ball(g,0xff9d2e,-.06,.56,.02,.09);ball(g,0x8fe0ff,.42,.45,.02,.04);ball(g,0x8fe0ff,.52,.41,.02,.03)},
  jiaxing:g=>{ball(g,0xffffff,0,.36,0,.27,.18,.16);[[-.16,.08],[.16,.08],[-.16,-.08],[.16,-.08]].forEach(a=>tube(g,0xffffff,a[0],.12,a[1],.04,.24));ball(g,0x26334d,-.08,.42,.11,.1,.08,.07);ball(g,0x26334d,.12,.34,.13,.07,.06,.05);ball(g,0xffffff,.32,.5,0,.13,.12,.12);ball(g,0xffb3b8,.42,.46,0,.07,.06,.09);ball(g,0x111111,.37,.55,.09,.02);ball(g,0x26334d,.27,.58,.12,.07,.03,.05);ball(g,0x26334d,.27,.58,-.12,.07,.03,.05)},
  anji:g=>{[[-.2,0,.85],[-.05,-.1,1.05],[.1,.02,.75],[.23,-.08,.95]].forEach((a,i)=>{tube(g,0x5fb04c,a[0],a[2]/2,a[1],.035,a[2]);[.3,.6,.9].forEach(k=>tube(g,0x3f8a35,a[0],a[2]*k,a[1],.045,.025));const l=ball(g,0x7fce63,a[0]+.09,a[2],a[1],.14,.03,.05);l.rotation.z=i%2?.5:-.4});ball(g,0x4f8cff,.02,.1,.24,.24,.07,.13);ball(g,0xffc93c,.02,.2,.24,.07)},
  weihai:g=>{const h=0xffffff;tube(g,0x55bdec,0,.04,0,.44,.07);ball(g,h,0,.14,0,.36,.12,.16);box(g,0x4f8cff,-.06,.3,0,.22,.16,.18);const r=tube(g,0x7a5230,.3,.46,0,.014,.62);r.rotation.z=-.7;add(g,geo('star',starGeo),0xff8a5c,.1,.62,.14,[.9,.9,.9])},
  osaka:g=>{tube(g,0x8b95a5,0,.08,0,.24,.16);const b=ball(g,0x3f8fe0,0,.5,0,.33);[[.2,.12,.22],[-.2,.02,.2],[.02,-.18,.24],[-.1,.16,-.24],[.2,-.08,-.22]].forEach(a=>ball(b,0x5fc26a,a[0]*3,a[1]*3,a[2]*3,.32,.26,.2));spin.push([b,'y',.7]);const o=add(g,geo('orbit',()=>new THREE.TorusGeometry(.43,.03,8,32)),0xffc93c,0,.5,0);o.rotation.x=1.25},
  kobe:g=>{[[-.2,.14],[.2,.14],[-.2,-.14],[.2,-.14]].forEach(a=>{const l=tube(g,0xffffff,a[0]*.55,.34,a[1],.02,.7);l.rotation.z=a[0]*1.3});const w=new THREE.Group();w.position.y=.66;add(w,geo('wheel',()=>new THREE.TorusGeometry(.42,.025,8,32)),0xff5a68);for(let i=0;i<8;i++){const a=i*Math.PI/4,s=box(w,0xffffff,Math.cos(a)*.2,Math.sin(a)*.2,0,.42,.015,.015);s.rotation.z=a;ball(w,[0xffc93c,0x4f8cff,0x3fbf74,0xb06bff][i%4],Math.cos(a)*.42,Math.sin(a)*.42,0,.065)}g.add(w);spin.push([w,'z',.5])},
};
function starGeo(){const s=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?.09:.2,a=Math.PI/2+i*Math.PI/5;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}return new THREE.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false})}

/* flags */
const cloth=(text,color)=>{const c=document.createElement('canvas');c.width=192;c.height=128;const x=c.getContext('2d');x.fillStyle=color;x.fillRect(0,0,192,128);
  x.font='900 100px "PingFang SC",system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#1d2a44';x.fillText(text,92,70);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
const flags=STOPS.map((s,i)=>{
  const g=new THREE.Group(),pole=new THREE.Group();g.position.set(wx(s.x),TOP,wz(s.y));
  tube(pole,0x3a4a6b,0,.5,0,.028,1);ball(pole,0xffc93c,0,1.03,0,.06);
  const cg=new THREE.PlaneGeometry(.84,.56,8,1).translate(.43,0,0),off=cloth('?','#e3e8ee'),on=cloth(s.icon,COLORS[i%5]);
  const flag=new THREE.Mesh(cg,new THREE.MeshBasicMaterial({map:off,side:THREE.DoubleSide}));flag.position.y=.74;flag.castShadow=true;pole.add(flag);g.add(pole);
  tube(g,0xffffff,0,.02,0,.13,.05);
  const mark=new THREE.Group();mark.position.set(-.5,0,-.36);mark.scale.setScalar(.001);
  (MARKS[s.id]||(m=>add(m,geo('star',starGeo),0xffc93c,0,.4,0,[1.6,1.6,1.6])))(mark);mark.traverse(o=>{o.castShadow=false});g.add(mark);world.add(g);
  return {s,g,pole,flag,off,on,mark,size:0,was:false};
});

/* dotted trail between lit stops, in travel order */
const DOTS=26,dots=new THREE.InstancedMesh(new THREE.SphereGeometry(.045,8,6),new THREE.MeshBasicMaterial({color:0xffffff}),DOTS*STOPS.length),dummy=new THREE.Object3D();
dots.frustumCulled=false;world.add(dots);
const hop=d=>.5+d*.16; // how high a jump of this length goes
let seen='';
function trail(){
  const key=[...lit].sort().join();if(key===seen)return;seen=key;let n=0;
  STOPS.slice(1).forEach((s,i)=>{const a=STOPS[i];if(!lit.has(a.id)||!lit.has(s.id))return;
    const A=V(wx(a.x),0,wz(a.y)),B=V(wx(s.x),0,wz(s.y)),d=A.distanceTo(B),c=Math.min(DOTS,Math.max(4,Math.round(d/.24)));
    for(let k=1;k<c;k++){const t=k/c;dummy.position.lerpVectors(A,B,t);dummy.position.y=TOP+.06+Math.sin(t*Math.PI)*hop(d)*.7;dummy.updateMatrix();dots.setMatrixAt(n++,dummy.matrix)}});
  dots.count=n;dots.instanceMatrix.needsUpdate=true;
}

/* Leo's Time Traveler car: +x is forward */
const car=new THREE.Group(),wheels=[];world.add(car);
{const s=new THREE.Shape();[[-.55,.14],[.62,.14],[.62,.26],[.42,.36],[-.55,.38]].forEach((p,i)=>s[i?'lineTo':'moveTo'](...p));
  const b=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.4,bevelEnabled:true,bevelSize:.04,bevelThickness:.05,bevelSegments:3}).translate(0,0,-.2),mat(0xe63b4a));b.castShadow=true;car.add(b);
  [[-.34,.27],[.4,.27],[-.34,-.27],[.4,-.27]].forEach(([x,z])=>{const w=new THREE.Group();w.position.set(x,.14,z);const t=tube(w,0x2b2f3a,0,0,0,.14,.1);t.rotation.x=Math.PI/2;box(w,0xffd34d,0,0,0,.17,.045,.12);box(w,0xffd34d,0,0,0,.045,.17,.12);car.add(w);wheels.push(w)});
  const e=tube(car,0x8b95a5,-.63,.27,0,.1,.12);e.rotation.z=Math.PI/2;
  for(const z of [.255,-.255]){const c=tube(car,0xffd34d,.24,.27,z,.075,.02);c.rotation.x=Math.PI/2;box(car,0x1d2a44,.24,.29,z*1.05,.014,.05,.02);box(car,0x1d2a44,.255,.27,z*1.05,.04,.014,.02);
    [-.42,-.32,-.22,-.12,-.02].forEach((x,i)=>{const l=box(car,0x6fd3ff,x,.27,z,.115,.022,.02);l.rotation.z=i%2?-.6:.6})}
}
const flame=new THREE.Group();flame.position.set(-.7,.27,0);{const a=cone(flame,new THREE.MeshBasicMaterial({color:0xff8a1e}),-.2,0,0,.1,.42);a.rotation.z=Math.PI/2;const b=cone(flame,new THREE.MeshBasicMaterial({color:0xffe45c}),-.12,0,0,.06,.24);b.rotation.z=Math.PI/2;a.castShadow=b.castShadow=false}car.add(flame);
// Leo himself: his photo as a big-headed sticker that always looks at the camera, under the glass dome
const leo=new THREE.Group();leo.position.set(-.06,.42,0);car.add(leo);
{const h=1.24,w=h*LEO_FACE.w/LEO_FACE.h,img=new Image(),face3=new THREE.Mesh(new THREE.PlaneGeometry(w,h).translate(0,h/2,0),new THREE.MeshBasicMaterial({transparent:true,alphaTest:.05}));
  face3.visible=false;face3.renderOrder=1;leo.add(face3);
  img.onload=()=>{const t=new THREE.CanvasTexture(img);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;face3.material.map=t;face3.material.needsUpdate=true;face3.visible=true};img.src=LEO_FACE.src;
  const d=new THREE.Mesh(new THREE.SphereGeometry(.68,28,18),new THREE.MeshPhongMaterial({color:0xdff3ff,transparent:true,opacity:.2,shininess:140,depthWrite:false}));d.position.set(-.06,.9,0);d.renderOrder=2;car.add(d)}

/* camera: fits the whole board, leans in on the car during a trip, turns a little when dragged */
let turn=0,turnTo=0,near=0,dist=20,angle=0;
const EL=1.06,mid=V(0,.1,-.05),look=V(0,0,0),v=V(0,0,0);
function aim(d,az,c){cam.position.set(c.x+Math.sin(az)*Math.cos(EL)*d,c.y+Math.sin(EL)*d,c.z+Math.cos(az)*Math.cos(EL)*d);cam.lookAt(c);cam.updateMatrixWorld()}
function fit(){
  const w=map.clientWidth,h=map.clientHeight;if(!w||!h)return;
  gl.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
  for(dist=12;dist<90;dist+=.25){aim(dist,0,mid);if([[-5.2,0,-7.2],[5.2,0,-7.2],[-5.2,-.6,7.2],[5.2,-.6,7.2],[-3.7,1.6,-5.8]].every(p=>{v.set(...p).project(cam);return Math.abs(v.x)<.985&&Math.abs(v.y)<.97}))break}
}
new ResizeObserver(fit).observe(map);fit();
let drag=null,dragged=false;
map.addEventListener('pointerdown',e=>{if(!on3d)return;drag={x:e.clientX,t:turnTo};dragged=false});
addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-drag.x;if(Math.abs(d)>8)dragged=true;if(dragged)turnTo=Math.max(-.7,Math.min(.7,drag.t-d/260))});
for(const n of ['pointerup','pointercancel'])addEventListener(n,()=>{drag=null});
map.addEventListener('click',e=>{if(dragged){e.stopPropagation();e.preventDefault();dragged=false}},true); // a drag is not a tap on a flag

const mix=(a,b,k)=>a+(b-a)*k;
let last=performance.now(),heading=0;
function frame(now){
  const dt=Math.min(Math.max((now-last)/1000,0),.1),t=calm?0:now/1000;last=now;
  if(!on3d||$('card').open||$('big').open)return; // the map is behind a window: rest
  const ease=1-Math.exp(-dt*6),nx=nextStop();
  turn=mix(turn,turnTo,ease);
  if(!calm){const p=seaGeo.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,Math.sin(p.getX(i)*1.7+t*1.3)*.035+Math.cos(p.getZ(i)*1.4+t)*.035);p.needsUpdate=true;
    clouds.forEach((c,i)=>{c.position.x+=dt*(.1+i*.04);if(c.position.x>5.6)c.position.x=-5.6});boat.position.y=Math.sin(t*1.6)*.05;boat.rotation.z=Math.sin(t*1.2)*.08;whale.position.y=Math.sin(t*.9)*.12-.04;spin.forEach(([o,k,s])=>{o.rotation[k]+=dt*s})}
  // car
  const p=V(wx(pos.x)-.75,TOP,wz(pos.y)+.42);
  if(trip){const {a,s,e}=trip,A=V(wx(a.x),0,wz(a.y)),B=V(wx(s.x),0,wz(s.y)),d=A.distanceTo(B);
    p.lerpVectors(A,B,e);p.x-=.75;p.z+=.42;p.y=TOP+Math.sin(e*Math.PI)*hop(d);heading=-Math.atan2(B.z-A.z,B.x-A.x);
    car.rotation.z=Math.cos(e*Math.PI)*.35;wheels.forEach(w=>{w.rotation.z-=dt*14})}
  else{heading=face<0?Math.PI+.3:-.3;car.rotation.z=0;p.y+=calm?0:Math.abs(Math.sin(t*2.4))*.03}
  let dh=(heading-angle)%(Math.PI*2);if(dh>Math.PI)dh-=Math.PI*2;if(dh<-Math.PI)dh+=Math.PI*2;angle+=dh*(calm?1:Math.min(1,ease*1.8));
  car.position.copy(p);car.rotation.y=angle;car.rotation.order='YZX';leo.quaternion.copy(car.quaternion).invert().multiply(cam.quaternion);car.scale.setScalar(1.3);
  flame.visible=!!trip;flame.scale.set(1+Math.sin(now/28)*.3,1,1);
  // flags and landmarks
  flags.forEach((f,i)=>{const on=lit.has(f.s.id);
    if(on!==f.was){f.was=on;f.flag.material.map=on?f.on:f.off;f.flag.material.needsUpdate=true;f.pop=on?1:0}
    f.pop=Math.max(0,(f.pop||0)-dt*1.6);f.pole.scale.setScalar(1+Math.sin(f.pop*Math.PI)*.45);
    f.pole.position.y=f.s===nx&&!moving&&!calm?Math.abs(Math.sin(t*3))*.22:0;f.pole.rotation.y=turn;
    f.size=mix(f.size,on?1:.001,calm?1:1-Math.exp(-dt*5));f.mark.scale.setScalar(f.size*(1.12+Math.sin(f.pop*Math.PI*3)*.12*f.pop));f.mark.visible=f.size>.02;
    if(!calm){const q=f.flag.geometry.attributes.position;for(let k=0;k<q.count;k++)q.setZ(k,Math.sin(q.getX(k)*7-t*4+i)*.05*(q.getX(k)/.84));q.needsUpdate=true}});
  trail();
  // camera
  near=mix(near,trip&&!calm?1:0,1-Math.exp(-dt*2.6));look.copy(mid).lerp(p,near*.55);aim(dist*(1-near*.3),turn,look);
  gl.render(scene,cam);
  // name tags are real buttons, so they stay sharp and tappable
  const w=map.clientWidth,h=map.clientHeight,b=$('flags').children;
  flags.forEach((f,i)=>{if(!b[i])return;v.copy(f.g.position).project(cam);b[i].style.transform=`translate(${(v.x+1)/2*w}px,${(1-v.y)/2*h}px)`;b[i].style.zIndex=Math.round((1-v.y)*50)});
}
gl.setAnimationLoop(()=>frame(performance.now()));
/* the 2D / 3D switch above the map; both share the same flags and car position */
$('mode').hidden=false;
$('mode').onclick=e=>{const b=e.target.closest('button');if(!b)return;
  on3d=b.dataset.mode==='3d';localStorage.setItem('leoMapMode',b.dataset.mode);map.classList.toggle('is3d',on3d);
  for(const f of $('flags').children)f.style.transform=f.style.zIndex='';
  drag=null;dragged=false;turnTo=0;render();place(pos.x,pos.y);fit()};
render();place(pos.x,pos.y);
window.leoMap={gl}; // for checking draw calls in the console
})();
