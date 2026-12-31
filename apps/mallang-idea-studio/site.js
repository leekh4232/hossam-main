// 화면 그림을 누르면 크게 연다. 스크립트가 없으면 링크가 그림 파일을 그대로 연다.
const viewer = document.createElement('dialog');
viewer.className = 'viewer';
viewer.setAttribute('aria-label', '크게 보는 화면');
viewer.innerHTML = '<button type="button">닫기</button><img alt="">';
document.body.append(viewer);
const big = viewer.querySelector('img');

document.addEventListener('click', event => {
  const link = event.target.closest('a.zoom');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  const shot = link.querySelector('img');
  big.src = shot.currentSrc || shot.src;
  big.alt = shot.alt;
  viewer.showModal();
  viewer.scrollTo(0, 0);
});
viewer.addEventListener('click', event => { if (event.target !== big) viewer.close(); });
