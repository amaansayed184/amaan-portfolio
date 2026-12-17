import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { port: 4208, strictPort: true } });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-webgl"],
});
const p = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const url = "http://localhost:4208/";
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
const seek = async (t) => {
  await p.evaluate(
    (t) => scrollTo(0, (t * document.getElementById("play").offsetTop) / 8.6),
    t,
  );
  await p.evaluate(
    () =>
      new Promise((r) =>
        requestAnimationFrame(() =>
          requestAnimationFrame(() => requestAnimationFrame(() => r())),
        ),
      ),
  );
  await p.waitForTimeout(95);
  assert.ok(
    await p.evaluate(
      (t) =>
        Math.abs(
          (document.getElementById("play").offsetTop / 8.6) * t - scrollY,
        ) < 2,
      t,
    ),
    "target " + t + " got " + (await p.evaluate(() => scrollY)),
  );
};
const hashPosition = async (id) => {
  await p.waitForFunction(
    (id) => Math.abs(document.getElementById(id).offsetTop - scrollY) < 2,
    id,
    { timeout: 3200 },
  );
};
try {
  await p.goto(url + "#home");
  await p.waitForSelector("main.directed");
  await p.waitForTimeout(600);
  await p.mouse.wheel(0, 650);
  await p.waitForFunction(() => scrollY > 0);
  const y1 = await p.evaluate(() => scrollY);
  await p.waitForFunction(() => Math.abs(scrollY - 650) < 2);
  console.log("wheel", y1, await p.evaluate(() => scrollY));
  assert.ok(y1 > 0 && y1 < 650);
  await p.mouse.wheel(0, -700);
  await hashPosition("home");
  await p.waitForFunction(
    () => !document.documentElement.classList.contains("lenis-scrolling"),
  );
  await p.locator(".scroll").click();
  await p.waitForFunction(
    () => document.activeElement.classList.contains("mechanism"),
    undefined,
    { timeout: 4000 },
  );
  assert.ok(await p.locator(".mechanism").isVisible());
  for (const [idx, id] of [
    [0, "work"],
    [11, "navigator"],
  ]) {
    await seek(1.78);
    const link = p.locator(".outside").nth(idx);
    await link.click({ timeout: 3200 });
    try {
      await hashPosition(id);
    } catch (error) {
      console.log(
        await p.evaluate(
          (id) => ({
            hash: location.hash,
            offset: document.getElementById(id)?.offsetTop,
            scrollY,
            focus: document.activeElement?.outerHTML.slice(0, 80),
            state: document.documentElement.className,
          }),
          id,
        ),
        errors,
      );
      throw error;
    }
    console.log("Technology dial jump", id);
    await p.waitForTimeout(290);
  }
  await seek(1.78);
  await p.locator(".outside").nth(3).focus();
  await p.keyboard.press("Enter");
  await hashPosition("work");
  const sample = () =>
    p.evaluate(() =>
      [
        ".intro",
        ".halo",
        ".mechanism",
        ".turntable",
        ".outside",
        ".inside",
        ".window img:last-child",
        "#work .stage",
        ".mapart",
        "#navigator .stage",
        '[data-pose="compass"]',
      ].map((sel) => {
        const e = document.querySelector(sel),
          s = getComputedStyle(e);
        const r = e.getBoundingClientRect();
        return s.visibility === "hidden" || Number(s.opacity) === 0 || !r.width
          ? ["hidden"]
          : [
              Math.round(r.x),
              Math.round(r.y),
              Math.round(r.width),
              Math.round(r.height),
              s.opacity,
              s.visibility,
            ];
      }),
    );
  const stops = [0, 0.83, 1.8, 2.6, 4.1, 5.5, 6.6, 7.8, 8.5];
  const states = new Map();
  for (const t of stops) {
    await seek(t);
    states.set(t, await sample());
  }
  await seek(9.2);
  for (const t of stops.reverse()) {
    await seek(t);
    assert.deepEqual(await sample(), states.get(t), "Reverse position " + t);
  }
  console.log("forward and reverse frames matched");
  for (const [width, height] of [
    [1280, 800],
    [390, 844],
    [844, 390],
    [768, 1024],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(440);
    await seek(1.75);
    const data = await p.evaluate(() => {
      const position = (sel) => {
        const b = document.querySelector(sel).getBoundingClientRect();
        return [b.x + b.width / 2, b.y + b.height / 2];
      };
      const a = position(".turntable"),
        b = position('[data-pose="watch"]');
      return {
        alignment: Math.hypot(a[0] - b[0], a[1] - b[1]),
        visible: [...document.querySelectorAll(".jewel")].filter((e) => {
          const box = e.getBoundingClientRect();
          return (
            box.left >= 0 &&
            box.right <= innerWidth &&
            box.top > 0 &&
            box.bottom < innerHeight &&
            Number(getComputedStyle(e).opacity) > 0.95
          );
        }).length,
      };
    });
    console.log(width, "dial", data);
    assert.ok(data.alignment < 2);
    assert.equal(data.visible, 18);
    await seek(3.7);
    assert.equal(await p.locator("#work .cta").isVisible(), true);
    const count = () =>
      p.evaluate(
        () =>
          [...document.querySelectorAll(".jewel")].filter(
            (e) => +e.style.opacity > 0.99,
          ).length,
      );
    assert.equal(await count(), 7);
    await seek(6.24);
    assert.equal(await count(), 5);
  }
  for (const id of ["work", "navigator", "play", "about"]) {
    await p.goto(url + "?test=" + id + "#" + id);
    await p.waitForSelector("main.directed");
    await p.waitForTimeout(580);
    await hashPosition(id);
    console.log("direct link", id);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
