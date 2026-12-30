document.addEventListener('DOMContentLoaded', function () {

  /* ---------- Mobile nav toggle ---------- */
  var navToggle = document.getElementById('nav-toggle');
  var navLinks = document.getElementById('nav-links');

  function closeNav() {
    navToggle.classList.remove('open');
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('nav-open');
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var isOpen = navToggle.classList.toggle('open');
      navLinks.classList.toggle('open');
      document.documentElement.classList.toggle('nav-open', isOpen);
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) { closeNav(); navToggle.focus(); }
    });
    window.matchMedia('(max-width: 60rem)').addEventListener('change', closeNav);

    var navLinkEls = navLinks.querySelectorAll('a');
    for (var i = 0; i < navLinkEls.length; i++) {
      navLinkEls[i].addEventListener('click', closeNav);
    }
  }

  /* ---------- Active nav link highlighting ---------- */
  if (navLinks) {
    var currentPath = window.location.pathname;
    var links = navLinks.querySelectorAll('a[data-path]');
    for (var j = 0; j < links.length; j++) {
      var linkPath = links[j].getAttribute('data-path');
      var isMatch = linkPath === '/' ? currentPath === '/' : currentPath === linkPath;
      if (isMatch) {
        links[j].classList.add('active');
      }
    }
  }

  /* ---------- Light that follows the pointer across cards ---------- */
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.skill-card, .project-card').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var box = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - box.left) + 'px');
        el.style.setProperty('--my', (e.clientY - box.top) + 'px');
      });
    });
  }

  /* ---------- Intro paragraph fills in word by word as you scroll ---------- */
  var intro = document.querySelector('.hero-sub');
  if (intro && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var words = intro.textContent.trim().split(/\s+/);
    intro.textContent = '';
    var spans = words.map(function (word, i) {
      var span = document.createElement('span');
      span.className = 'w';
      span.textContent = word;
      intro.appendChild(span);
      if (i < words.length - 1) intro.appendChild(document.createTextNode(' '));
      return span;
    });
    var fill = function () {
      var box = intro.getBoundingClientRect();
      var progress = (window.innerHeight * 0.88 - box.top) / (box.height + window.innerHeight * 0.3);
      var lit = Math.max(0, Math.min(1, progress)) * words.length;
      spans.forEach(function (span, i) { span.style.opacity = i < lit ? 1 : 0.2; });
    };
    window.addEventListener('scroll', fill, { passive: true });
    window.addEventListener('resize', fill);
    fill();
  }

  /* ---------- Header turns solid once the page scrolls ---------- */
  var header = document.querySelector('.site-header');
  function syncHeader() { header.classList.toggle('scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', syncHeader, { passive: true });
  syncHeader();

  /* ---------- Theme toggle ---------- */
  var themeToggle = document.getElementById('theme-toggle');
  var THEME_KEY = 'theme-preference';

  function isDarkActive() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  function syncThemeUI() {
    var dark = isDarkActive();
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', dark ? 'true' : 'false');
    }
  }

  syncThemeUI();

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = isDarkActive() ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
      syncThemeUI();
    });
  }

  /* ---------- Scroll-reveal ---------- */
  var revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* ---------- Contact form ---------- */
  var contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = contactForm.elements['name'].value.trim();
      var email = contactForm.elements['email'].value.trim();
      var message = contactForm.elements['message'].value.trim();

      var subject = 'Portfolio contact from ' + (name || 'website visitor');
      var body = message + '\n\n— ' + (name || 'Anonymous') + (email ? ' (' + email + ')' : '');
      var mailto = 'mailto:dhaneshmaloo09@gmail.com' +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);

      window.location.href = mailto;
    });
  }

});
