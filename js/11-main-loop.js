// The main loop that runs every frame (movement, AI, shots, camera, HUD). Loads last.
let last=performance.now(),lastHud=0;
function loop(now){
 requestAnimationFrame(loop);sky.position.copy(cam.position);const dt=Math.min(.05,(now-last)/1000);last=now;
 if(!S.play){if(!$('forge').classList.contains('hidden')){if(pm&&!drag)pm.rotation.y+=dt*spin;if(pm)(pm.userData.walk||[]).forEach(w=>{if(w.tread){w.off+=dt*6;placeTread(w)}else if(w.roofgun)w.o.position.y=w.dn+(Math.sin(now*.003)+1)*(w.up-w.dn)/2;else if(w.flame)w.o.scale.z=.75+.35*Math.sin(now*.05);else if(w.sword)w.o.rotation.x=.9+Math.sin(now*.004)*.5;else if(w.wheel)w.o.rotation.x+=dt*6;else w.o.rotation.x=Math.sin(now*.006+w.p)*.5});pr.render(ps,pc)}else R.render(sc,cam);return}
 if(S.paused){R.render(sc,cam);return}
 const aim=S.ai=='easy'?.55:S.ai=='hard'?1.25:.9;
 mark.visible=!!(S.tgt&&S.tap=='on');if(S.tgt)mark.position.set(S.tgt.x,.15,S.tgt.z);
 let lon=false;if(laser){laser.userData.t+=dt;laser.rotation.y+=dt*.85;lon=Math.sin(laser.userData.t*2.5)>-.2;laser.visible=lon}
 bots.forEach(b=>{
  if(b.hp<=0)return;b.ft-=dt;b.bt-=dt;if(b.mm&&b.mm.hp<=0){b.mm=null;b.mmCd=12}b.mmCd-=dt;b.sk-=dt;b.st-=dt;b.pk-=dt;b.bu-=dt;b.inv-=dt;b.dr-=dt;if(b.sw>0)b.sw-=dt;if(b.sa>0){b.sa-=dt;if(b.sa<=0)b.sh.visible=false}
  let mx=0,mz=0,wf=false;const p=b.m.position,ox=p.x,oz=p.z,man=b.c.style=='car'&&b.c.kind=='tank'&&b.c.tctl=='manual';
  if(b.pl==1){if(K.KeyW)mz--;if(K.KeyS)mz++;if(K.KeyA)mx--;if(K.KeyD)mx++;
   const tj=Math.abs(T.dx)>.1||Math.abs(T.dz)>.1;if(tj){mx=T.dx;mz=T.dz}
   if(S.tap=='on'&&S.tgt){const dx=S.tgt.x-p.x,dz=S.tgt.z-p.z,d=Math.hypot(dx,dz);if(d<1.2)S.tgt=null;else if(!mx&&!mz){mx=dx/d;mz=dz/d}}
   if((S.view=='chase'||S.view=='cockpit')&&S.tap!='on'){const fx=Math.sin(S.cy),fz=Math.cos(S.cy),ix=mx,iz=mz;mx=fx*-iz-fz*ix;mz=fz*-iz+fx*ix}
   wf=K.Space||ms.d||T.f||man;
   if(!man&&(S.aimMode=='auto'||T.f||tj)){const n=nearest(p.x,p.z,b.team);if(n)b.aim=Math.atan2(n.m.position.x-p.x,n.m.position.z-p.z);else if(mx||mz)b.aim=Math.atan2(mx,mz)}
   else{RC.setFromCamera(V2.set(ms.x,ms.y),cam);if(RC.ray.intersectPlane(PL,V3))b.aim=Math.atan2(V3.x-p.x,V3.z-p.z)}}
  else if(b.pl==2){if(K.ArrowUp)mz--;if(K.ArrowDown)mz++;if(K.ArrowLeft)mx--;if(K.ArrowRight)mx++;wf=K.Enter||man;
   const n=nearest(p.x,p.z,b.team);if(n)b.aim=Math.atan2(n.m.position.x-p.x,n.m.position.z-p.z)}
  else{let n=nearest(p.x,p.z,b.team);if(b.ally){const q1=b.owner||bots.find(q=>q.pl==1),od=b.owner?'follow':(S.order||'follow');if(q1){
    const ax=q1.m.position.x-p.x,az=q1.m.position.z-p.z,ad=Math.hypot(ax,az),nd=n?Math.hypot(n.m.position.x-p.x,n.m.position.z-p.z):1e9;
    if(od=='stay'){if(!b.hold)b.hold={x:p.x,z:p.z};const hx=b.hold.x-p.x,hz=b.hold.z-p.z,hd=Math.hypot(hx,hz);b.far=false;if(!n||nd>42||hd>22){n=null;if(hd>3){mx=hx/hd;mz=hz/hd}}}
    else{b.hold=null;
     if(od=='attack'&&n){n.alert=true;b.far=nd>30}
     else if(!n||nd>42||ad>38){n=null;b.far=ad>20;b.farT=ad>35?(b.farT||0)+dt:0;if(b.farT>3.5){b.farT=0;const ta=Math.random()*6.28;p.x=q1.m.position.x+Math.cos(ta)*7;p.z=q1.m.position.z+Math.sin(ta)*7}if(ad>9){mx=ax/ad;mz=az/ad}}else{b.far=false;b.farT=0}}}}
   if(n){const dx=n.m.position.x-p.x,dz=n.m.position.z-p.z,d=Math.hypot(dx,dz);b.aim=Math.atan2(dx,dz);
   const ml=b.c.style=='human'&&b.c.kind=='knight';if(b.home&&!b.alert&&d<38)b.alert=true;
   if(b.home&&!b.alert){mx=Math.cos(now*.0007+b.wph)*.35;mz=Math.sin(now*.0006+b.wph)*.35}else if(d>(ml?3.5:16)){mx=dx/d;mz=dz/d}else if(d<(ml?0:9)){mx=-dx/d;mz=-dz/d}else{mx=Math.cos(now*.002+b.aim);mz=Math.sin(now*.002)}
   if((!b.home||b.alert)&&d<(ml?5.5:36)&&Math.random()<.08*aim)wf=true;if((!b.home||b.alert)&&d<14&&b.sk<=0&&Math.random()<.02)skill(b);if((!b.home||b.alert)&&d<40&&b.pk<=0&&Math.random()<.012)power(b)}}
  if(b.chg>0){b.chg-=dt;mx=Math.sin(b.aim);mz=Math.cos(b.aim);chargeHit(b,dt)}
  b.vx*=Math.pow(.05,dt);b.vz*=Math.pow(.05,dt);p.x+=b.vx*dt;p.z+=b.vz*dt;
  const l=Math.hypot(mx,mz);if(l>.05){const sp=b.s.sp*(b.bt>0?1.65:1)*(b.st>0?.35:1)*(b.bu>0?b.bs:1)*(b.chg>0?2.2:1)*(b.far?1.9:1)*(b.us||1)*(b.blob?.55:1)*(b.carry?.7:1)*(b.pl?1:aim);p.x+=mx/l*sp*dt;p.z+=mz/l*sp*dt;b.m.rotation.y=Math.atan2(mx,mz)}
  (b.m.userData.walk||[]).forEach(w=>{if(w.tread){if(l>.05){w.off+=dt*b.s.sp*(b.bt>0?1.65:1);placeTread(w)}}else if(w.roofgun){w.o.position.y+=((b.roof>0?w.up:w.dn)-w.o.position.y)*Math.min(1,dt*6);w.o.rotation.y=(b.roof>0&&b.ra!=null?b.ra:b.aim)-b.aim}else if(w.minimech)w.o.visible=!(b.mm&&b.mm.hp>0);else if(w.flame)w.o.scale.z=.75+.35*Math.sin(now*.05)+(l>.05?.3:0);else if(w.sword)w.o.rotation.x=b.sw>0?-.4+(1-b.sw/.25)*2.1:.9;else if(w.wheel)w.o.rotation.x+=l>.05?dt*b.s.sp*1.8:0;else w.o.rotation.x=l>.05?Math.sin(now*.012+w.p)*.6:w.o.rotation.x*.8});
  b.m.userData.t.rotation.y=b.aim-b.m.rotation.y;
  if(S.world!='adventure'){p.x=Math.max(-A+2.5,Math.min(A-2.5,p.x));p.z=Math.max(-A+2.5,Math.min(A-2.5,p.z))}
  crates.forEach(c=>{if(c.hp<=0)return;const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz);const rr=(c.r||2.6)+(b.rad?b.rad-.4:1.5);if(d<rr&&d>.01){p.x=c.x+dx/d*rr;p.z=c.z+dz/d*rr}});
  if(S.world=='adventure'){if(H(p.x,p.z)<WLV){p.x=ox;p.z=oz}p.y=H(p.x,p.z)}
  if(b.s.spike)bots.forEach(o=>{if(o.hp>0&&o.team!=b.team&&Math.hypot(o.m.position.x-p.x,o.m.position.z-p.z)<2.8)hurt(o,b.s.spike*dt)});
  haz.forEach(h=>{if(Math.hypot(p.x-h.x,p.z-h.z)<3.6){if(b.bt<=0&&b.pl)beep(300,900,.25,.1,'sine');b.bt=2}});
  if(lon){const a=laser.rotation.y,rx=p.x*Math.cos(a)-p.z*Math.sin(a),rz=p.x*Math.sin(a)+p.z*Math.cos(a);if(Math.abs(rx)<9.2&&Math.abs(rz)<1.3)hurt(b,35*dt)}
  if(b.c.style=='car'&&b.c.kind=='tank'&&b.c.mini!='no'){const n2=nearest(p.x,p.z,b.team),d2=n2?Math.hypot(n2.m.position.x-p.x,n2.m.position.z-p.z):1e9;if(!b.pl)b.roof=d2<50?1:0;
   if(b.roof>0){b.rt-=dt;const n3=miniTarget(b);if(n3){b.ra=Math.atan2(n3.m.position.x-p.x,n3.m.position.z-p.z);if(b.rt<=0&&b.st<=0)miniFire(b)}}}
  if(wf&&b.st<=0)fire(b);
 });
 for(let i=shots.length-1;i>=0;i--){const s=shots[i];s.life-=dt;
  if(s.type=='homing'){const t=nearest(s.m.position.x,s.m.position.z,s.team);if(t){let d=Math.atan2(t.m.position.x-s.m.position.x,t.m.position.z-s.m.position.z)-Math.atan2(s.vx,s.vz);while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;const na=Math.atan2(s.vx,s.vz)+Math.sign(d)*Math.min(Math.abs(d),3.2*dt);s.vx=Math.sin(na)*s.sp;s.vz=Math.cos(na)*s.sp}}
  s.m.position.x+=s.vx*dt;s.m.position.z+=s.vz*dt;let hit=false;const sx=s.m.position.x,sz=s.m.position.z;if(S.world=='adventure')s.m.position.y=H(sx,sz)+s.yo;
  for(const c of crates){if(c.hp>0&&Math.hypot(sx-c.x,sz-c.z)<(c.r||2.6)){c.hp-=s.dmg;if(c.hp<=0){arena.remove(c.m);boom(c.x,c.z,0x94a3b8,10)}hit=true;break}}
  if(!hit)for(const o of bots){if(o.hp>0&&o.team!=s.team&&Math.hypot(sx-o.m.position.x,sz-o.m.position.z)<(o.rad||1.9)){const sd=o.sa>0;if(sd)boom(sx,sz,0xa855f7,4);else{hurt(o,s.dmg);o.lastHit=s.own;o.vx+=s.vx/s.sp*4.5;o.vz+=s.vz/s.sp*4.5;boom(sx,sz,0x38bdf8,6)}
   if(s.type=='arc'&&!sd){let j=0;bots.forEach(q=>{if(q.hp>0&&q.team!=s.team&&q!==o&&j<2&&Math.hypot(q.m.position.x-o.m.position.x,q.m.position.z-o.m.position.z)<12){hurt(q,Math.round(s.dmg*.65));boom(q.m.position.x,q.m.position.z,0xc084fc,5);j++}})}
   hit=true;break}}
  if(hit||s.life<=0||(S.world!='adventure'&&(Math.abs(sx)>A||Math.abs(sz)>A))){if(s.aoe)explode(s,sx,sz);arena.remove(s.m);shots.splice(i,1)}}
 bots.forEach(b=>{if(b.hp<=0&&b.m.visible){b.m.visible=false;if(S.world=='adventure'&&b.team=='red')S.scrap+=4+(Math.random()*6|0);if(b.lastHit&&b.lastHit.ally)b.lastHit.xp=(b.lastHit.xp||0)+10;boom(b.m.position.x,b.m.position.z,b.team=='blue'?0x38bdf8:0xef4444,24)}});
 for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.l-=dt;q.vy-=22*dt;q.p.position.x+=q.vx*dt;q.p.position.y+=q.vy*dt;q.p.position.z+=q.vz*dt;q.p.scale.setScalar(Math.max(.01,q.l*2));if(q.l<=0){arena.remove(q.p);parts.splice(i,1)}}
 const pl=bots.filter(b=>b.pl&&b.hp>0);
 if(pl.length){const pb=pl.find(b=>b.pl==1)||pl[0],V=S.view;
  let dy=pb.aim-S.cy;while(dy>Math.PI)dy-=6.283;while(dy<-Math.PI)dy+=6.283;S.cy+=dy*Math.min(1,dt*7);
  if(V=='chase'||V=='cockpit'){const p=pb.m.position,fx=Math.sin(S.cy),fz=Math.cos(S.cy),g0=p.y;
   if(V=='chase'){const d=9+S.zoom*.35;cam.position.lerp(CT.set(p.x-fx*d,g0+4+S.zoom*.1,p.z-fz*d),.25);cam.lookAt(p.x+fx*12,g0+2,p.z+fz*12)}
   else{cam.position.set(p.x+fx*.4,g0+2.4,p.z+fz*.4);cam.lookAt(p.x+fx*30,g0+2,p.z+fz*30)}}
  else{let ax=0,az=0,ay=0;pl.forEach(b=>{ax+=b.m.position.x;az+=b.m.position.z;ay+=b.m.position.y});ax/=pl.length;az/=pl.length;ay/=pl.length;
   cam.position.lerp(V=='sat'?CT.set(ax,ay+105+S.zoom*3,az+68+S.zoom*2):CT.set(ax,ay+34+S.zoom,az+32+S.zoom*.9),.1);cam.lookAt(ax,ay,az)}
  if(S.world=='adventure'){const hh=H(cam.position.x,cam.position.z)+1.5;if(cam.position.y<hh)cam.position.y=hh}
  bots.forEach(b=>{if(b.pl==1&&b.hp>0)b.m.visible=V!='cockpit'})}
 const nb=alive('blue').length,nr=alive('red').length,tick=now-lastHud>120;if(tick){lastHud=now;$('nB').textContent=nb;$('nR').textContent=nr}
 if(tick)$('hp').innerHTML=bots.filter(b=>b.pl).map(b=>{const pc=Math.max(0,Math.round(b.hp/b.max*100));return`<div class="hc">${b.name} (${b.team}) ${Math.max(0,Math.ceil(b.hp))} HP<div class="b"><i style="width:${pc}%;background:${pc>50?'#4ade80':pc>25?'#fbbf24':'#ef4444'}"></i></div><div class="b" style="height:4px"><i style="width:${Math.round(Math.max(0,Math.min(1,1-b.sk/8))*100)}%;background:#a855f7"></i></div><div class="b" style="height:4px"><i style="width:${Math.round(Math.max(0,Math.min(1,1-b.pk/10))*100)}%;background:#fb923c"></i></div></div>`}).join('');
 if(S.world=='adventure')advTick(dt,now);else if(!nb||!nr)end(nb?'blue':'red');
 R.render(sc,cam);
}
cam.position.set(0,34,32);arena.visible=false;refresh();requestAnimationFrame(loop);
