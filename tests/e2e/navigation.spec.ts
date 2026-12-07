import { expect, test } from "@playwright/test";

import {
  bookPrivateRoom,
  continueStep,
  fillContact,
  freezeToday,
  heading,
  startBooking,
  tripCount,
} from "./helpers.ts";

/** Addresses, Back, refresh and focus. Every route is a real address people can land on. */

test.beforeEach(async ({ page }) => freezeToday(page));

test("checkout addresses send people to the earliest step they still need", async ({ page }) => {
  await page.goto("/book/pay");
  await expect(page).toHaveURL("/trips");
  await page.goto("/booked");
  await expect(page).toHaveURL("/");

  await startBooking(page);
  await page.goto("/book/details");
  await expect(page).toHaveURL("/book/room");
  await page.getByRole("radio", { name: /^Private room/ }).check();
  await page.goto("/book/pay");
  await expect(page).toHaveURL("/book/details");
});

test("after booking, checkout addresses lead to the confirmation", async ({ page }) => {
  await bookPrivateRoom(page);
  await page.goto("/book/room");
  await expect(page).toHaveURL("/booked");
});

test("room-sharing answers aren't kept, so a refresh asks for them again", async ({ page }) => {
  await startBooking(page);
  await page.getByRole("radio", { name: /^Shared twin room/ }).check();
  await continueStep(page);
  await fillContact(page);
  await page.getByRole("radio", { name: "Woman" }).check();
  await page.getByRole("checkbox", { name: "Women" }).check();
  await continueStep(page);
  await expect(page).toHaveURL("/book/pay");

  await page.reload();
  await expect(page).toHaveURL("/book/details");
  await expect(page.getByLabel("Full name", { exact: true })).toHaveValue("Sam Rivera");
  await expect(page.getByRole("radio", { name: "Woman" })).not.toBeChecked();
  const stored = await page.evaluate(() => JSON.stringify(sessionStorage));
  expect(stored).not.toMatch(/woman|women/i);
});

test("filters live in the address: refresh keeps them, Back leaves the list", async ({ page }) => {
  await page.goto("/");
  await page.goto("/trips");
  await page.getByRole("button", { name: "Make something" }).click();
  await expect(page).toHaveURL("/trips?mood=make");
  await page.reload();
  await expect(page.getByRole("button", { name: "Make something" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("heading", { name: tripCount("?mood=make") })).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL("/");
});

test("All trips returns to the same filtered list", async ({ page }) => {
  await page.goto("/trips?mood=eat");
  await page.getByRole("link", { name: "The long table" }).click();
  await page.getByRole("link", { name: "All trips" }).click();
  await expect(page).toHaveURL("/trips?mood=eat");
});

test("each page moves focus to its heading and names the tab", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Discover trips" }).first().click();
  await expect(heading(page)).toBeFocused();
  await expect(page).toHaveTitle("Discover trips | ELSEWHERE CLUB");
  await page.getByRole("link", { name: "The long table" }).click();
  await expect(heading(page)).toBeFocused();
  await expect(page).toHaveTitle("The long table | ELSEWHERE CLUB");
});

test("the landing hero links each picture to its trip, or to the list when dates aren't out", async ({
  page,
}) => {
  await page.goto("/");
  const more = page.getByRole("list", { name: "More trips" });
  await expect(more.getByRole("link")).toHaveCount(4);
  await more.getByRole("link", { name: /^Sweat in Tampere\b.*Hot, cold, repeat$/ }).click();
  await expect(page).toHaveTitle("Hot, cold, repeat | ELSEWHERE CLUB");
  await page.goBack();
  await more.getByRole("link", { name: /^Drum in Dakar\b.*Learn the beat$/ }).click();
  await expect(page).toHaveURL("/trips?country=SN&region=Dakar&city=Dakar");
  await expect(page.getByRole("heading", { name: "Learn the beat" })).toBeVisible();
  await page.goBack();
  await page.getByRole("link", { name: "Clay and salt" }).click();
  await expect(page).toHaveTitle("Clay and salt | ELSEWHERE CLUB");
});

test("unknown addresses, and trips without a page, show not found", async ({ page }) => {
  for (const path of ["/nowhere", "/trips/hut-to-hut", "/trips/the-long-table/extra"]) {
    await page.goto(path);
    await expect(heading(page)).toHaveText("This isn’t the elsewhere you wanted");
  }
  await page.getByRole("link", { name: "Discover trips" }).click();
  await expect(page).toHaveURL("/trips");
});

test("the skip link moves to the main content", async ({ page, isMobile }) => {
  test.skip(isMobile, "Keyboard only");
  await page.goto("/trips");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("button", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await skip.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
});

test("signing out forgets everything", async ({ page }) => {
  await bookPrivateRoom(page);
  await page.goto("/account/profile");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL("/");
  await page.goto("/account");
  await expect(heading(page)).toHaveText("Where to next?");
  await page.goto("/booked");
  await expect(page).toHaveURL("/");
});

test("each feeling on the landing page opens its trips", async ({ page }) => {
  await page.goto("/");
  const moods = page.getByRole("region", { name: "What do you feel like doing?" });
  await moods.getByRole("link", { name: /Get outside/ }).click();
  await expect(page).toHaveURL("/trips?mood=outside");
  await expect(page.getByRole("heading", { name: tripCount("?mood=outside") })).toBeVisible();
});
