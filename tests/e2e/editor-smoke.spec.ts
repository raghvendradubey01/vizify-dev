import { expect, test } from "@playwright/test";

test.describe("guest Resume Studio", () => {
  test("loads without browser errors and updates the live preview", async ({ page }) => {
    const browserErrors: string[] = [];

    page.on("console", (message) => {
      if (message.type() === "error") browserErrors.push(message.text());
    });
    page.on("pageerror", (error) => browserErrors.push(error.message));

    await page.goto("/editor?guest=1");

    await expect(page.getByRole("button", { name: "Edit" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.locator('[aria-busy="true"]')).toHaveCount(0);

    await page.getByRole("button", { name: "Quick Form" }).click();
    const fullName = page.getByLabel("Full name");

    const preview = page.frameLocator('iframe[title="Preview"]');
    await expect(preview.locator(".r-head h1")).toHaveText("Alex Morgan");
    await fullName.fill("Playwright Smoke Test");
    await expect(preview.locator(".r-head h1")).toHaveText("Playwright Smoke Test");

    await expect.poll(() => browserErrors).toEqual([]);
  });

  test("switching the resume theme changes the live preview layout", async ({ page }) => {
    await page.goto("/editor?guest=1");

    const preview = page.frameLocator('iframe[title="Preview"]');
    const aboutSection = preview.locator('.r-sec[data-s="about"]');
    await expect(aboutSection).toBeVisible();

    const initialDisplay = await aboutSection.evaluate(
      (element) => getComputedStyle(element).display,
    );

    await page.getByRole("button", { name: "Quick Form" }).click();
    await page.getByRole("button", { name: "Design" }).click();
    const ledgerTheme = page.getByRole("button", { name: "Select Ledger resume theme" });
    await ledgerTheme.click();

    await expect(ledgerTheme).toHaveAttribute("aria-pressed", "true");
    await expect
      .poll(() => aboutSection.evaluate((element) => getComputedStyle(element).display))
      .not.toBe(initialDisplay);
  });
});
