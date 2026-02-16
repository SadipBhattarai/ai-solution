document.getElementById('year').textContent = new Date().getFullYear();

  fetch("backend/get_events.php")
    .then(res => res.json())
    .then(events => {
      const rail = document.getElementById('rail');
      const grid = document.getElementById('eventsGrid');

      if (!Array.isArray(events) || !events.length){
        rail.innerHTML = '<div style="padding:14px">No upcoming events right now.</div>';
        grid.innerHTML = '<div style="padding:6px 0; color:#c9ced8">No upcoming events right now.</div>';
        return;
      }

      // HERO image + title from first event
      const firstImg = events[0]?.image ? `images/${events[0].image}` : 'images/hero_fallback.jpg';
      document.getElementById('heroBg').style.backgroundImage = `url('${firstImg}')`;
      document.getElementById('heroTitle').textContent = events[0]?.title || 'Upcoming Events';

      // TOP STRIP (gallery cards)
      rail.innerHTML = events.map(ev => {
        const img = ev.image ? `images/${ev.image}` : 'images/hero_fallback.jpg';
        const place = ev.location || 'On-site';
        return `
          <article class="card">
            <img src="${img}" alt="${ev.title}">
            <div class="shade"></div>
            <span class="chip">${place}</span>
            <div class="cap">${ev.title}</div>
          </article>`;
      }).join('');

      // GRID LIST BELOW
      grid.innerHTML = events.map(ev => `
        <div class="event">
          <img src="${ev.image ? `images/${ev.image}` : 'images/hero_fallback.jpg'}" alt="${ev.title}">
          <div>
            <h3>${ev.title}</h3>
            <div class="meta">${ev.event_date || ''} · ${ev.location || ''}</div>
            <p>${ev.description || ''}</p>
          </div>
        </div>
      `).join('');

      // Paging for strip (3 pages)
      const dots = [document.getElementById('dot1'), document.getElementById('dot2'), document.getElementById('dot3')];
      const prev = document.getElementById('prevBtn');
      const next = document.getElementById('nextBtn');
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
      let timer = setInterval(()=>{ page = (page+1)%3; go(0); }, 5200);
      hero.addEventListener('mouseenter', ()=>clearInterval(timer));
      hero.addEventListener('mouseleave', ()=>timer = setInterval(()=>{ page = (page+1)%3; go(0); }, 5200));
    })
    .catch(err => {
      console.error(err);
      document.getElementById('rail').innerHTML =
        '<div style="padding:14px">⚠️ Could not load events.</div>';
      document.getElementById('eventsGrid').innerHTML =
        '<div style="padding:6px 0; color:#c9ced8">⚠️ Could not load events.</div>';
    });