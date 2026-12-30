(function (window, document) {
  'use strict';

  var root = document.documentElement;
  var preferences = window.SitePreferences;
  var themeToggle = document.getElementById('themeToggle');
  var languageButtons = document.querySelectorAll('.lang-btn');
  var navMenuToggle = document.getElementById('navMenuToggle');
  var primaryNav = document.getElementById('primaryNav');
  var labels = {
    en: {
      skip: 'Skip to main content', menu: 'Menu', primary: 'Primary navigation', choose: 'Choose language',
      about: 'About', research: 'Research', beyond: 'Beyond Research', contact: 'Contact',
      light: 'Switch to light mode', dark: 'Switch to dark mode'
    },
    sv: {
      skip: 'Hoppa till huvudinnehållet', menu: 'Meny', primary: 'Huvudnavigering', choose: 'Välj språk',
      about: 'Om mig', research: 'Forskning', beyond: 'Utanför forskningen', contact: 'Kontakt',
      light: 'Växla till ljust tema', dark: 'Växla till mörkt tema'
    },
    pl: {
      skip: 'Przejdź do głównej treści', menu: 'Menu', primary: 'Główna nawigacja', choose: 'Wybierz język',
      about: 'O mnie', research: 'Badania', beyond: 'Poza nauką', contact: 'Kontakt',
      light: 'Włącz jasny motyw', dark: 'Włącz ciemny motyw'
    }
  };

  document.getElementById('year').textContent = new Date().getFullYear();

  // Local file previews do not resolve directory indexes like GitHub Pages does.
  if (window.location.protocol === 'file:') {
    document.querySelectorAll('a[href^="../"], a[href="feed/"]').forEach(function (link) {
      if (link.pathname.endsWith('/')) link.pathname += 'index.html';
    });
  }

  function syncThemeButton() {
    var dark = root.dataset.theme === 'dark';
    var text = labels[root.lang][dark ? 'light' : 'dark'];
    themeToggle.setAttribute('aria-pressed', String(dark));
    themeToggle.setAttribute('aria-label', text);
    themeToggle.title = text;
  }

  function closePrimaryNav(restoreFocus) {
    navMenuToggle.setAttribute('aria-expanded', 'false');
    primaryNav.dataset.open = 'false';
    if (restoreFocus) navMenuToggle.focus();
  }

  function syncLayout() {
    var compact = window.innerWidth <= (root.lang === 'sv' ? 950 : 900);
    root.dataset.navLayout = compact ? 'compact' : 'full';
    if (!compact) closePrimaryNav(false);
  }

  function renderHeader() {
    var copy = labels[root.lang];
    document.querySelector('.skip-link').textContent = copy.skip;
    document.querySelector('.nav-menu-label').textContent = copy.menu;
    document.querySelector('.language-switcher').setAttribute('aria-label', copy.choose);
    primaryNav.setAttribute('aria-label', copy.primary);
    primaryNav.querySelector('a[href$="#about"]').textContent = copy.about;
    primaryNav.querySelector('a[href$="#research"]').textContent = copy.research;
    primaryNav.querySelector('a[href$="#contact"]').textContent = copy.contact;
    var beyond = primaryNav.querySelector('.nav-beyond');
    beyond.textContent = copy.beyond;
    beyond.setAttribute('aria-label', copy.beyond);
    languageButtons.forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.language === root.lang));
    });
    syncThemeButton();
    syncLayout();
  }

  themeToggle.addEventListener('click', function () {
    preferences.setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    syncThemeButton();
  });
  languageButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      preferences.setLanguage(button.dataset.language);
      renderHeader();
    });
  });

  window.addEventListener('resize', syncLayout);
  navMenuToggle.addEventListener('click', function (event) {
    var open = primaryNav.dataset.open === 'true';
    navMenuToggle.setAttribute('aria-expanded', String(!open));
    primaryNav.dataset.open = String(!open);
    if (!open && event.detail === 0) primaryNav.querySelector('a').focus();
  });
  primaryNav.addEventListener('click', function (event) {
    if (event.target.closest('a')) closePrimaryNav(false);
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && primaryNav.dataset.open === 'true') {
      event.preventDefault();
      closePrimaryNav(true);
    }
  });

  // Back/forward navigation can restore a header from before a change on the other page.
  window.addEventListener('pageshow', function (event) {
    if (!event.persisted) return;
    if (preferences.getTheme() !== root.dataset.theme) preferences.setTheme(preferences.getTheme());
    if (preferences.getLanguage() !== root.lang) preferences.setLanguage(preferences.getLanguage());
    renderHeader();
  });
  renderHeader();
})(window, document);
