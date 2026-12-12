export const PLAYER_STAGE = "[data-player-stage]";

export const KEY_HANDLERS = [
  "input",
  "textarea",
  "select",
  "[contenteditable]:not([contenteditable='false'])",
  "[role='dialog']",
  "[role='alertdialog']",
  "[role='menu']",
  "[role='menubar']",
  "[role='listbox']",
  "[role='combobox']",
  "[role='slider']",
  "[role='spinbutton']",
  "[role='tablist']",
  "[role='radiogroup']",
  "[role='grid']",
  "[role='tree']",
  "[aria-roledescription='sortable']",
].join(",");

export const SPACE_ACTIVATED = [
  "button",
  "a[href]",
  "summary",
  "[role='button']",
  "[role='link']",
  "[role='checkbox']",
  "[role='switch']",
  "[role='tab']",
  "[role='radio']",
  "[role='option']",
  "[role='menuitem']",
].join(",");

export function handlesOwnKeys(target: Element | null) {
  const handler = target?.closest(KEY_HANDLERS);
  return Boolean(handler && !handler.matches(PLAYER_STAGE));
}

// A control focused by a click, or by a dialog or menu returning focus after one, would otherwise
// keep taking Space from play/pause. Keyboard users still keep focus: any key press ends pointer mode.
export function releaseFocusAfterPointer() {
  let pointerInput = false;
  window.addEventListener(
    "pointerdown",
    () => {
      pointerInput = true;
    },
    true,
  );
  window.addEventListener(
    "keydown",
    () => {
      pointerInput = false;
    },
    true,
  );
  window.addEventListener(
    "focusin",
    ({ target }) => {
      if (!pointerInput || !(target instanceof HTMLElement)) return;
      if (target.matches(SPACE_ACTIVATED) && !handlesOwnKeys(target)) target.blur();
    },
    true,
  );
}
