// Story mode: blob to robot master, parts, memories, scenes, boss
// ===== STORY: from blob to robot master =====
let pickups=[];
const SG0=()=>({parts:[0,0,0,0],wreck:0,mem:[],camps:0,boss:0,intro:0});
const PARTN=['legs','torso','armor','weapon'],PARTC=[0x3b82f6,0xf97316,0x9ca3af,0xef4444];
const MEMS=[
 ['Gizmo, before the Crash','I was the loudest, proudest robot at the championship. The whole crowd chanted my name. I never told Blip my real name... it still makes me sad.'],
 ['A camp raider','We only wanted shiny parts. The Robot King promised us a whole world of them. He never said anything about a big crash.'],
 ['A baby compy','LOUD BOOM! The ground shook and shiny rocks fell everywhere. I tried to eat one. Not tasty. Still shiny.'],
 ['Bolt','I missed the crash because I got stuck in a puddle. Worst luck ever. Best luck ever. Both.'],
 ['Gear','I measured the crash. It did not come from the sky. It came from the Robot King’s tower.'],
 ['The Robot King’s helper','The King wants a copy of the strongest robot master. He said: find the one who builds their own body.'],
 ['The busted robot, before it shut down','Core fragment is safe. Tell Gizmo... no. Tell ZERO I am sorry I left. Tell him his body kept waiting.']];
const SC={
 intro:[['Gizmo','Blip! You are awake! I am Gizmo, the mechanic. Well... I was a mechanic, before the Great Crash turned us both into blobs.'],['Gizmo','Our robot bodies got scattered all over the land. Find 4 robot parts near our home base and we can build you a new body!'],['Gizmo','Walk up to the glowing boxes. Careful, blobs are not very strong!']],
 built:[['Narrator','You snap the four parts together... CLANK! WHIRRR! You are a ROBOT!'],['Gizmo','WOW! Look at you! Your very own custom robot body!'],['Gizmo','Somewhere out there lies a busted-up robot. Find it and bring it to me. Maybe I can use its parts to fix myself, too.']],
 wreck:[['Busted robot','...systems... damaged... core fragment... protected... still waiting for... him...'],['Narrator','You pick up the broken robot. It is heavy! Carry it back to Gizmo at the home base.']],
 delivered:[['Gizmo','This body... these markings... it is MY old body! I am not just Gizmo. I am ZERO, the champion robot master!'],['Zero','The Robot King wrecked the championship and shattered the Mega Core. That is what caused the Great Crash and turned us into blobs.'],['Zero','And you built your own robot all by yourself, Blip. That is what a real robot master does.'],['Bolt','Hey! We heard somebody was training robot masters!'],['Gear','Count us in. We want to be the best robot masters in the world too!'],['Zero','Then here are the Master Trials: clear 3 of the Robot King’s camps. Your friends will fight beside you.']],
 trials:[['Zero','Three camps cleared! You have proven yourselves, robot masters.'],['Zero','The King’s tower is quiet, but a huge machine has woken up far away. I can feel it. Go find it... and be ready.']],
 ending:[['Narrator','The giant machine falls silent. Inside is a shining piece of the Mega Core.'],['Zero','A copy of your own robot... the King really did build it from stolen data. But a copy can never beat the real thing.'],['Bolt','WE DID IT!'],['Gear','Official measurement: you are the BEST ROBOT MASTER IN THE WORLD.'],['Narrator','THE END... or maybe just the beginning. The whole world is yours to explore, Master.']]};
function showScene(lines,done){S.paused=true;let i=0;const draw=()=>{const l=lines[i];$('stp').innerHTML=`<div class="card"><h2>${l[0]}</h2><p style="font-size:1rem;line-height:1.4">${l[1]}</p><button data-next="1">${i<lines.length-1?'Next':'OK'}</button></div>`};
 S.sceneNext=()=>{i++;if(i>=lines.length){$('stp').classList.add('hidden');S.paused=false;S.sceneNext=null;if(done)done()}else draw()};$('stp').classList.remove('hidden');draw()}
function openJournal(){S.paused=true;const g=S.sg;$('stp').classList.remove('hidden');$('stp').innerHTML=`<div class="card"><h2>Journal</h2><p><b>Quest:</b> ${questText()}</p><p><b>Memories found:</b> ${g.mem.length}/${MEMS.length} (each one is told by someone different)</p>`+MEMS.map((m,k)=>g.mem.includes(k)?`<button data-mem="${k}">${m[0]}</button>`:`<button disabled style="background:#374151">??? (not found yet)</button>`).join('')+`<button data-jclose="1">Close</button></div>`}
function toggleJournal(){if(!S.play||S.world!='adventure'||S.sceneNext)return;if($('stp').classList.contains('hidden')){if(S.paused)return;openJournal()}else if($('stp').querySelector('[data-jclose]')){S.paused=false;$('stp').classList.add('hidden')}}
$('stp').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.next&&S.sceneNext)S.sceneNext();else if(b.dataset.mem!=null){const k=+b.dataset.mem;showScene([[MEMS[k][0],MEMS[k][1]]],openJournal)}else if(b.dataset.jclose){S.paused=false;$('stp').classList.add('hidden')}};
$('jrBtn').onclick=toggleJournal;
const compass=a=>['east','south-east','south','south-west','west','north-west','north','north-east'][Math.round(((a*180/Math.PI+360)%360)/45)%8];
function landPos(a,r){for(let i=0;i<30;i++){const x=Math.cos(a)*r,z=Math.sin(a)*r,h=H(x,z);if(h>1.2&&h<11)return[x,z];r+=4}return[Math.cos(a)*r,Math.sin(a)*r]}
// where the story things are hidden (new places every game)
function makePOIs(){const P=[];
 for(let k=0;k<4;k++){let x,z;for(let j=0;j<14;j++){[x,z]=landPos(.4+k*1.57+j*.35,46+k*5);if(Math.hypot(x,z)<72&&H(x,z)>1.2)break}P.push({id:'part'+k,type:'part',k,x,z})}
 {const[x,z]=landPos(Math.random()*6.28,150);P.push({id:'wreck',type:'wreck',x,z})}
 MEMS.forEach((m,k)=>{const[x,z]=landPos(k*.9+Math.random()*.3,62+k*26);P.push({id:'mem'+k,type:'mem',k,x,z})});
 {const a=Math.random()*6.28,[x,z]=landPos(a,230);P.push({id:'boss',type:'boss',x,z});S.bossDir=compass(a)}
 return P}
function buildPOI(p,grp,key){if(p.type=='boss')return;const m=new THREE.Group(),h=H(p.x,p.z);m.position.set(p.x,h+1.4,p.z);
 const beamCol=p.type=='part'?PARTC[p.k]:p.type=='mem'?0x93c5fd:0xfacc15;
 if(p.type=='part'){const c=PARTC[p.k];m.add(new THREE.Mesh(BX(.9,.9,.9),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.7})));const r=new THREE.Mesh(new THREE.TorusGeometry(.9,.06,6,20),BM(0xffffff));r.rotation.x=1.2;m.add(r)}
 else if(p.type=='mem')m.add(new THREE.Mesh(new THREE.OctahedronGeometry(.9),BM(0x93c5fd)));
 else{const w=mech({...mk('#6b7280'),style:'robot',legs:'quad',torso:'juggernaut',armor:'spiked'},'#6b7280',1);w.rotation.z=.45;w.position.y=-1.7;m.add(w);const sm=new THREE.Mesh(CO(.8,3,6),new THREE.MeshBasicMaterial({color:0x6b7280,transparent:true,opacity:.4,fog:false}));sm.position.y=3;m.add(sm)}
 const beam=new THREE.Mesh(CY(.15,.15,p.type=='wreck'?18:10,6),new THREE.MeshBasicMaterial({color:beamCol,transparent:true,opacity:.35,fog:false}));beam.position.y=5;m.add(beam);
 grp.add(m);pickups.push({p,m,key,y0:h+1.4})}
function makeBlob(col){const g=new THREE.Group(),b=new THREE.Mesh(SP(1,16,12),new THREE.MeshStandardMaterial({color:col,roughness:.25,metalness:.05}));b.scale.set(1.2,.95,1.2);b.position.y=.95;g.add(b);
 const t=new THREE.Group();t.position.y=1.0;g.add(t);[-.35,.35].forEach(x=>{const e=new THREE.Mesh(SP(.22,8,6),BM(0xffffff));e.position.set(x,.25,1.0);t.add(e);const q=new THREE.Mesh(SP(.1,6,5),BM(0x111827));q.position.set(x,.25,1.2);t.add(q)});
 const mo=new THREE.Mesh(BX(.5,.07,.05),BM(0x111827));mo.position.set(0,-.1,1.15);t.add(mo);g.userData.t=t;g.userData.walk=[];return g}
function becomeBlob(b){const old=b.m,m=makeBlob(0x4ade80);m.position.copy(old.position);m.rotation.y=old.rotation.y;arena.remove(old);old.traverse(o=>{if(o.userData.baked)o.geometry.dispose()});
 const sh=new THREE.Mesh(SP(2.6,14,12),new THREE.MeshBasicMaterial({color:0xa855f7,transparent:true,opacity:.35}));sh.position.y=1.5;sh.visible=false;m.add(sh);arena.add(m);b.m=m;b.sh=sh;b.blob=true;b.max=b.hp=70}
function becomeRobot(b){b.blob=false;b.m.scale.set(1,1,1);applyLoadout(b);b.hp=b.max}
const FRIENDS={bolt:{n:'Bolt',st:'car',k:'nascar',mz:'laser',col:'#f97316'},gear:{n:'Gear',st:'human',k:'knight',mz:'plasma',col:'#2dd4bf'}};
function spawnFriend(id){const f=FRIENDS[id],pb=bots.find(b=>b.pl==1),c=rndCfg('blue');c.style=f.st;c.kind=f.k;c.muzzle=f.mz;c.color=f.col;c.ability='shield';c.barrels=2;const a=Math.random()*6.28;
 spawn(f.n,'blue',0,c,pb.m.position.x+Math.cos(a)*6,pb.m.position.z+Math.sin(a)*6);const e=bots[bots.length-1];e.ally=true;e.isMini=true;e.friend=id;e.lvl=1;e.xp=0;e.bscale=e.m.scale.x;e.fname=f.n;e.m.position.y=H(e.m.position.x,e.m.position.z);e.max=e.hp=Math.round(e.max*1.4);toast(f.n+' joined the fight!')}
function spawnBoss(p){const c=JSON.parse(JSON.stringify(S.p[0]));c.color='#7f1d1d';spawn('MIRROR MECH','red',0,c,p.x,p.z);const e=bots[bots.length-1];e.home={x:p.x,z:p.z};e.wph=0;e.chunk=Math.floor(p.x/CH)+','+Math.floor(p.z/CH);e.m.scale.multiplyScalar(2.2);e.rad=5;e.max=e.hp=Math.round(e.max*7);e.ud=1.25;e.m.position.y=H(p.x,p.z);S.bossBot=e;toast('A giant machine rumbles awake nearby...')}
function questText(){const g=S.sg,n=g.parts.filter(x=>x).length;
 if(n<4)return`Find the 4 robot parts near home base (${n}/4)`;
 if(g.wreck==0)return'Explore the world and find the busted robot';
 if(g.wreck==1)return'Carry the busted robot back to Gizmo at home base';
 if(g.camps<3)return`Master Trials: clear enemy camps (${g.camps}/3) with Bolt and Gear`;
 if(!g.boss)return'Find the giant machine that woke up. It is far to the '+S.bossDir;
 return'You are the best robot master in the world! Explore freely.'}
function storyTick(dt,now,pb){const g=S.sg,p=pb.m.position;pb.carry=g.wreck==1;
 if(pb.blob)pb.m.scale.y=1+Math.sin(now*.01)*.07;
 pickups.forEach(q=>{q.m.rotation.y+=dt*1.5;if(q.p.type!='wreck')q.m.position.y=q.y0+Math.sin(now*.003)*.3;
  const d=Math.hypot(q.p.x-p.x,q.p.z-p.z);if(q.p.done||d>(q.p.type=='wreck'?4.6:3.8))return;
  if(q.p.type=='part'){q.p.done=1;g.parts[q.p.k]=1;q.m.visible=false;beep(500,1200,.3,.12,'sine');boom(q.p.x,q.p.z,PARTC[q.p.k],12);const n=g.parts.filter(x=>x).length;
   if(n<4)toast('Found robot '+PARTN[q.p.k]+'! ('+n+'/4)');else showScene(SC.built,()=>{becomeRobot(pb);boom(p.x,p.z,0xfacc15,30);saveGame()});saveGame()}
  else if(q.p.type=='mem'){q.p.done=1;g.mem.push(q.p.k);q.m.visible=false;beep(700,1400,.3,.1,'sine');showScene([[MEMS[q.p.k][0],MEMS[q.p.k][1]]],()=>toast('Memory saved in your Journal (J): '+g.mem.length+'/'+MEMS.length));saveGame()}
  else if(q.p.type=='wreck'){if(pb.blob){S.tw=S.tw||0;if(now-S.tw>3000){S.tw=now;toast('You need a robot body first! Find the 4 parts.')}return}q.p.done=1;g.wreck=1;q.m.visible=false;showScene(SC.wreck);saveGame()}});
 if(g.wreck==1&&!pb.blob){const n=npcs.find(n=>n.type=='base');if(n&&Math.hypot(n.x-p.x,n.z-p.z)<9){g.wreck=2;pb.carry=false;showScene(SC.delivered,()=>{n.grp.remove(n.m);n.m=n.mkm();n.m.position.set(n.x,H(n.x,n.z),n.z);n.grp.add(n.m);boom(n.x,n.z,0x60a5fa,30);saveGame()})}}
 if(g.wreck>=2)['bolt','gear'].forEach(id=>{if(!bots.some(b=>b.friend==id&&b.hp>0)){S.fcd[id]=(S.fcd[id]||0)-dt;if(S.fcd[id]<=0){spawnFriend(id);S.fcd[id]=15}}});
 const bp=S.pois.find(q=>q.type=='boss');if(g.camps>=3&&!g.boss&&bp&&(!S.bossBot||!bots.includes(S.bossBot))&&chunks.has(Math.floor(bp.x/CH)+','+Math.floor(bp.z/CH)))spawnBoss(bp);
 if(S.bossBot&&S.bossBot.hp<=0&&!g.boss){g.boss=1;addItem(WEAPONS[Math.random()*WEAPONS.length|0][0],2);S.scrap+=150;saveGame();showScene(SC.ending)}}
