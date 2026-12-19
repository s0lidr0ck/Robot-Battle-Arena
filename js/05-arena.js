// Renderer, camera, lights, sky and the arena map: build()
// ===== ARENA / GAME =====
const A=80,SX=A*.72,cv=$('g'),R=new THREE.WebGLRenderer({canvas:cv,antialias:!('ontouchstart' in window)});R.setPixelRatio(Math.min(devicePixelRatio,'ontouchstart' in window?1:1.5));
const TOUCH='ontouchstart' in window,SHADOWS=!TOUCH;R.shadowMap.enabled=SHADOWS;
const sc=new THREE.Scene();sc.background=new THREE.Color(0x090d16);sc.fog=new THREE.FogExp2(0x090d16,.008);
const cam=new THREE.PerspectiveCamera(50,1,.1,300);
sc.add(new THREE.HemisphereLight(0xbfe3ff,0x5cc45e,1.15));const dl=new THREE.DirectionalLight(0xffffff,1);dl.position.set(25,45,25);sc.add(dl);dl.shadow.mapSize.set(1024,1024);{const q=dl.shadow.camera;q.left=-50;q.right=50;q.top=50;q.bottom=-50;q.near=1;q.far=200}sc.add(dl.target);
// sky dome that follows the camera
const sky=new THREE.Mesh(new THREE.SphereGeometry(250,16,12),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;void main(){gl_FragColor=vec4(mix(vec3(.84,.94,1.),vec3(.2,.43,.88),clamp(h*1.7,0.,1.)),1.);}'}));sky.renderOrder=-1;sc.add(sky);
const arena=new THREE.Group();sc.add(arena);
const mark=new THREE.Mesh(new THREE.RingGeometry(.8,1.1,20),new THREE.MeshBasicMaterial({color:0x4ade80}));mark.rotation.x=-Math.PI/2;mark.position.y=.15;mark.visible=false;sc.add(mark);
let bots=[],shots=[],parts=[],crates=[],haz=[],laser=null;
const SG=SP(1,8,8),PG=new THREE.BoxGeometry(.4,.4,.4),mats={};
const mat=h=>mats[h]||(mats[h]=new THREE.MeshBasicMaterial({color:h}));
function resize(){R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',resize);resize();
function beep(f1,f2,d,v=.1,type='sawtooth'){const tn=performance.now();if(tn-(window._lb||0)<60)return;window._lb=tn;try{if(!window.ac)window.ac=new(window.AudioContext||window.webkitAudioContext)();const a=ac,o=a.createOscillator(),g=a.createGain(),n=a.currentTime;o.type=type;o.frequency.setValueAtTime(f1,n);o.frequency.exponentialRampToValueAtTime(f2,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g);g.connect(a.destination);o.start(n);o.stop(n+d)}catch(e){}}
const SND={laser:[880,180,.12],plasma:[320,65,.28],shotgun:[220,45,.18],arc:[1200,500,.16],homing:[450,750,.3]};
function build(){
 arena.traverse(o=>{if(o.userData.baked)o.geometry.dispose()});
 while(arena.children.length)arena.remove(arena.children[0]);crates=[];haz=[];
 sc.background=new THREE.Color(0x7ccfff);sc.fog=new THREE.FogExp2(0xa9defa,.0032);
 const sm=window._sm||(window._sm={}),SMt=h=>sm[h]||(sm[h]=new THREE.MeshStandardMaterial({color:h,roughness:.85})),deco=new THREE.Group();
 const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
 const put=(geo,col,x,y,z)=>{const o=new THREE.Mesh(geo,SMt(col));o.position.set(x,y,z);deco.add(o);return o};
 // keep spawn lanes and the middle clear, and keep things from overlapping
 const free=(x,z,r)=>!(Math.abs(x)>SX-12&&Math.abs(z)<32)&&Math.hypot(x,z)>r+16&&crates.every(c=>Math.hypot(c.x-x,c.z-z)>c.r+r+1.5);
 const spot=r=>{for(let k=0;k<40;k++){const x=rnd(-A+6,A-6),z=rnd(-A+6,A-6);if(free(x,z,r))return[x,z]}return null};
 // ground, grid and a bright border
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(A*2+160,A*2+160),SMt(0x5cc45e));fl.rotation.x=-Math.PI/2;arena.add(fl);
 const gr=new THREE.GridHelper(A*2,20,0x3f9e44,0x4fb653);gr.position.y=.05;arena.add(gr);
 [[0,-A,A*2,1],[0,A,A*2,1],[-A,0,1,A*2],[A,0,1,A*2]].forEach(([x,z,w,d])=>put(BX(w,.3,d),0xfbbf24,x,.15,z));
 // flower beds
 for(let k=0;k<44;k++){const x=rnd(-A,A),z=rnd(-A,A),r=pick([2,3.5,5]);put(CY(r,r,.05,14),pick([0xf472b6,0xfacc15,0xc084fc,0xfb923c,0xf9a8d4,0x67e8f9]),x,.04,z)}
 // ponds
 for(let k=0;k<3;k++){const p=spot(10);if(!p)continue;put(CY(10,10,.05,24),0xfde68a,p[0],.03,p[1]);put(CY(8.5,8.5,.08,24),0x38bdf8,p[0],.06,p[1])}
 // colorful crates you can shoot apart
 for(let k=0;k<14;k++){const p=spot(2.6);if(!p)continue;const m=new THREE.Mesh(BX(4,3.2,4),SMt(pick([0xf97316,0x14b8a6,0xa855f7,0xeab308,0xef4444])));m.position.set(p[0],1.6,p[1]);arena.add(m);crates.push({m,x:p[0],z:p[1],hp:90,r:2.6})}
 // pastel houses with colored roofs
 for(let k=0;k<10;k++){const p=spot(4);if(!p)continue;const w=pick([4,5,6]),h=pick([3,4.5,6]);
  put(BX(w,h,w),pick([0xfda4af,0xfcd34d,0x86efac,0x7dd3fc,0xc4b5fd,0xfdba74]),p[0],h/2,p[1]);
  const r=put(CO(w*.78,2.2,4),pick([0xef4444,0x7c3aed,0x0ea5e9,0xf97316]),p[0],h+1.1,p[1]);r.rotation.y=Math.PI/4;
  put(BX(1.1,1.9,.1),0x78350f,p[0],.95,p[1]+w/2+.05);put(BX(1,1,.1),0xfef08a,p[0]-w*.28,h*.6,p[1]+w/2+.05);
  crates.push({x:p[0],z:p[1],hp:1e9,r:w*.72})}
 // trees (green, autumn and blossom colors)
 for(let k=0;k<46;k++){const p=spot(1);if(!p)continue;const s=pick([.85,1,1.25]),col=pick([0x22c55e,0x16a34a,0x84cc16,0xf97316,0xec4899,0xa78bfa]);
  put(CY(.3,.4,2.4,6),0x92400e,p[0],1.2*s,p[1]).scale.setScalar(s);put(CO(1.8,3,7),col,p[0],3.4*s,p[1]).scale.setScalar(s);put(CO(1.3,2.4,7),col,p[0],4.9*s,p[1]).scale.setScalar(s);
  crates.push({x:p[0],z:p[1],hp:1e9,r:.9*s})}
 // rocks
 for(let k=0;k<26;k++){const p=spot(1.8);if(!p)continue;const a=rnd(1,2),b=rnd(1,2);put(SP(1,6,5),pick([0x94a3b8,0xa78bfa,0xd6a77a,0x64748b]),p[0],.6,p[1]).scale.set(a,a*.7,b);crates.push({x:p[0],z:p[1],hp:1e9,r:Math.max(a,b)*.85})}
 // mountains all around, clouds and a sun
 for(let k=0;k<30;k++){const an=k/30*6.283,d=A+30+rnd(0,12),sz=pick([[16,30],[20,38],[13,24]]),x=Math.cos(an)*d,z=Math.sin(an)*d;
  put(CO(sz[0],sz[1],6),pick([0x8b5cf6,0x6366f1,0x0ea5e9,0xa78bfa]),x,sz[1]/2,z);put(CO(sz[0]*.35,sz[1]*.35,6),0xffffff,x,sz[1]*.825,z)}
 for(let k=0;k<14;k++)put(SP(1,8,6),0xffffff,rnd(-A*1.3,A*1.3),rnd(48,70),rnd(-A*1.3,A*1.3)).scale.set(rnd(6,12),2.2,rnd(4,7));
 // speed pads
 for(let k=0;k<6;k++){const p=spot(3);if(!p)continue;put(CY(3.1,3.1,.1,16),0xfef08a,p[0],.07,p[1]);const m=new THREE.Mesh(CY(2.6,2.6,.15,16),BM(0x22d3ee));m.position.set(p[0],.12,p[1]);arena.add(m);haz.push({x:p[0],z:p[1]})}
 // spinning laser in the middle
 put(CY(.6,.8,3,10),0x64748b,0,1.5,0);
 laser=new THREE.Mesh(BX(18,1.2,.4),new THREE.MeshBasicMaterial({color:0xff4d6d,transparent:true,opacity:.85}));laser.position.y=1.2;arena.add(laser);laser.userData.t=0;
 const sun=new THREE.Mesh(SP(12,16,12),BM(0xfff3b0));sun.position.set(-150,115,-170);arena.add(sun);
 arena.add(deco);bake(deco);
}
