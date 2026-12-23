// Keep native controls when scripting is off. Pause off-screen clips without
// overriding a visitor who has paused one manually.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

for (const video of document.querySelectorAll('.preview video')) {
  const button = document.createElement('button');
  const project = video.closest('li').querySelector('h3').textContent;
  let inView = false;
  let playWhenVisible = !reducedMotion.matches;

  function updateButton() {
    button.classList.toggle('paused', video.paused);
    const action = video.paused ? 'Play' : 'Pause';
    button.title = action;
    button.setAttribute('aria-label', action + ' ' + project + ' preview');
  }

  function syncPlayback() {
    if (playWhenVisible && inView && !document.hidden) {
      video.play().catch(updateButton);
    } else {
      video.pause();
    }
  }

  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncPlayback();
  });
  button.type = 'button';
  button.addEventListener('click', () => {
    playWhenVisible = video.paused;
    syncPlayback();
  });
  reducedMotion.addEventListener('change', () => {
    playWhenVisible = !reducedMotion.matches;
    syncPlayback();
  });
  document.addEventListener('visibilitychange', syncPlayback);
  video.addEventListener('play', updateButton);
  video.addEventListener('pause', updateButton);
  video.controls = false;
  video.muted = true;
  updateButton();
  video.after(button);
  observer.observe(video);
}
