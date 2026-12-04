"""Disposable control: isolate the pre-measurement guard from the event listener.

Both arms hold the coarse-pointer change listener (it never calls the restore), then inject a
real touch-emulation loss (second session sets touch emulation, then detaches) immediately before
the original coarse sweep, with no wait. The sweep's first result is the asserted one.

Usage: python3 -I make_held_listener.py <source panel.test.mjs> <output>
"""

import sys
from pathlib import Path

source, output = Path(sys.argv[1]), Path(sys.argv[2])
s = source.read_text()


def rep(before: str, after: str) -> None:
    global s
    assert s.count(before) == 1, before[:80]
    s = s.replace(before, after)


# Hold the listener: the event still fires, but it no longer restores anything.
rep(
    "      if (!coarse.matches) window.__restoreTouchEmulation();",
    "      if (!coarse.matches) window.__heldTouchLoss = (window.__heldTouchLoss ?? 0) + 1;",
)
rep(
    '    await sweep("board-menu");\n',
    """    {
      const loss = await page.context().newCDPSession(page);
      await loss.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
      await loss.detach();
      console.log("HELD_LOSS " + JSON.stringify({ lost: await page.evaluate(() => navigator.maxTouchPoints) }));
    }
    await sweep("board-menu");
""",
)
output.write_text(s)
print("wrote", output)
