// Builds the 3D models for every robot, human, dino, vehicle and animal: mech()
// ===== 3D ROBOT BUILDER =====
function numMat(){if(!window._nm){const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');x.fillStyle='#f8fafc';x.beginPath();x.arc(64,64,60,0,6.283);x.fill();x.fillStyle='#0f172a';x.font='bold 84px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('24',64,68);window._nm=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,side:THREE.DoubleSide})}return window._nm}
// moves the rubber pads of a tank tread around its loop
function placeTread(w){const n=w.segs.length,L=8.4;w.segs.forEach((o,i)=>{const q=(i*L/n+w.off)%L;let z,y,r=0;
 if(q<3.3){z=-1.65+q;y=.45}else if(q<4.2){z=1.65;y=.45-(q-3.3);r=Math.PI/2}else if(q<7.5){z=1.65-(q-4.2);y=-.45}else{z=-1.65;y=-.45+(q-7.5);r=Math.PI/2}
 o.position.set(0,y,z);o.rotation.x=r})}
// merges many small parts into a few meshes (one per material) so the game draws less = less lag
function bake(root){
 root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),by=new Map(),del=[];
 root.traverse(o=>{if(!o.isMesh)return;for(let p=o.parent;p&&p!==root;p=p.parent)if(p.userData.keep)return;
  const g2=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g2.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));
  const e=by.get(o.material)||{pos:[],nor:[],uv:[]};by.set(o.material,e);
  e.pos.push(g2.attributes.position.array);e.nor.push(g2.attributes.normal.array);e.uv.push(g2.attributes.uv?g2.attributes.uv.array:new Float32Array(g2.attributes.position.count*2));del.push(o)});
 del.forEach(o=>o.parent.remove(o));
 const cat=a=>{const r=new Float32Array(a.reduce((q,x)=>q+x.length,0));let k=0;a.forEach(x=>{r.set(x,k);k+=x.length});return r};
 by.forEach((e,m)=>{const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(cat(e.pos),3));G.setAttribute('normal',new THREE.BufferAttribute(cat(e.nor),3));G.setAttribute('uv',new THREE.BufferAttribute(cat(e.uv),2));const mm=new THREE.Mesh(G,m);mm.userData.baked=1;root.add(mm)})}
function mech(c,col,sc=1){
 const g=new THREE.Group(),M=h=>_mc[h]||(_mc[h]=new THREE.MeshStandardMaterial({color:h,roughness:.4,metalness:.5}));
 const body=M(col),dark=M(c.trim||'#1e293b'),glow=BM(c.glow||({arc:0xc084fc,homing:0xfbbf24,shotgun:0xf97316,plasma:0x38bdf8}[c.muzzle]||0x4ade80));
 const add=(geo,m,x,y,z,par=g)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);par.add(o);return o},B=THREE.BoxGeometry;
 if((c.style||'robot')!='robot'){}else if(c.legs=='biped'){add(BX(.55,1.3,.65),dark,-.65,.65,0);add(BX(.55,1.3,.65),dark,.65,.65,0)}
 else if(c.legs=='treads'){add(BX(.7,.85,2.4),dark,-1.1,.45,0);add(BX(.7,.85,2.4),dark,1.1,.45,0)}
 else if(c.legs=='quad'){[[-.9,-.9],[.9,-.9],[-.9,.9],[.9,.9]].forEach(([x,z])=>add(BX(.35,1.2,.35),dark,x,.6,z))}
 else{add(CY(1.1,1.4,.5,12),dark,0,.45,0);const r=add(new THREE.TorusGeometry(1.25,.1,8,20),glow,0,.25,0);r.rotation.x=Math.PI/2}
 const t=new THREE.Group();t.position.y=1.45;g.add(t);
 const st=c.style||'robot',skin=M(0xf1c9a5);
 const ball=(r,x,y,z,sx,sy,sz,m)=>{const o=add(SP(r,12,10),m,x,y,z,t);o.scale.set(sx,sy,sz);return o};

 const walk=[];let mouth=null;const tz={front:.7,top:-.1,rear:-1}[c.mount]||.7,rz=(c.mpz==null?-60:c.mpz)*.016,rx=(c.mpx||0)*.009,sf=(c.msz||100)/100;g.userData.walk=walk;
 const kd=KINDS[st],kind=kd?(kd[c.kind]?c.kind:Object.keys(kd)[Math.random()*Object.keys(kd).length|0]):'';
 const white=M(0xf8fafc),rub=M(0x0b1220),belly=M(0xe7e5c8),wood=M(0x78350f),teeth=M(0xfef9c3),red=M(0x7f1d1d);
 const {chr,gold,glass,lampY,lampR}=SM;
 const cyl=(r1,r2,h,m,x,y,z,par=t,sg=12)=>add(CY(r1,r2,h,sg),m,x,y,z,par);
 const cone=(r,h,m,x,y,z,rx=0,par=t,sg=6)=>{const o=add(CO(r,h,sg),m,x,y,z,par);o.rotation.x=rx;return o};
 // legs have a thigh, a shin and a foot, and swing when you move
 const leg=(x,y,z,w,len,m,p,ft,ar)=>{const pv=new THREE.Group();pv.position.set(x,y,z);
  [[w*1.25,len*.5,-len*.25],[w*.8,len*.5,-len*.75]].forEach(([ww,hh,yy])=>{const o=new THREE.Mesh(BX(ww,hh,ww),m);o.position.y=yy;pv.add(o)});
  const f=new THREE.Mesh(BX(w*1.1,.18,w*1.7),ft||dark);f.position.set(0,-len+.09,w*.45);pv.add(f);
  if(st=='dino')[-1,0,1].forEach(i=>{const k=new THREE.Mesh(CO(w*.12,.2,4),white);k.rotation.x=Math.PI/2;k.position.set(i*w*.3,-len+.09,w*1.4);pv.add(k)});
  if(ar)[[-len*.28,w*1.5],[-len*.72,w*1.3]].forEach(([yy,ww])=>{const k=new THREE.Mesh(BX(ww,.22,ww),ar);k.position.set(0,yy,.02);pv.add(k)});
  g.add(pv);walk.push({o:pv,p})};
 // wheels: tire, chrome rim and spokes, they spin when you drive
 const wheel=(x,z,r=.5,wd=.4)=>{const pv=new THREE.Group();pv.position.set(x,r,z);
  const tire=new THREE.Mesh(CY(r,r,wd,16),rub);tire.rotation.z=Math.PI/2;pv.add(tire);
  const rim=new THREE.Mesh(CY(r*.62,r*.62,wd+.04,12),chr);rim.rotation.z=Math.PI/2;pv.add(rim);
  [BX(wd+.08,r*1.1,.07),BX(wd+.08,.07,r*1.1)].forEach(gm=>pv.add(new THREE.Mesh(gm,dark)));
  g.add(pv);walk.push({o:pv,wheel:1})};
 // tank treads: a loop of rubber pads that really moves
 const tread=x=>{const pv=new THREE.Group();pv.position.set(x,.5,0);g.add(pv);pv.add(new THREE.Mesh(BX(.5,.8,3),dark));
  for(let i=-1;i<=1;i++){const r=new THREE.Mesh(CY(.34,.34,.62,10),chr);r.rotation.z=Math.PI/2;r.position.set(0,-.05,i*1.0);pv.add(r)}
  const segs=[];for(let i=0;i<14;i++){const sg=new THREE.Mesh(BX(.78,.1,.5),rub);pv.add(sg);segs.push(sg)}
  const w={o:pv,tread:1,segs,off:0};walk.push(w);placeTread(w)};
 const fig2=()=>{
  if(st=='human'){
   add(BX(1.15,1.4,.75),kind=='knight'?chr:body,0,0,0,t);add(BX(1.2,.22,.8),dark,0,-.5,0,t);
   cyl(.16,.2,.25,skin,0,.78,0,t,8);ball(.4,0,1.1,0,1,1,1,skin);
   [-1,1].forEach(q=>{cyl(.17,.15,1.05,kind=='knight'?chr:body,q*.78,.05,.1,t,8);ball(.14,q*.78,-.55,.3,1,1,1,skin)});
   {const ar=kind=='knight'?chr:kind=='astronaut'?white:M(0x3f6212);leg(-.3,1,0,.45,1,dark,0,rub,ar);leg(.3,1,0,.45,1,dark,Math.PI,rub,ar)}
   if(kind=='soldier'){add(BX(1.25,.9,.85),M(0x3f6212),0,.2,0,t);ball(.47,0,1.2,0,1,.75,1,M(0x3f6212));add(BX(.7,.16,.1),glow,0,1.1,.38,t);[-.4,.4].forEach(x=>add(BX(.25,.25,.16),dark,x,-.5,.45,t));cyl(.02,.02,1.2,dark,-.4,1.0,-.45,t,4)}
   else if(kind=='knight'){[-1,1].forEach(q=>ball(.38,q*.8,.6,0,1,.7,1,chr));ball(.5,0,1.1,0,1,1,1,chr);add(BX(.5,.08,.1),glow,0,1.1,.46,t);add(BX(.12,.5,.9),glow,0,1.68,-.1,t);add(BX(1.1,1.6,.08),red,0,-.1,-.45,t);add(BX(.1,.9,.7),chr,-1.0,-.15,.3,t);ball(.16,-1.06,-.15,.3,1,1,1,glow)}
   else{ball(.62,0,1.12,0,1,1,1,glass);ball(.5,0,1.12,.1,1,.75,.9,gold);add(BX(.95,1.2,.5),white,0,0,-.62,t);[-.25,.25].forEach(x=>cyl(.14,.14,1.1,dark,x,0,-.95,t,8));add(BX(.6,.4,.08),dark,0,.2,.42,t);[[-.18,glow],[0,lampR],[.18,lampY]].forEach(([x,m])=>ball(.05,x,.2,.47,1,1,1,m));cyl(.2,.2,.15,gold,0,.72,0,t,10)}}
  else if(st=='dino'){const big=kind=='trex',cp=kind=='compy',tri=kind=='trike',hd=big?[.9,.7,1.1]:cp?[.4,.3,.6]:[.7,.55,.8],hz=cp?1.55:1.3,hy=cp?1.5:1.35;
   if(cp){add(BX(.75,.7,1.5),body,0,0,0,t);add(BX(.6,.2,1.4),belly,0,-.35,0,t);add(BX(.25,1.1,.25),body,0,.7,.7,t).rotation.x=-.25;cone(.3,2.4,body,0,-.1,-1.9,-Math.PI/2,t,8);[-1,1].forEach(q=>add(BX(.1,.4,.1),dark,q*.4,-.25,.6,t))}
   else{add(BX(1.2,1.1,2.4),body,0,0,-.2,t);add(BX(1.05,.25,2.2),belly,0,-.5,-.2,t);add(BX(.6,1,.6),body,0,.8,.9,t).rotation.x=-.3;cone(.5,1.8,body,0,-.1,-1.9,-Math.PI/2,t,8);[-.7,-.1,.5].forEach(z=>[-1,1].forEach(q=>add(BX(.12,.05,.4),dark,q*.35,.56,z,t)))}
   add(BX(hd[0],hd[1],hd[2]),body,0,hy,hz,t);mouth=[hy-hd[1]/2+.02,hz+hd[2]/2];add(BX(hd[0]*.85,.16,hd[2]*.9),dark,0,hy-hd[1]/2-.04,hz+.04,t);
   [-1,1].forEach(q=>{for(let i=0;i<4;i++)cone(.045,.17,teeth,q*hd[0]*.38,hy-hd[1]/2-.07,hz+hd[2]*.4-i*hd[2]*.22,Math.PI,t,4);ball(.1,q*hd[0]/2,hy+.15,hz+hd[2]*.2,1,1,1,white);ball(.05,q*(hd[0]/2+.06),hy+.15,hz+hd[2]*.22,1,1,1,dark)});
   if(big){add(BX(.15,.5,.15),dark,-.55,-.2,1.1,t);add(BX(.15,.5,.15),dark,.55,-.2,1.1,t);leg(-.45,1,-.5,.62,1,body,0,dark);leg(.45,1,-.5,.62,1,body,Math.PI,dark)}
   else if(cp){leg(-.25,1,.1,.3,1,body,0,dark);leg(.25,1,.1,.3,1,body,Math.PI,dark)}
   else{leg(-.4,1,.6,.4,1,body,0,dark);leg(.4,1,.6,.4,1,body,Math.PI,dark);leg(-.4,1,-.8,.4,1,body,Math.PI,dark);leg(.4,1,-.8,.4,1,body,0,dark);
    if(tri){add(BX(1.5,1.3,.12),body,0,1.5,.8,t);[-.3,.3].forEach(x=>cone(.1,.7,white,x,1.75,1.9,Math.PI/2,t));cone(.12,.45,dark,0,1.35,1.95,Math.PI/2,t);cone(.2,.4,white,0,1.2,1.75,Math.PI/2,t)}
    else [-.8,-.2,.4].forEach(z=>cone(.28,.8,glow,0,.85,z,0,t,4))}}
  else if(st=='car'){const tk=kind=='tank',tr=kind=='truck',nc=kind=='nascar',rk=kind=='rocket';
   if(rk){cyl(.75,.75,3.2,body,0,0,-.1,t,20).rotation.x=Math.PI/2;cone(.75,1.3,white,0,0,2.15,Math.PI/2,t,20);
    [.7,-.5].forEach(z=>{cyl(.77,.77,.22,white,0,0,z,t,20).rotation.x=Math.PI/2});[.5,1.1].forEach(z=>ball(.17,0,.68,z,1,.5,1,glass));
    [[0,.9,-1.4,.08,.9,1],[-.9,0,-1.4,.9,.08,1],[.9,0,-1.4,.9,.08,1],[0,-.9,-1.4,.08,.9,1]].forEach(([x,y,z,w,h,d])=>add(BX(w,h,d),white,x,y,z,t));
    cyl(.45,.6,.5,dark,0,0,-1.85,t,16).rotation.x=Math.PI/2;
    const fl=new THREE.Group();fl.position.set(0,0,-2.1);t.add(fl);cone(.45,1.6,new THREE.MeshBasicMaterial({color:0xf97316}),0,0,-.8,-Math.PI/2,fl,10);cone(.25,1.1,lampY,0,0,-.55,-Math.PI/2,fl,10);walk.push({flame:1,o:fl});
    [[-.9,-.9],[.9,-.9],[-.9,.9],[.9,.9]].forEach(([x,z])=>{add(BX(.12,1,.12),dark,x,.5,z);add(BX(.35,.08,.35),dark,x,.04,z)})}
   else if(tk){
    add(BX(2.3,.85,3.6),body,0,-.2,0,t);add(BX(2.1,.14,1.1),body,0,.14,1.85,t).rotation.x=.35;add(BX(2,.3,1.1),dark,0,.3,-1.45,t);
    [-1,1].forEach(q=>{add(BX(.18,.7,3.5),body,q*1.27,-.3,0,t);for(let z=-1.4;z<=1.4;z+=.7)add(BX(.12,.4,.5),dark,q*1.37,-.05,z,t);add(BX(.7,.1,3.7),body,q*1.4,.15,0,t);add(BX(.3,.16,.06),lampY,q*.8,-.05,1.82,t);cyl(.12,.12,.5,chr,q*.7,.3,-1.9,t,8).rotation.x=Math.PI/2});
    // the turret: you pick where it sits (front, top or rear) in the forge
    cyl(1.0,1.1,.65,body,0,.55,tz,t,20);ball(.9,0,.9,tz,1,.45,1,body);add(BX(1.3,.65,.55),dark,0,.55,tz+.95,t);
    cyl(.25,.28,.2,dark,.45,1.1,tz-.3,t);cyl(.2,.2,.1,chr,-.45,1.12,tz-.3,t);[-1,1].forEach(q=>[0,.18].forEach(o=>cyl(.07,.07,.3,dark,q*1,.7+o,tz-.3,t,6)));cyl(.02,.02,1.9,dark,.8,1.5,-1.6,t,4);
    // mini turret: designed on its own page in the forge (weapon, size, position). It aims and shoots by itself.
    if(c.mini!='no'){const dn=.17-.55*sf,mcol={plasma:0x38bdf8,arc:0xc084fc,homing:0xfbbf24,shotgun:0xf97316}[c.mw]||0x4ade80,nb=c.mn||1;
     add(BX(.9*sf,.05,.9*sf),dark,rx,.26,rz,t);const rg=new THREE.Group();rg.position.set(rx,dn,rz);rg.scale.setScalar(sf);t.add(rg);
     cyl(.35,.4,.3,dark,0,0,0,rg,12);add(BX(.5,.4,.6),body,0,.3,.05,rg);
     for(let k=0;k<nb;k++){const bx=(k-(nb-1)/2)*.2;cyl(.05,.065,1.3,dark,bx,.32,.9,rg,8).rotation.x=Math.PI/2;add(SP(.08,8,6),BM(mcol),bx,.32,1.55,rg)}
     walk.push({roofgun:1,o:rg,up:.4,dn})}
    add(BX(2,.5,3.2),dark,0,.72,0);tread(-1.5);tread(1.5)}
   else if(nc){add(BX(1.8,.5,3.5),body,0,-.3,0,t);add(BX(1.7,.12,1.3),body,0,0,1.0,t);add(BX(1.3,.4,1.2),body,0,.15,-.35,t);add(BX(1.25,.06,1),body,0,.38,-.35,t);
    add(BX(1.2,.38,.05),glass,0,.2,.34,t).rotation.x=.5;
    [-1,1].forEach(q=>{add(BX(.05,.26,.9),glass,q*.66,.2,-.35,t);add(BX(.3,.14,.06),lampY,q*.6,-.15,1.76,t);add(BX(.3,.12,.06),lampR,q*.6,-.15,-1.76,t);
     const n=new THREE.Mesh(new THREE.PlaneGeometry(.75,.75),numMat());n.position.set(q*.91,-.25,-.15);n.rotation.y=q*Math.PI/2;t.add(n);
     cyl(.07,.07,1.3,chr,q*.98,-.55,-.4,t,8).rotation.x=Math.PI/2;add(BX(.05,.3,.5),dark,q*.95,.35,-1.6,t);add(BX(.08,.42,.08),dark,q*.6,.12,-1.55,t)});
    add(BX(.4,.03,3.5),glow,0,-.04,0,t);add(BX(.4,.02,1),glow,0,.42,-.35,t);add(BX(1.9,.07,.5),body,0,.35,-1.6,t);add(BX(1.9,.06,.4),dark,0,-.55,1.8,t);add(BX(1.9,.14,.15),chr,0,-.5,1.78,t);
    add(BX(1.6,.5,2.8),dark,0,.8,0);[1.15,-1.15].forEach(zz=>{wheel(-1.05,zz,.5,.6);wheel(1.05,zz,.5,.6)})}
   else{const L2=tr?3.6:3.2,cz=tr?.95:-.3,cw=tr?1.6:1.5,cd=tr?1.1:1.5,ch=tr?.8:.55,cy=tr?.5:.3;
    add(BX(1.9,.7,L2),body,0,-.25,0,t);add(BX(1.6,.6,2.8),dark,0,.8,0);
    add(BX(cw,ch,cd),body,0,cy,cz,t);add(BX(cw-.08,.06,cd-.1),body,0,cy+ch/2,cz,t);
    add(BX(cw-.08,ch-.2,.05),glass,0,cy+.02,cz+cd/2+.01,t);if(!tr)add(BX(cw-.08,ch-.2,.05),glass,0,cy+.02,cz-cd/2-.01,t);
    [-1,1].forEach(q=>{add(BX(.05,ch-.22,cd-.3),glass,q*(cw/2+.01),cy+.02,cz,t);add(BX(.3,.16,.06),lampY,q*.65,-.05,L2/2+.01,t);add(BX(.3,.14,.06),lampR,q*.65,-.1,-L2/2-.01,t);add(BX(.14,.12,.2),dark,q*(cw/2+.14),cy,cz+cd/2-.15,t)});
    add(BX(1.9,.14,.15),chr,0,-.52,L2/2+.05,t);add(BX(1.9,.14,.15),chr,0,-.52,-L2/2-.05,t);add(BX(tr?1.3:.9,tr?.45:.2,.05),tr?chr:dark,0,tr?-.05:-.2,L2/2+.02,t);
    if(tr){add(BX(1.7,.18,1.8),dark,0,.1,-.9,t);[-1,1].forEach(q=>{add(BX(.08,.6,1.8),body,q*.85,.4,-.9,t);cyl(.08,.08,1.4,chr,q*.95,.8,.45,t,8)});add(BX(1.7,.6,.08),body,0,.4,-1.8,t);
     {const mmc={legs:'biped',torso:'scout',armor:'standard',core:'balanced',muzzle:'laser',barrels:1,length:45,caliber:40,tuning:20,ability:'none',style:'robot',kind:'',head:'antenna',trim:'#1e293b',glow:'#4ade80',color:c.color,mini:'no'};
      const mm=mech(mmc,c.color,.3);mm.position.set(0,.2,-.9);t.add(mm);walk.push({minimech:1,o:mm})}}
    const r=tr?.6:.5,w=tr?.5:.4;(tr?[1.2,-.7,-1.5]:[1,-1]).forEach(zz=>{wheel(-1,zz,r,w);wheel(1,zz,r,w)})}}
  else{const el=kind=='elephant',li=kind=='lion',s=el?1.25:1;
   ball(1,0,0,-.1,.9*s,.75*s,1.4*s,body);ball(.6*s,0,.45,1.25*s,1,1,1,body);
   [-1,1].forEach(q=>{ball(.1,q*.26,.65,1.7*s,1,1,1,white);ball(.05,q*.26,.66,1.78*s,1,1,1,dark)});
   add(CY(.12,.08,1.4,8),body,0,.2,-1.6*s,t).rotation.x=Math.PI/2.6;
   if(el){[-1,1].forEach(q=>{ball(.5,q*.75,.5,1.2*s,.25,1,.9,body);cone(.06,.5,white,q*.3,0,2*s,Math.PI/2,t,6)});add(CY(.16,.1,1.2,8),body,0,.05,2,t).rotation.x=Math.PI/2.4}
   else{[-.35,.35].forEach(x=>cone(.2,.5,body,x,1,1.2,0,t,5));if(li)ball(.85,0,.5,.75,1,1,1,M(0xb45309));else ball(.22,0,.3,1.85,1,.7,1.3,dark)}
   const w=el?.5:.3;leg(-.5,.9,.7,w,.9,body,0);leg(.5,.9,.7,w,.9,body,Math.PI);leg(-.5,.9,-.7,w,.9,body,Math.PI);leg(.5,.9,-.7,w,.9,body,0)}};

 // ===== EXTRA DETAIL: rivets, vents, plates, claws, fur, grilles... so every form is as detailed as the tank =====
 const rivets=(par,x,y,z,n,gap,ax,m=chr)=>{for(let i=0;i<n;i++)add(SP(.05,5,4),m,x+(ax=='x'?(i-(n-1)/2)*gap:0),y,z+(ax=='z'?(i-(n-1)/2)*gap:0),par)};
 const vent=(par,x,y,z,n,w,gp,m=dark)=>{for(let i=0;i<n;i++)add(BX(w,.04,.06),m,x,y+(i-(n-1)/2)*gp,z,par)};
 const extra=()=>{
  if(st=='human'){const kn=kind=='knight',pl=kn?chr:body;
   add(BX(.2,.08,.12),gold,0,-.5,.41,t);add(BX(.22,.05,.06),dark,0,.98,.4,t);add(BX(.1,1.5,.04),dark,.32,.1,.39,t).rotation.z=.6;
   [-1,1].forEach(q=>{ball(.05,q*.14,1.13,.37,1,1,1,dark);ball(.07,q*.4,1.08,0,.5,1.2,1,skin);add(BX(.32,.2,.34),pl,q*.78,-.15,.1,t);ball(.18,q*.78,.58,.1,1,.7,1,pl)});
   if(kind=='soldier'){add(BX(.9,1.0,.35),M(0x4d6b1f),0,.1,-.55,t);[-.3,.3].forEach(q=>add(BX(.25,.3,.12),dark,q,-.15,-.75,t));rivets(t,0,.5,.43,5,.2,'x');cyl(.05,.05,.9,dark,.2,.5,-.8,t,6)}
   if(kn){[-.35,0,.35].forEach(q=>add(BX(.18,.9,.05),gold,q,.1,.4,t));add(BX(1.0,.4,.7),dark,0,-.72,0,t);rivets(t,0,.62,.4,6,.18,'x',gold)}
   if(kind=='astronaut'){[-.4,.4].forEach(q=>cyl(.13,.13,.4,chr,q,-.3,0,t,8));cyl(.04,.04,.8,dark,.3,.4,-.2,t,5).rotation.z=1.2;rivets(t,0,.62,.4,6,.18,'x');add(BX(.3,.12,.05),glow,0,-.05,.42,t)}}
  else if(st=='dino'){const big=kind=='trex',cp=kind=='compy',hd=big?[.9,.7,1.1]:cp?[.4,.3,.6]:[.7,.55,.8],hz=cp?1.55:1.3,hy=cp?1.5:1.35;
   if(kind!='stego')[-.9,-.5,-.1,.3,.7].forEach(z=>cone(.14,.34,dark,0,.62,z,0,t,4));
   [-1,1].forEach(q=>{for(let z=-.8;z<=.6;z+=.35)add(BX(.04,.05,.2),belly,q*.62,-.2,z,t);add(BX(.08,.3,.5),dark,q*.61,.1,-.2,t);ball(.04,q*hd[0]*.2,hy+hd[1]/2-.02,hz+hd[2]/2-.05,1,1,1,dark);add(BX(.14,.06,.2),dark,q*hd[0]/2,hy+.26,hz+hd[2]*.2,t)});
   [1,2].forEach(k=>cone(.3-k*.07,.9,body,0,-.1,-2.3-k*.5,-Math.PI/2,t,8));
   if(big)[-1,1].forEach(q=>[-1,0,1].forEach(k=>cone(.03,.14,white,q*.55+k*.06,-.45,1.2,Math.PI/2,t,4)));
   if(kind=='trike')for(let k=0;k<9;k++){const a=-1.2+k*.3;cone(.06,.22,white,Math.sin(a)*.72,1.5+Math.cos(a)*.62,.78,0,t,4)}
   if(kind=='stego')[-1,1].forEach(q=>cone(.12,.5,dark,q*.2,-.1,-2.6,-Math.PI/2,t,5));
   if(cp){[0,1,2].forEach(k=>cone(.04,.5,body,(k-1)*.1,.1,-2.9,-Math.PI/2.4,t,4));cone(.05,.3,glow,0,1.75,1.5,0,t,4)}}
  else if(st=='car'){const tk=kind=='tank',tr=kind=='truck',nc=kind=='nascar',rk=kind=='rocket';
   if(tk){[-1,1].forEach(q=>{for(let z=-1.5;z<=1.5;z+=.5)add(SP(.06,5,4),chr,q*1.38,.1,z,t);add(BX(.08,.3,1.2),dark,q*1.1,.25,-.3,t)});rivets(t,0,.62,1.0,7,.3,'x');vent(t,0,.35,-1.45,4,.9,.1)}
   else if(rk){[-1.2,-.1,1.0].forEach(z=>cyl(.76,.76,.06,dark,0,0,z,t,20).rotation.x=Math.PI/2);rivets(t,0,.76,.1,7,.3,'z');cyl(.04,.04,1.4,chr,.8,-.2,-.9,t,6).rotation.x=Math.PI/2;[-1,1].forEach(q=>add(BX(.1,.1,1),glow,q*1.32,0,-1.4,t))}
   else{const L2=tr?3.6:nc?3.5:3.2,cz=tr?.95:nc?-.35:-.3,cy=tr?.5:nc?.12:.3;
    [-.35,.35].forEach(q=>{add(BX(.4,.3,.35),dark,q,cy-.05,cz-.15,t);add(BX(.4,.4,.08),dark,q,cy+.15,cz-.35,t)});cyl(.14,.14,.03,dark,-.35,cy+.12,cz+.2,t,10).rotation.x=1.1;add(BX(1.1,.12,.3),dark,0,cy+.02,cz+.4,t);
    [-1,1].forEach(q=>{add(BX(.38,.22,.04),dark,q*.65,-.05,L2/2-.01,t);add(BX(.1,.18,L2*.6),dark,q*.97,-.55,0,t);add(BX(.34,.1,.04),dark,q*.65,-.1,-L2/2+.01,t)});rivets(t,0,-.52,L2/2+.1,6,.28,'x');
    [-1,1].forEach(q=>{(tr?[1.2,-.7,-1.5]:nc?[1.15,-1.15]:[1,-1]).forEach(zz=>add(BX(.12,.16,tr?1.15:.95),dark,q*.96,-.5,zz,t));
     add(BX(.03,.5,.04),dark,q*.96,-.2,.3,t);add(BX(.03,.5,.04),dark,q*.96,-.2,-.7,t);add(BX(.04,.05,.28),chr,q*.97,-.02,.05,t);
     if(nc)add(BX(.03,.1,1.6),glow,q*.915,-.35,-.1,t)});
    [-.1,0,.1].forEach(y=>add(BX(.8,.03,.04),chr,0,-.2+y,L2/2+.04,t));cyl(.02,.02,1.1,dark,.6,.9,-.5,t,4);cyl(.07,.07,.5,chr,.6,-.55,-L2/2-.15,t,8).rotation.x=Math.PI/2;add(BX(.5,.18,.03),white,0,-.4,-L2/2-.07,t);
    if(tr){add(BX(1.1,.1,.1),lampY,0,.98,.95,t);[-1,1].forEach(q=>{add(BX(.05,.35,.4),rub,q*.97,-.55,-1.9,t);cyl(.25,.25,1.2,chr,q*.9,-.55,-.6,t,10).rotation.x=Math.PI/2})}
    else if(!nc){add(BX(1.1,.05,.05),chr,0,.65,-.6,t);add(BX(1.1,.05,.05),chr,0,.65,-.2,t);[-.5,.5].forEach(q=>add(BX(.05,.06,.5),chr,q,.65,-.4,t))}
    else{rivets(t,0,.07,1.4,2,.5,'x');add(BX(.5,.1,.5),dark,0,.07,.8,t)}}}
  else{const el=kind=='elephant',li=kind=='lion',s=el?1.25:1;
   for(let k=0;k<9;k++)cone(.08,.35,body,0,.72*s,(k-4)*.28-.1,0,t,4);cone(.15,.4,body,0,-.2,.9*s,Math.PI,t,5);
   [-1,1].forEach(q=>ball(.06,q*.12,.32,(el?2.3:1.9)*s,1,1,1,dark));
   if(!el)[-.35,.35].forEach(q=>ball(.12,q,.95,1.15,.5,1,.5,M(0xf9a8d4)));
   if(li)for(let k=0;k<12;k++){const a=k/12*6.28;cone(.14,.45,M(0x92400e),Math.cos(a)*.8,.5+Math.sin(a)*.8,.65,0,t,4)}
   else if(!el)ball(.12,0,.45,-2.2,1,1,1,white);
   if(el){for(let k=0;k<4;k++)add(BX(.04,.03,.7),dark,.95,.1+k*.13-.2,-.1,t),add(BX(.04,.03,.7),dark,-.95,.1+k*.13-.2,-.1,t);ball(.14,0,.1,-2.3,1,1,1,dark)}}};
 // detail for the plain robot style: knees, feet, wheels, reactor, vents, shoulder pads, thrusters, sensor
 const robotDetail=()=>{const fz=c.torso=='juggernaut'?1:.8,hw=c.torso=='juggernaut'?1.15:c.torso=='scout'?.7:.83,ty=c.torso=='juggernaut'?.75:.6;
  if(c.legs=='biped')[-1,1].forEach(q=>{add(SP(.3,8,6),dark,q*.65,.95,0);add(BX(.8,.2,1.1),dark,q*.65,.1,.15);add(BX(.65,.5,.15),chr,q*.65,.55,.38);cyl(.07,.07,.9,chr,q*.65,.7,-.36,g,6)});
  else if(c.legs=='treads')[-1,1].forEach(q=>{for(let k=-2;k<=2;k++)cyl(.3,.3,.74,chr,q*1.1,.45,k*.5,g,10).rotation.z=Math.PI/2;add(BX(.9,.1,2.6),body,q*1.1,.95,0);for(let k=-6;k<=6;k++)add(BX(.8,.06,.12),rub,q*1.1,.88,k*.19)});
  else if(c.legs=='quad')[[-.78,-.78],[.78,-.78],[-.78,.78],[.78,.78]].forEach(([x,z])=>{add(SP(.26,8,6),dark,x,1.2,z);add(BX(.55,.14,.55),dark,x*1.12,.07,z*1.12)});
  else{[[1,0],[-1,0],[0,1],[0,-1]].forEach(([x,z])=>{cyl(.3,.4,.3,dark,x,.18,z,g,8);add(SP(.2,6,5),glow,x,.02,z)});cyl(.5,.5,.06,dark,0,.75,0,g,12)}
  ball(.22,0,.1,fz+.02,1,1,.45,glow);cyl(.32,.32,.08,chr,0,.1,fz,t,12).rotation.x=Math.PI/2;
  [-1,1].forEach(q=>{ball(.34,q*(hw+.1),.45,0,1,.75,1,c.armor=='spiked'?dark:body);add(BX(.18,.4,.7),dark,q*(hw+.02),.1,0,t);vent(t,q*(hw+.03),0,.35,4,.06,.1);cyl(.14,.18,.5,dark,q*.4,.2,-fz-.1,t,8).rotation.x=Math.PI/2;ball(.12,q*.4,.2,-fz-.38,1,1,1,glow)});
  rivets(t,0,ty-.06,fz-.05,6,.22,'x');add(BX(.6,.22,.1),dark,0,-.35,fz+.02,t);vent(t,0,.38,fz+.03,3,.5,.1);
  cyl(.02,.02,.9,dark,.5,ty+.4,-.4,t,4);ball(.07,.5,ty+.88,-.4,1,1,1,lampR);add(BX(.5,.2,.4),dark,0,ty+.1,.25,t);add(BX(.42,.07,.05),glow,0,ty+.12,.46,t)};
 if(st!='robot'){fig2();extra()}else if(c.torso=='scout'){add(CO(1.05,1.6,6),body,0,0,0,t).rotation.x=Math.PI/2}
 else if(c.torso=='juggernaut')add(BX(2.3,1.5,2),body,0,0,0,t);else add(BX(1.65,1.2,1.6),body,0,0,0,t);
 if(c.armor=='reactive')t.add(new THREE.Mesh(SP(1.85,12,10),new THREE.MeshBasicMaterial({color:0x38bdf8,wireframe:true,transparent:true,opacity:.3})));
 if(c.armor=='spiked'){[-1.1,1.1].forEach(x=>add(CO(.22,.8,5),dark,x,0,.8,t).rotation.x=Math.PI/2)}
 if(st!='robot'){}
 else if(c.head=='antenna'){add(CY(.04,.04,1.2,6),dark,0,1.1,-.3,t);add(SP(.14,8,8),glow,0,1.75,-.3,t)}
 else if(c.head=='visor')add(BX(1.2,.28,.1),glow,0,.2,c.torso=='juggernaut'?1.03:.83,t);
 else if(c.head=='horns'){[-.6,.6].forEach(x=>{add(CO(.2,.9,6),dark,x,.95,0,t).rotation.z=x>0?-.4:.4})}
 const L=.9+c.length/100*1.4,R=.1+c.caliber/100*.16;
 const off=c.barrels==1?[[0,.1]]:c.barrels==2?[[-.65,.1],[.65,.1]]:[[-.75,.25],[.75,.25],[-.75,-.2],[.75,-.2]];
 const offH=c.barrels==1?[[.6,-.15]]:c.barrels==2?[[-.6,-.15],[.6,-.15]]:[[-.7,-.15],[.7,-.15],[-.35,.35],[.35,.35]];
 // each human gets a different weapon: soldier = rifle, knight = sword (melee), astronaut = space gun
 let mntDone=false;
 const weapon=(x,y)=>{
  if(st=='car'&&kind=='tank'){const bx=x*.45,by=.55+y*.25;cyl(R*1.1,R*1.35,L*1.3,dark,bx,by,tz+1.2+L*.65,t,10).rotation.x=Math.PI/2;cyl(R*1.6,R*1.6,.22,dark,bx,by,tz+1.2+L*1.3,t,10).rotation.x=Math.PI/2;ball(R*.9,bx,by,tz+1.3+L*1.3,1,1,1,glow);return}
  if(st=='car'&&kind!='tank'){const M3={car:[0,.62,-.25],truck:[0,.3,-.95],nascar:[0,.1,.95],rocket:[0,.82,.35]}[kind]||[0,.6,0];
   if(!mntDone){mntDone=true;cyl(.32,.4,.22,dark,M3[0],M3[1]+.05,M3[2],t,12);add(BX(.7,.4,.8),dark,M3[0],M3[1]+.3,M3[2]+.05,t)}
   const bx=x*.38,by=M3[1]+.32+y*.25;cyl(R*.65,R*.8,L,dark,bx,by,M3[2]+.45+L/2,t,8).rotation.x=Math.PI/2;cyl(R*.95,R*.95,.18,dark,bx,by,M3[2]+.45+L,t,8).rotation.x=Math.PI/2;ball(R*.7,bx,by,M3[2]+.55+L,1,1,1,glow);return}
  if(st=='dino'&&mouth){ball(.12+R*.5,x*.3,mouth[0]+y*.2,mouth[1]+.08,1,1,1,glow);return}
  if(st=='human')ball(.14,x,y-.05,.55,1,1,1,skin);
  if(st=='human'&&kind=='soldier'){add(BX(.16,.2,.8),dark,x,y,.95,t);add(BX(.14,.26,.4),wood,x,y-.02,.45,t);add(BX(.2,.18,.5),dark,x,y,1.4,t);add(BX(.1,.35,.18),dark,x,y-.28,.9,t);cyl(R*.5,R*.5,L,dark,x,y+.02,1.65+L/2,t,8).rotation.x=Math.PI/2;cyl(R*.9,R*.9,.14,dark,x,y+.02,1.65+L,t,8).rotation.x=Math.PI/2;ball(R*.8,x,y+.02,1.75+L,1,1,1,glow);cyl(.05,.05,.3,dark,x,y+.22,.95,t,8).rotation.x=Math.PI/2;add(BX(.05,.06,.05),glass,x,y+.27,.8,t)}
  else if(st=='human'&&kind=='knight'){const sp=new THREE.Group(),bl=L+.5;sp.position.set(x,y,.65);sp.rotation.x=.9;t.add(sp);
   cyl(.04,.04,.4,wood,0,0,0,sp,6);add(SP(.07,8,8),gold,0,-.22,0,sp);add(BX(.55,.07,.12),gold,0,.22,0,sp);add(BX(.13,bl,.035),chr,0,.25+bl/2,0,sp);add(BX(.04,bl*.8,.04),glow,0,.25+bl/2,0,sp);add(CO(.065,.2,4),chr,0,.25+bl+.1,0,sp);walk.push({sword:1,o:sp})}
  else if(st=='human'&&kind=='astronaut'){add(BX(.26,.3,.8),white,x,y,.85,t);add(BX(.12,.35,.14),dark,x,y-.3,.6,t);[.65,.95].forEach(z=>cyl(.2,.2,.06,glow,x,y,z,t,10).rotation.x=Math.PI/2);cyl(R*.7,R*1.4,L,chr,x,y,1.25+L/2,t,10).rotation.x=Math.PI/2;ball(R*1.3,x,y,1.25+L,1,1,1,glow);add(BX(.04,.3,.5),gold,x,y+.26,.85,t);add(BX(.08,.18,.3),glow,x+.15,y,.9,t)}
  else{const b=add(CY(R,R*1.15,L,8),dark,x,y,.8+L*.45,t);b.rotation.x=Math.PI/2;add(SP(R*1.1,8,8),glow,x,y,.8+L*.95,t)}};
 (st=='human'?offH:off).forEach(([x,y])=>weapon(x,y));
 if(st=='robot')robotDetail();
 walk.forEach(w=>w.o.userData.keep=1);bake(t);t.userData.keep=1;bake(g);walk.forEach(w=>{if(!w.tread&&!w.minimech)bake(w.o)});
 g.userData.t=t;g.scale.setScalar(sc*(kind=='compy'?.7:kind=='tank'?1.4:1));return g;
}
