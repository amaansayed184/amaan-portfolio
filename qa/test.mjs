import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { preview } from "vite";
import sharp from "sharp";
const server = await preview({ preview: { port: 4231, strictPort: true } });
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await b.newPage();
p.on("pageerror", (e) => console.error(e.message));
p.on("console", (m) => {
  if (m.type() === "error") console.error(m.text().slice(0, 190));
});
const base = "http://localhost:4231/";
const wait = (ms = 500) => p.waitForTimeout(ms);
async function shot(name) {
  await wait();
  await sharp(await p.screenshot())
    .resize({ width: 960, withoutEnlargement: true })
    .png()
    .toFile("qa/" + name + ".png");
}
try {
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.goto(base);
  await p.waitForSelector("body.rendering");
  await p.waitForSelector("#loader", { state: "hidden" });
  await wait(1250);
  await shot("hero");
  await sharp(await p.screenshot())
    .resize(1200, 630, { position: "north" })
    .png({ palette: true, quality: 94 })
    .toFile("qa/preview.png");
  console.log(await p.locator("body").getAttribute("class"));
  for (const [name, id, progress] of [
    ["gears", "home", 0.65],
    ["layers", "work", 0.97],
    ["city", "navigator", 0.29],
    ["route", "navigator", 0.94],
    ["play", "play", 0],
  ]) {
    await p.evaluate(
      ([id, t]) => {
        const s = document.getElementById(id);
        scrollTo(0, s.offsetTop + (s.offsetHeight - innerHeight) * t);
      },
      [id, progress],
    );
    await shot(name);
  }
  await p.setViewportSize({ width: 390, height: 844 });
  await p.evaluate(() => scrollTo(0, 0));
  await wait();
  await shot("mobile");
  assert.ok(
    await p.evaluate(
      () =>
        document.querySelector(".occupation").getBoundingClientRect().top >
        document.querySelector("header").getBoundingClientRect().bottom,
    ),
  );
  await p.locator("#work").evaluate((el) => scrollTo(0, el.offsetTop + 200));
  await wait();
  await shot("mobwork");
  const y = await p.evaluate(() => scrollY);
  await p.locator("#work a.cta").click({ timeout: 3000 });
  await wait(950);
  await shot("detail");
  await p.locator("a.return").first().click({ timeout: 3000 });
  await wait(1300);
  assert.ok(Math.abs(y - (await p.evaluate(() => scrollY))) < 2);
  await p.waitForSelector("main.directed");
  await p
    .locator("#navigator")
    .evaluate((el) => scrollTo(0, el.offsetTop + 190));
  await wait(700);
  const navigatorY = await p.evaluate(() => scrollY);
  await p.locator("#navigator .cta").click();
  await p.waitForSelector("main.detail");
  await wait(350);
  await p.goBack();
  await p.waitForSelector("main.directed");
  await wait(1150);
  assert.ok(Math.abs(navigatorY - (await p.evaluate(() => scrollY))) < 2);
  console.log("Restored both case study positions");
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.goto(base + "work/ar-navigator");
  await wait();
  console.log("direct", await p.title());
  await p.locator("a.return").first().click();
  await wait();
  console.log(
    "back",
    await p.evaluate(() => [
      scrollY,
      document.getElementById("navigator")?.offsetTop,
      document.body.scrollWidth,
    ]),
  );
  await shot("reduced");
} finally {
  await b.close();
  await server.close();
}
