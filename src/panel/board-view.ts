import { mountButton, mountProgress, mountSearchField } from "@openchamber/sdk/ui";
import type { HostDevice } from "@openchamber/sdk";
import { changeProgress, type DerivedChange } from "../model.js";
import { stages, type Workflow } from "./workflow.js";
import { mountPrimaryAction } from "./primary-action.js";
import { mountHelpButton } from "./help-button.js";
import { addButtonIcon } from "./button-icon.js";
import { mountAreaBadges } from "./area-badges.js";
import { mountLayout } from "./layout.js";
import { tooltip } from "./tooltips.js";
import releaseFeatures from "../release-features.json";
import type { CollapseState } from "./collapse.js";
import type { PrimaryIntent } from "./primary-action.js";
import { mountActivity, type Activity } from "./activity.js";
import { mountAlert, mountIconButton, mountRefreshTime } from "./presentation.js";
import { mountLabelFilter, type LabelFilter } from "./label-filter.js";
import { mountActionMenu, type ActionMenus } from "./action-menus.js";
import type { ActionMenuRow } from "./action-menu-content.js";

export type BoardCard = {
  change: DerivedChange;
  stale: boolean;
  unavailable: boolean;
  open: () => void;
  pending?: boolean;
  archived?: boolean;
  activity?: Activity | null;
  openSession?: (id: string) => void;
  track?: () => void;
  untrack?: () => void;
  action: (intent: PrimaryIntent) => void;
};
export type BoardState = {
  actionContext: string;
  formFactor: HostDevice["formFactor"] | null;
  presentation: "board" | "list" | "compact";
  directory: string | null;
  canCreate: boolean;
  canSetup?: boolean;
  setupError?: string | null;
  canArchive: boolean;
  archivePending: boolean;
  search: string;
  labelFilter: LabelFilter;
  filterContext: string | null;
  listedCount: number;
  completedTasks: number;
  totalTasks: number;
  pendingSummaries: number;
  loading: boolean;
  settled: boolean;
  refreshedAt: number | null;
  cards: BoardCard[];
  collapsed?: CollapseState;
  archived?: BoardCard[];
  archiveError?: string | null;
  available?: ReadonlySet<Workflow> | null;
};

export function mountBoardView(
  root: HTMLElement,
  menus: ActionMenus,
  callbacks: {
    create: () => void;
    archive: () => void;
    retry: () => void;
    search: (value: string) => void;
    filter: (value: LabelFilter) => void;
    help: () => void;
    settings?: () => void;
    collapse?: (section?: string, collapsed?: boolean) => void;
    project?: () => void;
    presentation: (value: BoardState["presentation"]) => void;
  },
) {
  const layout = mountLayout(root, "board-shell");
  const { shell: main, header, content: body } = layout;
  header.classList.add("board-header");
  body.classList.add("board-body");
  const heading = document.createElement("div");
  heading.className = "heading";
  const project = document.createElement("h1");
  const projectName = document.createElement("span");
  const projectRoot = document.createElement("span");
  const projectButton = mountIconButton(projectRoot, "chevron", "Project and specs", () =>
    callbacks.project?.(),
  );
  project.append(projectName, projectRoot);
  const headingActions = document.createElement("div");
  headingActions.className = "heading-actions toolbar-button-group";
  headingActions.setAttribute("role", "group");
  headingActions.setAttribute("aria-label", "Section actions");
  const newChangeRoot = document.createElement("span");
  const newChange = mountButton(newChangeRoot, {
    label: "New change",
    variant: "default",
    size: "sm",
    disabled: true,
    onClick: callbacks.create,
  });
  addButtonIcon(newChangeRoot, "create");
  const archiveRoot = document.createElement("span");
  const archive = mountButton(archiveRoot, {
    label: "Archive all",
    variant: "secondary",
    size: "sm",
    disabled: true,
    onClick: callbacks.archive,
  });
  addButtonIcon(archiveRoot, "archive");
  archiveRoot.querySelector("button")!.setAttribute("aria-label", "Archive all");
  tooltip(archiveRoot.querySelector("button")!, "Archive all");
  const toolbar = document.createElement("div");
  toolbar.className = "toolbar";
  const presentations = document.createElement("span");
  presentations.className = "presentation-choice toolbar-button-group";
  presentations.setAttribute("role", "group");
  presentations.setAttribute("aria-label", "Change presentation");
  const presentationControls = (["board", "compact", "list"] as const).map((value) => {
    const target = document.createElement("span");
    presentations.append(target);
    const label =
      value === "board" ? "Card view" : value === "compact" ? "Compact view" : "List view";
    const handle = mountButton(target, {
      label: "",
      variant: "outline",
      onClick: () => callbacks.presentation(value),
    });
    addButtonIcon(target, value);
    target.querySelector("button")!.setAttribute("aria-label", label);
    tooltip(target.querySelector("button")!, label);
    return { value, handle, button: target.querySelector("button")! };
  });
  const tally = document.createElement("span");
  tally.className = "board-tally";
  const tallyGroup = document.createElement("span");
  tallyGroup.className = "board-tally-group";
  const refreshRoot = document.createElement("span");
  refreshRoot.className = "refresh-control";
  const refresh = mountButton(refreshRoot, {
    label: "",
    variant: "ghost",
    size: "sm",
    onClick: callbacks.retry,
  });
  addButtonIcon(refreshRoot, "refresh");
  refreshRoot.querySelector("button")!.setAttribute("aria-label", "Refresh");
  tooltip(refreshRoot.querySelector("button")!, "Refresh", "action");
  const helpRoot = document.createElement("span");
  const help = mountHelpButton(helpRoot, callbacks.help);
  const settingsRoot = document.createElement("span");
  const settings = mountButton(settingsRoot, {
    label: "",
    variant: "ghost",
    size: "sm",
    onClick: () => callbacks.settings?.(),
  });
  addButtonIcon(settingsRoot, "settings");
  settingsRoot.querySelector("button")!.setAttribute("aria-label", "Settings");
  tooltip(settingsRoot.querySelector("button")!, "Settings");
  const controls = ["Collapse all", "Expand all"].map((label, index) => {
    const target = document.createElement("span");
    const handle = mountButton(target, {
      label: "",
      variant: "outline",
      onClick: () => callbacks.collapse?.(undefined, index === 0),
    });
    addButtonIcon(target, (["collapse", "expand"] as const)[index]!);
    target.querySelector("button")!.setAttribute("aria-label", label);
    tooltip(target.querySelector("button")!, label);
    headingActions.append(target);
    return handle;
  });
  layout.utilities.append(settingsRoot, helpRoot, refreshRoot);
  const refreshTime = mountRefreshTime(layout.utilities);
  layout.actions.append(archiveRoot, newChangeRoot);
  const searchRoot = document.createElement("span");
  searchRoot.className = "board-search";
  let searchValue = "";
  const search = mountSearchField(searchRoot, {
    value: "",
    placeholder: innerWidth <= 640 ? "Search" : "Search changes",
    label: "Search changes",
    onChange: (value) => {
      searchValue = value;
      callbacks.search(value);
    },
  });
  tallyGroup.append(tally);
  heading.append(project, tallyGroup);
  const labelFilterRoot = document.createElement("span");
  labelFilterRoot.className = "board-label-filter";
  const labelFilter = releaseFeatures.boardFiltering
    ? mountLabelFilter(labelFilterRoot, callbacks.filter)
    : null;
  const overflowRoot = document.createElement("span");
  overflowRoot.className = "toolbar-overflow";
  let presentation: BoardState["presentation"] = "board";
  const overflowLabel = "View and section options";
  const overflowItems: ActionMenuRow[] = [
    { id: "board", label: "Card view" },
    { id: "compact", label: "Compact view" },
    { id: "list", label: "List view" },
    { separator: true },
    { id: "collapse", label: "Collapse all" },
    { id: "expand", label: "Expand all" },
  ];
  const overflow = mountActionMenu(
    overflowRoot,
    menus,
    () => ({
      label: overflowLabel,
      identity: JSON.stringify([actionContext, presentation]),
      items: overflowItems,
      select: (id) => {
        if (id === "board" || id === "list" || id === "compact") callbacks.presentation(id);
        else if (id === "collapse" || id === "expand")
          callbacks.collapse?.(undefined, id === "collapse");
      },
    }),
    () => addButtonIcon(overflowRoot, "more"),
    { label: "", name: overflowLabel, variant: "outline", size: "default" },
  );
  toolbar.append(searchRoot, labelFilterRoot, presentations, headingActions, overflowRoot);
  const notices = document.createElement("div");
  const setupNotice = mountAlert(notices);
  header.append(notices, heading, toolbar);
  const contextNotice = document.createElement("p");
  contextNotice.className = "notice";
  contextNotice.textContent =
    "Select an OpenChamber project or worktree to view its OpenSpec changes.";
  const board = document.createElement("section");
  board.className = "board";
  const sections = [...stages, { id: "archived", label: "Archived", action: "" }].map((stage) => {
    const section = document.createElement("section");
    section.className = "stage";
    const label = document.createElement("h2");
    const disclosureRoot = document.createElement("span");
    const disclosureHandle = mountButton(disclosureRoot, {
      label: "",
      variant: "ghost",
      size: "sm",
      onClick: () => callbacks.collapse?.(stage.id),
    });
    addButtonIcon(disclosureRoot, "chevron");
    const disclosure = disclosureRoot.querySelector("button")!;
    label.append(disclosureRoot);
    const grid = document.createElement("div");
    grid.className = "card-grid";
    const empty = document.createElement("p");
    empty.className = "empty-stage";
    section.append(label, grid);
    board.append(section);
    return { stage, disclosure, disclosureHandle, grid, empty };
  });
  body.append(contextNotice, board);
  const cards = new Map<
    string,
    {
      node: HTMLElement;
      titleRow: HTMLElement;
      identity: HTMLElement;
      title: HTMLButtonElement;
      titleText: HTMLElement;
      taskCount: HTMLElement;
      areas: ReturnType<typeof mountAreaBadges>;
      goal: HTMLElement;
      footer: HTMLElement;
      lower: HTMLElement;
      actionRoot: HTMLElement;
      progressRoot: HTMLElement;
      progress: ReturnType<typeof mountProgress>;
      action: ReturnType<typeof mountPrimaryAction>;
      status: HTMLElement;
      current: BoardCard;
      activity: ReturnType<typeof mountActivity>;
    }
  >();
  function paintProgress(entry: typeof cards extends Map<string, infer Entry> ? Entry : never) {
    const { artifacts, value, label } = changeProgress(entry.current.change);
    entry.progressRoot.hidden = !label;
    entry.progressRoot.dataset.phase = artifacts ? "artifacts" : "tasks";
    entry.progress.update({
      value,
      tone: artifacts ? "primary" : undefined,
      label: presentation === "board" ? label : undefined,
    });
    // Omitting the SDK caption also removes its bar name, so retain metric semantics explicitly.
    const bar = entry.progressRoot.querySelector('[role="progressbar"]')!;
    if (label) bar.setAttribute("aria-label", label);
    else bar.removeAttribute("aria-label");
  }
  let focusedControl: HTMLElement | null = null;
  const rememberFocus = (event: FocusEvent) => {
    if (event.target instanceof HTMLElement)
      focusedControl = overflowRoot.contains(event.target) ? overflowRoot : event.target;
  };
  const forgetFocus = (event: FocusEvent) => {
    // The dropdown can disappear before the resize listener runs; its stable root supplies the
    // focus origin when the wide toolbar replaces it.
    const control =
      event.target instanceof Node && overflowRoot.contains(event.target)
        ? overflowRoot
        : event.target;
    if (event.relatedTarget || (control instanceof HTMLElement && control.getClientRects().length))
      focusedControl = null;
  };
  const restoreVisibleFocus = (candidate = focusedControl) => {
    if (
      !candidate ||
      !main.contains(candidate) ||
      (candidate.getClientRects().length && !candidate.matches(".session-activity button:disabled"))
    )
      return;
    if (toolbar.contains(candidate)) {
      if (overflow.trigger.getClientRects().length) overflow.trigger.focus();
      else presentationControls.find(({ value }) => value === presentation)?.button.focus();
    } else
      candidate.closest(".change-card")?.querySelector<HTMLButtonElement>(".card-main")?.focus();
  };
  const resized = () => {
    for (const entry of cards.values()) {
      paintProgress(entry);
      entry.action.reconcileLayout();
    }
    search.update({
      value: searchValue,
      placeholder: innerWidth <= 640 ? "Search" : "Search changes",
    });
    if (overflow.expanded()) {
      overflow.retire();
      if (overflow.trigger.getClientRects().length) overflow.trigger.focus({ preventScroll: true });
      else restoreVisibleFocus(overflow.trigger);
    } else restoreVisibleFocus();
  };
  main.addEventListener("focusin", rememberFocus);
  main.addEventListener("focusout", forgetFocus);
  window.addEventListener("resize", resized);
  function cardFor(item: BoardCard) {
    const cardKey = `${item.archived ? "archived:" : "active:"}${item.change.id}`;
    let entry = cards.get(cardKey);
    if (!entry) {
      const node = document.createElement("article");
      node.className = "change-card";
      const title = document.createElement("button");
      title.className = "card-main";
      title.type = "button";
      const titleText = document.createElement("span");
      titleText.className = "card-title-text";
      title.append(titleText);
      const taskCount = document.createElement("span");
      taskCount.className = "list-task-count";
      title.append(taskCount);
      const progressRoot = document.createElement("div");
      progressRoot.className = "card-phase-progress";
      const progress = mountProgress(progressRoot, { value: 0, label: "Task completion" });
      const actionRoot = document.createElement("span");
      actionRoot.className = "card-actions";
      const action = mountPrimaryAction(actionRoot, menus);
      title.addEventListener("click", () => cards.get(cardKey)?.current.open());
      const status = document.createElement("span");
      status.className = "stale-label";
      const titleRow = document.createElement("div");
      titleRow.className = "card-title-row title-name-row";
      titleRow.append(title);
      const activity = mountActivity(
        titleRow,
        (id) => cards.get(cardKey)?.current.openSession?.(id),
        { trackSlot: !item.archived },
      );
      titleRow.prepend(titleRow.querySelector(".session-activity")!);
      const identity = document.createElement("div");
      identity.className = "list-identity";
      node.append(titleRow, identity);
      const goal = document.createElement("p");
      goal.className = "card-goal";
      node.append(goal);
      const lower = document.createElement("div");
      lower.className = "card-lower";
      node.append(lower);
      const areas = mountAreaBadges(lower, { compact: true });
      const footer = document.createElement("div");
      footer.className = "card-footer";
      footer.append(progressRoot, actionRoot);
      lower.append(footer);
      entry = {
        node,
        titleRow,
        identity,
        title,
        titleText,
        taskCount,
        areas,
        goal,
        footer,
        lower,
        actionRoot,
        progressRoot,
        progress,
        action,
        status,
        current: item,
        activity,
      };
      cards.set(cardKey, entry);
    }
    entry.current = item;
    const nameParent = presentation === "list" ? entry.identity : entry.titleRow;
    if (entry.title.parentElement !== nameParent) {
      const labels = entry.node.querySelector(".affected-areas")!;
      nameParent.append(entry.title);
      if (presentation === "list") entry.identity.append(labels);
      else entry.lower.prepend(labels);
    }
    entry.node.classList.toggle("archived", !!item.archived);
    entry.node.classList.toggle("has-labels", !!item.change.affectedAreas.length);
    entry.activity.update(item.archived ? null : (item.activity ?? null), item.track);
    const change = item.change;
    entry.title.setAttribute("aria-label", change.id);
    const completion = change.totalTasks
      ? `${change.completedTasks} of ${change.totalTasks}`
      : "No tasks";
    entry.taskCount.textContent = completion;
    entry.title.setAttribute(
      "aria-description",
      change.totalTasks ? `${completion} tasks complete` : completion,
    );
    if (entry.titleText.textContent !== change.id) entry.titleText.textContent = change.id;
    entry.areas.update(change.affectedAreas);
    entry.goal.textContent = change.goal ?? "";
    entry.goal.hidden = !change.goal;
    paintProgress(entry);
    if (item.archived) entry.action.dispose();
    else
      entry.action.update({
        id: change.id,
        context: actionContext,
        formFactor,
        stage: change.stage,
        disabled: item.unavailable,
        pending: item.pending,
        action: item.action,
        untrack: item.untrack,
        available: currentAvailable,
      });
    entry.actionRoot.hidden = !!item.archived;
    entry.status.hidden = !item.stale && !item.unavailable;
    const statusParent = presentation === "list" ? entry.title : entry.node;
    if (entry.status.parentElement !== statusParent)
      statusParent.insertBefore(entry.status, presentation === "list" ? null : entry.goal);
    entry.footer.hidden = !!item.archived && entry.progressRoot.hidden;
    entry.lower.hidden =
      !!item.archived && !change.affectedAreas.length && entry.progressRoot.hidden;
    if (item.unavailable) entry.status.textContent = `${change.id} is no longer available.`;
    else if (item.stale)
      entry.status.textContent = `${change.id} is stale; latest summary unavailable.`;
    if (!entry.status.hidden)
      entry.title.setAttribute(
        "aria-description",
        `${entry.title.getAttribute("aria-description")}. ${entry.status.textContent}`,
      );
    return entry.node;
  }
  let currentAvailable: ReadonlySet<Workflow> | null = null;
  let actionContext = "";
  let formFactor: BoardState["formFactor"] = null;
  return {
    get scrollTop() {
      return body.scrollTop;
    },
    set scrollTop(value: number) {
      body.scrollTop = value;
    },
    setVisible(visible: boolean) {
      if (!visible) labelFilter?.close();
      if (main.hidden === !visible) return;
      main.hidden = !visible;
      if (!visible) {
        overflow.reconcile();
        for (const entry of cards.values()) entry.action.reconcileLayout();
      }
    },
    update(state: BoardState) {
      actionContext = state.actionContext;
      formFactor = state.formFactor;
      const focused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      main.dataset.presentation = state.presentation;
      presentation = state.presentation;
      overflow.update({ formFactor });
      for (const { value, button } of presentationControls)
        button.setAttribute("aria-pressed", String(value === state.presentation));
      projectName.textContent =
        state.directory?.split("/").filter(Boolean).at(-1) ?? "No project selected";
      projectRoot.hidden = !state.canCreate;
      currentAvailable = state.available ?? null;
      newChange.update({ disabled: !state.canCreate });
      archive.update({ disabled: !state.canArchive, loading: state.archivePending });
      if (searchValue !== state.search) {
        searchValue = state.search;
        search.update({ value: searchValue });
      }
      tally.textContent = `${state.listedCount} changes · ${state.completedTasks} of ${state.totalTasks} tasks complete`;
      refresh.update({ disabled: !state.directory, loading: state.loading });
      refreshTime.update(state.refreshedAt);
      contextNotice.hidden = !!state.directory;
      setupNotice.update(
        state.canSetup
          ? {
              tone: "warning",
              title: "OpenSpec is not set up",
              body: "Open Settings to set up OpenSpec for this project.",
            }
          : state.setupError
            ? { tone: "error", title: "OpenSpec setup cannot be used", body: state.setupError }
            : null,
      );
      const allCards = [...state.cards, ...(state.archived ?? [])];
      labelFilter?.update(
        state.labelFilter,
        [...new Set(allCards.flatMap(({ change }) => change.affectedAreas))].sort(),
        state.filterContext,
      );
      const ids = new Set(
        allCards.map((item) => `${item.archived ? "archived:" : "active:"}${item.change.id}`),
      );
      for (const [id, entry] of cards) {
        if (ids.has(id)) continue;
        entry.action.dispose();
        entry.progress.dispose();
        entry.areas.dispose();
        entry.activity.dispose();
        entry.node.remove();
        cards.delete(id);
      }
      const query = state.search.trim().toLocaleLowerCase();
      const filter = state.labelFilter;
      const filtered = Boolean(
        query ||
        (labelFilter &&
          (filter.condition === "empty" ||
            filter.condition === "nonempty" ||
            filter.selected.length)),
      );
      const matches = ({ change }: BoardCard) => {
        if (
          !`${change.id} ${change.goal ?? ""} ${change.affectedAreas.join(" ")}`
            .toLocaleLowerCase()
            .includes(query)
        )
          return false;
        if (!labelFilter) return true;
        if (filter.condition === "empty") return change.affectedAreas.length === 0;
        if (filter.condition === "nonempty") return change.affectedAreas.length > 0;
        if (!filter.selected.length) return true;
        const includes = filter.selected.some((label) => change.affectedAreas.includes(label));
        return filter.condition === "contains" ? includes : !includes;
      };
      for (const entry of cards.values()) {
        if (!matches(entry.current)) entry.node.remove();
      }
      for (const { stage, disclosure, disclosureHandle, grid, empty } of sections) {
        const matching = (
          stage.id === "archived" ? (state.archiveError ? [] : (state.archived ?? [])) : state.cards
        )
          .filter(
            (item) => (stage.id === "archived" || item.change.stage === stage.id) && matches(item),
          )
          .sort((a, b) => (a.change.id < b.change.id ? -1 : a.change.id > b.change.id ? 1 : 0));
        disclosureHandle.update({ label: `${stage.label} ${matching.length}` });
        const collapsed = filtered
          ? matching.length === 0
          : (state.collapsed?.[stage.id] ?? stage.id === "archived");
        disclosure.setAttribute("aria-expanded", String(!collapsed));
        grid.hidden = collapsed;
        for (const child of [...grid.children]) {
          if (
            child !== empty &&
            !matching.some(
              (item) =>
                cards.get(`${item.archived ? "archived:" : "active:"}${item.change.id}`)?.node ===
                child,
            )
          )
            child.remove();
        }
        empty.textContent =
          state.loading && !state.settled && state.pendingSummaries
            ? "Loading…"
            : filtered
              ? "No matching changes"
              : "No changes here";
        const archiveError = stage.id === "archived" ? state.archiveError : null;
        if (!matching.length && !archiveError) {
          if (empty.parentElement !== grid) grid.append(empty);
        } else empty.remove();
        matching.forEach((item, index) => {
          const node = cardFor(item);
          const before = grid.children[index] ?? null;
          if (before !== node) grid.insertBefore(node, before);
        });
      }
      if (
        focused?.matches(".card-main") &&
        main.contains(focused) &&
        focused.getClientRects().length &&
        document.activeElement !== focused
      )
        focused.focus({ preventScroll: true });
      restoreVisibleFocus(focused);
      for (const entry of cards.values()) entry.action.reconcileLayout();
    },
    dispose() {
      main.removeEventListener("focusin", rememberFocus);
      main.removeEventListener("focusout", forgetFocus);
      window.removeEventListener("resize", resized);
      setupNotice.dispose();
      for (const entry of cards.values()) {
        entry.action.dispose();
        entry.progress.dispose();
        entry.areas.dispose();
        entry.activity.dispose();
      }
      cards.clear();
      newChange.dispose();
      archive.dispose();
      refresh.dispose();
      help.dispose();
      search.dispose();
      settings.dispose();
      presentationControls.forEach(({ handle }) => handle.dispose());
      controls.forEach((handle) => handle.dispose());
      overflow.dispose();
      labelFilter?.dispose();
      projectButton.dispose();
      sections.forEach((section) => {
        section.disclosureHandle.dispose();
      });
      main.remove();
    },
  };
}
