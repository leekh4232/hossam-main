// 단추는 스크립트가 있을 때만 보인다. 스크립트가 없어도 두 그림은 끝난 모습으로 남는다.
const calm = matchMedia("(prefers-reduced-motion: reduce)");

const stage = document.getElementById("stage");
const replay = document.getElementById("replay");
replay.hidden = false;
replay.addEventListener("click", () => {
  stage.classList.remove("play");
  void stage.offsetWidth; // 화면을 다시 계산하게 해야 애니메이션이 처음부터 돈다
  stage.classList.add("play");
});
// 끝나면 고정된 그림으로 둔다. 남겨 두면 창 너비가 바뀔 때 케이블만 다시 움직일 수 있다
stage.addEventListener("animationend", (event) => {
  if (event.animationName === "arrive") stage.classList.remove("play");
});

const cut = document.getElementById("cut");
const text = document.getElementById("job-text");
const button = document.getElementById("job-button");
button.hidden = false;
button.addEventListener("click", () => (cut.dataset.state === "cut" ? resend() : unplug()));

function show(state, sent, message, label) {
  cut.dataset.state = state;
  cut.style.setProperty("--sent", sent);
  text.textContent = message;
  button.textContent = label;
}

function unplug() {
  show("cut", 0.92, "1.84GB에서 끊김, 맥에 남김", "다시 꽂고 이어서 보내기");
}

function finish() {
  show("done", 1, "2GB 저장됨, 원본과 같음", "케이블 다시 뽑아 보기");
  button.disabled = false;
}

// 앱은 끊긴 지점이 아니라 파일의 처음부터 다시 보낸다
function resend() {
  if (calm.matches) return finish();
  show("sending", 0, "처음부터 다시 보내는 중", "보내는 중");
  button.disabled = true;
  const start = performance.now() + 600; // 케이블이 꽂히는 시간
  requestAnimationFrame(function step(now) {
    const sent = Math.min(1, Math.max(0, (now - start) / 2400));
    if (sent === 1) return finish();
    cut.style.setProperty("--sent", sent);
    requestAnimationFrame(step);
  });
}
