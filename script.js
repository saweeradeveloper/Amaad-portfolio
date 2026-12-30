/* ==========================================================================
   MR AMAD — Digital Marketing Portfolio
   Vanilla JS: navbar, mobile menu, scroll reveal, counters,
   skill bars, form validation, smooth scroll, scroll-to-top
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Sticky navbar (rAF-throttled scroll) ---------------- */
  const navbar = document.getElementById('navbar');
  const scrollTopBtn = document.getElementById('scrollTop');
  let scrollTicking = false;

  const updateOnScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
    scrollTopBtn.classList.toggle('show', window.scrollY > 600);
    scrollTicking = false;
  };

  const onScroll = () => {
    if (!scrollTicking) {
      requestAnimationFrame(updateOnScroll);
      scrollTicking = true;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  updateOnScroll();

  /* ---------------- Pause ambient hero animation off-screen ----------------
     Saves CPU/GPU once the visitor scrolls past the hero, and only starts
     the glow/float/pulse loops once they're actually visible. */
  const heroSection = document.querySelector('.hero');
  if (heroSection && !prefersReducedMotion) {
    const heroObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        heroSection.classList.toggle('in-viewport', entry.isIntersecting);
      });
    }, { threshold: 0.1 });
    heroObserver.observe(heroSection);
  }

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------------- Mobile hamburger menu ---------------- */
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  const closeMenu = () => {
    hamburger.classList.remove('active');
    navLinks.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('active');
    hamburger.classList.toggle('active');
    hamburger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  /* ---------------- Scroll reveal (auto-staggered per grid) ----------------
     Elements sharing a parent (a services/work/testimonials/results grid)
     reveal in a consistent left-to-right, top-to-bottom cascade instead of
     relying on hand-placed delay classes. Explicit .delay-N classes are
     still respected where present (e.g. the hero). */
  const revealEls = document.querySelectorAll('.reveal-up');
  const groupCounters = new WeakMap();

  revealEls.forEach(el => {
    const hasManualDelay = /\bdelay-\d\b/.test(el.className);
    if (hasManualDelay || prefersReducedMotion) return;

    const parent = el.parentElement;
    const index = groupCounters.get(parent) || 0;
    groupCounters.set(parent, index + 1);

    const step = Math.min(index, 5) * 90; // cap so long grids don't lag
    el.style.transitionDelay = step + 'ms';
  });

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  revealEls.forEach(el => revealObserver.observe(el));

  /* ---------------- Animated skill bars ---------------- */
  const skillRows = document.querySelectorAll('.skill-row');
  const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fill = entry.target.querySelector('.skill-fill');
        const percent = entry.target.getAttribute('data-percent');
        if (prefersReducedMotion) fill.style.transition = 'none';
        fill.style.width = percent + '%';
        skillObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  skillRows.forEach(row => skillObserver.observe(row));

  /* ---------------- Animated counters ---------------- */
  const counters = document.querySelectorAll('.result-num');

  const animateCounter = (el) => {
    const target = parseFloat(el.getAttribute('data-count'));
    const suffix = el.getAttribute('data-suffix') || '';

    if (prefersReducedMotion) {
      el.textContent = target + suffix;
      return;
    }

    const duration = 1600;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
      const current = target * eased;
      const display = Number.isInteger(target) ? Math.round(current) : current.toFixed(1);
      el.textContent = display + suffix;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target + suffix;
      }
    };
    requestAnimationFrame(step);
  };

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => counterObserver.observe(counter));

  /* ---------------- Contact form validation ---------------- */
  const form = document.getElementById('contactForm');
  const successMsg = document.getElementById('formSuccess');

  const fields = {
    name: { el: document.getElementById('name'), error: document.getElementById('nameError') },
    phone: { el: document.getElementById('phone'), error: document.getElementById('phoneError') },
    subject: { el: document.getElementById('subject'), error: document.getElementById('subjectError') },
    message: { el: document.getElementById('message'), error: document.getElementById('messageError') },
  };

  const phonePattern = /^\+?[\d\s-]{10,16}$/;

  function setError(field, message) {
    field.el.closest('.form-group').classList.add('error');
    field.error.textContent = message;
  }

  function clearError(field) {
    field.el.closest('.form-group').classList.remove('error');
    field.error.textContent = '';
  }

  function validateField(key) {
    const field = fields[key];
    const value = field.el.value.trim();

    if (!value) {
      setError(field, 'This field is required.');
      return false;
    }
    if (key === 'phone' && !phonePattern.test(value)) {
      setError(field, 'Please enter a valid phone number.');
      return false;
    }
    if (key === 'message' && value.length < 10) {
      setError(field, 'Message should be at least 10 characters.');
      return false;
    }
    clearError(field);
    return true;
  }

  Object.keys(fields).forEach(key => {
    fields[key].el.addEventListener('blur', () => validateField(key));
    fields[key].el.addEventListener('input', () => {
      if (fields[key].el.closest('.form-group').classList.contains('error')) {
        validateField(key);
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    successMsg.classList.remove('show');

    let isValid = true;
    Object.keys(fields).forEach(key => {
      if (!validateField(key)) isValid = false;
    });

    if (isValid) {
      const text = Object.keys(fields)
        .map(key => `${key}: ${fields[key].el.value.trim()}`)
        .join('\n');
      window.open(`https://wa.me/923020410840?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
      successMsg.classList.add('show');
      form.reset();
      setTimeout(() => successMsg.classList.remove('show'), 6000);
    } else {
      const firstError = form.querySelector('.form-group.error input, .form-group.error textarea');
      if (firstError) firstError.focus();
    }
  });

});
