import { useEffect, useRef } from "react";
import { handlesOwnKeys, PLAYER_STAGE, SPACE_ACTIVATED } from "../utils/pointerFocus.ts";

export const PLAYER_SHORTCUTS = {
  playPause: { keys: "Space", label: "Space" },
  previous: { keys: "Shift+ArrowLeft", label: "Shift+←" },
  next: { keys: "Shift+ArrowRight", label: "Shift+→" },
  seek: { keys: "ArrowLeft ArrowRight", label: "← →" },
  mute: { keys: "M", label: "M" },
  lyrics: { keys: "L", label: "L" },
  fullscreen: { keys: "F", label: "F" },
};

function scrollsSideways(element: Element | null) {
  if (!element || element === document.body || element === document.documentElement) return false;
  if (element.scrollWidth <= element.clientWidth) return false;
  return ["auto", "scroll"].includes(window.getComputedStyle(element).overflowX);
}

const LETTER_SHORTCUTS: Record<string, "mute" | "lyrics" | "fullscreen"> = {
  m: "mute",
  l: "lyrics",
  f: "fullscreen",
};

function isShortcutBlocked(event: KeyboardEvent, target: Element | null) {
  if (event.defaultPrevented || event.isComposing) return true;
  if (event.ctrlKey || event.metaKey || event.altKey) return true;
  if (handlesOwnKeys(target)) return true;
  return Boolean(document.querySelector(`[aria-modal='true']:not(${PLAYER_STAGE})`));
}

function arrowShortcutFor(event: KeyboardEvent, target: Element | null) {
  if (event.shiftKey) {
    if (event.repeat) return null;
    return event.key === "ArrowLeft" ? "previous" : "next";
  }
  if (scrollsSideways(target)) return null;
  return event.key === "ArrowLeft" ? "seekBack" : "seekForward";
}

function spaceShortcutFor(event: KeyboardEvent, target: Element | null) {
  if (event.shiftKey || event.repeat || target?.closest(SPACE_ACTIVATED)) return null;
  return "playPause" as const;
}

function shortcutFor(event: KeyboardEvent) {
  const target = event.target instanceof Element ? event.target : null;
  if (isShortcutBlocked(event, target)) return null;
  if (event.key === " ") return spaceShortcutFor(event, target);
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    return arrowShortcutFor(event, target);
  }
  if (event.shiftKey || event.repeat) return null;
  return LETTER_SHORTCUTS[event.key.toLowerCase()] ?? null;
}

type PlayerShortcut = NonNullable<ReturnType<typeof shortcutFor>>;

export function usePlayerShortcuts(enabled: boolean, actions: Record<PlayerShortcut, () => void>) {
  const actionsRef = useRef(actions);
  useEffect(() => {
    actionsRef.current = actions;
  });

  useEffect(() => {
    if (!enabled) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      const shortcut = shortcutFor(event);
      if (!shortcut) return;
      event.preventDefault();
      actionsRef.current[shortcut]();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enabled]);
}
