import { expect, test } from "@playwright/test";

test("normal-motion loader finishes even when browser storage is unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    for (const key of ["localStorage", "sessionStorage"]) {
      Object.defineProperty(window, key, { get() { throw new DOMException("Blocked", "SecurityError"); } });
    }
  });
  await page.goto("/");
  await expect(page.locator(".preloader")).toBeHidden({ timeout: 20000 });
  const otherLanguage = page.getByRole("group", { name: "Language" }).getByRole("button", { pressed: false });
  const before = await page.locator("html").getAttribute("lang");
  await otherLanguage.click();
  await expect(page.locator("html")).not.toHaveAttribute("lang", before);
});

test("mobile reduced-motion visit retains the selected language on a full detail navigation", async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".preloader")).toBeHidden();
  const initial = await page.locator("html").getAttribute("lang");
  await page.getByRole("group", { name: "Language" }).getByRole("button", { pressed: false }).click();
  await expect(page.locator("html")).not.toHaveAttribute("lang", initial);
  const selected = await page.locator("html").getAttribute("lang");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const detail = sitemap.match(/<loc>([^<]+\/works\/[^<]+)<\/loc>/)?.[1];
  test.skip(!detail, "Snapshot has no work pages");
  await page.goto(new URL(detail).pathname);
  await expect(page.locator("html")).toHaveAttribute("lang", selected);
  await expect(page.locator(".wd-title")).toBeVisible();
  const picture = page.locator(".wd-frame img").first();
  if (await picture.count()) await expect(picture).toHaveCSS("object-fit", "contain");
  await page.locator(".wd-back").click();
  await expect(page).toHaveURL(/\/#works$/);
  await expect(page.locator("html")).toHaveAttribute("lang", selected);
  await expect(page.locator("#works")).toBeInViewport();
});

test("keyboard screening returns focus to a real work button", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#works");
  const row = page.locator(".work-row-hit").first();
  test.skip(!await row.count(), "Snapshot has no work rows");
  await expect(page.locator("#works")).toHaveAttribute("data-tv-phase", "rows");
  await page.keyboard.press("Tab");
  await row.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.locator(".tv-sheet-close")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(row).toBeFocused();
});

test("normal-motion Contact keeps the booth clear of the header and resumes its float", async ({ page }) => {
  // The arrival is a scroll-scrubbed dive, not a jump: the Contact click hands
  // the sheet over from the works exit while the smoother animates ~11 000 px,
  // and the booth's 2 MB model compiles on the same main thread. Measured on
  // CI that landing takes ~1.4 s on a quiet worker and ~5 s on a loaded one, so
  // a single fixed window raced it — the booth was already on its mark by the
  // time the assertion gave up, and `toBeInViewport` reports ratio 0 for the
  // parked `visibility: hidden` state either way. Wait for the states this
  // test is actually about; the geometry assertions are unchanged.
  test.setTimeout(90000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const booth = page.locator(".contact-booth-float");
  await expect(booth).toHaveCSS("animation-play-state", "paused");
  await expect(page.locator(".preloader")).toBeHidden({ timeout: 20000 });

  await page.locator(".nav-entry").last().click();

  // 1. The nav entry really reached the end of the document.
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const doc = document.documentElement;
          return Math.round(window.scrollY) >= doc.scrollHeight - window.innerHeight - 2;
        }),
      { timeout: 30000, message: "Contact nav never settled at the end of the page" }
    )
    .toBe(true);

  // 2. The dive landed: `#contact` is back in the flow, untransformed and
  //    interactive, so the booth is no longer parked at `visibility: hidden`.
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const contact = document.querySelector("#contact");
          if (!contact) return false;
          return !contact.style.transform && getComputedStyle(contact).visibility === "visible";
        }),
      { timeout: 30000, message: "The dive never landed (#contact still transformed)" }
    )
    .toBe(true);

  await expect(booth).toBeInViewport({ timeout: 30000 });
  await expect(booth).toHaveCSS("animation-play-state", "running");
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const booth = document.querySelector(".contact-booth").getBoundingClientRect();
          const header = document.querySelector(".header").getBoundingClientRect();
          return booth.bottom <= innerHeight && booth.top > header.bottom;
        }),
      { timeout: 30000 }
    )
    .toBe(true);
});

test("home, work and offline shell inherit the root theme without hydration", async ({ browser, request, baseURL }) => {
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const work = sitemap.match(/<loc>([^<]+\/works\/[^<]+)<\/loc>/)?.[1];
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    const routes = [["/", ".pf", ".contact-reel-dot"], ["/offline/", "main", "main a"]];
    if (work) routes.push([new URL(work).pathname, ".wd", ".wd-back"]);
    for (const [path, stage, accent] of routes) {
      await page.goto(path);
      await expect(page.locator("meta[name='theme-color']")).toHaveAttribute("content", manifest.theme_color);
      await expect(page.locator("html")).toHaveCSS("--stage", manifest.theme_color);
      // Override only the source tokens. Local defaults or hard-coded consumer
      // colours would still look correct with the stock snapshot, but fail here.
      await page.locator("html").evaluate(root => {
        root.style.setProperty("--stage", "#182036");
        root.style.setProperty("--accent", "#dddd55");
      });
      await expect(page.locator(stage)).toHaveCSS("background-color", "rgb(24, 32, 54)");
      if (stage === ".wd") await page.locator(accent).hover();
      await expect(page.locator(accent).first()).toHaveCSS(stage === ".pf" ? "background-color" : "color", "rgb(221, 221, 85)");
    }
  } finally {
    await context.close();
  }
});

test("mobile TV keeps the active row synced with the screen and clear of the glass", async ({ browser, baseURL }) => {
  test.setTimeout(90000);
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator(".preloader")).toBeHidden({ timeout: 25000 });

    const rowCount = await page.locator(".work-row").count();
    test.skip(rowCount < 3, "Snapshot needs at least three work rows");

    const sampleIndices = [0, Math.floor(rowCount / 2), rowCount - 1];
    let previousShownId = "";
    for (const targetIndex of sampleIndices) {
      await page.evaluate((idx) => {
        const works = document.querySelector("#works");
        const rows = document.querySelectorAll(".work-row");
        const row = rows[idx];
        if (!works || !row) return;
        const targetY = window.innerHeight * 0.42;
        const rect = row.getBoundingClientRect();
        const delta = (rect.top + rect.bottom) / 2 - targetY;
        window.scrollBy(0, delta);
      }, targetIndex);

      await expect
        .poll(
          () =>
            page.evaluate(() => {
              const activeRow = document.querySelector(".work-row.is-active");
              const rig = document.querySelector(".tv-active-rig");
              const shownId = rig?.getAttribute("data-shown-id") ?? "";
              const index = activeRow ? Number(activeRow.getAttribute("data-work-index")) : -1;
              return { index, shownId, active: rig?.getAttribute("data-active") };
            }),
          { timeout: 10000, message: `Mobile TV did not lock channel ${targetIndex}` }
        )
        .toMatchObject({ index: targetIndex, active: "true" });

      // Wait for the CRT snow commit to settle on the new work ID.
      await expect
        .poll(
          () => page.locator(".tv-active-rig").getAttribute("data-shown-id"),
          { timeout: 5000, message: `Mobile TV screen stayed on ${previousShownId} at channel ${targetIndex}` }
        )
        .not.toBe(previousShownId);

      const sync = await page.evaluate(() => {
        const activeRow = document.querySelector(".work-row.is-active");
        const screen = document.querySelector(".tv-screen");
        const rig = document.querySelector(".tv-active-rig");
        if (!activeRow || !screen || !rig) return null;
        const rowRect = activeRow.getBoundingClientRect();
        const screenRect = screen.getBoundingClientRect();
        return {
          shownId: rig.getAttribute("data-shown-id") || "",
          rowIndex: Number(activeRow.getAttribute("data-work-index")),
          rowBottom: rowRect.bottom,
          screenTop: screenRect.top,
        };
      });
      expect(sync).not.toBeNull();
      expect(sync.shownId).not.toBe("");
      expect(sync.rowBottom).toBeLessThanOrEqual(sync.screenTop + 2);
      previousShownId = sync.shownId;
      // Allow any in-flight mobile snap settle to finish before the next scroll step.
      await page.waitForTimeout(450);
    }

    // Tapping the locked row opens the theater for that exact work.
    await page.locator(".work-row.is-active .work-row-hit").tap();
    await expect(page.getByRole("dialog")).toBeVisible({ timeout: 10000 });
    const shownInTheater = await page.locator(".tv-active-rig").getAttribute("data-shown-id");
    expect(shownInTheater).toBe(previousShownId);
  } finally {
    await context.close();
  }
});

test("desktop TV fills the viewport edge-to-edge with the screen visible across Mac and Windows heights", async ({ browser, baseURL }) => {
  test.setTimeout(90000);
  const viewports = [
    { width: 1440, height: 780 },
    { width: 1920, height: 960 },
  ];
  for (const viewport of viewports) {
    const context = await browser.newContext({ baseURL, viewport });
    try {
      const page = await context.newPage();
      await page.goto("/");
      await expect(page.locator(".preloader")).toBeHidden({ timeout: 25000 });

      await page.evaluate(() => {
        const works = document.querySelector("#works");
        if (!works) return;
        const docTop = works.getBoundingClientRect().top + window.scrollY;
        window.scrollTo(0, docTop + 80);
      });

      await expect
        .poll(
          () =>
            page.evaluate(() => {
              const anchor = document.querySelector(".tv-anchor");
              const screen = document.querySelector(".tv-screen");
              if (!anchor || !screen) return false;
              const anchorRect = anchor.getBoundingClientRect();
              const screenRect = screen.getBoundingClientRect();
              const coversViewport =
                anchorRect.top <= 1 && anchorRect.bottom >= window.innerHeight - 1;
              const screenVisible =
                screenRect.top >= 0 && screenRect.bottom <= window.innerHeight;
              return coversViewport && screenVisible;
            }),
          { timeout: 10000, message: `TV framing incorrect at ${viewport.width}x${viewport.height}` }
        )
        .toBe(true);
    } finally {
      await context.close();
    }
  }
});

test("capabilities and method sections follow works and private book system exposes no GitHub link", async ({ browser, baseURL }) => {
  test.setTimeout(60000);
  const context = await browser.newContext({ baseURL, viewport: { width: 1440, height: 900 } });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator(".preloader")).toBeHidden({ timeout: 25000 });

    await expect(page.locator("#capabilities .cap-row")).toHaveCount(4);
    await expect(page.locator("#method .method-principle")).toHaveCount(3);
    await expect(page.locator("#method .method-step")).toHaveCount(4);
    await expect(page.locator("#capabilities")).toHaveCSS("background-color", "rgb(233, 228, 217)");
    await expect(page.locator("#method")).toHaveCSS("background-color", "rgb(14, 13, 12)");

    // Navigate directly to Capabilities via the header nav so the TV dive settles.
    await page.locator('.nav-entry[data-section="capabilities"]').click();
    await expect
      .poll(
        () =>
          page.evaluate(() => {
            const cap = document.querySelector("#capabilities");
            if (!cap) return false;
            return !cap.style.transform && getComputedStyle(cap).visibility === "visible";
          }),
        { timeout: 20000, message: "TV dive did not land cleanly on #capabilities" }
      )
      .toBe(true);

    // Private book-management-system detail page exposes no repository link.
    await page.goto("/works/book-management-system/");
    await expect(page.locator(".wd-link")).toHaveCount(0);
    await expect(page.locator(".wd-access")).toBeVisible();
  } finally {
    await context.close();
  }
});
