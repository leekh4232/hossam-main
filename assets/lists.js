// 목록을 그리는 코드(apps.js, videos.js, app-cards.js, skills.js)가 함께 쓰는 도구. videos.js는 script.js가 화면 넘기기 효과를 붙일 요소를 찾기 전에 빈 칸부터 만들어,
// 목록이 늦게 와도 효과와 화면 높이가 그대로이게 한다. 그래서 index.html에서 이 파일, 목록 파일들, script.js 순서로 부른다.
const { make, picture, load, choose, fold, listApps } = (() => {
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
  // 주소의 #으로 들어와 아직 아무것도 하지 않았으면, 옮겨 가는 중일 수 있으므로 그 화면으로 다시 맞춘다.
  let used = false;
  ["wheel", "touchstart", "pointerdown", "keydown"].forEach(type =>
    addEventListener(type, () => { used = true; }, { once: true, passive: true }));
  const steady = (section, change) => value => {
    const goal = !used && location.hash && document.getElementById(location.hash.slice(1));
    if (goal) {
      change(value);
      goal.scrollIntoView({ behavior: "instant" });
      return;
    }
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

  // 앱의 정렬 규칙.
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
  const orders = { updated: byDate("updated"), released: byDate("released"), name: byName };

  // 하나만 눌린 상태로 두는 단추 묶음을 보이고, 누르면 그 단추의 값으로 pick을 부른다.
  const choose = (bar, pick) => {
    const buttons = bar.querySelectorAll("button");
    buttons.forEach(button => button.addEventListener("click", () => {
      buttons.forEach(other => other.setAttribute("aria-pressed", other === button));
      pick(button.value);
    }));
    bar.hidden = false;
  };

  // 휴대폰에서 앞의 카드만 보이고 단추로 나머지를 펼친다. 가리는 개수와 너비는 style.css의 .folded에 있다.
  const fold = grid => {
    const button = make("button", "더 보기");
    button.type = "button";
    button.className = "unfold";
    button.addEventListener("click", () => {
      const next = [...grid.children].find(item => !item.hidden && !item.offsetParent);
      grid.classList.remove("folded");
      next?.querySelector("a").focus({ preventScroll: true }); // 단추가 사라져도 키보드 위치를 잃지 않게 한다
    });
    grid.classList.add("folded");
    grid.after(button);
  };

  const text = (tag, className, ...kids) => Object.assign(make(tag, ...kids), { className });
  const day = (label, date) => {
    if (!date) return [];
    const time = make("time", date.replaceAll("-", "."));
    time.dateTime = date;
    return [make("span", `${label} `, time)];
  };
  const appCard = (app, heading) => {
    const img = picture(1600, 840);
    if (https(app.image)) img.src = app.image;
    const link = text("a", "card", img, text("div", "text",
      make(heading, app.name),
      text("p", "sub", app.tagline + (app.status ? ` (${app.status})` : "")),
      make("p", app.summary),
      text("p", "meta", make("span", app.platforms.join(", ")), ...(app.ai ? [make("span", `AI 연동: ${app.ai}`)] : [])),
      text("p", "dates", ...day("출시", app.released), ...day("수정", app.updated))));
    link.href = app.url;
    return make("li", link);
  };
  // pinned는 apps.json의 표시 이름(studio, mallang)과 그 앱을 넣을 칸의 짝이다. 표시한 앱은 적은 순서대로 그 칸에,
  // 나머지는 section의 .others 칸에 정렬해 채운다.
  // keep으로 보일 앱을 고르고, 다 그리면 전체 앱 수와 나머지 앱 수로 drawn을 부른다.
  const listApps = (section, file, { pinned, heading, keep = () => true, drawn }) => {
    const grid = section.querySelector(".others"), sort = section.querySelector(".sort");
    let cards = [], order = orders.updated;

    // 카드는 한 번만 만들고 자리만 옮긴다. 다시 만들면 받아 둔 그림이 깜박인다.
    const show = () => grid.append(...cards.sort((a, b) => order(a.app, b.app)).map(({ item }) => item));
    const draw = ({ apps }) => {
      const shown = apps.filter(app => https(app.url) && keep(app)).map(app => ({ app, item: appCard(app, heading) }));
      if (!shown.length) throw new Error("apps.json에 보일 앱이 없음");
      const marks = Object.keys(pinned);
      cards = shown.filter(({ app }) => !marks.some(mark => app[mark]));
      marks.forEach(mark => pinned[mark].append(...shown.filter(({ app }) => app[mark]).map(({ item }) => item)));
      show();
      drawn(shown.length, cards.length);
    };
    const fail = () => {
      sort.hidden = true;
      // 자바스크립트가 꺼졌을 때와 같은 안내를 쓴다.
      [...Object.values(pinned), grid].forEach(list => { list.outerHTML = list.parentElement.querySelector("noscript").textContent; });
    };

    choose(sort, key => {
      order = orders[key];
      show();
    });
    load(section, file, draw, fail);
  };
  return { make, picture, load, choose, fold, listApps };
})();
