// 화면 그림을 누르면 글자를 읽을 수 있는 크기로 연다. 스크립트가 없으면 링크가 그림 파일을 연다.
const viewer = document.createElement('dialog');
viewer.className = 'viewer';
viewer.setAttribute('aria-label', '크게 본 화면');
const scroller = document.createElement('div');
scroller.tabIndex = 0;
const picture = document.createElement('img');
const close = document.createElement('button');
close.type = 'button';
close.textContent = '닫기';
close.addEventListener('click', () => viewer.close());
scroller.append(picture);
viewer.append(scroller, close);
document.body.append(viewer);

for (const link of document.querySelectorAll('.zoom')) {
  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    const shot = link.querySelector('img');
    picture.width = shot.getAttribute('width');
    picture.height = shot.getAttribute('height');
    picture.src = link.href;
    picture.alt = shot.alt;
    viewer.showModal();
    // 좁은 화면에서는 볼 내용이 있는 곳부터 보인다.
    scroller.scrollTo(picture.offsetWidth * Number(link.dataset.from || 0), 0);
  });
}

for (const button of document.querySelectorAll('.copy')) {
  button.hidden = !navigator.clipboard;
  button.addEventListener('click', async () => {
    const text = button.previousElementSibling.textContent;
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = '복사됨';
    } catch {
      button.textContent = '복사 실패';
    }
    setTimeout(() => { button.textContent = '복사'; }, 2000);
  });
}
