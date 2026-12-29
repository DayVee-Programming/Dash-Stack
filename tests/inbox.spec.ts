import { expect, test } from "@playwright/test";

test("Inbox restores page and checked mail after composing and searching", async ({ page }) => {
  await page.goto("/inbox?source=report&page=2");
  const first = page.locator(".mail-select input").first();
  await first.click();
  await expect(first).toBeChecked();
  await page.locator(".mail-folders .primary-btn").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(first).toBeChecked();
  await expect(page.getByRole("button", { name: "Next page" })).toBeDisabled();
  await page.locator(".mail-search").fill("Jalal");
  await expect(page.locator(".mail-batch")).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".mail-search")).toHaveValue("Jalal");
  expect(Object.fromEntries(new URL(page.url()).searchParams)).toEqual({ source: "report", q: "Jalal" });
});

test("Closing a saved draft restores the selected row and folder", async ({ page }) => {
  await page.goto("/inbox?folder=draft");
  const first = page.locator(".mail-select input").first();
  await first.click();
  await expect(first).toBeChecked();
  await page.locator(".mail-summary").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.reload();
  await expect(page.locator('.mail-editor input[name="address"]')).not.toHaveValue("");
  await page.goBack();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(first).toBeChecked();
});

test("Invalid mail links cannot select hidden messages or open missing drafts", async ({ page }) => {
  await page.goto("/inbox?folder=constructor&label=unknown&page=-3&thread=missing&selected=missing&compose=&draft=missing");
  await expect(page.locator(".mail-summary")).toHaveCount(12);
  await expect(page.locator(".mail-batch, .mail-thread")).toHaveCount(0);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("Back dismisses permanent deletion and Forward requires a fresh confirmation", async ({ page }) => {
  await page.goto("/inbox?folder=bin");
  const first = page.locator(".mail-select input").first();
  await first.click();
  await expect(first).toBeChecked();
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await page.goBack();
  await expect(dialog).toHaveCount(0);
  await page.goForward();
  await expect(first).toBeChecked();
  await expect(dialog).toHaveCount(0);
});
