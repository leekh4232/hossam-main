// 앱 화면을 apps.json으로 그린다.
(() => {
  const section = document.querySelector("#apps");
  const lead = section.querySelector(".lead"), rest = section.querySelector(".rest");

  const https = url => /^https:\/\//i.test(url);
  const fill = (link, app) => {
    const [name, note] = [...link.children].slice(-2);
    name.textContent = app.name.replace(/^Hossam /, "");
    note.textContent = app.tagline + (app.status ? ` (${app.status})` : "");
    if (https(app.url)) link.href = app.url;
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
  const fail = () => {
    lead.remove();
    rest.remove();
    // 자바스크립트가 꺼졌을 때와 같은 안내를 쓴다.
    const notice = section.querySelector("noscript");
    notice.insertAdjacentHTML("afterend", notice.textContent);
  };

  load(section, "apps.json", draw, fail);
})();
