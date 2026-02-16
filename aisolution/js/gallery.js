 document.getElementById('year').textContent = new Date().getFullYear();

  const images = [
    {src:'images/gallery1.jpg', label:'Nagasaki · Prefecture'},
    {src:'images/gallery2.jpg', label:'Marrakesh · Morocco'},
    {src:'images/gallery3.jpg', label:'Kötschach · National Park'},
    {src:'images/gallery4.jpg', label:'Swiss · Alps'},
    {src:'images/gallery5.jpg', label:'Desert · Dunes'},
    {src:'images/gallery6.jpg', label:'City · Night'}
  ];

  // Build strip cards (tight spacing)
  const rail = document.getElementById('rail');
  rail.innerHTML = images.map(g => `
    <article class="card">
      <img src="${g.src}" alt="${g.label}">
      <div class="shade"></div>
      <span class="chip">${g.label.split('·')[0]?.trim() || 'Gallery'}</span>
      <div class="cap">${g.label}</div>
    </article>
  `).join('');

  // Set hero to first image and ensure cover
  if(images[0]) document.getElementById('heroBg').style.backgroundImage = `url('${images[0].src}')`;

  // Below-hero grid (tight gaps)
  const grid = document.getElementById('grid');
  grid.innerHTML = images.map(g => `<figure class="tile"><img src="${g.src}" alt="${g.label}"></figure>`).join('');

  // Paging (3 “pages” of horizontal scroll)
  const prev = document.getElementById('prevBtn');
  const next = document.getElementById('nextBtn');
  const dots = [document.getElementById('dot1'), document.getElementById('dot2'), document.getElementById('dot3')];

  let page = 0;
  function applyDots(){ dots.forEach((d,i)=> d.toggleAttribute('aria-current', i===page)); }
  function go(dir){
    const w = rail.clientWidth;
    page = Math.max(0, Math.min(2, page + dir));
    rail.scrollTo({ left: page*w, behavior:'smooth' });
    applyDots();
  }
  next.addEventListener('click', ()=>go(+1));
  prev.addEventListener('click', ()=>go(-1));
  dots.forEach((d,i)=> d.addEventListener('click', ()=>{ page=i; go(0); }));

  // Autoplay + pause on hover
  const hero = document.getElementById('hero');
  let timer = setInterval(()=>{ page = (page+1)%3; go(0); }, 5000);
  hero.addEventListener('mouseenter', ()=>clearInterval(timer));
  hero.addEventListener('mouseleave', ()=>timer = setInterval(()=>{ page = (page+1)%3; go(0); }, 5000));