import { findTrip } from "../data/trips.ts";
import type { BookableTrip } from "../data/types.ts";
import { findDeparture, getQuote, type Draft } from "../domain/booking.ts";
import { departureDates } from "../domain/dates.ts";
import { hasErrors, validateDetails } from "../domain/traveller.ts";
import type { Booking } from "./store.tsx";
import { useStore } from "./store.tsx";

export const asBookable = (id: string | undefined) => {
  const trip = findTrip(id);
  return trip?.details ? (trip as BookableTrip) : null;
};

/** Everything a screen needs to describe a choice of trip, worked out in one place. */
export function describe(trip: BookableTrip, draft: Draft) {
  const departure = findDeparture(trip, draft.departureId);
  return {
    trip,
    draft,
    departure,
    dates: departureDates(trip, departure, draft.arriveEarly),
    quote: getQuote(trip, draft),
  };
}

export function describeBooking(booking: Booking | null) {
  const trip = booking && asBookable(booking.draft.tripId);
  return booking && trip ? { booking, ...describe(trip, booking.draft) } : null;
}

type Step = "room" | "details" | "pay";

/** Sends people to the earliest step they still need, whatever address they arrive on. */
export function useCheckoutStep(step: Step) {
  const { state, answers } = useStore();
  if (state.booking) return { redirect: "/booked" } as const;
  const trip = asBookable(state.draft?.tripId);
  if (!state.draft || !trip) return { redirect: state.browsePath } as const;
  const checkout = describe(trip, state.draft);
  if (step !== "room" && !checkout.quote) return { redirect: "/book/room" } as const;
  const incomplete = hasErrors(validateDetails(state.draft, state.contact, answers));
  // A payment already under way must finish, even though a refresh cleared the private answers.
  if (step === "pay" && incomplete && !state.pendingPayment) {
    return { redirect: "/book/details" } as const;
  }
  return { redirect: null, checkout } as const;
}

export type CheckoutData = ReturnType<typeof describe>;
