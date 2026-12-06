import { expect, test } from "@playwright/test";

import { freezeToday, tripCount } from "./helpers.ts";
import { trips } from "../../src/data/trips.ts";
import { PAGE_SIZE } from "../../src/domain/search.ts";

/** Finding a trip: moods, filters, search and saving. */

test.beforeEach(async ({ page }) => freezeToday(page));

const count = (page: import("@playwright/test").Page) =>
  page.getByRole("region", { name: "Trips" }).getByRole("heading", { level: 2 });
const cards = (page: import("@playwright/test").Page) =>
  page.getByRole("region", { name: "Trips" }).getByRole("listitem");

test("shows every trip with its price, and marks which have dates", async ({ page }) => {
  await page.goto("/trips");
  await expect(count(page)).toHaveText(tripCount());
  await expect(cards(page)).toHaveCount(Math.min(PAGE_SIZE, trips.length));
  const table = cards(page).filter({ hasText: "The long table" });
  await expect(table).toContainText("From €890");
  await expect(table.getByRole("link", { name: "The long table" })).toBeVisible();
  const naples = cards(page).filter({ hasText: "Dinner in six stops" });
  await naples.getByRole("link", { name: "Dinner in six stops" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Dinner in six stops");
  await expect(page.getByText("12–14 March 2027").first()).toBeVisible();
  await page.goBack();
  const noPage = cards(page).filter({ hasText: "Hut to hut" });
  await expect(noPage.getByRole("link")).toHaveCount(0);
  await expect(noPage).toContainText("Dates open soon.");
});

test("places narrow from country to region to city, and stepping out widens again", async ({
  page,
}) => {
  await page.goto("/trips");
  const place = page.getByRole("group", { name: "Have a place in mind?" });
  await expect(place.getByLabel("State or region")).toHaveCount(0);

  await place.getByLabel("Country").selectOption({ label: "Portugal" });
  await expect(count(page)).toHaveText("1 trip");
  await place.getByLabel("State or region").selectOption("Évora");
  await place.getByLabel("City or area").selectOption("Évora");
  await expect(page).toHaveURL("/trips?country=PT&region=%C3%89vora&city=%C3%89vora");
  await expect(cards(page)).toContainText("The long table");

  // A new country starts afresh, with its own regions.
  await place.getByLabel("Country").selectOption({ label: "Finland" });
  await expect(page).toHaveURL("/trips?country=FI");
  await expect(place.getByLabel("City or area")).toHaveCount(0);
  await place.getByLabel("State or region").selectOption("Pirkanmaa");
  await expect(cards(page)).toContainText("Hot, cold, repeat");
  await page.getByRole("button", { name: "Remove filter: Pirkanmaa" }).click();
  await expect(page).toHaveURL("/trips?country=FI");
  await expect(page.getByRole("button", { name: "Remove filter: Finland" })).toBeVisible();
});

test("a place without trips says so, and one click shows trips anywhere", async ({ page }) => {
  await page.goto("/trips?country=NG&region=Lagos&city=Ikeja");
  await expect(
    page.getByRole("group", { name: "Have a place in mind?" }).getByLabel("City or area"),
  ).toHaveValue("Ikeja");
  await expect(count(page)).toHaveText("No trips match");
  await expect(page.getByText("We don’t have trips in Ikeja yet.")).toBeVisible();
  await expect(page.getByText(/find us in \d+ countries, and more are on the way\./)).toBeVisible();
  await page.getByRole("button", { name: "Show trips anywhere" }).click();
  await expect(page).toHaveURL("/trips");
  await expect(count(page)).toHaveText(tripCount());
});

test("a region or city that isn’t in the country’s list is dropped", async ({ page }) => {
  await page.goto("/trips?country=PT&region=Atlantis");
  await expect(page).toHaveURL("/trips?country=PT");
});

test("no results suggests the filter to remove, and removing it brings trips back", async ({
  page,
}) => {
  await page.goto("/trips?mood=make&price=600");
  await expect(count(page)).toHaveText("No trips match");
  await expect(
    page.getByText(`Removing Up to €600 would show ${tripCount("?mood=make")}.`),
  ).toBeVisible();
  await page.getByRole("button", { name: "Remove Up to €600" }).click();
  await expect(count(page)).toHaveText(tripCount("?mood=make"));
});

test("a filter chip removes just that filter", async ({ page }) => {
  await page.goto("/trips?who=group&pace=slow");
  await page.getByRole("button", { name: "Remove filter: Slow pace" }).click();
  await expect(page).toHaveURL("/trips?who=group");
  await expect(page.getByRole("button", { name: "Remove filter: Slow pace" })).toHaveCount(0);
});

test("made-up filter values in the address are ignored", async ({ page }) => {
  await page.goto("/trips?mood=nope&price=1&who=%3Cscript%3E");
  await expect(count(page)).toHaveText(tripCount());
  await expect(page.getByRole("button", { name: /^Remove filter/ })).toHaveCount(0);
});

test("saved trips appear in the account and can be removed", async ({ page }) => {
  await page.goto("/trips");
  const save = page.getByRole("button", { name: "Save Clay and salt" });
  await save.click();
  await expect(save).toHaveAttribute("aria-pressed", "true");

  await page.goto("/account/saved");
  await expect(page.getByRole("link", { name: "Clay and salt" })).toBeVisible();
  await page.getByRole("button", { name: "Remove Clay and salt from saved trips" }).click();
  await expect(page.getByText("Nothing saved yet.")).toBeVisible();
});

test("the who filter carries into booking", async ({ page }) => {
  await page.goto("/trips?who=two");
  await page.getByRole("link", { name: "The long table" }).click();
  await page.getByRole("radio", { name: /15–19 April 2027/ }).check();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("radio", { name: "Two of us" })).toBeChecked();
});

test("questions: the first answer shows, each opens by keyboard, and help is one click away", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  const faq = page
    .getByRole("region", { name: "Before you ask" })
    .or(page.locator("section", { has: page.getByRole("heading", { name: "Before you ask" }) }));
  await expect(faq.getByText(/Most of our trips welcome solo travellers/)).toBeVisible();
  const refunds = faq.getByText(/full refund up to 30 days before the trip/);
  await expect(refunds).toBeHidden();

  const question = faq.locator("summary", { hasText: "What if my plans change?" });
  if (isMobile) await question.tap();
  else {
    await question.focus();
    await page.keyboard.press("Enter");
  }
  await expect(refunds).toBeVisible();
  await expect(faq.getByRole("link", { name: "help@elsewhere.example" })).toHaveAttribute(
    "href",
    "mailto:help@elsewhere.example",
  );
});

test("shows ten trips at first, and See more adds the next ten", async ({ page }) => {
  await page.goto("/trips");
  const more = page.getByRole("button", { name: "See more" });
  await expect(page.getByText(`Showing ${PAGE_SIZE} of ${trips.length}`)).toBeVisible();
  await more.click();
  await expect(cards(page)).toHaveCount(Math.min(2 * PAGE_SIZE, trips.length));
  // Focus lands on the first new card, so the next Tab carries on from there.
  await expect(cards(page).nth(PAGE_SIZE).getByRole("heading")).toBeFocused();
  while (await more.isVisible()) await more.click();
  await expect(cards(page)).toHaveCount(trips.length);
  await expect(page.getByText(`Showing ${trips.length} of ${trips.length}`)).toBeVisible();

  // A new filter starts again from the first batch.
  await page.getByRole("button", { name: "Get outside" }).click();
  await expect(cards(page)).toHaveCount(
    Math.min(PAGE_SIZE, Number(tripCount("?mood=outside").split(" ")[0])),
  );
});

test("short lists don't offer See more", async ({ page }) => {
  await page.goto("/trips?country=NG");
  await expect(cards(page)).toHaveCount(2);
  await expect(page.getByRole("button", { name: "See more" })).toHaveCount(0);
  await expect(page.getByText(/^Showing/)).toHaveCount(0);
});
