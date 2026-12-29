import { expect, test, type Locator } from "@playwright/test";

async function bounds(locator: Locator) {
  await expect(locator).toBeVisible();
  return locator.evaluate(element => {
    const { left, right, top, bottom, height } = element.getBoundingClientRect();
    return { left, right, top, bottom, centerY: top + height / 2 };
  });
}

test.use({ viewport: { width: 1440, height: 660 } });

test("sidebar and navbar stay aligned while scrolling the dashboard and navigation", async ({ page }) => {
  await page.goto("/");
  const sidebar = page.locator(".dashboard-sidebar");
  const header = page.locator("header.topbar");
  const deals = page.getByRole("table", { name: "Deals Details" });
  await expect(deals).toBeAttached();
  await page.evaluate(() => document.fonts.ready);
  const initial = await bounds(header);
  const rail = await bounds(sidebar);
  expect(rail.top).toBe(0);
  expect(initial.top).toBe(rail.top);
  expect(initial.left).toBe(rail.right);
  expect(initial.right).toBe(1440);

  await deals.scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await sidebar.evaluate(element => { element.scrollTop = element.scrollHeight; });
  await expect.poll(() => sidebar.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
  for (const [element, original] of [[sidebar, rail], [header, initial]] as const) {
    const position = await bounds(element);
    for (const edge of ["left", "top", "bottom", "right"] as const) {
      expect(Math.abs(position[edge] - original[edge])).toBeLessThan(1);
    }
  }
});

for (const width of [1440, 375]) {
  test(`navbar buttons stay spaced and menus open below their triggers at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 });
    await page.goto("/");
    const actions = page.locator(".top-actions");
    await expect(actions.getByRole("button")).toHaveCount(4);
    await page.evaluate(() => document.fonts.ready);
    const buttons = await actions.getByRole("button").all();
    const header = await bounds(page.locator("header.topbar"));
    let previous = await bounds(page.getByRole("button", { name: "Menu", exact: true }));
    for (const button of buttons) {
      const box = await bounds(button);
      expect(box.left - previous.right).toBeGreaterThanOrEqual(4);
      expect(Math.abs(box.centerY - header.centerY)).toBeLessThanOrEqual(1);
      expect(box.right).toBeLessThanOrEqual(width);
      previous = box;
    }
    for (const name of [/Notifications/, "Language", "Moni Roy"]) {
      const trigger = actions.getByRole("button", { name });
      const anchor = await bounds(trigger);
      await trigger.click();
      const menu = page.getByRole("menu");
      await expect(menu).toBeVisible();
      await expect.poll(async () => Math.abs((await bounds(menu)).top - anchor.bottom - 8)).toBeLessThanOrEqual(1.5);
      await page.keyboard.press("Escape");
      await expect(menu).toBeHidden();
    }
  });
}

test("mobile Deals scrolls horizontally inside the card without widening the page", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  const table = page.getByRole("table", { name: "Deals Details" });
  await table.scrollIntoViewIfNeeded();
  const container = page.locator(".table-container").filter({ has: table });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  expect(await container.evaluate(element => element.scrollWidth > element.clientWidth)).toBe(true);
  await container.evaluate(element => { element.scrollLeft = element.scrollWidth; });
  await expect(table.getByRole("columnheader", { name: "Status" })).toBeInViewport({ ratio: 0.95 });
  expect(await page.evaluate(() => window.scrollX)).toBe(0);
});

test("stock color strips render at their full aspect ratio in both themes", async ({ page }) => {
  await page.goto("/products/stock");
  const stock = page.getByRole("table", { name: "Product Stock" });
  for (const mode of ["light", "dark"]) {
    if (mode === "dark") await page.getByRole("button", { name: "Dark mode" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", mode);
    for (const name of ["Black, gray, pink", "Black, red, blue, yellow", "Burgundy, sky blue, navy, blue", "Blue, black, burgundy"]) {
      const palette = stock.getByRole("img", { name, exact: true }).first();
      await expect(palette).toBeVisible();
      await expect.poll(() => palette.evaluate((img: HTMLImageElement) => {
        const { width, height } = getComputedStyle(img);
        return img.naturalWidth > 0 && parseFloat(height) >= 20 &&
          Math.abs(parseFloat(width) - parseFloat(height) * img.naturalWidth / img.naturalHeight) < 1;
      })).toBe(true);
      if (mode === "dark") await expect(palette).toHaveCSS("background-color", "rgb(255, 255, 255)");
    }
  }
});

test("dark theme keeps the Stack part of the sidebar logo white after reload", async ({ page }) => {
  await page.goto("/");
  const stack = page.getByRole("link", { name: "DashStack" }).locator("svg path").last();
  await expect(stack).toHaveCSS("fill", "rgb(32, 34, 36)");
  await page.getByRole("button", { name: "Dark mode" }).click();
  await expect(stack).toHaveCSS("fill", "rgb(255, 255, 255)");
  await page.reload();
  await expect(stack).toHaveCSS("fill", "rgb(255, 255, 255)");
});

test("Inbox labels show independent checkmarks when selecting and clearing multiple filters", async ({ page }) => {
  await page.goto("/inbox");
  const labels = page.getByRole("group", { name: "Label" });
  const primary = labels.getByRole("checkbox", { name: "Primary" });
  const work = labels.getByRole("checkbox", { name: "Work" });
  async function expectLabel(name: string, checked: boolean) {
    await expect(labels.getByRole("checkbox", { name })).toBeChecked({ checked });
    const checkmark = labels.locator("label").filter({ hasText: name }).locator("svg");
    await expect(checkmark).toHaveCSS("visibility", checked ? "visible" : "hidden");
  }
  await expectLabel("Primary", false);
  await expectLabel("Work", false);
  await primary.click();
  await expect(primary).toBeChecked();
  await work.click();
  await expect(work).toBeChecked();
  await expectLabel("Primary", true);
  await expectLabel("Work", true);
  await primary.click();
  await expect(primary).not.toBeChecked();
  await expectLabel("Primary", false);
  await expectLabel("Work", true);
  await work.click();
  await expect(work).not.toBeChecked();
  await expectLabel("Work", false);
  await expect(page.getByRole("navigation", { name: "My Email" }).getByRole("button", { name: /^Inbox/ }))
    .toHaveAttribute("aria-current", "true");
});
