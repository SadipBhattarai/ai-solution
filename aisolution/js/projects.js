document.getElementById('year').textContent = new Date().getFullYear();

  // Multi-grid carousel logic
  const track = document.getElementById('track');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const dotsWrap = document.getElementById('dots');

  function perView(){
    const w = window.innerWidth;
    if (w >= 1024) return 3;
    if (w >= 700)  return 2;
    return 1;
  }

  let pageIndex = 0;
  let pages = [];
  let autoplay = null;
  const AUTOPLAY_MS = 5200;

  function buildPages(){
    // unwrap if already paged
    const currentPages = Array.from(track.querySelectorAll('.page'));
    if (currentPages.length){
      const allCards = currentPages.flatMap(p => Array.from(p.children));
      track.innerHTML = '';
      allCards.forEach(c => track.appendChild(c));
    }

    const n = perView();
    pages = [];
    for (let i=0; i<track.children.length; i+=n){
      const page = document.createElement('div');
      page.className = 'page';
      for (let j=i; j<i+n && j<track.children.length; j++){
        page.appendChild(track.children[j]);
      }
      pages.push(page);
    }

    track.innerHTML = '';
    pages.forEach(p => track.appendChild(p));

    dotsWrap.innerHTML = '';
    pages.forEach((_,i)=>{
      const d=document.createElement('button');
      d.className='dot';
      d.addEventListener('click',()=>go(i,true));
      dotsWrap.appendChild(d);
    });

    pageIndex = 0;
    apply();
  }

  function apply(){
    track.style.transform = `translateX(${pageIndex * -100}%)`;
    dotsWrap.querySelectorAll('.dot').forEach((el,i)=>el.toggleAttribute('aria-current', i===pageIndex));
  }

  function go(i, manual=false){
    pageIndex = (i + pages.length) % pages.length;
    apply();
    if (manual) start();
  }

  function next(){ go(pageIndex + 1); }
  function prev(){ go(pageIndex - 1); }
  function start(){ stop(); if (pages.length>1) autoplay = setInterval(next, AUTOPLAY_MS); }
  function stop(){ if (autoplay) clearInterval(autoplay), autoplay=null; }

  nextBtn.addEventListener('click',()=>{ next(); start(); });
  prevBtn.addEventListener('click',()=>{ prev(); start(); });

  const carousel = document.getElementById('carousel');
  carousel.addEventListener('mouseenter', stop);
  carousel.addEventListener('mouseleave', start);
  window.addEventListener('resize', ()=>{ buildPages(); start(); });

  // Touch swipe
  let startX=null;
  track.addEventListener('touchstart', e=>{ startX = e.touches[0].clientX; }, {passive:true});
  track.addEventListener('touchmove', e=>{
    if(startX===null) return;
    const dx = e.touches[0].clientX - startX;
    if(Math.abs(dx)>40){ dx<0 ? next() : prev(); startX=null; }
  }, {passive:true});
  track.addEventListener('touchend', ()=>{ startX=null; });

  buildPages();
  start();