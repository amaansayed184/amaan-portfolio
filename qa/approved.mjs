import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { preview } from "vite";
import { readFileSync } from "node:fs";
const live = process.argv.includes("--live");
const server = live
  ? null
  : await preview({
      preview: { host: "127.0.0.1", port: 4261, strictPort: true },
    });
const origin = live ? "https://amaansayed.vercel.app" : "http://127.0.0.1:4261";
const label = live ? "public" : "local";
const chrome = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await chrome.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("response", (r) => {
  if (r.url().startsWith(origin) && r.status() >= 400)
    errors.push(r.status() + " " + r.url());
});
p.on("console", (msg) => {
  if (/refused to frame|refused to display|frame-ancestors/i.test(msg.text()))
    console.log(msg.text().slice(0, 150));
});
p.setDefaultTimeout(13000);
try {
  await p.goto(origin + "/#play");
  await p.waitForSelector("main.directed");
  await p.waitForTimeout(1300);
  const links = p.locator("#play .tiles a");
  assert.equal(await links.count(), 3);
  await p.screenshot({ path: "qa/" + label + "-gallery.png" });
  for (let i = 0; i < 3; i++) {
    const tile = links.nth(i);
    await tile.evaluate((el) =>
      scrollTo(0, el.getBoundingClientRect().top + scrollY - 110),
    );
    await p.waitForTimeout(500);
    await tile.locator("div").hover();
    await tile.locator("iframe.ready").waitFor({ timeout: 24000 });
    const frame = await (
      await tile.locator("iframe").elementHandle()
    ).contentFrame();
    assert.equal(frame.url(), await tile.getAttribute("href"));
    console.log(
      "hover",
      i,
      (await frame.title()).slice(0, 90),
      frame.url().slice(0, 90),
    );
    await p.waitForTimeout(3500);
    await p.screenshot({ path: "qa/" + label + "-hover" + i + ".png" });
    await p.mouse.move(3, 33);
    await p.waitForSelector("iframe", { state: "detached" });
  }
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto(origin + "/#play");
  await p.waitForTimeout(1100);
  await p.screenshot({ path: "qa/" + label + "-mobile.png" });
  assert.equal(await links.count(), 3);
  await links.first().hover();
  assert.equal(await p.locator("iframe").count(), 0);
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    390,
  );
  await p.goto(origin + "/work/ar-navigator");
  assert.equal(await p.locator(".nav-shot").count(), 7);
  await p.locator(".nav-play").click();
  await p.waitForFunction(
    () => document.querySelector("video")?.currentTime > 0.2,
  );
  await p.locator(".nav-jump").selectOption("6");
  await p.waitForFunction(
    () => document.querySelector("video").currentTime > 22.6,
  );
  await p.keyboard.press("Escape");
  await p.locator(".nav-shot").first().click();
  assert.match(
    await p.locator(".nav-still img").getAttribute("src"),
    /explore/,
  );
  await p.keyboard.press("Escape");
  await p.goto(origin + "/work/witty-prints");
  assert.equal(
    await p
      .locator(".detail h1")
      .innerText()
      .then((s) => s.toLowerCase().includes("witty")),
    true,
  );
  const pdf = await p.request.get(origin + "/Amaan-Sayed-Resume.pdf");
  assert.ok(
    (await pdf.body()).equals(readFileSync("public/Amaan-Sayed-Resume.pdf")),
  );
  assert.deepEqual(errors, []);
  console.log(label, "checks passed");
} finally {
  await chrome.close();
  await server?.close();
}
