(() => {
  'use strict';

  const players = Array.from(document.querySelectorAll('article video'));
  const storageKey = 'feed.subtitleLanguage';
  const languages = ['en', 'sv', 'pl'];
  let choice = null;

  // Without storage the two players can still share a choice on this page.
  try {
    const saved = sessionStorage.getItem(storageKey);
    if (saved === 'off' || languages.includes(saved)) choice = saved;
  } catch {}

  function selectedLanguage() {
    const site = document.documentElement.lang;
    return choice || (languages.includes(site) ? site : 'en');
  }

  function applySelection() {
    const lang = selectedLanguage();
    for (const player of players) {
      for (const track of player.textTracks) {
        const mode = track.language === lang ? 'showing' : 'disabled';
        if (track.mode !== mode) track.mode = mode;
      }
    }
  }

  for (const player of players) {
    player.textTracks.addEventListener('change', () => {
      const shown = Array.from(player.textTracks).find(track => track.mode === 'showing');
      const lang = shown ? shown.language : 'off';
      // A language switch also queues change events on both players.
      if (lang === selectedLanguage()) return;
      choice = lang;
      try { sessionStorage.setItem(storageKey, choice); } catch {}
      applySelection();
    });
  }

  window.addEventListener('site:preferenceschange', applySelection);
  applySelection();
})();
