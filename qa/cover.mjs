import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
const s = await preview({ preview: { port: 4291, strictPort: true } });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-webgl"],
});
try {
  const p = await browser.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const url = "http://localhost:4291/";
  await p.goto(url, { waitUntil: "domcontentloaded" });
  await p.keyboard.press("Escape");
  assert.ok(await p.locator("#loader").isHidden());
  await p.waitForSelector("main.directed");
  await p.mouse.move(512, 360);
  await p.waitForSelector("html.tracking");
  assert.equal(await p.locator(".outside").count(), 12);
  assert.equal(await p.locator(".inside").count(), 6);
  const links = await p
    .locator("footer a")
    .evaluateAll((list) => list.map((a) => a.getAttribute("href")));
  assert.deepEqual(links, [
    "mailto:amaansayed0206@gmail.com",
    "https://github.com/amaansayed184",
    "https://www.linkedin.com/in/amaan-sayed-5594572b4/",
    "/Amaan-Sayed-Resume.pdf",
    "#home",
  ]);
  await p.locator(".motion").click();
  await p.waitForSelector("main:not(.active)");
  await p.locator(".motion").click();
  await p.waitForSelector("main.directed");
  for (const [w, h] of [
    [320, 568],
    [390, 844],
    [428, 926],
    [760, 790],
    [768, 1024],
    [820, 1180],
    [844, 390],
    [1024, 768],
    [1440, 900],
    [1920, 1080],
  ]) {
    await p.setViewportSize({ width: w, height: h });
    await p.waitForTimeout(360);
    for (const stop of [1.53, 1.78, 2.25, 2.4]) {
      await p.evaluate(
        (t) =>
          scrollTo(0, (t * document.getElementById("play").offsetTop) / 8.6),
        stop,
      );
      await p.waitForFunction(
        (t) =>
          Math.abs(
            (scrollY / document.getElementById("play").offsetTop) * 8.6 - t,
          ) < 0.01 &&
          [...document.querySelectorAll(".jewel")].every(
            (el) => +el.style.opacity > 0.95,
          ),
        stop,
      );
      await p.waitForTimeout(100);
      const collisions = await p.evaluate(() => {
        const boxes = Array.from(
          document.querySelectorAll(
            ".jewel b,.mechanism h2,.mechanism p,.motion,header",
          ),
          (el) => ({
            b: el.getBoundingClientRect(),
            name: el.textContent.slice(0, 15),
          }),
        ).filter((z) => z.b.width > 0);
        const result = [];
        boxes.forEach(({ b, name }, i) => {
          if (
            b.left < -0.5 ||
            b.right > innerWidth + 0.5 ||
            b.bottom > innerHeight + 0.5
          )
            result.push(name + " clipped");
          for (const z of boxes.slice(i + 1))
            if (
              b.right > z.b.left + 1 &&
              b.left < z.b.right - 1 &&
              b.bottom > z.b.top + 1 &&
              b.top < z.b.bottom - 1
            )
              result.push([
                name + " vs " + z.name,
                b.x,
                b.y,
                z.b.x,
                z.b.y,
                scrollY,
              ]);
        });
        return result;
      });
      if (collisions.length) errors.push([w, stop, ...collisions]);
    }
  }
  console.log(
    "Dial labels, keyboard, motion toggle, pointer and contact links",
    errors,
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await s.close();
}
