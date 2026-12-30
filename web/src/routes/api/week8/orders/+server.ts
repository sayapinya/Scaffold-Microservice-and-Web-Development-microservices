import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { findMockProduct } from '#lib/week8/mockCatalog.ts';

export const POST: RequestHandler = async ({ request }) => {
	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return json({ error: 'กรุณาส่งข้อมูลในรูปแบบ JSON ที่ถูกต้อง' }, { status: 422 });
	}

	const { productId, quantity } = (body ?? {}) as {
		productId?: unknown;
		quantity?: unknown;
	};

	// ตรวจ productId
	if (typeof productId !== 'string' || !productId.trim()) {
		return json({ error: 'กรุณาตรวจสอบสินค้าและจำนวนอีกครั้ง' }, { status: 422 });
	}

	const product = findMockProduct(productId);
	if (!product) {
		return json({ error: 'ไม่พบสินค้าที่เลือก กรุณาตรวจสอบสินค้าและจำนวนอีกครั้ง' }, { status: 422 });
	}

	// ตรวจ quantity ว่าเป็นจำนวนเต็ม 1-99
	if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
		return json({ error: 'กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99' }, { status: 422 });
	}

	const totalPrice = product.price * quantity;
	const orderId = `MOCK-${Date.now()}`;

	return json(
		{
			orderId,
			orderStatus: 'created',
			productId: product.productId,
			productName: product.name,
			unit: product.unit,
			unitPrice: product.price,
			quantity,
			totalPrice
		},
		{ status: 201 }
	);
};