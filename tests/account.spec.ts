import { expect, test, type Page } from "@playwright/test";

const email = "sample@example.com";
const password = "sample-pass";

async function fillCredentials(page: Page, value: string) {
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(value);
}

async function signIn(page: Page, remember = false) {
  await page.goto("/login");
  await fillCredentials(page, password);
  await page.getByRole("checkbox", { name: /remember/i }).setChecked(remember);
  await page.getByRole("button", { name: "Sign In" }).click();
  await expect(page).toHaveURL("/");
}

async function logout(page: Page) {
  await page.goto("/logout");
  await page.getByRole("button", { name: "Logout" }).click();
  await expect(page).toHaveURL("/login");
}

test("signup requires explicit acceptance even after reading the terms", async ({ page }) => {
  await page.goto("/register");
  await page.getByLabel("Username").fill("Sample User");
  await fillCredentials(page, password);
  const terms = page.getByRole("checkbox", { name: /I accept/ });
  await page.getByRole("button", { name: "terms and conditions" }).click();
  const dialog = page.getByRole("dialog", { name: "Terms and conditions" });
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();
  await expect(terms).not.toBeChecked();
  const submit = page.getByRole("button", { name: "Create Account" });
  await submit.click();
  await expect(terms).toBeFocused();
  await expect(terms).toHaveJSProperty("required", true);
  await expect(page).toHaveURL("/register");
  await terms.check();
  await submit.click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("button", { name: "Sample User" })).toBeVisible();
});

test("a tab-only login survives reload but a separate tab needs to sign in", async ({ page, context }) => {
  await signIn(page);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  const other = await context.newPage();
  await other.goto("/inbox");
  await expect(other).toHaveURL("/login");
  await expect(other.getByLabel("Email address")).toHaveValue("");
  await expect(other.getByRole("checkbox", { name: /remember/i })).not.toBeChecked();
});

test("remembered login works across tabs until logout invalidates both", async ({ page, context }) => {
  await signIn(page, true);
  const other = await context.newPage();
  await other.goto("/inbox");
  await expect(other.getByRole("navigation", { name: "My Email" })).toBeVisible();
  await logout(page);
  await expect(other).toHaveURL("/login");
  await expect(page.getByLabel("Email address")).toHaveValue(email);
  await expect(page.getByLabel("Password", { exact: true })).toHaveValue("");
  await other.goto("/");
  await expect(other).toHaveURL("/login");
});

test("password changes reject mismatches, reuse and incorrect credentials, then replace the password", async ({ page }) => {
  await signIn(page);
  await page.getByRole("button", { name: "Moni Roy" }).click();
  await page.getByRole("menuitem", { name: "Change Password" }).click();
  const dialog = page.getByRole("dialog", { name: "Change Password" });
  const current = dialog.getByLabel("Current password", { exact: true });
  const next = dialog.getByLabel("New password", { exact: true });
  const confirm = dialog.getByLabel("Confirm new password", { exact: true });
  const save = dialog.getByRole("button", { name: "Change Password" });
  const replacement = "updated-pass";
  await current.fill(password);
  await next.fill(password);
  await confirm.fill(replacement);
  await save.click();
  await expect(dialog.getByRole("alert")).toHaveText("Passwords do not match.");
  await expect(confirm).toBeFocused();

  await confirm.fill(password);
  await save.click();
  await expect(dialog.getByRole("alert")).toContainText("different from your current");
  await expect(next).toBeFocused();

  await current.fill("wrong-pass");
  await next.fill(replacement);
  await confirm.fill(replacement);
  await save.click();
  await expect(dialog.getByRole("alert")).toHaveText("Current password is incorrect.");
  await expect(current).toBeFocused();

  await current.fill(password);
  await save.click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText("Password changed", { exact: true })).toBeVisible();
  await logout(page);
  await fillCredentials(page, password);
  const login = page.getByRole("button", { name: "Sign In" });
  await login.click();
  await expect(page.getByRole("alert")).toHaveText("Incorrect email or password.");
  await fillCredentials(page, replacement);
  await login.click();
  await expect(page).toHaveURL("/");
});
