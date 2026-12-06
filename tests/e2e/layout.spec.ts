import { expect, test } from "@playwright/test";

import {
  continueStep,
  expectNoAxeViolations,
  expectNoSidewaysScroll,
  fillContact,
  freezeToday,
  heading,
  startBooking,
  tripCount,
} from "./helpers.ts";

/** Responsive layout, accessibility checks on each screen, and unusual content. */

test.beforeEach(async ({ page }) => freezeToday(page));

const pages = [
  "/",
  "/trips",
  "/trips/the-long-table",
  "/trips/dinner-in-six-stops",
  "/account",
  "/photo-credits",
  "/nowhere",
];

for (const path of pages) {
  test(`${path} has no accessibility violations`, async ({ page }) => {
    await page.goto(path);
    await expect(heading(page)).toBeVisible();
    await expectNoAxeViolations(page);
  });
}

test("each booking step has no accessibility violations", async ({ page }) => {
  await startBooking(page);
  await expectNoAxeViolations(page);
  await page.getByRole("radio", { name: /^Private room/ }).check();
  await continueStep(page);
  await expectNoAxeViolations(page);
  await fillContact(page);
  await continueStep(page);
  await expectNoAxeViolations(page);
});

test.describe("sizes", () => {
  test.skip(({ isMobile }) => isMobile, "Sets its own window sizes");

  test("checkout uses a bottom bar below 64rem and a side panel from there", async ({ page }) => {
    await page.setViewportSize({ width: 1023, height: 900 });
    await startBooking(page);
    await expect(page.getByRole("region", { name: "Price" })).toBeVisible();
    await expect(page.getByRole("complementary", { name: "Your trip and price" })).toHaveCount(0);

    // Rotating a tablet mid-booking keeps the choice.
    await page.getByRole("radio", { name: /^Private room/ }).check();
    await page.setViewportSize({ width: 1024, height: 900 });
    const panel = page.getByRole("complementary", { name: "Your trip and price" });
    await expect(panel).toContainText("€1,070");
    await expect(page.getByRole("region", { name: "Price" })).toHaveCount(0);
  });

  for (const path of [...pages, "/account/profile"]) {
    test(`${path} fits a 320px screen`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(path);
      await expect(heading(page)).toBeVisible();
      await expectNoSidewaysScroll(page);
    });
  }
});

test.describe("phone", () => {
  test.skip(({ isMobile }) => !isMobile, "Phone layout");

  test("filters open as a full page and return focus when closed", async ({ page }) => {
    await page.goto("/trips");
    const open = page.getByRole("button", { name: "Filters", exact: true });
    await open.click();
    await expect(page.getByRole("heading", { name: "Filters" })).toBeFocused();
    await page.getByLabel("Pace").selectOption("slow");
    await expect(page.getByRole("region", { name: "Results" })).toContainText(
      tripCount("?pace=slow"),
    );
    await page.getByRole("button", { name: "Show trips" }).click();
    await expect(page.getByRole("button", { name: "Filters (1)" })).toBeFocused();
  });

  test("the price details open from the bottom bar", async ({ page }) => {
    await startBooking(page);
    await page.getByRole("radio", { name: /^Private room/ }).check();
    const toggle = page.getByRole("button", { name: "Show details" });
    await toggle.click();
    await expect(page.getByRole("button", { name: "Hide details" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await expect(page.getByRole("region", { name: "Price" })).toContainText(
      "Private room, 4 nights",
    );
  });
});

test("names with markup, emoji and long words show as typed without breaking the layout", async ({
  page,
}) => {
  const name = '<img src=x onerror="document.title=1"> Zoë 👩🏽‍💻 ليلى';
  await page.setViewportSize({ width: 360, height: 740 });
  await startBooking(page);
  await page.getByRole("radio", { name: /^Private room/ }).check();
  await continueStep(page);
  await fillContact(page, { name });
  await page.getByLabel("What should we call you? (optional)").fill("W".repeat(60));
  await continueStep(page);

  await expect(page.getByText(name, { exact: true })).toBeVisible();
  await expect(page.locator("main img[src='x']")).toHaveCount(0);
  await expectNoSidewaysScroll(page);
});
