import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Draft } from "../domain/booking.ts";
import {
  emptyContact,
  noPrivateAnswers,
  type Contact,
  type PrivateAnswers,
} from "../domain/traveller.ts";

export interface Booking {
  reference: string;
  draft: Draft;
  total: number;
  /** When a group organiser's held places are released. */
  holdUntil: number;
  ready: { visa: boolean; passport: boolean; emergency: { name: string; phone: string } | null };
}

export interface Account {
  visibleToGroup: boolean;
  bio: string;
  blocked: string[];
  reported: string[];
  reminders: boolean;
  news: boolean;
}

export interface AppState {
  draft: Draft | null;
  contact: Contact;
  booking: Booking | null;
  /** Set while a payment is in flight, so a refresh can pick it up again. */
  pendingPayment: string | null;
  cancelled: { title: string; refund: number } | null;
  savedTrips: string[];
  /** Email for each sold-out departure, keyed by `tripId:departureId`. */
  waitlist: Record<string, string>;
  account: Account;
  /** The last list of trips, filters included, for "All trips" links. */
  browsePath: string;
}

const initialState: AppState = {
  draft: null,
  contact: emptyContact,
  booking: null,
  pendingPayment: null,
  cancelled: null,
  savedTrips: [],
  waitlist: {},
  account: {
    visibleToGroup: false,
    bio: "",
    blocked: [],
    reported: [],
    reminders: true,
    news: false,
  },
  browsePath: "/trips",
};

const STORAGE_KEY = "elsewhere-v1";

function load(): AppState {
  try {
    const stored = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "{}");
    return { ...initialState, ...stored };
  } catch {
    return initialState;
  }
}

type Patch = Partial<AppState> | ((state: AppState) => Partial<AppState>);

interface Store {
  state: AppState;
  update: (patch: Patch) => void;
  answers: PrivateAnswers;
  setAnswers: (answers: PrivateAnswers) => void;
  reset: () => void;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(load);
  // Gender, sharing and health answers stay out of `state`, so they're never stored.
  const [answers, setAnswers] = useState(noPrivateAnswers);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage can be blocked or full. The app still works until a refresh.
    }
  }, [state]);

  const update = useCallback((patch: Patch) => {
    setState((previous) => ({
      ...previous,
      ...(typeof patch === "function" ? patch(previous) : patch),
    }));
  }, []);

  const reset = useCallback(() => {
    setState(initialState);
    setAnswers(noPrivateAnswers);
  }, []);

  const store = useMemo(
    () => ({ state, update, answers, setAnswers, reset }),
    [state, update, answers, reset],
  );
  return <StoreContext value={store}>{children}</StoreContext>;
}

export function useStore() {
  const store = use(StoreContext);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}

export const toggleItem = (list: string[], id: string) =>
  list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
