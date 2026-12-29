import { test, expect } from "@playwright/test";

test("Orders retains filters, sort, page and selected record across navigation", async ({ page }) => {
  await page.goto("/orders?source=report");
  await page.getByRole("button", { name: "Order Status" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Completed" }).click();
  await dialog.getByRole("button", { name: "Apply Now" }).click();
  await page.getByRole("columnheader", { name: "Date" }).getByRole("button").click();
  await page.getByRole("button", { name: "Next page" }).click();
  const first = page.locator("tbody tr").first();
  await expect(page.getByRole("button", { name: "Previous page" })).toBeEnabled();
  const id = await first.locator("td").first().innerText();
  await first.getByRole("button").click();
  await expect(page.getByRole("dialog")).toContainText(id);
  const params = new URL(page.url()).searchParams;
  expect(Object.fromEntries(params)).toMatchObject({
    status: "completed", sort: "date", page: "2", order: id, source: "report",
  });
  await page.reload();
  await expect(page.getByRole("dialog")).toContainText(id);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(first.locator("td").first()).toHaveText(id);
  await page.goBack();
  await expect(page.getByRole("dialog")).toContainText(id);
});

test("bad list parameters cannot break rendering or hide every item", async ({ page }) => {
  await page.goto("/orders?page=-10&date=bogus&status=constructor&sort=__proto__&order=unknown");
  await expect(page.locator("tbody tr")).toHaveCount(9);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Previous page" })).toBeDisabled();
});

test("stock keeps sort and page when editing and resets page on search", async ({ page }) => {
  await page.goto("/products/stock");
  await page.getByRole("columnheader", { name: "Price" }).getByRole("button").click();
  await page.getByRole("button", { name: "Next page" }).click();
  await page.getByRole("button", { name: /^Edit / }).first().click();
  await page.reload();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(page).toHaveURL(/page=2/);
  await page.locator(".inventory-search input").fill("watch");
  await expect(page).toHaveURL(/q=watch/);
  expect(new URL(page.url()).searchParams.has("page")).toBe(false);
  await page.reload();
  await expect(page.locator(".inventory-search input")).toHaveValue("watch");
  await expect(page.locator("[aria-sort=ascending]")).toHaveText(/Price/);
});

test("Inbox links restore multiple labels, selected messages and a conversation", async ({ page }) => {
  await page.goto("/inbox");
  const labels = page.getByRole("group", { name: "Label" });
  await labels.getByRole("checkbox", { name: "Primary" }).click();
  await expect(labels.getByRole("checkbox", { name: "Primary" })).toBeChecked();
  await labels.getByRole("checkbox", { name: "Work" }).click();
  await expect(labels.getByRole("checkbox", { name: "Work" })).toBeChecked();
  const checkbox = page.locator(".mail-select input").first();
  await checkbox.click();
  await expect(checkbox).toBeChecked();
  await page.reload();
  await expect(checkbox).toBeChecked();
  await expect(labels.getByRole("checkbox", { checked: true })).toHaveCount(2);
  await page.locator(".mail-summary").first().click();
  await expect(page.locator(".mail-thread")).toBeVisible();
  await page.reload();
  await expect(page.locator(".mail-thread")).toBeVisible();
  await page.goBack();
  await expect(checkbox).toBeChecked();
});

test("Orders filters, empty state and pager follow saved language", async ({ page }) => {
  await page.goto("/orders");
  for (const [language, title, next] of [
    ["en", "Order Lists", "Next page"],
    ["ru", "Список заказов", "Следующая страница"],
    ["uz", "Buyurtmalar ro‘yxati", "Keyingi sahifa"],
  ]) {
    await page.evaluate(value => localStorage.setItem("dashstack.language", JSON.stringify(value)), language);
    await page.reload();
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    await expect(page.getByRole("button", { name: next })).toBeEnabled();
    await page.goto("/orders?q=zzzzzzz");
    await expect(page.locator("tbody [role=status]")).toBeVisible();
    await page.goto("/orders");
  }
});

test("order search keeps applied filters and sorting while returning to page one", async ({ page }) => {
  await page.goto("/orders?sort=date&dir=desc&status=completed&page=2");
  const search = page.locator("form[role=search] input");
  await search.fill("00001");
  await search.press("Enter");
  await expect(page).toHaveURL(/q=00001/);
  const params = new URL(page.url()).searchParams;
  expect(Object.fromEntries(params)).toMatchObject({ sort: "date", dir: "desc", status: "completed" });
  expect(params.has("page")).toBe(false);
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await expect(page.locator("tbody")).toContainText("00001");
});
