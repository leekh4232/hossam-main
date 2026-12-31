// 첫 페이지의 앱 화면을 apps.json으로 그린다.
(() => {
  // 「가지」 앞에 쓰는 한글 수사. 99까지 쓴다.
  const count = n => n === 20 ? "스무"
    : ["", "열", "스물", "서른", "마흔", "쉰", "예순", "일흔", "여든", "아흔"][Math.floor(n / 10)]
    + ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉"][n % 10];

  const section = document.querySelector("#apps");
  fold(section.querySelector(".others"));
  listApps(section, "apps.json", {
    pinned: { studio: document.querySelector("#studio .cards"), mallang: document.querySelector("#mallang .cards") },
    heading: "h3",
    keep: app => !app.sites || app.sites.includes("hossam.kr"),
    drawn: (all, others) => document.querySelectorAll("[data-count]").forEach(el => {
      el.textContent = el.dataset.count.replace("#", count(section.contains(el) ? others : all));
    }),
  });
})();
