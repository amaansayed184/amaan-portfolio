import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const server = await preview({ preview: { port: 4253, strictPort: true } });
const base = "http://localhost:4253";
const errors = [];
async function test(webgl) {
  const browser = await chromium.launch({
    channel: "chrome",
    args: webgl ? ["--enable-unsafe-swiftshader"] : ["--disable-webgl"],
  });
  try {
    const p = await browser.newPage({
      viewport: { width: webgl ? 1366 : 360, height: webgl ? 768 : 740 },
    });
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await p.addInitScript(() => {
      window.metrics = { cls: 0, lcp: 0 };
      new PerformanceObserver((s) => {
        for (const e of s.getEntries())
          if (!e.hadRecentInput) window.metrics.cls += e.value;
      }).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver((s) => {
        window.metrics.lcp = s.getEntries().at(-1).startTime;
      }).observe({ type: "largest-contentful-paint", buffered: true });
    });
    await p.goto(base);
    await p.waitForSelector("#loader", { state: "hidden" });
    await p.waitForSelector("main.directed");
    if (webgl) await p.waitForSelector("body.rendering");
    console.log(
      webgl ? "desktop" : "mobile no webgl",
      await p.evaluate(() => window.metrics),
    );
    assert.equal(await p.locator("canvas").count(), webgl ? 1 : 0);
    await p.keyboard.press("Tab");
    await p.keyboard.press("Enter");
    await p.waitForTimeout(1300);
    assert.ok(
      await p.evaluate(
        () => Math.abs(scrollY - document.getElementById("work").offsetTop) < 3,
      ),
    );
    console.log("keyboard", await p.evaluate(() => [location.hash, scrollY]));
    for (const path of ["ar-navigator", "witty-prints"]) {
      await p.goto(base + "/work/" + path);
      await p.reload();
      assert.match(
        await p.title(),
        path === "ar-navigator" ? /AR Navigator/ : /Witty Prints/,
      );
      await p.locator("a.return").first().click();
      await p.waitForTimeout(1000);
      const diff = await p.evaluate(
        (id) => Math.abs(scrollY - document.getElementById(id).offsetTop),
        path === "ar-navigator" ? "navigator" : "work",
      );
      console.log(path, "direct return offset", diff);
      assert.ok(diff < 3);
    }
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.goto(base);
    await p.waitForTimeout(500);
    assert.equal(await p.locator("canvas").count(), 0);
    for (const width of [320, 390, 768, 900, 1280, 1920]) {
      await p.setViewportSize({ width, height: width === 900 ? 440 : 850 });
      const overflow = await p.evaluate(
        () => document.body.scrollWidth - innerWidth,
      );
      if (overflow)
        console.log(
          await p.evaluate(() =>
            Array.from(document.querySelectorAll("*"))
              .filter((e) => e.getBoundingClientRect().right > innerWidth + 1)
              .map((e) => e.className)
              .slice(-12),
          ),
        );
      if (overflow) errors.push("overflow " + width + " " + overflow);
    }
    const original = await readFile("public/Amaan-Sayed-Resume.pdf");
    for (const link of ["header .resume", "footer a[download]"]) {
      const download = p.waitForEvent("download");
      await p.locator(link).evaluate((a) => a.click());
      const file = await download;
      assert.equal(file.suggestedFilename(), "Amaan-Sayed-Resume.pdf");
      assert.ok(original.equals(await readFile(await file.path())), link);
    }
  } finally {
    await browser.close();
  }
}
try {
  await test(false);
  await test(true);
  console.log(errors);
  assert.equal(errors.length, 0);
} finally {
  await server.close();
}
