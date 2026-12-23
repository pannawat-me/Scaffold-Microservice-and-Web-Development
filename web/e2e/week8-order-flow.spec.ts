import { test, expect } from '@playwright/test';

test('rejects quantity zero before sending', async ({ page }) => {
    let requests = 0;
    page.on('request', (request) => {
        if (request.method() === 'POST' &&
            new URL(request.url()).pathname === '/api/week8/orders') {
            requests += 1;
        }
    });
    await page.goto('/week8');
    await page.getByLabel('จำนวน').fill('0');
    await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();
    await expect(page.getByText('กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99')).toBeVisible();
    expect(requests).toBe(0);
});

test('rejects empty, over-max, and decimal quantities without sending', async ({ page }) => {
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
    const quantityInput = page.getByLabel('จำนวน');
    const submitButton = page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' });

    for (const invalidValue of ['', '100', '1.5']) {
        await quantityInput.fill(invalidValue);
        await submitButton.click();
        await expect(page.getByRole('alert')).toHaveText(
            'กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99'
        );
    }

    expect(requests).toBe(0);
});

test('submits valid order with productId and quantity only and renders 201 summary', async ({ page }) => {
    let capturedPayload: unknown = null;
    page.on('request', (request) => {
        if (
            request.method() === 'POST' &&
            new URL(request.url()).pathname === '/api/week8/orders'
        ) {
            capturedPayload = request.postDataJSON();
        }
    });

    await page.goto('/week8');
    await page.getByLabel('สินค้า').selectOption('notebook');
    await page.getByLabel('จำนวน').fill('2');

    const responsePromise = page.waitForResponse(
        (response) =>
            response.request().method() === 'POST' &&
            new URL(response.url()).pathname === '/api/week8/orders'
    );
    await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();
    const response = await responsePromise;

    expect(response.status()).toBe(201);
    expect(capturedPayload).toEqual({ productId: 'notebook', quantity: 2 });

    await expect(page.getByText('เลขคำสั่งซื้อ: week8-order-1')).toBeVisible();
    await expect(page.getByText('สถานะคำสั่งซื้อ: placed')).toBeVisible();
    await expect(page.getByText('สถานะการชำระเงิน: unpaid')).toBeVisible();
    await expect(page.getByText(/สมุด \(notebook\) จำนวน\s+2 ชิ้น/)).toBeVisible();
    await expect(page.getByText(/25,800 สตางค์\s+\(258 บาท\)/)).toBeVisible();
});

test('direct POST to mock endpoint returns 422 for invalid inputs and ignores client price', async ({ request }) => {
    const invalidZero = await request.post('/api/week8/orders', {
        data: { productId: 'notebook', quantity: 0 }
    });
    expect(invalidZero.status()).toBe(422);

    const invalidDecimal = await request.post('/api/week8/orders', {
        data: { productId: 'notebook', quantity: 1.5 }
    });
    expect(invalidDecimal.status()).toBe(422);

    const unknownProduct = await request.post('/api/week8/orders', {
        data: { productId: 'unknown-item', quantity: 1 }
    });
    expect(unknownProduct.status()).toBe(422);

    const tamperedPrice = await request.post('/api/week8/orders', {
        data: {
            productId: 'notebook',
            quantity: 2,
            unitPriceSatang: 1,
            totalSatang: 2,
            ownerId: 'attacker'
        }
    });
    expect(tamperedPrice.status()).toBe(201);
    expect(await tamperedPrice.json()).toEqual({
        orderId: 'week8-order-1',
        orderStatus: 'placed',
        paymentStatus: 'unpaid',
        item: {
            productId: 'notebook',
            productName: 'สมุด',
            unitPriceSatang: 12900,
            quantity: 2,
            lineTotalSatang: 25800
        },
        totalSatang: 25800
    });
});

test('shows pending state, disables submit button, and avoids duplicate requests while waiting', async ({ page }) => {
    let requests = 0;
    let releaseResponse!: () => void;
    const gate = new Promise<void>((resolve) => {
        releaseResponse = resolve;
    });

    await page.route('**/api/week8/orders', async (route) => {
        requests += 1;
        await gate;
        await route.fulfill({
            status: 201,
            contentType: 'application/json',
            body: JSON.stringify({
                orderId: 'week8-order-1',
                orderStatus: 'placed',
                paymentStatus: 'unpaid',
                item: {
                    productId: 'notebook',
                    productName: 'สมุด',
                    unitPriceSatang: 12900,
                    quantity: 1,
                    lineTotalSatang: 12900
                },
                totalSatang: 12900
            })
        });
    });

    await page.goto('/week8');
    await page.getByLabel('จำนวน').fill('1');

    const submitButton = page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' });
    await submitButton.click();

    await expect(page.getByRole('status')).toHaveText('กำลังส่งคำสั่งซื้อ…');
    await expect(submitButton).toBeDisabled();
    await submitButton.click({ force: true });
    expect(requests).toBe(1);

    releaseResponse();

    await expect(page.getByText('เลขคำสั่งซื้อ: week8-order-1')).toBeVisible();
    await expect(submitButton).toBeEnabled();
});

test('shows server error on HTTP 500 and preserves entered form values', async ({ page }) => {
    await page.route('**/api/week8/orders', (route) =>
        route.fulfill({
            status: 500,
            contentType: 'application/json',
            body: JSON.stringify({ error: { message: 'internal error' } })
        })
    );

    await page.goto('/week8');
    await page.getByLabel('สินค้า').selectOption('pen-set');
    await page.getByLabel('จำนวน').fill('5');
    await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();

    const alert = page.getByRole('alert');
    await expect(alert).toHaveAttribute('data-error-kind', 'http-error');
    await expect(alert).toContainText('500');

    await expect(page.getByLabel('สินค้า')).toHaveValue('pen-set');
    await expect(page.getByLabel('จำนวน')).toHaveValue('5');
    await expect(page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' })).toBeEnabled();
});

test('shows network error on aborted request, preserves inputs, and allows retry', async ({ page }) => {
    let shouldAbort = true;
    await page.route('**/api/week8/orders', async (route) => {
        if (shouldAbort) {
            await route.abort();
            return;
        }
        await route.continue();
    });

    await page.goto('/week8');
    await page.getByLabel('สินค้า').selectOption('notebook');
    await page.getByLabel('จำนวน').fill('2');
    const submitButton = page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' });
    await submitButton.click();

    const alert = page.getByRole('alert');
    await expect(alert).toHaveAttribute('data-error-kind', 'network-error');
    await expect(alert).toContainText('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้');
    await expect(page.getByLabel('จำนวน')).toHaveValue('2');
    await expect(submitButton).toBeEnabled();

    shouldAbort = false;
    await submitButton.click();
    await expect(page.getByText('เลขคำสั่งซื้อ: week8-order-1')).toBeVisible();
    await expect(page.getByText(/258 บาท/)).toBeVisible();
});