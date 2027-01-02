export type OrderSummary = {
	orderId: string;
	orderStatus: string;
	productId: string;
	productName: string;
	unit: string;
	unitPrice: number;
	quantity: number;
	totalPrice: number;
};

export type CreateOrderResult =
	| { ok: true; status: 201; data: OrderSummary }
	| { ok: false; kind: 'http'; status: number; message: string }
	| { ok: false; kind: 'network'; message: string };

export async function createWeek8Order(input: {
	productId: string;
	quantity: number;
}): Promise<CreateOrderResult> {
	try {
		const response = await globalThis.fetch('/api/week8/orders', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				productId: input.productId,
				quantity: input.quantity
			})
		});

		if (response.status === 201) {
			const data: OrderSummary = await response.json();
			return { ok: true, status: 201, data };
		}

		if (response.status === 422) {
			const data = await response.json().catch(() => null);
			const message =
				typeof data?.error === 'string'
					? data.error
					: (data?.error?.message ?? 'กรุณาตรวจสอบสินค้าและจำนวนอีกครั้ง');
			return { ok: false, kind: 'http', status: 422, message };
		}

		return {
			ok: false,
			kind: 'http',
			status: response.status,
			message: 'เกิดข้อผิดพลาดจากระบบ กรุณาลองใหม่อีกครั้ง'
		};
	} catch {
		return {
			ok: false,
			kind: 'network',
			message: 'ไม่สามารถเชื่อมต่อได้ กรุณาตรวจสอบการเชื่อมต่อแล้วลองใหม่'
		};
	}
}