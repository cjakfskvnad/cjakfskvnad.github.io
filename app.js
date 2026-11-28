(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = document.querySelector('.motion-toggle');
  const videos = [...document.querySelectorAll('video')];
  let paused = reduce.matches;
  const visible = new Set();
  function sync() {
    document.body.classList.toggle('is-paused', paused);
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.textContent = paused ? 'Play motion' : 'Pause motion';
    videos.forEach(video => {
      if (!paused && visible.has(video) && !document.hidden && !video.dataset.userPaused) video.play().catch(() => {});
      else if (!video.paused) { video.dataset.autoPaused = 'true'; video.pause(); }
    });
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target));
    sync();
  }, {threshold: .2});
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
  reduce.addEventListener('change', e => { paused = e.matches; sync(); });
  document.addEventListener('visibilitychange', sync);
  sync();
  document.querySelectorAll('.copy-email').forEach(button => button.addEventListener('click', async () => {
    const status = document.querySelector('.copy-status');
    try {
      await navigator.clipboard.writeText(button.dataset.email);
      status.textContent = 'Email copied.';
    } catch {
      status.textContent = 'Select the email address above to copy it, or click it to open your mail app.';
    }
  }));
})();
