/* =========================================================
   SRI V CURTAINS — motion
   Slow, deliberate, cinematic. Nothing bounces.
   ========================================================= */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const hasGSAP = !!(window.gsap && window.ScrollTrigger);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  $('[data-year]').textContent = new Date().getFullYear();

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.35, easing: t => 1 - Math.pow(1 - t, 4), smoothWheel: true });
    if (hasGSAP) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  /* ---------- Menu ---------- */
  const root = document.documentElement;
  const menuBtn = $('.head__menu');
  const setMenu = open => {
    root.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open);
    open ? lenis?.stop() : lenis?.start();
  };
  menuBtn.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    const target = id === '#top' ? 0 : $(id);
    if (target === null) return;
    e.preventDefault();
    setMenu(false);
    if (lenis) lenis.scrollTo(target, { duration: 1.8, offset: 0 });
    else (target === 0 ? window.scrollTo({ top: 0, behavior: 'smooth' }) : target.scrollIntoView({ behavior: 'smooth' }));
  }));

  /* ---------- Header + WhatsApp visibility ---------- */
  const head = $('.head');
  const wa = $('.wa');
  const visitSec = $('#visit');
  let lastY = 0;
  addEventListener('scroll', () => {
    const y = scrollY;
    const visitTop = visitSec ? visitSec.getBoundingClientRect().top : Infinity;
    head.classList.toggle('is-solid', y > 40);
    wa.classList.toggle('is-on', y > innerHeight * .7 && visitTop > innerHeight * .65);
    lastY = y;
  }, { passive: true });

  /* ---------- Collections: sticky editorial crossfade ---------- */
  const stageImgs = $$('.col-stage__img');
  const stageNum = $('.col-stage__num');
  const stageCap = $('.col-stage__cap');
  const rows = $$('.index__row');
  let curSlot = 0;
  let activeSrc = stageImgs[0]?.getAttribute('src') || '';

  const showCollection = row => {
    rows.forEach(r => r.classList.toggle('is-active', r === row));
    if (stageNum) stageNum.textContent = `${row.dataset.num} / 08`;
    if (stageCap) stageCap.textContent = row.dataset.title;
    const nextSrc = row.dataset.img;
    if (!stageImgs.length || nextSrc === activeSrc) return;
    activeSrc = nextSrc;
    const nextSlot = 1 - curSlot;
    stageImgs[nextSlot].src = nextSrc;
    stageImgs[nextSlot].alt = row.dataset.title;
    stageImgs[nextSlot].classList.add('is-active');
    stageImgs[curSlot].classList.remove('is-active');
    curSlot = nextSlot;
  };

  rows.forEach(row => {
    row.addEventListener('pointerenter', () => showCollection(row));
    row.addEventListener('focus', () => showCollection(row));
    row.addEventListener('click', () => showCollection(row));
  });

  /* ---------- Enquiry → WhatsApp ---------- */
  $('#enquiry').addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const text = `Hello Sri V Curtains,\n\nName: ${f.get('name')}\nTelephone: ${f.get('phone')}\nInterested in: ${f.get('service')}\n${f.get('message') || ''}`;
    window.open(`https://wa.me/919842279452?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });

  /* ---------- No-animation fallback ---------- */
  const finishIntro = () => {
    document.body.classList.remove('is-loading');
    $('.intro').classList.add('is-gone');
    if (hasGSAP) ScrollTrigger.refresh();
  };
  if (!hasGSAP || reduce) { finishIntro(); return; }

  gsap.registerPlugin(ScrollTrigger);
  const EASE = 'expo.out';
  const EASE_IO = 'expo.inOut';

  /* ---------- Intro → Hero ---------- */
  gsap.set('.hero .ln > span', { yPercent: 110 });
  gsap.set('.hero__frame', { clipPath: 'inset(0% 50% 0% 50%)' });
  gsap.set('.hero__frame img', { scale: 1.35 });
  gsap.set(['.hero .fade', '.hero__media .cap', '.head'], { autoAlpha: 0 });
  gsap.set('.intro__rule', { scaleX: 0 });
  gsap.set(['.intro__word', '.intro__sub'], { autoAlpha: 0, y: 14 });

  const start = () => {
    const tl = gsap.timeline();
    tl.to('.intro__word', { autoAlpha: 1, y: 0, duration: .45, ease: EASE })
      .to('.intro__rule', { scaleX: 1, duration: .4, ease: EASE_IO }, .05)
      .to('.intro__sub', { autoAlpha: 1, y: 0, duration: .35, ease: EASE }, .12)
      .to('.intro__mark', { autoAlpha: 0, y: -8, duration: .3, ease: 'power2.in' }, .65)
      .to('.intro', { clipPath: 'inset(0 0 100% 0)', duration: .65, ease: EASE_IO, onComplete: finishIntro }, .75)
      // crisp curtain-parting reveal of the hero photograph
      .to('.hero__frame', { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.0, ease: EASE_IO }, .85)
      .to('.hero__frame img', { scale: 1.04, duration: 1.4, ease: EASE }, .85)
      .to('.hero .ln > span', { yPercent: 0, duration: .9, ease: EASE, stagger: .07 }, 1.05)
      .to('.head', { autoAlpha: 1, duration: .55, ease: 'power2.out' }, 1.0)
      .to(['.hero__media .cap', '.hero .fade'], { autoAlpha: 1, duration: .7, ease: 'power2.out', stagger: .06 }, 1.2);
  };
  let started = false;
  const runOnce = () => { if (!started) { started = true; start(); } };
  if (document.fonts) Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 300))]).then(runOnce);
  else runOnce();

  /* ---------- Hero scroll: gentle depth ---------- */
  gsap.to('.hero__frame img', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__l--1', { yPercent: -40, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__l--2', { yPercent: 30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* ---------- Line reveals (outside hero) ---------- */
  $$('.ln > span').forEach(s => {
    if (s.closest('.hero')) return;
    const block = s.closest('.h2, .statement__text, blockquote') || s;
    gsap.from(s, {
      yPercent: 110, duration: 1.6, ease: EASE,
      delay: [...block.querySelectorAll('.ln > span')].indexOf(s) * .1,
      scrollTrigger: { trigger: block, start: 'top 85%' }
    });
  });

  /* ---------- Soft fades ---------- */
  $$('.reveal').forEach(el => {
    gsap.from(el, { opacity: 0, y: 28, duration: 1.4, ease: EASE, scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
  });

  /* ---------- Image reveals: unveil downward + inner parallax ---------- */
  $$('.frame').forEach(fr => {
    if (fr.closest('.hero')) return;
    const img = $('img', fr);
    gsap.fromTo(fr, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.8, ease: EASE_IO, scrollTrigger: { trigger: fr, start: 'top 90%', once: true } });
    gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: fr, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $$('.cap, .room figcaption').forEach(c => {
    if (c.closest('.hero')) return;
    gsap.from(c, { opacity: 0, y: 12, duration: 1.4, ease: EASE, scrollTrigger: { trigger: c, start: 'top 95%', once: true } });
  });

  /* ---------- Collections rows ---------- */
  ScrollTrigger.batch('.index__row', {
    start: 'top 94%', once: true,
    onEnter: batch => gsap.from(batch, { opacity: 0, y: 32, duration: 1.2, ease: EASE, stagger: .06, clearProps: 'transform,opacity' })
  });

  /* ---------- Quote: slow drift ---------- */
  gsap.fromTo('.quote__bg', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.quote', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* ---------- Process animated timeline ---------- */
  const stepEls = $$('.steps .step');
  const railFill = $('.timeline__fill');
  if (stepEls.length && railFill) {
    const tl = gsap.timeline({
      scrollTrigger: { trigger: '.timeline', start: 'top 80%', once: true }
    });
    tl.to(railFill, { scaleX: 1, duration: 2.2, ease: 'power2.inOut' }, 0);
    stepEls.forEach((step, idx) => {
      const at = idx * .45;
      tl.from(step, { opacity: 0, y: 26, duration: .9, ease: EASE, clearProps: 'transform,opacity' }, at)
        .call(() => step.classList.add('is-lit'), null, at + .15);
    });

    // Interactive hover: smoothly scrub bronze rail to hovered milestone
    stepEls.forEach((step, idx) => {
      step.addEventListener('pointerenter', () => {
        const ratio = (idx + .35) / stepEls.length;
        gsap.to(railFill, { scaleX: Math.min(1, ratio), duration: .6, ease: EASE });
      });
    });
    $('.timeline').addEventListener('pointerleave', () => {
      gsap.to(railFill, { scaleX: 1, duration: .8, ease: EASE });
    });
  }

  /* ---------- Footer mark ---------- */
  gsap.from('.foot__mark .mark__word', { letterSpacing: '.34em', opacity: 0, duration: 2, ease: EASE, scrollTrigger: { trigger: '.foot', start: 'top 92%', once: true } });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
