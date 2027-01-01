const header = document.querySelector('header');
const trigger = header.querySelector('.menu-toggle');
function setMenu(open) {
  header.classList.toggle('expanded',open);
  trigger.setAttribute('aria-expanded', String(open));
  trigger.setAttribute('aria-label',open?'Close menu':'Open menu');
  trigger.querySelector('path').setAttribute('d',open?'M5 5L19 19M19 5L5 19':'M3 6h18M3 12h18M3 18h18');
}
trigger.addEventListener('click', () => setMenu(!header.classList.contains('expanded')));
document.addEventListener('click',e=>{
  if (!header.contains(e.target) || e.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown',e=>{
  if (e.key==='Escape' && header.classList.contains('expanded')) {setMenu(false);trigger.focus()}
});
document.querySelectorAll('[data-copy]').forEach(b=>{
  b.addEventListener('click',async()=>{
    const notice=b.nextElementSibling;
    try {await navigator.clipboard.writeText(b.dataset.copy);notice.textContent='Copied'}
    catch {const r=document.createRange();r.selectNodeContents(b.previousElementSibling);const s=window.getSelection();s.removeAllRanges();s.addRange(r);notice.textContent='Address selected'}
    setTimeout(()=>notice.textContent='',3000)
  });
});
const clean = s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
document.querySelectorAll('[data-library]').forEach(container=>{
  const search=container.querySelector('input');
  const items=Array.from(container.querySelectorAll('[data-groups]'),el=>({el,terms:clean(el.textContent),groups:el.dataset.groups.split(' ')}));
  const buttons=Array.from(container.querySelectorAll('[data-filter]'));
  const more=container.querySelector('[data-more]');
  const total=container.querySelector('[role=status]');
  const groupSize=Number(container.dataset.library);
  let active='All',limit=groupSize;
  function refresh(){
    const query=clean(search.value).split(' ');
    let count=0;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(active===b.dataset.filter)));
    items.forEach(({el,terms,groups})=>{
      const match=(active==='All'||groups.includes(active))&&query.every(word=>terms.includes(word));
      if(match)count++;
      el.hidden=(!match||count>limit);
    });
    more.hidden=count<=limit;
    total.textContent=count===0?'No matches. Try another term or choose All.': (count>limit?'Showing '+limit+' of ':'') + count+(count===1?' result':' results');
  }
  buttons.forEach(b=>b.addEventListener('click',()=>{active=b.dataset.filter;limit=groupSize;refresh()}));
  search.addEventListener('input',()=>{limit=groupSize;refresh()});
  more.addEventListener('click',()=>{
    const last=items.filter(i=>!i.el.hidden).at(-1);
    limit+=groupSize;refresh();
    const next=items.slice(items.indexOf(last)+1).find(i=>!i.el.hidden);
    next?.el.querySelector('a')?.focus({preventScroll:true});
  });
  container.querySelector('.tools').hidden=false;
  refresh();
});
document.querySelectorAll('.exhibit').forEach(figure=>{
  const buttons=Array.from(figure.querySelectorAll('button[data-scenario]'));
  const panels=Array.from(figure.querySelectorAll('.scenario'));
  function select(active){
    panels.forEach((panel,i)=>panel.hidden=i!==active);
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===active)));
  }
  buttons.forEach((button,i)=>button.addEventListener('click',()=>select(i)));
  select(0);
  figure.querySelector('.filters').hidden=false;
});

function currentSection(){
  if (!document.body.classList.contains('home')) return;
  const links=document.querySelectorAll('#nav a');
  links.forEach(link=>link.removeAttribute('aria-current'));
  const active=location.hash==='#about'?1:0;
  links[active].setAttribute('aria-current',active===1?'location':'page');
}
window.addEventListener('hashchange',currentSection);
currentSection();
