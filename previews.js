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

// The lab hosts the full 160 MB GIF on Git LFS. Only request it when visible.
const demo = document.querySelector('.paper-gif');
if (demo) {
  const toggle = document.querySelector('.paper-actions button');
  const lowData = matchMedia('(prefers-reduced-data: reduce)');
  const connection = navigator.connection;
  const limitData = () => reducedMotion.matches || lowData.matches || connection?.saveData;

  function displayGif(show) {
    if (show) {
      if (!demo.hasAttribute('src')) demo.src = demo.dataset.src;
    } else if (!demo.complete) {
      demo.removeAttribute('src');
    }
    demo.hidden = !show;
    toggle.textContent = show ? 'Stop GIF' : 'Play GIF';
    toggle.title = show ? 'Show still image' : 'Play project GIF (160 MB)';
  }

  demo.addEventListener('error', () => {
    if (!demo.hasAttribute('src')) return;
    demo.removeAttribute('src');
    displayGif(false);
    toggle.hidden = true;
  });
  toggle.addEventListener('click', () => displayGif(demo.hidden));
  const onPreferenceChange = () => {
    if (limitData()) displayGif(false);
  };
  reducedMotion.addEventListener('change', onPreferenceChange);
  lowData.addEventListener('change', onPreferenceChange);
  connection?.addEventListener('change', onPreferenceChange);

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    toggle.hidden = false;
    displayGif(!limitData());
  });
  observer.observe(demo.parentElement);
}
