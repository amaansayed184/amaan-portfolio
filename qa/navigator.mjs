import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { preview } from "vite";
const server = await preview({
  preview: { host: "127.0.0.1", port: 4258, strictPort: true },
});
const b = await chromium.launch({
  channel: "chrome",
  args: ["--disable-webgl"],
});
const url = "http://127.0.0.1:4258/work/ar-navigator";
const errors = [];
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [375, 812],
    [768, 1024],
    [320, 680],
    [1280, 720],
    [844, 390],
  ]) {
    const mobile = width < 760;
    const p = await b.newPage({
      viewport: { width, height },
      reducedMotion: mobile ? "reduce" : "no-preference",
      hasTouch: mobile,
      isMobile: mobile,
    });
    p.setDefaultTimeout(5500);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    let fetched = false;
    p.on("request", (r) => {
      if (r.url().includes(".mp4")) fetched = true;
    });
    await p.goto(url);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(380);
    const snap = (n) =>
      p.screenshot({ path: "qa/nav-" + width + "-" + n + ".png" });
    await snap("cover");
    const cut = await p.evaluate(() => {
      const measure = (s) => document.querySelector(s).getBoundingClientRect();
      return [
        measure("h1").right,
        measure(".nav-visual").left,
        measure(".nav-play").bottom,
        document.documentElement.scrollWidth,
      ];
    });
    console.log(width, cut.map(Math.round));
    assert.equal(cut[3], width);
    assert.equal(fetched, false);
    assert.equal(await p.locator(".nav-shot").count(), 7);
    assert.ok(
      await p
        .locator(".nav-shot")
        .evaluateAll((els) =>
          els.every(
            (el) =>
              el.scrollWidth <= el.clientWidth + 1 && el.clientWidth > 115,
          ),
        ),
    );
    if (mobile)
      assert.ok(
        await p
          .locator(".nav-plan .nav-pair")
          .evaluate(
            (el) =>
              el.getBoundingClientRect().top >=
              el.previousElementSibling.getBoundingClientRect().bottom,
          ),
      );
    if (![1440, 390, 844].includes(width)) {
      await p.close();
      continue;
    }
    const trigger = p.locator(".nav-play");
    await trigger.focus();
    await trigger.press("Enter");
    await p.waitForFunction(
      () => document.querySelector("video")?.currentTime > 0.1,
    );
    const video = p.locator("video");
    assert.ok(Math.abs((await video.evaluate((v) => v.duration)) - 25) < 0.01);
    await snap("play");
    if (width !== 1440) {
      await p.locator(".nav-jump").selectOption("5");
      await p.waitForFunction(
        () => document.querySelector("video").currentTime >= 19.6,
      );
    } else {
      await p.locator(".nav-chapters button").last().click();
      await p.waitForFunction(
        () => document.querySelector("video").currentTime >= 22.5,
      );
      await p
        .locator('.nav-chapters button:last-child[aria-current="step"]')
        .waitFor();
      assert.match(
        await p.locator(".nav-chapters button[aria-current]").innerText(),
        /AR camera/,
      );
    }
    await p.keyboard.press("Escape");
    await p.waitForSelector("video", { state: "detached" });
    assert.equal(
      await trigger.evaluate((el) => el === document.activeElement),
      true,
    );
    for (const [index, name] of [
      [0, "discovery"],
      [2, "plan"],
      [4, "guidance"],
    ]) {
      await p
        .locator(".nav-shot")
        .nth(index)
        .evaluate((el) => el.scrollIntoView({ block: "center" }));
      await p.waitForTimeout(230);
      await snap(name);
    }
    const screens = p.locator(".nav-shot");
    await screens.last().scrollIntoViewIfNeeded();
    await p.waitForFunction(() =>
      Array.from(document.querySelectorAll(".nav-shot img")).every(
        (el) => el.naturalWidth === 388 && el.alt,
      ),
    );
    await screens.last().click();
    await p.keyboard.press("ArrowRight");
    const still = p.locator(".nav-still img");
    assert.match(await still.getAttribute("src"), /explore/);
    await p.getByRole("button", { name: "Next screen" }).click();
    assert.match(await still.getAttribute("src"), /place/);
    await p.waitForTimeout(300);
    await snap("still");
    if (mobile) {
      await still.dispatchEvent("touchstart", {
        touches: [{ identifier: 1, clientX: 60, clientY: 220 }],
      });
      await still.dispatchEvent("touchend", {
        changedTouches: [{ identifier: 1, clientX: 200, clientY: 220 }],
      });
    } else await p.keyboard.press("ArrowLeft");
    assert.match(await still.getAttribute("src"), /explore/);
    await p.locator(".nav-close").click();
    assert.equal(await p.locator("dialog[open]").count(), 0);
    await p.close();
  }
  assert.deepEqual(errors, []);
  console.log(
    "Screens, dialog, focus, chapters, playback and reduced motion passed.",
  );
} finally {
  await b.close();
  await server.close();
}
