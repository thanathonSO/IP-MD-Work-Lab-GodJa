import { test, expect } from '@playwright/test';

test('creates an order successfully', async ({ page }) => {
  await page.goto('/week8');

  await page.getByLabel('สินค้า').selectOption('notebook');
  await page.getByLabel('จำนวน').fill('2');

  const responsePromise = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === '/api/week8/orders' &&
      response.request().method() === 'POST'
  );

  await page.getByRole('button', {
    name: 'ส่งคำสั่งซื้อ'
  }).click();

  const response = await responsePromise;

  expect(response.status()).toBe(201);

  await expect(page.getByText('ยอดรวม: 258 บาท')).toBeVisible();

  await expect(
    page.getByText('สถานะคำสั่งซื้อ: placed')
  ).toBeVisible();

  await expect(
    page.getByText('สถานะการชำระเงิน: unpaid')
  ).toBeVisible();
});

for (const quantity of ['0', '100', '1.5', '']) {
  test(`rejects invalid quantity: ${quantity || 'empty'}`, async ({ page }) => {
    let requests = 0;

    page.on('request', (request) => {
      if (
        request.method() === 'POST' &&
        new URL(request.url()).pathname === '/api/week8/orders'
      ) {
        requests += 1;
      }
    });

    await page.goto('/week8');

    await page.getByLabel('จำนวน').fill(quantity);

    await page.getByRole('button', {
      name: 'ส่งคำสั่งซื้อ'
    }).click();

    await expect(
      page.getByText('กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99')
    ).toBeVisible();

    expect(requests).toBe(0);
  });
}

test('backend rejects invalid quantity', async ({ request }) => {
  const response = await request.post('/api/week8/orders', {
    data: {
      productId: 'notebook',
      quantity: 0
    }
  });

  expect(response.status()).toBe(422);
});

test('disables submit button while pending', async ({ page }) => {
  await page.route('**/api/week8/orders', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));

    await route.continue();
  });

  await page.goto('/week8');

  await page.getByLabel('จำนวน').fill('2');

  await page.getByRole('button', {
    name: 'ส่งคำสั่งซื้อ'
  }).click();

  await expect(
    page.getByRole('button', { name: 'กำลังส่งคำสั่งซื้อ…' })
  ).toBeDisabled();

  await expect(
    page.getByText('ยอดรวม: 258 บาท')
  ).toBeVisible();

  await expect(
    page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' })
  ).toBeEnabled();
});

test('prevents duplicate submission while pending', async ({ page }) => {
  let requests = 0;

  await page.route('**/api/week8/orders', async (route) => {
    requests += 1;

    await new Promise((resolve) => setTimeout(resolve, 1500));

    await route.continue();
  });

  await page.goto('/week8');

  await page.getByLabel('จำนวน').fill('2');

  await page.getByRole('button', {
    name: 'ส่งคำสั่งซื้อ'
  }).click();

  await expect(
    page.getByRole('button', { name: 'กำลังส่งคำสั่งซื้อ…' })
  ).toBeDisabled();

  await page.locator('form').dispatchEvent('submit');

  await expect(
    page.getByText('ยอดรวม: 258 บาท')
  ).toBeVisible();

  await expect(
    page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' })
  ).toBeEnabled();

  expect(requests).toBe(1);
});

test('handles server error and preserves form values', async ({ page }) => {
  await page.route('**/api/week8/orders', async (route) => {
    await route.fulfill({
      status: 500,
      body: 'Internal Server Error'
    });
  });

  await page.goto('/week8');

  await page.getByLabel('สินค้า').selectOption('pen');
  await page.getByLabel('จำนวน').fill('3');

  await page.getByRole('button', {
    name: 'ส่งคำสั่งซื้อ'
  }).click();

  await expect(
    page.getByText('เซิร์ฟเวอร์เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง')
  ).toBeVisible();

  await expect(page.getByLabel('สินค้า')).toHaveValue('pen');
  await expect(page.getByLabel('จำนวน')).toHaveValue('3');

  await expect(
    page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' })
  ).toBeEnabled();
});

test('handles network error and allows retry', async ({ page }) => {
  await page.route('**/api/week8/orders', async (route) => {
    await route.abort();
  });

  await page.goto('/week8');

  await page.getByLabel('สินค้า').selectOption('pen');
  await page.getByLabel('จำนวน').fill('3');

  await page.getByRole('button', {
    name: 'ส่งคำสั่งซื้อ'
  }).click();

  await expect(
    page.getByText('ไม่สามารถรับผลการส่งคำสั่งซื้อได้ กรุณาลองใหม่')
  ).toBeVisible();

  await expect(page.getByLabel('สินค้า')).toHaveValue('pen');
  await expect(page.getByLabel('จำนวน')).toHaveValue('3');

  await expect(
    page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' })
  ).toBeEnabled();

  await page.unroute('**/api/week8/orders');

  await page.getByRole('button', {
    name: 'ส่งคำสั่งซื้อ'
  }).click();

  await expect(
    page.getByText('ยอดรวม: 75 บาท')
  ).toBeVisible();
});