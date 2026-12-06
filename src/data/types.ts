import type { PhotoId } from "./photos.ts";

export type Party = "solo" | "two" | "group";
export type Mood = "eat" | "make" | "outside" | "slow" | "night";
export type Pace = "slow" | "balanced" | "full";

export interface Moment {
  time: string;
  title: string;
  text: string;
  /** The day leaves the usual route here, so the timeline bends. */
  detour?: boolean;
}

export interface Departure {
  id: string;
  /** First day, as YYYY-MM-DD. */
  start: string;
  /** Zero means sold out, which offers the waitlist. */
  placesLeft: number;
}

export interface TripDetails {
  length: string;
  intro: string;
  facts: { pace: string; group: string; solo: string; room: string };
  story: string[];
  itinerary: { title: string; moments: Moment[] }[];
  bandPhoto: PhotoId;
  host: { name: string; bio: string[] };
  suited: string[];
  unsuited: string[];
  schedule: string;
  included: string[];
  excluded: string[];
  minimumPeople: number;
  places: number;
  nights: number;
  /** Per person, in whole euros. */
  roomPrice: { shared: number; private: number };
  extraNight: { label: string; text: string; price: number };
  departures: Departure[];
  meeting: { point: string; by: string; travel: string; summary: string };
  visa: { label: string; url: string };
  needsHint: string;
  confirmationTitle: string;
  countdownName: string;
  arrivalNote: string;
  fellowTravellers: { id: string; name: string; text: string }[];
}

export interface TripLocation {
  /** ISO 3166-1 alpha-2, such as "PT". */
  country: string;
  /** Every state or region the trip spends time in. */
  regions: string[];
  /** Towns and cities it visits. Empty when the place lists don’t have them. */
  cities: string[];
}

export interface Trip {
  id: string;
  slug: string;
  title: string;
  /** How the trip is shown, such as “Alentejo, Portugal”. */
  place: string;
  /** Where the place filter finds it. Names match public/places, so a dropdown can pick them. */
  location: TripLocation;
  summary: string;
  photo: PhotoId;
  moods: Mood[];
  days: number;
  pace: Pace;
  groupSize: string;
  priceFrom: number;
  /** Months it runs in, 1 to 12. */
  months: number[];
  suits: Party[];
  /** `null` until the trip has a full page. */
  details: TripDetails | null;
}

export type BookableTrip = Trip & { details: TripDetails };
