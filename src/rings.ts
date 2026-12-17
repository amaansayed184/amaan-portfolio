import { compose, frame, mix, smooth } from "./journey";

// The badges have fixed-size type while the pitch circle changes diameter.
// Animate absolute points to let the markers unspool into two straight rows.
export function ringMotion(main: HTMLElement) {
  const collection = main.querySelector<HTMLElement>(".assembly")!;
  collection.inert = true;
  const plate = main.querySelector<HTMLElement>(".turntable")!;
  const hand = main.querySelector<SVGPathElement>(".filament path")!;
  const badges = Array.from(
    main.querySelectorAll<HTMLElement>(".jewel"),
    (el) => ({ el, label: el.querySelector("b")! }),
  );
  let size = 0,
    hidden = false;
  const locate = (x: number, y: number, s: number) =>
    "translate3d(" +
    x.toFixed(2) +
    "px," +
    y.toFixed(2) +
    "px,0) translate(-50%,-50%) scale(" +
    s.toFixed(4) +
    ")";
  return (
    { disk, clock }: ReturnType<typeof compose>,
    w: number,
    h: number,
  ) => {
    const { time: t, artWidth: width, artX, artY } = frame;
    if ((t < 0.72 || t > 6.93) && hidden) return;
    hidden = t < 0.72 || t > 6.93;
    const outside = t < 1.45 || t > 2.43;
    if (collection.inert !== outside) collection.inert = outside;
    const { x, y, rim: r, opening, turns, depart } = disk;
    const at = (a: number, b: number) => smooth((t - a) / (b - a));
    const ax = artX * w,
      ay = artY * h;
    const targetY = ay + width * 0.3125 + Math.min(0.047 * h, 0.094 * width);
    if (size !== r) {
      plate.style.width = r * 2.3 + "px";
      size = r;
    }
    const rot = -0.35 + 1.12 * turns;
    plate.style.transform =
      locate(x, y, (0.47 + 0.53 * opening) * (1 - depart * 0.3)) +
      " rotate(" +
      rot +
      "rad)";
    plate.style.opacity = String(opening * (1 - depart));
    badges.forEach(({ el, label }, i) => {
      const inside = i >= 12,
        groupB = i >= 7 && !inside;
      const n = inside ? i - 12 : i;
      const delay = n * (inside ? 0.035 : 0.019);
      const appear = at(0.755 + delay, 1.32 + delay);
      const theta =
        (Math.PI * 2 * n) / (inside ? 6 : 12) + (inside ? -1.2 : 1) * rot;
      const radius = r * (inside ? 0.548 : 0.915) * (0.29 + 0.71 * appear);
      const sx = x + Math.sin(theta) * radius,
        sy = y - Math.cos(theta) * radius;
      const k = groupB ? i - 7 : i;
      const dock = at(2.39 + k * 0.04, 3.21 + k * 0.04);
      const launch = groupB ? at(5.16 + k * 0.045, 5.89 + k * 0.045) : dock;
      const dissolve = groupB
        ? at(6.45 + k * 0.035, 6.78 + k * 0.035)
        : at(4.26 + k * 0.02, 4.53 + k * 0.02);
      const retract = groupB ? dock - launch : 0;
      const offset =
        (k - (groupB ? 2 : 3)) * Math.min(width / (groupB ? 6 : 8), 69);
      const bx = mix(sx, ax + offset * launch, dock),
        by = mix(sy, targetY, dock) - width * 0.317 * (dissolve + retract);
      const scale = inside
        ? appear * (1 - depart)
        : appear * (1 - 0.19 * dock - 0.81 * dissolve - 0.81 * retract);
      el.style.opacity = String(
        inside
          ? appear * (1 - depart)
          : appear * (1 - retract) * (1 - dissolve),
      );
      el.style.transform = locate(bx, by, Math.max(0.001, scale));
      label.style.opacity = String(at(1.31, 1.54) * (1 - at(2.39, 2.58)));
    });
    // Continue the moving seconds hand beyond the bezel and fold it under the case study.
    const angle = 0.52 + 5.5 * t - clock[6];
    const ex = Math.sin(angle) * r,
      ey = -Math.cos(angle) * r;
    const a = at(2.47, 3.5),
      line = at(4.2, 4.56);
    const bx = mix(x + ex * 0.21, ax - width * 0.466 * (1 - line), a),
      by = mix(y + ey * 0.21, targetY, a);
    const tx = mix(x + ex * 1.08, ax + width * 0.466 * (1 - line), a),
      ty = mix(y + ey * 1.08, targetY, a);
    hand.setAttribute("d", "M" + bx + " " + by + "L" + tx + " " + ty);
    hand.style.opacity = String(at(1.1, 1.49) * (1 - line));
  };
}
