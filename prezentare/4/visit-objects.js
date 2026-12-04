(() => {
  const panel=document.querySelector('.visit-art');
  if(!panel)return;
  const poster=panel.querySelector('img');
  const posters=['assets/vizita.webp','assets/adresa.webp','assets/orar.webp'];
  const questions=[...document.querySelectorAll('.questions details')];
  let changeModel;
  questions.forEach((question,i)=>question.addEventListener('toggle',()=>{
    if(!question.open&&Number(panel.dataset.object)!==i)return;
    const index=question.open?i:Math.max(0,questions.findIndex(item=>item.open));
    panel.dataset.object=String(index);poster.src=posters[index];changeModel?.(index);
  }));
  if(!window.THREE)return;
  const T=THREE;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let renderer,camera,world,current=0,from=0,transition=1,visible=false,raf=0,stamp=0;
  let tiltX=0,tiltY=0,yaw=0,pitch=0;
  const sets=[];
  const materials=new Map();
  function finish(color,metalness=0,roughness=.42){
    const id=[color,metalness,roughness].join('/');
    if(!materials.has(id))materials.set(id,new T.MeshStandardMaterial({color:new T.Color(color).convertSRGBToLinear(),metalness,roughness}));
    return materials.get(id);
  }
  function part(parent,geometry,material,x=0,y=0,z=0){
    const mesh=new T.Mesh(geometry,material);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  function rounded(w,h,r,depth){
    const s=new T.Shape(),x=-w/2,y=-h/2;
    s.moveTo(x+r,y);s.lineTo(-x-r,y);s.quadraticCurveTo(-x,y,-x,y+r);s.lineTo(-x,-y-r);
    s.quadraticCurveTo(-x,-y,-x-r,-y);s.lineTo(x+r,-y);s.quadraticCurveTo(x,-y,x,-y-r);
    s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
    return new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:.034,bevelThickness:.026,bevelSegments:3,curveSegments:18});
  }
  function tube(parent,points,r,mat){
    const path=new T.CatmullRomCurve3(points.map(([x,y,z=0])=>new T.Vector3(x,y,z)));
    return part(parent,new T.TubeGeometry(path,54,r,10,false),mat);
  }
  function disc(parent,x,y,z,r,depth,mat){
    const m=part(parent,new T.CylinderGeometry(r,r,depth,72),mat,x,y,z);m.rotation.x=Math.PI/2;return m;
  }
  function rim(parent,x,y,z,r,thickness,mat){return part(parent,new T.TorusGeometry(r,thickness,12,70),mat,x,y,z)}
  function oval(parent,x,y,z,sx,sy,sz,mat){
    const m=part(parent,new T.SphereGeometry(1,20,16),mat,x,y,z);m.scale.set(sx,sy,sz);return m;
  }
  function ink(parent,txt,x,y,z,w,h,color,italic=false){
    const c=document.createElement('canvas');c.width=640;c.height=128;
    const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;
    g.font=(italic?'italic ':'')+'84px Georgia';g.fillText(txt,320,65,620);
    const map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;
    return part(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z);
  }
  function build(){
    const gold=finish(0xc8a86d,.69,.27),silver=finish(0xd0d5ce,.76,.23);
    const green=finish(0x24483f,.15,.45),ivory=finish(0xece6d5,.10,.46),dark=finish(0x1b2b29,.13,.43);
    const groups=Array.from({length:3},()=>new T.Group());
    const [instrument,address,clock]=groups;
    const card=new T.Group();instrument.add(card);card.position.set(.66,.32,-.22);card.rotation.z=-.12;
    part(card,rounded(1.82,1.15,.095,.065),ivory);ink(card,'Piuarfil',0,.12,.099,1.1,.35,'#253d32',true);
    ink(card,'CONSULTAȚIE',0,-.20,.100,.87,.12,'#586757');
    // Continuous acoustic tubing, stainless ear tubes and a bell with a recessed diaphragm.
    tube(instrument,[[-.78,.05,.22],[-.91,-.44,.15],[-.62,-.89,.12],[.04,-.96,.14],[.66,-.78,.19],[.94,-.45,.25]],.077,green);
    for(const dir of [-1,1]){
      const x=-.78;
      tube(instrument,[[x,.03,.22],[x+dir*.18,.26,.23],[x+dir*.35,.49,.28]],.073,green);
      tube(instrument,[[x+dir*.34,.47,.28],[x+dir*.43,.77,.30],[x+dir*.36,.98,.30],[x+dir*.23,1.00,.31]],.035,silver);
      const tip=oval(instrument,x+dir*.21,1,.31,.11,.056,.055,dark);tip.rotation.z=dir*.22;
    }
    const bell=new T.Group();bell.position.set(1,-.38,.26);bell.rotation.y=-.19;instrument.add(bell);
    disc(bell,0,0,0,.32,.14,silver);disc(bell,0,0,.086,.293,.046,green);rim(bell,0,0,.12,.287,.024,gold);
    disc(bell,0,0,.122,.251,.015,ivory);rim(bell,0,0,.138,.212,.006,silver);
    const tile=new T.Group();tile.rotation.z=-.11;address.add(tile);
    part(tile,rounded(2.93,1.55,.14,.12),ivory,0,-.29,-.15);
    for(const [x,y,a,l] of [[-.40,-.33,.27,2.1],[-.64,-.42,-.8,1.34],[.51,-.22,-.87,1.5],[.12,.08,.23,2.25]]){
      const road=part(tile,new T.BoxGeometry(l,.035,.02),gold,x,y,.005);road.rotation.z=a;
    }
    const marker=new T.Shape();marker.moveTo(0,-.94);marker.bezierCurveTo(-.13,-.65,-.66,-.26,-.66,.25);marker.absarc(0,.25,.66,Math.PI,0,true);marker.bezierCurveTo(.66,-.23,.17,-.65,0,-.94);
    const hole=new T.Path();hole.absarc(0,.25,.25,0,Math.PI*2,false);marker.holes.push(hole);
    const pin=part(address,new T.ExtrudeGeometry(marker,{depth:.13,bevelEnabled:true,bevelThickness:.045,bevelSize:.035,bevelSegments:3,curveSegments:28}),green,.10,.26,.10);pin.rotation.z=-.08;
    rim(pin,0,.25,.177,.257,.018,gold);
    ink(address,'79',1.04,-.66,.065,.37,.22,'#42584a');
    disc(clock,0,0,0,1.02,.16,green);rim(clock,0,0,.12,.988,.047,gold);disc(clock,0,0,.13,.925,.029,ivory);
    for(let i=0;i<60;i++){
      const a=i/60*Math.PI*2,major=i%5===0;
      const tick=part(clock,new T.BoxGeometry(major?.028:.012,major?.115:.042,.014),major?green:gold,Math.sin(a)*.837,Math.cos(a)*.837,.16);tick.rotation.z=-a;
    }
    function hand(a,length,width,m){const n=part(clock,rounded(width,length,width*.4,.014),m,Math.sin(a)*length*.44,Math.cos(a)*length*.44,.205);n.rotation.z=-a}
    hand(-Math.PI/3,.48,.052,green);hand(Math.PI/3,.72,.035,gold);disc(clock,0,0,.258,.079,.04,gold);
    ink(clock,'Piuarfil',0,-.37,.166,.64,.19,'#516257',true);
    groups.forEach((g,i)=>{g.visible=i===current;world.add(g);sets.push(g)});
  }
  function init(){
    try{renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'})}catch{return}
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.outputEncoding=T.sRGBEncoding;
    renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
    world=new T.Scene();camera=new T.OrthographicCamera(-2,2,1.45,-1.45,.1,30);camera.position.z=7;
    // A small synthetic studio environment puts soft, elongated highlights on brass and steel.
    const environment=new T.Scene();environment.background=new T.Color(0x747971);
    for(const [x,y,z,sx,sy] of [[-3,3,3,3,6],[3,1,1,1,5],[0,4,-3,6,2]]){
      const soft=new T.Mesh(new T.PlaneGeometry(sx,sy),new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide}));
      soft.position.set(x,y,z);soft.lookAt(0,0,0);environment.add(soft);
    }
    const pmrem=new T.PMREMGenerator(renderer);world.environment=pmrem.fromScene(environment,.03).texture;pmrem.dispose();
    world.add(new T.HemisphereLight(0xfff3d9,0x879a91,.75));
    const key=new T.DirectionalLight(0xffecd4,1.4);key.position.set(-2,4,5);world.add(key);
    build();panel.append(renderer.domElement);
    renderer.domElement.addEventListener('webglcontextlost',()=>{panel.classList.remove('rendered');renderer.domElement.hidden=true;visible=false});
    size();
  }
  function size(){
    if(!renderer||!panel.clientWidth)return;const w=panel.clientWidth,h=panel.clientHeight;
    const half=Math.max(1.30,1.95*h/w);camera.top=half;camera.bottom=-half;camera.right=half*w/h;camera.left=-camera.right;
    camera.updateProjectionMatrix();renderer.setSize(w,h,false);invalidate();
  }
  function draw(now){
    raf=0;if(!visible||!renderer)return;
    const dt=Math.min(.07,(now-stamp)/1000||.016);stamp=now;
    transition=reduced.matches?1:Math.min(1,transition+dt*1.9);
    const phase=1-(1-transition)**3;
    yaw+=(tiltX-yaw)*.16;pitch+=(tiltY-pitch)*.16;
    sets.forEach((g,i)=>{
      const entering=i===current,leaving=i===from&&i!==current&&transition<.42;
      g.visible=entering||leaving;if(!g.visible)return;
      const t=entering?phase:1-Math.min(1,transition/.42);
      g.scale.setScalar(Math.max(.001,t));g.rotation.set(-.15+pitch,-.18+yaw+(entering?1-t:t-1)*.52,.045);
      g.position.y=(1-t)*(entering?-.18:.2);
    });
    renderer.render(world,camera);panel.classList.add('rendered');
    if(transition<1||Math.abs(tiltX-yaw)+Math.abs(tiltY-pitch)>.001)invalidate();
  }
  function invalidate(){if(visible&&!raf)raf=requestAnimationFrame(draw)}
  function select(index){
    if(index===current)return;from=current;current=index;transition=0;
    invalidate();
  }
  changeModel=select;
  panel.addEventListener('pointermove',event=>{
    if(reduced.matches||event.pointerType==='touch')return;
    const r=panel.getBoundingClientRect();tiltX=((event.clientX-r.left)/r.width-.5)*.37;tiltY=((event.clientY-r.top)/r.height-.5)*.25;invalidate();
  });
  panel.addEventListener('pointerleave',()=>{tiltX=tiltY=0;invalidate()});
  new ResizeObserver(size).observe(panel);
  const observe=entries=>{visible=entries[0].isIntersecting;if(visible){if(!renderer)init();invalidate()}};
  if('IntersectionObserver' in window)new IntersectionObserver(observe,{rootMargin:'100px'}).observe(panel);else observe([{isIntersecting:true}]);
})();
