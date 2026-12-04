import type { BookableTrip, Departure, Party } from "../data/types.ts";
import { formatEuro, numberWord } from "../lib/format.ts";

export type RoomId = "shared" | "private" | "double" | "twin" | "separate";

/** What someone has chosen so far. Nothing here is personal. */
export interface Draft {
  tripId: string;
  departureId: string;
  party: Party;
  /** Group size including the organiser. Only used when `party` is "group". */
  groupCount: number;
  /** Starts empty: sharing with a stranger is never chosen for someone. */
  room: RoomId | null;
  arriveEarly: boolean;
}

export interface RoomOption {
  id: RoomId;
  label: string;
  text: string;
  price: number;
}

export const MIN_GROUP = 3;

export const partyOptions: { id: Party; label: string; text: string }[] = [
  { id: "solo", label: "Just me", text: "You’ll meet everyone there." },
  { id: "two", label: "Two of us", text: "One booking and one payment." },
  {
    id: "group",
    label: "A group of friends",
    text: "Three or more. Everyone pays their own share.",
  },
];

/** The first departure with places, so a page never opens on a sold-out date. */
export const findDeparture = (trip: BookableTrip, id: string | null | undefined): Departure => {
  const { departures } = trip.details;
  const found =
    departures.find((departure) => departure.id === id) ??
    departures.find((departure) => departure.placesLeft > 0) ??
    departures[0];
  if (!found) throw new Error(`${trip.title} has no departures`);
  return found;
};

export function roomOptions(trip: BookableTrip, party: Party): RoomOption[] {
  const { shared, private: single } = trip.details.roomPrice;
  const alone: RoomOption = {
    id: "private",
    label: "Private room",
    text: "A double bed and a room to yourself.",
    price: single,
  };
  if (party === "two") {
    const together = "Just the two of you.";
    return [
      { id: "double", label: "One room, double bed", text: together, price: shared * 2 },
      { id: "twin", label: "One room, twin beds", text: together, price: shared * 2 },
      {
        id: "separate",
        label: "Two private rooms",
        text: "A double bed and a room each.",
        price: single * 2,
      },
    ];
  }
  const sharing =
    party === "solo"
      ? "Share with one other solo traveller. Next, you’ll tell us who you’re comfortable sharing with. If nobody matches, the room is yours at no extra cost."
      : "Share with one of your friends. You can pair up once they’ve booked.";
  return [{ id: "shared", label: "Shared twin room", text: sharing, price: shared }, alone];
}

export interface Quote {
  room: RoomOption;
  lines: { label: string; amount: number }[];
  total: number;
  /** Group organisers only ever pay for themselves. */
  totalLabel: "Total" | "Your share";
}

export const extraNightPrice = (trip: BookableTrip, party: Party) =>
  trip.details.extraNight.price * (party === "two" ? 2 : 1);

/** `null` until a room is chosen. */
export function getQuote(trip: BookableTrip, draft: Draft): Quote | null {
  const room = roomOptions(trip, draft.party).find((option) => option.id === draft.room);
  if (!room) return null;
  const { nights, extraNight } = trip.details;
  const lines = [{ label: `${room.label}, ${nights} nights`, amount: room.price }];
  if (draft.arriveEarly) {
    lines.push({
      label: draft.party === "two" ? `${extraNight.label} for two` : extraNight.label,
      amount: extraNightPrice(trip, draft.party),
    });
  }
  return {
    room,
    lines,
    total: lines.reduce((sum, line) => sum + line.amount, 0),
    totalLabel: draft.party === "group" ? "Your share" : "Total",
  };
}

/** Starts a draft, keeping earlier choices only when they're for the same trip. */
export function startDraft(
  trip: BookableTrip,
  departureId: string,
  previous: Draft | null,
  preferredParty: Party | null,
): Draft {
  const departure = findDeparture(trip, departureId);
  if (previous?.tripId === trip.id) return withDeparture(trip, previous, departure.id);
  const party = preferredParty && trip.suits.includes(preferredParty) ? preferredParty : "solo";
  const draft: Draft = {
    tripId: trip.id,
    departureId: departure.id,
    party,
    groupCount: MIN_GROUP,
    room: null,
    arriveEarly: false,
  };
  return draft;
}

export function withDeparture(trip: BookableTrip, draft: Draft, departureId: string): Draft {
  const { placesLeft } = findDeparture(trip, departureId);
  return { ...draft, departureId, groupCount: Math.min(draft.groupCount, placesLeft) };
}

/**
 * A private room means the same thing alone or in a group, so it's kept. Any other room changes
 * meaning with the party, so it's cleared and the page says so.
 */
export function withParty(draft: Draft, party: Party): Draft {
  if (party === draft.party) return draft;
  const keepsRoom = draft.room === "private" && party !== "two";
  return { ...draft, party, room: keepsRoom ? draft.room : null };
}

export const needsRoommate = (draft: Draft) => draft.party === "solo" && draft.room === "shared";

export function roomNote(draft: Draft) {
  if (needsRoommate(draft)) return "Your sharing preferences are saved";
  if (draft.party === "two") return "For the two of you";
  if (draft.room === "shared") return "Pair up once your friends have booked";
  return "A room to yourself";
}

export function roomIntro(trip: BookableTrip, party: Party) {
  if (party === "group") return "Your friends will choose theirs. Prices are per person.";
  const people = party === "two" ? "two people" : "one person";
  return `Prices are for ${people}, ${numberWord(trip.details.nights)} nights.`;
}

export const placesText = (trip: BookableTrip, departure: Departure) =>
  departure.placesLeft === 0
    ? "Sold out. Join the waitlist"
    : `${departure.placesLeft} of ${trip.details.places} places left`;

export const priceText = (amount: number) => `From ${formatEuro(amount)}`;
