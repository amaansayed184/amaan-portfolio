import { ringMotion } from "./rings";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { beats, frame, homescreen, compose } from "./journey";
import { posters } from "./poses";
gsap.registerPlugin(ScrollTrigger);
gsap.ticker.lagSmoothing(0);

// Scrub one playhead. Lenis handles wheel inertia; native touch and keyboard
// input use the same document coordinates without a second smoothing pass.
export function start(anchor?: string) {
  const main = document.querySelector("main.active") as HTMLElement;
  if (!main) return () => {};
  const gallery = document.getElementById("play")!;
  const art = main.querySelector<HTMLElement>("#navigator .art")!;
  const stage = main.querySelector<HTMLElement>("#navigator .stage")!;
  const rings = ringMotion(main);
  const paint = posters(main);
  let W = 0,
    H = 0,
    unit = 0;
  const mobile = () => frame.mobile;
  main.classList.add("directed");
  const measure = () => {
    W = stage.offsetWidth;
    H = stage.offsetHeight;
    unit = gallery.offsetTop / beats.gallery;
    frame.mobile = homescreen();
    frame.artWidth = art.offsetWidth;
    frame.artX = (art.offsetLeft + art.offsetWidth / 2) / stage.offsetWidth;
    frame.artY = (art.offsetTop + art.offsetHeight / 2) / stage.offsetHeight;
  };
  measure();
  const lenis = new Lenis({
    lerp: 0.105,
    smoothWheel: true,
    syncTouch: false,
    autoRaf: false,
    stopInertiaOnNavigate: true,
  });
  // Fragment navigation may have targeted the shorter prerendered layout.
  const section = anchor && document.getElementById(anchor);
  if (section) lenis.scrollTo(section.offsetTop, { immediate: true });
  // Reconcile a final browser focus adjustment after a page transition.
  const align = section
    ? requestAnimationFrame(() => {
        if (Math.abs(scrollY - section.offsetTop) > 1)
          lenis.scrollTo(section.offsetTop, { immediate: true, force: true });
      })
    : 0;
  const advance = (s: number) => lenis.raf(s * 1000);
  gsap.ticker.add(advance);
  lenis.on("scroll", ScrollTrigger.update);
  frame.jump = (target, instant = false) => {
    // Sync a native scroll that landed in the last frame of a previous jump.
    lenis.reset();
    if (instant) {
      lenis.scrollTo(target.offsetTop, { immediate: true, force: true });
      return;
    }
    if (target.classList.contains("mechanism")) {
      lenis.scrollTo(1.75 * unit, {
        duration: 1.32,
        easing: (t) => (1 - Math.cos(t * Math.PI)) / 2,
        onComplete: () => target.focus({ preventScroll: true }),
      });
      return;
    }
    lenis.scrollTo(target.offsetTop, {
      duration: Math.min(
        1.65,
        0.58 + (Math.abs(target.offsetTop - scrollY) / innerHeight) * 0.135,
      ),
      easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - 4 * (1 - t) ** 3),
    });
  };
  const ctx = gsap.context(() => {
    const movie = gsap.timeline({
      paused: true,
      defaults: { ease: "power2.inOut" },
    });
    const entrance = (selector: string, time: number, duration = 0.49) => {
      movie.fromTo(
        selector,
        {
          autoAlpha: 0,
          y: () => (mobile() ? 28 : 54),
          rotationX: -9,
          transformPerspective: 1050,
        },
        {
          autoAlpha: 1,
          y: 0,
          rotationX: 0,
          duration,
          stagger: 0.044,
          ease: "power3.out",
        },
        time,
      );
    };
    // Track the watch as the raised wrist comes toward the lens.
    movie
      .to(".scroll,.motion", { autoAlpha: 0, y: -10, duration: 0.24 }, 0)
      .to(".controls", { "--foot-shade": 0, duration: 0.25 }, 0)
      .to(
        ".identity h1 text:first-child",
        { xPercent: -38, duration: 0.55, ease: "power2.in" },
        0,
      )
      .to(
        ".identity h1 text:last-child",
        { xPercent: 38, duration: 0.55, ease: "power2.in" },
        0,
      )
      .to(
        ".identity>*",
        {
          autoAlpha: 0,
          y: () => (mobile() ? -55 : -86),
          stagger: 0.04,
          duration: 0.41,
          ease: "power2.in",
        },
        0,
      )
      .to(
        ".halo",
        {
          autoAlpha: 0,
          scale: 2.2,
          rotation: 119,
          duration: 0.8,
          ease: "power2.inOut",
        },
        0.01,
      )
      .to(".intro", { autoAlpha: 0, duration: 0.12 }, 0.64)
      .fromTo(
        ".mechanism",
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.23 },
        0.72,
      );
    entrance(".mechanism>*", 0.74);
    movie
      .to(".mechanism", { autoAlpha: 0, duration: 0.48 }, 2.41)
      .to(".mechanism>*", { y: -36, stagger: 0.025, duration: 0.46 }, 2.42);
    // The store opens above the first seven markers. Its planes later become the map.
    movie
      .fromTo(
        "#work .stage",
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.15 },
        3.015,
      )
      .fromTo(
        "#work .art",
        {
          scale: 0.58,
          y: () => (mobile() ? -62 : 0),
          rotationY: -84,
          rotationZ: -7,
          transformPerspective: 1450,
        },
        {
          scale: 1,
          y: 0,
          rotationY: 0,
          rotationZ: 0,
          duration: 0.58,
          ease: "power2.out",
        },
        3.02,
      );
    entrance("#work .description>*", 3.0);
    movie
      .fromTo(".thread", { scaleX: 0 }, { scaleX: 1, duration: 0.56 }, 3.14)
      .to(
        ".thread",
        { scaleX: 0, transformOrigin: "0 50%", duration: 0.5 },
        5.26,
      );
    const images = gsap.utils.toArray<HTMLElement>(".window img");
    images.slice(1).forEach((img, i) => {
      const at = 3.71 + i * 0.415;
      movie
        .fromTo(
          img,
          { yPercent: 100 },
          { yPercent: 0, duration: 0.36, ease: "power2.inOut" },
          at,
        )
        .to(images[i], { yPercent: -26, scale: 1.06, duration: 0.36 }, at);
    });
    movie
      .to(
        ".store",
        {
          rotationY: -14,
          rotationX: 21,
          rotationZ: -3,
          scale: 0.82,
          duration: 0.61,
        },
        4.49,
      )
      .to(
        ".store>*",
        { yPercent: (i: number) => -39 + i * 26, duration: 0.61 },
        4.49,
      )
      .to(
        "#work .description",
        { autoAlpha: 0, yPercent: -21, duration: 0.38 },
        5.25,
      )
      .to(".store>*", { yPercent: 0, duration: 0.48 }, 5.21)
      .to(
        ".store",
        {
          rotationX: 55,
          rotationY: 0,
          rotationZ: -12,
          scale: 0.96,
          duration: 0.55,
        },
        5.15,
      )
      .to("#work .stage", { autoAlpha: 0, duration: 0.21 }, 5.58)
      .fromTo(
        "#navigator .stage",
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.21 },
        5.51,
      )
      .fromTo(
        "#navigator .mapart",
        { rotationX: 59, rotationZ: -12, scale: 0.96 },
        {
          rotationX: 27,
          rotationZ: -5,
          scale: 1,
          duration: 0.86,
          ease: "sine.inOut",
        },
        5.55,
      );
    entrance("#navigator .description>*", 5.53);
    const path = main.querySelector<SVGPathElement>(
      "#navigator path[stroke-linejoin]",
    )!;
    const length = path.getTotalLength();
    movie
      .fromTo(
        path,
        { strokeDasharray: length, strokeDashoffset: length },
        { strokeDashoffset: 0, duration: 1.08, ease: "sine.inOut" },
        5.8,
      )
      .fromTo(
        "#navigator circle",
        { scale: 0, transformOrigin: "50% 50%" },
        { scale: 1, duration: 0.16, stagger: 0.255, ease: "back.out(1.8)" },
        5.92,
      )
      .to(
        "#navigator .mapart",
        {
          scale: 0.77,
          rotationX: 45,
          rotationZ: 4,
          opacity: 0.42,
          duration: 0.73,
        },
        6.58,
      )
      .to(
        "#navigator .description",
        { yPercent: -22, autoAlpha: 0, duration: 0.57 },
        7.24,
      )
      .to(
        "#navigator .mapart",
        { scale: 0.19, rotationZ: 22, autoAlpha: 0, duration: 0.5 },
        7.25,
      )
      .to("#navigator .stage", { autoAlpha: 0, duration: 0.16 }, 7.59)
      .fromTo(
        ".chart",
        { autoAlpha: 0, scale: 1.5, rotation: 12 },
        { autoAlpha: 0.87, scale: 1, rotation: 0, duration: 0.65 },
        7.2,
      )
      .to(".chart", { autoAlpha: 0, scale: 0.87, duration: 0.65 }, 7.94)
      .fromTo(
        "#play>h2",
        { autoAlpha: 0, y: () => -innerHeight * 0.22 },
        {
          autoAlpha: 1,
          y: 0,
          stagger: 0.056,
          duration: 0.85,
          ease: "sine.inOut",
        },
        7.57,
      );
    // Continue past the last pin so the compass can leave with the gallery heading.
    const render = (scroll: number) => {
      const time = scroll / unit;
      movie.time(time, true);
      frame.galleryY = ((time - beats.gallery) * unit) / H;
      const previous = frame.time;
      frame.time = time;
      const scene = compose(W, H);
      rings(scene, W, H);
      if (!document.body.classList.contains("rendering")) paint(scene, W, H);
      // Skip empty WebGL frames while the storefront is entirely in the DOM.
      const empty = (t: number) => (t > 3.18 && t < 5.59) || t > 9.2;
      if (!empty(time) || !empty(previous)) frame.draw?.();
    };
    ScrollTrigger.create({
      start: 0,
      end: () => gallery.offsetTop + stage.offsetHeight * 0.6,
      onUpdate: (trigger) => render(trigger.scroll()),
      onRefresh: (trigger) => {
        movie.time(0, true);
        measure();
        movie.invalidate();
        render(trigger.scroll());
      },
    });
    // A resize can precede ScrollTrigger's debounced refresh, especially on rotation.
    const resize = new ResizeObserver(() => {
      if (W !== stage.offsetWidth || H !== stage.offsetHeight) {
        measure();
        render(scrollY);
      }
    });
    resize.observe(stage);
    const useFallback = () => paint(compose(W, H), W, H);
    main.addEventListener("webglcontextlost", useFallback, { capture: true });
    render(scrollY);
    // The remaining sections use native flow, with the same forward and reverse motion.
    gsap.utils.toArray<HTMLElement>(".tiles a").forEach((tile) => {
      const row = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: {
          trigger: tile,
          start: "top 100%",
          end: "top 57%",
          scrub: true,
        },
      });
      row
        .fromTo(
          tile,
          { opacity: 0.78, y: 46 },
          { opacity: 1, y: 0, ease: "power3.out", duration: 1 },
          0,
        )
        .fromTo(
          tile.querySelector("div"),
          { scale: 1.31, rotation: -4, opacity: 0.2 },
          {
            scale: 1,
            rotation: 0,
            opacity: 1,
            ease: "power3.out",
            duration: 1.1,
          },
          0,
        )
        .fromTo(
          tile.querySelector("h3"),
          { xPercent: 8 },
          { xPercent: 0, duration: 1, ease: "power3.out" },
          0.08,
        );
    });
    const bio = gsap.timeline({
      scrollTrigger: {
        trigger: "#about",
        start: "top 95%",
        end: "top 14%",
        scrub: true,
      },
    });
    bio
      .from("#about h2", { xPercent: -12, opacity: 0, duration: 0.55 }, 0)
      .from(
        ".about-photo",
        {
          yPercent: 38,
          rotation: -15,
          scale: 0.84,
          opacity: 0,
          duration: 0.75,
        },
        0.1,
      )
      .from(
        "#about p",
        { y: 58, opacity: 0, duration: 0.48, stagger: 0.13 },
        0.12,
      );
    gsap.from(".row", {
      y: 30,
      stagger: 0.12,
      opacity: 0.2,
      scrollTrigger: {
        trigger: ".row",
        start: "top 98%",
        end: "top 58%",
        scrub: true,
      },
    });
    const finale = gsap.timeline({
      scrollTrigger: {
        trigger: "footer",
        start: "top bottom",
        end: "max",
        scrub: true,
      },
    });
    finale
      .fromTo(
        ".sun",
        { scale: 0.48, rotation: -100 },
        { scale: 1, rotation: 0, ease: "sine.inOut", duration: 1 },
        0,
      )
      .from(
        "footer h2",
        { scale: 0.75, y: 54, opacity: 0, ease: "power2.out", duration: 0.65 },
        0.23,
      )
      .from(".last-hand", { rotation: -220, duration: 1 }, 0)
      .from("footer .star", { rotation: -145, duration: 0.77 }, 0.23)
      .from(
        ".email,.links",
        { opacity: 0.15, y: 30, stagger: 0.14, duration: 0.45 },
        0.41,
      );
    return () => {
      resize.disconnect();
      main.removeEventListener("webglcontextlost", useFallback, true);
    };
  }, main);
  return () => {
    cancelAnimationFrame(align);
    gsap.ticker.remove(advance);
    lenis.destroy();
    frame.jump = undefined;
    ctx.revert();
    main.querySelector(".standing img")?.removeAttribute("style");
    main.classList.remove("directed");
  };
}
