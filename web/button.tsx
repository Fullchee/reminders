import type { ComponentProps } from "react";

const COLORS = {
  main: "bg-teal-800 text-white hover:bg-teal-900",
  plain: "bg-neutral-200 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700",
  danger: "bg-red-700 text-white hover:bg-red-800",
};

type ButtonProps = Omit<ComponentProps<"button">, "className" | "disabled"> & {
  color?: keyof typeof COLORS;
  isPending?: boolean;
};

export function Button({ color = "plain", isPending = false, type = "button", ...props }: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      // A disabled button would lose the keyboard focus.
      aria-disabled={isPending}
      className={`min-h-11 cursor-pointer rounded-md px-5 font-semibold aria-disabled:opacity-60 ${COLORS[color]}`}
    />
  );
}
