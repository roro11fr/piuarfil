(() => {
  const section = document.querySelector('.team');
  const finder = section.querySelector('.finder');
  const stage = section.querySelector('.portrait-stage');
  const print = section.querySelector('.print');
  const gallery = section.querySelector('.showcase');
  const directory = section.querySelector('.directory');
  const list = [...directory.querySelectorAll('li')];
  const query = finder.querySelector('input'), branch = finder.querySelector('select');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const strip=section.querySelector('.portrait-strip');
  let matches=list.slice(),selected=list[0],touch=null;
  const plain = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const element = (tag,text,cls) => {const node=document.createElement(tag);node.textContent=text;if(cls)node.className=cls;return node};
  const filterPanel=element('div','','specialty-options');
  filterPanel.id='doctor-specialty-options';filterPanel.hidden=true;
  filterPanel.setAttribute('role','group');filterPanel.setAttribute('aria-label','Alege specialitatea');
  const filterButton=element('button','','specialty-trigger');filterButton.type='button';
  filterButton.setAttribute('aria-controls',filterPanel.id);
  finder.querySelector('.branch-native').hidden=true;
  finder.insertBefore(filterButton,finder.querySelector('#results'));finder.append(filterPanel);
  function showOptions(open){
    filterPanel.hidden=!open;filterButton.setAttribute('aria-expanded',String(open));
  }
  showOptions(false);
  filterButton.onclick=()=>showOptions(filterPanel.hidden);
  for(const opt of branch.options){
    const choice=element('button',opt.textContent,'specialty-option');choice.type='button';choice.value=opt.value;
    choice.onclick=()=>{branch.value=opt.value;showOptions(false);filter();filterButton.focus({preventScroll:true})};
    filterPanel.append(choice);
  }
  finder.addEventListener('keydown',e=>{if(e.key==='Escape'&&!filterPanel.hidden){showOptions(false);filterButton.focus()}});
  document.addEventListener('pointerdown',e=>{if(!filterPanel.hidden&&!finder.contains(e.target))showOptions(false)});
  const thumbs=new Map();
  for(const row of list){
    const b=element('button','','portrait-thumb');b.type='button';
    b.setAttribute('aria-label','Vezi profilul dr. '+row.dataset.name);b.title='Dr. '+row.dataset.name;
    const face=row.querySelector('.avatar').cloneNode(true);b.append(face);
    b.onclick=()=>present(row,matches.indexOf(row)>=matches.indexOf(selected)?1:-1);
    thumbs.set(row,b);strip.append(b);
  }
  const sources=document.querySelector('.team-sources');
  const sourceList=sources.querySelector('ul');
  for(const row of list){
    const {name,source,sourceLabel,credit,creditUrl}=row.dataset;
    const item=document.createElement('li');
    item.append(element('strong','Dr. '+name));
    for(const [label,url] of [[sourceLabel,source],['Foto · '+credit,creditUrl]]){
      if(!url)continue;
      const link=element('a',label);link.href=url;link.target='_blank';link.rel='noopener noreferrer';
      item.append(link);
    }
    sourceList.append(item);
  }
  sources.hidden=false;

  function motion(node,frames,options){
    if(reduced.matches||!node.animate)return;
    node.getAnimations().forEach(a=>a.cancel());
    node.animate(frames,{duration:480,easing:'cubic-bezier(.2,.8,.2,1)',...options});
  }
  function present(row,direction=1,animate=true){
    if(!row)return;
    const previous=selected,old=print.firstElementChild;
    selected=row;
    const {name,photo,specialties,bio}=row.dataset, spec=specialties.split('|'), parts=name.split(' ');
    const surname=parts.pop(), first=parts.join(' ');
    const face=photo?new Image():element('div',first[0]+surname[0],'print-monogram');
    if(photo){face.alt='';face.src=photo}
    const transition=animate&&!reduced.matches&&old&&previous!==row;
    if(transition){
      print.replaceChildren(face,old);old.classList.add('departing');
      const exit=old.animate([{clipPath:'inset(0 0 0 0)'},{clipPath:direction>0?'inset(0 100% 0 0)':'inset(0 0 0 100%)'}],{duration:480,easing:'cubic-bezier(.65,0,.2,1)',fill:'forwards'});
      exit.onfinish=()=>old.remove();
      motion(face,[{transform:'scale(1.055)'},{transform:'scale(1)'}],{duration:650});
    }else print.replaceChildren(face);
    const content=section.querySelector('.story-copy'),heading=element('h3','Dr. '+first+' ');
    heading.append(element('em',surname));
    content.replaceChildren(element('p',spec.join(' · '),'discipline'),heading,element('p',bio,'context'));
    section.querySelector('.profile-call').setAttribute('aria-label','Sună la recepție pentru o programare la Dr. '+name);
    section.querySelector('.folio').textContent=(matches.indexOf(row)+1)+' / '+matches.length;
    section.querySelectorAll('.gallery-controls button').forEach(button=>button.disabled=matches.length<=1);
    list.forEach(item=>{const pick=item.querySelector('button');if(item===row)pick.setAttribute('aria-current','true');else pick.removeAttribute('aria-current')});
    for(const [item,thumb] of thumbs)thumb.setAttribute('aria-pressed',String(item===row));
    const active=thumbs.get(row);
    if(!strip.hidden){
      const offset=active.getBoundingClientRect().left-strip.getBoundingClientRect().left;
      if(offset<0||offset+active.offsetWidth>strip.clientWidth)strip.scrollTo({left:strip.scrollLeft+offset-strip.clientWidth/2+active.offsetWidth/2,behavior:reduced.matches?'instant':'smooth'});
    }
    if(transition){
      motion(heading,[{opacity:.12,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:420});
      motion(content.querySelector('.context'),[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:480});
    }
  }
  function filter(){
    const term=plain(query.value.trim());
    matches=list.filter(row=>{
      const ok=plain(row.dataset.name).includes(term)&&(!branch.value||row.dataset.specialties.split('|').includes(branch.value));
      row.hidden=!ok;return ok;
    });
    gallery.hidden=directory.hidden=!matches.length;
    strip.hidden=matches.length<2;
    for(const [row,thumb] of thumbs)thumb.hidden=row.hidden;
    filterButton.textContent=branch.selectedOptions[0].textContent;
    filterButton.setAttribute('aria-label','Specialitate · '+filterButton.textContent);
    for(const opt of filterPanel.children)opt.setAttribute('aria-pressed',String(opt.value===branch.value));
    section.querySelector('.empty-state').hidden=!!matches.length;
    section.querySelector('#results').textContent=matches.length===1?'1 medic':matches.length+' medici';
    present(matches.includes(selected)?selected:matches[0]);
  }
  function step(dir){if(matches.length>1)present(matches[(matches.indexOf(selected)+dir+matches.length)%matches.length],dir)}
  const roomPicker=document.getElementById('room-picker');
  for(const option of branch.options){
    if(option.value)roomPicker.append(option.cloneNode(true));
  }
  roomPicker.hidden=false;
  roomPicker.addEventListener('change',()=>{
    const name=roomPicker.value;
    if(!name)return;
    const event=new CustomEvent('room-preview',{detail:name,cancelable:true});
    if(document.dispatchEvent(event))openSpecialty(name);
    roomPicker.value='';
  });
  function openSpecialty(name,doctor){
    showOptions(false);branch.value=name;
    if(branch.value!==name)return;
    query.value='';
    if(doctor)selected=list.find(row=>row.dataset.name===doctor)||selected;
    filter();
    const target=section.querySelector('.showcase');
    target.tabIndex=-1;
    target.setAttribute('aria-label','Medicii din specialitatea '+name);
    if(location.hash!=='#medici'){
      history.pushState(null,'','#medici');
      window.dispatchEvent(new Event('hashchange'));
    }
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start',behavior:reduced.matches||document.querySelector('.office-visit')?'instant':'smooth'});
    motion(target,[{boxShadow:'0 0 0 3px #caa156'},{boxShadow:'0 0 0 0 transparent'}],{duration:1050});
  }
  document.addEventListener('room-enter',event=>openSpecialty(event.detail.specialty,event.detail.doctor));
  section.querySelector('.prev').onclick=()=>step(-1);section.querySelector('.next').onclick=()=>step(1);
  stage.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}});
  stage.addEventListener('pointerdown',e=>{if(!e.target.closest('button'))touch={x:e.clientX,y:e.clientY}});
  stage.addEventListener('pointerup',e=>{if(touch){const dx=e.clientX-touch.x,dy=e.clientY-touch.y;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3)step(dx<0?1:-1)}touch=null});
  stage.addEventListener('pointercancel',()=>{touch=null});
  directory.addEventListener('click',e=>{const button=e.target.closest('.pick');if(!button)return;present(button.closest('li'));stage.focus({preventScroll:true});gallery.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'})});
  query.addEventListener('input',filter);branch.addEventListener('change',filter);
  section.querySelector('.clear-filters').onclick=()=>{query.value='';branch.value='';filter();query.focus()};
  finder.hidden=false;gallery.hidden=false;directory.open=false;filter();
  if('IntersectionObserver' in window){
    const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(!entry.isIntersecting)return;
      motion(entry.target,[{opacity:.35,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:650});
      reveal.unobserve(entry.target);
    }),{threshold:.18});
    document.querySelectorAll('.team-head,.visit>.questions,.contact-grid').forEach(node=>reveal.observe(node));
  }
})();
