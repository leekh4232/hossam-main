const scene = document.getElementById('scene');
const replay = document.getElementById('replay');
scene.classList.add('play');
const moving = !matchMedia('(prefers-reduced-motion: reduce)').matches;
if (moving) {
  replay.hidden = false;
  replay.addEventListener('click', () => {
    scene.classList.remove('play');
    void scene.offsetWidth; // 다시 붙이기 전에 화면을 계산하게 해야 애니메이션이 처음부터 돈다.
    scene.classList.add('play');
  });
}

const choices = document.getElementById('switch');
const buttons = [...choices.children];
function show(chosen) {
  for (const button of buttons) {
    const article = document.getElementById(button.getAttribute('aria-controls'));
    button.setAttribute('aria-pressed', String(button === chosen));
    article.hidden = button !== chosen;
    if (article.hidden) article.querySelector('video').pause();
  }
}
for (const button of buttons) button.addEventListener('click', () => show(button));
choices.hidden = false;
choices.parentElement.classList.add('switched');
show(buttons[0]);

// 영상은 소리가 없다. 화면에 들어오면 틀고 나가면 멈추되, 사용자가 멈춘 영상은 다시 틀지 않는다.
if (moving) {
  const stopped = new WeakSet();
  const inView = new WeakSet();
  const watcher = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) {
        inView.add(target);
        if (!stopped.has(target) && !target.ended) target.play().catch(() => {});
      } else {
        inView.delete(target);
        target.pause();
      }
    }
  }, { threshold: 0.5 });
  for (const video of document.querySelectorAll('.case video')) {
    video.addEventListener('pause', () => { if (inView.has(video) && !video.closest('[hidden]')) stopped.add(video); });
    video.addEventListener('play', () => stopped.delete(video));
    watcher.observe(video);
  }
}
