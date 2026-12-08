import { mountBadge, mountButton, mountTextField } from "@openchamber/sdk/ui";

type Selection = {
  selected: string[];
  available: string[];
  query: string;
  disabled: boolean;
  editing: boolean;
  create?: string;
  emptyMessage?: string;
  caseSensitive?: boolean;
};

export function mountLabelSelector(
  root: HTMLElement,
  callbacks: {
    query: (value: string) => void;
    select: (value: string) => void;
    remove: (value: string) => void;
  },
  name = "Add label",
) {
  const input = mountTextField(root, {
    label: "Labels",
    value: "",
    placeholder: `${name}...`,
    onChange: callbacks.query,
  });
  const control = root.querySelector<HTMLInputElement>("input")!;
  control.setAttribute("aria-label", name);
  const field = control.closest<HTMLElement>(".oc-sdk-field")!;
  const editor = document.createElement("div");
  editor.className = "oc-sdk-input metadata-label-box label-selector";
  const chips = document.createElement("span");
  chips.className = "metadata-chips";
  const choices = document.createElement("div");
  choices.className = "metadata-suggestions";
  editor.append(chips, field, choices);
  root.append(editor);
  let chipSignature = "";
  let choiceSignature = "";
  let chipHandles: { dispose: () => void }[] = [];
  let choiceHandles: { dispose: () => void }[] = [];
  return {
    input,
    control,
    editor,
    update(state: Selection) {
      const nextChips = JSON.stringify([state.selected, state.disabled]);
      if (nextChips !== chipSignature) {
        chipSignature = nextChips;
        chipHandles.forEach((handle) => handle.dispose());
        chipHandles = [];
        chips.replaceChildren();
        for (const label of state.selected) {
          const target = document.createElement("span");
          chips.append(target);
          chipHandles.push(
            mountButton(target, {
              label: "",
              size: "sm",
              variant: "ghost",
              disabled: state.disabled,
              onClick: () => callbacks.remove(label),
            }),
          );
          const button = target.querySelector("button")!;
          button.setAttribute("aria-label", `Remove ${label}`);
          chipHandles.push(
            mountBadge(button.querySelector("span")!, { label: `${label} ×`, tone: "neutral" }),
          );
        }
      }
      const query = state.query.trim().toLowerCase();
      const remaining = state.available.filter(
        (label) =>
          !state.selected.includes(label) &&
          (state.caseSensitive ? label : label.toLowerCase()).includes(query),
      );
      const nextChoices = JSON.stringify([
        remaining,
        state.editing,
        state.disabled,
        state.create,
        state.emptyMessage,
      ]);
      if (nextChoices === choiceSignature) return;
      choiceSignature = nextChoices;
      choiceHandles.forEach((handle) => handle.dispose());
      choiceHandles = [];
      choices.replaceChildren();
      choices.hidden = !state.editing;
      if (!state.editing) return;
      for (const label of remaining) choice(label, label);
      if (state.create) choice(`Add “${state.create}”`, state.create, true);
      if (!choices.childElementCount && state.emptyMessage) {
        const empty = document.createElement("span");
        empty.className = "oc-sdk-popup-empty";
        empty.textContent = state.emptyMessage;
        choices.append(empty);
      }
      choices.hidden = !choices.childElementCount;
      function choice(text: string, label: string, create = false) {
        const target = document.createElement("span");
        choices.append(target);
        choiceHandles.push(
          mountButton(target, {
            label: text,
            size: "sm",
            variant: "ghost",
            disabled: state.disabled,
            onClick: () => callbacks.select(label),
          }),
        );
        const button = target.querySelector("button")!;
        button.classList.replace("oc-sdk-btn", "oc-sdk-option");
        button.querySelector("span")!.classList.add("oc-sdk-option-label");
        if (create) button.classList.add("metadata-create");
        button.onpointerenter = button.onfocus = () => {
          button.dataset.active = "true";
        };
        button.onpointerleave = button.onblur = () => {
          button.dataset.active = String(document.activeElement === button);
        };
      }
    },
    dispose() {
      chipHandles.forEach((handle) => handle.dispose());
      choiceHandles.forEach((handle) => handle.dispose());
      input.dispose();
      editor.remove();
    },
  };
}
