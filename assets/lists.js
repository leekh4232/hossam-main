// 목록을 그리는 코드(apps.js, videos.js, app-cards.js, skills.js)가 함께 쓰는 도구. apps.js와 videos.js는 script.js가 화면 넘기기 효과를 붙일 요소를 찾기 전에 빈 칸부터 만들어,
// 목록이 늦게 와도 효과와 화면 높이가 그대로이게 한다. 그래서 index.html에서 이 파일, 두 파일, script.js 순서로 부른다.
const { make, picture, load, https, tagline, orders, choose } = (() => {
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

  const https = url => /^https:\/\//i.test(url);

  const tagline = app => app.tagline + (app.status ? ` (${app.status})` : "");

  // 앱의 정렬 규칙. 첫 페이지에서 뗀 「Hossam 」도 이름에 넣어 비교한다.
  const byName = (a, b) => {
    const x = a.name.toLowerCase(), y = b.name.toLowerCase();
    return x < y ? -1 : x > y ? 1 : 0;
  };
  // 날짜는 YYYY-MM-DD라 글자 비교가 곧 날짜 비교다. 날짜가 없으면 맨 뒤에 둔다.
  const byDate = key => (a, b) => {
    const x = a[key] || "", y = b[key] || "";
    if (x === y) return byName(a, b);
    return x < y ? 1 : -1;
  };
  // pinned인 앱은 어느 정렬에서나 맨 앞에 둔다.
  const pinnedFirst = order => (a, b) => !!b.pinned - !!a.pinned || order(a, b);
  const orders = { updated: pinnedFirst(byDate("updated")), released: pinnedFirst(byDate("released")), name: pinnedFirst(byName) };

  // 하나만 눌린 상태로 두는 단추 묶음을 보이고, 누르면 그 단추의 값으로 pick을 부른다.
  const choose = (bar, pick) => {
    const buttons = bar.querySelectorAll("button");
    buttons.forEach(button => button.addEventListener("click", () => {
      buttons.forEach(other => other.setAttribute("aria-pressed", other === button));
      pick(button.value);
    }));
    bar.hidden = false;
  };
  return { make, picture, load, https, tagline, orders, choose };
})();
