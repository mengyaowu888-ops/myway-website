document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile nav toggle
  const navToggle = document.querySelector('.nav-toggle');
  const mainNav = document.querySelector('.main-nav');
  if (navToggle && mainNav) {
    const setMenuState = (open) => {
      navToggle.classList.toggle('active', open);
      mainNav.classList.toggle('open', open);
      document.body.classList.toggle('nav-open', open);
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    };

    navToggle.addEventListener('click', () => {
      setMenuState(navToggle.getAttribute('aria-expanded') !== 'true');
    });
    document.querySelectorAll('.main-nav a').forEach(a => {
      a.addEventListener('click', () => setMenuState(false));
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setMenuState(false);
        navToggle.focus();
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 980) setMenuState(false);
    });
  }

  // Header shadow on scroll
  const header = document.querySelector('.site-header');
  const progress = document.getElementById('scrollProgress');
  const backToTop = document.getElementById('backToTop');
  const floatingCta = document.getElementById('floatingCta');

  function onScroll() {
    const y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 120);
    // Scroll progress bar
    if (progress) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const pct = h > 0 ? (y / h) * 100 : 0;
      progress.style.width = pct + '%';
    }
    // Back to top + floating CTA visibility
    const show = y > 600;
    if (backToTop) backToTop.classList.toggle('show', show);
    if (floatingCta) floatingCta.classList.toggle('show', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Back to top click
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  // Scroll reveal
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length && 'IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => observer.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('visible'));
  }

  // Count-up animation for stats
  const countEls = document.querySelectorAll('[data-count]');
  if (countEls.length && prefersReducedMotion) {
    countEls.forEach(el => {
      el.textContent = (el.getAttribute('data-count') || '0') + (el.getAttribute('data-suffix') || '');
    });
  } else if (countEls.length && 'IntersectionObserver' in window) {
    const countObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.getAttribute('data-count'), 10);
          const suffix = el.getAttribute('data-suffix') || '';
          const duration = 1600;
          const start = performance.now();
          const step = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.floor(target * eased) + suffix;
            if (progress < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
          countObserver.unobserve(el);
        }
      });
    }, { threshold: 0.5 });
    countEls.forEach(el => countObserver.observe(el));
  } else {
    countEls.forEach(el => {
      el.textContent = (el.getAttribute('data-count') || '0') + (el.getAttribute('data-suffix') || '');
    });
  }

  // Products filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card');
  if (filterBtns.length) {
    filterBtns.forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.classList.contains('active')));
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        const filter = btn.getAttribute('data-filter');
        productCards.forEach(card => {
          const category = card.getAttribute('data-category');
          if (filter === 'all' || category === filter) {
            card.hidden = false;
            setTimeout(() => card.classList.add('visible'), 10);
          } else {
            card.hidden = true;
            card.classList.remove('visible');
          }
        });
      });
    });
    // Trigger initial animation
    productCards.forEach((card, i) => {
      setTimeout(() => card.classList.add('visible'), i * 50);
    });
  }

  // Inquiry form: client-side mailto (no backend required)
  const form = document.querySelector('.inquiry-form form') || document.querySelector('#contact-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.querySelector('[name="name"]')?.value.trim() || '';
      const email = form.querySelector('[name="email"]')?.value.trim() || '';
      const company = form.querySelector('[name="company"]')?.value.trim() || '';
      const product = form.querySelector('[name="product"]')?.value || 'General Inquiry';
      const quantity = form.querySelector('[name="quantity"]')?.value.trim() || '';
      const message = form.querySelector('[name="message"]')?.value.trim() || '';

      const subject = encodeURIComponent(`Inquiry from ${name} - ${product}`);
      const body = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\nCompany: ${company || 'Not provided'}\nProduct Interest: ${product}\nEstimated Quantity: ${quantity || 'Not provided'}\n\nMessage:\n${message}`
      );
      window.location.href = `mailto:info@mywaytrading.com?subject=${subject}&body=${body}`;
      const btn = form.querySelector('button[type="submit"]');
      const note = form.querySelector('#form-note');
      if (btn) {
        const original = btn.textContent;
        btn.textContent = 'Email draft prepared';
        btn.disabled = true;
        setTimeout(() => { btn.textContent = original; btn.disabled = false; }, 4000);
      }
      if (note) note.textContent = 'Your email app should open with the inquiry details. Review and send the message there.';
    });
  }

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });
});

