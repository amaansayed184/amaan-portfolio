// One unit is one desktop viewport of travel. The layout contracts proportionally on touch screens.
export const beats = { work: 3.6, navigator: 6, gallery: 8.6 };
export const frame = {
  time: 0,
  galleryY: 0,
  mobile: false,
  artWidth: 640,
  artX: 0.695,
  artY: 0.5,
  draw: undefined as undefined | (() => void),
  jump: undefined as
    undefined | ((target: HTMLElement, instant?: boolean) => void),
};
export const homescreen = () =>
  window.matchMedia("(max-width:820px), (max-aspect-ratio:1/1)").matches &&
  !window.matchMedia("(max-height:590px) and (min-aspect-ratio:1/1)").matches;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
export const mix = (x: number, y: number, t: number) => x + (y - x) * t;

export type Pose = [
  x: number,
  y: number,
  size: number,
  diameter: number,
  rx: number,
  ry: number,
  rz: number,
];
// Return the same normalized poses to both the live canvas and the lightweight renderer.
export function compose(W: number, h: number) {
  const mobile = frame.mobile;
  const t = frame.time;
  const at = (start: number, end: number) =>
    smooth((t - start) / (end - start));
  const ax = frame.artX,
    ay = frame.artY;
  const raise = at(0.015, 0.59),
    zoom = at(0.18, 0.99),
    opening = at(0.74, 1.48),
    turns = at(1.26, 2.58);
  const cx = mobile ? 0.5 : 0.695,
    cy = mobile ? 0.578 : 0.532;
  const rim = Math.min(
    W * (mobile ? 0.42 : 0.241),
    h * (mobile ? 0.288 : 0.377),
  );
  // All plans (live mesh and no-GPU poster) share the calibrated wrist coordinates.
  const scale = mobile
    ? Math.max(
        (0.69 * h) / 1448,
        Math.min((0.78 * h) / 1448, (1.05 * W) / 1086),
      )
    : Math.min((0.92 * h) / 1448, (0.56 * W) / 1086);
  const center = 0.526;
  const compact = mobile && W <= 600 && W / h >= 0.48;
  const topMargin = mobile
    ? Math.max((compact ? 0.39 : 0.292) * h, h - 1447 * scale)
    : Math.max(0.248 * h, h - 1447 * scale);
  const originX = center * W + 77 * scale;
  const originY = topMargin + 936 * scale;
  const move = at(0, 1);
  const wX = mix(originX / W, cx, move),
    wY = mix(originY / h, cy, move);
  const base = scale * Math.pow(4.7, move);
  const person = {
    x: wX,
    y: wY,
    base,
    raise,
    alpha: 1 - at(0.47, 0.805),
    zoom: move,
  };
  const depart = at(2.41, 3.18);
  const size = mix(
    mix(101 * base, 1.55 * rim, at(0.38, 0.96)),
    0.5 * rim,
    opening,
  );
  const clock: Pose = [
    mix(wX, ax, depart),
    mix(wY, ay, depart),
    size * (1 - depart),
    0.042,
    -0.12 + 0.32 * raise - 0.2 * opening,
    -0.36 + 0.69 * move - 0.33 * opening - depart * 1.55,
    1.07 * (1 - zoom) - 0.35 * depart,
  ];
  const disk = { x: cx * W, y: cy * h, rim, opening, turns, depart };
  // City, phone and compass share the same center. The phone and compass
  // travel together until the dial peels out of the screen toward the gallery.
  const skyline = at(5.61, 6.18) * (1 - at(6.51, 7.08));
  const tilt = at(5.55, 6.41);
  const boardWidth = frame.artWidth;
  const city: Pose = [
    ax,
    ay,
    boardWidth * 0.9,
    0.15,
    -1.025 + 0.47 * tilt,
    0,
    0.21 - 0.13 * tilt,
  ];

  const rise = at(6.56, 7.19),
    turn = at(7.17, 7.84);
  const fromY = ay + 0.09 * (1 - rise);
  const phone: Pose = [
    ax,
    fromY,
    Math.min(W * 0.39, h * (mobile ? 0.345 : 0.57)) *
      rise *
      (1 - at(7.33, 7.79)),
    0.154,
    0.8 - 0.64 * rise,
    -1.5 + 1.16 * rise + 1.87 * turn,
    -0.25 + 0.42 * rise - 0.47 * turn,
  ];
  const sail = at(7.57, 8.57);
  const leaving = smooth(frame.galleryY / 0.45);
  const top = mobile ? 0.194 : 0.225;
  const toX = mobile ? 0.85 : 0.84;
  const compassSize = Math.min(W * (mobile ? 0.154 : 0.126), h * 0.188);
  const compass: Pose = [
    mix(ax, toX, sail) + (mobile ? 0.12 : -0.092) * Math.sin(Math.PI * sail),
    mix(ay, top, sail) -
      Math.max(0, frame.galleryY) +
      0.022 * Math.sin(sail * Math.PI),
    compassSize *
      at(7.32, 7.75) *
      (1 + 1.17 * (at(7.4, 7.87) - at(7.91, 8.53))) *
      (1 - leaving),
    0.048,
    0.35 - 0.38 * sail,
    -1.25 + 1.42 * turn,
    -2.1 + turn * 1.35 + sail * 0.97 + leaving * 0.58,
  ];

  return { clock, person, disk, phone, compass, city, skyline };
}
