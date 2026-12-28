# Tasks

## 1. Board and Change

- [x] 1.1 Review Board Card, Compact and List controls and give the primary workflow and its arrow
  distinct hints. Build the panel and extend existing split-action browser coverage to check
  visible hover/focus hints, their destinations and unchanged accessible names. Verify the desktop
  menu and the touch-first activation path.
- [x] 1.2 Review Change header and footer controls independently. Keep one useful hint per action
  and apply the shared display rules. Extend the existing detail-action browser coverage for
  keyboard focus/dismissal and first-tap behaviour, with neither duplicate native/custom hints nor
  changed action names or requests. Check the live detail view at a narrow width.

## 2. Work Status and shared preference

- [x] 2.1 Review Work Status actions and show the full change name only when clipped. Build the
  status bundle and extend the existing Work Status browser coverage to verify short and long
  names, a fit-to-clipped-to-fit resize, keyboard access and first-tap activation, while retaining
  the existing full accessible name and progress description.
- [x] 2.2 Verify Tooltips Off and On in the existing setting coverage with Board, Change and Work
  Status mounted, including dismissal of any visible hint, persistence after reload and unchanged
  accessible names. Check one hint per action on the pinned development host, including narrow
  widths. Use the existing buttons and menus and do not dispatch real workflow launches.
