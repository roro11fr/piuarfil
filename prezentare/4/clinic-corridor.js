// The same physical doorway connects the lobby and the corridor on both sides of the threshold.
function createClinicCorridor(T,world,offices){
  const hub=-.147,startZ=-1.145,radius=.60,bay=.83,first=-2.04;
  const ranks=[...offices].sort((a,b)=>a.name.localeCompare(b.name,'ro'));
  const end=first-(Math.ceil(ranks.length/2)-.4)*bay;
  const walkBounds={left:hub-radius+.115,right:hub+radius-.115,near:startZ-.17,far:end+.18};
  const box=new T.BoxGeometry(1,1,1),dummy=new T.Object3D();
  const geometry=new Map(),floorInstances=new Map(),routes=new Map();
  const pigment=hex=>new T.MeshStandardMaterial({color:new T.Color(hex).convertSRGBToLinear(),roughness:.82});
  const wall=pigment(0xe4ddca),plinth=pigment(0x9ca899),wood=pigment(0xa48661);
  const dark=pigment(0x304a42),stone=pigment(0xd0cbb8),brass=pigment(0xb9a373);
  const ceiling=pigment(0xe2dfd2),light=new T.MeshBasicMaterial({color:0xffe6af});
  const inside=new T.Group();world.add(inside);
  function block(x,y,z,w,h,d,m,floor=false){
    if(!geometry.has(m))geometry.set(m,[]);
    if(floor){
      if(!floorInstances.has(m))floorInstances.set(m,new Set());
      floorInstances.get(m).add(geometry.get(m).length);
    }
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();
    geometry.get(m).push(dummy.matrix.clone());
  }
  function part(parent,x,y,z,w,h,d,material){
    const piece=new T.Mesh(box,material);piece.position.set(x,y,z);piece.scale.set(w,h,d);
    parent.add(piece);return piece;
  }
  function ink(width,height,paint){
    const c=document.createElement('canvas');c.width=width;c.height=height;
    paint(c.getContext('2d'),width,height);
    const tex=new T.CanvasTexture(c);tex.encoding=T.sRGBEncoding;
    return new T.MeshBasicMaterial({map:tex});
  }
  function plaque(name,number){
    return ink(640,184,(g,w,h)=>{
      g.fillStyle='#254b40';g.fillRect(0,0,w,h);
      g.strokeStyle='#ad9e74';g.lineWidth=3;g.strokeRect(7,7,w-14,h-14);
      g.textBaseline='middle';g.fillStyle='#e3cb96';g.font='46px Georgia';g.textAlign='center';g.fillText(number,63,h/2);
      g.fillStyle='#a69472';g.fillRect(112,32,2,h-64);
      g.font='42px Georgia';g.fillStyle='#fff4d8';g.fillText(name,368,h/2,w-160);
    });
  }
  function leaf(parent,width,height,color,label,number){
    const hinge=new T.Group();hinge.position.x=-width/2;parent.add(hinge);
    part(hinge,width/2,height/2,0,width-.006,height,.024,color);
    part(hinge,width*.87,height*.46,.022,.052,.009,.021,brass);
    part(hinge,width*.87,height*.46,.014,.014,.044,.009,dark);
    if(label){
      const sign=new T.Mesh(new T.PlaneGeometry(width*.93,.10),plaque(label,number));
      sign.position.set(width/2,height*.75,.013);hinge.add(sign);
    }
    return hinge;
  }
  const lobbyFrame=new T.Group();lobbyFrame.position.set(hub,.307,startZ+.012);world.add(lobbyFrame);
  const lobbyDoor=leaf(lobbyFrame,.324,.798,pigment(0x607a69));
  lobbyFrame.traverse(o=>o.layers.enable(1));
  const board=new T.Group();board.position.set(.751,.864,-.46);board.rotation.y=-Math.PI/2;world.add(board);
  const boardFace=ink(800,800,(g,w,h)=>{
    g.fillStyle='#1a3b33';g.fillRect(0,0,w,h);g.fillStyle='#fff1cf';g.font='46px Georgia';g.fillText('Alege cabinetul',42,82);
    g.font='26px Arial';
    ranks.forEach((office,i)=>{const y=137+i*43;g.fillText(office.name,42,y);g.fillStyle='#86927a';g.fillRect(40,y+11,720,1);g.fillStyle='#fff1cf'});
  });
  part(board,0,0,-.013,1.035,1.034,.022,wood);
  part(board,0,0,-.001,1.012,1.012,.013,brass);
  const face=new T.Mesh(new T.PlaneGeometry(1,1),boardFace);face.position.z=.007;board.add(face);
  board.traverse(o=>o.layers.set(1));board.scale.set(.74,.78,1);
  const upper=new T.Vector3(),lower=new T.Vector3();
  function frameBoard(w,h,lens,eye,aim){
    const aspect=w/h,wide=Math.max(0,Math.min(1,(aspect-.61)/.72));
    const bw=.66+.38*wide,bh=.78-.18*wide;
    board.scale.set(bw,bh,1);
    const vSpan=Math.max(bh*h/Math.max(1,h-88),bw/(aspect*(1-2*Math.min(30,w*.04)/w)),bh/.80);
    const depth=vSpan/(2*Math.tan(lens*Math.PI/360));
    aim.copy(board.position);aim.y+=vSpan*Math.min(22/h,.07);eye.copy(aim);eye.x-=depth;
  }
  function alignControls(el,eye,w,h){
    board.updateWorldMatrix(true,false);
    board.localToWorld(upper.set(-.5,.5,.007)).project(eye);
    board.localToWorld(lower.set(.5,-.5,.007)).project(eye);
    el.style.left=(upper.x+1)*w/2+'px';el.style.top=(1-upper.y)*h/2+'px';
    el.style.width=(lower.x-upper.x)*w/2+'px';el.style.height=(upper.y-lower.y)*h/2+'px';
  }
  function printSelection(directory,button){
    // Leave the same visible rows on the physical sign while the camera turns away.
    const texture=boardFace.map,c=texture.image,g=c.getContext('2d'),rect=directory.getBoundingClientRect();
    const list=directory.querySelector('.wall-specialties').getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    g.save();g.scale(c.width/rect.width,c.height/rect.height);g.translate(-rect.x,-rect.y);
    g.fillStyle='#1a3b33';g.fillRect(rect.x,rect.y,rect.width,rect.height);
    const title=directory.querySelector('h2'),head=title.getBoundingClientRect();
    g.textBaseline='middle';g.fillStyle='#fff4dc';g.font=getComputedStyle(title).fontSize+' Georgia';
    g.fillText(title.textContent,head.x,head.y+head.height*.42);
    g.beginPath();g.rect(list.x,list.y,list.width,list.height);g.clip();
    for(const row of directory.querySelectorAll('button')){
      const r=row.getBoundingClientRect();if(r.bottom<=list.y||r.top>=list.bottom)continue;
      if(row===button){g.fillStyle='#436654';g.fillRect(r.x,r.y,r.width,r.height)}
      g.fillStyle='#cabb94';g.font='14px Georgia';g.fillText(row.dataset.number,r.x+4,r.y+r.height/2);
      g.fillStyle='#fff4dc';g.font=getComputedStyle(row).fontSize+' Arial';g.fillText(row.textContent,r.x+36,r.y+r.height/2,r.width-52);
      g.fillStyle='#637769';g.fillRect(r.x,r.bottom-1,r.width,1);
    }
    g.restore();texture.needsUpdate=true;
  }
  function build(){
    if(routes.size)return;
    const count=Math.ceil(ranks.length/2),length=startZ-end,mid=(startZ+end)/2;
    block(hub,.289,mid,radius*2+.09,.036,length+.03,stone,true);
    block(hub,1.423,mid,radius*2+.09,.046,length+.03,ceiling);
    block(hub,.85,end,radius*2+.08,1.12,.06,wall);
    for(let i=0;i<18;i++)block(hub-.51+i*.06,.854,end+.04,.031,1.05,.018,wood);
    const signature=new T.Mesh(new T.PlaneGeometry(.53,.16),ink(512,144,(g,w,h)=>{
      g.fillStyle='#294a3d';g.fillRect(0,0,w,h);g.fillStyle='#ebd9b2';g.font='58px Georgia';
      g.textAlign='center';g.fillText('Piuarfil',w/2,92);
    }));
    signature.position.set(hub,.94,end+.079);inside.add(signature);
    const floorColors=[0xd4cbb9,0xcac5b2].map(pigment);
    for(let i=0;i<Math.ceil(length/.42);i++)block(hub,.310,startZ-(i+.5)*.42,radius*1.94,.004,.415,floorColors[i%2],true);
    for(const side of [-1,1]){
      const x=hub+side*radius;
      function section(a,b){
        if(a<=b)return;
        block(x,.855,(a+b)/2,.055,1.10,a-b,wall);
        block(x-side*.03,.345,(a+b)/2,.022,.075,a-b,plinth);
        block(x-side*.034,.675,(a+b)/2,.021,.022,a-b,wood);
      }
      let from=startZ;
      for(let i=0;i<count;i++){
        const office=ranks[i*2+(side===1?1:0)];if(!office)break;
        const z=first-i*bay;
        section(from,z+.222);from=z-.222;
        block(x,1.288,z,.055,.23,.445,wall);
        for(const offset of [-.218,.218])block(x,.741,z+offset,.077,.869,.015,dark);
        block(x,1.17,z,.077,.022,.451,dark);
        // A lit vestibule beyond the open leaf gives the threshold real depth.
        block(x+side*.30,.304,z,.60,.02,.46,stone);
        block(x+side*.57,.78,z,.035,1.04,.49,wall);
        block(x+side*.30,1.192,z,.62,.035,.49,ceiling);
        block(x+side*.38,1.169,z,.031,.01,.28,light);
        for(const dz of [-.23,.23])block(x+side*.30,.74,z+dz,.60,.87,.024,wood);
        const frame=new T.Group();frame.position.set(x,.31,z);frame.rotation.y=-side*Math.PI/2;inside.add(frame);
        const number=String(i*2+(side===1?2:1)).padStart(2,'0');
        const hinge=leaf(frame,.423,.848,i%2?plinth:wood,office.name,number);
        const lamp=new T.MeshBasicMaterial({color:0x938569});
        part(frame,0,.891,.037,.39,.013,.012,lamp);
        const route={office,x,z,side,hinge,lamp};
        hinge.traverse(mesh=>{if(mesh.isMesh)mesh.userData.officeName=office.name});
        routes.set(office.name,route);
      }
      section(from,end);
    }
    for(let i=0;i<count;i++){
      const z=first-i*bay;block(hub,1.393,z,.56,.012,.043,light);
      block(hub,.313,z,radius*2-.08,.002,.003,plinth,true);
    }
    for(const [material,matrices] of geometry){
      const mesh=new T.InstancedMesh(box,material,matrices.length);
      mesh.userData.walkable=floorInstances.get(material);
      matrices.forEach((mat,i)=>mesh.setMatrixAt(i,mat));inside.add(mesh);
    }
    geometry.clear();inside.traverse(o=>{o.layers.set(2);o.layers.enable(1)});
    // The reverse view has its own reception door on the corridor-only layer.
    const rear=new T.Group();rear.position.set(hub,.31,startZ);rear.rotation.y=Math.PI;inside.add(rear);
    part(rear,0,.54,-.04,radius*2+.06,1.12,.06,wall);
    const returnDoor=leaf(rear,.33,.80,plinth,'Recepție','R');
    rear.traverse(o=>o.layers.set(2));
    returnDoor.traverse(o=>{if(o.isMesh)o.userData.reception=true});
    const sky=new T.HemisphereLight(0xfff0dc,0xc0c9b5,1.15);sky.layers.set(2);world.add(sky);
    const fill=new T.DirectionalLight(0xfff2d5,.87);fill.position.set(-4,7,3);fill.layers.set(2);world.add(fill);
    function lightHall(){
      const night=document.documentElement.dataset.theme==='night';
      sky.intensity=night?.83:1.15;fill.intensity=night?.61:.87;
      fill.color.setHex(night?0xffdda9:0xfff2d5);
    }
    lightHall();document.addEventListener('clinic-theme',lightHall);
  }
  const range=(p,a,b)=>{const t=Math.max(0,Math.min(1,(p-a)/(b-a)));return t*t*(3-2*t)};
  const landing=new T.Vector3(hub,.82,-1.02),axis=new T.Vector3(),target=new T.Vector3();
  function follow(route,p,origin,initialAim,eye,aim){
    const {x,z,side,hinge}=route;
    lobbyDoor.rotation.y=1.48*range(p,.035,.23);
    hinge.rotation.y=1.62*range(p,.69,.89);route.lamp.color.setHex(0xffdb94);
    const turn=range(p,.53,.80),enter=range(p,.82,1);
    eye.copy(origin).lerp(landing,range(p,0,.24));
    eye.z=T.MathUtils.lerp(eye.z,z,range(p,.23,.69));
    eye.x=T.MathUtils.lerp(eye.x,x+side*.24,enter);
    axis.set(hub,.82,eye.z-.95);
    aim.copy(initialAim).lerp(axis,range(p,0,.21));
    target.set(x+side*.51,.82,z);aim.lerp(target,turn);
  }
  const walkStart=new T.Vector3(hub,.82,startZ-.43);
  const ray=new T.Raycaster();ray.layers.set(2);
  function pick(ndc,eye){
    ray.setFromCamera(ndc,eye);
    const hit=ray.intersectObject(inside,true)[0];
    if(!hit)return null;
    if(hit.object.userData.officeName)return {route:routes.get(hit.object.userData.officeName)};
    if(hit.object.userData.reception)return {reception:true};
    if(hit.object.userData.walkable?.has(hit.instanceId))return {floor:hit.point};
    return null;
  }
  function enterAisle(p,origin,initialAim,eye,aim){
    lobbyDoor.rotation.y=1.48*range(p,0,.55);
    eye.copy(origin).lerp(landing,range(p,0,.55)).lerp(walkStart,range(p,.52,1));
    axis.set(hub,.75,eye.z-1);aim.copy(initialAim).lerp(axis,range(p,0,.55));
  }
  function reset(){
    lobbyDoor.rotation.y=0;
    for(const r of routes.values()){r.hinge.rotation.y=0;r.lamp.color.setHex(0x938569)}
  }
  return {ranks,build,frameBoard,alignControls,printSelection,follow,reset,walkStart,walkBounds,pick,enterAisle,getRoute:name=>routes.get(name)};
}
