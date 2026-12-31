import { useFormatForDisplay, useHotkeys } from "@tanstack/react-hotkeys";
import { useRef } from "react";

// "Control" is the Control key on macOS too; the library's "Mod" would be Command there.
const SHORTCUTS = {
  add: "Control+A",
  save: "Control+S",
  random: "Control+R",
  delete: "Control+D",
  flag: "Control+F",
} as const;

export type ShortcutName = keyof typeof SHORTCUTS;

/** Returns the props for the button or link that the shortcut presses. */
export function useShortcut<T extends HTMLElement>(name?: ShortcutName) {
  const ref = useRef<T>(null);

  useHotkeys(
    name === undefined ? [] : [{ hotkey: SHORTCUTS[name], callback: () => ref.current?.click() }],
    // The library would otherwise run the action again and again while the owner holds the keys.
    // Behind an open dialog, the button can't be clicked either.
    // useBlockedBrowserShortcuts always holds the same keys, so a shared key is not a conflict.
    {
      requireReset: true,
      enabled: () => document.querySelector("dialog[open]") === null,
      conflictBehavior: "allow",
    },
  );

  return { ref, "aria-keyshortcuts": name && SHORTCUTS[name] };
}

/** Keeps the browser from reloading, or opening its own dialog, where a shortcut has no button. */
export function useBlockedBrowserShortcuts() {
  useHotkeys(
    Object.values(SHORTCUTS).map((hotkey) => ({ hotkey, callback: () => {} })),
    { enabled: false, preventDefault: "always", conflictBehavior: "allow" },
  );
}

export function ShortcutLabel({ name }: { name: ShortcutName }) {
  const format = useFormatForDisplay();

  // aria-keyshortcuts already tells a screen reader the keys.
  return (
    <kbd aria-hidden className="ml-2 text-sm font-normal opacity-80">
      {format(SHORTCUTS[name])}
    </kbd>
  );
}
