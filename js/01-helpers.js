// Shortcuts and shared caches (reused shapes/materials so the game runs fast)
const $=id=>document.getElementById(id);
/* ===== MAP OF THIS FILE =====
   1 speed helpers   2 parts table (P) and stats()   3 forge screen   4 robot builder mech()
   5 arena + spawning   6 input   7 combat   8 main loop ===== */
/* ===== 1. SPEED HELPERS: reuse shapes and materials instead of making new ones ===== */
const _gc={},_mc={},_bm={};
const BX=(...a)=>_gc['b'+a]||(_gc['b'+a]=new THREE.BoxGeometry(...a)),CY=(...a)=>_gc['y'+a]||(_gc['y'+a]=new THREE.CylinderGeometry(...a)),CO=(...a)=>_gc['c'+a]||(_gc['c'+a]=new THREE.ConeGeometry(...a)),SP=(...a)=>_gc['s'+a]||(_gc['s'+a]=new THREE.SphereGeometry(...a));
const BM=h=>_bm[h]||(_bm[h]=new THREE.MeshBasicMaterial({color:h}));
const SM={chr:new THREE.MeshStandardMaterial({color:0xcbd5e1,metalness:.95,roughness:.2}),gold:new THREE.MeshStandardMaterial({color:0xfbbf24,metalness:.9,roughness:.25}),glass:new THREE.MeshStandardMaterial({color:0x7dd3fc,metalness:.9,roughness:.08,transparent:true,opacity:.75}),lampY:BM(0xfef08a),lampR:BM(0xef4444)};
const RC=new THREE.Raycaster(),V2=new THREE.Vector2(),V3=new THREE.Vector3(),CT=new THREE.Vector3(),PL=new THREE.Plane(new THREE.Vector3(0,1,0),-1.5);
