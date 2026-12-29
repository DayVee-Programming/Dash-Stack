import { expect, test } from "@playwright/test";

for (const [path, selector] of [
  ["/todo", 'button[aria-label="Edit Task"]'],
  ["/contact", ".person-profile"],
  ["/team", ".person-profile"],
]) {
  test(path + " reopens a saved record from its link and supports Back", async ({ page }) => {
    await page.goto(path + "?source=report");
    await page.locator(selector).first().click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    const name = await dialog.locator("input").first().inputValue();
    expect(new URL(page.url()).searchParams.get("edit")).toBeTruthy();
    await page.reload();
    await expect(dialog.locator("input").first()).toHaveValue(name);
    await page.goBack();
    await expect(dialog).toHaveCount(0);
    await expect(page).toHaveURL(path + "?source=report");
  });
}

test("canceling product deletion leaves the selected record intact", async ({ page }) => {
  await page.goto("/products/stock");
  const first = page.getByRole("button", { name: /^Delete / }).first();
  const name = await first.getAttribute("aria-label");
  await first.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText(name!.slice(7));
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(first).toHaveAttribute("aria-label", name!);
});

test("calendar day and chart filter survive refresh", async ({ page }) => {
  await page.goto("/calendar?date=2028-02-29&view=day");
  await expect(page.getByRole("button", { name: "Day", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page).toHaveURL(/date=2028-03-01/);
  await page.reload();
  await expect(page.getByRole("button", { name: "Day", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.goto("/ui");
  const charts = page.locator(".chart-filter select");
  await charts.selectOption("pie");
  await expect(page).toHaveURL(/filter=pie/);
  await page.reload();
  await expect(charts).toHaveValue("pie");
  await expect(page.locator(".chart-group")).toHaveCount(1);
});
