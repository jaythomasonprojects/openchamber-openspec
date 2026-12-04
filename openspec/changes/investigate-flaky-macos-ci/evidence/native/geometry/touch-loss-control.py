"""Disposable control: inject a real touch-emulation loss before one coarse sweep.

The loss uses the mechanism shown locally: a second CDP session sets touch emulation, then
detaches, which resets the page's hasTouch emulation. Both arms then wait under the same
condition, up to 2 s for maxTouchPoints to return, before the unchanged sweep and assertion.

Usage: python3 -I make_touch_loss.py <source panel.test.mjs> <output>
"""

import sys
from pathlib import Path

source, output = Path(sys.argv[1]), Path(sys.argv[2])
s = source.read_text()
anchor = '    await sweep("board-menu");\n'
assert s.count(anchor) == 1
s = s.replace(
    anchor,
    """    {
      const loss = await page.context().newCDPSession(page);
      await loss.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
      await loss.detach();
      const lost = await page.evaluate(() => navigator.maxTouchPoints);
      await page
        .waitForFunction(() => navigator.maxTouchPoints > 0, null, { timeout: 2000 })
        .catch(() => {});
      console.log("TOUCH_LOSS " + JSON.stringify({ lost, now: await page.evaluate(() => navigator.maxTouchPoints) }));
    }
"""
    + anchor,
)
output.write_text(s)
print("wrote", output)
