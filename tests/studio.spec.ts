import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.skip(
  process.env.RUN_FIREBASE_E2E !== "true",
  "Run with the Firebase emulators. This suite never signs into production.",
);

test.setTimeout(60000);

async function login(page: Page, suffix: string, authorized = true) {
  const uid = `studio-test-${suffix}`;
  const base =
    "http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/childrens-universe-philly/accounts";
  const headers = {
    Authorization: "Bearer owner",
    "Content-Type": "application/json",
  };
  await fetch(base, {
    method: "POST",
    headers,
    body: JSON.stringify({
      localId: uid,
      email: `${uid}@example.test`,
      emailVerified: true,
    }),
  });
  const update = await fetch(`${base}:update`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      localId: uid,
      emailVerified: true,
      customAttributes: JSON.stringify(
        authorized ? { contentAdmin: true } : {},
      ),
    }),
  });
  if (!update.ok)
    throw new Error(`Emulator account setup failed: ${await update.text()}`);
  // Unsigned custom tokens are accepted only by the local Auth Emulator.
  const encode = (value: object) =>
    Buffer.from(JSON.stringify(value)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const token = `${encode({ alg: "none", typ: "JWT" })}.${encode({ uid, iss: "test@example.iam.gserviceaccount.com", sub: "test@example.iam.gserviceaccount.com", aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit", iat: now, exp: now + 3600 })}.`;
  await page.goto("/admin");
  await page.evaluate(async (token) => {
    // Development-only Vite module imports. No test hook, password, or owner
    // token is included in the production application.
    const client = await import(
      /* @vite-ignore */ "/src/activities/firebase.ts"
    );
    const sdk = await import(
      /* @vite-ignore */ "/node_modules/.vite/deps/firebase_auth.js"
    );
    await sdk.signInWithCustomToken(client.auth, token);
  }, token);
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const { auth } = await import(
          /* @vite-ignore */ "/src/activities/firebase.ts"
        );
        const result = await auth.currentUser?.getIdTokenResult();
        return (
          result?.claims.contentAdmin === true &&
          auth.currentUser?.emailVerified === true
        );
      }),
    )
    .toBe(authorized);
}

async function fillStory(page: Page, title: string) {
  await page.getByLabel("Activity title", { exact: true }).fill(title);
  await page
    .getByLabel("Tell the little story")
    .fill("A test of creating and sharing a colorful little moment.");
  await page
    .getByLabel(/^Describe the (photo|video)$/)
    .fill("A colorful example activity used for website verification");
}

test("owner can upload, draft, publish, edit, archive and delete a photo", async ({
  page,
  browser,
}, info) => {
  const title = `Photo story ${info.project.name}`;
  await login(page, `photo-${info.project.name}`);
  await page
    .getByRole("button", { name: "Add an activity", exact: true })
    .click();
  await page
    .getByLabel("Activity photo or video")
    .setInputFiles("public/images/inclusive/art.webp");
  await fillStory(page, title);
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    result.violations.map((item) => ({
      id: item.id,
      nodes: item.nodes.map((node) => node.target),
    })),
  ).toEqual([]);
  await page.getByRole("button", { name: "Save draft", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Draft saved.", {
    timeout: 20000,
  });
  await page
    .getByRole("button", { name: `Edit ${title}`, exact: true })
    .click();
  await page
    .getByRole("button", { name: "Publish activity", exact: true })
    .click();
  await expect(page.getByRole("alert")).toContainText("Confirm permission");
  await page
    .getByLabel("I have permission from the relevant parents or guardians")
    .check();
  await page
    .getByRole("button", { name: "Publish activity", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("Activity published.", {
    timeout: 20000,
  });
  const visitorContext = await browser.newContext();
  const visitor = await visitorContext.newPage();
  try {
    await visitor.goto("/");
    await visitor.locator("#activities").scrollIntoViewIfNeeded();
    await expect(
      visitor.getByRole("heading", { name: title, exact: true }),
    ).toBeVisible();
    const image = visitor
      .locator(".activity-card")
      .filter({
        has: visitor.getByRole("heading", { name: title, exact: true }),
      })
      .locator("img");
    await image.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        image.evaluate((element) => (element as HTMLImageElement).naturalWidth),
      )
      .toBeGreaterThan(0);
    await page
      .getByRole("button", { name: `Edit ${title}`, exact: true })
      .click();
    await page
      .getByLabel("Tell the little story")
      .fill("Updated: a new little story for our community.");
    await page
      .getByRole("button", { name: "Save changes", exact: true })
      .click();
    await expect(page.getByRole("status")).toContainText(
      "Activity published.",
      { timeout: 20000 },
    );
    await expect(
      visitor.getByText("Updated: a new little story for our community.", {
        exact: true,
      }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: `Archive ${title}`, exact: true })
      .click();
    await expect(page.getByRole("status")).toContainText("Activity archived.");
    await expect(
      visitor.getByRole("heading", { name: title, exact: true }),
    ).not.toBeVisible();
    await page
      .getByRole("button", { name: `Delete ${title}`, exact: true })
      .click();
    await page
      .getByRole("button", { name: "Delete permanently", exact: true })
      .click();
    await expect(page.getByRole("status")).toContainText(
      "Activity and its media deleted.",
    );
    await expect(
      page.getByRole("button", { name: `Edit ${title}`, exact: true }),
    ).not.toBeVisible();
  } finally {
    await visitorContext.close();
  }
});

test("owner can upload a video and visitors can choose to play it", async ({
  page,
  browser,
}, info) => {
  const title = `Video story ${info.project.name}`;
  await login(page, `video-${info.project.name}`);
  await page
    .getByRole("button", { name: "Add an activity", exact: true })
    .click();
  await page
    .getByLabel("Activity photo or video")
    .setInputFiles("tests/fixtures/activity.mp4");
  await fillStory(page, title);
  await page
    .getByLabel("Video description / transcript")
    .fill("A short, silent video shows colorful shapes on a green background.");
  await page
    .getByLabel("This video has no speech or meaningful audio.")
    .check();
  await page
    .getByLabel("I have permission from the relevant parents or guardians")
    .check();
  await page
    .getByRole("button", { name: "Publish activity", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("Activity published.", {
    timeout: 20000,
  });
  const context = await browser.newContext();
  const visitor = await context.newPage();
  try {
    await visitor.goto("/");
    await visitor.locator("#activities").scrollIntoViewIfNeeded();
    await visitor
      .getByRole("group", { name: "Filter activities" })
      .getByRole("button", { name: "Videos", exact: true })
      .click();
    await visitor
      .getByRole("button", { name: `Watch video: ${title}`, exact: true })
      .click();
    const video = visitor.locator(".activity-viewer video");
    await expect(video).toBeVisible();
    await expect(video).toHaveAttribute("controls", "");
    await expect(video).not.toHaveAttribute("autoplay");
    await expect
      .poll(() =>
        video.evaluate((element) => (element as HTMLVideoElement).readyState),
      )
      .toBeGreaterThan(0);
    await visitor
      .getByText("Read the video description", { exact: true })
      .click();
    await expect(
      visitor.getByText(
        "A short, silent video shows colorful shapes on a green background.",
        { exact: true },
      ),
    ).toBeVisible();
    await visitor
      .getByRole("button", { name: "Close activity viewer", exact: true })
      .click();
    await page
      .getByRole("button", { name: `Delete ${title}`, exact: true })
      .click();
    await page
      .getByRole("button", { name: "Delete permanently", exact: true })
      .click();
    await expect(page.getByRole("status")).toContainText(
      "Activity and its media deleted.",
    );
  } finally {
    await context.close();
  }
});

test("a different signed-in account cannot enter the studio", async ({
  page,
}, info) => {
  await login(page, `visitor-${info.project.name}`, false);
  await expect(page.getByRole("alert")).toContainText("not authorized");
  await expect(
    page.getByRole("button", { name: "Add an activity", exact: true }),
  ).not.toBeVisible();
});
