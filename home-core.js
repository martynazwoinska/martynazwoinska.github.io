(function (window, document) {
  'use strict';

    // Client-side English, Swedish, and Polish localization.
    var homeI18n = window.HomeI18n;
    var localizedElementMap = homeI18n.localizedElementMap;
    var localizedAttributeMap = homeI18n.localizedAttributeMap;
    var englishInterfaceCopy = homeI18n.englishInterfaceCopy;
    var translatedCopy = homeI18n.translatedCopy;
    var englishPageCopy = {};

    Object.keys(localizedElementMap).forEach(function (key) {
      var element = document.querySelector(localizedElementMap[key]);
      if (element) englishPageCopy[key] = element.innerHTML;
    });

    function languageCopy(language) {
      return Object.assign({}, englishInterfaceCopy, englishPageCopy, translatedCopy[language] || {});
    }

    var currentLanguage = window.SitePreferences.getLanguage();

    function applyLanguage(language) {
      if (['en', 'sv', 'pl'].indexOf(language) < 0) language = 'en';
      currentLanguage = language;
      var copy = languageCopy(language);

      Object.keys(localizedElementMap).forEach(function (key) {
        document.querySelectorAll(localizedElementMap[key]).forEach(function (element) {
          if (copy[key] !== undefined) element.innerHTML = copy[key];
        });
      });

      Object.keys(localizedAttributeMap).forEach(function (key) {
        var target = localizedAttributeMap[key];
        var element = document.querySelector(target[0]);
        if (element && copy[key] !== undefined) element.setAttribute(target[1], copy[key]);
      });

      document.title = copy.page_title;
      document.querySelectorAll(
        'meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]'
      ).forEach(function (meta) {
        meta.setAttribute('content', copy.meta_description);
      });
      document.querySelectorAll('#homeWormStatus, #homeWheelStatus, #contactCopyStatus').forEach(function (status) {
        status.textContent = '';
      });
      if (contactCopyFallback) {
        contactCopyFallback.textContent = '';
        contactCopyFallback.hidden = true;
      }
      document.querySelectorAll('.contact-copy').forEach(function (button) {
        button.classList.remove('is-copied');
      });
      syncResearchFigureLabels();
    }

    window.addEventListener('site:preferenceschange', function (event) {
      if (event.detail.language !== currentLanguage) applyLanguage(event.detail.language);
    });

    // The clipping path and its gold outline share one curve. The section by the
    // portrait is a circular arc with a tangent cubic on either side.
    var art = document.querySelector('.artwork');
    var avatar = document.querySelector('.avatar');
    var clip = art.querySelector('#guide path');
    var trace = art.querySelector('.trace');
    var narrow = window.matchMedia('(width < 760px)');

    function point(x, y) {
      return x.toFixed(2) + ' ' + y.toFixed(2);
    }

    function mobileCurve(width, height) {
      return 'M' + point(-2, height * .78) +
        ' C' + point(width * .32, height * 1.2) + ' ' + point(width * .59, height * .56) + ' ' + point(width + 2, height * .84);
    }

    function portraitCurve(box, photo, offset) {
      var x = photo.left + photo.width / 2 - box.left;
      var y = photo.top + photo.height / 2 - box.top;
      var r = photo.width / 2;
      var radius = r * 76.5 / 80 + Math.min(23, r * .19);
      var sin = .65;
      var cos = Math.sqrt(1 - sin * sin);
      var slope = sin / cos;
      var left = x - radius * sin;
      var right = x + radius * sin;
      var base = y - radius * cos;
      var span = box.width - right;
      var start = Math.min(box.height - 7, base + Math.min(radius * .335, left * .7));
      var entry = Math.min(left * .415, radius * .431, (start - base) * .96 / slope);

      var path = 'M' + point(-2, start) + ' C' + point(left * .39, start) + ' ' +
        point(left - entry, base + entry * slope) + ' ' + point(left, base) +
        ' A' + radius + ' ' + radius + ' 0 0 1 ' + point(right, base);
      var low = Math.min(base + .236 * r, .385 * box.height + .055 * box.width + offset - 1);
      var bend = Math.min(r * .43, span * .105, (low - base) * 1.24 / slope);
      var high = base - .04 * r;
      var trough = right + span * .246;
      var crest = right + span * .74;
      path += ' C' + point(right + bend, base + bend * slope) + ' ' +
        point(trough - span * .132, low) + ' ' + point(trough, low) +
        ' C' + point(trough + span * .171, low) + ' ' + point(crest - span * .16, high) + ' ' + point(crest, high) +
        ' S' + point(box.width - span * .09, high + .15 * r * .31) + ' ' + point(box.width + 2, base + .16 * r);
      return path;
    }

    function positionArtwork() {
      var box = art.getBoundingClientRect();
      if (!box.width || !box.height) return;
      var offset = narrow.matches ? 4 : 5.5;
      var path = narrow.matches ? mobileCurve(box.width, box.height) :
        portraitCurve(box, avatar.getBoundingClientRect(), offset);
      clip.setAttribute('d', path + ' L' + point(box.width + 2, -2) + 'H-2Z');
      clip.setAttribute('transform', 'translate(0 ' + -offset + ')');
      trace.setAttribute('d', path);
    }
    var artworkObserver = new ResizeObserver(positionArtwork);
    [art, avatar, art.closest('.hero')].forEach(function (element) { artworkObserver.observe(element); });
    window.addEventListener('resize', positionArtwork);
    window.addEventListener('pageshow', positionArtwork);
    document.fonts.ready.then(positionArtwork);
    positionArtwork();

    // Follow the same two cubic curves that clip the print. The loop stays
    // 120 CSS pixels wide, even when the rest of the line stretches.
    var footer = document.querySelector('footer');
    var footerTrace = footer.querySelector('.footer-trace');
    var footerLine = footerTrace && footerTrace.querySelector('path');

    function positionFooter() {
      var box = footerTrace.getBoundingClientRect();
      var gap = narrow.matches ? 4 : 5.5;
      if (!box.width || !box.height) return;
      var clipUrl = getComputedStyle(footer, '::after').clipPath;
      var id = clipUrl.match(/#footer-curve(?:-narrow)?/);
      var edge = id && document.querySelector(id[0] + ' path');
      // Only the two cubics precede the vertical segment closing the clip.
      var coords = edge && edge.getAttribute('d').split('V')[0].match(/[\d.]+/g).map(Number);
      var mid = box.width / 2;
      var loop = window.matchMedia('(min-width: 975px)').matches;

      // Both curves run from left to right, so each x has a single height.
      function heightAt(x) {
        if (!coords) return -gap;
        var target = x / box.width;
        var start = target > coords[6] ? 6 : 0;
        function cubic(t, axis) {
          var i = start + axis;
          var u = 1 - t;
          return u*u*u*coords[i] + 3*u*u*t*coords[i+2] + 3*u*t*t*coords[i+4] + t*t*t*coords[i+6];
        }
        var lo = 0, hi = 1;
        for (var i = 0; i < 32; i++) {
          var t = (lo + hi) / 2;
          if (cubic(t, 0) < target) lo = t;
          else hi = t;
        }
        return cubic((lo + hi) / 2, 1) * box.height - gap;
      }

      function linePoint(x, offset) {
        return x.toFixed(3) + ' ' + (heightAt(x) + (offset || 0)).toFixed(3);
      }
      function span(from, to) {
        var steps = Math.ceil((to - from) / 4);
        var path = '';
        for (var n = 1; n <= steps; n++) path += ' L' + linePoint(from + (to - from) * n / steps);
        return path;
      }
      var d = 'M' + linePoint(0);
      if (loop) {
        d += span(0, mid - 60) +
          ' C' + linePoint(mid - 33) + ' ' + linePoint(mid - 14, 3.35) + ' ' + linePoint(mid, -4) +
          ' C' + linePoint(mid + 15, -13) + ' ' + linePoint(mid + 2, -19) + ' ' + linePoint(mid - 5, -7) +
          ' C' + linePoint(mid - 10.25, 2) + ' ' + linePoint(mid + 16) + ' ' + linePoint(mid + 60) +
          span(mid + 60, box.width);
      } else {
        d += span(0, box.width);
      }
      var signatureBottom = footer.getBoundingClientRect().bottom - parseFloat(getComputedStyle(footer).paddingBottom);
      var space = box.top + heightAt(mid) - signatureBottom;
      // The loop rises 12px above the curve. Allow room for it below the name.
      var lift = Math.min(14, Math.max(0, (loop ? 14 + 12 : 15) - space));
      footerLine.setAttribute('d', d);
      footer.style.setProperty('--signature-top', -lift + 'px');
    }
    if (footerLine) {
      var footerObserver = new ResizeObserver(positionFooter);
      footerObserver.observe(footerTrace);
      footerObserver.observe(footer);
      positionFooter();
    }

    // Copy-only email controls avoid relying on a configured desktop mail application.
    var contactCopyButtons = document.querySelectorAll('.contact-copy');
    var contactCopyStatus = document.getElementById('contactCopyStatus');
    var contactCopyFallback = document.getElementById('contactCopyFallback');
    var contactEmailParts = {
      general: ['martyna.zwoinska', 'ki', 'se']
    };

    function contactEmailAddress(kind) {
      var parts = contactEmailParts[kind];
      return parts ? parts[0] + '@' + parts[1] + '.' + parts[2] : '';
    }

    function fallbackCopyText(text) {
      var input = document.createElement('textarea');
      input.value = text;
      input.setAttribute('readonly', '');
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.appendChild(input);
      input.select();
      var copied = false;
      try {
        copied = document.execCommand('copy');
      } catch (error) {
        copied = false;
      }
      document.body.removeChild(input);
      return copied;
    }

    function copyContactEmail(text) {
      if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text).then(function () {
          return true;
        }).catch(function () {
          return fallbackCopyText(text);
        });
      }
      return Promise.resolve(fallbackCopyText(text));
    }

    contactCopyButtons.forEach(function (button) {
      var resetTimer;
      button.addEventListener('click', function () {
        var address = contactEmailAddress(button.getAttribute('data-email-kind'));
        var label = button.querySelector('.contact-copy-label');
        var copy = languageCopy(currentLanguage);
        if (!address || !label) return;

        copyContactEmail(address).then(function (copied) {
          window.clearTimeout(resetTimer);
          contactCopyFallback.hidden = true;
          contactCopyFallback.textContent = '';
          if (copied) {
            label.textContent = copy.contact_email_copied;
            button.classList.add('is-copied');
            contactCopyStatus.textContent = copy.contact_email_copied + ': ' + address;
            resetTimer = window.setTimeout(function () {
              label.textContent = languageCopy(currentLanguage)[button.getAttribute('data-copy-label-key')];
              button.classList.remove('is-copied');
            }, 1800);
            return;
          }

          contactCopyStatus.textContent = copy.contact_email_copy_failed + ' ' + address;
          contactCopyFallback.textContent = copy.contact_email_copy_failed + ' ' + address;
          contactCopyFallback.hidden = false;
        });
      });
    });

    // Small, independent flavour-wheel interaction on the Cabinet card.
    var homeWheel = document.getElementById('homeWheel');
    var homeWheelImage = homeWheel.querySelector('img');
    var homeWheelStatus = document.getElementById('homeWheelStatus');
    var homeWheelWrap = homeWheel.closest('.flavour-wheel-wrap');
    var homeWheelCredit = document.getElementById('homeWheelCredit');
    var homeWheelRotation = 0;
    var homeWheelTimer;

    homeWheelWrap.addEventListener('pointerenter', function (event) {
      if (event.pointerType === 'mouse') homeWheelWrap.removeAttribute('data-credit-dismissed');
    });
    homeWheelWrap.addEventListener('focusin', function () {
      homeWheelWrap.removeAttribute('data-credit-dismissed');
    });
    homeWheelWrap.addEventListener('focusout', function (event) {
      if (!homeWheelWrap.contains(event.relatedTarget)) homeWheelWrap.removeAttribute('data-credit-touch');
    });
    homeWheel.addEventListener('pointerdown', function (event) {
      if (event.pointerType !== 'mouse') {
        homeWheelWrap.setAttribute('data-credit-touch', '');
        homeWheelWrap.removeAttribute('data-credit-dismissed');
      }
    });
    document.addEventListener('pointerdown', function (event) {
      if (!homeWheelWrap.contains(event.target)) homeWheelWrap.removeAttribute('data-credit-touch');
    });
    homeWheelWrap.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      if (document.activeElement === homeWheelCredit) homeWheel.focus({preventScroll: true});
      homeWheelWrap.removeAttribute('data-credit-touch');
      homeWheelWrap.setAttribute('data-credit-dismissed', '');
      event.preventDefault();
    });

    homeWheel.addEventListener('click', function () {
      homeWheelWrap.removeAttribute('data-credit-dismissed');
      var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var increment = reducedMotion
        ? 30 + Math.round(Math.random() * 300)
        : 720 + Math.round(Math.random() * 720);
      homeWheelRotation += increment;
      homeWheelImage.style.transform = 'rotate(' + homeWheelRotation + 'deg)';
      homeWheelStatus.textContent = languageCopy(currentLanguage).wheel_spinning;
      window.clearTimeout(homeWheelTimer);
      homeWheelTimer = window.setTimeout(function () {
        homeWheelStatus.textContent = languageCopy(currentLanguage).wheel_stopped;
      }, reducedMotion ? 80 : 1100);
    });

    // The N2 preview is independently interactive, like the flavour wheel.
    var n2Card = document.querySelector('.beyond-card--game');
    var n2Preview = n2Card ? n2Card.querySelector('.n2-preview') : null;
    var homeWorms = document.getElementById('homeWorms');
    var homeWormStatus = document.getElementById('homeWormStatus');
    var homeWormTimer;
    var homeWormStatusTimer;
    if (homeWorms && n2Preview && homeWormStatus) {
      homeWorms.addEventListener('click', function () {
        var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.clearTimeout(homeWormTimer);
        window.clearTimeout(homeWormStatusTimer);
        n2Preview.classList.remove('is-wriggling');
        homeWormStatus.textContent = '';
        if (!reducedMotion) {
          void n2Preview.offsetWidth;
          n2Preview.classList.add('is-wriggling');
        }
        homeWormStatusTimer = window.setTimeout(function () {
          homeWormStatus.textContent = languageCopy(currentLanguage).worms_wriggling;
        }, 20);
        homeWormTimer = window.setTimeout(function () {
          n2Preview.classList.remove('is-wriggling');
        }, reducedMotion ? 40 : 900);
      });

      homeWorms.addEventListener('pointermove', function (event) {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        var bounds = homeWorms.getBoundingClientRect();
        var horizontal = (event.clientX - bounds.left) / bounds.width - .5;
        var vertical = (event.clientY - bounds.top) / bounds.height - .5;
        n2Preview.style.setProperty('--tilt-x', (-vertical * 4).toFixed(2) + 'deg');
        n2Preview.style.setProperty('--tilt-y', (horizontal * 4).toFixed(2) + 'deg');
      });
      homeWorms.addEventListener('pointerleave', function () {
        n2Preview.style.setProperty('--tilt-x', '0deg');
        n2Preview.style.setProperty('--tilt-y', '0deg');
      });
    }

    var contactPhotoPair = document.querySelector('.contact-place-pair');
    if (contactPhotoPair) {
      var contactPhotos = Array.from(contactPhotoPair.querySelectorAll('button[aria-controls]')).map(function (trigger) {
        return { trigger: trigger, label: document.getElementById(trigger.getAttribute('aria-controls')) };
      }).filter(function (photo) { return photo.label; });
      var activeContactPhoto = null;
      var pinnedContactPhoto = null;
      var dismissedContactPhoto = null;
      function showContactPhoto(photo) {
        if (activeContactPhoto !== photo) pinnedContactPhoto = null;
        contactPhotos.forEach(function (entry) {
          entry.label.hidden = entry !== photo;
          entry.trigger.setAttribute('aria-expanded', String(entry === photo));
        });
        activeContactPhoto = photo;
      }
      contactPhotos.forEach(function (photo) {
        photo.trigger.addEventListener('pointerenter', function (event) {
          // Keep a focused attribution link visible while the pointer crosses the other photo.
          var focusedCredit = activeContactPhoto && activeContactPhoto.label.contains(document.activeElement);
          if (event.pointerType === 'mouse' && !dismissedContactPhoto && !focusedCredit) showContactPhoto(photo);
        });
        photo.trigger.addEventListener('click', function () {
          dismissedContactPhoto = null;
          if (pinnedContactPhoto === photo) {
            pinnedContactPhoto = null;
            showContactPhoto(null);
          } else {
            showContactPhoto(photo);
            pinnedContactPhoto = photo;
          }
        });
      });
      contactPhotoPair.addEventListener('pointerleave', function () {
        dismissedContactPhoto = null;
        if (!pinnedContactPhoto && !contactPhotoPair.contains(document.activeElement)) showContactPhoto(null);
      });
      contactPhotoPair.addEventListener('focusin', function (event) {
        if (!contactPhotoPair.contains(event.relatedTarget)) dismissedContactPhoto = null;
        var photo = contactPhotos.find(function (entry) { return entry.trigger === event.target; });
        if (photo && dismissedContactPhoto !== photo && photo.trigger.matches(':focus-visible')) showContactPhoto(photo);
      });
      contactPhotoPair.addEventListener('focusout', function (event) {
        if (!contactPhotoPair.contains(event.relatedTarget)) {
          pinnedContactPhoto = null;
          if (!contactPhotoPair.matches(':hover')) showContactPhoto(null);
        }
      });
      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && activeContactPhoto) {
          event.preventDefault();
          var photo = activeContactPhoto;
          dismissedContactPhoto = photo;
          pinnedContactPhoto = null;
          if (photo.label.contains(document.activeElement)) photo.trigger.focus();
          showContactPhoto(null);
        }
      });
      document.addEventListener('click', function (event) {
        if (!contactPhotoPair.contains(event.target)) {
          pinnedContactPhoto = null;
          showContactPhoto(null);
        }
      });
    }

    // Keep full-resolution links usable without JavaScript or with modifier clicks.
    var researchFigureDialog = document.getElementById('researchFigureDialog');
    var researchFigureClose = document.getElementById('researchFigureClose');
    var researchFigureLinks = Array.from(document.querySelectorAll('#project figure > a'));
    var activeResearchFigure = null;
    var figureTab = document.getElementById('figureNewTab');
    var figureOrigin = null;
    function syncResearchFigureLabels() {
      researchFigureLinks.forEach(function (link) {
        var heading = link.closest('.project').querySelector('h3');
        link.setAttribute('aria-label', languageCopy(currentLanguage).figure_enlarge + ': ' + heading.textContent);
      });
      if (activeResearchFigure) updateResearchFigure();
      figureTab.title = figureTab.textContent.trim();
    }
    function updateResearchFigure() {
      var figure = activeResearchFigure.closest('figure');
      var sourceImage = figure.querySelector('img');
      var image = document.createElement('img');
      image.src = activeResearchFigure.href;
      figureTab.href = image.src;
      image.alt = sourceImage.alt;
      image.width = sourceImage.getAttribute('width') || sourceImage.naturalWidth;
      image.height = sourceImage.getAttribute('height') || sourceImage.naturalHeight;
      document.getElementById('researchFigureTitle').textContent = activeResearchFigure.closest('.project').querySelector('h3').textContent;
      document.getElementById('researchFigureImage').replaceChildren(image);
      document.getElementById('researchFigureCaption').innerHTML = figure.querySelector('figcaption').innerHTML;
    }
    if (researchFigureDialog && typeof researchFigureDialog.showModal === 'function') {
      researchFigureLinks.forEach(function (link) {
        link.setAttribute('aria-haspopup', 'dialog');
        link.setAttribute('aria-controls', 'researchFigureDialog');
        link.addEventListener('click', function (event) {
          if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          figureOrigin = { top: window.scrollY, width: window.innerWidth, height: window.innerHeight };
          window.scrollTo({ top: figureOrigin.top, behavior: 'instant' });
          activeResearchFigure = link;
          updateResearchFigure();
          document.documentElement.style.setProperty('--figure-gutter',
            window.innerWidth > document.documentElement.clientWidth ? 'stable' : 'auto');
          document.documentElement.classList.add('research-figure-open');
          researchFigureDialog.showModal();
          researchFigureClose.focus({ preventScroll: true });
        });
      });
      researchFigureClose.addEventListener('click', function () { researchFigureDialog.close(); });
      researchFigureDialog.addEventListener('keydown', function (event) {
        if (event.key !== 'Tab') return;
        var controls = Array.from(researchFigureDialog.querySelectorAll('button, a[href]')).filter(function (control) {
          return !control.disabled && control.getClientRects().length;
        });
        var first = controls[0];
        var last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      });
      var backdropPointerDown = false;
      researchFigureDialog.addEventListener('pointerdown', function (event) {
        backdropPointerDown = event.target === researchFigureDialog;
      });
      researchFigureDialog.addEventListener('click', function (event) {
        if (event.target === researchFigureDialog && backdropPointerDown) researchFigureDialog.close();
        backdropPointerDown = false;
      });
      researchFigureDialog.addEventListener('close', function () {
        document.documentElement.classList.remove('research-figure-open');
        var trigger = activeResearchFigure;
        activeResearchFigure = null;
        document.getElementById('researchFigureImage').replaceChildren();
        document.documentElement.style.removeProperty('--figure-gutter');
        figureTab.removeAttribute('href');
        if (trigger && trigger.isConnected) {
          trigger.focus({ preventScroll: true });
          if (figureOrigin && figureOrigin.width === window.innerWidth && figureOrigin.height === window.innerHeight) {
            window.scrollTo({ top: figureOrigin.top, behavior: 'instant' });
          } else {
            trigger.scrollIntoView({ block: 'nearest', behavior: 'instant' });
          }
        }
        figureOrigin = null;
      });
    }

    applyLanguage(currentLanguage);
})(window, document);
