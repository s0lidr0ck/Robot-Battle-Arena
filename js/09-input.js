// Keyboard, mouse, joystick and touch buttons
// ===== INPUT =====
const K={},ms={x:0,y:0,d:false},T={dx:0,dz:0,f:false};
addEventListener('keydown',e=>{K[e.code]=true;if(S.sceneNext&&(e.code=='Enter'||e.code=='Space'))S.sceneNext();if(S.play&&!e.repeat){if(e.code=='KeyV')cycleView();if(S.world=='adventure'){if(e.code=='KeyZ')setOrder('follow');if(e.code=='KeyX')setOrder('stay');if(e.code=='KeyC')setOrder('attack')}if(e.code=='KeyT'&&S.world=='adventure'&&S.nearTrader)openShop();if(e.code=='KeyI')toggleInv();if(e.code=='KeyJ'&&S.storyOn)toggleJournal();const n=e.code=='KeyE'?1:e.code=='Slash'?2:0;if(n){const b=bots.find(x=>x.pl==n);if(b)skill(b)}const pn=e.code=='KeyQ'?1:e.code=='Period'?2:0;if(pn){const b=bots.find(x=>x.pl==pn);if(b)power(b)}}if(S.play&&e.code.startsWith('Arrow')||e.code=='Space')e.preventDefault()});addEventListener('keyup',e=>K[e.code]=false);
cv.addEventListener('pointermove',e=>{ms.x=e.clientX/innerWidth*2-1;ms.y=-e.clientY/innerHeight*2+1});
cv.addEventListener('pointerdown',e=>{ms.x=e.clientX/innerWidth*2-1;ms.y=-e.clientY/innerHeight*2+1;
 if(S.play&&S.tap=='on'){const rc=new THREE.Raycaster();rc.setFromCamera(new THREE.Vector2(ms.x,ms.y),cam);const h=new THREE.Vector3();if(rc.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),h))S.tgt={x:h.x,z:h.z}}else ms.d=true});addEventListener('pointerup',()=>ms.d=false);
(function(){const z=$('joy'),k=$('knob');let id=null;
 const upd=t=>{const r=z.getBoundingClientRect(),mx=r.width*.35;let x=t.clientX-r.left-r.width/2,y=t.clientY-r.top-r.height/2;const d=Math.hypot(x,y);if(d>mx){x*=mx/d;y*=mx/d}k.style.transform=`translate(${x}px,${y}px)`;T.dx=x/mx;T.dz=y/mx};
 const rst=e=>{for(const t of e.changedTouches)if(t.identifier==id){id=null;T.dx=T.dz=0;k.style.transform=''}};
 z.addEventListener('touchstart',e=>{e.preventDefault();id=e.changedTouches[0].identifier;upd(e.changedTouches[0])},{passive:false});
 z.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)if(t.identifier==id)upd(t)},{passive:false});
 z.addEventListener('touchend',rst);z.addEventListener('touchcancel',rst);
 const f=$('fire');f.addEventListener('touchstart',e=>{e.preventDefault();T.f=true},{passive:false});f.addEventListener('touchend',e=>{e.preventDefault();T.f=false},{passive:false});f.addEventListener('touchcancel',()=>T.f=false)})();
// mouse version of the joystick: press on the circle, drag, let go
(function(){const z=$('joy'),k=$('knob');let on=false;
 const upd=e=>{const r=z.getBoundingClientRect(),mx=r.width*.35;let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;const d=Math.hypot(x,y);if(d>mx){x*=mx/d;y*=mx/d}k.style.transform=`translate(${x}px,${y}px)`;T.dx=x/mx;T.dz=y/mx};
 z.addEventListener('mousedown',e=>{on=true;upd(e)});
 addEventListener('mousemove',e=>{if(on)upd(e)});
 addEventListener('mouseup',()=>{if(on){on=false;T.dx=T.dz=0;k.style.transform=''}T.f=false});
 $('fire').addEventListener('mousedown',()=>T.f=true)})();
$('pow').addEventListener('pointerdown',e=>{e.preventDefault();const b=bots.find(x=>x.pl==1);if(b)power(b)});
$('skill').addEventListener('pointerdown',e=>{e.preventDefault();const b=bots.find(x=>x.pl==1);if(b)skill(b)});
