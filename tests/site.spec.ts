import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("correct daycare details, local assets, and no runtime errors", async ({
  page,
}) => {
  const errors: string[] = [];
  const brokenAssets: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("response", (response) => {
    if (
      response.status() >= 400 &&
      new URL(response.url()).origin === new URL(page.url()).origin
    )
      brokenAssets.push(response.url());
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Little people.Big possibilities.",
  );
  await expect(page.getByText("Owner, Children Universe")).toBeAttached();
  await expect(page.locator("address")).toContainText("2919 S 67th St");
  await expect(page.locator("address")).toContainText("Philadelphia, PA 19142");
  await expect(page.locator(".visit-phone")).toHaveAttribute(
    "href",
    "tel:+12024924898",
  );
  // The live gallery replaces illustrative cards after its first snapshot.
  // Check the settled content, including the remotely managed classroom photo.
  await expect(page.locator(".about-photo-credit")).toBeAttached();
  await page.locator("#activities").scrollIntoViewIfNeeded();
  await expect(page.locator("#activities")).toHaveAttribute(
    "aria-busy",
    "false",
  );
  for (const image of await page.locator("img").all()) {
    await image.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        image.evaluate(
          (element) =>
            (element as HTMLImageElement).complete &&
            (element as HTMLImageElement).naturalWidth > 0,
        ),
      )
      .toBe(true);
  }
  expect(errors).toEqual([]);
  expect(brokenAssets).toEqual([]);
});

test("day explorer supports click and keyboard navigation", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "Time to explore" }).click();
  await expect(page.getByRole("tabpanel")).toContainText(
    "Big discoveries in little moments.",
  );
  await page.getByRole("tab", { name: "Time to explore" }).press("ArrowRight");
  await expect(page.getByRole("tab", { name: "A little reset" })).toBeFocused();
  await expect(page.getByRole("tabpanel")).toContainText(
    "Room to slow down, too.",
  );
  await page.getByRole("tab", { name: "A little reset" }).press("Home");
  await expect(page.getByRole("tabpanel")).toContainText(
    "A familiar face. A fresh start.",
  );
});

test("FAQs open and map link uses the exact supplied address", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByText("What are your hours and tuition?", { exact: true })
    .click();
  await expect(
    page.getByText(
      "Please call or text Mama Sy for current operating hours, tuition, and schedule options.",
      { exact: false },
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Get directions" }),
  ).toHaveAttribute("href", /2919\+S\+67th\+St\+Philadelphia\+PA\+19142/);
});

test("visit request validates, prepares a text, and does not submit data", async ({
  page,
}) => {
  const externalPosts: string[] = [];
  page.on("request", (request) => {
    if (request.method() !== "POST") return;
    // Firestore uses POST for its read-only snapshot listener. Gallery reads
    // are expected, but the visit planner must never submit the family's data.
    const url = new URL(request.url());
    const firestoreRead =
      (url.hostname === "firestore.googleapis.com" ||
        url.hostname === "127.0.0.1") &&
      url.pathname === "/google.firestore.v1.Firestore/Listen/channel";
    if (
      !firestoreRead ||
      request.postData()?.includes("Could we discuss the weekly schedule?")
    )
      externalPosts.push(request.url());
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Come say hello" }).click();
  const modal = page.locator('ion-modal[aria-labelledby="visit-modal-title"]');
  await expect(
    page.getByRole("heading", { name: "Let’s meet your family." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Prepare my text" }).click();
  await expect(
    page.getByRole("heading", { name: "Ready to say hello." }),
  ).not.toBeVisible();
  await page.getByLabel("Your first name").fill("Alex");
  await page.getByLabel("Your child’s age").selectOption("3 years old");
  await page
    .getByLabel("Anything you’d like to ask?")
    .fill("Could we discuss the weekly schedule?");
  await page.getByLabel("I understand this is a request.").check();
  await page.getByRole("button", { name: "Prepare my text" }).click();
  await expect(
    page.getByRole("heading", { name: "Ready to say hello." }),
  ).toBeVisible();
  await expect(page.getByLabel("Your message")).toContainText(
    "My name is Alex",
  );
  await expect(page.getByLabel("Your message")).toHaveValue(
    /3 years old.*Could we discuss the weekly schedule/,
  );
  const smsLink = await page
    .getByRole("link", { name: "Open text message" })
    .getAttribute("href");
  expect(smsLink).toMatch(/^sms:\+12024924898[?&]body=/);
  expect(decodeURIComponent(smsLink!)).toContain("Hi Mama Sy!");
  await page.getByRole("button", { name: "Edit your details" }).click();
  await expect(page.getByLabel("Your first name")).toHaveValue("Alex");
  await page.getByRole("button", { name: "Close visit planner" }).click();
  await expect(modal).not.toBeVisible();
  expect(externalPosts).toEqual([]);
});

test("no serious accessibility violations on page or visit planner", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.locator("#visit").scrollIntoViewIfNeeded();
  const pageResults = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    pageResults.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => n.target),
    })),
  ).toEqual([]);
  await page.getByRole("button", { name: "Come say hello" }).click();
  // Ionic animates opacity on presentation. Scan the final dialog rather than
  // transient, partially transparent text during the entrance animation.
  await expect(
    page.locator("ion-modal.show-modal").locator('[part="content"]'),
  ).toHaveCSS("opacity", "1");
  const modalResults = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    modalResults.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => n.target),
    })),
  ).toEqual([]);
});

test("responsive layout and privacy information work", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: testInfo.outputPath("home.png") });
  for (const section of [
    "#about",
    "#learning",
    "#day",
    "#questions",
    "#visit",
  ]) {
    await page.locator(section).scrollIntoViewIfNeeded();
    const overflow = await page
      .locator("ion-content")
      .evaluate(async (element) => {
        const scroll = await (
          element as HTMLIonContentElement
        ).getScrollElement();
        return scroll.scrollWidth > scroll.clientWidth + 1;
      });
    expect(overflow, `overflow at ${section}`).toBe(false);
  }
  await page
    .locator("#visit")
    .screenshot({ path: testInfo.outputPath("visit.png") });
  if (testInfo.project.name === "mobile") {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page
      .getByRole("navigation", { name: "Mobile navigation" })
      .getByRole("link", { name: "Our story" })
      .click();
    await expect(
      page.getByRole("navigation", { name: "Mobile navigation" }),
    ).not.toBeVisible();
  }
  await page.getByRole("button", { name: "Privacy & photo credits" }).click();
  await expect(
    page.getByRole("heading", { name: "Privacy & photo credits" }),
  ).toBeVisible();
  await expect(
    page.getByText("This site does not use advertising trackers", {
      exact: false,
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close privacy information" }).click();
});
