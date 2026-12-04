(() => {
  const menu = document.getElementById('nav');
  const toggle = document.querySelector('.nav-toggle');
  function openMenu(open) {
    menu.classList.toggle('open',open);
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open ? 'Închide meniul' : 'Deschide meniul');
    toggle.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
  }
  toggle.addEventListener('click',()=>openMenu(!menu.classList.contains('open')));
  matchMedia('(max-width:720px)').addEventListener('change',()=>openMenu(false));
  document.addEventListener('pointerdown',event=>{
    if(menu.classList.contains('open')&&!menu.contains(event.target)&&!toggle.contains(event.target))openMenu(false);
  });
  menu.addEventListener('click',event=>{if(event.target.closest('a'))openMenu(false)});
  document.addEventListener('keydown',event=>{if(event.key==='Escape' && menu.classList.contains('open')){openMenu(false);toggle.focus()}});
  const links = [...menu.querySelectorAll('a')];
  function mark() {
    const active = location.hash || '#acasa';
    links.forEach(link=>{if(link.hash===active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')});
  }
  window.addEventListener('hashchange',mark);
  mark();
})();

