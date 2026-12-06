import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("public activity carousel filters, slides, and opens a photo", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("#activities").scrollIntoViewIfNeeded();
  await expect(page.locator("#activities")).toHaveAttribute(
    "aria-busy",
    "false",
  );
  await expect(
    page.getByRole("heading", { name: /Moments from.*our little universe/ }),
  ).toBeVisible();
  const filters = page.getByRole("group", { name: "Filter activities" });
  await filters.getByRole("button", { name: "Photos", exact: true }).click();
  await expect(
    filters.getByRole("button", { name: "Photos", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  const photo = page.getByRole("button", { name: /^View photo:/ }).first();
  if (await photo.count()) {
    await photo.click();
    await expect(page.locator(".activity-viewer img")).toBeVisible();
    await page.getByRole("button", { name: "Close activity viewer" }).click();
  }
  await filters.getByRole("button", { name: "Videos", exact: true }).click();
  await expect(
    filters.getByRole("button", { name: "Videos", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  expect(await page.locator(".activity-rail video[autoplay]").count()).toBe(0);
  await filters
    .getByRole("button", { name: "All moments", exact: true })
    .click();
  const next = page.getByRole("button", { name: "Next activities" });
  if (await next.isEnabled()) {
    await next.click();
    await expect
      .poll(() =>
        page
          .locator(".activity-rail")
          .evaluate((element) => element.scrollLeft),
      )
      .toBeGreaterThan(0);
    await expect(
      page.getByRole("button", { name: "Previous activities" }),
    ).toBeEnabled();
  }
});

test("admin sign-in stays private and accessible before login", async ({
  page,
}) => {
  await page.goto("/admin");
  await expect(
    page.getByRole("heading", { name: /Little moments.*Lovingly shared/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Continue with Google" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Add an activity", exact: true }),
  ).not.toBeVisible();
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    result.violations.map((item) => ({
      id: item.id,
      nodes: item.nodes.map((node) => node.target),
    })),
  ).toEqual([]);
});
