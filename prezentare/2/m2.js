/* Model 2 „Casa luminată”: scena 3D, scroll, echipa în ferestre. Programarea vine din booking.js. */
const HAS_GSAP=!!(window.gsap&&window.ScrollTrigger);
if(HAS_GSAP)gsap.registerPlugin(ScrollTrigger);
addEventListener("scroll",()=>$("#top").classList.toggle("solid",scrollY>40),{passive:true});
document.addEventListener("click",e=>{const a=e.target.closest("[data-privacy]");if(a){e.preventDefault();showPrivacy(PHONE)}});

/* ---------------- scena 3D: casa-biserică de sticlă, cu ferestre aprinse ---------------- */
(function(){
  const cv=$("#scene");if(!window.THREE||!cv)return;
  let r;try{r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){return}
  r.setPixelRatio(Math.min(devicePixelRatio,2));r.outputEncoding=THREE.sRGBEncoding;
  const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x15122A,.045);
  const cam=new THREE.PerspectiveCamera(32,1,.1,200);
  const AMBER=0xF4B860,CANDLE=0xFFE6B8;

  scene.add(new THREE.HemisphereLight(0x8E80C8,0x15122A,.55));
  const moon=new THREE.DirectionalLight(0xBFB3FF,.55);moon.position.set(-6,8,4);scene.add(moon);
  const inside=new THREE.PointLight(AMBER,2.4,9,1.6);inside.position.set(0,1.1,0);scene.add(inside);
  const porch=new THREE.PointLight(AMBER,1.3,6,2);porch.position.set(0,.8,2.2);scene.add(porch);

  const house=new THREE.Group();scene.add(house);
  const glass=new THREE.MeshPhysicalMaterial({color:0xCFC6F2,roughness:.12,metalness:0,clearcoat:1,clearcoatRoughness:.15,transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false});
  const edgeMat=new THREE.LineBasicMaterial({color:0xF1D9B0,transparent:true,opacity:.75});
  const add=(geo,pos,rot)=>{const m=new THREE.Mesh(geo,glass);m.position.set(...pos);if(rot)m.rotation.set(...rot);house.add(m);
    const l=new THREE.LineSegments(new THREE.EdgesGeometry(geo,20),edgeMat);l.position.copy(m.position);l.rotation.copy(m.rotation);house.add(l);return m};
  // corpul casei
  add(new THREE.BoxGeometry(3.2,1.8,2.2),[0,.9,0]);
  // acoperișul în două ape
  const tri=new THREE.Shape();tri.moveTo(-1.85,0);tri.lineTo(0,1.15);tri.lineTo(1.85,0);tri.lineTo(-1.85,0);
  const roof=new THREE.ExtrudeGeometry(tri,{depth:2.6,bevelEnabled:false});roof.translate(0,0,-1.3);
  add(roof,[0,1.8,0]);
  // turnul cu vârf și crucea
  add(new THREE.BoxGeometry(.86,1.5,.86),[0,2.55,1.15]);
  const spire=new THREE.ConeGeometry(.66,1.25,4);spire.rotateY(Math.PI/4);add(spire,[0,3.92,1.15]);
  const crossM=new THREE.MeshBasicMaterial({color:CANDLE});
  const c1=new THREE.Mesh(new THREE.BoxGeometry(.07,.62,.07),crossM),c2=new THREE.Mesh(new THREE.BoxGeometry(.36,.07,.07),crossM);
  c1.position.set(0,4.85,1.15);c2.position.set(0,4.95,1.15);house.add(c1,c2);
  // ferestre arcuite aprinse
  const arch=(w,h)=>{const s=new THREE.Shape(),r2=w/2;s.moveTo(-r2,0);s.lineTo(-r2,h-r2);s.absarc(0,h-r2,r2,Math.PI,0,true);s.lineTo(r2,0);s.lineTo(-r2,0);return new THREE.ShapeGeometry(s,18)};
  const winMats=[];
  const win=(w,h,pos,ry=0)=>{const m=new THREE.MeshBasicMaterial({color:AMBER,transparent:true,opacity:.95});winMats.push(m);const g=new THREE.Mesh(arch(w,h),m);g.position.set(...pos);g.rotation.y=ry;house.add(g);return g};
  win(.42,.78,[-1.0,.55,1.105]);win(.42,.78,[1.0,.55,1.105]);
  win(.5,1.05,[0,0,1.105]); // ușa
  win(.3,.5,[0,2.55,1.585]); // fereastra turnului
  [-0.9,0,0.9].forEach(z=>{win(.36,.7,[1.605,.6,z],Math.PI/2);win(.36,.7,[-1.605,.6,z],-Math.PI/2)});
  // lumânări în interior
  for(let i=0;i<14;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(.035,8,8),new THREE.MeshBasicMaterial({color:CANDLE}));s.position.set((Math.random()-.5)*2.6,.25+Math.random()*.9,(Math.random()-.5)*1.6);house.add(s)}
  // halouri (strălucire falsă, fără post-procesare)
  const glowTex=(()=>{const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d"),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,"rgba(255,220,160,1)");g.addColorStop(.25,"rgba(244,184,96,.55)");g.addColorStop(1,"rgba(244,184,96,0)");x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
  const halo=(s,pos,o=.8)=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,opacity:o,depthWrite:false,blending:THREE.AdditiveBlending}));sp.scale.set(s,s,1);sp.position.set(...pos);house.add(sp);return sp};
  const halos=[halo(4.6,[0,.9,0],.55),halo(1.6,[-1,.95,1.2]),halo(1.6,[1,.95,1.2]),halo(2,[0,.55,1.25]),halo(1.3,[0,4.9,1.15],.9)];
  // dealul
  const hill=new THREE.Mesh(new THREE.CircleGeometry(9,64),new THREE.MeshStandardMaterial({color:0x15112A,roughness:1}));hill.rotation.x=-Math.PI/2;hill.position.y=-.01;scene.add(hill);
  const pool=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,opacity:.22,depthWrite:false,blending:THREE.AdditiveBlending}));pool.scale.set(7,1.6,1);pool.position.set(0,.05,1.6);scene.add(pool);
  // licurici și stele
  const ffN=110,ffG=new THREE.BufferGeometry(),ffP=new Float32Array(ffN*3),ffS=[];
  for(let i=0;i<ffN;i++){const a=Math.random()*Math.PI*2,rr=2.2+Math.random()*4.5;ffS.push([a,rr,.2+Math.random()*2.8,Math.random()*10]);}
  ffG.setAttribute("position",new THREE.BufferAttribute(ffP,3));
  const ff=new THREE.Points(ffG,new THREE.PointsMaterial({map:glowTex,size:.22,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:0xFFD9A0}));scene.add(ff);
  const stG=new THREE.BufferGeometry(),stP=new Float32Array(900*3);
  for(let i=0;i<900;i++){const t=Math.random()*Math.PI*2,p=Math.random()*Math.PI*.45;stP.set([Math.cos(t)*Math.sin(p)*60,Math.cos(p)*40+4,Math.sin(t)*Math.sin(p)*60-20],i*3)}
  stG.setAttribute("position",new THREE.BufferAttribute(stP,3));
  scene.add(new THREE.Points(stG,new THREE.PointsMaterial({color:0xE8E2FF,size:.12,transparent:true,opacity:.8,depthWrite:false})));

  function size(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;
    house.position.x=w>900?2.2:0;cam.updateProjectionMatrix()}
  size();addEventListener("resize",size);
  // traseul camerei, condus de scroll (0 → 1)
  const S={p:0,mx:0,my:0};
  if(HAS_GSAP&&!RM){
    gsap.to(S,{p:1,ease:"none",scrollTrigger:{trigger:"#hero",start:"top top",end:"bottom bottom",scrub:.8}});
    gsap.to(".hero-copy",{opacity:0,y:-60,ease:"none",scrollTrigger:{trigger:"#hero",start:"35% top",end:"75% top",scrub:true}});
  }
  addEventListener("pointermove",e=>{S.mx=e.clientX/innerWidth-.5;S.my=e.clientY/innerHeight-.5});
  let t=0,vis=true;
  if("IntersectionObserver" in window)new IntersectionObserver(es=>{vis=es[0].isIntersecting}).observe(cv);
  function frame(){
    requestAnimationFrame(frame);if(!vis)return;
    t+=.016;const p=S.p;
    const cx=(innerWidth>900?2.2:0);
    const mob=innerWidth<700;
    cam.position.set(cx-(mob?0:2.6)+Math.sin(t*.1)*.3+S.mx*.8-p*1.2, (mob?4.2:2.3)-p*.9-S.my*.4, (mob?19:11.5)-p*(mob?7:5.2));
    cam.lookAt(house.position.x-(innerWidth>900?2.4:0)*(1-p),(mob?-0.6:1.6)-p*.3,0);
    house.rotation.y=-.55+p*1.1+Math.sin(t*.15)*.05;
    // pâlpâirea lumânărilor
    const f=.85+Math.sin(t*7.3)*.06+Math.sin(t*13.1)*.04+Math.random()*.03;
    inside.intensity=2.4*f;winMats.forEach((m,i)=>m.opacity=.82+.13*Math.sin(t*5+i*1.7)*f);
    halos.forEach((h,i)=>h.material.opacity=(i?0.75:.5)*f);
    for(let i=0;i<ffN;i++){const s=ffS[i];const a=s[0]+t*.06*(i%2?1:-1);ffP.set([Math.cos(a)*s[1],s[2]+Math.sin(t*.8+s[3])*.25,Math.sin(a)*s[1]*.7],i*3)}
    ffG.attributes.position.needsUpdate=true;
    r.render(scene,cam);
  }
  frame();
})();

/* ---------------- motto: cuvintele se aprind pe rând ---------------- */
(function(){
  const h=$("#mottoText");h.innerHTML=h.textContent.split(" ").map(w=>`<span>${w}</span>`).join(" ");
  const spans=[...h.children];
  if(!HAS_GSAP||RM){spans.forEach(s=>s.classList.add("lit"));return}
  ScrollTrigger.create({trigger:"#motto",start:"top 75%",end:"center 45%",scrub:true,onUpdate:s=>{const n=Math.round(s.progress*spans.length);spans.forEach((sp,i)=>sp.classList.toggle("lit",i<n))}});
})();

/* ---------------- după ce vin medicii din API ---------------- */
function initModel(){
  $("#windows").innerHTML=DOCS.map(d=>`<button class="win" data-doc="${d.id}" aria-label="Programează-te la ${esc(d.name)}">
    <span class="frame"><img src="${d.photo}" alt="" loading="lazy"></span>
    <b>${esc(d.name)}</b><small>${esc(d.role)}${d.days&&d.days.length?"<br>Consultă "+daysText(d):""}</small>
    <span class="btn btn-gold btn-sm go">Programează-te</span></button>`).join("");
  $("#windows").addEventListener("click",e=>{const w=e.target.closest("[data-doc]");if(w){const d=docById(w.dataset.doc);goBook(d.specs[0],d.id)}});
  const wins=[...document.querySelectorAll(".win")];
  if(HAS_GSAP&&!RM&&$("#windows").getBoundingClientRect().top>innerHeight){
    ScrollTrigger.batch(wins,{start:"top 85%",once:true,onEnter:b=>b.forEach((w,i)=>setTimeout(()=>w.classList.add("lit"),i*180))});
  }else wins.forEach(w=>w.classList.add("lit"));
  $("#specs").innerHTML=SPECS.map(s=>{const ds=DOCS.filter(d=>d.specs.includes(s));return `<li data-spec="${esc(s)}" tabindex="0" role="button" aria-label="Programare la ${esc(s)}"><h3>${s}</h3><span class="faces">${ds.map(d=>`<img src="${d.photo}" alt="" title="${esc(d.name)}">`).join("")}</span></li>`}).join("");
  $("#specs").addEventListener("click",e=>{const l=e.target.closest("[data-spec]");if(l)goBook(l.dataset.spec)});
  $("#specs").addEventListener("keydown",e=>{if(e.key==="Enter"){const l=e.target.closest("[data-spec]");if(l)goBook(l.dataset.spec)}});
  if(HAS_GSAP)ScrollTrigger.refresh();
}
