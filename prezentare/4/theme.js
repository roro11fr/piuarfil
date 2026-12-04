(() => {
  const root=document.documentElement;
  const preference=matchMedia('(prefers-color-scheme: dark)');
  const key='piuarfil-theme';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const touch=matchMedia('(pointer: coarse)').matches;
  const duration=touch?2800:4300;
  let tracks=[];
  // The sky runs on the browser timeline. The renderer samples that very same clock.
  window.clinicTwilight={
    get progress(){
      return tracks.length?Math.max(0,Math.min(1,tracks[0].currentTime/duration)):Number(root.dataset.theme==='night');
    },
    get moving(){return !!tracks.length&&(tracks[0].pending||tracks[0].playState==='running')}
  };
  function prepareSky(){
    const sky=document.querySelector('.clinic-sky');
    if(!sky||!sky.animate)return;
    const track=(selector,frames)=>sky.querySelector(selector).animate(frames,{duration,fill:'both'});
    tracks=[
      track('.sky-sunset',[{opacity:0},{opacity:1,offset:.46},{opacity:1}]),
      track('.sky-night',[{opacity:0},{opacity:0,offset:touch ? .18 : .48},{opacity:.27,offset:touch ? .5 : .66},{opacity:1}]),
      track('.sun-path',[
        {transform:'translate(0,0)',easing:'ease-in-out'},
        {transform:'translate(5%,103%)',offset:.77},{transform:'translate(5%,115%)'}
      ]),
      track('.sun-disc i',[{opacity:0},{opacity:1,offset:.43},{opacity:1}])
    ];
    setSky(false);
  }
  function setSky(animate){
    const target=root.dataset.theme==='night'?duration:0;
    if(!tracks.length)return;
    const current=Math.max(0,Math.min(duration,tracks[0].currentTime));
    const play=animate&&!reduced.matches&&!document.hidden&&current!==target;
    for(const animation of tracks){
      animation.pause();animation.playbackRate=target?1:-1;
      animation.currentTime=play?current:target;
      if(play)animation.play();
    }
  }
  const valid=value=>value==='day'||value==='night';
  function saved(){try{return localStorage.getItem(key)}catch{return null}}
  function apply(value){
    const theme=valid(value)?value:preference.matches?'night':'day';
    const changed=root.dataset.theme!==theme;
    root.dataset.theme=theme;
    document.querySelector('meta[name="theme-color"]').content=theme==='night'?'#111f35':'#dce8df';
    const control=document.querySelector('.lighting');
    if(control){
      control.hidden=false;
      for(const button of control.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.light===theme));
    }
    if(changed){
      setSky(true);
      document.dispatchEvent(new CustomEvent('clinic-theme',{detail:theme}));
    }
  }
  apply(saved());
  function connectControl(){
    prepareSky();
    const control=document.querySelector('.lighting');apply(saved());
    control.addEventListener('click',e=>{
      const button=e.target.closest('button[data-light]');if(!button)return;
      const theme=button.dataset.light;
      try{localStorage.setItem(key,theme)}catch{}
      apply(theme);
    });
  }
  // The parser exposes the controls before the deferred 3D scripts initialize.
  if(document.readyState==='loading')document.addEventListener('readystatechange',connectControl,{once:true});
  else connectControl();
  function settleSky(){
    setSky(false);
    document.dispatchEvent(new CustomEvent('clinic-theme',{detail:root.dataset.theme}));
  }
  reduced.addEventListener('change',()=>{if(reduced.matches)settleSky()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&window.clinicTwilight.moving)settleSky()});
  preference.addEventListener('change',()=>{if(!valid(saved()))apply(null)});
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null)apply(saved())});
})();
