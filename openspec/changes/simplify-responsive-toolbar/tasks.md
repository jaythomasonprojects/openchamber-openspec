# Tasks

## 1. Responsive native toolbar

- [x] 1.1 Extend the existing fake-SDK toolbar cases in `test/panel.test.mjs` to fail when
      Board/List remains in the heading or compact section actions form a stranded row; implement
      retained search-row controls plus native overflow, choose one fit-based breakpoint, rebuild
      the panel and verify phone widths 311/320/360/640px and wider 720/1080/1280px arrangements
      with native targets.
- [x] 1.2 At the same panel seam, pin Board/List `(current)` labels, menu separators, keyboard
      selection and unchanged presentation/collapse callbacks; implement the menu through existing
      state and verify search/filter values, device-local selection and operation counts without new
      reads or preference writes from resizing.
- [x] 1.3 Extend the existing retained-focus/filter cases at the panel seam to fail on hidden
      toolbar focus or stale open overflow; implement visible-equivalent focus recovery using the
      existing resize path and verify both layout transitions, Escape, open-menu resize and retained
      filter query/caret without remounting Search.

## 2. Consistent More triggers

- [x] 2.1 Extend existing card/Change More cases in `test/panel.test.mjs` to require one vertical
      three-dot icon, accessible name `More`, preference-aware tooltip and no visible label/extra
      arrow; implement the shared icon adaptation and verify the toolbar uses the same icon with its
      contextual name.
- [x] 2.2 At that same panel seam, retain workflow/destination and captured-menu guard coverage
      while implementing the icon-only trigger; verify all stage/profile cases, pending or replaced
      changes, native touch targets and the unchanged narrow-List secondary-action policy.

## 3. Combined acceptance

- [x] 3.1 Run the affected existing panel cases in Chromium, Firefox and WebKit with reference and
      enlarged text; include combined Labels corner-badge geometry when that independent change is
      present, recording commands and unavailable coverage explicitly.
- [x] 3.2 Perform the `AGENTS.md` loopback development-host check with the rebuilt extension
      enabled; verify wide and compact toolbar/menu appearance, keyboard focus and More disclosure
      without selecting real workflow launch destinations.
- [x] 3.3 Before including this change in the 1.5.0 release candidate, run `npm run check`, inspect
      the rebuilt panel bundle and diff, and record the result without tagging, pushing or
      releasing.
