# Tasks

## 1. Native primary corner badge

- [x] 1.1 At the existing fake-SDK filter seam in `test/panel.test.mjs`, extend count-description
      coverage to fail on neutral tone and fixed-edge geometry; implement native primary tone and
      dimension-relative corner centring, rebuild the panel and verify badge centres plus unchanged
      trigger/neighbour bounds for one and twelve selected labels.
- [x] 1.2 At that same panel seam, extend unary/clear and narrow-theme cases; retain the dot, hidden
      inactive state, accessible condition description, pointer transparency and tooltip preference
      while verifying 311px geometry, enlarged text, light/dark themes and no added padding or
      clipped neighbouring icons.

## 2. Combined acceptance

- [x] 2.1 Run affected filter and responsive-toolbar panel cases in Chromium, Firefox and WebKit,
      including the native overflow arrangement when available; record commands and any unavailable
      browser coverage without adding a new test seam.
- [x] 2.2 Perform the `AGENTS.md` loopback development-host check with the rebuilt extension
      enabled; inspect corner alignment, primary theme tone and neighbour spacing while changing
      local filter selections only, without metadata writes or real workflow launches.
- [x] 2.3 Before including this change in the 1.5.0 release candidate, run `npm run check`, inspect
      the rebuilt panel bundle and diff, and record the result without tagging, pushing or
      releasing.
