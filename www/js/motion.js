/* ==========================================================================
   CollegeConnect — Motion Choreography Engine
   Scroll progress · Parallax · Reveals · 3D Tilt · Spotlight · Counters
   ========================================================================== */

(function () {
  const prefersReduced = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.getAttribute('data-motion') === 'reduced';

  const isTouchDevice = () =>
    window.matchMedia('(hover: none) and (pointer: coarse)').matches;

  function initScrollAndParallax() {
    const progressBar = document.getElementById('scrollProgress');
    const header = document.getElementById('siteHeader');
    const parallaxEls = Array.from(document.querySelectorAll('[data-parallax]'));
    const navLinks = Array.from(document.querySelectorAll('.nav-link'));
    const bottomLinks = Array.from(document.querySelectorAll('[data-bottom-nav]'));
    const sections = ['top', 'showcase', 'explorer', 'chat-panel', 'features', 'install', 'faq']
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    let ticking = false;

    const update = () => {
      const scrollY = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(1, Math.max(0, scrollY / maxScroll));

      if (progressBar) {
        progressBar.style.transform = `scaleX(${pct})`;
      }

      if (header) {
        header.classList.toggle('is-scrolled', scrollY > 18);
      }

      if (!prefersReduced() && parallaxEls.length) {
        parallaxEls.forEach((el) => {
          const factor = parseFloat(el.getAttribute('data-parallax') || '0');
          el.style.transform = `translate3d(0, ${(scrollY * factor).toFixed(1)}px, 0)`;
        });
      }

      // Highlight active navigation link based on scroll position
      let current = 'top';
      for (const sec of sections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= 160) current = sec.id;
      }

      navLinks.forEach((link) => {
        const target = link.getAttribute('href')?.replace('#', '');
        link.classList.toggle('is-active', target === current);
      });

      bottomLinks.forEach((link) => {
        const target = link.getAttribute('href')?.replace('#', '');
        link.classList.toggle('is-active', target === current);
      });

      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );

    update();
  }

  function initRevealObserver() {
    const els = document.querySelectorAll('.reveal');
    if (!els.length) return;

    if (!('IntersectionObserver' in window) || prefersReduced()) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    els.forEach((el) => observer.observe(el));
  }

  function initTiltAndSpotlight() {
    if (isTouchDevice()) return;

    const bindCard = (el) => {
      if (el.dataset.tiltBound) return;
      el.dataset.tiltBound = 'true';
      const isPhone = el.classList.contains('phone-slot');
      const target = isPhone ? el.querySelector('.phone-frame') : el;
      const maxDeg = isPhone ? 9 : 6;

      el.addEventListener('pointermove', (e) => {
        if (prefersReduced()) return;
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;

        el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
        el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);

        const rotateY = (x - 0.5) * maxDeg * 2;
        const rotateX = (0.5 - y) * maxDeg * 2;
        if (target) {
          target.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
        }
      });

      el.addEventListener('pointerleave', () => {
        if (target) {
          target.style.transform = '';
        }
      });
    };

    document.querySelectorAll('[data-tilt], .glass-card').forEach(bindCard);
  }

  function animateCounters() {
    const counters = document.querySelectorAll('[data-count]');
    counters.forEach((el) => {
      const target = Number(el.getAttribute('data-count') || 0);
      const suffix = el.getAttribute('data-suffix') || '';

      if (prefersReduced()) {
        el.textContent = `${target}${suffix}`;
        return;
      }

      const start = performance.now();
      const duration = 900;

      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = `${Math.round(target * eased)}${suffix}`;
        if (t < 1) requestAnimationFrame(step);
      };

      requestAnimationFrame(step);
    });
  }

  function initShowcaseCarouselDots() {
    const track = document.getElementById('phonesTrack');
    const dots = Array.from(document.querySelectorAll('.showcase-dot'));
    const slots = Array.from(document.querySelectorAll('.phone-slot'));
    if (!track || !dots.length) return;

    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = Number(dot.dataset.slide || 0);
        const target = slots[idx];
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
      });
    });

    track.addEventListener(
      'scroll',
      () => {
        const center = track.scrollLeft + track.clientWidth / 2;
        let closest = 0;
        let minDist = Infinity;
        slots.forEach((slot, i) => {
          const slotCenter = slot.offsetLeft + slot.clientWidth / 2;
          const dist = Math.abs(slotCenter - center);
          if (dist < minDist) {
            minDist = dist;
            closest = i;
          }
        });
        dots.forEach((d, i) => d.classList.toggle('is-active', i === closest));
      },
      { passive: true }
    );
  }

  window.CC_MOTION = {
    init() {
      initScrollAndParallax();
      initRevealObserver();
      initTiltAndSpotlight();
      animateCounters();
      initShowcaseCarouselDots();
    },
    setReducedMotion(enabled) {
      document.documentElement.setAttribute('data-motion', enabled ? 'reduced' : 'full');
    }
  };
})();
