import { chromium } from "playwright-core";
import { preview } from "vite";
import sharp from "sharp";
import assert from "node:assert/strict";
const server = await preview({ preview: { port: 4292, strictPort: true } });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const home = "http://localhost:4292/";
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(home);
  await page.waitForSelector("body.rendering");
  await page.locator("#loader").waitFor({ state: "hidden" });
  await page.waitForSelector("html:not(.arriving)");
  await page.waitForTimeout(680);
  await sharp(await page.screenshot())
    .png({ palette: true, quality: 94 })
    .toFile("qa/share.png");
  await page.mouse.move(62, 151);
  await page.waitForTimeout(480);
  await page.mouse.move(1064, 261);
  await page.waitForTimeout(680);
  const lost = await page.evaluate(() => {
    const ext = document
      .querySelector("canvas")
      .getContext("webgl2")
      .getExtension("WEBGL_lose_context");
    if (!ext) return false;
    ext.loseContext();
    return true;
  });
  if (lost) {
    await page.waitForSelector("body:not(.rendering)");
    await page.waitForSelector(".standing img");
    await page.screenshot({ path: "qa/lost.png" });
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(home);
  await page.waitForSelector("main:not(.active)");
  await page.screenshot({ path: "qa/static.png" });
  assert.equal(await page.locator("canvas").count(), 0);
  assert.equal(await page.locator("#loader").isVisible(), false);
  assert.deepEqual(errors, []);
  console.log("Context loss simulated", lost, "Static poster OK");
} finally {
  await browser.close();
  await server.close();
}
