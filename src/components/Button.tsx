import type { ComponentProps } from "react";
import { classes } from "../lib/format.ts";
import { Link } from "../lib/router.tsx";
import styles from "./Button.module.css";

interface Look {
  variant?: "primary" | "secondary" | "danger" | "link";
  full?: boolean;
}

const look = ({ variant = "primary", full }: Look, className?: string) =>
  classes(styles.button, styles[variant], full && styles.full, className);

type ButtonProps = ComponentProps<"button"> & Look & { busy?: boolean };

export function Button({ variant, full, busy = false, className, onClick, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      {...props}
      className={look({ variant, full }, className)}
      aria-busy={busy || undefined}
      // Stays focusable while busy, so keyboard users don't lose their place.
      aria-disabled={busy || props["aria-disabled"]}
      onClick={(event) => {
        if (busy) event.preventDefault();
        else onClick?.(event);
      }}
    />
  );
}

export function ButtonLink({
  variant,
  full,
  className,
  ...props
}: ComponentProps<typeof Link> & Look) {
  return <Link {...props} className={look({ variant, full }, className)} />;
}
