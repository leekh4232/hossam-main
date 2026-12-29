// 앱 화면을 apps.json으로 그린다.
(() => {
  const section = document.querySelector("#apps");
  const lead = section.querySelector(".lead"), rest = section.querySelector(".rest");
  const sort = section.querySelector(".sort");

  const fill = (link, app) => {
    const [name, note] = [...link.children].slice(-2);
    name.textContent = app.name.replace(/^Hossam /, "");
    note.textContent = tagline(app);
    link.href = app.url;
    return link;
  };
  const card = () => {
    const link = make("a", picture(800, 420), make("h3", "\u00a0"), make("p", "\u00a0"));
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

  let shown = [], order = orders.updated;

  // 큰 카드는 다시 만들지 않고 내용만 바꾼다. 새로 만들면 script.js가 붙인 등장 표시(.on)가 없어 보이지 않는다.
  const show = () => {
    shown.sort(order);
    cards.forEach((link, i) => {
      const app = shown[i], old = link.querySelector("img"), img = picture(800, 420);
      fill(link, app);
      img.src = [app.screen, app.image].find(https) ?? img.src;
      // 그림을 통째로 갈아, 새 그림을 받는 동안 앞 앱의 그림이 남지 않게 한다.
      if (img.src !== old.src) old.replaceWith(img);
    });
    rest.replaceChildren(...shown.slice(cards.length).map(app => make("li", fill(row(), app))));
  };
  const draw = ({ apps }) => {
    shown = apps.filter(app => https(app.url) && (!app.sites || app.sites.includes("hossam.kr")));
    if (!shown.length) throw new Error("apps.json에 보일 앱이 없음");
    cards.splice(shown.length).forEach(link => link.remove());
    show();
    document.querySelectorAll("[data-count]").forEach(el => {
      el.textContent = el.dataset.count.replace("#", count(shown.length));
    });
  };
  const fail = () => {
    sort.hidden = true;
    lead.remove();
    rest.remove();
    // 자바스크립트가 꺼졌을 때와 같은 안내를 쓴다.
    const notice = section.querySelector("noscript");
    notice.insertAdjacentHTML("afterend", notice.textContent);
  };

  choose(sort, key => {
    order = orders[key];
    if (shown.length) show();
  });

  load(section, "apps.json", draw, fail);
})();
