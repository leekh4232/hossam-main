// 스킬 목록을 분류별로 가려 보여 준다. 카드는 HTML에 있으므로 이 코드가 없어도 모두 보인다.
(() => {
  // 첫 페이지에는 앱 카드도 있으므로 스킬 화면 안에서만 찾는다.
  const home = document.querySelector("#skills"), section = home ?? document;
  if (home) fold(home.querySelector(".cards"));
  const cards = section.querySelectorAll(".cards > li");
  choose(section.querySelector(".sort"), group => {
    cards.forEach(card => { card.hidden = group !== "" && card.dataset.group !== group; });
  });
})();
