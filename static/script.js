(function () {
  var root = document.documentElement;

  /* ---------- Mobile navigation ---------- */
  var navToggle = document.getElementById('nav-toggle');
  var navLinks = document.getElementById('nav-links');

  function setNav(open) {
    navLinks.classList.toggle('open', open);
    root.classList.toggle('nav-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  navToggle.addEventListener('click', function () {
    setNav(navToggle.getAttribute('aria-expanded') !== 'true');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      setNav(false);
      navToggle.focus();
    }
  });
  // Leaving the small layout, or returning via back/forward cache, must not keep the page locked.
  window.matchMedia('(max-width: 68rem)').addEventListener('change', function () { setNav(false); });
  window.addEventListener('pagehide', function () { setNav(false); });

  /* ---------- Theme ---------- */
  var themeToggle = document.getElementById('theme-toggle');
  var systemDark = window.matchMedia('(prefers-color-scheme: dark)');

  function isDark() {
    var chosen = root.getAttribute('data-theme');
    return chosen ? chosen === 'dark' : systemDark.matches;
  }
  function syncTheme() { themeToggle.setAttribute('aria-pressed', String(isDark())); }

  themeToggle.addEventListener('click', function () {
    var next = isDark() ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme-preference', next); } catch (e) {}
    syncTheme();
  });
  systemDark.addEventListener('change', syncTheme);
  syncTheme();

  /* ---------- Contact form: opens a pre-filled email ---------- */
  var form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements['name'].value.trim();
      var email = form.elements['email'].value.trim();
      var message = form.elements['message'].value.trim();
      window.location.href = 'mailto:dhaneshmaloo09@gmail.com' +
        '?subject=' + encodeURIComponent('Portfolio contact from ' + name) +
        '&body=' + encodeURIComponent(message + '\n\n' + name + ' (' + email + ')');
    });
  }
})();
