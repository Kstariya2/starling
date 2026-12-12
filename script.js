(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const menuToggle = document.getElementById('menuToggle');
  const nav = document.getElementById('siteNav');
  const modal = document.getElementById('infoModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalMessage = document.getElementById('modalMessage');
  const modalClose = document.getElementById('modalClose');
  const modalOkay = document.getElementById('modalOkay');
  const backTop = document.getElementById('backTop');
  let previousFocus = null;

  document.getElementById('year').textContent = new Date().getFullYear();

  // Reveal only after the hero, logo and fonts have had a chance to decode.
  // A short fallback prevents a slow network from leaving the curtains closed.
  const curtainLayer = document.querySelector('.curtain-reveal');
  if (reducedMotion) {
    curtainLayer?.remove();
  } else if (curtainLayer) {
    let curtainStarted = false;
    const startCurtain = () => {
      if (curtainStarted) return;
      curtainStarted = true;
      requestAnimationFrame(() => document.body.classList.add('page-ready'));
    };
    const heroPreload = new Image();
    heroPreload.src = window.matchMedia('(max-width: 800px)').matches ? 'assets/starling-hero-mobile.webp' : 'assets/starling-hero.webp';
    const imageReady = heroPreload.decode ? heroPreload.decode().catch(() => {}) : Promise.resolve();
    const logo = document.querySelector('.brand img');
    const logoReady = logo && logo.decode ? logo.decode().catch(() => {}) : Promise.resolve();
    const fontsReady = document.fonts?.ready ? document.fonts.ready.catch(() => {}) : Promise.resolve();
    Promise.race([
      Promise.all([imageReady, logoReady, fontsReady]),
      new Promise(resolve => window.setTimeout(resolve, 1350))
    ]).then(startCurtain);
  }

  function closeNav() {
    nav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
  }
  menuToggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeNav));

  function showModal(heading, message) {
    previousFocus = document.activeElement;
    modalTitle.textContent = heading;
    modalMessage.textContent = message;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    modalOkay.focus();
  }
  function hideModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
  }

  document.querySelectorAll('[data-coming]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault(); closeNav();
    showModal(`${link.dataset.coming} is on its way`, "We are taking a little time to make this lovely. This part of StarLing Café will be ready soon.");
  }));
  document.querySelectorAll('[data-order]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault(); closeNav();
    showModal('Online ordering is brewing', 'Our online ordering experience is being prepared. Check back soon, or visit us when we open.');
  }));
  document.querySelectorAll('[data-contact]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault(); closeNav();
    showModal('A hello is always welcome', 'Our contact number, email and café address will be added here once they are finalised.');
  }));

  // Front-end rating preview. It intentionally does not store or send ratings until a review destination is connected.
  const ratingButtons = [...document.querySelectorAll('.rating-star')];
  const ratingSubmit = document.getElementById('ratingSubmit');
  const ratingHint = document.getElementById('ratingHint');
  let selectedRating = 0;
  ratingButtons.forEach(button => {
    button.addEventListener('click', () => {
      selectedRating = Number(button.dataset.rating);
      ratingButtons.forEach(star => {
        const active = Number(star.dataset.rating) <= selectedRating;
        star.classList.toggle('is-selected', active);
        star.setAttribute('aria-pressed', String(Number(star.dataset.rating) === selectedRating));
      });
      ratingSubmit.disabled = false;
      ratingHint.textContent = `You picked ${selectedRating} out of 5 stars. Lovely choice.`;
    });
  });
  ratingSubmit?.addEventListener('click', () => {
    if (!selectedRating) return;
    showModal('Thank you for the stars!', `You selected ${selectedRating} out of 5 stars. This is a preview for now; your rating is not sent or saved. Public reviews will be enabled when StarLing’s review link is ready.`);
  });

  modalClose.addEventListener('click', hideModal);
  modalOkay.addEventListener('click', hideModal);
  modal.addEventListener('click', event => { if (event.target === modal) hideModal(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && modal.classList.contains('open')) hideModal(); });

  // Gentle reveal as sections enter the viewport.
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach(item => observer.observe(item));
  } else revealItems.forEach(item => item.classList.add('is-visible'));

  // Start the 3D coffee scene only near the viewport; observers avoid continuous off-screen work.
  const feelingScene = document.querySelector('.feeling-section');
  if (feelingScene && 'IntersectionObserver' in window && !reducedMotion) {
    const sceneObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => feelingScene.classList.toggle('is-active', entry.isIntersecting));
    }, { threshold: 0.12, rootMargin: '120px 0px' });
    sceneObserver.observe(feelingScene);
  } else if (feelingScene && !reducedMotion) {
    feelingScene.classList.add('is-active');
  }

  // Restrained 3D tilt on the two coming-soon cards (desktop pointer only).
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (finePointer && !reducedMotion) {
    document.querySelectorAll('.tilt-card').forEach(card => {
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 3.5).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg) translateY(-2px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  let scrollTick = false;
  window.addEventListener('scroll', () => {
    if (!scrollTick) {
      window.requestAnimationFrame(() => {
        backTop.classList.toggle('visible', window.scrollY > 600);
        scrollTick = false;
      });
      scrollTick = true;
    }
  }, { passive: true });
  backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }));
})();
