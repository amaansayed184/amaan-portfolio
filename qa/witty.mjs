import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
const live = process.argv.includes("--live");
const server = live
  ? null
  : await preview({
      preview: { host: "127.0.0.1", port: 4263, strictPort: true },
    });
const b = await chromium.launch({
  channel: "chrome",
  args: ["--disable-webgl"],
});
const url =
  (live ? "https://amaansayed.vercel.app" : "http://127.0.0.1:4263") +
  "/work/witty-prints";
const errors = [];
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [320, 680],
    [768, 1024],
    [820, 450],
    [1024, 768],
    [1280, 720],
  ]) {
    const mobile = width < 760;
    const p = await b.newPage({
      viewport: { width, height },
      hasTouch: mobile,
      isMobile: mobile,
      reducedMotion: mobile ? "reduce" : "no-preference",
    });
    p.setDefaultTimeout(live ? 18000 : 8500);
    const videos = new Set();
    p.on("request", (r) => {
      if (r.url().endsWith(".mp4")) videos.add(r.url().split("/").pop());
    });
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url() + r.status());
    });
    await p.goto(url);
    await p.evaluate(() => document.fonts.ready);
    const snap = async (name) => {
      await p.waitForTimeout(340);
      await p.screenshot({ path: "qa/wp-" + width + "-" + name + ".png" });
    };
    await snap("hero");
    const layout = await p.evaluate(() => [
      document.documentElement.scrollWidth,
      ...[".wp-actions", ".wp-intro h1", ".infrastructure", ".wp-themes"].map(
        (s) => {
          const el = document.querySelector(s);
          return el.scrollWidth - el.clientWidth;
        },
      ),
    ]);
    console.log(width, layout);
    assert.deepEqual(layout, [width, 0, 0, 0, 0]);
    assert.ok(
      await p.locator(".wp-actions a").evaluate((el) => el.offsetHeight < 38),
    );
    assert.equal(videos.size, 0);
    assert.equal(await p.locator(".wp-shot").count(), 5);
    assert.equal(
      await p.locator(".wp-actions a").getAttribute("href"),
      "https://festival.wittyprints.in/",
    );
    if (![1440, 390, 820].includes(width)) {
      await p.close();
      continue;
    }
    const initial = mobile ? "mobile" : "desktop",
      other = mobile ? "desktop" : "mobile";
    await p.locator(".wp-play").focus();
    await p.keyboard.press("Enter");
    const playing = async (device) => {
      await p.waitForFunction((d) => {
        const v = document.querySelector("video");
        return (
          v &&
          v.currentSrc.includes(d + "-v1") &&
          v.currentTime > 0.08 &&
          v.duration > 24 &&
          v.duration < 25
        );
      }, device);
      await snap(device);
      if (await p.locator(".wp-scenes select").isVisible())
        await p.locator(".wp-scenes select").selectOption("5");
      else await p.locator(".wp-scenes button").last().click();
      await p.waitForFunction(
        () => document.querySelector("video").currentTime > 18.8,
      );
      await p
        .locator(".wp-scenes button:last-child[aria-current]")
        .waitFor({ state: "attached" });
    };
    await playing(initial);
    assert.equal(videos.size, 1);
    await p.locator('.wp-switch button[aria-pressed="false"]').click();
    await playing(other);
    assert.equal(videos.size, 2);
    await p.keyboard.press("Escape");
    await p.waitForSelector("video", { state: "detached" });
    assert.ok(
      await p
        .locator(".wp-play")
        .evaluate((el) => document.activeElement === el),
    );
    const center = async (s) =>
      p.locator(s).evaluate((el) => el.scrollIntoView({ block: "center" }));
    await center(".wp-festivals");
    for (let i = 0; i < 4; i++) {
      await p.locator(".wp-themes button").nth(i).click();
      await p.waitForFunction(
        () => document.querySelector(".wp-print img.chosen").naturalWidth > 0,
      );
      assert.equal(
        await p
          .locator(".wp-themes button")
          .nth(i)
          .getAttribute("aria-pressed"),
        "true",
      );
    }
    await p.waitForTimeout(610);
    await snap("theme");
    await p.locator(".wp-print").click();
    assert.match(
      await p.locator(".wp-photo img").getAttribute("src"),
      /eid.webp/,
    );
    await p.keyboard.press("ArrowRight");
    await snap("photo");
    await p.locator(".wp-photo button").last().click();
    assert.match(
      await p.locator(".wp-photo img").getAttribute("src"),
      /suit.webp/,
    );
    await p.locator(".wp-close").click();
    await center(".wp-phones");
    await snap("phones");
    if (mobile)
      await p
        .locator(".wp-phones")
        .evaluate((el) => (el.scrollLeft = el.scrollWidth));
    await p.locator(".wp-phones button").last().click();
    await p.waitForFunction(
      () => document.querySelector(".wp-photo img").naturalWidth > 0,
    );
    assert.match(
      await p.locator(".wp-photo img").getAttribute("src"),
      /options.webp/,
    );
    for (let i = 0; i < 14; i++) {
      await p.keyboard.press("ArrowRight");
      await p.waitForFunction(
        () => document.querySelector(".wp-photo img").naturalWidth > 0,
      );
    }
    await p.keyboard.press("Escape");
    await p.locator(".wp-gallery").click();
    assert.match(
      await p.locator(".wp-photo img").getAttribute("src"),
      /newyear/,
    );
    await p.keyboard.press("Escape");
    await center(".wp-build");
    await snap("build");
    await p.close();
  }
  assert.deepEqual(errors, []);
  console.log(
    "Playback, chapter seeking, festival change, screenshots and focus passed.",
  );
} finally {
  await b.close();
  await server?.close();
}
