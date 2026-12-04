import type { Mood, Pace, Party, Trip } from "../data/types.ts";
import { monthName } from "./dates.ts";

/** Every filter lives in the address, so results can be shared, refreshed and returned to. */
export interface Filters {
  mood: Mood | "";
  place: string;
  who: Party | "";
  when: string;
  length: "short" | "mid" | "long" | "";
  price: string;
  pace: Pace | "";
}

export type FilterKey = keyof Filters;
export type SelectKey = Exclude<FilterKey, "mood" | "place">;

export const noFilters: Filters = {
  mood: "",
  place: "",
  who: "",
  when: "",
  length: "",
  price: "",
  pace: "",
};

export const moodOptions: { id: Mood; label: string; example: string }[] = [
  { id: "eat", label: "Eat and cook", example: "Bake with a village baker in Portugal" },
  { id: "make", label: "Make something", example: "Throw your first pot on a Greek island" },
  { id: "outside", label: "Get outside", example: "Walk from hut to hut in Slovenia" },
  { id: "slow", label: "Slow down", example: "Swim, sauna and repeat in Finland" },
  { id: "night", label: "Music and nights out", example: "Join a street party in Dakar" },
];

interface SelectFilter {
  key: SelectKey;
  label: string;
  any: string;
  options: { value: string; label: string; chip?: string }[];
}

export function selectFilters(trips: Trip[]): SelectFilter[] {
  const months = [...new Set(trips.flatMap((trip) => trip.months))].sort((a, b) => a - b);
  return [
    {
      key: "who",
      label: "Who’s coming?",
      any: "Anyone",
      options: [
        { value: "solo", label: "Just me" },
        { value: "two", label: "Two of us" },
        { value: "group", label: "A group of friends" },
      ],
    },
    {
      key: "when",
      label: "When?",
      any: "Any month in 2027",
      options: months.map((month) => ({ value: String(month), label: monthName(month) })),
    },
    {
      key: "length",
      label: "How long?",
      any: "Any length",
      options: [
        { value: "short", label: "Up to 3 days" },
        { value: "mid", label: "4 or 5 days" },
        { value: "long", label: "6 days or more" },
      ],
    },
    {
      key: "price",
      label: "Price per person",
      any: "Any price",
      options: [
        { value: "600", label: "Up to €600" },
        { value: "900", label: "Up to €900" },
        { value: "1200", label: "Up to €1,200" },
      ],
    },
    {
      key: "pace",
      label: "Pace",
      any: "Any pace",
      options: [
        { value: "slow", label: "Slow: lots of free time", chip: "Slow pace" },
        { value: "balanced", label: "Balanced: some free time", chip: "Balanced pace" },
        { value: "full", label: "Full: busy days", chip: "Full pace" },
      ],
    },
  ];
}

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

const tests: { [K in FilterKey]: (trip: Trip, value: string) => boolean } = {
  mood: (trip, value) => trip.moods.includes(value as Mood),
  place: (trip, value) => plain(`${trip.place} ${trip.title}`).includes(plain(value)),
  who: (trip, value) => trip.suits.includes(value as Party),
  when: (trip, value) => trip.months.includes(Number(value)),
  length: (trip, value) =>
    value === "short"
      ? trip.days <= 3
      : value === "mid"
        ? trip.days === 4 || trip.days === 5
        : trip.days >= 6,
  price: (trip, value) => trip.priceFrom <= Number(value),
  pace: (trip, value) => trip.pace === value,
};

const keys = Object.keys(noFilters) as FilterKey[];

export const activeKeys = (filters: Filters) => keys.filter((key) => filters[key].trim() !== "");

export const filterTrips = (trips: Trip[], filters: Filters) => {
  const active = activeKeys(filters);
  return trips.filter((trip) => active.every((key) => tests[key](trip, filters[key])));
};

/** With no results, the one filter whose removal shows the most trips. */
export function mostLimiting(trips: Trip[], filters: Filters) {
  const ranked = activeKeys(filters)
    .map((key) => ({ key, count: filterTrips(trips, { ...filters, [key]: "" }).length }))
    .sort((a, b) => b.count - a.count);
  return ranked[0]?.count ? ranked[0] : null;
}

export function filterLabel(trips: Trip[], filters: Filters, key: FilterKey) {
  if (key === "mood") return moodOptions.find((mood) => mood.id === filters.mood)?.label ?? "";
  if (key === "place") return `“${filters.place.trim()}”`;
  const option = selectFilters(trips)
    .find((filter) => filter.key === key)
    ?.options.find((item) => item.value === filters[key]);
  return option?.chip ?? option?.label ?? "";
}

/** Ignores values we don't offer, so an edited address can't break the page. */
export function parseFilters(trips: Trip[], search: string): Filters {
  const params = new URLSearchParams(search);
  const allowed: Record<string, string[]> = { mood: moodOptions.map((mood) => mood.id) };
  for (const filter of selectFilters(trips))
    allowed[filter.key] = filter.options.map((o) => o.value);
  const entries = keys.map((key) => {
    const value = params.get(key) ?? "";
    return [key, key === "place" || allowed[key]?.includes(value) ? value : ""];
  });
  return Object.fromEntries(entries) as Filters;
}

export function filtersToPath(filters: Filters) {
  const params = new URLSearchParams();
  for (const key of keys) if (filters[key]) params.set(key, filters[key]);
  const query = params.toString();
  return query ? `/trips?${query}` : "/trips";
}
