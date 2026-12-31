import type { ComponentProps } from "react";
import { ShortcutLabel, useShortcut } from "#web/shortcut.tsx";
import type { ShortcutName } from "#web/shortcut.tsx";

const COLORS = {
  main: "bg-teal-800 text-white hover:bg-teal-900",
  plain: "bg-neutral-200 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700",
  danger: "bg-red-700 text-white hover:bg-red-800",
};

type ButtonProps = Omit<ComponentProps<"button">, "className" | "disabled" | "ref"> & {
  color?: keyof typeof COLORS;
  isPending?: boolean;
  shortcut?: ShortcutName;
};

export function Button({
  color = "plain",
  isPending = false,
  type = "button",
  shortcut,
  children,
  ...props
}: ButtonProps) {
  const shortcutProps = useShortcut<HTMLButtonElement>(shortcut);

  return (
    <button
      {...props}
      {...shortcutProps}
      type={type}
      // A disabled button would lose the keyboard focus.
      aria-disabled={isPending}
      className={`min-h-11 cursor-pointer rounded-md px-5 font-semibold aria-disabled:opacity-60 ${COLORS[color]}`}
    >
      {children}
      {shortcut && <ShortcutLabel name={shortcut} />}
    </button>
  );
}
