import { compose, type Pose } from "./journey";
// Texture poses captured from the actual models keep the story visible while WebGL loads,
// when a context is lost or when the GPU is unavailable. Width is normalized to 512px.
export function posters(main: HTMLElement) {
  const guide = main.querySelector<SVGGElement>(
    "#navigator .mapart svg>g:last-child",
  )!;
  const still = main.querySelector<HTMLElement>(".standing img")!;
  const imgs = Object.fromEntries(
    Array.from(
      main.querySelectorAll<HTMLImageElement>("[data-pose]"),
      (img) => [img.dataset.pose!, img],
    ),
  );
  return (scene: ReturnType<typeof compose>, width: number, height: number) => {
    function paint(
      id: string,
      [u, v, d, , , , rz]: Pose,
      alpha: number,
      size: number,
      angle: number,
      aspect = 1,
    ) {
      const style = imgs[id].style;
      if (d < 1 || alpha < 0.001) {
        style.visibility = "hidden";
        return;
      }
      style.visibility = "visible";
      style.opacity = String(alpha);
      style.transform =
        "translate3d(" +
        u * width +
        "px," +
        v * height +
        "px,0) translate(-50%,-50%) rotate(" +
        (angle - rz) +
        "rad) scale(" +
        (size * d * aspect) / 512 +
        "," +
        (size * d) / 512 +
        ")";
    }
    const { clock, person, city, skyline, phone, compass } = scene;
    still.style.transform =
      "translate3d(" +
      (person.x * width - 620) +
      "px," +
      (person.y * height - 936) +
      "px,0) scale(" +
      person.base +
      ")";
    still.style.opacity = String(person.alpha);
    paint("watch", clock, Math.min(1, person.zoom * 7), 1.03, 0);
    guide.style.opacity = String(1 - skyline);
    paint("city", city, skyline, 1, 0.08);
    paint(
      "phone",
      phone,
      1,
      0.59,
      0.17,
      0.25 + 0.75 * Math.abs(Math.cos(phone[5])),
    );
    paint("compass", compass, 1, 1, -0.46);
  };
}
