import { BRAND } from "../data/brand.ts";
import { useEffect, useLayoutEffect, useSyncExternalStore, type ComponentProps } from "react";

/**
 * A small router: real addresses, Back and Forward, scroll restoration, focus on the new heading,
 * and a lock for moments when leaving would be harmful. Ten flat routes don't need a library.
 */
interface Location {
  path: string;
  search: string;
}

const read = (): Location => ({ path: window.location.pathname, search: window.location.search });

let current = read();
let index: number = window.history.state?.index ?? 0;
let locked = false;
let undoingPop = false;
let arrival: "first" | "new" | "restore" = "first";
const scrollPositions = new Map<string, number>();
const listeners = new Set<() => void>();

window.history.scrollRestoration = "manual";
window.history.replaceState({ index }, "");

function commit() {
  current = read();
  listeners.forEach((listener) => listener());
}

window.addEventListener("popstate", (event) => {
  if (undoingPop) {
    undoingPop = false;
    return;
  }
  const next: number = event.state?.index ?? 0;
  if (locked) {
    undoingPop = true;
    window.history.go(index - next);
    return;
  }
  scrollPositions.set(current.path, window.scrollY);
  index = next;
  arrival = "restore";
  commit();
});

window.addEventListener("beforeunload", (event) => {
  if (locked) event.preventDefault();
});

interface NavigateOptions {
  replace?: boolean;
  /** Return to where the visitor was on that page, for "back to the list" links. */
  restoreScroll?: boolean;
}

export function navigate(
  to: string,
  { replace = false, restoreScroll = false }: NavigateOptions = {},
) {
  if (locked) return;
  scrollPositions.set(current.path, window.scrollY);
  arrival = restoreScroll ? "restore" : "new";
  if (!replace) index += 1;
  window.history[replace ? "replaceState" : "pushState"]({ index }, "", to);
  commit();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useLocation = () => useSyncExternalStore(subscribe, () => current);

/** Blocks links and Back while `active`, and asks before the tab is closed. */
export function useNavigationLock(active: boolean) {
  useEffect(() => {
    locked = active;
    return () => {
      locked = false;
    };
  }, [active]);
}

/** Sets the tab title. On arrival, moves focus to the heading and sets the scroll position. */
export function usePage(title: string) {
  const { path } = useLocation();
  useEffect(() => {
    document.title = title === BRAND ? title : `${title} | ${BRAND}`;
  }, [title]);
  useLayoutEffect(() => {
    if (arrival === "first") return;
    const heading = document.querySelector("h1");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
    window.scrollTo(0, arrival === "restore" ? (scrollPositions.get(path) ?? 0) : 0);
  }, [path]);
}

export function Redirect({ to }: { to: string }) {
  useEffect(() => navigate(to, { replace: true }), [to]);
  return null;
}

type LinkProps = Omit<ComponentProps<"a">, "href"> & { to: string; restoreScroll?: boolean };

export function Link({ to, restoreScroll = false, onClick, ...props }: LinkProps) {
  return (
    <a
      {...props}
      href={to}
      onClick={(event) => {
        onClick?.(event);
        const opensElsewhere =
          event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
        if (event.defaultPrevented || opensElsewhere) return;
        event.preventDefault();
        navigate(to, { restoreScroll });
      }}
    />
  );
}
