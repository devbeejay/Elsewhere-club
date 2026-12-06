import { countries } from "../data/countries.ts";
import type { Mood, Pace, Party, Trip } from "../data/types.ts";
import { monthName } from "./dates.ts";

/** Every filter lives in the address, so results can be shared, refreshed and returned to. */
export interface Filters {
  mood: Mood | "";
  /** ISO code. Region and city are names from public/places, and each needs the one above it. */
  country: string;
  region: string;
  city: string;
  who: Party | "";
  when: string;
  length: "short" | "mid" | "long" | "";
  price: string;
  pace: Pace | "";
}

/** How many cards Discover shows at first, and how many more each “See more” adds. */
export const PAGE_SIZE = 10;

export type FilterKey = keyof Filters;
export type PlaceKey = "country" | "region" | "city";
export type SelectKey = Exclude<FilterKey, "mood" | PlaceKey>;

/** Broadest first. Clearing one clears the ones below it. */
export const placeKeys: PlaceKey[] = ["country", "region", "city"];
const isPlaceKey = (key: FilterKey): key is PlaceKey => placeKeys.includes(key as PlaceKey);

export const noFilters: Filters = {
  mood: "",
  country: "",
  region: "",
  city: "",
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

export const countryName = (code: string) =>
  countries.find((country) => country.code === code)?.name ?? "";

/** Countries with trips come first in the dropdown, so the list starts with real choices. */
export function countryGroups(trips: Trip[]) {
  const codes = new Set(trips.map((trip) => trip.location.country));
  return {
    withTrips: countries.filter((country) => codes.has(country.code)),
    others: countries.filter((country) => !codes.has(country.code)),
  };
}

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

const tests: { [K in FilterKey]: (trip: Trip, value: string) => boolean } = {
  mood: (trip, value) => trip.moods.includes(value as Mood),
  country: (trip, value) => trip.location.country === value,
  region: (trip, value) => trip.location.regions.some((name) => plain(name) === plain(value)),
  city: (trip, value) => trip.location.cities.some((name) => plain(name) === plain(value)),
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

/** Clears one filter. A place takes the narrower places inside it with it. */
export function withoutFilter(filters: Filters, key: FilterKey): Filters {
  if (!isPlaceKey(key)) return { ...filters, [key]: "" };
  const below = placeKeys.slice(placeKeys.indexOf(key));
  return { ...filters, ...Object.fromEntries(below.map((name) => [name, ""])) };
}

/** Picking a place starts afresh below it: a new country has its own regions. */
export const choosePlace = (filters: Filters, key: PlaceKey, value: string): Filters => ({
  ...withoutFilter(filters, key),
  [key]: value,
});

/** The narrowest place chosen, which is the one worth naming. */
export function deepestPlace(filters: Filters): PlaceKey | null {
  return [...placeKeys].reverse().find((key) => filters[key]) ?? null;
}

/** Filters to show as removable chips. Only the narrowest place gets one, so removing it steps out. */
export const chipKeys = (filters: Filters) =>
  activeKeys(filters).filter(
    (key) => key !== "mood" && (!isPlaceKey(key) || key === deepestPlace(filters)),
  );

/** True when nothing at all is in the chosen place, whatever the other filters say. */
export const noTripsInPlace = (trips: Trip[], filters: Filters) =>
  deepestPlace(filters) !== null &&
  filterTrips(trips, {
    ...noFilters,
    country: filters.country,
    region: filters.region,
    city: filters.city,
  }).length === 0;

/** With no results, the one filter whose removal shows the most trips. */
export function mostLimiting(trips: Trip[], filters: Filters) {
  const ranked = activeKeys(filters)
    .map((key) => ({ key, count: filterTrips(trips, withoutFilter(filters, key)).length }))
    .sort((a, b) => b.count - a.count);
  return ranked[0]?.count ? ranked[0] : null;
}

export function filterLabel(trips: Trip[], filters: Filters, key: FilterKey) {
  if (key === "mood") return moodOptions.find((mood) => mood.id === filters.mood)?.label ?? "";
  if (key === "country") return countryName(filters.country);
  if (key === "region" || key === "city") return filters[key];
  const option = selectFilters(trips)
    .find((filter) => filter.key === key)
    ?.options.find((item) => item.value === filters[key]);
  return option?.chip ?? option?.label ?? "";
}

/**
 * Ignores values we don't offer, so an edited address can't break the page. Region and city
 * names are only checked once their list loads, so here they just need a place above them.
 */
export function parseFilters(trips: Trip[], search: string): Filters {
  const params = new URLSearchParams(search);
  const allowed: Record<string, string[]> = {
    mood: moodOptions.map((mood) => mood.id),
    country: countries.map((country) => country.code),
  };
  for (const filter of selectFilters(trips))
    allowed[filter.key] = filter.options.map((o) => o.value);
  const filters = { ...noFilters };
  for (const key of keys) {
    const value = (params.get(key) ?? "").trim();
    if (key === "region" || key === "city") filters[key] = value.slice(0, 100);
    else if (allowed[key]?.includes(value)) (filters as Record<string, string>)[key] = value;
  }
  if (!filters.country) filters.region = "";
  if (!filters.region) filters.city = "";
  return filters;
}

export function filtersToPath(filters: Filters) {
  const params = new URLSearchParams();
  for (const key of keys) if (filters[key]) params.set(key, filters[key]);
  const query = params.toString();
  return query ? `/trips?${query}` : "/trips";
}
