"""Generate a disposable forced-resize copy of the workflow-menu test.

The harness pins the host iframe at its previous pixel width across the 360 px viewport change,
so the panel's genuine (trusted) 360x700 resize is delivered only when the harness unpins it.
Test actions and assertions are unchanged; the harness only adds the pin, the release and a
resize recorder.

Usage: python3 -I make_forced_menu.py <source panel.test.mjs> <output> <mode>
Modes:
  pre-visible    unchanged test; release and await the resize after Enter, before waitFor
  after-visible  unchanged test; release and await the resize after waitFor, before Escape
  timer          release from a 300 ms timer started at the 360 px change (for the fixed test)
"""

import sys
from pathlib import Path

source, output, mode = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]
text = source.read_text()
fixed = "__panelResizes.at(-1) === size" in text


def replace(before: str, after: str) -> None:
    global text
    assert text.count(before) == 1, before
    text = text.replace(before, after)


recorder = """      await page.evaluate(() => {
        const frame = document.querySelector("iframe").contentWindow;
        window.__forcedResizes = [];
        frame.addEventListener("resize", () =>
          window.__forcedResizes.push(`${frame.innerWidth}x${frame.innerHeight}`),
        );
      });
      const pin = () =>
        page.evaluate(() => {
          const iframe = document.querySelector("iframe");
          iframe.style.width = `${iframe.getBoundingClientRect().width}px`;
        });
      const release = async () => {
        await page.evaluate(() => (document.querySelector("iframe").style.width = ""));
        await page.waitForFunction(() => __forcedResizes.at(-1) === "360x700");
      };
      let timer;
"""
anchor = "      for (const width of [1076, 640, 360]) {\n        await page.setViewportSize({ width, height: 700 });\n"
pinned = (
    "      for (const width of [1076, 640, 360]) {\n"
    "        if (width === 360) await pin();\n"
    + (
        "        if (width === 360) timer = setTimeout(() => release().catch(() => {}), 300);\n"
        if mode == "timer"
        else ""
    )
    + (
        # Identical perturbation for both versions: withhold the final resize until the menu
        # opens or 300 ms pass, whichever is first.
        "        if (width === 360)\n"
        "          await page.evaluate(() => {\n"
        '            const iframe = document.querySelector("iframe");\n'
        "            const frame = iframe.contentWindow;\n"
        "            let released = false;\n"
        "            const unpin = (reason) => {\n"
        "              if (released) return;\n"
        "              released = true;\n"
        "              window.__forcedRelease = reason;\n"
        '              iframe.style.width = "";\n'
        "            };\n"
        "            new frame.MutationObserver((records) => {\n"
        "              if (records.some((record) => [...record.addedNodes].some(\n"
        '                (node) => node.getAttribute?.("role") === "menu")))\n'
        '                unpin("menu-open");\n'
        "            }).observe(frame.document.body, { childList: true, subtree: true });\n"
        '            setTimeout(() => unpin("timer"), 300);\n'
        "          });\n"
        if mode == "open-or-timer"
        else ""
    )
    + "        await page.setViewportSize({ width, height: 700 });\n"
)
replace(anchor, recorder + pinned)
if mode == "pre-visible":
    replace(
        '      await menu.press("Enter");\n',
        '      await menu.press("Enter");\n      await release();\n',
    )
elif mode == "after-visible":
    first = '      await panel.getByRole("menuitem", { name: "New chat", exact: true }).waitFor();\n'
    second = '      await panel.getByRole("menuitem", { name: "New chat", exact: true }).press("Escape");\n'
    replace(first + second, first + "      await release();\n" + second)
elif mode not in ("timer", "open-or-timer"):
    raise SystemExit(f"unknown mode {mode}")
# Report the observed order: the final resize relative to the menu's opening.
replace(
    '      await panel.getByRole("menuitem", { name: "New chat", exact: true }).press("Escape");\n',
    '      await panel.getByRole("menuitem", { name: "New chat", exact: true }).press("Escape");\n'
    "      clearTimeout(timer);\n"
    '      console.log("FORCED_ORDER " + JSON.stringify({ fixed: '
    + ("true" if fixed else "false")
    + ", hasTouch, release: await page.evaluate(() => window.__forcedRelease ?? null),"
    + " resizes: await page.evaluate(() => __forcedResizes) }));\n",
)
output.write_text(text)
print(f"wrote {output} mode={mode} fixed={fixed}")
