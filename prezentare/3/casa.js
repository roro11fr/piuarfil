/* Piuarfil · varianta 3 „Casa cu cabinete”
   O machetă 3D a clinicii (three.js). La derulare acoperișul se ridică, iar camera trece prin fiecare cabinet,
   cu portretele medicilor pe pereți. Medicii, telefonul, linkul SPS și politica vin din /data.js. */
let DOCS=[],SPECS=[],PHONE="0752 192 733";
document.addEventListener("click",e=>{const a=e.target.closest("[data-privacy]");if(a){e.preventDefault();showPrivacy(PHONE)}});

/* cabinetele: specialitatea, locul în casă (coloană, rând) și o frază scurtă */
const ROOMS=[
  {spec:"Medicină de familie",   c:0,r:0,short:"Familie",    line:"Primul medic la care vii, pentru toată familia."},
  {spec:"Pediatrie",             c:1,r:0,short:"Pediatrie",  line:"Pentru cei mici, de la primele luni."},
  {spec:"Chirurgie pediatrică",  c:2,r:0,short:"Chirurgie",  line:"Consult chirurgical pentru copii."},
  {spec:"Ecografie generală",    c:3,r:0,short:"Ecografie",  line:"Ecografii, în aceeași clinică."},
  {spec:"Obstetrică-ginecologie",c:1,r:1,short:"Ginecologie",line:"Consultații de ginecologie și urmărirea sarcinii."},
  {spec:"Cardiologie",           c:2,r:1,short:"Cardiologie",line:"Pentru inimă, consult de specialitate."},
  {spec:"Stomatologie",          c:3,r:1,short:"Stomato",    line:"Patru medici stomatologi, în aceeași casă."},
];
const RECEPTION={c:0,r:1,short:"Recepție"};
const cellX=c=>-7.5+5*c, cellZ=r=>-2.5+5*r;

function roomSections(){
  const acts=`<div class="acts"><a class="btn btn-wine phone-link" href="${telHref(PHONE)}">Sună la recepție</a>${window.BOOKING_URL?`<a class="btn btn-soft" href="${esc(BOOKING_URL)}" target="_blank" rel="noopener">Programare online</a>`:""}</div>`;
  document.getElementById("rooms").innerHTML=ROOMS.map((R,i)=>{
    const ds=DOCS.filter(d=>d.specs.includes(R.spec));
    return `<section class="step" data-wp="room${i}"><div class="panel">
      <small>Cabinetul de ${esc(R.spec.toLowerCase())}</small>
      <h2>${esc(R.spec)}</h2>
      <p>${esc(R.line)}</p>
      <ul class="docs">${ds.map(d=>`<li><img src="${d.photo}" alt="">${esc(d.name)}</li>`).join("")}</ul>
      ${acts}</div></section>`}).join("");
}

function buildPlan(steps){
  const cells=[...ROOMS.map((R,i)=>({c:R.c,r:R.r,short:R.short,wp:"room"+i})),{...RECEPTION,wp:"reception"}];
  const grid=document.getElementById("planGrid");
  const ordered=[];for(let r=0;r<2;r++)for(let c=0;c<4;c++)ordered.push(cells.find(x=>x.c===c&&x.r===r));
  grid.innerHTML=ordered.map(x=>`<button type="button" data-wp="${x.wp}">${x.short}</button>`).join("");
  grid.addEventListener("click",e=>{const b=e.target.closest("[data-wp]");if(!b)return;
    const s=steps.find(s=>s.dataset.wp===b.dataset.wp);if(s)scrollTo({top:s.offsetTop+innerHeight*.05,behavior:RM?"auto":"smooth"})});
}

/* ======================= macheta 3D ======================= */
function buildScene(steps){
  const cv=document.getElementById("scene");
  const fail=()=>document.documentElement.classList.add("no-webgl");
  if(!window.THREE){fail();return null}
  let r;try{r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){fail();return null}
  const small=innerWidth<760;
  r.setPixelRatio(Math.min(devicePixelRatio||1,small?1.5:2));
  r.outputEncoding=THREE.sRGBEncoding;
  r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;

  const col=h=>new THREE.Color(h).convertSRGBToLinear();
  const scene=new THREE.Scene();
  const cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,200);

  scene.add(new THREE.HemisphereLight(0xffffff,0x8a3a48,.62));
  const sun=new THREE.DirectionalLight(0xfff1e8,.95);
  sun.position.set(14,24,10);sun.castShadow=true;
  sun.shadow.mapSize.set(small?1024:2048,small?1024:2048);
  Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18,near:1,far:70});
  sun.shadow.bias=-.0006;sun.shadow.radius=3;
  scene.add(sun);

  const mats={};
  const mat=(hex,opts={})=>{const k=hex+JSON.stringify(opts);return mats[k]||(mats[k]=new THREE.MeshStandardMaterial({color:col(hex),roughness:.82,metalness:0,...opts}))};
  function box(w,h,d,hex,x,y,z,parent=scene,opts){
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(hex,opts));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
  function cyl(rt,rb,h,hex,x,y,z,parent=scene,seg=20){
    const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),mat(hex));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
  function sph(rad,hex,x,y,z,parent=scene,opts){
    const m=new THREE.Mesh(new THREE.SphereGeometry(rad,24,16),mat(hex,opts));m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m}

  /* pământul: doar umbrele, peste fundalul vișiniu al paginii */
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(120,120),new THREE.ShadowMaterial({opacity:.28}));
  ground.rotation.x=-Math.PI/2;ground.position.y=-.3;ground.receiveShadow=true;scene.add(ground);

  const WALL="#FBF7F4",H=2.6,LOW=1.0;
  box(20.6,.3,10.6,"#EBD9D3",0,-.15,0);                       // soclul casei
  /* podelele cabinetelor, fiecare cu culoarea lui */
  const floors=["#F6D7C3","#CFE3D4","#D6DDF2","#F3E3B5","#F2D9CF","#E8D3EA","#F7C9C9","#CDEBEB"];
  for(let rr=0;rr<2;rr++)for(let c=0;c<4;c++){const f=box(4.86,.08,4.86,floors[rr*4+c],cellX(c),.04,cellZ(rr));f.castShadow=false}
  /* pereții din spate și din stânga, întregi */
  box(20.6,H,.3,WALL,0,H/2,-5.15);
  box(.3,H,10.6,WALL,-10.15,H/2,0);
  /* pereții dintre cabinete, joși, ca la o machetă */
  for(const x of[-5,0,5])box(.16,LOW,10,WALL,x,LOW/2,0);
  box(20,LOW,.16,WALL,0,LOW/2,0);
  /* pereții din față și din dreapta: se coboară când se ridică acoperișul */
  const front=new THREE.Group();scene.add(front);
  const fw=(w,x)=>{const m=box(w,H,.3,WALL,x,H/2,5.15,front);return m};
  fw(1.9,-9.35);fw(16.9,1.85);                                  // ușa e în dreptul recepției
  box(.3,H,10.6,WALL,10.15,H/2,0,front);
  box(1.9,.5,.3,WALL,-7.5,H-.25,5.15,front);                     // buiandrugul ușii
  /* firma de deasupra ușii */
  const signC=document.createElement("canvas");signC.width=512;signC.height=128;
  const sg=signC.getContext("2d");sg.fillStyle="#6E1A2B";sg.fillRect(0,0,512,128);sg.fillStyle="#FFFFFF";sg.font="600 64px Onest, sans-serif";sg.textAlign="center";sg.textBaseline="middle";sg.fillText("PIUARFIL",256,68);
  const signT=new THREE.CanvasTexture(signC);signT.encoding=THREE.sRGBEncoding;
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(3.2,.8),new THREE.MeshBasicMaterial({map:signT}));sign.position.set(-4.6,1.9,5.31);front.add(sign);
  /* ferestre pe fațadă */
  for(const x of[-1.2,3.8,8.2]){box(1.5,1.1,.06,"#F2C9C4",x,1.45,5.32,front)}
  for(const z of[-2.5,2.5]){box(.06,1.1,1.5,"#F2C9C4",10.32,1.45,z,front)}

  /* acoperișul */
  const roofShape=new THREE.Shape();roofShape.moveTo(-6,0);roofShape.lineTo(6,0);roofShape.lineTo(0,3.2);roofShape.lineTo(-6,0);
  const roofG=new THREE.ExtrudeGeometry(roofShape,{depth:21.6,bevelEnabled:false});roofG.translate(0,0,-10.8);
  const roofM=new THREE.MeshStandardMaterial({color:col("#A33A4C"),roughness:.7,transparent:true});
  const roof=new THREE.Mesh(roofG,roofM);roof.rotation.y=Math.PI/2;roof.position.y=H;roof.castShadow=true;scene.add(roof);
  const chim=box(.8,1.6,.8,"#8E2F40",4,H+2.2,-1.8);chim.material=roofM;

  /* copaci înfloriți în jur */
  for(const [x,z,s] of[[-13.5,-3,1.1],[-13,4,.9],[13.5,-2,1],[12.8,4.5,1.2],[-3,-8,1],[6,-8.2,.85],[-11,8.4,.8],[14.5,8,.9]]){
    cyl(.14*s,.18*s,1.2*s,"#6B3B2E",x,.6*s-.3,z);
    sph(.95*s,"#F2B8B5",x,1.6*s-.3,z);sph(.65*s,"#F7D3D0",x+.45*s,2.05*s-.3,z+.2*s);
  }
  /* aleea spre ușă */
  const path=box(1.8,.04,6,"#F7DCD8",-7.5,-.26,8.2);path.castShadow=false;

  /* ---------- mobilierul fiecărui cabinet ---------- */
  const WOOD="#C9A07E",WINE="#6E1A2B",WHITE="#FFFFFF",SOFT="#EADDE0";
  function room(c,rr){const g=new THREE.Group();g.position.set(cellX(c),0,cellZ(rr));scene.add(g);return g}
  function plant(g,x,z){cyl(.22,.17,.4,"#B9655A",x,.2,z,g);sph(.38,"#5E8C6A",x,.68,z,g);sph(.26,"#77A383",x+.18,.9,z+.1,g)}
  function bed(g,x,z,rot=0){const b=new THREE.Group();b.position.set(x,0,z);b.rotation.y=rot;g.add(b);
    box(2.0,.55,.85,"#D9CFD2",0,.3,0,b);box(2.0,.12,.85,WHITE,0,.63,0,b);box(.5,.12,.6,"#F2C9C4",-.7,.74,0,b);return b}
  function chair(g,x,z,hex="#8E2F40",rot=0){const ch=new THREE.Group();ch.position.set(x,0,z);ch.rotation.y=rot;g.add(ch);
    box(.5,.08,.5,hex,0,.45,0,ch);box(.5,.55,.08,hex,0,.72,-.22,ch);for(const[a,b]of[[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]])box(.05,.42,.05,"#5a2a33",a,.21,b,ch)}
  function desk(g,x,z){box(1.6,.08,.8,WOOD,x,.74,z,g);box(.08,.7,.7,WOOD,x-.74,.36,z,g);box(.08,.7,.7,WOOD,x+.74,.36,z,g)}
  function screenTex(draw,w=256,h=160){const cnv=document.createElement("canvas");cnv.width=w;cnv.height=h;const x=cnv.getContext("2d");draw(x,w,h);const t=new THREE.CanvasTexture(cnv);t.encoding=THREE.sRGBEncoding;return {cnv,x,t}}

  /* portrete pe peretele din spate al cabinetului */
  const loader=new THREE.TextureLoader();
  function portraits(g,list,wallZ,low){
    const n=list.length,w=n>2?.82:1.15,h=w*1.3,gap=.18,total=n*w+(n-1)*gap;
    list.forEach((d,i)=>{
      const x=-total/2+w/2+i*(w+gap),y=low?LOW+h/2+.05:1.45;
      const fr=box(w+.12,h+.12,.06,WINE,x,y,wallZ,g);fr.castShadow=false;
      const t=loader.load(d.photo);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;
      const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));p.position.set(x,y,wallZ+.04);g.add(p);
      if(low){box(.06,LOW+.05,.06,WINE,x,(LOW)/2,wallZ-.02,g)}
    });
  }
  const anim=[];
  ROOMS.forEach((R,i)=>{
    const g=room(R.c,R.r);const back=R.r===0;const wallZ=back?-2.32:-2.36;
    portraits(g,DOCS.filter(d=>d.specs.includes(R.spec)),wallZ,!back);
    plant(g,1.9,1.9);
    switch(R.spec){
      case "Medicină de familie":
        desk(g,-.2,-.8);chair(g,-.2,-1.5,WINE,0);chair(g,-.6,.1,"#D99A93",Math.PI);chair(g,.4,.1,"#D99A93",Math.PI);
        box(.45,1.7,1.3,WOOD,-2.0,.85,-.9,g);["#6E1A2B","#D99A93","#5E8C6A","#F3E3B5"].forEach((h,k)=>box(.35,.3,.22,h,-2.0,.35+k*.38,-1.35+k*.15,g));
        break;
      case "Pediatrie":
        box(1.1,.38,1.1,"#F3E3B5",-.6,.19,.3,g);chair(g,-1.4,.3,"#5E8C6A",Math.PI/2);chair(g,.2,.3,"#D99A93",-Math.PI/2);
        [["#D94A4A",0],["#F3C24A",1],["#4A7CD9",2]].forEach(([h,k])=>{const b=box(.38,.38,.38,h,1.1,.19+k*.39,-1.1,g);b.rotation.y=k*.35});
        sph(.28,"#F3C24A",-1.6,.28,1.4,g);bed(g,.6,-1.6);
        break;
      case "Chirurgie pediatrică":
        bed(g,0,-.7);
        cyl(.04,.04,2.1,"#9A9A9A",1.4,1.05,-1.6,g);const head=cyl(.42,.3,.16,WHITE,1.0,2.05,-1.2,g);head.rotation.z=.5;
        sph(.2,"#FFF6D6",1.0,1.95,-1.2,g,{emissive:col("#FFF0C0"),emissiveIntensity:.9});
        box(.7,.8,.5,"#D9CFD2",-1.5,.4,-1.6,g);
        break;
      case "Ecografie generală":{
        bed(g,-.4,-.4);
        box(.6,.9,.55,"#D9CFD2",1.25,.45,-1.4,g);
        const us=screenTex((x,w,h)=>{x.fillStyle="#111";x.fillRect(0,0,w,h);const gr=x.createRadialGradient(w/2,0,10,w/2,0,h);gr.addColorStop(0,"#bbb");gr.addColorStop(1,"#222");x.fillStyle=gr;x.beginPath();x.moveTo(w/2,8);x.arc(w/2,8,h-14,Math.PI*.28,Math.PI*.72);x.closePath();x.fill()});
        const scr=box(.9,.6,.08,"#2b2b2b",1.25,1.35,-1.55,g);const sp=new THREE.Mesh(new THREE.PlaneGeometry(.8,.5),new THREE.MeshBasicMaterial({map:us.t}));sp.position.set(1.25,1.35,-1.5);g.add(sp);
        chair(g,1.6,-.4,WINE,-Math.PI/2);
        break;}
      case "Obstetrică-ginecologie":
        bed(g,.1,-.7);
        [-.55,0,.55].forEach((dz,k)=>{const p=box(.06,1.6,.55,"#F2C9C4",-1.6+k*.08,.8,.4+dz,g);p.rotation.y=(k-1)*.35});
        desk(g,1.2,1.0);chair(g,1.2,1.6,WINE,Math.PI);
        break;
      case "Cardiologie":{
        bed(g,-.5,-.5);
        box(.6,.85,.55,"#D9CFD2",1.3,.42,-1.3,g);
        const ecg=screenTex((x,w,h)=>{x.fillStyle="#0E1F1A";x.fillRect(0,0,w,h)});
        box(.95,.65,.08,"#2b2b2b",1.3,1.3,-1.45,g);const ep=new THREE.Mesh(new THREE.PlaneGeometry(.85,.55),new THREE.MeshBasicMaterial({map:ecg.t}));ep.position.set(1.3,1.3,-1.4);g.add(ep);
        let px=0,last=ecg.cnv.height/2,frame=0;
        anim.push(()=>{if(++frame%2)return;const {x,cnv}=ecg;const w=cnv.width,h=cnv.height;
          x.fillStyle="rgba(14,31,26,.18)";x.fillRect(px,0,6,h);
          const ph=(px%64)/64;let y=h/2;if(ph>.40&&ph<.44)y=h/2-h*.32;else if(ph>.44&&ph<.48)y=h/2+h*.2;else if(ph>.6&&ph<.7)y=h/2-h*.08;
          x.strokeStyle="#5BF29A";x.lineWidth=3;x.beginPath();x.moveTo(px-3,last);x.lineTo(px+3,y);x.stroke();last=y;
          px+=6;if(px>w){px=0;x.fillStyle="#0E1F1A";x.fillRect(0,0,w,h)}ecg.t.needsUpdate=true});
        chair(g,-1.6,1.2,WINE,Math.PI*.75);
        break;}
      case "Stomatologie":{
        const ch=new THREE.Group();ch.position.set(-.2,0,.2);ch.rotation.y=-.5;g.add(ch);
        cyl(.3,.4,.4,"#D9CFD2",0,.2,0,ch);const seat=box(.7,.18,1.1,"#5EA7A7",0,.55,.1,ch);
        const bk=box(.7,.16,1.0,"#5EA7A7",0,.85,-.75,ch);bk.rotation.x=.75;box(.45,.14,.35,"#5EA7A7",0,1.22,-1.18,ch).rotation.x=.75;
        cyl(.05,.05,2.0,"#9A9A9A",.9,1.0,-.9,ch);box(.9,.06,.06,"#9A9A9A",.5,2.0,-.9,ch);
        const lamp=cyl(.22,.14,.14,WHITE,.1,1.9,-.9,ch);lamp.rotation.z=.6;
        sph(.12,"#FFF6D6",.1,1.82,-.9,ch,{emissive:col("#FFF0C0"),emissiveIntensity:.9});
        box(.9,.85,.5,WHITE,1.5,.42,-1.5,g);sph(.18,"#CDEBEB",-1.1,.6,.4,g);cyl(.05,.05,.5,"#9A9A9A",-1.1,.28,.4,g);
        break;}
    }
  });
  /* recepția */
  {const g=room(RECEPTION.c,RECEPTION.r);
    box(2.6,1.0,.55,WINE,0,.5,-1.2,g);box(2.7,.06,.7,WHITE,0,1.03,-1.2,g);box(.55,1.0,1.4,WINE,1.3,.5,-.7,g);
    chair(g,0,-1.9,"#D99A93",0);
    box(2.4,.4,.5,WOOD,-.4,.2,1.6,g);plant(g,-2.0,-2.0);plant(g,1.9,1.9);
    /* panou cu logoul deasupra peretelui */
    const lc=document.createElement("canvas");lc.width=512;lc.height=256;const lx=lc.getContext("2d");lx.fillStyle="#FFFFFF";lx.fillRect(0,0,512,256);
    lx.fillStyle="#6E1A2B";lx.font="64px Gloock, Georgia, serif";lx.textAlign="center";lx.fillText("Piuarfil",256,120);lx.font="500 26px Onest, sans-serif";lx.fillText("Dumnezeu în casa noastră",256,182);
    const lt=new THREE.CanvasTexture(lc);lt.encoding=THREE.sRGBEncoding;
    box(2.3,1.2,.06,WINE,0,LOW+.65,-2.36,g).castShadow=false;
    const lp=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.1),new THREE.MeshBasicMaterial({map:lt}));lp.position.set(0,LOW+.65,-2.32);g.add(lp);
    box(1.6,.03,1.0,"#D99A93",0,.1,2.2,g);
  }

  /* ---------- camera și traseul la derulare ---------- */
  const W={
    exterior:{t:[-2.2,1.0,2.6],z:.5,open:0,yaw:-.38},
    overview:{t:[0,.4,0],z:.78,open:1,yaw:0},
    reception:{t:[cellX(0),.9,cellZ(1)],z:2.35,open:1,yaw:.05},
    outside:{t:[-2.2,1.0,2.6],z:.5,open:0,yaw:.42},
  };
  ROOMS.forEach((R,i)=>W["room"+i]={t:[cellX(R.c),.9,cellZ(R.r)],z:2.35,open:1,yaw:(R.c-1.5)*.05});
  const keyOf=s=>({"0":"exterior","1":"overview"}[s.dataset.wp]||s.dataset.wp);
  const route=steps.map(s=>W[keyOf(s)]);

  const cur={t:new THREE.Vector3(...route[0].t),z:route[0].z,open:0,yaw:route[0].yaw};
  const want={t:new THREE.Vector3(),z:1,open:0,yaw:0};
  const mouse={x:0,tx:0};addEventListener("pointermove",e=>{mouse.tx=(e.clientX/innerWidth-.5)*2},{passive:true});
  const VIEW=13;let mobile=small;
  function size(){
    const w=innerWidth,h=innerHeight;mobile=w<760;r.setSize(w,h,false);
    const a=w/h,vh=mobile?VIEW*1.25:VIEW;
    cam.left=-vh*a/2;cam.right=vh*a/2;cam.top=vh/2;cam.bottom=-vh/2;
    if(mobile)cam.setViewOffset(w,h*1.32,0,h*.32,w,h);       // macheta sus, panoul jos
    else cam.setViewOffset(w*1.26,h,0,0,w,h);                  // macheta la dreapta, panoul la stânga
    cam.updateProjectionMatrix();
  }
  addEventListener("resize",size);size();

  const ss=t=>t*t*(3-2*t);
  function desired(){
    const y=scrollY;let i=0;
    for(let k=0;k<steps.length;k++)if(steps[k].offsetTop<=y+1)i=k;
    const a=route[i],b=route[Math.min(i+1,route.length-1)];
    const top=steps[i].offsetTop,next=i+1<steps.length?steps[i+1].offsetTop:top+steps[i].offsetHeight;
    const f=Math.min(1,Math.max(0,(y-top)/(next-top)));
    const k=ss(Math.min(1,Math.max(0,(f-.45)/.5)));
    want.t.set(a.t[0]+(b.t[0]-a.t[0])*k,a.t[1]+(b.t[1]-a.t[1])*k,a.t[2]+(b.t[2]-a.t[2])*k);
    want.z=a.z+(b.z-a.z)*k;want.open=a.open+(b.open-a.open)*k;want.yaw=a.yaw+(b.yaw-a.yaw)*k;
    return k<.5?i:Math.min(i+1,steps.length-1);
  }
  const DIR=new THREE.Vector3(1,1.12,1.2).normalize();
  let active=-1;
  function onActive(i){if(i===active)return;active=i;const wp=steps[i].dataset.wp;
    document.querySelectorAll("#planGrid button").forEach(b=>b.classList.toggle("on",b.dataset.wp===wp));
    const R=wp.startsWith("room")?ROOMS[+wp.slice(4)]:null;
    document.getElementById("planHere").textContent=R?R.spec:wp==="reception"?"Recepția":wp==="outside"?"Calea Națională 79":"Toată clinica";}
  let raf=0;
  function frame(){
    raf=0;
    onActive(desired());
    const k=RM?1:.075;
    cur.t.lerp(want.t,k);cur.z+=(want.z-cur.z)*k;cur.open+=(want.open-cur.open)*k;cur.yaw+=(want.yaw-cur.yaw)*k;
    mouse.x+=(mouse.tx-mouse.x)*.04;
    const yaw=cur.yaw+(RM?0:mouse.x*.06);
    const d=DIR.clone().applyAxisAngle(new THREE.Vector3(0,1,0),yaw);
    cam.position.copy(cur.t).addScaledVector(d,40);cam.lookAt(cur.t);
    cam.zoom=cur.z*(mobile?(.58+.24*cur.open):1);cam.updateProjectionMatrix();
    const o=cur.open;
    roof.position.y=H+o*7;roofM.opacity=Math.max(0,1-o*1.6);roofM.transparent=o>.01;roof.visible=chim.visible=o<.6;
    chim.position.y=H+2.2+o*7;
    front.scale.y=1-o*.8;front.visible=true;
    anim.forEach(f=>f());
    r.render(scene,cam);
    if(!document.hidden)raf=requestAnimationFrame(frame);
  }
  document.addEventListener("visibilitychange",()=>{if(!document.hidden&&!raf)raf=requestAnimationFrame(frame)});
  raf=requestAnimationFrame(frame);
  return true;
}

document.addEventListener("DOMContentLoaded",async()=>{
  const res=await api("/api/public/doctors");
  DOCS=res.doctors;PHONE=res.phone;SPECS=[...new Set(DOCS.flatMap(d=>d.specs))];
  roomSections();
  document.querySelectorAll(".phone").forEach(e=>e.textContent=PHONE);
  document.querySelectorAll(".phone-link").forEach(e=>e.href=telHref(PHONE));
  const bo=document.getElementById("bookOnline");if(bo&&window.BOOKING_URL){bo.href=window.BOOKING_URL;bo.hidden=false}
  const steps=[...document.querySelectorAll(".step")];
  buildPlan(steps);
  buildScene(steps);
});
