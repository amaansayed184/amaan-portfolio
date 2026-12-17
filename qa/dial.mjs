import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { port: 4285, strictPort: true } });
const b = await chromium.launch({
  channel: "chrome",
  args: ["--disable-webgl"],
});
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  await p.goto("http://localhost:4285/#home");
  await p.waitForSelector("main.directed");
  await p.evaluate(() => {
    window.events = [];
    for (const type of ["pointerdown", "touchstart", "touchend", "click"])
      document.addEventListener(
        type,
        (e) =>
          events.push([
            type,
            e.target.closest("a")?.ariaLabel,
            e.target.tagName,
            scrollY,
            performance.now() | 0,
          ]),
        true,
      );
  });
  await p.waitForTimeout(600);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  for (let i = 0; i < 12; i++) {
    await p.evaluate(() =>
      scrollTo(0, (document.getElementById("play").offsetTop / 8.6) * 1.76),
    );
    await p.waitForTimeout(200);
    const a = p.locator(".assembly:not([inert]) .outside").nth(i);
    await a.tap({ timeout: 3500 });
    const id = i < 7 ? "work" : "navigator";
    try {
      await p.waitForFunction(
        (id) =>
          location.hash === "#" + id &&
          Math.abs(scrollY - document.getElementById(id).offsetTop) < 2 &&
          !document.documentElement.classList.contains("lenis-scrolling"),
        id,
        { timeout: 4900 },
      );
    } catch (e) {
      console.log(
        i,
        id,
        errors,
        await p.evaluate(() => ({
          href: location.hash,
          scrollY,
          target: document.querySelector("#work").offsetTop,
          active: document.activeElement.tagName,
          cls: document.documentElement.className,
          events: events.slice(-12),
        })),
      );
      throw e;
    }
    console.log(i, id);
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
  await server.close();
}
