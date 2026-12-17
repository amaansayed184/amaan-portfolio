import { chromium } from "playwright-core";
import { preview } from "vite";
import sharp from "sharp";
const s = await preview({ preview: { port: 4289, strictPort: true } });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-webgl"],
});
const p = await browser.newPage({ reducedMotion: "reduce" });
try {
  await p.goto("http://localhost:4289/");
  const images = [];
  const sizes = [
    [320, 568],
    [390, 844],
    [768, 1024],
    [844, 390],
    [1024, 768],
    [1366, 768],
    [1920, 1080],
    [900, 900],
  ];
  for (const [i, [width, height]] of sizes.entries()) {
    await p.setViewportSize({ width, height });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(130);
    const b = await p.screenshot();
    const input = await sharp(b)
      .resize(378, 312, { fit: "contain", background: "#333" })
      .png()
      .toBuffer();
    images.push({ input, top: Math.floor(i / 3) * 314, left: (i % 3) * 380 });
  }
  await sharp({
    create: { width: 1140, height: 942, channels: 3, background: "#333" },
  })
    .composite(images)
    .png()
    .toFile("qa/framing.png");
} finally {
  await browser.close();
  await s.close();
}
