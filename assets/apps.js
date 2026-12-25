// 앱 화면을 apps.json으로 그린다. script.js가 화면 넘기기 효과를 붙일 요소를 찾기 전에 빈 칸부터 만들어,
// 목록이 늦게 와도 효과와 화면 높이가 그대로이게 한다. 그래서 index.html에서 script.js보다 먼저 부른다.
(() => {
  const section = document.querySelector("#apps");
  const lead = section.querySelector(".lead"), rest = section.querySelector(".rest");

  const make = (tag, ...kids) => {
    const el = document.createElement(tag);
    el.append(...kids);
    return el;
  };
  const https = url => /^https:\/\//i.test(url);
  const fill = (link, app) => {
    const [name, note] = [...link.children].slice(-2);
    name.textContent = app.name.replace(/^Hossam /, "");
    note.textContent = app.tagline + (app.status ? ` (${app.status})` : "");
    if (https(app.url)) link.href = app.url;
    return link;
  };
  const card = () => {
    const img = new Image(800, 420);
    img.alt = "";
    img.loading = "lazy";
    // 주소가 없는 그림은 자리를 차지하지 않으므로 같은 비율의 투명한 그림을 넣어 둔다.
    img.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='420'/%3E";
    const link = make("a", img, make("h3", "\u00a0"), make("p", "\u00a0"));
    link.dataset.step = "";
    return link;
  };
  const row = () => make("a", make("b", "\u00a0"), make("span", "\u00a0"));

  // 「가지」 앞에 쓰는 한글 수사. 99까지 쓴다.
  const count = n => n === 20 ? "스무"
    : ["", "열", "스물", "서른", "마흔", "쉰", "예순", "일흔", "여든", "아흔"][Math.floor(n / 10)]
    + ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉"][n % 10];

  const cards = [card(), card(), card()];
  lead.append(...cards);
  rest.append(...Array.from({ length: 15 }, () => make("li", row())));
  section.ariaBusy = "true";

  const draw = ({ apps }) => {
    const shown = apps.filter(app => !app.sites || app.sites.includes("hossam.kr"));
    const featured = shown.filter(app => app.featured).slice(0, cards.length);
    const others = shown.filter(app => !featured.includes(app));
    cards.forEach((link, i) => {
      const app = featured[i];
      if (!app) return link.remove();
      fill(link, app);
      if (https(app.screen)) link.querySelector("img").src = app.screen;
    });
    rest.replaceChildren(...others.map(app => make("li", fill(row(), app))));
    document.querySelectorAll("[data-count]").forEach(el => {
      el.textContent = el.dataset.count.replace("#", count(shown.length));
    });
  };
  const fail = error => {
    console.error(error);
    lead.remove();
    rest.remove();
    // 자바스크립트가 꺼졌을 때와 같은 안내를 쓴다.
    const notice = section.querySelector("noscript");
    notice.insertAdjacentHTML("afterend", notice.textContent);
  };

  // 휴대폰에서는 목록이 들어오며 앱 화면의 높이가 달라진다. 이미 그 아래를 보고 있으면 늘거나 준 만큼 스크롤을 옮겨
  // 보던 자리를 지킨다. Safari에는 이 일을 하는 overflow-anchor가 없으므로 직접 하고, 다른 브라우저와 겹치지 않게 잠시 끈다.
  const steady = change => value => {
    const root = document.documentElement, below = section.nextElementSibling;
    const top = below.getBoundingClientRect().top;
    if (top > innerHeight / 2) return change(value);
    root.style.overflowAnchor = "none";
    change(value);
    const moved = below.getBoundingClientRect().top - top;
    if (moved) scrollBy({ top: moved, behavior: "instant" });
    requestAnimationFrame(() => { root.style.overflowAnchor = ""; });
  };

  fetch("apps.json", { cache: "no-cache", signal: AbortSignal.timeout(10000) })
    .then(res => {
      if (!res.ok) throw new Error(`apps.json ${res.status}`);
      return res.json();
    })
    .then(steady(draw))
    .catch(steady(fail))
    .finally(() => { section.ariaBusy = null; });
})();
