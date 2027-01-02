// node record.mjs ocean.html ocean.mp4 [width] [height]
// Turns a page that has window.shot(t) and window.dur into an MP4.
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const [page = "ocean.html", out = "ocean.mp4", width = 1080, height = 1350] = process.argv.slice(2);
const fps = 30;

const browser = await chromium.launch({
  // Draws WebGL on the processor, so this also works without a graphics card.
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const tab = await browser.newPage({ viewport: { width: +width, height: +height } });
tab.on("pageerror", (e) => console.error("The page has an error:", e.message));
await tab.goto(pathToFileURL(resolve(page)).href + "?rec");
await tab.waitForFunction("window.ready", null, { timeout: 60000 });

const frames = Math.round((await tab.evaluate("window.dur")) * fps);
const folder = mkdtempSync("frames-");
for (let i = 0; i < frames; i++) {
  await tab.evaluate((t) => window.shot(t), i / fps);
  await tab.screenshot({ path: `${folder}/${String(i).padStart(5, "0")}.jpg`, type: "jpeg", quality: 95 });
  if (i % 30 === 0) console.log(`frame ${i} of ${frames}`);
}
await browser.close();

execFileSync("ffmpeg", [
  "-y", "-v", "error", "-framerate", String(fps), "-i", `${folder}/%05d.jpg`,
  "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out,
]);
rmSync(folder, { recursive: true });
console.log("Saved", out);
