import { test, expect } from "@playwright/test";

const BASE = "http://localhost:3000";

test.describe("Canonization Miracles Atlas", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE);
    await page.waitForSelector(".saint-card", { timeout: 10000 });
  });

  test("page loads and shows saints", async ({ page }) => {
    const cards = page.locator(".saint-card");
    await expect(cards).toHaveCount(53, { timeout: 10000 });
    await expect(page).toHaveTitle("Canonization Miracles Atlas");
  });

  test("hero count is populated", async ({ page }) => {
    const heroCount = page.locator("#hero-count");
    await expect(heroCount).toContainText("53");
  });

  test("search functionality filters saints", async ({ page }) => {
    await page.fill("#search-input", "Aquinas");
    await expect(page.locator(".saint-card")).toHaveCount(1, { timeout: 5000 });
  });

  test("reset filters restores all saints", async ({ page }) => {
    await page.fill("#search-input", "Aquinas");
    await page.locator("#reset-btn").click();
    await expect(page.locator(".saint-card")).toHaveCount(53, { timeout: 5000 });
  });

  test("tag filter works", async ({ page }) => {
    const martyrBtn = page.locator(".tag-btn", { hasText: "Martyr" });
    await martyrBtn.click();
    const cards = page.locator(".saint-card");
    const count = await cards.count();
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThan(53);
  });

  test("clicking a card opens detail drawer", async ({ page }) => {
    const firstCard = page.locator(".saint-card").first();
    await firstCard.click();
    const drawer = page.locator("#detail-drawer");
    await expect(drawer).toBeVisible({ timeout: 3000 });
    await expect(drawer).not.toHaveAttribute("aria-hidden", "true");
  });

  test("detail drawer can be closed", async ({ page }) => {
    await page.locator(".saint-card").first().click();
    await page.locator("#drawer-close").click();
    const drawer = page.locator("#detail-drawer");
    await expect(drawer).toBeHidden({ timeout: 3000 });
  });

  test("Escape key closes drawer", async ({ page }) => {
    await page.locator(".saint-card").first().click();
    await page.keyboard.press("Escape");
    await expect(page.locator("#detail-drawer")).toBeHidden({ timeout: 3000 });
  });

  test("theme toggle changes theme", async ({ page }) => {
    const html = page.locator("html");
    const initialTheme = await html.getAttribute("data-theme");
    await page.locator("#theme-toggle").click();
    const newTheme = await html.getAttribute("data-theme");
    expect(newTheme).not.toBe(initialTheme);
  });

  test("timeline view renders saints", async ({ page }) => {
    await page.locator(".nav-btn[data-view='timeline']").click();
    const items = page.locator(".timeline-item");
    await expect(items).toHaveCount(53, { timeout: 5000 });
  });

  test("clicking timeline item opens drawer", async ({ page }) => {
    await page.locator(".nav-btn[data-view='timeline']").click();
    await page.locator(".timeline-btn").first().click();
    await expect(page.locator("#detail-drawer")).toBeVisible({ timeout: 3000 });
  });

  test("stats view renders panels", async ({ page }) => {
    await page.locator(".nav-btn[data-view='stats']").click();
    const panels = page.locator(".stat-panel");
    await expect(panels).toHaveCount(4, { timeout: 5000 });
  });

  test("XSS: script injection in search appears as text, not executed", async ({ page }) => {
    let alertFired = false;
    page.on("dialog", () => { alertFired = true; });
    await page.fill("#search-input", "<script>alert(1)</script>");
    await page.waitForTimeout(500);
    expect(alertFired).toBe(false);
    const status = await page.locator("#filter-status").textContent();
    expect(status).not.toContain("<script>");
  });

  test("URL hash navigation selects saint", async ({ page }) => {
    await page.goto(`${BASE}#saint-francis_of_assisi`);
    await page.waitForSelector(".saint-card", { timeout: 10000 });
    await page.waitForTimeout(500);
    const drawer = page.locator("#detail-drawer");
    await expect(drawer).toBeVisible({ timeout: 5000 });
    const title = await page.locator("#drawer-title").textContent();
    expect(title).toContain("Francis of Assisi");
  });

  test("birthday secret opens and closes with focus restore", async ({ page }) => {
    const trigger = page.locator("#mom-secret-trigger");
    await trigger.focus();
    await trigger.click();

    const overlay = page.locator("#mom-secret-overlay");
    await expect(overlay).toBeVisible({ timeout: 3000 });

    await page.keyboard.press("Escape");
    await expect(overlay).toBeHidden({ timeout: 3000 });
    await expect(trigger).toBeFocused();
  });

  test("birthday secret unlocks with keypad", async ({ page }) => {
    await page.locator("#mom-secret-trigger").click();

    const digits = ["2", "5", "0", "4", "1", "9", "7", "4"];
    for (const d of digits) {
      await page.locator(`.mom-key[data-secret-key='${d}']`).click();
    }

    await page.locator("#mom-secret-confirm").click();

    await expect(page.locator("#mom-secret-success")).toBeVisible({ timeout: 3000 });
    await expect(page.locator(".mom-secret-message")).toContainText("Sei la mamma migliore del mondo, buon compleanno", { timeout: 3000 });
  });

  test("birthday secret supports keyboard digits backspace and enter", async ({ page }) => {
    await page.locator("#mom-secret-trigger").click();

    await page.keyboard.type("2504197");
    await expect(page.locator(".mom-secret-slot.filled")).toHaveCount(7);
    await page.keyboard.press("Backspace");
    await expect(page.locator(".mom-secret-slot.filled")).toHaveCount(6);
    await page.keyboard.type("74");
    await expect(page.locator(".mom-secret-slot.filled")).toHaveCount(8);
    await page.keyboard.press("Enter");

    await expect(page.locator("#mom-secret-success")).toBeVisible({ timeout: 3000 });
  });

  test("birthday secret rejects invalid pin", async ({ page }) => {
    await page.locator("#mom-secret-trigger").click();
    await page.keyboard.type("11111111");
    await page.keyboard.press("Enter");

    await expect(page.locator("#mom-secret-success")).toBeHidden();
    await expect(page.locator("#mom-secret-status")).toContainText("does not match", { timeout: 3000 });
    await expect(page.locator(".mom-secret-slot.filled")).toHaveCount(0);
  });
});
