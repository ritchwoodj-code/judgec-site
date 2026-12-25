
(function () {
  document.querySelectorAll('.faq-question-wrap').forEach(function (q, i) {
    var wrap = q.parentNode, answer = q.nextElementSibling;
    function sync() { q.setAttribute('aria-expanded', String(wrap.classList.contains('active'))); }
    answer.id = 'jc-faq-' + (i + 1);
    q.setAttribute('role', 'button');
    q.setAttribute('tabindex', '0');
    q.setAttribute('aria-controls', answer.id);
    sync();
    new MutationObserver(sync).observe(wrap, { attributes: true, attributeFilter: ['class'] });
    q.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      q.click();
    });
  });
})();
(function () {
  if (!window.ResizeObserver) return;
  document.querySelectorAll('.jc-table-scroll').forEach(function (box) {
    var sizes = new ResizeObserver(function () {
      if (box.scrollWidth > box.clientWidth) box.setAttribute('tabindex', '0');
      else box.removeAttribute('tabindex');
    });
    sizes.observe(box);
    sizes.observe(box.firstElementChild);
  });
})();
(function () {
  if (!window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if ('IntersectionObserver' in window) reveals();
  function reveals() {
    var photos = document.querySelectorAll('img[src^="/media/photos/"]');
    var blocks = '[section="title"], [section="content"], [summary="text"], [scroll="slideup"], [styleguide="card"], ' +
      '[card="wrap"] > *, [animate], [animation="fade-two"], .pricing-tab-menu, .pricing-grid-wrap, ' +
      '.pricing-feature-grid-wrap, .cass-study-card-wrap, .blog-button-wrap, .process-link-wrap, .team-card-wrap, ' +
      '.contact-form-wrap, .client-logo-grid';
    function watch(below, seen) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { io.unobserve(e.target); seen(e.target); }
        });
      }, { rootMargin: '999999px 0px ' + below + 'px 0px' });
      return io;
    }
    function show(el) {
      el.classList.add('jc-shown');
      if (el.classList.contains('jc-rise')) setTimeout(function () { el.classList.remove('jc-rise', 'jc-shown'); }, 400);
    }
    var fade = watch(60, show);
    var fetch = watch(innerHeight, function (img) { img.loading = 'eager'; });
    var open = watch(60, function (img) {
      img.loading = 'eager';
      if (img.complete) return show(img);
      function go() { show(img); }
      img.addEventListener('load', go, { once: true });
      img.addEventListener('error', go, { once: true });
      setTimeout(go, 3000);
    });
    function below(el) { return el.getBoundingClientRect().top >= innerHeight; }
    Array.prototype.filter.call(document.querySelectorAll(blocks), function (el) {
      return !el.parentElement.closest(blocks) && below(el);
    }).forEach(function (el) {
      el.classList.add('jc-rise');
      fade.observe(el);
    });
    photos.forEach(function (img) {
      if (!below(img)) return;
      img.classList.add('jc-mask');
      fetch.observe(img);
      open.observe(img);
    });
    window.addEventListener('beforeprint', function () { photos.forEach(function (img) { img.loading = 'eager'; }); });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="mailto:"]:not([data-jc-action])');
    if (!a) return;
    a.classList.remove('jc-pulse');
    void a.offsetWidth;
    a.classList.add('jc-pulse');
  });
  document.addEventListener('animationend', function (e) {
    if (e.animationName === 'jc-pulse') e.target.classList.remove('jc-pulse');
  });

  var list = document.querySelector('[marquee="wrap"]');
  if (!list || !window.gsap) return;
  var paused = false, tries = 0;
  function apply() { gsap.getTweensOf(list).forEach(function (t) { t.paused(paused); }); }
  function icon(name, d) {
    var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('class', name);
    path.setAttribute('d', d);
    return path;
  }
  function addButton() {
    var b = document.createElement('button'), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    b.type = 'button';
    b.className = 'jc-pause';
    b.setAttribute('aria-label', 'Pause moving list');
    b.setAttribute('aria-pressed', 'false');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.appendChild(icon('jc-pause-bars', 'M6 5h4v14H6zM14 5h4v14h-4z'));
    svg.appendChild(icon('jc-pause-play', 'M7 5l12 7-12 7z'));
    b.appendChild(svg);
    b.addEventListener('click', function () {
      paused = !paused;
      b.setAttribute('aria-pressed', String(paused));
      apply();
    });
    list.parentNode.insertBefore(b, list);
    window.addEventListener('resize', function () { setTimeout(apply, 500); });
  }
  (function find() {
    if (gsap.getTweensOf(list).length) addButton();
    else setTimeout(find, ++tries < 40 ? 250 : 1000);
  })();
})();
