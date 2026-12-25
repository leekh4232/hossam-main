// 지금 화면을 메뉴와 옆 막대에 표시한다. 화면을 넘기는 일은 CSS scroll snap이 맡고,
// 휠 한 칸처럼 짧게 굴려 브라우저가 제자리로 되돌리는 때만 이웃 화면으로 이어 준다.
(() => {
  const screens = [...document.querySelectorAll(".screen")];
  const [prev, next] = document.querySelectorAll(".rail .step");
  const links = document.querySelectorAll(".rail li a, .links a, .menu nav a");
  const bar = document.querySelector(".bar");
  const here = document.querySelector(".here");
  let current = 0;

  const point = (step, screen) => {
    if (screen) step.href = "#" + screen.id;
    else step.removeAttribute("href");
  };
  const show = screen => {
    current = screens.indexOf(screen);
    links.forEach(a => {
      if (a.hash === "#" + screen.id) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    bar.classList.toggle("dark", screen.matches(".dark"));
    bar.style.setProperty("--paper", getComputedStyle(screen).getPropertyValue("--bg"));
    here.textContent = document.querySelector(".links [aria-current]")?.textContent ?? "";
    point(prev, screens[current - 1]);
    point(next, screens[current + 1]);
  };

  // 연달아 누르면 아직 넘어가는 중이어도 마지막 목적지에서 한 화면씩 더 간다. 스크롤이 멈추면 목적지를 지운다.
  let goal = null, idle;
  const settle = () => {
    clearTimeout(idle);
    idle = setTimeout(() => { goal = null; }, 150);
  };
  const go = dir => e => {
    // 링크의 기본 이동은 화살표에서 초점을 빼앗아 다음 키 입력이 사라지므로 직접 옮긴다.
    e.preventDefault();
    const to = (goal ?? current) + dir;
    if (!screens[to]) return;
    goal = to;
    settle();
    history.pushState(null, "", "#" + screens[to].id);
    screens[to].scrollIntoView();
  };
  prev.addEventListener("click", go(-1));
  next.addEventListener("click", go(1));
  addEventListener("scroll", settle, { passive: true });

  prev.hidden = next.hidden = false;
  // 화면 가운데 선에 걸친 구획이 지금 화면이다.
  const io = new IntersectionObserver(entries => {
    const now = entries.find(e => e.isIntersecting);
    if (now) show(now.target);
  }, { rootMargin: "-50% 0px" });
  screens.forEach(s => io.observe(s));

  const paged = matchMedia("(min-width: 1024px) and (min-height: 640px)");
  let timer, start, moved = 0;
  addEventListener("wheel", e => {
    if (!paged.matches || e.ctrlKey) return;
    if (!moved) start = current;
    moved += e.deltaMode ? e.deltaY * 40 : e.deltaY;
    clearTimeout(timer);
    timer = setTimeout(() => {
      const fits = screens[start].offsetHeight <= innerHeight;
      if (fits && current === start && Math.abs(moved) >= 50) screens[start + Math.sign(moved)]?.scrollIntoView();
      moved = 0;
    }, 100);
  }, { passive: true });

  // Safari는 scroll-snap-stop 때문에 Home과 End를 눌러도 한 화면만 가므로 직접 옮긴다.
  addEventListener("keydown", e => {
    if (!paged.matches || (e.key !== "Home" && e.key !== "End")) return;
    e.preventDefault();
    screens.at(e.key === "Home" ? 0 : -1).scrollIntoView();
  });

  // 안쪽 요소의 등장. 한 화면씩 넘길 때는 화면 단위로 나타나고, 완전히 벗어나면 되감아 다시 올 때 또 나타난다.
  // 이어서 스크롤되는 크기에서는 요소마다 한 번만 나타난다. 처음 보이는 화면은 깜빡이지 않게 그대로 둔다.
  const steps = [...document.querySelectorAll("[data-step]")];
  screens.forEach(s => s.querySelectorAll("[data-step]").forEach((el, i) => el.style.setProperty("--i", Math.min(i, 8))));
  steps.forEach(el => {
    const { top, bottom } = el.getBoundingClientRect();
    el.classList.toggle("on", top < innerHeight && bottom > 0);
  });
  document.documentElement.classList.add("steps");

  const turn = entries => entries.forEach(({ target, intersectionRatio, isIntersecting, boundingClientRect }) => {
    const parts = target.querySelectorAll("[data-step]");
    if (intersectionRatio >= .3) parts.forEach(el => el.classList.add("on"));
    else if (!isIntersecting) parts.forEach(el => {
      el.classList.remove("on");
      el.style.setProperty("--from", boundingClientRect.top < 0 ? -1 : 1); // 위로 되돌아가면 위쪽에서 들어온다
    });
  });
  const flow = (entries, io) => entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    target.classList.add("on");
    io.unobserve(target);
  });
  let watcher;
  const watch = () => {
    watcher?.disconnect();
    watcher = paged.matches
      ? new IntersectionObserver(turn, { threshold: [0, .3] })
      : new IntersectionObserver(flow, { rootMargin: "0px 0px -6% 0px" });
    (paged.matches ? screens : steps).forEach(el => watcher.observe(el));
  };
  paged.addEventListener("change", watch);
  watch();

  // 휴대폰 메뉴는 고르거나 바깥을 누르거나 Esc를 누르면 닫힌다.
  const menu = document.querySelector(".menu");
  menu.addEventListener("click", e => { if (e.target.closest("a")) menu.open = false; });
  // Safari는 링크나 단추가 아닌 곳을 두드리면 click을 보내지 않는다.
  document.addEventListener("pointerdown", e => { if (!menu.contains(e.target)) menu.open = false; });
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape" || !menu.open) return;
    menu.open = false;
    menu.querySelector("summary").focus();
  });
})();
