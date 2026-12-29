import { expect, test, type Page } from "@playwright/test";

async function openWith(page: Page, path: string, data: Record<string, unknown>) {
  await page.goto("/login");
  await page.evaluate((entries) => {
    for (const [key, value] of Object.entries(entries)) {
      localStorage.setItem(key, JSON.stringify(value));
    }
  }, data);
  await page.goto(path);
}

test("invalid preferences and sign-out flags fall back, partial settings keep valid fields", async ({ page }) => {
  await openWith(page, "/todo", {
    "dashstack.signedOut": "false",
    "dashstack.language": "constructor",
    "dashstack.theme": "sepia",
    "dashstack.settings": { name: "Saved Name", seoTitle: {}, keywords: null },
    "dashstack.notificationsRead": ["/team", {}],
  });
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.getByRole("button", { name: "Saved Name" })).toBeVisible();
  await expect(page).toHaveTitle(/DashStack$/);
  await expect(page.getByRole("button", { name: "Notifications (2)" })).toBeVisible();
});

test("valid empty lists and legacy notification flags survive reload", async ({ page }) => {
  await openWith(page, "/todo", { "dashstack.tasks": [], "dashstack.notificationsRead": true });
  await page.reload();
  await expect(page.getByText("No tasks")).toBeVisible();
  await expect(page.getByRole("button", { name: "Notifications", exact: true })).toBeVisible();
});

test("cross-tab updates and functional setters preserve valid saved tasks", async ({ page, context }) => {
  await page.goto("/todo");
  const task = { id: "saved", name: "Keep this task", done: false, starred: true };
  const other = await context.newPage();
  await other.goto("/todo");
  await other.evaluate((item) => {
    localStorage.setItem("dashstack.tasks", JSON.stringify([null, item, { ...item, id: "bad", name: [1] }]));
  }, task);
  const checkbox = page.getByRole("checkbox", { name: task.name });
  await expect(checkbox).toBeVisible();
  await expect(page.locator(".task-row")).toHaveCount(1);
  await checkbox.check();
  await expect(other.getByRole("checkbox", { name: task.name })).toBeChecked();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("dashstack.tasks")!)))
    .toEqual([{ ...task, done: true }]);
  await other.evaluate(() => localStorage.setItem("dashstack.tasks", "{"));
  await expect(page.getByText("Meeting with CEO")).toBeVisible();
  await other.evaluate(() => localStorage.setItem("dashstack.tasks", "[]"));
  await expect(page.getByText("No tasks")).toBeVisible();
});

test("mail ignores unusable drafts and labels while retaining valid messages", async ({ page }) => {
  const thread = {
    id: "saved", name: "Ada", address: "ada@example.com", subject: "Project notes",
    folder: "inbox", messages: [
      null,
      { text: "Good morning", time: "9:00 AM", files: [null, { id: "file", name: "notes.txt" }] },
    ],
  };
  await openWith(page, "/inbox", {
    "inbox.threads": [
      { ...thread, id: "draft", folder: "draft", messages: [] },
      { ...thread, id: "old", messages: [{ text: {}, time: "bad" }] },
      thread,
    ],
    "inbox.labels": [null, { id: "custom", name: "Saved label" }],
  });
  await expect(page.getByRole("checkbox", { name: "Saved label" })).toBeAttached();
  await page.getByText("Project notes", { exact: true }).click();
  await expect(page.getByText("Good morning")).toBeVisible();
  await expect(page.getByText("notes.txt")).toBeVisible();
});

for (const [route, key, sample] of [
  ["/contact", "dashstack.contacts", "Jason Wood"],
  ["/team", "dashstack.team", "Richard Miles"],
  ["/products/stock", "dashstack.catalog", "Apple Watch Series 4"],
  ["/calendar", "dashstack.events", "Design Conference"],
] as const) {
  test(`falls back when ${key} contains only unusable entries`, async ({ page }) => {
    await openWith(page, route, { [key]: [null, { id: "old", name: {}, images: [] }] });
    await expect(page.getByText(sample, { exact: true }).first()).toBeVisible();
  });
}

test("incomplete demo profiles cannot activate a remembered session", async ({ page }) => {
  await openWith(page, "/login", {
    "dashstack.demoAccount": {
      email: "saved@example.com", salt: "demo", verifier: "demo", remember: "false", session: {},
    },
  });
  await expect(page.locator('input[type="email"]')).toHaveValue("");
});

test("invalid trial dates and invoice recipients are safely ignored", async ({ page }) => {
  await openWith(page, "/pricing", {
    "pricing.trial": { plan: "basic", expires: 1e25 },
    "dashstack.invoiceRecipient": { email: "old@example.com" },
  });
  await expect(page.locator(".pricing-trial")).toHaveCount(3);
  await page.goto("/invoice");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByLabel("Recipient email")).toHaveValue("");
});

test("invalid stored credential formats cannot restore a demo session", async ({ page }) => {
  await openWith(page, "/login", {
    "dashstack.demoAccount": {
      email: "broken@example.com", salt: "x", verifier: "x", remember: true, session: "x",
    },
  });
  await expect(page.locator('input[type="email"]')).toHaveValue("");
});
