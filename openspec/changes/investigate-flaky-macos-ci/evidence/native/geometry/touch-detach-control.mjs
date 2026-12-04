// Minimal local control: does detaching a second CDP session that set touch emulation reset the
// page's Playwright-applied hasTouch emulation? Run from the repository root so playwright resolves.
import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const results = [];
try {
  for (const variant of [
    "detach-after-reapply",
    "detach-without-emulation-call",
  ]) {
    const page = await browser.newPage({ hasTouch: true });
    await page.setContent("<button style='min-height:0'>x</button>");
    const state = () =>
      page.evaluate(() => ({
        maxTouchPoints: navigator.maxTouchPoints,
        coarse: matchMedia("(pointer: coarse)").matches,
        hoverNone: matchMedia("(hover: none)").matches,
      }));
    const initial = await state();
    const session = await page.context().newCDPSession(page);
    if (variant === "detach-after-reapply")
      await session.send("Emulation.setTouchEmulationEnabled", {
        enabled: true,
        maxTouchPoints: 1,
      });
    const attached = await state();
    await session.detach();
    const detached = await state();
    results.push({ variant, initial, attached, detached });
    await page.close();
  }
} finally {
  await browser.close();
}
console.log(
  JSON.stringify(
    {
      playwright: (
        await import("playwright/package.json", { with: { type: "json" } })
      ).default.version,
      browser: chromium.name(),
      results,
    },
    null,
    1,
  ),
);
