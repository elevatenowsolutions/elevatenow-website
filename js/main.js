document.addEventListener('DOMContentLoaded', () => {

  /* =========================================================
     1. MOBILE NAVIGATION
     ========================================================= */
  const burger = document.querySelector('.nav-burger');
  const links  = document.querySelector('.nav-links');

  if (burger && links) {
    burger.addEventListener('click', () => {
      links.classList.toggle('open');
      burger.setAttribute('aria-expanded', links.classList.contains('open'));
    });
  }

  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      if (links && links.classList.contains('open')) {
        links.classList.remove('open');
        if (burger) burger.setAttribute('aria-expanded', 'false');
      }
    });
  });

  /* =========================================================
     2. FOOTER YEAR
     ========================================================= */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* =========================================================
     3. NAV SCROLL SHADOW (rAF throttled, writes only on change)
     ========================================================= */
  const nav = document.querySelector('.nav');
  if (nav) {
    let isScrolled = null;
    let navRaf = null;

    const applyNav = () => {
      navRaf = null;
      const next = window.scrollY > 20;
      if (next === isScrolled) return;   // no redundant style writes
      isScrolled = next;
      nav.style.boxShadow = next ? '0 4px 30px rgba(15,14,42,0.06)' : 'none';
      nav.style.background = next ? 'rgba(255,255,255,0.88)' : 'rgba(255,255,255,0.72)';
    };

    window.addEventListener('scroll', () => {
      if (navRaf) return;
      navRaf = requestAnimationFrame(applyNav);
    }, { passive: true });

    applyNav();
  }

  /* =========================================================
     4. SCROLL REVEAL ANIMATIONS
     Stagger is per intersection batch (max ~0.3s), NOT per page
     index — previously late sections waited 4-6s before fading in.
     ========================================================= */
  const revealTargets = document.querySelectorAll(
    '.bento-card, .ai-card, .expertise-card, .industry-card, .engagement-step, ' +
    '.why-item, .section-head, .hero-metrics, .expertise-head, .expertise-group-head, ' +
    '.expertise-cta, .proof-card, .faq-item, .stance-list li, .contact-form-card'
  );

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      let batchIndex = 0;

      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;

        el.style.transitionDelay = `${Math.min(batchIndex, 5) * 0.06}s`;
        batchIndex++;

        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
        observer.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    revealTargets.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(32px)';
      el.style.transition =
        'opacity 0.6s cubic-bezier(0.4,0,0.2,1), ' +
        'transform 0.6s cubic-bezier(0.4,0,0.2,1)';
      observer.observe(el);
    });
  }

  /* =========================================================
     5. SMOOTH ANCHOR SCROLLING
     ========================================================= */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* =========================================================
     6. HERO DASHBOARD PARALLAX
     Cached nodes + rAF throttle. Mesh parallax removed — it was
     overriding the CSS `float` animation on .mesh, causing the
     browser to re-rasterise large blurred layers on every move.
     ========================================================= */
  const hero = document.querySelector('.hero');
  if (hero && window.matchMedia('(min-width: 900px)').matches) {
    const dashboard = document.querySelector('.dashboard-frame');

    if (dashboard) {
      let px = 0;
      let py = 0;
      let tiltRaf = null;

      hero.addEventListener('mousemove', (e) => {
        px = (e.clientX / window.innerWidth - 0.5) * 20;
        py = (e.clientY / window.innerHeight - 0.5) * 20;

        if (tiltRaf) return;
        tiltRaf = requestAnimationFrame(() => {
          tiltRaf = null;
          dashboard.style.transform =
            `perspective(1400px) rotateY(${-7 + px * 0.2}deg) rotateX(${4 - py * 0.2}deg)`;
        });
      }, { passive: true });
    }
  }

  /* =========================================================
     7. FORMS
     No server is connected, so open a prefilled email instead.
     ========================================================= */
  const emailForm = (id, subject, note) => {
    const form = document.getElementById(id);
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const d = new FormData(form);
      const body = [
        `Name: ${d.get('firstName')} ${d.get('lastName')}`,
        `Email: ${d.get('email')}`,
        `Phone: ${d.get('phone') || ''}`,
        d.has('company') ? `Company: ${d.get('company')}` : null,
        '',
        d.get('message')
      ].filter(line => line !== null).join('\n');
      window.location.href = `mailto:info@elevatenow.solutions?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      const status = form.querySelector('.form-status');
      if (status) {
        status.textContent = note;
        status.style.color = 'var(--brand)';
      }
    });
  };

  emailForm('leadForm', 'Website enquiry',
    'Nothing is sent yet. Press Send in the email that opens. No email app? Write to info@elevatenow.solutions.');
  emailForm('careersForm', 'Job application',
    'Nothing is sent yet. Attach your resume to the email that opens, then press Send. No email app? Write to info@elevatenow.solutions.');
});
