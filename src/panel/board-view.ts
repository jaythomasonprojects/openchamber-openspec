import { mountButton, mountProgress, mountSearchField } from "@openchamber/sdk/ui";
import type { DerivedChange } from "../model.js";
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
import { mountChangeIndicator } from "./change-indicator.js";

export type BoardCard = {
  change: DerivedChange;
  stale: boolean;
  unavailable: boolean;
  open: () => void;
  pending?: boolean;
  archived?: boolean;
  activity?: Activity | null;
  openSession?: (id: string) => void;
  action: (intent: PrimaryIntent) => void;
};
export type BoardState = {
  presentation: "board" | "list";
  directory: string | null;
  canCreate: boolean;
  canSetup?: boolean;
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
  const presentationControls = (["board", "list"] as const).map((value) => {
    const target = document.createElement("span");
    presentations.append(target);
    const label = value === "board" ? "Board" : "List";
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
  tooltip(refreshRoot.querySelector("button")!, "Refresh");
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
  heading.append(project, tallyGroup, presentations);
  const labelFilterRoot = document.createElement("span");
  labelFilterRoot.className = "board-label-filter";
  const labelFilter = releaseFeatures.boardFiltering
    ? mountLabelFilter(labelFilterRoot, callbacks.filter)
    : null;
  toolbar.append(searchRoot, labelFilterRoot, headingActions);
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
      title: HTMLButtonElement;
      titleText: HTMLElement;
      areas: ReturnType<typeof mountAreaBadges>;
      progressLabel: HTMLElement;
      goal: HTMLElement;
      footer: HTMLElement;
      actionRoot: HTMLElement;
      progressRoot: HTMLElement;
      progress: ReturnType<typeof mountProgress>;
      action: ReturnType<typeof mountPrimaryAction>;
      status: HTMLElement;
      current: BoardCard;
      activity: ReturnType<typeof mountActivity>;
      indicator: ReturnType<typeof mountChangeIndicator>;
      indicatorRoot: HTMLElement;
      sessionRoot: HTMLElement;
      session: ReturnType<typeof mountButton>;
    }
  >();
  let focusedControl: HTMLElement | null = null;
  const rememberFocus = (event: FocusEvent) => {
    focusedControl = event.target instanceof HTMLElement ? event.target : null;
  };
  const forgetFocus = (event: FocusEvent) => {
    if (event.relatedTarget || focusedControl?.getClientRects().length) focusedControl = null;
  };
  const restoreVisibleFocus = (candidate = focusedControl) => {
    if (!candidate || !main.contains(candidate) || candidate.getClientRects().length) return;
    candidate.closest(".change-card")?.querySelector<HTMLButtonElement>(".card-main")?.focus();
  };
  const resized = () => {
    search.update({
      value: searchValue,
      placeholder: innerWidth <= 640 ? "Search" : "Search changes",
    });
    restoreVisibleFocus();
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
      const indicatorRoot = document.createElement("span");
      indicatorRoot.className = "list-indicator";
      const sessionRoot = document.createElement("span");
      sessionRoot.className = "list-session icon-control";
      const session = mountButton(sessionRoot, {
        label: "",
        variant: "ghost",
        size: "sm",
        onClick: () => {
          const current = cards.get(cardKey)?.current;
          if (current?.activity) current.openSession?.(current.activity.sessionId);
        },
      });
      const indicator = mountChangeIndicator(indicatorRoot);
      node.append(indicatorRoot, sessionRoot);
      const progressLabel = document.createElement("p");
      progressLabel.className = "progress-label oc-sdk-progress-label";
      const progressRoot = document.createElement("div");
      const progress = mountProgress(progressRoot, { value: 0, label: "Task completion" });
      const actionRoot = document.createElement("span");
      actionRoot.className = "card-actions";
      const action = mountPrimaryAction(actionRoot);
      title.addEventListener("click", () => cards.get(cardKey)?.current.open());
      const status = document.createElement("p");
      status.className = "stale-label";
      const titleRow = document.createElement("div");
      titleRow.className = "card-title-row title-name-row";
      titleRow.append(title);
      const activity = mountActivity(
        titleRow,
        (id) => cards.get(cardKey)?.current.openSession?.(id),
        { reserveSpace: !item.archived },
      );
      node.append(titleRow);
      const goal = document.createElement("p");
      goal.className = "card-goal";
      node.append(goal);
      const areas = mountAreaBadges(node, { compact: true });
      const footer = document.createElement("div");
      footer.className = "card-footer";
      footer.append(progressLabel, progressRoot, actionRoot, status);
      node.append(footer);
      entry = {
        node,
        title,
        titleText,
        areas,
        progressLabel,
        goal,
        footer,
        actionRoot,
        progressRoot,
        progress,
        action,
        status,
        current: item,
        activity,
        indicator,
        indicatorRoot,
        sessionRoot,
        session,
      };
      cards.set(cardKey, entry);
    }
    entry.current = item;
    entry.node.classList.toggle("archived", !!item.archived);
    entry.node.classList.toggle("has-labels", !!item.change.affectedAreas.length);
    entry.activity.update(item.archived ? null : (item.activity ?? null));
    const change = item.change;
    const activity = item.archived ? null : item.activity;
    const activityLabel = activity
      ? `${activity.state[0]!.toUpperCase() + activity.state.slice(1)}: ${activity.title}`
      : "No current session activity";
    entry.indicator.update({
      completedTasks: change.completedTasks,
      totalTasks: change.totalTasks,
      activity: activity?.state ?? "idle",
      activityLabel,
    });
    const sessionButton = entry.sessionRoot.querySelector("button")!;
    sessionButton.setAttribute("aria-label", activityLabel);
    sessionButton.setAttribute(
      "aria-description",
      change.totalTasks
        ? `${change.completedTasks} of ${change.totalTasks} tasks complete`
        : "No tasks",
    );
    tooltip(
      sessionButton,
      [
        activityLabel,
        change.totalTasks ? `${change.completedTasks} of ${change.totalTasks} tasks complete` : "",
      ]
        .filter(Boolean)
        .join(". "),
    );
    const indicatorParent = activity ? sessionButton : entry.indicatorRoot;
    if (entry.indicator.element.parentElement !== indicatorParent)
      indicatorParent.append(entry.indicator.element);
    entry.indicatorRoot.hidden = !!activity;
    entry.sessionRoot.hidden = !activity;
    if (entry.titleText.textContent !== change.id) entry.titleText.textContent = change.id;
    entry.areas.update(change.affectedAreas);
    entry.goal.textContent = change.goal ?? "";
    entry.goal.hidden = !change.goal;
    const label =
      change.completedArtifacts < change.totalArtifacts
        ? `${change.completedArtifacts} of ${change.totalArtifacts} artefacts`
        : "";
    if (entry.progressLabel.textContent !== label) entry.progressLabel.textContent = label;
    entry.progressLabel.hidden = !label;
    entry.progressRoot.hidden = !change.totalTasks;
    entry.progress.update({
      value: change.totalTasks ? Math.round((100 * change.completedTasks) / change.totalTasks) : 0,
      label: `${change.completedTasks} of ${change.totalTasks} tasks complete`,
    });
    if (item.archived) entry.action.dispose();
    else
      entry.action.update({
        id: change.id,
        stage: change.stage,
        disabled: item.unavailable,
        pending: item.pending,
        action: item.action,
        available: currentAvailable,
      });
    entry.actionRoot.hidden = !!item.archived;
    entry.status.hidden = !item.stale && !item.unavailable;
    entry.footer.hidden = !!item.archived && !label && !change.totalTasks && entry.status.hidden;
    if (item.unavailable) entry.status.textContent = `${change.id} is no longer available.`;
    else if (item.stale)
      entry.status.textContent = `${change.id} is stale; latest summary unavailable.`;
    return entry.node;
  }
  let currentAvailable: ReadonlySet<Workflow> | null = null;
  return {
    get scrollTop() {
      return body.scrollTop;
    },
    set scrollTop(value: number) {
      body.scrollTop = value;
    },
    setVisible(visible: boolean) {
      if (!visible) labelFilter?.close();
      main.hidden = !visible;
    },
    update(state: BoardState) {
      const focused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      main.dataset.presentation = state.presentation;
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
        entry.indicator.dispose();
        entry.session.dispose();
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
      restoreVisibleFocus(focused);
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
        entry.indicator.dispose();
        entry.session.dispose();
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
      labelFilter?.dispose();
      projectButton.dispose();
      sections.forEach((section) => {
        section.disclosureHandle.dispose();
      });
      main.remove();
    },
  };
}
