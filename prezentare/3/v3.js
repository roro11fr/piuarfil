/* Piuarfil · varianta 3 „Trei petale”
   Erou: logoul Piuarfil (trei petale) în 3D, cu three.js, care se deschide și urmărește mouse-ul.
   Medici: un cerc 3D (CSS) cu portretele, care se rotește cu mouse-ul, degetul sau săgețile.
   Medicii, telefonul, linkul SPS (BOOKING_URL) și politica vin din /data.js, comun cu site-ul principal. */
let DOCS=[],SPECS=[],PHONE="0752 192 733";

function goBook(){
  if(window.BOOKING_URL){window.open(window.BOOKING_URL,"_blank","noopener");return}
  document.getElementById("programare").scrollIntoView({behavior:RM?"auto":"smooth"});
}
document.addEventListener("click",e=>{const a=e.target.closest("[data-privacy]");if(a){e.preventDefault();showPrivacy(PHONE)}});

/* antet opac după primul scroll */
(function(){const t=document.getElementById("top");const f=()=>t.classList.toggle("solid",scrollY>30);addEventListener("scroll",f,{passive:true});f()})();

/* apariții la derulare */
(function(){
  const els=document.querySelectorAll(".rv");
  if(RM||!("IntersectionObserver" in window)){els.forEach(e=>e.classList.add("in"));return}
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.15});
  els.forEach(e=>io.observe(e));
})();

/* ---------------- petalele 3D ---------------- */
(function petals(){
  const cv=document.getElementById("petals"),stage=document.getElementById("stage");
  const fail=()=>{document.body.classList.add("no-webgl");cv.style.display="none"};
  if(!window.THREE){fail();return}
  let r;
  try{r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});}catch(e){fail();return}
  r.setPixelRatio(Math.min(devicePixelRatio||1,2));
  r.outputEncoding=THREE.sRGBEncoding;
  

  const scene=new THREE.Scene();
  const cam=new THREE.PerspectiveCamera(30,1,.1,60);
  scene.add(new THREE.HemisphereLight(0xffffff,0xB9C9C0,.62));
  const key=new THREE.DirectionalLight(0xffffff,.95);key.position.set(3,5,5);scene.add(key);
  const warm=new THREE.DirectionalLight(0xFFE2CC,.6);warm.position.set(-5,1.5,2);scene.add(warm);
  const back=new THREE.DirectionalLight(0xDDEBE4,.5);back.position.set(0,3,-4);scene.add(back);

  /* o petală: rețea fină (fără fețe colțuroase), lată la mijloc, scobită spre privitor, cu vârful arcuit */
  function petalGeo(len,wid,cup,curl,col){
    const U=36,V=64,pos=[],nor=[],clr=[],idx=[];
    const c0=new THREE.Color(col).multiplyScalar(.72).convertSRGBToLinear(),c1=new THREE.Color(col).lerp(new THREE.Color(0xffffff),.12).convertSRGBToLinear();
    for(let j=0;j<=V;j++){const v=j/V;const w=wid*Math.pow(Math.sin(Math.PI*Math.min(1,v*1.02)),.75)*(1-.18*v);
      for(let i=0;i<=U;i++){const u=i/U*2-1;
        pos.push(u*w, v*len, cup*u*u*w - curl*v*v*len);
        const c=c0.clone().lerp(c1,Math.pow(v,.8));clr.push(c.r,c.g,c.b);}}
    for(let j=0;j<V;j++)for(let i=0;i<U;i++){const a=j*(U+1)+i,b=a+1,c=a+U+1,d=c+1;idx.push(a,c,b,b,c,d)}
    const g=new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute("color",new THREE.Float32BufferAttribute(clr,3));
    g.setIndex(idx);g.computeVertexNormals();return g;
  }
  const mat=()=>new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.55,metalness:0,clearcoat:.35,clearcoatRoughness:.5,side:THREE.DoubleSide});

  const flower=new THREE.Group();scene.add(flower);
  const mk=(len,wid,color)=>{const pivot=new THREE.Group();const m=new THREE.Mesh(petalGeo(len,wid,.55,.22,color),mat());pivot.add(m);flower.add(pivot);return pivot};
  const center=mk(2.0,.58,0xC7A792);
  const left=mk(1.7,.55,0x9E7C6B);
  const right=mk(1.7,.55,0xDDBB9C);
  left.position.set(-.04,-.02,-.06);right.position.set(.04,-.02,-.06);
  center.position.z=.06;

  /* umbra moale de sub floare */
  const sc=document.createElement("canvas");sc.width=sc.height=128;
  const sx=sc.getContext("2d");const gr=sx.createRadialGradient(64,64,0,64,64,64);
  gr.addColorStop(0,"rgba(23,51,45,.32)");gr.addColorStop(1,"rgba(23,51,45,0)");sx.fillStyle=gr;sx.fillRect(0,0,128,128);
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(2.5,1.0),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc),transparent:true,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;shadow.position.y=-.32;scene.add(shadow);

  /* polen: puncte mici care urcă încet */
  const N=150,pos=new Float32Array(N*3),spd=new Float32Array(N);
  for(let i=0;i<N;i++){pos[i*3]=(Math.random()-.5)*6;pos[i*3+1]=Math.random()*4.4-1;pos[i*3+2]=(Math.random()-.5)*3.5;spd[i]=.0018+Math.random()*.004}
  const pg=new THREE.BufferGeometry();pg.setAttribute("position",new THREE.BufferAttribute(pos,3));
  const dc=document.createElement("canvas");dc.width=dc.height=32;const dx=dc.getContext("2d");
  const dg=dx.createRadialGradient(16,16,0,16,16,16);dg.addColorStop(0,"rgba(255,255,255,1)");dg.addColorStop(1,"rgba(255,255,255,0)");dx.fillStyle=dg;dx.fillRect(0,0,32,32);
  const pollen=new THREE.Points(pg,new THREE.PointsMaterial({color:0xB89A86,size:.075,map:new THREE.CanvasTexture(dc),transparent:true,opacity:.7,depthWrite:false}));
  scene.add(pollen);

  let mobile=false;
  function size(){
    const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
    r.setSize(w,h,false);cam.aspect=w/h;
    mobile=w<600;
    cam.position.set(0,.95,mobile?7.2:6.6);cam.lookAt(0,.72,0);
    cam.updateProjectionMatrix();
  }
  new ResizeObserver(size).observe(stage);size();

  const mouse={x:0,y:0,tx:0,ty:0};
  addEventListener("pointermove",e=>{const b=stage.getBoundingClientRect();mouse.tx=((e.clientX-b.left)/b.width-.5)*2;mouse.ty=((e.clientY-b.top)/b.height-.5)*2},{passive:true});

  const ease=t=>1-Math.pow(1-t,3);
  const t0=performance.now();
  let visible=true;
  new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)loop()}).observe(stage);

  function pose(open,time){
    const breathe=RM?0:Math.sin(time*.9)*.045;
    const side=.14+.94*open;
    left.rotation.set(-.1*open,.12*open,side+breathe);
    right.rotation.set(-.1*open,-.12*open,-side-breathe);
    center.rotation.set(-.06+.1*(1-open)+(RM?0:Math.sin(time*.7)*.02),0,0);
    const s=.55+.45*open;flower.scale.setScalar((mobile?.86:.82)*s);
    shadow.scale.setScalar(.6+.4*open);
  }
  let raf=0;
  function frame(now){
    raf=0;
    const time=(now-t0)/1000;
    const open=RM?1:ease(Math.min(1,Math.max(0,(time-.25)/2.4)));
    mouse.x+=(mouse.tx-mouse.x)*.05;mouse.y+=(mouse.ty-mouse.y)*.05;
    const hero=stage.getBoundingClientRect();
    const sp=Math.min(1,Math.max(0,-hero.top/hero.height));
    pose(open,time);
    flower.rotation.y=(RM?0:Math.sin(time*.32)*.32)+mouse.x*.55+sp*1.6;
    flower.rotation.x=mouse.y*.18;
    flower.position.y=(RM?0:Math.sin(time*.8)*.04)-sp*.6;
    if(!RM){for(let i=0;i<N;i++){let y=pos[i*3+1]+spd[i];if(y>3.4)y=-1;pos[i*3+1]=y;pos[i*3]+=Math.sin(time*.5+i)*.0009}pg.attributes.position.needsUpdate=true}
    r.render(scene,cam);
    if(!RM&&visible&&!document.hidden)loop();
  }
  function loop(){if(!raf)raf=requestAnimationFrame(frame)}
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)loop()});
  if(RM){new ResizeObserver(()=>requestAnimationFrame(frame)).observe(stage)}
  loop();
})();

/* ---------------- cercul medicilor (CSS 3D) ---------------- */
function initRing(){
  const view=document.getElementById("ringView"),ring=document.getElementById("ring");
  const n=DOCS.length,step=360/n;
  ring.innerHTML=DOCS.map((d,i)=>`<div class="card3d" data-i="${i}"><img src="${d.photo}" alt="Portret ${esc(d.name)}" loading="lazy" draggable="false"><span>${esc(d.name)}</span></div>`).join("");
  const cards=[...ring.children];
  let R=300,angle=0,target=0,front=-1,dragging=false,moved=false,startX=0,startT=0,hover=false,lastAuto=performance.now();
  function measure(){const w=cards[0].offsetWidth||190;R=Math.round((w/2)/Math.tan(Math.PI/n)+22);cards.forEach((c,i)=>c.style.transform=`rotateY(${i*step}deg) translateZ(${R}px)`)}
  new ResizeObserver(measure).observe(view);measure();
  const nearest=i=>{const base=-i*step;const k=Math.round((angle-base)/360);return base+360*k};
  const go=i=>{target=nearest(((i%n)+n)%n);lastAuto=performance.now()};
  const cur=()=>((Math.round(-target/step)%n)+n)%n;
  function setWho(i){
    if(i===front)return;front=i;const d=DOCS[i];
    document.getElementById("whoName").textContent=d.name;
    document.getElementById("whoSpec").textContent=d.role;
  }
  function render(){
    angle+=(target-angle)*(RM?1:.09);
    ring.style.transform=`rotateX(-9deg) translateZ(${-R}px) rotateY(${angle}deg)`;
    cards.forEach((c,i)=>{
      let rel=((i*step+angle)%360+540)%360-180;
      const k=(Math.cos(rel*Math.PI/180)+1)/2;
      c.style.opacity=(.45+.55*k).toFixed(3);
      c.style.filter=`saturate(${(.35+.65*k).toFixed(2)}) brightness(${(.8+.2*k).toFixed(2)})`;
      c.style.zIndex=Math.round(k*100);
    });
    setWho(((Math.round(-angle/step)%n)+n)%n);
  }
  function tick(now){
    if(!RM&&!dragging&&!hover&&now-lastAuto>3800){go(cur()+1);}
    render();requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  view.addEventListener("pointerenter",()=>hover=true);
  view.addEventListener("pointerleave",()=>hover=false);
  view.addEventListener("pointerdown",e=>{dragging=true;moved=false;startX=e.clientX;startT=target;view.classList.add("drag");view.setPointerCapture(e.pointerId)});
  view.addEventListener("pointermove",e=>{if(!dragging)return;const dx=e.clientX-startX;if(Math.abs(dx)>4)moved=true;target=startT+dx*.35});
  const end=()=>{if(!dragging)return;dragging=false;view.classList.remove("drag");target=Math.round(target/step)*step;lastAuto=performance.now()};
  view.addEventListener("pointerup",end);view.addEventListener("pointercancel",end);
  view.addEventListener("click",e=>{if(moved)return;const c=e.target.closest(".card3d");if(c)go(+c.dataset.i)});
  view.tabIndex=0;
  view.addEventListener("keydown",e=>{if(e.key==="ArrowRight"){go(cur()+1);e.preventDefault()}if(e.key==="ArrowLeft"){go(cur()-1);e.preventDefault()}});
  document.getElementById("next").onclick=()=>go(cur()+1);
  document.getElementById("prev").onclick=()=>go(cur()-1);
  document.getElementById("whoBook").onclick=goBook;
  window.ringGo=go;
}

/* ---------------- specialități ---------------- */
function initSpecs(){
  document.getElementById("specs").innerHTML=SPECS.map(s=>{const ds=DOCS.filter(d=>d.specs.includes(s));
    return `<li><button type="button" data-spec="${esc(s)}"><span>${esc(s)}</span><span class="faces">${ds.map(d=>`<img src="${d.photo}" alt="" loading="lazy">`).join("")}</span></button></li>`}).join("");
  document.getElementById("specs").addEventListener("click",e=>{const b=e.target.closest("[data-spec]");if(!b)return;
    const i=DOCS.findIndex(d=>d.specs.includes(b.dataset.spec));window.ringGo&&window.ringGo(i);
    document.getElementById("medici").scrollIntoView({behavior:RM?"auto":"smooth"})});
}

document.addEventListener("DOMContentLoaded",async()=>{
  const r=await api("/api/public/doctors");
  DOCS=r.doctors;PHONE=r.phone;
  SPECS=[...new Set(DOCS.flatMap(d=>d.specs))];
  document.querySelectorAll(".phone").forEach(e=>e.textContent=PHONE);
  document.querySelectorAll(".phone-link").forEach(e=>e.href=telHref(PHONE));
  const bo=document.getElementById("bookOnline");if(bo&&window.BOOKING_URL){bo.href=window.BOOKING_URL;bo.hidden=false}
  initRing();initSpecs();
});
