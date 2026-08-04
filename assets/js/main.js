/* Hefesto Sdn. Bhd. — site behaviour */
document.addEventListener('DOMContentLoaded', () => {

  /* Sticky header shadow */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* Mobile navigation */
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* Highlight the current page in the nav */
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === path) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });

  /* Footer year */
  document.querySelectorAll('#year, .js-year').forEach(el => {
    el.textContent = new Date().getFullYear();
  });

  /* Scroll reveal */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in-view'));
  }

  /* Enquiry form.
     The site is static, so the form composes an e-mail addressed to the office.
     To move to a hosted handler instead, give the <form> an `action` attribute
     (e.g. a Formspree endpoint) and delete the submit handler below. */
  const form = document.getElementById('enquiry-form');
  if (form && !form.getAttribute('action')) {
    const status = document.getElementById('form-status');
    const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

    form.addEventListener('submit', event => {
      event.preventDefault();
      let valid = true;

      form.querySelectorAll('[required]').forEach(input => {
        const value = input.value.trim();
        const ok = input.type === 'email' ? isEmail(value) : value.length > 0;
        input.closest('.field').classList.toggle('invalid', !ok);
        if (!ok) valid = false;
      });
      if (!valid) return;

      const value = name => (form.elements[name]?.value || '').trim();
      const subject = `Project enquiry — ${value('service') || 'General'} — ${value('company') || value('name')}`;
      const body = [
        `Name:     ${value('name')}`,
        `Company:  ${value('company') || '-'}`,
        `Email:    ${value('email')}`,
        `Phone:    ${value('phone') || '-'}`,
        `Service:  ${value('service') || '-'}`,
        `Location: ${value('location') || '-'}`,
        '',
        'Project details:',
        value('message')
      ].join('\n');

      window.location.href = 'mailto:hefestosdnbhd@gmail.com'
        + '?subject=' + encodeURIComponent(subject)
        + '&body=' + encodeURIComponent(body);

      if (status) {
        status.classList.add('show');
        status.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });

    form.querySelectorAll('[required]').forEach(input => {
      input.addEventListener('input', () => input.closest('.field').classList.remove('invalid'));
    });
  }
});
