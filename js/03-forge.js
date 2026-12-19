// Mech Forge screen: buttons, sliders, 3D preview, refresh()
// ===== FORGE UI =====
function btns(key,obj,attr){return Object.entries(obj).map(([v,a])=>`<button class="o" data-${attr}="${key}" data-v="${v}">${a[0]}${a[1]||a[2]?` (${a[1]?'+'+a[1]+'W':''}${a[1]&&a[2]?' ':''}${a[2]?'+'+a[2]+'P':''})`:''}</button>`).join('')}
GROUPS.forEach(([box,k,lab])=>{$({look:'lookOpts',body:'bodyOpts',wep:'wepOpts',adv:'advOpts'}[box]).insertAdjacentHTML('beforeend',`<label>${lab}</label><div class="row">${btns(k,P[k],'k')}</div>`)});
$('lookOpts').children[1].insertAdjacentHTML('afterend','<div id="kindBox"></div>');
// which human / dinosaur / vehicle / animal each body style can be
const KINDS={human:{soldier:'Soldier (rifle)',knight:'Knight (sword, melee)',astronaut:'Astronaut (space gun)'},dino:{trex:'T. rex',trike:'Triceratops',stego:'Stegosaurus',compy:'Compy (small)'},car:{car:'Car',truck:'Truck',tank:'Tank',nascar:'NASCAR',rocket:'Rocket'},animal:{wolf:'Wolf',elephant:'Elephant',lion:'Lion'}};
const MATCH=[['world','World',{arena:'Arena battle',adventure:'Open world adventure'}],['story','Story (adventure only)',{on:'On: start as a blob',off:'Free roam (no story)'}],['mode','Team size',{1:'1v1',2:'2v2',3:'3v3',4:'4v4'}],['mp','Players',{solo:'1 player',coop:'2P co-op',versus:'2P duel'}],['ai','AI skill',{easy:'Easy',normal:'Normal',hard:'Hard'}],['ctl','Controls',{keys:'Keyboard + mouse',stickL:'Joystick (left)',stickR:'Joystick (right)',tap:'Tap to move'}]];
MATCH.forEach(([k,lab,o])=>$('matchOpts').insertAdjacentHTML('beforeend',`<label>${lab}</label><div class="row">${Object.entries(o).map(([v,n])=>`<button class="o" data-m="${k}" data-v="${v}">${n}</button>`).join('')}</div>`));
const cfg=()=>S.p[S.e];
document.querySelectorAll('.tb').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tb').forEach(x=>x.classList.toggle('on',x==b));document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('hidden',x.id!='t-'+b.dataset.tab))});
document.addEventListener('click',e=>{const b=e.target.closest('button[data-v]');if(!b)return;const v=b.dataset.v;
 if(b.dataset.k)cfg()[b.dataset.k]=['barrels','mn'].includes(b.dataset.k)?+v:v;
 else if(b.dataset.m){S[b.dataset.m]=['mode','e'].includes(b.dataset.m)?+v:v}
 refresh()});
['length','caliber','tuning'].forEach(k=>$(k).oninput=e=>{cfg()[k]=+e.target.value;refresh()});
document.querySelectorAll('input[data-cfg]').forEach(i=>i.oninput=e=>{cfg()[i.dataset.cfg]=+e.target.value;refresh()});
$('paint').oninput=e=>{cfg().color=e.target.value;refresh()};$('trim').oninput=e=>{cfg().trim=e.target.value;refresh()};$('glow').oninput=e=>{cfg().glow=e.target.value;refresh()};
// preview renderer
const pr=new THREE.WebGLRenderer({canvas:$('pv'),antialias:true});pr.setSize($('pv').clientWidth||400,210,false);
const ps=new THREE.Scene(),pc=new THREE.PerspectiveCamera(45,400/210,.1,100);pc.position.set(0,3,9);pc.lookAt(0,1.2,0);
ps.add(new THREE.HemisphereLight(0x93c5fd,0x1e293b,1.1));const pd=new THREE.DirectionalLight(0xffffff,.9);pd.position.set(5,8,6);ps.add(pd);
let pm=null,spin=.6,drag=false;
$('pv').onpointerdown=()=>drag=true;addEventListener('pointerup',()=>drag=false);
$('pv').onpointermove=e=>{if(drag&&pm)pm.rotation.y+=e.movementX*.02};
function refresh(){
 const c=cfg(),s=stats(c);
 const kd=KINDS[c.style];if(kd&&!kd[c.kind])c.kind=Object.keys(kd)[0];
 $('kindBox').innerHTML=kd?`<label>Which ${c.style=='car'?'vehicle':c.style=='dino'?'dinosaur':c.style}?</label><div class="row">${Object.entries(kd).map(([v,n])=>`<button class="o" data-k="kind" data-v="${v}">${n}</button>`).join('')}</div>`:'';
 {const pw=POW[c.style=='robot'?'robot':c.kind];if(pw)$('kindBox').insertAdjacentHTML('beforeend',`<p style="font-size:.75rem;color:#fbbf24;margin-top:4px">Form power (Q key): <b>${pw[0]}</b> - ${pw[1]}</p>`)}
 if(c.style=='car'&&c.kind=='tank')$('kindBox').insertAdjacentHTML('beforeend','<label>Turret position</label><div class="row">'+[['front','Front'],['top','Top'],['rear','Rear']].map(q=>`<button class="o" data-k="mount" data-v="${q[0]}">${q[1]}</button>`).join('')+'</div><label>Turret control</label><div class="row"><button class="o" data-k="tctl" data-v="manual">Manual aim, always firing</button><button class="o" data-k="tctl" data-v="auto">Normal (auto-aim + fire button)</button></div>')
 document.querySelectorAll('button[data-k]').forEach(b=>b.classList.toggle('on',String(c[b.dataset.k])==b.dataset.v));
 document.querySelectorAll('button[data-m]').forEach(b=>b.classList.toggle('on',String(S[b.dataset.m])==b.dataset.v));
 ['length','caliber','tuning'].forEach(k=>{$(k).value=c[k]});
 const isT=c.style=='car'&&c.kind=='tank';$('miniTab').classList.toggle('hidden',!isT);if(!isT&&!$('t-mini').classList.contains('hidden'))document.querySelector('.tb[data-tab=look]').click();
 document.querySelectorAll('input[data-cfg]').forEach(i=>{i.value=c[i.dataset.cfg];$('v_'+i.dataset.cfg).textContent=c[i.dataset.cfg]+(i.dataset.cfg.startsWith('mp')?'':'%')});
 {const m=miniStats(c);$('miniStat').textContent='Mini turret: '+m.dmg+' damage x '+m.n+' barrel(s), '+(1/m.cd).toFixed(2)+' shots per second each'}
 $('lL').textContent=c.length+'%';$('lC').textContent=c.caliber+'%';$('lT').textContent=c.tuning+'%';$('paint').value=c.color;$('trim').value=c.trim;$('glow').value=c.glow;
 $('wv').textContent=s.w;$('pw').textContent=s.p;$('wv').style.color=s.w>100?'#f87171':'#4ade80';$('pw').style.color=s.p>100?'#f87171':'#4ade80';
 $('sH').textContent=s.hp;$('bH').style.width=Math.min(100,s.hp/3)+'%';$('sS').textContent=s.sp.toFixed(1);$('bS').style.width=Math.min(100,s.sp/.24)+'%';
 const vd=s.dmg*c.barrels,r=1/s.cd;$('sD').textContent=vd;$('bD').style.width=Math.min(100,vd/1.6)+'%';$('sR').textContent=r.toFixed(2);$('bR').style.width=Math.min(100,r*20)+'%';
 const bad=S.p.some((x,i)=>(i==0||S.mp!='solo')&&(stats(x).w>100||stats(x).p>100));
 $('go').disabled=bad;$('warn').classList.toggle('hidden',!bad);
 if(pm){ps.remove(pm);pm.traverse(o=>{if(o.userData.baked)o.geometry.dispose()})}const ry=pm?pm.rotation.y:.5;pm=mech(c,c.color,(c.style=='car'&&c.kind=='tank')?1.05:1.5);pm.rotation.y=ry;ps.add(pm);
}
