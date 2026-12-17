import { chromium } from "playwright-core";
import sharp from "sharp";
import { preview } from "vite";
import assert from "node:assert/strict";
const lite = process.argv.includes("lite");
const mobile = process.argv.includes("mobile");
const server = await preview({
  preview: { port: mobile ? 4207 : 4206, strictPort: true },
});
const browser = await chromium.launch({
  channel: "chrome",
  args: [lite ? "--disable-webgl" : "--enable-unsafe-swiftshader"],
});
const width = mobile ? 390 : 1200,
  height = mobile ? 844 : 750;
const page = await browser.newPage({
  viewport: { width, height },
  isMobile: mobile,
  hasTouch: mobile,
});
const file = (mobile ? "narrow" : "wide") + (lite ? "-lite" : "");
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (
    m.type() === "error" ||
    (m.type() === "warning" && !/GPU stall|ReadPixels/.test(m.text()))
  )
    console.log(m.text().slice(0, 140));
});
const wait = (t) => page.waitForTimeout(t);
const shotWidth = mobile ? 178 : 312,
  shotHeight = Math.round((shotWidth * height) / width),
  cols = mobile ? 5 : 4;
const snaps = [];
const points = [
  0,
  0.36,
  0.62,
  0.88,
  1.25,
  1.78,
  2.32,
  2.92,
  3.6,
  4.23,
  5.09,
  5.71,
  6.26,
  7.16,
  7.85,
  8.6,
  9.04,
  "bio",
  "contact",
  0,
];
try {
  await page.goto("http://localhost:" + (mobile ? 4207 : 4206) + "/");
  if (!lite) await page.waitForSelector(".rendering");
  await page.waitForSelector("main.directed");
  await wait(1700);
  const y = await page.evaluate(() => [
    document.getElementById("play").offsetTop / 8.6,
    document.getElementById("about").offsetTop,
    document.documentElement.scrollHeight - innerHeight,
  ]);
  console.log("metrics", y);
  let idx = 0;
  for (const t of points) {
    await page.evaluate(
      (y) => scrollTo(0, y),
      t === "bio" ? y[1] : t === "contact" ? y[2] : y[0] * t,
    );
    await wait(lite ? 110 : mobile ? 220 : 270);
    let buffer = await page.screenshot();
    if ([0, 1.78, 3.6, 6.26].includes(t))
      await sharp(buffer)
        .png()
        .toFile("qa/" + file + t + ".png");
    const small = await sharp(buffer)
      .resize(shotWidth, shotHeight)
      .png()
      .toBuffer();
    snaps.push({
      input: small,
      left: (idx % cols) * shotWidth,
      top: Math.floor(idx / cols) * shotHeight,
    });
    idx++;
    if ([8, 16, 24, points.length].includes(idx))
      await sharp({
        create: {
          width: shotWidth * cols,
          height: shotHeight * Math.ceil(points.length / cols),
          channels: 3,
          background: "#ddd",
        },
      })
        .composite(snaps)
        .png()
        .toFile("qa/" + file + ".png");
  }
  console.log(errors);
  assert.equal(errors.length, 0);
} finally {
  await browser.close();
  await server.close();
}
