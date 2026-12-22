/* Lunar Code site: language switch, config-driven links, copy button, reveal + moon-phase rail. No dependencies. */
(function () {
  'use strict';
  var root = document.documentElement;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- links from js/config.js (the one place to change the editor repo URL) ---- */
  var cfg = window.LUNAR_CONFIG || {};
  var repo = String(cfg.REPO_URL || '').replace(/\/+$/, '');
  if (repo) {
    var urls = { repo: repo, releases: repo + '/releases/latest', issues: repo + '/issues' };
    document.querySelectorAll('[data-link]').forEach(function (a) {
      var u = urls[a.getAttribute('data-link')]; if (u) a.href = u;
    });
    document.querySelectorAll('[data-link-text]').forEach(function (el) {
      var u = urls[el.getAttribute('data-link-text')]; if (u) el.textContent = u;
    });
  }

  /* ---- language: EN is in the markup, RU in data-ru* attributes ---- */
  var UI = {
    en: { copied: 'Copied', copy: 'Copy', phases: { features: 'features', workflow: 'workflow', themes: 'themes', download: 'download', faq: 'faq', end: 'full moon' } },
    ru: { copied: 'Готово', copy: 'Копировать', phases: { features: 'возможности', workflow: 'как работать', themes: 'оформление', download: 'скачать', faq: 'вопросы', end: 'полнолуние' } }
  };
  var ATTRS = [['data-ru-aria', 'aria-label'], ['data-ru-alt', 'alt'], ['data-ru-content', 'content']];
  var textEls = document.querySelectorAll('[data-ru]');
  textEls.forEach(function (el) { el._en = el.textContent; });
  ATTRS.forEach(function (p) {
    document.querySelectorAll('[' + p[0] + ']').forEach(function (el) { el['_en_' + p[1]] = el.getAttribute(p[1]); });
  });

  function lang() { return root.getAttribute('data-lang') === 'ru' ? 'ru' : 'en'; }
  function apply(l) {
    root.lang = l; root.setAttribute('data-lang', l);
    textEls.forEach(function (el) { el.textContent = l === 'ru' ? el.getAttribute('data-ru') : el._en; });
    ATTRS.forEach(function (p) {
      document.querySelectorAll('[' + p[0] + ']').forEach(function (el) {
        el.setAttribute(p[1], l === 'ru' ? el.getAttribute(p[0]) : el['_en_' + p[1]]);
      });
    });
    var og = document.querySelector('meta[property="og:locale"]');
    if (og) og.setAttribute('content', l === 'ru' ? 'ru_RU' : 'en_US');
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-set-lang') === l));
    });
    setRail(current);
  }
  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () {
      var l = b.getAttribute('data-set-lang');
      try { localStorage.setItem('lc-lang', l); } catch (e) {}   // a manual choice wins over auto-detect
      apply(l);
    });
  });

  /* ---- copy build commands ---- */
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var src = document.getElementById(btn.getAttribute('data-copy'));
      var text = src.textContent.replace(/^\$ /gm, '').trim();
      var done = function () {
        btn.textContent = UI[lang()].copied;
        setTimeout(function () { btn.textContent = lang() === 'ru' ? btn.getAttribute('data-ru') : btn._en; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
    });
  });

  /* ---- moon-phase rail: the moon waxes from crescent to full as you scroll ---- */
  var rail = document.querySelector('.rail');
  var lit = rail && rail.querySelector('.lit');
  var label = rail && rail.querySelector('.rail__label');
  var current = '';
  function phasePath(p) { // p: 0 new → 0.5 full
    var rx = Math.abs(Math.cos(2 * Math.PI * p)).toFixed(3);
    return 'M0,-1A1,1 0 0 1 0,1A' + rx + ',1 0 0 ' + (p < 0.25 ? 0 : 1) + ' 0,-1z';
  }
  function setRail(key) {
    if (!label) return;
    label.textContent = key ? UI[lang()].phases[key] : '';
  }
  var ticking = false, footSeen = false;
  var foot = document.querySelector('.foot');
  if (foot && 'IntersectionObserver' in window) new IntersectionObserver(function (e) { footSeen = e[0].isIntersecting; onScroll(); }).observe(foot);
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var max = document.documentElement.scrollHeight - innerHeight;
      var s = max > 0 ? Math.min(Math.max(scrollY / max, 0), 1) : 0;
      if (lit) lit.setAttribute('d', phasePath(0.04 + 0.459 * s));
      if (rail) rail.classList.toggle('on', scrollY > innerHeight * 0.6 && !footSeen);
    });
  }
  if (rail) { addEventListener('scroll', onScroll, { passive: true }); onScroll(); }

  var navLinks = document.querySelectorAll('.top__nav a');
  if ('IntersectionObserver' in window) {
    var secIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        current = en.target.getAttribute('data-phase'); setRail(current);
        navLinks.forEach(function (a) { a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + en.target.id)); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('[data-phase]').forEach(function (s) { secIO.observe(s); });
  }

  apply(lang());

  /* ---- reveal on scroll (skipped entirely for reduced motion) ---- */
  if (calm || !('IntersectionObserver' in window)) return;
  root.classList.add('js');
  var groups = {};
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  document.querySelectorAll('[data-reveal]').forEach(function (el) {
    var k = el.parentElement; var i = (groups.k === k) ? ++groups.i : (groups.k = k, groups.i = 0);
    el.style.setProperty('--d', Math.min(i, 4) * 90 + 'ms');
    io.observe(el);
  });
})();
