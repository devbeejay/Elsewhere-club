import type { BookableTrip, Departure } from "../data/types.ts";

const DAY = 86_400_000;
const LOCALE = "en-GB";

/** Trip dates are calendar dates, so all maths is in UTC to avoid time zone shifts. */
const parse = (iso: string) => new Date(`${iso}T00:00:00Z`);
const addDays = (date: Date, days: number) => new Date(date.getTime() + days * DAY);
const format = (date: Date, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(LOCALE, { timeZone: "UTC", ...options }).format(date);

const dayMonth = (date: Date) => format(date, { day: "numeric", month: "long" });

function formatRange(start: Date, end: Date) {
  const sameMonth = start.getUTCMonth() === end.getUTCMonth();
  return `${sameMonth ? start.getUTCDate() : dayMonth(start)}–${dayMonth(end)}`;
}

export interface DepartureDates {
  /** "15–19 April 2027", including an early night if there is one. */
  label: string;
  /** "15–19 April", always the trip itself. */
  tripRange: string;
  /** "Thursday 15 April" */
  arrival: string;
  arrivalDate: Date;
  endDate: Date;
  /** Last day for a full refund, and the day we confirm the trip: 30 days before. */
  fullRefundBy: string;
  fullRefundDate: Date;
  /** Last day for half back: 14 days before. */
  halfRefundBy: string;
  halfRefundDate: Date;
}

export function departureDates(
  trip: BookableTrip,
  departure: Departure,
  arriveEarly = false,
): DepartureDates {
  const start = parse(departure.start);
  const end = addDays(start, trip.days - 1);
  const arrival = addDays(start, arriveEarly ? -1 : 0);
  const fullRefund = addDays(start, -30);
  const halfRefund = addDays(start, -14);
  return {
    label: `${formatRange(arrival, end)} ${end.getUTCFullYear()}`,
    tripRange: formatRange(start, end),
    arrival: format(arrival, { weekday: "long", day: "numeric", month: "long" }).replace(",", ""),
    arrivalDate: arrival,
    endDate: end,
    fullRefundBy: dayMonth(fullRefund),
    fullRefundDate: fullRefund,
    halfRefundBy: dayMonth(halfRefund),
    halfRefundDate: halfRefund,
  };
}

/** A deadline day counts until it ends. */
const isOnOrBefore = (now: Date, deadline: Date) => now.getTime() < addDays(deadline, 1).getTime();

export function refundAmount(total: number, dates: DepartureDates, now: Date) {
  if (isOnOrBefore(now, dates.fullRefundDate)) return total;
  if (isOnOrBefore(now, dates.halfRefundDate)) return total / 2;
  return 0;
}

export function countdown(name: string, arrival: Date, now: Date) {
  const days = Math.ceil((arrival.getTime() - now.getTime()) / DAY);
  if (days >= 14) return `${Math.floor(days / 7)} weeks until ${name}`;
  if (days > 1) return `${days} days until ${name}`;
  if (days === 1) return `One day until ${name}`;
  return `It’s time for ${name}`;
}

/** Shown in the visitor's own time zone, because a hold is an exact moment. */
export const formatDeadline = (timestamp: number) =>
  new Intl.DateTimeFormat(LOCALE, {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(new Date(timestamp));

export const monthName = (month: number) =>
  format(new Date(Date.UTC(2027, month - 1, 1)), { month: "long" });
