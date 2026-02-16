  /* Testimonials from DB (PUBLISHED ONLY) */
  const stage = document.getElementById('stage');
  const emptyMsg = document.getElementById('emptyMsg');
  let tData = [];
  let idx = 0, timer=null;
  const DURATION = 5200, EXIT_MS = 520;

  const escH = (s='') => String(s).replace(/[&<>"']/g, m=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const escA = (s='') => String(s).replace(/"/g,'&quot;');

  const starIcon = (filled) =>
    `<svg viewBox="0 0 24 24" aria-hidden="true" class="${filled?'star-on':'star-off'}"><path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>`;

  function starsRow(rating){
    const n = Math.max(0, Math.min(5, parseInt(rating||0,10)));
    return `<div class="stars" aria-label="Rating: ${n} out of 5">${[0,1,2,3,4].map(i=>starIcon(i<n)).join('')}</div>`;
  }
  function dotsTemplate(active){
    return `<div class="dots" role="tablist" aria-label="Testimonials">
      ${tData.map((_,i)=>`<span class="dot" role="tab" aria-selected="${i===active}" aria-current="${i===active}" data-i="${i}" tabindex="0"></span>`).join('')}
    </div>`;
  }
  function slideTemplate(item, activeIdx){
    const name=item.name||'Anonymous', email=item.email||'';
    const brand=(item.brand||name||'Client'), quote=item.comment||'';
    const title=item.title||email, avatar=item.avatar||`https://i.pravatar.cc/80?u=${encodeURIComponent(email||name)}`;
    const rating=item.rating||0;

    return `
      <div class="sheet s1" style="--rot:-6deg"></div>
      <div class="sheet s2" style="--rot:6deg"></div>
      <article class="card">
        <div class="slot" aria-hidden="true"></div>
        <div class="tape" aria-hidden="true"></div>
        <header class="card-top">
          <div>
            <div class="brand-name">${escH(brand)}</div>
            ${starsRow(rating)}
          </div>
          ${dotsTemplate(activeIdx)}
        </header>
        <blockquote>${escH(quote)}</blockquote>
        <div class="row">
          <div class="who">
            <span class="avatar"><img src="${escA(avatar)}" alt="${escA(name)}"></span>
            <div>
              <div class="name">${escH(name)}</div>
              <div class="title">${escH(title || '')}</div>
            </div>
          </div>
          <div class="app-id" aria-label="AI Solution">
            <span class="app-mark" aria-hidden="true"></span>
            <span class="app-text">AI Solution</span>
          </div>
        </div>
      </article>`;
  }

  function render(n){
    if (!tData.length){
      emptyMsg.style.display='block';
      stage.innerHTML='';
      return;
    }
    emptyMsg.style.display='none';

    const nextIndex = (n + tData.length) % tData.length;

    const currentCard = stage.querySelector('.card');
    if (currentCard){
      const ghost = document.createElement('div'); ghost.className='ghost exit-left'; stage.appendChild(ghost);
      setTimeout(()=>ghost.remove(), EXIT_MS);
    }

    idx = nextIndex;
    stage.classList.remove('enter');
    stage.innerHTML = slideTemplate(tData[idx], idx);
    void stage.offsetWidth;           // reflow to restart animations
    stage.classList.add('enter');     // triggers .enter animations (card fades in)

    stage.querySelectorAll('.dot').forEach(dot=>{
      dot.addEventListener('click', ()=>{ const i = Number(dot.dataset.i)||0; render(i); restart(); });
      dot.addEventListener('keydown', e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); const i=Number(dot.dataset.i)||0; render(i); restart(); }});
    });
  }

  function next(){ render(idx + 1); }
  function start(){ stop(); if (tData.length>1) timer = setInterval(next, DURATION); }
  function stop(){ if (timer) clearInterval(timer), timer=null; }
  function restart(){ start(); }
  stage.addEventListener('mouseenter', stop);
  stage.addEventListener('mouseleave', start);
  document.addEventListener('visibilitychange', ()=>{ if(document.hidden) stop(); else start(); });

  async function loadFromDB(){
    try{
      // IMPORTANT: only published feedback for public page
      const r = await fetch("backend/get_feedback.php?scope=public",{credentials:'include'});
      const data = await r.json();
      tData = Array.isArray(data) ? data : [];
    }catch(e){
      tData = [];
    }
    render(0); start();
  }
  loadFromDB();

  /* Rating input */
  const ratingBar  = document.getElementById('ratingBar');
  const ratingValue= document.getElementById('ratingValue');
  const form       = document.getElementById('feedbackForm');
  const alertBox   = document.getElementById('feedbackAlert');

  const inputStarSVG = `<svg viewBox="0 0 24 24"><path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>`;
  for(let i=1;i<=5;i++){
    const b=document.createElement('button');
    b.type='button'; b.className='star-btn'; b.innerHTML=inputStarSVG; b.dataset.val=i;
    b.addEventListener('mouseenter',()=>paint(i));
    b.addEventListener('mouseleave',()=>paint(Number(ratingValue.value||0)));
    b.addEventListener('click',()=>{ ratingValue.value=i; paint(i); });
    ratingBar.appendChild(b);
  }
  function paint(n){ ratingBar.querySelectorAll('.star-btn').forEach((el,idx)=>el.classList.toggle('active',idx<n)); }

  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    alertBox.innerHTML = '<small style="color:var(--muted)">Submitting…</small>';
    const fd = new FormData(form);
    try{
      const res = await fetch('backend/save_feedback.php',{method:'POST', body:fd, credentials:'include'});
      const txt = await res.text();
      if ((txt||'').toLowerCase().includes('success')){
        alertBox.innerHTML = '<div style="background:#0f2a22;color:#97f2ca;border:1px solid #1a4a3c;padding:10px;border-radius:10px;font-weight:700">Thanks! Your feedback will appear once it’s published by our team.</div>';
        form.reset(); paint(0);
        await loadFromDB(); // won't show until published
      }else{
        alertBox.innerHTML = '<div style="background:#2a1515;color:#ffbcbc;border:1px solid #5a2323;padding:10px;border-radius:10px;font-weight:700">'+(txt||'Failed to submit feedback.')+'</div>';
      }
    }catch(err){
      alertBox.innerHTML = '<div style="background:#2a1515;color:#ffbcbc;border:1px solid #5a2323;padding:10px;border-radius:10px;font-weight:700">Error connecting to server.</div>';
    }
  });