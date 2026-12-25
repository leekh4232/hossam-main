// 유튜브 화면의 최신 영상을 videos.json으로 그린다.
(() => {
  const section = document.querySelector("#videos");
  const clips = section.querySelector(".clips");

  const cards = Array.from({ length: 4 }, () => {
    const link = make("a", picture(480, 360), make("h3", "\u00a0"), make("time", "\u00a0"));
    link.dataset.step = "";
    return link;
  });
  clips.append(...cards);

  const draw = ({ videos }) => {
    const shown = videos.filter(video => /^[A-Za-z0-9_-]{11}$/.test(video.id));
    if (!shown.length) throw new Error("videos.json에 보일 영상이 없음");
    cards.forEach((link, i) => {
      const video = shown[i];
      if (!video) return link.remove();
      const [img, title, time] = link.children;
      const day = video.published.slice(0, 10);
      link.href = `https://www.youtube.com/watch?v=${video.id}`;
      img.src = `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;
      title.textContent = video.title;
      time.dateTime = day;
      time.textContent = day.replaceAll("-", ". ");
    });
  };
  // 왼쪽의 채널 소개와 링크는 그대로 남는다.
  const fail = () => clips.remove();

  load(section, "videos.json", draw, fail);
})();
