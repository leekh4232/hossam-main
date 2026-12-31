const scene = document.getElementById('scene');
const replay = document.getElementById('replay');
scene.classList.add('play');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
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
