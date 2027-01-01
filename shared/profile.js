(function (window, document) {
  'use strict';

  var root = document.documentElement;
  var preferences = window.SitePreferences;
  var themeToggle = document.getElementById('themeToggle');
  var languageLinks = document.querySelectorAll('.lang-btn');
  var navMenuToggle = document.getElementById('navMenuToggle');
  var primaryNav = document.getElementById('primaryNav');
  var labels = {
    "en": {
      "skip": "Skip to main content", "menu": "Menu",
      "primary": "Primary navigation", "choose": "Choose language",
      "about": "About", "research": "Research", "beyond": "Beyond Research", "contact": "Contact",
      "light": "Switch to light mode", "dark": "Switch to dark mode"
    },
    "sv": {
      "skip": "Hoppa till huvudinnehållet", "menu": "Meny",
      "primary": "Huvudnavigering", "choose": "Välj språk",
      "about": "Om mig", "research": "Forskning", "beyond": "Utanför forskningen", "contact": "Kontakt",
      "light": "Växla till ljust tema", "dark": "Växla till mörkt tema"
    },
    "pl": {
      "skip": "Przejdź do głównej treści", "menu": "Menu",
      "primary": "Główna nawigacja", "choose": "Wybierz język",
      "about": "O mnie", "research": "Badania", "beyond": "Poza nauką", "contact": "Kontakt",
      "light": "Włącz jasny motyw", "dark": "Włącz ciemny motyw"
    }
  };

  document.getElementById('year').textContent = new Date().getFullYear();

  // Local file previews do not resolve directory indexes like GitHub Pages does.
  if (window.location.protocol === 'file:') {
    var siteRoot = new URL('../', document.currentScript.src);
    document.querySelectorAll('link[href^="/assets/"], img[src^="/"], article [src^="/"], article a[href^="/"]').forEach(function (item) {
      ['src', 'poster', 'href'].forEach(function (attr) {
        var path = item.getAttribute(attr);
        if (path && path.startsWith('/')) item.setAttribute(attr, new URL(path.slice(1), siteRoot).href);
      });
    });
    document.querySelectorAll('a[href^="../"], a[href^="./"], a[href="feed/"], a.beyond-card__link').forEach(function (link) {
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
    languageLinks.forEach(function (link) {
      if (link.dataset.language === root.lang) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    syncThemeButton();
    syncLayout();
  }

  themeToggle.addEventListener('click', function () {
    preferences.setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    syncThemeButton();
  });

  // Real links also work without scripts and when opened in a new tab.
  function syncLanguageLinks() {
    languageLinks.forEach(function (link) {
      link.search = window.location.search;
      link.hash = window.location.hash;
    });
  }
  syncLanguageLinks();
  window.addEventListener('hashchange', syncLanguageLinks);

  // Keep the players mounted when switching languages on the list or a post.
  var filmData = document.getElementById('film-data');
  if ((filmData || document.querySelector('.feed-heading')) && window.location.protocol !== 'file:') {
    function selectFeedLanguage(language) {
      if (language === root.lang) return;
      document.querySelectorAll('template[data-feed-copy="' + language + '"]').forEach(function (template) {
        var current = template.parentElement.querySelector(':scope > .local');
        current.replaceWith(template.content);
        template.content.appendChild(current);
        template.dataset.feedCopy = current.lang;
      });
      var alternate = document.querySelector('link[rel="alternate"][hreflang="' + language + '"]');
      document.querySelector('link[rel="canonical"]').href = alternate.href;
      document.querySelector('meta[property="og:url"]').content = alternate.href;
      document.querySelectorAll('meta[name="description"], meta[property="og:description"]').forEach(function (meta) {
        meta.content = alternate.title;
      });
      document.querySelector('meta[property="og:locale"]').content = { en: 'en_GB', pl: 'pl_PL', sv: 'sv_SE' }[language];
      if (filmData) {
        var title = document.querySelector('article h1 .local').textContent;
        var film = JSON.parse(filmData.textContent);
        document.title = title + ' – Martyna Zwoińska';
        document.querySelector('meta[property="og:title"]').content = title;
        film.name = title;
        film.url = alternate.href;
        film.description = alternate.title;
        filmData.textContent = JSON.stringify(film);
      }
      preferences.setLanguage(language);
      renderHeader();
    }

    languageLinks.forEach(function (link) {
      link.addEventListener('click', function (event) {
        if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey ||
            event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (link.dataset.language === root.lang) return;
        var anchor = Array.from(document.querySelectorAll('article h1, article h2, article video')).find(function (node) {
          var rect = node.getBoundingClientRect();
          return rect.bottom > 0 && rect.top < window.innerHeight;
        });
        var top = anchor && anchor.getBoundingClientRect().top;
        window.history.pushState(null, '', link.href);
        selectFeedLanguage(link.dataset.language);
        if (anchor) window.scrollBy({top: anchor.getBoundingClientRect().top - top, behavior: 'instant'});
      });
    });

    window.addEventListener('popstate', function () {
      syncLanguageLinks();
      var path = window.location.pathname.replace(/index[.]html$/, '');
      languageLinks.forEach(function (link) {
        if (link.pathname === path) selectFeedLanguage(link.dataset.language);
      });
    });
  }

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
    syncLanguageLinks();
    if (preferences.getTheme() !== root.dataset.theme) preferences.setTheme(preferences.getTheme());
    if (preferences.getLanguage() !== root.lang) preferences.setLanguage(preferences.getLanguage());
    renderHeader();
  });
  renderHeader();
})(window, document);
