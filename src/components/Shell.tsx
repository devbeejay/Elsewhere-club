import type { ReactNode } from "react";
import { POSITIONING, TAGLINE } from "../data/brand.ts";
import { Link, useLocation } from "../lib/router.tsx";
import { useStore } from "../state/store.tsx";
import { Icon } from "./Icon.tsx";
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

/**
 * The same links on every page outside checkout: all trips, then the booked trip or, before
 * anything is booked, the saved trips, so a bookmark always leads somewhere.
 */
export function SiteNav({ account = true }: { account?: boolean }) {
  const { path } = useLocation();
  const { state } = useStore();
  const saved = state.savedTrips.length;
  return (
    <>
      {path !== "/trips" && <Link to="/trips">All trips</Link>}
      {account && state.booking && <Link to="/account">Your trip</Link>}
      {account && !state.booking && saved > 0 && (
        <Link to="/account/saved">
          <Icon name="bookmark" filled />
          <span>
            Saved <span className="numbers">({saved})</span>
          </span>
        </Link>
      )}
    </>
  );
}

export function Footer({ note, children = TAGLINE }: { note: string; children?: ReactNode }) {
  return (
    <footer className={`${styles.footer} on-dark`}>
      <div className={`container ${styles.footerRow}`}>
        <div className={styles.signOff}>
          <p className={styles.wordmark}>Elsewhere Club</p>
          <p className="h3">{children}</p>
          <p className={styles.positioning}>{POSITIONING}</p>
        </div>
        <p className="small">
          {note} <Link to="/photo-credits">Photo credits</Link>
        </p>
      </div>
    </footer>
  );
}
