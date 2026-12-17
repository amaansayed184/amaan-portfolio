import { useEffect } from "react";
export function Pointer() {
  useEffect(() => {
    const ring = document.getElementById("follower")!;
    const dot = document.getElementById("point")!;
    const root = document.documentElement;
    const fine = matchMedia(
      "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    );
    let x = 0,
      y = 0,
      left = 0,
      top = 0,
      frame = 0,
      prev = 0,
      px = 0,
      py = 0,
      rx = 0,
      ry = 0;
    let target: Element | null = null,
      label = "";
    let magnet: HTMLElement | null = null;
    function pull(el: HTMLElement | null) {
      if (magnet && magnet !== el) magnet.style.removeProperty("translate");
      magnet = el;
      if (!el) return;
      const b = el.getBoundingClientRect();
      el.style.translate =
        (x - b.left - b.width / 2) * 0.14 +
        "px " +
        (y - b.top - b.height / 2) * 0.2 +
        "px";
    }
    const lens = document.getElementById("loupe")!;
    const enlarged = lens.querySelector("img")!;
    function magnify(el: Element | null) {
      const photo = el?.closest<HTMLImageElement>("#play .tiles img");
      if (
        !photo ||
        !photo.complete ||
        !photo.naturalWidth ||
        photo.parentElement?.querySelector("iframe.ready")
      ) {
        lens.hidden = true;
        return;
      }
      const rect = photo.getBoundingClientRect();
      if (!rect.width || !rect.height) {
        lens.hidden = true;
        return;
      }
      if (enlarged.src !== photo.src) enlarged.src = photo.src;
      const matrix = new DOMMatrix(getComputedStyle(photo).transform);
      const angle = Math.atan2(matrix.b, matrix.a);
      const size = photo.offsetWidth / Math.max(1, photo.offsetHeight);
      const w =
        rect.width /
        (Math.abs(Math.cos(angle)) + Math.abs(Math.sin(angle)) / size);
      lens.hidden = false;
      lens.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;
      enlarged.style.transform = `translate3d(${(rect.left + rect.width / 2 - x) * 2}px,${(rect.top + rect.height / 2 - y) * 2}px,0) rotate(${angle}rad) scale(${(w * 2) / 200})`;
    }
    function stop() {
      lens.hidden = true;
      pull(null);
      root.classList.remove("tracking");
      cancelAnimationFrame(frame);
      frame = 0;
      target = null;
      label = "";
      root.style.setProperty("--dx", "0px");
      root.style.setProperty("--dy", "0px");
    }
    function loop(now: number) {
      const t = 1 - Math.exp(-Math.min(now - prev, 50) / 68);
      prev = now;
      left += (x - left) * t;
      top += (y - top) * t;
      px += (rx - px) * t * 0.6;
      py += (ry - py) * t * 0.6;
      ring.style.transform = "translate3d(" + left + "px," + top + "px,0)";
      if (scrollY < window.innerHeight)
        root.style.setProperty("--dx", px + "px");
      if (scrollY < window.innerHeight)
        root.style.setProperty("--dy", py + "px");
      if (Math.hypot(x - left, y - top, rx - px, ry - py) > 0.08)
        frame = requestAnimationFrame(loop);
      else frame = 0;
    }
    function updateTarget(next: Element | null) {
      magnify(next);
      if (!next || next === target) return;
      target = next;
      const action = next.closest("a,button");
      label = action?.getAttribute("data-cursor") || "";
      ring.textContent = label ? label + " ↗" : "";
      ring.className = label ? "action" : action ? "link" : "";
    }
    function track(e: PointerEvent) {
      if (
        e.pointerType !== "mouse" ||
        !fine.matches ||
        root.classList.contains("still") ||
        root.classList.contains("boot") ||
        sessionStorage.v3motion === "off"
      ) {
        stop();
        return;
      }
      x = e.clientX;
      y = e.clientY;
      if (!root.classList.contains("tracking")) {
        left = x;
        top = y;
        root.classList.add("tracking");
      }
      dot.style.transform = "translate3d(" + x + "px," + y + "px,0)";
      updateTarget(e.target as Element);
      pull((e.target as Element).closest<HTMLElement>("header a,.cta"));
      rx = 18 * (x / innerWidth - 0.5);
      ry = 14 * (y / innerHeight - 0.5);
      if (!frame) {
        prev = performance.now() - 16;
        frame = requestAnimationFrame(loop);
      }
    }
    function reset() {
      target = null;
      stop();
    }
    const press = () => root.classList.add("pressed");
    const release = () => {
      root.classList.remove("pressed");
      if (sessionStorage.v3motion === "off") reset();
    };
    const scroll = () => {
      if (!root.classList.contains("tracking")) return;
      pull(null);
      updateTarget(document.elementFromPoint(x, y));
    };
    fine.addEventListener("change", reset);
    window.addEventListener("pointermove", track);
    document.addEventListener("pointerleave", reset);
    window.addEventListener("blur", reset);
    window.addEventListener("pointerdown", press);
    window.addEventListener("click", release);
    window.addEventListener("pointerup", release);
    window.addEventListener("scroll", scroll);
    window.addEventListener("keydown", reset);
    return () => {
      reset();
      fine.removeEventListener("change", reset);
      window.removeEventListener("pointermove", track);
      document.removeEventListener("pointerleave", reset);
      window.removeEventListener("blur", reset);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("click", release);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("keydown", reset);
    };
  }, []);
  return (
    <>
      <div id="loupe" aria-hidden="true" hidden>
        <img alt="" />
      </div>
      <div aria-hidden="true" id="follower" />
      <div aria-hidden="true" id="point" />
    </>
  );
}
