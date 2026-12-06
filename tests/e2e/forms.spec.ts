import { expect, test } from "@playwright/test";

import {
  continueStep,
  expectNoAxeViolations,
  fillContact,
  freezeToday,
  startBooking,
} from "./helpers.ts";

/** Validation: nothing is marked wrong too early, every error says how to fix it. */

test.beforeEach(async ({ page }) => freezeToday(page));

test("trip page: continuing without a date points to the dates", async ({ page, isMobile }) => {
  await page.goto("/trips/the-long-table");
  await page.getByRole("button", { name: isMobile ? "Choose a date" : "Continue" }).click();
  await expect(page.getByRole("radio", { name: /15–19 April 2027/ })).toBeFocused();
  if (!isMobile) await expect(page.getByRole("alert")).toHaveText("Choose a date to continue.");
});

test("room: continuing without a room explains and moves focus there", async ({ page }) => {
  await startBooking(page);
  await continueStep(page);
  await expect(page.getByRole("alert")).toHaveText("Choose a room to continue.");
  await expect(page.getByRole("radio", { name: /^Shared twin room/ })).toBeFocused();
  await expect(page).toHaveURL("/book/room");
});

test("room: switching party clears a room that no longer means the same", async ({ page }) => {
  await startBooking(page);
  await page.getByRole("radio", { name: /^Shared twin room/ }).check();
  await page.getByRole("radio", { name: "Two of us" }).check();
  await expect(
    page.getByText(
      "The rooms are different now, so we’ve cleared your choice. Please choose again.",
    ),
  ).toBeVisible();

  // A private room means the same alone or in a group, so it stays.
  await page.getByRole("radio", { name: "Just me" }).check();
  await page.getByRole("radio", { name: /^Private room/ }).check();
  await page.getByRole("radio", { name: "A group of friends" }).check();
  await expect(page.getByRole("radio", { name: /^Private room/ })).toBeChecked();
});

test("details: a summary lists every problem in page order and links to each field", async ({
  page,
}) => {
  await startBooking(page);
  await page.getByRole("radio", { name: /^Shared twin room/ }).check();
  await continueStep(page);
  await expect(page.getByRole("alert")).toHaveCount(0);
  await continueStep(page);

  const summary = page.getByRole("group", { name: "Fix 5 things to continue" });
  await expect(summary).toBeFocused();
  await expect(summary.getByRole("button")).toHaveText([
    "Enter your full name",
    "Enter your email",
    "Enter your mobile number",
    "Choose how you describe yourself",
    "Choose who you’re comfortable sharing with",
  ]);
  await expectNoAxeViolations(page);

  await summary.getByRole("button", { name: "Enter your email" }).click();
  await expect(page.getByLabel("Email", { exact: true })).toBeFocused();
});

test("details: format errors are specific, linked to the field, and clear once fixed", async ({
  page,
}) => {
  await startBooking(page);
  await page.getByRole("radio", { name: /^Private room/ }).check();
  await continueStep(page);
  await fillContact(page, { email: "sam@example", phone: "07700 900123" });
  await continueStep(page);

  const email = page.getByLabel("Email", { exact: true });
  const phone = page.getByLabel("Mobile number");
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(email).toHaveAccessibleDescription(/Enter a full email, such as name@example.com/);
  await expect(phone).toHaveAccessibleDescription(/Start the number with \+ and the country code/);

  await email.fill("sam@example.com");
  await expect(email).not.toHaveAttribute("aria-invalid");
  await phone.fill("+44 7700 900123");
  await expect(page.getByRole("group", { name: /^Fix/ })).toHaveCount(0);
  await continueStep(page);
  await expect(page).toHaveURL("/book/pay");
});

test("pay: the refund box must be ticked, and focus goes to it", async ({ page }) => {
  await startBooking(page);
  await page.getByRole("radio", { name: /^Private room/ }).check();
  await continueStep(page);
  await fillContact(page);
  await continueStep(page);
  await page.getByRole("button", { name: "Pay €1,070" }).click();

  const agree = page.getByRole("checkbox", { name: "I understand when I can get a refund" });
  await expect(agree).toBeFocused();
  await expect(agree).toHaveAccessibleDescription(
    "Tick the box to confirm you understand the refund dates.",
  );
  await expect(page).toHaveURL("/book/pay");
});

test("waitlist: a sold-out date asks for an email, and joining can be undone", async ({
  page,
  isMobile,
}) => {
  await page.goto("/trips/the-long-table?date=may");
  const join = page.getByRole("button", { name: "Join waitlist" });
  await join.click();
  const email = page.getByLabel("Email for the waitlist");
  await expect(email).toBeFocused();
  await expect(email).toHaveAccessibleDescription(/Enter a full email/);

  await email.fill("sam@example.com");
  await join.click();
  await expect(page.getByRole("status").filter({ hasText: "You’re on the waitlist" })).toHaveText(
    "You’re on the waitlist. We’ll email sam@example.com if a place opens.",
  );
  await page.getByRole("button", { name: "Leave waitlist" }).click();
  await expect(page.getByLabel("Email for the waitlist")).toBeVisible();
  if (isMobile) await expect(page.getByText("Sold out. Join the waitlist")).toBeVisible();
});

test("profile: an invalid email isn't saved; a valid one is, and is used next booking", async ({
  page,
}) => {
  await page.goto("/account/profile");
  const email = page.getByLabel("Email", { exact: true });
  await page.getByLabel("Full name", { exact: true }).fill("Sam Rivera");
  await email.fill("not-an-email");
  await page.getByLabel("Mobile number").fill("+44 7700 900123");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("group", { name: "Fix one thing to continue" })).toBeFocused();
  await expect(page.getByText("Changes saved.")).toHaveCount(0);

  await email.fill("sam@example.com");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Changes saved.")).toBeVisible();

  await startBooking(page);
  await page.getByRole("radio", { name: /^Private room/ }).check();
  await continueStep(page);
  await expect(page.getByLabel("Email", { exact: true })).toHaveValue("sam@example.com");
});
