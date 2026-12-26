import { expect, test } from "@playwright/test";

const fixtureURL = "**/week7/resources.json";
const signedOut = "สถานะ UI: ยังไม่ได้เข้าสู่ระบบตัวอย่าง";
const signedIn = "สถานะ UI: เข้าสู่ระบบตัวอย่างแล้ว";

test("shows the shared menu and the Web mock resources", async ({ page }) => {
  await page.goto("/week7");

  const menu = page.getByRole("navigation", { name: "เมนูตัวอย่าง Week 7" });
  await expect(menu.getByRole("link", { name: "หน้าทรัพยากร" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "ทรัพยากรตัวอย่าง" })).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: "USB-C Adapter" })).toContainText("ADP-USB-C-01");
  await expect(page.getByRole("listitem").filter({ hasText: "Wireless Keyboard" })).toContainText("KBD-WL-02");
  await expect(page.getByRole("status")).toHaveText(signedOut);

  await menu.getByRole("link", { name: "หน้าบัญชีตัวอย่าง" }).click();
  await expect(page).toHaveURL("/week7/account");
  await expect(page.getByRole("heading", { name: "บัญชีตัวอย่าง" })).toBeVisible();
  await menu.getByRole("link", { name: "หน้าทรัพยากร" }).click();
  await expect(page).toHaveURL("/week7");
  await expect(page.getByText("USB-C Adapter", { exact: true })).toBeVisible();
});

test("changes demo login state and returns to the initial state after reload", async ({ page }) => {
  await page.goto("/week7");

  await expect(page.getByRole("status")).toHaveText(signedOut);
  await page.getByRole("button", { name: "เข้าสู่ระบบตัวอย่าง", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText(signedIn);
  await page.getByRole("button", { name: "ออกจากระบบตัวอย่าง", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText(signedOut);

  await page.getByRole("button", { name: "เข้าสู่ระบบตัวอย่าง", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText(signedIn);
  await page.reload();
  await expect(page.getByRole("status")).toHaveText(signedOut);
});

test("opens the account preview directly before demo login", async ({ page }) => {
  const response = await page.goto("/week7/account");

  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "บัญชีตัวอย่าง" })).toBeVisible();
  await expect(page.getByText("เปิดหน้านี้ได้โดยตรงโดยไม่ต้องเข้าสู่ระบบ")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "เมนูตัวอย่าง Week 7" })).toBeVisible();
});

test.describe("Web mock responses during browser navigation", () => {
  test.beforeEach(async ({ page }) => {
    // A direct visit to the resources page can fetch the fixture on the server.
    await page.goto("/week7/account");
    await expect(page.getByRole("heading", { name: "บัญชีตัวอย่าง" })).toBeVisible();
  });

  test("shows a message when the fixture is empty", async ({ page }) => {
    await page.route(fixtureURL, (route) => route.fulfill({ json: [] }));
    await page.getByRole("link", { name: "หน้าทรัพยากร" }).click();

    await expect(page.getByText("ไม่พบรายการทรัพยากร")).toBeVisible();
    await expect(page.getByRole("listitem")).toHaveCount(0);
  });

  test("shows the HTTP status when the fixture request fails", async ({ page }) => {
    await page.route(fixtureURL, (route) => route.fulfill({ status: 404 }));
    await page.getByRole("link", { name: "หน้าทรัพยากร" }).click();

    await expect(page.getByRole("alert")).toHaveText("HTTP 404");
  });

  test("shows a load error when the fixture request is aborted", async ({ page }) => {
    await page.route(fixtureURL, (route) => route.abort());
    await page.getByRole("link", { name: "หน้าทรัพยากร" }).click();

    await expect(page.getByRole("alert")).toHaveText("โหลดข้อมูลตัวอย่างไม่สำเร็จ");
  });

  test("rejects a fixture row whose fields have the wrong types", async ({ page }) => {
    await page.route(fixtureURL, (route) => route.fulfill({
      json: [{ id: "bad", code: "BAD", name: "Broken", isActive: "yes" }],
    }));
    await page.getByRole("link", { name: "หน้าทรัพยากร" }).click();

    await expect(page.getByRole("alert")).toHaveText("ข้อมูลตัวอย่างไม่ตรงรูปแบบ");
    await expect(page.getByText("Broken", { exact: true })).toHaveCount(0);
  });
});
