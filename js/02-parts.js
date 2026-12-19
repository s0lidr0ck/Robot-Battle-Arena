// PARTS TABLE: robot parts, weight/power costs, weapon numbers, stats(). Change numbers here to rebalance.
// ===== PARTS TABLE: [name, weight cost, power cost] — change numbers here to rebalance! =====
const P={
 legs:{biped:['Biped',15,0],treads:['Treads',28,0],quad:['Spider',20,0],hover:['Hover',12,8]},
 torso:{scout:['Scout',12,0],assault:['Assault',22,0],juggernaut:['Heavy',35,0]},
 armor:{standard:['Alloy',8,0],reactive:['Shield',16,15],spiked:['Spiked',18,0]},
 core:{balanced:['Standard',10,0],overclock:['Overclock',15,0],capacitor:['Capacitor',18,0]},
 muzzle:{laser:['Laser',0,15],plasma:['Plasma',0,25],shotgun:['Scatter',0,22],arc:['Arc coil',0,28],homing:['Homing',0,30]},
 barrels:{1:['Single',0,0],2:['Twin',8,14],4:['Quad',16,28]},
 ability:{none:['None',0,0],shield:['Aegis dome',0,10],dash:['Jet dash',0,8],emp:['EMP blast',0,14],repair:['Nanobots',0,12]},
 head:{none:['Plain',0,0],antenna:['Antenna',0,0],visor:['Visor',0,0],horns:['Horns',0,0]},
 style:{robot:['Robot'],human:['Human'],dino:['Dinosaur'],car:['Vehicle'],animal:['Animal']}};
const GROUPS=[['look','style','Body style (looks only)'],['body','legs','Locomotion stats (non-robot styles use their own legs or wheels)'],['body','torso','Torso'],['body','armor','Armor'],['adv','core','Reactor core'],['body','ability','Special ability (E key, 8 second recharge)'],['look','head','Head style (robot style only)'],['wep','muzzle','Weapon type'],['wep','barrels','Barrels']];
// muzzle: [damage, cooldown seconds, projectile speed]  (homing cooldown 2.2 = 1/4 of the old 0.55)
const MZ={laser:[13,.22,62],plasma:[34,.65,38],shotgun:[9,.55,44],arc:[20,.48,52],homing:[36,2.2,32]};
const LEG={biped:[2,0],treads:[-2.5,45],quad:[.5,20],hover:[5.5,-15]},TOR={scout:[3,10],assault:[0,50],juggernaut:[-3,110]};
const mk=c=>({legs:'biped',torso:'assault',armor:'standard',core:'balanced',muzzle:'laser',barrels:1,length:50,caliber:50,tuning:30,ability:'dash',mount:'front',tctl:'manual',mini:'yes',mtg:'closest',mw:'laser',mn:1,msz:100,mr:100,mpx:0,mpz:-60,style:'robot',head:'antenna',trim:'#1e293b',glow:'#38bdf8',color:c});
const S={p:[mk('#38bdf8'),mk('#f59e0b')],e:0,mode:1,mp:'solo',ai:'normal',aimMode:'auto',world:'arena',story:'on',paused:false,view:'normal',cy:0,ctl:'keys',stick:'off',side:'left',tap:'off',tgt:null,play:false,zoom:0};
function stats(c){
 let w=0,p=0;['legs','torso','armor','core','muzzle','barrels','ability'].forEach(k=>{const a=P[k][c[k]];w+=a[1];p+=a[2]});
 w+=Math.round(c.length*.12)+Math.round(c.caliber*.12);p+=Math.round(c.tuning*.3);
 let sp=14+LEG[c.legs][0]+TOR[c.torso][0],hp=100+LEG[c.legs][1]+TOR[c.torso][1],rof=1,dm=1,spike=0;if(c.style=='car'&&c.kind=='tank'){hp+=90;sp-=1.5;if(c.mini!='no'){const sf=(c.msz||100)/100,rf=(c.mr||100)/100,nb=c.mn||1;w+=Math.round(8+sf*8+(nb-1)*5);p+=Math.max(2,Math.round((P.muzzle[c.mw||'laser']||[0,0,15])[2]*.5+(nb-1)*4+(rf-1)*10))}}
 if(c.armor=='standard')hp+=15;if(c.armor=='reactive')hp+=50;if(c.armor=='spiked'){hp+=25;spike=28}
 if(c.core=='overclock'){rof=1.25;sp+=1.5}if(c.core=='capacitor')dm=1.25;
 const m=MZ[c.muzzle],cal=.65+c.caliber/100*.85,tun=1+c.tuning/100*.45;
 return{w,p,hp,sp:Math.max(6,sp),dmg:Math.round(m[0]*cal*tun*dm),cd:m[1]*cal/(rof*(1+c.tuning/100*.25)),ps:m[2]*(.75+c.length/100*.55),spike};
}
