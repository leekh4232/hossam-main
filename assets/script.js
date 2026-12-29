// 지금 화면을 메뉴와 옆 막대에 표시한다. 터치와 키보드로 화면을 넘기는 일은 CSS scroll snap이 맡고,
// 휠과 트랙패드는 여기서 한 동작에 한 화면씩 넘긴다.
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
  const aim = dir => {
    const to = (goal ?? current) + dir;
    if (!screens[to]) return;
    goal = to;
    settle();
    return screens[to];
  };
  const go = dir => e => {
    // 링크의 기본 이동은 화살표에서 초점을 빼앗아 다음 키 입력이 사라지므로 직접 옮긴다.
    e.preventDefault();
    const screen = aim(dir);
    if (!screen) return;
    history.pushState(null, "", "#" + screen.id);
    screen.scrollIntoView();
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
  // 휠로 넘길 때는 넘어가는 동안만 scroll snap을 끄고 직접 옮긴다. 켜 두면 Safari가 손가락을 떼는 순간
  // 가까운 화면으로 되돌린다. 도중에 누르거나 키를 치면 바로 도착시켜 다음 이동과 겹치지 않게 한다.
  const root = document.documentElement;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const jump = top => scrollTo({ top, behavior: "instant" });
  let frame = 0, target;
  const land = () => {
    stop();
    if (!frame) return;
    cancelAnimationFrame(frame);
    frame = 0;
    jump(target);
    root.style.scrollSnapType = "";
  };
  const glide = (screen, dir) => {
    stop();
    cancelAnimationFrame(frame);
    const from = scrollY, begin = performance.now();
    const { top, bottom } = screen.getBoundingClientRect();
    const head = top - bar.offsetHeight;
    // 창보다 긴 화면으로 되돌아갈 때는 보던 순서대로 그 화면의 끝에 닿는다.
    target = Math.floor(from + (dir < 0 ? Math.max(head, bottom - innerHeight) : head));
    root.style.scrollSnapType = "none";
    const draw = now => {
      const left = 1 - Math.max(0, now - begin) / 600;
      if (left <= 0 || still.matches) return land();
      jump(target + (from - target) * left ** 3);
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
  };
  // 창보다 긴 화면(앱, 스킬) 안에서는 끝에 닿을 때까지 휠이 미는 만큼 부드럽게 따라간다.
  let sliding = 0, end;
  const stop = () => {
    cancelAnimationFrame(sliding);
    sliding = 0;
  };
  const slide = by => {
    if (sliding) {
      end += by;
      return;
    }
    let spot = scrollY;
    end = spot + by;
    const draw = () => {
      spot += (end - spot) * .3;
      const near = still.matches || Math.abs(end - spot) < 1;
      jump(near ? end : spot);
      sliding = near ? 0 : requestAnimationFrame(draw);
    };
    sliding = requestAnimationFrame(draw);
  };
  addEventListener("click", land, true);
  addEventListener("keydown", land, true);

  // 휠을 브라우저에 맡기면 관성으로 미는 힘과 scroll snap이 당기는 힘이 다투어 화면이 떨린다.
  // 그래서 기본 스크롤을 막고, 한 동작이 시작될 때 한 번만 넘긴 뒤 이어지는 관성은 버린다.
  // 새 동작은 입력이 끊겼다 오거나, 방향이 바뀌거나, 잦아들던 세기가 다시 커질 때 시작된다.
  let way = 0, last = -Infinity, turned = -Infinity;
  let moved, against, inner, done, pace, peak, low;
  // 화면이 창보다 길 때 그 방향으로 남은 거리. 24px까지는 아래 여백이라 넘친 것으로 보지 않는다.
  const room = dir => {
    const { top, bottom } = screens[current].getBoundingClientRect();
    const coming = sliding ? (end - scrollY) * dir : 0; // 아직 따라가는 중인 거리
    return Math.max(0, (dir > 0 ? bottom - innerHeight : bar.offsetHeight - top) - coming);
  };
  addEventListener("wheel", e => {
    if (!paged.matches || e.ctrlKey || !e.cancelable) return;
    const gap = e.timeStamp - last;
    // 옆으로 미는 동작은 브라우저의 뒤로 가기에 맡긴다.
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && gap > 200) return;
    e.preventDefault();
    const delta = e.deltaMode ? e.deltaY * 40 : e.deltaY;
    const dir = Math.sign(delta), size = Math.abs(delta);
    if (!dir) return;
    last = e.timeStamp;

    // 손가락을 뗄 때 반대쪽으로 조금 튀는 값은 방향 전환이 아니다.
    against = dir === way ? 0 : against + size;
    const paused = gap > (size >= 50 ? 80 : 200); // 마우스 휠은 한 칸이 크고 간격이 짧다
    const back = dir !== way && against >= 12;
    if (!paused && !back && dir !== way) return;
    const cut = paused || back;
    pace = cut ? size : pace * .7 + size * .3; // 들쭉날쭉한 관성 값을 고른 세기
    if (cut || (pace > low * 2 + 4 && last - turned >= 300)) {
      way = dir;
      moved = against = 0;
      done = !back && last - turned < 300; // 휠을 빠르게 굴려도 화면을 건너뛰지 않는다
      inner = !frame && room(dir) > 24;
      peak = low = pace;
    }
    if (pace >= peak) peak = low = pace;
    else low = Math.min(low, pace);

    if (inner) {
      const left = room(dir);
      if (left) slide(dir * Math.min(size, left));
      if (size >= left) turned = last; // 빠르게 굴리다 끝에 닿은 힘으로 다음 화면까지 넘어가지 않게 한다
    } else if (!done && (moved += size) >= 12) {
      done = true;
      turned = last;
      if (!frame) goal = null; // 메뉴나 키로 옮긴 뒤 남은 예전 목적지는 쓰지 않는다
      const screen = aim(dir);
      if (screen) glide(screen, dir);
    }
  }, { passive: false });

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

  const turn = entries => entries.forEach(({ target, intersectionRect, isIntersecting, boundingClientRect, rootBounds }) => {
    const parts = target.querySelectorAll("[data-step]");
    // 창보다 긴 화면은 제 높이의 3할이 한꺼번에 보이지 않을 수 있어 창 높이로도 잰다.
    if (intersectionRect.height >= .3 * Math.min(boundingClientRect.height, rootBounds.height)) parts.forEach(el => el.classList.add("on"));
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
      ? new IntersectionObserver(turn, { threshold: [0, .02, .05, .1, .15, .2, .25, .3] })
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
