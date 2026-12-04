import { useEffect, useRef, type ReactNode } from "react";
import { classes } from "../lib/format.ts";
import { Icon } from "./Icon.tsx";
import styles from "./Notice.module.css";

interface NoticeProps {
  tone: "info" | "success" | "warning" | "error";
  title?: string;
  role?: "status" | "group";
  /** Moves focus and scrolls here when it appears. A new value moves focus again. */
  focusKey?: number | string;
  children?: ReactNode;
}

export function Notice({ tone, title, role, focusKey, children }: NoticeProps) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (focusKey === undefined) return;
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ block: "center" });
  }, [focusKey]);
  return (
    <section
      ref={ref}
      role={role}
      tabIndex={focusKey === undefined ? undefined : -1}
      aria-label={role === "group" ? title : undefined}
      className={classes(styles.notice, styles[tone])}
    >
      {title && (
        <h2 className={styles.title}>
          {tone === "error" && <Icon name="alert" size={20} stroke={2} />}
          {title}
        </h2>
      )}
      {children}
    </section>
  );
}

interface ErrorSummaryProps {
  /** Field id and message, in page order. */
  errors: { id: string; message: string }[];
  attempt: number;
}

export function ErrorSummary({ errors, attempt }: ErrorSummaryProps) {
  if (!errors.length) return null;
  const title =
    errors.length === 1 ? "Fix one thing to continue" : `Fix ${errors.length} things to continue`;
  return (
    <Notice tone="error" title={title} role="group" focusKey={attempt}>
      <ul className={styles.list}>
        {errors.map((error) => (
          <li key={error.id}>
            <button type="button" onClick={() => document.getElementById(error.id)?.focus()}>
              {error.message}
            </button>
          </li>
        ))}
      </ul>
    </Notice>
  );
}
