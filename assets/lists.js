// apps.js와 videos.js가 함께 쓰는 도구. 두 파일은 script.js가 화면 넘기기 효과를 붙일 요소를 찾기 전에 빈 칸부터 만들어,
// 목록이 늦게 와도 효과와 화면 높이가 그대로이게 한다. 그래서 index.html에서 이 파일, 두 파일, script.js 순서로 부른다.
const { make, picture, load } = (() => {
  const make = (tag, ...kids) => {
    const el = document.createElement(tag);
    el.append(...kids);
    return el;
  };
  const picture = (width, height) => {
    const img = new Image(width, height);
    img.alt = "";
    img.loading = "lazy";
    // 주소가 없는 그림은 자리를 차지하지 않으므로 같은 비율의 투명한 그림을 넣어 둔다.
    img.src = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}'/%3E`;
    return img;
  };

  // 휴대폰에서는 목록이 들어오며 화면의 높이가 달라진다. 이미 그 아래를 보고 있으면 늘거나 준 만큼 스크롤을 옮겨
  // 보던 자리를 지킨다. Safari에는 이 일을 하는 overflow-anchor가 없으므로 직접 하고, 다른 브라우저와 겹치지 않게 잠시 끈다.
  const steady = (section, change) => value => {
    const root = document.documentElement, below = section.nextElementSibling;
    const top = below.getBoundingClientRect().top;
    if (top > innerHeight / 2) return change(value);
    root.style.overflowAnchor = "none";
    change(value);
    const moved = below.getBoundingClientRect().top - top;
    if (moved) scrollBy({ top: moved, behavior: "instant" });
    requestAnimationFrame(() => { root.style.overflowAnchor = ""; });
  };

  // 목록 파일을 읽어 draw로 그리고, 못 읽거나 못 그리면 fail을 부른다.
  const load = (section, file, draw, fail) => {
    section.ariaBusy = "true";
    fetch(file, { cache: "no-cache", signal: AbortSignal.timeout(10000) })
      .then(res => {
        if (!res.ok) throw new Error(`${file} ${res.status}`);
        return res.json();
      })
      .then(steady(section, draw))
      .catch(error => {
        console.error(error);
        steady(section, fail)();
      })
      .finally(() => { section.ariaBusy = null; });
  };
  return { make, picture, load };
})();
