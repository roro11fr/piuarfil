// Position is constrained to the aisle; doorway travel owns the camera only after a door is chosen.
function createHallWalk(T,world,hall,dialog,eye,reduced,wake,actions){
  const pos=hall.walkStart.clone(),ndc=new T.Vector2(),limits=hall.walkBounds;
  const marker=new T.Mesh(new T.RingGeometry(.033,.043,28),new T.MeshBasicMaterial({
    color:0xf8e2a4,transparent:true,opacity:.88,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2
  }));
  marker.layers.set(2);marker.rotation.x=-Math.PI/2;marker.visible=false;world.add(marker);
  let yaw=0,pitch=-.07,active=false,gesture=null,walk=null,door=null;
  const clamp=T.MathUtils.clamp;
  const smooth=t=>t*t*(3-2*t);
  function face(target){
    target.set(pos.x+Math.sin(yaw)*Math.cos(pitch),pos.y+Math.sin(pitch),pos.z-Math.cos(yaw)*Math.cos(pitch));
  }
  function stopWalk(){walk=null;marker.visible=false}
  function release(){
    const id=gesture?.id;gesture=null;
    if(id!==undefined&&dialog.hasPointerCapture(id))dialog.releasePointerCapture(id);
  }
  function stop(){active=false;release();stopWalk();door=null;dialog.classList.remove('free-hall')}
  function start(pose){
    stop();active=true;
    pos.copy(pose?.position||hall.walkStart);yaw=pose?.yaw??0;pitch=pose?.pitch??-.07;
    dialog.classList.add('free-hall');actions.ready(!pose);wake();
  }
  function toFloor(point){
    const target=new T.Vector3(clamp(point.x,limits.left,limits.right),pos.y,clamp(point.z,limits.far,limits.near));
    const distance=target.distanceTo(pos);if(distance<.018){stopWalk();return}
    walk={from:pos.clone(),target,elapsed:0,duration:Math.min(2700,230+distance*570)};
    marker.position.set(target.x,.318,target.z);marker.visible=true;wake();
  }
  function activate(x,y){
    ndc.set(x,y);const hit=hall.pick(ndc,eye);if(!hit)return;
    actions.used();
    if(hit.reception){actions.board();return}
    if(hit.floor){toFloor(hit.floor);return}
    const route=hit.route;if(!route)return;
    stopWalk();release();
    const staging=new T.Vector3(route.x-route.side*.40,pos.y,route.z);
    const pose={position:pos.clone(),yaw,pitch};
    door={route,pose,staging,elapsed:0,duration:950+Math.min(3300,pos.distanceTo(staging)*650)};
    dialog.classList.add('departing');route.lamp.color.setHex(0xffdb94);wake();
  }
  function draw(dt,position,aim){
    if(door){
      const {route,pose,staging,duration}=door;
      door.elapsed+=dt;
      const t=reduced.matches?1:clamp(door.elapsed/duration,0,1);
      const approach=smooth(Math.min(1,t/.64)),cross=smooth(clamp((t-.76)/.24,0,1));
      position.copy(pose.position).lerp(staging,approach);
      position.x+=route.side*.64*cross;
      const wanted=Math.atan2(route.x+route.side*.5-position.x,position.z-route.z);
      const delta=Math.atan2(Math.sin(wanted-pose.yaw),Math.cos(wanted-pose.yaw));
      const turn=smooth(Math.min(1,t/.61)),heading=pose.yaw+delta*turn,tilt=pose.pitch*(1-turn);
      aim.set(position.x+Math.sin(heading)*Math.cos(tilt),position.y+Math.sin(tilt),position.z-Math.cos(heading)*Math.cos(tilt));
      route.hinge.rotation.y=1.62*smooth(clamp((t-.52)/.28,0,1));
      dialog.style.setProperty('--passage',String(smooth(clamp((t-.95)/.05,0,1))));
      if(t===1){actions.enter(route.office,pose);return false}
      return true;
    }
    if(walk){
      walk.elapsed+=dt;
      const t=reduced.matches?1:Math.min(1,walk.elapsed/walk.duration);
      pos.lerpVectors(walk.from,walk.target,smooth(t));
      marker.material.opacity=.88*(1-t*t);
      if(t===1)stopWalk();
    }
    position.copy(pos);face(aim);return true;
  }
  dialog.addEventListener('pointerdown',e=>{
    if(!active||door||!e.isPrimary||e.button!==0||e.target.closest('button'))return;
    e.preventDefault();gesture={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,drag:false};
    dialog.setPointerCapture(e.pointerId);
  });
  dialog.addEventListener('pointermove',e=>{
    if(gesture?.id!==e.pointerId)return;
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
    if(!gesture.drag&&Math.hypot(dx,dy)<7)return;
    gesture.drag=true;actions.used();
    yaw=gesture.yaw-dx*2.7/Math.max(300,Math.min(dialog.clientWidth,850));
    pitch=clamp(gesture.pitch+dy*2.2/Math.max(300,Math.min(dialog.clientHeight,780)),-1.12,1.08);wake();
  });
  dialog.addEventListener('pointerup',e=>{
    if(gesture?.id!==e.pointerId)return;
    const tap=!gesture.drag&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)<7;release();
    if(tap){
      const r=dialog.getBoundingClientRect();
      activate((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height);
    }
  });
  // The pointer gesture already handled the tap. Suppress the subsequent simulated
  // mouse click even if returning to reception has just exposed the board at this point.
  dialog.addEventListener('touchend',e=>{
    if(e.cancelable&&e.target.closest('.hall-surface'))e.preventDefault();
  },{passive:false});
  for(const name of ['pointercancel','lostpointercapture'])dialog.addEventListener(name,e=>{if(e.pointerId===gesture?.id)release()});
  dialog.addEventListener('keydown',e=>{
    if(!active||door||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('button'))return;
    const k=e.key.toLowerCase(),step=.35;
    if(k==='enter')activate(0,0);
    else if(k==='arrowleft')yaw-=.14;
    else if(k==='arrowright')yaw+=.14;
    else if(k==='arrowup')pitch=clamp(pitch+.12,-1.12,1.08);
    else if(k==='arrowdown')pitch=clamp(pitch-.12,-1.12,1.08);
    else if(['w','a','s','d'].includes(k)){
      const f=Number(k==='w')-Number(k==='s'),r=Number(k==='d')-Number(k==='a');
      toFloor({x:pos.x+step*(Math.sin(yaw)*f+Math.cos(yaw)*r),z:pos.z+step*(-Math.cos(yaw)*f+Math.sin(yaw)*r)});
    }else return;
    e.preventDefault();actions.used();wake();
  });
  return {start,stop,draw,get active(){return active},get moving(){return !!(walk||door||gesture?.drag)},get entering(){return !!door}};
}
