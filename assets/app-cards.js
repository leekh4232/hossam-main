// 앱 카드 페이지(apps/)를 apps.json으로 그린다. 첫 페이지의 앱 화면과 달리 모든 앱을 보여 준다.
(() => {
  const main = document.querySelector("main"), grid = main.querySelector(".cards"), sort = main.querySelector(".sort");
  let cards = [], order = orders.updated;

  const text = (tag, className, ...kids) => Object.assign(make(tag, ...kids), { className });
  const day = (label, date) => {
    if (!date) return [];
    const time = make("time", date.replaceAll("-", "."));
    time.dateTime = date;
    return [make("span", `${label} `, time)];
  };
  const card = app => {
    const img = picture(1600, 840);
    if (https(app.image)) img.src = app.image;
    const link = text("a", "card", img, text("div", "text",
      make("h2", app.name),
      text("p", "sub", tagline(app)),
      make("p", app.summary),
      text("p", "meta", make("span", app.platforms.join(", ")), ...(app.ai ? [make("span", `AI 연동: ${app.ai}`)] : [])),
      text("p", "dates", ...day("출시", app.released), ...day("수정", app.updated))));
    link.href = app.url;
    return make("li", link);
  };

  // 카드는 한 번만 만들고 자리만 옮긴다. 다시 만들면 받아 둔 그림이 깜박인다.
  const show = () => grid.append(...cards.sort((a, b) => order(a.app, b.app)).map(({ item }) => item));
  const draw = data => {
    cards = data.apps.filter(app => https(app.url)).map(app => ({ app, item: card(app) }));
    if (!cards.length) throw new Error("apps.json에 보일 앱이 없음");
    show();
    main.querySelector("[data-count]").textContent = `앱 ${cards.length}개를`;
  };
  const fail = () => {
    sort.hidden = true;
    grid.outerHTML = main.querySelector("noscript").textContent;
  };

  choose(sort, key => {
    order = orders[key];
    show();
  });
  load(main, "../apps.json", draw, fail);
})();
