/* A second camera frames the actual wall portrait while the visitor's camera stays parked. */
function createPortraitReading(T,roomCamera,reduced,wake){
  const closeup=new T.PerspectiveCamera(),target=new T.Vector3(),look=new T.Matrix4(),facing=new T.Quaternion();
  const origin=new T.Vector3(),end=new T.Vector3(),offset=new T.Vector3();
  const ease=t=>t*t*(3-2*t);
  let view=null;
  function clear(restoreFocus=true){
    if(!view)return;
    const {visit,card,opener}=view;view=null;
    card.remove();visit.overlay.classList.remove('reading-portrait');
    if(restoreFocus)opener.focus({preventScroll:true});
  }
  function close(){
    if(!view||view.closing)return;
    view.closing=true;view.last=performance.now();wake();
  }
  function setText(v){
    for(let i=0;i<v.pages.length;i++){
      const page=v.pages[i],selected=i===v.index;
      page.setAttribute('aria-hidden',String(!selected));
      page.children[1].id=selected?'portrait-reading-name':'';
      page.children[2].id=selected?'portrait-reading-bio':'';
    }
    v.copy.prepend(v.pages[v.index]);v.copy.scrollTop=0;v.textIndex=v.index;
  }
  function step(direction){
    const v=view;
    if(!v||v.closing||v.visit.rows.length<2)return;
    const index=(v.index+direction+v.visit.rows.length)%v.visit.rows.length;
    v.from.copy(v.focus);v.index=index;v.progress=0;
    v.duration=Math.min(1250,560+150*v.from.distanceTo(v.frames[index].panel.position));
    v.textStart=Number(v.copy.style.opacity||1);v.last=performance.now();wake();
  }
  function open(visit,frames){
    const row=visit.rows[visit.index];
    if(view||!row)return;
    const card=document.createElement('section'),dismiss=document.createElement('button');
    card.className='portrait-reading';card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');
    card.setAttribute('aria-labelledby','portrait-reading-name');card.setAttribute('aria-describedby','portrait-reading-bio');
    const copy=document.createElement('div');copy.className='reading-pages';
    copy.setAttribute('aria-live','polite');copy.setAttribute('aria-atomic','true');
    const pages=visit.rows.map((doctor,i)=>{
      const page=document.createElement('div'),specialty=document.createElement('p');
      const heading=document.createElement('h2'),bio=document.createElement('p');
      specialty.className='reading-specialty';specialty.textContent=visit.office.name+
        (visit.rows.length>1?' · '+(i+1)+' / '+visit.rows.length:'');
      heading.textContent='Dr. '+doctor.dataset.name;bio.textContent=doctor.dataset.bio;
      page.append(specialty,heading,bio);copy.append(page);return page;
    });
    if(visit.rows.length>1)card.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight');
    dismiss.type='button';dismiss.className='reading-close';dismiss.textContent='×';
    dismiss.setAttribute('aria-label','Închide rezumatul și revino în cabinet');dismiss.onclick=close;
    card.append(copy,dismiss);
    const opener=visit.overlay.contains(document.activeElement)?document.activeElement:visit.caption;
    const focus=frames[visit.index].panel.position.clone();
    view={visit,frames,index:visit.index,focus,from:focus.clone(),progress:1,copy,pages,
      card,dismiss,opener,amount:0,last:performance.now(),closing:false};
    setText(view);
    visit.overlay.append(card);visit.overlay.classList.add('reading-portrait');
    dismiss.focus({preventScroll:true});wake();
  }
  function draw(now,w,h){
    const v=view;
    if(!v)return roomCamera;
    const delta=Math.min(90,Math.max(0,now-v.last));v.last=now;
    v.amount=reduced.matches?Number(!v.closing):Math.min(1,Math.max(0,v.amount+delta/(v.closing?-440:620)));
    if(v.closing&&v.amount===0){clear();return roomCamera}
    const p=ease(v.amount),aspect=w/h,side=w>=540&&aspect>=1.3;
    const first=v.frames[v.visit.index].panel,panel=v.frames[v.index].panel,wall=first.parent;
    if(!v.closing&&v.progress<1){
      v.progress=reduced.matches?1:Math.min(1,v.progress+delta/v.duration);
      v.focus.lerpVectors(v.from,panel.position,ease(v.progress));
      if(v.progress>=.5&&v.textIndex!==v.index)setText(v);
      v.copy.style.opacity=String(v.progress<.5?v.textStart*(1-ease(v.progress*2)):ease(v.progress*2-1));
    }
    closeup.copy(roomCamera,false);
    first.getWorldPosition(origin);wall.localToWorld(target.copy(v.focus));
    const distance=origin.distanceTo(roomCamera.position),tan=Math.tan(roomCamera.fov*Math.PI/360);
    const frameHeight=first.scale.y*1.39,frameWidth=first.scale.x*1.05;
    const fit=Math.max(frameHeight/(2*tan*(side?.79:.50)),frameWidth/(2*tan*aspect*(side?.48:.83)));
    const approach=Math.max(.06,Math.min(.76,1-fit/Math.max(.001,distance)));
    // Track parallel to the pictures. The original visitor pose and selected doctor stay parked.
    end.copy(roomCamera.position).lerp(origin,approach).add(offset.subVectors(target,origin));
    wall.worldToLocal(end);end.x=Math.max(-2.51,Math.min(2.51,end.x));wall.localToWorld(end);
    closeup.position.lerp(end,p);
    look.lookAt(closeup.position,target,roomCamera.up);facing.setFromRotationMatrix(look);
    closeup.quaternion.slerp(facing,p);
    closeup.setViewOffset(w,h,side?w*.19*p:0,side?0:h*.166*p,w,h);
    closeup.updateMatrixWorld();
    v.card.style.opacity=String(Math.min(1,p*1.6));
    v.card.style.setProperty('--reading-shift',(1-p)*9+'px');
    return closeup;
  }
  function keydown(e){
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
    if(e.key==='Escape'){e.preventDefault();close()}
    if(e.key==='Tab'){e.preventDefault();view.dismiss.focus({preventScroll:true})}
  }
  return {open,clear,draw,keydown,step,camera:closeup,get active(){return !!view},
    get browsable(){return !!view&&!view.closing&&view.amount>0&&view.visit.rows.length>1},
    get animating(){return !!view&&(view.closing||view.amount<1||view.progress<1)}};
}

/* One furnished consultation room, positioned behind the selected opening. */
function createOfficeVisit(T, renderer, exterior, host, markers) {
  const canvas = renderer.domElement;
  const camera = new T.PerspectiveCamera(58, 1, .018, 90);
  const maskScene = new T.Scene();
  const aperture = new T.Mesh(new T.PlaneGeometry(1,1), new T.MeshBasicMaterial({
    colorWrite:false, depthWrite:true, stencilWrite:true, stencilRef:1,
    stencilFunc:T.AlwaysStencilFunc, stencilZPass:T.ReplaceStencilOp
  }));
  maskScene.add(aperture);
  const room = new T.Scene(), furniture = new T.Group();
  const ceilingLight=new T.HemisphereLight(0xfff3e5,0xc3c5b9,1.18);
  room.add(furniture,ceilingLight);
  const daylight = new T.DirectionalLight(0xffe6c6, 1.12);
  room.add(daylight,daylight.target);
  const wood = 0xb48b60, oak = 0xd8b78a, green = 0x406258, linen = 0xe9e3d6, dark = 0x384843;
  const materials = new Map(), cube = new T.BoxGeometry(1,1,1);
  const round = new T.CylinderGeometry(1,1,1,18);
  const leaf = new T.SphereGeometry(1,10,7);
  const frames=[],portraitInk=[];
  const imagePlane=new T.PlaneGeometry(.79,1.08),labelPlane=new T.PlaneGeometry(1,1);
  let built=false, sequence=null, frame=0, fade=0;
  let floorLight;
  const entrance=new T.Group(),windowFrame=new T.Group();
  const footprints=[],walkPlan=createRoomWalkPlan(T,footprints);
  const landing=new T.Mesh(new T.RingGeometry(.105,.132,48),new T.MeshBasicMaterial({
    color:0xffe6a3,transparent:true,opacity:.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2
  }));
  landing.rotation.x=-Math.PI/2;landing.visible=false;landing.raycast=()=>{};
  let decor,furnish,shadeFloor,idleTimer=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const inspection=createEcgView(reduced,wake);
  const reading=createPortraitReading(T,camera,reduced,wake);
  function material(color) {
    if (!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({
      color:new T.Color(color).convertSRGBToLinear(), roughness:.79,
      stencilWrite:true,stencilRef:1,stencilFunc:T.EqualStencilFunc
    }));
    return materials.get(color);
  }
  function item(geo,color,x,y,z,w,h,d) {
    const obj = new T.Mesh(geo,material(color));
    obj.position.set(x,y,z); obj.scale.set(w,h,d); furniture.add(obj); return obj;
  }
  function box(color,x,y,z,w,h,d) {return item(cube,color,x,y,z,w,h,d)}
  function curvedPanel(width,height,depth,radius) {
    const outline=new T.Shape(),w=width/2,h=height/2,r=radius;
    outline.moveTo(-w+r,-h);outline.lineTo(w-r,-h);outline.quadraticCurveTo(w,-h,w,-h+r);
    outline.lineTo(w,h-r);outline.quadraticCurveTo(w,h,w-r,h);outline.lineTo(-w+r,h);
    outline.quadraticCurveTo(-w,h,-w,h-r);outline.lineTo(-w,-h+r);outline.quadraticCurveTo(-w,-h,-w+r,-h);
    return new T.ExtrudeGeometry(outline,{depth,bevelEnabled:false,curveSegments:5}).translate(0,0,-depth/2);
  }

  function buildEntrance(){
    // The inside face of the entrance only appears after crossing the glass.
    furniture.add(entrance);entrance.add(windowFrame);entrance.visible=false;
    function part(parent,color,x,y,z,w,h,d){
      const m=new T.Mesh(cube,material(color));
      m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
    }
    part(entrance,linen,0,.03,.24,5.60,3.04,.10);
    part(entrance,oak,0,-1.36,.16,5.46,.095,.044);
    part(windowFrame,wood,0,0,.16,1.14,1.16,.045);
    const view=labelMap(640,420),g=view.ctx;
    const sky=g.createLinearGradient(0,0,0,420);sky.addColorStop(0,'#a5c9d4');
    sky.addColorStop(.64,'#f3edcf');sky.addColorStop(1,'#c1c79f');
    g.fillStyle=sky;g.fillRect(0,0,640,420);
    for(let n=0;n<3;n++){
      g.beginPath();g.moveTo(0,420);
      for(let x=0;x<=640;x+=4)g.lineTo(x,231+n*45+17*Math.sin(x*.012+n*2)+11*Math.sin(x*.023+n));
      g.lineTo(640,420);g.fillStyle=['#a9b99d','#91a889','#78937b'][n];g.fill();
    }
    // A village at the tree line gives the daylight view a sense of distance.
    for(let i=0;i<14;i++){
      const x=24+i*45+Math.sin(i*8)*14,y=258+9*Math.sin(x*.014);
      g.fillStyle='#e7dac0';g.fillRect(x,y,17,9);
      g.fillStyle=i%3?'#a89785':'#ac8976';
      g.beginPath();g.moveTo(x-3,y);g.lineTo(x+7,y-7);g.lineTo(x+14,y-7);
      g.lineTo(x+20,y+1);g.closePath();g.fill();
    }
    for(let i=0;i<110;i++){
      const x=i*6,y=281+12*Math.sin(x*.018),height=6+5*(1+Math.sin(i*2.7));
      g.fillStyle=i%3?'#839a88':'#90a28d';g.beginPath();g.ellipse(x,y,5,height,0,0,Math.PI*2);g.fill();
    }
    for(const [x,y,scale] of [[35,337,1.05],[59,340,.67],[584,323,.83],[608,326,1.13]]){
      g.save();g.translate(x,y);g.scale(scale,scale);
      g.fillStyle='#726f5a';g.fillRect(-3,-48,6,56);
      for(let j=0;j<52;j++){
        const a=j*2.4,r=Math.sqrt(j/52);
        g.fillStyle=['#7b9073','#8a9d77','#9caf85','#889e79'][j%4];
        g.beginPath();g.arc(Math.cos(a)*r*32,-58+Math.sin(a)*r*37,9+(j%4),0,Math.PI*2);g.fill();
      }
      g.restore();
    }
    const sheen=g.createLinearGradient(0,0,640,420);
    sheen.addColorStop(0,'rgba(255,251,226,.17)');sheen.addColorStop(.52,'rgba(255,255,255,0)');
    sheen.addColorStop(1,'rgba(209,231,236,.17)');g.fillStyle=sheen;g.fillRect(0,0,640,420);
    const glass=new T.MeshBasicMaterial({map:view.map,stencilWrite:true,stencilRef:1,stencilFunc:T.EqualStencilFunc});
    materials.set('window landscape',glass);view.map.needsUpdate=true;
    const dusk=labelMap(640,420),n=dusk.ctx;
    n.drawImage(g.canvas,0,0);
    n.fillStyle='rgba(12,27,51,.82)';n.fillRect(0,0,640,420);
    for(let i=0;i<82;i++){
      const x=(i*173.7)%640,y=(i*i*23.37)%202;
      n.fillStyle=i%4?'#a1aec4':'#e9dfbc';n.fillRect(x,y,1.5,1.5);
    }
    n.fillStyle='#efe6c8';n.beginPath();n.arc(462,72,16,0,Math.PI*2);n.fill();
    n.fillStyle='#ebc786';
    for(let i=1;i<14;i+=2)n.fillRect(27+i*45+Math.sin(i*8)*14,261+9*Math.sin((24+i*45+Math.sin(i*8)*14)*.014),3,3);
    dusk.map.needsUpdate=true;
    const pane=new T.Mesh(new T.PlaneGeometry(1,1),glass);
    pane.position.z=.13;pane.rotation.y=Math.PI;windowFrame.add(pane);
    const nightGlass=glass.clone();
    nightGlass.map=dusk.map;nightGlass.transparent=true;nightGlass.depthWrite=false;
    const nightPane=pane.clone();nightPane.material=nightGlass;nightPane.position.z=.128;
    windowFrame.add(nightPane);materials.set('night landscape',nightGlass);
    part(windowFrame,linen,0,0,.103,.035,1.02,.04);
    part(windowFrame,linen,0,-.55,.085,1.24,.05,.22);
    // A timber door, its hardware and a high window rail give the reverse view scale.
    part(entrance,wood,1.66,-.32,.154,1.18,2.18,.065);
    part(entrance,oak,1.66,-.34,.103,1.05,2.07,.041);
    part(entrance,green,1.66,.25,.073,.70,.51,.025);
    part(entrance,dark,1.27,-.44,.056,.055,.16,.038);
    part(entrance,dark,1.33,-.40,.029,.17,.027,.039);
    part(entrance,wood,-1.66,-.01,.12,1.01,.12,.064);
    for(const x of [-2,-1.66,-1.32])part(entrance,0xb08d5b,x,.02,.061,.035,.13,.073);
  }
  function parquet() {
    const {ctx:g,map}=labelMap(1024,768);
    let seed=127;
    const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
    // Stagger the joints and run the grain along the length of each board.
    for(let x=0;x<1024;x+=44){
      let y=-240*random();
      while(y<768){
        const length=180+random()*148;
        g.fillStyle=['#bda98f','#c2ac90','#c7b196','#c5af93','#cbb69d'][Math.floor(random()*5)];
        g.fillRect(x,y,44,length+1);
        g.fillStyle='rgba(92,72,48,.21)';g.fillRect(x,y,1,length);g.fillRect(x,y,44,1);
        for(let i=0;i<8;i++){
          const grain=x+2+random()*39;
          g.strokeStyle=i%3?'rgba(246,232,208,.16)':'rgba(107,80,54,.10)';
          g.lineWidth=.55+random();g.beginPath();g.moveTo(grain,y);
          g.bezierCurveTo(grain+4,y+length*.23,grain-3,y+length*.74,grain+1,y+length);g.stroke();
        }
        y+=length;
      }
    }

    map.needsUpdate=true;
    const floor=box(0xffffff,0,-1.45,-1.90,5.6,.08,4.35);
    floor.material=floor.material.clone();floor.material.map=map;materials.set('parquet',floor.material);
    floor.userData.floor=true;
    const clean=document.createElement('canvas');clean.width=1024;clean.height=768;
    clean.getContext('2d').drawImage(g.canvas,0,0);
    shadeFloor=blocks=>{
      g.drawImage(clean,0,0);
      for(const bounds of blocks){
        const center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
        g.save();g.translate((center.x+2.8)*1024/5.6,(center.z+4.075)*768/4.35);
        g.scale((size.x*.60+.13)*1024/5.6,(size.z*.60+.13)*768/4.35);
        const shade=g.createRadialGradient(0,0,0,0,0,1);
        shade.addColorStop(0,'rgba(63,49,38,.44)');shade.addColorStop(.58,'rgba(63,49,38,.20)');
        shade.addColorStop(1,'rgba(63,49,38,0)');g.fillStyle=shade;g.fillRect(-1,-1,2,2);g.restore();
      }
      map.needsUpdate=true;
    };
  }
  function buildRoom() {
    if (built) return;
    built=true;
    box(0xe6d9c7,0,.03,-4.04,5.6,3.04,.10);
    box(linen,-2.75,.03,-1.9,.12,3.04,4.35);
    box(0xd0d8c9,2.75,.03,-1.9,.12,3.04,4.35);
    box(0xf1ebdd,0,1.52,-1.9,5.6,.10,4.35);
    parquet();
    for(const x of [-2.66,2.66])box(oak,x,-1.36,-1.9,.045,.095,4.19);
    for(const z of [-2.8,-.72]){
      box(linen,0,1.448,z,1.18,.055,.36);
      box(0xffecc9,0,1.414,z,1.05,.014,.265);
    }

    for(const z of [-2.48,-.77]){
      item(round,0xb0936a,-2.62,.59,z,.067,.33,.067);
      item(round,0xf1dfb5,-2.62,.59,z,.070,.26,.070);
    }

    // Fluted oak, integrated shelving and a soft light along the back wall.
    box(0x9d7753,-1.94,.03,-3.96,1.58,2.94,.08);
    for(let i=0;i<17;i++)box(oak,-2.7+i*.092,.03,-3.90,.051,2.94,.075);
    box(0xffe5ad,.79,1.405,-3.95,3.81,.032,.055);

    // Broad leaves and a ceramic planter round off the waiting corner.
    item(round,0xb99776,2.25,-1.15,-3.68,.22,.48,.22).userData.solid=true;
    for(let i=0;i<13;i++){
      const a=i*2.39,y=-.71+(i%5)*.11,r=.16+(i%3)*.07;
      const l=item(leaf,i%2?0x4c7057:0x70896b,2.25+Math.sin(a)*r,y,-3.68+Math.cos(a)*r,.085,.29,.041);
      l.rotation.set(Math.cos(a)*.67,a,Math.sin(a)*.59);
    }
    // Bake warm indirect light and the contact shadows into the back wall.
    const wall = furniture.children[0], wash=labelMap(768,400), g=wash.ctx;
    const light=g.createLinearGradient(0,0,0,400);
    light.addColorStop(0,'#e1cda8');light.addColorStop(.10,'#fff7e7');
    light.addColorStop(.67,'#f3eddf');light.addColorStop(1,'#cabca9');
    g.fillStyle=light;g.fillRect(0,0,768,400);
    function shade(x,y,rx,ry,opacity){
      g.save();g.translate(x,y);g.scale(rx,ry);
      const soft=g.createRadialGradient(0,0,0,0,0,1);
      soft.addColorStop(0,'rgba(87,66,46,'+opacity+')');soft.addColorStop(1,'rgba(87,66,46,0)');
      g.fillStyle=soft;g.fillRect(-1,-1,2,2);g.restore();
    }
    shade(370,182,104,144,.29);shade(615,320,185,105,.26);
    wall.material=wall.material.clone();wall.material.map=wash.map;wash.map.needsUpdate=true;
    materials.set('wall wash',wall.material);

    // Keep the entire static interior to one draw per geometry/material pair.
    const batches=new Map();
    for(const obj of [...furniture.children]){

      obj.updateMatrix();
      if(obj.userData.solid){
        obj.geometry.computeBoundingBox();
        footprints.push(obj.geometry.boundingBox.clone().applyMatrix4(obj.matrix));
      }
      const key=obj.geometry.uuid+obj.material.uuid;
      if(!batches.has(key))batches.set(key,[]);
      batches.get(key).push(obj);furniture.remove(obj);
    }
    for(const objects of batches.values()){
      const first=objects[0], group=new T.InstancedMesh(first.geometry,first.material,objects.length);
      group.userData.floorInstances=new Set();
      objects.forEach((obj,i)=>{
        group.setMatrixAt(i,obj.matrix);
        if(obj.userData.floor)group.userData.floorInstances.add(i);
      });
      furniture.add(group);
    }
    buildEntrance();
    const lightMap=new T.TextureLoader().load('assets/window-light.png',wake);
    lightMap.encoding=T.sRGBEncoding;
    const lightMaterial=new T.MeshBasicMaterial({map:lightMap,transparent:true,depthWrite:false,
      stencilWrite:true,stencilRef:1,stencilFunc:T.EqualStencilFunc});
    materials.set('sunlit parquet',lightMaterial);
    floorLight=new T.Mesh(new T.PlaneGeometry(1,1),lightMaterial);
    floorLight.name='Window light on parquet';
    floorLight.rotation.x=-Math.PI/2;floorLight.position.y=-1.406;floorLight.raycast=()=>{};
    furniture.add(floorLight,landing);
    decor=createSpecialtyRooms(T,furniture,material,labelMap);
    furnish=createRoomFurnishings(T,furniture,material,curvedPanel);
  }
  function labelMap(w,h) {
    const sheet=document.createElement('canvas');sheet.width=w;sheet.height=h;
    const map=new T.CanvasTexture(sheet);map.encoding=T.sRGBEncoding;
    return {map,ctx:sheet.getContext('2d')};
  }
  function createFrame(index){
    const backing=box(wood,0,0,0,1,1,1),mat=box(0xf5eddf,0,0,0,1,1,1);
    const photo=labelMap(384,520),label=labelMap(768,116);
    function print(geometry,texture){
      const ink=material(0xffffff).clone();ink.map=texture.map;portraitInk.push(ink);
      const mesh=new T.Mesh(geometry,ink);furniture.add(mesh);return mesh;
    }
    const panel=print(imagePlane,photo),plaque=print(labelPlane,label);
    const pieces=[backing,mat,panel,plaque];
    for(const mesh of pieces)mesh.userData.portraitIndex=index;
    return {backing,mat,panel,plaque,photo,label,pieces};
  }
  function mountGallery(v){
    const count=Math.max(1,v.rows.length),single=count===1;
    const spacing=Math.min(1.19,5.40/count),scale=Math.min(1,(spacing-.06)/1.05);
    for(let i=0;i<Math.max(count,frames.length);i++){
      const f=frames[i]||(frames[i]=createFrame(i));
      for(const mesh of f.pieces)mesh.visible=i<count;
      if(i>=count)continue;
      const x=single?-.15:(i-(count-1)/2)*spacing,y=single?.30:.49;
      // Multi-portrait frames stand just proud of the oak fluting.
      const z=single?-3.849:-3.805;
      f.backing.position.set(x,y-.02,z-.106);f.backing.scale.set(1.05*scale,1.39*scale,.16);
      f.mat.position.set(x,y-.02,z-.021);f.mat.scale.set(.997*scale,1.34*scale,.036);
      f.panel.position.set(x,y,z);f.panel.scale.setScalar(scale);
      f.plaque.position.set(x,y-.80*scale,z-.008);f.plaque.scale.set(single?1.71:1.04*scale,single?.21:.162*scale,1);
      const row=v.rows[i],name=row?.dataset.name||'Piuarfil',g=f.photo.ctx,p=f.label.ctx;
      g.fillStyle='#284d41';g.fillRect(0,0,384,520);g.strokeStyle='#c9ac72';g.strokeRect(13,13,358,494);
      g.font='italic 100px Georgia';g.textAlign='center';g.fillStyle='#efe1bd';
      g.fillText(name.split(' ').map(s=>s[0]).slice(0,2).join(''),192,290);
      f.photo.map.needsUpdate=true;
      p.fillStyle='#ece4d6';p.fillRect(0,0,768,116);p.fillStyle='#264b40';p.textAlign='center';
      p.font='43px Georgia';p.fillText('Dr. '+name,384,52,735);
      p.font='27px sans-serif';p.fillText(v.office.name,384,94,733);f.label.map.needsUpdate=true;
      if(!row?.dataset.photo)continue;
      const img=new Image();
      img.onload=()=>{
        if(sequence!==v)return;
        const crop=Math.max(384/img.width,520/img.height);
        g.drawImage(img,(384-img.width*crop)/2,(520-img.height*crop)*.30,img.width*crop,img.height*crop);
        f.photo.map.needsUpdate=true;wake();
      };
      img.src=row.dataset.photo;
    }
  }
  function captionPortrait(v){
    v.caption.textContent='Dr. '+(v.rows[v.index]?.dataset.name||'Piuarfil');
    v.caption.setAttribute('aria-label','Citește rezumatul pentru '+v.caption.textContent);
    v.counter.textContent=(v.index+1)+' / '+v.rows.length;
  }
  const clamp=t=>Math.max(0,Math.min(1,t));
  function smooth(t){t=clamp(t);return t*t*(3-2*t)}
  const mix=(a,b,t)=>a+(b-a)*t;
  function reset(){
    if(!sequence)return;
    inspection.close(false);reading.clear(false);
    cancelAnimationFrame(frame);frame=0;clearTimeout(fade);clearTimeout(idleTimer);
    window.removeEventListener('resize',wake);document.removeEventListener('visibilitychange',wake);
    reduced.removeEventListener('change',wake);
    for(const node of sequence.background)node.inert=false;
    landing.visible=false;
    host.insertBefore(canvas,markers);canvas.style.removeProperty('transform');
    renderer.autoClear=true;
    renderer.setDrawingBufferSize(host.clientWidth,host.clientHeight,sequence.pixelRatio);
    sequence.overlay.remove();sequence=null;
  }
  function finish(immediate=false) {
    const v=sequence;if(!v||v.arrived)return;
    v.arrived=true;cancelAnimationFrame(frame);clearTimeout(idleTimer);
    for(const node of v.background)node.inert=false;
    v.arrive(v.rows[v.index]?.dataset.name);
    function done(){if(sequence===v){reset();v.onDone()}}
    if(immediate){done();return}
    v.overlay.classList.add('unveil');fade=setTimeout(done,430);
  }
  const dir=new T.Vector3(),aim=new T.Vector3(),relative=new T.Vector3();
  const ray=new T.Raycaster(),ndc=new T.Vector2();
  function surfaceAt(x,y,eye=camera){
    const b=canvas.getBoundingClientRect();
    ndc.set(2*(x-b.left)/b.width-1,1-2*(y-b.top)/b.height);
    ray.setFromCamera(ndc,eye);
    // Test the visible surface, including anything between the user and the photo.
    return ray.intersectObject(furniture,true).find(hit=>{
      for(let node=hit.object;node;node=node.parent)if(!node.visible)return false;
      return true;
    });
  }
  const turnAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
  const limitPitch=p=>Math.max(-1.16,Math.min(1.16,p));
  function walkTo(v,target){
    v.galleryOrigin=null;
    const points=walkPlan.route(v.position,target);
    if(points.length<2){v.walk=null;landing.visible=false;return}
    const stops=[0];
    for(let i=1;i<points.length;i++)stops.push(stops[i-1]+points[i].distanceTo(points[i-1]));
    const length=stops[stops.length-1],end=points[points.length-1];
    v.walk={points,stops,length,start:performance.now(),duration:Math.min(3200,350+length*620)};
    landing.position.set(end.x,-1.397,end.y);landing.visible=true;
  }
  function advanceWalk(v,now){
    const walk=v.walk;if(!walk)return;
    const fraction=reduced.matches?1:clamp((now-walk.start)/walk.duration);
    const travelled=smooth(fraction)*walk.length;
    let i=1;
    while(i<walk.stops.length-1&&walk.stops[i]<travelled)i++;
    const part=(travelled-walk.stops[i-1])/(walk.stops[i]-walk.stops[i-1]);
    v.position.copy(walk.points[i-1]).lerp(walk.points[i],part);
    landing.material.opacity=.88*(1-fraction**3);
    if(fraction===1){v.walk=null;landing.visible=false}
  }
  function portraitAngles(v,index=v.index){
    const target=frames[index].panel.position,dx=v.position.x-target.x,dz=v.position.y-target.z;
    return {yaw:Math.atan2(dx,dz),tilt:Math.atan2(-target.y,Math.hypot(dx,dz))};
  }
  function settleEntrance(v){
    v.settled=true;v.overlay.classList.add('settled');v.dock.hidden=false;
  }
  function guideEntrance(v,progress,z){
    // Slide the point of interest across the furniture before lifting the gaze to the doctor.
    const sights=v.layout.sights,detail=smooth((progress-.22)/.43),engage=smooth(progress/.34);
    const x=mix(sights[0].x,sights[1].x,detail),y=mix(sights[0].y,sights[1].y,detail);
    const depth=z-mix(sights[0].z,sights[1].z,detail);
    const dx=v.home.x-x;
    const yaw=Math.atan2(dx,depth)*engage;
    const tilt=Math.atan2(-y,Math.hypot(dx,depth))*engage;
    const portrait=portraitAngles(v),finish=smooth((progress-.59)/.41);
    v.yaw=mix(yaw,portrait.yaw,finish);v.tilt=mix(tilt,portrait.tilt,finish);
  }
  function ecgWithinReach(v){
    const monitor=v.theme.ecgMonitor;
    return !!monitor&&Math.hypot(v.position.x-monitor.position.x,v.position.y-monitor.position.z)<=1.1;
  }
  const ortho=new T.OrthographicCamera();
  function wake(){
    clearTimeout(idleTimer);
    if(!frame&&sequence&&!sequence.arrived&&!document.hidden)frame=requestAnimationFrame(drawFlight);
  }
  document.addEventListener('clinic-theme',wake);
  function lightRoom(office){
    const night=window.clinicTwilight.progress;
    materials.get('night landscape').opacity=night;
    ceilingLight.intensity=1.18-.22*night;
    daylight.intensity=1.12-.39*night;
    const light=1-T.MathUtils.smoothstep(night,.14,.72);
    floorLight.material.opacity=light*(.32+.54*T.MathUtils.smoothstep(night,0,.32));
    const length=1.9+night*1.25;
    floorLight.scale.set(office.width*1.82,length,1);
    floorLight.position.set(.35+night*.24,-1.406,-.22-length/2);
  }
  function drawFlight(now) {
    frame=0;
    const v=sequence;if(!v||v.arrived)return;
    // Keep the passage legible even when the first GPU frame compiles slowly.
    const elapsed=Math.min(90,Math.max(0,now-v.previous));
    v.elapsed+=elapsed;v.previous=now;
    const t=reduced.matches||v.settled||v.fromReception?1:clamp(v.elapsed/2050), grow=smooth(t/.45);
    const W=v.overlay.clientWidth,H=v.overlay.clientHeight;
    if(v.width!==W||v.heightPx!==H){
      v.width=W;v.heightPx=H;
      walkPlan.layout(v.layout.blocks);
      if(v.settled){
        v.position.copy(walkPlan.nearest(v.position));
        if(v.walk)walkTo(v,v.walk.points[v.walk.points.length-1]);
      }
      renderer.setDrawingBufferSize(W,H,Math.min(v.pixelRatio,1.5,Math.sqrt(1500000/(W*H))));
    }
    if(inspection.active){
      if(inspection.draw(now)&&!document.hidden)idleTimer=setTimeout(wake,40);
      return;
    }
    const w=mix(v.bounds.width,W,grow),h=mix(v.bounds.height,H,grow);
    canvas.style.transform='translate('+v.bounds.left*(1-grow)+'px,'+v.bounds.top*(1-grow)+'px) scale('+w/W+','+h/H+')';
    const turn=smooth(t/.48);
    const heading=v.angle+v.turn*turn, pitch=v.pitch*(1-turn);
    dir.set(Math.sin(heading)*Math.cos(pitch),Math.sin(pitch),Math.cos(heading)*Math.cos(pitch));
    const travel=smooth(Math.min(1,t/.94));
    const distance=v.fromReception&&!reduced.matches?mix(-.07,v.home.y,smooth(v.elapsed/1000)):(v.distance-v.home.y)*Math.pow(1-travel,1.38)+v.home.y;
    aim.copy(v.focus).lerp(v.entry,turn);
    camera.position.copy(aim).addScaledVector(dir,distance);
    // The window flight owns translation. The interior tour takes over the gaze only after crossing.
    if(v.revealAt===null&&turn===1&&distance<=0)v.revealAt=v.elapsed;
    const reveal=reduced.matches?1:v.revealAt===null?0:clamp((v.elapsed-v.revealAt)/2150);
    v.landed=t===1;
    if(!v.settled&&v.revealAt!==null)guideEntrance(v,reveal,distance);
    if(v.settled){
      advanceWalk(v,now);
      if(v.returning){
        const motion=v.returning,progress=reduced.matches?1:clamp((now-motion.start)/motion.duration);
        const ease=smooth(progress);
        if(motion.to)v.position.copy(motion.from).lerp(motion.to,ease);
        const target=motion.look||portraitAngles(v);
        v.yaw=turnAngle(motion.yaw+turnAngle(target.yaw-motion.yaw)*ease);
        v.tilt=mix(motion.tilt,target.tilt,ease);
        if(progress===1)v.returning=null;
      }
      camera.position.set(v.position.x,0,v.position.y);
      furniture.localToWorld(camera.position);
      const target=portraitAngles(v);
      v.center.hidden=!v.returning&&Math.abs(turnAngle(v.yaw-target.yaw))+Math.abs(v.tilt-target.tilt)<.035;
    }
    if(v.settled||v.revealAt!==null){
      const gaze=heading+v.yaw;
      dir.set(Math.sin(gaze)*Math.cos(v.tilt),Math.sin(v.tilt),Math.cos(gaze)*Math.cos(v.tilt));
    }
    camera.lookAt(aim.copy(camera.position).sub(dir));camera.updateMatrixWorld();
    camera.aspect=w/h;
    const blend=smooth(t/.40);
    // Preserve the portrait and some furniture around it on tall phone displays.
    const aspect=w/h,baseLens=mix(82,60,smooth((aspect-.55)/.65));
    // Keep a horizontal field of 48 degrees around the bed and console on narrow phones.
    const pairLens=2*Math.atan(Math.tan(24*Math.PI/180)/aspect)*180/Math.PI;
    const lens=v.theme.kind==='ultrasound'?Math.max(baseLens,Math.min(94,pairLens)):baseLens;
    camera.fov=mix(v.startFov,lens,blend);camera.updateProjectionMatrix();
    // Normalize both projection matrices at the starting focal plane. This
    // preserves the exact framing of the idle orthographic view on frame one.
    if(blend<1){
      ortho.left=-v.height*w/h/2;ortho.right=-ortho.left;ortho.top=v.height/2;ortho.bottom=-ortho.top;
      ortho.near=camera.near;ortho.far=camera.far;ortho.updateProjectionMatrix();
      for(let i=0;i<16;i++)camera.projectionMatrix.elements[i]=mix(ortho.projectionMatrix.elements[i],camera.projectionMatrix.elements[i]/v.distance,blend);
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    }
    const inside=t>.48&&relative.copy(camera.position).sub(v.office.center).dot(v.office.normal)<.06;
    if(inside!==v.inside){
      v.inside=inside;
      entrance.visible=inside;
      for(const m of [...materials.values(),...portraitInk,...decor.printedMaterials])m.stencilFunc=inside?T.AlwaysStencilFunc:T.EqualStencilFunc;
      v.overlay.classList.toggle('inside',inside);
    }
    renderer.clear(true,true,true);
    if(!inside){
      renderer.render(exterior,camera);
      renderer.render(maskScene,camera);
      renderer.clearDepth();
    }

    if(v.theme.animated&&!reduced.matches&&now-v.lastTrace>=65){
      decor.drawScreen(now);v.lastTrace=now;
    }
    const rimFading=v.theme.ecgMonitor&&decor.lightEcgRim(v.settled&&ecgWithinReach(v),elapsed,reduced.matches);
    lightRoom(v.office);
    renderer.render(room,reading.draw(now,W,H));
    if(v.landed&&reveal===1&&!v.settled)settleEntrance(v);
    if(!v.settled||v.returning||v.walk||rimFading||reading.animating||window.clinicTwilight.moving)frame=requestAnimationFrame(drawFlight);
    else if(v.theme.animated&&!reduced.matches&&!document.hidden)idleTimer=setTimeout(wake,70);
  }
  function start(office,from,focus,arrive,onDone,fromReception=false) {
    reset();buildRoom();
    lightRoom(office);
    windowFrame.scale.set(office.width,office.height,1);
    const rows=Array.from(document.querySelectorAll('.roster li')).filter(
      row=>row.dataset.specialties.split('|').includes(office.name));
    const theme=decor.configure(office.name,rows.length);
    const layout=furnish(theme.kind,theme.accent);
    decor.place(layout.anchor);shadeFloor([...footprints,...layout.blocks]);
    material(green).color.setHex(theme.accent).convertSRGBToLinear();
    const index=Math.max(0,rows.findIndex(row=>row.querySelector('[aria-current=true]')));
    const origin=document.activeElement===document.getElementById('room-picker')?document.activeElement:office.marker;
    const overlay=document.createElement('div');overlay.className='office-visit';
    overlay.tabIndex=-1;overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');
    overlay.setAttribute('aria-label','Cabinet virtual · '+office.name);
    const title=document.createElement('div');title.className='visit-room-name';title.textContent=office.name;
    const button=(label,cls)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cls;return b};
    overlay.classList.toggle('from-reception',fromReception);
    const returnLabel=fromReception==='hall'?'Înapoi pe hol':fromReception?'Înapoi la recepție':'Înapoi la machetă';
    const profile=button('Vezi profilul','visit-skip'), back=button(returnLabel,'visit-back');
    const dock=document.createElement('div');dock.className='room-team';dock.hidden=true;
    const caption=button('','room-doctor');caption.setAttribute('aria-haspopup','dialog');caption.setAttribute('aria-live','polite');
    const counter=document.createElement('span');counter.className='room-index';
    const prev=button('Anterior','room-prev'), next=button('Următor','room-next');
    prev.setAttribute('aria-label','Medicul anterior');next.setAttribute('aria-label','Medicul următor');
    const nav=document.createElement('div');nav.className='room-browse';nav.append(prev,counter,next);
    const hint=document.createElement('small');hint.className='swipe-hint';
    hint.textContent='Atinge tabloul pentru rezumat sau podeaua pentru mers. Glisează pentru a privi în jur.'+(rows.length>1?' Pe tablou, glisează pentru alt medic.':'');
    dock.append(caption);
    if(rows.length>1)dock.append(nav);
    dock.append(hint);
    const center=button('Înapoi la portret','room-center');center.hidden=true;
    const legend=document.createElement('div');legend.className='visit-legend';legend.append(title,dock);
    const bounds=canvas.getBoundingClientRect(), delta=from.position.clone().sub(focus);
    const distance=delta.length(),angle=Math.atan2(delta.x,delta.z),theta=Math.atan2(office.normal.x,office.normal.z);
    const height=(from.top-from.bottom)/from.zoom;
    const entry=office.center.clone().add(new T.Vector3(-office.normal.z,0,office.normal.x).multiplyScalar(office.width*.18));
    const home=new T.Vector2(-office.width*.18,-.71);
    const background=[...document.querySelectorAll('.opening,.paper,body>footer')].filter(el=>!el.inert);
    document.body.append(overlay);legend.prepend(center);overlay.append(canvas,legend,back,profile);
    for(const node of background)node.inert=true;
    const v=sequence={office,overlay,arrive,onDone,bounds,focus,entry,angle,distance,height,fromReception,
      pitch:Math.asin(delta.y/distance),turn:Math.atan2(Math.sin(theta-angle),Math.cos(theta-angle)),
      startFov:2*Math.atan(height/(2*distance))*180/Math.PI,pixelRatio:renderer.getPixelRatio(),inside:null,
      elapsed:0,previous:performance.now(),rows,index,caption,counter,dock,background,theme,
      lastTrace:-Infinity,yaw:0,tilt:0,center,returning:null,
      home,position:home.clone(),revealAt:null,landed:false,layout,walk:null};
    function facePortrait(){
      v.returning={start:performance.now(),duration:320,yaw:turnAngle(v.yaw),tilt:v.tilt};wake();
    }
    function monitorWithinReach(hit){
      return ecgWithinReach(v)&&hit?.object.parent===theme.ecgMonitor;
    }
    function readPortrait(){
      if(v.arrived||!v.settled||reading.active||inspection.active)return;
      v.walk=null;v.returning=null;landing.visible=false;
      reading.open(v,frames);
    }
    caption.onclick=readPortrait;
    function openEcg(){
      if(v.arrived||!v.settled||inspection.active)return;
      v.walk=null;v.returning=null;landing.visible=false;
      inspection.open(v,decor.drawScreen);
    }
    center.onclick=()=>{profile.focus({preventScroll:true});facePortrait()};
    function selectPortrait(index){
      if(!v.settled||v.arrived||rows.length<2||index===v.index)return;
      const previous=frames[v.index].panel.position.x;
      v.index=index;captionPortrait(v);
      v.walk=null;landing.visible=false;
      // A small tracking move gives the foreground parallax. In a tight aisle just turn the head.
      const from=v.position.clone(),candidate=from.clone();
      if(!v.galleryOrigin)v.galleryOrigin={eyeX:from.x,pictureX:previous};
      const delta=(frames[index].panel.position.x-v.galleryOrigin.pictureX)*.18;
      candidate.x=v.galleryOrigin.eyeX+Math.max(-.48,Math.min(.48,delta));
      const path=walkPlan.route(from,candidate);
      const to=path.length===2&&path[1].distanceTo(candidate)<.01?path[1]:null;
      const angle=Math.abs(turnAngle(portraitAngles(v).yaw-v.yaw));
      v.returning={from,to,yaw:v.yaw,tilt:v.tilt,start:performance.now(),
        duration:Math.min(1350,570+angle*470)};
      wake();
    }
    function step(direction){
      if(rows.length>1)selectPortrait((v.index+direction+rows.length)%rows.length);
    }
    back.onclick=()=>{
      if(v.arrived)return;
      reset();onDone(true);
      if(!fromReception)(origin.hidden?document.getElementById('room-picker'):origin).focus({preventScroll:true});
    };
    profile.onclick=()=>finish(reduced.matches);profile.focus({preventScroll:true});
    prev.onclick=()=>step(-1);next.onclick=()=>step(1);
    overlay.addEventListener('keydown',e=>{
      if(reading.active){reading.keydown(e);return}
      if(inspection.active)return;
      if(e.key==='Escape'){e.preventDefault();back.click()}
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
      if(e.key==='Home'&&v.settled){e.preventDefault();facePortrait()}
      if(v.settled&&['w','a','s','d'].includes(e.key.toLowerCase())){
        e.preventDefault();v.returning=null;
        const key=e.key.toLowerCase();
        v.yaw=turnAngle(v.yaw+(key==='a'?.12:key==='d'?-.12:0));
        v.tilt=limitPitch(v.tilt+(key==='w'?-.10:key==='s'?.10:0));wake();
      }
      if(e.key==='Tab'){
        const buttons=[...overlay.querySelectorAll('button')].filter(b=>b.offsetWidth);
        const first=buttons[0],last=buttons[buttons.length-1];
        if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
        if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
      }
    });
    let touch=null;
    overlay.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||e.target.closest('button,.visit-legend,.portrait-reading')||!v.landed||v.arrived||inspection.active)return;
      if(reading.active){
        if(!reading.browsable||surfaceAt(e.clientX,e.clientY,reading.camera)?.object.userData.portraitIndex===undefined)return;
        touch={id:e.pointerId,x:e.clientX,y:e.clientY,reading:true};
        e.preventDefault();overlay.setPointerCapture(e.pointerId);return;
      }
      e.preventDefault();
      if(!v.settled)settleEntrance(v);
      v.returning=null;
      const hit=surfaceAt(e.clientX,e.clientY);
      const portrait=hit?.object.userData.portraitIndex;
      const floor=hit?.object.userData.floorInstances?.has(hit.instanceId)?furniture.worldToLocal(hit.point.clone()):null;
      const ecg=monitorWithinReach(hit);
      touch={x:e.clientX,y:e.clientY,id:e.pointerId,portrait,floor,ecg,dragged:false,yaw:v.yaw,tilt:v.tilt};
      overlay.setPointerCapture(e.pointerId);
      overlay.classList.add('looking');
    });
    function pan(dx,dy){
      const span=Math.max(320,Math.min(v.width,v.heightPx));
      const broad=2.3/span;
      const fine=Math.min(broad,2.2*Math.tan(camera.fov*Math.PI/360)/v.heightPx);
      const gain=mix(fine,broad,smooth(Math.abs(dx)/(span*.52)));
      v.yaw=turnAngle(touch.yaw+dx*gain);v.tilt=limitPitch(touch.tilt-dy*fine);wake();
    }
    function previewStep(dx,dy){
      if(reduced.matches)return;
      const next=(v.index+(dx<0?1:-1)+rows.length)%rows.length;
      const target=portraitAngles(v,next);
      const weight=Math.abs(dx)>Math.abs(dy)*1.25?smooth(Math.abs(dx)/110):0;
      const lead=Math.max(-.10,Math.min(.10,turnAngle(target.yaw-touch.yaw)*.28));
      v.yaw=turnAngle(touch.yaw+lead*weight);
      touch.previewed=true;wake();
    }
    function releasePreview(){
      if(touch.previewed){
        v.returning={start:performance.now(),duration:170,yaw:v.yaw,tilt:v.tilt,
          look:{yaw:touch.yaw,tilt:touch.tilt}};
        wake();
      }
    }
    overlay.addEventListener('pointermove',e=>{
      if(touch?.id!==e.pointerId||touch.reading)return;
      const dx=e.clientX-touch.x,dy=e.clientY-touch.y;
      if(Math.hypot(dx,dy)>7)touch.dragged=true;
      if(touch.dragged){
        if(touch.portrait===undefined||rows.length===1)pan(dx,dy);
        else previewStep(dx,dy);
      }
    });
    overlay.addEventListener('pointerup',e=>{
      if(touch?.id!==e.pointerId)return;
      const dx=e.clientX-touch.x,dy=e.clientY-touch.y;
      if(touch.reading){
        if(Math.abs(dx)>=35&&Math.abs(dx)>Math.abs(dy)*1.25)reading.step(dx<0?1:-1);
        touch=null;return;
      }
      if(!touch.dragged&&Math.hypot(dx,dy)<=7&&touch.ecg&&monitorWithinReach(surfaceAt(e.clientX,e.clientY))){
        openEcg();
      }else if(!touch.dragged&&Math.hypot(dx,dy)<=7&&touch.floor){
        walkTo(v,new T.Vector2(touch.floor.x,touch.floor.z));wake();
      }else if(touch.portrait!==undefined){
        if(!touch.dragged&&Math.hypot(dx,dy)<=7){
          if(surfaceAt(e.clientX,e.clientY)?.object.userData.portraitIndex===touch.portrait){
            if(touch.portrait===v.index)readPortrait();
            else selectPortrait(touch.portrait);
          }
        }else if(rows.length===1)pan(dx,dy);
        else if(Math.abs(dx)>=35&&Math.abs(dx)>Math.abs(dy)*1.25)step(dx<0?1:-1);
        else releasePreview();
      }else if(touch.dragged||Math.hypot(dx,dy)>7)pan(dx,dy);
      touch=null;overlay.classList.remove('looking');
    });
    for(const event of ['pointercancel','lostpointercapture'])overlay.addEventListener(event,e=>{
      if(touch?.id===e.pointerId){releasePreview();touch=null;overlay.classList.remove('looking')}
    });
    overlay.addEventListener('wheel',e=>{if(!e.target.closest('.portrait-reading'))e.preventDefault()},{passive:false});
    furniture.position.copy(office.center);furniture.rotation.y=theta;
    aperture.position.copy(office.center).addScaledVector(office.normal,-.025);
    aperture.rotation.y=theta;aperture.scale.set(office.width-.07,office.height-.07,1);
    daylight.position.set(-2,3,2).applyQuaternion(furniture.quaternion).add(office.center);
    daylight.target.position.copy(office.center);
    renderer.autoClear=false;
    window.addEventListener('resize',wake);document.addEventListener('visibilitychange',wake);
    reduced.addEventListener('change',wake);
    mountGallery(v);captionPortrait(v);drawFlight(performance.now());
  }
  function prepare(){
    if(built)return;
    buildRoom();
    frames.push(createFrame(0));
    renderer.compile(room,camera);
  }
  return {start,cancel:reset,finish,prepare,get active(){return !!sequence}};
}
