// 앱 카드 페이지(apps/)를 apps.json으로 그린다. 첫 페이지의 앱 화면과 달리 모든 앱을 보여 준다.
(() => {
  const main = document.querySelector("main");
  listApps(main, "../apps.json", {
    pinned: { studio: main.querySelector(".studio .cards"), mallang: main.querySelector(".mallang .cards") },
    heading: "h3",
    drawn: n => { main.querySelector("[data-count]").textContent = `앱 ${n}개를`; },
  });
})();
