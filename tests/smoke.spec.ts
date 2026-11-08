import { test, expect } from "@playwright/test";

test("login -> tick -> comment -> reload -> persists", async ({ page }) => {
  await page.goto("/login");

  const passphraseInput = page.getByPlaceholder("Enter your passphrase");
  await expect(passphraseInput).toBeVisible();
  await passphraseInput.fill(process.env.TEST_PASSPHRASE || "ao07");
  await passphraseInput.press("Enter");

  await expect(page).toHaveURL("/");

  // Tick the Morning routine habit
  const morningRoutineRow = page
    .locator('[role="button"]', { hasText: "Morning routine" })
    .first();
  await expect(morningRoutineRow).toBeVisible();
  const initialPressed = await morningRoutineRow.getAttribute("aria-pressed");
  await morningRoutineRow.click();

  // Add a daily reflection note
  const uniqueComment = `Smoke note ${Date.now()}`;
  const noteField = page.getByPlaceholder("A line about today");
  await noteField.click();
  await noteField.fill(uniqueComment);
  await page.getByRole("button", { name: "Add note" }).click();

  await expect(page.getByText(uniqueComment)).toBeVisible();

  // Reload and verify persistence
  await page.reload();
  await expect(page.getByText(uniqueComment)).toBeVisible();
  const afterReloadRow = page
    .locator('[role="button"]', { hasText: "Morning routine" })
    .first();
  const afterPressed = await afterReloadRow.getAttribute("aria-pressed");
  expect(afterPressed).not.toBe(initialPressed);
});

