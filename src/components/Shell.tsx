import type { ReactNode } from "react";
import { Link } from "../lib/router.tsx";
import styles from "./Shell.module.css";

interface ShellProps {
  /** Links or controls on the right of the header. Checkout has none. */
  nav?: ReactNode;
  footer?: ReactNode;
  /** Content fixed outside `main`, such as the bottom bar. */
  after?: ReactNode;
  children: ReactNode;
}

const focusMain = () => {
  const main = document.querySelector("main");
  main?.focus();
  main?.scrollIntoView();
};

export function Shell({ nav, footer, after, children }: ShellProps) {
  return (
    <>
      <button type="button" className={styles.skip} onClick={focusMain}>
        Skip to content
      </button>
      <div className={styles.page}>
        <header className={`${styles.header} on-dark`}>
          <div className={`container ${styles.headerRow}`}>
            <Link to="/" className={styles.logo}>
              Elsewhere Club
            </Link>
            {nav && (
              <nav aria-label="Main" className={styles.nav}>
                {nav}
              </nav>
            )}
          </div>
        </header>
        <main tabIndex={-1} style={{ outline: "none" }}>
          {children}
        </main>
        {after}
      </div>
      {footer}
    </>
  );
}

export function Footer({
  note,
  children = "There’s more beyond the ordinary.",
}: {
  note: string;
  children?: ReactNode;
}) {
  return (
    <footer className={`${styles.footer} on-dark`}>
      <div className={`container ${styles.footerRow}`}>
        <p className="h3">{children}</p>
        <p className="small">
          {note} <Link to="/photo-credits">Photo credits</Link>
        </p>
      </div>
    </footer>
  );
}
