import { test, expect, type Page } from "@playwright/test";

async function ready(page: Page, route: string) {
  await page.goto(route, { waitUntil: "domcontentloaded" });
  await page.locator('.example-ready[data-example-hydrated="true"]').first().waitFor();
}

test("VideoPlayer embeds the local tour with captions", async ({ page }) => {
  await ready(page, "/preview/video-player");
  const player = page.locator(".pimolu-video-player").first();
  const video = player.locator("video");
  await expect(video).toHaveAttribute("src", /\/demos\/media\/pimolu-tour\.webm$/);
  await expect(video.locator('track[kind="captions"]')).toHaveAttribute("src", /pimolu-tour\.en\.vtt$/);
  await expect(player).toBeVisible();
});

test("VideoPlayer reports duration and timeline in WebM-capable browsers", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "WebKit does not decode the WebM tour in this environment.");
  await ready(page, "/preview/video-player");
  const player = page.locator(".pimolu-video-player").first();
  const video = player.locator("video");
  await expect.poll(() => video.evaluate((element) => (element as HTMLVideoElement).duration)).toBeGreaterThan(3.5);
  const timeline = player.getByRole("slider", { name: "Product tour timeline" });
  await expect.poll(async () => Number(await timeline.getAttribute("max"))).toBeGreaterThan(3.5);
});

test("VideoPlayer plays and pauses the local tour", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "WebKit does not decode the WebM tour in this environment.");
  await ready(page, "/preview/video-player");
  const player = page.locator(".pimolu-video-player").first();
  const video = player.locator("video");
  await expect.poll(() => video.evaluate((element) => (element as HTMLVideoElement).duration)).toBeGreaterThan(3.5);
  const toggle = player.locator(".pimolu-video-player__toggle");
  await toggle.click();
  await expect.poll(() => video.evaluate((element) => (element as HTMLVideoElement).paused)).toBe(false);
  await expect.poll(() => video.evaluate((element) => (element as HTMLVideoElement).currentTime)).toBeGreaterThan(0.1);
  await toggle.click();
  await expect.poll(() => video.evaluate((element) => (element as HTMLVideoElement).paused)).toBe(true);
});

test("AudioPlayer loads, plays and exposes a measurable timeline", async ({ page }) => {
  await ready(page, "/preview/audio-player");
  const player = page.locator(".pimolu-audio-player").first();
  const audio = player.locator("audio");
  await expect(audio).toHaveAttribute("src", /\/sounds\/action-game\.mp3$/);
  await player.locator(".pimolu-audio-player__toggle").click();
  await expect.poll(() => audio.evaluate((element) => (element as HTMLAudioElement).duration)).toBeGreaterThan(1);
  await expect.poll(() => audio.evaluate((element) => (element as HTMLAudioElement).paused)).toBe(false);
  await expect.poll(() => audio.evaluate((element) => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(0.1);
  await expect(player.getByRole("slider", { name: /timeline/i })).toHaveAttribute("max", /[1-9]/);
});

test("PDFViewer embeds page 2 of the local two-page PDF", async ({ page, request }) => {
  await ready(page, "/preview/pdf-viewer");
  const viewer = page.locator(".pimolu-pdf-viewer").first();
  const object = viewer.locator('object[type="application/pdf"]');
  await expect(object).toHaveAttribute(
    "data",
    /\/demos\/documents\/pimolu-brand-guidelines\.pdf#page=2$/,
  );
  await expect(viewer.getByRole("toolbar")).toBeVisible();
  const download = viewer.locator("a[download]").first();
  const href = await download.getAttribute("href");
  expect(href).toBeTruthy();
  const response = await request.get(href!);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/pdf");
  const body = await response.body();
  expect(body.subarray(0, 5).toString()).toBe("%PDF-");
  const pageCount = (body.toString("latin1").match(/\/Type\s*\/Page\b/g) ?? []).length;
  expect(pageCount).toBeGreaterThanOrEqual(2);
});

test("ImageCropper produces a bitmap crop from the local image", async ({ page }) => {
  await ready(page, "/preview/image-cropper");
  const cropper = page.locator(".pimolu-image-cropper").first();
  await expect(cropper.locator("img")).toHaveAttribute("src", /\/images\/pimolu-studio\.webp$/);
  await expect(cropper.getByRole("slider", { name: /zoom|agrandissement/i })).toBeVisible();
  await cropper.locator(".pimolu-image-cropper__action--primary").click();
  const result = page.locator(".pimolu-badge--success").filter({ hasText: /KB/ }).first();
  await expect(result).toBeVisible();
  await expect(result).toContainText(/image\//);
});

test("QRCode redraws its SVG path when the value changes", async ({ page }) => {
  await ready(page, "/preview/qr-code");
  const code = page.locator(".pimolu-qr-code").first();
  const path = code.locator(".pimolu-qr-code__modules");
  const before = await path.getAttribute("d");
  const input = page.locator('.example-ready[data-example-hydrated="true"] input[type="text"]').first();
  await input.fill("https://pimolu.dev/docs/quick-start");
  await expect.poll(() => path.getAttribute("d")).not.toBe(before);
  await expect(code).toHaveAttribute("data-version", /\d+/);
});
