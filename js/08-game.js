// Spawning robots, start(), back to forge, camera views
function rndCfg(team){const pk=a=>a[Math.random()*a.length|0];return{legs:pk(['biped','treads','quad','hover']),torso:pk(['scout','assault','juggernaut']),armor:pk(['standard','reactive','spiked']),core:'balanced',muzzle:pk(['laser','plasma','shotgun','arc','homing']),barrels:Math.random()>.65?2:1,style:pk(['robot','human','dino','car','animal']),ability:pk(['shield','dash','emp','repair']),head:pk(['none','antenna','visor','horns']),length:45,caliber:50,tuning:20,color:team=='blue'?'#38bdf8':'#ef4444'}}
function spawn(name,team,pl,c,x,z){const kk=KINDS[c.style];if(kk&&!kk[c.kind])c.kind=Object.keys(kk)[Math.random()*Object.keys(kk).length|0];const s=stats(c),m=mech(c,pl?c.color:(team=='blue'?'#0284c7':'#dc2626'));m.position.set(x,0,z);const sh=new THREE.Mesh(SP(2.6,14,12),new THREE.MeshBasicMaterial({color:0xa855f7,transparent:true,opacity:.35}));sh.position.y=1.5;sh.visible=false;m.add(sh);m.traverse(o=>{if(o.isMesh)o.castShadow=true});arena.add(m);bots.push({name,team,pl,c,s,m,hp:s.hp,max:s.hp,ft:0,bt:0,sk:0,sa:0,st:0,sw:0,pk:0,bu:0,bs:1,br:1,bd:1,inv:0,dr:0,chg:0,cd:0,roof:0,rt:0,ra:null,rad:(c.style=='car'&&c.kind=='tank')?2.9:1.9,sh,aim:team=='blue'?0:Math.PI,vx:0,vz:0})}
function start(){
 $('cock').classList.toggle('hidden',S.view!='cockpit');S.cy=0;$('arenaSb').classList.toggle('hidden',S.world=='adventure');S.storyOn=S.world=='adventure'&&S.story!='off';$('adv').classList.toggle('hidden',S.world!='adventure');$('jrBtn').classList.toggle('hidden',!S.storyOn);$('invBtn').classList.toggle('hidden',S.world!='adventure');dl.castShadow=S.world=='adventure'&&SHADOWS;if(S.world!='adventure'){dl.position.set(25,45,25);dl.target.position.set(0,0,0)}
 S.aimMode='auto';S.stick=S.ctl.startsWith('stick')?'on':'off';S.side=S.ctl=='stickR'?'right':'left';S.tap=S.ctl=='tap'?'on':'off';
 bots.forEach(b=>b.m.traverse(o=>{if(o.userData.baked)o.geometry.dispose()}));
 S.play=true;S.zoom=0;$('forge').classList.add('hidden');$('end').classList.add('hidden');$('hud').classList.remove('hidden');
 $('tch').classList.toggle('hidden',!('ontouchstart' in window||S.stick=='on'||S.tap=='on'));
 $('tch').classList.toggle('flip',S.side=='right');$('joy').classList.toggle('hidden',S.tap=='on');S.tgt=null;
 bots=[];shots=[];parts=[];if(S.world=='adventure'){startAdv();return}build();arena.visible=true;
 const n=S.mode,row=(i,k)=>(i-(k-1)/2)*10;let b=1,r=0;
 spawn('P1','blue',1,S.p[0],-SX,0);
 if(S.mp=='coop'){spawn('P2','blue',2,S.p[1],-SX,10);b=2}else if(S.mp=='versus'){spawn('P2','red',2,S.p[1],SX,0);r=1}
 for(let i=b;i<n;i++)spawn('Blue AI','blue',0,rndCfg('blue'),-SX,row(i,n));
 for(let i=r;i<n;i++)spawn('Red AI','red',0,rndCfg('red'),SX,row(i,n));
}
function toForge(){S.play=false;S.paused=false;$('shop').classList.add('hidden');$('tradeBtn').classList.add('hidden');$('orders').classList.add('hidden');$('invBtn').classList.add('hidden');$('invp').classList.add('hidden');$('quest').classList.add('hidden');$('jrBtn').classList.add('hidden');$('stp').classList.add('hidden');$('cock').classList.add('hidden');arena.visible=false;['hud','end','tch'].forEach(i=>$(i).classList.add('hidden'));$('forge').classList.remove('hidden');refresh()}
$('go').onclick=start;$('again').onclick=start;$('tof').onclick=toForge;$('back').onclick=toForge;
$('zi').onclick=()=>S.zoom=Math.max(-16,S.zoom-4);$('zo').onclick=()=>S.zoom=Math.min(24,S.zoom+4);
// camera views: Normal, Ground (low behind your robot), Cockpit (inside), Satellite (way up high)
const VIEWS=[['normal','Normal'],['chase','Ground'],['cockpit','Cockpit'],['sat','Satellite']];
function cycleView(){const i=(VIEWS.findIndex(v=>v[0]==S.view)+1)%VIEWS.length;S.view=VIEWS[i][0];shadowRange(S.view=='sat'?135:50);if(S.world=='adventure'&&sc.fog)sc.fog.density=S.view=='sat'?.0014:.0045;$('vw').textContent='View: '+VIEWS[i][1];$('cock').classList.toggle('hidden',S.view!='cockpit');if(S.view!='cockpit')bots.forEach(b=>{if(b.hp>0)b.m.visible=true})}
$('vw').onclick=cycleView;
