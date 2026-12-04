/* Architectural study for the Piuarfil family clinic. Coordinates are illustrative. */
(() => {
  const host = document.getElementById('scene');
  if (!host || !window.THREE) return;
  const T = THREE;
  let renderer;
  try { renderer = new T.WebGLRenderer({ antialias:true, alpha:true, stencil:true, powerPreference:'low-power',preserveDrawingBuffer:true }); }
  catch { return; }
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label','Machetă ilustrativă. Rotește prin tragere sau cu tastele săgeată stânga și dreapta. Tasta Home revine la vederea inițială.');
  renderer.debug.checkShaderErrors=false;
  renderer.setClearColor(0,0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,1.8));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .92;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  // Only the camera and window illumination change after the static scene is built.
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  const world = new T.Scene();
  const camera = new T.OrthographicCamera(-4,4,4,-4,.1,80);
  const model = new T.Group(); world.add(model);
  const ambient = new T.HemisphereLight(0xffefd7,0x829589,.98);
  const key = new T.DirectionalLight(0xffe1b0,1.55);
  key.position.set(-5,9,6);key.castShadow=true;
  Object.assign(key.shadow.camera,{left:-7,right:7,top:7,bottom:-7,far:28});
  key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.018;key.shadow.bias=-.00015;
  const rim = new T.DirectionalLight(0xb4e3e3,.43);rim.position.set(5,5,-4);
  world.add(ambient,key,rim);
  let seed=6237;
  function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
  const cache=new Map();
  function mat(color){
    if(!cache.has(color))cache.set(color,new T.MeshStandardMaterial({color:new T.Color(color).convertSRGBToLinear(),roughness:.82}));
    return cache.get(color);
  }
  function texture(w,h,paint){
    const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);
    const tex=new T.CanvasTexture(c);tex.encoding=T.sRGBEncoding;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return tex;
  }
  const plaster=new T.MeshStandardMaterial({color:0xe0dcd2,roughness:.93});
  plaster.color.convertSRGBToLinear();
  plaster.bumpMap=texture(128,128,(g,w,h)=>{
    g.fillStyle='#999';g.fillRect(0,0,w,h);
    for(let i=0;i<10000;i++){g.fillStyle=random()>.5?'#bcbcbc':'#777';g.fillRect(random()*w,random()*h,1,1)}
  });plaster.bumpMap.wrapS=plaster.bumpMap.wrapT=T.RepeatWrapping;plaster.bumpMap.repeat.set(3,2);plaster.bumpScale=.009;
  const frame=mat(0x292c30),bronze=mat(0xa58a5f);
  const boxGeo=new T.BoxGeometry(1,1,1), twigGeo=new T.CylinderGeometry(.70,1,1,7), leafGeo=new T.IcosahedronGeometry(1,0);
  const staticGroups=new Map(), dummy=new T.Object3D();
  let lobbyPart=false;
  function instance(geo,material,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){
    const id=geo.uuid+material.uuid+(lobbyPart?"/lobby":"");
    if(!staticGroups.has(id))staticGroups.set(id,{geo,material,lobbyPart,matrices:[]});
    dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();
    staticGroups.get(id).matrices.push(dummy.matrix.clone());
  }
  function box(x,y,z,w,h,d,m,rx=0,ry=0,rz=0){instance(boxGeo,m,x,y,z,w,h,d,rx,ry,rz)}
  function beam(a,b,r,m){
    const aa=new T.Vector3(...a),bb=new T.Vector3(...b),v=bb.clone().sub(aa);
    dummy.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());
    const e=new T.Euler().setFromQuaternion(dummy.quaternion);
    instance(twigGeo,m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,v.length(),r,e.x,e.y,e.z);
  }
  function mesh(geo,material,x,y,z){const obj=new T.Mesh(geo,material);obj.position.set(x,y,z);obj.castShadow=obj.receiveShadow=true;model.add(obj);return obj}
  function slab(w,d,h,y,r,material){
    const s=new T.Shape(),a=w/2,b=d/2;
    s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);
    s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
    const geo=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSegments:2,bevelSize:.025,bevelThickness:.025});
    geo.rotateX(-Math.PI/2);mesh(geo,material,0,y,0);
  }
  slab(6.6,4.90,.19,-.30,.42,mat(0x6a6957));slab(6.62,4.92,.025,-.115,.42,bronze);
  slab(6.6,4.90,.085,-.075,.42,mat(0x797872));
  // The stepped frontage, recessed balcony and signs follow the owner's exterior photograph.
  const metal=mat(0x42494a),concrete=mat(0xa6a39a),roofDeck=mat(0x777977);
  const front=.70,back=-1.52;
  const walls=[];
  function wing(x,w,face,top,reception=false){
    const d=face-back;
    if(reception){
      lobbyPart=true;
      // A recessed lobby behind the sliding glass, with solid returns around the opening.
      const recess=1.40,opening=1.12,edge=(w-opening)/2;
      // Leave a walk-through opening to the internal corridor.
      const left=x-w/2,right=x+w/2,doorLeft=-.32,doorRight=.025,rear=(face+back-recess)/2;
      box((left+doorLeft)/2,top/2,rear,doorLeft-left,top,d-recess,plaster);
      box((doorRight+right)/2,top/2,rear,right-doorRight,top,d-recess,plaster);
      box((doorLeft+doorRight)/2,(top+1.12)/2,rear,doorRight-doorLeft,top-1.12,d-recess,plaster);
      for(const side of [-1,1])box(x+side*(w-edge)/2,.70,face-recess/2,edge,1.40,recess,plaster);
      box(x,(top+1.40)/2,face-recess/2,w,top-1.40,recess,plaster);
      lobbyPart=false;
    }else box(x,top/2,(face+back)/2,w,top,d,plaster);
    box(x,top+.035,(face+back)/2,w+.025,.07,d+.025,metal);
    box(x,top+.075,(face+back)/2,w-.14,.035,d-.14,roofDeck);
    walls.push(new T.Box3(new T.Vector3(x-w/2,0,back),new T.Vector3(x+w/2,top+.09,face)));
  }
  wing(-1.43,1.77,front,2.74);wing(.22,1.53,.20,2.74,true);wing(1.70,1.41,.63,2.43);
  box(-.66,2.62,.49,3.32,.28,.66,plaster);
  box(-.66,2.77,.49,3.34,.04,.68,metal);
  box(.22,1.42,.51,1.59,.20,.69,concrete);
  // Individual room textures have depth cues, curtains and ceiling fixtures.
  const lights=[];
  function room(seedIndex){
    const map=texture(160,168,(g,w,h)=>{
      const grad=g.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#705837');grad.addColorStop(.31,'#dfba78');grad.addColorStop(.68,'#ffe6b4');grad.addColorStop(1,'#a1825c');g.fillStyle=grad;g.fillRect(0,0,w,h);
      g.fillStyle='#f6d79e';g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w*.78,23);g.lineTo(24,23);g.fill();
      g.fillStyle='#966f43';g.fillRect(25,24,2,121);g.fillRect(29,133,97,5);
      g.fillStyle='#d3b17e';g.fillRect(49,57,38,33);g.fillStyle='#8c8a67';g.fillRect(53,61,30,25);
      g.fillStyle='#796248';g.fillRect(12,117,43,9);g.fillRect(15,124,3,29);g.fillRect(51,123,3,32);
      for(let q=0;q<7;q++){g.fillStyle='rgba(255,244,217,'+(q%2?.13:.25)+')';g.fillRect(w-38+q*5,2,5,h)}
      g.fillStyle='#fbefd1';g.fillRect(48+seedIndex*6,14,30,3);
      g.fillStyle='rgba(208,227,217,.10)';g.beginPath();g.moveTo(0,12);g.lineTo(w,86);g.lineTo(w,109);g.lineTo(0,31);g.fill();
    });
    const m=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffe3ab,emissiveIntensity:.70,roughness:.32,metalness:.08});lights.push(m);return m;
  }
  const rooms=[room(0),room(1),room(2)];
  const windowPlane=new T.PlaneGeometry(1,1);
  const windowLightMap=new T.TextureLoader().load('assets/window-light.png',()=>invalidate());
  windowLightMap.encoding=T.sRGBEncoding;
  const windowLight=new T.MeshBasicMaterial({map:windowLightMap,transparent:true,opacity:0,depthWrite:false});
  windowLight.name='Sunlight through glass';
  const offices=[];
  const markerLayer=document.createElement('div');
  markerLayer.className='office-markers';
  markerLayer.setAttribute('role','group');
  markerLayer.setAttribute('aria-label','Cabinete virtuale pe machetă');
  function windowAt(x,y,z,w,h,ang,index,specialty){
    const c=Math.cos(ang),s=Math.sin(ang);
    function part(xx,yy,zz,ww,hh,dd,m){box(x+xx*c+zz*s,y+yy,z-xx*s+zz*c,ww,hh,dd,m,0,ang)}
    part(0,0,.026,w+.045,h+.045,.055,metal);part(0,0,.073,w,h,.032,frame);
    let glass=rooms[index%3];
    if(specialty){
      glass=glass.clone();
      const marker=document.createElement('button');
      marker.type='button';marker.className='office-marker';marker.hidden=true;
      marker.dataset.specialty=specialty;marker.setAttribute('aria-label','Vezi medicii · '+specialty);
      const label=document.createElement('span');label.textContent=specialty;marker.append(label);
      markerLayer.append(marker);
      const normal=new T.Vector3(s,0,c);
      const center=new T.Vector3(x,y,z).addScaledVector(normal,.145);
      offices.push({name:specialty,glass,marker,normal,center,width:w,height:h,index,glow:0,visible:false});
    }
    part(0,0,.10,w-.067,h-.068,.024,glass);part(0,0,.123,.027,h,.028,frame);
    instance(windowPlane,windowLight,x+.114*s,y,z+.114*c,w-.07,h-.07,1,0,ang);
    part(0,-h/2-.018,.075,w+.05,.028,.08,metal);
  }
  // The two visible signs are independent of the lighting and stay legible in daylight.
  function sign(label,x,y,z,w,h,lit=true){
    const tex=texture(768,128,(g,W,H)=>{
      const a=g.createLinearGradient(0,0,0,H);a.addColorStop(0,lit?'#eee1c6':'#d6cebe');a.addColorStop(.52,lit?'#fff1c8':'#d6cebe');a.addColorStop(1,'#cec3b1');g.fillStyle=a;g.fillRect(0,0,W,H);
      g.fillStyle='#24282b';g.textAlign='center';g.textBaseline='middle';g.font='600 '+(label.length>18?45:70)+'px Arial';g.fillText(label,W/2,H*.54,W*.92);
    });
    const m=new T.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0xffe6bc,emissiveIntensity:lit?.47:.1});
    box(x,y,z,w,h,.03,m);
  }
  const lantern=new T.MeshStandardMaterial({color:0xffdda0,emissive:0xffc26e,emissiveIntensity:1});
  sign('PIUMEDLINE',-.66,2.60,.84,3.22,.31);
  box(-.66,2.755,.858,3.20,.016,.018,lantern);box(-.66,2.425,.858,3.20,.012,.018,lantern);
  sign('— ARFIL MEDICAL —',.22,1.46,.90,1.70,.31);
  sign('NIMIC FĂRĂ DUMNEZEU',1.72,2.24,.655,1.35,.17,false);
  // A virtual specialty map, independent of the building's clinical floor plan.
  windowAt(-1.48,.76,front,.99,.78,0,0,'Medicină de familie');windowAt(-1.48,1.91,front,.99,.80,0,1,'Pediatrie');
  windowAt(.24,1.93,.20,.86,.65,0,1,'Obstetrică-ginecologie');
  const entryCenter=new T.Vector3(.22,.85,.30);
  const entryPlane=new T.Plane(new T.Vector3(0,0,1),-entryCenter.z);
  lobbyPart=true;
  const stone=mat(0xc9beab),oak=mat(0xa9825e);
  box(.22,.284,-.45,1.12,.036,1.54,stone);
  box(.404,.84,-1.179,.75,1.12,.025,oak);
  box(-.331,.84,-1.179,.018,1.12,.025,oak);
  box(-.147,1.258,-1.179,.35,.28,.025,oak);
  for(let i=0;i<21;i++)box(.085+i*.033,.85,-1.152,.012,1.08,.019,bronze);
  box(.396,.488,-.88,.62,.37,.22,mat(0xc5c1a8));
  box(.396,.679,-.88,.65,.024,.245,stone);
  box(.396,.427,-.765,.62,.006,.009,bronze);
  box(.50,.75,-.89,.145,.096,.018,frame);
  box(.50,.702,-.89,.028,.045,.02,metal);
  // A glazed stoneware vase with three olive sprigs sits on the counter.
  const bud=new T.SphereGeometry(1,12,8),ceramic=mat(0xb3bcaa);
  instance(bud,ceramic,.21,.728,-.845,.033,.043,.033);
  instance(twigGeo,ceramic,.21,.761,-.845,.014,.025,.014);
  for(const [dx,dz] of [[-.037,.012],[.009,-.016],[.045,.011]]){
    const base=[.21,.769,-.845],tip=[.21+dx,.906-Math.abs(dx)*.52,-.845+dz];
    beam(base,tip,.0023,mat(0x625e40));
    for(let i=1;i<=5;i++){
      const t=i/6,side=i%2?1:-1;
      instance(bud,mat(i%2?0x667454:0x849171),.21+dx*t+side*.009,.769+(tip[1]-.769)*t,-.845+dz*t,.005,.016,.005,0,dz*12,-side*.82);
    }
  }
  for(let i=0;i<17;i++)box(.103+i*.036,.371,-.764,.009,.126,.008,oak);
  const lobbyLight=new T.PointLight(0xffe6bf,0,1.58,2);
  // Keep the same shader when crossing the glass. The lamp gains intensity inside.
  lobbyLight.position.set(.13,1.28,-.48);lobbyLight.layers.enable(1);world.add(lobbyLight);
  for(const light of [ambient,key,rim])light.layers.enable(1);
  box(.22,1.37,-1.13,1.05,.012,.025,lantern);
  box(.22,1.388,-.29,.57,.012,.021,lantern);
  // A second doorway at the left of the desk leads to the consulting rooms.
  for(const x of [-.314,.020])box(x,.715,-1.146,.014,.825,.048,frame);
  box(-.147,1.119,-1.146,.35,.018,.048,frame);
  sign('Cabinete',-.147,1.17,-1.125,.25,.059,false);
  const nameplate=texture(768,220,(g,w,h)=>{
    g.fillStyle='#194237';g.fillRect(0,0,w,h);
    g.strokeStyle='#c2a778';g.lineWidth=3;g.strokeRect(12,12,w-24,h-24);
    g.fillStyle='#f8edd3';g.textAlign='center';g.font='86px Georgia';g.fillText('Piuarfil',w/2,115);
    g.font='30px Arial';g.fillText('R E C E P Ț I E',w/2,170);
  });
  box(.39,1.035,-1.122,.49,.141,.029,new T.MeshBasicMaterial({map:nameplate}));
  for(let i=0;i<5;i++)box(.22,.303,-1.08+i*.31,1.11,.001,.002,mat(0x9e9a87));
  box(.22,1.405,.267,1.16,.045,.089,metal);
  box(.22,.309,.267,1.14,.016,.085,bronze);
  lobbyPart=false;
  const doorGlass=new T.MeshStandardMaterial({color:0xb1d6cf,transparent:true,opacity:.27,roughness:.18,depthWrite:false});
  const safetyBand=new T.MeshBasicMaterial({color:0xe6e5d7,transparent:true,opacity:.62,depthWrite:false});
  const doorLeaves=[];
  function doorPanel(side,moving){
    const group=new T.Group();
    group.position.set(entryCenter.x+side*(moving?.136:.409),entryCenter.y,moving?.288:.244);
    model.add(group);
    function piece(x,y,w,h,d,m){
      const panel=new T.Mesh(boxGeo,m);panel.scale.set(w,h,d);panel.position.set(x,y,0);
      group.add(panel);
    }
    piece(0,0,.263,1.043,.012,doorGlass);
    for(const x of [-.132,.132])piece(x,0,.009,1.05,.021,metal);
    for(const y of [-.52,.52])piece(0,y,.27,.014,.023,metal);
    piece(0,-.015,.255,.017,.024,safetyBand);
    if(moving)doorLeaves.push({group,side,closed:group.position.x});
  }
  for(const side of [-1,1]){doorPanel(side,false);doorPanel(side,true)}
  windowAt(1.69,.67,.63,1.00,.68,0,1,'Stomatologie');windowAt(1.69,1.73,.63,1.00,.72,0,0,'Cardiologie');
  const sides=[
    [2.405,Math.PI/2,['Urologie','Endocrinologie','Alergologie','Neurochirurgie']],
    [-2.315,-Math.PI/2,['Chirurgie pediatrică','Ortopedie pediatrică','Ecografie generală','Neurologie pediatrică']]
  ];
  for(const [x,a,names] of sides)for(const [i,z] of [-.87,.05].entries()){
    windowAt(x,.72,z,.46,.54,a,i,names[i*2]);windowAt(x,1.79,z,.46,.61,a,i+1,names[i*2+1]);
  }
  windowAt(-1.15,1.48,back,.89,.73,Math.PI,0,'Ortodonție');
  windowAt(1.08,1.48,back,.89,.73,Math.PI,1,'Chirurgie dento-alveolară');
  const lampOrder=[...offices].sort((a,b)=>a.center.y-b.center.y||a.center.x-b.center.x||a.center.z-b.center.z);
  lampOrder.forEach((office,i)=>{office.lampStart=.31+.58*i/(lampOrder.length-1)});
  // Four treads, a side ramp and the cable handrail meet at the landing.
  for(let i=0;i<4;i++)box(.22,.036*(i+1),1.57-i*.14,1.45,.072*(i+1),.18,concrete);
  box(.22,.148,.71,1.49,.296,.94,concrete);
  const rampStart=-1.92,rampEnd=-.51,rampLength=rampEnd-rampStart;
  box((rampStart+rampEnd)/2,.136,1.15,rampLength,.07,.45,concrete,0,0,Math.atan(.28/rampLength));
  for(let j=0;j<4;j++){
    const t=j/3,x=rampStart+t*rampLength,y=.04+.28*t;
    box(x,y+.19,1.38,.018,.38,.018,metal);
  }
  for(const dy of [.13,.35])beam([rampStart,.04+dy,1.38],[rampEnd,.32+dy,1.38],.013,metal);
  for(const x of [-.47,.91]){
    for(const [z,y] of [[1.63,.085],[1.06,.30]])box(x,y+.17,z,.018,.34,.018,metal);
    for(const dy of [.15,.34])beam([x,.085+dy,1.63],[x,.30+dy,1.06],.014,metal);
  }
  const wash=texture(128,256,(g,w,h)=>{
    for(let j=0;j<h;j++){const v=Math.abs(j-h/2)/(h/2),width=1+v*v*60;
      const grad=g.createLinearGradient(w/2-width,0,w/2+width,0);
      grad.addColorStop(0,'rgba(255,230,177,0)');grad.addColorStop(.5,'rgba(255,234,191,'+(.78*(1-v)**.8)+')');grad.addColorStop(1,'rgba(255,230,177,0)');g.fillStyle=grad;g.fillRect(w/2-width,j,width*2,1);}
  });
  const wallLight=new T.MeshBasicMaterial({map:wash,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
  for(const [x,z] of [[-2.18,.72],[-.80,.72],[2.28,.65]]){
    const glow=mesh(new T.PlaneGeometry(.61,1.64),wallLight,x,1.30,z+.025);glow.castShadow=glow.receiveShadow=false;
    box(x,1.30,z+.055,.065,.09,.055,metal);
  }
  for(let i=0;i<13;i++)for(let j=0;j<4;j++)box(-2.70+i*.45,.041,1.63+j*.17,.44,.038,.16,mat(0xb7b0a1));
  const barks=[mat(0x635b43),mat(0x7d7357)];
  const greens=[0x697f55,0x7b8958,0x8e9963,0x526d50,0x9a9f65,0x71815a,0x586d4c].map(mat);
  function foliage(x,y,z,rx,ry,rz,count){
    for(let i=0;i<count;i++){
      const a=random()*Math.PI*2,l=random()*2-1,k=Math.sqrt(1-l*l),d=Math.cbrt(random());
      const size=(.07+random()*.08)*Math.max(rx,.38);
      instance(leafGeo,greens[Math.floor(random()*greens.length)],x+rx*k*Math.cos(a)*d,y+ry*l*d,z+rz*k*Math.sin(a)*d,size*1.35,size,size*.94,random(),a,0);
    }
  }
  function tree(x,z,h,r){
    beam([x,.03,z],[x+.03,h*.85,z],.05,barks[0]);
    for(let i=0;i<13;i++){
      const a=i*2.39,level=.32+i*.033,spread=r*(1-(level-.32)*1.3);
      const end=[x+Math.cos(a)*spread,h*(level+.20),z+Math.sin(a)*spread];
      beam([x,h*level,z],end,.032,barks[i%2]);
      foliage(...end,.42*r+.08,.20*h,.43*r+.08,150);
    }
    foliage(x,h*.92,z,r*.52,h*.19,r*.52,210);
  }
  // The garden sits behind the central wing, clear of the two lateral approaches.
  tree(-.38,-2.02,.92,.25);tree(.40,-2.12,.82,.22);
  for(const [x,y,z] of [[-.31,1.58,.65],[.72,1.58,.65],[-.57,.30,.89],[1.05,.30,.89]]){
    box(x,y+.09,z,.19,.18,.19,metal);beam([x,y+.16,z],[x,y+.48,z],.024,barks[0]);
    foliage(x,y+.40,z,.13,.15,.13,260);
  }
  for(const [x,z,r] of [[-2.1,1.38,.35],[-1.62,1.35,.27],[1.68,1.36,.25],[-2.65,.83,.33],[2.43,.09,.26],[1.64,-1.88,.34]]){
    instance(leafGeo,greens[3],x,.16,z,r,.19,r,0,0,0);foliage(x,.18,z,r,.21,r,150);
  }
  const grass=[mat(0x888a60),mat(0xa2a071)];
  for(let i=0;i<190;i++){
    const x=(random()-.5)*6.26,z=(random()-.5)*4.52;
    if(Math.abs(x)<2.33&&z>-1.63&&z<1.6 || (x> -1.32 && x<.2 && z>1))continue;
    instance(leafGeo,grass[i%2],x,.052,z,.015,.04+random()*.035,.015,0,random(),.2);
  }
  for(const {geo,material,matrices,lobbyPart} of staticGroups.values()){
    const inst=new T.InstancedMesh(geo,material,matrices.length);matrices.forEach((m,i)=>inst.setMatrixAt(i,m));
    if(lobbyPart)inst.layers.enable(1);
    inst.castShadow=inst.receiveShadow=material!==windowLight;model.add(inst);
  }
  host.append(canvas,markerLayer);
  const twilight=window.clinicTwilight;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const initial=-.38;
  const tours=[{angle:initial,zoom:1,look:1.26,height:5.25,x:0,z:0},{angle:-.09,zoom:1.63,look:1.04,height:3.1,x:.15,z:.67},{angle:-.56,zoom:1.38,look:.72,height:4.15,x:-.70,z:.95}];
  let view=tours[0],zoom=1,look=1.26,cameraHeight=5.25,focusX=0,focusZ=0;
  const tourBar=document.querySelector('.tour');
  function selectView(index){
    clearSelection();enteringReception=index===1;view=tours[index];goal=view.angle;
    tourBar.querySelectorAll('button').forEach(it=>it.setAttribute('aria-pressed',String(Number(it.dataset.view)===index)));
    invalidate();
  }
  tourBar.addEventListener('click',e=>{
    const button=e.target.closest('[data-view]');if(button)selectView(Number(button.dataset.view));
  });
  let doorProgress=0,doorTime=0,enteringReception=false;
  function animateDoors(){
    const target=Number(view===tours[1]&&zoom>1.18&&Math.cos(angle)>.65);
    const now=performance.now(),dt=Math.min(.09,(now-doorTime)/1000);doorTime=now;
    doorProgress=reduced.matches?target:doorProgress+Math.sign(target-doorProgress)*Math.min(Math.abs(target-doorProgress),dt/1.05);
    const slide=doorProgress*doorProgress*(3-2*doorProgress);
    for(const leaf of doorLeaves)leaf.group.position.x=leaf.closed+leaf.side*.271*slide;
    return target!==doorProgress;
  }
  let angle=initial+(reduced.matches?0:.18),goal=initial,frameId=0,pointer=null;
  const announcement=document.querySelector('.room-announcement');
  const raycaster=new T.Raycaster(),screen=new T.Vector2(),point=new T.Vector3(),forward=new T.Vector3();
  const surfaceRay=new T.Ray(),plane=new T.Plane();
  const visit=createOfficeVisit(T,renderer,world,host,markerLayer);
  const reception=createReception(T,renderer,world,host,markerLayer,offices,reduced,lobbyLight,{
    prepareRoom:visit.prepare,
    exit(){selectView(0);size();tourBar.querySelector('[data-view="1"]').focus({preventScroll:true})},
    enter(office,origin=true){choose(office,origin)}
  });
  function enterLobby(settled=false){
    enteringReception=false;
    reception.open(camera,new T.Vector3(focusX,look,focusZ),settled);
  }
  let highlighted=null,chosen=null;
  function clearSelection(){
    visit.cancel();
    highlighted?.marker.classList.remove('preview');host.classList.remove('over-office');
    chosen=null;highlighted=null;announcement.textContent='';
    markerLayer.querySelector('.chosen')?.classList.remove('chosen');
    invalidate();
  }
  function choose(office,fromReception=false){
    if(!office||visit.active)return;
    enteringReception=false;clearSelection();chosen=office;
    office.marker.classList.add('chosen');announcement.textContent=office.name;
    if(!fromReception)renderNow();
    const arrive=doctor=>document.dispatchEvent(new CustomEvent('room-enter',{detail:{specialty:office.name,doctor}}));
    visit.start(office,camera,new T.Vector3(focusX,look,focusZ),arrive,back=>{
      clearSelection();size();
      if(fromReception&&back)enterLobby(true);
    },fromReception);
  }
  function renderNow(){cancelAnimationFrame(frameId);render()}
  document.addEventListener('room-preview',event=>{
    const office=offices.find(room=>room.name===event.detail);
    if(!office||canvas.hidden||!host.classList.contains('ready'))return;
    event.preventDefault();choose(office);
  });
  function updateOffices(k,night){
    const w=host.clientWidth,h=host.clientHeight;
    camera.updateMatrixWorld();camera.getWorldDirection(forward);
    surfaceRay.direction.copy(forward).negate();
    let animating=false;
    for(const office of offices){
      const {glass,marker,normal,center,index}=office;
      const target=chosen===office ? 1 : (!chosen && highlighted===office ? .45 : 0);
      office.glow+=(target-office.glow)*(reduced.matches?1:Math.max(k,.38));
      animating ||= Math.abs(office.glow-target)>.006;
      const base=rooms[index%3];
      glass.color.copy(base.color);
      const lamp=T.MathUtils.smoothstep(night,office.lampStart,office.lampStart+.075);
      glass.emissiveIntensity=.02+lamp*(.54+(index%3)*.19)+office.glow*2.7;
      point.copy(center).project(camera);
      const px=(point.x+1)*w/2,py=(1-point.y)*h/2;
      surfaceRay.origin.copy(center);
      office.visible=normal.dot(forward)<-.22&&px>10&&px<w-10&&py>12&&py<h-12&&!walls.some(wall=>surfaceRay.intersectsBox(wall));
      // Grazing-angle windows remain pickable by their glass; omit crowded tags.
      marker.hidden=!office.visible||normal.dot(forward)>-.48;
      if(!marker.hidden){
        marker.style.left=px+'px';marker.style.top=py+'px';
        marker.classList.toggle('label-left',px>w*.64);
        marker.classList.toggle('label-right',px<w*.36);
      }
    }
    return animating;
  }
  function roomAt(e){
    const button=e.target.closest('.office-marker');
    if(button&&!button.hidden)return offices.find(office=>office.marker===button);
    const bounds=canvas.getBoundingClientRect();
    screen.set((e.clientX-bounds.left)/bounds.width*2-1,1-(e.clientY-bounds.top)/bounds.height*2);
    raycaster.setFromCamera(screen,camera);
    let picked=null,nearest=Infinity;
    for(const office of offices){
      if(!office.visible)continue;
      plane.setFromNormalAndCoplanarPoint(office.normal,office.center);
      if(!raycaster.ray.intersectPlane(plane,point))continue;
      const distance=point.distanceTo(raycaster.ray.origin);
      point.sub(office.center);
      const dx=point.x*office.normal.z-point.z*office.normal.x;
      if(Math.abs(dx)<=office.width/2&&Math.abs(point.y)<=office.height/2&&distance<nearest){picked=office;nearest=distance}
    }
    return picked;
  }
  function entranceAt(e){
    // roomAt has set the ray for this same pointer event on the canvas.
    if(e.target!==canvas||raycaster.ray.direction.z>=-.45||!raycaster.ray.intersectPlane(entryPlane,point))return false;
    if(Math.abs(point.x-entryCenter.x)>.55||Math.abs(point.y-entryCenter.y)>.54)return false;
    surfaceRay.origin.copy(point);surfaceRay.direction.copy(raycaster.ray.direction).negate();
    return !walls.some(wall=>surfaceRay.intersectsBox(wall));
  }
  function preview(office){
    if(chosen||highlighted===office)return;
    highlighted?.marker.classList.remove('preview');highlighted=office;
    highlighted?.marker.classList.add('preview');
    host.classList.toggle('over-office',!!office);invalidate();
  }
  function size(){
    if(visit.active||reception.active)return;
    const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
    const span=Math.max(5.35,8.85*h/w);camera.left=-span*w/h/2;camera.right=-camera.left;
    camera.top=span/2;camera.bottom=-span/2;camera.updateProjectionMatrix();renderer.setSize(w,h,false);invalidate();
  }
  function render(){
    frameId=0;if(visit.active||reception.active)return;
    const k=reduced.matches?1:.13;angle+=(goal-angle)*k;
    const night=twilight.progress,day=1-night;
    const amber=T.MathUtils.smoothstep(night,.06,.47)*(1-T.MathUtils.smoothstep(night,.52,.90));
    zoom+=(view.zoom-zoom)*k;look+=(view.look-look)*k;cameraHeight+=(view.height-cameraHeight)*k;focusX+=(view.x-focusX)*k;focusZ+=(view.z-focusZ)*k;
    camera.zoom=zoom;camera.updateProjectionMatrix();camera.position.set(focusX+Math.sin(angle)*13,cameraHeight,focusZ+Math.cos(angle)*13);camera.lookAt(focusX,look,focusZ);
    wallLight.opacity=.90-.78*day;
    key.intensity=.37+day*1.39;ambient.intensity=.29+day*.77;
    rim.intensity=.72-day*.34;
    key.color.setRGB(.62+.38*day+amber*.27,.77+.20*day-amber*.24,1-.06*day-amber*.51);
    lights.forEach((m,i)=>{m.emissiveIntensity=(.54+i*.19)*(1-day)+.02;m.color.setRGB(.10+.43*day,.13+.47*day,.17+.51*day)});
    const sunlight=1-T.MathUtils.smoothstep(night,.14,.72);
    windowLight.opacity=sunlight*(.26+.56*T.MathUtils.smoothstep(night,0,.32));
    windowLightMap.offset.y=.12*(1-sunlight);
    const glowing=updateOffices(k,night),sliding=animateDoors();
    lantern.emissiveIntensity=1.3*(1-day)+.1;
    renderer.render(world,camera);host.classList.add('ready');tourBar.hidden=false;
    if(enteringReception&&doorProgress===1){enterLobby();return}
    if(glowing || sliding || twilight.moving || Math.abs(goal-angle)>.0005 || Math.abs(zoom-view.zoom)>.0005 || Math.abs(cameraHeight-view.height)>.001)invalidate();
  }
  function invalidate(){if(!frameId)frameId=requestAnimationFrame(render)}
  host.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    clearSelection();
    const room=roomAt(e);
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY,angle:goal,drag:false,room,entrance:!room&&entranceAt(e)};
    e.target.setPointerCapture(e.pointerId);
  });
  host.addEventListener('pointermove',e=>{
    if(!pointer){
      if(e.pointerType==='mouse'){
        const room=roomAt(e);preview(room);host.classList.toggle('over-entry',!room&&entranceAt(e));
      }
      return;
    }
    if(pointer.id!==e.pointerId)return;
    const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
    if(Math.hypot(dx,dy)>7)pointer.drag=true;
    if(pointer.drag){enteringReception=false;goal=pointer.angle-dx*.012;invalidate()}
  });
  host.addEventListener('pointerup',e=>{
    if(pointer?.id!==e.pointerId)return;
    const start=pointer;pointer=null;
    if(start.drag||Math.hypot(e.clientX-start.x,e.clientY-start.y)>7)return;
    const room=roomAt(e);
    if(room&&room===start.room)choose(room);
    else if(!room&&start.entrance&&entranceAt(e))selectView(1);
  });
  for(const name of ['pointercancel','lostpointercapture'])host.addEventListener(name,()=>{pointer=null});
  host.addEventListener('pointerleave',()=>{host.classList.remove('over-entry');if(!pointer)preview(null)});
  markerLayer.addEventListener('click',e=>{if(e.detail===0)choose(roomAt(e))});
  markerLayer.addEventListener('focusin',e=>preview(roomAt(e)));
  markerLayer.addEventListener('focusout',()=>preview(null));
  window.addEventListener('pagehide',()=>{enteringReception=false;reception.close();clearSelection();size()});
  canvas.addEventListener('keydown',e=>{if(!['Home','ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();goal=e.key==='Home'?initial:goal+(e.key==='ArrowRight'?.2:-.2);invalidate()});
  document.addEventListener('clinic-theme',invalidate);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();enteringReception=false;reception.close();visit.finish(true);clearSelection();host.classList.remove('ready');tourBar.hidden=true;canvas.hidden=true;cancelAnimationFrame(frameId);frameId=0});
  canvas.addEventListener('webglcontextrestored',()=>{canvas.hidden=false;size()});
  if('ResizeObserver' in window)new ResizeObserver(size).observe(host);else window.addEventListener('resize',size);
  size();
})();
