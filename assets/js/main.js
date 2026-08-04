/* Hefesto Sdn. Bhd. — site interactions */
(function () {
  'use strict';

  var onReady = function (fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  };

  onReady(function () {
    /* ---------------------------------------------------- mobile menu -- */
    var burger = document.querySelector('.burger');
    var drawer = document.querySelector('.mobilenav');
    if (burger && drawer) {
      burger.addEventListener('click', function () {
        var open = drawer.classList.toggle('is-open');
        burger.setAttribute('aria-expanded', String(open));
      });
      drawer.addEventListener('click', function (e) {
        if (e.target.closest('a')) {
          drawer.classList.remove('is-open');
          burger.setAttribute('aria-expanded', 'false');
        }
      });
    }

    /* ------------------------------------------------- sticky shadow -- */
    var header = document.querySelector('.header');
    var toTop = document.querySelector('.totop');
    var onScroll = function () {
      var y = window.pageYOffset;
      if (header) header.classList.toggle('is-stuck', y > 8);
      if (toTop) toTop.classList.toggle('is-visible', y > 500);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (toTop) {
      toTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    /* ----------------------------------------------- reveal on scroll -- */
    var revealables = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px' });
      revealables.forEach(function (el) { io.observe(el); });
    } else {
      revealables.forEach(function (el) { el.classList.add('is-in'); });
    }

    /* --------------------------------------------------------- meters -- */
    var meters = document.querySelectorAll('.meter__fill');
    var fill = function (el) { el.style.width = (el.dataset.value || '80') + '%'; };
    if ('IntersectionObserver' in window) {
      var mo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          fill(entry.target);
          mo.unobserve(entry.target);
        });
      }, { threshold: 0.4 });
      meters.forEach(function (el) { mo.observe(el); });
    } else {
      meters.forEach(fill);
    }

    /* ------------------------------------------------ count-up numbers -- */
    var counters = document.querySelectorAll('[data-count]');
    var runCount = function (el) {
      var target = parseFloat(el.dataset.count);
      var suffix = el.dataset.suffix || '';
      var decimals = (el.dataset.count.split('.')[1] || '').length;
      var start = null;
      var step = function (ts) {
        if (start === null) start = ts;
        var p = Math.min((ts - start) / 1400, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(decimals) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if ('IntersectionObserver' in window) {
      var co = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          runCount(entry.target);
          co.unobserve(entry.target);
        });
      }, { threshold: 0.5 });
      counters.forEach(function (el) { co.observe(el); });
    } else {
      counters.forEach(runCount);
    }

    /* ----------------------------------------------- horizontal rails -- */
    document.querySelectorAll('[data-rail]').forEach(function (rail) {
      var id = rail.getAttribute('data-rail');
      document.querySelectorAll('[data-rail-btn="' + id + '"]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var card = rail.firstElementChild;
          var step = card ? card.getBoundingClientRect().width + 22 : 300;
          rail.scrollBy({ left: btn.dataset.dir === 'prev' ? -step : step, behavior: 'smooth' });
        });
      });
    });

    /* ------------------------------------------------------------ FAQ -- */
    document.querySelectorAll('.faq').forEach(function (group) {
      group.addEventListener('click', function (e) {
        var q = e.target.closest('.faq__q');
        if (!q) return;
        var item = q.closest('.faq__item');
        var isOpen = item.classList.contains('is-open');
        group.querySelectorAll('.faq__item').forEach(function (i) {
          i.classList.remove('is-open');
          i.querySelector('.faq__q').setAttribute('aria-expanded', 'false');
        });
        if (!isOpen) {
          item.classList.add('is-open');
          q.setAttribute('aria-expanded', 'true');
        }
      });
    });

    /* -------------------------------------------------- hero tick loop -- */
    var ticks = document.querySelectorAll('.hero__tick');
    if (ticks.length > 1) {
      var i = 0;
      setInterval(function () {
        ticks[i].classList.remove('is-active');
        i = (i + 1) % ticks.length;
        ticks[i].classList.add('is-active');
      }, 4000);
    }

    /* ------------------------------------------------- project filters -- */
    var filterBar = document.querySelector('.filters');
    if (filterBar) {
      filterBar.addEventListener('click', function (e) {
        var btn = e.target.closest('.filter');
        if (!btn) return;
        filterBar.querySelectorAll('.filter').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        var key = btn.dataset.filter;
        document.querySelectorAll('[data-category]').forEach(function (card) {
          var match = key === 'all' || card.dataset.category.split(' ').indexOf(key) !== -1;
          card.classList.toggle('is-hidden', !match);
        });
      });
    }

    /* ----------------------------------------------------- enquiry form -- */
    var form = document.querySelector('[data-enquiry]');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var status = form.querySelector('.form-status');
        var data = new FormData(form);
        var lines = [
          'Name: ' + (data.get('name') || ''),
          'Company: ' + (data.get('company') || ''),
          'Phone: ' + (data.get('phone') || ''),
          'Email: ' + (data.get('email') || ''),
          'Service: ' + (data.get('service') || ''),
          '',
          (data.get('message') || '')
        ].join('\n');

        var href = 'mailto:hefestosdnbhd@gmail.com'
          + '?subject=' + encodeURIComponent('Website enquiry — ' + (data.get('name') || 'New enquiry'))
          + '&body=' + encodeURIComponent(lines);

        window.location.href = href;

        if (status) {
          status.textContent = 'Thanks — your email client is opening with the enquiry ready to send. '
            + 'Prefer to talk? Call 011-6264 3833.';
          status.classList.add('is-visible');
        }
      });
    }

    /* ------------------------------------------------------ footer year -- */
    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  });
})();
