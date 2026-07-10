// Cookie consent gate. Google Analytics and Microsoft Clarity only load after the visitor
// accepts - UK PECR requires prior consent for analytics cookies, not just disclosure after
// the fact. Choice is remembered in localStorage so returning visitors aren't asked again.
// A persistent settings button lets visitors reopen the banner and change their choice later.
(function () {
  var CONSENT_KEY = 'fmt_cookie_consent';

  function loadAnalytics() {
    var gaScript = document.createElement('script');
    gaScript.async = true;
    gaScript.src = 'https://www.googletagmanager.com/gtag/js?id=G-41SZ60993B';
    document.head.appendChild(gaScript);

    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('js', new Date());
    gtag('config', 'G-41SZ60993B');
  }

  function loadClarity() {
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', 'xcx0ixt3o1');
  }

  function loadTracking() {
    loadAnalytics();
    loadClarity();
  }

  var stored = localStorage.getItem(CONSENT_KEY);
  if (stored === 'accepted') {
    loadTracking();
  }

  document.addEventListener('DOMContentLoaded', function () {
    var banner = document.getElementById('cookie-banner');
    var settingsBtn = document.getElementById('cookie-settings-btn');
    if (!banner) return;

    var acceptBtn = document.getElementById('cookie-accept');
    var rejectBtn = document.getElementById('cookie-reject');

    function showBanner() {
      banner.hidden = false;
      if (settingsBtn) settingsBtn.hidden = true;
    }

    function showSettingsButton() {
      banner.hidden = true;
      if (settingsBtn) settingsBtn.hidden = false;
    }

    if (stored === 'accepted' || stored === 'rejected') {
      showSettingsButton();
    } else {
      showBanner();
    }

    if (acceptBtn) {
      acceptBtn.addEventListener('click', function () {
        var wasRejectedOrUnset = stored !== 'accepted';
        localStorage.setItem(CONSENT_KEY, 'accepted');
        stored = 'accepted';
        showSettingsButton();
        if (wasRejectedOrUnset) loadTracking();
      });
    }
    if (rejectBtn) {
      rejectBtn.addEventListener('click', function () {
        var wasAccepted = stored === 'accepted';
        localStorage.setItem(CONSENT_KEY, 'rejected');
        stored = 'rejected';
        showSettingsButton();
        // Analytics scripts already injected can't be cleanly unloaded client-side -
        // reload so the page comes back up with no tracking active at all.
        if (wasAccepted) {
          location.reload();
        }
      });
    }
    if (settingsBtn) {
      settingsBtn.addEventListener('click', showBanner);
    }
  });
})();
