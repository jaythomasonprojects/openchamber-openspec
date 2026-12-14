import { mountButton, mountTextField } from "@openchamber/sdk/ui";
import { isChangeName } from "../model.js";
import { ServiceRequestError, type Client, type Scope } from "./client.js";
import { addButtonIcon } from "./button-icon.js";
import type { Notify } from "./presentation.js";

type Attempt = { scope: Scope; name: string; goal: string };

export function mountCreateDialog(
  client: Pick<Client, "create" | "list">,
  callbacks: {
    notify: Notify;
    current: () => Scope | null;
    created: (scope: Scope) => void;
  },
) {
  const dialog = document.createElement("dialog");
  const form = document.createElement("form");
  form.className = "section-stack";
  const heading = document.createElement("h2");
  heading.id = "new-change-title";
  dialog.setAttribute("aria-labelledby", heading.id);
  heading.textContent = "New change";
  const nameRoot = document.createElement("div");
  const goalRoot = document.createElement("div");
  const fields = document.createElement("div");
  fields.className = "field-group";
  fields.append(nameRoot, goalRoot);
  let name = "";
  let goal = "";
  let attempt: Attempt | null = null;
  let draftScope: Scope | null = null;
  let generation = 0;
  let disposed = false;
  const nameField = mountTextField(nameRoot, {
    label: "Change name",
    value: "",
    placeholder: "add-change-board",
    mono: true,
    onChange: (value) => {
      name = value;
      nameField.update({ value, error: undefined });
    },
  });
  const goalField = mountTextField(goalRoot, {
    label: "Goal",
    value: "",
    placeholder: "What should this change make possible?",
    multiline: true,
    rows: 4,
    onChange: (value) => {
      goal = value;
      goalField.update({ value, error: undefined });
    },
  });
  const actions = document.createElement("div");
  actions.className = "create-actions";
  const cancelRoot = document.createElement("span");
  const submitRoot = document.createElement("span");
  const dismiss = mountButton(cancelRoot, {
    label: "Cancel",
    variant: "secondary",
    size: "sm",
    onClick: () => dialog.close(),
  });
  const submit = mountButton(submitRoot, {
    label: "Create",
    variant: "default",
    size: "sm",
    onClick: () => void submitChange(),
  });
  addButtonIcon(submitRoot, "create");
  actions.append(cancelRoot, submitRoot);
  form.append(heading, fields, actions);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    void submitChange();
  });
  dialog.append(form);
  document.body.append(dialog);

  const sameContext = (scope: Scope) => {
    const current = callbacks.current();
    return (
      current?.directory === scope.directory &&
      current.root === scope.root &&
      current.planning === scope.planning
    );
  };
  function contextNotice(scope: Scope) {
    return sameContext(scope)
      ? ""
      : ` Return to ${scope.directory} (OpenSpec root ${scope.root}, planning ${scope.planning}) to submit in the original project.`;
  }
  function discardDraft() {
    draftScope = null;
    name = "";
    goal = "";
    nameField.update({ value: "", error: undefined });
    goalField.update({ value: "", error: undefined });
  }
  dialog.addEventListener("close", () => {
    if (!attempt && draftScope && !sameContext(draftScope)) discardDraft();
  });
  function paint() {
    if (disposed) return;
    const current = callbacks.current();
    const origin = attempt?.scope ?? draftScope;
    const usable = origin ? sameContext(origin) : current !== null;
    const busy = attempt !== null;
    nameField.update({ disabled: busy });
    goalField.update({ disabled: busy });
    submit.update({ disabled: busy || !usable, loading: busy });
  }
  async function submitChange() {
    if (attempt || disposed) return;
    const current = callbacks.current();
    if (!current || (draftScope && !sameContext(draftScope))) {
      paint();
      return;
    }
    draftScope = current;
    const submittedName = name.trim();
    const submittedGoal = goal.trim();
    if (!isChangeName(submittedName)) {
      nameField.update({ error: "Use lowercase letters or digits separated by single hyphens." });
      return;
    }
    attempt = { scope: current, name: submittedName, goal: submittedGoal };
    const original = attempt;
    const currentGeneration = ++generation;
    paint();
    try {
      await client.create(original.scope, original.name, original.goal);
      if (disposed || currentGeneration !== generation) return;
      void callbacks.notify("success", "Change created." + contextNotice(original.scope));
      if (sameContext(original.scope)) callbacks.created(original.scope);
      if (dialog.open) dialog.close();
      attempt = null;
      discardDraft();
      paint();
    } catch (caught) {
      if (disposed || currentGeneration !== generation) return;
      let message = caught instanceof Error ? caught.message : "Change could not be created.";
      const knownRejection =
        caught instanceof ServiceRequestError && !caught.outcome && caught.code !== "CLI_TIMEOUT";
      if (!knownRejection) {
        try {
          const listing = await client.list(
            original.scope.directory,
            original.scope.root,
            original.scope.planning,
          );
          message += listing.changes.some((entry) => entry.id === original.name)
            ? " Creation was not confirmed. A matching change already exists in the original project."
            : " Creation was not confirmed. The original project was checked; no matching change was found.";
        } catch (readError) {
          message += ` Creation was not confirmed and its outcome could not be checked. ${readError instanceof Error ? readError.message : "The original project could not be read."} Inspect the original project before another attempt.`;
        }
      }
      if (disposed || currentGeneration !== generation) return;
      attempt = null;
      paint();
      void callbacks.notify("error", message + contextNotice(original.scope));
    }
  }
  return {
    open() {
      if (!disposed && !dialog.open) {
        if (!attempt && draftScope && !sameContext(draftScope)) discardDraft();
        draftScope ??= callbacks.current();
        paint();
        dialog.showModal();
      }
    },
    update: paint,
    dispose() {
      disposed = true;
      generation++;
      dismiss.dispose();
      submit.dispose();
      nameField.dispose();
      goalField.dispose();
      if (dialog.open) dialog.close();
      dialog.remove();
    },
  };
}
