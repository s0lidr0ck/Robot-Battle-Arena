// Shooting, damage, form powers (Q), abilities (E), melee, game over
// ===== COMBAT =====
const alive=t=>bots.filter(b=>b.hp>0&&b.team==t);
function nearest(x,z,team){let best=null,bd=1e9;bots.forEach(o=>{if(o.hp>0&&o.team!=team){const d=Math.hypot(o.m.position.x-x,o.m.position.z-z);if(d<bd){bd=d;best=o}}});return best}
function boom(x,z,col,n=8){beep(110,25,.35,.15);for(let i=0;i<n;i++){const p=new THREE.Mesh(PG,mat(col));p.position.set(x,GY(x,z)+1.4,z);arena.add(p);const a=Math.random()*6.28,sp=4+Math.random()*12;parts.push({p,vx:Math.cos(a)*sp,vy:4+Math.random()*8,vz:Math.sin(a)*sp,l:.5})}}
function fire(b){
 if(b.blob||b.ft>0)return;b.ft=b.s.cd/(b.bu>0?b.br:1);if(b.c.style=='human'&&b.c.kind=='knight'){melee(b);return}const mz=b.c.muzzle,sn=SND[mz],dn=b.c.style=='dino',cp=b.c.kind=='compy',cr=b.c.style=='car'&&b.c.kind!='tank',tk=b.c.style=='car'&&b.c.kind=='tank',fw=dn?(cp?1.7:2.3):tk?5.5+({top:-1.2,rear:-2.4}[b.c.mount]||0):cr?2.4:1.8,hy=dn?(cp?2.1:2.5):tk?2.8:cr?({car:2.35,truck:2.15,nascar:1.8,rocket:2.4}[b.c.kind]||2.2):1.5;beep(sn[0],sn[1],sn[2],.08,'sawtooth');
 const n=b.c.barrels,col={plasma:0x38bdf8,arc:0xc084fc,homing:0xfbbf24,shotgun:0xf97316}[mz]||0x4ade80;
 for(let i=0;i<n;i++){const lat=n==1?0:(i/(n-1)-.5)*1.1;
  for(let k=0;k<(mz=='shotgun'?4:1);k++){
   const a=b.aim+(mz=='shotgun'?(Math.random()-.5)*.42:0),m=new THREE.Mesh(SG,mat(col));m.scale.setScalar(mz=='plasma'?.42:.24);
   m.position.set(b.m.position.x+Math.cos(a)*lat+Math.sin(a)*fw,hy,b.m.position.z-Math.sin(a)*lat+Math.cos(a)*fw);arena.add(m);
   shots.push({m,yo:hy,own:b,team:b.team,type:mz,dmg:b.s.dmg*(b.bu>0?b.bd:1)*(b.wm||1)*(b.ud||1),sp:b.s.ps,vx:Math.sin(a)*b.s.ps,vz:Math.cos(a)*b.s.ps,life:mz=='shotgun'?.45:mz=='homing'?3.2:1.6})}}
}
function hurt(o,d){if(o.inv>0)return;if(o.dr>0)d*=.5;o.hp-=d;o.alert=true}
// ===== FORM POWERS: every body form has its own special move (Q key, 10 second recharge) =====
const POW={robot:['Overdrive','Shoot twice as fast for 5 seconds'],soldier:['Grenade','Lobs a grenade that explodes'],knight:['Whirlwind','Spin your sword and hit everyone around you'],astronaut:['Jetpack leap','Leap far forward and take no damage while flying'],
 trex:['Mighty roar','Hurts and stuns everything nearby'],trike:['Horn charge','Charge forward goring anything in the way'],stego:['Spike storm','Fires spikes in every direction'],compy:['Frenzy','Run and shoot much faster for 5 seconds'],
 car:['Nitro','Double speed for 3 seconds'],truck:['Mini mech','Launch the little mech from the truck bed to fight with you. Press again to call it back'],tank:['Mini turret switch','Raise or retract your mini turret. It aims and shoots by itself'],nascar:['Pit boost','Heal a quarter of your health and speed off'],rocket:['Missile barrage','Launches six homing missiles'],
 wolf:['Pack howl','Run faster and hit harder for 6 seconds'],elephant:['Stomp','A shockwave that hurts and shoves enemies'],lion:['Pounce','Leap at your enemy and strike hard']};
const POWCD={tank:12,knight:9};
function area(b,rad,dmg,stun,push,col=0xfbbf24){const p=b.m.position;boom(p.x,p.z,col,20);bots.forEach(o=>{if(o.hp<=0||o.team==b.team)return;const dx=o.m.position.x-p.x,dz=o.m.position.z-p.z,d=Math.hypot(dx,dz);if(d>rad||o.sa>0)return;hurt(o,dmg);if(stun)o.st=Math.max(o.st,stun);if(push&&d>.01){o.vx+=dx/d*push;o.vz+=dz/d*push}})}
function explode(s,x,z){boom(x,z,0xf97316,22);bots.forEach(o=>{if(o.hp<=0||o.team==s.team||o.sa>0)return;if(Math.hypot(o.m.position.x-x,o.m.position.z-z)<s.aoe)hurt(o,Math.round(s.dmg*.6))})}
function chargeHit(b,dt){const p=b.m.position,rr=(b.rad||1.9)+2.2;bots.forEach(o=>{if(o.hp<=0||o.team==b.team)return;const dx=o.m.position.x-p.x,dz=o.m.position.z-p.z,d=Math.hypot(dx,dz);if(d<rr){hurt(o,b.cd*dt);if(d>.01){o.vx+=dx/d*40*dt;o.vz+=dz/d*40*dt}if(Math.random()<.2)boom(o.m.position.x,o.m.position.z,0xfef08a,3)}})}
function pew(b,ang,type,dmg,o={}){const p=b.m.position,col=o.col||({plasma:0x38bdf8,arc:0xc084fc,homing:0xfbbf24,shotgun:0xf97316}[type]||0x4ade80),m=new THREE.Mesh(SG,mat(col)),sp=o.speed||(type=='homing'?32:48),yo=o.y||1.8;
 m.scale.setScalar(o.big||(type=='plasma'?.42:.24));m.position.set(o.x!=null?o.x:p.x+Math.sin(ang)*2.2,p.y+yo,o.z!=null?o.z:p.z+Math.cos(ang)*2.2);arena.add(m);
 shots.push({m,yo,own:b,team:b.team,type,dmg,sp,vx:Math.sin(ang)*sp,vz:Math.cos(ang)*sp,life:o.life||(type=='homing'?3.2:1.6),aoe:o.aoe})}
// the mini turret picks its target by the rule you chose in the forge
function miniTarget(b){const mode=b.c.mtg||'closest',p=b.m.position;let best=null,bv=1e9;bots.forEach(o=>{if(o.hp<=0||o.team==b.team)return;const d=Math.hypot(o.m.position.x-p.x,o.m.position.z-p.z);if(d>55)return;const v=mode=='weakest'?o.hp:mode=='strongest'?-o.hp:d;if(v<bv){bv=v;best=o}});return best}
function miniStats(c){const mz=c.mw||'laser',m=MZ[mz],sf=(c.msz||100)/100,rf=(c.mr||100)/100;return{type:mz,n:c.mn||1,dmg:Math.max(3,Math.round(m[0]*.8*sf)),cd:m[1]*1.5*sf/rf,spd:m[2]*.9}}
function miniFire(b){const m=miniStats(b.c),p=b.m.position,sf=(b.c.msz||100)/100,a=b.aim,xp=(b.c.mpx||0)*.009,zp=(b.c.mpz==null?-60:b.c.mpz)*.016,wx=(xp*Math.cos(a)+zp*Math.sin(a))*1.4,wz=(-xp*Math.sin(a)+zp*Math.cos(a))*1.4;
 b.rt=m.cd;beep(700,300,.08,.05,'square');
 for(let k=0;k<m.n;k++)pew(b,b.ra+(k-(m.n-1)/2)*.12,m.type,m.dmg,{x:p.x+wx+Math.sin(b.ra)*1.6,z:p.z+wz+Math.cos(b.ra)*1.6,y:3.2,speed:m.spd,life:m.type=='shotgun'?.5:null,big:m.type=='plasma'?.3*Math.max(.7,sf):.2})}
function power(b){if(b.blob)return;const key=b.c.style=='robot'?'robot':b.c.kind;
 if(key=='truck'&&b.c.style=='car'){if(b.hp<=0)return;
  if(b.mm&&b.mm.hp>0){if(!b.pl)return;arena.remove(b.mm.m);bots=bots.filter(q=>q!==b.mm);b.mm=null;beep(500,250,.2,.1,'triangle');if(b.pl)toast('Mini mech is back in the truck');return}
  if(b.mmCd>0){if(b.pl)toast('Mini mech is being repaired...');return}
  const p=b.m.position,ry=b.m.rotation.y,mc={legs:'biped',torso:'scout',armor:'standard',core:'balanced',muzzle:'laser',barrels:1,length:45,caliber:40,tuning:20,ability:'dash',style:'robot',kind:'',head:'antenna',trim:'#1e293b',glow:'#4ade80',color:b.c.color,mini:'no'};
  spawn('Mini mech',b.team,0,mc,p.x-Math.sin(ry)*3.4,p.z-Math.cos(ry)*3.4);const e=bots[bots.length-1];e.ally=true;e.isMini=true;e.owner=b;e.lvl=1;e.xp=0;e.fname='Mini mech';e.m.scale.setScalar(.55);e.bscale=.55;e.rad=1.2;e.max=e.hp=Math.round(e.max*.7);e.m.position.y=GY(e.m.position.x,e.m.position.z);b.mm=e;
  boom(e.m.position.x,e.m.position.z,0x4ade80,16);beep(300,900,.25,.12,'triangle');if(b.pl)toast('Mini mech launched! Press again to recall it.');return}
 if(key=='tank'&&b.c.style=='car'){if(b.hp>0&&b.c.mini!='no'){b.roof=b.roof>0?0:1;beep(300,b.roof>0?800:200,.2,.1,'triangle');if(b.pl)toast(b.roof>0?'Mini turret raised: it shoots by itself':'Mini turret retracted')}return}if(b.pk>0||b.hp<=0||!POW[key])return;b.pk=POWCD[key]||10;beep(200,700,.35,.14,'triangle');const p=b.m.position,sx=Math.sin(b.aim),cz=Math.cos(b.aim);
 const buff=(t,sp,rof,dm)=>{b.bu=t;b.bs=sp;b.br=rof;b.bd=dm;boom(p.x,p.z,0x4ade80,10)};
 if(key=='robot')buff(5,1,2,1);
 else if(key=='soldier')pew(b,b.aim,'plasma',Math.round(b.s.dmg*2.2)+20,{aoe:7,life:1.1,speed:34,col:0x4ade80,big:.55});
 else if(key=='knight'){b.sw=.4;area(b,8,Math.round(b.s.dmg*b.c.barrels*1.8),0,12,0xfef08a)}
 else if(key=='astronaut'){b.inv=.8;b.vx+=sx*48;b.vz+=cz*48;boom(p.x,p.z,0x93c5fd,14)}
 else if(key=='trex')area(b,15,15,2,6,0xef4444);
 else if(key=='trike'){b.chg=1.2;b.cd=70}
 else if(key=='stego'){for(let i=0;i<10;i++)pew(b,i*.628,'laser',Math.round(b.s.dmg*.9)+6,{col:0xfef08a})}
 else if(key=='compy')buff(5,1.8,1.6,1);
 else if(key=='car')buff(3,2.1,1,1);
 else if(key=='truck'){b.dr=5;boom(p.x,p.z,0x94a3b8,10)}
 else if(key=='tank')b.roof=8;
 else if(key=='nascar'){b.hp=Math.min(b.max,b.hp+b.max*.25);buff(2.5,1.9,1,1)}
 else if(key=='rocket'){for(let i=0;i<6;i++)pew(b,b.aim+(i-2.5)*.22,'homing',Math.round(b.s.dmg*.8)+8)}
 else if(key=='wolf')buff(6,1.45,1.2,1.3);
 else if(key=='elephant')area(b,13,30,.9,16,0xa16207);
 else if(key=='lion'){b.chg=.7;b.cd=95;b.vx+=sx*30;b.vz+=cz*30}}
// the knight swings his sword: hits everything close in front of him
function melee(b){b.sw=.25;beep(300,90,.15,.14,'square');const p=b.m.position,rng=4.5+b.c.length*.03,dm=Math.round(b.s.dmg*b.c.barrels*1.4*(b.wm||1)*(b.ud||1));
 bots.forEach(o=>{if(o.hp<=0||o.team==b.team)return;const dx=o.m.position.x-p.x,dz=o.m.position.z-p.z;if(Math.hypot(dx,dz)>rng)return;let d=Math.atan2(dx,dz)-b.aim;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;
  if(Math.abs(d)<1.1){if(o.sa>0)boom(o.m.position.x,o.m.position.z,0xa855f7,4);else{hurt(o,dm);o.vx+=dx*.6;o.vz+=dz*.6;boom(o.m.position.x,o.m.position.z,0xfef08a,8)}}});
 crates.forEach(q=>{if(q.hp>0&&Math.hypot(q.x-p.x,q.z-p.z)<rng+1.5){q.hp-=dm;if(q.hp<=0){arena.remove(q.m);boom(q.x,q.z,0x94a3b8,10)}}})}
// ===== SPECIAL ABILITIES (8 second recharge) =====
function skill(b){if(b.blob||b.sk>0||b.hp<=0||b.c.ability=='none')return;b.sk=8;beep(350,1100,.3,.12,'sine');const a=b.c.ability,p=b.m.position;
 if(a=='shield'){b.sa=3;b.sh.visible=true}
 else if(a=='dash'){b.bt=.65;b.vx+=Math.sin(b.aim)*32;b.vz+=Math.cos(b.aim)*32;boom(p.x,p.z,0x38bdf8,8)}
 else if(a=='emp'){boom(p.x,p.z,0xa855f7,20);bots.forEach(o=>{if(o.hp>0&&o.team!=b.team&&Math.hypot(o.m.position.x-p.x,o.m.position.z-p.z)<13){hurt(o,28);o.st=2.2}})}
 else if(a=='repair'){b.hp=Math.min(b.max,b.hp+b.max*.3);boom(p.x,p.z,0x4ade80,10)}}
function end(win){S.play=false;$('cock').classList.add('hidden');$('end').classList.remove('hidden');$('tch').classList.add('hidden');
 const v=S.mp=='versus';$('et').textContent=win=='blue'?(v?'Player 1 wins!':'Victory!'):(v?'Player 2 wins!':'Defeat!');$('et').style.color=win=='blue'?'#38bdf8':'#f87171';
 $('es').textContent=win=='blue'?'All red robots destroyed.':'Blue team was destroyed.'}
