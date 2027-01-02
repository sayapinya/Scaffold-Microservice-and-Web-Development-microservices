import { expect, test } from '@playwright/test';

test.describe('Week 9 API client (/week8)', () => {
	test('201: ส่งเฉพาะ productId และ quantity แล้วแสดงสรุปคำสั่งซื้อ', async ({ page }) => {
		let capturedBody: Record<string, unknown> | null = null;

		await page.route('**/api/week8/orders', async (route) => {
			capturedBody = route.request().postDataJSON();
			await route.fulfill({
				status: 201,
				contentType: 'application/json',
				body: JSON.stringify({
					orderId: 'MOCK-TEST-001',
					orderStatus: 'created',
					productId: 'P001',
					productName: 'สินค้าทดสอบ',
					unit: 'ชิ้น',
					unitPrice: 100,
					quantity: 2,
					totalPrice: 200
				})
			});
		});

		await page.goto('/week8');
		await page.fill('#quantity', '2');
		await page.click('button[type="submit"]');

		await expect(page.getByText('เลขคำสั่งซื้อ: MOCK-TEST-001')).toBeVisible();
		await expect(page.getByText('ยอดรวม: 200 บาท')).toBeVisible();
		expect(Object.keys(capturedBody ?? {}).sort()).toEqual(['productId', 'quantity']);
	});

	test('422: แสดง HTTP error จาก mock validation', async ({ page }) => {
		await page.route('**/api/week8/orders', async (route) => {
			await route.fulfill({
				status: 422,
				contentType: 'application/json',
				body: JSON.stringify({
					error: 'ไม่พบสินค้าที่เลือก กรุณาตรวจสอบสินค้าและจำนวนอีกครั้ง'
				})
			});
		});

		await page.goto('/week8');
		await page.click('button[type="submit"]');

		await expect(
			page.getByText('ข้อผิดพลาด: ไม่พบสินค้าที่เลือก กรุณาตรวจสอบสินค้าและจำนวนอีกครั้ง')
		).toBeVisible();
	});

	test('500: แสดง HTTP error จากระบบ', async ({ page }) => {
		await page.route('**/api/week8/orders', async (route) => {
			await route.fulfill({
				status: 500,
				contentType: 'application/json',
				body: JSON.stringify({ error: 'Internal Server Error' })
			});
		});

		await page.goto('/week8');
		await page.click('button[type="submit"]');

		await expect(
			page.getByText('ข้อผิดพลาด: เกิดข้อผิดพลาดจากระบบ กรุณาลองใหม่อีกครั้ง')
		).toBeVisible();
	});

	test('route.abort: แสดง network error แยกจาก HTTP 500', async ({ page }) => {
		await page.route('**/api/week8/orders', async (route) => {
			await route.abort('failed');
		});

		await page.goto('/week8');
		await page.click('button[type="submit"]');

		await expect(
			page.getByText('ข้อผิดพลาด: ไม่สามารถเชื่อมต่อได้ กรุณาตรวจสอบการเชื่อมต่อแล้วลองใหม่')
		).toBeVisible();
	});
});