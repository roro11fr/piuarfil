/* Furniture is measured from the finished floor. Each plan is built in room coordinates. */
function createRoomFurnishings(T,room,material,curvedPanel) {
  const boxGeo=new T.BoxGeometry(1,1,1), diskGeo=new T.CylinderGeometry(.5,.5,1,32);
  const softGeo=curvedPanel(1,1,1,.095).rotateX(-Math.PI/2);
  const orbGeo=new T.SphereGeometry(.5,16,12);
  const wood=0xb88c60,oak=0xd6b48a,cream=0xefe9dc,brass=0xb89967,steel=0x8b9b99,ink=0x394a48;
  const clay=0xcf8270,honey=0xd9ae62,teal=0x649e98;
  const floor=-1.41, pose=new T.Matrix4(), local=new T.Object3D();
  const fitted=new T.Group();room.add(fitted);
  const batches=new Map(),blocks=[];
  let accent,anchor;
  function place(geometry,color,x,y,z,w,h,d,tilt=0,roll=0,walkable=false){
    local.position.set(x,y,z);local.rotation.set(tilt,0,roll);local.scale.set(w,h,d);local.updateMatrix();
    const matrix=new T.Matrix4().multiplyMatrices(pose,local.matrix);
    const key=geometry.uuid+':'+color;
    if(!batches.has(key))batches.set(key,{geometry,color,matrices:[],floors:new Set()});
    const batch=batches.get(key);
    if(walkable)batch.floors.add(batch.matrices.length);
    batch.matrices.push(matrix);
  }
  const box=(...args)=>place(boxGeo,...args),pad=(...args)=>place(softGeo,...args);
  const disk=(...args)=>place(diskGeo,...args),orb=(...args)=>place(orbGeo,...args);
  function at(x,z,angle=0){pose.makeRotationY(angle);pose.setPosition(x,floor,z)}
  function block(w,d,x=0,z=0){
    blocks.push(new T.Box3(new T.Vector3(x-w/2,0,z-d/2),new T.Vector3(x+w/2,1,z+d/2)).applyMatrix4(pose));
  }
  function displayAt(x,y,z,scale=1){
    const p=new T.Vector3(x,y,z).applyMatrix4(pose);
    anchor={p,yaw:Math.atan2(pose.elements[8],pose.elements[10]),scale};
  }
  function legs(w,d,height,color){
    for(const x of [-w/2,w/2])for(const z of [-d/2,d/2])box(color,x,height/2,z,.046,height,.046);
  }
  function table(x,z,w,d,height,angle=0,display=false){
    at(x,z,angle);pad(oak,0,height-.035,0,w,.07,d);legs(w-.16,d-.15,height-.07,wood);
    block(w,d);if(display)displayAt(0,height,0,.9);
  }
  function cart(x,z,angle=0){
    at(x,z,angle);
    for(const xx of [-.30,.30])for(const zz of [-.18,.18]){
      orb(ink,xx,.064,zz,.101,.116,.085);box(steel,xx,.44,zz,.032,.70,.032);
    }
    pad(cream,0,.21,0,.69,.048,.43);pad(steel,0,.79,0,.77,.045,.49);
    pad(accent,0,.60,0,.61,.20,.38);box(cream,0,.60,.197,.16,.017,.017);
    block(.77,.49);displayAt(0,.813,0,.90);
  }
  function stool(x,z,color,height=.45){
    at(x,z);disk(color,0,height,0,.40,.09,.40);disk(steel,0,height/2,0,.065,height,.065);
    disk(ink,0,.052,0,.33,.06,.33);block(.38,.38);
  }
  function chair(x,z,angle,color,width=.66){
    at(x,z,angle);legs(width-.15,.42,.40,wood);
    pad(color,0,.43,0,width,.13,.58);pad(color,0,.69,-.23,width,.46,.115,-.12);
    block(width,.60);
  }
  function couch(x,z,angle,color,length=1.86){
    at(x,z,angle);
    pad(steel,0,.095,0,.57,.10,length*.69);box(cream,0,.34,0,.38,.50,length*.49);
    pad(ink,0,.60,0,.74,.075,length);
    pad(color,0,.694,.24,.79,.12,length-.53);pad(color,0,.77,-length/2+.24,.79,.125,.51,.30);
    pad(cream,0,.865,-length/2+.20,.60,.092,.27,.30);
    pad(0xe4dbc7,0,.759,.42,.59,.010,length*.39);
    for(const xx of [-.30,.30])box(steel,xx,.43,0,.042,.063,length*.75);
    block(.79,length);
  }
  function recliner(x,z,angle,color){
    at(x,z,angle);pad(steel,0,.083,0,.57,.09,1.10);box(cream,0,.31,0,.34,.43,.58);
    pad(color,0,.58,.02,.68,.14,.56);pad(color,0,.86,-.38,.67,.15,.79,.94);
    pad(color,0,1.16,-.63,.37,.14,.28,.94);pad(color,0,.45,.48,.54,.12,.58,.0);
    for(const xx of [-.37,.37]){box(steel,xx,.61,-.015,.035,.23,.038);pad(cream,xx,.74,0,.077,.055,.34)}
    block(.81,1.53);
  }
  function cabinet(x,z,w,height,angle=0){
    at(x,z,angle);box(wood,0,height/2,0,w,height,.47);
    for(const side of [-1,1]){box(oak,side*w*.249,height*.51,.243,w*.472,height*.86,.028);
      box(brass,side*.082,height*.70,.271,.11,.015,.025)}
    pad(cream,0,height+.025,0,w+.03,.05,.51);block(w+.03,.51);
  }
  function screen(x,z,angle,color){
    at(x,z,angle);
    for(let i=0;i<3;i++){
      const xx=(i-1)*.34,zz=Math.abs(i-1)*.065;
      box(wood,xx,1.01,zz,.35,1.57,.042);
      box(color,xx,1.01,zz+.024,.313,1.49,.018);
      for(let j=0;j<4;j++)box(cream,xx-.124+j*.078,1.01,zz+.037,.012,1.46,.01);
    }
    for(const xx of [-.45,.45])pad(steel,xx,.113,.04,.082,.19,.29);
    block(1.03,.30);
  }
  function playShelf(x,z,angle){
    at(x,z,angle);
    box(0xe4c49a,0,.48,-.17,1.13,.91,.048);
    for(const xx of [-.54,0,.54])box(oak,xx,.48,0,.048,.87,.40);
    for(const y of [.08,.44,.88])pad(oak,0,y,0,1.15,.048,.42);
    for(const xx of [-.279,.279])box(honey,xx,1.05,-.10,.66,.055,.19,0,-Math.sign(xx)*.52);
    for(let i=0;i<4;i++)box([teal,cream,clay,honey][i],-.44+i*.094,.607,.045,.077,.26+i%2*.055,.22,0,-.045*i);
    for(const xx of [-.28,.28]){pad(xx<0?teal:clay,xx,.235,.026,.44,.25,.32);box(cream,xx,.265,.192,.096,.021,.013)}
    orb(honey,.27,.593,.025,.26,.26,.26);block(1.15,.42);
  }
  function rug(x,z,w,d,color,angle=0){
    at(x,z,angle);place(diskGeo,color,0,.006,0,w,.012,d,0,0,true);
  }
  function steps(x,z,angle){
    at(x,z,angle);
    for(let i=0;i<3;i++){const y=.12*(i+1),zz=.36-i*.36;
      box(oak,0,y/2,zz,.90,y,.36);pad(accent,0,y+.01,zz,.88,.025,.34)}
    for(const xx of [-.49,.49]){
      for(const zz of [-.40,.43])box(steel,xx,.39,zz,.035,.78,.035);
      pad(wood,xx,.78,0,.055,.06,1.02);
    }
    block(1.03,1.12);
  }
  function taskLight(x,z,angle){
    at(x,z,angle);disk(steel,0,.055,0,.36,.078,.36);disk(steel,0,.80,0,.041,1.5,.041);
    box(cream,.22,1.56,0,.48,.066,.059,0,.15);
    disk(cream,.48,1.53,0,.30,.095,.24);disk(0xe6cf9b,.48,1.476,0,.24,.018,.18);block(.36,.36);
  }
  function drawers(x,z,w,height,angle){
    at(x,z,angle);pad(cream,0,height/2,0,w,height,.50);
    for(let i=0;i<3;i++){const y=.12+i*(height-.15)/3;
      box(accent,0,y+.06,.255,w-.07,(height-.15)/3-.022,.022);box(steel,0,y+.09,.277,.17,.018,.022)}
    block(w,.54);
  }
  function standingDesk(x,z){
    at(x,z);pad(oak,0,.92,0,1.4,.07,.63);
    for(const xx of [-.49,.49]){box(steel,xx,.45,0,.066,.9,.09);pad(steel,xx,.05,0,.13,.06,.53)}
    block(1.4,.63);displayAt(-.23,.955,0,.89);
  }
  function roundTable(x,z,width,height,display=false){
    at(x,z);disk(oak,0,height-.034,0,width,.068,width);
    disk(steel,0,height/2,0,.09,height-.06,.09);disk(wood,0,.05,0,width*.59,.07,width*.59);
    block(width,width);if(display)displayAt(0,height,0,.84);
  }
  // Sightlines are specified beside each furniture plan, in metres above the floor.
  function sightline(x,y,z){return new T.Vector3(x,floor+y,z)}
  function layouts(kind){
    switch(kind){
      case 'family':
        roundTable(-.68,-2.84,1.16,.71,true);chair(-1.51,-2.60,.91,accent);
        chair(.34,-3.04,-.83,0xbc9981);cabinet(1.90,-3.64,1.25,.84);
        return [sightline(-1.09,0.75,-2.74),sightline(-0.5,0.93,-2.87)];
      case 'toys':
        rug(-.40,-2.83,2.56,1.86,0xb6c5a5);playShelf(-.68,-3.63,.045);
        roundTable(.04,-2.91,.73,.43,true);stool(.70,-2.36,honey,.30);
        chair(1.88,-3.27,-.55,teal,.83);
        at(-.66,-3.055,.15);
        for(let i=0;i<2;i++){
          const xx=i*.23;pad(i?teal:clay,xx,.112,0,.20,.105,.13);
          for(const dx of [-.064,.064])for(const dz of [-.069,.069])orb(wood,xx+dx,.055,dz,.066,.079,.023);
        }
        box(honey,-.059,.208,0,.086,.093,.104);disk(teal,.061,.195,0,.043,.071,.043);
        at(1.02,-3.49,-.18);box(clay,0,.10,0,.18,.20,.18);box(honey,-.15,.065,.09,.13,.13,.13);
        box(teal,0,.26,0,.12,.12,.12);
        return [sightline(-0.74,0.57,-3.46),sightline(-0.31,0.53,-3.04)];
      case 'rocket':
        couch(.62,-2.72,-.34,0x829eaa,1.62);table(-.86,-3.40,1.06,.56,.67,.14,true);
        screen(1.68,-3.54,-.27,0xd4e1dd);stool(-1.69,-2.68,honey);
        return [sightline(-0.84,1.08,-3.4),sightline(0.18,0.81,-2.98)];
      case 'ultrasound':
        couch(.42,-2.72,-.15,0x729396);cart(-.62,-2.96,.14);
        stool(-1.32,-2.60,accent);screen(1.50,-3.52,-.30,0xc4d2d1);
        return [sightline(0.03,0.83,-2.85),sightline(-0.19,0.99,-2.93)];
      case 'cradle':
        recliner(.42,-3.01,-.30,0xc89594);roundTable(-.91,-2.91,.73,.60,true);
        screen(-1.82,-3.46,.48,0xd6b9b2);stool(1.40,-2.69,accent);
        return [sightline(0.44,0.78,-3.01),sightline(-0.56,0.84,-2.93)];
      case 'ecg':
        couch(1.09,-2.96,.06,0x68968c);cart(-.22,-2.61);
        drawers(-1.73,-3.64,1.25,.79,.08);stool(-1.35,-2.19,accent);
        return [sightline(0.49,0.74,-2.84),sightline(-0.22,1.11,-2.61)];
      case 'lamp':
        recliner(-.67,-2.73,.25,0x659aa3);cart(.83,-2.85,-.16);
        taskLight(-1.24,-3.51,.1);cabinet(1.76,-3.65,1.41,.84);
        return [sightline(-0.78,1.37,-3.3),sightline(-0.49,0.91,-2.87)];
      case 'joint':
        steps(.34,-2.76,-.22);table(-.86,-3.34,.92,.50,.74,.08,true);
        chair(-1.73,-2.81,.61,accent);couch(1.83,-2.81,0,0xa9b79a,1.68);
        return [sightline(0.41,0.51,-2.61),sightline(0.17,0.77,-2.94)];
      case 'kidneys':
        screen(-1.12,-3.45,.31,0xc1c5d3);couch(-1.66,-2.07,.08,0x9ca9be,1.64);
        table(.29,-3.04,1.18,.61,.79,-.26,true);stool(1.28,-2.77,accent);
        return [sightline(-1.31,1.04,-3.32),sightline(0.24,1.05,-3.04)];
      case 'botany':
        cabinet(-.74,-3.51,1.28,.83,.13);displayAt(.19,.88,.016,.95);
        drawers(-1.79,-3.23,.73,.70,.41);chair(.47,-2.86,-.48,accent,.78);
        roundTable(1.58,-2.67,.66,.65);
        return [sightline(-1.2,0.85,-3.35),sightline(-0.51,1.13,-3.47)];
      case 'thyroid':
        standingDesk(.18,-3.16);stool(-1.26,-2.51,accent,.53);
        screen(1.86,-3.44,-.36,0xd8c6ce);cabinet(-1.91,-3.48,1.05,.80,.24);
        return [sightline(0.56,0.93,-3.16),sightline(-0.05,1.17,-3.16)];
      case 'abacus':
        rug(.23,-2.94,2.37,1.32,0xc7bbcc,-.10);table(.14,-3.18,1.16,.69,.49,-.13,true);
        chair(-.85,-3.08,.88,0xad969f,.51);stool(.93,-2.72,teal,.31);
        playShelf(1.77,-3.57,-.15);
        return [sightline(0.76,0.49,-2.98),sightline(0.13,0.77,-3.17)];
      case 'scope':
        table(-.49,-3.02,1.35,.76,.83,.21,true);drawers(.81,-3.57,.80,.77,-.08);
        taskLight(-1.48,-3.40,.05);stool(-1.43,-2.52,accent);
        cabinet(1.92,-3.62,.90,1.16);
        return [sightline(-1.06,1.42,-3.36),sightline(-0.49,1.22,-3.02)];
      case 'optics':
        recliner(-.87,-2.85,.54,0xad9981);cart(.28,-3.18,-.14);taskLight(-1.61,-3.53,.1);
        drawers(1.46,-2.96,.92,.85,-.54);
        return [sightline(-0.81,0.94,-2.94),sightline(0.27,1.15,-3.18)];
      case 'arches':
        table(-.67,-3.40,1.28,.61,.78,.04,true);recliner(.52,-2.77,-.46,0x85a392);
        stool(-1.56,-2.81,accent);cabinet(1.96,-3.61,.98,1.07,-.12);
        return [sightline(0.47,0.9,-2.89),sightline(-0.65,1.07,-3.39)];
    }
  }
  return function furnish(kind,color){
    for(const mesh of [...fitted.children]){fitted.remove(mesh);mesh.dispose()}
    batches.clear();blocks.length=0;anchor=null;accent=color;
    const sights=layouts(kind);
    for(const {geometry,color,matrices,floors} of batches.values()){
      const mesh=new T.InstancedMesh(geometry,material(color),matrices.length);
      matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.userData.floorInstances=floors;fitted.add(mesh);
    }
    return {blocks,anchor,sights};
  };
}
