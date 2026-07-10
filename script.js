// Mobile nav toggle
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');

if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!isOpen));
    navLinks.classList.toggle('open');
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navToggle.setAttribute('aria-expanded', 'false');
      navLinks.classList.remove('open');
    });
  });
}

// Close mobile menu on outside click
document.addEventListener('click', (e) => {
  if (!navToggle || !navLinks) return;
  if (!navToggle.contains(e.target) && !navLinks.contains(e.target)) {
    navToggle.setAttribute('aria-expanded', 'false');
    navLinks.classList.remove('open');
  }
});

// Reveal the system-card (and other card-style elements) on scroll
const revealCardEls = document.querySelectorAll('.reveal-card');
if (revealCardEls.length && 'IntersectionObserver' in window) {
  const cardObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        cardObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.25 });
  revealCardEls.forEach((el) => cardObserver.observe(el));
} else {
  revealCardEls.forEach((el) => el.classList.add('in-view'));
}

// Generic scroll-reveal for section content (lists, testimonials, module cards, etc.)
const revealEls = document.querySelectorAll('.reveal');
if (revealEls.length && 'IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach((el) => revealObserver.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('visible'));
}

// Track trial CTA clicks as a conversion goal in GA4
document.querySelectorAll('a[href*="buy.stripe.com"]').forEach((link) => {
  link.addEventListener('click', () => {
    if (typeof gtag === 'function') {
      gtag('event', 'start_trial_click', {
        event_category: 'engagement',
        event_label: link.closest('section')?.className || 'unknown_section',
      });
    }
  });
});

// Exit-intent lead magnet modal (shows once per session)
const leadModal = document.getElementById('leadmagnet-modal');
if (leadModal) {
  const leadForm = document.getElementById('leadmagnet-form');
  const leadConfirm = leadModal.querySelector('.leadmagnet-confirm');
  const leadClose = leadModal.querySelector('.leadmagnet-close');
  const STORAGE_KEY = 'fmt_leadmagnet_shown';

  const showModal = () => {
    if (sessionStorage.getItem(STORAGE_KEY)) return;
    leadModal.classList.add('visible');
    leadModal.setAttribute('aria-hidden', 'false');
    sessionStorage.setItem(STORAGE_KEY, '1');
  };
  const hideModal = () => {
    leadModal.classList.remove('visible');
    leadModal.setAttribute('aria-hidden', 'true');
  };

  // Fire on browser back-button press: push a harmless duplicate history entry, then catch
  // the resulting popstate event before the user actually navigates away. Pressing back a
  // second time navigates normally — this only intercepts the first attempt, once per session.
  history.pushState(null, '', location.href);
  window.addEventListener('popstate', () => {
    // Clicking an in-page anchor link (e.g. "#bonus-journal") also fires popstate in some
    // browsers, which wrongly triggered this modal on a normal same-page link click. Only
    // treat it as a real back-press when the new hash isn't a genuine in-page target.
    if (location.hash && document.getElementById(location.hash.slice(1))) return;
    showModal();
  });

  leadClose.addEventListener('click', hideModal);
  leadModal.addEventListener('click', (e) => {
    if (e.target === leadModal) hideModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hideModal();
  });

  // Toggle the conditional email field based on the "reply?" radio choice
  const surveyEmail = leadForm.querySelector('#survey-email');
  leadForm.querySelectorAll('input[name="entry.2094882017"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      const wantsReply = leadForm.querySelector('input[name="entry.2094882017"]:checked')?.value === 'Yes';
      surveyEmail.hidden = !wantsReply;
      surveyEmail.required = wantsReply;
      if (!wantsReply) surveyEmail.value = '';
    });
  });

  // Submit to the real Google Form in the background (no-cors: Google doesn't return a
  // readable response cross-origin, so this is fire-and-forget). Must send as
  // application/x-www-form-urlencoded (URLSearchParams) - a plain FormData body sends
  // multipart/form-data, which /formResponse silently drops without an error.
  leadForm.addEventListener('submit', (e) => {
    e.preventDefault();
    fetch(leadForm.action, {
      method: 'POST',
      mode: 'no-cors',
      body: new URLSearchParams(new FormData(leadForm)),
    }).catch(() => {});
    if (typeof gtag === 'function') {
      gtag('event', 'exit_survey_response', { event_category: 'engagement' });
    }
    leadForm.hidden = true;
    leadConfirm.hidden = false;
  });
}

// Floating "Ask a Question" widget
const askBubble = document.getElementById('ask-bubble');
if (askBubble) {
  const askPanel = document.getElementById('ask-panel');
  const askClose = askPanel.querySelector('.ask-panel-close');
  const askForm = document.getElementById('ask-form');
  const askConfirm = askPanel.querySelector('.ask-confirm');

  const toggleAskPanel = (open) => {
    askPanel.classList.toggle('visible', open);
    askPanel.setAttribute('aria-hidden', String(!open));
    askBubble.setAttribute('aria-expanded', String(open));
  };

  askBubble.addEventListener('click', () => {
    toggleAskPanel(!askPanel.classList.contains('visible'));
  });
  askClose.addEventListener('click', () => toggleAskPanel(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') toggleAskPanel(false);
  });

  askForm.addEventListener('submit', (e) => {
    e.preventDefault();
    fetch(askForm.action, {
      method: 'POST',
      mode: 'no-cors',
      body: new URLSearchParams(new FormData(askForm)),
    }).catch(() => {});
    if (typeof gtag === 'function') {
      gtag('event', 'ask_question_submitted', { event_category: 'engagement' });
    }
    askForm.hidden = true;
    askConfirm.hidden = false;
  });
}
