import { expect, test, type Page } from "@playwright/test";

import { continueStep, fillContact, freezeToday, heading, startBooking } from "./helpers.ts";

/**
 * The payment service's three answers, and the wait in between. `?payment=` makes the stand-in
 * return that answer once (see services/payments.ts).
 */

test.beforeEach(async ({ page }) => freezeToday(page));

async function reachPayment(page: Page, outcome?: "declined" | "sold-out") {
  await startBooking(page, { query: outcome ? `&payment=${outcome}` : "" });
  await page.getByRole("radio", { name: /^Private room/ }).check();
  await continueStep(page);
  await fillContact(page);
  await continueStep(page);
  await page.getByRole("checkbox", { name: "I understand when I can get a refund" }).check();
}

test("while paying: shows progress, and nothing can lead away", async ({ page }) => {
  await reachPayment(page);
  await page.getByRole("button", { name: "Pay €1,070" }).click();

  const pay = page.getByRole("button", { name: "Processing payment…" });
  await expect(pay).toHaveAttribute("aria-busy", "true");
  await expect(
    page.getByText("Please keep this page open while we take your payment.").first(),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /^Change/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Back to your details" })).toHaveCount(0);

  await page.goBack();
  await expect(page).toHaveURL("/book/pay");
  await expect(page).toHaveURL("/booked", { timeout: 10_000 });
});

test("declined: says nothing was charged, keeps the details, and a retry succeeds", async ({
  page,
}) => {
  await reachPayment(page, "declined");
  await page.getByRole("button", { name: "Pay €1,070" }).click();

  const notice = page.getByRole("group", { name: "Your bank declined the payment" });
  await expect(notice).toBeFocused({ timeout: 10_000 });
  await expect(notice).toContainText("You haven’t been charged");
  await expect(page.getByText("Sam Rivera", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page).toHaveURL("/booked", { timeout: 10_000 });
});

test("sold out: no pay button, and the waitlist or another date instead", async ({ page }) => {
  await reachPayment(page, "sold-out");
  await page.getByRole("button", { name: "Pay €1,070" }).click();

  const notice = page.getByRole("group", { name: "The last place has just been booked" });
  await expect(notice).toBeFocused({ timeout: 10_000 });
  await expect(page.getByRole("button", { name: /^Pay|Try again/ })).toHaveCount(0);

  await notice.getByRole("button", { name: "Join the waitlist" }).click();
  await expect(notice.getByRole("status")).toHaveText(
    "You’re on the waitlist. We’ll email sam@example.com.",
  );
  await notice.getByRole("link", { name: "Choose another date" }).click();
  await expect(heading(page)).toHaveText("Who’s coming, and which room?");
});

test("a refresh during payment finishes the same payment, once", async ({ page }) => {
  await reachPayment(page);
  await page.getByRole("button", { name: "Pay €1,070" }).click();
  await expect(page.getByRole("button", { name: "Processing payment…" })).toBeVisible();

  // A reload during payment asks first; accepting it is what we're testing.
  page.once("dialog", (dialog) => dialog.accept());
  await page.reload();
  await expect(page.getByRole("button", { name: "Processing payment…" })).toBeVisible();
  await expect(page).toHaveURL("/booked", { timeout: 10_000 });
  await expect(page.getByRole("complementary", { name: "Your booking" })).toContainText(
    /Paid\s*€1,070/,
  );

  await page.goBack();
  await expect(page).toHaveURL("/booked");
});
