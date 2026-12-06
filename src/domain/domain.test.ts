import assert from "node:assert/strict";
import { test } from "node:test";
import { featuredTrips, findTrip, trips } from "../data/trips.ts";
import type { BookableTrip } from "../data/types.ts";
import { findDeparture, getQuote, startDraft, withDeparture, withParty } from "./booking.ts";
import { countdown, departureDates, refundAmount } from "./dates.ts";
import { readFileSync } from "node:fs";
import { countries } from "../data/countries.ts";
import {
  chipKeys,
  choosePlace,
  filterTrips,
  filtersToPath,
  mostLimiting,
  noFilters,
  noTripsInPlace,
  parseFilters,
  withoutFilter,
} from "./search.ts";
import { emptyContact, noPrivateAnswers, validateDetails } from "./traveller.ts";

const bookable = (id: string) => {
  const trip = findTrip(id);
  assert.ok(trip?.details);
  return trip as BookableTrip;
};
const table = bookable("table");
const clay = bookable("clay");

test("dates and deadlines match the approved design", () => {
  const april = departureDates(table, findDeparture(table, "apr"));
  assert.equal(april.label, "15–19 April 2027");
  assert.equal(april.arrival, "Thursday 15 April");
  assert.equal(april.fullRefundBy, "16 March");
  assert.equal(april.halfRefundBy, "1 April");
  const early = departureDates(clay, findDeparture(clay, "oct"), true);
  assert.equal(early.label, "1–7 October 2027");
  assert.equal(early.arrival, "Friday 1 October");
  assert.equal(early.tripRange, "2–7 October");
  assert.equal(early.fullRefundBy, "2 September");
});

test("refunds step down, and the deadline day still counts", () => {
  const dates = departureDates(table, findDeparture(table, "apr"));
  assert.equal(refundAmount(890, dates, new Date("2027-03-16T23:00:00Z")), 890);
  assert.equal(refundAmount(890, dates, new Date("2027-03-17T00:00:00Z")), 445);
  assert.equal(refundAmount(890, dates, new Date("2027-04-02T00:00:00Z")), 0);
});

test("countdown changes unit as the trip gets close", () => {
  const arrival = new Date("2027-04-15T00:00:00Z");
  assert.equal(
    countdown("the long table", arrival, new Date("2026-12-04T12:00:00Z")),
    "18 weeks until the long table",
  );
  assert.equal(
    countdown("the long table", arrival, new Date("2027-04-14T12:00:00Z")),
    "One day until the long table",
  );
  assert.equal(
    countdown("the long table", arrival, new Date("2027-04-15T12:00:00Z")),
    "It’s time for the long table",
  );
});

test("no price until a room is chosen, then totals include the early night", () => {
  let draft = startDraft(table, "apr", null, null);
  assert.equal(draft.room, null);
  assert.equal(getQuote(table, draft), null);
  draft = { ...draft, room: "private", arriveEarly: true };
  assert.equal(getQuote(table, draft)?.total, 1155);
  const pair = { ...withParty(draft, "two"), room: "double" as const };
  assert.equal(getQuote(table, pair)?.total, 1780 + 170);
});

test("changing who's coming keeps a private room and clears the rest", () => {
  const draft = { ...startDraft(table, "apr", null, null), room: "private" as const };
  assert.equal(withParty(draft, "group").room, "private");
  assert.equal(withParty(draft, "two").room, null);
  assert.equal(withParty({ ...draft, room: "shared" }, "group").room, null);
});

test("group size follows the places left", () => {
  const draft = { ...startDraft(table, "sep", null, "group"), groupCount: 6 };
  assert.equal(withDeparture(table, draft, "apr").groupCount, 3);
});

test("a new trip starts fresh and ignores a party it doesn't suit", () => {
  const previous = { ...startDraft(table, "apr", null, "group"), room: "private" as const };
  const next = startDraft(clay, "may", previous, "group");
  assert.equal(next.party, "solo");
  assert.equal(next.room, null);
});

// Logic tests use the featured trips, so adding countries to cardTrips.ts doesn't change them.
test("filters combine, ignore accents and suggest what to remove", () => {
  const trips = featuredTrips;
  assert.equal(filterTrips(trips, { ...noFilters, mood: "make" }).length, 3);
  const none = { ...noFilters, mood: "make" as const, price: "600" };
  assert.equal(filterTrips(trips, none).length, 0);
  assert.deepEqual(mostLimiting(trips, none), { key: "price", count: 3 });
});

test("places narrow from country to region to city", () => {
  const trips = featuredTrips;
  const portugal = { ...noFilters, country: "PT" };
  assert.equal(filterTrips(trips, portugal).length, 1);
  assert.equal(filterTrips(trips, { ...portugal, region: "Évora" }).length, 1);
  assert.equal(filterTrips(trips, { ...portugal, region: "Évora", city: "Évora" }).length, 1);
  assert.equal(filterTrips(trips, { ...portugal, region: "Lisbon" }).length, 0);
  assert.equal(filterTrips(trips, { ...noFilters, country: "IT", region: "Campania" }).length, 1);
});

test("a place clears the places inside it, and only the narrowest gets a chip", () => {
  const evora = {
    ...noFilters,
    country: "PT",
    region: "Évora",
    city: "Évora",
    mood: "eat" as const,
  };
  assert.deepEqual(withoutFilter(evora, "country"), { ...noFilters, mood: "eat" });
  assert.deepEqual(withoutFilter(evora, "city"), { ...evora, city: "" });
  assert.deepEqual(choosePlace(evora, "country", "FI"), {
    ...noFilters,
    mood: "eat",
    country: "FI",
  });
  assert.deepEqual(chipKeys(evora), ["city"]);
});

test("a place with no trips says so, and suggests stepping out of it", () => {
  const paris = { ...noFilters, country: "FR", region: "Paris" };
  assert.ok(!noTripsInPlace(trips, { ...noFilters, country: "NG", region: "Lagos" }));
  assert.ok(noTripsInPlace(trips, paris));
  assert.ok(!noTripsInPlace(trips, { ...noFilters, country: "PT", mood: "night" }));
  assert.deepEqual(mostLimiting(trips, paris), { key: "country", count: trips.length });
});

test("every trip's place is in the place lists, so the dropdowns can find it", () => {
  for (const { id, location } of trips) {
    assert.ok(
      countries.some((country) => country.code === location.country),
      id,
    );
    const url = new URL(`../../public/places/${location.country}.json`, import.meta.url);
    const regions: { name: string; cities: string[] }[] = JSON.parse(readFileSync(url, "utf8"));
    for (const name of location.regions)
      assert.ok(
        regions.some((region) => region.name === name),
        `${id} ${name}`,
      );
    for (const city of location.cities)
      assert.ok(
        regions.some((r) => location.regions.includes(r.name) && r.cities.includes(city)),
        `${id} ${city}`,
      );
  }
});

test("every trip has a unique id and slug, and runs in real months", () => {
  assert.equal(new Set(trips.map((trip) => trip.id)).size, trips.length);
  assert.equal(new Set(trips.map((trip) => trip.slug)).size, trips.length);
  for (const trip of trips) {
    assert.ok(
      trip.months.every((month) => month >= 1 && month <= 12),
      trip.id,
    );
    assert.ok(trip.moods.length > 0 && trip.days > 1 && trip.priceFrom > 0, trip.id);
    assert.ok(
      !/'/.test(trip.title + trip.summary + trip.place),
      `${trip.id} uses a straight apostrophe`,
    );
  }
});

test("filters survive the address bar, and unknown values are dropped", () => {
  const filters = { ...noFilters, mood: "eat" as const, who: "solo" as const };
  assert.deepEqual(
    parseFilters(trips, new URL(filtersToPath(filters), "http://x").search),
    filters,
  );
  assert.deepEqual(parseFilters(trips, "?mood=nope&price=1"), noFilters);
  const place = { ...noFilters, country: "SN", region: "Dakar", city: "Dakar" };
  assert.deepEqual(parseFilters(trips, new URL(filtersToPath(place), "http://x").search), place);
  assert.deepEqual(parseFilters(trips, "?country=XX&region=Dakar&city=Dakar"), noFilters);
  assert.deepEqual(parseFilters(trips, "?country=SN&city=Dakar"), { ...noFilters, country: "SN" });
});

test("details are only required when they apply", () => {
  const solo = { ...startDraft(table, "apr", null, null), room: "shared" as const };
  assert.deepEqual(Object.keys(validateDetails(solo, emptyContact, noPrivateAnswers)), [
    "name",
    "email",
    "phone",
    "gender",
    "shareWith",
  ]);
  const contact = {
    ...emptyContact,
    name: "Sam",
    email: "sam@example.com",
    phone: "+44 7700 900123",
  };
  assert.deepEqual(validateDetails({ ...solo, room: "private" }, contact, noPrivateAnswers), {});
  assert.ok(validateDetails(solo, { ...contact, phone: "07700 900123" }, noPrivateAnswers).phone);
});

test("every trip page agrees with its card and its schedule", () => {
  const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const withPages = trips.filter((trip) => trip.details);
  assert.deepEqual(
    withPages.map((trip) => trip.id),
    ["table", "clay", "sauna", "naples"],
  );
  for (const trip of withPages as BookableTrip[]) {
    const { details } = trip;
    assert.equal(details.roomPrice.shared, trip.priceFrom, trip.id);
    assert.equal(details.nights, trip.days - 1, trip.id);
    assert.equal(details.itinerary.length, trip.days, trip.id);
    assert.ok(trip.groupSize.endsWith(`${details.places} people`), trip.id);
    for (const departure of details.departures) {
      const start = new Date(`${departure.start}T12:00:00Z`);
      assert.ok(
        details.schedule.startsWith(`Every trip runs ${weekdays[start.getUTCDay()]}`),
        `${trip.id} ${departure.id}`,
      );
      assert.ok(departure.placesLeft <= details.places, `${trip.id} ${departure.id}`);
    }
  }
});

test("Naples runs Friday to Sunday and is priced from the card", () => {
  const naples = bookable("naples");
  const march = departureDates(naples, findDeparture(naples, "mar"));
  assert.equal(march.label, "12–14 March 2027");
  assert.equal(march.arrival, "Friday 12 March");
  const draft = { ...startDraft(naples, "mar", null, null), room: "private" as const };
  assert.equal(getQuote(naples, { ...draft, arriveEarly: true })?.total, 650 + 80);
});
