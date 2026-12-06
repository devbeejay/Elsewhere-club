import { expect, test } from "@playwright/test";

import { freezeToday } from "./helpers.ts";

/** Finding a trip: moods, filters, search and saving. */

test.beforeEach(async ({ page }) => freezeToday(page));

const count = (page: import("@playwright/test").Page) =>
  page.getByRole("region", { name: "Trips" }).getByRole("heading", { level: 2 });
const cards = (page: import("@playwright/test").Page) =>
  page.getByRole("region", { name: "Trips" }).getByRole("listitem");

test("shows every trip with its price, and marks which have dates", async ({ page }) => {
  await page.goto("/trips");
  await expect(count(page)).toHaveText("8 trips");
  await expect(cards(page)).toHaveCount(8);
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

test("a place search ignores accents, case and spaces", async ({ page }) => {
  await page.goto("/trips");
  await page.getByLabel("Have a place in mind?").fill("  ALENTÉJO ");
  await expect(count(page)).toHaveText("1 trip");
  await expect(cards(page)).toContainText("The long table");
});

test("no results suggests the filter to remove, and removing it brings trips back", async ({
  page,
}) => {
  await page.goto("/trips?mood=make&price=600");
  await expect(count(page)).toHaveText("No trips match");
  await expect(page.getByText("Removing Up to €600 would show 3 trips.")).toBeVisible();
  await page.getByRole("button", { name: "Remove Up to €600" }).click();
  await expect(count(page)).toHaveText("3 trips");
});

test("a filter chip removes just that filter", async ({ page }) => {
  await page.goto("/trips?who=group&pace=slow");
  await page.getByRole("button", { name: "Remove filter: Slow pace" }).click();
  await expect(page).toHaveURL("/trips?who=group");
  await expect(page.getByRole("button", { name: "Remove filter: Slow pace" })).toHaveCount(0);
});

test("made-up filter values in the address are ignored", async ({ page }) => {
  await page.goto("/trips?mood=nope&price=1&who=%3Cscript%3E");
  await expect(count(page)).toHaveText("8 trips");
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
