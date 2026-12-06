import { expect, test } from "@playwright/test";

import {
  agreeAndPay,
  bookPrivateRoom,
  continueStep,
  fillContact,
  freezeToday,
  heading,
  priceSummary,
  startBooking,
} from "./helpers.ts";

/** The journeys the product exists for: find a trip, book it, manage it. */

test.beforeEach(async ({ page }) => freezeToday(page));

test("a solo traveller books a private room with an early night", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Discover trips" }).first().click();
  await page.getByRole("link", { name: "The long table" }).click();
  await page.getByRole("radio", { name: /15–19 April 2027/ }).check();
  await expect(page).toHaveURL(/date=apr/);
  await continueStep(page);

  await expect(priceSummary(page)).toContainText("Choose a room");
  await page.getByRole("radio", { name: /^Private room/ }).check();
  await expect(priceSummary(page)).toContainText("€1,070");
  await page.getByRole("checkbox", { name: /night/i }).check();
  await expect(priceSummary(page)).toContainText("€1,155");
  await expect(
    page.getByText("With your early night, your dates are 14–19 April 2027."),
  ).toBeVisible();
  await continueStep(page);

  await fillContact(page);
  await continueStep(page);
  await expect(heading(page)).toHaveText("Review and pay");
  await expect(page.getByText("Sam Rivera", { exact: true })).toBeVisible();
  await agreeAndPay(page, "€1,155");

  await expect(page).toHaveURL("/booked", { timeout: 10_000 });
  const receipt = page.getByRole("complementary", { name: "Your booking" });
  await expect(receipt).toContainText(/Reference\s*EC-\d{4}/);
  await expect(receipt).toContainText(/Paid\s*€1,155/);
  await expect(page.getByText(/You’re booked for 14–19 April 2027, Sam Rivera/)).toBeVisible();
});

test("two people book one room, and both names are required", async ({ page }) => {
  await startBooking(page);
  await page.getByRole("radio", { name: "Two of us" }).check();
  await page.getByRole("radio", { name: /^One room, double bed/ }).check();
  await expect(priceSummary(page)).toContainText("€1,780");
  await continueStep(page);

  await fillContact(page);
  await continueStep(page);
  await expect(page.getByRole("group", { name: "Fix 2 things to continue" })).toBeVisible();
  await page.getByLabel("Their full name").fill("Alex Rivera");
  await page.getByLabel("Their email").fill("alex@example.com");
  await continueStep(page);

  await expect(page.getByText("Sam Rivera and Alex Rivera")).toBeVisible();
  await agreeAndPay(page, "€1,780");
  await expect(page).toHaveURL("/booked", { timeout: 10_000 });
});

test("a group organiser pays only their own share, within the places left", async ({ page }) => {
  await startBooking(page, { date: "sep" });
  await page.getByRole("radio", { name: "A group of friends" }).check();
  const add = page.getByRole("button", { name: "Add one person" });
  for (let i = 0; i < 3; i += 1) await add.click();
  await expect(page.getByRole("group", { name: "How many, including you?" })).toContainText("6");
  await expect(add).toHaveAttribute("aria-disabled", "true");

  await page.getByRole("radio", { name: /^Shared twin room/ }).check();
  await expect(priceSummary(page)).toContainText(/Your share\s*€890/);

  // A date with fewer places shrinks the group and says so.
  await page.getByLabel("Date").selectOption("apr");
  await expect(
    page.getByText("This date has 3 places left, so we’ve changed your group to 3."),
  ).toBeVisible();
});

test("from confirmation to cancelling, with the full refund before the deadline", async ({
  page,
}) => {
  await bookPrivateRoom(page);
  await page.getByRole("link", { name: "Go to your trip" }).click();
  await expect(heading(page)).toHaveText("18 weeks until the long table");

  await page.getByRole("button", { name: "Cancel this trip" }).click();
  const confirm = page.getByRole("group", { name: "Cancel The long table?" });
  await expect(confirm).toBeFocused();
  await expect(confirm).toContainText("you’ll get all €1,070 back");
  await confirm.getByRole("button", { name: "Keep my trip" }).click();
  await expect(confirm).toBeHidden();

  await page.getByRole("button", { name: "Cancel this trip" }).click();
  await page.getByRole("button", { name: "Cancel my trip" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "The long table is cancelled" }),
  ).toContainText("We’ll return €1,070 to your card.");
  await expect(heading(page)).toHaveText("Where to next?");
});

test("get ready: tasks count up, and the emergency phone needs a country code", async ({
  page,
}) => {
  await bookPrivateRoom(page);
  await page.getByRole("link", { name: "Go to your trip" }).click();
  const progress = page.getByText(/of 3 done|All done/);
  await expect(progress).toHaveText("0 of 3 done");

  await page.getByRole("button", { name: /Check whether you need a visa/ }).click();
  await page.getByRole("button", { name: "I’ve checked" }).click();
  await page.getByRole("button", { name: /Add your passport/ }).click();
  await page.getByRole("button", { name: "Save passport" }).click();
  await expect(progress).toHaveText("2 of 3 done");

  await page.getByRole("button", { name: /Add an emergency contact/ }).click();
  await page.getByLabel("Their name").fill("Jo Rivera");
  await page.getByLabel("Their phone number").fill("07700 900456");
  await page.getByRole("button", { name: "Save contact" }).click();
  await expect(page.getByLabel("Their phone number")).toHaveAccessibleDescription(
    "Start the number with + and the country code",
  );
  await page.getByLabel("Their phone number").fill("+44 7700 900456");
  await page.getByRole("button", { name: "Save contact" }).click();
  await expect(progress).toHaveText("All done");
});
