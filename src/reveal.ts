// Each milestone belongs to a real first-screen dependency. The hand eases between completed milestones.
export function reveal() {
  const loader = document.querySelector<HTMLElement>("#loader")!;
  const count = document.getElementById("count")!;
  const hand = document.getElementById("hand")!;
  const root = document.documentElement;
  let completed = 12,
    value = 0;
  const photo = new Image();
  photo.src = "/studio.webp";
  const step = (p: Promise<unknown>, weight: number) => {
    p.then(
      () => (completed += weight),
      () => (completed += weight),
    );
  };
  step(document.fonts.load("400 120px Anton"), 22);
  step(document.fonts.load("500 14px Plex"), 10);
  step(photo.decode(), 38);
  step(import("./motion"), 10);
  step(import("./Scene"), 8);
  let last = performance.now();
  function tick(now: number) {
    if (loader.hidden) return;
    const dt = Math.min(50, now - last);
    last = now;
    value = Math.min(completed, value + dt * 0.154);
    count.textContent = String(Math.floor(value)).padStart(2, "0");
    hand.style.transform = "rotate(" + value * 3.6 + "deg)";
    if (value < 100) {
      requestAnimationFrame(tick);
      return;
    }
    root.classList.remove("boot");
    root.classList.add("arriving");
    const animation = loader.animate(
      [{ clipPath: "inset(0 0 0% 0)" }, { clipPath: "inset(0 0 100% 0)" }],
      {
        duration: 540,
        delay: 85,
        easing: "cubic-bezier(.72,0,.19,1)",
        fill: "forwards",
      },
    );
    animation.onfinish = () => {
      loader.hidden = true;
    };
    setTimeout(() => root.classList.remove("arriving"), 1600);
  }
  requestAnimationFrame(tick);
}
