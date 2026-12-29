// 스킬 목록을 분류별로 가려 보여 준다. 카드는 HTML에 있으므로 이 코드가 없어도 모두 보인다.
(() => {
  const cards = document.querySelectorAll(".cards > li");
  choose(document.querySelector(".sort"), group => {
    cards.forEach(card => { card.hidden = group !== "" && card.dataset.group !== group; });
  });
})();
