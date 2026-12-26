#!/usr/bin/env node
/**
 * Re-render the booth placeholder from the real model, so the hand-over from
 * image to WebGL is invisible (same camera, pose, lights and lettering).
 *
 *   npm run build && npm run preview          # in one shell
 *   node scripts/booth-still.mjs http://127.0.0.1:4173/
 *   npm run build                             # picks up the new derivatives
 *
 * Run it again whenever booth.ts (framing / lighting) or the model changes.
 */
import { chromium } from "@playwright/test";
import sharp from "sharp";

const url = process.argv[2] || "http://127.0.0.1:4173/";
const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
await page.addInitScript(() => {
  const original = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, options) {
    return original.call(this, type, String(type).startsWith("webgl") ? { ...options, preserveDrawingBuffer: true } : options);
  };
});
await page.goto(url);
await page.addStyleTag({ content: ".contact-stage{--booth-h:900px!important}" });
await page.locator(".contact-booth").scrollIntoViewIfNeeded();
await page.waitForSelector('.contact-booth-canvas[data-ready="true"]', { timeout: 120000 });
await page.waitForTimeout(1500);
const data = await page.evaluate(() => document.querySelector(".contact-booth-webgl").toDataURL("image/png"));
const info = await sharp(Buffer.from(data.split(",")[1], "base64"))
  .webp({ quality: 90, alphaQuality: 100 })
  .toFile("public/images/telephone-booth.webp");
console.log("[booth-still]", info.width, "x", info.height, info.size, "bytes");
await browser.close();
