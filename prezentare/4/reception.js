// The same canvas travels from the architectural model into its recessed lobby.
function createReception(T,renderer,world,host,markers,offices,reduced,lobbyLight,actions){
  const dialog=document.querySelector('.reception'),directory=dialog.querySelector('.wall-directory');
  const choices=directory.querySelector('.wall-specialties');
  const hall=createClinicCorridor(T,world,offices);
  const exit=dialog.querySelector('.reception-exit'),canvas=renderer.domElement;
  const eye=new T.PerspectiveCamera(60,1,.012,80),ortho=new T.OrthographicCamera();
  const aim=new T.Vector3();
  const counter=new T.Vector3(.22,.80,-1.13),standing=new T.Vector3(.19,.835,-.065);
  const boardEye=new T.Vector3(),boardAim=new T.Vector3();
  const ease=t=>t*t*(3-2*t);
  let state=null,frame=0;
  let lastChoice=null,returnPose=null;
  const explore=directory.querySelector('.explore-hall'),hint=dialog.querySelector('.hall-hint');
  const walker=createHallWalk(T,world,hall,dialog,eye,reduced,wake,{
    ready(first){
      exit.textContent='Înapoi la recepție';hint.hidden=!first;
      dialog.setAttribute('aria-label','Holul clinicii');dialog.querySelector('.hall-surface').focus({preventScroll:true});
    },
    used(){hint.hidden=true},
    board:backToBoard,
    enter(office,pose){returnPose=pose;close();actions.enter(office,'hall')}
  });
  for(const [index,office] of hall.ranks.entries()){
    const button=document.createElement('button');button.type='button';
    button.dataset.number=String(index+1).padStart(2,'0');button.textContent=office.name;
    button.setAttribute('aria-label','Cabinetul '+button.dataset.number+' · '+office.name);
    button.addEventListener('click',()=>depart(office,button));
    choices.append(button);
  }
  function wake(){
    if(state&&!frame&&!document.hidden)frame=requestAnimationFrame(draw);
  }
  function draw(now){
    frame=0;
    const s=state;if(!s)return;
    const w=dialog.clientWidth,h=dialog.clientHeight;
    if(!w||!h)return;
    const dt=Math.min(160,Math.max(0,now-s.last));s.last=now;
    s.elapsed+=dt;
    const settled=s.arrived||reduced.matches;
    const t=settled?1:Math.min(1,s.elapsed/1950);
    const turn=settled?1:ease(Math.max(0,Math.min(1,(s.elapsed-1870)/950)));
    // Spend pixels on the still view of the desk. During travel cap fill rate on high-DPI phones.
    const moving=turn<1||!!s.destination||s.toAisle||walker.moving;
    const ratio=Math.min(s.ratio,moving?1.12:1.5,Math.sqrt((moving?390000:1500000)/(w*h)));
    if(w!==s.w||h!==s.h||ratio!==s.drawRatio){
      s.w=w;s.h=h;s.drawRatio=ratio;
      renderer.setDrawingBufferSize(w,h,ratio);
    }
    const grow=ease(Math.min(1,t/.55)),travel=ease(t);
    const width=T.MathUtils.lerp(s.rect.width,w,grow),height=T.MathUtils.lerp(s.rect.height,h,grow);
    canvas.style.transform='translate('+s.rect.left*(1-grow)+'px,'+s.rect.top*(1-grow)+'px) scale('+width/w+','+height/h+')';
    const remaining=Math.pow(1-travel,2.1);
    const portrait=Math.min(1,Math.max(0,(.85-width/height)/.4));
    standing.z=-.065+portrait*.14;
    eye.position.copy(standing).lerp(s.start,remaining);
    aim.copy(s.focus).lerp(counter,ease(Math.min(1,t/.63)));
    eye.aspect=width/height;
    const blend=ease(Math.min(1,t/.48));
    const lens=T.MathUtils.lerp(83,54,ease(Math.min(1,Math.max(0,(eye.aspect-.48)/.86))));
    hall.frameBoard(w,h,lens,boardEye,boardAim);
    eye.position.lerp(boardEye,turn);aim.lerp(boardAim,turn);
    if(s.toAisle){
      const p=reduced.matches?1:Math.min(1,s.elapsed/1450);
      hall.enterAisle(p,s.departEye,s.departAim,eye.position,aim);
      if(p===1){s.toAisle=false;walker.start()}
    }
    if(walker.active){
      if(!walker.draw(dt,eye.position,aim))return;
    }else if(s.destination){
      const step=reduced.matches?1:Math.min(1,s.elapsed/s.duration);
      hall.follow(s.destination,step,s.departEye,s.departAim,eye.position,aim);
      dialog.style.setProperty('--passage',String(ease(Math.max(0,(step-.96)/.04))));
      if(step===1){const office=s.destination.office;close();actions.enter(office);return}
    }
    eye.lookAt(aim);
    eye.fov=T.MathUtils.lerp(s.startFov,lens,blend);
    eye.updateProjectionMatrix();
    if(blend<1){
      ortho.top=s.span/2;ortho.bottom=-ortho.top;ortho.right=ortho.top*eye.aspect;ortho.left=-ortho.right;
      ortho.near=eye.near;ortho.far=eye.far;ortho.updateProjectionMatrix();
      for(let i=0;i<16;i++)eye.projectionMatrix.elements[i]=T.MathUtils.lerp(ortho.projectionMatrix.elements[i],eye.projectionMatrix.elements[i]/s.distance,blend);
      eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
    }
    // Beyond the glass only the lobby is visible. Skip the garden and the other wings.
    const layer=eye.position.z< -1.16?2:eye.position.z<.24?1:0;
    eye.layers.set(layer);
    lobbyLight.intensity=layer===1 ? .85 : 0;
    renderer.render(world,eye);
    if(turn===1&&!s.destination&&!s.toAisle&&!walker.active){
      hall.alignControls(directory,eye,w,h);
      if(!s.arrived){
        s.arrived=true;
        const prepare=()=>{
          if(state===s&&!s.destination&&!s.toAisle&&!walker.active&&!document.hidden)actions.prepareRoom();
        };
        if(window.requestIdleCallback)window.requestIdleCallback(prepare);
        else setTimeout(prepare,120);
        directory.hidden=false;dialog.classList.add('at-desk');
        if(lastChoice){lastChoice.scrollIntoView({block:'nearest'});lastChoice.focus({preventScroll:true})}
      }
    }
    if(moving||!s.arrived)wake();
  }
  function visibility(){if(state)state.last=performance.now();wake()}
  function open(from,focus,settled){
    if(state)return;
    const distance=from.position.distanceTo(focus),span=(from.top-from.bottom)/from.zoom;
    state={rect:canvas.getBoundingClientRect(),ratio:renderer.getPixelRatio(),tab:canvas.tabIndex,
      start:from.position.clone(),focus,distance,span,startFov:2*Math.atan(span/(2*distance))*180/Math.PI,
      elapsed:settled?2820:0,last:performance.now(),arrived:false,destination:null};
    if(!settled){lastChoice=null;returnPose=null;choices.scrollTop=0}
    hall.build();hall.reset();directory.hidden=true;
    canvas.tabIndex=-1;canvas.setAttribute('aria-hidden','true');
    dialog.prepend(canvas);dialog.showModal();exit.focus({preventScroll:true});
    if(settled&&returnPose){
      state.arrived=true;walker.start(returnPose);returnPose=null;
    }
    window.addEventListener('resize',wake);document.addEventListener('visibilitychange',visibility);reduced.addEventListener('change',wake);
    draw(performance.now());
  }
  function close(){
    if(!state)return;
    cancelAnimationFrame(frame);frame=0;walker.stop();hint.hidden=true;
    exit.textContent='Înapoi la machetă';dialog.setAttribute('aria-label','Recepția virtuală Piuarfil');
    window.removeEventListener('resize',wake);document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',wake);
    host.insertBefore(canvas,markers);canvas.style.removeProperty('transform');
    canvas.tabIndex=state.tab;canvas.removeAttribute('aria-hidden');
    renderer.setDrawingBufferSize(host.clientWidth,host.clientHeight,state.ratio);
    lobbyLight.intensity=0;
    state=null;dialog.close();dialog.classList.remove('at-desk','departing');
    dialog.style.removeProperty('--passage');directory.hidden=true;hall.reset();
  }
  function backToBoard(){
    if(!state)return;
    walker.stop();state.toAisle=false;state.destination=null;state.arrived=false;state.elapsed=2820;
    hall.reset();hint.hidden=true;returnPose=null;
    dialog.classList.remove('departing','at-desk');dialog.style.removeProperty('--passage');
    dialog.setAttribute('aria-label','Recepția virtuală Piuarfil');exit.textContent='Înapoi la machetă';
    draw(performance.now());explore.focus({preventScroll:true});
  }
  function leave(){if(walker.active||state?.toAisle){backToBoard();return}close();actions.exit()}
  explore.addEventListener('click',()=>{
    if(!state?.arrived||state.toAisle||state.destination||walker.active)return;
    directory.hidden=true;dialog.classList.remove('at-desk');exit.textContent='Înapoi la recepție';
    state.toAisle=true;state.departEye=boardEye.clone();state.departAim=boardAim.clone();
    state.elapsed=0;state.last=performance.now();exit.focus({preventScroll:true});wake();
  });
  exit.addEventListener('click',leave);
  dialog.addEventListener('cancel',e=>{e.preventDefault();leave()});
  function depart(office,button){
    if(!state?.arrived||state.destination)return;
    hall.printSelection(directory,button);
    lastChoice=button;state.destination=hall.getRoute(office.name);
    state.departEye=boardEye.clone();state.departAim=boardAim.clone();
    state.duration=3050+Math.abs(state.destination.z+1.15)*220;
    state.elapsed=0;state.last=performance.now();directory.hidden=true;
    exit.focus({preventScroll:true});dialog.classList.add('departing');wake();
  }
  return {open,close,get active(){return !!state}};
}
