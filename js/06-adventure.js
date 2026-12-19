// Open world: chunks, villages, camps, chests, shop, inventory, saving, advTick()
/* ===== 9. OPEN WORLD ADVENTURE: endless land that builds itself around you ===== */
let WSEED=1,chunks=new Map(),npcs=[],chests=[],lastC='';const genQ=[],clearedKeys=new Set(),openedKeys=new Set();
const CH=64,WLV=-1.7;
const TMAT=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0});
const SMc=h=>{const m=window._sm||(window._sm={});return m[h]||(m[h]=new THREE.MeshStandardMaterial({color:h,roughness:.9}))};
const water=new THREE.Mesh(new THREE.PlaneGeometry(700,700),new THREE.MeshStandardMaterial({color:0x2a8fd6,transparent:true,opacity:.82,roughness:.15,metalness:.2}));water.rotation.x=-Math.PI/2;water.position.y=-1.5;
const WEAPONS=[['laser','Laser',15],['plasma','Plasma cannon',30],['shotgun','Scatter gun',25],['arc','Arc coil',35],['homing','Homing pods',45]],WNAME={};WEAPONS.forEach(w=>WNAME[w[0]]=w[1]);
const GY=(x,z)=>S.world=='adventure'?H(x,z):0;
const hs=(x,z)=>{const h=Math.sin(x*127.1+z*311.7+WSEED*.0013)*43758.5453;return h-Math.floor(h)};
const vn=(x,z)=>{const xi=Math.floor(x),zi=Math.floor(z),xf=x-xi,zf=z-zi,u=xf*xf*(3-2*xf),v=zf*zf*(3-2*zf),a=hs(xi,zi),b=hs(xi+1,zi),c=hs(xi,zi+1),d=hs(xi+1,zi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
// ground height at any spot (hills, valleys and lakes); flat near the start
function H(x,z){const h=vn(x*.008,z*.008)*30+vn(x*.025,z*.025)*9+vn(x*.09,z*.09)*1.6-12,w=Math.min(1,Math.hypot(x,z)/45);return 3+(h-3)*(w*w*(3-2*w))}
const R32=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const seedAt=(cx,cz,k)=>R32((cx*73856093)^(cz*19349663)^(k*83492791)^(WSEED|0));
function biome(h,sl,x,z){const n=vn(x*.15,z*.15);
 if(h<-.8)return[.8+.05*n,.72,.5];
 if(h<.5)return[.86,.8,.56];
 if(sl>.5||h>17)return[.46+.1*n,.44+.08*n,.46];
 if(h>21)return[.95,.97,1];
 return[.24+.14*n+h*.004,.58+.12*n-h*.005,.19+.06*n]}
// merges lots of small pieces into ONE mesh with colors baked in
function bakeVC(root){root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),pos=[],nor=[],col=[],del=[];
 root.traverse(o=>{if(!o.isMesh)return;const g2=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g2.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));
  const n=g2.attributes.position.count,c=o.material.color,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}
  pos.push(g2.attributes.position.array);nor.push(g2.attributes.normal.array);col.push(a);del.push(o)});
 del.forEach(o=>o.parent.remove(o));
 const cat=a=>{const r=new Float32Array(a.reduce((q,x)=>q+x.length,0));let k=0;a.forEach(x=>{r.set(x,k);k+=x.length});return r},G=new THREE.BufferGeometry();
 G.setAttribute('position',new THREE.BufferAttribute(cat(pos),3));G.setAttribute('normal',new THREE.BufferAttribute(cat(nor),3));G.setAttribute('color',new THREE.BufferAttribute(cat(col),3));
 const mm=new THREE.Mesh(G,TMAT);mm.userData.baked=1;mm.castShadow=true;mm.receiveShadow=true;root.add(mm)}
function chestMesh(locked){const g=new THREE.Group(),b=new THREE.Mesh(BX(1.6,.9,1.1),SMc(locked?0x374151:0x92400e));b.position.y=.45;g.add(b);
 const l=new THREE.Mesh(BX(1.7,.35,1.2),SMc(locked?0x4b5563:0xfbbf24));l.position.y=1.05;g.add(l);const k=new THREE.Mesh(SP(.17,8,6),BM(locked?0xef4444:0xfef08a));k.position.set(0,.9,.62);g.add(k);return g}
function unlockChest(ch){const c=ch.m.children;c[0].material=SMc(0x92400e);c[1].material=SMc(0xfbbf24);c[2].material=BM(0xfef08a)}
function genChunk(cx,cz){
 const key=cx+','+cz;if(chunks.has(key))return;
 const x0=cx*CH,z0=cz*CH,r=seedAt(cx,cz,1),grp=new THREE.Group(),deco=new THREE.Group(),rnd=(a,b)=>a+r()*(b-a),pick=a=>a[r()*a.length|0],ent={key,grp,bots:[],camp:null};chunks.set(key,ent);
 const put=(g,c,x,y,z,sz=1)=>{const o=new THREE.Mesh(g,SMc(c));o.position.set(x,y,z);o.scale.setScalar(sz);deco.add(o);return o},obs=[];
 // terrain with colors from height and steepness
 const geo=new THREE.PlaneGeometry(CH,CH,24,24);geo.rotateX(-Math.PI/2);const pp=geo.attributes.position,nn=geo.attributes.normal,cl=new Float32Array(pp.count*3);
 for(let i=0;i<pp.count;i++){const x=x0+CH/2+pp.getX(i),z=z0+CH/2+pp.getZ(i),h=H(x,z),nx=H(x-1,z)-H(x+1,z),nz=H(x,z-1)-H(x,z+1),l=Math.hypot(nx,2,nz),c=biome(h,1-2/l,x,z),cv2=(H(x-5,z)+H(x+5,z)+H(x,z-5)+H(x,z+5))/4-h,sh=Math.max(.7,Math.min(1.25,1-cv2*.06))*(.78+.22*(2/l));
  pp.setXYZ(i,x,h,z);nn.setXYZ(i,nx/l,2/l,nz/l);cl[i*3]=c[0]*sh;cl[i*3+1]=c[1]*sh;cl[i*3+2]=c[2]*sh}
 geo.setAttribute('color',new THREE.BufferAttribute(cl,3));geo.computeBoundingSphere();
 const tm=new THREE.Mesh(geo,TMAT);tm.receiveShadow=true;tm.userData.baked=1;grp.add(tm);
 // what is in this chunk: a village with a trader, an enemy camp, or nothing special
 const mx0=x0+CH/2+(r()-.5)*24,mz0=z0+CH/2+(r()-.5)*24,mh=H(mx0,mz0),far=Math.hypot(mx0,mz0)>130,vr=r(),zones=[];let kind=null;
 if(far&&mh>1&&mh<8&&vr<.14)kind='village';else if(far&&mh>1&&mh<12&&vr<.32)kind='camp';
 if(kind)zones.push([mx0,mz0,kind=='village'?20:13]);
 const inZ=(x,z)=>Math.hypot(x,z)<28||zones.some(q=>Math.hypot(x-q[0],z-q[1])<q[2]);
 if(cx==0&&cz==0){ // your home base: landing pad, garage, workbench with a mechanic, banner and fence
  const g0=H(0,0);put(CY(5.5,5.5,.12,28),0x94a3b8,0,g0+.06,0);put(CY(4.2,4.2,.14,28),0x475569,0,g0+.08,0);
  put(BX(10,5,7),0x64748b,22,H(22,18)+2.5,18);put(BX(10.6,.5,7.6),0x334155,22,H(22,18)+5.2,18);put(BX(4,3.6,.2),0xfacc15,22,H(22,18)+1.8,21.6);put(BX(6,1,.2),0x0ea5e9,22,H(22,18)+4.2,21.7);
  put(BX(3.2,1,1.4),0x92400e,14,H(14,10)+.5,10);put(BX(3.2,.12,1.5),0x38bdf8,14,H(14,10)+1.06,10);put(BX(.3,1.4,.3),0x334155,12.6,H(12.6,10)+.7,9.4);put(BX(.3,1.4,.3),0x334155,15.4,H(15.4,10)+.7,9.4);
  put(CY(.14,.14,8,6),0x78350f,8,H(8,14)+4,14);put(BX(2.4,1.5,.1),0x38bdf8,9.2,H(8,14)+7.2,14);
  for(let k=0;k<20;k++){const an=k/20*1.57,fx=Math.cos(an)*30+2,fz=Math.sin(an)*30+2;put(BX(.25,1.2,.25),0x92400e,fx,H(fx,fz)+.6,fz)}
  const MEC=()=>mech({style:'human',kind:'soldier',legs:'biped',torso:'assault',armor:'standard',core:'balanced',muzzle:'laser',barrels:1,length:50,caliber:50,tuning:30,ability:'none',head:'none',trim:'#1e3a5f',glow:'#38bdf8',color:'#38bdf8'},'#38bdf8',1),mer=(S.storyOn&&S.sg.wreck<2)?makeBlob(0x60a5fa):MEC();
  mer.position.set(13,H(13,9),9);grp.add(mer);npcs.push({x:13,z:9,m:mer,key,type:'base',grp,mkm:MEC});obs.push({x:22,z:18,hp:1e9,r:6.2,key},{x:14,z:10,hp:1e9,r:2,key})}
 S.pois&&S.pois.forEach(p=>{if(!p.done&&Math.floor(p.x/CH)==cx&&Math.floor(p.z/CH)==cz)buildPOI(p,grp,key)});
 if(kind=='village'){
  for(let k=0;k<4;k++){const an=k*1.57+r()*.5,hx=mx0+Math.cos(an)*11,hz=mz0+Math.sin(an)*11,hy=H(hx,hz),w=pick([4,5,6]),hh=pick([3,4,5]);
   put(BX(w,hh,w),pick([0xfda4af,0xfcd34d,0x86efac,0x7dd3fc,0xc4b5fd,0xfdba74]),hx,hy+hh/2-.3,hz);put(CO(w*.78,2.2,4),pick([0xef4444,0x7c3aed,0x0ea5e9,0xf97316]),hx,hy+hh+.8,hz).rotation.y=Math.PI/4;put(BX(1.1,1.9,.1),0x78350f,hx,hy+.65,hz+w/2+.05);obs.push({x:hx,z:hz,hp:1e9,r:w*.72,key})}
  put(CY(.12,.12,9,6),0x78350f,mx0,mh+4.5,mz0-2);put(BX(2.2,1.4,.1),0xfbbf24,mx0+1.1,mh+8,mz0-2);
  const mer=mech({style:'human',kind:'soldier',legs:'biped',torso:'assault',armor:'standard',core:'balanced',muzzle:'laser',barrels:1,length:50,caliber:50,tuning:30,ability:'none',head:'none',trim:'#7c2d12',glow:'#fbbf24',color:'#f59e0b'},'#f59e0b',1);
  mer.position.set(mx0,mh,mz0);grp.add(mer);npcs.push({x:mx0,z:mz0,m:mer,key,type:'village'})}
 if(kind=='camp'){const camp={key,x:mx0,z:mz0,bots:[],cleared:clearedKeys.has(key)};ent.camp=camp;
  put(CY(.9,1.1,.4,8),0x64748b,mx0,mh+.2,mz0);const fire=new THREE.Mesh(CO(.6,1.4,6),BM(0xff7b00));fire.position.set(mx0,mh+1,mz0);grp.add(fire);
  for(let k=0;k<2;k++){const a=k*3.1+r(),tx=mx0+Math.cos(a)*7,tz=mz0+Math.sin(a)*7;put(CO(2.4,3,4),pick([0xb45309,0x7f1d1d,0x4d7c0f]),tx,H(tx,tz)+1.5,tz).rotation.y=r()*3}
  if(!camp.cleared){const sm=new THREE.Mesh(CY(.7,1.4,46,8),new THREE.MeshBasicMaterial({color:0x6b7280,transparent:true,opacity:.4,fog:false}));sm.position.set(mx0,mh+23,mz0);grp.add(sm);camp.smoke=sm}
  const cmx=mx0+3,cm=chestMesh(!camp.cleared);cm.position.set(cmx,H(cmx,mz0),mz0);grp.add(cm);chests.push({x:cmx,z:mz0,m:cm,locked:!camp.cleared,camp,key,done:openedKeys.has(key)});if(openedKeys.has(key))cm.visible=false;
  if(!camp.cleared){const n=3+Math.min(2,Math.floor(Math.hypot(mx0,mz0)/300));
   for(let k=0;k<n;k++){const a=k/n*6.283,ex=mx0+Math.cos(a)*6,ez=mz0+Math.sin(a)*6;spawn('Camp raider','red',0,rndCfg('red'),ex,ez);
    const e=bots[bots.length-1];e.home={x:mx0,z:mz0};e.camp=camp;e.wph=r()*6;e.chunk=key;e.m.position.y=H(ex,ez);e.max=e.hp=Math.round(e.max*(1+Math.hypot(mx0,mz0)/700));camp.bots.push(e);ent.bots.push(e)}}}
 else if(!kind&&r()<.2){const wx=x0+8+r()*(CH-16),wz=z0+8+r()*(CH-16),wh=H(wx,wz),wk=key+'w';
  if(wh>.5&&wh<14&&!inZ(wx,wz)){const cm=chestMesh(false);cm.position.set(wx,wh,wz);grp.add(cm);chests.push({x:wx,z:wz,m:cm,locked:false,key:wk,done:openedKeys.has(wk)});if(openedKeys.has(wk))cm.visible=false}}
 // trees, rocks, grass and flowers
 const nt=Math.round(10+vn((x0+32)*.012,(z0+32)*.012)*34);
 for(let k=0;k<nt;k++){const x=x0+r()*CH,z=z0+r()*CH,h=H(x,z);if(h<.6||h>15||inZ(x,z))continue;const q=pick([.8,1,1.3,1.6]);
  if(r()<.5){put(CY(.25,.35,2.2,6),0x6b3a1e,x,h+1.1*q,z,q);put(CO(1.7,3.2,7),pick([0x166534,0x15803d,0x14532d]),x,h+3.3*q,z,q);put(CO(1.3,2.6,7),pick([0x166534,0x15803d]),x,h+5*q,z,q);put(CO(.8,2,7),0x16a34a,x,h+6.6*q,z,q)}
  else{put(CY(.3,.4,2.6,6),0x7c4a1e,x,h+1.3*q,z,q);put(SP(1.9,8,6),pick([0x22c55e,0x84cc16,0xf59e0b,0xec4899,0xa3e635]),x,h+3.6*q,z,q)}
  obs.push({x,z,hp:1e9,r:.8*q,key})}
 for(let k=0;k<7;k++){const x=x0+r()*CH,z=z0+r()*CH,h=H(x,z);if(h<-.2||inZ(x,z))continue;const a=rnd(1,2.4),b=rnd(1,2.4);put(SP(1,6,5),pick([0x94a3b8,0xa78bfa,0xd6a77a,0x64748b]),x,h+.3,z).scale.set(a,a*.7,b);obs.push({x,z,hp:1e9,r:Math.max(a,b)*.85,key})}
 for(let k=0;k<45;k++){const x=x0+r()*CH,z=z0+r()*CH,h=H(x,z);if(h<.6||h>16)continue;put(CO(.15,.7,4),pick([0x4ade80,0x65a30d,0x86efac]),x,h+.3,z,rnd(.6,1.5))}
 for(let k=0;k<28;k++){const x=x0+r()*CH,z=z0+r()*CH,h=H(x,z);if(h<.6||h>14)continue;put(SP(.13,5,4),pick([0xf472b6,0xfacc15,0xffffff,0xc084fc]),x,h+.35,z)}
 bakeVC(deco);grp.add(deco);arena.add(grp);ent.tm=tm;crates.push(...obs)}
function unloadChunk(key){const e=chunks.get(key);if(!e)return;arena.remove(e.grp);e.grp.traverse(o=>{if(o.userData.baked)o.geometry.dispose()});
 crates=crates.filter(c=>c.key!=key);pickups=pickups.filter(q=>q.key!=key);chests=chests.filter(c=>c.key.split('w')[0]!=key);npcs=npcs.filter(n=>n.key!=key);
 bots=bots.filter(b=>{if(b.chunk==key){arena.remove(b.m);b.m.traverse(o=>{if(o.userData.baked)o.geometry.dispose()});return false}return true});chunks.delete(key)}
function updateChunks(px,pz){const cx=Math.floor(px/CH),cz=Math.floor(pz/CH),k=cx+','+cz;
 if(k!=lastC){lastC=k;genQ.length=0;for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)if(!chunks.has((cx+dx)+','+(cz+dz)))genQ.push([cx+dx,cz+dz,Math.abs(dx)+Math.abs(dz)]);genQ.sort((a,b)=>a[2]-b[2]);
  [...chunks.keys()].forEach(key=>{const q=key.split(',').map(Number);if(Math.abs(q[0]-cx)>3||Math.abs(q[1]-cz)>3)unloadChunk(key)})}
 if(genQ.length){const q=genQ.shift();genChunk(q[0],q[1])}}
function toast(t){const e=$('toast');e.textContent=t;e.classList.remove('hidden');clearTimeout(toast._t);toast._t=setTimeout(()=>e.classList.add('hidden'),3200)}
function reskin(b){const old=b.m,m=mech(b.c,b.c.color);m.position.copy(old.position);m.rotation.y=old.rotation.y;arena.remove(old);old.traverse(o=>{if(o.userData.baked)o.geometry.dispose()});
 const sh=new THREE.Mesh(SP(2.6,14,12),new THREE.MeshBasicMaterial({color:0xa855f7,transparent:true,opacity:.35}));sh.position.y=1.5;sh.visible=false;m.add(sh);m.traverse(o=>{if(o.isMesh)o.castShadow=true});arena.add(m);b.m=m;b.sh=sh}
function giveWeapon(b,mz){b.c.muzzle=mz;const f=b.hp/b.max;b.s=stats(b.c);b.max=b.s.hp+(b.bonus||0);b.hp=b.max*f;reskin(b)}
function startAdv(){
 WSEED=Math.random()*1e6|0;arena.traverse(o=>{if(o.userData.baked)o.geometry.dispose()});while(arena.children.length)arena.remove(arena.children[0]);
 chunks.clear();crates=[];haz=[];laser=null;npcs=[];chests=[];clearedKeys.clear();openedKeys.clear();lastC='';genQ.length=0;
 sc.background=new THREE.Color(0xbfe3ff);sc.fog=new THREE.FogExp2(0xc9e8ff,S.view=='sat'?.0014:.0045);arena.visible=true;arena.add(water);
 {const sv=loadGame();S.scrap=sv?sv.scrap:20;S.up=sv&&sv.up?sv.up:{hp:0,dmg:0,spd:0};S.inv=sv&&sv.inv&&sv.inv.length?sv.inv:[{mz:S.p[0].muzzle,r:0,n:'Starter'}];if(S.inv[0].n=='Starter')S.inv[0].mz=S.p[0].muzzle;S.eq=sv?Math.min(sv.eq||0,S.inv.length-1):0}S.camps=0;S.order='follow';shadowRange(S.view=='sat'?135:50);
 S.sg=(loadGame()||{}).sg||SG0();S.fcd={};S.bossBot=null;pickups=[];S.pois=S.storyOn?makePOIs():[];S.pois.forEach(p=>{const g=S.sg;if(p.type=='part'&&g.parts[p.k])p.done=1;if(p.type=='mem'&&g.mem.includes(p.k))p.done=1;if(p.type=='wreck'&&g.wreck>=1)p.done=1});S.respawn=0;S.paused=false;S.nearTrader=false;S.f=0;
 spawn('Hero','blue',1,JSON.parse(JSON.stringify(S.p[0])),0,0);bots[0].m.position.y=H(0,0);applyLoadout(bots[0]);if(S.storyOn&&S.sg.parts.some(x=>!x))becomeBlob(bots[0]);
 for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)genChunk(dx,dz);
 if(S.storyOn){if(!S.sg.intro){S.sg.intro=1;showScene(SC.intro)}}else toast('Explore! Smoke columns mark enemy camps. Villages have traders (T). With allies: Z follow, X stay, C attack.')}
function setOrder(o){S.order=o;document.querySelectorAll('[data-ord]').forEach(b=>b.style.borderColor=b.dataset.ord==o?'#4ade80':'');bots.forEach(b=>{if(b.ally)b.hold=null});toast({follow:'Allies: follow me',stay:'Allies: hold this position',attack:'Allies: attack the nearest enemies!'}[o])}
document.querySelectorAll('[data-ord]').forEach(b=>b.onclick=()=>setOrder(b.dataset.ord));
const FORMS=[['robot','','Robot',55],['human','soldier','Soldier',50],['human','knight','Knight',60],['human','astronaut','Astronaut',60],['dino','trex','T. rex',90],['dino','trike','Triceratops',75],['dino','stego','Stegosaurus',70],['dino','compy','Compy',40],['car','car','Car',50],['car','truck','Truck',65],['car','tank','Tank',95],['car','nascar','NASCAR',60],['car','rocket','Rocket',80],['animal','wolf','Wolf',50],['animal','elephant','Elephant',75],['animal','lion','Lion',65]];
const allies=()=>bots.filter(b=>b.ally&&!b.isMini&&b.hp>0).length;
// a helper robot that follows you and fights enemies it sees
function recruit(st,k){const pb=bots.find(b=>b.pl==1),c=rndCfg('blue');c.style=st;c.kind=k;const a=Math.random()*6.28;spawn('Ally','blue',0,c,pb.m.position.x+Math.cos(a)*5,pb.m.position.z+Math.sin(a)*5);const e=bots[bots.length-1];e.ally=true;e.lvl=1;e.xp=0;e.bscale=e.m.scale.x;e.fname=(FORMS.find(f=>f[0]==st&&f[1]==k)||[0,0,'Ally'])[2];e.m.position.y=H(e.m.position.x,e.m.position.z)}
// ===== INVENTORY, UPGRADES, DAILY CATALOG AND SAVING =====
const RAR=[['Common',1,'#cbd5e1'],['Rare',1.2,'#60a5fa'],['Epic',1.45,'#c084fc']],UPN={hp:'Armor (+20 max HP)',dmg:'Weapon power (+10% damage)',spd:'Engine (+5% speed)'};
const wprice=mz=>WEAPONS.find(w=>w[0]==mz)[2],sellPrice=it=>Math.round(wprice(it.mz)*.5*(1+it.r*.6));
function saveGame(){try{localStorage.setItem('rba_save',JSON.stringify({scrap:S.scrap,inv:S.inv,eq:S.eq,up:S.up,sg:S.sg}))}catch(e){}}
function loadGame(){try{return JSON.parse(localStorage.getItem('rba_save')||'null')}catch(e){return null}}
function addItem(mz,r){if(S.inv.length>=10){toast('Inventory full! Sell something first (press I)');return false}S.inv.push({mz,r});saveGame();return true}
function applyLoadout(b){b.bonus=(S.up.hp||0)*20;b.ud=1+.1*(S.up.dmg||0);b.us=1+.05*(S.up.spd||0);const it=S.inv[S.eq];b.wm=RAR[it.r][1];giveWeapon(b,it.mz)}
function equipItem(i){const pb=bots.find(b=>b.pl==1),it=S.inv[i];if(!it)return;S.eq=i;applyLoadout(pb);saveGame();toast('Equipped: '+RAR[it.r][0]+' '+WNAME[it.mz])}
// the "online shop": a catalog whose stock changes every day (no real internet needed)
function catalog(){const d=new Date(),r=R32(d.getFullYear()*400+d.getMonth()*31+d.getDate()),out=[];for(let i=0;i<3;i++){const w=WEAPONS[r()*5|0],rr=1+(r()<.45?1:0);out.push({mz:w[0],r:rr,price:Math.round(w[2]*(1.8+rr*1.6))})}return out}
function openShop(){S.offers=[];{const fs=FORMS.slice();for(let i=0;i<3;i++)S.offers.push(fs.splice(Math.random()*fs.length|0,1)[0])}S.paused=true;$('shop').classList.remove('hidden');drawShop()}
function drawShop(){let h=`<div class="card"><h2>${S.shopType=='base'?'Home base workshop':'Trader'}</h2><p>Scrap: <b>${S.scrap}</b> | Weapons carried: ${S.inv.length}/10</p>`;
 if(S.shopType=='base')h+=`<button data-heal="0">Free full repair</button>`+['hp','dmg','spd'].map(k=>{const l=S.up[k]||0;return `<button data-up="${k}">${UPN[k]} - level ${l}/5${l<5?' - '+30*(l+1)+' scrap':' (max)'}</button>`}).join('')+`<p style="margin-top:6px">Catalog - new stock every day</p>`+catalog().map((o,k)=>`<button data-cat="${k}"><span style="color:${RAR[o.r][2]}">${RAR[o.r][0]}</span> ${WNAME[o.mz]} - ${o.price} scrap</button>`).join('');
 else h+=WEAPONS.map(w=>`<button data-buy="${w[0]}">${w[1]} - ${w[2]} scrap</button>`).join('')+`<p style="margin-top:6px">Hire a helper (${allies()}/3 in your squad)</p>`+S.offers.map((o,k)=>`<button data-hire="${k}">${o[2]} - ${o[3]} scrap</button>`).join('')+`<button data-heal="20">Repair to full - 20 scrap</button>`;
 $('shop').innerHTML=h+`<button data-close="1">Close</button></div>`}
$('shop').onclick=e=>{const b=e.target.closest('button');if(!b)return;const pb=bots.find(x=>x.pl==1),d=b.dataset;
 if(d.close){S.paused=false;$('shop').classList.add('hidden');return}
 if(d.buy){const w=WEAPONS.find(x=>x[0]==d.buy);if(S.scrap<w[2])toast('Not enough scrap');else if(addItem(w[0],0)){S.scrap-=w[2];toast('Bought '+w[1]+' - press I to equip it')}}
 if(d.cat!=null){const o=catalog()[+d.cat];if(S.scrap<o.price)toast('Not enough scrap');else if(addItem(o.mz,o.r)){S.scrap-=o.price;toast('Delivered: '+RAR[o.r][0]+' '+WNAME[o.mz]+' - press I to equip it')}}
 if(d.up){const l=S.up[d.up]||0,c=30*(l+1);if(l>=5)toast('Already maxed');else if(S.scrap<c)toast('Not enough scrap');else{S.scrap-=c;S.up[d.up]=l+1;const f=pb.hp/pb.max;applyLoadout(pb);pb.hp=pb.max*Math.max(f,.5);toast(UPN[d.up]+' upgraded!')}}
 if(d.heal!=null){const c=+d.heal;if(S.scrap>=c){S.scrap-=c;pb.hp=pb.max}else toast('Not enough scrap')}
 if(d.hire!=null){const o=S.offers[+d.hire];if(allies()>=3)toast('Your squad is full (3)');else if(S.scrap>=o[3]){S.scrap-=o[3];recruit(o[0],o[1]);toast(o[2]+' joined your squad!')}else toast('Not enough scrap')}
 saveGame();drawShop()};
function drawInv(){$('invp').innerHTML=`<div class="card"><h2>Inventory</h2><p>Scrap ${S.scrap} | Weapons ${S.inv.length}/10 | your starter weapon is always safe here</p>`+S.inv.map((it,k)=>`<div style="display:flex;gap:6px"><button data-eq="${k}" style="flex:1;${k==S.eq?'background:#16a34a':''}">${k==S.eq?'EQUIPPED: ':''}<span style="color:${RAR[it.r][2]}">${RAR[it.r][0]}</span> ${it.n?it.n+' ':''}${WNAME[it.mz]}</button>`+(it.n=='Starter'?'':`<button data-sell="${k}" style="background:#7f1d1d">Sell ${sellPrice(it)}</button>`)+`</div>`).join('')+`<button data-close="1">Close</button><button data-reset="1" style="background:#374151;font-size:.7rem">Reset saved progress</button></div>`}
function toggleInv(){if(S.world!='adventure'||!S.play||!$('shop').classList.contains('hidden'))return;if(!$('invp').classList.contains('hidden')){S.paused=false;$('invp').classList.add('hidden')}else{S.paused=true;$('invp').classList.remove('hidden');drawInv()}}
$('invp').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.close){S.paused=false;$('invp').classList.add('hidden');return}
 if(d.eq!=null)equipItem(+d.eq);
 if(d.sell!=null){const k=+d.sell;if(k==S.eq)toast('Equip another weapon first');else{S.scrap+=sellPrice(S.inv[k]);S.inv.splice(k,1);if(S.eq>k)S.eq--;saveGame()}}
 if(d.reset){try{localStorage.removeItem('rba_save')}catch(x){}toast('Saved progress cleared (applies next time you start adventure)')}
 drawInv()};
$('invBtn').onclick=toggleInv;
function shadowRange(r){const q=dl.shadow.camera;q.left=-r;q.right=r;q.top=r;q.bottom=-r;q.updateProjectionMatrix()}
$('tradeBtn').onclick=openShop;
// runs every frame in the open world: loads land, opens chests, clears camps, respawns you
function advTick(dt,now){
 const pb=bots.find(b=>b.pl==1);if(!pb)return;const p=pb.m.position;
 updateChunks(p.x,p.z);if(S.storyOn)storyTick(dt,now,pb);water.position.x=p.x;water.position.z=p.z;
 dl.position.set(p.x+62,p.y+36,p.z+30);dl.target.position.set(p.x,p.y,p.z);dl.target.updateMatrixWorld();
 if(pb.hp<=0){if(!S.respawn){S.respawn=2.2;S.scrap=Math.floor(S.scrap/2);saveGame();toast('You were defeated... respawning (lost half your scrap)')}S.respawn-=dt;
  if(S.respawn<=0){S.respawn=0;pb.hp=pb.max;pb.m.visible=true;p.set(0,H(0,0),0);pb.vx=pb.vz=0}return}
 chunks.forEach(e=>{const c=e.camp;if(c&&!c.cleared&&c.bots.length&&c.bots.every(b=>b.hp<=0)){c.cleared=true;clearedKeys.add(e.key);S.camps++;if(c.smoke)c.smoke.visible=false;const ch=chests.find(q=>q.camp===c);if(ch){ch.locked=false;unlockChest(ch)}{let m2='Camp cleared! Its chest is unlocked.';if(allies()<3){const f=FORMS[Math.random()*FORMS.length|0];recruit(f[0],f[1]);m2+=' A captive '+f[2]+' joined you!'}toast(m2);if(S.storyOn){S.sg.camps++;if(S.sg.camps==3)setTimeout(()=>showScene(SC.trials),1500);saveGame()}}}});
 chests.forEach(ch=>{if(ch.done||ch.locked||Math.hypot(ch.x-p.x,ch.z-p.z)>3.6)return;ch.done=true;openedKeys.add(ch.key);ch.m.visible=false;boom(ch.x,ch.z,0xfacc15,14);beep(500,1200,.3,.12,'sine');
  let msg='';if(ch.camp||Math.random()<.55){const w=WEAPONS[Math.random()*WEAPONS.length|0],rr=Math.random()<.12?2:Math.random()<.4?1:0;msg=addItem(w[0],rr)?'Found: '+RAR[rr][0]+' '+w[1]+' (in your inventory, press I)! ':'Inventory full! '}
  const gain=ch.camp?25:10+(Math.random()*15|0);S.scrap+=gain;saveGame();toast(msg+'+'+gain+' scrap')});
 // allies earn XP by surviving and by kills; every level makes them tougher, stronger, faster and a bit bigger
 bots.forEach(b=>{if(!b.ally||b.hp<=0)return;b.xp=(b.xp||0)+dt;if(b.lvl<6&&b.xp>=30+20*b.lvl){b.xp-=30+20*b.lvl;b.lvl++;b.max=Math.round(b.max*1.12);b.hp=Math.min(b.max,b.hp+b.max*.3);b.s.dmg=Math.round(b.s.dmg*1.08);b.s.sp*=1.03;b.m.scale.setScalar(b.bscale*(1+.05*(b.lvl-1)));boom(b.m.position.x,b.m.position.z,0xfacc15,14);toast(b.fname+' ally reached level '+b.lvl+'!')}});
 bots.forEach(b=>{if(b.ally&&b.hp>0&&S.order!='stay'&&Math.hypot(b.m.position.x-p.x,b.m.position.z-p.z)>110){const a=Math.random()*6.28;b.m.position.x=p.x+Math.cos(a)*8;b.m.position.z=p.z+Math.sin(a)*8}});
 let near=null;npcs.forEach(n=>{const d=Math.hypot(n.x-p.x,n.z-p.z);if(d<25)n.m.rotation.y=Math.atan2(p.x-n.x,p.z-n.z);if(d<9)near=n});
 S.nearTrader=!!near;S.shopType=near?near.type:null;if(near)$('tradeBtn').textContent=near.type=='base'?'Workshop (T)':'Trade (T)';$('tradeBtn').classList.toggle('hidden',!near);
 if(S.f%300==0)saveGame();if(S.f%8==3){$('quest').classList.toggle('hidden',!S.storyOn);if(S.storyOn)$('quest').textContent='Quest: '+questText()}if(S.f%8==7)$('orders').classList.toggle('hidden',!allies());if(++S.f%8==0)$('adv').textContent='Scrap '+S.scrap+'  |  Camps cleared '+S.camps+'  |  Allies '+allies()+'/3'+(allies()?' (Lv '+bots.filter(b=>b.ally&&!b.isMini&&b.hp>0).map(b=>b.lvl).join(', ')+')':'')+'  |  Weapon: '+WNAME[pb.c.muzzle]}
