/* Model 3 „Bento”: obiecte medicale 3D, echipă pe scroll orizontal, benzi de specialități. */
const HAS_GSAP=!!(window.gsap&&window.ScrollTrigger);
if(HAS_GSAP)gsap.registerPlugin(ScrollTrigger);
document.addEventListener("click",e=>{const a=e.target.closest("[data-privacy]");if(a){e.preventDefault();showPrivacy(PHONE)}});

/* ---------------- obiectele 3D din placa albastră ---------------- */
(function(){
  const cv=$("#objs"),tile=$("#t3d");if(!window.THREE||!cv)return;
  let r;try{r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){return}
  r.setPixelRatio(Math.min(devicePixelRatio,2));r.outputEncoding=THREE.sRGBEncoding;
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(35,1,.1,100);cam.position.set(0,0,12);
  scene.add(new THREE.HemisphereLight(0xffffff,0x9DB7D6,.95));
  const key=new THREE.DirectionalLight(0xffffff,.9);key.position.set(4,6,8);scene.add(key);
  const rim=new THREE.DirectionalLight(0xFFE2D2,.5);rim.position.set(-6,-2,-4);scene.add(rim);
  const M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.38,metalness:.05});
  const C={navy:0x102A43,petal:0xE6CFC2,blue:0x2A6496,white:0xF7F4F1,coral:0xE9A08E};
  const mk=[];
  // capsulă: două jumătăți colorate
  function pill(a,b){const g=new THREE.Group(),R=.42,L=.9;
    const h1=new THREE.Mesh(new THREE.CylinderGeometry(R,R,L/2,32),M(a));h1.position.y=L/4;
    const h2=new THREE.Mesh(new THREE.CylinderGeometry(R,R,L/2,32),M(b));h2.position.y=-L/4;
    const s1=new THREE.Mesh(new THREE.SphereGeometry(R,32,16,0,Math.PI*2,0,Math.PI/2),M(a));s1.position.y=L/2;
    const s2=new THREE.Mesh(new THREE.SphereGeometry(R,32,16,0,Math.PI*2,Math.PI/2,Math.PI/2),M(b));s2.position.y=-L/2;
    g.add(h1,h2,s1,s2);return g}
  function plus(c){const g=new THREE.Group(),m=M(c),o={depth:.42,bevelEnabled:true,bevelThickness:.1,bevelSize:.1,bevelSegments:4};
    const sh=new THREE.Shape(),a=.32,b=.95;sh.moveTo(-a,-b);sh.lineTo(a,-b);sh.lineTo(a,-a);sh.lineTo(b,-a);sh.lineTo(b,a);sh.lineTo(a,a);sh.lineTo(a,b);sh.lineTo(-a,b);sh.lineTo(-a,a);sh.lineTo(-b,a);sh.lineTo(-b,-a);sh.lineTo(-a,-a);sh.lineTo(-a,-b);
    const geo=new THREE.ExtrudeGeometry(sh,o);geo.center();g.add(new THREE.Mesh(geo,m));return g}
  function heart(c){const s=new THREE.Shape();s.moveTo(0,-.9);s.bezierCurveTo(-.2,-.6,-1.1,-.2,-1.1,.35);s.bezierCurveTo(-1.1,.85,-.55,1.05,0,.6);s.bezierCurveTo(.55,1.05,1.1,.85,1.1,.35);s.bezierCurveTo(1.1,-.2,.2,-.6,0,-.9);
    const geo=new THREE.ExtrudeGeometry(s,{depth:.45,bevelEnabled:true,bevelThickness:.16,bevelSize:.14,bevelSegments:6,curveSegments:24});geo.center();const g=new THREE.Group();g.add(new THREE.Mesh(geo,M(c)));g.scale.setScalar(.8);return g}
  function ring(c){const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.TorusGeometry(.55,.2,24,64),M(c)));return g}
  function ball(c,s=.35){const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.SphereGeometry(s,32,32),M(c)));return g}
  const items=[[heart(C.coral),-.6,.4,1.25],[pill(C.navy,C.white),2.2,1.4,1],[pill(C.blue,C.petal),-2.6,-1.3,.9],[plus(C.white),2.4,-1.4,.75],[plus(C.navy),-2.7,1.7,.55],
    [ring(C.petal),.9,-2.1,.9],[ball(C.navy,.3),3.3,.1,1],[ball(C.petal,.42),-1.2,2.3,1],[ball(C.white,.25),.6,2.4,1],[pill(C.petal,C.coral),.4,-.2,.7],[ring(C.navy),-3.4,-.1,.6],[ball(C.blue,.22),1.6,-2.8,1]];
  const world=new THREE.Group();scene.add(world);
  items.forEach(([o,x,y,s],i)=>{o.scale.multiplyScalar(s);o.position.set(x,y,(Math.random()-.5)*2);o.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3);
    o.userData={home:new THREE.Vector3(x,y,o.position.z),v:new THREE.Vector3(),spin:new THREE.Vector3((Math.random()-.5)*.012,(Math.random()-.5)*.012,(Math.random()-.5)*.01),ph:Math.random()*6};world.add(o);mk.push(o)});
  function size(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;cam.position.z=w<500?15:12;cam.updateProjectionMatrix()}
  size();addEventListener("resize",size);
  const ptr=new THREE.Vector3(99,99,0),ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,0,1),0),ndc=new THREE.Vector2();
  let rotY=0,rotTarget=0,drag=null,inside=false;
  tile.addEventListener("pointermove",e=>{const b=cv.getBoundingClientRect();ndc.set((e.clientX-b.left)/b.width*2-1,-((e.clientY-b.top)/b.height*2-1));ray.setFromCamera(ndc,cam);ray.ray.intersectPlane(plane,ptr);inside=true;
    if(drag){rotTarget=drag.r+(e.clientX-drag.x)*.008}});
  tile.addEventListener("pointerleave",()=>{inside=false;ptr.set(99,99,0)});
  tile.addEventListener("pointerdown",e=>{drag={x:e.clientX,r:rotTarget};tile.setPointerCapture(e.pointerId);
    mk.forEach(o=>{const d=o.position.clone().sub(ptr);const l=Math.max(.6,d.length());o.userData.v.add(d.normalize().multiplyScalar(1.4/l))})});
  tile.addEventListener("pointerup",()=>drag=null);
  let vis=true;if("IntersectionObserver" in window)new IntersectionObserver(es=>{vis=es[0].isIntersecting}).observe(tile);
  let t=0;
  function frame(){requestAnimationFrame(frame);if(!vis)return;t+=.016;
    rotY+=(rotTarget-rotY)*.08;world.rotation.y=rotY+Math.sin(t*.2)*.15;
    mk.forEach(o=>{const u=o.userData;
      const home=u.home.clone();home.y+=Math.sin(t*.9+u.ph)*.18;
      u.v.add(home.sub(o.position).multiplyScalar(.012));               // ressort spre poziția de bază
      if(inside&&!RM){const d=o.position.clone().sub(ptr);d.z=0;const l=d.length();if(l<2.2){u.v.add(d.normalize().multiplyScalar(.02*(2.2-l)))}} // se ferește de cursor
      u.v.multiplyScalar(.9);o.position.add(u.v);
      o.rotation.x+=u.spin.x+u.v.y*.05;o.rotation.y+=u.spin.y+u.v.x*.05;o.rotation.z+=u.spin.z});
    r.render(scene,cam)}
  frame();
  // la scroll, obiectele se ridică ușor
  if(HAS_GSAP&&!RM)gsap.to(world.position,{y:1.5,ease:"none",scrollTrigger:{trigger:"#t3d",start:"top top",end:"bottom top",scrub:true}});
})();

/* ---------------- motto: crucea se desenează ---------------- */
(function(){
  const p=$("#crossPath");if(!p)return;const L=p.getTotalLength();
  if(!HAS_GSAP||RM)return;
  p.style.strokeDasharray=L;p.style.strokeDashoffset=L;
  gsap.to(p,{strokeDashoffset:0,ease:"none",scrollTrigger:{trigger:".motto",start:"top 80%",end:"center 55%",scrub:true}});
})();

/* ---------------- după ce vin medicii din API ---------------- */
async function findNext(){
  const el=$("#nextSlot");let best=null;
  const res=await Promise.all(DOCS.map(d=>api("/api/public/slots?doctor="+d.id).then(r=>({d,r})).catch(()=>null)));
  for(const x of res){if(!x)continue;for(const day of x.r.days){const s=day.slots.find(s=>s.free);if(s){const k=day.day+s.t;if(!best||k<best.k)best={k,d:x.d,day:day.day,t:s.t}}break}}
  if(!best){el.textContent="Sună la recepție";return}
  const n=new Date(),today=n.getFullYear()+"-"+String(n.getMonth()+1).padStart(2,"0")+"-"+String(n.getDate()).padStart(2,"0");
  const label=best.day===addDaysStr(today,1)?"mâine":fmtShort(best.day);
  el.innerHTML=`<b style="font-size:clamp(1.6rem,2.6vw,2.2rem);margin:.2rem 0 .3rem">${label}, ${best.t}</b>${esc(best.d.name)}<br><button class="btn btn-gold btn-sm" style="margin-top:.7rem" id="takeNext">Ia ora asta</button>`;
  $("#takeNext").onclick=()=>{resetBooking();Object.assign(st,{spec:best.d.specs[0],doc:best.d.id,date:best.day,time:best.t,step:3});renderBooking();document.getElementById("programare").scrollIntoView({behavior:RM?"auto":"smooth"})};
}
function initModel(){
  $("#nDocs").textContent=DOCS.length;
  $("#faces").innerHTML=DOCS.map(d=>`<img src="${d.photo}" alt="" title="${esc(d.name)}">`).join("");
  findNext();
  // echipa
  $("#track").innerHTML=DOCS.map(d=>`<article class="dcard"><div class="ph"><img src="${d.photo}" alt="Portret ${esc(d.name)}" loading="lazy"></div>
    <div class="in"><span class="role">${esc(d.role)}</span><h3>${esc(d.name)}</h3><p>Consultă ${daysText(d)}</p><button class="btn btn-gold btn-sm" data-doc="${d.id}">Programează-te</button></div></article>`).join("");
  $("#track").addEventListener("click",e=>{const b=e.target.closest("[data-doc]");if(b){const d=docById(b.dataset.doc);goBook(d.specs[0],d.id)}});
  if(HAS_GSAP&&!RM){
    ScrollTrigger.matchMedia({"(min-width: 901px)":()=>{
      const pin=$("#teamPin"),track=$("#track");
      const dist=()=>Math.max(0,track.scrollWidth-pin.clientWidth);
      const tw=gsap.to(track,{x:()=>-dist(),ease:"none",scrollTrigger:{trigger:"#echipa",start:"top 12%",end:()=>"+="+dist(),pin:true,scrub:.6,invalidateOnRefresh:true,
        onUpdate:s=>{$("#tprog").style.width=(s.progress*100)+"%"}}});
      return()=>tw.kill();
    }});
  }
  // specialități în două benzi
  const chip=s=>{const ds=DOCS.filter(d=>d.specs.includes(s));return `<button class="chipb" data-spec="${esc(s)}"><img src="${ds[0].photo}" alt="">${s}</button>`};
  const a=SPECS.map(chip).join(""),b=[...SPECS].reverse().map(chip).join("");
  $("#marquee").innerHTML=`<div class="row">${a}${a}${a}${a}</div><div class="row rev">${b}${b}${b}${b}</div>`;
  $("#marquee").addEventListener("click",e=>{const c=e.target.closest("[data-spec]");if(c)goBook(c.dataset.spec)});
  if(HAS_GSAP)ScrollTrigger.refresh();
}
