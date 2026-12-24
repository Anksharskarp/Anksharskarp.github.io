import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const paths = [
  "/",
  "/blog/",
  "/blog/keeping-a-call-alive/",
  "/blog/euler-spiral/",
  "/blog/timing-a-pendulum/",
  "/blog/plotting-sensor-data/",
  "/blog/gaps-in-a-recording/",
  "/tools/",
  "/classes/",
];
const skipBoot = (page) =>
  page.addInitScript(() =>
    sessionStorage.setItem("wz.portfolio.intro.v2", "seen"),
  );

test("all pages remain readable at phone, tablet, and desktop widths", async ({
  page,
}) => {
  await skipBoot(page);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const width of [320, 375, 390, 560, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of paths) {
      await page.goto(path);
      await expect(page.locator("h1")).toBeVisible();
      await expect(page.locator(".main-nav a")).toHaveText([
        "About",
        "Work",
        "Experience",
        "Classes",
        "Blog",
        "Tools",
      ]);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
  }
  expect(errors).toEqual([]);
});
test("homepage section order and mobile anchors agree with navigation", async ({
  page,
}) => {
  await skipBoot(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  expect(
    await page
      .locator("#main > section")
      .evaluateAll((sections) =>
        sections.map((section) => section.id || "hero"),
      ),
  ).toEqual(["hero", "about", "work", "experience", "writing", "contact"]);
  await expect(
    page.locator("#main > section > .section-heading > .eyebrow"),
  ).toHaveText(["01", "02", "03", "04", "05"]);
  for (const name of ["About", "Work", "Experience"]) {
    await page.getByRole("link", { name, exact: true }).click();
    await page.waitForTimeout(600);
    const section = await page.locator(`#${name.toLowerCase()}`).boundingBox(),
      header = await page.locator(".site-header").boundingBox();
    expect(section.y).toBeGreaterThanOrEqual(header.height);
    await expect(page.getByRole("link", { name, exact: true })).toHaveAttribute(
      "aria-current",
      "location",
    );
  }
  await page.goto("/#education");
  await expect(page).toHaveURL(/#about$/);
});
test("terminal navigation, history, and invalid input remain safe", async ({
  page,
}) => {
  await skipBoot(page);
  await page.goto("/");
  await page.locator("#terminal summary").click();
  const input = page.locator("#command-input");
  await input.fill("/help");
  await page.locator("#command-form button").click();
  await expect(page.locator("#command-feedback")).toContainText(
    "Commands: /about, /work, /experience, /blog, /tools",
  );
  for (const command of [
    "/constructor",
    "/__proto__",
    "<img src=x onerror=alert(1)>",
  ]) {
    await input.fill(command);
    await page.locator("#command-form button").click();
  }
  await expect(page.locator("#command-feedback img")).toHaveCount(0);
  await expect(page.locator("#command-feedback")).toContainText(
    "Unknown command",
  );
  await input.press("ArrowUp");
  await expect(input).toHaveValue("<img src=x onerror=alert(1)>");
  await input.fill("/projects");
  await page.locator("#command-form button").click();
  await expect(page).toHaveURL(/#work$/);
});
test("3D board rotates, resets, labels components, and falls back on context loss", async ({
  page,
}) => {
  await skipBoot(page);
  await page.goto("/");
  const board = page.locator("[data-logic-board]");
  await expect(board).toHaveAttribute("data-board-state", "ready");
  const canvas = board.locator("canvas");
  const original = await canvas.screenshot();
  await page.getByRole("button", { name: "Rotate left", exact: true }).click();
  await page.waitForTimeout(100);
  const rotated = await canvas.screenshot();
  expect(original.equals(rotated)).toBe(false);
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await page.waitForTimeout(100);
  expect(original.equals(await canvas.screenshot())).toBe(true);
  await expect(board.locator(".board-details")).not.toHaveAttribute("open", "");
  await board.locator(".board-details summary").click();
  await page.getByRole("button", { name: "DIMM slots", exact: true }).click();
  await expect(board).toHaveAttribute("data-selected-part", "memory");
  await expect(board.locator("[data-board-description]")).toContainText(
    "system RAM",
  );
  await canvas.focus();
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(100);
  expect(original.equals(await canvas.screenshot())).toBe(false);
  await canvas.evaluate((element) =>
    element.dispatchEvent(new Event("webglcontextlost", { cancelable: true })),
  );
  await expect(board).toHaveAttribute("data-board-state", "fallback");
  await expect(board.locator(".board-fallback")).toBeVisible();
  await expect(board.locator(".board-controls:visible")).toHaveCount(0);
});
test("unavailable WebGL and failed model downloads preserve the rest of the site", async ({
  page,
}) => {
  await skipBoot(page);
  await page.route("**/assets/js/components/logic-board.js", (route) =>
    route.abort(),
  );
  await page.goto("/");
  await expect(page.locator(".board-fallback")).toBeVisible();
  await page.locator("#terminal summary").click();
  await page.locator("#command-input").fill("/about");
  await page.locator("#command-form button").click();
  await expect(page).toHaveURL(/#about$/);
  await page.unroute("**/assets/js/components/logic-board.js");
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === "webgl2" ? null : original.call(this, type, ...args);
    };
  });
  await page.goto("/");
  await expect(page.locator("[data-board-description]")).toContainText(
    "unavailable",
  );
  await expect(page.locator(".board-fallback")).toBeVisible();
});
test("the loading screen is skippable and only appears once per tab", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("dialog[open]")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog")).toHaveCount(0);
  await page.goto("/blog/");
  await expect(page.locator("dialog")).toHaveCount(0);
  const replay = page.getByRole("button", { name: "Replay loading screen" });
  await replay.click();
  await expect(page.locator("dialog")).toBeVisible();
  await page.getByRole("button", { name: /Skip animation/ }).click();
  await expect(replay).toBeFocused();
});
test("reduced motion skips the intro and the model stays still until interaction", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("dialog")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Replay loading screen" }),
  ).toBeHidden();
  await expect(page.locator("[data-logic-board]")).toHaveAttribute(
    "data-board-state",
    "ready",
  );
  const canvas = page.locator(".board-viewport canvas"),
    first = await canvas.screenshot();
  await page.waitForTimeout(400);
  expect(first.equals(await canvas.screenshot())).toBe(true);
});
test("pages, article links, and diagram work with JavaScript disabled", async ({
  browser,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 375, height: 812 },
  });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4175/");
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator(".board-fallback")).toBeVisible();
  await expect(page.locator(".board-controls:visible")).toHaveCount(0);
  await page.getByRole("link", { name: "Blog", exact: true }).click();
  await page
    .getByRole("link", { name: /Video calls and session expiry/ })
    .click();
  await expect(page.locator("h1")).toHaveText("Video calls and session expiry");
  await context.close();
});
test("desktop and mobile accessibility checks cover all pages", async ({
  page,
}) => {
  await skipBoot(page);
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const path of paths) {
      await page.goto(path);
      if (path === "/")
        await expect(page.locator("[data-logic-board]")).toHaveAttribute(
          "data-board-state",
          "ready",
        );
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      expect(
        results.violations.map((v) => ({
          id: v.id,
          targets: v.nodes.map((n) => n.target),
        })),
      ).toEqual([]);
    }
  }
});
test("the PDF remains available and blog pages never load Three.js", async ({
  page,
  request,
}) => {
  const loaded = [];
  page.on("request", (req) => loaded.push(req.url()));
  await skipBoot(page);
  await page.goto("/blog/keeping-a-call-alive/");
  expect(loaded.some((url) => url.includes("/vendor/three/"))).toBe(false);
  const pdf = await request.get("/assets/documents/william-zhang-resume.pdf");
  expect(pdf.ok()).toBe(true);
  expect(pdf.headers()["content-type"]).toContain("pdf");
});

test("the intro fails open and does not restart after a delayed document load", async ({
  page,
}) => {
  await page.route("**/assets/js/components/navigation.js", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 3100));
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  await expect(page.locator("html")).toHaveAttribute("data-booting", "");
  await expect(page.locator("html")).not.toHaveAttribute("data-booting", "", {
    timeout: 4000,
  });
  await page.waitForLoadState("domcontentloaded");
  await expect(page.locator("dialog")).toHaveCount(0);
  await expect(page.locator("h1")).toBeVisible();
});

test("blocked storage and dialog failure do not leave the page hidden", async ({
  browser,
}) => {
  for (const mode of ["storage", "dialog"]) {
    const context = await browser.newContext();
    await context.addInitScript((mode) => {
      if (mode === "storage")
        Object.defineProperty(window, "sessionStorage", {
          get() {
            throw new Error("Storage blocked");
          },
        });
      else
        HTMLDialogElement.prototype.showModal = function () {
          throw new Error("Dialog unavailable");
        };
    }, mode);
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4175/");
    await expect(page.locator("html")).not.toHaveAttribute("data-booting", "", {
      timeout: 4000,
    });
    await expect(page.locator("h1")).toBeVisible();
    await context.close();
  }
});

test("a vertical touch swipe over the model still scrolls the mobile page", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await skipBoot(page);
  await page.goto("http://127.0.0.1:4175/");
  await expect(page.locator("[data-logic-board]")).toHaveAttribute(
    "data-board-state",
    "ready",
  );
  const canvas = page.locator(".board-viewport canvas");
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox(),
    start = await page.evaluate(() => scrollY),
    x = box.x + box.width / 2,
    y = box.y + box.height * 0.8;
  const cdp = await context.newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x, y }],
  });
  for (let i = 1; i <= 6; i++) {
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x, y: y - i * 25 }],
    });
    await page.waitForTimeout(30);
  }
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect
    .poll(() => page.evaluate(() => scrollY))
    .toBeGreaterThan(start + 40);
  await context.close();
});

test("classes filter together, clear, and link to related work", async ({
  page,
}) => {
  await skipBoot(page);
  await page.goto("/");
  await page.locator("#terminal summary").click();
  await page.locator("#command-input").fill("/classes");
  await page.locator("#command-input").press("Enter");
  await expect(page).toHaveURL(/\/classes\/$/);
  const rows = page.locator(".semester li:visible");
  const search = page.getByRole("searchbox");
  await expect(rows).toHaveCount(20);
  await page.getByLabel("Semester").selectOption("Fall 2026");
  await page.getByLabel("Subject").selectOption("CS");
  await expect(rows).toHaveCount(4);
  await search.fill("linear algebra");
  await expect(page.getByRole("status")).toContainText("No classes found");
  await page.getByRole("button", { name: "Clear" }).click();
  await expect(rows).toHaveCount(20);
  await search.fill("ma366");
  await expect(rows).toHaveCount(1);
  await rows.getByRole("link").click();
  await expect(page).toHaveURL(/\/tools\/$/);
  await expect(page.locator("[data-ode-tool]")).toBeVisible();
});

test("the flow example works with arrow keys in both locations", async ({
  page,
}) => {
  await skipBoot(page);
  for (const path of ["/", "/blog/gaps-in-a-recording/"]) {
    await page.goto(path);
    if (path === "/")
      await page.getByRole("button", { name: "Flow meter" }).click();
    const slider = page.getByRole("slider", { name: "Maximum gap in seconds" });
    await expect(page.locator("#volume")).toContainText("0.600 L over 9 s");
    await slider.press("End");
    await expect(page.locator("#volume")).toContainText("1.350 L over 19 s");
    await slider.press("ArrowLeft");
    await expect(page.locator("#volume")).toContainText("0.600 L over 9 s");
  }
});

test("course list and example remain readable without scripts", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4175/classes/");
  await expect(page.locator(".semester li:visible")).toHaveCount(20);
  await expect(page.locator(".course-filters")).toBeHidden();
  await page.goto("http://127.0.0.1:4175/blog/gaps-in-a-recording/");
  await expect(page.locator("#gap")).toBeHidden();
  await expect(page.locator("#volume")).toContainText("0.600 L over 9 s");
  await context.close();
});

test("reducing the Euler step limits drift in the oscillator example", async ({
  page,
}) => {
  await skipBoot(page);
  await page.goto("/blog/euler-spiral/");
  await expect(page.locator("#radius")).toContainText("3.29");
  await page.getByRole("slider").press("Home");
  await expect(page.locator("#radius")).toContainText("2.10");
});

test("pendulum playback, scrubbing and sensor selection", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const route of ["/", "/blog/timing-a-pendulum/"]) {
    await page.goto(route);
    const time = page.getByRole("slider", {
      name: "Recording time in seconds",
    });
    await expect(time).toHaveValue("0");
    await time.press("ArrowRight");
    await expect(time).toHaveValue("0.02");
    await page.getByRole("button", { name: "Play", exact: true }).click();
    await expect
      .poll(async () => Number(await time.inputValue()))
      .toBeGreaterThan(0.1);
    await page.getByRole("button", { name: "Pause" }).click();
    await time.press("End");
    await expect(page.locator("[data-time]")).toHaveText("12.00 s");
    await expect(page.locator("[data-rate]")).toHaveText("+2.00");
    if (route === "/") {
      await page.getByRole("button", { name: "Flow meter" }).click();
      await expect(time).toBeHidden();
      await page.getByRole("button", { name: "Pendulum", exact: true }).click();
      await expect(time).toHaveValue("12");
    }
  }
});

test("pulse comparison and article reading aids", async ({ page, context }) => {
  await skipBoot(page);
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/blog/plotting-sensor-data/");
  const tap = page.getByRole("slider");
  await expect(page.locator("[data-peak-value]")).toHaveText("0");
  await tap.press("Home");
  await expect(page.locator("[data-peak-value]")).toHaveText("8");
  await tap.press("ArrowRight");
  await expect(page.locator("[data-peak-value]")).toHaveText("0");
  await expect(
    page.locator(".pulse [data-tap='41'][display='inline']"),
  ).toHaveCount(2);
  await page.locator(".copy-code").first().click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    "traceEnvelope",
  );
  const link = page.getByRole("link", { name: "Two clocks in one screen" });
  await link.click();
  await expect(link).toHaveAttribute("aria-current", "location");
});

test("board layers lift and return to their footprints", async ({ page }) => {
  await skipBoot(page);
  await page.goto("/");
  const canvas = page.locator(".board-viewport canvas");
  const first = await canvas.screenshot();
  await page.getByRole("button", { name: "Explode" }).click();
  await page.waitForTimeout(550);
  expect(first.equals(await canvas.screenshot())).toBe(false);
  await page.getByRole("button", { name: "Assemble" }).click();
  await expect
    .poll(async () => first.equals(await canvas.screenshot()))
    .toBe(true);
});

test("semester projects connect to ongoing work and the call article", async ({ page }) => {
  await skipBoot(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#purdue-stack");
  const terms = page.locator("#purdue-stack dt");
  await expect(terms).toHaveText([
    "Anu Fall 2026",
    "The Peer Network Spring 2026",
    "Professor Xiaotao Yang Fall 2025",
  ]);
  await expect(page.locator("#purdue-stack .role")).toHaveText("Full-Stack Developer");
  await terms.getByRole("link").click();
  await expect(page).toHaveURL(/#peer-network$/);
  await expect(page.locator("#peer-network .experience-date")).toHaveText(
    "Spring 2026 — Present",
  );
  await page.locator("#peer-network summary").click();
  await page.locator("#peer-network details a").click();
  await expect(page).toHaveURL(/keeping-a-call-alive\/$/);
  const contents = page.locator(".article-toc");
  await expect(contents.locator("ol")).toBeHidden();
  await contents.locator("summary").click();
  await contents.getByRole("link", { name: "Hanging up" }).click();
  await expect(page).toHaveURL(/#one-exit$/);
  await page.locator(".article-links a").last().click();
  await expect(page.locator("h1")).toHaveText("Euler’s method");
});

test("mobile search and reset share a row above the semester filters", async ({ page }) => {
  await skipBoot(page);
  await page.goto("/classes/");
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const search = await page.getByRole("searchbox").boundingBox();
    const reset = await page.getByRole("button", { name: "Clear" }).boundingBox();
    expect(search.x + search.width).toBeLessThan(reset.x);
    expect(Math.abs(search.y - reset.y)).toBeLessThan(1);
    await page.getByLabel("Semester").selectOption("Spring 2026");
    await expect(page.locator(".semester:visible")).toHaveCount(1);
    await page.getByRole("button", { name: "Clear" }).click();
    await expect(page.locator(".semester:visible")).toHaveCount(4);
  }
});
