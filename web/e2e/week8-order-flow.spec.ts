
import { test, expect } from '@playwright/test';

test('rejects quantity zero before sending', async ({ page }) => {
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
	await page.getByLabel('จำนวน').fill('0');
	await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();

	await expect(page.getByText('กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99')).toBeVisible();
	expect(requests).toBe(0);
});

test('submits valid order and displays summary from API', async ({ page }) => {
	await page.goto('/week8');
	await page.getByLabel('สินค้า').selectOption('notebook-01');
	await page.getByLabel('จำนวน').fill('2');
	await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();

	await expect(page.getByText('สรุปคำสั่งซื้อ')).toBeVisible();
	await expect(page.getByText('สถานะ: created')).toBeVisible();
	await expect(page.getByText('สินค้า: สมุด 2 เล่ม')).toBeVisible();
	await expect(page.getByText('ราคาต่อหน่วย: 129 บาท')).toBeVisible();
	await expect(page.getByText('ยอดรวม: 258 บาท')).toBeVisible();
});

test('shows pending state and disables submit while waiting for response', async ({ page }) => {
	await page.route('**/api/week8/orders', async (route) => {
		await new Promise((resolve) => setTimeout(resolve, 400));
		await route.continue();
	});

	await page.goto('/week8');
	await page.getByLabel('จำนวน').fill('3');
	await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();

	const pendingButton = page.getByRole('button', { name: 'กำลังส่งคำสั่งซื้อ...' });
	await expect(pendingButton).toBeDisabled();
	await expect(page.getByRole('status').getByText('กำลังส่งคำสั่งซื้อ...')).toBeVisible();

	await expect(page.getByText('สรุปคำสั่งซื้อ')).toBeVisible();
	await expect(page.getByText('ยอดรวม: 387 บาท')).toBeVisible();
});

test('shows HTTP 422 validation error from server and preserves input', async ({ page }) => {
	await page.route('**/api/week8/orders', async (route) => {
		await route.fulfill({
			status: 422,
			contentType: 'application/json',
			body: JSON.stringify({ error: 'ไม่พบสินค้าที่เลือก กรุณาตรวจสอบสินค้าและจำนวนอีกครั้ง' })
		});
	});

	await page.goto('/week8');
	await page.getByLabel('จำนวน').fill('5');
	await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();

	await expect(
		page.getByText('ข้อผิดพลาด: ไม่พบสินค้าที่เลือก กรุณาตรวจสอบสินค้าและจำนวนอีกครั้ง')
	).toBeVisible();
	await expect(page.getByLabel('จำนวน')).toHaveValue('5');
});

test('shows HTTP 500 error and preserves input', async ({ page }) => {
	await page.route('**/api/week8/orders', async (route) => {
		await route.fulfill({
			status: 500,
			contentType: 'application/json',
			body: JSON.stringify({ error: 'Internal Server Error' })
		});
	});

	await page.goto('/week8');
	await page.getByLabel('จำนวน').fill('4');
	await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();

	await expect(page.getByText('ข้อผิดพลาด: เกิดข้อผิดพลาดจากระบบ กรุณาลองใหม่อีกครั้ง')).toBeVisible();
	await expect(page.getByLabel('จำนวน')).toHaveValue('4');
});

test('shows network error when request fails and preserves input', async ({ page }) => {
	await page.route('**/api/week8/orders', async (route) => {
		await route.abort();
	});

	await page.goto('/week8');
	await page.getByLabel('จำนวน').fill('7');
	await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();

	await expect(
		page.getByText('ข้อผิดพลาด: ไม่สามารถเชื่อมต่อได้ กรุณาตรวจสอบการเชื่อมต่อแล้วลองใหม่')
	).toBeVisible();
	await expect(page.getByLabel('จำนวน')).toHaveValue('7');
});