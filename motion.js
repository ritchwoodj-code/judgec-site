/* JudgeC motion (checklist 16, coordinator 21 Dec): mask reveal on section photos as they scroll in, and a pulse to
   confirm a mailto click. Off under prefers-reduced-motion, and with JS off nothing is ever masked, because only
   this file adds the jc-mask class. Styles are in tokens.css. */
(function () {
  if (!window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('jc-shown'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    document.querySelectorAll('img[src^="/media/photos/"]').forEach(function (img) {
      if (img.getBoundingClientRect().top < innerHeight) return;   // the first view shows as loaded
      img.classList.add('jc-mask');
      io.observe(img);
    });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (!a) return;
    a.classList.remove('jc-pulse');
    void a.offsetWidth;                                           // restart the animation on a repeat click
    a.classList.add('jc-pulse');
  });
  document.addEventListener('animationend', function (e) {
    if (e.animationName === 'jc-pulse') e.target.classList.remove('jc-pulse');
  });
})();
