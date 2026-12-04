/* Display the live EKG texture directly, keeping the cabinet camera in place. */
function createEcgView(reduced,wake){
  let current=null;
  function close(restore=true){
    if(!current)return;
    const {view,container}=current;
    current=null;view.remove();container.classList.remove('inspecting');
    if(restore){container.focus({preventScroll:true});wake()}
  }
  function open(visit,drawScreen){
    if(current||!visit.theme.ecgMonitor)return;
    const container=visit.overlay,view=document.createElement('section');
    view.className='object-detail';view.setAttribute('aria-label','Traseu EKG simulat');
    const back=document.createElement('button');back.type='button';back.className='object-return';back.textContent='Înapoi în cabinet';
    const caption=document.createElement('div');caption.className='object-caption';
    const specialty=document.createElement('span');specialty.textContent=visit.office.name;
    const title=document.createElement('h2');title.textContent='Traseu EKG simulat';
    const play=document.createElement('button');play.type='button';play.className='object-play';
    const trace=performance.now(),sheet=drawScreen(trace);
    sheet.className='ecg-trace';sheet.setAttribute('role','img');sheet.setAttribute('aria-label','Traseu electrocardiografic simulat');
    const state=current={view,container,drawScreen,trace,playing:!reduced.matches,last:0};
    function label(){play.textContent=state.playing?'Pauză':'Pornește animația'}
    label();play.onclick=()=>{state.playing=!state.playing;state.last=0;label();wake()};
    caption.append(specialty,title,play);view.append(back,sheet,caption);container.classList.add('inspecting');container.append(view);
    back.onclick=()=>close();back.focus({preventScroll:true});
    view.addEventListener('keydown',e=>{
      e.stopPropagation();
      if(e.key==='Escape'){e.preventDefault();close();return}
      if(e.key==='Tab'){
        if(e.shiftKey&&document.activeElement===back){e.preventDefault();play.focus()}
        else if(!e.shiftKey&&document.activeElement===play){e.preventDefault();back.focus()}
      }
    });
    wake();
  }
  function draw(now){
    if(!current.playing)return false;
    if(current.last)current.trace+=Math.min(now-current.last,120);
    current.drawScreen(current.trace);current.last=now;return true;
  }
  return {open,close,draw,get active(){return !!current}};
}
