(() => {
  const toggle = document.querySelector('.motion-toggle');
  if (!toggle) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const videos = [...document.querySelectorAll('video')];
  const visible = new Set();
  let paused = reduce.matches;
  function sync() {
    document.body.classList.toggle('is-paused', paused);
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.textContent = paused ? 'Play demos' : 'Pause demos';
    videos.forEach(video => {
      if (!paused && visible.has(video) && !document.hidden && !video.dataset.userPaused) video.play().catch(() => {});
      else if (!video.paused) { video.dataset.autoPaused = 'true'; video.pause(); }
    });
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target));
    sync();
  }, {threshold:.2});
  videos.forEach(video => {
    video.muted = true;
    observer.observe(video);
    video.addEventListener('pause', () => {
      if (video.dataset.autoPaused) delete video.dataset.autoPaused;
      else video.dataset.userPaused = 'true';
    });
    video.addEventListener('play', () => delete video.dataset.userPaused);
  });
  toggle.addEventListener('click', () => {
    paused = !paused;
    if (!paused) videos.forEach(video => delete video.dataset.userPaused);
    sync();
  });
  reduce.addEventListener('change', event => { paused = event.matches; sync(); });
  document.addEventListener('visibilitychange', sync);
  sync();
})();
