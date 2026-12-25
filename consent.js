
(function () {
  var VERSION = 2;
  var CATEGORIES = [];
  var KEY = 'jc-consent';
  var memory = null;
  var gpc = navigator.globalPrivacyControl === true;

  function stored() {
    var raw = null;
    if (memory) return memory;
    try { raw = localStorage.getItem(KEY); } catch (e) { return null; }
    try { raw = raw && JSON.parse(raw); } catch (e) { raw = null; }
    return raw && raw.v === VERSION && (raw.choice === 'accept' || raw.choice === 'reject') ? raw : null;
  }
  function save(choice) {
    memory = { v: VERSION, choice: choice, at: new Date().toISOString() };
    try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch (e) {  }
  }
  function choice() { return gpc ? 'reject' : (stored() || {}).choice || null; }
  function allowed() { return choice() === 'accept'; }

  function activate() {
    if (!allowed()) return;
    document.querySelectorAll('script[type="text/plain"][data-consent]').forEach(function (s) {
      var real = document.createElement('script');
      real.src = s.getAttribute('src');
      s.parentNode.replaceChild(real, s);
    });
  }

  var panel = null, opener = null, padBefore = '', bodyBefore = '', sizes = null;
  function pad() {
    if (!panel) return;
    document.documentElement.style.scrollPaddingBottom = document.body.style.paddingBottom = panel.offsetHeight + 24 + 'px';
    var words = panel.querySelector('.jc-consent-text');
    if (words.scrollHeight > words.clientHeight + 1) {
      words.setAttribute('tabindex', '0');
      words.setAttribute('role', 'group');
      words.setAttribute('aria-label', panel.getAttribute('aria-label'));
    } else if (words !== document.activeElement) {
      ['tabindex', 'role', 'aria-label'].forEach(function (a) { words.removeAttribute(a); });
    }
  }
  function close(byKey) {
    if (panel) {
      panel.parentNode.removeChild(panel); panel = null;
      sizes.disconnect();
      document.documentElement.style.scrollPaddingBottom = padBefore;
      document.body.style.paddingBottom = bodyBefore;
    }
    if (opener && opener !== document.body && opener.isConnected) opener.focus({ preventScroll: !byKey });
    else {
      var h = document.querySelector('h1');
      if (h) { if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); if (byKey) h.scrollIntoView({ block: h.offsetHeight > innerHeight - 96 ? 'start' : 'nearest' }); }
    }
    opener = null;
  }
  function show(focus) {
    var tpl = document.getElementById('jc-consent-tpl');
    if (!tpl) return;
    if (!panel) {
      panel = tpl.content.firstElementChild.cloneNode(true);
      tpl.parentNode.insertBefore(panel, tpl.nextSibling);
      padBefore = document.documentElement.style.scrollPaddingBottom;
      bodyBefore = document.body.style.paddingBottom;
      sizes = new ResizeObserver(pad);
      sizes.observe(panel, { box: 'border-box' });
      panel.querySelectorAll('.jc-consent-text > *').forEach(function (p) { sizes.observe(p); });
      panel.addEventListener('click', function (e) {
        var b = e.target.closest('[data-choice]');
        if (!b) return;
        save(b.getAttribute('data-choice'));
        close(e.detail === 0);
        activate();
      });
    }
    var now = choice();
    panel.querySelectorAll('[data-choice]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-choice') === now));
    });
    panel.querySelector('.jc-consent-gpc').hidden = !gpc;
    pad();
    if (focus) panel.querySelector('[data-choice="' + (now || 'reject') + '"]').focus();
  }
  function open() { opener = document.activeElement; show(true); }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-consent-open]');
    if (!a) return;
    e.preventDefault();
    opener = a;
    show(true);
  });
  document.querySelectorAll('[data-consent-open][hidden]').forEach(function (b) { b.hidden = false; });
  window.JCConsent = { allowed: allowed, open: open, categories: CATEGORIES.slice() };
  if (!choice()) show(false);
  activate();
})();
