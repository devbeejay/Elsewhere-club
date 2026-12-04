import type { ReactNode } from "react";
import styles from "./BottomBar.module.css";

interface BottomBarProps {
  label: string;
  /** Opens above the row. */
  details?: ReactNode;
  summary: ReactNode;
  action: ReactNode;
}

export function BottomBar({ label, details, summary, action }: BottomBarProps) {
  return (
    <section aria-label={label} className={styles.bar}>
      {details}
      <div className={styles.row}>
        <div>{summary}</div>
        {action}
      </div>
    </section>
  );
}
