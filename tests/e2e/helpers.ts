import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";
import { trips } from "../../src/data/trips.ts";
import { filterTrips, parseFilters } from "../../src/domain/search.ts";
import { plural } from "../../src/lib/format.ts";

/**
 * Shared steps. Tests find things the way people do, by role, label and visible text, so they
 * keep passing when markup or styles change and fail when the experience does.
 */

/** Before every refund deadline in the sample trips, so amounts and countdowns stay fixed. */
export const TODAY = new Date("2026-12-06T10:00:00Z");

export async function freezeToday(page: Page) {
  // Fixes the date only. Timers still run, so the payment stand-in still takes 1.4 seconds.
  await page.clock.setFixedTime(TODAY);
}

export async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(results.violations.map(({ id, nodes }) => ({ id, count: nodes.length }))).toEqual([]);
}

export async function expectNoSidewaysScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

/** The price beside the form on wide screens, or in the bottom bar on phones. */
export const priceSummary = (page: Page) =>
  page
    .getByRole("complementary", { name: "Your trip and price" })
    .or(page.getByRole("region", { name: "Price" }));

export const heading = (page: Page) => page.getByRole("heading", { level: 1 });

/** Opens The long table on a date and continues to the room step. */
export async function startBooking(page: Page, { date = "apr", query = "" } = {}) {
  await page.goto(`/trips/the-long-table?date=${date}${query}`);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(heading(page)).toHaveText("Who’s coming, and which room?");
}

export async function continueStep(page: Page) {
  await page.getByRole("button", { name: "Continue" }).click();
}

export async function fillContact(
  page: Page,
  { name = "Sam Rivera", email = "sam@example.com", phone = "+44 7700 900123" } = {},
) {
  await page.getByLabel("Full name", { exact: true }).fill(name);
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Mobile number").fill(phone);
}

export async function agreeAndPay(page: Page, amount: string) {
  await page.getByRole("checkbox", { name: "I understand when I can get a refund" }).check();
  await page.getByRole("button", { name: `Pay ${amount}` }).click();
}

/** A solo traveller in a private room, all the way to the confirmation. */
export async function bookPrivateRoom(page: Page) {
  await startBooking(page);
  await page.getByRole("radio", { name: /^Private room/ }).check();
  await continueStep(page);
  await fillContact(page);
  await continueStep(page);
  await agreeAndPay(page, "€1,070");
  await expect(page).toHaveURL("/booked", { timeout: 10_000 });
}

/** The count Discover shows for an address, worked out from the data so new trips don't break tests. */
export const tripCount = (search = "") =>
  plural(filterTrips(trips, parseFilters(trips, search)).length, "trip");
